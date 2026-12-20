// Prepara los datos del vídeo «¿Cuántos países caben dentro de México?».
//   web/caben-datos.json -> mapa (proyección cónica de igual área), hexágonos de México, formas de los países
//   web/caben-linea.json -> línea de tiempo: segmentos de voz, subtítulos, bocadillos, acciones y llenado
// Uso: node caben/prepara.js   (después de caben/voz.py)
const fs = require('fs');
const path = require('path');
const d3 = require('d3-geo');
const topojson = require('topojson-client');
const iso = require('i18n-iso-countries');
const WC = require('world-countries');

const HERE = __dirname;
const WEB = path.join(HERE, '..', 'web');
const G = JSON.parse(fs.readFileSync(path.join(HERE, 'guion.json'), 'utf8'));
const VOZ = JSON.parse(fs.readFileSync(path.join(HERE, 'audio', 'voz.json'), 'utf8'));
const R = 6371.0088;
const OBJ = G.objetivo;
const CENTRO = [-102, 23.6];

// ------------------------------------------------------------ proyección base (unidades fijas)
const P = d3.geoConicEqualArea().parallels([16, 30]).rotate([-CENTRO[0], 0]).center([0, CENTRO[1]]).scale(1000).translate([0, 0]).precision(0.2);
const ruta = d3.geoPath(P);
const r1 = (v) => Math.round(v * 10) / 10;
const redondea = (s) => s.replace(/-?\d+\.\d+/g, (m) => String(r1(+m)));

const topo = require('world-atlas/countries-50m.json');
const feats = topojson.feature(topo, topo.objects.countries).features;
const porNum = {};
for (const f of feats) if (f.id) porNum[f.id] = f;

// km por unidad (comprobado con el área real de México)
const fMX = porNum['484'];
const kmU = Math.sqrt((d3.geoArea(fMX) * R * R) / ruta.area(fMX));

// ------------------------------------------------------------ países
const polys = (g) => (g.type === 'Polygon' ? [g.coordinates] : g.coordinates);
function principal(g, umbral = 0.2) {
  const ps = polys(g).map((p) => ({ p, a: d3.geoArea({ type: 'Polygon', coordinates: p }) }));
  const max = Math.max(...ps.map((x) => x.a));
  const big = ps.find((x) => x.a === max).p;
  const cB = d3.geoCentroid({ type: 'Polygon', coordinates: big });
  const keep = ps.filter((x) => x.a >= max * 0.004 && d3.geoDistance(d3.geoCentroid({ type: 'Polygon', coordinates: x.p }), cB) < umbral).map((x) => x.p);
  return { type: 'MultiPolygon', coordinates: keep };
}
function mueve(g, from, to) {
  const a = d3.geoRotation([-from[0], -from[1]]), b = d3.geoRotation([-to[0], -to[1]]);
  const f = (p) => b.invert(a(p));
  return { type: 'MultiPolygon', coordinates: polys(g).map((poly) => poly.map((ring) => ring.map(f))) };
}
const wc = {};
for (const c of WC) wc[c.cca2.toLowerCase()] = c;
const NORMAL = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9ñ ]/g, '');

const ranking = WC.filter((c) => (c.unMember || ['VA', 'PS'].includes(c.cca2)) && c.cca2 !== 'MX')
  .map((c) => c.cca2.toLowerCase())
  .map((k) => ({ k, area: G.areas[k] ?? wc[k].area }))
  .sort((a, b) => a.area - b.area)
  .map((x) => x.k);

const usados = new Set([OBJ.a2, ...ranking.slice(0, 84)]);
for (const s of G.segmentos) {
  if (s.q !== 'n') usados.add(s.q);
  for (const a of s.acc || []) { if (a.p) usados.add(a.p); for (const p of a.paises || []) usados.add(p); }
}
const REGION = { Europe: 'europa', Americas: 'america', Asia: 'asia', Africa: 'africa', Oceania: 'oceania' };
const paises = {};
for (const k of usados) {
  const c = wc[k];
  const nombre = G.nombres[k] || c.translations.spa.common;
  const area = G.areas[k] ?? c.area;
  const flag = fs.existsSync(path.join(WEB, 'flags', `${k}.svg`));
  const f = porNum[c.ccn3];
  let forma = null;
  if (f && k !== OBJ.a2) {
    const g = principal(f.geometry, k === 'fr' || k === 'es' ? 0.12 : 0.2);
    const cen = d3.geoCentroid(g);
    const m = mueve(g, cen, CENTRO);
    const s = ruta(m);
    const b = ruta.bounds(m);
    if (s && isFinite(b[0][0])) {
      const w = b[1][0] - b[0][0], h = b[1][1] - b[0][1];
      forma = { path: redondea(s), bbox: [r1(b[0][0]), r1(b[0][1]), r1(b[1][0]), r1(b[1][1])], cara: [r1((b[0][0] + b[1][0]) / 2), r1((b[0][1] + b[1][1]) / 2)], r: r1(Math.min(w, h)) };
    }
  }
  paises[k] = { nombre, area, region: REGION[c.region] || 'otros', flag, forma };
}
// Puntos de la cara para formas raras (desplazamiento relativo a la caja)
const CARA = { cl: [0.5, 0.3], ar: [0.45, 0.3], pe: [0.45, 0.4], it: [0.35, 0.3], no: [0.3, 0.75], se: [0.45, 0.7], fi: [0.5, 0.6], es: [0.55, 0.45], co: [0.45, 0.45], ec: [0.6, 0.45], us: [0.55, 0.5], cu: [0.35, 0.45], pa: [0.35, 0.5], hn: [0.5, 0.5], gq: [0.6, 0.5], ua: [0.5, 0.45] };
for (const [k, [fx, fy]] of Object.entries(CARA)) {
  const fo = paises[k] && paises[k].forma;
  if (fo) fo.cara = [r1(fo.bbox[0] + (fo.bbox[2] - fo.bbox[0]) * fx), r1(fo.bbox[1] + (fo.bbox[3] - fo.bbox[1]) * fy)];
}

// ------------------------------------------------------------ México y sus hexágonos
const mxGeo = principal(fMX.geometry, 0.35);
const mxPath = redondea(ruta(mxGeo));
const mxRings = polys(mxGeo).map((p) => p.map((ring) => ring.map((q) => P(q))));
function dentro(x, y) {
  let ins = false;
  for (const poly of mxRings) {
    let inPoly = false;
    for (const ring of poly) {
      for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
        const [xi, yi] = ring[i], [xj, yj] = ring[j];
        if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inPoly = !inPoly;
      }
    }
    if (inPoly) ins = !ins;
  }
  return ins;
}
const hexU = OBJ.hex / (kmU * kmU);                 // área de un hexágono en unidades²
const lado = Math.sqrt((2 * hexU) / (3 * Math.sqrt(3))); // hexágono con punta arriba
const dx = Math.sqrt(3) * lado, dy = 1.5 * lado;
const objetivoN = Math.round(OBJ.area / OBJ.hex);
const mb = ruta.bounds(mxGeo);
function rejilla(ox, oy) {
  const cs = [];
  for (let r = -2, y = mb[0][1] - 2 * dy + oy; y < mb[1][1] + 2 * dy; y += dy, r++) {
    const off = (r & 1) ? dx / 2 : 0;
    for (let x = mb[0][0] - 2 * dx + ox + off; x < mb[1][0] + 2 * dx; x += dx) cs.push([x, y]);
  }
  return cs;
}
let mejor = null;
for (let i = 0; i < 12; i++) for (let j = 0; j < 12; j++) {
  const ox = (i / 12) * dx, oy = (j / 12) * dy;
  const n = rejilla(ox, oy).filter(([x, y]) => dentro(x, y)).length;
  const d = Math.abs(n - objetivoN);
  if (!mejor || d < mejor.d) mejor = { d, ox, oy, n };
}
const todas = rejilla(mejor.ox, mejor.oy);
const TH = (32 * Math.PI) / 180;
const clave = ([x, y]) => x * Math.cos(TH) + y * Math.sin(TH);
const celdas = todas.filter(([x, y]) => dentro(x, y)).sort((a, b) => clave(a) - clave(b));
const verts = (x, y, s) => Array.from({ length: 6 }, (_, k) => { const a = Math.PI / 6 + (k * Math.PI) / 3; return [x + s * Math.cos(a), y + s * Math.sin(a)]; });
const toca = ([x, y]) => dentro(x, y) || verts(x, y, lado * 0.98).some(([a, b]) => dentro(a, b)) ||
  verts(x, y, lado * 0.98).some(([a, b], k, arr) => { const [c, d] = arr[(k + 1) % 6]; return dentro((a + c) / 2, (b + d) / 2); });
const vis = [];
const idxDe = new Map(celdas.map((c, i) => [c, i]));
for (const c of todas) {
  if (idxDe.has(c)) { vis.push([r1(c[0]), r1(c[1]), idxDe.get(c)]); continue; }
  if (!toca(c)) continue;
  let bi = 0, bd = Infinity;
  celdas.forEach(([x, y], i) => { const d = (x - c[0]) ** 2 + (y - c[1]) ** 2; if (d < bd) { bd = d; bi = i; } });
  vis.push([r1(c[0]), r1(c[1]), bi]);
}
console.log(`km/unidad ${kmU.toFixed(3)}  lado hex ${lado.toFixed(2)} u  celdas ${celdas.length} (objetivo ${objetivoN})  visibles ${vis.length}`);

// Tierra de fondo (América) y ojos de los vecinos
const tierra = [];
for (const f of feats) {
  const c = d3.geoCentroid(f);
  if (c[0] < -170 || c[0] > -25 || f.id === '484') continue;
  const s = ruta(f);
  if (s) tierra.push(redondea(s));
}
const VECINOS = { us: [-99, 38.5], gt: [-90.4, 15.7], cu: [-79.3, 21.9], hn: [-86.8, 14.9], ni: [-85.2, 12.9] };
const ojos = Object.entries(VECINOS).map(([k, ll]) => ({ k, xy: P(ll).map(r1) }));

const datos = {
  km: kmU, lado, centro: CENTRO,
  mx: { path: mxPath, bbox: [r1(mb[0][0]), r1(mb[0][1]), r1(mb[1][0]), r1(mb[1][1])], cara: P([-105.6, 27.6]).map(r1), celdas: celdas.map((c) => c.map(r1)), vis, area: OBJ.area, nombre: OBJ.nombre, eje: TH },
  tierra, ojos, paises, ranking: ranking.slice(0, 84),
};
fs.writeFileSync(path.join(WEB, 'caben-datos.json'), JSON.stringify(datos));

// ------------------------------------------------------------ línea de tiempo
const voz = Object.fromEntries(VOZ.segs.map((s) => [s.id, s]));
const norm = (w) => NORMAL(w).replace(/ /g, '');
const segs = [];
let t = 0.5;
const PAUSA_N = 0.22, PAUSA_C = 0.16;
const entradas = []; // {p, t}
const ACC = [];
function ancla(seg, en, d = 0, n = 1) {
  if (en === '^') return seg.t0 + d;
  if (en === '$') return seg.t1 + d;
  const m = /^(s\d+)([\^$])$/.exec(en);
  if (m) { const s2 = segs.find((x) => x.id === m[1]); if (!s2) return null; return (m[2] === '^' ? s2.t0 : s2.t1) + d; }
  const a = norm(en);
  let vistos = 0;
  for (let i = 0; i < seg.toks.length; i++) if (norm(seg.toks[i]) === a && ++vistos === n) return seg.t0 + seg.pal[i].t0 + d;
  vistos = 0;
  for (let i = 0; i < seg.toks.length; i++) if (norm(seg.toks[i]).startsWith(a) && ++vistos === n) return seg.t0 + seg.pal[i].t0 + d;
  throw new Error(`Ancla «${en}» no encontrada en ${seg.id}`);
}
const pendientes = [];
for (const s of G.segmentos) {
  const v = voz[s.id];
  if (!v) throw new Error('Falta la voz de ' + s.id + ' (ejecuta caben/voz.py)');
  const prev = segs[segs.length - 1];
  let t0 = prev ? prev.t1 + (s.q === 'n' && prev.q === 'n' ? PAUSA_N : PAUSA_C) + (s.pre || 0) : t;
  if (s.q !== 'n' && s.q !== OBJ.a2) {
    const e = entradas.filter((x) => x.p === s.q).pop();
    if (e && e.t > t0 - 0.7) t0 = e.t + 0.7;
  }
  const seg = { id: s.id, q: s.q, t0: +t0.toFixed(3), t1: +(t0 + v.dur).toFixed(3), audio: v.archivo, texto: s.texto, toks: s.texto.match(/\S+/g), pal: v.palabras, boca: v.boca };
  segs.push(seg);
  for (const a of s.acc || []) {
    const r = { ...a, seg: s.id };
    const hasta = a.a === 'montaje' ? null : a.hasta;
    if (hasta && /^s\d+[\^$]$/.test(hasta)) pendientes.push([r, hasta]);
    r.t = +ancla(seg, a.en, a.d || 0).toFixed(3);
    if (a.en2) r.t2 = +ancla(seg, a.en2).toFixed(3);
    if (a.en3) r.t3 = +ancla(seg, a.en3).toFixed(3);
    if (a.fin) r.tf = +ancla(seg, a.fin).toFixed(3);
    if (hasta && !/^s\d+[\^$]$/.test(hasta)) r.th = +ancla(seg, hasta).toFixed(3);
    if (a.a === 'entra') entradas.push({ p: a.p, t: r.t });
    ACC.push(r);
  }
}
for (const [r, h] of pendientes) {
  const m = /^(s\d+)([\^$])$/.exec(h);
  const s2 = segs.find((x) => x.id === m[1]);
  r.th = m[2] === '^' ? s2.t0 : s2.t1;
}
const FINAL = 5.0;
const total = +(segs[segs.length - 1].t1 + FINAL).toFixed(2);
ACC.sort((a, b) => a.t - b.t);

// ------------------------------------------------------------ llenado (simulación)
const MXA = OBJ.area;
let C = 0, ronda = 0, enRonda = 0;
const llenado = [], vacias = [], rechazos = [];
const celdasDe = (c0, c1) => [Math.round(c0 / OBJ.hex), Math.round(c1 / OBJ.hex)];
function mete(p, tt, modo) {
  const a = paises[p].area;
  if (C + a > MXA + 1e-6) throw new Error(`${p} no cabe en t=${tt} (lleno ${C})`);
  const [k0, k1] = celdasDe(C, C + a);
  llenado.push({ p, t: +tt.toFixed(3), c0: C, c1: C + a, k0, k1: Math.min(k1, celdas.length), modo, ronda, n: ++enRonda });
  C += a;
}
for (const a of ACC) {
  if (a.a === 'ronda') { ronda++; enRonda = 0; }
  if (a.a === 'cae') mete(a.p, a.t, paises[a.p].forma ? 'forma' : 'bola');
  if (a.a === 'bola') mete(a.p, a.t, 'bola');
  if (a.a === 'rebota' || a.a === 'rapido') { a.sobra = Math.round(C + paises[a.p].area - MXA); a.lleno = C; rechazos.push(a); }
  if (a.a === 'vacia') { vacias.push(a.t); C = 0; enRonda = 0; }
  if (a.a === 'montaje') {
    const seg = segs.find((x) => x.id === a.seg);
    const lista = ranking.slice(a.desde - 1, a.hasta);
    const t0 = a.t, t1 = a.tf ?? a.t;
    // nombres dichos en la narración: aterrizan con su palabra
    const fijos = new Map();
    let desde = seg.toks.findIndex((w, i) => seg.t0 + seg.pal[i].t0 >= t0 - 1e-3);
    for (let i = 0; i < lista.length; i++) {
      const clave = norm(paises[lista[i]].nombre.split(' ')[0]);
      for (let j = Math.max(0, desde); j < seg.toks.length; j++) {
        if (norm(seg.toks[j]) === clave || (clave.length > 4 && norm(seg.toks[j]).startsWith(clave))) {
          fijos.set(i, seg.t0 + seg.pal[j].t0); desde = j + 1; break;
        }
      }
    }
    const ts = new Array(lista.length);
    if (!fijos.has(0)) fijos.set(0, t0);
    if (lista.length > 1 && !fijos.has(lista.length - 1)) fijos.set(lista.length - 1, Math.max(t1, (fijos.get(0) || t0) + 0.2));
    const claves = [...fijos.keys()].sort((x, y) => x - y);
    for (let q = 0; q < claves.length; q++) {
      const i0 = claves[q], i1 = claves[q + 1];
      ts[i0] = fijos.get(i0);
      if (i1 == null) continue;
      for (let i = i0 + 1; i < i1; i++) ts[i] = fijos.get(i0) + ((fijos.get(i1) - fijos.get(i0)) * (i - i0)) / (i1 - i0);
    }
    for (let i = 1; i < ts.length; i++) if (ts[i] < ts[i - 1] + 0.05) ts[i] = ts[i - 1] + 0.05;
    lista.forEach((p, i) => mete(p, ts[i], 'bola'));
  }
}
console.log('llenado final', C, (C / MXA * 100).toFixed(2) + '%', 'países ronda final', enRonda);

// ------------------------------------------------------------ subtítulos y bocadillos
const subs = [];
for (const s of segs) {
  if (s.q !== 'n') continue;
  let cur = [];
  const cierra = () => { if (cur.length) subs.push({ t0: cur[0].t0, t1: cur[cur.length - 1].t1, words: cur }); cur = []; };
  s.toks.forEach((w, i) => {
    const len = cur.reduce((n, x) => n + x.w.length + 1, 0);
    if (cur.length && len + w.length > 40) cierra();
    cur.push({ w, t0: +(s.t0 + s.pal[i].t0).toFixed(3), t1: +(s.t0 + s.pal[i].t1).toFixed(3) });
    if (/[.?!…:]$/.test(w) && len + w.length > 12) cierra();
  });
  cierra();
}
for (let i = 0; i < subs.length; i++) {
  const sig = subs[i + 1];
  subs[i].t1 = +Math.min(subs[i].t1 + 0.35, sig ? sig.t0 : 1e9).toFixed(3);
}
const bocadillos = segs.filter((s) => s.q !== 'n').map((s) => ({ q: s.q, t0: s.t0, t1: s.t1, texto: s.texto, boca: s.boca }));

const linea = {
  total,
  segs: segs.map(({ id, q, t0, t1, audio }) => ({ id, q, t0, t1, audio })),
  subs, bocadillos, acc: ACC, llenado, vacias,
};
fs.writeFileSync(path.join(WEB, 'caben-linea.json'), JSON.stringify(linea));
console.log(`total ${total.toFixed(1)} s, ${segs.length} segmentos, ${ACC.length} acciones, ${llenado.length} colocaciones`);
