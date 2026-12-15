# Tasks

## 1. Lógica del enlace

- [x] 1.1 Implementar un helper puro que valide el número internacional de `VITE_WHATSAPP_PHONE` y genere un enlace `wa.me` con el mensaje de compra; verificar formato, valores `es-CR` coincidentes con la calculadora y codificación de caracteres especiales con pruebas unitarias.
- [x] 1.2 Cubrir con pruebas unitarias números ausentes, con caracteres inválidos o fuera del rango de 8 a 15 dígitos; verificar que no se genere un enlace para ellos.

## 2. Integración en la calculadora

- [x] 2.1 Leer `VITE_WHATSAPP_PHONE` como configuración pública tipada y conectar el helper a los valores existentes de cantidad, tasa aplicada y total; verificar que no se derive ni calcule otra tasa.
- [x] 2.2 Agregar a la interfaz un enlace accesible cuando los datos sean válidos y una acción deshabilitada en los demás estados; verificar con pruebas de UI cantidad inválida, tasa ausente/desactualizada, teléfono inválido y enlace válido con envío manual.

## 3. Verificación integral

- [x] 3.1 Ejecutar `npm test`, `npm run lint` y `npm run build`; verificar que todas las pruebas pasen y que la aplicación compile sin errores.
