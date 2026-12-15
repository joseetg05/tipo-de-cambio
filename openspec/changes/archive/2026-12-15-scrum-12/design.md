# Design

## Context

Ver `proposal.md` para la motivación y `specs/` para el contrato de comportamiento. La interfaz actual en `src/App.tsx` muestra un monto CRC de entrada y un resultado USD, pero mantiene el campo y la acción deshabilitados. `useExchangeRate` ya expone tanto la cotización utilizable como la tasa aplicada derivada por `deriveAppliedExchangeRate`; el servicio conserva la referencia BCCR sin alterarla.

## Goals / Non-Goals

**Goals:**
- Convertir la vista principal en un flujo de compra de USD: ingresar USD y mostrar CRC estimados.
- Mantener una sola fuente de verdad para la tasa aplicada y recalcular la vista cuando cambie la cantidad o la tasa disponible.
- Aceptar entrada decimal localizada de forma explícita y cubrir la fórmula, los errores de entrada y el formato con pruebas.

**Non-Goals:**
- Cambiar la consulta al BCCR, el endpoint, la regla aprobada que deriva la tasa aplicada o su configuración.
- Agregar persistencia, historial, cotización reservada, acciones de contacto o cálculo de CRC que recibiría el propietario.

## Decisions

1. **Conservar la entrada como texto y validarla con una regla explícita.** La UI mantendrá el valor editado como texto para no interferir con lo que la persona escribe. Un único `,` o `.` se aceptará como separador decimal; no se aceptarán separadores de miles, separadores mezclados ni repetidos. Se normalizará solo después de validar. Se prefiere este control a `type="number"`, cuyo parseo y presentación varían según navegador y configuración regional.
2. **Consumir y mostrar únicamente la tasa aplicada ya derivada.** El cálculo de CRC usará `appliedExchangeRate.appliedRate` y no duplicará el margen ni sustituirá esa tasa por `quote.rate`. La tasa base BCCR no se mostrará; el recuadro identificará claramente la tasa aplicada vigente como la usada en el cálculo.
3. **Derivar el total de la entrada y la tasa disponibles.** La cantidad válida y el total se mantendrán sincronizados al editar el campo o recibir una nueva tasa; la tasa ausente, inválida o desactualizada deja el total bloqueado. No se requiere un botón para calcular porque el resultado se actualiza al cambiar sus datos.
4. **Formatear en el límite de presentación.** Se usará `Intl.NumberFormat('es-CR')` con exactamente dos decimales para USD, tasas CRC/USD y total CRC. El producto no se redondeará antes de calcular; las pruebas cubrirán valores decimales y el formato visible para evitar residuos de precisión binaria.
5. **Reorientar la jerarquía visual existente.** El campo que hoy representa CRC pasará a ser el monto USD que ingresa el visitante, y el total CRC será el resultado destacado. Los textos accesibles y el encabezado deben describir pagar CRC para recibir USD. El contexto de la calculadora muestra únicamente la tasa aplicada vigente y el total identifica que esta se utilizó.

## Risks / Trade-offs

- [La aceptación de coma y punto podría confundirse con agrupadores regionales] → No se aceptan separadores de miles y se rechazan entradas con más de un tipo o instancia de separador; las pruebas documentan la interpretación.
- [Los consumidores de la vista actual esperan un campo CRC deshabilitado] → Actualizar las pruebas de interfaz a la nueva experiencia de compra de USD y comprobar que la referencia BCCR nunca se muestre y que la tasa aplicada se oculte si no es utilizable.
- [El formato de moneda puede ocultar precisión por redondeo de presentación] → Mantener la fórmula sin redondeo intermedio y probar el valor del resultado con cantidades fraccionarias y dos decimales visibles.

## Migration Plan

No hay migración de datos ni cambio de API. Reemplazar la vista inactiva en el frontend, agregar el parseo/cálculo y sus pruebas, y desplegar como actualización normal del cliente. El rollback consiste en volver a la versión anterior del frontend; la consulta y el contrato de tasas permanecen compatibles.
