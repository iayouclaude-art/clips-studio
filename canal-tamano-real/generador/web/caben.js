'use strict';
// Motor del vídeo «¿Cuántos países caben dentro de México?».
// DIBUJA(t) pinta el fotograma del segundo t a partir de caben-datos.json y caben-linea.json.
// Coordenadas: «base» = proyección cónica de igual área fija (1 unidad = 6,371 km); la cámara solo escala y desplaza.

const W = 1920, H = 1080;
const cv = document.getElementById('c');
const ctx = cv.getContext('2d');
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;
const E = {
  io: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
  out: (t) => 1 - Math.pow(1 - t, 3),
  in: (t) => t * t * t,
  back: (t) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); },
};
const fmt = (n) => (n > 0 && n < 10 && Math.round(n) !== n ? n.toFixed(2).replace('.', ',') : String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.'));
const pctTxt = (x) => { const v = x * 100; return (v >= 99.5 && v < 100 ? v.toFixed(2) : v.toFixed(1)).replace('.', ',') + ' %'; };
const NORM = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9ñ]/g, '');
const hash = (s) => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return (h >>> 0) / 4294967295; };
const alfa = (t, t0, t1, fi = 0.25, fo = 0.3) => Math.min(clamp((t - t0) / fi), 1 - clamp((t - t1) / fo));

const COL = {
  mar0: '#9bd6f7', mar1: '#62b2e8', tierra: '#f5edd6', borde: '#b5ad97', mx: '#fffdf8',
  tinta: '#1b2430', verde: '#1fbf5b', rojo: '#ef3b3b', amar: '#ffc928', azul: '#2f7de1',
};
const FUENTE = (peso, px) => `${peso} ${px}px Montserrat`;
const LILITA = (px) => `400 ${px}px "Lilita One"`;

let D, L;
const FL = {};
let MXP, TIERRA, GRID, VISDE, MXC, K0, MAR;
const SAFE = { x: 760, y: 548 };
const CAMS = [];
const ACTS = [];          // apariciones de personajes
const FOCO = [];          // tarjeta del país actual
const EVENTOS = [];       // sonidos para la mezcla
let VACIAS = [];
const A = {};             // acciones por tipo

// ---------------------------------------------------------------- carga
function cargaBandera(k) {
  return new Promise((res) => {
    const im = new Image();
    im.onload = () => { const c = document.createElement('canvas'); c.width = 480; c.height = 360; c.getContext('2d').drawImage(im, 0, 0, 480, 360); FL[k] = c; res(); };
    im.onerror = () => res();
    im.src = `flags/${k}.svg`;
  });
}
async function INICIA() {
  [D, L] = await Promise.all([fetch('caben-datos.json').then((r) => r.json()), fetch('caben-linea.json').then((r) => r.json())]);
  await Promise.all([document.fonts.load(LILITA(40)), document.fonts.load(FUENTE(800, 40)), document.fonts.load(FUENTE(900, 40))]);
  await Promise.all(Object.keys(D.paises).map(cargaBandera));
  const q0 = new URLSearchParams(location.search);
  if (q0.has('arte')) await Promise.all(FAVORITOS.filter((k) => !FL[k]).map(cargaBandera));
  prepara();
  window.TOTAL = L.total;
  window.EVENTOS = EVENTOS;
  window.LISTO = true;
  const q = new URLSearchParams(location.search);
  if (q.has('t')) DIBUJA(+q.get('t'));
  if (q.has('mini')) miniatura(q.get('mini'));
  if (q.has('arte')) arte(q.get('arte'));
}
window.DIBUJA = DIBUJA;

// ---------------------------------------------------------------- geometría auxiliar
const HEXV = Array.from({ length: 6 }, (_, k) => { const a = Math.PI / 6 + (k * Math.PI) / 3; return [Math.cos(a), Math.sin(a)]; });
function hexPath(p, x, y, s) { p.moveTo(x + s * HEXV[0][0], y + s * HEXV[0][1]); for (let k = 1; k < 6; k++) p.lineTo(x + s * HEXV[k][0], y + s * HEXV[k][1]); p.closePath(); }
function hexCtx(x, y, s) { ctx.beginPath(); hexPath(ctx, x, y, s); }
function cubre(img, x0, y0, x1, y1, c = ctx) {
  const w = x1 - x0, h = y1 - y0, s = Math.max(w / 480, h / 360);
  c.drawImage(img, (x0 + x1) / 2 - 240 * s, (y0 + y1) / 2 - 180 * s, 480 * s, 360 * s);
}
function rr(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }

// ---------------------------------------------------------------- preparación
function prepara() {
  MXP = new Path2D(D.mx.path);
  TIERRA = new Path2D();
  for (const s of D.tierra) TIERRA.addPath(new Path2D(s));
  GRID = new Path2D();
  for (const [x, y] of D.mx.vis) hexPath(GRID, x, y, D.lado);
  VISDE = D.mx.celdas.map(() => []);
  for (const v of D.mx.vis) VISDE[v[2]].push(v);
  for (const p of Object.values(D.paises)) {
    if (!p.forma) continue;
    const f = p.forma, b = f.bbox;
    f.P = new Path2D(f.path); f.cx = (b[0] + b[2]) / 2; f.cy = (b[1] + b[3]) / 2; f.w = b[2] - b[0]; f.h = b[3] - b[1];
  }
  const b = D.mx.bbox;
  MXC = [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2];
  K0 = Math.min(1290 / (b[2] - b[0]), 840 / (b[3] - b[1]));
  for (const a of L.acc) (A[a.a] = A[a.a] || []).push(a);
  VACIAS = [...L.vacias].sort((x, y) => x - y);

  // mar con olas suaves (fijo)
  MAR = document.createElement('canvas'); MAR.width = W; MAR.height = H;
  const m = MAR.getContext('2d');
  const g = m.createLinearGradient(0, 0, 0, H); g.addColorStop(0, COL.mar0); g.addColorStop(1, COL.mar1);
  m.fillStyle = g; m.fillRect(0, 0, W, H);
  m.strokeStyle = 'rgba(255,255,255,0.13)'; m.lineWidth = 3; m.lineCap = 'round';
  for (let y = 30; y < H; y += 54) for (let x = (y / 54) % 2 ? 0 : 60; x < W; x += 120) {
    m.beginPath(); m.moveTo(x, y); m.quadraticCurveTo(x + 14, y - 9, x + 28, y); m.quadraticCurveTo(x + 42, y + 9, x + 56, y); m.stroke();
  }

  // cámara
  CAMS.push({ t: 0, z: 0.84, dx: 0.07, dy: 0.1, dur: 0.01 });
  for (const a of A.cam || []) CAMS.push({ t: a.t, z: a.zoom, dx: a.dx || 0, dy: a.dy || 0, dur: a.dur || 1.2 });
  CAMS.sort((x, y) => x.t - y.t);
  let prev = null;
  for (const c of CAMS) { c.from = prev ? evalCam(prev, c.t) : { z: c.z, dx: c.dx, dy: c.dy }; prev = c; }

  // colocaciones
  for (const pl of L.llenado) {
    pl.cells = []; for (let i = pl.k0; i < pl.k1; i++) pl.cells.push(i);
    const n = pl.cells.length;
    pl.epoch = VACIAS.filter((v) => v <= pl.t).length;
    if (pl.modo === 'forma') {
      pl.tDis = pl.t + 0.5;
      pl.land = pl.cells.map((c, j) => pl.tDis + 0.1 + 0.7 * (n > 1 ? j / (n - 1) : 0) + 0.4);
      pl.tEnd = n ? pl.land[n - 1] : pl.t + 1.1;
      pl.tIni = n ? pl.land[0] : pl.tEnd;
    } else {
      pl.tLaunch = pl.t - 0.55; pl.tHit = pl.t;
      pl.land = pl.cells.map((c, j) => pl.tHit + 0.03 + 0.22 * (n > 1 ? j / (n - 1) : 0));
      pl.tEnd = n ? pl.land[n - 1] : pl.tHit;
      pl.tIni = pl.tHit;
    }
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, sx = 0, sy = 0;
    pl.full = new Path2D();
    for (const c of pl.cells) {
      const [cx, cy] = D.mx.celdas[c]; sx += cx; sy += cy;
      for (const [x, y] of VISDE[c]) { hexPath(pl.full, x, y, D.lado * 1.03); x0 = Math.min(x0, x - D.lado); y0 = Math.min(y0, y - D.lado); x1 = Math.max(x1, x + D.lado); y1 = Math.max(y1, y + D.lado); }
    }
    if (n) { pl.bb = [x0, y0, x1, y1]; pl.T = [sx / n, sy / n]; }
    else { const c = D.mx.celdas[Math.min(pl.k0, D.mx.celdas.length - 1)]; pl.T = c; pl.bb = [c[0] - D.lado, c[1] - D.lado, c[0] + D.lado, c[1] + D.lado]; }
    // sonidos
    if (pl.modo === 'forma') { EVENTOS.push({ t: pl.t, tipo: 'whoosh', vol: 0.7 }); if (n) EVENTOS.push({ t: pl.tIni, tipo: 'hexes', n, dur: pl.tEnd - pl.tIni }); EVENTOS.push({ t: pl.tEnd + 0.05, tipo: 'ding' }); }
    else { EVENTOS.push({ t: pl.tHit, tipo: 'pop', vol: clamp(0.35 + n * 0.04, 0.35, 0.9), tono: hash(pl.p) }); }
    FOCO.push({ t: pl.modo === 'forma' ? pl.tEnd : pl.tHit, p: pl.p, estado: 'si' });
  }

  // personajes (apariciones)
  const cur = {};
  const ordenadas = [...L.acc].sort((a, b) => a.t - b.t);
  for (const a of ordenadas) {
    if (a.a === 'entra') { const ap = { p: a.p, tIn: a.t, tOut: 1e9 }; ACTS.push(ap); cur[a.p] = ap; EVENTOS.push({ t: a.t, tipo: 'whoosh', vol: 0.6 }); FOCO.push({ t: a.t, p: a.p, estado: '?' }); }
    if (a.a === 'cae') {
      const ap = cur[a.p] || (ACTS.push({ p: a.p, tIn: a.t - 0.8, tOut: 1e9 }), ACTS[ACTS.length - 1]);
      ap.pl = L.llenado.find((x) => x.p === a.p && Math.abs(x.t - a.t) < 1e-3);
      ap.tCae = a.t; ap.tOut = ap.pl.tEnd + 0.1; cur[a.p] = null;
    }
    if (a.a === 'rebota') {
      const ap = cur[a.p] || (ACTS.push({ p: a.p, tIn: a.t - 0.8, tOut: 1e9 }), ACTS[ACTS.length - 1]);
      ap.tReb = a.t; ap.sobra = a.sobra; ap.lleno = a.lleno;
      if (!a.queda) { ap.tSale = a.t + 2.5; ap.tOut = ap.tSale + 0.8; cur[a.p] = null; }
      EVENTOS.push({ t: a.t + 0.42, tipo: 'boing' }, { t: a.t + 0.55, tipo: 'buzzer' });
      FOCO.push({ t: a.t + 0.55, p: a.p, estado: 'no', sobra: a.sobra });
    }
    if (a.a === 'sale') { const ap = cur[a.p]; if (ap) { ap.tSale = a.t; ap.tOut = a.t + 0.8; cur[a.p] = null; EVENTOS.push({ t: a.t, tipo: 'whoosh', vol: 0.5 }); } }
    if (a.a === 'rapido') {
      ACTS.push({ p: a.p, tIn: a.t - 0.55, rapido: true, tReb: a.t - 0.5, sobra: a.sobra, lleno: a.lleno, tSale: a.t + 0.85, tOut: a.t + 1.6 });
      EVENTOS.push({ t: a.t - 0.5, tipo: 'whoosh', vol: 0.45 }, { t: a.t + 0.05, tipo: 'buzzer', vol: 0.6 });
      FOCO.push({ t: a.t, p: a.p, estado: 'no', sobra: a.sobra });
    }
  }
  FOCO.sort((a, b) => a.t - b.t);

  // otros sonidos
  for (const a of A.vacia || []) EVENTOS.push({ t: a.t, tipo: 'sweep' });
  for (const a of A.ronda || []) EVENTOS.push({ t: a.t - 0.7, tipo: 'riser' }, { t: a.t + 0.12, tipo: 'hit' });
  for (const a of A.tarjeta || []) EVENTOS.push({ t: a.t, tipo: 'pop', vol: 0.6 });
  for (const a of A.sello || []) EVENTOS.push({ t: a.t + 0.25, tipo: 'stamp' });
  for (const a of A.preview || []) EVENTOS.push({ t: a.t, tipo: 'hexes', n: 40, dur: 1.3 });
  for (const a of A.apuesta || []) EVENTOS.push({ t: a.t, tipo: 'pop', vol: 0.6 }, { t: a.t2, tipo: 'pop', vol: 0.6 }, { t: a.t3, tipo: 'pop', vol: 0.7 });
  for (const a of A.grid || []) EVENTOS.push({ t: a.t, tipo: 'shimmer' });
  for (const a of A.conteo || []) EVENTOS.push({ t: a.t, tipo: 'ding' });
  for (const a of A.marcador || []) EVENTOS.push({ t: a.t, tipo: 'pop', vol: 0.4 });
  for (const a of A.resultado || []) EVENTOS.push({ t: a.t, tipo: 'fanfare' });
  for (const a of A.final || []) EVENTOS.push({ t: a.t, tipo: 'hit' });
  for (const a of A.suscribe || []) EVENTOS.push({ t: a.t + 0.5, tipo: 'click' });
  for (const a of A.titulo || []) EVENTOS.push({ t: a.t, tipo: 'hit' });
  for (const a of A.tachados || []) { a.tx = tiemposNombres(a.paises, a.t, a.th); for (const tt of a.tx) EVENTOS.push({ t: tt, tipo: 'equis' }); }
  for (const a of A.resultado || []) a.filas = tiemposPalabras(['veintiseis', 'dieciseis', 'quince', 'quince', 'once', 'quintana'], a.t, a.th);
  EVENTOS.sort((a, b) => a.t - b.t);
}

function tiemposPalabras(lista, t0, t1) {
  const ws = L.subs.flatMap((s) => s.words).filter((w) => w.t0 >= t0 - 0.05 && w.t0 <= t1 + 0.05);
  const out = []; let j = 0;
  for (const nom of lista) {
    let tt = null;
    for (; j < ws.length; j++) if (NORM(ws[j].w).startsWith(nom)) { tt = ws[j].t0; j++; break; }
    out.push(tt ?? (out.length ? out[out.length - 1] + 0.6 : t0));
  }
  return out;
}
function tiemposNombres(ps, t0, t1) { return tiemposPalabras(ps.map((p) => NORM(D.paises[p].nombre.split(' ')[0])), t0, t1 ?? t0 + 10); }

// ---------------------------------------------------------------- cámara
function evalCam(c, t) {
  const u = E.io(clamp((t - c.t) / c.dur));
  return { z: Math.exp(lerp(Math.log(c.from.z), Math.log(c.z), u)), dx: lerp(c.from.dx, c.dx, u), dy: lerp(c.from.dy, c.dy, u) };
}
function camara(t) {
  let c = CAMS[0];
  for (const x of CAMS) { if (x.t <= t) c = x; else break; }
  const v = evalCam(c, t);
  const k = K0 * v.z;
  const sx = SAFE.x + v.dx * W, sy = SAFE.y + v.dy * H;
  return { k, z: v.z, tx: sx - k * MXC[0], ty: sy - k * MXC[1] };
}
const aPant = (p, C) => [p[0] * C.k + C.tx, p[1] * C.k + C.ty];

// ---------------------------------------------------------------- caras
function parpadeo(t, sem) {
  const per = 2.8 + sem * 2.2, ph = (t + sem * 7.3) % per;
  return ph < 0.14 ? Math.sin((ph / 0.14) * Math.PI) : 0;
}
// est: { mira:[dx,dy], boca:0..1|null, tipo:'feliz'|'nervioso'|'apretado'|'enfado'|'triste'|'sorpresa', sem }
function cara(x, y, s, t, est = {}) {
  const sem = est.sem ?? 0.3;
  const bl = parpadeo(t, sem);
  const tipo = est.tipo || 'feliz';
  const mira = est.mira || [Math.sin(t * 0.7 + sem * 9) * 0.3, 0.1];
  const ex = s * 0.56, re = s * 0.5;
  ctx.save();
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  if (est.rubor !== false) {
    ctx.fillStyle = 'rgba(255,110,140,0.45)';
    for (const sx of [-1, 1]) { ctx.beginPath(); ctx.ellipse(x + sx * s * 1.05, y + s * 0.62, s * 0.26, s * 0.15, 0, 0, Math.PI * 2); ctx.fill(); }
  }
  for (const sx of [-1, 1]) {
    const cx = x + sx * ex;
    const ry = re * (1 - 0.92 * bl) * (tipo === 'apretado' ? 0.8 : 1);
    ctx.fillStyle = '#fff'; ctx.strokeStyle = '#151a22'; ctx.lineWidth = Math.max(2, s * 0.1);
    ctx.beginPath(); ctx.ellipse(cx, y, re * 0.86, Math.max(ry, s * 0.04), 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    if (bl < 0.6) {
      const pr = re * (tipo === 'sorpresa' ? 0.3 : 0.42);
      const px = cx + clamp(mira[0], -1, 1) * re * 0.36, py = y + clamp(mira[1], -1, 1) * ry * 0.36;
      ctx.save(); ctx.beginPath(); ctx.ellipse(cx, y, re * 0.86, ry, 0, 0, Math.PI * 2); ctx.clip();
      ctx.fillStyle = '#151a22'; ctx.beginPath(); ctx.arc(px, py, pr, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(px - pr * 0.35, py - pr * 0.38, pr * 0.33, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    // cejas
    if (tipo === 'enfado' || tipo === 'nervioso' || tipo === 'apretado' || tipo === 'triste') {
      const inc = tipo === 'enfado' ? 0.38 : tipo === 'apretado' ? 0.2 : -0.3;
      ctx.strokeStyle = '#151a22'; ctx.lineWidth = Math.max(2.5, s * 0.13);
      ctx.beginPath();
      ctx.moveTo(cx - sx * re * 0.75, y - re * 1.05 - sx * 0 + (tipo === 'enfado' ? -inc * s * 0.25 : 0));
      ctx.lineTo(cx + sx * re * 0.55, y - re * 1.05 + inc * s * 0.35 * (tipo === 'enfado' ? 1 : -1) * -1);
      ctx.stroke();
    }
  }
  // boca
  const my = y + s * 0.78;
  ctx.strokeStyle = '#151a22'; ctx.lineWidth = Math.max(2, s * 0.1);
  if (est.boca != null && est.boca > 0.05) {
    const o = clamp(est.boca);
    const bw = s * 0.42, bh = s * (0.1 + 0.42 * o);
    ctx.fillStyle = '#6b1520';
    ctx.beginPath(); ctx.ellipse(x, my + bh * 0.3, bw, bh, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.save(); ctx.beginPath(); ctx.ellipse(x, my + bh * 0.3, bw, bh, 0, 0, Math.PI * 2); ctx.clip();
    ctx.fillStyle = '#ff6f7f'; ctx.beginPath(); ctx.ellipse(x, my + bh * 1.05, bw * 0.7, bh * 0.55, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  } else if (tipo === 'apretado') {
    const bw = s * 0.62, bh = s * 0.3;
    rr(x - bw, my - bh * 0.3, bw * 2, bh, bh * 0.4); ctx.fillStyle = '#fff'; ctx.fill(); ctx.stroke();
    ctx.lineWidth = Math.max(1.5, s * 0.06);
    ctx.beginPath(); ctx.moveTo(x - bw, my + bh * 0.2); ctx.lineTo(x + bw, my + bh * 0.2);
    for (let k = -2; k <= 2; k++) { ctx.moveTo(x + (k * bw) / 3, my - bh * 0.3); ctx.lineTo(x + (k * bw) / 3, my + bh * 0.7); }
    ctx.stroke();
  } else if (tipo === 'nervioso' || tipo === 'triste') {
    ctx.beginPath();
    for (let k = 0; k <= 12; k++) { const u = k / 12; const xx = x - s * 0.45 + u * s * 0.9; const yy = my + Math.sin(u * Math.PI * 3) * s * 0.06 + (tipo === 'triste' ? -Math.sin(u * Math.PI) * s * 0.12 : 0); k ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); }
    ctx.stroke();
  } else if (tipo === 'enfado') {
    ctx.beginPath(); ctx.arc(x, my + s * 0.28, s * 0.36, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
  } else if (tipo === 'sorpresa') {
    ctx.fillStyle = '#6b1520'; ctx.beginPath(); ctx.ellipse(x, my + s * 0.08, s * 0.17, s * 0.22, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  } else {
    ctx.beginPath(); ctx.arc(x, my - s * 0.12, s * 0.38, Math.PI * 0.18, Math.PI * 0.82); ctx.stroke();
  }
  if (est.sudor) {
    const sy = y - s * 0.95 + ((t * 0.9) % 1) * s * 0.5;
    ctx.fillStyle = '#7fd3ff'; ctx.strokeStyle = '#2b7fb8'; ctx.lineWidth = Math.max(1.5, s * 0.06);
    ctx.beginPath(); ctx.moveTo(x + s * 1.35, sy - s * 0.32);
    ctx.quadraticCurveTo(x + s * 1.6, sy + s * 0.05, x + s * 1.35, sy + s * 0.12); ctx.quadraticCurveTo(x + s * 1.1, sy + s * 0.05, x + s * 1.35, sy - s * 0.32);
    ctx.fill(); ctx.stroke();
  }
  ctx.restore();
}

// ---------------------------------------------------------------- dibujos de países
// Forma a tamaño real con bandera, contorno y sombra. (x,y) = centro de la caja en pantalla.
function forma(p, x, y, k, t, o = {}) {
  const f = D.paises[p].forma;
  const esc = o.esc ?? 1, rot = o.rot || 0, a = o.alfa ?? 1;
  if (a <= 0.01) return [x, y, 20];
  ctx.save();
  ctx.globalAlpha = a;
  ctx.translate(x, y); ctx.rotate(rot); ctx.scale(k * esc, k * esc * (o.sq || 1)); ctx.translate(-f.cx, -f.cy);
  const lw = 1 / (k * esc);
  ctx.save(); ctx.translate(5 * lw, 8 * lw); ctx.fillStyle = 'rgba(20,30,50,0.28)'; ctx.fill(f.P); ctx.restore();
  ctx.save(); ctx.clip(f.P);
  if (FL[p]) cubre(FL[p], f.bbox[0], f.bbox[1], f.bbox[2], f.bbox[3]); else { ctx.fillStyle = '#ccc'; ctx.fill(f.P); }
  if (o.rojo) { ctx.fillStyle = `rgba(239,59,59,${o.rojo})`; ctx.fillRect(f.bbox[0], f.bbox[1], f.w, f.h); }
  ctx.restore();
  ctx.lineJoin = 'round'; ctx.strokeStyle = '#151a22'; ctx.lineWidth = 3.2 * lw; ctx.stroke(f.P);
  ctx.restore();
  if (o.cara !== false) {
    const cx = x + ((f.cara[0] - f.cx) * Math.cos(rot) - (f.cara[1] - f.cy) * Math.sin(rot)) * k * esc;
    const cy = y + ((f.cara[0] - f.cx) * Math.sin(rot) + (f.cara[1] - f.cy) * Math.cos(rot)) * k * esc;
    const s = clamp(f.r * k * esc * 0.13, 15, 44);
    ctx.save(); ctx.globalAlpha = a; cara(cx, cy, s, t, o.est || {}); ctx.restore();
    return [cx, cy, s];
  }
  return [x, y, 20];
}
// Bola con bandera (países diminutos o fila de espera).
function bola(p, x, y, r, t, o = {}) {
  const a = o.alfa ?? 1;
  if (a <= 0.01 || r < 1) return;
  ctx.save(); ctx.globalAlpha = a;
  ctx.fillStyle = 'rgba(20,30,50,0.25)'; ctx.beginPath(); ctx.ellipse(x + r * 0.08, y + r * 0.95, r * 0.8, r * 0.18, 0, 0, Math.PI * 2); ctx.fill();
  ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.clip();
  if (FL[p]) cubre(FL[p], x - r * 1.2, y - r, x + r * 1.2, y + r);
  const g = ctx.createRadialGradient(x - r * 0.4, y - r * 0.5, r * 0.1, x, y, r * 1.1);
  g.addColorStop(0, 'rgba(255,255,255,0.35)'); g.addColorStop(0.5, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(0,0,0,0.22)');
  ctx.fillStyle = g; ctx.fillRect(x - r, y - r, 2 * r, 2 * r);
  if (o.rojo) { ctx.fillStyle = `rgba(239,59,59,${o.rojo})`; ctx.fillRect(x - r, y - r, 2 * r, 2 * r); }
  ctx.restore();
  ctx.strokeStyle = '#151a22'; ctx.lineWidth = Math.max(2, r * 0.07); ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
  if (o.cara !== false && r > 12) cara(x, y - r * 0.12, r * 0.36, t, { ...(o.est || {}), rubor: r > 30 });
  ctx.restore();
}

// ---------------------------------------------------------------- fondo
function fondo(t, C) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.drawImage(MAR, 0, 0);
  ctx.save();
  ctx.setTransform(C.k, 0, 0, C.k, C.tx, C.ty);
  ctx.lineJoin = 'round';
  ctx.strokeStyle = 'rgba(255,255,255,0.32)'; ctx.lineWidth = 16 / C.k; ctx.stroke(TIERRA); ctx.stroke(MXP);
  ctx.fillStyle = COL.tierra; ctx.fill(TIERRA);
  ctx.strokeStyle = COL.borde; ctx.lineWidth = 1.4 / C.k; ctx.stroke(TIERRA);
  ctx.restore();
}

// ---------------------------------------------------------------- México y relleno
const epoca = (t) => VACIAS.filter((v) => v <= t).length;
const tGrid = () => (A.grid ? A.grid[0].t : 1e9);
function mexico(t, C) {
  const tg = tGrid();
  const b = D.mx.bbox;
  ctx.save();
  ctx.setTransform(C.k, 0, 0, C.k, C.tx, C.ty);
  ctx.save(); ctx.translate(6 / C.k, 9 / C.k); ctx.fillStyle = 'rgba(20,30,50,0.22)'; ctx.fill(MXP); ctx.restore();
  ctx.fillStyle = COL.mx; ctx.fill(MXP);
  const af = 1 - clamp((t - tg) / 0.7);
  if (af > 0) { ctx.save(); ctx.globalAlpha = af; ctx.clip(MXP); cubre(FL.mx, b[0], b[1], b[2], b[3]); ctx.restore(); }
  ctx.restore();
}
function rejilla(t, C, alfaMax = 1) {
  const tg = tGrid();
  if (t < tg) return;
  const u = clamp((t - tg - 0.3) / 2.0);
  const b = D.mx.bbox, th = D.mx.eje;
  ctx.save();
  ctx.setTransform(C.k, 0, 0, C.k, C.tx, C.ty);
  ctx.clip(MXP);
  if (u < 1) {
    // barrido en el orden de llenado
    const c = Math.cos(th), s = Math.sin(th);
    const pts = [[b[0], b[1]], [b[2], b[1]], [b[0], b[3]], [b[2], b[3]]].map(([x, y]) => x * c + y * s);
    const lim = lerp(Math.min(...pts) - 20, Math.max(...pts) + 20, E.io(u));
    ctx.beginPath();
    const big = 5000;
    // semiplano x*c + y*s < lim
    const px = lim * c, py = lim * s;
    ctx.moveTo(px - s * big, py + c * big); ctx.lineTo(px + s * big, py - c * big); ctx.lineTo(px + s * big - c * big, py - c * big - s * big); ctx.lineTo(px - s * big - c * big, py + c * big - s * big); ctx.closePath();
    ctx.clip();
  }
  ctx.globalAlpha = alfaMax;
  ctx.strokeStyle = 'rgba(205,70,70,0.55)'; ctx.lineWidth = 1.7 / C.k; ctx.stroke(GRID);
  ctx.restore();
}
function trozo(pl, path, C, dx = 0, dy = 0) {
  ctx.save();
  ctx.translate(dx, dy);
  ctx.clip(path);
  if (FL[pl.p]) cubre(FL[pl.p], pl.bb[0], pl.bb[1], pl.bb[2], pl.bb[3]); else { ctx.fillStyle = '#999'; ctx.fill(path); }
  ctx.restore();
}
function relleno(t, C) {
  const ep = epoca(t);
  ctx.save();
  ctx.setTransform(C.k, 0, 0, C.k, C.tx, C.ty);
  ctx.save();
  ctx.clip(MXP);
  // vista previa (spoiler): mosaico final
  for (const a of A.preview || []) {
    if (t < a.t || t > a.t + a.dur) continue;
    const fin = L.llenado.filter((x) => x.ronda === 4 && x.cells.length);
    const fa = 1 - clamp((t - (a.t + a.dur - 0.4)) / 0.4);
    ctx.globalAlpha = fa;
    fin.forEach((pl, i) => { const ta = a.t + 1.3 * (i / fin.length); if (t >= ta) trozo(pl, pl.full, C); });
    ctx.globalAlpha = 1;
  }
  const activos = L.llenado.filter((pl) => pl.epoch === ep && pl.cells.length && t >= pl.tIni);
  for (const pl of activos) {
    let path = pl.full;
    if (t < pl.tEnd) {
      path = new Path2D();
      pl.cells.forEach((c, j) => { if (t >= pl.land[j]) for (const [x, y] of VISDE[c]) hexPath(path, x, y, D.lado * 1.03); });
    }
    trozo(pl, path, C);
  }
  ctx.restore();
  // vaciado: las celdas salen volando
  for (let e = 0; e < VACIAS.length; e++) {
    const tv = VACIAS[e];
    if (t < tv || t > tv + 1.6) continue;
    for (const pl of L.llenado) {
      if (pl.epoch !== e || !pl.cells.length) continue;
      pl.cells.forEach((c) => {
        const [x, y] = D.mx.celdas[c];
        const r = hash(c * 7 + e);
        const u = clamp((t - tv - r * 0.5) / 0.85);
        if (u >= 1) return;
        const dx = (r - 0.5) * 90 * u, dy = -(160 + r * 120) * E.in(u) / C.k * 2.2;
        ctx.save(); ctx.globalAlpha = 1 - u * u;
        const p = new Path2D(); hexPath(p, x + dx, y + dy, D.lado * (1 - 0.3 * u));
        ctx.clip(p);
        if (FL[pl.p]) cubre(FL[pl.p], pl.bb[0] + dx, pl.bb[1] + dy, pl.bb[2] + dx, pl.bb[3] + dy);
        ctx.restore();
      });
    }
  }
  ctx.restore();
}
// Partículas: hexágonos que vuelan desde la forma hasta su celda.
function particulas(t, C) {
  const ep = epoca(t);
  ctx.save();
  ctx.setTransform(C.k, 0, 0, C.k, C.tx, C.ty);
  for (const pl of L.llenado) {
    if (pl.modo !== 'forma' || pl.epoch !== ep || t < pl.tDis || t > pl.tEnd) continue;
    const f = D.paises[pl.p].forma;
    const n = pl.cells.length;
    const cw = pl.bb[2] - pl.bb[0], ch = pl.bb[3] - pl.bb[1];
    const sx = f ? f.w / cw : 1, sy = f ? f.h / ch : 1;
    pl.cells.forEach((c, j) => {
      const tl = pl.land[j], t0 = tl - 0.4;
      if (t < t0 || t >= tl) return;
      const u = E.io(clamp((t - t0) / 0.4));
      const [ex, ey] = D.mx.celdas[c];
      const ox = pl.T[0] + (ex - pl.T[0]) * sx * 0.85, oy = pl.T[1] + (ey - pl.T[1]) * sy * 0.85;
      const arc = Math.sin(u * Math.PI) * (20 + hash(c) * 25);
      const x = lerp(ox, ex, u), y = lerp(oy, ey, u) - arc;
      const p = new Path2D(); hexPath(p, ex, ey, D.lado * (0.8 + 0.2 * u));
      ctx.save(); ctx.translate(x - ex, y - ey); ctx.clip(p);
      if (FL[pl.p]) cubre(FL[pl.p], pl.bb[0], pl.bb[1], pl.bb[2], pl.bb[3]);
      ctx.restore();
      ctx.save(); ctx.translate(x - ex, y - ey); ctx.strokeStyle = 'rgba(20,25,35,0.6)'; ctx.lineWidth = 1.5 / C.k; ctx.stroke(p); ctx.restore();
    });
  }
  ctx.restore();
}
function contornoMexico(t, C) {
  ctx.save();
  ctx.setTransform(C.k, 0, 0, C.k, C.tx, C.ty);
  ctx.lineJoin = 'round'; ctx.strokeStyle = '#151a22'; ctx.lineWidth = 3 / C.k; ctx.stroke(MXP);
  ctx.restore();
}

// ---------------------------------------------------------------- estado del llenado
function llenoEn(t) {
  const ep = epoca(t);
  let c = 0, n = 0;
  for (const pl of L.llenado) {
    if (pl.epoch !== ep || t < pl.tIni - 0.05) continue;
    const u = pl.tEnd > pl.tIni ? clamp((t - pl.tIni) / (pl.tEnd - pl.tIni)) : 1;
    c += (pl.c1 - pl.c0) * u; n++;
  }
  if (ep > 0) {
    const tv = VACIAS[ep - 1];
    if (t < tv + 0.9) {
      let prev = 0; for (const pl of L.llenado) if (pl.epoch === ep - 1) prev += pl.c1 - pl.c0;
      c += prev * (1 - E.io(clamp((t - tv) / 0.9)));
    }
  }
  return { c, n, f: c / D.mx.area };
}

// ---------------------------------------------------------------- personajes
function staging(ap, C) {
  const f = D.paises[ap.p].forma;
  const w = f ? f.w * C.k : 140, h = f ? f.h * C.k : 140;
  let x = 1150, y = 330;
  x = clamp(x, 40 + w / 2, Math.max(40 + w / 2, 1460 - w / 2));
  y = clamp(y, 40 + h / 2, Math.max(40 + h / 2, 1030 - h / 2));
  return [x, y];
}
function ampliacion(ap, C) {
  const f = D.paises[ap.p].forma;
  if (!f || ap.rapido) return 1;
  const d = Math.max(f.w, f.h) * C.k;
  return d < 240 ? Math.min(5, 240 / d) : 1;
}
function estadoActor(ap, t, C) {
  const S = staging(ap, C);
  const mag = ampliacion(ap, C);
  const M = aPant(MXC, C);
  let x = S[0], y = S[1] + Math.sin(t * 2.6 + hash(ap.p) * 6) * 5, rot = 0, alfa = 1, esc = mag, sq = 1, rojo = 0, zoom = mag > 1.05;
  if (ap.rapido) {
    const from = [W + 400, M[1] - 200];
    const u = clamp((t - ap.tIn) / 0.5);
    x = lerp(from[0], M[0], E.out(u)); y = lerp(from[1], M[1], E.out(u));
  } else {
    const from = [S[0] + 1000, S[1] - 380];
    const u = clamp((t - ap.tIn) / 0.6);
    if (u < 1) { x = lerp(from[0], S[0], E.back(u)); y = lerp(from[1], S[1], E.back(u)); sq = 1 + 0.12 * Math.sin(u * Math.PI); }
  }
  if (ap.tCae != null && t >= ap.tCae) {
    const T = aPant(ap.pl.T, C);
    const u = E.io(clamp((t - ap.tCae) / 0.5));
    x = lerp(S[0], T[0], u); y = lerp(S[1], T[1], u);
    const d = clamp((t - ap.pl.tDis) / 0.55);
    alfa = 1 - d; esc = lerp(mag, 1, u) * (1 - 0.15 * d); sq = 1 - 0.1 * Math.sin(u * Math.PI); zoom = zoom && u < 0.05;
  }
  if (ap.tReb != null && t >= ap.tReb && !ap.rapido) {
    const u = E.io(clamp((t - ap.tReb) / 0.5));
    x = lerp(S[0], M[0], u); y = lerp(S[1], M[1], u); esc = lerp(mag, 1, u); zoom = zoom && u < 0.05;
    if (t > ap.tReb + 0.5) { const j = Math.max(0, 1 - (t - ap.tReb - 0.5) * 3); x += Math.sin(t * 60) * 8 * j; }
  }
  if (ap.tReb != null && t >= ap.tReb + 0.45) rojo = 0.22 + 0.12 * Math.sin((t - ap.tReb) * 9);
  if (ap.tSale != null && t >= ap.tSale) {
    const u = clamp((t - ap.tSale) / 0.75);
    x += E.in(u) * 1500; y -= Math.sin(u * Math.PI * 0.9) * 300 + E.in(u) * 300; rot = E.in(u) * 2.5;
  }
  return { x, y, rot, alfa, esc, sq, rojo, zoom, mag };
}
function hablando(p, t) {
  const b = L.bocadillos.find((x) => x.q === p && t >= x.t0 - 0.05 && t <= x.t1 + 0.1);
  if (!b) return null;
  const i = Math.floor((t - b.t0) * 30);
  return { b, boca: i >= 0 && i < b.boca.length ? b.boca[i] : 0 };
}
const POS = {}; // cabeza de cada personaje en pantalla (para bocadillos y miradas)
function actores(t, C) {
  const vivos = ACTS.filter((ap) => t >= ap.tIn && t <= ap.tOut);
  for (const ap of vivos) {
    const s = estadoActor(ap, t, C);
    const h = hablando(ap.p, t);
    const enojo = ap.tReb != null && t > ap.tReb + 0.45;
    const est = { tipo: enojo ? (ap.rapido ? 'sorpresa' : 'enfado') : 'feliz', boca: h ? h.boca : null, sem: hash(ap.p), mira: [-0.6, 0.3], sudor: enojo };
    let head;
    if (D.paises[ap.p].forma) head = forma(ap.p, s.x, s.y, C.k, t, { rot: s.rot, alfa: s.alfa, esc: s.esc, sq: s.sq, rojo: s.rojo, est });
    else { const r = 70; bola(ap.p, s.x, s.y, r * s.esc, t, { alfa: s.alfa, rojo: s.rojo, est }); head = [s.x, s.y - r * 0.2, r * 0.4]; }
    POS[ap.p] = { x: head[0], y: head[1], s: head[2], t, cx: s.x, cy: s.y };
    if (s.zoom && t > ap.tIn + 0.5) {
      const f = D.paises[ap.p].forma;
      const yy = s.y + f.h * C.k * s.esc / 2 + 30;
      const txt = `AMPLIADO ×${Math.round(s.mag * 10) / 10}`.replace('.', ',');
      ctx.save(); ctx.font = FUENTE(800, 20); const w = ctx.measureText(txt).width + 26;
      rr(s.x - w / 2, yy - 18, w, 34, 17); ctx.fillStyle = 'rgba(255,255,255,0.92)'; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = '#1b2430'; ctx.stroke();
      texto(txt, s.x, yy + 7, FUENTE(800, 20), '#1b2430', { al: 'center' }); ctx.restore();
    }
    // sello NO CABE
    if (ap.tReb != null && t >= ap.tReb + 0.5 && (ap.tSale == null || t < ap.tSale + 0.2)) {
      const u = clamp((t - ap.tReb - 0.5) / 0.25);
      sello(s.x, s.y - 20, ap.rapido ? 0.75 : 1, u, ap.sobra, t);
    }
  }
}
function sello(x, y, esc, u, sobra, t) {
  ctx.save();
  ctx.translate(x, y); ctx.rotate(-0.12); const k = esc * (1.8 - 0.8 * E.out(u)); ctx.scale(k, k);
  ctx.globalAlpha = clamp(u * 2);
  ctx.font = LILITA(96); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round'; ctx.lineWidth = 16; ctx.strokeStyle = '#fff'; ctx.strokeText('¡NO CABE!', 0, 0);
  ctx.fillStyle = COL.rojo; ctx.fillText('¡NO CABE!', 0, 0);
  if (sobra > 0) {
    ctx.font = LILITA(44); ctx.lineWidth = 10; ctx.strokeStyle = '#151a22';
    const txt = `SOBRAN ${fmt(sobra)} km²`;
    ctx.strokeText(txt, 0, 78); ctx.fillStyle = COL.amar; ctx.fillText(txt, 0, 78);
  }
  ctx.restore();
}
// Bolas que vuelan a su hueco (montaje y microestados)
function bolas(t, C) {
  const ep = epoca(t);
  for (const pl of L.llenado) {
    if (pl.modo !== 'bola' || pl.epoch !== ep) continue;
    if (t < pl.tLaunch || t > pl.tHit + 0.35) continue;
    const T = aPant(pl.T, C);
    const enCola = (A.cola && t > A.cola[0].t) ? [1690, 610] : [1300, 120];
    const u = clamp((t - pl.tLaunch) / (pl.tHit - pl.tLaunch));
    const r0 = clamp(22 + Math.sqrt(pl.c1 - pl.c0) * 0.12, 30, 56);
    if (t <= pl.tHit) {
      const x = lerp(enCola[0], T[0], E.io(u)), y = lerp(enCola[1], T[1], E.io(u)) - Math.sin(u * Math.PI) * 160;
      bola(pl.p, x, y, r0 * (1 - 0.25 * u), t, { est: { tipo: 'feliz', sem: hash(pl.p), mira: [-0.5, 0.4] } });
    } else {
      const v = clamp((t - pl.tHit) / 0.35);
      ctx.save(); ctx.globalAlpha = 1 - v; ctx.strokeStyle = '#fff'; ctx.lineWidth = 6 * (1 - v);
      ctx.beginPath(); ctx.arc(T[0], T[1], r0 * (0.6 + 1.4 * v), 0, Math.PI * 2); ctx.stroke();
      for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3 + hash(pl.p); ctx.beginPath(); ctx.moveTo(T[0] + Math.cos(a) * r0 * (0.8 + v), T[1] + Math.sin(a) * r0 * (0.8 + v)); ctx.lineTo(T[0] + Math.cos(a) * r0 * (1.1 + 1.6 * v), T[1] + Math.sin(a) * r0 * (1.1 + 1.6 * v)); ctx.stroke(); }
      ctx.restore();
    }
  }
}

// ---------------------------------------------------------------- cara de México y vecinos
function caraMexico(t, C) {
  const [x, y] = aPant(D.mx.cara, C);
  const s = clamp(52 * C.z, 18, 70);
  const h = hablando('mx', t);
  const { f } = llenoEn(t);
  let tipo = f < 0.55 ? 'feliz' : f < 0.88 ? 'nervioso' : 'apretado';
  if ((A.rebota || []).some((a) => t > a.t + 0.4 && t < a.t + 2.4)) tipo = 'enfado';
  if (t < tGrid()) tipo = 'feliz';
  // mirar al personaje activo
  let mira = [Math.sin(t * 0.6) * 0.4, 0.1];
  const act = ACTS.filter((ap) => t >= ap.tIn && t <= ap.tOut && POS[ap.p] && POS[ap.p].t === t).pop();
  if (act) { const p = POS[act.p]; const dx = p.cx - x, dy = p.cy - y, d = Math.hypot(dx, dy) || 1; mira = [dx / d, dy / d]; }
  cara(x, y, s, t, { tipo, boca: h ? h.boca : null, mira, sem: 0.17, sudor: f > 0.6 && t > tGrid() });
  POS.mx = { x, y, s, t, cx: x, cy: y };
}
function ojosVecinos(t, C) {
  for (const o of D.ojos) {
    const [x, y] = aPant(o.xy, C);
    if (x < -50 || x > W + 50 || y < -50 || y > H + 50) continue;
    const s = clamp(20 * C.z, 9, 26);
    const [mx, my] = aPant(D.mx.cara, C);
    const d = Math.hypot(mx - x, my - y) || 1;
    ctx.save(); ctx.globalAlpha = 0.95;
    cara(x, y, s, t, { mira: [(mx - x) / d, (my - y) / d], sem: hash(o.k), boca: null, rubor: false, tipo: 'feliz' });
    ctx.restore();
  }
}

// ---------------------------------------------------------------- interfaz
function tarjeta(x, y, w, h, o = {}) {
  ctx.save();
  ctx.shadowColor = 'rgba(10,20,40,0.28)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 6;
  rr(x, y, w, h, o.r ?? 20); ctx.fillStyle = o.fondo || 'rgba(255,255,255,0.97)'; ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.lineWidth = 3.5; ctx.strokeStyle = o.borde || '#1b2430'; ctx.stroke();
  ctx.restore();
}
function texto(s, x, y, font, color, o = {}) {
  ctx.save();
  ctx.font = font; ctx.textAlign = o.al || 'left'; ctx.textBaseline = o.base || 'alphabetic';
  if (o.max) { const w = ctx.measureText(s).width; if (w > o.max) { const px = parseFloat(/(\d+(\.\d+)?)px/.exec(font)[1]) * o.max / w; ctx.font = font.replace(/\d+(\.\d+)?px/, px.toFixed(1) + 'px'); } }
  if (o.borde) { ctx.lineJoin = 'round'; ctx.lineWidth = o.bw || 10; ctx.strokeStyle = o.borde; ctx.strokeText(s, x, y); }
  ctx.fillStyle = color; ctx.fillText(s, x, y);
  ctx.restore();
}
function banderita(p, x, y, w, h) {
  ctx.save(); rr(x, y, w, h, 5); ctx.clip(); if (FL[p]) cubre(FL[p], x, y, x + w, y + h); ctx.restore();
  ctx.save(); rr(x, y, w, h, 5); ctx.lineWidth = 2; ctx.strokeStyle = '#1b2430'; ctx.stroke(); ctx.restore();
}
function rondaActual(t) { let r = null; for (const a of A.ronda || []) if (a.t <= t) r = a; return r; }
function visibleDesde(tipo, t) { return A[tipo] && t >= A[tipo][0].t; }

function interfaz(t, C) {
  const tm = A.marcador ? A.marcador[0].t : 1e9;
  const res = A.resultado ? A.resultado[0] : null;
  const ocultaRes = res && t > res.t + 0.2 ? clamp((t - res.t - 0.2) / 0.4) : 0;
  const finA = A.final ? A.final[0] : null;
  // píldora de ronda
  const r = rondaActual(t);
  if (r && t > r.t + 1.6 && !(finA && t > finA.t)) {
    const a = clamp((t - r.t - 1.6) / 0.3);
    ctx.save(); ctx.globalAlpha = a;
    ctx.font = FUENTE(900, 30); const w1 = ctx.measureText(r.n).width; ctx.font = FUENTE(800, 30); const w2 = ctx.measureText(r.titulo).width;
    tarjeta(30, 28, w1 + w2 + 70, 62, { r: 31 });
    rr(36, 34, w1 + 34, 50, 25); ctx.fillStyle = COL.amar; ctx.fill();
    texto(r.n, 53, 70, FUENTE(900, 30), '#1b2430');
    texto(r.titulo, 36 + w1 + 50, 70, FUENTE(800, 30), '#1b2430');
    ctx.restore();
  }
  if (t < tm) return;
  const am = clamp((t - tm) / 0.4) * (1 - ocultaRes) * (finA ? 1 - clamp((t - finA.t) / 0.4) : 1);
  if (am <= 0) return;
  ctx.save(); ctx.globalAlpha = am;
  const slide = (1 - E.out(clamp((t - tm) / 0.5))) * 450;
  ctx.translate(slide, 0);
  // marcador
  const { c, f } = llenoEn(t);
  const nPaises = contarPaises(t);
  const X = 1490, Y = 28, WD = 400;
  tarjeta(X, Y, WD, 262);
  texto('DENTRO DE MÉXICO', X + 24, Y + 44, FUENTE(900, 24), '#1b2430');
  banderita('mx', X + WD - 74, Y + 20, 50, 36);
  const col = f < 0.6 ? COL.verde : f < 0.9 ? '#f59e0b' : COL.rojo;
  texto(pctTxt(f), X + 24, Y + 118, LILITA(72), col, { borde: '#1b2430', bw: 8 });
  rr(X + 24, Y + 138, WD - 48, 30, 15); ctx.fillStyle = '#e6e9ef'; ctx.fill();
  if (f > 0.002) { rr(X + 24, Y + 138, Math.max(30, (WD - 48) * clamp(f)), 30, 15); ctx.fillStyle = col; ctx.fill(); }
  rr(X + 24, Y + 138, WD - 48, 30, 15); ctx.lineWidth = 3; ctx.strokeStyle = '#1b2430'; ctx.stroke();
  texto('PAÍSES DENTRO', X + 24, Y + 205, FUENTE(800, 22), '#5b6575');
  texto(String(nPaises), X + WD - 24, Y + 207, FUENTE(900, 30), '#1b2430', { al: 'right' });
  texto('LIBRE', X + 24, Y + 242, FUENTE(800, 22), '#5b6575');
  texto(`${fmt(Math.max(0, D.mx.area - c))} km²`, X + WD - 24, Y + 244, FUENTE(900, 26), '#1b2430', { al: 'right' });
  // aviso "con X llegaría al ..."
  const rec = [...(A.rebota || []), ...(A.rapido || [])].filter((a) => t > a.t + 0.5 && t < a.t + (a.a === 'rapido' ? 1.4 : 3.2)).pop();
  if (rec) {
    const p = D.paises[rec.p];
    const v = (rec.lleno + p.area) / D.mx.area;
    tarjeta(X, Y + 274, WD, 58, { fondo: '#ffe3e3', borde: COL.rojo });
    texto(`Con ${p.nombre}: ${pctTxt(v)}`, X + WD / 2, Y + 312, FUENTE(800, 24), '#b91c1c', { al: 'center', max: WD - 30 });
  }
  // tarjeta del país actual
  const fo = focoEn(t);
  const yc = rec ? Y + 346 : Y + 278;
  if (fo && t - fo.t < 9) {
    const p = D.paises[fo.p];
    const a2 = clamp((t - fo.t) / 0.2);
    ctx.save(); ctx.globalAlpha = am * a2;
    tarjeta(X, yc, WD, 128);
    banderita(fo.p, X + 22, yc + 22, 96, 72);
    texto(p.nombre.toUpperCase(), X + 136, yc + 52, FUENTE(900, 28), '#1b2430', { max: WD - 156 });
    texto(`${fmt(p.area)} km²`, X + 136, yc + 88, FUENTE(800, 24), '#5b6575');
    const est = fo.estado;
    const bc = est === 'si' ? COL.verde : est === 'no' ? COL.rojo : COL.amar;
    const bt = est === 'si' ? '✓ CABE' : est === 'no' ? '✗ NO CABE' : '¿CABE?';
    ctx.font = FUENTE(900, 20); const bw = ctx.measureText(bt).width + 26;
    rr(X + 136, yc + 98, bw, 26, 13); ctx.fillStyle = bc; ctx.fill();
    texto(bt, X + 136 + bw / 2, yc + 118, FUENTE(900, 20), est === '?' ? '#1b2430' : '#fff', { al: 'center' });
    const hx = Math.max(0, Math.round(p.area / 1e4));
    texto(`= ${hx} hex`, X + WD - 22, yc + 118, FUENTE(800, 20), '#5b6575', { al: 'right' });
    ctx.restore();
  }
  // cola de la ronda final
  const cola = A.cola ? A.cola[0] : null;
  if (cola && t > cola.t && t < (res ? res.t : 1e9)) {
    const a3 = clamp((t - cola.t) / 0.4);
    const sig = D.ranking.filter((p, i) => { const pl = L.llenado.find((x) => x.p === p && x.ronda === 4); return pl ? pl.t > t : true; }).slice(0, 4);
    ctx.save(); ctx.globalAlpha = am * a3;
    const yq = yc + 146;
    tarjeta(X, yq, WD, 62 + sig.length * 58);
    texto('SIGUIENTES', X + 24, yq + 42, FUENTE(900, 24), '#1b2430');
    sig.forEach((p, i) => {
      const yy = yq + 62 + i * 58;
      banderita(p, X + 24, yy, 56, 42);
      texto(D.paises[p].nombre, X + 96, yy + 30, FUENTE(800, 22), '#1b2430', { max: 170 });
      texto(`${fmt(D.paises[p].area)} km²`, X + WD - 24, yy + 30, FUENTE(800, 20), '#5b6575', { al: 'right' });
    });
    ctx.restore();
  }
  ctx.restore();
  // leyenda del hexágono
  if (visibleDesde('leyenda', t)) {
    const a4 = clamp((t - A.leyenda[0].t) / 0.4) * (1 - ocultaRes) * (finA ? 1 - clamp((t - finA.t) / 0.4) : 1);
    ctx.save(); ctx.globalAlpha = a4;
    tarjeta(1560, 964, 330, 88);
    ctx.save(); hexCtx(1608, 1008, 28); ctx.fillStyle = COL.verde; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = '#1b2430'; ctx.stroke(); ctx.restore();
    texto('1 HEX', 1652, 1000, FUENTE(900, 28), '#1b2430');
    texto('= 10.000 km²', 1652, 1034, FUENTE(800, 24), '#5b6575');
    ctx.restore();
  }
}
function contarPaises(t) {
  const ep = epoca(t);
  return L.llenado.filter((pl) => pl.epoch === ep && t >= pl.tIni).length;
}
function focoEn(t) { let f = null; for (const x of FOCO) { if (x.t <= t) f = x; else break; } return f; }

// ---------------------------------------------------------------- bocadillos y subtítulos
function envuelve(s, max, font) {
  ctx.font = font;
  const ws = s.split(' '), out = [];
  let cur = '';
  for (const w of ws) { const p = cur ? cur + ' ' + w : w; if (ctx.measureText(p).width > max && cur) { out.push(cur); cur = w; } else cur = p; }
  if (cur) out.push(cur);
  return out;
}
function bocadillos(t) {
  for (const b of L.bocadillos) {
    if (t < b.t0 - 0.1 || t > b.t1 + 0.35) continue;
    const pos = POS[b.q];
    if (!pos || pos.t !== t) continue;
    const u = clamp((t - b.t0 + 0.1) / 0.2), v = 1 - clamp((t - b.t1 - 0.15) / 0.2);
    const font = FUENTE(800, 34);
    const lineas = envuelve(b.texto, 480, font);
    ctx.font = font;
    const w = Math.max(...lineas.map((l) => ctx.measureText(l).width)) + 48, h = lineas.length * 44 + 30;
    let bx = pos.x - w / 2 - 60, by = pos.y - pos.s * 1.6 - h - 30;
    if (b.q === 'mx') { bx = pos.x - w - 40; by = pos.y - h - pos.s * 1.2; }
    const derecha = A.marcador && t > A.marcador[0].t ? 1470 : W - 20;
    bx = clamp(bx, 20, derecha - w); by = clamp(by, 110, H - h - 140);
    const ax = clamp(pos.x, bx + 30, bx + w - 30), ay = pos.y - pos.s * 0.9;
    ctx.save();
    ctx.globalAlpha = Math.min(u, v);
    const k = 0.7 + 0.3 * E.back(u);
    ctx.translate(ax, by + h); ctx.scale(k, k); ctx.translate(-ax, -(by + h));
    ctx.shadowColor = 'rgba(10,20,40,0.3)'; ctx.shadowBlur = 14; ctx.shadowOffsetY = 5;
    ctx.beginPath(); ctx.roundRect(bx, by, w, h, 22);
    const tx = clamp(ax, bx + 34, bx + w - 34);
    ctx.moveTo(tx - 18, by + h - 2); ctx.lineTo(ax + (ay > by + h ? 0 : 0), Math.max(by + h + 26, Math.min(ay, by + h + 60))); ctx.lineTo(tx + 18, by + h - 2);
    ctx.fillStyle = '#fff'; ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.lineWidth = 3.5; ctx.strokeStyle = '#1b2430';
    ctx.beginPath(); ctx.roundRect(bx, by, w, h, 22); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(tx - 18, by + h); ctx.lineTo(ax, Math.max(by + h + 26, Math.min(ay, by + h + 60))); ctx.lineTo(tx + 18, by + h); ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.fillRect(tx - 16, by + h - 5, 32, 7);
    lineas.forEach((l, i) => texto(l, bx + w / 2, by + 52 + i * 44, font, '#1b2430', { al: 'center' }));
    ctx.restore();
  }
}
function subtitulos(t) {
  const s = L.subs.find((x) => t >= x.t0 - 0.05 && t <= x.t1);
  if (!s) return;
  const font = FUENTE(800, 40);
  ctx.font = font;
  const linea = s.words.map((w) => w.w).join(' ');
  const w = Math.min(1100, ctx.measureText(linea).width + 56);
  const x = 740 - w / 2, y = 968;
  ctx.save();
  rr(x, y, w, 68, 16); ctx.fillStyle = 'rgba(18,24,34,0.86)'; ctx.fill();
  let cx = 740 - (w - 56) / 2;
  for (const wd of s.words) {
    const ww = ctx.measureText(wd.w + ' ').width;
    const activo = t >= wd.t0 && t < wd.t1 + 0.05;
    texto(wd.w, cx, y + 47, font, activo ? COL.amar : '#fff', { max: 1040 });
    cx += ww;
  }
  ctx.restore();
}

// ---------------------------------------------------------------- escenas especiales
function titulo(t) {
  for (const a of A.titulo || []) {
    if (t < a.t || t > a.th + 0.4) continue;
    const u = clamp((t - a.t) / 0.5), v = 1 - clamp((t - a.th) / 0.4);
    ctx.save(); ctx.globalAlpha = v;
    const k = 0.6 + 0.4 * E.back(u);
    ctx.translate(600, 150); ctx.scale(k, k); ctx.rotate(-0.03);
    texto('¿CUÁNTOS PAÍSES CABEN', 0, 0, LILITA(104), '#fff', { al: 'center', borde: '#1b2430', bw: 18 });
    const g = ctx.createLinearGradient(0, 30, 0, 130); g.addColorStop(0, '#ffe45c'); g.addColorStop(1, '#ff9d1c');
    texto('DENTRO DE MÉXICO?', 0, 118, LILITA(118), g, { al: 'center', borde: '#1b2430', bw: 18 });
    ctx.restore();
  }
}
function fila(t) {
  for (const a of A.fila || []) {
    if (t < a.t || t > a.th + 0.6) continue;
    const v = 1 - clamp((t - a.th) / 0.5);
    a.paises.forEach((p, i) => {
      const u = clamp((t - a.t - 0.15 * i) / 0.5);
      const x = 1300 + i * 108, y = 660 - Math.abs(Math.sin(t * 4 + i * 1.3)) * 18 * (1 - 0.6 * (i % 2)) + (1 - E.back(u)) * 300;
      bola(p, x, y, 48, t, { alfa: v * clamp(u * 3), est: { tipo: i === 0 ? 'enfado' : 'feliz', sem: hash(p), mira: [-0.8, -0.3] } });
    });
    if (t > a.t + 1) { const u = clamp((t - a.t - 1) / 0.4); ctx.save(); ctx.globalAlpha = u * v; texto('EN FILA PARA ENTRAR…', 1570, 585, FUENTE(900, 30), '#fff', { al: 'center', borde: '#1b2430', bw: 8 }); ctx.restore(); }
  }
}
function tarjetas(t, C) {
  for (const a of A.tarjeta || []) {
    if (t < a.t || t > a.t + a.dur + 0.4) continue;
    const u = clamp((t - a.t) / 0.35), v = 1 - clamp((t - a.t - a.dur) / 0.35);
    ctx.save(); ctx.globalAlpha = Math.min(u, v);
    const k = 0.75 + 0.25 * E.back(u);
    if (a.tipo === 'area') {
      ctx.translate(740, 150); ctx.scale(k, k);
      tarjeta(-400, -80, 800, 160);
      banderita('mx', -370, -52, 140, 104);
      texto('MÉXICO', -200, -14, FUENTE(900, 40), '#1b2430');
      texto('1.964.375 km²', -200, 50, LILITA(66), COL.azul, { borde: '#1b2430', bw: 6 });
    }
    if (a.tipo === 'veces') {
      ctx.translate(740, 160); ctx.scale(k, k);
      tarjeta(-470, -95, 940, 190);
      banderita(a.p, -440, -66, 120, 90);
      texto('ESTADOS UNIDOS =', -300, -18, FUENTE(900, 40), '#1b2430');
      for (let i = 0; i < a.n; i++) { const w = clamp((t - a.t - 0.25 - i * 0.18) / 0.2); if (w > 0) { ctx.save(); ctx.globalAlpha *= w; banderita('mx', -300 + i * 92, 18, 80, 58); ctx.restore(); } }
      texto(`${a.n} MÉXICOS`, 180, 62, LILITA(54), COL.rojo, { borde: '#1b2430', bw: 6 });
      texto(a.txt, 440, -18, FUENTE(900, 30), '#5b6575', { al: 'right' });
    }
    ctx.restore();
  }
  for (const a of A.sello || []) {
    if (t < a.t || t > a.t + a.dur + 0.4) continue;
    const u = clamp((t - a.t) / 0.4), v = 1 - clamp((t - a.t - a.dur) / 0.35);
    ctx.save(); ctx.globalAlpha = v;
    bola(a.p, 1180, 520 + (1 - E.back(u)) * 400, 110, t, { est: { tipo: t > a.t + 0.3 ? 'triste' : 'feliz', sem: 0.4 } });
    ctx.restore();
    if (t > a.t + 0.3) { ctx.save(); ctx.globalAlpha = v; sello(1180, 520, 0.9, clamp((t - a.t - 0.3) / 0.25), 0, t); ctx.restore(); }
  }
  for (const a of A.preview || []) {
    if (t < a.t || t > a.t + a.dur) continue;
    const v = 1 - clamp((t - a.t - a.dur + 0.4) / 0.4);
    ctx.save(); ctx.globalAlpha = v * clamp((t - a.t) / 0.3);
    texto('RONDA FINAL', 740, 140, LILITA(80), COL.amar, { al: 'center', borde: '#1b2430', bw: 12 });
    texto('¿CUÁNTOS CABEN?', 740, 210, LILITA(54), '#fff', { al: 'center', borde: '#1b2430', bw: 10 });
    ctx.restore();
  }
  for (const a of A.apuesta || []) {
    if (t < a.t || t > a.th + 0.4) continue;
    const v = 1 - clamp((t - a.th) / 0.4);
    [[a.t, '¿20?', 1180, 330, -0.12], [a.t2, '¿50?', 1480, 430, 0.1], [a.t3, '¿100?', 1260, 830, -0.06]].forEach(([tt, s, x, y, r]) => {
      if (t < tt) return;
      const u = clamp((t - tt) / 0.3);
      ctx.save(); ctx.globalAlpha = v; ctx.translate(x, y); ctx.rotate(r); const k = 0.4 + 0.6 * E.back(u); ctx.scale(k, k);
      tarjeta(-130, -70, 260, 140, { r: 70 });
      texto(s, 0, 26, LILITA(78), COL.azul, { al: 'center', borde: '#1b2430', bw: 6 });
      ctx.restore();
    });
    if (t > a.t3 + 0.6) {
      const u = clamp((t - a.t3 - 0.6) / 0.35);
      ctx.save(); ctx.globalAlpha = v * u;
      ctx.translate(740, 160); const k = 0.8 + 0.2 * E.back(u); ctx.scale(k, k);
      tarjeta(-430, -62, 860, 124, { fondo: COL.amar });
      ctx.save(); rr(-400, -36, 84, 62, 14); ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = '#1b2430'; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-380, 24); ctx.lineTo(-392, 44); ctx.lineTo(-360, 26); ctx.fillStyle = '#fff'; ctx.fill(); ctx.stroke(); ctx.restore();
      for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(-378 + i * 20, -5, 5, 0, Math.PI * 2); ctx.fillStyle = '#1b2430'; ctx.fill(); }
      texto('ESCRIBE TU APUESTA EN LOS COMENTARIOS', -290, 14, FUENTE(900, 32), '#1b2430', { max: 700 });
      ctx.restore();
    }
  }
  for (const a of A.conteo || []) {
    if (t < a.t || t > a.t + 3.4) continue;
    const u = clamp((t - a.t) / 0.4), v = 1 - clamp((t - a.t - 3.0) / 0.4);
    const [x, y] = aPant(MXC, C);
    const n = Math.round(196 * E.out(clamp((t - a.t) / 0.9)));
    ctx.save(); ctx.globalAlpha = v; ctx.translate(x + 60, y + 40); const k = 0.5 + 0.5 * E.back(u); ctx.scale(k, k);
    texto(String(n), 0, 0, LILITA(170), COL.rojo, { al: 'center', borde: '#fff', bw: 22 });
    texto('HEXÁGONOS', 0, 66, LILITA(62), '#1b2430', { al: 'center', borde: '#fff', bw: 14 });
    ctx.restore();
  }
  for (const a of A.tachados || []) {
    if (t < a.t - 0.3 || t > a.th + 1.8) continue;
    const v = 1 - clamp((t - a.th - 1.4) / 0.4);
    a.paises.forEach((p, i) => {
      const x = 330 + i * 150, y = 820;
      const u = clamp((t - a.t + 0.3 - i * 0.08) / 0.35);
      ctx.save(); ctx.globalAlpha = v * u;
      bola(p, x, y + (1 - E.back(u)) * 80, 58, t, { est: { tipo: t > a.tx[i] ? 'triste' : 'feliz', sem: hash(p) } });
      texto(D.paises[p].nombre.toUpperCase(), x, y + 92, FUENTE(900, 22), '#fff', { al: 'center', borde: '#1b2430', bw: 6, max: 145 });
      if (t > a.tx[i]) {
        const w = clamp((t - a.tx[i]) / 0.18);
        ctx.strokeStyle = COL.rojo; ctx.lineWidth = 14; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(x - 50, y - 50); ctx.lineTo(x - 50 + 100 * w, y - 50 + 100 * w); ctx.stroke();
        if (w >= 1) { const w2 = clamp((t - a.tx[i] - 0.18) / 0.18); ctx.beginPath(); ctx.moveTo(x + 50, y - 50); ctx.lineTo(x + 50 - 100 * w2, y - 50 + 100 * w2); ctx.stroke(); }
      }
      ctx.restore();
    });
  }
}
function ronda(t) {
  for (const a of A.ronda || []) {
    if (t < a.t - 0.1 || t > a.t + 2.4) continue;
    const u = clamp((t - a.t) / 0.45), v = 1 - clamp((t - a.t - 1.9) / 0.4);
    ctx.save();
    ctx.globalAlpha = 0.45 * Math.min(u, v); ctx.fillStyle = '#0c1a2e'; ctx.fillRect(0, 0, W, H);
    ctx.globalAlpha = Math.min(1, v * 1.2);
    ctx.translate(W / 2, H / 2 - 20);
    const k = 0.3 + 0.7 * E.back(u); ctx.scale(k, k);
    ctx.font = FUENTE(900, 44); const w = ctx.measureText(a.n).width + 70;
    rr(-w / 2, -150, w, 72, 36); ctx.fillStyle = COL.amar; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = '#1b2430'; ctx.stroke();
    texto(a.n, 0, -99, FUENTE(900, 44), '#1b2430', { al: 'center' });
    texto(a.titulo, 0, 60, LILITA(150), '#fff', { al: 'center', borde: '#1b2430', bw: 22, max: 1700 });
    ctx.restore();
  }
}
function resultado(t) {
  const a = A.resultado && A.resultado[0];
  if (!a || t < a.t) return;
  const u = clamp((t - a.t) / 0.5);
  const fin = A.final ? A.final[0].t : 1e9;
  const v = 1 - clamp((t - fin) / 0.4);
  if (v <= 0) return;
  ctx.save(); ctx.globalAlpha = v;
  const X = 1100, Y = 90, WD = 780, HT = 800;
  ctx.translate(0, (1 - E.out(u)) * 900);
  tarjeta(X, Y, WD, HT);
  const n = Math.round(83 * E.out(clamp((t - a.t) / 1.2)));
  texto(String(n), X + 40, Y + 190, LILITA(200), COL.verde, { borde: '#1b2430', bw: 12 });
  texto('PAÍSES CABEN', X + 300, Y + 110, FUENTE(900, 46), '#1b2430', { max: 440 });
  texto('DENTRO DE MÉXICO', X + 300, Y + 170, FUENTE(900, 46), '#1b2430', { max: 440 });
  const filas = [['EUROPA', 26, '#3b82f6'], ['AMÉRICA', 16, '#ef4444'], ['ASIA', 15, '#f59e0b'], ['ÁFRICA', 15, '#22c55e'], ['OCEANÍA', 11, '#a855f7']];
  filas.forEach(([nom, k, col], i) => {
    const tt = a.filas[i];
    if (t < tt) return;
    const w = clamp((t - tt) / 0.5);
    const yy = Y + 250 + i * 82;
    texto(nom, X + 40, yy + 40, FUENTE(900, 32), '#1b2430');
    rr(X + 250, yy + 10, 400 * (k / 26) * E.out(w), 40, 12); ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = '#1b2430'; ctx.stroke();
    texto(String(k), X + 250 + 400 * (k / 26) * E.out(w) + 16, yy + 42, FUENTE(900, 34), '#1b2430');
  });
  const tq = a.filas[5];
  if (t > tq) {
    const w = clamp((t - tq) / 0.4);
    ctx.globalAlpha = v * w;
    rr(X + 30, Y + 670, WD - 60, 100, 16); ctx.fillStyle = '#fff4cc'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = '#1b2430'; ctx.stroke();
    texto(`Hueco libre: ${fmt(D.mx.area - L.llenado.filter((x) => x.ronda === 4).reduce((s, x) => s + x.c1 - x.c0, 0))} km²`, X + 60, Y + 712, FUENTE(900, 30), '#1b2430');
    texto('≈ el estado de Quintana Roo', X + 60, Y + 752, FUENTE(800, 28), '#5b6575');
  }
  ctx.restore();
}
function finalCard(t) {
  const a = A.final && A.final[0];
  if (!a || t < a.t) return;
  const u = clamp((t - a.t) / 0.5);
  ctx.save();
  ctx.globalAlpha = 0.35 * u; ctx.fillStyle = '#0c1a2e'; ctx.fillRect(0, 0, W, H);
  ctx.globalAlpha = 1;
  ctx.translate(W / 2, 250); const k = 0.5 + 0.5 * E.back(u); ctx.scale(k, k);
  texto('¿QUÉ PAÍS', 0, -20, LILITA(130), '#fff', { al: 'center', borde: '#1b2430', bw: 20 });
  const g = ctx.createLinearGradient(0, 0, 0, 120); g.addColorStop(0, '#ffe45c'); g.addColorStop(1, '#ff9d1c');
  texto('RELLENAMOS AHORA?', 0, 115, LILITA(130), g, { al: 'center', borde: '#1b2430', bw: 20 });
  ctx.restore();
  const s = A.suscribe && A.suscribe[0];
  if (s && t > s.t - 0.4) {
    const w = clamp((t - s.t + 0.4) / 0.4);
    const pulse = t > s.t + 0.5 ? 1 + 0.05 * Math.sin((t - s.t) * 6) : 1;
    const hecho = t > s.t + 0.5;
    ctx.save(); ctx.translate(W / 2, 760); ctx.scale(pulse * (0.6 + 0.4 * E.back(w)), pulse * (0.6 + 0.4 * E.back(w))); ctx.globalAlpha = w;
    rr(-260, -60, 520, 120, 60); ctx.fillStyle = hecho ? '#8a94a6' : '#e62117'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = '#1b2430'; ctx.stroke();
    texto(hecho ? 'SUSCRITO ✓' : 'SUSCRÍBETE', 0, 20, FUENTE(900, 54), '#fff', { al: 'center' });
    ctx.restore();
    // cursor
    const cu = clamp((t - s.t + 0.4) / 0.8);
    const cx = lerp(W / 2 + 420, W / 2 + 120, E.out(cu)), cy = lerp(940, 790, E.out(cu));
    ctx.save(); ctx.translate(cx, cy); const ck = t > s.t + 0.45 && t < s.t + 0.65 ? 0.85 : 1; ctx.scale(ck * 1.6, ck * 1.6);
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 34); ctx.lineTo(9, 26); ctx.lineTo(16, 40); ctx.lineTo(22, 37); ctx.lineTo(15, 24); ctx.lineTo(27, 24); ctx.closePath();
    ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = '#111'; ctx.stroke();
    ctx.restore();
  }
}

// ---------------------------------------------------------------- fotograma
function DIBUJA(t) {
  const C = camara(t);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  fondo(t, C);
  mexico(t, C);
  rejilla(t, C, 0.55);
  relleno(t, C);
  particulas(t, C);
  // rejilla encima del relleno (textura hexagonal) y contorno
  if (t > tGrid()) {
    ctx.save(); ctx.setTransform(C.k, 0, 0, C.k, C.tx, C.ty); ctx.clip(MXP);
    ctx.strokeStyle = 'rgba(15,20,30,0.20)'; ctx.lineWidth = 1.2 / C.k; ctx.stroke(GRID); ctx.restore();
  }
  contornoMexico(t, C);
  ojosVecinos(t, C);
  actores(t, C);
  caraMexico(t, C);
  bolas(t, C);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  fila(t);
  titulo(t);
  tarjetas(t, C);
  interfaz(t, C);
  resultado(t);
  ronda(t);
  finalCard(t);
  bocadillos(t);
  subtitulos(t);
  // fundido de entrada y salida
  const fin = clamp((t - (L.total - 0.8)) / 0.8);
  if (fin > 0) { ctx.fillStyle = `rgba(0,0,0,${fin})`; ctx.fillRect(0, 0, W, H); }
}


// ---------------------------------------------------------------- miniatura (1920x1080)
function estrellas(n, sem) {
  for (let i = 0; i < n; i++) {
    const x = hash(i * 3 + sem) * W, y = hash(i * 7 + sem + 1) * H * 0.75, r = 1 + hash(i * 11 + sem) * 2.2;
    ctx.fillStyle = `rgba(255,255,255,${0.35 + hash(i * 13) * 0.5})`; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  }
}
function estrellita(x, y, r, col) {
  ctx.beginPath();
  for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, rr2 = k % 2 ? r * 0.45 : r; ctx.lineTo(x + Math.cos(a) * rr2, y + Math.sin(a) * rr2); }
  ctx.closePath(); ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = '#1b2430'; ctx.stroke();
}
function miniatura(v) {
  const t = 1.234;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const g = ctx.createRadialGradient(560, 520, 60, 760, 560, 1300);
  g.addColorStop(0, '#1d4f8f'); g.addColorStop(0.55, '#0d2850'); g.addColorStop(1, '#050e1f');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  estrellas(90, 5);
  // foco
  ctx.save();
  const fg = ctx.createLinearGradient(0, 0, 0, H);
  fg.addColorStop(0, 'rgba(255,240,180,0.55)'); fg.addColorStop(1, 'rgba(255,240,180,0.04)');
  ctx.fillStyle = fg; ctx.beginPath(); ctx.moveTo(460, -10); ctx.lineTo(760, -10); ctx.lineTo(1260, H); ctx.lineTo(-60, H); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,230,150,0.28)'; ctx.beginPath(); ctx.ellipse(610, 1010, 640, 70, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  // México lleno de banderas
  const b = D.mx.bbox;
  const k = 1200 / (b[2] - b[0]);
  const cx = 632, cy = 520;
  ctx.save();
  ctx.translate(cx, cy); ctx.rotate(-0.05); ctx.scale(k, k); ctx.translate(-(b[0] + b[2]) / 2, -(b[1] + b[3]) / 2);
  ctx.save(); ctx.translate(10 / k, 16 / k); ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fill(MXP); ctx.restore();
  ctx.fillStyle = '#fff'; ctx.fill(MXP);
  ctx.save(); ctx.clip(MXP);
  const fin = L.llenado.filter((x) => x.ronda === 4 && x.cells.length);
  for (const pl of fin) trozo(pl, pl.full, null);
  ctx.strokeStyle = 'rgba(15,20,30,0.28)'; ctx.lineWidth = 1.6 / k; ctx.stroke(GRID);
  ctx.restore();
  ctx.lineJoin = 'round'; ctx.strokeStyle = '#0d1117'; ctx.lineWidth = 11 / k; ctx.stroke(MXP);
  ctx.restore();
  // temblor: marcas de vibración junto al contorno
  ctx.save(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 8; ctx.lineCap = 'round';
  for (const [x, y, a] of [[70, 250, Math.PI], [1000, 250, -0.5], [1270, 640, 0]]) {
    for (const r of [34, 58]) { ctx.beginPath(); ctx.arc(x, y, r, a - 0.5, a + 0.5); ctx.stroke(); }
  }
  ctx.restore();
  estrellita(1050, 230, 30, COL.amar); estrellita(130, 520, 22, COL.amar); estrellita(1180, 520, 24, '#ff7a3d');
  // cara apretada grande
  const fh = ctx.createRadialGradient(590, 480, 40, 590, 480, 190);
  fh.addColorStop(0, 'rgba(255,255,255,0.9)'); fh.addColorStop(0.6, 'rgba(255,255,255,0.55)'); fh.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = fh; ctx.beginPath(); ctx.arc(590, 480, 190, 0, Math.PI * 2); ctx.fill();
  cara(590, 480, 112, t, { tipo: 'apretado', mira: [0.15, -0.1], sudor: false, sem: 0.9 });
  for (const [x, y, r] of [[745, 350, 1.1], [430, 380, 0.85], [775, 455, 0.75]]) {
    ctx.save(); ctx.translate(x, y); ctx.scale(r, r);
    ctx.fillStyle = '#7fd3ff'; ctx.strokeStyle = '#1b6fa8'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(0, -34); ctx.quadraticCurveTo(26, 6, 0, 16); ctx.quadraticCurveTo(-26, 6, 0, -34); ctx.fill(); ctx.stroke(); ctx.restore();
  }
  // países que salen disparados / esperan
  bola('va', 1000, 150, 44, t, { est: { tipo: 'sorpresa', sem: 0.2, mira: [0.6, -0.4] } });
  // etiqueta del país, para reconocerlo en el feed
  ctx.save(); ctx.translate(70, 880); ctx.rotate(-0.04);
  ctx.font = LILITA(92); const wm = ctx.measureText('MÉXICO').width;
  tarjeta(0, 0, wm + 200, 128, { r: 64 });
  banderita('mx', 34, 24, 120, 80);
  texto('MÉXICO', 176, 101, LILITA(92), COL.tinta);
  ctx.restore();
  const espera = v === 'b' ? [['us', 1395, 905, 92, 'nervioso'], ['ar', 1580, 930, 84, 'triste'], ['es', 1775, 905, 98, 'enfado']] : [['es', 1395, 905, 92, 'nervioso'], ['ar', 1580, 930, 84, 'triste'], ['us', 1775, 905, 98, 'sorpresa']];
  for (const [p, x, y, r, tipo] of espera) bola(p, x, y, r, t, { est: { tipo, sudor: true, sem: hash(p), mira: [-0.8, -0.2] } });
  // texto
  ctx.save();
  ctx.translate(1440, 300); ctx.rotate(-0.04);
  ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 10;
  const l1 = v === 'b' ? '¿CABE' : '¿CUÁNTOS', l2 = v === 'b' ? 'ESPAÑA?' : 'CABEN?';
  texto(l1, 0, -40, LILITA(200), '#fff', { al: 'center', borde: '#0d1117', bw: 30, max: 860 });
  const gg = ctx.createLinearGradient(0, 30, 0, 250); gg.addColorStop(0, '#fff06a'); gg.addColorStop(0.5, '#ffc21a'); gg.addColorStop(1, '#ff7a12');
  texto(l2, 0, 190, LILITA(230), gg, { al: 'center', borde: '#0d1117', bw: 32, max: 880 });
  ctx.restore();
  window.MINI = true;
}

// ---------------------------------------------------------------- arte del canal: banner (2560x1440) y foto de perfil (800x800)
const FAVORITOS = ['mx', 'ar', 'es', 'co', 'cl', 'pe', 'us', 'br', 'fr', 'it', 'de', 'jp', 'ca', 'gb', 've', 'cu', 'uy', 'ec', 'bo', 'py', 'kr', 'pt', 'gt', 'do', 'cr', 'pa', 'hn', 'sv', 'ni', 'ch', 'se', 'gr', 'tr', 'ma', 'eg', 'in', 'cn', 'au', 'ng', 'za'];
function oceano(w, h) {
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, '#b6e3fb'); g.addColorStop(1, COL.mar1);
  ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,0.22)'; ctx.lineWidth = 3;
  const l = 70, dx = Math.sqrt(3) * l, dy = 1.5 * l;
  for (let j = -1; j * dy < h + l; j++) for (let i = -1; i * dx < w + dx; i++) {
    const x = i * dx + (j % 2 ? dx / 2 : 0), y = j * dy;
    ctx.beginPath(); for (const [vx, vy] of HEXV) ctx.lineTo(x + vx * l, y + vy * l); ctx.closePath(); ctx.stroke();
  }
  ctx.restore();
}
function mosaico(cx, cy, R, l, sem) {
  // círculo relleno de hexágonos, cada uno con una bandera
  // sin repetir hasta agotar la lista, en un orden fijo pero mezclado
  const banderas = FAVORITOS.filter((k) => FL[k]).sort((a, b) => hash(a + sem) - hash(b + sem));
  const dx = Math.sqrt(3) * l, dy = 1.5 * l;
  ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.clip();
  ctx.fillStyle = '#fff'; ctx.fillRect(cx - R, cy - R, 2 * R, 2 * R);
  let n = 0;
  for (let j = -Math.ceil(R / dy) - 1; j <= Math.ceil(R / dy) + 1; j++) for (let i = -Math.ceil(R / dx) - 1; i <= Math.ceil(R / dx) + 1; i++) {
    const x = cx + i * dx + (Math.abs(j) % 2 ? dx / 2 : 0), y = cy + j * dy;
    if (Math.hypot(x - cx, y - cy) > R + l) continue;
    const hp = new Path2D(); for (const [vx, vy] of HEXV) hp.lineTo(x + vx * l, y + vy * l); hp.closePath();
    const k = banderas[n++ % banderas.length];
    ctx.save(); ctx.clip(hp); cubre(FL[k], x - l * 1.05, y - l, x + l * 1.05, y + l); ctx.restore();
    ctx.lineWidth = Math.max(2, l * 0.07); ctx.strokeStyle = 'rgba(20,28,40,0.55)'; ctx.stroke(hp);
  }
  const g = ctx.createRadialGradient(cx - R * 0.4, cy - R * 0.5, R * 0.1, cx, cy, R * 1.1);
  g.addColorStop(0, 'rgba(255,255,255,0.4)'); g.addColorStop(0.5, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(0,0,0,0.25)');
  ctx.fillStyle = g; ctx.fillRect(cx - R, cy - R, 2 * R, 2 * R);
  ctx.restore();
  ctx.lineWidth = Math.max(4, R * 0.055); ctx.strokeStyle = '#151a22'; ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.stroke();
}
function mexicoLleno(cx, cy, ancho, t) {
  const b = D.mx.bbox, k = ancho / (b[2] - b[0]);
  ctx.save();
  ctx.translate(cx, cy); ctx.rotate(-0.04); ctx.scale(k, k); ctx.translate(-(b[0] + b[2]) / 2, -(b[1] + b[3]) / 2);
  ctx.save(); ctx.translate(6 / k, 10 / k); ctx.fillStyle = 'rgba(20,30,50,0.3)'; ctx.fill(MXP); ctx.restore();
  ctx.fillStyle = '#fff'; ctx.fill(MXP);
  ctx.save(); ctx.clip(MXP);
  for (const pl of L.llenado.filter((x) => x.ronda === 4 && x.cells.length)) trozo(pl, pl.full, null);
  ctx.strokeStyle = 'rgba(15,20,30,0.3)'; ctx.lineWidth = 1.4 / k; ctx.stroke(GRID);
  ctx.restore();
  ctx.lineJoin = 'round'; ctx.strokeStyle = '#151a22'; ctx.lineWidth = 7 / k; ctx.stroke(MXP);
  ctx.restore();
  const f = ancho / 1240;
  const fh = ctx.createRadialGradient(cx - 30 * f, cy - 40 * f, 10, cx - 30 * f, cy - 40 * f, 150 * f);
  fh.addColorStop(0, 'rgba(255,255,255,0.9)'); fh.addColorStop(0.6, 'rgba(255,255,255,0.5)'); fh.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = fh; ctx.beginPath(); ctx.arc(cx - 30 * f, cy - 40 * f, 150 * f, 0, Math.PI * 2); ctx.fill();
  cara(cx - 30 * f, cy - 40 * f, 95 * f, t, { tipo: 'feliz', mira: [0.5, -0.1], sem: 0.4 });
}
function banner(t) {
  oceano(W, H);
  // zona que se ve en todos los dispositivos: x 380–1540, y 381–699 (en ordenador, toda la franja y 381–699)
  // tele: países flotando arriba y abajo
  const flotan = [['br', 260, 170, 70], ['jp', 640, 120, 46], ['fr', 1010, 200, 58], ['ca', 1390, 110, 50], ['de', 1760, 190, 62],
    ['pe', 180, 900, 56], ['it', 560, 960, 64], ['cu', 930, 880, 44], ['gb', 1330, 960, 58], ['uy', 1700, 900, 50]];
  for (const [p, x, y, r] of flotan) bola(p, x, y, r, t, { est: { tipo: 'feliz', sem: hash(p), mira: [(960 - x) / 900, (540 - y) / 600] } });
  // franja central
  ctx.save(); const fr = ctx.createLinearGradient(0, 381, 0, 699);
  fr.addColorStop(0, 'rgba(255,255,255,0)'); fr.addColorStop(0.5, 'rgba(255,255,255,0.25)'); fr.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = fr; ctx.fillRect(0, 381, W, 318); ctx.restore();
  mexicoLleno(225, 548, 360, t);
  // cola de países esperando para entrar (a la derecha)
  const cola = [['es', 1600, 600, 52, 'nervioso'], ['ar', 1712, 560, 60, 'feliz'], ['co', 1830, 600, 52, 'feliz'], ['us', 1655, 470, 44, 'sorpresa'], ['cl', 1790, 455, 40, 'nervioso']];
  for (const [p, x, y, r, tipo] of cola) bola(p, x, y, r, t, { est: { tipo, sudor: tipo === 'nervioso', sem: hash(p), mira: [-0.8, -0.1] } });
  // título
  ctx.save();
  ctx.shadowColor = 'rgba(10,30,60,0.35)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 8;
  ctx.font = LILITA(170);
  const w1 = ctx.measureText('MAPA ').width, w2 = ctx.measureText('JUSTO').width, x0 = 960 - (w1 + w2) / 2;
  texto('MAPA ', x0, 548, LILITA(170), '#fff', { borde: '#151a22', bw: 26 });
  const gg = ctx.createLinearGradient(0, 420, 0, 548); gg.addColorStop(0, '#fff06a'); gg.addColorStop(0.5, '#ffc21a'); gg.addColorStop(1, '#ff7a12');
  texto('JUSTO', x0 + w1, 548, LILITA(170), gg, { borde: '#151a22', bw: 26 });
  ctx.restore();
  // lema en píldora
  ctx.font = LILITA(50); const lw = ctx.measureText('¿CUÁNTOS PAÍSES CABEN?').width;
  tarjeta(960 - lw / 2 - 40, 576, lw + 80, 76, { r: 38 });
  texto('¿CUÁNTOS PAÍSES CABEN?', 960, 631, LILITA(50), COL.tinta, { al: 'center' });
  texto('Países a tamaño real · vídeo nuevo cada semana', 960, 682, FUENTE(800, 26), '#0d3b66', { al: 'center', borde: 'rgba(255,255,255,0.85)', bw: 8 });
  estrellita(470, 430, 22, COL.amar); estrellita(1455, 615, 18, COL.amar);
}
function perfil(t) {
  const S = 1080;
  const g = ctx.createRadialGradient(S / 2, S / 2, 80, S / 2, S / 2, S * 0.75);
  g.addColorStop(0, '#fff3b0'); g.addColorStop(0.55, COL.amar); g.addColorStop(1, '#ff9a1f');
  ctx.fillStyle = g; ctx.fillRect(0, 0, S, S);
  ctx.fillStyle = 'rgba(20,30,50,0.25)'; ctx.beginPath(); ctx.ellipse(S / 2 + 20, S / 2 + 375, 300, 52, 0, 0, Math.PI * 2); ctx.fill();
  mosaico(S / 2, S / 2 - 10, 380, 100, 3);
  // parche blanco suave para que la cara se lea a tamaño pequeño
  const fh = ctx.createRadialGradient(S / 2, S / 2 - 30, 40, S / 2, S / 2 - 30, 260);
  fh.addColorStop(0, 'rgba(255,255,255,0.92)'); fh.addColorStop(0.6, 'rgba(255,255,255,0.6)'); fh.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.save(); ctx.beginPath(); ctx.arc(S / 2, S / 2 - 10, 375, 0, Math.PI * 2); ctx.clip();
  ctx.fillStyle = fh; ctx.fillRect(0, 0, S, S); ctx.restore();
  cara(S / 2, S / 2 - 40, 175, t, { tipo: 'feliz', mira: [0.15, 0.05], sem: 0.4 });
}
function arte(tipo) {
  const [w, h, logico] = tipo === 'perfil' ? [800, 800, 1080] : [2560, 1440, 1920];
  cv.width = w; cv.height = h;
  const S = w / logico;
  ctx.setTransform(S, 0, 0, S, 0, 0);
  if (tipo === 'perfil') perfil(2.1); else banner(2.1);
  window.ARTE = true;
}

INICIA();
