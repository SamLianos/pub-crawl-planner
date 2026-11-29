/* Saved crawls live in the browser's localStorage under the same key the
   single-file version used, so existing users keep everything they made. */
import { STORE, LEGACY_STORE, DEFAULT_STAY } from "../config.js";
import { state, newCrawl } from "./state.js";

export function save(){
  try{ localStorage.setItem(STORE, JSON.stringify({crawls:state.crawls, activeId:state.activeId})); }
  catch(e){}
}

export function load(){
  try{
    const j = JSON.parse(localStorage.getItem(STORE) || "null");
    if (j?.crawls?.length){
      state.crawls = j.crawls;
      state.activeId = j.activeId && j.crawls.some(c=>c.id===j.activeId) ? j.activeId : j.crawls[0].id;
      return;
    }
    const old = JSON.parse(localStorage.getItem(LEGACY_STORE) || "null");
    if (old?.crawl?.length){
      const c = newCrawl("Imported crawl");
      c.stops = old.crawl.map(v => ({...v, notes:"", stay:DEFAULT_STAY}));
      state.crawls = [c]; state.activeId = c.id; save(); return;
    }
  }catch(e){}
  const c = newCrawl("My first crawl");
  state.crawls = [c]; state.activeId = c.id;
}
