# Entregable S07 — Pipeline de Despliegue y Monitoreo

| Campo | Valor |
|---|---|
| Proyecto | JADDA SPORTS — e-commerce de artículos deportivos (React SPA + Express + MySQL/TiDB Cloud) |
| Equipo | Yeison Fernández |
| Versión del software | `v1.0.0-462-gee3c6c5` (acta 2026-11-27) · `main` `ff242ba` (corte 2026-12-01) |
| Versión del plan | v1.1 |
| Fecha | 2026-12-01 |

> **Alcance:** se documenta el pipeline real, la corrida de CI del 2026-12-01 y el estado del
> despliegue/rollback/monitoreo. El workflow de release por etiqueta y la sonda de uptime se
> entregan como **propuestas versionadas**, no como funciones ya ejecutadas. La diferencia se
> marca en cada tabla.

## Resumen de cumplimiento

| Requisito de la semana | Estado | Evidencia | Brecha declarada |
|---|:---:|---|---|
| Pipeline que prueba cada cambio | ✅ | Run `46714668799` en `main`/`ff242ba`: 10 jobs verdes + legacy omitido | No se probó un PR rechazado ni branch protection |
| Publicar imagen versionada en GHCR | ⬜ No ejecutado | `release.yml` propuesto | Nunca se ejecutó; no hay imagen de release |
| Desplegar la misma imagen en Render | ⬜ No ejecutado | Render redeploya desde el commit | Render no promueve la imagen de GHCR; no hay verificación de digest |
| Rollback por etiqueta sin reconstruir | ⬜ No ejecutado | Procedimiento documentado | No hay release previa ni ensayo |
| Despliegue por arrastre con verificación | 🟡 Parcial | `scripts/desplegar-prod.sh` + `migrate` | No hay host Linux desplegado; no se ejecutó el rollback |
| Monitoreo de disponibilidad y versión | 🟡 Parcial | Render health check + smoke manual | Sin sonda externa activa, sin alerta, sin endpoint de versión |
| Diagnóstico con logs | 🟡 Parcial | Logs de Render y `docker logs` | Sin alertas ni retención centralizada |

**Conclusión:** CI está verificado y es reproducible. La **entrega continua** (tag → imagen →
producción) y el **monitoreo externo** no están cerrados; el plan v1.1 los mantiene como
pendientes operativos, no como logros.

---

## 8.1 Pipeline

### Diagrama

```text
push / pull_request / workflow_dispatch
        │
        ▼
ci.yml
  lint-and-typecheck ──► backend-tests ──► backend-integration-tests
        │                    │                     │
        └──────────────► frontend-tests ◄──────────┘
                               │
                               ▼
                    security-audit (backend + frontend)
                               │
                               ▼
                    build (SPA) ──► build-imagenes-prod
                               │
                               ▼
                    e2e-playwright ──► cobertura-backend
                               │
                               ▼
                    evidencia-individual · e2e-smoke (legacy, solo manual)

tag vX.Y.Z (propuesto, no ejecutado)
        │
        ▼
release.yml: verificar ──► publicar GHCR ──► Render deploy hook ──► smoke
                                      │
                                      └── gap: Render reconstruye desde el commit,
                                          no promueve el digest de GHCR

schedule */15 (propuesto, no ejecutado)
        │
        ▼
uptime.yml: sonda frontend + /health + /api/health ──► issue de GitHub
```

### Workflows

| Workflow | Evento | Etapas | Resultado / estado |
|---|---|---|---|
| [`ci.yml`](../../.github/workflows/ci.yml) | push a `main`/`develop`, PR, manual | lint/TypeScript → unitarias backend → integración MySQL → unitarias frontend → audit → build → imágenes → E2E → cobertura → evidencia | ✅ Ejecutado; 10 jobs verdes + `e2e-smoke` omitido |
| [`sonarcloud.yml`](../../.github/workflows/sonarcloud.yml) | push/PR | tests con cobertura + SonarCloud | 🟡 Configurado; requiere `SONAR_TOKEN`; no forma parte del run citado |
| [`release.yml`](../../.github/workflows/release.yml) | tag `v*.*.*` / manual | verificar → publicar GHCR → Render → smoke | ⬜ **Propuesto, nunca ejecutado** |
| [`uptime.yml`](../../.github/workflows/uptime.yml) | `schedule` cada 15 min / manual | sonda con reintentos → issue | ⬜ **Propuesto, nunca ejecutado** |

**Validación estática:** `actionlint 1.7.12` sobre `ci.yml`, `sonarcloud.yml`, `release.yml` y
`uptime.yml` no reportó hallazgos (2026-12-01). Eso valida sintaxis y referencias básicas, **no**
una ejecución real ni la existencia del secreto/environment de Render.

### Corrida de CI citada

| Campo | Valor |
|---|---|
| Run | [`46714668799`](https://github.com/yeisonfernandez2022-crypto/Jadda_Sports_React/actions/runs/46714668799) |
| Evento | `push` a `main` |
| Commit | `ff242baa43cd2221d54ce5a79cb0b07dfce7e805` |
| Inicio / fin | 2026-12-01 18:26:02 UTC → 18:32:47 UTC |
| Duración total | **6 min 45 s** |
| Resultado | **success**; 10 jobs `success` + 1 `skipped` (`e2e-smoke` legacy) |

| Job | Duración | Resultado |
|---|---:|---|
| Frontend Unit Tests | 116 s | ✅ |
| Evidencia Individual (commits de test) | 5 s | ✅ |
| Backend Integration Tests | 111 s | ✅ |
| Lint & TypeScript | 48 s | ✅ |
| Backend Unit Tests | 38 s | ✅ |
| Dependency Audit | 12 s | ✅ |
| E2E Playwright | 400 s (6 min 40 s) | ✅ |
| E2E Smoke (Legacy) | — | ⏭️ Skipped |
| Cobertura Backend (unit + integración) | 17 s | ✅ |
| Build Verification | 30 s | ✅ |
| Build Production Images | 47 s | ✅ |

**Lo que este run no prueba:** no fue un `pull_request`, así que no demuestra que una rama no
pueda fusionarse sin checks; no ejecutó `release.yml`; no desplegó una imagen de GHCR; no hizo
rollback. La protección de `main` no se pudo verificar (ver §8.2).

---

## 8.2 Secretos y variables del pipeline

| Nombre | Tipo | Uso | Estado |
|---|---|---|---|
| `GITHUB_TOKEN` | Token automático | Checkout, GHCR, issues | Disponible; permisos por workflow |
| `COBERTURA_UMBRAL` | Variable de repositorio | Trinquete de cobertura backend | Valor vigente **80**; fallback 60 si no existe |
| `SONAR_TOKEN` | Secreto de repositorio | SonarCloud | No verificado en este corte |
| `RENDER_DEPLOY_HOOK_URL` | Secreto de repositorio (propuesto) | Disparar deploy de Render | **No configurado**; `release.yml` fallaría sin él |
| `MYSQL_ROOT_PASSWORD` de CI | Literal efímero del runner | MySQL del job de integración | No es un secreto real; documentado en el workflow |
| `RENDER_API_KEY` / credenciales de Render | No usado | — | No se agregó; el deploy usa hook |

**Reglas:** los secretos no se imprimen, no se pasan por `echo` y no se guardan en el repo. El
hook de Render, si se configura, se guarda como secreto y se rota si se filtra. La passphrase del
respaldo no entra al pipeline.

**Branch protection:** la API pública
`/repos/.../branches/main/protection` respondió **HTTP 401** sin token; no hay `gh` instalado y no
se dispone de un token con permisos de administración. Por tanto **no se afirma** que `main`
requiera PR, revisión o checks. Es una verificación pendiente del propietario.

**Environments:** no se verificó un environment `produccion` con aprobación manual. El workflow
de release lo referencia como propuesta; si no existe, el job de despliegue no debe considerarse
listo.

---

## 8.3 Evidencia de ejecución

| Actividad | Evidencia | Resultado |
|---|---|---|
| CI de `main` | Run `46714668799` | ✅ 10 jobs verdes; legacy omitido |
| Release por etiqueta | No hay run de `release.yml` | ⬜ No ejecutado |
| Publicación GHCR | No hay paquete versionado por release | ⬜ No ejecutado |
| Despliegue a Render por hook | No hay secreto ni run | ⬜ No ejecutado |
| Rollback de aplicación | No hay ensayo | ⬜ No ejecutado |
| Rollback de BD | Simulacro 2026-11-26 y 2026-12-01 | ✅ Ejecutado |
| Sonda de uptime | No hay run de `uptime.yml` | ⬜ No ejecutado |
| Alerta real recibida | No hay canal configurado | ⬜ No aplica |

**Smoke público del 2026-12-01** (producción Render + TiDB, sin cambios):

| Ruta | HTTP | Tiempo |
|---|---:|---:|
| `https://jadda-frontend.onrender.com/` | 200 | 12,98 s (cold start) |
| `https://jadda-backend.onrender.com/health` | 200 | 32,49 s (cold start) |
| `https://jadda-backend.onrender.com/api/health` | 200 · `{"ok":true,"estado":"disponible","bd":"ok"}` | 0,389 s |
| `https://jadda-backend.onrender.com/api/productos?limit=1` | 200 | 0,464 s |

El cold start de Render Free explica los tiempos altos de las dos primeras rutas; no se debe
confundir con una caída. Una sonda externa debe usar reintentos y un umbral de dos fallos
consecutivos para no generar falsas alarmas.

---

## 8.4 Despliegue y rollback

### Flujo actual en la nube

1. Push a `main` (o merge de PR) → Render reconstruye los web services desde el Dockerfile.
2. Render ejecuta el `healthCheckPath: /health`; si falla, no marca el deploy como saludable.
3. Smoke manual: frontend, `/health`, `/api/health` y `/api/productos?limit=1`.
4. Si falla, el procedimiento documentado es *Rollback to this deploy* en Render o `git revert`
   + push. **No se ensayó.**

No hay endpoint de versión (`/version` o similar) que permita confirmar desde fuera qué commit
está sirviendo Render. Es una brecha de trazabilidad: el acta cita
`v1.0.0-462-gee3c6c5`, pero el smoke público no puede probar ese SHA.

### Release por etiqueta (propuesto)

`release.yml` se activa con un tag `vX.Y.Z` y hace:

1. Verifica que el commit esté en `main` y que la versión sea semántica.
2. Ejecuta unitarias backend, unitarias frontend y build del SPA.
3. Publica dos imágenes en GHCR: backend y frontend, con tag de versión y SHA.
4. Dispara el hook de Render y espera el smoke.

**Brecha principal:** Render está configurado por Dockerfile/commit, no por imagen de GHCR. El
workflow publica imágenes auditables, pero **no promueve el mismo digest** que se probó; Render
reconstruye. Para cumplir literalmente “la misma imagen”, habría que cambiar Render a un servicio
image-backed (posiblemente de pago) o usar un registro con credenciales. No se hizo. El workflow
se entrega como base, no como cumplimiento.

### Compose prod (alternativa/rollback)

`scripts/desplegar-prod.sh` valida `.env`, levanta la BD, aplica
`scripts/sql/usuarios-produccion.sql`, ejecuta el servicio `migrate` y luego el backend. Es
idempotente en el paper, pero **no se ejecutó en este corte** porque no hay host Linux ni se
quiso tocar la producción. El rollback de la aplicación en compose sigue sin ensayo.

### Migraciones y compatibilidad

| Aspecto | Estado |
|---|---|
| DDL en producción | Servicio `migrate` con `jadda_migrator`; el backend usa `jadda_app` DML-only en compose |
| Idempotencia | `setup.js`/`migrate.js` usan `CREATE TABLE IF NOT EXISTS`, `ALTER` e `INSERT IGNORE`; re-ejecución medida en 1.570 ms |
| DROP | El migrador no tiene `DROP`; el DDL real no lo usa |
| Rollback de esquema | No hay migraciones versionadas con `down`; se aplica expand/contract y se conserva compatibilidad |
| Ventana | No hay ventana formal acordada; se recomienda baja traffic (22:00–06:00 America/Bogota) |

### Tabla de rollback

| Nivel | Procedimiento | Evidencia | Estado |
|---|---|---|---|
| BD | Dump → BD aparte → conteos → re-migración | 2026-12-01: 38/38 tablas, 2.539/2.539 filas, 1,42 s | ✅ |
| BD (cierre anterior) | Igual | 2026-11-26: 39/39 tablas, 2.904 filas, 3.195 ms | ✅ |
| App Render | Dashboard → *Rollback to this deploy* o `git revert` | Sin ensayo | ⬜ |
| App compose | Relanzar imagen previa con el mismo `.env` | Sin ensayo | ⬜ |
| Esquema | Re-migración idempotente | 1.570 ms | ✅ local |

---

## 8.5 Monitoreo

| Qué | Cómo | Estado | Acción si falla |
|---|---|---|---|
| Salud del backend | Render `healthCheckPath: /health` | ✅ Activo | Render reinicia el servicio |
| Disponibilidad externa | `uptime.yml` propuesto cada 15 min | ⬜ No activo | Abrir issue; sin canal de guardia |
| Frontend | Render health check `/` + smoke manual | 🟡 Parcial | Revisar deploy/logs |
| Base de datos | `/api/health` con `bd:"ok"` + consola TiDB | 🟡 Manual | Revisar conexiones/TLS/cuota |
| Errores 5xx | Logs de Render | 🟡 Manual | Buscar stack trace; rollback si es deploy |
| Respaldo | `backups/backup.log` + archivo reciente | ⬜ Sin heartbeat | Runbook `respaldo-no-ejecutado.md` |
| Integridad FK | `node backend/scripts/auditar-fk.js` | 🟡 Manual | Reportar huérfanos; no borrar sin decisión |
| Versión desplegada | No hay endpoint | ⬜ Brecha | Agregar `/version` con SHA y build |

### Sonda propuesta

`uptime.yml` consulta las tres rutas cada 15 minutos, con hasta tres intentos y pausas para
absorber el cold start. Si dos ejecuciones consecutivas fallan, abre o actualiza un issue de
GitHub. No usa Uptime Kuma porque no hay un host autogestionado disponible; el tradeoff es que
depende de GitHub Actions y no tiene guardia 24/7.

**No se ejecutó** ni se recibió una alerta real. El umbral, el canal y el tiempo de respuesta son
una propuesta operativa, no un SLA.

---

## Criterios de aceptación de la semana 7

| Criterio | ¿Se cumple? | Comentario |
|---|:---:|---|
| Pipeline prueba cada cambio | ✅ | Run `46714668799`; 10 jobs verdes + legacy omitido |
| Publica imagen versionada | ⬜ | Workflow propuesto, no ejecutado |
| Despliega la misma imagen | ⬜ | Render reconstruye desde commit; gap declarado |
| Rollback por etiqueta | ⬜ | Sin release ni ensayo |
| Despliegue por arrastre con verificación | 🟡 | Script y migración documentados; sin host Linux |
| Monitoreo de disponibilidad | 🟡 | Render health check; sin sonda externa activa |
| Diagnóstico con logs | 🟡 | Logs disponibles; sin alertas ni retención centralizada |
| Secretos y variables definidos | 🟡 | CI sin secretos; hook de Render no configurado |
| Branch protection verificada | ⬜ | API 401; no verificable sin token |

**Veredicto honesto:** S07 acredita un CI sólido y una producción que responde, pero **no** un
release continuo ni un monitoreo externo. El pipeline de release y la sonda de uptime quedan
como artefactos listos para revisión, no como evidencia de ejecución.
