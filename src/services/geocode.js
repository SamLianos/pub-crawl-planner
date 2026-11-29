/* Suburb and place lookup via OpenStreetMap Nominatim, limited to Australia. */
import { NOMINATIM } from "../config.js";

/* Resolves to [lat, lon], or null when nothing matched. Throws on network failure. */
export async function lookupPlace(q){
  const res = await fetch(NOMINATIM + "?format=json&limit=1&countrycodes=au&q="+encodeURIComponent(q));
  const j = await res.json();
  if (!j.length) return null;
  return [+j[0].lat, +j[0].lon];
}
