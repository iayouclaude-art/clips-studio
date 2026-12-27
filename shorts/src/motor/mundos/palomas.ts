// Los lugares del vídeo 20 (30-12-2026), las palomas del tren bala: el vagón por dentro con el paisaje volando por la ventana, la azotea de
// Shanghái con el palomar y la pancarta, el campo de la suelta (camión de jaulas y arbusto sospechoso), el cielo de la bandada (con sol y con
// tormenta), el andén y el juzgado. Los muebles son esculturas (herramientas/figuras_palomas.py); lo que se mueve va con los cuadros de
// src/videos/palomas/tiempos.ts.
import * as THREE from 'three';
import { NOINK } from '../skill/ink';
import { ctex } from '../skill/paint';
import { INK } from '../skill/toon';
import { bandada, type Ave } from '../bandada';
import { E, G as GOLPE, di, entre, fin } from '../../videos/palomas/tiempos';
import { lamina, ponerEscultura, type OpcEscultura } from '../esculturas';
import type { Mundo } from './base';
import { caja, col, glow, halo, hh, lam, mesh } from './kit';
import { barra, cil, letrero, plano, suave, uno } from './londres';
import { pared, piso } from './japon';
import { cono, polvillo } from './sumo';

const PI = Math.PI;
type P3 = [number, number, number];
const ACE: OpcEscultura = { luz: 0.55, brillo: '#c8d0e0', pulido: 46 };
const LACA: OpcEscultura = { luz: 0.58, brillo: '#ffe8d0', pulido: 38 };
const RICO: OpcEscultura = { luz: 0.62, propia: 0.06, brillo: '#ffe8c0', pulido: 26 };

// ================================================================================================ piezas sueltas
/** lienzo ancho que se repite de lado y corre: el paisaje por la ventanilla */
const FRANJA = (capa: 'cielo' | 'montes' | 'campos' | 'setos', gris: boolean) =>
  ctex(`franja20${capa}${gris}`, 2048, 512, (g) => {
    const W = 2048, H = 512, on = (f: (x: number) => number) => { g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W; x += 8) g.lineTo(x, f(x)); g.lineTo(W, H); g.closePath(); };
    const T = (k: number) => (x: number) => Math.sin((x / W) * 2 * PI * k);
    if (capa === 'cielo') {
      const c = g.createLinearGradient(0, 0, 0, H);
      if (gris) { c.addColorStop(0, '#3a4468'); c.addColorStop(1, '#8a94ac'); } else { c.addColorStop(0, '#2f9cf0'); c.addColorStop(0.7, '#8fd6fa'); c.addColorStop(1, '#d8f2fa'); }
      g.fillStyle = c; g.fillRect(0, 0, W, H);
      for (let i = 0; i < 9; i++) {
        const x = (i + 0.3 * hh(i, 3)) * (W / 9), y = 90 + 190 * hh(i, 4), s = 34 + 34 * hh(i, 5);
        for (const [col1, dy] of [[gris ? '#4c5678' : '#a8d8f2', 12], [gris ? '#6a7494' : '#ffffff', 0]] as const) for (const xx of [x - W, x, x + W]) { g.fillStyle = col1; for (const [a, b, r] of [[-1.5, 0.2, 0.7], [-0.6, -0.3, 1], [0.5, -0.1, 0.95], [1.4, 0.25, 0.65]]) { g.beginPath(); g.ellipse(xx + a * s, y + b * s + dy, r * s * 1.15, r * s * 0.8, 0, 0, 7); g.fill(); } }
      }
      return;
    }
    if (capa === 'montes') {
      for (const [y0, a, c] of [[250, 1, gris ? '#5c6888' : '#7fb0e0'], [320, 2, gris ? '#4c5a78' : '#5a94cc']] as const) { on((x) => y0 - 74 * T(3 * a)(x + 90 * a) * T(2)(x) - 38 * T(7 + a)(x) - 14 * T(17)(x)); g.fillStyle = c; g.fill(); g.lineWidth = 5; g.strokeStyle = gris ? '#38425c' : '#3f70a8'; g.stroke(); }
      return;
    }
    if (capa === 'campos') {
      on((x) => 236 - 26 * T(2)(x) - 12 * T(5)(x)); g.fillStyle = gris ? '#4a7048' : '#6cc83c'; g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke();
      // bancales, casas de tejado curvo y árboles redondos
      for (let i = 0; i < 26; i++) { const x = (i / 26) * W, w = W / 26; g.fillStyle = (gris ? ['#567c4c', '#6a8a50', '#44684a'] : ['#8ee04c', '#e8d048', '#4cb040'])[i % 3]; g.beginPath(); g.moveTo(x, 330 + 14 * T(4)(x)); g.lineTo(x + w * 0.92, 322 + 14 * T(4)(x + w)); g.lineTo(x + w * 1.1, 420); g.lineTo(x - w * 0.1, 430); g.closePath(); g.fill(); }
      g.lineWidth = 6; g.strokeStyle = INK;
      for (let i = 0; i < 11; i++) {
        const x = (i + 0.25 + 0.4 * hh(i, 7)) * (W / 11), y = 262 + 40 * hh(i, 8);
        if (i % 3 === 0) { g.fillStyle = gris ? '#c8c4c0' : '#fff2dc'; g.fillRect(x - 40, y - 44, 80, 48); g.strokeRect(x - 40, y - 44, 80, 48); g.fillStyle = gris ? '#7a3c3c' : '#e2442c'; g.beginPath(); g.moveTo(x - 62, y - 40); g.quadraticCurveTo(x - 30, y - 56, x - 24, y - 84); g.lineTo(x + 24, y - 84); g.quadraticCurveTo(x + 30, y - 56, x + 62, y - 40); g.closePath(); g.fill(); g.stroke(); } else for (const [dx, r] of [[-26, 26], [18, 34], [58, 24]]) { g.fillStyle = '#6a3c20'; g.fillRect(x + dx - 5, y - 20, 10, 34); g.fillStyle = gris ? '#38603c' : i % 2 ? '#2c9a3a' : '#46b83a'; g.beginPath(); g.arc(x + dx, y - 30, r, 0, 7); g.fill(); g.stroke(); }
      }
      g.fillStyle = gris ? '#3c5c3c' : '#46a832'; g.fillRect(0, 440, W, 72);
      return;
    }
    // setos y postes de al lado de la vía: ya barridos por la velocidad
    for (let i = 0; i < 150; i++) { const y = 250 + 262 * hh(i, 1), x = W * hh(i, 2), l = 260 + 620 * hh(i, 3); g.globalAlpha = 0.55; g.fillStyle = (gris ? ['#2c4c38', '#3c6044', '#54785a', '#223c30'] : ['#2c8c34', '#5cc040', '#a0e05c', '#1c6c30'])[i % 4]; for (const xx of [x - W, x]) { g.beginPath(); g.ellipse(xx + l / 2, y, l / 2, 7 + 10 * hh(i, 4), 0, 0, 7); g.fill(); } }
    g.globalAlpha = 1;
  });
/** las cuatro capas del paisaje, que corren hacia −x (el tren va hacia +x); `v` = metros por segundo, 0 = parado */
function paisaje(M: Mundo, R: THREE.Object3D, gris: boolean, v: (t: number) => number) {
  const capas = ([['cielo', -62, 150, 60, 10, 0.02], ['montes', -44, 130, 30, 6, 0.10], ['campos', -22, 74, 16, 2.6, 0.42], ['setos', -5.2, 34, 4.6, 0.55, 1]] as const).map(([n, z, w, h, y, k]) => {
    const T = FRANJA(n, gris).clone(); T.needsUpdate = true; T.wrapS = THREE.RepeatWrapping;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: T, transparent: n !== 'cielo', alphaTest: n === 'setos' ? 0 : n === 'cielo' ? 0 : 0.5, fog: false, depthWrite: n !== 'setos' }));
    m.position.set(0, y, z); m.layers.set(NOINK); m.renderOrder = n === 'setos' ? 2 : 0;
    R.add(m);
    return { T, w, k };
  });
  // la distancia recorrida se suma cuadro a cuadro para poder frenar
  const D: number[] = [0];
  for (let i = 1; i < 2400; i++) D.push(D[i - 1] + v((i - 0.5) / 30) / 30);
  M.anim.push((t) => { const f = Math.max(0, Math.min(2398, t * 30)), i = Math.floor(f), d = D[i] + (D[i + 1] - D[i]) * (f - i); capas.forEach(({ T, w, k }) => (T.offset.x = (((d * k) / w) % 1 + 1) % 1)); });
}
/** cristal con dos brillos inclinados */
const VIDRIO20 = () => ctex('vidrio20', 512, 512, (g) => {
  for (const [x, w, a] of [[250, 70, 0.24], [345, 22, 0.20], [60, 36, 0.14]]) { g.fillStyle = `rgba(255,255,255,${a})`; g.beginPath(); g.moveTo(x + 110, 0); g.lineTo(x + 110 + w, 0); g.lineTo(x - 110 + w, 512); g.lineTo(x - 110, 512); g.fill(); }
});
const vidrio = (R: THREE.Object3D, w: number, h: number, x: number, y: number, z: number, yaw = 0) => {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: VIDRIO20(), transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide }));
  m.position.set(x, y, z); m.rotation.y = yaw; m.layers.set(NOINK); m.renderOrder = 4;
  R.add(m);
  return m;
};
/** ventilador encendido: la escultura y sus aspas, que son un disco barrido */
function ventilador(M: Mundo, R: THREE.Object3D, x: number, y: number, z: number, k: number, yaw: number) {
  const C = new THREE.Group(); C.position.set(x, y, z); C.rotation.y = yaw; C.scale.setScalar(k); R.add(C);
  ponerEscultura(C, 'ventiz', 0, 0, 0, 1, 0, LACA);
  const T = ctex('aspas20', 256, 256, (g) => { g.translate(128, 128); for (let i = 0; i < 3; i++) { g.rotate((2 * PI) / 3); const c = g.createConicGradient(0, 0, 0); c.addColorStop(0, 'rgba(90,200,220,0.75)'); c.addColorStop(0.26, 'rgba(160,236,244,0.28)'); c.addColorStop(0.3, 'rgba(255,255,255,0)'); c.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = c; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 122, 0, (2 * PI) / 3); g.fill(); } });
  const d = new THREE.Mesh(new THREE.PlaneGeometry(0.30, 0.30), new THREE.MeshBasicMaterial({ map: T, transparent: true, depthWrite: false, side: THREE.DoubleSide }));
  d.position.set(0.055, 0.33, 0); d.rotation.y = PI / 2; d.layers.set(NOINK); C.add(d);
  M.anim.push((t) => (d.rotation.set(0, PI / 2, t * 21, 'YXZ')));
  return C;
}

// ================================================================================================ el vagón
/** mesa plegable y cartón de la estrella (tomas.ts: S01, S02, S11b) */
export const MESA20: P3 = [0.95, 0.74, -0.62];
const MOQUETA = () => { const T = ctex('moqueta20', 512, 512, (g) => {
  g.fillStyle = '#2c3a78'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) { const x = ((i + 0.5 * (j % 2)) * 512) / 4, y = (j * 512) / 4; g.lineWidth = 9; for (const [r, c] of [[52, '#4a62b8'], [34, '#e0487c'], [17, '#4a62b8']] as const) { g.strokeStyle = c; g.beginPath(); g.arc(x, y, r, PI, 2 * PI); g.stroke(); } }
}); T.wrapS = T.wrapT = THREE.RepeatWrapping; return T; };
/** v = 0: el gancho, con el paisaje a toda velocidad (la estrella «vuela»); v = 1: la bandada se queda atrás bajo la tormenta */
export function tren20(M: Mundo, v: number) {
  const R = M.root, ZW = -1.25;
  paisaje(M, R, v === 1, () => 80);
  for (let i = -5; i < 5; i++) { ponerEscultura(R, 'paredz', i * 1.6, 0, ZW, 1, 0, { luz: 0.56, propia: 0.05, brillo: '#ffffff', pulido: 40 }); vidrio(R, 1.2, 0.88, i * 1.6 + 0.8, 1.36, ZW - 0.05); }
  const S = MOQUETA(); S.repeat.set(9, 3);
  const su = mesh(new THREE.PlaneGeometry(17, 5.4).rotateX(-PI / 2), lam('moquetaM20', () => ({ map: S })), false); su.position.set(0, 0, ZW + 2.7); su.receiveShadow = true; R.add(su);
  // techo con la tira de luz y el riel del pasillo
  caja(R, 17, 0.14, 5.4, lam('techo20', () => ({ color: '#eef2f8' })), 0, 2.70, ZW + 2.7);
  for (const z of [0.35, 1.35]) { const l = mesh(new THREE.BoxGeometry(17, 0.05, 0.22), glow('#fff4d8'), false); l.position.set(0, 2.70, ZW + z); R.add(l); halo(R, 0.9, 2.62, ZW + z + 0.05, '#fff0c8', 2.4, 0.18); }
  // paredes del fondo, con la puerta y el letrero luminoso de la velocidad
  for (const s of [-1, 1]) {
    caja(R, 0.12, 2.75, 5.4, lam('testero20', () => ({ color: '#d4dce8' })), s * 8.05, 0, ZW + 2.7);
    caja(R, 0.05, 2.1, 0.95, lam('puerta20', () => ({ color: '#0c50d0' })), s * 7.97, 0, ZW + 2.2);
    letrero(R, '180 MPH', s * 7.93, 2.36, ZW + 2.2, 1.5, 0.34, { fondo: '#14101c', tinta: '#ffb020', borde: '#707c8c', luz: true, yaw: -s * PI / 2 });
  }
  // asientos cara a cara con la mesa en medio, y más filas a los lados
  for (const [x, y] of [[-0.22, 1], [2.12, -1], [-2.05, -1], [-3.4, 1], [-5.0, 1], [3.95, 1], [5.5, 1]] as const) for (const z of [-0.58]) ponerEscultura(R, 'asientoz', x, 0, z, 1, (y * PI) / 2, { luz: 0.58, brillo: '#ffc8dc', pulido: 18 });
  const [mx, my, mz] = MESA20;
  caja(R, 0.98, 0.045, 0.98, lam('mesa20', () => ({ color: '#f4f0ea' })), mx, my - 0.045, mz - 0.10);
  caja(R, 1.02, 0.028, 1.02, lam('mesaB20', () => ({ color: '#e0487c' })), mx, my - 0.066, mz - 0.10);
  cil(R, 0.035, 0.045, my - 0.06, lam('mesaP20', () => ({ color: '#8a94a8' })), mx, (my - 0.06) / 2, mz - 0.10, 20);
  cil(R, 0.17, 0.20, 0.03, lam('mesaP20', () => ({ color: '#8a94a8' })), mx, 0.015, mz - 0.10, 28);
  if (v === 0) ventilador(M, R, mx + 0.36, my, mz - 0.02, 0.86, PI);
  // la bandada, atrás y con la lengua fuera
  if (v === 1) bandada(M, R, 26, (i, f): Ave | null => {
    const u = (f - E.s11b + 10) / 60;
    return { p: [9 - 19 * u + 7 * (hh(i, 1) - 0.5), 2.6 + 3.4 * hh(i, 2) + 0.25 * Math.sin(f * 0.13 + i), -10 - 7 * hh(i, 3)], k: 1.9, dir: 1, giro: 0.10 * Math.sin(f * 0.17 + i * 2), bate: 6.5 + 1.5 * hh(i, 4) };
  }, { expr: 'tired', tinte: '#c8ccdc' });
  polvillo(M, 26, [0.8, 1.4, -0.2], [3, 1.2, 0.9], '#fff0d0', 0.22);
  M.base = v ? { mundo: 0.84, figuras: 0.96 } : { mundo: 0.92, figuras: 1.0 };
  M.focos = [{ p: [0.9, 2.5, 0.1], r: 4.2, color: '#fff0d0', k: 0.42 }, { p: [0.8, 1.5, -1.0], r: 2.4, color: v ? '#a8b8e8' : '#bfe8ff', k: 0.45 }];
}
