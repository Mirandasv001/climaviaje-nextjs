# ClimaViaje

Pronóstico del tiempo y recomendaciones de viaje para tus destinos favoritos de El Salvador y América Latina.

Aplicación web construida con **Next.js 16**, **TypeScript**, **Tailwind CSS** y **App Router**, que consume la API abierta de [Open-Meteo](https://open-meteo.com) (sin clave de API).

## Características

- Resumen del clima actual en ciudades de El Salvador y América Latina (página principal, renderizado en servidor).
- Buscador de ciudades en tiempo real con debounce (`/explorar`).
- Pronóstico de 5 días y recomendaciones de viaje por destino (`/destino/[city]`).
- Gestión de ciudades favoritas con `localStorage` y comparativa de temperaturas (`/favoritos`).
- Skeleton de carga (`loading.tsx`) y pantallas de error con reintento (`error.tsx`).
- Diseño responsivo (móvil y escritorio) con barra de navegación y pie de página.
- Route Handlers como proxy hacia Open-Meteo (`/api/weather`, `/api/favorites`).

## Requisitos

- Node.js 18 o superior (se probó con Node 26).
- npm (incluido con Node).

## Configuración de entorno

Copia `.env.example` a `.env.local` y ajusta los valores si es necesario:

```bash
cp .env.example .env.local
```

Contenido de `.env.example`:

```
NEXT_PUBLIC_APP_NAME=ClimaViaje
WEATHER_API_BASE_URL=https://api.open-meteo.com/v1
GEOCODING_API_BASE_URL=https://geocoding-api.open-meteo.com/v1
```

`.env.local` se ignora en Git (`.env*.local`); `.env.example` se conserva en el repositorio.

## Instalación y ejecución

Instalar dependencias:

```bash
npm install
```

Ejecutar en modo de desarrollo:

```bash
npm run dev
```

La aplicación estará disponible en `http://localhost:3000`.

Compilar para producción:

```bash
npm run build
```

Ejecutar lint:

```bash
npm run lint
```

## Despliegue en producción

Se recomienda desplegar en [Vercel](https://vercel.com).

Enlace de producción (pendiente de despliegue): [https://climaviaje.vercel.app](https://climaviaje.vercel.app)

## Estructura del proyecto

```
src/
  app/
    page.tsx                 # Inicio (Server Component)
    layout.tsx               # Layout raíz con Navbar y Footer
    loading.tsx / error.tsx  # Carga y error globales
    explorar/                # Buscador en tiempo real (Client Component)
    favoritos/               # Gestión de favoritos (Client Component)
    destino/[city]/          # Detalle de destino (Server Component)
    api/
      weather/route.ts       # Pronóstico del clima
      favorites/route.ts     # Destinos recomendados
  components/
    Navbar.tsx, Footer.tsx, WeatherCard.tsx, Skeleton.tsx
  lib/weather.ts             # Cliente tipado de Open-Meteo
```

## Licencia

Privado — uso educativo y de demostración.
