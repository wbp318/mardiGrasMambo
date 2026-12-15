// Writes the explore page as a folder ready to publish (for GitHub Pages on the fork): the page, its script, style,
// vendored Leaflet and data.js, with the unofficial-experiment note, plus .nojekyll.
// Run: node scripts/publish-explore.mjs <empty output folder>      Build the data first: node scripts/build-explore.mjs
// Nothing is uploaded by this script. See docs/explore-tutorial.md.
import { copyFileSync, cpSync, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { withForkNote, withoutDownload, withoutStatewide } from "../lib/publish-explore.mjs";

const root = fileURLToPath(new URL("../", import.meta.url));
const out = process.argv[2];
if (!out) { console.error("usage: node scripts/publish-explore.mjs <output folder>"); process.exit(2); }
if (!existsSync(`${root}explore/data.js`)) { console.error("explore/data.js is missing: run node scripts/build-explore.mjs first"); process.exit(2); }
mkdirSync(out, { recursive: true });
if (readdirSync(out).filter((f) => f !== ".git").length) { console.error(`${out} is not empty`); process.exit(2); }
cpSync(`${root}explore`, out, { recursive: true });
// The newest QField package, if one was built (node scripts/qgis.mjs qfield), is offered as a download.
const packages = existsSync(`${root}qgis/qfield`) ? readdirSync(`${root}qgis/qfield`).filter((f) => /^mardi-gras-nola-v\d+\.zip$/.test(f)).sort((a, b) => parseInt(a.match(/v(\d+)/)[1]) - parseInt(b.match(/v(\d+)/)[1])) : [];
let html = withForkNote(readFileSync(`${root}explore/index.html`, "utf8"));
if (packages.length) copyFileSync(`${root}qgis/qfield/${packages.at(-1)}`, `${out}/mardi-gras-nola.zip`);
else html = withoutDownload(html);
if (existsSync(`${root}explore/statewide.js`)) copyFileSync(`${root}explore/statewide.js`, `${out}/statewide.js`);
else html = withoutStatewide(html);
writeFileSync(`${out}/index.html`, html);
writeFileSync(`${out}/.nojekyll`, "");
console.log(`wrote ${out}: index.html, app.js, style.css, data.js, vendor/leaflet, .nojekyll${packages.length ? ", mardi-gras-nola.zip (" + packages.at(-1) + ")" : " (no QField package: download section left out)"}`);
