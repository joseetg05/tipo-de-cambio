# exchange-rate-api Specification

## Purpose

Proporciona al frontend una tasa de venta del BCCR validada y normalizada mediante una función serverless, sin exponer credenciales ni datos de integración internos.

## Requirements

### Requirement: Consultar y normalizar la tasa de venta
El sistema SHALL exponer `GET /api/exchange-rate` y devolver una tasa válida del indicador BCCR 318 para la conversión de USD a CRC, junto con su fecha efectiva, la fecha de consulta en formato ISO-8601 y un booleano `stale`. El valor de `stale` SHALL ser `true` cuando `effectiveDate` sea anterior a la fecha actual de Costa Rica y `false` en caso contrario.

#### Scenario: Consulta exitosa
- **WHEN** el BCCR devuelve una respuesta válida con datos para el indicador 318 y una fecha efectiva igual o posterior a la fecha actual de Costa Rica
- **THEN** el endpoint responde con USD, CRC, el indicador de venta, una tasa numérica y positiva, `effectiveDate` y `fetchedAt` en ISO-8601, y `stale: false`

#### Scenario: Consulta exitosa con dato anterior
- **WHEN** el BCCR devuelve una respuesta válida con datos para el indicador 318 cuya fecha efectiva es anterior a la fecha actual de Costa Rica
- **THEN** el endpoint responde con la tasa y sus fechas originales, e incluye `stale: true`

### Requirement: Rechazar respuestas inválidas del proveedor
El sistema SHALL devolver un error controlado y no presentar una tasa inventada o inválida cuando no pueda obtener y validar una respuesta del BCCR.

#### Scenario: Proveedor no disponible o respuesta inválida
- **WHEN** la solicitud al BCCR vence por timeout, falla con HTTP no exitoso o devuelve JSON, tasa o fecha ausentes o inválidos
- **THEN** el endpoint responde con un error controlado y no presenta una tasa alternativa ni datos inválidos como actuales

#### Scenario: Credencial no configurada
- **WHEN** la función no dispone de la credencial requerida para consultar al BCCR
- **THEN** el endpoint responde con un error controlado sin revelar configuración interna

### Requirement: Proteger la credencial del BCCR
El sistema SHALL mantener la credencial del BCCR exclusivamente en el entorno privado del servidor y no incluirla en respuestas, código cliente ni logs.

#### Scenario: Manejo de respuesta o error del proveedor
- **WHEN** la función procesa una respuesta del BCCR o maneja un error de integración
- **THEN** la credencial no aparece en la respuesta HTTP, en recursos entregados al navegador ni en los logs
