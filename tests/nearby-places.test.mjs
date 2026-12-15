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
