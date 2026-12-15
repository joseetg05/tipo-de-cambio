# Tasks

## 1. Parseo y cálculo

- [x] 1.1 Implementar una función pura para validar y normalizar cantidades USD positivas, aceptando un solo separador decimal `,` o `.` y rechazando entradas vacías, no numéricas, no finitas, negativas, con separadores repetidos o mezclados; verificarla con pruebas unitarias de casos válidos, inválidos y fórmula `USD × tasa aplicada`.
- [x] 1.2 Cubrir en las pruebas del cálculo cantidades fraccionarias y el formato de dos decimales `es-CR`, verificando que la presentación no exponga residuos visibles de precisión binaria ni cambie la tasa usada en la fórmula.

## 2. Integración de la calculadora en la interfaz

- [x] 2.1 Actualizar `src/App.tsx` para recibir una cantidad USD, mostrar el total CRC y presentar únicamente la tasa aplicada vigente como la usada en el cálculo; verificar accesibilidad, formato `es-CR` y actualización del resultado al cambiar la cantidad.
- [x] 2.2 Actualizar las pruebas de interfaz para cubrir cálculo válido, cambios de cantidad, validación de entradas vacías o inválidas, mostrar solo la tasa aplicada y ocultar la base BCCR, además de los estados sin tasa/regla, error y cotización desactualizada; verificar que en esos estados no se muestre un total calculado ni metadatos privados.

## 3. Verificación integrada

- [x] 3.1 Ejecutar `npm test`, `npm run build` y `npm run lint`; corregir fallos y confirmar que las pruebas existentes de consulta y derivación de tasa sigan pasando sin cambios en su contrato.
