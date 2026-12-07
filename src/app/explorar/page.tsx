"use client";

import { useCallback, useEffect, useState } from "react";
import { WeatherData } from "@/lib/weather";

const RECENT_KEY = "climaviaje:recent";
const FAV_KEY = "climaviaje:favorites";

function loadList(key: string): string[] {
  if (typeof window === "undefined") return [];
  try {
    const value = JSON.parse(localStorage.getItem(key) ?? "[]");
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}

function saveList(key: string, value: string[]) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {}
}

function weatherIcon(code: number) {
  const map: Record<number, string> = {
    0: "☀️", 1: "🌤️", 2: "⛅", 3: "☁️", 45: "🌫️", 48: "🌫️",
    51: "🌧️", 53: "🌧️", 55: "🌧️", 56: "🌧️", 57: "🌧️",
    61: "🌧️", 63: "🌧️", 65: "🌧️", 66: "🌧️", 67: "🌧️",
    71: "🌨️", 73: "🌨️", 75: "🌨️", 77: "🌨️",
    80: "🌦️", 81: "🌦️", 82: "🌦️",
    85: "🌨️", 86: "🌨️",
    95: "⛈️", 96: "⛈️", 99: "⛈️",
  };
  return map[code] ?? "🌤️";
}

export default function Explorar() {
  const [query, setQuery] = useState("");
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [recent, setRecent] = useState<string[]>(() => loadList(RECENT_KEY));
  const [favorites, setFavorites] = useState<string[]>(() => loadList(FAV_KEY));

  const addRecent = useCallback((city: string) => {
    setRecent((prev) => {
      const next = [city, ...prev.filter((c) => c !== city)].slice(0, 8);
      saveList(RECENT_KEY, next);
      return next;
    });
  }, []);

  const toggleFavorite = useCallback((city: string) => {
    setFavorites((prev) => {
      const next = prev.includes(city) ? prev.filter((c) => c !== city) : [...prev, city];
      saveList(FAV_KEY, next);
      return next;
    });
  }, []);

  useEffect(() => {
    const trimmed = query.trim();
    if (!trimmed) {
      setTimeout(() => {
        setWeather(null);
        setError(null);
        setLoading(false);
      }, 0);
      return;
    }
    setLoading(true);
    setError(null);
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/weather?city=${encodeURIComponent(trimmed)}`, {
          cache: "no-store",
        });
        if (!res.ok) {
              setError(res.status === 404 ? "Ciudad no encontrada" : "Error al consultar el clima");
              setWeather(null);
        } else {
          const data: WeatherData = await res.json();
              setWeather(data);
          addRecent(data.city);
        }
      } catch {
          setError("Error de red al consultar el clima");
          setWeather(null);
      } finally {
          setLoading(false);
      }
    }, 400);
    return () => clearTimeout(timer);
  }, [query, addRecent]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
  };

  const isFav = (city: string) => favorites.includes(city);

  return (
    <div className="max-w-2xl mx-auto px-4 py-8 space-y-8">
      <div className="flex flex-col lg:flex-row gap-4">
        <div className="flex-1">
          <h1 className="text-2xl font-bold mb-2">Explorar ciudades</h1>
          <p className="text-slate-600 dark:text-slate-400 mb-4">
            Busca el clima de cualquier ciudad del mundo.
          </p>
          <form onSubmit={handleSubmit} className="flex gap-2">
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Ej: San Salvador"
              className="flex-1 px-4 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-indigo-500 outline-none"
            />
            <button
              disabled={loading}
              className="px-5 py-2.5 rounded-lg bg-indigo-600 text-white disabled:opacity-50 hover:bg-indigo-700 transition font-medium"
            >
              {loading ? "Buscando…" : "Buscar"}
            </button>
          </form>
        </div>
      </div>

      {loading && <p className="text-slate-500 dark:text-slate-400">Consultando Open-Meteo…</p>}
      {error && (
        <div className="rounded-lg border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-900/20 p-4 text-red-700 dark:text-red-300">
          {error}
        </div>
      )}

      {weather && (
        <section className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-6">
          <div className="flex flex-col md:flex-row gap-6 items-start">
            <div className="flex items-baseline gap-2">
              <span className="text-5xl font-bold">{weather.current.temperature}°</span>
              <span className="text-lg text-slate-500 dark:text-slate-400">
                {weather.current.humidity}% humedad · {weather.current.wind} km/h viento
              </span>
            </div>
            <div className="flex gap-2 items-center">
              <button
                onClick={() => toggleFavorite(weather.city)}
                className={`p-2 rounded-lg transition ${isFav(weather.city)
                  ? "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400"
                  : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700"}`}
                aria-label={isFav(weather.city) ? "Eliminar de favoritos" : "Agregar a favoritos"}
              >
                {isFav(weather.city) ? "★" : "☆"}
              </button>
              <a
                href={`/destino/${encodeURIComponent(weather.city)}`}
                className="px-4 py-2 rounded bg-indigo-600 text-white text-sm hover:bg-indigo-700 transition"
              >
                Ver pronóstico de 5 días
              </a>
            </div>
          </div>
          <div className="mt-6 grid grid-cols-5 gap-2">
            {weather.forecast.map((day) => (
              <div key={day.date} className="flex flex-col items-center gap-1 text-sm">
                <span className="text-slate-500 dark:text-slate-400">
                  {new Date(day.date).toLocaleDateString("es-ES", { weekday: "short" })}
                </span>
                <span className="text-lg">{weatherIcon(day.weatherCode)}</span>
                <span>{day.max}° / {day.min}°</span>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-6">
        <h2 className="font-bold mb-4">Búsquedas recientes</h2>
        {recent.length === 0 ? (
          <p className="text-slate-500 dark:text-slate-400">Aún no hay búsquedas recientes.</p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {recent.map((city) => (
              <button
                key={city}
                onClick={() => setQuery(city)}
                className="px-3 py-1.5 rounded-full border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm text-slate-700 dark:text-slate-300 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 hover:text-indigo-600 dark:hover:text-indigo-400 transition"
              >
                {city}
              </button>
            ))}
          </div>
        )}
      </section>

      <section className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-6">
        <h2 className="font-bold mb-4">Favoritos</h2>
        {favorites.length === 0 ? (
          <p className="text-slate-500 dark:text-slate-400">No tienes ciudades guardadas.</p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {favorites.map((city) => (
              <button
                key={city}
                onClick={() => setQuery(city)}
                className="px-3 py-1.5 rounded-full border border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-amber-900/20 text-sm text-amber-800 dark:text-amber-300 hover:bg-amber-100 dark:hover:bg-amber-900/40 transition"
              >
                {city}
              </button>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

