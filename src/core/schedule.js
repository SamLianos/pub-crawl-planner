/* Walking legs and arrival times. The pure functions take their inputs
   explicitly so they can be tested; the short wrappers read live state. */
import { DEFAULT_STAY } from "../config.js";
import { haversine } from "../lib/geo.js";
import { state, active, stops } from "./state.js";

/* Leg i runs from stop i to stop i+1. Falls back to a straight-line estimate
   (30% detour, 1.35 m/s walking pace) when no street route is available. */
export function legFor(stopList, route, i){
  if (route?.legs?.[i]) return {...route.legs[i], approx:false};
  const a = stopList[i], b = stopList[i+1];
  if (!a || !b) return null;
  const d = haversine(a,b)*1.3;
  return { distance:d, duration:d/1.35, approx:true };
}

export function scheduleFor(crawl, route){
  if (!crawl) return [];
  const [h,m] = (crawl.start || "19:00").split(":").map(Number);
  let t = (h||0)*60 + (m||0);
  const out = [];
  crawl.stops.forEach((s,i) => {
    out.push({ arrive:t, leave:t + (s.stay ?? DEFAULT_STAY) });
    t = out[i].leave;
    const leg = legFor(crawl.stops, route, i);
    if (leg) t += leg.duration/60;
  });
  return out;
}

export const legInfo = i => legFor(stops(), state.route, i);
export const schedule = () => scheduleFor(active(), state.route);
