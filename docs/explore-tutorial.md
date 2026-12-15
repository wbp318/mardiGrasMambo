# The explore map: a walkthrough

This is a page that puts every QGIS layer on one map, so you can switch layers on and off without installing QGIS. It is for looking. Nothing on it changes the data. It is on the fork only; nothing here is proposed upstream.

## Build it and open it

```sh
node scripts/nearby-places.mjs all      # once: places near every traced route (needs the network, takes a few minutes)
node scripts/offline-basemap.mjs        # once: the streets the walking paths follow
node scripts/walking-links.mjs          # walking paths from parking, stops and restrooms to each route
node scripts/build-explore.mjs          # writes explore/data.js from the data and the layers
```

Then open `explore/index.html` in a browser. It works straight from the file. The street map tiles need the network; everything else is on your disk, including the map library (`explore/vendor/leaflet`, BSD-2).

To put it on a server, copy the `explore/` folder. Nothing in it needs a build step on the server.

## Publish it (the fork's public page)

```sh
node scripts/publish-explore.mjs <empty folder>   # the page plus an unofficial-experiment note, ready for GitHub Pages
```

The fork's page is served from the `gh-pages` branch. Rebuild the data, run the command into a fresh folder, and commit that folder's files to `gh-pages`. The page data holds OpenStreetMap place names, so it is built locally and never stored on `main`.

## The screen

- **Left panel:** search, layers, the distance slider, and notes.
- **Map:** drag to move, scroll or pinch to zoom.
- **How to use:** the button at the top right opens a short guide.

## Walkthrough

1. **It opens on New Orleans**, the same start as the phone project. Pick another place from **Jump to**.
2. **Pick a view.** The buttons under **Views** switch everything at once, the same as the phone project's map themes: Everything, Routes only, Parades only, Walking plan, Getting there, and Drinks and fuel.
3. **Read a route.** Every parade with a traced route has its line drawn in its color: green is Confirmed (an organizer's, city's or transit authority's own page gives the 2027 date), blue is Reported (tourism or news), gray is Expected (no 2027 date yet, so it shows the usual slot). Click a line or a dot for the parade, the date and time, and how sure the date is.
4. **See everything about one route.** Click **Everything about this route**, click a line, or use **Search**. The panel on the left lists every parade on that route with its date, time and how sure, the places near it, and the walking paths to it with the minutes. The map zooms to the route, and only that route's places and paths stay on. Click an empty spot, or **Show everything again**, to clear it.
5. **Filter by how sure.** Under Parades, untick Expected to see only dates a page states.
6. **Turn on places near routes.** Services (restrooms, parking, pharmacies, hospitals and first aid, streetcar and bus stops) and drinks and fuel (bars, liquor stores, gas stations) are on or one click away. **Food and nightlife** (restaurants, jazz clubs, comedy clubs, gentlemen's clubs) and **smoke shops and dispensaries** are off until you tick them, or pick the Food and nightlife or Smoke and cannabis view. Click a place for its address, its hours if the map has them, and a link that opens Google Maps for live hours and open or closed. Each box shows how many places there are. The slider hides any place farther than that many feet from a route, from 100 to 1,500 feet. It starts at 1,500, which shows everything the data holds: most kinds are searched 500 feet from a route, and the rare ones (clubs, jazz and comedy clubs, smoke shops, dispensaries) 1,500.
7. **Getting there on foot.** Tick **Walking paths to the route**, or pick the Getting there view. Dashed dark lines run along streets from the nearest parking, streetcar or bus stop and restroom to the route, and from the route's end to a stop. They keep off the parade route itself, and they show minutes at 3 miles an hour.
8. **Plan a walk.** Pick your route, choose the Walking plan view and set the slider to 300 feet. You see what is close enough to walk to between floats.

## Statewide places

The panel has a **Statewide** section: gentlemen's clubs, video poker and casinos, jazz and comedy clubs, bars, liquor stores, smoke shops and dispensaries across all of Louisiana, not only near a parade route. Tick one and the page loads the statewide file (about a minute on a slow phone connection, once). When a kind is ticked statewide, the near-the-route copy of it is hidden so dots do not double up. The map lists only what volunteers have mapped, so some places are missing, especially outside New Orleans. A short list of places added by hand from local knowledge is included; each says "added by hand" in its popup.

## Use it with no signal

The panel has a **Download for QField** link. Download the file, open QField on your phone, choose to open or import a project, and pick it. Parades, routes, places and walking paths all work with no signal. Only the street map underneath needs signal; offline streets show as you zoom in. Check a package with `node scripts/qgis.mjs qfield-check`.

## What to trust

- Parade dates come from the project's data and carry its rules: every date cites a page.
- Places come from OpenStreetMap, which volunteers edit. There are no hours, and a place may have closed. Treat one as a lead.
- Hours are only what a volunteer typed into the map, and many places have none. A place may have closed. The Google Maps link is how to see live hours and open or closed.
- Restrooms are leads from OpenStreetMap, not a city's own posted list. The project's rule for the real page is restrooms only where a city posts them.
- Walking paths are estimates along streets the map lists, not checked on the ground.
- Routes marked unreviewed are traced by a script from a route written in words. They can be wrong in ways a script cannot see.

## Use the same layers in QGIS

```sh
node scripts/qgis.mjs project           # builds qgis/mardi-gras.qgz, with the places layer when it exists
node scripts/qgis.mjs render <west,south,east,north> out.png
```

Open `qgis/mardi-gras.qgz`. The layer panel has the same layers: Regions, Traced routes, Parades, Near the routes (with the food and nightlife and the smoke and cannabis kinds unticked) and, after `statewide-places.mjs`, Statewide places (unticked). Use Layer Properties, Source, Query Builder to filter, for example `"kind" = 'toilets'` or `"feetFromRoute" < 200`. See `docs/qgis.md` for checking a route.

## Make a layer or a filter of your own

- A new place kind: add it to `KINDS` in `lib/nearby-places.mjs` (a label, a color, a group, a tag test and a map selector), add a test, then run the two commands above.
- A different distance: `node scripts/nearby-places.mjs all --feet 300`.

## Limits

- It is not a navigation app and has no turn-by-turn.
- Tiles need a connection. Offline use would need a packaged tile set, which this does not do.
- The place layer is not kept up to date by any watcher. Run the command again to refresh it, and delete `qgis/layers/nearby-raw/` first to fetch fresh answers.
