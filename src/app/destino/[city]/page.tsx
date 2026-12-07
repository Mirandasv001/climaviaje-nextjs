import { getWeatherForCity } from "@/lib/weather";
import Link from "next/link";
import { notFound } from "next/navigation";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ city: string }>;
}) {
  const { city } = await params;
  const decoded = decodeURIComponent(city);
  const weather = await getWeatherForCity(decoded).catch(() => null);
  return {
    title: weather ? `Clima en ${weather.city} - ClimaViaje` : "Destino - ClimaViaje",
    description: weather
      ? `Pronóstico de 5 días para ${weather.city}, ${weather.country}.`
      : undefined,
  };
}

function travelAdvice(temperature: number, precipitation: number) {
  const clothes =
    temperature < 10
      ? "Ropa de abrigo, bufanda y calzado cerrado."
      : temperature < 20
        ? "Chaqueta ligera o suéter."
        : temperature < 28
          ? "Ropa ligera y cómoda."
          : "Ropa de verano, gafas de sol y protector solar.";
  const rain = precipitation > 0 ? " Lleva paraguas o impermeable." : "";
  return `${clothes}${rain}`;
}

export default async function Destino({
  params,
}: {
  params: Promise<{ city: string }>;
}) {
  const { city } = await params;
  const decoded = decodeURIComponent(city);
  const weather = await getWeatherForCity(decoded);
  if (!weather) notFound();

  const { current, forecast } = weather;
  const today = forecast[0];
  const advice = travelAdvice(current.temperature, today?.precipitation ?? 0);

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-8">
      <nav className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
        <Link href="/" className="hover:text-indigo-600 dark:hover:text-indigo-400">Inicio</Link>
        <span className="text-slate-300">/</span>
        <span className="font-medium">{weather.city}</span>
      </nav>

      <h1 className="text-3xl font-bold tracking-tight">
        Clima en {weather.city}, {weather.country}
      </h1>

      <div className="grid gap-6 md:grid-cols-12">
        <div className="md:col-span-4">
          <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-6">
            <h2 className="font-bold mb-2">Ahora</h2>
            <div className="flex items-baseline gap-2">
              <span className="text-5xl font-bold">{current.temperature}°</span>
              <span className="text-lg text-slate-500 dark:text-slate-400">
                {current.humidity}% humedad
              </span>
            </div>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
              Viento: {current.wind} km/h
            </p>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Actualizado: {new Date(current.time).toLocaleString("es-ES")}
            </p>
          </div>
        </div>

        <div className="md:col-span-8">
          <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-6">
            <h2 className="font-bold mb-4">Pronóstico de 5 días</h2>
            <div className="grid grid-cols-5 gap-4">
              {forecast.map((day) => (
                <div key={day.date} className="flex flex-col items-center gap-2 p-3 rounded-lg bg-slate-50 dark:bg-slate-800/50">
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    {new Date(day.date).toLocaleDateString("es-ES", { weekday: "short" })}
                  </span>
                  <span className="text-lg">{/* icon */}</span>
                  <div className="flex items-baseline gap-1">
                    <span className="font-bold">{day.max}°</span>
                    <span className="text-xs text-slate-400">{day.min}°</span>
                  </div>
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    {day.precipitation.toFixed(1)} mm
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-6">
        <h2 className="font-bold mb-3">Recomendación de viaje</h2>
        <p className="text-slate-700 dark:text-slate-300">{advice}</p>
      </div>
    </div>
  );
}
