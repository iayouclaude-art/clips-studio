'use strict';
// Motor del vídeo "Pusimos TU PAÍS encima de EUROPA a tamaño real" (Mapa Justo).
// DIBUJA(t) pinta el fotograma del segundo t. Todo se calcula a partir de guion.json + linea.json + datos.json.

const W = 1920, H = 1080;
const ORO = '#ffc83d', ORO_OSC = '#b98410', NAVY = '#0a1a2f', ROJO = '#ff3d3d';
const C = { mar0: '#10304f', mar1: '#0a1d33', tierra: '#2c4a6e', borde: '#4a6d96', grat: 'rgba(255,255,255,0.045)' };
const cv = document.getElementById('c');
const ctx = cv.getContext('2d');
const M0 = d3.geoMercator().scale(1).translate([0, 0]);
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;
const E_ = {
  io: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
  out: (t) => 1 - Math.pow(1 - t, 3),
  back: (t) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); },
  lin: (t) => t,
};
const fmt = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
const fmt1 = (x) => (Math.round(x * 10) / 10).toFixed(1).replace('.', ',');
const polys = (g) => (g.type === 'Polygon' ? [g.coordinates] : g.coordinates);

let DAT, LIN, GUI, TOPO, F50, F110, AFRICA_GEO, SEGS, TOTAL;
const FLAG = {};
const KF = [], CAPAS = [], EV = [], TINTES = [];
const SAFE = {
  card: { cx: 690, cy: 560, w: 1160, h: 640 },
  full: { cx: 935, cy: 560, w: 1650, h: 640 },
  todo: { cx: W / 2, cy: H / 2, w: W - 40, h: H - 40 },
};

// ---------------------------------------------------------------- cámara
function encuadra(b, safe = SAFE.full, minW = 0.25) {
  const [x0, y1] = M0([b[0][0], b[0][1]]);
  const [x1, y0] = M0([b[1][0], b[1][1]]);
  const dx = Math.max(1e-6, x1 - x0), dy = Math.max(1e-6, y1 - y0);
  let k = Math.min(safe.w / dx, safe.h / dy, W / minW);
  const bx = (x0 + x1) / 2, by = (y0 + y1) / 2;
  return [bx - (safe.cx - W / 2) / k, by - (safe.cy - H / 2) / k, W / k];
}
const une = (a, b) => (a ? [[Math.min(a[0][0], b[0][0]), Math.min(a[0][1], b[0][1])], [Math.max(a[1][0], b[1][0]), Math.max(a[1][1], b[1][1])]] : b);
const margen = (b, f) => { const dx = (b[1][0] - b[0][0]) * f, dy = (b[1][1] - b[0][1]) * f; return [[b[0][0] - dx, b[0][1] - dy], [b[1][0] + dx, b[1][1] + dy]]; };
function camara(t, c, dur = 1.3, e = E_.io) { const k = { t, c, dur, e }; KF.push(k); return k; }
function preparaCamara() {
  KF.sort((a, b) => a.t - b.t);
  let prev = null;
  for (const k of KF) { k.from = prev ? evalKF(prev, k.t) : k.c; k.zi = d3.interpolateZoom(k.from, k.c); prev = k; }
}
function evalKF(k, t) { return k.zi(k.e(clamp((t - k.t) / k.dur))); }
function camAt(t) { let k = KF[0]; for (const x of KF) { if (x.t <= t) k = x; else break; } return t < k.t ? k.from : evalKF(k, t); }
function proyeccion(c) { const k = W / c[2]; return d3.geoMercator().scale(k).translate([W / 2 - c[0] * k, H / 2 - c[1] * k]).precision(0.7); }

// ---------------------------------------------------------------- capas y eventos
function capa(z, t0, t1, draw, fi = 0.25, fo = 0.3) { CAPAS.push({ z, t0, t1, draw, fi, fo }); }
function ev(t, tipo, extra = {}) { EV.push({ t: +t.toFixed(3), tipo, ...extra }); }
function tinte(ids, color, t0, t1, max = 1, fi = 0.4, fo = 0.4) { TINTES.push({ ids: new Set(ids), color: d3.color(color), t0, t1, max, fi, fo }); }
const alfa = (t, t0, t1, fi, fo) => Math.min(clamp((t - t0) / fi), 1 - clamp((t - t1) / fo));

// ---------------------------------------------------------------- geometría
function mueve(g, from, to) {
  const a = d3.geoRotation([-from[0], -from[1]]), b = d3.geoRotation([-to[0], -to[1]]);
  const f = (p) => b.invert(a(p));
  return { type: 'MultiPolygon', coordinates: polys(g).map((poly) => poly.map((ring) => ring.map(f))) };
}
function conserva(g, lonMin) {
  if (lonMin == null) return g;
  return { type: 'MultiPolygon', coordinates: polys(g).filter((p) => d3.geoCentroid({ type: 'Polygon', coordinates: p })[0] >= lonMin) };
}
// Polígonos principales (sin islas lejanas pequeñas), para resaltar y encuadrar.
const PRINC = {};
function principal(i) {
  if (PRINC[i]) return PRINC[i];
  const ps = polys(F50[i].geometry).map((p) => ({ p, a: d3.geoArea({ type: 'Polygon', coordinates: p }) }));
  const max = Math.max(...ps.map((x) => x.a));
  const keep = ps.filter((x) => x.a >= max * 0.01).map((x) => x.p);
  // Quita Svalbard/Jan Mayen de Noruega y territorios lejanos (más de ~1270 km del mayor)
  const big = ps.find((x) => x.a === max).p;
  const cBig = d3.geoCentroid({ type: 'Polygon', coordinates: big });
  const cerca = keep.filter((p) => d3.geoDistance(d3.geoCentroid({ type: 'Polygon', coordinates: p }), cBig) < 0.2);
  return (PRINC[i] = { type: 'MultiPolygon', coordinates: cerca });
}
const idx = (name) => { const i = DAT.idx[name]; if (i == null) throw new Error('País no encontrado: ' + name); return i; };

// ---------------------------------------------------------------- dibujo base
const ESTIRAR = new Set(['pe']);
const PASTEL = ['#f6d98b', '#b9e2a0', '#f4b6a6', '#c7b8ea', '#f9c98a', '#a8d8e8', '#e8a8c8'];
let COLOR_ESCUELA = [];
function colorEscuela() {
  const nb = topojson.neighbors(TOPO.objects.countries.geometries);
  const col = new Array(F50.length).fill(-1);
  const orden = d3.range(F50.length).sort((a, b) => nb[b].length - nb[a].length);
  for (const i of orden) {
    const usados = new Set(nb[i].map((j) => col[j]));
    let c = (i * 3) % PASTEL.length;
    for (let k = 0; k < PASTEL.length && usados.has(c); k++) c = (c + 1) % PASTEL.length;
    col[i] = c;
  }
  COLOR_ESCUELA = col.map((c) => d3.color(PASTEL[c]));
}
const ESCUELA = { t0: 0, t1: 0 };
function escuela(t) { return 1 - clamp((t - ESCUELA.t1) / 0.6); }

function colorTierra(i, t, esc) {
  let c = d3.color(C.tierra);
  for (const ti of TINTES) {
    if (!ti.ids.has(i)) continue;
    const a = alfa(t, ti.t0, ti.t1, ti.fi, ti.fo) * ti.max;
    if (a <= 0) continue;
    c = d3.rgb(lerp(c.r, ti.color.r, a), lerp(c.g, ti.color.g, a), lerp(c.b, ti.color.b, a));
  }
  if (esc > 0) { const p = COLOR_ESCUELA[i]; c = d3.rgb(lerp(c.r, p.r, esc), lerp(c.g, p.g, esc), lerp(c.b, p.b, esc)); }
  return c + '';
}

function dibujaMapa(E) {
  const { proj, t, cam } = E;
  const esc = escuela(t);
  // océano
  const g = ctx.createLinearGradient(0, 0, 0, H);
  const m0 = d3.interpolateRgb(C.mar0, '#9fd0f0')(esc), m1 = d3.interpolateRgb(C.mar1, '#86bfe6')(esc);
  g.addColorStop(0, m0); g.addColorStop(1, m1);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  const path = d3.geoPath(proj, ctx);
  ctx.lineWidth = 1.2; ctx.strokeStyle = esc > 0.5 ? 'rgba(40,90,140,0.18)' : C.grat;
  ctx.beginPath(); path(d3.geoGraticule().step([10, 10])()); ctx.stroke();
  const feats = cam[2] > 1.1 ? F110 : F50;
  const usa50 = feats === F50;
  ctx.lineJoin = 'round';
  const bordeCol = d3.interpolateRgb(C.borde, '#ffffff')(esc);
  for (let i = 0; i < feats.length; i++) {
    const f = feats[i];
    const k = usa50 ? i : f.k50;
    if (k == null) continue;
    const cj = DAT.cajas[k];
    if (cj[0] <= cj[2]) {
      const [x0, y0] = proj([cj[0], Math.min(cj[3], 85)]), [x1, y1] = proj([cj[2], Math.max(cj[1], -85)]);
      if (x1 < 0 || x0 > W || y1 < 0 || y0 > H) continue;
    }
    ctx.beginPath(); path(f);
    ctx.fillStyle = colorTierra(k, t, esc); ctx.fill();
    ctx.strokeStyle = bordeCol; ctx.lineWidth = esc > 0.5 ? 1.4 : 1.1; ctx.stroke();
  }
  // nombres de países (tenues), sólo si el país se ve con tamaño suficiente
  ctx.save();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = '700 21px Inter'; ctx.letterSpacing = '2px';
  for (let k = 0; k < F50.length; k++) {
    if (E.sinEtiqueta.has(k)) continue;
    const cj = DAT.cajas[k];
    if (cj[0] > cj[2]) continue;
    const pr = principal(k);
    const b = d3.geoBounds(pr);
    const [x0, y0] = proj([b[0][0], b[1][1]]), [x1, y1] = proj([b[1][0], b[0][1]]);
    const ancho = x1 - x0, alto = y1 - y0;
    const txt = DAT.nombres[k].toUpperCase();
    const tw = ctx.measureText(txt).width;
    const a = clamp((Math.min(ancho - tw, alto * 2.5 - tw) - 10) / 90) * (esc > 0.5 ? 0.55 : 0.42);
    if (a <= 0.01) continue;
    const [x, y] = proj(DAT.etiq[k]);
    if (x < -200 || x > W + 200 || y < -50 || y > H + 50) continue;
    ctx.globalAlpha = a; ctx.fillStyle = esc > 0.5 ? '#2a3b4f' : '#ffffff';
    ctx.fillText(txt, x, y);
  }
  ctx.restore();
}

// ---------------------------------------------------------------- utilidades de dibujo
function rr(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
function pastilla(x, y, texto, o = {}) {
  const size = o.size || 30;
  ctx.save();
  ctx.globalAlpha *= o.a ?? 1;
  ctx.font = `${o.peso || 800} ${size}px ${o.fuente || 'Montserrat'}`;
  ctx.letterSpacing = o.esp || '0px';
  const tw = ctx.measureText(texto).width;
  const px = size * 0.55, h = size * 1.55;
  const s = o.escala ?? 1;
  ctx.translate(x, y); ctx.scale(s, s);
  rr(-tw / 2 - px, -h / 2, tw + 2 * px, h, h / 2);
  ctx.fillStyle = o.fondo || 'rgba(8,22,40,0.88)'; ctx.fill();
  if (o.borde !== null) { ctx.lineWidth = o.grosor || 3; ctx.strokeStyle = o.borde || ORO; ctx.stroke(); }
  ctx.fillStyle = o.color || '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(texto, 0, size * 0.04);
  ctx.restore();
}
function textoSombra(txt, x, y, font, color = '#fff', blur = 14) {
  ctx.save(); ctx.font = font; ctx.fillStyle = color;
  ctx.shadowColor = 'rgba(0,0,0,0.65)'; ctx.shadowBlur = blur; ctx.shadowOffsetY = 3;
  ctx.fillText(txt, x, y); ctx.restore();
}
function banderaRect(a2, x, y, w, h, borde = 3) {
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 12;
  ctx.fillStyle = '#fff'; ctx.fillRect(x - borde, y - borde, w + 2 * borde, h + 2 * borde);
  ctx.shadowBlur = 0; ctx.drawImage(FLAG[a2], x, y, w, h);
  ctx.restore();
}
function banderaCirculo(a2, x, y, r) {
  ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, 2 * Math.PI); ctx.clip();
  ctx.drawImage(FLAG[a2], x - r * 1.333, y - r, r * 2.667, r * 2); ctx.restore();
}

// País con su bandera dentro (el protagonista de cada escena)
function dibujaPais(geom, a2, E, a, o = {}) {
  const path = d3.geoPath(E.proj, ctx);
  const [[x0, y0], [x1, y1]] = path.bounds(geom);
  if (!isFinite(x0) || x1 < -50 || x0 > W + 50 || y1 < -50 || y0 > H + 50) return;
  ctx.save();
  ctx.globalAlpha = a;
  ctx.lineJoin = 'round';
  ctx.beginPath(); path(geom);
  if (o.silueta) {
    ctx.shadowColor = 'rgba(255,200,61,0.9)'; ctx.shadowBlur = 24;
    ctx.fillStyle = 'rgba(255,200,61,0.5)'; ctx.fill(); ctx.shadowBlur = 0;
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.stroke();
    ctx.restore(); return { x0, y0, x1, y1 };
  }
  ctx.shadowColor = 'rgba(255,200,61,0.95)'; ctx.shadowBlur = 26;
  ctx.strokeStyle = 'rgba(255,214,110,0.9)'; ctx.lineWidth = 6; ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.save(); ctx.clip();
  const fw = x1 - x0, fh = y1 - y0;
  const s = Math.max(fw / 4, fh / 3), dw = 4 * s, dh = 3 * s;
  const dx = fh / fw > 3 ? x0 - dw * 0.02 : x0 + (fw - dw) / 2;
  ctx.globalAlpha = a * (o.opacidad ?? 0.86);
  if (ESTIRAR.has(a2)) ctx.drawImage(FLAG[a2], x0, y0, fw, fh); // franjas verticales: se ven las tres
  else ctx.drawImage(FLAG[a2], dx, y0 + (fh - dh) / 2, dw, dh);
  const sh = ctx.createLinearGradient(0, y0, 0, y1);
  sh.addColorStop(0, 'rgba(255,255,255,0.10)'); sh.addColorStop(1, 'rgba(0,0,0,0.16)');
  ctx.fillStyle = sh; ctx.fillRect(x0, y0, fw, fh);
  ctx.restore();
  ctx.globalAlpha = a; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3; ctx.stroke();
  ctx.restore();
  return { x0, y0, x1, y1 };
}

// ---------------------------------------------------------------- objetos que se mueven
class Movil {
  constructor(geom, from, a2, o = {}) { this.geom = geom; this.from = from; this.a2 = a2; this.o = o; this.moves = []; this.cache = null; }
  mover(t, dur, to, kf = null, e = E_.io) {
    const last = this.moves.length ? this.moves[this.moves.length - 1].to : this.from;
    this.moves.push({ t, dur, from: last, to, kf, e });
    return this;
  }
  centro(t) {
    let m = null;
    for (const x of this.moves) if (x.t <= t) m = x;
    if (!m) return this.from;
    const p = clamp((t - m.t) / m.dur);
    if (p >= 1) return m.to;
    let q = m.e(p);
    if (m.kf) {
      const u0 = m.kf.from, u1 = m.kf.c, dx = u1[0] - u0[0], dy = u1[1] - u0[1], d2 = dx * dx + dy * dy;
      if (d2 > 1e-4) { const u = evalKF(m.kf, t); q = clamp(((u[0] - u0[0]) * dx + (u[1] - u0[1]) * dy) / d2); }
    }
    const a = M0(m.from), b = M0(m.to);
    return M0.invert([lerp(a[0], b[0], q), lerp(a[1], b[1], q)]);
  }
  geometria(t) {
    const c = this.centro(t);
    if (this.cache && this.cache.c[0] === c[0] && this.cache.c[1] === c[1]) return this.cache.g;
    const g = Math.abs(c[0] - this.from[0]) < 1e-9 && Math.abs(c[1] - this.from[1]) < 1e-9 ? this.geom : mueve(this.geom, this.from, c);
    this.cache = { c, g };
    return g;
  }
  dibuja(t, a, E) { return dibujaPais(this.geometria(t), this.a2, E, a, this.o); }
}

// ---------------------------------------------------------------- resaltes, marcas y etiquetas
function resaltaCapas(ids, t0, t1, texto, o = {}) {
  const geoms = ids.map((n) => (typeof n === 'number' ? principal(n) : n));
  capa(20, t0, t1, (t, a, E) => {
    const path = d3.geoPath(E.proj, ctx);
    ctx.save(); ctx.globalAlpha = a;
    for (const g of geoms) { ctx.beginPath(); path(g); ctx.fillStyle = o.relleno || 'rgba(255,255,255,0.22)'; ctx.fill(); }
    ctx.restore();
  });
  capa(40, t0, t1, (t, a, E) => {
    const path = d3.geoPath(E.proj, ctx);
    const p = E_.out(clamp((t - t0) / 0.5));
    ctx.save(); ctx.globalAlpha = a; ctx.lineJoin = 'round';
    for (const g of geoms) {
      ctx.beginPath(); path(g);
      ctx.strokeStyle = 'rgba(0,0,0,0.45)'; ctx.lineWidth = 7; ctx.stroke();
      ctx.strokeStyle = o.color || '#ffffff'; ctx.lineWidth = 4 + 6 * (1 - p); ctx.setLineDash(o.discontinua ? [12, 8] : []); ctx.stroke();
    }
    ctx.restore();
    if (texto) {
      let pt = o.punto;
      if (!pt) { const cs = ids.map((n) => (typeof n === 'number' ? DAT.etiq[n] : d3.geoCentroid(n))); pt = [d3.mean(cs, (c) => c[0]), d3.mean(cs, (c) => c[1])]; }
      const [x, y] = E.proj(pt);
      pastilla(x + (o.dx || 0), y + (o.dy || 0), texto, { a, size: o.size || 30, escala: E_.back(clamp((t - t0) / 0.35)) });
    }
  });
  ev(t0, 'pop');
  for (const n of ids) if (typeof n === 'number') SIN_ETIQUETA.push({ i: n, t0, t1 });
}
const SIN_ETIQUETA = [];

function ciudad(c, t0, t1, o = {}) {
  capa(50, t0, t1, (t, a, E) => {
    const [x, y] = E.proj(c.lonlat);
    const p = E_.back(clamp((t - t0) / 0.4));
    ctx.save(); ctx.globalAlpha = a;
    ctx.beginPath(); ctx.arc(x, y, 11 * p, 0, 2 * Math.PI); ctx.fillStyle = '#fff'; ctx.fill();
    ctx.lineWidth = 5; ctx.strokeStyle = ROJO; ctx.stroke();
    ctx.restore();
    pastilla(x + (o.dx ?? 0), y + (o.dy ?? -46), c.nombre, { a, size: 30, borde: ROJO, escala: p });
  });
  ev(t0, 'pop');
}

function circuloPolar(t0, t1) {
  const linea = { type: 'LineString', coordinates: d3.range(-180, 180.1, 1).map((x) => [x, 66.5634]) };
  capa(50, t0, t1, (t, a, E) => {
    const path = d3.geoPath(E.proj, ctx);
    const p = E_.io(clamp((t - t0) / 1.0));
    ctx.save(); ctx.globalAlpha = a;
    ctx.beginPath(); ctx.rect(0, 0, W * p, H); ctx.clip();
    ctx.beginPath(); path(linea);
    ctx.setLineDash([22, 14]); ctx.lineWidth = 5; ctx.strokeStyle = '#7fe3ff';
    ctx.shadowColor = '#7fe3ff'; ctx.shadowBlur = 16; ctx.stroke();
    ctx.restore();
    const [, y] = E.proj([0, 66.5634]);
    pastilla(250, y - 40, 'CÍRCULO POLAR ÁRTICO', { a: a * clamp((t - t0) / 0.6), size: 28, borde: '#7fe3ff', color: '#bff2ff' });
  });
  ev(t0, 'whoosh', { dur: 1.0 });
}

function etiquetaGrande(txt, lonlat, t0, t1, o = {}) {
  capa(50, t0, t1, (t, a, E) => {
    const [x, y] = E.proj(lonlat);
    const p = E_.back(clamp((t - t0) / 0.4));
    ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.scale(p, p);
    ctx.font = `900 ${o.size || 64}px Montserrat`; ctx.letterSpacing = '6px';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.lineWidth = 10; ctx.lineJoin = 'round'; ctx.strokeStyle = 'rgba(6,14,26,0.85)'; ctx.strokeText(txt, 0, 0);
    ctx.fillStyle = o.color || '#fff'; ctx.fillText(txt, 0, 0);
    ctx.restore();
  });
  ev(t0, 'pop');
}

// ---------------------------------------------------------------- interfaz: rótulos, insignia, escalera, tarjetas, subtítulos
function rotulo(txt, t0, dur = 2.3, o = {}) {
  capa(80, t0, t0 + dur, (t, a) => {
    const lt = t - t0;
    const s = E_.back(clamp(lt / 0.28)) * (1 + 0.03 * Math.sin(lt * 3));
    ctx.save(); ctx.globalAlpha = a;
    let sx = 0, sy = 0;
    if (o.temblor) { const k = Math.max(0, 1 - lt / 0.6) * 16; sx = Math.sin(lt * 97) * k; sy = Math.cos(lt * 83) * k; }
    ctx.translate(W / 2 + sx, (o.y || 470) + sy); ctx.scale(s, s); ctx.rotate(-0.025);
    ctx.font = `400 ${o.size || 140}px Anton`; ctx.letterSpacing = '3px';
    const tw = ctx.measureText(txt).width;
    ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 30;
    rr(-tw / 2 - 44, -(o.size || 140) * 0.66, tw + 88, (o.size || 140) * 1.32, 18);
    ctx.fillStyle = o.fondo || ROJO; ctx.fill(); ctx.shadowBlur = 0;
    ctx.fillStyle = o.color || '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(txt, 0, 6);
    ctx.restore();
  }, 0.05, 0.3);
  ev(t0, 'impacto');
}

function insignia(s, t0, t1) {
  capa(60, t0, t1, (t, a) => {
    const lt = t - t0;
    // número gigante que entra al centro y se va
    if (lt < 0.9) {
      const p = clamp(lt / 0.9);
      ctx.save(); ctx.globalAlpha = a * (1 - E_.io(clamp((p - 0.45) / 0.55)));
      ctx.translate(W / 2, H / 2); const sc = 0.7 + 0.5 * E_.out(p); ctx.scale(sc, sc);
      ctx.font = '400 300px Anton'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.lineWidth = 16; ctx.strokeStyle = NAVY; ctx.strokeText('#' + s.rank, 0, 0);
      ctx.fillStyle = ORO; ctx.fillText('#' + s.rank, 0, 0);
      ctx.restore();
    }
    const p = E_.out(clamp((lt - 0.35) / 0.45));
    if (p <= 0) return;
    ctx.save(); ctx.globalAlpha = a * p; ctx.translate(-520 * (1 - p), 0);
    // degradado superior para leer
    const g = ctx.createLinearGradient(0, 0, 0, 260); g.addColorStop(0, 'rgba(5,12,24,0.75)'); g.addColorStop(1, 'rgba(5,12,24,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, 1500, 260);
    const x = 60, y = 54;
    ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 18;
    rr(x, y, 176, 124, 18); ctx.fillStyle = ORO; ctx.fill(); ctx.shadowBlur = 0;
    ctx.font = '400 94px Anton'; ctx.fillStyle = NAVY; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('#' + s.rank, x + 88, y + 66);
    banderaRect(s.a2, x + 200, y + 14, 128, 96);
    ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
    textoSombra(s.nombre, x + 356, y + 68, '900 64px Montserrat');
    textoSombra(fmt(s.area) + ' km²', x + 358, y + 116, '700 36px Inter', '#d4e4f7');
    ctx.restore();
  });
  ev(t0, 'whoosh', { dur: 0.8 });
}

// Escalera del 21 al 1 en el lado derecho
const ESC = { t0: 1e9, t1: 0, uno: 1e9 };
function escalera(t, a) {
  const x = 1860, yTop = 86, paso = 43.6;
  ctx.save(); ctx.globalAlpha = a;
  rr(x - 30, yTop - 30, 60, paso * 20 + 60, 30); ctx.fillStyle = 'rgba(6,16,30,0.62)'; ctx.fill();
  for (let r = 1; r <= 21; r++) {
    const y = yTop + (r - 1) * paso;
    const s = SEGS.find((q) => q.rank === r);
    const entra = clamp((t - ESC.t0 - (21 - r) * 0.06) / 0.25);
    if (entra <= 0) continue;
    const visto = t >= s.L.t0 + 0.3;
    const actual = t >= s.L.t0 && t < s.L.t1;
    const pulso = actual ? 1 + 0.12 * Math.sin((t - s.L.t0) * 6) : 1;
    const rad = 17 * E_.back(entra) * (actual ? 1.28 : 1) * pulso;
    if (visto) banderaCirculo(s.a2, x, y, rad);
    else {
      ctx.beginPath(); ctx.arc(x, y, rad, 0, 2 * Math.PI); ctx.fillStyle = 'rgba(15,35,60,0.95)'; ctx.fill();
      const misterio = r === 1 && t >= ESC.uno;
      ctx.fillStyle = misterio ? ORO : 'rgba(255,255,255,0.75)';
      ctx.font = `${misterio ? 900 : 700} ${misterio ? 22 : 15}px ${misterio ? 'Montserrat' : 'Inter'}`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(misterio ? '?' : r, x, y + 1);
    }
    ctx.beginPath(); ctx.arc(x, y, rad, 0, 2 * Math.PI);
    ctx.lineWidth = actual ? 4 : 2; ctx.strokeStyle = actual ? ORO : visto ? 'rgba(255,255,255,0.85)' : 'rgba(255,255,255,0.3)';
    if (r === 1 && t >= ESC.uno && !visto) { ctx.strokeStyle = ORO; ctx.lineWidth = 3 + 1.5 * Math.sin(t * 7); }
    ctx.stroke();
  }
  ctx.restore();
}

function tiempoPalabra(s, nombre, desde) {
  const c = s.texto.indexOf(nombre, Math.max(0, desde));
  if (c < 0) return null;
  const w = s.L.words.find((x) => x.c0 + x.w.length > c);
  return w ? w.t0 : null;
}

function tarjeta(s, tc, t1) {
  const tar = s.tarjeta;
  const filas = tar.filas;
  const x0 = 1300, ancho = 500;
  let alto;
  if (tar.tipo === 'vs') alto = 70 + filas.length * 96 + 120;
  else if (tar.tipo === 'suma') alto = 70 + 100 + 44 + 100 + 30 + Math.ceil(filas.length / 3) * 36 + 96;
  else if (tar.tipo === 'largo') alto = 70 + filas.length * 112 + 10;
  else alto = 70 + 170 + filas.length * 92 + 10;
  const y0 = clamp(560 - alto / 2, 225, 900 - alto);
  // tiempos de aparición de cada fila (sincronizados con la voz cuando se nombra el país)
  const cAnc = s.texto.indexOf(tar.at);
  const tf = filas.map((f, k) => {
    if (tar.tipo !== 'suma') return tc + 0.3 + k * 0.45;
    const tw = tiempoPalabra(s, f[0], cAnc);
    return tw != null && tw >= tc ? tw : tc + 0.4 + k * 0.4;
  });
  const tFin = Math.max(...tf) + 0.7;
  capa(60, tc, t1, (t, a) => {
    const p = E_.out(clamp((t - tc) / 0.4));
    ctx.save(); ctx.globalAlpha = a; ctx.translate(560 * (1 - p), 0);
    ctx.shadowColor = 'rgba(0,0,0,0.55)'; ctx.shadowBlur = 30;
    rr(x0, y0, ancho, alto, 26); ctx.fillStyle = 'rgba(8,20,38,0.93)'; ctx.fill(); ctx.shadowBlur = 0;
    rr(x0, y0, ancho, 8, [26, 26, 0, 0]); ctx.fillStyle = ORO; ctx.fill();
    ctx.font = '700 24px Inter'; ctx.letterSpacing = '4px'; ctx.fillStyle = ORO; ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left';
    ctx.fillText(tar.tipo === 'largo' ? 'LONGITUD' : tar.tipo === 'veces' ? 'TAMAÑO REAL' : 'SUPERFICIE', x0 + 30, y0 + 54);
    ctx.letterSpacing = '0px';
    const bx = x0 + 30, bw = ancho - 60;
    let y = y0 + 80;
    if (tar.tipo === 'vs') {
      const max = Math.max(...filas.map((f) => f[1]));
      filas.forEach((f, k) => {
        const q = E_.out(clamp((t - tf[k]) / 0.6));
        ctx.globalAlpha = a * clamp((t - tf[k]) / 0.2);
        ctx.font = '700 31px Inter'; ctx.fillStyle = '#fff'; ctx.textAlign = 'left'; ctx.fillText(f[0], bx, y + 30);
        ctx.font = '800 29px Montserrat'; ctx.textAlign = 'right'; ctx.fillStyle = k === 0 ? ORO : '#cfe0f5';
        ctx.fillText(fmt(f[1] * q) + ' km²', bx + bw, y + 30);
        rr(bx, y + 44, bw, 26, 13); ctx.fillStyle = 'rgba(255,255,255,0.08)'; ctx.fill();
        rr(bx, y + 44, Math.max(26, bw * (f[1] / max) * q), 26, 13); ctx.fillStyle = k === 0 ? ORO : '#8fb2db'; ctx.fill();
        y += 96;
      });
      const r = filas[0][1] / Math.max(...filas.slice(1).map((f) => f[1]));
      const pct = (r - 1) * 100;
      let grande, peque;
      if (r >= 1.5) { grande = '×' + fmt1(r); peque = 'MÁS GRANDE'; }
      else if (Math.abs(pct) < 1) { grande = '≈'; peque = 'CASI IGUALES'; }
      else if (pct > 0) { grande = '+' + Math.round(pct) + ' %'; peque = 'MÁS GRANDE'; }
      else { grande = '−' + Math.round(-pct) + ' %'; peque = 'CASI IGUAL'; }
      const qv = E_.back(clamp((t - tFin) / 0.35));
      ctx.globalAlpha = a * clamp((t - tFin) / 0.15);
      ctx.save(); ctx.translate(bx, y + 52); ctx.scale(qv, qv);
      ctx.font = '900 66px Montserrat'; ctx.textAlign = 'left'; ctx.fillStyle = ORO; ctx.fillText(grande, 0, 18);
      const gw = ctx.measureText(grande).width;
      ctx.font = '800 30px Montserrat'; ctx.fillStyle = '#fff'; ctx.fillText(peque, gw + 22, 8);
      ctx.restore();
    } else if (tar.tipo === 'suma') {
      const [nom, val] = tar.pais;
      const sum = filas.reduce((s2, f) => s2 + f[1], 0);
      const max = Math.max(val, sum);
      const q0 = E_.out(clamp((t - tc - 0.2) / 0.6));
      ctx.font = '800 32px Montserrat'; ctx.fillStyle = ORO; ctx.textAlign = 'left'; ctx.fillText(nom, bx, y + 30);
      ctx.textAlign = 'right'; ctx.fillText(fmt(val * q0) + ' km²', bx + bw, y + 30);
      rr(bx, y + 44, bw, 30, 15); ctx.fillStyle = 'rgba(255,255,255,0.08)'; ctx.fill();
      rr(bx, y + 44, Math.max(30, bw * (val / max) * q0), 30, 15); ctx.fillStyle = ORO; ctx.fill();
      y += 100;
      ctx.font = '900 30px Montserrat'; ctx.textAlign = 'center'; ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.fillText('VS', x0 + ancho / 2, y + 22);
      y += 44;
      let acum = 0, n = 0;
      const tonos = ['#8fb2db', '#5f88bd', '#b9cfe8', '#6f9acb', '#a5c1e3'];
      rr(bx, y + 44, bw, 30, 15); ctx.fillStyle = 'rgba(255,255,255,0.08)'; ctx.fill();
      ctx.save(); rr(bx, y + 44, bw, 30, 15); ctx.clip();
      filas.forEach((f, k) => {
        const q = E_.out(clamp((t - tf[k]) / 0.45));
        if (q <= 0) return;
        const w = bw * (f[1] / max) * q;
        ctx.fillStyle = tonos[k % tonos.length]; ctx.fillRect(bx + bw * (acum / max), y + 44, w, 30);
        ctx.fillStyle = 'rgba(8,20,38,0.9)'; ctx.fillRect(bx + bw * (acum / max) + w - 2, y + 44, 2, 30);
        acum += f[1] * q; n++;
      });
      ctx.restore();
      ctx.font = '800 32px Montserrat'; ctx.textAlign = 'left'; ctx.fillStyle = '#fff'; ctx.fillText(n === filas.length ? 'Juntos' : 'Sumando…', bx, y + 30);
      ctx.textAlign = 'right'; ctx.fillStyle = '#cfe0f5'; ctx.fillText(fmt(acum) + ' km²', bx + bw, y + 30);
      y += 100;
      // nombres sumados en filas de 3
      ctx.font = '600 25px Inter'; ctx.textAlign = 'left';
      filas.forEach((f, k) => {
        const q = clamp((t - tf[k]) / 0.25);
        ctx.globalAlpha = a * q; ctx.fillStyle = tonos[k % tonos.length];
        const col = k % 3, fil = Math.floor(k / 3);
        ctx.beginPath(); ctx.arc(bx + col * 150 + 8, y + fil * 36 + 2, 7, 0, 2 * Math.PI); ctx.fill();
        ctx.fillStyle = '#e4eef9'; ctx.fillText(f[0].length > 10 ? f[0].replace('Países Bajos', 'P. Bajos').replace('Reino Unido', 'R. Unido') : f[0], bx + col * 150 + 22, y + fil * 36 + 11);
      });
      y += Math.ceil(filas.length / 3) * 36 + 24;
      const qv = E_.back(clamp((t - tFin) / 0.35));
      ctx.globalAlpha = a * clamp((t - tFin) / 0.15);
      ctx.save(); ctx.translate(x0 + ancho / 2, y + 34); ctx.scale(qv, qv);
      rr(-bw / 2, -34, bw, 64, 32); ctx.fillStyle = ORO; ctx.fill();
      const veredicto = nom.toUpperCase() + ' ES MÁS GRANDE';
      let fs = 30; ctx.font = `900 ${fs}px Montserrat`;
      while (ctx.measureText(veredicto).width > bw - 40 && fs > 18) { fs--; ctx.font = `900 ${fs}px Montserrat`; }
      ctx.textAlign = 'center'; ctx.fillStyle = NAVY; ctx.fillText(veredicto, 0, 10);
      ctx.restore();
    } else if (tar.tipo === 'largo') {
      filas.forEach((f, k) => {
        ctx.globalAlpha = a * clamp((t - tf[k]) / 0.25);
        ctx.font = '700 28px Inter'; ctx.fillStyle = '#cfe0f5'; ctx.textAlign = 'left'; ctx.fillText(f[0], bx, y + 26);
        ctx.font = '900 54px Montserrat'; ctx.fillStyle = k === 0 ? ORO : '#fff'; ctx.fillText(f[1], bx, y + 86);
        y += 112;
      });
    } else if (tar.tipo === 'veces') {
      const qv = E_.back(clamp((t - tc - 0.15) / 0.4));
      ctx.save(); ctx.translate(x0 + ancho / 2, y + 85); ctx.scale(qv, qv);
      ctx.font = '900 150px Montserrat'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = ORO; ctx.fillText(tar.grande, 0, 8);
      ctx.restore();
      y += 170;
      filas.forEach((f, k) => {
        ctx.globalAlpha = a * clamp((t - tf[k]) / 0.25);
        ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
        ctx.font = '700 26px Inter'; ctx.fillStyle = '#cfe0f5'; ctx.fillText(f[0], bx, y + 30);
        ctx.font = '800 38px Montserrat'; ctx.fillStyle = k === 0 ? ORO : '#fff'; ctx.fillText(f[1], bx, y + 74);
        y += 92;
      });
    }
    ctx.restore();
  });
  ev(tc, 'ding');
  if (tar.tipo === 'vs' || tar.tipo === 'suma') ev(tFin, 'pop');
}

function subtitulos(t) {
  const sub = LIN.subs.find((s) => t >= s.t0 - 0.05 && t < s.fin);
  if (!sub) return;
  ctx.save();
  ctx.font = '800 54px Montserrat';
  const esp = ctx.measureText(' ').width;
  const anchos = sub.words.map((w) => ctx.measureText(w.w).width);
  const total = anchos.reduce((a, b) => a + b, 0) + esp * (sub.words.length - 1);
  const s = 0.92 + 0.08 * E_.out(clamp((t - sub.t0 + 0.05) / 0.14));
  ctx.translate(W / 2, 992); ctx.scale(s, s);
  let x = -total / 2;
  ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  sub.words.forEach((w, k) => {
    const activa = t >= w.t0 - 0.03 && t < (sub.words[k + 1] ? sub.words[k + 1].t0 - 0.03 : sub.fin);
    ctx.lineWidth = 11; ctx.strokeStyle = 'rgba(0,0,0,0.92)'; ctx.strokeText(w.w, x, 0);
    ctx.fillStyle = activa ? ORO : '#ffffff'; ctx.fillText(w.w, x, 0);
    x += anchos[k] + esp;
  });
  ctx.restore();
}

// ---------------------------------------------------------------- escenas
const VISTA_MUNDO = [[-168, -57], [180, 80]];
const VISTA_EUROPA = [[-12, 34], [33, 61]];
function A(s, key) { const v = s.L.A[key]; if (v == null) throw new Error(`Ancla "${key}" sin tiempo en ${s.id}`); return v; }

const ESCENAS = {
  intro1(s) {
    const L = s.L;
    ESCUELA.t1 = A(s, s.rotulo.at);
    const v = encuadra(VISTA_MUNDO, SAFE.todo, 0.1);
    KF.push({ t: 0, c: v, dur: 0.01, e: E_.lin });
    camara(0.01, [v[0] + 0.05, v[1] - 0.05, v[2] * 0.86], L.t1 + 1, E_.lin);
    rotulo(s.rotulo.texto, A(s, s.rotulo.at), L.t1 - A(s, s.rotulo.at) + 0.2, { temblor: true });
  },

  pais(s) {
    if (s.id === 'groenlandia') return ESCENAS.groenlandia(s);
    const L = s.L, t0 = L.t0, t1 = L.t1;
    const mv = DAT.moviles[s.id];
    const base = conserva(F50[mv.i].geometry, mv.lonMin);
    const safe = s.tarjeta ? SAFE.card : SAFE.full;
    const vO = encuadra(margen(d3.geoBounds(base), 0.25), safe, s.id === 'pr' ? 0.6 : s.id === 'cl' ? 0.3 : 0.32);
    camara(t0, vO, 1.25);
    const dest = mueve(base, mv.from, s.to);
    let bD = d3.geoBounds(dest);
    for (const r of s.resaltar || []) {
      if (r.paises) for (const n of r.paises) bD = une(bD, d3.geoBounds(principal(idx(n))));
      if (r.especial === 'mallorca') bD = une(bD, d3.geoBounds(DAT.mallorca));
    }
    for (const c of s.ciudades || []) bD = une(bD, [c.lonlat, c.lonlat]);
    for (const e of s.etiquetas || []) bD = une(bD, [e.lonlat, e.lonlat]);
    const tm = A(s, s.moveAt), dm = s.lento ? 3.3 : 2.3;
    const vD = encuadra(margen(bD, 0.08), safe, 0.3);
    const kf = camara(tm, vD, dm);
    const obj = new Movil(base, mv.from, s.a2).mover(tm, dm, s.to, kf);
    // Paneos opcionales tras la llegada (países muy alargados): {at, caja | "destino", dur}
    for (const pc of s.camaras || []) {
      const tp = Math.max(A(s, pc.at), tm + dm * 0.75);
      camara(tp, pc.caja === 'destino' ? vD : encuadra(pc.caja, safe, 0.2), pc.dur || 1.6);
    }
    capa(30, t0, t1, (t, a, E) => obj.dibuja(t, a, E), 0.3, 0.3);
    SIN_ETIQUETA.push({ i: mv.i, t0, t1 });
    ev(tm, 'whoosh', { dur: dm });
    insignia(s, t0, t1);
    for (const r of s.resaltar || []) {
      const tr = Math.max(A(s, r.at), tm + dm * 0.8);
      if (r.especial === 'mallorca') resaltaCapas([DAT.mallorca], tr, t1, r.texto, { dy: 70, punto: [2.98, 39.62] });
      else resaltaCapas(r.paises.map(idx), tr, t1, r.texto, { ...(r.paises.length > 1 ? {} : PUNTOS[r.paises[0]] || {}), ...(r.dx != null ? { dx: r.dx } : {}), ...(r.dy != null ? { dy: r.dy } : {}) });
    }
    for (const c of s.ciudades || []) ciudad(c, A(s, c.at), t1, c.nombre === 'Cabo Norte' ? { dy: 50 } : {});
    for (const e of s.etiquetas || []) etiquetaGrande(e.texto, e.lonlat, Math.max(A(s, e.at), tm + dm * 0.8), t1, { size: 56 });
    if (s.circuloPolarAt) circuloPolar(A(s, s.circuloPolarAt), t1);
    if (s.tarjeta) tarjeta(s, Math.max(A(s, s.tarjeta.at), s.tarjeta.tipo === 'largo' ? 0 : tm + dm * 0.85), t1);
    if (s.rotulo) rotulo(s.rotulo.texto, A(s, s.rotulo.at), 2.2, { fondo: ORO, color: NAVY, y: 470 });
    if (s.rank === 1) { ev(t0 - 2.2, 'riser', { dur: 2.2 }); }
  },

  groenlandia(s) {
    const L = s.L, t0 = L.t0, t1 = L.t1;
    const mv = DAT.moviles[s.id];
    const base = F50[mv.i].geometry;
    const v = encuadra([[-150, -38], [150, 84]], SAFE.todo, 0.3);
    camara(t0, v, 1.0);
    const tm = A(s, s.moveAt), dm = 2.6;
    camara(tm, encuadra([[-22, -36], [55, 40]], SAFE.card, 0.3), dm);
    const obj = new Movil(base, mv.from, s.a2).mover(tm, dm, s.to);
    capa(30, t0, t1, (t, a, E) => obj.dibuja(t, a, E), 0.3, 0.3);
    capa(50, t0 + 0.2, tm, (t, a, E) => { const [x, y] = E.proj([-41, 73]); pastilla(x, y, 'GROENLANDIA', { a, size: 30, escala: E_.back(clamp((t - t0 - 0.2) / 0.35)) }); });
    SIN_ETIQUETA.push({ i: mv.i, t0, t1 });
    ev(t0 + 0.2, 'pop');
    ev(tm, 'whoosh', { dur: dm });
    const ta = A(s, s.africaAt);
    capa(25, ta, t1, (t, a, E) => {
      const path = d3.geoPath(E.proj, ctx);
      ctx.save(); ctx.globalAlpha = a; ctx.beginPath(); path(AFRICA_GEO);
      ctx.fillStyle = 'rgba(255,200,61,0.20)'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = ORO; ctx.lineJoin = 'round'; ctx.stroke(); ctx.restore();
    });
    ev(ta, 'pop');
    for (const e of s.etiquetas || []) etiquetaGrande(e.texto, e.lonlat, A(s, e.at), t1, { size: 70, color: ORO });
    tarjeta(s, Math.max(A(s, s.tarjeta.at), tm + dm), t1);
  },

  tissot(s) {
    const L = s.L, t0 = L.t0, t1 = L.t1;
    camara(t0, encuadra(VISTA_MUNDO, SAFE.todo, 0.1), 1.2);
    // Globo -> mapa plano
    const te = A(s, s.estiraAt), tc = A(s, s.circulosAt);
    capa(60, t0 + 0.3, tc, (t, a) => {
      const r = 150, cx = 250, cy = 330;
      const proj = d3.geoOrthographic().rotate([-(t - t0) * 40, -20]).scale(r).translate([cx, cy]).clipAngle(90);
      const path = d3.geoPath(proj, ctx);
      ctx.save(); ctx.globalAlpha = a;
      ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 30;
      ctx.beginPath(); path({ type: 'Sphere' }); ctx.fillStyle = '#1b5d97'; ctx.fill(); ctx.shadowBlur = 0;
      for (const f of F110) { ctx.beginPath(); path(f); ctx.fillStyle = '#e9f0f7'; ctx.fill(); }
      ctx.beginPath(); path({ type: 'Sphere' }); ctx.lineWidth = 3; ctx.strokeStyle = '#fff'; ctx.stroke();
      ctx.restore();
      pastilla(cx, cy + r + 50, 'LA TIERRA ES REDONDA', { a, size: 26 });
    });
    ev(t0 + 0.3, 'pop');
    capa(55, te, tc + 2, (t, a) => {
      const p = E_.out(clamp((t - te) / 0.5)), osc = 10 * Math.sin((t - te) * 5);
      ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = ORO; ctx.strokeStyle = NAVY; ctx.lineWidth = 5;
      for (const [y, dir] of [[150, 1], [930, -1]]) {
        for (const x of [700, 1200]) {
          ctx.save(); ctx.translate(x, y + dir * osc * p); ctx.scale(1, dir);
          ctx.beginPath(); ctx.moveTo(0, -70 * p); ctx.lineTo(-40, -20 * p); ctx.lineTo(-16, -20 * p); ctx.lineTo(-16, 40 * p); ctx.lineTo(16, 40 * p); ctx.lineTo(16, -20 * p); ctx.lineTo(40, -20 * p); ctx.closePath();
          ctx.stroke(); ctx.fill(); ctx.restore();
        }
      }
      ctx.restore();
      pastilla(950, 150, 'SE ESTIRA', { a: a * p, size: 34 });
    });
    ev(te, 'whoosh', { dur: 0.8 });
    // Círculos de Tissot: todos miden lo mismo en el globo
    const circ = [];
    for (const lat of [-60, -40, -20, 0, 20, 40, 60, 70]) for (let lon = -165; lon <= 165; lon += 30) circ.push({ lon, lat, d: Math.abs(lat) / 70 * 1.8 });
    const tEu0 = A(s, s.europaAt);
    capa(45, tc, t1, (t, a, E) => {
      const path = d3.geoPath(E.proj, ctx);
      ctx.save(); ctx.globalAlpha = a * (1 - 0.6 * clamp((t - tEu0) / 0.6));
      for (const c of circ) {
        const p = clamp((t - tc - c.d) / 0.45);
        if (p <= 0) continue;
        const g = d3.geoCircle().center([c.lon, c.lat]).radius(4.2 * E_.back(p)).precision(3)();
        ctx.beginPath(); path(g);
        ctx.fillStyle = 'rgba(255,72,72,0.62)'; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = '#fff'; ctx.stroke();
      }
      ctx.restore();
    });
    for (let k = 0; k < 8; k++) ev(tc + k * 0.26, 'pop', { vol: 0.5 });
    const tEu = A(s, s.europaAt), tLa = A(s, s.latamAt);
    tinte(DAT.europa, '#e8463a', tEu, t1 + 0.5, 0.9);
    etiquetaGrande('EUROPA', [15, 56], tEu, t1, { size: 66 });
    tinte(DAT.hisp.filter((i) => i !== idx('Spain') && i !== idx('Eq. Guinea')), ORO, tLa, t1 + 0.6, 0.95);
    etiquetaGrande('LATINOAMÉRICA', [-62, -12], tLa, t1, { size: 60, color: ORO });
  },

  gancho(s) {
    const L = s.L, t0 = L.t0, t1 = L.t1;
    const tb = A(s, s.banderasAt), te = A(s, s.europaAt), tmis = A(s, s.misterioAt), tp = A(s, s.polarAt);
    camara(t0, encuadra([[-120, -45], [40, 62]], SAFE.todo, 0.1), 2.0);
    tinte(DAT.hisp, ORO, t0, te, 0.95);
    // Las 21 banderas
    const orden = SEGS.filter((q) => q.rank).sort((a, b) => b.rank - a.rank);
    capa(65, tb, te - 0.1, (t, a) => {
      const fw = 168, fh = 126, gx = 26, gy = 62, cols = 7;
      const ancho = cols * fw + (cols - 1) * gx, alto = 3 * fh + 2 * gy;
      const x0 = (W - ancho) / 2 - 30, y0 = (H - alto) / 2 - 40;
      ctx.save(); ctx.globalAlpha = a;
      rr(x0 - 40, y0 - 40, ancho + 80, alto + 100, 28); ctx.fillStyle = 'rgba(6,16,30,0.82)'; ctx.fill();
      orden.forEach((q, k) => {
        const p = E_.back(clamp((t - tb - k * 0.075) / 0.3));
        if (p <= 0) return;
        const cx = x0 + (k % cols) * (fw + gx) + fw / 2, cy = y0 + Math.floor(k / cols) * (fh + gy) + fh / 2;
        ctx.save(); ctx.translate(cx, cy); ctx.scale(p, p);
        banderaRect(q.a2, -fw / 2, -fh / 2, fw, fh, 3);
        ctx.font = '700 21px Inter'; ctx.fillStyle = '#fff'; ctx.textAlign = 'center';
        ctx.fillText(q.nombre.replace('República Dominicana', 'Rep. Dominicana').replace('Guinea Ecuatorial', 'Guinea Ecuat.'), 0, fh / 2 + 30);
        ctx.restore();
      });
      ctx.restore();
    });
    for (let k = 0; k < 21; k += 3) ev(tb + k * 0.075, 'pop', { vol: 0.55 });
    camara(te, encuadra(VISTA_EUROPA, SAFE.full, 0.3), 1.6);
    ev(te, 'whoosh', { dur: 1.6 });
    // Silueta misteriosa (Chile) que va de Andalucía al Ártico
    const cl = SEGS.find((q) => q.id === 'cl'), mv = DAT.moviles.cl;
    const geo = mueve(conserva(F50[mv.i].geometry, mv.lonMin), mv.from, cl.to);
    camara(tmis, encuadra(margen(d3.geoBounds(geo), 0.06), SAFE.full, 0.3), 1.4);
    capa(30, tmis + 0.3, t1, (t, a, E) => {
      const p = E_.io(clamp((t - tmis - 0.3) / 3.0));
      const path = d3.geoPath(E.proj, ctx);
      const [[, y0], [, y1]] = path.bounds(geo);
      ctx.save(); ctx.beginPath(); ctx.rect(0, y1 - (y1 - y0) * p - 4, W, H); ctx.clip();
      const bb = dibujaPais(geo, 'cl', E, a, { silueta: true });
      ctx.restore();
      if (bb) {
        const q = E_.back(clamp((t - tmis - 1.2) / 0.4));
        ctx.save(); ctx.globalAlpha = a * clamp((t - tmis - 1.2) / 0.2);
        ctx.translate(E.proj([-4, 50])[0] + 120, E.proj([-4, 50])[1]); ctx.scale(q, q);
        ctx.font = '900 170px Montserrat'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.lineWidth = 12; ctx.strokeStyle = NAVY; ctx.strokeText('?', 0, 0); ctx.fillStyle = ORO; ctx.fillText('?', 0, 0);
        ctx.restore();
      }
    });
    ev(tmis + 0.3, 'riser', { dur: 3.0 });
    ciudad({ nombre: 'Sur de España', lonlat: [-3.52, 36.75] }, tmis + 0.3, t1, { dx: 170, dy: 10 });
    circuloPolar(tp, t1);
  },

  cta(s) {
    const L = s.L, t0 = L.t0, t1 = L.t1;
    camara(t0, encuadra(VISTA_EUROPA, SAFE.full, 0.3), 1.6);
    const tesc = A(s, s.escaleraAt), tuno = A(s, s.unoAt);
    ESC.t0 = tesc; ESC.uno = tuno;
    // Burbuja de comentario
    capa(65, t0 + 0.2, tesc + 0.5, (t, a) => {
      const p = E_.back(clamp((t - t0 - 0.2) / 0.4));
      ctx.save(); ctx.globalAlpha = a; ctx.translate(W / 2 - 40, 480); ctx.scale(p, p);
      ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 30;
      rr(-470, -120, 940, 220, 34); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.shadowBlur = 0;
      ctx.beginPath(); ctx.moveTo(-300, 98); ctx.lineTo(-250, 160); ctx.lineTo(-220, 98); ctx.fill();
      ctx.beginPath(); ctx.arc(-370, -10, 58, 0, 2 * Math.PI); ctx.fillStyle = ORO; ctx.fill();
      ctx.font = '900 64px Montserrat'; ctx.fillStyle = NAVY; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('?', -370, -6);
      ctx.textAlign = 'left'; ctx.font = '900 58px Montserrat'; ctx.fillStyle = NAVY; ctx.fillText('¿De qué país eres?', -280, -38);
      const n = Math.floor(clamp((t - t0 - 0.6) / 1.4) * 22);
      ctx.font = '600 38px Inter'; ctx.fillStyle = '#51657d'; ctx.fillText('Escríbelo en los comentarios'.slice(0, n + 6) + ((t * 2) % 2 < 1 ? '|' : ''), -278, 30);
      ctx.restore();
    });
    ev(t0 + 0.2, 'pop');
    for (let k = 0; k < 21; k += 2) ev(tesc + k * 0.06, 'tick', { vol: 0.5 });
    const nueve = ['Spain', 'France', 'Germany', 'Italy', 'United Kingdom', 'Poland', 'Romania', 'Greece', 'Portugal'];
    nueve.forEach((n, k) => resaltaCapas([idx(n)], tuno + 0.6 + k * 0.16, t1, null, { color: ORO, relleno: 'rgba(255,200,61,0.28)' }));
    rotulo('¿CUÁL ES EL #1?', tuno + 2.4, Math.max(1.2, t1 - tuno - 2.4), { fondo: ORO, color: NAVY, size: 110, y: 200 });
  },

  espana(s) {
    const L = s.L, t0 = L.t0, t1 = L.t1;
    const mv = DAT.moviles[s.id];
    const base = principal(mv.i);
    const from = d3.geoCentroid(base);
    camara(t0, encuadra(margen(d3.geoBounds(base), 0.5), SAFE.full, 0.3), 1.25);
    insignia(s, t0, t1);
    const obj = new Movil(base, from, s.a2);
    let fin = t1;
    s.paradas.forEach((pa, k) => {
      const tm = A(s, pa.at), dm = 2.4;
      const i = idx(pa.pais), pr = principal(i);
      const kf = camara(tm, encuadra(margen(d3.geoBounds(pr), 0.12), SAFE.full, 0.3), dm);
      obj.mover(tm, dm, d3.geoCentroid(pr), kf);
      ev(tm, 'whoosh', { dur: dm });
      const tFin = k + 1 < s.paradas.length ? A(s, s.paradas[k + 1].at) : fin;
      resaltaCapas([i], tm + dm * 0.85, tFin, null, { color: ORO });
      SIN_ETIQUETA.push({ i, t0: tm, t1: tFin });
      capa(66, tm + dm * 0.9, tFin, (t, a) => {
        const p = E_.back(clamp((t - tm - dm * 0.9) / 0.4));
        ctx.save(); ctx.globalAlpha = a; ctx.translate(1500, 560); ctx.scale(p, p);
        ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 30;
        rr(-250, -190, 500, 380, 30); ctx.fillStyle = 'rgba(8,20,38,0.93)'; ctx.fill(); ctx.shadowBlur = 0;
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.font = '700 30px Inter'; ctx.fillStyle = '#cfe0f5'; ctx.fillText('España cabe en ' + pa.texto, 0, -130);
        ctx.font = '900 170px Montserrat'; ctx.fillStyle = ORO; ctx.fillText(pa.veces, 0, 10);
        ctx.font = '800 34px Montserrat'; ctx.fillStyle = '#fff'; ctx.fillText('VECES', 0, 135);
        ctx.restore();
      });
      ev(tm + dm * 0.9, 'ding');
    });
    capa(30, t0, t1, (t, a, E) => obj.dibuja(t, a, E), 0.3, 0.3);
    SIN_ETIQUETA.push({ i: mv.i, t0, t1 });
  },

  outro(s) {
    const L = s.L, t0 = L.t0, t1 = L.t1;
    camara(t0, encuadra([[-125, -50], [40, 62]], SAFE.todo, 0.1), 2.2);
    tinte(DAT.hisp, ORO, t0 + 0.5, t1 + 1, 0.95);
    const tc = A(s, s.comentaAt), tl = A(s, s.logoAt);
    capa(65, tc, tl - 0.2, (t, a) => {
      const p = E_.back(clamp((t - tc) / 0.4));
      ctx.save(); ctx.globalAlpha = a; ctx.translate(W / 2, 470); ctx.scale(p, p);
      ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 30;
      rr(-500, -110, 1000, 200, 34); ctx.fillStyle = '#fff'; ctx.fill(); ctx.shadowBlur = 0;
      ctx.beginPath(); ctx.moveTo(-320, 88); ctx.lineTo(-270, 150); ctx.lineTo(-240, 88); ctx.fill();
      ctx.font = '900 54px Montserrat'; ctx.fillStyle = NAVY; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('¿Cuál te sorprendió más?', 0, -28);
      ctx.font = '600 36px Inter'; ctx.fillStyle = '#51657d'; ctx.fillText('¿Y qué país movemos en el próximo video?', 0, 38);
      ctx.restore();
    });
    ev(tc, 'pop');
    capa(70, tl, t1 + 1, (t, a) => {
      const p = E_.back(clamp((t - tl) / 0.5));
      ctx.save(); ctx.globalAlpha = a;
      ctx.fillStyle = `rgba(6,14,26,${0.55 * clamp((t - tl) / 0.5)})`; ctx.fillRect(0, 0, W, H);
      ctx.translate(W / 2, 330); ctx.scale(p, p);
      const r = 120;
      const proj = d3.geoOrthographic().rotate([70 - (t - tl) * 12, 12]).scale(r).translate([-430, 0]).clipAngle(90);
      const path = d3.geoPath(proj, ctx);
      ctx.beginPath(); path({ type: 'Sphere' }); ctx.fillStyle = '#1b5d97'; ctx.fill();
      for (let k = 0; k < F110.length; k++) { ctx.beginPath(); path(F110[k]); ctx.fillStyle = DAT.hisp.includes(F110[k].k50) ? ORO : '#e9f0f7'; ctx.fill(); }
      ctx.beginPath(); ctx.arc(-430, 0, r * 1.13, 0, 2 * Math.PI); ctx.lineWidth = 5; ctx.strokeStyle = '#fff'; ctx.stroke();
      ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
      ctx.font = '900 130px Montserrat'; ctx.fillStyle = '#fff'; ctx.fillText('MAPA', -260, 20);
      const wm = ctx.measureText('MAPA ').width; ctx.fillStyle = ORO; ctx.fillText('JUSTO', -260 + wm, 20);
      ctx.font = '800 44px Montserrat'; ctx.fillStyle = '#fff'; ctx.fillText('Tu país, a su tamaño real.', -256, 88);
      ctx.restore();
      // botón de suscripción
      const q = E_.back(clamp((t - tl - 0.8) / 0.4));
      ctx.save(); ctx.globalAlpha = a * clamp((t - tl - 0.8) / 0.2); ctx.translate(W / 2, 560); ctx.scale(q, q);
      rr(-230, -50, 460, 100, 50); ctx.fillStyle = '#e62117'; ctx.fill();
      ctx.font = '900 44px Montserrat'; ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('SUSCRÍBETE', 0, 3);
      ctx.restore();
    }, 0.4, 0.3);
    ev(tl, 'impacto'); ev(tl + 0.8, 'pop');
  },
};
const PUNTOS = { 'United Kingdom': { punto: [-2.3, 53.2] }, 'Germany': { punto: [10.3, 51.2] }, 'Ireland': { dy: 0 } };

// ---------------------------------------------------------------- carga y fotograma
async function INICIA() {
  const fuentes = ['900 60px Montserrat', '800 60px Montserrat', '400 60px Anton', '500 30px Inter', '700 30px Inter'];
  await Promise.all(fuentes.map((f) => document.fonts.load(f)));
  const j = (u) => fetch(u).then((r) => r.json());
  [DAT, LIN, GUI, TOPO] = await Promise.all([j('datos.json'), j('linea.json'), j('guion.json'), j('countries-50m.json')]);
  const topo110 = await j('countries-110m.json');
  F50 = topojson.feature(TOPO, TOPO.objects.countries).features;
  F110 = topojson.feature(topo110, topo110.objects.countries).features;
  // Enlaza 110m -> 50m por nombre
  for (const f of F110) f.k50 = DAT.idx[f.properties.name];
  AFRICA_GEO = topojson.merge(TOPO, TOPO.objects.countries.geometries.filter((g, i) => DAT.africa.includes(i)));
  colorEscuela();
  SEGS = GUI.segmentos.map((s) => ({ ...s, L: LIN.segs.find((l) => l.id === s.id) }));
  TOTAL = LIN.total;
  // Banderas rasterizadas
  const a2s = new Set(SEGS.filter((s) => s.a2).map((s) => s.a2));
  await Promise.all([...a2s].map((a2) => new Promise((ok, mal) => {
    const img = new Image();
    img.onload = () => { const c = document.createElement('canvas'); c.width = 1200; c.height = 900; c.getContext('2d').drawImage(img, 0, 0, 1200, 900); FLAG[a2] = c; ok(); };
    img.onerror = () => mal(new Error('bandera ' + a2));
    img.src = `flags/${a2}.svg`;
  })));
  for (const s of SEGS) ESCENAS[s.tipo](s);
  const ar = SEGS.find((s) => s.id === 'ar'); ESC.t1 = ar.L.t1;
  capa(62, 0, TOTAL, (t) => { if (t >= ESC.t0 && t < ESC.t1 + 0.4) escalera(t, Math.min(1, 1 - clamp((t - ESC.t1) / 0.4))); }, 0.01, 0.01);
  preparaCamara();
  CAPAS.sort((a, b) => a.z - b.z);
  window.EVENTOS = EV.sort((a, b) => a.t - b.t);
  window.TOTAL = TOTAL;
}

function DIBUJA(t) {
  const cam = camAt(t);
  const proj = proyeccion(cam);
  const sinEtiqueta = new Set(SIN_ETIQUETA.filter((x) => t >= x.t0 - 0.3 && t < x.t1 + 0.3).map((x) => x.i));
  const E = { t, cam, proj, sinEtiqueta };
  ctx.save();
  dibujaMapa(E);
  for (const c of CAPAS) {
    if (t < c.t0 || t > c.t1 + c.fo) continue;
    const a = alfa(t, c.t0, c.t1, c.fi, c.fo);
    if (a <= 0) continue;
    ctx.save(); c.draw(t, a, E); ctx.restore();
  }
  // viñeta inferior para los subtítulos
  const g = ctx.createLinearGradient(0, H - 230, 0, H);
  g.addColorStop(0, 'rgba(4,10,20,0)'); g.addColorStop(1, 'rgba(4,10,20,0.55)');
  ctx.fillStyle = g; ctx.fillRect(0, H - 230, W, 230);
  subtitulos(t);
  ctx.restore();
}

window.INICIA = INICIA;
window.DIBUJA = DIBUJA;
(async () => {
  try {
    await INICIA();
    const q = new URLSearchParams(location.search);
    if (q.has('t')) DIBUJA(+q.get('t'));
    window.LISTO = true;
  } catch (e) { console.log('ERROR ' + e.stack); window.LISTO = true; }
})();
