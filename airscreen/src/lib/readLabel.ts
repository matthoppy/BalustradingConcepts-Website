import type { Photo } from "./photos";

/** The model number on the label, or null when it can't be read. */
export async function readLabel(photo: Photo): Promise<{ brand: string; model: string } | null> {
  try {
    const res = await fetch("/api/read-label", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ image: photo.url }),
      signal: AbortSignal.timeout(25_000),
    });
    if (!res.ok) return null;
    const found = (await res.json()) as { brand: string; model: string };
    return found.model ? found : null;
  } catch {
    return null;
  }
}
