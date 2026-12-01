# Runbooks operativos — JADDA SPORTS

**Versión:** 1.0 · **Fecha:** 2026-12-01 · **Responsable:** rol de operaciones / DevOps.

Estos runbooks son procedimientos cortos para incidentes y tareas repetitivas. No sustituyen el
manual técnico ni el plan de implantación. **No hay SLA ni guardia 24/7**; los tiempos son
objetivos internos de priorización.

| Runbook | Cuándo usarlo | Severidad típica |
|---|---|---|
| [`salud-en-rojo.md`](salud-en-rojo.md) | Frontend/API/BD no responde o `/api/health` marca `bd` degradado | P1/P2 |
| [`respaldo-no-ejecutado.md`](respaldo-no-ejecutado.md) | No hay respaldo cifrado nuevo, falla GPG o falta la passphrase | P1/P2 |

## Reglas comunes

1. **No improvises en producción** si puedes reproducir en local o en una BD aparte.
2. **No pegues secretos** en issues, logs ni capturas. Oculta tokens, contraseñas y datos
   personales.
3. **Registra** hora, commit/versión, endpoint, código HTTP y acción tomada.
4. **Verifica** con el smoke mínimo antes de cerrar: frontend 200, `/health` 200,
   `/api/health` con `bd:"ok"` y `/api/productos?limit=1` 200.
5. Si el incidente es P1 (sitio caído, pérdida de datos o brecha), usa además el canal directo
   acordado y abre el issue con el formulario del repositorio.

## Estado de prueba

Los comandos de estos runbooks se ejecutaron por el autor el **2026-12-01** (smoke público,
respaldo cifrado y restauración en BD aparte). **No hubo prueba independiente** ni simulacro de
falla real; esa validación queda pendiente.
