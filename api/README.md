# Funciones serverless

Este directorio está reservado para las funciones serverless de Vercel. Cada endpoint se añadirá como un módulo aquí en las tareas de integración; las llamadas al BCCR y cualquier uso de secretos deben ejecutarse del lado servidor.

La variable `BCCR_API_TOKEN` se configura en el entorno de despliegue. No debe exponerse con el prefijo `VITE_`, incluirse en el frontend ni registrarse en logs.
