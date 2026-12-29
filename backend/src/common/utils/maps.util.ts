/**
 * Google Maps universal URL helpers (zero paid API required).
 */
export function buildGoogleMapsUrl(latitude: number, longitude: number): string {
  const lat = Number(latitude.toFixed(6));
  const lng = Number(longitude.toFixed(6));
  return `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;
}

export function isValidCoordinates(latitude: number, longitude: number): boolean {
  return (
    Number.isFinite(latitude) &&
    Number.isFinite(longitude) &&
    latitude >= -90 &&
    latitude <= 90 &&
    longitude >= -180 &&
    longitude <= 180
  );
}

/**
 * Rough bounding check for India (helps catch swapped lat/lng early, while allowing edge islands).
 */
export function isWithinIndiaBounds(latitude: number, longitude: number): boolean {
  return latitude >= 6.0 && latitude <= 38.0 && longitude >= 67.0 && longitude <= 98.5;
}

/**
 * Extract latitude & longitude from common Google Maps URL formats.
 * Supports:
 *  - ?query=12.9716,77.5946 or ?q=12.9716,77.5946
 *  - /@12.9716,77.5946,17z
 *  - !3d12.9716!4d77.5946
 *  - Plain "12.9716, 77.5946"
 */
export function parseCoordinatesFromInput(
  raw: string,
): { latitude: number; longitude: number } | null {
  if (!raw || typeof raw !== 'string') return null;
  const input = raw.trim();

  // Direct "lat, lng"
  const plain = input.match(/^(-?\d{1,2}\.\d+)\s*,\s*(-?\d{1,3}\.\d+)$/);
  if (plain) {
    const lat = parseFloat(plain[1]);
    const lng = parseFloat(plain[2]);
    return isValidCoordinates(lat, lng) ? { latitude: lat, longitude: lng } : null;
  }

  // !3dLAT!4dLNG (Google Maps embed/place URLs)
  const bang = input.match(/!3d(-?\d{1,2}(?:\.\d+)?)!4d(-?\d{1,3}(?:\.\d+)?)/);
  if (bang) {
    const lat = parseFloat(bang[1]);
    const lng = parseFloat(bang[2]);
    return isValidCoordinates(lat, lng) ? { latitude: lat, longitude: lng } : null;
  }

  // ?q=LAT,LNG or ?query=LAT,LNG or &ll=LAT,LNG
  const queryMatch = input.match(/[?&](?:q|query|ll)=(-?\d{1,2}(?:\.\d+)?)(?:,|%2C)\s*(-?\d{1,3}(?:\.\d+)?)/i);
  if (queryMatch) {
    const lat = parseFloat(queryMatch[1]);
    const lng = parseFloat(queryMatch[2]);
    return isValidCoordinates(lat, lng) ? { latitude: lat, longitude: lng } : null;
  }

  // /@LAT,LNG,ZOOM
  const atMatch = input.match(/@(-?\d{1,2}(?:\.\d+)?),(-?\d{1,3}(?:\.\d+)?)/);
  if (atMatch) {
    const lat = parseFloat(atMatch[1]);
    const lng = parseFloat(atMatch[2]);
    return isValidCoordinates(lat, lng) ? { latitude: lat, longitude: lng } : null;
  }

  return null;
}

/**
 * Haversine distance in kilometers (used for duplicate checks and fallback calculations).
 */
export function haversineDistanceKm(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number,
): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}
