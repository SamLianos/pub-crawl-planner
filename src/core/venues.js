/* Brisbane venues, bundled at build time from OpenStreetMap.
   Row shape in venues.json: [name, lat, lon, kindIndex, street, suburb] */
import data from "../data/venues.json";

export const DATA_STAMP = data.stamp;
export const KIND_LABEL = ["Pub","Bar","Club","Brewery","Food"];

export const VENUES = data.venues.map((r,i) => ({
  id:"osm/"+i, name:r[0], lat:r[1], lon:r[2], kind:r[3],
  address:[r[4],r[5]].filter(Boolean).join(", ")
}));

export const HAS_FOOD = VENUES.some(v => v.kind === 4);
export const byId = new Map(VENUES.map(v => [v.id, v]));
