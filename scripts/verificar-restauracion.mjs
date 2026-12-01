#!/usr/bin/env node
/**
 * JADDA SPORTS — verificación de restauración de un respaldo cifrado (S06)
 *
 * Descifra un archivo .sql.gpg con la passphrase externa, lo importa en una
 * base de datos de prueba y compara el número de filas de todas las tablas
 * contra la base de origen. No toca la base de origen.
 *
 * Uso:
 *   node scripts/verificar-restauracion.mjs
 *   node scripts/verificar-restauracion.mjs --archivo backups/mysql/cifrados/20261201...sql.gpg
 *   node scripts/verificar-restauracion.mjs --conservar
 *
 * Requisitos: Docker + contenedor MySQL + gpg dentro del contenedor.
 */
import { execFileSync } from 'node:child_process';
import { createHash, randomBytes } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const RAIZ = path.resolve(import.meta.dirname, '..');
const args = process.argv.slice(2);

function argumento(nombre, porDefecto = null) {
  const indice = args.indexOf(`--${nombre}`);
  return indice >= 0 && args[indice + 1] ? args[indice + 1] : porDefecto;
}

const CONTENEDOR = argumento('contenedor', process.env.CONTENEDOR || 'jadda_mysql');
const BD_ORIGEN = argumento('bd-origen', process.env.BD || 'jadda_sports_db');
const BD_DESTINO = argumento('bd-destino', 'jadda_restore_test');
const CONSERVAR = args.includes('--conservar');
const ARCHIVO_PASS =
  process.env.BACKUP_PASSPHRASE_FILE ||
  path.join(os.homedir(), '.jadda-backup-passphrase');

const carpetaCifrados = path.join(RAIZ, 'backups', 'mysql', 'cifrados');
const archivo =
  argumento('archivo') ||
  (fs.existsSync(carpetaCifrados)
    ? fs
        .readdirSync(carpetaCifrados)
        .filter((n) => n.endsWith('.sql.gpg'))
        .map((n) => path.join(carpetaCifrados, n))
        .sort((a, b) => fs.statSync(b).mtimeMs - fs.statSync(a).mtimeMs)[0]
    : null);

const MAX_BUFFER = 256 * 1024 * 1024;

function ejecutar(comando, argumentos, opciones = {}) {
  return execFileSync(comando, argumentos, {
    maxBuffer: MAX_BUFFER,
    stdio: ['pipe', 'pipe', 'pipe'],
    ...opciones,
  });
}

function mysql(contenedor, sql, base = null, opciones = '') {
  const comando = `exec mysql -uroot -p"$MYSQL_ROOT_PASSWORD" ${opciones} "$@"`;
  const argumentos = ['exec', '-i', contenedor, 'sh', '-c', comando, 'sh'];
  if (base) argumentos.push(base);
  return ejecutar('docker', argumentos, { input: sql });
}

function log(mensaje) {
  console.log(`${new Date().toISOString()}  ${mensaje}`);
}

function sha256(buffer) {
  return createHash('sha256').update(buffer).digest('hex');
}

function validarPassphrase() {
  if (!fs.existsSync(ARCHIVO_PASS)) {
    throw new Error(`No existe el archivo de passphrase: ${ARCHIVO_PASS}`);
  }
  if (fs.statSync(ARCHIVO_PASS).size < 16) {
    throw new Error('La passphrase debe tener al menos 16 bytes.');
  }
  if (process.platform !== 'win32') {
    const modo = fs.statSync(ARCHIVO_PASS).mode & 0o777;
    if ((modo & 0o077) !== 0) {
      throw new Error(`Permisos inseguros en ${ARCHIVO_PASS}; usa chmod 600.`);
    }
  }
}

function main() {
  if (!archivo || !fs.existsSync(archivo)) {
    throw new Error('No se encontró ningún archivo .sql.gpg para verificar.');
  }
  validarPassphrase();
  log('== JADDA SPORTS — VERIFICACIÓN DE RESTAURACIÓN (S06) ==');
  log(`Archivo: ${archivo}`);
  log(`Origen: ${BD_ORIGEN} · Destino temporal: ${BD_DESTINO}`);

  const passRemota = `/tmp/jadda_restore_pass_${process.pid}_${randomBytes(4).toString('hex')}`;
  const cifrado = fs.readFileSync(archivo);
  let restaurada = false;

  try {
    ejecutar('docker', ['cp', ARCHIVO_PASS, `${CONTENEDOR}:${passRemota}`]);
    ejecutar('docker', ['exec', CONTENEDOR, 'chmod', '600', passRemota]);

    log('Descifrando…');
    const inicioDescifrado = Date.now();
    const dump = ejecutar(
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
    if (dump.length < 1000) {
      throw new Error(`Dump descifrado demasiado pequeño: ${dump.length} bytes.`);
    }
    log(
      `Descifrado OK: ${dump.length} bytes · ${Date.now() - inicioDescifrado} ms · ` +
        `SHA-256 ${sha256(dump)}`
    );

    log('Recreando base temporal…');
    mysql(
      CONTENEDOR,
      `DROP DATABASE IF EXISTS \`${BD_DESTINO}\`; ` +
        `CREATE DATABASE \`${BD_DESTINO}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;`
    );

    log('Importando dump…');
    const inicioImportacion = Date.now();
    mysql(CONTENEDOR, dump, BD_DESTINO);
    restaurada = true;
    log(`Importación OK: ${Date.now() - inicioImportacion} ms`);

    const tablas = mysql(
      CONTENEDOR,
      `SELECT TABLE_NAME FROM information_schema.TABLES ` +
        `WHERE TABLE_SCHEMA='${BD_ORIGEN}' AND TABLE_TYPE='BASE TABLE' ORDER BY TABLE_NAME;`,
      null,
      '-N'
    )
      .toString()
      .trim()
      .split(/\r?\n/)
      .filter(Boolean);

    if (tablas.length === 0) {
      throw new Error(`La base ${BD_ORIGEN} no tiene tablas.`);
    }

    const consulta = tablas
      .map((t) => `SELECT '${t}' AS tabla, COUNT(*) AS filas FROM \`${BD_ORIGEN}\`.\`${t}\``)
      .join(' UNION ALL ');
    const consultaDestino = consulta.replaceAll(`\`${BD_ORIGEN}\``, `\`${BD_DESTINO}\``);

    const origen = mysql(CONTENEDOR, `${consulta};`, null, '-N').toString().trim().split(/\r?\n/);
    const destino = mysql(CONTENEDOR, `${consultaDestino};`, null, '-N')
      .toString()
      .trim()
      .split(/\r?\n/);

    if (origen.length !== destino.length) {
      throw new Error(`Número de tablas distinto: ${origen.length} vs ${destino.length}`);
    }
    const diferencias = origen.filter((linea, i) => linea !== destino[i]);
    if (diferencias.length > 0) {
      throw new Error(`Conteos distintos en ${diferencias.length} tabla(s): ${diferencias.join('; ')}`);
    }

    const filasOrigen = origen.reduce((total, linea) => total + Number(linea.split('\t')[1] || 0), 0);
    const filasDestino = destino.reduce(
      (total, linea) => total + Number(linea.split('\t')[1] || 0),
      0
    );
    log(
      `[OK] Restauración idéntica: ${tablas.length} tablas · ` +
        `${filasOrigen} filas origen / ${filasDestino} filas destino`
    );
    log(`[OK] SHA-256 del respaldo cifrado: ${sha256(cifrado)}`);
  } finally {
    try {
      ejecutar('docker', ['exec', CONTENEDOR, 'rm', '-f', passRemota]);
    } catch {
      // Limpieza best-effort.
    }
    if (restaurada && !CONSERVAR) {
      try {
        mysql(CONTENEDOR, `DROP DATABASE IF EXISTS \`${BD_DESTINO}\`;`);
      } catch {
        // La base temporal puede quedar para inspección manual.
      }
    }
  }
}

try {
  main();
} catch (error) {
  log(`[ERROR] ${error.message}`);
  process.exit(1);
}
