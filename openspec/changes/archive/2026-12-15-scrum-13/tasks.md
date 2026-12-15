# Tasks

## 1. Configuración de pruebas

- [x] 1.1 Añadir Vitest, React Testing Library y el entorno DOM como dependencias de desarrollo, configurar `npm test` y verificar que la suite de prueba mínima se ejecuta correctamente.

## 2. Contrato y servicio de cotización

- [x] 2.1 Ampliar el endpoint para devolver `stale: true` cuando `effectiveDate` sea anterior a la fecha actual de Costa Rica y `stale: false` en caso contrario; conservar los errores actuales, sin caché ni fallback. Verificar con pruebas fechas iguales y anteriores, además de los errores controlados existentes.
- [x] 2.2 Definir el tipo normalizado USD/CRC y el servicio centralizado para `GET /api/exchange-rate`; validar monedas, indicador de venta, tasa, fecha efectiva y marcador booleano `stale`, tratando `fetchedAt` como opcional para la interfaz. Verificar con pruebas respuestas válidas, campos inválidos, error HTTP y rechazo de datos malformados.

## 3. Ciclo de vida de consulta

- [x] 3.1 Implementar `useExchangeRate` para cargar la cotización, exponer estados de carga/éxito/desactualizado/error y permitir reintentar sin duplicar la lógica de consulta. Verificar con pruebas la transición de carga a éxito, el error recuperable, el reintento y el estado desactualizado.

## 4. Integración de la interfaz

- [x] 4.1 Conectar `App` al hook y presentar tasa de venta BCCR, indicador, fecha efectiva y `fetchedAt` cuando exista; mostrar estados de carga, error con reintento y dato desactualizado con su fecha. Verificar cada estado con pruebas de interfaz y comprobar que la fecha/hora ausente no se inventa.
- [x] 4.2 Exponer a las acciones dependientes únicamente una cotización válida y vigente; impedir el uso de tasas ausentes, inválidas o desactualizadas, sin implementar la fórmula de SCRUM-12 ni el flujo de contacto de SCRUM-10. Verificar que una cotización no utilizable no habilita ni alimenta dichas acciones.

## 5. Verificación de integración

- [x] 5.1 Ejecutar `npm test`, `npm run lint` y `npm run build`; corregir fallos y confirmar que las pruebas usan respuestas simuladas, sin llamadas al BCCR ni envío de mensajes.
