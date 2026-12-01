# Guía de Capacitación y Entrega

**Proyecto:** JADDA SPORTS
**Objetivo:** habilitar al personal del cliente para operar la plataforma de forma autónoma y dejar constancia para el acta de entrega.

---

## 1. Sesiones planificadas (no ejecutadas a 2026-12-01)

| Sesión | Rol | Duración | Contenido central |
|--------|-----|----------|-------------------|
| 1 | Cliente final | 45 min | Registro/ingreso, compra completa, seguimiento de pedidos, devoluciones, retos |
| 2 | Vendedor | 30 min | Solicitud de cuenta, publicación de productos, gestión de ventas |
| 3 | Administrador | 60 min | Órdenes, productos y aprobaciones, usuarios, devoluciones, retos, reportes, operación (backup) |
| 4 | Operaciones / soporte | 45 min | Respaldo cifrado, restauración de prueba, diagnóstico de `/health` y runbooks |

> **Estado:** estas sesiones son el plan de capacitación. No se ejecutaron con participantes
> externos antes del corte del 2026-12-01; no hay lista de asistencia ni evaluación diligenciada.
> Los materiales de apoyo están en `docs/ayuda/` y `docs/runbooks/`.

## 2. Preparación previa (checklist del desarrollador)

- [ ] Sistema desplegado y verificado con smoke tests (`03-guia-despliegue.md §5`)
- [ ] Datos de demostración cargados: catálogo visible, 1 venta de ejemplo, 1 reto activo
- [ ] Cuentas creadas: admin, vendedor demo, cliente demo
- [ ] Proyector/pantalla compartida y acceso desde el equipo del cliente
- [ ] Impresos o enlaces: manual de usuario final + credenciales de prueba

## 3. Temario detallado

### Sesión 1 — Cliente (45 min)
1. Recorrido por la tienda: catálogo, búsqueda, filtros, detalle con variantes (10')
2. Flujo de compra completo en vivo: carrito → dirección → pago → correo con factura (15')
3. Mis compras: estados, cancelación, factura PDF, devolución dentro de 3 días y adjuntar evidencias (10')
4. Retos: unirse, reportar avance con foto/video, cupón resultante (5')
5. Perfil: foto, direcciones, métodos de pago, favoritos, notificaciones del timbre (5')

### Sesión 2 — Vendedor (30 min)
1. Solicitar la cuenta (informal sin NIT incluido) y primer ingreso con clave temporal (5')
2. Publicar producto: imágenes desde el PC, variantes color/talla, ficha técnica; flujo "En revisión" (15')
3. Panel: mis ventas, estado de aprobaciones, datos de empresa (10')

### Sesión 3 — Administrador (60 min)
1. Dashboard: lectura de KPIs y pendientes (5')
2. Órdenes: gestionar pedido, avanzar estados de envío, facturas, canceladas (15')
3. Productos: publicar propios, aprobar/rechazar de vendedores, categorías (10')
4. Devoluciones y retos: revisar evidencias y tomar las 4 decisiones / aprobar-rechazar con motivo (15')
5. Usuarios y vendedores: detalle por usuario, aprobación de solicitudes (5')
6. Reportes y newsletter manual (5')
7. **Operación**: ejecutar backup, verificar log, qué hacer ante problemas comunes (5')

### Sesión 4 — Operaciones / soporte (45 min)
1. Respaldo cifrado: `node scripts/respaldar-cifrado.mjs`, passphrase externa y verificación SHA-256 (15')
2. Restauración de prueba en BD aparte con `node scripts/verificar-restauracion.mjs`; cuándo no tocar la BD activa (10')
3. Diagnóstico de `/health` y `/api/health`; cold start de Render y falso positivo (10')
4. Runbooks: [`salud-en-rojo.md`](../runbooks/salud-en-rojo.md) y [`respaldo-no-ejecutado.md`](../runbooks/respaldo-no-ejecutado.md) (10')

## 4. Metodología

- Demostración guiada + práctica inmediata: cada participante repite las acciones clave en su propio rol.
- Se enfatizan reglas de negocio que generan dudas: plazo de 3 días para devolución, no cancelar tras despacho, cupones RETO- de un solo uso, productos de vendedor requieren aprobación.

## 5. Evaluación de entendimiento (registro)

Al finalizar cada sesión, el participante realiza sin ayuda:

| Participante | Tarea práctica asignada | ¿Lograda? | Observaciones |
|--------------|-------------------------|-----------|----------------|
| ____________ | Ej.: comprar y descargar factura | ☐ Sí ☐ Con apoyo | |
| ____________ | Ej.: publicar un producto como vendedor | ☐ Sí ☐ Con apoyo | |
| ____________ | Ej.: procesar una devolución como admin | ☐ Sí ☐ Con apoyo | |
| ____________ | Ej.: ejecutar un respaldo cifrado y una restauración de prueba | ☐ Sí ☐ Con apoyo | |

## 6. Cierre

- Entregar manuales finales y credenciales definitivas.
- Registrar resultados en el acta de entrega (§5 Capacitación) y firmar.

| Rol | Nombre | Firma | Fecha |
|-----|--------|-------|-------|
| Capacitador (desarrollo) | | | |
| Participante (cliente) | | | |
