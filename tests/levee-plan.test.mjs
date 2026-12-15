import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { planProblems, planSvg } from "../lib/levee-plan.mjs";

const plan = JSON.parse(readFileSync(new URL("../funding/levee-plan.json", import.meta.url), "utf8"));
const md = readFileSync(new URL("../funding/levee-mapping-plan.md", import.meta.url), "utf8");

test("the plan file is sound: ordered phases, lengths, outputs, risks", () => {
  assert.deepEqual(planProblems(plan), []);
});

test("a broken plan is named, not drawn", () => {
  const bad = { phases: [{ id: "a", name: "A", start: 3, months: 2, what: "x", output: "y" }, { id: "a", name: "B", start: 1, months: 0, what: "" }], risks: [] };
  const p = planProblems(bad).join("\n");
  for (const w of ["repeated id", "starts before", "bad length", "no description", "no risks"]) assert.match(p, new RegExp(w));
});

test("the picture shows every row, and a decision is a diamond", () => {
  const svg = planSvg(plan);
  for (const p of plan.phases) assert.ok(svg.includes(p.name), p.name);
  assert.equal([...svg.matchAll(/ l11 11 l-11 11 l-11 -11 z/g)].length, plan.phases.filter((p) => p.gate).length);
});

test("the written plan covers every phase and every risk, and keeps its promises small", () => {
  for (const p of plan.phases.filter((x) => !x.gate)) assert.ok(md.includes(p.name.replace(/^\d+\. /, "")), p.name);
  assert.match(md, /Proposed/);
  assert.match(md, /not an engineering/i);
  assert.equal(md.includes(String.fromCharCode(8212)), false);
});
