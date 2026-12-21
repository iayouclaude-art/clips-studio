// Geometría compartida: carga del mapa mundial y movimiento de países a tamaño real.
const d3 = require('d3-geo');
const topojson = require('topojson-client');
const countries = require('i18n-iso-countries');
countries.registerLocale(require('i18n-iso-countries/langs/es.json'));

const R = 6371.0088; // radio medio de la Tierra (km)

function loadWorld(res = '50m') {
  const topo = require(`world-atlas/countries-${res}.json`);
  const fc = topojson.feature(topo, topo.objects.countries);
  for (const f of fc.features) {
    const a2 = f.id ? countries.numericToAlpha2(f.id) : undefined;
    f.properties.a2 = a2 ? a2.toLowerCase() : null;
    f.properties.es = (a2 && countries.getName(a2, 'es')) || f.properties.name;
  }
  return fc;
}

function byName(fc, name) {
  const f = fc.features.find((x) => x.properties.name === name);
  if (!f) throw new Error('No encontrado: ' + name);
  return f;
}

// Mapea cada coordenada de una geometría GeoJSON.
function mapCoords(geom, fn) {
  const ring = (r) => r.map(fn);
  if (geom.type === 'Polygon') return { type: 'Polygon', coordinates: geom.coordinates.map(ring) };
  if (geom.type === 'MultiPolygon')
    return { type: 'MultiPolygon', coordinates: geom.coordinates.map((p) => p.map(ring)) };
  throw new Error('Geometría no soportada: ' + geom.type);
}

// Mueve una geometría por la esfera para que su punto `from` quede en `to`,
// conservando la orientación norte en ese punto (método "tamaño real").
function moveGeometry(geom, from, to) {
  const a = d3.geoRotation([-from[0], -from[1]]);
  const b = d3.geoRotation([-to[0], -to[1]]);
  return mapCoords(geom, (p) => b.invert(a(p)));
}

function areaKm2(geom) {
  return d3.geoArea(geom) * R * R;
}

// Proyección plana de igual área (km) centrada en `center`, para cálculos.
function planar(center) {
  return d3.geoAzimuthalEqualArea().rotate([-center[0], -center[1]]).scale(R).translate([0, 0]).precision(0.1);
}

function projectGeom(geom, proj) {
  const polys = geom.type === 'Polygon' ? [geom.coordinates] : geom.coordinates;
  return polys.map((poly) => poly.map((ring) => ring.map((p) => proj(p))));
}

module.exports = { d3, R, loadWorld, byName, moveGeometry, areaKm2, planar, projectGeom, mapCoords };
