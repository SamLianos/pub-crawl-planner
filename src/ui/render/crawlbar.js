/* Crawl picker, name, date and start time, plus the labels that echo the name. */
import { $ } from "../../lib/dom.js";
import { esc } from "../../lib/format.js";
import { state, active } from "../../core/state.js";

export const settingsLabelFor = c =>
  `${c.name} · ${c.stops.length} ${c.stops.length===1?"stop":"stops"}`;

export function renderCrawlBar(){
  const c = active(); if (!c) return;
  $("crawlPick").innerHTML = state.crawls.map(x =>
    `<option value="${x.id}" ${x.id===c.id?"selected":""}>${esc(x.name)} · ${x.stops.length} stops</option>`).join("");
  $("crawlName").value = c.name;
  $("crawlDate").value = c.date || "";
  $("crawlStart").value = c.start || "19:00";
  $("tagline").textContent = c.name;
  $("settingsLabel").textContent = settingsLabelFor(c);
}
