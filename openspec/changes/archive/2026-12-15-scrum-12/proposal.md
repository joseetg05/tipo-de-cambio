# Proposal

## Why

Quien compra USD necesita saber cuánto pagará en CRC antes de continuar. La aplicación ya obtiene la referencia de venta del BCCR y la tasa aplicada/ofrecida; falta permitir que el visitante ingrese una cantidad y vea el total calculado con la tasa aplicada aprobada.

## What Changes

- Agregar una calculadora para ingresar una cantidad decimal positiva de USD y mostrar el total estimado en CRC.
- Validar cantidades vacías, no numéricas, cero o negativas, y manejar el separador decimal sin reinterpretar entradas ambiguas.
- Mostrar únicamente la tasa aplicada vigente, identificándola claramente como la usada en el cálculo; no mostrar la tasa base BCCR.
- Formatear cantidad, tasa aplicada y total según `es-CR` con dos decimales, evitando residuos visibles de precisión binaria.
- Impedir el cálculo si la tasa aplicada no está disponible o no es utilizable; actualizar el resultado cuando cambie la cantidad o la tasa.

## Capabilities

### New Capabilities

- `usd-purchase-calculator`: ingreso y validación de una cantidad USD, cálculo del CRC estimado con la tasa aplicada y presentación del resultado.

### Modified Capabilities

## Impact

- Interfaz de la calculadora y sus pruebas de fórmula, validación y formato.
- Consumo de la tasa aplicada/ofrecida existente, derivada según SCRUM-13/SCRUM-14; no se recalculará en la calculadora.
- Presentación de la tasa aplicada vigente; la referencia BCCR y la regla para derivar la tasa aplicada no cambian.
