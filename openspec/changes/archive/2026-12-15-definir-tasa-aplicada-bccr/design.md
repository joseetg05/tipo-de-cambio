# Design

## Context

Ver `proposal.md` para la motivación y los deltas de especificación para el comportamiento esperado. La aplicación ya obtiene y valida `GET /api/exchange-rate` mediante `src/services/exchangeRate.ts`; `src/hooks/useExchangeRate.ts` expone una cotización utilizable solo cuando no está desactualizada. `src/App.tsx` presenta al visitante una operación CRC→USD; el monto y el botón de cálculo siguen deshabilitados. No existen todavía una calculadora funcional ni un flujo de WhatsApp. El proyecto usa React, TypeScript, Vitest y Testing Library.

## Goals / Non-Goals

**Goals:**

- Derivar la tasa aplicada desde una cotización vigente en un único punto de la aplicación.
- Mantener independientes la tasa base BCCR y la tasa aplicada, y exponer la aplicada como valor común para consumidores posteriores.
- No producir ni habilitar la tasa aplicada cuando falte la regla aprobada.
- Presentar la operación desde la perspectiva del visitante: paga en CRC y recibe USD.
- Mostrar únicamente la tasa ofrecida, expresada como CRC por USD, sin exponer la referencia BCCR, el porcentaje ni los metadatos de origen.
- Mantener intacta la API BCCR y su validación actual.

**Non-Goals:**

- Elegir o inferir la fórmula, el ajuste, su dirección, precisión o redondeo sin aprobación del propietario.
- Implementar el cálculo del monto ni el mensaje de WhatsApp; son consumidores posteriores de SCRUM-12 y SCRUM-10.
- Añadir administración, persistencia, historial, dependencias de ejecución o llamadas adicionales al BCCR.

## Decisions

### Centralizar la regla y la derivación

Añadir un módulo tipado de tasa aplicada que reciba la cotización validada, aplique el margen porcentual estimado de 0,35% (`tasa_BCCR × 1,0035`) y redondee la tasa al colón entero más cercano, sin modificar la tasa base. El porcentaje se mantendrá en un único punto de configuración de la aplicación, sin panel administrativo ni base de datos.

La función será pura y determinista. Las pruebas cubrirán casos normales, límites, redondeo y la cotización consultada `445,11 × 1,0035 → 446,67 → 447`. No se obtendrán precios de otros bancos; el 0,35% es una estimación inicial y no garantiza un posicionamiento competitivo específico.

### Reutilizar la cotización vigente existente

La derivación consumirá la cotización ya validada por el servicio y el estado compartido del hook; no hará otra solicitud ni volverá a decidir si la respuesta del BCCR es válida. Una cotización ausente o desactualizada, o una regla ausente/incompleta, producirá una tasa aplicada no disponible. La UI mostrará un estado genérico de indisponibilidad, sin exponer la referencia BCCR ni habilitar acciones que dependan de ella.

### Exponer una única salida para futuros consumidores

La UI leerá la tasa aplicada de ese módulo y mostrará únicamente ese valor como tasa ofrecida. No presentará la tasa BCCR, el porcentaje de ajuste ni los metadatos del proveedor. SCRUM-12 y SCRUM-10 deberán consumir el mismo valor para su cálculo y mensaje; no replicarán la fórmula. Este cambio deja ese contrato listo, pero no crea dichos flujos.

### Mantener pruebas unitarias aisladas

Añadir pruebas Vitest para la función pura con la regla inicial configurada, incluyendo resultado normal, valores límite y redondeo. Añadir o adaptar pruebas de interfaz para verificar que solo se muestra la tasa ofrecida y que no se muestra ninguna tasa cuando falta la configuración o la referencia está desactualizada. Las pruebas no llamarán al BCCR ni enviarán mensajes.

## Risks / Trade-offs

- **El porcentaje estimado deja de coincidir con el posicionamiento deseado →** revisar manualmente el valor y actualizarlo solo con aprobación del propietario; la aplicación no promete una posición relativa ni integra un proveedor de tasas competidoras.
- **Una futura calculadora o mensaje vuelve a calcular la tasa →** documentar y probar el contrato de consumir el único valor aplicado.
- **La referencia BCCR está desactualizada aunque exista una regla →** la derivación exige una cotización utilizable del hook y no ofrece tasa aplicada.
- **Las tasas de mercado no están integradas →** la tasa aplicada no asegura estar por encima o debajo de un banco particular; no etiquetar la oferta con una comparación que no se haya verificado.

## Migration Plan

No hay migración de API ni de datos. El endpoint existente permanece igual. Se puede desplegar la estructura y presentación sin activar una tasa aplicada mientras la regla siga ausente; una vez aprobada, se configura en el punto central y se habilita su visualización. Los controles de cálculo y contacto permanecen fuera de este cambio y deshabilitados hasta que sus historias consumidoras los implementen.
