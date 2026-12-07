"use client";

import { useCallback, useEffect, useState } from "react";
import { WeatherData } from "@/lib/weather";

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

export default function Favoritos() {
  const [favorites, setFavorites] = useState<string[]>(() => loadList(FAV_KEY));
  const [weathers, setWeathers] = useState<WeatherData[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const removeFavorite = useCallback((city: string) => {
    setFavorites((prev) => {
      const next = prev.filter((c) => c !== city);
      saveList(FAV_KEY, next);
      return next;
    });
  }, []);

  useEffect(() => {
    if (favorites.length === 0) {
      setTimeout(() => {
        setWeathers([]);
        setError(null);
      }, 0);
      return;
    }
    setLoading(true);
    setError(null);
    Promise.allSettled(
      favorites.map((city) =>
        fetch(`/api/weather?city=${encodeURIComponent(city)}`, {
          cache: "no-store",
        }).then((res) => {
          if (!res.ok) throw new Error(res.status === 404 ? "no-encontrada" : "error");
          return res.json() as Promise<WeatherData>;
        })
      )
    ).then((results) => {
      const data = results
        .filter((r): r is PromiseFulfilledResult<WeatherData> => r.status === "fulfilled")
        .map((r) => r.value);
      setWeathers(data);
      setLoading(false);
    }).catch(() => {
      setError("No se pudieron cargar todos los pronósticos.");
      setLoading(false);
    });
  }, [favorites]);

  const handleRemove = (city: string) => {
    removeFavorite(city);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-8">
      <div className="flex flex-col md:flex-row justify-between items-end gap-4">
        <div>
          <h1 className="text-2xl font-bold mb-1">Favoritos</h1>
          <p className="text-slate-600 dark:text-slate-400">
            Comparativa de temperaturas de tus ciudades guardadas.
          </p>
        </div>
        {favorites.length > 0 && (
          <button
            onClick={() => setFavorites([])}
            className="px-4 py-2 rounded bg-red-600 text-white hover:bg-red-700 transition text-sm"
          >
            Vaciar todo
          </button>
        )}
      </div>

      {loading && <p className="text-slate-500 dark:text-slate-400">Cargando pronósticos…</p>}
      {error && (
        <div className="rounded-lg border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-900/20 p-4 text-red-700 dark:text-red-300">
          {error}
        </div>
      )}

      {favorites.length === 0 ? (
        <div className="flex flex-col items-center justify-center min-h-[60vh] text-center space-y-4 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/30 p-8">
          <span className="text-4xl">☆</span>
          <h3 className="font-bold">No tienes ciudades guardadas</h3>
          <p className="text-slate-500 dark:text-slate-400 max-w-sm">
            Busca una ciudad en Explorar y agrégala a favoritos con ★.
          </p>
        </div>
      ) : (
        <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 overflow-hidden">
          <table className="w-full text-left border-b border-slate-200 dark:border-slate-700">
            <thead>
              <tr className="bg-slate-100 dark:bg-slate-800/50">
                <th className="px-6 py-4 text-sm font-semibold text-slate-600 dark:text-slate-400">Ciudad</th>
                <th className="px-6 py-4 text-sm font-semibold text-slate-600 dark:text-slate-400">Ahora</th>
                <th className="px-6 py-4 text-sm font-semibold text-slate-600 dark:text-slate-400">Máx / Mín</th>
                <th className="px-6 py-4 text-sm font-semibold text-slate-600 dark:text-slate-400">Humedad</th>
                <th className="px-6 py-4 text-sm font-semibold text-slate-600 dark:text-slate-400">Viento</th>
                <th className="px-6 py-4 text-sm font-semibold text-slate-600 dark:text-slate-400 text-center">Acción</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
              {weathers.map((w) => (
                <tr key={w.city} className="hover:bg-slate-50 dark:hover:bg-slate-800/30 transition">
                  <td className="px-6 py-4">
                    <div className="font-medium">{w.city}</div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">{w.country}</div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-lg font-bold">{w.current.temperature}°</span>
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-600 dark:text-slate-400">
                    {w.forecast[0]?.max}° / {w.forecast[0]?.min}°
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-600 dark:text-slate-400">
                    {w.current.humidity}%
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-600 dark:text-slate-400">
                    {w.current.wind} km/h
                  </td>
                  <td className="px-6 py-4 text-center">
                    <button
                      onClick={() => handleRemove(w.city)}
                      className="px-3 py-1.5 rounded text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition"
                    >
                      Eliminar
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="border-t border-slate-200 dark:border-slate-700 p-4 flex items-center gap-4 text-sm text-slate-500 dark:text-slate-400">
            <span className="font-medium">{weathers.length} de {favorites.length}</span>
            <span>ciudades con datos cargados</span>
          </div>
        </div>
      )}
    </div>
  );
}

