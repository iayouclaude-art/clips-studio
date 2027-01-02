// Los lugares del vídeo 20 (30-12-2026), las palomas del tren bala: el vagón por dentro con el paisaje volando por la ventana, la azotea de
// Shanghái con el palomar y la pancarta, el campo de la suelta (camión de jaulas y arbusto sospechoso), el cielo de la bandada (con sol y con
// tormenta), el andén y el juzgado. Los muebles son esculturas (herramientas/figuras_palomas.py); lo que se mueve va con los cuadros de
// src/videos/palomas/tiempos.ts.
import * as THREE from 'three';
import { NOINK } from '../skill/ink';
import { ctex } from '../skill/paint';
import { INK } from '../skill/toon';
import { bandada, type Ave } from '../bandada';
import { BANDEJA20, CARTONES20, CRONO20, PLATOS20, PUERTA20, E, G as GOLPE, carrera20, di, entre, fin, trenAnden } from '../../videos/palomas/tiempos';
import { lamina, ponerEscultura, type OpcEscultura } from '../esculturas';
import type { Mundo } from './base';
import { caja, col, glow, halo, hh, lam, mesh } from './kit';
import { barra, cil, letrero, plano, rebote, suave, uno } from './londres';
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
const lamNube = (k: string, tinta: string, estela: number) => new THREE.MeshBasicMaterial({ map: NUBE20(k, tinta, estela), color: '#fbfbfb', transparent: true, alphaTest: 0.12, fog: false });
function paisaje(M: Mundo, R: THREE.Object3D, gris: boolean, v: (t: number) => number) {
  const capas = ([['cielo', -62, 150, 60, 10, 0.02], ['montes', -44, 130, 30, 6, 0.10], ['campos', -22, 74, 16, 2.6, 0.42], ['setos', -5.2, 34, 4.6, 0.55, 1]] as const).map(([n, z, w, h, y, k]) => {
    const T = FRANJA(n, gris).clone(); T.needsUpdate = true; T.wrapS = THREE.RepeatWrapping;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: T, transparent: n !== 'cielo', alphaTest: n === 'setos' ? 0 : n === 'cielo' ? 0 : 0.5, fog: false, depthWrite: n !== 'setos' }));
    m.position.set(0, y, z); m.layers.set(NOINK); m.renderOrder = n === 'setos' ? 2 : 0;
    R.add(m);
    return { T, w, k, m, y };
  });
  // la distancia recorrida se suma cuadro a cuadro para poder frenar
  const D: number[] = [0];
  for (let i = 1; i < 2400; i++) D.push(D[i - 1] + v((i - 0.5) / 30) / 30);
  M.anim.push((t) => { const f = Math.max(0, Math.min(2398, t * 30)), i = Math.floor(f), d = D[i] + (D[i + 1] - D[i]) * (f - i); capas.forEach(({ T, w, k }) => (T.offset.x = (((d * k) / w) % 1 + 1) % 1)); });
  return capas;
}
/** nubecita de dibujos con la estela de ir corriendo de lado: el motor solo desenfoca lo que mueve la cámara, y en el gancho va quieta */
const NUBE20 = (k: string, tinta: string, estela: number) => ctex('nubeg20' + k, 580, 320, (g) => {
  const B = [[104, 206, 60], [178, 150, 84], [276, 124, 100], [374, 160, 78], [430, 214, 52]] as const, N = document.createElement('canvas'), n = 22;
  N.width = 520; N.height = 320;
  const h = N.getContext('2d')!, todo = (e: number, c: string, dx = 0, dy = 0) => { h.fillStyle = c; for (const [x, y, r] of B) { h.beginPath(); h.arc(x + dx, y + dy, r + e, 0, 2 * PI); h.fill(); } h.beginPath(); h.roundRect(48 - e + dx, 176 - e + dy, 430 + 2 * e, 100 + 2 * e, 48 + e); h.fill(); };
  todo(11, tinta); todo(0, '#cfdefa');
  h.save(); h.beginPath(); for (const [x, y, r] of B) { h.moveTo(x + r, y); h.arc(x, y, r, 0, 2 * PI); } h.roundRect(48, 176, 430, 100, 48); h.clip(); todo(-4, '#ffffff', -4, -20); h.restore();
  g.globalCompositeOperation = 'lighter'; g.globalAlpha = 1 / n;
  for (let i = 0; i < n; i++) g.drawImage(N, 30 - estela / 2 + (estela * i) / (n - 1), 0);
});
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
  const PA = paisaje(M, R, v === 1, () => 80), wx = v ? 0 : -0.06;
  let cristal: THREE.Mesh | null = null;
  // un pilar y una escuadra tapan cada junta: el canto de los paneles brillaba en una raya blanca
  for (let i = -5; i < 5; i++) { ponerEscultura(R, 'paredz', i * 1.6 + wx, 0, ZW, 1, 0, { luz: 0.56, propia: 0.05, brillo: '#ffffff', pulido: 40 }); const g = vidrio(R, 1.2, 0.88, i * 1.6 + 0.8 + wx, 1.36, ZW - 0.05); if (i === 0) cristal = g;
    caja(R, 0.052, 2.70, 0.15, lam('pilar20', () => ({ color: '#d3dbe7' })), i * 1.6 + wx, 0, ZW + 0.02);
    caja(R, 0.052, 0.10, 0.52, lam('escuadra20', () => ({ color: '#9aa6bb' })), i * 1.6 + wx, 2.095, ZW + 0.235); }
  if (v === 0) {
    // el gancho parece un vuelo de verdad: por la ventanilla solo se ve cielo (el tren va por un viaducto) y unas nubes tapan el cartón;
    // cuando el zoom se abre, el campo sube a su sitio y las nubes se van
    const cielo = lamNube('c', INK, 46), mar = lamNube('m', '#7d93c8', 26), pon = (mat: THREE.Material, w: number, y: number, z: number) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w * 1.115, w * 0.615), mat); m.position.set(0, y, z); m.layers.set(NOINK); R.add(m); return m; };
    const LE = Array.from({ length: 10 }, (_, i) => pon(cielo, 0.42 + 0.40 * hh(i, 71), 1.12 + 1.15 * hh(i, 72), -9 - 0.05 * i));
    // el mar de nubes: una fila a la altura del pecho y otra delante, más baja y más rápida; [fila, x de salida, altura]
    const CE = Array.from({ length: 22 }, (_, i) => { const at = i < 12, w = at ? 0.54 + 0.14 * hh(i, 73) : 0.60 + 0.20 * hh(i, 73), y = (at ? 1.094 + 0.022 * hh(i, 74) : 1.012 + 0.03 * hh(i, 74)) - 0.2825 * w; return { m: pon(mar, w, y, (at ? -0.44 : -0.40) + 0.0008 * i), at, y, i: at ? i : i - 12 }; });
    M.anim.push((t) => {
      const f = t * 30, q = suave((f - E.s02 - 1) / 15), s = Math.max(0, f - E.s02) / 30;
      for (const c of PA) { const [a, b] = ({ 1: [-6, 0], 0.42: [-10, -1.7], 0.10: [-15, -1.6] } as Record<number, [number, number]>)[c.k] ?? [0, 0]; c.m.position.y = c.y + a + (b - a) * q; }
      if (cristal) cristal.visible = f > E.s02 + 6;
      LE.forEach((m, i) => { const u = (((i * 0.93 + 0.5 * hh(i, 75) - 2.7 * t) % 9.3) + 9.3) % 9.3; m.position.x = u - 3.4; });
      // al final suben un poco y tapan el cartón, que ya está detrás cuando el zoom se abre
      const sube = 0.03 * suave((f - E.s02 + 14) / 12);
      CE.forEach(({ m, at, y, i }) => { const v = at ? 0.9 : 1.2, L = at ? 1.92 : 2.2, u = (((i * (at ? 0.16 : 0.22) - v * Math.min(t, E.s02 / 30)) % L) + L) % L; m.position.x = 0.30 + u - v * s - 13 * s * s; m.position.y = y + sube + 0.010 * Math.sin(f * 0.21 + i * 1.7) - 0.6 * s * s; m.visible = f < E.s02 + 14; });
    });
  }
  const S = MOQUETA(); S.repeat.set(9, 3);
  const su = mesh(new THREE.PlaneGeometry(17, 5.4).rotateX(-PI / 2), lam('moquetaM20', () => ({ map: S })), false); su.position.set(0, 0, ZW + 2.7); su.receiveShadow = true; R.add(su);
  // techo con la tira de luz y el riel del pasillo
  caja(R, 17, 0.14, 5.4, lam('techo20', () => ({ color: '#eef2f8' })), 0, 2.70, ZW + 2.7).layers.set(NOINK); // sin tinta: el canto con la pared salía a rayitas; así lo perfila la pared entera
  for (const z of [0.35, 1.35]) { const l = mesh(new THREE.BoxGeometry(17, 0.05, 0.22), glow('#fff4d8'), false); l.position.set(0, 2.70, ZW + z); l.layers.set(NOINK); R.add(l); halo(R, 0.9, 2.62, ZW + z + 0.05, '#fff0c8', 2.4, 0.18); }
  // paredes del fondo, con la puerta y el letrero luminoso de la velocidad
  for (const s of [-1, 1]) {
    caja(R, 0.12, 2.75, 5.4, lam('testero20', () => ({ color: '#d4dce8' })), s * 8.05, 0, ZW + 2.7);
    caja(R, 0.05, 2.1, 0.95, lam('puerta20', () => ({ color: '#0c50d0' })), s * 7.97, 0, ZW + 2.2);
    letrero(R, '180 MPH', s * 7.93, 2.36, ZW + 2.2, 1.5, 0.34, { fondo: '#14101c', tinta: '#ffb020', borde: '#707c8c', luz: true, yaw: -s * PI / 2 });
  }
  // asientos cara a cara con la mesa en medio, y más filas a los lados
  for (const [x, y] of [[-0.22, 1], [2.12, -1], [-2.05, -1], [-3.4, 1], [-5.0, 1], [3.95, 1], [5.5, 1]] as const) for (const z of [-0.58]) ponerEscultura(R, 'asientoz', x, 0, z, 1, (y * PI) / 2, { luz: 0.58, brillo: '#ffc8dc', pulido: 18 });
  const [mx, my, mz] = MESA20;
  const mw = v ? 0 : 0.10;
  caja(R, 0.98 + mw, 0.045, 0.98, lam('mesa20', () => ({ color: '#f4f0ea' })), mx + mw / 2, my - 0.045, mz - 0.10);
  caja(R, 1.02 + mw, 0.028, 1.02, lam('mesaB20', () => ({ color: '#e0487c' })), mx + mw / 2, my - 0.066, mz - 0.10);
  cil(R, 0.035, 0.045, my - 0.06, lam('mesaP20', () => ({ color: '#8a94a8' })), mx, (my - 0.06) / 2, mz - 0.10, 20);
  cil(R, 0.17, 0.20, 0.03, lam('mesaP20', () => ({ color: '#8a94a8' })), mx, 0.015, mz - 0.10, 28);
  if (v === 0) {
    // girado hacia la cámara: de canto no se entendía que era un ventilador
    ventilador(M, R, mx + 0.45, my, mz - 0.06, 0.86, PI + 0.80);
    // el vaso de fideos: su vapor, soplado, son las «nubes» del gancho
    const X = 1.17, Z = -0.40, papel = lam('vasoF20', () => ({ color: '#fff6e6' })), rojo = lam('vasoR20', () => ({ color: '#e8322c' })), palo = lam('palillo20', () => ({ color: '#d89048' }));
    cil(R, 0.062, 0.046, 0.125, papel, X, my + 0.0625, Z, 28); cil(R, 0.0605, 0.0545, 0.052, rojo, X, my + 0.074, Z, 28).scale.set(1.02, 1, 1.02); cil(R, 0.066, 0.066, 0.010, papel, X, my + 0.127, Z, 28);
    for (let i = 0; i < 9; i++) { const a = i * 2.4, r = 0.012 + 0.030 * hh(i, 61), h = mesh(new THREE.TorusGeometry(0.018, 0.0055, 8, 16), lam('fideo20', () => ({ color: '#ffd878' })), false); h.position.set(X + r * Math.cos(a), my + 0.132, Z + r * Math.sin(a)); h.rotation.set(1.2 * hh(i, 62), i, 0.8 * hh(i, 63)); R.add(h); }
    for (const s of [0, 1]) barra(R, [X + 0.02 + 0.012 * s, my + 0.10, Z + 0.01], [X + 0.085 + 0.030 * s, my + 0.262, Z + 0.03], 0.0052, palo);
  }
  // la bandada, atrás y con la lengua fuera
  if (v === 1) bandada(M, R, 26, (i, f): Ave | null => {
    const u = (f - E.s11b + 10) / 60;
    return { p: [9 - 19 * u + 7 * (hh(i, 1) - 0.5), 2.6 + 3.4 * hh(i, 2) + 0.25 * Math.sin(f * 0.13 + i), -10 - 7 * hh(i, 3)], k: 1.9, dir: 1, giro: 0.10 * Math.sin(f * 0.17 + i * 2), bate: 6.5 + 1.5 * hh(i, 4) };
  }, { expr: 'tired', tinte: '#c8ccdc' });
  polvillo(M, 26, [0.8, 1.4, -0.2], [3, 1.2, 0.9], '#fff0d0', 0.22);
  M.base = v ? { mundo: 0.84, figuras: 0.96 } : { mundo: 0.92, figuras: 1.0 };
  M.focos = [{ p: [0.9, 2.5, 0.1], r: 4.2, color: '#fff0d0', k: 0.42 }, { p: [0.8, 1.5, -1.0], r: 2.4, color: v ? '#a8b8e8' : '#bfe8ff', k: 0.45 }];
}

// ================================================================================================ la ciudad a lo lejos
/** fachada con ventanas, unas encendidas y otras no (8 x 8 ventanas = 24 m) */
const VENTANAS = (c: string, luz: string, k: number) => { const T = ctex(`ventanas20${c}${luz}`, 256, 256, (g) => {
  g.fillStyle = c; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { g.fillStyle = hh(i * 8 + j, 9) < k ? luz : 'rgba(28,16,64,0.50)'; g.fillRect(i * 32 + 7, j * 32 + 8, 18, 17); }
}); T.wrapS = T.wrapT = THREE.RepeatWrapping; T.anisotropy = 8; return T; };
/** torres de pisos en una sola pieza: [x, z, ancho, fondo, alto] sobre y0 */
function torres(R: THREE.Object3D, L: readonly (readonly number[])[], y0: number, c: string, luz: string, k: number) {
  const P: number[] = [], U: number[] = [], N: number[] = [], I: number[] = [];
  const cara = (a: P3, b: P3, c1: P3, d: P3, n: P3, u: number, v: number) => { const i = P.length / 3; P.push(...a, ...b, ...c1, ...d); U.push(0, 0, u, 0, u, v, 0, v); for (let q = 0; q < 4; q++) N.push(...n); I.push(i, i + 1, i + 2, i, i + 2, i + 3); };
  for (const [x, z, w, d, h] of L) {
    const a = x - w / 2, b = x + w / 2, n = z - d / 2, f = z + d / 2, y = y0 + h, v = Math.max(1, Math.round(h / 3)) / 8, u = Math.max(1, Math.round(w / 3)) / 8, u2 = Math.max(1, Math.round(d / 3)) / 8;
    cara([a, y0, f], [b, y0, f], [b, y, f], [a, y, f], [0, 0, 1], u, v);
    cara([b, y0, f], [b, y0, n], [b, y, n], [b, y, f], [1, 0, 0], u2, v);
    cara([a, y0, n], [a, y0, f], [a, y, f], [a, y, n], [-1, 0, 0], u2, v);
    cara([a, y, f], [b, y, f], [b, y, n], [a, y, n], [0, 1, 0], 0.01, 0.01);
  }
  const G = new THREE.BufferGeometry();
  G.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); G.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); G.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); G.setIndex(I);
  const T = VENTANAS(c, luz, k);
  R.add(mesh(G, lam(`torres20${c}`, () => ({ map: T, emissive: '#ffffff', emissiveMap: T, emissiveIntensity: 0.18 })), false));
}
/** Shanghái al fondo: las dos agujas talladas, muchas torres y el río */
function shanghai(R: THREE.Object3D) {
  const Y = -62;
  for (const [x, z, k, y] of [[-78, -330, 34, 0.1], [96, -390, 40, -0.2], [-235, -430, 38, 0.3], [215, -350, 30, 0.4]] as const) ponerEscultura(R, 'torresz', x, Y, z, k, y, { luz: 0.55, propia: 0.16, brillo: '#ffd8c0', pulido: 20 });
  ponerEscultura(R, 'perlaz', 34, Y, -300, 30, 0, { luz: 0.6, propia: 0.18, brillo: '#ffe0f0', pulido: 30 });
  for (let s = 0; s < 3; s++) {
    const L: number[][] = [];
    for (let i = 0; i < 26; i++) { const x = -330 + 660 * ((i + 0.6 * hh(i, 30 + s)) / 26), z = -470 + s * 130 - 50 * hh(i, 33 + s); if (s === 2 && Math.abs(x) < 120 && hh(i, 40) < 0.7) continue; L.push([x, z, 14 + 16 * hh(i, 36 + s), 14 + 10 * hh(i, 39 + s), (s === 0 ? 70 : 36) + (s === 0 ? 90 : 46) * hh(i, 42 + s) ** 2]); }
    torres(R, L, Y, ['#8a5a9c', '#a8607c', '#c8705c'][s], ['#ffd890', '#ffe0a0', '#ffe8b0'][s], [0.42, 0.5, 0.55][s]);
  }
  const rio = mesh(new THREE.PlaneGeometry(1400, 900).rotateX(-PI / 2), lam('rio20', () => ({ color: '#b0648c', emissive: '#ff9a70', emissiveIntensity: 0.16 })), false); rio.position.set(0, Y - 0.5, -420); R.add(rio);
}

// ================================================================================================ la azotea
/** el palomar de la azotea, la mesa de los cartones y el montón del premio (tomas.ts) */
export const PALOMAR20: P3 = [-1.75, 0, -1.6], MESITA20: P3 = [0.55, 0.78, 0.1], PREMIO20: P3 = [0, 0, -0.6];
/** v = 0: día de la carrera, con la pancarta; 1: el premio; 2: la llegada, con la mesa de los cartones; 3: las cuentas, sin nada en medio */
export function azotea20(M: Mundo, v: number) {
  const R = M.root;
  piso(R, 'acera', -7.5, 7.5, -4.4, 6.5, { luz: 0.5, tinte: '#ffcdb0' });
  // murete con su remate, tuberías y la caja de la escalera
  for (const [w, d, x, z] of [[15.2, 0.34, 0, -4.5], [0.34, 11.2, -7.5, 1.0], [0.34, 11.2, 7.5, 1.0]] as const) { caja(R, w, 0.86, d, lam('murete20', () => ({ color: '#e08a5c' })), x, 0, z); caja(R, w + 0.12, 0.10, d + 0.12, lam('remate20', () => ({ color: '#fff0dc' })), x, 0.86, z); }
  caja(R, 2.8, 2.6, 2.4, lam('escalera20', () => ({ color: '#d8785a' })), 5.6, 0, -2.9); caja(R, 3.1, 0.14, 2.7, lam('remate20', () => ({ color: '#fff0dc' })), 5.6, 2.6, -2.9);
  caja(R, 0.98, 2.02, 0.06, lam('puertaA20', () => ({ color: '#2a8a9c' })), 5.2, 0, -1.68); const po = mesh(new THREE.SphereGeometry(0.045, 16, 12), col('#ffd23c'), false); po.position.set(4.86, 1.02, -1.62); R.add(po);
  shanghai(R);
  ponerEscultura(R, 'palomarz', PALOMAR20[0], 0, PALOMAR20[2], 1, 0.10, RICO);
  // con la pancarta, el depósito se aparta para no comérsela
  ponerEscultura(R, 'tanquez', v === 0 || v === 2 ? 4.9 : 3.5, 0, -3.3, 0.9, 0.3, { luz: 0.55, brillo: '#ffd8b0', pulido: 14 });
  // farolillos rojos y bombillas de lado a lado
  const PZ = lam('poste20', () => ({ color: '#6a3a58' }));
  for (const [x, z] of [[-6.6, -3.9], [6.6, -3.9], [-6.6, 3.6], [6.6, 3.6]] as const) cil(R, 0.05, 0.06, 3.9, PZ, x, 1.95, z, 14);
  for (const [z, y, n] of [[-3.9, 3.72, 9], [3.6, 3.72, 7]] as const) {
    if (v < 2 && z > 0) continue; // la cámara de la pancarta empieza por detrás de esta cuerda (salía una banda oscura) y en la del dinero asomaba media borla
    const p = (u: number): P3 => [-6.6 + 13.2 * u, y - 0.72 * (1 - (2 * u - 1) ** 2), z];
    for (let i = 0; i < 24; i++) barra(R, p(i / 24), p((i + 1) / 24), 0.012, PZ);
    for (let i = 0; i < n; i++) { const q = p((i + 0.5) / n); ponerEscultura(R, 'farol', q[0], q[1] - 0.62, q[2], 0.42, 0.7 * i, { luz: 0.6, propia: 0.34, brillo: '#ffd0a0', pulido: 26 }); halo(R, q[0], q[1] - 0.36, q[2] + 0.1, '#ff7a50', 1.3, 0.42); }
  }
  // macetas a los pies del murete
  for (const [x, z, k] of [[-5.6, -3.9, 1], [-4.7, -4.0, 0.8], [0.9, -4.0, 0.9], [1.8, -3.95, 1.1], [6.3, 0.6, 1.1], [6.4, 1.7, 0.9]] as const) {
    cil(R, 0.22 * k, 0.15 * k, 0.32 * k, lam('maceta20', () => ({ color: '#c8502c' })), x, 0.16 * k, z, 20);
    for (let i = 0; i < 9; i++) { const a = i * 2.4, r = 0.10 + 0.10 * hh(i, 5), h = mesh(new THREE.SphereGeometry(0.13 * k, 12, 9), lam(`mata20${i % 3}`, () => ({ color: ['#2f9a48', '#48b83c', '#1f7a44'][i % 3] }))); h.position.set(x + r * k * Math.cos(a), (0.42 + 0.20 * hh(i, 6)) * k, z + r * k * Math.sin(a)); R.add(h); }
  }
  if (v === 0) {
    ponerEscultura(R, 'pancz', 1.5, 0, -2.75, 1, -0.05, RICO);
    for (const [x, z] of [[2.9, -1.0], [3.7, -0.6]] as const) cesta(R, x, z);
  }
  if (v === 1) {
    // el premio: montaña de billetes con la copa encima, que cae de golpe con la palabra
    const G = new THREE.Group(); G.position.set(...PREMIO20); R.add(G);
    ponerEscultura(G, 'montonz', 0, 0, 0, 1.25, 0.3, { luz: 0.62, propia: 0.10, brillo: '#e8ffd0', pulido: 18 });
    const C = ponerEscultura(G, 'copaz', 0, 1.275, 0, 1.0, 0, { luz: 0.7, propia: 0.16, brillo: '#fff4c0', pulido: 70 });
    const h = halo(R, PREMIO20[0], 1.9, PREMIO20[2] - 0.3, '#ffe070', 5, 0);
    M.anim.push((t) => { const f = t * 30 - GOLPE.premio, q = f < 0 ? 0 : 1 - Math.exp(-f * 0.42) * Math.cos(f * 0.62); G.visible = f >= -0.5; G.scale.setScalar(Math.max(0.001, q)); C.position.y = 1.275 + (f < 0 ? 0 : 0.5 * Math.exp(-f * 0.16) * Math.abs(Math.cos(f * 0.30))); C.rotation.y = 0.35 * Math.sin(t * 1.3); (h.material as THREE.SpriteMaterial).opacity = f < 0 ? 0 : 0.42 + 0.5 * Math.exp(-f * 0.2); });
    M.focos.push({ p: [0, 2.2, 0.6], r: 4.2, color: '#ffe080', k: 0.5 });
  }
  if (v === 2) {
    const [x, y, z] = MESITA20;
    caja(R, 2.3, 0.07, 0.82, lam('tabla20', () => ({ color: '#c8864a' })), x, y - 0.07, z);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) caja(R, 0.08, y - 0.07, 0.08, lam('pata20', () => ({ color: '#8a4a2a' })), x + sx * 1.04, 0, z + sz * 0.30);
    caja(R, 2.34, 0.24, 0.02, lam('faldon20', () => ({ color: '#e2342e' })), x, y - 0.27, z + 0.41);
    ponerEscultura(R, 'pancz', 1.46, 0, -2.95, 1, -0.05, RICO);
    CARTONES20.forEach((cx, i) => cartonLeche(M, cx, y, z + 0.06, i));
    M.focos.push({ p: [x, 1.15, 0.9], r: 2.3, color: '#fff0dc', k: 0.42 });
  }
  if (v === 3) for (const [x, z] of [[-3.7, 0.4], [3.9, -0.3]] as const) cesta(R, x, z);
  if (v === 3) { bombilla(M, 0.13, 2.10, 0.72, GOLPE.idea, E.s08); pizarra(M, 0.46, 1.98, -0.30); }
  if (v === 4) {
    // el cronómetro gigante: las agujas corren cada vez más y se vuelve loco justo cuando echa humo
    const G = new THREE.Group(); G.position.set(CRONO20[0], 0, CRONO20[2]); R.add(G); ponerEscultura(G, 'cronoz', 0, 0, 0, 1, 0, RICO);
    const eje = new THREE.Group(); eje.position.set(0, 1.02, 0.155); G.add(eje);
    const AG = lam('aguja20', () => ({ color: '#e2342e' })), ag = mesh(new THREE.BoxGeometry(0.030, 0.40, 0.014), AG, false), cola = mesh(new THREE.BoxGeometry(0.044, 0.11, 0.014), AG, false), eje2 = mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.034, 28), lam('eje20', () => ({ color: '#2a1f3c' })), false);
    ag.position.y = 0.17; cola.position.y = -0.055; eje2.rotation.x = PI / 2; eje.add(ag, cola, eje2);
    const luz = halo(R, CRONO20[0], 1.02, CRONO20[2] + 0.35, '#ff7a3c', 1.9, 0);
    M.anim.push((t) => { const f = t * 30 - GOLPE.humo, g = f < 0 ? f * 0.10 : f * 0.62; eje.rotation.z = -g; const k = f < 0 ? 0 : 0.35 + 0.65 * Math.exp(-f * 0.07); G.rotation.z = k * 0.045 * Math.sin(f * 1.9); G.position.y = k * 0.030 * Math.abs(Math.sin(f * 1.25)); (luz.material as THREE.SpriteMaterial).opacity = f < 0 ? 0 : 0.30 + 0.14 * Math.sin(f * 0.8); });
  }
  polvillo(M, 34, [0, 2, 0], [6, 2, 4], '#ffd8a0', 0.35);
  M.base = { mundo: 0.92, figuras: 0.98 };
  M.focos = [...M.focos, { p: [PALOMAR20[0], 2.2, PALOMAR20[2] + 1.9], r: 4.6, color: '#ffc080', k: 0.42 }, { p: [1.0, 3.0, -2.2], r: 5.2, color: '#ff9a70', k: 0.40 }, { p: [0.5, 1.8, 2.4], r: 5, color: '#ffc8b0', k: 0.30 }];
}
/** pizarra de las cuentas en su caballete: PALOMA + RELOJ = ¡TREN?!, un dibujo con cada golpe de la voz. Sin cifras: solo lo que se puede probar */
const CUENTA20 = (n: number) => ctex(`cuenta20${n}`, 1280, 640, (g) => {
  const c = g.createLinearGradient(0, 0, 1280, 640); c.addColorStop(0, '#2f6a52'); c.addColorStop(1, '#1f4a3c'); g.fillStyle = c; g.fillRect(0, 0, 1280, 640);
  for (let i = 0; i < 42; i++) { g.strokeStyle = `rgba(255,255,255,${0.02 + 0.03 * hh(i, 1)})`; g.lineWidth = 10 + 26 * hh(i, 2); g.beginPath(); const x = 1280 * hh(i, 3), y = 640 * hh(i, 4); g.moveTo(x, y); g.lineTo(x + 180 * (hh(i, 5) - 0.3), y + 60 * (hh(i, 6) - 0.5)); g.stroke(); }
  g.lineCap = 'round'; g.lineJoin = 'round'; const T = (col1: string, w: number, P: [number, number][], cierra = false, rel = '') => { g.beginPath(); P.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); if (cierra) g.closePath(); if (rel) { g.fillStyle = rel; g.fill(); } g.strokeStyle = col1; g.lineWidth = w; g.stroke(); };
  const curva = (P: [number, number][]) => { const o: [number, number][] = []; for (let i = 0; i < P.length; i++) { const a = P[(i - 1 + P.length) % P.length], b = P[i], c2 = P[(i + 1) % P.length], d = P[(i + 2) % P.length]; for (let k = 0; k < 8; k++) { const u = k / 8, u2 = u * u, u3 = u2 * u; o.push([0, 1].map((j) => 0.5 * (2 * b[j] + (c2[j] - a[j]) * u + (2 * a[j] - 5 * b[j] + 4 * c2[j] - d[j]) * u2 + (3 * b[j] - a[j] - 3 * c2[j] + d[j]) * u3)) as [number, number]); } } return o; };
  const tx = (s: string, x: number, y: number, h: number, col1: string) => { g.font = `900 ${h}px Outfit, Arial, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = col1; g.fillText(s, x, y); };
  if (n >= 1) { // la paloma
    T('#ffffff', 13, curva([[70, 360], [150, 330], [220, 250], [268, 190], [318, 178], [348, 214], [336, 268], [300, 330], [240, 396], [150, 410]]), true, 'rgba(255,255,255,0.16)');
    T('#ffffff', 11, [[346, 206], [392, 222], [344, 238]], true, '#ffd23c'); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(308, 214, 13, 0, 7); g.fill();
    T('#8fe0ff', 12, curva([[140, 350], [190, 312], [262, 316], [230, 366], [170, 384]]), true); for (const x of [196, 234]) T('#ffb0a0', 11, [[x, 400], [x - 6, 462], [x + 24, 462]]);
  }
  if (n >= 2) { // más reloj
    tx('+', 446, 318, 170, '#ffe27a'); g.strokeStyle = '#ffffff'; g.lineWidth = 15; g.beginPath(); g.arc(610, 330, 112, 0, 7); g.stroke(); T('#ffffff', 14, [[610, 216], [610, 178]]); T('#ffffff', 16, [[576, 170], [644, 170]]);
    T('#ff8a7a', 14, [[610, 330], [610, 254]]); T('#ff8a7a', 14, [[610, 330], [668, 362]]); for (let k = 0; k < 12; k++) { const a = (k / 12) * 2 * PI; T('#ffffff', 7, [[610 + 92 * Math.cos(a), 330 + 92 * Math.sin(a)], [610 + 102 * Math.cos(a), 330 + 102 * Math.sin(a)]]); }
  }
  if (n >= 3) { // igual a… un tren
    tx('=', 772, 318, 170, '#ffe27a'); T('#ffffff', 14, curva([[1226, 398], [1224, 300], [1130, 236], [1010, 224], [872, 224], [866, 300], [866, 398], [1050, 404]]), true, 'rgba(255,255,255,0.18)');
    T('#ff8a7a', 16, [[876, 352], [1216, 352]]); for (const x of [908, 976, 1044]) T('#8fe0ff', 11, [[x, 262], [x + 44, 262], [x + 44, 304], [x, 304]], true); T('#8fe0ff', 11, [[1118, 258], [1176, 300], [1118, 304]], true);
    T('#ffffff', 10, [[850, 430], [1244, 430]]); for (const y of [262, 312, 362]) T('#ffffff', 8, [[826 - (y % 3) * 10, y], [850, y]]);
    tx('?!', 1050, 124, 160, '#ffd23c'); g.strokeStyle = '#ff5a4a'; g.lineWidth = 13; g.beginPath(); g.ellipse(1046, 330, 226, 154, -0.05, 0.3, 6.9); g.stroke();
  }
});
function pizarra(M: Mundo, x: number, y: number, z: number) {
  const G = new THREE.Group(); G.position.set(x, 0, z); M.root.add(G);
  const MA = lam('caballete20', () => ({ color: '#b8743a' })), W = 2.30, H = 1.15, mat = lam('pizarra20', () => ({ map: CUENTA20(0) }));
  const T = new THREE.Group(); T.position.y = y; G.add(T);
  caja(T, W + 0.16, H + 0.16, 0.06, MA, 0, -0.08, -0.04); const p = mesh(new THREE.PlaneGeometry(W, H), mat, false); p.position.set(0, H / 2, 0.026); T.add(p);
  caja(T, W * 0.8, 0.05, 0.12, MA, 0, -0.10, 0.05); caja(T, 0.16, 0.035, 0.035, lam('tiza20', () => ({ color: '#ffffff' })), -0.4, -0.05, 0.07); caja(T, 0.20, 0.06, 0.07, lam('borrador20', () => ({ color: '#e2342e' })), 0.5, -0.05, 0.07);
  for (const s of [-1, 1]) barra(G, [s * 0.86, 0, 0.16], [s * 0.70, y + 0.10, -0.02], 0.035, MA); barra(G, [0, 0, -0.70], [0, y + H, -0.08], 0.032, MA);
  M.anim.push((t) => {
    const f = t * 30; G.visible = f >= E.s14 - 0.5 && f < E.s14b - 0.5; if (!G.visible) return;
    let n = 0; for (const g of GOLPE.cuentas) if (f >= g) n++;
    const m = CUENTA20(n); if (mat.map !== m) mat.map = m;
    const k = n ? f - GOLPE.cuentas[n - 1] : 99; T.rotation.z = 0.030 * Math.exp(-k * 0.22) * Math.sin(k * 1.1); T.scale.setScalar(1 + 0.05 * Math.exp(-k * 0.30) * Math.cos(k * 0.7));
  });
}
/** cuatro puntos → un cuadrilátero con su normal */
const cuad = (a: P3, b: P3, c: P3, d: P3) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([...a, ...b, ...c, ...a, ...c, ...d], 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1], 2)); g.computeVertexNormals(); return g; };
/** cara del cartón: manchas de vaca, franja azul con MILK y una rendija por la que miran dos ojos */
const CARA20 = (tipo: 'ojos' | 'parpadeo' | 'vacio' | 'lado') => ctex(`carton20${tipo}`, 400, 600, (g) => {
  g.fillStyle = tipo === 'lado' ? '#d4e2f4' : '#ffffff'; g.fillRect(0, 0, 400, 600);
  g.fillStyle = '#2c2440'; for (const [x, y, a, b, r] of [[70, 520, 92, 58, 0.4], [340, 560, 80, 52, -0.3], [330, 300, 62, 44, 0.5], [10, 330, 50, 70, 0]]) { g.beginPath(); g.ellipse(x, y, a, b, r, 0, 2 * PI); g.fill(); }
  g.fillStyle = tipo === 'lado' ? '#2f6ad0' : '#3f8cf0'; g.fillRect(0, 0, 400, 236); g.fillStyle = '#ffd23c'; g.fillRect(0, 236, 400, 24);
  if (tipo === 'lado') return;
  g.font = '900 134px Outfit, Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 26; g.strokeStyle = INK; g.strokeText('MILK', 200, 126); g.fillStyle = '#ffffff'; g.fillText('MILK', 200, 126);
  g.fillStyle = '#ffffff'; g.beginPath(); g.roundRect(66, 334, 268, 124, 40); g.fill(); g.fillStyle = '#1c1430'; g.beginPath(); g.roundRect(80, 346, 240, 100, 32); g.fill();
  if (tipo !== 'vacio') for (const x of [146, 254]) {
    if (tipo === 'ojos') { g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(x, 396, 40, 42, 0, 0, 2 * PI); g.fill(); g.fillStyle = INK; g.beginPath(); g.arc(x + 9, 400, 19, 0, 2 * PI); g.fill(); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(x + 15, 392, 7, 0, 2 * PI); g.fill(); }
    else { g.strokeStyle = '#ffffff'; g.lineWidth = 12; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - 32, 396); g.quadraticCurveTo(x, 414, x + 32, 396); g.stroke(); }
  }
});
/** un cartón de leche en la mesa: cerrado tiembla y mira; con su palabra se abre y saca su puesto en una escarapela */
function cartonLeche(M: Mundo, x: number, y: number, z: number, i: number) {
  const W = 0.23, H = 0.345, D = 0.20, P = 0.095, G = new THREE.Group(), fA = GOLPE.corcho[i]; G.position.set(x, y, z); G.rotation.y = [0.10, 0.04, -0.04, -0.10][i]; M.root.add(G);
  const ojos = CARA20('ojos'), par = CARA20('parpadeo'), sin = CARA20('vacio'), cara = lam(`caraC20${i}`, () => ({ map: ojos, emissive: '#ffffff', emissiveMap: ojos, emissiveIntensity: 0.20 })), lado = lam('ladoC20', () => ({ map: CARA20('lado') })), TAPA = lam('tapaC20', () => ({ color: '#eaf3fc', side: THREE.DoubleSide })), DEN = lam('dentroC20', () => ({ color: '#2a3a62', side: THREE.DoubleSide }));
  const cuerpo = mesh(new THREE.BoxGeometry(W, H, D), [lado, lado, TAPA, TAPA, cara, lado]); cuerpo.position.y = H / 2; G.add(cuerpo);
  const [w, d] = [W / 2, D / 2], cer = new THREE.Group(), abi = new THREE.Group(); G.add(cer, abi);
  // cerrado: tejadillo a dos aguas con su cresta
  cer.add(mesh(cuad([-w, H, d], [w, H, d], [w, H + P, 0.008], [-w, H + P, 0.008]), TAPA), mesh(cuad([w, H, -d], [-w, H, -d], [-w, H + P, -0.008], [w, H + P, -0.008]), TAPA));
  for (const s of [-1, 1]) cer.add(mesh(cuad([s * w, H, d], [s * w, H, -d], [s * (w - 0.022), H + P, -0.006], [s * (w - 0.022), H + P, 0.006]), DEN));
  const cresta = mesh(new THREE.BoxGeometry(W + 0.004, 0.044, 0.018), lam('crestaC20', () => ({ color: '#3f8cf0' }))); cresta.position.y = H + P + 0.018; cer.add(cresta);
  // abierto: las cuatro solapas hacia fuera
  abi.add(mesh(cuad([-w, H, d], [w, H, d], [w + 0.012, H + 0.045, d + 0.088], [-w - 0.012, H + 0.045, d + 0.088]), TAPA), mesh(cuad([-w, H, -d], [w, H, -d], [w + 0.012, H + 0.092, -d - 0.040], [-w - 0.012, H + 0.092, -d - 0.040]), TAPA));
  for (const s of [-1, 1]) abi.add(mesh(cuad([s * w, H, d], [s * w, H, -d], [s * (w + 0.082), H + 0.052, -d + 0.02], [s * (w + 0.082), H + 0.052, d - 0.02]), TAPA));
  const fondo = mesh(new THREE.PlaneGeometry(W - 0.01, D - 0.01), DEN, false); fondo.rotation.x = -PI / 2; fondo.position.y = H + 0.004; abi.add(fondo);
  // la escarapela del puesto, en su palito
  const esc = new THREE.Group(); esc.position.set(0, H - 0.02, 0.0); G.add(esc); const palo = mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.17, 10), lam('palito20', () => ({ color: '#f4e2c0' })), false); palo.position.y = 0.085; esc.add(palo);
  const T = ctex(`puesto20${i}`, 320, 320, (g) => {
    const c = [['#ffc81e', '#fff0a0'], ['#b8c4d8', '#f2f6ff'], ['#d8823c', '#ffc890'], ['#ff5aa0', '#ffc0dc']][i]; g.translate(160, 160);
    for (const [r, k] of [[156, INK], [146, c[0]]] as const) { g.fillStyle = k; g.beginPath(); for (let a = 0; a <= 72; a++) { const an = (a / 72) * 2 * PI, q = r * (0.93 + 0.07 * Math.cos(an * 12)); g.lineTo(q * Math.cos(an), q * Math.sin(an)); } g.closePath(); g.fill(); }
    g.fillStyle = INK; g.beginPath(); g.arc(0, 0, 104, 0, 2 * PI); g.fill(); g.fillStyle = c[1]; g.beginPath(); g.arc(0, 0, 95, 0, 2 * PI); g.fill();
    g.font = '900 158px Outfit, Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = INK; g.fillText(String(i + 1), 0, 10);
  });
  const flor = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.24), new THREE.MeshBasicMaterial({ map: T, transparent: true, alphaTest: 0.5, side: THREE.DoubleSide })); flor.position.set(0, 0.205, 0.012); flor.layers.set(NOINK); esc.add(flor);
  M.anim.push((t) => {
    const f = t * 30, ab = f >= fA, k = f - fA; cer.visible = !ab; abi.visible = ab; esc.visible = ab;
    // tiembla a tirones mientras espera, más cuanto más cerca está su palabra
    const tir = Math.max(0, Math.sin(f * 0.115 + i * 1.9)) ** 3, ner = ab ? 0 : 0.35 + 0.65 * Math.exp(-Math.max(0, fA - f) / 16);
    G.rotation.z = ab ? 0.05 * Math.exp(-k * 0.16) * Math.sin(k * 0.9) : 0.052 * tir * ner * Math.sin(f * 1.35 + i);
    const ap = ab ? 1 + 0.16 * Math.exp(-k * 0.28) * Math.cos(k * 0.8) : fA - f < 5 ? 1 - 0.13 * (1 - (fA - f) / 5) : 1; G.scale.set(1 / Math.sqrt(ap), ap, 1 / Math.sqrt(ap));
    const m = ab ? sin : Math.floor(f + i * 23) % 47 < 4 ? par : ojos; if (cara.map !== m) { cara.map = m; cara.emissiveMap = m; }
    const q = k < 4 ? 0 : 1 - Math.exp(-(k - 4) * 0.36) * Math.cos((k - 4) * 0.62); esc.scale.setScalar(Math.max(0.001, q)); esc.rotation.z = 0.10 * Math.sin(k * 0.24 + i) * Math.exp(-Math.max(0, k) * 0.03);
  });
}
/** la bombilla de la idea: sale de golpe con la palabra, se balancea y echa rayitos */
function bombilla(M: Mundo, x: number, y: number, z: number, f0: number, f1: number) {
  const G = new THREE.Group(); G.position.set(x, y, z); M.root.add(G);
  const V = lam('vidrio20', () => ({ color: '#ffe23a', emissive: '#ffb800', emissiveIntensity: 0.55 })), ME = lam('casquillo20', () => ({ color: '#b8c0d0' }));
  const pera = mesh(new THREE.LatheGeometry([[0, 0.262], [0.05, 0.255], [0.088, 0.228], [0.106, 0.185], [0.104, 0.142], [0.084, 0.098], [0.054, 0.064], [0.046, 0.040]].map(([r, h]) => new THREE.Vector2(r, h)).reverse(), 36), V, false); G.add(pera);
  for (let i = 0; i < 3; i++) { const q = mesh(new THREE.TorusGeometry(0.043 - 0.003 * i, 0.011, 10, 24), ME, false); q.rotation.x = PI / 2; q.position.y = 0.030 - 0.020 * i; G.add(q); }
  const pie = mesh(new THREE.SphereGeometry(0.026, 16, 10), lam('pie20', () => ({ color: '#4a4456' })), false); pie.position.y = -0.030; G.add(pie);
  const RA = glow('#fff3a0'), rayos = Array.from({ length: 7 }, (_, i) => { const b = mesh(new THREE.CapsuleGeometry(0.012, 0.062, 4, 10), RA, false), a = -0.62 * PI + (i / 6) * 1.24 * PI; b.position.set(0.185 * Math.sin(a), 0.17 + 0.185 * Math.cos(a), 0); b.rotation.z = -a; G.add(b); return b; });
  const h = halo(M.root, x, y + 0.17, z - 0.06, '#ffe060', 0.95, 0);
  M.anim.push((t) => {
    const f = t * 30 - f0, on = f >= 0 && t * 30 < f1, q = 1 - Math.exp(-f * 0.42) * Math.cos(f * 0.66);
    G.visible = on; h.visible = on; if (!on) return;
    G.scale.setScalar(Math.max(0.01, q)); G.rotation.z = 0.10 * Math.sin(f * 0.21); G.position.y = y + 0.016 * Math.sin(f * 0.17);
    rayos.forEach((b, i) => b.scale.setScalar(0.75 + 0.35 * Math.sin(f * 0.55 + i * 1.7)));
    (h.material as THREE.SpriteMaterial).opacity = 0.55 * Math.min(1, f / 3) + 0.4 * Math.exp(-f * 0.25);
  });
}
/** cesta de mimbre de llevar palomas, con dos asomadas */
function cesta(R: THREE.Object3D, x: number, z: number) {
  const T = ctex('mimbre20', 256, 128, (g) => { g.fillStyle = '#c88a3c'; g.fillRect(0, 0, 256, 128); for (let j = 0; j < 8; j++) for (let i = 0; i < 16; i++) { g.fillStyle = (i + j) % 2 ? '#e8b060' : '#a86a28'; g.beginPath(); g.ellipse(i * 16 + 8, j * 16 + 8, 8.6, 5.4, 0, 0, 7); g.fill(); } });
  T.wrapS = T.wrapT = THREE.RepeatWrapping;
  caja(R, 0.92, 0.42, 0.52, lam('cesta20', () => ({ map: T })), x, 0, z); caja(R, 0.98, 0.06, 0.58, lam('cestaB20', () => ({ color: '#8a5420' })), x, 0.42, z);
  for (const s of [-1, 1]) barra(R, [x + s * 0.3, 0.46, z], [x + s * 0.16, 0.66, z], 0.022, lam('cestaB20', () => ({ color: '#8a5420' })));
  barra(R, [x - 0.16, 0.66, z], [x + 0.16, 0.66, z], 0.022, lam('cestaB20', () => ({ color: '#8a5420' })));
}

// ================================================================================================ el campo de la suelta
/** el camión, el arbusto y la mesa de la cena (tomas.ts) */
export const CAMION20: P3 = [0, 0, -2.6], ARBUSTO20: P3 = [6.3, 0, -1.9], CENA20: P3 = [6.1, 0.46, 0.35];
/** v = 0: el camión de las jaulas y el arbusto sospechoso; v = 1: la cena delante del arbusto */
export function campo20(M: Mundo, v: number) {
  const R = M.root;
  piso(R, 'cespedr', -60, 60, -46, 24, { luz: 0.5 });
  lamina(R, 'sendero', [-60, 60], [0, 2.4], 1, 1, (u, w) => [u, 0.012, 2.1 - w], { luz: 0.5 });
  // colinas de bancales, árboles y postes
  for (const [x, z, r, k, c] of [[-46, -72, 46, 0.30, '#7cc848'], [30, -82, 60, 0.26, '#68b83e'], [96, -70, 44, 0.34, '#86d050'], [-110, -80, 56, 0.32, '#5aa838']] as const) { const m = mesh(new THREE.SphereGeometry(r, 48, 20, 0, 2 * PI, 0, PI / 2), lam('colina20' + c, () => ({ color: c })), false); m.scale.y = k; m.position.set(x, -0.6, z); R.add(m); }
  for (let i = 0; i < 26; i++) { const x = -48 + 96 * hh(i, 51), z = -20 - 20 * hh(i, 52), k = 2.2 + 1.6 * hh(i, 53); cil(R, 0.16 * k * 0.5, 0.22 * k * 0.5, k, lam('tronco20', () => ({ color: '#8a5228' })), x, k / 2, z, 10); for (const [a, b, c1, r] of [[0, 1.25, 0, 0.62], [-0.45, 0.98, 0.1, 0.46], [0.46, 1.02, 0.05, 0.48]]) { const h = mesh(new THREE.SphereGeometry(r * k, 18, 13), lam(`copa20${i % 3}`, () => ({ color: ['#3cae3c', '#2c9440', '#5cc83c'][i % 3] }))); h.position.set(x + a * k, b * k, z + c1 * k); R.add(h); } }
  ponerEscultura(R, 'arbustoz', ARBUSTO20[0], 0, ARBUSTO20[2], 1, -0.06, { luz: 0.58, brillo: '#e8ffc0', pulido: 12 });
  // plantado en la copa, torcido: el cartel de la estaca siempre salía cortado
  { const T = new THREE.Group(); T.position.set(ARBUSTO20[0] - 0.10, 1.86, ARBUSTO20[2] + 0.10); T.rotation.z = -0.055; R.add(T); for (const s of [-1, 1]) cil(T, 0.030, 0.034, 0.66, lam('estaca20', () => ({ color: '#b8743a' })), s * 0.46, 0.30, -0.04, 12); letrero(T, 'JUST A BUSH', 0, 0.66, 0.02, 1.62, 0.46, { fondo: '#ffe9b8', tinta: '#c8321e', borde: '#a8602c', luz: true }); }
  if (v === 0) {
    const [x, , z] = CAMION20;
    ponerEscultura(R, 'camionz', x, 0, z, 1, 0, LACA);
    // la pared de rejas gira hacia arriba con «open!»
    const G = new THREE.Group(); G.position.set(x - 0.86, 3.02, z + 1.14); R.add(G);
    ponerEscultura(G, 'rejaz', 0, 0, 0, 1, 0, ACE);
    M.anim.push((t) => { const f = t * 30 - GOLPE.abre, q = f < 0 ? 0 : Math.min(1, f / 5); G.rotation.x = -1.95 * suave(q) * (1 + (f > 5 ? 0.06 * Math.exp(-(f - 5) * 0.2) * Math.sin((f - 5) * 0.9) : 0)); });
    // el cartel de la distancia
    for (const s of [-1, 1]) cil(R, 0.05, 0.05, 2.3, lam('posteC20', () => ({ color: '#e8e0d0' })), -5.0 + s * 0.8, 1.15, -0.9, 14);
    letrero(R, 'SHANGHAI', -5.0, 1.95, -0.84, 2.3, 0.50, { fondo: '#1a9a52', tinta: '#ffffff', borde: '#ffffff', luz: true });
    letrero(R, '400+ MILES', -5.0, 1.42, -0.84, 2.3, 0.50, { fondo: '#1a9a52', tinta: '#ffe04a', borde: '#ffffff', luz: true });
    // la salida: el cartel «START» con su banderín de cuadros, al lado del camión
    for (const s of [-1, 1]) cil(R, 0.035, 0.035, 2.5, lam('posteC20', () => ({ color: '#e8e0d0' })), 2.9 + s * 0.42, 1.25, -0.66, 14);
    letrero(R, 'START', 2.9, 2.28, -0.60, 1.06, 0.42, { fondo: '#ea3a30', tinta: '#ffffff', borde: '#ffffff', luz: true });
    const cu = ctex('cuadros20', 512, 64, (g) => { for (let i = 0; i < 16; i++) for (let j = 0; j < 2; j++) { g.fillStyle = (i + j) % 2 ? '#1c1430' : '#ffffff'; g.fillRect(i * 32, j * 32, 32, 32); } });
    const ti = mesh(new THREE.PlaneGeometry(1.06, 0.13), lam('cuadrosM20', () => ({ map: cu, side: THREE.DoubleSide }))); ti.position.set(2.9, 2.00, -0.60); R.add(ti);
    // las de dentro de las jaulas y la estampida hacia la cámara
    bandada(M, R, 58, (i, f): Ave | null => {
      const c = i % 5, r = Math.floor(i / 5) % 3, x0 = x - 1.72 - 0.86 + 0.86 * c, y0 = 1.12 + 0.70 * r, z0 = z + 0.55;
      const s = f - GOLPE.abre - 2 - 13 * hh(i, 61);
      if (s < 0) return i < 15 ? { p: [x0, y0 + 0.02 * Math.sin(f * 0.4 + i * 2), z0], k: 0.92, dir: i % 2 ? 1 : -1, bate: 0.6 + hh(i, 60) } : null;
      const u = s / 30, a = 5.4 + 3.6 * hh(i, 62);
      return { p: [x0 + (hh(i, 63) - 0.42) * 5.2 * u * (1 + u), y0 + (0.5 + 3.4 * hh(i, 64)) * u * (0.7 + u), z0 + a * u * (1 + 1.1 * u)], k: 1, dir: hh(i, 63) > 0.42 ? 1 : -1, giro: (hh(i, 65) - 0.4) * 0.5, bate: 6 + 2 * hh(i, 66) };
    });
  } else {
    // mesa bajita con mantel de cuadros, platos de maíz y una vela en un botijo
    const [x, y, z] = CENA20;
    const T = ctex('mantel20', 256, 256, (g) => { g.fillStyle = '#fff6ec'; g.fillRect(0, 0, 256, 256); g.fillStyle = 'rgba(226,52,60,0.62)'; for (let i = 0; i < 4; i++) { g.fillRect(i * 64, 0, 32, 256); g.fillRect(0, i * 64, 256, 32); } });
    T.wrapS = T.wrapT = THREE.RepeatWrapping; const T2 = T.clone(); T2.needsUpdate = true; T2.repeat.set(5, 1.6);
caja(R, 2.88, 0.27, 0.93, lam('mesad20', () => ({ color: '#f6c9c4' })), x, y - 0.285, z);
    const ta = mesh(new THREE.PlaneGeometry(2.96, 0.99).rotateX(-PI / 2), lam('manteltop20', () => ({ map: T2 }))); ta.position.set(x, y, z); ta.receiveShadow = true; R.add(ta);
    // la caída del mantel, con sus pliegues y el bajo ondulado; los cuadros siguen los de arriba
    const caida = (w: number, cx: number, cz: number, yaw: number) => {
      const G = new THREE.PlaneGeometry(w, 0.32, 150, 5), P = G.attributes.position, U = G.attributes.uv;
      for (let i = 0; i < P.count; i++) { const px = P.getX(i), b = (0.16 - P.getY(i)) / 0.32, o = Math.sin(px * 19 + 0.7 * Math.sin(px * 5)); U.setXY(i, (px + w / 2) / 0.592, 1 - (b * 0.32) / 0.592); P.setZ(i, 0.024 * o * b + 0.006 * b); P.setY(i, P.getY(i) - 0.016 * o * b * b); }
      G.computeVertexNormals();
      const m = mesh(G, lam('mantelc20', () => ({ map: T, side: THREE.DoubleSide }))); m.position.set(x + cx, y - 0.16, z + cz); m.rotation.y = yaw; R.add(m);
    };
    caida(2.96, 0, 0.495, 0); caida(0.99, 1.48, 0, PI / 2); caida(0.99, -1.48, 0, -PI / 2);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) caja(R, 0.08, y - 0.2, 0.08, lam('pata20', () => ({ color: '#8a4a2a' })), x + sx * 1.3, 0, z + sz * 0.36);
    for (let i = 0; i < 4; i++) {
      const px = PLATOS20[i] + 0.04; cil(R, 0.19, 0.15, 0.03, lam('plato20', () => ({ color: '#eaf4ff' })), px + 0.10, y + 0.015, z + 0.22, 28);
      for (let j = 0; j < 22; j++) { const a = j * 2.4, r = 0.022 * Math.sqrt(j), g = mesh(new THREE.SphereGeometry(0.021, 8, 6), col(j % 3 ? '#ffc21e' : '#ffdc50'), false); g.scale.set(1, 0.8, 1.25); g.position.set(px + 0.10 + r * Math.cos(a), y + 0.045 + 0.018 * Math.max(0, 3 - Math.sqrt(j)), z + 0.22 + r * Math.sin(a)); R.add(g); }
    }
    ponerEscultura(R, 'camionz', -7.2, 0, -7.5, 1, 0.5, LACA);
  }
  polvillo(M, 30, [v ? 6 : 0, 1.6, 0], [6, 1.6, 3], '#fff4c0', 0.3);
  M.base = { mundo: 0.96, figuras: 1.0 };
  M.focos = v ? [{ p: [CENA20[0], 1.4, 1.2], r: 3.6, color: '#fff0c0', k: 0.3 }] : [{ p: [ARBUSTO20[0], 1.6, 0.6], r: 3.4, color: '#fff0a0', k: 0.28 }];
}

// ================================================================================================ el cielo de la bandada
/** el cartel «SHANGHAI →», clavado en una nube: las tomas encuadran a las cuatro tramposas delante de él */
export const CARTEL20 = { x: 1.0, y: 0.62, z: -1.9, k: 0.86 } as const;
/** nubes esculpidas [cuál, x, y, z, tamaño, giro]; todas se van despacio hacia atrás, como si las siguiéramos nosotros */
type Nube = readonly ['nubez' | 'nubez2', number, number, number, number, number];
const NUBES_DIA: Nube[] = [
  ['nubez2', -2.7, -2.9, -0.4, 1.25, 0.25], ['nubez', 3.4, -3.5, -1.2, 1.45, -0.5], ['nubez', 5.2, 4.3, -9, 2.1, 0.4], ['nubez', -5.6, -4.4, -8, 2.4, 0.9],
  ['nubez2', 4.4, -5.0, -9, 2.6, -0.3], ['nubez', -9, 5.5, -20, 4.4, 0.3], ['nubez', -14, -7, -28, 5.6, 1.2], ['nubez2', 2, 10.5, -32, 6.0, -0.1], ['nubez', 17, -6.5, -34, 6.4, -0.6],
  ['nubez2', -25, 2, -46, 8.5, 0.2], ['nubez', 27, 10, -50, 9, 0.5], ['nubez2', 5, -9, -48, 9, 0], ['nubez', -9, 16, -60, 10, 0.7],
];
const NUBES_TORMENTA: Nube[] = [
  // el techo: panzas oscuras justo encima
  ['nubez2', -2.6, 2.75, -3.6, 1.55, 0.2], ['nubez', 2.7, 2.95, -4.6, 1.6, -0.4], ['nubez', -5.4, 4.0, -8.5, 2.9, 0.7], ['nubez2', 4.8, 4.4, -10, 3.3, 0.1], ['nubez', 0.2, 6.6, -14, 4.2, 0.3], ['nubez2', -11, 7, -20, 5.6, -0.2], ['nubez', 13, 8, -22, 5.6, 0.9],
  // el mar de nubes de abajo
  ['nubez', -2.6, -4.7, -3.0, 1.7, 0.5], ['nubez2', 2.4, -4.4, -4.0, 1.9, -0.2], ['nubez2', -6.5, -5.6, -9, 3.2, 0.3], ['nubez', 5.8, -6.8, -10, 3.4, -0.8], ['nubez', -0.6, -8.0, -15, 4.8, 0.2], ['nubez2', -14, -7.4, -22, 6.4, 0.1], ['nubez2', 13, -7.0, -24, 6.6, -0.1],
  ['nubez', -24, -8.5, -36, 9, 0.6], ['nubez', 3, -9.5, -34, 9, 1.4], ['nubez', 26, -9, -40, 10, 0.2],
];
/** el rayo, en zigzag y con una rama; crece hacia abajo desde y = 0 */
const RAYO20 = () => { const s = new THREE.Shape(); ([[0.10, 0], [-0.34, -1.55], [-0.02, -1.50], [-0.62, -3.05], [-0.26, -2.98], [-0.98, -5.2], [0.12, -2.62], [-0.20, -2.70], [0.40, -1.22], [0.06, -1.26], [0.52, 0]] as const).forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); return s; };
/** v = 0: todas hacia donde manda la flecha (cuatro no: van en tomas.ts); v = 1: la tormenta */
export function cielo20(M: Mundo, v: number) {
  const R = M.root, gris = v === 1;
  const N = gris ? NUBES_TORMENTA : NUBES_DIA, t0 = (gris ? E.s11 : E.s09b) / 30, va = gris ? 2.6 : 0.55;
  const G = new THREE.Group(); R.add(G);
  for (const [q, x, y, z, k, a] of N) {
    // de cerca, moradas y oscuras; de lejos se funden con el horizonte encendido
    const u = suave(uno(-z / 30)), tinte = gris ? `#${new THREE.Color('#6a50a8').lerp(new THREE.Color('#c86a94'), u).getHexString()}` : undefined;
    ponerEscultura(G, q, x, y, z, k, a, { luz: gris ? 0.30 : 0.60, propia: gris ? 0.05 : 0.10, tinte, brillo: '#ffffff', pulido: 6, sombra: false });
  }
  M.anim.push((t) => { G.position.x = -va * (t - t0); });
  if (!gris) {
    // el campo, muy abajo
    const sue = mesh(new THREE.PlaneGeometry(1600, 900).rotateX(-PI / 2), lam('campoAlto20', () => ({ map: (() => { const T = ctex('parcelas20', 1024, 1024, (g) => {
      for (let i = 0; i < 12; i++) for (let j = 0; j < 12; j++) { g.fillStyle = ['#5cb83c', '#8ed84c', '#e2cc4c', '#3f9c3a'][Math.floor(4 * hh(i * 12 + j, 6))]; g.fillRect(i * 85.4, j * 85.4, 85.4, 85.4); g.fillStyle = 'rgba(255,255,255,0.10)'; for (let k = 0; k < 6; k++) g.fillRect(i * 85.4 + 4, j * 85.4 + 8 + k * 14, 77, 4); }
      g.strokeStyle = '#2f7a34'; g.lineWidth = 5; for (let i = 0; i <= 12; i++) { g.beginPath(); g.moveTo(i * 85.4, 0); g.lineTo(i * 85.4, 1024); g.stroke(); g.beginPath(); g.moveTo(0, i * 85.4); g.lineTo(1024, i * 85.4); g.stroke(); }
    }); T.wrapS = T.wrapT = THREE.RepeatWrapping; T.repeat.set(4, 2.2); T.anisotropy = 12; return T; })() })), false);
    sue.position.set(0, -58, -260); R.add(sue);
    // el cartel y su nube, quietos: son los únicos que no se mueven del sitio
    ponerEscultura(R, 'nubez', CARTEL20.x - 0.25, CARTEL20.y - 1.78, CARTEL20.z - 0.25, 1.02, 0.15, { luz: 0.60, propia: 0.10, brillo: '#ffffff', pulido: 6 });
    ponerEscultura(R, 'flechaz', CARTEL20.x, CARTEL20.y, CARTEL20.z, CARTEL20.k, 0.10, { luz: 0.62, propia: 0.10, brillo: '#fff4d8', pulido: 30 }).rotation.z = 0.05;
    // la bandada: todas hacia la derecha, unas por delante del cartel y otras por detrás
    const Q = GOLPE.vuelta;
    bandada(M, R, 72, (i, f): Ave | null => {
      const s = (f - E.s09b) / 30, fila = i % 9, col1 = Math.floor(i / 9);
      const z = -2.9 - 7.0 * hh(i, 4), an = 1 + 0.10 * (-z - 2.9);
      const x = an * (-5.4 + 1.55 * col1 + 0.9 * hh(i, 2)) + 2.6 * s + 3.0 * Math.max(0, (f - Q) / 30) ** 1.6, y = an * (-2.7 + 0.80 * fila + 0.5 * hh(i, 3));
      return { p: [x, y + 0.10 * Math.sin(f * 0.16 + i), z], k: 1.25 + 0.45 * hh(i, 9), dir: 1, giro: 0.10 * Math.sin(f * 0.13 + i * 1.7) + 0.06, bate: 5 + 1.6 * hh(i, 5) };
    });
  } else {
    // contra el viento: suben y bajan sin avanzar, y alguna sale despedida hacia atrás dando vueltas
    bandada(M, R, 30, (i, f): Ave | null => {
      const s = (f - E.s11) / 30, z = -0.9 - 5.5 * hh(i, 4), an = 1 + 0.13 * (-z - 0.9);
      const x = an * (-2.9 + 1.12 * (i % 6) + 0.7 * hh(i, 2)) + 0.35 * Math.sin(f * 0.11 + i * 2), y = an * (-2.35 + 1.05 * Math.floor(i / 6) + 0.5 * hh(i, 3)) + 0.28 * Math.sin(f * 0.19 + i);
      const fuera = i % 4 === 2 ? Math.max(0, s - 0.15 - 0.9 * hh(i, 8)) : 0;
      return { p: [x - 11 * fuera ** 1.3, y + 2.2 * fuera, z], k: 1.45 + 0.35 * hh(i, 9), dir: 1, giro: 0.32 + 0.22 * Math.sin(f * 0.23 + i * 1.3) + 5.5 * fuera, bate: 8.5 + 2 * hh(i, 5) };
    }, { expr: 'scared', tinte: '#d8c8ee' });
    // lluvia de lado: rayas que cruzan la pantalla (finas de cerca, para que no parezcan barrotes)
    const n = 300, LL = new THREE.InstancedMesh(new THREE.PlaneGeometry(1.0, 0.012), new THREE.MeshBasicMaterial({ color: '#e4dcff', transparent: true, opacity: 0.50, depthWrite: false, side: THREE.DoubleSide }), n), q = new THREE.Matrix4(), e = new THREE.Euler(), es = new THREE.Vector3();
    LL.frustumCulled = false; LL.layers.set(NOINK); R.add(LL);
    M.anim.push((t) => { for (let i = 0; i < n; i++) { const z = 2.6 - 13 * hh(i, 13) ** 0.8, d = 5.4 - z, an = 3.5 + 1.5 * d, u = (hh(i, 11) + t * (24 + 10 * hh(i, 12)) / an) % 1, k = 0.35 + 0.16 * d; LL.setMatrixAt(i, q.makeRotationFromEuler(e.set(0, 0, 0.42)).scale(es.set(k, k, 1)).setPosition(an * (0.5 - u), -5 + 10 * hh(i, 14) - 0.45 * an * (u - 0.5), z)); } LL.instanceMatrix.needsUpdate = true; });
    // el relámpago: cae entre las nubes, detrás de la protagonista, y enciende el cielo entero
    const ray = mesh(new THREE.ShapeGeometry(RAYO20()), glow('#fff8c8'), false); ray.position.set(1.05, 3.1, -3.0); ray.scale.set(1.15, 1.0, 1); ray.layers.set(NOINK); R.add(ray);
    // los dos de cerca, por delante de la panza de las nubes (si no, el resplandor las corta en redondo); el grande, detrás de todas
    const luzR = [halo(R, 0.62, 1.12, -1.35, '#ffe9a0', 5.6, 0), halo(R, 0.08, -1.25, -1.35, '#ffd0ff', 3.6, 0), halo(R, -4, 11, -62, '#e8d8ff', 120, 0)];
    M.anim.push((t) => {
      const f = t * 30 - GOLPE.rayo, k = f < 0 || f > 10 ? 0 : f < 2 ? 1 : f < 3 ? 0.25 : f < 5 ? 0.9 : 0.9 * (1 - (f - 5) / 5);
      ray.visible = f >= 0 && f < 6 && !(f >= 2 && f < 3); ray.scale.x = f >= 3 ? -1.05 : 1.15;
      luzR.forEach((h, i) => { (h.material as THREE.SpriteMaterial).opacity = k * [0.8, 0.6, 0.7][i]; });
      M.base.mundo = 0.80 + 0.55 * k; M.base.figuras = 0.96 + 0.16 * k;
    });
  }
  M.base = gris ? { mundo: 0.80, figuras: 0.96 } : { mundo: 1.0, figuras: 1.0 };
}

// ================================================================================================ el andén
/** dónde está el morro del tren y la puerta (tomas.ts) */
export const TREN20 = { x: -3.6, y: -0.62, z: -2.05 } as const;
/** lo que se ve por la puerta abierta: el vestíbulo con su luz cálida, la barra amarilla, un asiento rojo y el escalón a rayas */
const VESTIBULO20 = () => ctex('vestibulo20', 440, 1000, (g) => {
  const L = (w: number) => { g.lineWidth = w; g.strokeStyle = INK; g.lineJoin = 'round'; g.lineCap = 'round'; };
  const F = g.createLinearGradient(0, 0, 0, 820); F.addColorStop(0, '#fff6d8'); F.addColorStop(0.55, '#ffe2a0'); F.addColorStop(1, '#f2b765'); g.fillStyle = F; g.fillRect(0, 0, 440, 1000);
  // techo con su tubo de luz, y las paredes del pasillo en fuga
  g.fillStyle = '#ffd98a'; g.beginPath(); g.moveTo(0, 0); g.lineTo(440, 0); g.lineTo(330, 120); g.lineTo(110, 120); g.closePath(); g.fill(); L(6); g.stroke();
  g.fillStyle = '#fffdf2'; g.beginPath(); g.moveTo(90, 26); g.lineTo(350, 26); g.lineTo(300, 84); g.lineTo(140, 84); g.closePath(); g.fill(); L(5); g.stroke();
  for (const s of [0, 1]) { const X = (x: number) => (s ? 440 - x : x); g.fillStyle = s ? '#eda95a' : '#f8c678'; g.beginPath(); g.moveTo(X(0), 0); g.lineTo(X(110), 120); g.lineTo(X(110), 740); g.lineTo(X(0), 900); g.closePath(); g.fill(); L(6); g.stroke(); }
  // la ventanilla de enfrente, con cielo
  g.beginPath(); g.roundRect(150, 200, 140, 210, 34); g.fillStyle = '#7fd0ff'; g.fill(); L(9); g.stroke(); g.fillStyle = '#ffffff'; for (const [x, y, q] of [[190, 330, 22], [216, 318, 28], [246, 332, 22]]) { g.beginPath(); g.arc(x, y, q, 0, 2 * PI); g.fill(); }
  // moqueta y asiento
  g.fillStyle = '#2b3f9c'; g.beginPath(); g.moveTo(110, 740); g.lineTo(330, 740); g.lineTo(440, 900); g.lineTo(440, 1000); g.lineTo(0, 1000); g.lineTo(0, 900); g.closePath(); g.fill(); L(6); g.stroke();
  g.beginPath(); g.roundRect(20, 430, 104, 330, 30); g.fillStyle = '#e3264e'; g.fill(); L(9); g.stroke(); g.beginPath(); g.roundRect(34, 444, 76, 70, 18); g.fillStyle = '#ffffff'; g.fill(); L(6); g.stroke();
  // barra para agarrarse
  L(30); g.beginPath(); g.moveTo(376, 96); g.lineTo(376, 880); g.stroke(); g.lineWidth = 18; g.strokeStyle = '#ffd21e'; g.stroke();
  // escalón de rayas
  g.fillStyle = '#ffd21e'; g.fillRect(0, 936, 440, 64); g.fillStyle = '#2c2240'; for (let x = -60; x < 460; x += 64) { g.beginPath(); g.moveTo(x, 1000); g.lineTo(x + 34, 936); g.lineTo(x + 64, 936); g.lineTo(x + 30, 1000); g.closePath(); g.fill(); }
  L(8); g.strokeRect(0, 936, 440, 80);
});
/** la hoja corredera de la puerta, con el hueco redondo de la ventanilla de verdad (se ve al dueño a través) */
function hojaPuerta20(R: THREE.Object3D) {
  const G = new THREE.Group(); R.add(G);
  const rr = (p: THREE.Path, x: number, y: number, w: number, h: number, q: number) => { p.moveTo(x + q, y); p.lineTo(x + w - q, y); p.absarc(x + w - q, y + q, q, -PI / 2, 0, false); p.lineTo(x + w, y + h - q); p.absarc(x + w - q, y + h - q, q, 0, PI / 2, false); p.lineTo(x + q, y + h); p.absarc(x + q, y + h - q, q, PI / 2, PI, false); p.lineTo(x, y + q); p.absarc(x + q, y + q, q, PI, 1.5 * PI, false); return p; };
  const chapa = (w: number, h: number, x: number, y: number, q: number, hueco: [number, number, number, number, number], d: number, z: number, mat: THREE.Material) => { const s = rr(new THREE.Shape(), x, y, w, h, q) as THREE.Shape; s.holes.push(rr(new THREE.Path(), ...hueco)); const m = mesh(new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.008, bevelSegments: 2, curveSegments: 10 }), mat, false); m.position.z = z; G.add(m); };
  const HU: [number, number, number, number, number] = [-0.30, 0.98, 0.60, 0.88, 0.13];
  chapa(0.86, 2.02, -0.43, 0, 0.07, HU, 0.030, 0, lam('hojaB20', () => ({ color: '#ffffff', emissive: '#ffffff', emissiveIntensity: 0.20 })));
  chapa(0.70, 0.98, -0.35, 0.93, 0.17, [-0.285, 0.995, 0.57, 0.85, 0.12], 0.016, 0.034, lam('hojaG20', () => ({ color: '#8fa0c0' })));
  caja(G, 0.86, 0.30, 0.012, lam('hojaA20', () => ({ color: '#1a7cff', emissive: '#1a7cff', emissiveIntensity: 0.22 })), 0, 0.53, 0.040); caja(G, 0.86, 0.085, 0.012, lam('hojaR20', () => ({ color: '#ff1a30', emissive: '#ff1a30', emissiveIntensity: 0.30 })), 0, 0.405, 0.040); caja(G, 0.86, 0.10, 0.012, lam('hojaG20', () => ({ color: '#8fa0c0' })), 0, 0.02, 0.040);
  caja(G, 0.045, 0.26, 0.035, lam('tirador20', () => ({ color: '#ffd21e' })), -0.385, 1.02, 0.045);
  for (const [x, l] of [[-0.19, 0.22], [-0.13, 0.13]]) { const b = mesh(new THREE.PlaneGeometry(0.022, l), glow('#ffffff'), false); b.position.set(x, 1.68, 0.02); b.rotation.z = -0.55; b.layers.set(NOINK); G.add(b); }
  return G;
}
/** v = 0: el tren va a salir; v = 1: el que nunca llega, con telarañas y el caracol que lo adelanta */
export function anden20(M: Mundo, v: number) {
  const R = M.root, zB = 0.0;
  // andén con su raya amarilla de botones, el foso de la vía y la pared del fondo
  piso(R, 'marmolr', -26, 26, zB - 0.35, 9, { luz: 0.52, tinte: v ? '#d8c8f0' : '#fff4e8' });
  caja(R, 52, 0.02, 0.34, lam('raya20', () => ({ color: '#ffd21e' })), 0, 0.0, zB + 0.16);
  const bo = new THREE.InstancedMesh(new THREE.SphereGeometry(0.03, 8, 5), lam('raya20', () => ({ color: '#ffd21e' })), 520), q = new THREE.Matrix4(); for (let i = 0; i < 520; i++) bo.setMatrixAt(i, q.makeScale(1, 0.5, 1).setPosition(-26 + 0.2 * Math.floor(i / 2), 0.02, zB + (i % 2 ? 0.08 : 0.24))); R.add(bo);
  caja(R, 52, 1.1, 0.3, lam('canto20', () => ({ color: '#8a90a8' })), 0, -1.1, zB - 0.5);
  const vi = mesh(new THREE.PlaneGeometry(52, 4.6).rotateX(-PI / 2), lam('balasto20', () => ({ color: '#7c7488' })), false); vi.position.set(0, -1.08, zB - 2.8); R.add(vi);
  for (const z of [-1.35, -2.75]) caja(R, 52, 0.14, 0.08, lam('carril20', () => ({ color: '#d8dce8' })), 0, -1.02, zB + z);
  for (let i = 0; i < 70; i++) caja(R, 0.26, 0.06, 2.4, lam('traviesa20', () => ({ color: '#a8a2b0' })), -26 + 0.75 * i, -1.08, zB - 2.05);
  pared(R, 'andenc', [-26, zB - 5.1], [26, zB - 5.1], 4.4, { luz: 0.55, tinte: v ? '#c0a8e8' : '#ffffff' }, 0, 0);
  // las columnas, fuera de la vista: la del medio tapaba al dueño en las dos tomas
  for (let i = -4; i <= 3; i++) { if (i === 0 && !v) continue; cil(R, 0.14, 0.16, 4.4, lam('columna20', () => ({ color: v ? '#8a7ac0' : '#f4f6fc' })), i * 5.2 + 2.6, 2.2, zB + 2.6, 24); for (const s of [-1, 1]) barra(R, [i * 5.2 + 2.6, 3.6, zB + 2.6], [i * 5.2 + 2.6 + s * 1.3, 4.36, zB + 2.6], 0.05, lam('columna20', () => ({ color: v ? '#8a7ac0' : '#f4f6fc' }))); }
  caja(R, 52, 0.22, 6.4, lam('marquesina20', () => ({ color: v ? '#4a3a78' : '#dfe8f6' })), 0, 4.4, zB + 2.6);
  for (let i = -5; i <= 5; i++) { const l = mesh(new THREE.BoxGeometry(2.6, 0.06, 0.2), glow(v ? '#ffd8a0' : '#ffffff'), false); l.position.set(i * 4.2, 4.36, zB + 1.5); R.add(l); if (!v || i % 3 === 0) halo(R, i * 4.2, 4.2, zB + 1.55, v ? '#ffb870' : '#ffffff', 3, 0.25); }
  if (v === 0) {
    // el tren, con el morro a la derecha: tiembla un poco y arranca cuando se cierran las puertas
    const G = new THREE.Group(); G.position.set(TREN20.x, TREN20.y, zB + TREN20.z); R.add(G);
    ponerEscultura(G, 'trenbala', 4.95, 0, 0, 1, 0, { luz: 0.6, brillo: '#ffffff', pulido: 60 });
    for (let i = 1; i <= 4; i++) ponerEscultura(G, 'vagonz', -5.0 * i, 0, 0, 1, 0, { luz: 0.6, brillo: '#ffffff', pulido: 60 });
    for (const [x, s] of [[9.72, 1], [9.72, -1]] as const) halo(G, x, 0.98, s * 0.8 + 0.1, '#fff4c8', 1.5, 0.8);
    // la puerta: el vestíbulo iluminado sobre la puerta esculpida, el letrero de destino encima y la hoja, que corre por fuera
    const D = new THREE.Group(); G.add(D); D.position.set(PUERTA20.x - TREN20.x, PUERTA20.y - TREN20.y - 0.02, -TREN20.z);
    const ve = mesh(new THREE.PlaneGeometry(0.90, 2.04), lam('vestibuloM20', () => ({ map: VESTIBULO20(), emissive: '#ffffff', emissiveMap: VESTIBULO20(), emissiveIntensity: 0.42 })), false); ve.position.set(0, 1.02, PUERTA20.z + 0.055); D.add(ve);
    for (const s of [-1, 1]) caja(D, 0.05, 2.08, 0.05, lam('marcoP20', () => ({ color: '#5a6788' })), s * 0.465, 0, PUERTA20.z + 0.055);
    caja(D, 0.98, 0.06, 0.06, lam('marcoP20', () => ({ color: '#5a6788' })), 0, 2.03, PUERTA20.z + 0.055);
    letrero(D, 'SHANGHAI', 0, 2.25, PUERTA20.z + 0.10, 1.04, 0.27, { fondo: '#1c1830', tinta: '#ffb52e', borde: '#5a6788', luz: true });
    halo(D, 0, 1.1, PUERTA20.z + 0.12, '#ffdf9a', 2.2, 0.30);
    const hoja = hojaPuerta20(D);
    // la bandeja de los cartones, que va en las manos del dueño
    const B = new THREE.Group(); R.add(B); caja(B, 0.78, 0.030, 0.20, lam('bandeja20', () => ({ color: '#ff5a3c' })), 0, -0.030, 0); for (const s of [-1, 1]) { caja(B, 0.78, 0.055, 0.022, lam('bandeja20', () => ({ color: '#ff5a3c' })), 0, -0.030, s * 0.10); caja(B, 0.022, 0.055, 0.20, lam('bandeja20', () => ({ color: '#ff5a3c' })), s * 0.39, -0.030, 0); }
    M.anim.push((t) => {
      const f = t * 30, c = carrera20(f), dx = trenAnden(f);
      G.position.x = TREN20.x + dx + (dx ? 0.010 * Math.sin(f * 1.7) : 0); G.position.y = TREN20.y + 0.006 * Math.sin(f * 2.3);
      hoja.position.set(0.88 * (1 - rebote((f - GOLPE.cierra + 6) / 7)), 0, PUERTA20.z + 0.315);
      B.position.set(c[0], c[1] + BANDEJA20.y, c[2] + BANDEJA20.z);
    });
  } else {
    const pk = 0.80, py = 1.62, pz = zB - 0.12;
    ponerEscultura(R, 'panelz', 0.0, py, pz, pk, 0, { luz: 0.66, propia: 0.30, brillo: '#ffe0b0', pulido: 20 });
    for (const x of [-1.15, 1.15]) cil(R, 0.045, 0.045, py + 0.12, lam('columna20', () => ({ color: '#8a7ac0' })), x, (py + 0.12) / 2 - 0.1, pz, 14);
    ponerEscultura(R, 'bancotubo', -0.06, 0, zB + 1.32, 1, 0, { luz: 0.55, propia: 0.06 });
    // cuatro lamas que tapan «DELAYED»: dicen «ON TIME» hasta que la voz dice «late», y caen una detrás de otra
    const lama = ctex('ontime20', 440, 96, (g) => { g.fillStyle = '#1f3d44'; g.fillRect(0, 0, 440, 96); g.fillStyle = '#7dff9a'; g.font = '66px Cabina'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('ON TIME', 220, 52); });
    const LA = [0, 1, 2, 3].map((j) => { const q = new THREE.Group(); q.position.set(0.78 * pk, py + (1.18 - 0.305 * j + 0.115) * pk, pz + 0.166 * pk); const m = mesh(new THREE.BoxGeometry(1.36 * pk, 0.232 * pk, 0.012), [0, 1, 2, 3].map(() => lam('lamaC20', () => ({ color: '#16282e' }))).concat([lam('lamaM20', () => ({ map: lama, emissive: '#ffffff', emissiveMap: lama, emissiveIntensity: 0.55 })), lam('lamaC20', () => ({ color: '#16282e' }))]), false); m.position.y = -0.116 * pk; q.add(m); R.add(q); return q; });
    M.anim.push((t) => LA.forEach((q, j) => { const u = uno((t * 30 - GOLPE.panel - 3 * j) / 6); q.rotation.x = 1.5 * u * u; q.visible = u < 1; }));
    halo(R, 0.0, 2.5, zB + 0.3, '#ffb060', 4.6, 0.34);
    // el caracol con su dorsal cruza por delante, mucho más deprisa que el tren
    const C = new THREE.Group(); R.add(C);
    ponerEscultura(C, 'caracolz', 0, 0, 0, 0.72, 0, { luz: 0.62, brillo: '#ffffff', pulido: 40 });
    M.anim.push((t) => { const u = (t * 30 - GOLPE.caracol) / 30; C.position.set(-2.0 + 1.05 * u, 0.01, zB + 2.35); C.scale.set(1 + 0.07 * Math.sin(u * 9), 1 - 0.05 * Math.sin(u * 9), 1); });
  }
  polvillo(M, 30, [0, 2, 1], [7, 1.8, 2.4], v ? '#ffd0a0' : '#ffffff', 0.25);
  M.base = v ? { mundo: 0.74, figuras: 0.95 } : { mundo: 0.95, figuras: 1.0 };
  M.focos = v ? [{ p: [0.2, 2.6, 1.0], r: 4.6, color: '#ffc080', k: 0.6 }, { p: [0, 1.0, 2.6], r: 3.6, color: '#ffd0a8', k: 0.45 }] : [{ p: [1, 2.6, 1.6], r: 6, color: '#fff4e0', k: 0.3 }];
}

// ================================================================================================ el juzgado
/** el mazo del juez: gira desde el puño (tomas.ts pone la mano) */
export const MAZO20: P3 = [0.68, 1.74, -1.93];
/** el retrato que preside la sala: una paloma con peluca y golilla de juez */
const RETRATO20 = () => ctex('retrato20', 480, 600, (g) => {
  const ci = (x: number, y: number, r: number, c: string, w = 7, ry = r) => { g.beginPath(); g.ellipse(x, y, r, ry, 0, 0, 2 * PI); g.fillStyle = c; g.fill(); if (w) { g.lineWidth = w; g.strokeStyle = INK; g.stroke(); } };
  const po = (P: number[][], c: string, w = 7) => { g.beginPath(); P.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fillStyle = c; g.fill(); if (w) { g.lineWidth = w; g.lineJoin = 'round'; g.strokeStyle = INK; g.stroke(); } };
  const F = g.createRadialGradient(240, 230, 40, 240, 300, 420); F.addColorStop(0, '#5a8a6a'); F.addColorStop(1, '#173a34'); g.fillStyle = F; g.fillRect(0, 0, 480, 600);
  // toga y golilla
  g.beginPath(); g.moveTo(20, 620); g.bezierCurveTo(20, 440, 120, 400, 240, 396); g.bezierCurveTo(360, 400, 460, 440, 460, 620); g.closePath(); g.fillStyle = '#2c2240'; g.fill(); g.lineWidth = 9; g.strokeStyle = INK; g.stroke();
  g.fillStyle = '#4a3a68'; g.beginPath(); g.moveTo(70, 600); g.bezierCurveTo(80, 470, 130, 430, 190, 418); g.lineTo(150, 600); g.closePath(); g.fill();
  // cuello tornasolado
  const N = g.createLinearGradient(0, 300, 0, 440); N.addColorStop(0, '#9cb0d8'); N.addColorStop(0.4, '#2fb59a'); N.addColorStop(0.8, '#8a5ad0'); N.addColorStop(1, '#7a8cc0');
  g.beginPath(); g.moveTo(168, 290); g.bezierCurveTo(150, 380, 140, 410, 150, 436); g.lineTo(330, 436); g.bezierCurveTo(338, 400, 326, 350, 312, 290); g.closePath(); g.fillStyle = N; g.fill(); g.lineWidth = 8; g.strokeStyle = INK; g.stroke();
  for (const [x, a] of [[216, 0.16], [264, -0.16]] as const) { g.save(); g.translate(x, 420); g.rotate(a); g.beginPath(); g.roundRect(-26, 0, 52, 120, 10); g.fillStyle = '#ffffff'; g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke(); g.restore(); }
  // cabeza, pico y ojo severo
  ci(244, 216, 104, '#a8b8dc', 9);
  po([[334, 206], [430, 246], [336, 266]], '#ffb45a', 8); g.lineWidth = 5; g.beginPath(); g.moveTo(338, 238); g.lineTo(424, 246); g.stroke(); ci(346, 212, 18, '#ffffff', 6, 13);
  ci(284, 208, 42, '#ffe9c0', 7); ci(284, 208, 32, '#ff8a3c', 0); ci(296, 212, 17, '#1a1020', 0); ci(302, 205, 6, '#ffffff', 0);
  po([[236, 160], [336, 184], [332, 204], [238, 184]], '#6a7cac', 7);
  // peluca de rizos: el casco y tres filas de rulos
  g.beginPath(); g.moveTo(326, 140); g.bezierCurveTo(300, 70, 160, 60, 128, 170); g.bezierCurveTo(112, 240, 118, 330, 128, 400); g.lineTo(208, 400); g.bezierCurveTo(196, 330, 204, 260, 226, 190); g.bezierCurveTo(250, 160, 290, 150, 326, 140); g.closePath(); g.fillStyle = '#f6f2ea'; g.fill(); g.lineWidth = 9; g.strokeStyle = INK; g.stroke();
  for (const [x, y, r] of [[300, 128, 26], [252, 116, 28], [202, 126, 28], [160, 158, 28], [138, 206, 28], [192, 188, 26], [130, 258, 28], [184, 244, 26], [132, 310, 28], [186, 300, 26], [136, 362, 28], [190, 356, 26]]) { ci(x, y, r, '#ffffff', 6); g.lineWidth = 5; g.strokeStyle = '#b8b0c8'; g.beginPath(); g.arc(x, y, r * 0.5, 0.4, 5.2); g.stroke(); }
});
export function juzgado20(M: Mundo) {
  const R = M.root, X = 4.4, Z = -3.4, H = 4.62;
  piso(R, 'tarima', -X, X, Z, 5.5, { luz: 0.55, tinte: '#ffc89a' });
  pared(R, 'librero', [-X, Z], [X, Z], 3.0, { luz: 0.5, tinte: '#ffd8b8' });
  const alta = (a: [number, number], b: [number, number]) => { const w = Math.hypot(b[0] - a[0], b[1] - a[1]), m = mesh(new THREE.PlaneGeometry(w, H - 3), lam('altaJ20', () => ({ color: '#7a2f46', side: THREE.DoubleSide })), false); m.position.set((a[0] + b[0]) / 2, 3 + (H - 3) / 2, (a[1] + b[1]) / 2); m.rotation.y = Math.atan2(-(b[1] - a[1]), b[0] - a[0]); R.add(m); };
  alta([-X, Z], [X, Z]);
  for (const s of [-1, 1]) { const a: [number, number] = s < 0 ? [-X, 5.5] : [X, Z], b: [number, number] = s < 0 ? [-X, Z] : [X, 5.5]; pared(R, 'muroliso', a, b, 3.0, { luz: 0.5, tinte: '#c86a78' }); alta(a, b); }
  caja(R, 2 * X, 0.12, 8.9, lam('techoJ20', () => ({ color: '#4a2434' })), 0, H, 1.05);
  for (const y of [3.0, H - 0.12]) caja(R, 2 * X, 0.16, 0.14, lam('molduraJ20', () => ({ color: '#ffc85a' })), 0, y - 0.04, Z + 0.06);
  // cortinas granates con cordón a los lados del estrado
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { const c = mesh(new THREE.CylinderGeometry(0.13, 0.17, 4.3, 16), lam('cortinaJ20', () => ({ color: '#c02440' }))); c.position.set(s * (2.55 + 0.24 * i), 2.15, Z + 0.24 + 0.05 * (i % 2)); R.add(c); }
  ponerEscultura(R, 'estradoz', 0, 0, -1.55, 1, 0, { luz: 0.6, propia: 0.06, brillo: '#ffe0b0', pulido: 34 });
  // el taco de madera donde golpea el mazo que lleva el juez en la mano (la acción 'mazo' de tomas.ts)
  cil(R, 0.13, 0.15, 0.035, lam('tacoJ20', () => ({ color: '#7a3a1c' })), MAZO20[0], MAZO20[1] + 0.017, MAZO20[2], 26);
  cil(R, 0.10, 0.115, 0.05, lam('taco2J20', () => ({ color: '#c8803a' })), MAZO20[0], MAZO20[1] + 0.06, MAZO20[2], 26);
  // el retrato del fundador
  const cu = mesh(new THREE.PlaneGeometry(0.75, 0.94), lam('cuadroJ20', () => ({ map: RETRATO20(), emissive: '#ffffff', emissiveMap: RETRATO20(), emissiveIntensity: 0.22 })), false); cu.position.set(0, 3.76, Z + 0.135); cu.layers.set(NOINK); R.add(cu);
  ponerEscultura(R, 'marcor', 0, 3.76, Z + 0.10, 0.63, 0, { luz: 0.6, propia: 0.08, brillo: '#ffe0a0', pulido: 40 });
  // lámparas de bola y focos cálidos
  for (const s of [-1, 1]) { cil(R, 0.02, 0.02, 1.0, lam('molduraJ20', () => ({ color: '#ffc85a' })), s * 2.3, H - 0.5, 0.4, 10); const b = mesh(new THREE.SphereGeometry(0.26, 28, 20), glow('#fff0c8'), false); b.position.set(s * 2.3, H - 1.2, 0.4); R.add(b); halo(R, s * 2.3, H - 1.2, 0.5, '#ffd890', 2.6, 0.5); }
  cono(R, [0, H - 0.1, 1.4], [0, 1.6, -1.4], 0.25, 2.0, '#ffe0a0', 0.10);
  polvillo(M, 26, [0, 2, 0], [3.4, 1.6, 2.4], '#ffe0b0', 0.3);
  M.base = { mundo: 0.72, figuras: 0.96 };
  M.focos = [{ p: [0, 2.4, 0.2], r: 4.4, color: '#ffd8a0', k: 0.62 }, { p: [0, 1.0, 2.6], r: 3.8, color: '#ffcaa0', k: 0.4 }];
}
