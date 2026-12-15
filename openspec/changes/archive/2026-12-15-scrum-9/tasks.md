# Tasks

## 1. Presentar el tipo de cambio aplicado

- [x] 1.1 Mostrar únicamente el tipo de cambio aplicado en `src/App.tsx`; comprobar que se ocultan otros valores y que el total usa la misma tasa con `npx vitest run test/exchange-rate-ui.vitest.tsx`.

## 2. Completar la experiencia accesible

- [x] 2.1 Ajustar el aviso para indicar que el total es aproximado y se confirma al coordinar por WhatsApp; probar el texto y el sentido de compra USD/pago CRC con `npx vitest run test/exchange-rate-ui.vitest.tsx`.
- [x] 2.2 Afinar el diseño responsive y los estados de foco, manteniendo etiquetas visibles y acciones operables por teclado; añadir cobertura de teclado y semántica accesible en pruebas de UI y revisar la presentación en tamaños móvil y escritorio.

## 3. Preservar estados y coordinación

- [x] 3.1 Extender las pruebas de UI para verificar que carga, error y cotización stale no muestran datos utilizables, que el reintento funciona y que cálculo/contacto permanecen bloqueados sin datos válidos. Verificar con `npx vitest run test/exchange-rate-ui.vitest.tsx test/whatsapp-contact-ui.vitest.tsx`.
- [x] 3.2 Confirmar que el enlace WhatsApp usa exactamente la tasa aplicada y el total mostrado después de los cambios de presentación, manteniendo inválidos deshabilitados; verificar con `npx vitest run test/whatsapp-contact-ui.vitest.tsx`.

## 4. Validación integrada

- [x] 4.1 Ejecutar `npm test`, `npm run lint` y `npm run build`; corregir cualquier regresión y confirmar que las tres verificaciones terminan correctamente.
