// Los demás sitios del corto del sumo (24-12-2026): la calle del torneo, el baño, el despacho de los economistas, el
// vestuario, el aula, la rueda de prensa, la comisaría y el móvil gigante. Las piezas, esculpidas (herramientas/figuras_sumo*.py).
// Cada sitio tiene su luz: calle de mediodía, baño de farol y vapor, despacho de noche con la pantalla verde, vestuario con
// una sola lámpara, aula de mañana con rayos, prensa con flases, comisaría azul y móvil en negro.
import * as THREE from 'three';
import { NOINK } from '../skill/ink';
import { ctex } from '../skill/paint';
import { Pen } from '../skill/toon';
import { luchadorFrente, type OpcSumo, type Sumo } from '../skill/sumo';
import { esculturas, imagenDe, lamina, ponerEscultura, type OpcEscultura } from '../esculturas';
import type { Foco, Mundo } from './base';
import { caja, col, glow, halo, hh, lam, mesh, rayo } from './kit';
import { COSA, METALICO, barra, cil, plano, rebote, suave, uno } from './londres';
import { publico, type Asiento } from './publico';
import { cono, dice, polvillo } from './sumo';
import { CAIDAS, HATILLO, MONTON, VUELO, hunde, vuelo } from '../../videos/sumo/final';

const PI = Math.PI;
const FPS = 30;
type P3 = [number, number, number];
/** cuadro del vídeo → segundos */
const s = (f: number) => f / FPS;

export const ROJO: Sumo = { faja: '#d6293a', flecos: '#f0a23a', cejas: true, tirita: true, cabeza: 3 };
export const AZUL: Sumo = { faja: '#2456c9', flecos: '#7fb4ff', barriga: 1.1, lunar: true, cabeza: 5 };

/** pared con una talla plana, de (x0, z0) a (x1, z1): la cara buena mira a la izquierda de quien la recorre */
export const pared = (R: THREE.Object3D, n: string, a: [number, number], b: [number, number], h: number, o: OpcEscultura, u0 = 0, y0 = 0) => {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const dx = (b[0] - a[0]) / L;
  const dz = (b[1] - a[1]) / L;
  return lamina(R, n, [u0, u0 + L], [0, h], 1, 1, (u, w) => [a[0] + dx * (u - u0), y0 + w, a[1] + dz * (u - u0)], o);
};
export const piso = (R: THREE.Object3D, n: string, x0: number, x1: number, z0: number, z1: number, o: OpcEscultura, y = 0) => lamina(R, n, [0, x1 - x0], [0, z1 - z0], 1, 1, (u, w) => [x0 + u, y, z1 - w], o);

// ------------------------------------------------------------------------------------------------ el tablero de victorias
export const CARA = (q: Sumo, id: string, o: OpcSumo) =>
  ctex('caraSumo' + id, 512, 512, (g) => {
    const f = g.createRadialGradient(256, 210, 40, 256, 256, 300);
    f.addColorStop(0, '#fff6dc');
    f.addColorStop(1, '#f2c25a');
    g.fillStyle = f;
    g.fillRect(0, 0, 512, 512);
    g.save();
    g.translate(256 - 300 * 1.22, 268 - 288 * 1.22);
    g.scale(1.22, 1.22);
    luchadorFrente(new Pen(g), q, { reloj: 0.4, facing: 0, light: -2.2, ...o });
    g.restore();
  });
/** fondo claro de los huecos vacíos: madera hundida con su sombra (el azul noche de antes parecía una ficha negra) */
const HUECO = () =>
  ctex('huecoTablero', 256, 256, (g) => {
    g.fillStyle = '#b57a48';
    g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 26; i++) {
      g.fillStyle = i % 2 ? 'rgba(80,40,20,0.16)' : 'rgba(255,214,160,0.14)';
      g.fillRect(0, i * 10 + 4 * hh(i, 5), 256, 3 + 4 * hh(i, 6));
    }
    const s = g.createRadialGradient(140, 156, 40, 128, 128, 134);
    s.addColorStop(0, 'rgba(50,18,20,0)');
    s.addColorStop(0.72, 'rgba(50,18,20,0.12)');
    s.addColorStop(1, 'rgba(40,12,20,0.85)');
    g.fillStyle = s;
    g.fillRect(0, 0, 256, 256);
  });
/** marca a brocha de cada ficha: visto verde en la blanca, aspa roja en la negra (se entiende sin saber de sumo) */
const MARCA = (gana: boolean) =>
  ctex('marcaFicha' + gana, 256, 256, (g) => {
    g.lineCap = g.lineJoin = 'round';
    const L = gana ? [[[58, 134], [108, 190], [204, 66]]] : [[[70, 70], [188, 188]], [[190, 68], [68, 190]]];
    for (const [w, c] of [[44, gana ? '#0f6a3c' : '#5a0a14'], [30, gana ? '#25b866' : '#ff3a48']] as const) {
      g.strokeStyle = c;
      g.lineWidth = w;
      for (const q of L) {
        g.beginPath();
        q.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
        g.stroke();
      }
    }
  });
export interface Ficha {
  /** segundo en que cae y resultado: 1 blanca (gana), -1 negra (pierde) */
  t: number;
  v: 1 | -1;
}
/** tablero esculpido con sus quince huecos: cada ficha entra girando y se clava; arriba, la cara del luchador */
export function marcador(M: Mundo, R: THREE.Object3D, x: number, y: number, z: number, k: number, yaw: number, cara: { q: Sumo; id: string; o: OpcSumo }, fichas: Ficha[]) {
  const G = new THREE.Group();
  G.position.set(x, y + 0.63 * k, z);
  G.rotation.y = yaw;
  G.scale.setScalar(k);
  R.add(G);
  ponerEscultura(G, 'tablero', 0, 0, 0, 1, 0, { luz: 0.5, propia: 0.03, brillo: '#4a3a1c', pulido: 30 });
  const m = new THREE.Mesh(new THREE.CircleGeometry(0.424, 44), lam('medallon' + cara.id, () => ({ map: CARA(cara.q, cara.id, cara.o), emissive: '#ffffff', emissiveMap: CARA(cara.q, cara.id, cara.o), emissiveIntensity: 0.34 })));
  m.position.set(0, 2.28, 0.322);
  G.add(m);
  // los quince huecos, de madera clara
  const hu = lam('huecoTablero', () => ({ map: HUECO(), emissive: '#ffffff', emissiveMap: HUECO(), emissiveIntensity: 0.1 }));
  for (let i = 0; i < 15; i++) {
    const h = new THREE.Mesh(new THREE.CircleGeometry(0.173, 32), hu);
    h.position.set((i % 5 - 2) * 0.44, 1.36 - Math.floor(i / 5) * 0.44, -0.012);
    h.receiveShadow = true;
    G.add(h);
  }
  const mm = (v: 1 | -1) => new THREE.MeshBasicMaterial({ map: MARCA(v > 0), transparent: true, depthWrite: false });
  const D = fichas.map((q, i) => {
    const d = ponerEscultura(G, 'ficha', (i % 5 - 2) * 0.44, 1.36 - Math.floor(i / 5) * 0.44, 0.045, 1.02, 0, { luz: 0.6, propia: 0.06, brillo: '#6a6a70', pulido: 40 });
    const a = new THREE.Mesh(new THREE.PlaneGeometry(0.235, 0.235), mm(q.v));
    a.position.z = 0.036 * q.v;
    a.rotation.y = q.v > 0 ? 0 : PI;
    a.layers.set(NOINK);
    a.renderOrder = 3;
    d.add(a);
    return { d, q };
  });
  M.anim.push((t) => {
    for (const { d, q } of D) {
      const e = (t - q.t) / 0.24;
      d.visible = e > 0;
      if (e <= 0) continue;
      const j = rebote(e);
      d.rotation.y = (q.v > 0 ? 0 : PI) + (1 - j) * PI * 3;
      d.position.z = 0.045 + 0.55 * (1 - suave(e));
      d.scale.setScalar(1.02 * (0.6 + 0.4 * suave(e * 1.6)));
    }
  });
  return G;
}

// ------------------------------------------------------------------------------------------------ la calculadora gigante
const SEG: Record<string, string> = { '0': 'abcdef', '1': 'bc', '2': 'abged', '3': 'abgcd', '4': 'fgbc', '5': 'afgcd', '6': 'afgedc', '7': 'abc', '8': 'abcdefg', '9': 'abcdfg', '-': 'g', G: 'afedc', O: 'abcdef', T: 'fged', C: 'afed', H: 'fgbce', A: 'abcefg', L: 'fed', E: 'afged', R: 'ge', S: 'afgcd', ' ': '' };
const PANTALLA = (txt: string) =>
  ctex('pantallaCalc' + txt, 1024, 368, (g) => {
    g.fillStyle = '#0a2416';
    g.fillRect(0, 0, 1024, 368);
    for (let i = 0; i < 46; i++) {
      g.fillStyle = 'rgba(120,255,160,0.035)';
      g.fillRect(0, i * 8, 1024, 3);
    }
    g.lineCap = 'round';
    const L = [...txt];
    const H = 236;
    const paso = Math.min(150, 940 / L.length);
    const W = paso * 0.7;
    const x0 = 1024 - 52 - paso * L.length + paso - W;
    L.forEach((c, i) => {
      const x = x0 + i * paso;
      const y = 66;
      for (const [k, color, w] of [[0, 'rgba(90,255,140,0.28)', 44], [1, '#7dffa0', 22]] as const) {
        void k;
        g.strokeStyle = g.fillStyle = color;
        g.lineWidth = w;
        const li = (a: number, b: number, d: number, e: number) => {
          g.beginPath();
          g.moveTo(a, b);
          g.lineTo(d, e);
          g.stroke();
        };
        if (c === '%') {
          li(x + W - 12, y + 10, x + 12, y + H - 10);
          for (const [a, b] of [[20, 36], [W - 20, H - 36]]) {
            g.beginPath();
            g.arc(x + a, y + b, 20, 0, 7);
            g.stroke();
          }
          continue;
        }
        if (c === '!') {
          li(x + W / 2, y + 8, x + W / 2, y + H * 0.66);
          li(x + W / 2, y + H - 6, x + W / 2, y + H - 5);
          continue;
        }
        const S: Record<string, [number, number, number, number]> = { a: [16, 0, W - 16, 0], b: [W, 18, W, H / 2 - 16], c: [W, H / 2 + 16, W, H - 18], d: [16, H, W - 16, H], e: [0, H / 2 + 16, 0, H - 18], f: [0, 18, 0, H / 2 - 16], g: [16, H / 2, W - 16, H / 2] };
        for (const q of SEG[c.toUpperCase()] ?? '') li(x + S[q][0], y + S[q][1], x + S[q][2], y + S[q][3]);
      }
    });
  });
const TIRA = () =>
  ctex('tiraCalc', 256, 1024, (g) => {
    g.fillStyle = '#fffdf4';
    g.fillRect(0, 0, 256, 1024);
    g.font = '44px Cabina';
    g.textAlign = 'right';
    g.textBaseline = 'middle';
    for (let i = 0; i < 16; i++) {
      const y = 32 + i * 64;
      const r = hh(i, 71);
      const rojo = i % 5 === 2;
      if (rojo) {
        g.fillStyle = '#ffd9dc';
        g.fillRect(10, y - 28, 236, 56);
      }
      g.fillStyle = rojo ? '#d6202c' : '#2a3a8a';
      g.fillText(rojo ? '7-7  !!' : `${7 + Math.round(r * 5)}-${Math.round(hh(i, 72) * 8)}   ${r > 0.5 ? '+' : '-'}`, 232, y);
      g.fillStyle = 'rgba(40,50,90,0.14)';
      g.fillRect(0, y + 31, 256, 2);
    }
  });
/** la calculadora de los cerebritos: la pantalla echa números (texto según el segundo) y el papel sale a chorro */
export function calculadora(M: Mundo, R: THREE.Object3D, x: number, y: number, z: number, k: number, yaw: number, texto: (t: number) => string, papel: P3[] | null, luz = 1) {
  const G = new THREE.Group();
  G.position.set(x, y, z);
  G.rotation.y = yaw;
  G.scale.setScalar(k);
  R.add(G);
  const c = ponerEscultura(G, 'calculadora', 0, 0, 0, 1, 0, { luz: 0.55, propia: 0.05, brillo: '#4a4a50', pulido: 36 });
  const mp = new THREE.MeshBasicMaterial({ map: PANTALLA('0') });
  const p = new THREE.Mesh(new THREE.PlaneGeometry(0.735, 0.262), mp);
  p.position.set(0, 0.392, -0.216);
  p.rotation.x = -0.62;
  G.add(p);
  const h = halo(G, 0, 0.42, -0.12, '#6dff9a', 1.5, 0.34 * luz);
  M.anim.push((t) => {
    mp.map = PANTALLA(texto(t));
    // tiembla al ritmo de las teclas
    c.position.y = 0.006 * Math.abs(Math.sin(t * 41));
    (h.material as THREE.SpriteMaterial).opacity = luz * (0.3 + 0.07 * Math.sin(t * 23));
  });
  if (papel) {
    const cur = new THREE.CatmullRomCurve3(papel.map((q) => new THREE.Vector3(...q)));
    const N = 140;
    const pos: number[] = [];
    const uv: number[] = [];
    const idx: number[] = [];
    const L = cur.getLength();
    // el ancho de la cinta acompaña a la curva (transporte paralelo): así dobla como un listón y no se ve de canto
    const S = new THREE.Vector3(1, 0, 0);
    for (let i = 0; i <= N; i++) {
      const q = cur.getPointAt(i / N);
      const tg = cur.getTangentAt(i / N);
      S.addScaledVector(tg, -S.dot(tg)).normalize();
      const n = new THREE.Vector3().crossVectors(S, tg);
      const tw = 0.05 * Math.sin((i / N) * 11);
      for (const e of [-1, 1]) pos.push(q.x + e * 0.24 * S.x + e * tw * n.x, q.y + e * 0.24 * S.y + e * tw * n.y, q.z + e * 0.24 * S.z + e * tw * n.z);
      uv.push(0, (i / N) * (L / 1.9), 1, (i / N) * (L / 1.9));
      if (i < N) {
        const e = i * 2;
        idx.push(e, e + 1, e + 3, e, e + 3, e + 2);
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(idx);
    g.computeVertexNormals();
    const tex = TIRA().clone();
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.needsUpdate = true;
    const mt = lam('tiraCalc' + x + z, () => ({ map: tex, side: THREE.DoubleSide, emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: 0.14 }));
    const me = mesh(g, mt);
    me.userData.tintaSuave = 0.7;
    G.add(me);
    M.anim.push((t) => (tex.offset.y = -(t * 0.9) % 1));
  }
  return G;
}

// ------------------------------------------------------------------------------------------------ la calle del torneo
const NOBORI: [string, string, string][] = [
  ['大相撲', '#e2362f', '#ffffff'],
  ['横綱', '#2f6fe0', '#ffffff'],
  ['勝山', '#f2b92e', '#1c1822'],
  ['青海', '#1fa08c', '#ffffff'],
  ['赤富士', '#8a45d8', '#ffffff'],
  ['力士', '#ff6a2a', '#ffffff'],
  ['祝勝', '#f0f0f4', '#d6202c'],
];
const TELA = (k: number) =>
  ctex('nobori' + k, 192, 960, (g) => {
    const [txt, f, t] = NOBORI[k % NOBORI.length];
    g.fillStyle = f;
    g.fillRect(0, 0, 192, 960);
    g.fillStyle = 'rgba(255,255,255,0.9)';
    g.fillRect(0, 0, 192, 60);
    g.fillRect(0, 900, 192, 60);
    g.fillStyle = f;
    for (let i = 0; i < 6; i++) g.fillRect(i * 32, i % 2 ? 0 : 30, 32, 30);
    for (let i = 0; i < 6; i++) g.fillRect(i * 32, i % 2 ? 900 : 930, 32, 30);
    g.fillStyle = t;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    const n = txt.length;
    const q = Math.min(176, 760 / n);
    g.font = `${q}px Pincel`;
    [...txt].forEach((c, i) => g.fillText(c, 96, 90 + (780 * (i + 0.5)) / n));
  });
/** alfombra del desfile: olas tejidas, cenefa granate y rombos de oro */
const ALFOMBRA = () =>
  ctex('alfombraDesfile', 800, 1024, (g) => {
    g.fillStyle = '#cf2b3e';
    g.fillRect(0, 0, 800, 1024);
    g.lineWidth = 5;
    for (let j = 0; j < 17; j++) for (let i = -1; i < 7; i++) {
      const x = 100 + i * 100 + (j % 2) * 50;
      const y = j * 64;
      for (const q of [46, 31, 16]) {
        g.strokeStyle = q === 46 ? 'rgba(120,10,34,0.55)' : 'rgba(255,150,120,0.30)';
        g.beginPath();
        g.arc(x + 50, y + 32, q, PI, 0);
        g.stroke();
      }
    }
    for (const x of [0, 700]) {
      g.fillStyle = '#7c1430';
      g.fillRect(x, 0, 100, 1024);
      g.fillStyle = '#f2c44a';
      g.fillRect(x + (x ? 0 : 88), 0, 12, 1024);
      g.fillRect(x + (x ? 88 : 0), 0, 12, 1024);
      for (let k = 0; k < 8; k++) {
        const y = 64 + k * 128;
        g.beginPath();
        g.moveTo(x + 50, y - 44);
        g.lineTo(x + 78, y);
        g.lineTo(x + 50, y + 44);
        g.lineTo(x + 22, y);
        g.fill();
        g.fillStyle = '#cf2b3e';
        g.beginPath();
        g.arc(x + 50, y, 11, 0, 7);
        g.fill();
        g.fillStyle = '#f2c44a';
      }
    }
  });
const RAYAS = () =>
  ctex('rayasKohaku', 256, 128, (g) => {
    for (let i = 0; i < 4; i++) {
      g.fillStyle = i % 2 ? '#fffaf4' : '#e2333c';
      g.fillRect(i * 64, 0, 64, 128);
    }
    const s = g.createLinearGradient(0, 0, 0, 128);
    s.addColorStop(0, 'rgba(0,0,0,0)');
    s.addColorStop(1, 'rgba(60,10,40,0.25)');
    g.fillStyle = s;
    g.fillRect(0, 0, 256, 128);
  });
/** banderas de tela que ondean, cada una en su caña */
function banderas(M: Mundo, R: THREE.Object3D, L: { x: number; z: number; k: number; h?: number }[]) {
  const cana = col('#7a4a2a');
  const T: { at: THREE.BufferAttribute; b: Float32Array; f: number }[] = [];
  for (const [i, q] of L.entries()) {
    const h = q.h ?? 5.4;
    barra(R, [q.x, 0, q.z], [q.x, h + 0.1, q.z], 0.045, cana, true);
    barra(R, [q.x, h - 0.08, q.z], [q.x + 0.82, h - 0.08, q.z], 0.025, cana, true);
    const g = new THREE.PlaneGeometry(0.78, 3.9, 3, 14).translate(0.42, -1.98, 0);
    const m = mesh(g, lam('nobori' + (q.k % 7), () => ({ map: TELA(q.k), side: THREE.DoubleSide })));
    m.position.set(q.x, h - 0.08, q.z);
    R.add(m);
    const at = g.attributes.position as THREE.BufferAttribute;
    T.push({ at, b: (at.array as Float32Array).slice(), f: i * 1.7 });
  }
  M.anim.push((t) => {
    for (const { at, b, f } of T) {
      for (let i = 0; i < at.count; i++) {
        const x = b[i * 3];
        const y = b[i * 3 + 1];
        const a = (x / 0.8) * (0.35 + (-y / 3.9) * 0.65);
        at.setZ(i, 0.30 * a * Math.sin(t * 5.2 + y * 1.9 + f) + 0.10 * a * Math.sin(t * 9.1 + x * 5 + f));
        at.setX(i, x - 0.05 * a * (1 + Math.sin(t * 5.2 + y * 1.9 + f + 1)));
      }
      at.needsUpdate = true;
    }
  });
}
/** papelitos (confeti, pétalos o sobres) que caen girando dentro de una caja que se repite.
 *  `tope`: lo grande que puede verse uno (parte del alto de la pantalla); el que pasa pegado a la cámara se esconde, que parecía una hoja gigante */
export function lluvia(M: Mundo, R: THREE.Object3D, n: number, geo: THREE.BufferGeometry, mat: THREE.Material, c: P3, t: P3, v: number, colores: string[] | null, k = 1, desde = -1e9, hueco?: { z: number; x: number }, tope = 0) {
  geo.computeBoundingSphere();
  const radio = geo.boundingSphere!.radius;
  const m = new THREE.InstancedMesh(geo, mat, n);
  m.frustumCulled = false;
  m.castShadow = false;
  m.layers.set(NOINK);
  R.add(m);
  const C = new THREE.Color();
  if (colores) for (let i = 0; i < n; i++) m.setColorAt(i, C.set(colores[i % colores.length]));
  const q = new THREE.Object3D();
  M.anim.push((s0, cam) => {
    const e = s0 - desde;
    m.visible = e > 0;
    const alto = tope ? Math.tan(((cam as THREE.PerspectiveCamera).fov * Math.PI) / 360) : 0;
    for (let i = 0; i < n; i++) {
      const vel = v * (0.75 + 0.5 * hh(i, 81));
      const y = ((hh(i, 82) * t[1] - e * vel) % t[1] + t[1]) % t[1];
      q.position.set(c[0] + (hh(i, 83) - 0.5) * t[0] + 0.25 * Math.sin(e * 2.1 + i), c[1] + y, c[2] + (hh(i, 84) - 0.5) * t[2] + 0.2 * Math.cos(e * 1.7 + i * 2));
      // `hueco`: por delante de esa z no caen en el centro (tapaban las caras)
      if (hueco && q.position.z > hueco.z && Math.abs(q.position.x) < hueco.x) q.position.x += (q.position.x < 0 ? -1 : 1) * hueco.x;
      q.rotation.set(e * (2 + 3 * hh(i, 85)) + i, e * (1 + 2 * hh(i, 86)) + i * 2, i);
      const g = k * (0.7 + 0.6 * hh(i, 87));
      const ve = tope ? (radio * g) / (q.position.distanceTo(cam.position) * alto) : 0; // parte del alto que ocupa
      q.scale.setScalar(g * (ve > tope ? 0 : 1));
      q.updateMatrix();
      m.setMatrixAt(i, q.matrix);
    }
    m.instanceMatrix.needsUpdate = true;
  });
  return m;
}
const SOBRE = () =>
  ctex('sobreDinero', 160, 260, (g) => {
    g.fillStyle = '#fffdf6';
    g.fillRect(0, 0, 160, 260);
    g.strokeStyle = '#c9b98a';
    g.lineWidth = 4;
    g.strokeRect(3, 3, 154, 254);
    g.fillStyle = '#d6202c';
    g.fillRect(0, 112, 160, 12);
    g.fillStyle = '#e8b830';
    g.fillRect(0, 128, 160, 12);
    g.strokeStyle = '#d6202c';
    g.lineWidth = 9;
    for (const s of [-1, 1]) {
      g.beginPath();
      g.ellipse(80 + s * 24, 116, 22, 13, s * 0.4, 0, 7);
      g.stroke();
    }
    g.fillStyle = '#1c1822';
    g.font = '58px Pincel';
    g.textAlign = 'center';
    g.fillText('祝', 80, 74);
    g.fillText('大', 80, 220);
  });
/** 0 mediodía de fiesta · 1 el tablero bajo la tormenta (la octava ficha sale negra) · 2 al atardecer, la puerta del estadio: los echan */
export function torneo(M: Mundo, v: number) {
  const R = M.root;
  const op: OpcEscultura = { luz: 0.55, propia: 0.03 };
  lamina(R, 'acera', [0, 110], [0, 70], 1, 1, (u, w) => [-55 + u, 0, 22 - w], { ...op, tinte: '#ffe6c8' });
  // alfombra roja del desfile, del estadio a la cámara
  plano(R, 3.6, 46, lam('alfombraRoja', () => ({ map: (() => { const t = ALFOMBRA().clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1, 10); t.anisotropy = 8; t.needsUpdate = true; return t; })() })), 0, 0.012, -9, 0, -PI / 2);
  ponerEscultura(R, 'kokugi', 0, 0, -37, 0.95, 0, { luz: 0.45, propia: 0.04 });
  ponerEscultura(R, 'torre', -9.2, 0, -17, 0.98, 0.35, { luz: 0.45 });
  // cerezos y pétalos
  [[-13, -12, 7.2], [-15.5, -21, 8.6], [13.2, -13, 7.6], [15.8, -22, 8.8], [-19, -29, 9.4], [20, -30, 9.6], [8.6, -20.5, 6.8], [6.2, -9.5, 5.6], [12.4, -7.8, 6.4]].forEach(([x, z, h], i) => ponerEscultura(R, 'cerezo', x, 0, z, h / 4.9, i * 1.7, { luz: 0.45 }));
  const petalo = new THREE.PlaneGeometry(0.075, 0.055);
  lluvia(M, R, 240, petalo, new THREE.MeshBasicMaterial({ color: '#ffb9d2', side: THREE.DoubleSide }), [0, 0, -5], [20, 8, 16], 0.7, null, 1, -1e9, undefined, 0.05);
  // banderas a los dos lados
  const L: { x: number; z: number; k: number; h?: number }[] = [];
  const fuera = v === 2; // con la cámara cerca de la puerta, las vallas y banderas acaban antes de la escalinata
  for (let i = 0; i < (fuera ? 6 : 9); i++) for (const q of [-1, 1]) L.push({ x: q * 2.2 + (q < 0 ? -0.82 : 0), z: -3.6 - i * 2.7, k: i * 2 + (q > 0 ? 3 : 0), h: 6.35 });
  for (let i = 0; i < 5; i++) L.push({ x: 6.9 + i * 1.5, z: -7.4 - (i % 2) * 0.6, k: i + 2, h: 5.0 });
  banderas(M, R, L);
  // guirnaldas de faroles de lado a lado
  const cuerda = col('#2a2230');
  for (let j = fuera ? 3 : 0; j < 4; j++) { // los expulsados vuelan por el medio: solo queda la guirnalda de la entrada
    const z = -4.95 - j * 5.4;
    const n = 9;
    let ant: P3 | null = null;
    for (let i = 0; i <= n; i++) {
      const x = -5.6 + (i / n) * 11.2;
      const y = 5.5 - 0.7 * Math.sin((i / n) * PI);
      if (ant) barra(R, ant, [x, y, z], 0.014, cuerda);
      ant = [x, y, z];
      if (i > 0 && i < n) {
        const f = ponerEscultura(R, 'farolp', x, y - 0.42, z, 0.62, 0, { luz: 0.6, propia: 0.12, tinte: i % 2 ? '#ffffff' : '#ff9a8a' });
        M.anim.push((t) => (f.rotation.z = 0.10 * Math.sin(t * 2.1 + i + j * 2)));
      }
    }
  }
  // vallas con la tela de rayas de las fiestas y el público detrás
  const tela = lam('kohaku', () => ({ map: (() => { const t = RAYAS().clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(16, 1); t.needsUpdate = true; return t; })() }));
  const A: Asiento[] = [];
  for (const q of [-1, 1]) {
    const [largo, zv] = fuera ? [17.6, -11.2] : [24, -14.4];
    const m = mesh(new THREE.BoxGeometry(largo, 0.92, 0.06), tela);
    m.position.set(q * 2.35, 0.46, zv);
    m.rotation.y = PI / 2;
    R.add(m);
    caja(R, 0.12, 0.08, largo + 0.2, col('#e8c860'), q * 2.35, 0.9, zv);
    for (let f = 0; f < 4; f++) for (let i = 0; i < (fuera ? 27 : 38); i++) A.push({ x: q * (2.75 + f * 0.62) + (hh(i, 11 + f) - 0.5) * 0.14, y: 0.42 + f * 0.16, z: -2.6 - i * 0.62 - (f % 2) * 0.3, lejos: 0 });
  }
  const P = publico(R, A, M.anim, 21);
  P.cerca.setRGB(1, 0.97, 0.95);
  P.lejos.setRGB(0.9, 0.9, 1);
  P.animo = fuera ? 0.5 : 0.72;
  P.flases = 0.02;
  if (fuera) {
    // el hatillo que les tiran detrás: sale por la puerta dando vueltas, cae encima del último y se queda allí
    const H = ponerEscultura(R, 'hatillo', 0, 0, 0, 1.05, 0, { luz: 0.55, propia: 0.04 });
    const arriba = MONTON.alto * CAIDAS.length + 0.30;
    M.anim.push((t) => {
      const f = t * FPS;
      const e = (f - HATILLO + VUELO) / VUELO;
      H.visible = e > 0;
      if (e <= 0) return;
      const u = Math.max(0, f - HATILLO);
      const [x, y, z] = vuelo(Math.min(1, e), arriba);
      const bota = u > 0 && u < 7 ? 0.22 * Math.sin((u / 7) * PI) : 0;
      H.position.set(x + 0.28, y + bota - hunde(f, CAIDAS.length - 1), z + 0.12);
      H.rotation.set(0, 0.5 + 0.35 * Math.min(u, 7) / 7, e < 1 ? (1 - e) * 9 : 0.16 * Math.exp(-u / 6) * Math.cos(u * 0.8));
    });
  }
  if (v === 0) {
    const co = ['#e2333c', '#f2c02e', '#3f8fff', '#ffffff', '#38c27a', '#ff7ab0'];
    lluvia(M, R, 260, new THREE.PlaneGeometry(0.09, 0.06), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), [0, 0, -4], [9, 6.5, 10], 1.6, co, 1, s(300), undefined, 0.05);
    // sobres de premio a manta alrededor del campeón (van con el coche)
    const E = new THREE.Group();
    R.add(E);
    const libre = { z: -2.62, x: 0.5 }; // por delante de las caras no cae ninguno (tapaban los ojos)
    M.anim.push((t) => { // antes que la lluvia: si va después, el primer cuadro usa el hueco viejo
      const f = t * FPS;
      const fotos = f >= 339.5 && f < 353.5; // los fotógrafos se miran desde dentro de la lluvia: ahí no cae nada por el centro
      libre.z = fotos ? -1e9 : -2.62;
      libre.x = fotos ? 1.3 : f < 353.5 ? 0.5 : 1.25;
    });
    lluvia(M, E, 110, new THREE.PlaneGeometry(0.2, 0.33), new THREE.MeshBasicMaterial({ map: SOBRE(), side: THREE.DoubleSide, color: '#eeeeee' }), [0, 0.5, -1.9], [2.9, 3.9, 3.4], 2.1, null, 1, s(325), libre);
    // el parasol de los sirvientes, inclinado encima de él
    const Q = new THREE.Group();
    Q.position.set(0.53, 1.47, -2.38); // el puño del segundo sirviente
    Q.rotation.set(0.16, 0, 0.25);
    E.add(Q);
    ponerEscultura(Q, 'sombrillaf', 0, -0.42, 0, 0.98, 0, { luz: 0.6, propia: 0.1 });
    // flases de los fotógrafos
    const F = [[-0.62, 341], [0.82, 344], [0.1, 347], [-0.62, 350], [0.82, 352]].map(([x, f]) => ({ h: halo(R, x, 1.62, -9.6, '#ffffff', x === 0.1 ? 1.5 : 1.9, 0), f }));
    M.anim.push((t) => {
      const f = t * FPS;
      E.position.z = cocheEn(f).z;
      Q.visible = f >= 353.5;
      Q.rotation.z = 0.25 + 0.012 * Math.sin(f * 0.4);
      for (const q of F) (q.h.material as THREE.SpriteMaterial).opacity = f < q.f ? 0 : 0.95 * Math.exp(-(f - q.f) * 0.5);
    });
  }
  // el coche del campeón: viene hacia la cámara y se hunde de atrás con cada bote
  const C = new THREE.Group();
  R.add(C);
  ponerEscultura(C, 'coche', 0, 0, 0, 1.12, 0, { luz: 0.45, propia: 0.03, brillo: '#8a8488', pulido: 46 });
  M.anim.push((t) => {
    const f = t * FPS;
    const q = cocheEn(f);
    C.visible = v === 0 && f >= 299;
    C.position.set(q.x, q.y, q.z);
    C.rotation.set(q.hunde, q.yaw, 0.010 * Math.sin(f * 0.7));
  });
  // el tablero, a un lado de la plaza
  const T = [262, 265, 268, 271, 274, 277, 280, 283];
  const F: Ficha[] = v === 0 ? T.map((f) => ({ t: s(f - 3), v: 1 as const })) : [...Array.from({ length: 7 }, (_, i) => ({ t: -9 + i, v: 1 as const })), { t: s(384), v: -1 as const }];
  marcador(M, R, 9, 0, -3, 1.0, 0, v === 0 ? { q: ROJO, id: 'rojoFeliz', o: { expr: 'laugh', seed: 3 } } : { q: ROJO, id: 'rojoMal', o: { expr: 'shock', seed: 3 } }, F);
}
/** dónde está el coche del desfile en cada cuadro (lo usan el decorado y los que van montados) */
export const cocheEn = (f: number) => {
  const e = f - 300;
  const bote = Math.abs(Math.sin(e * 0.21));
  return { x: 0, y: -0.03 * bote, z: -6.2 + e * 0.052, yaw: 0.10, hunde: -0.055 - 0.02 * bote };
};
