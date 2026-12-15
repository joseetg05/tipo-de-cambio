# Tareas

## 1. Preparar TypeScript y dependencias

- [x] 1.1 Retirar `@vercel/node`, añadir `@types/node` y conservar `tsx` como dependencias de desarrollo; actualizar el lockfile y revisar el resultado de `npm audit`, confirmando que el paquete retirado ya no aparece en el árbol.
- [x] 1.2 Definir tipos estructurales locales mínimos para la solicitud y respuesta de Vercel basados en `IncomingMessage` y `ServerResponse`, y actualizar el handler y las pruebas para usarlos; verificar con `npm test`, `npm run lint` y `npm run build`.

## 2. Implementar y documentar la integración BCCR

- [x] 2.1 Crear un módulo de consulta y normalización que use el contrato SDDE documentado en SCRUM-6, mantenga fijo el indicador 318, envíe `BCCR_API_TOKEN` como Bearer y valide estado, indicador, fecha y tasa; cubrir respuesta válida, timeout, HTTP no exitoso y datos inválidos con pruebas que no requieran credenciales reales, verificadas con `npm test`.
- [x] 2.2 Implementar `GET /api/exchange-rate` como función de Vercel: aceptar solo GET, validar configuración, devolver el contrato público con fechas ISO-8601, usar errores controlados para fallos y `Cache-Control: no-store`, sin filtrar secretos; probar éxito, método no permitido, falta de token y fallos del proveedor con `npm test`.
- [x] 2.3 Actualizar `api/README.md` con configuración privada, respuesta normalizada, errores y comprobación manual contra el BCCR; verificar que la documentación coincide con la función y sus pruebas.

## 3. Verificar el cambio completo

- [x] 3.1 Ejecutar `npm test`, `npm run lint`, `npm run build` y `npm run check:release`; resolver fallos y confirmar que las pruebas pasan y el bundle cliente no contiene credenciales BCCR.
