// Writes a GeoJSON layer of places near traced routes, for QGIS and for the explore page.
// Authoring time only. Needs Node and a network the first time; answers are saved and reused.
// Run: node scripts/nearby-places.mjs <route group>... [--feet 500]     one or more routes
//      node scripts/nearby-places.mjs all [--feet 500]                    every traced route
// Only a box (four numbers) around a cluster of nearby routes is sent to the map service, one question at a time.
// Saved answers live in qgis/layers/nearby-raw/ (not committed); delete one to fetch it again.
// Map data: (c) OpenStreetMap contributors, Open Database License. Read lib/nearby-places.mjs
// before trusting what it says.
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { overpass } from "../lib/overpass.mjs";
import { KINDS, clusterLines, mergeNearby, nearbyLayer, overpassQuery, widen } from "../lib/nearby-places.mjs";

const root = fileURLToPath(new URL("../", import.meta.url));
const args = process.argv.slice(2);
const fi = args.indexOf("--feet");
const feet = fi >= 0 ? Number(args[fi + 1]) : 500;
let groups = args.filter((a, i) => !a.startsWith("--") && args[i - 1] !== "--feet");
if (!groups.length) {
  console.error("usage: node scripts/nearby-places.mjs <route group>... | all [--feet 500]");
  process.exit(2);
}
if (groups[0] === "all") groups = readdirSync(`${root}data/routes`).filter((f) => f.endsWith(".geojson")).map((f) => f.replace(".geojson", ""));

const rawDir = `${root}qgis/layers/nearby-raw/`;
mkdirSync(rawDir, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// One saved answer per cluster of nearby routes (a handful of questions for all routes, not one each).
async function fetchCluster(c, i) {
  const file = `${rawDir}cluster-${String(i).padStart(2, "0")}-${c.ids[0]}.json`;
  if (existsSync(file)) return JSON.parse(readFileSync(file, "utf8")).elements;
  console.log(`asking for cluster ${i + 1} (${c.ids.length} routes)`);
  const json = await overpass(overpassQuery(widen(c.bbox, Math.max(feet, 500))), { log: (m) => console.log("  " + m) });
  writeFileSync(file, JSON.stringify(json));
  await sleep(3000);
  return json.elements;
}

const lines = Object.fromEntries(groups.map((g) => [g, JSON.parse(readFileSync(`${root}data/routes/${g}.geojson`, "utf8")).geometry.coordinates]));
const clusters = clusterLines(groups.map((id) => ({ id, line: lines[id] })));
console.log(`${groups.length} routes in ${clusters.length} map-service questions`);
const layers = [];
for (const [i, c] of clusters.entries()) {
  const elements = await fetchCluster(c, i);
  for (const group of c.ids) {
    const layer = nearbyLayer(elements, lines[group], feet, group);
    layers.push(layer);
    const n = (k) => layer.features.filter((f) => f.properties.kind === k).length;
    console.log(`${group.padEnd(28)} ${String(layer.features.length).padStart(4)} places  ` + Object.keys(KINDS).map((k) => `${k} ${n(k)}`).join(", "));
  }
}
const merged = mergeNearby(layers);
mkdirSync(`${root}qgis/layers/`, { recursive: true });
writeFileSync(`${root}qgis/layers/nearby.geojson`, JSON.stringify(merged));
console.log(`${merged.features.length} places within ${feet} feet of ${groups.length} route(s)`);
