/* Sharing. The whole crawl travels inside the link itself: no server, no accounts.
   Compressed with the browser's own deflate where available, so a ten stop crawl
   with notes lands well under typical URL limits.

   Link format (must stay stable, links already sent to mates depend on it):
     #c1=<base64url of JSON>            no compression available
     #c2=<base64url of deflate-raw JSON>                                  */
import { DEFAULT_STAY } from "../config.js";
import { byId } from "./venues.js";
import { state, active, uid } from "./state.js";
import { save } from "./storage.js";

export function packCrawl(c){
  return { n:c.name, d:c.date, s:c.start,
    p:c.stops.map(v => [v.id, v.name, +v.lat.toFixed(5), +v.lon.toFixed(5),
      v.kind, v.notes || "", v.stay ?? DEFAULT_STAY, v.game || 0]) };
}

export function unpackCrawl(o){
  return { id:uid(), name:o.n || "Shared crawl", date:o.d || "", start:o.s || "19:00",
    stops:(o.p || []).map(r => {
      const known = byId.get(r[0]);
      return { id:r[0], name:r[1], lat:r[2], lon:r[3], kind:r[4] ?? 1,
        address: known ? known.address : "", notes:r[5] || "", stay:r[6] ?? DEFAULT_STAY,
        game: r[7] || null };
    }) };
}

export const b64u = bytes => {
  let s = ""; bytes.forEach(b => s += String.fromCharCode(b));
  return btoa(s).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");
};
export const unb64u = str => {
  const bin = atob(str.replace(/-/g,"+").replace(/_/g,"/"));
  const out = new Uint8Array(bin.length);
  for (let i=0;i<bin.length;i++) out[i] = bin.charCodeAt(i);
  return out;
};

export async function squeeze(str){
  const raw = new TextEncoder().encode(str);
  if (typeof CompressionStream === "undefined") return { tag:"1", bytes:raw };
  try{
    const cs = new CompressionStream("deflate-raw");
    const w = cs.writable.getWriter(); w.write(raw); w.close();
    return { tag:"2", bytes:new Uint8Array(await new Response(cs.readable).arrayBuffer()) };
  }catch(e){ return { tag:"1", bytes:raw }; }
}
export async function unsqueeze(tag, bytes){
  if (tag === "1") return new TextDecoder().decode(bytes);
  const ds = new DecompressionStream("deflate-raw");
  const w = ds.writable.getWriter(); w.write(bytes); w.close();
  return new Response(ds.readable).text();
}

/* Crawl -> link fragment, without the leading "#". */
export async function encodeCrawl(c){
  const { tag, bytes } = await squeeze(JSON.stringify(packCrawl(c)));
  return "c" + tag + "=" + b64u(bytes);
}

/* Link fragment (with or without "#") -> packed crawl object, or null if it isn't one. */
export function matchFragment(hash){
  const m = String(hash || "").match(/^#?c([12])=(.+)$/);
  return m ? { tag:m[1], payload:m[2] } : null;
}
export async function decodeFragment(tag, payload){
  return JSON.parse(await unsqueeze(tag, unb64u(payload)));
}

export async function buildShareLink(){
  const base = location.protocol === "file:"
    ? "https://example.invalid/"     // a local file has no address worth sharing
    : location.origin + location.pathname;
  return base + "#" + await encodeCrawl(active());
}

/* Returns "new", "again", "bad", or null when the address carries no crawl. */
export async function importFromHash(){
  const m = matchFragment(location.hash);
  if (!m) return null;
  try{
    const o = await decodeFragment(m.tag, m.payload);
    const key = m.payload.slice(0,80);
    history.replaceState(null, "", location.pathname + location.search);
    const already = state.crawls.find(c => c.src === key);
    if (already){ state.activeId = already.id; save(); return "again"; }
    const c = unpackCrawl(o); c.src = key;
    state.crawls.push(c); state.activeId = c.id; save();
    return "new";
  }catch(e){
    history.replaceState(null, "", location.pathname + location.search);
    return "bad";
  }
}
