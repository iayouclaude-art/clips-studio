// Los lugares del vídeo 21 (31-12-2026), los 35 pájaros en un traje: la cabina del avión, el callejón del trato, el cielo de Nueva York, el
// hotel de rulos, la peluquería de la abuela, el Gran Premio de canto en el parque, la terminal, la aduana, la balanza del dinero y la celda
// del calendario. Los muebles son esculturas (herramientas/figuras_rulos.py y figuras_rulos2.py); los pájaros sueltos son personajes y los que
// van de treinta en treinta, el coro (coro.ts). Lo que se mueve va con los cuadros de src/videos/rulos/tiempos.ts.
import * as THREE from 'three';
import { NOINK } from '../skill/ink';
import { ctex } from '../skill/paint';
import { INK } from '../skill/toon';
import { coro, type Pinzoncito } from '../coro';
import { CUENTA21, E, G as GOLPE, JAULAS21, MANIQUI21, PANO21, PLAZA21, abierta21, balanza21, brinco, dia21, di, entre, fin } from '../../videos/rulos/tiempos';
import { ponerEscultura, type OpcEscultura } from '../esculturas';
import type { Mundo } from './base';
import { caja, glow, halo, hh, lam, mesh } from './kit';
import { barra, cil, letrero, plano, suave, uno } from './londres';
import { pared, piso } from './japon';
import { cono, polvillo } from './sumo';

const PI = Math.PI;
type P3 = [number, number, number];
const CAB: OpcEscultura = { luz: 0.56, propia: 0.05, brillo: '#ffffff', pulido: 40 };
const RICO: OpcEscultura = { luz: 0.62, propia: 0.06, brillo: '#ffe8c0', pulido: 26 };
const NOCHE: OpcEscultura = { luz: 0.50, propia: 0.05, brillo: '#ffd0a0', pulido: 22 };
const ACE: OpcEscultura = { luz: 0.58, propia: 0.04, brillo: '#dfe8ff', pulido: 46 };

// ================================================================================================ piezas sueltas
/** nube redonda de dibujos, con su sombra y su borde */
const NUBE21 = (tono: 'dia' | 'tarde') => ctex('nube21' + tono, 640, 340, (g) => {
  const B = [[120, 218, 66], [206, 158, 92], [316, 128, 108], [424, 168, 88], [508, 224, 58]] as const;
  const todo = (e: number, c: string, dx = 0, dy = 0) => { g.fillStyle = c; for (const [x, y, r] of B) { g.beginPath(); g.arc(x + dx, y + dy, r + e, 0, 2 * PI); g.fill(); } g.beginPath(); g.roundRect(60 - e + dx, 190 - e + dy, 504 + 2 * e, 92 + 2 * e, 46 + e); g.fill(); };
  const [t, s, l] = tono === 'dia' ? ['#5a86c8', '#cfe2fa', '#ffffff'] : ['#8a4a7a', '#f0a088', '#ffd9b0'];
  todo(9, t); todo(0, s);
  g.save(); g.beginPath(); for (const [x, y, r] of B) { g.moveTo(x + r, y); g.arc(x, y, r, 0, 2 * PI); } g.roundRect(60, 190, 504, 92, 46); g.clip(); todo(-4, l, -6, -22); g.restore();
});
const matNube = (tono: 'dia' | 'tarde') => new THREE.MeshBasicMaterial({ map: NUBE21(tono), transparent: true, alphaTest: 0.10, fog: false, depthWrite: false });
/** degradado vertical a lo ancho de un plano */
const DEGRADADO = (k: string, P: [number, string][]) => ctex('deg21' + k, 16, 512, (g) => { const c = g.createLinearGradient(0, 0, 0, 512); for (const [u, h] of P) c.addColorStop(u, h); g.fillStyle = c; g.fillRect(0, 0, 16, 512); });
const lienzo = (R: THREE.Object3D, T: THREE.Texture, w: number, h: number, x: number, y: number, z: number, yaw = 0, o: THREE.MeshBasicMaterialParameters = {}) => {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: T, fog: false, side: THREE.DoubleSide, ...o }));
  m.position.set(x, y, z); m.rotation.y = yaw; m.layers.set(NOINK);
  R.add(m);
  return m;
};
/** textura que se repite, para suelos y paredes lisas */
const repite = (T: THREE.CanvasTexture, u: number, w: number) => { T.wrapS = T.wrapT = THREE.RepeatWrapping; T.repeat.set(u, w); T.anisotropy = 8; return T; };
/** suelo de una pieza con dibujo propio */
const suelo = (R: THREE.Object3D, k: string, T: THREE.CanvasTexture, x0: number, x1: number, z0: number, z1: number, mide: number, color = '#ffffff', y = 0) => {
  const m = mesh(new THREE.PlaneGeometry(x1 - x0, z1 - z0).rotateX(-PI / 2), lam(k, () => ({ map: repite(T, (x1 - x0) / mide, (z1 - z0) / mide), color })), false);
  m.position.set((x0 + x1) / 2, y, (z0 + z1) / 2); m.receiveShadow = true;
  R.add(m);
  return m;
};
/** pinzones del coro que asoman y se esconden: [x, y, z, alto, hacia dónde mira, cuadro en que asoma, cuadro en que se esconde] */
type Asomado = readonly [number, number, number, number, 1 | -1, number, number];
const asoma = (q: Asomado, f: number, hace: Pinzoncito['hace']): Pinzoncito | null => {
  const [x, y, z, k, dir, a, b] = q, s = brinco(f, a, 6) - uno((f - b) / 4);
  return s <= 0.02 ? null : { p: [x, y - k * 1.05 * (1 - Math.min(1.12, s)), z], k, dir, hace, aplasta: 0.86 + 0.14 * Math.min(1.1, s) };
};

// ================================================================================================ el avión por dentro
const MOQUETA21 = () => ctex('moqueta21', 512, 512, (g) => {
  g.fillStyle = '#4a3f9a'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${hh(i, 1) < 0.5 ? '20,12,60' : '150,130,230'},${0.05 + 0.10 * hh(i, 2)})`; g.fillRect(512 * hh(i, 3), 512 * hh(i, 4), 3 + 5 * hh(i, 5), 3); }
  // avioncitos de papel y puntos
  for (const [x, y, a] of [[128, 128, 0.5], [384, 384, 0.5], [384, 128, 3.64], [128, 384, 3.64]] as const) { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = '#ffb347'; g.beginPath(); g.moveTo(46, 0); g.lineTo(-36, -30); g.lineTo(-20, 0); g.lineTo(-36, 30); g.closePath(); g.fill(); g.fillStyle = '#ffe2a0'; g.beginPath(); g.moveTo(46, 0); g.lineTo(-20, 0); g.lineTo(-36, 30); g.closePath(); g.fill(); g.restore(); }
  for (const [x, y] of [[0, 0], [512, 0], [0, 512], [512, 512], [256, 256], [256, 0], [0, 256], [512, 256], [256, 512]]) { g.fillStyle = '#7fd8e8'; g.beginPath(); g.arc(x, y, 10, 0, 7); g.fill(); }
});
/** v = 0 el gancho, de día; 1 el final, al atardecer */
export function avion21(M: Mundo, v: number) {
  const R = M.root, XI = -1.34, XD = 3.55, Z0 = 3.6, tarde = v === 1;
  suelo(R, 'moquetaM21', MOQUETA21(), XI - 0.2, XD + 0.2, -10.4, Z0 + 0.4, 1.0);
  // las dos paredes, módulo a módulo, con un junquillo que tapa cada junta por delante
  for (let i = 0; i < 9; i++) {
    const z = Z0 - 1.6 * i;
    ponerEscultura(R, 'paredv', XI, 0, z, 1, PI / 2, tarde ? { ...CAB, tinte: '#ffe4d0' } : CAB);
    ponerEscultura(R, 'paredv', XD, 0, z - 1.6, 1, -PI / 2, tarde ? { ...CAB, tinte: '#ffe4d0' } : CAB);
    for (const [x, s] of [[XI, 1], [XD, -1]] as const) caja(R, 0.10, 1.60, 0.055, lam('junquillo21', () => ({ color: '#cfd6e4' })), x + s * 0.02, 0, z);
  }
  // el cielo de fuera, con nubes que se quedan atrás (la gente mira hacia el morro)
  const T = tarde ? DEGRADADO('tarde', [[0, '#7a4ac0'], [0.45, '#f07a9a'], [0.8, '#ffc070'], [1, '#ffe0a0']]) : DEGRADADO('dia', [[0, '#1f8cf0'], [0.6, '#7fd0fa'], [1, '#dff4ff']]);
  for (const [x, s] of [[XI - 2.2, 1], [XD + 2.2, -1]] as const) {
    lienzo(R, T, 22, 7, x, 1.1, -3.4, (s * PI) / 2);
    const N = Array.from({ length: 9 }, (_, i) => { const w = 0.9 + 0.8 * hh(i, 21 + s), m = new THREE.Mesh(new THREE.PlaneGeometry(w * 1.88, w), matNube(tarde ? 'tarde' : 'dia')); m.rotation.y = (s * PI) / 2; m.layers.set(NOINK); m.position.set(x + s * (0.5 + 0.05 * i), 0.55 + 1.1 * hh(i, 23 + s), 0); R.add(m); return m; });
    M.anim.push((t) => N.forEach((m, i) => (m.position.z = 5 - ((((i * 1.62 + 1.1 * t * (0.8 + 0.5 * hh(i, 25))) % 14.6) + 14.6) % 14.6))));
  }
  // techo con la tira de luz del pasillo; la pared del fondo con su cortina y el letrero de salida
  caja(R, XD - XI - 0.5, 0.10, 14.6, lam('techo21', () => ({ color: tarde ? '#f2d8d0' : '#eef2fa' })), (XI + XD) / 2, 2.38, -3.4).layers.set(NOINK);
  for (const x of [0.42, 1.88]) { const l = mesh(new THREE.BoxGeometry(0.16, 0.04, 14.2), glow(tarde ? '#ffc890' : '#fff6e0'), false); l.position.set(x, 2.37, -3.5); l.layers.set(NOINK); R.add(l); }
  caja(R, XD - XI, 2.5, 0.12, lam('fondo21', () => ({ color: tarde ? '#d8a8b8' : '#c4d2ea' })), (XI + XD) / 2, 0, -9.7);
  ponerEscultura(R, 'cortinav', 1.13, 0, -9.5, 0.72, 0, { ...RICO, tinte: '#8aa8ff' });
  letrero(R, 'EXIT', 1.13, 2.12, -9.42, 0.62, 0.22, { fondo: '#c81e2e', tinta: '#ffffff', borde: '#ffe0d0', luz: true });
  // las filas: un bloque a cada lado del pasillo
  for (let i = 0; i < 8; i++) for (const x of [0, 2.24]) { const a = ponerEscultura(R, 'asientov', x, 0, PLAZA21[2] - 0.33 - 1.04 * i, 1, 0, { luz: 0.58, propia: 0.03, brillo: '#d8e4ff', pulido: 20, tinte: tarde ? '#ffd8d0' : '#ffffff' }); a.scale.set(1.3, 1.08, 1.05); }
  // balizas del pasillo
  for (const x of [0.86, 1.38]) for (let i = 0; i < 26; i++) { const b = mesh(new THREE.BoxGeometry(0.030, 0.012, 0.16), glow('#ffd27a'), false); b.position.set(x, 0.008, 2.6 - 0.46 * i); R.add(b); }
  polvillo(M, 24, [0.2, 1.4, 0.2], [2.4, 1.2, 1.6], tarde ? '#ffd0a0' : '#ffffff', 0.22);
  M.base = tarde ? { mundo: 0.78, figuras: 0.97 } : { mundo: 0.92, figuras: 1.0 };
  M.focos = tarde
    ? [{ p: [-0.9, 1.5, 0.2], r: 3.0, color: '#ffb070', k: 0.55 }, { p: [0.5, 2.2, 0.4], r: 3.6, color: '#ffd8a8', k: 0.40 }]
    : [{ p: [0.1, 2.3, 0.6], r: 4.0, color: '#fff2d8', k: 0.42 }, { p: [-1.0, 1.4, -0.8], r: 2.4, color: '#bfe4ff', k: 0.45 }];
}

// ================================================================================================ el callejón del trato
/** el fondo del callejón: la calle con sus rótulos encendidos y la luna */
const CALLE21 = () => ctex('calle21', 512, 1024, (g) => {
  const c = g.createLinearGradient(0, 0, 0, 1024); c.addColorStop(0, '#2a1a5e'); c.addColorStop(0.42, '#7a3a96'); c.addColorStop(0.70, '#f0784a'); c.addColorStop(1, '#ffc060'); g.fillStyle = c; g.fillRect(0, 0, 512, 1024);
  g.fillStyle = '#fff2c0'; g.beginPath(); g.arc(356, 170, 62, 0, 7); g.fill(); g.fillStyle = 'rgba(220,180,140,0.5)'; for (const [x, y, r] of [[336, 150, 13], [378, 184, 17], [350, 204, 8]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
  for (let i = 0; i < 26; i++) { g.fillStyle = `rgba(255,240,220,${0.3 + 0.6 * hh(i, 1)})`; g.beginPath(); g.arc(512 * hh(i, 2), 330 * hh(i, 3), 1.6 + 2.2 * hh(i, 4), 0, 7); g.fill(); }
  // edificios a contraluz con ventanas
  for (const [x, w, y, k] of [[-10, 150, 430, '#3a2470'], [120, 120, 520, '#4a2a7c'], [226, 96, 390, '#3a2470'], [312, 130, 560, '#54307e'], [420, 120, 470, '#3a2470']] as const) {
    g.fillStyle = k; g.fillRect(x, y, w, 1024 - y); g.lineWidth = 5; g.strokeStyle = INK; g.strokeRect(x, y, w, 1024 - y);
    for (let a = 0; a < 4; a++) for (let b = 0; b < 9; b++) if (hh(a * 9 + b, x + 60) < 0.52) { g.fillStyle = '#ffd86a'; g.fillRect(x + 14 + (a * (w - 20)) / 4, y + 22 + b * 46, (w - 60) / 4, 22); }
  }
  g.fillStyle = '#ff8a3a'; g.fillRect(0, 960, 512, 64);
});
/** v = 0 el traje bajo el farol; 1 el trato, más cerca */
export function callejon21(M: Mundo, v: number) {
  const R = M.root, XI = -1.95, XD = 2.15, Z0 = 4.4;
  piso(R, 'empedrado', XI, XD, -16, Z0, { luz: 0.52, tinte: '#9a88d0', brillo: '#ffcf8a', pulido: 34 });
  for (let i = 0; i < 6; i++) {
    const z = Z0 - 3.2 * i;
    ponerEscultura(R, 'callejr', XI, 0, z, 1, PI / 2, NOCHE);
    ponerEscultura(R, 'callejr', XD, 0, z - 3.2, 1, -PI / 2, { ...NOCHE, tinte: '#ffe6f0' });
    // la bombilla de cada farolillo y su mancha de luz
    for (const [x, zz, s] of [[XI + 0.26, z - 0.82, 1], [XD - 0.26, z - 3.2 + 0.82, -1]] as const) { const b = mesh(new THREE.SphereGeometry(0.075, 18, 12), glow('#fff0c0'), false); b.position.set(x, 2.33, zz); b.layers.set(NOINK); R.add(b); halo(R, x + s * 0.05, 2.33, zz, '#ffb45a', 2.1, 0.55); }
  }
  // columnas de ladrillo que tapan los cantos de los módulos
  for (let i = 0; i <= 6; i++) for (const [x, s] of [[XI, 1], [XD, -1]] as const) caja(R, 0.22, 4.24, 0.16, lam('pilastra21', () => ({ color: '#7a3f5c' })), x + s * 0.03, 0, Z0 - 3.2 * i);
  lienzo(R, CALLE21(), 7.4, 14.8, 0.1, 5.4, -17.5);
  halo(R, 0.1, 1.6, -15.5, '#ff9a50', 7.5, 0.55);
  // cables con ropa tendida de lado a lado
  const HILO = lam('hilo21', () => ({ color: '#2a1d2c' }));
  for (const [z, y, s] of [[-2.4, 3.75, 0], [-5.6, 3.55, 3]] as const) {
    const p = (u: number): P3 => [XI + (XD - XI) * u, y - 0.30 * (1 - (2 * u - 1) ** 2), z];
    for (let i = 0; i < 14; i++) barra(R, p(i / 14), p((i + 1) / 14), 0.010, HILO);
    ['#ff7a8a', '#7fd8e8', '#ffd23f', '#b48aff', '#8ee08a'].forEach((c, i) => {
      const q = p(0.16 + 0.17 * i), G = new THREE.Group(); G.position.set(...q); R.add(G);
      const L = lam('ropa21' + c, () => ({ color: c, side: THREE.DoubleSide })), calcetin = (i + s) % 2 === 0;
      if (calcetin) { caja(G, 0.11, 0.32, 0.035, L, 0, -0.33, 0); caja(G, 0.20, 0.10, 0.035, L, 0.045, -0.41, 0); } else { caja(G, 0.40, 0.42, 0.030, L, 0, -0.43, 0); for (const k of [-1, 1]) { const m = mesh(new THREE.BoxGeometry(0.20, 0.13, 0.030), L); m.position.set(k * 0.25, -0.13, 0); m.rotation.z = -k * 0.7; G.add(m); } }
      M.anim.push((t) => { G.rotation.x = 0.10 * Math.sin(t * 1.7 + i * 1.3 + s); G.rotation.z = 0.05 * Math.sin(t * 1.3 + i); });
    });
  }
  // cubos y cajas, lejos del trato
  ponerEscultura(R, 'papelera', XI + 0.42, 0, -2.9, 1.0, 0.4, NOCHE);
  ponerEscultura(R, 'cajap', XD - 0.50, 0, -3.9, 0.9, -0.5, NOCHE);
  ponerEscultura(R, 'cajap', XD - 0.46, 0, -4.8, 0.8, 0.3, NOCHE);
  // el traje en su maniquí, con un foco encima… y cuatro picos que asoman
  const [x, , z] = MANIQUI21;
  const G = ponerEscultura(R, 'maniquir', x, 0, z, 1.06, -0.12, { luz: 0.64, propia: 0.08, brillo: '#ffe0b0', pulido: 14 });
  cono(R, [x, 4.6, z + 0.1], [x, 0.0, z + 0.1], 0.10, 0.95, '#ffe2a0', 0.17);
  const ch = mesh(new THREE.CircleGeometry(0.92, 40).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ color: '#ffd890', transparent: true, opacity: 0.24, depthWrite: false, blending: THREE.AdditiveBlending }), false); ch.position.set(x, 0.022, z + 0.1); ch.layers.set(NOINK); R.add(ch);
  const [a, b] = v ? [E.s03b, 9999] : [E.s03, 9999];
  const Q: Asomado[] = [[x - 0.17, 0.82, z + 0.30, 0.21, -1, a + 22, b], [x + 0.18, 1.21, z + 0.28, 0.17, 1, a + 30, b], [x + 0.17, 0.82, z + 0.30, 0.21, 1, a + 44, b], [x - 0.20, 1.21, z + 0.28, 0.17, -1, a + 52, b]];
  coro(M, R, Q.length, (i, f) => asoma(Q[i], f, (f / 9 + i) % 5 < 2 ? 'canta' : 'mira'), { tinte: '#f4e8ea' });
  M.anim.push((t) => { const f = t * 30; G.rotation.z = Q.reduce((s, q) => s + 0.035 * Math.exp(-Math.max(0, f - q[5]) * 0.22) * (f >= q[5] ? Math.sin((f - q[5]) * 1.1) : 0), 0); });
  // vaho de la alcantarilla
  const VAHO = ctex('vaho21', 128, 128, (g) => { const c = g.createRadialGradient(64, 64, 4, 64, 64, 62); c.addColorStop(0, 'rgba(255,220,240,0.7)'); c.addColorStop(1, 'rgba(255,220,240,0)'); g.fillStyle = c; g.fillRect(0, 0, 128, 128); });
  const V = Array.from({ length: 9 }, () => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: VAHO, transparent: true, depthWrite: false, opacity: 0 })); m.layers.set(NOINK); R.add(m); return m; });
  M.anim.push((t) => V.forEach((m, i) => { const u = (t * 0.22 + i / 9) % 1; m.position.set(-1.05 + 0.35 * Math.sin(i * 2.1 + 2 * u), 0.1 + 2.3 * u, -6.4); m.scale.setScalar(0.5 + 1.7 * u); m.material.opacity = 0.34 * Math.sin(PI * u); }));
  polvillo(M, 30, [0, 1.8, 0], [3.4, 1.8, 2.6], '#ffd8a0', 0.34);
  M.base = { mundo: 0.60, figuras: 0.94 };
  M.focos = [{ p: [x, 1.6, z + 1.0], r: 2.6, color: '#ffd890', k: 0.75 }, { p: [-0.6, 1.4, 1.2], r: 2.8, color: '#ffc0a0', k: 0.50 }, { p: [XI + 0.5, 2.2, 0.4], r: 2.6, color: '#ffa860', k: 0.60 }, { p: [XD - 0.5, 2.2, -1.6], r: 2.6, color: '#ff9a70', k: 0.55 }];
}

// ================================================================================================ volando a Nueva York
/** la ciudad de los rascacielos, de cartón: tres filas y la estatua de la antorcha */
const CIUDAD21 = () => ctex('ciudad21', 2048, 768, (g) => {
  const fila = (n: number, y0: number, h0: number, c: string, luz: string, s: number, k: number) => {
    for (let i = 0; i < n; i++) {
      const w = (2048 / n) * (0.78 + 0.34 * hh(i, s)), x = ((i + 0.1 * hh(i, s + 1)) * 2048) / n, h = h0 * (0.45 + 0.75 * hh(i, s + 2) * (0.55 + 0.45 * Math.sin((i / n) * PI))), y = y0 - h;
      g.fillStyle = c; g.strokeStyle = INK; g.lineWidth = 6; g.beginPath();
      const t = Math.floor(5 * hh(i, s + 3));
      if (t === 0) { g.moveTo(x, y0); g.lineTo(x, y + 60); g.lineTo(x + w * 0.2, y + 60); g.lineTo(x + w * 0.2, y + 20); g.lineTo(x + w * 0.42, y + 20); g.lineTo(x + w * 0.5, y - 66); g.lineTo(x + w * 0.58, y + 20); g.lineTo(x + w * 0.8, y + 20); g.lineTo(x + w * 0.8, y + 60); g.lineTo(x + w, y + 60); g.lineTo(x + w, y0); }
      else if (t === 1) { g.moveTo(x, y0); g.lineTo(x, y + 36); g.quadraticCurveTo(x + w / 2, y - 60, x + w, y + 36); g.lineTo(x + w, y0); }
      else if (t === 2) { g.moveTo(x, y0); g.lineTo(x, y + 44); g.lineTo(x + w, y); g.lineTo(x + w, y0); }
      else g.rect(x, y, w, h);
      g.closePath(); g.fill(); g.stroke();
      g.fillStyle = luz; const m = Math.max(3, Math.round(w / 26));
      for (let a = 0; a < m; a++) for (let b = 0; b < Math.floor((h - 76) / 26); b++) if (hh(a * 41 + b, i + s * 7) < k) g.fillRect(x + 9 + (a * (w - 12)) / m, y + 74 + b * 26, (w - 12) / m - 8, 13);
    }
  };
  g.clearRect(0, 0, 2048, 768);
  fila(15, 768, 520, '#b86a9c', 'rgba(255,214,150,0.55)', 11, 0.35);
  fila(12, 768, 400, '#8a4a94', '#ffcf7a', 31, 0.42);
  fila(16, 768, 230, '#5e3480', '#ffdf8a', 51, 0.46);
});
/** la dama de la antorcha, silueta verde sobre su pedestal */
const ESTATUA21 = () => ctex('estatua21', 360, 900, (g) => {
  g.lineJoin = g.lineCap = 'round'; g.strokeStyle = INK; g.lineWidth = 9;
  const po = (P: number[][], c: string) => { g.beginPath(); P.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fillStyle = c; g.fill(); g.stroke(); };
  po([[60, 890], [70, 760], [110, 740], [120, 610], [240, 610], [250, 740], [290, 760], [300, 890]], '#d8a070'); po([[104, 640], [104, 604], [256, 604], [256, 640]], '#f0c090');
  po([[126, 604], [120, 470], [136, 340], [150, 300], [214, 300], [232, 360], [246, 470], [240, 604]], '#5ab89a');
  g.lineWidth = 5; for (const x of [150, 174, 198, 220]) { g.beginPath(); g.moveTo(x, 330); g.lineTo(x - 6 + (x - 180) * 0.2, 596); g.stroke(); } g.lineWidth = 9;
  po([[222, 330], [262, 250], [272, 130], [296, 130], [290, 262], [240, 370]], '#5ab89a'); po([[262, 134], [256, 104], [312, 104], [306, 134]], '#ffc83c');
  g.beginPath(); g.moveTo(284, 104); g.bezierCurveTo(244, 74, 276, 52, 280, 14); g.bezierCurveTo(304, 44, 326, 74, 284, 104); g.closePath(); g.fillStyle = '#ffa020'; g.fill(); g.stroke();
  po([[110, 420], [104, 360], [152, 348], [160, 408]], '#8fd8bc');
  g.beginPath(); g.ellipse(182, 262, 38, 46, 0, 0, 7); g.fillStyle = '#7ad0b0'; g.fill(); g.stroke();
  for (let i = -3; i <= 3; i++) { const a = i * 0.32; po([[182 + 40 * Math.sin(a - 0.10), 246 - 40 * Math.cos(a - 0.10)], [182 + 82 * Math.sin(a), 246 - 82 * Math.cos(a)], [182 + 40 * Math.sin(a + 0.10), 246 - 40 * Math.cos(a + 0.10)]], '#ffc83c'); }
  g.fillStyle = INK; for (const x of [168, 194]) { g.beginPath(); g.ellipse(x, 262, 5, 7, 0, 0, 7); g.fill(); } g.beginPath(); g.moveTo(170, 284); g.quadraticCurveTo(182, 292, 194, 284); g.stroke();
});
/** el avión de los pájaros entrando en la ciudad al atardecer */
export function cielo21(M: Mundo) {
  const R = M.root;
  lienzo(R, DEGRADADO('ny', [[0, '#4a2a9a'], [0.38, '#c04a9a'], [0.66, '#ff8a6a'], [0.86, '#ffc86a'], [1, '#ffe6a0']]), 130, 78, 0, 15, -46);
  halo(R, 6, 2.2, -44, '#ffe08a', 30, 0.55);
  const sol = lienzo(R, ctex('sol21', 256, 256, (g) => { g.fillStyle = '#fff0b0'; g.beginPath(); g.arc(128, 128, 120, 0, 7); g.fill(); }), 6.5, 6.5, 6, 2.4, -43.5, 0, { transparent: true });
  const CI = lienzo(R, CIUDAD21(), 46, 17.2, 0, -1.0, -30, 0, { transparent: true, alphaTest: 0.4 }), ES = lienzo(R, ESTATUA21(), 3.4, 8.5, 3.7, -2.0, -22, 0, { transparent: true, alphaTest: 0.4 });
  // el agua del puerto con sus brillos
  const agua = lienzo(R, ctex('agua21', 512, 512, (g) => { const c = g.createLinearGradient(0, 0, 0, 512); c.addColorStop(0, '#ffb070'); c.addColorStop(0.35, '#d06a9a'); c.addColorStop(1, '#5a3aa0'); g.fillStyle = c; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 90; i++) { const y = 512 * hh(i, 1) ** 1.3; g.fillStyle = `rgba(255,236,190,${0.25 + 0.4 * hh(i, 2)})`; g.fillRect(512 * hh(i, 3), y, 18 + 60 * hh(i, 4), 3 + (y / 512) * 5); } }), 60, 16, 0, -11.6, -21);
  // el avión: treinta y cinco pasajeros con pico, uno en cada ventanilla y los demás encima, agarrados
  const A = new THREE.Group(); R.add(A);
  ponerEscultura(A, 'avionr', 0, 0, 0, 1, 0, { luz: 0.62, propia: 0.06, brillo: '#ffe0c0', pulido: 40 });
  const EST = ctex('estela21', 512, 64, (g) => { const c = g.createLinearGradient(0, 0, 512, 0); c.addColorStop(0, 'rgba(255,240,225,0)'); c.addColorStop(1, 'rgba(255,246,236,0.85)'); g.fillStyle = c; g.beginPath(); g.moveTo(0, 32); g.lineTo(512, 6); g.lineTo(512, 58); g.closePath(); g.fill(); });
  for (const y of [0.62, 0.86]) lienzo(A, EST, 5.4, 0.30, -5.2, y, 0.3, 0, { transparent: true, depthWrite: false });
  const cerca = Array.from({ length: 12 }, (_, i) => { const d = i < 6, w = d ? 3.2 + 2.2 * hh(i, 41) : 2.4 + 1.6 * hh(i, 41), m = new THREE.Mesh(new THREE.PlaneGeometry(w * 1.88, w), matNube('tarde')); m.layers.set(NOINK); m.renderOrder = d ? 0 : 3; R.add(m); return { m, z: d ? -7 - 1.4 * (i % 6) : 1.6 + 0.3 * (i % 6), y: d ? -2.6 + 5.2 * hh(i, 42) : -2.5 - 0.9 * hh(i, 42), v: d ? 1.6 : 4.2, x: i * (d ? 4.4 : 3.6) }; });
  M.anim.push((t) => {
    const f = t * 30, u = (f - E.s03b) / Math.max(1, E.s04 - E.s03b);
    A.position.set(-0.55 + 0.9 * u, 0.06 * Math.sin(f * 0.17), 0); A.rotation.z = 0.05 + 0.025 * Math.sin(f * 0.13);
    CI.position.x = 1.6 - 1.5 * u; ES.position.x = 4.6 - 2.2 * u; sol.position.x = 6 - 0.4 * u; agua.position.x = -1.2 * u;
    for (const q of cerca) { const L = q.v < 3 ? 26 : 22; q.m.position.set(L / 2 - ((((q.x + q.v * t) % L) + L) % L), q.y, q.z); }
  });
  polvillo(M, 20, [0, 0.6, 1.4], [5, 3, 1.6], '#ffe0b0', 0.3);
  M.base = { mundo: 0.90, figuras: 0.98 };
  M.focos = [{ p: [1.2, 1.4, 2.4], r: 5.5, color: '#ffc890', k: 0.35 }];
  return A;
}

// ================================================================================================ el hotel de los rulos
const RULOC = ['#ff6fb2', '#63c9a6', '#ff9f43', '#7fa8ff', '#c58bff', '#ffd23f'];
const PAPEL21 = () => ctex('papel21', 512, 512, (g) => {
  g.fillStyle = '#6a2f86'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 4; i++) { g.fillStyle = i % 2 ? '#743894' : '#5f2a7a'; g.fillRect(i * 128, 0, 128, 512); }
  // plumas y puntitos dorados
  for (const [x, y, s] of [[128, 128, 1], [384, 384, 1], [384, 128, -1], [128, 384, -1]] as const) { g.save(); g.translate(x, y); g.rotate(0.6 * s); g.strokeStyle = '#ffcf6a'; g.fillStyle = 'rgba(255,207,106,0.28)'; g.lineWidth = 5; g.beginPath(); g.moveTo(0, 62); g.quadraticCurveTo(-34, 0, 0, -62); g.quadraticCurveTo(34, 0, 0, 62); g.fill(); g.stroke(); g.beginPath(); g.moveTo(0, 78); g.lineTo(0, -44); g.stroke(); g.restore(); }
  g.fillStyle = '#ffcf6a'; for (const [x, y] of [[256, 256], [0, 0], [512, 0], [0, 512], [512, 512], [256, 0], [256, 512], [0, 256], [512, 256]]) { g.beginPath(); g.arc(x, y, 7, 0, 7); g.fill(); }
});
const ALFOMBRA21 = () => ctex('alfombra21', 512, 512, (g) => {
  g.fillStyle = '#b01f4a'; g.fillRect(0, 0, 512, 512);
  g.strokeStyle = '#ffb84a'; g.lineWidth = 9; for (const [x, y] of [[0, 0], [512, 0], [0, 512], [512, 512], [256, 256]]) for (const r of [70, 104]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke(); }
  g.fillStyle = '#ff7a8a'; for (const [x, y] of [[256, 0], [0, 256], [512, 256], [256, 512]]) { g.save(); g.translate(x, y); g.rotate(PI / 4); g.fillRect(-26, -26, 52, 52); g.restore(); }
});
/** la suite de primera clase y, detrás, la pared con las 35 habitaciones redondas */
export function hotel21(M: Mundo) {
  const R = M.root, zP = -2.1, COL = 5, FIL = 7, paso = 1.02, y0 = 0.92;
  suelo(R, 'alfombraM21', ALFOMBRA21(), -7, 7, zP, 7, 1.7);
  const pa = mesh(new THREE.PlaneGeometry(14, 10.5), lam('papelM21', () => ({ map: repite(PAPEL21(), 8, 6) })), false); pa.position.set(0, 5.25, zP); R.add(pa);
  for (const s of [-1, 1]) { const l = mesh(new THREE.PlaneGeometry(9, 10.5), lam('papelM21', () => ({})), false); l.position.set(s * 4.4, 5.25, zP + 4.5); l.rotation.y = -s * PI / 2; R.add(l); cil(R, 0.24, 0.28, 10, lam('columna21', () => ({ color: '#ffd9a0' })), s * 3.35, 5, zP + 0.35, 28); for (const y of [0.16, 8.4]) cil(R, 0.38, 0.38, 0.32, lam('columnaB21', () => ({ color: '#e8a040' })), s * 3.35, y, zP + 0.35, 28); }
  caja(R, 14, 0.30, 0.12, lam('zocalo21', () => ({ color: '#3f1a5a' })), 0, 0, zP + 0.05);
  // 35 habitaciones: el rulo de canto con sus púas, el fondo encendido, la placa y su huésped
  const N = COL * FIL, q = new THREE.Matrix4(), col21 = new THREE.Color(), sitio = (i: number): P3 => [(i % COL - 2) * paso, y0 + Math.floor(i / COL) * paso, zP + 0.22];
  const malla = (geo: THREE.BufferGeometry, mat: THREE.Material, n: number, pon: (i: number) => P3, tono?: (i: number) => string, k?: (i: number) => number) => { const m = new THREE.InstancedMesh(geo, mat, n); for (let i = 0; i < n; i++) { const p = pon(i), e = k ? k(i) : 1; m.setMatrixAt(i, q.makeScale(e, e, e).setPosition(...p)); if (tono) m.setColorAt(i, col21.set(tono(i))); } m.receiveShadow = true; R.add(m); return m; };
  const blanco = () => ({ color: '#ffffff' });
  malla(new THREE.TorusGeometry(0.375, 0.055, 14, 40), lam('aro21', blanco), N, sitio, (i) => RULOC[i % 6]);
  malla(new THREE.CylinderGeometry(0.375, 0.375, 0.34, 40, 1, true).rotateX(PI / 2), lam('tubo21', () => ({ color: '#ffffff', side: THREE.DoubleSide })), N, (i) => { const p = sitio(i); return [p[0], p[1], p[2] - 0.17]; }, (i) => RULOC[i % 6]);
  const pua = 14; malla(new THREE.SphereGeometry(0.030, 10, 8), lam('pua21', blanco), N * pua, (i) => { const p = sitio(Math.floor(i / pua)), a = ((i % pua) / pua) * 2 * PI; return [p[0] + 0.442 * Math.cos(a), p[1] + 0.442 * Math.sin(a), p[2]]; }, (i) => RULOC[Math.floor(i / pua) % 6]);
  const FONDO = ctex('cuarto21', 256, 256, (g) => { const c = g.createRadialGradient(128, 96, 10, 128, 128, 150); c.addColorStop(0, '#fff0b8'); c.addColorStop(0.55, '#ffb45a'); c.addColorStop(1, '#a8482a'); g.fillStyle = c; g.fillRect(0, 0, 256, 256); g.fillStyle = 'rgba(120,40,40,0.35)'; for (let i = 0; i < 8; i++) g.fillRect(i * 32 + 12, 0, 8, 256); });
  const fo = new THREE.InstancedMesh(new THREE.CircleGeometry(0.372, 36), new THREE.MeshBasicMaterial({ map: FONDO, color: '#f4ece4' }), N); for (let i = 0; i < N; i++) { const p = sitio(i); fo.setMatrixAt(i, q.makeTranslation(p[0], p[1], p[2] - 0.20)); } R.add(fo);
  malla(new THREE.BoxGeometry(0.66, 0.035, 0.30), lam('repisa21', () => ({ color: '#8a4a2a' })), N, (i) => { const p = sitio(i); return [p[0], p[1] - 0.265, p[2] - 0.10]; });
  for (let i = 0; i < N; i++) { const p = sitio(i), P21 = ctex('placa21' + i, 96, 64, (g) => { g.fillStyle = '#ffd98a'; g.beginPath(); g.roundRect(3, 3, 90, 58, 16); g.fill(); g.lineWidth = 5; g.strokeStyle = INK; g.stroke(); g.fillStyle = INK; g.font = '44px Cabina'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(i + 1), 48, 35); }); lienzo(R, P21, 0.165, 0.11, p[0], p[1] - 0.435, p[2] + 0.075, 0, { transparent: true }); }
  coro(M, R, N, (i, f) => { const p = sitio(i), u = Math.floor((f + 13 * i) / 26) % 6; return { p: [p[0], p[1] - 0.245, p[2] - 0.05], k: 0.40, dir: hh(i, 5) < 0.5 ? 1 : -1, hace: (['mira', 'feliz', 'canta', 'mira', 'duerme', 'risa'] as const)[(u + i) % 6] }; });
  letrero(R, 'THE CURLER INN', 0, y0 + FIL * paso - 0.02, zP + 0.20, 4.4, 0.72, { fondo: '#2a1440', tinta: '#ffe07a', borde: '#ff9f43', luz: true });
  halo(R, 0, y0 + FIL * paso, zP + 0.6, '#ffd070', 6, 0.30);
  // la suite, con su cordón de terciopelo
  ponerEscultura(R, 'rulog', ...SUITE21, 1, 0, { luz: 0.64, propia: 0.07, brillo: '#ffe0f0', pulido: 30 });
  const ORO = lam('poste21', () => ({ color: '#ffc94a' })), TER = lam('cordon21', () => ({ color: '#d2204a' }));
  for (const s of [-1, 1]) for (const z of [0.55, 1.75]) { cil(R, 0.11, 0.13, 0.05, ORO, s * 1.34, 0.025, z, 22); cil(R, 0.026, 0.026, 0.86, ORO, s * 1.34, 0.46, z, 14); const b = mesh(new THREE.SphereGeometry(0.055, 16, 12), ORO); b.position.set(s * 1.34, 0.92, z); R.add(b); }
  for (const s of [-1, 1]) for (let i = 0; i < 12; i++) { const p = (u: number): P3 => [s * 1.34, 0.84 - 0.22 * (1 - (2 * u - 1) ** 2), 0.55 + 1.2 * u]; barra(R, p(i / 12), p((i + 1) / 12), 0.026, TER, false, 10); }
  polvillo(M, 30, [0, 1.2, 1.4], [3, 1.8, 1.8], '#ffd8f0', 0.30);
  M.base = { mundo: 0.74, figuras: 0.98 };
  M.focos = [{ p: [0, 1.6, 2.0], r: 3.4, color: '#ffe0c0', k: 0.70 }, { p: [0, 4.2, zP + 1.6], r: 5.6, color: '#ffb0d8', k: 0.55 }];
}

// ================================================================================================ la peluquería de la abuela
const BALDOSA21 = () => ctex('baldosa21', 256, 256, (g) => { for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { g.fillStyle = (i + j) % 2 ? '#ffd9e6' : '#e2658e'; g.fillRect(i * 128, j * 128, 128, 128); g.strokeStyle = 'rgba(90,20,60,0.45)'; g.lineWidth = 4; g.strokeRect(i * 128, j * 128, 128, 128); } });
/** cartel de peinado: una cabeza con su permanente */
const PEINADO21 = (n: number) => ctex('peinado21' + n, 300, 400, (g) => {
  g.fillStyle = ['#8fe0d0', '#ffd98a', '#c0b0ff'][n]; g.fillRect(0, 0, 300, 400);
  const ci = (x: number, y: number, r: number, c: string) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = c; g.fill(); g.lineWidth = 7; g.strokeStyle = INK; g.stroke(); };
  const p = ['#ff8a5a', '#8a5ad0', '#5a3a2a'][n];
  if (n === 0) for (let i = 0; i < 11; i++) { const a = PI + (i / 10) * PI; ci(150 + 92 * Math.cos(a), 190 + 98 * Math.sin(a), 40, p); }
  if (n === 1) for (const [y, r] of [[60, 44], [108, 62], [160, 78]]) ci(150, y, r, p);
  if (n === 2) { for (const s of [-1, 1]) for (let i = 0; i < 5; i++) ci(150 + s * (92 - 4 * i), 150 + 44 * i, 32, p); ci(150, 122, 84, p); }
  ci(150, 220, 78, '#fff6ee'); g.fillStyle = INK; for (const x of [124, 176]) { g.beginPath(); g.ellipse(x, 214, 7, 10, 0, 0, 7); g.fill(); } g.lineWidth = 7; g.beginPath(); g.arc(150, 236, 24, 0.3, PI - 0.3); g.stroke();
  g.fillStyle = '#e02a5a'; g.fillRect(0, 336, 300, 64); g.fillStyle = '#ffffff'; g.font = '40px Cabina'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(['THE CLOUD', 'THE CAKE', 'THE PILLOW'][n], 150, 370);
});
export function pelu21(M: Mundo) {
  const R = M.root, X = 3.1, Z = -2.5, H = 3.0, [bx, , bz] = BUTACA21;
  suelo(R, 'baldosaM21', BALDOSA21(), -X, X, Z, 5.5, 0.92);
  pared(R, 'empapelado', [-X, Z], [X, Z], H, { luz: 0.56, tinte: '#a8f0e0' });
  for (const s of [-1, 1]) pared(R, 'empapelado', s < 0 ? [-X, 5.5] : [X, Z], s < 0 ? [-X, Z] : [X, 5.5], H, { luz: 0.52, tinte: '#90dcd0' });
  // friso de madera rosa con su moldura, y techo
  for (const [w, d, x, z] of [[2 * X, 0.07, 0, Z + 0.04], [0.07, 8, -X + 0.04, 1.5], [0.07, 8, X - 0.04, 1.5]] as const) { caja(R, w, 0.86, d, lam('friso21', () => ({ color: '#f07aa8' })), x, 0, z); caja(R, w, 0.07, d + 0.06, lam('molduraF21', () => ({ color: '#fff2f6' })), x, 0.86, z); caja(R, w, 0.12, d + 0.05, lam('molduraF21', () => ({})), x, 0, z); }
  for (let i = 0; i < 16; i++) caja(R, 0.03, 0.66, 0.02, lam('tablilla21', () => ({ color: '#d85a8c' })), -X + 0.2 + i * 0.39, 0.15, Z + 0.09);
  caja(R, 2 * X, 0.12, 8, lam('techoP21', () => ({ color: '#fff0e6' })), 0, H, 1.5).layers.set(NOINK);
  for (const x of [-1.2, 1.4]) { cil(R, 0.012, 0.012, 0.5, lam('cableP21', () => ({ color: '#6a4a5a' })), x, H - 0.25, -0.6, 8); const p = mesh(new THREE.ConeGeometry(0.30, 0.24, 30, 1, true), lam('pantallaP21', () => ({ color: '#ff9f43', side: THREE.DoubleSide }))); p.position.set(x, H - 0.56, -0.6); R.add(p); const b = mesh(new THREE.SphereGeometry(0.10, 18, 12), glow('#fff2c8'), false); b.position.set(x, H - 0.66, -0.6); R.add(b); halo(R, x, H - 0.70, -0.5, '#ffd890', 2.6, 0.42); }
  // tocador, carteles de peinados y dos butacas con su secador
  ponerEscultura(R, 'tocadorg', -1.42, 0, -1.95, 1.0, 0.22, { ...RICO, luz: 0.64 });
  halo(R, -1.5, 1.4, -1.7, '#ffe8b0', 2.2, 0.34);
  for (const [i, x] of [[0, -0.05], [1, 0.95], [2, 1.95]] as const) { caja(R, 0.60, 0.78, 0.04, lam('marcoP21', () => ({ color: '#ffd070' })), x, 1.62, Z + 0.05); lienzo(R, PEINADO21(i), 0.52, 0.695, x, 2.01, Z + 0.082); }
  const secador = (x: number, z: number, yaw: number, casco: (f: number) => number) => {
    const G = new THREE.Group(); G.position.set(x, 0, z); G.rotation.y = yaw; R.add(G);
    ponerEscultura(G, 'secadorg', 0, 0, 0, 1, 0, { luz: 0.62, propia: 0.05, brillo: '#ffd8e8', pulido: 34 });
    // el brazo se alarga hasta encima de la cabeza: el casco gira en su punta y se echa hacia atrás
    barra(G, [0, 1.98, -0.10], [0, 1.98, 0.27], 0.030, lam('brazoP21', () => ({ color: '#c8d0dc' })), true, 14);
    const P = new THREE.Group(); P.position.set(0, 1.96, 0.27); G.add(P);
    ponerEscultura(P, 'cascog', 0, -0.47, 0, 1, 0, { luz: 0.62, propia: 0.05, brillo: '#ffffff', pulido: 44 });
    M.anim.push((t) => { P.rotation.x = 1.25 * casco(t * 30); });
  };
  secador(bx, bz, 0, (f) => { const t = (f - GOLPE.casco) / 8; return t <= 0 ? 0 : 1 - Math.exp(-3.4 * t) * Math.cos(t * 5.2); });
  secador(2.05, -1.35, -0.42, () => 0);
  ponerEscultura(R, 'macetac', -2.62, 0, -1.7, 0.8, 0.5, { ...RICO, tinte: '#e8fff0' });
  polvillo(M, 22, [0, 1.6, 0.4], [3, 1.4, 1.8], '#ffe8f0', 0.24);
  M.base = { mundo: 0.86, figuras: 0.98 };
  M.focos = [{ p: [bx, 1.9, 1.2], r: 3.6, color: '#fff0d8', k: 0.48 }, { p: [-1.4, 1.5, -0.8], r: 2.4, color: '#ffe0a8', k: 0.50 }];
}
