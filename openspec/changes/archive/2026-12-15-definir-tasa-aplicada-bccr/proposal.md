# Proposal

## Why

La referencia de venta del BCCR no necesariamente coincide con la tasa ofrecida al visitante que compra USD, pero la aplicación necesita una regla explícita para convertirla en una tasa aplicada. Definir y centralizar esa regla evita resultados inconsistentes entre la calculadora y el mensaje de WhatsApp, y evita usar una tasa arbitraria cuando la regla aún no ha sido aprobada.

## What Changes

- Mantener la tasa base del indicador de venta BCCR como referencia independiente y calcular la tasa aplicada/ofrecida aplicándole un porcentaje positivo aprobado por el propietario.
- Exponer una única tasa aplicada/ofrecida como fuente para los consumidores posteriores de cálculo y WhatsApp; SCRUM-12 y SCRUM-10 la utilizarán para el total en CRC y el mensaje, respectivamente.
- Mostrar únicamente la tasa aplicada/ofrecida en la interfaz; conservar la referencia BCCR internamente, sin mostrar su valor, indicador, fechas ni el porcentaje de ajuste.
- No habilitar cálculos ni acciones de contacto dependientes de la tasa mientras falte una regla aprobada.
- Cubrir con pruebas la aplicación de la regla, el redondeo y los valores límite.
- Dejar sin cambios la fuente BCCR y su credencial; no agregar edición administrativa, persistencia ni historial de tasas.
- Usar el margen estimado de 0,35% como regla inicial, sin garantizar una posición relativa frente a las tasas de otros bancos; no consultarlas automáticamente.

SCRUM-14 prepara la tasa común y su presentación; no implementa la calculadora ni el flujo de WhatsApp, que corresponden a SCRUM-12 y SCRUM-10.

La regla inicial acordada es `tasa_aplicada = redondear(tasa_BCCR × 1,0035)`: un margen porcentual estimado de 0,35% sobre la referencia, con la tasa final redondeada al colón entero más cercano. Con la cotización consultada de ₡445,11, el resultado es ₡447; la regla no garantiza quedar por encima o por debajo de un banco específico.

## Capabilities

### New Capabilities

- `applied-exchange-rate`: Derivar y exponer una tasa aplicada/ofrecida común aplicando un porcentaje positivo aprobado a la referencia BCCR, manteniendo ambas tasas diferenciadas y evitando su uso cuando la regla no esté configurada.

### Modified Capabilities

- `exchange-rate-quote`: Actualizar la presentación para mostrar solo la tasa ofrecida en la dirección CRC→USD e impedir su uso cuando no exista una regla aprobada.

## Impact

- La lógica de configuración o cálculo de la tasa aplicada y sus pruebas unitarias.
- El componente central de tasa aplicada y la presentación de referencia y tasa ofrecida en la interfaz.
- El contrato de consumo para SCRUM-12 (cálculo del total en CRC) y SCRUM-10 (mensaje de WhatsApp); esos flujos no se implementan en este cambio.
- La presentación de la cotización existente `GET /api/exchange-rate` permanece como referencia BCCR; no se cambia el proveedor ni se exponen credenciales.
