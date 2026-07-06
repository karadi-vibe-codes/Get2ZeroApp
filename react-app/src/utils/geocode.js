// ---------------------------------------------------------------------------
// geocode.js — turns a typed address into { lat, lng } using Nominatim,
// OpenStreetMap's free geocoding service. No API key, no signup.
//
// Usage policy worth knowing (see https://operations.osmfoundation.org/policies/nominatim/):
//   - Max 1 request per second — fine for "someone occasionally submits a
//     listing form," not fine for bulk/rapid geocoding.
//   - They ask for a way to identify your app (a descriptive User-Agent or
//     Referer). Browsers won't let JS override the User-Agent header, but
//     they do send a real Referer automatically, which covers this for
//     light personal/demo use.
//   - If this app ever gets real traffic, route this request through your
//     own server instead of calling Nominatim directly from the browser —
//     that lets you set a proper User-Agent and add your own caching/rate
//     limiting on top.
// ---------------------------------------------------------------------------

const NOMINATIM_URL = "https://nominatim.openstreetmap.org/search";

export async function geocodeAddress(fullAddress) {
  if (!fullAddress || !fullAddress.trim()) return null;

  try {
    const url = `${NOMINATIM_URL}?format=json&limit=1&q=${encodeURIComponent(fullAddress)}`;
    const response = await fetch(url);
    if (!response.ok) return null;

    const results = await response.json();
    if (!results || !results[0]) return null;

    return {
      lat: parseFloat(results[0].lat),
      lng: parseFloat(results[0].lon),
    };
  } catch {
    return null;
  }
}
