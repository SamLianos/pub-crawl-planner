import { DARES, TRIVIA, LIKELY } from "../data/games.js";

export const pick = a => a[Math.floor(Math.random()*a.length)];

export function rollGame(t){
  if (t === "trivia"){ const q = pick(TRIVIA); return { t, x:q[0], a:q[1] }; }
  if (t === "dare")   return { t, x:pick(DARES) };
  if (t === "likely") return { t, x:pick(LIKELY) };
  return { t };
}
