# Tipo de cambio

Aplicación informativa para consultar y calcular la conversión de dólares (USD) a colones costarricenses (CRC).

## Requisitos

- Node.js 20.19+ o 22.12+
- npm

## Desarrollo

```bash
npm install
npm run dev
```

Para desarrollo local con el endpoint del BCCR, copia `.env.example` a `.env.local` y configura `BCCR_API_TOKEN` en ese archivo. Configura también `VITE_WHATSAPP_PHONE` con el número público del negocio, solo dígitos en formato internacional. `.env.local` está excluido de Git. No compartas su contenido.

El servidor Vite expone `/api/exchange-rate` localmente. La aplicación no requiere una llamada real de WhatsApp para probar el enlace; este solo prepara un mensaje para revisión manual.

## Pruebas y verificación

```bash
npm test
npm run lint
npm run build
npm run check:release
npm run preview
```

`npm run check:release` compila la aplicación, ejecuta las pruebas y busca en el bundle los valores de variables secretas disponibles en el entorno y en los archivos `.env` locales ignorados por Git. No imprime los valores encontrados. Las pruebas del endpoint simulan las respuestas del BCCR y no requieren una credencial real.

Antes de publicar, verifica manualmente la interfaz en un móvil (por ejemplo, 360–390 px de ancho) y escritorio (1280 px o más): cálculo y validación, cambio del total al editar, error/reintento del endpoint, tasa desactualizada y enlace de WhatsApp. Comprueba que no haya desbordamiento horizontal ni controles inaccesibles por teclado. No envíes el mensaje de WhatsApp.

## Despliegue en Vercel

1. Importa el repositorio en Vercel y conserva el comando de compilación `npm run build` y el directorio de salida `dist`.
2. En la configuración del proyecto agrega `BCCR_API_TOKEN` como variable privada para Production y Preview. No uses el prefijo `VITE_`. Agrega `VITE_WHATSAPP_PHONE` con el número público en formato internacional.
3. Despliega y abre la URL HTTPS generada. Verifica la página y solicita `https://<deployment>/api/exchange-rate`; comprueba una respuesta válida, indicador `venta` y que no incluya credenciales.
4. Repite la verificación en el deployment que se entregará. Una compilación local no confirma que el servicio esté desplegado ni que HTTPS y las variables estén configuradas en producción.

Si no hay acceso al proveedor o a una URL de despliegue, registra ese bloqueo y no consideres completada la verificación de producción.

## Tecnologías

- React y TypeScript
- Vite para desarrollo y compilación
- Tailwind CSS 4 mediante el plugin de Vite
- Lucide React para iconografía

## Estructura

```text
src/
  components/  Componentes de interfaz reutilizables
  services/    Integraciones y acceso a servicios externos
  types/       Tipos compartidos de TypeScript
  utils/       Funciones auxiliares sin efectos secundarios
  App.tsx      Composición de la pantalla principal
  main.tsx     Punto de entrada de React
  styles.css   Estilos globales y entrada de Tailwind
api/
  README.md    Convenciones para funciones serverless de Vercel
```

## Convenciones

- Mantener TypeScript en modo estricto; no usar `any` salvo que exista una razón documentada.
- Escribir componentes en PascalCase y funciones, variables y archivos de utilidades en camelCase.
- Mantener llamadas HTTP en `services/`, tipos compartidos en `types/` y lógica reutilizable en `utils/`.
- Usar clases de Tailwind para estilos de componentes y reservar `styles.css` para estilos globales.
- Mantener secretos y configuración local fuera del repositorio. `.env.example` solo documenta nombres de variables con valores vacíos o ilustrativos.
- `BCCR_API_TOKEN` es un secreto del entorno serverless; nunca debe llevar el prefijo `VITE_` ni exponerse al navegador.
- Antes de integrar tasas reales, mostrar su fuente y fecha; una tasa de referencia no es una cotización garantizada.
