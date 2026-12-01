# Guía rápida — JADDA SPORTS

**Versión:** 1.0 · **Fecha:** 2026-12-01 · **Audiencia:** clientes, vendedores y administradores.

> Esta guía resume lo esencial. El detalle está en el
> [manual de usuario](../manuales/manual-usuario-final.md) y en las
> [preguntas frecuentes](preguntas-frecuentes.md).
>
> **Importante:** la pasarela está en **sandbox** (dinero virtual), la app móvil es **parcial**
> (6 incrementos pendientes) y no hay SLA ni guardia 24/7. Los pagos reales no están habilitados.

## 1. Entrar a la tienda

1. Abre `https://jadda-frontend.onrender.com/` en el navegador.
2. Si es tu primera vez, crea una cuenta con correo y contraseña; verifica el código si te lo
   pide.
3. Si ya tienes cuenta, inicia sesión. La sesión se mantiene con una cookie; si expira, vuelve a
   entrar.
4. El menú superior te lleva a **Inicio**, **Catálogo**, **Ofertas** y **Vender**. El carrito
   flotante está abajo a la derecha.

> La primera visita puede tardar por el *cold start* de Render Free. Espera unos segundos y
> recarga si es necesario.

## 2. Comprar (cliente)

1. En el catálogo, abre un producto y elige **color y talla** si aplica.
2. Pulsa **AGREGAR AL CARRITO**. El carrito muestra subtotal y la barra de envío gratis desde
   **$800.000**.
3. Pulsa **COMPRAR** y completa los tres pasos:
   - **Envío:** dirección guardada o nueva; el costo se calcula por departamento.
   - **Pago:** elige un método guardado o uno nuevo. El cobro se hace en el checkout de **Wompi**
     (sandbox).
   - **Confirmación:** revisa el resumen; puedes aplicar un cupón.
4. Al confirmar, se abre Wompi en otra pestaña. La tienda queda esperando y cambia sola a
   **“¡Gracias por tu compra!”** o **“Pedido cancelado”**.
5. El pedido expira a los **10 minutos** si no se paga; el stock vuelve a la tienda.
6. Recibirás la factura por correo (si el correo está configurado) y la verás en **Mis compras**.

## 3. Seguir un pedido

1. Menú de usuario → **Mis compras**.
2. Cada pedido muestra su estado: *Pendiente de pago, Por empacar, Empacado, En camino,
   Entregada o Cancelada*.
3. **Ver mi compra** abre la línea de tiempo, la dirección editable (hasta que salga) y la factura
   PDF.
4. Si el pedido está pendiente, puedes **pagar**; si aún no salió, puedes **cancelar**. Con pago
   confirmado, el reembolso es automático e incluye el envío.

## 4. Devoluciones y reembolsos

- Tienes **3 días** desde la entrega.
- En **Mis compras** elige:
  - **Solicitar reembolso** si llegó dañado, defectuoso o no coincide con la descripción.
  - **Devolver producto** si cambiaste de opinión; adjunta fotos/videos (hasta 25 MB por archivo,
    5 archivos).
- Sigue el estado en **Ver estado de devolución**. Si el vendedor rechaza y no estás de acuerdo,
  usa **Escalar a JADDA**.
- El reembolso aprobado se acredita en un máximo de **7 días** desde la aprobación.

## 5. Retos, cupones y favoritos

- **Retos:** menú → **Retos**. Puedes unirte a **3 retos activos**; reporta avances con cantidad y
  hasta 5 archivos de 25 MB. La revisión tarda hasta **24 h**. Al completar la meta recibes un
  cupón `RETO-` de un solo uso, válido 30 días.
- **Cupones:** se aplican en el checkout o desde **Ver cupones disponibles**; respetan compra
  mínima y vigencia.
- **Favoritos:** corazón en el producto; se administran desde el menú de usuario.

## 6. Vender (marketplace)

1. Menú → **Ser vendedor**; completa los datos. El administrador revisa en hasta **48 h**.
2. Si se aprueba, recibes un correo con usuario y clave temporal; cámbiala al primer ingreso.
3. En **Mi tienda** puedes publicar productos (fotos hasta 6 MB, 8 por producto), gestionar
   ventas, devoluciones y chats.
4. Las cuentas de vendedor **no pueden comprar** en la tienda; usa una cuenta de cliente.

## 7. Administrar (rol admin)

1. Inicia sesión con la cuenta admin y entra al panel lateral.
2. **Dashboard:** ventas, pedidos y pendientes de los últimos 30 días.
3. **Órdenes:** cambia estados y revisa el detalle.
4. **Productos:** crea/edita, aprueba o rechaza publicaciones de vendedores.
5. **Devoluciones:** revisa evidencias y decide devolver, reembolsar, pedir más pruebas o rechazar.
6. **Retos, vendedores, chats, usuarios y reportes:** según el menú.
7. **Reportes:** exporta Excel/PDF con las ventas.
8. **Operación:** el respaldo se ejecuta con `node scripts/respaldar-cifrado.mjs`; revisa
   `backups/backup.log`. No hay tarea diaria programada todavía.

## 8. Errores frecuentes

| Mensaje / síntoma | Causa | Solución |
|---|---|---|
| “El cupón requiere una compra mínima…” | Carrito bajo el mínimo | Agrega productos o quita el cupón; no se consume |
| “El cupón ya no está disponible” | Cupón usado o vencido | Usa otro o compra sin cupón |
| “El pedido ya salió del almacén…” | Cancelación tardía | Espera la entrega y usa devolución/reembolso |
| “El plazo de 3 días venció” | Devolución fuera de plazo | Contacta por **Mis chats** |
| “Wompi rechazó el pago” | Pago declinado en sandbox | Vuelve a pagar con otro método; el pedido sigue pendiente hasta expirar |
| “Pedido cancelado” | Expiró sin pago | Vuelve a comprar; el stock ya volvió |
| “Máximo 5 archivos / 25 MB” | Evidencia demasiado grande | Comprime o reduce archivos |
| La página tarda o no carga | Cold start / red | Espera, recarga; si persiste, usa el formulario de soporte |

## 9. Seguridad y privacidad

- La tienda **no almacena números de tarjeta ni CVV**; el cobro lo procesa Wompi.
- No compartas tu contraseña ni códigos de verificación.
- Las imágenes se guardan en Cloudinary en carpetas propias; revisa la Política de Privacidad del
  pie del sitio.
- Para reportar una falla, usa el formulario del repositorio y **oculta datos personales y
  secretos**.

## 10. Dónde pedir ayuda

- [Preguntas frecuentes](preguntas-frecuentes.md).
- **Chat de soporte** en la app (menú → **Mis chats** → **Nuevo soporte**).
- **Ayuda y Soporte** en el pie del sitio.
- Formulario de issue del repositorio para fallas técnicas.
- Para P1 (sitio caído, pérdida de datos o brecha), usa además el canal directo acordado.

**Estado de esta guía:** revisada por el autor contra el manual y la UI el 2026-12-01; **no hubo
prueba con una persona externa**. Si un paso no coincide con la pantalla, reporta el caso.
