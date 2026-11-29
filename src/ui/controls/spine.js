/* Interactions on the stop cards: buttons, notes, games and drag to reorder. */
import { $ } from "../../lib/dom.js";
import { stops, openExtras } from "../../core/state.js";
import { save } from "../../core/storage.js";
import { map } from "../../map/map.js";
import { removeStop, moveStop, changeStay, setGame, shuffleGame } from "../../app/actions.js";

export function bindSpine(){
  const spine = $("spine");

  spine.addEventListener("click", e => {
    const t = e.target.closest("button, [data-pan]"); if (!t) return;
    if (t.dataset.del != null) removeStop(+t.dataset.del);
    else if (t.dataset.up != null) moveStop(+t.dataset.up, +t.dataset.up-1);
    else if (t.dataset.down != null) moveStop(+t.dataset.down, +t.dataset.down+1);
    else if (t.dataset.stay != null) changeStay(+t.dataset.stay, +t.dataset.d);
    else if (t.dataset.note != null){
      const i = +t.dataset.note;
      const box = t.closest(".card").querySelector(".extras");
      if (box){
        box.hidden = !box.hidden;
        if (box.hidden) openExtras.delete(i); else { openExtras.add(i); box.querySelector("textarea").focus(); }
      }
    }
    else if (t.dataset.gshuffle != null) shuffleGame(+t.dataset.gshuffle);
    else if (t.dataset.pan != null){
      const v = stops()[+t.dataset.pan];
      if (v) map.setView([v.lat,v.lon], Math.max(map.getZoom(),16));
    }
  });

  spine.addEventListener("change", e => {
    const sel = e.target.closest("[data-gtype]"); if (!sel) return;
    setGame(+sel.dataset.gtype, sel.value);
  });

  /* typing must not trigger a redraw, or focus is lost */
  spine.addEventListener("input", e => {
    const cust = e.target.closest("[data-gcustom]");
    if (cust){
      const v = stops()[+cust.dataset.gcustom];
      if (v && v.game){ v.game.x = cust.value; save(); }
      return;
    }
    const ta = e.target.closest("[data-notes]"); if (!ta) return;
    const v = stops()[+ta.dataset.notes]; if (!v) return;
    v.notes = ta.value;
    const btn = ta.closest(".card").querySelector("[data-note]");
    if (btn){
      const has = !!v.notes.trim() || !!v.game;
      btn.classList.toggle("has", has);
      btn.textContent = has ? "Notes ✓" : "Notes & game";
    }
    save();
  });

  bindDrag(spine);
}

/* Reordering. Pointer events rather than HTML5 drag-and-drop, because
   drag-and-drop is not implemented in mobile browsers at all. */
function bindDrag(spine){
  let drag = null;
  const crawlPane = $("paneCrawl");
  const stopEls = () => [...spine.querySelectorAll(".stop")];

  spine.addEventListener("pointerdown", e => {
    const g = e.target.closest("[data-grip]"); if (!g) return;
    e.preventDefault();
    const el = g.closest(".stop");
    drag = { from:+g.dataset.grip, to:+g.dataset.grip, el, id:e.pointerId };
    el.classList.add("dragging");
    try { g.setPointerCapture(e.pointerId); } catch(err){}
  });

  spine.addEventListener("pointermove", e => {
    if (!drag || e.pointerId !== drag.id) return;
    e.preventDefault();
    let best = drag.from, bestD = Infinity;
    const els = stopEls();
    els.forEach(el => {
      el.classList.remove("over");
      const r = el.getBoundingClientRect();
      const d = Math.abs((r.top + r.bottom)/2 - e.clientY);
      if (d < bestD){ bestD = d; best = +el.dataset.i; }
    });
    drag.to = best;
    if (best !== drag.from){
      const t = els.find(el => +el.dataset.i === best);
      if (t) t.classList.add("over");
    }
    const pr = crawlPane.getBoundingClientRect();          // scroll when dragging near an edge
    if (e.clientY < pr.top + 80) crawlPane.scrollTop -= 14;
    else if (e.clientY > pr.bottom - 80) crawlPane.scrollTop += 14;
  });

  function endDrag(){
    if (!drag) return;
    const { from, to, el } = drag;
    el.classList.remove("dragging");
    stopEls().forEach(x => x.classList.remove("over"));
    drag = null;
    if (from !== to) moveStop(from, to);
  }
  spine.addEventListener("pointerup", endDrag);
  spine.addEventListener("pointercancel", endDrag);
}
