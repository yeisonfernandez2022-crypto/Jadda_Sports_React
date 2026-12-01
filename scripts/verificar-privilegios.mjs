#!/usr/bin/env node
/**
 * JADDA SPORTS — verificación de privilegios de BD (S06)
 *
 * Levanta un MySQL 8.0 desechable en Docker, crea los usuarios `app_test` y
 * `migrator_test` con los mismos grants de `scripts/sql/usuarios-produccion.sql`
 * y comprueba que la app no puede ejecutar DDL ni TRUNCATE y que el migrador no
 * puede hacer DROP, crear bases ni otorgar permisos.
 *
 * No toca `jadda_sports_db` ni usa credenciales reales. El contenedor se elimina
 * siempre al final. Requiere Docker en ejecución.
 *
 * Uso:
 *   node scripts/verificar-privilegios.mjs
 */
import { execFileSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';

const CONTENEDOR = 'jadda_privtest';
const IMAGEN = 'mysql:8.0';
const DB = 'jadda_privtest';
const ROOT = randomBytes(18).toString('base64url');
const APP = randomBytes(18).toString('base64url');
const MIGRADOR = randomBytes(18).toString('base64url');

function ejecutar(cmd, args, input) {
  try {
    const out = execFileSync(cmd, args, {
      input,
      encoding: 'utf8',
      stdio: ['pipe', 'pipe', 'pipe'],
    });
    return { ok: true, code: 0, out: out.trim() };
  } catch (error) {
    return {
      ok: false,
      code: error.status ?? -1,
      out: `${error.stdout || ''}${error.stderr || ''}`.trim(),
    };
  }
}

function mysql(usuario, password, base, sql) {
  const args = ['exec', '-i', CONTENEDOR, 'mysql', `-u${usuario}`, `-p${password}`];
  if (base) args.push(base);
  return ejecutar('docker', args, sql);
}

function dormir(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function principal() {
  console.log(`Contenedor desechable: ${CONTENEDOR} (${IMAGEN})`);
  ejecutar('docker', ['rm', '-f', CONTENEDOR]);

  const arranque = ejecutar('docker', [
    'run', '-d', '--rm', '--name', CONTENEDOR,
    '-e', `MYSQL_ROOT_PASSWORD=${ROOT}`,
    IMAGEN,
  ]);
  if (!arranque.ok) {
    console.error('No se pudo iniciar MySQL. ¿Docker está corriendo?');
    console.error(arranque.out);
    process.exitCode = 1;
    return;
  }

  let listo = false;
  for (let intento = 0; intento < 30; intento++) {
    const ping = ejecutar('docker', [
      'exec', CONTENEDOR, 'mysqladmin', 'ping', '-h', '127.0.0.1',
      '-uroot', `-p${ROOT}`, '--silent',
    ]);
    if (ping.ok) {
      listo = true;
      break;
    }
    await dormir(2000);
  }
  if (!listo) {
    console.error('MySQL no respondió a tiempo.');
    process.exitCode = 1;
    return;
  }

  const bootstrap = `
CREATE DATABASE ${DB};
CREATE USER 'app_test'@'%' IDENTIFIED BY '${APP}';
CREATE USER 'migrator_test'@'%' IDENTIFIED BY '${MIGRADOR}';
GRANT SELECT, INSERT, UPDATE, DELETE ON ${DB}.* TO 'app_test'@'%';
GRANT SELECT, INSERT, UPDATE, DELETE, CREATE, ALTER, INDEX, REFERENCES ON ${DB}.* TO 'migrator_test'@'%';
CREATE TABLE ${DB}.t (id INT PRIMARY KEY, v VARCHAR(10));
INSERT INTO ${DB}.t VALUES (1,'a');
FLUSH PRIVILEGES;
`;
  const inicial = mysql('root', ROOT, null, bootstrap);
  if (!inicial.ok) {
    console.error('Falló el bootstrap de la BD de prueba:');
    console.error(inicial.out);
    process.exitCode = 1;
    return;
  }

  const pruebas = [
    ['app SELECT', 'app_test', APP, DB, 'SELECT COUNT(*) FROM t;', true],
    ['app INSERT', 'app_test', APP, DB, "INSERT INTO t VALUES (2,'b');", true],
    ['app UPDATE', 'app_test', APP, DB, "UPDATE t SET v='c' WHERE id=2;", true],
    ['app DELETE', 'app_test', APP, DB, 'DELETE FROM t WHERE id=2;', true],
    ['app CREATE TABLE', 'app_test', APP, DB, 'CREATE TABLE t2 (id INT);', false],
    ['app DROP TABLE', 'app_test', APP, DB, 'DROP TABLE t;', false],
    ['app ALTER TABLE', 'app_test', APP, DB, 'ALTER TABLE t ADD COLUMN x INT;', false],
    ['app TRUNCATE', 'app_test', APP, DB, 'TRUNCATE TABLE t;', false],
    ['migrator CREATE TABLE', 'migrator_test', MIGRADOR, DB, 'CREATE TABLE t3 (id INT);', true],
    ['migrator ALTER TABLE', 'migrator_test', MIGRADOR, DB, 'ALTER TABLE t3 ADD COLUMN x INT;', true],
    ['migrator DROP TABLE', 'migrator_test', MIGRADOR, DB, 'DROP TABLE t3;', false],
    ['migrator CREATE DATABASE', 'migrator_test', MIGRADOR, null, 'CREATE DATABASE otra;', false],
    ['migrator GRANT', 'migrator_test', MIGRADOR, null, "GRANT SELECT ON jadda_privtest.* TO 'app_test'@'%';", false],
  ];

  let fallos = 0;
  for (const [nombre, usuario, password, base, sql, esperado] of pruebas) {
    const resultado = mysql(usuario, password, base, sql);
    const cumple = resultado.ok === esperado;
    if (!cumple) fallos++;
    const detalle = resultado.ok
      ? 'OK'
      : resultado.out.split(/\r?\n/).filter(Boolean).slice(-1)[0] || `exit ${resultado.code}`;
    console.log(`${cumple ? 'PASS' : 'FAIL'} | ${nombre} | exit=${resultado.code} | ${detalle}`);
  }

  console.log(`Resultado: ${pruebas.length - fallos}/${pruebas.length} PASS; fallos=${fallos}`);
  if (fallos > 0) process.exitCode = 1;
}

try {
  await principal();
} finally {
  ejecutar('docker', ['rm', '-f', CONTENEDOR]);
  console.log(`Contenedor ${CONTENEDOR} eliminado.`);
}
