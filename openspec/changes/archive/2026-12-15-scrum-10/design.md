# Design

## Context

`src/App.tsx` ya obtiene la tasa aplicada desde `useExchangeRate`, valida la cantidad con `parseUsdAmount` y calcula el total con `calculateCrcTotal`. `formatEsCrAmount` aplica el formato `es-CR` usado en la interfaz. `.env.example` ya declara `VITE_WHATSAPP_PHONE`, pero la aplicación todavía no lo consume.

## Goals / Non-Goals

**Goals:**

- Preparar un enlace y texto de WhatsApp a partir de los valores válidos ya calculados en la pantalla.
- Mantener la acción deshabilitada hasta que el número, la cantidad, la tasa aplicada y el total sean utilizables.
- Mantener la solución en el cliente, sin dependencias nuevas ni envío automático.

**Non-Goals:**

- Verificar que el número esté activo o tenga una cuenta de WhatsApp.
- Enviar mensajes, integrar WhatsApp Business API o cambiar cómo se obtiene la tasa.
- Incluir la tasa BCCR en el mensaje por defecto.

## Decisions

- **Leer `VITE_WHATSAPP_PHONE` como configuración pública del cliente.** El número se necesita para construir el enlace desde la interfaz, y `.env.example` ya define esta variable. Las variables `VITE_` se incorporan al bundle del navegador, por lo que esta configuración no debe contener secretos. Si no tiene el formato esperado, no se ofrece el enlace. Una configuración solo de servidor requeriría agregar un endpoint sin aportar confidencialidad al número público.
- **Mantener la preparación del enlace en una función pura.** Un servicio pequeño valida el número, compone el texto en español y construye `https://wa.me/<número>?text=<texto-codificado>`. Recibe la cantidad, la tasa aplicada y el total existentes; no vuelve a calcular ni derivar valores. Usar `formatEsCrAmount` mantiene los importes del mensaje alineados con la presentación de la calculadora.
- **Usar navegación explícita del usuario.** La interfaz presenta un enlace accesible solo cuando la función puede producir una URL; en los demás casos presenta la acción deshabilitada. El enlace abre WhatsApp en otra pestaña con `target=\"_blank\"` y `rel=\"noopener noreferrer\"`. WhatsApp muestra el borrador y el usuario decide si lo envía; no se usa una llamada automática de envío.
- **No incluir la referencia BCCR en el mensaje inicial.** La necesidad se satisface con la tasa aplicada que ya consume el cálculo. Si posteriormente se añade una referencia, deberá etiquetarse como tal, de acuerdo con la especificación.

## Risks / Trade-offs

- [La validación de formato no prueba que el teléfono exista o pueda recibir mensajes] → Evitar afirmar que el número está verificado; WhatsApp o el usuario confirmarán su disponibilidad al abrir el enlace.
- [El número queda visible en el bundle y en el enlace] → Usar únicamente el número público de contacto del propietario y no almacenar credenciales en variables `VITE_`.
- [Cambios futuros en el formato visible podrían desalinear el mensaje] → Reutilizar el formateador de la calculadora y probar que los importes del enlace coincidan con los presentados.
