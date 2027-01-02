// Lo dibujado de la selva (vídeo del árbol de Navidad, 24-12-2026): los carteles con las fotos de niño y los bichos (guacamayas,
// ranita, perezoso), los ojos dentro de las matas y el ala del sombrero cuando la cámara es el rebelde. Todo con la misma Pen
// que los personajes, en tarjetas que miran a la cámara.
import * as THREE from 'three';
import { crearPersonaje, type Rasgos } from '../reparto';
import { NOINK } from '../skill/ink';
import { ctex } from '../skill/paint';
import { corazon, hoja } from '../skill/selva';
import { INK, Pen, bodyFront, conAlfa, curve, ellPts, mix, pincel, rrect, shade, suave, type FrontOpts, type P2 } from '../skill/toon';
import type { Mundo } from './base';

const PI = Math.PI;
const FPS = 30;
const sg = (f: number) => f / FPS;
const uno = (x: number) => Math.max(0, Math.min(1, x));
const suaviza = (x: number) => { const t = uno(x); return t * t * (3 - 2 * t); };
const PIEL = '#f8f3ee';

/** tarjeta pintada: sin tinta del mundo (trae su propio contorno) */
const tarjeta = (R: THREE.Object3D, map: THREE.Texture, w: number, h: number, tinte = '#ffffff', corte = 0.4) => {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map, color: tinte, alphaTest: corte, alphaToCoverage: true, side: THREE.DoubleSide }));
  m.layers.set(NOINK);
  R.add(m);
  return m;
};
/** gira la tarjeta (solo sobre el eje vertical) hacia la cámara */
const V3 = new THREE.Vector3();
const deCara = (m: THREE.Object3D, cam: THREE.Camera) => {
  m.getWorldPosition(V3);
  m.rotation.y = Math.atan2(cam.position.x - V3.x, cam.position.z - V3.z);
};

// ------------------------------------------------------------------------------------------------ los carteles
const nino = (r: Partial<Rasgos>) => crearPersonaje('n', 'n', 'persona', { piel: PIEL, edad: 'nino', pelo: 'ninguno', zapatos: '#2a2622', ...r }).outfit;
type Foto = { o: ReturnType<typeof nino>; op: FrontOpts; k: number; y: number; fondo: (g: CanvasRenderingContext2D, W: number, H: number) => void; antes?: (p: Pen) => void; despues?: (p: Pen) => void };
const cielo = (a: string, b: string, suelo: string, y: number) => (g: CanvasRenderingContext2D, W: number, H: number) => {
  const q = g.createLinearGradient(0, 0, 0, H * y);
  q.addColorStop(0, a);
  q.addColorStop(1, b);
  g.fillStyle = q;
  g.fillRect(0, 0, W, H);
  g.fillStyle = suelo;
  g.fillRect(0, H * y, W, H);
};
const FOTOS: (() => Foto)[] = [
  // 0: el rebelde de niño, con su mechón, sus orejas y su lunar, en el flotador de patito
  () => ({
    o: nino({ chaqueta: '#fdfaf2', pantalon: '#2f6ac0', lunar: true, selva: { mechon: '#b5562a', orejas: true, disfraz: 'pato', mella: true } }),
    op: { expr: 'grin', arms: { l: [122, 156, 'encima'], r: [122, 156, 'encima'] }, seed: 3, headTilt: -5 },
    k: 1.34,
    y: 268,
    fondo: (g, W, H) => {
      cielo('#5cc2f2', '#c8f0fa', '#2aa6d8', 0.6)(g, W, H);
      g.fillStyle = '#ffe26a';
      g.beginPath();
      g.arc(W * 0.86, H * 0.15, H * 0.11, 0, 7);
      g.fill();
      for (let i = 0; i < 12; i++) {
        g.strokeStyle = 'rgba(255,255,255,0.75)';
        g.lineWidth = H * 0.008;
        g.beginPath();
        const x = ((i * 0.37) % 1) * W, y = H * (0.66 + 0.03 * i);
        g.moveTo(x - W * 0.07, y);
        g.quadraticCurveTo(x, y + H * 0.014, x + W * 0.07, y);
        g.stroke();
      }
    },
  }),
  // 1: con el plato de espaguetis de sombrero
  () => ({
    o: nino({ chaqueta: '#ff9ab0', pantalon: '#4a5a8a', selva: { disfraz: 'espagueti' } }),
    op: { expr: 'laugh', arms: { l: [112, 160, 'encima'], r: [112, 160, 'encima'] }, seed: 11 },
    k: 1.36,
    y: 262,
    fondo: (g, W, H) => {
      cielo('#ffd76a', '#ffe9a8', '#d98a4a', 0.82)(g, W, H);
      g.fillStyle = 'rgba(255,255,255,0.5)';
      for (let j = 0; j < 8; j++) for (let i = 0; i < 9; i++) { g.beginPath(); g.arc(((i + (j % 2) * 0.5) * W) / 8, (j * H) / 9, H * 0.016, 0, 7); g.fill(); }
    },
  }),
  // 2: de abeja en la función del cole
  () => ({
    o: nino({ chaqueta: '#ffd23a', pantalon: '#2a2230', selva: { disfraz: 'abeja' } }),
    op: { expr: 'smile_closed', arms: { l: [70, 118], r: [70, 118] }, seed: 14, headTilt: 5 },
    k: 1.4,
    y: 290,
    fondo: (g, W, H) => {
      cielo('#a8e07a', '#e2f7b8', '#5cb04a', 0.72)(g, W, H);
      for (let i = 0; i < 16; i++) {
        const x = ((i * 0.618) % 1) * W, y = H * (0.75 + 0.22 * ((i * 0.37) % 1));
        for (let k = 0; k < 5; k++) { g.fillStyle = ['#ff7ab0', '#ffffff', '#ffb02e'][i % 3]; g.beginPath(); g.arc(x + Math.cos(k * 1.257) * H * 0.019, y + Math.sin(k * 1.257) * H * 0.019, H * 0.015, 0, 7); g.fill(); }
        g.fillStyle = '#ffe26a'; g.beginPath(); g.arc(x, y, H * 0.012, 0, 7); g.fill();
      }
    },
    antes: (p) => { for (const s of [-1, 1]) { const f = suave([[300 + s * 40, 640], [300 + s * 130, 560], [300 + s * 235, 545], [300 + s * 250, 625], [300 + s * 170, 690], [300 + s * 60, 690]], true, 8); p.poly(f, '#e6f8ff', 9); p.stroke([[300 + s * 60, 660], [300 + s * 200, 600]], 4, '#9ad0e8'); } },
  }),
  // 3: vaquero con caballito de palo y bigote de rotulador
  () => ({
    o: nino({ chaqueta: '#f2e2c0', pantalon: '#4a6ab0', sombrero: 'vaquero', colorSombrero: '#a8642e', bufanda: '#d6293a', selva: { disfraz: 'vaquero' } }),
    op: { expr: 'proud', arms: { l: [50, -58, true], r: [52, 118] }, seed: 21, facing: 0 },
    k: 1.3,
    y: 232,
    fondo: (g, W, H) => {
      cielo('#ff9a5a', '#ffe0a0', '#d98a4a', 0.74)(g, W, H);
      g.fillStyle = '#4a9a5a';
      for (const [x, k] of [[0.12, 1], [0.9, 0.8]]) { g.beginPath(); g.roundRect(W * x - 16 * k, H * (0.8 - 0.34 * k), 32 * k, H * 0.36 * k, 16); g.roundRect(W * x - 60 * k, H * (0.8 - 0.24 * k), 24 * k, H * 0.12 * k, 12); g.roundRect(W * x - 60 * k, H * (0.8 - 0.14 * k), 60 * k, 24 * k, 12); g.fill(); }
    },
    despues: (p) => {
      p.band([[430, 1000], [452, 640]], '#c98a4a', 15, 4);
      const f = suave([[436, 660], [424, 590], [440, 535], [480, 520], [545, 556], [560, 590], [530, 604], [486, 596], [478, 660]], true, 7);
      p.poly(f, '#c07a42', 9);
      p.poly(suave([[430, 640], [408, 590], [418, 534], [446, 506], [462, 516], [440, 560], [442, 630]], true, 6), '#3a2418', 7);
      p.dot(500, 556, 7); p.dot(544, 584, 4);
      p.poly([[462, 524], [470, 488], [488, 522]], '#c07a42', 7);
      p.dot(452, 700, 15);
    },
  }),
  // 4: niña con dos coletas enormes, mellada y llena de barro
  () => ({
    o: nino({ chaqueta: '#ff6a9a', pantalon: '#f8f3ee', vestido: true, pelo: 'corto', colorPelo: '#5a3018', selva: { disfraz: 'barro', mella: true, flores: ['#ffffff', '#ffe08a', '#ffc0d8'] } }),
    op: { expr: 'grin', arms: { l: [30, -52, true], r: [104, 150, 'encima'] }, seed: 26, headTilt: 6 },
    k: 1.34,
    y: 286,
    fondo: (g, W, H) => cielo('#7ad0f0', '#d8f4e8', '#8a6a44', 0.78)(g, W, H),
    antes: (p) => {
      for (const s of [-1, 1]) {
        const f = suave([[300 + s * 92, 440], [300 + s * 150, 378], [300 + s * 226, 392], [300 + s * 262, 470], [300 + s * 232, 566], [300 + s * 176, 590], [300 + s * 150, 520], [300 + s * 100, 474]], true, 8);
        p.poly(f, '#5a3018', 10);
        for (const k of [0, 1, 2]) p.stroke(curve([300 + s * (130 + k * 14), 420 + k * 16], [300 + s * (196 + k * 8), 430 + k * 20], [300 + s * (196 - k * 2), 540]), 3.4, '#9a6238');
      }
    },
    despues: (p) => { for (const s of [-1, 1]) { const x = 300 + s * 112, y = 432; for (const q of [-1, 1]) p.poly(suave([[x, y], [x + q * 34, y - 24], [x + q * 38, y + 22]], true, 5), '#ffd84a', 6); p.dot(x, y, 10, '#ffb02e'); } },
  }),
  // 5: la cara en la tarta
  () => ({
    o: nino({ chaqueta: '#5ac8d8', pantalon: '#4a5a8a', sombrero: 'fiesta', colorSombrero: '#ff5a9a', selva: { disfraz: 'tarta' } }),
    op: { expr: 'smile', arms: { l: [100, 158, 'encima'], r: [100, 158, 'encima'] }, seed: 33, headTilt: -4 },
    k: 1.28,
    y: 220,
    fondo: (g, W, H) => {
      cielo('#c8a0f4', '#f0dcff', '#e2b0f0', 0.9)(g, W, H);
      for (let i = 0; i < 60; i++) { g.fillStyle = ['#ff5a9a', '#ffd84a', '#5ad8e8', '#7ae07a', '#ffffff'][i % 5]; g.save(); g.translate(((i * 0.618) % 1) * W, ((i * 0.379) % 1) * H); g.rotate(i); g.fillRect(-9, -5, 18, 10); g.restore(); }
      for (const [x, y, c] of [[0.12, 0.2, '#ff7a5a'], [0.9, 0.24, '#4aa2ff'], [0.82, 0.12, '#ffd23a']] as [number, number, string][]) { g.fillStyle = c; g.beginPath(); g.ellipse(W * x, H * y, H * 0.075, H * 0.09, 0, 0, 7); g.fill(); g.strokeStyle = INK; g.lineWidth = 5; g.stroke(); g.lineWidth = 3; g.beginPath(); g.moveTo(W * x, H * (y + 0.09)); g.lineTo(W * x + 8, H * (y + 0.42)); g.stroke(); }
    },
  }),
];
/** la foto n de niño dentro del recuadro (x, y, w, h), con su borde y su brillo */
const pintaFoto = (g: CanvasRenderingContext2D, n: number, x: number, y: number, w: number, h: number) => {
  g.fillStyle = INK;
  g.fillRect(x - 10, y - 10, w + 20, h + 20);
  g.save();
  g.beginPath();
  g.rect(x, y, w, h);
  g.clip();
  g.translate(x, y);
  const F = FOTOS[n]();
  F.fondo(g, w, h);
  g.translate(w / 2 - 300 * F.k, -F.y * F.k);
  g.scale(F.k, F.k);
  const p = new Pen(g);
  F.antes?.(p);
  bodyFront(p, F.o, { mode: 'stand', light: -2.2, look: 0, ...F.op });
  p.rot = null;
  F.despues?.(p);
  g.restore();
  g.fillStyle = 'rgba(255,255,255,0.14)';
  g.beginPath();
  g.moveTo(x, y + 250); g.lineTo(x + 330, y); g.lineTo(x + 500, y); g.lineTo(x, y + 390);
  g.fill();
};
/** foto suelta de las que cuelgan de las lianas: la misma foto en papel blanco, con un corazón debajo */
export const polaroid = (n: number): THREE.Texture =>
  ctex('polaroid_' + n, 512, 512, (g) => {
    g.scale(512 / 1008, 512 / 1008);
    g.fillStyle = '#fffaf0';
    g.fillRect(0, 0, 1008, 1008);
    pintaFoto(g, n, 58, 58, 892, 736);
    const q = new Pen(g);
    for (const [x, t, c] of [[504, 40, '#e2263a'], [420, 26, '#ff7aa8'], [588, 26, '#ff7aa8']] as [number, number, string][]) corazon(q, x, 900, t, c, 7);
  });
/** cartel: foto de niño arriba y, debajo, lo que le escribe su madre (rotulador) */
export const afiche = (n: number): THREE.Texture => {
  const W = n ? 504 : 1008, H = n ? 660 : 1320, e = W / 1008;
  return ctex('afiche_' + n, W, H, (g, r) => {
    g.scale(e, e);
    g.fillStyle = '#fdf6e4';
    g.fillRect(0, 0, 1008, 1320);
    for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(150,110,60,${0.03 + 0.05 * r()})`; g.beginPath(); g.ellipse(1008 * r(), 1320 * r(), 20 + 90 * r(), 14 + 50 * r(), r() * 3, 0, 7); g.fill(); }
    // la foto, con su borde
    pintaFoto(g, n, 58, 58, 892, 736);
    // el texto
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    const linea = (t: string, yy: number, px: number, c: string) => {
      g.font = `${px}px Rotulador, sans-serif`;
      const k = Math.min(1, 900 / g.measureText(t).width);
      g.save();
      g.translate(504, yy);
      g.scale(k, 1);
      g.rotate((yy % 7 - 3) * 0.004);
      g.fillStyle = c;
      g.fillText(t, 0, 0);
      g.restore();
    };
    linea('Before you were a rebel,', 890, 86, '#2c2430');
    linea('you were MY CHILD.', 1022, 122, '#c81e3a');
    linea('Come home.', 1152, 92, '#2c2430');
    const q = new Pen(g);
    corazon(q, 830, 1244, 44, '#e2263a', 8);
    g.font = '78px Rotulador, sans-serif';
    g.fillStyle = '#2c2430';
    g.fillText('— Mom', 620, 1246);
    // cinta en las esquinas
    for (const [cx, cy, a] of [[30, 34, -0.7], [978, 34, 0.7], [30, 1286, 0.7], [978, 1286, -0.7]]) { g.save(); g.translate(cx, cy); g.rotate(a); g.fillStyle = 'rgba(244,214,130,0.92)'; g.fillRect(-100, -30, 200, 60); g.strokeStyle = 'rgba(120,80,30,0.5)'; g.lineWidth = 3; g.strokeRect(-100, -30, 200, 60); g.restore(); }
  });
};

// ------------------------------------------------------------------------------------------------ guacamayas
const guacamaya = (n: number, w: number) => ctex('guacamaya_' + n, 512, 420, (g) => {
  const p = new Pen(g);
  const ala = (dx: number, dy: number, k: number) => {
    const T: P2 = [196 + dx - 26 * Math.abs(w), 205 + dy - 172 * w], S: P2 = [300 + dx, 176 + dy], B: P2 = [196 + dx, 214 + dy];
    const en = (u: number, v: number): P2 => [S[0] + (T[0] - S[0]) * u + (B[0] - S[0]) * v, S[1] + (T[1] - S[1]) * u + (B[1] - S[1]) * v];
    const f = suave([en(0, -0.1), en(0.5, -0.22), en(0.92, -0.08), en(1.04, 0.1), en(0.86, 0.26), en(0.78, 0.44), en(0.6, 0.52), en(0.5, 0.72), en(0.28, 0.78), en(0.1, 0.96), en(-0.04, 0.5)], true, 6);
    p.poly(f, mix('#e2263a', '#3a1020', k), 0);
    p.clip(f, () => {
      p.poly([en(0.3, -0.4), en(0.42, 1.2), en(1.4, 1.2), en(1.4, -0.4)], mix('#ffc92e', '#3a1020', k), 0);
      p.poly([en(0.52, -0.4), en(0.62, 1.2), en(1.4, 1.2), en(1.4, -0.4)], mix('#2a6ae0', '#101030', k), 0);
      for (const u of [0.62, 0.76, 0.9]) p.stroke([en(u, 0.0), en(u * 0.94, 0.7)], 4, mix('#1a3a90', '#101030', k));
    });
    p.poly(f, null, 8);
  };
  ala(26, -6, 0.42);
  // cola larga
  const c = suave([[186, 196], [110, 214], [30, 250], [6, 274], [60, 262], [30, 290], [96, 266], [170, 240], [214, 222]], true, 6);
  p.poly(c, '#e2263a', 0);
  p.clip(c, () => { p.stroke([[190, 226], [20, 286]], 14, '#2a6ae0'); p.stroke([[180, 210], [20, 262]], 7, '#ffc92e'); });
  p.poly(c, null, 8);
  p.shadedFill(ellPts(256, 204, 84, 44, -8), '#ee2f3e', '#9a1a34', -2.2, 40);
  p.ell(256, 204, 84, 44, null, 8, 0, 360, -8);
  // cabeza y pico
  p.poly(suave([[372, 128], [404, 132], [424, 152], [424, 184], [410, 202], [408, 182], [390, 172], [374, 170]], true, 6), '#f4ead0', 8);
  p.poly(suave([[372, 168], [390, 174], [398, 188], [384, 196], [368, 186]], true, 5), '#33263a', 7);
  p.shadedFill(ellPts(346, 154, 44, 42), '#ee2f3e', '#9a1a34', -2.2, 34);
  p.ell(346, 154, 44, 42, null, 8);
  p.ell(364, 158, 20, 22, '#fdf6ee', 3);
  p.dot(362, 152, 6); p.dot(360, 150, 2, '#ffffff');
  for (const y of [164, 171]) p.stroke([[354, y], [374, y + 1]], 2, '#d84a5a');
  ala(0, 0, 0);
});
/** guacamayas que cruzan volando: [x del centro, y, z, sentido] entre dos momentos; con `desde`, no se ven hasta ese segundo */
export const guacamayas = (M: Mundo, L: [number, number, number, number][], t0: number, t1: number, k = 1.5, largo = 7, desde = t0) => {
  const N = 6, T = Array.from({ length: N }, (_, i) => guacamaya(i, Math.cos((i / N) * PI * 2) * (Math.cos((i / N) * PI * 2) > 0 ? 1 : 0.72)));
  L.forEach(([x, y, z, s], i) => {
    const m = tarjeta(M.root, T[0], k * 1.22, k);
    M.anim.push((t, cam) => {
      m.visible = t >= desde && t < t1;
      if (!m.visible) return;
      const u = (t - t0) / (t1 - t0), v = u * 2 - 1;
      m.position.set(x + s * v * largo, y + 0.5 * Math.sin(u * 5 + i * 2) + 0.5 * v * v, z + 0.6 * Math.sin(u * 4 + i));
      deCara(m, cam);
      m.scale.x = s;
      m.rotation.z = s * 0.12 * Math.cos(u * 5 + i * 2);
      (m.material as THREE.MeshBasicMaterial).map = T[Math.floor(((t * 3.1 + i * 0.37) % 1) * N)];
    });
  });
};

// ------------------------------------------------------------------------------------------------ ojos en la mata
const ojos = (n: number, cierra: number) => ctex(`ojos_${n}_${cierra}`, 420, 260, (g) => {
  const p = new Pen(g);
  const hueco = suave([[40, 140], [90, 62], [170, 44], [250, 40], [330, 66], [382, 136], [336, 204], [236, 222], [140, 218], [76, 198]], true, 8);
  p.poly(hueco, '#0f2018', 0);
  const x = 210 + (n % 2 ? 8 : -8);
  for (const s of [-1, 1]) {
    const f = ellPts(x + s * 52, 130, 38, 40);
    p.poly(f, '#fffdf6', 0);
    p.clip(f, () => {
      p.dot(x + s * 52 + (n % 3 - 1) * 12, 134, 15);
      p.dot(x + s * 52 + (n % 3 - 1) * 12 - 5, 128, 4.4, '#ffffff');
      if (cierra > 0) { p.poly(rrect(x + s * 52 - 44, 80, x + s * 52 + 44, 88 + 84 * cierra, 2), '#7c8a3e', 0); p.stroke([[x + s * 52 - 44, 88 + 84 * cierra], [x + s * 52 + 44, 88 + 84 * cierra]], 6); }
    });
    p.poly(f, null, 6);
  }
  // hojas de la mata que tapan el borde del hueco
  const C = ['#4f9a34', '#3d8230', '#6cb83e', '#5aa63a'];
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * PI * 2, q: P2 = [210 + Math.cos(a) * 176, 132 + Math.sin(a) * 98];
    hoja(p, q[0], q[1], 74, 34, (a * 180) / PI + 270 + (i % 2 ? 24 : -20), C[i % 4], 5);
  }
});
/** ojos que se abren y parpadean dentro de las matas, hasta que se levantan los que hay dentro */
export const ojosEnMata = (M: Mundo, R: THREE.Object3D, MATAS: [number, number, number][]) => {
  MATAS.forEach(([x, z, k], i) => {
    const T = [0, 0.5, 1].map((c) => ojos(i, c));
    const m = tarjeta(R, T[2], 0.86 * k, 0.53 * k, '#d8dcc8');
    m.position.set(x, 0.68 * k, z + 0.78 * k);
    const abre = sg(176 + i * 5), cierra = sg(198 + i * 2);
    M.anim.push((t, cam) => {
      m.visible = t > sg(120) && t < cierra;
      if (!m.visible) return;
      deCara(m, cam);
      const u = t - abre, b = (t * 30 + i * 13) % 34;
      const c = u < 0 ? 2 : u < 0.07 ? 1 : b < 1.5 || (b > 4 && b < 5.5) ? 1 : b < 4 ? 2 : 0;
      (m.material as THREE.MeshBasicMaterial).map = T[c];
    });
  });
};

/** los ojos de la mata que anda: van con ella, miran a los soldados y parpadean de vez en cuando */
export const ojosQueAndan = (M: Mundo, R: THREE.Object3D, mata: THREE.Object3D, a: number, b: number) => {
  const T = [0, 0.5, 1].map((c) => ojos(0, c));
  const m = tarjeta(R, T[0], 0.86, 0.53, '#d8dcc8');
  M.anim.push((t, cam) => {
    const f = t * 30;
    m.visible = f >= a - 0.01 && f < b - 0.01;
    if (!m.visible) return;
    const dx = cam.position.x - mata.position.x, dz = cam.position.z - mata.position.z, d = Math.hypot(dx, dz);
    m.position.set(mata.position.x + (dx / d) * 0.84, mata.position.y + 0.72, mata.position.z + (dz / d) * 0.84);
    deCara(m, cam);
    const q = (f - a) % 23;
    (m.material as THREE.MeshBasicMaterial).map = T[q > 19 ? 2 : q > 18 || q > 21.5 ? 1 : 0];
  });
};

// ------------------------------------------------------------------------------------------------ perezoso
const perezosoTex = (n: number, gorro: boolean) => ctex(`perezoso_${n}_${gorro}`, 512, 512, (g) => {
  const p = new Pen(g), piel = '#b89a72', osc = '#7d6246', som = '#8a6e50';
  // brazos y piernas de atrás, a la rama
  const pata = (a: P2, b: P2, c: P2, col: string) => {
    p.stroke(curve(a, b, c), 56); p.stroke(curve(a, b, c), 42, col);
    for (const k of [-14, 0, 14]) { p.stroke(curve([c[0] + k, c[1] - 6], [c[0] + k + 3, c[1] - 40], [c[0] + k - 12, c[1] - 52], 6), 11); p.stroke(curve([c[0] + k, c[1] - 6], [c[0] + k + 3, c[1] - 40], [c[0] + k - 12, c[1] - 52], 6), 6, '#fff3d8'); }
  };
  pata([170, 260], [120, 200], [150, 96], osc);
  pata([370, 270], [420, 210], [392, 96], osc);
  const c = suave([[120, 250], [150, 190], [230, 200], [310, 204], [380, 186], [424, 250], [410, 350], [340, 420], [240, 430], [160, 390], [118, 322]], true, 8);
  p.shadedFill(c, piel, som, -2.2, 130); p.poly(c, null, 11);
  p.clip(c, () => { for (let i = 0; i < 46; i++) { const x = 130 + ((i * 0.618) % 1) * 280, y = 210 + ((i * 0.377) % 1) * 200; p.stroke(curve([x, y], [x + 4, y + 13], [x - 3, y + 26], 5), 4, i % 3 ? '#8f7352' : '#d6bb90'); } for (let i = 0; i < 13; i++) { const x = 276 + ((i * 0.618) % 1) * 104, y = 344 + ((i * 0.377) % 1) * 50; p.stroke(curve([x, y], [x + 5, y + 8], [x - 1, y + 17], 5), 6, i % 3 ? '#8fae5a' : '#a9c46c'); } });
  pata([196, 262], [190, 190], [222, 100], piel);
  pata([330, 270], [350, 196], [326, 100], piel);
  // cabeza, vuelta hacia nosotros
  const X = 196, Y = 330;
  p.shadedFill(ellPts(X, Y, 88, 80), piel, som, -2.2, 80); p.ell(X, Y, 88, 80, null, 11);
  p.ell(X, Y + 6, 68, 56, '#f4e2c4', 0);
  for (const s of [-1, 1]) p.poly(suave([[X + s * 14, Y - 6], [X + s * 40, Y - 20], [X + s * 70, Y + 2], [X + s * 62, Y + 24], [X + s * 34, Y + 14]], true, 6), '#6b4d38', 0);
  for (const s of [-1, 1]) {
    if (n === 1) p.stroke(curve([X + s * 34 - 12, Y], [X + s * 34, Y + 8], [X + s * 34 + 12, Y], 6), 6);
    else { p.ell(X + s * 34, Y, 11, 12, '#1c1216', 0); p.dot(X + s * 34 - 4, Y - 4, 4, '#ffffff'); }
  }
  p.ell(X, Y + 18, 14, 10, '#33202a', 0);
  p.stroke(curve([X - 32, Y + 30], [X, Y + (n === 2 ? 58 : 48)], [X + 32, Y + 30], 10), 6);
  if (gorro) {
    p.poly(suave([[X - 80, Y - 52], [X - 58, Y - 104], [X - 6, Y - 140], [X + 64, Y - 150], [X + 118, Y - 116], [X + 74, Y - 112], [X + 82, Y - 52]], true, 6), '#e2263a', 10);
    p.band(curve([X - 84, Y - 50], [X, Y - 74], [X + 84, Y - 50], 12), '#ffffff', 28, 6, 'round');
    p.ell(X + 122, Y - 112, 19, 19, '#ffffff', 7);
  }
  // la rama
  p.band([[-20, 82], [170, 70], [340, 78], [540, 66]], '#7a5a34', 30, 7);
  for (const [x, a] of [[60, 150], [276, 200], [470, 160], [452, 30]] as const) hoja(p, x, 78, 74, 34, a, '#5aa63a', 6);
  for (const x of [150, 222, 326, 392]) for (const k of [-14, 0, 14]) p.stroke(curve([x + k, 58], [x + k + 2, 84], [x + k - 6, 100], 5), 8, '#fff3d8');
});
/** perezoso colgado de una rama: parpadea a cámara lenta y sonríe */
export const perezoso = (M: Mundo, x: number, y: number, z: number, k: number, t0: number, t1: number, o: { gorro?: boolean; tinte?: string } = {}) => {
  const T = [0, 1, 2].map((n) => perezosoTex(n, !!o.gorro));
  const m = tarjeta(M.root, T[0], 1.1 * k, 1.1 * k, o.tinte ?? '#e6ddd0');
  m.position.set(x, y, z);
  M.anim.push((t, cam) => {
    m.visible = t >= t0 - 1e-4 && t < t1;
    if (!m.visible) return;
    deCara(m, cam);
    m.rotation.z = 0.05 * Math.sin(t * 1.3);
    const b = (t + x) % 2.6;
    (m.material as THREE.MeshBasicMaterial).map = T[b < 0.34 ? 1 : b > 1.6 ? 2 : 0];
  });
};

// ------------------------------------------------------------------------------------------------ ranita
const ranaTex = (salta: boolean) => ctex('ranita_' + salta, 420, 320, (g) => {
  const p = new Pen(g), v = '#4fc23a', o = '#2c8a34', nar = '#ff8a2a';
  const pie = (x: number, y: number, s: number) => { for (const k of [-16, 0, 16]) { p.stroke([[x, y], [x + s * 26 + k * 0.4, y + 6 + k * 0.55]], 13); p.stroke([[x, y], [x + s * 26 + k * 0.4, y + 6 + k * 0.55]], 7, nar); p.dot(x + s * 26 + k * 0.4, y + 6 + k * 0.55, 8.5); p.dot(x + s * 26 + k * 0.4, y + 6 + k * 0.55, 5.5, nar); } };
  const pata = (q: P2[], w: number, c: string) => { p.stroke(q, w + 13); p.stroke(q, w, c); };
  if (salta) {
    pata([[150, 200], [84, 214], [54, 262], [14, 286]], 22, o); pie(18, 286, -1);
    pata([[300, 190], [350, 222], [392, 214]], 15, v); pie(392, 214, 1);
  } else {
    pata([[128, 214], [70, 190], [62, 252], [118, 276]], 26, v); pie(112, 282, 1);
    pata([[282, 220], [296, 262], [306, 284]], 15, v); pie(300, 284, 1);
  }
  const c = suave(salta ? [[110, 206], [150, 150], [240, 122], [340, 118], [380, 150], [362, 190], [280, 220], [170, 236]] : [[96, 226], [130, 160], [210, 118], [310, 104], [364, 140], [354, 192], [290, 236], [180, 262], [112, 256]], true, 8);
  p.shadedFill(c, v, o, -2.2, 60); p.poly(c, null, 10);
  p.clip(c, () => { p.stroke(curve([110, 240], [230, 226], [340, 184], 10), 26, '#fff1a8'); p.stroke(curve([150, 214], [230, 190], [300, 176], 10), 7, '#3a7af0'); });
  p.poly(c, null, 6);
  p.stroke(curve([300, 178], [340, 186], [372, 158], 8), 6);
  for (const [x, y] of [[270, 104], [338, 100]]) { p.ell(x, y, 30, 30, v, 9); p.ell(x + 3, y, 21, 22, '#ff3a2a', 5); p.ell(x + 5, y, 6, 16, INK, 0); p.dot(x - 5, y - 9, 5, '#ffffff'); }
});
/** la ranita que cruza por delante del sensor: espera, salta y cae al otro lado */
export const rana = (M: Mundo, R: THREE.Object3D, t0: number, t1: number) => {
  const T = [ranaTex(false), ranaTex(true)];
  const m = tarjeta(R, T[0], 0.56, 0.427, '#dfe8cc');
  M.anim.push((t, cam) => {
    m.visible = t >= t0 && t < t1;
    if (!m.visible) return;
    const f = (t - t0) * FPS, u = uno((f - 11) / 17);
    m.position.set(-0.62 + 1.42 * u, 1.24 + 1.7 * u * (1 - u) + 0.02 * Math.sin(f) * (u > 0 ? 0 : 1), 0.62);
    deCara(m, cam);
    m.rotation.z = u > 0 && u < 1 ? 0.7 - 1.3 * u : 0;
    m.scale.y = u > 0 ? 1 : 1 - 0.16 * uno((f - 6) / 5);
    (m.material as THREE.MeshBasicMaterial).map = T[u > 0 && u < 1 ? 1 : 0];
  });
};

// ------------------------------------------------------------------------------------------------ «ahora eres un rebelde»
/** cuadros en que la cámara lleva el sombrero puesto */
export const POV: [number, number] = [611, 704];
const alaTex = () => ctex('alaSombrero', 1200, 560, (g) => {
  const p = new Pen(g);
  const f = suave([[-60, -60], [1260, -60], [1270, 470], [1130, 372], [900, 258], [600, 214], [300, 258], [70, 372], [-70, 470]], true, 8);
  p.gradFill(f, '#6a7440', '#3a4226', -PI / 2, 0.4);
  p.clip(f, () => {
    for (let k = 0; k < 9; k++) p.stroke(curve([-60, 400 - k * 46], [600, 130 - k * 46], [1260, 400 - k * 46], 24), 4, k % 2 ? '#8a9456' : '#414a28');
    for (let i = 0; i < 26; i++) p.stroke([[i * 50 - 20, -40], [600 + (i * 50 - 620) * 1.12, 480]], 2.4, 'rgba(40,46,24,0.5)');
  });
  p.poly(f, null, 16);
  p.stroke(curve([-20, 396], [600, 160], [1220, 396], 24), 5, '#c2b878');
  const V = ['#5aa63a', '#3d8230', '#7cc83e', '#4f9a34'];
  [[40, 330, 158], [150, 292, 172], [262, 252, 160], [946, 254, 196], [1056, 296, 184], [1166, 334, 200], [1118, 300, 214], [90, 306, 146]].forEach(([x, y, a], i) => hoja(p, x, y, 170 + 24 * (i % 3), 74, a, V[i % 4], 9));
});
const hojonTex = (n: number) => ctex('hojon_' + n, 700, 1000, (g) => {
  const p = new Pen(g), v = n ? '#3f8f3a' : '#4fa63c';
  if (n) { // platanera
    const f = suave([[350, 980], [250, 860], [190, 640], [190, 400], [250, 170], [350, 20], [450, 170], [510, 400], [510, 640], [450, 860]], true, 9);
    p.gradFill(f, v, shade(v, 0.6), -0.4, 0.3);
    p.clip(f, () => { for (let y = 60; y < 960; y += 46) for (const s of [-1, 1]) p.stroke(curve([350, y + 60], [350 + s * 90, y + 26], [350 + s * 190, y - 26], 8), 6, shade(v, 0.72)); p.stroke([[350, 1000], [350, 20]], 26, '#a8d86a'); });
    p.poly(f, null, 17);
  } else { // monstera con sus cortes
    const q: P2[] = [[350, 960]];
    for (const s of [-1, 1]) {
      const L: P2[] = [];
      for (let i = 0; i < 6; i++) { const y = 860 - i * 142, w = [230, 316, 330, 300, 220, 100][i]; L.push([350 + s * w * 0.4, y + 24], [350 + s * w, y - 6], [350 + s * w, y - 78], [350 + s * w * 0.42, y - 62]); }
      if (s < 0) q.push(...L); else q.push([350, 14], ...L.reverse());
    }
    const f = suave(q, true, 5);
    p.gradFill(f, v, shade(v, 0.6), -0.4, 0.3);
    p.clip(f, () => { p.stroke([[350, 980], [350, 30]], 22, '#a8e070'); for (let i = 0; i < 6; i++) for (const s of [-1, 1]) p.stroke(curve([350, 850 - i * 142], [350 + s * 130, 810 - i * 142], [350 + s * 290, 800 - i * 142], 8), 10, '#8fcf5a'); });
    p.poly(f, null, 16);
  }
});
const manoTex = () => ctex('manoRebelde', 260, 900, (g) => {
  const p = new Pen(g);
  p.stroke(curve([150, 940], [96, 520], [130, 130], 16), 64);
  p.band([[150, 960], [122, 600]], '#8c9448', 118, 14);
  p.stroke([[104, 606], [142, 602]], 0, INK);
  p.poly([[60, 612], [186, 600], [190, 652], [64, 664]], '#a8b05c', 12);
  p.dot(130, 118, 66);
  for (const [x, y] of [[82, 70], [116, 44], [156, 48], [186, 84]]) p.stroke([[130, 118], [x, y]], 34);
});
/**
 * La cámara es el rebelde: un compañero le cala el sombrero (el ala baja y asoma arriba), y luego aparta las hojas con las manos.
 * Va pegado a la cámara, a 1 m, en medidas de media pantalla de alto.
 */
export const visera = (M: Mundo) => {
  const G = new THREE.Group();
  M.root.add(G);
  const mk = (tex: THREE.Texture, w: number, h: number, z: number, orden: number) => {
    const m = tarjeta(G, tex, w, h, '#ffffff', 0.45);
    m.position.z = z;
    m.renderOrder = orden;
    (m.material as THREE.MeshBasicMaterial).fog = false;
    return m;
  };
  const ala = mk(alaTex(), 1.62, 0.756, -1, 4);
  const H = [-1, 1].map((s) => {
    const a = mk(hojonTex(0), 0.92, 1.31, -1.12, 1), b = mk(hojonTex(1), 0.8, 1.15, -1.06, 2), c = mk(manoTex(), 0.26, 0.9, -1.03, 3);
    return { s, a, b, c };
  });
  const luz = new THREE.Color(), oscuro = new THREE.Color(0.2, 0.31, 0.27), claro = new THREE.Color(1.0, 0.86, 0.62);
  const tM = sg(687);
  M.anim.push((t, cam) => {
    const f = t * FPS;
    G.visible = f >= POV[0] - 0.01 && f < POV[1];
    if (!G.visible) return;
    const c = cam as THREE.PerspectiveCamera;
    G.position.copy(c.position);
    G.quaternion.copy(c.quaternion);
    const k = Math.tan((c.fov * PI) / 360);
    G.scale.set(k, k, 1);
    luz.copy(oscuro).lerp(claro, suaviza((t - tM) / 0.3));
    for (const m of [ala, ...H.flatMap((h) => [h.a, h.b, h.c])]) (m.material as THREE.MeshBasicMaterial).color.copy(luz);
    // el ala: cae a su sitio (cuadro 621) y rebota; luego se mece con los pasos
    const u = uno((f - 613) / 8), reb = u >= 1 ? 0.05 * Math.exp(-(f - 621) / 5) * Math.cos((f - 621) * 0.9) : 0;
    ala.position.y = 0.80 + 1.1 * (1 - suaviza(u)) - reb + 0.012 * Math.sin(f * 0.36);
    ala.rotation.z = 0.015 * Math.sin(f * 0.18);
    // las hojas: cerradas delante de la cámara hasta que las manos las apartan
    const ab = suaviza((f - 641) / 26);
    for (const h of H) {
      const on = f >= 638;
      for (const m of [h.a, h.b, h.c]) m.visible = on;
      const s = h.s;
      h.a.position.set(s * (0.16 + 0.42 * ab), -0.42 - 0.06 * ab, -1.12);
      h.a.rotation.z = -s * (0.05 + 0.5 * ab);
      h.b.position.set(s * (0.40 + 0.30 * ab), -0.02 - 0.1 * ab, -1.06);
      h.b.rotation.z = -s * (0.75 + 0.35 * ab);
      h.c.position.set(s * (0.13 + 0.32 * ab), -0.82 + 0.04 * ab + 0.01 * Math.sin(f * 0.4 + s), -1.03);
      h.c.rotation.z = -s * (0.1 + 0.22 * ab);
      h.c.scale.x = s;
    }
  });
};
void conAlfa;
void pincel;
