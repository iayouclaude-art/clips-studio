// El reino de Wei (China, año 235) para el corto del carro que señala al sur: el patio del palacio con el carro
// (gira, y la estatua de encima no), el salón del trono y el taller de Ma Jun con los engranajes a la vista.
// Los movimientos del carro van con el tiempo absoluto del vídeo (cuadros de palabras.json / 30).
import * as THREE from 'three';
import { NOINK } from '../skill/ink';
import { ctex, grassHD, planksHD, rep, roofHD, stoneHD } from '../skill/paint';
import { smoother } from '../camara';
import type { Mundo } from './base';
import { TIERRA, agua, arbol, caja, col, franja, glow, halo, hh, lam, mesh, pino, rayo, roca, suelo } from './kit';
import { alfombra, arbolRico, cortina } from './rico';

const PI = Math.PI;
const ROJO = '#c0342c';
const ROJO_OSC = '#8a2320';
const ORO = '#e6b23e';
const MADERA = '#8f5a30';
/** hacia dónde señala siempre la estatua: a la derecha de la pantalla y un poco hacia la cámara */
export const SUR = -0.6;

// ------------------------------------------------------------------ texturas
/** losas grandes del patio, a juntas alternas, cada una con su tono */
const LOSAS = () =>
  ctex('losasWei', 1024, 1024, (g, r) => {
    g.fillStyle = '#8d8478';
    g.fillRect(0, 0, 1024, 1024);
    const n = 4;
    const w = 1024 / n;
    for (let j = 0; j < n * 2; j++)
      for (let i = -1; i < n; i++) {
        const x = i * w + (j % 2 ? w / 2 : 0);
        const y = (j * w) / 2;
        const k = r();
        g.fillStyle = ['#d6cbb8', '#cbbfab', '#e0d6c4', '#c4b8a6'][Math.floor(k * 4)];
        g.fillRect(x + 4, y + 4, w - 8, w / 2 - 8);
        g.fillStyle = 'rgba(255,250,238,0.35)';
        g.fillRect(x + 4, y + 4, w - 8, 5);
        g.fillStyle = 'rgba(90,76,70,0.22)';
        g.fillRect(x + 4, y + w / 2 - 12, w - 8, 8);
        for (let s = 0; s < 14; s++) {
          g.fillStyle = r() > 0.5 ? 'rgba(120,106,96,0.18)' : 'rgba(255,248,232,0.22)';
          g.beginPath();
          g.ellipse(x + 14 + r() * (w - 28), y + 14 + r() * (w / 2 - 28), 6 + r() * 20, 3 + r() * 7, r() * 3, 0, 7);
          g.fill();
        }
      }
  });
/** puertas de celosía del palacio: marcos rojos, rombos y papel claro (de noche, encendido) */
const CELOSIA = (papel: string) =>
  ctex('celosia' + papel, 512, 768, (g) => {
    g.fillStyle = '#8a2320';
    g.fillRect(0, 0, 512, 768);
    for (let k = 0; k < 2; k++) {
      const x = 22 + k * 245;
      g.fillStyle = papel;
      g.fillRect(x, 40, 223, 430);
      g.strokeStyle = '#a83028';
      g.lineWidth = 10;
      g.save();
      g.beginPath();
      g.rect(x, 40, 223, 430);
      g.clip();
      for (let i = -8; i < 14; i++) {
        g.beginPath();
        g.moveTo(x + i * 46, 40);
        g.lineTo(x + i * 46 + 430, 470);
        g.moveTo(x + i * 46 + 223, 40);
        g.lineTo(x + i * 46 - 207, 470);
        g.stroke();
      }
      g.restore();
      g.strokeStyle = '#e0ac3c';
      g.lineWidth = 9;
      g.strokeRect(x, 40, 223, 430);
      g.fillStyle = '#a83028';
      g.fillRect(x, 500, 223, 230);
      g.strokeRect(x + 18, 520, 187, 190);
      g.beginPath();
      g.arc(x + 111, 615, 52, 0, 7);
      g.stroke();
    }
  });
/** panel dorado del biombo: montañas, nubes y sol */
const BIOMBO = (k: number) =>
  ctex('biombo' + k, 512, 1024, (g, r) => {
    g.fillStyle = '#e9bd55';
    g.fillRect(0, 0, 512, 1024);
    for (let i = 0; i < 90; i++) {
      g.fillStyle = r() > 0.5 ? 'rgba(255,228,150,0.35)' : 'rgba(190,130,40,0.2)';
      g.fillRect(r() * 512, r() * 1024, 20 + r() * 90, 6 + r() * 16);
    }
    if (k === 2) {
      g.fillStyle = '#d8402e';
      g.beginPath();
      g.arc(256, 260, 96, 0, 7);
      g.fill();
    }
    for (let m = 0; m < 3; m++) {
      g.fillStyle = ['#7fae9a', '#4a8a7c', '#2c6660'][m];
      g.beginPath();
      g.moveTo(0, 1024);
      for (let x = 0; x <= 512; x += 16) g.lineTo(x, 620 + m * 120 - 120 * Math.abs(Math.sin((x + k * 512) * 0.0075 * (1 + m * 0.4) + m * 1.7)));
      g.lineTo(512, 1024);
      g.fill();
    }
    g.strokeStyle = '#fff3d0';
    g.lineWidth = 12;
    for (let c = 0; c < 4; c++) {
      const y = 380 + c * 90 + r() * 40;
      const x = r() * 380;
      g.beginPath();
      g.arc(x, y, 26, PI, 0);
      g.arc(x + 56, y, 34, PI, 0);
      g.arc(x + 116, y, 24, PI, 0);
      g.stroke();
    }
    g.strokeStyle = '#8a2320';
    g.lineWidth = 30;
    g.strokeRect(10, 10, 492, 1004);
    g.strokeStyle = '#ffd97a';
    g.lineWidth = 7;
    g.strokeRect(30, 30, 452, 964);
  });
/** laca roja del carro: nubes en espiral doradas y filo */
const LACA = () =>
  ctex('lacaCarro', 1024, 512, (g) => {
    g.fillStyle = ROJO;
    g.fillRect(0, 0, 1024, 512);
    g.fillStyle = 'rgba(255,140,110,0.22)';
    g.fillRect(0, 0, 1024, 60);
    g.strokeStyle = ORO;
    g.lineCap = 'round';
    g.lineWidth = 26;
    g.strokeRect(28, 28, 968, 456);
    g.lineWidth = 17;
    for (let k = 0; k < 4; k++) {
      const x = 172 + k * 228;
      for (const [sx, sy] of [[1, 1], [-1, -1]]) {
        g.beginPath();
        for (let a = 0; a < 9; a += 0.2) {
          const q = 8 + a * 8.5;
          const px = x + sx * (Math.cos(a) * q * 0.9);
          const py = 256 + sy * (Math.sin(a) * q);
          if (a === 0) g.moveTo(px, py);
          else g.lineTo(px, py);
        }
        g.stroke();
      }
    }
  });
/** letrero de madera con una palabra */
const LETRERO = (txt: string) =>
  ctex('letrero' + txt, 1024, 320, (g, r) => {
    g.fillStyle = '#d9a55c';
    g.fillRect(0, 0, 1024, 320);
    for (let i = 0; i < 40; i++) {
      g.fillStyle = r() > 0.5 ? 'rgba(255,226,170,0.3)' : 'rgba(120,70,30,0.18)';
      g.fillRect(0, r() * 320, 1024, 3 + r() * 8);
    }
    g.fillStyle = '#7a1f1a';
    g.font = '900 210px "Inter ExtraBold", "Arial Black", Arial, sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(txt, 500, 172);
  });

// ------------------------------------------------------------------ piezas
/** rueda dentada (disco con dientes y un aro de radios pintado), eje = z local */
function engranaje(r: number, n: number, h: number, color: string, radios = 5) {
  const s = new THREE.Shape();
  const ri = r * 0.84;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * PI * 2;
    const p = (PI * 2) / n;
    for (const [k, q] of [[0, ri], [0.18, r], [0.5, r], [0.68, ri]] as const) {
      const x = Math.cos(a + k * p) * q;
      const y = Math.sin(a + k * p) * q;
      if (i === 0 && k === 0) s.moveTo(x, y);
      else s.lineTo(x, y);
    }
  }
  s.closePath();
  for (let i = 0; i < radios; i++) {
    const a0 = ((i + 0.16) / radios) * PI * 2;
    const a1 = ((i + 0.84) / radios) * PI * 2;
    const hu = new THREE.Path();
    hu.absarc(0, 0, r * 0.66, a0, a1, false);
    hu.absarc(0, 0, r * 0.3, a1, a0, true);
    hu.closePath();
    s.holes.push(hu);
  }
  const g = new THREE.Group();
  const m = mesh(new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false, curveSegments: 10 }).translate(0, 0, -h / 2), col(color));
  g.add(m);
  const eje = mesh(new THREE.CylinderGeometry(r * 0.16, r * 0.16, h * 1.7, 10).rotateX(PI / 2), col(ORO));
  g.add(eje);
  return g;
}
/** rueda del carro (radio 0.78, eje = x local) */
const RR = 0.78;
function rueda(llanta: string) {
  const g = new THREE.Group();
  const aro = mesh(new THREE.TorusGeometry(RR - 0.07, 0.075, 8, 40).rotateY(PI / 2), col(llanta));
  g.add(aro);
  const filo = mesh(new THREE.TorusGeometry(RR - 0.17, 0.022, 6, 36).rotateY(PI / 2), col(ORO), false);
  g.add(filo);
  for (let i = 0; i < 12; i++) {
    const r = mesh(new THREE.CylinderGeometry(0.024, 0.032, RR - 0.1, 6).translate(0, (RR - 0.1) / 2, 0), col('#d8a050'), false);
    r.rotation.x = (i / 12) * PI * 2;
    g.add(r);
  }
  const cubo = mesh(new THREE.CylinderGeometry(0.13, 0.15, 0.24, 14).rotateZ(PI / 2), col(ROJO_OSC));
  g.add(cubo);
  const tapa = mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.3, 12).rotateZ(PI / 2), col(ORO), false);
  g.add(tapa);
  return g;
}
/** la estatua de madera dorada: túnica, gorro y el brazo derecho estirado; señala hacia +x local */
function estatua(k = 1.2) {
  const G = new THREE.Group();
  const E = new THREE.Group();
  E.scale.setScalar(k);
  G.add(E);
  // un poco de luz propia: la cara y la túnica no se apagan cuando quedan a contraluz
  const oro = lam('estOro', () => ({ color: '#f0bd48', emissive: '#f0a030', emissiveIntensity: 0.28 }));
  const cara = lam('estCara', () => ({ color: '#fbe0a0', emissive: '#f0b050', emissiveIntensity: 0.32 }));
  const osc = col('#6a3a1c');
  const add = (geo: THREE.BufferGeometry, m: THREE.Material, x: number, y: number, z: number) => {
    const q = mesh(geo, m);
    q.position.set(x, y, z);
    E.add(q);
    return q;
  };
  add(new THREE.CylinderGeometry(0.27, 0.3, 0.09, 22), col(ROJO), 0, 0.045, 0);
  const perfil = [[0, 0], [0.23, 0], [0.24, 0.05], [0.19, 0.28], [0.145, 0.5], [0.18, 0.64], [0.17, 0.72], [0.07, 0.78], [0, 0.78]];
  add(new THREE.LatheGeometry(perfil.map(([a, b]) => new THREE.Vector2(a, b)), 22), oro, 0, 0.09, 0);
  add(new THREE.CylinderGeometry(0.158, 0.162, 0.075, 20), col(ROJO), 0, 0.58, 0);
  // brazo que señala, con la manga ancha colgando y el dedo rojo
  const brazo = add(new THREE.CylinderGeometry(0.055, 0.075, 0.5, 12).rotateZ(-PI / 2).translate(0.25, 0, 0), oro, 0.08, 0.77, 0);
  brazo.rotation.z = 0.05;
  const manga = new THREE.Shape();
  manga.moveTo(0, 0.05);
  manga.lineTo(0.46, 0.06);
  manga.lineTo(0.42, -0.24);
  manga.quadraticCurveTo(0.2, -0.16, 0, -0.1);
  add(new THREE.ExtrudeGeometry(manga, { depth: 0.07, bevelEnabled: false }).translate(0, 0, -0.035), oro, 0.12, 0.77, 0);
  add(new THREE.SphereGeometry(0.07, 14, 10), cara, 0.62, 0.8, 0);
  add(new THREE.CylinderGeometry(0.026, 0.03, 0.24, 8).rotateZ(-PI / 2), col('#e23b2e'), 0.77, 0.81, 0);
  // brazo izquierdo recogido
  const izq = add(new THREE.CylinderGeometry(0.05, 0.075, 0.32, 10), oro, 0.05, 0.68, -0.18);
  izq.rotation.z = -0.5;
  // cabeza mirando hacia donde señala
  const cab = add(new THREE.SphereGeometry(0.165, 22, 16), cara, 0.01, 1.01, 0);
  cab.scale.set(0.95, 1.08, 0.95);
  for (const s of [-1, 1]) {
    const o = add(new THREE.SphereGeometry(0.045, 12, 8), col('#fffaf0'), 0.128, 1.035, s * 0.07);
    o.scale.x = 0.6;
    add(new THREE.SphereGeometry(0.022, 8, 6), osc, 0.158, 1.035, s * 0.068);
  }
  const boca = add(new THREE.BoxGeometry(0.02, 0.016, 0.08), osc, 0.152, 0.945, 0);
  boca.rotation.z = -0.2;
  add(new THREE.ConeGeometry(0.04, 0.13, 8).rotateX(PI), osc, 0.12, 0.845, 0);
  add(new THREE.CylinderGeometry(0.15, 0.165, 0.085, 18), osc, 0, 1.13, 0);
  add(new THREE.BoxGeometry(0.1, 0.17, 0.2), osc, -0.02, 1.24, 0);
  add(new THREE.CylinderGeometry(0.014, 0.014, 0.3, 6).rotateX(PI / 2), col(ORO), -0.02, 1.2, 0);
  return G;
}

interface Carro {
  g: THREE.Group;
  /** gira el carro (rad); la estatua sigue señalando a `sur` */
  poner: (yaw: number, sur?: number, ruedaI?: number, ruedaD?: number) => void;
}
interface OpcCarro {
  abierto?: boolean;
  llantaI?: string;
  llantaD?: string;
  /** sin el poste alto de la estatua (para ver la cara de quien va montado) */
  poste?: number;
}
const VIA = 0.86;
function carro(R: THREE.Object3D, o: OpcCarro = {}): Carro {
  const g = new THREE.Group();
  R.add(g);
  const y0 = 0.44;
  const y1 = 1.26;
  const laca = lam('laca', () => ({ map: LACA() }));
  const c = (w: number, h: number, d: number, m: THREE.Material, x: number, y: number, z: number, sombra = true) => {
    const q = mesh(new THREE.BoxGeometry(w, h, d), m, sombra);
    q.position.set(x, y, z);
    g.add(q);
    return q;
  };
  const W = 1.24;
  const L = 1.44;
  c(W, 0.07, L, col(ROJO_OSC), 0, y0, 0);
  c(W + 0.12, 0.08, L + 0.12, col(ORO), 0, y1, 0);
  c(W + 0.02, 0.05, L + 0.02, col(ROJO), 0, y1 + 0.06, 0);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) c(0.08, y1 - y0, 0.08, col(ORO), sx * (W / 2 - 0.03), (y0 + y1) / 2, sz * (L / 2 - 0.03));
  const H = y1 - y0 - 0.06;
  const panel = (w: number, x: number, z: number, yaw: number) => {
    const p = mesh(new THREE.BoxGeometry(w, H, 0.03), [col(ROJO), col(ROJO), col(ROJO), col(ROJO), laca, laca]);
    p.position.set(x, (y0 + y1) / 2, z);
    p.rotation.y = yaw;
    g.add(p);
  };
  panel(L - 0.1, -W / 2 + 0.02, 0, PI / 2);
  panel(L - 0.1, W / 2 - 0.02, 0, PI / 2);
  panel(W - 0.1, 0, -L / 2 + 0.02, 0);
  if (!o.abierto) panel(W - 0.1, 0, L / 2 - 0.02, 0);
  // varas para tirar
  for (const s of [-1, 1]) {
    const v = c(0.07, 0.07, 1.0, col(MADERA), s * 0.42, y0 + 0.08, L / 2 + 0.42);
    v.rotation.x = -0.06;
  }
  c(0.98, 0.06, 0.06, col(ORO), 0, y0 + 0.13, L / 2 + 0.86);
  const eje = mesh(new THREE.CylinderGeometry(0.05, 0.05, VIA * 2 + 0.2, 10).rotateZ(PI / 2), col(MADERA));
  eje.position.set(0, RR, 0);
  g.add(eje);
  const rI = rueda(o.llantaI ?? '#5a2c1c');
  const rD = rueda(o.llantaD ?? '#5a2c1c');
  rI.position.set(-VIA, RR, 0);
  rD.position.set(VIA, RR, 0);
  g.add(rI, rD);
  // engranajes de dentro: uno con cada rueda, y la corona que sube a la estatua
  const eng: THREE.Group[] = [];
  let corona: THREE.Group | null = null;
  if (o.abierto) {
    const fondo = c(W - 0.12, H, 0.02, col('#3a1c1c'), 0, (y0 + y1) / 2, -0.3, false);
    fondo.receiveShadow = false;
    for (const s of [-1, 1]) {
      const e = engranaje(0.25, 14, 0.07, s < 0 ? '#e8b04a' : '#d98a3a');
      e.rotation.order = 'YXZ';
      e.position.set(s * 0.3, 0.76, 0.42);
      g.add(e);
      eng.push(e);
    }
    corona = engranaje(0.42, 22, 0.07, '#f2c65a', 6);
    corona.rotation.order = 'YXZ';
    corona.position.set(0, 1.1, 0.2);
    corona.rotation.x = PI / 2 - 0.22;
    g.add(corona);
  }
  const alto = o.poste ?? 0.16;
  const poste = mesh(new THREE.CylinderGeometry(0.09, 0.12, alto + 0.1, 12), col(ORO));
  poste.position.set(0, y1 + 0.05 + alto / 2, 0);
  g.add(poste);
  const st = estatua();
  st.position.set(0, y1 + 0.06 + alto, 0);
  g.add(st);
  return {
    g,
    poner: (yaw, sur = SUR, aI = (yaw * VIA) / RR, aD = (-yaw * VIA) / RR) => {
      g.rotation.y = yaw;
      st.rotation.y = sur - yaw;
      rI.rotation.x = aI;
      rD.rotation.x = aD;
      if (eng.length) {
        eng[0].rotation.z = aI * 1.6;
        eng[1].rotation.z = -aD * 1.6;
        corona!.rotation.z = -(sur - yaw);
      }
    },
  };
}

/** farol rojo colgante */
function farol(R: THREE.Object3D, x: number, y: number, z: number, s: number, noche: boolean) {
  const b = mesh(new THREE.SphereGeometry(0.3 * s, 18, 12), noche ? glow('#ff6a3a') : col('#d8382c'));
  b.scale.y = 0.82;
  b.position.set(x, y, z);
  R.add(b);
  for (const k of [-1, 1]) {
    const t = mesh(new THREE.CylinderGeometry(0.13 * s, 0.13 * s, 0.07 * s, 12), col(ORO), false);
    t.position.set(x, y + k * 0.25 * s, z);
    R.add(t);
  }
  const hilo = mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.6 * s, 4), col('#2a1c1c'), false);
  hilo.position.set(x, y + 0.55 * s, z);
  R.add(hilo);
  const fl = mesh(new THREE.CylinderGeometry(0.03 * s, 0.05 * s, 0.3 * s, 6), col(ORO), false);
  fl.position.set(x, y - 0.42 * s, z);
  R.add(fl);
  if (noche) halo(R, x, y, z, '#ff9a50', 2.2 * s, 0.6);
}
/** estandarte vertical con un aro dorado, en su mástil (ondea) */
function estandarte(M: Mundo, R: THREE.Object3D, x: number, z: number, h: number, color: string, i: number) {
  const p = mesh(new THREE.CylinderGeometry(0.06, 0.08, h, 8), col('#4a2a20'));
  p.position.set(x, h / 2, z);
  R.add(p);
  const punta = mesh(new THREE.ConeGeometry(0.12, 0.35, 8), col(ORO), false);
  punta.position.set(x, h + 0.15, z);
  R.add(punta);
  const tex = ctex('estand' + color, 128, 384, (g) => {
    g.fillStyle = color;
    g.fillRect(0, 0, 128, 384);
    g.strokeStyle = '#f2c65a';
    g.lineWidth = 10;
    g.strokeRect(8, 8, 112, 368);
    g.lineWidth = 12;
    for (const y of [92, 192, 292]) {
      g.beginPath();
      g.arc(64, y, 26, 0, 7);
      g.stroke();
      g.fillStyle = '#f2c65a';
      g.beginPath();
      g.arc(64, y, 9, 0, 7);
      g.fill();
    }
  });
  const geo = new THREE.PlaneGeometry(1.0, h * 0.62, 6, 10);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const bx = Array.from({ length: pos.count }, (_, k) => (pos.getX(k) + 0.5) / 1.0);
  const by = Array.from({ length: pos.count }, (_, k) => pos.getY(k));
  const tela = mesh(geo, lam('estandM' + color, () => ({ map: tex, side: THREE.DoubleSide })));
  tela.position.set(x + 0.56, h * 0.64, z);
  R.add(tela);
  M.anim.push((t) => {
    for (let k = 0; k < pos.count; k++) pos.setZ(k, Math.sin(bx[k] * 5 - t * 4 + by[k] * 0.8 + i) * 0.13 * bx[k]);
    pos.needsUpdate = true;
  });
}
/** tejado chino: dos faldones curvos con las esquinas levantadas, cumbrera dorada y alero rojo */
function tejado(R: THREE.Object3D, x: number, y: number, z: number, w: number, d: number, h: number) {
  const nx = 24;
  const nz = 16;
  const geo = new THREE.PlaneGeometry(w, d, nx, nz).rotateX(-PI / 2);
  const p = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const u = Math.abs(p.getX(i)) / (w / 2);
    const v = Math.abs(p.getZ(i)) / (d / 2);
    const cum = Math.max(v, (u - 0.62) / 0.38);
    const cae = h * (1 - Math.pow(Math.max(0, cum), 0.72));
    p.setY(i, cae + 0.9 * Math.pow(u, 5) * Math.pow(v, 3));
  }
  geo.computeVertexNormals();
  const m = mesh(geo, lam('tejadoWei', () => ({ map: rep(roofHD('#3f7f86'), 7, 3), side: THREE.DoubleSide })));
  m.position.set(x, y, z);
  R.add(m);
  caja(R, w * 0.64, 0.4, 0.34, col('#2f5a62'), x, y + h - 0.12, z);
  for (const s of [-1, 1]) {
    const q = mesh(new THREE.ConeGeometry(0.28, 0.9, 6), col(ORO));
    q.position.set(x + s * w * 0.32, y + h + 0.5, z);
    q.rotation.z = -s * 0.25;
    R.add(q);
  }
  caja(R, w * 0.94, 0.34, d * 0.86, col(ROJO_OSC), x, y - 0.42, z);
  caja(R, w * 0.95, 0.12, d * 0.88, col(ORO), x, y - 0.5, z);
}
/** pabellón: terraza de piedra con escalera y balaustrada, columnas rojas, celosías y tejado */
function pabellon(R: THREE.Object3D, x: number, z: number, w: number, alto: number, noche: boolean, n = 6) {
  const T = 1.1;
  const d = 7;
  const piedra = lam('terrazaWei', () => ({ map: rep(stoneHD('stoneWei', ['#e6ddcf', '#dcd2c2', '#efe7da', '#d2c7b6'], '#a89c8c'), 6, 0.6) }));
  caja(R, w + 4, T, d + 3.4, piedra, x, 0, z);
  for (let k = 0; k < 5; k++) caja(R, 4.4, T - k * (T / 5), 0.42, col('#ece4d6'), x, 0, z + d / 2 + 1.7 + 0.2 + k * 0.4);
  const bz = z + d / 2 + 1.55;
  for (let k = 0; k <= 16; k++) {
    const px = x - (w + 3.8) / 2 + (k * (w + 3.8)) / 16;
    if (Math.abs(px - x) < 2.2) continue;
    caja(R, 0.18, 0.75, 0.18, col('#f6f0e6'), px, T, bz);
    const b = mesh(new THREE.SphereGeometry(0.13, 10, 8), col('#f6f0e6'));
    b.position.set(px, T + 0.85, bz);
    R.add(b);
  }
  for (const s of [-1, 1]) caja(R, (w + 3.8) / 2 - 2.2, 0.12, 0.12, col('#e6ddcf'), x + s * ((w + 3.8) / 4 + 1.1), T + 0.5, bz);
  const muro = lam('celosiaM' + noche, () => {
    const t = rep(CELOSIA(noche ? '#ffd27a' : '#f2e2bc'), Math.round(w / 2.4), 1);
    return noche ? { map: t, emissive: '#ffb860', emissiveMap: t, emissiveIntensity: 0.55 } : { map: t, emissive: '#ffd8a0', emissiveMap: t, emissiveIntensity: 0.2 };
  });
  const pared = mesh(new THREE.PlaneGeometry(w, alto - T), muro, false);
  pared.position.set(x, T + (alto - T) / 2, z + d / 2 - 1.6);
  R.add(pared);
  for (let k = 0; k < n; k++) {
    const px = x - w / 2 + (k * w) / (n - 1);
    const c = mesh(new THREE.CylinderGeometry(0.27, 0.29, alto - T, 16), lam('colPab', () => ({ color: ROJO, emissive: '#c02018', emissiveIntensity: 0.22 })));
    c.position.set(px, T + (alto - T) / 2, z + d / 2);
    R.add(c);
    const base = mesh(new THREE.CylinderGeometry(0.4, 0.44, 0.24, 16), col('#efe7da'));
    base.position.set(px, T + 0.12, z + d / 2);
    R.add(base);
    if (k < n - 1) farol(R, px + w / (n - 1) / 2, alto - 0.75, z + d / 2 + 0.1, 1.1, noche);
  }
  caja(R, w + 0.8, 0.4, 0.3, lam('friso', () => ({ map: rep(LACA(), 6, 1) })), x, alto - 0.4, z + d / 2);
  tejado(R, x, alto + 0.5, z, w + 4.6, d + 5, 2.9);
}

// ------------------------------------------------------------------ el patio
const F = 1 / 30;
/** 0→1 entre dos cuadros, suave */
const paso = (t: number, f0: number, f1: number) => smoother((t / F - f0) / (f1 - f0));

/** patio del palacio. Variantes: 1 gancho (gira sin parar) · 2 parado y abierto · 3 sin carro · 4 funciona ·
 *  5 a la izquierda · 6 a la derecha · 7 vuelta entera · 8 desde arriba, en curva, con sus huellas ·
 *  9 de la mano (en el jardín de los cerezos, con las huellas) · 10 en un cruce de caminos: señala mal y lo corrigen a mano */
export function patioWei(M: Mundo, v: number, noche: boolean) {
  if (v === 9) jardin(M);
  else if (v === 10) cruce(M);
  else palacio(M, v, noche);
  escena(M, v);
}
/** montañas de cuento, altas y redondeadas, azules a lo lejos (con la niebla del día se funden con el cielo) */
function montes(R: THREE.Object3D, d0: number, seed: number, cols = ['#6f9fae', '#86b3bd', '#5f8f9c'], n = 22) {
  for (let k = 0; k < n; k++) {
    const a = (k / n) * PI * 2 + hh(k, seed) * 0.2;
    const d = d0 + hh(k, seed + 1) * 60;
    const h = d0 * (0.28 + hh(k, seed + 2) * 0.3);
    const r = h * (0.42 + hh(k, seed + 3) * 0.25);
    const m = mesh(new THREE.LatheGeometry([[r, 0], [r * 0.86, h * 0.25], [r * 0.62, h * 0.55], [r * 0.4, h * 0.82], [r * 0.18, h * 0.97], [0, h]].map(([x, y]) => new THREE.Vector2(x, y)), 12), col(cols[k % cols.length]), false);
    m.position.set(Math.cos(a) * d, -1, Math.sin(a) * d);
    m.rotation.y = hh(k, 9) * 3;
    R.add(m);
  }
}
const CEREZO = ['#f6a8c0', '#f9bfd0', '#ee8fae', '#fbd3dd'];
/** cerezo en flor: tronco torcido y copa de nubes rosas */
function cerezo(R: THREE.Object3D, x: number, z: number, h: number, seed: number) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  const m = col('#5a3a34');
  const t1 = mesh(new THREE.CylinderGeometry(0.035 * h, 0.055 * h, h * 0.4, 8), m);
  t1.position.set(0, h * 0.19, 0);
  t1.rotation.z = 0.16;
  g.add(t1);
  for (let k = 0; k < 4; k++) {
    const a = k * 1.6 + hh(seed, 1) * 3;
    const b = mesh(new THREE.CylinderGeometry(0.014 * h, 0.03 * h, h * 0.36, 6).translate(0, h * 0.18, 0), m);
    b.position.set(-h * 0.03, h * 0.36, 0);
    b.rotation.set(Math.sin(a) * 0.75, 0, Math.cos(a) * 0.75);
    g.add(b);
  }
  for (let k = 0; k < 13; k++) {
    const a = hh(seed, k + 2) * PI * 2;
    const q = Math.sqrt(hh(seed, k + 20)) * h * 0.34;
    const c = mesh(new THREE.SphereGeometry(h * (0.11 + hh(seed, k + 40) * 0.07), 14, 10), col(CEREZO[k % 4]));
    c.position.set(Math.cos(a) * q, h * (0.62 + hh(seed, k + 60) * 0.26), Math.sin(a) * q);
    c.scale.y = 0.8;
    g.add(c);
  }
  R.add(g);
}
/** pétalos que caen (deterministas) */
function petalos(M: Mundo, n: number) {
  const m = new THREE.InstancedMesh(new THREE.CircleGeometry(0.055, 6), new THREE.MeshBasicMaterial({ color: '#ffc2d4', side: THREE.DoubleSide }), n);
  m.layers.set(NOINK);
  m.frustumCulled = false;
  M.root.add(m);
  const o = new THREE.Object3D();
  M.anim.push((t) => {
    for (let k = 0; k < n; k++) {
      const y = 6 - ((hh(k, 1) * 6 + t * (0.7 + hh(k, 2) * 0.5)) % 6);
      o.position.set((hh(k, 3) - 0.5) * 11 + Math.sin(t * 1.3 + k) * 0.4, y, -5 + hh(k, 4) * 9);
      o.rotation.set(t * 2 + k, t * 1.4 + k * 2, k);
      o.updateMatrix();
      m.setMatrixAt(k, o.matrix);
    }
    m.instanceMatrix.needsUpdate = true;
  });
}
/** jardín del palacio: plazoleta de piedra entre césped, tapia blanca con puerta redonda, cerezos, estanque y puente rojo */
function jardin(M: Mundo) {
  const R = M.root;
  suelo(R, grassHD(), 300, 4);
  const pl = mesh(new THREE.CircleGeometry(4.6, 56).rotateX(-PI / 2), lam('plazJard', () => ({ map: rep(LOSAS(), 2.2, 2.2), color: '#f6eee2' })), false);
  pl.position.set(-0.4, 0.012, -0.2);
  R.add(pl);
  const borde = mesh(new THREE.TorusGeometry(4.65, 0.13, 6, 64).rotateX(PI / 2), col('#cfc4b4'));
  borde.position.set(-0.4, 0.03, -0.2);
  R.add(borde);
  // tapia blanca con la puerta redonda
  const s = new THREE.Shape();
  s.moveTo(-15, 0);
  s.lineTo(15, 0);
  s.lineTo(15, 3.5);
  s.lineTo(-15, 3.5);
  s.closePath();
  const hu = new THREE.Path();
  hu.absarc(1.3, 1.55, 1.45, 0, PI * 2, true);
  s.holes.push(hu);
  const tapia = mesh(new THREE.ExtrudeGeometry(s, { depth: 0.4, bevelEnabled: false, curveSegments: 40 }), lam('tapiaJ', () => ({ color: '#fbf4e6', emissive: '#ffe6c0', emissiveIntensity: 0.26 })));
  tapia.position.set(0, 0, -7.4);
  R.add(tapia);
  const aro = mesh(new THREE.TorusGeometry(1.48, 0.13, 10, 48), col('#c23a2e'));
  aro.position.set(1.3, 1.55, -6.98);
  R.add(aro);
  caja(R, 30.4, 0.3, 1.1, col('#3f7f86'), 0, 3.5, -7.2);
  caja(R, 30.4, 0.12, 0.7, col('#2f5a62'), 0, 3.8, -7.2);
  // ventanas de celosía en la tapia
  for (const x of [-3.2, 5.4, -7.2, 9.2]) {
    const v = mesh(new THREE.PlaneGeometry(1.2, 1.2), lam('ventJard', () => ({ map: rep(CELOSIA('#dfeef0'), 1, 0.55) })), false);
    v.position.set(x, 1.95, -6.97);
    R.add(v);
    const m = mesh(new THREE.TorusGeometry(0.86, 0.07, 6, 4).rotateZ(PI / 4), col('#8a2320'));
    m.position.set(x, 1.95, -6.96);
    R.add(m);
  }
  pabellon(R, 9, -22, 11, 7.4, false, 5);
  [[-4.3, -5.4, 5.6], [4.7, -5.6, 5.0], [-6.8, -1.8, 5.8], [7.0, -2.0, 6.2], [-1.6, -10.5, 6.6], [3.2, -11.5, 7.4], [-7.5, -11, 7.6]].forEach(([x, z, h], i) => cerezo(R, x, z, h, i + 5));
  // estanque con su puente
  const ag = agua(R, 5.4, 3.4, -5.6, -4.4, 0.03);
  ag.renderOrder = 0;
  for (let k = 0; k < 16; k++) {
    const a = (k / 16) * PI * 2;
    roca(R, -5.6 + Math.cos(a) * 2.9, -4.4 + Math.sin(a) * 1.8, 0.28 + hh(k, 5) * 0.16, k, ['#a9a3ac', '#8f8a96', '#bdb7bd'][k % 3]);
  }
  for (const [x, z, r] of [[-5.2, -3.9, 0.32], [-6.2, -4.6, 0.26], [-4.6, -4.8, 0.28]]) {
    const h = mesh(new THREE.CircleGeometry(r, 18, 0.3, 5.7).rotateX(-PI / 2), col('#4f9a48'), false);
    h.position.set(x, 0.06, z);
    R.add(h);
    const fl = mesh(new THREE.SphereGeometry(0.1, 8, 6), col('#f49ab8'), false);
    fl.position.set(x + 0.08, 0.13, z);
    R.add(fl);
  }
  // linternas de piedra
  for (const [x, z] of [[-3.3, -3.7], [4.2, -3.2]]) {
    const p = col('#c9c1b6');
    caja(R, 0.5, 0.16, 0.5, p, x, 0, z);
    caja(R, 0.2, 0.7, 0.2, p, x, 0.16, z);
    caja(R, 0.48, 0.4, 0.48, p, x, 0.86, z);
    const lu = mesh(new THREE.PlaneGeometry(0.24, 0.24), glow('#ffcf70'), false);
    lu.position.set(x, 1.06, z + 0.246);
    R.add(lu);
    const t = mesh(new THREE.ConeGeometry(0.5, 0.36, 4).rotateY(PI / 4), p);
    t.position.set(x, 1.44, z);
    R.add(t);
  }
  montes(R, 120, 4);
  petalos(M, 70);
}
/** cruce de caminos en el campo: terrazas de arroz, pinos, montañas, la Gran Muralla al fondo y un poste que no se aclara */
function cruce(M: Mundo) {
  const R = M.root;
  suelo(R, grassHD(), 600, 4);
  franja(R, TIERRA(), 3.6, 90, 4, 0, -10, 0.16, 0.012);
  franja(R, TIERRA(), 3.2, 90, 4, 0, -0.4, 1.36, 0.016);
  // terrazas de arroz: escalones redondeados con su borde de tierra
  const terr = (x: number, z: number, r: number, n: number, seed: number) => {
    for (let k = 0; k < n; k++) {
      const q = r * (1 - k / (n + 0.6));
      const e = mesh(new THREE.CylinderGeometry(q, q * 1.03, 0.9, 26), [col('#a9804e'), col(['#8fc24a', '#a5d058', '#78b244'][(k + seed) % 3]), col('#a9804e')]);
      e.position.set(x + k * 0.7 * (seed % 2 ? 1 : -1), 0.45 + k * 0.9 - 0.1, z);
      e.scale.set(1.35, 1, 1);
      R.add(e);
    }
  };
  terr(-19, -32, 14, 7, 1);
  terr(20, -40, 17, 9, 2);
  terr(-2, -62, 16, 6, 3);
  for (const [x, z, h] of [[-5.2, -7, 5], [-7.4, -10, 6.5], [6.4, -9, 6], [8.6, -13, 7], [-10, -4, 5.6], [10.5, -6, 6], [5.2, -17, 5.5], [-4.4, -19, 6]]) pino(R, x, z, h, Math.round(x * 3 + 90));
  for (const [x, z, h] of [[-12, -15, 6], [13, -18, 7]]) arbol(R, x, z, h, Math.round(z + 60));
  for (const [x, z, s] of [[-2.9, -3.1, 0.5], [3.4, -4.4, 0.6], [-3.6, 1.4, 0.4], [4.0, -0.9, 0.35]]) roca(R, x, z, s, Math.round(s * 20), '#a8a2a8');
  // la muralla, subiendo y bajando por la loma del fondo
  for (let k = -16; k <= 16; k++) {
    const y = 9 + 5 * Math.sin(k * 0.42) + 2 * Math.sin(k * 0.9);
    caja(R, 7.4, 5 + y, 3, col('#d2bd98'), k * 7, -1, -104);
    for (let j = 0; j < 4; j++) caja(R, 1.0, 1.1, 3.1, col('#d2bd98'), k * 7 - 2.8 + j * 1.85, y + 4, -104);
    if (k % 5 === 0) {
      caja(R, 6, 13 + y, 5, col('#c4ab84'), k * 7, -1, -103);
      caja(R, 7.4, 1.2, 6.2, col('#7a4a34'), k * 7, y + 12, -103);
    }
  }
  montes(R, 190, 7, ['#79a8a6', '#94bdb6', '#6a9a9c'], 26);
  // el poste: todas las flechas dicen SOUTH y cada una mira a un lado
  const L = new THREE.Group();
  L.position.set(1.95, 0, -2.5);
  const p = mesh(new THREE.CylinderGeometry(0.08, 0.1, 4.1, 8), col('#7a4a2a'));
  p.position.y = 2.05;
  L.add(p);
  const s = new THREE.Shape();
  s.moveTo(-0.15, -0.22);
  s.lineTo(1.35, -0.22);
  s.lineTo(1.66, 0);
  s.lineTo(1.35, 0.22);
  s.lineTo(-0.15, 0.22);
  s.closePath();
  const letra = lam('letSouthQ', () => ({ map: LETRERO('SOUTH?') }));
  ([[3.75, 0.05, 0.05], [3.2, PI - 0.1, -0.07], [2.65, -0.12, 0.09], [2.1, PI + 0.12, 0.05]] as const).forEach(([y, a, r]) => {
    const f = new THREE.Group();
    f.position.y = y;
    const izq = Math.cos(a) < 0;
    const t = mesh(new THREE.ExtrudeGeometry(s, { depth: 0.07, bevelEnabled: false }).translate(0, 0, -0.035), col('#c98f4a'));
    t.rotation.y = izq ? PI : 0;
    f.add(t);
    const c = mesh(new THREE.PlaneGeometry(1.3, 0.38), letra, false);
    c.position.set(izq ? -0.62 : 0.62, 0, 0.045);
    f.add(c);
    f.position.z = 0.1;
    f.rotation.z = r;
    f.rotation.y = (a - (izq ? PI : 0)) * 1.2;
    L.add(f);
  });
  R.add(L);
}
/** león guardián de piedra en su pedestal */
function leon(R: THREE.Object3D, x: number, z: number, yaw: number) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.rotation.y = yaw;
  const p = col('#e8e0d4');
  const add = (geo: THREE.BufferGeometry, px: number, py: number, pz: number, m: THREE.Material = p) => {
    const q = mesh(geo, m);
    q.position.set(px, py, pz);
    g.add(q);
    return q;
  };
  add(new THREE.BoxGeometry(1.2, 0.8, 1.5), 0, 0.4, 0, col('#cfc4b4'));
  add(new THREE.BoxGeometry(1.34, 0.12, 1.64), 0, 0.84, 0);
  add(new THREE.SphereGeometry(0.5, 16, 12), 0, 1.35, -0.25).scale.set(0.9, 1, 1.1);
  add(new THREE.CylinderGeometry(0.3, 0.38, 0.9, 12), 0, 1.45, 0.15);
  for (const s of [-1, 1]) add(new THREE.CylinderGeometry(0.12, 0.15, 0.75, 10), s * 0.24, 1.25, 0.45);
  add(new THREE.SphereGeometry(0.42, 16, 12), 0, 2.1, 0.3);
  for (let k = 0; k < 11; k++) {
    const a = (k / 11) * PI * 2;
    add(new THREE.SphereGeometry(0.15, 10, 8), Math.cos(a) * 0.42, 2.12 + Math.sin(a) * 0.42, 0.18);
  }
  add(new THREE.BoxGeometry(0.4, 0.26, 0.26), 0, 1.98, 0.66);
  for (const s of [-1, 1]) add(new THREE.SphereGeometry(0.06, 8, 6), s * 0.16, 2.24, 0.67, col('#3a2a2a'));
  R.add(g);
}
function palacio(M: Mundo, v: number, noche: boolean) {
  suelo(M.root, LOSAS(), 160, 4.4, 0, 0, 0, '#f4ece0');
  // el palacio mira al sur, como los de verdad: por eso se ve en diagonal, hacia donde señala la estatua. En la
  // presentación (3) y en la explicación desde arriba (8), de frente.
  const R = new THREE.Group();
  if (v !== 3 && v !== 8) {
    R.rotation.y = 0.52;
    R.position.set(3.4, 0, -0.6);
  }
  M.root.add(R);
  const luces = noche;
  pabellon(R, 0, -16.5, 17, 6.2, luces, 7);
  pabellon(R, -21, -9, 9, 4.8, luces, 4);
  pabellon(R, 21, -9, 9, 4.8, luces, 4);
  // muralla roja con tejadillo a los lados y detrás
  const muro = (x: number, z: number, w: number, yaw: number) => {
    caja(R, w, 3.4, 0.6, col('#b8483a'), x, 0, z, yaw);
    caja(R, w + 0.2, 0.5, 0.7, col('#e6ddcf'), x, 0, z, yaw);
    caja(R, w + 0.4, 0.34, 1.3, col('#3f7078'), x, 3.4, z, yaw);
  };
  muro(0, -27, 90, 0);
  muro(-27, 6, 60, PI / 2);
  muro(27, 6, 60, PI / 2);
  muro(0, 34, 60, 0);
  for (let k = 0; k < 9; k++) arbolRico(R, -34 + k * 8.6 + hh(k, 2) * 2, -31 - hh(k, 3) * 4, 8 + hh(k, 4) * 3, k + 3);
  [[-7.2, -8.2], [7.2, -8.2], [-9.5, -1.5], [9.5, -1.5]].forEach(([x, z], i) => estandarte(M, R, x, z, 5.4, i % 2 ? '#c8a02c' : '#c23428', i));
  // incensarios de bronce a los lados de la escalera
  for (const s of [-1, 1]) {
    const b = mesh(new THREE.CylinderGeometry(0.55, 0.4, 0.6, 16), col('#4f7a6c'));
    b.position.set(s * 4.4, 0.85, -7.6);
    R.add(b);
    const a = mesh(new THREE.TorusGeometry(0.56, 0.06, 8, 24).rotateX(PI / 2), col(ORO));
    a.position.set(s * 4.4, 1.15, -7.6);
    R.add(a);
    for (let k = 0; k < 3; k++) caja(R, 0.12, 0.6, 0.12, col('#3d6256'), s * 4.4 + Math.cos(k * 2.1) * 0.36, 0, -7.6 + Math.sin(k * 2.1) * 0.36);
  }
  for (const s of [-1, 1]) leon(R, s * 3.3, -8.6, -s * 0.15);
  montes(R, 105, 3);
}
/** el carro (y el letrero del sur) de cada variante, con su movimiento */
function escena(M: Mundo, v: number) {
  const R = M.root;
  // el letrero del sur: solo cuando la estatua señala bien
  if (v !== 10 && v !== 3 && v !== 8 && v !== 9 && v !== 2) {
    const L = new THREE.Group();
    const alto = v === 1 ? 2.95 : 2.55;
    L.position.set(1.72, 0, -1.65);
    L.scale.setScalar(0.84);
    L.rotation.y = -0.12;
    const p = mesh(new THREE.CylinderGeometry(0.06, 0.07, alto / 0.84 + 0.35, 8), col(MADERA));
    p.position.y = (alto / 0.84 + 0.35) / 2;
    L.add(p);
    const s = new THREE.Shape();
    s.moveTo(-0.85, -0.25);
    s.lineTo(0.6, -0.25);
    s.lineTo(0.95, 0);
    s.lineTo(0.6, 0.25);
    s.lineTo(-0.85, 0.25);
    s.closePath();
    const t = mesh(new THREE.ExtrudeGeometry(s, { depth: 0.08, bevelEnabled: false }), col('#c98f4a'));
    t.position.set(0.1, alto / 0.84, 0.04);
    L.add(t);
    const c = mesh(new THREE.PlaneGeometry(1.34, 0.42), lam('letSouth', () => ({ map: LETRERO('SOUTH') })), false);
    c.position.set(-0.02, alto / 0.84, 0.135);
    L.add(c);
    R.add(L);
  }
  if (v === 3 || v === 9) {
    if (v === 9) huellas(M, -1.75, -0.2, [1.35, 2.7], ['#ffd25a', '#ff4a36'], -1.0, 1.95, 806, 886);
    return;
  }
  if (v === 8) {
    // en curva alrededor de Ma Jun: la rueda de fuera (roja) recorre mucho más que la de dentro (azul)
    const C = carro(R, { llantaI: '#3aa0ff', llantaD: '#ff4030' });
    const RC = 1.92;
    const f0 = 722;
    const f1 = 800;
    const a0 = -2.65;
    const da = 3.5;
    huellas(M, 0, 0, [RC - VIA, RC + VIA], ['#58b4ff', '#ff4a36'], a0, da, f0, f1);
    M.anim.push((t) => {
      const u = lineal(t, f0, f1);
      const a = a0 + da * u;
      C.g.position.set(Math.cos(a) * RC, 0, Math.sin(a) * RC);
      C.poner(-a, SUR, (da * u * (RC - VIA)) / RR, (da * u * (RC + VIA)) / RR);
    });
    return;
  }
  const C = carro(R, { abierto: v === 2, poste: v === 1 ? 0.62 : 0.16 });
  M.anim.push((t) => {
    switch (v) {
      case 1:
        C.poner(HOOK_W * t);
        break;
      case 2:
        C.poner(0.32 + 0.1 * Math.sin(t * 1.3), SUR, t * 1.6, -t * 1.6);
        break;
      case 4:
        C.poner(-0.5 + 1.5 * paso(t, 545, 576));
        break;
      case 5:
        C.poner(-0.2 + (PI * 0.62) * paso(t, 577, 595));
        break;
      case 6:
        C.poner(1.75 - (PI * 0.95) * paso(t, 611, 629));
        break;
      case 7:
        C.poner(-0.4 - PI * 2 * paso(t, 640, 680));
        break;
      case 10:
        // la estatua señala mal (a la izquierda y al fondo) hasta que Ma Jun la gira con la mano
        C.poner(0.45, PI * 0.86 + 0.05 * Math.sin(t * 2.2) * (1 - paso(t, 1076, 1082)) - (PI * 0.86 - SUR) * paso(t, 1082, 1096));
        break;
      default:
        C.poner(0.45);
    }
  });
}
/** velocidad del carro en el gancho (rad/s); los actores montados o empujando llevan la misma en `orbita.w` (con el
 *  signo cambiado: rotation.y positivo gira de +z a +x) */
export const HOOK_W = 3.4;
const lineal = (t: number, f0: number, f1: number) => {
  const x = Math.max(0, Math.min(1, (t / F - f0) / (f1 - f0)));
  return x < 0.12 ? (x * x) / 0.24 / 0.94 : (x - 0.06) / 0.94;
};
/** huellas de luz en el suelo que se van dibujando en arco */
function huellas(M: Mundo, cx: number, cz: number, radios: number[], cols: string[], a0: number, da: number, f0: number, f1: number) {
  radios.forEach((r, i) => {
    const n = 120;
    const geo = new THREE.RingGeometry(r - 0.075, r + 0.075, n, 1, a0, da).rotateX(PI / 2);
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: cols[i], side: THREE.DoubleSide }));
    m.position.set(cx, 0.025, cz);
    M.root.add(m);
    const luz = new THREE.Mesh(new THREE.RingGeometry(r - 0.26, r + 0.26, n, 1, a0, da).rotateX(PI / 2), new THREE.MeshBasicMaterial({ color: cols[i], side: THREE.DoubleSide, transparent: true, opacity: 0.22, blending: THREE.AdditiveBlending, depthWrite: false }));
    luz.position.set(cx, 0.03, cz);
    luz.layers.set(NOINK);
    M.root.add(luz);
    M.anim.push((t) => {
      const k = Math.round(n * lineal(t, f0, f1)) * 6;
      geo.setDrawRange(0, k);
      luz.geometry.setDrawRange(0, k);
    });
  });
}

// ------------------------------------------------------------------ el salón del trono
export function corteWei(M: Mundo, v: number, noche: boolean) {
  const R = M.root;
  suelo(R, planksHD(), 40, 5, 0, 0, 0, '#c98a68');
  alfombra(R, 0, -1.5, 3.0, 12, { campo: '#b02a30', a: '#e0a83a', b: '#1f6a78', borde: '#1f4f6a', oro: '#e8b84a', crema: '#f2e2c0' });
  const pared = lam('paredCorte', () => ({ map: rep(CELOSIA('#f2dca8'), 9, 1) }));
  const fondo = mesh(new THREE.PlaneGeometry(22, 6.4), pared, false);
  fondo.position.set(0, 3.2, -9.6);
  R.add(fondo);
  for (const s of [-1, 1]) {
    const l = mesh(new THREE.PlaneGeometry(24, 6.4), pared, false);
    l.position.set(s * 8.4, 3.2, 1);
    l.rotation.y = -s * PI * 0.5;
    R.add(l);
  }
  const techo = mesh(new THREE.BoxGeometry(24, 0.3, 30), col('#1f5a60'), false);
  techo.position.set(0, 6.5, 2);
  R.add(techo);
  for (let k = 0; k < 7; k++) {
    caja(R, 17, 0.42, 0.42, lam('viga', () => ({ map: rep(LACA(), 8, 1) })), 0, 5.95, -9 + k * 2.6);
  }
  for (const z of [-7.4, -4.4, -1.4, 2.4]) for (const s of [-1, 1]) {
    const c = mesh(new THREE.CylinderGeometry(0.34, 0.36, 6.2, 20), col(ROJO));
    c.position.set(s * 4.0, 3.1, z);
    R.add(c);
    for (const [y, h] of [[0.2, 0.4], [1.0, 0.14], [5.2, 0.5]]) {
      const a = mesh(new THREE.CylinderGeometry(0.42, 0.44, h, 20), col(ORO));
      a.position.set(s * 4.0, y, z);
      R.add(a);
    }
    farol(R, s * 2.75, 4.35, z + 0.6, 1.15, true);
  }
  // estrado con el trono y el biombo dorado detrás
  caja(R, 6.6, 0.24, 3.8, col(ROJO_OSC), 0, 0, -7.2);
  caja(R, 6.7, 0.05, 3.9, col(ORO), 0, 0.24, -7.2);
  caja(R, 5.2, 0.24, 3.0, col(ROJO), 0, 0.29, -7.4);
  for (let k = 0; k < 5; k++) {
    const p = mesh(new THREE.BoxGeometry(1.24, 3.5, 0.08), [col(ROJO_OSC), col(ROJO_OSC), col(ORO), col(ORO), lam('biom' + k, () => ({ map: BIOMBO(k) })), col(ROJO_OSC)]);
    p.position.set((k - 2) * 1.2, 2.3, -8.75 + (k % 2 ? 0.16 : 0));
    p.rotation.y = (k % 2 ? 1 : -1) * 0.2;
    R.add(p);
  }
  // trono: asiento ancho, respaldo con disco y brazos con cabeza de oro
  caja(R, 1.9, 0.52, 1.1, col(ORO), 0, 0.53, -7.6);
  caja(R, 1.7, 0.08, 1.0, col('#b02a30'), 0, 1.05, -7.55);
  caja(R, 1.9, 1.5, 0.16, col(ORO), 0, 1.05, -8.1);
  caja(R, 1.5, 1.1, 0.18, col(ROJO), 0, 1.2, -8.06);
  const disco = mesh(new THREE.CylinderGeometry(0.44, 0.44, 0.22, 26).rotateX(PI / 2), col('#f2c65a'));
  disco.position.set(0, 2.6, -8.1);
  R.add(disco);
  for (const s of [-1, 1]) {
    caja(R, 0.2, 0.5, 1.0, col(ORO), s * 0.95, 1.05, -7.6);
    const b = mesh(new THREE.SphereGeometry(0.17, 14, 10), col('#f2c65a'));
    b.position.set(s * 0.95, 1.6, -7.1);
    R.add(b);
    // braseros a los lados del estrado
    const br = mesh(new THREE.CylinderGeometry(0.34, 0.2, 0.3, 14), col('#3d6256'));
    br.position.set(s * 2.75, 1.25, -5.2);
    R.add(br);
    caja(R, 0.1, 1.1, 0.1, col('#3d6256'), s * 2.75, 0, -5.2);
    const llama = mesh(new THREE.ConeGeometry(0.17, 0.5, 8), glow('#ffb040'), false);
    llama.position.set(s * 2.75, 1.6, -5.2);
    llama.layers.set(NOINK);
    R.add(llama);
    const h = halo(R, s * 2.75, 1.65, -5.2, '#ff9a40', 2.4, 0.6);
    M.anim.push((t) => {
      const k = 1 + 0.14 * Math.sin(t * 13 + s * 2) + 0.08 * Math.sin(t * 29);
      llama.scale.set(1, k, 1);
      h.scale.set(2.4 * k, 2.4 * k, 1);
    });
    cortina(R, s * 5.9, 0, -9.2, 1.9, 5.4, s, [168, 40, 40]);
  }
  rayo(R, 3.6, 3.4, -1.4, 2.4, 6.5, '#ffd890', noche ? 0.1 : 0.2, -0.5, 0.7);
  void v;
}

// ------------------------------------------------------------------ el taller
export function tallerWei(M: Mundo, v: number, noche: boolean) {
  const R = M.root;
  suelo(R, planksHD(), 30, 4.5, 0, 0, 0, '#b98660');
  const tabla = lam('tablaTaller', () => ({ map: rep(planksHD(), 3, 1.2), color: '#a8785a' }));
  caja(R, 13, 5, 0.2, tabla, 0, 0, -3.6);
  for (const s of [-1, 1]) caja(R, 0.2, 5, 12, tabla, s * 5.2, 0, 1);
  for (let k = 0; k < 6; k++) caja(R, 0.26, 5, 0.26, col('#5a3420'), -5 + k * 2, 0, -3.42);
  const techo = mesh(new THREE.BoxGeometry(13, 0.2, 14), col('#4a2c20'), false);
  techo.position.set(0, 5, 1);
  R.add(techo);
  // ventana redonda con la luna
  const luna = mesh(new THREE.CircleGeometry(0.95, 36), glow(noche ? '#2a4a9a' : '#8ec8f0'), false);
  luna.position.set(2.75, 3.0, -3.47);
  R.add(luna);
  const lun = mesh(new THREE.CircleGeometry(0.3, 24), glow('#fff6d8'), false);
  lun.position.set(2.98, 3.24, -3.45);
  R.add(lun);
  const marco = mesh(new THREE.TorusGeometry(0.98, 0.1, 10, 40), col(ROJO));
  marco.position.set(2.75, 3.0, -3.42);
  R.add(marco);
  for (const a of [0, 1]) caja(R, a ? 0.06 : 1.9, a ? 1.9 : 0.06, 0.06, col(ROJO_OSC), 2.75, a ? 2.05 : 2.97, -3.42);
  // engranajes de madera colgados en la pared (giran despacio los que se tocan)
  const pared: [number, number, number, number, string, number][] = [
    [-2.9, 3.25, 0.85, 20, '#d98a3a', 1], [-1.62, 2.55, 0.62, 15, '#e8b04a', -1.36], [-0.75, 3.55, 0.7, 17, '#c9743a', 1.2],
    [-3.9, 1.95, 0.6, 14, '#e8b04a', -1.4], [1.0, 2.5, 0.42, 11, '#d98a3a', 1.8], [0.55, 3.9, 0.36, 10, '#f2c65a', -2.2],
  ];
  for (const [x, y, r, n, c, w] of pared) {
    const e = engranaje(r, n, 0.12, c);
    e.position.set(x, y, -3.3);
    R.add(e);
    M.anim.push((t) => {
      e.rotation.z = t * 0.7 * w;
    });
  }
  // banco de trabajo con planos, un modelo pequeño y una vela
  caja(R, 2.6, 0.09, 0.9, col('#a8683a'), -3.4, 0.92, -2.2);
  for (const s of [-1, 1]) caja(R, 0.12, 0.92, 0.7, col('#7a4a2a'), -3.4 + s * 1.15, 0, -2.2);
  for (let k = 0; k < 3; k++) {
    const r = mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.8, 10).rotateZ(PI / 2), col('#f2e6c8'));
    r.position.set(-3.6 + k * 0.1, 1.05 + (k === 1 ? 0.11 : 0), -2.3 + k * 0.12);
    r.rotation.y = 0.2 * k;
    R.add(r);
  }
  for (const [x, y, z] of [[-2.5, 1.0, -2.0], [3.5, 1.2, -2.6]]) {
    const ve = mesh(new THREE.CylinderGeometry(0.05, 0.055, 0.24, 10), col('#fff2d0'));
    ve.position.set(x, y + 0.1, z);
    R.add(ve);
    const ll = mesh(new THREE.ConeGeometry(0.035, 0.12, 8), glow('#ffd060'), false);
    ll.position.set(x, y + 0.29, z);
    ll.layers.set(NOINK);
    R.add(ll);
    halo(R, x, y + 0.3, z, '#ffb050', 2.2, 0.55);
  }
  caja(R, 0.9, 1.15, 0.7, col('#7a4a2a'), 3.5, 0, -2.6);
  farol(R, -1.4, 4.2, -0.6, 1.0, true);
  farol(R, 2.2, 4.3, 0.2, 1.0, true);
  // el carro abierto en el centro: gira, la estatua se va con él y los engranajes la devuelven (cuadros 895–969)
  const C = carro(R, { abierto: true, poste: 0.3 });
  M.anim.push((t) => {
    const g1 = paso(t, 899, 930);
    const g2 = paso(t, 939, 958);
    const yaw = -0.12 + 0.62 * g1;
    C.poner(yaw, SUR + 0.95 * g1 * (1 - g2), t * 1.5 + 2.2 * g1, -t * 3.2 - 1.5 * g2);
  });
  void v;
}
