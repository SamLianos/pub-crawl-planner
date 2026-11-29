/* Tabs, the map show/hide toggle, and the crawl settings panel. */
import { $ } from "../../lib/dom.js";
import { state, active, newCrawl, uid } from "../../core/state.js";
import { save } from "../../core/storage.js";
import { map, fitAll } from "../../map/map.js";
import { selectTab } from "../render/tabs.js";
import { settingsLabelFor } from "../render/crawlbar.js";
import { setActive, retime } from "../../app/actions.js";

export function bindCrawl(){
  $("tabFind").onclick = () => selectTab("find");
  $("tabCrawl").onclick = () => selectTab("crawl");
  $("btnFit").onclick = fitAll;

  let savedView = null;
  $("btnMapToggle").onclick = () => {
    const app = $("app");
    if (!app.classList.contains("mapmin")) savedView = { c:map.getCenter(), z:map.getZoom() };
    const min = app.classList.toggle("mapmin");
    $("btnMapToggle").setAttribute("aria-expanded", String(!min));
    $("mapToggleLabel").textContent = min ? "Show map" : "Hide map";
    /* Leaflet caches its container size, so a single nudge after the slide isn't
       enough: keep recalculating for the whole animation, then restore the view. */
    const t0 = performance.now();
    (function tick(){
      map.invalidateSize({ animate:false, pan:false });
      if (performance.now() - t0 < 650) requestAnimationFrame(tick);
      else if (!min && savedView){
        map.invalidateSize({ animate:false, pan:false });
        map.setView(savedView.c, savedView.z, { animate:false });
      }
    })();
  };

  $("btnSettings").onclick = () => {
    const open = $("crawlbar").classList.toggle("open");
    $("btnSettings").setAttribute("aria-expanded", String(open));
  };

  $("crawlPick").onchange = e => setActive(e.target.value);

  /* typing in the name updates labels in place, without a full redraw */
  $("crawlName").addEventListener("input", e => {
    const c = active(); if (!c) return;
    c.name = e.target.value || "Untitled crawl";
    $("tagline").textContent = c.name;
    const opt = $("crawlPick").selectedOptions[0];
    if (opt) opt.textContent = `${c.name} · ${c.stops.length} stops`;
    $("settingsLabel").textContent = settingsLabelFor(c);
    save();
  });
  $("crawlDate").addEventListener("change", e => { const c=active(); if(c){ c.date=e.target.value; save(); } });
  $("crawlStart").addEventListener("change", e => {
    const c = active(); if (!c) return;
    c.start = e.target.value || "19:00";
    retime();
  });

  $("btnNew").onclick = () => {
    const c = newCrawl("Untitled crawl");
    state.crawls.push(c); setActive(c.id); selectTab("crawl");
    $("crawlName").focus(); $("crawlName").select();
  };
  $("btnDupe").onclick = () => {
    const c = active(); if (!c) return;
    const copy = JSON.parse(JSON.stringify(c));
    copy.id = uid(); copy.name = c.name + " (copy)";
    state.crawls.push(copy); setActive(copy.id);
  };
  $("btnDel").onclick = () => {
    const c = active(); if (!c) return;
    if (!confirm(`Delete "${c.name}"? This can't be undone.`)) return;
    state.crawls = state.crawls.filter(x => x.id !== c.id);
    if (!state.crawls.length) state.crawls = [newCrawl("My first crawl")];
    setActive(state.crawls[0].id);
  };
}
