const GEOCODING_BASE = process.env.GEOCODING_API_BASE_URL;
const WEATHER_BASE = process.env.WEATHER_API_BASE_URL;

export interface GeocodeResult {
  latitude: number;
  longitude: number;
  name: string;
  country: string;
}

export interface WeatherCurrent {
  temperature: number;
  humidity: number;
  wind: number;
  time: string;
}

export interface ForecastDay {
  date: string;
  max: number;
  min: number;
  precipitation: number;
  weatherCode: number;
}

export interface WeatherData {
  city: string;
  country: string;
  latitude: number;
  longitude: number;
  current: WeatherCurrent;
  forecast: ForecastDay[];
}

interface OpenMeteoCurrent {
  temperature_2d: number;
  relative_humidity_2d: number;
  wind_speed_10m: number;
  time: string;
}

interface OpenMeteoDaily {
  time: string[];
  temperature_2d_max: number[];
  temperature_2d_min: number[];
  precipitation_sum: number[];
  weather_code: number[];
}

interface OpenMeteoForecast {
  current: OpenMeteoCurrent;
  daily: OpenMeteoDaily;
}

async function fetchJson<T>(url: string): Promise<T> {
  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return (await res.json()) as T;
}

export async function geocodeCity(city: string): Promise<GeocodeResult | null> {
  if (!GEOCODING_BASE) throw new Error("Falta la variable GEOCODING_API_BASE_URL");
  const url = new URL(GEOCODING_BASE);
  url.pathname = "/v1/search";
  url.search = new URLSearchParams({ name: city, count: "1", language: "es", format: "json" }).toString();
  const data: { results?: GeocodeResult[] } = await fetchJson(url.toString());
  const results = data.results ?? [];
  return results.length > 0 ? results[0] : null;
}

export async function fetchWeatherByCoords(
  latitude: number,
  longitude: number,
): Promise<Pick<WeatherData, "current" | "forecast">> {
  if (!WEATHER_BASE) throw new Error("Falta la variable WEATHER_API_BASE_URL");
  const url = new URL(WEATHER_BASE);
  url.pathname = "/v1/forecast";
  url.search = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    current: "temperature_2d,relative_humidity_2d,wind_speed_10m",
    daily: "weather_code,temperature_2d_max,temperature_2d_min,precipitation_sum",
    timezone: "auto",
  }).toString();
  const data: OpenMeteoForecast = await fetchJson(url.toString());
  const { current, daily } = data;
  const forecast: ForecastDay[] = daily.time.map((date: string, index: number) => ({
    date,
    max: daily.temperature_2d_max[index],
    min: daily.temperature_2d_min[index],
    precipitation: daily.precipitation_sum[index],
    weatherCode: daily.weather_code[index],
  }));
  return {
    current: {
      temperature: current.temperature_2d,
      humidity: current.relative_humidity_2d,
      wind: current.wind_speed_10m,
      time: current.time,
    },
    forecast,
  };
}

export async function getWeatherForCity(city: string): Promise<WeatherData | null> {
  const geo = await geocodeCity(city);
  if (!geo) return null;
  const { current, forecast } = await fetchWeatherByCoords(geo.latitude, geo.longitude);
  return { city: geo.name, country: geo.country, latitude: geo.latitude, longitude: geo.longitude, current, forecast };
}
