# Tasks

## 1. Confirmar la regla comercial

- [x] 1.1 Documentar el 0,35% como estimación inicial, el redondeo al colón entero más cercano y que la regla no garantiza una posición relativa frente a bancos específicos; verificar que la decisión quede registrada en los artefactos del cambio.

## 2. Implementar la tasa aplicada central

- [x] 2.1 Añadir una configuración tipada y central para el margen porcentual de 0,35%; verificar que existe un único valor de configuración y que el valor exportado es 0,35%.
- [x] 2.2 Implementar una función pura que calcule `redondear(tasa_BCCR × 1,0035)` al colón entero más cercano desde una cotización validada y vigente, sin modificar la tasa base; verificar los ejemplos `445,67 → 447` y `445,11 → 447`, límites y rechazo de cotizaciones desactualizadas.
- [x] 2.3 Exponer un único resultado aplicado para consumidores posteriores; verificar que la salida mantiene diferenciada la referencia y no duplica el cálculo.

## 3. Presentar y validar la tasa

- [x] 3.1 Actualizar la interfaz para mostrar el flujo CRC→USD y únicamente la tasa ofrecida, sin referencia BCCR, porcentaje ni metadatos; verificar con pruebas el estado disponible, el ausente y el desactualizado.

## 4. Verificación de integración

- [x] 4.1 Ejecutar `npm test` y `npm run build`; verificar que pasan las pruebas existentes y nuevas, y que la aplicación compila con la tasa ofrecida no disponible mientras la configuración falte.
