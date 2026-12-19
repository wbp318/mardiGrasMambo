# Plan: Louisiana on a phone, with no signal

> **Dated 2026-12-14. Kept as history.** The numbers below (8 regions, a 200 KB budget, the phone budget, `data/regions.json`) are from that day. The page now has 13 regions and a 160 KB budget for the core, and the regions are listed in `data/regions/`. `docs/how-it-works.md` has how it works today, and `docs/qgis-and-phone-plan.md` has the fork's phone project.

The scope of this project is one phone page that works with no signal. Every change for Louisiana is held to that first, and to the data rules second. This plan lists what has to be true for the new regions, how each item is checked, and how the QGIS work reaches a phone on iOS and Android.

## What the page already does

- It is a web app. It installs from the browser to the home screen on iOS and Android with no app store, and a service worker saves it.
- A phone saves the core page (about 149 KB gzipped against a 200 KB budget CI enforces). Each region's parades and each route's map are saved only when the visitor opens them, so a weak signal cannot stop the core from installing.
- CI loads the built page in headless Chrome on throttled 4G, then switches the web server off and walks the list, a parade, a day and the About page from what the phone saved.

Nothing about this changes for Louisiana. The work is making sure eight regions instead of three do not break it.

## The plan

```mermaid
flowchart TD
  A[Data: 5 new regions, 122 parades, 4 more in New Orleans] --> B[npm run check, npm test]
  B --> C[Build: each region split into its own file]
  C --> D{Core still under 200 KB gzipped}
  D -->|yes| E[Phone run: 4G, then server off]
  D -->|no| X[Trim before anything else]
  E --> F[Every flag on run]
  F --> G[Live features run]
  G --> H[Offline maps cut per region]
  H --> I[Fork passes all CI checks]
  I --> J[Pull request to upstream main]
  K[QGIS layers] --> L[Route review]
  K --> M[QField package for phones]
  L --> C
```

| # | Item | Why it matters offline | How it is checked | Status |
|---|---|---|---|---|
| 1 | Region data split | A visitor in Shreveport should not download Acadiana | `npm run build` writes one data file per region, `tests/regions.test.mjs` | Done. `data/r/<region>/` per region, 8 regions listed |
| 2 | Phone budget | A bigger region list must not push the core past 200 KB | `node scripts/ci/budget.mjs` after build | Done: 160.3 KB gzipped of 200 KB (80%). The 11 KB over upstream is the index of every parade, `data/regions.json` |
| 3 | Offline walk | The new regions must open with the server off | `node scripts/ci/phone.mjs` after build | Done: cold 4G visit 4.4 s, then the server off, every screen still opens |
| 4 | Every flag on | Unfinished work must not break the core | `node scripts/build-site.mjs --flags=all`, then the phone run | Done, passes |
| 5 | Region picker | Eight regions must fit on the first screen and work by thumb | Phone run on two phone sizes, dark mode and desktop | Done, passes. Picking by thumb on eight regions is worth a look on a real phone |
| 6 | Offline maps per region | A route with no map is words only, which is a weaker offline page | `node scripts/build-map-extract.mjs`, then the build's map header checks | Cut and verified locally (Southwest 2.2 MB, North 1.2 MB; 55 route maps, all inside their source). Not published: a release is public |
| 7 | Honest labels | An Expected date must say so, with last season's source | `npm run check` rules on evidence and sources | Done in the data, rechecked by CI |
| 8 | Drive times | The two-parade check needs town pairs for each region | `npm run check` (missing pair is an error) | Done: 98 towns, 594 pairs. Upstream's 219 existing pairs kept as they were |
| 9 | Calendar files | Add to calendar must work for the new towns | `tests/ics.test.mjs`, same US Central rules | No change needed |

## QGIS and the phone

There are two separate things QGIS can feed, and only the first is the product.

**1. The page itself (the product).** QGIS never ships to a visitor. Its job is to check the lines the page draws. Traced routes are written to `data/routes/`, the build cuts each route's map from them, and the phone saves that. So a route reviewed in QGIS reaches iOS and Android the same way every other route does: through the web app.

**2. A field copy for the people who author and check routes.** `node scripts/qgis.mjs package` writes `qgis/mobile/`:

| File | Opens in | Runs on |
|---|---|---|
| `mardi-gras.gpkg` (regions, routes, parades) | QField, QGIS's own mobile app | iOS and Android |
| `routes.gpx` | Organic Maps, OsmAnd, Gaia GPS and most hiking apps | iOS and Android |
| `routes.kml` | Google Earth, Organic Maps, Avenza and others | iOS and Android |

QField is the closest thing to a sync target: it reads the same GeoPackage QGIS writes, shows the parade points and route lines on a phone, works with no signal, and can be pointed at a project made on the desktop. What it does not do on its own is carry an offline street map. For that, package the project with the QFieldSync plugin in QGIS, which bundles a basemap area, or use the GPX in an offline map app such as Organic Maps, which brings its own offline street maps. These two steps are manual and are not automated here.

What this does not do: it does not push edits from a phone back into `data/`. A route is still a sentence in `data/route-defs.json`. A line drawn or corrected in QField is a note for a person to read against the sources, not a change to the page.

## Pull requests

The work goes to upstream in four pull requests, each safe to merge alone and none touching what the live page does until the one that has to.

| PR | Contents | Touches the live page | Waits for |
|---|---|---|---|
| A. QGIS tooling | `scripts/qgis*.mjs`, `qgis/*.py`, `lib/qgis-layers.mjs`, tests, `docs/qgis.md`, a row in `scripts/README.md` | No | Nothing |
| B. Louisiana data | Five regions, the New Orleans additions, ids, publishers, organizers, drive times, `worker/src/rules.json` | Yes: the region picker, and the backend's rules | A maintainer yes on when a merge may deploy, and a rebase on `main` (the weekly season-data bot edits the same files) |
| C. Routes and maps | Four traced routes, `data/route-defs.json`, `data/map-files.json` | Yes: those parades get a map | The map release published. Until then a changed `map-files.json` makes the fetch find no maps for any region and the phone checks fail |
| D. Docs | The README's tagline and places, the tagline in `docs/data-format.md`, `docs/louisiana-research.md`, this plan | No | B, so the counts and region names describe merged data |

Docs rules that CI enforces and a local run can miss: feet and miles only (no metric units in anything a person reads), no em dashes, no people's names, no email addresses or local paths. `node scripts/check-dist.mjs <word list>` and `node scripts/check-public-copy.mjs <word list> <commit>` run the same checks locally; an empty word list file is enough for everything but the maintainer's private words.

## Order of work

1. A merges. It is the lowest risk and it earns the review habit.
2. B, once the maintainer says when a merge may deploy. Marked ready only then.
3. The maintainer publishes the map release, or says how they want it cut. Then C.
4. D, after B.
5. Real phones: a person opens the page on iOS and Android in airplane mode and walks the list, a parade and a map.
