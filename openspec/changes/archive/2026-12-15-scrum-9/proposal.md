# Proposal

## Why

SCRUM-9 requiere una página sencilla donde quien compra USD pueda ver el tipo de cambio aplicado, estimar cuánto pagaría en CRC y coordinar la compra. La interfaz debe mostrar solo la tasa aplicada, sin información de referencia, y mantener claros el cálculo y sus estados.

## What Changes

- Integrar en una página mobile-first el encabezado, la tasa aplicada/ofrecida, la entrada de USD, el total estimado en CRC y la acción de coordinación por WhatsApp.
- Mostrar únicamente la tasa aplicada; no presentar tasas de referencia, indicadores ni fechas de consulta.
- Comunicar carga, error y dato desactualizado; no habilitar cálculo ni contacto con datos inválidos o no utilizables.
- Indicar que el total es aproximado y que el monto se confirma al coordinar la compra.
- Asegurar etiquetas visibles, navegación por teclado, contraste legible y adaptación a móvil y escritorio.
- Reutilizar la consulta, la regla de tasa aplicada, el cálculo y el generador de enlace existentes; no duplicarlos ni añadir login, panel o páginas adicionales.

## Capabilities

### New Capabilities
- `purchase-page`: Composición y presentación accesible de la página de compra de USD, el flujo de cálculo, la coordinación y sus avisos.

### Modified Capabilities


## Impact

- Interfaz existente en `src/App.tsx` y `src/styles.css`; consumo y estados en `src/hooks/useExchangeRate.ts`.
- Se reutilizan `src/services/appliedExchangeRate.ts`, `src/services/usdPurchaseCalculator.ts` y `src/services/whatsappContact.ts`. Las capacidades existentes de cotización y cálculo ya limitan la interfaz a la tasa aplicada; no se prevén cambios en ellas ni en el contrato del endpoint.
- Alineado con SCRUM-13 (cotización y estados), SCRUM-14 (tasa aplicada), SCRUM-12 (cálculo) y SCRUM-10 (enlace de WhatsApp).
