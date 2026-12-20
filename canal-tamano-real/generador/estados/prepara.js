// Prepara los datos de los vídeos de eliminación («… es más grande que tu país: DESAPARECE»).
//   web/<proyecto>-datos.json -> retadores (forma real), países (forma a tamaño real + mapamundi), rondas
//   web/<proyecto>-linea.json -> línea de tiempo: voz, subtítulos, bocadillos, acciones y eliminaciones
// Uso: PROYECTO=perdido node estados/prepara.js   (por defecto PROYECTO=estados)
//   (antes: PROYECTO=<proyecto> /opt/cbx/bin/python caben/voz_cbx.py)
// Formas: Natural Earth 1:10m admin-1 (dominio público), en <proyecto>/<guion.formas>.
const fs = require('fs');
const path = require('path');
const d3 = require('d3-geo');
const topojson = require('topojson-client');
const WC = require('world-countries');

const PROY = process.env.PROYECTO || 'estados';
const HERE = path.resolve(__dirname, '..', PROY);
const WEB = path.join(__dirname, '..', 'web');
const G = JSON.parse(fs.readFileSync(path.join(HERE, 'guion.json'), 'utf8'));
const VOZ = JSON.parse(fs.readFileSync(process.env.VOZJSON || path.join(HERE, 'audio', 'voz.json'), 'utf8'));
const MXE = JSON.parse(fs.readFileSync(path.join(HERE, G.formas || 'mx-estados.geojson'), 'utf8'));
const forma = (id) => MXE.features.find((x) => x.properties.iso === id || x.properties.code === id);
const R = 6371.0088;
const CENTRO = [-102, 23.6];
const r1 = (v) => Math.round(v * 10) / 10;
const redondea = (s, dec = 1) => s.replace(/-?\d+\.\d+/g, (m) => String(Math.round(+m * 10 ** dec) / 10 ** dec));
const NORMAL = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9ñ ]/g, '');
const norm = (w) => NORMAL(w).replace(/ /g, '');

// ------------------------------------------------------------ proyección de las formas (igual área, centrada en México)
const P = d3.geoConicEqualArea().parallels([16, 30]).rotate([-CENTRO[0], 0]).center([0, CENTRO[1]]).scale(1000).translate([0, 0]).precision(0.2);
const ruta = d3.geoPath(P);
const topo = require('world-atlas/countries-50m.json');
const feats = topojson.feature(topo, topo.objects.countries).features;
const porNum = {};
for (const f of feats) if (f.id) porNum[f.id] = f;
const fMX = porNum['484'];
const kmU = Math.sqrt((d3.geoArea(fMX) * R * R) / ruta.area(fMX));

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
function caja(geo, rt) {
  const b = rt.bounds(geo);
  return { bbox: [r1(b[0][0]), r1(b[0][1]), r1(b[1][0]), r1(b[1][1])], w: b[1][0] - b[0][0], h: b[1][1] - b[0][1] };
}

// Punto interior más alejado del borde (para poner la cara dentro de formas raras)
function anillos(geo, proj) { return polys(geo).map((pl) => pl.map((ring) => ring.map((q) => proj(q)).filter(Boolean))); }
function dentroDe(x, y, rings) {
  let ins = false;
  for (const pl of rings) for (const ring of pl) for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i], [xj, yj] = ring[j];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) ins = !ins;
  }
  return ins;
}
function distBorde(x, y, rings) {
  let m = Infinity;
  for (const pl of rings) for (const ring of pl) for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [ax, ay] = ring[j], [bx, by] = ring[i];
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1;
    const u = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / l2));
    const ex = ax + u * dx - x, ey = ay + u * dy - y;
    m = Math.min(m, ex * ex + ey * ey);
  }
  return Math.sqrt(m);
}
function polo(geo, proj) {
  const rings = anillos(geo, proj);
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const pl of rings) for (const ring of pl) for (const [x, y] of ring) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
  let best = [(x0 + x1) / 2, (y0 + y1) / 2], bd = -1, w = x1 - x0, h = y1 - y0, cx = best[0], cy = best[1];
  for (let it = 0; it < 3; it++) {
    const N = 22;
    for (let i = 0; i <= N; i++) for (let j = 0; j <= N; j++) {
      const x = cx - w / 2 + (w * i) / N, y = cy - h / 2 + (h * j) / N;
      if (!dentroDe(x, y, rings)) continue;
      const d = distBorde(x, y, rings);
      if (d > bd) { bd = d; best = [x, y]; }
    }
    cx = best[0]; cy = best[1]; w /= 4; h /= 4;
  }
  return { c: best.map(r1), r: r1(Math.max(bd, 0)) };
}

// ------------------------------------------------------------ países en juego (193 de la ONU + Vaticano + Palestina, sin México)
const wc = {};
for (const c of WC) wc[c.cca2.toLowerCase()] = c;
const REGION = { Europe: 'europa', Americas: 'america', Asia: 'asia', Africa: 'africa', Oceania: 'oceania' };
const jugadores = WC.filter((c) => (c.unMember || ['VA', 'PS'].includes(c.cca2)) && c.cca2 !== 'MX').map((c) => c.cca2.toLowerCase());
const areaDe = (k) => G.areas[k] ?? wc[k].area;
const orden = jugadores.slice().sort((a, b) => areaDe(a) - areaDe(b));
const HISPANOS = ['ar', 'bo', 'cl', 'co', 'cr', 'cu', 'do', 'ec', 'sv', 'gt', 'hn', 'ni', 'pa', 'py', 'pe', 'es', 'uy', 've', 'gq'];

// Mapamundi: Equal Earth (igual área) ajustado a la pantalla, sin la Antártida
const sinAnt = { type: 'FeatureCollection', features: feats.filter((f) => f.id !== '010') };
const PM = d3.geoEqualEarth().rotate([-10, 0]).fitExtent([[40, 118], [1880, 1052]], sinAnt).precision(0.3);
const rutaM = d3.geoPath(PM);

const paises = {};
const CARA = { cl: [0.5, 0.25], ar: [0.45, 0.3], pe: [0.45, 0.4], it: [0.35, 0.3], no: [0.3, 0.75], se: [0.45, 0.7], es: [0.55, 0.45], co: [0.45, 0.45], ec: [0.6, 0.45], us: [0.55, 0.5], cu: [0.35, 0.45], pa: [0.35, 0.5], hn: [0.5, 0.5], hr: [0.35, 0.3], vn: [0.4, 0.2], gb: [0.6, 0.65], gm: [0.5, 0.5], lb: [0.5, 0.5], cz: [0.5, 0.5], gr: [0.4, 0.35], kp: [0.5, 0.45], kr: [0.5, 0.45], jp: [0.6, 0.6], nz: [0.55, 0.35], la: [0.45, 0.3], ba: [0.5, 0.45] };
for (const k of jugadores) {
  const c = wc[k];
  const nombre = G.nombres[k] || c.translations.spa.common;
  const f = porNum[c.ccn3];
  const p = { nombre, area: areaDe(k), region: REGION[c.region] || 'otros', hispano: HISPANOS.includes(k), latlng: c.latlng };
  if (f) {
    // forma a tamaño real (trasladada al centro de México para no deformarla)
    const g = principal(f.geometry, k === 'fr' || k === 'es' ? 0.12 : 0.2);
    const m = mueve(g, d3.geoCentroid(g), CENTRO);
    const s = ruta(m);
    const cj = caja(m, ruta);
    if (s && isFinite(cj.w)) {
      const po = polo(m, P);
      const cara = CARA[k] ? [r1(cj.bbox[0] + cj.w * CARA[k][0]), r1(cj.bbox[1] + cj.h * CARA[k][1])] : po.c;
      p.forma = { path: redondea(s), bbox: cj.bbox, cara, r: r1(Math.min(cj.w, cj.h)), rin: po.r };
    }
    // en el mapamundi
    const sm = rutaM(f);
    const bm = rutaM.bounds(f);
    const cm = PM(d3.geoCentroid(principal(f.geometry, 0.3))) || PM([c.latlng[1], c.latlng[0]]);
    p.mundo = { path: redondea(sm), bbox: [r1(bm[0][0]), r1(bm[0][1]), r1(bm[1][0]), r1(bm[1][1])], c: cm.map(r1), a: Math.round(rutaM.area(f)) };
    const pm = polo(principal(f.geometry, 0.3), PM);
    p.mundo.ojos = pm.c; p.mundo.rin = pm.r;
  } else {
    const cm = PM([c.latlng[1], c.latlng[0]]);
    p.mundo = { path: null, bbox: [cm[0], cm[1], cm[0], cm[1]], c: cm.map(r1), a: 0, ojos: cm.map(r1) };
  }
  paises[k] = p;
}
// Territorios que no juegan (Groenlandia, Sáhara Occidental, Taiwán, Kosovo…): tierra neutra
const enJuego = new Set(jugadores.map((k) => wc[k].ccn3));
const neutra = [];
for (const f of sinAnt.features) {
  if (f.id === '484' || enJuego.has(f.id)) continue;
  const s = rutaM(f);
  if (s && rutaM.area(f) > 2) neutra.push(redondea(s));
}
const mxMundo = { path: redondea(rutaM(fMX)), bbox: rutaM.bounds(fMX).flat().map(r1), c: PM(d3.geoCentroid(fMX)).map(r1) };

// ------------------------------------------------------------ estados de México
const PAL = ['#ff6b6b', '#ffa94d', '#ffd43b', '#94d82d', '#38d9a9', '#3bc9db', '#4dabf7', '#748ffc', '#9775fa', '#da77f2', '#f783ac', '#ff8787'];
const estados = {};
G.estados.forEach(([k, iso, nombre, area, extra = {}], i) => {
  const f = forma(iso);
  if (!f) throw new Error('Falta la forma de ' + iso);
  const g = principal(f.geometry, 0.5);
  const cj = caja(g, ruta);
  const po = polo(g, P);
  // formas diminutas (Clipperton mide 0,3 unidades): más decimales, o se queda en cuatro puntos
  const dec = Math.max(cj.w, cj.h) < 20 ? 3 : 1;
  const bb = ruta.bounds(g);
  estados[k] = {
    nombre, area, n: i + 1, color: extra.color || PAL[(i * 5) % PAL.length],
    path: redondea(ruta(g), dec), bbox: dec > 1 ? bb.flat().map((v) => +v.toFixed(dec)) : cj.bbox, cara: extra.cara ? P(extra.cara).map((v) => +v.toFixed(dec)) : po.c, rin: extra.cara ? +(Math.min(cj.w, cj.h) * 0.3).toFixed(dec) : po.r, r: +Math.min(cj.w, cj.h).toFixed(dec),
  };
  if (extra.anillo) estados[k].anillo = true;
});
// el jefe final: México completo, o la forma que diga el guion (p. ej. el México de 1822)
const J = G.jefe || { nombre: 'México', area: G.mexico };
const mxForma = J.id ? principal(forma(J.id).geometry, 1) : principal(fMX.geometry, 0.35);
const mxCaja = caja(mxForma, ruta);
const mxPolo = polo(mxForma, P);
const mexico = { nombre: J.nombre, path: redondea(ruta(mxForma)), bbox: mxCaja.bbox, area: J.area, cara: P(J.cara || [-104.2, 26.2]).map(r1), rin: mxPolo.r };
// México de hoy dentro del mapa histórico (si lo hay)
const hoyG = G.hoy ? principal(forma(G.hoy).geometry, 0.35) : null;
const hoy = hoyG ? { path: redondea(ruta(hoyG)), bbox: caja(hoyG, ruta).bbox } : null;

// ------------------------------------------------------------ rondas (quién elimina a quién)
let vivos = orden.slice();
const rondas = [];
for (const [k] of G.estados) {
  const a = estados[k].area;
  const victimas = vivos.filter((p) => paises[p].area < a);
  vivos = vivos.filter((p) => paises[p].area >= a);
  const salva = vivos[0];
  rondas.push({ e: k, victimas, salva, dif: paises[salva].area - a, quedan: vivos.length });
}
const victimasMX = vivos.filter((p) => paises[p].area < mexico.area);
const sobreviven = vivos.filter((p) => paises[p].area >= mexico.area).sort((a, b) => paises[b].area - paises[a].area);
for (const r of rondas) console.log(`${estados[r.e].nombre.padEnd(20)} -${String(r.victimas.length).padStart(2)}  quedan ${r.quedan}  salva ${paises[r.salva].nombre} (+${r.dif})`);
console.log(`${mexico.nombre.toUpperCase()} -${victimasMX.length}  sobreviven ${sobreviven.length}: ${sobreviven.map((p) => paises[p].nombre).join(', ')}`);
if (process.env.SOLO_RONDAS) {
  for (const r of rondas) console.log(r.e, r.victimas.map((p) => `${paises[p].nombre} ${paises[p].area}`).join(' | '));
  console.log('jefe', victimasMX.map((p) => `${paises[p].nombre} ${paises[p].area}`).join(' | '));
  process.exit(0);
}

const datos = { km: kmU, jugadores: orden, paises, neutra, mxMundo, estados, mexico, hoy, rondas, victimasMX, sobreviven, textos: G.textos || {}, regla: G.regla || { e: 'tab', p: 'bz' } };
fs.writeFileSync(path.join(WEB, `${PROY}-datos.json`), JSON.stringify(datos));

// ------------------------------------------------------------ línea de tiempo
const voz = Object.fromEntries(VOZ.segs.map((s) => [s.id, s]));
const segs = [];
const PAUSA_N = 0.24, PAUSA_C = 0.18;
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
const ACC = [];
const pendientes = [];
let t = 0.6;
for (const s of G.segmentos) {
  const v = voz[s.id];
  if (!v) throw new Error(`Falta la voz de ${s.id} (ejecuta: PROYECTO=${PROY} /opt/cbx/bin/python caben/voz_cbx.py)`);
  const prev = segs[segs.length - 1];
  const t0 = prev ? prev.t1 + (s.q === 'n' && prev.q === 'n' ? PAUSA_N : PAUSA_C) + (s.pre || 0) : t;
  const seg = { id: s.id, q: s.q, t0: +t0.toFixed(3), t1: +(t0 + v.dur).toFixed(3), audio: v.archivo, texto: s.texto, toks: s.texto.match(/\S+/g), pal: v.palabras, boca: v.boca };
  segs.push(seg);
  for (const a of s.acc || []) {
    const r = { ...a, seg: s.id };
    if (a.hasta && /^s\d+[\^$]$/.test(a.hasta)) pendientes.push(r);
    r.t = +ancla(seg, a.en, a.d || 0).toFixed(3);
    if (a.en2) r.t2 = +ancla(seg, a.en2, a.d2 || 0).toFixed(3);
    if (a.hasta && !/^s\d+[\^$]$/.test(a.hasta)) r.th = +ancla(seg, a.hasta).toFixed(3);
    ACC.push(r);
  }
}
for (const r of pendientes) {
  const m = /^(s\d+)([\^$])$/.exec(r.hasta);
  const s2 = segs.find((x) => x.id === m[1]);
  r.th = +(m[2] === '^' ? s2.t0 : s2.t1).toFixed(3);
}
ACC.sort((a, b) => a.t - b.t);
const FINAL = 5.5;
const total = +(segs[segs.length - 1].t1 + FINAL).toFixed(2);

// Momento de cada nombre dicho en un segmento a partir de t0 (para que cada país caiga con su palabra)
const ALIAS = { cd: 'congo', sa: 'arabia', do: 'republica', kr: 'coreas', kp: 'coreas', gb: 'reino', nl: 'paises', lk: 'sri', bs: 'bahamas', mv: 'maldivas', va: 'vaticano', ba: 'bosnia', mk: 'macedonia', bd: 'bangladés' };
function nombreEn(seg, p, t0, usados) {
  const clave = norm(ALIAS[p] || paises[p].nombre.split(' ')[0]);
  for (let j = 0; j < seg.toks.length; j++) {
    const tw = seg.t0 + seg.pal[j].t0;
    if (tw < t0 - 0.05) continue;
    if (usados.has(j) && clave !== 'coreas') continue;
    const w = norm(seg.toks[j]);
    if (w === clave || (clave.length > 4 && w.startsWith(clave))) { usados.add(j); return tw; }
  }
  return null;
}

// ------------------------------------------------------------ rondas en el tiempo
const te = {};             // momento en que desaparece cada país
const R2 = [];             // rondas con tiempos
let ri = 0;
const porE = Object.fromEntries(rondas.map((r) => [r.e, r]));
const TRANS = 1.6;         // despegue + vuelo del estado
for (const a of ACC) {
  if (a.a === 'ronda') {
    const r = porE[a.e];
    R2.push({ ...r, n: G.estados.findIndex((x) => x[0] === a.e) + 1, t: a.t, elim: [], tElim: null });
  }
  if (a.a === 'racha') {
    const seg = segs.find((x) => x.id === a.seg);
    const ts = a.estados.map((e) => {
      const clave = norm(estados[e].nombre.split(' ')[0]);
      const j = seg.toks.findIndex((w, i) => seg.t0 + seg.pal[i].t0 >= a.t - 0.05 && norm(w).startsWith(clave));
      if (j < 0) throw new Error('No encuentro ' + e + ' en ' + a.seg);
      return seg.t0 + seg.pal[j].t0;
    });
    a.ts = ts.map((x) => +x.toFixed(3));
    a.estados.forEach((e, i) => R2.push({ ...porE[e], n: G.estados.findIndex((x) => x[0] === e) + 1, t: a.ts[i], racha: true, elim: [], tElim: null }));
  }
  if (a.a === 'elimina') {
    const r = R2[R2.length - 1];
    if (!r || !r.victimas.length) throw new Error('elimina sin víctimas en ' + a.seg);
    const seg = segs.find((x) => x.id === a.seg);
    const t0 = Math.max(a.t, r.t + TRANS + 0.15);
    const usados = new Set();
    const fijos = r.victimas.map((p) => nombreEn(seg, p, t0, usados));
    // los que no se nombran caen en cascada al principio; los nombrados, con su palabra
    let k = 0;
    const paso = Math.min(0.12, 1.6 / Math.max(1, r.victimas.length));
    r.victimas.forEach((p, i) => {
      const tt = fijos[i] != null ? Math.max(fijos[i], t0) : t0 + paso * k++;
      te[p] = +tt.toFixed(3);
      r.elim.push({ p, t: te[p] });
    });
    r.elim.sort((x, y) => x.t - y.t);
    r.tElim = r.elim[0].t;
    a.r = r.e;
  }
}
// salva / nadie / versus / mundo: se enganchan a su ronda
for (const a of ACC) {
  const r = [...R2].reverse().find((x) => x.t <= a.t + 1e-6);
  if (['salva', 'nadie', 'mundo'].includes(a.a) && r) {
    a.r = r.e;
    if (a.a === 'mundo') { const ult = r.elim.length ? r.elim[r.elim.length - 1].t : r.t + TRANS; a.t = +Math.max(a.t, ult + 0.5).toFixed(3); r.tMundo = a.t; }
    if (a.a === 'salva') r.tSalva = a.t;
    if (a.a === 'nadie') r.tNadie = a.t;
  }
}
for (const r of rondas) if (r.victimas.length && !R2.find((x) => x.e === r.e && x.elim.length)) throw new Error('Ronda sin eliminar: ' + r.e);
// El jefe final: ola de eliminaciones de menor a mayor
const ola = ACC.find((a) => a.a === 'ola');
if (ola) {
  const t1 = (ola.th || ola.t + 6) - 0.6;
  const lista = victimasMX.slice().sort((a, b) => paises[a].area - paises[b].area);
  lista.forEach((p, i) => { te[p] = +(ola.t + 0.5 + ((t1 - ola.t - 0.5) * Math.pow(i / (lista.length - 1), 0.85))).toFixed(3); });
}
for (const p of orden) if (!(p in te) && !sobreviven.includes(p)) throw new Error('Nadie elimina a ' + p);
const sob = ACC.find((a) => a.a === 'sobreviven');
if (sob) {
  const seg = segs.find((x) => x.id === sob.seg);
  const usados = new Set();
  let ult = sob.t;
  sob.ts = sobreviven.map((p) => { const tt = nombreEn(seg, p, sob.t, usados); ult = tt ?? ult + 0.4; return +ult.toFixed(3); });
}

// ------------------------------------------------------------ subtítulos y bocadillos
const subs = [];
for (const s of segs) {
  if (s.q !== 'n') continue;
  let cur = [];
  const cierra = () => { if (cur.length) subs.push({ t0: cur[0].t0, t1: cur[cur.length - 1].t1, words: cur }); cur = []; };
  s.toks.forEach((w, i) => {
    const len = cur.reduce((n, x) => n + x.w.length + 1, 0);
    if (cur.length && len + w.length > 38) cierra();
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
  subs, bocadillos, acc: ACC, rondas: R2, te,
};
fs.writeFileSync(path.join(WEB, `${PROY}-linea.json`), JSON.stringify(linea));
console.log(`total ${total.toFixed(1)} s, ${segs.length} segmentos, ${ACC.length} acciones, ${R2.length} rondas, ${Object.keys(te).length} eliminados`);
