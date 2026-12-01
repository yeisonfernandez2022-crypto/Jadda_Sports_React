# Entregable S08 — Mantenimiento, Soporte y Capacitación

| Campo | Valor |
|---|---|
| Proyecto | JADDA SPORTS — e-commerce de artículos deportivos (React SPA + Express + MySQL/TiDB Cloud) |
| Equipo | Yeison Fernández |
| Versión del software | `v1.0.0-462-gee3c6c5` (acta 2026-11-27) · `main` `ff242ba` (corte 2026-12-01) |
| Versión del plan | v1.1 |
| Fecha | 2026-12-01 |

> **Alcance:** calendario de mantenimiento, fin de soporte (EOL), Dependabot/auditoría, modelo
> de soporte N0–N3, runbooks y plan de capacitación/ayuda. La capacitación formal y la prueba de
> los runbooks por otra persona **no se ejecutaron**; se declaran pendientes. No hay SLA.

## Resumen de cumplimiento

| Requisito de la semana | Estado | Evidencia | Brecha declarada |
|---|:---:|---|---|
| Plan de mantenimiento con frecuencias y responsables | ✅ | §9.1 | Varias tareas siguen manuales y sin programar |
| Inventario EOL de componentes | ✅ | §9.1.2, consulta 2026-12-01 | MySQL 8.0 y React Native 0.81 ya están EOL |
| Dependabot configurado | 🟡 | `.github/dependabot.yml` | No está en `main`; no se observaron PRs de Dependabot |
| Auditoría de dependencias | 🟡 | Backend/frontend 0; móvil 147 | Móvil sin corregir; CI no audita móvil |
| Modelo de soporte N0–N3 | ✅ | §9.2 | Sin SLA, sin guardia 24/7, sin ticketing |
| Runbooks operativos | 🟡 | `docs/runbooks/` | Probados por el autor; falta prueba independiente |
| Plan de capacitación | 🟡 | §9.3 + guía existente | Sesión formal no ejecutada; sin asistencia |
| Guía rápida y FAQ | 🟡 | `docs/ayuda/` | Revisión externa pendiente; sin enlace dentro de la SPA |

**Conclusión:** el plan documental está completo. La operación real sigue siendo de una sola
persona, sin SLA y con dos componentes EOL. Eso se declara como riesgo abierto.

---

## 9.1 Plan de mantenimiento

### 9.1.1 Calendario

| Tarea | Tipo | Frecuencia | Automática / manual | Responsable (rol) | ¿Ventana? |
|---|---|---|---|---|---|
| Respaldo cifrado de BD | Preventivo | Diaria 23:30 | **Manual hoy**; script listo | Operaciones / BD | No |
| Revisión de `backups/backup.log` y archivo reciente | Preventivo | Diaria | Manual | Operaciones | No |
| Health check de Render | Preventivo | Continua | Automática (Render) | Plataforma | No |
| Revisión de errores 5xx y logs | Correctivo/preventivo | Semanal | Manual | Operaciones / Dev | No |
| Revisión de almacenamiento y conexiones TiDB | Preventivo | Semanal | Manual (consola) | Operaciones / BD | No |
| Triaje de Dependabot | Preventivo | Semanal | **Propuesto** (PRs automáticos) | Dev | No |
| `pnpm audit` backend/frontend/móvil | Preventivo | Mensual | Manual | Dev / Seguridad | No |
| Restauración de prueba en BD aparte | Preventivo | Mensual | Manual | BD / QA | No |
| Revisión de EOL y versiones | Preventivo | Trimestral | Manual | DevOps | No |
| Rotación de credenciales | Preventivo | Trimestral / incidente | Manual | Seguridad / propietario | Sí |
| Prueba de rollback de aplicación | Preventivo | Trimestral | Manual | DevOps / QA | Sí |
| Actualización de Expo/RN y OTA | Adaptativo | Por release móvil | Manual | Dev móvil | Sí |
| Release web: CI + smoke + tag | Perfectivo | Por release | Automática + manual | Dev / QA | Sí |
| Revisión de accesibilidad/UX | Perfectivo | Semestral | Manual | Producto / QA | No |

**Ventana propuesta:** 22:00–06:00 America/Bogota para cambios que reinicien servicios o roten
secretos. No hay una ventana acordada con un cliente externo ni SLA; es una recomendación
operativa. Las tareas que no reinician nada (auditoría, lectura de logs) pueden correr en
horario normal.

### 9.1.2 Fin de soporte (EOL)

Consulta realizada el **2026-12-01** en `endoflife.date` y en las imágenes reales del proyecto.
Las fechas son de la fuente citada; no se inventan.

| Componente | Versión observada | EOL | Fuente | Acción | Estado |
|---|---|---|---|---|---|
| MySQL local/compose | **8.0.46** (`mysql:8.0`) | **2026-04-30 (vencido)** | [endoflife.date/mysql](https://endoflife.date/mysql) | Migrar a **8.4 LTS** (EOL 2032-04-30) o evaluar 9.7 LTS (EOL 2034-04-30); probar dump/restore y compose | 🔴 Abierto, prioridad P1 |
| TiDB Cloud Starter | Gestionado por el proveedor | No aplica un EOL propio | Consola TiDB | Seguir el ciclo del proveedor; verificar compatibilidad MySQL 8 | 🟡 Dependencia de proveedor |
| Node.js (Dockerfiles/CI) | **22.23.5** | **2027-04-30** | [endoflife.date/nodejs](https://endoflife.date/nodejs) | Subir a Node 24 LTS (EOL 2028-04-30) o 26 LTS (EOL 2029-04-30) tras CI | 🟡 Planificado |
| nginx (frontend) | **1.31.10** (`nginx:alpine`, flotante) | 1.31 es mainline, sin EOL publicado | [endoflife.date/nginx](https://endoflife.date/nginx) | Fijar tag/digest; no confiar en `alpine` flotante | 🟡 Riesgo de cambio silencioso |
| React Native | **0.81.5** (Expo SDK 54) | **2026-02-11 (vencido)** | [endoflife.date/react-native](https://endoflife.date/react-native) | Actualizar Expo SDK/RN compatible; probar OTA y build | 🔴 Abierto |
| Expo SDK | **54.0.34** | Sin fecha EOL en la fuente consultada | Expo | Verificar política de Expo; planear upgrade junto con RN | 🟡 No verificado |
| Ubuntu Server (host alternativo) | 24.04 LTS recomendado, no desplegado | **2029-05-31** | [endoflife.date/ubuntu](https://endoflife.date/ubuntu) | Si se adopta, 24.04 o 26.04 LTS; `unattended-upgrades` | ⬜ No aplica hoy |
| Render Free | Gestionado | No aplica | Render | Monitorear cambios de plan/límites | 🟡 Dependencia de proveedor |
| pnpm | 11.8.0 en Dockerfiles; CI declara 12 | Sin EOL de SO | pnpm | Alinear versión para evitar lockfiles distintos | 🟡 Gap de reproducibilidad |

**Lectura:** MySQL 8.0 ya está fuera de soporte y es el riesgo más concreto. React Native 0.81
también está EOL; la app móvil es parcial y no se actualizó en este ciclo. Node 22 aún tiene
mantenimiento hasta 2027, pero conviene planear el salto. nginx no está EOL, pero el tag flotante
es un riesgo de reproducibilidad.

**Plan de migración MySQL 8.0 → 8.4 LTS (propuesto, no ejecutado):**

1. Congelar cambios y generar respaldo cifrado + verificación de restauración.
2. Levantar un MySQL 8.4 en un puerto distinto y restaurar el dump.
3. Ejecutar migraciones, pruebas de integración y smoke contra 8.4.
4. Comparar consultas críticas, colaciones y `utf8mb4_0900_ai_ci`.
5. Cambiar `mysql:8.0` por `mysql:8.4` en compose, reconstruir y repetir smoke.
6. Conservar 8.0 como rollback por una ventana; luego retirarlo.
7. Actualizar documentación y EOL.

---

## 9.2 Dependabot y auditoría de dependencias

### Dependabot

Se agregó [`.github/dependabot.yml`](../../.github/dependabot.yml) con:

| Ecosistema | Directorios | Frecuencia | Agrupación |
|---|---|---|---|
| npm | `/backend`, `/frontend`, `/movil`, `/tests` | Semanal, lunes | minor/patch en un PR por capa; major separado |
| GitHub Actions | `/` | Semanal | Un PR |
| Docker | `/backend`, `/frontend` | Semanal | Un PR por Dockerfile |

**Estado:** el archivo está en el árbol de trabajo, **no en `main`** al momento de este corte.
No se observaron PRs de Dependabot ni actualizaciones aplicadas. La configuración es una
propuesta operativa; su primer ciclo debe revisarse después de fusionarla.

### Auditoría ejecutada (2026-12-01)

| Capa | Comando | Resultado | Decisión |
|---|---|---|---|
| Backend | `corepack pnpm --prefix backend audit --prod --audit-level high` | **0 vulnerabilidades** | Sin acción |
| Frontend | `corepack pnpm --prefix frontend audit --prod --audit-level high` | **0 vulnerabilidades** | Sin acción |
| Móvil | `corepack pnpm --prefix movil audit --prod --audit-level high` | **147**: 11 low · 49 moderate · 84 high · 3 critical | Riesgo abierto; no se fuerza el upgrade |

**Móvil — paquetes críticos observados:** `tar` (DoS por entrada ilimitada), `shell-quote` y
`cross-spawn`; también aparecen `undici`, `node-forge`, `follow-redirects` y
`decode-uri-component` en la cadena de Expo CLI. La mayoría son dependencias transitivas de
herramientas de Expo, no necesariamente alcanzables en el runtime de la app; **no se verificó
explotabilidad**. No se aplicó un `pnpm audit fix --force` porque puede romper la compatibilidad
de Expo SDK 54 y no hay una suite móvil que cubra el cambio.

**Plan:** actualizar Expo/RN en una rama, ejecutar `npx expo install --check`, `expo-doctor`,
typecheck y pruebas; volver a auditar; si el riesgo sigue, documentar la aceptación temporal con
fecha de revisión. Mientras tanto, el móvil no se debe exponer a entradas no confiables más allá
de lo que ya hace la app.

### Controles que faltan

| Control | Estado | Qué falta |
|---|---|---|
| Auditoría de móvil en CI | ⬜ | Job con `continue-on-error` o bloqueante cuando la deuda baje |
| Escaneo de imágenes Docker | ⬜ | Trivy/Grype/Docker Scout y umbral de CVEs |
| Escaneo de secretos | 🟡 | `git grep` manual; falta gitleaks/trufflehog |
| Licencias | ⬜ | No se auditó compatibilidad de licencias |
| SBOM | ⬜ | No se genera |

El job `Dependency Audit` de CI solo cubre backend y frontend y tiene `continue-on-error`; no es
un gate bloqueante. La deuda móvil no se oculta: es el principal riesgo de seguridad de
dependencias del proyecto.

---

## 9.3 Modelo de soporte N0–N3

| Nivel | Quién | Alcance | Canal | Horario |
|---|---|---|---|---|
| **N0** | Usuario | Guía rápida, FAQ, manual de usuario, mensajes de la app | `docs/ayuda/` y manual | 24/7 autoservicio |
| **N1** | Triaje del equipo | Clasificar, reproducir, pedir evidencia, cerrar duplicados | Issue de GitHub (formulario) | Horario hábil, sin guardia |
| **N2** | Desarrollo | Corregir código, datos o configuración; desplegar fix | Issue + rama + CI | Horario hábil |
| **N3** | Proveedor | Render, TiDB, Wompi, Brevo, Cloudinary, Google | Consola/soporte del proveedor | Según proveedor |

**Canales:** el canal formal es el formulario de issue del repositorio; para P1 se admite
contacto directo acordado. No hay teléfono 24/7, ni mesa de ayuda con ticketing, ni SLA
contractual. El `CODEOWNERS` actual asigna todo a `@yeisonfernandez2022-crypto`; no hay equipo de
guardia.

### Prioridades

| Severidad | Definición | Primera respuesta objetivo | Resolución objetivo | Escalamiento |
|---|---|---|---|---|
| **P1** | Sitio caído, pérdida de datos, brecha de seguridad o pago real comprometido | Mismo día hábil, según disponibilidad | Mitigar primero; fix según causa | Contacto directo + proveedor N3 |
| **P2** | Flujo crítico roto (compra, pago, devolución, login) sin alternativa | 1 día hábil | 3 días hábiles o workaround | N2 |
| **P3** | Función secundaria degradada | 3 días hábiles | Próximo ciclo | N2 |
| **P4** | Cosmético, mejora, documentación | 5 días hábiles | Plan de mejora | N1/N2 |

Los tiempos son **objetivos internos de priorización**, no compromisos contractuales. El acta de
entrega dice expresamente que no hay SLA.

### Runbooks

| Runbook | Cuándo se usa | Qué produce | Última prueba |
|---|---|---|---|
| [`salud-en-rojo.md`](../runbooks/salud-en-rojo.md) | Frontend/API/BD no responde o `/api/health` marca `bd` degradado | Diagnóstico, reinicio, rollback o restauración; smoke final | Comandos ejecutados por el autor 2026-12-01; **sin prueba independiente** |
| [`respaldo-no-ejecutado.md`](../runbooks/respaldo-no-ejecutado.md) | No hay `.sql.gpg` nuevo, falla GPG, falta passphrase o disco lleno | Respaldo nuevo, verificación y copia fuera del sitio | Respaldo/restauración ejecutados 2026-12-01; **passphrase temporal eliminada y sin simulación de falla real** |

Los runbooks incluyen comandos copiables, criterios de éxito, evidencia que adjuntar y
escalamiento. No incluyen secretos ni datos personales.

---

## 9.4 Capacitación

### Audiencias y objetivos observables

| Sesión | Audiencia | Duración | Objetivo observable | Evaluación |
|---|---|---:|---|---|
| 1 | Cliente final | 45 min | Completa una compra sandbox, consulta el pedido y solicita una devolución | Demo guiada + checklist |
| 2 | Vendedor | 30 min | Publica un producto, gestiona una venta y responde un chat | Tarea práctica |
| 3 | Administrador | 60 min | Aprueba un producto, gestiona una orden, exporta un reporte y revisa el respaldo | Tarea práctica |
| 4 | Operaciones/soporte | 45 min | Ejecuta un respaldo cifrado, una restauración de prueba y diagnostica `/health` | Runbook + evidencia |

### Materiales

- [`docs/aceptacion/guia-capacitacion.md`](../aceptacion/guia-capacitacion.md) — temario por rol.
- [`docs/manuales/manual-usuario-final.md`](../manuales/manual-usuario-final.md) — manual por rol.
- [`docs/ayuda/guia-rapida.md`](../ayuda/guia-rapida.md) — guía de 5 minutos.
- [`docs/ayuda/preguntas-frecuentes.md`](../ayuda/preguntas-frecuentes.md) — FAQ.
- [`docs/runbooks/`](../runbooks/) — operación e incidentes.

### Ejecución

| Actividad | Fecha | Participantes | Estado |
|---|---|---|---|
| Sesión 1 cliente final | Por acordar | Ninguno externo | ⬜ No ejecutada |
| Sesión 2 vendedor | Por acordar | Ninguno externo | ⬜ No ejecutada |
| Sesión 3 administrador | Por acordar | Ninguno externo | ⬜ No ejecutada |
| Sesión 4 operaciones | Por acordar | Ninguno externo | ⬜ No ejecutada |
| Lista de asistencia / evaluación | — | — | ⬜ No existe |

**Limitación:** la transferencia del cierre es documental. No se afirma una capacitación que no
ocurrió. El propietario debe agendar las sesiones, usar datos demo y registrar asistencia y
resultado de la tarea práctica.

---

## 9.5 Ayuda en línea

| Documento | Contenido | Audiencia | Versión | Enlace |
|---|---|---|---|---|
| [`guia-rapida.md`](../ayuda/guia-rapida.md) | Registro, compra, pago sandbox, pedido, devolución, vendedor, admin, errores | Cliente / vendedor / admin | 1.0 · 2026-12-01 | README y docs |
| [`preguntas-frecuentes.md`](../ayuda/preguntas-frecuentes.md) | 15 preguntas de cuenta, pagos, envíos, devoluciones, retos, móvil y soporte | Todos | 1.0 · 2026-12-01 | README y docs |

**Prueba:** el autor revisó los pasos contra el manual y la UI; **no hubo prueba con una persona
externa**. No hay analítica de uso ni tickets que permitan medir si la guía resuelve dudas. Se
recomienda una prueba con 3 personas y ajustar los pasos que generen preguntas.

**Mantenimiento:** actualizar ambos documentos en cada release que cambie navegación, pagos,
envíos o devoluciones; el responsable es el rol de documentación/producto. No se promete
disponibilidad 24/7.

---

## Criterios de aceptación de la semana 8

| Criterio | ¿Se cumple? | Comentario |
|---|:---:|---|
| Calendario de mantenimiento | ✅ | Frecuencia, tipo, responsable y ventana |
| EOL identificado | ✅ | MySQL 8.0 y RN 0.81 vencidos; Node/nginx/Ubuntu con fecha |
| Dependabot | 🟡 | Configurado en el árbol, no fusionado ni ejecutado |
| Auditoría de dependencias | 🟡 | Backend/frontend limpias; móvil 147 |
| Soporte N0–N3 | ✅ | Niveles, canales, prioridades y escalamiento |
| Runbooks | 🟡 | Escritos y probados por el autor; falta prueba independiente |
| Capacitación | ⬜ | Material listo; sesión no ejecutada |
| Guía rápida/FAQ | 🟡 | Escritas; revisión externa pendiente |

**Veredicto honesto:** S08 es un plan operativo realista para un proyecto de una sola persona,
pero no una operación 24/7. Los riesgos que deben atenderse primero son MySQL 8.0 EOL, React
Native 0.81 EOL, las 147 vulnerabilidades del móvil y la ausencia de una tarea de respaldo
programada.
