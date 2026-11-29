import { esc } from "./format.js";

export const $ = id => document.getElementById(id);

/* Show (or clear, with an empty message) a notice in one of the notice slots. */
export const notice = (where,msg) => { $(where).innerHTML = msg ? `<div class="notice">${esc(msg)}</div>` : ""; };
