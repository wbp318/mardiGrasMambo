# QGIS, the explore map and the phone project: plan (fork only)

Everything here is on the fork. Nothing is proposed upstream. The maintainer decides later what, if anything, he takes. Anything that might go upstream follows `CONTRIBUTING.md`: every fact cites a page, no people's names, feet and miles only, no em dashes.

## Status

| Piece | State |
|---|---|
| Places near routes (bars, liquor, gas, restrooms, parking, pharmacies, medical, transit) | Done: `scripts/nearby-places.mjs`, all 55 traced routes, 1,182 places |
| Explore web map with layer switches and a route filter | Done: `explore/`, build with `scripts/build-explore.mjs` |
| Tutorial | Done: `docs/explore-tutorial.md` |
| QGIS plugin, Mardi Gras Tools (nearby places, track vs route) | Built: `qgis/plugin/`, docs in `docs/qgis-plugin.md` |
| Parade route lines, parades at route start, walking paths ("Getting there") | Built: `scripts/walking-links.mjs`, `lib/walking.mjs` |
| Offline street map (own streets, parks, water) | In progress: `scripts/offline-basemap.mjs` |
| QField project package for iPhone | In progress: `node scripts/qgis.mjs qfield` |
| Mississippi Coast routes | Included (22 routes) |
| The four traced Louisiana routes | Included, linked to their parades |

## Phone project (items 1 to 4 done on 2026-12-15, to test on a real phone)

1. **Tap-to-read popups.** A card per parade (name, town, date, time, how sure) and per place (kind, feet from the route, volunteer-edited note), instead of a raw attribute table.
2. **Bookmarks and map themes.** One-tap jumps to every region and route. Themes: Routes only, Parades only, Walking plan (restrooms, parking, streetcar stops), Everything.
3. **Offline map tuning.** Bigger street labels, a lighter daylight look, labels only when zoomed in, a legend.
4. **Cleaner look.** Larger tap targets, route labels by scale, a short on-phone guide.

Then, after a test on a real phone:

5. **GPS track layer.** Record a walk and compare it with the traced line.
6. **Field notes layer.** A pin form with a photo and a note, synced back to QGIS. Notes are leads, not facts.

## QGIS features, later

- **Route sheets (Atlas).** One PDF page per route: the map, date and time, how sure, the cited source, nearby services.
- **Track-vs-trace check.** A script that scores a recorded GPS track against a traced line and lists where it drifts. A person still decides when a route is reviewed.
- **Walking time from parking.** Shortest walking paths over our street layer, shaded on the map.
- **Season timeline.** QGIS's Temporal Controller, and a matching date slider on the web map.
- **Clash finder.** Routes close together on the same day and time.
- **Own offline map tiles.** Render our streets to MBTiles so QField has a full offline basemap, with no use of OpenStreetMap's tile servers.
- **A QGIS plugin** with buttons for check routes, find nearby places and export the web map.
- **Accessibility layer** from OpenStreetMap tags. Patchy, so a lead only.

## Rules this work keeps

- OpenStreetMap data carries its credit and license (Open Database License) in every output.
- OpenStreetMap's tile servers are never used to pre-fetch tiles for offline use. The offline map is built from OpenStreetMap data.
- Places are leads, not facts: volunteer-edited, no hours.
- Place names are not added to the project's data files.
- Check each city's rules on glass and to-go drinks before any public page mentions them.

## Open questions

- Whether the maintainer would want any of this on the real site, and if so which layer (an idea issue first, upstream).
- Whether the field notes layer needs a place to sync other than a person's own files.
