# Spec Delta

## MODIFIED Requirements

### Requirement: Consultar y normalizar la tasa de venta
El sistema SHALL exponer `GET /api/exchange-rate` y devolver una tasa válida del indicador BCCR 318 para la conversión de USD a CRC, junto con su fecha efectiva, la fecha de consulta en formato ISO-8601 y un booleano `stale`. El valor de `stale` SHALL ser `true` cuando `effectiveDate` sea anterior a la fecha actual de Costa Rica y `false` en caso contrario.

#### Scenario: Consulta exitosa
- **WHEN** el BCCR devuelve una respuesta válida con datos para el indicador 318 y una fecha efectiva igual o posterior a la fecha actual de Costa Rica
- **THEN** el endpoint responde con USD, CRC, el indicador de venta, una tasa numérica y positiva, `effectiveDate` y `fetchedAt` en ISO-8601, y `stale: false`

#### Scenario: Consulta exitosa con dato anterior
- **WHEN** el BCCR devuelve una respuesta válida con datos para el indicador 318 cuya fecha efectiva es anterior a la fecha actual de Costa Rica
- **THEN** el endpoint responde con la tasa y sus fechas originales, e incluye `stale: true`
