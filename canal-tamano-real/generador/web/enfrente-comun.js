'use strict';
// Utilidades de dibujo comunes (copiadas del motor de «estados»: mismo estilo en todo el canal).
// Las usa enfrente.js; definen ctx, colores, fuentes, banderas, caras y bolas con bandera.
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
const FL = {}, FLG = {}, FCOL = {};
function cargaBandera(k) {
  return new Promise((res) => {
    const im = new Image();
    im.onload = () => {
      const c = document.createElement('canvas'); c.width = 240; c.height = 180; c.getContext('2d').drawImage(im, 0, 0, 240, 180); FL[k] = c;
      const g = document.createElement('canvas'); g.width = 1200; g.height = 900; g.getContext('2d').drawImage(im, 0, 0, 1200, 900); FLG[k] = g;   // nítida para rellenar países en primer plano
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
function envuelve(s, max, font) {
  ctx.font = font;
  const ws = s.split(' '), out = [];
  let cur = '';
  for (const w of ws) { const p = cur ? cur + ' ' + w : w; if (ctx.measureText(p).width > max && cur) { out.push(cur); cur = w; } else cur = p; }
  if (cur) out.push(cur);
  return out;
}
