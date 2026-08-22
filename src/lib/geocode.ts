const NOMINATIM = "https://nominatim.openstreetmap.org/search";

async function nominatimSearch(q: string): Promise<{ lat: number; lng: number } | null> {
  const controller = new AbortController();
  const t = setTimeout(() => controller.abort(), 8000);
  try {
    const resp = await fetch(
      `${NOMINATIM}?format=json&limit=1&countrycodes=pk&q=${encodeURIComponent(q)}`,
      {
        signal: controller.signal,
        headers: { "User-Agent": "PropCarers/1.0 (property app)" },
      }
    );
    if (!resp.ok) return null;
    const data = (await resp.json()) as Array<{ lat: string; lon: string }>;
    if (!data.length) return null;
    const lat = parseFloat(data[0].lat);
    const lng = parseFloat(data[0].lon);
    if (Number.isNaN(lat) || Number.isNaN(lng)) return null;
    return { lat, lng };
  } catch {
    return null;
  } finally {
    clearTimeout(t);
  }
}

function fallbackQueries(input: string): string[] {
  const base = input.trim();
  if (!base) return [];
  const words = base.split(/\s+/).filter(Boolean);
  const lastTwo = words.slice(-2).join(" ");
  const lastThree = words.slice(-3).join(" ");
  const out = new Set<string>([base, `${base}, Pakistan`]);
  if (lastThree && lastThree !== base) out.add(`${lastThree}, Pakistan`);
  if (lastTwo && lastTwo !== base && lastTwo !== lastThree) out.add(`${lastTwo}, Pakistan`);
  return Array.from(out);
}

export async function geocodeAddress(
  address: string
): Promise<{ lat: number; lng: number } | null> {
  for (const q of fallbackQueries(address)) {
    const res = await nominatimSearch(q);
    if (res) return res;
  }
  return null;
}
