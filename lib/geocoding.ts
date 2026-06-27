import { DEFAULT_COUNTRY } from "@/lib/platform-config";

/** Approximate city centres for Pakistan — instant fallback, no API needed */
const CITY_COORDINATES: Record<string, { lat: number; lng: number }> = {
  karachi: { lat: 24.8607, lng: 67.0011 },
  lahore: { lat: 31.5497, lng: 74.3436 },
  islamabad: { lat: 33.6844, lng: 73.0479 },
  rawalpindi: { lat: 33.5651, lng: 73.0169 },
  faisalabad: { lat: 31.4504, lng: 73.135 },
  multan: { lat: 30.1575, lng: 71.5249 },
  peshawar: { lat: 34.0151, lng: 71.5249 },
  quetta: { lat: 30.1798, lng: 66.975 },
  sialkot: { lat: 32.4945, lng: 74.5229 },
  gujranwala: { lat: 32.1877, lng: 74.1945 },
  hyderabad: { lat: 25.396, lng: 68.3578 },
  abbottabad: { lat: 34.1688, lng: 73.2215 },
};

export const DEFAULT_MAP_CENTER = { lat: 30.3753, lng: 69.3451 };
export const DEFAULT_MAP_ZOOM = 6;

const NOMINATIM_USER_AGENT = "YourReliefPhysio/1.0 (physiotherapy platform)";

export function lookupCityCoordinates(city: string, country?: string | null) {
  const normalizedCity = city.trim().toLowerCase();
  if (!normalizedCity) return null;

  const coords = CITY_COORDINATES[normalizedCity];
  if (!coords) return null;

  const normalizedCountry = (country ?? DEFAULT_COUNTRY).trim().toLowerCase();
  if (normalizedCountry && normalizedCountry !== "pakistan" && normalizedCountry !== "pk") {
    return null;
  }

  return coords;
}

/** Free geocoding via OpenStreetMap Nominatim (no API key, no billing) */
async function geocodeWithNominatim(query: string): Promise<{ lat: number; lng: number } | null> {
  try {
    const params = new URLSearchParams({
      q: query,
      format: "json",
      limit: "1",
      countrycodes: "pk",
    });

    const res = await fetch(`https://nominatim.openstreetmap.org/search?${params.toString()}`, {
      headers: { "User-Agent": NOMINATIM_USER_AGENT },
      next: { revalidate: 86400 },
    });

    if (!res.ok) return null;

    const data = (await res.json()) as { lat: string; lon: string }[];
    if (!data[0]) return null;

    return { lat: parseFloat(data[0].lat), lng: parseFloat(data[0].lon) };
  } catch (error) {
    console.error("Nominatim geocoding failed:", error);
    return null;
  }
}

export async function geocodeAddress(input: {
  address?: string | null;
  city?: string | null;
  country?: string | null;
}): Promise<{ lat: number; lng: number } | null> {
  const city = input.city?.trim() ?? "";
  const country = input.country?.trim() || DEFAULT_COUNTRY;
  const address = input.address?.trim() ?? "";

  const fullQuery = [address, city, country].filter(Boolean).join(", ");
  if (!fullQuery) return null;

  // Prefer Nominatim when we have a street-level address
  if (address) {
    const precise = await geocodeWithNominatim(fullQuery);
    if (precise) return precise;
  }

  if (city) {
    const cityFromLookup = lookupCityCoordinates(city, country);
    if (cityFromLookup) return cityFromLookup;

    const cityFromNominatim = await geocodeWithNominatim(`${city}, ${country}`);
    if (cityFromNominatim) return cityFromNominatim;
  }

  return null;
}

export async function resolveDoctorCoordinates(profile: {
  latitude?: number | null;
  longitude?: number | null;
  address?: string | null;
  city?: string | null;
  country?: string | null;
}): Promise<{ lat: number; lng: number } | null> {
  if (profile.latitude != null && profile.longitude != null) {
    return { lat: profile.latitude, lng: profile.longitude };
  }

  // Fast path: city lookup only (no external API on every page load)
  if (profile.city && !profile.address?.trim()) {
    const cityCoords = lookupCityCoordinates(profile.city, profile.country);
    if (cityCoords) return cityCoords;
  }

  return geocodeAddress({
    address: profile.address,
    city: profile.city,
    country: profile.country,
  });
}
