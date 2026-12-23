// Londres para el corto de Mozart, el guardia fantasma del metro (22-12-2026). Todo lo que se ve de cerca está esculpido
// (herramientas/figuras_tubo.py y figuras_londres.py); aquí solo se coloca y se mueve:
//  - tubo: el andén dentro de su túnel redondo (el eje va hacia el fondo, −z), con el tren parado a la izquierda.
//    Variante 2: la puerta del tren se abre cuando la voz dice «moves» y la banda baja.
//  - vestibulo: la entrada de la estación. 1 destrozado por la banda, 2 limpio con los altavoces sonando,
//    3 los tres pilares de las cifras (se hunden un 33, un 25 y un 37 % cuando la voz lo dice).
//  - calleelm: la calle con la estación, el autobús y la cabina. 2 sale música por la puerta; de noche, farolas.
//  - despacho: el jefe de estación, el equipo de música y el altavoz gigante. - escalera: las escaleras mecánicas.
//  - viena: el salón de baile. - fiesta: la fiesta que arruina el padre.
import * as THREE from 'three';
import P from '../../videos/mozart/proyecto.json';
import REP from '../../videos/mozart/reparto.json';
import { NOINK } from '../skill/ink';
import { ctex, rep } from '../skill/paint';
import { bodyFront, Pen } from '../skill/toon';
import { crearPersonaje, type Rasgos } from '../reparto';
import { esculturas, imagenDe, lamina, ponerEscultura, recorte, type OpcEscultura } from '../esculturas';
import type { Mundo } from './base';
import { caja, col, glow, halo, hh, lam, mesh, rayo } from './kit';

const PI = Math.PI;
type P3 = [number, number, number];
const FPS = 30;
const PAL = (P as unknown as { palabras: { w: string; a: number; b: number }[] }).palabras;
/** segundo del vídeo en que la voz dice la palabra (n = cuál de las veces que sale) */
export const dice = (w: string, n = 0) => (PAL.filter((x) => x.w.toLowerCase().replace(/[^a-z]/g, '') === w)[n]?.a ?? 1e7) / FPS;
export const uno = (x: number) => Math.max(0, Math.min(1, x));
export const suave = (x: number) => uno(x) ** 2 * (3 - 2 * uno(x));
/** llega pasándose un poco y vuelve */
export const rebote = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : 1 + 2.7 * (x - 1) ** 3 + 1.7 * (x - 1) ** 2);

// ------------------------------------------------------------------------------------------------ piezas sueltas
export const MURO: OpcEscultura = { luz: 0.62, propia: 0.05 };
export const COSA: OpcEscultura = { luz: 0.45, brillo: '#2a2a30', pulido: 26 };
export const METALICO: OpcEscultura = { luz: 0.45, brillo: '#6a6460', pulido: 34 };
export const plano = (R: THREE.Object3D, w: number, h: number, mat: THREE.Material, x: number, y: number, z: number, yaw = 0, rx = 0) => {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
  m.position.set(x, y, z);
  m.rotation.set(rx, yaw, 0);
  m.receiveShadow = true;
  R.add(m);
  return m;
};
export const cil = (R: THREE.Object3D, r0: number, r1: number, h: number, mat: THREE.Material, x: number, y: number, z: number, seg = 16, cast = true) => {
  const m = mesh(new THREE.CylinderGeometry(r0, r1, h, seg), mat, cast);
  m.position.set(x, y, z);
  R.add(m);
  return m;
};
export const barra = (R: THREE.Object3D, a: P3, b: P3, r: number, mat: THREE.Material, cast = false, seg = 8) => {
  const A = new THREE.Vector3(...a);
  const d = new THREE.Vector3(...b).sub(A);
  const m = mesh(new THREE.CylinderGeometry(r, r, d.length(), seg), mat, cast);
  m.position.copy(A).addScaledVector(d, 0.5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
  R.add(m);
  return m;
};
/** piezas iguales repetidas (traviesas, peldaños lejanos) */
export const muchas = (R: THREE.Object3D, geo: THREE.BufferGeometry, mat: THREE.Material, n: number, f: (i: number) => P3, cast = false) => {
  const m = new THREE.InstancedMesh(geo, mat, n);
  const q = new THREE.Matrix4();
  for (let i = 0; i < n; i++) m.setMatrixAt(i, q.makeTranslation(...f(i)));
  m.castShadow = cast;
  m.receiveShadow = true;
  m.frustumCulled = false;
  R.add(m);
  return m;
};
/** lámpara colgada del techo con su globo encendido (y = altura del techo) */
export function globoLuz(R: THREE.Object3D, x: number, y: number, z: number, k = 1, color = '#ffe2a4', brillo = 0.5) {
  ponerEscultura(R, 'lampara', x, y, z, k, 0, { luz: 0.6, brillo: '#8a6a34', pulido: 30, sombra: false });
  const b = mesh(new THREE.SphereGeometry(0.2 * k, 20, 14), glow('#fff3d2'), false);
  b.position.set(x, y - 0.84 * k, z);
  R.add(b);
  halo(R, x, y - 0.84 * k, z, color, 2.6 * k, brillo);
}

// ------------------------------------------------------------------------------------------------ letreros y papeles
/** tablero esmaltado con su letra */
const LETRERO = (txt: string, fondo: string, tinta: string, w: number, h: number, borde = '#ffffff', letra = 'Cabina') =>
  ctex(`letrero${txt}${fondo}${w}x${h}`, Math.round(w * 420), Math.round(h * 420), (g) => {
    const W = Math.round(w * 420);
    const H = Math.round(h * 420);
    g.fillStyle = fondo;
    g.fillRect(0, 0, W, H);
    g.strokeStyle = borde;
    g.lineWidth = H * 0.05;
    g.strokeRect(H * 0.07, H * 0.07, W - H * 0.14, H - H * 0.14);
    g.fillStyle = tinta;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    let s = H * 0.62;
    g.font = `${s}px ${letra}`;
    const a = g.measureText(txt).width;
    if (a > W * 0.86) s *= (W * 0.86) / a;
    g.font = `${s}px ${letra}`;
    g.fillText(txt, W / 2, H * 0.535);
    const br = g.createLinearGradient(0, 0, W * 0.3, H);
    br.addColorStop(0, 'rgba(255,255,255,0.28)');
    br.addColorStop(0.45, 'rgba(255,255,255,0.03)');
    br.addColorStop(1, 'rgba(0,0,0,0.12)');
    g.fillStyle = br;
    g.fillRect(0, 0, W, H);
  });
export function letrero(R: THREE.Object3D, txt: string, x: number, y: number, z: number, w: number, h: number, o: { fondo?: string; tinta?: string; borde?: string; yaw?: number; luz?: boolean; letra?: string } = {}) {
  const t = LETRERO(txt, o.fondo ?? '#1f3f9a', o.tinta ?? '#ffffff', w, h, o.borde, o.letra);
  const G = new THREE.Group();
  G.position.set(x, y, z);
  G.rotation.y = o.yaw ?? 0;
  R.add(G);
  const c = mesh(new THREE.BoxGeometry(w + 0.06, h + 0.06, 0.08), col('#3a3a44'));
  G.add(c);
  const m = o.luz ? new THREE.MeshBasicMaterial({ map: t, color: '#d8d8d8' }) : lam(`letreroM${txt}${w}${o.fondo}`, () => ({ map: t }));
  for (const s of [1, -1]) plano(G, w, h, m, 0, 0, s * 0.045, s > 0 ? 0 : PI);
  return G;
}
/** pintadas de la banda, con letra de rotulador, corona, chorretones y salpicaduras */
const PINTADAS: [string, string, string][] = [
  ['NO RULES', '#ff3f8e', '#ffd84a'],
  ['BOSS', '#22b14c', '#d2ff5a'],
  ['HA HA!', '#ff6a1e', '#ffe14a'],
  ['OURS NOW', '#2f8fff', '#a8f4ff'],
  ['GET LOST', '#8a45ff', '#ff9ae0'],
];
const PINTADA = (k: number) =>
  ctex('pintada' + k, 1024, 512, (g) => {
    const [txt, c0, c1] = PINTADAS[k % PINTADAS.length];
    const T = '#241726';
    g.lineJoin = g.lineCap = 'round';
    for (let i = 0; i < 260; i++) {
      const a = hh(i, k) * 6.3;
      const d = Math.sqrt(hh(i, k + 1));
      g.fillStyle = hh(i, k + 2) > 0.4 ? c0 : c1;
      g.beginPath();
      g.arc(512 + Math.cos(a) * d * 480, 270 + Math.sin(a) * d * 210, 1.5 + hh(i, k + 3) ** 3 * 9, 0, 7);
      g.fill();
    }
    g.save();
    g.translate(512, 282);
    g.rotate(-0.07 + 0.05 * (k % 3));
    let s = 230;
    g.font = `${s}px Rotulador`;
    s *= Math.min(1.15, 850 / g.measureText(txt).width);
    g.font = `${s}px Rotulador`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.strokeStyle = T;
    g.lineWidth = 62;
    g.strokeText(txt, 0, 0);
    g.strokeStyle = '#ffffff';
    g.lineWidth = 40;
    g.strokeText(txt, 0, 0);
    for (let i = 0; i < 7; i++) { // chorretones
      const x = (hh(i, k + 9) - 0.5) * 760;
      const l = 60 + hh(i, k + 11) * 90;
      g.strokeStyle = T;
      g.lineWidth = 20;
      g.beginPath();
      g.moveTo(x, s * 0.25);
      g.lineTo(x, s * 0.25 + l);
      g.stroke();
      g.strokeStyle = c0;
      g.lineWidth = 11;
      g.stroke();
    }
    g.strokeStyle = T;
    g.lineWidth = 22;
    g.strokeText(txt, 0, 0);
    const gr = g.createLinearGradient(0, -s * 0.45, 0, s * 0.42);
    gr.addColorStop(0, c1);
    gr.addColorStop(0.5, c0);
    gr.addColorStop(1, c0);
    g.fillStyle = gr;
    g.fillText(txt, 0, 0);
    g.save();
    g.beginPath();
    g.rect(-520, -s * 0.5, 1040, s * 0.3);
    g.clip();
    g.fillStyle = 'rgba(255,255,255,0.45)';
    g.fillText(txt, 0, 0);
    g.restore();
    // corona encima
    const cx = -300 + 150 * (k % 4);
    const y = -s * 0.52;
    const co = new Path2D(`M ${cx - 62} ${y} L ${cx - 72} ${y - 62} L ${cx - 34} ${y - 30} L ${cx} ${y - 82} L ${cx + 34} ${y - 30} L ${cx + 72} ${y - 62} L ${cx + 62} ${y} Z`);
    g.strokeStyle = '#ffffff';
    g.lineWidth = 26;
    g.stroke(co);
    g.strokeStyle = T;
    g.lineWidth = 14;
    g.stroke(co);
    g.fillStyle = '#ffd23a';
    g.fill(co);
    g.restore();
  });
/** pega una pintada en una pared: se cuelga del grupo que mira hacia fuera de la pared en +z */
function pintada(R: THREE.Object3D, k: number, x: number, y: number, z: number, w: number, yaw = 0, rz = 0) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, w / 2), lam('pintadaM' + k, () => ({ map: PINTADA(k), alphaTest: 0.5 })));
  m.position.set(x, y, z);
  m.rotation.set(0, yaw, rz);
  m.layers.set(NOINK);
  m.receiveShadow = true;
  R.add(m);
  return m;
}
/** carteles de papel para los marcos: 0 té, 1 playa, 2 circo, 3 queso, 4 Mozart, el nuevo guardia */
const CARTEL = (k: number) =>
  ctex('cartelTubo' + k, 640, 960, (g) => {
    const W = 640;
    const H = 960;
    const T = '#2a1c2e';
    g.lineJoin = g.lineCap = 'round';
    const fondo = (a: string, b: string) => {
      const q = g.createLinearGradient(0, 0, 0, H);
      q.addColorStop(0, a);
      q.addColorStop(1, b);
      g.fillStyle = q;
      g.fillRect(0, 0, W, H);
    };
    const rayos = (x: number, y: number, c: string, n = 14) => {
      g.fillStyle = c;
      for (let i = 0; i < n; i++) {
        g.beginPath();
        g.moveTo(x, y);
        g.arc(x, y, 1300, (i / n) * 2 * PI, ((i + 0.5) / n) * 2 * PI);
        g.fill();
      }
    };
    const forma = (d: string, c: string, lw = 12) => {
      const p = new Path2D(d);
      g.fillStyle = c;
      g.fill(p);
      if (lw) {
        g.strokeStyle = T;
        g.lineWidth = lw;
        g.stroke(p);
      }
    };
    const circ = (x: number, y: number, rx: number, ry: number, c: string, lw = 12) => {
      g.beginPath();
      g.ellipse(x, y, rx, ry, 0, 0, 7);
      g.fillStyle = c;
      g.fill();
      if (lw) {
        g.strokeStyle = T;
        g.lineWidth = lw;
        g.stroke();
      }
    };
    const txt = (s: string, y: number, h: number, c: string, letra = 'Cabina', borde = T) => {
      g.font = `${h}px ${letra}`;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      const a = g.measureText(s).width;
      if (a > W * 0.86) g.font = `${(h * W * 0.86) / a}px ${letra}`;
      g.strokeStyle = borde;
      g.lineWidth = h * 0.16;
      g.strokeText(s, W / 2, y);
      g.fillStyle = c;
      g.fillText(s, W / 2, y);
    };
    if (k === 0) {
      fondo('#1f9a94', '#0f6a72');
      rayos(320, 540, 'rgba(255,255,255,0.10)');
      for (const x of [230, 320, 410]) {
        g.strokeStyle = '#fff6e0';
        g.lineWidth = 18;
        g.beginPath();
        g.moveTo(x, 420);
        g.bezierCurveTo(x - 46, 370, x + 46, 330, x, 270);
        g.stroke();
      }
      circ(310, 700, 250, 44, '#fff6e0');
      forma('M 452 520 C 560 500 570 640 430 632 L 436 598 C 512 600 512 548 446 556 Z', '#ff6a5a');
      forma('M 140 470 L 480 470 C 480 610 420 690 310 690 C 200 690 140 610 140 470 Z', '#ff6a5a');
      circ(310, 470, 170, 34, '#8a4a22');
      g.fillStyle = 'rgba(255,255,255,0.5)';
      g.beginPath();
      g.ellipse(190, 560, 16, 56, -0.25, 0, 7);
      g.fill();
      txt('TEA', 130, 200, '#ffd84a', 'Marquesina');
      txt('FIXES IT', 850, 96, '#ffffff');
    } else if (k === 1) {
      fondo('#ffcf5a', '#ff8a5a');
      rayos(320, 430, 'rgba(255,255,255,0.22)', 18);
      circ(320, 430, 150, 150, '#fff2a0');
      forma('M 0 560 C 80 520 150 600 230 560 C 320 520 380 600 460 560 C 540 520 590 580 640 560 L 640 960 L 0 960 Z', '#2f9fe0');
      forma('M 0 660 C 90 620 160 700 250 660 C 340 620 400 700 490 660 C 560 630 600 670 640 660 L 640 960 L 0 960 Z', '#1f6fc0');
      forma('M 190 600 L 470 600 L 420 670 L 240 670 Z', '#d6353f');
      forma('M 320 585 L 320 330 L 190 570 Z', '#ffffff');
      forma('M 336 585 L 336 360 L 440 570 Z', '#ffe14a');
      txt('SEASIDE', 130, 150, '#ffffff', 'Marquesina');
      txt('ONLY 2 HOURS LATE', 850, 80, '#ffffff');
    } else if (k === 2) {
      fondo('#8a1f4a', '#5a1440');
      rayos(320, 500, '#ffb43a', 12);
      circ(320, 500, 232, 232, '#5a1440');
      forma('M 210 470 L 250 300 L 390 300 L 430 470 Z', '#241726');
      forma('M 222 430 L 418 430 L 430 470 L 210 470 Z', '#d6353f', 8);
      circ(320, 476, 176, 34, '#241726');
      forma('M 240 640 C 290 560 316 620 320 650 C 324 620 350 560 400 640 C 370 620 344 660 320 664 C 296 660 270 620 240 640 Z', '#241726', 4);
      circ(262, 560, 26, 34, '#ffffff', 8);
      circ(378, 560, 26, 34, '#ffffff', 8);
      circ(266, 564, 10, 14, T, 0);
      circ(374, 564, 10, 14, T, 0);
      txt('THE GREAT', 90, 80, '#ffffff');
      txt('ZORBO', 190, 150, '#ffd84a', 'Marquesina');
      txt('TONIGHT', 850, 110, '#ffffff', 'Marquesina');
    } else if (k === 3) {
      fondo('#3a5ad0', '#263a9a');
      rayos(320, 520, 'rgba(255,255,255,0.10)', 16);
      forma('M 90 640 L 90 520 L 540 380 C 580 440 580 560 550 640 Z', '#ffc93a');
      forma('M 90 520 L 540 380 L 330 360 C 220 380 140 440 90 520 Z', '#ffe48a');
      for (const [x, y, r] of [[200, 580, 34], [330, 560, 46], [450, 500, 30], [470, 590, 38], [260, 520, 18]]) circ(x, y, r, r * 0.86, '#e09a1e', 9);
      txt('CHEESE', 130, 150, '#ffffff', 'Marquesina');
      txt('NOW WITH HOLES', 840, 90, '#ffe14a');
    } else {
      fondo('#27408f', '#16245e');
      rayos(320, 430, 'rgba(150,220,255,0.16)', 18);
      const halo2 = g.createRadialGradient(320, 430, 30, 320, 430, 380);
      halo2.addColorStop(0, 'rgba(190,240,255,0.75)');
      halo2.addColorStop(1, 'rgba(190,240,255,0)');
      g.fillStyle = halo2;
      g.fillRect(0, 0, W, H);
      const f = (REP as unknown as Record<string, { nombre: string; papel: string; rasgos: Partial<Rasgos> }>).mozart;
      const o = crearPersonaje('mozart', f.nombre, f.papel, f.rasgos).outfit;
      g.save();
      g.beginPath();
      g.rect(0, 0, W, 735);
      g.clip();
      g.translate(-160, 110);
      g.scale(1.6, 1.6);
      bodyFront(new Pen(g), o, { mode: 'stand', expr: 'stern', arms: { l: [22, 64], r: [22, 64] }, phase: 0.3, light: -2.2, seed: 2 } as never);
      g.restore();
      g.fillStyle = '#16245e';
      g.fillRect(0, 730, W, 230);
      g.fillStyle = '#ffd23a';
      g.fillRect(0, 726, W, 12);
      txt('HE IS', 790, 92, '#ffffff');
      txt('LISTENING', 890, 120, '#ffd84a');
    }
    // papel impreso: borde claro y brillo del cristal
    g.strokeStyle = 'rgba(255,250,235,0.9)';
    g.lineWidth = 22;
    g.strokeRect(11, 11, W - 22, H - 22);
    const br = g.createLinearGradient(0, 0, W, H);
    br.addColorStop(0, 'rgba(255,255,255,0.22)');
    br.addColorStop(0.3, 'rgba(255,255,255,0.02)');
    br.addColorStop(0.32, 'rgba(255,255,255,0.14)');
    br.addColorStop(0.42, 'rgba(255,255,255,0.02)');
    br.addColorStop(1, 'rgba(0,0,0,0.10)');
    g.fillStyle = br;
    g.fillRect(0, 0, W, H);
  });
/** un cartel con su marco de bronce: 1.0 × 1.5 m, centrado, mirando a +z */
function cartel(k: number, esc = 1): THREE.Group {
  const G = new THREE.Group();
  ponerEscultura(G, 'marco', 0, 0, 0, 1, 0, { luz: 0.55, brillo: '#8a6a34', pulido: 30 });
  plano(G, 1.0, 1.5, lam('cartelM' + k, () => ({ map: CARTEL(k) })), 0, 0, 0.012);
  // listón dorado por dentro: tapa la junta de los dos colores del marco, que de cerca parecía papel rasgado
  for (const [w, h, x, y] of [[1.064, 0.034, 0, 0.765], [1.064, 0.034, 0, -0.765], [0.034, 1.5, 0.515, 0], [0.034, 1.5, -0.515, 0]]) {
    const b = mesh(new THREE.BoxGeometry(w, h, 0.052), col('#f0b63a'), false);
    b.position.set(x, y, 0.045);
    G.add(b);
  }
  G.scale.setScalar(esc);
  return G;
}
const poner = (R: THREE.Object3D, g: THREE.Object3D, x: number, y: number, z: number, yaw = 0) => {
  g.position.set(x, y, z);
  g.rotation.y = yaw;
  R.add(g);
  return g;
};

/** tablón de corcho del despacho: «se busca guardia» y los tres que ya se rindieron, tachados con rotulador */
const TABLON = () =>
  ctex('tablonGuardia', 1200, 960, (g) => {
    const T = '#2a1c2e';
    const f = (REP as unknown as Record<string, { nombre: string; papel: string; rasgos: Partial<Rasgos> }>).estacion;
    g.lineJoin = g.lineCap = 'round';
    g.fillStyle = '#cf9558';
    g.fillRect(0, 0, 1200, 960);
    for (let i = 0; i < 2600; i++) {
      g.fillStyle = ['#b67a41', '#e2ae70', '#a4693a', '#d9a263'][i % 4];
      g.beginPath();
      g.ellipse(hh(i, 1) * 1200, hh(i, 2) * 960, 2 + hh(i, 3) * 7, 2 + hh(i, 4) * 4, hh(i, 5) * 3, 0, 7);
      g.fill();
    }
    const papel = (x: number, y: number, w: number, h: number, rz: number, c: string, dentro: () => void) => {
      g.save();
      g.translate(x, y);
      g.rotate(rz);
      g.fillStyle = 'rgba(60,30,20,0.35)';
      g.fillRect(-w / 2 + 12, -h / 2 + 16, w, h);
      g.fillStyle = c;
      g.fillRect(-w / 2, -h / 2, w, h);
      dentro();
      g.strokeStyle = T;
      g.lineWidth = 9;
      g.strokeRect(-w / 2, -h / 2, w, h);
      g.restore();
    };
    const chincheta = (x: number, y: number, c: string) => {
      g.beginPath();
      g.arc(x, y, 21, 0, 7);
      g.fillStyle = c;
      g.fill();
      g.strokeStyle = T;
      g.lineWidth = 8;
      g.stroke();
      g.beginPath();
      g.arc(x - 6, y - 7, 6, 0, 7);
      g.fillStyle = '#ffffff';
      g.fill();
    };
    const txt = (s: string, x: number, y: number, h: number, c: string, letra: string, ancho: number) => {
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.font = `${h}px ${letra}`;
      const a = g.measureText(s).width;
      if (a > ancho) g.font = `${(h * ancho) / a}px ${letra}`;
      g.fillStyle = c;
      g.fillText(s, x, y);
    };
    papel(600, 220, 940, 330, -0.02, '#fff8e6', () => {
      g.fillStyle = '#d6353f';
      g.fillRect(-470, -165, 940, 96);
      txt('SECURITY GUARD', 0, -114, 84, '#ffffff', 'Cabina', 840);
      txt('WANTED', 0, 52, 210, '#241726', 'Cabina', 860);
    });
    const guardias: [number, number, string, Partial<Rasgos>, string][] = [
      [225, -0.07, 'scared', { piel: '#ffd9b8' }, 'QUIT'],
      [600, 0.04, 'cry', { piel: '#a36a43' }, 'QUIT'],
      [975, -0.03, 'dazed', { piel: '#ffe2c2' }, 'HIDING'],
    ];
    guardias.forEach(([x, rz, expr, r, pie], i) => {
      papel(x, 660, 320, 440, rz, '#ffffff', () => {
        g.save();
        g.beginPath();
        g.rect(-134, -194, 268, 288);
        g.clip();
        g.fillStyle = ['#9fd0ea', '#f3cf7a', '#bfe0b0'][i];
        g.fillRect(-134, -194, 268, 288);
        g.translate(-300 * 1.02, -194 - 150 * 1.02 + 32);
        g.scale(1.02, 1.02);
        const o = crearPersonaje('guardia' + i, f.nombre, f.papel, { ...f.rasgos, ...r }).outfit;
        bodyFront(new Pen(g), o, { mode: 'stand', expr, arms: { l: [22, 64], r: [22, 64] }, phase: 0.3, light: -2.2, seed: 4 + i } as never);
        g.restore();
        g.strokeStyle = T;
        g.lineWidth = 7;
        g.strokeRect(-134, -194, 268, 288);
        txt(pie, 0, 156, 92, '#241726', 'Rotulador', 270);
        g.strokeStyle = '#e02030';
        g.lineWidth = 19;
        g.beginPath();
        g.moveTo(-118, -176);
        g.quadraticCurveTo(10, -60, 122, 82);
        g.moveTo(116, -170);
        g.quadraticCurveTo(-20, -40, -120, 78);
        g.stroke();
      });
      chincheta(x + (i - 1) * 8, 452, ['#2f8fff', '#ffc93a', '#22b14c'][i]);
    });
    chincheta(600, 66, '#d6353f');
  });
/** el tablón con su marco de madera, de w metros de ancho, mirando a +z */
function tablon(w: number): THREE.Group {
  const G = new THREE.Group();
  const h = w * 0.8;
  const m = col('#8a5230');
  plano(G, w, h, lam('tablonM', () => ({ map: TABLON() })), 0, 0, 0.03);
  caja(G, w + 0.1, h + 0.1, 0.02, col('#5a3420'), 0, -h / 2 - 0.05, 0.005);
  for (const s of [-1, 1]) {
    caja(G, w + 0.14, 0.07, 0.06, m, 0, (s * h) / 2 - 0.035 + s * 0.03, 0.04);
    caja(G, 0.07, h + 0.12, 0.06, m, (s * (w + 0.06)) / 2, -h / 2 - 0.06, 0.04);
  }
  return G;
}

/** restos del suelo, dibujados con su contorno: 0 periódico, 1 bolsa de patatas, 2 papel arrugado, 3 vaso aplastado */
const RESTO = (k: number) =>
  ctex('restoTubo' + k, 384, 384, (g) => {
    const T = '#2a1c2e';
    g.lineJoin = g.lineCap = 'round';
    const f = (d: string, c: string | CanvasGradient, lw = 13) => {
      const p = new Path2D(d);
      g.fillStyle = c;
      g.fill(p);
      if (lw) {
        g.strokeStyle = T;
        g.lineWidth = lw;
        g.stroke(p);
      }
    };
    const l = (d: string, c: string, lw: number) => {
      g.strokeStyle = c;
      g.lineWidth = lw;
      g.stroke(new Path2D(d));
    };
    if (k === 0) {
      f('M 60 96 L 190 70 L 196 306 L 70 330 Z', '#f6f0e0');
      f('M 190 70 L 322 92 L 334 318 L 196 306 Z', '#e9e1cd');
      f('M 82 112 L 172 94 L 174 128 L 85 146 Z', '#3a3040', 0);
      f('M 86 162 L 128 154 L 132 222 L 90 230 Z', '#a7a0ae', 0);
      for (let i = 0; i < 6; i++) l(`M 142 ${160 + i * 12} L 178 ${153 + i * 12}`, '#8a8290', 5);
      for (let i = 0; i < 6; i++) l(`M 92 ${246 + i * 12} L 180 ${230 + i * 12}`, '#8a8290', 5);
      for (let i = 0; i < 14; i++) l(`M 208 ${98 + i * 14} L ${300 - 30 * hh(i, 4)} ${112 + i * 14}`, '#9a929e', 5);
    } else if (k === 1) {
      f('M 92 84 L 120 98 L 150 82 L 184 98 L 216 82 L 250 98 L 288 84 L 300 300 L 268 288 L 236 304 L 200 290 L 164 306 L 128 290 L 88 302 Z', '#e23b34');
      f('M 96 158 L 294 158 L 297 232 L 92 232 Z', '#ffd23a', 0);
      g.font = '62px Marquesina';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillStyle = '#7a1420';
      g.fillText('CRISPS', 194, 198);
      l('M 118 112 C 132 150 126 220 116 280', 'rgba(255,255,255,0.5)', 9);
    } else if (k === 2) {
      f('M 120 150 L 178 104 L 246 116 L 292 170 L 282 238 L 228 286 L 158 276 L 104 226 Z', '#f4eedd');
      l('M 178 104 L 190 180 L 292 170 M 190 180 L 158 276 M 190 180 L 104 226 M 190 180 L 228 286', '#b7ae9c', 8);
    } else {
      f('M 96 150 L 262 118 L 292 238 L 150 282 Z', '#f6f0e2');
      f('M 112 196 L 276 158 L 284 192 L 124 232 Z', '#2f8fd8', 0);
      f('M 262 118 C 300 112 326 226 292 238 C 268 236 246 128 262 118 Z', '#d9d0bd');
      l('M 292 172 L 350 138 L 362 150', '#e23b34', 12);
    }
  });
/** papeles, bolsas, vasos y latas por el suelo */
function basura(R: THREE.Object3D, n: number, x0: number, x1: number, z0: number, z1: number, seed: number, y = 0) {
  for (let i = 0; i < n; i++) {
    const x = x0 + hh(i, seed) * (x1 - x0);
    const z = z0 + hh(i, seed + 1) * (z1 - z0);
    const q = hh(i, seed + 2);
    if (q < 0.74) {
      const k = q < 0.34 ? 0 : q < 0.5 ? 1 : q < 0.62 ? 2 : 3;
      const w = [0.62, 0.42, 0.34, 0.36][k];
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, w), lam('restoM' + k, () => ({ map: RESTO(k), alphaTest: 0.5 })));
      m.rotation.set(-PI / 2, 0, hh(i, seed + 3) * 6.3);
      m.position.set(x, y + 0.008 + 0.0015 * (i % 9), z);
      m.layers.set(NOINK);
      m.receiveShadow = true;
      R.add(m);
    } else {
      const c = ['#e23b34', '#2f8fd8', '#f2c12e', '#48b04a'][i % 4];
      const m = cil(R, 0.045, 0.04, 0.16, col(c), x, y + 0.045, z, 12);
      m.rotation.set(PI / 2, 0, hh(i, seed + 3) * 6.3);
      const a = cil(R, 0.047, 0.047, 0.02, col('#e8e4da'), x, y + 0.045, z, 12);
      a.rotation.copy(m.rotation);
    }
  }
}

// ------------------------------------------------------------------------------------------------ notas que salen de los altavoces
const NOTA = (k: number) =>
  ctex('notaTubo' + k, 256, 256, (g) => {
    const c = ['#ffd84a', '#ff8fb8', '#8fe4ff', '#c8ff8a', '#ffffff'][k % 5];
    const tipo = k % 3;
    const p = new Path2D();
    const cab = (x: number, y: number) => {
      const q = new Path2D();
      q.ellipse(x, y, 34, 25, -0.4, 0, 7);
      p.addPath(q);
    };
    if (tipo === 0) {
      cab(96, 192);
      p.rect(118, 48, 14, 146);
      p.addPath(new Path2D('M 118 44 C 150 74 196 84 178 142 C 172 112 150 102 118 104 Z'));
    } else if (tipo === 1) {
      cab(72, 196);
      cab(176, 176);
      p.rect(92, 62, 13, 136);
      p.rect(196, 42, 13, 136);
      p.addPath(new Path2D('M 92 62 L 209 38 L 209 74 L 92 98 Z'));
    } else {
      cab(110, 192);
      p.rect(130, 42, 14, 152);
    }
    g.lineJoin = 'round';
    g.strokeStyle = '#241726';
    g.lineWidth = 26;
    g.stroke(p);
    g.fillStyle = c;
    g.fill(p);
    g.fillStyle = 'rgba(255,255,255,0.75)';
    g.beginPath();
    g.ellipse(tipo === 1 ? 60 : 88, tipo === 1 ? 186 : 182, 9, 6, -0.5, 0, 7);
    g.fill();
  });
/** alto máximo de una nota en pantalla (parte del cuadro): las que venían hacia la cámara llegaban a tapar la imagen entera
 *  (fallo del 22-12-2026). Y a menos de 2,4 m de la cámara se encogen hasta desaparecer */
const NOTA_MAX = 0.075;
/** hacia dónde sale cada nota del abanico (grados): dos seguidas nunca van hacia el mismo lado */
const RUMBOS = [25, 205, 300, 155, 340, 238, 95];
/** chorro de notas: nacen en `o`, avanzan hacia `d` (metros en total) ondulando y desaparecen. Con `arco`, suben (o bajan)
 *  al final del camino y no desde el principio: así salen por debajo de una visera sin cortarse con ella. Con `abanico`
 *  [lado, arriba, abajo, giro], cada nota sale en su dirección alrededor de la bocina (metros a cada lado; `giro` = hacia dónde
 *  mira el altavoz): si todas iban hacia la cámara, se veían amontonadas encima de él */
export function notas(M: Mundo, de: P3 | ((nace: number) => P3), d: P3, n: number, seed: number, q: { desde?: number; hasta?: number; tam?: number; periodo?: number; ancho?: number; arco?: number; abanico?: [number, number, number, number] } = {}) {
  const { desde = -1, hasta = 1e9, tam = 0.34, periodo = 2.3, ancho = 0.3, arco = 1, abanico } = q;
  const L: THREE.Sprite[] = [];
  for (let i = 0; i < n; i++) {
    const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: NOTA(Math.floor(hh(i, seed) * 15)), alphaTest: 0.4, transparent: false, fog: false }));
    m.layers.set(NOINK);
    M.root.add(m);
    L.push(m);
  }
  M.anim.push((t, cam) => {
    const alto = 2 * Math.tan((cam.fov * PI) / 360); // alto visible a 1 m de la cámara
    L.forEach((m, i) => {
      const v = t / periodo + i / n;
      const s = v - Math.floor(v);
      const nace = t - s * periodo;
      m.visible = nace >= desde && nace < hasta;
      if (!m.visible) return;
      const a = hh(i, seed + 4) * 6.3;
      const w = ancho * Math.sqrt(s);
      const o = typeof de === 'function' ? de(nace) : de; // la boca de quien canta puede ir moviéndose
      let lx = 0;
      let ly = 0;
      let lz = 0;
      if (abanico) {
        // cada una a su lado y nacidas ya en el borde del cono: naciendo todas en el centro se veía un montón de notas pegadas
        const fi = ((RUMBOS[i % RUMBOS.length] + 16 * (hh(i, seed) - 0.5)) * PI) / 180;
        const r = 0.15 + 0.85 * s ** 1.05;
        lx = Math.cos(fi) * abanico[0] * r * Math.cos(abanico[3]);
        lz = -Math.cos(fi) * abanico[0] * r * Math.sin(abanico[3]);
        ly = Math.sin(fi) * (Math.sin(fi) > 0 ? abanico[1] : abanico[2]) * r;
      }
      const e = abanico ? 0.2 + 0.8 * s : s; // del altavoz salen ya separadas: pegadas al cono, la tinta del borde les cruzaba por encima
      m.position.set(o[0] + d[0] * e + w * Math.cos(a + t * 2.1), o[1] + d[1] * e ** arco + 0.12 * Math.sin(s * 9 + a) + w * 0.6 * Math.sin(a * 2), o[2] + d[2] * e + w * Math.sin(a + t * 2.1));
      m.position.x += lx;
      m.position.y += ly;
      m.position.z += lz;
      const lejos = m.position.distanceTo(cam.position);
      const k = Math.min(tam * (abanico ? uno(s * 5) : 0.3 + 0.7 * uno(s * 4)) * uno((1 - s) * 5), NOTA_MAX * alto * lejos) * uno((lejos - 1.4) / 1.0);
      if (k < 0.004) {
        m.visible = false;
        return;
      }
      m.scale.set(k, k, 1);
      m.material.rotation = 0.3 * Math.sin(t * 4 + a);
    });
  });
}
/** onda de sonido: trazo claro de grosor desigual, como hecho a mano, con resplandor a los lados (el aro liso de antes
 *  parecía una arandela transparente, 22-12-2026) */
const ONDA = () =>
  ctex('onda', 1536, 1536, (g) => {
    const C = 768;
    const r0 = C * 0.86;
    const q = g.createRadialGradient(C, C, r0 - 100, C, C, r0 + 100);
    q.addColorStop(0, 'rgba(255,206,84,0)');
    q.addColorStop(0.3, 'rgba(255,214,98,0.16)');
    q.addColorStop(0.5, 'rgba(255,226,130,0.72)');
    q.addColorStop(0.7, 'rgba(255,214,98,0.16)');
    q.addColorStop(1, 'rgba(255,206,84,0)');
    g.fillStyle = q;
    g.beginPath();
    g.arc(C, C, r0 + 100, 0, 2 * PI);
    g.fill();
    const n = 720;
    g.fillStyle = '#fffdf2';
    g.beginPath();
    for (const lado of [1, -1])
      for (let i = 0; i <= n; i++) {
        const a = (lado * i * 2 * PI) / n;
        const w = 13 + 7 * Math.sin(3 * a + 0.7) + 3 * Math.sin(7 * a + 2);
        const x = C + Math.cos(a) * (r0 + lado * w);
        const y = C + Math.sin(a) * (r0 + lado * w);
        if (i) g.lineTo(x, y);
        else g.moveTo(x, y);
      }
    g.fill();
  });
/** ondas de sonido que salen de la bocina */
function ondas(M: Mundo, o: P3, d: P3, seed: number, desde = -1, r1 = 1.0) {
  const D = new THREE.Vector3(...d);
  const L = D.length();
  const mat = new THREE.MeshBasicMaterial({ map: ONDA(), transparent: true, opacity: 0.6, depthWrite: false, side: THREE.DoubleSide });
  const an = [0, 1, 2].map((i) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(2 / 0.86, 2 / 0.86), mat.clone());
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), D.clone().normalize());
    m.rotateZ(i * 2.1 + seed);
    m.layers.set(NOINK);
    M.root.add(m);
    return m;
  });
  M.anim.push((t) => {
    an.forEach((m, i) => {
      const v = t * 1.5 + i / 3 + seed * 0.37;
      const s = v - Math.floor(v);
      m.visible = t > desde;
      m.position.set(o[0] + (d[0] / L) * s * L * 0.6, o[1] + (d[1] / L) * s * L * 0.6, o[2] + (d[2] / L) * s * L * 0.6);
      m.scale.setScalar(0.3 + (r1 - 0.3) * s);
      m.material.opacity = 0.95 * (1 - s) ** 1.3;
    });
  });
}

// ------------------------------------------------------------------------------------------------ el tren
/** Tren de metro: x = plano de su costado (mira a +x), zf = morro (mira a +z). `abierta` = módulo de la puerta abierta. */
function tren(R: THREE.Object3D, x: number, zf: number, n: number, abierta = -1) {
  const T = new THREE.Group();
  T.position.set(x, 0, zf);
  R.add(T);
  const perfil = (s: number): [number, number] => {
    if (s < 1.79) return [0, -0.44 + s];
    const a = ((s - 1.79) / 1.96) * (PI / 2);
    return [-1.3 * (1 - Math.cos(a)), 1.35 + 1.19 * Math.sin(a)];
  };
  const op: OpcEscultura = { luz: 0.6, propia: 0.09, brillo: '#4a4a50', pulido: 40, sombra: true };
  const des = (i: number) => i * 5.6 + Math.floor(i / 3) * 0.42;
  const lado = (G: THREE.Object3D, img: string, u: [number, number], v: [number, number], d: number, dx = 0) =>
    lamina(G, img, u, v, 1, Math.max(2, Math.ceil((v[1] - v[0]) / 0.1)), (a, b) => {
      const [ix, y] = perfil(b);
      return [ix + dx, y, -(d + a)];
    }, op);
  const hojas: THREE.Group[] = [];
  for (let i = 0; i < n; i++) {
    const d = des(i);
    lamina(T, 'vagon', [0, 5.6], [0, 3.75], 1, 36, (a, b) => {
      const [ix, y] = perfil(b);
      return [-2.6 - ix, y, -(d + 5.6 - a)];
    }, op);
    if (i !== abierta) lado(T, 'vagon', [0, 5.6], [0, 3.75], d);
    else {
      lado(T, 'vagonab', [0, 1.99], [0, 3.75], d); // (1 cm montados sobre el dintel: por la esquina se colaba un puntito)
      lado(T, 'vagonab', [3.61, 5.6], [0, 3.75], d);
      lado(T, 'vagonab', [1.98, 3.62], [0, 0.44], d);
      lado(T, 'vagonab', [1.98, 3.62], [2.88, 3.75], d);
      for (const s of [-1, 1]) {
        const h = new THREE.Group();
        T.add(h);
        lado(h, 'vagon', s < 0 ? [1.98, 2.8] : [2.8, 3.62], [0.44, 2.88], d, -0.05);
        hojas.push(h);
      }
      // dentro: asientos, suelo, techo y las barras
      lamina(T, 'interior', [0, 3.6], [0, 2.5], 1, 1, (a, b) => [-2.44, b, -(d + 1 + a)], { luz: 0.75, propia: 0.22 });
      const gris = col('#7d7886');
      const su = plano(T, 2.5, 3.6, gris, -1.25, 0.005, -(d + 2.8), 0, -PI / 2);
      su.castShadow = false;
      plano(T, 1.1, 3.6, glow('#e8dcc0'), -1.3, 2.36, -(d + 2.8), 0, PI / 2);
      const te = new THREE.Shape();
      te.moveTo(-0.06, 0);
      const ss: [number, number][] = [];
      for (let k = 0; k <= 24; k++) ss.push(perfil(0.44 + (3.31 * k) / 24));
      for (const [ix, y] of ss) te.lineTo(ix * 0.96 - 0.06, y - 0.03);
      for (const [ix, y] of [...ss].reverse()) te.lineTo(-2.54 - ix * 0.96, y - 0.03);
      te.closePath();
      const mt = lam('testero', () => ({ color: '#d8cbb0', side: THREE.DoubleSide }));
      for (const s of [-1, 1]) {
        const m = new THREE.Mesh(new THREE.ShapeGeometry(te), mt);
        m.position.z = -(d + 2.8 + s * 1.79);
        T.add(m);
      }
      // forro del techo y de la pared del fondo: la chapa solo tiene cara por fuera, y mirando hacia dentro se veía el andén
      const dentro = ([ix, y]: [number, number]): [number, number] => [-1.3 + (ix + 1.3) * 0.962, y > 1.35 ? 1.35 + (y - 1.35) * 0.962 : y];
      const fz: [number, number][] = [];
      for (let k = 0; k <= 10; k++) fz.push(dentro(perfil(2.88 + (0.87 * k) / 10)));
      for (let k = 24; k >= 0; k--) {
        const [ix, y] = dentro(perfil(0.44 + (3.31 * k) / 24));
        fz.push([-2.6 - ix, y]);
      }
      const fp: number[] = [];
      const fi: number[] = [];
      fz.forEach(([ix, y], k) => {
        fp.push(ix, y, -(d + 1.0), ix, y, -(d + 4.6));
        if (k) fi.push(2 * k - 2, 2 * k - 1, 2 * k, 2 * k - 1, 2 * k + 1, 2 * k);
      });
      const fg = new THREE.BufferGeometry();
      fg.setAttribute('position', new THREE.Float32BufferAttribute(fp, 3));
      fg.setIndex(fi);
      fg.computeVertexNormals();
      T.add(mesh(fg, lam('forrotren', () => ({ color: '#e6dabf', emissive: '#4a4232', side: THREE.DoubleSide })), false));
      for (const s of [-1, 1]) barra(T, [-0.3, 0, -(d + 2.8 + s * 1.05)], [-0.3, 2.05, -(d + 2.8 + s * 1.05)], 0.024, col('#f2c12e')); // hasta el techo, que ahí baja: antes lo atravesaban
      halo(T, -1.2, 2.0, -(d + 2.8), '#fff0c8', 2.8, 0.5);
    }
    // enganche entre coches
    if (i % 3 === 2 && i < n - 1) caja(T, 2.3, 2.7, 0.44, col('#1f1c24'), -1.3, -0.4, -(d + 5.81)).castShadow = false;
  }
  const L = des(n - 1) + 5.6;
  caja(T, 2.2, 0.62, L - 0.2, col('#1c1a22'), -1.3, -1.02, -L / 2);
  // morro, aro de goma en la junta y faros
  ponerEscultura(T, 'frontal', -1.3, -0.19, -0.02, 1, 0, { luz: 0.5, propia: 0.07, brillo: '#5a5a60', pulido: 44 });
  const pts: THREE.Vector3[] = [];
  for (let k = 0; k <= 30; k++) {
    const [ix, y] = perfil((k / 30) * 3.75);
    pts.push(new THREE.Vector3(ix, y, -0.06));
  }
  for (let k = 29; k >= 0; k--) {
    const [ix, y] = perfil((k / 30) * 3.75);
    pts.push(new THREE.Vector3(-2.6 - ix, y, -0.06));
  }
  T.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 90, 0.05, 8), col('#2a2630')));
  const ruedas = new THREE.CylinderGeometry(0.36, 0.36, 0.12, 20).rotateZ(PI / 2);
  for (const z of [-1.3, -3.2]) for (const s of [-1, 1]) {
    const m = mesh(ruedas, col('#5a5560'));
    m.position.set(-1.3 + s * 0.72, -0.62, z);
    T.add(m);
  }
  for (const s of [-1, 1]) halo(T, -1.3 + s * 0.86, 0.53, 0.42, '#fff3cf', 1.5, 0.75);
  return { T, hojas, puerta: abierta >= 0 ? zf - (des(abierta) + 2.8) : 0 };
}

// ------------------------------------------------------------------------------------------------ el andén
const TR = 3.9;
const TY = 1.55;
const TX = -1.75;
const TA0 = -Math.asin(TY / TR);
/** borde del andén: de aquí a +3.6 está el suelo */
export const BORDE = TX + TR * Math.cos(TA0) - 3.6;
/** cuelga algo de la pared curva del andén: s = arco desde el suelo, z, y cuánto se separa de la pared */
const enPared = (R: THREE.Object3D, o: THREE.Object3D, s: number, z: number, fuera: number) => {
  const a = TA0 + s / TR;
  const c = Math.cos(a);
  const n = Math.sin(a);
  o.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 0, 1), new THREE.Vector3(-n, c, 0), new THREE.Vector3(-c, -n, 0)));
  o.position.set(TX + (TR - fuera) * c, TY + (TR - fuera) * n, z);
  R.add(o);
  return o;
};
export function tubo(M: Mundo, v: number, noche: boolean) {
  void noche;
  const R = M.root;
  const Z0 = 16.8;
  const L = 62.4;
  const Z1 = Z0 - L;
  const op: OpcEscultura = { luz: 0.66, propia: 0.07, brillo: '#3a3a36', pulido: 46 };
  lamina(R, 'dovela', [0, 16.7598], [0, L], 90, 1, (u, w) => {
    const a = TA0 + u / TR;
    return [TX + TR * Math.cos(a), TY + TR * Math.sin(a), Z0 - w];
  }, op);
  lamina(R, 'andenlosa', [0, 3.6], [0, L], 1, 1, (u, w) => [BORDE + u, 0, Z0 - w], { luz: 0.4, propia: 0.03 });
  caja(R, 0.3, 1.02, L, col('#8a8078'), BORDE + 0.21, -1.1, Z0 - L / 2);
  caja(R, 0.36, 0.1, L, col('#c9c0b2'), BORDE + 0.19, -0.105, Z0 - L / 2);
  // foso de la vía: lecho, traviesas y los cuatro raíles
  plano(R, 3.4, L, col('#3a3338'), BORDE - 1.4, -1.1, Z0 - L / 2, 0, -PI / 2);
  const XV = BORDE - 1.4;
  muchas(R, new THREE.BoxGeometry(2.3, 0.1, 0.26), col('#5a4a42'), 84, (i) => [XV, -1.05, Z0 - 0.4 - i * 0.74]);
  for (const [dx, h, c] of [[-0.72, 0.16, '#b8b4bc'], [0.72, 0.16, '#b8b4bc'], [0, 0.12, '#8a7a5a'], [-1.12, 0.14, '#8a7a5a']] as const) {
    caja(R, 0.075, h, L, col(c), XV + dx, -1.0, Z0 - L / 2);
  }
  // los dos extremos: pared de azulejo con la boca negra del túnel
  for (const [z, yaw] of [[Z1 + 0.02, 0], [Z0 - 0.02, PI]] as const) {
    const m = new THREE.Mesh(new THREE.CircleGeometry(TR, 48), col('#cfc3a4'));
    m.position.set(TX, TY, z);
    m.rotation.y = yaw;
    R.add(m);
    const b = new THREE.Mesh(new THREE.CircleGeometry(1.7, 40), glow('#0b0a10'));
    b.position.set(XV, 0.62, z + (yaw ? -0.02 : 0.02));
    b.rotation.y = yaw;
    R.add(b);
    const a = mesh(new THREE.TorusGeometry(1.75, 0.12, 10, 120), col('#2f6a4e'), false);
    a.position.copy(b.position);
    R.add(a);
  }
  // luces: dos filas de globos que se pierden hacia el fondo
  for (let i = 0; i < 17; i++) {
    const z = 11 - i * 3.0;
    const y = TY + Math.sqrt(TR * TR - 1.35 * 1.35) - 0.02;
    globoLuz(R, TX + 1.35, y, z, 1, '#ffe2a4', i < 8 ? 0.55 : 0.4);
    if (i % 2) globoLuz(R, TX - 1.35, y, z, 1, '#ffe2a4', 0.4);
  }
  // pared del andén: rótulos, carteles, bancos y altavoces
  const fin = v === 2;
  const nombre = fin ? 'rondelnext' : 'rondelu';
  for (let i = 0; i < 7; i++) {
    const z = 3.4 - i * 7.2;
    enPared(R, ponerEscultura(new THREE.Group(), nombre, 0, 0, 0, 1, 0, { luz: 0.62, propia: 0.1, brillo: '#5a5a60', pulido: 50 }), 1.98, z, 0.085);
    for (const [k, dz] of [[i * 2, 2.35], [i * 2 + 1, 4.05]] as const) enPared(R, cartel(k % 4), 1.62, z - dz, 0.12);
    if (i < 5) {
      ponerEscultura(R, 'bancotubo', 1.42, 0, z - 0.1, 1, -PI / 2, COSA);
      ponerEscultura(R, 'papelera', 1.45, 0, z + 1.42, 1, 0, COSA);
    }
    const al = ponerEscultura(new THREE.Group(), 'altavoz', 0, 0, 0, 1, 0, { luz: 0.5, brillo: '#5a5a60', pulido: 30 });
    enPared(R, al, 3.35, z - 5.7, 0.47);
  }
  // reloj y salida colgados del techo
  const techo = (x: number) => TY + Math.sqrt(TR * TR - (x - TX) ** 2);
  for (const z of [-6.4, -22]) {
    ponerEscultura(R, 'relojest', 0.1, 3.05, z, 1.15, 0, { luz: 0.55, brillo: '#6a5a3a', pulido: 30 });
    barra(R, [0.1, 3.75, z], [0.1, techo(0.1), z], 0.028, col('#2f4a3e'));
  }
  for (const z of [-11.5, -28]) {
    letrero(R, 'WAY OUT', 0.1, 2.95, z, 2.0, 0.42, { fondo: '#f7c52e', tinta: '#1c1a22', borde: '#1c1a22', luz: true });
    for (const s of [-1, 1]) barra(R, [0.1 + s * 0.8, 3.15, z], [0.1 + s * 0.8, techo(0.1 + s * 0.8), z], 0.02, col('#3a3a44'));
    halo(R, 0.1, 2.95, z + 0.3, '#ffe08a', 2.2, 0.28);
  }
  basura(R, 9, BORDE + 0.9, 1.0, -9, 4, 31);
  // el tren
  const tr = tren(R, BORDE - 0.1, v === 2 ? 2.6 : 1.6, 8, v === 2 ? 0 : -1);
  if (v === 2) {
    const t0 = dice('gang', 1) - 0.32; // se abren nada más empezar la toma
    M.anim.push((t) => {
      const k = 0.74 * suave((t - t0) / 0.4);
      tr.hojas[0].position.z = k;
      tr.hojas[1].position.z = -k;
    });
  }
}

// ------------------------------------------------------------------------------------------------ el vestíbulo
const VX = 7.2;
const VB = -6.6;
const VF = 7.8;
const VH = 4.2;
/** muros del vestíbulo: cada función coloca un tramo (en módulos de 2.4 m) mirando hacia dentro */
const muroZ = (R: THREE.Object3D, img: string, n: number, x0: number, z: number, s: 1 | -1) => lamina(R, img, [0, 2.4 * n], [0, VH], 1, 1, (u, w) => [x0 + s * u, w, z], MURO);
const muroX = (R: THREE.Object3D, img: string, n: number, x: number, z0: number, s: 1 | -1) => lamina(R, img, [0, 2.4 * n], [0, VH], 1, 1, (u, w) => [x, w, z0 - s * u], MURO);
/** paso abovedado hacia los trenes: hueco en el muro, bóveda, suelo y rótulo iluminado al fondo */
function arcada(R: THREE.Object3D, z: number, fondo = 9) {
  const r = 1.5;
  const j = 1.55;
  const Ls = 2 * j + PI * r;
  const k = 12.7863 / Ls;
  lamina(R, 'dovesc', [0, 12.7863], [0, fondo * k], 46, 1, (u, w) => {
    const s = u / k;
    if (s < j) return [r, s, z - w / k];
    if (s > j + PI * r) return [-r, Ls - s, z - w / k];
    const a = (s - j) / r;
    return [r * Math.cos(a), j + r * Math.sin(a), z - w / k];
  }, { luz: 0.6, propia: 0.1 });
  lamina(R, 'suelohall', [0, 3.0], [0, fondo], 1, 1, (u, w) => [-1.5 + u, 0.001, z - w], { luz: 0.45 });
  plano(R, 3.2, 3.2, col('#e0d3b2'), 0, 1.6, z - fondo + 0.02);
  ponerEscultura(R, 'rondelelm', 0, 1.62, z - fondo + 0.08, 1.05, 0, { luz: 0.8, propia: 0.2, brillo: '#5a5a60', pulido: 50 });
  halo(R, 0, 2.4, z - fondo + 1.4, '#ffe2a4', 3.4, 0.5);
  const piedra = col('#efe4c8');
  const aro = mesh(new THREE.TorusGeometry(r + 0.09, 0.1, 12, 96, PI), piedra);
  aro.position.set(0, j, z + 0.04);
  R.add(aro);
  for (const s of [-1, 1]) {
    caja(R, 0.2, j, 0.2, piedra, s * (r + 0.09), 0, z + 0.04);
    caja(R, 0.3, 0.16, 0.3, col('#2f6a4e'), s * (r + 0.09), 0, z + 0.05);
    caja(R, 0.28, 0.1, 0.28, col('#c9973a'), s * (r + 0.09), j - 0.06, z + 0.05);
  }
  caja(R, 0.3, 0.34, 0.28, col('#c9973a'), 0, j + r - 0.06, z + 0.05);
}
/** hilera de tornos con sus palas rojas, centrada en x = 0 */
function tornos(R: THREE.Object3D, z: number, n: number, falta = -1) {
  const paso = 1.08;
  const x0 = -((n - 1) * paso) / 2;
  for (let i = 0; i < n; i++) {
    const x = x0 + i * paso;
    ponerEscultura(R, 'torno', x, 0, z, 1, 0, METALICO);
    if (i < n - 1 && i !== falta) ponerEscultura(R, 'pala', x + 0.165, 0, z, 1, 0, COSA);
    if (i > 0 && i - 1 !== falta) ponerEscultura(R, 'pala', x - 0.165, 0, z, 1, PI, COSA);
  }
  return x0;
}
const valla = (R: THREE.Object3D, x0: number, x1: number, z: number) => {
  const m = col('#c9973a');
  const g = col('#2f6a4e');
  const n = Math.max(1, Math.round((x1 - x0) / 1.05));
  for (let i = 0; i <= n; i++) {
    const x = x0 + ((x1 - x0) * i) / n;
    cil(R, 0.035, 0.035, 1.0, g, x, 0.5, z, 12);
    cil(R, 0.07, 0.08, 0.06, m, x, 0.03, z, 14);
    const b = mesh(new THREE.SphereGeometry(0.052, 14, 10), m);
    b.position.set(x, 1.03, z);
    R.add(b);
  }
  barra(R, [x0, 0.96, z], [x1, 0.96, z], 0.032, m, true, 12);
  for (const y of [0.3, 0.63]) barra(R, [x0, y, z], [x1, y, z], 0.018, g, true, 10);
};
const TECHO_HALL = () =>
  ctex('techoHall', 1024, 1024, (g) => {
    g.fillStyle = '#efe5cd';
    g.fillRect(0, 0, 1024, 1024);
    const marco = (d: number, w: number, a: string, b: string) => {
      g.lineWidth = w;
      g.strokeStyle = a;
      g.strokeRect(d, d, 1024 - 2 * d, 1024 - 2 * d);
      g.strokeStyle = b;
      g.beginPath();
      g.moveTo(d, 1024 - d);
      g.lineTo(d, d);
      g.lineTo(1024 - d, d);
      g.stroke();
    };
    marco(20, 40, '#d8caa6', '#b9a986');
    marco(120, 18, '#c9973a', '#a87a2a');
    marco(180, 22, '#e0d3b2', '#c6b793');
    const q = g.createRadialGradient(512, 512, 40, 512, 512, 520);
    q.addColorStop(0, 'rgba(255,244,214,0.9)');
    q.addColorStop(1, 'rgba(255,244,214,0)');
    g.fillStyle = q;
    g.fillRect(0, 0, 1024, 1024);
    for (let i = 0; i < 16; i++) {
      g.save();
      g.translate(512, 512);
      g.rotate((i / 16) * 2 * PI);
      g.fillStyle = i % 2 ? '#d8caa6' : '#c9973a';
      g.beginPath();
      g.moveTo(0, 60);
      g.quadraticCurveTo(30, 130, 0, 200);
      g.quadraticCurveTo(-30, 130, 0, 60);
      g.fill();
      g.restore();
    }
    g.fillStyle = '#c9973a';
    g.beginPath();
    g.arc(512, 512, 58, 0, 7);
    g.fill();
  });
const ALTAVOCES: { p: P3; yaw: number }[] = [
  { p: [-2.4, 3.0, VB + 0.5], yaw: 0 },
  { p: [2.4, 3.0, VB + 0.5], yaw: 0 },
  { p: [-VX + 0.5, 3.0, -1.2], yaw: PI / 2 },
  { p: [VX - 0.5, 3.0, -1.2], yaw: -PI / 2 },
  { p: [-VX + 0.5, 3.0, 3.6], yaw: PI / 2 },
  { p: [VX - 0.5, 3.0, 3.6], yaw: -PI / 2 },
];
export function vestibulo(M: Mundo, v: number, noche: boolean) {
  const R = M.root;
  const roto = v === 1;
  // suelo, muros y techo
  lamina(R, 'suelohall', [0, 14.4], [0, 14.4], 1, 1, (u, w) => [-VX + u, 0, VF - w], { luz: 0.42, propia: 0.03, brillo: '#5a5a52', pulido: 60 });
  const f = new THREE.Shape([new THREE.Vector2(0, 0), new THREE.Vector2(9.6, 0), new THREE.Vector2(9.6, VH), new THREE.Vector2(0, VH)]);
  const hueco = new THREE.Path();
  hueco.moveTo(4.8 - 1.5, 0.001);
  hueco.lineTo(4.8 - 1.5, 1.55);
  hueco.absarc(4.8, 1.55, 1.5, PI, 0, true);
  hueco.lineTo(4.8 + 1.5, 0.001);
  hueco.closePath();
  f.holes.push(hueco);
  recorte(R, 'murohall', f, MURO).position.set(-4.8, 0, VB);
  muroZ(R, 'ventanal', 1, -VX, VB, 1);
  muroZ(R, 'ventanal', 1, 4.8, VB, 1);
  arcada(R, VB);
  const lados = ['murohall', 'ventanal', 'murohall', 'murohall', 'ventanal', 'murohall'];
  lados.forEach((n, i) => {
    muroX(R, n, 1, -VX, VB + 2.4 * (i + 1), 1);
    muroX(R, n, 1, VX, VB + 2.4 * i, -1);
  });
  muroZ(R, 'murohall', 2, VX, VF, -1);
  muroZ(R, 'murohall', 2, -2.4, VF, -1);
  const te = plano(R, 14.4, 14.4, lam('techoHallM', () => ({ map: rep(TECHO_HALL(), 6, 6), emissive: '#ffffff', emissiveMap: rep(TECHO_HALL(), 6, 6), emissiveIntensity: 0.16 })), 0, VH, 0.6, 0, PI / 2);
  te.receiveShadow = false;
  const viga = col('#2f6a4e');
  const oro = col('#c9973a');
  for (let i = -3; i <= 3; i++) {
    caja(R, 0.24, 0.26, 14.4, viga, i * 2.4, VH - 0.26, 0.6).castShadow = false;
    caja(R, 0.3, 0.05, 14.4, oro, i * 2.4, VH - 0.3, 0.6).castShadow = false;
    caja(R, 14.4, 0.2, 0.2, viga, 0, VH - 0.2, VB + (i + 3) * 2.4).castShadow = false;
  }
  for (const x of [-3.6, 3.6]) for (const z of [-4.2, 0.6, 5.0]) {
    if (roto && x < 0 && z === 0.6) continue;
    globoLuz(R, x, VH - 0.02, z, 1.05, '#ffe2a4', 0.5);
    // el taco de madera del que cuelga: sin él el florón asomaba a medias por la cara de la viga, flotando
    caja(R, 0.42, 0.24, 0.42, viga, x, VH - 0.24, z).castShadow = false;
    caja(R, 0.3, 0.035, 0.3, oro, x, VH - 0.275, z).castShadow = false;
  }
  letrero(R, 'TO TRAINS', 0, 3.6, VB + 0.1, 2.3, 0.36, { fondo: '#1f3f9a' });
  // rayos de sol por los ventanales
  if (!noche) for (const [x, z, y] of [[-5.4, -4.2, 0.5], [5.4, -4.2, -0.5]] as const) rayo(R, x, 1.9, z, 1.8, 4.6, '#ffe6a8', 0.2, -0.75, y);
  // tornos, taquilla, vallas
  if (v !== 3) {
    const x0 = tornos(R, -2.3, 6, roto ? 3 : -1);
    valla(R, -VX + 0.1, x0 - 0.25, -2.3);
    valla(R, -x0 + 0.25, 3.75, -2.3);
    valla(R, 6.15, VX - 0.1, -2.3);
    ponerEscultura(R, 'caseta', 4.95, 0, -2.5, 1, -0.28, { luz: 0.45, brillo: '#4a3a26', pulido: 26 });
    halo(R, 4.95, 1.8, -2.5, '#ffd890', 1.9, 0.6);
  }
  // máquinas de billetes a la izquierda, banco y carteles a la derecha
  const maq = [0.7, 2.15].map((z) => ponerEscultura(R, 'maquina', -VX + 0.36, 0, z, 1, PI / 2, METALICO));
  if (roto) rota(M, maq[0]);
  ponerEscultura(R, 'bancotubo', VX - 0.42, 0, 1.0, 1, -PI / 2, COSA);
  poner(R, cartel(roto ? 0 : 4), VX - 0.06, 1.95, 3.0, -PI / 2);
  poner(R, cartel(1), VX - 0.06, 1.95, 5.0, -PI / 2);
  poner(R, cartel(3), -VX + 0.06, 1.95, 4.6, PI / 2);
  poner(R, cartel(roto ? 2 : 4), -3.6, 1.95, VB + 0.06);
  poner(R, cartel(1), 3.6, 1.95, VB + 0.06);
  if (!roto) ponerEscultura(R, 'papelera', VX - 0.5, 0, 2.4, 1, 0, COSA);
  // reloj colgado en medio
  if (v !== 3) {
    ponerEscultura(R, 'relojest', 0, 3.22, -0.9, 1.1, 0, { luz: 0.55, brillo: '#6a5a3a', pulido: 30 });
    barra(R, [0, 3.7, -0.9], [0, VH, -0.9], 0.028, viga);
  }
  for (const { p, yaw } of ALTAVOCES) {
    const a = ponerEscultura(R, 'altavoz', p[0], p[1], p[2], 1.12, yaw, { luz: 0.5, brillo: '#5a5a60', pulido: 30 });
    a.rotation.order = 'YXZ';
    a.rotation.x = 0.16;
  }
  if (roto) {
    pintada(R, 3, -3.25, 2.05, VB + 0.14, 3.0, 0, 0.07);
    pintada(R, 0, 3.3, 2.0, VB + 0.14, 3.1, 0, -0.06);
    pintada(R, 1, -6.0, 1.35, VB + 0.05, 2.3, 0, -0.04);
    pintada(R, 2, 6.0, 1.3, VB + 0.05, 2.3, 0, 0.08);
    pintada(R, 4, -VX + 0.05, 1.7, -4.3, 3.0, PI / 2, 0.05);
    pintada(R, 1, VX - 0.05, 1.7, -4.4, 3.0, -PI / 2, -0.05);
    pintada(R, 2, VX - 0.16, 2.0, 4.0, 3.0, -PI / 2, 0.08);
    pintada(R, 3, -VX + 0.14, 2.0, 4.6, 2.8, PI / 2, -0.1);
    pintada(R, 1, -VX + 0.14, 2.82, 1.2, 2.3, PI / 2, 0.07); // encima de las máquinas de billetes
    // papelera volcada, cono en la taquilla y basura
    const pa = ponerEscultura(R, 'papelera', 3.0, 0.32, 1.9, 1, 0.6, COSA);
    pa.rotation.set(PI / 2, 0, 0.9);
    basura(R, 46, -5.6, 5.8, -1.4, 5.5, 71);
    basura(R, 12, 1.7, 3.6, 1.6, 3.2, 17);
    const na = col('#ff6a1e');
    const bl = col('#f6f0e2');
    for (const [y, r0, r1, m] of [[2.8, 0.17, 0.2, na], [2.91, 0.13, 0.17, bl], [3.02, 0.09, 0.13, na], [3.13, 0.03, 0.09, bl]] as const) cil(R, r0, r1, 0.11, m, 4.95, y + 0.055, -2.5, 20);
    caja(R, 0.5, 0.05, 0.5, na, 4.95, 2.76, -2.5, 0.4);
  }
  if (v === 2) {
    ALTAVOCES.forEach(({ p, yaw }, i) => {
      const d: P3 = [Math.sin(yaw) * 0.42 + 0, -0.1, Math.cos(yaw) * 0.42];
      const o: P3 = [p[0] + d[0], p[1] + d[1], p[2] + d[2]];
      notas(M, o, [Math.sin(yaw) * 1.3, -0.1, Math.cos(yaw) * 1.3], 10, 11 + i * 3, { periodo: 2.8, tam: 0.36, ancho: 0.08, abanico: [1.5, 0.75, 1.25, yaw] });
      ondas(M, o, [Math.sin(yaw), -0.16, Math.cos(yaw)], i);
    });
  }
  if (v === 2) {
    // el altavoz de encima del banco: la banda lo tiene justo sobre la cabeza
    const [ax, ay, az] = [VX - 0.46, 2.4, 1.0];
    const a = ponerEscultura(R, 'altavoz', ax, ay, az, 1.2, -PI / 2, { luz: 0.5, brillo: '#5a5a60', pulido: 30 });
    a.rotation.order = 'YXZ';
    a.rotation.x = 0.2;
    M.anim.push((t) => a.scale.setScalar(1.2 * (1 + 0.035 * Math.max(0, Math.sin(t * PI * 4.4)) ** 2)));
    const o: P3 = [ax - 0.42, ay - 0.1, az];
    notas(M, o, [-0.7, 0.05, 0], 7, 71, { periodo: 2.8, tam: 0.3, ancho: 0.06, abanico: [1.5, 0.6, 0.42, -PI / 2] });
    ondas(M, o, [-1, -0.2, 0], 4, -1, 0.78); // más grandes se cruzaban con las cabezas del banco
    for (const [c, z] of [[4, -0.42], [2, 2.42]] as const) poner(R, cartel(c), VX - 0.06, 2.15, z, -PI / 2);
  }
  if (v === 3) pilares(M);
}
/** grieta en estrella con el agujero del mazazo (transparente) */
const GRIETA = () =>
  ctex('grieta', 512, 512, (g) => {
    g.lineCap = 'round';
    g.lineJoin = 'round';
    const rayo1 = (a: number, L: number, w: number, k: number) => {
      const P: [number, number][] = [[256, 256]];
      let b = a;
      for (let i = 1; i <= 5; i++) {
        b = a + 0.5 * (hh(k * 7 + i, 61) - 0.5);
        const [x, y] = P[P.length - 1];
        P.push([x + (L / 5) * Math.cos(b), y + (L / 5) * Math.sin(b)]);
      }
      for (const [c, d] of [['#f4fbff', 7], ['#1b1420', 0]] as const) {
        for (let i = 1; i < P.length; i++) {
          g.strokeStyle = c;
          g.lineWidth = w * (1.25 - i / 5) + d;
          g.beginPath();
          g.moveTo(...P[i - 1]);
          g.lineTo(...P[i]);
          g.stroke();
        }
      }
      return P[3];
    };
    const n = 11;
    const Q = Array.from({ length: n }, (_, i) => rayo1((i / n) * 2 * PI + 0.3 * hh(i, 60), 150 + 95 * hh(i, 62), 15, i));
    g.strokeStyle = '#1b1420';
    g.lineWidth = 6;
    for (let i = 0; i < n; i += i % 3 ? 1 : 2) {
      g.beginPath();
      g.moveTo(...Q[i]);
      g.lineTo(...Q[(i + 1) % n]);
      g.stroke();
    }
    g.beginPath();
    for (let i = 0; i < 18; i++) {
      const r = i % 2 ? 40 : 74 + 16 * hh(i, 63);
      const a = (i / 18) * 2 * PI;
      g.lineTo(256 + r * Math.cos(a), 256 + r * Math.sin(a));
    }
    g.closePath();
    g.fillStyle = '#1b1420';
    g.fill();
    g.strokeStyle = '#f4fbff';
    g.lineWidth = 5;
    g.stroke();
  });
/** la cara de la moneda: canto con puntitos, aro y el signo de la libra en relieve (lisa, de cerca parecía una mancha amarilla) */
const LIBRA = () =>
  ctex('libra', 256, 256, (g) => {
    const aro = (r: number, c: string) => {
      g.fillStyle = c;
      g.beginPath();
      g.arc(128, 128, r, 0, PI * 2);
      g.fill();
    };
    aro(128, '#8f5a10');
    aro(121, '#ffd453');
    g.fillStyle = '#b87a16';
    for (let i = 0; i < 30; i++) {
      g.beginPath();
      g.arc(128 + 107 * Math.cos((i / 30) * PI * 2), 128 + 107 * Math.sin((i / 30) * PI * 2), 5, 0, PI * 2);
      g.fill();
    }
    aro(95, '#b87a16');
    aro(88, '#ffc22e');
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.font = '900 150px "Work Sans", "DejaVu Sans", sans-serif';
    for (const [d, c] of [[5, '#fff0a8'], [-4, '#8f5a10'], [0, '#b87a16']] as const) {
      g.fillStyle = c;
      g.fillText('£', 128 - d, 136 - d);
    }
  });
/** la máquina aporreada: cada mazazo (el último cae en «smashed») la agrieta, la sacude, la tuerce y le saca un chorro de
 *  monedas del agujero y del cajetín. El mazo toca 1,3 cuadros después de la palabra: antes de eso la máquina no se mueve */
export const MAZAZOS = [dice('smashed') - 17.45 / FPS, dice('smashed') + 1.3 / FPS];
function rota(M: Mundo, m: THREE.Object3D) {
  m.rotation.order = 'YXZ';
  const n = 72;
  const cara = lam('moneda_libra', () => ({ map: LIBRA() }));
  const mon = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.06, 0.06, 0.018, 28), [col('#d9971f'), cara, cara], n);
  mon.castShadow = true;
  mon.frustumCulled = false;
  M.root.add(mon);
  const gr = [[-0.34, 1.13, 0.62], [-0.2, 1.2, 1.05]].map(([x, y, w]) => {
    const p = new THREE.Mesh(new THREE.PlaneGeometry(w, w), new THREE.MeshBasicMaterial({ map: GRIETA(), transparent: true, depthWrite: false }));
    p.position.set(x, y, 0.262);
    p.rotation.z = w * 5;
    p.layers.set(NOINK);
    p.visible = false;
    m.add(p);
    return p;
  });
  const q = new THREE.Matrix4();
  const e = new THREE.Euler();
  const Q = new THREE.Quaternion();
  const uno3 = new THREE.Vector3(1, 1, 1);
  M.anim.push((t) => {
    let g = 0;
    let s = 0;
    MAZAZOS.forEach((h, i) => {
      gr[i].visible = t >= h;
      if (t < h) return;
      const d = t - h;
      g += (i ? 0.15 : 0.04) * rebote(d / 0.46);
      s += (i ? 0.045 : 0.03) * Math.exp(-d * 7) * Math.sin(d * 62);
    });
    m.rotation.x = -g * 0.6 + s;
    m.rotation.z = g + s;
    for (let i = 0; i < n; i++) {
      const caj = i % 3 === 1; // una de cada tres sale a chorro por el cajetín; las demás saltan del agujero
      const d = t - MAZAZOS[i < 14 ? 0 : 1] - (caj ? 0.04 + 0.4 * hh(i, 13) : 0.05 * hh(i, 13));
      if (d < 0) {
        mon.setMatrixAt(i, q.makeScale(0, 0, 0));
        continue;
      }
      const [y0, z0] = caj ? [0.52, 0.5 + 0.4 * hh(i, 17)] : [1.1 + 0.16 * hh(i, 15), 0.8 + 0.16 * hh(i, 17)];
      const vy = caj ? 0.5 + 1.1 * hh(i, 5) : 1.3 + 2.9 * hh(i, 5);
      const c = (vy + Math.sqrt(vy * vy + 19.6 * y0)) / 9.8; // cuándo toca el suelo
      const vx = Math.min(0.9 + 3.2 * hh(i, 3), 3.0 / c);
      // en abanico, pero vistas desde la cámara siempre a la derecha del jefe: una le cruzaba la boca y parecía un puro
      const [cx, cz] = i < 14 ? [-2.0, 2.0] : [-2.17, 1.91];
      const lado = 0.2 + 0.52 * hh(i, 7); // metros a la derecha por metro de lejos, al caer
      const vz = (cz - z0 - lado * (cx + VX - 0.62 - vx * c)) / c;
      const k = Math.min(d, c);
      const b = Math.min(1, Math.max(0, d - c) / 0.24); // un botecito al caer
      const h = 0.09 * hh(i, 21) * 4 * b * (1 - b);
      const vuela = b < 1;
      e.set(vuela ? d * 16 * (hh(i, 9) - 0.2) : 0, i, vuela ? d * 13 * (hh(i, 11) - 0.3) : 0);
      q.compose(new THREE.Vector3(-VX + 0.62 + vx * (k + 0.1 * b), Math.max(0.012, y0 + vy * k - 4.9 * k * k) + h, z0 + vz * (k + 0.1 * b)), Q.setFromEuler(e), uno3);
      mon.setMatrixAt(i, q);
    }
    mon.instanceMatrix.needsUpdate = true;
  });
}
/** las tres cifras: un pandillero subido en cada pedestal (con la placa de su fechoría), que baja lo que bajaron los casos
 *  —robos un tercio, agresiones un cuarto, vandalismo un 37 %— cuando lo dice la voz. `caidas`: segundo y parte del
 *  pedestal que se hunde. Las mismas cuentas están en los retoques del vídeo: quien va encima baja con él */
export const PILARES: { x: number; z: number; img: string; caidas: [number, number][] }[] = [
  { x: -2.7, z: -0.6, img: 'medbolso', caidas: [[dice('down', 0), 0.33]] },
  { x: 0, z: -0.9, img: 'medpuno', caidas: [[dice('down', 1), 0.25]] },
  { x: 2.7, z: -0.6, img: 'medspray', caidas: [[dice('down', 2), 0.21], [dice('more'), 0.16]] },
];
export const PILAR_H = 1.5;
function pilares(M: Mundo) {
  const R = M.root;
  for (const p of PILARES) {
    const G = new THREE.Group();
    G.position.set(p.x, 0, p.z);
    R.add(G);
    ponerEscultura(G, 'tambor', 0, PILAR_H - 3, 0, 1, 0.3, { luz: 0.5, brillo: '#4a4a40', pulido: 50 });
    const m = ponerEscultura(G, p.img, 0, PILAR_H - 0.66, 0.66, 0.72, 0, { luz: 0.6, propia: 0.08, brillo: '#6a5a3a', pulido: 40 });
    // aro de latón en el suelo por donde baja
    const a = mesh(new THREE.TorusGeometry(0.66, 0.055, 10, 128).rotateX(PI / 2), col('#d8a63e'));
    a.position.set(p.x, 0.03, p.z);
    R.add(a);
    M.anim.push((t) => {
      let s = 0;
      let v = 0;
      for (const [t0, k] of p.caidas) {
        s += PILAR_H * k * rebote((t - t0) / 0.42);
        if (t > t0) v += Math.exp(-(t - t0) * 6) * Math.sin((t - t0) * 34);
      }
      G.position.y = -s;
      m.rotation.z = 0.06 * v;
    });
  }
}

// ------------------------------------------------------------------------------------------------ la calle
export const ZF = -6;
export function calleElm(M: Mundo, v: number, noche: boolean) {
  const R = M.root;
  const X0 = -31.2;
  const LX = 62.4;
  const op: OpcEscultura = { luz: 0.5, propia: noche ? 0.02 : 0.03 };
  // aceras, bordillos y calzada (13 cm más baja)
  lamina(R, 'acera', [0, LX], [0, 4.2], 1, 1, (u, w) => [X0 + u, 0, -1.8 - w], op);
  lamina(R, 'acera', [0, LX], [0, 4.8], 1, 1, (u, w) => [X0 + u, 0, 11.1 - w], op);
  lamina(R, 'asfalto', [0, 3.75], [0, LX], 1, 1, (u, w) => [X0 + w, -0.13, -1.5 + u], op);
  lamina(R, 'asfalto', [0, 3.75], [0, LX], 1, 1, (u, w) => [X0 + LX - w, -0.13, 6.0 - u], op);
  const bor = col('#b9b4b8');
  for (let i = 0; i < 52; i++) for (const z of [-1.65, 6.15]) caja(R, 1.18, 0.2, 0.3, bor, X0 + 0.6 + i * 1.2, -0.185, z);
  // relleno de las juntas, metido por debajo de la acera: por la rendija se veía el cielo
  for (const z of [-1.65, 6.15]) caja(R, LX, 0.18, 0.6, col('#1b1822'), X0 + LX / 2, -0.19, z + (z < 0 ? -0.165 : 0.165)).castShadow = false;
  // la estación, con la puerta recortada
  const f = new THREE.Shape([new THREE.Vector2(-4.8, 0), new THREE.Vector2(4.8, 0), new THREE.Vector2(4.8, 5.8), new THREE.Vector2(-4.8, 5.8)]);
  f.holes.push(new THREE.Path([new THREE.Vector2(-1.5, 0.001), new THREE.Vector2(-1.5, 2.75), new THREE.Vector2(1.5, 2.75), new THREE.Vector2(1.5, 0.001)]));
  const FA: OpcEscultura = { luz: 0.4, propia: noche ? 0.03 : 0.04, sombra: true };
  recorte(R, 'estacion', f, FA).position.set(0, 0, ZF);
  const piedra = col('#e2d8c2');
  caja(R, 9.7, 0.14, 0.5, piedra, 0, 5.76, ZF - 0.12);
  caja(R, 9.6, 0.2, 7, col('#4a4650'), 0, 5.5, ZF - 3.6);
  caja(R, 0.32, 2.82, 0.12, piedra, -1.62, 0, ZF - 0.02);
  caja(R, 0.32, 2.82, 0.12, piedra, 1.62, 0, ZF - 0.02);
  ponerEscultura(R, 'rondelu', 0, 4.42, ZF + 0.1, 0.7, 0, { luz: 0.6, propia: noche ? 0.4 : 0.1, brillo: '#5a5a60', pulido: 40 });
  const ma = ponerEscultura(R, 'marquesina', 0, 2.62, ZF + 0.08, 1, 0, { luz: 0.4, propia: noche ? 0.12 : 0.02 });
  ma.scale.set(0.86, 0.86, 0.68);
  for (const s of [-1, 1]) ponerEscultura(R, 'toldo', s * 3.42, 2.62, ZF + 0.1, 0.98, 0, { luz: 0.45, tinte: s < 0 ? '#d8f0dc' : '#ffffff' });
  // el vestíbulo que se ve por la puerta
  const Z2 = ZF - 7.2;
  lamina(R, 'suelohall', [0, 6], [0, 7.2], 1, 1, (u, w) => [-3 + u, 0.004, ZF - w], { luz: 0.7, propia: 0.06 });
  const den: OpcEscultura = { luz: 0.8, propia: 0.14 };
  lamina(R, 'murohall', [0, 6], [0, 3.4], 1, 1, (u, w) => [-3 + u, w, Z2], den);
  // (acaban 4 cm antes de la fachada: con el canto justo en su plano, asomaba por ella una rayita clara)
  for (const s of [-1, 1]) lamina(R, 'murohall', [0, 7.16], [0, 3.4], 1, 1, (u, w) => [s * 3, w, s > 0 ? Z2 + u : ZF - 0.04 - u], den);
  plano(R, 6, 7.16, glow('#d9ccae'), 0, 3.4, ZF - 3.62, 0, PI / 2);
  tornos(R, ZF - 4.4, 5);
  letrero(R, 'TO TRAINS', 0, 2.75, Z2 + 0.1, 2.2, 0.36, { luz: true });
  poner(R, cartel(4), -2.1, 1.75, Z2 + 0.06);
  poner(R, cartel(0), 2.1, 1.75, Z2 + 0.06);
  for (const z of [ZF - 2, ZF - 5]) for (const x of [-1.4, 1.4]) globoLuz(R, x, 3.4, z, 0.8, '#ffe2a4', 0.5);
  halo(R, 0, 1.7, ZF - 6.7, '#ffe0a0', 7.0, noche ? 0.55 : 0.3); // al fondo: en medio, quien lo cruzaba salía lavado
  caja(R, 3.1, 0.035, 0.42, piedra, 0, 0, ZF - 0.05);
  // casas a los dos lados y enfrente
  const fila = (x0: number, n: number, z: number, s: 1 | -1) => {
    for (let i = 0; i < n; i++) {
      const x = x0 + i * 7.2;
      lamina(R, 'casas', [0, 7.2], [0, 8.4], 1, 1, (u, w) => [s > 0 ? x + u : x + 7.2 - u, w, z], FA);
      caja(R, 7.2, 0.2, 5, col('#4a4650'), x + 3.6, 8.3, z - s * 2.6);
      for (const dx of [1.8, 5.4]) ponerEscultura(R, 'chimenea', x + dx, 8.4, z - s * 1.2, 1, 0, { luz: 0.4 });
    }
  };
  // detrás de cada junta entre fachadas, un tapajuntas: sin él se colaba el cielo por una rayita clara que parpadeaba
  for (const s of [-1, 1]) caja(R, 0.3, 5.7, 0.02, col('#4a3a3c'), s * 4.8, 0, ZF - 0.05).castShadow = false;
  for (let i = 1; i < 4; i++) for (const x of [4.8 + i * 7.2, -4.8 - i * 7.2]) caja(R, 0.3, 8.3, 0.02, col('#4a3a3c'), x, 0, ZF - 0.05).castShadow = false;
  for (let i = 0; i <= 9; i++) caja(R, 0.3, 8.3, 0.02, col('#4a3a3c'), -31.2 + i * 7.2, 0, 11.15).castShadow = false;
  fila(4.8, 4, ZF, 1);
  fila(-4.8 - 28.8, 4, ZF, 1);
  fila(-31.2, 9, 11.1, -1);
  for (const s of [-1, 1]) {
    lamina(R, 'murohall', [0, 6], [1.6, 4.2], 1, 1, (u, w) => [s * 4.79, 4.2 + w, s > 0 ? ZF - 6 + u : ZF - u], FA);
  }
  // mobiliario
  const mo: OpcEscultura = { luz: 0.42, brillo: '#6a4a44', pulido: 40, propia: noche ? 0.03 : 0 };
  ponerEscultura(R, 'cabina', -3.6, 0, -2.5, 1, 0.25, { ...mo, propia: noche ? 0.16 : 0.02 });
  ponerEscultura(R, 'buzon', 3.1, 0, -2.35, 1, -0.2, mo);
  ponerEscultura(R, 'papelera', 4.0, 0, -2.4, 1, 0, COSA);
  const luces: [number, number, number][] = [[-7.0, -2.25, 0], [6.4, -2.25, 0], [15.5, -2.25, 0], [-17, -2.25, 0], [-1.5, 6.75, 0], [10.5, 6.75, 0]];
  for (const [x, z] of luces) {
    ponerEscultura(R, 'farolalon', x, 0, z, 1, 0, { luz: 0.4, brillo: '#4a4a50', pulido: 30, propia: noche ? 0.18 : 0 });
    if (noche) {
      halo(R, x, 3.62, z, '#ffd890', 3.4, 0.85);
      const c = mesh(new THREE.CircleGeometry(2.6, 40).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ map: CHARCO(), transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false }), false);
      c.position.set(x, 0.02, z + 0.2);
      c.layers.set(NOINK);
      R.add(c);
    }
  }
  for (const [x, z, k] of [[-10.5, -2.6, 1.15], [10.2, -2.6, 1.2], [19.5, -2.6, 1.1], [5, 7.4, 1.2], [-8, 7.4, 1.1]] as const) ponerEscultura(R, 'platano', x, 0, z, k, x * 1.3, { luz: 0.45 });
  if (noche) {
    // ventanas y escaparates encendidos
    for (const s of [-1, 1]) halo(R, s * 3.42, 1.7, ZF + 0.5, '#ffcf7a', 3.0, 0.5);
    for (const x of [-4.05, 4.05]) halo(R, x, 4.45, ZF + 0.2, '#ffcf7a', 1.6, 0.4);
    // los escaparates, con la luz dentro (el mismo relieve, encendido) y las bombillas de la visera
    for (const s of [-1, 1]) lamina(R, 'estacion', [s * 3.42 - 1.0, s * 3.42 + 1.0], [0.75, 2.05], 1, 1, (u, w) => [u, w, ZF + 0.014], { luz: 0.6, propia: 0.5 });
    lamina(R, 'estacion', [-2.3, 2.3], [2.89, 3.35], 1, 1, (u, w) => [u, w, ZF + 0.014], { luz: 0.6, propia: 0.42 });
    for (let i = 0; i < 5; i++) for (let j = 0; j < 2; j++) halo(R, 0.731 * (i - 2), 2.46, ZF + 0.08 + 0.68 * (0.5 + 0.75 * j), '#ffe0a0', 0.62, 0.85);
    // la luz de la puerta se derrama por la acera
    const luz = new THREE.PlaneGeometry(1, 1, 16, 16);
    const P = luz.attributes.position as THREE.BufferAttribute;
    const co = new Float32Array(P.count * 3);
    for (let i = 0; i < P.count; i++) {
      const u = P.getX(i) * 2;
      const w = 0.5 - P.getY(i);
      P.setXYZ(i, u * (1.45 + 1.5 * w), 0.02, ZF + 4.45 * w);
      const k = 0.62 * (1 - w) ** 1.1 * (1 - Math.min(1, Math.max(0, (Math.abs(u) - 0.55) / 0.45)) ** 1.5);
      co.set([k, k * 0.74, k * 0.36], i * 3);
    }
    luz.setAttribute('color', new THREE.BufferAttribute(co, 3));
    const ml = new THREE.Mesh(luz, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
    ml.layers.set(NOINK);
    R.add(ml);
  }
  if (v === 3) {
    // de noche Mozart sigue de guardia en la puerta: su música sale a la acera
    notas(M, [0.32, 1.75, ZF + 0.55], [1.3, 1.5, 3.1], 6, 31, { tam: 0.3, ancho: 0.3 });
    notas(M, [-0.1, 1.85, ZF + 0.55], [-1.5, 1.7, 2.5], 6, 38, { tam: 0.3, ancho: 0.3 });
  }
  // el autobús pasa por delante de la estación cuando la voz dice el sitio
  if (v === 1) {
    const B = ponerEscultura(R, 'bus', 0, -0.13, 0.55, 1, 0, { luz: 0.42, brillo: '#7a5a54', pulido: 44 });
    const t0 = dice('elm') - 0.1;
    M.anim.push((t) => {
      const d = t - t0;
      B.position.x = -3.4 + 11.5 * d + 3 * Math.max(0, d) ** 2;
      B.position.y = -0.13 + 0.012 * Math.sin(t * 31);
    });
  }
  if (v === 2) {
    // la música sale de dos altavoces colgados en las jambas de la puerta, bajo la visera y por encima de las cabezas (los de
    // encima de la visera quedaban fuera del cuadro; y saliendo por el hueco, la visera y el rótulo cortaban las notas)
    for (const s of [-1, 1]) {
      const a = ponerEscultura(R, 'altavoz', s * 1.64, 2.3, ZF + 0.1, 0.72, 0, { luz: 0.5, brillo: '#5a5a60', pulido: 30 });
      a.rotation.order = 'YXZ';
      a.rotation.x = 0.1;
      const o: P3 = [s * 1.64, 2.27, ZF + 0.42];
      notas(M, o, [s * 0.5, 0.1, 2.0], 7, s < 0 ? 3 : 8, { tam: 0.3, periodo: 2.4, ancho: 0.07, abanico: [1.0, 0.3, 0.7, 0] });
      ondas(M, o, [0, -0.1, 0.7], s + 1, -1, 0.5);
    }
  }
}
/** charco de luz bajo una farola */
const CHARCO = () =>
  ctex('charcoLuz', 256, 256, (g) => {
    g.fillStyle = '#000000';
    g.fillRect(0, 0, 256, 256);
    const q = g.createRadialGradient(128, 128, 0, 128, 128, 128);
    q.addColorStop(0, '#ffcf88');
    q.addColorStop(0.5, '#8a6230');
    q.addColorStop(1, '#000000');
    g.fillStyle = q;
    g.fillRect(0, 0, 256, 256);
  });

// ------------------------------------------------------------------------------------------------ el despacho
/** centro de la bocina grande de la que sale Mozart */
export const BOCINA: P3 = [0.25, 0.6 * 1.25, -1.72];
/** aparador de roble: patas, cajas de las puertas con su moldura, tiradores de latón y tablero */
function mueble(R: THREE.Object3D, x: number, z: number, w: number, h: number, d: number, yaw = 0, puertas = 2) {
  const G = new THREE.Group();
  G.position.set(x, 0, z);
  G.rotation.y = yaw;
  R.add(G);
  const op: OpcEscultura = { luz: 0.55, propia: 0.04 };
  // cuerpo forrado con la misma madera tallada de la tarima, puesta de pie
  lamina(G, 'tarima', [0.1, 0.1 + w], [0, h - 0.1], 1, 1, (u, v) => [-w / 2 + u - 0.1, 0.1 + v, d / 2], op);
  for (const s of [-1, 1]) lamina(G, 'tarima', [0, d], [0, h - 0.1], 1, 1, (u, v) => [(s * w) / 2, 0.1 + v, s > 0 ? d / 2 - u : -d / 2 + u], op);
  const osc = col('#6b3f22');
  const cla = col('#a8693a');
  const lat = col('#d8a63e');
  caja(G, w - 0.02, h - 0.12, d - 0.02, cla, 0, 0.1, 0);
  for (const a of [-1, 1]) for (const b of [-1, 1]) caja(G, 0.07, 0.1, 0.07, osc, a * (w / 2 - 0.06), 0, b * (d / 2 - 0.06));
  const pw = (w - 0.12) / puertas;
  for (let i = 0; i < puertas; i++) {
    const px = -w / 2 + 0.06 + pw * (i + 0.5);
    const y0 = 0.17;
    const ph = h - 0.27;
    caja(G, pw - 0.05, ph, 0.03, osc, px, y0, d / 2 + 0.012);
    caja(G, pw - 0.13, ph - 0.09, 0.03, cla, px, y0 + 0.045, d / 2 + 0.024);
    const b = mesh(new THREE.SphereGeometry(0.024, 12, 10), lat);
    b.position.set(px + (i % 2 ? -1 : 1) * (pw / 2 - 0.09), y0 + ph * 0.55, d / 2 + 0.058);
    G.add(b);
  }
  caja(G, w + 0.07, 0.05, d + 0.07, osc, 0, h - 0.02, 0);
  caja(G, w + 0.04, 0.012, d + 0.04, lat, 0, h - 0.032, 0.012);
  return G;
}
export function despacho(M: Mundo, v: number, noche: boolean) {
  void v;
  const R = M.root;
  const X = 4.8;
  const Z = -2.6;
  const H = 3.4;
  const op: OpcEscultura = { luz: 0.6, propia: 0.05 };
  lamina(R, 'tarima', [0, 9.6], [0, 9.6], 1, 1, (u, w) => [-X + u, 0, 7.0 - w], { luz: 0.42 });
  ['murollaves', 'murodesp', 'murodesp', 'murollaves'].forEach((n, i) => lamina(R, n, [0, 2.4], [0, H], 1, 1, (u, w) => [-X + 2.4 * i + u, w, Z], op));
  for (let i = 0; i < 4; i++) {
    lamina(R, i === 1 ? 'murollaves' : 'murodesp', [0, 2.4], [0, H], 1, 1, (u, w) => [-X, w, 7.0 - 2.4 * i - u], op);
    lamina(R, i === 2 ? 'murollaves' : 'murodesp', [0, 2.4], [0, H], 1, 1, (u, w) => [X, w, Z + 2.4 * i + u], op);
  }
  plano(R, 9.6, 9.6, col('#e6dcc4'), 0, H, 2.2, 0, PI / 2).receiveShadow = false;
  for (let i = 0; i < 4; i++) caja(R, 9.6, 0.22, 0.2, col('#8a5c38'), 0, H - 0.22, -1.6 + i * 2.2).castShadow = false;
  // el altavoz gigante, el equipo encima de la mesa, los monitores y el archivador
  const G = ponerEscultura(R, 'altavozg', BOCINA[0], 0, -2.12, 1.25, 0, { luz: 0.45, brillo: '#4a3a2a', pulido: 26 });
  const me = ponerEscultura(R, 'mesaof', -2.55, 0, -1.55, 1, 0.42, { luz: 0.45, brillo: '#3a2a1e', pulido: 22 });
  void me;
  ponerEscultura(R, 'monitores', 2.75, 0.62, -1.95, 0.95, -0.32, { luz: 0.55, propia: 0.14, brillo: '#4a4a50', pulido: 40 });
  mueble(R, 2.75, -1.95, 2.6, 0.57, 0.7, -0.32, 3);
  ponerEscultura(R, 'archivador', 4.25, 0, 0.6, 1, -PI / 2, METALICO);
  poner(R, cartel(3), -X + 0.06, 1.9, -0.6, PI / 2);
  poner(R, cartel(1), X - 0.06, 1.9, 2.4, -PI / 2);
  poner(R, tablon(1.1), -1.05, 2.3, Z + 0.05);
  // equipo de música en su mueble, al lado del altavoz
  mueble(R, -1.12, -2.2, 1.15, 0.72, 0.6);
  ponerEscultura(R, 'equipo', -1.12, 0.8, -2.24, 1.05, 0, { luz: 0.55, propia: 0.06, brillo: '#6a6a70', pulido: 40 });
  // cable del equipo al altavoz
  const cab = new THREE.CatmullRomCurve3([[-0.6, 0.9, -2.4], [-0.45, 0.3, -2.3], [-0.42, 0.04, -1.9], [-0.35, 0.03, -2.3], [-0.28, 0.3, -2.45]].map((q) => new THREE.Vector3(...(q as P3))));
  R.add(mesh(new THREE.TubeGeometry(cab, 40, 0.018, 8), col('#26222c')));
  // lámparas verdes colgadas
  for (const [x, z] of [[-1.6, 0.2], [1.8, 0.4]] as const) {
    barra(R, [x, H, z], [x, 2.62, z], 0.014, col('#2a2630'));
    const p = mesh(new THREE.CylinderGeometry(0.09, 0.36, 0.24, 28, 1, true), lam('pantallaVerde', () => ({ color: '#1f7a5a', side: THREE.DoubleSide })), false);
    p.position.set(x, 2.55, z);
    R.add(p);
    const b = mesh(new THREE.SphereGeometry(0.11, 16, 12), glow('#fff2c8'), false);
    b.position.set(x, 2.45, z);
    R.add(b);
    halo(R, x, 2.4, z, '#ffdc96', 2.6, noche ? 0.7 : 0.5);
  }
  // el altavoz late con la música, y al decir «Mozart» revienta en luz y notas
  const t1 = dice('mozart', 0);
  const h1 = halo(R, BOCINA[0], BOCINA[1], BOCINA[2] + 0.25, '#a8ecff', 1, 0);
  M.anim.push((t) => {
    const k = t > t1 - 1.0 ? 0.02 * Math.sin(t * 60) * suave((t - t1 + 1.0) / 0.5) * (t < t1 + 1.2 ? 1 : 0.3) : 0;
    G.scale.set(1.25 * (1 + k), 1.25 * (1 - k * 0.6), 1.25);
    const e = t < t1 - 0.6 ? 0 : t < t1 ? suave((t - t1 + 0.6) / 0.6) * 0.6 : 0.6 + 0.4 * Math.exp(-(t - t1) * 3);
    h1.scale.set(1.2 + 3.4 * e, 1.2 + 3.4 * e, 1);
    (h1.material as THREE.SpriteMaterial).opacity = e;
  });
  notas(M, [BOCINA[0] - 0.2, BOCINA[1] + 0.3, BOCINA[2] + 0.3], [-1.9, 1.9, 1.2], 6, 5, { desde: t1 - 0.1, tam: 0.36 });
  notas(M, [BOCINA[0] + 0.2, BOCINA[1] + 0.3, BOCINA[2] + 0.3], [2.0, 1.8, 1.2], 6, 9, { desde: t1 - 0.1, tam: 0.36 });
}

// ------------------------------------------------------------------------------------------------ las escaleras mecánicas
const ESC = PI / 6;
const HUELLA = 0.41;
const CONTRA = HUELLA * Math.tan(ESC);
/** velocidad de los peldaños, en metros por segundo de la rampa */
export const ESC_V = 0.62;
/** ejes de las tres escaleras */
export const CARRILES = [-1.8, 0, 1.8];
/** dónde pisa el peldaño i (0 = el primero, abajo) en el segundo t: z y altura. Las tres escaleras bajan hacia la cámara */
export const peldanoEn = (i: number, t: number): [number, number] => {
  const s = (t * ESC_V * Math.cos(ESC)) / HUELLA;
  const q = i + 1 - (s - Math.floor(s));
  return [1.2 - q * HUELLA, q * CONTRA];
};
/** el vestíbulo de arriba visto desde el pie: pared de azulejo con su letrero y sus globos (antes, un círculo blanco vacío) */
const ARRIBA = (r: number, yc: number) =>
  ctex('arribaesc', 1024, 1024, (g) => {
    const S = 1024;
    const p = S / (2 * r);
    const Y = (y: number) => (r - (y - yc)) * p;
    const X = (x: number) => (x + r) * p;
    g.fillStyle = '#efe2c2';
    g.fillRect(0, 0, S, S);
    for (let j = 0, y = 0; y < S; j++, y += 0.2 * p)
      for (let x = (j % 2) * -0.2 * p; x < S; x += 0.4 * p) {
        g.fillStyle = ['#f3e8cb', '#ecdfbe', '#f7eed6', '#e8d9b4'][Math.floor(hh(j * 31 + Math.round(x), 7) * 4)];
        g.fillRect(x + 2, y + 2, 0.4 * p - 3, 0.2 * p - 3);
        g.fillStyle = 'rgba(255,255,255,0.35)';
        g.fillRect(x + 4, y + 4, 0.4 * p - 8, 3);
      }
    // zócalo verde con su cenefa
    g.fillStyle = '#1c7a52';
    g.fillRect(0, Y(0.95), S, S);
    g.fillStyle = '#17653f';
    for (let y = Y(0.95), j = 0; y < S; y += 0.2 * p, j++) for (let x = (j % 2) * -0.2 * p; x < S; x += 0.4 * p) g.fillRect(x, y, 3, 0.2 * p);
    g.fillStyle = '#d9a63e';
    g.fillRect(0, Y(1.04), S, 0.09 * p);
    // arco de azulejo del borde, como los de la bóveda
    for (const [d, w, c] of [[0.32, 0.4, '#1c7a52'], [0.52, 0.05, '#d9a63e'], [0.12, 0.05, '#d9a63e']] as const) {
      g.strokeStyle = c;
      g.lineWidth = w * p;
      g.beginPath();
      g.arc(S / 2, S / 2, (r - d) * p, 0, 7);
      g.stroke();
    }
    // el letrero del metro
    const cy = Y(2.32);
    g.fillStyle = 'rgba(70,45,20,0.28)';
    g.beginPath();
    g.arc(S / 2 + 6, cy + 10, 1.12 * p, 0, 7);
    g.fill();
    g.fillStyle = '#fbf8f0';
    g.beginPath();
    g.arc(S / 2, cy, 1.1 * p, 0, 7);
    g.fill();
    g.lineWidth = 0.05 * p;
    g.strokeStyle = '#241726';
    g.stroke();
    g.strokeStyle = '#e02033';
    g.lineWidth = 0.27 * p;
    g.beginPath();
    g.arc(S / 2, cy, 0.88 * p, 0, 7);
    g.stroke();
    g.fillStyle = '#1f49b8';
    g.strokeStyle = '#241726';
    g.lineWidth = 0.05 * p;
    g.beginPath();
    g.rect(X(-1.42), cy - 0.24 * p, 2.84 * p, 0.48 * p);
    g.fill();
    g.stroke();
    g.fillStyle = '#ffffff';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.font = `${0.36 * p}px Cabina`;
    g.fillText('UNDERGROUND', S / 2, cy + 0.02 * p, 2.62 * p);
    // globos encendidos a los lados
    for (const s of [-1, 1]) {
      const x = X(s * 2.2);
      const y = Y(2.55);
      const q = g.createRadialGradient(x, y, 4, x, y, 1.1 * p);
      q.addColorStop(0, 'rgba(255,244,206,0.95)');
      q.addColorStop(0.3, 'rgba(255,232,168,0.45)');
      q.addColorStop(1, 'rgba(255,226,150,0)');
      g.fillStyle = q;
      g.fillRect(0, 0, S, S);
      g.fillStyle = '#fffbe9';
      g.strokeStyle = '#241726';
      g.lineWidth = 0.05 * p;
      g.beginPath();
      g.arc(x, y, 0.24 * p, 0, 7);
      g.fill();
      g.stroke();
      g.fillStyle = '#c98f2e';
      g.fillRect(x - 0.13 * p, y + 0.22 * p, 0.26 * p, 0.16 * p);
    }
    const q = g.createRadialGradient(S / 2, S / 2, r * 0.5 * p, S / 2, S / 2, r * p); // sombra contra la bóveda
    q.addColorStop(0, 'rgba(60,40,20,0)');
    q.addColorStop(1, 'rgba(60,40,20,0.42)');
    g.fillStyle = q;
    g.fillRect(0, 0, S, S);
  });
export function escalera(M: Mundo, v: number, noche: boolean) {
  void noche;
  const R = M.root;
  if (v === 2) {
    // el agudo de Pavarotti: las notas le salen de la boca mientras baja con el peldaño 7
    const t0 = dice('and', 2) - 0.1;
    // (nacen a los lados de la barba: delante de la cara taparían la boca)
    const boca = (s: number) => (t: number): P3 => [0.34 * s, 1.657 - 0.31 * (t - t0) + 1.62, -1.67 + ESC_V * Math.cos(ESC) * (t - t0) + 0.2];
    const q = { desde: dice('pavarotti') + 0.1, tam: 0.42, ancho: 0.14, periodo: 1.3 };
    notas(M, boca(-1), [-1.4, 0.95, 1.7], 6, 13, q);
    notas(M, boca(1), [1.4, 0.95, 1.7], 6, 31, q);
  }
  const N = 74; // peldaños por escalera
  const Lr = (N * HUELLA) / Math.cos(ESC); // largo de la rampa
  // un grupo inclinado con el origen al pie de la rampa: en él, −z sube por la escalera
  const I = new THREE.Group();
  I.position.set(0, 0, 1.2);
  I.rotation.x = ESC;
  R.add(I);
  const r = 3.7;
  const A = 1.1 * PI;
  const a0 = -(A - PI) / 2;
  const yc = 0.62;
  const ob: OpcEscultura = { luz: 0.62, propia: 0.1, brillo: '#3a3a30', pulido: 40 };
  // la bóveda inclinada empieza en el plano z = ZC, y de ahí a la cámara sigue la del rellano con la misma sección
  const ZC = 1.9;
  const alt = (u: number) => yc + r * Math.sin(a0 + u / r);
  const w0 = (u: number) => (alt(u) * Math.sin(ESC) - (ZC - 1.2)) / Math.cos(ESC);
  lamina(I, 'dovesc', [0, r * A], [0, Lr + 4], 64, 24, (u, w) => {
    const a = a0 + u / r;
    return [r * Math.cos(a), alt(u), -(w0(u) + (w * (Lr + 4 - w0(u))) / (Lr + 4))];
  }, ob);
  lamina(R, 'dovesc', [0, r * A], [0, 11], 64, 1, (u, w) => {
    const a = a0 + u / r;
    return [r * Math.cos(a), alt(u) * Math.cos(ESC) + w0(u) * Math.sin(ESC), ZC + 11 - w];
  }, ob);
  const ar = new THREE.Mesh(new THREE.CircleGeometry(r, 64), new THREE.MeshBasicMaterial({ map: ARRIBA(r, yc), color: '#d8d0bf', fog: false }));
  ar.position.set(0, yc, -(Lr + 3.9));
  I.add(ar);
  const fo = new THREE.Mesh(new THREE.CircleGeometry(6, 40), col('#cfc3a4'));
  fo.position.set(0, 1, ZC + 10.9);
  fo.rotation.y = PI;
  R.add(fo);
  // suelo entre las escaleras y la pared, y remate de arriba
  for (const s of [-1, 1]) caja(I, 0.95, 0.5, Lr, col('#a8713f'), s * 3.42, -0.25, -Lr / 2).castShadow = false;
  for (const s of [-1, 1]) caja(I, 0.1, 0.06, Lr, col('#c9973a'), s * 2.98, 0.25, -Lr / 2).castShadow = false;
  // faldón oscuro que tapa la rendija entre los peldaños y la balaustrada
  for (const x of CARRILES) for (const k of [-1, 1]) caja(I, 0.085, 0.04, Lr, col('#2a2630'), x + k * 0.578, -0.02, -Lr / 2).castShadow = false;
  caja(I, 7.4, 0.02, Lr + 3, col('#17141c'), 0, -0.52, -(Lr + 3) / 2).castShadow = false; // y el fondo de la máquina, que por los lados se colaba la luz
  // balaustradas de roble y bronce, con sus antorchas
  const nb = Math.ceil(Lr / 1.6);
  for (const x of [-2.7, -0.9, 0.9, 2.7]) {
    for (let i = 0; i < nb; i++) ponerEscultura(I, 'balaustra', x, 0.02, -(i + 1) * 1.6, 1, 0, { luz: 0.45, brillo: '#5a4426', pulido: 28 }).scale.x = 0.98;
    if (Math.abs(x) < 1) for (let i = 0; i < 9; i++) {
      const d = 2.4 + i * 4;
      const l = ponerEscultura(R, 'luzesc', x, d * Math.sin(ESC) + 0.82, 1.2 - d * Math.cos(ESC), 0.9, 0, { luz: 0.5, propia: 0.12, brillo: '#8a6a34', pulido: 30 });
      void l;
      const b = mesh(new THREE.SphereGeometry(0.17, 18, 12), glow('#fff0c4'), false);
      b.position.set(x, d * Math.sin(ESC) + 0.82 + 1.5, 1.2 - d * Math.cos(ESC));
      R.add(b);
      halo(R, x, d * Math.sin(ESC) + 0.82 + 1.55, 1.2 - d * Math.cos(ESC), '#ffdc96', 1.35, i < 4 ? 0.36 : 0.12); // pequeño: los de las otras escaleras se ven a través y salían lavados
    }
  }
  // remate de cada balaustrada: tambor de roble y latón con el pasamanos de goma dando la vuelta
  for (const x of [-2.7, -0.9, 0.9, 2.7]) {
    const G = new THREE.Group();
    G.position.set(x, 0.3, -0.012);
    I.add(G);
    const med = (r0: number, r1: number, w: number, m: THREE.Material) => { // media rueda hacia la cámara
      const f = new THREE.Shape();
      f.absarc(0, 0, r1, -PI / 2, PI / 2, false);
      if (r0 > 0) f.absarc(0, 0, r0, PI / 2, -PI / 2, true);
      const q = mesh(new THREE.ExtrudeGeometry(f, { depth: w, bevelEnabled: false, curveSegments: 24 }).translate(0, 0, -w / 2).rotateY(-PI / 2), m);
      G.add(q);
      return q;
    };
    med(0, 0.42, 0.6, col('#a8693a'));
    med(0, 0.3, 0.64, col('#c9973a'));
    med(0, 0.24, 0.655, col('#7a4a26'));
    med(0.42, 0.475, 0.69, col('#d8a63e'));
    med(0.474, 0.522, 0.4, col('#e0b04a'));
    for (const s of [-1, 1]) med(0.475, 0.55, 0.09, col('#26222c')).position.x = s * 0.265;
  }
  // peldaños: los esculpidos cerca, y cajas con el mismo color a lo lejos
  const K = 26;
  // (uno más por abajo, el −1: el que se está metiendo en el suelo. Sin él, bajo el último peldaño se veía el fondo claro)
  const cerca = esculturas(R, 'peldano', (K + 1) * 3, { luz: 0.45, brillo: '#5a5a60', pulido: 30 });
  const lejos = new THREE.InstancedMesh(new THREE.BoxGeometry(1.08, CONTRA + 0.03, HUELLA), col('#8d8a96'), (N - K) * 3);
  const filo = new THREE.InstancedMesh(new THREE.BoxGeometry(1.08, 0.04, 0.05), col('#f2c12e'), (N - K) * 3);
  for (const m of [lejos, filo]) {
    m.layers.set(NOINK); // tan finos y tan lejos, el contorno negro los volvía un enjambre marrón
    m.receiveShadow = true;
    m.frustumCulled = false;
    R.add(m);
  }
  const q = new THREE.Matrix4();
  M.anim.push((t) => {
    CARRILES.forEach((x, c) => {
      for (let i = -1; i < N; i++) {
        const [z, y] = peldanoEn(i, t);
        if (i < K) for (const m of cerca) m.setMatrixAt(c * (K + 1) + i + 1, q.makeTranslation(x, y, z));
        else {
          lejos.setMatrixAt(c * (N - K) + i - K, q.makeTranslation(x, y - CONTRA / 2, z));
          filo.setMatrixAt(c * (N - K) + i - K, q.makeTranslation(x, y, z + HUELLA / 2));
        }
      }
    });
    for (const m of [...cerca, lejos, filo]) m.instanceMatrix.needsUpdate = true;
  });
  // pie de la escalera: rellano de losas y peine amarillo
  lamina(R, 'suelohall', [-3.7, 3.7], [0, 11.4], 1, 1, (u, w) => [u, 0, 12.8 - w], { luz: 0.45, propia: 0.03, brillo: '#5a5a52', pulido: 60 });
  for (const x of CARRILES) caja(R, 1.1, 0.03, 0.5, col('#f2c12e'), x, 0, 1.62);
  caja(R, 7.4, 0.02, 2.4, col('#17141c'), 0, -0.5, 0.25).castShadow = false; // foso oscuro donde se meten los peldaños
  // carteles en la pared, siguiendo la pendiente
  for (let i = 0; i < 9; i++) for (const s of [-1, 1]) {
    const g = cartel((i * 2 + (s > 0 ? 1 : 0)) % 5, 0.82);
    const a = s > 0 ? 0.14 : PI - 0.14;
    const c = Math.cos(a);
    const n = Math.sin(a);
    g.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 0, s), new THREE.Vector3(-n * s, Math.abs(c), 0), new THREE.Vector3(-c, -n, 0)));
    g.position.set((r - 0.12) * c, yc + (r - 0.12) * n + 0.75, -2.2 - i * 3.6);
    I.add(g);
  }
}

// ------------------------------------------------------------------------------------------------ el salón de Viena
const FRESCO = () =>
  ctex('frescoViena', 1536, 1536, (g) => {
    const W = 1536;
    const C = W / 2;
    const q = g.createRadialGradient(C, C, 40, C, C, W * 0.5);
    q.addColorStop(0, '#fff6d6');
    q.addColorStop(0.3, '#cfe8f2');
    q.addColorStop(0.62, '#8cc6ea');
    q.addColorStop(1, '#4a8fd0');
    g.fillStyle = q;
    g.fillRect(0, 0, W, W);
    // rayos de luz que salen del centro
    const lz = g.createRadialGradient(C, C, 60, C, C, W * 0.44);
    lz.addColorStop(0, 'rgba(255,240,190,0.85)');
    lz.addColorStop(1, 'rgba(255,240,190,0)');
    g.fillStyle = lz;
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * 2 * PI + 0.1 * hh(i, 11);
      const b = 0.07 + 0.05 * hh(i, 12);
      g.beginPath();
      g.moveTo(C, C);
      g.arc(C, C, W * 0.44, a - b, a + b);
      g.closePath();
      g.fill();
    }
    // corros de nubes de bulto, con la copa hacia la luz del centro: primero las lejanas y encima las del borde
    const BULTOS = [[-1.05, 0.12, 0.4], [-0.55, -0.2, 0.52], [0.02, -0.4, 0.62], [0.58, -0.18, 0.5], [1.05, 0.12, 0.38], [0.42, 0.2, 0.5], [-0.42, 0.2, 0.5]] as const;
    const nube = (d: number, a: number, s: number, k: number) => {
      g.save();
      g.translate(C + Math.cos(a) * d, C + Math.sin(a) * d);
      g.rotate(a - PI / 2);
      const capa = (mas: number, sube: number, c: string) => {
        g.fillStyle = c;
        g.beginPath();
        BULTOS.forEach(([u, v, r], i) => {
          const rr = Math.max(1, r * (0.86 + 0.3 * hh(i, k)) * s + mas);
          g.moveTo(u * s + rr, v * s - sube * s);
          g.arc(u * s, v * s - sube * s, rr, 0, 2 * PI);
        });
        g.fill();
      };
      capa(5, 0, '#8d6f98');
      capa(0, 0, '#d9b2c8');
      capa(-0.1 * s, 0.08, '#ffdccf');
      capa(-0.24 * s, 0.17, '#fffaf0');
      g.restore();
    };
    for (const [n, d, s0, s1, k] of [[7, 0.255, 44, 18, 21], [11, 0.335, 72, 26, 22], [15, 0.425, 104, 34, 23]] as const)
      for (let i = 0; i < n; i++) nube(W * d * (1 + 0.05 * (hh(i, k + 9) - 0.5)), ((i + 0.5 * (hh(i, k) - 0.5)) / n) * 2 * PI + k, s0 + s1 * hh(i, k + 5), k * 40 + i);
    // sombra que echa el marco sobre el cielo
    g.strokeStyle = 'rgba(70,40,80,0.28)';
    g.lineWidth = 34;
    g.beginPath();
    g.arc(C, C, W * 0.428, 0, 2 * PI);
    g.stroke();
    // marco dorado redondo
    for (const [w, c] of [[70, '#8a5a1e'], [60, '#d99f35'], [40, '#f0c257'], [12, '#fff0b8']] as const) {
      g.strokeStyle = c;
      g.lineWidth = w;
      g.beginPath();
      g.arc(C, C, W * 0.455, 0, 2 * PI);
      g.stroke();
    }
    // el yeso de alrededor, con el hueco redondo. OJO: `arc(…, 0, 7, true)` NO da la vuelta entera (se quedaba en 41 grados
    // menos y el techo salía cortado en diagonal, 22-12-2026): vuelta exacta y «evenodd»
    g.fillStyle = '#f4ead6';
    g.beginPath();
    g.rect(0, 0, W, W);
    g.moveTo(C + W * 0.478, C);
    g.arc(C, C, W * 0.478, 0, 2 * PI);
    g.closePath();
    g.fill('evenodd');
    // hojas talladas a lo largo del marco
    for (let i = 0; i < 36; i++) {
      g.save();
      g.translate(C, C);
      g.rotate((i / 36) * 2 * PI);
      for (const [rx, ry, c] of [[36, 17, '#9a6a22'], [30, 12, '#fbe39a']] as const) {
        g.fillStyle = c;
        g.beginPath();
        g.ellipse(0, -W * 0.455, rx, ry, 0.5, 0, 7);
        g.fill();
      }
      g.restore();
    }
    // rocallas en las cuatro esquinas
    for (const [x, y, r] of [[0, 0, 0], [W, 0, 1], [W, W, 2], [0, W, 3]] as const) {
      g.save();
      g.translate(x, y);
      g.rotate((r * PI) / 2);
      g.lineCap = 'round';
      for (const [w, c] of [[26, '#a8762a'], [16, '#eec057']] as const) {
        g.strokeStyle = c;
        g.lineWidth = w;
        for (const k of [0, 1]) {
          g.save();
          if (k) g.transform(0, 1, 1, 0, 0, 0);
          g.beginPath();
          g.moveTo(44, 44);
          g.bezierCurveTo(190, 50, 230, 120, 170, 170);
          g.bezierCurveTo(130, 190, 110, 150, 140, 132);
          g.stroke();
          g.restore();
        }
      }
      g.restore();
    }
    for (const [w, c] of [[30, '#a8762a'], [22, '#e8b84a']] as const) {
      g.strokeStyle = c;
      g.lineWidth = w;
      g.strokeRect(13, 13, W - 26, W - 26);
    }
  });
export function viena(M: Mundo, v: number, noche: boolean) {
  void v;
  void noche;
  const R = M.root;
  const X = 8;
  const Z = -7;
  const H = 6;
  const op: OpcEscultura = { luz: 0.62, propia: 0.07, brillo: '#6a5a3a', pulido: 40 };
  lamina(R, 'parquet', [0, 16], [0, 16], 1, 1, (u, w) => [-X + u, 0, 9 - w], { luz: 0.45, propia: 0.03, brillo: '#6a5a4a', pulido: 70 });
  for (let i = 0; i < 5; i++) {
    lamina(R, 'muroviena', [0, 3.2], [0, H], 1, 1, (u, w) => [-X + 3.2 * i + u, w, Z], op);
    lamina(R, 'muroviena', [0, 3.2], [0, H], 1, 1, (u, w) => [-X, w, 9 - 3.2 * i - u], op);
    lamina(R, 'muroviena', [0, 3.2], [0, H], 1, 1, (u, w) => [X, w, Z + 3.2 * i + u], op);
  }
  const te = plano(R, 16, 16, lam('frescoM', () => ({ map: rep(FRESCO(), 2, 2), emissive: '#ffffff', emissiveMap: rep(FRESCO(), 2, 2), emissiveIntensity: 0.22 })), 0, H, 1, 0, PI / 2);
  te.receiveShadow = false;
  const oro = lam('oroViena', () => ({ color: '#e2ac42' }));
  caja(R, 16, 0.22, 0.3, oro, 0, H - 0.22, Z + 0.15).castShadow = false;
  for (const s of [-1, 1]) caja(R, 0.3, 0.22, 16, oro, s * (X - 0.15), H - 0.22, 1).castShadow = false;
  const co: OpcEscultura = { luz: 0.5, brillo: '#6a5a4a', pulido: 40, propia: 0.04 };
  for (const x of [-4.8, 4.8]) for (const z of [-5.9, -1.6]) ponerEscultura(R, 'columnav', x, 0, z, 1.18, 0, co);
  for (const x of [-1.6, 1.6]) ponerEscultura(R, 'columnav', x, 0, -6.35, 1.18, 0, co);
  for (const [x, s] of [[-4.55, 1], [4.55, -1]] as const) {
    const c = ponerEscultura(R, 'cortinav', x, 0.7, Z + 0.55, 1.1, 0, { luz: 0.45, brillo: '#5a2a2a', pulido: 20 });
    c.scale.x *= s;
  }
  for (const [x, z, k] of [[0, -2.6, 1.35], [-3.6, 2.6, 1.2], [3.6, 2.6, 1.2]] as const) {
    barra(R, [x, H, z], [x, H - 0.6, z], 0.025, oro);
    ponerEscultura(R, 'arana', x, H - 0.55, z, k, 0.2, { luz: 0.6, propia: 0.2, brillo: '#c0a060', pulido: 60, sombra: false });
    halo(R, x, H - 0.55 - 0.75 * k, z, '#ffdf9a', 2.7 * k, 0.5); // ceñido a las velas: con 7 m caía encima de quien estuviera detrás
  }
  for (const [x, z, y] of [[-6.6, -4.2, 0.9], [-6.7, -0.4, 1.3], [6.6, -4.2, -0.9], [6.7, -0.4, -1.3], [-3.1, -5.9, 0.15], [3.1, -5.9, -0.15]] as const) ponerEscultura(R, 'sillav', x, 0, z, 1.05, y, { luz: 0.5, brillo: '#8a6a34', pulido: 30 });
  rayo(R, 3.0, 3.2, -1.0, 3, 7, '#ffe2a0', 0.14, -0.5, 0.5);
}

// ------------------------------------------------------------------------------------------------ la fiesta
export function fiesta(M: Mundo, v: number, noche: boolean) {
  void v;
  void noche;
  const R = M.root;
  const X = 4.8;
  const Z = -3.0;
  const H = 3.0;
  const op: OpcEscultura = { luz: 0.6, propia: 0.05 };
  lamina(R, 'tarima', [0, 9.6], [0, 9.6], 1, 1, (u, w) => [-X + u, 0, 6.6 - w], { luz: 0.42, propia: 0.03 });
  ['murofiesta', 'ventanafiesta', 'murofiesta', 'murofiesta'].forEach((n, i) => lamina(R, n, [0, 2.4], [0, H], 1, 1, (u, w) => [-X + 2.4 * i + u, w, Z], op));
  for (let i = 0; i < 4; i++) {
    lamina(R, i === 2 ? 'ventanafiesta' : 'murofiesta', [0, 2.4], [0, H], 1, 1, (u, w) => [-X, w, 6.6 - 2.4 * i - u], op);
    lamina(R, 'murofiesta', [0, 2.4], [0, H], 1, 1, (u, w) => [X, w, Z + 2.4 * i + u], op);
  }
  plano(R, 9.6, 9.6, col('#efe2d0'), 0, H, 1.8, 0, PI / 2).receiveShadow = false;
  lamina(R, 'alfombraf', [-1.52, 1.52], [-1.52, 1.52], 1, 1, (u, w) => [u * 1.35, 0.012, 0.1 - w * 1.35], { luz: 0.42 });
  const mo: OpcEscultura = { luz: 0.45, brillo: '#3a3030', pulido: 24 };
  ponerEscultura(R, 'sofa', -2.9, 0, -2.35, 1.05, 0.16, mo);
  ponerEscultura(R, 'mesafiesta', 0.55, 0, -2.4, 1.05, -0.05, mo);
  ponerEscultura(R, 'puertacasa', 3.3, 0, Z + 0.04, 1.02, 0, mo);
  // el radiocasete de papá, en su taburete, a todo volumen
  const [bx, bz] = [-0.92, 0.75];
  cil(R, 0.3, 0.3, 0.06, col('#c25a3a'), bx, 0.42, bz, 28);
  cil(R, 0.31, 0.31, 0.02, col('#e8b84a'), bx, 0.385, bz, 28);
  for (let i = 0; i < 3; i++) barra(R, [bx + 0.2 * Math.cos(i * 2.1), 0.42, bz + 0.2 * Math.sin(i * 2.1)], [bx + 0.28 * Math.cos(i * 2.1), 0, bz + 0.28 * Math.sin(i * 2.1)], 0.022, col('#8a5632'), true);
  const bb = ponerEscultura(R, 'boombox', bx, 0.45, bz, 0.92, 0.22, { luz: 0.5, propia: 0.05, brillo: '#7a7a80', pulido: 44 });
  M.anim.push((t) => {
    const k = Math.abs(Math.sin(t * PI * 4.4));
    bb.scale.set(1 + 0.03 * k, 1 - 0.035 * k, 1);
  });
  notas(M, [bx + 0.16, 0.85, bz + 0.1], [0.34, 1.95, 0.2], 6, 21, { tam: 0.28, ancho: 0.2 });
  // globos sueltos pegados al techo, con su nudo y su cinta
  const gs = ['#ff5a5a', '#ffd23a', '#39b8f0', '#7ee06a', '#ff8ad0', '#a06af0', '#ff9a3a'];
  for (let i = 0; i < 34; i++) {
    const gx = -4.2 + ((i * 1.93) % 8.4) + (hh(i, 41) - 0.5) * 0.5;
    const gz = -2.4 + ((i * 1.27) % 5.2) + (hh(i, 42) - 0.5) * 0.4;
    const cinta = gz > 0.6 ? 0.022 : 0.062; // los de delante, con la cinta corta: larga cruzaba el cuadro
    if (Math.hypot(gx - 0.1, gz + 0.2) < 0.75) continue; // la bola de espejos
    const G = new THREE.Group();
    const m = lam('globoTecho' + (i % 7), () => ({ color: gs[i % 7], emissive: gs[i % 7], emissiveIntensity: 0.12 }));
    const b = mesh(new THREE.SphereGeometry(0.21, 22, 16), m, false);
    b.scale.y = 1.16;
    G.add(b);
    const nu = mesh(new THREE.ConeGeometry(0.035, 0.05, 10), m, false);
    nu.position.y = -0.262;
    G.add(nu);
    const br = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), glow('#ffffff'));
    br.position.set(-0.08, 0.1, 0.165);
    br.scale.set(1, 1.5, 0.3);
    br.layers.set(NOINK);
    G.add(br);
    const pts: THREE.Vector3[] = [];
    for (let k = 0; k <= 10; k++) pts.push(new THREE.Vector3(0.05 * Math.sin(k * 1.3 + i) * Math.min(1, k / 3), -0.28 - k * cinta, 0.04 * Math.cos(k * 1.1 + i) * Math.min(1, k / 3)));
    G.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.007, 5), col('#f4efe4'), false));
    G.position.set(gx, H - 0.25, gz);
    R.add(G);
    M.anim.push((t) => {
      G.rotation.z = 0.07 * Math.sin(t * 1.6 + i * 1.7);
      G.rotation.x = 0.06 * Math.sin(t * 1.3 + i * 2.3);
    });
  }
  ponerEscultura(R, 'lampapie', -4.35, 0, -1.2, 1.05, 0, { ...mo, propia: 0.18 });
  halo(R, -4.35, 1.55, -1.2, '#ffd890', 2.4, 0.6);
  for (const [x, z, k] of [[-1.35, -2.55, 0.95], [2.15, -2.55, 0.95], [4.3, -1.0, 1.0], [-4.3, 1.8, 1.0]] as const) ponerEscultura(R, 'globos', x, 0.02, z, k, x, { luz: 0.55, brillo: '#8a8a8a', pulido: 60 });
  for (let i = 0; i < 4; i++) ponerEscultura(R, 'banderines', -X + 2.4 * i, 2.86, Z + 0.24, 1, 0, { luz: 0.55, sombra: false });
  for (let i = 0; i < 4; i++) {
    ponerEscultura(R, 'banderines', -X + 0.24, 2.86, 6.6 - 2.4 * i, 1, PI / 2, { luz: 0.55, sombra: false });
    ponerEscultura(R, 'banderines', X - 0.24, 2.86, Z + 2.4 * i, 1, -PI / 2, { luz: 0.55, sombra: false });
  }
  // guirnalda de bombillas de colores, cruzando el techo
  const cs = ['#ff5a5a', '#ffd23a', '#5ad0ff', '#7ee06a', '#ff8ad0'];
  for (const [a, b] of [[[-X, 2.9, -2.4], [X, 2.9, -0.6]], [[-X, 2.9, 0.8], [X, 2.9, -1.6]]] as [P3, P3][]) {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 24; i++) {
      const u = i / 24;
      pts.push(new THREE.Vector3(a[0] + (b[0] - a[0]) * u, a[1] - 0.42 * Math.sin(PI * ((u * 3) % 1)) ** 0.8, a[2] + (b[2] - a[2]) * u));
    }
    for (let c = 0; c < 3; c++) R.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.slice(c * 8, c * 8 + 9)), 30, 0.011, 6), col('#2a2630'), false));
    pts.forEach((p, i) => {
      if (i % 2 === 0 || i === 24) return;
      const m = mesh(new THREE.SphereGeometry(0.05, 12, 10), glow(cs[i % 5]), false);
      m.position.set(p.x, p.y - 0.06, p.z);
      R.add(m);
      halo(R, p.x, p.y - 0.06, p.z, cs[i % 5], 0.75, 0.55);
    });
  }
  // serpentinas de papel rizado: salen de la bola de espejos y llegan a las paredes, pegadas al techo
  const SER = 16;
  for (let i = 0; i < SER; i++) {
    const a = ((i + 0.5) / SER) * 2 * PI;
    const c = Math.cos(a);
    const s = Math.sin(a);
    const L = Math.min(c > 0 ? (X - 0.1 - 0.1) / c : c < 0 ? -(X - 0.1 + 0.1) / c : 99, s > 0 ? 6.4 / s : s < 0 ? (Z + 0.3) / s : 99);
    const n = Math.ceil(L * 14);
    const po = new Float32Array((n + 1) * 6);
    const ix: number[] = [];
    for (let k = 0; k <= n; k++) {
      const d = 0.12 + ((L - 0.12) * k) / n;
      const g = d * 3.4 + i; // vueltas del papel
      const w = 0.085;
      const y = H - 0.1 - 0.1 * Math.sin((PI * k) / n);
      const [cx, sx] = [Math.cos(g) * w, Math.sin(g) * w * 0.8];
      po.set([0.1 + c * d - s * cx, y + sx, -0.2 + s * d + c * cx, 0.1 + c * d + s * cx, y - sx, -0.2 + s * d - c * cx], k * 6);
      if (k < n) ix.push(2 * k, 2 * k + 1, 2 * k + 2, 2 * k + 1, 2 * k + 3, 2 * k + 2);
    }
    const ge = new THREE.BufferGeometry();
    ge.setAttribute('position', new THREE.BufferAttribute(po, 3));
    ge.setIndex(ix);
    ge.computeVertexNormals();
    const co = cs[i % 5];
    R.add(mesh(ge, lam('serpentina' + (i % 5), () => ({ color: co, emissive: co, emissiveIntensity: 0.16, side: THREE.DoubleSide })), false));
  }
  // bola de espejos que gira y reparte manchas de luz por las paredes
  const bo = ponerEscultura(R, 'bolaespejos', 0.1, 2.35, -0.2, 0.95, 0, { luz: 0.6, propia: 0.12, brillo: '#ffffff', pulido: 90, sombra: false });
  halo(R, 0.1, 2.3, -0.2, '#ffffff', 1.25, 0.45);
  const man: { m: THREE.Sprite; a: number; y: number }[] = [];
  for (let i = 0; i < 46; i++) man.push({ m: halo(R, 0, 0, 0, cs[i % 5], 0.34 + hh(i, 3) * 0.2, 0.62), a: (i / 46) * 2 * PI + hh(i, 1) * 0.1, y: 0.5 + hh(i, 2) * 2.2 });
  // y por el techo: manchas alargadas que se alejan de la bola, tumbadas sobre él
  const mt = (man[0].m.material as THREE.SpriteMaterial).map;
  const tec = Array.from({ length: 30 }, (_, i) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: mt, color: cs[(i * 2) % 5], transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false }));
    const r = 0.7 + 4.0 * Math.sqrt(hh(i, 5));
    m.scale.set(0.34 + r * 0.13, 0.3 + r * 0.05, 1);
    m.rotation.order = 'YXZ';
    m.layers.set(NOINK);
    R.add(m);
    return { m, r, a: i * 2.4 };
  });
  M.anim.push((t) => {
    bo.rotation.y = t * 1.1;
    for (const q of tec) {
      const a = q.a + t * 0.45;
      const x = 0.1 + q.r * Math.cos(a);
      const z = -0.2 + q.r * Math.sin(a);
      q.m.visible = Math.abs(x) < X - 0.3 && z > Z + 0.3 && z < 6.2;
      q.m.position.set(x, H - 0.012, z);
      q.m.rotation.set(PI / 2, -a, 0);
    }
    for (const q of man) {
      const a = q.a + t * 0.45;
      const c = Math.cos(a);
      const s = Math.sin(a);
      // punto de la pared al que apunta el rayo (sala rectangular)
      const k = Math.min(c > 0 ? (X - 0.12) / c : c < 0 ? -(X - 0.12) / c : 99, s > 0 ? 6.4 / s : s < 0 ? (Z + 0.14) / s : 99);
      q.m.position.set(c * k, q.y, s * k);
    }
  });
}
/** la imagen de suelo por si otro lugar la necesita */
export const sueloLondres = () => imagenDe('suelohall');
