// Prepara los datos del vídeo «¿Qué hay ENFRENTE de la playa de tu país?».
//   web/enfrente-datos.json -> playas (orilla, rumbo, llegada, roces, parches 1:10m), nombres y banderas
//   web/enfrente-linea.json -> línea de tiempo: voz, subtítulos, bocadillos y acciones con sus tiempos
// Uso: node enfrente/prepara.js   (antes: enfrente/enfrente.py y la voz con caben/voz_qwen.py)
const fs = require('fs');
const path = require('path');
const WC = require('world-countries');

const PROY = 'enfrente';
const HERE = path.resolve(__dirname);
const WEB = path.join(__dirname, '..', 'web');
const G = JSON.parse(fs.readFileSync(path.join(HERE, 'guion.json'), 'utf8'));
const VOZ = JSON.parse(fs.readFileSync(process.env.VOZJSON || path.join(HERE, 'audio', 'voz.json'), 'utf8'));
const DAT = JSON.parse(fs.readFileSync(path.join(HERE, 'enfrente.json'), 'utf8'));
const PL = JSON.parse(fs.readFileSync(path.join(HERE, 'playas.json'), 'utf8'));
const NORMAL = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9ñ ]/g, '');
const norm = (w) => NORMAL(w).replace(/ /g, '');

// ------------------------------------------------------------ nombres
const wc = {};
for (const c of WC) wc[c.cca2.toLowerCase()] = c;
const NOMBRES = {
  us: 'Estados Unidos', aq: 'Antártida', pg: 'Papúa Nueva Guinea', sb: 'Islas Salomón', pn: 'Islas Pitcairn', as: 'Samoa Americana',
  ai: 'Anguila', bm: 'Bermudas', cv: 'Cabo Verde', do: 'República Dominicana', pr: 'Puerto Rico', gq: 'Guinea Ecuatorial', za: 'Sudáfrica',
  nz: 'Nueva Zelanda', ph: 'Filipinas', jp: 'Japón', om: 'Omán', ca: 'Canadá', mh: 'Islas Marshall', fm: 'Micronesia', ck: 'Islas Cook',
  pf: 'Polinesia Francesa', wf: 'Wallis y Futuna', vu: 'Vanuatu', ki: 'Kiribati', dz: 'Argelia', ma: 'Marruecos', ie: 'Irlanda', cm: 'Camerún',
};
const nombre = (iso) => NOMBRES[iso] || (wc[iso] ? wc[iso].translations.spa.common : iso.toUpperCase());
const num2iso = {};
for (const c of WC) if (c.ccn3) num2iso[String(+c.ccn3)] = c.cca2.toLowerCase();
num2iso['10'] = 'aq';
// Lo que se lee al llegar: [título, subtítulo]
const DEST = {
  malecon: ['FLORIDA', 'Estados Unidos'], roatan: ['FLORIDA', 'Estados Unidos'], laguaira: ['NUEVA YORK', 'Estados Unidos'],
  vallarta: ['NUEVA GUINEA', 'Indonesia'], mancora: ['LOS CABOS', 'México'], puntacana: ['SENEGAL', 'África'], rosarito: ['VANUATU', 'Isla de Tanna'],
  vina: ['JAPÓN', 'Hokkaidō'], arica: ['FILIPINAS', 'Luzón'], acapulco: ['OMÁN', 'Península arábiga'], sanjuan: ['CANADÁ', 'Nueva Escocia'],
  boliviamar: ['AUSTRALIA', 'Nueva Gales del Sur'], sanjuansur: ['AUSTRALIA', 'Australia Occidental'], miraflores: ['NUEVA ZELANDA', 'Isla Norte'],
  mardelplata: ['SUDÁFRICA', 'El Cabo'], coruna: ['IRLANDA', ''], sansebastian: ['FRANCIA', 'Bretaña'], malabo: ['CAMERÚN', ''],
};
// Nombre de cada roce (casi choque) en pantalla
function nombreRoce(r) {
  if (r.iso === 'us') return /Haw/.test(r.prov || '') ? 'HAWÁI' : 'CAYOS DE FLORIDA';
  if (r.iso === 'ec') return 'GALÁPAGOS';
  if (r.iso === 'es') return 'MENORCA';
  if (r.iso === 'nz' && /Snares/.test(r.prov || '')) return 'ISLAS SNARES (N. ZELANDA)';
  if (r.iso === 'pn') return 'ATOLÓN DUCIE (PITCAIRN)';
  if (r.iso === 'ai') return 'ISLOTE DE ANGUILA';
  if (r.iso === 'as') return 'ATOLÓN ROSE (SAMOA AM.)';
  return (r.iso ? nombre(r.iso) : 'ISLOTE').toUpperCase();
}

// ------------------------------------------------------------ playas en juego
const USADAS = new Set();
for (const s of G.segmentos) for (const a of s.acc || []) {
  if (a.k) USADAS.add(a.k);
  for (const it of a.items || []) USADAS.add(it.k);
  for (const k of a.ks || []) USADAS.add(k);
}
const playas = {};
for (const k of USADAS) {
  const r = DAT[k];
  if (!r) throw new Error('Falta la playa ' + k + ' en enfrente.json');
  const l = r.recta.extranjera;
  const [tit, sub] = DEST[k] || [nombre(l.iso).toUpperCase(), ''];
  const par = r.paralelo && r.paralelo.extranjera;
  playas[k] = {
    nombre: PL[k].nombre, p: PL[k].p, orilla: r.orilla, rumbo: r.rumbo, km: l.km,
    llega: { pos: l.pos, iso: l.iso, tit, sub },
    roces: (r.roces || []).filter((x) => x.dist < 45 && x.iso !== PL[k].p).map((x) => ({ km: x.km, dist: x.dist, pos: x.pos, linea: x.linea, iso: x.iso, isla: x.isla_km2, nombre: nombreRoce(x) })),
    paralelo: par ? { km: par.km, pos: par.pos, iso: par.iso, sgn: r.rumbo < 180 ? 1 : -1 } : null,
    parches: Object.values(r.parches || {}),
  };
}
const banderas = new Set(['mx', 'gt', 'sv', 'hn', 'ni', 'cr', 'pa', 'cu', 'do', 'pr', 've', 'co', 'ec', 'pe', 'bo', 'py', 'cl', 'ar', 'uy', 'es', 'gq']);
for (const p of Object.values(playas)) { banderas.add(p.p); banderas.add(p.llega.iso); for (const x of p.roces) if (x.iso) banderas.add(x.iso); if (p.paralelo) banderas.add(p.paralelo.iso); }
const nombres = {};
for (const iso of banderas) nombres[iso] = nombre(iso);
// rótulos de los países grandes (para orientarse en el globo)
const ROTULOS = ['br', 'us', 'ca', 'ru', 'cn', 'au', 'in', 'ar', 'mx', 'pe', 'co', 'cl', 'za', 'dz', 'cd', 'sa', 'jp', 'id', 'nz', 'aq', 'gl', 'kz', 'mn', 'ir', 'eg', 'ly', 'ng', 'et', 'es', 'fr', 'ph', 'bo', 've', 'ec', 'mg', 'om', 'pg', 'tr', 'ma', 'sn', 'cu'];
const rotulos = ROTULOS.map((iso) => ({ iso, n: nombre(iso).toUpperCase(), pos: iso === 'aq' ? [0, -80] : iso === 'us' ? [-99, 39] : iso === 'ru' ? [95, 62] : iso === 'ca' ? [-105, 58] : iso === 'cl' ? [-71, -30] : iso === 'nz' ? [174, -41] : [wc[iso].latlng[1], wc[iso].latlng[0]] }));

const datos = { playas, nombres, num2iso, rotulos };
fs.writeFileSync(path.join(WEB, `${PROY}-datos.json`), JSON.stringify(datos));

// ------------------------------------------------------------ línea de tiempo
const voz = Object.fromEntries(VOZ.segs.map((s) => [s.id, s]));
const segs = [];
const PAUSA_N = 0.24, PAUSA_C = 0.18;
let t = 0.6;
for (const s of G.segmentos) {
  const v = voz[s.id];
  if (!v) throw new Error(`Falta la voz de ${s.id} (ejecuta: PROYECTO=enfrente /opt/cbx/bin/python caben/voz_qwen.py)`);
  if (v.texto && v.texto !== s.texto) throw new Error(`La voz de ${s.id} es de un texto anterior: vuelve a ejecutar npm run enfrente:voz`);
  const prev = segs[segs.length - 1];
  const t0 = prev ? prev.t1 + (s.q === 'n' && prev.q === 'n' ? PAUSA_N : PAUSA_C) + (s.pre || 0) : t;
  segs.push({ id: s.id, q: s.q, t0: +t0.toFixed(3), t1: +(t0 + v.dur).toFixed(3), audio: v.archivo, texto: s.texto, toks: s.texto.match(/\S+/g), pal: v.palabras, boca: v.boca });
}
const segPor = Object.fromEntries(segs.map((s) => [s.id, s]));
// Anclas: '^', '$', 'sNN^', 'sNN$', 'palabra' (en el mismo segmento) o 'sNN:palabra'
function ancla(seg, en, d = 0) {
  if (en === '^') return seg.t0 + d;
  if (en === '$') return seg.t1 + d;
  let m = /^(s\d+)([\^$])$/.exec(en);
  if (m) { const s2 = segPor[m[1]]; return (m[2] === '^' ? s2.t0 : s2.t1) + d; }
  m = /^(s\d+):(.+)$/.exec(en);
  if (m) return ancla(segPor[m[1]], m[2], d);
  const a = norm(en);
  for (let i = 0; i < seg.toks.length; i++) if (norm(seg.toks[i]) === a) return seg.t0 + seg.pal[i].t0 + d;
  for (let i = 0; i < seg.toks.length; i++) if (norm(seg.toks[i]).startsWith(a)) return seg.t0 + seg.pal[i].t0 + d;
  throw new Error(`Ancla «${en}» no encontrada en ${seg.id}`);
}
const r3 = (x) => +x.toFixed(3);
const ACC = [];
for (const s of G.segmentos) {
  const seg = segPor[s.id];
  for (const a of s.acc || []) {
    const r = { ...a, seg: s.id };
    r.t = r3(ancla(seg, a.en || '^', a.d || 0));
    // los viajes que empiezan con la frase despegan ya en la pausa de antes
    if (a.a === 'viaje' && /\^$/.test(a.en || '^')) { const s0 = G.segmentos.find((x) => x.id === ((a.en || '^').replace('^', '') || s.id)); r.t = r3(r.t - (s0.pre || 0)); }
    if (a.en2) r.t2 = r3(ancla(seg, a.en2, a.d2 || 0));
    if (a.hasta) r.th = r3(ancla(seg, a.hasta));
    if (a.tmapa) r.tm = r3(ancla(seg, a.tmapa));
    if (a.items) r.items = a.items.map((it) => { const t0 = ancla(seg, it.en); return { k: it.k, t: r3(t0), t2: r3(Math.max(ancla(seg, it.en2), t0 + 0.7)) }; });
    if (a.marcas) r.marcas = a.marcas.map((x) => ({ ...x, t: r3(ancla(seg, x.en)) }));
    if (a.items) { r.t = Math.min(r.t, ...r.items.map((x) => x.t)); }
    ACC.push(r);
  }
}
ACC.sort((a, b) => a.t - b.t);

// la curva del mapa plano va con su mapa
for (const c of ACC.filter((a) => a.a === 'curva')) {
  const m = [...ACC].reverse().find((a) => a.a === 'mapa' && a.t <= c.t);
  m.tc = c.t;
}
// viajes: fotogramas clave (segundo, km) para que la línea pase por cada sitio cuando la voz lo dice
const DESPEGA = 0.55;
for (const a of ACC.filter((x) => x.a === 'viaje' || x.a === 'adelanto')) {
  const p = playas[a.k];
  const fin = a.b ?? p.km;
  const tA = a.a === 'viaje' ? a.t + DESPEGA : a.t + 0.15;
  const kf = [[tA, a.a0 || 0]];
  for (const m of (a.marcas || []).slice().sort((x, y) => x.t - y.t)) {
    const prev = kf[kf.length - 1];
    if (m.t < prev[0] + 0.35 || m.km <= prev[1] || m.km >= fin || m.t > a.t2 - 0.35) continue;
    const roce = p.roces.find((x) => Math.abs(x.km - m.km) < 120 && !(a.lentos || []).includes(x.km));
    if (roce) {
      // despacio al pasar junto a la isla (la cámara se acerca)
      (a.lentos = a.lentos || []).push(roce.km);
      const dk = Math.min(14, (m.km - prev[1]) * 0.05);
      if (m.t - 0.35 > prev[0] + 0.2) kf.push([r3(m.t - 0.35), roce.km - dk]);
      kf.push([r3(m.t + 0.35), roce.km + dk]);
    } else kf.push([m.t, m.km]);
  }
  const tl = Math.max(a.t2, kf[kf.length - 1][0] + 0.4);
  kf.push([r3(tl), fin]);
  a.kf = kf;
  a.tl = r3(tl);
}
// en pantalla: los casi choques que cuenta la voz y, de los demás, solo los muy ajustados y aparte
for (const [k, p] of Object.entries(playas)) {
  const contados = new Set(ACC.filter((a) => a.k === k).flatMap((a) => [...(a.lentos || []), ...(a.a === 'foco' ? [p.roces[a.roce].km] : [])]));
  const foco = ACC.find((a) => a.a === 'foco' && a.k === k), rf = foco && p.roces[foco.roce];
  p.roces = p.roces.filter((r) => contados.has(r.km) || (r.dist < 8 && r.iso !== p.llega.iso && r.km < p.km - 800 && ![...contados].some((c) => Math.abs(c - r.km) < 1500)));
  if (foco) foco.roce = p.roces.indexOf(rf);
}
fs.writeFileSync(path.join(WEB, `${PROY}-datos.json`), JSON.stringify(datos));
// récord: cada llegada que supera a la anterior
const llegadas = [];
for (const a of ACC) {
  if (a.a === 'viaje') llegadas.push({ t: a.tl, k: a.k, km: playas[a.k].km });
  if (a.a === 'racha') for (const it of a.items) llegadas.push({ t: it.t2, k: it.k, km: playas[it.k].km });
}
llegadas.sort((a, b) => a.t - b.t);
const records = [];
let max = 0;
for (const l of llegadas) if (l.km > max) { max = l.km; records.push(l); }
// el ranking: momento de cada nombre
for (const a of ACC.filter((x) => x.a === 'ranking')) {
  const seg = segPor[a.seg];
  const PAL = { acapulco: 'Acapulco', arica: 'Arica', vina: 'Viña', sanjuansur: 'Nicaragua', montanita: 'Ecuador' };
  a.ts = a.ks.map((k) => r3(ancla(seg, PAL[k] || playas[k].nombre.split(' ')[0])));
}
const FINAL = 5.5;
const total = r3(segs[segs.length - 1].t1 + FINAL);

// ------------------------------------------------------------ subtítulos y bocadillos
const subs = [];
for (const s of segs) {
  if (s.q !== 'n') continue;
  let cur = [];
  const cierra = () => { if (cur.length) subs.push({ t0: cur[0].t0, t1: cur[cur.length - 1].t1, words: cur }); cur = []; };
  s.toks.forEach((w, i) => {
    const len = cur.reduce((n, x) => n + x.w.length + 1, 0);
    if (cur.length && len + w.length > 38) cierra();
    cur.push({ w, t0: r3(s.t0 + s.pal[i].t0), t1: r3(s.t0 + s.pal[i].t1) });
    if (/[.?!…:]$/.test(w) && len + w.length > 12) cierra();
  });
  cierra();
}
for (let i = 0; i < subs.length; i++) {
  const sig = subs[i + 1];
  subs[i].t1 = r3(Math.min(subs[i].t1 + 0.35, sig ? sig.t0 : 1e9));
}
const bocadillos = segs.filter((s) => s.q !== 'n').map((s) => ({ q: s.q, t0: s.t0, t1: s.t1, texto: s.texto, boca: s.boca }));

const linea = { total, segs: segs.map(({ id, q, t0, t1, audio }) => ({ id, q, t0, t1, audio })), subs, bocadillos, acc: ACC, records };
fs.writeFileSync(path.join(WEB, `${PROY}-linea.json`), JSON.stringify(linea));
console.log(`total ${total.toFixed(1)} s, ${segs.length} segmentos, ${ACC.length} acciones, ${Object.keys(playas).length} playas`);
console.log('récords:', records.map((r) => `${r.k} ${r.km}`).join(' → '));
