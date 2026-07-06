// ---------------------------------------------------------------------------
// geo.js — small distance helper. Nothing Google-specific here; this just
// does the math once two points' lat/lng are known.
// ---------------------------------------------------------------------------

const EARTH_RADIUS_MILES = 3958.8;

function toRadians(degrees) {
  return (degrees * Math.PI) / 180;
}

// Haversine formula — standard way to get straight-line ("as the crow
// flies") distance between two lat/lng points on a sphere. Good enough
// for "how close is this house," not meant for driving directions.
export function distanceInMiles(pointA, pointB) {
  const dLat = toRadians(pointB.lat - pointA.lat);
  const dLng = toRadians(pointB.lng - pointA.lng);

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRadians(pointA.lat)) *
      Math.cos(toRadians(pointB.lat)) *
      Math.sin(dLng / 2) ** 2;

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return EARTH_RADIUS_MILES * c;
}
