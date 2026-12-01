# Anexo operativo al acta de entrega — JADDA SPORTS

| Campo | Valor |
|---|---|
| Documento base | [`acta-entrega.md`](acta-entrega.md), firmada electrónicamente el **2026-11-27** |
| Tipo | Anexo operativo **no firmado**; no modifica el acta |
| Fecha | 2026-12-01 |
| Versión del plan | v1.1 |
| Versión del software | `v1.0.0-462-gee3c6c5` (acta) · `main` `ff242ba` (corte) |

> **Alcance:** este anexo agrega evidencia operativa posterior a la firma (respaldo cifrado,
> restauración, CI, EOL y pendientes) para que el receptor tenga instrucciones reales. **No
> cambia** el alcance, las exclusiones, la aceptación, los niveles de servicio ni las firmas del
> acta. Si hay contradicción, prevalece el acta firmada.

## 1. Qué agrega este anexo

| Tema | Evidencia nueva | Estado |
|---|---|---|
| Respaldo cifrado | `scripts/respaldar-cifrado.mjs` + GPG AES-256; archivo de 55.159 B y SHA-256 verificado (2026-12-01). **Passphrase temporal eliminada: el archivo no es operativo** | 🟡 Mecanismo probado |
| Restauración | 38/38 tablas y 2.539/2.539 filas idénticas; importación 1,42 s | 🟡 Mismo operador |
| CI | Run `46714668799` en `main`/`ff242ba`: 10 jobs verdes + legacy omitido | ✅ |
| Pipeline de release | `release.yml` propuesto; no ejecutado | ⬜ |
| Monitoreo externo | `uptime.yml` propuesto; no ejecutado | ⬜ |
| EOL | MySQL 8.0 y React Native 0.81 vencidos; Node 22 con fecha 2027-04-30 | 🔴 Riesgo |
| Móvil | 147 vulnerabilidades de dependencias (3 críticas), principalmente tooling Expo | 🟡 Abierto |
| Ayuda y runbooks | Guía rápida, FAQ, runbooks de salud y respaldo | 🟡 Revisión externa pendiente |
| Capacitación formal | Material listo; sesión no ejecutada | ⬜ |
| Gate cruzado del bootcamp | No ejecutado; no se declara aprobado | ⬜ |

## 2. Accesos y transferencia

| Activo | Método de transferencia | Estado |
|---|---|---|
| Repositorio GitHub | Acceso al repositorio/equipo | No transferido; sigue en poder del desarrollador |
| Render (servicios) | Invitación al equipo del propietario | No transferido |
| TiDB Cloud | Usuario/rol en la consola | No transferido |
| GitHub Actions secrets | Configuración por el propietario; nunca por issue | No configurados (`RENDER_DEPLOY_HOOK_URL`) |
| Passphrase de respaldo | Gestor de contraseñas / sobre físico, canal separado | **No existe una de producción** |
| Dominio `jaddasports.com` | Registrador | No comprado |

**Regla:** los secretos se transfieren por un canal distinto al del paquete y no se escriben en
el repositorio, el issue ni este anexo. La ausencia de transferencia se declara; no se simula.

## 3. Operación mínima que el receptor debe conocer

1. **Salud:** Render vigila `/health`; el smoke manual es frontend 200, `/health` 200,
   `/api/health` con `bd:"ok"` y `/api/productos?limit=1` 200.
2. **Respaldo:** `node scripts/respaldar-cifrado.mjs`; la passphrase va aparte. No hay passphrase
   operativa ni tarea diaria programada.
3. **Restauración:** probar primero en BD aparte con `node scripts/verificar-restauracion.mjs`;
   para una restauración real, seguir S06 y detener el backend.
4. **Incidentes:** [`docs/runbooks/salud-en-rojo.md`](../runbooks/salud-en-rojo.md) y
   [`docs/runbooks/respaldo-no-ejecutado.md`](../runbooks/respaldo-no-ejecutado.md).
5. **Soporte:** formulario de issue; P1 por contacto directo. Sin SLA ni guardia 24/7.
6. **Móvil:** la app es parcial; no prometer las 6 funciones pendientes ni un OTA que no se haya
   publicado.

## 4. Pendientes que el acta no convierte en obligaciones nuevas

| # | Pendiente | Impacto | Responsable (rol) |
|---:|---|---|---|
| 1 | Programar respaldo diario y copia fuera del sitio | RPO no garantizado | Operaciones / propietario |
| 2 | Crear passphrase de producción y custodiarla | Sin ella no hay recuperación | Seguridad / propietario |
| 3 | Restauración por una persona distinta | Gate de la rúbrica | QA / equipo receptor |
| 4 | Migrar MySQL 8.0 (EOL) a 8.4/9.7 LTS | Seguridad y soporte | DevOps / BD |
| 5 | Actualizar Expo/RN 0.81 (EOL) y revisar 147 vulnerabilidades | Seguridad móvil | Dev móvil |
| 6 | Activar `jadda_app` DML-only en TiDB | Mínimo privilegio real | BD / propietario |
| 7 | Configurar `release.yml` + hook de Render y ensayar rollback | Entrega continua | DevOps |
| 8 | Activar `uptime.yml` y definir canal de alerta | Detección temprana | Operaciones |
| 9 | Ejecutar capacitación formal y registrar asistencia | Transferencia real | Producto / soporte |
| 10 | Ejecutar el simulacro cruzado con otro equipo | Gate del bootcamp | Instructor / equipo |

## 5. Declaración

Este anexo es un documento de trabajo, **no una enmienda al acta**. No afirma que los pendientes
estén resueltos ni que exista un SLA. Su propósito es que la operación real sea reproducible y
que las brechas queden visibles para el receptor.
