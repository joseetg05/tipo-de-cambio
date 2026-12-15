# Propuesta

## Por qué

La calculadora necesita una tasa de referencia de venta del BCCR para estimar la conversión de USD a CRC. Consultar el servicio desde una función serverless permite usar el indicador 318 confirmado en SCRUM-6 sin exponer credenciales en el navegador y entregar datos validados al frontend.

## Qué cambia

- Añadir `GET /api/exchange-rate` como función serverless de Vercel, usando el contrato SDDE documentado y probado en SCRUM-6.
- Normalizar la respuesta para incluir USD, CRC, el indicador de venta, la tasa numérica, `effectiveDate` y `fetchedAt` en ISO-8601.
- Validar estado HTTP, estructura, tasa y fecha; manejar timeout, credenciales ausentes y respuestas inválidas con errores controlados.
- Mantener `BCCR_API_TOKEN` exclusivamente en el entorno privado del servidor. No exponerlo en respuestas, cliente ni logs.
- No inventar una tasa alternativa cuando falle el servicio. Añadir caché breve solo si la investigación técnica lo justifica.
- Cubrir respuestas válidas y casos de error mediante pruebas.

Fuera de alcance: cambios de interfaz, almacenamiento o historial, registro de operaciones, y aplicación de márgenes o comisiones propios.

## Capacidades

### Capacidades nuevas

- `exchange-rate-api`: consulta serverless de la tasa de venta del BCCR y entrega una respuesta mínima, validada y normalizada.

### Capacidades modificadas

Ninguna.

## Impacto

La función nueva en `api/`, la integración con la API SDDE del BCCR y la variable privada `BCCR_API_TOKEN` en Vercel. También se requieren pruebas automatizadas para el contrato de respuesta, la validación de datos y el manejo de errores.
