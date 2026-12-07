"use client";

import { useRouter } from "next/navigation";

export default function Error() {
  const router = useRouter();
  return (
    <div className="flex flex-col items-center justify-center min-h-[70vh] text-center space-y-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-8">
      <h2 className="text-xl font-bold">Destino no encontrado</h2>
      <p className="text-slate-500 dark:text-slate-400">
        No se pudo cargar el pronóstico de esa ciudad.
      </p>
      <button
        onClick={() => router.back()}
        className="px-4 py-2 rounded bg-indigo-600 text-white hover:bg-indigo-700 transition"
      >
        Volver
      </button>
    </div>
  );
}
