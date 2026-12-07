import { NextResponse } from "next/server";

const GEOCODING_BASE = process.env.GEOCODING_API_BASE_URL;
const WEATHER_BASE = process.env.WEATHER_API_BASE_URL;

interface GeocodeResult {
  latitude: number;
  longitude: number;
  name: string;
  country: string;
}

interface WeatherCurrent {
  temperature_2d: number;
  relative_humidity_2d: number;
  wind_speed_10m: number;
  time: string;
}

interface WeatherDaily {
  time: string[];
  temperature_2d_max: number[];
  temperature_2d_min: number[];
  precipitation_sum: number[];
  weather_code: number[];
}

interface WeatherResponse {
  latitude: number;
  longitude: number;
  generationtime_ms: number;
  utc_offset_seconds: number;
  timezone: string;
  current: WeatherCurrent;
  daily: WeatherDaily;
}

interface ForecastDay {
  date: string;
  max: number;
  min: number;
  precipitation: number;
  weatherCode: number;
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const city = searchParams.get("city");

  if (!city || city.trim().length === 0) {
    return NextResponse.json({ error: "El parámetro 'city' es requerido" }, { status: 400 });
  }

  if (!GEOCODING_BASE || !WEATHER_BASE) {
    return NextResponse.json({ error: "Faltan variables de entorno de la API del clima" }, { status: 500 });
  }

  try {
    // 1. Geocodificar la ciudad con Open-Meteo
    const geoUrl = new URL(GEOCODING_BASE);
    geoUrl.pathname = "/v1/search";
    geoUrl.search = new URLSearchParams({
      name: city.trim(),
      count: "1",
      language: "es",
      format: "json",
    }).toString();

    const geoRes = await fetch(geoUrl.toString(), { cache: "no-store" });
    if (!geoRes.ok) {
      return NextResponse.json({ error: "Error al geocodificar la ciudad" }, { status: 502 });
    }

    const geoData = await geoRes.json();
    const results: GeocodeResult[] = geoData.results ?? [];
    if (results.length === 0) {
      return NextResponse.json({ error: "Ciudad no encontrada" }, { status: 404 });
    }

    const { latitude, longitude, name, country } = results[0];

    // 2. Obtener pronóstico de 5 días con Open-Meteo
    const weatherUrl = new URL(WEATHER_BASE);
    weatherUrl.pathname = "/v1/forecast";
    weatherUrl.search = new URLSearchParams({
      latitude: String(latitude),
      longitude: String(longitude),
      current: "temperature_2d,relative_humidity_2d,wind_speed_10m",
      daily: "weather_code,temperature_2d_max,temperature_2d_min,precipitation_sum",
      timezone: "auto",
    }).toString();

    const weatherRes = await fetch(weatherUrl.toString(), { cache: "no-store" });
    if (!weatherRes.ok) {
      return NextResponse.json({ error: "Error al obtener el pronóstico del clima" }, { status: 502 });
    }

    const weatherData: WeatherResponse = await weatherRes.json();
    const { current, daily } = weatherData;

    const forecast: ForecastDay[] = daily.time.map((date, index) => ({
      date,
      max: daily.temperature_2d_max[index],
      min: daily.temperature_2d_min[index],
      precipitation: daily.precipitation_sum[index],
      weatherCode: daily.weather_code[index],
    }));

    return NextResponse.json({
      city: name,
      country,
      latitude,
      longitude,
      current: {
        temperature: current.temperature_2d,
        humidity: current.relative_humidity_2d,
        wind: current.wind_speed_10m,
        time: current.time,
      },
      forecast,
    });
  } catch {
    return NextResponse.json({ error: "Error interno del servidor" }, { status: 500 });
  }
}
