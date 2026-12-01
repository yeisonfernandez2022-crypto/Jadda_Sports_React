# Runbook — Salud en rojo

**Cuándo:** el frontend no carga, `/health` no responde 200, `/api/health` marca `bd` distinto de
`ok` o el smoke de producción falla. **Severidad típica:** P1 si el sitio está caído o hay pérdida
de datos; P2 si un flujo crítico falla pero hay alternativa.

## 1. Confirmar el alcance (2–3 min)

```powershell
# Windows
curl.exe -sS -o NUL -w "frontend %{http_code} %{time_total}s`n" https://jadda-frontend.onrender.com/
curl.exe -sS -o NUL -w "health %{http_code} %{time_total}s`n" https://jadda-backend.onrender.com/health
curl.exe -sS -w "`napi-health %{http_code} %{time_total}s`n" https://jadda-backend.onrender.com/api/health
curl.exe -sS -o NUL -w "productos %{http_code} %{time_total}s`n" "https://jadda-backend.onrender.com/api/productos?limit=1"
```

```bash
# Linux/macOS
curl -sS -o /dev/null -w 'frontend %{http_code} %{time_total}s\n' https://jadda-frontend.onrender.com/
curl -sS -o /dev/null -w 'health %{http_code} %{time_total}s\n' https://jadda-backend.onrender.com/health
curl -sS -w '\napi-health %{http_code} %{time_total}s\n' https://jadda-backend.onrender.com/api/health
curl -sS -o /dev/null -w 'productos %{http_code} %{time_total}s\n' 'https://jadda-backend.onrender.com/api/productos?limit=1'
```

| Resultado | Interpretación | Siguiente paso |
|---|---|---|
| 200 / 200 / `bd:"ok"` / 200 | Todo sano; pudo ser un falso positivo | Cerrar con evidencia; revisar sonda |
| 502/503/504 en frontend o API | Cold start, deploy en curso o caída | Esperar 60 s y repetir 3 veces; luego §2 |
| 500 en API | Error de aplicación o BD | §2 y §3 |
| `/api/health` con `bd` distinto de `ok` | BD/TiDB o credenciales | §3 |
| Frontend 200 pero API falla | Problema del backend/BD | §2 |

**Cold start de Render Free:** el 2026-12-01 el frontend tardó ~13 s y `/health` ~32 s en frío.
No lo confundas con una caída; usa reintentos.

## 2. Revisar Render (backend y frontend)

1. Abrir el dashboard de Render → servicio `jadda-backend` → **Logs**.
2. Buscar `Error`, `ECONNREFUSED`, `ETIMEDOUT`, `Access denied`, `PAYMENT_GATEWAY`, `SESSION_SECRET`.
3. Revisar **Events**: ¿hay un deploy reciente? ¿falló el health check?
4. Repetir para `jadda-frontend` (errores de nginx/proxy).
5. Si el último deploy es la causa, usar **Rollback to this deploy** al deploy anterior.
6. Si el rollback no es posible, `git revert` del commit sospechoso + push, y esperar el nuevo
   deploy.

> No hay endpoint de versión; anota el deploy y el commit que Render muestra en el dashboard.

## 3. Revisar base de datos (TiDB Cloud)

1. Consola de TiDB → cluster `jadda_sports_db` → estado, conexiones, CPU, almacenamiento.
2. Verificar que el cluster no esté pausado/suspendido por cuota.
3. Revisar `/api/health`; si `bd` falla, probar una conexión controlada desde el backend local
   con las variables del entorno (sin imprimir secretos):

   ```bash
   docker exec jadda_backend node -e "require('./config/db').query('SELECT 1').then(()=>{console.log('BD OK');process.exit(0)}).catch(e=>{console.error(e.message);process.exit(1)})"
   ```

   Si el comando no existe o el backend está en Render, usa los logs: el pool registra el error
   de conexión sin exponer la contraseña.

4. Si el error es `Access denied`, revisar que el usuario/contraseña de TiDB no se haya rotado.
5. Si el error es TLS, revisar `DB_SSL` y `DB_SSL_CA`.
6. Si el error es cuota/conexiones, reducir concurrencia o contactar a TiDB (N3).

## 4. Revisar el entorno local (si aplica)

```powershell
docker compose ps
docker ps --format "{{.Names}} | {{.Status}} | {{.Ports}}"
docker logs --tail 200 jadda_backend
docker logs --tail 200 jadda_mysql
```

- Si `jadda_mysql` no está `healthy`, no reinicies a ciegas: primero intenta un respaldo si el
  servidor responde; si no, sigue el runbook de respaldo/restauración.
- Si el backend está en bucle, revisar `PAYMENT_GATEWAY`, `SESSION_SECRET`, `ADMIN_*` y la
  conexión a BD. En producción el backend falla rápido si falta una variable obligatoria.
- Si el frontend local no está levantado, no es un incidente de producción.

## 5. Recuperación

| Escenario | Acción | Verificación |
|---|---|---|
| Deploy reciente rompió | Rollback en Render o `git revert` + push | Smoke §6 |
| Cold start | Esperar y reintentar | Smoke §6 |
| BD caída/corrupta | Restaurar desde el último `.sql.gpg` según S06; primero en BD aparte | Conteos + smoke |
| Credenciales rotadas | Actualizar Render env; redesplegar | `/api/health` `bd:"ok"` |
| Disco/almacenamiento lleno | Liberar espacio o ampliar; no borrar respaldos | Health + backup nuevo |
| Brecha de seguridad | Rotar secretos, revocar sesiones, revisar logs; abrir P1 | Smoke + revisión |

**Restauración:** seguir [`../entregables/entregable-s06-seguridad-y-respaldo.md`](../entregables/entregable-s06-seguridad-y-respaldo.md)
§ “Restauración de desastre”. No restaurar sobre la BD activa sin un respaldo previo y sin
detener el backend.

## 6. Smoke mínimo de cierre

```powershell
curl.exe -sS -o NUL -w "frontend=%{http_code}`n" https://jadda-frontend.onrender.com/
curl.exe -sS -o NUL -w "health=%{http_code}`n" https://jadda-backend.onrender.com/health
curl.exe -sS https://jadda-backend.onrender.com/api/health
curl.exe -sS -o NUL -w "productos=%{http_code}`n" "https://jadda-backend.onrender.com/api/productos?limit=1"
```

Cerrar solo si: frontend 200, `/health` 200, `/api/health` con `"bd":"ok"` y productos 200.
Adjuntar hora, códigos, deploy/commit y acción tomada.

## 7. Escalamiento

- **P1:** abrir issue con el formulario + contacto directo acordado; si es infraestructura,
  abrir caso en Render/TiDB (N3).
- **P2:** issue con evidencia; workaround si existe.
- **P3/P4:** issue normal; próximo ciclo.

No hay SLA ni guardia 24/7. No prometas tiempos que el proyecto no puede sostener.

## 8. Evidencia de prueba

| Fecha | Qué se probó | Resultado |
|---|---|---|
| 2026-12-01 | Smoke público (frontend, `/health`, `/api/health`, productos) | 200 / 200 / `bd:"ok"` / 200 |
| 2026-12-01 | `docker compose ps` local | `jadda_mysql` y `jadda_backend` healthy; frontend no levantado |
| Pendiente | Simulacro de caída real y rollback | No ejecutado |
| Pendiente | Prueba por otra persona | No ejecutada |
