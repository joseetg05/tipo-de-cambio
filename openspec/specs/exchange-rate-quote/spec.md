# exchange-rate-quote Specification

## Purpose

Proporciona una cotización de referencia de venta USD/CRC en la interfaz a partir del endpoint propio, con información verificable y estados claros para que los datos ausentes, inválidos o desactualizados no se presenten como vigentes.

## Requirements

### Requirement: Consultar y validar la tasa desde el endpoint propio
El sistema SHALL obtener la cotización desde `GET /api/exchange-rate` y validar que la respuesta cumpla el contrato acordado, incluido el marcador booleano `stale`, antes de exponerla a la interfaz. El navegador MUST NOT consultar directamente al BCCR.

#### Scenario: Respuesta válida del endpoint
- **WHEN** el endpoint responde con monedas USD y CRC, indicador de venta, una tasa numérica válida, una fecha efectiva válida y `stale: false`
- **THEN** el sistema expone esos datos como una cotización disponible

#### Scenario: Respuesta o solicitud inválida
- **WHEN** la solicitud falla o la respuesta no cumple el contrato
- **THEN** el sistema no expone esa respuesta como una cotización utilizable y presenta el estado de error

### Requirement: Comunicar los estados de consulta
El sistema SHALL distinguir los estados de carga, cotización disponible y error, y MUST permitir reintentar una consulta fallida.

#### Scenario: Consulta en curso
- **WHEN** se solicita la cotización y aún no hay respuesta
- **THEN** la interfaz comunica que la información está cargando

#### Scenario: Error recuperable
- **WHEN** la consulta falla
- **THEN** la interfaz presenta un error comprensible sin información sensible y ofrece una acción para reintentar

### Requirement: Mostrar el contexto de la tasa de venta
Cuando haya una cotización válida, el sistema SHALL identificarla como referencia de venta del BCCR y mostrar su indicador y fecha efectiva. MUST mostrar la hora de consulta cuando la respuesta incluya `fetchedAt`.

#### Scenario: Cotización con metadatos
- **WHEN** el endpoint devuelve una cotización válida con fecha efectiva y hora de consulta
- **THEN** la interfaz muestra la tasa de venta, el indicador, la fecha efectiva y la hora de consulta

#### Scenario: Cotización sin hora de consulta
- **WHEN** el endpoint devuelve una cotización válida sin `fetchedAt`
- **THEN** la interfaz muestra la tasa, el indicador y la fecha efectiva sin inventar una hora

### Requirement: Identificar los datos desactualizados
Si el endpoint entrega una cotización con `stale: true`, el sistema SHALL conservar su contexto temporal y señalar claramente que no es una tasa vigente, sin inferir su vigencia a partir de la fecha en el navegador.

#### Scenario: El endpoint devuelve un valor desactualizado
- **WHEN** la respuesta contiene una cotización válida con `stale: true`
- **THEN** la interfaz la marca explícitamente como desactualizada y muestra su fecha efectiva

### Requirement: Impedir el uso de tasas no utilizables
El sistema MUST NOT habilitar cálculos ni acciones de contacto que dependan de una cotización cuando la tasa esté ausente, sea inválida o esté marcada como desactualizada.

#### Scenario: Tasa ausente, inválida o desactualizada
- **WHEN** el usuario intenta calcular o iniciar una acción de contacto sin una cotización vigente y válida
- **THEN** el sistema impide esa acción y no presenta un resultado calculado con dicha tasa

#### Scenario: Tasa vigente y válida
- **WHEN** existe una cotización vigente y válida
- **THEN** el sistema permite que los cálculos y acciones dependientes utilicen esa tasa
