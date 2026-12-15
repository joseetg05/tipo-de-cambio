# Proposal

## Why

Quienes compran USD necesitan una forma sencilla de coordinar la operación con el propietario, sin perder de vista cuánto pagarán en CRC ni qué tasa se usó. Generar un enlace de WhatsApp con los mismos valores de la calculadora evita discrepancias y deja el envío del mensaje bajo control del usuario.

## What Changes

- Agregar una acción que genere un enlace de WhatsApp con la cantidad USD, la tasa aplicada/ofrecida y el total CRC estimado.
- Usar el número público del propietario desde `VITE_WHATSAPP_PHONE`, en formato internacional sin `+`, espacios ni guiones.
- Codificar el mensaje para URL y abrir WhatsApp para que el usuario revise y envíe manualmente.
- Deshabilitar la acción si la cantidad USD, la tasa aplicada o el número de contacto no son válidos.
- Mantener la tasa BCCR solo como referencia opcional, sin confundirla con la tasa aplicada.
- No enviar mensajes automáticamente ni integrar WhatsApp Business API.

## Capabilities

### New Capabilities

- `whatsapp-contact-link`: Generar un enlace de coordinación para compra de USD que use la tasa aplicada y el total de la calculadora, y permita al usuario revisar y enviar el mensaje manualmente.

### Modified Capabilities

Ninguna. Las capacidades existentes ya establecen que las acciones de contacto consumen la tasa aplicada expuesta y se bloquean cuando la tasa no es utilizable.

## Impact

- Interfaz y lógica de la calculadora de compra USD/CRC.
- Configuración del número de WhatsApp del propietario.
- Consumo de la cantidad USD, la tasa aplicada/ofrecida y el total ya calculados; no se debe derivar otra tasa.
- Pruebas de validación, formato del mensaje, codificación de caracteres especiales y habilitación del enlace.
