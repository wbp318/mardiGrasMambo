# The explore map: a walkthrough

This is a page that puts every QGIS layer on one map, so you can switch layers on and off without installing QGIS. It is for looking. Nothing on it changes the data. It is on the fork only; nothing here is proposed upstream.

## Build it and open it

```sh
node scripts/nearby-places.mjs all      # once: places near every traced route (needs the network, takes a few minutes)
node scripts/build-explore.mjs          # writes explore/data.js from the data and the layers
```

Then open `explore/index.html` in a browser. It works straight from the file. The street map tiles need the network; everything else is on your disk, including the map library (`explore/vendor/leaflet`, BSD-2).

To put it on a server, copy the `explore/` folder. Nothing in it needs a build step on the server.

## The screen

- **Left panel:** search, layers, the distance slider, and notes.
- **Map:** drag to move, scroll or pinch to zoom.
- **How to use:** the button at the top right opens a short guide.

## Walkthrough

1. **Start with the season.** The map opens on all regions with the parades on it. Green dots are Confirmed, which means an organizer's, city's or transit authority's own page gives the 2027 date. Blue is Reported by tourism or news. Grey is Expected: no 2027 date yet, so the parade shows its usual slot.
2. **Read a dot.** Tap or click one. It shows the parade, the town, the date and time, and how sure the date is.
3. **Filter by how sure.** Under Parades, untick Expected to see only dates a page states. Untick Confirmed and Reported to see only what is still open.
4. **Show the routes.** Traced routes are the lines. Green is a route a developer has reviewed against its sources. Orange is an unreviewed trace, so read it against the parade's own page before you rely on it.
5. **Pick a route.** Click a line. It turns bold, the map zooms to it, and the places layer shows only places near that route. Click an empty spot on the map, or Clear, to see everything again.
6. **Turn on places near routes.** Two groups of checkboxes: Services (restrooms, parking, pharmacies, hospitals and first aid, streetcar and bus stops) and Drinks and fuel (bars, liquor stores, gas stations). Each box shows how many places there are.
7. **Set the distance.** The slider hides any place farther than that many feet from a route, from 100 to 500 feet.
8. **Search.** Type two letters or more of a parade, town or route. Tap a result to fly to a parade or pick a route.
9. **Plan a walk.** Pick your route, turn on Restroom and Parking and Streetcar stop, and set the slider to 300 feet. You now see what is close enough to walk to between floats.

## What to trust

- Parade dates come from the project's data and carry its rules: every date cites a page.
- Places come from OpenStreetMap, which volunteers edit. There are no hours, and a place may have closed. Treat one as a lead.
- Routes marked unreviewed are traced by a script from a route written in words. They can be wrong in ways a script cannot see.

## Use the same layers in QGIS

```sh
node scripts/qgis.mjs project           # builds qgis/mardi-gras.qgz, with the places layer when it exists
node scripts/qgis.mjs render <west,south,east,north> out.png
```

Open `qgis/mardi-gras.qgz`. The layer panel has the same layers: Regions, Traced routes, Parades and Near the route. Use Layer Properties, Source, Query Builder to filter, for example `"kind" = 'toilets'` or `"feetFromRoute" < 200`. See `docs/qgis.md` for checking a route.

## Make a layer or a filter of your own

- A new place kind: add it to `KINDS` in `lib/nearby-places.mjs` (a label, a colour, a group, a tag test and a map selector), add a test, then run the two commands above.
- A different distance: `node scripts/nearby-places.mjs all --feet 300`.

## Limits

- It is not a navigation app and has no turn-by-turn.
- Tiles need a connection. Offline use would need a packaged tile set, which this does not do.
- The place layer is not kept up to date by any watcher. Run the command again to refresh it, and delete `qgis/layers/nearby-raw/` first to fetch fresh answers.
