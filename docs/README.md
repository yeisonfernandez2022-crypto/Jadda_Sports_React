# 📚 Documentación — JADDA SPORTS

> Documentación técnica completa del proyecto: requisitos, historias de usuario, restricciones, diagramas y planificación.

![RF](https://img.shields.io/badge/RFs-61%20documentados-e73737)
![HU](https://img.shields.io/badge/HUs-61%20documentadas-2563eb)
![RNF](https://img.shields.io/badge/RNFs-17%20documentados-16a34a)
![Verificación](https://img.shields.io/badge/Verificación-Noviembre%202026-f59e0b)

## Índice

### Requerimientos Funcionales
- [RF-001 a RF-061](RFs/) — 61 requerimientos funcionales documentados (verificación 2026-08: todos los RFs verificados contra la implementación real; 2026-08-28: +6 RF-056..061 para marketplace, usuarios, envío y PQR)
- [Matriz RF–HU (Excel)](entregables-asesoria/anexos/Matriz_RF_HU_Jadda_Sports.xlsx) — matriz generada desde los RF y HU documentados

### Historias de Usuario
- [HU-001 a HU-061](HUs/) — 61 historias de usuario con criterios de aceptación

### Requerimientos No Funcionales
- [RNF-001 a RNF-017](RNFs/) — 17 requerimientos no funcionales (RNF-016 auditoría, RNF-017 idempotencia)

### Diagramas
- [Arquitectura del Sistema](diagrams/arquitectura.md) — Diagrama de componentes, secuencia de autenticación y flujo de compra
- [Base de Datos](diagrams/base-de-datos.md) — Diagrama entidad-relación y estructura de tablas
- [Diccionario de Datos](diagrams/diccionario-de-datos.md) — Definición de las **39 tablas**: columnas, tipos, llaves, estados y relaciones (2026-11-20)
- [Flujos de Usuario](diagrams/flujos.md) — Diagramas de flujo: registro, compra, admin y mapa de navegación
- [Casos de Uso](diagrams/casos-uso.md) — Actores (visitante/cliente/vendedor/admin), 32 casos de uso con relaciones «include»/«extend» y trazabilidad CU → RF (61/61)

### Planificación
- [Estado del Proyecto](estado-del-proyecto.md) — estado funcional y cifras de pruebas/cobertura al **2026-11-27**
- [Licencias de Terceros](licencias-terceros.md) — Inventario completo de licencias: 895 dependencias npm de las 3 capas, herramientas de desarrollo y servicios externos (Cloudinary, Wompi, TiDB, ip-api, Google OAuth...) con su régimen (generado 2026-11-12 con `pnpm licenses list`)
- **Entregables del bootcamp de asesoría** (`entregables-asesoria/`): [S01 · Plan de trabajo](entregables-asesoria/entregable-s01-plan-de-trabajo.md) · [S02 · Sprint 1 dominio/persistencia](entregables-asesoria/entregable-s02-sprint-1-review.md) · [S03 · Sprint 2 autenticación](entregables-asesoria/entregable-s03-sprint-2-review.md) · [S04 · Sprint 3 API CRUD](entregables-asesoria/entregable-s04-sprint-3-review.md) · [S05 · Sprint 4 reglas de negocio](entregables-asesoria/entregable-s05-sprint-4-review.md) · [S06 · Sprint 5 integración FE-BE](entregables-asesoria/entregable-s06-sprint-5-review.md) · [S07 · Sprint 6 flujos secundarios](entregables-asesoria/entregable-s07-sprint-6-review.md) · [S08 · Sprint 7 pruebas/errores](entregables-asesoria/entregable-s08-sprint-7-review.md) · [S09 · Cierre ≥90% con gate Docker](entregables-asesoria/entregable-s09-cierre-final.md) · [**Retrospectiva de los 4 trimestres**](entregables-asesoria/retrospectiva-4-trimestres.md)
- [Plan de Trabajo](planeacion/plan%20de%20trabajo.md) — Módulos, fases, cronograma y equipo
- [Restricciones del Proyecto](planeacion/Restricciones%20del%20Proyecto.md) — Stack, seguridad y flujo de trabajo
- [Estrategia de Pruebas](calidad/estrategia-pruebas.md) — Pirámide (**1123 unitarias BE · 132 integración MySQL real · 855 FE · 20 specs Playwright**), mocks y CI; métricas de cobertura con fecha explícita
- [Matriz de Rotación de Pruebas](calidad/matriz-rotacion.md) — Plan de cobertura completo de la pirámide

### Testing — Bootcamp ADSO (S1–S9)
- [Hallazgos del Trimestre](testing/hallazgos.md) — **25 hallazgos reales** por capa (23 corregidos · 2 proceso) con detección y evidencia
- [Preparación de Sustentación](testing/preparacion-sustentacion.md) — Guion explicar/romper/escribir por capa con tests reales del proyecto + preguntas típicas
- [Cobertura ≥80% — handoff](testing/pendiente-cobertura-80.md) — Métrica fusionada vigente, gap a 80%, puntos fuertes/débiles y prompt de reanudación
- [Matriz de Rotación (formato bootcamp)](matriz-rotacion.md) — S1–S9 con líder único (nota honesta), cobertura semanal real y registro de vocero
- [Estrategia de Pruebas (formato bootcamp)](estrategia-pruebas.md) — 7 secciones ≤2 páginas para la sustentación, con enlaces al CI y cifras comprobables

### Implantación (Despliegue e Infraestructura)
- [**Plan de Implantación (maestro por semanas)**](implantacion/plan-implantacion.md) — **Plan v1.1 (2026-12-01)**: mapa semana↔entregable, §1–§10 documentados con evidencia y **brechas declaradas** (gate cruzado no ejecutado, TiDB sin `jadda_app`, MySQL 8.0 EOL)
- [Entregable S01 — Ficha Técnica](entregables/entregable-s01-ficha-tecnica.md) — Semana 1 (CE-1, CE-2): inventario, requisitos y verificación con script
- [Entregable S02 - Planes](entregables/entregable-s02-planes.md) - Semana 2 (CE-3, CE-4): migración, respaldo (RPO 24h/RTO 1h) e instalación con evidencia real
- [Entregable S03 - Hosting y Dominio](entregables/entregable-s03-hosting-dominio.md) - Semana 3 (CE-1): hosting propio justificado, dominio `jaddasports.com` + DNS, reverse proxy Caddy (`deploy/Caddyfile`) y HTTPS con evidencia real (`tls internal` + `curl --resolve`)
- [Entregable S04 - Procedimiento de Despliegue](entregables/entregable-s04-procedimiento-despliegue.md) — Semana 4: instalación y gate Docker
- [Entregable S05 - Configuración y Verificación](entregables/entregable-s05-configuracion-y-verificacion.md) — Semana 5: variables, CORS, arranque y smoke
- [Entregable S06 - Seguridad y Respaldo](entregables/entregable-s06-seguridad-y-respaldo.md) — Semana 6: cuentas/roles, privilegios MySQL probados, secretos y **respaldo cifrado + restauración 38/38**
- [Entregable S07 - Pipeline y Monitoreo](entregables/entregable-s07-pipeline-y-monitoreo.md) — Semana 7: CI `46714668799`, release/uptime propuestos y rollback
- [Entregable S08 - Mantenimiento, Soporte y Capacitación](entregables/entregable-s08-mantenimiento-soporte-y-capacitacion.md) — Semana 8: calendario, EOL, Dependabot, soporte N0–N3 y runbooks
- [Entregable S09 - Aceptación y Entrega](entregables/entregable-s09-aceptacion-y-entrega.md) — Semana 9: consolidación, UAT 38 (37+1), acta y **gate cruzado no ejecutado**
- [01 · Preparación de la Plataforma](implantacion/01-preparacion-plataforma.md) — Requisitos HW/SW verificados contra el servidor real
- [02 · Plan de Migración y Respaldos](implantacion/02-plan-migracion-respaldos.md) — Estrategia de migración + backups diarios con restauración probada
- [03 · Guía de Despliegue](implantacion/03-guia-despliegue.md) — Publicación local/LAN (Docker) como referencia y rollback; la producción pública corre en Render + TiDB Cloud
- [04 · Despliegue de Producción](implantacion/04-despliegue-produccion.md) — Perfil `deploy/compose.prod.yaml` (ex docker-compose.prod.yml, renombrado en S04) como alternativa autogestionada: nginx TLS 443, secretos obligatorios y smoke puerta a puerta
- [05 · Guía de Seguridad](implantacion/05-guia-seguridad.md) — Sesión/cookies, CSRF, CORS, trust proxy, cabeceras, rate limiting, subidas, secretos (2026-10-21)
- [06 · Despliegue en Oracle Cloud](implantacion/06-despliegue-oracle.md) — **Guía maestra del despliegue en la VM** (Always Free ARM A1, mismo compose de producción, MySQL en la VM): TLS/dominio, respaldos y restauración (§12), servicios (§13), frontend estático (§14), checklist dominio/HTTPS (§15) y mapa de las 8 guías (§16)
- [Inventario de brechas (auditoría continua)](auditoria/estado-brechas.md) — Estado por área: seguridad ✅ (fase 1), disponibilidad/observabilidad/rendimiento/arquitectura/CI/UX/privacidad en fases 2-7 · plan paralelo pre-producción F1–F6 completado (pasarela Wompi sandbox incluida)
- [Purga de media del historial git](auditoria/purga-media-filter-repo.md) — **EJECUTADA (2026-10-22)** con `git filter-repo`: pack 94,56 → 3,77 MiB
- [Pasarela de pagos Wompi (sandbox)](auditoria/pasarela-pagos-plan.md) — **EJECUTADA (2026-10-24)**: `PENDIENTE_PAGO + /api/pagos (config · pagar · estado · webhook HTTPS)` + llaves sandbox + §5 con convenciones y evidencia
- [Estado de la documentación por archivo](auditoria/estado-documentacion.md) — Inventario histórico al 2026-10-24 + **§13 corte vigente 2026-11-27**: 215 archivos `.md`, documentos del cierre y ruling de limpieza
- Scripts operativos Windows: `scripts/backup.ps1` · `scripts/restaurar-backup.ps1` · `scripts/mediciones-rnf.ps1` · `scripts/sql/usuarios-produccion.sql` · **`scripts/respaldar-cifrado.mjs`** · **`scripts/verificar-restauracion.mjs`** · **`scripts/verificar-privilegios.mjs`**
- Scripts operativos Linux (VM Oracle, guía 06 §12-§17): `scripts/desplegar-prod.sh` (despliegue idempotente) · `scripts/respaldar.sh` (`RETENER_DIAS`) · `scripts/restaurar.sh` · `scripts/verificar-restauracion.sh` · `scripts/verificar-requisitos.sh` (sección 8 = producción)

### Operación, runbooks y ayuda
- [Runbooks operativos](runbooks/README.md) — salud en rojo y respaldo no ejecutado, con comandos y criterios de cierre
- [Guía rápida](ayuda/guia-rapida.md) — compra, pedido, devolución, vendedor y admin en 5 minutos
- [Preguntas frecuentes](ayuda/preguntas-frecuentes.md) — cuenta, pagos, envíos, devoluciones, retos, móvil y soporte
- [Anexo operativo al acta](aceptacion/anexo-operativo-entrega.md) — evidencia posterior a la firma; **no modifica el acta**

### Manuales
- [Manual de Instalación](manuales/manual-instalacion.md) — Paso a paso para el instalador técnico
- [Manual Técnico](manuales/manual-tecnico.md) — Arquitectura, modelo de datos, mapa completo del API y seguridad
- [Manual de Usuario Final](manuales/manual-usuario-final.md) — Guías por rol: visitante, cliente, vendedor y administrador

### Documentación técnica
- [Backend — Módulo Usuario](backend/backend-usuario.md) — Controllers y rutas orientados al usuario final (excluye panel admin)

### Calidad de Software
- [**Evaluación ISO/IEC 25010 (maestro)**](calidad/evaluacion-iso-25010.md) — 9 características · 40 subcaracterísticas con evidencia, verificación y valoración (22 Alta · 10 Media · 4 Parcial · 4 Pendiente) + matriz de trazabilidad TP/smoke
- [Revisión técnica del proyecto (2026-10-20)](calidad/revision-tecnica-2026-10-20.md) — Auditoría estática del repositorio: hallazgos y estado del trabajo
- [Marco de Calidad ISO 25010 / PSP / CMMI](calidad/marco-calidad.md)
- [Evaluación de RNFs con mediciones reales](calidad/informe-evaluacion-rnf.md) (+ `calidad/resultados-mediciones.md` generada por script)
- [Informe Técnico de Evaluación de Calidad](calidad/informe-evaluacion-calidad.md)
- [**Informe final de cierre**](calidad/informe-final-cierre.md) — 23 incidencias corregidas, verificación ejecutada y 10 pendientes con dueño
- [Bitácora de Lecciones Aprendidas](calidad/bitacora-lecciones-aprendidas.md) — 18 lecciones con causa raíz
- [Plan de Mejora Continua](calidad/plan-mejora-continua.md) — Matriz MC-01..MC-16

### Aceptación y Entrega
- [Plan de Pruebas de Aceptación (UAT)](aceptacion/pruebas-aceptacion.md) — **38 casos TP-001..TP-038 ejecutados** en modalidad automatizada + inspección (37 ✅ · 1 parcial · 0 fallos)
- [Acta de Entrega y Aceptación](aceptacion/acta-entrega.md) — **Firmada electrónicamente 2026-11-27**; alcance 61/67 ≈ 91,0 % y limitaciones declaradas
- [Guía de Capacitación](aceptacion/guia-capacitacion.md) — 3 sesiones por rol + evaluación práctica (material listo; sesión formal pendiente)

### App Móvil
- [Índice móvil](../movil/docs/README.md) — Stack, estructura de rutas, cómo correr (dev client + OTA/EAS) y variables de entorno
- [RFs del móvil](../movil/docs/RFs-movil.md) — Cobertura de RFs en la app móvil: tabla de estado, detalle de los principales y pendientes específicos (corte 2026-11-11)

## Estado General

| Módulo | Estado | Prioridad |
|--------|--------|-----------|
| Autenticación (registro, login, OAuth, recuperación) | Implementado | Alta |
| Catálogo de productos | Implementado | Alta |
| Carrito de compras | Implementado | Alta |
| Checkout y pagos (pasarela Wompi en sandbox: `PENDIENTE_PAGO → CONFIRMADA/CANCELADA`, webhook firmado + idempotencia, expiración **10 min** con job cada 1 min) | Implementado | Alta |
| Reseñas y valoraciones | Implementado | Media |
| Favoritos / Lista de deseos | Implementado | Baja |
| PQR / Soporte | Implementado | Media |
| Perfil de usuario | Implementado | Alta |
| Historial de compras | Implementado | Media |
| Panel administrador (productos, variantes) | Implementado | Alta |
| Dashboard admin rediseñado (KPIs, comparativo HOY vs ayer, gráfica 30 días, top 5) | Implementado | Alta |
| Carrusel de banners de portada administrable | Implementado | Media |
| Borrado inteligente en admin (productos, usuarios y catálogos) | Implementado | Media |
| Alta de proveedor y categoría al vuelo desde el formulario de producto | Implementado | Baja |
| Documentación interactiva del API (Swagger UI + OpenAPI) | Implementado | Media |
| Reportes de ventas por rango de fechas | Implementado | Media |
| Estadísticas de productos más vendidos | Implementado | Baja |
| Gestión de categorías (admin) | Implementado | Media |
| Confirmación de pedido por email | Implementado | Media |
| Factura digital PDF (descargable + adjunta al email) | Implementado | Alta |
| Cancelar pedido | Implementado | Media |
| Notificaciones de estado pedido/envío (email + in-app) | Implementado | Media |
| Admin: Ver todos los pedidos | Implementado | Media |
| Aviso de reposición de stock | Implementado | Baja |
| Compartir productos en redes sociales | Implementado | Baja |
| Devoluciones (solicitud cliente + aprobar/rechazar admin + reingreso stock) | Implementado | Media |
| Recomendaciones personalizadas por compras previas | Implementado | Baja |
| Retos deportivos (unirse, evidencias, cupón RETO-) | Implementado | Baja |
| Planes de entrenamiento con progreso | Implementado | Baja |
| Métodos de pago guardados en el perfil | Implementado | Media |
| Notificaciones in-app (campana) | Implementado | Media |
| Login social (Google) | Implementado | Media |
| Foto de perfil (subida desde navegador) | Implementado | Baja |
| Subida de imágenes de productos (admin) | Implementado | Media |
| Newsletter | Implementado | Baja |
| Formulario de contacto | Implementado | Media |
| Historial de navegación (recientemente vistos) | Implementado | Baja |
| Solicitud para ser vendedor (pública, informal) | Implementado | Alta |
| Gestión de solicitudes de vendedores (admin) | Implementado | Alta |
| Administración de usuarios (perfil + ventas) | Implementado | Media |
| Gestión de productos por vendedor (PENDIENTE/APROBADO) | Implementado | Alta |
| Cálculo de costo de envío por ubicación | Implementado | Media |
| Gestión de PQR | Implementado | Media |
| Chat cliente ↔ vendedor ↔ JADDA (soporte y devoluciones) | Implementado | Alta |
| Escalación de devoluciones a JADDA con hilos separados | Implementado | Media |
| Marketplace: productos, ventas y reportes del vendedor | Implementado | Alta |
| Reportes del vendedor descargables (Excel/PDF) | Implementado | Media |
| Cupones de reto con compra mínima escalada | Implementado | Baja |
| Envío gratis desde $800.000 con barra de progreso | Implementado | Media |
| App móvil (React Native) | En desarrollo (chat de soporte del cliente y push pendientes; checkout/reseñas implementados) | Alta |

## Nota de verificación (Agosto 2026 · actualizada 2026-10-20)

Los 61 RFs fueron revisados contra el código real (rutas, controladores y pantallas). Resultado:
- **61/61 documentados como Implementado**, con 2 matices de alcance: RF-007/RF-008 (filtros y orden son client-side) y RF-018 (detalle de endpoints internos).
- RF-023 (cancelación con liberación de stock + RN-010 real) y RF-029 (inventario con `MOVIMIENTOS_STOCK`) quedaron completos el 2026-08-13.
- Los 6 nuevos RF-056..061 (solicitud/gestión de vendedores, admin de usuarios, productos de vendedor, envío y PQR) están implementados.

Estado de los RNF:
- **13 implementados.**
- **3 parciales:** RNF-002 (falta evaluación formal OWASP; HTTPS público y CSRF por `Origin` ya operan), RNF-003 (sin pruebas de carga), RNF-004 (sin monitoreo/uptime).
- **1 en desarrollo:** RNF-009 (app móvil).

**Actualización 2026-08-24:** el faltante de respaldos quedó resuelto — `scripts/backup.ps1`/`restaurar-backup.ps1` con ciclo backup→restauración verificado E2E; la evaluación completa de los **17 RNFs** con mediciones reales vive en [calidad/informe-evaluacion-rnf.md](calidad/informe-evaluacion-rnf.md).

**Actualización 2026-08-28:** auditoría de funcionalidades vs implementación detectó 6 huecos (solicitud vendedores, gestión admin vendedores, admin usuarios, productos vendedor, envío, PQR) y 2 RNFs de integridad; se documentaron como RF-056..061 / HU-056..061 / RNF-016..017 y se deduplicaron variantes con índice único `uq_variante_producto`.

**Actualización 2026-10-20:** limpieza integral — dependencias sin uso eliminadas, lockfiles regenerados, CI reescrito, rutas de chat restauradas y documentación alineada. (La suite Playwright, que en ese corte se reportó eliminada, está **activa de nuevo y es oficial**: `tests/e2e/smoke.spec.ts` con 20 specs × 2 proyectos + job `e2e-playwright` en CI.) Ver [estado-del-proyecto.md](estado-del-proyecto.md).

**Actualización 2026-10-22:** plan paralelo pre-producción F1–F6 completado en la rama `chore/produccion` — secretos fail-fast, gate de datos demo, hardening (log JSON + headers + subidas validadas), checkout concurrente con `FOR UPDATE` y estado `PENDIENTE_PAGO`, **media solo-Cloudinary** (repo sin binarios, solo `.gitkeep`) y patrón genérico de pasarela pendiente de proveedor. Pruebas verificadas: 57 unitarias + 16 de integración (MySQL real) en backend. Ver [auditoria/estado-brechas.md](auditoria/estado-brechas.md).

**Actualización 2026-10-24 (corte histórico):** pasarela de pagos **Wompi EJECUTADA en modo sandbox** (dinero de prueba): con `PAYMENT_GATEWAY=wompi` la venta nace `PENDIENTE_PAGO`, `POST /api/pagos/pagar` devuelve la URL firmada del widget (`signature:integrity` SHA256), la confirmación llega por sondeo (`GET /api/pagos/estado/:idVenta`, 3,5 s) o por webhook autenticado (`POST /api/pagos/webhook`, checksum SHA256 + idempotencia en la tabla nueva `PAGOS_EVENTOS`, 36 tablas en total), y los pagos mayores a 48 h se cancelan automático con reingreso de stock (job cada 15 min). Granulación admin y banners actualizados; los e2e sandbox demostraron el ciclo completo (25/25 sondas + 10/10 UI msedge, temporales borrados). Suites de ese corte: **68 unitarias backend** (+11 en `utils/pagos.test.js`) · integración 16 · frontend 51 · E2E Playwright 40 · humo 23. CI ajustado (concurrency + humo solo manual). Fusionado a `main` (últimos commits `736ae2e`, `553ce4a`). Ver [auditoria/pasarela-pagos-plan.md](auditoria/pasarela-pagos-plan.md).

**Actualización 2026-11-20 (estado vigente):**
- **Esquema:** 39 tablas / 302 columnas / 45 FKs; se suman `BANNERS`, `NEWSLETTER_SUSCRIPTOS`, `NEWSLETTER_ENVIOS` y columnas de borrado lógico, expiración de pago y seguridad.
- **Pagos:** la venta `PENDIENTE_PAGO` expira a los **10 min** (`PAGOS_EXPIRA_MINUTOS`) y el job revisa cada minuto; las cifras de 48 h/15 min del párrafo anterior son históricas.
- **Funcionalidades:** carrusel de banners administrable, dashboard admin rediseñado, borrado inteligente, alta de proveedor/categoría al vuelo y Swagger UI/OpenAPI (`/api-docs`, `/api-docs.json`).
- **Pruebas:** 1072 unitarias backend (75 archivos) · 132 integración · 581 frontend (59 archivos) · 20 specs E2E · 25 checks de humo.
- **Cobertura:** backend fusionado 93.99/84.13/98.49/99.85 % con trinquete `COBERTURA_UMBRAL=80`; frontend 51.01/45.57/47.30/54.94 % con umbrales 51/45/47/54.
- **Producción:** Render Free (SPA + API) + TiDB Cloud; HTTPS de plataforma y CSRF por verificación de `Origin`. Detalle en [estado-del-proyecto.md](estado-del-proyecto.md).

## Stack Tecnológico

| Capa | Tecnología | Versión |
|------|-----------|---------|
| Frontend Web | React + TypeScript + Vite | React 19, Vite 8 |
| Backend API | Node.js + Express | Express 5 |
| Base de Datos | TiDB Cloud Starter (MySQL 8 compatible) / MySQL 8.0 local | Serverless, TLS :4000 |
| App móvil | React Native + Expo Router | Expo 54 |
| Autenticación | Passport.js + express-session + bcrypt | — |
| Contenedores | Docker + Docker Compose | — |
