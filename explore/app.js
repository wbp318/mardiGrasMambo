// The explore page: every QGIS layer on one map, with the same colors, cards and views as the phone project.
// Reads window.EXPLORE from data.js (built by scripts/build-explore.mjs). No network but the map tiles.
const D = window.EXPLORE;
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

const EV = {
  confirmed: ["#1b7f3b", "Confirmed on a page the organizer, city or transit authority runs"],
  reported: ["#1971c2", "Reported by tourism or news, not yet by the organizer"],
  expected: ["#868e96", "Expected: no date posted yet, so this is the usual slot"],
};
const RANK = { confirmed: 0, reported: 1, expected: 2 };
const START = [[29.915, -90.12], [29.975, -90.045]]; // New Orleans, Uptown to the Quarter
const state = { sw: new Set(), route: null, feet: 1500, ev: new Set(Object.keys(EV)), kinds: new Set(), dots: true, routes: true, walking: false, regions: true };

const map = L.map("map", { preferCanvas: true }).fitBounds(START);
L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19, attribution: "&copy; OpenStreetMap contributors" }).addTo(map);

// Data joins
const routeLine = new Map(D.routes.features.map((f) => [f.properties.group, f]));
const paradesByGroup = new Map();
for (const p of D.paradeRoutes) paradesByGroup.set(p.group, [...(paradesByGroup.get(p.group) ?? []), p]);
const when = (p) => `${esc(p.date ?? "no date yet")}${p.time ? ", " + esc(p.time) : p.usualTime ? ", no time posted yet, usually " + esc(p.usualTime) + " (past seasons)" : ", time not posted yet"}`;
const paradeCard = (p) => `<b>${esc(p.name)}</b>${esc(p.place)}<br>${when(p)}<br><i>${EV[p.evidence][1]}</i>`;

// Region boxes
const regionLayer = L.geoJSON(D.regions, {
  style: { color: "#5b2c83", weight: 1.5, dashArray: "6 5", fill: false },
  onEachFeature: (f, l) => l.bindTooltip(esc(f.properties.name), { sticky: true }),
}).addTo(map);

// Parade routes: one line per route, colored by the most certain parade on it that passes the filter
let routeLayer = null;
function drawRoutes() {
  if (routeLayer) map.removeLayer(routeLayer);
  routeLayer = null;
  if (!state.routes) return;
  const lines = [];
  for (const [g, list] of paradesByGroup) {
    const shown = list.filter((p) => state.ev.has(p.evidence));
    const f = routeLine.get(g);
    if (!shown.length || !f) continue;
    const best = shown.reduce((a, b) => (RANK[b.evidence] < RANK[a.evidence] ? b : a));
    lines.push({ ...f, properties: { group: g, evidence: best.evidence, shown } });
  }
  routeLayer = L.geoJSON({ type: "FeatureCollection", features: lines }, {
    style: (f) => {
      const on = state.route === f.properties.group;
      return { color: EV[f.properties.evidence][0], weight: on ? 8 : 4, opacity: state.route && !on ? 0.3 : 0.9, lineCap: "round" };
    },
    onEachFeature: (f, l) => {
      l.bindPopup(`<div class="pop">${f.properties.shown.map(paradeCard).join("<hr>")}<br><button type="button" data-pick="${esc(f.properties.group)}">Everything about this route</button></div>`);
      l.on("click", (e) => L.DomEvent.stopPropagation(e));
    },
  }).addTo(map);
  routeLayer.bringToBack?.();
}

// Parade dots. A parade with a traced route sits at the start of its route; one without sits at its town, so several can
// share one dot. One dot per place then: a count on it, and a tap lists every parade there.
let dotLayer = null;
function drawDots() {
  if (dotLayer) map.removeLayer(dotLayer);
  dotLayer = null;
  if (!state.dots) return;
  const at = new Map();
  for (const f of D.parades.features) {
    const p = f.properties;
    if (!state.ev.has(p.evidence) || (state.route && p.group !== state.route)) continue;
    const k = f.geometry.coordinates.join(",");
    at.set(k, [...(at.get(k) ?? []), f]);
  }
  dotLayer = L.layerGroup();
  for (const list of at.values()) {
    const [lon, lat] = list[0].geometry.coordinates;
    const best = list.reduce((a, b) => (RANK[b.properties.evidence] < RANK[a.properties.evidence] ? b : a)).properties.evidence;
    const m = L.circleMarker([lat, lon], { radius: list.length > 1 ? 10 : 6, color: "#fff", weight: 1.5, fillColor: EV[best][0], fillOpacity: 0.95 });
    const cards = list.map((f) => `${paradeCard(f.properties)}<br>${f.properties.group ? `<button type="button" data-pick="${esc(f.properties.group)}">Show its route</button>` : "No traced route yet"}`).join("<hr>");
    m.bindPopup(`<div class="pop">${list.length > 1 ? `<b>${list.length} parades here</b><hr>` : ""}${cards}</div>`, { maxHeight: 280 });
    if (list.length > 1) m.bindTooltip(String(list.length), { permanent: true, direction: "center", className: "count" });
    m.addTo(dotLayer);
  }
  dotLayer.addTo(map);
}

// Places near routes
let nearLayer = null;
function drawNear() {
  if (nearLayer) map.removeLayer(nearLayer);
  nearLayer = L.geoJSON(D.nearby, {
    pointToLayer: (f, ll) => L.circleMarker(ll, { radius: 5, color: "#fff", weight: 1, fillColor: D.kinds[f.properties.kind].color, fillOpacity: 0.95 }),
    filter: (f) => {
      const p = f.properties;
      if (!state.kinds.has(p.kind) || state.sw.has(p.kind) || p.feetFromRoute > state.feet) return false;
      return !state.route || p.routes.split(", ").includes(state.route);
    },
    onEachFeature: (f, l) => {
      const p = f.properties;
      const link = p.lookup && p.lookup.startsWith("https://www.google.com/maps/") ? `<br><a href="${esc(p.lookup)}" target="_blank" rel="noopener noreferrer">Check hours and open or closed on Google Maps</a>` : "<br>No name to look up on Google Maps";
      l.bindPopup(`<div class="pop"><b>${esc(p.name ?? "No name on the map")}</b>${esc(p.kindLabel)}${p.cuisine ? ", " + esc(p.cuisine) : ""}<br>${p.address ? esc(p.address) + "<br>" : ""}${p.feetFromRoute} feet from ${esc(p.routes)}<br>Hours: ${p.hours ? esc(p.hours) + " (from the map, may be out of date)" : "not listed on the map"}${link}<br><small>OpenStreetMap, volunteer-edited: a place may have closed. Open or closed now is not known here.</small></div>`);
    },
  }).addTo(map);
}

// Statewide places: every bar, liquor store, gentlemen's club, smoke shop and dispensary the map lists in the state, near a route or not.
// The data is a separate file (statewide.js), fetched the first time one is ticked.
const SW_KINDS = ["stripclub", "poker", "jazz", "comedy", "bar", "liquor", "smoke", "dispensary"];
let swData = null;
let swLoading = null;
function loadStatewide() {
  if (swData) return Promise.resolve(swData);
  swLoading ??= new Promise((resolve, reject) => {
    const sc = document.createElement("script");
    sc.src = "statewide.js";
    sc.onload = () => { swData = window.EXPLORE_STATEWIDE; resolve(swData); };
    sc.onerror = () => reject(new Error("statewide.js is not here"));
    document.head.append(sc);
  });
  return swLoading;
}
let swLayer = null;
function drawStatewide() {
  if (swLayer) map.removeLayer(swLayer);
  swLayer = null;
  if (!swData || !state.sw.size) return;
  swLayer = L.layerGroup();
  for (const p of swData.places) {
    if (!state.sw.has(p.kind)) continue;
    const link = p.lookup && p.lookup.startsWith("https://www.google.com/maps/") ? `<br><a href="${esc(p.lookup)}" target="_blank" rel="noopener noreferrer">Check hours and open or closed on Google Maps</a>` : "<br>No name to look up on Google Maps";
    L.circleMarker([p.lat, p.lon], { radius: 5, color: "#fff", weight: 1, fillColor: D.kinds[p.kind].color, fillOpacity: 0.95 })
      .bindPopup(`<div class="pop"><b>${esc(p.name ?? "No name on the map")}</b>${esc(p.kindLabel)}<br>${p.address ? esc(p.address) + "<br>" : ""}Hours: ${p.hours ? esc(p.hours) + " (from the map, may be out of date)" : "not listed on the map"}${link}<br><small>${p.note ? esc(p.note) : "OpenStreetMap, volunteer-edited: a place may have closed. Open or closed now is not known here."}</small></div>`, { maxHeight: 280 })
      .addTo(swLayer);
  }
  swLayer.addTo(map);
}
for (const k of SW_KINDS) {
  if (!D.kinds[k]) continue;
  const lab = document.createElement("label");
  lab.innerHTML = `<span class="dot" style="background:${D.kinds[k].color}"></span><input type="checkbox" data-sw="${k}"> ${esc(D.kinds[k].label)} <small data-sw-count="${k}"></small>`;
  $("statewide").append(lab);
}
document.querySelectorAll("[data-sw]").forEach((c) => c.addEventListener("change", async () => {
  c.checked ? state.sw.add(c.dataset.sw) : state.sw.delete(c.dataset.sw);
  try {
    await loadStatewide();
    for (const x of document.querySelectorAll("[data-sw-count]")) x.textContent = swData.places.filter((p) => p.kind === x.dataset.swCount).length;
    $("sw-note").textContent = `${swData.places.length} places across the state, from the map as of ${swData.built}. Volunteer-edited: places may be missing, moved or closed.`;
  } catch (e) {
    c.checked = false;
    state.sw.delete(c.dataset.sw);
    $("sw-note").textContent = "The statewide places are not included in this copy of the page.";
  }
  redraw();
}));

// Walking paths
let walkLayer = null;
function drawWalking() {
  if (walkLayer) map.removeLayer(walkLayer);
  walkLayer = null;
  if (!state.walking && !state.route) return;
  walkLayer = L.geoJSON(D.walking, {
    style: { color: "#212529", weight: 3, dashArray: "6 6", opacity: 0.9 },
    filter: (f) => !state.route || f.properties.route === state.route,
    onEachFeature: (f, l) => {
      const p = f.properties;
      l.bindPopup(`<div class="pop"><b>${esc(p.direction)}</b>${p.name ? esc(p.name) + "<br>" : ""}${p.feet} feet, about ${p.minutes} min on foot<br><small>${esc(p.note)}</small></div>`);
    },
  }).addTo(map);
}

function redraw() { drawRoutes(); drawDots(); drawNear(); drawWalking(); drawStatewide(); }

// Everything about one route
function routePanel(group) {
  const el = $("route-panel");
  el.hidden = !group;
  if (!group) return;
  const list = [...(paradesByGroup.get(group) ?? [])].sort((a, b) => String(a.date ?? "9").localeCompare(String(b.date ?? "9")));
  const places = D.nearby.features.filter((f) => f.properties.routes.split(", ").includes(group) && f.properties.feetFromRoute <= state.feet);
  const counts = Object.entries(D.kinds).filter(([k]) => state.kinds.has(k)).map(([k, v]) => [v.label, places.filter((f) => f.properties.kind === k).length]).filter(([, n]) => n);
  const paths = D.walking.features.filter((f) => f.properties.route === group).map((f) => f.properties);
  const line = routeLine.get(group)?.properties;
  el.innerHTML = `<h2>${esc(group)}</h2>
    <div class="sure">${esc(line?.town ?? "")}${line ? `, ${line.miles} miles, ${line.review === "developer-reviewed" ? "reviewed by a developer" : "unreviewed trace"}` : ""}</div>
    <h3>Parades on this route</h3>
    <ul>${list.map((p) => `<li><b>${esc(p.name)}</b><br>${when(p)}<div class="sure">${EV[p.evidence][1]}</div></li>`).join("") || "<li>None</li>"}</ul>
    <h3>Near the route (within ${state.feet} feet, the kinds you have ticked)</h3>
    <div>${counts.map(([l, n]) => `${esc(l)}: ${n}`).join("<br>") || "Nothing listed"}</div>
    <h3>Getting there on foot</h3>
    <ul>${paths.map((p) => `<li>${esc(p.direction)}${p.name ? ": " + esc(p.name) : ""}<div class="sure">${p.feet} feet, about ${p.minutes} min</div></li>`).join("") || "<li>No path found</li>"}</ul>
    <button type="button" id="clear">Show everything again</button>`;
  $("clear").addEventListener("click", () => pickRoute(null));
}

function pickRoute(group) {
  state.route = group;
  redraw();
  routePanel(group);
  if (group) {
    const f = routeLine.get(group);
    if (f) map.fitBounds(L.geoJSON(f).getBounds().pad(0.25));
    map.closePopup();
  }
}
map.on("click", () => { if (state.route) pickRoute(null); });
document.addEventListener("click", (e) => { const b = e.target.closest("[data-pick]"); if (b) pickRoute(b.dataset.pick); });

// Panel: kinds, counts
for (const [group, el] of [["Services", $("near-services")], ["Drinks", $("near-drinks")], ["Nightlife and food", $("near-food")], ["Smoke and cannabis", $("near-smoke")]]) {
  for (const [k, v] of Object.entries(D.kinds).filter(([, v]) => v.group === group)) {
    const n = D.nearby.features.filter((f) => f.properties.kind === k).length;
    const lab = document.createElement("label");
    lab.innerHTML = `<span class="dot" style="background:${v.color}"></span><input type="checkbox" data-kind="${k}"> ${esc(v.label)} <small>${n}</small>`;
    el.append(lab);
  }
}
for (const ev of Object.keys(EV)) $("n-" + ev).textContent = D.parades.features.filter((f) => f.properties.evidence === ev).length;
$("n-walking").textContent = D.walking.features.length || "";
if (!D.nearby.features.length) { $("near-services").hidden = $("near-drinks").hidden = $("near-food").hidden = $("near-smoke").hidden = $("feet").parentElement.hidden = true; }
if (!D.walking.features.length) $("l-walking").closest("fieldset").hidden = true;

const dotBox = document.createElement("label");
dotBox.innerHTML = '<input type="checkbox" id="l-dots" checked> Show parade dots';
document.querySelector("[data-ev=expected]").closest("fieldset").append(dotBox);

function syncBoxes() {
  document.querySelectorAll("[data-ev]").forEach((c) => (c.checked = state.ev.has(c.dataset.ev)));
  document.querySelectorAll("[data-kind]").forEach((c) => (c.checked = state.kinds.has(c.dataset.kind)));
  $("l-routes").checked = state.routes;
  $("l-dots").checked = state.dots;
  $("l-walking").checked = state.walking;
  $("l-regions").checked = state.regions;
  state.regions ? regionLayer.addTo(map) : map.removeLayer(regionLayer);
}
document.querySelectorAll("[data-ev]").forEach((c) => c.addEventListener("change", () => { c.checked ? state.ev.add(c.dataset.ev) : state.ev.delete(c.dataset.ev); redraw(); if (state.route) routePanel(state.route); }));
document.querySelectorAll("[data-kind]").forEach((c) => c.addEventListener("change", () => { c.checked ? state.kinds.add(c.dataset.kind) : state.kinds.delete(c.dataset.kind); redraw(); }));
$("l-routes").addEventListener("change", (e) => { state.routes = e.target.checked; redraw(); });
$("l-dots").addEventListener("change", (e) => { state.dots = e.target.checked; redraw(); });
$("l-walking").addEventListener("change", (e) => { state.walking = e.target.checked; redraw(); });
$("l-regions").addEventListener("change", (e) => { state.regions = e.target.checked; syncBoxes(); });
$("feet").addEventListener("input", (e) => { state.feet = Number(e.target.value); $("feet-out").textContent = state.feet; drawNear(); if (state.route) routePanel(state.route); });

// Views: one tap each, the same as the phone project's map themes
const SERVICES = Object.keys(D.kinds).filter((k) => D.kinds[k].group === "Services");
const DRINKS = Object.keys(D.kinds).filter((k) => D.kinds[k].group === "Drinks");
const FOOD = Object.keys(D.kinds).filter((k) => D.kinds[k].group === "Nightlife and food");
const SMOKE = Object.keys(D.kinds).filter((k) => D.kinds[k].group === "Smoke and cannabis");
const THEMES = {
  "Everything": { kinds: [...SERVICES, ...DRINKS], dots: true, routes: true, walking: false },
  "Routes only": { kinds: [], dots: false, routes: true, walking: false },
  "Parades only": { kinds: [], dots: true, routes: false, walking: false },
  "Walking plan": { kinds: SERVICES, dots: false, routes: true, walking: false },
  "Getting there": { kinds: SERVICES, dots: true, routes: true, walking: true },
  "Drinks and fuel": { kinds: DRINKS, dots: false, routes: true, walking: false },
  "Food and nightlife": { kinds: FOOD, dots: false, routes: true, walking: false },
  "Smoke and cannabis": { kinds: SMOKE, dots: false, routes: true, walking: false },
};
for (const [name, t] of Object.entries(THEMES)) {
  if (name === "Getting there" && !D.walking.features.length) continue;
  const b = document.createElement("button");
  b.type = "button";
  b.textContent = name;
  b.setAttribute("aria-pressed", "false");
  b.addEventListener("click", () => {
    state.kinds = new Set(t.kinds); state.dots = t.dots; state.routes = t.routes; state.walking = t.walking; state.ev = new Set(Object.keys(EV));
    document.querySelectorAll("#themes button").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    syncBoxes(); redraw();
  });
  $("themes").append(b);
}

// Jump to
const jump = $("jump");
jump.innerHTML = '<option value="start">New Orleans, Uptown to the Quarter</option>' + D.regions.features.map((f, i) => `<option value="${i}">${esc(f.properties.name)}</option>`).sort().join("");
jump.addEventListener("change", () => { map.fitBounds(jump.value === "start" ? START : L.geoJSON(D.regions.features[Number(jump.value)]).getBounds()); });

// Search
const index = [
  ...D.parades.features.map((f) => ({ label: f.properties.name, sub: f.properties.place, group: f.properties.group, at: [f.geometry.coordinates[1], f.geometry.coordinates[0]] })),
  ...D.routes.features.map((f) => ({ label: f.properties.group, sub: "route, " + f.properties.town, group: f.properties.group })),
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
    b.addEventListener("click", () => (r.group ? pickRoute(r.group) : map.flyTo(r.at, 15)));
    li.append(b);
    ul.append(li);
  }
});

$("help-open").addEventListener("click", () => $("help").showModal());
for (const k of ["toilets", "medical", "transit", "bar"]) state.kinds.add(k);
syncBoxes();
redraw();
