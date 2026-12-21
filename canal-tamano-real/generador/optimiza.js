// Busca el punto de destino que maximiza cuánto tapa el país movido al país comparado.
const pc = require('polygon-clipping');
const { d3, loadWorld, byName, moveGeometry, areaKm2, planar, projectGeom } = require('./geo');
const world = loadWorld('50m');
const area = (mp) => mp.reduce((s, poly) => s + poly.reduce((t, ring, i) => { let a = 0; for (let k = 0, n = ring.length; k < n; k++) { const [x1, y1] = ring[k], [x2, y2] = ring[(k + 1) % n]; a += x1 * y2 - x2 * y1; } return t + (i === 0 ? 1 : -1) * Math.abs(a / 2); }, 0), 0);
function keep(g, lonMin) { if (lonMin == null) return g; const polys = g.type === 'Polygon' ? [g.coordinates] : g.coordinates; return { type: 'MultiPolygon', coordinates: polys.filter((p) => d3.geoCentroid({ type: 'Polygon', coordinates: p })[0] >= lonMin) }; }
const jobs = JSON.parse(process.argv[2]);
for (const j of jobs) {
  const src = keep(byName(world, j.name).geometry, j.lonMin);
  const cen = d3.geoCentroid(src);
  const targets = j.targets.map((n) => byName(world, n));
  let best = null;
  const c0 = j.near || d3.geoCentroid(targets[0]);
  for (let dx = -3; dx <= 3; dx += 0.25) for (let dy = -2; dy <= 2; dy += 0.25) {
    const to = [c0[0] + dx, c0[1] + dy];
    const proj = planar(to);
    const m = projectGeom(moveGeometry(src, cen, to), proj);
    let score = 0; const fr = [];
    for (const t of targets) {
      const g = projectGeom(t.geometry, proj);
      const f = area(pc.intersection(m, g)) / area(g);
      fr.push(Math.round(f * 100)); score += f;
    }
    if (!best || score > best.score) best = { score, to: to.map((v) => +v.toFixed(2)), fr };
  }
  console.log(j.name, '->', j.targets.join('+'), JSON.stringify(best));
}
