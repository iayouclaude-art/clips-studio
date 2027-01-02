// Los lugares del vídeo 21 (31-12-2026), los 35 pájaros en un traje: la cabina del avión, el callejón del trato, el cielo de Nueva York, el
// hotel de rulos, la peluquería de la abuela, el Gran Premio de canto en el parque, la terminal, la aduana, la balanza del dinero y la celda
// del calendario. Los muebles son esculturas (herramientas/figuras_rulos.py y figuras_rulos2.py); los pájaros sueltos son personajes y los que
// van de treinta en treinta, el coro (coro.ts). Lo que se mueve va con los cuadros de src/videos/rulos/tiempos.ts.
import * as THREE from 'three';
import { NOINK } from '../skill/ink';
import { ctex } from '../skill/paint';
import { INK } from '../skill/toon';
import { coro, type Pinzoncito } from '../coro';
import { BALANZA21, BUTACA21, CAL21, CUENTA21, E, G as GOLPE, JAULAS21, JEFE21, MANIQUI21, MANOS21, NIDO21, PANO21, PLAZA21, SUITE21, TOBILLOS21, TRIBUNA21, abierta21, balanza21, brinco, dia21 } from '../../videos/rulos/tiempos';
import { lamina, ponerEscultura, type OpcEscultura } from '../esculturas';
import type { Mundo } from './base';
import { caja, glow, halo, hh, lam, mesh } from './kit';
import { barra, cil, letrero, uno } from './londres';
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
  // recortado: sin repetir la textura, que por el canto de arriba se colaba la fila de abajo (una raya a trozos en mitad del cielo)
  if (o.alphaTest || o.transparent) { T.wrapS = T.wrapT = THREE.ClampToEdgeWrapping; T.needsUpdate = true; }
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
/** el letrerito encendido de encima de cada fila: cinturón abrochado y prohibido cantar */
const AVISO21 = () => ctex('aviso21', 512, 128, (g) => {
  g.fillStyle = '#151c3a'; g.fillRect(0, 0, 512, 128); g.lineWidth = 8; g.strokeStyle = '#8fa2cc'; g.strokeRect(4, 4, 504, 120);
  g.lineCap = 'round'; g.lineJoin = 'round';
  // el cinturón: dos cintas y la hebilla
  g.strokeStyle = '#ffd25a'; g.lineWidth = 15; g.beginPath(); g.moveTo(58, 88); g.lineTo(112, 62); g.moveTo(206, 88); g.lineTo(152, 62); g.stroke();
  g.fillStyle = '#ffd25a'; g.fillRect(106, 42, 52, 42); g.fillStyle = '#151c3a'; g.fillRect(119, 54, 26, 18);
  // la nota musical, tachada
  g.fillStyle = g.strokeStyle = '#ffffff'; g.beginPath(); g.ellipse(352, 86, 15, 11, -0.3, 0, 7); g.ellipse(402, 78, 15, 11, -0.3, 0, 7); g.fill();
  g.lineWidth = 8; g.beginPath(); g.moveTo(364, 84); g.lineTo(364, 38); g.lineTo(414, 30); g.lineTo(414, 76); g.stroke(); g.lineWidth = 13; g.beginPath(); g.moveTo(364, 42); g.lineTo(414, 34); g.stroke();
  g.strokeStyle = '#ff4a4a'; g.lineWidth = 11; g.beginPath(); g.arc(384, 64, 50, 0, 7); g.moveTo(349, 29); g.lineTo(419, 99); g.stroke();
});
/** el techo de la cabina: cuadernas, rejillas del aire, luces de lectura y el letrerito, fila a fila */
function techoCabina(R: THREE.Object3D, XI: number, XD: number, tarde: boolean) {
  const PL = lam('psu21', () => ({ color: tarde ? '#e8cfd6' : '#d5deef' })), RJ = lam('rejilla21', () => ({ color: '#7f8cb0' })), CU = lam('cuaderna21', () => ({ color: tarde ? '#d9b9c6' : '#c2cee4' })), LZ = glow(tarde ? '#ffd9a0' : '#fff4d0');
  for (let i = 0; i < 9; i++) { const c = caja(R, XD - XI - 0.5, 0.045, 0.11, CU, (XI + XD) / 2, 2.335, 0.30 - 1.04 * i); c.layers.set(NOINK); }
  for (let i = 0; i < 8; i++) for (const x of [0, 2.24]) {
    const z = PLAZA21[2] - 0.42 - 1.04 * i;
    caja(R, 1.34, 0.085, 0.40, PL, x, 2.215, z);
    for (const k of [-1, 1]) {
      cil(R, 0.050, 0.060, 0.030, RJ, x + k * 0.52, 2.200, z + 0.02, 20); cil(R, 0.022, 0.022, 0.034, PL, x + k * 0.52, 2.196, z + 0.02, 14); // la rejilla del aire, redonda
      const l = mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.014, 22), LZ, false); l.position.set(x + k * 0.36, 2.207, z + 0.02); l.layers.set(NOINK); R.add(l); // la luz de lectura
    }
    lienzo(R, AVISO21(), 0.56, 0.14, x, 2.205, z + 0.215);
  }
}
/** v = 0 el gancho, de día; 1 el final, al atardecer */
/** nota musical de bulto, de unos 26 cm: 0 corchea, 1 dos corcheas unidas */
const nota21 = (R: THREE.Object3D, tipo: number, color: string) => {
  const g = new THREE.Group(), m = glow(color), pon = (geo: THREE.BufferGeometry, x: number, y: number, giro = 0) => { const h = mesh(geo, m, false); h.position.set(x, y, 0); h.rotation.z = giro; g.add(h); return h; };
  for (const x of tipo ? [-0.085, 0.085] : [0]) { pon(new THREE.SphereGeometry(0.060, 20, 14), x, 0, 0.35).scale.set(1.18, 0.84, 0.7); pon(new THREE.CylinderGeometry(0.014, 0.014, 0.21, 10), x + 0.054, 0.105); }
  if (tipo) pon(new THREE.BoxGeometry(0.198, 0.050, 0.030), 0.054, 0.200); else pon(new THREE.BoxGeometry(0.105, 0.040, 0.030), 0.098, 0.178, -0.62);
  g.visible = false; R.add(g); return g;
};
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
  techoCabina(R, XI, XD, tarde);
  // las filas: un bloque a cada lado del pasillo
  for (let i = 0; i < 8; i++) for (const x of [0, 2.24]) { const a = ponerEscultura(R, 'asientov', x, 0, PLAZA21[2] - 0.60 - 1.04 * i, 1, 0, { luz: 0.58, propia: 0.03, brillo: '#d8e4ff', pulido: 20, tinte: tarde ? '#ffd8d0' : '#ffffff' }); a.scale.set(1.3, 1.08, 1.05); }
  // balizas del pasillo
  for (const x of [0.86, 1.38]) for (let i = 0; i < 26; i++) { const b = mesh(new THREE.BoxGeometry(0.030, 0.012, 0.16), glow('#ffd27a'), false); b.position.set(x, 0.008, 2.6 - 0.46 * i); R.add(b); }
  polvillo(M, 24, [0.2, 1.4, 0.2], [2.4, 1.2, 1.6], tarde ? '#ffd0a0' : '#ffffff', 0.22);
  if (tarde) {
    // la música: notas de bulto que salen de los cascos y suben por detrás de las cabezas; y al final, del pico del que se ha colado
    const C = ['#ffd24a', '#ff6fa8', '#4fd8ea', '#a6e84a'];
    const N = [...Array.from({ length: 9 }, (_, i) => ({ b: E.s16 + 6 + 7 * i, vida: 40, s: i % 2 ? 1 : -1, pico: false })), ...Array.from({ length: 4 }, (_, i) => ({ b: GOLPE.pia + 5 + 11 * i, vida: 38, s: 1, pico: true }))]
      .map((n, i) => ({ ...n, g: nota21(R, i % 3 === 1 ? 1 : 0, C[i % 4]) }));
    M.anim.push((t) => N.forEach(({ b, vida, s, pico, g }, i) => {
      const u = (t * 30 - b) / vida; g.visible = u > 0 && u < 1; if (!g.visible) return;
      const k = Math.min(1, u * 6, (1 - u) * 5), y = pico ? 1.80 + 0.34 * u : 1.20 + 0.78 * u;
      g.scale.setScalar(0.06 + 0.94 * k * (2 - k));
      if (pico) g.position.set(PLAZA21[0] + 0.24 + 0.86 * u, y + 0.05 * Math.sin(9 * u + i), PLAZA21[2] - 0.10);
      else g.position.set(PLAZA21[0] - 0.05 + s * (0.33 + 0.05 * Math.sin(8 * u + i)) + (s < 0 ? 0.24 * u : 0), y, PLAZA21[2] - 0.34); // las de la ventanilla, hacia dentro: los maleteros cuelgan
      g.rotation.set(0, 0.45 * Math.sin(5 * u + i), 0.22 * Math.sin(7 * u + 2 * i));
    }));
  }
  M.base = tarde ? { mundo: 0.78, figuras: 0.97 } : { mundo: 0.92, figuras: 1.0 };
  M.focos = tarde
    ? [{ p: [-0.9, 1.5, 0.2], r: 3.0, color: '#ffb070', k: 0.55 }, { p: [0.5, 2.2, 0.4], r: 3.6, color: '#ffd8a8', k: 0.40 }]
    : [{ p: [0.1, 2.3, 0.6], r: 4.0, color: '#fff2d8', k: 0.42 }, { p: [-1.0, 1.4, -0.8], r: 2.4, color: '#bfe4ff', k: 0.45 }];
}

// ================================================================================================ el callejón del trato
/** el fondo del callejón: la calle con sus rótulos encendidos y la luna */
const NOCHE21 = () => ctex('noche21', 32, 1024, (g) => { const c = g.createLinearGradient(0, 0, 0, 1024); c.addColorStop(0, '#2a1a5e'); c.addColorStop(0.42, '#7a3a96'); c.addColorStop(0.70, '#f0784a'); c.addColorStop(1, '#ffc060'); g.fillStyle = c; g.fillRect(0, 0, 32, 1024); });
/** el fondo de la calle, sin cielo: luna, estrellas y edificios (el cielo va detrás, mucho más ancho, para que no se le vea el canto) */
const CALLE21 = () => ctex('calle21', 512, 1024, (g) => {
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
  lienzo(R, NOCHE21(), 60, 14.8, 0, 5.4, -17.9);
  lienzo(R, ctex('altoN21', 8, 8, (g) => { g.fillStyle = '#2a1a5e'; g.fillRect(0, 0, 8, 8); }), 60, 20, 0, 22.7, -17.95);
  lienzo(R, CALLE21(), 7.4, 14.8, 0.1, 5.4, -17.5, 0, { transparent: true });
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
  const CHARCO = ctex('charco21', 256, 256, (g) => { const c = g.createRadialGradient(128, 128, 6, 128, 128, 126); c.addColorStop(0, 'rgba(255,216,144,0.55)'); c.addColorStop(0.45, 'rgba(255,206,130,0.34)'); c.addColorStop(0.78, 'rgba(255,190,110,0.12)'); c.addColorStop(1, 'rgba(255,180,100,0)'); g.fillStyle = c; g.fillRect(0, 0, 256, 256); });
  const ch = mesh(new THREE.PlaneGeometry(2.7, 2.7).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ map: CHARCO, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }), false); ch.position.set(x, 0.022, z + 0.1); ch.layers.set(NOINK); R.add(ch);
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
  // el resplandor del sol, paralelo al cielo (un halo que mira a la cámara se metía por detrás y quedaba cortado en diagonal)
  const BRILLO = lienzo(R, ctex('brillo21', 256, 256, (g) => { const c = g.createRadialGradient(128, 128, 4, 128, 128, 127); c.addColorStop(0, 'rgba(255,236,160,0.75)'); c.addColorStop(0.4, 'rgba(255,214,130,0.34)'); c.addColorStop(1, 'rgba(255,190,110,0)'); g.fillStyle = c; g.fillRect(0, 0, 256, 256); }), 34, 34, 6, 2.4, -45.4, 0, { transparent: true, depthWrite: false });
  const sol = lienzo(R, ctex('sol21', 256, 256, (g) => { g.fillStyle = '#fff0b0'; g.beginPath(); g.arc(128, 128, 120, 0, 7); g.fill(); }), 6.5, 6.5, 6, 2.4, -43.5, 0, { transparent: true, alphaTest: 0.5, depthWrite: false });
  const CI = lienzo(R, CIUDAD21(), 46, 17.2, 0, -1.0, -30, 0, { transparent: true, alphaTest: 0.4 }), ES = lienzo(R, ESTATUA21(), 3.4, 8.5, 3.7, -2.0, -22, 0, { transparent: true, alphaTest: 0.4 });
  // el agua del puerto con sus brillos
  const agua = lienzo(R, ctex('agua21', 512, 512, (g) => { const c = g.createLinearGradient(0, 0, 0, 512); c.addColorStop(0, '#ffb070'); c.addColorStop(0.35, '#d06a9a'); c.addColorStop(1, '#5a3aa0'); g.fillStyle = c; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 90; i++) { const y = 512 * hh(i, 1) ** 1.3; g.fillStyle = `rgba(255,236,190,${0.25 + 0.4 * hh(i, 2)})`; g.fillRect(512 * hh(i, 3), y, 18 + 60 * hh(i, 4), 3 + (y / 512) * 5); } }), 60, 16, 0, -11.6, -21);
  // el avión: treinta y cinco pasajeros con pico, uno en cada ventanilla y los demás encima, agarrados
  const A = new THREE.Group(); R.add(A);
  ponerEscultura(A, 'avionr', 0, 0, 0, 1, 0, { luz: 0.62, propia: 0.06, brillo: '#ffe0c0', pulido: 40 });
  // doce en su balconcito, uno por ventanilla, catorce en fila por el techo y nueve sobre el ala: los treinta y cinco. El rulo se apoya
  // 0,577·k por debajo de su centro (coro.ts): con eso se posan en el lomo, en el ala y en la repisa sin atravesarlos
  const PIE = 0.577, LOMO: [number, number][] = [[-1.66, 1.54], [-1.17, 1.553], [-0.925, 1.574], [-0.68, 1.60], [-0.4, 1.61], [1.2, 1.61], [1.53, 1.59]];
  const lomo = (x: number) => { let i = 0; while (i < LOMO.length - 2 && x > LOMO[i + 1][0]) i++; const [a, b] = [LOMO[i], LOMO[i + 1]]; return a[1] + (b[1] - a[1]) * Math.max(0, Math.min(1, (x - a[0]) / (b[0] - a[0]))); };
  for (let i = 0; i < 12; i++) { caja(A, 0.19, 0.022, 0.15, lam('repisa21', () => ({ color: '#ffc94a' })), -1.43 + 0.26 * i, 0.935, 0.60); caja(A, 0.20, 0.034, 0.016, lam('cantoR21', () => ({ color: '#ff8a3a' })), -1.43 + 0.26 * i, 0.929, 0.68); }
  coro(M, A, 35, (i, f) => {
    const u = Math.floor((f + 11 * i) / 22) % 5, hace = (['canta', 'mira', 'feliz', 'canta', 'mira'] as const)[(u + i) % 5];
    if (i < 12) return { p: [-1.43 + 0.26 * i, 0.957 + PIE * 0.20, 0.625], k: 0.20, dir: 1, hace };
    const bote = 0.018 * Math.abs(Math.sin(f * 0.21 + i * 1.3));
    if (i < 26) { const x = -1.66 + 0.245 * (i - 12); return { p: [x, lomo(x) - 0.012 + PIE * 0.25 + bote, 0.06], k: 0.25, dir: 1, hace }; }
    const w = (i - 25.4) / 9.4, x0 = 0.62 - 1.30 * w, cu = 0.62 - 0.36 * w;
    return { p: [x0 - cu * 0.5, 0.945 + 0.162 * w + PIE * 0.25 + bote, 0.52 + 1.95 * w], k: 0.25, dir: 1, hace };
  }, { tinte: '#ffe6d6' });
  const EST = ctex('estela21', 512, 64, (g) => { const c = g.createLinearGradient(0, 0, 512, 0); c.addColorStop(0, 'rgba(255,240,225,0)'); c.addColorStop(1, 'rgba(255,246,236,0.85)'); g.fillStyle = c; g.beginPath(); g.moveTo(0, 32); g.lineTo(512, 6); g.lineTo(512, 58); g.closePath(); g.fill(); });
  for (const y of [0.62, 0.86]) lienzo(A, EST, 5.4, 0.30, -5.2, y, 0.3, 0, { transparent: true, depthWrite: false });
  const cerca = Array.from({ length: 12 }, (_, i) => { const d = i < 6, w = d ? 3.2 + 2.2 * hh(i, 41) : 2.4 + 1.6 * hh(i, 41), m = new THREE.Mesh(new THREE.PlaneGeometry(w * 1.88, w), matNube('tarde')); m.layers.set(NOINK); m.renderOrder = d ? 0 : 3; R.add(m); return { m, z: d ? -7 - 1.4 * (i % 6) : 1.6 + 0.3 * (i % 6), y: d ? -2.6 + 5.2 * hh(i, 42) : -2.5 - 0.9 * hh(i, 42), v: d ? 1.6 : 4.2, x: i * (d ? 4.4 : 3.6) }; });
  M.anim.push((t) => {
    const f = t * 30, u = (f - E.s03b) / Math.max(1, E.s04 - E.s03b);
    A.position.set(-0.55 + 0.9 * u, 0.06 * Math.sin(f * 0.17), 0); A.rotation.z = 0.05 + 0.025 * Math.sin(f * 0.13);
    CI.position.x = 1.6 - 1.5 * u; ES.position.x = 4.6 - 2.2 * u; sol.position.x = BRILLO.position.x = 6 - 0.4 * u; agua.position.x = -1.2 * u;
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

// ================================================================================================ el parque: el Gran Premio de canto
/** hojas que caen dando vueltas */
function caenHojas(M: Mundo, R: THREE.Object3D, n: number, c: P3, t: P3) {
  const F = new THREE.Shape(); F.moveTo(0, -0.5); F.bezierCurveTo(0.42, -0.25, 0.40, 0.25, 0, 0.5); F.bezierCurveTo(-0.40, 0.25, -0.42, -0.25, 0, -0.5);
  const m = new THREE.InstancedMesh(new THREE.ShapeGeometry(F, 6), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, color: '#ffffff' }), n), q = new THREE.Matrix4(), e = new THREE.Euler(), Q = new THREE.Quaternion(), p = new THREE.Vector3(), s = new THREE.Vector3(), k = new THREE.Color();
  for (let i = 0; i < n; i++) m.setColorAt(i, k.set(['#f28a1e', '#d8402a', '#ffc83c', '#c9601e'][i % 4]));
  m.frustumCulled = false; m.layers.set(NOINK); R.add(m);
  M.anim.push((T) => { for (let i = 0; i < n; i++) { const v = 0.35 + 0.35 * hh(i, 81), u = ((T * v) / t[1] + hh(i, 82)) % 1; p.set(c[0] + (hh(i, 83) - 0.5) * t[0] + 0.32 * Math.sin(T * 1.9 + i * 1.7), c[1] + t[1] * (0.5 - u), c[2] + (hh(i, 84) - 0.5) * t[2]); e.set(T * (1.1 + hh(i, 85)) + i, 0.8 * Math.sin(T * 1.3 + i), T * 0.9 + i * 2); s.setScalar(0.07 + 0.05 * hh(i, 86)); m.setMatrixAt(i, q.compose(p, Q.setFromEuler(e), s)); } m.instanceMatrix.needsUpdate = true; });
}
/** los números del contador */
const NUMERO21 = (n: number, c = '#9dff7a') => ctex(`numero21${n}${c}`, 360, 185, (g) => { g.fillStyle = '#16121e'; g.fillRect(0, 0, 360, 185); g.fillStyle = c; g.font = '170px Cabina'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(n), 180, 100); });
/** v = 0 la parrilla de salida bajo el arco; 1 las dos jaulas con su contador y los jueces encima; 2 el campeón en su nido */
export function parque21(M: Mundo, v: number) {
  const R = M.root;
  // cielo de otoño, la ciudad detrás de los árboles y el césped
  const CI = lienzo(R, CIUDAD21(), 74, 27.8, 0, 9.5, -62, 0, { transparent: true, alphaTest: 0.4, color: '#e8d8f4' }); CI.renderOrder = -1;
  for (let i = 0; i < 7; i++) { const w = 7 + 5 * hh(i, 91), m = new THREE.Mesh(new THREE.PlaneGeometry(w * 1.88, w), matNube('dia')); m.position.set(-38 + 12.5 * i, 22 + 9 * hh(i, 92), -58); m.layers.set(NOINK); R.add(m); M.anim.push((t) => { m.position.x = -38 + 12.5 * i + 0.5 * t; }); }
  piso(R, 'cespedr', -44, 44, -50, 14, { luz: 0.52, tinte: '#ffd27a' });
  for (const [x, z, k, y] of [[-5.4, -6.2, 1.15, 0.3], [5.6, -7.0, 1.25, 2.1], [-9.6, -10.5, 1.35, 1.1], [9.8, -11.5, 1.4, 3.2], [-3.4, -14.5, 1.3, 4.0], [3.6, -15.5, 1.35, 5.1], [-14.5, -15.0, 1.5, 0.9], [14.8, -15.5, 1.5, 2.7], [0.4, -20.0, 1.5, 1.6], [-7.8, -21.0, 1.6, 2.4], [8.0, -21.0, 1.6, 0.2]] as const) ponerEscultura(R, 'arbolo', x, 0, z, k, y, { luz: 0.58, propia: 0.05, brillo: '#ffe0a0', pulido: 12, tinte: k > 1.45 ? '#ffd8b0' : '#ffffff' });
  for (const [x, z, k, y] of [[-3.2, -1.6, 1.0, 0.4], [3.3, -2.0, 1.1, 1.9], [-3.6, 2.4, 0.9, 2.6], [3.7, 1.9, 0.9, 0.7], [-5.8, -4.4, 1.3, 1.0], [5.9, -4.9, 1.3, 2.2]] as const) ponerEscultura(R, 'hojasr', x, 0.0, z, k, y, { luz: 0.56, brillo: '#ffe0a0', pulido: 12 });
  if (v === 0) {
    // la pista, con sus calles, la raya de salida a cuadros y el arco
    const PISTA = ctex('pista21', 512, 512, (g) => { g.fillStyle = '#e0683c'; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 1400; i++) { g.fillStyle = `rgba(${hh(i, 1) < 0.5 ? '90,20,20' : '255,190,140'},0.16)`; g.fillRect(512 * hh(i, 2), 512 * hh(i, 3), 4, 3); } });
    const pi = mesh(new THREE.PlaneGeometry(3.3, 26).rotateX(-PI / 2), lam('pistaM21', () => ({ map: repite(PISTA, 3, 24) })), false); pi.position.set(0, 0.012, -4.6); R.add(pi);
    for (let i = -3; i <= 3; i++) { const l = mesh(new THREE.PlaneGeometry(Math.abs(i) === 3 ? 0.075 : 0.035, 26).rotateX(-PI / 2), lam('raya21', () => ({ color: '#fff6ea' })), false); l.position.set(i * 0.46 + (i < 0 ? -0.23 : i > 0 ? 0.23 : 0) * 1, 0.02, -4.6); if (i === 0) l.visible = false; R.add(l); }
    for (const x of [-0.23, 0.23]) { const l = mesh(new THREE.PlaneGeometry(0.035, 26).rotateX(-PI / 2), lam('raya21', () => ({})), false); l.position.set(x, 0.02, -4.6); R.add(l); }
    for (let i = 0; i < 28; i++) for (let j = 0; j < 2; j++) if ((i + j) % 2 === 0) { const l = mesh(new THREE.PlaneGeometry(0.115, 0.115).rotateX(-PI / 2), lam('damero21', () => ({ color: '#1c1628' })), false); l.position.set(-1.552 + 0.115 * i, 0.028, 0.30 + 0.115 * j); R.add(l); }
    const bl = mesh(new THREE.PlaneGeometry(3.24, 0.24).rotateX(-PI / 2), lam('raya21', () => ({})), false); bl.position.set(0, 0.024, 0.357); R.add(bl);
    ponerEscultura(R, 'arcogp', 0, 0, -1.55, 1, 0, { luz: 0.62, propia: 0.06, brillo: '#ffe8d0', pulido: 34 });
    // las cinco luces: apagadas son cristal oscuro; se encienden en rojo una a una y se ponen verdes de golpe («¡ya!»)
    const LU = [0, 1, 2, 3, 4].map((k) => {
      const x = (k - 2) * 0.3, z = -1.55 + 0.18;
      const ap = mesh(new THREE.SphereGeometry(0.101, 22, 14).scale(1, 1, 0.5), lam('lenteOff21', () => ({ color: '#4e1420' })), false); ap.position.set(x, 2.40, z); ap.layers.set(NOINK); R.add(ap);
      const m = mesh(new THREE.SphereGeometry(0.104, 22, 14).scale(1, 1, 0.52), new THREE.MeshBasicMaterial({ color: '#ff2418' }), false); m.position.set(x, 2.40, z); m.layers.set(NOINK); R.add(m);
      const n = mesh(new THREE.SphereGeometry(0.044, 16, 12).scale(1, 1, 0.5), new THREE.MeshBasicMaterial({ color: '#ffe2cc' }), false); n.position.set(x - 0.018, 2.418, z + 0.045); n.layers.set(NOINK); R.add(n);
      const h = halo(R, x, 2.40, z + 0.12, '#ff3a2c', 0.80, 0.34), v = halo(R, x, 2.40, z + 0.12, '#46ff86', 0.80, 0.34);
      return { m, n, h, v };
    });
    M.anim.push((t) => {
      const f = t * 30, ya = f >= GOLPE.sale;
      LU.forEach(({ m, n, h, v }, k) => {
        const on = f >= GOLPE.luces[k], e = 1 + 0.8 * Math.exp(-(f - (ya ? GOLPE.sale : GOLPE.luces[k])) * 0.4);
        m.visible = n.visible = on; h.visible = on && !ya; v.visible = ya; (m.material as THREE.MeshBasicMaterial).color.set(ya ? '#1fdc62' : '#ff2418'); (n.material as THREE.MeshBasicMaterial).color.set(ya ? '#e2ffe8' : '#ffe2cc');
        h.scale.setScalar(0.80 * e); v.scale.setScalar(0.80 * e);
      });
    });
    // vallas con banderines a los lados de la pista
    for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const z = 1.9 - 1.5 * i; caja(R, 0.06, 0.62, 1.42, lam('valla21' + (i % 2), () => ({ color: i % 2 ? '#fff2e0' : '#d8304a' })), s * 2.02, 0.05, z); caja(R, 0.12, 0.08, 1.46, lam('vallaT21', () => ({ color: '#ffd070' })), s * 2.02, 0.66, z); }
  }
  if (v === 1) {
    // la tribuna de los jueces, encima de las jaulas
    const { y, z } = TRIBUNA21;
    caja(R, 2.9, y, 1.5, lam('tarima21', () => ({ color: '#8a3aa0' })), 0, 0, z - 0.25); caja(R, 3.0, 0.10, 1.6, lam('tarimaT21', () => ({ color: '#ffc85a' })), 0, y - 0.10, z - 0.25);
    for (let i = 0; i < 9; i++) { const m = mesh(new THREE.SphereGeometry(0.17, 20, 12, 0, 2 * PI, PI / 2, PI / 2).scale(1, 1.1, 0.25), lam('guirnalda21' + (i % 2), () => ({ color: i % 2 ? '#ffd23f' : '#ff5a7a', side: THREE.DoubleSide }))); m.position.set(-1.36 + 0.34 * i, y - 0.12, z + 0.53); R.add(m); }
    ponerEscultura(R, 'mesaj', 0, y, z, 0.86, 0, { luz: 0.62, propia: 0.05, brillo: '#ffe0c0', pulido: 20 });
    JAULAS21.forEach(([x, , jz], i) => {
      ponerEscultura(R, 'jaulap', x, 0, jz, 1, 0.3 * i, { luz: 0.62, propia: 0.06, brillo: '#fff0c0', pulido: 44 });
      ponerEscultura(R, 'contadorg', x, 0, jz + 0.42, 1.02, 0, { luz: 0.62, propia: 0.05, brillo: '#ffffff', pulido: 50 });
      const pl = lienzo(R, NUMERO21(41), 0.35, 0.18, x, 0.383, jz + 0.42 + 0.112, 0, { color: '#f4f4f4' }), h = halo(R, x, 0.40, jz + 0.62, '#a0ff80', 0.8, 0);
      let antes = -1;
      M.anim.push((t) => { const f = t * 30, n = CUENTA21(f, i as 0 | 1), g = i === 0 && f >= GOLPE.gana; if (n !== antes) { (pl.material as THREE.MeshBasicMaterial).map = NUMERO21(n, g ? '#ffe04a' : '#9dff7a'); antes = n; } (h.material as THREE.SpriteMaterial).opacity = i === 0 && f >= E.s08b ? (g ? 0.75 : 0.25) : 0; h.scale.setScalar(g ? 1.3 + 0.15 * Math.sin(f * 0.8) : 0.8); });
    });
    // confeti cuando llega a cincuenta
    const n = 120, C = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.055, 0.034), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), n), q = new THREE.Matrix4(), e = new THREE.Euler(), Q = new THREE.Quaternion(), p = new THREE.Vector3(), s1 = new THREE.Vector3(1, 1, 1), k = new THREE.Color();
    for (let i = 0; i < n; i++) C.setColorAt(i, k.set(RULOC[i % 6]));
    C.frustumCulled = false; C.layers.set(NOINK); R.add(C);
    M.anim.push((t) => { const d = t * 30 - GOLPE.gana; C.visible = d >= 0; if (d < 0) return; for (let i = 0; i < n; i++) { const a = 2 * PI * hh(i, 95), r = (0.5 + hh(i, 96)) * 1.5 * (1 - Math.exp(-d * 0.13)); p.set(JAULAS21[0][0] + 0.75 * r * Math.cos(a), 1.35 + r * (0.55 + 0.5 * Math.sin(a)) - 0.0011 * d * d, 0.45 + 0.8 * hh(i, 97)); e.set(d * 0.21 + i, d * 0.17 + i * 2, i); C.setMatrixAt(i, q.compose(p, Q.setFromEuler(e), s1)); } C.instanceMatrix.needsUpdate = true; });
  }
  if (v === 2) {
    // el nido del campeón, con su alfombra y una lluvia de billetes
    const al = mesh(new THREE.CylinderGeometry(1.05, 1.10, 0.06, 48), lam('podio21', () => ({ color: '#b01f4a' }))); al.position.set(NIDO21[0], 0.03, NIDO21[2]); R.add(al);
    const aro = mesh(new THREE.TorusGeometry(1.05, 0.035, 10, 60).rotateX(PI / 2), lam('poste21', () => ({ color: '#ffc94a' }))); aro.position.set(NIDO21[0], 0.06, NIDO21[2]); R.add(aro);
    ponerEscultura(R, 'nidod', NIDO21[0], 0.05, NIDO21[2], 1, 0.2, { luz: 0.64, propia: 0.07, brillo: '#fff0c0', pulido: 40 });
    const BI = ctex('billete21', 200, 90, (g) => { g.fillStyle = '#7ad06a'; g.fillRect(0, 0, 200, 90); g.lineWidth = 8; g.strokeStyle = '#2f7a3a'; g.strokeRect(6, 6, 188, 78); g.fillStyle = '#d8f8c0'; g.beginPath(); g.ellipse(100, 45, 30, 30, 0, 0, 7); g.fill(); g.fillStyle = '#2f7a3a'; g.font = '46px Cabina'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('$', 100, 49); });
    const n = 46, C = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.20, 0.09), new THREE.MeshBasicMaterial({ map: BI, side: THREE.DoubleSide }), n), q = new THREE.Matrix4(), e = new THREE.Euler(), Q = new THREE.Quaternion(), p = new THREE.Vector3(), s1 = new THREE.Vector3(1, 1, 1);
    C.frustumCulled = false; C.layers.set(NOINK); R.add(C);
    M.anim.push((t) => { const d = t * 30 - GOLPE.diezmil + 6; C.visible = d >= 0; if (d < 0) return; for (let i = 0; i < n; i++) { const v0 = 0.030 + 0.016 * hh(i, 102), y = 3.9 + 1.6 * hh(i, 101) - v0 * d * 1.4, a = 2.39996 * i, r = 0.62 + 1.7 * hh(i, 103); p.set(r * Math.cos(a) + 0.14 * Math.sin(d * 0.11 + i), Math.max(0.09 + 0.004 * (i % 9), y), -0.35 + 0.8 * r * Math.sin(a)); if (y > 0.09) e.set(d * 0.14 + i, d * 0.09 + i, 0.4 * Math.sin(d * 0.1 + i)); else e.set(-PI / 2, 0, i); C.setMatrixAt(i, q.compose(p, Q.setFromEuler(e), s1)); } C.instanceMatrix.needsUpdate = true; });
    cono(R, [0, 5.2, 0.4], [0, 1.2, 0], 0.15, 1.0, '#fff0b0', 0.14);
  }
  caenHojas(M, R, 46, [0, 2.6, 0.2], [7, 5.2, 5]);
  polvillo(M, 26, [0, 1.6, 0.8], [5, 2.2, 2.6], '#fff0c0', 0.28);
  M.base = { mundo: 0.94, figuras: 1.0 };
  M.focos = [{ p: [0, 1.8, 1.8], r: 5.0, color: '#ffe8b8', k: 0.34 }];
}

// ================================================================================================ la terminal
const MARMOL21 = () => ctex('marmol21', 512, 512, (g) => {
  g.fillStyle = '#e8ecf4'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) if ((i + j) % 2) { g.fillStyle = '#d2dcec'; g.fillRect(i * 256, j * 256, 256, 256); }
  g.strokeStyle = 'rgba(120,140,180,0.30)'; for (let i = 0; i < 26; i++) { g.lineWidth = 2 + 4 * hh(i, 1); g.beginPath(); let x = 512 * hh(i, 2), y = 512 * hh(i, 3); g.moveTo(x, y); for (let k = 0; k < 4; k++) { x += 90 * (hh(i, k + 4) - 0.3); y += 80 * (hh(i, k + 9) - 0.4); g.lineTo(x, y); } g.stroke(); }
  g.strokeStyle = '#a8b4cc'; g.lineWidth = 5; for (const k of [0, 256, 512]) { g.beginPath(); g.moveTo(k, 0); g.lineTo(k, 512); g.moveTo(0, k); g.lineTo(512, k); g.stroke(); }
});
/** v = 0 el pasillo larguísimo; 1 el mostrador de Nueva York, para los primeros planos */
export function terminal21(M: Mundo, v: number) {
  const R = M.root, X = 8.6, H = 7.2, Z1 = -46;
  suelo(R, 'marmolM21', MARMOL21(), -X, X, Z1, 9, 2.0, '#f0f2ff');
  // la alfombra azul que lleva a las puertas, con sus flechas
  const AZ = ctex('camino21', 256, 512, (g) => { g.fillStyle = '#2f62d0'; g.fillRect(0, 0, 256, 512); g.fillStyle = '#ffd23f'; g.fillRect(8, 0, 12, 512); g.fillRect(236, 0, 12, 512); g.fillStyle = '#8fc0ff'; g.beginPath(); g.moveTo(128, 120); g.lineTo(188, 210); g.lineTo(150, 210); g.lineTo(150, 330); g.lineTo(106, 330); g.lineTo(106, 210); g.lineTo(68, 210); g.closePath(); g.fill(); });
  const ca = mesh(new THREE.PlaneGeometry(1.9, 9 - Z1).rotateX(-PI / 2), lam('caminoM21', () => ({ map: repite(AZ, 1, 14) })), false); ca.position.set(0, 0.012, (9 + Z1) / 2); R.add(ca);
  // cristaleras: pista, aviones y cielo; montantes blancos
  const CIE = DEGRADADO('terminal', [[0, '#1c74dc'], [0.45, '#3f9ff0'], [0.68, '#74c6f8'], [0.755, '#b4e4fc'], [0.76, '#7ab858'], [1, '#5c9a44']]);
  for (const s of [-1, 1]) {
    lienzo(R, CIE, 300, 24, s * 26, 6.5, -80, (-s * PI) / 2); // larguísimo: mirando en diagonal se acababa y las ventanas salían blancas
    for (let i = 0; i < 5; i++) ponerEscultura(R, 'avionr', s * 16.5, 0.1, -2 - 11 * i, 1.55, s > 0 ? PI / 2 + 0.25 : -PI / 2 - 0.25, { luz: 0.60, propia: 0.04, brillo: '#ffffff', pulido: 40, tinte: ['#ffc45a', '#6cc0ff', '#ff8aa8', '#8ee8a0', '#c4a0ff'][(i + (s > 0 ? 2 : 0)) % 5] });
    for (let i = 0; i <= 18; i++) { const z = 9 - 3.05 * i; caja(R, 0.16, H, 0.20, lam('montante21', () => ({ color: '#f2f5fc' })), s * X, 0, z); }
    for (const y of [0, 2.6, 5.0, H - 0.2]) caja(R, 0.12, y === 0 ? 0.62 : 0.14, 9 - Z1, lam(y === 0 ? 'zocaloT21' : 'montante21', () => ({ color: y === 0 ? '#5a86d8' : '#f2f5fc' })), s * X, y, (9 + Z1) / 2);
    const cr = new THREE.Mesh(new THREE.PlaneGeometry(9 - Z1, H), new THREE.MeshBasicMaterial({ color: '#dff2ff', transparent: true, opacity: 0.13, depthWrite: false, side: THREE.DoubleSide })); cr.position.set(s * (X - 0.02), H / 2, (9 + Z1) / 2); cr.rotation.y = PI / 2; cr.layers.set(NOINK); R.add(cr);
  }
  // techo de costillas con claraboyas, y las columnas que lo sujetan
  caja(R, 2 * X + 0.4, 0.2, 9 - Z1, lam('techoT21', () => ({ color: '#dfe8f6' })), 0, H, (9 + Z1) / 2).layers.set(NOINK);
  for (let i = 0; i < 18; i++) { const z = 8 - 3.05 * i; caja(R, 2 * X, 0.30, 0.26, lam('costilla21', () => ({ color: '#ffffff' })), 0, H - 0.28, z); const l = mesh(new THREE.BoxGeometry(5.2, 0.05, 1.5), glow('#fffaf0'), false); l.position.set(0, H - 0.04, z - 1.5); l.layers.set(NOINK); R.add(l); }
  for (let i = 0; i < 7; i++) for (const s of [-1, 1]) ponerEscultura(R, 'pilart', s * 4.55, 0, 1.6 - 6.6 * i, 1.38, 0, { luz: 0.62, propia: 0.05, brillo: '#ffffff', pulido: 30 });
  // el fondo: la pared de las puertas con su panel
  caja(R, 2 * X, H, 0.3, lam('fondoT21', () => ({ color: '#3f6ad0' })), 0, 0, Z1);
  letrero(R, 'GATES 1-35', 0, 4.9, Z1 + 0.4, 9.5, 1.7, { fondo: '#14182c', tinta: '#ffd23f', borde: '#8fc0ff', luz: true });
  if (v === 0) {
    ponerEscultura(R, 'carritom', 2.35, 0, 0.9, 1.15, -0.5, RICO);
    ponerEscultura(R, 'carritom', -2.7, 0, -5.5, 1.15, 0.6, { ...RICO, tinte: '#fff0d8' });
  }
  if (v === 1) {
    ponerEscultura(R, 'mostradora', 0.10, 0, -1.9, 1.12, 0, { luz: 0.64, propia: 0.07, brillo: '#ffffff', pulido: 34 });
    ponerEscultura(R, 'mostradora', -3.3, 0, -2.3, 1.12, 0.12, { luz: 0.62, propia: 0.05, brillo: '#ffffff', pulido: 34 });
    ponerEscultura(R, 'mostradora', 3.4, 0, -2.3, 1.12, -0.12, { luz: 0.62, propia: 0.05, brillo: '#ffffff', pulido: 34 });
    ponerEscultura(R, 'carritom', 1.75, 0, -0.5, 1.0, -0.6, RICO);
  }
  polvillo(M, 26, [0, 2.2, 0], [6, 3, 4], '#ffffff', 0.2);
  M.base = { mundo: 0.92, figuras: 1.0 };
  M.focos = [{ p: [0, 2.2, 2.4], r: 4.6, color: '#fff0d0', k: 0.36 }];
}

// ================================================================================================ la aduana
/** el forro de la chaqueta: raso morado, tiras doradas para los rulos y la vuelta del mismo cuadro que el traje */
const FORRO21 = () => ctex('forro21', 496, 800, (g) => {
  const W = 496, H = 800, forma = () => { g.beginPath(); g.moveTo(8, 60); g.quadraticCurveTo(8, 10, 60, 8); g.lineTo(330, 8); g.quadraticCurveTo(440, 60, 488, 210); g.lineTo(488, 660); g.quadraticCurveTo(480, 786, 350, 792); g.lineTo(20, 792); g.quadraticCurveTo(8, 792, 8, 780); g.closePath(); };
  g.save(); forma(); g.clip();
  const c = g.createLinearGradient(0, 0, W, H); c.addColorStop(0, '#8a3ac0'); c.addColorStop(0.5, '#6a28a0'); c.addColorStop(1, '#4c1c80'); g.fillStyle = c; g.fillRect(0, 0, W, H);
  g.fillStyle = 'rgba(255,190,240,0.20)'; for (let i = 0; i < 60; i++) { const x = (i % 8) * 62 + (Math.floor(i / 8) % 2) * 31, y = Math.floor(i / 8) * 104 + 40; g.beginPath(); g.moveTo(x, y - 12); g.lineTo(x + 8, y); g.lineTo(x, y + 12); g.lineTo(x - 8, y); g.fill(); }
  // la vuelta de cuadros
  g.save(); g.beginPath(); g.moveTo(330, 0); g.quadraticCurveTo(360, 70, 402, 230); g.lineTo(410, 680); g.quadraticCurveTo(400, 740, 340, 800); g.lineTo(W, H); g.lineTo(W, 0); g.closePath(); g.clip();
  g.fillStyle = '#c0601f'; g.fillRect(300, 0, 200, H); g.strokeStyle = '#fff0c8'; g.lineWidth = 6; for (let x = 330; x < 500; x += 44) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); } for (let y = 20; y < H; y += 44) { g.beginPath(); g.moveTo(300, y); g.lineTo(W, y); g.stroke(); }
  g.restore();
  g.lineWidth = 9; g.strokeStyle = INK; g.beginPath(); g.moveTo(330, 8); g.quadraticCurveTo(360, 70, 402, 230); g.lineTo(410, 680); g.quadraticCurveTo(400, 740, 340, 792); g.stroke();
  // las cinco tiras donde van sujetos los rulos
  for (let k = 0; k < 5; k++) { const y = 800 - (k + 0.36) * 160; g.fillStyle = '#ffc94a'; g.fillRect(8, y, 398, 26); g.strokeStyle = INK; g.lineWidth = 6; g.strokeRect(8, y, 398, 26); g.fillStyle = '#a8701a'; for (let x = 24; x < 400; x += 26) g.fillRect(x, y + 11, 13, 4); }
  g.restore();
  forma(); g.lineWidth = 14; g.strokeStyle = INK; g.stroke();
});
/** cartel de dos renglones colgado del techo por dos barras */
const colgante21 = (R: THREE.Object3D, x: number, y: number, z: number, w: number, h: number, techo: number, L: [string, string], fondo: string) => {
  const W = Math.round(w * 700), H = Math.round(h * 700), T = ctex('colg21' + L.join(''), W, H, (g) => {
    g.fillStyle = fondo; g.fillRect(0, 0, W, H); g.strokeStyle = '#ffffff'; g.lineWidth = 11; g.beginPath(); g.roundRect(13, 13, W - 26, H - 26, 20); g.stroke();
    g.fillStyle = '#ffffff'; g.textAlign = 'center'; g.textBaseline = 'middle';
    L.forEach((t, i) => { let s = H * 0.40; g.font = `${s}px Cabina`; const a = g.measureText(t).width; if (a > W * 0.86) s *= (W * 0.86) / a; g.font = `${s}px Cabina`; g.fillText(t, W / 2, H * (i ? 0.715 : 0.315)); });
  });
  const c = mesh(new THREE.BoxGeometry(w + 0.05, h + 0.05, 0.07), lam('cajaC21', () => ({ color: '#2a3050' }))); c.position.set(x, y, z); R.add(c);
  const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: T, color: '#dcdcdc', fog: false })); p.position.set(x, y, z + 0.037); R.add(p);
  for (const t of [-0.38, 0.38]) cil(R, 0.014, 0.014, techo - y - h / 2, lam('barraC21', () => ({ color: '#c8d4e4' })), x + t * w, y + h / 2, z, 8);
};
/** v = 0 el control; 1 la chaqueta gigante abierta de par en par */
export function aduana21(M: Mundo, v: number) {
  const R = M.root, X = 4.6, Z = -5.2, H = 4.4;
  suelo(R, 'marmolA21', MARMOL21(), -X, X, Z, 7, 1.7, '#dfe6ff');
  // pared de paneles con las dos salidas, la verde y la roja
  caja(R, 2 * X, H, 0.24, lam('paredA21', () => ({ color: '#3a7a9a' })), 0, 0, Z - 0.12);
  for (let i = 0; i < 10; i++) for (let j = 0; j < 4; j++) caja(R, 0.86, 0.98, 0.05, lam('panelA21' + ((i + j) % 2), () => ({ color: (i + j) % 2 ? '#4e96b4' : '#58a4c0' })), -X + 0.5 + 0.92 * i, 0.12 + 1.07 * j, Z + 0.03);
  for (const s of [-1, 1]) {
    const x = s * 2.35, c = s < 0 ? '#1f9a5a' : '#d8303a';
    caja(R, 1.7, 2.5, 0.10, lam('huecoA21' + s, () => ({ color: '#1c2440' })), x, 0, Z + 0.08); caja(R, 1.94, 0.14, 0.18, lam('marcoA21' + s, () => ({ color: c })), x, 2.5, Z + 0.10); for (const t of [-1, 1]) caja(R, 0.14, 2.6, 0.18, lam('marcoA21' + s, () => ({})), x + t * 0.92, 0, Z + 0.10);
    letrero(R, s < 0 ? '< < < < < <' : '> > > > > >', x, 3.02, Z + 0.16, 2.3, 0.46, { fondo: c, tinta: '#ffffff', borde: '#ffffff', luz: true }); halo(R, x, 3.02, Z + 0.5, c, 2.6, 0.35);
  }
  // costados: cinta de maletas y columnas
  for (const s of [-1, 1]) { caja(R, 0.24, H, 12.2, lam('paredB21', () => ({ color: '#4486a6' })), s * X, 0, 0.9); for (let i = 0; i < 6; i++) caja(R, 0.08, 0.98, 1.8, lam('panelA21' + (i % 2), () => ({})), s * (X - 0.14), 0.12, -4.2 + 2.0 * i); }
  caja(R, 2 * X, 0.16, 12.2, lam('techoA21', () => ({ color: '#dfeaf4' })), 0, H, 0.9).layers.set(NOINK);
  for (let i = 0; i < 4; i++) { const l = mesh(new THREE.BoxGeometry(2.6, 0.05, 0.5), glow('#f4fbff'), false); l.position.set(0, H - 0.03, -4 + 2.1 * i); l.layers.set(NOINK); R.add(l); }
  ponerEscultura(R, 'arcodet', 0, 0, -2.5, 1.12, 0, { ...ACE, luz: 0.64 });
  const LUZ = mesh(new THREE.SphereGeometry(0.09, 20, 14), new THREE.MeshBasicMaterial({ color: '#ff4030' }), false); LUZ.position.set(0, 3.02, -2.42); LUZ.layers.set(NOINK); R.add(LUZ);
  const HL = halo(R, 0, 3.02, -2.3, '#ff3a30', 1.4, 0.5);
  M.anim.push((t) => { const on = Math.sin(t * 13) > -0.2; LUZ.visible = on; (HL.material as THREE.SpriteMaterial).opacity = on ? 0.6 : 0.08; });
  ponerEscultura(R, 'mesaad', 1.95, 0, -1.55, 1, -0.42, { ...ACE, luz: 0.64 });
  // los dos carteles que se leen: cuelgan del techo justo encima del arco, así nunca los corta el borde del cuadro
  for (const s of [-1, 1]) colgante21(R, s * 0.565, 3.28, -2.15, 1.07, 0.42, H, s < 0 ? ['NOTHING', 'TO DECLARE'] : ['35 THINGS', 'TO DECLARE'], s < 0 ? '#1f9a5a' : '#d8303a');
  ponerEscultura(R, 'carritom', -2.1, 0, -1.7, 1.05, 0.5, RICO);
  if (v === 1) {
    // los dos paños de la chaqueta: se abren hacia los lados y enseñan treinta rulos; los otros cinco, en los tobillos
    const { ancho, alto, y, x, cols, filas } = PANO21, z0 = 0.10, ang = (f: number) => 1.42 - 1.26 * Math.min(1.12, abierta21(f));
    const mat = lam('forroM21', () => ({ map: FORRO21(), side: THREE.DoubleSide, alphaTest: 0.5 }));
    const PA = [-1, 1].map((s) => { const P = new THREE.Group(); P.position.set(s * x, y, z0); const q = mesh(new THREE.PlaneGeometry(ancho, alto).translate(ancho / 2, alto / 2, 0), mat); if (s < 0) q.scale.x = -1; q.layers.set(NOINK); P.add(q); R.add(P); return { P, s }; });
    M.anim.push((t) => { const f = t * 30, a = ang(f); for (const { P, s } of PA) { P.rotation.y = -s * a; P.visible = f >= GOLPE.abre; P.scale.y = 1 + 0.04 * Math.sin(f * 0.21); } });
    const util = ancho * 0.80;
    // la sombra de los cinco rulos de los tobillos, para que se vean apoyados en el suelo
    const SR = ctex('sombraR21', 128, 128, (g) => { const c = g.createRadialGradient(64, 64, 6, 64, 64, 62); c.addColorStop(0, 'rgba(24,18,70,0.62)'); c.addColorStop(0.55, 'rgba(24,18,70,0.34)'); c.addColorStop(1, 'rgba(24,18,70,0)'); g.fillStyle = c; g.fillRect(0, 0, 128, 128); });
    const SO = TOBILLOS21.map(([sx, , sz]) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.20, 0.10).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ map: SR, transparent: true, depthWrite: false })); m.position.set(sx, 0.006, sz); m.layers.set(NOINK); R.add(m); return m; });
    M.anim.push((t) => SO.forEach((m, j) => { const q = brinco(t * 30, GOLPE.tobillos + 2 * j, 6); m.visible = q > 0.05; m.scale.setScalar(Math.max(0.01, Math.min(1.1, q))); }));
    coro(M, R, cols * filas * 2 + TOBILLOS21.length, (i, f) => {
      if (i >= cols * filas * 2) {
        const j = i - cols * filas * 2, s = brinco(f, GOLPE.tobillos + 2 * j, 6);
        return s < 0.05 ? null : { p: TOBILLOS21[j], k: 0.17 * s, dir: j < 2 ? -1 : 1, hace: f < GOLPE.tobillos + 16 ? 'susto' : 'feliz' };
      }
      if (f < GOLPE.abre) return null;
      const s = i % 2 ? 1 : -1, n = Math.floor(i / 2), c = n % cols, r = Math.floor(n / cols), a = ang(f), u = ((c + 0.5) / cols) * util + 0.012, co = Math.cos(a);
      const h = f - GOLPE.abre, salto = Math.max(0, Math.sin((h - 9 - c - r) * 0.42)) * 0.012;
      return { p: [s * (x + u * co), y + (r + 0.10) * (alto / filas) + salto, z0 + u * Math.sin(a) + 0.035 + 0.002 * r], k: 0.160 * Math.max(0.2, Math.min(1, 1.15 * co)), dir: s > 0 ? -1 : 1, hace: h < 11 ? 'susto' : (['canta', 'risa', 'canta', 'feliz', 'mira'] as const)[(n * 3 + (s > 0 ? 1 : 0)) % 5] };
    });
  }
  polvillo(M, 20, [0, 1.8, 0.4], [4, 2, 2.4], '#d8f0ff', 0.2);
  M.base = { mundo: 0.78, figuras: 1.0 };
  M.focos = [{ p: [0, 1.7, 1.6], r: 3.6, color: '#fff2dc', k: 0.62 }, { p: [-2.3, 2.6, Z + 1.2], r: 2.4, color: '#6affa8', k: 0.35 }, { p: [2.3, 2.6, Z + 1.2], r: 2.4, color: '#ff7a70', k: 0.38 }];
}

// ================================================================================================ la balanza del dinero
export function dinero21(M: Mundo) {
  const R = M.root, X = 4.8, Z = -3.2, H = 6, [bx, , bz] = BALANZA21, K = 0.76;
  piso(R, 'marmolr', -X, X, Z, 6, { luz: 0.55, brillo: '#ffffff', pulido: 60 });
  // el salón del juzgado: paredes doradas esculpidas, columnas, cortinones y artesonado
  const op: OpcEscultura = { luz: 0.62, propia: 0.07, brillo: '#fff0c8', pulido: 40 };
  for (let i = 0; i < 3; i++) { lamina(R, 'muroviena', [0, 3.2], [0, H], 1, 1, (u, w) => [-X + 3.2 * i + u, w, Z], op); lamina(R, 'muroviena', [0, 3.2], [0, H], 1, 1, (u, w) => [-X, w, Z + 9.6 - 3.2 * i - u], op); lamina(R, 'muroviena', [0, 3.2], [0, H], 1, 1, (u, w) => [X, w, Z + 3.2 * i + u], op); }
  lamina(R, 'techor', [0, 2 * X], [0, 9], 1, 1, (u, w) => [-X + u, H - 0.01, Z + w], { luz: 0.7, propia: 0.08 });
  for (const s of [-1, 1]) { ponerEscultura(R, 'columnav', s * 1.98, 0, Z + 0.62, 1.18, 0, { luz: 0.60, propia: 0.05, brillo: '#fff0d8', pulido: 40 }); const c = ponerEscultura(R, 'cortinav', s * 3.05, 0.1, Z + 0.50, 1.16, 0, { ...RICO, tinte: '#ff9aa8' }); c.scale.x *= -s; }
  // por encima de lo que enseñan los primeros planos: aparece entero cuando la cámara se aleja
  letrero(R, 'COURT OF CHIRPS', 0.10, 4.62, Z + 0.34, 2.9, 0.54, { fondo: '#7a1f3c', tinta: '#ffe07a', borde: '#ffc94a', luz: true });
  // la balanza
  const al = mesh(new THREE.CylinderGeometry(1.0, 1.06, 0.08, 48), lam('alfombraJ21', () => ({ color: '#c8244e' }))); al.position.set(bx, 0.04, bz); R.add(al);
  ponerEscultura(R, 'balanzab', bx, 0.08, bz, K, 0, { luz: 0.62, propia: 0.05, brillo: '#fff0c0', pulido: 40 });
  const B = new THREE.Group(); B.position.set(bx, 0.08 + 2.15 * K, bz); R.add(B);
  ponerEscultura(B, 'brazob', 0, 0, 0, K, 0, { luz: 0.62, propia: 0.05, brillo: '#fff0c0', pulido: 40 });
  const PL = [-1, 1].map((s) => {
    const G = new THREE.Group(); R.add(G);
    ponerEscultura(G, 'platob', 0, 0, 0, K, 0, { luz: 0.62, propia: 0.05, brillo: '#fff0c0', pulido: 44 });
    letrero(G, s < 0 ? '$3,000' : '$25,000', 0, -1.03 * K - (s < 0 ? 0.02 : 0.05), 0.46 * K, s < 0 ? 0.50 : 0.62, s < 0 ? 0.20 : 0.25, { fondo: s < 0 ? '#2f8a4a' : '#d8303a', tinta: '#ffffff', borde: '#fff0c0', luz: true });
    return { G, s };
  });
  const FA = ponerEscultura(R, 'fajor', 0, 0, 0, 1.25, 0.2, { ...RICO, luz: 0.66 }), MO = ponerEscultura(R, 'montonz', 0, 0, 0, 0.44, 0.3, { luz: 0.62, propia: 0.10, brillo: '#e8ffd0', pulido: 18 });
  const HM = halo(R, 0, 0, 0, '#ffe08a', 2.0, 0);
  M.anim.push((t) => {
    const f = t * 30, a = balanza21(f), h = f - GOLPE.fianza;
    B.rotation.z = -a;
    const co = Math.cos(a), si = Math.sin(a), gx = (s: number) => (s * 1.18 * co - 0.105 * si) * K, gy = (s: number) => (-s * 1.18 * si - 0.105 * co) * K;
    for (const { G, s } of PL) { G.position.set(bx + gx(s), 0.08 + 2.15 * K + gy(s), bz); G.rotation.z = 0.05 * Math.sin(f * 0.16 + s) + (h > 0 ? 0.16 * Math.exp(-h * 0.09) * Math.sin(h * 0.6) : 0); }
    const base = (s: number): P3 => [bx + gx(s), 0.08 + 2.15 * K + gy(s) - 0.975 * K, bz];
    // el montón cae del cielo sobre el platillo derecho; el fajo sale despedido hacia arriba
    const [mx, my, mz] = base(1), cae = Math.min(0, h); MO.position.set(mx, my + 0.055 * cae * cae, mz); MO.visible = h > -10; const ap = h >= 0 ? 1 - 0.22 * Math.exp(-h * 0.28) * Math.cos(h * 0.7) : 1.12; MO.scale.set(0.44 * (2 - ap), 0.62 * ap, 0.44 * (2 - ap));
    const [fx, fy, fz] = base(-1); if (h < 2) { FA.position.set(fx, fy, fz); FA.rotation.z = 0; } else { const d = h - 2; FA.position.set(fx - 0.004 * d, fy + 0.150 * d - 0.0021 * d * d, fz + 0.012 * d); FA.rotation.z = 0.26 * d; }
    HM.position.set(mx, my + 0.45, mz - 0.5); (HM.material as THREE.SpriteMaterial).opacity = h > 0 ? 0.35 + 0.4 * Math.exp(-h * 0.1) : 0;
  });
  polvillo(M, 26, [0, 1.8, 0.4], [3, 2, 2], '#ffe8a8', 0.3);
  M.base = { mundo: 0.74, figuras: 0.98 };
  M.focos = [{ p: [bx, 1.6, 1.0], r: 3.0, color: '#ffe8b8', k: 0.72 }, { p: [-1.0, 1.5, 1.6], r: 2.4, color: '#ffd8b0', k: 0.45 }];
}

// ================================================================================================ la celda del jefe
/** hoja del calendario */
const HOJA21 = (n: number) => ctex('hoja21' + n, 300, 290, (g) => { g.fillStyle = '#fffaf0'; g.fillRect(0, 0, 300, 290); g.fillStyle = '#e8dcc8'; g.fillRect(0, 262, 300, 28); g.fillStyle = n === 366 ? '#d8203a' : INK; g.font = `${n > 99 ? 168 : 205}px Cabina`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(n), 150, 140); });
/** el decorado del jefe: una playa pintada que parece de verdad… hasta que se cae */
const PLAYA21 = () => ctex('playa21', 1024, 1100, (g) => {
  const cielo = g.createLinearGradient(0, 0, 0, 640); cielo.addColorStop(0, '#1f8fe8'); cielo.addColorStop(0.7, '#7fd4f4'); cielo.addColorStop(1, '#ffe9b0'); g.fillStyle = cielo; g.fillRect(0, 0, 1024, 660);
  const sol = g.createRadialGradient(770, 200, 20, 770, 200, 210); sol.addColorStop(0, 'rgba(255,246,190,1)'); sol.addColorStop(0.34, 'rgba(255,232,140,1)'); sol.addColorStop(0.38, 'rgba(255,232,150,0.45)'); sol.addColorStop(1, 'rgba(255,232,150,0)'); g.fillStyle = sol; g.fillRect(540, 0, 484, 430);
  g.lineJoin = g.lineCap = 'round'; g.strokeStyle = INK; g.lineWidth = 7;
  const nube = (x: number, y: number, k: number) => { g.beginPath(); for (const [u, v, r] of [[-70, 0, 34], [-28, -24, 44], [26, -20, 40], [70, 2, 32], [0, 8, 40]] as const) { g.moveTo(x + (u + r) * k, y + v * k); g.arc(x + u * k, y + v * k, r * k, 0, 7); } g.stroke(); g.fillStyle = '#ffffff'; g.fill(); };
  nube(330, 170, 1.05); nube(560, 330, 0.7); nube(950, 380, 0.8);
  const mar = g.createLinearGradient(0, 620, 0, 820); mar.addColorStop(0, '#12a0c8'); mar.addColorStop(1, '#3fe0d0'); g.fillStyle = mar; g.fillRect(0, 620, 1024, 210);
  g.strokeStyle = 'rgba(255,255,255,0.75)'; g.lineWidth = 6; for (let i = 0; i < 26; i++) { const x = hh(i, 31) * 1024, y = 642 + hh(i, 32) * 130, l = 24 + 40 * hh(i, 33); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + l / 2, y - 7, x + l, y); g.stroke(); }
  g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(0, 800); for (let x = 0; x <= 1024; x += 64) g.quadraticCurveTo(x + 32, x % 128 ? 786 : 816, x + 64, 802); g.lineTo(1024, 840); g.lineTo(0, 840); g.fill();
  const ar = g.createLinearGradient(0, 815, 0, 1100); ar.addColorStop(0, '#ffe2a0'); ar.addColorStop(1, '#f2b868'); g.fillStyle = ar; g.beginPath(); g.moveTo(0, 826); for (let x = 0; x <= 1024; x += 64) g.quadraticCurveTo(x + 32, x % 128 ? 812 : 838, x + 64, 826); g.lineTo(1024, 1100); g.lineTo(0, 1100); g.fill();
  g.fillStyle = 'rgba(190,120,50,0.35)'; for (let i = 0; i < 90; i++) { g.beginPath(); g.arc(hh(i, 41) * 1024, 850 + hh(i, 42) * 240, 2 + 3 * hh(i, 43), 0, 7); g.fill(); }
  // dos palmeras: tronco a tramos y hojas con su nervio
  const palma = (x: number, y: number, dx: number, al: number, k: number) => {
    const X = x + dx, Y = y - al;
    for (let i = 0; i < 9; i++) { const u = i / 9, v = (i + 1) / 9, px = (q: number) => x + dx * q * q, py = (q: number) => y - al * q, w = (30 - 13 * u) * k; g.beginPath(); g.moveTo(px(u) - w, py(u)); g.lineTo(px(v) - w * 0.86, py(v)); g.lineTo(px(v) + w * 0.86, py(v)); g.lineTo(px(u) + w, py(u)); g.closePath(); g.fillStyle = i % 2 ? '#b0703a' : '#8f5528'; g.fill(); g.strokeStyle = INK; g.lineWidth = 6; g.stroke(); }
    for (const [a, c] of [[-2.9, '#1f9a4a'], [-0.25, '#1f9a4a'], [-2.45, '#2fbf5a'], [-0.72, '#2fbf5a'], [-1.95, '#46d66a'], [-1.2, '#46d66a'], [2.75, '#178040'], [0.38, '#178040']] as const) {
      const L = 205 * k, cx = Math.cos(a), sy = Math.sin(a), fx = X + cx * L, fy = Y + sy * L * 0.72 + 62 * k, mx = X + cx * L * 0.55, my = Y + sy * L * 0.85 - 46 * k;
      g.beginPath(); g.moveTo(X, Y); g.quadraticCurveTo(mx, my - 20 * k, fx, fy); g.quadraticCurveTo(mx + 4, my + 46 * k, X, Y + 14 * k); g.closePath(); g.fillStyle = c; g.fill(); g.strokeStyle = INK; g.lineWidth = 6; g.stroke();
      g.strokeStyle = 'rgba(12,70,36,0.55)'; g.lineWidth = 4; g.beginPath(); g.moveTo(X, Y + 4); g.quadraticCurveTo(mx + 2, my + 12 * k, fx, fy); g.stroke();
    }
    for (const [u, v] of [[-20, 22], [18, 26], [0, 34]] as const) { g.beginPath(); g.arc(X + u * k, Y + v * k, 17 * k, 0, 7); g.fillStyle = '#6a3a1a'; g.fill(); g.strokeStyle = INK; g.lineWidth = 5; g.stroke(); }
  };
  palma(150, 900, 96, 560, 1.1); palma(930, 880, -70, 420, 0.86);
  // las cuatro esquinas, clavadas con chinchetas
  for (const [x, y] of [[26, 26], [998, 26]] as const) { g.beginPath(); g.arc(x, y, 13, 0, 7); g.fillStyle = '#ff4a4a'; g.fill(); g.strokeStyle = INK; g.lineWidth = 4; g.stroke(); }
});
/** el x de la reja respecto al jefe: así un hueco cae justo delante de su cara */
export const REJA21 = 0.1545;
export function celda21(M: Mundo) {
  const R = M.root, Z = -1.7, X = 3.2, JX = JEFE21[0];
  piso(R, 'sueloc', -X, X, Z, 6, { luz: 0.50, tinte: '#c8b8e0', brillo: '#a0b0ff', pulido: 20 });
  for (const x of [-5.1, -1.9, 1.3]) ponerEscultura(R, 'murocel', x, 0, Z, 1, 0, { luz: 0.56, propia: 0.04, tinte: '#d0c4f4', brillo: '#a0b0ff', pulido: 20 });
  for (const s of [-1, 1]) { const m = mesh(new THREE.BoxGeometry(0.3, 3.4, 8), lam('muroC21', () => ({ color: '#6a5aa0' })), false); m.position.set(s * (X + 0.1), 1.7, Z + 4); m.receiveShadow = true; R.add(m); for (let j = 0; j < 10; j++) for (let i = 0; i < 12; i++) if ((i + j) % 2) caja(R, 0.05, 0.27, 0.60, lam('sillarC21', () => ({ color: '#7868b0' })), s * (X - 0.06), 0.03 + 0.31 * j, Z + 0.3 + 0.62 * i); }
  caja(R, 2 * X, 0.2, 8, lam('techoC21', () => ({ color: '#4a3c78' })), 0, 3.1, Z + 4).layers.set(NOINK);
  // la bombilla y el rayo de luna de la ventana
  cil(R, 0.010, 0.010, 0.55, lam('cableC21', () => ({ color: '#1c1628' })), 0.05, 2.85, 0.1, 8); const b = mesh(new THREE.SphereGeometry(0.075, 18, 14), glow('#ffe8a0'), false); b.position.set(0.05, 2.52, 0.1); R.add(b); halo(R, 0.05, 2.50, 0.2, '#ffd070', 2.4, 0.55);
  cono(R, [0.42, 2.35, Z + 0.10], [-0.5, 0, 1.3], 0.24, 0.62, '#a8c0ff', 0.16);
  // el decorado: parece que está en la playa… hasta que se descuelga y detrás hay una celda
  const TE = new THREE.Group(); R.add(TE); lienzo(TE, PLAYA21(), 3.0, 3.22, 0, 1.61, 0, 0, { color: '#f4efe8' });
  barra(TE, [-1.56, 3.2, 0.02], [1.56, 3.2, 0.02], 0.035, lam('palo21', () => ({ color: '#8a4a2a' })));
  M.anim.push((t) => { const h = t * 30 - (GOLPE.reja - 5); TE.visible = h < 8; TE.position.set(JX - 0.16, h < 0 ? 0 : -0.098 * h * h, -0.85); TE.rotation.z = h < 0 ? 0 : 0.012 * h; });
  // la reja cae delante de sus narices
  const RE = ponerEscultura(R, 'rejac', JX - REJA21, 0, 0.42, 1, 0, { luz: 0.56, propia: 0.04, brillo: '#c8d8ff', pulido: 46 }); RE.scale.set(1.5, 1, 1);
  M.anim.push((t) => { const h = t * 30 - GOLPE.reja; RE.visible = h > -7; RE.position.y = h < 0 ? 3.2 * Math.min(1, (h * h) / 36) : 0.10 * Math.exp(-h * 0.3) * Math.abs(Math.sin(h * 0.9)); });
  // los puños del jefe, cerrados alrededor de los barrotes (los brazos llegan hasta ahí desde detrás)
  const PU = MANOS21.map(([x, y, z], i) => { const g = new THREE.Group(); g.position.set(x, y, z); R.add(g); const m = mesh(new THREE.CapsuleGeometry(0.036, 0.034, 8, 16).rotateZ(i ? -1.35 : 1.35), lam('punoC21', () => ({ color: '#2a1a2c' })), false); m.position.z = 0.034; m.layers.set(NOINK); g.add(m); return g; });
  M.anim.push((t) => { const h = t * 30 - GOLPE.agarra; for (const g of PU) { g.visible = h >= 0; g.position.y = MANOS21[0][1] + (h < 30 ? 0.012 * Math.exp(-h * 0.12) * Math.sin(h * 1.1) : 0); } });
  // el calendario, colgado de la reja: 365 hojas de carrerilla… y una más
  const C = new THREE.Group(); C.position.set(CAL21[0], CAL21[1], CAL21[2]); R.add(C);
  ponerEscultura(C, 'calendr', 0, 0, 0, 1, 0, { luz: 0.64, propia: 0.06, brillo: '#ffffff', pulido: 20 });
  const HO = lienzo(C, HOJA21(1), 0.60, 0.58, 0, 0.365, 0.082, 0, { color: '#f4f0ec' });
  let antes = -1;
  const n = 26, V = Array.from({ length: n }, (_, i) => { const m = lienzo(C, HOJA21(1 + 14 * i), 0.60, 0.58, 0, 0, 0, 0, { color: '#f0ebe6' }); m.visible = false; return m; });
  M.anim.push((t) => {
    const f = t * 30, d = dia21(f), h = f - GOLPE.dia366, w = f - (GOLPE.reja + 8);
    C.visible = w >= 0; C.scale.setScalar(Math.max(0.01, brinco(f, GOLPE.reja + 8, 6)));
    if (d !== antes) { (HO.material as THREE.MeshBasicMaterial).map = HOJA21(d); antes = d; }
    C.rotation.z = 0.02 * Math.sin(f * 0.12) + (h >= 0 ? 0.10 * Math.exp(-h * 0.16) * Math.sin(h * 0.8) : 0);
    const e = h >= 0 ? 1 + 0.55 * Math.exp(-h * 0.34) : 1; HO.scale.set(e, e, 1); HO.position.z = 0.082 + 0.16 * (e - 1);
    // las que van arrancando salen volando hacia la derecha; una de cada tres cae por delante (nunca por la cara del jefe ni por el pájaro)
    const T0 = GOLPE.hojas, T1 = GOLPE.dia366 - 10;
    V.forEach((m, i) => {
      const q = f - (T0 + ((T1 - T0) * i) / n), cae = i % 3 === 1, a = hh(i, 3), b = hh(i, 4); m.visible = q >= 0 && q < 22; if (!m.visible) return;
      if (cae) m.position.set(-0.030 * q * (0.5 + 0.5 * a), 0.365 + 0.020 * q - 0.0085 * q * q, 0.10 + 0.014 * q); else m.position.set(0.045 * q + 0.004 * q * q, 0.365 + (-0.030 + 0.085 * b) * q - 0.004 * q * q, 0.10 + 0.012 * q);
      m.rotation.set((cae ? -0.085 : -0.05) * q, (cae ? -0.03 : 0.09) * q, (cae ? 0.03 : -0.045 + 0.02 * a) * q); m.scale.setScalar(1 - 0.012 * q);
    });
  });
  polvillo(M, 22, [0, 1.6, 0.4], [2.6, 1.8, 1.6], '#ffe0b0', 0.26);
  M.base = { mundo: 0.74, figuras: 1.0 };
  M.focos = [{ p: [0.0, 1.7, 0.9], r: 2.8, color: '#ffe0a8', k: 0.85 }, { p: [0.0, 1.9, Z + 0.5], r: 2.4, color: '#ffc078', k: 0.85 }, { p: [-1.6, 1.8, Z + 0.8], r: 2.2, color: '#c8a8ff', k: 0.40 }];
}
