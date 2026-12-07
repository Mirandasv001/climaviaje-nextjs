import { NextResponse } from "next/server";
import { getWeatherForCity } from "@/lib/weather";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const city = searchParams.get("city");

  if (!city || city.trim().length === 0) {
    return NextResponse.json({ error: "El parámetro 'city' es requerido" }, { status: 400 });
  }

  try {
    const weather = await getWeatherForCity(city.trim());
    if (!weather) {
      return NextResponse.json({ error: "Ciudad no encontrada" }, { status: 404 });
    }
    return NextResponse.json(weather);
  } catch {
    return NextResponse.json({ error: "Error interno del servidor" }, { status: 500 });
  }
}
