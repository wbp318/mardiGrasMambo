// One-off, 12-15-26. New Orleans area: start times and organizer-confirmed dates, each read on the krewe's own page this day.
// Found by comparing against another site's list: it had times for parades whose 2027 run here had none. That site is not a
// source (its own listing says its times are "based on each parade's traditional day to roll"); only the parade's own page counts.
//
// A page states a 2027 date AND a start time: time set, run `confirmed`, the page added to `sources` (15 parades).
// A page states the date only: run `confirmed`, `time` left null (7 parades). Not used as a start time: Endymion's "Saturday
// February 6 @ 4:00 pm" is when Samedi Gras (the block party) begins, and Bosom Buddies' 11:15 AM is a pre-parade ceremony.
// A new 2027 run: the N.O.M.T.O.C. parade (its page lists February 6, 2027; no time given).
// Not changed: parades whose own pages show no 2027 date or time yet, or could not be read, stay as they were.
// Run: node scripts/data-fixes/2026-12-15-nola-times.mjs, then node scripts/format-data.mjs, node scripts/build-worker-data.mjs, npm run check
import { readFileSync, writeFileSync } from "node:fs";

const TODAY = "2026-12-15";
const root = new URL("../../", import.meta.url);
const read = (p) => JSON.parse(readFileSync(new URL(p, root), "utf8"));
const write = (p, d) => writeFileSync(new URL(p, root), JSON.stringify(d, null, 2) + "\n");

// [event name, date the page states, start time the page states or null, the page, the krewe's name for the publisher]
const EDITS = [
  ["Krewe of Joan of Arc parade", "2027-01-06", "19:30", "https://joanofarcparade.org/who-we-are/parade-route/", "Krewe of Joan of Arc"],
  ["Funky Uptown Krewe parade", "2027-01-06", "19:00", "https://www.funkyuptownkrewe.com/", "Funky Uptown Krewe"],
  ["Krewe of Chewbacchus parade", "2027-01-16", "19:00", "https://chewbacchus.org/", "Krewe of Chewbacchus"],
  ["Krewedelusion parade", "2027-01-23", "19:00", "https://www.krewedelusion.net/", "Krewedelusion"],
  ["Krewe of Oshun parade", "2027-01-29", "17:00", "https://www.kreweofoshun.com/", "Krewe of Oshun"],
  ["Krewe of Cleopatra parade", "2027-01-29", "18:00", "https://kreweofcleopatra.org/", "Krewe of Cleopatra"],
  ["Krewe of Pontchartrain parade", "2027-01-30", "11:30", "https://www.kofp.com/parade/", "Krewe of Pontchartrain"],
  ["Krewe of Pygmalion parade", "2027-01-30", "18:30", "https://www.kreweofpygmalion.org/event/27th-parade-and-pygmalion-fest/", "Krewe of Pygmalion"],
  ["The Mystic Krewe of Femme Fatale parade", "2027-01-31", "11:00", "https://www.mkfemmefatale.org/parade", "Mystic Krewe of Femme Fatale"],
  ["Krewe of Barkus parade", "2027-01-31", "13:00", "https://kreweofbarkus.org/", "Mystic Krewe of Barkus"],
  ["Krewe of Muses parade", "2027-02-04", "18:00", "https://kreweofmuses.org/event/muses-2027-parade/", "Krewe of Muses"],
  ["Krewe of Hermes parade", "2027-02-05", "18:00", "https://www.mystickreweofhermes.com/", "Mystic Krewe of Hermes"],
  ["Krewe of Tucks parade", "2027-02-06", "12:00", "https://www.kreweoftucks.com/", "Krewe of Tucks"],
  ["Krewe of Okeanos parade", "2027-02-07", "11:00", "https://www.kreweofokeanos.org/", "Krewe of Okeanos"],
  ["Krewe of Orpheus parade", "2027-02-08", "18:00", "https://www.kreweoforpheus.com/parade", "Krewe of Orpheus"],
  // The date only:
  ["Legion of Mars parade", "2027-01-30", null, "https://legionofmars.com/", "Legion of Mars"],
  ["Krewe of Freret parade", "2027-01-30", null, "https://kreweoffreret.org/", "Krewe of Freret"],
  ["Krewe of Carrollton parade", "2027-01-31", null, "https://kreweofcarrollton.org/", "Krewe of Carrollton"],
  ["Krewe of Bosom Buddies parade", "2027-02-05", null, "https://bosombuddiesnola.org/", "Krewe of Bosom Buddies"],
  ["Krewe of Endymion parade", "2027-02-06", null, "https://endymion.org/", "Krewe of Endymion"],
  ["Krewe of Mid-City parade", "2027-02-07", null, "https://www.krewemidcity.com/parade-route", "Krewe of Mid-City"],
  ["Krewe of Bacchus parade", "2027-02-07", null, "https://kreweofbacchus.org/", "Krewe of Bacchus"],
  // A new 2027 run (no run before):
  ["N.O.M.T.O.C. parade", "2027-02-06", null, "https://www.nomtoc.com/", "Krewe of NOMTOC", true],
];

const events = read("data/regions/la-nola/events.json");
const sources = read("data/regions/la-nola/sources.json");
const publishers = read("data/publishers.json");
const ids = read("data/ids.json");
const slug = (s) => s.toLowerCase().normalize("NFKD").replace(/[^\x00-\x7f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
let timed = 0, dated = 0, added = 0;
for (const [name, date, time, url, krewe, isNew] of EDITS) {
  const e = events.events.find((x) => x.name === name);
  if (!e) throw new Error(`no event named ${name}`);
  const season = (e.seasons["2027"] ??= { runs: [] });
  let run = season.runs[0];
  if (!run) {
    if (!isNew) throw new Error(`${name} has no 2027 run`);
    run = { date, time: null, evidence: "reported", sources: [], checked: TODAY };
    season.runs.push(run);
    added++;
  }
  if (run.date !== date) throw new Error(`${name}: the page says ${date}, the data says ${run.date}: read it again`);
  if (run.time && time && run.time !== time) throw new Error(`${name}: the data already has ${run.time}, the page says ${time}`);
  const pub = slug(krewe);
  const srcId = `${pub}-2027`;
  if (!publishers.publishers[pub]) {
    publishers.publishers[pub] = { name: krewe, url: new URL(url).origin };
    ids.ids.push({ kind: "publisher", id: pub, appeared: TODAY });
  }
  if (!sources.sources[srcId]) {
    sources.sources[srcId] = { name: `${krewe}, own page (2027)`, kind: "organiser", url, publisher: pub };
    ids.ids.push({ kind: "source", id: srcId, appeared: TODAY });
  }
  run.evidence = "confirmed";
  if (time) { run.time = time; timed++; } else dated++;
  run.sources = [srcId, ...run.sources.filter((s) => s !== srcId)];
  run.checked = TODAY;
}
ids.ids.sort((a, b) => (a.kind + a.id).localeCompare(b.kind + b.id));
write("data/regions/la-nola/events.json", events);
write("data/regions/la-nola/sources.json", sources);
write("data/publishers.json", publishers);
write("data/ids.json", ids);
console.log(`${timed} parades got a start time, ${dated} got a confirmed date only, ${added} got a new 2027 run`);
