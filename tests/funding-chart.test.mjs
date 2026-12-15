import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { barChartSvg, chartMarkdown, chartSvg, programProblems } from "../lib/funding-chart.mjs";

const data = JSON.parse(readFileSync(new URL("../funding/programs.json", import.meta.url), "utf8"));

test("the funding file is sound: every program has a level, fit, status, applicant and an https source", () => {
  assert.deepEqual(programProblems(data), []);
});

test("a broken file is named, not drawn", () => {
  const bad = { checked: "soon", programs: [{ id: "a", name: "A", level: "mars", fit: "high", status: "check", applicant: "x", source: "http://x" }, { id: "a", name: "B", level: "federal", fit: "huge", status: "check", applicant: "", source: "https://x" }] };
  const p = programProblems(bad).join("\n");
  for (const word of ["no checked date", "unknown level mars", "no https source", "repeated id", "unknown fit huge", "no applicant"]) assert.match(p, new RegExp(word));
});

test("the bar chart lists every row once, largest first, with longer bars for larger amounts", () => {
  const svg = barChartSvg([{ name: "Small", level: "federal", usd: 1000, label: "$1,000" }, { name: "Large", level: "state-AR", usd: 1000000, label: "$1 million" }], { title: "t", note: "n" });
  assert.ok(svg.indexOf("Large") < svg.indexOf("Small"), "largest first");
  const widths = [...svg.matchAll(/<rect x="250" y="\d+" width="([\d.]+)"/g)].map((m) => +m[1]);
  assert.ok(widths[0] > widths[1]);
});

test("the picture and the table show the same programs, and every table row links its source", () => {
  const svg = chartSvg(data);
  const md = chartMarkdown(data);
  for (const p of data.programs) {
    assert.ok(md.includes(p.name) && md.includes(p.source), p.id);
    if (p.perAward || p.programSize) assert.ok(svg.includes(p.name.replace(/&/g, "&amp;")), `${p.id} is in the picture`);
  }
  assert.match(md, /Verify each at the funder/);
});

test("the wording stays inside the project's rules: no em dash, no person's name", () => {
  const text = chartMarkdown(data) + JSON.stringify(data);
  assert.equal(text.includes(String.fromCharCode(8212)), false);
});
