# whatsapp-contact-link Specification

## Purpose

Permite a quien compra USD preparar un mensaje de coordinación por WhatsApp con los mismos valores de la calculadora, manteniendo el control del usuario sobre su revisión y envío.

## Requirements

### Requirement: Configurar un número de WhatsApp válido
El sistema SHALL obtener el número público del propietario desde `VITE_WHATSAPP_PHONE` en formato internacional compuesto por entre 8 y 15 dígitos, sin `+`, espacios ni guiones. MUST NOT generar un enlace si el valor falta o no cumple ese formato.

#### Scenario: Número configurado en formato válido
- **WHEN** `VITE_WHATSAPP_PHONE` contiene entre 8 y 15 dígitos en formato internacional
- **THEN** el sistema puede usarlo como destinatario del enlace de WhatsApp

#### Scenario: Número ausente o inválido
- **WHEN** `VITE_WHATSAPP_PHONE` está vacío o contiene caracteres no permitidos o una longitud fuera del rango
- **THEN** el sistema no genera un enlace y mantiene deshabilitada la acción de contacto

### Requirement: Preparar un mensaje coherente con la calculadora
El sistema SHALL incluir en el mensaje la cantidad USD, la tasa aplicada/ofrecida y el total estimado CRC que muestra la calculadora. MUST usar los mismos valores calculados y MUST NOT presentar la tasa base BCCR como tasa aplicada.

#### Scenario: Valores válidos en la calculadora
- **WHEN** la cantidad USD, la tasa aplicada y el total estimado son válidos
- **THEN** el mensaje identifica al usuario como comprador de dólares e incluye la cantidad en USD, la tasa aplicada en CRC por USD y el total estimado a pagar en CRC

#### Scenario: Valores monetarios formateados
- **WHEN** el mensaje incluye la cantidad, la tasa o el total
- **THEN** presenta esos valores con el formato monetario `es-CR` de dos decimales visibles, coincidiendo con los valores de la calculadora

#### Scenario: Tasa de referencia incluida opcionalmente
- **WHEN** el mensaje incluye la tasa BCCR como información adicional
- **THEN** la identifica únicamente como referencia y no la confunde con la tasa aplicada/ofrecida

### Requirement: Habilitar el contacto solo con datos utilizables
El sistema MUST mantener deshabilitada la acción de contacto si la cantidad USD, el total CRC, la tasa aplicada/ofrecida o el número de WhatsApp no son válidos o no están disponibles.

#### Scenario: Datos válidos
- **WHEN** existe un número válido y la calculadora tiene cantidad USD, tasa aplicada y total CRC válidos
- **THEN** el sistema habilita la acción para preparar el enlace de contacto

#### Scenario: Cantidad o tasa no utilizable
- **WHEN** la cantidad USD es inválida o la tasa aplicada/ofrecida está ausente, inválida o desactualizada
- **THEN** el sistema mantiene deshabilitada la acción y no genera el enlace

#### Scenario: Número de contacto no utilizable
- **WHEN** el número configurado falta o no cumple el formato requerido
- **THEN** el sistema mantiene deshabilitada la acción y no genera el enlace

### Requirement: Abrir WhatsApp para revisión y envío manual
El sistema SHALL generar un enlace `wa.me` con el mensaje codificado para URL y abrirlo para que el usuario revise y envíe el mensaje manualmente. MUST NOT enviar mensajes automáticamente ni usar WhatsApp Business API.

#### Scenario: Mensaje con caracteres especiales
- **WHEN** el enlace se genera con un mensaje que contiene espacios, tildes, signos o montos formateados
- **THEN** el texto del mensaje queda correctamente codificado en el parámetro del enlace de WhatsApp

#### Scenario: Usuario revisa el mensaje
- **WHEN** el usuario activa la acción con datos válidos
- **THEN** WhatsApp se abre con el destinatario y el mensaje preparados, sin enviar el mensaje automáticamente
