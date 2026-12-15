# SCRUM-8 — Verificación y estado de release

## Verificaciones automatizadas

Ejecutar desde la raíz:

```bash
npm run check:release
npm run lint
```

`check:release` compila, ejecuta las pruebas y busca en los archivos generados los valores de secretos disponibles en el entorno y en los archivos `.env` locales. Las pruebas del endpoint usan respuestas BCCR simuladas; no necesitan token ni contactan al servicio real. Las pruebas de WhatsApp comprueban el enlace y su contenido sin abrirlo ni enviar mensajes.

Resultado en esta revisión: `check:release` pasó (17 pruebas Node y 76 pruebas Vitest), `lint` pasó y el bundle no contenía el nombre de la credencial BCCR ni valores secretos locales.

## Verificación manual pendiente

- [ ] Revisar el flujo en móvil (360–390 px) y escritorio (1280 px o más), incluyendo navegación por teclado y ausencia de desbordamiento horizontal.
- [ ] Confirmar en una URL HTTPS desplegada que la página carga y `GET /api/exchange-rate` devuelve una tasa vigente del indicador de venta.
- [ ] Comprobar que la respuesta real del endpoint no contiene credenciales.
- [ ] No enviar el mensaje preparado por el enlace de WhatsApp.

**Bloqueo de release:** no se proporcionó ni identificó una URL de deployment para verificar HTTPS y la configuración real de Vercel. La build local y las respuestas simuladas no demuestran un deployment real. Mantener SCRUM-8 sin marcar como terminado hasta completar esas comprobaciones o registrar el bloqueo acordado.
