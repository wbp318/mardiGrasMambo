# QGIS, the explore map and the phone project: plan (fork only)

Everything here is on the fork. The only things sent upstream or to others are listed under "Upstream and others" below. The maintainer decides what, if anything, to take. Anything that might go upstream follows `CONTRIBUTING.md`: every fact cites a page, no people's names, feet and miles only, no em dashes. `docs/fork-guide.md` is the one-page map of how it all fits.

## Status (2026-12-19)

| Piece | State |
|---|---|
| Places near the routes: 15 kinds, 2,380 places within 500 feet of 113 route lines (package v12, built 2026-12-19) | Done: `scripts/nearby-places.mjs` |
| Statewide places across Louisiana (bars, liquor, clubs, video poker, smoke shops, dispensaries; thin outside New Orleans) plus a hand-made list for what the map lacks | Done: `scripts/statewide-places.mjs`, `scripts/places-by-hand.mjs` |
| Parade route lines, parades at route start, walking paths ("Getting there", 287 paths) | Done: `scripts/walking-links.mjs`, `lib/walking.mjs` |
| Offline street map (58,293 streets, 1,505 parks, 511 water areas, 296 streetcar lines) | Done: `scripts/offline-basemap.mjs` |
| Offline QField project (v12 is the newest; released on the fork as `qfield-v12`), tested on an iPhone in earlier versions | Done: `node scripts/qgis.mjs qfield`, checked by `qfield-check` |
| Explore web map, public on the fork's GitHub Pages | Done: `explore/`, `scripts/build-explore.mjs`, `scripts/publish-explore.mjs` |
| QGIS plugin, Mardi Gras Tools (nearby places, track vs route) | Done: `qgis/plugin/`, `docs/qgis-plugin.md` |
| New Orleans start times read from the krewes' own pages | Done for 15 parades on 2026-12-15; nine of those, read again on 2026-12-19, went upstream in #364; see "Times" |
| Android steps for the QField download | Written from QField's documentation, not tested |
| GPS track layer and field notes layer in QField | Not built (see below) |

## Phone project (items 1 to 4 done and tested on an iPhone, 2026-12-15)

1. **Tap-to-read popups.** A card per parade (name, town, date, time, how sure) and per place (kind, feet from the route, volunteer-edited note), instead of a raw attribute table.
2. **Bookmarks and map themes.** One-tap jumps to the start and every region (routes are found with QField's search, because QField draws each bookmark as a pin). Ten themes, from Everything to Statewide clubs, smoke shops, dispensaries.
3. **Offline map tuning.** Smaller symbols and labels for a phone's density, layers that appear only at scales where they read, an online street map underneath for signal, labels only when zoomed in.
4. **Cleaner look.** Only parades, routes, places and paths answer a tap; cards with readable fields and no NULL; the project opens on New Orleans.

Then, after a test on a real phone:

5. **GPS track layer.** Record a walk and compare it with the traced line.
6. **Field notes layer.** A pin form with a photo and a note, synced back to QGIS. Notes are leads, not facts.

## QGIS features, done and later

Done:
- **Track-vs-trace check**, in the plugin (`qgis/plugin/`), tested in QGIS.
- **Walking time from parking**, as the "Getting there" paths.
- **A QGIS plugin**, Mardi Gras Tools.

Later:
- **Route sheets (Atlas).** One PDF page per route: the map, date and time, how sure, the cited source, nearby services.
- **Season timeline.** QGIS's Temporal Controller, and a matching date slider on the web map.
- **Clash finder.** Routes close together on the same day and time.
- **Own offline map tiles.** Render our streets to MBTiles so QField has a full offline basemap, with no use of OpenStreetMap's tile servers.
- **Accessibility layer** from OpenStreetMap tags. Patchy, so a lead only.
- **A hand-made list of places** for what OpenStreetMap lacks (for example Bourbon Street clubs): a name, a place found by a public address search, each marked as added by hand.

## Times: fill in as many as possible

A first phone test (2026-12-15) showed a parade with a date and no time. That is the data rule working: a time with no cited page is null, and Confirmed comes only from an organizer's, city's or transit authority's own page. The aim now is to get a cited time onto as many parades as possible.

Where the 2027 season stood on 2026-12-19, after the fork caught up with upstream (351 series in the data, 350 parades in the QGIS layers):

| Group | Parades | With a posted 2027 time | Without |
|---|---|---|---|
| Confirmed or Reported date (146 Confirmed, 98 Reported) | 244 | 199 | 45 |
| Expected (no 2027 date yet) | 107 | 0 (an Expected parade has no posted time) | 107, shown as "usually HH:MM (past seasons)" when a past season has one (85 do) |

Of the 45 dated parades with no posted time, 31 show "usually HH:MM (past seasons)" and 14 show "time not posted yet". 22 Expected parades have no time of any kind. The upstream maintainer runs the date passes now (upstream issues 292 and 361), so these numbers move every week; `node scripts/add-run.mjs --todo <region>` lists what a region still lacks.

**Found and fixed 2026-12-15:** before this, the phone and web views fell back to a parade's usual (past seasons) time and showed it as a plain time when a dated run had none: 53 parades showed last season's time as if it were this season's. The layers now keep `time` (posted for 2027) apart from `usualTime`, and every view says "usually" or "not posted yet".

**New Orleans pass, 2026-12-15 (fork PR 17):** a comparison with another site's list (the same dates on all 46 matches) pointed at parades whose own pages might state a time. Read on each krewe's own page: 15 start times added (Confirmed), 7 dates confirmed without a time, and one new 2027 run (N.O.M.T.O.C.). That site is not a source: its listing says its times are "based on each parade's traditional day to roll". Endymion's "4:00 pm" (Samedi Gras, the block party) and Bosom Buddies' 11:15 AM (a ceremony) were not used. About 24 New Orleans parades still show no 2027 time on a page that could be read, among them Rex, Zulu, Thoth, Bacchus, Proteus, Chaos, Babylon, d'Etat and Iris; re-read their own pages after the late-December lists.

**Caught up with upstream, 2026-12-18 and 19 (fork pull request 43):** the maintainer read many of those pages itself, so the fork took upstream's version of the New Orleans files. Eight of the fork's times were then missing upstream. On 2026-12-19 each was read again on the krewe's own page, and nine times (two of them new runs, for Femme Fatale and Orpheus) went upstream as pull request 364.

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

## Upstream and others

The upstream contribution rules say: for a new feature, open an issue first; one change per pull request. The maintainer's page (mardigrasmambo.app) is an installable offline-first site, so one "big" pull request of everything here would not fit. Sent so far, each at the owner's request, and where each stands on 2026-12-18:

- **Louisiana data (#279, idea issue #278):** taken after two fixes (a start time with no cited page was set to unknown, and one source link now points at the parade page). Merged.
- **Traced routes (#284):** four Lake Charles and Alexandria routes as their own small pull request. Merged. The map manifest was left alone, because the maintainer cuts the map release.
- **Small ones, all merged:** #285 makes a manifest test pass on Windows, #286 links this fork's QGIS guide from `docs/how-it-works.md`, and #287 adds parsers for the Visit Baton Rouge and Cajun Coast listing pages.
- **Date and source fixes:** #329 (Krewe of Janus and Krewe de Riviere cite their own pages) and #330 (five parades confirmed on their organizers' own pages) are merged. #331 (a children's parade in Monroe) was closed by us: children's parades are not wanted upstream for now.
- **Open:** #363 rechecks seven early Louisiana runs for upstream issue #361 (runs the season bot cannot read). CI is green and it waits for review.
- **Declined, so kept in this fork:** the QGIS tooling (#274, closed), the QGIS package pull request (#283, closed by us), the offline QField project, the QGIS plugin, the places layers and this explore map. Nothing upstream depends on them.
- **Upstream idea issue #281:** an optional places-near-the-route layer. Closed as not planned. The places layers stay here.
- **QGIS project issue 68619:** a Processing algorithm to compare a GPS track with a reference line. A QGIS maintainer answered that new algorithms must be written in C++, not Python, and that a pull request must follow the project's AI-use rules. Nothing more is planned.
- **A thank-you issue** on the repository of the site whose public API was used for a read-only cross-check (all 46 matched dates agreed, 28 of 30 routes agreed within 150 feet). The owner answered, closed it, and said they are trying to source parade permits for times. None of that site's data is stored here.

What the maintainer now does, so this fork need not: the route pipeline (upstream issue #320, with the review in #321 and #290), the Louisiana date passes (#292), parsers for the listing pages that can be read (#291) and the hand recheck of runs the bot cannot read (#361).

He also welcomed parsers for the other listing pages. Visit Lake Charles and Explore Houma refuse automated readers, and the Monroe-West Monroe page still shows 2026, so those wait.

Not a fit as is: places from OpenStreetMap (bars, smoke shops, dispensaries, clubs, restaurants), because the site's rule is nothing guessed and restrooms only where a city posts them, and a place's name may be a person's name. These stay on the fork.

## Statewide places (added 2026-12-15)

Gentlemen's clubs, video poker and casinos, jazz and comedy clubs, bars, liquor stores, smoke shops and dispensaries across all of Louisiana, near a parade route or not (`node scripts/statewide-places.mjs`; one question per kind to the public map services, saved in `qgis/layers/statewide-raw/`), plus a short list added by hand (below).

- **Why a separate layer.** The near-the-route layer only looks within a set distance of a traced route (500 feet, 1,500 for the rare kinds). The French Quarter's clubs are outside that, and the map lists only a handful of them by tag: a first check found 3 in the Uptown-to-Quarter area, one of them 570 feet from a route, and two tagged as plain bars. The statewide layer has no route limit, and a bar named for a club (gentlemen's, cabaret, burlesque, strip club) is read as a club.
- **Where it shows.** Web map: its own section, off until ticked, loaded from `statewide.js` only when ticked. QField: two layers (clubs, video poker, smoke shops, dispensaries; bars and liquor stores), switched off, drawn from about 1:400,000 and closer, with their own themes. Desktop QGIS: one layer, unticked.
- **The data is thin outside New Orleans.** OpenStreetMap is volunteer-edited, so a place nobody mapped, or mapped without the right tag, is not here. A search of the whole northeast (Arkansas line to south of Winnsboro, Ouachita River to the Mississippi: East Carroll, Madison, Tensas, Richland, Franklin, West Carroll, Morehouse and neighbors) found 6 bars and pubs, 10 liquor stores, 6 vape shops, one place tagged video poker, and none of the places a local named. Many clubs on Bourbon Street may also be missing.
- **No bulk public list.** Louisiana's Office of Alcohol and Tobacco Control and the State Police gaming division license these businesses, but neither publishes a downloadable list of retail permits or video poker locations that was found; a permit can only be looked up one at a time on a search page, and that is not automated here.
- **Added by hand (`places/by-hand.json`, kept off the repository because it holds business names; `places/by-hand.example.json` shows the format; `node scripts/places-by-hand.mjs`).** For what the map lacks, from a person's local knowledge. Each entry needs a real address or a pin (lat and lon). An address is found with the U.S. Census Bureau's address geocoder, then OpenStreetMap's Nominatim, and only the address and parish go out. An entry with neither is listed and left out, never placed in a town by guess. Where an exact number has no match, `positionAddress` names the nearest number on the same road that does, and the note says so. Each is labeled "added by hand" in every view, is a lead like every place here, and can be a bar and video poker at once (two points on one spot). Directory pages (not scraped; found one search at a time) agreed on the addresses of five East Carroll, Madison and Richland places; one still needs a pin.
- **To add more:** give a name, a parish and an address, or a Google Maps pin (right-click a spot, then "What's here?", for the latitude and longitude). Better still, add the place to OpenStreetMap: it then shows up here, and for everyone else.
- **Rules.** Same as every places layer: a lead, never a fact; hours only from the map; a Google Maps link for live status; off by default; fork only.

## Rules this work keeps

- OpenStreetMap data carries its credit and license (Open Database License) in every output.
- OpenStreetMap's tile servers are never used to pre-fetch tiles for offline use. The offline map is built from OpenStreetMap data.
- Places are leads, not facts: volunteer-edited; hours only where a volunteer typed them into the map; a Google Maps link for live status.
- Place names are not added to the project's data files.
- Check each city's rules on glass and to-go drinks before any public page mentions them.
- Another site's list is a lead, never a source. A time counts only when the parade's own page states a 2027 date and time.
- Before anything is published, scan the files, including inside a zip, for the user's name, login, email and local paths.

## Open questions

- Whether any of the places layer belongs on the real site: asked in issue #281, closed as not planned. The places layers stay in this fork.
- A track-versus-line algorithm in QGIS core: asked in issue 68619. A QGIS maintainer answered that new algorithms must be written in C++, so the plugin stays a plugin.
- Whether the field notes layer needs a place to sync other than a person's own files.
- Whether to publish the plugin on the official QGIS plugin site (it needs a free account the owner would create).
