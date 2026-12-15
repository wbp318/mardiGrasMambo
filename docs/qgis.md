# QGIS

QGIS is used at authoring time to check traced routes and to see the whole season on one map. The page never runs it and nothing in the repository depends on it: `package.json` still lists no dependencies, CI does not need QGIS, and `npm test` does not call it. The layers and the project file are rebuilt from `data/` each time and are not committed.

It needs a QGIS you already have (3.34 or later; 3.40 LTR was used). On Windows the scripts look in `C:\OSGeo4W`; set `QGIS_PREFIX` for another place.

```sh
node scripts/qgis.mjs export                 # write qgis/layers/*.geojson (Node only, no QGIS needed)
node scripts/qgis.mjs project                # export, then build qgis/mardi-gras.qgz to open in QGIS
node scripts/qgis.mjs check                  # export, then check the layers with QGIS's geometry engine
node scripts/qgis.mjs render <west,south,east,north> <out.png>   # draw the project over the street map
node scripts/qgis.mjs package                # write qgis/mobile/: a GeoPackage, a GPX and a KML for a phone
node scripts/qgis.mjs qfield                 # package, then qgis/qfield/mardi-gras-nola-v8.zip: a project that works with no signal
node scripts/nearby-places.mjs all           # places near every traced route (see docs/qgis-and-phone-plan.md)
node scripts/offline-basemap.mjs             # streets, parks and water around the routes, for the offline project
node scripts/walking-links.mjs                # walking paths from parking, stops and restrooms to each route (needs the two steps above)
node scripts/statewide-places.mjs             # bars, liquor stores, gentlemen's clubs, smoke shops and dispensaries across Louisiana, near a route or not
node scripts/build-explore.mjs               # the layered web map in explore/ (see docs/explore-tutorial.md)
node scripts/build-plugin.mjs               # the QGIS plugin zip (see docs/qgis-plugin.md)
```

## The layers

| Layer | One feature per | Colored by |
|---|---|---|
| Regions | Region, as its box from `region.json` | Dashed outline, labeled with the region name |
| Traced routes | Route group in `data/routes/` | Orange for an unreviewed trace, green for a developer-reviewed one |
| Parades | Parade, at its town (the town points in `data/drive-times.json`) | Green for Confirmed, blue for Reported, gray for Expected, for the season shown |

The parade layer shows the newest season in the data unless you give one: `node scripts/qgis-export.mjs 2026`. Each parade's properties carry its date, time, how sure the date is, its tags, its route status and its route group, so QGIS can filter and label on any of them.

The basemap in the project is OpenStreetMap's standard tile layer, loaded over the network. Map data: (c) OpenStreetMap contributors, Open Database License.

## What `check` tests

The check runs in QGIS with its GEOS geometry engine, over the exported layers:

1. Every route is a valid line, and QGIS's own ellipsoidal length agrees with the length in the route file to 3 percent (at least 0.03 miles).
2. Every route lies wholly inside the region whose box holds its middle.
3. Every parade's town point lies inside its own region's box.

`node scripts/qgis-export.mjs` also runs checks that need no map (`routeProblems` in `lib/qgis-layers.mjs`): the length is between 0.1 and 10 miles, every point is inside the route's own box in `data/route-defs.json`, the middle is inside its region, and there are no jumps of more than about half a mile between points.

## Reviewing a trace

A trace is a line made from a route written in words, so it can be wrong in ways no script sees: a street the open data names differently, a corner joined across a gap, a turn onto the wrong cross street. To review one:

1. `node scripts/qgis.mjs project`, then open `qgis/mardi-gras.qgz`.
2. Zoom to the route and read it against the sources named in its `read from` in `data/route-defs.json`.
3. Or draw it without opening QGIS: `node scripts/qgis.mjs render -88.93,30.38,-88.86,30.42 biloxi.png`.

Only a person who has done this sets `review` to `developer-reviewed`. Until then the page says the line is unreviewed.

## A copy for a phone

`node scripts/qgis.mjs package` writes `qgis/mobile/` for whoever checks routes in the field. It is a copy for looking, not part of the page and not a way to change the data.

| File | Opens in | Runs on |
|---|---|---|
| `mardi-gras.gpkg` (regions, routes, parades) | QField, QGIS's own mobile app, with no signal | iOS and Android |
| `routes.gpx` | Organic Maps, OsmAnd, Gaia GPS and most hiking apps | iOS and Android |
| `routes.kml` | Google Earth, Organic Maps, Avenza and others | iOS and Android |

QField does not carry an offline street map on its own. Package the project with the QFieldSync plugin in QGIS to bundle one, or use the GPX in an offline map app, which brings its own street maps. Neither step is automated here. A line drawn or corrected on a phone is a note for a person to read against the sources: a route stays a sentence in `data/route-defs.json`.

## Adding a region

A new region needs a `bbox` in its `region.json` that does not overlap another region's box where it has routes. Where two boxes overlap, the region listed first in `edition.json` wins when a script has to say which region a route is in (`regionAt` in `lib/region-files.mjs`). The Regions layer shows the boxes side by side, so an overlap is easy to see.

## The offline phone project (QField)

`node scripts/qgis.mjs qfield` writes `qgis/qfield/mardi-gras-nola-v8.zip`. It holds one QGIS project and one GeoPackage with the regions, traced routes, parades, places near the routes and a street map (streets, streetcar lines, parks, water) cut from OpenStreetMap data around the routes. It needs no signal. The street map is built from data, not downloaded tiles, because OpenStreetMap's tile servers do not allow pre-fetching tiles for offline use.

To test on an iPhone: get the zip onto the phone (AirDrop from a Mac, iCloud Drive, a cloud drive or email to yourself), then in QField choose the open or import option and pick the zip. Read `docs/explore-tutorial.md` for what each layer means. Rivers drawn as relations (the Mississippi) are not in the street map yet.

### What the phone project does

- **Opens on New Orleans**, not the whole Gulf. The Start here bookmark returns to it. The project has a new name each version (`mardi-gras-nola-v8`) because QField remembers a project's view by name; delete the older project in QField when you load a new one.
- **An online street map underneath**, drawn only for the view on screen and only with signal. With no signal it is blank at region scale and the offline streets take over once zoomed in.
- **Scale-aware layers.** Regions and parade dots show at every scale. Routes appear at about 1:400,000 and closer, streets and parks at 1:80,000, places near routes at 1:40,000, with labels only when zoomed in. Parade dots cluster into counted bubbles when zoomed out.
- **A tap shows a short card**, not a data table: readable field names, no internal codes, a When line and a How sure line for parades, a note on where places come from.
- **Parade routes.** Each parade with a traced route has its line drawn, colored by how sure its date is (green Confirmed, blue Reported, gray Expected). Tap a line for the parade, the date and time, how sure, and the route's length. A parade's dot sits at the start of its route, so dots spread out along the streets. Tap a dot for the same card.
- **Getting there.** Dashed dark lines are walking paths along streets from the nearest parking, streetcar or bus stop and restroom to the route, and from the route's end to a stop, with the minutes at 3 miles an hour. They keep off the parade route itself. They are estimates along streets the map lists, not checked on the ground. The Getting there theme shows them.
- **Restrooms** come from OpenStreetMap (volunteer-edited), not from a city's own page, so they are leads on the fork. The project's own rule for the real page is restrooms only where a city posts them.
- **More kinds of place, off until you tick them.** Restaurants, jazz clubs, comedy clubs and gentlemen's clubs are one layer; smoke shops and dispensaries are another. Both are in the project and switched off. Tick them in the layer list, or use the Food and nightlife or Smoke and cannabis themes. In desktop QGIS they are categories in the places layer, unticked in the legend. A place card shows its address, its hours if the map has them, and a Google Maps link for live hours.
- **Works with no signal.** Every layer reads from the project's own GeoPackage except one online street map, which is blank with no signal. Offline streets draw from 1:150,000 and closer. `node scripts/qgis.mjs qfield-check` verifies it, and also that the project names nobody (QGIS records the saver's login, full name and author in a project file; the build blanks all three).
- **Statewide places, off until you tick them.** Two layers hold bars and liquor stores, and gentlemen's clubs, jazz and comedy clubs, smoke shops and dispensaries, across all of Louisiana (`node scripts/statewide-places.mjs`). They draw from about 1:400,000 and closer and have their own themes. In desktop QGIS they are one layer, unticked.
- **No NULL on a card.** Every line on a card says something: a parade with no time says `time not posted yet`, a place with no name on the map says `No name on the map`, and a route with no trace says why. Checked across every parade, parade route, place and walking path.
- **Taps stay clean.** Only parades, parade routes, places near routes and walking paths answer a tap. The regions, streets, parks, water and online map do not, because QField highlights every layer under the finger and a region box would paint the whole screen yellow.
- **Bookmarks** for the start and every region (QField draws each bookmark as a pin, so routes are found with the search button instead).
- **Map themes**, one tap each: Everything, Routes only, Parades only, Walking plan (restrooms, parking, pharmacies, medical, streetcar and bus stops) and Drinks and fuel.

