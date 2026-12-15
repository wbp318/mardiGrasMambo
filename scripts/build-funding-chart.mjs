// Writes funding/chart.svg and funding/chart.md from funding/programs.json (fork only).
// Run: node scripts/build-funding-chart.mjs        (it refuses a file that has problems)
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { chartMarkdown, chartSvg, programProblems } from "../lib/funding-chart.mjs";

const root = fileURLToPath(new URL("../", import.meta.url));
const data = JSON.parse(readFileSync(`${root}funding/programs.json`, "utf8"));
const problems = programProblems(data);
if (problems.length) { console.error(problems.join("\n")); process.exit(1); }
writeFileSync(`${root}funding/chart.svg`, chartSvg(data) + "\n");
writeFileSync(`${root}funding/chart.md`, chartMarkdown(data));
console.log(`${data.programs.length} programs: wrote funding/chart.svg and funding/chart.md`);
