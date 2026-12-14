# QGIS

QGIS is used at authoring time to check traced routes and to see the whole season on one map. The page never runs it and nothing in the repository depends on it: `package.json` still lists no dependencies, CI does not need QGIS, and `npm test` does not call it. The layers and the project file are rebuilt from `data/` each time and are not committed.

It needs a QGIS you already have (3.34 or later; 3.40 LTR was used). On Windows the scripts look in `C:\OSGeo4W`; set `QGIS_PREFIX` for another place.

```sh
node scripts/qgis.mjs export                 # write qgis/layers/*.geojson (Node only, no QGIS needed)
node scripts/qgis.mjs project                # export, then build qgis/mardi-gras.qgz to open in QGIS
node scripts/qgis.mjs check                  # export, then check the layers with QGIS's geometry engine
node scripts/qgis.mjs render <west,south,east,north> <out.png>   # draw the project over the street map
```

## The layers

| Layer | One feature per | Colored by |
|---|---|---|
| Regions | Region, as its box from `region.json` | Dashed outline, labeled with the region name |
| Traced routes | Route group in `data/routes/` | Orange for an unreviewed trace, green for a developer-reviewed one |
| Parades | Parade, at its town (the town points in `data/drive-times.json`) | Green for Confirmed, blue for Reported, grey for Expected, for the season shown |

The parade layer shows the newest season in the data unless you give one: `node scripts/qgis-export.mjs 2026`. Each parade's properties carry its date, time, how sure the date is, its tags, its route status and its route group, so QGIS can filter and label on any of them.

The basemap in the project is OpenStreetMap's standard tile layer, loaded over the network. Map data: (c) OpenStreetMap contributors, Open Database License.

## What `check` tests

The check runs in QGIS with its GEOS geometry engine, over the exported layers:

1. Every route is a valid line, and QGIS's own ellipsoidal length agrees with the length in the route file to 3 percent (at least 0.03 miles).
2. Every route lies wholly inside the region whose box holds its middle.
3. Every parade's town point lies inside its own region's box.

`node scripts/qgis-export.mjs` also runs checks that need no map (`routeProblems` in `lib/qgis-layers.mjs`): the length is between 0.1 and 10 miles, every point is inside the route's own box in `data/route-defs.json`, the middle is inside its region, and there are no jumps of more than about a kilometre between points.

## Reviewing a trace

A trace is a line made from a route written in words, so it can be wrong in ways no script sees: a street the open data names differently, a corner joined across a gap, a turn onto the wrong cross street. To review one:

1. `node scripts/qgis.mjs project`, then open `qgis/mardi-gras.qgz`.
2. Zoom to the route and read it against the sources named in its `read from` in `data/route-defs.json`.
3. Or draw it without opening QGIS: `node scripts/qgis.mjs render -93.255,30.17,-93.19,30.25 lake-charles.png`.

Only a person who has done this sets `review` to `developer-reviewed`. Until then the page says the line is unreviewed.

## Adding a region

A new region needs a `bbox` in its `region.json` that does not overlap another region's box where it has routes. Where two boxes overlap, the region listed first in `edition.json` wins when a script has to say which region a route is in (`regionAt` in `lib/region-files.mjs`). The Regions layer shows the boxes side by side, so an overlap is easy to see.
