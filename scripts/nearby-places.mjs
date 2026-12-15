// Writes a GeoJSON layer of bars, liquor stores and gas stations near one traced route, for QGIS.
// Authoring time only. Needs Node and a network; the layer is not committed (qgis/layers/).
// Run: node scripts/nearby-places.mjs <route group> [feet]      (default 500 feet)
//      node scripts/nearby-places.mjs <route group> [feet] --from saved.json   (no network)
// Only the route's box (four numbers) is sent to the map service. Map data: (c) OpenStreetMap
// contributors, Open Database License. Read lib/nearby-places.mjs before trusting what it says.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { boxAround, countByKind, nearbyLayer, overpassQuery } from "../lib/nearby-places.mjs";

const root = fileURLToPath(new URL("../", import.meta.url));
const args = process.argv.slice(2);
const from = args.includes("--from") ? args[args.indexOf("--from") + 1] : null;
const [group, feetArg] = args.filter((a, i) => a !== "--from" && args[i - 1] !== "--from");
if (!group) {
  console.error("usage: node scripts/nearby-places.mjs <route group> [feet] [--from saved.json]");
  process.exit(2);
}
const feet = Number(feetArg ?? 500);
const route = JSON.parse(readFileSync(`${root}data/routes/${group}.geojson`, "utf8"));
const line = route.geometry.coordinates;

let elements;
if (from) {
  elements = JSON.parse(readFileSync(from, "utf8")).elements;
} else {
  const res = await fetch("https://overpass-api.de/api/interpreter", {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded", "user-agent": "mardi-gras-route-review/0.1" },
    body: new URLSearchParams({ data: overpassQuery(boxAround(line, feet)) }),
  });
  if (!res.ok) throw new Error(`map service answered ${res.status}`);
  const json = await res.json();
  elements = json.elements;
  mkdirSync(`${root}qgis/layers/`, { recursive: true });
  writeFileSync(`${root}qgis/layers/nearby-${group}.raw.json`, JSON.stringify(json));
}
const layer = nearbyLayer(elements, line, feet, group);
mkdirSync(`${root}qgis/layers/`, { recursive: true });
writeFileSync(`${root}qgis/layers/nearby.geojson`, JSON.stringify(layer));
console.log(`${group}: ${layer.features.length} places within ${feet} feet of the route`, countByKind(layer));
for (const f of layer.features.slice(0, 8)) console.log(`  ${f.properties.feetFromRoute} ft  ${f.properties.kindLabel}  ${f.properties.name ?? "(no name)"}`);
