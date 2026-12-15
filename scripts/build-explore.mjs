// Builds explore/data.js: every QGIS layer as one script the explore page reads (works from a file or a server).
// Authoring time only. Run: node scripts/build-explore.mjs   (runs the QGIS export first; add places with
// node scripts/nearby-places.mjs all). Open explore/index.html. See docs/explore-tutorial.md.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { KINDS } from "../lib/nearby-places.mjs";

const root = fileURLToPath(new URL("../", import.meta.url));
const exp = spawnSync(process.execPath, [`${root}scripts/qgis-export.mjs`], { stdio: "inherit" });
if (exp.status > 1) process.exit(exp.status ?? 1);
const read = (n) => JSON.parse(readFileSync(`${root}qgis/layers/${n}.geojson`, "utf8"));
const round = (c) => (Array.isArray(c[0]) ? c.map(round) : c.map((v) => Math.round(v * 1e6) / 1e6));
const slim = (layer) => ({ ...layer, features: layer.features.map((f) => ({ ...f, geometry: { ...f.geometry, coordinates: round(f.geometry.coordinates) } })) });

const nearby = existsSync(`${root}qgis/layers/nearby.geojson`) ? read("nearby") : { type: "FeatureCollection", features: [] };
const walking = existsSync(`${root}qgis/layers/walking.geojson`) ? read("walking") : { type: "FeatureCollection", features: [] };
// The parade routes share the traced routes' lines, so they carry only their properties and the page joins them by group.
const paradeRoutes = read("parade_routes").features.map((f) => f.properties);
const data = {
  built: new Date().toISOString().slice(0, 10),
  regions: slim(read("regions")),
  routes: slim(read("routes")),
  parades: slim(read("parades")),
  nearby: slim(nearby),
  walking: slim(walking),
  paradeRoutes,
  kinds: Object.fromEntries(Object.entries(KINDS).map(([k, v]) => [k, { label: v.label, color: v.color, group: v.group }])),
};
writeFileSync(`${root}explore/data.js`, `window.EXPLORE = ${JSON.stringify(data)};\n`);
console.log(`explore/data.js: ${data.regions.features.length} regions, ${data.routes.features.length} routes, ${data.parades.features.length} parades, ${data.nearby.features.length} places, ${data.walking.features.length} walking paths, ${paradeRoutes.length} parade routes`);

// Places across the whole state are a separate file the page loads only when a person ticks one of them.
if (existsSync(`${root}qgis/layers/statewide.geojson`)) {
  const sw = read("statewide");
  const rows = sw.features.map((f) => ({ ...f.properties, lon: f.geometry.coordinates[0], lat: f.geometry.coordinates[1] }));
  writeFileSync(`${root}explore/statewide.js`, `window.EXPLORE_STATEWIDE = ${JSON.stringify({ built: data.built, places: rows })};\n`);
  console.log(`explore/statewide.js: ${rows.length} places across the state`);
}
