// Corte de Dinamarca de 1670 (vídeo 16, la silla trampa, 24-12-2026): pelucas de rizos hasta el pecho, tirabuzones de dama,
// sombreros de plumas, corona, armiño, golas, vestidos de gala y calzones con medias (que se mojan). Se dibujan con la misma Pen
// que el resto; toon.ts los llama en su sitio (piernas, torso, hombros, detrás de la cabeza, en la cara y encima).
// Medidas: a, b = medio ancho y medio alto de la cabeza, u = 1 % de su ancho, HH = 2b.
import { INK, conAlfa, curve, ellPts, mix, mul, pincel, rad, rotPts, shade, suave, type Blob, type Outfit, type P2, type Pen } from './toon';

type C3 = [number, number, number];
const TELA: C3 = [0.64, 0.64, 0.75];
const PELO: C3 = [0.6, 0.56, 0.7];
const PI = Math.PI;
const cl = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));
const L2 = (a: P2, b: P2, t: number): P2 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

export interface Corte {
  /** peluca de caballero: raya en medio, dos picos y cascadas de rizos hasta el pecho (color) */
  rizos?: string;
  /** peinado de dama: raya en medio, moño con perlas y racimos de tirabuzones a los lados (color) */
  tirabuzones?: string;
  /** media melena ondulada de alguien normal (el invitado) */
  melena?: string;
  /** la cabeza que aparece cuando la peluca sale volando: calva con tres pelos */
  calva?: string;
  /** sombrero de ala ancha con plumas: color del fieltro y de las plumas */
  plumas?: [string, string];
  corona?: boolean;
  /** diadema de perlas y piedras (reina) */
  diadema?: string;
  /** esclavina de armiño sobre los hombros */
  armino?: boolean;
  /** banda de seda cruzada (color) con su estrella */
  banda?: string;
  /** bigotito fino de puntas rizadas y perilla (color) */
  mostacho?: string;
  perilla?: string;
  /** gola blanca rizada */
  gola?: boolean;
  /** corbata de encaje con lazo (color del lazo) */
  corbata?: string;
  /** calzones hasta la rodilla (color), con medias blancas, lazos y zapatos de tacón */
  calzon?: string;
  lazos?: string;
  /** cuánto se le han mojado los calzones (0..1) */
  mojado?: number;
  /** vestido de gala: color del peto y del adorno */
  gala?: [string, string];
  /** lunar postizo: lado */
  lunar?: -1 | 1;
  /** ráfaga que le echa el pelo y las plumas a un lado (-1..1) */
  viento?: number;
}

// ------------------------------------------------------------------------------------------------ piezas
/** rizo gordo con su espiral */
const bucle = (p: Pen, x: number, y: number, r: number, s: number, col: string, light: number, u: number, ow: number, alto = 1.08) => {
  const e = ellPts(x, y, r, r * alto);
  p.shadedFill(e, col, mul(col, PELO), light, r * 1.05);
  const sp: P2[] = [];
  for (let i = 0; i <= 26; i++) {
    const t = i / 26, an = s * (t * 7.6) + (s > 0 ? 0.5 : PI - 0.5), q = r * (0.9 - 0.74 * t);
    sp.push([x + q * Math.cos(an), y + q * alto * Math.sin(an)]);
  }
  p.stroke(sp, 1.9 * u, shade(col, 0.52));
  conAlfa(p, 0.6, () => pincel(p, curve([x - s * 0.18 * r - 0.42 * r, y - 0.34 * r], [x - s * 0.1 * r, y - 0.82 * r * alto], [x - s * 0.1 * r + 0.46 * r, y - 0.42 * r]), 1 * u, 3.4 * u, mix(col, '#ffffff', 0.42)));
  p.poly(e, null, ow * 0.62);
};
/** tirabuzón que cuelga: tubo a rayas */
const tirabuzon = (p: Pen, x: number, y: number, w: number, h: number, s: number, col: string, light: number, u: number, ow: number, giro = 0) => {
  const R = (q: P2[]) => rotPts(q, rad(giro), x, y);
  const f = R(suave([[x - w, y], [x - w * 1.12, y + 0.4 * h], [x - w * 0.8, y + 0.85 * h], [x, y + h], [x + w * 0.8, y + 0.85 * h], [x + w * 1.12, y + 0.4 * h], [x + w, y], [x, y - w * 0.8]], true, 5));
  p.shadedFill(f, col, mul(col, PELO), light, w * 1.6);
  p.clip(f, () => {
    for (let k = 0; k < 6; k++) {
      const yy = y - 0.05 * h + (k * h) / 5;
      p.stroke(R(curve([x - s * w * 1.3, yy], [x, yy + 0.16 * h], [x + s * w * 1.3, yy - 0.04 * h])), 1.7 * u, shade(col, 0.54));
      conAlfa(p, 0.55, () => p.stroke(R(curve([x - s * w * 0.7, yy + 0.09 * h], [x, yy + 0.15 * h], [x + s * w * 0.5, yy + 0.08 * h])), 1.7 * u, mix(col, '#ffffff', 0.45)));
    }
  });
  p.poly(f, null, ow * 0.6);
};
/** pluma de avestruz: sigue una curva y acaba enroscada, con sus barbas */
export const pluma = (p: Pen, eje: P2[], w: number, col: string, u: number, light: number, ow: number) => {
  const n = eje.length, A: P2[] = [], B: P2[] = [];
  eje.forEach(([x, y], i) => {
    const a = eje[Math.max(0, i - 1)], b = eje[Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l, t = i / (n - 1);
    const g = w * (0.22 + 0.9 * Math.sin(PI * Math.min(1, 0.1 + 0.86 * t)) ** 0.8) * (i % 2 ? 1.12 : 0.9);
    A.push([x + nx * g, y + ny * g]);
    B.push([x - nx * g, y - ny * g]);
  });
  const f = suave([...A, eje[n - 1], ...B.reverse()], true, 3);
  p.shadedFill(f, col, mul(col, [0.7, 0.66, 0.8]), light, w * 3);
  p.clip(f, () => {
    for (let i = 1; i < n - 1; i++) {
      const [x, y] = eje[i], a = eje[i - 1], l = Math.hypot(x - a[0], y - a[1]) || 1, dx = (x - a[0]) / l, dy = (y - a[1]) / l;
      for (const s of [-1, 1]) conAlfa(p, 0.6, () => p.stroke([[x, y], [x + (dx * 0.8 - s * dy) * w * 1.3, y + (dy * 0.8 + s * dx) * w * 1.3]], 1.1 * u, i % 2 ? shade(col, 0.72) : mix(col, '#ffffff', 0.55)));
    }
  });
  p.poly(f, null, ow * 0.62);
  p.stroke(eje.slice(0, n - 1), 1.7 * u, mix(col, '#ffffff', 0.7));
};
/** lazo de seda con dos caídas */
const lazada = (p: Pen, x: number, y: number, k: number, u: number, col: string) => {
  for (const s of [-1, 1]) p.poly(suave([[x, y], [x + s * 8 * k * u, y + 8 * k * u], [x + s * 11 * k * u, y + 20 * k * u], [x + s * 4 * k * u, y + 18 * k * u]], true, 4), shade(col, 0.8), 1.4 * u);
  for (const s of [-1, 1]) {
    p.poly(suave([[x, y], [x + s * 10 * k * u, y - 9 * k * u], [x + s * 18 * k * u, y - 4 * k * u], [x + s * 16 * k * u, y + 7 * k * u], [x + s * 8 * k * u, y + 5 * k * u]], true, 4), col, 1.5 * u);
    conAlfa(p, 0.7, () => p.stroke([[x + s * 5 * k * u, y - 1.6 * k * u], [x + s * 12 * k * u, y - 3 * k * u]], 1.5 * k * u, mix(col, '#ffffff', 0.55)));
  }
  p.ell(x, y, 4.4 * k * u, 4.8 * k * u, mix(col, '#ffffff', 0.15), 1.4 * u);
};
/** puntilla: banda blanca con el borde en ondas y agujeritos, a lo largo de una curva; h = ancho hacia el lado `s` */
const puntilla = (p: Pen, eje: P2[], h: number, u: number, s: 1 | -1 = 1, ol = 1.6) => {
  const n = eje.length, f: P2[] = [];
  const nor = (i: number): P2 => {
    const a = eje[Math.max(0, i - 1)], b = eje[Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return [(-s * (b[1] - a[1])) / l, (s * (b[0] - a[0])) / l];
  };
  for (let i = 0; i < n; i++) f.push(eje[i]);
  for (let i = n - 1; i >= 0; i--) {
    const [nx, ny] = nor(i), k = h * (0.82 + 0.26 * Math.abs(Math.sin((i / (n - 1)) * PI * Math.round(n / 3.4))));
    f.push([eje[i][0] + nx * k, eje[i][1] + ny * k]);
  }
  p.poly(f, '#ffffff', ol * u);
  for (let i = 1; i < n - 1; i += 2) {
    const [nx, ny] = nor(i);
    p.dot(eje[i][0] + nx * h * 0.55, eje[i][1] + ny * h * 0.55, 1.5 * u, '#b9b3d2');
    p.stroke([[eje[i][0] + nx * h * 0.12, eje[i][1] + ny * h * 0.12], [eje[i][0] + nx * h * 0.36, eje[i][1] + ny * h * 0.36]], 0.9 * u, '#cbc6e0');
  }
};
const perlas = (p: Pen, eje: P2[], r: number, u: number) => {
  for (const [x, y] of eje) {
    p.dot(x, y, r + 1.1 * u);
    p.dot(x, y, r, '#fffaf0');
    p.dot(x - 0.3 * r, y - 0.3 * r, 0.34 * r, '#ffffff');
    p.dot(x + 0.36 * r, y + 0.36 * r, 0.3 * r, '#cfc6dc');
  }
};

// ------------------------------------------------------------------------------------------------ piernas
/** Calzones, medias, lazos y zapatos, de pie, andando o sentado en alto. `k` = 0 sentado … 1 de pie (para levantarse sin saltos);
 *  L y R: cadera, rodilla y tobillo de cada pierna */
export const cortePiernas = (p: Pen, o: Outfit, piernas: [P2, P2, P2][], u: number, HH: number, light: number, sentado: number, yb: number, perfil = false) => {
  const S = o.corte!, c = S.calzon!, laz = S.lazos ?? '#c8283c', m = S.mojado ?? 0;
  const med = m > 0.55 ? '#dfe9f4' : '#fbfafc';
  piernas.forEach(([h, r, f], i) => {
    const s = i || perfil ? 1 : -1;
    // media blanca con su sombra y zapato de tacón con hebilla
    const w0 = 6.6 * u, w1 = 4.9 * u;
    const eje = curve(r, L2(r, f, 0.5), f, 8);
    const A: P2[] = [], B: P2[] = [];
    eje.forEach((q, j) => {
      const a = eje[Math.max(0, j - 1)], b = eje[Math.min(eje.length - 1, j + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      const g = w0 + (w1 - w0) * (j / (eje.length - 1)) + 1.1 * u * Math.sin((PI * j) / (eje.length - 1));
      A.push([q[0] - ((b[1] - a[1]) / l) * g, q[1] + ((b[0] - a[0]) / l) * g]);
      B.push([q[0] + ((b[1] - a[1]) / l) * g, q[1] - ((b[0] - a[0]) / l) * g]);
    });
    const media = [...A, ...B.reverse()];
    p.gradFill(media, med, '#b9b4d0', light, 0.3);
    p.poly(media, null, 2.1 * u);
    const zap = suave([[f[0] - s * 7 * u, f[1] - 5 * u], [f[0] + s * 6 * u, f[1] - 6 * u], [f[0] + s * 19 * u, f[1] + 0.5 * u], [f[0] + s * 20 * u, f[1] + 4.6 * u], [f[0] - s * 7 * u, f[1] + 4.6 * u]], true, 5);
    p.poly([[f[0] - s * 8 * u, f[1] + 1 * u], [f[0] - s * 1 * u, f[1] + 1 * u], [f[0] - s * 1.6 * u, f[1] + 6.4 * u], [f[0] - s * 7.4 * u, f[1] + 6.4 * u]], '#d2342c', 1.4 * u);
    p.poly(zap, o.boots, 1.9 * u);
    p.poly([[f[0] + s * 1 * u, f[1] - 6.5 * u], [f[0] + s * 9 * u, f[1] - 5.5 * u], [f[0] + s * 8.5 * u, f[1] + 0.5 * u], [f[0] + s * 1 * u, f[1] - 0.5 * u]], '#f2c14a', 1.2 * u);
    // pernera abombada hasta la rodilla, recogida con cinta y lazo
    const d: P2 = [r[0] - h[0], r[1] - h[1]], l = Math.hypot(d[0], d[1]) || 1, nx = -d[1] / l, ny = d[0] / l;
    const g = (k: number, q: number): P2 => [h[0] + d[0] * k + nx * q * u, h[1] + d[1] * k + ny * q * u];
    const an = sentado > 0.5 ? 15.5 : 13.5;
    const per = suave([g(-0.12, -an * 0.7), g(0.4, -an), g(0.86, -an * 0.95), g(1.02, -an * 0.66), g(1.02, an * 0.66), g(0.86, an * 0.95), g(0.4, an), g(-0.12, an * 0.7)], true, 5);
    p.gradFill(per, c, mul(c, TELA), light, 0.28);
    p.clip(per, () => {
      for (const q of [-0.5, 0.05, 0.55]) conAlfa(p, 0.7, () => pincel(p, curve(g(1.0, q * an), g(0.6, q * an * 1.25), g(0.12, q * an * 0.8)), 2.6 * u, 0.8 * u, shade(c, 0.62)));
      if (m > 0) { // mancha de agua: baja del asiento por dentro del muslo
        const M = (k: number, q: number): P2 => g(k, -s * q * an);
        const kk = 0.25 + 0.95 * m;
        const man = suave([M(-0.3, 1.4), M(kk * 0.75, 1.5), M(kk, 0.9), M(kk * 0.94, 0.45), M(kk * 1.04, 0.1), M(kk * 0.82, -0.3 - 0.4 * m), M(kk * 0.4, -0.5 - 0.5 * m), M(-0.3, -0.5)], true, 5);
        p.poly(man, mix(shade(c, 0.6), '#3a78b4', 0.42), 0);
        conAlfa(p, 0.75, () => p.stroke(man, 1.6 * u, mix(c, '#bfe8ff', 0.6)));
        for (const [k, q] of [[0.3, 0.7], [0.55, 0.2], [0.7, 0.85]] as P2[]) if (k < kk) conAlfa(p, 0.8, () => p.stroke([M(k, q), M(k + 0.09, q)], 2 * u, '#e6f8ff'));
      }
    });
    p.poly(per, null, 2.6 * u);
    p.band([g(1.0, -an * 0.72), g(1.0, an * 0.72)], laz, 4.4 * u, 1.3 * u, 'round');
    const [lx, ly] = g(1.0, s * an * 0.5 * (sentado > 0.5 ? -1 : -1));
    lazada(p, lx, ly, 0.52, u, laz);
  });
  if (m > 0.3 && !perfil) { // goterones que caen del borde del asiento, entre las piernas
    for (let k = -1; k <= 1; k++) {
      const x = 300 + k * 11 * u, y = yb + (16 + 9 * Math.abs(k)) * u * m;
      p.poly(suave([[x, y - 9 * u], [x + 4 * u, y], [x, y + 5 * u], [x - 4 * u, y]], true, 4), '#8fd6f4', 1.5 * u);
      p.dot(x - 1.2 * u, y, 1.1 * u, '#ffffff');
    }
  }
};

// ------------------------------------------------------------------------------------------------ torso, falda y hombros
/** dentro del torso (o del cuerpo del vestido): banda con estrella, corbata de encaje, peto con lazos */
export const corteTorso = (p: Pen, o: Outfit, cx: number, a: number, chin: number, yb: number, HH: number, u: number, light: number) => {
  const S = o.corte;
  if (!S) return;
  if (S.gala) {
    const [peto, ad] = S.gala, y0 = chin + 0.04 * HH;
    const v: P2[] = [[cx - 0.52 * a, y0], [cx + 0.52 * a, y0], [cx + 0.3 * a, chin + 0.34 * HH], [cx, chin + 0.56 * HH], [cx - 0.3 * a, chin + 0.34 * HH]];
    p.poly(v, peto, 1.6 * u);
    p.clip(v, () => {
      for (let k = 0; k < 4; k++) for (const s of [-1, 1]) conAlfa(p, 0.8, () => p.stroke(curve([cx, chin + (0.1 + 0.12 * k) * HH], [cx + s * 0.18 * a, chin + (0.03 + 0.12 * k) * HH], [cx + s * 0.44 * a, chin + (0.1 + 0.12 * k) * HH]), 1.6 * u, ad));
    });
    for (const s of [-1, 1]) p.stroke([[cx + s * 0.54 * a, y0], [cx + s * 0.32 * a, chin + 0.35 * HH], [cx + s * 0.02 * a, chin + 0.57 * HH]], 3.4 * u, ad);
    lazada(p, cx, chin + 0.17 * HH, 0.72, u, ad);
    lazada(p, cx, chin + 0.33 * HH, 0.52, u, ad);
  }
  if (S.banda) {
    p.band([[cx + 1.05 * a, chin - 0.02 * HH], [cx - 0.95 * a, yb + 0.02 * HH]], S.banda, 0.14 * HH, 1.7 * u);
    conAlfa(p, 0.6, () => p.stroke([[cx + 0.96 * a, chin - 0.05 * HH], [cx - 1.02 * a, yb - 0.03 * HH]], 1.6 * u, mix(S.banda!, '#ffffff', 0.55)));
    const x = cx - 0.5 * a, y = chin + 0.4 * HH, st: P2[] = [];
    for (let k = 0; k < 16; k++) { const t = -PI / 2 + (k * PI) / 8, r = (k % 2 ? 6.4 : 13) * u; st.push([x + r * Math.cos(t), y + r * Math.sin(t)]); }
    p.poly(st, '#f4f6fc', 1.6 * u);
    p.ell(x, y, 5.6 * u, 5.6 * u, '#d2342c', 1.2 * u);
    p.dot(x, y, 2.4 * u, '#ffffff');
  }
};
/** corbata de encaje con lazo: cae sobre el pecho, por delante de la casaca y entre los rizos */
export const corteCorbata = (p: Pen, o: Outfit, cx: number, chin: number, HH: number, u: number) => {
  const S = o.corte;
  if (!S?.corbata) return;
  for (const [y0, y1, w] of [[0.02, 0.5, 15], [0.0, 0.33, 19]] as [number, number, number][]) {
    const f: P2[] = [[cx - 0.5 * w * u, chin + y0 * HH]];
    for (let i = 0; i <= 20; i++) { const k = i / 20; f.push([cx + (2 * k - 1) * w * u, chin + y1 * HH + (2.6 * Math.abs(Math.sin(k * 4 * PI)) - 3 * Math.abs(2 * k - 1)) * u]); }
    f.push([cx + 0.5 * w * u, chin + y0 * HH]);
    p.poly(f, '#ffffff', 1.7 * u);
    for (const q of [-0.6, -0.2, 0.2, 0.6]) p.stroke([[cx + q * 0.5 * w * u, chin + (y0 + 0.08) * HH], [cx + q * w * u, chin + (y1 - 0.05) * HH]], 1.1 * u, '#c3bdd8');
    for (let i = 0; i < 5; i++) p.dot(cx + (i - 2) * 0.36 * w * u, chin + (y1 - 0.035) * HH, 1.3 * u, '#b3acd0');
  }
  lazada(p, cx, chin + 0.07 * HH, 0.86, u, S.corbata);
};
/** falda del vestido de gala: delantera bordada, orla de oro y lazos */
export const corteFalda = (p: Pen, o: Outfit, cx: number, a: number, chin: number, yb: number, HH: number, u: number) => {
  const S = o.corte;
  if (!S?.gala) return;
  const [peto, ad] = S.gala, y0 = chin + 0.42 * HH;
  const D = (s: number): P2[] => curve([cx + s * 0.07 * a, y0], [cx + s * 0.26 * a, y0 + 0.5 * (yb - y0)], [cx + s * 0.72 * a, yb + 0.1 * HH], 14);
  const f = [...D(-1), ...D(1).reverse()];
  p.poly(f, peto, 0);
  p.clip(f, () => {
    for (let k = 0; k < 7; k++) {
      const y = y0 + (0.2 + 0.135 * k) * (yb - y0), w = 0.1 * a + 0.5 * a * (k / 6);
      for (let j = -2; j <= 2; j++) {
        const x = cx + (j * w) / 2.1, r = (2.2 + 0.5 * k) * u;
        for (let i = 0; i < 5; i++) p.dot(x + r * 1.1 * Math.cos(i * 1.257 + k), y + r * 1.1 * Math.sin(i * 1.257 + k), r * 0.72, (j + k) % 2 ? ad : mix(ad, '#ffffff', 0.5));
        p.dot(x, y, r * 0.55, '#fff6d2');
      }
    }
  });
  for (const s of [-1, 1]) {
    p.band(D(s), '#f2c14a', 4.6 * u, 1.4 * u);
    const q = D(s);
    lazada(p, q[7][0] + s * 2 * u, q[7][1], 0.7, u, ad);
  }
  // ondas de encaje del bajo
  const n = 9, bajo: P2[] = [];
  for (let i = 0; i <= 40; i++) { const k = (2 * i) / 40 - 1; bajo.push([cx + k * 1.02 * a, yb - (0.075 + 0.06 * k * k) * HH]); }
  p.stroke(bajo, 5 * u, INK);
  p.stroke(bajo, 2.8 * u, '#f2c14a');
  for (let i = 0; i <= n; i++) { const k = (2 * i) / n - 1; p.dot(cx + k * 0.96 * a, yb - (0.03 + 0.06 * k * k) * HH, 2.1 * u, mix(o.dress ?? '#ffffff', '#ffffff', 0.55)); }
};
/** por encima de los brazos: esclavina de armiño con cadena, escote de encaje con perlas, gola */
export const corteHombros = (p: Pen, o: Outfit, cx: number, a: number, chin: number, HH: number, u: number, light: number) => {
  const S = o.corte;
  if (!S) return;
  if (S.gala) {
    const eje: P2[] = [];
    for (let i = 0; i <= 24; i++) { const k = (2 * i) / 24 - 1; eje.push([cx + k * 0.98 * a, chin + (0.0 + 0.1 * (1 - k * k)) * HH]); }
    puntilla(p, eje, 0.15 * HH, u, 1, 1.7);
    const c: P2[] = [];
    for (let i = 0; i <= 10; i++) { const k = (2 * i) / 10 - 1; c.push([cx + k * 0.4 * a, chin + (0.02 + 0.09 * (1 - k * k)) * HH]); }
    perlas(p, c, 2.7 * u, u);
    p.poly(suave([[cx, chin + 0.12 * HH], [cx + 4.4 * u, chin + 0.17 * HH], [cx, chin + 0.22 * HH], [cx - 4.4 * u, chin + 0.17 * HH]], true, 4), S.gala[1], 1.4 * u);
  }
  if (S.armino) {
    const f = suave([[cx - 0.5 * a, chin - 0.1 * HH], [cx - 1.16 * a, chin + 0.06 * HH], [cx - 1.62 * a, chin + 0.36 * HH], [cx - 1.62 * a, chin + 0.62 * HH], [cx - 1.0 * a, chin + 0.66 * HH], [cx - 0.36 * a, chin + 0.5 * HH], [cx, chin + 0.2 * HH],
      [cx + 0.36 * a, chin + 0.5 * HH], [cx + 1.0 * a, chin + 0.66 * HH], [cx + 1.62 * a, chin + 0.62 * HH], [cx + 1.62 * a, chin + 0.36 * HH], [cx + 1.16 * a, chin + 0.06 * HH], [cx + 0.5 * a, chin - 0.1 * HH]], true, 6);
    p.gradFill(f, '#fffdfa', '#bdb4cc', light, 0.3);
    p.clip(f, () => {
      let n = 0;
      for (let j = 0; j < 4; j++) for (let i = -4; i <= 4; i++, n++) {
        const x = cx + (i + (j % 2 ? 0.5 : 0)) * 0.44 * a, y = chin + (0.12 + 0.16 * j + 0.05 * Math.abs(i) * 0.4) * HH, g = i * 7;
        p.poly(rotPts(suave([[x, y - 6 * u], [x + 2.6 * u, y + 1 * u], [x + 3.4 * u, y + 6 * u], [x, y + 4 * u], [x - 3.4 * u, y + 6 * u], [x - 2.6 * u, y + 1 * u]], true, 3), rad(-g), x, y), '#2a2430', 0);
      }
      for (const s of [-1, 1]) conAlfa(p, 0.6, () => pincel(p, curve([cx + s * 1.02 * a, chin + 0.02 * HH], [cx + s * 1.18 * a, chin + 0.3 * HH], [cx + s * 1.12 * a, chin + 0.64 * HH]), 1.4 * u, 4 * u, '#a79db8'));
    });
    p.poly(f, null, 3.8 * u);
    // cadena de oro con su placa
    const c: P2[] = [];
    for (let i = 0; i <= 12; i++) { const k = (2 * i) / 12 - 1; c.push([cx + k * 0.86 * a, chin + (0.12 + 0.36 * (1 - k * k)) * HH]); }
    c.forEach(([x, y], i) => p.ell(x, y, 4.6 * u, 3.8 * u, i % 2 ? '#3050d8' : '#f2c14a', 1.5 * u));
    p.ell(cx, chin + 0.55 * HH, 8 * u, 9.4 * u, '#ffffff', 1.7 * u);
    p.ell(cx, chin + 0.55 * HH, 4.4 * u, 5.4 * u, '#3050d8', 1.2 * u);
  }
};

// ------------------------------------------------------------------------------------------------ cabeza
/** desplazamiento de un punto del pelo por la ráfaga: cuanto más abajo, más se va */
const soplo = (v: number, k: number, a: number, b: number): P2 => [v * (0.18 + 0.52 * k) * a, -Math.abs(v) * 0.34 * k * k * b];
/** rizos de cada lado, de arriba abajo: x, y (en medias cabezas) y radio */
const RIZOS: [number, number, number][] = [[0.98, -0.66, 0.34], [1.2, -0.24, 0.35], [1.3, 0.24, 0.37], [0.86, 1.16, 0.3], [1.32, 0.76, 0.39], [1.22, 1.28, 0.38], [0.74, 1.6, 0.29], [1.02, 1.74, 0.33]];

/** detrás de la cara (y por delante de los hombros): cascada de rizos, moño, gola y ala del sombrero */
export const corteDetras = (p: Pen, o: Outfit, H: Blob, cx: number, hc: number, light: number, ow: number, side: boolean) => {
  const S = o.corte;
  if (!S) return;
  const a = H.a, b = H.b, u = (2 * a) / 100, HH = 2 * b, v = S.viento ?? 0;
  if (S.gola) { // disco de lino rizado alrededor del cuello
    const y = hc + 0.96 * b, e = ellPts(cx, y, 1.36 * a, 0.44 * b);
    p.shadedFill(e, '#ffffff', '#bdb8d4', light, 1.3 * a);
    p.clip(e, () => { for (let i = 0; i < 34; i++) { const t = (i / 34) * 2 * PI; p.stroke([[cx + 0.5 * a * Math.cos(t), y + 0.14 * b * Math.sin(t)], [cx + 1.36 * a * Math.cos(t), y + 0.44 * b * Math.sin(t)]], 1.3 * u, '#aaa3c6'); } });
    for (let i = 0; i < 34; i++) { const t = ((i + 0.5) / 34) * 2 * PI; p.ell(cx + 1.34 * a * Math.cos(t), y + 0.43 * b * Math.sin(t), 0.115 * a, 0.075 * b, '#ffffff', 1.5 * u); }
  }
  if (S.plumas) { // el ala, por detrás de la cabeza
    const e = ellPts(cx + 0.02 * a, hc - 0.68 * b, 1.62 * a, 0.42 * b, 0, 360, -4);
    p.shadedFill(e, shade(S.plumas[0], 0.7), shade(S.plumas[0], 0.45), light, 1.6 * a);
    p.poly(e, null, ow * 0.8);
  }
  if (S.rizos) {
    const c = S.rizos;
    for (const s of side ? [-1] : [-1, 1]) {
      const Q = (x: number, y: number): P2 => { const [dx, dy] = soplo(v, cl((y + 0.8) / 2.7, 0, 1), a, b); return [cx + s * x * a * (side ? 0.8 : 1) + dx, hc + y * b + dy]; };
      const m = suave([Q(0.3, -1.0), Q(0.96, -0.98), Q(1.38, -0.5), Q(1.56, 0.2), Q(1.6, 0.9), Q(1.44, 1.56), Q(1.02, 2.0), Q(0.62, 1.86), Q(0.56, 1.2), Q(0.6, 0.6), Q(0.4, 0.2)], true, 6);
      p.shadedFill(m, shade(c, 0.72), mul(shade(c, 0.72), PELO), light, 1.2 * a);
      p.poly(m, null, ow * 0.9);
      RIZOS.forEach(([x, y, r], i) => { const q = Q(x, y); bucle(p, q[0], q[1], r * a, (i % 2 ? 1 : -1) * s, c, light, u, ow); });
    }
  }
  if (S.tirabuzones) {
    const c = S.tirabuzones;
    // moño trenzado con hilo de perlas y un lazo
    const y = hc - 1.2 * b, e = suave([[cx - 0.72 * a, y + 0.24 * b], [cx - 0.66 * a, y - 0.34 * b], [cx, y - 0.64 * b], [cx + 0.66 * a, y - 0.34 * b], [cx + 0.72 * a, y + 0.24 * b], [cx, y + 0.4 * b]], true, 7);
    p.shadedFill(e, c, mul(c, PELO), light, 0.8 * a);
    p.clip(e, () => { for (let k = -3; k <= 3; k++) p.stroke(curve([cx + (k - 0.6) * 0.24 * a, y + 0.4 * b], [cx + (k + 0.5) * 0.24 * a, y - 0.1 * b], [cx + (k - 0.2) * 0.2 * a, y - 0.7 * b]), 2 * u, shade(c, 0.55)); });
    p.poly(e, null, ow * 0.8);
    perlas(p, curve([cx - 0.66 * a, y + 0.02 * b], [cx, y - 0.3 * b], [cx + 0.66 * a, y + 0.02 * b], 9), 3 * u, u);
    for (const s of side ? [-1] : [-1, 1]) {
      const [dx] = soplo(v, 0.7, a, b);
      for (const [x, yy, h, g] of [[0.92, -0.42, 1.25, 4], [1.36, -0.34, 1.0, -16], [1.15, -0.4, 1.34, -7]] as const) tirabuzon(p, cx + s * x * a * (side ? 0.8 : 1) + 0.4 * dx, hc + yy * b, 0.15 * a, h * b, s, c, light, u, ow, s * g - 24 * v);
    }
  }
  if (S.melena) { // hasta la mandíbula, con las puntas hacia fuera
    const c = S.melena;
    const f = suave([[cx - 0.7 * a, hc - 1.02 * b], [cx - 1.16 * a, hc - 0.5 * b], [cx - 1.24 * a + 0.4 * v * a, hc + 0.3 * b], [cx - 1.46 * a + 0.6 * v * a, hc + 0.98 * b], [cx - 1.06 * a + 0.5 * v * a, hc + 1.02 * b], [cx - 0.72 * a, hc + 0.8 * b],
      [cx + 0.72 * a, hc + 0.8 * b], [cx + 1.06 * a + 0.5 * v * a, hc + 1.02 * b], [cx + 1.46 * a + 0.6 * v * a, hc + 0.98 * b], [cx + 1.24 * a + 0.4 * v * a, hc + 0.3 * b], [cx + 1.16 * a, hc - 0.5 * b], [cx + 0.7 * a, hc - 1.02 * b]], true, 7);
    p.shadedFill(f, shade(c, 0.82), mul(shade(c, 0.82), PELO), light, 1.2 * a);
    p.clip(f, () => { for (const s of [-1, 1]) for (const k of [0.9, 1.06, 1.22]) conAlfa(p, 0.8, () => pincel(p, curve([cx + s * k * 0.94 * a, hc - 0.4 * b], [cx + s * k * a, hc + 0.4 * b], [cx + s * (k + 0.16) * a + 0.5 * v * a, hc + 0.98 * b]), 2.6 * u, 1 * u, shade(c, 0.5))); });
    p.poly(f, null, ow * 0.9);
  }
};

/** nacimiento del pelo de frente: de sien a sien, con la raya en medio (dy sube o baja el centro) */
const linea = (cx: number, hc: number, a: number, b: number, dx: number): P2[] => suave([[cx + 1.0 * a, hc + 0.22 * b], [cx + 0.86 * a, hc - 0.2 * b], [cx + 0.6 * a, hc - 0.46 * b], [cx + 0.26 * a + dx, hc - 0.6 * b], [cx + dx, hc - 0.78 * b],
  [cx - 0.26 * a + dx, hc - 0.6 * b], [cx - 0.6 * a, hc - 0.46 * b], [cx - 0.86 * a, hc - 0.2 * b], [cx - 1.0 * a, hc + 0.22 * b]], false, 6);

/** encima de la cabeza y debajo de los ojos: raya del pelo, sombreros, corona y calva */
export const corteEncima = (p: Pen, o: Outfit, H: Blob, cx: number, hc: number, light: number, ow: number, facing: number, side: boolean) => {
  const S = o.corte;
  if (!S) return;
  const a = H.a, b = H.b, u = (2 * a) / 100, v = S.viento ?? 0, R = (q: P2[]) => rotPts(q, H.rot, cx, hc), dx = 6 * u * facing;
  const pelo = S.rizos ?? S.tirabuzones ?? S.melena;
  if (pelo) {
    const alto = S.rizos ? 1.44 : S.tirabuzones ? 1.18 : 1.16, hueco = S.rizos ? 0.26 : 0.07;
    const lin = linea(cx, hc, a, b, S.melena ? dx - 0.3 * a : dx);
    const fuera = suave([[cx - 1.1 * a, hc + 0.2 * b], [cx - 1.18 * a, hc - 0.32 * b], [cx - 0.98 * a, hc - 0.86 * b], [cx - 0.52 * a + 0.3 * dx, hc - alto * b], [cx + 0.7 * dx + 0.12 * v * a, hc - (alto - hueco) * b],
      [cx + 0.52 * a + 0.3 * dx, hc - alto * b], [cx + 0.98 * a, hc - 0.86 * b], [cx + 1.18 * a, hc - 0.32 * b], [cx + 1.1 * a, hc + 0.2 * b]], false, 6);
    const f = R([...fuera, ...lin]);
    p.shadedFill(f, pelo, mul(pelo, PELO), light, 1.1 * a, 0.4);
    p.clip(f, () => {
      const r: P2 = [cx + (S.melena ? dx - 0.3 * a : dx), hc - 0.8 * b];
      for (const s of [-1, 1]) for (const [k, y] of [[0.3, -0.62], [0.58, -0.5], [0.84, -0.26], [0.98, 0.1]] as P2[])
        conAlfa(p, 0.85, () => pincel(p, R(curve([r[0], r[1] - 0.14 * b], [cx + s * (0.42 + 0.44 * k) * a, hc - (1.28 - 0.42 * k) * b], [cx + s * (k + 0.05) * a, hc + y * b])), 1.2 * u, 3 * u, shade(pelo, 0.56)));
      for (const s of [-1, 1]) conAlfa(p, 0.6, () => pincel(p, R(curve([cx + s * 0.3 * a, hc - 1.14 * b], [cx + s * 0.62 * a, hc - 1.1 * b], [cx + s * 0.86 * a, hc - 0.68 * b])), 1.2 * u, 4.4 * u, mix(pelo, '#ffffff', 0.4)));
      p.stroke(R([[r[0], r[1] + 0.02 * b], [cx + 0.7 * dx, hc - (alto - hueco) * b]]), 2.2 * u, shade(pelo, 0.4));
    });
    p.poly(f, null, ow * 0.8);
    if (S.tirabuzones) for (const s of side ? [-1] : [-1, 1]) lazada(p, cx + s * 1.08 * a, hc - 0.48 * b, 0.82, u, S.gala?.[1] ?? '#f06a94');
  }
  if (S.calva) { // tres pelos y el brillo
    const [x, y] = [cx + 0.1 * a, hc - 0.98 * b];
    for (const [d, g, h] of [[-9, -16, 26], [0, 5, 32], [9, 24, 25]] as const) p.stroke(curve([x + d * u, y], [x + (d + g * 0.2) * u, y - 0.6 * h * u], [x + (d + g + 10 * v) * u, y - h * u]), 2.6 * u, S.calva);
    conAlfa(p, 0.85, () => p.stroke(R(curve([cx - 0.62 * a, hc - 0.62 * b], [cx - 0.42 * a, hc - 0.86 * b], [cx - 0.12 * a, hc - 0.92 * b])), 4.4 * u, '#ffffff'));
  }
  if (S.plumas) {
    const [fi, pl] = S.plumas, y = hc - 0.7 * b;
    // copa, cinta con hebilla, ala de delante levantada y tres plumas
    const copa = suave([[cx - 0.78 * a, y], [cx - 0.7 * a, y - 0.62 * b], [cx - 0.4 * a, y - 0.86 * b], [cx + 0.4 * a, y - 0.86 * b], [cx + 0.7 * a, y - 0.62 * b], [cx + 0.78 * a, y]], true, 5);
    p.shadedFill(copa, fi, shade(fi, 0.55), light, 0.9 * a);
    p.poly(copa, null, ow * 0.85);
    p.band(curve([cx - 0.79 * a, y - 0.14 * b], [cx, y - 0.02 * b], [cx + 0.79 * a, y - 0.14 * b], 12), '#f2c14a', 6 * u, 1.5 * u);
    const ala = suave([[cx - 1.66 * a, y - 0.06 * b], [cx - 0.9 * a, y - 0.12 * b], [cx, y + 0.03 * b], [cx + 0.9 * a, y - 0.12 * b], [cx + 1.66 * a, y - 0.1 * b], [cx + 1.3 * a, y + 0.2 * b], [cx, y + 0.34 * b], [cx - 1.3 * a, y + 0.24 * b]], true, 6);
    p.shadedFill(ala, mix(fi, '#ffffff', 0.08), shade(fi, 0.6), light, 1.7 * a);
    p.clip(ala, () => conAlfa(p, 0.9, () => p.stroke(suave([[cx - 1.5 * a, y + 0.07 * b], [cx - 1.2 * a, y + 0.17 * b], [cx, y + 0.27 * b], [cx + 1.2 * a, y + 0.13 * b], [cx + 1.5 * a, y + 0.03 * b]], false, 6), 2.6 * u, '#f2c14a')));
    p.poly(ala, null, ow * 0.85);
    const x0 = cx - 0.66 * a, y0 = y - 0.1 * b;
    for (const [c, d, col] of [[-0.55, -1.55, mix(pl, '#ffffff', 0.25)], [0.1, -1.85, pl], [0.95, -1.5, mix(pl, '#ffffff', 0.12)]] as [number, number, string][])
      pluma(p, suave([[x0, y0], [x0 + (0.2 * c - 0.18) * a, y0 + 0.5 * d * b], [x0 + (0.7 * c + 0.1 + 0.4 * v) * a, y0 + 0.95 * d * b], [x0 + (c + 0.72 + 0.8 * v) * a, y0 + (0.92 * d + 0.12) * b], [x0 + (c + 1.08 + 1.0 * v) * a, y0 + (0.62 * d + 0.12) * b]], false, 4), 0.17 * a, col, u, light, ow);
    p.ell(x0, y0, 7 * u, 7.6 * u, '#d2342c', 1.8 * u);
    p.ell(x0, y0, 4 * u, 4.4 * u, '#f2c14a', 1.2 * u);
  }
  if (S.corona) {
    const y = hc - 1.16 * b, r = 0.74 * a, W = (q: P2[]) => rotPts(q, H.rot * 0.6, cx, hc);
    const terc = W(suave([[cx - 0.92 * r, y - 0.1 * b], [cx - 1.04 * r, y - 0.62 * b], [cx - 0.5 * r, y - 1.02 * b], [cx, y - 0.92 * b], [cx + 0.5 * r, y - 1.02 * b], [cx + 1.04 * r, y - 0.62 * b], [cx + 0.92 * r, y - 0.1 * b]], true, 6));
    p.shadedFill(terc, '#c81e38', '#6c0c24', light, r);
    p.poly(terc, null, ow * 0.7);
    for (const k of [-1.08, 0, 1.08]) { // arcos con perlas
      const e = curve([cx + k * 0.98 * r, y - 0.16 * b], [cx + k * 1.28 * r, y - 1.06 * b], [cx, y - 0.98 * b], 14);
      const q = k ? e : [[cx, y - 0.1 * b], [cx, y - 0.98 * b]] as P2[];
      p.band(W(q), '#f2bc3c', 7 * u, 1.6 * u);
      if (k) perlas(p, W(e.filter((_, i) => i % 3 === 1)), 2.9 * u, u);
      else perlas(p, W([[cx, y - 0.4 * b], [cx, y - 0.58 * b], [cx, y - 0.76 * b]]), 2.9 * u, u);
    }
    // aro con florones y piedras
    const aro = W([...curve([cx - r, y - 0.18 * b], [cx, y - 0.02 * b], [cx + r, y - 0.18 * b], 16), ...curve([cx + 0.97 * r, y + 0.16 * b], [cx, y + 0.34 * b], [cx - 0.97 * r, y + 0.16 * b], 16)]);
    for (const k of [-0.94, -0.48, 0, 0.48, 0.94]) {
      const x = cx + k * r, yy = y - (0.2 - 0.1 * (1 - k * k)) * b;
      p.poly(W(suave([[x - 7 * u, yy + 4 * u], [x - 11 * u, yy - 7 * u], [x - 4 * u, yy - 8 * u], [x, yy - 18 * u], [x + 4 * u, yy - 8 * u], [x + 11 * u, yy - 7 * u], [x + 7 * u, yy + 4 * u]], true, 3)), '#f2bc3c', 1.8 * u);
    }
    p.shadedFill(aro, '#f8c848', '#a86a1c', light, r);
    p.poly(aro, null, ow * 0.75);
    [-0.78, -0.4, 0, 0.4, 0.78].forEach((k, i) => {
      const [x, yy] = W([[cx + k * r, y + (0.0 + 0.1 * (1 - k * k)) * b]])[0], c = i % 2 ? '#2f52dc' : '#d2243c';
      p.ell(x, yy, 5.8 * u, 6.6 * u, c, 1.6 * u);
      p.dot(x - 1.6 * u, yy - 2 * u, 1.7 * u, mix(c, '#ffffff', 0.75));
    });
    const [ox, oy] = W([[cx, y - 1.1 * b]])[0];
    p.ell(ox, oy, 8 * u, 8 * u, '#3050d8', 1.8 * u);
    p.stroke([[ox, oy - 8 * u], [ox, oy - 22 * u]], 6.6 * u);
    p.stroke([[ox - 6 * u, oy - 16 * u], [ox + 6 * u, oy - 16 * u]], 6.6 * u);
    p.stroke([[ox, oy - 8 * u], [ox, oy - 21 * u]], 3.4 * u, '#f8c848');
    p.stroke([[ox - 5.4 * u, oy - 16 * u], [ox + 5.4 * u, oy - 16 * u]], 3.4 * u, '#f8c848');
  }
  if (S.diadema) {
    const y = hc - 0.94 * b, q = curve([cx - 0.86 * a, y + 0.24 * b], [cx, y - 0.3 * b], [cx + 0.86 * a, y + 0.24 * b], 14);
    p.band(q, '#f2bc3c', 6 * u, 1.6 * u);
    q.forEach(([x, yy], i) => {
      if (i % 2) return;
      const h = 10 + 9 * Math.sin((PI * i) / (q.length - 1));
      p.poly(suave([[x - 5 * u, yy], [x, yy - h * u], [x + 5 * u, yy]], true, 4), '#f2bc3c', 1.5 * u);
      p.ell(x, yy - h * u, 3.4 * u, 3.8 * u, i % 4 ? S.diadema! : '#ffffff', 1.3 * u);
    });
  }
};

/** encima de la cara: bigotito de puntas rizadas, perilla y lunar postizo */
export const corteCara = (p: Pen, o: Outfit, H: Blob, cx: number, hc: number, facing: number, side: boolean) => {
  const S = o.corte;
  if (!S || side) return;
  const u = (2 * H.a) / 100, x = cx + 8 * u * facing;
  if (S.mostacho) for (const s of [-1, 1]) pincel(p, suave([[x + s * 1.5 * u, hc + 13 * u], [x + s * 9 * u, hc + 11.6 * u], [x + s * 17 * u, hc + 13.6 * u], [x + s * 21.5 * u, hc + 10.4 * u], [x + s * 19.6 * u, hc + 6.8 * u]], false, 4), 4.2 * u, 1.5 * u, S.mostacho);
  if (S.perilla) p.poly(suave([[x - 5 * u, hc + 31 * u], [x + 5 * u, hc + 31 * u], [x + 3 * u, hc + 40 * u], [x, hc + 48 * u], [x - 3 * u, hc + 40 * u]], true, 4), S.perilla, 1.4 * u);
  if (S.lunar) p.dot(cx + S.lunar * 27 * u, hc + 14 * u, 2.4 * u);
};

/** hasta dónde pueden subir las cejas (u): bajo el nacimiento del pelo o el ala del sombrero */
export const frenteCorte = (o: Outfit): number | undefined => {
  const S = o.corte;
  if (!S) return undefined;
  return S.plumas ? 17 : S.rizos || S.tirabuzones || S.melena ? 21 : undefined;
};

/** la peluca sola, volando: la cascada, la raya y el hueco oscuro de la cabeza */
export const pelucaVolando = (p: Pen, o: Outfit, light: number) => {
  const H: Blob = { a: 118, b: 111, nTop: 2.2, nBot: 2.3, egg: 0, asym: 0, rot: 0, noise: 0, seed: 1 } as Blob, u = 2.36;
  corteDetras(p, o, H, 300, 420, light, 5 * u, false);
  // el forro: solo se ve hasta la nuca (con la cabeza entera pintada de oscuro parecía alguien sin cara)
  const e = [...linea(300, 420, H.a, H.b, 0), ...curve([300 - 1.0 * H.a, 420 + 0.22 * H.b], [300, 420 + 0.74 * H.b], [300 + 1.0 * H.a, 420 + 0.22 * H.b], 16)];
  p.shadedFill(e, '#5a3c4a', '#2c1a2c', light, 104);
  p.clip(e, () => {
    for (let k = -4; k <= 4; k++) p.stroke(curve([300 + k * 22, 320], [300 + k * 27, 400], [300 + k * 22, 500]), 2.2, '#7a5866');
    for (const y of [366, 402, 438]) p.stroke(curve([180, y - 14], [300, y + 22], [420, y - 14]), 2.2, '#7a5866');
  });
  p.poly(e, null, 4.4 * u);
  corteEncima(p, o, H, 300, 420, light, 5 * u, 0, false);
};

// ------------------------------------------------------------------------------------------------ objetos en la mano
export type ObjetoCorte = 'abanicoc' | 'cetro' | 'llavin' | 'copa';
export const OBJETOS_CORTE = new Set<string>(['abanicoc', 'cetro', 'llavin', 'copa']);
/** s = lado de la mano en la pantalla */
export const objetoCorte = (p: Pen, tipo: ObjetoCorte, x: number, y: number, u: number, t: number, light: number, s: number) => {
  if (tipo === 'abanicoc') { // abanico plegable de encaje, abierto y moviéndose
    const g = 8 * Math.sin(t * 9), n = 9, R = 46 * u, A = (k: number) => rad(-90 + s * 8 + g + (k - 0.5) * 128);
    const f: P2[] = [[x, y]];
    for (let i = 0; i <= n * 2; i++) { const q = A(i / (n * 2)), r = R * (i % 2 ? 1.04 : 0.97); f.push([x + r * Math.cos(q), y + r * Math.sin(q)]); }
    p.shadedFill(f, '#ffe4ee', '#d79ab8', light, R);
    p.clip(f, () => {
      for (let i = 0; i <= n; i++) { const q = A(i / n); p.stroke([[x, y], [x + R * 1.1 * Math.cos(q), y + R * 1.1 * Math.sin(q)]], 1.5 * u, '#b8648c'); }
      for (const k of [0.62, 0.86]) p.arc(x, y, R * k, R * k, -90 + s * 8 + g - 66, -90 + s * 8 + g + 66, (k > 0.7 ? 4.4 : 2.2) * u, k > 0.7 ? '#ffffff' : '#f06a94');
    });
    p.poly(f, null, 2.4 * u);
    p.dot(x, y, 6.4 * u);
    p.dot(x, y, 2.4 * u, '#f2c14a');
  } else if (tipo === 'cetro') {
    const a: P2 = [x - s * 10 * u, y + 46 * u], b: P2 = [x + s * 15 * u, y - 70 * u];
    p.band([a, b], '#f2bc3c', 5.4 * u, 1.7 * u, 'round');
    for (const k of [0.36, 0.5, 0.8]) { const [q, w] = L2(a, b, k); p.ell(q, w, 5.4 * u, 4 * u, '#d2243c', 1.4 * u); }
    p.ell(b[0], b[1], 12 * u, 12 * u, '#3050d8', 2 * u);
    p.band([[b[0] - 12 * u, b[1]], [b[0] + 12 * u, b[1]]], '#f2bc3c', 3.4 * u, 1.1 * u);
    p.stroke([[b[0], b[1] - 12 * u], [b[0], b[1] - 27 * u]], 7 * u);
    p.stroke([[b[0] - 6 * u, b[1] - 20 * u], [b[0] + 6 * u, b[1] - 20 * u]], 7 * u);
    p.stroke([[b[0], b[1] - 12 * u], [b[0], b[1] - 26 * u]], 3.6 * u, '#f8c848');
    p.stroke([[b[0] - 5.4 * u, b[1] - 20 * u], [b[0] + 5.4 * u, b[1] - 20 * u]], 3.6 * u, '#f8c848');
    p.dot(x, y, 6.6 * u);
  } else if (tipo === 'llavin') { // llave de hierro enorme con lazo
    const d = -s * 24 + 3 * Math.sin(t * 5), R = (q: P2[]) => rotPts(q, rad(d), x, y);
    p.band(R([[x, y + 4 * u], [x, y - 62 * u]]), '#aeb6c6', 6 * u, 1.8 * u, 'round');
    for (const [k, l] of [[-60, 17], [-49, 13]] as const) p.band(R([[x, y + k * u], [x + s * l * u, y + k * u]]), '#aeb6c6', 6 * u, 1.6 * u);
    const [ox, oy] = R([[x, y + 18 * u]])[0];
    p.arc(ox, oy, 13 * u, 13 * u, 0, 360, 9.6 * u);
    p.arc(ox, oy, 13 * u, 13 * u, 0, 360, 5.8 * u, '#aeb6c6');
    p.dot(x, y, 6.6 * u);
  } else {
    p.poly(suave([[x - 10 * u, y - 34 * u], [x + 10 * u, y - 34 * u], [x + 9 * u, y - 18 * u], [x + 2.4 * u, y - 10 * u], [x + 2.4 * u, y + 6 * u], [x + 8 * u, y + 10 * u], [x - 8 * u, y + 10 * u], [x - 2.4 * u, y + 6 * u], [x - 2.4 * u, y - 10 * u], [x - 9 * u, y - 18 * u]], true, 3), '#f2bc3c', 1.8 * u);
    p.ell(x, y - 33 * u, 10 * u, 3.4 * u, '#8e1a34', 1.6 * u);
    p.dot(x, y, 6.4 * u);
  }
};
