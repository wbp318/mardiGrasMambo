// Places near a traced route, for QGIS (authoring time only; the page never reads this).
// Pure functions: scripts/nearby-places.mjs fetches the map data and writes the layer.
// Coordinates are [longitude, latitude]. Distances are in feet.
// Map data: (c) OpenStreetMap contributors, Open Database License. It is crowd-edited, so a place
// here is a lead to look at, never a fact the page states. Hours and open or closed are not in it.

export const KINDS = {
  bar: { label: "Bar", match: (t) => t.amenity === "bar" || t.amenity === "pub" || t.amenity === "nightclub" },
  liquor: { label: "Liquor store", match: (t) => t.shop === "alcohol" },
  fuel: { label: "Gas station", match: (t) => t.amenity === "fuel" },
};

const FEET_PER_METER = 3.280839895;
const EARTH_M = 6371008.8;

// The Overpass query for the given kinds inside a [south, west, north, east] box.
export function overpassQuery(bbox, kinds = Object.keys(KINDS)) {
  const [s, w, n, e] = bbox.map((x) => x.toFixed(6));
  const sel = {
    bar: ['["amenity"~"^(bar|pub|nightclub)$"]'],
    liquor: ['["shop"="alcohol"]'],
    fuel: ['["amenity"="fuel"]'],
  };
  const parts = kinds.flatMap((k) => sel[k].flatMap((f) => ["node", "way"].map((t) => `${t}${f}(${s},${w},${n},${e});`)));
  return `[out:json][timeout:60];(${parts.join("")});out center tags;`;
}

// A flat-earth projection to meters around a latitude: fine over a few miles.
const project = (lat0) => {
  const k = Math.cos((lat0 * Math.PI) / 180);
  return ([lon, lat]) => [((lon * Math.PI) / 180) * EARTH_M * k, ((lat * Math.PI) / 180) * EARTH_M];
};

// Shortest distance, in feet, from a point to a line (an array of [lon, lat]).
export function feetToLine(point, line) {
  const p = project(point[1]);
  const a = p(point);
  let best = Infinity;
  for (let i = 1; i < line.length; i++) {
    const [x1, y1] = p(line[i - 1]);
    const [x2, y2] = p(line[i]);
    const dx = x2 - x1;
    const dy = y2 - y1;
    const len2 = dx * dx + dy * dy;
    const t = len2 === 0 ? 0 : Math.max(0, Math.min(1, ((a[0] - x1) * dx + (a[1] - y1) * dy) / len2));
    best = Math.min(best, Math.hypot(a[0] - (x1 + t * dx), a[1] - (y1 + t * dy)));
  }
  return best * FEET_PER_METER;
}

// The box around a line, widened by `feet` on every side: [south, west, north, east].
export function boxAround(line, feet) {
  const lats = line.map((c) => c[1]);
  const lons = line.map((c) => c[0]);
  const lat0 = (Math.min(...lats) + Math.max(...lats)) / 2;
  const dLat = ((feet / FEET_PER_METER) / EARTH_M) * (180 / Math.PI);
  const dLon = dLat / Math.cos((lat0 * Math.PI) / 180);
  return [Math.min(...lats) - dLat, Math.min(...lons) - dLon, Math.max(...lats) + dLat, Math.max(...lons) + dLon];
}

// Which kind a map element is, or null when it is none of ours.
export const kindOf = (tags = {}) => Object.keys(KINDS).find((k) => KINDS[k].match(tags)) ?? null;

// One point per place within `feet` of the line, nearest first. `elements` is Overpass's `elements`.
export function nearbyLayer(elements, line, feet, group) {
  const features = [];
  const seen = new Set();
  for (const el of elements) {
    const kind = kindOf(el.tags);
    const lon = el.lon ?? el.center?.lon;
    const lat = el.lat ?? el.center?.lat;
    const key = `${el.type}/${el.id}`;
    if (!kind || lon == null || lat == null || seen.has(key)) continue;
    seen.add(key);
    const away = feetToLine([lon, lat], line);
    if (away > feet) continue;
    features.push({
      type: "Feature",
      properties: {
        kind,
        kindLabel: KINDS[kind].label,
        name: el.tags.name ?? null,
        feetFromRoute: Math.round(away),
        route: group,
        osm: key,
      },
      geometry: { type: "Point", coordinates: [lon, lat] },
    });
  }
  features.sort((a, b) => a.properties.feetFromRoute - b.properties.feetFromRoute);
  return { type: "FeatureCollection", features };
}

// A count per kind, for the line the script prints.
export const countByKind = (layer) =>
  Object.fromEntries(Object.keys(KINDS).map((k) => [k, layer.features.filter((f) => f.properties.kind === k).length]));
