/* "The crawl" tab: the numbered list of stops with walking legs between them. */
import { $ } from "../../lib/dom.js";
import { esc, clock, metres, mins } from "../../lib/format.js";
import { DEFAULT_STAY } from "../../config.js";
import { stops, openExtras } from "../../core/state.js";
import { schedule, legInfo } from "../../core/schedule.js";
import { KIND_LABEL } from "../../core/venues.js";
import { GAME_LABEL } from "../../data/games.js";

export function drawSpine(){
  const el = $("spine"), s = stops(), sch = schedule();
  if (!s.length){
    el.innerHTML = `<div class="empty"><h2>No stops yet</h2>
      <p>Find venues on the map and add them in the order you'll walk them.
      Times, notes and the walking route all fill in automatically.</p></div>`;
    return;
  }
  let html = "";
  s.forEach((v,i) => {
    const stay = v.stay ?? DEFAULT_STAY;
    const g = v.game;
    const hasExtra = !!(v.notes && v.notes.trim()) || !!g;
    const open = hasExtra || openExtras.has(i);
    html += `<div class="stop" data-i="${i}">
      <div class="pin">${i+1}</div>
      <div class="card">
        <div class="top">
          <span class="meta" data-pan="${i}">
            <span class="nmrow">
              <span class="nm">${esc(v.name)}</span>
              <span class="timechip">${clock(sch[i].arrive)}</span>
            </span>
            <span class="sub">${KIND_LABEL[v.kind] || "Spot"}${v.address?" · "+esc(v.address):""}</span>
          </span>
          <span class="grip" data-grip="${i}" title="Drag to reorder" aria-hidden="true"><svg
            class="gripdots" viewBox="0 0 12 20"><circle cx="3" cy="3.5" r="1.6"/><circle cx="9" cy="3.5" r="1.6"/><circle
            cx="3" cy="10" r="1.6"/><circle cx="9" cy="10" r="1.6"/><circle cx="3" cy="16.5" r="1.6"/><circle
            cx="9" cy="16.5" r="1.6"/></svg></span>
        </div>
        <div class="ctrls">
          <span class="stay">
            <button data-stay="${i}" data-d="-15" aria-label="Less time here">−</button>
            <span>${stay} min</span>
            <button data-stay="${i}" data-d="15" aria-label="More time here">+</button>
          </span>
          <button class="notebtn ${hasExtra?"has":""}" data-note="${i}">${hasExtra?"Notes ✓":"Notes & game"}</button>
        </div>
        <div class="acts">
          <button class="act" data-up="${i}" ${i===0?"disabled":""} aria-label="Move ${esc(v.name)} earlier"><span class="gl">▲</span>Earlier</button>
          <button class="act" data-down="${i}" ${i===s.length-1?"disabled":""} aria-label="Move ${esc(v.name)} later"><span class="gl">▼</span>Later</button>
          <button class="act kill" data-del="${i}" aria-label="Remove ${esc(v.name)} from the crawl"><span class="gl x">✕</span>Remove</button>
        </div>
        <div class="extras" ${open?"":"hidden"}>
          <textarea data-notes="${i}" placeholder="Dress code, who's meeting you, booking name, drink specials…">${esc(v.notes||"")}</textarea>
          <label class="lbl">Mini game</label>
          <select data-gtype="${i}">
            ${["","dare","trivia","likely","dice","custom"].map(t =>
              `<option value="${t}" ${((g&&g.t)||"")===t?"selected":""}>${t?GAME_LABEL[t]:"No game"}</option>`).join("")}
          </select>
          ${!g ? "" : g.t === "custom"
            ? `<input type="text" data-gcustom="${i}" placeholder="Write the challenge for this stop" value="${esc(g.x||"")}">`
            : g.t === "dice"
              ? `<p class="gpreview">Everyone rolls. Lowest roll does the honours.</p>`
              : `<p class="gpreview">${esc(g.t==="likely" ? "Most likely to "+g.x : g.x)}${g.a?`<br><span class="gans">${esc(g.a)}</span>`:""}</p>
                 <button class="gshuffle" data-gshuffle="${i}">Shuffle for a different one</button>`}
        </div>
      </div>
    </div>`;
    const leg = i < s.length-1 ? legInfo(i) : null;
    if (leg){
      html += `<div class="leg"><div class="legline"></div>
        <div class="legtxt ${leg.approx?"approx":""}">
        <b>${metres(leg.distance)}</b> · ${mins(leg.duration)} walk${leg.approx?" (estimate)":""}
        </div></div>`;
    }
  });
  el.innerHTML = html;
}
