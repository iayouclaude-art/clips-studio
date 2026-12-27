// Ropa y objetos del vídeo 19 (el billete chivato de Róterdam): ladrón de tebeo (gorro de lana, antifaz, camiseta de rayas), uniforme de la
// hamburguesería (visera, auriculares con micrófono, peto), chaleco de la policía holandesa, gorro de ducha y el brillo de la pintura
// invisible con la luz morada. Mismo estilo que feria.ts: tela con luz y sombra pintadas y contorno ciruela.
import { INK, conAlfa, curve, mix, mul, pincel, rad, rotPts, shade, suave, type Blob, type Outfit, type P2, type Pen } from './toon';

type C3 = [number, number, number];
const LANA: C3 = [0.6, 0.58, 0.7], TELA: C3 = [0.72, 0.68, 0.8];
const PI = Math.PI;
const az = (i: number, j: number) => { const v = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return v - Math.floor(v); };

export interface Atraco {
  /** antifaz de ladrón (color): con agujeros grandes, para que se lean los ojos */
  antifaz?: string;
  /** gorro de lana: punto y vuelta */
  lana?: [string, string];
  /** camiseta de rayas horizontales (color de la raya) */
  rayasH?: string;
  /** visera de la hamburguesería: tela y ribete; auriculares con micrófono (color) */
  visera?: [string, string];
  micro?: string;
  /** peto con hamburguesa bordada (tela y ribete) y chapa con el nombre */
  peto?: [string, string];
  /** chaleco de policía: tela y franja reflectante */
  chalecop?: [string, string];
  /** gorra de plato de policía: tela y franja */
  plato?: [string, string];
  /** gorro de ducha de lunares: tela y lunar */
  ducha?: [string, string];
  /** pintura invisible que brilla con la luz morada: 0..1 */
  brilla?: number;
  /** estrella de árbol de Navidad en lo alto de la cabeza */
  estrella?: boolean;
}

/** colores de la pintura cuando le da la luz morada: vivos y saturados a propósito, son los que `uNeon` enciende (cardshade.ts) */
export const NEON = ['#4dff3a', '#c8ff1e', '#2dffb0', '#4dff3a', '#ffe81e'] as const;

const sag = (x: number, y: number, w: number, s: number, n = 14): P2[] => { const o: P2[] = []; for (let i = 0; i <= n; i++) { const t = (2 * i) / n - 1; o.push([x + w * t, y + s * (1 - t * t)]); } return o; };
const estrella = (x: number, y: number, r: number, giro = 0, k = 0.46): P2[] => Array.from({ length: 10 }, (_, i): P2 => { const a = rad(giro) - PI / 2 + (i * PI) / 5, q = i % 2 ? r * k : r; return [x + q * Math.cos(a), y + q * Math.sin(a)]; });

/** hamburguesita bordada o de verdad: k = medio ancho en píxeles */
export const hamburguesita = (p: Pen, x: number, y: number, k: number, lw: number, light = -1) => {
  p.poly(suave([[x - 0.92 * k, y + 0.36 * k], [x + 0.92 * k, y + 0.36 * k], [x + 0.84 * k, y + 0.68 * k], [x - 0.84 * k, y + 0.68 * k]], true, 4), '#e09a3c', lw);
  p.poly(suave([[x - 0.98 * k, y + 0.12 * k], [x + 0.98 * k, y + 0.12 * k], [x + 0.95 * k, y + 0.38 * k], [x - 0.95 * k, y + 0.38 * k]], true, 4), '#7a3a1c', lw);
  p.poly([[x - 0.98 * k, y + 0.08 * k], [x + 0.98 * k, y + 0.08 * k], [x + 0.66 * k, y + 0.3 * k], [x + 0.36 * k, y + 0.1 * k], [x + 0.02 * k, y + 0.34 * k], [x - 0.3 * k, y + 0.1 * k], [x - 0.62 * k, y + 0.26 * k]], '#ffcf2e', lw * 0.8);
  const l: P2[] = [];
  for (let i = 0; i <= 12; i++) l.push([x + (-1.06 + (2.12 * i) / 12) * k, y + (i % 2 ? 0.14 : -0.02) * k]);
  p.poly(suave([...l, [x + 1.0 * k, y - 0.14 * k], [x - 1.0 * k, y - 0.14 * k]], true, 3), '#6ccb3c', lw * 0.8);
  const pan = suave([[x - 1.0 * k, y - 0.08 * k], [x - 0.94 * k, y - 0.42 * k], [x - 0.56 * k, y - 0.74 * k], [x, y - 0.84 * k], [x + 0.56 * k, y - 0.74 * k], [x + 0.94 * k, y - 0.42 * k], [x + 1.0 * k, y - 0.08 * k]], true, 5);
  p.shadedFill(pan, '#f0a838', '#c06a1c', light, k);
  p.poly(pan, null, lw);
  for (const [i, j] of [[-0.5, -0.42], [-0.16, -0.62], [0.2, -0.4], [0.5, -0.5], [-0.14, -0.28], [0.62, -0.22], [-0.72, -0.2]]) p.ell(x + i * k, y + j * k, 0.085 * k, 0.05 * k, '#fff2cc', 0, 0, 360, 24);
};

// ------------------------------------------------------------------------------------------------ cabeza
/** hasta dónde pueden subir las cejas (u) con cada sombrero */
export const frenteAtraco = (o: Outfit): number | undefined => {
  const S = o.atraco;
  return !S ? undefined : S.lana || S.ducha ? 17 : S.visera || S.plato ? 18 : undefined;
};

/** antifaz: va encima de la cabeza y debajo de los ojos */
export const atracoAntifaz = (p: Pen, o: Outfit, hp: P2[], H: Blob, cx: number, hc: number, facing: number, side: boolean) => {
  const S = o.atraco;
  if (!S?.antifaz) return;
  const c = S.antifaz, W = 2 * H.a, u = W / 100, piel = o.skin ?? '#f8f3ee';
  p.clip(hp, () => {
    if (side) {
      const x = cx + 27 * u;
      p.poly(suave([[cx - 1.1 * H.a, hc - 9 * u], [cx - 4 * u, hc - 12 * u], [x - 14 * u, hc - 20 * u], [x + 8 * u, hc - 21 * u], [x + 30 * u, hc - 15 * u], [x + 30 * u, hc + 10 * u], [x + 14 * u, hc + 13 * u], [x + 2 * u, hc + 16 * u], [x - 16 * u, hc + 13 * u], [cx - 4 * u, hc + 3 * u], [cx - 1.1 * H.a, hc + 3 * u]], true, 5), c, 1.6 * u);
      p.ell(x, hc - 1.4 * u, 11.4 * u, 13 * u, piel, 1.2 * u);
      return;
    }
    const x = cx + 7 * u * facing;
    p.poly(suave([[cx - 1.06 * H.a, hc - 8 * u], [x - 30 * u, hc - 17 * u], [x - 13 * u, hc - 22 * u], [x, hc - 13 * u], [x + 13 * u, hc - 22 * u], [x + 30 * u, hc - 17 * u], [cx + 1.06 * H.a, hc - 8 * u], [cx + 1.06 * H.a, hc + 4 * u], [x + 30 * u, hc + 9 * u], [x + 14 * u, hc + 15.5 * u], [x + 3 * u, hc + 9.5 * u], [x - 3 * u, hc + 9.5 * u], [x - 14 * u, hc + 15.5 * u], [x - 30 * u, hc + 9 * u], [cx - 1.06 * H.a, hc + 4 * u]], true, 5), c, 1.6 * u);
    conAlfa(p, 0.55, () => { for (const s of [-1, 1]) pincel(p, curve([x + s * 4 * u, hc - 15.4 * u], [x + s * 14 * u, hc - 20 * u], [x + s * 28 * u, hc - 15.6 * u]), 0.8 * u, 1.9 * u, mix(c, '#ffffff', 0.55)); });
    for (const s of [-1, 1]) p.ell(x + s * 13 * u, hc - 1.4 * u, 11.2 * u, 13 * u, piel, 1.2 * u);
  });
};

/** gorros, viseras y auriculares */
export const atracoSombrero = (p: Pen, o: Outfit, H: Blob, cx: number, hc: number, light: number, ow: number, facing: number, side: boolean) => {
  const S = o.atraco;
  if (!S) return;
  const W = 2 * H.a, HH = 2 * H.b, u = W / 100, crown = hc - H.b, x = cx + (side ? 3 * u : 2 * u * facing);
  const R = (q: P2[]) => rotPts(q, H.rot, cx, hc), R1 = (a: number, b: number): P2 => R([[a, b]])[0];
  const casquete = (yb: number, w: number, h: number): P2[] => suave([[x - w * W, yb + 0.03 * HH], [x - w * 1.02 * W, yb - 0.36 * h], [x - 0.84 * w * W, yb - 0.74 * h], [x - 0.42 * w * W, yb - 0.97 * h], [x, yb - 1.02 * h], [x + 0.42 * w * W, yb - 0.97 * h], [x + 0.84 * w * W, yb - 0.74 * h], [x + w * 1.02 * W, yb - 0.36 * h], [x + w * W, yb + 0.03 * HH]], true, 5);
  if (S.lana) {
    const [c, v] = S.lana, yb = crown + 0.235 * HH, w = side ? 0.49 : 0.5, h = 0.335 * HH;
    const f = casquete(yb, w, h);
    p.shadedFill(R(f), c, mul(c, LANA), light, 0.55 * W, 0.4);
    p.clip(R(f), () => {
      for (let i = -7; i <= 7; i++) conAlfa(p, 0.5, () => p.stroke(R(curve([x + i * 0.024 * W, yb - 1.0 * h], [x + i * 0.06 * W, yb - 0.7 * h], [x + i * 0.076 * W, yb + 0.05 * HH])), 1.8 * u, shade(c, 0.55)));
      for (let i = -6; i <= 6; i++) for (let j = 0; j < 7; j++) conAlfa(p, 0.35, () => p.stroke(R([[x + (i + 0.5) * 0.073 * W - 1.8 * u, yb - (0.12 + 0.13 * j) * h], [x + (i + 0.5) * 0.073 * W, yb - (0.06 + 0.13 * j) * h], [x + (i + 0.5) * 0.073 * W + 1.8 * u, yb - (0.12 + 0.13 * j) * h]]), 1.1 * u, mix(c, '#ffffff', 0.5)));
      conAlfa(p, 0.4, () => pincel(p, R(curve([x - 0.36 * W, yb - 0.3 * h], [x - 0.28 * W, yb - 0.72 * h], [x - 0.06 * W, yb - 0.92 * h])), 1.4 * u, 4.6 * u, mix(c, '#ffffff', 0.6)));
    });
    p.poly(R(f), null, ow);
    const b = [...sag(x, yb + 0.045 * HH, w * 1.045 * W, 3.6 * u), ...sag(x, yb - 0.115 * HH, w * 1.045 * W, 3.6 * u).reverse()];
    p.shadedFill(R(b), v, mul(v, LANA), light, 0.55 * W, 0.4);
    p.clip(R(b), () => { for (let i = -10; i <= 10; i++) p.stroke(R([[x + i * 0.05 * W, yb - 0.13 * HH], [x + i * 0.0505 * W, yb + 0.1 * HH]]), 1.7 * u, shade(v, 0.56)); });
    p.poly(R(b), null, ow * 0.85);
  }
  if (S.ducha) {
    const [c, l] = S.ducha, yb = crown + 0.2 * HH, w = side ? 0.56 : 0.6, h = 0.46 * HH;
    const f = casquete(yb, w, h);
    p.shadedFill(R(f), c, mul(c, TELA), light, 0.6 * W, 0.4);
    p.clip(R(f), () => {
      for (let i = 0; i < 17; i++) p.ell(...R1(x + (az(i, 3) - 0.5) * 1.16 * W, yb - az(i, 7) * 0.98 * h), 4.6 * u, 4.6 * u, l, 0);
      conAlfa(p, 0.7, () => pincel(p, R(curve([x - 0.46 * W, yb - 0.36 * h], [x - 0.36 * W, yb - 0.72 * h], [x - 0.1 * W, yb - 0.92 * h])), 1.6 * u, 5 * u, '#ffffff'));
    });
    p.poly(R(f), null, ow);
    const fr: P2[] = [];
    for (let i = 0; i <= 22; i++) { const t = -1 + (2 * i) / 22; fr.push([x + t * w * 1.05 * W, yb + (i % 2 ? 0.075 : 0.035) * HH + 2 * u * (1 - t * t)]); }
    for (let i = 22; i >= 0; i--) { const t = -1 + (2 * i) / 22; fr.push([x + t * w * 1.0 * W, yb - 0.045 * HH + 3 * u * (1 - t * t)]); }
    p.poly(R(suave(fr, true, 2)), mix(c, '#ffffff', 0.35), ow * 0.75);
  }
  if (S.visera) {
    const [c, r] = S.visera, yb = crown + 0.205 * HH, w = side ? 0.49 : 0.5, h = 0.345 * HH;
    const f = suave([[x - w * W, yb + 0.02 * HH], [x - w * 1.02 * W, yb - 0.4 * h], [x - 0.86 * w * W, yb - 0.86 * h], [x - 0.4 * w * W, yb - 1.0 * h], [x + 0.4 * w * W, yb - 1.0 * h], [x + 0.86 * w * W, yb - 0.86 * h], [x + w * 1.02 * W, yb - 0.4 * h], [x + w * W, yb + 0.02 * HH]], true, 5);
    p.shadedFill(R(f), c, mul(c, TELA), light, 0.55 * W, 0.4);
    p.clip(R(f), () => {
      for (const k of [-0.27, 0.27]) p.band(R(curve([x + k * W, yb + 0.02 * HH], [x + k * 1.04 * W, yb - 0.5 * h], [x + k * 0.74 * W, yb - 1.04 * h])), r, 4.4 * u, 0);
      conAlfa(p, 0.5, () => pincel(p, R(curve([x - 0.42 * W, yb - 0.32 * h], [x - 0.35 * W, yb - 0.7 * h], [x - 0.2 * W, yb - 0.9 * h])), 1.4 * u, 4.4 * u, '#ffffff'));
    });
    p.poly(R(f), null, ow);
    const e = R1(x + (side ? 0.24 : 0.02 * facing) * W, yb - 0.56 * h);
    p.ell(...e, 13 * u, 12.4 * u, '#fff6e4', 1.7 * u);
    hamburguesita(p, e[0], e[1] + 0.6 * u, 8.6 * u, 1.2 * u);
    const v = side
      ? suave([[x + 0.06 * W, yb - 0.02 * HH], [x + 0.46 * W, yb - 0.05 * HH], [x + 0.82 * W, yb + 0.035 * HH], [x + 0.8 * W, yb + 0.09 * HH], [x + 0.42 * W, yb + 0.06 * HH], [x + 0.06 * W, yb + 0.055 * HH]], true, 5)
      : suave([[x - 0.49 * W, yb - 0.02 * HH], [x, yb - 0.05 * HH], [x + 0.49 * W, yb - 0.02 * HH], [x + 0.53 * W, yb + 0.08 * HH], [x + 0.27 * W, yb + 0.095 * HH], [x, yb + 0.1 * HH], [x - 0.27 * W, yb + 0.095 * HH], [x - 0.53 * W, yb + 0.08 * HH]], true, 5);
    p.gradFill(R(v), mix(c, '#ffffff', 0.08), mul(c, [0.62, 0.6, 0.7]), light, 0.35);
    p.poly(R(v), null, ow * 0.9);
    conAlfa(p, 0.9, () => p.stroke(R(side ? [[x + 0.12 * W, yb + 0.032 * HH], [x + 0.44 * W, yb + 0.036 * HH], [x + 0.78 * W, yb + 0.068 * HH]] : sag(x, yb + 0.056 * HH, 0.48 * W, 1.6 * u)), 1.6 * u, r));
  }
  if (S.plato) {
    const [c, b] = S.plato, yb = crown + 0.165 * HH, w = side ? 0.5 : 0.51;
    const t = suave([[x - 0.45 * W, yb - 0.1 * HH], [x - 0.68 * W, yb - 0.24 * HH], [x - 0.6 * W, yb - 0.345 * HH], [x - 0.26 * W, yb - 0.41 * HH], [x + 0.02 * W, yb - 0.44 * HH], [x + 0.3 * W, yb - 0.41 * HH], [x + 0.64 * W, yb - 0.345 * HH], [x + 0.7 * W, yb - 0.24 * HH], [x + 0.45 * W, yb - 0.1 * HH]], true, 5);
    p.shadedFill(R(t), c, mul(c, TELA), light, 0.7 * W, 0.4);
    p.clip(R(t), () => { conAlfa(p, 0.45, () => pincel(p, R(curve([x - 0.56 * W, yb - 0.27 * HH], [x - 0.3 * W, yb - 0.37 * HH], [x + 0.06 * W, yb - 0.4 * HH])), 1.4 * u, 4 * u, mix(c, '#ffffff', 0.7))); p.stroke(R(sag(x, yb - 0.215 * HH, 0.69 * W, 6 * u)), 1.5 * u, shade(c, 0.5)); });
    p.poly(R(t), null, ow);
    const f: P2[] = [...sag(x, yb + 0.03 * HH, w * W, 3.4 * u), ...sag(x, yb - 0.135 * HH, w * 0.97 * W, 3.4 * u).reverse()];
    p.poly(R(f), c, ow * 0.85);
    p.clip(R(f), () => { p.stroke(R(sag(x, yb - 0.05 * HH, w * W, 3.4 * u)), 6.4 * u, b); });
    const e = R1(x + (side ? 0.3 : 0.01 * facing) * W, yb - 0.2 * HH);
    p.poly(estrella(e[0], e[1], 12.6 * u, 0, 0.62), '#ffd23c', 1.8 * u);
    p.ell(e[0], e[1], 4.4 * u, 4.4 * u, '#fff0b0', 1.2 * u);
    const v = side
      ? suave([[x + 0.08 * W, yb + 0.0 * HH], [x + 0.5 * W, yb - 0.02 * HH], [x + 0.76 * W, yb + 0.075 * HH], [x + 0.7 * W, yb + 0.125 * HH], [x + 0.4 * W, yb + 0.07 * HH], [x + 0.08 * W, yb + 0.06 * HH]], true, 5)
      : suave([[x - 0.47 * W, yb + 0.0 * HH], [x, yb + 0.03 * HH], [x + 0.47 * W, yb + 0.0 * HH], [x + 0.45 * W, yb + 0.095 * HH], [x + 0.24 * W, yb + 0.125 * HH], [x, yb + 0.135 * HH], [x - 0.24 * W, yb + 0.125 * HH], [x - 0.45 * W, yb + 0.095 * HH]], true, 5);
    p.poly(R(v), '#20182c', ow * 0.85);
    conAlfa(p, 0.75, () => pincel(p, R(side ? curve([x + 0.24 * W, yb + 0.03 * HH], [x + 0.46 * W, yb + 0.03 * HH], [x + 0.64 * W, yb + 0.075 * HH]) : curve([x - 0.34 * W, yb + 0.055 * HH], [x - 0.16 * W, yb + 0.082 * HH], [x + 0.06 * W, yb + 0.09 * HH])), 1 * u, 2.6 * u, '#a8a0c8'));
  }
  if (S.micro) {
    const c = S.micro, k = side ? 1 : facing < 0 ? -1 : 1, ex = side ? cx - 0.1 * W : cx - k * 0.99 * H.a, ey = hc + 0.02 * HH;
    if (!side) { const a: P2[] = []; for (let i = 0; i <= 26; i++) { const t = PI + (i / 26) * PI; a.push([cx + 1.5 * u * facing + (H.a + 4 * u) * Math.cos(t), hc + 1 * u + (H.b + (S.visera ? 15 : 5) * u) * Math.sin(t)]); } if (!S.visera) p.band(a, c, 4.4 * u, 1.6 * u, 'round'); }
    p.ell(ex, ey, 8.4 * u, 11.4 * u, c, 1.9 * u);
    p.ell(ex, ey, 4.4 * u, 6.6 * u, mix(c, '#ffffff', 0.4), 1.1 * u);
    const m: P2 = side ? [cx + 0.34 * W, hc + 0.31 * HH] : [cx - k * 0.21 * W + 8 * u * facing, hc + 0.315 * HH];
    p.stroke(curve([ex, ey + 9 * u], [(ex + m[0]) / 2 - k * 5 * u, m[1] + 3 * u], m, 12), 4 * u, INK);
    p.stroke(curve([ex, ey + 9 * u], [(ex + m[0]) / 2 - k * 5 * u, m[1] + 3 * u], m, 12), 1.8 * u, mix(c, '#ffffff', 0.3));
    p.ell(m[0], m[1], 4.4 * u, 3.8 * u, '#3a2c4a', 1.3 * u);
  }
  if (S.estrella) {
    const q = R1(cx + (side ? 0 : 1.4 * u * facing), crown - (S.lana ? 0.24 : 0.12) * HH);
    p.poly(estrella(q[0], q[1], 30 * u, 6, 0.5), '#ffe81e', 2.4 * u);
    p.poly(estrella(q[0], q[1], 19 * u, 6, 0.5), '#fff8a0', 0);
  }
};

/** pintura que brilla en la cara y el gorro: salpicaduras y un par de regueros; siempre las mismas para el mismo personaje */
export const atracoCara = (p: Pen, o: Outfit, H: Blob, cx: number, hc: number, side: boolean) => {
  const k = o.atraco?.brilla ?? 0;
  if (k <= 0) return;
  const u = (2 * H.a) / 100;
  const P: [number, number, number][] = [[-40, -34, 5], [-26, -46, 6.4], [-6, -52, 5], [14, -47, 7], [33, -38, 5], [43, -14, 4.4], [-45, -8, 5.4], [-36, 16, 4], [40, 14, 5.4], [-20, 34, 5], [25, 34, 4.4], [2, 40, 3.6], [-31, -22, 2.6], [22, -30, 3], [-12, -38, 2.8], [34, 28, 2.6], [-42, 26, 2.8], [6, -36, 2.4]];
  P.forEach(([x, y, r], i) => {
    if (side && x < -30) return;
    const c = NEON[i % NEON.length], q = r * u * (0.55 + 0.45 * k);
    conAlfa(p, k, () => {
      p.ell(cx + x * u, hc + y * u, q, q * (0.86 + 0.24 * az(i, 2)), c, 0);
      if (r > 5) for (let j = 0; j < 4; j++) p.dot(cx + (x + 9 * Math.cos(j * 1.7 + i)) * u, hc + (y + 8 * Math.sin(j * 1.7 + i)) * u, 1.3 * u, c);
      if (i % 4 === 1) p.band([[cx + x * u, hc + y * u], [cx + (x + 0.6) * u, hc + (y + 13) * u]], c, 3.2 * u, 0, 'round');
    });
  });
};

// ------------------------------------------------------------------------------------------------ cuerpo (con el recorte del torso puesto)
export const atracoTorso = (p: Pen, o: Outfit, cx: number, a: number, chin: number, yb: number, HH: number, u: number, light: number) => {
  const S = o.atraco;
  if (!S) return;
  if (S.rayasH) for (let j = 0; j < 9; j++) p.stroke(sag(cx, chin + (0.06 + 0.165 * j) * HH, 1.5 * a, 0.06 * HH), 0.078 * HH, S.rayasH);
  if (S.rayasH) p.poly(suave([[cx - 0.5 * a, chin - 0.12 * HH], [cx + 0.5 * a, chin - 0.12 * HH], [cx + 0.42 * a, chin + 0.06 * HH], [cx, chin + 0.11 * HH], [cx - 0.42 * a, chin + 0.06 * HH]], true, 4), mix(S.rayasH, '#ffffff', 0.12), 1.6 * u);
  if (S.peto) {
    const [c, r] = S.peto, y0 = chin + 0.16 * HH;
    for (const s of [-1, 1]) p.band([[cx + s * 0.34 * a, chin - 0.1 * HH], [cx + s * 0.5 * a, y0 + 0.03 * HH]], r, 0.13 * a, 1.4 * u);
    const f = suave([[cx - 0.6 * a, y0], [cx + 0.6 * a, y0], [cx + 0.72 * a, chin + 0.46 * HH], [cx + 1.02 * a, chin + 0.62 * HH], [cx + 1.1 * a, yb + 0.3 * HH], [cx - 1.1 * a, yb + 0.3 * HH], [cx - 1.02 * a, chin + 0.62 * HH], [cx - 0.72 * a, chin + 0.46 * HH]], true, 2);
    p.shadedFill(f, c, mul(c, TELA), light, a);
    p.poly(f, null, 1.9 * u);
    conAlfa(p, 0.95, () => p.stroke([[cx - 0.54 * a, y0 + 0.035 * HH], [cx + 0.54 * a, y0 + 0.035 * HH]], 2 * u, r));
    p.ell(cx - 0.02 * a, chin + 0.43 * HH, 0.36 * a, 0.36 * a, '#fff6e4', 1.6 * u);
    hamburguesita(p, cx - 0.02 * a, chin + 0.435 * HH, 0.245 * a, 1.2 * u, light);
    p.poly([[cx - 0.66 * a, yb - 0.09 * HH], [cx + 0.66 * a, yb - 0.09 * HH], [cx + 0.6 * a, yb + 0.2 * HH], [cx - 0.6 * a, yb + 0.2 * HH]], mix(c, '#000000', 0.08), 1.5 * u);
  }
  if (S.chalecop) {
    const [c, r] = S.chalecop;
    const f: P2[] = [[cx - 1.2 * a, chin + 0.0 * HH], [cx - 0.42 * a, chin - 0.1 * HH], [cx, chin + 0.2 * HH], [cx + 0.42 * a, chin - 0.1 * HH], [cx + 1.2 * a, chin + 0.0 * HH], [cx + 1.2 * a, yb + 0.3 * HH], [cx - 1.2 * a, yb + 0.3 * HH]];
    p.shadedFill(f, c, mul(c, TELA), light, a);
    p.poly(f, null, 1.8 * u);
    for (const y of [0.4, 0.56]) { p.band(sag(cx, chin + y * HH, 1.3 * a, 0.045 * HH), r, 0.085 * HH, 1.2 * u); }
    p.stroke([[cx, chin + 0.2 * HH], [cx, yb + 0.2 * HH]], 1.9 * u, INK);
    // placa, emisora al hombro y cinturón
    p.poly(estrella(cx + 0.52 * a, chin + 0.235 * HH, 0.17 * a, 0, 0.6), '#ffd23c', 1.4 * u);
    p.poly([[cx - 0.74 * a, chin + 0.06 * HH], [cx - 0.46 * a, chin + 0.06 * HH], [cx - 0.46 * a, chin + 0.3 * HH], [cx - 0.74 * a, chin + 0.3 * HH]], '#241c30', 1.4 * u);
    p.stroke([[cx - 0.66 * a, chin + 0.06 * HH], [cx - 0.68 * a, chin - 0.1 * HH]], 2.4 * u, '#241c30');
    p.dot(cx - 0.6 * a, chin + 0.12 * HH, 1.8 * u, '#ff4a3a');
    p.band([[cx - 1.3 * a, yb - 0.05 * HH], [cx + 1.3 * a, yb - 0.05 * HH]], '#241c30', 0.13 * HH, 1.4 * u);
    p.poly([[cx - 0.14 * a, yb - 0.11 * HH], [cx + 0.14 * a, yb - 0.11 * HH], [cx + 0.14 * a, yb + 0.01 * HH], [cx - 0.14 * a, yb + 0.01 * HH]], '#d8d4e0', 1.3 * u);
  }
  if (S.brilla) {
    const k = S.brilla;
    for (let i = 0; i < 26; i++) {
      const x = cx + (az(i, 11) - 0.5) * 2.1 * a, y = chin + (0.02 + 0.98 * az(i, 13)) * (yb - chin + 0.1 * HH), r = (2.6 + 5 * az(i, 17)) * u, c = NEON[(i * 2) % NEON.length];
      conAlfa(p, k, () => { p.ell(x, y, r, r * 0.94, c, 0); if (i % 5 === 0) p.band([[x, y], [x + 0.5 * u, y + 15 * u]], c, 3.4 * u, 0, 'round'); if (r > 5 * u) for (let j = 0; j < 4; j++) p.dot(x + 1.7 * r * Math.cos(j * 1.6 + i), y + 1.7 * r * Math.sin(j * 1.6 + i), 1.3 * u, c); });
    }
  }
};

// ------------------------------------------------------------------------------------------------ el billete con cara
export type CaraBillete = 'dormido' | 'pillo' | 'grita' | 'susto' | 'serio' | 'guino' | 'silba';
/** el billete de dibujo: papel coral con cenefa, un diez en las esquinas y su cara en el óvalo. mira = hacia dónde van los ojos (−1..1) */
export function pintaBillete(g: CanvasRenderingContext2D, W: number, H: number, cara: CaraBillete, mira: [number, number] = [0, 0], boca = 0) {
  const u = W / 100;
  const rr = (x: number, y: number, w: number, h: number, r: number) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
  const el = (x: number, y: number, a: number, b: number, f: string | null, lw = 0, c = INK) => { g.beginPath(); g.ellipse(x, y, a, b, 0, 0, 7); if (f) { g.fillStyle = f; g.fill(); } if (lw) { g.lineWidth = lw; g.strokeStyle = c; g.stroke(); } };
  const li = (P: P2[], w: number, c = INK) => { g.beginPath(); P.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.lineWidth = w; g.strokeStyle = c; g.stroke(); };
  g.save();
  g.lineCap = g.lineJoin = 'round';
  rr(1.4 * u, 1.4 * u, W - 2.8 * u, H - 2.8 * u, 3 * u);
  const f = g.createLinearGradient(0, 0, W, H);
  f.addColorStop(0, '#ffb8a0'); f.addColorStop(0.5, '#ff8f7a'); f.addColorStop(1, '#f0685e');
  g.fillStyle = f; g.fill();
  g.save(); g.clip();
  // guilloches: ondas finas de lado a lado y rayos detrás de la cara
  for (let j = 0; j < 9; j++) { const P: P2[] = []; for (let i = 0; i <= 60; i++) P.push([(i / 60) * W, H * (0.5 + (j - 4) * 0.055 + 0.17 * Math.sin((i / 60) * 6 * PI + j * 0.55))]); g.globalAlpha = 0.4; li(P, 0.42 * u, j % 2 ? '#c8383c' : '#ffe2d0'); }
  g.globalAlpha = 0.3;
  for (let i = 0; i < 40; i++) { const a = (i / 40) * 2 * PI; li([[W / 2 + 0.2 * W * Math.cos(a), H / 2 + 0.2 * W * Math.sin(a)], [W / 2 + 0.36 * W * Math.cos(a), H / 2 + 0.36 * W * Math.sin(a)]], 0.6 * u, '#ffe8d8'); }
  g.globalAlpha = 1;
  g.restore();
  rr(1.4 * u, 1.4 * u, W - 2.8 * u, H - 2.8 * u, 3 * u); g.lineWidth = 1.9 * u; g.strokeStyle = INK; g.stroke();
  rr(5 * u, 5 * u, W - 10 * u, H - 10 * u, 2 * u); g.lineWidth = 0.8 * u; g.strokeStyle = '#b02c38'; g.stroke();
  // el diez de las cuatro esquinas
  g.font = `900 ${13 * u}px Cabina`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 2.6 * u;
  for (const [x, y] of [[14.5, 14], [85.5, 14], [14.5, H / u - 13], [85.5, H / u - 13]]) { g.strokeStyle = '#fff4e4'; g.strokeText('10', x * u, y * u); g.fillStyle = '#a81e34'; g.fillText('10', x * u, y * u); }
  // el óvalo de la cara
  const cx = W / 2, cy = H / 2, a = 0.43 * H, b = 0.40 * H;
  el(cx, cy, a * 1.09, b * 1.1, '#b02c38', 1.6 * u);
  el(cx, cy, a, b, '#fff6ea', 1.1 * u);
  const ex = 0.42 * a, ey = cy - 0.12 * b, r = 0.27 * a, [mx, my] = mira;
  const abierto = cara === 'pillo' || cara === 'grita' || cara === 'susto' || cara === 'serio' || cara === 'guino' || cara === 'silba';
  for (const s of [-1, 1]) {
    const x = cx + s * ex;
    if (cara === 'dormido' || (cara === 'guino' && s > 0)) { g.beginPath(); g.arc(x, ey - 0.02 * b, 0.8 * r, cara === 'dormido' ? 0.15 * PI : 1.12 * PI, cara === 'dormido' ? 0.85 * PI : 1.88 * PI); g.lineWidth = 2 * u; g.strokeStyle = INK; g.stroke(); continue; }
    if (!abierto) continue;
    const k = cara === 'susto' || cara === 'grita' ? 1.16 : 1;
    el(x, ey, r * k, r * 1.16 * k, '#ffffff', 1.7 * u);
    el(x + mx * 0.42 * r, ey + my * 0.42 * r, r * (cara === 'susto' ? 0.3 : 0.46), r * (cara === 'susto' ? 0.34 : 0.52), INK);
    el(x + mx * 0.42 * r - 0.14 * r, ey + my * 0.42 * r - 0.18 * r, 0.13 * r, 0.14 * r, '#ffffff');
    if (cara === 'pillo' || cara === 'serio') { // párpado caído
      g.save(); g.beginPath(); g.ellipse(x, ey, r * 1.02, r * 1.18, 0, 0, 7); g.clip(); g.fillStyle = '#ffd9c8'; g.fillRect(x - 1.2 * r, ey - 1.4 * r, 2.4 * r, (cara === 'pillo' ? 0.86 : 1.0) * r); g.restore();
      li([[x - 1.0 * r, ey - (cara === 'pillo' ? 0.54 : 0.4) * r], [x + 1.0 * r, ey - (cara === 'pillo' ? 0.54 : 0.4) * r]], 1.6 * u);
    }
  }
  // cejas
  const ce = { dormido: [0.0, 0.0, 1.2], pillo: [0.12, -0.16, 1.42], grita: [0.26, -0.2, 1.62], susto: [-0.2, 0.22, 1.9], serio: [0.24, -0.1, 1.3], guino: [0.05, -0.12, 1.5], silba: [-0.12, 0.05, 1.7] }[cara];
  for (const s of [-1, 1]) li([[cx + s * (ex - 0.8 * r), ey - (ce[2] - ce[0]) * r], [cx + s * (ex + 0.9 * r), ey - (ce[2] - ce[1]) * r]], 2.5 * u);
  const y = cy + 0.46 * b;
  const h = Math.max(boca, cara === 'grita' ? 0.75 : 0);
  if (cara === 'silba') el(cx + 0.08 * a, y, 0.1 * a, 0.12 * b, '#7a1c2c', 1.6 * u);
  else if (h > 0.08 || cara === 'susto') { // boca abierta, con lengua
    const w = (cara === 'susto' ? 0.24 : 0.42) * a, q = (cara === 'susto' ? 0.24 : 0.12 + 0.34 * h) * b;
    g.beginPath(); g.ellipse(cx, y, w, q, 0, 0, 7); g.fillStyle = '#7a1c2c'; g.fill(); g.save(); g.clip(); el(cx, y + 0.9 * q, 0.7 * w, 0.66 * q, '#ff7a86'); if (cara !== 'susto') { g.fillStyle = '#ffffff'; g.fillRect(cx - w, y - 1.05 * q, 2 * w, 0.42 * q); } g.restore();
    g.beginPath(); g.ellipse(cx, y, w, q, 0, 0, 7); g.lineWidth = 1.9 * u; g.strokeStyle = INK; g.stroke();
  } else if (cara === 'serio') li([[cx - 0.24 * a, y], [cx + 0.24 * a, y]], 2.2 * u);
  else { g.beginPath(); g.moveTo(cx - 0.34 * a, y - 0.04 * b); g.quadraticCurveTo(cx + (cara === 'dormido' ? 0 : 0.12 * a), y + 0.24 * b, cx + 0.38 * a, y - (cara === 'dormido' ? 0.04 : 0.16) * b); g.lineWidth = 2.2 * u; g.strokeStyle = INK; g.stroke(); }
  // mofletes
  g.globalAlpha = 0.5; for (const s of [-1, 1]) el(cx + s * 0.74 * a, cy + 0.24 * b, 0.13 * a, 0.1 * b, '#ff8a7a'); g.globalAlpha = 1;
  g.restore();
}

// ------------------------------------------------------------------------------------------------ objetos en la mano
export type ObjetoAtraco = 'billete10' | 'fajo' | 'sacob' | 'burger' | 'bandejab' | 'cepillob' | 'lamparauv' | 'mandob';
export const OBJETOS_ATRACO = new Set<string>(['billete10', 'fajo', 'sacob', 'burger', 'bandejab', 'cepillob', 'lamparauv', 'mandob']);
/** s = lado de la mano en la pantalla */
export const objetoAtraco = (p: Pen, tipo: ObjetoAtraco, x: number, y: number, u: number, t: number, light: number, s: number) => {
  if (tipo === 'billete10') {
    const g = p.g, w = 78 * u, h = 40 * u, [X, Y] = p.P(x, y - 20 * u);
    g.save();
    g.translate(X, Y);
    g.rotate(rad(s * 7 + 3 * Math.sin(t * 5)));
    g.translate(-w / 2, -h / 2);
    pintaBillete(g, w, h, Math.sin(t * 1.9) > -0.72 ? 'pillo' : 'guino', [-s * 0.8, 0]);
    g.restore();
  } else if (tipo === 'fajo') {
    const y0 = y - 16 * u;
    for (const [k, dx, dy, c] of [[-26, -13, -7, '#7ac88a'], [-9, -4, -13, '#ffb45a'], [9, 7, -13, '#7ab8f0'], [27, 16, -6, '#ff9a86']] as const) {
      const f = rotPts([[x - 14 * u, y0 - 27 * u], [x + 14 * u, y0 - 27 * u], [x + 14 * u, y0 + 23 * u], [x - 14 * u, y0 + 23 * u]] as P2[], rad(k), x, y0 + 18 * u).map(([a, b]): P2 => [a + 0.25 * dx * u, b + 0.2 * dy * u]);
      p.poly(f, c, 1.8 * u);
      const m: P2 = [(f[0][0] + f[1][0]) / 2 * 0.62 + (f[2][0] + f[3][0]) / 2 * 0.38, (f[0][1] + f[1][1]) / 2 * 0.62 + (f[2][1] + f[3][1]) / 2 * 0.38];
      p.ell(m[0], m[1], 7 * u, 7 * u, mix(c, '#ffffff', 0.62), 1.2 * u);
      p.dot(m[0], m[1], 2.4 * u, shade(c, 0.5));
    }
    p.band([[x - 15 * u, y0 + 13 * u], [x + 15 * u, y0 + 13 * u]], '#fff2c0', 9 * u, 1.6 * u);
  } else if (tipo === 'sacob') { // saco de botín colgando de la mano, con el diez
    const b = 1.6 * Math.sin(t * 6), y0 = y + 48 * u;
    const f = suave([[x - 6 * u, y0 - 42 * u], [x - 16 * u, y0 - 24 * u], [x - 38 * u, y0 + 6 * u], [x - (40 + b) * u, y0 + 34 * u], [x - 22 * u, y0 + 50 * u], [x + 4 * u, y0 + 53 * u], [x + 28 * u, y0 + 48 * u], [x + (41 + b) * u, y0 + 30 * u], [x + 36 * u, y0 + 2 * u], [x + 16 * u, y0 - 25 * u], [x + 6 * u, y0 - 42 * u]], true, 5);
    // billetes que asoman por la boca
    for (const [g, c] of [[-24, '#7ac88a'], [4, '#ff9a86'], [27, '#7ab8f0']] as const) p.poly(rotPts([[x - 10 * u, y0 - 66 * u], [x + 10 * u, y0 - 66 * u], [x + 10 * u, y0 - 30 * u], [x - 10 * u, y0 - 30 * u]] as P2[], rad(g), x, y0 - 34 * u), c, 1.6 * u);
    p.shadedFill(f, '#d8a868', '#94643a', light, 42 * u);
    p.clip(f, () => {
      for (let i = -9; i < 10; i++) conAlfa(p, 0.28, () => { p.stroke([[x + i * 9 * u, y0 - 50 * u], [x + (i * 9 + 14) * u, y0 + 60 * u]], 1 * u, '#7a4e2a'); p.stroke([[x - 60 * u, y0 + (i * 9 - 4) * u], [x + 60 * u, y0 + (i * 9 + 8) * u]], 1 * u, '#7a4e2a'); });
      for (const q of [-9, 0, 9]) p.stroke(curve([x + 0.5 * q * u, y0 - 26 * u], [x + 1.4 * q * u, y0 - 14 * u], [x + 2.2 * q * u, y0 + 2 * u]), 2 * u, '#8a5a30');
    });
    p.poly(f, null, 2.4 * u);
    p.ell(x, y0 + 21 * u, 19 * u, 19 * u, '#fff2d8', 1.8 * u);
    const g = p.g, [X, Y] = p.P(x, y0 + 22 * u);
    g.save(); g.font = `900 ${24 * u}px Cabina`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#8a2c3a'; g.fillText('€', X, Y); g.restore();
    p.band([[x - 13 * u, y0 - 25 * u], [x + 13 * u, y0 - 25 * u]], '#c8323c', 7 * u, 1.7 * u, 'round');
  } else if (tipo === 'burger') hamburguesita(p, x, y - 15 * u, 25 * u, 2 * u, light);
  else if (tipo === 'bandejab') {
    const y0 = y - 9 * u;
    // patatas, vaso y hamburguesa encima de la bandeja
    for (let i = 0; i < 8; i++) p.poly(rotPts([[x - (37 - 3.6 * i) * u, y0 - 50 * u], [x - (33.4 - 3.6 * i) * u, y0 - 50 * u], [x - (33.4 - 3.6 * i) * u, y0 - 20 * u], [x - (37 - 3.6 * i) * u, y0 - 20 * u]] as P2[], rad((i - 3.5) * 5), x - 24 * u, y0 - 16 * u), i % 2 ? '#ffd23c' : '#f8b82c', 1.4 * u);
    p.poly([[x - 40 * u, y0 - 32 * u], [x - 9 * u, y0 - 32 * u], [x - 13 * u, y0 - 3 * u], [x - 36 * u, y0 - 3 * u]], '#e02c3c', 1.8 * u);
    for (const k of [-31, -24.5, -18]) p.band([[x + k * u, y0 - 31 * u], [x + (k * 0.94 - 1.4) * u, y0 - 4 * u]], '#fff6e4', 3 * u, 0);
    p.poly([[x + 24 * u, y0 - 44 * u], [x + 45 * u, y0 - 44 * u], [x + 42 * u, y0 - 3 * u], [x + 27 * u, y0 - 3 * u]], '#3a9ae0', 1.8 * u);
    p.band([[x + 22 * u, y0 - 45 * u], [x + 47 * u, y0 - 45 * u]], '#fff6e4', 5 * u, 1.5 * u);
    p.stroke([[x + 34 * u, y0 - 47 * u], [x + 36 * u, y0 - 60 * u], [x + 44 * u, y0 - 63 * u]], 4.4 * u, INK); p.stroke([[x + 34 * u, y0 - 47 * u], [x + 36 * u, y0 - 60 * u], [x + 44 * u, y0 - 63 * u]], 2.4 * u, '#ff5a6a');
    hamburguesita(p, x + 6 * u, y0 - 15 * u, 18 * u, 1.6 * u, light);
    p.band([[x - 52 * u, y0], [x + 52 * u, y0]], '#b8442c', 8 * u, 2 * u, 'round');
  } else if (tipo === 'cepillob') {
    const k = 5 * Math.sin(t * 22), R = (q: P2[]) => rotPts(q, rad(s * -34), x, y);
    for (let i = 0; i < 9; i++) p.stroke(R([[x + (-17 + 4.2 * i) * u, y - (36 + k) * u], [x + (-18.6 + 4.6 * i) * u, y - (52 + k) * u]]), 3 * u, i % 2 ? '#fff6e4' : '#e8dcc0');
    p.poly(R(suave([[x - 21 * u, y - (38 + k) * u], [x + 21 * u, y - (38 + k) * u], [x + 19 * u, y - (28 + k) * u], [x - 19 * u, y - (28 + k) * u]], true, 4)), '#4aa8e8', 1.9 * u);
    p.band(R([[x, y - (30 + k) * u], [x, y + 9 * u]]), '#4aa8e8', 7 * u, 1.8 * u, 'round');
    for (const [i, j, r] of [[-20, -56, 8], [-4, -60, 10], [13, -57, 8.6], [24, -49, 6], [-28, -46, 5]]) { const q = R([[x + i * u, y + (j - k) * u]])[0]; p.ell(q[0], q[1], r * u, r * u, '#ffffff', 1.4 * u); p.dot(q[0] - 0.3 * r * u, q[1] - 0.3 * r * u, 0.22 * r * u, '#bfe6ff'); }
  } else if (tipo === 'lamparauv') {
    const R = (q: P2[]) => rotPts(q, rad(-s * 90 + s * 4), x, y);
    p.poly(R([[x - 7 * u, y + 15 * u], [x + 7 * u, y + 15 * u], [x + 7 * u, y - 15 * u], [x - 7 * u, y - 15 * u]]), '#3a3450', 2 * u);
    p.poly(R([[x - 7 * u, y - 15 * u], [x + 7 * u, y - 15 * u], [x + 13 * u, y - 29 * u], [x - 13 * u, y - 29 * u]]), '#4a4468', 2 * u);
    p.poly(R([[x - 13 * u, y - 29 * u], [x + 13 * u, y - 29 * u], [x + 13 * u, y - 34 * u], [x - 13 * u, y - 34 * u]]), '#b04aff', 1.7 * u);
    p.dot(...R([[x + 0 * u, y - 3 * u]])[0], 2.6 * u, '#ff4ad8');
  } else { // mandob: mando de una sola palanca, para encender la luz
    p.poly(suave([[x - 14 * u, y - 24 * u], [x + 14 * u, y - 24 * u], [x + 16 * u, y + 14 * u], [x - 16 * u, y + 14 * u]], true, 3), '#4a4458', 2 * u);
    p.ell(x, y - 8 * u, 8.4 * u, 8.4 * u, '#c04aff', 1.7 * u);
    p.dot(x - 3 * u, y - 11 * u, 2 * u, '#ffffff');
  }
};
