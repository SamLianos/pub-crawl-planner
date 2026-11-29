/* Everything that changes a crawl goes through here, so saving, redrawing and
   re-routing happen consistently. UI controls call these; they never edit state directly. */
import { DEFAULT_STAY } from "../config.js";
import { $, notice } from "../lib/dom.js";
import { state, stops, inCrawl, openExtras } from "../core/state.js";
import { save } from "../core/storage.js";
import { rollGame } from "../core/games.js";
import { routeKeyFor, fetchWalkingRoute } from "../services/routing.js";
import { lookupPlace } from "../services/geocode.js";
import { map, layerRoute, drawStops, drawRoute, fitAll } from "../map/map.js";
import { drawResults } from "../ui/render/results.js";
import { renderCrawlBar } from "../ui/render/crawlbar.js";
import { drawSpine } from "../ui/render/spine.js";
import { updateTotals } from "../ui/render/totals.js";

/* any existing share link is now out of date */
export const hideShareBox = () => { $("shareBox").hidden = true; };

export function redraw(){ drawResults(); drawSpine(); drawStops(); drawRoute(); updateTotals(); }

export function afterChange(){
  save(); renderCrawlBar(); redraw(); scheduleRoute();
  hideShareBox();
}

export function setActive(id){
  state.activeId = id;
  state.route = null; state.routeKey = null;
  save(); renderCrawlBar(); redraw(); scheduleRoute(); fitAll();
}

/* ---------------- stops ---------------- */
export function addStop(v){
  if (inCrawl(v.id)) return;
  stops().push({ ...v, notes:"", stay:DEFAULT_STAY });
  afterChange();
}
export function removeStop(i){ stops().splice(i,1); openExtras.clear(); afterChange(); }
export function removeById(id){
  const i = stops().findIndex(v => v.id === id);
  if (i > -1) removeStop(i);
}
export function moveStop(from,to){
  const s = stops();
  if (to < 0 || to >= s.length) return;
  const [v] = s.splice(from,1); s.splice(to,0,v);
  openExtras.clear();
  afterChange();
}
export function changeStay(i, delta){
  const v = stops()[i];
  v.stay = Math.max(0, Math.min(360, (v.stay ?? DEFAULT_STAY) + delta));
  save(); drawSpine(); drawStops(); updateTotals();
}
/* Start time or stay changes move every arrival time but not the route. */
export function retime(){ save(); drawSpine(); drawStops(); updateTotals(); }

/* ---------------- mini games ---------------- */
export function setGame(i, t){
  const v = stops()[i];
  if (!t) v.game = null;
  else if (t === "custom") v.game = { t, x:(v.game && v.game.x) || "" };
  else if (t === "dice") v.game = { t };
  else v.game = rollGame(t);
  openExtras.add(i);
  save(); drawSpine(); drawStops();
  hideShareBox();
}
export function shuffleGame(i){
  const v = stops()[i];
  v.game = rollGame(v.game.t);
  openExtras.add(i);
  save(); drawSpine(); hideShareBox();
}

/* ---------------- routing ---------------- */
let routeTimer = null;
export function scheduleRoute(){
  clearTimeout(routeTimer);
  if (stops().length < 2){
    state.route=null; state.routeKey=null; layerRoute.clearLayers();
    drawSpine(); updateTotals(); return;
  }
  routeTimer = setTimeout(computeRoute,700);
}
async function computeRoute(){
  const key = routeKeyFor(stops());
  if (key === state.routeKey) return;
  notice("crawlNotice","Working out the walking route…");
  try{
    state.route = await fetchWalkingRoute(key);
    state.routeKey = key;
    notice("crawlNotice","");
  }catch(e){
    state.route=null; state.routeKey=null;
    notice("crawlNotice","Couldn't fetch street directions. Showing straight-line estimates instead.");
  }
  drawRoute(); drawSpine(); updateTotals();
}

/* ---------------- place search ---------------- */
export async function jumpTo(q){
  notice("findNotice","Looking up "+q+"…");
  try{
    const at = await lookupPlace(q);
    if (!at){ notice("findNotice","No place called "+q+" found in Australia."); return; }
    notice("findNotice","");
    $("q").value=""; state.query="";
    map.setView(at,16);
    drawResults();
  }catch(e){ notice("findNotice","Place lookup unavailable. Pan the map manually instead."); }
}
