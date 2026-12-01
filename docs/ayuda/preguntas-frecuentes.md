# Preguntas frecuentes — JADDA SPORTS

**Versión:** 1.0 · **Fecha:** 2026-12-01 · **Audiencia:** clientes, vendedores y administradores.

> La tienda está en producción con **Wompi sandbox** (dinero virtual). La app móvil es parcial y
> no hay SLA ni guardia 24/7. Para una falla técnica, usa el formulario de issue del repositorio.

## Cuenta y acceso

**1. ¿Necesito cuenta para comprar?**
Sí. Para comprar, guardar favoritos o participar en retos necesitas una cuenta. Puedes navegar el
catálogo y ver ofertas sin iniciar sesión.

**2. Olvidé mi contraseña, ¿qué hago?**
Usa **¿Olvidaste tu contraseña?** en el ingreso y sigue el correo de recuperación. Si no llega,
revisa spam y usa el chat de soporte. No compartas códigos de verificación.

**3. ¿Puedo cambiar mi correo o teléfono?**
Sí, desde **Perfil**. El correo se verifica; el teléfono se cambia con contraseña. Si el pedido ya
salió, la dirección no se puede editar.

**4. ¿Por qué me pide cambiar la contraseña?**
Los vendedores reciben una clave temporal; el sistema obliga a cambiarla al primer ingreso. Si
cierras el modal, la sesión se cierra y debes volver a entrar.

## Compras y pagos

**5. ¿Cómo pago?**
En el checkout eliges un método y se abre **Wompi** (sandbox) en otra pestaña. Allí puedes pagar
con tarjeta de prueba, PSE, Nequi, Daviplata o Bancolombia según el entorno. La tienda **no
almacena números de tarjeta ni CVV**.

**6. ¿Se cobra dinero real?**
No en este corte. La integración está en **sandbox**; las llaves de producción
`pub_prod_/pris_prod_` no están configuradas. No uses datos de tarjeta reales.

**7. ¿Cuánto tarda la confirmación?**
Wompi confirma en segundos; la tienda consulta sola. Si no pagas, el pedido se cancela a los
**10 minutos** y el stock vuelve.

**8. ¿Por qué se canceló mi pedido?**
Porque expiró sin pago o Wompi lo rechazó. No se hizo ningún cobro; puedes volver a comprar. Si el
pago se aprobó pero no ves la confirmación, espera unos segundos y revisa **Mis compras**; si
persiste, abre un issue con la hora y el identificador (sin datos de tarjeta).

**9. ¿Cómo aplico un cupón?**
En el resumen del checkout o desde **Ver cupones disponibles**. El cupón respeta compra mínima y
vigencia; si no cumple, no se consume. Los cupones `RETO-` son de un solo uso y duran 30 días.

## Envíos y entregas

**10. ¿Cuánto cuesta el envío?**
Se calcula por departamento/ciudad en el checkout. El envío es gratis desde **$800.000**. El
resumen muestra el costo antes de pagar.

**11. ¿Puedo cambiar la dirección?**
Sí, hasta que el pedido salga del almacén. Después, usa el chat de soporte; la edición se bloquea.

**12. ¿Cómo sé dónde está mi pedido?**
En **Mis compras** ves el estado y la línea de tiempo. Los estados son: Pendiente de pago, Por
empacar, Empacado, En camino, Entregada y Cancelada.

## Devoluciones y reembolsos

**13. ¿Cuánto tiempo tengo para devolver?**
**3 días** desde la entrega. En **Mis compras** eliges **Solicitar reembolso** (dañado/defectuoso
o no coincide) o **Devolver producto** (cambio de opinión). Adjunta fotos/videos de hasta 25 MB,
máximo 5 archivos.

**14. ¿Cuándo llega el reembolso?**
Cuando se aprueba, se acredita en un máximo de **7 días**. El comprobante muestra el desglose. Si
el vendedor rechaza y no estás de acuerdo, usa **Escalar a JADDA**.

## Retos, vendedores y app móvil

**15. ¿Cómo funcionan los retos?**
Puedes unirte a **3 retos activos**, reportar avances con cantidad y hasta 5 archivos de 25 MB.
La revisión tarda hasta **24 h**. Al completar la meta recibes un cupón `RETO-` de un solo uso,
válido 30 días.

**16. ¿Cómo me hago vendedor?**
Menú → **Ser vendedor**. El administrador revisa en hasta **48 h**; si aprueba, recibes credenciales
por correo. Las cuentas de vendedor no pueden comprar; usa una cuenta de cliente.

**17. ¿La app móvil tiene todo?**
No. La app cubre inicio, catálogo, detalle, carrito, favoritos, perfil y compras; faltan **6
incrementos** (calificar compra, avance de retos, soporte general, Wompi, notificaciones push y
admin móvil). La web es el canal completo.

## Seguridad, soporte y operación

**18. ¿Cómo reporto una falla o una brecha?**
Usa el formulario de issue del repositorio. **No incluyas contraseñas, tokens, datos de tarjeta ni
datos personales de terceros.** Para P1 (sitio caído, pérdida de datos o brecha), usa además el
canal directo acordado.

**19. ¿Hay SLA o soporte 24/7?**
No. El acta de entrega no acuerda SLA. Hay un modelo de prioridades P1–P4 y un canal de issues;
la atención es según disponibilidad. No prometas tiempos que el proyecto no puede sostener.

**20. ¿Cómo se respalda la información?**
La base se respalda con `scripts/respaldar-cifrado.mjs` (GPG AES-256) y se prueba una restauración
en una BD aparte. En este corte la tarea es **manual**; la copia fuera del sitio y la programación
diaria están pendientes. No hay respaldo automático de TiDB Cloud ejecutado por el proyecto.

**21. ¿Puedo pedir que borren mis datos?**
La Política de Privacidad explica el tratamiento. Para una solicitud, usa el canal de soporte; no
hay un botón de autoservicio de eliminación. No publiques datos personales en un issue.

**22. ¿Dónde veo la documentación técnica?**
En `docs/`: manuales, plan de implantación, runbooks y guía rápida. La documentación no contiene
secretos ni credenciales.
