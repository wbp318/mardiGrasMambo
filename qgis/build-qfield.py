"""Builds qgis/qfield/mardi-gras-qfield.zip: a QGIS project for QField that needs no signal.

Run through QGIS's own Python (see docs/qgis.md): node scripts/qgis.mjs qfield
It reads qgis/mobile/mardi-gras.gpkg (written by `node scripts/qgis.mjs package`). The street map is
drawn from OpenStreetMap data cut around the routes (scripts/offline-basemap.mjs), not from downloaded
tiles. Map data: (c) OpenStreetMap contributors, Open Database License.
"""
import os
import shutil
import sys
import zipfile

from qgis.core import (
    QgsApplication, QgsCategorizedSymbolRenderer, QgsCoordinateReferenceSystem, QgsFillSymbol, QgsLineSymbol,
    QgsMarkerSymbol, QgsPalLayerSettings, QgsProject, QgsRectangle, QgsRendererCategory, QgsSingleSymbolRenderer,
    QgsTextBufferSettings, QgsTextFormat, QgsVectorLayer, QgsVectorLayerSimpleLabeling,
)
from qgis.PyQt.QtGui import QColor, QFont

try:
    from qgis.core import Qgis
except ImportError:  # pragma: no cover
    Qgis = None

HERE = os.path.dirname(os.path.abspath(__file__))
GPKG = os.path.join(HERE, "mobile", "mardi-gras.gpkg")
OUTDIR = os.path.join(HERE, "qfield")
NAME = "mardi-gras-qfield"
if not os.path.exists(GPKG):
    sys.exit("missing %s: run node scripts/qgis.mjs package first" % GPKG)

QgsApplication.setPrefixPath(os.environ.get("QGIS_PREFIX_PATH", ""), True)
app = QgsApplication([], False)
app.initQgis()

shutil.rmtree(OUTDIR, ignore_errors=True)
os.makedirs(OUTDIR)
shutil.copy(GPKG, os.path.join(OUTDIR, "mardi-gras.gpkg"))
gpkg = os.path.join(OUTDIR, "mardi-gras.gpkg")

project = QgsProject.instance()
project.setCrs(QgsCoordinateReferenceSystem("EPSG:3857"))
project.setTitle("Mardi Gras Mambo: routes and places, offline")
project.setBackgroundColor(QColor("#f2efe9"))
if Qgis is not None and hasattr(Qgis, "FilePathType"):
    project.setFilePathStorage(Qgis.FilePathType.Relative)


def load(name, title):
    layer = QgsVectorLayer("%s|layername=%s" % (gpkg, name), title, "ogr")
    if not layer.isValid():
        print("skipping %s: not in the package" % name)
        return None
    project.addMapLayer(layer)
    return layer


def categories(field, table, symbol):
    cats = []
    for value, (colour, label, size) in table.items():
        s = symbol(size)
        s.setColor(QColor(colour))
        cats.append(QgsRendererCategory(value, s, label))
    return QgsCategorizedSymbolRenderer(field, cats)


def label(layer, field, size=8, max_scale=None, along_line=False):
    s = QgsPalLayerSettings()
    s.fieldName = field
    f = QgsTextFormat()
    f.setFont(QFont("Arial", size))
    f.setSize(size)
    b = QgsTextBufferSettings()
    b.setEnabled(True)
    b.setSize(1)
    f.setBuffer(b)
    s.setFormat(f)
    if along_line:
        try:
            s.placement = Qgis.LabelPlacement.Line
        except Exception:
            s.placement = QgsPalLayerSettings.Line
    if max_scale:
        s.scaleVisibility = True
        s.minimumScale = max_scale
    layer.setLabeling(QgsVectorLayerSimpleLabeling(s))
    layer.setLabelsEnabled(True)


order = []  # bottom to top

water = load("base_water", "Water")
if water:
    water.setRenderer(QgsSingleSymbolRenderer(QgsFillSymbol.createSimple({"color": "#aad3df", "outline_style": "no"})))
    order.append(water)
parks = load("base_parks", "Parks")
if parks:
    parks.setRenderer(QgsSingleSymbolRenderer(QgsFillSymbol.createSimple({"color": "#cdebb0", "outline_style": "no"})))
    order.append(parks)
streets = load("base_streets", "Streets (OpenStreetMap)")
if streets:
    line = lambda w: QgsLineSymbol.createSimple({"width": str(w), "capstyle": "round", "joinstyle": "round"})
    streets.setRenderer(categories("kind", {
        "motorway": ("#e892a2", "Motorway", 1.6), "trunk": ("#f9b29c", "Trunk", 1.5), "primary": ("#fcd6a4", "Primary", 1.3),
        "secondary": ("#f7fabf", "Secondary", 1.1), "tertiary": ("#ffffff", "Tertiary", 0.9),
        "residential": ("#ffffff", "Residential", 0.7), "service": ("#e4e4e4", "Service", 0.35),
        "footway": ("#d9a3a3", "Footway", 0.25), "cycleway": ("#9ab3e6", "Cycleway", 0.25),
    }, line))
    streets.renderer().setSourceSymbol(line(0.5))
    streets.renderer().sourceSymbol().setColor(QColor("#ffffff"))
    label(streets, "name", 7, 12000, True)
    order.append(streets)
tram = load("base_tram", "Streetcar lines")
if tram:
    tram.setRenderer(QgsSingleSymbolRenderer(QgsLineSymbol.createSimple({"color": "#7f7f7f", "width": "0.6", "line_style": "dash"})))
    order.append(tram)

regions = load("regions", "Regions")
if regions:
    regions.setRenderer(QgsSingleSymbolRenderer(QgsFillSymbol.createSimple({"color": "0,0,0,0", "outline_color": "#5b2c83", "outline_width": "0.8", "outline_style": "dash"})))
    label(regions, "name", 9)
    order.append(regions)

nearby = load("near_routes", "Near the routes (OpenStreetMap, volunteer-edited)")
if nearby:
    nearby.setRenderer(categories("kind", {
        "bar": ("#c2255c", "Bar", 3.2), "liquor": ("#7048e8", "Liquor store", 3.2), "fuel": ("#e8590c", "Gas station", 3.2),
        "toilets": ("#0b7285", "Restroom", 3.2), "parking": ("#495057", "Parking", 2.6), "pharmacy": ("#2b8a3e", "Pharmacy", 3.2),
        "medical": ("#e03131", "Hospital, clinic or first aid", 3.4), "transit": ("#1971c2", "Streetcar or bus stop", 2.6),
    }, lambda size: QgsMarkerSymbol.createSimple({"size": str(size), "outline_color": "white"})))
    label(nearby, "name", 7, 6000)
    order.append(nearby)

routes = load("routes", "Traced routes")
if routes:
    routes.setRenderer(categories("review", {
        "developer-reviewed": ("#1b7f3b", "Developer reviewed", 1.4), "unreviewed": ("#d9480f", "Unreviewed trace", 1.4),
    }, lambda w: QgsLineSymbol.createSimple({"width": str(w)})))
    label(routes, "group", 8, 40000)
    order.append(routes)

parades = load("parades", "Parades (season date)")
if parades:
    parades.setRenderer(categories("evidence", {
        "confirmed": ("#1b7f3b", "Confirmed on an organizer, city or transit page", 3.0),
        "reported": ("#1971c2", "Reported by tourism or news", 3.0),
        "expected": ("#868e96", "Expected from the usual slot", 3.0),
    }, lambda size: QgsMarkerSymbol.createSimple({"size": str(size), "outline_color": "white"})))
    order.append(parades)

root = project.layerTreeRoot()
for layer in reversed(order):  # the last inserted at 0 ends on top
    node = root.findLayer(layer.id())
    clone = node.clone()
    root.insertChildNode(0, clone)
    root.removeChildNode(node)

if regions:
    ext = QgsRectangle()
    for l in (regions,):
        ext.combineExtentWith(l.extent())
    from qgis.core import QgsCoordinateTransform, QgsReferencedRectangle
    to = QgsCoordinateTransform(regions.crs(), project.crs(), project)
    from qgis.core import QgsProject as _P
    project.viewSettings().setDefaultViewExtent(QgsReferencedRectangle(to.transformBoundingBox(ext), project.crs()))

out = os.path.join(OUTDIR, NAME + ".qgz")
project.write(out)
zpath = os.path.join(OUTDIR, NAME + ".zip")
with zipfile.ZipFile(zpath, "w", zipfile.ZIP_DEFLATED) as z:
    z.write(out, NAME + "/" + NAME + ".qgz")
    z.write(gpkg, NAME + "/mardi-gras.gpkg")
print("wrote", zpath, "(%.1f MB)" % (os.path.getsize(zpath) / 1e6))
app.exitQgis()
