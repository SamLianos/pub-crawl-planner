import { $ } from "../../lib/dom.js";

export function selectTab(which){
  const find = which === "find";
  $("tabFind").setAttribute("aria-selected",find);
  $("tabCrawl").setAttribute("aria-selected",!find);
  $("paneFind").classList.toggle("on",find);
  $("paneCrawl").classList.toggle("on",!find);
}
