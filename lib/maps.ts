export function extractMapEmbedSrc(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return "";

  const iframeMatch = trimmed.match(/<iframe[^>]*\ssrc=["']([^"']+)["']/i);
  if (iframeMatch?.[1]) {
    return iframeMatch[1].trim();
  }

  return trimmed;
}

export function extractCoordsFromGoogleMapsUrl(
  url: string
): { lat: string; lng: string } | null {
  const match =
    url.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/) ??
    url.match(/!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/) ??
    url.match(/[?&](?:q|ll)=(-?\d+\.\d+),(-?\d+\.\d+)/);

  if (!match) return null;
  return { lat: match[1], lng: match[2] };
}

export function isGoogleMapsShortLink(url: string): boolean {
  try {
    const parsed = new URL(url.trim());
    return (
      parsed.protocol === "https:" &&
      (parsed.hostname === "maps.app.goo.gl" ||
        (parsed.hostname === "goo.gl" && parsed.pathname.startsWith("/maps")))
    );
  } catch {
    return false;
  }
}

export function buildMapEmbedUrl(
  explicitEmbed: string,
  mapUrl: string,
  address: string,
  location: string,
  fallbackEmbedUrl: string
): string {
  const cleanedEmbed = extractMapEmbedSrc(explicitEmbed);
  if (cleanedEmbed) return cleanedEmbed;

  const coords = extractCoordsFromGoogleMapsUrl(mapUrl);
  if (coords) {
    return `https://maps.google.com/maps?q=${coords.lat},${coords.lng}&z=15&output=embed`;
  }

  const queryText = [address, location]
    .map((s) => s.trim())
    .filter((s) => s && !s.startsWith("{{"))
    .join(", ");

  if (queryText) {
    return `https://maps.google.com/maps?q=${encodeURIComponent(queryText)}&z=15&output=embed`;
  }

  return fallbackEmbedUrl;
}
