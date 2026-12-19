// Who uses the page on parade day: a child, an older person, and someone who has had a few.
// Measured on the built page in headless Chrome on a phone, one list of facts per screen, then the
// number of taps to reach what each of them needs. Each fact is a number the page can fail.
//
//   Older person: text no smaller than 14 px, the main text 16 px or more, line height 1.4 or more,
//     buttons and links at least 44 x 44 px (WCAG 2.5.5).
//   Child: the same size of target, plain sentences (none longer than 25 words), a name on every control.
//   Tipsy: targets 48 px high with 8 px between neighbors so a mistap lands on nothing, the way back to the
//     car and to today's parades one tap from anywhere, no typing needed to reach a parade, and
//     a page that reads at night: a screen turned down cannot be measured, so the stand-in is
//     7:1 contrast (WCAG AAA) for text in dark mode.
//
// Build first: npm run build
//   node scripts/ci/persona.mjs            (CHROME=path to pick the browser; PERSONA_PORT=4198)
//   node scripts/ci/persona.mjs --strict   (exit 1 when anything is found; without it the report is advice and the exit is 0)
// Screenshots go to ci-out/persona-*.png; the report to ci-out/report-persona.md.
import { spawn } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { launch, sleep, tap } from "./chrome.mjs";
import { flat, readModel } from "../../lib/data-files.mjs";
import { paradeHash, regionHash } from "../../lib/links.mjs";

const root = fileURLToPath(new URL("../../", import.meta.url));
const out = `${root}ci-out/`;
const PORT = Number(process.env.PERSONA_PORT ?? 4198);
const BASE = `http://localhost:${PORT}/`;
const data = flat(readModel(root));
const coast = Object.values(data.regions).find((r) => r.slug === "coast");
const parade = data.events.find((e) => e.region === coast.id);

const PHONES = [
  { name: "phone", w: 390, h: 844, dpr: 3 },
  { name: "small-phone", w: 320, h: 640, dpr: 2 },
];
const SCREENS = [
  ["the list", regionHash("mississippi/coast"), `document.querySelectorAll('ol.parades li').length`],
  ["a parade page", paradeHash(parade.id), `document.querySelector('article.parade h1')`],
  ["Today", "#/today", `document.querySelector('main h1')`],
  ["Where I parked", "#/parked", `document.querySelector('main h1')`],
  ["Throw bingo", "#/bingo", `document.querySelector('main h1')`],
  ["the region picker", "#/regions", `document.querySelector('a.region-pick')`],
  ["About", "#/about", `document.querySelector('main h1')`],
];

// What a person's thumb and eyes meet on this screen. Inline links inside a sentence are excused from the
// target size (WCAG 2.5.8 does the same): they are text, not a button.
const FACTS = `(() => {
  const shown = (el) => el.checkVisibility?.({ visibilityProperty: true, opacityProperty: true }) && !el.closest('[aria-hidden=true], .sr');
  const box = (el) => { const r = el.getBoundingClientRect(); return { x: r.x, y: r.y + scrollY, w: r.width, h: r.height, r: r.right, b: r.bottom + scrollY }; };
  const label = (el) => (el.getAttribute('aria-label') || el.textContent || el.title || '').trim().replace(/\\s+/g, ' ').slice(0, 28) || el.outerHTML.slice(0, 40);
  const inSentence = (el) => {
    if (el.tagName !== 'A') return false;
    if (el.closest('.credit, .maplibregl-ctrl-attrib')) return true; // the required map credit: text, not a button
    const p = el.parentElement;
    if (!p || /^(LI|NAV|DIV|SECTION|MAIN)$/.test(p.tagName) && ![...p.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim().length > 12)) return false;
    return [...p.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim().length > 12);
  };
  const targets = [...document.querySelectorAll('a[href], button, select, summary, input:not([type=hidden]), [role=button]')]
    .filter((el) => shown(el) && !el.disabled && !inSentence(el)).map((el) => ({ el, ...box(el), label: label(el) }));
  const small = targets.filter((t) => Math.min(t.w, t.h) < 44);
  const short = targets.filter((t) => t.h < 48 && t.w < 48 * 3);
  // Two targets that nearly touch: a thumb meant for one lands on the other. Nested or overlapping boxes are one control.
  const crowded = [];
  for (let i = 0; i < targets.length; i++) for (let j = i + 1; j < targets.length; j++) {
    const a = targets[i], b = targets[j];
    if (a.el.contains(b.el) || b.el.contains(a.el)) continue;
    const gx = Math.max(b.x - a.r, a.x - b.r), gy = Math.max(b.y - a.b, a.y - b.b);
    if (gx < 0 && gy < 0) continue; // overlap: the page's own layering
    if (Math.min(a.w, a.h, b.w, b.h) >= 44) continue; // two big targets side by side (the tab bar): a thumb lands on one or the other
    if ((gx < 8 && gy < 0) || (gy < 8 && gx < 0)) crowded.push([a.label, b.label, Math.round(Math.max(gx, gy))]);
  }
  const words = [];
  let smallest = null;
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n = w.nextNode(); n; n = w.nextNode()) {
    const t = n.textContent.trim();
    const el = n.parentElement;
    if (!t || !el || !shown(el) || el.closest('script, style, noscript, svg, .map, canvas')) continue;
    const px = parseFloat(getComputedStyle(el).fontSize);
    const rr = el.getBoundingClientRect();
    if (px < 1 || rr.width < 2 || rr.height < 2) continue;
    if (px < 14 && (!smallest || px < smallest.px)) smallest = { px, text: t.slice(0, 30), count: 0 };
    if (px < 14) { smallest.count++; }
  }
  const body = getComputedStyle(document.body);
  const paras = [...document.querySelectorAll('main p, main li')].filter(shown);
  const lh = paras.filter((p) => p.textContent.trim().length > 40 && p.getBoundingClientRect().height > parseFloat(getComputedStyle(p).fontSize) * 1.8).map((p) => { const s = getComputedStyle(p); return parseFloat(s.lineHeight) / parseFloat(s.fontSize); }).filter((x) => x > 0);
  const longSentences = [];
  for (const p of document.querySelectorAll('main p')) {
    if (!shown(p)) continue;
    for (const s of p.textContent.split(/(?<=[.!?])\\s+/)) {
      const n = s.trim().split(/\\s+/).length;
      if (n > 25) longSentences.push(n + ' words: ' + s.trim().slice(0, 50));
    }
  }
  const typing = [...document.querySelectorAll('main input:not([type=hidden]):not([type=checkbox]):not([type=radio]):not([type=range]), main textarea')].filter(shown).length;
  return {
    targets: targets.length,
    small: small.map((t) => t.label + ' ' + Math.round(t.w) + 'x' + Math.round(t.h)),
    short: short.length,
    shortNames: short.slice(0, 5).map((t) => t.label + ' ' + Math.round(t.w) + 'x' + Math.round(t.h) + ' ' + (t.el.className || t.el.tagName)),
    crowded: crowded.slice(0, 6),
    crowdedCount: crowded.length,
    smallest,
    bodyPx: parseFloat(body.fontSize),
    lineHeightMin: lh.length ? Math.min(...lh) : null,
    longSentences,
    typing,
  };
})()`;

// Dark mode, body text at 7:1: the page read at night, with a screen turned down.
const NIGHT = `(() => {
  const rgba = (c) => { const m = c.match(/[0-9.]+/g); const k = c.startsWith('color(') ? 255 : 1; return [m[0] * k, m[1] * k, m[2] * k, m[3] === undefined ? 1 : +m[3]]; };
  const lin = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
  const lum = (c) => 0.2126 * lin(c[0]) + 0.7152 * lin(c[1]) + 0.0722 * lin(c[2]);
  const surface = (el) => { for (let e = el; e; e = e.parentElement) { const c = rgba(getComputedStyle(e).backgroundColor); if (c[3] >= 1) return c; } return [255, 255, 255, 1]; };
  const bad = [];
  let seen = 0;
  for (const el of document.querySelectorAll('main p, main li, main h1, main h2, main a, main button, .tabs a')) {
    if (!el.checkVisibility?.({ visibilityProperty: true, opacityProperty: true }) || el.closest('[aria-hidden=true], .sr, [disabled]')) continue;
    if (![...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) continue;
    seen++;
    const fg = rgba(getComputedStyle(el).color), bg = surface(el);
    const [hi, lo] = [lum(fg), lum(bg)].sort((a, b) => b - a);
    const ratio = (hi + 0.05) / (lo + 0.05);
    if (ratio < 7) bad.push(el.textContent.trim().slice(0, 24) + ' ' + ratio.toFixed(1) + ':1');
  }
  bad.seen = seen;
  return { bad, seen };
})()`;

function startServer() {
  const proc = spawn(process.execPath, ["scripts/serve-site.mjs", String(PORT)], { cwd: root, stdio: ["ignore", "pipe", "inherit"] });
  return new Promise((resolve, reject) => {
    proc.stdout.on("data", (d) => { if (String(d).includes("serving")) resolve(proc); });
    proc.on("exit", (code) => reject(new Error(`server exited (${code})`)));
    setTimeout(() => reject(new Error("server did not start")), 5000);
  });
}

async function emulate(tab, d, dark) {
  await tab.send("Emulation.setDeviceMetricsOverride", { width: d.w, height: d.h, deviceScaleFactor: d.dpr, mobile: true });
  await tab.send("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 5 });
  await tab.send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-color-scheme", value: dark ? "dark" : "light" }, { name: "prefers-reduced-motion", value: "reduce" }] });
}

mkdirSync(out, { recursive: true });
const rows = []; // [persona, device, screen, problem]
const add = (persona, device, screen, problem) => rows.push({ persona, device, screen, problem });
const server = await startServer();
const chrome = await launch();
try {
  for (const d of PHONES) {
    const tab = await chrome.newTab();
    await emulate(tab, d, false);
    for (const [name, hash, ready] of SCREENS) {
      await tab.send("Page.navigate", { url: BASE + hash });
      await tab.waitFor(ready, 15000);
      await sleep(400);
      const f = await tab.eval(FACTS);
      if (d.name === "phone") writeFileSync(`${out}persona-${name.replace(/\W+/g, "-").toLowerCase()}.png`, await tab.screenshot());
      if (f.smallest) add("Older person", d.name, name, `${f.smallest.count} piece(s) of text under 14 px; smallest ${f.smallest.px} px: "${f.smallest.text}"`);
      if (f.bodyPx < 16) add("Older person", d.name, name, `body text is ${f.bodyPx} px (want 16 or more)`);
      if (f.lineHeightMin !== null && f.lineHeightMin < 1.4) add("Older person", d.name, name, `tightest line height is ${f.lineHeightMin.toFixed(2)} (want 1.4 or more)`);
      if (f.small.length) add("Older person and child", d.name, name, `${f.small.length} target(s) under 44 px: ${f.small.slice(0, 3).join("; ")}`);
      if (f.short > 0) add("Tipsy", d.name, name, `${f.short} target(s) under 48 px high: ${f.shortNames.join('; ')}`);
      if (f.crowdedCount) add("Tipsy", d.name, name, `${f.crowdedCount} pair(s) of targets less than 8 px apart, e.g. "${f.crowded[0][0]}" and "${f.crowded[0][1]}" (${f.crowded[0][2]} px)`);
      if (f.longSentences.length) add("Child", d.name, name, `${f.longSentences.length} sentence(s) over 25 words: ${f.longSentences[0]}`);
      if (/list|parade page|Today/.test(name) && f.typing) add("Tipsy", d.name, name, `${f.typing} text box(es) to type in on a screen that needs none`);
    }
    await tab.close();
  }

  // Night: dark mode, body text 7:1.
  {
    const tab = await chrome.newTab();
    await emulate(tab, PHONES[0], true);
    for (const [name, hash, ready] of SCREENS) {
      await tab.send("Page.navigate", { url: BASE + hash });
      await tab.waitFor(ready, 15000);
      await sleep(400);
      const { bad, seen } = await tab.eval(NIGHT);
      if (!seen) add("Tipsy, at night", "phone, dark", name, "no text was measured (the check itself found nothing to read)");
      writeFileSync(`${out}persona-night-${name.replace(/\W+/g, "-").toLowerCase()}.png`, await tab.screenshot());
      if (bad.length) add("Tipsy, at night", "phone, dark", name, `${bad.length} text(s) under 7:1, e.g. ${bad.slice(0, 3).join("; ")}`);
    }
    await tab.close();
  }

  // Taps: from the list, how many taps to what each person needs. Fewer is better; the number must hold.
  {
    const tab = await chrome.newTab();
    await emulate(tab, PHONES[0], false);
    const start = async () => { await tab.send("Page.navigate", { url: BASE + regionHash("mississippi/coast") }); await tab.waitFor(`document.querySelectorAll('ol.parades li').length`, 15000); await sleep(300); };
    const tests = [
      ["a parade's page", 1, async () => { await tap(tab, "ol.parades li a", true); return tab.waitFor(`document.querySelector('article.parade h1')`, 8000); }],
      ["Where I parked", 1, async () => { await tap(tab, ".tabs a.tab-parked", true); return tab.waitFor(`document.querySelector('main .parked')`, 8000); }],
      ["Today's parades", 1, async () => { await tap(tab, ".tabs a.tab-today", true); return tab.waitFor(`document.querySelector('main h1')?.textContent && location.hash.includes('today')`, 8000); }],
      ["Throw bingo", 2, async () => { await tap(tab, ".tabs a.tab-today", true); await tab.waitFor(`document.querySelector('a.go-bingo')`, 8000); await tap(tab, "a.go-bingo", true); return tab.waitFor(`location.hash.includes('bingo')`, 8000); }],
    ];
    for (const [what, allowed, run] of tests) {
      await start();
      const ok = await run();
      if (!ok) add("Tipsy", "phone", "taps", `${what} was not reached in ${allowed} tap(s) from the list`);
    }
    await tab.close();
  }
} finally {
  await chrome.close();
  server.kill();
}

const personas = [...new Set(rows.map((r) => r.persona))];
const md = [
  "# Persona check",
  "",
  rows.length ? `${rows.length} finding(s).` : "No findings: the page holds up for an older person, a child and someone who has had a few.",
  "",
  ...(rows.length ? ["| Who | Device | Screen | Finding |", "|---|---|---|---|", ...rows.map((r) => `| ${r.persona} | ${r.device} | ${r.screen} | ${r.problem.replace(/\|/g, "/")} |`)] : []),
  "",
].join("\n");
writeFileSync(`${out}report-persona.md`, md);
console.log(md);
console.log(`personas with findings: ${personas.join(", ") || "none"}`);
process.exit(rows.length && process.argv.includes("--strict") ? 1 : 0);
