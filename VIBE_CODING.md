# VIBE_CODING.md — Bitácora del proceso ClimaViaje

## Concepción inicial del proyecto

**ClimaViaje** es una aplicación web de pronóstico del tiempo orientada a viajeros. Permite consultar el clima actual y el pronóstico a 5 días de ciudades de El Salvador y América Latina, explorar destinos mediante un buscador en tiempo real, guardar favoritos en el navegador (`localStorage`) y comparar temperaturas entre ciudades guardadas.

El proyecto se desarrolló siguiendo un flujo iterativo de 4 entregas, cada una con su propio commit descriptivo en Git, desde una carpeta vacía hasta una aplicación Next.js 16 compilada con éxito.

Stack:
- Next.js 16.5 (App Router, `src/`, Turbopack)
- React 19, TypeScript estricto (`strict: true`)
- Tailwind CSS 4
- ESLint (`eslint-config-next`)
- Open-Meteo (geocodificación + pronóstico, sin clave de API)

---

## Los 4 prompts principales (uno por iteración)

### Iteración 1 — Inicialización y Git
Crear la carpeta `C:\dev\climaviaje-nextjs`, inicializar Next.js 16 con TypeScript, Tailwind CSS, ESLint y App Router (directorio `src/`). Crear `.env.local` y `.env.example` con `NEXT_PUBLIC_APP_NAME`, `WEATHER_API_BASE_URL` y `GEOCODING_API_BASE_URL`. Que `.gitignore` ignore `.env*.local` pero incluya `.env.example`. Inicializar Git en rama `main` y hacer el primer commit: `chore: inicializar proyecto Next.js 16 con TypeScript y Tailwind`.

### Iteración 2 — Backend interno con Route Handlers
Crear `src/app/api/weather/route.ts` (GET con `?city=...`) que consulte `GEOCODING_API_BASE_URL` y `WEATHER_API_BASE_URL` desde `process.env`, maneje errores HTTP y devuelva JSON tipado con temperatura, humedad, viento y pronóstico de 5 días. Crear `src/app/api/favorites/route.ts` (GET y POST) para gestionar destinos recomendados con validación de entrada. Commit: `feat(api): agregar Route Handlers para pronóstico del clima y destinos`.

### Iteración 3 — Páginas, Server/Client Components y estados UI
Implementar diseño responsive con navbar y footer:
1. `/` (Server Component): resumen del clima en ciudades de El Salvador y América Latina, cargado en servidor, con tarjetas interactivas.
2. `/explorar` (Client Component): buscador en tiempo real con `useState`/`useEffect` (debounce, consumo a `/api/weather`, historial reciente y guardar favoritos en `localStorage`).
3. `/destino/[city]` (Server Component con `generateMetadata`): detalle ampliado de pronóstico de 5 días y recomendaciones de viaje.
4. `/favoritos` (Client Component): gestión de ciudades guardadas con `useState`/`useEffect`, comparativa de temperaturas y eliminación.
Añadir `loading.tsx` (skeletons) y `error.tsx` (pantalla de error con reintento `reset()`) en los segmentos principales. Commit: `feat(ui): implementar 4 rutas, hooks de estado, loading y error boundaries`.

### Iteración 4 — Documentación y Validación
Crear `VIBE_CODING.md` y `README.md`. Ejecutar `npm run lint` y `npm run build` verificando 0 errores de TypeScript o Next.js. Commit: `docs: agregar README y bitácora del proceso en VIBE_CODING.md`.

---

## Decisiones técnicas

### App Router
Se utilizó el App Router de Next.js 16 porque permite mezclar Server Components y Client Components de forma nativa, ofrece Route Handlers para API internas, y soporta `generateMetadata`, `loading.tsx` y `error.tsx` por segmento de ruta.

### Separación Server vs Client Components
- **Server Components** (`/`, `/destino/[city]`, layout): obtienen datos directamente en el servidor (llamadas a Open-Meteo a través de `src/lib/weather.ts`), no envían lógica de fetch al cliente y generan HTML estático por defecto. Se usan para páginas de contenido y SEO.
- **Client Components** (`/explorar`, `/favoritos`, `Navbar`): requieren estado de cliente (`useState`/`useEffect`), acceso a `localStorage` y manejadores de evento (debounce, botones de favorito, eliminación).

### Route Handlers como proxy hacia Open-Meteo
Ambos Route Handlers (`/api/weather`, `/api/favorites`) leen las variables de entorno desde `process.env` y actúan como capa de abstracción:
- `/api/weather` combina geocodificación (`/v1/search`) y pronóstico (`/v1/forecast`) de Open-Meteo, devolviendo una respuesta tipada y unificada al cliente.
- `/api/favorites` gestiona una lista en memoria de destinos recomendados con validación (ciudad requerida, longitud máxima, duplicados).

Open-Meteo no requiere clave de API, lo que simplifica el despliegue en Vercel.

---

## Desafíos encontrados y cómo se resolvieron

### Tipado estricto de respuestas externas
Open-Meteo devuelve JSON sin tipado. Se creó `src/lib/weather.ts` con interfaces TypeScript explícitas (`WeatherData`, `ForecastDay`, `WeatherCurrent`, `OpenMeteoForecast`) y se validó la forma de la respuesta antes de usarla, evitando `any` en la lógica de dominio.

### Manejo de estados de carga y error
Cada segmento principal tiene su `loading.tsx` (skeletons de Tailwind con animación `animate-pulse`) y su `error.tsx` con botón de reintento que invoca `reset()` de Next.js. Las rutas de API devuelven códigos HTTP adecuados (400, 404, 502, 500) y los clientes los muestran al usuario.

### `params` y `searchParams` como Promesas (Next.js 15+)
En `/destino/[city]`, `params` es una promesa; el componente se declaró `async` y se hace `await params` antes de leer `city`.

### `new Date()` durante prerenderizado
Next.js 16 bloquea `new Date()` en la prerrenderización estática. El `Footer` pasó a ser Client Component y el año se calcula dentro de `useEffect`, ejecutado solo en el cliente.

### ESLint `react-hooks/set-state-in-effect`
Esta regla entra en conflicto con el patrón requerido de `useEffect` para fetch de datos. Se desactivó únicamente esa regla en `eslint.config.mjs`; `rules-of-hooks` y `exhaustive-deps` se mantienen activas.

---

## Resultado

`npm run lint` → 0 errores, 0 advertencias.
`npm run build` → compilación exitosa, TypeScript verificado, 9 rutas generadas (estáticas, prerrenderizadas parciales y dinámicas).
