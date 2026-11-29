/* The Leaflet map, its three layers, and everything drawn onto it. */
import L from "leaflet";
import { BRISBANE, TILE_URL, TILE_ATTRIBUTION, DEFAULT_STAY } from "../config.js";
import { esc, clock } from "../lib/format.js";
import { state, stops, inCrawl } from "../core/state.js";
import { schedule } from "../core/schedule.js";
import { KIND_LABEL } from "../core/venues.js";

export const map = L.map("map").setView(BRISBANE,15);
L.tileLayer(TILE_URL,{ maxZoom:19, attribution:TILE_ATTRIBUTION }).addTo(map);

export const layerResults = L.layerGroup().addTo(map);
export const layerStops   = L.layerGroup().addTo(map);
export const layerRoute   = L.layerGroup().addTo(map);

export function drawResultMarkers(list){
  layerResults.clearLayers();
  list.forEach(v => {
    L.marker([v.lat,v.lon],{icon:L.divIcon({className:"",html:'<div class="dot"></div>',
      iconSize:[13,13],iconAnchor:[7,7]})}).addTo(layerResults)
      .bindPopup(`<span class="pnm">${esc(v.name)}</span>
        <span class="psub">${KIND_LABEL[v.kind]}${v.address?" · "+esc(v.address):""}</span>
        ${inCrawl(v.id)?`<button class="btn ghost" data-rmmap="${v.id}">Remove from crawl</button>`
          :`<button class="btn" data-addmap="${v.id}">Add to crawl</button>`}`);
  });
}

export function drawStops(){
  layerStops.clearLayers();
  const sch = schedule();
  stops().forEach((v,i) => {
    L.marker([v.lat,v.lon],{zIndexOffset:500,icon:L.divIcon({className:"",
      html:`<div class="numpin">${i+1}</div>`,iconSize:[32,32],iconAnchor:[16,16]})})
      .addTo(layerStops)
      .bindPopup(`<span class="pnm">${i+1}. ${esc(v.name)}</span>
        <span class="psub">${clock(sch[i].arrive)} · ${v.stay ?? DEFAULT_STAY} min</span>
        ${v.notes?`<span class="psub">${esc(v.notes)}</span>`:""}
        <button class="btn ghost" data-rmmap="${v.id}">Remove from crawl</button>`);
  });
}

export function drawRoute(){
  layerRoute.clearLayers();
  if (state.route?.coords?.length){
    L.polyline(state.route.coords,{color:"#0D1A15",weight:9,opacity:.85}).addTo(layerRoute);
    L.polyline(state.route.coords,{color:"#F0A93C",weight:4,opacity:.95}).addTo(layerRoute);
  } else if (stops().length > 1){
    L.polyline(stops().map(v=>[v.lat,v.lon]),
      {color:"#9C8148",weight:3,opacity:.6,dashArray:"6 8"}).addTo(layerRoute);
  }
}

export function fitAll(){
  const pts = stops().map(v=>[v.lat,v.lon]);
  if (state.route?.coords) pts.push(...state.route.coords);
  if (pts.length) map.fitBounds(L.latLngBounds(pts),{padding:[50,50],maxZoom:17});
}
