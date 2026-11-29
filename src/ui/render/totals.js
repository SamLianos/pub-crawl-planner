/* Top bar totals and anything else that depends on the crawl's overall length. */
import { $ } from "../../lib/dom.js";
import { clock, metres, mins } from "../../lib/format.js";
import { stops } from "../../core/state.js";
import { schedule, legInfo } from "../../core/schedule.js";
import { isNightOpen, closeNight, renderNight } from "./night.js";

export function updateTotals(){
  const s = stops(), sch = schedule();
  $("tStops").textContent = s.length;
  $("tabCount").textContent = s.length;
  $("tEnd").textContent = s.length ? clock(sch[s.length-1].leave) : "—";
  $("startBar").hidden = !s.length;
  if (isNightOpen()){
    if (!s.length) closeNight(); else renderNight();
  }
  if (s.length < 2){ $("tDist").textContent="—"; $("tTime").textContent="—"; return; }
  let d=0,t=0;
  for (let i=0;i<s.length-1;i++){ const l=legInfo(i); if(l){ d+=l.distance; t+=l.duration; } }
  $("tDist").textContent = metres(d);
  $("tTime").textContent = mins(t);
}
