/* App-wide settings. External services are listed here so they can be
   swapped (for example to a self-hosted routing server) in one place. */

export const BRISBANE = [-27.4698, 153.0251];

export const OSRM = "https://routing.openstreetmap.de/routed-foot/route/v1/foot/";
export const NOMINATIM = "https://nominatim.openstreetmap.org/search";
export const TILE_URL = "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png";
export const TILE_ATTRIBUTION = "&copy; OpenStreetMap contributors &copy; CARTO";

/* Browser storage key. Changing it would orphan everyone's saved crawls. */
export const STORE = "lastdrinks.v3";
export const LEGACY_STORE = "lastdrinks.v2";

export const DEFAULT_STAY = 45;
