# This fork, on one page

This is a fork of [BirchDesignLab/mardiGrasMambo](https://github.com/BirchDesignLab/mardiGrasMambo). It is an unofficial experiment, not the live site, and most of what it adds stays here by the maintainer's choice. What went upstream, and its state, is under "Upstream and others" in `docs/qgis-and-phone-plan.md`.

The live page is at [mardigrasmambo.app](https://mardigrasmambo.app/). The fork's explore map is at https://wbp318.github.io/mardiGrasMambo/.

## What the fork adds

| What | Where | Doc |
|---|---|---|
| Louisiana parades outside New Orleans, in five more regions (upstream pull request #279, merged after two fixes; four traced routes are upstream pull request #284, also merged) | `data/regions/la-*` | `docs/data-format.md` |
| QGIS tooling to check traced routes (upstream pull request #274, closed by the maintainer; it stays here) | `scripts/qgis*.mjs`, `qgis/`, `lib/qgis-layers.mjs` | `docs/qgis.md` |
| Places near the routes, statewide places, places added by hand, walking paths, an offline street map | `scripts/nearby-places.mjs`, `statewide-places.mjs`, `places-by-hand.mjs` (the list is local and gitignored; `places/by-hand.example.json` shows the format), `walking-links.mjs`, `offline-basemap.mjs` | `docs/qgis.md` |
| An offline QField phone project (v12, released on the fork as `qfield-v12`) | `qgis/build-qfield.py`, `node scripts/qgis.mjs qfield` | `docs/qgis.md` |
| A layered explore web map with a QField download | `explore/`, `scripts/build-explore.mjs`, `publish-explore.mjs` | `docs/explore-tutorial.md` |
| A QGIS plugin, Mardi Gras Tools | `qgis/plugin/` | `docs/qgis-plugin.md` |
| A plan, what is done and what is not | | `docs/qgis-and-phone-plan.md` |
| What is open now | | `docs/todo.md` |
| Louisiana research from 2026-12-14, kept as history | | `docs/louisiana-research.md` |
| The first offline plan for a phone, kept as history | | `docs/mobile-offline-plan.md` |
| Funding research for mapping work, linking this fork with a separate private research repository (no application made) | `funding/` | `funding/README.md` |

One honest difference from the project's rules: the real site has no runtime dependency. The explore page vendors a map library (Leaflet, BSD-2) and is fork only.

## Build it, in order

Node 22 and, for the QGIS steps, a QGIS you already have (3.34 or later). Nothing here is needed by the live page or by CI.

```sh
node scripts/qgis.mjs export          # the layers
node scripts/nearby-places.mjs all    # places near the routes (network; slow; answers are saved)
node scripts/places-by-hand.mjs       # places added by hand (a real address or pin each)
node scripts/statewide-places.mjs     # places across Louisiana, plus those added by hand (network; slow; answers are saved)
node scripts/offline-basemap.mjs      # streets, parks, water for the offline map
node scripts/walking-links.mjs        # walking paths
node scripts/build-explore.mjs        # the web map's data
node scripts/qgis.mjs qfield          # the QField project zip
node scripts/qgis.mjs qfield-check    # works offline, names nobody
node scripts/publish-explore.mjs <empty dir>   # the page and the download, ready to publish
```

The shared map services (Overpass) are slow and often at capacity; the scripts rotate servers, wait, and reuse every saved answer, so an interrupted run resumes.

## What is public, and what is never stored

- **Public:** the explore page, its data files and the QField zip, on GitHub Pages from the `gh-pages` branch.
- **Never in the repository:** the OpenStreetMap place data (`explore/data.js`, `explore/statewide.js`, `qgis/layers/`), the generated phone files (`qgis/mobile/`, `qgis/qfield/`), and any other site's data. They are gitignored.
- **Before publishing:** scan the files, and the inside of the zip, for a person's name, login, email and local paths. QGIS writes the saver's login, full name and author into a project file; the build blanks all three and `qfield-check` fails if any is set.

## Rules the data keeps

- No fact without a cited page. Confirmed only from an organizer's, city's or transit authority's own page; tourism and news are Reported. A time with no cited page is null.
- A usual time from past seasons is never shown as a posted time. Views say "usually HH:MM (past seasons)" or "time not posted yet".
- Another site's list is a lead, never a source.
- Places from OpenStreetMap are leads: volunteer-edited, hours only where a volunteer typed them in, a Google Maps link for live status. Nothing from Google is fetched or stored.
- No people's names, feet and miles only, no em dashes, American spellings.

## Working on the fork

1. Branch from `origin/main`.
2. Run `npm run check`, `npm test`, `npm run build` and the go-live check. CI also checks every tracked file, so scan for em dashes, compiled files and generated data before pushing.
3. Open a pull request in the fork, wait for every check to pass, then merge it.
4. Republish the page when its files changed (the `gh-pages` branch is a build, not history, so it is the one push without a pull request).
5. Re-sync the notes vault.

## Keeping level with upstream

Upstream moves every day, and fork `main` carries its own tooling on top. To catch up:

1. In a scratch worktree, merge `upstream/main`, and for the data files both sides changed take upstream's version.
2. Do not push that merge. The public record check refuses the author addresses on upstream's own commits. Make one ordinary commit instead: `git write-tree`, then `git commit-tree <tree> -p origin/main`, then reset the branch to it.
3. Keep the append-only rules: every id already in `data/ids.json` stays, with its earlier date; publishers never disappear; a withdrawn source or notice gets `gone` with the day.
4. Run `npm run check`, `node scripts/check-ids.mjs --base origin/main`, `npm test` and `npm run build`, then open the pull request in the fork.
5. Afterwards rebuild the QField package (see the build steps above) under a new version name, and say so in `docs/todo.md`.

Work meant for upstream is branched from `upstream/main`, never from fork `main`. Each upstream pull request is one change, and nothing goes upstream without the owner's yes.

## Cutting a release

1. Build in order, as above, with the new `VERSION` in `qgis/build-qfield.py`; `qfield-check` must pass.
2. Search inside the zip, and the folder that will be published, for the owner's login, account name, email and local paths. None may be found.
3. Publish the page from an empty folder, then create the release with the same zip attached, in the style of the earlier ones. Both are public, so each needs the owner's yes.
