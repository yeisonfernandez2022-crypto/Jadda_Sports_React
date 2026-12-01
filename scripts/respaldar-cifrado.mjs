#!/usr/bin/env node
/**
 * JADDA SPORTS — respaldo lógico cifrado (S06)
 *
 * Genera un dump consistente de MySQL/TiDB con mysqldump dentro del
 * contenedor, lo cifra con GPG (AES-256, passphrase) y verifica que el
 * descifrado reproduce exactamente el mismo SHA-256 antes de publicar el
 * archivo. No deja el dump en claro en disco.
 *
 * Uso:
 *   node scripts/respaldar-cifrado.mjs
 *   CONTENEDOR=jadda_mysql_prod node scripts/respaldar-cifrado.mjs
 *   BACKUP_PASSPHRASE_FILE=/ruta/segura/passphrase RETENER_DIAS=7 node scripts/respaldar-cifrado.mjs
 *
 * La passphrase NUNCA va al repositorio ni a este script: se lee de un
 * archivo externo (por defecto ~/.jadda-backup-passphrase) con permisos
 * 600 en Linux/macOS. En Windows se usa la ACL del perfil del usuario.
 *
 * Requisitos: Docker en ejecución + contenedor MySQL + gpg dentro del
 * contenedor (la imagen oficial mysql:8.0 lo incluye).
 */
import { execFileSync } from 'node:child_process';
import { createHash, randomBytes } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const RAIZ = path.resolve(import.meta.dirname, '..');
const CONTENEDOR = process.env.CONTENEDOR || 'jadda_mysql';
const BD = process.env.BD || 'jadda_sports_db';
const ARCHIVO_PASS =
  process.env.BACKUP_PASSPHRASE_FILE ||
  path.join(os.homedir(), '.jadda-backup-passphrase');
const DIR_SALIDA =
  process.env.DIR_RESPALDO || path.join(RAIZ, 'backups', 'mysql', 'cifrados');
const RETENER_DIAS = Number(process.env.RETENER_DIAS || 7);
const MAX_BUFFER = 256 * 1024 * 1024;

function log(mensaje) {
  const linea = `${new Date().toISOString()}  ${mensaje}`;
  console.log(linea);
  fs.mkdirSync(path.dirname(path.join(RAIZ, 'backups', 'backup.log')), {
    recursive: true,
  });
  fs.appendFileSync(path.join(RAIZ, 'backups', 'backup.log'), `${linea}\n`);
}

function sha256(buffer) {
  return createHash('sha256').update(buffer).digest('hex');
}

function ejecutar(comando, args, opciones = {}) {
  return execFileSync(comando, args, {
    maxBuffer: MAX_BUFFER,
    stdio: ['pipe', 'pipe', 'pipe'],
    ...opciones,
  });
}

function validarPassphrase() {
  if (!fs.existsSync(ARCHIVO_PASS)) {
    throw new Error(
      `No existe el archivo de passphrase: ${ARCHIVO_PASS}. ` +
        'Créalo con permisos 600 y una frase de 32+ caracteres.'
    );
  }
  const contenido = fs.readFileSync(ARCHIVO_PASS);
  if (contenido.length < 16) {
    throw new Error('La passphrase debe tener al menos 16 bytes.');
  }
  if (process.platform !== 'win32') {
    const modo = fs.statSync(ARCHIVO_PASS).mode & 0o777;
    if ((modo & 0o077) !== 0) {
      throw new Error(
        `Permisos inseguros en ${ARCHIVO_PASS} (${modo.toString(8)}); usa chmod 600.`
      );
    }
  }
  return contenido;
}

function main() {
  const inicio = Date.now();
  log('== JADDA SPORTS — RESPALDO CIFRADO (S06) ==');
  log(`Contenedor: ${CONTENEDOR} · Base: ${BD}`);

  const passphrase = validarPassphrase();
  const activo = ejecutar('docker', [
    'inspect',
    '-f',
    '{{.State.Running}}',
    CONTENEDOR,
  ])
    .toString()
    .trim();
  if (activo !== 'true') {
    throw new Error(`El contenedor ${CONTENEDOR} no está corriendo.`);
  }

  fs.mkdirSync(DIR_SALIDA, { recursive: true, mode: 0o700 });
  const sello = new Date()
    .toISOString()
    .replace(/[-:T]/g, '')
    .slice(0, 14);
  const destino = path.join(DIR_SALIDA, `${sello}_${BD}.sql.gpg`);
  const temporal = `${destino}.tmp`;
  const passRemota = `/tmp/jadda_backup_pass_${process.pid}_${randomBytes(4).toString('hex')}`;

  try {
    log('Generando dump consistente (mysqldump --single-transaction)…');
    const dump = ejecutar('docker', [
      'exec',
      CONTENEDOR,
      'sh',
      '-c',
      `exec mysqldump --single-transaction --routines --triggers --events -uroot -p"$MYSQL_ROOT_PASSWORD" "${BD}"`,
    ]);
    if (dump.length < 1000) {
      throw new Error(`Dump sospechosamente pequeño: ${dump.length} bytes.`);
    }
    if (!dump.toString('utf8', Math.max(0, dump.length - 200)).includes('Dump completed on')) {
      throw new Error('El dump no contiene la línea de cierre "Dump completed on".');
    }
    const tablas = (dump.toString('utf8').match(/^CREATE TABLE/gm) || []).length;
    const hashPlano = sha256(dump);
    log(`Dump en memoria: ${dump.length} bytes · ${tablas} CREATE TABLE · SHA-256 ${hashPlano}`);

    log('Copiando passphrase al contenedor (archivo temporal 600)…');
    ejecutar('docker', ['cp', ARCHIVO_PASS, `${CONTENEDOR}:${passRemota}`]);
    ejecutar('docker', ['exec', CONTENEDOR, 'chmod', '600', passRemota]);

    log('Cifrando con GPG AES-256…');
    const cifrado = ejecutar(
      'docker',
      [
        'exec',
        '-i',
        CONTENEDOR,
        'gpg',
        '--batch',
        '--yes',
        '--pinentry-mode',
        'loopback',
        '--passphrase-file',
        passRemota,
        '--cipher-algo',
        'AES256',
        '--symmetric',
        '--output',
        '-',
      ],
      { input: dump }
    );
    if (cifrado.length < 100) {
      throw new Error(`El archivo cifrado es demasiado pequeño: ${cifrado.length} bytes.`);
    }

    log('Verificando descifrado (mismo SHA-256)…');
    const descifrado = ejecutar(
      'docker',
      [
        'exec',
        '-i',
        CONTENEDOR,
        'gpg',
        '--batch',
        '--yes',
        '--pinentry-mode',
        'loopback',
        '--passphrase-file',
        passRemota,
        '--decrypt',
      ],
      { input: cifrado }
    );
    if (sha256(descifrado) !== hashPlano) {
      throw new Error('La verificación de descifrado NO coincide: no se publica el respaldo.');
    }

    fs.writeFileSync(temporal, cifrado, { mode: 0o600 });
    fs.renameSync(temporal, destino);
    const hashCifrado = sha256(cifrado);
    log(`[OK] Respaldo cifrado: ${destino}`);
    log(
      `[OK] ${cifrado.length} bytes · SHA-256 ${hashCifrado} · ` +
        `verificación de descifrado OK · ${Date.now() - inicio} ms`
    );

    if (Number.isInteger(RETENER_DIAS) && RETENER_DIAS > 0) {
      const limite = Date.now() - RETENER_DIAS * 86400_000;
      let purgados = 0;
      for (const nombre of fs.readdirSync(DIR_SALIDA)) {
        if (!nombre.endsWith('.sql.gpg')) continue;
        const ruta = path.join(DIR_SALIDA, nombre);
        if (fs.statSync(ruta).mtimeMs < limite) {
          fs.rmSync(ruta, { force: true });
          purgados += 1;
        }
      }
      log(`Retención ${RETENER_DIAS} días: ${purgados} respaldo(s) antiguo(s) purgado(s).`);
    }
  } finally {
    try {
      ejecutar('docker', ['exec', CONTENEDOR, 'rm', '-f', passRemota]);
    } catch {
      // El contenedor pudo haberse detenido; no se enmascara el error original.
    }
    if (fs.existsSync(temporal)) fs.rmSync(temporal, { force: true });
  }
}

try {
  main();
} catch (error) {
  log(`[ERROR] ${error.message}`);
  process.exit(1);
}
