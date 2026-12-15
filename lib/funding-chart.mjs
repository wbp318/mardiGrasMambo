// The funding chart (fork only): one data file, funding/programs.json, becomes a picture (funding/chart.svg) and a table
// (funding/chart.md), so the two can never disagree. Pure functions; scripts/build-funding-chart.mjs writes the files.
// An empty amount means no source gave one. Nothing here is advice: every row says to verify at the funder.

export const LEVELS = {
  federal: { label: "Federal", color: "#1971c2" },
  "state-LA": { label: "Louisiana", color: "#5b2c83" },
  "state-AR": { label: "Arkansas", color: "#e8590c" },
  "state-MS": { label: "Mississippi", color: "#0b7285" },
  eu: { label: "European Commission", color: "#2b8a3e" },
};
export const FIT = { high: "High", medium: "Medium", low: "Low" };
export const STATUS = {
  check: "Check at the funder",
  "next-cycle": "Next cycle",
  "needs-federal-award": "Follows a federal award",
  "too-early": "Too early",
};

// The problems in a programs file, as sentences. Empty when it is sound.
export function programProblems(data) {
  const out = [];
  if (!/^\d{4}-\d{2}-\d{2}$/.test(data.checked ?? "")) out.push("no checked date");
  const seen = new Set();
  for (const p of data.programs ?? []) {
    const at = p.id ?? p.name ?? "a program";
    if (!p.id || seen.has(p.id)) out.push(`${at}: missing or repeated id`);
    seen.add(p.id);
    if (!p.name) out.push(`${at}: no name`);
    if (!LEVELS[p.level]) out.push(`${at}: unknown level ${p.level}`);
    if (!FIT[p.fit]) out.push(`${at}: unknown fit ${p.fit}`);
    if (!STATUS[p.status]) out.push(`${at}: unknown status ${p.status}`);
    if (!/^https:\/\//.test(p.source ?? "")) out.push(`${at}: no https source`);
    if (!p.applicant) out.push(`${at}: no applicant`);
    for (const k of ["programSize", "perAward"]) if (p[k] && !(p[k].usd > 0 && p[k].label)) out.push(`${at}: ${k} needs usd and a label`);
  }
  return out;
}

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const money = (n) => (n >= 1e6 ? `$${+(n / 1e6).toFixed(2)} million` : `$${n.toLocaleString("en-US")}`);

// A horizontal bar chart, log scale, largest first. rows: [{ name, level, usd, label }].
export function barChartSvg(rows, { title, note, width = 980 }) {
  const sorted = [...rows].sort((a, b) => b.usd - a.usd);
  const left = 250, right = 30, top = 64, rowH = 34, bottom = 50;
  const height = top + sorted.length * rowH + bottom;
  const min = Math.min(...sorted.map((r) => r.usd)) / 3, max = Math.max(...sorted.map((r) => r.usd)) * 5;
  const x = (v) => left + ((Math.log10(v) - Math.log10(min)) / (Math.log10(max) - Math.log10(min))) * (width - left - right);
  const ticks = [1e3, 1e4, 1e5, 1e6, 1e7, 1e8].filter((t) => t >= min && t <= max);
  const body = sorted.map((r, i) => {
    const y = top + i * rowH;
    const w = Math.max(3, x(r.usd) - left);
    return `<g><text x="${left - 10}" y="${y + 20}" text-anchor="end" font-size="13" fill="#212529">${esc(r.short ?? r.name)}</text>` +
      `<rect x="${left}" y="${y + 6}" width="${w.toFixed(1)}" height="20" rx="3" fill="${LEVELS[r.level].color}"><title>${esc(r.name)}: ${esc(r.label)}</title></rect>` +
      `<text x="${(left + w + 8).toFixed(1)}" y="${y + 21}" font-size="12" fill="#495057">${esc(r.amount ?? r.label)}</text></g>`;
  }).join("");
  const grid = ticks.map((t) => `<line x1="${x(t).toFixed(1)}" y1="${top - 6}" x2="${x(t).toFixed(1)}" y2="${top + sorted.length * rowH}" stroke="#dee2e6"/><text x="${x(t).toFixed(1)}" y="${top + sorted.length * rowH + 18}" text-anchor="middle" font-size="11" fill="#868e96">${money(t)}</text>`).join("");
  const legend = Object.entries(LEVELS).map(([k, v], i) => `<g transform="translate(${20 + i * 170},${height - 18})"><rect width="12" height="12" rx="2" fill="${v.color}"/><text x="18" y="11" font-size="12" fill="#495057">${v.label}</text></g>`).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img" aria-labelledby="t d" font-family="system-ui, Segoe UI, Arial, sans-serif">` +
    `<title id="t">${esc(title)}</title><desc id="d">${esc(note)}</desc><rect width="${width}" height="${height}" fill="#fff"/>` +
    `<text x="20" y="28" font-size="18" font-weight="700" fill="#212529">${esc(title)}</text><text x="20" y="48" font-size="12" fill="#495057">${esc(note)}</text>${grid}${body}${legend}</svg>`;
}

// Two charts, stacked in one picture: money per award, and the size of the bigger programs.
export function chartSvg(data) {
  const row = (p, k) => ({ name: p.name, short: p.short, level: p.level, usd: p[k].usd, label: p[k].label, amount: p[k].short });
  const per = data.programs.filter((p) => p.perAward).map((p) => row(p, "perAward"));
  const big = data.programs.filter((p) => p.programSize).map((p) => row(p, "programSize"));
  const a = barChartSvg(per, { title: "Money per award, where a source gave a figure", note: `Log scale. Read ${data.checked}; verify at the funder. Euros are plotted as the same number.` });
  const b = barChartSvg(big, { title: "Size of the larger programs (per year or round)", note: "Log scale. These are program budgets, not awards a company would receive." });
  const h = (s) => +s.match(/height="(\d+)"/)[1];
  const inner = (s) => s.replace(/^<svg[^>]*>/, "").replace(/<\/svg>$/, "");
  const ha = h(a), hb = h(b), width = 980;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${ha + hb}" width="${width}" height="${ha + hb}" role="img" aria-label="Funding options for mapping work" font-family="system-ui, Segoe UI, Arial, sans-serif"><g>${inner(a)}</g><g transform="translate(0,${ha})">${inner(b)}</g></svg>`;
}

// The table, grouped by who gives the money.
export function chartMarkdown(data) {
  const lines = [];
  lines.push("# Funding options at a glance", "");
  lines.push(`Generated from \`funding/programs.json\` by \`node scripts/build-funding-chart.mjs\`. Every row was read on ${data.checked} from the source linked. **Verify each at the funder before relying on it**; programs, deadlines and eligibility change. Nothing here has been applied for.`, "");
  lines.push("![Funding options: money per award and the size of the larger programs](chart.svg)", "");
  for (const [key, level] of Object.entries(LEVELS)) {
    const rows = data.programs.filter((p) => p.level === key);
    if (!rows.length) continue;
    lines.push(`## ${level.label}`, "", "| Program | Who can apply | Amount | Fit for mapping | State rule | Where it stands | Source |", "|---|---|---|---|---|---|---|");
    for (const p of rows) {
      const amount = [p.perAward?.label, p.programSize?.label].filter(Boolean).join("; ") || "No figure found";
      lines.push(`| ${p.name} | ${p.applicant} | ${amount} | ${FIT[p.fit]} | ${p.stateRule === "none" ? "None: any state" : p.stateRule} | ${STATUS[p.status]}: ${p.next} | [source](${p.source}) |`);
    }
    lines.push("");
  }
  lines.push("## How to read it", "", "- **Fit for mapping** means subject fit, not eligibility. Most government programs fund public bodies or need one as a partner.", "- **State rule** shows whether the money depends on where a company is based. The federal rows do not: moving to another state does not change them.", "- **Amount** is what a source stated. Where only a third-party site gave a figure, the row says so. A blank means no figure was found.", "- The Louisiana programs in the private research repository are not repeated here.", "");
  return lines.join("\n");
}
