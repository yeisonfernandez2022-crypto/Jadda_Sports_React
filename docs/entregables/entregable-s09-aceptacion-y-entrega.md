# Entregable S09 — Aceptación y Entrega (sección 10 del plan)

| Campo | Valor |
|---|---|
| Proyecto | JADDA SPORTS — e-commerce de artículos deportivos (React SPA + Express + MySQL/TiDB Cloud) |
| Equipo | Yeison Fernández |
| Versión del plan | **v1.1** (2026-12-01) |
| Versión del software | `v1.0.0-462-gee3c6c5` (acta 2026-11-27) · `main` `ff242ba` (corte 2026-12-01) |
| Fecha | 2026-12-01 |

> **Dos decisiones distintas, no una sola:** (1) el **cliente** aceptó la entrega del software
> con el alcance y las exclusiones del acta del 2026-11-27; (2) el **Producto del bootcamp**
> (Plan de Implantación consolidado y validado en un simulacro cruzado) **no se puede declarar
> aprobado** porque el simulacro con otro equipo no se ejecutó. Este documento separa ambas
> cosas para no convertir una aceptación de cliente en un gate que no ocurrió.

---

## 10.1 Consolidación

| Sección | ¿Completa? | Documento / evidencia | Observaciones |
|---|:---:|---|---|
| 1. Ficha técnica | ✅ | [S01](entregable-s01-ficha-tecnica.md) | Hardware/software y requisitos; el host real es Render, no la VM del laboratorio |
| 2. Migración | ✅ | [S02](entregable-s02-planes.md) · [S05](entregable-s05-configuracion-y-verificacion.md) | Corte a TiDB ejecutado; rollback local documentado |
| 3. Respaldo | 🟡 | [S06](entregable-s06-seguridad-y-respaldo.md) | Cifrado y restauración local probados; falta passphrase operativa, tarea diaria, copia externa y restaurador independiente |
| 4. Hosting y dominio | 🟡 | [S03](entregable-s03-hosting-dominio.md) | Producción en Render + TiDB con HTTPS de plataforma; `jaddasports.com` no se compró |
| 5. Instalación | ✅ | [S04](entregable-s04-procedimiento-despliegue.md) · [S05](entregable-s05-configuracion-y-verificacion.md) | Gate Docker de clon limpio ejecutado por el mismo equipo; smoke público 2026-12-01 |
| 6. Configuración | ✅ | [S05](entregable-s05-configuracion-y-verificacion.md) | Variables, CORS, orden de arranque y smoke |
| 7. Seguridad | 🟡 | [S06](entregable-s06-seguridad-y-respaldo.md) | Roles MySQL probados; TiDB sigue con cuenta de más privilegios; sin host Linux/SSH/UFW |
| 8. Pipeline y monitoreo | 🟡 | [S07](entregable-s07-pipeline-y-monitoreo.md) | CI verificado; release, sonda externa y rollback de app no ejecutados |
| 9. Mantenimiento, soporte y capacitación | 🟡 | [S08](entregable-s08-mantenimiento-soporte-y-capacitacion.md) | Calendario/soporte/runbooks; capacitación formal no ejecutada; MySQL 8.0 y RN 0.81 EOL |

### Registro de cambios del plan

| Versión | Fecha | Cambios |
|---|---|---|
| 1.0 | 2026-11-27 | Consolidación inicial de las secciones 1–9; UAT de 38 casos y acta electrónica |
| **1.1** | **2026-12-01** | Se enlazan S06–S09 del bootcamp; se agrega el respaldo cifrado y la restauración del 2026-12-01; se actualiza el run de CI `46714668799`; se declaran EOL, deuda móvil y gate cruzado no ejecutado. **No se modifica el acta firmada.** |

---

## 10.2 Pruebas de aceptación

| Métrica | Valor |
|---|---:|
| Casos totales | **38** |
| Aprobados (✅ A + ✅ I) | **37** |
| Parciales (🟡 P) | **1** (TP-017: video >10 MB no ejecutado; la regla y el flujo sí están probados) |
| Fallados (❌) | **0** |
| Aprobación global | **37/38 = 97,4 %** |
| Casos críticos (compra, postventa, seguridad) | **100 %** |

**Criterio acordado antes de ejecutar:** 100 % de casos críticos y ≥90 % global. Se cumple. La
decisión documentada es **aceptar con observaciones**, no “todo perfecto”.

**Limitaciones declaradas:**

- Modalidad **automatizada + inspección**, sin sesión presencial con un cliente externo.
- La entrega real de correo SMTP no se re-verificó; sí la composición, el PDF y la lógica.
- Wompi se validó en **sandbox**; no hay cuenta de producción ni llaves `pub_prod_/pris_prod_`.
- El respaldo se probó en local; la tarea diaria y el respaldo de TiDB Cloud siguen pendientes.
- No hubo revisor de calidad independiente.

**Evidencia:** [`docs/aceptacion/pruebas-aceptacion.md`](../aceptacion/pruebas-aceptacion.md).

---

## 10.3 Simulacro cruzado (gate)

### Registro

| Campo | Valor |
|---|---|
| Proyecto | JADDA SPORTS |
| Equipo que entrega | Yeison Fernández (desarrollador) |
| Equipo que instala | **Ninguno** — no hubo equipo externo |
| Observador | **Ninguno** — no hubo observador independiente |
| Versión del plan | v1.1 (2026-12-01) |
| Versión del software | `v1.0.0-462-gee3c6c5` |
| Servidor usado | No hubo servidor limpio de otro equipo; el gate Docker se ejecutó en el entorno del mismo desarrollador |
| Tiempo máximo acordado | No acordado |
| Hora de inicio / fin | No ejecutado |

### Criterios del gate

| # | Criterio | ¿Logrado? | Evidencia / motivo |
|---:|---|:---:|---|
| 1 | Requisitos verificados con el script en un servidor limpio | ⬜ | `scripts/verificar-requisitos.sh` se ejecutó en el entorno local, no en un servidor de otro equipo |
| 2 | Instalación completa y servicios sanos | 🟡 | Gate Docker de clon limpio documentado por el mismo equipo; no lo repitió un tercero |
| 3 | Datos restaurados desde el paquete cifrado | 🟡 | Restauración local 38/38 tablas y 2.539/2.539 filas (2026-12-01), mismo operador |
| 4 | Smoke de la instalación | 🟡 | Smoke público 3/3 el 2026-12-01; no es smoke de una instalación externa |
| 5 | Contraseñas/passphrase por canal distinto al paquete | ⬜ | No hay transferencia a un equipo receptor ni passphrase de producción |
| 6 | Registro del observador y desviaciones | ⬜ | No hubo observador |
| 7 | Tiempo medido y dentro del máximo | ⬜ | No se acordó máximo ni se midió |
| 8 | Acta del simulacro | ⬜ | No existe |

### Resultado

> **Gate no ejecutado → el Producto del bootcamp no se declara aprobado según la rúbrica de la
> semana 9.** No es un fallo del software: es una validación independiente que no ocurrió. La
> aceptación del cliente del 2026-11-27 es un acto distinto y se conserva.

No se simula el gate con el mismo desarrollador ni con una IA haciendo de “equipo externo”. Eso
sería fabricar evidencia. La rúbrica exige que otro equipo instale desde el plan y que un
observador registre desviaciones; ninguna de las dos condiciones se cumplió.

### Qué falta para cerrarlo

1. Asignar un equipo instalador y un observador por el instructor.
2. Entregar el plan v1.1, el repositorio y el paquete cifrado; la passphrase por un canal distinto.
3. Usar una VM/entorno limpio, sin contenedores ni volúmenes previos.
4. Instalar solo con el plan, sin ayuda del desarrollador; cada pregunta cuenta como desviación.
5. Restaurar la BD y ejecutar el smoke de la instalación.
6. Medir tiempo, registrar desviaciones y firmar el registro del simulacro.
7. Corregir el plan y emitir v1.2 si hay desviaciones.
8. Repetir el gate hasta que pase.

---

## 10.4 Acta de entrega

| Campo | Valor |
|---|---|
| Acta | [`docs/aceptacion/acta-entrega.md`](../aceptacion/acta-entrega.md) |
| Fecha | **2026-11-27** |
| Modalidad | Electrónica, sin certificado digital ni sesión presencial |
| Versión entregada | `v1.0.0-462-gee3c6c5` (Render + TiDB Cloud) |
| Alcance | Web 61/61 HU; móvil parcial (6 incrementos pendientes, 61/67 ≈ 91,0 %) |
| SLA | **No se acuerda SLA formal** |
| Revisor independiente | No aplica; queda pendiente |
| Anexo operativo | [`anexo-operativo-entrega.md`](../aceptacion/anexo-operativo-entrega.md) — **no modifica el acta** |

**Declaración de rol dual:** el mismo firmante actúa como desarrollador y como representante del
cliente. Se declara expresamente para no simular una validación independiente. El acta no se
editó en este corte; el anexo agrega evidencia operativa posterior (respaldo cifrado, CI,
EOL y pendientes) sin cambiar alcance, aceptación, SLA ni firmas.

**Etiqueta Git:** el tag `v1.0.0` existe, pero está fechado 2026-11-04 y **no es ancestro de
`main`**. La versión del acta es un `git describe` (`v1.0.0-462-gee3c6c5`), no un tag de release
inmutable. El workflow de release por etiqueta está propuesto y no se ejecutó. Esta es una brecha
de trazabilidad que el propietario debe cerrar con un tag `v1.1.0` (o la versión que decida) y
un release real.

---

## 10.5 Socialización y retroalimentación

| Actividad | Fecha | Resultado |
|---|---|---|
| Demo integrada con cliente externo | No ejecutada | ⬜ Sin feedback externo |
| Presentación de resultados (10 min) | No ejecutada | ⬜ Guion listo, sin audiencia |
| Encuesta de satisfacción | No ejecutada | ⬜ Sin datos |
| Revisión de lecciones aprendidas | 2026-11-27 | ✅ Documentada en `docs/calidad/informe-final-cierre.md` |

**Guion de demo propuesto (no ejecutado):** abrir producción → registro/login → catálogo →
carrito → checkout sandbox → confirmación y factura → panel admin/orden → `/api/health` →
respaldo cifrado y restauración en BD aparte → preguntas. Duración objetivo: 10–15 min.

**Lecciones del ciclo:**

| Qué funcionó | Qué no funcionó |
|---|---|
| CI amplio y reproducible; 10 jobs verdes | Una sola persona para desarrollo, operación y validación |
| Respaldo cifrado con verificación SHA-256 | Sin tarea diaria, copia externa ni restaurador independiente |
| Documentación y runbooks extensos | Capacitación formal y prueba externa no ejecutadas |
| UAT de 38 casos con 0 fallos | Sin cliente externo ni revisor independiente |
| Producción pública estable | Monitoreo externo, release por tag y rollback de app sin ensayo |

**Canal de feedback:** formulario de issue del repositorio; para P1, contacto directo acordado.
No hay SLA ni encuesta automatizada.

---

## 10.6 Cumplimiento de la rúbrica

| Criterio | Evidencia | Estado |
|---|---|:---:|
| CE-1 — Prepara la plataforma tecnológica | S01, S04, S06 | 🟡 Render/TiDB operativos; sin host Linux propio; MySQL 8.0 EOL |
| CE-2 — Verifica requisitos mínimos de hardware | S01 + smoke público | 🟡 Requisitos locales verificados; sin prueba de capacidad/carga en producción |
| CE-3 — Plan de migración de datos | S02, S05 | ✅ Corte a TiDB ejecutado; rollback local documentado |
| CE-4 — Plan de respaldo | S06 | 🟡 Cifrado/restauración local; faltan 3-2-1, automatización y restaurador independiente |
| CE-5 — Plan de instalación | S04, S07, S08 | 🟡 Gate Docker propio; release/monitoreo/capacitación no cerrados |
| Producto: plan consolidado + gate cruzado | S09 §10.1–10.3 | ⬜ **Gate no ejecutado** |

---

## Estado final

| Entrega | Estado |
|---|---|
| Software web en producción | ✅ Disponible; smoke 2026-12-01 con frontend/API/BD 200 |
| Documentación del proyecto | ✅ S01–S09 + manuales + runbooks + ayuda |
| Aceptación del cliente | ✅ Acta electrónica 2026-11-27, con alcance y exclusiones declaradas |
| Respaldo cifrado | 🟡 Mecanismo verificado; **sin passphrase operativa, copia externa ni tarea diaria** |
| Gate del bootcamp | ⬜ **No ejecutado**; el Producto no se declara aprobado por la rúbrica |
| Revisión independiente | ⬜ Pendiente |

**Siguiente acción mínima para no dejar una falsa impresión de cierre:** agendar el simulacro
cruzado con otro equipo y un observador, ejecutarlo desde el plan v1.1 y registrar el resultado.
Mientras eso no ocurra, este entregable dice exactamente lo que pasó: el software se entregó y
el cliente lo aceptó; el gate del bootcamp sigue abierto.
