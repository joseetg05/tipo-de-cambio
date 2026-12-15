# Diseño

## Contexto

La carpeta `api/` está reservada para funciones serverless de Vercel y aún no contiene endpoints. El proyecto es React/TypeScript, usa Node.js 20.19+ o 22.12+ y ejecuta pruebas con `node:test`. La investigación de SCRUM-6 confirma la API SDDE, el indicador 318 y la variable privada `BCCR_API_TOKEN`; la motivación y el contrato están en `proposal.md` y `specs/exchange-rate-api/spec.md`.

## Objetivos / No objetivos

**Objetivos:**
- Añadir una función Node serverless pequeña, comprobable y sin dependencias de runtime adicionales.
- Aislar el acceso a BCCR y traducir su respuesta a un contrato estable para el cliente.
- Dar errores controlados y evitar la exposición de credenciales o respuestas internas.

**No objetivos:**
- Modificar la interfaz o ejecutar la calculadora.
- Guardar tasas, historial u operaciones.
- Agregar reintentos, caché o tasas de respaldo.

## Decisiones

1. **Función Node de Vercel en `api/exchange-rate.ts` con tipos locales mínimos.** Vercel detecta los archivos de `api/` como funciones; TypeScript conserva la convención del proyecto. Usar `@types/node` y definir localmente los tipos estructurales de solicitud y respuesta que añade Vercel evita incorporar su paquete de tipos. Se descarta importar `@vercel/node` porque su árbol de dependencias de desarrollo produjo alertas de auditoría; también se descarta trasladar la consulta al navegador, porque expondría el token.
2. **Llamada directa a la API SDDE con `fetch` del runtime.** Fijar el indicador 318 en el servidor y seguir el endpoint, parámetros, cabeceras y esquema verificados en SCRUM-6. Enviar el token solo como Bearer en el encabezado; acotar el tiempo de espera. No agregar un cliente HTTP ni otra dependencia de runtime.
3. **Validación y normalización en la frontera del proveedor.** Aceptar solo estado exitoso, indicador esperado, fecha válida y tasa finita positiva; preservar la fecha efectiva BCCR y generar `fetchedAt` al consultar. Responder únicamente con el contrato público de la especificación. No aceptar parámetros que permitan cambiar el indicador.
4. **Errores y frescura explícitos.** Responder 405 a métodos distintos de GET; usar errores 502 para fallos o datos inválidos del proveedor y 503 si falta la configuración. No adjuntar cuerpos crudos ni detalles sensibles a errores/logs. No almacenar respuestas ni devolver una tasa anterior: la fecha efectiva del dato se conserva para que no se presente como actual.
5. **Pruebas con dependencias controlables.** Separar la lectura/validación del formato BCCR de la respuesta HTTP para probar casos válidos, timeout, HTTP no exitoso, estructura inválida y ausencia de token con `node:test`. Añadir `tsx` y `@types/node` solo como herramientas de desarrollo para ejecutar pruebas TypeScript y tipar `api/`; definir los tipos mínimos del handler localmente y extender la configuración de TypeScript para incluir `api/`. No se requiere una suscripción real al BCCR para las pruebas automatizadas.
6. **No cachear en la plataforma.** Usar `Cache-Control: no-store` para evitar que navegador o CDN sirvan una tasa antigua. SCRUM-6 no recomienda una política de caché y el requisito exige no usar un fallback.

## Riesgos / Trade-offs

- [La disponibilidad del endpoint depende del BCCR y de que el token esté configurado en Vercel] → Responder con error controlado, no exponer datos falsos y documentar la variable necesaria.
- [Una respuesta del BCCR puede cambiar de formato o no incluir una observación para la fecha solicitada] → Validar estrictamente el contrato y fallar de forma segura; conservar la fecha efectiva cuando sí haya datos.
- [Las funciones TypeScript de `api/` no forman parte actualmente de la configuración de compilación] → Incorporar `api/` a la configuración TypeScript y ejecutar la suite de pruebas junto con las comprobaciones existentes.

## Plan de despliegue

1. Configurar `BCCR_API_TOKEN` como variable privada para la función en Vercel, sin prefijo `VITE_`.
2. Desplegar la función y verificar `GET /api/exchange-rate` en un entorno de prueba, comparando tasa e `effectiveDate` con el cuadro oficial del BCCR.
3. Ante fallos, retirar la función o volver al despliegue anterior; no hay migración de datos ni cambios de esquema que revertir.
