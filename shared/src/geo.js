// Great-circle distance between two { lat, lng } points, in miles.
// Used by the diner app (FOH-12 "Distance from you") and by the DashSim sandbox.
const EARTH_RADIUS_MILES = 3958.8;
const toRadians = (deg) => (deg * Math.PI) / 180;

export function haversineMiles(a, b) {
  const dLat = toRadians(b.lat - a.lat);
  const dLng = toRadians(b.lng - a.lng);
  const h =
    Math.sin(dLat / 2) ** 2 + Math.cos(toRadians(a.lat)) * Math.cos(toRadians(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_RADIUS_MILES * Math.asin(Math.sqrt(h));
}

/** 1.8349 -> "1.8 mi" */
export function formatMiles(miles) {
  return `${miles.toFixed(1)} mi`;
}

/** Point a fraction t (0..1) of the way from a to b. DashSim uses this to move drivers. */
export function interpolate(a, b, t) {
  return { lat: a.lat + (b.lat - a.lat) * t, lng: a.lng + (b.lng - a.lng) * t };
}
