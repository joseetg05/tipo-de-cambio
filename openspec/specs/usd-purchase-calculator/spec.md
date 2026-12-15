# usd-purchase-calculator Specification

## Purpose

Permite a quien compra dólares estimar cuánto pagará en colones a partir de una cantidad USD y de la tasa aplicada/ofrecida vigente. Hace visibles las validaciones y la tasa usada para que el resultado sea comprensible.

## Requirements

### Requirement: Calcular el total CRC con la tasa aplicada
El sistema SHALL calcular el total estimado multiplicando la cantidad USD válida por la tasa aplicada/ofrecida vigente. MUST NOT volver a derivar la tasa ni usar directamente la tasa base BCCR para el cálculo.

#### Scenario: Cantidad válida y tasa aplicada disponible
- **WHEN** la cantidad USD es positiva y la tasa aplicada/ofrecida está disponible y es utilizable
- **THEN** el sistema muestra el total estimado en CRC como cantidad USD multiplicada por la tasa aplicada

#### Scenario: La cantidad cambia
- **WHEN** el usuario modifica una cantidad USD válida mientras la tasa aplicada sigue disponible
- **THEN** el sistema actualiza el total usando la nueva cantidad y la tasa aplicada vigente

#### Scenario: La tasa aplicada cambia
- **WHEN** cambia la tasa aplicada/ofrecida disponible mientras la cantidad es válida
- **THEN** el sistema actualiza el total usando la nueva tasa aplicada

### Requirement: Validar la cantidad USD ingresada
El sistema SHALL aceptar únicamente una cantidad decimal USD positiva y finita. SHALL rechazar entradas vacías, cero, negativas o no numéricas, y MUST NOT reinterpretar separadores ambiguos.

#### Scenario: Cantidad válida
- **WHEN** el usuario ingresa una cantidad decimal USD positiva y finita
- **THEN** el sistema la acepta para el cálculo

#### Scenario: Entrada vacía o inválida
- **WHEN** la entrada está vacía, no es numérica, es cero o es negativa
- **THEN** el sistema muestra una validación y no presenta un total calculado

#### Scenario: Separador decimal
- **WHEN** la entrada contiene un único separador decimal `,` o `.` y no contiene agrupadores de miles
- **THEN** el sistema interpreta ese separador como decimal; entradas con ambos separadores o con separadores repetidos son inválidas y no se reinterpretan

### Requirement: Presentar resultado y tasa aplicada con unidades claras
El sistema SHALL identificar la cantidad ingresada como USD, presentar el total como CRC y mostrar únicamente la tasa aplicada/ofrecida vigente en CRC por USD, claramente identificada como la usada en el cálculo. MUST NOT mostrar la tasa base BCCR. SHALL formatear estos valores para `es-CR` con dos decimales visibles, sin exponer residuos de precisión binaria.

#### Scenario: Resultado calculado
- **WHEN** existe una cantidad válida y una tasa aplicada utilizable
- **THEN** la interfaz identifica la cantidad en USD, muestra el total estimado en CRC y señala claramente la tasa aplicada/ofrecida vigente usada para calcularlo

#### Scenario: La tasa base está disponible
- **WHEN** existe una cantidad válida, una tasa aplicada utilizable y una referencia BCCR
- **THEN** la interfaz muestra únicamente la tasa aplicada/ofrecida usada en el cálculo y no presenta la tasa base BCCR

#### Scenario: Formato monetario
- **WHEN** la interfaz presenta una cantidad, la tasa aplicada o un total de la calculadora
- **THEN** muestra el valor con formato `es-CR` y exactamente dos decimales visibles

### Requirement: Bloquear el cálculo con tasa no utilizable
El sistema MUST NOT presentar un total calculado cuando la tasa aplicada/ofrecida esté ausente, inválida o desactualizada, o cuando no exista una regla aprobada completa para obtenerla.

#### Scenario: Tasa o regla no utilizable
- **WHEN** la referencia o la tasa aplicada está ausente, inválida o desactualizada, o falta una regla aprobada completa
- **THEN** el sistema comunica que la tasa ofrecida no está disponible y no presenta un total calculado
