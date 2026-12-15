# Proposal

## Why

La interfaz actual no consulta el endpoint propio ni puede mostrar una tasa de referencia fiable, por lo que la tarjeta y la calculadora siguen deshabilitadas. SCRUM-13 conecta el frontend con el contrato de SCRUM-11 para que quien compra USD vea la tasa de venta del BCCR, su fecha y los estados de consulta sin tratar datos inválidos o antiguos como vigentes.

## What Changes

- Añadir un servicio frontend centralizado y tipado para consultar y validar `GET /api/exchange-rate`.
- Ampliar la respuesta del endpoint con un indicador `stale` calculado en el servidor a partir de `effectiveDate` y la fecha actual de Costa Rica.
- Exponer a la interfaz los estados de carga, éxito, error y dato desactualizado, con opción de reintentar tras un error.
- Presentar la tasa de venta de referencia del BCCR, el indicador y la fecha efectiva; mostrar la hora de consulta cuando la respuesta la incluya.
- Marcar explícitamente los datos anteriores como desactualizados y evitar que la calculadora o el contacto los utilicen cuando la tasa falte o sea inválida.
- Mantener las llamadas al BCCR y cualquier secreto exclusivamente en el servidor; no agregar valores predeterminados, caché ni fallback ante errores del BCCR, ni duplicar consultas en componentes.

## Capabilities

### New Capabilities

- `exchange-rate-quote`: consulta centralizada, validación y presentación de la tasa de venta de referencia con sus estados y metadatos.

### Modified Capabilities

- `exchange-rate-api`: añadir a la respuesta un marcador explícito que indique si la fecha efectiva es anterior a la fecha actual de Costa Rica.

## Impact

- Frontend React/TypeScript: servicio de API, tipos compartidos y tarjeta de cotización/calculadora en `src/`.
- Endpoint propio `GET /api/exchange-rate` y su contrato OpenSpec existente; el navegador no llamará directamente al BCCR.
- Pruebas de validación de respuesta y de estados de interfaz.
