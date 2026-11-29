/* The "Find venues" list and its matching dots on the map. */
import { $ } from "../../lib/dom.js";
import { esc } from "../../lib/format.js";
import { state, inCrawl } from "../../core/state.js";
import { VENUES, KIND_LABEL, HAS_FOOD } from "../../core/venues.js";
import { map, drawResultMarkers } from "../../map/map.js";

function currentResults(){
  const q = state.query.trim().toLowerCase();
  const pool = VENUES.filter(v => state.kinds[v.kind]);
  if (q) return pool.filter(v => v.name.toLowerCase().includes(q)).slice(0,150);
  const b = map.getBounds();
  return pool.filter(v => b.contains([v.lat,v.lon])).slice(0,150);
}

export function drawResults(){
  state.shown = currentResults();
  const q = state.query.trim();
  const list = $("results");
  $("hint").textContent = q
    ? `Searching all ${VENUES.length} bundled venues by name.`
    : "Showing venues in the current map view. Pan or zoom to explore.";

  if (!state.shown.length){
    drawResultMarkers([]);
    list.innerHTML = q
      ? `<div class="empty"><h2>No venue by that name</h2>
         <p>${HAS_FOOD ? "Try switching on the <b>Food &amp; other</b> filter. " : ""}If it still isn't there,
         it may not be in OpenStreetMap yet. Use <b>Add a spot</b> to place it by hand,
         or press Enter to jump the map to a suburb of that name.</p></div>`
      : `<div class="empty"><h2>Nothing in view</h2><p>Zoom out, or search by name above.</p></div>`;
    return;
  }
  list.innerHTML = state.shown.map(v => {
    const added = inCrawl(v.id);
    return `<button class="result ${added?"added":""}"
      ${added?`data-remove="${v.id}" title="Remove from crawl"`:`data-add="${v.id}" title="Add to crawl"`}>
      <span class="meta"><span class="nm">${esc(v.name)}</span>
      <span class="sub">${esc(v.address || "Address not recorded in OpenStreetMap")}</span></span>
      <span class="kind">${KIND_LABEL[v.kind]}</span>
      <span class="plus">${added?'<span class="ck">✓</span><span class="rm">✕</span>':"+"}</span></button>`;
  }).join("");
  drawResultMarkers(state.shown);
}

/* The kind filter chips. Food only appears if the bundled data has any. */
export function drawChips(){
  $("chips").innerHTML = KIND_LABEL.map((l,i) =>
    (i === 4 && !HAS_FOOD) ? "" :
    `<button class="chip" data-k="${i}" aria-pressed="${state.kinds[i]}">${i===4?"Food &amp; other":l+"s"}</button>`
  ).join("");
}
