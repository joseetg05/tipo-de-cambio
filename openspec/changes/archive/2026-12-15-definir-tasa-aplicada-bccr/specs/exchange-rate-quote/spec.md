# Spec Delta

## MODIFIED Requirements

### Requirement: Mostrar el contexto de la tasa de venta
Cuando haya una cotización válida y una regla disponible, la interfaz SHALL mostrar únicamente la tasa aplicada/ofrecida, expresada como CRC por USD, y presentar el flujo como pago en colones para recibir dólares. MUST NOT mostrar la tasa base BCCR, el porcentaje de ajuste, el indicador ni los metadatos de la consulta.

#### Scenario: Cotización con metadatos
- **WHEN** el endpoint devuelve una cotización válida con fecha efectiva y hora de consulta, y existe una regla disponible
- **THEN** la interfaz muestra la oferta en el formato CRC por USD y no muestra la tasa BCCR, el porcentaje, el indicador ni las fechas

#### Scenario: Cotización sin hora de consulta
- **WHEN** el endpoint devuelve una cotización válida sin `fetchedAt` y existe una regla disponible
- **THEN** la interfaz muestra únicamente la tasa aplicada/ofrecida, sin mostrar la tasa BCCR ni otros metadatos

#### Scenario: Regla no aprobada
- **WHEN** el endpoint devuelve una cotización válida pero no hay una regla disponible
- **THEN** la interfaz comunica de forma genérica que la tasa ofrecida no está disponible, sin mostrar la referencia BCCR ni el porcentaje

### Requirement: Identificar los datos desactualizados
Si el endpoint entrega una cotización con `stale: true`, el sistema SHALL impedir su uso como tasa aplicada. La interfaz SHALL comunicar de forma genérica que la tasa ofrecida no está disponible y MUST NOT mostrar la tasa base ni su fecha efectiva.

#### Scenario: El endpoint devuelve un valor desactualizado
- **WHEN** la respuesta contiene una cotización válida con `stale: true`
- **THEN** la interfaz informa que la tasa ofrecida no está disponible temporalmente, sin mostrar la tasa base ni metadatos de vigencia

### Requirement: Impedir el uso de tasas no utilizables
El sistema MUST NOT habilitar cálculos ni acciones de contacto que dependan de una cotización cuando la tasa esté ausente, sea inválida o esté marcada como desactualizada, ni cuando falte una regla aprobada completa para obtener la tasa aplicada.

#### Scenario: Tasa ausente, inválida o desactualizada
- **WHEN** el usuario intenta calcular o iniciar una acción de contacto sin una cotización vigente y válida
- **THEN** el sistema impide esa acción y no presenta un resultado calculado con dicha tasa

#### Scenario: Regla aplicada ausente o incompleta
- **WHEN** el usuario intenta calcular o iniciar una acción de contacto sin una regla aprobada completa
- **THEN** el sistema impide esa acción y no presenta una tasa aplicada ni un resultado calculado con ella

#### Scenario: Tasa vigente y válida
- **WHEN** existe una cotización vigente y válida y una regla aprobada completa
- **THEN** el sistema permite que los cálculos y acciones dependientes utilicen la tasa aplicada derivada
