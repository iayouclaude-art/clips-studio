// Japón para el corto del sumo (24-12-2026). Todo lo que se ve de cerca está esculpido (herramientas/figuras_sumo.py y
// figuras_sumo2.py); aquí se coloca, se ilumina y se mueve. Regla de este vídeo: cada escena, una luz dominante distinta.
//  - estadio: la pista bajo su techo colgante, las gradas llenas y los focos. Variantes = ambiente de luz:
//    0 combate del gancho y del final (blanco y oro), 1 último día (cálido contra azul, con el tablero de cada uno),
//    2 revancha (rojo y morado), 3 el lanzamiento (blanco frío), 4 el público que se ríe (naranja).
import * as THREE from 'three';
import V from '../../videos/sumo/palabras.json';
import { NOINK } from '../skill/ink';
import { ctex, rep } from '../skill/paint';
import { Pen } from '../skill/toon';
import { luchadorFrente } from '../skill/sumo';
import { lamina, ponerEscultura } from '../esculturas';
import type { Foco, Mundo } from './base';
import { caja, col, glow, halo, hh, lam, mesh, rayo, sueloTex } from './kit';
import { COSA, METALICO, MURO, barra, cil, muchas, plano, rebote, suave, uno } from './londres';
import { AZUL, ROJO, calculadora, marcador, type Ficha } from './japon';
import { publico, type Asiento, type Publico } from './publico';

const PI = Math.PI;
const FPS = 30;
type P3 = [number, number, number];
const PAL = V as { w: string; a: number; b: number }[];
/** segundo del vídeo en que la voz dice la palabra (n = cuál de las veces que sale) */
export const dice = (w: string, n = 0) => (PAL.filter((x) => x.w.toLowerCase().replace(/[^a-z0-9]/g, '') === w)[n]?.a ?? 1e7) / FPS;

// ------------------------------------------------------------------------------------------------ piezas de luz
/** haz de luz con volumen: cono abierto que se ve más donde se mira de frente y se apaga hacia abajo y hacia los bordes */
const CONO_VS = 'varying vec3 vN, vV; varying float vH; void main(){ vH = uv.y; vec4 mv = modelViewMatrix * vec4( position, 1.0 ); vV = normalize( - mv.xyz ); vN = normalize( normalMatrix * normal ); gl_Position = projectionMatrix * mv; }';
const CONO_FS = `uniform vec3 uC; uniform float uK; varying vec3 vN, vV; varying float vH;
  void main(){ float f = pow( abs( dot( normalize( vN ), normalize( vV ) ) ), 2.2 ); gl_FragColor = vec4( uC * uK * f * ( 0.18 + 0.82 * vH * vH ) * smoothstep( 0.0, 0.12, vH ), 1.0 ); }`;
export function cono(R: THREE.Object3D, a: P3, b: P3, r0: number, r1: number, color: string, k: number) {
  const A = new THREE.Vector3(...a);
  const d = new THREE.Vector3(...b).sub(A);
  const g = new THREE.CylinderGeometry(r0, r1, d.length(), 40, 1, true);
  const U = { uC: { value: new THREE.Color(color) }, uK: { value: k } };
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: U, vertexShader: CONO_VS, fragmentShader: CONO_FS, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false }));
  m.position.copy(A).addScaledVector(d, 0.5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), d.clone().normalize());
  m.layers.set(NOINK);
  m.renderOrder = 6;
  R.add(m);
  return U;
}
/** motas de polvo que flotan en la luz */
export function polvillo(M: Mundo, n: number, c: P3, t: P3, color: string, k: number, talla = 0.035) {
  const pos = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) pos.set([c[0] + (hh(i, 61) - 0.5) * t[0], c[1] + (hh(i, 62) - 0.5) * t[1], c[2] + (hh(i, 63) - 0.5) * t[2]], i * 3);
  const g = new THREE.BufferGeometry();
  const at = new THREE.BufferAttribute(pos.slice(), 3);
  g.setAttribute('position', at);
  const m = new THREE.Points(g, new THREE.PointsMaterial({ map: motaTex(), color, size: talla, transparent: true, opacity: k, depthWrite: false, blending: THREE.AdditiveBlending }));
  m.frustumCulled = false;
  m.layers.set(NOINK);
  M.root.add(m);
  M.anim.push((s) => {
    for (let i = 0; i < n; i++) at.setXYZ(i, pos[i * 3] + 0.25 * Math.sin(s * 0.3 + i), pos[i * 3 + 1] + 0.18 * Math.sin(s * 0.23 + i * 1.7), pos[i * 3 + 2] + 0.25 * Math.cos(s * 0.27 + i * 0.7));
    at.needsUpdate = true;
  });
}
const motaTex = () =>
  ctex('motaSumo', 64, 64, (g) => {
    const r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    r.addColorStop(0, 'rgba(255,255,255,1)');
    r.addColorStop(0.4, 'rgba(255,255,255,0.5)');
    r.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = r;
    g.fillRect(0, 0, 64, 64);
  });

// ------------------------------------------------------------------------------------------------ el estadio
/** planta de las gradas: cuadrada con las esquinas redondeadas (como la de verdad); punto a distancia r del centro */
const planta = (r: number, a: number): [number, number] => {
  const c = Math.cos(a);
  const s = Math.sin(a);
  const d = r / (Math.abs(c) ** 4.5 + Math.abs(s) ** 4.5) ** (1 / 4.5);
  return [c * d, s * d];
};
/** banda entre dos plantas (peldaño, tabica, pasamanos): dos radios y dos alturas */
const banda = (R: THREE.Object3D, r0: number, y0: number, r1: number, y1: number, mat: THREE.Material, n = 128, sombra = false) => {
  const pos: number[] = [];
  const uv: number[] = [];
  const idx: number[] = [];
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * PI * 2;
    const [x0, z0] = planta(r0, a);
    const [x1, z1] = planta(r1, a);
    pos.push(x0, y0, z0, x1, y1, z1);
    uv.push((a * r0) / 2, 0, (a * r0) / 2, 1);
    if (i < n) {
      const k = i * 2;
      idx.push(k, k + 2, k + 1, k + 1, k + 2, k + 3);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  const m = new THREE.Mesh(g, mat);
  m.receiveShadow = true;
  m.castShadow = sombra;
  R.add(m);
  return m;
};
/** asientos de una fila, separados `paso` metros por la planta; deja libres los pasillos */
const fila = (L: Asiento[], r: number, y: number, paso: number, lejos: number, sem: number, otro = false, k = 1) => {
  const N = 1440;
  let n = sem * 1000;
  let resto = hh(sem, 3) * paso;
  let [x0, z0] = planta(r, 0);
  for (let i = 1; i <= N; i++) {
    const a = (i / N) * PI * 2;
    const [x1, z1] = planta(r, a);
    const d = Math.hypot(x1 - x0, z1 - z0);
    resto += d;
    if (resto >= paso) {
      resto -= paso;
      n++;
      // pasillos: los dos de los luchadores (este y oeste) y seis escaleras
      const pas = [0, PI, PI / 2 + 0.42, PI / 2 - 0.42, -PI / 2 + 0.42, -PI / 2 - 0.42].some((b, j) => {
        const q = Math.abs(((a - b + PI * 3) % (PI * 2)) - PI);
        return q * r < (j < 2 ? 1.25 : 0.62);
      });
      // el hueco de los dos cerebritos, al fondo, detrás de la pista
      // (y en la escena de las risas, otro enfrente para los hinchas)
      const hueco = Math.abs(x1) < 1.75 && ((z1 < -5.4 && z1 > -8.9) || (otro && z1 > 5.4 && z1 < 8.0));
      if (!pas && !hueco && hh(n, 4) > 0.03) L.push({ x: x1 + (hh(n, 5) - 0.5) * 0.12, y, z: z1 + (hh(n, 6) - 0.5) * 0.12, lejos: Math.min(1, Math.max(0, lejos + (hh(n, 7) - 0.5) * 0.16)), k });
    }
    x0 = x1;
    z0 = z1;
  }
};
const RETRATO = (k: number) =>
  ctex('retratoSumo' + k, 512, 742, (g) => {
    const f = g.createLinearGradient(0, 0, 0, 742);
    const C = [['#f7e3a8', '#d9963a'], ['#dfe9ff', '#6f8fd8'], ['#ffd9e4', '#c85a8a'], ['#e4f6d8', '#5aa06a']][k % 4];
    f.addColorStop(0, C[0]);
    f.addColorStop(1, C[1]);
    g.fillStyle = f;
    g.fillRect(0, 0, 512, 742);
    g.save();
    g.translate(256 - 300 * 0.8, 26);
    g.scale(0.8, 0.8);
    luchadorFrente(new Pen(g), { faja: ['#f3c33f', '#8a4ae0', '#1fa08c', '#d6293a'][k % 4], gala: ['#8a2433', '#27408f', '#6d2bb0', '#1f7a5a'][k % 4], barriga: 1 + 0.1 * (k % 3), cejas: k % 2 === 0, bigote: k % 5 === 3, cabeza: k + 11 }, { expr: (['stern', 'proud', 'determined', 'angry'] as const)[k % 4], reloj: 0.4, seed: k + 11, facing: 0, light: -2.2 });
    g.restore();
  });
/** pancarta vertical con pincelada negra: 満員御礼, «hoy está lleno» */
const PANCARTA = (txt: string, fondo: string, tinta: string) =>
  ctex('pancarta' + txt + fondo, 256, 1024, (g) => {
    g.fillStyle = fondo;
    g.fillRect(0, 0, 256, 1024);
    g.strokeStyle = '#d6293a';
    g.lineWidth = 18;
    g.strokeRect(14, 14, 228, 996);
    g.fillStyle = tinta;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    const s = Math.min(215, 960 / txt.length);
    g.font = `${s}px Pincel`;
    [...txt].forEach((c, i) => g.fillText(c, 128, 40 + (944 * (i + 0.5)) / txt.length));
  });
const MOQUETA = () => sueloTex('moquetaSumo', '#5c2248', ['#6e2b55', '#4b1a3c', '#64264f'], ['#7e3763', '#3c1430'], 200);

/** ambiente de luz de cada combate: color y fuerza del foco de arriba, relleno, contraluces, base y color del público */
interface Clima {
  arriba: string;
  ka: number;
  izq: string;
  ki: number;
  der: string;
  kd: number;
  base: [number, number];
  cerca: P3;
  lejos: P3;
  haz: string;
  kh: number;
  animo: number;
  flases: number;
}
const CLIMAS: Clima[] = [
  { arriba: '#fff1cf', ka: 1.25, izq: '#ffb45a', ki: 0.5, der: '#7f8dff', kd: 0.55, base: [0.3, 0.5], cerca: [0.72, 0.6, 0.7], lejos: [0.16, 0.12, 0.3], haz: '#ffe2a0', kh: 0.2, animo: 0.3, flases: 0.01 },
  { arriba: '#ffd38a', ka: 1.15, izq: '#ff8a3a', ki: 0.7, der: '#3f8fff', kd: 0.95, base: [0.27, 0.46], cerca: [0.62, 0.5, 0.62], lejos: [0.1, 0.11, 0.32], haz: '#ffc878', kh: 0.17, animo: 0.22, flases: 0.012 },
  { arriba: '#ffb0a0', ka: 0.95, izq: '#ff3d5a', ki: 1.0, der: '#9a4dff', kd: 1.05, base: [0.24, 0.44], cerca: [0.62, 0.36, 0.56], lejos: [0.17, 0.06, 0.26], haz: '#ff8f9a', kh: 0.19, animo: 0.3, flases: 0.012 },
  { arriba: '#fff6e2', ka: 1.3, izq: '#5fd0ff', ki: 0.6, der: '#ffbf5a', kd: 0.65, base: [0.32, 0.52], cerca: [0.74, 0.68, 0.78], lejos: [0.12, 0.15, 0.36], haz: '#eaf2ff', kh: 0.19, animo: 0.42, flases: 0.018 },
  { arriba: '#ffc98a', ka: 1.1, izq: '#ff7a2e', ki: 0.95, der: '#ffd45a', kd: 0.8, base: [0.36, 0.6], cerca: [0.86, 0.62, 0.5], lejos: [0.3, 0.12, 0.16], haz: '#ffb45a', kh: 0.17, animo: 0.9, flases: 0.006 },
];

/** cojines que el público tira: salen de `a` en el cuadro f, llegan a `b` d cuadros después, rebotan y caen al suelo `y` */
function cojines(M: Mundo, L: { f: number; d: number; a: P3; b: P3; y: number; r?: P3 }[]) {
  L.forEach((q, i) => {
    const c = ponerEscultura(M.root, 'cojin', 0, 0, 0, 1.15, 0, { luz: 0.45, tinte: ['#ffffff', '#ff9aa8', '#9ab8ff', '#ffe08a'][i % 4] });
    // rebotan de golpe y se van a los lados (si se quedaban flotando tapaban la cara mareada)
    const lado = q.b[0] < 0 ? -1 : 1;
    const v = q.r ?? [lado * (2.6 + 1.6 * hh(i, 7)), 2.4 + hh(i, 8), 1.4 + hh(i, 9) * 1.4];
    M.anim.push((s) => {
      const f = s * FPS;
      const e = (f - q.f) / q.d;
      c.visible = e > 0;
      if (e <= 0) return;
      if (e < 1) c.position.set(q.a[0] + (q.b[0] - q.a[0]) * e, q.a[1] + (q.b[1] - q.a[1]) * e + 1.1 * Math.sin(e * PI) * 0.5, q.a[2] + (q.b[2] - q.a[2]) * e);
      else {
        const w = (f - q.f - q.d) / FPS;
        c.position.set(q.b[0] + v[0] * w, Math.max(q.y + 0.05, q.b[1] + v[1] * w - 8 * w * w), q.b[2] + v[2] * w);
      }
      const g = Math.min(e, 1) * 9 + Math.max(0, Math.min(1.2, (f - q.f - q.d) / FPS)) * 7;
      c.rotation.set(1.2 + g * 0.6 + i, g + i * 2, 0.4);
    });
  });
}

export function estadio(M: Mundo, v: number) {
  const R = M.root;
  const C = CLIMAS[v % CLIMAS.length];
  const SU = -0.56; // suelo de la sala; la pista queda a y = 0
  // --- suelo y pista
  const t = rep(MOQUETA(), 14, 14);
  const s = mesh(new THREE.CircleGeometry(30, 48), lam('moquetaSumo', () => ({ map: t })), false);
  s.rotation.x = -PI / 2;
  s.position.y = SU;
  R.add(s);
  ponerEscultura(R, 'dohyo', 0, SU, 0, 1, 0, { luz: 0.4 });
  for (const [x, z] of [[-3.0, -2.95], [3.0, -2.95], [-3.0, 2.95], [3.0, 2.95]] as const) ponerEscultura(R, 'cestasal', x, 0, z, 0.62, x, COSA);
  for (const [x, z] of [[-4.35, -3.6], [4.35, -3.6], [-4.35, 3.6], [4.35, 3.6]] as const) ponerEscultura(R, 'cubo', x, SU, z, 0.8, x * 2, COSA);
  for (const [x, z, a] of [[0, -4.75, 0], [-4.75, -0.2, PI / 2], [4.75, -0.2, -PI / 2], [-1.3, 4.95, PI], [1.3, 4.95, PI]] as const) ponerEscultura(R, 'cojin', x, SU, z, 1.25, a, { luz: 0.4 });

  // --- techo colgante con su cortina, las cuatro borlas de colores y los cables
  const T = new THREE.Group();
  T.position.y = 5.1;
  R.add(T);
  ponerEscultura(T, 'tejado', 0, 0, 0, 1, 0, { luz: 0.5, propia: 0.05, sombra: false });
  const borlas = ([[-3.35, -3.05, '#3aa860'], [3.35, -3.05, '#f4f1ea'], [-3.35, 3.05, '#3a3548'], [3.35, 3.05, '#e2362f']] as const).map(([x, z, c]) => ponerEscultura(T, 'borla', x, 0.1, z, 0.82, 0, { luz: 0.5, tinte: c, sombra: false }));
  M.anim.push((q) => borlas.forEach((b, i) => b.rotation.set(0.03 * Math.sin(q * 1.3 + i), 0, 0.035 * Math.sin(q * 1.1 + i * 2))));
  for (const x of [-2.6, 2.6]) for (const z of [-2.2, 2.2]) barra(R, [x * 0.6, 8.2, z * 0.4], [x, 21, z], 0.03, col('#1b1724'));
  // tubos de luz bajo el techo
  for (const z of [-2.2, 0, 2.2]) {
    const b = mesh(new THREE.BoxGeometry(5.6, 0.07, 0.22), glow('#fff3d6'), false);
    b.position.set(0, 5.62, z);
    R.add(b);
  }

  // --- gradas de abajo, pasillo y anfiteatro
  const peld = lam('gradaSumo', () => ({ color: '#7a2540' }));
  const tab = lam('gradaSumo2', () => ({ color: '#43142c' }));
  const laton = lam('gradaLaton', () => ({ color: '#b98a3e' }));
  const muro = lam('gradaMuro', () => ({ color: '#2c2148' }));
  const L: Asiento[] = [];
  fila(L, 5.95, SU, 0.72, 0, 1, v === 4);
  let y = SU;
  for (let i = 0; i < 14; i++) {
    const r = 6.7 + i * 1.14;
    const y1 = SU + 0.3 + i * 0.4;
    banda(R, r, y, r, y1, tab);
    banda(R, r, y1, r + 1.14, y1, peld);
    banda(R, r + 0.03, y1 + 0.2, r + 0.03, y1 + 0.25, laton, 96);
    y = y1;
    fila(L, r + 0.62, y1, 0.62, 0.05 + (i / 14) * 0.5, 10 + i, v === 4);
  }
  const rf = 6.7 + 14 * 1.14;
  // pared del pasillo con sus luces y las puertas
  banda(R, rf, y, rf, y + 2.6, muro);
  banda(R, rf - 0.02, y + 2.42, rf - 0.02, y + 2.5, lam('tiraLuzSumo', () => ({ color: '#ffcf7a', emissive: '#ffb648', emissiveIntensity: 1.1 })), 96);
  const luz = glow('#ffd58a');
  for (let i = 0; i < 28; i++) {
    const [x, z] = planta(rf - 0.06, (i / 28) * PI * 2 + 0.05);
    const p = mesh(new THREE.BoxGeometry(0.34, 0.5, 0.34), luz, false);
    p.position.set(x, y + 1.6, z);
    R.add(p);
  }
  let ya = y + 2.6;
  for (let i = 0; i < 12; i++) {
    const r = rf + i * 1.05;
    const y1 = ya + (i ? 0.55 : 0);
    if (i) banda(R, r, ya, r, y1, tab);
    banda(R, r, y1, r + 1.05, y1, peld);
    if (i === 0) banda(R, r + 0.02, y1, r + 0.02, y1 + 0.55, muro);
    ya = y1;
    fila(L, r + 0.6, y1, 0.64, 0.6 + (i / 12) * 0.4, 40 + i);
  }
  const rt = rf + 12 * 1.05;
  banda(R, rt, ya, rt, 21, muro);

  // --- retratos gigantes de campeones y pancartas
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * PI * 2 + PI / 12;
    const [x, z] = planta(rt - 0.7, a);
    const G = new THREE.Group();
    G.position.set(x, ya + 3.0, z);
    G.rotation.y = Math.atan2(-x, -z);
    G.scale.setScalar(1.25);
    R.add(G);
    plano(G, 2.02, 2.92, lam('retratoSumo' + (i % 8), () => ({ map: RETRATO(i % 8), emissive: '#ffffff', emissiveMap: RETRATO(i % 8), emissiveIntensity: 0.16 })), 0, 0, 0.02);
    ponerEscultura(G, 'marcoret', 0, 0, 0, 1, 0, { ...METALICO, sombra: false });
  }
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * PI * 2 + PI / 8 + (i % 2 ? 0.16 : -0.16);
    const [x, z] = planta(rf + 1.2, a);
    const G = new THREE.Group();
    G.position.set(x, 12.4, z);
    G.rotation.y = Math.atan2(-x, -z);
    R.add(G);
    const m = lam('pancartaSumo' + (i % 2), () => ({ map: PANCARTA(i % 2 ? '大相撲' : '満員御礼', i % 2 ? '#d6293a' : '#fbf7ec', i % 2 ? '#ffffff' : '#1c1822'), side: THREE.DoubleSide }));
    plano(G, 1.5, 6, m, 0, 0, 0);
    barra(G, [-0.95, 3.02, 0], [0.95, 3.02, 0], 0.06, laton);
    barra(G, [0, 3, 0], [0, 9, 0], 0.02, muro);
  }

  // --- techo del pabellón: cerchas y filas de focos
  const te = mesh(new THREE.CircleGeometry(48, 40), lam('techoSumo', () => ({ color: '#17122a' })), false);
  te.rotation.x = PI / 2;
  te.position.y = 21;
  R.add(te);
  const hierro = lam('hierroSumo', () => ({ color: '#3a3358' }));
  for (let i = -3; i <= 3; i++) {
    caja(R, 0.3, 0.5, 76, hierro, i * 8, 19.6, 0).castShadow = false;
    caja(R, 76, 0.3, 0.3, hierro, 0, 20.1, i * 8).castShadow = false;
  }
  const foco = glow('#fff2cf');
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * PI * 2;
    const x = Math.cos(a) * 13;
    const z = Math.sin(a) * 13;
    cil(R, 0.24, 0.34, 0.5, hierro, x, 19.1, z, 10, false);
    const b = mesh(new THREE.CircleGeometry(0.3, 14), foco, false);
    b.rotation.x = PI / 2;
    b.position.set(x, 18.83, z);
    R.add(b);
    if (i % 2 === 0) halo(R, x, 18.7, z, C.haz, 3.2, 0.5);
  }

  // --- luz: el foco grande de arriba y dos de color a los lados, con sus haces
  const campana = cono(R, [0, 5.0, 0], [0, 0.05, 0], 2.3, 3.5, C.haz, C.kh);
  const hazes = ([[-13, 18.8, -7, C.izq], [13, 18.8, -7, C.der], [-9, 18.8, -12, C.haz], [9, 18.8, -12, C.haz]] as const).map(([x, y0, z, c], i) => cono(R, [x, y0, z], [x * 0.13, 0.2, z * 0.1], 0.25, 2.5, c, i < 2 ? 0.13 : 0.07));
  polvillo(M, 160, [0, 2.6, 0], [8, 5, 8], C.haz, 0.5);
  const L0: Foco[] = [
    { p: [0, 9, 0.6], r: 16, a: [0, 0, 0], abre: 27, borde: 0.45, color: C.arriba, k: C.ka },
    { p: [-10, 9, 4], r: 24, a: [0, 0.6, 0], abre: 17, borde: 0.6, color: C.izq, k: C.ki },
    { p: [10, 9, 4], r: 24, a: [0, 0.6, 0], abre: 17, borde: 0.6, color: C.der, k: C.kd },
    // lo que rebota de la pista en las primeras filas
    { p: [0, 3.4, 0], r: 15, color: C.arriba, k: 0.42 },
  ];
  M.focos = L0;
  M.base = { mundo: C.base[0], figuras: C.base[1] };

  // (antes que el público: si se decide después, los de delante se agachan un cuadro tarde)
  const cen = new THREE.Vector3(0, 1, 0);
  let P: Publico | null = null;
  M.anim.push((q, cam) => {
    if (!P) return;
    const d = cam.position.distanceTo(cen);
    P.abre = cam.position.y < 4 ? d - 4.6 : 0;
    // de cerca, el público es fondo: más oscuro y más morado para que las caras destaquen; de lejos, se ve entero
    const k = 0.7 + 0.3 * suave((d - 6) / 12);
    P.cerca.setRGB(C.cerca[0] * k, C.cerca[1] * k * 0.98, C.cerca[2] * k);
    P.lejos.setRGB(...C.lejos);
  });
  P = publico(R, L, M.anim, 3 + v);
  P.animo = C.animo;
  P.flases = C.flases;
  if (v === 0) {
    // la mesita de los dos cerebritos, con su calculadora gigante
    const tela = lam('telaMesita', () => ({ color: '#b3202c' }));
    caja(R, 2.0, 0.6, 0.86, tela, 0, SU, -5.86);
    caja(R, 2.08, 0.05, 0.94, lam('tapaMesita', () => ({ color: '#d8323c' })), 0, SU + 0.6, -5.86);
    for (let i = 0; i < 26; i++) caja(R, 0.05, 0.1, 0.02, lam('flecoMesita', () => ({ color: '#f3c33f' })), -0.98 + i * 0.0784, SU + 0.5, -5.42);
    const f0 = 219;
    calculadora(M, R, 0, SU + 0.65, -5.76, 0.98, 0, (q) => {
      const f = q * FPS;
      if (f >= f0) return Math.floor((f - f0) / 4) % 2 && f < f0 + 12 ? ' ' : 'GOTCHA!';
      return String(1000000 + Math.floor(hh(Math.floor(f / 2), 3) * 8999999));
    }, [[0, 0.62, -0.60], [0, 1.05, -0.64], [0.03, 1.5, -0.56], [0.32, 1.92, -0.4], [0.88, 1.9, -0.16], [1.3, 1.34, 0.06], [1.42, 0.45, 0.26], [1.46, -0.35, 0.44], [1.44, -0.62, 1.0], [1.3, -0.63, 1.9]], 0.5);
    // verde de la pantalla en las caras, y un foco cálido para que no queden apagados
    L0.push({ p: [0, SU + 1.5, -5.5], r: 2.4, color: '#5dff92', k: 0.5 }, { p: [0.2, 2.1, -3.9], r: 4.6, a: [0, 0.6, -6.8], abre: 34, borde: 0.7, color: '#ffe2b4', k: 0.55 });
  } else if (v === 1) {
    // el tablero de cada uno, detrás de su rincón: siete victorias contra ocho
    const cuenta = (n: number): Ficha[] => Array.from({ length: 14 }, (_, i) => ({ t: -9, v: i < n ? 1 : -1 }));
    for (const [q, x, n, id, expr] of [[ROJO, -1.5, 7, 'rojoSudor', 'nervous'], [AZUL, 1.5, 8, 'azulFeliz', 'grin']] as const) {
      caja(R, 2.3, 1.42, 0.8, lam('peanaTablero', () => ({ color: '#6a3a22' })), x, SU, -4.55);
      marcador(M, R, x, SU + 1.42, -4.5, 0.98, x < 0 ? 0.12 : -0.12, { q, id, o: { expr, seed: q.cabeza } }, cuenta(n));
    }
  }
  if (v === 2 || v === 4) L0.push({ p: [0.3, 2.4, -3.6], r: 5.2, a: [0, 0.6, -7], abre: 34, borde: 0.7, color: v === 2 ? '#ffd2c0' : '#ffe0b0', k: v === 2 ? 0.7 : 0.5 });
  if (v === 4) {
    // la lluvia de cojines encima de los cerebritos
    cojines(M, [
      { f: 769, d: 8, a: [1.6, 2.4, -1.2], b: [-0.42, 1.1, -6.52], y: SU },
      { f: 774, d: 8, a: [-2.0, 2.8, -1.6], b: [0.44, 0.98, -6.5], y: SU },
      { f: 778, d: 9, a: [0.4, 3.2, -1.0], b: [-0.62, 0.7, -6.52], y: SU },
      { f: 782, d: 8, a: [2.2, 2.0, -1.8], b: [0.66, 0.62, -6.5], y: SU },
      { f: 770, d: 14, a: [-2.8, 2.2, -2.0], b: [-1.6, 0.3, -7.4], y: 0.14 },
      { f: 776, d: 12, a: [2.8, 2.6, -2.2], b: [1.5, 0.5, -7.6], y: 0.14 },
    ]);
  }
  M.anim.push((q, cam) => {
    // la luz con cuerpo solo se ve desde lejos: con la cámara dentro o al lado, lo velaba todo de marrón
    const lejos = suave((cam.position.distanceTo(cen) - 10) / 9);
    campana.uK.value = C.kh * lejos;
    hazes[2].uK.value = hazes[3].uK.value = 0.07 * (0.35 + 0.65 * lejos);
    // los focos de color respiran un poco
    hazes[0].uK.value = 0.13 * (0.45 + 0.55 * lejos) * (0.9 + 0.1 * Math.sin(q * 2.1));
    hazes[1].uK.value = 0.13 * (0.45 + 0.55 * lejos) * (0.9 + 0.1 * Math.sin(q * 1.8 + 1));
  });
}
