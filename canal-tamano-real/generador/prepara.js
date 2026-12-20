// Prepara los datos del vídeo para el navegador:
//   web/datos.json  -> nombres, puntos de etiqueta, cajas y parámetros de cada país movido
//   web/linea.json  -> línea de tiempo (segmentos, palabras, anclas, subtítulos)
// La línea de tiempo sale de audio/voz.json si existe (voz real) o se estima si no.
const fs = require('fs');
const path = require('path');
const { d3, loadWorld } = require('./geo');

const HERE = __dirname;
const G = JSON.parse(fs.readFileSync(path.join(HERE, 'guion.json'), 'utf8'));
const world = loadWorld('50m');
const feats = world.features;

// ---------- datos geográficos ----------
const ARREGLOS = {
  'Syria': 'Siria', 'South Korea': 'Corea del Sur', 'North Korea': 'Corea del Norte', 'Laos': 'Laos',
  'Czechia': 'Chequia', 'Dem. Rep. Congo': 'R. D. del Congo', 'Central African Rep.': 'Rep. Centroafricana',
  'United Kingdom': 'Reino Unido', 'Bosnia and Herz.': 'Bosnia', 'Saint Helena': 'Santa Elena',
  'W. Sahara': 'Sáhara Occ.', 'Greenland': 'Groenlandia', 'Netherlands': 'Países Bajos',
};
const polys = (g) => (g.type === 'Polygon' ? [g.coordinates] : g.coordinates);
function mayor(g) {
  let best = null, ba = -1;
  for (const p of polys(g)) { const a = d3.geoArea({ type: 'Polygon', coordinates: p }); if (a > ba) { ba = a; best = p; } }
  return { type: 'Polygon', coordinates: best };
}
function keep(g, lonMin) {
  if (lonMin == null) return g;
  return { type: 'MultiPolygon', coordinates: polys(g).filter((p) => d3.geoCentroid({ type: 'Polygon', coordinates: p })[0] >= lonMin) };
}
const idx = (name) => { const i = feats.findIndex((f) => f.properties.name === name); if (i < 0) throw new Error('No encontrado: ' + name); return i; };

const nombres = [], etiq = [], cajas = [], areas = [];
for (const f of feats) {
  nombres.push(ARREGLOS[f.properties.name] || f.properties.es);
  const m = mayor(f.geometry);
  etiq.push(d3.geoCentroid(m).map((v) => +v.toFixed(3)));
  const b = d3.geoBounds(f);
  cajas.push(b.flat().map((v) => +v.toFixed(3)));
  areas.push(Math.round(d3.geoArea(f) * 6371.0088 ** 2));
}

// Ajustes manuales de etiqueta (centroide poco natural)
const PUNTO = { 'Norway': [9.5, 61.5], 'Croatia': [16.0, 45.6], 'Canada': [-100, 57], 'United States of America': [-99, 39], 'Russia': [45, 58] };
for (const [n, p] of Object.entries(PUNTO)) etiq[idx(n)] = p;

const lista = (arr) => arr.map(idx);
const EUROPA = lista(['Portugal', 'Spain', 'France', 'Belgium', 'Netherlands', 'Luxembourg', 'Germany', 'Switzerland', 'Austria', 'Italy',
  'United Kingdom', 'Ireland', 'Denmark', 'Norway', 'Sweden', 'Finland', 'Iceland', 'Poland', 'Czechia', 'Slovakia', 'Hungary',
  'Slovenia', 'Croatia', 'Bosnia and Herz.', 'Serbia', 'Montenegro', 'Albania', 'Macedonia', 'Greece', 'Bulgaria', 'Romania',
  'Moldova', 'Ukraine', 'Belarus', 'Lithuania', 'Latvia', 'Estonia', 'Kosovo', 'Andorra', 'Liechtenstein', 'Monaco', 'San Marino', 'Malta']);
const AFRICA_N = ['Morocco', 'Algeria', 'Tunisia', 'Libya', 'Egypt', 'Mauritania', 'Mali', 'Niger', 'Chad', 'Sudan', 'S. Sudan', 'Eritrea', 'Ethiopia',
  'Djibouti', 'Somalia', 'Somaliland', 'Kenya', 'Uganda', 'Rwanda', 'Burundi', 'Tanzania', 'Mozambique', 'Malawi', 'Zambia', 'Zimbabwe',
  'Botswana', 'Namibia', 'South Africa', 'Lesotho', 'eSwatini', 'Angola', 'Dem. Rep. Congo', 'Congo', 'Gabon', 'Eq. Guinea', 'Cameroon',
  'Central African Rep.', 'Nigeria', 'Benin', 'Togo', 'Ghana', "Côte d'Ivoire", 'Liberia', 'Sierra Leone', 'Guinea', 'Guinea-Bissau',
  'Senegal', 'Gambia', 'Burkina Faso', 'W. Sahara', 'Madagascar'];
const AFRICA = AFRICA_N.filter((n) => feats.some((f) => f.properties.name === n)).map(idx);
const faltan = AFRICA_N.filter((n) => !feats.some((f) => f.properties.name === n));
if (faltan.length) console.log('África: no están', faltan.join(', '));
const HISP_N = ['Mexico', 'Guatemala', 'Honduras', 'El Salvador', 'Nicaragua', 'Costa Rica', 'Panama', 'Cuba', 'Dominican Rep.', 'Puerto Rico',
  'Colombia', 'Venezuela', 'Ecuador', 'Peru', 'Bolivia', 'Chile', 'Argentina', 'Paraguay', 'Uruguay', 'Spain', 'Eq. Guinea'];
const HISP = lista(HISP_N);

// Mallorca: el polígono de España más cercano a su centro
const esp = feats[idx('Spain')].geometry;
let mallorca = null, md = 9;
for (const p of polys(esp)) { const c = d3.geoCentroid({ type: 'Polygon', coordinates: p }); const d = d3.geoDistance(c, [2.98, 39.62]); if (d < md) { md = d; mallorca = { type: 'Polygon', coordinates: p }; } }

// Países que se mueven
const moviles = {};
for (const s of G.segmentos) {
  if (!s.pais) continue;
  const i = idx(s.pais);
  const g = keep(feats[i].geometry, s.lonMin);
  moviles[s.id] = { i, from: d3.geoCentroid(g).map((v) => +v.toFixed(4)), lonMin: s.lonMin ?? null };
}

const datos = { nombres, etiq, cajas, areas, europa: EUROPA, africa: AFRICA, hisp: HISP, mallorca, moviles, idx: Object.fromEntries(feats.map((f, i) => [f.properties.name, i])) };
fs.writeFileSync(path.join(HERE, 'web', 'datos.json'), JSON.stringify(datos));
fs.copyFileSync(path.join(HERE, 'guion.json'), path.join(HERE, 'web', 'guion.json'));

// ---------- línea de tiempo ----------
function tokens(texto) {
  const out = []; const re = /\S+/g; let m;
  while ((m = re.exec(texto))) out.push({ w: m[0], c0: m.index, c1: m.index + m[0].length });
  return out;
}
const silabas = (w) => Math.max(1, (w.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').match(/[aeiouy]+/g) || []).length);
function pausa(w) {
  if (/…$/.test(w)) return 0.42; if (/[.?!]$/.test(w)) return 0.32; if (/:$/.test(w)) return 0.22; if (/[,;]$/.test(w)) return 0.12; return 0;
}
// Estimación cuando no hay voz: ~5,6 sílabas por segundo + pausas.
function estima(texto) {
  let t = 0; const out = [];
  for (const tk of tokens(texto)) { const d = silabas(tk.w) / 5.6 + 0.04; out.push({ ...tk, t0: t, t1: t + d }); t += d + pausa(tk.w); }
  return { palabras: out, dur: t };
}

let voz = null;
const vozPath = path.join(HERE, 'audio', 'voz.json');
if (fs.existsSync(vozPath)) voz = JSON.parse(fs.readFileSync(vozPath, 'utf8'));

const COLA = { pais: 0.7, espana: 0.8, intro1: 0.4, tissot: 0.4, gancho: 0.6, cta: 0.5, outro: 0 };
const segs = [];
let t = 0.35;
for (const s of G.segmentos) {
  let pal, dur, audio = null;
  const v = voz && voz.segs.find((x) => x.id === s.id);
  if (v) { pal = tokens(s.texto).map((tk, k) => ({ ...tk, t0: v.palabras[k].t0, t1: v.palabras[k].t1 })); dur = v.dur; audio = v.archivo; }
  else ({ palabras: pal, dur } = estima(s.texto));
  const cola = (COLA[s.tipo] ?? 0.5) + (s.lento ? 0.5 : 0);
  const t0 = t;
  const words = pal.map((p) => ({ w: p.w, c0: p.c0, t0: +(t0 + p.t0).toFixed(3), t1: +(t0 + p.t1).toFixed(3) }));
  // Anclas: cualquier cadena "...At"/"at" del segmento -> tiempo de la palabra donde empieza
  const A = {};
  const ancla = (txt) => {
    if (!txt || A[txt] != null) return;
    const c = s.texto.indexOf(txt);
    if (c < 0) throw new Error(`Ancla "${txt}" no está en ${s.id}`);
    const w = words.find((x) => x.c0 + x.w.length > c) || words[words.length - 1];
    A[txt] = w.t0;
  };
  (function recorre(o) {
    if (Array.isArray(o)) return o.forEach(recorre);
    if (o && typeof o === 'object') for (const [k, v] of Object.entries(o)) {
      if (typeof v === 'string' && (k === 'at' || /At$/.test(k))) ancla(v); else recorre(v);
    }
  })(s);
  segs.push({ id: s.id, t0: +t0.toFixed(3), voz1: +(t0 + dur).toFixed(3), t1: +(t0 + dur + cola).toFixed(3), audio, A, words });
  t = t0 + dur + cola;
}
const FINAL = 6; // pantalla final (para las tarjetas de fin de YouTube)
const total = +(t + FINAL).toFixed(3);
segs[segs.length - 1].t1 = total;

// Subtítulos: frases cortas (máx. ~30 caracteres o hasta una pausa)
const subs = [];
for (const s of segs) {
  let cur = [];
  const cierra = () => { if (cur.length) subs.push({ t0: cur[0].t0, t1: cur[cur.length - 1].t1, words: cur.map((w) => ({ w: w.w, t0: w.t0, t1: w.t1 })) }); cur = []; };
  for (const w of s.words) {
    const len = cur.reduce((a, x) => a + x.w.length + 1, 0);
    if (cur.length && len + w.w.length > 30) cierra();
    cur.push(w);
    if (/[.?!…:,]$/.test(w.w)) cierra();
  }
  cierra();
}
// Cada subtítulo se queda en pantalla hasta que empieza el siguiente (máx. 0,5 s extra)
for (let k = 0; k < subs.length; k++) { const sig = subs[k + 1]; subs[k].fin = Math.min(subs[k].t1 + 0.5, sig ? sig.t0 : subs[k].t1 + 0.5); }

const linea = { estimada: !voz, total, segs, subs };
fs.writeFileSync(path.join(HERE, 'web', 'linea.json'), JSON.stringify(linea));
console.log(`linea.json: ${segs.length} segmentos, ${total.toFixed(1)} s (${voz ? 'voz real' : 'ESTIMADA'}), ${subs.length} subtítulos`);
