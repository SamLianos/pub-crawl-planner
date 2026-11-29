/* The single source of truth for the running app. */
import { localIsoDate } from "../lib/format.js";

export const state = {
  crawls: [], activeId: null,
  route: null, routeKey: null,
  kinds: [true,true,true,true,false],
  query: "", shown: []
};

/* Which stop cards have their notes and game panel expanded. UI only, never saved. */
export const openExtras = new Set();

export const active = () => state.crawls.find(c => c.id === state.activeId);
export const stops = () => active()?.stops || [];
export const inCrawl = id => stops().some(v => v.id === id);
export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2,7);

export function newCrawl(name){
  return { id:uid(), name:name || "Untitled crawl",
    date:localIsoDate(), start:"19:00", stops:[] };
}
