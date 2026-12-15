// The levee mapping plan (fork only): funding/levee-plan.json becomes a timeline picture (funding/levee-plan.svg).
// Pure functions; scripts/build-levee-plan.mjs writes the file. Months are a proposal, not a commitment.

// The problems in a plan file, as sentences. Empty when it is sound.
export function planProblems(plan) {
  const out = [];
  const ids = new Set();
  let last = -1;
  for (const p of plan.phases ?? []) {
    if (!p.id || ids.has(p.id)) out.push(`${p.id ?? p.name}: missing or repeated id`);
    ids.add(p.id);
    if (!p.name) out.push(`${p.id}: no name`);
    if (!Number.isInteger(p.start) || p.start < 0) out.push(`${p.id}: bad start`);
    if (!Number.isInteger(p.months) || p.months < 0 || (!p.gate && p.months < 1)) out.push(`${p.id}: bad length`);
    if (p.start < last) out.push(`${p.id}: starts before the one before it`);
    last = Math.max(last, p.start);
    if (!p.what) out.push(`${p.id}: no description`);
    if (!p.gate && !p.output) out.push(`${p.id}: no output`);
  }
  if (!(plan.risks?.length)) out.push("no risks listed");
  return out;
}

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

// A timeline: months across the top, one row per phase, diamonds for decisions, the funding that fits under each bar.
export function planSvg(plan) {
  const width = 1040, left = 250, right = 30, top = 86, rowH = 74;
  const end = Math.max(...plan.phases.map((p) => p.start + p.months));
  const x = (m) => left + (m / end) * (width - left - right);
  const height = top + plan.phases.length * rowH + 44;
  const colors = ["#5b2c83", "#1971c2", "#868e96", "#1971c2", "#868e96", "#0b7285", "#2b8a3e", "#e8590c", "#495057"];
  let ci = 0;
  const grid = Array.from({ length: end + 1 }, (_, m) => m % 3 === 0 ? `<line x1="${x(m).toFixed(1)}" y1="${top - 14}" x2="${x(m).toFixed(1)}" y2="${top + plan.phases.length * rowH}" stroke="#e9ecef"/><text x="${x(m).toFixed(1)}" y="${top - 20}" text-anchor="middle" font-size="11" fill="#868e96">month ${m}</text>` : "").join("");
  const rows = plan.phases.map((p, i) => {
    const y = top + i * rowH;
    if (p.gate) {
      const cx = x(p.start);
      return `<g><text x="${left - 10}" y="${y + 24}" text-anchor="end" font-size="13" font-weight="700" fill="#c92a2a">${esc(p.name)}</text><path d="M${cx.toFixed(1)} ${y + 8} l11 11 l-11 11 l-11 -11 z" fill="#c92a2a"><title>${esc(p.what)}</title></path><text x="${(cx + 18).toFixed(1)}" y="${y + 24}" font-size="12" fill="#495057">${esc(p.what)}</text></g>`;
    }
    const color = colors[ci++ % colors.length];
    const w = Math.max(6, x(p.start + p.months) - x(p.start));
    // The funding that fits, wrapped to lines of about 64 characters and kept inside the picture.
    const lines = [];
    let cur = "";
    for (const f of p.funding ?? []) {
      if (cur && (cur + " | " + f).length > 64) { lines.push(cur); cur = f; } else cur = cur ? cur + " | " + f : f;
    }
    if (cur) lines.push(cur);
    const tx = Math.min(x(p.start), width - right - Math.max(0, ...lines.map((l) => l.length)) * 5.6);
    return `<g><text x="${left - 10}" y="${y + 21}" text-anchor="end" font-size="13" fill="#212529">${esc(p.name)}</text>` +
      `<rect x="${x(p.start).toFixed(1)}" y="${y + 6}" width="${w.toFixed(1)}" height="22" rx="4" fill="${color}"><title>${esc(p.what)}</title></rect>` +
      `<text x="${(x(p.start) + 8).toFixed(1)}" y="${y + 21}" font-size="12" fill="#fff">${p.months} months</text>` +
      lines.map((l, k) => `<text x="${tx.toFixed(1)}" y="${y + 46 + k * 14}" font-size="11" fill="#868e96">${esc(l)}</text>`).join("") + `</g>`;
  }).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img" aria-labelledby="t d" font-family="system-ui, Segoe UI, Arial, sans-serif">` +
    `<title id="t">${esc(plan.title)}</title><desc id="d">${esc(plan.note)}</desc><rect width="${width}" height="${height}" fill="#fff"/>` +
    `<text x="20" y="28" font-size="18" font-weight="700" fill="#212529">${esc(plan.title)}</text><text x="20" y="48" font-size="12" fill="#495057">Proposed months, to be set with the district. Gray text under each bar: funding that fits that phase (see funding/chart.md).</text>${grid}${rows}` +
    `<text x="20" y="${height - 14}" font-size="12" fill="#495057">Red diamonds are decisions: the district can stop or change course at each one.</text></svg>`;
}
