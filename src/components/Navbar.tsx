"use client";

import { useState } from "react";
import Link from "next/link";

const links = [
  { href: "/", label: "Inicio" },
  { href: "/explorar", label: "Explorar" },
  { href: "/favoritos", label: "Favoritos" },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);

  return (
    <nav className="sticky top-0 z-40 border-b bg-white/80 backdrop-blur-md dark:bg-slate-950/80">
      <div className="flex items-center justify-between px-4 py-3">
        <Link href="/" className="flex items-center gap-2">
          <span className="rounded bg-indigo-600 px-2 py-1 text-xs font-bold text-white">CV</span>
          <span className="font-bold text-xl tracking-tight">
            Clima<span className="text-indigo-600">Viaje</span>
          </span>
        </Link>
        <div className="hidden md:flex items-center gap-6">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 transition"
            >
              {l.label}
            </Link>
          ))}
        </div>
        <button
          className="md:hidden p-2 text-slate-600 dark:text-slate-300"
          onClick={() => setOpen((o) => !o)}
          aria-label="Abrir menú"
        >
          {open ? "✕" : "☰"}
        </button>
      </div>
      {open && (
        <div className="md:hidden border-t bg-white dark:bg-slate-950">
          <div className="px-4 py-3 space-y-1">
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className="block text-sm font-medium text-slate-600 dark:text-slate-300 py-2 px-2 rounded hover:bg-slate-100 dark:hover:bg-slate-900 transition"
              >
                {l.label}
              </Link>
            ))}
          </div>
        </div>
      )}
    </nav>
  );
}
