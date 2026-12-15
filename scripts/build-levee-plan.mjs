// Writes funding/levee-plan.svg from funding/levee-plan.json (fork only). Run: node scripts/build-levee-plan.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { planProblems, planSvg } from "../lib/levee-plan.mjs";

const root = fileURLToPath(new URL("../", import.meta.url));
const plan = JSON.parse(readFileSync(`${root}funding/levee-plan.json`, "utf8"));
const problems = planProblems(plan);
if (problems.length) { console.error(problems.join("\n")); process.exit(1); }
writeFileSync(`${root}funding/levee-plan.svg`, planSvg(plan) + "\n");
console.log(`${plan.phases.length} rows: wrote funding/levee-plan.svg`);
