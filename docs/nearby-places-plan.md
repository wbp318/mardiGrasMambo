# Places near a route: plan (fork only)

A proof of concept lives in `lib/nearby-places.mjs` and `scripts/nearby-places.mjs`. It writes bars, liquor stores and gas stations within a chosen distance (default 500 feet) of one traced route as a QGIS layer. Nothing here is on the page, and nothing here is proposed upstream yet.

```sh
node scripts/nearby-places.mjs nola-uptown-a 500
```

## What the proof of concept does

- Sends only the route's box (four numbers) to the OpenStreetMap map service, so nothing about a person goes out.
- Keeps each place that is within the distance of the line, with its kind, its name if the map has one, and its distance in feet.
- Writes `qgis/layers/nearby.geojson` (not committed) to open next to the routes in QGIS.

## What it cannot say

OpenStreetMap is edited by volunteers. It has no hours, no open or closed, and no promise a place still exists. A place on this layer is a lead to look at, never a fact. That matters because the project's rule is no fact without a cited page.

## Steps, in order

1. Done: one route, three kinds, QGIS layer, tests with no network.
2. Add the kinds that help everyone on a route: restrooms, parking, pharmacies, transit stops, first aid.
3. Run it over every traced route and look for routes where the result is empty or odd (a sign of a bad trace).
4. Style the layer in the QGIS project (an icon per kind, a label with the distance) and add it to `node scripts/qgis.mjs project`.
5. Put it in the phone copy (`qgis/mobile/`) so a person checking a route in the field sees what is nearby.
6. A page layer, only if the maintainer wants one: a static file per route built from the same code, off by default, with the OpenStreetMap credit shown. This is his decision and needs an idea issue first.
7. A rules check before any of it moves upstream: the place names go through the no-people's-names rule (a bar named after a person must not be shipped), and each city's own rule on glass and to-go drinks along a route is read and cited, not assumed.

## Open questions

- Whether the page should carry alcohol listings at all, given who reads it.
- Whether to read the state's own license list as a second source. It gives the license holder but not the shop's name on the door.
- Keeping it fresh: places change, and there is no source watch for them.
