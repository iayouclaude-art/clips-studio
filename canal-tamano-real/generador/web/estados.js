'use strict';
// Motor del vídeo «Si un ESTADO de MÉXICO es más GRANDE que tu PAÍS, DESAPARECE».
// DIBUJA(t) pinta el fotograma del segundo t a partir de estados-datos.json y estados-linea.json.
// Formas: proyección cónica de igual área centrada en México («unidades»; D.km km por unidad): todo a tamaño real.
// Mapamundi: Equal Earth ya en píxeles de pantalla.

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
  elastic: (t) => (t <= 0 ? 0 : t >= 1 ? 1 : Math.pow(2, -10 * t) * Math.sin((t * 10 - 0.75) * (2 * Math.PI) / 3) + 1),
};
const fmt = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
const fmtA = (n) => (n < 10 ? String(+n.toFixed(2)).replace('.', ',') : fmt(n));
const NORM = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9ñ]/g, '');
const hash = (s) => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return (h >>> 0) / 4294967295; };
const COL = { tinta: '#1b2430', verde: '#1fbf5b', rojo: '#ef3b3b', amar: '#ffc928', azul: '#2f7de1', gris: '#5b6575' };
const FUENTE = (peso, px) => `${peso} ${px}px Montserrat`;
const LILITA = (px) => `400 ${px}px "Lilita One"`;
const esEstado = (q) => q.length === 3;

let D, L;
const FL = {}, FCOL = {};
const PE = {}, PF = {}, PMU = {};
let PNEUTRA, PMXM, PMXF, PHOY;
let TX = {}, NE = 32, ORDEN = [];
const PROY = new URLSearchParams(location.search).get('proy') || 'estados';
const A = {};
const EVENTOS = [];
const POS = {};
// Pastillas «SE SALVA» del fotograma: los bocadillos se apartan para no taparlas.
const TAPAR = [];
let TE = [];                 // [{p, t}] ordenado
let OV = [];                 // tramos con el mapa oscurecido
let SACUDIDAS = [];
const LAY = {};
let INSET, BIG;
const TR = 1.6, TRR = 0.8;   // duración del despegue (normal / racha)

// ---------------------------------------------------------------- carga
function cargaBandera(k) {
  return new Promise((res) => {
    const im = new Image();
    im.onload = () => {
      const c = document.createElement('canvas'); c.width = 240; c.height = 180; c.getContext('2d').drawImage(im, 0, 0, 240, 180); FL[k] = c;
      // colores principales (para las partículas)
      const s = document.createElement('canvas'); s.width = 16; s.height = 12; const sc = s.getContext('2d'); sc.drawImage(c, 0, 0, 16, 12);
      const px = sc.getImageData(0, 0, 16, 12).data, cuenta = {};
      for (let i = 0; i < px.length; i += 4) { const q = [px[i], px[i + 1], px[i + 2]].map((v) => Math.round(v / 48) * 48); const kk = q.join(','); cuenta[kk] = (cuenta[kk] || 0) + 1; }
      FCOL[k] = Object.entries(cuenta).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([kk]) => `rgb(${kk})`);
      res();
    };
    im.onerror = () => res();
    im.src = `flags/${k}.svg`;
  });
}
async function INICIA() {
  [D, L] = await Promise.all([fetch(`${PROY}-datos.json`).then((r) => r.json()), fetch(`${PROY}-linea.json`).then((r) => r.json())]);
  await Promise.all([document.fonts.load(LILITA(40)), document.fonts.load(FUENTE(800, 40)), document.fonts.load(FUENTE(900, 40))]);
  await Promise.all([...D.jugadores, 'mx'].map(cargaBandera));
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

// ---------------------------------------------------------------- utilidades de dibujo
function cubre(img, x0, y0, x1, y1, c = ctx) {
  const w = x1 - x0, h = y1 - y0, r = Math.max(w / img.width, h / img.height);
  c.drawImage(img, x0 + (w - img.width * r) / 2, y0 + (h - img.height * r) / 2, img.width * r, img.height * r);
}
function rr(x, y, w, h, r, c = ctx) { c.beginPath(); c.roundRect(x, y, w, h, r); }
function tarjeta(x, y, w, h, o = {}) {
  ctx.save();
  ctx.shadowColor = 'rgba(5,12,28,0.35)'; ctx.shadowBlur = 22; ctx.shadowOffsetY = 8;
  rr(x, y, w, h, o.r ?? 22); ctx.fillStyle = o.fondo || 'rgba(255,255,255,0.97)'; ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.lineWidth = o.bw ?? 4; ctx.strokeStyle = o.borde || COL.tinta; ctx.stroke();
  ctx.restore();
}
function texto(s, x, y, font, color, o = {}) {
  ctx.save();
  ctx.font = font; ctx.textAlign = o.al || 'left'; ctx.textBaseline = o.base || 'alphabetic';
  if (o.max) { const w = ctx.measureText(s).width; if (w > o.max) { const px = parseFloat(/(\d+(\.\d+)?)px/.exec(font)[1]) * o.max / w; ctx.font = font.replace(/\d+(\.\d+)?px/, px.toFixed(1) + 'px'); } }
  if (o.sombra) { ctx.save(); ctx.fillStyle = 'rgba(5,12,28,0.45)'; ctx.fillText(s, x + o.sombra * 0.4, y + o.sombra); ctx.restore(); }
  if (o.borde) { ctx.lineJoin = 'round'; ctx.lineWidth = o.bw || 10; ctx.strokeStyle = o.borde; ctx.strokeText(s, x, y); }
  ctx.fillStyle = color; ctx.fillText(s, x, y);
  ctx.restore();
}
function banderita(p, x, y, w, h) {
  ctx.save(); rr(x, y, w, h, 5); ctx.clip(); if (FL[p]) cubre(FL[p], x, y, x + w, y + h); ctx.restore();
  ctx.save(); rr(x, y, w, h, 5); ctx.lineWidth = 2; ctx.strokeStyle = COL.tinta; ctx.stroke(); ctx.restore();
}
function pastilla(txt, x, y, font, fondo, color, o = {}) {
  ctx.save(); ctx.font = font; const w = ctx.measureText(txt).width + (o.pad ?? 36); const h = o.h ?? 52;
  const x0 = o.al === 'center' ? x - w / 2 : o.al === 'right' ? x - w : x;
  rr(x0, y - h / 2, w, h, h / 2); ctx.fillStyle = fondo; ctx.fill(); ctx.lineWidth = o.bw ?? 3.5; ctx.strokeStyle = COL.tinta; ctx.stroke();
  ctx.font = font; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = color; ctx.fillText(txt, x0 + w / 2, y + 2);
  ctx.restore();
  return w;
}
const HEXV = Array.from({ length: 6 }, (_, k) => { const a = Math.PI / 6 + (k * Math.PI) / 3; return [Math.cos(a), Math.sin(a)]; });

// ---------------------------------------------------------------- caras
function parpadeo(t, sem) { const per = 2.8 + sem * 2.2, ph = (t + sem * 7.3) % per; return ph < 0.14 ? Math.sin((ph / 0.14) * Math.PI) : 0; }
function cara(x, y, s, t, est = {}) {
  const sem = est.sem ?? 0.3, bl = parpadeo(t, sem), tipo = est.tipo || 'feliz';
  const mira = est.mira || [Math.sin(t * 0.7 + sem * 9) * 0.3, 0.1];
  const ex = s * 0.56, re = s * 0.5;
  ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  if (est.rubor !== false && s > 10) {
    ctx.fillStyle = 'rgba(255,110,140,0.45)';
    for (const sx of [-1, 1]) { ctx.beginPath(); ctx.ellipse(x + sx * s * 1.05, y + s * 0.62, s * 0.26, s * 0.15, 0, 0, Math.PI * 2); ctx.fill(); }
  }
  for (const sx of [-1, 1]) {
    const cx = x + sx * ex;
    const ry = re * (1 - 0.92 * bl) * (tipo === 'apretado' ? 0.8 : 1);
    ctx.fillStyle = '#fff'; ctx.strokeStyle = '#151a22'; ctx.lineWidth = Math.max(1.5, s * 0.1);
    ctx.beginPath(); ctx.ellipse(cx, y, re * 0.86, Math.max(ry, s * 0.04), 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    if (bl < 0.6) {
      const pr = re * (tipo === 'sorpresa' ? 0.3 : 0.42);
      const px = cx + clamp(mira[0], -1, 1) * re * 0.36, py = y + clamp(mira[1], -1, 1) * ry * 0.36;
      ctx.save(); ctx.beginPath(); ctx.ellipse(cx, y, re * 0.86, ry, 0, 0, Math.PI * 2); ctx.clip();
      ctx.fillStyle = '#151a22'; ctx.beginPath(); ctx.arc(px, py, pr, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(px - pr * 0.35, py - pr * 0.38, pr * 0.33, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    if (tipo === 'enfado' || tipo === 'nervioso' || tipo === 'triste' || tipo === 'apretado') {
      const inc = tipo === 'enfado' ? 1 : -0.8;
      ctx.strokeStyle = '#151a22'; ctx.lineWidth = Math.max(2, s * 0.13);
      ctx.beginPath(); ctx.moveTo(cx + sx * re * 0.75, y - re * 1.08 - inc * s * 0.12); ctx.lineTo(cx - sx * re * 0.55, y - re * 1.08 + inc * s * 0.14); ctx.stroke();
    }
  }
  const my = y + s * 0.78;
  ctx.strokeStyle = '#151a22'; ctx.lineWidth = Math.max(1.5, s * 0.1);
  if (est.boca != null && est.boca > 0.05) {
    const o = clamp(est.boca), bw = s * 0.42, bh = s * (0.1 + 0.42 * o);
    ctx.fillStyle = '#6b1520'; ctx.beginPath(); ctx.ellipse(x, my + bh * 0.3, bw, bh, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.save(); ctx.beginPath(); ctx.ellipse(x, my + bh * 0.3, bw, bh, 0, 0, Math.PI * 2); ctx.clip();
    ctx.fillStyle = '#ff6f7f'; ctx.beginPath(); ctx.ellipse(x, my + bh * 1.05, bw * 0.7, bh * 0.55, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  } else if (tipo === 'nervioso' || tipo === 'triste') {
    ctx.beginPath();
    for (let k = 0; k <= 12; k++) { const u = k / 12; const xx = x - s * 0.45 + u * s * 0.9; const yy = my + Math.sin(u * Math.PI * 3) * s * 0.06 + (tipo === 'triste' ? -Math.sin(u * Math.PI) * s * 0.14 : 0); k ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); }
    ctx.stroke();
  } else if (tipo === 'enfado') {
    ctx.beginPath(); ctx.arc(x, my + s * 0.28, s * 0.36, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
  } else if (tipo === 'sorpresa') {
    ctx.fillStyle = '#6b1520'; ctx.beginPath(); ctx.ellipse(x, my + s * 0.08, s * 0.17, s * 0.22, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  } else if (tipo === 'malo') {
    ctx.beginPath(); ctx.moveTo(x - s * 0.45, my - s * 0.05); ctx.quadraticCurveTo(x, my + s * 0.35, x + s * 0.5, my - s * 0.2); ctx.stroke();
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
function hablando(q, t) {
  const b = L.bocadillos.find((x) => x.q === q && t >= x.t0 - 0.05 && t <= x.t1 + 0.1);
  if (!b) return null;
  const i = Math.floor((t - b.t0) * 30);
  return { b, boca: i >= 0 && i < b.boca.length ? b.boca[i] : 0 };
}
function corona(x, y, w, t) {
  ctx.save(); ctx.translate(x, y + Math.sin(t * 3) * 3); ctx.rotate(-0.08);
  const h = w * 0.62;
  ctx.beginPath();
  ctx.moveTo(-w / 2, 0); ctx.lineTo(-w / 2, -h * 0.55); ctx.lineTo(-w / 4, -h * 0.2); ctx.lineTo(0, -h); ctx.lineTo(w / 4, -h * 0.2); ctx.lineTo(w / 2, -h * 0.55); ctx.lineTo(w / 2, 0); ctx.closePath();
  const g = ctx.createLinearGradient(0, -h, 0, 0); g.addColorStop(0, '#ffe979'); g.addColorStop(1, '#f5a20a');
  ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = Math.max(3, w * 0.05); ctx.strokeStyle = COL.tinta; ctx.lineJoin = 'round'; ctx.stroke();
  for (const [cx, cy, c] of [[-w / 4, -h * 0.3, '#ef3b3b'], [0, -h * 0.45, '#2f7de1'], [w / 4, -h * 0.3, '#1fbf5b']]) { ctx.beginPath(); ctx.arc(cx, cy, w * 0.06, 0, Math.PI * 2); ctx.fillStyle = c; ctx.fill(); ctx.lineWidth = 2; ctx.stroke(); }
  ctx.restore();
}

// ---------------------------------------------------------------- bolas y formas
function bola(p, x, y, r, t, o = {}) {
  const a = o.alfa ?? 1;
  if (a <= 0.01 || r < 1) return;
  ctx.save(); ctx.globalAlpha *= a;
  if (o.sombra !== false) { ctx.fillStyle = 'rgba(5,12,28,0.3)'; ctx.beginPath(); ctx.ellipse(x + r * 0.08, y + r * 0.95, r * 0.8, r * 0.18, 0, 0, Math.PI * 2); ctx.fill(); }
  ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.clip();
  if (FL[p]) cubre(FL[p], x - r * 1.25, y - r, x + r * 1.25, y + r); else { ctx.fillStyle = '#ccc'; ctx.fill(); }
  const g = ctx.createRadialGradient(x - r * 0.4, y - r * 0.5, r * 0.1, x, y, r * 1.1);
  g.addColorStop(0, 'rgba(255,255,255,0.38)'); g.addColorStop(0.5, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(0,0,0,0.25)');
  ctx.fillStyle = g; ctx.fillRect(x - r, y - r, 2 * r, 2 * r);
  if (o.gris) { ctx.fillStyle = `rgba(60,66,80,${o.gris})`; ctx.fillRect(x - r, y - r, 2 * r, 2 * r); }
  if (o.rojo) { ctx.fillStyle = `rgba(239,59,59,${o.rojo})`; ctx.fillRect(x - r, y - r, 2 * r, 2 * r); }
  ctx.restore();
  ctx.strokeStyle = '#151a22'; ctx.lineWidth = Math.max(1.5, r * 0.07); ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
  if (o.cara !== false && r > 11) cara(x, y - r * 0.1, r * 0.36, t, { ...(o.est || {}), rubor: r > 30 });
  ctx.restore();
}
// Forma de un país a tamaño real con su bandera. (x,y) = centro de su caja; k = píxeles por unidad.
function formaPais(p, x, y, k, t, o = {}) {
  const f = D.paises[p].forma;
  const a = o.alfa ?? 1, esc = o.esc ?? 1, rot = o.rot || 0;
  const cx = (f.bbox[0] + f.bbox[2]) / 2, cy = (f.bbox[1] + f.bbox[3]) / 2;
  const kk = k * esc;
  ctx.save(); ctx.globalAlpha *= a;
  ctx.translate(x, y); ctx.rotate(rot); ctx.scale(kk, kk); ctx.translate(-cx, -cy);
  const lw = 1 / kk;
  if (o.sombra !== false) { ctx.save(); ctx.translate(6 * lw, 10 * lw); ctx.fillStyle = 'rgba(5,12,28,0.35)'; ctx.fill(PF[p]); ctx.restore(); }
  ctx.save(); ctx.clip(PF[p]);
  if (FL[p]) cubre(FL[p], f.bbox[0], f.bbox[1], f.bbox[2], f.bbox[3]); else { ctx.fillStyle = '#ccc'; ctx.fill(PF[p]); }
  if (o.rojo) { ctx.fillStyle = `rgba(239,59,59,${o.rojo})`; ctx.fillRect(f.bbox[0], f.bbox[1], f.bbox[2] - f.bbox[0], f.bbox[3] - f.bbox[1]); }
  if (o.gris) { ctx.fillStyle = `rgba(60,66,80,${o.gris})`; ctx.fillRect(f.bbox[0], f.bbox[1], f.bbox[2] - f.bbox[0], f.bbox[3] - f.bbox[1]); }
  ctx.restore();
  ctx.lineJoin = 'round'; ctx.strokeStyle = '#151a22'; ctx.lineWidth = (o.lw ?? 3) * lw; ctx.stroke(PF[p]);
  if (o.brillo) { ctx.strokeStyle = o.brillo; ctx.lineWidth = 7 * lw; ctx.globalAlpha *= 0.9; ctx.stroke(PF[p]); }
  ctx.restore();
  // cara
  const fx = (f.cara[0] - cx) * kk, fy = (f.cara[1] - cy) * kk;
  const hx = x + fx * Math.cos(rot) - fy * Math.sin(rot), hy = y + fx * Math.sin(rot) + fy * Math.cos(rot);
  const s = clamp(Math.min(f.rin * kk * 0.55, f.r * kk * 0.14), 0, o.smax ?? 46);
  if (o.cara !== false && s >= 7) { ctx.save(); ctx.globalAlpha *= a; cara(hx, hy, s, t, o.est || {}); ctx.restore(); }
  return { x: hx, y: hy, s: Math.max(s, 12) };
}
// Estado de México a tamaño real, con relieve (depth en px) y brillo.
function formaEstado(e, x, y, k, t, o = {}) {
  const st = D.estados[e];
  const a = o.alfa ?? 1, esc = o.esc ?? 1, depth = o.depth ?? 10;
  const cx = (st.bbox[0] + st.bbox[2]) / 2, cy = (st.bbox[1] + st.bbox[3]) / 2;
  const kk = k * esc;
  ctx.save(); ctx.globalAlpha *= a;
  ctx.translate(x, y); ctx.scale(kk, kk); ctx.translate(-cx, -cy);
  const lw = 1 / kk;
  // sombra en el suelo
  ctx.save(); ctx.translate((depth * 0.6 + 10) * lw, (depth + 16) * lw); ctx.fillStyle = 'rgba(5,12,28,0.32)'; ctx.fill(PE[e]); ctx.restore();
  // relieve
  const oscuro = sombraDe(st.color, 0.55);
  for (let d = depth; d > 0; d -= 1.5) { ctx.save(); ctx.translate(d * 0.5 * lw, d * lw); ctx.fillStyle = oscuro; ctx.fill(PE[e]); ctx.restore(); }
  ctx.save(); ctx.translate(depth * 0.5 * lw, depth * lw); ctx.strokeStyle = '#151a22'; ctx.lineWidth = 3 * lw; ctx.stroke(PE[e]); ctx.restore();
  // cara superior
  const g = ctx.createLinearGradient(st.bbox[0], st.bbox[1], st.bbox[2], st.bbox[3]);
  g.addColorStop(0, sombraDe(st.color, 1.25)); g.addColorStop(1, st.color);
  ctx.fillStyle = g; ctx.fill(PE[e]);
  if (o.glow) { ctx.save(); ctx.globalAlpha *= o.glow; ctx.fillStyle = '#fff'; ctx.fill(PE[e]); ctx.restore(); }
  ctx.save(); ctx.clip(PE[e]); ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 8 * lw; ctx.translate(2 * lw, 3 * lw); ctx.stroke(PE[e]); ctx.restore();
  ctx.lineJoin = 'round'; ctx.strokeStyle = '#151a22'; ctx.lineWidth = 3.5 * lw; ctx.stroke(PE[e]);
  ctx.restore();
  const hx = x + (st.cara[0] - cx) * kk, hy = y + (st.cara[1] - cy) * kk;
  const s = clamp(Math.min(st.rin * kk * 0.5, st.r * kk * 0.13), 0, o.smax ?? 58);
  if (o.cara !== false && s >= 7) { ctx.save(); ctx.globalAlpha *= a; cara(hx, hy, s, t, o.est || { tipo: 'malo', sem: hash(e) }); ctx.restore(); }
  return { x: hx, y: hy, s: Math.max(s, 14) };
}
function sombraDe(hex, f) {
  const n = parseInt(hex.slice(1), 16);
  const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => Math.round(clamp(f > 1 ? v + (255 - v) * (f - 1) : v * f, 0, 255)));
  return `rgb(${c.join(',')})`;
}
// Explosión: partículas con los colores de la bandera (deterministas: dependen solo de t)
function explota(x, y, t0, t, sem, cols, n = 22, fuerza = 1) {
  const u = t - t0;
  if (u < 0 || u > 1.1) return;
  ctx.save();
  // anillo
  const ra = clamp(u / 0.45);
  ctx.globalAlpha = 1 - ra; ctx.strokeStyle = '#fff'; ctx.lineWidth = 10 * (1 - ra) + 1;
  ctx.beginPath(); ctx.arc(x, y, (20 + 120 * E.out(ra)) * fuerza, 0, Math.PI * 2); ctx.stroke();
  // destello
  if (u < 0.12) { ctx.globalAlpha = 1 - u / 0.12; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x, y, 60 * fuerza, 0, Math.PI * 2); ctx.fill(); }
  for (let j = 0; j < n; j++) {
    const h1 = hash(sem + '|' + j), h2 = hash(j + '#' + sem), h3 = hash(sem + j * 31);
    const ang = h1 * Math.PI * 2, v = (260 + 520 * h2) * fuerza;
    const px = x + Math.cos(ang) * v * u, py = y + Math.sin(ang) * v * u + 900 * u * u * fuerza;
    const s = (8 + 10 * h3) * fuerza * (1 - u / 1.1);
    ctx.globalAlpha = clamp(1.2 - u);
    ctx.fillStyle = (cols && cols.length) ? cols[j % cols.length] : '#fff';
    ctx.save(); ctx.translate(px, py); ctx.rotate(u * (6 + 10 * h1)); ctx.fillRect(-s / 2, -s / 2, s, s * 0.7);
    ctx.strokeStyle = 'rgba(20,25,35,0.6)'; ctx.lineWidth = 1.2; ctx.strokeRect(-s / 2, -s / 2, s, s * 0.7); ctx.restore();
  }
  ctx.restore();
}
function sello(txt, x, y, esc, u, col = COL.rojo) {
  ctx.save();
  ctx.translate(x, y); ctx.rotate(-0.12); const k = esc * (1.9 - 0.9 * E.out(u)); ctx.scale(k, k);
  ctx.globalAlpha *= clamp(u * 2);
  ctx.font = LILITA(100); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const w = ctx.measureText(txt).width + 60;
  ctx.lineWidth = 10; ctx.strokeStyle = col; rr(-w / 2, -66, w, 132, 22); ctx.stroke();
  ctx.lineJoin = 'round'; ctx.lineWidth = 16; ctx.strokeStyle = '#fff'; ctx.strokeText(txt, 0, 4);
  ctx.fillStyle = col; ctx.fillText(txt, 0, 4);
  ctx.restore();
}

// ---------------------------------------------------------------- preparación
function prepara() {
  for (const [k, st] of Object.entries(D.estados)) PE[k] = new Path2D(st.path);
  for (const [k, p] of Object.entries(D.paises)) {
    if (p.forma) PF[k] = new Path2D(p.forma.path);
    if (p.mundo.path) PMU[k] = new Path2D(p.mundo.path);
  }
  PNEUTRA = new Path2D(); for (const s of D.neutra) PNEUTRA.addPath(new Path2D(s));
  PMXM = new Path2D(D.mxMundo.path);
  PMXF = new Path2D(D.mexico.path);
  if (D.hoy) PHOY = new Path2D(D.hoy.path);
  TX = { tit1: 'SI UN ESTADO DE MÉXICO', tit2: 'ES MÁS GRANDE QUE TU PAÍS…', tit3: '¡DESAPARECE!', cifrasA: '32 ESTADOS', cifrasB: '194 PAÍSES', unidad: 'ESTADO', regla: 'LA REGLA: ESTADO MÁS GRANDE = PAÍS FUERA', final1: '¿QUÉ ESTADO SE COMIÓ', final2: 'A TU PAÍS?', jefe: 'MÉXICO', ...(D.textos || {}) };
  NE = Object.keys(D.estados).length;
  ORDEN = Object.keys(D.estados).sort((a, b) => D.estados[b].area - D.estados[a].area);
  for (const a of L.acc) (A[a.a] = A[a.a] || []).push(a);
  TE = Object.entries(L.te).map(([p, t]) => ({ p, t })).sort((a, b) => a.t - b.t);
  // México: miniatura (arriba a la izquierda) y grande (despegue)
  const b = D.mexico.bbox, bw = b[2] - b[0], bh = b[3] - b[1];
  const ajusta = (x0, y0, x1, y1) => { const k = Math.min((x1 - x0) / bw, (y1 - y0) / bh); return { k, tx: (x0 + x1) / 2 - k * (b[0] + b[2]) / 2, ty: (y0 + y1) / 2 - k * (b[1] + b[3]) / 2 }; };
  INSET = ajusta(38, 128, 306, 290);
  BIG = ajusta(260, 150, 1660, 900);
  // rondas: duración, siguiente, diseño de la arena
  const R = L.rondas;
  R.forEach((r, i) => {
    r.tr = r.racha ? TRR : TR;
    const sig = R[i + 1];
    const otros = [...(A.jefe || []), ...(A.gancho || [])].map((a) => a.t).filter((x) => x > r.t);
    r.fin = Math.min(r.tMundo ?? 1e9, sig ? sig.t : 1e9, ...otros);
    r.siguiente = sig ? sig.t : 1e9;
    const conSalva = !r.racha || r.tSalva != null || (A.versus || []).some((v) => v.e === r.e);
    r.lay = disena(r.e, [...r.victimas.map((p) => ({ p })), ...(conSalva ? [{ p: r.salva, salva: true }] : [])], r.racha);
    const te = Object.fromEntries(r.elim.map((x) => [x.p, x.t]));
    r.lay.items.forEach((it) => { it.te = te[it.p] ?? null; });
  });
  for (const a of A.adelanto || []) a.lay = disena(a.e, a.paises.map((p) => ({ p })), false);
  for (const a of A.regla || []) a.lay = disena(D.regla.e, [{ p: D.regla.p }], false);
  // tramos de mapa oscurecido
  const ov = (t0, t1, nivel) => OV.push({ t0, t1, nivel });
  for (const r of R) ov(r.t, r.fin, 0.86);
  for (const a of A.titulo || []) ov(a.t, a.th, 0.3);
  for (const a of A.cifras || []) ov(a.t, a.th, 0.8);
  for (const a of A.adelanto || []) ov(a.t, a.th, 0.86);
  for (const a of A.jefeAdelanto || []) ov(a.t, a.th, 0.86);
  for (const a of A.comenta || []) ov(a.t, a.th, 0.6);
  for (const a of A.regla || []) ov(a.t, a.th, 0.86);
  for (const a of A.versus || []) ov(a.t, a.th + 0.3, 0.9);
  for (const a of A.gancho || []) ov(a.t, a.th, 0.8);
  const jefe = A.jefe && A.jefe[0], ola = A.ola && A.ola[0];
  if (jefe) ov(jefe.t + 0.9, ola ? ola.t : jefe.t + 6, 0.86);
  for (const a of A.hispano || []) ov(a.t, L.total, 0.7);
  for (const a of A.final || []) ov(a.t, L.total, 0.8);
  // sacudidas
  for (const a of A.titulo || []) if (a.t2) SACUDIDAS.push({ t: a.t2, amp: 16, dur: 0.6 });
  for (const r of R) { let ult = -1; for (const x of r.elim) if (r.victimas.length >= 9 && x.t - ult > 0.2) { SACUDIDAS.push({ t: x.t, amp: 4, dur: 0.25 }); ult = x.t; } }
  for (const r of R) if ((r.e === 'chh' || r.victimas.length >= 25) && r.elim.length) SACUDIDAS.push({ t: r.elim[0].t, amp: 18, dur: 0.8 });
  if (jefe) SACUDIDAS.push({ t: jefe.t + 1.3, amp: 26, dur: 0.9 });
  if (ola) SACUDIDAS.push({ t: ola.t, amp: 9, dur: (ola.th || ola.t + 6) - ola.t });
  // sonidos
  const ev = (tipo, t, o = {}) => EVENTOS.push({ tipo, t: +t.toFixed(3), ...o });
  for (const r of R) {
    ev(r.racha ? 'whoosh' : 'sweep', r.t, { vol: r.racha ? 0.7 : 0.6 });
    if (!r.racha) ev('whoosh', r.t + r.tr * 0.55);
    r.lay.items.slice(0, 10).forEach((it, i) => ev('click', r.t + r.tr * 0.8 + i * 0.06, { vol: 0.35 }));
    r.elim.forEach((x, i) => ev('pop', x.t, { tono: hash(x.p), vol: r.elim.length > 9 ? 0.7 : 1 }));
    if (r.tSalva) ev('ding', r.tSalva);
    if (r.racha || r.tNadie) ev('stamp', (r.tNadie ?? r.t + 0.5));
    if (r.tMundo) ev('sweep', r.tMundo, { vol: 0.5 });
  }
  for (const a of A.versus || []) { ev('whoosh', a.t); ev('stamp', a.t + 1.25); }
  for (const a of A.titulo || []) { ev('whoosh', a.t); if (a.t2) ev('hit', a.t2); }
  for (const a of A.cifras || []) { ev('pop', a.t, { tono: 0.3 }); if (a.t2) ev('pop', a.t2, { tono: 0.7 }); }
  for (const a of A.adelanto || []) ev('whoosh', a.t);
  for (const a of A.jefeAdelanto || []) ev('hit', a.t + 0.2, { vol: 0.7 });
  for (const a of A.comenta || []) ev('pop', a.t);
  for (const a of A.regla || []) { ev('whoosh', a.t); if (a.t2) ev('pop', a.t2); }
  for (const a of A.gancho || []) { ev('whoosh', a.t); ev('stamp', a.t + 0.35, { vol: 0.8 }); }
  for (const a of A.like || []) { ev('pop', a.t); ev('click', a.t + 0.7); ev('ding', a.t + 0.75); }
  if (jefe) { ev('riser', jefe.t + 0.3); ev('hit', jefe.t + 1.3); }
  if (ola) { ev('hit', ola.t, { vol: 0.8 }); for (const p of D.victimasMX) ev('pop', L.te[p], { tono: hash(p), vol: 0.55 }); }
  for (const a of A.sobreviven || []) { (a.ts || []).forEach((t, i) => ev('pop', t, { tono: 0.2 + i / 15 })); if (a.ts) ev('fanfare', a.ts[a.ts.length - 1] + 0.7); }
  for (const a of A.hispano || []) ev('shimmer', a.t);
  for (const a of A.final || []) ev('whoosh', a.t);
  for (const a of A.suscribe || []) ev('click', a.t + 0.5);
  EVENTOS.sort((a, b) => a.t - b.t);
}

// Arena: el estado a la izquierda y sus víctimas (+ el que se salva) a la derecha, todos a la misma escala.
const ZL0 = { x0: 360, y0: 190, x1: 900, y1: 790 };
const ZR0 = { x0: 950, y0: 225, x1: 1880, y1: 905 };
// rondas con muchísimos países: más sitio para las banderas
const ZLM = { x0: 250, y0: 230, x1: 700, y1: 790 };
const ZRM = { x0: 740, y0: 205, x1: 1890, y1: 930 };
function disena(e, items, racha) {
  const st = D.estados[e];
  const sw = st.bbox[2] - st.bbox[0], sh = st.bbox[3] - st.bbox[1];
  const bolas = items.length > 14, masa = items.length > 40;
  const ZR = masa ? ZRM : ZR0, ZL = masa ? ZLM : ZL0;
  let RB = 40;
  const tam = (it, k) => {
    const f = D.paises[it.p].forma;
    if (bolas) return { w: 2 * RB, h: 2 * RB, bola: true, wc: 2 * RB + (masa ? 30 : 36), rad: RB };
    const ua = D.paises[it.p].area / (D.km * D.km);
    if (!f || D.paises[it.p].area < 10) {
      const rad = Math.sqrt(ua / Math.PI) * k;
      if (rad < 13) return { w: 52, h: 52, bola: true, mini: true, rad: 26 };
      return { w: 2 * rad, h: 2 * rad, bola: true, rad };
    }
    const bw = f.bbox[2] - f.bbox[0], bh = f.bbox[3] - f.bbox[1];
    if (ua / (bw * bh) < 0.14) {
      const rad = Math.sqrt(ua / Math.PI) * k;
      if (rad < 13) return { w: 52, h: 52, bola: true, mini: true, rad: 26 };
      return { w: 2 * rad, h: 2 * rad, bola: true, rad };
    }
    const w = (f.bbox[2] - f.bbox[0]) * k, h = (f.bbox[3] - f.bbox[1]) * k;
    if (Math.max(w, h) < 26) return { w: 52, h: 52, bola: true, mini: true, rad: 26 };
    return { w, h, bola: false };
  };
  const ETQ = masa ? 30 : bolas ? 54 : 58, GAP = masa ? 8 : bolas ? 14 : 34;
  function empaca(k) {
    const filas = []; let fila = [], ancho = 0;
    for (const it of items) {
      const s = tam(it, k);
      const w = s.wc || Math.max(s.w, 120);
      if (fila.length && ancho + GAP + w > ZR.x1 - ZR.x0) { filas.push(fila); fila = []; ancho = 0; }
      fila.push({ ...it, ...s, wc: w }); ancho += (fila.length > 1 ? GAP : 0) + w;
    }
    if (fila.length) filas.push(fila);
    const alto = filas.reduce((s, f) => s + Math.max(...f.map((x) => x.h)) + ETQ, 0) + GAP * (filas.length - 1);
    return { filas, alto, ok: alto <= ZR.y1 - ZR.y0 };
  }
  let lo = 1e-4, hi = Math.min((ZL.x1 - ZL.x0) / sw, (ZL.y1 - ZL.y0 - 60) / sh);
  if (bolas) while (RB > 18 && !empaca(hi).ok) RB -= 2;
  if (!empaca(hi).ok) { for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (empaca(m).ok) lo = m; else hi = m; } hi = lo; }
  const k = hi;
  const pk = empaca(k);
  const out = [];
  let y = (ZR.y0 + ZR.y1) / 2 - pk.alto / 2;
  for (const fila of pk.filas) {
    const hf = Math.max(...fila.map((x) => x.h));
    const ancho = fila.reduce((s, x) => s + x.wc, 0) + GAP * (fila.length - 1);
    let x = (ZR.x0 + ZR.x1) / 2 - ancho / 2;
    for (const it of fila) { out.push({ ...it, x: x + it.wc / 2, y: y + hf - it.h / 2, base: y + hf }); x += it.wc + GAP; }
    y += hf + ETQ + GAP;
  }
  // el estado, centrado en su zona (y apoyado más o menos a la misma altura)
  return { k, e, sx: (ZL.x0 + ZL.x1) / 2, sy: (ZL.y0 + ZL.y1) / 2, items: out, bolas, masa, zr: ZR };
}

// ---------------------------------------------------------------- estado del juego en t
function nElim(t) { let lo = 0, hi = TE.length; while (lo < hi) { const m = (lo + hi) >> 1; if (TE[m].t <= t) lo = m + 1; else hi = m; } return lo; }
const vivosEn = (t) => D.jugadores.length - nElim(t);
function rondaEn(t) { let r = null; for (const x of L.rondas) { if (x.t <= t) r = x; else break; } return r; }
function oscuro(t) {
  let v = 0;
  for (const o of OV) {
    if (t < o.t0 - 0.05 || t > o.t1 + 0.45) continue;
    v = Math.max(v, o.nivel * Math.min(clamp((t - o.t0) / 0.35), 1 - clamp((t - o.t1) / 0.4)));
  }
  return v;
}
function sacude(t) {
  let dx = 0, dy = 0;
  for (const s of SACUDIDAS) {
    const u = (t - s.t) / s.dur;
    if (u < 0 || u > 1) continue;
    const a = s.amp * (1 - u) * (1 - u);
    dx += a * Math.sin(t * 71 + s.t * 13); dy += a * Math.cos(t * 59 + s.t * 7);
  }
  return [dx, dy];
}

// ---------------------------------------------------------------- mapamundi (en caché)
const MAPA = { n: -1, c: null, b: null };
function oceano(c, w, h) {
  const g = c.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, '#5ec0ff'); g.addColorStop(1, '#2a86dc');
  c.fillStyle = g; c.fillRect(0, 0, w, h);
  c.save(); c.strokeStyle = 'rgba(255,255,255,0.10)'; c.lineWidth = 2;
  const l = 46, dx = Math.sqrt(3) * l, dy = 1.5 * l;
  for (let j = -1; j * dy < h + l; j++) for (let i = -1; i * dx < w + dx; i++) {
    const x = i * dx + (j % 2 ? dx / 2 : 0), y = j * dy;
    c.beginPath(); for (const [vx, vy] of HEXV) c.lineTo(x + vx * l, y + vy * l); c.closePath(); c.stroke();
  }
  c.restore();
  const v = c.createRadialGradient(w / 2, h / 2, h * 0.35, w / 2, h / 2, h * 1.05);
  v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(4,20,60,0.35)');
  c.fillStyle = v; c.fillRect(0, 0, w, h);
}
function pintaMapa(n) {
  if (!MAPA.c) { MAPA.c = document.createElement('canvas'); MAPA.c.width = W; MAPA.c.height = H; MAPA.b = document.createElement('canvas'); MAPA.b.width = W; MAPA.b.height = H; }
  const c = MAPA.c.getContext('2d');
  const muertos = new Set(TE.slice(0, n).map((x) => x.p));
  oceano(c, W, H);
  c.lineJoin = 'round';
  // halo blanco de la costa
  c.save(); c.strokeStyle = 'rgba(255,255,255,0.35)'; c.lineWidth = 6; c.stroke(PNEUTRA);
  for (const p of D.jugadores) if (PMU[p] && !muertos.has(p)) c.stroke(PMU[p]);
  c.stroke(PMXM); c.restore();
  c.fillStyle = '#ece6d3'; c.fill(PNEUTRA); c.strokeStyle = '#a49c86'; c.lineWidth = 0.8; c.stroke(PNEUTRA);
  for (const p of D.jugadores) {
    const m = D.paises[p].mundo;
    const chico = !PMU[p] || m.a < 40;
    if (muertos.has(p)) {
      c.save(); c.setLineDash([4, 3]); c.strokeStyle = 'rgba(255,255,255,0.55)'; c.lineWidth = 1;
      if (chico) { c.beginPath(); c.arc(m.c[0], m.c[1], 4, 0, Math.PI * 2); c.stroke(); }
      else { c.fillStyle = 'rgba(10,40,90,0.22)'; c.fill(PMU[p]); c.stroke(PMU[p]); }
      c.restore();
      continue;
    }
    if (chico) {
      c.save(); c.beginPath(); c.arc(m.c[0], m.c[1], 4.6, 0, Math.PI * 2); c.clip(); if (FL[p]) cubre(FL[p], m.c[0] - 6, m.c[1] - 4.6, m.c[0] + 6, m.c[1] + 4.6, c); c.restore();
      c.beginPath(); c.arc(m.c[0], m.c[1], 4.6, 0, Math.PI * 2); c.strokeStyle = '#1b2430'; c.lineWidth = 1; c.stroke();
    } else {
      c.save(); c.clip(PMU[p]); if (FL[p]) cubre(FL[p], m.bbox[0], m.bbox[1], m.bbox[2], m.bbox[3], c); c.restore();
      c.strokeStyle = '#1b2430'; c.lineWidth = 0.9; c.stroke(PMU[p]);
    }
  }
  // México (el atacante), siempre con su bandera
  const b = D.mxMundo.bbox;
  c.save(); c.clip(PMXM); cubre(FL.mx, b[0], b[1], b[2], b[3], c); c.restore();
  c.strokeStyle = '#1b2430'; c.lineWidth = 2; c.stroke(PMXM);
  const cb = MAPA.b.getContext('2d');
  cb.filter = 'blur(5px)'; cb.drawImage(MAPA.c, 0, 0); cb.filter = 'none';
  cb.fillStyle = 'rgba(8,18,40,0.6)'; cb.fillRect(0, 0, W, H);
  MAPA.n = n;
}
function mundo(t, ov) {
  const n = nElim(t);
  if (n !== MAPA.n) pintaMapa(n);
  ctx.drawImage(MAPA.c, 0, 0);
  if (ov > 0) { ctx.save(); ctx.globalAlpha = clamp(ov / 0.86); ctx.drawImage(MAPA.b, 0, 0); ctx.restore(); }
  const vis = 1 - clamp(ov / 0.6);
  if (vis <= 0.02) return;
  ctx.save(); ctx.globalAlpha = vis;
  // desapariciones en el mapa
  for (let i = Math.max(0, n - 70); i < n; i++) {
    const { p, t: te } = TE[i];
    const u = t - te;
    if (u > 1.2) continue;
    const m = D.paises[p].mundo;
    if (PMU[p] && m.a >= 40 && u < 0.5) {
      const k = 1 - E.in(clamp(u / 0.5));
      ctx.save(); ctx.translate(m.c[0], m.c[1]); ctx.scale(k, k); ctx.translate(-m.c[0], -m.c[1]);
      ctx.clip(PMU[p]); if (FL[p]) cubre(FL[p], m.bbox[0], m.bbox[1], m.bbox[2], m.bbox[3]); ctx.fillStyle = `rgba(239,59,59,${0.6 * (1 - k)})`; ctx.fill(PMU[p]); ctx.restore();
    }
    explota(m.c[0], m.c[1], te, t, p, FCOL[p], 10, 0.45);
  }
  // marcas rojas de la última ronda
  const r = rondaEn(t);
  if (r && r.tMundo && t >= r.tMundo && t < r.tMundo + 3.2) {
    const u = t - r.tMundo;
    for (const x of r.elim) {
      const m = D.paises[x.p].mundo;
      const a = clamp(u / 0.3) * (1 - clamp((u - 2.6) / 0.6));
      ctx.save(); ctx.globalAlpha *= a;
      ctx.strokeStyle = COL.rojo; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(m.c[0], m.c[1], 13 + 4 * Math.sin(u * 8), 0, Math.PI * 2); ctx.stroke();
      ctx.lineWidth = 4.5; ctx.beginPath(); ctx.moveTo(m.c[0] - 7, m.c[1] - 7); ctx.lineTo(m.c[0] + 7, m.c[1] + 7); ctx.moveTo(m.c[0] + 7, m.c[1] - 7); ctx.lineTo(m.c[0] - 7, m.c[1] + 7); ctx.stroke();
      ctx.restore();
    }
    const a = clamp(u / 0.3) * (1 - clamp((u - 2.6) / 0.6));
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(W / 2, 150); const k = 0.7 + 0.3 * E.back(clamp(u / 0.4)); ctx.scale(k, k);
    pastilla(`${D.estados[r.e].nombre.toUpperCase()} ELIMINÓ ${r.elim.length} ${r.elim.length === 1 ? 'PAÍS' : 'PAÍSES'}`, 0, 0, FUENTE(900, 34), COL.rojo, '#fff', { al: 'center', h: 66, pad: 56 });
    ctx.restore();
  }
  // ojos de los países que siguen vivos (miran a México, nerviosos si les toca pronto)
  const [mx, my] = D.mxMundo.c;
  for (const p of D.jugadores) {
    const m = D.paises[p].mundo;
    if (!PMU[p] || m.rin < 9) continue;
    const te = L.te[p];
    if (te != null && te <= t) continue;
    const s = clamp(m.rin * 0.42, 4, 14);
    const d = Math.hypot(mx - m.ojos[0], my - m.ojos[1]) || 1;
    const nerv = te != null && te - t < 6;
    cara(m.ojos[0], m.ojos[1], s, t, { mira: [(mx - m.ojos[0]) / d, (my - m.ojos[1]) / d], sem: hash(p), tipo: nerv ? 'nervioso' : 'feliz', rubor: false });
  }
  ctx.restore();
}

// ---------------------------------------------------------------- México pequeño (arriba a la izquierda) y despegue
function mapaMexico(T, t, actual, hueco, alfa = 1) {
  ctx.save(); ctx.globalAlpha *= alfa;
  ctx.setTransform(T.k, 0, 0, T.k, T.tx, T.ty);
  const lw = 1 / T.k;
  ctx.save(); ctx.translate(4 * lw, 7 * lw); ctx.fillStyle = 'rgba(5,12,28,0.35)'; ctx.fill(PMXF); ctx.restore();
  const n = actual ? D.estados[actual].n : 0;
  if (D.hoy) { ctx.fillStyle = '#e8dcb8'; ctx.fill(PMXF); }
  const col = (k) => { const st = D.estados[k]; return st.n < n ? '#6b7385' : k === actual ? sombraDe(st.color, 1.1) : st.color; };
  for (const k of ORDEN) {
    if (D.estados[k].anillo || (k === actual && hueco)) continue;
    ctx.fillStyle = col(k); ctx.fill(PE[k]);
    if (D.hoy) { ctx.strokeStyle = 'rgba(20,25,35,0.75)'; ctx.lineWidth = 1.1 * lw; ctx.stroke(PE[k]); }
  }
  if (!D.hoy) { ctx.strokeStyle = 'rgba(20,25,35,0.75)'; ctx.lineWidth = 1.1 * lw; for (const k of ORDEN) ctx.stroke(PE[k]); }
  if (D.hoy) {
    // lo que le queda hoy a México, con su bandera
    const b = D.hoy.bbox;
    ctx.save(); ctx.clip(PHOY); if (FL.mx) cubre(FL.mx, b[0], b[1], b[2], b[3]); ctx.restore();
    ctx.strokeStyle = '#151a22'; ctx.lineWidth = 1.8 * lw; ctx.stroke(PHOY);
  }
  if (actual && hueco && !D.estados[actual].anillo) { ctx.fillStyle = 'rgba(10,20,40,0.75)'; ctx.fill(PE[actual]); }
  // islas diminutas: un punto (si no, no se verían)
  for (const k of ORDEN) {
    const st = D.estados[k];
    if (!st.anillo) continue;
    const x = (st.bbox[0] + st.bbox[2]) / 2, y = (st.bbox[1] + st.bbox[3]) / 2;
    if (!(k === actual && hueco)) { ctx.beginPath(); ctx.arc(x, y, 5.5 * lw, 0, Math.PI * 2); ctx.fillStyle = col(k); ctx.fill(); ctx.strokeStyle = '#151a22'; ctx.lineWidth = 1.6 * lw; ctx.stroke(); }
    if (k === actual) {
      ctx.save(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.5 * lw;
      if (hueco) { ctx.setLineDash([3 * lw, 3 * lw]); ctx.beginPath(); ctx.arc(x, y, 6 * lw, 0, Math.PI * 2); ctx.stroke(); }
      else { ctx.lineWidth = 4 * lw; for (let i = 0; i < 3; i++) { const w = (t * 1.2 + i / 3) % 1; ctx.save(); ctx.globalAlpha *= 1 - w; ctx.beginPath(); ctx.arc(x, y, (10 + 46 * w) * lw, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); } }
      ctx.restore();
    }
  }
  if (actual && !hueco && !D.estados[actual].anillo) {
    const g = 0.5 + 0.5 * Math.sin(t * 9);
    ctx.save(); ctx.globalAlpha *= 0.35 + 0.4 * g; ctx.fillStyle = '#fff'; ctx.fill(PE[actual]); ctx.restore();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 3.5 * lw; ctx.stroke(PE[actual]);
  }
  if (hueco && !D.estados[actual].anillo) { ctx.save(); ctx.setLineDash([5 * lw, 4 * lw]); ctx.strokeStyle = '#fff'; ctx.lineWidth = 2 * lw; ctx.stroke(PE[actual]); ctx.restore(); }
  ctx.strokeStyle = '#151a22'; ctx.lineWidth = 2.6 * lw; ctx.stroke(PMXF);
  ctx.restore();
}
function lerpT(a, b, u) { const k = Math.exp(lerp(Math.log(a.k), Math.log(b.k), u)); const cx = (bb) => [(960 - bb.tx) / bb.k, (540 - bb.ty) / bb.k]; return { k, tx: lerp(a.tx, b.tx, u), ty: lerp(a.ty, b.ty, u) }; }
function posEstadoEn(T, e) { const st = D.estados[e]; return [T.k * (st.bbox[0] + st.bbox[2]) / 2 + T.tx, T.k * (st.bbox[1] + st.bbox[3]) / 2 + T.ty]; }
function inset(t) {
  const r = rondaEn(t);
  const j = A.jefe ? A.jefe[0].t : 1e9;
  if (!r || t > j + 0.6) return;
  if (t < r.t + r.tr) return; // durante el despegue lo pinta despegue()
  const a = 1 - clamp((t - j) / 0.5);
  ctx.save(); ctx.globalAlpha = a;
  tarjeta(24, 108, 296, 196, { r: 18, fondo: 'rgba(255,255,255,0.93)' });
  mapaMexico(INSET, t, r.e, true);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  texto(`${TX.unidad} ${D.estados[r.e].n} DE ${NE}`, 172, 296, FUENTE(900, 15), COL.gris, { al: 'center' });
  ctx.restore();
}
// Devuelve la posición/escala del estado durante el despegue (o null si ya está en la arena)
function despegue(r, t) {
  const u = (t - r.t) / r.tr;
  if (u < 0 || u >= 1) return null;
  const lay = r.lay, e = r.e;
  if (r.racha) {
    // vuelo directo desde la miniatura
    mapaMexico(INSET, t, e, u > 0.15, 1);
    const p0 = posEstadoEn(INSET, e), v = E.io(clamp((u - 0.1) / 0.9));
    const k = Math.exp(lerp(Math.log(INSET.k), Math.log(lay.k), v));
    return { x: lerp(p0[0], lay.sx, v), y: lerp(p0[1], lay.sy, v) - Math.sin(v * Math.PI) * 160, k, depth: lerp(2, 10, v), glow: 0, esc: 1 };
  }
  // 1) México crece  2) el estado se despega  3) vuela a la arena y México vuelve a su sitio
  let T;
  if (u < 0.3) T = lerpT(INSET, BIG, E.io(u / 0.3));
  else if (u < 0.6) T = BIG;
  else T = lerpT(BIG, INSET, E.io((u - 0.6) / 0.4));
  const hueco = u >= 0.3;
  if (u > 0.8) { ctx.save(); ctx.globalAlpha = clamp((u - 0.8) / 0.2); tarjeta(24, 108, 296, 196, { r: 18, fondo: 'rgba(255,255,255,0.93)' }); ctx.restore(); }
  mapaMexico(T, t, e, hueco, 1);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (u < 0.3) return null; // aún pegado (brilla en el mapa)
  const p0 = posEstadoEn(BIG, e);
  if (u < 0.55) {
    const v = E.out((u - 0.3) / 0.25);
    return { x: p0[0], y: p0[1] - 30 * v, k: BIG.k, esc: 1 + 0.12 * v, depth: 16 * v, glow: 0.3 * (1 - v) };
  }
  const v = E.io((u - 0.55) / 0.45);
  const k0 = BIG.k * 1.12;
  const k = Math.exp(lerp(Math.log(k0), Math.log(lay.k), v));
  return { x: lerp(p0[0], lay.sx, v), y: lerp(p0[1] - 30, lay.sy, v) - Math.sin(v * Math.PI) * 220, k, esc: 1, depth: lerp(16, 12, v), glow: 0 };
}

// ---------------------------------------------------------------- arena
function etiquetaEstado(e, x, y, a) {
  const st = D.estados[e];
  ctx.save(); ctx.globalAlpha *= a;
  texto(st.nombre.toUpperCase(), x, y, LILITA(66), '#fff', { al: 'center', borde: COL.tinta, bw: 12, max: 560, sombra: 6 });
  pastilla(`${fmtA(st.area)} km²`, x, y + 44, FUENTE(900, 28), COL.amar, COL.tinta, { al: 'center', h: 50 });
  ctx.restore();
}
function arena(r, t, lay, o = {}) {
  const a = o.alfa ?? 1;
  if (a <= 0.01) return;
  const e = lay.e;
  // el estado
  const vuelo = o.vuelo;
  const st = D.estados[e];
  const sh = (st.bbox[3] - st.bbox[1]) * lay.k;
  const h = hablando(e, t);
  const enojo = lay.items.some((it) => it.te != null && t >= it.te - 0.4 && t < it.te + 1);
  const est = { tipo: enojo ? 'enfado' : 'malo', boca: h ? h.boca : null, sem: hash(e), mira: [0.9, 0.1] };
  let head;
  ctx.save(); ctx.globalAlpha = a;
  if (vuelo) head = formaEstado(e, vuelo.x, vuelo.y, vuelo.k, t, { depth: vuelo.depth, esc: vuelo.esc, glow: vuelo.glow, est });
  else {
    const bob = Math.sin(t * 2.2 + st.n) * 4;
    const golpe = lay.items.reduce((m, it) => (it.te != null && t >= it.te && t < it.te + 0.25 ? Math.max(m, 1 - (t - it.te) / 0.25) : m), 0);
    head = formaEstado(e, lay.sx, lay.sy + bob, lay.k, t, { depth: 12, esc: 1 + 0.05 * golpe, est });
    const ty = Math.min(lay.sy + sh / 2 + 76, 878);
    etiquetaEstado(e, lay.sx, ty, clamp((t - (r ? r.t + r.tr * 0.85 : -1)) / 0.3));
  }
  POS[e] = { x: head.x, y: head.y, s: head.s, t };
  ctx.restore();
  // víctimas y el que se salva
  const tIn = r ? r.t + r.tr * 0.78 : (o.tIn ?? -1);
  const paso = Math.min(0.05, 1.0 / Math.max(1, lay.items.length));
  lay.items.forEach((it, i) => {
    const ui = clamp((t - tIn - i * paso) / 0.35);
    if (ui <= 0) return;
    const ap = E.back(ui);
    let esc = ap, rot = 0, alfaI = a, rojo = 0;
    let dx = 0, dy = 0;
    const te = it.te;
    let tipo = 'feliz';
    if (te != null) {
      const antes = te - t;
      if (antes < 4 && antes > 0) tipo = 'nervioso';
      if (antes < 0.35 && antes > 0) { const s = (0.35 - antes) / 0.35; dx = Math.sin(t * 90) * 5 * s; rojo = 0.45 * s; tipo = 'sorpresa'; }
      if (t >= te) {
        const v = (t - te) / 0.32;
        if (v < 1) { esc = (1 + 0.25 * Math.sin(v * Math.PI)) * (1 - E.in(v)); rot = v * 1.2 * (hash(it.p) > 0.5 ? 1 : -1); rojo = 0.6; tipo = 'sorpresa'; }
        else esc = 0;
      }
    }
    if (it.salva && r && r.tSalva && t > r.tSalva) tipo = 'feliz';
    const h2 = hablando(it.p, t);
    const est = { tipo, boca: h2 ? h2.boca : null, sem: hash(it.p), mira: [-0.9, 0.1], sudor: tipo === 'nervioso' };
    ctx.save(); ctx.globalAlpha = alfaI;
    if (esc > 0.01) {
      let hd;
      const brillo = it.salva && r && (r.tSalva ? t > r.tSalva : r.elim.length && t > r.elim[r.elim.length - 1].t + 0.4) ? `rgba(31,191,91,${0.6 + 0.4 * Math.sin(t * 6)})` : null;
      if (it.bola) {
        const rad = it.rad;
        bola(it.p, it.x + dx, it.base - rad + dy, rad * esc, t, { rojo, est });
        if (brillo) { ctx.strokeStyle = brillo; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(it.x, it.base - rad, rad + 6, 0, Math.PI * 2); ctx.stroke(); }
        hd = { x: it.x, y: it.base - rad * 1.1, s: rad * 0.4 };
      } else hd = formaPais(it.p, it.x + dx, it.y + dy, lay.k, t, { esc, rot, rojo, est, brillo });
      POS[it.p] = { x: hd.x, y: hd.y, s: hd.s, t };
    } else if (te != null) {
      // hueco que deja
      ctx.globalAlpha = a * 0.5;
      if (it.bola) { const rad = it.rad; ctx.setLineDash([6, 5]); ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(it.x, it.base - rad, rad, 0, Math.PI * 2); ctx.stroke(); }
      else {
        const f = D.paises[it.p].forma, cx = (f.bbox[0] + f.bbox[2]) / 2, cy = (f.bbox[1] + f.bbox[3]) / 2;
        ctx.save(); ctx.translate(it.x, it.y); ctx.scale(lay.k, lay.k); ctx.translate(-cx, -cy); ctx.setLineDash([6 / lay.k, 5 / lay.k]); ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.2 / lay.k; ctx.stroke(PF[it.p]); ctx.restore();
      }
    }
    ctx.restore();
    if (te != null) explota(it.x, it.bola ? it.base - it.rad : it.y, te, t, it.p, FCOL[it.p], 22, clamp(Math.sqrt(it.w * it.h) / 220, 0.6, 1.4));
    // etiqueta
    ctx.save(); ctx.globalAlpha = a * clamp(ui * 2);
    const muerto = te != null && t >= te + 0.1;
    const ny = it.base + (lay.masa ? 21 : 30);
    const nombre = D.paises[it.p].nombre.toUpperCase();
    const maxN = lay.masa ? it.wc + 4 : Math.max(104, it.wc - 6);
    const fz = lay.masa ? 15 : 20;
    texto(nombre, it.x, ny, FUENTE(900, fz), muerto ? '#ff8a8a' : '#fff', { al: 'center', borde: COL.tinta, bw: lay.masa ? 5 : 6, max: maxN });
    if (muerto) { ctx.font = FUENTE(900, fz); const w = Math.min(ctx.measureText(nombre).width, maxN); ctx.strokeStyle = COL.rojo; ctx.lineWidth = lay.masa ? 3 : 4; ctx.beginPath(); ctx.moveTo(it.x - w / 2 - 4, ny - fz * 0.35); ctx.lineTo(it.x + w / 2 + 4, ny - fz * 0.35); ctx.stroke(); }
    else if (!lay.masa) texto(`${fmtA(D.paises[it.p].area)} km²`, it.x, ny + 24, FUENTE(800, 17), '#dfe6f2', { al: 'center', borde: COL.tinta, bw: 5 });
    if (it.salva && r && (r.tSalva ? t > r.tSalva : r.elim.length && t > r.elim[r.elim.length - 1].t + 0.4)) {
      const ts = r.tSalva || r.elim[r.elim.length - 1].t + 0.4;
      const u = clamp((t - ts) / 0.3);
      ctx.save(); ctx.translate(it.x, it.base - it.h - 26); const kk = 0.6 + 0.4 * E.back(u); ctx.scale(kk, kk); ctx.globalAlpha *= u;
      const pw = pastilla(`SE SALVA +${fmtA(r.dif)} km²`, 0, 0, FUENTE(900, 22), COL.verde, '#fff', { al: 'center', h: 44 });
      ctx.restore();
      TAPAR.push({ t, x0: it.x - pw * 0.55, x1: it.x + pw * 0.55, y0: it.base - it.h - 26 - 27, y1: it.base - it.h - 26 + 27 });
    }
    ctx.restore();
  });
  if (o.interroga) {
    lay.items.forEach((it, i) => {
      const u = clamp((t - tIn - 0.3 - i * 0.1) / 0.3);
      if (u <= 0) return;
      ctx.save(); ctx.globalAlpha = a * u; texto('?', it.x + it.wc / 2 - 6, it.base - Math.max(it.h, 40) + 10, LILITA(64), COL.amar, { al: 'center', borde: COL.tinta, bw: 9 }); ctx.restore();
    });
  }
}
function versusAlfa(t) {
  let v = 0;
  for (const a of [...(A.versus || []), ...(A.gancho || [])]) if (t >= a.t - 0.05 && t <= a.th + 0.4) v = Math.max(v, Math.min(clamp((t - a.t) / 0.3), 1 - clamp((t - a.th) / 0.35)));
  return v;
}
function arenas(t) {
  const va = versusAlfa(t);
  for (const r of L.rondas) {
    if (t < r.t || t > r.fin + 0.45) continue;
    const a = (1 - clamp((t - r.fin) / 0.4)) * (1 - va);
    const vuelo = despegue(r, t);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    const u = (t - r.t) / r.tr;
    if (vuelo === null && u < 0.3 && !r.racha) continue; // el estado aún brilla en el mapa grande
    arena(r, t, r.lay, { alfa: a, vuelo });
    if (r.racha || r.tNadie) {
      const tn = r.tNadie ?? r.t + 0.55;
      const it = r.lay.items;
      const zr = r.lay.zr;
      const sy = it.length ? Math.max(150, Math.min(...it.map((x) => x.y - x.h / 2)) - 95) : (zr.y0 + zr.y1) / 2;
      // con un solo país (el que se salva) el sello va en el hueco entre los dos, arriba
      const [nx, ny] = it.length === 1 ? [(r.lay.sx + it[0].x) / 2 + 20, 215] : [(zr.x0 + zr.x1) / 2, sy];
      if (t > tn) { ctx.save(); ctx.globalAlpha = a; sello('¡NADIE!', nx, ny, 0.9, clamp((t - tn) / 0.22)); ctx.restore(); }
    }
  }
}

// ---------------------------------------------------------------- cara a cara (por poquito)
function versus(t) {
  for (const a of A.versus || []) {
    if (t < a.t || t > a.th + 0.4) continue;
    const st = D.estados[a.e], pa = D.paises[a.p];
    const u = clamp((t - a.t) / 0.5), v = 1 - clamp((t - a.th) / 0.35);
    ctx.save(); ctx.globalAlpha = v;
    ctx.fillStyle = 'rgba(6,12,28,0.35)'; ctx.fillRect(0, 0, W, H);
    // escala común
    const f = pa.forma;
    const ua = pa.area / (D.km * D.km);
    const circ = !f || pa.area < 10 || ua / ((f.bbox[2] - f.bbox[0]) * (f.bbox[3] - f.bbox[1])) < 0.14;
    const rc = Math.sqrt(ua / Math.PI);
    const fw = circ ? 2 * rc : f.bbox[2] - f.bbox[0], fh = circ ? 2 * rc : f.bbox[3] - f.bbox[1];
    const bw = Math.max(st.bbox[2] - st.bbox[0], fw), bh = Math.max(st.bbox[3] - st.bbox[1], fh);
    const k = Math.min(620 / bw, 470 / bh);
    const cx = 960, cy = 470;
    const junta = E.io(clamp((t - a.t - 0.35) / 0.5));
    const sx = lerp(cx - 430, cx, junta), px = lerp(cx + 430, cx, junta);
    const ent = E.back(u);
    const hp = hablando(a.p, t);
    const estP = { tipo: pa.area > st.area ? 'feliz' : 'sorpresa', boca: hp ? hp.boca : null, sem: hash(a.p), mira: [-0.5, 0] };
    let hd;
    if (circ) { bola(a.p, px, cy + (1 - ent) * 500, rc * k, t, { est: estP }); hd = { x: px, y: cy + (1 - ent) * 500 - rc * k * 0.1, s: rc * k * 0.36 }; }
    else hd = formaPais(a.p, px, cy + (1 - ent) * 500, k, t, { est: estP });
    POS[a.p] = { x: hd.x, y: hd.y, s: hd.s, t };
    ctx.save(); ctx.globalAlpha *= lerp(1, 0.62, junta);
    const he = formaEstado(a.e, sx, cy + (1 - ent) * 500, k, t, { depth: 8 * (1 - junta), cara: junta < 0.5, est: { tipo: 'malo', sem: hash(a.e), mira: [0.6, 0] } });
    ctx.restore();
    if (junta < 0.5) POS[a.e] = { x: he.x, y: he.y, s: he.s, t };
    texto('CARA A CARA', cx, 150, LILITA(64), COL.amar, { al: 'center', borde: COL.tinta, bw: 12, sombra: 6 });
    // barras
    const tb = a.t + 0.7;
    if (t > tb) {
      const w = clamp((t - tb) / 0.6);
      const mx = Math.max(st.area, pa.area);
      const filas = [[st.nombre.toUpperCase(), st.area, st.color, null], [pa.nombre.toUpperCase(), pa.area, '#fff', a.p]];
      filas.forEach(([nom, ar, col, p], i) => {
        const y = 770 + i * 74;
        texto(nom, 600, y + 34, FUENTE(900, 30), '#fff', { al: 'right', borde: COL.tinta, bw: 7, max: 330 });
        rr(625, y, 640 * (ar / mx) * E.out(w), 46, 12); ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = 3.5; ctx.strokeStyle = COL.tinta; ctx.stroke();
        if (p) { ctx.save(); rr(625, y, 640 * (ar / mx) * E.out(w), 46, 12); ctx.clip(); cubre(FL[p], 625, y, 625 + 640 * (ar / mx), y + 46); ctx.restore(); ctx.lineWidth = 3.5; ctx.strokeStyle = COL.tinta; rr(625, y, 640 * (ar / mx) * E.out(w), 46, 12); ctx.stroke(); }
        texto(`${fmtA(ar * E.out(w))} km²`, 1285, y + 35, FUENTE(900, 30), '#fff', { borde: COL.tinta, bw: 7 });
      });
    }
    const tr = a.t + 1.25;
    if (t > tr) {
      const w = clamp((t - tr) / 0.3);
      const dif = pa.area - st.area;
      const sal = dif > 0;
      ctx.save(); ctx.translate(1560, 470); ctx.rotate(0.06); const kk = 0.5 + 0.5 * E.back(w); ctx.scale(kk, kk); ctx.globalAlpha *= w;
      tarjeta(-200, -120, 400, 240, { fondo: sal ? '#e9fff0' : '#ffe9e9', borde: sal ? COL.verde : COL.rojo, bw: 6 });
      texto(sal ? '¡SE SALVA!' : '¡ELIMINADO!', 0, -55, LILITA(52), sal ? COL.verde : COL.rojo, { al: 'center' });
      texto('POR SOLO', 0, -8, FUENTE(900, 26), COL.tinta, { al: 'center' });
      texto(`${fmtA(Math.abs(dif))} km²`, 0, 70, LILITA(84), COL.tinta, { al: 'center', max: 360 });
      ctx.restore();
    }
    ctx.restore();
  }
}

// ---------------------------------------------------------------- interfaz fija
function contador(t) {
  const r0 = L.rondas[0];
  if (!r0 || t < r0.t - 0.3) return;
  const fin = A.final ? A.final[0].t : 1e9;
  const a = clamp((t - r0.t + 0.3) / 0.4) * (1 - clamp((t - fin) / 0.4));
  if (a <= 0) return;
  const n = vivosEn(t);
  const ult = TE[nElim(t) - 1];
  const pulso = ult && t - ult.t < 0.3 ? 1 - (t - ult.t) / 0.3 : 0;
  ctx.save(); ctx.globalAlpha = a;
  ctx.translate(1736, 100); const k = 1 + 0.12 * pulso; ctx.scale(k, k);
  tarjeta(-160, -76, 320, 152, { r: 24 });
  texto('QUEDAN', -134, -34, FUENTE(900, 24), COL.gris);
  texto('PAÍSES', 134, -34, FUENTE(900, 24), COL.gris, { al: 'right' });
  const col = pulso > 0 ? COL.rojo : n > 100 ? COL.verde : n > 40 ? '#f59e0b' : COL.rojo;
  texto(String(n), 0, 52, LILITA(96), col, { al: 'center', borde: COL.tinta, bw: 9 });
  ctx.restore();
}
function pildoraRonda(t) {
  const r = rondaEn(t);
  const j = A.jefe ? A.jefe[0].t : 1e9;
  if (!r || t < r.t + r.tr * 0.6 || t > j + 0.4) return;
  const a = clamp((t - r.t - r.tr * 0.6) / 0.25) * (1 - clamp((t - j) / 0.4));
  ctx.save(); ctx.globalAlpha = a;
  const st = D.estados[r.e];
  const t1 = `RONDA ${st.n}/${NE}`;
  ctx.font = FUENTE(900, 28); const w1 = ctx.measureText(t1).width + 40;
  ctx.font = FUENTE(900, 28); const t2 = st.nombre.toUpperCase(); const w2 = ctx.measureText(t2).width + 40;
  tarjeta(24, 24, w1 + w2 + 14, 66, { r: 33 });
  rr(31, 31, w1, 52, 26); ctx.fillStyle = COL.amar; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = COL.tinta; ctx.stroke();
  texto(t1, 31 + w1 / 2, 67, FUENTE(900, 28), COL.tinta, { al: 'center' });
  rr(31 + w1 + 6, 31, w2, 52, 26); ctx.fillStyle = st.color; ctx.fill(); ctx.stroke();
  texto(t2, 31 + w1 + 6 + w2 / 2, 67, FUENTE(900, 28), COL.tinta, { al: 'center' });
  ctx.restore();
}

// ---------------------------------------------------------------- escenas de la intro
function titulo(t) {
  for (const a of A.titulo || []) {
    if (t < a.t || t > a.th + 0.4) continue;
    const u = clamp((t - a.t) / 0.5), v = 1 - clamp((t - a.th) / 0.4);
    ctx.save(); ctx.globalAlpha = v;
    ctx.translate(960, 330); const k = 0.6 + 0.4 * E.back(u); ctx.scale(k, k); ctx.rotate(-0.025);
    texto(TX.tit1, 0, 0, LILITA(112), '#fff', { al: 'center', max: 1800, borde: COL.tinta, bw: 20, sombra: 10 });
    texto(TX.tit2, 0, 120, LILITA(112), '#fff', { al: 'center', max: 1800, borde: COL.tinta, bw: 20, sombra: 10 });
    if (a.t2 && t > a.t2) {
      const w = clamp((t - a.t2) / 0.3);
      ctx.save(); ctx.translate(0, 300); const kk = 2.2 - 1.2 * E.out(w); ctx.scale(kk, kk); ctx.globalAlpha *= clamp(w * 3);
      const g = ctx.createLinearGradient(0, -80, 0, 40); g.addColorStop(0, '#ff6b6b'); g.addColorStop(1, '#d0101a');
      texto(TX.tit3, 0, 0, LILITA(190), g, { al: 'center', borde: '#fff', bw: 26 });
      texto(TX.tit3, 0, 0, LILITA(190), g, { al: 'center', borde: COL.tinta, bw: 10 });
      ctx.restore();
    }
    ctx.restore();
  }
}
function cifras(t) {
  for (const a of A.cifras || []) {
    if (t < a.t || t > a.th + 0.4) continue;
    const v = 1 - clamp((t - a.th) / 0.4);
    ctx.save(); ctx.globalAlpha = v;
    // 32 estados
    const u1 = clamp((t - a.t) / 0.45);
    ctx.save(); ctx.translate(520, 500 + (1 - E.back(u1)) * 600);
    tarjeta(-380, -300, 760, 600, { fondo: 'rgba(255,255,255,0.96)' });
    const T = { k: 0, tx: 0, ty: 0 };
    const b = D.mexico.bbox; const kk = Math.min(620 / (b[2] - b[0]), 400 / (b[3] - b[1]));
    const m = ctx.getTransform();
    T.k = kk * m.a; T.tx = m.e - kk * m.a * (b[0] + b[2]) / 2; T.ty = m.f - 60 * m.a - kk * m.a * (b[1] + b[3]) / 2;
    mapaMexico(T, t, null, false);
    ctx.setTransform(m);
    texto(TX.cifrasA, 0, 250, LILITA(84), COL.tinta, { al: 'center' });
    ctx.restore();
    // 194 países
    if (a.t2 && t > a.t2) {
      const u2 = clamp((t - a.t2) / 0.45);
      ctx.save(); ctx.translate(1400, 500 + (1 - E.back(u2)) * 600);
      tarjeta(-380, -300, 760, 600, { fondo: 'rgba(255,255,255,0.96)' });
      const js = D.jugadores;
      js.forEach((p, i) => {
        const ang = i * 2.39996, rad = 12 * Math.sqrt(i + 0.5);
        const x = Math.cos(ang) * rad * 1.45, y = -60 + Math.sin(ang) * rad;
        const w = clamp((t - a.t2 - 0.15 - i * 0.004) / 0.25);
        if (w > 0) bola(p, x, y, 13 * E.back(w), t, { cara: false, sombra: false });
      });
      texto(TX.cifrasB, 0, 250, LILITA(84), COL.tinta, { al: 'center' });
      ctx.restore();
      ctx.save(); ctx.translate(960, 480); const k3 = E.back(clamp((t - a.t2 - 0.2) / 0.35)); ctx.scale(k3, k3);
      ctx.beginPath(); ctx.arc(0, 0, 78, 0, Math.PI * 2); ctx.fillStyle = COL.rojo; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = COL.tinta; ctx.stroke();
      texto('VS', 0, 26, LILITA(78), '#fff', { al: 'center' });
      ctx.restore();
    }
    ctx.restore();
  }
}
function adelanto(t) {
  for (const a of A.adelanto || []) {
    if (t < a.t || t > a.th + 0.4) continue;
    const v = 1 - clamp((t - a.th) / 0.35), u = clamp((t - a.t) / 0.45);
    ctx.save(); ctx.globalAlpha = v;
    ctx.translate(0, (1 - E.out(u)) * 120);
    arena(null, t, a.lay, { alfa: clamp(u * 2), tIn: a.t + 0.2, interroga: true });
    ctx.restore();
    ctx.save(); ctx.globalAlpha = v; ctx.translate(960, 150); ctx.rotate(-0.03); const k = 0.5 + 0.5 * E.back(u); ctx.scale(k, k);
    pastilla('SPOILER', 0, 0, LILITA(54), COL.rojo, '#fff', { al: 'center', h: 84, pad: 70, bw: 5 });
    ctx.restore();
  }
}
function mexicoGrande(x, y, k, t, o = {}) {
  const b = D.mexico.bbox, cx = (b[0] + b[2]) / 2, cy = (b[1] + b[3]) / 2;
  ctx.save(); ctx.globalAlpha *= o.alfa ?? 1;
  ctx.translate(x, y); ctx.scale(k, k); ctx.translate(-cx, -cy);
  const lw = 1 / k, depth = o.depth ?? 18;
  ctx.save(); ctx.translate(20 * lw, 34 * lw); ctx.fillStyle = 'rgba(5,12,28,0.4)'; ctx.fill(PMXF); ctx.restore();
  for (let d = depth; d > 0; d -= 1.5) { ctx.save(); ctx.translate(d * 0.5 * lw, d * lw); ctx.fillStyle = '#0d5c35'; ctx.fill(PMXF); ctx.restore(); }
  ctx.save(); ctx.clip(PMXF); cubre(FL.mx, b[0], b[1], b[2], b[3]);
  if (o.oscuro) { ctx.fillStyle = `rgba(10,15,30,${o.oscuro})`; ctx.fillRect(b[0], b[1], b[2] - b[0], b[3] - b[1]); }
  ctx.restore();
  if (PHOY && !o.oscuro) { ctx.save(); ctx.setLineDash([10 * lw, 7 * lw]); ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 3 * lw; ctx.stroke(PHOY); ctx.restore(); }
  ctx.lineJoin = 'round'; ctx.strokeStyle = '#151a22'; ctx.lineWidth = 4 * lw; ctx.stroke(PMXF);
  if (o.brillo) { ctx.strokeStyle = `rgba(255,214,60,${o.brillo})`; ctx.lineWidth = 12 * lw; ctx.stroke(PMXF); }
  ctx.restore();
  const hx = x + (D.mexico.cara[0] - cx) * k, hy = y + (D.mexico.cara[1] - cy) * k;
  const s = clamp(D.mexico.rin * k * 0.42, 10, 70);
  const h = hablando('mx', t);
  if (o.cara !== false) cara(hx, hy, s, t, { tipo: o.tipo || 'malo', boca: h ? h.boca : null, sem: 0.17, mira: o.mira || [0.4, 0.1] });
  if (o.corona) corona(hx + s * 0.2, hy - s * 1.6, s * 2.6, t);
  return { x: hx, y: hy, s };
}
function jefeAdelanto(t) {
  for (const a of A.jefeAdelanto || []) {
    if (t < a.t || t > a.th + 0.4) continue;
    const v = 1 - clamp((t - a.th) / 0.35), u = clamp((t - a.t) / 0.5);
    ctx.save(); ctx.globalAlpha = v;
    const b = D.mexico.bbox; const k = Math.min(1000 / (b[2] - b[0]), 560 / (b[3] - b[1]));
    mexicoGrande(960, 560 + (1 - E.back(u)) * 600, k, t, { oscuro: 0.82, corona: true, tipo: 'malo' });
    texto('JEFE FINAL', 960, 180, LILITA(120), COL.amar, { al: 'center', borde: COL.tinta, bw: 16, sombra: 8 });
    texto('?', 1330, 520, LILITA(260), '#fff', { al: 'center', borde: COL.tinta, bw: 18 });
    ctx.restore();
  }
}
function comenta(t) {
  for (const a of A.comenta || []) {
    if (t < a.t || t > a.th + 0.4) continue;
    const v = 1 - clamp((t - a.th) / 0.35), u = clamp((t - a.t) / 0.45);
    ctx.save(); ctx.globalAlpha = v; ctx.translate(960, 470); const k = 0.6 + 0.4 * E.back(u); ctx.scale(k, k); ctx.rotate(-0.02);
    tarjeta(-560, -170, 1120, 340, { fondo: COL.amar, bw: 6 });
    // bocadillo de comentario
    ctx.save(); ctx.translate(-420, -10);
    rr(-90, -70, 180, 130, 26); ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = COL.tinta; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-40, 58); ctx.lineTo(-60, 100); ctx.lineTo(0, 58); ctx.fillStyle = '#fff'; ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.fillRect(-38, 52, 36, 10);
    for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(-40 + i * 40, -5, 12, 0, Math.PI * 2); ctx.fillStyle = COL.tinta; ctx.fill(); }
    ctx.restore();
    texto('¿SOBREVIVE TU PAÍS?', 90, -30, LILITA(86), COL.tinta, { al: 'center', max: 760 });
    texto('ESCRÍBELO EN LOS COMENTARIOS', 90, 60, FUENTE(900, 40), COL.tinta, { al: 'center', max: 760 });
    ctx.restore();
    // banderitas alrededor
    ['ar', 'es', 'co', 'cl', 'pe', 'us', 'cu', 'ec', 'gt', 'uy'].forEach((p, i) => {
      const w = clamp((t - a.t - 0.3 - i * 0.06) / 0.3);
      if (w <= 0) return;
      const ang = -Math.PI / 2 + (i / 10) * Math.PI * 2;
      bola(p, 960 + Math.cos(ang) * 680, 470 + Math.sin(ang) * 330 + Math.sin(t * 3 + i) * 8, 46 * E.back(w) * v, t, { est: { tipo: 'nervioso', sem: hash(p) } });
    });
  }
}
function regla(t) {
  for (const a of A.regla || []) {
    if (t < a.t || t > a.th + 0.4) continue;
    const v = 1 - clamp((t - a.th) / 0.35), u = clamp((t - a.t) / 0.45);
    const lay = a.lay;
    lay.items.forEach((it) => { it.te = a.t2 ?? null; });
    ctx.save(); ctx.globalAlpha = v;
    arena(null, t, lay, { alfa: clamp(u * 2), tIn: a.t + 0.25 });
    ctx.restore();
    ctx.save(); ctx.globalAlpha = v; ctx.translate(960, 150); const k = 0.5 + 0.5 * E.back(u); ctx.scale(k, k);
    pastilla(TX.regla, 0, 0, FUENTE(900, 38), COL.amar, COL.tinta, { al: 'center', h: 76, pad: 70, bw: 5 });
    ctx.restore();
  }
}
function like(t) {
  for (const a of A.like || []) {
    if (t < a.t || t > a.th + 0.5) continue;
    const v = 1 - clamp((t - a.th) / 0.4), u = clamp((t - a.t) / 0.4);
    const hecho = t > a.t + 0.75;
    ctx.save(); ctx.globalAlpha = v; ctx.translate(960, 230); const k = (0.6 + 0.4 * E.back(u)) * (hecho ? 1 + 0.06 * Math.sin((t - a.t) * 8) : 1); ctx.scale(k, k);
    rr(-330, -66, 660, 132, 66); ctx.fillStyle = hecho ? COL.azul : '#fff'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = COL.tinta; ctx.stroke();
    // pulgar
    ctx.save(); ctx.translate(-240, 6); ctx.scale(1.5, 1.5); ctx.beginPath();
    ctx.moveTo(-22, -4); ctx.lineTo(-10, -4); ctx.lineTo(-2, -26); ctx.quadraticCurveTo(10, -30, 8, -14); ctx.lineTo(6, -6); ctx.lineTo(22, -6); ctx.quadraticCurveTo(30, -4, 26, 6); ctx.lineTo(20, 22); ctx.quadraticCurveTo(18, 26, 12, 26); ctx.lineTo(-10, 26); ctx.lineTo(-10, -4); ctx.moveTo(-22, -4); ctx.lineTo(-22, 26); ctx.lineTo(-10, 26);
    ctx.fillStyle = hecho ? '#fff' : COL.tinta; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = COL.tinta; ctx.stroke(); ctx.restore();
    texto('DALE LIKE', 40, -4, LILITA(64), hecho ? '#fff' : COL.tinta, { al: 'center' });
    texto('PARA REVIVIR A TU PAÍS', 40, 40, FUENTE(900, 26), hecho ? '#fff' : COL.gris, { al: 'center' });
    ctx.restore();
    const cu = clamp((t - a.t - 0.1) / 0.6);
    if (t < a.th) {
      const x = lerp(1500, 750, E.out(cu)), y = lerp(520, 250, E.out(cu));
      ctx.save(); ctx.globalAlpha = v; ctx.translate(x, y); const ck = t > a.t + 0.7 && t < a.t + 0.85 ? 0.85 : 1; ctx.scale(ck * 1.7, ck * 1.7);
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 34); ctx.lineTo(9, 26); ctx.lineTo(16, 40); ctx.lineTo(22, 37); ctx.lineTo(15, 24); ctx.lineTo(27, 24); ctx.closePath();
      ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = '#111'; ctx.stroke(); ctx.restore();
    }
  }
}

// ---------------------------------------------------------------- ganchos a mitad de vídeo («¡ojo con el siguiente!»)
function silueta(e, cx, cy, w, h, t, i) {
  const st = D.estados[e], b = st.bbox;
  const k = Math.min(w / (b[2] - b[0]), h / (b[3] - b[1]));
  ctx.save(); ctx.translate(cx, cy + Math.sin(t * 3 + i) * 6); ctx.scale(k, k); ctx.translate(-(b[0] + b[2]) / 2, -(b[1] + b[3]) / 2);
  const lw = 1 / k;
  ctx.save(); ctx.translate(6 * lw, 10 * lw); ctx.fillStyle = 'rgba(5,12,28,0.3)'; ctx.fill(PE[e]); ctx.restore();
  ctx.fillStyle = '#1b2430'; ctx.fill(PE[e]); ctx.lineJoin = 'round'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 5 * lw; ctx.stroke(PE[e]);
  ctx.restore();
  texto('?', cx, cy + 36, LILITA(96), COL.amar, { al: 'center', borde: COL.tinta, bw: 10 });
}
function gancho(t) {
  for (const a of A.gancho || []) {
    if (t < a.t || t > a.th + 0.4) continue;
    const v = 1 - clamp((t - a.th) / 0.35), u = clamp((t - a.t) / 0.45);
    ctx.save(); ctx.globalAlpha = v;
    // rayas de aviso arriba y abajo
    const sh = (t * 120) % 80;
    for (const y0 of [0, H - 34]) {
      ctx.save(); ctx.beginPath(); ctx.rect(0, y0, W, 34); ctx.clip();
      ctx.fillStyle = COL.amar; ctx.fillRect(0, y0, W, 34);
      ctx.fillStyle = COL.tinta; for (let x = -80 + sh; x < W + 80; x += 80) { ctx.beginPath(); ctx.moveTo(x, y0 + 34); ctx.lineTo(x + 40, y0); ctx.lineTo(x + 70, y0); ctx.lineTo(x + 30, y0 + 34); ctx.fill(); }
      ctx.restore();
    }
    ctx.translate(960, 510); const k = (0.55 + 0.45 * E.back(u)) * (1 + 0.02 * Math.sin((t - a.t) * 7)); ctx.scale(k, k); ctx.rotate(-0.025);
    tarjeta(-640, -200, 1280, 400, { fondo: COL.amar, bw: 7 });
    const es = a.e || [];
    if (es.length) {
      const w = es.length > 1 ? 180 : 330;
      es.forEach((e, i) => silueta(e, -440 + (es.length > 1 ? (i - 0.5) * 200 : 0), -10, w, 270, t, i));
    } else {
      ctx.save(); ctx.translate(-440, 0); ctx.beginPath(); ctx.moveTo(0, -120); ctx.lineTo(125, 100); ctx.lineTo(-125, 100); ctx.closePath();
      ctx.fillStyle = COL.rojo; ctx.fill(); ctx.lineJoin = 'round'; ctx.lineWidth = 8; ctx.strokeStyle = COL.tinta; ctx.stroke();
      texto('!', 0, 80, LILITA(150), '#fff', { al: 'center' }); ctx.restore();
    }
    texto(a.txt || '', 170, -30, LILITA(86), COL.tinta, { al: 'center', max: 760 });
    texto(a.sub || '', 170, 62, FUENTE(900, 40), COL.tinta, { al: 'center', max: 760 });
    ctx.restore();
  }
}

// ---------------------------------------------------------------- jefe final y resultado
function jefe(t) {
  const a = A.jefe && A.jefe[0];
  const ola = A.ola && A.ola[0];
  if (!a || t < a.t) return;
  const t1 = ola ? ola.t : a.t + 6;
  // 1) México brilla en el mapamundi
  if (t < a.t + 1.2) {
    const [x, y] = D.mxMundo.c;
    const u = (t - a.t) / 1.2;
    ctx.save(); ctx.globalAlpha = clamp(u * 3) * (1 - clamp((u - 0.75) / 0.25));
    ctx.strokeStyle = COL.amar; ctx.lineWidth = 8;
    for (let i = 0; i < 3; i++) { const w = (u * 2 + i / 3) % 1; ctx.globalAlpha *= 1; ctx.beginPath(); ctx.arc(x, y, 30 + 160 * w, 0, Math.PI * 2); ctx.stroke(); }
    ctx.restore();
  }
  // 2) México gigante con corona
  if (t >= a.t + 0.8 && t < t1 + 0.9) {
    const u = clamp((t - a.t - 0.8) / 0.5);
    const b = D.mexico.bbox; const kBig = Math.min(1050 / (b[2] - b[0]), 560 / (b[3] - b[1]));
    let x = 960, y = 560 + (1 - E.out(u)) * -700, k = kBig, alfa = 1;
    if (t > t1) { const w = E.io(clamp((t - t1) / 0.8)); const kM = kBig * 0.14; x = lerp(960, D.mxMundo.c[0], w); y = lerp(560, D.mxMundo.c[1], w); k = Math.exp(lerp(Math.log(kBig), Math.log(kM), w)); alfa = 1 - clamp((t - t1 - 0.5) / 0.3); }
    const hd = mexicoGrande(x, y, k, t, { corona: t < t1, brillo: 0.5 + 0.5 * Math.sin(t * 6), alfa, tipo: t > a.t + 1.3 ? 'enfado' : 'malo' });
    POS.mx = { x: hd.x, y: hd.y, s: hd.s, t };
    if (t < t1) {
      const w = clamp((t - a.t - 1.3) / 0.3);
      ctx.save(); ctx.globalAlpha = w * (1 - clamp((t - t1 + 0.3) / 0.3));
      texto('JEFE FINAL', 960, 175, LILITA(124), COL.amar, { al: 'center', borde: COL.tinta, bw: 16, sombra: 8 });
      pastilla(`${TX.jefe} · ${fmt(D.mexico.area)} km²`, 960, 900, FUENTE(900, 38), '#fff', COL.tinta, { al: 'center', h: 72, pad: 60, bw: 5 });
      ctx.restore();
    }
  }
}
function sobreviven(t) {
  const a = A.sobreviven && A.sobreviven[0];
  if (!a || t < a.t - 0.2) return;
  const fin = A.final ? A.final[0].t : 1e9;
  const h = A.hispano ? A.hispano[0].t : 1e9;
  const v = 1 - clamp((t - h) / 0.4);
  if (v <= 0) return;
  ctx.save(); ctx.globalAlpha = v;
  // brillo dorado en el mapa
  for (const p of D.sobreviven) if (PMU[p]) { ctx.save(); ctx.strokeStyle = `rgba(255,214,60,${0.6 + 0.4 * Math.sin(t * 5)})`; ctx.lineWidth = 3.5; ctx.stroke(PMU[p]); ctx.restore(); }
  const u = clamp((t - a.t) / 0.4);
  ctx.save(); ctx.translate(960, 150); const k = 0.6 + 0.4 * E.back(u); ctx.scale(k, k);
  pastilla(`SOBREVIVEN SOLO ${D.sobreviven.length}`, 0, 0, LILITA(58), COL.amar, COL.tinta, { al: 'center', h: 88, pad: 80, bw: 5 });
  ctx.restore();
  const n = D.sobreviven.length, paso = 148, x0 = 960 - (paso * (n - 1)) / 2;
  D.sobreviven.forEach((p, i) => {
    const tt = a.ts ? a.ts[i] : a.t + i * 0.3;
    const w = clamp((t - tt + 0.05) / 0.35);
    if (w <= 0) return;
    const x = x0 + i * paso, y = 830 + Math.sin(t * 3 + i) * 5;
    const hb = hablando(p, t);
    bola(p, x, y, 52 * E.back(w), t, { est: { tipo: 'feliz', boca: hb ? hb.boca : null, sem: hash(p), mira: [0, -0.3] } });
    POS[p] = { x, y: y - 6, s: 18, t };
    texto(D.paises[p].nombre.toUpperCase(), x, y + 84, FUENTE(900, 19), '#fff', { al: 'center', borde: COL.tinta, bw: 6, max: 142 });
  });
  ctx.restore();
}
function hispano(t) {
  const a = A.hispano && A.hispano[0];
  if (!a || t < a.t) return;
  const fin = A.final ? A.final[0].t : 1e9;
  const v = 1 - clamp((t - fin) / 0.4);
  if (v <= 0) return;
  const u = clamp((t - a.t) / 0.5);
  ctx.save(); ctx.globalAlpha = v;
  // rayos
  ctx.save(); ctx.translate(960, 500); ctx.rotate(t * 0.3); ctx.globalAlpha *= 0.25 * u;
  for (let i = 0; i < 16; i++) { ctx.rotate(Math.PI / 8); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(900, -90); ctx.lineTo(900, 90); ctx.closePath(); ctx.fillStyle = '#ffe27a'; ctx.fill(); }
  ctx.restore();
  const vivo = D.sobreviven.find((p) => D.paises[p].hispano);
  const PRI = ['ar', 'es', 'co', 'pe', 've', 'cl', 'ec', 'gt', 'cu', 'bo', 'do', 'hn', 'py', 'sv', 'ni', 'cr', 'pa', 'uy', 'gq'];
  const otros = PRI.filter((p) => p !== vivo && D.paises[p]);
  otros.forEach((p, i) => {
    const ang = -Math.PI / 2 + (i / otros.length) * Math.PI * 2;
    const w = clamp((t - a.t - 0.1 - i * 0.03) / 0.3);
    const x = 960 + Math.cos(ang) * 420, y = 500 + Math.sin(ang) * 300;
    bola(p, x, y, 38 * E.back(w), t, { gris: 0.55, est: { tipo: 'triste', sem: hash(p) } });
    if (w > 0.5) { ctx.save(); ctx.strokeStyle = COL.rojo; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x - 24, y - 24); ctx.lineTo(x + 24, y + 24); ctx.moveTo(x + 24, y - 24); ctx.lineTo(x - 24, y + 24); ctx.stroke(); ctx.restore(); }
  });
  if (vivo) {
    const hb = hablando(vivo, t);
    const r = 150 * E.back(u);
    bola(vivo, 960, 500, r, t, { est: { tipo: 'feliz', boca: hb ? hb.boca : null, sem: 0.4, mira: [0, 0.2] } });
    corona(975, 500 - r * 0.95, r * 1.1, t);
    POS[vivo] = { x: 960, y: 470, s: 50, t };
  } else {
    const b = D.mexico.bbox; const k = Math.min(480 / (b[2] - b[0]), 330 / (b[3] - b[1])) * (0.6 + 0.4 * E.back(u));
    const hd = mexicoGrande(960, 500, k, t, { corona: true, tipo: 'malo', depth: 10, alfa: clamp(u * 2) });
    POS.mx = { x: hd.x, y: hd.y, s: hd.s, t };
  }
  texto(vivo ? 'EL ÚNICO PAÍS HISPANO QUE SOBREVIVE' : 'NINGÚN PAÍS HISPANO SOBREVIVE', 960, 900, LILITA(64), COL.amar, { al: 'center', borde: COL.tinta, bw: 12, max: 1500, sombra: 6 });
  ctx.restore();
}
function finalCard(t) {
  const a = A.final && A.final[0];
  if (!a || t < a.t) return;
  const u = clamp((t - a.t) / 0.5);
  ctx.save();
  ctx.translate(960, 250); const k = 0.5 + 0.5 * E.back(u); ctx.scale(k, k);
  texto(TX.final1, 0, -20, LILITA(118), '#fff', { al: 'center', borde: COL.tinta, bw: 20, sombra: 8 });
  const g = ctx.createLinearGradient(0, 0, 0, 120); g.addColorStop(0, '#ffe45c'); g.addColorStop(1, '#ff9d1c');
  texto(TX.final2, 0, 112, LILITA(140), g, { al: 'center', borde: COL.tinta, bw: 20, sombra: 8 });
  ctx.restore();
  // mapa de México con sus 32 estados
  const b = D.mexico.bbox; const kk = Math.min(1000 / (b[2] - b[0]), 400 / (b[3] - b[1]));
  const T = { k: kk, tx: 960 - kk * (b[0] + b[2]) / 2, ty: 585 - kk * (b[1] + b[3]) / 2 };
  ctx.save(); ctx.globalAlpha = clamp((t - a.t - 0.3) / 0.4); mapaMexico(T, t, null, false); ctx.restore();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const s = A.suscribe && A.suscribe[0];
  if (s && t > s.t - 0.4) {
    const w = clamp((t - s.t + 0.4) / 0.4);
    const pulse = t > s.t + 0.5 ? 1 + 0.05 * Math.sin((t - s.t) * 6) : 1;
    const hecho = t > s.t + 0.5;
    ctx.save(); ctx.translate(960, 870); ctx.scale(pulse * (0.6 + 0.4 * E.back(w)), pulse * (0.6 + 0.4 * E.back(w))); ctx.globalAlpha = w;
    rr(-260, -60, 520, 120, 60); ctx.fillStyle = hecho ? '#8a94a6' : '#e62117'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = COL.tinta; ctx.stroke();
    texto(hecho ? 'SUSCRITO ✓' : 'SUSCRÍBETE', 0, 20, FUENTE(900, 54), '#fff', { al: 'center' });
    ctx.restore();
    const cu = clamp((t - s.t + 0.4) / 0.8);
    const cx = lerp(960 + 420, 960 + 120, E.out(cu)), cy = lerp(1040, 900, E.out(cu));
    ctx.save(); ctx.translate(cx, cy); const ck = t > s.t + 0.45 && t < s.t + 0.65 ? 0.85 : 1; ctx.scale(ck * 1.6, ck * 1.6);
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 34); ctx.lineTo(9, 26); ctx.lineTo(16, 40); ctx.lineTo(22, 37); ctx.lineTo(15, 24); ctx.lineTo(27, 24); ctx.closePath();
    ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = '#111'; ctx.stroke();
    ctx.restore();
  }
}

// ---------------------------------------------------------------- bocadillos y subtítulos
function envuelve(s, max, font) {
  ctx.font = font;
  const ws = s.split(' '), out = [];
  let cur = '';
  for (const w of ws) { const p = cur ? cur + ' ' + w : w; if (ctx.measureText(p).width > max && cur) { out.push(cur); cur = w; } else cur = p; }
  if (cur) out.push(cur);
  return out;
}
function cameo(q, t, b) {
  // el personaje no está en pantalla: aparece abajo a la derecha
  const u = clamp((t - b.t0 + 0.2) / 0.3), v = 1 - clamp((t - b.t1 - 0.1) / 0.3);
  const x = 1700, y = 700 + (1 - E.back(u)) * 400 + (1 - v) * 400;
  const h = hablando(q, t);
  if (esEstado(q)) {
    const st = D.estados[q]; const k = 170 / Math.max(st.bbox[2] - st.bbox[0], st.bbox[3] - st.bbox[1]);
    const hd = formaEstado(q, x, y, k, t, { depth: 8, est: { tipo: 'malo', boca: h ? h.boca : null, sem: hash(q), mira: [-0.6, -0.2] } });
    return hd;
  }
  const muerto = L.te[q] != null && t > L.te[q];
  const r = rondaEn(t), it = r && muerto && versusAlfa(t) < 0.5 ? r.lay.items.find((x) => x.p === q) : null;
  if (it) {
    const rad = clamp(it.rad || Math.max(it.w, it.h) / 2, 40, 80), yy = (it.bola ? it.base - it.rad : it.y) + (1 - E.back(u)) * 60;
    ctx.save(); ctx.globalAlpha *= Math.min(u, v);
    bola(q, it.x, yy, rad, t, { gris: 0.4, est: { tipo: 'triste', boca: h ? h.boca : null, sem: hash(q), mira: [-0.6, -0.2] } });
    ctx.restore();
    return { x: it.x, y: yy - rad * 0.1, s: rad * 0.4 };
  }
  bola(q, x, y, 86, t, { gris: muerto ? 0.4 : 0, est: { tipo: muerto ? 'triste' : 'feliz', boca: h ? h.boca : null, sem: hash(q), mira: [-0.6, -0.2] } });
  if (muerto) { ctx.save(); ctx.globalAlpha = 0.9; texto('ELIMINADO', x, y + 122, FUENTE(900, 22), '#fff', { al: 'center', borde: COL.rojo, bw: 8 }); ctx.restore(); }
  return { x, y: y - 10, s: 32 };
}
function bocadillos(t) {
  for (const b of L.bocadillos) {
    if (t < b.t0 - 0.2 || t > b.t1 + 0.4) continue;
    let pos = POS[b.q];
    if (!pos || pos.t !== t) pos = cameo(b.q, t, b);
    const u = clamp((t - b.t0 + 0.1) / 0.2), v = 1 - clamp((t - b.t1 - 0.15) / 0.2);
    const font = FUENTE(800, 34);
    const lineas = envuelve(b.texto, 470, font);
    ctx.font = font;
    const w = Math.max(...lineas.map((l) => ctx.measureText(l).width)) + 48, h = lineas.length * 44 + 30;
    let bx = pos.x - w / 2, by = pos.y - pos.s * 1.6 - h - 34;
    bx = clamp(bx, 20, W - 20 - w); by = clamp(by, bx + w > 1560 ? 200 : 110, H - h - 150);
    let punta = Infinity;  // hasta dónde baja el pico
    for (const p of TAPAR) {
      if (p.t !== t || bx > p.x1 || bx + w < p.x0 || by > p.y1 || by + h + 24 < p.y0) continue;
      by = Math.max(110, p.y0 - h - 34); punta = p.y0 - 6;  // encima de la pastilla, sin pisarla
    }
    const ax = clamp(pos.x, bx + 30, bx + w - 30), ay = pos.y - pos.s * 0.9;
    ctx.save();
    ctx.globalAlpha = Math.min(u, v);
    const k = 0.7 + 0.3 * E.back(u);
    ctx.translate(ax, by + h); ctx.scale(k, k); ctx.translate(-ax, -(by + h));
    ctx.shadowColor = 'rgba(5,12,28,0.35)'; ctx.shadowBlur = 16; ctx.shadowOffsetY = 6;
    const tip = Math.min(punta, Math.max(by + h + 24, Math.min(ay, by + h + 70)));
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
  TAPAR.length = 0;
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
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const [sx, sy] = sacude(t);
  ctx.translate(sx, sy);
  const ov = oscuro(t);
  mundo(t, ov);
  ctx.setTransform(1, 0, 0, 1, sx, sy);
  titulo(t);
  cifras(t);
  adelanto(t);
  jefeAdelanto(t);
  comenta(t);
  regla(t);
  ctx.setTransform(1, 0, 0, 1, sx, sy);
  arenas(t);
  ctx.setTransform(1, 0, 0, 1, sx, sy);
  inset(t);
  ctx.setTransform(1, 0, 0, 1, sx, sy);
  versus(t);
  jefe(t);
  sobreviven(t);
  hispano(t);
  like(t);
  gancho(t);
  finalCard(t);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  pildoraRonda(t);
  contador(t);
  bocadillos(t);
  subtitulos(t);
  const fin = clamp((t - (L.total - 0.8)) / 0.8), ini = 1 - clamp(t / 0.4);
  if (fin > 0 || ini > 0) { ctx.fillStyle = `rgba(0,0,0,${Math.max(fin, ini)})`; ctx.fillRect(0, 0, W, H); }
}

// ---------------------------------------------------------------- miniatura (1920x1080)
function fondoMini(cx, cy) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  pintaMapa(0);
  ctx.drawImage(MAPA.b, 0, 0);
  ctx.save(); ctx.translate(cx, cy); ctx.globalAlpha = 0.13;
  for (let i = 0; i < 18; i++) { ctx.rotate((Math.PI * 2) / 18); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(1500, -120); ctx.lineTo(1500, 120); ctx.closePath(); ctx.fillStyle = '#ffe27a'; ctx.fill(); }
  ctx.restore();
  const g = ctx.createRadialGradient(cx, cy, 250, 960, 540, 1250);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.6)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
}
function equis(x, y, r) {
  ctx.save(); ctx.lineCap = 'round';
  for (const [c, w] of [[COL.tinta, r * 0.42], [COL.rojo, r * 0.26]]) {
    ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath();
    ctx.moveTo(x - r, y - r); ctx.lineTo(x + r, y + r); ctx.moveTo(x + r, y - r); ctx.lineTo(x - r, y + r); ctx.stroke();
  }
  ctx.restore();
}
function miniaturaPerdido(v) {
  const t = 0.35;
  if (v === 'b') {
    // B: Texas (que era de México) contra España, a tamaño real
    fondoMini(960, 560);
    const st = D.estados.tx, es = D.paises.es.forma;
    const k = Math.min(720 / Math.max(st.bbox[2] - st.bbox[0], es.bbox[2] - es.bbox[0]), 640 / Math.max(st.bbox[3] - st.bbox[1], es.bbox[3] - es.bbox[1]));
    const hS = (st.bbox[3] - st.bbox[1]) * k, hE = (es.bbox[3] - es.bbox[1]) * k;
    formaEstado('tx', 520, 560, k, t, { depth: 26, smax: 90, est: { tipo: 'enfado', sem: 0.31, mira: [0.6, 0] } });
    explota(1430, 540, 0, 0.42, 'es-mini', FCOL.es, 40, 1.5);
    formaPais('es', 1430, 560, k, t, { rojo: 0.06, lw: 5, smax: 80, est: { tipo: 'nervioso', sem: 0.2, mira: [-0.6, 0] } });
    texto('>', 975, 650, LILITA(300), COL.amar, { al: 'center', borde: COL.tinta, bw: 22, sombra: 10 });
    texto('TEXAS', 520, 560 + hS / 2 + 125, LILITA(110), '#fff', { al: 'center', borde: COL.tinta, bw: 16, sombra: 8 });
    texto('ESPAÑA', 1430, 560 + hE / 2 + 125, LILITA(110), '#fff', { al: 'center', borde: COL.tinta, bw: 16, sombra: 8 });
    // «era de México»
    ctx.save(); ctx.translate(520, 120); ctx.rotate(-0.04);
    pastilla('ERA DE MÉXICO', 70, 0, LILITA(70), COL.verde, '#fff', { al: 'center', h: 104, pad: 64, bw: 6 });
    bola('mx', -290, -6, 66, t, { est: { tipo: 'malo', sem: 0.5, mira: [0.6, 0] } });
    ctx.restore();
    sello('¡ELIMINADO!', 1450, 330, 0.9, 1);
    return;
  }
  // A: el México de 1822 con lo que perdió (de colores) y lo que le queda hoy: ¿sobrevive tu país?
  fondoMini(620, 620);
  const b = D.mexico.bbox, bw = b[2] - b[0], bh = b[3] - b[1];
  const kk = Math.min(1080 / bw, 850 / bh);
  const T = { k: kk, tx: 610 - kk * (b[0] + b[2]) / 2, ty: 648 - kk * (b[1] + b[3]) / 2 };
  ctx.save(); ctx.setTransform(kk, 0, 0, kk, T.tx, T.ty);
  const lw = 1 / kk;
  ctx.save(); ctx.translate(24 * lw, 40 * lw); ctx.fillStyle = 'rgba(5,12,28,0.45)'; ctx.fill(PMXF); ctx.restore();
  for (let d = 24; d > 0; d -= 1.5) { ctx.save(); ctx.translate(d * 0.5 * lw, d * lw); ctx.fillStyle = '#20283a'; ctx.fill(PMXF); ctx.restore(); }
  ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 16 * lw; ctx.lineJoin = 'round'; ctx.stroke(PMXF);
  ctx.restore();
  mapaMexico(T, t, null, false);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const cen = (bb) => [T.k * (bb[0] + bb[2]) / 2 + T.tx, T.k * (bb[1] + bb[3]) / 2 + T.ty];
  const hx = T.k * D.mexico.cara[0] + T.tx, hy = T.k * D.mexico.cara[1] + T.ty;
  cara(hx, hy + 20, 64, t, { tipo: 'enfado', sem: 0.31, mira: [0.7, 0.1] });
  corona(hx + 12, hy - 78, 160, t);
  const [px, py] = cen(D.estados.per.bbox);
  ctx.save(); ctx.translate(px - 150, py + 40); ctx.rotate(-0.05);
  pastilla('LO QUE PERDIÓ', 0, 0, LILITA(64), COL.rojo, '#fff', { al: 'center', h: 96, pad: 50, bw: 6 });
  ctx.restore();
  const hb = D.hoy.bbox;
  const [qx, qy] = cen(hb);
  ctx.save(); ctx.translate(qx + 60, qy + 140); ctx.rotate(0.03);
  pastilla('MÉXICO HOY', 0, 0, LILITA(50), COL.verde, '#fff', { al: 'center', h: 78, pad: 40, bw: 5 });
  ctx.restore();
  // países hispanos: unos ya cayeron, los demás… ¿?
  const P = [['es', 1], ['co', 1], ['ar', 0], ['cl', 1], ['pe', 1], ['cu', 1], ['uy', 1], ['ve', 1], ['bo', 1]];
  P.forEach(([p, x], i) => {
    const col = i % 3, fil = Math.floor(i / 3);
    const cx = 1405 + col * 175 + (fil % 2 ? 40 : -20), cy = 380 + fil * 205;
    bola(p, cx, cy, 78, t, { gris: x ? 0.45 : 0, est: { tipo: x ? 'triste' : 'nervioso', sem: hash(p), mira: [-0.6, 0] } });
    if (x) equis(cx, cy, 50);
    else texto('?', cx + 62, cy - 40, LILITA(96), COL.amar, { al: 'center', borde: COL.tinta, bw: 12 });
  });
  ctx.save(); ctx.translate(960, 150); ctx.rotate(-0.025);
  ctx.font = LILITA(150); const w1 = ctx.measureText('¿SOBREVIVE ').width, w2 = ctx.measureText('TU PAÍS?').width;
  const x0 = -(w1 + w2) / 2;
  texto('¿SOBREVIVE ', x0, 0, LILITA(150), '#fff', { borde: COL.tinta, bw: 22, sombra: 10 });
  const g = ctx.createLinearGradient(0, -110, 0, 10); g.addColorStop(0, '#ffe45c'); g.addColorStop(1, '#ff9d1c');
  texto('TU PAÍS?', x0 + w1, 0, LILITA(150), g, { borde: COL.tinta, bw: 22, sombra: 10 });
  ctx.restore();
}
function miniatura(v) {
  const t = 0.35;
  if (D.hoy) return miniaturaPerdido(v);
  if (v === 'b') {
    // B: Chihuahua contra Reino Unido, a tamaño real
    fondoMini(960, 560);
    const st = D.estados.chh, gb = D.paises.gb.forma;
    const k = 830 / (gb.bbox[3] - gb.bbox[1]);
    const hS = (st.bbox[3] - st.bbox[1]) * k;
    formaEstado('chh', 500, 560, k, t, { depth: 26, smax: 86, est: { tipo: 'enfado', sem: 0.31, mira: [0.6, 0] } });
    explota(1400, 520, 0, 0.42, 'gb-mini', FCOL.gb, 40, 1.5);
    formaPais('gb', 1400, 555, k, t, { rojo: 0.06, lw: 5, smax: 74, est: { tipo: 'nervioso', sem: 0.2, mira: [-0.6, 0] } });
    texto('>', 948, 660, LILITA(300), COL.amar, { al: 'center', borde: COL.tinta, bw: 22, sombra: 10 });
    texto('CHIHUAHUA', 500, 560 + hS / 2 + 120, LILITA(96), '#fff', { al: 'center', borde: COL.tinta, bw: 16, sombra: 8 });
    pastilla(`${fmt(D.estados.chh.area)} km²`, 500, 560 + hS / 2 + 185, FUENTE(900, 46), COL.amar, COL.tinta, { al: 'center', h: 74, pad: 50, bw: 5 });
    texto('REINO UNIDO', 1400, 120, LILITA(96), '#fff', { al: 'center', borde: COL.tinta, bw: 16, sombra: 8 });
    pastilla(`${fmt(D.paises.gb.area)} km²`, 1400, 1010, FUENTE(900, 46), '#fff', COL.tinta, { al: 'center', h: 74, pad: 50, bw: 5 });
    sello('¡ELIMINADO!', 1420, 400, 0.9, 1);
    return;
  }
  // A: México con sus 32 estados contra los países hispanos: ¿sobrevive el tuyo?
  fondoMini(640, 620);
  const b = D.mexico.bbox, bw = b[2] - b[0], bh = b[3] - b[1];
  const kk = Math.min(1120 / bw, 780 / bh);
  const T = { k: kk, tx: 640 - kk * (b[0] + b[2]) / 2, ty: 640 - kk * (b[1] + b[3]) / 2 };
  ctx.save(); ctx.setTransform(kk, 0, 0, kk, T.tx, T.ty);
  const lw = 1 / kk;
  ctx.save(); ctx.translate(24 * lw, 40 * lw); ctx.fillStyle = 'rgba(5,12,28,0.45)'; ctx.fill(PMXF); ctx.restore();
  for (let d = 24; d > 0; d -= 1.5) { ctx.save(); ctx.translate(d * 0.5 * lw, d * lw); ctx.fillStyle = '#20283a'; ctx.fill(PMXF); ctx.restore(); }
  ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 16 * lw; ctx.lineJoin = 'round'; ctx.stroke(PMXF);
  ctx.restore();
  mapaMexico(T, t, null, false);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const hx = T.k * D.mexico.cara[0] + T.tx, hy = T.k * D.mexico.cara[1] + T.ty;
  cara(hx, hy, 78, t, { tipo: 'enfado', sem: 0.31, mira: [0.7, 0.1] });
  corona(hx + 14, hy - 120, 190, t);
  // países hispanos: unos ya cayeron, los demás… ¿?
  const P = [['gt', 1], ['es', 0], ['cu', 1], ['co', 0], ['uy', 1], ['ar', 0], ['hn', 1], ['pe', 0], ['cl', 0]];
  P.forEach(([p, x], i) => {
    const col = i % 3, fil = Math.floor(i / 3);
    const cx = 1405 + col * 175 + (fil % 2 ? 40 : -20), cy = 380 + fil * 205;
    bola(p, cx, cy, 78, t, { gris: x ? 0.45 : 0, est: { tipo: x ? 'triste' : 'nervioso', sem: hash(p), mira: [-0.6, 0] } });
    if (x) equis(cx, cy, 50);
    else texto('?', cx + 62, cy - 40, LILITA(96), COL.amar, { al: 'center', borde: COL.tinta, bw: 12 });
  });
  ctx.save(); ctx.translate(960, 150); ctx.rotate(-0.025);
  ctx.font = LILITA(150); const w1 = ctx.measureText('¿SOBREVIVE ').width, w2 = ctx.measureText('TU PAÍS?').width;
  const x0 = -(w1 + w2) / 2;
  texto('¿SOBREVIVE ', x0, 0, LILITA(150), '#fff', { borde: COL.tinta, bw: 22, sombra: 10 });
  const g = ctx.createLinearGradient(0, -110, 0, 10); g.addColorStop(0, '#ffe45c'); g.addColorStop(1, '#ff9d1c');
  texto('TU PAÍS?', x0 + w1, 0, LILITA(150), g, { borde: COL.tinta, bw: 22, sombra: 10 });
  ctx.restore();
}
