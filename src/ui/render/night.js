/* Night out mode: big targets, one decision at a time, and the screen kept awake. */
import { $ } from "../../lib/dom.js";
import { esc, clock, metres, mins, localIsoDate } from "../../lib/format.js";
import { active, stops } from "../../core/state.js";
import { save } from "../../core/storage.js";
import { schedule, legInfo } from "../../core/schedule.js";
import { KIND_LABEL } from "../../core/venues.js";
import { GAME_LABEL } from "../../data/games.js";

let wakeLock = null;
export async function keepAwake(on){
  try{
    if (on && "wakeLock" in navigator) wakeLock = await navigator.wakeLock.request("screen");
    else if (wakeLock){ await wakeLock.release(); wakeLock = null; }
  }catch(e){ /* unsupported or refused, not worth bothering the user about */ }
}

export const isNightOpen = () => $("night").classList.contains("on");
const cursor = () => Math.min(active()?.cursor || 0, Math.max(stops().length - 1, 0));

export function renderNight(){
  const s = stops(), i = cursor(), v = s[i], sch = schedule();
  if (!v) return;
  $("nightCrawl").textContent = active().name;
  $("nightCount").textContent = `Stop ${i+1} of ${s.length}`;
  $("nightBar").style.width = (((i+1)/s.length)*100).toFixed(1) + "%";
  $("nightPin").textContent = i+1;
  $("nightName").textContent = v.name;
  $("nightSub").textContent = `${KIND_LABEL[v.kind] || "Spot"}${v.address ? " · " + v.address : ""} · due ${clock(sch[i].arrive)}`;
  $("nightNotes").textContent = v.notes || "";
  $("nightDir").href = `https://www.google.com/maps/dir/?api=1&destination=${v.lat},${v.lon}&travelmode=walking`;

  /* only meaningful if tonight is the night */
  const today = new Date();
  let late = "";
  if (active().date === localIsoDate(today)){
    const nowMin = today.getHours()*60 + today.getMinutes();
    const drift = Math.round(nowMin - sch[i].arrive);
    if (drift > 15) late = `Running about ${mins(drift*60)} behind schedule`;
    else if (drift < -15) late = `About ${mins(-drift*60)} ahead of schedule`;
  }
  $("nightLate").textContent = late;

  const next = s[i+1], leg = next ? legInfo(i) : null;
  $("nightNext").innerHTML = next
    ? `Then <b>${esc(next.name)}</b> · ${metres(leg.distance)}, ${mins(leg.duration)} walk`
    : "Last stop of the night. Sort a ride home before you settle in.";
  renderNightGame(v.game);
  $("nightPrev").disabled = i === 0;
  $("nightGo").textContent = next ? "Next stop" : "Finish";
}

function renderNightGame(g){
  const el = $("nightGame");
  if (!g){ el.hidden = true; el.innerHTML = ""; return; }
  el.hidden = false;
  const head = `<span class="glabel">${GAME_LABEL[g.t]}</span>`;
  if (g.t === "trivia"){
    el.innerHTML = head + `<p class="gtext">${esc(g.x)}</p>
      <button class="btn ghost" id="gBtn">Show the answer</button>`;
    $("gBtn").onclick = () => {
      el.innerHTML = head + `<p class="gtext">${esc(g.x)}</p><p class="greveal">${esc(g.a)}</p>`;
    };
  } else if (g.t === "dice"){
    const roll = () => {
      const n = 1 + Math.floor(Math.random()*6);
      el.innerHTML = head + `<p class="gtext">Everyone rolls. Lowest does the honours.</p>
        <span class="gdie">${n}</span><button class="btn ghost" id="gBtn">Roll again</button>`;
      $("gBtn").onclick = roll;
    };
    el.innerHTML = head + `<p class="gtext">Everyone rolls. Lowest does the honours.</p>
      <button class="btn ghost" id="gBtn">Roll</button>`;
    $("gBtn").onclick = roll;
  } else {
    const text = g.t === "likely" ? "Most likely to " + g.x : g.x;
    if (!text){ el.hidden = true; el.innerHTML = ""; return; }
    el.innerHTML = head + `<button class="btn ghost" id="gBtn">Reveal</button>`;
    $("gBtn").onclick = () => { el.innerHTML = head + `<p class="greveal">${esc(text)}</p>`; };
  }
}

export function openNight(){
  if (!stops().length) return;
  const c = active();
  if (typeof c.cursor !== "number" || c.cursor >= c.stops.length) c.cursor = 0;
  save();
  $("night").classList.add("on");
  renderNight();
  keepAwake(true);
}
export function closeNight(){
  $("night").classList.remove("on");
  keepAwake(false);
}
export function nightStep(d){
  const c = active(), s = stops();
  const i = cursor() + d;
  if (i >= s.length){ closeNight(); return; }
  c.cursor = Math.max(0, i); save(); renderNight();
}
