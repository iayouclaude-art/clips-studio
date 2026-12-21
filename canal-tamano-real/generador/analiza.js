// Calcula datos reales para el guion: superficies, extensiones y qué cubre cada país movido.
const pc = require('polygon-clipping');
const { d3, loadWorld, byName, moveGeometry, areaKm2, planar, projectGeom } = require('./geo');

const world = loadWorld('50m');

// Quita islas lejanas que distraen al mover (Galápagos, Isla de Pascua...).
function keep(f, test) {
  const g = f.geometry;
  const polys = g.type === 'Polygon' ? [g.coordinates] : g.coordinates;
  const kept = polys.filter((p) => test(d3.geoCentroid({ type: 'Polygon', coordinates: p })));
  return { type: 'MultiPolygon', coordinates: kept };
}

function overlaps(moved, anchor, minFrac = 0.02) {
  const proj = planar(anchor);
  const m = projectGeom(moved, proj);
  const out = [];
  for (const f of world.features) {
    if (d3.geoDistance(d3.geoCentroid(f), anchor) > 0.6) continue; // ~3800 km
    const g = projectGeom(f.geometry, proj);
    let inter;
    try { inter = pc.intersection(m, g); } catch (e) { continue; }
    const area = (mp) => mp.reduce((s, poly) => s + poly.reduce((t, ring, i) => {
      let a = 0; for (let k = 0, n = ring.length; k < n; k++) { const [x1, y1] = ring[k], [x2, y2] = ring[(k + 1) % n]; a += x1 * y2 - x2 * y1; }
      return t + (i === 0 ? 1 : -1) * Math.abs(a / 2);
    }, 0), 0);
    const ia = area(inter);
    const ca = areaKm2(f.geometry);
    if (ia / ca >= minFrac) out.push(`${f.properties.es} ${Math.round(100 * ia / ca)}%`);
  }
  return out.join(', ');
}

function extentInfo(moved) {
  let minLat = 90, maxLat = -90, minLon = 180, maxLon = -180;
  const polys = moved.type === 'Polygon' ? [moved.coordinates] : moved.coordinates;
  for (const p of polys) for (const [lon, lat] of p[0]) {
    minLat = Math.min(minLat, lat); maxLat = Math.max(maxLat, lat);
    minLon = Math.min(minLon, lon); maxLon = Math.max(maxLon, lon);
  }
  return { minLat: +minLat.toFixed(2), maxLat: +maxLat.toFixed(2), minLon: +minLon.toFixed(2), maxLon: +maxLon.toFixed(2) };
}

// Longitud máxima (km) entre dos puntos del contorno.
function maxLength(geom) {
  const pts = [];
  const polys = geom.type === 'Polygon' ? [geom.coordinates] : geom.coordinates;
  for (const p of polys) for (const q of p[0]) pts.push(q);
  let best = 0, pair;
  const step = Math.max(1, Math.floor(pts.length / 600));
  for (let i = 0; i < pts.length; i += step) for (let j = i + 1; j < pts.length; j += step) {
    const d = d3.geoDistance(pts[i], pts[j]);
    if (d > best) { best = d; pair = [pts[i], pts[j]]; }
  }
  return { km: Math.round(best * 6371), pair };
}

const plan = JSON.parse(process.argv[2] || '[]');
for (const c of plan) {
  const f = byName(world, c.name);
  const geom = c.lonMin != null || c.lonMax != null
    ? keep(f, ([lon]) => (c.lonMin == null || lon >= c.lonMin) && (c.lonMax == null || lon <= c.lonMax))
    : f.geometry;
  const cen = d3.geoCentroid(geom);
  const moved = moveGeometry(geom, cen, c.to);
  console.log(`\n== ${c.name}  área geom ${Math.round(areaKm2(geom)).toLocaleString('es')} km²  centroide ${cen.map((v) => v.toFixed(2))}`);
  console.log('   destino', c.to, 'extensión', JSON.stringify(extentInfo(moved)));
  if (c.len) console.log('   longitud máx', JSON.stringify(maxLength(geom)));
  console.log('   cubre:', overlaps(moved, c.to));
}
