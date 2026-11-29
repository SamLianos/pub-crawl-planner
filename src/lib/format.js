/* Pure formatting helpers. No DOM, no state, so they are unit tested. */

export const metres = m => m == null ? "—" : (m < 950 ? Math.round(m/10)*10+" m" : (m/1000).toFixed(1)+" km");

export function mins(s){
  if (s == null) return "—";
  const m = Math.round(s/60);
  return m < 60 ? m+" min" : Math.floor(m/60)+"h "+String(m%60).padStart(2,"0");
}

export function clock(totalMin){
  let m = ((Math.round(totalMin) % 1440) + 1440) % 1440;
  const h24 = Math.floor(m/60), mm = String(m%60).padStart(2,"0");
  const ap = h24 < 12 ? "am" : "pm";
  const h = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h}:${mm} ${ap}`;
}

export const esc = s => String(s ?? "").replace(/[&<>"']/g,c=>
  ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

/* Today's date as YYYY-MM-DD in the device's local time zone. */
export function localIsoDate(d = new Date()){
  return new Date(d.getTime() - d.getTimezoneOffset()*60000).toISOString().slice(0,10);
}
