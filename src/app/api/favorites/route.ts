import { NextResponse } from "next/server";

interface Favorite {
  id: string;
  city: string;
  country: string;
  latitude: number;
  longitude: number;
  addedAt: string;
}

const favorites: Favorite[] = [
  {
    id: "1",
    city: "San Salvador",
    country: "El Salvador",
    latitude: 13.6929,
    longitude: -89.2182,
    addedAt: new Date().toISOString(),
  },
  {
    id: "2",
    city: "Santa Ana",
    country: "El Salvador",
    latitude: 13.8567,
    longitude: -89.5584,
    addedAt: new Date().toISOString(),
  },
  {
    id: "3",
    city: "San Miguel",
    country: "El Salvador",
    latitude: 13.4812,
    longitude: -88.1816,
    addedAt: new Date().toISOString(),
  },
  {
    id: "4",
    city: "Ciudad de México",
    country: "México",
    latitude: 19.4326,
    longitude: -99.1332,
    addedAt: new Date().toISOString(),
  },
  {
    id: "5",
    city: "Bogotá",
    country: "Colombia",
    latitude: 4.711,
    longitude: -74.0721,
    addedAt: new Date().toISOString(),
  },
  {
    id: "6",
    city: "Buenos Aires",
    country: "Argentina",
    latitude: -34.6037,
    longitude: -58.3816,
    addedAt: new Date().toISOString(),
  },
];

interface CreateFavoriteBody {
  city: string;
  country?: string;
  latitude?: number;
  longitude?: number;
}

export async function GET() {
  return NextResponse.json({ favorites });
}

export async function POST(req: Request) {
  try {
    const body: CreateFavoriteBody = await req.json();
    const { city, country = "", latitude, longitude } = body;

    if (!city || typeof city !== "string" || city.trim().length === 0) {
      return NextResponse.json({ error: "El nombre de la ciudad es requerido" }, { status: 400 });
    }

    const trimmedCity = city.trim();
    if (trimmedCity.length > 100) {
      return NextResponse.json({ error: "El nombre de la ciudad es demasiado largo" }, { status: 400 });
    }

    const exists = favorites.some((f) => f.city.toLowerCase() === trimmedCity.toLowerCase());
    if (exists) {
      return NextResponse.json({ error: "La ciudad ya está en favoritos" }, { status: 409 });
    }

    const favorite: Favorite = {
      id: crypto.randomUUID(),
      city: trimmedCity,
      country: country.trim(),
      latitude: typeof latitude === "number" ? latitude : 0,
      longitude: typeof longitude === "number" ? longitude : 0,
      addedAt: new Date().toISOString(),
    };

    favorites.push(favorite);
    return NextResponse.json({ favorite }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Cuerpo de solicitud inválido" }, { status: 400 });
  }
}
