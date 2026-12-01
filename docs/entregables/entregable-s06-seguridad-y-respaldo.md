# Entregable S06 — Seguridad, Usuarios y Plan de Respaldo Final

| Campo | Valor |
|---|---|
| Proyecto | JADDA SPORTS — e-commerce de artículos deportivos (React SPA + Express + MySQL/TiDB Cloud) |
| Equipo | Yeison Fernández |
| Versión del software | `v1.0.0-462-gee3c6c5` (acta 2026-11-27) · `main` `ff242ba` (corte 2026-12-01) |
| Versión del plan | v1.1 |
| Fecha | 2026-12-01 |

> **Alcance y honestidad:** este entregable reemplaza la sección 3 (plan de respaldo v0) del
> Plan de Implantación y completa la sección 7. La producción real es **Render Free + TiDB
> Cloud**, no una VM Linux autogestionada. Por eso no se inventan cuentas Linux, SSH ni UFW:
> se documenta lo que existe, se marca lo que no aplica y se deja una propuesta explícita para
> el día en que se adopte un servidor propio. Las brechas se declaran, no se maquillan.

## Resumen de cumplimiento

| Requisito de la semana | Estado | Evidencia | Brecha declarada |
|---|:---:|---|---|
| Cuentas por persona, grupo de despliegue y `sudo` limitado | ⬜ No aplica / propuesta | No hay host Linux; Render y TiDB son gestionados | Matriz propuesta, no ejecutada |
| SSH solo con llave, sin `root`, UFW deny-by-default | ⬜ No ejecutado | No hay servidor SSH propio | Depende de adoptar una VM |
| App con rol de BD sin DDL; migraciones con rol dueño | 🟡 Parcial | `jadda_app` y `jadda_migrator` definidos y probados en MySQL 8 aislado | TiDB Cloud producción sigue con una cuenta de más privilegios |
| Secretos fuera del repositorio y rotación | 🟡 Parcial | `.env` reales ignorados; `git grep` sin llaves vivas | Hash de admin por defecto existió en el historial; rotación pendiente |
| Respaldo cifrado automático | 🟡 Parcial | `scripts/respaldar-cifrado.mjs` ejecutado y verificado | No hay tarea programada, copia fuera del sitio ni passphrase operativa; el archivo del simulacro no es recuperable |
| Restauración de desastre probada | 🟡 Parcial | 38/38 tablas y 2.539/2.539 filas idénticas (2026-12-01) | La ejecutó el mismo operador; no hubo restaurador independiente |

**Conclusión:** el control técnico de respaldo cifrado y restauración local está probado. El
cierre completo de la semana 6 **no** se declara: faltan host Linux, copia fuera del sitio,
tarea automática, rotación de credenciales y una restauración hecha por otra persona. Además, el
archivo del simulacro no es recuperable porque su passphrase temporal se eliminó; **no hay todavía
una copia operativa**.

---

## 7.1 Usuarios del sistema operativo

### Topología real

| Entorno | Qué es | Quién administra el SO | ¿Hay cuentas Linux propias? |
|---|---|---|---|
| Desarrollo local | Windows 11 + Docker Desktop + contenedores | Desarrollador | No; solo la cuenta Windows y usuarios internos de contenedor |
| Producción pública | Render Free (dos web services Docker) + TiDB Cloud Starter | Render y TiDB (plataforma) | No; no hay SSH ni acceso al SO |
| Alternativa/rollback | `deploy/compose.prod.yaml` sobre una VM Ubuntu (documentada, no desplegada) | Equipo, si se adopta | Sí, pero **no existe todavía** |

### Cuentas reales en el corte

| Cuenta | Tipo | Persona o servicio | Grupos / alcance | Inicia sesión | `sudo` permitido |
|---|---|---|---|---|---|
| Cuenta Windows del desarrollador | Persona | Desarrollo y operación local | Usuario administrador de Docker Desktop; acceso al repo | Sesión local de Windows | No aplica (Windows); UAC del equipo |
| `root` dentro de `jadda_mysql` | Servicio | Bootstrap del contenedor MySQL | `root` del contenedor; sin SSH | No (shell interno de Docker) | No aplica |
| `node` (uid 1000) en la imagen del backend | Servicio | Runtime de la API en producción | Usuario sin privilegios de la imagen `node:22-alpine` | No | No |
| `nginx` (worker) en la imagen del frontend | Servicio | Servidor de estáticos y proxy interno | Usuario de la imagen `nginx:alpine` | No | No |
| Plataforma Render | Servicio gestionado | Web services, TLS y salud | Sin acceso al SO | No | No |
| TiDB Cloud | Servicio gestionado | Base de datos | Consola y usuarios SQL | No | No |

### Propuesta para un host Linux (no ejecutada)

Esta matriz es el diseño que se usaría si el proyecto se instalara en una VM Ubuntu 24.04 LTS.
No debe citarse como implementación existente.

| Cuenta | Tipo | Persona o servicio | Grupos | Inicia sesión | `sudo` permitido |
|---|---|---|---|---|---|
| `jadda-admin` | Persona | Administración del servidor | `sudo` | Solo llave SSH | Todo, con contraseña y registro |
| `jadda-deploy` | Persona / servicio | Despliegue del stack | `jadda` | Solo llave SSH | Solo `/usr/local/bin/jadda-desplegar` y `/usr/local/bin/jadda-respaldar` |
| `jadda-backup` | Servicio | Respaldo programado | `jadda-backup` | No (`/usr/sbin/nologin`) | Nada |
| `jadda-app` | Servicio | Proceso de la API | `jadda-app` | No (`nologin`) | Nada |

> **Regla:** no se agrega `jadda-deploy` al grupo `docker`. Pertenecer a `docker` equivale a
> `root` en la práctica; el despliegue se hace con un wrapper de `sudo` limitado.

### Archivos y carpetas sensibles

| Ruta | Contenido | Permiso objetivo | Estado real / nota |
|---|---|---|---|
| `.env` (raíz) | Contraseñas de compose, TiDB, sesión, admin | `600`, dueño del despliegue | Fuera de Git; ACL de Windows no auditada en este corte |
| `backend/.env` | Wompi, Brevo/Gmail, Cloudinary, OAuth | `600` | Fuera de Git; ACL de Windows no auditada |
| `movil/.env.production` | URLs públicas de Render | `644` | Versionado a propósito; **no contiene secretos** |
| `scripts/sql/usuarios-produccion.sql` | Grants con placeholders | `640` | Sin contraseñas reales; la copia `.local.sql` está ignorada |
| `backups/mysql/cifrados/*.sql.gpg` | Dump cifrado | `600` | Cifrado con GPG AES-256; retención local de 7 días |
| `~/.jadda-backup-passphrase` | Passphrase del respaldo | `600` (Linux) / ACL del perfil (Windows) | **No existe una passphrase de producción**; la del simulacro fue temporal y se eliminó |
| `/tmp/jadda_backup_pass_*` (contenedor) | Copia temporal de la passphrase | `600` | El script la crea y la borra en `finally`; verificado en la corrida |
| `deploy/certs/` | Certificados de la alternativa Caddy | `600` | No usados en Render; la producción usa TLS de plataforma |

### Checklist para el host Linux (pendiente, no ejecutado)

```text
[ ] Crear jadda-admin, jadda-deploy y jadda-backup con los grupos anteriores.
[ ] /home/jadda-admin/.ssh con 700; authorized_keys con 600.
[ ] sshd: PermitRootLogin no, PasswordAuthentication no, AllowUsers jadda-admin jadda-deploy.
[ ] ufw default deny incoming; ufw allow 22/tcp, 80/tcp, 443/tcp; ufw enable.
[ ] Instalar unattended-upgrades y revisar reinicios de kernel.
[ ] Montar /opt/jadda y /var/backups/jadda con permisos 750/700.
[ ] Probar sudo -l con jadda-deploy: solo los wrappers permitidos.
```

---

## 7.2 Acceso remoto y firewall

| Entorno | Servicio | Exposición real | Control |
|---|---|---|---|
| Desarrollo | MySQL | `127.0.0.1:3306` | Solo loopback; no sale a la LAN |
| Desarrollo | Backend | `127.0.0.1:5000` | Solo loopback |
| Desarrollo | Frontend | `127.0.0.1:5173` cuando se levanta | No estaba corriendo en el corte del 2026-12-01 |
| Compose prod (alternativa) | MySQL, backend, frontend | Sin `ports` | Solo red interna de Docker |
| Compose prod (alternativa) | nginx | `80` y `443` | Única puerta pública; 80 redirige a HTTPS |
| Render | SPA y API | `443` gestionado | TLS y borde de la plataforma |
| TiDB Cloud | MySQL | `4000` con TLS | Usuario/contraseña + `DB_SSL=true` |

**Evidencia del corte:** `docker compose ps` mostró `jadda_mysql` en `127.0.0.1:3306` y
`jadda_backend` en `127.0.0.1:5000`, ambos `healthy`. `jadda_frontend` no estaba levantado.
No hay un servidor SSH propio ni una regla UFW que auditar; el firewall del host Windows no se
revisó en este entregable y se declara como pendiente.

**Si se adopta una VM:** el control mínimo es UFW deny-by-default, SSH solo con llave, sin login
de `root`, y nginx como único servicio publicado. Es una propuesta; no se ejecutó.

---

## 7.3 Roles de base de datos y mínimo privilegio

### Cuentas y privilegios

| Entorno | Cuenta | Alcance | Privilegios | Estado |
|---|---|---|---|---|
| MySQL local | `root` | `jadda_sports_db` | Todos | Activa, solo loopback; uso de desarrollo |
| Compose prod | `jadda_migrator` | `jadda_sports_db.*` | SELECT/INSERT/UPDATE/DELETE + CREATE/ALTER/INDEX/REFERENCES; sin DROP ni `*.*` | Definida en `scripts/sql/usuarios-produccion.sql`; probada |
| Compose prod | `jadda_app` | `jadda_sports_db.*` | Solo SELECT/INSERT/UPDATE/DELETE | Definida; el backend la usa en compose prod |
| TiDB Cloud | Cuenta del dashboard | `jadda_sports_db` | Según consola; incluye DDL | **Pendiente** crear/usar `jadda_app` DML-only |
| Aplicación | Roles 1–6 | API | RBAC por middleware | Verificado por pruebas |

### Pruebas negativas ejecutadas (2026-12-01)

Se ejecutó **`node scripts/verificar-privilegios.mjs`**: levanta un contenedor desechable
`jadda_privtest` con `mysql:8.0.46`, crea usuarios con los mismos grants del script y ejecuta 13
sondas. El contenedor se elimina al terminar; la base local `jadda_sports_db` no se toca. Salida
real: **13/13 PASS, fallos=0**.

| # | Prueba | Usuario | Resultado esperado | Salida real | Veredicto |
|---:|---|---|---|---|:---:|
| 1 | `SELECT` | app | Permitido | exit 0 | ✅ |
| 2 | `INSERT` | app | Permitido | exit 0 | ✅ |
| 3 | `UPDATE` | app | Permitido | exit 0 | ✅ |
| 4 | `DELETE` | app | Permitido | exit 0 | ✅ |
| 5 | `CREATE TABLE` | app | Denegado | `ERROR 1142 ... CREATE command denied` | ✅ |
| 6 | `DROP TABLE` | app | Denegado | `ERROR 1142 ... DROP command denied` | ✅ |
| 7 | `ALTER TABLE` | app | Denegado | `ERROR 1142 ... ALTER command denied` | ✅ |
| 8 | `TRUNCATE` | app | Denegado | `ERROR 1142 ... DROP command denied` | ✅ |
| 9 | `CREATE TABLE` | migrator | Permitido | exit 0 | ✅ |
| 10 | `ALTER TABLE` | migrator | Permitido | exit 0 | ✅ |
| 11 | `DROP TABLE` | migrator | Denegado | `ERROR 1142 ... DROP command denied` | ✅ |
| 12 | `CREATE DATABASE` | migrator | Denegado | `ERROR 1044 ... Access denied ... 'otra'` | ✅ |
| 13 | `GRANT` | migrator | Denegado | `ERROR 1044 ... Access denied` | ✅ |

**Lectura:** en MySQL el `TRUNCATE` se deniega con el mismo error que `DROP`, lo que confirma
que el rol de aplicación no puede destruir datos de forma masiva. El migrador puede crear y
alterar tablas, pero no puede borrarlas ni crear bases arbitrarias.

**Brecha de producción:** TiDB Cloud sigue usando una cuenta con más privilegios de los
necesarios. No se creó `jadda_app` en TiDB en este corte porque requiere una ventana de cambio y
credenciales del propietario; queda como acción P1 de operación. Hasta entonces, la afirmación
“mínimo privilegio en producción” sería falsa.

---

## 7.4 Pruebas de acceso de la aplicación

| Control | Evidencia | Resultado |
|---|---|---|
| RBAC admin | `tests/backend/middlewares/roles.test.js` | Sin sesión → 401; rol ≠ 1 → 403; admin pasa |
| RBAC vendedor | `tests/backend/middlewares/roles.test.js` | Sin sesión → 401; rol ≠ 6 → 403; sin fila ACTIVA → 403 |
| Sesión requerida | `tests/backend/middlewares/roles.test.js` | Sin sesión → 401 JSON |
| CSRF por `Origin` | `tests/backend/middlewares/proteccionOrigen.test.js` | Origen ajeno → 403; `null` → 403; mismo origen y CORS permitido pasan |
| Rate limit | `tests/backend/middlewares/rateLimiter.test.js` + `rateLimiter.limits.test.js` | Al superar el tope → 429; cubo por usuario/IP |
| Fuerza bruta | `tests/backend/integration/fuerza-bruta.test.js` | 10 logins fallidos bloquean la cuenta; correo inexistente → 401 |
| Rutas admin | `tests/backend/integration/admin-panel.test.js` | Dashboard sin sesión → 401; el resto exige admin |
| Gates de rutas | `tests/backend/routes/*.gates.test.js` | 401/403 en checkout, pagos, planes, productos, retos, vendedor y sesión |

La verificación de privilegios de BD de §7.3 es la prueba negativa que faltaba en el plan v1.0:
no solo se revisaron los grants, se intentó ejecutar DDL con la cuenta de aplicación y se
comprobó el fallo. La prueba equivalente contra TiDB queda pendiente hasta crear la cuenta.

---

## 7.5 Secretos, credenciales y rotación

### Inventario

| Secreto / variable | Dónde vive | Quién lo lee | Rotación | Estado |
|---|---|---|---|---|
| `MYSQL_ROOT_PASSWORD` | `.env` raíz / Render env | Compose, script de respaldo | Al cambiar de host o ante incidente | Local; no se rota en este corte |
| `DB_PASSWORD` / `MIGRATE_DB_PASSWORD` | `.env` raíz | Backend / servicio `migrate` | Trimestral o ante incidente | Pendiente de rotación formal |
| `SESSION_SECRET` | `.env` raíz / Render (generado) | express-session | Invalida sesiones; ventana baja | Activo; rotación no ejecutada |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | Render env / `.env` | Seed del admin | Primer login y ante incidente | **Rotación pendiente** |
| `WOMPI_PUBLIC_KEY`, `WOMPI_PRIVATE_KEY`, `WOMPI_INTEGRITY_KEY`, `WOMPI_EVENTS_SECRET` | `backend/.env` / Render | Pasarela | Ante incidente; producción es otra cuenta | Sandbox; llaves reales pendientes |
| `BREVO_API_KEY` | `backend/.env` / Render | Correo | Ante incidente | Activo |
| `CLOUDINARY_URL` | `backend/.env` / Render | Medios | Ante incidente | Activo |
| `GOOGLE_CLIENT_SECRET` | `backend/.env` / Render | OAuth | Ante incidente | Activo |
| Passphrase de respaldo | Archivo externo / gestor de contraseñas | `scripts/respaldar-cifrado.mjs` | Anual o ante incidente | **No existe una de producción**; la del simulacro se eliminó |
| `RENDER_DEPLOY_HOOK_URL` | GitHub Secrets (propuesto) | Workflow de release | Ante incidente | **No configurado**; el workflow no se ejecutó |
| `GITHUB_TOKEN` | GitHub Actions | CI/release | Automática | No se almacena en el repo |

### Evidencia de que no hay secretos vivos en Git

```text
git ls-files | Select-String '(^|/)\.env'
→ .env.example, backend/.env.example, frontend/.env.example,
  movil/.env.example, movil/.env.production, tests/.env.example

git grep -n -I -E 'pub_prod_|prv_prod_|pris_prod_|sk_live_|AKIA[0-9A-Z]{16}|BEGIN (RSA |EC |OPENSSH )?PRIVATE KEY'
→ solo textos de documentación/avisos y fixtures de prueba con valores falsos
```

`movil/.env.production` está versionado a propósito: solo contiene
`EXPO_PUBLIC_API_URL` y `EXPO_PUBLIC_FRONT_URL` (URLs públicas de Render), no credenciales.

**Riesgo histórico declarado:** la guía de seguridad registra que un hash bcrypt de la cuenta
admin por defecto existió en el historial de Git. Un hash no es una contraseña en claro, pero
permite ataque offline si la contraseña es débil. La rotación de esa cuenta sigue pendiente y
es una acción del propietario, no una deuda oculta.

**Regla operativa:** los secretos se entregan por un canal distinto al del paquete (gestor de
contraseñas o sobre cerrado), nunca por issue, chat del repositorio ni commit. La passphrase del
respaldo se guarda separada del archivo `.sql.gpg`; si se pierden ambas, el respaldo no se puede
recuperar.

---

## Plan de respaldo final (reemplaza la sección 3 del plan v1.0)

### Objetivo y alcance

| Aspecto | Decisión |
|---|---|
| Qué se respalda | Base de datos completa (dump lógico con rutinas, triggers y events) · `.env` por canal seguro, no dentro del dump · repo Git · medios: solo el fallback local; el histórico vive en Cloudinary |
| RPO | **24 h** si la tarea diaria se programa; hoy es manual, así que el RPO no está garantizado |
| RTO | **1 h** como objetivo; la importación medida fue de **1,42 s** y el descifrado de **328 ms**, muy por debajo, pero una recuperación completa de host/passphrase/DNS no se ensayó |
| Cifrado | GPG simétrico **AES-256** con passphrase externa; el dump en claro nunca se escribe en disco |
| Retención | 7 días locales por defecto (`RETENER_DIAS=7`); la copia externa y la nube quedan pendientes |
| Herramienta | `scripts/respaldar-cifrado.mjs` (cross-platform, Node + Docker + GPG dentro del contenedor) |
| Verificación | Descifrado en memoria y comparación SHA-256 antes de publicar; restauración en BD aparte con `scripts/verificar-restauracion.mjs` |
| Responsable | Operaciones / administrador de BD (rol); hoy lo ejecuta el desarrollador |

### Política 3-2-1: estado real

| Copia | Medio | Estado |
|---|---|---|
| 1 | Disco local `backups/mysql/cifrados/` | 🟡 Simulacro cifrado; sin passphrase operativa |
| 2 | Disco externo/USB semanal desconectado | ⬜ No ejecutada |
| 3 | Nube (Drive/OneDrive/S3) semanal | ⬜ No ejecutada |
| Separación de la passphrase | Gestor de contraseñas / sobre físico | ⬜ No existe passphrase de producción |

No se declara “3-2-1 cumplido”. Hay un archivo local cifrado de simulacro; las otras dos copias y
la separación de la passphrase son trabajo pendiente.

> **El archivo del simulacro no es un respaldo operativo:** su passphrase temporal se eliminó al
> terminar la prueba. Sirve como evidencia de que el cifrado/descifrado funciona, no como una copia
> recuperable. El primer respaldo real debe crearse con una passphrase custodiada en el gestor de
> contraseñas y en un sobre físico.

### Operación

```powershell
# 1) Crear una passphrase de 32+ caracteres fuera del repo (una sola vez).
#    Windows: guardarla en el gestor de contraseñas y en un sobre físico.
#    Linux:   openssl rand -base64 48 > ~/.jadda-backup-passphrase; chmod 600 ...

# 2) Respaldo cifrado (por defecto usa jadda_mysql y jadda_sports_db).
node scripts/respaldar-cifrado.mjs

# 3) Verificar que el archivo se puede descifrar e importar en una BD aparte.
node scripts/verificar-restauracion.mjs

# 4) Copiar el .sql.gpg a la copia externa/nube; NUNCA copiar la passphrase junto al archivo.
```

Programación pendiente (ejemplos, **no programados**):

```powershell
# Windows Task Scheduler, todos los días a las 23:30
schtasks /Create /SC DAILY /ST 23:30 /TN "JADDA backup cifrado" ^
  /TR "node C:\ruta\al\repo\scripts\respaldar-cifrado.mjs"
```

```cron
# Linux, todos los días a las 23:30
30 23 * * * cd /opt/jadda && BACKUP_PASSPHRASE_FILE=/etc/jadda/backup.pass \
  node scripts/respaldar-cifrado.mjs >> backups/backup.log 2>&1
```

### Restauración de desastre (procedimiento)

1. **Elegir** el `.sql.gpg` más reciente y verificar su SHA-256 contra el registro.
2. **Obtener** la passphrase del gestor de contraseñas, nunca del mismo directorio del respaldo.
3. **Probar primero en una BD aparte** con `node scripts/verificar-restauracion.mjs` (descifra en
   memoria, importa en `jadda_restore_test` y la elimina). No toca la BD activa.

4. **Detener el backend** antes de una restauración real. La restauración sobre la BD activa **no
   se ejecutó** en este simulacro; solo la restauración en BD aparte.

5. **Descifrar e importar sin dejar el dump en el host:** copiar el `.sql.gpg` y la passphrase al
   contenedor, descifrar allí e importar; borrar los temporales al final. El host no necesita GPG
   instalado.

   ```powershell
   docker cp respaldo.sql.gpg jadda_mysql:/tmp/respaldo.sql.gpg
   docker cp $HOME\.jadda-backup-passphrase jadda_mysql:/tmp/pass
   docker exec jadda_mysql sh -c 'gpg --batch --pinentry-mode loopback --passphrase-file /tmp/pass --output /tmp/dump.sql --decrypt /tmp/respaldo.sql.gpg'
   docker exec jadda_mysql sh -c 'mysql -uroot -p"$MYSQL_ROOT_PASSWORD" jadda_sports_db < /tmp/dump.sql'
   docker exec jadda_mysql rm -f /tmp/dump.sql /tmp/pass /tmp/respaldo.sql.gpg
   ```

   Si el host tiene GPG, también se puede descifrar con
   `gpg --output dump.sql --decrypt respaldo.sql.gpg`; no se asume que esté instalado.

6. **Verificar** conteos de tablas/filas, `/api/health` con `bd:"ok"`, `/api/productos?limit=1`
   y el flujo de login/compra en un entorno de prueba.
7. **Borrar** el dump en claro y la passphrase temporal; si el disco no es cifrado, usar una
   herramienta de borrado seguro o una unidad cifrada.
8. **Registrar** fecha, archivo, hash, tiempo, tablas, filas y responsable en `backups/backup.log`
   y en el issue de operación.

### Evidencia del simulacro (2026-12-01)

| Métrica | Resultado |
|---|---|
| Respaldo cifrado | `backups/mysql/cifrados/20261201194033_jadda_sports_db.sql.gpg` |
| Tamaño del dump en claro | **228.824 B** |
| Tamaño cifrado | **55.159 B** |
| SHA-256 del cifrado | `bd77e47fc20c1af70cb9d5e0a1e5460c5a4e312318f42ef9c87a80120edef09d` |
| Verificación de descifrado | ✅ SHA-256 idéntico antes de publicar |
| Descifrado del simulacro | **328 ms** |
| Importación en BD aparte | **1.420 ms** |
| Tablas comparadas | **38/38 idénticas** |
| Filas comparadas | **2.539/2.539 idénticas** |
| Base temporal | `jadda_restore_test` creada y eliminada; la BD local no se tocó |
| Passphrase del simulacro | Temporal, eliminada al terminar; **el archivo no es recuperable** y no cuenta como respaldo operativo |
| Operador | Desarrollador (mismo que configuró el respaldo); **no independiente** |

**Comparación con el cierre anterior:** el 2026-11-26 se probó un dump de **310.763 B** con
**3.195 ms**, **39/39 tablas** y **2.904 filas** idénticas. La diferencia actual (38 tablas y
2.539 filas) no es una regresión del respaldo: la BD local de este corte **no tiene la tabla
`BANNERS`** (el esquema de `setup.js` la define y producción la tiene), mientras que `sessions` sí
existe. Se conservan ambas evidencias y no se suman.

### Problemas encontrados y cambios al procedimiento

| Problema | Corrección |
|---|---|
| El primer intento con PowerShell y `docker exec sh -c` falló por comillas anidadas (`ERROR 1064`, `Unknown database`) | Se reemplazó por scripts Node que pasan argumentos y SQL por `stdin`, sin shell del host |
| El sello de tiempo generó un archivo con punto (`20261201194021._...`) | Se corrigió el formateo a `YYYYMMDDHHmmss` y se eliminó el archivo defectuoso |
| La restauración de prueba dejaba una BD temporal si fallaba | `verificar-restauracion.mjs` la elimina en `finally`; se comprobó que `jadda_restore_test` ya no existe |
| El respaldo usa `root` dentro del contenedor | **Brecha:** no hay usuario de solo lectura `jadda_backup`; se propone crearlo y usarlo en la próxima iteración |
| No hay tarea programada ni copia fuera del sitio | **Brecha:** el respaldo es manual y local; el RPO de 24 h no está garantizado |
| No hay passphrase de producción | **Brecha:** el simulacro usó una passphrase temporal, ya eliminada; el archivo del simulacro **no es recuperable** y no debe contarse como respaldo operativo. Crear y custodiar una real |
| La restauración la hizo el mismo operador | **Brecha de la rúbrica:** se requiere una persona distinta; queda pendiente |
| La BD local no tiene `BANNERS` | El respaldo cubre 38 tablas; el esquema de producción tiene 39. No es un fallo del dump: se documenta la diferencia y se conserva el histórico de 39/39 |
| No hay host Linux | SSH/UFW/sudo no se pueden demostrar; se declaran no ejecutados |
| TiDB producción no usa `jadda_app` | **Brecha:** crear la cuenta DML-only y rotar la actual |

---

## Criterios de aceptación de la semana 6

| Criterio | ¿Se cumple? | Comentario |
|---|:---:|---|
| Matriz de usuarios y permisos | 🟡 Parcial | Matriz real + propuesta Linux; no hay host Linux |
| Roles de BD con mínimo privilegio | 🟡 Parcial | MySQL probado; TiDB pendiente |
| SSH con llave y UFW | ⬜ No ejecutado | Sin servidor propio |
| Secretos fuera de Git | ✅ | Solo ejemplos y URLs públicas; hash histórico pendiente de rotar |
| Respaldo cifrado | 🟡 | GPG AES-256 verificado; el archivo del simulacro no tiene passphrase operativa |
| Copia fuera del sitio | ⬜ Pendiente | No hay 3-2-1 completo |
| Restauración de desastre | 🟡 Parcial | 38/38 y 2.539/2.539; falta restaurador independiente |
| Automatización diaria | ⬜ Pendiente | Script listo; tarea no programada |

**Veredicto honesto:** S06 queda **aprobable con reservas** como documento de seguridad y
respaldo, no como certificación de un servidor endurecido. El mecanismo de copia cifrada está
probado, pero **no hay todavía una copia operativa recuperable**: el propietario debe crear la
passphrase real, programar la tarea, copiar fuera del sitio y ejecutar la restauración con otra
persona antes de declarar el plan cerrado.
