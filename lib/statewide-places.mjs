// Places across a whole state, not tied to a parade route (authoring time only).
// Pure functions: scripts/statewide-places.mjs asks the map service and writes the layer.
// Coordinates are [longitude, latitude]. Map data: (c) OpenStreetMap contributors, Open Database License.
// A place here is a lead, never a fact: volunteer-edited, hours often missing, a place may have closed.
import { KINDS, addressOf, kindOf, lookupUrl } from "./nearby-places.mjs";

// The kinds listed statewide. A place gets the first kind in KINDS that fits, so a bar tagged jazz is a jazz club.
export const STATEWIDE_KINDS = ["stripclub", "jazz", "comedy", "bar", "liquor", "smoke", "dispensary"];

// The Overpass query for one kind across an area named by its ISO 3166-2 code (Louisiana is "US-LA").
export function areaQuery(isoCode, kind) {
  const parts = KINDS[kind].sel.map((f) => `nwr${f}(area.a);`);
  return `[out:json][timeout:240];area["ISO3166-2"="${isoCode}"]->.a;(${parts.join("")});out center tags;`;
}

// One point per place of the wanted kinds, each once, sorted by kind then name. `elements` is Overpass's list.
export function statewideLayer(elements, kinds = STATEWIDE_KINDS) {
  const wanted = new Set(kinds);
  const seen = new Set();
  const features = [];
  for (const el of elements) {
    const kind = kindOf(el.tags);
    const lon = el.lon ?? el.center?.lon;
    const lat = el.lat ?? el.center?.lat;
    const key = `${el.type}/${el.id}`;
    if (!wanted.has(kind) || lon == null || lat == null || seen.has(key)) continue;
    seen.add(key);
    const t = el.tags;
    features.push({
      type: "Feature",
      properties: {
        kind, kindLabel: KINDS[kind].label, group: KINDS[kind].group, name: t.name ?? null, hours: t.opening_hours ?? null,
        address: addressOf(t), lookup: lookupUrl(t.name, addressOf(t), [lon, lat]), osm: key,
      },
      geometry: { type: "Point", coordinates: [Math.round(lon * 1e6) / 1e6, Math.round(lat * 1e6) / 1e6] },
    });
  }
  features.sort((a, b) => a.properties.kind.localeCompare(b.properties.kind) || String(a.properties.name).localeCompare(String(b.properties.name)));
  return { type: "FeatureCollection", features };
}

// Which of a list of boxes ({ id, bbox: [south, west, north, east] }) hold a point, for a count by region.
export function regionOfPoint(point, boxes) {
  const hit = boxes.find(({ bbox: [s, w, n, e] }) => point[1] >= s && point[1] <= n && point[0] >= w && point[0] <= e);
  return hit ? hit.id : null;
}
