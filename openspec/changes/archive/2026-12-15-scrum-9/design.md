# Design

## Context

See `proposal.md` for motivation and `specs/` for the required behavior. `src/App.tsx` ya compone la consulta, la calculadora y el enlace de WhatsApp. `useExchangeRate` expone el estado de la cotización y una tasa aplicada derivada; la interfaz necesita únicamente `appliedRate` y no renderiza datos de referencia. Las pruebas de UI están en `test/exchange-rate-ui.vitest.tsx` y `test/whatsapp-contact-ui.vitest.tsx`.

## Goals / Non-Goals

**Goals:**
- Mostrar únicamente el tipo de cambio aplicado/ofrecido cuando esté disponible.
- Mantener una fuente única para la tasa aplicada, los totales y los valores del enlace de WhatsApp.
- Preservar el comportamiento de carga, error, reintento y dato desactualizado, y reforzar la presentación responsive y accesible.

**Non-Goals:**
- Cambiar el endpoint `/api/exchange-rate`, consultar directamente al BCCR desde el navegador o modificar la regla comercial.
- Añadir una ruta, persistencia, dependencias o un generador alternativo de cálculos o mensajes.

## Decisions

1. **Extender la composición existente en `src/App.tsx`.** El componente ya contiene la página y consume los servicios requeridos. La tasa visible provendrá de `appliedExchangeRate.appliedRate`; no se renderizarán otros campos de cotización. Se prefiere esta opción a crear una página o componente paralelo, que dividiría una experiencia de una sola vista y podría duplicar estado.
2. **Usar la misma tasa aplicada en pantalla, cálculo y WhatsApp.** El total seguirá usando únicamente `appliedRate`, y WhatsApp recibirá el mismo importe, tasa y total de la calculadora. La referencia y sus metadatos no se mostrarán.
3. **No mostrar cifras de cotizaciones stale.** La vista conservará el aviso de que la tasa no se puede usar, sin mostrar una tasa ni un total calculado. Un error recuperable conserva la acción de reintento existente.
4. **Usar los patrones existentes de estilos y accesibilidad.** Se mantendrán las clases responsive de Tailwind y se usará azul para los acentos, conservando etiquetas visibles, foco de teclado, contraste legible y anuncios de estado.

## Risks / Trade-offs

- [La tasa aplicada podría confundirse con un valor de referencia] → Etiquetarla como tipo de cambio aplicado y usar ese mismo valor para el total y el mensaje.
- [Un cambio de distribución puede afectar el uso en pantallas estrechas o por teclado] → Verificar la UI a tamaños móviles y escritorio y probar etiquetas, foco y acciones con las pruebas existentes.
- [Podrían mostrarse valores durante una respuesta stale] → No renderizar tasa ni total en ese estado y comprobarlo en las pruebas.
