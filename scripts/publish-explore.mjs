// Writes the explore page as a folder ready to publish (for GitHub Pages on the fork): the page, its script, style,
// vendored Leaflet and data.js, with the unofficial-experiment note, plus .nojekyll.
// Run: node scripts/publish-explore.mjs <empty output folder>      Build the data first: node scripts/build-explore.mjs
// Nothing is uploaded by this script. See docs/explore-tutorial.md.
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { withForkNote } from "../lib/publish-explore.mjs";

const root = fileURLToPath(new URL("../", import.meta.url));
const out = process.argv[2];
if (!out) { console.error("usage: node scripts/publish-explore.mjs <output folder>"); process.exit(2); }
if (!existsSync(`${root}explore/data.js`)) { console.error("explore/data.js is missing: run node scripts/build-explore.mjs first"); process.exit(2); }
mkdirSync(out, { recursive: true });
if (readdirSync(out).filter((f) => f !== ".git").length) { console.error(`${out} is not empty`); process.exit(2); }
cpSync(`${root}explore`, out, { recursive: true });
writeFileSync(`${out}/index.html`, withForkNote(readFileSync(`${root}explore/index.html`, "utf8")));
writeFileSync(`${out}/.nojekyll`, "");
console.log(`wrote ${out}: index.html, app.js, style.css, data.js, vendor/leaflet, .nojekyll`);
