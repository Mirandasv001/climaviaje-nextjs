import { WeatherData } from "@/lib/weather";
import Link from "next/link";

interface WeatherCardProps {
  weather: WeatherData;
}

const WEATHER_ICONS: Record<number, string> = {
  0: "☀️", 1: "🌤️", 2: "⛅", 3: "☁️", 45: "🌫️", 48: "🌫️",
  51: "🌧️", 53: "🌧️", 55: "🌧️", 56: "🌧️", 57: "🌧️",
  61: "🌧️", 63: "🌧️", 65: "🌧️", 66: "🌧️", 67: "🌧️",
  71: "🌨️", 73: "🌨️", 75: "🌨️", 77: "🌨️",
  80: "🌦️", 81: "🌦️", 82: "🌦️",
  85: "🌨️", 86: "🌨️",
  95: "⛈️", 96: "⛈️", 99: "⛈️",
};

function iconFor(code: number) {
  return WEATHER_ICONS[code] ?? "🌤️";
}

export default function WeatherCard({ weather }: WeatherCardProps) {
  const { current, forecast } = weather;
  const today = forecast[0];
  return (
    <Link
      href={`/destino/${encodeURIComponent(weather.city)}`}
      className="group rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-5 hover:shadow-lg hover:border-indigo-300 dark:hover:border-indigo-800 transition"
    >
      <div className="flex items-start justify-between mb-3">
        <div>
          <h3 className="font-bold text-lg">{weather.city}</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">{weather.country}</p>
        </div>
        <span className="text-2xl">{iconFor(today?.weatherCode ?? 0)}</span>
      </div>
      <div className="flex items-baseline gap-2 mb-3">
        <span className="text-4xl font-bold">{current.temperature}°</span>
        <span className="text-lg text-slate-500 dark:text-slate-400">
          {current.humidity}% humedad · {current.wind} km/h viento
        </span>
      </div>
      <div className="grid grid-cols-3 gap-2 text-xs text-slate-600 dark:text-slate-400">
        {forecast.slice(0, 3).map((day) => (
          <div key={day.date} className="flex flex-col items-center gap-1">
            <span>{new Date(day.date).toLocaleDateString("es-ES", { weekday: "short" })}</span>
            <span>{iconFor(day.weatherCode)}</span>
            <span>{day.max}° / {day.min}°</span>
          </div>
        ))}
      </div>
    </Link>
  );
}
