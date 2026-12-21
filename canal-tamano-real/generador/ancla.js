// Ajusta el destino para que un punto concreto del país (punta oeste, punta sur...) caiga en un lugar dado.
const { d3, loadWorld, byName, moveGeometry } = require('./geo');
const world = loadWorld('50m');
function keep(g, lonMin) { if (lonMin == null) return g; const polys = g.type === 'Polygon' ? [g.coordinates] : g.coordinates; return { type: 'MultiPolygon', coordinates: polys.filter((p) => d3.geoCentroid({ type: 'Polygon', coordinates: p })[0] >= lonMin) }; }
function pts(g) { const out = []; for (const p of (g.type === 'Polygon' ? [g.coordinates] : g.coordinates)) for (const q of p[0]) out.push(q); return out; }
function solve(name, lonMin, pick, target) {
  const src = keep(byName(world, name).geometry, lonMin);
  const cen = d3.geoCentroid(src);
  let to = target.slice();
  for (let i = 0; i < 40; i++) {
    const m = moveGeometry(src, cen, to);
    const p = pick(pts(m));
    to = [to[0] + (target[0] - p[0]) * 0.8, to[1] + (target[1] - p[1]) * 0.8];
  }
  const m = moveGeometry(src, cen, to);
  const P = pts(m);
  const ext = P.reduce((e, [x, y]) => ({ minLon: Math.min(e.minLon, x), maxLon: Math.max(e.maxLon, x), minLat: Math.min(e.minLat, y), maxLat: Math.max(e.maxLat, y) }), { minLon: 999, maxLon: -999, minLat: 999, maxLat: -999 });
  const north = P.reduce((a, b) => (b[1] > a[1] ? b : a));
  const east = P.reduce((a, b) => (b[0] > a[0] ? b : a));
  console.log(name, 'to', to.map((v) => +v.toFixed(3)), 'ext', JSON.stringify(ext), 'north', north.map((v) => +v.toFixed(2)), 'east', east.map((v) => +v.toFixed(2)));
}
// Cuba: punta oeste en París
solve('Cuba', null, (P) => P.reduce((a, b) => (b[0] < a[0] ? b : a)), [2.35, 48.86]);
// Chile continental: punta sur en Motril (Andalucía)
solve('Chile', -80, (P) => P.reduce((a, b) => (b[1] < a[1] ? b : a)), [-3.52, 36.75]);
console.log('París-Viena km', Math.round(d3.geoDistance([2.35, 48.86], [16.37, 48.21]) * 6371));
