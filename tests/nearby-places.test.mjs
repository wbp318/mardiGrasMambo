import assert from "node:assert/strict";
import { test } from "node:test";
import { boxAround, feetToLine, kindOf, nearbyLayer, overpassQuery } from "../lib/nearby-places.mjs";

const line = [[-90.1, 29.9], [-90.1, 29.91]];

test("a point on the line is 0 feet away and a point 0.001 degrees east is about 320 feet", () => {
  assert.ok(feetToLine([-90.1, 29.905], line) < 1);
  const d = feetToLine([-90.099, 29.905], line);
  assert.ok(d > 310 && d < 330, String(d));
});

test("past the end of the line the distance is to the end point", () => {
  const d = feetToLine([-90.1, 29.92], line);
  assert.ok(d > 3600 && d < 3700, String(d));
});

test("the box is wider than the line by the margin", () => {
  const [s, w, n, e] = boxAround(line, 500);
  assert.ok(s < 29.9 && n > 29.91 && w < -90.1 && e > -90.1);
});

test("kinds come from tags, and an unrelated shop is none", () => {
  assert.equal(kindOf({ amenity: "pub" }), "bar");
  assert.equal(kindOf({ shop: "alcohol" }), "liquor");
  assert.equal(kindOf({ amenity: "fuel" }), "fuel");
  assert.equal(kindOf({ shop: "bakery" }), null);
});

test("the layer keeps places inside the margin, nearest first, once each", () => {
  const els = [
    { type: "node", id: 1, lat: 29.905, lon: -90.0995, tags: { amenity: "bar", name: "A" } },
    { type: "node", id: 1, lat: 29.905, lon: -90.0995, tags: { amenity: "bar", name: "A" } },
    { type: "way", id: 2, center: { lat: 29.905, lon: -90.1001 }, tags: { shop: "alcohol" } },
    { type: "node", id: 3, lat: 29.905, lon: -90.09, tags: { amenity: "fuel" } },
    { type: "node", id: 4, lat: 29.905, lon: -90.1, tags: { shop: "bakery" } },
  ];
  const layer = nearbyLayer(els, line, 500, "x");
  assert.deepEqual(layer.features.map((f) => f.properties.osm), ["way/2", "node/1"]);
  assert.equal(layer.features[1].properties.name, "A");
});

test("the query names all three kinds and sends only a box", () => {
  const q = overpassQuery([29.9, -90.1, 29.91, -90.09]);
  assert.match(q, /bar\|pub\|nightclub/);
  assert.match(q, /alcohol/);
  assert.match(q, /fuel/);
  assert.match(q, /29\.900000,-90\.100000,29\.910000,-90\.090000/);
});

test("a place near two routes is merged once, with both routes and the shorter distance", async () => {
  const { mergeNearby } = await import("../lib/nearby-places.mjs");
  const f = (route, feet) => ({ type: "Feature", properties: { osm: "node/1", kind: "bar", feetFromRoute: feet, route }, geometry: { type: "Point", coordinates: [0, 0] } });
  const m = mergeNearby([{ features: [f("a", 300)] }, { features: [f("b", 120)] }]);
  assert.equal(m.features.length, 1);
  assert.equal(m.features[0].properties.feetFromRoute, 120);
  assert.equal(m.features[0].properties.routes, "a, b");
});

test("every kind has a label, a colour, a group and a selector", async () => {
  const { KINDS } = await import("../lib/nearby-places.mjs");
  for (const [k, v] of Object.entries(KINDS)) assert.ok(v.label && /^#[0-9a-f]{6}$/.test(v.color) && v.group && v.sel.length, k);
  assert.equal(kindOf({ amenity: "toilets" }), "toilets");
  assert.equal(kindOf({ railway: "tram_stop" }), "transit");
});

test("near routes share a group and far routes do not", async () => {
  const { clusterLines, widen } = await import("../lib/nearby-places.mjs");
  const items = [
    { id: "a", line: [[-90.1, 29.9], [-90.09, 29.91]] },
    { id: "b", line: [[-90.08, 29.92], [-90.07, 29.93]] },
    { id: "c", line: [[-89.0, 30.4], [-88.99, 30.41]] },
  ];
  const g = clusterLines(items);
  assert.deepEqual(g.map((x) => x.ids), [["a", "b"], ["c"]]);
  const [s, w, n, e] = widen(g[0].bbox, 500);
  assert.ok(s < 29.9 && w < -90.1 && n > 29.93 && e > -90.07);
});
