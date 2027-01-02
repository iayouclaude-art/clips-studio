// Feria (vídeo 18, el columpio que no se mueve, 27-12-2026): paseo marítimo de 1894 (canotier, bombín, sombrero de señora cargado de
// frutas, gorra de obrero, chaqueta de rayas, tirantes, mangas de farol, bigote de manillar) y la Oktoberfest de hoy (sombrero
// tirolés, pantalón de cuero con tirantes bordados, dirndl, trenzas, auriculares) y lo que llevan en la mano (helado, jarra,
// bocadillo, libreta, bastón, entrada, corazón de jengibre). Se dibuja con la misma Pen que el resto; toon.ts lo llama en su sitio.
// Medidas: a, b = medio ancho y medio alto de la cabeza, u = 1 % de su ancho, HH = 2b.
import { INK, conAlfa, curve, mix, mul, pincel, rad, rotPts, shade, suave, type Blob, type Outfit, type P2, type Pen } from './toon';

type C3 = [number, number, number];
const FIELTRO: C3 = [0.6, 0.58, 0.7];
const PAJA: C3 = [0.76, 0.7, 0.66];
const PELO: C3 = [0.6, 0.56, 0.7];
const PI = Math.PI;
const az = (k: number, i: number) => { const x = Math.sin(k * 127.1 + i * 311.7) * 43758.5453; return x - Math.floor(x); };

export interface Feria {
  /** sombrero de paja de copa plana (canotier): paja y cinta */
  canotier?: [string, string];
  /** bombín: fieltro y cinta */
  bombin?: [string, string];
  /** sombrero de señora: ala, cinta; con un frutero entero encima */
  frutas?: [string, string];
  /** gorra plana de obrero */
  gorra?: string;
  /** sombrero tirolés: fieltro y cordón */
  tiroles?: [string, string];
  /** lazo grande en el pelo (color) y trenzas con lacitos (color del pelo) */
  lazo?: string;
  trenzas?: string;
  /** auriculares grandes (color) */
  cascos?: string;
  /** rayas verticales de la chaqueta (color) */
  rayas?: string;
  /** cuadros de la tela: dos tonos */
  cuadros?: [string, string];
  /** tirantes de obrero (color) sobre la camisa */
  tirantes?: string;
  /** mangas de farol (color) */
  farol?: string;
  /** pantalón de cuero: tirantes con pechera bordada (color del cuero) */
  cuero?: string;
  /** dirndl: corpiño, delantal y cordón */
  dirndl?: [string, string, string];
  /** traje de marinerita: cuello (color) y lazo */
  marinera?: [string, string];
  /** bigote de manillar (color) y patillas gordas */
  manillar?: string;
  patillas?: string;
  /** lápiz detrás de la oreja */
  lapiz?: boolean;
  /** hojas y virutas que se le han caído encima (0..1), o espuma de cerveza en la cabeza */
  espuma?: number;
}

/** arco de elipse por abajo (el borde de una copa visto de frente) */
const sag = (x: number, y: number, w: number, s: number, n = 14): P2[] => { const o: P2[] = []; for (let i = 0; i <= n; i++) { const t = (2 * i) / n - 1; o.push([x + w * t, y + s * (1 - t * t)]); } return o; };
const lazada = (p: Pen, x: number, y: number, k: number, u: number, col: string, giro = 0) => {
  const R = (q: P2[]) => rotPts(q, rad(giro), x, y);
  for (const s of [-1, 1]) p.poly(R(suave([[x, y], [x + s * 8 * k * u, y + 9 * k * u], [x + s * 11 * k * u, y + 21 * k * u], [x + s * 3.4 * k * u, y + 19 * k * u]], true, 4)), shade(col, 0.8), 1.5 * u);
  for (const s of [-1, 1]) {
    p.poly(R(suave([[x, y], [x + s * 9 * k * u, y - 11 * k * u], [x + s * 20 * k * u, y - 8 * k * u], [x + s * 21 * k * u, y + 5 * k * u], [x + s * 10 * k * u, y + 6 * k * u]], true, 4)), col, 1.7 * u);
    conAlfa(p, 0.65, () => p.stroke(R([[x + s * 5 * k * u, y - 2 * k * u], [x + s * 15 * k * u, y - 5 * k * u]]), 1.6 * k * u, mix(col, '#ffffff', 0.55)));
    p.stroke(R([[x + s * 4 * k * u, y + 1 * k * u], [x + s * 13 * k * u, y + 1 * k * u]]), 1.1 * k * u, shade(col, 0.6));
  }
  p.ell(x, y, 5 * k * u, 5.4 * k * u, mix(col, '#ffffff', 0.12), 1.5 * u);
};

// ------------------------------------------------------------------------------------------------ frutas
const cereza = (p: Pen, x: number, y: number, r: number, u: number, col = '#e02438') => {
  p.ell(x, y, r, r, col, 1.5 * u);
  p.ell(x + 0.28 * r, y + 0.34 * r, 0.6 * r, 0.52 * r, shade(col, 0.72), 0);
  p.dot(x - 0.34 * r, y - 0.36 * r, 0.24 * r, '#ffffff');
};
const uvas = (p: Pen, x: number, y: number, r: number, u: number, col: string, s: number) => {
  for (const [i, j] of [[-1.5, 0], [-0.5, 0], [0.5, 0], [1.5, 0], [-1, 1], [0, 1], [1, 1], [-0.5, 2], [0.5, 2], [0, 3]]) cereza(p, x + (i + 0.12 * j * s) * r * 1.62, y + j * r * 1.36, r, u, (i + j) % 1 ? col : mix(col, '#ffffff', 0.14));
};
const pina = (p: Pen, x: number, y: number, w: number, h: number, u: number, light: number, giro: number) => {
  const R = (q: P2[]) => rotPts(q, rad(giro), x, y);
  for (const [a, l, k] of [[-46, 0.62, 0], [46, 0.62, 0], [-24, 0.8, 1], [24, 0.8, 1], [0, 0.95, 2]] as const) {
    const b: P2 = [x, y - 0.86 * h], t: P2 = [x + Math.sin(rad(a)) * l * h, y - 0.86 * h - Math.cos(rad(a)) * l * h], n: P2 = [Math.cos(rad(a)) * 0.2 * w, Math.sin(rad(a)) * 0.2 * w];
    p.poly(R(suave([[b[0] - n[0], b[1] - n[1]], [(b[0] + t[0]) / 2 - 1.3 * n[0], (b[1] + t[1]) / 2 - 1.3 * n[1]], t, [(b[0] + t[0]) / 2 + 1.3 * n[0], (b[1] + t[1]) / 2 + 1.3 * n[1]], [b[0] + n[0], b[1] + n[1]]], true, 4)), ['#2f8a3a', '#48aa42', '#6cc84c'][k], 1.5 * u);
  }
  const f = R(suave([[x - 0.78 * w, y - 0.7 * h], [x, y - 0.94 * h], [x + 0.78 * w, y - 0.7 * h], [x + w, y], [x + 0.78 * w, y + 0.72 * h], [x, y + 0.94 * h], [x - 0.78 * w, y + 0.72 * h], [x - w, y]], true, 5));
  p.shadedFill(f, '#f8b62c', '#c4701c', light, w * 1.4);
  p.clip(f, () => {
    for (let k = -5; k <= 5; k++) for (const s of [-1, 1]) p.stroke(R([[x + k * 0.42 * w - s * w, y - 1.1 * h], [x + k * 0.42 * w + s * w, y + 1.1 * h]]), 1.2 * u, '#a85a14');
    for (let i = -3; i <= 3; i++) for (let j = -4; j <= 4; j++) p.dot(...R([[x + (i + (j % 2 ? 0.5 : 0)) * 0.42 * w, y + j * 0.27 * h]])[0], 1.1 * u, '#7a3c10');
  });
  p.poly(f, null, 1.9 * u);
};
/** el pajarito que vive encima del sombrero, con cara de susto */
const pajarito = (p: Pen, x: number, y: number, k: number, u: number, susto: boolean) => {
  p.poly(suave([[x + 9 * k * u, y + 2 * k * u], [x + 22 * k * u, y - 3 * k * u], [x + 23 * k * u, y + 4 * k * u], [x + 10 * k * u, y + 8 * k * u]], true, 4), '#1f8ad0', 1.4 * u);
  p.poly(suave([[x - 11 * k * u, y + 6 * k * u], [x - 12 * k * u, y - 7 * k * u], [x - 4 * k * u, y - 15 * k * u], [x + 5 * k * u, y - 12 * k * u], [x + 13 * k * u, y + 1 * k * u], [x + 9 * k * u, y + 10 * k * u], [x - 3 * k * u, y + 12 * k * u]], true, 5), '#3cb4f4', 1.7 * u);
  p.poly(suave([[x - 8 * k * u, y + 5 * k * u], [x - 4 * k * u, y - 1 * k * u], [x + 4 * k * u, y + 3 * k * u], [x + 2 * k * u, y + 10 * k * u], [x - 4 * k * u, y + 11 * k * u]], true, 4), '#ffe9a8', 0);
  for (const s of [-1, 1]) {
    p.ell(x - 4.4 * k * u + s * 4.6 * k * u, y - 7.4 * k * u, 3.9 * k * u, 4.4 * k * u, '#ffffff', 1.1 * u);
    p.dot(x - 4.4 * k * u + s * 4.6 * k * u + (susto ? 0 : 0.8) * k * u, y - 7 * k * u, (susto ? 1.4 : 2) * k * u);
  }
  if (susto) p.poly([[x - 8.6 * k * u, y - 3.4 * k * u], [x - 0.6 * k * u, y - 3.4 * k * u], [x - 4.6 * k * u, y + 4.6 * k * u]], '#ff9a2a', 1.2 * u);
  else p.poly([[x - 7.4 * k * u, y - 3.6 * k * u], [x - 1.6 * k * u, y - 3.6 * k * u], [x - 4.6 * k * u, y + 1.4 * k * u]], '#ff9a2a', 1.2 * u);
  for (const g of [-22, 0, 20]) p.stroke([[x - 2 * k * u, y - 13 * k * u], [x - 2 * k * u + Math.sin(rad(g)) * 8 * k * u, y - 13 * k * u - Math.cos(rad(g)) * 8 * k * u]], 1.8 * k * u, '#1f8ad0');
};
/** pluma de adorno con su raya */
const plumon = (p: Pen, x: number, y: number, l: number, w: number, g: number, col: string, u: number, light: number) => {
  const R = (q: P2[]) => rotPts(q, rad(g), x, y);
  const f = R(suave([[x - 0.12 * w, y], [x - 0.6 * w, y - 0.3 * l], [x - 0.56 * w, y - 0.72 * l], [x + 0.12 * w, y - 1.02 * l], [x + 0.66 * w, y - 0.94 * l], [x + 0.52 * w, y - 0.55 * l], [x + 0.36 * w, y - 0.2 * l], [x + 0.12 * w, y]], true, 5));
  p.shadedFill(f, col, mul(col, [0.66, 0.62, 0.76]), light, w);
  p.clip(f, () => { for (let i = 1; i < 9; i++) for (const s of [-1, 1]) conAlfa(p, 0.55, () => p.stroke(R([[x + 0.04 * w, y - (0.06 + i * 0.1) * l], [x + s * 0.7 * w, y - (0.2 + i * 0.1) * l]]), 1.1 * u, i % 2 ? shade(col, 0.66) : mix(col, '#ffffff', 0.5))); });
  p.poly(f, null, 1.8 * u);
  p.stroke(R(curve([x, y], [x - 0.02 * w, y - 0.5 * l], [x + 0.2 * w, y - 0.9 * l])), 1.4 * u, mix(col, '#ffffff', 0.7));
};

// ------------------------------------------------------------------------------------------------ sombreros
/** hasta dónde pueden subir las cejas (u) con cada sombrero */
export const frenteFeria = (o: Outfit): number | undefined => {
  const S = o.feria;
  return !S ? undefined : S.canotier || S.bombin || S.frutas || S.tiroles ? 21 : S.gorra ? 18 : undefined;
};

/** el sombrero, encima de la cabeza (o suelto, volando: `solo`). `susto` = el pájaro grita */
const sombrero = (p: Pen, S: Feria, H: Blob, cx: number, hc: number, light: number, ow: number, facing: number, side: boolean, susto = false) => {
  const W = 2 * H.a, HH = 2 * H.b, u = W / 100, crown = hc - H.b, x = cx + (side ? 4 * u : 2 * u * facing);
  const R = (q: P2[]) => rotPts(q, H.rot, cx, hc), R1 = (a: number, b: number): P2 => R([[a, b]])[0];
  const relleno = (f: P2[], c: string, k: C3, w: number) => p.shadedFill(R(f), c, mul(c, k), light, w, 0.4);
  if (S.canotier) {
    const [c, cinta] = S.canotier, yb = crown + 0.135 * HH, w = side ? 0.4 : 0.44, h = 0.27 * HH;
    const copa = suave([[x - w * W, yb + 3 * u], [x - w * 1.0 * W, yb - 0.72 * h], [x - w * 0.95 * W, yb - 0.97 * h], [x - 0.5 * w * W, yb - 1.06 * h], [x, yb - 1.09 * h], [x + 0.5 * w * W, yb - 1.06 * h], [x + w * 0.95 * W, yb - 0.97 * h], [x + w * 1.0 * W, yb - 0.72 * h], [x + w * W, yb + 3 * u]], true, 5);
    relleno(copa, c, PAJA, 0.5 * W);
    p.clip(R(copa), () => {
      for (let j = 0; j < 7; j++) conAlfa(p, 0.6, () => p.stroke(R(sag(x, yb - (0.1 + 0.155 * j) * h, w * 1.05 * W, 2.4 * u)), 1.2 * u, shade(c, 0.62)));
      for (let i = -9; i <= 9; i++) conAlfa(p, 0.35, () => p.stroke(R([[x + i * 0.05 * W, yb - 1.1 * h], [x + i * 0.052 * W, yb]]), 1 * u, shade(c, 0.6)));
      conAlfa(p, 0.6, () => pincel(p, R(curve([x - 0.32 * W, yb - 0.9 * h], [x - 0.1 * W, yb - 1.0 * h], [x + 0.14 * W, yb - 0.98 * h])), 1.4 * u, 4 * u, '#ffffff'));
    });
    p.poly(R(copa), null, ow);
    const b = [...sag(x, yb + 1.5 * u, w * 1.0 * W, 3 * u), ...sag(x, yb - 0.5 * h, w * 1.01 * W, 3 * u).reverse()];
    p.poly(R(b), cinta, ow * 0.7);
    p.clip(R(b), () => { p.stroke(R(sag(x, yb - 0.24 * h, w * 1.01 * W, 3 * u)), 3.4 * u, mix(cinta, '#ffffff', 0.86)); });
    const lx = x + (side ? -0.1 : 0.34 * (facing || 1)) * W; // lacito de la cinta
    for (const s of [-1, 1]) p.poly(R(suave([[lx, yb - 0.22 * h], [lx + s * 9 * u, yb - 0.44 * h], [lx + s * 10 * u, yb + 0.02 * h]], true, 3)), cinta, 1.6 * u);
    p.ell(...R1(lx, yb - 0.21 * h), 3.2 * u, 3.4 * u, mix(cinta, '#ffffff', 0.25), 1.4 * u);
    const A = side ? 0.7 : 0.76;
    const ala = suave([[x - A * W, yb + 1 * u], [x - A * 0.98 * W, yb - 3.6 * u], [x - 0.42 * W, yb - 2.2 * u], [x, yb + 0.4 * u], [x + 0.42 * W, yb - 2.2 * u], [x + A * 0.98 * W, yb - 3.6 * u], [x + A * W, yb + 1 * u], [x + A * 0.95 * W, yb + 5.6 * u], [x + 0.4 * W, yb + 8.6 * u], [x, yb + 9.6 * u], [x - 0.4 * W, yb + 8.6 * u], [x - A * 0.95 * W, yb + 5.6 * u]], true, 5);
    p.gradFill(R(ala), mix(c, '#ffffff', 0.12), mul(c, [0.8, 0.74, 0.72]), light, 0.35);
    p.clip(R(ala), () => {
      p.stroke(R(sag(x, yb + 0.6 * u, A * 0.94 * W, 5 * u, 18)), 1.2 * u, shade(c, 0.62));
      for (let i = -15; i <= 15; i++) conAlfa(p, 0.45, () => p.stroke(R([[x + i * 0.046 * W, yb - 4 * u], [x + i * 0.053 * W, yb + 10 * u]]), 1 * u, shade(c, 0.6)));
    });
    p.poly(R(ala), null, ow * 0.95);
  } else if (S.bombin) {
    const [c, cinta] = S.bombin, yb = crown + 0.16 * HH, w = side ? 0.46 : 0.48;
    const copa = suave([[x - w * W, yb + 3 * u], [x - w * 1.02 * W, yb - 0.13 * HH], [x - 0.86 * w * W, yb - 0.3 * HH], [x - 0.5 * w * W, yb - 0.415 * HH], [x, yb - 0.445 * HH], [x + 0.5 * w * W, yb - 0.415 * HH], [x + 0.86 * w * W, yb - 0.3 * HH], [x + w * 1.02 * W, yb - 0.13 * HH], [x + w * W, yb + 3 * u]], true, 5);
    relleno(copa, c, FIELTRO, 0.5 * W);
    p.clip(R(copa), () => {
      conAlfa(p, 0.5, () => pincel(p, R(curve([x - 0.36 * W, yb - 0.24 * HH], [x - 0.2 * W, yb - 0.37 * HH], [x + 0.02 * W, yb - 0.4 * HH])), 2 * u, 6 * u, mix(c, '#ffffff', 0.62)));
      conAlfa(p, 0.5, () => pincel(p, R(curve([x + 0.42 * W, yb - 0.08 * HH], [x + 0.4 * W, yb - 0.22 * HH], [x + 0.28 * W, yb - 0.33 * HH])), 1 * u, 4 * u, shade(c, 0.5)));
    });
    p.poly(R(copa), null, ow);
    p.poly(R([...sag(x, yb + 1.5 * u, w * W, 3 * u), ...sag(x, yb - 0.105 * HH, w * 1.02 * W, 3 * u).reverse()]), cinta, ow * 0.7);
    const lx = x + (side ? 0 : -0.36 * (facing || 1)) * W;
    p.poly(R([[lx - 6 * u, yb - 0.085 * HH], [lx + 6 * u, yb - 0.085 * HH], [lx + 5 * u, yb + 0.005 * HH], [lx - 5 * u, yb + 0.005 * HH]]), mix(cinta, '#ffffff', 0.18), 1.5 * u);
    // ala vuelta hacia arriba por los lados
    const A = side ? 0.64 : 0.69;
    const ala = suave([[x - A * W, yb - 0.075 * HH], [x - 0.58 * W, yb - 0.055 * HH], [x - 0.4 * W, yb - 0.005 * HH], [x, yb + 0.02 * HH], [x + 0.4 * W, yb - 0.005 * HH], [x + 0.58 * W, yb - 0.055 * HH], [x + A * W, yb - 0.075 * HH], [x + A * 1.01 * W, yb - 0.005 * HH], [x + 0.46 * W, yb + 0.068 * HH], [x, yb + 0.088 * HH], [x - 0.46 * W, yb + 0.068 * HH], [x - A * 1.01 * W, yb - 0.005 * HH]], true, 5);
    p.gradFill(R(ala), mix(c, '#ffffff', 0.1), mul(c, [0.68, 0.66, 0.78]), light, 0.35);
    p.poly(R(ala), null, ow * 0.95);
    conAlfa(p, 0.7, () => p.stroke(R([[x - 0.62 * W, yb - 0.03 * HH], [x - 0.42 * W, yb + 0.03 * HH], [x, yb + 0.052 * HH], [x + 0.42 * W, yb + 0.03 * HH], [x + 0.62 * W, yb - 0.03 * HH]]), 1.4 * u, mix(c, '#ffffff', 0.45)));
  } else if (S.frutas) {
    const [c, cinta] = S.frutas, yb = crown + 0.13 * HH;
    // plumas por detrás
    plumon(p, ...R1(x + 0.3 * W, yb - 0.02 * HH), 62 * u, 17 * u, 38, '#ff5c9a', u, light);
    plumon(p, ...R1(x + 0.22 * W, yb - 0.02 * HH), 70 * u, 18 * u, 16, '#ffd23c', u, light);
    plumon(p, ...R1(x - 0.36 * W, yb - 0.02 * HH), 54 * u, 16 * u, -42, '#46c8b4', u, light);
    const copa = suave([[x - 0.42 * W, yb + 3 * u], [x - 0.44 * W, yb - 0.16 * HH], [x - 0.3 * W, yb - 0.27 * HH], [x, yb - 0.3 * HH], [x + 0.3 * W, yb - 0.27 * HH], [x + 0.44 * W, yb - 0.16 * HH], [x + 0.42 * W, yb + 3 * u]], true, 5);
    relleno(copa, c, FIELTRO, 0.5 * W);
    p.poly(R(copa), null, ow);
    p.poly(R([...sag(x, yb + 1.5 * u, 0.43 * W, 3 * u), ...sag(x, yb - 0.1 * HH, 0.44 * W, 3 * u).reverse()]), cinta, ow * 0.7);
    // el frutero
    const y0 = yb - 0.2 * HH;
    pina(p, ...R1(x + 0.02 * W, y0 - 0.17 * HH), 13.5 * u, 19 * u, u, light, 7);
    cereza(p, ...R1(x - 0.2 * W, y0 - 0.085 * HH), 13 * u, u, '#7cc83c'); // manzana
    p.stroke([R1(x - 0.2 * W, y0 - 0.19 * HH), R1(x - 0.175 * W, y0 - 0.26 * HH)], 2.4 * u, '#6a3c1c');
    p.poly(R(suave([[x - 0.18 * W, y0 - 0.215 * HH], [x - 0.09 * W, y0 - 0.275 * HH], [x - 0.02 * W, y0 - 0.225 * HH], [x - 0.09 * W, y0 - 0.19 * HH]], true, 4)), '#3f9a3a', 1.4 * u);
    cereza(p, ...R1(x + 0.235 * W, y0 - 0.06 * HH), 12.6 * u, u, '#ff8a24'); // naranja
    for (let k = 0; k < 5; k++) p.dot(...R1(x + (0.2 + 0.018 * k) * W, y0 - (0.03 + 0.03 * ((k * 2) % 3)) * HH), 0.9 * u, '#c4560c');
    uvas(p, ...R1(x + 0.41 * W, y0 + 0.02 * HH), 5 * u, u, '#8a3cc8', 1);
    uvas(p, ...R1(x - 0.4 * W, y0 + 0.02 * HH), 5 * u, u, '#c8e04c', -1);
    p.poly(R(suave([[x - 0.09 * W, y0 + 0.05 * HH], [x + 0.02 * W, y0 - 0.045 * HH], [x + 0.15 * W, y0 - 0.035 * HH], [x + 0.2 * W, y0 + 0.045 * HH], [x + 0.12 * W, y0 + 0.01 * HH], [x + 0.02 * W, y0 + 0.02 * HH]], true, 5)), '#ffd83c', 1.7 * u); // plátano
    for (const [i, j] of [[-0.13, 0.06], [-0.05, 0.085], [0.27, 0.075]]) cereza(p, ...R1(x + i * W, y0 + j * HH), 5.4 * u, u);
    pajarito(p, ...R1(x - 0.12 * W, y0 - 0.33 * HH), 0.92, u, susto);
    // ala ancha ondulada con su flor
    const ala = suave([[x - 0.95 * W, yb + 0.05 * HH], [x - 0.72 * W, yb - 0.035 * HH], [x - 0.42 * W, yb - 0.02 * HH], [x, yb + 0.015 * HH], [x + 0.42 * W, yb - 0.02 * HH], [x + 0.72 * W, yb - 0.035 * HH], [x + 0.95 * W, yb + 0.05 * HH], [x + 0.74 * W, yb + 0.125 * HH], [x + 0.36 * W, yb + 0.085 * HH], [x, yb + 0.1 * HH], [x - 0.36 * W, yb + 0.085 * HH], [x - 0.74 * W, yb + 0.125 * HH]], true, 5);
    p.gradFill(R(ala), mix(c, '#ffffff', 0.1), mul(c, [0.72, 0.66, 0.8]), light, 0.35);
    p.clip(R(ala), () => conAlfa(p, 0.8, () => p.stroke(R([[x - 0.86 * W, yb + 0.05 * HH], [x - 0.7 * W, yb + 0.09 * HH], [x - 0.36 * W, yb + 0.055 * HH], [x, yb + 0.068 * HH], [x + 0.36 * W, yb + 0.055 * HH], [x + 0.7 * W, yb + 0.09 * HH], [x + 0.86 * W, yb + 0.05 * HH]]), 2 * u, mix(c, '#ffffff', 0.5))));
    p.poly(R(ala), null, ow * 0.95);
  } else if (S.gorra) {
    const c = S.gorra, yb = crown + 0.2 * HH;
    const f = suave([[x - 0.51 * W, yb + 0.02 * HH], [x - 0.6 * W, yb - 0.09 * HH], [x - 0.5 * W, yb - 0.25 * HH], [x - 0.2 * W, yb - 0.335 * HH], [x + 0.14 * W, yb - 0.33 * HH], [x + 0.47 * W, yb - 0.25 * HH], [x + 0.6 * W, yb - 0.1 * HH], [x + 0.51 * W, yb + 0.02 * HH], [x + 0.2 * W, yb + 0.0 * HH], [x, yb - 0.005 * HH], [x - 0.2 * W, yb + 0.0 * HH]], true, 5);
    relleno(f, c, FIELTRO, 0.55 * W);
    p.clip(R(f), () => {
      for (let i = -8; i <= 8; i++) conAlfa(p, 0.4, () => p.stroke(R([[x + i * 0.085 * W, yb - 0.4 * HH], [x + i * 0.1 * W, yb + 0.1 * HH]]), 1.3 * u, i % 2 ? shade(c, 0.6) : mix(c, '#ffffff', 0.4)));
      for (let j = 0; j < 5; j++) conAlfa(p, 0.35, () => p.stroke(R(sag(x, yb - (0.03 + 0.08 * j) * HH, 0.6 * W, -4 * u)), 1.3 * u, shade(c, 0.6)));
      for (const k of [-0.3, 0.3]) p.stroke(R(curve([x + k * W, yb], [x + k * 0.8 * W, yb - 0.2 * HH], [x, yb - 0.33 * HH])), 1.6 * u, shade(c, 0.52));
    });
    p.poly(R(f), null, ow);
    p.ell(...R1(x, yb - 0.325 * HH), 4.4 * u, 3 * u, shade(c, 0.84), 1.5 * u);
    const v = side
      ? suave([[x + 0.1 * W, yb - 0.02 * HH], [x + 0.5 * W, yb - 0.06 * HH], [x + 0.78 * W, yb + 0.02 * HH], [x + 0.74 * W, yb + 0.075 * HH], [x + 0.4 * W, yb + 0.05 * HH], [x + 0.1 * W, yb + 0.05 * HH]], true, 5)
      : suave([[x - 0.46 * W, yb - 0.02 * HH], [x, yb - 0.055 * HH], [x + 0.46 * W, yb - 0.02 * HH], [x + 0.5 * W, yb + 0.07 * HH], [x + 0.25 * W, yb + 0.075 * HH], [x, yb + 0.07 * HH], [x - 0.25 * W, yb + 0.075 * HH], [x - 0.5 * W, yb + 0.07 * HH]], true, 5);
    p.gradFill(R(v), shade(c, 0.95), mul(c, [0.6, 0.58, 0.68]), light, 0.35);
    p.poly(R(v), null, ow * 0.9);
  } else if (S.tiroles) {
    const [c, cor] = S.tiroles, yb = crown + 0.145 * HH, s = facing || 1;
    // brocha de gamuza y pluma
    const bx = x + (side ? -0.1 : 0.31 * s) * W;
    for (let i = 0; i < 15; i++) { const g = (i - 7) * 5.4 * 1 + 10 * s; p.stroke([R1(bx, yb - 0.1 * HH), R1(bx + Math.sin(rad(g)) * 54 * u, yb - 0.1 * HH - Math.cos(rad(g)) * 54 * u)], 3 * u, i % 2 ? '#5a3a24' : '#8a5c34'); }
    for (let i = 0; i < 15; i++) { const g = (i - 7) * 5.4 * 1 + 10 * s; p.dot(...R1(bx + Math.sin(rad(g)) * 54 * u, yb - 0.1 * HH - Math.cos(rad(g)) * 54 * u), 2.4 * u, '#fff3dc'); }
    const w = side ? 0.42 : 0.44;
    const copa = suave([[x - w * W, yb + 3 * u], [x - 0.9 * w * W, yb - 0.2 * HH], [x - 0.6 * w * W, yb - 0.43 * HH], [x - 0.2 * w * W, yb - 0.4 * HH], [x + 0.12 * w * W, yb - 0.38 * HH], [x + 0.58 * w * W, yb - 0.45 * HH], [x + 0.9 * w * W, yb - 0.2 * HH], [x + w * W, yb + 3 * u]], true, 5);
    relleno(copa, c, FIELTRO, 0.5 * W);
    p.clip(R(copa), () => {
      p.stroke(R(curve([x - 0.02 * W, yb - 0.41 * HH], [x - 0.04 * W, yb - 0.3 * HH], [x + 0.02 * W, yb - 0.2 * HH])), 2 * u, shade(c, 0.5));
      conAlfa(p, 0.5, () => pincel(p, R(curve([x - 0.3 * W, yb - 0.12 * HH], [x - 0.27 * W, yb - 0.28 * HH], [x - 0.18 * W, yb - 0.38 * HH])), 1.6 * u, 5 * u, mix(c, '#ffffff', 0.5)));
    });
    p.poly(R(copa), null, ow);
    for (const [d, g] of [[0.015, 0], [0.055, 1], [0.095, 0]] as const) { // cordón trenzado
      const l = sag(x, yb - d * HH, w * 1.01 * W, 3 * u, 22);
      p.stroke(R(l), 5.4 * u, INK); p.stroke(R(l), 3.2 * u, cor);
      for (let i = g; i < 22; i += 2) p.dot(...R1(...l[i]), 1.2 * u, shade(cor, 0.6));
    }
    p.ell(...R1(bx, yb - 0.05 * HH), 6.4 * u, 6.4 * u, '#f2c14a', 1.7 * u);
    p.dot(...R1(bx, yb - 0.05 * HH), 2.6 * u, '#d2342c');
    const A = side ? 0.64 : 0.7;
    const ala = suave([[x - A * W, yb - 0.045 * HH], [x - 0.42 * W, yb - 0.02 * HH], [x, yb + 0.015 * HH], [x + 0.42 * W, yb - 0.02 * HH], [x + A * W, yb - 0.045 * HH], [x + A * 1.02 * W, yb + 0.03 * HH], [x + 0.42 * W, yb + 0.08 * HH], [x, yb + 0.1 * HH], [x - 0.42 * W, yb + 0.08 * HH], [x - A * 1.02 * W, yb + 0.03 * HH]], true, 5);
    p.gradFill(R(ala), mix(c, '#ffffff', 0.1), mul(c, [0.7, 0.7, 0.76]), light, 0.35);
    p.poly(R(ala), null, ow * 0.95);
  }
};
const CON_SOMBRERO = (S?: Feria) => !!S && !!(S.canotier || S.bombin || S.frutas || S.gorra || S.tiroles);
export const feriaSombrero = (p: Pen, o: Outfit, H: Blob, cx: number, hc: number, light: number, ow: number, facing: number, side: boolean, expr = '') => {
  const S = o.feria;
  if (!S) return;
  const W = 2 * H.a, u = W / 100, crown = hc - H.b;
  if (CON_SOMBRERO(S)) sombrero(p, S, H, cx, hc, light, ow, facing, side, ['scared', 'shout', 'shock', 'cry', 'agony', 'wow'].includes(expr));
  if (S.lazo) lazada(p, cx + (side ? -0.12 * W : 0.02 * W), crown + 4 * u, 1.35, u, S.lazo);
  if (S.cascos) {
    const c = S.cascos, x = cx + (side ? 0 : 1.5 * u * facing);
    const arco = (r: number, k: number): P2[] => { const o2: P2[] = []; for (let i = 0; i <= 26; i++) { const t = PI + (i / 26) * PI; o2.push([x + r * Math.cos(t) * (side ? 0.24 : 1), hc + 2 * u + k * Math.sin(t)]); } return o2; };
    p.band(arco(H.a + 5 * u, H.b + 6 * u), c, 7 * u, 1.9 * u, 'round');
    conAlfa(p, 0.6, () => p.stroke(arco(H.a + 6 * u, H.b + 7.4 * u).slice(5, 15), 1.8 * u, mix(c, '#ffffff', 0.6)));
    for (const s of side ? [0] : [-1, 1]) {
      const ex = x + s * (H.a + 4 * u), ey = hc + 6 * u;
      p.shadedFill(suave([[ex - 10 * u, ey - 15 * u], [ex + 10 * u, ey - 15 * u], [ex + 13 * u, ey], [ex + 10 * u, ey + 16 * u], [ex - 10 * u, ey + 16 * u], [ex - 13 * u, ey]], true, 5), c, mul(c, FIELTRO), light, 18 * u);
      p.poly(suave([[ex - 10 * u, ey - 15 * u], [ex + 10 * u, ey - 15 * u], [ex + 13 * u, ey], [ex + 10 * u, ey + 16 * u], [ex - 10 * u, ey + 16 * u], [ex - 13 * u, ey]], true, 5), null, ow * 0.85);
      p.ell(ex, ey, 6 * u, 8 * u, mix(c, '#ffffff', 0.5), 1.4 * u);
    }
  }
  if (S.lapiz) {
    const s = side ? -1 : -(facing || 1), x = cx + s * 0.47 * W, y = hc - 8 * u;
    p.band([[x - 12 * u * s, y + 9 * u], [x + 15 * u * s, y - 12 * u]], '#ffc83c', 5.4 * u, 1.5 * u);
    p.poly([[x + 13 * u * s, y - 14 * u], [x + 17 * u * s, y - 10 * u], [x + 23 * u * s, y - 18 * u]], '#f2d2a8', 1.3 * u);
  }
  if (S.espuma) {
    const k = S.espuma, b: [number, number, number][] = [[-0.34, 0.1, 12], [-0.18, 0.0, 15], [0.02, -0.05, 17], [0.2, 0.0, 15], [0.36, 0.1, 12], [-0.42, 0.24, 8], [0.44, 0.26, 9], [-0.08, 0.09, 13], [0.12, 0.1, 13]];
    for (const [i, j, r] of b) p.ell(cx + i * W, crown + j * 2 * H.b, r * u * k, r * 0.92 * u * k, '#fffdf4', 1.7 * u);
    for (const [i, j, r] of b) { p.ell(cx + i * W, crown + j * 2 * H.b + 1 * u, r * 0.9 * u * k, r * 0.8 * u * k, '#fffdf4', 0); p.arc(cx + i * W, crown + j * 2 * H.b, r * 0.62 * u * k, r * 0.6 * u * k, 20, 110, 1.5 * u, '#d8cdb8'); }
  }
};
/** el sombrero solo, volando: igual que en su cabeza, con el centro en (300, 300) */
export const sombreroVolando = (p: Pen, o: Outfit, light: number, H: Blob, facing: number) => {
  if (o.feria) sombrero(p, o.feria, H, 300, 300 + 1.05 * H.b, light, (5 * 2 * H.a) / 100, facing, false, true);
};

// ------------------------------------------------------------------------------------------------ cabeza
export const feriaDetras = (p: Pen, o: Outfit, H: Blob, cx: number, hc: number, light: number, ow: number, side: boolean) => {
  const S = o.feria;
  if (!S?.trenzas) return;
  const W = 2 * H.a, u = W / 100, c = S.trenzas;
  for (const s of side ? [-0.55] : [-1, 1]) {
    const x0 = cx + s * 0.95 * H.a;
    for (let i = 5; i >= 0; i--) {
      const x = x0 + s * (3 + 1.6 * i) * u, y = hc + (0.34 + 0.23 * i) * H.b, r = (11.5 - 0.7 * i) * u;
      const f = suave([[x - r, y - 0.55 * r], [x, y - 0.95 * r], [x + r, y - 0.55 * r], [x + 0.72 * r, y + 0.62 * r], [x, y + 1.0 * r], [x - 0.72 * r, y + 0.62 * r]], true, 4);
      p.shadedFill(f, c, mul(c, PELO), light, r * 1.4);
      p.poly(f, null, ow * 0.62);
      p.stroke(curve([x - 0.55 * r, y - 0.35 * r], [x + 0.05 * r, y + 0.1 * r], [x, y + 0.75 * r]), 1.5 * u, shade(c, 0.55));
      conAlfa(p, 0.6, () => p.stroke([[x - 0.3 * r, y - 0.55 * r], [x + 0.4 * r, y - 0.5 * r]], 1.8 * u, mix(c, '#ffffff', 0.5)));
    }
    const x = x0 + s * 12.6 * u, y = hc + 1.66 * H.b;
    p.poly(suave([[x - 5 * u, y - 4 * u], [x + 5 * u, y - 4 * u], [x + 8 * u, y + 13 * u], [x, y + 9 * u], [x - 8 * u, y + 13 * u]], true, 4), c, ow * 0.55);
    lazada(p, x, y - 4 * u, 0.62, u, '#e4324a');
  }
};
export const feriaCara = (p: Pen, o: Outfit, H: Blob, cx: number, hc: number, facing: number, side: boolean) => {
  const S = o.feria;
  if (!S) return;
  const u = (2 * H.a) / 100, x = side ? cx + 27 * u : cx + 8 * u * facing;
  if (S.patillas && !side) for (const s of [-1, 1]) {
    const f = suave([[cx + s * 0.99 * H.a, hc - 8 * u], [cx + s * 0.8 * H.a, hc - 4 * u], [cx + s * 0.72 * H.a, hc + 14 * u], [cx + s * 0.78 * H.a, hc + 30 * u], [cx + s * 0.98 * H.a, hc + 26 * u], [cx + s * 1.1 * H.a, hc + 10 * u]], true, 4);
    p.poly(f, S.patillas, 1.8 * u);
    for (const k of [0.84, 0.94]) p.stroke([[cx + s * k * H.a, hc + 2 * u], [cx + s * (k - 0.02) * H.a, hc + 20 * u]], 1.3 * u, shade(S.patillas, 0.62));
  }
  if (S.manillar) {
    const c = S.manillar;
    for (const s of side ? [1] : [-1, 1]) {
      const f = suave([[x, hc + 9.6 * u], [x + s * 9 * u, hc + 8.4 * u], [x + s * 19 * u, hc + 13.2 * u], [x + s * 27 * u, hc + 12.4 * u], [x + s * 30.5 * u, hc + 6 * u], [x + s * 27.4 * u, hc + 1.2 * u], [x + s * 34.4 * u, hc + 2.6 * u], [x + s * 35.8 * u, hc + 10.4 * u], [x + s * 29 * u, hc + 18.4 * u], [x + s * 16 * u, hc + 19.4 * u], [x + s * 5 * u, hc + 16.8 * u], [x, hc + 15 * u]], true, 4);
      p.poly(f, c, 1.9 * u);
      conAlfa(p, 0.6, () => p.stroke(curve([x + s * 5 * u, hc + 11.6 * u], [x + s * 15 * u, hc + 13.4 * u], [x + s * 26 * u, hc + 14.4 * u]), 1.7 * u, mix(c, '#ffffff', 0.5)));
    }
  }
};

/** barba cerrada de perfil: de la patilla a la barbilla, por la mandíbula, con el bigote encima de la boca */
export const feriaBarbaLado = (p: Pen, c: string, piel: string, hp: P2[], H: Blob, hx: number, hc: number, light: number, ow: number) => {
  const a = H.a, b = H.b, u = (2 * a) / 100, n = hp.length;
  const baja = (q: P2) => q[1] > hc + 0.16 * b && q[0] > hx - 0.42 * a, i0 = hp.findIndex((q, i) => baja(q) && !baja(hp[(i + n - 1) % n])), jaw: P2[] = [];
  for (let i = 0; i < n && baja(hp[(i0 + i) % n]); i++) { const [qx, qy] = hp[(i0 + i) % n], k = 1.05 + 0.025 * Math.sin(i * 1.7); jaw.push([hx + (qx - hx) * k, hc + (qy - hc) * (k + 0.04)]); }
  const der = jaw[0][0] > jaw[jaw.length - 1][0] ? jaw : jaw.slice().reverse(); // de la nariz a la patilla
  const alto = suave([[hx - 0.46 * a, hc + 0.3 * b], [hx - 0.36 * a, hc - 0.2 * b], [hx - 0.2 * a, hc - 0.16 * b], [hx - 0.1 * a, hc + 0.3 * b], [hx + 0.24 * a, hc + 0.34 * b], [hx + 0.5 * a, hc + 0.2 * b], [hx + 0.8 * a, hc + 0.2 * b], [hx + 1.0 * a, hc + 0.3 * b]], false, 4);
  const f = [...der, ...alto];
  p.shadedFill(f, c, shade(c, 0.6), light, a);
  p.clip(f, () => { for (const k of [-0.3, -0.1, 0.12, 0.34, 0.56, 0.78]) conAlfa(p, 0.6, () => p.stroke(curve([hx + (k + 0.06) * a, hc + 0.36 * b], [hx + k * a, hc + 0.66 * b], [hx + (k - 0.14) * a, hc + 1.05 * b]), 1.6 * u, mix(c, '#ffffff', 0.35))); });
  p.poly(f, null, ow * 0.7);
  p.ell(hx + 0.68 * a, hc + 0.44 * b, 0.23 * a, 0.14 * b, piel, 0);
};

// ------------------------------------------------------------------------------------------------ cuerpo (con el recorte del torso puesto)
export const feriaTorso = (p: Pen, o: Outfit, cx: number, a: number, chin: number, yb: number, HH: number, u: number, light: number) => {
  const S = o.feria;
  if (!S) return;
  if (S.rayas) for (let i = -6; i <= 6; i++) if (Math.abs(i) !== 0) p.band([[cx + i * 0.21 * a, chin - 0.1 * HH], [cx + i * 0.23 * a, yb + 0.1 * HH]], S.rayas, 0.075 * a, 0);
  if (S.cuadros) {
    const [c1, c2] = S.cuadros;
    for (let i = -6; i <= 6; i++) conAlfa(p, 0.55, () => p.band([[cx + i * 0.24 * a, chin - 0.1 * HH], [cx + i * 0.25 * a, yb + 0.1 * HH]], i % 2 ? c1 : c2, 0.05 * a, 0));
    for (let j = 0; j < 9; j++) conAlfa(p, 0.55, () => p.band([[cx - 1.3 * a, chin + j * 0.12 * HH], [cx + 1.3 * a, chin + j * 0.12 * HH]], j % 2 ? c1 : c2, 0.05 * a, 0));
  }
  if (S.rayas || S.cuadros) { // solapas y botones, por encima de las rayas
    const y1 = chin + 0.52 * HH;
    p.poly([[cx - 0.36 * a, chin - 0.04 * HH], [cx + 0.36 * a, chin - 0.04 * HH], [cx, y1]], o.collar ?? '#ffffff', 1.5 * u);
    for (const s of [-1, 1]) p.poly([[cx + s * 0.28 * a, chin - 0.06 * HH], [cx + s * 0.66 * a, chin + 0.02 * HH], [cx + s * 0.74 * a, chin + 0.2 * HH], [cx + s * 0.6 * a, chin + 0.22 * HH], [cx, y1 + 0.02 * HH], [cx + s * 0.1 * a, chin + 0.24 * HH]], mix(o.jacket, S.rayas ?? S.cuadros![0], 0.1), 1.7 * u);
    p.stroke([[cx, y1], [cx, yb + 0.1 * HH]], 1.8 * u, INK);
    for (const y of [0.62, 0.8]) { p.dot(cx + 0.1 * a, chin + y * HH, 3.6 * u, INK); p.dot(cx + 0.1 * a, chin + y * HH, 2.6 * u, '#f2c14a'); }
    const py = chin + 0.12 * HH; // pajarita
    for (const s of [-1, 1]) p.poly(suave([[cx, py], [cx + s * 0.3 * a, py - 0.09 * HH], [cx + s * 0.34 * a, py + 0.09 * HH]], true, 3), o.bow ?? '#d2242c', 1.5 * u);
    p.ell(cx, py, 0.09 * a, 0.055 * HH, mix(o.bow ?? '#d2242c', '#ffffff', 0.2), 1.4 * u);
  }
  if (S.tirantes) {
    for (const s of [-1, 1]) {
      p.band([[cx + s * 0.42 * a, chin - 0.06 * HH], [cx + s * 0.5 * a, yb + 0.05 * HH]], S.tirantes, 0.17 * a, 1.6 * u);
      p.ell(cx + s * 0.495 * a, yb - 0.09 * HH, 4 * u, 3.4 * u, '#f2c14a', 1.4 * u);
    }
    p.stroke([[cx, chin + 0.04 * HH], [cx, yb]], 1.5 * u, shade(o.jacket, 0.6));
    for (const y of [0.18, 0.4, 0.62]) p.dot(cx, chin + y * HH, 2 * u, shade(o.jacket, 0.5));
  }
  if (S.cuero) {
    const c = S.cuero;
    for (const s of [-1, 1]) p.band([[cx + s * 0.44 * a, chin - 0.06 * HH], [cx + s * 0.5 * a, yb + 0.06 * HH]], c, 0.21 * a, 1.7 * u);
    p.band([[cx - 0.46 * a, chin + 0.32 * HH], [cx + 0.46 * a, chin + 0.32 * HH]], c, 0.2 * HH, 1.7 * u);
    for (const s of [-1, 1]) { conAlfa(p, 0.9, () => p.stroke([[cx + s * 0.44 * a, chin], [cx + s * 0.5 * a, yb]], 1.4 * u, '#ffd98a')); }
    // corazón bordado
    p.poly(suave([[cx, chin + 0.38 * HH], [cx - 0.16 * a, chin + 0.3 * HH], [cx - 0.09 * a, chin + 0.255 * HH], [cx, chin + 0.29 * HH], [cx + 0.09 * a, chin + 0.255 * HH], [cx + 0.16 * a, chin + 0.3 * HH]], true, 4), '#e4324a', 1.3 * u);
    p.band([[cx - 1.3 * a, yb - 0.02 * HH], [cx + 1.3 * a, yb - 0.02 * HH]], c, 0.2 * HH, 1.7 * u);
  }
  if (S.dirndl) {
    const [corp, , cor] = S.dirndl, y0 = chin + 0.2 * HH;
    const f: P2[] = [[cx - 1.2 * a, y0 + 0.02 * HH], [cx - 0.62 * a, y0 - 0.12 * HH], [cx - 0.42 * a, y0 + 0.02 * HH], [cx, y0 + 0.08 * HH], [cx + 0.42 * a, y0 + 0.02 * HH], [cx + 0.62 * a, y0 - 0.12 * HH], [cx + 1.2 * a, y0 + 0.02 * HH], [cx + 1.2 * a, yb + 0.4 * HH], [cx - 1.2 * a, yb + 0.4 * HH]];
    p.poly(f, corp, 1.8 * u);
    for (const s of [-1, 1]) p.band([[cx + s * 0.6 * a, chin - 0.1 * HH], [cx + s * 0.62 * a, y0 + 0.02 * HH]], corp, 0.2 * a, 1.6 * u);
    for (let k = 0; k < 4; k++) for (const s of [-1, 1]) p.stroke([[cx + s * 0.2 * a, chin + (0.34 + 0.1 * k) * HH], [cx - s * 0.2 * a, chin + (0.42 + 0.1 * k) * HH]], 2 * u, cor);
    for (let k = 0; k < 5; k++) for (const s of [-1, 1]) p.dot(cx + s * 0.2 * a, chin + (0.34 + 0.1 * k) * HH, 2.4 * u, '#f2d27a');
    for (let i = -3; i <= 3; i++) p.dot(cx + i * 0.13 * a, y0 + (0.055 - 0.006 * i * i) * HH, 1.9 * u, '#ffffff');
  }
  if (S.marinera) {
    const [c, l] = S.marinera;
    p.poly([[cx - 0.98 * a, chin - 0.05 * HH], [cx + 0.98 * a, chin - 0.05 * HH], [cx + 0.86 * a, chin + 0.22 * HH], [cx + 0.3 * a, chin + 0.2 * HH], [cx, chin + 0.42 * HH], [cx - 0.3 * a, chin + 0.2 * HH], [cx - 0.86 * a, chin + 0.22 * HH]], c, 1.7 * u);
    p.stroke([[cx - 0.82 * a, chin + 0.15 * HH], [cx - 0.3 * a, chin + 0.13 * HH], [cx, chin + 0.33 * HH], [cx + 0.3 * a, chin + 0.13 * HH], [cx + 0.82 * a, chin + 0.15 * HH]], 1.8 * u, '#ffffff');
    lazada(p, cx, chin + 0.4 * HH, 0.75, u, l);
  }
  void light;
};
/** delantal del dirndl, sobre la falda */
export const feriaFalda = (p: Pen, o: Outfit, cx: number, a: number, chin: number, yb: number, HH: number, u: number) => {
  const S = o.feria;
  if (!S?.dirndl) return;
  const [, del, cor] = S.dirndl, y0 = chin + 0.72 * HH;
  const f = [...curve([cx - 0.3 * a, y0], [cx - 0.42 * a, y0 + 0.5 * (yb - y0)], [cx - 0.6 * a, yb - 0.08 * HH], 10), ...curve([cx + 0.6 * a, yb - 0.08 * HH], [cx + 0.42 * a, y0 + 0.5 * (yb - y0)], [cx + 0.3 * a, y0], 10)];
  p.poly(f, del, 1.7 * u);
  p.clip(f, () => {
    for (let k = -4; k <= 4; k++) conAlfa(p, 0.5, () => p.stroke(curve([cx + k * 0.05 * a, y0], [cx + k * 0.09 * a, y0 + 0.5 * (yb - y0)], [cx + k * 0.15 * a, yb]), 1.3 * u, shade(del, 0.66)));
    p.stroke([[cx - a, yb - 0.17 * HH], [cx + a, yb - 0.17 * HH]], 3 * u, cor);
  });
  p.band([[cx - 0.62 * a, y0 - 0.01 * HH], [cx + 0.62 * a, y0 - 0.01 * HH]], del, 0.09 * HH, 1.6 * u);
  lazada(p, cx - 0.34 * a, y0, 0.66, u, del);
};
/** mangas de farol, por encima de los brazos */
export const feriaHombros = (p: Pen, o: Outfit, cx: number, a: number, chin: number, HH: number, u: number, light: number) => {
  const S = o.feria;
  if (!S?.farol) return;
  const c = S.farol;
  for (const s of [-1, 1]) {
    const x = cx + s * 1.02 * a, y = chin + 0.13 * HH, r = 0.44 * a;
    const f = suave([[x - s * 0.9 * r, y - 0.7 * r], [x + s * 0.1 * r, y - 1.02 * r], [x + s * 0.98 * r, y - 0.38 * r], [x + s * 0.96 * r, y + 0.5 * r], [x + s * 0.2 * r, y + 0.98 * r], [x - s * 0.62 * r, y + 0.72 * r]], true, 5);
    p.shadedFill(f, c, mul(c, [0.68, 0.64, 0.78]), light, r * 1.4);
    p.clip(f, () => { for (const k of [-0.5, 0, 0.5]) p.stroke(curve([x + s * k * r, y - 0.95 * r], [x + s * (k * 1.5 + 0.1) * r, y], [x + s * k * 0.8 * r, y + 0.95 * r]), 1.5 * u, shade(c, 0.6)); });
    p.poly(f, null, 2.1 * u);
  }
};

// ------------------------------------------------------------------------------------------------ objetos en la mano
export type ObjetoFeria = 'helado' | 'jarra' | 'bocadillo' | 'libreta' | 'baston' | 'entrada' | 'jengibre' | 'pretzel' | 'canotierm';
export const OBJETOS_FERIA = new Set<string>(['helado', 'jarra', 'bocadillo', 'libreta', 'baston', 'entrada', 'jengibre', 'pretzel', 'canotierm']);
/** s = lado de la mano en la pantalla */
export const objetoFeria = (p: Pen, tipo: ObjetoFeria, x: number, y: number, u: number, t: number, light: number, s: number) => {
  if (tipo === 'helado') {
    const y0 = y - 6 * u;
    const c: P2[] = [[x - 13 * u, y0 - 12 * u], [x + 13 * u, y0 - 12 * u], [x + 1 * u, y0 + 26 * u], [x - 1 * u, y0 + 26 * u]];
    p.poly(c, '#e8a850', 1.9 * u);
    p.clip(c, () => { for (let k = -4; k <= 4; k++) for (const q of [-1, 1]) p.stroke([[x + k * 7 * u - q * 16 * u, y0 - 14 * u], [x + k * 7 * u + q * 16 * u, y0 + 28 * u]], 1.2 * u, '#a8642a'); });
    for (const [dx, dy, r, col] of [[-8, -20, 12, '#ff9ac0'], [8, -20, 12, '#fff3d6'], [0, -33, 12.5, '#a8e8c8']] as const) {
      p.ell(x + dx * u, y0 + dy * u, r * u, r * u, col, 1.8 * u);
      p.ell(x + (dx + 3) * u, y0 + (dy + 4) * u, r * 0.62 * u, r * 0.52 * u, shade(col, 0.88), 0);
      p.dot(x + (dx - 4) * u, y0 + (dy - 4.6) * u, 2.4 * u, '#ffffff');
    }
    cereza(p, x + 1 * u, y0 - 48 * u, 5.6 * u, u);
  } else if (tipo === 'jarra') {
    const w = 21 * u, h = 44 * u, y0 = y - 30 * u, sl = 2.2 * u * Math.sin(t * 6);
    p.arc(x + s * (w + 5 * u), y0 + 0.5 * h, 11 * u, 15 * u, s > 0 ? -100 : 80, s > 0 ? 100 : 280, 7.4 * u, INK);
    p.arc(x + s * (w + 5 * u), y0 + 0.5 * h, 11 * u, 15 * u, s > 0 ? -100 : 80, s > 0 ? 100 : 280, 4 * u, '#e4f0f8');
    const f: P2[] = [[x - w, y0], [x + w, y0], [x + 0.92 * w, y0 + h], [x - 0.92 * w, y0 + h]];
    p.shadedFill(f, '#ffb422', '#d87a10', light, w * 1.6);
    p.clip(f, () => {
      for (const k of [-0.62, -0.2, 0.22, 0.64]) { p.poly(suave([[x + (k - 0.17) * w, y0 + 0.3 * h], [x + (k + 0.17) * w, y0 + 0.3 * h], [x + (k + 0.17) * w, y0 + 0.84 * h], [x + (k - 0.17) * w, y0 + 0.84 * h]], true, 3), '#ffcf5a', 1.3 * u); }
      for (let i = 0; i < 8; i++) p.dot(x + (az(31, i) * 1.7 - 0.85) * w, y0 + ((az(32, i) + 1 - ((t * 0.7 + az(33, i)) % 1)) % 1) * h, 1.7 * u, '#fff2b8');
      conAlfa(p, 0.6, () => p.band([[x - 0.78 * w, y0], [x - 0.74 * w, y0 + h]], '#ffffff', 3.4 * u, 0));
    });
    p.poly(f, null, 2.4 * u);
    p.band([[x - 0.98 * w, y0 + h], [x + 0.98 * w, y0 + h]], '#dcecf6', 5 * u, 1.8 * u, 'round');
    const b: [number, number, number][] = [[-0.86, 0, 9], [-0.42, -5, 11.5], [0.06, -7, 12.5], [0.5, -5, 11], [0.9, 0, 9], [-0.98 * 1, 11, 6.4], [0.62, 8, 7]];
    for (const [i, j, r] of b) p.ell(x + i * w, y0 + j * u + sl * i, r * u, r * 0.9 * u, '#fffdf4', 1.9 * u);
    for (const [i, j, r] of b) p.ell(x + i * w, y0 + j * u + sl * i + 0.8 * u, r * 0.88 * u, r * 0.76 * u, '#fffdf4', 0);
    for (const [i, j, r] of b.slice(0, 5)) p.arc(x + i * w, y0 + j * u + sl * i, r * 0.56 * u, r * 0.5 * u, 30, 120, 1.5 * u, '#d8ccb4');
  } else if (tipo === 'bocadillo') {
    const R = (q: P2[]) => rotPts(q, rad(-s * 16), x, y - 8 * u), y0 = y - 8 * u;
    p.poly(R(suave([[x - 27 * u, y0 + 3 * u], [x + 27 * u, y0 + 3 * u], [x + 25 * u, y0 + 14 * u], [x - 25 * u, y0 + 14 * u]], true, 4)), '#d8964a', 1.8 * u);
    p.poly(R(suave([[x - 30 * u, y0], [x - 18 * u, y0 + 6 * u], [x - 6 * u, y0 + 1 * u], [x + 8 * u, y0 + 7 * u], [x + 20 * u, y0 + 1 * u], [x + 30 * u, y0 + 4 * u], [x + 26 * u, y0 - 4 * u], [x - 27 * u, y0 - 4 * u]], true, 4)), '#6cc84c', 1.5 * u);
    p.poly(R([[x - 26 * u, y0 - 6 * u], [x + 26 * u, y0 - 6 * u], [x + 26 * u, y0 + 0 * u], [x - 26 * u, y0 + 0 * u]]), '#ff8c8c', 1.5 * u);
    p.poly(R([[x - 24 * u, y0 - 9 * u], [x + 24 * u, y0 - 9 * u], [x + 18 * u, y0 - 4 * u], [x + 12 * u, y0 + 3 * u], [x + 4 * u, y0 - 5 * u], [x - 24 * u, y0 - 5 * u]]), '#ffd23c', 1.4 * u);
    p.poly(R(suave([[x - 28 * u, y0 - 9 * u], [x - 20 * u, y0 - 20 * u], [x, y0 - 24 * u], [x + 14 * u, y0 - 22 * u], [x + 13 * u, y0 - 16 * u], [x + 20 * u, y0 - 15 * u], [x + 19 * u, y0 - 9 * u]], true, 4)), '#e8a850', 1.9 * u);
    for (const [i, j] of [[-14, -17], [-4, -20], [5, -18], [-8, -14]]) p.ell(...R([[x + i * u, y0 + j * u]])[0], 1.8 * u, 1.1 * u, '#fff3d6', 0);
  } else if (tipo === 'libreta') {
    const R = (q: P2[]) => rotPts(q, rad(s * 8), x, y - 14 * u), x0 = x, y0 = y - 16 * u;
    p.poly(R([[x0 - 22 * u, y0 - 27 * u], [x0 + 22 * u, y0 - 27 * u], [x0 + 22 * u, y0 + 29 * u], [x0 - 22 * u, y0 + 29 * u]]), '#8a3a24', 2 * u);
    p.poly(R([[x0 - 19 * u, y0 - 24 * u], [x0 + 20 * u, y0 - 24 * u], [x0 + 20 * u, y0 + 26 * u], [x0 - 19 * u, y0 + 26 * u]]), '#fff8e4', 1.4 * u);
    // el esquema: la sala cuadrada, la rueda con su flecha y el monigote quieto en medio
    p.stroke(R([[x0 - 11 * u, y0 - 12 * u], [x0 + 12 * u, y0 - 12 * u], [x0 + 12 * u, y0 + 11 * u], [x0 - 11 * u, y0 + 11 * u], [x0 - 11 * u, y0 - 12 * u]]), 2 * u, '#2a3a7a');
    const c = R([[x0 + 0.5 * u, y0 - 0.5 * u]])[0];
    p.arc(c[0], c[1], 17.5 * u, 17.5 * u, 200, 490, 2 * u, '#d2342c');
    p.poly(R([[x0 - 21 * u, y0 - 2 * u], [x0 - 12.5 * u, y0 - 3 * u], [x0 - 18 * u, y0 - 11 * u]]), '#d2342c', 0);
    p.ell(c[0], c[1] - 1 * u, 3.4 * u, 3.4 * u, '#fff8e4', 1.6 * u);
    p.stroke(R([[x0 + 0.5 * u, y0 + 2 * u], [x0 + 0.5 * u, y0 + 8 * u]]), 1.8 * u, INK);
    for (const k of [18, 22]) p.stroke(R([[x0 - 14 * u, y0 + k * u], [x0 + (k > 20 ? 6 : 14) * u, y0 + k * u]]), 1.5 * u, '#7a86b0');
  } else if (tipo === 'baston') {
    p.band([[x - s * 4 * u, y - 62 * u], [x + s * 10 * u, y + 70 * u]], '#2a1d2c', 4.6 * u, 1.2 * u, 'round');
    p.ell(x - s * 4.6 * u, y - 66 * u, 9 * u, 9 * u, '#ffd23c', 2 * u);
    p.dot(x - s * 7 * u, y - 69 * u, 2.4 * u, '#ffffff');
  } else if (tipo === 'entrada') {
    const R = (q: P2[]) => rotPts(q, rad(-s * 12), x, y - 12 * u), y0 = y - 14 * u;
    const f: P2[] = [[x - 25 * u, y0 - 12 * u], [x + 25 * u, y0 - 12 * u], [x + 25 * u, y0 - 3 * u], [x + 21 * u, y0], [x + 25 * u, y0 + 3 * u], [x + 25 * u, y0 + 12 * u], [x - 25 * u, y0 + 12 * u], [x - 25 * u, y0 + 3 * u], [x - 21 * u, y0], [x - 25 * u, y0 - 3 * u]];
    p.poly(R(f), '#ffc83c', 1.9 * u);
    p.poly(R([[x - 17 * u, y0 - 8 * u], [x + 17 * u, y0 - 8 * u], [x + 17 * u, y0 + 8 * u], [x - 17 * u, y0 + 8 * u]]), '#fff3d6', 1.3 * u);
    p.stroke(R([[x - 9 * u, y0 + 4 * u], [x, y0 - 5 * u], [x + 9 * u, y0 + 4 * u]]), 1.8 * u, '#c8283c');
    p.band(R([[x - 6 * u, y0 + 4 * u], [x + 6 * u, y0 + 4 * u]]), '#c8283c', 2.8 * u, 0);
  } else if (tipo === 'jengibre') {
    const y0 = y - 22 * u, c = (k: number): P2[] => suave([[x, y0 + 26 * k * u], [x - 25 * k * u, y0 + 1 * k * u], [x - 22 * k * u, y0 - 18 * k * u], [x - 8 * k * u, y0 - 21 * k * u], [x, y0 - 11 * k * u], [x + 8 * k * u, y0 - 21 * k * u], [x + 22 * k * u, y0 - 18 * k * u], [x + 25 * k * u, y0 + 1 * k * u]], true, 5);
    p.stroke(curve([x - 12 * u, y0 - 18 * u], [x, y0 - 44 * u], [x + 12 * u, y0 - 18 * u]), 2.6 * u, '#e4324a');
    p.shadedFill(c(1), '#b8682c', '#7c3e18', light, 30 * u);
    p.poly(c(1), null, 2.1 * u);
    for (const q of c(0.86).filter((_, i) => i % 4 === 0)) p.dot(q[0], q[1], 2.4 * u, '#ffffff');
    p.ell(x, y0 - 1 * u, 6 * u, 5.4 * u, '#ff7cb0', 1.4 * u);
    for (let k = 0; k < 5; k++) p.ell(x + 7 * u * Math.cos(k * 1.257), y0 - 1 * u + 7 * u * Math.sin(k * 1.257), 3.4 * u, 3.4 * u, '#fff3f8', 1 * u);
    p.dot(x, y0 - 1 * u, 3 * u, '#ffd23c');
  } else if (tipo === 'pretzel') {
    const y0 = y - 18 * u, e = suave([[x - 5 * u, y0 + 21 * u], [x + 13 * u, y0 + 4 * u], [x + 22 * u, y0 - 10 * u], [x + 12 * u, y0 - 21 * u], [x, y0 - 8 * u], [x - 12 * u, y0 - 21 * u], [x - 22 * u, y0 - 10 * u], [x - 13 * u, y0 + 4 * u], [x + 5 * u, y0 + 21 * u]], false, 5);
    p.stroke(e, 12.4 * u, INK); p.stroke(e, 8.6 * u, '#b8642a');
    conAlfa(p, 0.7, () => p.stroke(e.map(([a, b]): P2 => [a - 1.4 * u, b - 1.8 * u]), 2.6 * u, '#e8a458'));
    e.filter((_, i) => i % 5 === 2).forEach(([a, b], i) => p.dot(a + (i % 2 ? 1.6 : -1.2) * u, b, 1.5 * u, '#ffffff'));
  } else { // canotierm: el sombrero de paja en la mano
    const H: Blob = { a: 100 * (u / 2.36), b: 94 * (u / 2.36), nTop: 2.2, nBot: 2.3, egg: 0, asym: 0, rot: 0, noise: 0, seed: 1 } as Blob;
    sombrero(p, { canotier: ['#ffe2a0', '#d2242c'] }, H, x, y + H.b * 0.62, light, 4.4 * u, 1, false);
  }
};
