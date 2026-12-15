# SCRUM-6 — Servicio BCCR y condiciones de operación

**Revisado:** 14 de diciembre de 2026  
**Alcance:** investigación para la calculadora MVP de venta de USD por la plataforma. No constituye asesoría legal.

## Conclusiones

- **Indicador elegido para el producto:** la plataforma vende USD al cliente y recibe CRC; corresponde usar el indicador BCCR **318**, tipo de cambio de referencia de venta, expresado en colones por dólar.
- **No confundir con el 317:** el indicador **317** es el tipo de cambio de referencia de compra. Aplicaría si la plataforma comprara USD al cliente.
- Los indicadores 317/318 son referencias publicadas por el BCCR, **no una cotización garantizada para una operación particular**. El monto calculado debe identificarse como estimado/de referencia; cualquier tasa o comisión propia debe quedar explícita.
- El BCCR documenta un servicio web de indicadores y una API SDDE más reciente. La autenticación y el formato no son intercambiables; antes de implementar hay que elegir la interfaz vigente y validar su endpoint y esquema de respuesta con una solicitud de prueba.
- Si el producto pasa de mostrar/calcular una referencia a comprar, vender o intermediar divisas de forma habitual con lucro, **no lanzar esa funcionalidad sin criterio legal costarricense** y confirmación de los requisitos de autorización aplicables.

## Servicio, parámetros y respuesta

### API SDDE (prueba confirmada)

La consulta probada exitosamente usa:

```http
GET https://apim.bccr.fi.cr/SDDE/api/Bccr.GE.SDDE.Publico.Indicadores.API/indicadoresEconomicos/{indicador}/series?fechaInicio=YYYY%2FMM%2FDD&fechaFin=YYYY%2FMM%2FDD&idioma=es
Authorization: Bearer <BCCR_API_TOKEN>
Accept: application/json
```

Ejemplo probado para el indicador 318 y el 14 de diciembre de 2026:

```sh
curl --get \
  'https://apim.bccr.fi.cr/SDDE/api/Bccr.GE.SDDE.Publico.Indicadores.API/indicadoresEconomicos/318/series' \
  --data-urlencode 'fechaInicio=2026/12/14' \
  --data-urlencode 'fechaFin=2026/12/14' \
  --data-urlencode 'idioma=es' \
  --header "Authorization: Bearer ${BCCR_API_TOKEN}" \
  --header 'Accept: application/json'
```

La respuesta probada tiene `estado`, `mensaje` y `datos[]`; cada elemento de `datos` incluye `codigoIndicador`, `nombreIndicador` y `series[]`, cuyos registros contienen `fecha` (`YYYY-MM-DD`) y `valorDatoPorPeriodo` (numérico). Ejemplo:

```json
{
  "estado": true,
  "mensaje": "Consulta exitosa",
  "datos": [{
    "codigoIndicador": "318",
    "nombreIndicador": "Tipo cambio venta",
    "series": [{
      "fecha": "2026-12-14",
      "valorDatoPorPeriodo": 445.67
    }]
  }]
}
```

El token se configurará como variable de entorno del servidor (`BCCR_API_TOKEN` en el ejemplo), nunca en el cliente, en el repositorio ni en logs. Mantener el `.env` local fuera de control de versiones; si se agrega una plantilla `.env.example`, dejar el valor vacío. No enviar el token en la URL.

**Decisión funcional:** se usará el **318, “Tipo cambio venta”**, porque la plataforma vende USD al cliente. El indicador 317 corresponde a la operación inversa (la plataforma compra USD).

### Servicio web legado (SOAP/ASMX)

El BCCR aún publica la descripción del servicio web legado `ObtenerIndicadoresEconomicos` / `ObtenerIndicadoresEconomicosXML`. Su interfaz documentada requiere todos estos parámetros:

| Parámetro | Uso |
|---|---|
| `Indicador` | Código numérico del indicador; 317 compra, 318 venta |
| `FechaInicio`, `FechaFinal` | Rango en formato `dd/mm/yyyy` |
| `Nombre` | Nombre de la persona que consulta |
| `SubNiveles` | `S` o `N`; para compra/venta USD no hay subniveles, por lo que corresponde `N` |
| `CorreoElectronico` | Correo suscrito |
| `Token` | Token de suscripción |

El método XML retorna registros con código de variable, fecha y valor numérico; la descripción del servicio también menciona un `DataSet` con esos campos. La guía advierte que omitir parámetros puede devolver `Nothing`. La documentación anterior indica que los valores de compra/venta del día siguiente están disponibles después de las 5:30 p. m.

**Decisión técnica:** usar la API SDDE probada y no el servicio SOAP legado para esta integración. Para el flujo definido se consulta el indicador 318.

## Condiciones regulatorias y de uso

- El Reglamento para las Operaciones Cambiarias de Contado del BCCR regula operaciones cambiarias realizadas como giro normal del negocio con propósito de lucro por intermediación. Distingue a las entidades financieras supervisadas y a los puestos de bolsa/casas de cambio autorizados.
- El reglamento exige autorización expresa del BCCR para que una empresa opere como casa de cambio. La lista publicada por SUGEF explica que las casas de cambio autorizadas son supervisadas en materia cambiaria y prevención de legitimación de capitales.
- Esto **no determina por sí solo** si una calculadora, un anuncio de tasas, un mercado entre personas, la custodia de fondos o una intermediación digital concreta requieren autorización. El flujo y modelo de ingresos importan.
- Antes de lanzar operaciones reales, confirmar por escrito con asesoría legal local y, según el modelo, con BCCR/SUGEF: si existe intermediación cambiaria, quién es la contraparte, quién fija la tasa, si se custodian/trasladan fondos, requisitos AML/KYC, registros, divulgación de precio y autorizaciones.
- Mientras esto no se resuelva, limitar el MVP a una **calculadora informativa**, sin ejecutar/intermediar operaciones ni recibir fondos, y mostrar fuente, indicador, fecha/hora de referencia y cualquier margen/comisión de forma clara.

## Seguridad y manejo de datos

- No poner credenciales/token reales en repositorio, documentación pública, navegador, ejemplos ejecutables o logs.
- Mantener cualquier secreto en configuración privada del servidor/gestor de secretos y restringir su acceso.
- No guardar el token en la URL si la API SDDE permite autenticación por encabezado; redactar encabezados y parámetros sensibles en logs.
- Manejar fallos de autenticación, datos ausentes y datos vencidos sin presentar una tasa antigua como actual. Mostrar la fecha del dato y conservar el último dato válido solo con una indicación clara de antigüedad.

## Fuentes oficiales

1. [BCCR — Guía de uso para los servicios web (API) / suscripción a Indicadores Económicos](https://www.bccr.fi.cr/indicadores-economicos/suscripci%C3%B3n-a-indicadores)
2. [BCCR — Estándar electrónico para usar el nuevo SDDE (2025)](https://gee.bccr.fi.cr/indicadoreseconomicos/Documentos/DocumentosMetodologiasNotasTecnicas/Estandar_API_SDDE.pdf)
3. [BCCR — Web Service de Indicadores Económicos legado](https://gee.bccr.fi.cr/Indicadores/Suscripciones/WS/wsindicadoreseconomicos.asmx)
4. [BCCR — Tipo de cambio de compra y venta](https://sdd.bccr.fi.cr/es/IndicadoresEconomicos/Inicio/Contenedor/6?Cuadro=1)
5. [BCCR — Reglamento para las Operaciones Cambiarias de Contado](https://www.bccr.fi.cr/content/dam/bccr/bccr-espanol/sobre-bccr/gobierno-corporativo/reglamentos/reglamento-operaciones-cambiarias-contado-bccr.pdf)
6. [BCCR — Trámite para autorizar entidades en el mercado cambiario](https://www.bccr.fi.cr/cr/es/transparencia-institucional/informacion-institucional-y-tramites/tramites.html)
7. [SUGEF — Lista de casas de cambio supervisadas](https://www.sugef.fi.cr/entidades_supervisadas/casas%20de%20cambio_supervisadas/)

## Pendientes para cerrar SCRUM-6

- [ ] Verificar el valor y la fecha devueltos frente al cuadro oficial de tipo de cambio del BCCR.
- [ ] Obtener revisión legal del modelo exacto previsto antes de habilitar transacciones/intermediación.
