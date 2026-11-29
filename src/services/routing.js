/* Walking directions from the FOSSGIS OSRM server (foot profile).
   Isolated here so a self-hosted or commercial router can replace it later. */
import { OSRM } from "../config.js";

export const routeKeyFor = stopList =>
  stopList.map(v=>`${v.lon.toFixed(6)},${v.lat.toFixed(6)}`).join(";");

/* Resolves to { legs:[{distance,duration}], coords:[[lat,lon],…] }, or throws. */
export async function fetchWalkingRoute(key){
  const res = await fetch(`${OSRM}${key}?overview=full&geometries=geojson`);
  const j = await res.json();
  if (j.code !== "Ok" || !j.routes?.length) throw new Error(j.message || "no route");
  const r = j.routes[0];
  return { legs:r.legs.map(l=>({distance:l.distance,duration:l.duration})),
    coords:r.geometry.coordinates.map(c=>[c[1],c[0]]) };
}
