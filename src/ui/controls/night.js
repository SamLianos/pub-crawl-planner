import { $ } from "../../lib/dom.js";
import { openNight, closeNight, nightStep, isNightOpen, keepAwake } from "../render/night.js";

export function bindNight(){
  /* a wake lock is dropped whenever the page is hidden, so take it back on return */
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible" && isNightOpen()) keepAwake(true);
  });
  $("btnStart").onclick = openNight;
  $("nightExit").onclick = closeNight;
  $("nightPrev").onclick = () => nightStep(-1);
  $("nightGo").onclick = () => nightStep(1);
  document.addEventListener("keydown", e => {
    if (!isNightOpen()) return;
    if (e.key === "Escape") closeNight();
    if (e.key === "ArrowRight") nightStep(1);
    if (e.key === "ArrowLeft") nightStep(-1);
  });
}
