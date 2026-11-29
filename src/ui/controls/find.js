/* Search box, kind filters, the results list, and map popups. */
import { $ } from "../../lib/dom.js";
import { state } from "../../core/state.js";
import { VENUES } from "../../core/venues.js";
import { map } from "../../map/map.js";
import { drawResults } from "../render/results.js";
import { addStop, removeById, jumpTo } from "../../app/actions.js";

export function bindFind(){
  $("chips").addEventListener("click", e => {
    const c = e.target.closest(".chip"); if (!c) return;
    const on = c.getAttribute("aria-pressed") === "true";
    c.setAttribute("aria-pressed", String(!on));
    state.kinds[+c.dataset.k] = !on;
    drawResults();
  });

  let moveTimer = null;
  map.on("moveend", () => {
    if (state.query.trim()) return;
    clearTimeout(moveTimer);
    moveTimer = setTimeout(drawResults,180);
  });

  $("q").addEventListener("input", e => { state.query = e.target.value; drawResults(); });
  $("q").addEventListener("keydown", e => {
    if (e.key === "Enter" && state.query.trim() && !state.shown.length) jumpTo(state.query.trim());
  });

  $("results").addEventListener("click", e => {
    const rm = e.target.closest("[data-remove]");
    if (rm){ removeById(rm.dataset.remove); return; }
    const b = e.target.closest("[data-add]"); if (!b) return;
    const v = VENUES.find(x => x.id === b.dataset.add);
    if (v) addStop(v);
  });

  map.on("popupopen", e => {
    const el = e.popup.getElement(); if (!el) return;
    const add = el.querySelector("[data-addmap]");
    if (add) add.onclick = () => {
      const v = VENUES.find(x => x.id === add.dataset.addmap);
      if (v){ addStop(v); map.closePopup(); }
    };
    const rm = el.querySelector("[data-rmmap]");
    if (rm) rm.onclick = () => { removeById(rm.dataset.rmmap); map.closePopup(); };
  });
}
