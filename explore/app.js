// The explore page: every QGIS layer on one map, with the same colours and the same rules.
// Reads window.EXPLORE from data.js (built by scripts/build-explore.mjs). No network but the map tiles.
const D = window.EXPLORE;
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

const map = L.map("map", { zoomControl: true }).setView([30.2, -90.6], 7);
L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19, attribution: "&copy; OpenStreetMap contributors" }).addTo(map);

const EV = { confirmed: ["#1b7f3b", "Confirmed on an organizer, city or transit page"], reported: ["#1971c2", "Reported by tourism or news"], expected: ["#868e96", "Expected from the usual slot"] };
const REVIEW = { "developer-reviewed": "#1b7f3b", unreviewed: "#d9480f" };
const state = { route: null, feet: 500, ev: new Set(Object.keys(EV)), kinds: new Set(), regions: true, routes: true };

// Regions
const regionLayer = L.geoJSON(D.regions, {
  style: { color: "#5b2c83", weight: 1.5, dashArray: "6 5", fill: false },
  onEachFeature: (f, l) => l.bindTooltip(esc(f.properties.name), { sticky: true }),
}).addTo(map);

// Routes
let routeLayer;
function routeStyle(f) {
  const on = state.route === f.properties.group;
  return { color: REVIEW[f.properties.review] ?? "#d9480f", weight: on ? 7 : 4, opacity: state.route && !on ? 0.35 : 0.9 };
}
routeLayer = L.geoJSON(D.routes, {
  style: routeStyle,
  onEachFeature: (f, l) => {
    const p = f.properties;
    l.bindPopup(`<div class="pop"><b>${esc(p.group)}</b>${esc(p.town)}<br>${p.miles} miles, ${p.legs} legs<br>${p.review === "developer-reviewed" ? "Reviewed by a developer" : "Unreviewed trace"}<br>${esc(p.parades)}</div>`);
    l.on("click", (e) => { L.DomEvent.stopPropagation(e); pickRoute(p.group); });
  },
}).addTo(map);

// Parades
// A GeoJSON layer's filter is read once, so the parade layer is rebuilt when a box changes.
let paradeLayerNow = null;
function drawParades() {
  if (paradeLayerNow) map.removeLayer(paradeLayerNow);
  paradeLayerNow = L.geoJSON(D.parades, {
    pointToLayer: (f, ll) => L.circleMarker(ll, { radius: 6, color: "#fff", weight: 1.5, fillColor: EV[f.properties.evidence][0], fillOpacity: 0.95 }),
    filter: (f) => state.ev.has(f.properties.evidence),
    onEachFeature: (f, l) => {
      const p = f.properties;
      l.bindPopup(`<div class="pop"><b>${esc(p.name)}</b>${esc(p.place)}<br>${esc(p.date ?? "no date yet")}${p.time ? ", " + esc(p.time) : ""}<br><i>${EV[p.evidence][1]}</i></div>`);
    },
  }).addTo(map);
}

// Places near routes
let nearLayer = null;
function drawNear() {
  if (nearLayer) map.removeLayer(nearLayer);
  nearLayer = L.geoJSON(D.nearby, {
    pointToLayer: (f, ll) => L.circleMarker(ll, { radius: 5, color: "#fff", weight: 1, fillColor: D.kinds[f.properties.kind].color, fillOpacity: 0.95 }),
    filter: (f) => {
      const p = f.properties;
      if (!state.kinds.has(p.kind) || p.feetFromRoute > state.feet) return false;
      return !state.route || p.routes.split(", ").includes(state.route);
    },
    onEachFeature: (f, l) => {
      const p = f.properties;
      l.bindPopup(`<div class="pop"><b>${esc(p.name ?? p.kindLabel)}</b>${esc(p.kindLabel)}<br>${p.feetFromRoute} feet from ${esc(p.routes)}<br><small>OpenStreetMap, volunteer-edited</small></div>`);
    },
  }).addTo(map);
}

// Panel
for (const [group, el] of [["Services", $("near-services")], ["Drinks", $("near-drinks")]]) {
  for (const [k, v] of Object.entries(D.kinds).filter(([, v]) => v.group === group)) {
    const n = D.nearby.features.filter((f) => f.properties.kind === k).length;
    const lab = document.createElement("label");
    lab.innerHTML = `<span class="dot" style="background:${v.color}"></span><input type="checkbox" data-kind="${k}"> ${esc(v.label)} <small>${n}</small>`;
    el.append(lab);
  }
}
for (const ev of Object.keys(EV)) $("n-" + ev).textContent = D.parades.features.filter((f) => f.properties.evidence === ev).length;
if (!D.nearby.features.length) { $("near-services").hidden = $("near-drinks").hidden = $("feet").parentElement.hidden = true; }

document.querySelectorAll("[data-ev]").forEach((c) => c.addEventListener("change", () => { c.checked ? state.ev.add(c.dataset.ev) : state.ev.delete(c.dataset.ev); drawParades(); }));
document.querySelectorAll("[data-kind]").forEach((c) => c.addEventListener("change", () => { c.checked ? state.kinds.add(c.dataset.kind) : state.kinds.delete(c.dataset.kind); drawNear(); }));
$("l-regions").addEventListener("change", (e) => e.target.checked ? regionLayer.addTo(map) : map.removeLayer(regionLayer));
$("l-routes").addEventListener("change", (e) => e.target.checked ? routeLayer.addTo(map) : map.removeLayer(routeLayer));
$("feet").addEventListener("input", (e) => { state.feet = Number(e.target.value); $("feet-out").textContent = state.feet; drawNear(); });

function pickRoute(group) {
  state.route = group;
  routeLayer.setStyle(routeStyle);
  const f = D.routes.features.find((x) => x.properties.group === group);
  if (f) map.fitBounds(L.geoJSON(f).getBounds().pad(0.2));
  const note = $("route-note");
  note.hidden = !group;
  if (group) note.innerHTML = `Showing places near <b>${esc(group)}</b>. <button type="button" id="clear">Clear</button>`;
  $("clear")?.addEventListener("click", () => pickRoute(null));
  drawNear();
}
map.on("click", () => { if (state.route) pickRoute(null); });

// Search
const index = [
  ...D.parades.features.map((f) => ({ label: f.properties.name, sub: f.properties.place, at: [f.geometry.coordinates[1], f.geometry.coordinates[0]] })),
  ...D.routes.features.map((f) => ({ label: f.properties.group, sub: "route, " + f.properties.town, route: f.properties.group })),
];
$("search").addEventListener("input", (e) => {
  const q = e.target.value.trim().toLowerCase();
  const ul = $("results");
  ul.replaceChildren();
  if (q.length < 2) return;
  for (const r of index.filter((r) => (r.label + " " + r.sub).toLowerCase().includes(q)).slice(0, 12)) {
    const li = document.createElement("li");
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = `${r.label} (${r.sub})`;
    b.addEventListener("click", () => (r.route ? pickRoute(r.route) : map.flyTo(r.at, 15)));
    li.append(b);
    ul.append(li);
  }
});

$("help-open").addEventListener("click", () => $("help").showModal());
drawParades();
// Start with a few kinds on so the layer is not empty; the rest are one click away.
for (const k of ["toilets", "medical", "bar"]) { const c = document.querySelector(`[data-kind="${k}"]`); if (c) { c.checked = true; state.kinds.add(k); } }
drawNear();
map.fitBounds(L.geoJSON(D.regions).getBounds());
