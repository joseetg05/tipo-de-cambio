# Funciones serverless

## `GET /api/exchange-rate`

Consulta desde el servidor la API SDDE del BCCR con el indicador fijo **318 (tipo de cambio de venta)**. La solicitud usa la fecha actual de Costa Rica y no utiliza caché ni una tasa de respaldo; si el BCCR no devuelve un dato válido, el endpoint devuelve un error controlado.

Respuesta exitosa (`200`):

```json
{
  "baseCurrency": "USD",
  "quoteCurrency": "CRC",
  "indicator": "venta",
  "rate": 445.67,
  "effectiveDate": "2026-12-14",
  "fetchedAt": "2026-12-15T05:30:00.000Z",
  "stale": false
}
```

`effectiveDate` conserva la fecha publicada por el BCCR. `fetchedAt` es la hora de consulta en ISO-8601. `stale` es `true` cuando `effectiveDate` es anterior a la fecha actual de Costa Rica; de lo contrario es `false`. La tasa es una referencia informativa, no una cotización garantizada.

Errores:

- `405` con `{"error":"method_not_allowed"}` para métodos distintos de GET.
- `502` o `503` con `{"error":"exchange_rate_unavailable"}` ante fallos del BCCR, respuesta inválida o falta de configuración.

## Credenciales y verificación

Configura `BCCR_API_TOKEN` como variable privada del entorno serverless en Vercel y vuelve a desplegar. No uses el prefijo `VITE_`, no lo pongas en la URL y no lo incluyas en el cliente, respuestas, documentación, capturas o logs. Para pruebas automatizadas no se requieren credenciales reales: `npm test` usa respuestas simuladas.

Después de desplegar una vista previa con la variable configurada, consulta el endpoint:

```sh
curl --fail-with-body --silent --show-error https://<deployment>/api/exchange-rate
```

Compara `rate` y `effectiveDate` con el cuadro oficial de tipo de cambio del BCCR y confirma que el indicador corresponda a venta (318). No compartas el token al revisar logs ni al reportar resultados. La función no habilita ni ejecuta operaciones cambiarias.
