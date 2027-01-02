// Ropa del vídeo 21 (35 pájaros en un traje): el traje de cuadros con bolsillos de los que asoman picos, la gabardina del desconocido, los
// rulos de la abuela, el jefe de la raya diplomática (y su pijama de preso) y el uniforme de la aduana. Mismo estilo que feria.ts: tela con
// luz y sombra pintadas y contorno ciruela.
import { INK, conAlfa, curve, mix, mul, pincel, rad, rotPts, shade, suave, type Blob, type Outfit, type P2, type Pen } from './toon';

type C3 = [number, number, number];
const TELA: C3 = [0.72, 0.68, 0.8];

export interface Pajarera {
  /** traje de cuadros (la chaqueta da el color base): cuadro oscuro y cuadro claro. `abierto`: sin chaqueta por delante, camisa y tirantes */
  traje?: [string, string];
  abierto?: boolean;
  /** gabardina de desconocido: color del forro de las solapas */
  gabardina?: string;
  /** rulos en la cabeza: color y cuáles le quedan (de izquierda a derecha, '1' = puesto, '0' = ya se lo han llevado) */
  rulos?: [string, string];
  /** jefe: raya diplomática, y cadena de oro con un pájaro */
  raya?: string;
  /** preso: raya ancha y número en el pecho */
  preso?: [string, string];
  /** aduanera: camisa clara con galones y placa */
  aduana?: [string, string];
}

/** bolsillo con su tapeta: por encima de la raya asoman los pinzones (motor: `pegado`) */
const bolsillo = (p: Pen, x: number, y: number, w: number, h: number, c: string, u: number, giro = 0) => {
  const R = (q: P2[]) => rotPts(q, rad(giro), x, y);
  p.poly(R(suave([[x - w, y], [x + w, y], [x + 0.96 * w, y + 0.8 * h], [x + 0.6 * w, y + h], [x - 0.6 * w, y + h], [x - 0.96 * w, y + 0.8 * h]], true, 4)), mix(c, '#ffffff', 0.1), 1.6 * u);
  p.poly(R([[x - 1.08 * w, y - 0.12 * h], [x + 1.08 * w, y - 0.12 * h], [x + 1.04 * w, y + 0.2 * h], [x - 1.04 * w, y + 0.2 * h]]), mix(c, '#000000', 0.12), 1.7 * u);
  conAlfa(p, 0.85, () => { for (let i = -3; i < 4; i++) p.stroke(R([[x + (i / 4 - 0.02) * w, y + 0.8 * h], [x + (i / 4 + 0.12) * w, y + 0.8 * h]]), 1.4 * u, mix(c, '#ffffff', 0.7)); });
};

/** con el recorte del torso puesto; cx, a = centro y medio ancho del torso; chin = barbilla; yb = bajo del torso */
export const pajareraTorso = (p: Pen, o: Outfit, cx: number, a: number, chin: number, yb: number, HH: number, u: number, light: number) => {
  const S = o.pajarera;
  if (!S) return;
  const y0 = chin - 0.1 * HH, y1 = chin + 0.5 * HH;
  if (S.traje && !S.abierto) {
    const [c1, c2] = S.traje;
    // tela de cuadros que se curva con la barriga
    for (let i = -7; i <= 7; i++) { const k = i / 7, x = (y: number) => cx + 1.32 * a * Math.sin(k * 1.35) * (0.86 + 0.14 * Math.min(1, (y - y0) / (yb - y0) * 1.6)); conAlfa(p, i % 2 ? 0.42 : 0.62, () => p.stroke([0, 0.25, 0.5, 0.75, 1].map((t): P2 => { const y = y0 + t * (yb + 0.12 * HH - y0); return [x(y), y]; }), (i % 2 ? 0.045 : 0.085) * a, i % 2 ? c2 : c1)); }
    for (let j = 0; j < 10; j++) conAlfa(p, j % 2 ? 0.42 : 0.62, () => p.stroke(curve([cx - 1.3 * a, chin + (j * 0.112 - 0.05) * HH], [cx, chin + (j * 0.112 + 0.01) * HH], [cx + 1.3 * a, chin + (j * 0.112 - 0.05) * HH]), (j % 2 ? 0.045 : 0.085) * a, j % 2 ? c2 : c1));
    // camisa, solapas anchas y pajarita
    p.poly([[cx - 0.36 * a, y0], [cx + 0.36 * a, y0], [cx, y1]], o.collar ?? '#ffffff', 1.5 * u);
    for (const s of [-1, 1]) {
      const L: P2[] = [[cx + s * 0.26 * a, y0], [cx + s * 0.68 * a, chin - 0.02 * HH], [cx + s * 0.80 * a, chin + 0.16 * HH], [cx + s * 0.60 * a, chin + 0.2 * HH], [cx + s * 0.64 * a, chin + 0.27 * HH], [cx, y1 + 0.02 * HH], [cx + s * 0.1 * a, chin + 0.24 * HH]];
      p.shadedFill(L, mix(o.jacket, '#ffffff', 0.12), mul(o.jacket, TELA), light, a);
      p.poly(L, null, 1.8 * u);
    }
    p.stroke(curve([cx, y1], [cx + 0.03 * a, (y1 + yb) / 2], [cx, yb + 0.1 * HH]), 1.9 * u, INK);
    for (const y of [0.6, 0.78]) { p.dot(cx + 0.11 * a, chin + y * HH, 4.4 * u, INK); p.dot(cx + 0.11 * a, chin + y * HH, 3.2 * u, '#f2c14a'); p.dot(cx + 0.09 * a, chin + (y - 0.012) * HH, 1.1 * u, '#fff3c8'); }
    bolsillo(p, cx - 0.55 * a, chin + 0.36 * HH, 0.22 * a, 0.13 * HH, o.jacket, u, -5);
    for (const s of [-1, 1]) bolsillo(p, cx + s * 0.56 * a, chin + 0.66 * HH, 0.30 * a, 0.2 * HH, o.jacket, u, s * -4);
  }
  if (S.abierto) { // la chaqueta la lleva la escena, abierta de par en par: aquí, camisa con tirantes
    p.shadedFill([[cx - 1.3 * a, y0], [cx + 1.3 * a, y0], [cx + 1.3 * a, yb + 0.2 * HH], [cx - 1.3 * a, yb + 0.2 * HH]], '#fff8ee', '#cbbfd8', light, a);
    p.stroke([[cx, chin + 0.14 * HH], [cx, yb + 0.1 * HH]], 1.5 * u, '#b9a8c4');
    for (const y of [0.3, 0.46, 0.62]) p.dot(cx, chin + y * HH, 2 * u, '#b9a8c4');
    for (const s of [-1, 1]) { p.band([[cx + s * 0.46 * a, y0], [cx + s * 0.6 * a, yb + 0.1 * HH]], '#d2242c', 0.15 * a, 1.5 * u); }
  }
  if (S.traje) { // pajarita
    const py = chin + 0.12 * HH, b = o.bow ?? '#d2242c';
    for (const s of [-1, 1]) p.poly(suave([[cx, py], [cx + s * 0.32 * a, py - 0.1 * HH], [cx + s * 0.38 * a, py], [cx + s * 0.32 * a, py + 0.1 * HH]], true, 3), b, 1.6 * u);
    for (const s of [-1, 1]) p.stroke([[cx + s * 0.1 * a, py], [cx + s * 0.22 * a, py - 0.02 * HH]], 1.3 * u, shade(b, 0.55));
    p.ell(cx, py, 0.1 * a, 0.06 * HH, mix(b, '#ffffff', 0.2), 1.5 * u);
  }
  if (S.gabardina) {
    const c = o.jacket;
    p.poly([[cx - 0.3 * a, y0], [cx + 0.3 * a, y0], [cx, chin + 0.3 * HH]], '#2a2038', 1.4 * u);
    for (const s of [-1, 1]) {
      const L: P2[] = [[cx + s * 0.2 * a, y0], [cx + s * 0.78 * a, chin - 0.04 * HH], [cx + s * 0.98 * a, chin + 0.2 * HH], [cx + s * 0.62 * a, chin + 0.27 * HH], [cx + s * 0.7 * a, chin + 0.36 * HH], [cx - s * 0.06 * a, chin + 0.56 * HH], [cx + s * 0.02 * a, chin + 0.26 * HH]];
      p.shadedFill(L, S.gabardina, mul(S.gabardina, TELA), light, a); p.poly(L, null, 1.8 * u);
    }
    p.stroke([[cx - 0.06 * a, chin + 0.56 * HH], [cx - 0.1 * a, yb + 0.12 * HH]], 1.9 * u, INK);
    for (const s of [-1, 1]) for (const y of [0.52, 0.68]) { p.dot(cx + s * 0.34 * a, chin + y * HH, 4 * u, INK); p.dot(cx + s * 0.34 * a, chin + y * HH, 2.9 * u, mix(c, '#ffffff', 0.5)); }
    const yc = chin + 0.84 * HH;
    p.band(curve([cx - 1.3 * a, yc - 0.02 * HH], [cx, yc + 0.03 * HH], [cx + 1.3 * a, yc - 0.02 * HH]), mix(c, '#000000', 0.18), 0.13 * HH, 1.6 * u);
    p.poly([[cx - 0.16 * a, yc - 0.07 * HH], [cx + 0.16 * a, yc - 0.07 * HH], [cx + 0.16 * a, yc + 0.09 * HH], [cx - 0.16 * a, yc + 0.09 * HH]], '#f2c14a', 1.5 * u);
  }
  if (S.raya) {
    for (let i = -7; i <= 7; i++) conAlfa(p, 0.8, () => p.stroke([[cx + i * 0.19 * a, y0], [cx + i * 0.2 * a, yb + 0.1 * HH]], 1.8 * u, S.raya!));
    p.poly([[cx - 0.36 * a, y0], [cx + 0.36 * a, y0], [cx, y1]], '#ffffff', 1.5 * u);
    p.poly([[cx - 0.08 * a, chin + 0.02 * HH], [cx + 0.08 * a, chin + 0.02 * HH], [cx + 0.13 * a, chin + 0.36 * HH], [cx, chin + 0.47 * HH], [cx - 0.13 * a, chin + 0.36 * HH]], '#d2242c', 1.5 * u);
    for (const s of [-1, 1]) p.poly([[cx + s * 0.26 * a, y0], [cx + s * 0.7 * a, chin], [cx + s * 0.78 * a, chin + 0.2 * HH], [cx + s * 0.6 * a, chin + 0.24 * HH], [cx, y1 + 0.02 * HH], [cx + s * 0.1 * a, chin + 0.24 * HH]], mix(o.jacket, '#ffffff', 0.1), 1.7 * u);
    p.stroke([[cx, y1], [cx, yb + 0.1 * HH]], 1.8 * u, INK);
    // cadena de oro con un pajarito
    const K = curve([cx - 0.56 * a, chin - 0.02 * HH], [cx, chin + 0.72 * HH], [cx + 0.56 * a, chin - 0.02 * HH], 18);
    for (const q of K) { p.dot(q[0], q[1], 3.9 * u, INK); } for (const q of K) p.dot(q[0], q[1], 2.8 * u, '#ffc62e');
    const m = K[9]; p.ell(m[0], m[1] + 5 * u, 8.6 * u, 8.2 * u, '#ffc62e', 1.7 * u);
    p.poly(suave([[m[0] - 5 * u, m[1] + 6 * u], [m[0] - 1 * u, m[1] + 1 * u], [m[0] + 3.4 * u, m[1] + 1.4 * u], [m[0] + 5.6 * u, m[1] + 3 * u], [m[0] + 3 * u, m[1] + 5 * u], [m[0] + 1 * u, m[1] + 9 * u]], true, 4), '#8a4a12', 0);
  }
  if (S.preso) {
    const [c, r] = S.preso;
    p.shadedFill([[cx - 1.3 * a, y0], [cx + 1.3 * a, y0], [cx + 1.3 * a, yb + 0.2 * HH], [cx - 1.3 * a, yb + 0.2 * HH]], c, mul(c, TELA), light, a);
    for (let j = 0; j < 7; j++) p.band(curve([cx - 1.3 * a, chin + (0.02 + j * 0.17) * HH], [cx, chin + (0.08 + j * 0.17) * HH], [cx + 1.3 * a, chin + (0.02 + j * 0.17) * HH]), r, 0.085 * HH, 0);
    p.poly([[cx - 0.46 * a, chin + 0.36 * HH], [cx + 0.46 * a, chin + 0.36 * HH], [cx + 0.46 * a, chin + 0.62 * HH], [cx - 0.46 * a, chin + 0.62 * HH]], '#ffffff', 1.7 * u);
    p.g.save(); p.g.font = `900 ${0.24 * HH}px Outfit, Arial, sans-serif`; p.g.textAlign = 'center'; p.g.textBaseline = 'middle'; p.g.fillStyle = INK; const [tx, ty] = p.P(cx, chin + 0.5 * HH); p.g.fillText('366', tx, ty); p.g.restore();
  }
  if (S.aduana) {
    const [g, pl] = S.aduana;
    for (const s of [-1, 1]) {
      p.poly([[cx + s * 0.5 * a, chin - 0.04 * HH], [cx + s * 1.1 * a, chin + 0.02 * HH], [cx + s * 1.1 * a, chin + 0.13 * HH], [cx + s * 0.52 * a, chin + 0.07 * HH]], g, 1.5 * u);
      bolsillo(p, cx + s * 0.52 * a, chin + 0.34 * HH, 0.24 * a, 0.15 * HH, o.jacket, u);
    }
    const x = cx + 0.52 * a, y = chin + 0.24 * HH, r = 0.17 * a, st: P2[] = Array.from({ length: 12 }, (_, i): P2 => { const w = rad(-90 + i * 30), q = i % 2 ? r * 0.72 : r; return [x + q * Math.cos(w), y + q * Math.sin(w)]; });
    p.poly(st, pl, 1.6 * u); p.dot(x, y, 0.07 * a, mix(pl, '#7a3a10', 0.5));
    const yc = yb - 0.05 * HH; p.band([[cx - 1.3 * a, yc], [cx + 1.3 * a, yc]], '#241c30', 0.13 * HH, 1.5 * u);
    p.poly([[cx - 0.15 * a, yc - 0.07 * HH], [cx + 0.15 * a, yc - 0.07 * HH], [cx + 0.15 * a, yc + 0.07 * HH], [cx - 0.15 * a, yc + 0.07 * HH]], '#f2c14a', 1.5 * u);
  }
};

/** rulos en la cabeza, por encima del pelo (de frente y de lado) */
export const pajareraCabeza = (p: Pen, o: Outfit, H: Blob, cx: number, hc: number, ow: number, facing: number, side: boolean) => {
  const S = o.pajarera?.rulos;
  if (!S) return;
  const [c, L] = S, u = (2 * H.a) / 100, n = L.length, cl = mix(c, '#ffffff', 0.4), hu = mix(c, INK, 0.5);
  const x0 = cx + (side ? -6 * u : 2 * u * facing);
  for (let i = 0; i < n; i++) {
    const k = n > 1 ? (2 * i) / (n - 1) - 1 : 0, w = rad(-90 + 74 * k), px = x0 + 1.0 * H.a * Math.cos(w), py = hc + 0.98 * H.b * Math.sin(w), g = rad(74 * k);
    const R = (q: P2[]) => rotPts(q, H.rot + g, px, py);
    const W = 15 * u, A = 10.5 * u;
    if (L[i] === '1') {
      const F = R(suave([[px - W, py - A], [px + W, py - A], [px + W * 1.06, py], [px + W, py + A], [px - W, py + A], [px - W * 1.06, py]], true, 3));
      p.poly(F, c, ow * 0.7);
      p.clip(F, () => { for (let a = -2; a <= 2; a++) for (let b = -1; b <= 1; b++) { const q = R([[px + (a + (b ? 0.5 : 0)) * 6.4 * u, py + b * 6 * u]])[0]; p.ell(q[0], q[1], 2 * u, 1.7 * u, hu, 0); } p.stroke(R([[px - W, py - A * 0.62], [px + W, py - A * 0.62]]), 2.6 * u, cl); });
      p.poly(F, null, ow * 0.7);
      for (const s of [-1, 1]) p.poly(R([[px + s * W * 0.88, py - A * 1.12], [px + s * W * 1.16, py - A * 1.12], [px + s * W * 1.16, py + A * 1.12], [px + s * W * 0.88, py + A * 1.12]]), cl, ow * 0.55);
    } else { // el pelo que se quedó sin rulo, tieso
      const h = o.hair ?? '#e6e0ee';
      for (const d of [-0.5, 0.1, 0.6]) pincel(p, R(curve([px + d * W * 0.5, py + A], [px + d * W * 1.1, py - A * 0.4], [px + d * W * 0.7 + 5 * u, py - A * 1.9])), 7 * u, 2 * u, INK);
      for (const d of [-0.5, 0.1, 0.6]) pincel(p, R(curve([px + d * W * 0.5, py + A], [px + d * W * 1.1, py - A * 0.4], [px + d * W * 0.7 + 5 * u, py - A * 1.8])), 4.4 * u, 1 * u, h);
    }
  }
};
