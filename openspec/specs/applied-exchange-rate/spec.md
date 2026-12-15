# applied-exchange-rate Specification

## Purpose

Define cómo se obtiene y utiliza la tasa aplicada/ofrecida aplicando un porcentaje positivo aprobado a la referencia de venta del BCCR, sin confundirlas ni usar una regla comercial que no haya sido aprobada.

## Requirements

### Requirement: Derive the applied rate from the percentage margin
El sistema SHALL calcular la tasa aplicada/ofrecida multiplicando la tasa de venta BCCR por 1,0035 (margen porcentual de 0,35%) y redondeando el resultado al colón entero más cercano. La tasa aplicada MUST NOT sobrescribir la referencia BCCR.

#### Scenario: Apply the percentage margin
- **WHEN** hay una referencia BCCR válida
- **THEN** la tasa aplicada es la referencia multiplicada por 1,0035, redondeada al colón entero más cercano, y la referencia BCCR permanece sin cambios

#### Scenario: Example rate from the product decision
- **WHEN** la referencia BCCR es ₡445,67 por USD
- **THEN** la tasa aplicada es ₡447 por USD

#### Scenario: Percentage margin is unavailable
- **WHEN** el sistema no tiene disponible la configuración aprobada del margen porcentual
- **THEN** el sistema no produce una tasa aplicada ni sustituye el porcentaje con un valor arbitrario

### Requirement: Gate operations that depend on the applied rate
El sistema MUST NOT habilitar cálculos ni acciones de contacto dependientes de la tasa cuando la referencia no sea utilizable o la regla aplicada no esté aprobada y completa.

#### Scenario: Reference or rule is unusable
- **WHEN** la referencia está ausente, inválida o desactualizada, o falta una regla aprobada completa
- **THEN** el sistema impide el cálculo y las acciones de contacto que dependan de la tasa

### Requirement: Expose one applied rate to dependent consumers
El sistema SHALL exponer una única tasa aplicada/ofrecida para los consumidores posteriores de cálculo y contacto. Esos consumidores MUST NOT volver a derivar la tasa de forma independiente.

#### Scenario: Produce the applied rate
- **WHEN** hay una referencia utilizable y una regla aprobada completa
- **THEN** el sistema expone un único valor de tasa aplicada/ofrecida, distinto de la referencia BCCR

#### Scenario: A downstream feature consumes the rate
- **WHEN** una función posterior calcula un total o prepara un mensaje de contacto usando la tasa
- **THEN** utiliza el valor aplicado expuesto por el sistema y no calcula otra tasa por separado
