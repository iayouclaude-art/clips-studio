// Vestuario, sombreros y objetos del vídeo de la selva (árbol de Navidad de Colombia, 23-12-2026). Se dibujan con la misma
// Pen que el resto (toon.ts los llama en su sitio: detrás de la cabeza, en la cara, en el torso, en los hombros y encima).
// Nada de insignias reales: ni de ejército ni de guerrilla. Medidas: u = 1 % del ancho de la cabeza, HH = su alto.
import { BUILD, INK, bodyFront, conAlfa, curve, ellPts, headBlob, mix, mul, pincel, rad, rotPts, rrect, shade, suave, type Blob, type FrontOpts, type Outfit, type P2, type Pen } from './toon';

const PI = Math.PI;
const FELT: [number, number, number] = [0.62, 0.62, 0.7];
const TELA: [number, number, number] = [0.64, 0.66, 0.74];
const az = (s: number, k: number) => {
  const x = Math.sin(s * 127.1 + k * 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const L2 = (a: P2, b: P2, t: number): P2 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

export interface Selva {
  /** sombrero de tela de ala ancha (color); con hojas metidas en la cinta, y con nido de pájaros en lo alto */
  chambergo?: string;
  hojas?: boolean;
  nido?: boolean;
  /** casco de comando (color de la tela) con gafas de visión nocturna subidas o puestas, y micrófono */
  casco?: string;
  gafasNoche?: 'arriba' | 'puestas';
  /** sombrero de caña con trenzas oscuras, o de paja con el ala rota */
  paja?: 'vueltiao' | 'rota';
  /** mechón rebelde en la coronilla (color) y orejas de soplillo: así se reconoce en su foto de niño */
  mechon?: string;
  orejas?: boolean;
  /** pintura de camuflaje en la cara */
  pintura?: 1 | 2 | 3;
  /** manchas de la tela (tres tonos), arnés con chaleco (color), medallas, charreteras y parches cosidos */
  camu?: [string, string, string];
  arnes?: string;
  medallas?: boolean;
  charreteras?: string;
  parches?: string;
  /** barba de años en la selva: color y largo (0..1), con musgo y hojitas */
  barba?: string;
  largo?: number;
  musgo?: boolean;
  /** vestido estampado de florecitas (tres colores) y delantal con peto */
  flores?: [string, string, string];
  peto?: string;
  /** disfraces de las fotos de niño */
  disfraz?: 'pato' | 'abeja' | 'espagueti' | 'vaquero' | 'tarta' | 'barro';
  /** diente que falta en la sonrisa */
  mella?: boolean;
}

/** hojita: `ang` en grados, 0 = hacia arriba */
export const hoja = (p: Pen, x: number, y: number, l: number, w: number, ang: number, col: string, ol: number) => {
  const a = rad(ang - 90), c = Math.cos(a), s = Math.sin(a);
  const T = (X: number, Y: number): P2 => [x + X * c - Y * s, y + X * s + Y * c];
  const f = suave([T(0, 0), T(0.24 * l, 0.4 * w), T(0.6 * l, 0.46 * w), T(l, 0), T(0.6 * l, -0.46 * w), T(0.24 * l, -0.4 * w)], true, 5);
  p.poly(f, col, 0);
  p.clip(f, () => p.poly([T(-0.1 * l, 0), T(1.1 * l, 0), T(l, w), T(0, w)], shade(col, 0.76), 0));
  p.poly(f, null, ol);
  p.stroke([T(0.08 * l, 0), T(0.84 * l, 0)], ol * 0.62, mix(col, '#ffffff', 0.45));
};
const florecita = (p: Pen, x: number, y: number, r: number, col: string, centro: string, ol: number) => {
  for (let k = 0; k < 5; k++) p.ell(x + r * 0.95 * Math.cos(k * 1.257 - 0.3), y + r * 0.95 * Math.sin(k * 1.257 - 0.3), r * 0.8, r * 0.8, col, ol);
  p.dot(x, y, r * 0.62, centro);
};
/** manchas de camuflaje repartidas */
const manchas = (p: Pen, cx: number, a: number, y0: number, y1: number, u: number, cols: string[], sem: number, k = 1) => {
  let n = 0;
  for (let y = y0, j = 0; y < y1; y += 13 * u * k, j++)
    for (let i = -3; i <= 3; i++, n++) {
      const x = cx + (i + (az(sem, n) - 0.5) * 0.8 + (j % 2 ? 0.5 : 0)) * 0.42 * a * k, q = y + (az(sem + 1, n) - 0.5) * 9 * u;
      const w = (8 + 9 * az(sem + 2, n)) * u * k, h = (3.6 + 4.4 * az(sem + 3, n)) * u * k, g = (az(sem + 4, n) - 0.5) * 1.2;
      const f: P2[] = [];
      for (let m = 0; m < 8; m++) {
        const t = (m / 8) * 2 * PI, r = 1 + 0.38 * Math.sin(m * 2.4 + n * 1.7);
        f.push([x + Math.cos(t) * w * r, q + Math.sin(t) * h * r + Math.cos(t) * w * g * 0.5]);
      }
      p.poly(suave(f, true, 4), cols[(n + j) % cols.length], 0);
    }
};

// ------------------------------------------------------------------------------------------------ cabeza
/** detrás de la cabeza: orejas de soplillo */
export const selvaDetras = (p: Pen, o: Outfit, H: Blob, cx: number, hc: number, light: number, ow: number, side: boolean) => {
  const S = o.selva;
  if (!S?.orejas || side) return;
  const u = (2 * H.a) / 100, sk = o.skin ?? '#ffe2c2';
  for (const s of [-1, 1]) {
    const x = cx + s * 1.07 * H.a, y = hc + 0.06 * H.b;
    const f = suave([[x - s * 9 * u, y - 13 * u], [x + s * 5 * u, y - 18 * u], [x + s * 14 * u, y - 8 * u], [x + s * 12 * u, y + 7 * u], [x + s * 3 * u, y + 15 * u], [x - s * 9 * u, y + 13 * u]], true, 6);
    p.shadedFill(f, sk, mul(sk, [0.85, 0.8, 0.92]), light, 16 * u);
    p.poly(f, null, ow * 0.9);
    p.stroke(curve([x - s * 1 * u, y - 9 * u], [x + s * 8 * u, y - 6 * u], [x + s * 3 * u, y + 5 * u]), 2.2 * u, mix(sk, '#b0705a', 0.6));
  }
};

/** en la piel, debajo de los ojos y la boca: pintura de camuflaje, oreja de perfil y barba de años */
export const selvaCara = (p: Pen, o: Outfit, hp: P2[], H: Blob, cx: number, hc: number, light: number, ow: number, facing: number, side: boolean) => {
  const S = o.selva;
  if (!S) return;
  const a = H.a, b = H.b, u = (2 * a) / 100, HH = 2 * b, x = cx + (side ? 26 * u : 7 * u * facing), sk = o.skin ?? '#ffe2c2';
  if (S.pintura) p.clip(hp, () => {
    const v = ['#5f7d3c', '#3b5230', '#8a6a3c'];
    if (S.pintura === 1) for (const s of [-1, 1]) for (const [d, c] of [[0, v[1]], [11, v[0]]] as [number, string][])
      conAlfa(p, 0.92, () => pincel(p, curve([x + s * 48 * u, hc + (9 + d) * u], [x + s * 32 * u, hc + (15 + d) * u], [x + s * 17 * u, hc + (22 + d * 0.8) * u]), 7.5 * u, 3.4 * u, c));
    else if (S.pintura === 2) {
      const f: P2[] = [];
      for (let i = 0; i <= 20; i++) f.push([cx - 1.1 * a + (2.2 * a * i) / 20, hc - (13 + 3.4 * Math.sin(i * 2.1)) * u]);
      for (let i = 20; i >= 0; i--) f.push([cx - 1.1 * a + (2.2 * a * i) / 20, hc + (13 + 3.8 * Math.sin(i * 1.7 + 1)) * u]);
      conAlfa(p, 0.8, () => p.poly(suave(f, true, 3), v[0], 0));
      for (const [q, w, r, c] of [[-40, -9, 12, v[1]], [34, 7, 11, v[1]], [-22, 26, 8, v[2]], [25, -30, 9, v[2]]] as [number, number, number, string][]) conAlfa(p, 0.8, () => p.ell(cx + q * u, hc + w * u, r * u, r * 0.5 * u, c, 0, 0, 360, -18));
    } else for (const [q, w, r, c, g] of [[-36, -26, 15, v[0], 20], [28, -32, 17, v[1], -14], [38, 10, 13, v[0], 40], [-39, 16, 14, v[1], -34], [-10, 36, 12, v[2], 6], [20, 31, 9, v[0], -20]] as [number, number, number, string, number][])
      conAlfa(p, 0.85, () => p.ell(cx + q * u, hc + w * u, r * u, r * 0.52 * u, c, 0, 0, 360, g));
  });
  if (S.orejas && side) {
    const q = cx - 14 * u, y = hc + 5 * u;
    p.shadedFill(ellPts(q, y, 10 * u, 15 * u), sk, mul(sk, [0.85, 0.8, 0.92]), light, 15 * u);
    p.ell(q, y, 10 * u, 15 * u, null, ow * 0.8);
    p.stroke(curve([q - 3 * u, y - 7 * u], [q + 4 * u, y - 4 * u], [q, y + 5 * u]), 2 * u, mix(sk, '#b0705a', 0.6));
  }
  if (S.barba) {
    const c = S.barba, L = S.largo ?? 0.6, y0 = hc + 0.2 * b, bx = x, w = side ? 0.7 : 1;
    const punta = hc + b + (0.12 + 0.95 * L) * HH;
    const f = suave([[bx - 0.93 * a * w, y0 - 0.05 * b], [bx - 0.98 * a * w, y0 + 0.42 * b], [bx - 0.8 * a * w, y0 + 0.95 * b], [bx - 0.56 * a * w, L2([0, y0 + b], [0, punta], 0.62)[1]], [bx - 0.2 * a, punta - 6 * u], [bx + 0.06 * a, punta + 5 * u],
      [bx + 0.3 * a * w, punta - 10 * u], [bx + 0.6 * a * w, L2([0, y0 + b], [0, punta], 0.55)[1]], [bx + 0.82 * a * w, y0 + 0.92 * b], [bx + 0.98 * a * w, y0 + 0.4 * b], [bx + 0.93 * a * w, y0 - 0.05 * b],
      [bx + 0.6 * a * w, y0 + 0.24 * b], [bx + 0.3 * a * w, y0 + 0.1 * b], [bx, y0 + 0.17 * b], [bx - 0.3 * a * w, y0 + 0.1 * b], [bx - 0.6 * a * w, y0 + 0.24 * b]], true, 6);
    p.gradFill(f, c, mul(c, [0.55, 0.55, 0.66]), light, 0.3);
    p.clip(f, () => {
      for (let i = -5; i <= 5; i++) {
        const k = i / 5, r = az(H.seed, i + 9);
        conAlfa(p, 0.85, () => pincel(p, curve([bx + k * 0.86 * a * w, y0 + (0.36 + 0.2 * r) * b], [bx + k * 0.8 * a * w + 4 * u * Math.sin(i), (y0 + punta) / 2 + 0.2 * b], [bx + k * 0.42 * a * w, punta - (6 + 16 * r) * u]), 3.4 * u, 0.8 * u, i % 2 ? shade(c, 0.6) : mix(c, '#ffffff', 0.34)));
      }
    });
    p.poly(f, null, ow * 0.85);
    if (S.musgo) {
      for (const [k, t, g, l] of [[-0.42, 0.45, -120, 15], [0.38, 0.6, 130, 14], [0.05, 0.85, 200, 13]]) hoja(p, bx + k * a * w, y0 + b * 0.3 + (punta - y0) * t, l * u, 7 * u, g, k > 0 ? '#7cc83e' : '#4fae3a', 1.3 * u);
      florecita(p, bx - 0.14 * a, y0 + (punta - y0) * 0.55, 4 * u, '#ff8ac0', '#ffd84a', 0.9 * u);
    }
  }
};

const sagS = (x: number, y: number, w: number, h: number, n = 14): P2[] => {
  const o: P2[] = [];
  for (let i = 0; i <= n; i++) { const t = (2 * i) / n - 1; o.push([x + w * t, y + h * (1 - t * t)]); }
  return o;
};
const VERDES = ['#6cbf3a', '#3f9a3c', '#8fd14a', '#4fae3a', '#7cc83e', '#358a44'];
/** mechón que siempre se levanta: el mismo de la foto de niño */
const mechonD = (p: Pen, x: number, y: number, u: number, col: string, ow: number, k = 1) => {
  const v = u * k;
  for (const [s, l] of [[-1, 0.78], [1, 0.62]] as const) {
    const f = suave([[x + s * 2 * v, y + 5 * v], [x + s * 10 * v, y - 6 * v], [x + s * 21 * v * l, y - 15 * v * l], [x + s * 13 * v, y - 1 * v], [x + s * 9 * v, y + 6 * v]], true, 5);
    p.poly(f, shade(col, 0.86), ow * 0.8);
  }
  const f = suave([[x - 9 * v, y + 6 * v], [x - 12 * v, y - 9 * v], [x - 8 * v, y - 24 * v], [x + 5 * v, y - 33 * v], [x + 19 * v, y - 29 * v], [x + 24 * v, y - 17 * v], [x + 16 * v, y - 22 * v], [x + 7 * v, y - 19 * v], [x + 5 * v, y - 8 * v], [x + 10 * v, y + 6 * v]], true, 6);
  p.poly(f, col, ow * 0.95);
  conAlfa(p, 0.8, () => pincel(p, curve([x - 5 * v, y - 4 * v], [x - 4 * v, y - 19 * v], [x + 8 * v, y - 27 * v]), 1.4 * v, 3.6 * v, mix(col, '#ffffff', 0.5)));
};

/** el pelo de la frente llega hasta aquí (en u sobre los ojos), para que las cejas no se metan debajo del ala */
export const frenteSelva = (o: Outfit): number | null => (o.selva?.chambergo ? 22 : o.selva?.casco ? 18 : o.selva?.paja ? 23 : null);

/** sombreros, casco y mechón */
export const selvaSombrero = (p: Pen, o: Outfit, H: Blob, cx: number, hc: number, light: number, ow: number, facing: number, side: boolean) => {
  const S = o.selva;
  if (!S) return;
  const W = 2 * H.a, HH = 2 * H.b, u = W / 100, crown = hc - H.b, R = (q: P2[]) => rotPts(q, H.rot, cx, hc), R1 = (x: number, y: number): P2 => R([[x, y]])[0];
  const x = cx + (side ? 5 * u : 2 * u * facing);
  if (S.chambergo) {
    const c = S.chambergo, yb = crown + 0.17 * HH;
    if (S.mechon) mechonD(p, ...R1(x + 2 * u, yb - 0.42 * HH), u, S.mechon, ow, 0.92);
    const copa = suave([[x - 0.43 * W, yb + 2 * u], [x - 0.455 * W, yb - 0.17 * HH], [x - 0.37 * W, yb - 0.36 * HH], [x - 0.13 * W, yb - 0.44 * HH], [x + 0.15 * W, yb - 0.43 * HH], [x + 0.38 * W, yb - 0.35 * HH], [x + 0.455 * W, yb - 0.16 * HH], [x + 0.43 * W, yb + 2 * u]], true, 6);
    p.shadedFill(R(copa), c, mul(c, FELT), light, 0.5 * W, 0.4);
    p.clip(R(copa), () => {
      if (S.camu) manchas(p, x, 0.5 * W, yb - 0.5 * HH, yb, u, S.camu, 5, 0.9);
      p.stroke(R(curve([x - 0.4 * W, yb - 0.3 * HH], [x, yb - 0.375 * HH], [x + 0.4 * W, yb - 0.29 * HH], 14)), 1.8 * u, shade(c, 0.52));
      for (const k of [-0.28, -0.08, 0.2]) conAlfa(p, 0.6, () => pincel(p, R(curve([x + k * W, yb - 0.08 * HH], [x + k * 1.1 * W, yb - 0.2 * HH], [x + k * 0.96 * W, yb - 0.29 * HH])), 2.6 * u, 0.8 * u, shade(c, 0.55)));
      conAlfa(p, 0.55, () => pincel(p, R(curve([x - 0.3 * W, yb - 0.36 * HH], [x - 0.1 * W, yb - 0.41 * HH], [x + 0.12 * W, yb - 0.4 * HH])), 1.6 * u, 4 * u, mix(c, '#ffffff', 0.5)));
    });
    p.poly(R(copa), null, ow);
    if (S.hojas) for (const [i, k, g, l, w] of [[0, -0.4, -66, 31, 14], [1, -0.27, -34, 37, 15], [2, -0.1, -9, 31, 13], [3, 0.09, 14, 37, 15], [4, 0.26, 40, 33, 14], [5, 0.41, 68, 31, 14]]) hoja(p, ...R1(x + k * W, yb - 0.05 * HH), l * u, w * u, g + (H.rot * 180) / PI, VERDES[i], 1.5 * u);
    p.poly(R([...sagS(x, yb + 1 * u, 0.44 * W, 3 * u), ...sagS(x, yb - 0.105 * HH, 0.455 * W, 3 * u).reverse()]), shade(c, 0.6), ow * 0.7);
    for (const k of [-0.33, -0.165, 0, 0.165, 0.33]) p.band(R([[x + k * W, yb - 0.09 * HH + 2 * u], [x + k * W, yb + 3 * u]]), shade(c, 0.84), 3 * u, 1 * u);
    const ala = suave([[x - 0.8 * W, yb + 0.09 * HH], [x - 0.64 * W, yb - 0.02 * HH], [x - 0.42 * W, yb - 0.035 * HH], [x - 0.2 * W, yb + 0.005 * HH], [x, yb + 0.015 * HH], [x + 0.2 * W, yb + 0.005 * HH], [x + 0.42 * W, yb - 0.035 * HH], [x + 0.64 * W, yb - 0.02 * HH],
      [x + 0.8 * W, yb + 0.09 * HH], [x + 0.62 * W, yb + 0.155 * HH], [x + 0.32 * W, yb + 0.1 * HH], [x, yb + 0.085 * HH], [x - 0.32 * W, yb + 0.1 * HH], [x - 0.62 * W, yb + 0.155 * HH]], true, 5);
    p.gradFill(R(ala), mix(c, '#ffffff', 0.08), mul(c, [0.72, 0.74, 0.78]), light, 0.35);
    p.clip(R(ala), () => {
      if (S.camu) manchas(p, x, 0.8 * W, yb - 0.02 * HH, yb + 0.2 * HH, u, S.camu, 11, 0.8);
      conAlfa(p, 0.8, () => p.stroke(R([[x - 0.74 * W, yb + 0.085 * HH], [x - 0.6 * W, yb + 0.12 * HH], [x - 0.32 * W, yb + 0.07 * HH], [x, yb + 0.056 * HH], [x + 0.32 * W, yb + 0.07 * HH], [x + 0.6 * W, yb + 0.12 * HH], [x + 0.74 * W, yb + 0.085 * HH]]), 1.2 * u, shade(c, 0.55)));
    });
    p.poly(R(ala), null, ow * 0.95);
    if (S.musgo) {
      const m = suave([[x - 0.72 * W, yb + 0.03 * HH], [x - 0.5 * W, yb - 0.05 * HH], [x - 0.2 * W, yb - 0.02 * HH], [x - 0.24 * W, yb + 0.07 * HH], [x - 0.34 * W, yb + 0.17 * HH], [x - 0.42 * W, yb + 0.09 * HH], [x - 0.52 * W, yb + 0.22 * HH], [x - 0.62 * W, yb + 0.12 * HH]], true, 5);
      p.poly(R(m), '#7fb23a', 1.6 * u);
      p.clip(R(m), () => { for (let i = 0; i < 16; i++) p.dot(...R1(x - (0.24 + 0.46 * az(3, i)) * W, yb + (-0.04 + 0.22 * az(4, i)) * HH), 1.7 * u, i % 2 ? '#a8d456' : '#56892a'); });
      for (const [k, h] of [[0.46, 10], [0.56, 7]] as const) { p.band(R([[x + k * W, yb - 0.02 * HH], [x + k * W, yb - 0.02 * HH - h * u]]), '#fff3dc', 3 * u, 1.1 * u); p.ell(...R1(x + k * W, yb - 0.02 * HH - h * u), 6.6 * u, 4.6 * u, '#e2453c', 1.4 * u, 180, 360); p.dot(...R1(x + k * W - 2 * u, yb - 0.02 * HH - (h + 2) * u), 1.1 * u, '#ffffff'); }
    }
    if (S.nido) {
      const ny = yb - 0.46 * HH;
      for (const [k, h] of [[-9, 15], [9, 13], [0, 19]] as const) { // pollitos con el pico abierto
        const q = R1(x + k * u, ny - h * u);
        for (const s of [-1, 0, 1]) p.stroke([[q[0] + s * 0.8 * u, q[1] - 6.4 * u], [q[0] + s * 3 * u, q[1] - (s ? 10 : 11.4) * u]], 1.5 * u, INK); // plumitas
        p.ell(q[0], q[1], 7.6 * u, 7.6 * u, '#ffd84a', 1.7 * u);
        for (const s of [-1, 1]) { p.ell(q[0] + s * 3.5 * u, q[1] - 2.4 * u, 2.5 * u, 2.7 * u, '#ffffff', 0.9 * u); p.dot(q[0] + s * 3.1 * u, q[1] - 2.6 * u, 1.15 * u); }
        // pico abierto de par en par, pidiendo comida
        p.poly(suave([[q[0] - 4.6 * u, q[1] + 1.6 * u], [q[0], q[1] - 0.6 * u], [q[0] + 4.6 * u, q[1] + 1.6 * u], [q[0], q[1] + 6.2 * u]], true, 4), '#ff8a2a', 1.1 * u);
        p.poly(suave([[q[0] - 2.8 * u, q[1] + 1.9 * u], [q[0], q[1] + 0.9 * u], [q[0] + 2.8 * u, q[1] + 1.9 * u], [q[0], q[1] + 4.6 * u]], true, 4), '#8a1c34', 0);
      }
      const n = suave([[x - 25 * u, ny - 8 * u], [x, ny - 4 * u], [x + 25 * u, ny - 8 * u], [x + 19 * u, ny + 6 * u], [x, ny + 11 * u], [x - 19 * u, ny + 6 * u]], true, 5);
      p.poly(R(n), '#8a5f34', 2.2 * u);
      p.clip(R(n), () => { for (let i = 0; i < 22; i++) { const t = az(21, i) * 2 - 1, y = ny + (az(22, i) * 18 - 8) * u; p.stroke(R([[x + t * 24 * u - 9 * u, y], [x + t * 24 * u + 9 * u, y + (az(23, i) * 8 - 4) * u]]), 1.6 * u, i % 3 ? '#c79a5c' : '#5c3b1e'); } });
      for (const [q, g] of [[-24, -60], [23, 62], [-14, -28]] as const) p.stroke([R1(x + q * u, ny - 3 * u), R1(x + q * u + Math.sin(rad(g)) * 12 * u, ny - 3 * u - Math.cos(rad(g)) * 9 * u)], 2 * u, '#5c3b1e');
    }
  } else if (S.casco) {
    const c = S.casco, yb = crown + 0.24 * HH;
    const f = suave([[x - 0.56 * W, yb + 0.13 * HH], [x - 0.585 * W, yb - 0.08 * HH], [x - 0.49 * W, yb - 0.29 * HH], [x - 0.25 * W, yb - 0.405 * HH], [x, yb - 0.44 * HH], [x + 0.25 * W, yb - 0.405 * HH], [x + 0.49 * W, yb - 0.29 * HH], [x + 0.585 * W, yb - 0.08 * HH], [x + 0.56 * W, yb + 0.13 * HH],
      [x + 0.475 * W, yb + 0.15 * HH], [x + 0.41 * W, yb + 0.035 * HH], [x + 0.2 * W, yb - 0.005 * HH], [x, yb - 0.015 * HH], [x - 0.2 * W, yb - 0.005 * HH], [x - 0.41 * W, yb + 0.035 * HH], [x - 0.475 * W, yb + 0.15 * HH]], true, 5);
    // barboquejo
    if (!side) for (const s of [-1, 1]) p.band(R(curve([x + s * 0.5 * W, yb + 0.12 * HH], [x + s * 0.45 * W, hc + 0.6 * H.b], [x + s * 0.2 * W, hc + 1.0 * H.b])), '#2f3428', 3.6 * u, 1.2 * u);
    else p.band(R(curve([cx - 0.06 * W, yb + 0.1 * HH], [cx + 0.02 * W, hc + 0.55 * H.b], [cx + 0.2 * W, hc + 0.98 * H.b])), '#2f3428', 3.6 * u, 1.2 * u);
    p.shadedFill(R(f), c, mul(c, FELT), light, 0.6 * W, 0.4);
    p.clip(R(f), () => {
      if (S.camu) manchas(p, x, 0.62 * W, yb - 0.46 * HH, yb + 0.16 * HH, u, S.camu, 7, 1.05);
      conAlfa(p, 0.5, () => pincel(p, R(curve([x - 0.4 * W, yb - 0.3 * HH], [x - 0.16 * W, yb - 0.4 * HH], [x + 0.12 * W, yb - 0.41 * HH])), 1.6 * u, 5 * u, mix(c, '#ffffff', 0.6)));
      p.stroke(R([[x - 0.52 * W, yb + 0.115 * HH], [x - 0.455 * W, yb + 0.075 * HH], [x - 0.39 * W, yb], [x - 0.2 * W, yb - 0.04 * HH], [x, yb - 0.05 * HH], [x + 0.2 * W, yb - 0.04 * HH], [x + 0.39 * W, yb], [x + 0.455 * W, yb + 0.075 * HH], [x + 0.52 * W, yb + 0.115 * HH]]), 2 * u, shade(c, 0.5));
    });
    p.poly(R(f), null, ow);
    // cascos con micrófono
    const s = side ? -1 : facing > 0 ? -1 : 1, ex = side ? cx - 0.1 * W : x + s * 0.5 * W, ey = hc + 0.04 * HH;
    p.shadedFill(ellPts(ex, ey, 8.6 * u, 13 * u), '#4a4e58', '#22242b', light, 14 * u);
    p.ell(ex, ey, 8.6 * u, 13 * u, null, 2.4 * u);
    p.ell(ex, ey, 3.8 * u, 7 * u, '#2a2d34', 1.2 * u);
    const mx = side ? cx + 0.34 * W : x + s * 0.25 * W, my = hc + 0.66 * H.b;
    p.band(curve([ex, ey + 10 * u], [side ? ex + 0.12 * W : ex - s * 1 * u, my], [mx, my]), '#33363f', 2.2 * u, 1.1 * u, 'round');
    p.ell(mx, my, 5 * u, 3.6 * u, '#22242b', 1.5 * u);
    if (S.gafasNoche === 'arriba' || (S.gafasNoche === 'puestas' && side)) {
      const gy = yb - 0.2 * HH, gx = side ? x + 0.4 * W : x + 3 * u * facing;
      p.poly(R([[gx - 9 * u, gy + 2 * u], [gx + 9 * u, gy + 2 * u], [gx + 7 * u, gy + 13 * u], [gx - 7 * u, gy + 13 * u]]), '#2f323a', 1.8 * u);
      lentesNoche(p, R1(gx, gy - 5 * u), side ? 7 * u : 11.5 * u, 9.6 * u, u, side);
    }
  } else if (S.paja) {
    const rota = S.paja === 'rota', c = rota ? '#e2b65a' : '#efe0b8', osc = '#4a2f22', yb = crown + 0.17 * HH;
    const copa = suave([[x - 0.37 * W, yb + 2 * u], [x - 0.385 * W, yb - 0.2 * HH], [x - 0.3 * W, yb - 0.37 * HH], [x - 0.08 * W, yb - 0.4 * HH], [x + 0.1 * W, yb - 0.4 * HH], [x + 0.31 * W, yb - 0.37 * HH], [x + 0.385 * W, yb - 0.2 * HH], [x + 0.37 * W, yb + 2 * u]], true, 6);
    p.shadedFill(R(copa), c, mul(c, [0.72, 0.68, 0.66]), light, 0.45 * W, 0.4);
    const trenza = (y: number, w: number, h: number, sag: number) => {
      const N = 15;
      p.stroke(R(sagS(x, y - h, w, sag)), 1.4 * u, osc); p.stroke(R(sagS(x, y + h, w, sag)), 1.4 * u, osc);
      const q: P2[] = [];
      for (let i = 0; i <= 2 * N; i++) { const t = i / N - 1; q.push([x + w * t, y + sag * (1 - t * t) + (i % 2 ? h * 0.8 : -h * 0.8)]); }
      p.stroke(R(q), 1.7 * u, osc);
    };
    p.clip(R(copa), () => {
      if (!rota) for (const [d, w] of [[0.27, 0.37], [0.14, 0.4]] as const) trenza(yb - d * HH, w * W, 3.4 * u, 4 * u);
      else for (let i = -5; i <= 5; i++) conAlfa(p, 0.6, () => p.stroke(R(curve([x + i * 0.072 * W, yb], [x + i * 0.078 * W, yb - 0.2 * HH], [x + i * 0.058 * W, yb - 0.4 * HH])), 1.2 * u, '#a8782c'));
    });
    p.poly(R(copa), null, ow);
    p.poly(R([...sagS(x, yb + 1 * u, 0.375 * W, 3 * u), ...sagS(x, yb - 0.09 * HH, 0.385 * W, 3 * u).reverse()]), rota ? '#c8322c' : '#1f1a1c', ow * 0.7);
    const ala = rota
      ? suave([[x - 0.82 * W, yb - 0.02 * HH], [x - 0.4 * W, yb - 0.03 * HH], [x, yb + 0.015 * HH], [x + 0.4 * W, yb - 0.03 * HH], [x + 0.74 * W, yb - 0.06 * HH], [x + 0.86 * W, yb + 0.05 * HH], [x + 0.71 * W, yb + 0.04 * HH], [x + 0.76 * W, yb + 0.14 * HH], [x + 0.5 * W, yb + 0.115 * HH], [x, yb + 0.09 * HH], [x - 0.5 * W, yb + 0.12 * HH]], true, 5)
      : suave([[x - 0.93 * W, yb - 0.1 * HH], [x - 0.7 * W, yb - 0.055 * HH], [x - 0.4 * W, yb - 0.03 * HH], [x, yb + 0.012 * HH], [x + 0.4 * W, yb - 0.03 * HH], [x + 0.7 * W, yb - 0.055 * HH], [x + 0.93 * W, yb - 0.1 * HH], [x + 0.74 * W, yb + 0.055 * HH], [x + 0.4 * W, yb + 0.1 * HH], [x, yb + 0.105 * HH], [x - 0.4 * W, yb + 0.1 * HH], [x - 0.74 * W, yb + 0.055 * HH]], true, 5);
    p.gradFill(R(ala), c, mul(c, [0.78, 0.74, 0.72]), light, 0.35);
    p.clip(R(ala), () => {
      if (!rota) { p.stroke(R([[x - 0.95 * W, yb - 0.07 * HH], [x - 0.72 * W, yb + 0.0 * HH], [x - 0.4 * W, yb + 0.05 * HH], [x, yb + 0.058 * HH], [x + 0.4 * W, yb + 0.05 * HH], [x + 0.72 * W, yb + 0.0 * HH], [x + 0.95 * W, yb - 0.07 * HH]]), 5.4 * u, osc); for (let i = -9; i <= 9; i++) p.dot(...R1(x + i * 0.092 * W, yb + (0.058 - 0.0016 * i * i) * HH), 1.6 * u, c); }
      else for (let i = -12; i <= 12; i++) conAlfa(p, 0.65, () => p.stroke(R([[x + i * 0.045 * W, yb - 0.03 * HH], [x + i * 0.075 * W, yb + 0.15 * HH]]), 1.2 * u, '#a8782c'));
    });
    p.poly(R(ala), null, ow * 0.95);
  } else if (S.mechon) mechonD(p, ...R1(x + 1 * u, crown + 3.5 * u), u, S.mechon, ow);
};
/** par de lentes de visión nocturna: tubos oscuros con el cristal verde encendido */
const lentesNoche = (p: Pen, c: P2, dx: number, r: number, u: number, side: boolean) => {
  p.poly(rrect(c[0] - dx - r * 0.7, c[1] - r * 0.62, c[0] + dx + r * 0.7, c[1] + r * 0.62, 3 * u), '#3a3e48', 1.8 * u);
  for (const s of side ? [1] : [-1, 1]) {
    const x = c[0] + s * dx;
    p.ell(x, c[1], r, r, '#2a2d34', 2.2 * u);
    p.ell(x, c[1], r * 0.72, r * 0.72, '#5cf25a', 1.3 * u);
    p.ell(x, c[1] + r * 0.14, r * 0.42, r * 0.42, '#c6ff9a', 0);
    p.dot(x - r * 0.26, c[1] - r * 0.3, r * 0.17, '#ffffff');
  }
};

/** encima de la cara: gafas de visión nocturna puestas y restos de los disfraces */
export const selvaDelante = (p: Pen, o: Outfit, H: Blob, cx: number, hc: number, light: number, ow: number, facing: number, side: boolean) => {
  const S = o.selva;
  if (!S) return;
  const a = H.a, b = H.b, u = (2 * a) / 100, HH = 2 * b, crown = hc - b, x = cx + 7 * u * facing;
  if (S.casco && S.gafasNoche === 'puestas' && !side) {
    p.band([[x, hc - 34 * u], [x, hc - 8 * u]], '#2f323a', 7 * u, 1.6 * u);
    lentesNoche(p, [x, hc - 1 * u], 16 * u, 14.5 * u, u, false);
  }
  if (S.mella) { // el hueco del diente, en la sonrisa abierta
    p.poly(rrect(x - 4.4 * u, hc + 17.2 * u, x + 1.6 * u, hc + 23.4 * u, 1.4 * u), '#5a1e28', 0);
  }
  if (S.disfraz === 'espagueti') { // el cuenco de sombrero y los espaguetis cayendo por la cara
    const hebra = (x0: number, y0: number, l: number, w: number, k: number) => {
      const q: P2[] = [];
      for (let i = 0; i <= 12; i++) q.push([x0 + Math.sin(i * 1.1 + k) * w * u, y0 + (l * i * u) / 12]);
      p.stroke(q, 7.4 * u); p.stroke(q, 4.6 * u, '#ffd98a');
    };
    for (const [k, l] of [[-44, 62], [-34, 40], [-21, 22], [-9, 26], [6, 18], [19, 24], [32, 44], [43, 70]]) hebra(cx + k * u, crown + 10 * u + Math.abs(k) * 0.16 * u, l, 3.4, k);
    const f = suave([[cx - 52 * u, crown + 12 * u], [cx - 47 * u, crown - 14 * u], [cx - 26 * u, crown - 34 * u], [cx, crown - 40 * u], [cx + 26 * u, crown - 34 * u], [cx + 47 * u, crown - 14 * u], [cx + 52 * u, crown + 12 * u]], true, 6);
    p.shadedFill(f, '#4aa2e0', '#2a62a8', light, 52 * u); p.poly(f, null, ow);
    p.stroke(curve([cx - 48 * u, crown - 2 * u], [cx, crown + 5 * u], [cx + 48 * u, crown - 2 * u]), 4 * u, '#ffffff');
    p.band([[cx - 55 * u, crown + 12 * u], [cx + 55 * u, crown + 12 * u]], '#6cc0f4', 7 * u, 2 * u, 'round');
    for (const [q, w, r] of [[-26, 20, 9], [22, 26, 8], [2, 33, 7], [36, 8, 6]]) p.ell(cx + q * u, hc + w * u, r * u, r * 0.72 * u, '#d8362a', 1.3 * u);
    p.ell(cx + 27 * u, crown - 33 * u, 10 * u, 10 * u, '#8a4a2a', 2 * u);
  } else if (S.disfraz === 'tarta') { // la tarta en la cara y el gorro de fiesta
    for (const [q, w, r] of [[-34, 6, 15], [-20, 24, 15], [2, 30, 16], [24, 24, 14], [36, 4, 13], [-8, 14, 8]]) p.ell(cx + q * u, hc + w * u, r * u, r * 0.86 * u, '#fff6ea', 2 * u);
    for (const [q, w, r] of [[-30, 14, 13], [0, 27, 15], [28, 16, 12]]) p.ell(cx + q * u, hc + w * u, r * u, r * 0.8 * u, '#fff6ea', 0);
    for (const [q, w] of [[-22, 27], [12, 33], [32, 12], [-36, 6]]) p.dot(cx + q * u, hc + w * u, 2.4 * u, '#ff5a9a');
    p.ell(cx - 4 * u, hc + 6 * u, 7.4 * u, 7.4 * u, '#e2263a', 2 * u); p.dot(cx - 6.4 * u, hc + 3.6 * u, 1.9 * u, '#ffffff');
  } else if (S.disfraz === 'abeja') {
    for (const s of [-1, 1]) { const q = curve([cx + s * 13 * u, crown + 5 * u], [cx + s * 15 * u, crown - 20 * u], [cx + s * 30 * u, crown - 36 * u]); p.stroke(q, 5 * u); p.stroke(q, 2 * u, '#4a3a52'); p.ell(q[q.length - 1][0], q[q.length - 1][1], 8.4 * u, 8.4 * u, '#ffd23a', 2.2 * u); }
    p.stroke(curve([cx - 46 * u, crown + 20 * u], [cx, crown - 6 * u], [cx + 46 * u, crown + 20 * u]), 5.4 * u);
  } else if (S.disfraz === 'vaquero') { // bigotón pintado con rotulador
    for (const s of [-1, 1]) pincel(p, suave([[x + s * 1 * u, hc + 15 * u], [x + s * 14 * u, hc + 13 * u], [x + s * 25 * u, hc + 17 * u], [x + s * 32 * u, hc + 8 * u]], false, 6), 9 * u, 2 * u, '#2a2230');
  } else if (S.disfraz === 'barro') {
    for (const [q, w, r, g] of [[-34, 14, 11, 20], [30, 18, 12, -16], [-14, -30, 12, 8], [26, -26, 8, 30], [4, 34, 8, 0]]) p.ell(cx + q * u, hc + w * u, r * u, r * 0.62 * u, '#8a5a34', 1.2 * u, 0, 360, g);
  }
  void HH;
};

// ------------------------------------------------------------------------------------------------ cuerpo
/** con el recorte del torso puesto: camuflaje, parches, chaleco con arnés, medallas */
export const selvaTorso = (p: Pen, o: Outfit, cx: number, a: number, chin: number, yb: number, HH: number, u: number, light: number) => {
  const S = o.selva;
  if (!S) return;
  if (S.camu) manchas(p, cx, a, chin - 0.08 * HH, yb + 0.14 * HH, u, S.camu, 3);
  if (S.parches) {
    const j = o.jacket;
    p.stroke([[cx, chin + 0.02 * HH], [cx, yb + 0.1 * HH]], 1.7 * u, shade(j, 0.5));
    for (const s of [-1, 1]) { // bolsillos con tapeta
      const x = cx + s * 0.48 * a, y = chin + 0.36 * HH;
      p.poly(rrect(x - 0.24 * a, y, x + 0.24 * a, y + 0.2 * HH, 2.4 * u), shade(j, 0.9), 1.4 * u);
      p.poly([[x - 0.26 * a, y - 1 * u], [x + 0.26 * a, y - 1 * u], [x + 0.2 * a, y + 0.075 * HH], [x, y + 0.1 * HH], [x - 0.2 * a, y + 0.075 * HH]], mix(j, '#ffffff', 0.1), 1.4 * u);
      p.dot(x, y + 0.045 * HH, 1.7 * u, '#e8c45a');
    }
    const q = cx - 0.36 * a, y = yb - 0.2 * HH, R = (f: P2[]) => rotPts(f, rad(-9), q, y); // remiendo cosido
    p.poly(R([[q - 9 * u, y - 8 * u], [q + 10 * u, y - 7 * u], [q + 9 * u, y + 9 * u], [q - 10 * u, y + 8 * u]]), S.parches, 1.4 * u);
    for (const [x0, y0, x1, y1] of [[-12, -4, -7, -4], [-12, 3, -7, 3], [7, -3, 12, -3], [7, 4, 12, 4], [-4, -11, -4, -5], [4, -11, 4, -5], [-3, 6, -3, 11], [4, 6, 4, 11]]) p.stroke(R([[q + x0 * u, y + y0 * u], [q + x1 * u, y + y1 * u]]), 1.3 * u, '#fff3dc');
    // correa de la mochila cruzada
    p.band([[cx + 0.86 * a, chin - 0.06 * HH], [cx - 0.7 * a, yb + 0.02 * HH]], '#7a4f2c', 6 * u, 1.5 * u);
    p.ell(cx + 0.18 * a, (chin + yb) / 2 - 0.05 * HH, 4.4 * u, 3.6 * u, '#e8c45a', 1.4 * u, 0, 360, -40);
  }
  if (S.arnes) {
    const c = S.arnes, y0 = chin + 0.15 * HH, y1 = yb - 0.24 * HH;
    for (const s of [-1, 1]) p.band([[cx + s * 0.52 * a, chin - 0.12 * HH], [cx + s * 0.47 * a, y0 + 5 * u]], c, 11 * u, 1.6 * u);
    const f = suave([[cx - 0.7 * a, y0], [cx + 0.7 * a, y0], [cx + 0.78 * a, (y0 + y1) / 2], [cx + 0.74 * a, y1], [cx - 0.74 * a, y1], [cx - 0.78 * a, (y0 + y1) / 2]], true, 4);
    p.gradFill(f, c, mul(c, TELA), light); p.poly(f, null, 1.9 * u);
    p.clip(f, () => { for (let y = y0 + 6 * u; y < y1; y += 6.4 * u) { p.stroke([[cx - a, y], [cx + a, y]], 1.6 * u, shade(c, 0.72)); for (let k = -5; k <= 5; k++) p.dot(cx + k * 0.17 * a, y, 0.8 * u, mix(c, '#ffffff', 0.4)); } });
    for (const k of [-0.5, 0, 0.5]) { // cartucheras con su tapa
      const x = cx + k * a, yt = y1 - 0.2 * HH, w = 0.21 * a;
      p.poly(rrect(x - w, yt, x + w, y1 + 1 * u, 2 * u), mix(c, '#ffffff', 0.1), 1.6 * u);
      p.poly(rrect(x - w - 1 * u, yt - 1 * u, x + w + 1 * u, yt + 0.075 * HH, 1.8 * u), mix(c, '#ffffff', 0.22), 1.5 * u);
      p.dot(x, yt + 0.045 * HH, 1.5 * u, '#22242b');
    }
    p.arc(cx, y0 + 8 * u, 6 * u, 8 * u, 0, 360, 5.8 * u); p.arc(cx, y0 + 8 * u, 6 * u, 8 * u, 0, 360, 3.2 * u, '#dfe5ec'); // mosquetón
    p.band([[cx - 1.3 * a, yb - 0.15 * HH], [cx + 1.3 * a, yb - 0.15 * HH]], '#f08a2c', 6.4 * u, 1.7 * u); // cinturón del arnés
    for (const s of [-1, 1]) p.band(curve([cx + s * 0.2 * a, yb - 0.13 * HH], [cx + s * 0.5 * a, yb - 0.02 * HH], [cx + s * 0.95 * a, yb + 0.05 * HH]), '#f08a2c', 5 * u, 1.5 * u);
    p.poly(rrect(cx - 7 * u, yb - 0.15 * HH - 5 * u, cx + 7 * u, yb - 0.15 * HH + 5 * u, 2 * u), '#dfe5ec', 1.6 * u);
    p.poly(rrect(cx - 3.4 * u, yb - 0.15 * HH - 2.2 * u, cx + 3.4 * u, yb - 0.15 * HH + 2.2 * u, 1 * u), '#8d949c', 0.9 * u);
  }
  if (S.medallas) {
    const T = ['#d6293a', '#2456c9', '#f3c33f', '#2f9a5c', '#8a4ae0', '#f0722c', '#22a8b8', '#e84a8a'];
    p.stroke([[cx, chin + 0.1 * HH], [cx, yb + 0.1 * HH]], 1.8 * u, shade(o.jacket, 0.5));
    for (const y of [0.3, 0.48, 0.66, 0.84]) { p.dot(cx, chin + y * HH, 3.4 * u); p.dot(cx, chin + y * HH, 2.5 * u, '#f7cd4e'); }
    for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) { // pasadores de colores
      const x = cx - (0.2 + i * 0.2) * a, y = chin + (0.24 + j * 0.075) * HH, c = T[(i * 3 + j * 5) % 8], d = T[(i * 5 + j * 2 + 3) % 8];
      p.poly([[x - 0.1 * a, y - 0.032 * HH], [x + 0.1 * a, y - 0.032 * HH], [x + 0.1 * a, y + 0.032 * HH], [x - 0.1 * a, y + 0.032 * HH]], c, 1.1 * u);
      p.stroke([[x, y - 0.026 * HH], [x, y + 0.026 * HH]], 2.4 * u, d);
    }
    for (let j = 0; j < 2; j++) for (let i = 0; i < 4; i++) { // medallas colgando, tantas que casi no caben
      const x = cx + (0.17 + i * 0.205) * a, y = chin + (0.2 + j * 0.3 + 0.015 * (i % 2)) * HH, c = T[(i * 3 + j * 2 + 1) % 8];
      p.poly([[x - 3.8 * u, y], [x + 3.8 * u, y], [x + 3 * u, y + 9 * u], [x, y + 12 * u], [x - 3 * u, y + 9 * u]], c, 1.2 * u);
      p.stroke([[x, y + 1 * u], [x, y + 10 * u]], 1.8 * u, '#ffffff');
      p.ell(x, y + 16 * u, 5.4 * u, 5.4 * u, i % 3 === 1 ? '#e3e8f0' : '#f7cd4e', 1.5 * u);
      p.ell(x, y + 16 * u, 2.4 * u, 2.4 * u, i % 3 === 1 ? '#aab4c4' : '#e09a22', 0);
      p.dot(x - 1.8 * u, y + 14 * u, 1.1 * u, '#ffffff');
    }
  }
  if (S.flores) { // blusa del vestido
    const F = S.flores;
    for (let j = 0, n = 0; j < 5; j++) for (let i = -3; i <= 3; i++, n++) florecita(p, cx + (i + (j % 2 ? 0.5 : 0)) * 0.36 * a, chin + (-0.02 + j * 0.12) * HH, 3.4 * u, F[n % 3], '#ffd84a', 0.8 * u);
  }
  if (S.disfraz === 'abeja') { // rayas y su camisita
    for (let k = 0; k < 6; k++) p.band([[cx - 1.3 * a, chin + (0.1 + k * 0.24) * HH], [cx, chin + (0.14 + k * 0.24) * HH], [cx + 1.3 * a, chin + (0.1 + k * 0.24) * HH]], '#2a2230', 0.11 * HH, 0);
  } else if (S.disfraz === 'pato') { // camiseta de rayas marineras
    for (let k = 0; k < 7; k++) p.stroke([[cx - 1.3 * a, chin + (0.02 + k * 0.17) * HH], [cx, chin + (0.055 + k * 0.17) * HH], [cx + 1.3 * a, chin + (0.02 + k * 0.17) * HH]], 0.07 * HH, '#e2453c');
  } else if (S.disfraz === 'vaquero') { // chalequito y estrella
    for (const s of [-1, 1]) p.poly([[cx + s * 0.2 * a, chin - 0.1 * HH], [cx + s * 1.3 * a, chin - 0.1 * HH], [cx + s * 1.3 * a, yb + 0.1 * HH], [cx + s * 0.5 * a, yb + 0.1 * HH], [cx + s * 0.34 * a, chin + 0.4 * HH]], '#8a5a34', 1.7 * u);
    const q: P2[] = [];
    for (let k = 0; k < 10; k++) { const t = -PI / 2 + (k * PI) / 5, r = (k % 2 ? 0.45 : 1) * 10 * u; q.push([cx - 0.66 * a + r * Math.cos(t), chin + 0.32 * HH + r * Math.sin(t)]); }
    p.poly(q, '#f7cd4e', 1.5 * u);
  } else if (S.disfraz === 'barro') {
    for (const [q, w, r] of [[-0.5, 0.3, 13], [0.4, 0.55, 15], [-0.2, 0.75, 12], [0.6, 0.15, 9]]) p.ell(cx + q * a, chin + w * HH, r * u, r * 0.7 * u, '#8a5a34', 1.3 * u);
  } else if (S.disfraz === 'espagueti' || S.disfraz === 'tarta') { // babero
    const f = suave([[cx - 0.52 * a, chin + 0.0 * HH], [cx + 0.52 * a, chin + 0.0 * HH], [cx + 0.62 * a, chin + 0.32 * HH], [cx + 0.34 * a, chin + 0.54 * HH], [cx - 0.34 * a, chin + 0.54 * HH], [cx - 0.62 * a, chin + 0.32 * HH]], true, 5);
    p.poly(f, '#ffffff', 1.8 * u);
    for (const [q, w, r] of [[-0.24, 0.24, 8], [0.26, 0.34, 9], [0, 0.44, 6]]) p.ell(cx + q * a, chin + w * HH, r * u, r * 0.76 * u, S.disfraz === 'tarta' ? '#8a4a2a' : '#d8362a', 0);
  }
};
/** falda del vestido (con su recorte): florecitas y, encima, el delantal */
export const selvaFalda = (p: Pen, o: Outfit, cx: number, a: number, chin: number, yb: number, HH: number, u: number) => {
  const S = o.selva;
  if (!S) return;
  if (S.flores) for (let j = 0, n = 0; chin + (0.34 + j * 0.17) * HH < yb; j++) for (let i = -4; i <= 4; i++, n++) florecita(p, cx + (i + (j % 2 ? 0.5 : 0)) * 0.3 * a, chin + (0.34 + j * 0.17) * HH, 3.8 * u, S.flores[n % 3], '#ffd84a', 0.8 * u);
  if (S.peto) {
    const c = S.peto, y0 = chin + 0.4 * HH, y1 = yb - 0.13 * HH;
    const f = suave([[cx - 0.5 * a, y0], [cx + 0.5 * a, y0], [cx + 0.66 * a, (y0 + y1) / 2], [cx + 0.68 * a, y1 - 6 * u], [cx + 0.4 * a, y1 + 2 * u], [cx, y1 + 4 * u], [cx - 0.4 * a, y1 + 2 * u], [cx - 0.68 * a, y1 - 6 * u], [cx - 0.66 * a, (y0 + y1) / 2]], true, 5);
    p.poly(f, c, 1.8 * u);
    p.clip(f, () => {
      for (const k of [-0.4, 0.05, 0.42]) conAlfa(p, 0.75, () => pincel(p, curve([cx + k * 1.2 * a, y1 + 4 * u], [cx + k * a, (y0 + y1) / 2], [cx + k * 0.8 * a, y0 + 5 * u]), 3 * u, 0.8 * u, shade(c, 0.76)));
      const yp = y0 + 0.26 * HH; // bolsillo con un corazón
      p.poly(rrect(cx - 0.27 * a, yp, cx + 0.27 * a, yp + 0.26 * HH, 4 * u), mix(c, '#e2453c', 0.12), 1.5 * u);
      corazon(p, cx, yp + 0.13 * HH, 6 * u, '#e2453c');
    });
    p.band([[cx - 1.1 * a, y0], [cx, y0 + 3 * u], [cx + 1.1 * a, y0]], c, 6 * u, 1.6 * u);
  }
};
export const corazon = (p: Pen, x: number, y: number, r: number, col: string, ol = 0) => {
  const f = suave([[x, y + 1.05 * r], [x - 0.95 * r, y + 0.1 * r], [x - 0.98 * r, y - 0.6 * r], [x - 0.48 * r, y - 0.86 * r], [x, y - 0.4 * r], [x + 0.48 * r, y - 0.86 * r], [x + 0.98 * r, y - 0.6 * r], [x + 0.95 * r, y + 0.1 * r]], true, 6);
  p.poly(f, col, ol);
};
/** peto del delantal sobre la blusa (con el recorte de la blusa puesto) */
export const selvaPeto = (p: Pen, o: Outfit, cx: number, a: number, chin: number, HH: number, u: number) => {
  const c = o.selva?.peto;
  if (!c) return;
  for (const s of [-1, 1]) p.band([[cx + s * 0.62 * a, chin - 0.1 * HH], [cx + s * 0.46 * a, chin + 0.18 * HH]], c, 6 * u, 1.4 * u);
  p.poly([[cx - 0.56 * a, chin + 0.15 * HH], [cx + 0.56 * a, chin + 0.15 * HH], [cx + 0.64 * a, chin + 0.5 * HH], [cx - 0.64 * a, chin + 0.5 * HH]], c, 1.7 * u);
  p.stroke([[cx - 0.5 * a, chin + 0.19 * HH], [cx + 0.5 * a, chin + 0.19 * HH]], 1.3 * u, '#e2453c');
};
/** por encima de los brazos: charreteras doradas con flecos */
export const selvaHombros = (p: Pen, o: Outfit, cx: number, a: number, chin: number, HH: number, u: number) => {
  const c = o.selva?.charreteras;
  if (!c) return;
  for (const s of [-1, 1]) {
    const x = cx + s * 0.9 * a, y = chin + 0.09 * HH, R = (q: P2[]) => rotPts(q, s * 0.3, x, y);
    for (let k = -4; k <= 4; k++) { const q = R([[x + k * 3 * u, y + 2 * u], [x + k * 3.3 * u, y + (12 - 0.2 * k * k) * u]]); p.stroke(q, 3.8 * u); p.stroke(q, 2.1 * u, k % 2 ? c : mix(c, '#ffffff', 0.35)); }
    p.ell(x, y, 14.5 * u, 6.2 * u, c, 1.9 * u, 0, 360, (s * 0.3 * 180) / PI);
    p.ell(x - 2 * u, y - 1.4 * u, 7 * u, 2 * u, mix(c, '#ffffff', 0.55), 0, 0, 360, (s * 0.3 * 180) / PI);
  }
};
/** flotador de patito en la cintura (delante del cuerpo) y manguitos */
export const selvaCintura = (p: Pen, o: Outfit, cx: number, a: number, yb: number, HH: number, u: number, light: number) => {
  if (o.selva?.disfraz !== 'pato') return;
  const y = yb - 0.13 * HH, w = 1.62 * a, h = 0.25 * HH, c = '#ffd23a';
  const f = suave([[cx - w, y - 0.1 * h], [cx - 0.62 * w, y - 0.32 * h], [cx, y - 0.1 * h], [cx + 0.62 * w, y - 0.32 * h], [cx + w, y - 0.1 * h], [cx + 0.98 * w, y + 0.62 * h], [cx + 0.5 * w, y + 1.12 * h], [cx, y + 1.24 * h], [cx - 0.5 * w, y + 1.12 * h], [cx - 0.98 * w, y + 0.62 * h]], true, 6);
  p.shadedFill(f, c, '#d98a1a', light, w, 0.4);
  p.poly(f, null, 4 * u);
  conAlfa(p, 0.85, () => pincel(p, curve([cx - 0.75 * w, y + 0.12 * h], [cx - 0.3 * w, y + 0.18 * h], [cx + 0.1 * w, y + 0.24 * h]), 2 * u, 6 * u, '#fff6c8'));
  // cabeza del patito
  const X = cx + 0.7 * w, Y = y - 0.62 * h;
  p.band(curve([X - 1 * u, y + 0.2 * h], [X + 3 * u, Y + 9 * u], [X, Y]), c, 15 * u, 2.4 * u);
  p.shadedFill(ellPts(X, Y, 16 * u, 15 * u), c, '#d98a1a', light, 16 * u); p.ell(X, Y, 16 * u, 15 * u, null, 3 * u);
  p.poly(suave([[X + 9 * u, Y - 2 * u], [X + 23 * u, Y - 4 * u], [X + 27 * u, Y + 2 * u], [X + 20 * u, Y + 6 * u], [X + 9 * u, Y + 6 * u]], true, 5), '#f0722c', 2.2 * u);
  p.ell(X + 3 * u, Y - 4 * u, 3.6 * u, 4.4 * u, '#ffffff', 1.4 * u); p.dot(X + 4 * u, Y - 3.6 * u, 2 * u);
};

// ------------------------------------------------------------------------------------------------ objetos en la mano
export type ObjetoSelva = 'alicates' | 'prismaticos' | 'telefono' | 'cafe' | 'album' | 'chancla' | 'bola' | 'estrellita' | 'linterna' | 'sombrero' | 'foto' | 'globito';
export const OBJETOS_SELVA = new Set<string>(['alicates', 'prismaticos', 'telefono', 'cafe', 'album', 'chancla', 'bola', 'estrellita', 'linterna', 'sombrero', 'foto', 'globito']);
/** prismáticos delante de los ojos: dos tubos con la selva reflejada */
export const prismaticos = (p: Pen, cx: number, hc: number, u: number, facing: number, t: number, light: number) => {
  const x = cx + 7 * u * facing, y = hc - 1 * u, m = 3 * u * Math.sin(t * 1.7);
  p.poly(rrect(x - 12 * u, y - 7 * u, x + 12 * u, y + 7 * u, 3 * u), '#2f323a', 2 * u);
  for (const s of [-1, 1]) {
    const q = x + s * 17.5 * u;
    p.shadedFill(ellPts(q, y, 17 * u, 17 * u), '#4a4e58', '#22242b', light, 17 * u); p.ell(q, y, 17 * u, 17 * u, null, 3 * u);
    p.ell(q, y, 12.4 * u, 12.4 * u, '#2f8f5c', 1.8 * u);
    p.clip(ellPts(q, y, 11.4 * u, 11.4 * u), () => {
      p.ell(q + m, y + 11 * u, 17 * u, 9 * u, '#1d5a3c', 0);
      for (const k of [-7, 0, 7]) p.poly([[q + k * u + m, y - 1 * u], [q + (k + 5) * u + m, y + 6 * u], [q + (k - 5) * u + m, y + 6 * u]], '#1d5a3c', 0);
      p.stroke([[q - 9 * u, y - 1 * u], [q + 2 * u, y - 12 * u]], 4.4 * u, '#d6ffe6');
    });
  }
};
/** objeto pequeño en una mano; `s` = lado (1 = derecha de la pantalla), `t` = segundos */
export const objetoSelva = (p: Pen, tipo: ObjetoSelva, x: number, y: number, u: number, t: number, light: number, s: number) => {
  const mano = (r = 6.2, dx = 0, dy = 0) => p.dot(x + dx * u, y + dy * u, r * u);
  if (tipo === 'alicates') {
    const a = rad(-s * 28 + 2 * Math.sin(t * 31)), R = (q: P2[]) => rotPts(q, a, x, y), k = 3 + 2.4 * Math.abs(Math.sin(t * 3.1));
    for (const q of [-1, 1]) {
      p.band(R(curve([x + q * 2 * u, y - 14 * u], [x + q * (7 + k) * u, y + 3 * u], [x + q * (4 + k) * u, y + 20 * u])), '#e2362f', 6 * u, 1.6 * u, 'round');
      p.poly(R(suave([[x + q * 1 * u, y - 12 * u], [x + q * 8 * u, y - 18 * u], [x + q * (5 + 0.7 * k) * u, y - 32 * u], [x + q * (0.6 + 0.6 * k) * u, y - 34 * u], [x + q * 1.4 * u, y - 22 * u]], true, 4)), '#c9d1da', 1.8 * u);
    }
    p.ell(...R([[x, y - 14 * u]])[0], 4.6 * u, 4.6 * u, '#8d949c', 1.6 * u);
    mano(6.6, 0, 4);
  } else if (tipo === 'telefono') { // auricular de los de antes, con su cable en espiral
    const R = (q: P2[]) => rotPts(q, rad(s * 12), x, y);
    const cable: P2[] = [];
    for (let i = 0; i <= 40; i++) { const k = i / 40; cable.push([x + s * (4 + 13 * k) * u + 4.2 * u * Math.sin(k * 44), y + 20 * u + k * 62 * u + 3 * u * Math.cos(k * 44)]); }
    p.stroke(cable, 3.6 * u); p.stroke(cable, 1.6 * u, '#ff7a5a');
    p.band(R(curve([x + s * 2 * u, y - 21 * u], [x + s * 10 * u, y], [x + s * 2 * u, y + 21 * u])), '#e2362f', 9 * u, 2 * u, 'round');
    for (const q of [-1, 1]) p.poly(R(rrect(x - s * 7 * u - 6 * u, y + q * 21 * u - 7.4 * u, x - s * 7 * u + 9 * u, y + q * 21 * u + 7.4 * u, 4 * u)), '#c8261f', 2 * u);
    mano(6.6, s * 5, 1);
  } else if (tipo === 'cafe') {
    const Y = y - 4 * u + 0.8 * u * Math.sin(t * 9);
    p.arc(x + s * 13 * u, Y + 1 * u, 7 * u, 8 * u, 0, 360, 6.4 * u); p.arc(x + s * 13 * u, Y + 1 * u, 7 * u, 8 * u, 0, 360, 3.4 * u, '#ff8a3a');
    const f = rrect(x - 13 * u, Y - 14 * u, x + 13 * u, Y + 16 * u, 4 * u);
    p.shadedFill(f, '#ff8a3a', '#c8561a', light, 16 * u); p.poly(f, null, 2.4 * u);
    p.ell(x, Y - 13 * u, 13 * u, 4 * u, '#5a3420', 2 * u);
    corazon(p, x - 1 * u, Y + 3 * u, 5.6 * u, '#ffffff');
    for (const k of [-5, 4]) { const q: P2[] = []; for (let i = 0; i <= 10; i++) q.push([x + k * u + 2.6 * u * Math.sin(i * 0.9 - t * 6 + k), Y - (19 + i * 2) * u]); conAlfa(p, 0.6, () => p.stroke(q, 2.6 * u, '#ffffff')); }
    mano(6.2, s * 13, 3);
  } else if (tipo === 'album') { // álbum de fotos: el arma secreta
    const R = (q: P2[]) => rotPts(q, rad(s * 7), x, y), Y = y - 20 * u;
    p.poly(R(rrect(x - 25 * u, Y - 30 * u, x + 27 * u, Y + 31 * u, 3 * u)), '#fffdf2', 2 * u);
    const f = R(rrect(x - 28 * u, Y - 33 * u, x + 24 * u, Y + 28 * u, 4 * u));
    p.shadedFill(f, '#e84a8a', '#a82460', light, 36 * u); p.poly(f, null, 2.8 * u);
    p.poly(R([[x - 28 * u, Y - 33 * u], [x - 19 * u, Y - 33 * u], [x - 19 * u, Y + 28 * u], [x - 28 * u, Y + 28 * u]]), '#8a1c4e', 1.8 * u);
    p.poly(R(rrect(x - 13 * u, Y - 22 * u, x + 18 * u, Y + 4 * u, 2 * u)), '#fffdf2', 1.8 * u);
    p.poly(R([[x - 10 * u, Y - 19 * u], [x + 15 * u, Y - 19 * u], [x + 15 * u, Y - 1 * u], [x - 10 * u, Y - 1 * u]]), '#8ad8f4', 0);
    const c = R([[x + 2.5 * u, Y - 8 * u]])[0];
    p.ell(c[0], c[1], 7 * u, 6.6 * u, '#f8f3ee', 1.4 * u); for (const q of [-1, 1]) p.dot(c[0] + q * 2.4 * u, c[1] - 0.6 * u, 0.9 * u);
    p.arc(c[0], c[1] + 0.6 * u, 3 * u, 2.6 * u, 20, 160, 1.1 * u);
    corazon(p, ...R([[x + 2 * u, Y + 16 * u]])[0], 7 * u, '#ffd84a', 1.4 * u);
    mano(6.6, 0, 3);
  } else if (tipo === 'chancla') { // la zapatilla de mamá, por el talón
    const a = rad(s * (16 + 7 * Math.sin(t * 10))), R = (q: P2[]) => rotPts(q, a, x, y);
    const f = R(suave([[x - 7 * u, y + 7 * u], [x + 7 * u, y + 7 * u], [x + 9 * u, y - 14 * u], [x + 13.5 * u, y - 38 * u], [x + 9 * u, y - 54 * u], [x - 2 * u, y - 57 * u], [x - 12 * u, y - 48 * u], [x - 13 * u, y - 30 * u], [x - 9 * u, y - 12 * u]], true, 6));
    p.shadedFill(f, '#36c2d8', '#1a7a94', light, 30 * u); p.poly(f, null, 2.8 * u);
    p.poly(R(suave([[x - 3.6 * u, y + 3 * u], [x + 3.6 * u, y + 3 * u], [x + 6 * u, y - 16 * u], [x + 9.4 * u, y - 38 * u], [x + 5.6 * u, y - 49 * u], [x - 2 * u, y - 51 * u], [x - 8.4 * u, y - 45 * u], [x - 9 * u, y - 30 * u], [x - 5.6 * u, y - 14 * u]], true, 5)), '#8af0f4', 0);
    for (const q of [-1, 1]) p.band(R(curve([x + q * 10 * u, y - 20 * u], [x + q * 7 * u, y - 34 * u], [x + 0.5 * u, y - 45 * u])), '#ff5a9a', 5 * u, 1.6 * u, 'round');
    p.ell(...R([[x + 0.5 * u, y - 44 * u]])[0], 4.4 * u, 4.4 * u, '#ffd84a', 1.6 * u);
    mano(6.6);
  } else if (tipo === 'bola') { // bola de cristal, cogida con dos dedos por la anilla
    const a = rad(5 * Math.sin(t * 2.3)), R = (q: P2[]) => rotPts(q, a, x, y), c = R([[x, y + 25 * u]])[0];
    p.stroke(R([[x, y], [x, y + 9 * u]]), 2 * u, '#f7cd4e');
    p.poly(R(rrect(x - 4.4 * u, y + 7 * u, x + 4.4 * u, y + 13 * u, 1.4 * u)), '#f7cd4e', 1.5 * u);
    p.shadedFill(ellPts(c[0], c[1], 14.5 * u, 14.5 * u), '#ff3a4e', '#a3122e', light, 15 * u); p.ell(c[0], c[1], 14.5 * u, 14.5 * u, null, 2.6 * u);
    p.clip(ellPts(c[0], c[1], 13.4 * u, 13.4 * u), () => { p.stroke(R(curve([x - 16 * u, y + 25 * u], [x, y + 30 * u], [x + 16 * u, y + 25 * u])), 4 * u, '#ffd84a'); for (const k of [-10, -3.4, 3.4, 10]) p.dot(...R([[x + k * u, y + 20 * u]])[0], 1.7 * u, '#ffffff'); });
    p.ell(c[0] - 5.4 * u, c[1] - 6 * u, 3.6 * u, 2.6 * u, '#ffffff', 0, 0, 360, -35);
    mano(6.2, 0, -2);
  } else if (tipo === 'estrellita') {
    const q: P2[] = [], Y = y - 20 * u;
    for (let k = 0; k < 10; k++) { const g = -PI / 2 + (k * PI) / 5 + 0.06 * Math.sin(t * 2.1), r = (k % 2 ? 11 : 25) * u; q.push([x + r * Math.cos(g), Y + r * Math.sin(g)]); }
    p.shadedFill(q, '#ffd23a', '#d98a1a', light, 24 * u); p.poly(q, null, 2.8 * u);
    for (let k = 0; k < 5; k++) p.stroke([[x, Y], [x + 0.8 * (q[2 * k][0] - x), Y + 0.8 * (q[2 * k][1] - Y)]], 1.8 * u, '#fff3b0');
    mano(6.4);
  } else if (tipo === 'linterna') {
    const R = (q: P2[]) => rotPts(q, rad(s * 62), x, y);
    p.poly(R(rrect(x - 5 * u, y - 12 * u, x + 5 * u, y + 14 * u, 2 * u)), '#4a4e58', 1.9 * u);
    p.poly(R([[x - 5 * u, y - 12 * u], [x + 5 * u, y - 12 * u], [x + 9 * u, y - 24 * u], [x - 9 * u, y - 24 * u]]), '#33363f', 1.9 * u);
    p.ell(...R([[x, y - 25 * u]])[0], 9 * u, 3.4 * u, '#fffbe0', 1.6 * u, 0, 360, s * 62);
    mano(6.4);
  } else if (tipo === 'sombrero') { // el sombrero contra el pecho
    const c = '#7f8a45';
    p.poly(suave([[x - 21 * u, y - 4 * u], [x - 18 * u, y - 24 * u], [x, y - 30 * u], [x + 18 * u, y - 24 * u], [x + 21 * u, y - 4 * u]], true, 5), c, 2.4 * u);
    p.band([[x - 20 * u, y - 8 * u], [x + 20 * u, y - 8 * u]], shade(c, 0.6), 5 * u, 1.3 * u);
    for (const [k, g] of [[-12, -30], [2, 6], [13, 36]]) hoja(p, x + k * u, y - 9 * u, 18 * u, 8 * u, g, VERDES[(k + 12) % 6], 1.3 * u);
    p.poly(suave([[x - 38 * u, y + 1 * u], [x - 20 * u, y - 6 * u], [x + 20 * u, y - 6 * u], [x + 38 * u, y + 1 * u], [x + 20 * u, y + 6 * u], [x - 20 * u, y + 6 * u]], true, 5), mix(c, '#ffffff', 0.1), 2.2 * u);
    mano(6.4, 0, 2);
  } else if (tipo === 'foto') { // foto suelta (la cara de niño, pequeña)
    const R = (q: P2[]) => rotPts(q, rad(s * (6 + 3 * Math.sin(t * 2.6))), x, y);
    p.poly(R([[x - 15 * u, y - 36 * u], [x + 15 * u, y - 36 * u], [x + 15 * u, y + 2 * u], [x - 15 * u, y + 2 * u]]), '#fffdf2', 2 * u);
    p.poly(R([[x - 12 * u, y - 33 * u], [x + 12 * u, y - 33 * u], [x + 12 * u, y - 9 * u], [x - 12 * u, y - 9 * u]]), '#8ad8f4', 0);
    const c = R([[x, y - 19 * u]])[0];
    p.ell(c[0], c[1], 8 * u, 7.4 * u, '#f8f3ee', 1.4 * u); for (const q of [-1, 1]) p.dot(c[0] + q * 2.8 * u, c[1], 1 * u);
    mano(6.2, 0, 1);
  } else if (tipo === 'globito') { // globo de helio
    const dx = 5 * Math.sin(t * 1.9), c: P2 = [x + dx * u, y - 92 * u];
    p.stroke(curve([x, y], [x + (dx * 0.2 - 4) * u, y - 40 * u], [c[0], c[1] + 21 * u]), 1.6 * u);
    p.shadedFill(ellPts(c[0], c[1], 18 * u, 21 * u), '#ffcb2e', '#d98a1a', light, 20 * u); p.ell(c[0], c[1], 18 * u, 21 * u, null, 2.6 * u);
    p.poly([[c[0] - 4 * u, c[1] + 25 * u], [c[0], c[1] + 20 * u], [c[0] + 4 * u, c[1] + 25 * u]], '#e0a01c', 1.6 * u);
    p.ell(c[0] - 6 * u, c[1] - 8 * u, 4 * u, 6 * u, '#ffffff', 0, 0, 360, 24);
    mano(6);
  }
};

// ------------------------------------------------------------------------------------------------ dos en un dibujo
/** medidas de un cuerpo de frente y quieto (las de bodyFront, sin balanceo) */
const cuerpo = (o: Outfit, op: FrontOpts) => {
  const B = BUILD[o.build ?? 'adult'], H = headBlob(op.seed ?? 1, B.a, op.facing ?? 0), W = 2 * H.a, HH = 2 * H.b;
  const bot = 975 - B.legs * HH, chin = bot - B.torso * HH;
  return { H, W, HH, u: W / 100, bot, chin, hc: chin - H.b, cadera: bot - 0.12 * HH };
};
/**
 * Dos personajes de frente en la tarjeta ancha (centro en x = 300): `abrazo` = pegados, mejilla con mejilla y los brazos
 * alrededor del otro; `oreja` = el de la derecha se lleva al otro de la oreja. `kB` = tamaño del segundo (sobre sus suelas).
 */
/** media distancia entre los dos (unidades del dibujo) */
export const SEPARA = { abrazo: 138, oreja: 205 };
export const dibujaPareja = (p: Pen, modo: 'abrazo' | 'oreja', A: Outfit, B: Outfit, oa: FrontOpts, ob: FrontOpts, kB: number, t: number) => {
  const g = p.g, light = oa.light ?? -2.2;
  const mecer = Math.sin(t * 2.1), sep = SEPARA[modo];
  const en = (dx: number, k: number, fn: () => void) => { g.save(); g.translate(300 + dx - 300 * k, 975 * (1 - k)); g.scale(k, k); fn(); g.restore(); };
  const ta = modo === 'abrazo' ? 9 + 1.2 * mecer : 19 + 2.4 * mecer, tb = modo === 'abrazo' ? -2.5 + 1.2 * mecer : 5 + 1.5 * mecer;
  const a: FrontOpts = { ...oa, tilt: ta, headTilt: modo === 'abrazo' ? 7 : 15 + 3 * mecer, facing: 1, look: modo === 'abrazo' ? 0.4 : 0.5, arms: undefined, sinBrazos: true };
  const b: FrontOpts = { ...ob, tilt: tb, headTilt: modo === 'abrazo' ? -9 : -3, facing: -1, look: modo === 'abrazo' ? -0.4 : -0.5, arms: undefined, sinBrazos: true };
  const mA = cuerpo(A, a), mB = cuerpo(B, b);
  // punto del cuerpo (en su dibujo) → tarjeta ancha
  const PA = (x: number, y: number): P2 => { const q = rotPts([[x, y]], rad(ta), 300, mA.cadera)[0]; return [q[0] - sep, q[1]]; };
  const PB = (x: number, y: number): P2 => { const q = rotPts([[x, y]], rad(tb), 300, mB.cadera)[0]; return [300 + sep + (q[0] - 300) * kB, 975 + (q[1] - 975) * kB]; };
  const brazo = (s: P2, e: P2, h: P2, w: number, col = INK) => { p.stroke(suave([s, e, h], false, 10), w, col); };
  const u = mA.u, uB = mB.u * kB;
  if (modo === 'abrazo') {
    en(-sep, 1, () => bodyFront(p, A, a));
    en(sep, kB, () => bodyFront(p, B, b));
    p.rot = null;
    const palmada = 5 * u * Math.max(0, Math.sin(t * 9));
    // brazo de A por detrás de los hombros de B: solo asoma la mano
    const m1 = PB(300 + 0.36 * mB.W, mB.chin + 0.24 * mB.HH);
    p.stroke([[m1[0] + 5 * u, m1[1] - 9 * u - palmada], [m1[0], m1[1] - palmada]], 6.4 * u);
    p.dot(m1[0], m1[1] - palmada, 6.8 * u);
    // brazo de B alrededor de la cintura de A, por delante
    const s2 = PB(300 + 0.27 * mB.W, mB.chin + 0.12 * mB.HH), h2 = PA(300 + 0.02 * mA.W, mA.chin + 0.62 * mA.HH);
    brazo(s2, [(s2[0] + h2[0]) / 2 + 0.2 * mB.W * kB, Math.max(s2[1], h2[1]) + 0.2 * mB.HH * kB], h2, 6.4 * uB);
    p.dot(h2[0], h2[1], 6.8 * uB);
    // y el otro brazo de A, hasta la espalda de B
    const s3 = PA(300 - 0.27 * mA.W, mA.chin + 0.12 * mA.HH), h3 = PB(300 - 0.12 * mB.W, mB.chin + 0.36 * mB.HH);
    brazo(s3, [s3[0] + 0.12 * mA.W, s3[1] + 0.42 * mA.HH], [h3[0], h3[1] + palmada * 0.6], 6.4 * u);
    p.dot(h3[0], h3[1] + palmada * 0.6, 6.8 * u);
  } else {
    en(-sep, 1, () => bodyFront(p, A, a));
    // aspavientos: una mano hacia la oreja, la otra al aire
    p.rot = null;
    const oreja0 = rotPts([[300 + 1.12 * mA.H.a, mA.hc + 0.05 * mA.H.b]], rad(a.headTilt!), 300, mA.chin)[0], or = PA(oreja0[0], oreja0[1]);
    const s1 = PA(300 + 0.3 * mA.W, mA.chin + 0.12 * mA.HH), s0 = PA(300 - 0.3 * mA.W, mA.chin + 0.12 * mA.HH), v = Math.sin(t * 11);
    brazo(s0, [s0[0] - 0.5 * mA.W, s0[1] + 0.12 * mA.HH], [s0[0] - (0.72 + 0.05 * v) * mA.W, s0[1] - (0.34 + 0.12 * v) * mA.HH], 6.4 * u);
    p.dot(s0[0] - (0.72 + 0.05 * v) * mA.W, s0[1] - (0.34 + 0.12 * v) * mA.HH, 6.8 * u);
    const m1: P2 = [or[0] + 0.02 * mA.W, or[1] + 0.46 * mA.HH + 5 * u * v];
    brazo(s1, [s1[0] + 0.36 * mA.W, s1[1] + 0.22 * mA.HH], m1, 6.4 * u);
    p.dot(m1[0], m1[1], 6.8 * u);
    en(sep, kB, () => bodyFront(p, B, b));
    p.rot = null;
    // la oreja estirada y la mano que tira
    const tira: P2 = [or[0] + (25 + 3 * mecer) * u, or[1] - 5 * u], sk = A.skin ?? '#ffe2c2';
    const f = suave([[or[0] - 9 * u, or[1] - 11 * u], [or[0] + 9 * u, or[1] - 11 * u], [tira[0], tira[1] - 6 * u], [tira[0] + 5 * u, tira[1]], [tira[0], tira[1] + 6 * u], [or[0] + 7 * u, or[1] + 10 * u], [or[0] - 9 * u, or[1] + 11 * u]], true, 6);
    p.poly(f, sk, 0);
    p.clip(f, () => {
      for (const [k, r, c] of [[0.42, 19, 0.35], [0.62, 16, 0.5], [0.85, 14, 0.75]] as const) conAlfa(p, c, () => p.ell(or[0] + (tira[0] - or[0]) * k + 4 * u, or[1] + (tira[1] - or[1]) * k + 1 * u, r * u, 13 * u, '#ff8a7a', 0));
      p.stroke(suave([[or[0] + 3 * u, or[1] - 5 * u], [or[0] + 13 * u, or[1] - 3 * u], [or[0] + 10 * u, or[1] + 4 * u]], false, 6), 2 * u, '#b0604e');
    });
    p.poly(f, null, 4.2 * u);
    p.poly(suave([[or[0] - 14 * u, or[1] - 9 * u], [or[0] - 5 * u, or[1] - 8.4 * u], [or[0] - 5 * u, or[1] + 8 * u], [or[0] - 14 * u, or[1] + 9 * u]], true, 4), sk, 0);
    const sB = PB(300 - 0.28 * mB.W, mB.chin + 0.12 * mB.HH), sb2 = PB(300 + 0.3 * mB.W, mB.chin + 0.14 * mB.HH);
    brazo(sB, [(sB[0] + tira[0]) / 2 + 4 * u, Math.max(sB[1], tira[1]) + 0.2 * mB.HH * kB], tira, 6.4 * uB);
    p.dot(tira[0], tira[1], 7.4 * uB);
    // la otra, en la cadera
    brazo(sb2, PB(300 + 0.62 * mB.W, mB.chin + 0.5 * mB.HH), PB(300 + 0.33 * mB.W, mB.chin + 0.76 * mB.HH), 6.4 * uB);
    p.dot(...PB(300 + 0.33 * mB.W, mB.chin + 0.76 * mB.HH), 6.6 * uB);
  }
};
