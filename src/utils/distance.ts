export type LatLng = { lat: number; lng: number };

const toRad = (deg: number): number => (deg * Math.PI) / 180;

// Great-circle distance in km between two points.
export function haversineKm(a: LatLng, b: LatLng): number {
  const R = 6371;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);
  const h =
    Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.asin(Math.min(1, Math.sqrt(h)));
}

// Straight-line distance underestimates driving distance, so apply a winding
// factor. For exact road distance and ETAs, swap in a routing API later.
const ROAD_FACTOR = 1.35;

export function estimateRoadKm(a: LatLng, b: LatLng): number {
  return haversineKm(a, b) * ROAD_FACTOR;
}

export type DeliveryEstimate = { km: number; fee: number; minutes: number };

// Distance-based delivery estimate. Fee = base + per-km, rounded to nearest K5.
// Time = prep buffer + travel at an average city speed.
export function estimateDelivery(from: LatLng, to: LatLng): DeliveryEstimate {
  const km = estimateRoadKm(from, to);
  const base = 20;
  const perKm = 4;
  const fee = Math.max(20, Math.round((base + perKm * km) / 5) * 5);
  const prepBufferMin = 15;
  const avgKmh = 22;
  const minutes = Math.round(prepBufferMin + (km / avgKmh) * 60);
  return { km: Math.round(km * 10) / 10, fee, minutes };
}
