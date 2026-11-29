/* Drop a pin for anything OpenStreetMap doesn't know about. */
import { $ } from "../../lib/dom.js";
import { uid } from "../../core/state.js";
import { map } from "../../map/map.js";
import { selectTab } from "../render/tabs.js";
import { addStop } from "../../app/actions.js";

export function bindPin(){
  let pinMode = false;
  function setPinMode(on){
    pinMode = on;
    $("btnPin").textContent = on ? "Now tap the map" : "Add a spot";
    map.getContainer().style.cursor = on ? "crosshair" : "";
  }
  $("btnPin").onclick = () => setPinMode(!pinMode);
  map.on("click", e => {
    if (!pinMode) return;
    const name = prompt("What's this place called?");
    setPinMode(false);
    if (!name || !name.trim()) return;
    addStop({ id:"manual/"+uid(), name:name.trim(), lat:e.latlng.lat, lon:e.latlng.lng,
      kind:1, address:"Added by hand" });
    selectTab("crawl");
  });
}
