'use strict';
// Motor del vídeo «¿Qué hay ENFRENTE de la playa de tu país?».
// DIBUJA(t) pinta el fotograma del segundo t a partir de enfrente-datos.json y enfrente-linea.json.
// Globo: proyección ortográfica (d3-geo). La línea de mirada es un círculo máximo: en un globo centrado
// en cualquiera de sus puntos se ve recta, así que la cámara la sigue sin que se tuerza.
// Tierra 1:50m (world-atlas) y, en los primeros planos, trozos 1:10m de Natural Earth (islotes incluidos).
// Utilidades de dibujo (ctx, texto, bolas con bandera, caras…) en enfrente-comun.js.

let D, L;
const A = {};
const EVENTOS = [];
const POS = {};
const R = 6371.0088;
const PROJ = d3.geoOrthographic().clipAngle(90).precision(0.35);
const RUTA = d3.geoPath(PROJ, ctx);
const PLANO = d3.geoEquirectangular().precision(0.3);
const RUTAP = d3.geoPath(PLANO, ctx);
let TIERRA, BORDES, TIERRA110, PAIS = {}, PARCHES = {}, ESTRELLAS = [];
const GRAT = d3.geoGraticule10();
let SHOTS = [];
const MAPA_DE = {};   // viaje -> inset de mapa plano
const CAJAS = [];     // carteles ya puestos en el fotograma (para no taparlos)

// ---------------------------------------------------------------- carga
async function INICIA() {
  const [d, l, t50, t110] = await Promise.all(['enfrente-datos.json', 'enfrente-linea.json', 'countries-50m.json', 'countries-110m.json'].map((f) => fetch(f).then((r) => r.json())));
  D = d; L = l;
  TIERRA = topojson.feature(t50, t50.objects.land);
  BORDES = topojson.mesh(t50, t50.objects.countries, (a, b) => a !== b);
  TIERRA110 = topojson.feature(t110, t110.objects.land);
  for (const f of topojson.feature(t50, t50.objects.countries).features) {
    const iso = D.num2iso[String(+f.id)];
    if (iso && (!PAIS[iso] || d3.geoArea(f) > d3.geoArea(PAIS[iso]))) PAIS[iso] = f;
  }
  await Promise.all([document.fonts.load(LILITA(40)), document.fonts.load(FUENTE(800, 40)), document.fonts.load(FUENTE(900, 40))]);
  await Promise.all(Object.keys(D.nombres).map(cargaBandera));
  prepara();
  window.TOTAL = L.total;
  window.EVENTOS = EVENTOS;
  window.LISTO = true;
  const q = new URLSearchParams(location.search);
  if (q.has('t')) DIBUJA(+q.get('t'));
  if (q.has('mini')) miniatura(q.get('mini'));
}
window.DIBUJA = DIBUJA;
INICIA();

// ---------------------------------------------------------------- geometría de la esfera
const RAD = Math.PI / 180;
function destino(p, rumbo, km) {
  const [lo, la] = p, p1 = la * RAD, l1 = lo * RAD, th = rumbo * RAD, dr = km / R;
  const p2 = Math.asin(Math.sin(p1) * Math.cos(dr) + Math.cos(p1) * Math.sin(dr) * Math.cos(th));
  const l2 = l1 + Math.atan2(Math.sin(th) * Math.sin(dr) * Math.cos(p1), Math.cos(dr) - Math.sin(p1) * Math.sin(p2));
  return [((l2 / RAD + 540) % 360) - 180, p2 / RAD];
}
function rumboEntre(a, b) {
  const p1 = a[1] * RAD, p2 = b[1] * RAD, dl = (b[0] - a[0]) * RAD;
  return Math.atan2(Math.sin(dl) * Math.cos(p2), Math.cos(p1) * Math.sin(p2) - Math.sin(p1) * Math.cos(p2) * Math.cos(dl));
}
const punto = (k, km) => destino(D.playas[k].orilla, D.playas[k].rumbo, km);
const rumboEn = (k, km) => rumboEntre(punto(k, km), punto(k, km + 5));
function puntos(k, d0, d1) {
  const n = Math.max(2, Math.ceil((d1 - d0) / 250));
  const out = [];
  for (let i = 0; i <= n; i++) out.push(punto(k, d0 + ((d1 - d0) * i) / n));
  return out;
}
function paralelo(k, km) {
  const p = D.playas[k], o = p.orilla, kmg = 111.32 * Math.cos(o[1] * RAD);
  const n = Math.max(2, Math.ceil(km / 200)), out = [];
  for (let i = 0; i <= n; i++) out.push([((o[0] + p.paralelo.sgn * (km * i / n) / kmg) + 540) % 360 - 180, o[1]]);
  return out;
}
const visible = (pt, cam) => d3.geoDistance(pt, cam.c) < Math.PI / 2 - 0.02;
// anillos al derecho (d3 quiere el exterior en sentido horario)
function derecho(poly) {
  poly = poly.map((r) => r.flatMap((p, i) => {   // los cortes largos por un paralelo se siembran de puntos (si no, d3 los curva)
    const q = r[i + 1]; if (!q || Math.abs(q[0] - p[0]) < 0.4 || Math.abs(q[1] - p[1]) > 0.02) return [p];
    const n = Math.ceil(Math.abs(q[0] - p[0]) / 0.25); return Array.from({ length: n }, (_, j) => [lerp(p[0], q[0], j / n), lerp(p[1], q[1], j / n)]);
  }));
  const g = { type: 'Polygon', coordinates: poly };
  return d3.geoArea(g) > 2 * Math.PI ? poly.map((r) => r.slice().reverse()) : poly;
}
function caja(c) {
  const mx = (c[2] - c[0]) * 0.03, my = (c[3] - c[1]) * 0.03;   // un poco menos que el recorte: así no se ve su borde
  const x0 = c[0] + mx, y0 = c[1] + my, x1 = c[2] - mx, y1 = c[3] - my, ring = [], n = 24;
  for (let i = 0; i <= n; i++) ring.push([x0 + ((x1 - x0) * i) / n, y0]);
  for (let i = 1; i <= n; i++) ring.push([x1, y0 + ((y1 - y0) * i) / n]);
  for (let i = 1; i <= n; i++) ring.push([x1 - ((x1 - x0) * i) / n, y1]);
  for (let i = 1; i < n; i++) ring.push([x0, y1 - ((y1 - y0) * i) / n]);
  ring.push([x0, y0]);
  return { type: 'Polygon', coordinates: derecho([ring]) };
}
// PCHIP: curva monótona por los fotogramas clave (sale y llega parada; frena donde hay más claves)
function pchip(kf) {
  const n = kf.length, x = kf.map((p) => p[0]), y = kf.map((p) => p[1]);
  const h = [], dl = [], m = new Array(n).fill(0);
  for (let i = 0; i < n - 1; i++) { h[i] = x[i + 1] - x[i]; dl[i] = (y[i + 1] - y[i]) / h[i]; }
  for (let i = 1; i < n - 1; i++) {
    if (dl[i - 1] * dl[i] <= 0) continue;
    const w1 = 2 * h[i] + h[i - 1], w2 = h[i] + 2 * h[i - 1];
    m[i] = (w1 + w2) / (w1 / dl[i - 1] + w2 / dl[i]);
  }
  return (t) => {
    if (t <= x[0]) return y[0];
    if (t >= x[n - 1]) return y[n - 1];
    let i = 0; while (t > x[i + 1]) i++;
    const s = (t - x[i]) / h[i], s2 = s * s, s3 = s2 * s;
    return (2 * s3 - 3 * s2 + 1) * y[i] + (s3 - 2 * s2 + s) * h[i] * m[i] + (-2 * s3 + 3 * s2) * y[i + 1] + (s3 - s2) * h[i] * m[i + 1];
  };
}
const unit = ([lo, la]) => [Math.cos(la * RAD) * Math.cos(lo * RAD), Math.cos(la * RAD) * Math.sin(lo * RAD), Math.sin(la * RAD)];
function ajusta(pts, marg = 430) {
  const v = pts.map(unit).reduce((a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], [0, 0, 0]);
  const n = Math.hypot(...v) || 1;
  const c = [Math.atan2(v[1], v[0]) / RAD, Math.asin(v[2] / n) / RAD];
  const th = Math.max(...pts.map((p) => d3.geoDistance(p, c)));
  const s = th >= Math.PI / 2 - 0.05 ? 430 : clamp(marg / Math.sin(Math.max(th, 0.002)), 430, 12000);
  return { c, s, T: [960, 560] };
}

// ---------------------------------------------------------------- preparación
const ev = (tipo, t, o = {}) => EVENTOS.push({ tipo, t: +t.toFixed(3), ...o });
function prepara() {
  for (const a of L.acc) (A[a.a] = A[a.a] || []).push(a);
  // trozos 1:10m de cada playa (con los anillos al derecho)
  for (const [k, p] of Object.entries(D.playas)) {
    PARCHES[k] = p.parches.map((pa) => ({
      caja: caja(pa.caja), centro: [(pa.caja[0] + pa.caja[2]) / 2, (pa.caja[1] + pa.caja[3]) / 2],
      polys: pa.polys.map((x) => ({ iso: x.iso, g: { type: 'Polygon', coordinates: derecho(x.p) } })),
    }));
  }
  let az = 20261; const azar = () => (az = (az * 48271) % 2147483647) / 2147483647;
  for (let i = 0; i < 260; i++) ESTRELLAS.push([azar() * W, azar() * H, 0.8 + 2 * azar() ** 3, azar()]);
  // viajes: distancia recorrida en cada segundo
  for (const a of [...(A.viaje || []), ...(A.adelanto || [])]) {
    a.d = pchip(a.kf);
    a.lentos = (a.lentos || []).map((km) => { const r = D.playas[a.k].roces.find((x) => x.km === km); return r && { ...r, t: cuando(a, r.km) }; }).filter((r) => r && r.t);
  }
  for (const a of A.racha || []) for (const it of a.items) { const n = pchip([[it.t + 0.15, 0], [it.t2, D.playas[it.k].km]]); it.d = n; }
  // planos de cámara
  SHOTS = [{ t: -10, fn: (t) => ({ c: [-88 + t * 2.5, -6], s: 470, T: [960, 560] }) }];
  for (const a of L.acc) {
    if (a.a === 'viaje') SHOTS.push({ t: a.t - 0.45, a, fn: camViaje(a) });
    if (a.a === 'adelanto') SHOTS.push({ t: a.t, a, cut: true, fn: camViaje(a) });
    if (a.a === 'racha') for (const it of a.items) {
      const f = ajusta(puntos(it.k, 0, D.playas[it.k].km), a.lejos ? 400 : 360);
      SHOTS.push({ t: it.t - 0.35, a, fn: () => f });
    }
    if (a.a === 'zona') {
      const pts = a.ks.flatMap((k) => [D.playas[k].orilla, D.playas[k].llega.pos]);
      const f = ajusta(pts, 380);
      SHOTS.push({ t: a.t, a, fn: () => f });
    }
    if (a.a === 'foco') { const r = D.playas[a.k].roces[a.roce]; const c = d3.geoInterpolate(r.linea, r.pos)(0.5); SHOTS.push({ t: a.t - 0.3, a, fn: () => ({ c, s: clamp((300 * R) / r.dist, 9000, 42000), T: [960, 600] }) }); }
    if (a.a === 'pin') SHOTS.push({ t: a.t - 0.6, a, fn: () => ({ c: D.playas[a.k].orilla, s: 7000, T: [960, 600] }) });
    if (a.a === 'pais') {
      const f = PAIS[a.p]; const pts = f.geometry.type === 'Polygon' ? f.geometry.coordinates.flat(1) : f.geometry.coordinates.flat(2);
      const j = ajusta(pts, 300); SHOTS.push({ t: a.t - 0.2, a, fn: () => j });
    }
    if (['banderas', 'comenta', 'regla', 'like', 'gancho'].includes(a.a)) SHOTS.push({ t: a.t - 0.1, a: null, fn: (t) => ({ c: [-75 + (t - a.t) * 3, 0], s: 460, T: [960, 560] }) });
    if (a.a === 'ranking') SHOTS.push({ t: a.t - 0.6, a, fn: (t) => ({ c: [-60 + (t - a.t) * 4, -12], s: 470, T: [960, 560] }) });
  }
  SHOTS.sort((x, y) => x.t - y.t);
  // inset del mapa plano en los viajes que dicen «el mapa dice…»
  for (const a of A.viaje || []) if (a.mapa) MAPA_DE[a.k] = a;
  // ---------- efectos de sonido
  for (const a of A.titulo || []) { ev('whoosh', a.t); if (a.t2) ev('stamp', a.t2); }
  for (const a of A.banderas || []) ev('hexes', a.t + 0.2, { n: 21, dur: 1.4 });
  for (const a of A.comenta || []) ev('pop', a.t, { tono: 0.7 });
  for (const a of A.final || []) ev('pop', a.t, { tono: 0.7 });
  for (const a of A.regla || []) { ev('whoosh', a.t); if (a.t2) ev('sweep', a.t2); }
  for (const a of A.mapa || []) { ev('whoosh', a.t); if (a.tc) ev('sweep', a.tc); }
  for (const a of A.like || []) { ev('pop', a.t); ev('click', a.t + 0.75); }
  for (const a of A.gancho || []) ev('hit', a.t);
  for (const a of A.suscribe || []) ev('click', a.t + 0.5);
  for (const a of A.ranking || []) a.ts.forEach((tt) => ev('pop', tt, { tono: 0.4 }));
  for (const a of [...(A.pin || []), ...(A.pais || []), ...(A.foco || [])]) ev('pop', a.t, { tono: 0.6 });
  for (const a of A.zona || []) ev('whoosh', a.t);
  for (const a of [...(A.viaje || []), ...(A.adelanto || [])]) {
    const p = D.playas[a.k], fin = a.kf[a.kf.length - 1][1], ini = a.kf[0][1];
    if (a.a === 'viaje') { ev('whoosh', a.t); ev('pop', a.t + 0.5, { tono: 0.5 }); }
    if (fin - ini > 2500) ev('riser', a.kf[0][0], { dur: Math.min(2.4, a.tl - a.kf[0][0]) });
    for (const r of p.roces) if (r.km > ini && r.km < fin) { const tr = cuando(a, r.km); if (tr) ev('boing', tr); }
    if (fin >= p.km - 1) ev(p.km > 8000 ? 'hit' : 'ding', a.tl);
  }
  for (const a of A.racha || []) for (const it of a.items) { ev('pop', it.t, { tono: 0.5 }); ev('ding', it.t2, { vol: 0.7 }); }
  for (const r of L.records.slice(1)) ev('shimmer', r.t + 0.6, { vol: 0.6 });
}
// momento en que la línea pasa por el km dado
function cuando(a, km) {
  const t0 = a.kf[0][0], t1 = a.kf[a.kf.length - 1][0];
  if (a.d(t1) < km) return null;
  let lo = t0, hi = t1;
  for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (a.d(m) < km) lo = m; else hi = m; }
  return hi;
}
function vel(a, t) {
  let v = 0;
  for (const dt of [-0.45, -0.2, 0, 0.2, 0.45]) v += Math.abs(a.d(t + dt + 0.12) - a.d(t + dt - 0.12)) / 0.24;
  return v / 5;
}
function camViaje(a) {
  const k = a.k;
  return (t) => {
    const dd = a.d(t), pt = punto(k, dd), b = rumboEn(k, dd);
    const v = vel(a, t);
    // cerca de un islote del que habla la voz, la cámara se acerca mucho
    const base = clamp((560 * R) / D.playas[k].km, 9000, 32000);   // viajes cortísimos (Malabo): más cerca
    // en alta mar, plano abierto: que siempre se vea por qué parte del mundo va
    const largo = D.playas[k].km, mar = a.a === 'viaje' && largo > 4000 ? E.io(clamp((Math.min(dd, largo - dd) - 350) / 1300)) : 0;
    let smax = Math.exp(lerp(Math.log(base), Math.log(largo > 15000 ? 900 : 1500), mar));
    for (const r of a.lentos || []) {
      const w = E.io(1 - clamp(Math.abs(t - r.t) / 1.3));
      if (w > 0) smax = Math.max(smax, Math.exp(lerp(Math.log(smax), Math.log(clamp((190 * R) / Math.max(r.dist, 4), 9000, 42000)), w)));
    }
    let s = clamp((1000 * R) / Math.max(25, 2.3 * v), 430, smax);
    if (a.lejos) s = Math.min(s, 560);
    const fin = a.tl ? clamp((t - a.tl) / 1.2) : 0;
    const ko = clamp((s - 700) / 2500) * (1 - E.io(fin));
    return { c: pt, s, T: [960 - 250 * Math.sin(b) * ko, 560 + 170 * Math.cos(b) * ko] };
  };
}
function shotEn(t) { let i = 0; for (let j = 0; j < SHOTS.length; j++) if (SHOTS[j].t <= t) i = j; return i; }
// Si un plano empieza antes de que acabe la transición anterior, se mezcla desde ella (sin saltos)
function camaraCruda(t, i = shotEn(t)) {
  const sh = SHOTS[i], b = sh.fn(t);
  if (i === 0 || sh.cut) return { ...b, i };
  if (sh.dur === undefined) sh.dur = 1.15 + 0.5 * clamp(d3.geoDistance(SHOTS[i - 1].fn(sh.t).c, sh.fn(sh.t).c) / 1.2);
  const u = clamp((t - sh.t) / sh.dur);
  if (u >= 1) return { ...b, i };
  const a = camaraCruda(t, i - 1);
  const e = E.io(u), dist = d3.geoDistance(a.c, b.c);
  // en los saltos largos: primero se aleja hasta ver el globo, viaja y vuelve a acercarse
  const ec = lerp(e, E.io(clamp((u - 0.18) / 0.64)), clamp(dist / 0.8));
  const c = d3.geoInterpolate(a.c, b.c)(ec);
  const la = Math.log(a.s), lb = Math.log(b.s), medio = (la + lb) / 2;
  const meta = Math.log(clamp(700 / Math.max(dist, 0.05), 480, 9000));   // escala a mitad de camino: el salto cabe en pantalla
  const baja = Math.max(0, medio - meta) * clamp(dist / 0.12);
  const s = Math.max(430, Math.exp(lerp(la, lb, e) - baja * Math.sin(Math.PI * e)));
  return { c, s, T: [lerp(a.T[0], b.T[0], e), lerp(a.T[1], b.T[1], e)], i };
}
// Escala y encuadre suavizados en el tiempo (media gaussiana de ±0,6 s, sin cruzar los cortes secos)
const FPSC = 30, SUAVE = [];
function suaviza() {
  const n = Math.ceil(L.total * FPSC) + 2, crudo = [], tramo = [];
  let g = 0, ant = -1;
  for (let f = 0; f < n; f++) {
    const c = camaraCruda(f / FPSC);
    if (c.i !== ant && SHOTS[c.i].cut) g++;
    ant = c.i; tramo.push(g); crudo.push([Math.log(c.s), c.T[0], c.T[1]]);
  }
  const K = 18, w = Array.from({ length: 2 * K + 1 }, (_, k) => Math.exp(-(((k - K) / 7) ** 2) / 2));
  for (let f = 0; f < n; f++) {
    const o = [0, 0, 0]; let sw = 0;
    for (let k = -K; k <= K; k++) {
      const q = f + k; if (q < 0 || q >= n || tramo[q] !== tramo[f]) continue;
      sw += w[k + K]; for (let z = 0; z < 3; z++) o[z] += w[k + K] * crudo[q][z];
    }
    SUAVE.push(o.map((v) => v / sw));
  }
  SUAVE.tramo = tramo;
}
function camara(t) {
  const c = camaraCruda(t);
  if (!SUAVE.length) suaviza();
  const x = clamp(t * FPSC, 0, SUAVE.length - 1.001), f = Math.floor(x), u = SUAVE.tramo[f] === SUAVE.tramo[f + 1] ? x - f : 0;
  const m = [0, 1, 2].map((z) => lerp(SUAVE[f][z], SUAVE[f + 1][z], u));
  return { c: c.c, s: Math.exp(m[0]), T: [m[1], m[2]], i: c.i };
}

// ---------------------------------------------------------------- el globo
function fondo() {
  const g = ctx.createRadialGradient(960, 540, 100, 960, 540, 1250);
  g.addColorStop(0, '#16305a'); g.addColorStop(1, '#060d1d');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  for (const [x, y, r, a] of ESTRELLAS) { ctx.globalAlpha = 0.25 + 0.5 * a; ctx.fillStyle = '#fff'; ctx.fillRect(x, y, r, r); }
  ctx.globalAlpha = 1;
}
const MAR0 = '#3f97dc', MAR1 = '#174a8c', TIERRA_C = '#f2e6c4', COSTA = '#5d5137';
function mar(cam) {
  const [cx, cy] = cam.T, s = cam.s;
  const g = ctx.createRadialGradient(cx - s * 0.3, cy - s * 0.35, s * 0.05, cx, cy, s);
  g.addColorStop(0, MAR0); g.addColorStop(1, MAR1);
  return g;
}
function rectBandera(geo) {
  const b = RUTA.bounds(geo);
  return [Math.max(b[0][0], -200), Math.max(b[0][1], -200), Math.min(b[1][0], W + 200), Math.min(b[1][1], H + 200)];
}
function banderaEn(iso, geo, alfa = 1, rect = null) {
  if (!FL[iso] || alfa <= 0.01) return;
  ctx.save(); ctx.globalAlpha *= alfa;
  ctx.beginPath(); RUTA(geo); ctx.clip();
  if (iso === 'aq') { ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, W, H); ctx.restore(); return; }
  const [x0, y0, x1, y1] = rect || rectBandera(geo);
  if (x1 > x0 && y1 > y0) cubre(FLG[iso], x0, y0, x1, y1);
  ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
  ctx.restore();
}
// dibuja el globo con la cámara cam y lo que haya que resaltar (o.banderas: {iso: alfa})
function globo(cam, t, o = {}) {
  PROJ.rotate([-cam.c[0], -cam.c[1], 0]).scale(cam.s).translate(cam.T);
  const [cx, cy] = cam.T, s = cam.s;
  // halo de la atmósfera
  if (s < 2600) {
    const h = ctx.createRadialGradient(cx, cy, s * 0.98, cx, cy, s * 1.13);
    h.addColorStop(0, 'rgba(120,200,255,0.55)'); h.addColorStop(1, 'rgba(120,200,255,0)');
    ctx.fillStyle = h; ctx.beginPath(); ctx.arc(cx, cy, s * 1.13, 0, Math.PI * 2); ctx.fill();
  }
  ctx.beginPath(); RUTA({ type: 'Sphere' }); ctx.fillStyle = mar(cam); ctx.fill();
  ctx.beginPath(); RUTA(GRAT); ctx.strokeStyle = 'rgba(255,255,255,0.10)'; ctx.lineWidth = 1; ctx.stroke();
  ctx.beginPath(); RUTA(TIERRA); ctx.fillStyle = TIERRA_C; ctx.fill();
  const ban = o.banderas || {};
  const rects = {};
  for (const [iso, al] of Object.entries(ban)) if (PAIS[iso] && al > 0.01) { rects[iso] = rectBandera(PAIS[iso]); banderaEn(iso, PAIS[iso], al, rects[iso]); }
  ctx.beginPath(); RUTA(BORDES); ctx.strokeStyle = 'rgba(93,81,55,0.45)'; ctx.lineWidth = s > 3000 ? 1.4 : 0.8; ctx.stroke();
  ctx.beginPath(); RUTA(TIERRA); ctx.strokeStyle = COSTA; ctx.lineWidth = s > 3000 ? 2 : 1.1; ctx.stroke();
  // primeros planos con la costa 1:10m
  if (s > 800) for (const k of o.parches || []) for (const pa of PARCHES[k] || []) {
    if (d3.geoDistance(pa.centro, cam.c) > Math.min(1.3, 1900 / s)) continue;
    ctx.save();
    ctx.beginPath(); RUTA(pa.caja); ctx.clip();
    ctx.beginPath(); RUTA({ type: 'Sphere' }); ctx.fillStyle = mar(cam); ctx.fill();
    ctx.beginPath(); RUTA(GRAT); ctx.strokeStyle = 'rgba(255,255,255,0.10)'; ctx.lineWidth = 1; ctx.stroke();
    ctx.beginPath(); for (const x of pa.polys) RUTA(x.g); ctx.fillStyle = TIERRA_C; ctx.fill();
    for (const [iso, al] of Object.entries(ban)) {
      const ps = pa.polys.filter((x) => x.iso === iso);
      if (ps.length) banderaEn(iso, { type: 'GeometryCollection', geometries: ps.map((x) => x.g) }, al, rects[iso]);
    }
    ctx.beginPath(); for (const x of pa.polys) RUTA(x.g); ctx.strokeStyle = COSTA; ctx.lineWidth = 2; ctx.stroke();
    ctx.restore();
  }
  // brillo del globo
  if (s < 2600) {
    const g = ctx.createRadialGradient(cx - s * 0.45, cy - s * 0.5, 0, cx - s * 0.2, cy - s * 0.2, s * 1.2);
    g.addColorStop(0, 'rgba(255,255,255,0.16)'); g.addColorStop(0.5, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(0,10,40,0.28)');
    ctx.beginPath(); RUTA({ type: 'Sphere' }); ctx.fillStyle = g; ctx.fill();
  }
  // rótulos de los países grandes cuando se ve medio mundo
  if (s < 1400 && o.rotulos !== false) {
    ctx.save(); ctx.globalAlpha = clamp((1400 - s) / 500) * 0.75;
    for (const r of D.rotulos) {
      if (!visible(r.pos, cam) || d3.geoDistance(r.pos, cam.c) > 1.2) continue;
      const [x, y] = PROJ(r.pos);
      texto(r.n, x, y, FUENTE(900, 19), 'rgba(70,58,35,0.85)', { al: 'center' });
    }
    ctx.restore();
  }
}
// línea de mirada de k entre los km d0 y d1
function trazo(k, d0, d1, o = {}) {
  if (d1 - d0 < 0.5) return;
  const g = { type: 'LineString', coordinates: puntos(k, d0, d1) };
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.globalAlpha *= o.alfa ?? 1;
  if (o.tenue) {
    ctx.beginPath(); RUTA(g); ctx.strokeStyle = 'rgba(255,230,120,0.55)'; ctx.lineWidth = 3; ctx.stroke();
    ctx.restore(); return;
  }
  ctx.beginPath(); RUTA(g);
  ctx.strokeStyle = 'rgba(10,20,40,0.55)'; ctx.lineWidth = 15; ctx.stroke();
  ctx.shadowColor = 'rgba(255,214,60,0.9)'; ctx.shadowBlur = 18;
  ctx.strokeStyle = '#ffd43b'; ctx.lineWidth = 8; ctx.stroke();
  ctx.shadowBlur = 0; ctx.strokeStyle = '#fffbe6'; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.restore();
}
function punta(k, d, cam, t) {
  const p = punto(k, d);
  if (!visible(p, cam)) return;
  const [x, y] = PROJ(p), [x2, y2] = PROJ(punto(k, d + 40 * 9000 / cam.s));
  const ang = Math.atan2(y2 - y, x2 - x);
  ctx.save();
  const pu = 0.5 + 0.5 * Math.sin(t * 8);
  ctx.strokeStyle = `rgba(255,255,255,${0.6 - 0.4 * pu})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, 18 + 12 * pu, 0, Math.PI * 2); ctx.stroke();
  ctx.translate(x, y); ctx.rotate(ang);
  ctx.beginPath(); ctx.moveTo(24, 0); ctx.lineTo(-10, -15); ctx.lineTo(-4, 0); ctx.lineTo(-10, 15); ctx.closePath();
  ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineWidth = 3.5; ctx.strokeStyle = COL.tinta; ctx.lineJoin = 'round'; ctx.stroke();
  ctx.restore();
}
// sombrilla en la playa + cartel con su nombre
function playa(k, cam, t, al = 1, o = {}) {
  const p = D.playas[k];
  if (!visible(p.orilla, cam) || al <= 0.01) return null;
  const [x, y] = PROJ(p.orilla);
  if (x < -60 || x > W + 60 || y < -60 || y > H + 200) return null;
  ctx.save(); ctx.globalAlpha *= al;
  ctx.fillStyle = 'rgba(5,12,28,0.35)'; ctx.beginPath(); ctx.ellipse(x + 4, y + 4, 16, 6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = COL.tinta; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - 46); ctx.stroke();
  for (let i = 0; i < 4; i++) {
    ctx.beginPath(); ctx.moveTo(x, y - 46);
    ctx.arc(x, y - 46, 30, Math.PI + (i * Math.PI) / 4, Math.PI + ((i + 1) * Math.PI) / 4); ctx.closePath();
    ctx.fillStyle = i % 2 ? '#fff' : COL.rojo; ctx.fill();
  }
  ctx.beginPath(); ctx.arc(x, y - 46, 30, Math.PI, 0); ctx.closePath(); ctx.lineWidth = 3.5; ctx.stroke();
  if (o.cartel !== false) {
    const font = FUENTE(900, o.grande ? 40 : 30);
    ctx.font = font; const w = ctx.measureText(o.txt || p.nombre.toUpperCase()).width + 110;
    const bx = clamp(x - w / 2, 20, W - w - 20), by = clamp(y - (o.sub ? 200 : 150), 20, H - 220);
    if (ctx.globalAlpha > 0.3) CAJAS.push([bx, by, w, o.grande ? 74 : 62]);
    tarjeta(bx, by, w, o.grande ? 74 : 62, { r: 31, bw: 4 });
    banderita(p.p, bx + 16, by + (o.grande ? 17 : 14), 52, o.grande ? 40 : 34);
    texto(o.txt || p.nombre.toUpperCase(), bx + 82, by + (o.grande ? 51 : 42), font, COL.tinta);
    if (o.sub) texto(o.sub, bx + w / 2, by + (o.grande ? 108 : 94), FUENTE(800, 28), '#fff', { al: 'center', borde: COL.tinta, bw: 7 });
  }
  ctx.restore();
  return [x, y];
}
// cartel de llegada
function llegada(k, cam, t, t0, o = {}) {
  const p = D.playas[k], l = p.llega;
  const u = clamp((t - t0) / 0.45);
  if (u <= 0 || !visible(l.pos, cam)) return;
  const [x, y] = PROJ(l.pos);
  if (x < 0 || x > W || y < 60 || y > H - 60) return;
  explota(x, y, t0, t, k, FCOL[l.iso], 18, 0.8);
  ctx.save(); ctx.globalAlpha *= (o.alfa ?? 1) * clamp(u * 3);
  const font = LILITA(o.chico ? 46 : 64), w0 = (ctx.font = font, ctx.measureText(l.tit).width);
  const sub = o.chico ? '' : l.sub;
  ctx.font = FUENTE(800, 26); const w1 = sub ? ctx.measureText(sub).width : 0;
  const w = Math.max(w0, w1) + (o.chico ? 120 : 160), h = o.chico ? 78 : sub ? 128 : 104;
  let bx = x - w / 2, by = y - h - 60;
  if (by < 175) by = y + 50;
  bx = clamp(bx, o.mapita ? 790 : 30, W - w - 30); by = clamp(by, 170, H - h - 150);
  const k2 = 0.6 + 0.4 * E.back(u);
  ctx.translate(bx + w / 2, by + h / 2); ctx.scale(k2, k2); ctx.translate(-(bx + w / 2), -(by + h / 2));
  ctx.strokeStyle = COL.tinta; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(clamp(x, bx + 30, bx + w - 30), by > y ? by : by + h); ctx.stroke();
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x, y, 9, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  tarjeta(bx, by, w, h, { r: 24, bw: 5, fondo: '#fff' });
  const fh = o.chico ? 40 : 60;
  banderita(l.iso, bx + 20, by + (h - fh) / 2, fh * 1.4, fh);
  texto(l.tit, bx + 40 + fh * 1.4, by + (sub ? 66 : h / 2 + (o.chico ? 16 : 22)), font, COL.tinta);
  if (sub) texto(sub, bx + 42 + fh * 1.4, by + 104, FUENTE(800, 26), COL.gris);
  ctx.restore();
}
// casi choques: anillo en el islote y la distancia
function roce(r, cam, t, t0, o = {}) {
  const u = t - t0;
  if (u < 0 || u > 2.6 || !visible(r.pos, cam)) return;
  const v = 1 - clamp((u - 2.2) / 0.4);
  const [x, y] = PROJ(r.pos), [lx, ly] = PROJ(r.linea);
  ctx.save(); ctx.globalAlpha *= v;
  const pu = E.out(clamp(u / 0.5));
  const rad = clamp(Math.sqrt(r.isla || 1) * cam.s / R * 0.9, 18, 120);
  ctx.strokeStyle = COL.rojo; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(x, y, rad + 40 * (1 - pu), 0, Math.PI * 2); ctx.stroke();
  ctx.setLineDash([8, 6]); ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(lx, ly); ctx.stroke(); ctx.setLineDash([]);
  const k = 0.5 + 0.5 * E.back(clamp(u / 0.4));
  const rad2 = Math.min(rad, 90);
  let ty = y < 330 ? y + rad2 + 70 : y - rad2 - 70;
  const pisa = (yy) => CAJAS.some(([bx, by, bw, bh]) => x + 230 > bx && x - 230 < bx + bw && yy + 90 > by && yy - 40 < by + bh);
  if (pisa(ty) && !pisa(y + rad2 + 70)) ty = y + rad2 + 70;
  ctx.translate(x, ty); ctx.scale(k, k); ctx.rotate(-0.03);
  const km = r.dist < 1 ? 'MENOS DE 1 KM' : `${fmt(r.dist)} KM`;
  if (!o.solo) pastilla(`¡CASI! A ${km}`, 0, 0, LILITA(44), COL.rojo, '#fff', { al: 'center', h: 70, pad: 50, bw: 4 });
  texto(r.nombre, 0, o.solo ? 0 : 62, FUENTE(900, o.solo ? 36 : 28), '#fff', { al: 'center', borde: COL.tinta, bw: 8 });
  ctx.restore();
}
// contador de km del viaje en curso (arriba, en el centro)
function contador(a, t, al) {
  const p = D.playas[a.k], d = a.d(t), llego = a.a === 'viaje' && t >= a.tl - 0.02;
  ctx.save(); ctx.globalAlpha *= al;
  ctx.translate(960, 86);
  const pop = llego ? 1 + 0.12 * Math.max(0, 1 - (t - a.tl) / 0.35) : 1;
  ctx.scale(pop, pop);
  tarjeta(-300, -58, 600, 116, { r: 30, bw: 5, fondo: llego ? '#d9ffe6' : '#fff' });
  bola(p.p, -236, 0, 40, t, { cara: false, sombra: false });
  texto(p.nombre.toUpperCase(), 40, -18, FUENTE(900, 24), COL.gris, { al: 'center', max: 470 });
  texto(`${fmt(d)} KM`, 40, 40, LILITA(62), llego ? '#0d8a3c' : COL.tinta, { al: 'center' });
  ctx.restore();
}
function record(t) {
  const rs = L.records.filter((r) => r.t <= t);
  if (!rs.length) return;
  const r = rs[rs.length - 1], p = D.playas[r.k];
  const u = clamp((t - r.t) / 0.5);
  const fin = A.ranking ? 1 - clamp((t - A.ranking[0].t + 0.6) / 0.4) : 1;
  if (fin <= 0) return;
  ctx.save(); ctx.globalAlpha = fin * clamp((t - rs[0].t) / 0.4);
  ctx.translate(1700, 82); const k = 1 + 0.25 * (1 - E.out(u)); ctx.scale(k, k);
  tarjeta(-190, -56, 380, 112, { r: 26, bw: 4, fondo: COL.amar });
  bola(p.p, -132, 0, 38, t, { cara: false, sombra: false });
  texto(`RÉCORD · ${D.nombres[p.p].toUpperCase()}`, -78, -16, FUENTE(900, 20), COL.tinta, { al: 'left', max: 250 });
  texto(`${fmt(r.km)} KM`, -80, 34, LILITA(50), COL.tinta, { al: 'left' });
  ctx.restore();
}

// ---------------------------------------------------------------- escena del globo en cada momento
function escena(t) {
  const cam = camara(t);
  const sh = SHOTS[cam.i], a = sh.a;
  // banderas resaltadas: el país de la playa y, al llegar, el de destino
  const ban = {};
  const parches = [];
  const lineas = [];   // [k, d0, d1, opciones]
  const despues = [];  // cosas que se pintan encima del globo
  // líneas de viajes anteriores (tenues)
  for (const v of A.viaje || []) if (v.tl < t && !(a && a === v)) lineas.push([v.k, 0, D.playas[v.k].km, { tenue: true }]);
  for (const rc of A.racha || []) if (!(a && a === rc)) for (const it of rc.items) if (it.t2 < t) lineas.push([it.k, 0, D.playas[it.k].km, { tenue: true }]);
  if (a && (a.a === 'viaje' || a.a === 'adelanto')) {
    const p = D.playas[a.k], d = a.d(t);
    ban[p.p] = 0.9;
    parches.push(a.k);
    const llego = d >= p.km - 0.5;
    if (llego) ban[p.llega.iso] = clamp((t - (cuando(a, p.km - 0.5) || a.tl)) / 0.4) * 0.95;
    lineas.push([a.k, a.a0 || 0, d, {}]);
    despues.push(() => {
      if (a.a === 'viaje') playa(a.k, cam, t, 1 - clamp((d - 150) / 500));
      for (const r of p.roces) { if (a.a === 'adelanto' && a.txt.startsWith('¿')) continue; const tr = cuando(a, r.km); if (tr) roce(r, cam, t, tr - 0.2, { solo: a.a === 'adelanto' }); }
      for (const m of a.marcas || []) if (m.antipoda) {
        const tr = cuando(a, m.km); if (!tr || t < tr) continue;
        const q = punto(a.k, m.km); if (!visible(q, cam)) continue;
        const [x, y] = PROJ(q); const u = clamp((t - tr) / 0.4);
        ctx.save(); ctx.globalAlpha = 1 - clamp((t - tr - 2.5) / 0.4);
        ctx.fillStyle = COL.rojo; ctx.beginPath(); ctx.arc(x, y, 12 * E.back(u), 0, Math.PI * 2); ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = '#fff'; ctx.stroke();
        ctx.translate(x, y - 70); ctx.scale(0.6 + 0.4 * E.back(u), 0.6 + 0.4 * E.back(u));
        pastilla('EL OTRO LADO DE LA TIERRA', 0, 0, FUENTE(900, 30), '#fff', COL.tinta, { al: 'center', h: 60 });
        ctx.restore();
      }
      if (d > (a.a0 || 0) + 0.5 && !llego) punta(a.k, d, cam, t);
      if (llego) llegada(a.k, cam, t, cuando(a, p.km - 0.5) || a.tl, { mapita: !!a.mapa });
    });
  }
  if (a && a.a === 'racha') {
    for (const it of a.items) {
      const p = D.playas[it.k];
      if (t < it.t - 0.1) continue;
      ban[p.p] = 0.85;
      const d = it.d(t);
      lineas.push([it.k, 0, d, {}]);
      parches.push(it.k);
      despues.push(() => {
        const sig = a.items[a.items.indexOf(it) + 1];
        const activa = clamp((t - it.t + 0.1) / 0.25) * (sig ? 1 - clamp((t - sig.t + 0.3) / 0.3) : 1);
        playa(it.k, cam, t, Math.max(activa, 0.0), { cartel: activa > 0.02 });
        if (activa <= 0.02) playa(it.k, cam, t, 1, { cartel: false });
        if (d < p.km - 0.5) punta(it.k, d, cam, t);
        else llegada(it.k, cam, t, it.t2, { chico: !!sig || a.items.length > 2, alfa: sig ? 1 - 0.5 * clamp((t - sig.t) / 0.4) : 1 });
      });
      if (d >= p.km - 0.5) ban[p.llega.iso] = clamp((t - it.t2) / 0.4) * 0.95;
    }
  }
  if (a && a.a === 'zona') {
    despues.push(() => a.ks.forEach((k, i) => playa(k, cam, t, clamp((t - a.t - 0.3 - i * 0.12) / 0.3), { cartel: false })));
  }
  if (a && a.a === 'foco') {
    const p = D.playas[a.k], r = p.roces[a.roce];
    lineas.push([a.k, 0, p.km, {}]);
    parches.push(a.k);
    despues.push(() => {
      roce(r, cam, Math.min(t, a.t + 2.0), a.t, { solo: true });
      const u = clamp((t - a.t) / 0.4);
      ctx.save(); ctx.translate(960, 200); ctx.scale(0.5 + 0.5 * E.back(u), 0.5 + 0.5 * E.back(u)); ctx.globalAlpha = u;
      pastilla(a.txt, 0, 0, LILITA(54), COL.amar, COL.tinta, { al: 'center', h: 86, pad: 70, bw: 5 }); ctx.restore();
    });
  }
  if (a && a.a === 'pin') {
    const p = D.playas[a.k];
    ban[p.p] = 0.9;
    if (a.k === 'boliviamar') ban.pe = 0.5;
    parches.push(a.k);
    despues.push(() => {
      const u = clamp((t - a.t) / 0.4);
      ctx.save(); ctx.globalAlpha = u; playa(a.k, cam, t, 1, { grande: true, txt: a.txt, sub: a.k === 'boliviamar' ? '(EN PERÚ)' : '' }); ctx.restore();
    });
  }
  if (a && a.a === 'pais') {
    ban[a.p] = 0.95;
    despues.push(() => {
      const u = clamp((t - a.t) / 0.4);
      const [x, y] = PROJ(d3.geoCentroid(PAIS[a.p]));
      ctx.save(); ctx.translate(x, y - 40); ctx.scale(0.5 + 0.5 * E.back(u), 0.5 + 0.5 * E.back(u)); ctx.globalAlpha = u; ctx.rotate(-0.05);
      pastilla(a.txt, 0, 0, LILITA(60), COL.rojo, '#fff', { al: 'center', h: 92, pad: 70, bw: 5 }); ctx.restore();
    });
  }
  if (a && a.a === 'ranking') for (const v of [...(A.viaje || [])]) ban[D.playas[v.k].p] = 0.0;
  fondo();
  globo(cam, t, { banderas: ban, parches });
  for (const [k, d0, d1, o] of lineas) trazo(k, d0, d1, o);
  for (const f of despues) f();
  // contador y mapa plano pequeño de los viajes
  if (a && a.a === 'viaje') {
    const al = clamp((t - a.t - 0.6) / 0.4) * (1 - clamp((t - a.tl - 2.5) / 0.5));
    if (al > 0) contador(a, t, al);
    if (a.mapa) mapita(a, t);
  }
  return cam;
}

// ---------------------------------------------------------------- mapas planos
function oceanoPlano(x0, y0, w, h) {
  const g = ctx.createLinearGradient(0, y0, 0, y0 + h);
  g.addColorStop(0, '#5ec0ff'); g.addColorStop(1, '#2a86dc');
  ctx.fillStyle = g; ctx.fillRect(x0, y0, w, h);
}
function encuadraPlano(k, rect, extra = []) {
  const p = D.playas[k];
  const pts = [...puntos(k, 0, p.km), ...(p.paralelo ? paralelo(k, p.paralelo.km) : []), ...extra];
  const b = d3.geoBounds({ type: 'MultiPoint', coordinates: pts });
  let lo0 = b[0][0], lo1 = b[1][0]; if (lo1 < lo0) lo1 += 360;
  const clon = (lo0 + lo1) / 2;
  PLANO.rotate([-clon, 0]).fitExtent(rect, { type: 'MultiPoint', coordinates: pts });
}
function planoBase(rect, fina) {
  const [[x0, y0], [x1, y1]] = rect;
  ctx.save(); ctx.beginPath(); ctx.rect(x0, y0, x1 - x0, y1 - y0); ctx.clip();
  oceanoPlano(x0, y0, x1 - x0, y1 - y0);
  ctx.beginPath(); RUTAP(GRAT); ctx.strokeStyle = 'rgba(255,255,255,0.22)'; ctx.lineWidth = 1; ctx.stroke();
  ctx.beginPath(); RUTAP(fina ? TIERRA : TIERRA110); ctx.fillStyle = TIERRA_C; ctx.fill(); ctx.strokeStyle = COSTA; ctx.lineWidth = 1.2; ctx.stroke();
  if (fina) { ctx.beginPath(); RUTAP(BORDES); ctx.strokeStyle = 'rgba(93,81,55,0.4)'; ctx.lineWidth = 0.8; ctx.stroke(); }
  ctx.restore();
}
function lineaPlana(pts, u, o = {}) {
  if (u <= 0) return null;
  const n = Math.max(2, Math.round(pts.length * u));
  const sub = pts.slice(0, n);
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath(); RUTAP({ type: 'LineString', coordinates: sub });
  if (o.discontinua) { ctx.setLineDash(o.dash || [16, 12]); ctx.strokeStyle = COL.tinta; ctx.lineWidth = (o.w || 6) + 4; ctx.stroke(); ctx.strokeStyle = '#fff'; ctx.lineWidth = o.w || 6; ctx.stroke(); }
  else { ctx.strokeStyle = 'rgba(10,20,40,0.6)'; ctx.lineWidth = (o.w || 8) + 6; ctx.stroke(); ctx.strokeStyle = '#ffd43b'; ctx.lineWidth = o.w || 8; ctx.stroke(); }
  ctx.restore();
  return PLANO(sub[sub.length - 1]);
}
function finos(pts, n = 3) { const out = []; for (let i = 0; i < pts.length - 1; i++) for (let j = 0; j < n; j++) out.push(d3.geoInterpolate(pts[i], pts[i + 1])(j / n)); out.push(pts[pts.length - 1]); return out; }
// mapa plano a pantalla completa (la regla y el gancho)
function mapaGrande(a, t) {
  const al = clamp((t - a.t) / 0.35) * (1 - clamp((t - a.th) / 0.4));
  if (al <= 0) return 0;
  const k = a.k, p = D.playas[k];
  const rect = [[260, 190], [1700, 880]];
  encuadraPlano(k, rect);
  ctx.save(); ctx.globalAlpha = al;
  planoBase([[0, 0], [W, H]], true);
  ctx.restore();
  ctx.save(); ctx.globalAlpha = al;
  // lo que «parece» enfrente: el paralelo
  const par = finos(paralelo(k, p.paralelo.km), 2);
  const fp = lineaPlana(par, E.io(clamp((t - a.t - 0.3) / 1.4)), { discontinua: true });
  if (fp && t > a.t + 1.6) {
    const u = clamp((t - a.t - 1.6) / 0.4);
    ctx.save(); ctx.translate(clamp(fp[0], 330, W - 330), fp[1] - 70); ctx.scale(0.6 + 0.4 * E.back(u), 0.6 + 0.4 * E.back(u)); ctx.globalAlpha *= u;
    const nom = D.nombres[p.paralelo.iso].toUpperCase();
    const tached = a.tc && t > a.tc + 2.3;
    pastilla(a.duda ? `¿${nom}?` : `LO QUE PARECE: ${nom}`, 0, 0, LILITA(44), tached ? '#ccc' : '#fff', COL.tinta, { al: 'center', h: 72, pad: 50, bw: 4 });
    if (tached) { ctx.strokeStyle = COL.rojo; ctx.lineWidth = 10; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-170, -24); ctx.lineTo(170, 24); ctx.stroke(); }
    ctx.restore();
  }
  // la línea recta de verdad
  if (a.tc) {
    const gc = finos(puntos(k, 0, p.km), 2);
    const fg = lineaPlana(gc, E.io(clamp((t - a.tc - 0.1) / 2.0)));
    if (fg && t > a.tc + 2.1) {
      const u = clamp((t - a.tc - 2.1) / 0.4);
      explota(fg[0], fg[1], a.tc + 2.1, t, 'mp', FCOL[p.llega.iso], 16, 0.7);
      ctx.save(); ctx.translate(clamp(fg[0], 330, W - 330), fg[1] + 76); ctx.scale(0.6 + 0.4 * E.back(u), 0.6 + 0.4 * E.back(u)); ctx.globalAlpha *= u;
      pastilla(`LÍNEA RECTA: ${D.nombres[p.llega.iso].toUpperCase()}`, 0, 0, LILITA(44), COL.amar, COL.tinta, { al: 'center', h: 72, pad: 50, bw: 4 });
      ctx.restore();
    }
  }
  const [bx, by] = PLANO(p.orilla);
  ctx.fillStyle = COL.rojo; ctx.beginPath(); ctx.arc(bx, by, 13, 0, Math.PI * 2); ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = '#fff'; ctx.stroke();
  texto(p.nombre.toUpperCase(), bx - 20, by - 26, FUENTE(900, 30), '#fff', { al: 'right', borde: COL.tinta, bw: 8 });
  ctx.translate(960, 82);
  pastilla('MAPA PLANO', 0, 0, LILITA(52), '#fff', COL.tinta, { al: 'center', h: 82, pad: 70, bw: 5 });
  ctx.restore();
  return al;
}
// mapita en la esquina: lo que dice el mapa (paralelo) contra la línea recta de verdad
function mapita(a, t) {
  const al = clamp((t - a.tm) / 0.4) * (1 - clamp((t - a.tl - 3) / 0.5));
  if (al <= 0) return;
  const k = a.k, p = D.playas[k];
  const x0 = 40, y0 = 170, w = 720, h = 420;
  const rect = [[x0 + 60, y0 + 100], [x0 + w - 60, y0 + h - 50]];
  ctx.save(); ctx.globalAlpha = al;
  tarjeta(x0, y0, w, h, { r: 22, bw: 5 });
  encuadraPlano(k, rect);
  ctx.save(); rr(x0 + 8, y0 + 50, w - 16, h - 58, 14); ctx.clip();
  planoBase([[x0 + 8, y0 + 50], [x0 + w - 8, y0 + h - 8]], false);
  ctx.restore();
  ctx.save(); rr(x0 + 8, y0 + 50, w - 16, h - 58, 14); ctx.clip();
  const par = finos(paralelo(k, p.paralelo.km), 2);
  const fp = lineaPlana(par, E.io(clamp((t - a.tm) / 0.9)), { discontinua: true, w: 4, dash: [10, 8] });
  const gc = finos(puntos(k, 0, p.km), 2);
  const fg = lineaPlana(gc, clamp(a.d(t) / p.km), { w: 5 });
  ctx.restore();
  if (fp && t > a.tm + 0.9) {
    const malo = t > a.tl;
    pastilla(`MAPA: ${a.mapa}`, clamp(fp[0], x0 + 150, x0 + w - 170), fp[1] - 34, FUENTE(900, 20), malo ? '#ddd' : '#fff', COL.tinta, { al: 'center', h: 38, pad: 26, bw: 3 });
    if (malo) texto('✗', clamp(fp[0], x0 + 150, x0 + w - 170) + 124, fp[1] - 18, LILITA(46), COL.rojo, { al: 'center', borde: '#fff', bw: 6 });
  }
  if (fg && t > a.tl) texto('✓', fg[0] + 22, fg[1] + 14, LILITA(52), '#0d8a3c', { al: 'center', borde: '#fff', bw: 7 });
  const [bx, by] = PLANO(p.orilla);
  ctx.fillStyle = COL.rojo; ctx.beginPath(); ctx.arc(bx, by, 8, 0, Math.PI * 2); ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = '#fff'; ctx.stroke();
  texto('EN UN MAPA PLANO', x0 + w / 2, y0 + 38, FUENTE(900, 26), COL.tinta, { al: 'center' });
  ctx.restore();
}

// ---------------------------------------------------------------- la playa del principio
const finPlaya = () => A.mapa[0].t + 0.35;           // hasta que el mapa plano la tapa del todo
function playaInicial(t) {
  const a = A.titulo && A.titulo[0];
  if (!a || t > finPlaya()) return;
  const HZ = 560;                                   // altura del horizonte
  const v = 1;
  const z = 1 + 0.10 * clamp(t / a.th) + 5 * E.io(clamp((t - a.th + 0.35) / 0.95)) ** 2;   // al final, la cámara se lanza al horizonte
  ctx.save(); ctx.globalAlpha = v;
  ctx.translate(960, HZ); ctx.scale(z, z); ctx.translate(-960, -HZ);
  let g = ctx.createLinearGradient(0, 0, 0, HZ); g.addColorStop(0, '#2f9be8'); g.addColorStop(0.7, '#9fdcff'); g.addColorStop(1, '#fff1c2');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, HZ + 2);
  // sol y nubes
  const sol = ctx.createRadialGradient(1500, 330, 20, 1500, 330, 330); sol.addColorStop(0, 'rgba(255,244,190,0.95)'); sol.addColorStop(1, 'rgba(255,244,190,0)');
  ctx.fillStyle = sol; ctx.fillRect(1100, 0, 820, HZ); ctx.fillStyle = '#ffe27a'; ctx.beginPath(); ctx.arc(1500, 330, 74, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  for (const [nx, ny, ne] of [[240, 420, 1], [1010, 470, 0.7], [1760, 455, 0.9]]) {
    const x = nx + t * 9 * ne;
    for (const [dx, dy, r] of [[0, 0, 40], [44, -20, 48], [94, -4, 40], [134, 6, 28], [-36, 8, 26]]) { ctx.beginPath(); ctx.arc(x + dx * ne, ny + dy * ne, r * ne, 0, Math.PI * 2); ctx.fill(); }
    ctx.fillRect(x - 40 * ne, ny + 8 * ne, 180 * ne, 26 * ne);
  }
  // el interrogante asoma por el horizonte justo con la pregunta
  const u = a.t2 ? clamp((t - a.t2 + 0.9) / 0.7) : 0;
  if (u > 0) {
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, HZ); ctx.clip();
    const yy = HZ + 170 - 250 * E.back(u) + Math.sin(t * 3) * 5;
    ctx.beginPath(); ctx.arc(960, yy, 128, 0, Math.PI * 2); ctx.fillStyle = COL.rojo; ctx.fill(); ctx.lineWidth = 9; ctx.strokeStyle = COL.tinta; ctx.stroke();
    texto('?', 960, yy + 66, LILITA(200), '#fff', { al: 'center' });
    ctx.restore();
  }
  // mar
  g = ctx.createLinearGradient(0, HZ, 0, 860); g.addColorStop(0, '#1f6fc4'); g.addColorStop(1, '#45c3e6');
  ctx.fillStyle = g; ctx.fillRect(0, HZ, W, 340);
  ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineCap = 'round';
  for (let i = 0; i < 46; i++) {
    const f = (i % 9) / 9, y = HZ + 12 + 230 * f ** 1.6, l = 18 + 90 * f, x = ((hash('ola' + i * 7919) * 2300 + t * (14 + 60 * f) * (i % 2 ? 1 : -1)) % 2200 + 2200) % 2200 - 140;
    ctx.lineWidth = 2 + 4 * f; ctx.globalAlpha = v * (0.35 + 0.3 * Math.sin(t * 2 + i)); ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + l / 2, y - 5 - 6 * f, x + l, y); ctx.stroke();
  }
  ctx.globalAlpha = v;
  // orilla y arena
  const orilla = (dy) => { ctx.beginPath(); ctx.moveTo(-20, H + 20); for (let x = -20; x <= W + 40; x += 40) ctx.lineTo(x, 822 + dy + 14 * Math.sin(x / 210 + t * 0.9) + 12 * Math.sin(t * 1.5) + 34 * ((x - 960) / 960) ** 2); ctx.lineTo(W + 40, H + 20); ctx.closePath(); };
  orilla(-16); ctx.fillStyle = 'rgba(255,255,255,0.92)'; ctx.fill();
  orilla(8); ctx.fillStyle = '#d9bd7c'; ctx.fill();
  orilla(34); g = ctx.createLinearGradient(0, 840, 0, H); g.addColorStop(0, '#f6e2a8'); g.addColorStop(1, '#e8c981'); ctx.fillStyle = g; ctx.fill();
  // sombrilla y amigos sentados de espaldas, mirando al mar
  ctx.save(); ctx.translate(430, 985); ctx.rotate(-0.10); ctx.strokeStyle = COL.tinta; ctx.lineWidth = 13; ctx.beginPath(); ctx.moveTo(0, 60); ctx.lineTo(0, -290); ctx.stroke();
  for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(0, -280); ctx.arc(0, -205, 215, Math.PI + (i * Math.PI) / 6, Math.PI + ((i + 1) * Math.PI) / 6); ctx.closePath(); ctx.fillStyle = i % 2 ? '#fff' : COL.rojo; ctx.fill(); ctx.lineWidth = 6; ctx.stroke(); }
  ctx.restore();
  ['mx', 'cl', 'ar'].forEach((p, i) => bola(p, 720 + i * 240, 872 + 6 * Math.sin(t * 2.4 + i * 1.7), 84, t, { cara: false }));
  ctx.restore();
}

// ---------------------------------------------------------------- tarjetas encima
function oscurece(t) {
  let o = 0;
  const tramo = (lista, k) => { for (const a of lista || []) { const v = clamp((t - a.t) / 0.35) * (1 - clamp((t - a.th) / 0.35)); o = Math.max(o, v * k); } };
  tramo(A.banderas, 0.55); tramo(A.comenta, 0.5); tramo(A.gancho, 0.55); tramo(A.ranking, 0.6); tramo(A.regla, 0.55);
  if (A.final) o = Math.max(o, clamp((t - A.final[0].t) / 0.4) * 0.5);
  return o;
}
function titulo(t) {
  for (const a of A.titulo || []) {
    if (t < a.t || t > a.th + 0.4) continue;
    const u = clamp((t - a.t) / 0.5), v = 1 - clamp((t - a.th) / 0.4);
    ctx.save(); ctx.globalAlpha = v;
    ctx.translate(960, 150); const k = 0.6 + 0.4 * E.back(u); ctx.scale(k, k); ctx.rotate(-0.02);
    texto('¿QUÉ HAY ENFRENTE', 0, 0, LILITA(118), '#fff', { al: 'center', max: 1800, borde: COL.tinta, bw: 20, sombra: 10 });
    texto('DE TU PLAYA?', 0, 124, LILITA(118), '#fff', { al: 'center', max: 1800, borde: COL.tinta, bw: 20, sombra: 10 });
    if (a.t2 && t > a.t2) {
      const w = clamp((t - a.t2) / 0.3);
      ctx.save(); ctx.translate(0, 610); const kk = 2.2 - 1.2 * E.out(w); ctx.scale(kk, kk); ctx.globalAlpha *= clamp(w * 3);
      const g = ctx.createLinearGradient(0, -60, 0, 30); g.addColorStop(0, '#fff06a'); g.addColorStop(1, '#ffb01f');
      texto('NO ES LO QUE CREES', 0, 0, LILITA(110), g, { al: 'center', borde: COL.tinta, bw: 16 });
      ctx.restore();
    }
    ctx.restore();
  }
}
const HISP = ['mx', 'gt', 'sv', 'hn', 'ni', 'cr', 'pa', 'cu', 'do', 've', 'co', 'ec', 'pe', 'bo', 'py', 'cl', 'ar', 'uy', 'es', 'gq', 'pr'];
function banderas(t) {
  for (const a of A.banderas || []) {
    if (t < a.t || t > a.th + 0.4) continue;
    const v = 1 - clamp((t - a.th) / 0.35);
    ctx.save(); ctx.globalAlpha = v;
    texto('20 PAÍSES + PUERTO RICO', 960, 190, LILITA(84), '#fff', { al: 'center', borde: COL.tinta, bw: 16, sombra: 6 });
    HISP.forEach((p, i) => {
      const col = i % 7, fila = Math.floor(i / 7);
      const x = 960 + (col - 3) * 230, y = 380 + fila * 220;
      const w = clamp((t - a.t - 0.2 - i * 0.07) / 0.3);
      if (w <= 0) return;
      bola(p, x, y + Math.sin(t * 3 + i) * 5, 66 * E.back(w), t, { est: { tipo: p === 'pr' ? 'sorpresa' : 'feliz', sem: hash(p) } });
      texto(D.nombres[p].toUpperCase(), x, y + 104, FUENTE(900, 22), '#fff', { al: 'center', max: 215, borde: COL.tinta, bw: 7 });
    });
    ctx.restore();
  }
}
function comenta(t) {
  for (const a of A.comenta || []) {
    if (t < a.t || t > a.th + 0.4) continue;
    const v = 1 - clamp((t - a.th) / 0.35), u = clamp((t - a.t) / 0.45);
    tarjetaComenta(t, u, v, '¿QUÉ HAY ENFRENTE?', 'ESCRÍBELO EN LOS COMENTARIOS', a.t);
  }
}
function tarjetaComenta(t, u, v, l1, l2, t0, y = 470) {
  ctx.save(); ctx.globalAlpha = v; ctx.translate(960, y); const k = 0.6 + 0.4 * E.back(u); ctx.scale(k, k); ctx.rotate(-0.02);
  tarjeta(-580, -170, 1160, 340, { fondo: COL.amar, bw: 6 });
  ctx.save(); ctx.translate(-430, -10);
  rr(-90, -70, 180, 130, 26); ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = COL.tinta; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-40, 58); ctx.lineTo(-60, 100); ctx.lineTo(0, 58); ctx.fillStyle = '#fff'; ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#fff'; ctx.fillRect(-38, 52, 36, 10);
  for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(-40 + i * 40, -5, 12, 0, Math.PI * 2); ctx.fillStyle = COL.tinta; ctx.fill(); }
  ctx.restore();
  texto(l1, 90, -30, LILITA(84), COL.tinta, { al: 'center', max: 780 });
  texto(l2, 90, 60, FUENTE(900, 40), COL.tinta, { al: 'center', max: 780 });
  ctx.restore();
  ['mx', 'ar', 'es', 'co', 'cl', 'pe', 'cu', 'ec', 've', 'uy'].forEach((p, i) => {
    const w = clamp((t - t0 - 0.3 - i * 0.06) / 0.3);
    if (w <= 0) return;
    const ang = -Math.PI / 2 + (i / 10) * Math.PI * 2;
    bola(p, 960 + Math.cos(ang) * 700, y + Math.sin(ang) * 330 + Math.sin(t * 3 + i) * 8, 46 * E.back(w) * v, t, { est: { tipo: 'sorpresa', sem: hash(p) } });
  });
}
function regla(t) {
  for (const a of A.regla || []) {
    if (t < a.t || t > a.th + 0.4) continue;
    const v = 1 - clamp((t - a.th) / 0.35), u = clamp((t - a.t) / 0.45);
    ctx.save(); ctx.globalAlpha = v;
    ctx.translate(960, 560); const k = 0.6 + 0.4 * E.back(u); ctx.scale(k, k);
    tarjeta(-640, -330, 1280, 660, { r: 30, bw: 6 });
    // la escena: arena a la izquierda, mar a la derecha, la orilla en diagonal
    ctx.save(); rr(-620, -310, 1240, 620, 20); ctx.clip();
    const g = ctx.createLinearGradient(0, -300, 0, 300); g.addColorStop(0, '#5ec0ff'); g.addColorStop(1, '#2a86dc');
    ctx.fillStyle = g; ctx.fillRect(-620, -310, 1240, 620);
    ctx.beginPath(); ctx.moveTo(-620, -310); ctx.lineTo(-200, -310);
    for (let i = 0; i <= 20; i++) { const yy = -310 + (620 * i) / 20; ctx.lineTo(-200 - 160 * (i / 20) + Math.sin(i * 1.3 + t * 2) * 8, yy); }
    ctx.lineTo(-620, 310); ctx.closePath(); ctx.fillStyle = '#f3dfa6'; ctx.fill();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 8; ctx.stroke();
    for (let i = 0; i < 6; i++) { ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 4; ctx.beginPath(); const yy = -260 + i * 100, xx = 40 + (i % 2) * 180 + ((t * 30) % 60); ctx.moveTo(xx, yy); ctx.quadraticCurveTo(xx + 30, yy - 14, xx + 60, yy); ctx.stroke(); }
    ctx.restore();
    // persona en la orilla
    const px = -300, py = 10;
    ctx.fillStyle = COL.rojo; ctx.strokeStyle = COL.tinta; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.ellipse(px, py + 20, 34, 22, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffcf9e'; ctx.beginPath(); ctx.arc(px, py - 22, 26, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    // flecha perpendicular a la orilla (la orilla baja hacia la izquierda: su normal mira al mar)
    const ang = Math.atan2(160, 620);
    const L1 = 120 + 760 * E.io(clamp((t - a.t - 0.4) / 0.8));
    ctx.save(); ctx.translate(px + 40, py - 10); ctx.rotate(ang);
    ctx.setLineDash([22, 14]); ctx.strokeStyle = COL.tinta; ctx.lineWidth = 16; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(L1, 0); ctx.stroke();
    ctx.strokeStyle = COL.amar; ctx.lineWidth = 9; ctx.stroke(); ctx.setLineDash([]);
    ctx.beginPath(); ctx.moveTo(L1 + 34, 0); ctx.lineTo(L1 - 6, -26); ctx.lineTo(L1 - 6, 26); ctx.closePath(); ctx.fillStyle = COL.amar; ctx.fill(); ctx.lineWidth = 5; ctx.stroke();
    ctx.restore();
    // ángulo recto con la orilla
    ctx.save(); ctx.translate(px + 40, py - 10); ctx.rotate(ang); ctx.strokeStyle = '#fff'; ctx.lineWidth = 5; ctx.strokeRect(0, -34, 34, 34); ctx.restore();
    texto('DE FRENTE AL MAR', 260, -150, LILITA(62), '#fff', { al: 'center', borde: COL.tinta, bw: 12 });
    if (a.t2 && t > a.t2) {
      const w = clamp((t - a.t2) / 0.35);
      ctx.save(); ctx.translate(250, -50); ctx.scale(0.6 + 0.4 * E.back(w), 0.6 + 0.4 * E.back(w)); ctx.globalAlpha *= w;
      pastilla('EN LÍNEA RECTA, SIN GIRAR', 0, 0, LILITA(48), COL.amar, COL.tinta, { al: 'center', h: 80, pad: 60, bw: 5 });
      ctx.restore();
    }
    ctx.restore();
    ctx.save(); ctx.globalAlpha = v; ctx.translate(960, 150); const k2 = 0.5 + 0.5 * E.back(u); ctx.scale(k2, k2);
    pastilla('LA REGLA', 0, 0, LILITA(56), COL.amar, COL.tinta, { al: 'center', h: 86, pad: 80, bw: 5 });
    ctx.restore();
  }
}
function adelantoTxt(t) {
  for (const a of A.adelanto || []) {
    if (t < a.t || t > a.th + 0.3) continue;
    const v = 1 - clamp((t - a.th) / 0.3), u = clamp((t - a.t - 0.2) / 0.4);
    ctx.save(); ctx.globalAlpha = v; ctx.translate(960, 200); ctx.rotate(-0.03); const k = 0.5 + 0.5 * E.back(u); ctx.scale(k, k);
    pastilla(a.txt, 0, 0, LILITA(66), a.txt.startsWith('¿') ? COL.rojo : COL.amar, a.txt.startsWith('¿') ? '#fff' : COL.tinta, { al: 'center', h: 100, pad: 80, bw: 6 });
    ctx.restore();
  }
}
function like(t) {
  for (const a of A.like || []) {
    if (t < a.t || t > a.th + 0.5) continue;
    const v = 1 - clamp((t - a.th) / 0.4), u = clamp((t - a.t) / 0.4);
    const hecho = t > a.t + 0.75;
    ctx.save(); ctx.globalAlpha = v; ctx.translate(960, 300); const k = (0.6 + 0.4 * E.back(u)) * (hecho ? 1 + 0.06 * Math.sin((t - a.t) * 8) : 1); ctx.scale(k, k);
    rr(-330, -66, 660, 132, 66); ctx.fillStyle = hecho ? COL.azul : '#fff'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = COL.tinta; ctx.stroke();
    ctx.save(); ctx.translate(-240, 6); ctx.scale(1.5, 1.5); ctx.beginPath();
    ctx.moveTo(-22, -4); ctx.lineTo(-10, -4); ctx.lineTo(-2, -26); ctx.quadraticCurveTo(10, -30, 8, -14); ctx.lineTo(6, -6); ctx.lineTo(22, -6); ctx.quadraticCurveTo(30, -4, 26, 6); ctx.lineTo(20, 22); ctx.quadraticCurveTo(18, 26, 12, 26); ctx.lineTo(-10, 26); ctx.lineTo(-10, -4); ctx.moveTo(-22, -4); ctx.lineTo(-22, 26); ctx.lineTo(-10, 26);
    ctx.fillStyle = hecho ? '#fff' : COL.tinta; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = COL.tinta; ctx.stroke(); ctx.restore();
    texto('DALE LIKE', 40, -4, LILITA(64), hecho ? '#fff' : COL.tinta, { al: 'center' });
    texto('SI TE SORPRENDIÓ', 40, 40, FUENTE(900, 26), hecho ? '#fff' : COL.gris, { al: 'center' });
    ctx.restore();
    const cu = clamp((t - a.t - 0.1) / 0.6);
    if (t < a.th) {
      const x = lerp(1500, 750, E.out(cu)), y = lerp(620, 320, E.out(cu));
      ctx.save(); ctx.globalAlpha = v; ctx.translate(x, y); const ck = t > a.t + 0.7 && t < a.t + 0.85 ? 0.85 : 1; ctx.scale(ck * 1.7, ck * 1.7);
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 34); ctx.lineTo(9, 26); ctx.lineTo(16, 40); ctx.lineTo(22, 37); ctx.lineTo(15, 24); ctx.lineTo(27, 24); ctx.closePath();
      ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = '#111'; ctx.stroke(); ctx.restore();
    }
  }
}
function gancho(t) {
  for (const a of A.gancho || []) {
    if (t < a.t || t > a.th + 0.4) continue;
    const v = 1 - clamp((t - a.th) / 0.35), u = clamp((t - a.t) / 0.45);
    ctx.save(); ctx.globalAlpha = v;
    const sh = (t * 120) % 80;
    for (const y0 of [0, H - 34]) {
      ctx.save(); ctx.beginPath(); ctx.rect(0, y0, W, 34); ctx.clip();
      ctx.fillStyle = COL.amar; ctx.fillRect(0, y0, W, 34);
      ctx.fillStyle = COL.tinta; for (let x = -80 + sh; x < W + 80; x += 80) { ctx.beginPath(); ctx.moveTo(x, y0 + 34); ctx.lineTo(x + 40, y0); ctx.lineTo(x + 70, y0); ctx.lineTo(x + 30, y0 + 34); ctx.fill(); }
      ctx.restore();
    }
    ctx.translate(960, 480); const k = (0.55 + 0.45 * E.back(u)) * (1 + 0.02 * Math.sin((t - a.t) * 7)); ctx.scale(k, k); ctx.rotate(-0.025);
    tarjeta(-640, -190, 1280, 380, { fondo: COL.amar, bw: 7 });
    ctx.save(); ctx.translate(-450, 0); ctx.beginPath(); ctx.moveTo(0, -120); ctx.lineTo(125, 100); ctx.lineTo(-125, 100); ctx.closePath();
    ctx.fillStyle = COL.rojo; ctx.fill(); ctx.lineJoin = 'round'; ctx.lineWidth = 8; ctx.strokeStyle = COL.tinta; ctx.stroke();
    texto('!', 0, 80, LILITA(150), '#fff', { al: 'center' }); ctx.restore();
    texto(a.txt || '', 160, -20, LILITA(96), COL.tinta, { al: 'center', max: 780 });
    texto(a.sub || '', 160, 70, FUENTE(900, 40), COL.tinta, { al: 'center', max: 780 });
    ctx.restore();
  }
}
function ranking(t) {
  for (const a of A.ranking || []) {
    if (t < a.t - 0.3) continue;
    const fin = A.final ? 1 - clamp((t - A.final[0].t + 0.2) / 0.4) : 1;
    if (fin <= 0) continue;
    const u = clamp((t - a.t + 0.3) / 0.45);
    ctx.save(); ctx.globalAlpha = fin;
    ctx.translate(960, 540); const k = 0.6 + 0.4 * E.back(u); ctx.scale(k, k);
    tarjeta(-760, -400, 1520, 800, { r: 34, bw: 6 });
    texto('LAS PLAYAS QUE MIRAN MÁS LEJOS', 0, -318, LILITA(70), COL.tinta, { al: 'center', max: 1400 });
    const max = D.playas[a.ks[0]].km;
    a.ks.forEach((kk, i) => {
      const w = clamp((t - a.ts[i]) / 0.35);
      if (w <= 0) return;
      const p = D.playas[kk], y = -205 + i * 128;
      ctx.save(); ctx.globalAlpha *= clamp(w * 2); ctx.translate((1 - E.out(w)) * 300, 0);
      texto(`${i + 1}`, -700, y + 26, LILITA(70), i === 0 ? '#e6a700' : COL.gris, { al: 'center' });
      bola(p.p, -610, y, 46, t, { est: { tipo: i === 0 ? 'feliz' : 'sorpresa', sem: hash(kk) } });
      texto(p.nombre.split(' (')[0].toUpperCase(), -545, y - 8, FUENTE(900, 34), COL.tinta, { max: 360 });
      texto(D.nombres[p.p], -545, y + 30, FUENTE(800, 24), COL.gris, { max: 360 });
      const bw = 600 * (p.km / max) * E.out(w);
      rr(-160, y - 30, Math.max(bw, 40), 60, 30); ctx.fillStyle = i === 0 ? COL.amar : '#9fd3ff'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = COL.tinta; ctx.stroke();
      texto(`${fmt(p.km * E.out(w))} KM`, -160 + Math.max(bw, 40) - 20, y + 14, FUENTE(900, 32), COL.tinta, { al: 'right' });
      banderita(p.llega.iso, 462, y - 25, 70, 50);
      texto(p.llega.tit, 546, y + 11, FUENTE(900, 28), COL.tinta, { max: 190 });
      ctx.restore();
    });
    ctx.restore();
  }
}
function finalCard(t) {
  const a = A.final && A.final[0];
  if (!a || t < a.t) return;
  const u = clamp((t - a.t) / 0.5);
  tarjetaComenta(t, u, 1, '¿Y DESDE TU PLAYA?', 'DIME DESDE DÓNDE MIRAS AL MAR', a.t, 430);
  const s = A.suscribe && A.suscribe[0];
  if (s && t > s.t - 0.4) {
    const w = clamp((t - s.t + 0.4) / 0.4);
    const pulse = t > s.t + 0.5 ? 1 + 0.05 * Math.sin((t - s.t) * 6) : 1;
    const hecho = t > s.t + 0.5;
    ctx.save(); ctx.translate(960, 830); ctx.scale(pulse * (0.6 + 0.4 * E.back(w)), pulse * (0.6 + 0.4 * E.back(w))); ctx.globalAlpha = w;
    rr(-260, -60, 520, 120, 60); ctx.fillStyle = hecho ? '#8a94a6' : '#e62117'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = COL.tinta; ctx.stroke();
    texto(hecho ? 'SUSCRITO ✓' : 'SUSCRÍBETE', 0, 20, FUENTE(900, 54), '#fff', { al: 'center' });
    ctx.restore();
    const cu = clamp((t - s.t + 0.4) / 0.8);
    const cx = lerp(960 + 420, 960 + 120, E.out(cu)), cy = lerp(1000, 860, E.out(cu));
    ctx.save(); ctx.translate(cx, cy); const ck = t > s.t + 0.45 && t < s.t + 0.65 ? 0.85 : 1; ctx.scale(ck * 1.6, ck * 1.6);
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 34); ctx.lineTo(9, 26); ctx.lineTo(16, 40); ctx.lineTo(22, 37); ctx.lineTo(15, 24); ctx.lineTo(27, 24); ctx.closePath();
    ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = '#111'; ctx.stroke();
    ctx.restore();
  }
}

// ---------------------------------------------------------------- bocadillos y subtítulos
const TIPO = { cu: 'triste', pr: 'sorpresa', ve: 'feliz', do: 'sorpresa', mx: 'sorpresa', sv: 'triste', ni: 'feliz', cr: 'feliz', ec: 'sorpresa', pe: 'feliz', bo: 'feliz', py: 'feliz', ar: 'sorpresa', uy: 'nervioso', cl: 'feliz', es: 'feliz' };
function cameo(q, t, b) {
  const u = clamp((t - b.t0 + 0.2) / 0.3), v = 1 - clamp((t - b.t1 - 0.1) / 0.3);
  const x = 1700, y = 770 + (1 - E.back(u)) * 400 + (1 - v) * 400;
  const h = hablando(q, t);
  bola(q, x, y, 86, t, { est: { tipo: TIPO[q] || 'feliz', boca: h ? h.boca : null, sem: hash(q), mira: [-0.6, -0.2], sudor: q === 'uy' } });
  return { x, y: y - 10, s: 32 };
}
function bocadillos(t) {
  for (const b of L.bocadillos) {
    if (t < b.t0 - 0.2 || t > b.t1 + 0.4) continue;
    const pos = POS[b.q] || cameo(b.q, t, b);
    const u = clamp((t - b.t0 + 0.1) / 0.2), v = 1 - clamp((t - b.t1 - 0.15) / 0.2);
    const font = FUENTE(800, 34);
    const lineas = envuelve(b.texto, 470, font);
    ctx.font = font;
    const w = Math.max(...lineas.map((l) => ctx.measureText(l).width)) + 48, h = lineas.length * 44 + 30;
    let bx = pos.x - w / 2, by = pos.y - pos.s * 1.6 - h - 34;
    bx = clamp(bx, 20, W - 20 - w); by = clamp(by, 200, H - h - 150);
    const ax = clamp(pos.x, bx + 30, bx + w - 30);
    ctx.save();
    ctx.globalAlpha = Math.min(u, v);
    const k = 0.7 + 0.3 * E.back(u);
    ctx.translate(ax, by + h); ctx.scale(k, k); ctx.translate(-ax, -(by + h));
    ctx.shadowColor = 'rgba(5,12,28,0.35)'; ctx.shadowBlur = 16; ctx.shadowOffsetY = 6;
    const tip = Math.max(by + h + 24, Math.min(pos.y - pos.s * 0.9, by + h + 70));
    ctx.beginPath(); ctx.roundRect(bx, by, w, h, 22);
    ctx.moveTo(ax - 18, by + h - 2); ctx.lineTo(pos.x, tip); ctx.lineTo(ax + 18, by + h - 2);
    ctx.fillStyle = '#fff'; ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.lineWidth = 4; ctx.strokeStyle = COL.tinta;
    ctx.beginPath(); ctx.roundRect(bx, by, w, h, 22); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(ax - 18, by + h); ctx.lineTo(pos.x, tip); ctx.lineTo(ax + 18, by + h); ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.fillRect(ax - 16, by + h - 6, 32, 8);
    lineas.forEach((l, i) => texto(l, bx + w / 2, by + 52 + i * 44, font, COL.tinta, { al: 'center' }));
    ctx.restore();
  }
}
function subtitulos(t) {
  const s = L.subs.find((x) => t >= x.t0 - 0.05 && t <= x.t1);
  if (!s) return;
  const font = FUENTE(800, 42);
  ctx.font = font;
  const linea = s.words.map((w) => w.w).join(' ');
  const w = Math.min(1220, ctx.measureText(linea).width + 60);
  const x = 960 - w / 2, y = 966;
  ctx.save();
  rr(x, y, w, 72, 18); ctx.fillStyle = 'rgba(12,18,30,0.86)'; ctx.fill();
  let cx = 960 - (w - 60) / 2;
  const esc = Math.min(1, (1220 - 60) / ctx.measureText(linea).width);
  ctx.translate(cx, 0); ctx.scale(esc, 1); ctx.translate(-cx, 0);
  for (const wd of s.words) {
    ctx.font = font;
    const ww = ctx.measureText(wd.w + ' ').width;
    const activo = t >= wd.t0 && t < wd.t1 + 0.05;
    texto(wd.w, cx, y + 50, font, activo ? COL.amar : '#fff');
    cx += ww;
  }
  ctx.restore();
}

// ---------------------------------------------------------------- fotograma
function DIBUJA(t) {
  for (const k in POS) delete POS[k];
  CAJAS.length = 0;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = 1;
  // mapa plano a pantalla completa (si lo tapa todo, no hace falta el globo)
  const m = (A.mapa || []).find((a) => t >= a.t && t <= a.th + 0.4);
  const mal = m ? clamp((t - m.t) / 0.35) * (1 - clamp((t - m.th) / 0.4)) : 0;
  const enPlaya = t < finPlaya();
  if (mal < 1 && !enPlaya) escena(t);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  playaInicial(t);
  if (m) mapaGrande(m, t);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const o = oscurece(t);
  if (o > 0) { ctx.fillStyle = `rgba(6,12,26,${o})`; ctx.fillRect(0, 0, W, H); }
  titulo(t);
  adelantoTxt(t);
  banderas(t);
  comenta(t);
  regla(t);
  like(t);
  gancho(t);
  ranking(t);
  finalCard(t);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  record(t);
  bocadillos(t);
  subtitulos(t);
  const fin = clamp((t - (L.total - 0.8)) / 0.8), ini = 1 - clamp(t / 0.4);
  if (fin > 0 || ini > 0) { ctx.fillStyle = `rgba(0,0,0,${Math.max(fin, ini)})`; ctx.fillRect(0, 0, W, H); }
}

// ---------------------------------------------------------------- miniaturas (1920x1080)
function flechaGorda(pts, col, o = {}) {
  const g = { type: 'LineString', coordinates: pts };
  const [ax, ay] = PROJ(pts[pts.length - 2]), [bx, by] = PROJ(pts[pts.length - 1]), ang = Math.atan2(by - ay, bx - ax);
  const cabeza = () => { ctx.save(); ctx.translate(bx, by); ctx.rotate(ang); ctx.beginPath(); ctx.moveTo(74, 0); ctx.lineTo(-24, -58); ctx.lineTo(-24, 58); ctx.closePath(); ctx.restore(); };
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  if (o.dash) ctx.setLineDash(o.dash);
  ctx.beginPath(); RUTA(g); ctx.strokeStyle = COL.tinta; ctx.lineWidth = 46; ctx.stroke();
  ctx.setLineDash([]); cabeza(); ctx.lineWidth = 22; ctx.stroke(); if (o.dash) ctx.setLineDash(o.dash);
  ctx.beginPath(); RUTA(g); ctx.strokeStyle = col; ctx.lineWidth = 26; ctx.stroke();
  ctx.setLineDash([]); cabeza(); ctx.fillStyle = col; ctx.fill();
  ctx.restore();
}
function titularMini(lineas, x, y) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(-0.035);
  lineas.forEach(([txt, px, col, dy]) => texto(txt, 0, dy, LILITA(px), col, { al: 'left', borde: '#0b1220', bw: px * 0.2, sombra: 12 }));
  ctx.restore();
}
function miniatura(v) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const t = 3, k = v === 'b' ? 'acapulco' : 'vina', p = D.playas[k];
  fondo();
  if (v === 'b') {
    // México mira… ¿a dónde?
    globo({ c: punto(k, 5600), s: 610, T: [1330, 520] }, t, { banderas: { mx: 1 }, rotulos: false });
    flechaGorda(puntos(k, 250, 8300), COL.amar);
    const [ox, oy] = PROJ(p.orilla), [qx, qy] = PROJ(punto(k, 10900));
    bola('mx', ox + 30, oy + 20, 150, t, { est: { tipo: 'sorpresa', sem: 0.2, mira: [-0.8, 0.6] } });
    ctx.beginPath(); ctx.arc(qx, qy, 128, 0, Math.PI * 2); ctx.fillStyle = COL.rojo; ctx.fill(); ctx.lineWidth = 14; ctx.strokeStyle = '#fff'; ctx.stroke();
    texto('?', qx, qy + 78, LILITA(230), '#fff', { al: 'center' });
    titularMini([['¿QUÉ HAY', 180, '#fff', 0], ['ENFRENTE?', 180, COL.amar, 185]], 60, 250);
    return;
  }
  // Chile: el mapa dice Australia, la línea recta dice Japón
  const cam = { c: [-150, -2], s: 640, T: [1240, 560] };
  globo(cam, t, { banderas: { cl: 1, jp: 1, au: 1 }, rotulos: false });
  const par = paralelo(k, p.paralelo.km);
  flechaGorda(par.slice(2, Math.floor(par.length * 0.80)), '#ffffff', { dash: [54, 58] });
  flechaGorda(puntos(k, 700, p.km * 0.86), COL.amar);
  const [ox, oy] = PROJ(p.orilla), [jx, jy] = PROJ(p.llega.pos), [ax, ay] = PROJ([148, -33]);
  bola('cl', ox - 10, oy + 10, 140, t, { est: { tipo: 'sorpresa', sem: 0.2, mira: [-0.9, -0.5] } });
  bola('jp', jx + 10, jy + 10, 118, t, { est: { tipo: 'feliz', sem: 0.6, mira: [0.9, 0.5] } });
  bola('au', ax + 10, ay, 112, t, { est: { tipo: 'triste', sem: 0.4, mira: [0.8, 0] } });
  ctx.save(); ctx.translate(ax + 10, ay); ctx.lineCap = 'round';
  for (const [w, c] of [[52, '#fff'], [34, COL.rojo]]) { ctx.lineWidth = w; ctx.strokeStyle = c; ctx.beginPath(); ctx.moveTo(-92, -92); ctx.lineTo(92, 92); ctx.moveTo(92, -92); ctx.lineTo(-92, 92); ctx.stroke(); }
  ctx.restore();
  titularMini([['¿QUÉ HAY', 150, '#fff', 0], ['ENFRENTE?', 150, COL.amar, 155]], 40, 420);
}
