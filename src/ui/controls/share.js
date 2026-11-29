/* The Share button: the phone's share sheet where available, otherwise a copyable link. */
import { $ } from "../../lib/dom.js";
import { active } from "../../core/state.js";
import { buildShareLink } from "../../core/share.js";
import { selectTab } from "../render/tabs.js";

function revealShare(){
  selectTab("crawl");
  $("crawlbar").classList.add("open");
  $("btnSettings").setAttribute("aria-expanded","true");
  $("shareBox").hidden = false;
  requestAnimationFrame(() => $("shareBox").scrollIntoView({ block:"center", behavior:"smooth" }));
}

async function doShare(preferNative){
  const c = active();
  if (!c.stops.length){
    revealShare();
    $("shareUrl").value = "";
    $("shareInfo").textContent = "Add at least one stop before sharing.";
    $("shareInfo").classList.add("warn");
    return;
  }
  const btn = $("btnShareTop"), lbl = btn.querySelector("span");
  btn.disabled = true; lbl.textContent = "Working…";
  try{
    const url = await buildShareLink();
    const local = location.protocol === "file:";
    if (preferNative && navigator.share && !local){
      try{
        await navigator.share({ title:c.name, text:"Here's the crawl:", url });
        return;                                  // handed off to the phone's share sheet
      }catch(e){ /* cancelled or refused, fall through to showing the link */ }
    }
    revealShare();
    $("shareUrl").value = url;
    $("shareUrl").select();
    let msg = `${url.length} characters.`;
    if (local)
      msg = "This copy is running as a local file, so the link won't work for anyone else. Use the hosted version to share.";
    else if (url.length > 2000)
      msg = `${url.length} characters. That's long enough that some apps may cut it off. Trim a few notes if mates report a broken link.`;
    else if (url.length > 1400)
      msg = `${url.length} characters. Getting long, but should still send fine.`;
    try{
      await navigator.clipboard.writeText(url);
      msg = "Link copied to your clipboard. " + msg;
    }catch(e){
      msg = "Copy the link below. " + msg;
    }
    $("shareInfo").textContent = msg;
    $("shareInfo").classList.toggle("warn", url.length > 2000 || local);
  }catch(e){
    revealShare();
    $("shareInfo").textContent = "Couldn't build a link for this crawl.";
  }finally{
    btn.disabled = false; lbl.textContent = "Share";
  }
}

export function bindShare(){
  $("btnShareTop").onclick = () => doShare(true);
  $("shareUrl").onclick = e => e.target.select();
}
