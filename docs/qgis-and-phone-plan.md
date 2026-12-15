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

## Times: fill in as many as possible

A first phone test (2026-12-15) showed a parade with a date and no time. That is the data rule working: a time with no cited page is null, and Confirmed comes only from an organizer's, city's or transit authority's own page. The aim now is to get a cited time onto as many parades as possible.

Where the 2027 season stood on 2026-12-15, after the New Orleans pass below (303 parades in the QGIS layers):

| Group | Parades | With a posted 2027 time | Without |
|---|---|---|---|
| Confirmed or Reported date | 191 | 141 | 50 |
| Expected (no 2027 date yet) | 112 | 0 (an Expected parade has no posted time) | 112, shown as "usually HH:MM (past seasons)" when a past season has one |

Of the 50 dated parades with no posted time, 37 show "usually HH:MM (past seasons)" and 13 show "time not posted yet". 19 of all 303 have no time of any kind.

**Found and fixed 2026-12-15:** before this, the phone and web views fell back to a parade's usual (past seasons) time and showed it as a plain time when a dated run had none: 53 parades showed last season's time as if it were this season's. The layers now keep `time` (posted for 2027) apart from `usualTime`, and every view says "usually" or "not posted yet".

**New Orleans pass, 2026-12-15 (fork PR 17):** a comparison with another site's list (the same dates on all 46 matches) pointed at parades whose own pages might state a time. Read on each krewe's own page: 15 start times added (Confirmed), 7 dates confirmed without a time, and one new 2027 run (N.O.M.T.O.C.). That site is not a source: its listing says its times are "based on each parade's traditional day to roll". Endymion's "4:00 pm" (Samedi Gras, the block party) and Bosom Buddies' 11:15 AM (a ceremony) were not used. About 24 New Orleans parades still show no 2027 time on a page that could be read, among them Rex, Zulu, Thoth, Bacchus, Proteus, Chaos, Babylon, d'Etat and Iris; re-read their own pages after the late-December lists.

Steps, in order:

1. **The parades with no posted time.** For each, read the organizer's page, then the city's, then the tourism page, and record a time only where a page states one, with that page cited. A time from tourism or news makes the run Reported, never Confirmed.
2. **Reported to Confirmed.** Where an organizer's, city's or transit authority's own page posts the time and date, move the run to Confirmed.
3. **Expected to dated.** For the Expected parades showing a past season's usual time, replace it with the 2027 time as organizers post it. The late-December pass (issue 18, after the lists publish around 12-26) is the big one.
4. **Source watch.** Teach `scripts/watch-sources.mjs` to flag a changed time on a source page, not only a changed date. It already misses dates written like "06 Feb" and does not press "Load More"; fix those too.
5. **Say it plainly in every view.** On the phone and the web map, show "time not posted yet" instead of NULL, and "usually 18:00" for an Expected parade (times in 24-hour form, like 14:00) so last season's time is not read as 2027's. Done in the phone project v6 and the explore map.
6. **Count it.** After each pass, print how many parades have a time, by certainty, so progress is a number.

Rules these steps keep: no fact without a cited page; a time with no cited page stays null; Confirmed only from an organizer, city or transit authority page; no people's names; feet and miles only.

## Hours, open or closed, and more kinds of place

Added 2026-12-15: smoke shops, dispensaries, gentlemen's clubs, jazz clubs, comedy clubs and restaurants, off until ticked, in the web map, the phone project and QGIS.

- **Hours.** Only what a volunteer typed into OpenStreetMap (`opening_hours`), shown as "from the map, may be out of date", and "not listed on the map" when there is none. Many places have none.
- **Open or closed now, from Google.** Every named place carries a link that opens Google Maps for that exact place, so a person sees live hours and status from Google itself. Nothing is fetched from Google by the page or the scripts. We do not scrape Google Search or Maps: its terms forbid it, and doing it would mean getting past its bot checks.
- **Google Places API, if live status inside the map is wanted.** It needs an API key, a billing account and a call per place, and its terms limit storing what it returns, so it can only be asked live from a person's own page with their own key (referrer-restricted), never baked into the data. Not built; a decision for later.
- **Order of kinds.** A place gets the first kind that fits, so a bar tagged jazz is a jazz club, not a plain bar.
- **Adult businesses.** Gentlemen's clubs, smoke shops and dispensaries are off by default and labeled; the page notes some places are adults only.

## Offline with QField, and the file the page serves

- The phone project reads only from its own GeoPackage (checked by `node scripts/qgis.mjs qfield-check`): every layer except one online street map. With no signal that one map is blank and everything else works: parades, routes, places, walking paths, regions and the offline streets (drawn from 1:150,000 and closer).
- The web page offers the project as a download ("Use it with no signal"), so a person can get the file from the page and open it in QField.
- To test: put the phone in airplane mode and open the project.

## Upstream (BirchDesignLab/mardiGrasMambo)

Nothing in this section has been sent. The upstream contribution rules say: for a new feature, open an issue first; one change per pull request. The maintainer's page (mardigrasmambo.app) is an installable offline-first site. So a single "big" pull request of everything here would not fit. What could go, one at a time and each after an idea issue where it is a feature:

- Already open: the QGIS tooling (#274) and the Louisiana data (#279, idea issue #278).
- Possible later, each its own issue and PR: the traced Louisiana routes (after the map release), a "download the offline project" idea, the walking paths between a route and parking or a stop.
- Not a fit as is: places from OpenStreetMap (bars, smoke shops, dispensaries, clubs, restaurants), because the site's rule is nothing guessed and restrooms only where a city posts them, and a place's name may be a person's name. These stay on the fork.

## Statewide places (added 2026-12-15)

Gentlemen's clubs, jazz and comedy clubs, bars, liquor stores, smoke shops and dispensaries across all of Louisiana, near a parade route or not (`node scripts/statewide-places.mjs`; one question per kind to the public map services, saved in `qgis/layers/statewide-raw/`).

- **Why a separate layer.** The near-the-route layer only looks within a set distance of a traced route (500 feet, 1,500 for the rare kinds). The French Quarter's clubs are outside that, and the map lists only a handful of them by tag: a first check found 3 in the Uptown-to-Quarter area, one of them 570 feet from a route, and two tagged as plain bars. The statewide layer has no route limit, and a bar named for a club (gentlemen's, cabaret, burlesque, strip club) is read as a club.
- **Where it shows.** Web map: its own section, off until ticked, loaded from `statewide.js` only when ticked. QField: two layers (clubs, smoke shops, dispensaries; bars and liquor stores), switched off, drawn from about 1:400,000 and closer, with their own themes. Desktop QGIS: one layer, unticked.
- **Limits.** OpenStreetMap is volunteer-edited, so a place that nobody mapped, or mapped without the right tag, is not here. Many clubs on Bourbon Street may be missing. The fix is more mapping, or a hand-made list of names to look up and add (a name, then a place found by a public address search), each marked as added by hand. Not built yet.
- **Rules.** Same as every places layer: a lead, never a fact; hours only from the map; a Google Maps link for live status; off by default; fork only.

## Rules this work keeps

- OpenStreetMap data carries its credit and license (Open Database License) in every output.
- OpenStreetMap's tile servers are never used to pre-fetch tiles for offline use. The offline map is built from OpenStreetMap data.
- Places are leads, not facts: volunteer-edited, no hours.
- Place names are not added to the project's data files.
- Check each city's rules on glass and to-go drinks before any public page mentions them.

## Open questions

- Whether the maintainer would want any of this on the real site, and if so which layer (an idea issue first, upstream).
- Whether the field notes layer needs a place to sync other than a person's own files.
