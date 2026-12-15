# purchase-page Specification

## Purpose

Define la experiencia de una página accesible para que quien compra USD consulte el tipo de cambio aplicado, estime el pago en CRC y coordine directamente la operación.

## Requirements

### Requirement: Integrar el flujo de compra en una página única
La página SHALL presentar el nombre y una descripción breve, únicamente el tipo de cambio aplicado/ofrecido, la cantidad USD, el total estimado en CRC y la acción para coordinar por WhatsApp. SHALL expresar inequívocamente que el visitante compra USD y paga CRC al propietario.

#### Scenario: Flujo disponible de compra
- **WHEN** la página dispone de una cotización vigente y una tasa aplicada utilizable
- **THEN** presenta en una sola página la tasa aplicada, la entrada USD, el total calculado y la acción de coordinación, sin mostrar otras tasas ni datos de referencia

#### Scenario: Tasa aplicada no disponible
- **WHEN** existe una cotización vigente, pero no se puede obtener una tasa aplicada utilizable
- **THEN** la página comunica que el tipo de cambio no está disponible y no habilita el cálculo ni el contacto

### Requirement: Aclarar el carácter informativo de la cotización
La página SHALL indicar que el total mostrado es aproximado y que el monto se confirma al coordinar la operación directamente.

#### Scenario: Aviso de estimación
- **WHEN** la página presenta la calculadora de compra
- **THEN** muestra un aviso que identifica el total como aproximado y señala que el monto se confirma al coordinar la compra

### Requirement: Adaptar la página y permitir su uso accesible
La página SHALL adaptarse a pantallas móviles y de escritorio, usar etiquetas visibles para los campos y mantener contraste legible, con una escala de azules para sus acentos. Todas las acciones disponibles SHALL poder operarse mediante teclado.

#### Scenario: Presentación en distintos tamaños
- **WHEN** la página se visualiza en una pantalla móvil o de escritorio
- **THEN** el contenido y la tarjeta principal se ajustan al ancho disponible sin ocultar información ni requerir desplazamiento horizontal

#### Scenario: Navegación por teclado
- **WHEN** una persona navega la página usando únicamente el teclado
- **THEN** puede enfocar y operar las acciones disponibles en un orden comprensible, y el campo de cantidad conserva su etiqueta visible

### Requirement: Representar estados sin inventar datos
La página SHALL comunicar la carga, el error recuperable y el tipo de cambio desactualizado, sin presentar cifras ficticias como tasas o resultados utilizables. SHALL mantener deshabilitadas las acciones dependientes cuando los datos no sean utilizables.

#### Scenario: Consulta en curso o fallida
- **WHEN** la consulta está cargando o falla
- **THEN** la página comunica el estado, no presenta tasas ni totales calculados como vigentes y, ante un error recuperable, ofrece reintentar

#### Scenario: Cotización desactualizada
- **WHEN** la cotización recibida está marcada como desactualizada
- **THEN** la página informa que el tipo de cambio no se puede usar por ahora, no presenta una tasa ni un total calculado y mantiene deshabilitada la acción de contacto
