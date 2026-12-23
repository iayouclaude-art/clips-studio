// Interiores del corto del sumo (24-12-2026): baño, despacho de los economistas, vestuario, aula, rueda de prensa, comisaría y
// el móvil gigante. Las paredes son tallas planas; los muebles, esculturas. Una luz dominante por sitio (charcos de luz).
import * as THREE from 'three';
import { NOINK } from '../skill/ink';
import { ctex } from '../skill/paint';
import { Pen } from '../skill/toon';
import { imagenDe, lamina, ponerEscultura, type OpcEscultura } from '../esculturas';
import type { Mundo } from './base';
import { AZUL, CARA, ROJO, calculadora, lluvia, pared, piso } from './japon';
import { caja, col, glow, halo, hh, lam, mesh, rayo } from './kit';
import { COSA, METALICO, barra, cil, globoLuz, plano, rebote, suave, uno } from './londres';
import { cono, dice, polvillo } from './sumo';

const PI = Math.PI;
const FPS = 30;
type P3 = [number, number, number];
const s = (f: number) => f / FPS;

/** bocanada de vapor o de humo: disco blando que tapa un poco (no suma luz) */
const VAHO = () =>
  ctex('vahoSumo', 256, 256, (g) => {
    for (let i = 0; i < 16; i++) {
      const x = 128 + (hh(i, 31) - 0.5) * 120;
      const y = 128 + (hh(i, 32) - 0.5) * 120;
      const q = 34 + 44 * hh(i, 33);
      const r = g.createRadialGradient(x, y, 0, x, y, q);
      r.addColorStop(0, 'rgba(255,255,255,0.26)');
      r.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = r;
      g.fillRect(x - q, y - q, q * 2, q * 2);
    }
  });
function vapor(M: Mundo, n: number, c: P3, t: P3, talla: number, k: number, color = '#ffffff', sube = 0.32) {
  const L = Array.from({ length: n }, (_, i) => {
    const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: VAHO(), color, transparent: true, opacity: 0, depthWrite: false, rotation: i }));
    m.layers.set(NOINK);
    m.renderOrder = 7;
    M.root.add(m);
    return m;
  });
  M.anim.push((t0) =>
    L.forEach((m, i) => {
      const p = (t0 * sube * (0.7 + 0.6 * hh(i, 41)) + hh(i, 42)) % 1;
      m.position.set(c[0] + (hh(i, 43) - 0.5) * t[0] + 0.18 * Math.sin(t0 * 0.9 + i), c[1] + p * t[1], c[2] + (hh(i, 44) - 0.5) * t[2]);
      const q = talla * (0.6 + 0.9 * p);
      m.scale.set(q, q, 1);
      (m.material as THREE.SpriteMaterial).opacity = k * Math.sin(p * PI);
      (m.material as THREE.SpriteMaterial).rotation = i + t0 * 0.12 * (i % 2 ? 1 : -1);
    }),
  );
}
/** farol de papel encendido, con su halo */
function farol(M: Mundo, R: THREE.Object3D, x: number, y: number, z: number, k: number, techo: number, color = '#ffb45a', luz = 0.55) {
  const f = ponerEscultura(R, 'farolp', x, y, z, k, 0.4 * x, { luz: 0.85, propia: 0.42, sombra: false });
  barra(R, [x, y + 0.5 * k, z], [x, techo, z], 0.012, col('#2a2230'));
  halo(R, x, y, z, color, 2.4 * k, luz);
  M.anim.push((t) => (f.rotation.z = 0.02 * Math.sin(t * 1.3 + x)));
  return f;
}

// ------------------------------------------------------------------------------------------------ el baño
const AGUA = () =>
  ctex('aguaTina', 512, 512, (g) => {
    g.fillStyle = '#4fc3d6';
    g.fillRect(0, 0, 512, 512);
    g.lineWidth = 5;
    for (let i = 0; i < 46; i++) {
      const x = hh(i, 51) * 512;
      const y = hh(i, 52) * 512;
      g.strokeStyle = i % 3 ? 'rgba(215,250,255,0.5)' : 'rgba(20,110,150,0.4)';
      g.beginPath();
      g.moveTo(x, y);
      g.quadraticCurveTo(x + 30, y - 14 + 28 * hh(i, 53), x + 40 + 50 * hh(i, 54), y);
      g.stroke();
    }
  });
/** pompas y espuma: bolitas blancas repartidas */
const espuma = (R: THREE.Object3D, L: P3[], r: number, sem: number) => {
  const m = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 14, 10), lam('espumaTina', () => ({ color: '#ffffff', emissive: '#c8dcf0', emissiveIntensity: 0.25 })), L.length);
  const q = new THREE.Matrix4();
  L.forEach((p, i) => {
    const k = r * (0.55 + 0.8 * hh(i, sem));
    m.setMatrixAt(i, q.compose(new THREE.Vector3(...p), new THREE.Quaternion(), new THREE.Vector3(k, k * 0.8, k)));
  });
  m.frustumCulled = false;
  m.receiveShadow = true;
  R.add(m);
};
/** altura del agua de la tina */
export const NIVEL_AGUA = 0.86;
export function sento(M: Mundo) {
  const R = M.root;
  const X = 3;
  const Z = -3.1;
  const H = 3.5;
  const op: OpcEscultura = { luz: 0.6, propia: 0.05 };
  piso(R, 'suelobano', -X, X, Z, 5.3, { luz: 0.45, brillo: '#5a6a80', pulido: 60 });
  pared(R, 'murofuji', [-X, Z], [X, Z], H, op);
  // paredes: puertas de papel encendidas a la izquierda, azulejo y ventana de noche a la derecha
  pared(R, 'shoji', [-X, 4.1], [-X, Z], 2.9, { luz: 0.8, propia: 0.3 });
  plano(R, 7.2, 0.62, col('#c9854a'), -X + 0.001, 3.2, 0.5, PI / 2);
  pared(R, 'murofuji', [X, Z], [X, 4.1], 1.42, op);
  plano(R, 7.2, 2.1, lam('azulejoLiso', () => ({ color: '#cfe0ee' })), X - 0.001, 2.46, 0.5, -PI / 2);
  for (const z of [-1.6, 0.6]) {
    caja(R, 0.08, 1.02, 1.5, col('#8a5a34'), X - 0.03, 2.0, z).castShadow = false;
    plano(R, 1.34, 0.86, glow('#4d86ff'), X - 0.08, 2.51, z, -PI / 2);
    barra(R, [X - 0.09, 2.08, z], [X - 0.09, 2.94, z], 0.025, col('#8a5a34'));
    rayo(R, X - 0.95, 1.9, z + 0.1, 1.3, 2.6, '#5f9bff', 0.22, 0, -PI / 2 + 0.5);
  }
  plano(R, 6, 8.4, col('#8a5a34'), 0, H, 1, 0, PI / 2).receiveShadow = false;
  for (let i = 0; i < 5; i++) caja(R, 6, 0.2, 0.16, col('#6a3f22'), 0, H - 0.2, -2.6 + i * 1.6).castShadow = false;
  // la tina con agua, espuma y vapor
  const TX = 0.62;
  const TZ = -1.0;
  const TK = 1.14;
  ponerEscultura(R, 'tina', TX, 0, TZ, TK, 0, { luz: 0.45, brillo: '#4a3420', pulido: 28 });
  const ta = AGUA().clone();
  ta.wrapS = ta.wrapT = THREE.RepeatWrapping;
  ta.repeat.set(2, 1.3);
  ta.needsUpdate = true;
  const ag = mesh(new THREE.CircleGeometry(1, 48), lam('aguaTina', () => ({ map: ta, emissive: '#2a9ab8', emissiveIntensity: 0.18 })), false);
  ag.rotation.x = -PI / 2;
  ag.scale.set(1.5 * TK * 0.945, 0.95 * TK * 0.93, 1);
  ag.position.set(TX, NIVEL_AGUA, TZ);
  R.add(ag);
  M.anim.push((t) => {
    ta.offset.set(0.02 * Math.sin(t * 0.9), 0.05 * t);
    ag.position.y = NIVEL_AGUA + 0.008 * Math.sin(t * 3.1);
  });
  const E: P3[] = [];
  for (let i = 0; i < 90; i++) {
    const a = hh(i, 91) * PI * 2;
    const q = 0.62 + 0.36 * Math.sqrt(hh(i, 92));
    E.push([TX + Math.cos(a) * q * 1.58, NIVEL_AGUA + 0.02, TZ + Math.sin(a) * q * 0.98]);
  }
  espuma(R, E, 0.085, 93);
  // espuma por el suelo, cubos, banquetas y toallas
  const F: P3[] = [];
  for (let i = 0; i < 46; i++) F.push([-1.5 + hh(i, 94) * 2.6, 0.02, 0.35 + hh(i, 95) * 1.5]);
  espuma(R, F, 0.06, 96);
  ponerEscultura(R, 'cubeta', -1.75, 0, 0.62, 1.5, 0.4, COSA);
  ponerEscultura(R, 'cubeta', 2.35, 0, 0.55, 1.4, 1.4, COSA);
  ponerEscultura(R, 'cubeta', 2.38, 0.36, 0.55, 1.3, 2.2, COSA);
  ponerEscultura(R, 'banqueta', -2.2, 0, -0.5, 1.4, 0.3, COSA);
  ponerEscultura(R, 'banqueta', 1.75, 0, 1.15, 1.4, -0.5, COSA);
  farol(M, R, -1.75, 2.62, -0.9, 0.95, H);
  farol(M, R, 1.95, 2.72, -1.9, 0.8, H);
  farol(M, R, 0.1, 2.9, -2.4, 0.7, H);
  // el vapor sale por detrás del que se baña (delante le ponía canas al pelo y borraba los contornos)
  vapor(M, 18, [TX, 0.95, TZ - 1.05], [3.4, 1.7, 0.7], 1.15, 0.30, '#fff0e0');
  vapor(M, 5, [TX + 1.0, 0.75, TZ + 1.15], [1.4, 0.35, 0.4], 0.7, 0.12, '#ffe6d0');
  polvillo(M, 50, [0, 1.6, -0.4], [5, 2.6, 3.4], '#ffd9a0', 0.5);
  M.focos = [
    { p: [-1.75, 2.5, -0.5], r: 6.2, color: '#ffab55', k: 0.95 },
    { p: [1.95, 2.6, -1.4], r: 5, color: '#ffb765', k: 0.7 },
    { p: [3.6, 3.4, 0.2], r: 7.5, a: [0.4, 0.6, -0.3], abre: 26, borde: 0.6, color: '#5a9bff', k: 0.95 },
    { p: [-0.3, 2.9, 2.6], r: 6, a: [-0.2, 1.1, -0.6], abre: 34, borde: 0.7, color: '#ffd9b0', k: 0.55 },
  ];
  M.base = { mundo: 0.34, figuras: 0.5 };
}

// ------------------------------------------------------------------------------------------------ el despacho de los cerebritos
/** mesa de trabajo de madera con cajones */
const mesa = (R: THREE.Object3D, x: number, z: number, w: number, d: number, h: number, yaw = 0) => {
  const G = new THREE.Group();
  G.position.set(x, 0, z);
  G.rotation.y = yaw;
  R.add(G);
  const t = lam('mesaMates', () => ({ map: imagenDe('tarima') }));
  caja(G, w, 0.07, d, t, 0, h - 0.07, 0);
  for (const q of [-1, 1]) {
    caja(G, 0.52, h - 0.1, d - 0.12, col('#7a4a2a'), q * (w / 2 - 0.32), 0, 0);
    for (let i = 0; i < 3; i++) {
      caja(G, 0.42, 0.18, 0.03, col('#96603a'), q * (w / 2 - 0.32), 0.10 + i * 0.22, d / 2 - 0.05);
      const b = mesh(new THREE.SphereGeometry(0.022, 10, 8), col('#e0b050'));
      b.position.set(q * (w / 2 - 0.32), 0.19 + i * 0.22, d / 2 - 0.02);
      G.add(b);
    }
  }
  return G;
};
const OCHENTA = () =>
  ctex('ochentaPizarra', 640, 300, (g) => {
    g.lineCap = g.lineJoin = 'round';
    g.font = '232px Rotulador';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    for (const [w, c] of [[16, 'rgba(255,60,70,0.35)'], [5, '#ff4a52']] as const) {
      g.strokeStyle = c;
      g.lineWidth = w;
      g.strokeText('80%', 320, 146);
    }
    g.fillStyle = '#ff4a52';
    g.fillText('80%', 320, 146);
    g.globalCompositeOperation = 'destination-out';
    for (let i = 0; i < 900; i++) {
      g.fillStyle = 'rgba(0,0,0,0.5)';
      g.fillRect(hh(i, 11) * 640, hh(i, 12) * 300, 2 + 3 * hh(i, 13), 1.6);
    }
  });
/** hoja de resultados: columnas de combates con los 7-7 en rojo */
const HOJA = () =>
  ctex('hojaCombates', 256, 352, (g) => {
    g.fillStyle = '#fffdf6';
    g.fillRect(0, 0, 256, 352);
    g.fillStyle = '#2a3a8a';
    g.fillRect(24, 22, 150, 12);
    for (let i = 0; i < 13; i++) {
      const rojo = i % 4 === 1;
      if (rojo) {
        g.fillStyle = '#ffd0d6';
        g.fillRect(18, 50 + i * 22, 220, 18);
      }
      g.fillStyle = rojo ? '#d6202c' : '#5a6494';
      g.fillRect(24, 55 + i * 22, 60 + 40 * hh(i, 5), 7);
      g.fillRect(140, 55 + i * 22, 40, 7);
      g.fillRect(200, 55 + i * 22, 30, 7);
    }
    g.strokeStyle = '#241726';
    g.lineWidth = 5;
    g.strokeRect(2, 2, 252, 348);
  });
/** cuadro en que la moneda deja de girar en el aire y cae en la mesa */
export const MONEDA_CAE = 596;
/** 0 cuentas de noche entre montañas de papel · 1 la moneda girando · 2 el 80 % en la pizarra */
export function mates(M: Mundo, v: number) {
  const R = M.root;
  const X = 3.6;
  const Z = -2.9;
  const H = 3.2;
  const tin = '#8fd0c0';
  const op: OpcEscultura = { luz: 0.55, propia: 0.03, tinte: tin };
  piso(R, 'tarima', -X, X, Z, 5.5, { luz: 0.42 });
  pared(R, 'muroliso', [-X, Z], [X, Z], H, op);
  pared(R, 'muroliso', [-X, 5.5], [-X, Z], H, op);
  pared(R, 'muroliso', [X, Z], [X, 5.5], H, op);
  plano(R, 7.2, 8.4, col('#3a4a52'), 0, H, 1.3, 0, PI / 2).receiveShadow = false;
  lamina(R, 'pizarra', [0, 3.6], [0, 2.0], 1, 1, (u, w) => [-1.8 + u, 1.0 + w, Z + 0.07], { luz: 0.55, propia: 0.07 });
  for (const q of [-1, 1]) {
    lamina(R, 'librero', [0, 1.62], [0, 3.0], 1, 1, (u, w) => [(q < 0 ? -X + 0.02 : 1.96) + u, w, Z + 0.34], { luz: 0.5, propia: 0.03 });
    plano(R, 0.34, 3.0, col('#6a4226'), q * 1.96, 1.5, Z + 0.17, q * -PI / 2);
  }
  pared(R, 'librero', [X - 0.34, Z + 0.4], [X - 0.34, 2.0], 3.0, { luz: 0.5, propia: 0.03 });
  lamina(R, 'ventananoche', [0, 2.4], [0, 1.9], 1, 1, (u, w) => [-X + 0.06, 1.0 + w, 0.9 - u], { luz: 0.85, propia: 0.35 });
  rayo(R, -X + 1.0, 1.5, -0.2, 1.9, 2.8, '#6f9dff', 0.14, 0, PI / 2 - 0.45);
  // montañas de papel
  const P: [number, number, number, number, number][] = [
    [-2.5, 0, -2.0, 1.15, 0.2], [-2.5, 0.71, -2.0, 1.1, 1.0], [-2.46, 1.39, -2.0, 1.0, 0.4], [-1.55, 0, -2.25, 1.1, 0.7], [-1.55, 0.68, -2.25, 1.05, 0.1], [2.35, 0, -1.9, 1.2, 0.5], [2.35, 0.74, -1.9, 1.1, 0.0],
    [2.35, 1.42, -1.88, 1.05, 0.9], [1.5, 0, -2.2, 1.1, 0.3], [1.5, 0.68, -2.2, 1.0, 1.1], [-2.35, 0, -0.75, 1.2, 0.9], [-2.35, 0.74, -0.75, 1.1, 0.2], [2.45, 0, -0.55, 1.15, 0.1], [2.45, 0.71, -0.55, 1.1, 0.7],
    [2.46, 1.39, -0.55, 0.9, 0.2], [-1.75, 0, 0.75, 1.05, 0.4], [1.85, 0, 0.85, 1.1, 1.2], [-2.6, 0, 1.6, 1.2, 0.6], [-2.6, 0.74, 1.6, 1.0, 0.2],
  ];
  if (v !== 2) for (const [x, y, z, k, a] of P) ponerEscultura(R, 'pila', x, y, z, k, a, { luz: 0.55, propia: 0.02 });
  else for (const [x, y, z, k, a] of P.slice(5, 10)) ponerEscultura(R, 'pila', x + (x < 2 ? 0.76 : 0.42), y, z, k, a, { luz: 0.55, propia: 0.02 });
  polvillo(M, 70, [0, 1.6, -0.6], [5, 2.4, 3], '#ffd9a0', 0.4);
  if (v < 2) {
    mesa(R, 0, -0.95, 2.3, 1.05, 0.82);
    ponerEscultura(R, 'flexo', -0.98, 0.82, -1.08, 1.05, 0.25, { luz: 0.5, brillo: '#6a4a4a', pulido: 40 });
    halo(R, -0.74, 1.36, -1.02, '#ffc46a', 1.5, 0.6);
    cono(R, [-0.76, 1.36, -1.0], [-0.30, 0.84, -0.82], 0.09, 0.40, '#ffcf80', 0.32);
    ponerEscultura(R, 'pila', 0.98, 0.82, -1.1, 0.62, 0.3, { luz: 0.55 });
    ponerEscultura(R, 'pila', -0.62, 0.82, -1.28, 0.5, 1.2, { luz: 0.55 });
  }
  if (v === 0) {
    const NUM = ['7-7', '8-6', '1024', '4711', '7-7', '9250', '15360', '8-6', '21007', '7-7', '28444', '31990'];
    const t0 = s(632);
    calculadora(M, R, 0.12, 0.82, -0.86, 0.72, 0, (t) => (t >= s(648) ? '32000' : t > t0 ? String(9000 + Math.floor(hh(Math.floor(t * 20), 3) * 22000)) : NUM[Math.floor(t * 9) % NUM.length]), [[0, 0.62, -0.60], [0, 1.02, -0.64], [0.04, 1.44, -0.58], [0.34, 1.86, -0.42], [0.92, 1.84, -0.2], [1.36, 1.28, 0.1], [1.5, 0.35, 0.34], [1.55, -0.6, 0.6], [1.52, -1.1, 1.2], [1.0, -1.115, 2.3], [0.0, -1.115, 3.2], [-0.9, -1.115, 4.2]]);
    // más montañas delante, a los dos lados del pasillo de la cámara
    for (const [x, z, n, k, a] of [[1.62, 1.5, 3, 1.15, 0.3], [-1.45, 1.35, 2, 1.1, 0.8], [-1.95, 2.15, 4, 1.2, 0.2], [2.2, 2.35, 4, 1.2, 1.1], [-1.42, 2.95, 1, 1.0, 0.5], [-2.35, 3.1, 5, 1.15, 0.9], [2.55, 3.3, 5, 1.15, 0.4], [-0.98, 0.62, 1, 0.9, 1.3], [2.7, 0.5, 4, 1.15, 0.7], [-2.75, 0.4, 5, 1.1, 0.1]] as const)
      for (let i = 0; i < n; i++) ponerEscultura(R, 'pila', x + 0.05 * (hh(i, 7 + n) - 0.5), i * 0.612 * k, z + 0.05 * (hh(i, 9 + n) - 0.5), k, a + i * 0.9, { luz: 0.55, propia: 0.02 });
    // hojas sueltas por el suelo y cayendo
    const hoja = new THREE.MeshBasicMaterial({ map: HOJA(), side: THREE.DoubleSide, color: '#c8a27a' }); // sin sombra: a la sombra de los montones parecían tarjetas negras
    const S = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.24, 0.33), hoja, 70);
    const q = new THREE.Object3D();
    for (let i = 0; i < 70; i++) {
      q.position.set((hh(i, 61) - 0.5) * 5, 0.008 + i * 0.0006, -0.2 + hh(i, 62) * 4.4);
      q.rotation.set(-PI / 2, 0, hh(i, 63) * 6);
      q.updateMatrix();
      S.setMatrixAt(i, q.matrix);
    }
    S.receiveShadow = true;
    S.frustumCulled = false;
    R.add(S);
    lluvia(M, R, 46, new THREE.PlaneGeometry(0.22, 0.30), new THREE.MeshBasicMaterial({ map: HOJA(), side: THREE.DoubleSide, color: '#cfc8c0' }), [0, 0, -0.9], [5.4, 3.2, 3.4], 0.8, null, 1, -1e9, { z: -2.05, x: 1.12 });

  } else if (v === 1) {
    const G = new THREE.Group();
    R.add(G);
    ponerEscultura(G, 'moneda', 0, 0, 0, 0.62, 0, { luz: 0.55, propia: 0.05, brillo: '#c8a050', pulido: 54 });
    const Z0 = -0.8;
    // un cerco de luz alrededor de la moneda y el resplandor grande detrás de los dos listos (delante les lavaba la cara)
    const h = halo(R, 0, 1.6, Z0 - 0.42, '#ffd070', 1.15, 0.4);
    const hf = halo(R, 0, 1.6, Z + 0.22, '#ffc860', 3.2, 0.3);
    M.anim.push((t) => {
      const f = t * FPS;
      const c = MONEDA_CAE;
      // sube girando, se queda un momento y cae plana en la mesa con tres botes
      const a = f - 562;
      const alt = f < c ? 1.62 + 0.10 * Math.sin(a * 0.09) - 0.72 * uno((f - c + 9) / 9) ** 2 : 0.875 + 0.16 * Math.abs(Math.sin((f - c) * 0.42)) * Math.exp(-(f - c) * 0.26);
      const w = 0.42;
      const giro = f < c ? a * w : (c - 562) * w;
      G.position.set(0, alt, Z0);
      const plana = suave((f - c + 5) / 7);
      G.rotation.set(-PI / 2 * plana + 0.24 * Math.exp(-(uno((f - c) / 40)) * 6) * Math.sin(f * 1.1) * (f > c ? 1 : 0), giro * (1 - 0) - 0, 0);
      if (f >= c - 5) G.rotation.y = 0;
      h.position.y = alt;
      const br = Math.abs(Math.cos(giro));
      (h.material as THREE.SpriteMaterial).opacity = (0.32 + 0.14 * br) * (1 - 0.6 * plana);
      (hf.material as THREE.SpriteMaterial).opacity = (0.26 + 0.1 * br) * (1 - 0.5 * plana);
    });
  } else {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.98, 0.46), new THREE.MeshBasicMaterial({ map: OCHENTA(), transparent: true, depthWrite: false }));
    m.position.set(-1.8 + 2.8, 1.0 + 0.66, Z + 0.10);
    m.layers.set(NOINK);
    m.renderOrder = 2;
    R.add(m);
    const h = halo(R, 1.0, 1.66, Z + 0.3, '#ff5a5a', 2.2, 0);
    M.anim.push((t) => {
      const e = (t - s(703)) / 0.16;
      m.visible = e > 0;
      const q = 1 + 1.6 * (1 - suave(e));
      m.scale.set(q, q, 1);
      (m.material as THREE.MeshBasicMaterial).opacity = uno(e * 1.5);
      (h.material as THREE.SpriteMaterial).opacity = e <= 0 ? 0 : 0.18 + 0.6 * Math.exp(-(t - s(706)) * 5) * (t > s(706) ? 1 : suave(e));
    });
  }
  M.focos =
    v === 0
      ? [
          { p: [-0.72, 1.36, -0.98], r: 3.4, color: '#ffb95e', k: 0.85 },
          { p: [0.12, 1.32, -0.72], r: 2.6, color: '#58ff8c', k: 0.62 },
          { p: [-4.6, 3.0, 0.6], r: 9, a: [0.4, 0.8, -1.2], abre: 24, borde: 0.6, color: '#5f8dff', k: 0.8 },
          { p: [0.3, 3.0, 2.8], r: 7, a: [0, 1.4, -1.6], abre: 36, borde: 0.8, color: '#ffd9b0', k: 0.36 },
        ]
      : v === 1
        ? [
            { p: [0, 1.7, -0.3], r: 2.6, color: '#ffd27a', k: 0.95 },
            { p: [-0.72, 1.36, -0.98], r: 3.4, color: '#ffb95e', k: 0.8 },
            { p: [-4.6, 3.0, 0.6], r: 9, a: [0.4, 0.8, -1.2], abre: 24, borde: 0.6, color: '#5f8dff', k: 0.7 },
          ]
        : [
            { p: [0.6, 2.95, -0.7], r: 5.4, a: [0.8, 1.5, -2.9], abre: 44, borde: 0.7, color: '#fff0c8', k: 0.95 },
            { p: [-4.6, 3.0, 0.6], r: 9, a: [0.4, 0.8, -1.8], abre: 24, borde: 0.6, color: '#5f8dff', k: 0.75 },
            { p: [1.2, 1.4, 1.6], r: 5, color: '#ffc890', k: 0.36 },
          ];
  M.base = { mundo: 0.26, figuras: 0.44 };
}

// ------------------------------------------------------------------------------------------------ el vestuario
/** 0 pasillo a oscuras con una sola lámpara · 1 «hoy»: luz cálida · 2 «la próxima vez»: luz azul · 3 el móvil que alumbra la cara */
export function vestuario(M: Mundo, v: number) {
  const R = M.root;
  const X = 2.4;
  const Z = -4.2;
  const H = 3.1;
  const op: OpcEscultura = { luz: 0.5, propia: 0.02 };
  piso(R, 'tarima', -X, X, Z, 5.4, { luz: 0.42, brillo: '#3a2a20', pulido: 40 });
  piso(R, 'tatami', -X, X, Z, -1.2, { luz: 0.45 }, 0.03);
  pared(R, 'shoji', [-1.8, Z], [1.8, Z], 2.9, { luz: 0.8, propia: v === 2 ? 0.16 : 0.1, tinte: v === 2 ? '#a8c4ff' : '#ffffff' });
  for (const q of [-1, 1]) caja(R, 0.6, H, 0.16, col('#7a4a2a'), q * 2.1, 0, Z);
  caja(R, 4.8, 0.24, 0.2, col('#6a3f22'), 0, 2.88, Z + 0.02);
  pared(R, 'taquillas', [-X, 5.4], [-X, Z], 2.4, op);
  pared(R, 'taquillas', [X, Z], [X, 5.4], 2.4, op);
  for (const q of [-1, 1]) {
    plano(R, 9.6, H - 2.4, lam('yesoVest', () => ({ color: '#c9a07a' })), q * X, (H + 2.4) / 2, 0.6, -q * PI / 2);
    caja(R, 0.14, 0.12, 9.6, col('#6a3f22'), q * (X - 0.06), 2.36, 0.6).castShadow = false;
  }
  plano(R, 4.8, 9.6, col('#5a3a26'), 0, H, 0.6, 0, PI / 2).receiveShadow = false;
  for (let i = 0; i < 6; i++) caja(R, 4.8, 0.18, 0.14, col('#6a3f22'), 0, H - 0.18, -3.6 + i * 1.6).castShadow = false;
  ponerEscultura(R, 'banqueta', -1.75, 0, 0.3, 1.5, 0.2, COSA);
  ponerEscultura(R, 'cojin', 1.5, 0.03, -2.4, 1.1, 0.5, { luz: 0.4 });
  ponerEscultura(R, 'cojin', 1.5, 0.15, -2.4, 1.05, 0.9, { luz: 0.4 });
  const Y = 2.45;
  farol(M, R, 0, Y, v === 3 ? -3.0 : -0.75, 0.9, H, v === 2 ? '#7fb0ff' : '#ffb45a', v === 3 ? 0.25 : 0.6);
  polvillo(M, 70, [0, 1.5, -0.5], [3.6, 2.4, 3], v === 2 ? '#bcd4ff' : '#ffd9a0', 0.5);
  if (v < 3) cono(R, [0, Y - 0.3, -0.75], [0, 0.03, -0.75], 0.25, 1.7, v === 2 ? '#8fb6ff' : '#ffc074', 0.2);
  M.focos =
    v === 0
      ? [{ p: [0, 2.62, -0.4], r: 6.5, a: [0, 0, -0.55], abre: 40, borde: 0.7, color: '#ffc27a', k: 1.0 }, { p: [0, 1.5, -5.4], r: 4.2, color: '#ff9a5a', k: 0.45 }, { p: [0, 2.1, 3.4], r: 6.5, a: [0, 1.85, -0.55], abre: 22, borde: 0.9, color: '#ffdcae', k: 0.72 }]
      : v === 1
        ? [{ p: [0, 2.6, 0.4], r: 7, a: [0, 0.8, -0.8], abre: 48, borde: 0.7, color: '#ffbe6a', k: 1.1 }, { p: [-2.6, 1.6, 0.8], r: 5, color: '#ff7a4a', k: 0.6 }]
        : v === 2
          ? [{ p: [0, 2.6, 0.4], r: 7, a: [0, 0.8, -0.8], abre: 48, borde: 0.7, color: '#8fb8ff', k: 1.15 }, { p: [2.6, 1.6, 0.8], r: 5, color: '#b05aff', k: 0.75 }]
          : [{ p: [0, 1.15, 0.62], r: 2.6, color: '#6fd0ff', k: 1.25 }, { p: [0, 2.6, -2.8], r: 5, color: '#ffa65a', k: 0.6 }, { p: [-2.8, 2.4, 1.2], r: 6, a: [0, 1.2, -0.4], abre: 28, borde: 0.7, color: '#5a6cff', k: 0.7 }];
  M.base = v === 0 ? { mundo: 0.2, figuras: 0.36 } : v === 3 ? { mundo: 0.2, figuras: 0.4 } : { mundo: 0.26, figuras: 0.45 };
}

// ------------------------------------------------------------------------------------------------ el aula
export function aula(M: Mundo) {
  const R = M.root;
  const X = 3.6;
  const Z = -3.2;
  const H = 3.95;
  const op: OpcEscultura = { luz: 0.6, propia: 0.05, tinte: '#ffe6b4' };
  piso(R, 'tarima', -X, X, Z, 6.4, { luz: 0.45 });
  pared(R, 'muroliso', [-X, Z], [X, Z], 3.2, op);
  pared(R, 'ventanac', [-X, 6.4], [-X, Z], 3.2, { luz: 0.85, propia: 0.22 });
  pared(R, 'muroliso', [X, Z], [X, 6.4], 3.2, op);
  // friso alto con el abecedario, como en cualquier clase
  const fr = lam('frisoAula', () => ({ color: '#e8b878' }));
  plano(R, 7.2, 0.75, fr, 0, 3.575, Z + 0.01, 0);
  for (const q of [-1, 1]) plano(R, 9.6, 0.75, fr, q * (X - 0.01), 3.575, 1.6, -q * PI / 2);
  for (const y of [3.2, 3.9]) caja(R, 7.2, 0.07, 0.08, col('#a8703f'), 0, y - 0.03, Z + 0.04);
  const LE = ['#e2473c', '#2f7fd6', '#f0a01e', '#2fa35a', '#9a4fd0'];
  [...'ABCDEFGHI'].forEach((q, i) => {
    const tx = ctex('letraAula' + q, 200, 230, (g) => {
      g.fillStyle = '#fffdf4';
      g.fillRect(0, 0, 200, 230);
      g.strokeStyle = LE[i % 5];
      g.lineWidth = 12;
      g.strokeRect(9, 9, 182, 212);
      g.fillStyle = LE[i % 5];
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.font = '120px Cabina';
      g.fillText(q + q.toLowerCase(), 100, 122);
    });
    const c = plano(R, 0.46, 0.52, lam('letraAulaM' + q, () => ({ map: tx, emissive: '#ffffff', emissiveMap: tx, emissiveIntensity: 0.12 })), (i - 4) * 0.62, 3.55, Z + 0.05, 0);
    c.rotation.z = 0.03 * Math.sin(i * 2.7);
  });
  plano(R, 7.2, 9.6, col('#f0dcb8'), 0, H, 1.6, 0, PI / 2).receiveShadow = false;
  for (const x of [-1.9, 1.9]) globoLuz(R, x, H, -0.9, 0.9, '#ffe2a4', 0.35);
  lamina(R, 'pizarrac', [0, 3.6], [0, 2.0], 1, 1, (u, w) => [-1.8 + u, 1.12 + w, Z + 0.07], { luz: 0.6, propia: 0.08 });
  caja(R, 4.6, 0.16, 0.9, col('#a8703f'), 0, 0, Z + 0.45);
  // reloj de pared y dibujos de los niños
  const N = ['#ff8a6a', '#7ac8ff', '#ffd45a', '#9ae07a', '#d99aff'];
  for (let i = 0; i < 5; i++) {
    const t = ctex('dibujoNino' + i, 192, 240, (g) => {
      g.fillStyle = '#fffdf6';
      g.fillRect(0, 0, 192, 240);
      g.lineWidth = 9;
      g.lineCap = 'round';
      g.strokeStyle = N[i];
      g.beginPath();
      g.arc(96, 86, 42, 0, 7);
      g.stroke();
      g.beginPath();
      g.arc(96, 172, 56, PI, 0);
      g.stroke();
      g.fillStyle = '#241726';
      for (const q of [-1, 1]) {
        g.beginPath();
        g.arc(96 + q * 15, 82, 5, 0, 7);
        g.fill();
      }
      g.strokeStyle = '#241726';
      g.lineWidth = 5;
      g.beginPath();
      g.arc(96, 92, 17, 0.4, 2.7);
      g.stroke();
      g.fillStyle = '#e2333c';
      g.fillRect(46, 176, 100, 16);
    });
    const p = plano(R, 0.42, 0.52, lam('dibujoNinoM' + i, () => ({ map: t })), X - 0.05, 1.95 + 0.12 * (i % 2), -2.0 + i * 0.75, -PI / 2);
    p.rotation.z = 0.05 * (i % 3 - 1);
  }
  // sol de la mañana por los ventanales
  for (let i = 0; i < 3; i++) rayo(R, -X + 1.7, 1.35, -1.6 + i * 2.1, 1.5, 4.4, '#ffe0a0', 0.2, 0, PI / 2 - 0.3).rotation.z = 0.62;
  for (let j = 0; j < 3; j++) for (let i = 0; i < 4; i++) {
    const x = -2.45 + i * 1.62;
    const z = -1.35 + j * 1.5;
    if (z > 0 && Math.abs(x) < 1.2) continue; // sitio de los dos gigantes, delante
    ponerEscultura(R, 'pupitre', x, 0, z, 1, 0, COSA);
  }
  for (const q of [-1, 1]) ponerEscultura(R, 'pupitre', q * 0.68, 0, 0.98, 1.06, q * -0.04, COSA);
  polvillo(M, 90, [-1, 1.6, 0], [5, 2.6, 5], '#ffe6b0', 0.6);
  M.focos = [
    { p: [-7, 5.6, 0.4], r: 15, a: [0.4, 0.6, -0.2], abre: 30, borde: 0.5, color: '#ffd68a', k: 0.95 },
    { p: [2.4, 2.6, 2.8], r: 7, color: '#9cc4ff', k: 0.35 },
  ];
  M.base = { mundo: 0.55, figuras: 0.62 };
}

// ------------------------------------------------------------------------------------------------ la rueda de prensa
/** cuadros en que salta un flash (los usan la luz y el sonido) */
export const FLASES = [1034, 1041, 1046, 1054, 1060, 1067, 1072, 1079, 1085, 1091, 1096];
export function prensa(M: Mundo) {
  const R = M.root;
  const X = 4.8;
  const Z = -3.4;
  const H = 3.7;
  const op: OpcEscultura = { luz: 0.55, propia: 0.04, tinte: '#a8b8f0' };
  plano(R, 9.6, 10, lam('moquetaPrensa', () => ({ color: '#6a2a4a' })), 0, 0, 1.6, 0, -PI / 2);
  pared(R, 'muroliso', [-X, Z], [X, Z], 3.2, op);
  pared(R, 'muroliso', [-X, 6.4], [-X, Z], 3.2, op);
  pared(R, 'muroliso', [X, Z], [X, 6.4], 3.2, op);
  // friso alto con el rótulo de la rueda de prensa
  const fr = lam('frisoPrensa', () => ({ color: '#39407a' }));
  plano(R, 9.6, 0.5, fr, 0, 3.45, Z + 0.01, 0);
  for (const q of [-1, 1]) plano(R, 9.8, 0.5, fr, q * (X - 0.01), 3.45, 1.5, -q * PI / 2);
  caja(R, 9.6, 0.07, 0.1, col('#e0b050'), 0, 3.18, Z + 0.05);
  const ro = ctex('rotuloPrensa', 1024, 256, (g) => {
    g.fillStyle = '#fffaf0';
    g.fillRect(0, 0, 1024, 256);
    g.strokeStyle = '#d6202c';
    g.lineWidth = 20;
    g.strokeRect(16, 16, 992, 224);
    g.fillStyle = '#1c1822';
    g.font = '178px Pincel';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    [...'記者会見'].forEach((c, i) => g.fillText(c, 512 + (i - 1.5) * 218, 134));
  });
  caja(R, 2.92, 0.76, 0.05, col('#8a5a34'), 0, 2.84, Z + 0.1);
  plano(R, 2.8, 0.66, lam('rotuloPrensaM', () => ({ map: ro, emissive: '#ffffff', emissiveMap: ro, emissiveIntensity: 0.2 })), 0, 3.22, Z + 0.16, 0);
  plano(R, 9.6, 10, col('#46507a'), 0, H, 1.6, 0, PI / 2).receiveShadow = false;
  // biombo dorado, tarima y mesa con los micrófonos
  caja(R, 6.4, 0.2, 3.0, col('#7a4a2a'), 0, 0, -1.9);
  ponerEscultura(R, 'biombo', 0.3, 0.2, -2.85, 0.74, 0, { luz: 0.55, propia: 0.05, brillo: '#6a5430', pulido: 30 });
  ponerEscultura(R, 'mesaprensa', 0, 0.2, -1.05, 1, 0, { luz: 0.5, propia: 0.03 });
  ponerEscultura(R, 'micros', 0, 0.99, -0.8, 0.54, 0, { luz: 0.5, brillo: '#5a5a60', pulido: 36 });
  ponerEscultura(R, 'micros', -0.62, 0.99, -0.82, 0.46, 0.2, { luz: 0.5, brillo: '#5a5a60', pulido: 36 });
  ponerEscultura(R, 'micros', 0.62, 0.99, -0.82, 0.46, -0.2, { luz: 0.5, brillo: '#5a5a60', pulido: 36 });
  // el cajón en que se suben los dos luchadores, detrás de los jefes
  caja(R, 3.0, 0.26, 0.7, col('#5a3220'), 0, 0.2, -2.32);
  // los flases saltan en las esquinas de abajo, donde estarían los fotógrafos: llenos, en medio, lavaban todo el cuadro
  const F = [halo(R, -0.95, 0.72, 0.5, '#ffffff', 2.3, 0), halo(R, 0.95, 0.76, 0.5, '#ffffff', 2.3, 0), halo(R, 0.1, 0.5, 0.6, '#ffffff', 2.0, 0)];
  const fl = { p: [0, 1.7, 2.4] as P3, r: 9, color: '#eef4ff', k: 0 };
  M.focos = [
    { p: [0, 3.05, 1.2], r: 7, a: [0, 0.9, -1.4], abre: 42, borde: 0.7, color: '#fff4e0', k: 0.75 },
    { p: [-4.4, 2.9, -0.6], r: 7, color: '#6f8dff', k: 0.6 },
    { p: [4.4, 2.9, -0.6], r: 7, color: '#ff8ab0', k: 0.45 },
    fl,
  ];
  M.base = { mundo: 0.4, figuras: 0.52 };
  M.anim.push((t) => {
    const f = t * FPS;
    let k = 0;
    F.forEach((h, i) => {
      let q = 0;
      FLASES.forEach((c, j) => {
        if (j % 3 === i && f >= c) q = Math.max(q, Math.exp(-(f - c) * 0.55));
      });
      (h.material as THREE.SpriteMaterial).opacity = 0.85 * q;
      k = Math.max(k, q);
    });
    fl.k = 0.62 * k;
  });
}

// ------------------------------------------------------------------------------------------------ la comisaría
export function comisaria(M: Mundo) {
  const R = M.root;
  const X = 3.6;
  const Z = -2.8;
  const H = 3.1;
  const op: OpcEscultura = { luz: 0.55, propia: 0.03, tinte: '#8aa4d8' };
  piso(R, 'tarima', -X, X, Z, 5.6, { luz: 0.4, tinte: '#9aa0c0' });
  pared(R, 'muroliso', [-X, Z], [X, Z], H, op);
  pared(R, 'muroliso', [-X, 5.6], [-X, Z], H, op);
  pared(R, 'muroliso', [X, Z], [X, 5.6], H, op);
  plano(R, 7.2, 8.4, col('#2a3258'), 0, H, 1.4, 0, PI / 2).receiveShadow = false;
  lamina(R, 'corcho', [0, 3.0], [0, 1.9], 1, 1, (u, w) => [-0.4 + u, 1.05 + w, Z + 0.07], { luz: 0.6, propia: 0.08 });
  lamina(R, 'ventananoche', [0, 2.4], [0, 1.9], 1, 1, (u, w) => [-3.1 + u, 1.05 + w, Z + 0.07], { luz: 0.85, propia: 0.4 });
  // rayas de luz de la persiana en la pared y el suelo
  for (let i = 0; i < 7; i++) rayo(R, -1.35, 2.35 - i * 0.2, -1.55, 0.075, 2.7, '#7fa4ff', 0.16, -PI / 2 + 0.35, 0).rotation.z = 0.24;
  ponerEscultura(R, 'archivador', 3.0, 0, -2.2, 1, 0, METALICO);
  ponerEscultura(R, 'archivador', 3.0, 0, -1.25, 1, -PI / 2, METALICO);
  // la mesa con la caja de pruebas llena de móviles y la lámpara
  mesa(R, 0, -0.55, 2.4, 1.0, 0.82);
  const C = ponerEscultura(R, 'cajap', 0.42, 0.82, -0.5, 0.86, -0.12, { luz: 0.5, propia: 0.02 });
  const T = ['#ffffff', '#ff8a9a', '#8ab4ff', '#ffd86a', '#b0a0c8', '#8ae0c0', '#5a5868'];
  for (let i = 0; i < 16; i++) {
    const m = ponerEscultura(R, 'movilcerrado', 0.42 + (hh(i, 21) - 0.5) * 0.62, 1.12 + 0.05 * hh(i, 22) + 0.035 * Math.floor(i / 6), -0.5 + (hh(i, 23) - 0.5) * 0.34, 0.24, hh(i, 24) * 6, { luz: 0.55, brillo: '#6a6a78', pulido: 40, tinte: T[i % 7] });
    m.rotation.x = (hh(i, 25) - 0.5) * 0.9;
    m.rotation.z = (hh(i, 26) - 0.5) * 0.7;
  }
  void C;
  for (const [x, z, a, i] of [[-0.35, -0.22, 0.6, 1], [-0.62, -0.42, 2.2, 3], [-0.28, -0.62, 1.4, 5]] as const) ponerEscultura(R, 'movilcerrado', x, 0.82, z, 0.24, a, { luz: 0.55, brillo: '#6a6a78', pulido: 40, tinte: T[i] });
  ponerEscultura(R, 'flexo', -1.12, 0.82, -0.34, 1.0, -0.1, { luz: 0.5, brillo: '#6a4a4a', pulido: 40 });
  halo(R, -0.92, 1.33, -0.32, '#ffc46a', 1.1, 0.5);
  cono(R, [-0.92, 1.33, -0.32], [-0.5, 0.84, -0.32], 0.08, 0.36, '#ffcf80', 0.26);
  ponerEscultura(R, 'pila', -2.7, 0, -1.4, 1.1, 0.3, { luz: 0.5 });
  polvillo(M, 60, [0, 1.6, -0.6], [5, 2.4, 3], '#a8c0ff', 0.45);
  M.focos = [
    { p: [-0.7, 1.4, -0.45], r: 3.6, color: '#ffbf6a', k: 1.0 },
    { p: [-3.4, 3.0, 2.0], r: 10, a: [0.6, 0.9, -1.4], abre: 28, borde: 0.6, color: '#4f7dff', k: 1.05 },
    { p: [1.1, 2.9, -1.2], r: 4.6, a: [1.1, 1.8, -2.8], abre: 44, borde: 0.7, color: '#ffe2b0', k: 0.55 },
  ];
  M.base = { mundo: 0.24, figuras: 0.4 };
}

// ------------------------------------------------------------------------------------------------ el móvil gigante
const MENSAJE = ['Please hit hard,', 'then go with', 'the flow.'];
const RESPUESTA = ["Will do! I'll put", 'up a little', 'resistance, to', 'make it look good!'];
/** palabra a palabra, al ritmo de la voz: cuadro en que aparece cada una */
const T_MEN = [1178, 1186, 1190, 1203, 1207, 1213, 1216, 1218];
const T_RES = [1263, 1268, 1285, 1287, 1291, 1294, 1295, 1302, 1319, 1322, 1326, 1328, 1333];
const caraPeq = (g: CanvasRenderingContext2D, x: number, y: number, r: number, id: 'rojo' | 'azul') => {
  g.save();
  g.beginPath();
  g.arc(x, y, r, 0, 7);
  g.clip();
  g.drawImage((id === 'rojo' ? CARA(ROJO, 'smsRojo', { expr: 'nervous', seed: 3 }) : CARA(AZUL, 'smsAzul', { expr: 'smile', seed: 5 })).image as HTMLCanvasElement, x - r, y - r, r * 2, r * 2);
  g.restore();
  g.lineWidth = 7;
  g.strokeStyle = '#241726';
  g.beginPath();
  g.arc(x, y, r, 0, 7);
  g.stroke();
};
const PINTA_MOVIL = (g: CanvasRenderingContext2D, f: number, v: number) => {
  const W = 900;
  const H = 980;
  const fo = g.createLinearGradient(0, 0, 0, H);
  fo.addColorStop(0, '#dff2ff');
  fo.addColorStop(1, '#a9d4f8');
  g.fillStyle = fo;
  g.fillRect(0, 0, W, H);
  // barra de arriba: antena, sobre y batería
  g.fillStyle = '#2b5fc0';
  g.fillRect(0, 0, W, 96);
  g.fillStyle = '#ffffff';
  for (let i = 0; i < 4; i++) g.fillRect(28 + i * 20, 66 - i * 13, 13, 12 + i * 13);
  g.lineWidth = 6;
  g.strokeStyle = '#ffffff';
  g.strokeRect(W - 118, 30, 78, 38);
  g.fillRect(W - 40, 42, 9, 14);
  g.fillRect(W - 110, 38, 46, 22);
  g.font = '54px Cabina';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(v === 0 ? 'New message' : 'Reply', W / 2, 51);
  const globo = (L: string[], T: number[], y0: number, dcha: boolean, color: string, tinta: string, id: 'rojo' | 'azul', px: number) => {
    const palabras = L.map((l) => l.split(' '));
    const h = L.length * px * 1.22 + 74;
    const x0 = dcha ? 40 : 190;
    const w = 670;
    const e = f - (T[0] - 7);
    if (e <= 0) return;
    const k = rebote(e / 8);
    g.save();
    g.translate(dcha ? x0 + w : x0, y0 + h);
    g.scale(k, k);
    g.translate(-(dcha ? x0 + w : x0), -(y0 + h));
    g.fillStyle = 'rgba(30,60,110,0.22)';
    g.beginPath();
    g.roundRect(x0 + 6, y0 + 12, w, h, 54);
    g.fill();
    g.fillStyle = color;
    g.strokeStyle = '#241726';
    g.lineWidth = 8;
    g.beginPath();
    g.roundRect(x0, y0, w, h, 54);
    g.fill();
    g.stroke();
    g.beginPath();
    const bx = dcha ? x0 + w - 4 : x0 + 4;
    const q = dcha ? 1 : -1;
    g.moveTo(bx - q * 60, y0 + h - 4);
    g.lineTo(bx + q * 34, y0 + h + 34);
    g.lineTo(bx - q * 6, y0 + h - 60);
    g.fill();
    g.beginPath();
    g.moveTo(bx - q * 62, y0 + h);
    g.lineTo(bx + q * 34, y0 + h + 34);
    g.lineTo(bx, y0 + h - 58);
    g.stroke();
    g.fillStyle = tinta;
    g.font = `${px}px Cabina`;
    g.textAlign = 'left';
    let n = 0;
    palabras.forEach((ws, i) => {
      let x = x0 + 44;
      const y = y0 + 40 + px * 0.6 + i * px * 1.22;
      for (const p of ws) {
        const t = f - T[n];
        if (t > -2) {
          const e2 = Math.min(1, (t + 2) / 4);
          const s0 = 0.55 + 0.45 * e2 * (2 - e2);
          const an = g.measureText(p).width;
          g.save();
          g.translate(x + an / 2, y + (1 - e2) * px * 0.2);
          g.scale(s0, s0);
          g.globalAlpha = Math.min(1, e2 * 1.6);
          g.fillText(p, -an / 2, 0);
          g.restore();
        }
        x += g.measureText(p + ' ').width;
        n++;
      }
    });
    g.restore();
    caraPeq(g, dcha ? 806 : 96, y0 + h + 6, 78, id);
  };
  if (v === 0) globo(MENSAJE, T_MEN, 250, false, '#ffffff', '#1c2030', 'rojo', 92);
  else {
    globo(MENSAJE, [0, 0, 0, 0, 0, 0, 0, 0], 122, false, '#ffffff', '#6a7088', 'rojo', 58);
    globo(RESPUESTA, T_RES, 470, true, '#b9f58a', '#14301c', 'azul', 74);
  }
  // reflejo del cristal
  const br = g.createLinearGradient(0, 0, W, H);
  br.addColorStop(0, 'rgba(255,255,255,0.34)');
  br.addColorStop(0.3, 'rgba(255,255,255,0.05)');
  br.addColorStop(0.31, 'rgba(255,255,255,0)');
  g.fillStyle = br;
  g.fillRect(0, 0, W, H);
};
/** 0 el mensaje · 1 la respuesta: el móvil de tapa, enorme, en la oscuridad, con la pantalla que alumbra */
export function movil(M: Mundo, v: number) {
  const R = M.root;
  const G = new THREE.Group();
  G.position.set(0, 1.45, 0);
  R.add(G);
  ponerEscultura(G, 'movil', 0, 0, 0, 1.1, 0, { luz: 0.5, propia: 0.03, brillo: '#8a86a0', pulido: 46, tinte: v ? '#9ab8ff' : '#ff9aa8' });
  const cv = document.createElement('canvas');
  cv.width = 900;
  cv.height = 980;
  const g = cv.getContext('2d')!;
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  const p = new THREE.Mesh(new THREE.PlaneGeometry(0.90 * 1.1, 0.98 * 1.1), new THREE.MeshBasicMaterial({ map: tex, color: '#f4f4f4' }));
  p.position.set(0, 0.66 * 1.1, 0.052);
  p.layers.set(NOINK);
  G.add(p);
  halo(R, 0, 2.2, -0.35, v ? '#7ad0ff' : '#8fd0ff', 5.4, 0.55);
  let ant = -1;
  M.anim.push((t) => {
    const f = Math.round(t * FPS * 2) / 2;
    G.rotation.set(-0.05 + 0.02 * Math.sin(t * 1.1), 0.05 * Math.sin(t * 0.9), 0.015 * Math.sin(t * 1.4));
    if (f === ant) return;
    ant = f;
    PINTA_MOVIL(g, f, v);
    tex.needsUpdate = true;
  });
  // ciudad de noche muy desenfocada detrás: discos de luz
  const B = new THREE.Group();
  R.add(B);
  for (let i = 0; i < 70; i++) {
    const m = new THREE.Mesh(new THREE.CircleGeometry(0.22 + 0.42 * hh(i, 3), 24), new THREE.MeshBasicMaterial({ color: ['#ff7a5a', '#ffd06a', '#5ab0ff', '#c07aff', '#ff6ab0'][i % 5], transparent: true, opacity: 0.12 + 0.24 * hh(i, 4), blending: THREE.AdditiveBlending, depthWrite: false }));
    m.position.set((hh(i, 5) - 0.5) * 13, -1.5 + hh(i, 6) * 8.5, -7 - hh(i, 7) * 3);
    m.layers.set(NOINK);
    B.add(m);
  }
  const fo = new THREE.Mesh(new THREE.PlaneGeometry(40, 30), new THREE.MeshBasicMaterial({ color: '#10122e' }));
  fo.position.set(0, 3, -12);
  fo.layers.set(NOINK);
  R.add(fo);
  polvillo(M, 70, [0, 1.6, 0.6], [3.4, 3.4, 1.6], '#a8d4ff', 0.55);
  M.focos = [
    { p: [0, 2.2, 1.0], r: 3.2, color: '#9fdcff', k: 0.8 },
    { p: [-3, 3.4, 2.4], r: 8, a: [0, 1.2, 0], abre: 26, borde: 0.6, color: v ? '#8a6aff' : '#ff6a9a', k: 0.8 },
    { p: [3, 0.6, 2.2], r: 8, a: [0, 1.0, 0], abre: 30, borde: 0.6, color: '#ffb45a', k: 0.55 },
  ];
  M.base = { mundo: 0.34, figuras: 0.5 };
}
