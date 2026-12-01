# Runbook — Respaldo no ejecutado o fallido

**Cuándo:** no hay un archivo `.sql.gpg` nuevo en 24 h, `backups/backup.log` no muestra `[OK]`,
GPG falla, falta la passphrase, el contenedor MySQL está detenido o el disco se llenó.
**Severidad típica:** P1 si se acumulan días sin respaldo o hay riesgo de pérdida de datos; P2 si
es un fallo recuperable el mismo día.

> El respaldo es **manual** en este corte. Si no se ejecutó, no es un fallo del script: es una
> tarea que falta programar. El objetivo es generar uno nuevo, verificarlo y copiarlo fuera del
> sitio.

## 1. Diagnóstico rápido (2 min)

```powershell
# Windows
Get-ChildItem backups/mysql/cifrados -Filter *.sql.gpg |
  Sort-Object LastWriteTime -Descending |
  Select-Object -First 3 Name, Length, LastWriteTime

Get-Content backups/backup.log -Tail 40

docker inspect -f "{{.State.Running}}" jadda_mysql
Test-Path "$HOME\.jadda-backup-passphrase"
```

```bash
# Linux/macOS
ls -lt backups/mysql/cifrados/*.sql.gpg | head -3
tail -40 backups/backup.log
docker inspect -f '{{.State.Running}}' jadda_mysql
test -f "$HOME/.jadda-backup-passphrase" && echo "passphrase presente"
```

| Síntoma | Causa probable | Acción |
|---|---|---|
| No hay archivo nuevo | Tarea no programada / no se ejecutó | §2 |
| `[ERROR] No existe el archivo de passphrase` | Falta el archivo o la ruta | §3 |
| `gpg: decryption failed` | Passphrase incorrecta o archivo corrupto | §3 y §4 |
| `mysqldump: Couldn't execute` | BD/contenedor/auth | §4 |
| `No space left on device` | Disco lleno | §5 |
| Archivo `< 1 KB` | Dump vacío o error | §4 |

## 2. Ejecutar el respaldo ahora

```powershell
# Windows: usa la passphrase del perfil o define BACKUP_PASSPHRASE_FILE
node scripts/respaldar-cifrado.mjs
```

```bash
# Linux/macOS
BACKUP_PASSPHRASE_FILE="$HOME/.jadda-backup-passphrase" node scripts/respaldar-cifrado.mjs
```

El script:

1. Verifica que `jadda_mysql` esté corriendo.
2. Ejecuta `mysqldump --single-transaction --routines --triggers --events` dentro del contenedor.
3. Cifra con GPG AES-256 usando una passphrase externa.
4. Descifra en memoria y compara SHA-256 antes de publicar.
5. Escribe `backups/mysql/cifrados/<fecha>_jadda_sports_db.sql.gpg` y registra en
   `backups/backup.log`.
6. Aplica retención de 7 días (`RETENER_DIAS=7`).

**Criterio de éxito:** línea `[OK] Respaldo cifrado` y `verificación de descifrado OK`.

## 3. Passphrase

- La passphrase **no va al repositorio** ni al mismo directorio del respaldo.
- Debe tener 32+ caracteres aleatorios y estar en el gestor de contraseñas del propietario y en
  un sobre físico de respaldo.
- Si se perdió, el `.sql.gpg` **no se puede recuperar**. No intentes “romper” el cifrado; genera
  un respaldo nuevo si la BD aún está sana y registra el incidente.
- Si sospechas filtración, rota la passphrase: genera una nueva, vuelve a cifrar el último dump
  (o genera uno nuevo) y destruye la copia vieja según la política.

## 4. Verificar que el respaldo sirve

```powershell
# Windows: descifra e importa en jadda_restore_test, compara tablas/filas y borra la BD temporal
node scripts/verificar-restauracion.mjs
```

```bash
# Linux/macOS
node scripts/verificar-restauracion.mjs
```

**Criterio de éxito:** `[OK] Restauración idéntica: N tablas · N filas origen / N filas destino`.
El script no toca la BD activa; crea `jadda_restore_test` y la elimina al final.

Si falla la importación:

1. Revisar que el dump tenga la línea `Dump completed on` (el script de respaldo la valida).
2. Revisar que la BD de origen no haya cambiado de esquema durante el dump.
3. Probar un dump anterior; no borrar el último bueno.
4. Si el error es de espacio, liberar disco y repetir.

## 5. Disco lleno

1. No borrar el último `.sql.gpg` verificado.
2. Revisar espacio:

   ```powershell
   Get-PSDrive C
   Get-ChildItem backups/mysql/cifrados | Sort-Object Length -Descending | Select-Object -First 10
   ```

3. Purgar solo respaldos antiguos **ya copiados fuera del sitio** y con retención vencida.
4. Si no hay copia externa, copiar el último `.sql.gpg` a un disco externo/nube antes de borrar.
5. Repetir §2 y §4.

## 6. Copia fuera del sitio

| Copia | Qué hacer | Frecuencia |
|---|---|---|
| Local | `backups/mysql/cifrados/` | Diaria |
| Externa | Copiar el `.sql.gpg` a un disco USB desconectado | Semanal |
| Nube | Subir el `.sql.gpg` a Drive/OneDrive/S3 con cifrado del proveedor | Semanal |
| Passphrase | Gestor de contraseñas + sobre físico, **separada** | Una vez / rotación |

Nunca copies la passphrase junto al archivo cifrado. Si el proveedor de nube permite versionado,
actívalo; si no, conserva 4 copias semanales.

## 7. Programación (pendiente)

```powershell
# Windows Task Scheduler: todos los días 23:30 (ejemplo; no programado)
schtasks /Create /SC DAILY /ST 23:30 /TN "JADDA backup cifrado" ^
  /TR "node C:\ruta\al\repo\scripts\respaldar-cifrado.mjs"
```

```cron
# Linux: todos los días 23:30 (ejemplo; no programado)
30 23 * * * cd /opt/jadda && BACKUP_PASSPHRASE_FILE=/etc/jadda/backup.pass \
  node scripts/respaldar-cifrado.mjs >> backups/backup.log 2>&1
```

Después de programar, verificar al día siguiente que exista un archivo nuevo y que el log tenga
`[OK]`.

## 8. Escalamiento

- Si el respaldo falla dos días seguidos: P1, abrir issue y contactar al propietario.
- Si hay pérdida de datos o corrupción: seguir la restauración de S06 y no sobrescribir la BD
  activa sin un respaldo previo.
- Si el proveedor (Render/TiDB) está caído: abrir caso N3 y no asumir que el respaldo local
  reemplaza la recuperación del proveedor.

## 9. Evidencia de prueba

| Fecha | Qué se probó | Resultado |
|---|---|---|
| 2026-12-01 | Respaldo cifrado real | 228.824 B en claro → 55.159 B cifrado; SHA-256 verificado; ~1,5 s. **Passphrase temporal eliminada: el archivo no es recuperable ni operativo** |
| 2026-12-01 | Restauración en BD aparte | 38/38 tablas; 2.539/2.539 filas; 1,42 s |
| Pendiente | Simulación de fallo (contenedor caído, disco lleno, passphrase perdida) | No ejecutada |
| Pendiente | Tarea programada y primera ejecución automática | No ejecutada |
| Pendiente | Prueba por otra persona | No ejecutada |
