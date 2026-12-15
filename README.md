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

## Verificación

```bash
npm run lint
npm run build
npm run preview
```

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
