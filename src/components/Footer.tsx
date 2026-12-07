"use client";

import { useEffect, useState } from "react";

export default function Footer() {
  const [year, setYear] = useState<number | null>(null);
  useEffect(() => {
    setYear(new Date().getFullYear());
  }, []);

  return (
    <footer className="mt-auto border-t bg-slate-50 dark:bg-slate-950">
      <div className="px-4 py-6 flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-slate-500 dark:text-slate-400">
        <span>ClimaViaje — Pronóstico del clima y recomendaciones de viaje.</span>
        <span>
          Datos por{" "}
          <a
            href="https://open-meteo.com"
            target="_blank"
            rel="noopener noreferrer"
            className="text-indigo-600 dark:text-indigo-400 hover:underline"
          >
            Open-Meteo
          </a>
          .
        </span>
        <span>
          {year === null ? "" : `${year} `}ClimaViaje
        </span>
      </div>
    </footer>
  );
}
