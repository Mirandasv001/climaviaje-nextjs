import { getWeatherForCity } from "@/lib/weather";
import WeatherCard from "@/components/WeatherCard";
import Skeleton from "@/components/Skeleton";

const CITIES = [
  "San Salvador",
  "Santa Ana",
  "San Miguel",
  "Ciudad de México",
  "Bogotá",
  "Buenos Aires",
  "Lima",
  "Santiago de Chile",
];

async function fetchCityWeather(city: string) {
  try {
    return await getWeatherForCity(city);
  } catch {
    return null;
  }
}

export default async function Home() {
  const results = await Promise.all(CITIES.map(fetchCityWeather));
  const weathers = results.filter((w): w is NonNullable<typeof w> => w !== null);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Clima en tus destinos</h1>
          <p className="text-slate-600 dark:text-slate-400">
            Resumen actual del tiempo en ciudades de El Salvador y América Latina.
          </p>
        </div>
        <p className="text-sm text-slate-500 dark:text-slate-500">
          Datos actualizados desde Open-Meteo
        </p>
      </div>

      {weathers.length === 0 ? (
        <div className="flex flex-col items-center justify-center min-h-[60vh] text-center space-y-4">
          <Skeleton className="h-8 w-1/3" />
          <p className="text-slate-500 dark:text-slate-400">No se pudo cargar el clima en este momento.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {weathers.map((w) => (
            <WeatherCard key={w.city} weather={w} />
          ))}
        </div>
      )}
    </div>
  );
}
