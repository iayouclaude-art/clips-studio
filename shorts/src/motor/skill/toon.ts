// Our own flat 2D cartoon cast (riflemen, officer, townsfolk, kid, parent) + 2D effects, drawn on a canvas.
// Construction v2 (characters.md, our own cast): superellipse heads (pointed crown 1.75 / full jaw 2.3, chin taper,
// seeded side bulge + tilt), bean torsos, single-stroke limbs with ink-dot hands, a thick-thin plum outline weighted
// away from the light, soft painted crescents, deadpan lidded eyes, no blush, no catchlights.
// Design space 600 x 1000 units (soles at y = 975); the canvas transform scales it.
import { OBJETOS_SELVA, frenteSelva, objetoSelva, prismaticos, selvaCara, selvaCintura, selvaDelante, selvaDetras, selvaFalda, selvaHombros, selvaPeto, selvaSombrero, selvaTorso, type ObjetoSelva, type Selva } from "./selva";
import { OBJETOS_CORTE, corteCara, corteCorbata, corteDetras, corteEncima, corteFalda, corteHombros, cortePiernas, corteTorso, frenteCorte, objetoCorte, type Corte, type ObjetoCorte } from "./corte";
import { OBJETOS_FERIA, feriaBarbaLado, feriaCara, feriaDetras, feriaFalda, feriaHombros, feriaSombrero, feriaTorso, frenteFeria, objetoFeria, type Feria, type ObjetoFeria } from "./feria";
import { OBJETOS_ATRACO, atracoAntifaz, atracoCara, atracoSombrero, atracoTorso, frenteAtraco, objetoAtraco, type Atraco, type ObjetoAtraco } from "./atraco";
import { pajareraCabeza, pajareraTorso, type Pajarera } from "./pajarera";
import type { AdornosPaloma } from '../paloma';
import type { AdornosPinzon } from '../pinzon';
export const INK = "#241726";
export const SKIN = "#ffe2c2";
const WHITE = "#ffffff";
const MOUTH = "#5a1e28";
const TONGUE = "#e86e78";
type C3 = [number, number, number];
const SH_SKIN: C3 = [0.96, 0.86, 0.84]; // measured shadow/lit ratio on skin heads
const SH_PALE: C3 = [0.87, 0.84, 0.95]; // cabezas casi blancas: sombra lila, como la referencia
export const shSkin = (c: string): C3 => { const n = parseInt(c.slice(1), 16); return ((n >> 16) & 255) - (n & 255) < 26 && (n & 255) > 215 ? SH_PALE : SH_SKIN; };
const SH_CLOTH: C3 = [0.64, 0.66, 0.74]; // torsos: lit side -> far side ~0.65
const SH_FELT: C3 = [0.62, 0.62, 0.7];

export type Build = "adult" | "stout" | "kid";
export type Outfit = {
  jacket: string; pants: string; boots: string; hat?: string | null; belt?: string | null; buttons?: string; rifle?: boolean;
  sash?: string; sword?: boolean; moustache?: string; skin?: string; head?: number; cap?: string; hair?: string; dress?: string;
  build?: Build;
  /** Alexander short: long spear instead of the rifle, round shield, cape, beard */
  spear?: boolean; shield?: string; cape?: string; beard?: string;
  // [generador] extensiones del generador: peinados, gafas, animales y color de sombreros genéricos
  hairStyle?: HairStyle; glasses?: string | null; sunglasses?: boolean; animal?: Animal; hatColor?: string;
  // [generador] detalle de vestuario (personajes con más detalle, como la referencia): cuello de camisa en V, solapas,
  // corbata o pajarita, pañuelo de bolsillo, delantal, placa, collar de perlas y bufanda
  collar?: string; lapels?: boolean; tie?: string; bow?: string; pocket?: string; apron?: string; badge?: string;
  necklace?: string; scarf?: string;
  /** guantes: la mano es un círculo de este color con contorno (los guantes blancos del personal ferroviario japonés) */
  gloves?: string;
  /** ropa de la China antigua: cuello cruzado de la túnica (color de la tira) y coraza de láminas (color del metal) */
  cross?: string; lamellar?: string;
  /** cenefa del bajo de la túnica, dibujo bordado de la tela (con su color) y borla de jade en la faja */
  trim?: string; pattern?: "medallones" | "nubes" | "rombos"; patternCol?: string; pendant?: string;
  /** vídeo de Mozart (22-12-2026): fantasma (cola en vez de piernas), peluca empolvada, casaca con galón (color del galón) y
   *  chaleco, chorrera de encaje, placa de guardia, gorra de plato (cinta y rótulo), chaleco reflectante, sudadera con
   *  capucha, cadena con letras, cazadora con tachuelas (color de la camiseta), camisa de flores, barba cerrada y detalles */
  ghost?: string; wig?: "caballero" | "dama"; wigCol?: string; frac?: string; waist?: string; jabot?: string; shield2?: string;
  hatBand?: string; hatText?: string; vest?: string; hood?: "abajo" | "puesta"; chain?: string; studs?: string; flowers?: string;
  tux?: string; fullBeard?: string; bandaid?: boolean; stubble?: boolean; mole?: boolean; earring?: string;
  /** vídeo del sumo (23-12-2026): cinta en la frente (color), con su sol rojo y el nudo */
  headband?: string;
  /** vídeo de la selva (23-12-2026): sombreros con hojas, casco de comando, camuflaje, medallas, delantal… (selva.ts) */
  selva?: Selva;
  /** vídeo de la silla trampa (24-12-2026): pelucas de rizos, corona, armiño, plumas, gala, calzones que se mojan… (corte.ts) */
  corte?: Corte;
  /** vídeo del columpio (27-12-2026): canotier, bombín, sombrero de frutas, rayas, tirantes, dirndl, trenzas… (feria.ts) */
  feria?: Feria;
  /** vídeo del billete chivato (27-12-2026): antifaz, gorro de lana, rayas, uniforme de hamburguesería, policía, brillo con luz morada (atraco.ts) */
  atraco?: Atraco;
  /** vídeo de los 35 pájaros (28-12-2026): traje de cuadros con bolsillos, gabardina, rulos, jefe, preso y aduana (pajarera.ts) */
  pajarera?: Pajarera;
  /** [generador] adornos de la paloma mensajera (paloma.ts): gafas, bufanda, medalla… */
  paloma?: AdornosPaloma;
  /** [generador] adornos del pinzón cantor (pinzon.ts): en un rulo, asomado a un bolsillo, casco, corona… */
  pinzon?: AdornosPinzon;
};
// [generador] tipos de las extensiones
export type HairStyle = "short" | "long" | "ponytail" | "curly" | "spiky" | "mohawk" | "bun" | "cresta";
export type AnimalKind = "cat" | "dog" | "rabbit" | "bear" | "mouse" | "fox" | "lion" | "pig" | "monkey" | "dino" | "bird";
export type Animal = { kind: AnimalKind; fur: string; inner: string };
/** pose libre de un brazo: [ángulo del brazo, ángulo del antebrazo] en grados desde la vertical hacia abajo
 *  (positivo = hacia fuera del cuerpo, negativo = cruza por delante), y si la mano va delante del torso */
/** ángulos del brazo y del antebrazo; el tercero dice por dónde va: true = delante del cuerpo, "encima" = también por encima de la
 *  cabeza ("dedo" y "palma", además, con la mano dibujada), y "cara", "menton", "ojos" y "cruz" llevan la mano a su sitio */
export type ArmAngles = [number, number, (boolean | "cara" | "menton" | "ojos" | "encima" | "dedo" | "dos" | "palma" | "cruz" | "punto" | "oreja" | "boca" | "tel" | "visera" | "nariz")?]; // "boca": el primer número (0..1) lleva la mano del pecho a la boca; "oreja": palma tapando el oído; "punto": los dos números son x, y del lienzo donde va la mano
export type ArmPose = { l?: ArmAngles; r?: ArmAngles };
export type P2 = [number, number];

export const rad = (d: number) => (d * Math.PI) / 180;
export const clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));
export const mul = (c: string, m: C3) => {
  const n = parseInt(c.slice(1), 16);
  const ch = (v: number, k: number) => Math.min(255, Math.round(v * k)).toString(16).padStart(2, "0");
  return `#${ch((n >> 16) & 255, m[0])}${ch((n >> 8) & 255, m[1])}${ch(n & 255, m[2])}`;
};
export const shade = (c: string, k: number) => mul(c, [k, k, k]);
export const mix = (a: string, b: string, t: number) => {
  const A = parseInt(a.slice(1), 16), B = parseInt(b.slice(1), 16);
  const ch = (s: number) => Math.round(((A >> s) & 255) * (1 - t) + ((B >> s) & 255) * t).toString(16).padStart(2, "0");
  return `#${ch(16)}${ch(8)}${ch(0)}`;
};
/** deterministic per-character random in [0, 1) */
const rnd = (seed: number, k: number) => { const x = Math.sin(seed * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
export const rotPts = (pts: P2[], a: number, cx: number, cy: number): P2[] =>
  pts.map(([x, y]) => [cx + (x - cx) * Math.cos(a) - (y - cy) * Math.sin(a), cy + (x - cx) * Math.sin(a) + (y - cy) * Math.cos(a)]);
const rotAbout = (q: P2, a: number, c: P2): P2 => rotPts([q], a, c[0], c[1])[0];
const lerp2 = (a: P2, b: P2, t: number): P2 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
/** smooth curve from a through (near) k to b, as a polyline */
export const curve = (a: P2, k: P2, b: P2, n = 10): P2[] => {
  const c: P2 = [2 * k[0] - (a[0] + b[0]) / 2, 2 * k[1] - (a[1] + b[1]) / 2], out: P2[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, s = 1 - t;
    out.push([s * s * a[0] + 2 * s * t * c[0] + t * t * b[0], s * s * a[1] + 2 * s * t * c[1] + t * t * b[1]]);
  }
  return out;
};

export const RIFLEMAN: Outfit = { jacket: "#357650", pants: "#3d4440", boots: INK, hat: "shako", belt: "#f1efe6", buttons: "#d9dde0", rifle: true };
export const OFFICER: Outfit = { ...RIFLEMAN, hat: "shako_tall", buttons: "#e8c45a", sash: "#c0353a", sword: true, moustache: "#4a3020", rifle: false, belt: null, build: "stout" };
export const KID: Outfit = { jacket: "#f08a2c", pants: "#3b5b9a", boots: "#f4f1ea", hat: "cap", cap: "#e2453c", build: "kid" };
export const PARENT: Outfit = { jacket: "#7b5ac9", pants: "#3b3f52", boots: "#5a3b2a", hat: "hair", hair: "#5a3b2a" };
export const SKINS = [SKIN, "#f5c9a0", "#ecd0b6", "#c99067"];

export const soldier = (v = 0, extra: Partial<Outfit> = {}): Outfit => {
  const o: Outfit = { ...RIFLEMAN, skin: SKINS[v % 4] };
  if (v % 4 === 1) o.moustache = "#4a3426";
  if (v % 4 === 3) o.moustache = "#2a201a";
  return { ...o, ...extra };
};

export const townsfolk = (v = 0): Outfit => {
  const coats = ["#3f6fb5", "#8c3b4a", "#5d7a3a", "#b5653f", "#2f5f6a", "#7b5ac9"];
  const o: Outfit = { jacket: coats[v % 6], pants: "#3b3f52", boots: "#4a3426", skin: SKINS[v % 4] };
  return v % 2 ? { ...o, hat: "bonnet", dress: ["#d9a441", "#c25a7a", "#5a8fc2"][v % 3] } : { ...o, hat: "tophat" };
};

export class Pen {
  g: CanvasRenderingContext2D;
  ol = 12;
  /** [angle, cx, cy] rotation about (cx, cy), optional post-translation [.., dx, dy] */
  rot: number[] | null = null;
  /** [generador] dónde ha quedado la cara (centro y medios lados, en píxeles del lienzo): choques.ts saca de aquí la caja
   *  de cada cara en pantalla para que los subtítulos no la tapen */
  cara: [number, number, number, number] | null = null;
  constructor(g: CanvasRenderingContext2D) { this.g = g; }
  marcaCara(x: number, y: number, a: number, b: number) {
    const [X, Y] = this.P(x, y), m = this.g.getTransform(), k = Math.hypot(m.a, m.b);
    this.cara = [m.a * X + m.c * Y + m.e, m.b * X + m.d * Y + m.f, a * k, b * k];
  }
  P(x: number, y: number): P2 {
    if (!this.rot) return [x, y];
    const r = this.rot, a = r[0], cx = r[1], cy = r[2], dx = r.length > 3 ? r[3] : 0, dy = r.length > 4 ? r[4] : 0, c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s + dx, cy + (x - cx) * s + (y - cy) * c + dy];
  }
  path(pts: P2[], close: boolean) {
    const g = this.g;
    g.beginPath();
    pts.forEach((p, i) => { const [x, y] = this.P(p[0], p[1]); if (i) g.lineTo(x, y); else g.moveTo(x, y); });
    if (close) g.closePath();
  }
  /** filled shape with an ink outline; fill=null draws the outline only */
  poly(pts: P2[], fill: string | null, ol?: number) {
    const g = this.g, w = ol ?? this.ol;
    this.path(pts, true);
    if (fill) { g.fillStyle = fill; g.fill(); }
    if (w) { g.lineWidth = w; g.strokeStyle = INK; g.lineJoin = "round"; g.stroke(); }
  }
  ell(cx: number, cy: number, rx: number, ry: number, fill: string | null, ol?: number, a0 = 0, a1 = 360, rot = 0) {
    this.poly(ellPts(cx, cy, rx, ry, a0, a1, rot), fill, ol);
  }
  /** thick round-capped limb with an ink rim (effects, rope) */
  line(pts: P2[], fill: string, w: number, ink = true) {
    const g = this.g;
    g.lineCap = "round"; g.lineJoin = "round";
    if (ink) { this.path(pts, false); g.strokeStyle = INK; g.lineWidth = w + 2 * this.ol * 0.9; g.stroke(); }
    this.path(pts, false); g.strokeStyle = fill; g.lineWidth = w; g.stroke();
  }
  stroke(pts: P2[], w: number, fill = INK) {
    const g = this.g;
    g.lineCap = "round"; g.lineJoin = "round";
    this.path(pts, false); g.strokeStyle = fill; g.lineWidth = w; g.stroke();
  }
  arc(cx: number, cy: number, rx: number, ry: number, a0: number, a1: number, w: number, fill = INK) {
    const pts: P2[] = [];
    for (let i = 0; i <= 24; i++) pts.push([cx + rx * Math.cos(rad(a0 + ((a1 - a0) * i) / 24)), cy + ry * Math.sin(rad(a0 + ((a1 - a0) * i) / 24))]);
    this.stroke(pts, w, fill);
  }
  dot(cx: number, cy: number, r: number, fill = INK) {
    const [x, y] = this.P(cx, cy);
    this.g.beginPath(); this.g.arc(x, y, r, 0, Math.PI * 2); this.g.fillStyle = fill; this.g.fill();
  }
  /** draw with a closed shape as clip */
  clip(pts: P2[], fn: () => void) { const g = this.g; g.save(); this.path(pts, true); g.clip(); fn(); g.restore(); }
  /** flat fill + soft crescent on the side away from the light (light = canvas angle the light comes FROM).
   *  Radial ramp centred `shift` R toward the light: flat out to ~0.6 R on the far side, full shadow by ~0.8 R. */
  shadedFill(pts: P2[], base: string, shadow: string, light: number, R: number, shift = 0.45, r0 = 1.05, r1 = 1.25) {
    const g = this.g, n = pts.length;
    let cx = 0, cy = 0;
    for (const [x, y] of pts) { cx += x / n; cy += y / n; }
    const [gx, gy] = this.P(cx + Math.cos(light) * shift * R, cy + Math.sin(light) * shift * R);
    const gr = g.createRadialGradient(gx, gy, 0, gx, gy, r1 * R);
    gr.addColorStop(0, base); gr.addColorStop(r0 / r1, base); gr.addColorStop(1, shadow);
    this.path(pts, true); g.fillStyle = gr; g.fill();
  }
  /** broad gradient across a shape along the light: lit edge = base, far edge = shadow (torsos, coats) */
  gradFill(pts: P2[], base: string, shadow: string, light: number, flat = 0.22) {
    const g = this.g, dx = Math.cos(light), dy = Math.sin(light), n = pts.length;
    let cx = 0, cy = 0, lo = Infinity, hi = -Infinity;
    for (const [x, y] of pts) { cx += x / n; cy += y / n; const d = x * dx + y * dy; lo = Math.min(lo, d); hi = Math.max(hi, d); }
    const dc = cx * dx + cy * dy;
    const [ax, ay] = this.P(cx + dx * (hi - dc), cy + dy * (hi - dc)), [bx, by] = this.P(cx + dx * (lo - dc), cy + dy * (lo - dc));
    const gr = g.createLinearGradient(ax, ay, bx, by);
    gr.addColorStop(0, base); gr.addColorStop(flat, base); gr.addColorStop(1, shadow);
    this.path(pts, true); g.fillStyle = gr; g.fill();
  }
  /** thick-thin ink ring: w(θ) = w0 (1 + k cos(θ − thick)), θ from the contour centroid (canvas angles) */
  inkRing(pts: P2[], w0: number, thick: number, k = 0.45, col = INK) {
    const n = pts.length;
    let cx = 0, cy = 0;
    for (const [x, y] of pts) { cx += x / n; cy += y / n; }
    const out: P2[] = [], inn: P2[] = [];
    pts.forEach((q, i) => {
      const a = pts[(i + n - 1) % n], b = pts[(i + 1) % n];
      let nx = b[1] - a[1], ny = a[0] - b[0]; // outward normal for clockwise-on-screen contours
      const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l;
      const h = 0.5 * w0 * (1 + k * Math.cos(Math.atan2(q[1] - cy, q[0] - cx) - thick));
      out.push([q[0] + nx * h, q[1] + ny * h]); inn.push([q[0] - nx * h, q[1] - ny * h]);
    });
    const g = this.g;
    const trace = (r: P2[]) => { r.forEach(([x0, y0], i) => { const [x, y] = this.P(x0, y0); if (i) g.lineTo(x, y); else g.moveTo(x, y); }); g.closePath(); };
    g.beginPath(); trace(out); trace(inn.reverse());
    g.fillStyle = col; g.fill("evenodd");
  }
  /** flat strap with a thin ink rim (cross belts, sash, rifle, handles) */
  band(pts: P2[], fill: string, w: number, rim: number, cap: CanvasLineCap = "butt") {
    const g = this.g; g.lineCap = cap; g.lineJoin = "round";
    this.path(pts, false); g.strokeStyle = INK; g.lineWidth = w + 2 * rim; g.stroke();
    this.path(pts, false); g.strokeStyle = fill; g.lineWidth = w; g.stroke();
    g.lineCap = "round";
  }
}

export const ellPts = (cx: number, cy: number, rx: number, ry: number, a0 = 0, a1 = 360, rot = 0, n = 48): P2[] => {
  const r = rad(rot), pts: P2[] = [];
  for (let i = 0; i <= n; i++) {
    const a = rad(a0 + ((a1 - a0) * i) / n), x = rx * Math.cos(a), y = ry * Math.sin(a);
    pts.push([cx + x * Math.cos(r) - y * Math.sin(r), cy + x * Math.sin(r) + y * Math.cos(r)]);
  }
  return pts;
};

export const rrect = (x0: number, y0: number, x1: number, y1: number, r: number, n = 8): P2[] => {
  const pts: P2[] = [];
  for (const [cx, cy, a] of [[x1 - r, y0 + r, -90], [x1 - r, y1 - r, 0], [x0 + r, y1 - r, 90], [x0 + r, y0 + r, 180]])
    for (let i = 0; i <= n; i++) pts.push([cx + r * Math.cos(rad(a + (90 * i) / n)), cy + r * Math.sin(rad(a + (90 * i) / n))]);
  return pts;
};

/** tapered stroke, thick end at a: brows, moustache halves */
export const taper = (p: Pen, a: P2, b: P2, wa: number, wb: number, col = INK) => {
  const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
  p.poly([[a[0] + nx * wa / 2, a[1] + ny * wa / 2], [b[0] + nx * wb / 2, b[1] + ny * wb / 2],
    [b[0] - nx * wb / 2, b[1] - ny * wb / 2], [a[0] - nx * wa / 2, a[1] - ny * wa / 2]], col, 0);
  p.dot(a[0], a[1], wa / 2, col); p.dot(b[0], b[1], wb / 2, col);
};

// ---------------- [generador] acabado de la ropa (21-12-2026) ----------------
// La referencia nunca deja la ropa lisa: se ve el tejido, los pliegues, una cenefa y un hilo de luz junto al contorno.
/** trazo de pincel: grosor wa al empezar y wb al acabar, siguiendo una curva */
export const pincel = (p: Pen, pts: P2[], wa: number, wb: number, col: string) => {
  const n = pts.length, A: P2[] = [], B: P2[] = [];
  pts.forEach((q, i) => {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l, w = (wa + ((wb - wa) * i) / (n - 1)) / 2;
    A.push([q[0] + nx * w, q[1] + ny * w]); B.push([q[0] - nx * w, q[1] - ny * w]);
  });
  p.poly([...A, ...B.reverse()], col, 0);
};
export const conAlfa = (p: Pen, a: number, fn: () => void) => { const g = p.g; g.save(); g.globalAlpha *= a; fn(); g.restore(); };
/** contorno metido h unidades hacia dentro (contornos en el sentido del reloj) */
export const dentro = (pts: P2[], h: number): P2[] => {
  const n = pts.length;
  return pts.map((q, i) => {
    const a = pts[(i + n - 1) % n], b = pts[(i + 1) % n], nx = b[1] - a[1], ny = a[0] - b[0], l = Math.hypot(nx, ny) || 1;
    return [q[0] - (nx / l) * h, q[1] - (ny / l) * h] as P2;
  });
};
/** hilo de luz por dentro del contorno en el lado iluminado y un rebote cálido, más corto, abajo en el contrario */
export const canto = (p: Pen, pts: P2[], col: string, light: number, u: number, h = 5.6) => {
  const n = pts.length, inn = dentro(pts, h * u);
  let cx = 0, cy = 0;
  for (const [x, y] of pts) { cx += x / n; cy += y / n; }
  const tramo = (dir: number, abre: number, w: number, c: string, alfa: number) => {
    const sel = inn.map(([x, y]) => Math.cos(Math.atan2(y - cy, x - cx) - dir) > Math.cos(rad(abre)));
    const k0 = sel.findIndex((s, i) => s && !sel[(i + n - 1) % n]);
    if (k0 < 0) return;
    const run: P2[] = [];
    for (let i = 0; i < n && sel[(k0 + i) % n]; i++) run.push(inn[(k0 + i) % n]);
    if (run.length > 2) conAlfa(p, alfa, () => p.stroke(run, w * u, c));
  };
  const c = Math.cos(light), sx = Math.abs(c) < 0.15 ? -0.4 : c;
  tramo(Math.atan2(0.12, sx), 34, 1.7, mix(col, "#ffffff", 0.62), 0.85);
  tramo(Math.atan2(0.75, -sx), 24, 1.5, mix(col, "#ffc48a", 0.55), 0.6);
};
/** tejido fino y pliegues que suben desde el bajo; se llama con el recorte de la prenda ya puesto */
const tela = (p: Pen, col: string, u: number, cx: number, a: number, y0: number, y1: number, pliegues: [number, number][], trama = 0.15) => {
  if (trama) conAlfa(p, trama, () => { for (let y = y0; y < y1; y += 3.3 * u) p.stroke([[cx - 1.1 * a, y - 1.6 * u], [cx, y + 1.2 * u], [cx + 1.1 * a, y - 1.6 * u]], 0.9 * u, shade(col, 0.42)); });
  for (const [k, largo] of pliegues) {
    const xb = cx + k * a, yt = y1 - largo * (y1 - y0), xt = cx + k * a * 0.66;
    const c = curve([xb, y1 + 2 * u], [xb * 0.52 + xt * 0.48 + k * 3 * u, (y1 + yt) / 2], [xt, yt], 12);
    conAlfa(p, 0.3, () => pincel(p, c.map(([x, y]) => [x - 4.2 * u, y] as P2), 6.5 * u, 0.8 * u, mix(col, "#ffffff", 0.42)));
    conAlfa(p, 0.72, () => pincel(p, c, 3.1 * u, 0.7 * u, shade(col, 0.52)));
  }
};
/** curva del bajo de una túnica: recta en el centro y levantada en las esquinas, a `sube` del borde */
const bajo = (cx: number, a: number, yb: number, sube: number, u: number): P2[] => {
  const out: P2[] = [];
  for (let i = -10; i <= 10; i++) { const t = i / 10; out.push([cx + 1.08 * a * t, yb - sube - 9 * u * t * t * t * t - 1.5 * u * t * t]); }
  return out;
};
/** cenefa del bajo con un hilo claro y rombos bordados */
const cenefa = (p: Pen, col: string, u: number, cx: number, a: number, yb: number, alto = 10) => {
  const c = bajo(cx, a, yb, (alto / 2 + 3.4) * u, u), claro = mix(col, "#ffe9b0", 0.62);
  p.band(c, col, alto * u, 1.1 * u);
  for (const d of [-0.5, 0.5]) conAlfa(p, 0.9, () => p.stroke(c.map(([x, y]) => [x, y + d * (alto - 3) * u] as P2), 0.9 * u, claro));
  for (let i = 1; i < c.length - 1; i += 2) { const [x, y] = c[i]; p.poly([[x - 3.4 * u, y], [x, y - 2.4 * u], [x + 3.4 * u, y], [x, y + 2.4 * u]], claro, 0); }
};
/** dibujo bordado en la tela, al tresbolillo */
const estampado = (p: Pen, tipo: NonNullable<Outfit["pattern"]>, col: string, u: number, cx: number, a: number, y0: number, y1: number) => {
  const dx = (tipo === "rombos" ? 15 : 27) * u, dy = (tipo === "rombos" ? 10 : 19) * u;
  for (let j = 0, y = y0; y < y1; y += dy, j++) for (let i = -4; i <= 4; i++) {
    const x = cx + (i + (j % 2 ? 0.5 : 0)) * dx;
    if (Math.abs(x - cx) > 1.15 * a) continue;
    if (tipo === "medallones") {
      p.arc(x, y, 7.2 * u, 7.2 * u, 0, 360, 1.3 * u, col);
      for (let k = 0; k < 4; k++) p.dot(x + 3.3 * u * Math.cos((k * Math.PI) / 2 + Math.PI / 4), y + 3.3 * u * Math.sin((k * Math.PI) / 2 + Math.PI / 4), 1.7 * u, col);
      p.dot(x, y, 1.2 * u, col);
    } else if (tipo === "nubes") {
      for (const [ex, ey, r] of [[-6, 0, 4.2], [0, -3.2, 5.2], [6.4, 0.2, 4]]) p.dot(x + ex * u, y + ey * u, r * u, col);
      p.stroke([[x - 9 * u, y + 2.8 * u], [x + 11 * u, y + 2.8 * u]], 2.6 * u, col);
      const claro = mix(col, "#ffe08a", 0.6);
      p.arc(x, y - 2.8 * u, 2.6 * u, 2.4 * u, 150, 450, 1.1 * u, claro);
      p.arc(x - 6 * u, y + 0.2 * u, 1.9 * u, 1.7 * u, 150, 440, 1 * u, claro);
      p.arc(x + 6.4 * u, y + 0.4 * u, 1.8 * u, 1.6 * u, 100, 390, 1 * u, claro);
    } else p.poly([[x - 2.6 * u, y], [x, y - 1.9 * u], [x + 2.6 * u, y], [x, y + 1.9 * u]], col, 0);
  }
};
/** mechones claros que siguen la cabeza: el pelo negro liso parecía un casco de plástico */
const mechones = (p: Pen, cx: number, cy: number, a: number, b: number, u: number, col: string, light: number, k0 = 0.52) => {
  const c = mix(col, "#a99fc4", 0.42), s = Math.cos(light) < 0 ? -1 : 1;
  for (const [k, ini, fin, w] of [[0.8, 0.08, 0.6, 1.5], [0.56, 0.02, 0.74, 2.1], [0.3, 0.1, 0.62, 1.4], [-0.34, 0.1, 0.5, 1.2]] as [number, number, number, number][]) {
    const pts: P2[] = [];
    for (let i = 0; i <= 8; i++) { const t = ini + ((fin - ini) * i) / 8, q = Math.PI * 0.5 * (1 - t); pts.push([cx + s * k * a * Math.cos(q) * 1.02, cy - b * (0.9 * Math.sin(q) + (1 - k0) * 0.1)]); }
    conAlfa(p, 0.8, () => pincel(p, pts, w * u, 0.5 * u, c));
  }
};

// ---------------- contours ----------------
export type Blob = { a: number; b: number; nTop: number; nBot: number; egg: number; asym: number; rot: number; noise: number; seed: number };

/** superellipse "bean": separate crown / jaw exponents, egg taper (neg = narrower chin), one-side bulge, soft noise.
 *  Points run right -> down -> left -> up (clockwise on screen). */
export const blobPts = (cx: number, cy: number, B: Blob, n = 72): P2[] => {
  const ph = [rnd(B.seed, 11), rnd(B.seed, 12), rnd(B.seed, 13)].map((v) => v * Math.PI * 2);
  const pts: P2[] = [];
  for (let i = 0; i < n; i++) {
    const t = (i / n) * Math.PI * 2, c = Math.cos(t), s = Math.sin(t), e = 2 / (s < 0 ? B.nTop : B.nBot);
    let X = Math.sign(c) * Math.abs(c) ** e;
    const Y = Math.sign(s) * Math.abs(s) ** e;
    X *= (1 + B.egg * Y) * (1 + B.asym * Math.sign(X));
    const r = 1 + B.noise * (Math.cos(2 * t + ph[0]) + 0.7 * Math.cos(3 * t + ph[1]) + 0.5 * Math.cos(4 * t + ph[2]));
    const x = B.a * X * r, y = B.b * Y * r;
    pts.push([cx + x * Math.cos(B.rot) - y * Math.sin(B.rot), cy + x * Math.sin(B.rot) + y * Math.cos(B.rot)]);
  }
  return pts;
};

/** measured head: H/W 0.94, slightly pointed crown (1.75), fuller jaw (2.3), chin taper -0.12, 8 % bulge to the facing side */
export const headBlob = (seed: number, a = 118, facing = 0): Blob => ({
  a, b: a * (0.94 + 0.08 * (rnd(seed, 1) - 0.5)),
  nTop: 1.75 + 0.3 * (rnd(seed, 2) - 0.5), nBot: 2.3 + 0.3 * (rnd(seed, 3) - 0.5),
  egg: -0.12 + 0.06 * (rnd(seed, 4) - 0.5),
  asym: (0.06 + 0.04 * rnd(seed, 5)) * (facing || (rnd(seed, 6) < 0.5 ? -1 : 1)),
  rot: rad(8 * (rnd(seed, 7) - 0.5)), noise: 0.008, seed,
});

/** thickest outline direction: away from the light, pulled toward the ground (64 deg measured for upper-left light) */
export const thickAngle = (light: number) => Math.atan2(-Math.sin(light) + 0.8, -Math.cos(light));
const DEF_LIGHT = rad(-120);

// ---------------- faces ----------------
export type Expr = "neutral" | "stern" | "grin" | "laugh" | "whistle" | "nervous" | "shock" | "relief" | "relief_open" | "dazed"
  | "pained" | "smile" | "smile_closed" | "lick" | "shout"
  // [generador] expresiones añadidas para las emociones de las historias
  | "sad" | "cry" | "angry" | "furious" | "scared" | "think" | "confused" | "evil" | "love" | "tired" | "bored" | "shy" | "proud" | "determined" | "sing" | "agony" | "wow" | "laughcry";
type EyeK = "dot" | "small" | "lid" | "slit" | "happy" | "dash" | "squeeze" | "shock" | "shockHalf" | "wow" | "spiral";
type MouthK = "dash" | "frown" | "smirk" | "smile" | "smileWide" | "grin" | "laugh" | "o" | "O" | "wave" | "teeth" | "lick" | "opera";
/** eyes [back, front], brows [inner, outer] offsets in u (+ = down), mouth kind */
const FACE: Record<Expr, { eye: [EyeK, EyeK]; brow: [number, number]; mouth: MouthK }> = {
  neutral: { eye: ["lid", "lid"], brow: [0, -1], mouth: "dash" },
  stern: { eye: ["lid", "lid"], brow: [3, -2], mouth: "frown" },
  grin: { eye: ["happy", "happy"], brow: [-3, -3], mouth: "grin" },
  laugh: { eye: ["squeeze", "squeeze"], brow: [-4, -4], mouth: "laugh" },
  whistle: { eye: ["dash", "dash"], brow: [-2, -4], mouth: "o" },
  nervous: { eye: ["small", "small"], brow: [-3, 2], mouth: "wave" },
  shock: { eye: ["shock", "shock"], brow: [-7, -6], mouth: "O" },
  relief: { eye: ["happy", "happy"], brow: [-2, 1], mouth: "smileWide" },
  relief_open: { eye: ["happy", "happy"], brow: [-2, 1], mouth: "grin" },
  dazed: { eye: ["spiral", "spiral"], brow: [-3, 2], mouth: "wave" },
  pained: { eye: ["squeeze", "lid"], brow: [-3, 2], mouth: "teeth" },
  smile: { eye: ["dot", "dot"], brow: [0, -1], mouth: "smirk" },
  smile_closed: { eye: ["happy", "happy"], brow: [0, -1], mouth: "smile" },
  lick: { eye: ["dot", "dot"], brow: [0, -1], mouth: "lick" },
  shout: { eye: ["lid", "lid"], brow: [6, -3], mouth: "O" },
  // [generador] mismas piezas de cara de la skill, combinadas para más emociones
  sad: { eye: ["small", "small"], brow: [-5, 3], mouth: "frown" },
  cry: { eye: ["squeeze", "squeeze"], brow: [-5, 3], mouth: "frown" },
  angry: { eye: ["lid", "lid"], brow: [6, -3], mouth: "frown" },
  furious: { eye: ["slit", "slit"], brow: [8, -4], mouth: "teeth" },
  scared: { eye: ["shock", "shock"], brow: [-7, -2], mouth: "wave" },
  think: { eye: ["dot", "dot"], brow: [-3, -1], mouth: "smirk" },
  confused: { eye: ["dot", "small"], brow: [-4, 3], mouth: "wave" },
  evil: { eye: ["lid", "lid"], brow: [6, -4], mouth: "grin" },
  love: { eye: ["happy", "happy"], brow: [-3, -1], mouth: "smile" },
  tired: { eye: ["slit", "slit"], brow: [-1, 2], mouth: "dash" },
  bored: { eye: ["lid", "lid"], brow: [0, 1], mouth: "dash" },
  shy: { eye: ["happy", "happy"], brow: [-3, 2], mouth: "wave" },
  proud: { eye: ["happy", "happy"], brow: [-2, -3], mouth: "smirk" },
  determined: { eye: ["lid", "lid"], brow: [4, -2], mouth: "smirk" },
  // cantar ópera a pleno pulmón y no soportar lo que se oye
  sing: { eye: ["happy", "happy"], brow: [-6, -3], mouth: "opera" },
  agony: { eye: ["squeeze", "squeeze"], brow: [4, -3], mouth: "teeth" },
  // maravillado: ojos grandes con brillo y la boca abierta en sonrisa
  wow: { eye: ["wow", "wow"], brow: [-9, -7], mouth: "grin" },
  // llorar de risa: ojos apretados, boca de carcajada y lagrimones que saltan hacia fuera
  laughcry: { eye: ["squeeze", "squeeze"], brow: [-6, 2], mouth: "laugh" },
};
const halfLid = (k: EyeK): EyeK => (k === "dot" || k === "small" ? "lid" : k === "lid" ? "slit" : k === "shock" || k === "wow" ? "shockHalf" : k);
const eyeKind = (k: EyeK, lid: number): EyeK =>
  lid >= 1 && k !== "happy" && k !== "squeeze" && k !== "spiral" ? "dash" : lid > 0 ? halfLid(k) : k;
const lidOf = (b: boolean | number | undefined) => (b === true ? 1 : Number(b) || 0);

const eye = (p: Pen, kind: EyeK, x: number, ey: number, u: number, side: number, look: number, skin: string) => {
  const lx = x + look * 3 * u, lw = 3.8 * u;
  switch (kind) {
    case "dot": p.ell(lx, ey, 3.8 * u, 5.5 * u, INK, 0); break;
    case "small": p.ell(lx, ey, 3 * u, 4.4 * u, INK, 0); break;
    case "lid": p.ell(lx, ey - u, 7 * u, 6 * u, INK, 0, 0, 180); p.stroke([[x - 9 * u, ey - u], [x + 9 * u, ey - u]], lw); break;
    case "slit": p.ell(lx, ey, 7 * u, 2.6 * u, INK, 0, 0, 180); p.stroke([[x - 9 * u, ey], [x + 9 * u, ey]], lw); break;
    case "happy": p.arc(x, ey + 3 * u, 8 * u, 6 * u, 200, 340, lw); break;
    case "dash": p.stroke([[x - 8.5 * u, ey], [x + 8.5 * u, ey]], lw); break;
    case "squeeze": p.stroke([[x + 6 * u * side, ey - 5 * u], [x - 6 * u * side, ey], [x + 6 * u * side, ey + 5 * u]], lw); break;
    case "shock": case "shockHalf":
      p.ell(x, ey, 11 * u, 11 * u, WHITE, 2.6 * u); p.dot(lx - side * 1.5 * u, ey + 1.5 * u, 3 * u);
      if (kind === "shockHalf") { p.ell(x, ey, 11 * u, 11 * u, skin, 0, 180, 360); p.stroke([[x - 11 * u, ey], [x + 11 * u, ey]], 2.6 * u); }
      break;
    case "wow":
      p.ell(x, ey, 12 * u, 13 * u, WHITE, 2.8 * u);
      p.ell(lx, ey + 0.6 * u, 7 * u, 8.4 * u, INK, 0);
      p.dot(lx - 2.4 * u, ey - 3 * u, 2.7 * u, WHITE);
      p.dot(lx + 2.6 * u, ey + 3.4 * u, 1.3 * u, WHITE);
      break;
    default: {
      const s: P2[] = [];
      for (let t = 1; t < 15; t++) s.push([x + Math.cos(t * 0.9) * t * 0.55 * u, ey + Math.sin(t * 0.9) * t * 0.55 * u]);
      p.stroke(s, 2.4 * u);
    }
  }
};

/** open "D" mouth with a white teeth band (+ tongue) */
const dmouth = (p: Pen, mx: number, y: number, rx: number, ry: number, u: number, tongue = false) => {
  p.ell(mx, y, rx, ry, MOUTH, 0, 0, 180);
  p.clip([[mx - rx, y], [mx + rx, y], [mx + rx, y + 3 * u], [mx - rx, y + 3 * u]], () => p.ell(mx, y, rx, ry, WHITE, 0, 0, 180));
  if (tongue) p.ell(mx + 2 * u, y + 0.62 * ry, 0.4 * rx, 0.28 * ry, TONGUE, 0);
  p.ell(mx, y, rx, ry, null, 3 * u, 0, 180);
};

const mouth = (p: Pen, kind: MouthK, mx: number, my: number, u: number, k = 1) => {
  const mw = 4 * u;
  switch (kind) {
    case "dash": p.stroke([[mx - 5.5 * u * k, my], [mx + 5.5 * u * k, my - 0.8 * u]], mw); break;
    case "frown": p.arc(mx, my + 3 * u, 6.5 * u * k, 3.5 * u, 200, 340, mw); break;
    case "smirk": p.arc(mx + u, my - 3 * u, 7 * u * k, 4 * u, 10, 150, mw); break;
    case "smile": p.arc(mx, my - 3 * u, 8 * u * k, 4.5 * u, 20, 160, mw); break;
    case "smileWide": p.arc(mx, my - 4 * u, 11 * u * k, 6 * u, 15, 165, mw); break;
    case "grin": dmouth(p, mx, my - u, 12 * u * k, 8 * u, u); break;
    case "laugh": dmouth(p, mx, my, 16 * u * k, 11 * u, u, true); break;
    case "o": p.ell(mx + 4 * u, my, 3.5 * u, 4 * u, MOUTH, 2.8 * u); break;
    case "O": p.ell(mx, my + 2 * u, 9 * u * k, 11 * u, MOUTH, 3.2 * u); break;
    case "wave": { const s: P2[] = []; for (let i = 0; i <= 12; i++) s.push([mx - 9 * u * k + i * 1.5 * u * k, my + 1.5 * u * Math.sin(i * 1.3)]); p.stroke(s, 3 * u); break; }
    case "teeth":
      p.poly([[mx - 12 * u * k, my - 4 * u], [mx + 12 * u * k, my - 4 * u], [mx + 11 * u * k, my + 4 * u], [mx - 11 * u * k, my + 4 * u]], WHITE, 3 * u);
      for (const j of [-1, 0, 1]) p.stroke([[mx + j * 6 * u * k, my - 4 * u], [mx + j * 6 * u * k, my + 4 * u]], 1.5 * u);
      break;
    case "opera": {
      const ry = 14.5 * u, rx = 13.5 * u * k, y = my + 3.5 * u;
      p.ell(mx, y, rx, ry, MOUTH, 0);
      p.clip(ellPts(mx, y, rx, ry), () => { p.ell(mx, y - ry, rx * 0.95, 5.4 * u, WHITE, 1.2 * u); p.ell(mx, y + 0.72 * ry, rx * 0.66, 0.42 * ry, TONGUE, 0); });
      p.ell(mx, y, rx, ry, null, 3.2 * u);
      break;
    }
    case "lick": p.arc(mx, my - 3 * u, 8 * u * k, 4.5 * u, 20, 160, mw); p.ell(mx + 6 * u * k, my + 3 * u, 3.6 * u, 4.6 * u, TONGUE, 2.4 * u); break;
  }
};

/** face v2 (front / 3-4). u = 1 % of the head path width W. Eyes 26u apart on the centre line, brows 20u up, mouth 20u
 *  down, everything slid toward the facing side. No blush, no catchlights. */
/** [generador] boca abierta al hablar: el alto sigue al volumen de la voz (0..1), con lengua si se abre mucho */
const talkMouth = (p: Pen, mx: number, my: number, u: number, open: number, k = 1) => {
  const ry = (2.5 + 9 * open) * u, rx = (8.5 + 3 * open) * u * k;
  p.ell(mx, my + 1.5 * u, rx, ry, MOUTH, 3 * u);
  if (open > 0.45) p.clip(ellPts(mx, my + 1.5 * u, rx, ry), () => p.ell(mx + u, my + 1.5 * u + 0.75 * ry, 0.55 * rx, 0.45 * ry, TONGUE, 0));
};

/** [generador] hasta dónde baja por la frente el pelo o el sombrero (en u sobre los ojos): las cejas van siempre por debajo */
const frente = (o: Outfit): number =>
  frenteSelva(o) ?? frenteCorte(o) ?? frenteFeria(o) ?? frenteAtraco(o) ?? (o.hat === "cap" ? 13 : o.hat === "guard" ? (o.wig ? 21 : 17) : o.wig ? 21 : o.hood === "puesta" ? 21 : o.hat === "hair" ? 20 : o.hat === "han_helmet" ? 15 : o.hat === "guan" ? 20 : o.hat === "mian" ? 22 : o.headband ? 20 : o.hat === "eboshi" ? 24 : 99);
/** [generador] dónde va la gota de sudor quieta (en u desde el centro de la cara; x hacia donde mira): siempre sobre la piel.
 *  El gorro de lana llega casi a los ojos; la capucha estrecha la cara; de perfil el pelo tapa la sien y la gota baja por la mejilla */
const sitioGota = (o: Outfit, perfil: boolean): P2 => {
  const t = o.hat === "beanie" ? 10.5 : o.hat === "police" ? 20 : frente(o);
  if (perfil) return t < 32 ? [2, 13] : [-30, -21];
  return [t < 12 ? 41 : t < 16 ? 33 : o.hood === "puesta" ? 34 : t < 99 ? 36 : 40, -Math.min(21, t - 11)];
};
/** [generador] cejas: a su altura de siempre, pero sin pisar el casco ni el flequillo; si no caben (susto con casco), no salen */
const cejas = (p: Pen, shock: boolean, x: number, ey: number, u: number, brim: boolean, tope: number, a: P2, b: P2, taperDe: (q: P2[]) => void) => {
  if (shock) {
    const c = Math.min((brim ? 17 : 20) + 6, tope - 5);
    if (c >= 13.5) p.arc(x, ey - c * u, 9 * u, 3 * u, 200, 340, 4 * u);
    return;
  }
  const by = ey - Math.min(brim ? 17 : 20, tope - 4) * u, alto = ey - (tope - 1.5) * u;
  taperDe([[a[0], Math.max(alto, by + a[1] * u)], [b[0], Math.max(alto, by + b[1] * u)]]);
};

export const faceFront = (p: Pen, cx: number, cy: number, W: number, expr: Expr, facing: number, look: number, lid: number, brim: boolean,
  skin: string, moustache?: string, stout = false, talk = 0, tope = 99, sudando = false, gota: P2 = [40, -21]) => {
  const u = W / 100, F = FACE[expr], fx = cx + 7 * u * facing;
  p.marcaCara(cx + 7.5 * u * facing, cy + 1 * u, 28 * u, 27 * u);
  const ex = (F.eye[0] === "shock" ? 12 : 13) * u, ey = cy;
  for (const side of [-1, 1]) {
    const x = fx + side * ex;
    const kind = eyeKind(F.eye[(facing ? side === facing : side > 0) ? 1 : 0], lid);
    eye(p, kind, x, ey, u, side, look, skin);
    const [dI, dO] = F.brow;
    cejas(p, kind === "shock" || kind === "shockHalf" || kind === "wow", x, ey, u, brim, tope, [x - side * 8.5 * u, dI], [x + side * 8.5 * u, dO], ([a, b]) => taper(p, a, b, 5 * u, 2.5 * u));
  }
  const mx = cx + 8 * u * facing, my = cy + 20 * u;
  if (talk > 0.1) talkMouth(p, mx, my, u, Math.min(1, talk)); else mouth(p, F.mouth, mx, my, u); // [generador] habla
  if (expr === "cry") for (const side of [-1, 1]) { // [generador] lágrimas
    const x = fx + side * 13 * u;
    p.poly([[x - 3 * u, cy + 6 * u], [x + 3 * u, cy + 6 * u], [x + 4 * u, cy + 22 * u], [x, cy + 27 * u], [x - 4 * u, cy + 22 * u]], "#9fd4ff", 2 * u);
  }
  if (expr === "laughcry") for (const side of [-1, 1]) { // [generador] lagrimones de la risa
    const x = fx + side * 21 * u, y = cy - 1 * u;
    for (const [dx, dy, k, a] of [[4, 5, 1, 38], [13, 1, 0.72, 62]] as const) {
      const X = x + side * dx * u, Y = y + dy * u, r = 5.4 * k * u, t = rad(side * -a), P = (px: number, py: number): P2 => [X + (px * Math.cos(t) - py * Math.sin(t)) * r, Y + (px * Math.sin(t) + py * Math.cos(t)) * r];
      p.poly(suave([P(0, -1.9), P(0.62, -0.6), P(0.95, 0.35), P(0.55, 1.0), P(0, 1.15), P(-0.55, 1.0), P(-0.95, 0.35), P(-0.62, -0.6)], true, 5), "#8fd0ff", 2.2 * u);
      p.stroke([P(-0.42, 0.35), P(-0.3, -0.25)], 1.6 * k * u, "#ffffff");
    }
  }
  if (moustache) for (const s of [-1, 1])
    taper(p, [mx + s * 1.5 * u, cy + 12.5 * u], [mx + s * (stout ? 19 : 15) * u, cy + (stout ? 10.5 : 15) * u], stout ? 5.5 * u : 4.5 * u, 1.6 * u, moustache);
  // con las gotas que resbalan (sudando) no hace falta la gota quieta
  if ((expr === "nervous" || expr === "scared") && !sudando) gotaSien(p, cx + gota[0] * u * (facing || 1), cy + gota[1] * u, u);
};

/** [generador] gota quieta, con la forma del sudor de verdad (el sitio lo da `sitioGota`) */
const gotaSien = (p: Pen, x: number, y: number, u: number) => {
  const r = 4.4 * u;
  p.poly([[x, y - r * 1.75], [x + r * 0.62, y - r * 0.35], [x + r * 0.92, y + r * 0.35], [x + r * 0.6, y + r * 0.95], [x, y + r * 1.15], [x - r * 0.6, y + r * 0.95], [x - r * 0.92, y + r * 0.35], [x - r * 0.62, y - r * 0.35]], "#a9dcff", 1.7 * u);
  p.dot(x - r * 0.3, y + r * 0.25, r * 0.27, "#ffffff");
};

/** profile face (facing screen-right): one eye, brow, nose tick, mouth near the front edge; no skin bump nose, no ear */
const faceSide = (p: Pen, hx: number, hy: number, W: number, expr: Expr, lid: number, brim: boolean, skin: string, moustache?: string, stout = false, talk = 0, tope = 99, sudando = false, gota: P2 = [-30, -21]) => {
  const u = W / 100, F = FACE[expr], ex = hx + 27 * u, ey = hy;
  p.marcaCara(hx + 29 * u, hy + 1 * u, 20 * u, 27 * u);
  const kind = eyeKind(F.eye[1], lid);
  eye(p, kind, ex, ey, u, 1, 0.6, skin);
  const [dI, dO] = F.brow;
  cejas(p, kind === "shock" || kind === "shockHalf" || kind === "wow", ex, ey, u, brim, tope, [ex + 8 * u, dI], [ex - 7 * u, dO - 1], ([a, b]) => taper(p, a, b, 5 * u, 2.5 * u));
  p.stroke([[hx + 44 * u, hy + 4 * u], [hx + 47.5 * u, hy + 9 * u], [hx + 43 * u, hy + 10 * u]], 3 * u);
  if (talk > 0.1) talkMouth(p, hx + 33 * u, hy + 21 * u, u, Math.min(1, talk), 0.62); else mouth(p, F.mouth, hx + 33 * u, hy + 21 * u, u, 0.62); // [generador] habla
  if (moustache) taper(p, [hx + 41 * u, hy + 13.5 * u], [hx + 25 * u, hy + (stout ? 11.5 : 16) * u], stout ? 5.5 * u : 4.5 * u, 1.6 * u, moustache);
  if (expr === "nervous" && !sudando) gotaSien(p, hx + gota[0] * u, hy + gota[1] * u, u);
};

// ---------------- hats ----------------
const BONNET = "#e9cf8f", BONNET_BRIM = "#d6b46a";
/** parts of a hat that sit behind the head (bonnet) */
const hatBehind = (p: Pen, o: Outfit, H: Blob, cx: number, hc: number, light: number, thick: number, ow: number, side: boolean) => {
  if (o.hat !== "bonnet") return;
  const bb = blobPts(cx - (side ? 12 : 0) * (H.a / 50), hc - 0.07 * 2 * H.b, { ...H, a: H.a * 1.17, b: H.b * 1.13, asym: 0, egg: 0.04, seed: H.seed + 3 });
  p.shadedFill(bb, BONNET, mul(BONNET, SH_CLOTH), light, H.a * 1.17);
  p.inkRing(bb, ow * 0.85, thick);
};

const hatOn = (p: Pen, o: Outfit, hp: P2[], H: Blob, cx: number, hc: number, light: number, seed: number, facing: number, side: boolean) => {
  const W = 2 * H.a, HH = 2 * H.b, u = W / 100, crown = hc - H.b, ow = 0.85 * 5 * u;
  const a = H.rot + rad(4 * (rnd(seed, 20) - 0.5)); // tilt with the head, +-2 deg extra
  const R = (pts: P2[]) => rotPts(pts, a, cx, hc);
  const sag = (yb: number, wb: number): P2[] => {
    const base: P2[] = [];
    for (let i = 0; i <= 12; i++) { const t = i / 12; base.push([cx + wb * (2 * t - 1), yb + 3 * u * (1 - (2 * t - 1) ** 2)]); }
    return base;
  };
  if (o.hat === "shako" || o.hat === "shako_tall") {
    const tall = o.hat === "shako_tall", yb = crown + 0.25 * HH, ht = (tall ? 0.66 : 0.56) * HH, wb = 46 * u, wt = 52 * u;
    const body = R([...sag(yb, wb).reverse(), [cx - wt, yb - ht], [cx + wt, yb - ht]]);
    p.shadedFill(body, "#3a3d47", "#24262d", light, wt, 0.4);
    if (tall) p.clip(body, () => p.band(R([[cx - wt - 5 * u, yb - ht + 0.07 * HH], [cx + wt + 5 * u, yb - ht + 0.07 * HH]]), "#e8c45a", 0.06 * HH, 1.5 * u));
    p.poly(body, null, ow);
    const deg = (a * 180) / Math.PI;
    if (side) {
      p.poly(R([[cx + 36 * u, yb - 1 * u], [cx + 60 * u, yb + 8 * u], [cx + 34 * u, yb + 6 * u]]), "#16171b", 2.5 * u);
      const [tx, ty] = R([[cx + 24 * u, yb - ht - 6 * u]])[0];
      p.ell(tx, ty, 7 * u, 7 * u, "#2b7a4b", 2.5 * u);
    } else {
      const [px, py] = R([[cx + 3 * u * facing, yb + 3 * u]])[0];
      p.ell(px, py, 34 * u, 0.045 * HH, "#16171b", 2.5 * u, 0, 180, deg); // peak
      const [bx, by] = R([[cx, yb - 0.45 * ht]])[0];
      p.ell(bx, by, 7 * u, 6 * u, tall ? "#e8c45a" : "#c9ccd2", 2 * u, 0, 360, deg); // badge plate
      p.arc(bx, by, 3.5 * u, 2.8 * u, 200, 500, 1.6 * u);
      const [tx, ty] = R([[cx, yb - ht - 6 * u]])[0];
      p.ell(tx, ty, 7 * u, 7 * u, "#2b7a4b", 2.5 * u); // green tuft
    }
  } else if (o.hat === "hair" && o.hairStyle === "cresta") { // [generador] lados rapados: solo la sombra del pelo
    p.clip(hp, () => conAlfa(p, 0.2, () => p.poly(suave([[cx - 1.2 * H.a, hc - 0.2 * H.b], [cx - 0.72 * H.a, hc - 0.5 * H.b], [cx, hc - 0.62 * H.b], [cx + 0.72 * H.a, hc - 0.5 * H.b], [cx + 1.2 * H.a, hc - 0.2 * H.b], [cx + 1.2 * H.a, hc - 1.3 * H.b], [cx - 1.2 * H.a, hc - 1.3 * H.b]], true, 5), "#3a2a4a", 0)));
  } else if (o.hat === "cap" || o.hat === "hair") {
    const cut = crown + (o.hat === "cap" ? 0.255 : 0.21) * HH; // [generador] el flequillo deja ver la frente y las cejas enteras (la skill, 0.42; con 0.27 aún las pisaba)
    const keep = (x: number, y: number) => y < cut || (side && o.hat === "hair" && x < cx - 6 * u && y < hc + 0.42 * H.b);
    // start the arc at the first kept point after a dropped one, so the kept run is contiguous and the cut closes it
    const n = hp.length, startIdx = Math.max(0, hp.findIndex(([x, y], i) => keep(x, y) && !keep(hp[(i + n - 1) % n][0], hp[(i + n - 1) % n][1])));
    const arc = [...hp.slice(startIdx), ...hp.slice(0, startIdx)].filter(([x, y]) => keep(x, y))
      .map(([x, y]) => [cx + (x - cx) * 1.03, hc + (y - hc) * 1.03] as P2);
    if (arc.length < 3) return;
    if (o.hat === "hair") { // scalloped lower edge
      const [x0, y0] = arc[arc.length - 1], [x1, y1] = arc[0];
      for (let i = 1; i < 6; i++) arc.push([x0 + ((x1 - x0) * i) / 6, y0 + ((y1 - y0) * i) / 6 + (i % 2 ? 4 * u : 0)]);
    }
    const col = o.hat === "cap" ? o.cap! : o.hair!;
    p.shadedFill(arc, col, mul(col, SH_FELT), light, H.a, 0.35);
    p.poly(arc, null, ow);
    if (o.hat === "hair") {
      p.clip(arc, () => mechones(p, cx, hc, H.a, H.b, u, col, light));
    }
    if (o.hat === "cap") {
      const deg = (a * 180) / Math.PI;
      // [generador] la visera era una lenteja negra: ahora es una media luna con su color y su pespunte, y la gorra lleva costuras y botón
      if (side) {
        p.poly(R(suave([[cx + 30 * u, cut - 4 * u], [cx + 56 * u, cut - 3 * u], [cx + 76 * u, cut + 4 * u], [cx + 79 * u, cut + 9 * u], [cx + 60 * u, cut + 8 * u], [cx + 32 * u, cut + 5 * u]])), shade(col, 0.84), ow);
        p.stroke(R([[cx + 40 * u, cut + 0.6 * u], [cx + 58 * u, cut + 1.4 * u], [cx + 70 * u, cut + 4.4 * u]]), 1.3 * u, shade(col, 1.12));
      } else {
        const s = facing || (rnd(seed, 21) < 0.5 ? -1 : 1), vx = cx + s * 3 * u, wv = 0.42 * W;
        const borde = (k: number, w = 1) => Array.from({ length: 15 }, (_, i) => { const q = -1 + i / 7; return [vx + q * wv * w, cut - 1.5 * u + k * HH * Math.pow(1 - q * q, 0.62)] as P2; });
        p.clip(arc, () => { for (const q of [-1, 1]) p.stroke(R([[vx, crown - 2 * u], [vx + q * 0.17 * W, crown + 0.1 * HH], [vx + q * 0.23 * W, cut]]), 1.2 * u, shade(col, 0.74)); });
        const vis = R([...borde(0), ...borde(0.115).reverse()]); // el borde de arriba es la propia cinta: una sola línea
        p.poly(vis, shade(col, 0.86), ow);
        p.stroke(R(borde(0.05, 0.78)), 1.4 * u, shade(col, 1.12));
        const [bx, by] = R([[vx, crown - 1.6 * u]])[0];
        p.ell(bx, by, 4.2 * u, 2.6 * u, shade(col, 0.86), ow * 0.7, 0, 360, deg);
      }
    }
  } else if (o.hat === "tophat") {
    const yb = crown + 0.22 * HH, ht = 0.8 * HH, wb = 0.31 * W, wt = 0.33 * W, col = "#2e2a36";
    const body = R([...sag(yb, wb).reverse(), [cx - wt, yb - ht], [cx + wt, yb - ht]]);
    p.shadedFill(body, col, mul(col, SH_FELT), light, wt, 0.4);
    p.clip(body, () => p.band(R([[cx - wt - 4 * u, yb - 0.13 * HH], [cx + wt + 4 * u, yb - 0.13 * HH]]), shade(o.jacket, 0.9), 0.14 * HH, 0.8 * u));
    p.poly(body, null, ow);
    const [bx, by] = R([[cx, yb + 1 * u]])[0];
    p.ell(bx, by, 0.45 * W, 0.05 * HH, "#1d1b22", ow, 0, 360, (a * 180) / Math.PI);
  } else if (o.hat === "greek" || o.hat === "greek_gold" || o.hat === "persian") {
    // bronze (or gold) helmet with a horsehair crest / Persian soft felt tiara with cheek flaps
    const greek = o.hat !== "persian", gold = o.hat === "greek_gold";
    const col = greek ? (gold ? "#e9b949" : "#c98f3e") : o.cap ?? "#d9c27a";
    const cut = crown + (greek ? 0.36 : 0.3) * HH, deg = (a * 180) / Math.PI;
    const n = hp.length, keep = (y: number) => y < cut;
    const startIdx = Math.max(0, hp.findIndex(([, y], i) => keep(y) && !keep(hp[(i + n - 1) % n][1])));
    const arc = [...hp.slice(startIdx), ...hp.slice(0, startIdx)].filter(([, y]) => keep(y))
      .map(([x, y]) => [cx + (x - cx) * 1.07, hc + (y - hc) * 1.07] as P2);
    if (arc.length < 3) return;
    if (greek) {
      const crest = gold ? "#d8323a" : "#b8322f";
      const [tx, ty] = R([[cx, crown - 0.15 * HH]])[0];
      p.ell(tx, ty, (gold ? 15 : 11) * u, (gold ? 0.3 : 0.24) * HH, crest, ow * 0.8, 0, 360, deg);
      if (gold) for (const s of [-1, 1]) {
        const [gx, gy] = R([[cx + s * 0.36 * W, crown + 0.1 * HH]])[0];
        p.ell(gx, gy, 6 * u, 5 * u, "#e8c45a", ow * 0.6);
      }
    } else {
      const [tx, ty] = R([[cx + 5 * u * (facing || 1), crown - 0.02 * HH]])[0];
      p.ell(tx, ty, 0.3 * W, 0.15 * HH, col, ow * 0.8, 0, 360, deg + 8 * (facing || 1));
    }
    for (const s of [-1, 1]) {
      const flap = greek
        ? R([[cx + s * 0.4 * W, cut - 6 * u], [cx + s * 0.53 * W, cut - 2 * u], [cx + s * 0.5 * W, cut + 0.24 * HH], [cx + s * 0.38 * W, cut + 0.2 * HH]])
        : R([[cx + s * 0.4 * W, cut - 6 * u], [cx + s * 0.55 * W, cut], [cx + s * 0.52 * W, hc + 0.8 * H.b], [cx + s * 0.39 * W, hc + 0.74 * H.b]]);
      p.poly(flap, mul(col, greek ? [0.86, 0.84, 0.82] : [0.92, 0.9, 0.9]), ow * 0.8);
    }
    p.shadedFill(arc, col, mul(col, SH_FELT), light, H.a, 0.35);
    p.poly(arc, null, ow);
    if (greek) p.clip(arc, () => p.band(R([[cx - 0.6 * W, cut - 0.05 * HH], [cx + 0.6 * W, cut - 0.05 * HH]]), shade(col, 0.8), 0.06 * HH, 1.2 * u));
  } else if (o.hat === "crown") {
    // Persian king's crenellated gold crown (kidaris)
    const yb = crown + 0.2 * HH, ht = 0.5 * HH, wb = 0.36 * W, wt = 0.38 * W, col = "#e8c45a", top: P2[] = [];
    for (let i = 0; i <= 6; i++) {
      const x0 = cx - wt + (i * 2 * wt) / 7, x1 = cx - wt + ((i + 1) * 2 * wt) / 7, y = yb - ht - (i % 2 ? 0 : 0.1 * HH);
      top.push([x0, y], [x1, y]);
    }
    const body = R([...sag(yb, wb).reverse(), ...top]);
    p.shadedFill(body, col, mul(col, SH_FELT), light, wt, 0.4);
    p.clip(body, () => p.band(R([[cx - wt - 4 * u, yb - 0.16 * HH], [cx + wt + 4 * u, yb - 0.16 * HH]]), "#2f5fae", 0.08 * HH, 1 * u));
    p.poly(body, null, ow);
    for (const k of [-2, -1, 0, 1, 2]) { const [gx, gy] = R([[cx + k * 0.13 * W, yb - 0.16 * HH]])[0]; p.dot(gx, gy, 3.2 * u, k % 2 ? "#d8323a" : "#f7f3ea"); }
  } else if (o.hat === "bonnet") {
    const [bx, by] = R([[cx + (side ? 6 * u : 0), crown + 0.16 * HH]])[0];
    p.arc(bx, by, 0.5 * W, 0.2 * HH, 200, 340, 7 * u, BONNET_BRIM);
    p.arc(bx, by, 0.5 * W + 3.5 * u, 0.2 * HH + 3.5 * u, 200, 340, 1.2 * u);
    const cy = hc + H.b * 0.98;
    p.stroke([[cx - 14 * u, cy - 4 * u], [cx, cy + 2 * u], [cx + 14 * u, cy - 4 * u]], 2 * u, BONNET_BRIM);
  }
};

// ---------------- [generador] extensiones del generador: pelo, animales, gafas, sombreros ----------------
// Mismo lenguaje de dibujo de la skill (relleno con media luna de sombra + contorno ciruela grueso-fino), para
// que los personajes que inventa la historia (una pirata, un gato astronauta, un abuelo con gafas) no desentonen.

/** pelo largo o coleta: va DETRÁS de la cabeza */
const hairBack = (p: Pen, o: Outfit, H: Blob, cx: number, hc: number, light: number, thick: number, ow: number, side: boolean) => {
  if (!o.hair || (o.hairStyle !== "long" && o.hairStyle !== "ponytail")) return;
  if (o.hat && o.hat !== "hair" && o.hat !== "bonnet" && o.hat !== "cap" && o.hat !== "beanie" && o.hat !== "cowboy" && o.hat !== "beret") return;
  const col = o.hair, u = (2 * H.a) / 100;
  if (o.hairStyle === "long") {
    // de frente, dos mechones que caen a los lados y dejan ver el cuello y el vestido; de perfil, por la espalda. Antes era un
    // bloque entero que asomaba por debajo de la barbilla y parecía una barba (22-12-2026)
    const lado: P2[] = [[0.62, -0.98], [1.06, -0.52], [1.19, 0.2], [1.23, 0.9], [1.17, 1.46], [0.95, 1.8], [0.72, 1.62], [0.6, 1.2], [0.5, 0.74]];
    const N: P2[] = side
      ? [[0.12, -1.09], [0.6, -0.9], [0.3, 0.1], [0.0, 0.9], [-0.16, 1.45], [-0.56, 1.84], [-1.04, 1.64], [-1.26, 1.0], [-1.2, 0.1], [-1.02, -0.6], [-0.5, -1.0]]
      : [[0, -1.1], ...lado, [0, 0.5], ...lado.map(([x, y]): P2 => [-x, y]).reverse()];
    const bp = suave(N.map(([x, y]): P2 => [cx + x * H.a, hc + y * H.b]), true, 6);
    p.shadedFill(bp, col, mul(col, SH_FELT), light, H.a * 1.2);
    p.clip(bp, () => {
      for (const [x0, x1, w] of side ? [[-0.95, -0.98, 2.6], [-0.6, -0.62, 2]] : [[-1.04, -0.96, 2.6], [-0.84, -0.82, 1.8], [1.04, 0.96, 2.6], [0.84, 0.82, 1.8]])
        conAlfa(p, 0.55, () => pincel(p, curve([cx + x0 * H.a, hc + 0.1 * H.b], [cx + (x0 + x1) * 0.52 * H.a, hc + 0.9 * H.b], [cx + x1 * H.a, hc + 1.6 * H.b]), w * u, 0.6 * u, mix(col, "#b98a6a", 0.4)));
    });
    p.inkRing(bp, ow * 0.85, thick);
  } else {
    const tx = side ? cx - 0.95 * H.a : cx + 0.9 * H.a, ty = hc - 0.2 * H.b;
    const tail: P2[] = [[tx - 14 * u, ty - 10 * u], [tx + 16 * u, ty - 6 * u], [tx + 22 * u, ty + 0.9 * H.b], [tx + 4 * u, ty + 1.25 * H.b], [tx - 10 * u, ty + 0.7 * H.b]];
    p.shadedFill(tail, col, mul(col, SH_FELT), light, 30 * u);
    p.inkRing(tail, ow * 0.8, thick);
  }
};

/** detalles de pelo ENCIMA del casquete de pelo de la skill (rizos, pinchos, cresta, moño) */
const hairTop = (p: Pen, o: Outfit, H: Blob, cx: number, hc: number, light: number, ow: number, side = false) => {
  if (!o.hair || o.hat !== "hair") return;
  const col = o.hair, u = (2 * H.a) / 100, crown = hc - H.b, sh = mul(col, SH_FELT);
  if (o.hairStyle === "curly") for (let k = -3; k <= 3; k++) {
    const a = rad(-90 + k * 24), r = 0.22 * H.a;
    p.ell(cx + Math.cos(a) * H.a * 0.98, hc + Math.sin(a) * H.b * 0.98, r, r, col, ow * 0.7);
  } else if (o.hairStyle === "spiky") for (let k = -2; k <= 2; k++) {
    const x = cx + k * 0.3 * H.a, y = crown + Math.abs(k) * 0.12 * H.b + 10 * u;
    p.poly([[x - 12 * u, y + 8 * u], [x + k * 4 * u, y - 18 * u], [x + 12 * u, y + 8 * u]], col, ow * 0.6);
  } else if (o.hairStyle === "mohawk") {
    p.poly([[cx - 14 * u, crown + 14 * u], [cx - 10 * u, crown - 34 * u], [cx + 2 * u, crown - 44 * u], [cx + 12 * u, crown - 30 * u], [cx + 14 * u, crown + 14 * u]], col, ow * 0.7);
  } else if (o.hairStyle === "cresta") { // [generador] cresta punk: abanico de pinchos con reflejos; de perfil recorre toda la cabeza
    const P: [number, number, number, number][] = side
      ? [[-1.02, 0.1, -0.5, 0.36], [-0.78, 0.62, -0.42, 0.52], [-0.44, 0.9, -0.24, 0.62], [-0.06, 1.0, -0.02, 0.66], [0.32, 0.96, 0.2, 0.6], [0.64, 0.76, 0.42, 0.46]]
      : [[-0.2, 0.97, -0.44, 0.5], [0.22, 0.97, 0.5, 0.46], [-0.11, 1.0, -0.2, 0.66], [0.14, 1.0, 0.27, 0.62], [0.01, 1.0, 0.03, 0.78]];
    for (const [bx, by, dx, l] of P) {
      const x = cx + bx * H.a, y = hc - by * H.b + 8 * u, w = (side ? 17 : 13) * u, tx = x + dx * 0.62 * H.a, ty = y - l * 1.25 * H.b;
      const pts = suave([[x - w, y + 6 * u], [x - 0.72 * w + 0.36 * (tx - x), y - 0.5 * (y - ty)], [tx, ty], [x + 0.72 * w + 0.36 * (tx - x), y - 0.44 * (y - ty)], [x + w, y + 6 * u]], true, 5);
      p.shadedFill(pts, col, sh, light, 0.6 * H.b);
      p.clip(pts, () => { for (const k of [-0.4, 0.1, 0.5]) conAlfa(p, 0.75, () => pincel(p, curve([x + k * w, y + 4 * u], [x + 0.7 * k * w + 0.36 * (tx - x), y - 0.5 * (y - ty)], [tx, ty + 8 * u]), 2.4 * u, 0.7 * u, k < 0 ? mix(col, "#ffffff", 0.5) : shade(col, 0.62))); });
      p.poly(pts, null, ow * 0.72);
    }
  } else if (o.hairStyle === "bun") {
    // moño de hombre de la China antigua: pasador de madera, brillo y cinta en la base
    if (o.cross) {
      p.band([[cx - 33 * u, crown - 9 * u], [cx + 33 * u, crown - 19 * u]], "#c98a4a", 3 * u, 1.4 * u, "round");
      p.ell(cx + 34 * u, crown - 19 * u, 4 * u, 4 * u, "#e8c45a", 1.4 * u);
    }
    p.shadedFill(ellPts(cx, crown - 14 * u, 22 * u, 20 * u), col, sh, light, 22 * u);
    const s = Math.cos(light) < 0 ? -1 : 1;
    for (const [k, w] of [[0.72, 1.6], [0.44, 2], [0.12, 1.3]]) conAlfa(p, 0.8, () => p.arc(cx, crown - 14 * u, 22 * u * k, 16 * u, s < 0 ? 185 : 275, s < 0 ? 262 : 352, w * u, mix(col, "#a99fc4", 0.42)));
    p.ell(cx, crown - 14 * u, 22 * u, 20 * u, null, ow * 0.75);
    if (o.cross) p.band([[cx - 13 * u, crown + 3.5 * u], [cx, crown + 1.5 * u], [cx + 13 * u, crown + 3.5 * u]], "#c8322c", 5.4 * u, 1.4 * u, "round");
  }
};

/** orejas de animal (o melena de león): DETRÁS de la cabeza */
const earsBehind = (p: Pen, o: Outfit, H: Blob, cx: number, hc: number, light: number, thick: number, ow: number, side: boolean) => {
  const an = o.animal;
  if (!an) return;
  const a = H.a, b = H.b, fur = an.fur, inner = an.inner, sh = mul(fur, SH_FELT);
  const sides = side ? [-0.2] : [-1, 1];
  const fill = (pts: P2[], col: string, r: number) => { p.shadedFill(pts, col, mul(col, SH_FELT), light, r); p.inkRing(pts, ow * 0.85, thick); };
  switch (an.kind) {
    case "cat": case "fox": for (const s of sides) {
      const bx = cx + s * 0.55 * a, by = hc - 0.72 * b, tx = cx + s * 0.86 * a, ty = hc - (an.kind === "fox" ? 1.45 : 1.32) * b;
      fill([[bx - 0.3 * a, by + 0.1 * b], [tx, ty], [bx + 0.32 * a, by - 0.05 * b]], fur, 0.3 * a);
      p.poly([[bx - 0.14 * a, by], [tx * 0.85 + bx * 0.15, ty * 0.85 + by * 0.15], [bx + 0.16 * a, by - 0.06 * b]], inner, 0);
    } break;
    case "rabbit": for (const s of sides) {
      const ep = ellPts(cx + s * 0.38 * a, hc - 1.45 * b, 0.2 * a, 0.62 * b, 0, 360, s * 8);
      fill(ep, fur, 0.2 * a);
      p.ell(cx + s * 0.38 * a, hc - 1.4 * b, 0.09 * a, 0.42 * b, inner, 0, 0, 360, s * 8);
    } break;
    case "bear": case "mouse": case "monkey": case "lion": {
      if (an.kind === "lion") { // melena festoneada alrededor de toda la cabeza
        const mane: P2[] = [];
        for (let i = 0; i < 96; i++) { const t = (i / 96) * Math.PI * 2, r = 1.38 + 0.08 * Math.cos(t * 12); mane.push([cx + Math.cos(t) * a * r, hc + 0.05 * b + Math.sin(t) * b * r]); }
        fill(mane, inner, 1.4 * a);
      }
      const r = an.kind === "mouse" ? 0.46 * a : an.kind === "monkey" ? 0.3 * a : 0.3 * a;
      for (const s of sides) {
        const ex = cx + s * (an.kind === "monkey" ? 1.02 : 0.74) * a, ey = an.kind === "monkey" ? hc + 0.05 * b : hc - 0.78 * b;
        fill(ellPts(ex, ey, r, r), fur, r);
        p.ell(ex, ey, r * 0.55, r * 0.55, inner, 0);
      }
    } break;
    case "dog": case "pig": for (const s of sides) {
      const ep = an.kind === "dog"
        ? ellPts(cx + s * 0.98 * a, hc - 0.05 * b, 0.26 * a, 0.62 * b, 0, 360, s * -12)
        : ([[cx + s * 0.45 * a, hc - 0.8 * b], [cx + s * 0.85 * a, hc - 1.15 * b], [cx + s * 0.85 * a, hc - 0.6 * b]] as P2[]);
      fill(ep, an.kind === "dog" ? sh : fur, 0.26 * a);
    } break;
    case "dino": for (let k = -2; k <= 2; k++) {
      const x = cx + k * 0.3 * a, y = hc - b * (0.96 - 0.06 * Math.abs(k));
      fill([[x - 0.14 * a, y + 0.05 * b], [x, y - 0.34 * b], [x + 0.14 * a, y + 0.05 * b]], inner, 0.14 * a);
    } break;
    case "bird": {
      const x = cx + (side ? -0.1 : 0.05) * a, y = hc - b;
      for (const k of [-1, 0, 1]) fill([[x - 0.08 * a + k * 0.12 * a, y + 0.06 * b], [x + k * 0.22 * a, y - 0.34 * b], [x + 0.08 * a + k * 0.12 * a, y + 0.06 * b]], inner, 0.1 * a);
    } break;
  }
  void sh;
};

/** hocico, nariz y bigotes de animal: ENCIMA de la cara (antes de la boca de la skill no se puede: se dibuja después) */
const snoutOn = (p: Pen, o: Outfit, cx: number, cy: number, W: number, facing: number, side: boolean) => {
  const an = o.animal;
  if (!an) return;
  const u = W / 100, mx = side ? cx + 36 * u : cx + 8 * u * facing, ny = cy + 10 * u;
  const nose = (x: number, y: number, s = 1) => p.poly([[x - 6 * u * s, y - 3 * u * s], [x + 6 * u * s, y - 3 * u * s], [x, y + 4 * u * s]], INK, 1.5 * u);
  switch (an.kind) {
    case "pig":
      p.ell(mx, ny + 3 * u, 13 * u, 9 * u, an.inner, 2.6 * u);
      p.ell(mx - 4.5 * u, ny + 3 * u, 2 * u, 3 * u, INK, 0); p.ell(mx + 4.5 * u, ny + 3 * u, 2 * u, 3 * u, INK, 0);
      break;
    case "bird":
      p.poly(side ? [[mx - 4 * u, ny - 2 * u], [mx + 22 * u, ny + 6 * u], [mx - 4 * u, ny + 12 * u]] : [[mx - 9 * u, ny + 2 * u], [mx + 9 * u, ny + 2 * u], [mx, ny + 16 * u]], "#f2a33a", 2.2 * u);
      break;
    case "dino":
      for (const s of side ? [1] : [-1, 1]) p.dot(mx + s * 5 * u, ny, 1.8 * u);
      break;
    case "monkey": case "bear": case "dog": case "lion":
      if (!side) p.ell(mx, ny + 6 * u, 17 * u, 12 * u, an.inner, 0);
      nose(mx, ny, an.kind === "bear" || an.kind === "dog" ? 1.2 : 1);
      break;
    default: // gato, zorro, conejo, ratón: naricita y bigotes
      nose(mx, ny, 0.8);
      for (const s of side ? [1] : [-1, 1]) for (const k of [-1, 1])
        p.stroke([[mx + s * 10 * u, ny + 4 * u + k * 2 * u], [mx + s * 30 * u, ny + k * 6 * u]], 1.4 * u);
  }
};

/** gafas (o gafas de sol rellenas) sobre los ojos de la skill */
/** [generador] sudor de verdad: gotas que brotan en la frente y las sienes, resbalan por la cara y caen de la barbilla */
export const sweatOn = (p: Pen, cx: number, cy: number, W: number, hb: number, t: number, side: boolean) => {
  // x0,y0 → x1,y1 (en medias cabezas), segundos por gota, retraso y tamaño
  const D: [number, number, number, number, number, number, number][] = side
    ? [[0.02, -0.3, -0.05, 0.62, 0.95, 0, 1], [-0.3, -0.12, -0.24, 0.78, 1.15, 0.22, 0.85], [0.34, -0.36, 0.3, 0.12, 0.8, 0.4, 0.7]]
    : [[-0.72, -0.2, -0.56, 0.72, 1.0, 0, 1.05], [0.7, -0.24, 0.6, 0.66, 1.15, 0.16, 1], [0.12, -0.36, 0.08, -0.08, 0.85, 0.3, 0.72], [-0.44, -0.3, -0.46, -0.1, 0.95, 0.46, 0.72], [0.86, 0.02, 0.72, 0.6, 1.0, 0.62, 0.8]];
  const g = p.g;
  for (const [x0, y0, x1, y1, T, d, s] of D) {
    if (t <= d) continue;
    const k = ((t - d) / T) % 1;
    const nace = Math.min(1, k / 0.22), baja = clamp((k - 0.2) / 0.62, 0, 1), cae = clamp((k - 0.82) / 0.18, 0, 1);
    const q = baja * baja * (3 - 2 * baja);
    const r = 0.062 * W * s * (0.35 + 0.65 * nace) * (1 - 0.5 * cae);
    const x = cx + 0.5 * W * (x0 + (x1 - x0) * q), y = cy + hb * (y0 + (y1 - y0) * q + 0.55 * cae * cae);
    const cola = r * (1.35 + 1.5 * Math.sin(Math.PI * baja));
    // rastro húmedo por donde ha resbalado
    if (q > 0.05 && cae < 0.5) p.stroke([[cx + 0.5 * W * (x0 + (x1 - x0) * q * 0.35), cy + hb * (y0 + (y1 - y0) * q * 0.35)], [x, y - r]], r * 0.55, "rgba(150,205,240,0.45)");
    g.save();
    g.globalAlpha *= 1 - cae * cae;
    p.poly([[x, y - cola], [x + r * 0.62, y - r * 0.35], [x + r * 0.92, y + r * 0.35], [x + r * 0.6, y + r * 0.95], [x, y + r * 1.15], [x - r * 0.6, y + r * 0.95], [x - r * 0.92, y + r * 0.35], [x - r * 0.62, y - r * 0.35]], "#a9dcff", Math.max(1.6, 0.012 * W));
    p.dot(x - r * 0.3, y + r * 0.25, r * 0.27, "#ffffff");
    g.restore();
  }
};
const glassesOn = (p: Pen, o: Outfit, cx: number, cy: number, W: number, facing: number, side: boolean) => {
  if (!o.glasses && !o.sunglasses) return;
  const u = W / 100, col = o.sunglasses ? "#1d1b22" : null, frame = o.glasses ?? "#2a2530";
  if (side) { p.ell(cx + 27 * u, cy, 12 * u, 10 * u, col, 2.6 * u); p.stroke([[cx + 15 * u, cy - 2 * u], [cx - 10 * u, cy - 4 * u]], 2.4 * u, frame); return; }
  const fx = cx + 7 * u * facing;
  for (const s of [-1, 1]) p.ell(fx + s * 13 * u, cy, 11 * u, 9.5 * u, col, 2.6 * u);
  p.stroke([[fx - 2.5 * u, cy - 2 * u], [fx + 2.5 * u, cy - 2 * u]], 2.4 * u, frame);
};

/** sombreros que la skill no trae (casco, vaquero, mago, chef, fiesta, pirata, boina, birrete, policía, bombero, gorro) */
const GENERIC_HATS = new Set(["eboshi", "helmet", "cowboy", "wizard", "chef", "party", "pirate", "beret", "grad", "police", "fire", "beanie", "turban", "bicorne", "tricorne", "fedora", "guan", "mian", "han_helmet", "guard"]);
const hatGeneric = (p: Pen, o: Outfit, H: Blob, cx: number, hc: number, light: number, ow: number, side: boolean) => {
  if (!o.hat || !GENERIC_HATS.has(o.hat)) return;
  const W = 2 * H.a, HH = 2 * H.b, u = W / 100, crown = hc - H.b, col = o.hatColor ?? "#3a3d47", a = H.rot, deg = (a * 180) / Math.PI;
  const R = (pts: P2[]) => rotPts(pts, a, cx, hc);
  const fill = (pts: P2[], c: string, r: number) => { p.shadedFill(R(pts), c, mul(c, SH_FELT), light, r, 0.4); p.poly(R(pts), null, ow); };
  const dome = (yCut: number, k = 1.06): P2[] => { // casquete que sigue la cabeza por encima de yCut
    const pts: P2[] = [];
    for (let i = 0; i <= 32; i++) {
      const t = Math.PI + (i / 32) * Math.PI, x = cx + Math.cos(t) * H.a * k, y = hc + Math.sin(t) * H.b * k;
      if (y <= yCut) pts.push([x, y]);
    }
    return pts.length > 2 ? [[pts[0][0], yCut], ...pts, [pts[pts.length - 1][0], yCut]] : pts;
  };
  const brim = (y: number, w: number, h: number, c: string) => { const [bx, by] = R([[cx + (side ? 10 * u : 0), y]])[0]; p.ell(bx, by, w, h, c, ow, 0, 360, deg); };
  const sx = side ? 12 * u : 0;
  switch (o.hat) {
    case "eboshi": { // [generador] gorro alto lacado del árbitro de sumo, caído hacia atrás, con su cordón morado
      const yb = crown + 0.27 * HH, s = side ? -1 : 1;
      const f = suave([[cx - 0.4 * W, yb], [cx - 0.43 * W, crown - 0.06 * HH], [cx - 0.33 * W, crown - 0.34 * HH], [cx - 0.02 * W * s, crown - 0.47 * HH], [cx + 0.3 * W, crown - 0.36 * HH], [cx + 0.42 * W, crown - 0.06 * HH], [cx + 0.4 * W, yb]], true, 6);
      fill(f, "#231d30", 0.42 * W);
      p.clip(R(f), () => conAlfa(p, 0.55, () => { p.stroke(R(curve([cx - 0.24 * W, crown + 0.1 * HH], [cx - 0.27 * W, crown - 0.16 * HH], [cx - 0.14 * W, crown - 0.33 * HH])), 5 * u, "#8c84ac"); p.stroke(R(curve([cx - 0.36 * W, crown - 0.02 * HH], [cx, crown + 0.07 * HH], [cx + 0.36 * W, crown - 0.02 * HH])), 2.2 * u, "#6a6288"); }));
      const c = curve([cx - 0.43 * W, yb - 1 * u], [cx, yb + 7 * u], [cx + 0.43 * W, yb - 1 * u]);
      p.stroke(R(c), 9 * u); p.stroke(R(c), 5.6 * u, o.hatColor ?? "#7a4ad0");
    } break;
    case "helmet": case "fire": {
      const c = o.hat === "fire" ? "#c8322c" : col, yb = crown + 0.36 * HH;
      fill(dome(yb, 1.1), c, H.a);
      brim(yb, (o.hat === "fire" ? 0.62 : 0.56) * W, 0.06 * HH, mul(c, [0.85, 0.85, 0.85]));
      if (o.hat === "fire") { const [bx, by] = R([[cx, crown + 0.12 * HH]])[0]; p.ell(bx, by, 9 * u, 9 * u, "#e8c45a", 2 * u); }
    } break;
    case "police": case "beanie": {
      const yb = crown + (o.hat === "police" ? 0.3 : 0.4) * HH;
      fill(dome(yb, 1.06), col, H.a);
      if (o.hat === "police") { brim(yb + 2 * u, 0.34 * W, 0.045 * HH, "#16171b"); const [bx, by] = R([[cx, yb - 0.12 * HH]])[0]; p.ell(bx, by, 7 * u, 8 * u, "#e8c45a", 2 * u); }
      else { const [bx, by] = R([[cx, crown - 4 * u]])[0]; p.ell(bx, by, 11 * u, 11 * u, mul(col, [1.15, 1.15, 1.15]), ow * 0.8); }
    } break;
    case "guard": { // [generador] gorra de plato de guardia: copa ancha y levantada por delante, cinta con rótulo, visera de charol y placa
      const yb = crown + (o.wig ? 0.0 : 0.23) * HH, x = cx + sx * 0.7, ban = o.hatBand ?? "#1b1a22", hb = 0.145 * HH;
      const plato = suave([[x - 0.44 * W, yb - 0.6 * hb], [x - 0.61 * W, yb - 0.27 * HH], [x - 0.54 * W, yb - 0.4 * HH], [x - 0.22 * W, yb - 0.5 * HH], [x + 0.05 * W, yb - 0.545 * HH], [x + 0.32 * W, yb - 0.48 * HH],
        [x + 0.56 * W, yb - 0.37 * HH], [x + 0.6 * W, yb - 0.25 * HH], [x + 0.44 * W, yb - 0.6 * hb], [x, yb - 0.75 * hb]], true, 6);
      p.shadedFill(R(plato), col, mul(col, SH_FELT), light, 0.6 * W, 0.4);
      p.clip(R(plato), () => {
        // el canto del plato: una costura que separa la tapa de la copa, dos pliegues y el brillo de la tela
        p.stroke(R(curve([x - 0.62 * W, yb - 0.29 * HH], [x, yb - 0.385 * HH], [x + 0.62 * W, yb - 0.28 * HH], 16)), 2 * u, shade(col, 0.55));
        conAlfa(p, 0.6, () => p.stroke(R(curve([x - 0.62 * W, yb - 0.31 * HH], [x, yb - 0.405 * HH], [x + 0.62 * W, yb - 0.3 * HH], 16)), 1.4 * u, mix(col, "#ffffff", 0.45)));
        for (const k of [-0.36, -0.2, 0.2, 0.36]) conAlfa(p, 0.55, () => pincel(p, R(curve([x + k * 0.92 * W, yb - 0.5 * hb], [x + k * 1.12 * W, yb - 0.2 * HH], [x + k * 1.25 * W, yb - 0.29 * HH])), 2.4 * u, 0.8 * u, shade(col, 0.55)));
        const s = Math.cos(light) < 0 ? -1 : 1;
        conAlfa(p, 0.6, () => pincel(p, R(curve([x + s * 0.14 * W, yb - 0.47 * HH], [x + s * 0.34 * W, yb - 0.43 * HH], [x + s * 0.5 * W, yb - 0.35 * HH])), 2 * u, 4.4 * u, mix(col, "#ffffff", 0.6)));
      });
      p.poly(R(plato), null, ow);
      const cinta = R([...sagP(x, yb, 0.44 * W, 3 * u), ...sagP(x, yb - hb, 0.45 * W, 3 * u).reverse()]);
      p.poly(cinta, ban, ow * 0.8);
      if (o.hatText) rotulo(p, o.hatText, R([[x, yb - 0.44 * hb]])[0], 0.62 * W, 0.7 * hb, "#ffffff", a);
      // visera de charol, cordón dorado y botones
      const vis = side ? R([[x + 0.22 * W, yb - 2 * u], [x + 0.5 * W, yb + 1 * u], [x + 0.72 * W, yb + 11 * u], [x + 0.6 * W, yb + 13 * u], [x + 0.24 * W, yb + 7 * u]])
        : R(suave([[x - 0.4 * W, yb - 1 * u], [x - 0.33 * W, yb + 7 * u], [x - 0.15 * W, yb + 12.5 * u], [x + 3 * u, yb + 14 * u], [x + 0.17 * W, yb + 12.5 * u], [x + 0.34 * W, yb + 7 * u], [x + 0.4 * W, yb - 1 * u], [x, yb + 4 * u]], true, 6));
      p.poly(vis, "#17161d", ow * 0.7);
      conAlfa(p, 0.8, () => p.stroke(R(side ? [[x + 0.42 * W, yb + 3 * u], [x + 0.62 * W, yb + 9 * u]] : curve([x - 0.27 * W, yb + 6.4 * u], [x - 0.14 * W, yb + 9.8 * u], [x, yb + 10.4 * u])), 1.9 * u, "#8f8da6"));
      if (!side) { p.band(R(sagP(x, yb + 0.5 * u, 0.4 * W, 3 * u)), "#e8b93c", 2.8 * u, 1.1 * u, "round"); for (const s of [-1, 1]) { const [qx, qy] = R([[x + s * 0.4 * W, yb + 0.5 * u]])[0]; p.ell(qx, qy, 3.6 * u, 3.6 * u, "#f4cf5e", 1.3 * u); } }
      escudo(p, R([[x + (side ? 0.16 * W : 0), yb - (o.hatText ? 0.36 : 0.29) * HH]])[0], 10.5 * u, u, a, o.ghost ? "nota" : "estrella");
    } break;
    case "cowboy": {
      const yb = crown + 0.22 * HH;
      brim(yb, 0.78 * W, 0.08 * HH, mul(col, [0.85, 0.85, 0.85]));
      fill([[cx - 0.3 * W + sx, yb], [cx - 0.28 * W + sx, yb - 0.42 * HH], [cx + sx, yb - 0.34 * HH], [cx + 0.28 * W + sx, yb - 0.42 * HH], [cx + 0.3 * W + sx, yb]], col, 0.3 * W);
    } break;
    case "wizard": case "party": {
      const yb = crown + 0.2 * HH, c = o.hat === "party" ? (o.hatColor ?? "#e2453c") : (o.hatColor ?? "#4b3a8c");
      fill([[cx - 0.34 * W + sx, yb], [cx + 0.06 * W + sx, yb - (o.hat === "party" ? 0.75 : 1.1) * HH], [cx + 0.34 * W + sx, yb]], c, 0.34 * W);
      if (o.hat === "wizard") brim(yb, 0.62 * W, 0.06 * HH, mul(c, [0.85, 0.85, 0.85]));
      else { const [tx, ty] = R([[cx + 0.06 * W + sx, yb - 0.75 * HH]])[0]; p.ell(tx, ty, 9 * u, 9 * u, "#f7d65a", 2 * u); }
    } break;
    case "chef": {
      const yb = crown + 0.22 * HH;
      fill([[cx - 0.3 * W + sx, yb], [cx - 0.3 * W + sx, yb - 0.25 * HH], [cx + 0.3 * W + sx, yb - 0.25 * HH], [cx + 0.3 * W + sx, yb]], "#f7f5f0", 0.3 * W);
      for (const k of [-1, 0, 1]) { const [bx, by] = R([[cx + k * 0.2 * W + sx, yb - 0.34 * HH]])[0]; p.ell(bx, by, 0.17 * W, 0.15 * HH, "#f7f5f0", ow * 0.8); }
    } break;
    case "turban": { // turbante otomano: tela enrollada, joya roja al frente y penacho
      const c = o.hatColor ?? "#f1ece0", yb = crown + 0.34 * HH, k = mul(c, [0.82, 0.8, 0.78]);
      const [tx, ty] = R([[cx + sx * 0.6, crown + 0.02 * HH]])[0];
      p.shadedFill(ellPts(tx, ty, 0.6 * W, 0.4 * HH, 0, 360, deg), c, mul(c, SH_FELT), light, 0.6 * W);
      p.ell(tx, ty, 0.6 * W, 0.4 * HH, null, ow, 0, 360, deg);
      fill([[cx - 0.56 * W + sx * 0.6, yb - 0.1 * HH], [cx - 0.5 * W + sx * 0.6, yb], [cx + 0.5 * W + sx * 0.6, yb], [cx + 0.56 * W + sx * 0.6, yb - 0.1 * HH], [cx + sx * 0.6, yb - 0.16 * HH]], c, 0.5 * W);
      for (const f of [-0.18, 0.0, 0.18]) p.stroke(R([[cx - 0.44 * W + sx * 0.6, crown + (0.02 + f) * HH], [cx + 0.42 * W + sx * 0.6, crown + (-0.1 + f) * HH]]), 2.6 * u, k);
      const [jx, jy] = R([[cx + sx, crown + 0.06 * HH]])[0];
      p.ell(jx, jy, 9 * u, 11 * u, "#c0353a", 2.2 * u);
      p.ell(jx - 2 * u, jy - 3 * u, 3 * u, 3 * u, "#ffd7d0", 0);
      const pl = R([[cx + sx, crown - 0.02 * HH], [cx + 6 * u + sx, crown - 0.3 * HH], [cx + 16 * u + sx, crown - 0.5 * HH]]);
      p.stroke(pl, 9 * u, "#2a2530");
      p.stroke(pl, 5 * u, "#e8c45a");
    } break;
    case "bicorne": case "tricorne": { // bicornio de Napoleón (escarapela tricolor) / tricornio del siglo XVIII (galón dorado)
      const bi = o.hat === "bicorne", yb = crown + 0.24 * HH, c = o.hatColor ?? "#1f1c24";
      const pts: P2[] = bi
        ? [[cx - 0.66 * W + sx, yb + 0.02 * HH], [cx - 0.34 * W + sx, yb - 0.3 * HH], [cx + sx, yb - 0.44 * HH], [cx + 0.34 * W + sx, yb - 0.3 * HH], [cx + 0.66 * W + sx, yb + 0.02 * HH]]
        : [[cx - 0.5 * W + sx, yb], [cx - 0.36 * W + sx, yb - 0.34 * HH], [cx + sx, yb - 0.22 * HH], [cx + 0.36 * W + sx, yb - 0.34 * HH], [cx + 0.5 * W + sx, yb]];
      fill(pts, c, 0.5 * W);
      if (bi) {
        const [bx, by] = R([[cx + sx, yb - 0.2 * HH]])[0];
        p.ell(bx, by, 12 * u, 12 * u, "#2f4fa8", 1.8 * u);
        p.ell(bx, by, 8 * u, 8 * u, "#f4efe4", 0);
        p.ell(bx, by, 4 * u, 4 * u, "#c0353a", 0);
      } else p.stroke(R(pts.slice(1, 4)), 3 * u, "#e8c45a");
    } break;
    case "fedora": { // sombrero de fieltro de los años 30: ala media, copa con hendidura y cinta oscura
      const yb = crown + 0.26 * HH, band = mul(col, [0.42, 0.4, 0.4]);
      brim(yb, 0.72 * W, 0.08 * HH, mul(col, [0.86, 0.86, 0.86]));
      fill([[cx - 0.35 * W + sx, yb], [cx - 0.33 * W + sx, yb - 0.34 * HH], [cx - 0.14 * W + sx, yb - 0.42 * HH], [cx + sx, yb - 0.35 * HH], [cx + 0.14 * W + sx, yb - 0.42 * HH], [cx + 0.33 * W + sx, yb - 0.34 * HH], [cx + 0.35 * W + sx, yb]], col, 0.35 * W);
      fill([[cx - 0.35 * W + sx, yb], [cx - 0.345 * W + sx, yb - 0.1 * HH], [cx + 0.345 * W + sx, yb - 0.1 * HH], [cx + 0.35 * W + sx, yb]], band, 0.35 * W);
    } break;
    case "guan": { // gorro de funcionario de la China antigua: casquete negro, cresta alta y pasador dorado
      const yb = crown + 0.27 * HH;
      fill([[cx - 0.2 * W + sx * 0.3, crown + 0.06 * HH], [cx - 0.24 * W + sx * 0.3, crown - 0.36 * HH], [cx + 0.02 * W + sx * 0.3, crown - 0.44 * HH], [cx + 0.24 * W + sx * 0.3, crown - 0.36 * HH], [cx + 0.2 * W + sx * 0.3, crown + 0.06 * HH]], mix(col, "#ffffff", 0.1), 0.3 * W);
      for (const k of [-0.1, 0, 0.1]) p.stroke(R([[cx + k * W + sx * 0.3, crown - 0.36 * HH], [cx + k * 0.9 * W + sx * 0.3, crown + 0.02 * HH]]), 1.6 * u, mix(col, "#ffffff", 0.32));
      fill(dome(yb, 1.05), col, H.a);
      p.clip(R(dome(yb, 1.05)), () => p.band(R([[cx - 0.6 * W, yb - 0.035 * HH], [cx + 0.6 * W, yb - 0.035 * HH]]), "#e2b03c", 0.055 * HH, 1.4 * u));
      p.band(R([[cx - 0.34 * W + sx * 0.3, crown - 0.06 * HH], [cx + 0.34 * W + sx * 0.3, crown - 0.06 * HH]]), "#e8c45a", 3 * u, 1.3 * u, "round");
    } break;
    case "mian": { // corona del emperador: tabla plana y hilos de cuentas por delante
      const yb = crown + 0.24 * HH, yt = crown - 0.16 * HH, bx = cx + sx * 0.5;
      fill([[bx - 0.2 * W, crown + 0.08 * HH], [bx - 0.2 * W, yt], [bx + 0.2 * W, yt], [bx + 0.2 * W, crown + 0.08 * HH]], col, 0.24 * W);
      fill(dome(yb, 1.05), col, H.a);
      p.clip(R(dome(yb, 1.05)), () => p.band(R([[cx - 0.6 * W, yb - 0.04 * HH], [cx + 0.6 * W, yb - 0.04 * HH]]), "#c8322c", 0.07 * HH, 1.4 * u));
      const [jx, jy] = R([[bx, yb - 0.04 * HH]])[0];
      p.ell(jx, jy, 6 * u, 6 * u, "#4fc08a", 1.6 * u);
      fill([[bx - 0.62 * W, yt], [bx - 0.5 * W, yt - 0.13 * HH], [bx + 0.5 * W, yt - 0.13 * HH], [bx + 0.62 * W, yt]], mix(col, "#7a1f2a", 0.35), 0.5 * W);
      p.band(R([[bx - 0.62 * W, yt], [bx + 0.62 * W, yt]]), "#e8c45a", 3.6 * u, 1.4 * u, "round");
      for (let i = -4; i <= 4; i++) {
        const x = bx + i * 0.135 * W, n = Math.abs(i) > 2 ? 6 : 4;
        p.stroke(R([[x, yt], [x, yt + n * 0.052 * HH]]), 1.2 * u);
        for (let k = 1; k <= n; k++) { const [qx, qy] = R([[x, yt + k * 0.052 * HH]])[0]; p.dot(qx, qy, 3 * u, INK); p.dot(qx, qy, 2.1 * u, ["#f7f3ea", "#e8c45a", "#d8323a"][k % 3]); }
      }
    } break;
    case "han_helmet": { // casco de general: láminas en gajos, borde, protector de orejas y penacho rojo
      const yb = crown + 0.3 * HH;
      for (const sd of side ? [-0.35] : [-1, 1]) fill([[cx + sd * 0.4 * W, yb - 0.05 * HH], [cx + sd * 0.58 * W, yb - 0.02 * HH], [cx + sd * 0.6 * W, hc + 0.36 * HH], [cx + sd * 0.45 * W, hc + 0.42 * HH]], shade(col, 0.88), 0.2 * W);
      const d = dome(yb, 1.1);
      const [tx, ty] = R([[cx, crown - 0.04 * HH]])[0];
      p.poly(rotPts([[tx - 5 * u, ty], [tx - 22 * u, ty - 0.2 * HH], [tx - 15 * u, ty - 0.4 * HH], [tx + 4 * u, ty - 0.48 * HH], [tx + 24 * u, ty - 0.36 * HH], [tx + 20 * u, ty - 0.16 * HH], [tx + 5 * u, ty]], a, tx, ty), "#d8323a", ow * 0.85);
      for (const k of [-9, 1, 11]) p.stroke(rotPts([[tx + k * 0.2 * u, ty - 0.05 * HH], [tx + k * u, ty - 0.33 * HH]], a, tx, ty), 1.6 * u, "#8a1a24");
      fill(d, col, H.a);
      p.clip(R(d), () => { for (const k of [-0.34, -0.12, 0.12, 0.34]) p.stroke(R([[cx + k * 0.3 * W, crown - 0.04 * HH], [cx + k * 1.25 * W, yb]]), 1.8 * u, shade(col, 0.6));
        const s = Math.cos(light) < 0 ? -1 : 1;
        conAlfa(p, 0.7, () => pincel(p, R(curve([cx + s * 0.1 * W, crown + 0.03 * HH], [cx + s * 0.28 * W, crown + 0.09 * HH], [cx + s * 0.4 * W, yb - 0.05 * HH])), 2 * u, 5 * u, mix(col, "#ffffff", 0.68)));
        conAlfa(p, 0.45, () => pincel(p, R(curve([cx - s * 0.2 * W, crown + 0.06 * HH], [cx - s * 0.33 * W, crown + 0.13 * HH], [cx - s * 0.41 * W, yb - 0.05 * HH])), 1.2 * u, 2.4 * u, mix(col, "#ffffff", 0.5))); });
      p.band(R([[cx - 0.55 * W, yb], [cx + 0.55 * W, yb]]), "#e2b03c", 0.07 * HH, 1.7 * u, "round");
      for (const k of [-0.46, -0.34, -0.22, 0.22, 0.34, 0.46]) { const [rx, ry] = R([[cx + k * W, yb]])[0]; p.dot(rx, ry, 1.9 * u, "#8a5a1c"); p.dot(rx - 0.5 * u, ry - 0.5 * u, 0.9 * u, "#fff0b8"); }
      const [gx, gy] = R([[cx + sx, yb - 0.01 * HH]])[0];
      p.ell(gx, gy, 8 * u, 7 * u, "#c8322c", 1.7 * u);
      p.ell(tx, ty, 6 * u, 5 * u, "#e8c45a", 1.6 * u);
    } break;
    case "pirate": {
      const yb = crown + 0.24 * HH, c = o.hatColor ?? "#1f1c24";
      fill([[cx - 0.58 * W + sx, yb], [cx - 0.3 * W + sx, yb - 0.36 * HH], [cx + sx, yb - 0.24 * HH], [cx + 0.3 * W + sx, yb - 0.36 * HH], [cx + 0.58 * W + sx, yb]], c, 0.5 * W);
      const [bx, by] = R([[cx + sx, yb - 0.16 * HH]])[0];
      p.ell(bx, by, 8 * u, 7 * u, "#f4efe4", 1.5 * u);
    } break;
    case "beret": { const [bx, by] = R([[cx + 0.08 * W + sx, crown + 0.1 * HH]])[0]; p.shadedFill(ellPts(bx, by, 0.58 * W, 0.14 * HH, 0, 360, deg - 6), col, mul(col, SH_FELT), light, 0.5 * W); p.ell(bx, by, 0.58 * W, 0.14 * HH, null, ow, 0, 360, deg - 6); } break;
    case "grad": {
      const yb = crown + 0.26 * HH;
      fill(dome(yb, 1.04), "#1f1c24", H.a);
      const [bx, by] = R([[cx + sx, crown + 0.02 * HH]])[0];
      p.poly([[bx - 0.62 * W, by], [bx, by - 0.12 * HH], [bx + 0.62 * W, by], [bx, by + 0.12 * HH]], "#1f1c24", ow);
      p.stroke([[bx + 0.3 * W, by], [bx + 0.36 * W, by + 0.3 * HH]], 3 * u, "#e8c45a");
    } break;
  }
};

/** [generador] la Mona Lisa en miniatura (obra de dominio público, simplificada en caricatura) con su marco dorado */
export function monaLisa(p: Pen, cx: number, cy: number, w: number, h: number, u: number, ow: number, thick: number, light: number) {
  const fr = 0.11 * w, x0 = cx - w / 2, y0 = cy - h / 2, x1 = cx + w / 2, y1 = cy + h / 2;
  const outer: P2[] = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
  p.shadedFill(outer, "#d6ac4c", "#8a6420", light, w);
  p.inkRing(outer, ow * 0.8, thick);
  const ix0 = x0 + fr, iy0 = y0 + fr, ix1 = x1 - fr, iy1 = y1 - fr, iw = ix1 - ix0, ih = iy1 - iy0;
  const inner: P2[] = [[ix0, iy0], [ix1, iy0], [ix1, iy1], [ix0, iy1]];
  // la pintura detallada (monalisa.ts) dentro del marco, con el mismo giro que el torso
  const g = p.g, rr = p.rot;
  g.save();
  if (rr) { const [ang, cx0, cy0] = rr, dx = rr.length > 3 ? rr[3] : 0, dy = rr.length > 4 ? rr[4] : 0; g.translate(cx0 + dx, cy0 + dy); g.rotate(ang); g.translate(-cx0, -cy0); }
  g.drawImage(lienzoMonaLisa(), ix0, iy0, iw, ih);
  g.restore();
  p.poly(inner, null, 1.6 * u);
}


// [generador] la Mona Lisa en el estilo de los personajes del vídeo (caricatura, no realista: la versión pintada
// «daba miedo»): la misma cabeza, ojos y contorno que el reparto, sonrisa cerrada, melena oscura, vestido oscuro con el
// escote dorado y las manos cruzadas, delante de un paisaje plano de colores con contorno (montañas azules, camino,
// río y puente, como el original). Se pinta una vez y se usa en la pared, en el baúl y en las manos del ladrón.
let ML_CACHE: HTMLCanvasElement | null = null;
// [generador] la foto del cuadro original (Leonardo, dominio público) si el vídeo la cargó (cuadros.ts): se usa en vez
// de la caricatura, recortada para llenar el lienzo
let ML_FOTO: HTMLImageElement | null = null;
export function ponerFotoMonaLisa(img: HTMLImageElement) { ML_FOTO = img; ML_CACHE = null; }
export const hayFotoMonaLisa = () => !!ML_FOTO;
export function lienzoMonaLisa(): HTMLCanvasElement {
  if (ML_CACHE) return ML_CACHE;
  const W = 720, H = 1040;
  const c = document.createElement("canvas"); c.width = W; c.height = H;
  const g = c.getContext("2d")!;
  if (ML_FOTO) {
    const iw = ML_FOTO.naturalWidth, ih = ML_FOTO.naturalHeight, k = Math.max(W / iw, H / ih);
    g.imageSmoothingQuality = "high";
    g.drawImage(ML_FOTO, (W - iw * k) / 2, (H - ih * k) / 2, iw * k, ih * k);
    ML_CACHE = c;
    return c;
  }
  const p = new Pen(g);
  /** curva suave (Catmull-Rom) que pasa por los puntos: formas redondeadas como las del reparto */
  const cr = (pts: P2[], cerrada = true, n = 10): P2[] => {
    const out: P2[] = [], N = pts.length, m = cerrada ? N : N - 1;
    for (let i = 0; i < m; i++) {
      const P0 = pts[(i - 1 + N) % N], P1 = pts[i], P2_ = pts[(i + 1) % N], P3 = pts[(i + 2) % N];
      const q0 = !cerrada && i === 0 ? P1 : P0, q3 = !cerrada && i + 2 >= N ? P2_ : P3;
      for (let k = 0; k < n; k++) {
        const t = k / n, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map((j) => 0.5 * (2 * P1[j] + (-q0[j] + P2_[j]) * t + (2 * q0[j] - 5 * P1[j] + 4 * P2_[j] - q3[j]) * t2 + (-q0[j] + 3 * P1[j] - 3 * P2_[j] + q3[j]) * t3)) as P2);
      }
    }
    if (!cerrada) out.push(pts[N - 1]);
    return out;
  };
  // Composición del original (Louvre, dominio público): ella girada tres cuartos hacia la izquierda y mirando al que la
  // ve, sin cejas, sonrisa apenas marcada, raya al medio con velo fino, cuello largo, escote ancho fruncido con bordado,
  // mangas ocres con pliegues, chal oscuro sobre el hombro derecho del cuadro, manos cruzadas sobre el brazo del sillón.
  // Detrás, parapeto de la logia y un paisaje verde azulado con el horizonte más bajo a la izquierda que a la derecha:
  // el camino que serpentea a la izquierda y el puente de arcos a la derecha.
  const light = DEF_LIGHT, thick = thickAngle(light);
  // ---- cielo verdoso con neblina
  const sky = g.createLinearGradient(0, 0, 0, 600);
  sky.addColorStop(0, "#86a088"); sky.addColorStop(0.55, "#c3cea6"); sky.addColorStop(1, "#e4e0b6");
  g.fillStyle = sky; g.fillRect(0, 0, W, H);
  for (const [x, y, rx] of [[110, 78, 84], [610, 58, 104], [430, 140, 60]] as const) p.ell(x, y, rx, rx * 0.26, "rgba(244,240,212,0.65)", 0);
  // ---- derecha (horizonte alto): agujas de roca lejanas, lago, rocas cercanas, río y puente
  p.poly([[430, 340], [462, 262], [488, 286], [520, 180], [546, 224], [578, 158], [612, 236], [644, 192], [690, 252], [720, 214], [720, 340]], "#98b6ad", 3.5);
  p.poly(cr([[450, 330], [580, 318], [720, 320], [720, 338], [580, 342], [450, 338]]), "#d8e4d4", 0);
  p.poly([[430, 440], [462, 372], [516, 388], [556, 346], [606, 392], [660, 356], [720, 378], [720, 490], [430, 490]], "#6f907e", 4);
  p.poly([[430, 470], [560, 452], [720, 458], [720, 570], [430, 570]], "#a98c52", 4);
  p.line(cr([[720, 404], [650, 430], [700, 456], [610, 478]], false), "#a9cdd8", 15);
  p.poly([[548, 458], [720, 450], [720, 482], [548, 490]], "#9c6a3a", 4);
  for (let a = 0; a < 4; a++) p.ell(574 + a * 40, 490, 14, 15, "#4e3420", 3, 180, 360);
  // ---- izquierda (horizonte bajo): picos lejanos, lago y el camino rojizo que serpentea
  p.poly([[0, 380], [36, 314], [66, 342], [108, 276], [150, 330], [190, 300], [236, 352], [236, 430], [0, 430]], "#98b6ad", 3.5);
  p.poly(cr([[0, 424], [120, 418], [228, 426], [206, 438], [60, 442], [0, 440]]), "#d8e4d4", 0);
  p.poly([[0, 470], [90, 448], [180, 462], [240, 486], [240, 570], [0, 570]], "#8f8a52", 4);
  p.line(cr([[14, 556], [120, 528], [56, 500], [150, 480], [214, 466]], false), "#d58c4c", 13);
  // ---- parapeto de la logia, basas de columna y la sombra de abajo
  p.poly([[0, 556], [720, 546], [720, 606], [0, 614]], "#7a6444", 5);
  for (const x of [0, 684]) p.poly([[x - 12, 474], [x + 36, 474], [x + 36, 552], [x - 12, 552]], "#9a8460", 4);
  const suelo = g.createLinearGradient(0, 610, 0, H);
  suelo.addColorStop(0, "#4e4028"); suelo.addColorStop(1, "#231a10");
  g.fillStyle = suelo; g.fillRect(0, 610, W, H - 610);

  // ---- la figura, con las piezas del reparto (cabeza de frijol, contorno ciruela, ojos y bocas de la librería)
  const H0 = headBlob(7, 118, -1), A = H0.a, B = H0.b, Wf = 2 * A, u = Wf / 100, ow = 5 * u;
  const cx = 318, hc = 304;
  const skin = "#f1c690", pelo = "#38210f", hebra = "#5c391c", vest = "#3a3820", manga = "#b8893c", chal = "#5b3c1c";
  const shSkin = mul(skin, SH_SKIN);
  // cuerpo en pirámide: el hombro derecho del cuadro más cerca y más alto (está girada hacia la izquierda)
  const cuerpoS = cr([[cx - 266, H + 30], [cx - 238, 860], [cx - 218, 700], [cx - 184, 604], [cx - 122, 532], [cx - 40, 486], [cx + 70, 488],
    [cx + 196, 524], [cx + 282, 584], [cx + 322, 700], [cx + 346, 860], [cx + 362, H + 30]], false);
  p.shadedFill(cuerpoS, vest, mul(vest, SH_CLOTH), light, 330);
  // pecho con luz y el escote ancho y bajo, fruncido
  const escote = cr([[cx - 150, 566], [cx - 112, 618], [cx - 48, 654], [cx + 22, 664], [cx + 94, 642], [cx + 154, 592], [cx + 182, 542]], false, 10);
  p.clip(cuerpoS, () => {
    const pecho: P2[] = [...escote, [cx + 182, 470], [cx - 150, 470]];
    p.shadedFill(pecho, skin, shSkin, light, 200, 0.5, 1.1, 1.3);
    for (let i = 2; i < escote.length - 2; i += 3) { // pliegues del fruncido que bajan del escote
      const [x, y] = escote[i], k = (x - cx) / 180;
      p.stroke([[x, y + 8], [x + 8 * k, y + 24 + 8 * (1 - Math.abs(k))]], 2 * u, mul(vest, [0.6, 0.6, 0.64]));
    }
  });
  p.inkRing(cuerpoS, ow, thick);
  p.stroke(escote, 8 * u, INK);
  p.stroke(escote, 4.5 * u, "#d8b04c");
  for (let i = 1; i < escote.length - 1; i += 2) { // bordado de lazos entrelazados
    const [x, y] = escote[i], [x2, y2] = escote[i + 1], ang = Math.atan2(y2 - y, x2 - x) * 180 / Math.PI;
    p.ell(x, y, 3.6 * u, 1.8 * u, null, 1.3 * u, 0, 360, ang + 35);
  }
  // brazo del sillón abajo a la izquierda, con su balaustre torneado
  p.poly([[-10, 962], [cx - 40, 956], [cx - 40, 990], [-10, 996]], "#6e4a28", 4);
  p.ell(cx - 40, 973, 15, 20, "#86592e", 4);
  for (const x of [46, 126, 206]) p.poly(cr([[x - 9, 996], [x + 9, 996], [x + 15, 1016], [x + 8, 1036], [x + 9, 1060], [x - 9, 1060], [x - 8, 1036], [x - 15, 1016]]), "#5e3e22", 3);
  // manga izquierda del cuadro: el antebrazo descansa en el sillón
  const mL = cr([[cx - 202, 630], [cx - 160, 690], [cx - 132, 792], [cx - 82, 872], [cx + 4, 896], [cx + 10, 952], [cx - 140, 972], [cx - 244, 936], [cx - 264, 820], [cx - 242, 700]]);
  p.shadedFill(mL, manga, mul(manga, SH_CLOTH), light, 190);
  p.inkRing(mL, ow * 0.9, thick);
  // mano de abajo (sale de la manga izquierda, apunta a la derecha)
  const manoA = cr([[cx + 2, 902], [cx + 62, 896], [cx + 108, 912], [cx + 118, 934], [cx + 96, 954], [cx + 34, 960], [cx + 2, 950]]);
  p.shadedFill(manoA, skin, shSkin, light, 70);
  p.inkRing(manoA, ow * 0.8, thick);
  // manga derecha: el antebrazo cruza por encima
  const mR = cr([[cx + 228, 600], [cx + 298, 650], [cx + 338, 770], [cx + 352, 880], [cx + 302, 940], [cx + 172, 946], [cx + 74, 932], [cx + 64, 886], [cx + 172, 864], [cx + 248, 818], [cx + 232, 700]]);
  p.shadedFill(mR, manga, mul(manga, SH_CLOTH), light, 190);
  p.inkRing(mR, ow * 0.9, thick);
  // pliegues de las mangas (muchos, finos, como la seda del original)
  const pl = mul(manga, [0.66, 0.6, 0.52]);
  const plieg: [number, number, number, number, number, number][] = [ // brazo izquierdo y derecho: [x0, y0, x1, y1, x2, y2]
    [-236, 716, -200, 736, -176, 722], [-246, 780, -214, 806, -170, 800], [-250, 852, -206, 870, -150, 858], [-226, 900, -170, 920, -120, 904],
    [298, 676, 270, 700, 246, 690], [326, 760, 290, 780, 252, 770], [340, 836, 300, 852, 240, 842], [250, 884, 200, 906, 150, 892]];
  plieg.forEach(([x0, y0, x1, y1, x2, y2], i) => p.stroke(cr([[cx + x0, y0], [cx + x1, y1], [cx + x2, y2]], false), (i % 2 ? 2.2 : 2.8) * u, pl));
  // mano de arriba (sale de la manga derecha, los dedos caen sobre la muñeca de la otra)
  const manoB = cr([[cx + 70, 884], [cx + 72, 930], [cx + 14, 942], [cx - 46, 938], [cx - 74, 922], [cx - 62, 902], [cx - 8, 888]]);
  p.shadedFill(manoB, skin, shSkin, light, 80);
  p.inkRing(manoB, ow * 0.8, thick);
  for (let k = 0; k < 3; k++) p.stroke(cr([[cx - 14 - k * 16, 908 + k], [cx - 22 - k * 16, 922], [cx - 20 - k * 16, 936]], false), 2.2 * u, mul(skin, [0.72, 0.6, 0.55]));
  p.stroke(cr([[cx + 44, 900], [cx + 24, 908], [cx + 2, 906]], false), 2.2 * u, mul(skin, [0.72, 0.6, 0.55]));

  // pelo largo por detrás: a la izquierda una cortina estrecha pegada a la cara; a la derecha (la nuca) más pelo, que cae
  // sobre el hombro y el pecho; ondas finas y rizos sueltos al final
  const cortinaL = cr([[cx - 0.7 * A, hc - 0.86 * B], [cx - 0.78 * A, hc + 0.6 * B], [cx - 0.8 * A, hc + 1.5 * B], [cx - 1.08 * A, hc + 2.05 * B],
    [cx - 1.34 * A, hc + 1.7 * B], [cx - 1.24 * A, hc + 0.8 * B], [cx - 1.14 * A, hc - 0.2 * B]]);
  const cortinaR = cr([[cx + 0.3 * A, hc - 1.0 * B], [cx + 1.0 * A, hc - 0.74 * B], [cx + 1.34 * A, hc - 0.04 * B], [cx + 1.44 * A, hc + 0.96 * B],
    [cx + 1.58 * A, hc + 2.0 * B], [cx + 1.26 * A, hc + 2.42 * B], [cx + 0.86 * A, hc + 1.9 * B], [cx + 0.6 * A, hc + 0.9 * B]]);
  for (const cort of [cortinaL, cortinaR]) { p.shadedFill(cort, pelo, mul(pelo, [0.7, 0.66, 0.66]), light, 120); p.inkRing(cort, ow * 0.9, thick); }
  for (let k = 0; k < 4; k++) {
    const onda = (x0: number, y0: number, y1: number, amp: number) => { const s: P2[] = []; for (let i = 0; i <= 14; i++) { const t = i / 14; s.push([x0 + amp * Math.sin(t * 9 + k), y0 + (y1 - y0) * t]); } return s; };
    p.stroke(onda(cx - (0.92 + k * 0.08) * A, hc + 0.1 * B, hc + 1.75 * B, 5), 2.2 * u, hebra);
    p.stroke(onda(cx + (0.98 + k * 0.13) * A, hc + 0.2 * B, hc + 2.05 * B, 6), 2.2 * u, hebra);
  }

  // cuello largo (algo a la derecha de la cara, por el giro)
  const cuello: P2[] = [[cx - 14, hc + 0.7 * B], [cx + 66, hc + 0.7 * B], [cx + 74, 500], [cx - 24, 504]];
  p.shadedFill(cuello, skin, shSkin, light, 60, 0.6);
  p.stroke(cr([[cx - 14, hc + 0.8 * B], [cx - 18, hc + 1.3 * B], [cx - 30, 500]], false), ow * 0.8, INK);
  p.stroke(cr([[cx + 66, hc + 0.8 * B], [cx + 70, hc + 1.3 * B], [cx + 86, 498]], false), ow * 0.8, INK);
  // cabeza
  const hp = blobPts(cx, hc, H0);
  p.shadedFill(hp, skin, shSkin, light, A);
  p.inkRing(hp, ow, thick);
  // pelo encima: frente alta, raya al medio (un poco a la izquierda por el giro), cae junto a las mejillas
  const px = cx - 10;
  const capL = cr([[px, hc - 1.03 * B], [cx - 0.82 * A, hc - 0.78 * B], [cx - 1.07 * A, hc - 0.1 * B], [cx - 1.04 * A, hc + 0.42 * B],
    [cx - 0.9 * A, hc + 0.36 * B], [cx - 0.82 * A, hc - 0.28 * B], [cx - 0.46 * A, hc - 0.64 * B], [px - 4, hc - 0.72 * B]]);
  const capR = cr([[px, hc - 1.03 * B], [cx + 0.62 * A, hc - 0.96 * B], [cx + 1.06 * A, hc - 0.4 * B], [cx + 1.12 * A, hc + 0.36 * B],
    [cx + 0.92 * A, hc + 0.32 * B], [cx + 0.86 * A, hc - 0.32 * B], [cx + 0.46 * A, hc - 0.68 * B], [px + 4, hc - 0.72 * B]]);
  for (const cap of [capL, capR]) { p.shadedFill(cap, pelo, mul(pelo, [0.7, 0.66, 0.66]), light, 90); p.inkRing(cap, ow * 0.8, thick); }
  for (let k = 0; k < 3; k++) {
    p.stroke(cr([[px - 6, hc - 0.92 * B + k * 6], [cx - (0.6 + k * 0.08) * A, hc - (0.74 - k * 0.04) * B], [cx - (0.94 - k * 0.02) * A, hc - 0.1 * B + k * 6]], false), 2 * u, hebra);
    p.stroke(cr([[px + 6, hc - 0.92 * B + k * 6], [cx + (0.62 + k * 0.08) * A, hc - (0.78 - k * 0.04) * B], [cx + (1.0 - k * 0.02) * A, hc - 0.14 * B + k * 6]], false), 2 * u, hebra);
  }
  // el velo: una línea fina y transparente sobre la frente y un borde oscuro que cae por fuera del pelo
  p.stroke(cr([[cx - 0.84 * A, hc - 0.36 * B], [cx - 0.3 * A, hc - 0.6 * B], [cx + 0.4 * A, hc - 0.6 * B], [cx + 0.9 * A, hc - 0.34 * B]], false), 1.8 * u, "rgba(36,22,12,0.45)");
  // cara: sin cejas, párpados pesados, mira al que la ve (las pupilas hacia la derecha) y la sonrisa apenas marcada
  const ey = hc + 0.1 * B, fx = cx - 9 * u;
  for (const side of [-1, 1]) {
    const x = fx + side * (side < 0 ? 11.5 : 13.5) * u, lx = x + 2.4 * u;
    p.ell(lx, ey + 0.5 * u, 4 * u, 5.4 * u, INK, 0);
    p.ell(lx, ey - 6.2 * u, 6 * u, 5 * u, skin, 0);
    p.stroke(cr([[x - 6.5 * u, ey - 0.6 * u], [x + 1.5 * u, ey - 1.9 * u], [x + 8 * u, ey - 0.8 * u]], false, 6), 2.6 * u);
  }
  const mx = cx - 10 * u, my = ey + 21 * u;
  p.stroke(cr([[mx - 10 * u, my - 1.8 * u], [mx - 4 * u, my + 0.2 * u], [mx + 4 * u, my + 0.1 * u], [mx + 10 * u, my - 2.2 * u]], false, 8), 3.4 * u);
  // barniz cálido y viñeta suave (sin oscurecer la cara)
  g.save(); g.globalCompositeOperation = "multiply"; g.fillStyle = "rgba(238,216,152,0.32)"; g.fillRect(0, 0, W, H); g.restore();
  const v = g.createRadialGradient(W / 2, H * 0.42, W * 0.42, W / 2, H * 0.5, W * 0.95);
  v.addColorStop(0, "rgba(0,0,0,0)"); v.addColorStop(1, "rgba(40,24,6,0.38)");
  g.fillStyle = v; g.fillRect(0, 0, W, H);
  ML_CACHE = c;
  return c;
}

// ---------------- [generador] vestuario del vídeo de Mozart (22-12-2026) ----------------
/** curva suave (Catmull-Rom) que pasa por los puntos */
export const suave = (pts: P2[], cerrada = true, n = 8): P2[] => {
  const out: P2[] = [], N = pts.length, m = cerrada ? N : N - 1;
  for (let i = 0; i < m; i++) {
    const p1 = pts[i], p2 = pts[(i + 1) % N], p0 = cerrada || i > 0 ? pts[(i - 1 + N) % N] : p1, p3 = cerrada || i + 2 < N ? pts[(i + 2) % N] : p2;
    for (let k = 0; k < n; k++) {
      const t = k / n, t2 = t * t, t3 = t2 * t;
      out.push([0, 1].map((j) => 0.5 * (2 * p1[j] + (p2[j] - p0[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t2 + (3 * p1[j] - p0[j] - 3 * p2[j] + p3[j]) * t3)) as P2);
    }
  }
  if (!cerrada) out.push(pts[N - 1]);
  return out;
};
/** borde de una cinta alrededor de la cabeza: baja `h` en el centro */
const sagP = (x: number, y: number, w: number, h: number, n = 14): P2[] => {
  const o: P2[] = [];
  for (let i = 0; i <= n; i++) { const t = (2 * i) / n - 1; o.push([x + w * t, y + h * (1 - t * t)]); }
  return o;
};
/** letras gordas dibujadas con el giro del cuerpo; caben en `w` de ancho y miden `h` de alto */
const rotulo = (p: Pen, txt: string, q: P2, w: number, h: number, col: string, ang = 0, borde = 0) => {
  const g = p.g, [x, y] = p.P(q[0], q[1]);
  g.save();
  g.translate(x, y); g.rotate(ang + (p.rot ? p.rot[0] : 0));
  g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round";
  const f = (t: number) => `900 ${t}px "Nunito", "Arial Rounded MT Bold", "Arial Black", "DejaVu Sans", Arial, sans-serif`;
  g.font = f(h * 1.18);
  const m = g.measureText(txt).width;
  if (m > w) g.font = f((h * 1.18 * w) / m);
  if (borde) { g.lineWidth = borde * 2; g.strokeStyle = INK; g.strokeText(txt, 0, 0.04 * h); }
  g.fillStyle = col; g.fillText(txt, 0, 0.04 * h);
  g.restore();
};
/** placa dorada en forma de escudo, con una corchea o una estrella */
const escudo = (p: Pen, q: P2, r: number, u: number, ang = 0, dibujo: "nota" | "estrella" = "estrella") => {
  const [x, y] = q, R = (pts: P2[]) => rotPts(pts, ang, x, y);
  const e = suave([[x, y - 1.12 * r], [x + 0.36 * r, y - 0.86 * r], [x + 0.95 * r, y - 0.9 * r], [x + 0.92 * r, y + 0.12 * r], [x + 0.52 * r, y + 0.82 * r], [x, y + 1.24 * r], [x - 0.52 * r, y + 0.82 * r], [x - 0.92 * r, y + 0.12 * r], [x - 0.95 * r, y - 0.9 * r], [x - 0.36 * r, y - 0.86 * r]], true, 5);
  p.shadedFill(R(e), "#f7cd4e", "#b9801f", rad(-120), r);
  p.poly(R(e), null, 1.7 * u);
  const c = x, d = y + 0.06 * r;
  p.poly(R(e.map(([a, b]) => [c + (a - c) * 0.74, d + (b - d) * 0.74] as P2)), null, 0.8 * u);
  if (dibujo === "nota") {
    p.ell(...(R([[x - 0.18 * r, y + 0.36 * r]])[0]), 0.3 * r, 0.22 * r, INK, 0, 0, 360, -18);
    p.stroke(R([[x + 0.1 * r, y + 0.32 * r], [x + 0.1 * r, y - 0.52 * r], [x + 0.42 * r, y - 0.22 * r]]), 0.13 * r);
  } else {
    const st: P2[] = [];
    for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + (k * Math.PI) / 5, rr = (k % 2 ? 0.24 : 0.52) * r; st.push([x + rr * Math.cos(a), y + 0.06 * r + rr * Math.sin(a)]); }
    p.poly(R(st), "#fff6d2", 0.9 * u);
  }
};

const SH_WIG: C3 = [0.75, 0.73, 0.9];
/** rulo de peluca tumbado, con la espiral en la boca de fuera */
const rulo = (p: Pen, x: number, y: number, rx: number, ry: number, s: number, col: string, light: number, u: number, ow: number, ang = 0) => {
  const e = ellPts(x, y, rx, ry, 0, 360, ang);
  p.shadedFill(e, col, mul(col, SH_WIG), light, rx * 0.95);
  p.clip(e, () => {
    for (const k of [-0.45, 0.05, 0.5]) conAlfa(p, 0.8, () => p.stroke(rotPts([[x - s * 0.95 * rx, y + k * ry], [x + s * 0.2 * rx, y + k * 0.9 * ry]], rad(ang), x, y), 1.2 * u, mul(col, [0.66, 0.63, 0.82])));
    const [bx, by] = rotPts([[x + s * 0.56 * rx, y]], rad(ang), x, y)[0], sp: P2[] = [];
    p.ell(bx, by, 0.46 * rx, 0.86 * ry, mix(col, "#ffffff", 0.35), 0);
    for (let i = 0; i <= 26; i++) { const t = i / 26, a = t * 9.2 * s + 0.6; sp.push([bx + (1 - t) * 0.42 * rx * Math.cos(a), by + (1 - t) * 0.78 * ry * Math.sin(a)]); }
    p.stroke(sp, 1.7 * u, "#6f6890");
  });
  p.poly(e, null, ow * 0.78);
};
const lazo = (p: Pen, x: number, y: number, k: number, u: number, col: string, caidas = true) => {
  if (caidas) for (const s of [-1, 1]) p.poly(suave([[x, y], [x + s * 9 * k * u, y + 9 * k * u], [x + s * 13 * k * u, y + 23 * k * u], [x + s * 5 * k * u, y + 21 * k * u]], true, 5), shade(col, 0.82), 1.5 * u);
  for (const s of [-1, 1]) {
    p.poly(suave([[x, y - 1 * u], [x + s * 10 * k * u, y - 9 * k * u], [x + s * 18 * k * u, y - 5 * k * u], [x + s * 17 * k * u, y + 6 * k * u], [x + s * 9 * k * u, y + 6 * k * u]], true, 5), col, 1.6 * u);
    conAlfa(p, 0.7, () => p.stroke([[x + s * 5 * k * u, y - 1 * k * u], [x + s * 12 * k * u, y - 2.5 * k * u]], 1.4 * k * u, mix(col, "#ffffff", 0.45)));
  }
  p.ell(x, y, 4.6 * k * u, 5 * k * u, mix(col, "#ffffff", 0.12), 1.5 * u);
};
/** peluca empolvada: lo que va DETRÁS de la cabeza (volumen, coleta con lazo o el moño alto de la dama) */
const pelucaAtras = (p: Pen, o: Outfit, H: Blob, cx: number, hc: number, light: number, thick: number, ow: number, side: boolean, izqCola = false) => {
  if (!o.wig) return;
  const a = H.a, b = H.b, u = (2 * a) / 100, col = o.wigCol ?? "#f6f3fc", sh = mul(col, SH_WIG);
  if (o.wig === "dama") { // torre de pelo de un metro, con tirabuzones, flores y pluma
    const alto = suave([[cx - 1.04 * a, hc + 0.12 * b], [cx - 1.1 * a, hc - 0.7 * b], [cx - 1.0 * a, hc - 1.5 * b], [cx - 0.62 * a, hc - 2.08 * b], [cx, hc - 2.26 * b], [cx + 0.62 * a, hc - 2.08 * b], [cx + 1.0 * a, hc - 1.5 * b], [cx + 1.1 * a, hc - 0.7 * b], [cx + 1.04 * a, hc + 0.12 * b], [cx, hc + 0.4 * b]], true, 8);
    for (const [dx, dy, g] of [[0.62, -1.86, 38], [0.84, -1.6, 62]] as const) { // plumas
      const x0 = cx + dx * a, y0 = hc + dy * b, pl = rotPts(suave([[x0 - 7 * u, y0 + 6 * u], [x0 - 12 * u, y0 - 0.42 * b], [x0 - 2 * u, y0 - 0.82 * b], [x0 + 10 * u, y0 - 0.46 * b], [x0 + 7 * u, y0 + 6 * u]], true, 6), rad(g), x0, y0);
      p.shadedFill(pl, "#ff8fb2", "#c4557d", light, 24 * u);
      p.poly(pl, null, ow * 0.7);
      p.stroke(rotPts([[x0, y0], [x0 - 1 * u, y0 - 0.72 * b]], rad(g), x0, y0), 1.6 * u, "#fff0f5");
    }
    p.shadedFill(alto, col, sh, light, 1.35 * b);
    p.clip(alto, () => { for (const k of [-0.82, -0.56, -0.3, 0, 0.3, 0.56, 0.82]) conAlfa(p, 0.85, () => pincel(p, curve([cx + k * 0.9 * a, hc - 0.3 * b], [cx + k * 1.12 * a, hc - 1.35 * b], [cx + k * 0.3 * a, hc - 2.2 * b]), 2.6 * u, 1.3 * u, mul(col, [0.68, 0.65, 0.84]))); });
    p.inkRing(alto, ow * 0.95, thick);
    for (const [k, y] of [[-0.62, -1.46], [0.08, -1.66], [0.68, -1.36]] as const) { // rosas
      const x = cx + k * a, yy = hc + y * b;
      for (let i = 0; i < 5; i++) p.ell(x + 6.4 * u * Math.cos(i * 1.257), yy + 6.4 * u * Math.sin(i * 1.257), 5.6 * u, 5.6 * u, "#ff6f91", 1.3 * u);
      p.ell(x, yy, 5 * u, 5 * u, "#ffd0dc", 1.3 * u);
    }
    p.band(curve([cx - 1.06 * a, hc - 0.98 * b], [cx, hc - 1.26 * b], [cx + 1.06 * a, hc - 0.98 * b], 18), o.trim ?? "#e2b03c", 6 * u, 1.4 * u);
    for (const s of side ? [-1] : [-1, 1]) for (let k = 0; k < 3; k++) rulo(p, cx + s * (1.0 - 0.03 * k) * a, hc + (0.3 + 0.42 * k) * b, 0.2 * a, 0.23 * b, s, col, light, u, ow, s * 62);
    return;
  }
  const vol = suave([[cx - 1.06 * a, hc + 0.5 * b], [cx - 1.17 * a, hc - 0.1 * b], [cx - 0.95 * a, hc - 0.86 * b], [cx, hc - 1.18 * b], [cx + 0.95 * a, hc - 0.86 * b], [cx + 1.17 * a, hc - 0.1 * b], [cx + 1.06 * a, hc + 0.5 * b], [cx, hc + 0.7 * b]], true, 8);
  p.shadedFill(vol, sh, mul(sh, [0.86, 0.84, 0.92]), light, a);
  p.inkRing(vol, ow * 0.9, thick);
  const s = side || !izqCola ? (side ? -1 : 1) : -1, x0 = cx + s * 0.86 * a, y0 = hc + 0.74 * b;
  const cola = suave([[x0 - 8 * u, y0], [x0 + s * 13 * u, y0 - 2 * u], [x0 + s * 21 * u, y0 + 0.5 * b], [x0 + s * 11 * u, y0 + 1.02 * b], [x0 + s * 3 * u, y0 + 1.2 * b], [x0 - s * 1 * u, y0 + 0.8 * b], [x0 - 5 * u, y0 + 0.4 * b]], true, 6);
  p.shadedFill(cola, col, sh, light, 26 * u);
  p.clip(cola, () => { for (const k of [2, 8, 14]) conAlfa(p, 0.8, () => p.stroke(curve([x0 + s * k * u, y0], [x0 + s * (k + 5) * u, y0 + 0.5 * b], [x0 + s * (k * 0.5 + 2) * u, y0 + 1.1 * b]), 1.3 * u, mul(col, [0.66, 0.63, 0.82]))); });
  p.poly(cola, null, ow * 0.75);
  lazo(p, x0 + s * 5 * u, y0 + 5 * u, 0.86, u, "#3c3360");
};
/** peluca: lo que va DELANTE (tupé, línea del pelo y los rulos de los lados) */
const pelucaDelante = (p: Pen, o: Outfit, H: Blob, cx: number, hc: number, light: number, ow: number, side: boolean) => {
  if (!o.wig) return;
  const a = H.a, b = H.b, u = (2 * a) / 100, col = o.wigCol ?? "#f6f3fc", R = (q: P2[]) => rotPts(q, H.rot, cx, hc), sx = side ? 0.16 * a : 0;
  const arr: P2[] = [];
  for (let i = 0; i <= 40; i++) { const t = Math.PI * (1.02 + (0.96 * i) / 40), k = 1 + 0.028 * Math.abs(Math.sin(3.5 * (t - Math.PI))); arr.push([cx + 1.1 * a * k * Math.cos(t), hc - 0.02 * b + 1.17 * b * k * Math.sin(t)]); }
  const lin: P2[] = side ? [[cx + 0.96 * a, hc - 0.5 * b], [cx + 0.5 * a, hc - 0.6 * b], [cx + 0.02 * a, hc - 0.34 * b], [cx - 0.16 * a, hc + 0.12 * b], [cx - 0.6 * a, hc + 0.2 * b]]
    : [[cx + 0.96 * a, hc - 0.08 * b], [cx + 0.72 * a, hc - 0.42 * b], [cx + 0.34 * a, hc - 0.6 * b], [cx, hc - 0.55 * b], [cx - 0.34 * a, hc - 0.6 * b], [cx - 0.72 * a, hc - 0.42 * b], [cx - 0.96 * a, hc - 0.08 * b]];
  const f = R([...arr, ...suave(lin, false, 6)]);
  p.shadedFill(f, col, mul(col, SH_WIG), light, 1.05 * a, 0.4);
  p.clip(f, () => {
    for (const k of [-0.86, -0.62, -0.36, -0.12, 0.14, 0.38, 0.64, 0.86]) conAlfa(p, 0.85, () => pincel(p, R(curve([cx + sx + k * 0.86 * a, hc - (0.62 - 0.4 * k * k) * b], [cx + k * 0.98 * a, hc - (1.0 - 0.42 * k * k) * b], [cx + k * 0.62 * a, hc - 1.2 * b])), 1.5 * u, 2.8 * u, mul(col, [0.68, 0.65, 0.84])));
    const s = Math.cos(light) < 0 ? -1 : 1;
    pincel(p, R(curve([cx + s * 0.2 * a, hc - 1.02 * b], [cx + s * 0.56 * a, hc - 0.92 * b], [cx + s * 0.82 * a, hc - 0.6 * b])), 1.4 * u, 4.6 * u, "#ffffff");
  });
  p.poly(f, null, ow * 0.85);
  if (o.wig === "caballero") for (const s of side ? [-1] : [-1, 1]) for (const [k, dx] of [[0, 1.05], [1, 1.0]] as const) {
    const [x, y] = R([[side ? cx - (0.36 + 0.02 * k) * a : cx + s * dx * a, hc + (0.02 + 0.32 * k) * b]])[0];
    rulo(p, x, y, (side ? 0.3 : 0.285) * a, 0.185 * b, s, col, light, u, ow, (H.rot * 180) / Math.PI);
  }
};

/** sudadera: la capucha por detrás de la cabeza (caída o puesta) */
const capuchaAtras = (p: Pen, o: Outfit, H: Blob, cx: number, hc: number, light: number, thick: number, ow: number, side: boolean) => {
  if (!o.hood) return;
  const a = H.a, b = H.b, c = o.jacket;
  if (o.hood === "puesta") {
    const x = cx - (side ? 0.16 * a : 0), f = suave([[x - 0.98 * a, hc + 0.98 * b], [x - 1.24 * a, hc + 0.2 * b], [x - 1.12 * a, hc - 0.72 * b], [x - 0.5 * a, hc - 1.22 * b], [x + 0.06 * a, hc - 1.36 * b], [x + 0.56 * a, hc - 1.2 * b], [x + (side ? 0.94 : 1.12) * a, hc - 0.7 * b], [x + (side ? 0.9 : 1.24) * a, hc + 0.2 * b], [x + 0.98 * a, hc + 0.98 * b], [x, hc + 1.22 * b]], true, 8);
    p.shadedFill(f, c, mul(c, SH_CLOTH), light, 1.25 * a);
    p.inkRing(f, ow, thick);
  } else {
    const x = cx - (side ? 0.42 * a : 0), f = suave([[x - 0.98 * a, hc + 1.02 * b], [x - 0.98 * a, hc + 0.62 * b], [x - 0.5 * a, hc + 0.5 * b], [x + 0.5 * a, hc + 0.5 * b], [x + (side ? 0.6 : 0.98) * a, hc + 0.62 * b], [x + (side ? 0.6 : 0.98) * a, hc + 1.02 * b], [x, hc + 1.3 * b]], true, 8);
    p.shadedFill(f, shade(c, 0.86), mul(c, [0.5, 0.5, 0.58]), light, a);
    p.inkRing(f, ow * 0.9, thick);
  }
};
/** la capucha puesta por delante: un aro de tela alrededor de la cara, con su sombra */
const capuchaDelante = (p: Pen, o: Outfit, H: Blob, cx: number, hc: number, light: number, ow: number, side: boolean) => {
  if (o.hood !== "puesta") return;
  const a = H.a, b = H.b, u = (2 * a) / 100, c = o.jacket, x = cx + (side ? 0.1 * a : 0), g = p.g;
  const fuera: P2[] = [], dentroR: P2[] = [];
  for (let i = 0; i <= 44; i++) {
    const t = rad(128 + (284 * i) / 44), s = Math.sin(t), k = Math.cos(t);
    fuera.push([x - (side ? 0.2 * a : 0) + 1.16 * a * k, hc + (s < 0 ? 1.3 : 1.16) * b * s]);
    dentroR.push([x + (side ? 0.94 : 0.93) * a * k * (s > 0.3 ? 0.96 : 1), hc + 0.02 * b + (s < 0 ? 0.76 : 0.94) * b * s]);
  }
  const aro = [...fuera, ...dentroR.slice().reverse()];
  g.save(); g.globalAlpha *= 0.28; p.stroke(dentroR.map(([q, w]) => [q + (x - q) * 0.05, w + (hc - w) * 0.05] as P2), 9 * u); g.restore();
  p.gradFill(aro, c, mul(c, SH_CLOTH), light);
  p.poly(aro, null, ow * 0.85);
  p.stroke(dentroR.map(([q, w], i) => [q + (fuera[i][0] - q) * 0.26, w + (fuera[i][1] - w) * 0.26] as P2), 1.3 * u, shade(c, 0.5));
};

/** prendas del torso, con el recorte del cuerpo ya puesto: casaca, cuero, sudadera, chaleco reflectante, flores y cadena */
const ropaExtra = (p: Pen, o: Outfit, cx: number, a: number, chin: number, yb: number, HH: number, u: number, light: number) => {
  if (o.flowers) { // camisa hawaiana
    const F = [o.flowers, "#ffd84a", "#ffffff"];
    let n = 0;
    for (let j = 0; j < 6; j++) for (let i = -2; i <= 2; i++) {
      const x = cx + (i + (j % 2 ? 0.5 : 0)) * 0.52 * a, y = chin + (0.06 + j * 0.2) * HH, c = F[n++ % 3];
      for (const s of [-1, 1]) p.poly([[x, y], [x + s * 13 * u, y - 6 * u], [x + s * 17 * u, y + 1 * u], [x + s * 10 * u, y + 5 * u]], "#1f9e6a", 1 * u);
      for (let k = 0; k < 5; k++) p.ell(x + 5.4 * u * Math.cos(k * 1.257 + j), y + 5.4 * u * Math.sin(k * 1.257 + j), 4.7 * u, 4.7 * u, c, 1.1 * u);
      p.dot(x, y, 3 * u, c === "#ffd84a" ? "#e2453c" : "#ffb42e");
    }
    p.stroke([[cx, chin - 0.1 * HH], [cx, yb + 0.1 * HH]], 1.8 * u, shade(o.jacket, 0.5));
  }
  if (o.studs) { // cazadora de cuero abierta: camiseta, solapas con tachuelas y cremallera
    const x0 = 0.36 * a, x1 = 0.44 * a, y0 = chin - 0.1 * HH, y1 = yb + 0.12 * HH;
    p.poly([[cx - x0, y0], [cx + x0, y0], [cx + x1, y1], [cx - x1, y1]], o.studs, 1.5 * u);
    // calavera de la camiseta: grande, simple, un poco tonta
    const cy = chin + 0.52 * HH;
    p.ell(cx, cy, 14 * u, 12.5 * u, "#fffdf6", 1.8 * u);
    p.poly([[cx - 8 * u, cy + 8 * u], [cx + 8 * u, cy + 8 * u], [cx + 7 * u, cy + 18 * u], [cx - 7 * u, cy + 18 * u]], "#fffdf6", 1.6 * u);
    p.ell(cx, cy + 7 * u, 9 * u, 6 * u, "#fffdf6", 0);
    for (const s of [-1, 1]) p.ell(cx + s * 5.6 * u, cy + 0.5 * u, 4 * u, 4.6 * u, INK, 0);
    for (const k of [-3, 0, 3]) p.stroke([[cx + k * u, cy + 11.5 * u], [cx + k * u, cy + 17 * u]], 1.3 * u);
    for (const s of [-1, 1]) {
      const L: P2[] = [[cx + s * x0, y0], [cx + s * 0.3 * a, chin + 0.2 * HH], [cx + s * 0.66 * a, chin + 0.44 * HH], [cx + s * 0.86 * a, chin + 0.2 * HH], [cx + s * 0.7 * a, chin - 0.02 * HH]];
      p.poly(L, mix(o.jacket, "#ffffff", 0.16), 1.8 * u);
      for (const [k, y] of [[0.44, 0.1], [0.5, 0.21], [0.6, 0.32], [0.7, 0.24], [0.68, 0.1]] as const) { p.dot(cx + s * k * a, chin + y * HH, 3.1 * u); p.dot(cx + s * k * a, chin + y * HH, 2.2 * u, "#dfe5ec"); p.dot(cx + s * k * a - 0.7 * u, chin + y * HH - 0.7 * u, 0.9 * u, "#ffffff"); }
      for (let y = chin + 0.46 * HH; y < yb + 0.02 * HH; y += 0.05 * HH) p.stroke([[cx + s * (0.43 * a), y], [cx + s * (0.43 * a + 5 * u), y]], 2 * u, "#cfd6de");
      p.poly([[cx + s * 0.6 * a, chin + 0.62 * HH], [cx + s * 0.92 * a, chin + 0.58 * HH], [cx + s * 0.93 * a, chin + 0.64 * HH], [cx + s * 0.61 * a, chin + 0.68 * HH]], shade(o.jacket, 0.6), 1.3 * u);
      p.stroke([[cx + s * 0.63 * a, chin + 0.65 * HH], [cx + s * 0.9 * a, chin + 0.61 * HH]], 1.5 * u, "#cfd6de");
    }
  }
  if (o.hood) { // sudadera: cuello de la capucha, cordones, bolsillo de canguro y puños
    const c = o.jacket;
    p.poly(suave([[cx - 0.62 * a, yb + 0.12 * HH], [cx - 0.62 * a, yb - 0.24 * HH], [cx - 0.36 * a, yb - 0.4 * HH], [cx + 0.36 * a, yb - 0.4 * HH], [cx + 0.62 * a, yb - 0.24 * HH], [cx + 0.62 * a, yb + 0.12 * HH]], false, 5), shade(c, 0.88), 1.6 * u);
    for (const s of [-1, 1]) p.stroke([[cx + s * 0.6 * a, yb - 0.1 * HH], [cx + s * 0.6 * a, yb - 0.24 * HH], [cx + s * 0.37 * a, yb - 0.385 * HH]], 2.4 * u, shade(c, 0.5));
    const cuello = curve([cx - 0.72 * a, chin - 0.02 * HH], [cx, chin + (o.hood === "puesta" ? 0.18 : 0.26) * HH], [cx + 0.72 * a, chin - 0.02 * HH], 16);
    p.band(cuello, mix(c, "#ffffff", 0.1), 0.13 * HH, 1.7 * u, "round");
    conAlfa(p, 0.8, () => p.stroke(cuello.map(([x, y]) => [x, y + 0.035 * HH] as P2), 1.2 * u, shade(c, 0.55)));
    for (const s of [-1, 1]) {
      const x = cx + s * 0.2 * a, cor = curve([x, chin + 0.16 * HH], [x + s * 3 * u, chin + 0.3 * HH], [x + s * 1 * u, chin + 0.46 * HH]);
      p.band(cor, "#fbf7ec", 2.8 * u, 1.2 * u, "round");
      p.band([[x + s * 1 * u, chin + 0.45 * HH], [x + s * 1 * u, chin + 0.51 * HH]], "#c9ced6", 3.6 * u, 1.2 * u, "round");
    }
  }
  if (o.frac) { // casaca del siglo XVIII: chaleco con botones, galón dorado con ojales y bolsillos
    const g = o.frac, ch = o.waist ?? "#fff3d6";
    const L = (s: number): P2[] => curve([cx + s * 0.24 * a, chin - 0.1 * HH], [cx + s * 0.36 * a, chin + 0.42 * HH], [cx + s * 0.72 * a, yb + 0.12 * HH], 12);
    p.poly([...L(-1), ...L(1).reverse()], ch, 1.4 * u);
    p.clip([...L(-1), ...L(1).reverse()], () => {
      for (const s of [-1, 1]) for (let y = chin + 0.3 * HH; y < yb + 0.1 * HH; y += 0.13 * HH) conAlfa(p, 0.75, () => p.arc(cx + s * 12.5 * u, y, 3.2 * u, 2.6 * u, 0, 360, 1 * u, mix(g, "#ffffff", 0.2)));
      p.stroke([[cx, chin], [cx, yb + 0.12 * HH]], 1.3 * u, shade(ch, 0.62));
    });
    for (let i = 0; i < 5; i++) { const y = chin + (0.36 + 0.15 * i) * HH; p.dot(cx, y, 3.5 * u); p.dot(cx, y, 2.6 * u, "#f2c14a"); p.dot(cx - 0.8 * u, y - 0.8 * u, 0.9 * u, "#fff6d8"); }
    for (const s of [-1, 1]) {
      const b = L(s).map(([x, y]) => [x + s * 4.4 * u, y] as P2);
      p.band(b, g, 6 * u, 1.2 * u);
      conAlfa(p, 0.9, () => p.stroke(b.map(([x, y]) => [x - s * 1.4 * u, y] as P2), 1.2 * u, mix(g, "#ffffff", 0.55)));
      for (let i = 4; i < b.length - 1; i += 2) { const [x, y] = b[i]; p.band([[x + s * 5 * u, y], [x + s * 16 * u, y - 1.5 * u]], g, 2.6 * u, 0.9 * u, "round"); p.dot(x + s * 5 * u, y, 3 * u); p.dot(x + s * 5 * u, y, 2.1 * u, "#f7d56a"); }
      p.poly([[cx + s * 0.7 * a, yb - 0.36 * HH], [cx + s * 1.1 * a, yb - 0.4 * HH], [cx + s * 1.1 * a, yb - 0.25 * HH], [cx + s * 0.88 * a, yb - 0.2 * HH], [cx + s * 0.72 * a, yb - 0.24 * HH]], shade(o.jacket, 0.84), 1.4 * u);
      p.stroke([[cx + s * 0.74 * a, yb - 0.26 * HH], [cx + s * 0.88 * a, yb - 0.225 * HH], [cx + s * 1.05 * a, yb - 0.265 * HH]], 1.9 * u, g);
    }
  }
  if (o.tux) { // frac de concierto: pechera blanca con botones, solapas de raso y pajarita grande
    const c = o.tux, som = mul(c, [0.8, 0.79, 0.9]);
    const pe: P2[] = [[cx - 0.5 * a, chin - 0.12 * HH], [cx + 0.5 * a, chin - 0.12 * HH], [cx + 0.3 * a, chin + 0.4 * HH], [cx + 0.14 * a, chin + 0.76 * HH], [cx - 0.14 * a, chin + 0.76 * HH], [cx - 0.3 * a, chin + 0.4 * HH]];
    p.gradFill(pe, c, som, light); p.poly(pe, null, 1.6 * u);
    for (const k of [-0.2, -0.1, 0.1, 0.2]) p.stroke([[cx + k * a, chin + 0.02 * HH], [cx + 0.7 * k * a, chin + 0.6 * HH]], 1.1 * u, "#b9b4d2");
    for (const y of [0.26, 0.42, 0.58]) { p.dot(cx, chin + y * HH, 3 * u); p.dot(cx, chin + y * HH, 2 * u, "#f3c33f"); }
    for (const s of [-1, 1]) {
      const l: P2[] = [[cx + s * 0.46 * a, chin - 0.12 * HH], [cx + s * 0.13 * a, chin + 0.78 * HH], [cx + s * 0.5 * a, chin + 0.5 * HH], [cx + s * 0.86 * a, chin + 0.2 * HH], [cx + s * 0.72 * a, chin + 0.12 * HH], [cx + s * 0.84 * a, chin + 0.02 * HH]];
      p.poly(l, mix(o.jacket, "#b7b0e0", 0.24), 1.8 * u);
      conAlfa(p, 0.7, () => pincel(p, curve([cx + s * 0.56 * a, chin + 0.02 * HH], [cx + s * 0.5 * a, chin + 0.3 * HH], [cx + s * 0.28 * a, chin + 0.6 * HH]), 3.2 * u, 0.8 * u, mix(o.jacket, "#ffffff", 0.5)));
    }
    const y = chin + 0.09 * HH;
    for (const s of [-1, 1]) { const f = suave([[cx, y - 0.02 * HH], [cx + s * 0.2 * a, y - 0.075 * HH], [cx + s * 0.4 * a, y - 0.07 * HH], [cx + s * 0.42 * a, y + 0.07 * HH], [cx + s * 0.2 * a, y + 0.06 * HH], [cx, y + 0.02 * HH]], true, 5); p.gradFill(f, "#ffffff", som, light); p.poly(f, null, 1.7 * u); }
    p.ell(cx, y, 4.4 * u, 5.2 * u, "#ffffff", 1.6 * u);
  }
  if (o.vest) { // chaleco reflectante de estación
    for (const s of [-1, 1]) {
      const P: P2[] = [[cx + s * 0.24 * a, chin - 0.12 * HH], [cx + s * 0.1 * a, chin + 0.5 * HH], [cx + s * 0.13 * a, yb + 0.2 * HH], [cx + s * 1.4 * a, yb + 0.2 * HH], [cx + s * 1.4 * a, chin - 0.12 * HH]];
      p.poly(P, o.vest, 1.8 * u);
      p.clip(P, () => {
        tela(p, o.vest!, u, cx, a, chin - 0.1 * HH, yb, [[s * 0.8, 0.4]], 0.12);
        const tira = (q: P2[]) => { p.band(q, "#ffe94a", 0.13 * HH, 1.1 * u); p.stroke(q, 0.075 * HH, "#eef3f6"); };
        tira([[cx + s * 0.6 * a, chin - 0.14 * HH], [cx + s * 0.62 * a, yb + 0.2 * HH]]);
        tira([[cx, chin + 0.66 * HH], [cx + s * 1.4 * a, chin + 0.63 * HH]]);
      });
      p.poly(P, null, 1.8 * u);
    }
  }
  if (o.chain) { // cadena gorda de eslabones con un letrero colgando
    const c = curve([cx - 0.62 * a, chin - 0.02 * HH], [cx, chin + 0.4 * HH], [cx + 0.62 * a, chin - 0.02 * HH], 14);
    c.forEach(([x, y], i) => { if (i === 0 || i === c.length - 1) return; const d = Math.atan2(c[i + 1][1] - c[i - 1][1], c[i + 1][0] - c[i - 1][0]) * (180 / Math.PI); p.ell(x, y, 5.6 * u, i % 2 ? 3.6 * u : 4.4 * u, "#f3c33f", 1.5 * u, 0, 360, d); p.ell(x - 1 * u, y - 1.2 * u, 2 * u, 1 * u, "#fff3c4", 0, 0, 360, d); });
    const y = chin + 0.33 * HH, w = 0.5 * a, h = 0.085 * HH;
    const pl = rrect(cx - w, y - h, cx + w, y + h, 4 * u);
    p.shadedFill(pl, "#f7cd4e", "#c08a25", light, w);
    p.poly(pl, null, 1.8 * u);
    rotulo(p, o.chain, [cx, y], 1.7 * w, 1.5 * h, INK);
  }
  if (o.jabot) { // chorrera de encaje: tres volantes
    const c = o.jabot, s2 = mul(c, [0.8, 0.78, 0.92]);
    for (const [y0, w, h] of [[0.2, 0.3, 0.2], [0.1, 0.34, 0.17], [0.0, 0.38, 0.15]] as const) {
      const y = chin + y0 * HH, f: P2[] = [[cx - 0.09 * a, y], [cx + 0.09 * a, y]], n = 7;
      for (let i = 0; i <= n * 3; i++) { const t = 1 - (2 * i) / (n * 3), z = 0.03 * HH * Math.abs(Math.sin((i / 3) * Math.PI)); f.push([cx + t * w * a, y + h * HH * (1 - 0.35 * t * t) + z]); }
      p.shadedFill(f, c, s2, light, w * a);
      p.poly(f, null, 1.5 * u);
      for (const k of [-0.6, -0.2, 0.2, 0.6]) conAlfa(p, 0.85, () => p.stroke([[cx + 0.1 * k * a, y + 0.03 * HH], [cx + k * w * a, y + 0.82 * h * HH]], 1.2 * u, "#9d95bd"));
    }
    p.band([[cx - 0.4 * a, chin + 0.0 * HH], [cx, chin + 0.035 * HH], [cx + 0.4 * a, chin + 0.0 * HH]], c, 0.075 * HH, 1.4 * u, "round");
  }
  if (o.shield2) escudo(p, [cx - 0.6 * a, chin + 0.5 * HH], 12.5 * u, u, rad(5), o.ghost ? "nota" : "estrella");
};

/** cola de fantasma en vez de piernas: ondea, se afina y se riza hacia un lado; encima, los faldones de la casaca */
const colaFantasma = (p: Pen, o: Outfit, cx: number, a: number, y0: number, y1: number, HH: number, u: number, fase: number, light: number, ow: number, thick: number) => {
  const c = o.ghost!, n = 22, izq: P2[] = [], der: P2[] = [], eje: P2[] = [], w = 2 * Math.PI * fase;
  for (let i = 0; i <= n; i++) {
    const s = i / n, y = y0 + (y1 - y0) * (s - 0.1 * s * s * s), am = 34 * u * s * (0.35 + 0.65 * s) * 0.62;
    const x = cx + am * Math.sin(5.2 * s - w) - 26 * u * s * s * s * 0.6;
    const ancho = (a * 0.98 * Math.pow(1 - s, 0.62) * (1 + 0.1 * Math.sin(9 * s - w)) + 2.2 * u) * (0.6 + 0.4 * Math.min(1, s / 0.17)); // arriba, más estrecha que el cuerpo: si no, asomaban las esquinas
    eje.push([x, y]); izq.push([x - ancho, y]); der.push([x + ancho, y]);
  }
  const f = [...izq, ...der.slice().reverse()].reverse();
  p.gradFill(f, c, mul(c, [0.66, 0.78, 0.94]), light);
  p.clip(f, () => {
    // vetas de luz que siguen la cola
    for (const k of [-0.55, -0.05, 0.5]) conAlfa(p, 0.75, () => pincel(p, eje.slice(1, n - 1).map(([x, y], i) => [x + k * (der[i + 1][0] - x), y] as P2), 5 * u, 1.2 * u, k === -0.05 ? mul(c, [0.76, 0.86, 0.98]) : "#ffffff"));
  });
  p.inkRing(f, ow, thick);
  // jirones sueltos que siguen a la punta
  for (const [s, at, l] of [[-1, n - 5, 15], [1, n - 3, 11]] as const) {
    const [x, y] = s < 0 ? izq[at] : der[at], q = 3.4 * u * Math.sin(w + at), bx = x + s * 13 * u + q;
    const j = suave([[bx, y - l * u], [bx + s * 5 * u, y + 0.1 * l * u], [bx + s * 1.5 * u + q, y + l * u], [bx - s * 4.4 * u, y + 0.25 * l * u]], true, 6);
    p.shadedFill(j, c, mul(c, [0.66, 0.78, 0.94]), light, 14 * u);
    p.poly(j, null, ow * 0.62);
  }
};
const suave01 = (x: number) => { const t = clamp(x, 0, 1); return t * t * (3 - 2 * t); };
/** faldones de la casaca: se abren a los lados por debajo de la cintura. `cae` = 0 recogidos detrás del cuerpo … 1 caídos del todo */
const faldones = (p: Pen, o: Outfit, cx: number, a: number, y0: number, HH: number, u: number, light: number, ow: number, onda = 0, cae = 1) => {
  if (!o.frac || cae <= 0) return;
  for (const s of [-1, 1]) {
    const d = 4 * u * Math.sin(onda + (s > 0 ? 1.1 : 0));
    const q = (kx: number, ky: number, kd = 0): P2 => [cx + s * (0.7 + (kx - 0.7) * cae) * a + kd * d * cae, y0 + ((ky + 0.2) * cae - 0.2) * HH];
    const f = suave([q(0.5, -0.26), q(0.76, -0.32), q(1.12, 0.02, 0.4), q(1.36, 0.32, 1), q(1.44, 0.6, 1.5), q(1.02, 0.66, 1), q(0.66, 0.36)], true, 6);
    const ribete = suave([q(0.6, 0.02), q(0.74, 0.36), q(1.04, 0.6, 1), q(1.4, 0.54, 1.5)], false, 6);
    p.gradFill(f, o.jacket, mul(o.jacket, SH_CLOTH), light);
    p.clip(f, () => {
      conAlfa(p, 0.7, () => pincel(p, curve(q(0.86, -0.1), q(1.02, 0.26), q(1.18, 0.62, 1)), 1.4 * u, 3.6 * u, shade(o.jacket, 0.5)));
      p.stroke(ribete, 5.6 * u, INK);
      p.stroke(ribete, 3.8 * u, o.frac!);
    });
    p.poly(f, null, ow * 0.9);
  }
};

/** barba cerrada con bigote: sigue la mandíbula y deja sitio a la boca */
const barbaCerrada = (p: Pen, o: Outfit, hp: P2[], H: Blob, cx: number, hc: number, light: number, ow: number, facing: number) => {
  if (!o.fullBeard) return;
  const a = H.a, b = H.b, u = (2 * a) / 100, c = o.fullBeard, x = cx + 4 * u * facing;
  const n = hp.length, baja = (q: P2) => q[1] > hc + 0.06 * b, i0 = hp.findIndex((q, i) => baja(q) && !baja(hp[(i + n - 1) % n]));
  const jaw: P2[] = [];
  for (let i = 0; i < n && baja(hp[(i0 + i) % n]); i++) { const [qx, qy] = hp[(i0 + i) % n], k = 1.05 + 0.02 * Math.sin(i * 1.7); jaw.push([cx + (qx - cx) * k, hc + (qy - hc) * (k + 0.03)]); }
  const alto = suave([[cx - 0.94 * a, hc + 0.08 * b], [x - 0.62 * a, hc + 0.36 * b], [x - 0.42 * a, hc + 0.3 * b], [x - 0.2 * a, hc + 0.17 * b], [x, hc + 0.24 * b], [x + 0.2 * a, hc + 0.17 * b], [x + 0.42 * a, hc + 0.3 * b], [x + 0.62 * a, hc + 0.36 * b], [cx + 0.94 * a, hc + 0.08 * b]], false, 6);
  const f = [...jaw, ...alto];
  p.shadedFill(f, c, mul(c, [0.6, 0.6, 0.7]), light, a);
  p.clip(f, () => { for (const k of [-0.78, -0.58, -0.36, -0.12, 0.12, 0.36, 0.58, 0.78]) conAlfa(p, 0.8, () => pincel(p, curve([x + k * 0.82 * a, hc + (0.34 + 0.1 * Math.abs(k)) * b], [x + k * 0.86 * a, hc + 0.66 * b], [x + k * 0.6 * a, hc + 1.0 * b]), 1.7 * u, 0.6 * u, mix(c, "#b9aecb", 0.4))); });
  p.poly(f, null, ow * 0.7);
  if (o.feria) p.ell(x, hc + 0.45 * b, 0.27 * a, 0.17 * b, o.skin ?? '#f8f3ee', 0);
};
/** detalles de la cara: barba de tres días, tirita, lunar y pendiente */
const caraExtra = (p: Pen, o: Outfit, H: Blob, cx: number, hc: number, facing: number, side: boolean) => {
  const a = H.a, b = H.b, u = (2 * a) / 100, x = cx + (side ? 26 * u : 8 * u * facing);
  if (o.stubble) for (let i = 0; i < 34; i++) {
    const t = rnd(H.seed + 3, i), q = rnd(H.seed + 5, i), ang = rad(18 + 144 * t), r = 0.7 + 0.2 * q;
    conAlfa(p, 0.55, () => p.dot(cx + r * a * Math.cos(ang) * 0.92, hc + r * b * Math.sin(ang) + 0.05 * b, 1.1 * u));
  }
  if (o.bandaid) {
    const tx = x + (side ? -14 : facing < 0 ? -26 : 26) * u, y = hc + 17 * u, R = (q: P2[]) => rotPts(q, rad(-32), tx, y);
    p.poly(R(rrect(tx - 11 * u, y - 3.9 * u, tx + 11 * u, y + 3.9 * u, 3.8 * u)), "#f0b98a", 1.5 * u);
    p.poly(R([[tx - 3.8 * u, y - 3.2 * u], [tx + 3.8 * u, y - 3.2 * u], [tx + 3.8 * u, y + 3.2 * u], [tx - 3.8 * u, y + 3.2 * u]]), "#fbe0c4", 0);
    for (const k of [-8, -6, 6, 8]) p.dot(...(R([[tx + k * u, y + (k % 4 ? 1 : -1) * u]])[0]), 0.8 * u, "#a8683c");
  }
  if (o.mole) p.dot(x + 14 * u, hc + 14 * u, 2.1 * u);
  if (o.headband) { // cinta de aficionado: tira blanca con el sol rojo y el nudo a un lado
    const y0 = hc - 0.62 * b, y1 = hc - 0.36 * b, w0 = 0.86 * a, w1 = 1.0 * a, s = facing < 0 ? 1 : -1, X = cx + (side ? 4 * u : 0);
    for (const k of [-1, 1]) p.poly(suave([[X + s * 0.95 * a, y0 + 6 * u], [X + s * (1.16 + 0.05 * k) * a, y0 + (6 + 13 * k) * u - 6 * u], [X + s * 1.36 * a, y0 + (8 + 17 * k) * u], [X + s * 1.12 * a, y0 + (9 + 6 * k) * u]], true, 5), o.headband, 1.9 * u);
    const f: P2[] = [[X - w0, y0 + 2 * u], ...curve([X - w0, y0 + 2 * u], [X, y0 + 7 * u], [X + w0, y0 + 2 * u]), [X + w1, y1], ...curve([X + w1, y1], [X, y1 + 6 * u], [X - w1, y1])];
    p.shadedFill(f, o.headband, mul(o.headband, [0.78, 0.74, 0.9]), Math.PI * 1.25, a); p.poly(f, null, 2.2 * u);
    p.ell(x, (y0 + y1) / 2 + 4.4 * u, 6 * u, 6 * u, "#e2362f", 0);
  }
  // el pendiente va en la oreja de detrás: si mira a la izquierda, a la derecha (si no, caía encima de la tirita)
  if (o.earring && !side) for (const s of [facing < 0 ? 1 : -1]) { p.arc(cx + s * 0.97 * a, hc + 0.36 * b, 4.6 * u, 5.4 * u, 0, 360, 4.4 * u); p.arc(cx + s * 0.97 * a, hc + 0.36 * b, 4.6 * u, 5.4 * u, 0, 360, 2.4 * u, o.earring); }
};

/** violín en coordenadas del lienzo: `q` = barbilla, `ang` = hacia dónde apunta el mástil; mide `L` de largo */
export const violinD = (p: Pen, q: P2, ang: number, L: number, u: number, light: number, ow: number) => {
  const k = L / 232, c = Math.cos(ang), s = Math.sin(ang), T = (X: number, Y: number): P2 => [q[0] + (X * c - Y * s) * k, q[1] + (X * s + Y * c) * k];
  const M: [number, number][] = [[0, 0], [2, 24], [14, 37], [34, 39], [52, 31], [64, 23], [76, 25], [92, 32], [110, 31], [123, 19], [128, 0]];
  const caja = suave([...M.map(([x, y]) => T(x, y)), ...M.slice(1, -1).reverse().map(([x, y]) => T(x, -y))], true, 6);
  // mástil, clavijero y voluta, por debajo de la caja
  p.band([T(118, 0), T(212, 0)], "#a5522a", 9 * k * 1.05, 1.7 * u, "round");
  for (const [x, y] of [[196, 1], [204, -1], [211, 1], [218, -1]] as const) p.band([T(x, 4 * y), T(x + 1, 13 * y)], "#3a2440", 4 * k, 1 * u, "round");
  p.ell(...T(222, 0), 9 * k, 9 * k, "#b85f2c", 1.8 * u);
  p.arc(...T(222, 0), 4.6 * k, 4.6 * k, 40, 330, 1.8 * u);
  // caja: barniz anaranjado con brillo, filete y efes
  p.shadedFill(caja, "#e07a2c", "#9c4116", light, 66 * k, 0.4);
  p.clip(caja, () => {
    for (const y of [-26, -14, -3, 9, 21]) conAlfa(p, 0.35, () => p.stroke(curve(T(4, y), T(60, y * 0.72), T(124, y)), 1.4 * u, "#7a2f10"));
    conAlfa(p, 0.75, () => pincel(p, [T(16, -27), T(34, -30), T(50, -24)], 2 * u, 5 * u, "#ffd9a0"));
    conAlfa(p, 0.6, () => pincel(p, [T(86, -22), T(98, -25), T(112, -21)], 1.5 * u, 3.6 * u, "#ffd9a0"));
  });
  p.poly(caja.map((v) => lerp2(v, T(62, 0), 0.085)), null, 0.9 * u);
  p.poly(caja, null, ow * 0.8);
  for (const y of [-1, 1]) { p.stroke(suave([T(50, 15 * y), T(56, 19 * y), T(66, 16 * y), T(74, 12 * y), T(80, 15 * y)], false, 5), 2.6 * u); p.dot(...T(51, 16.5 * y), 1.9 * u); p.dot(...T(79, 13.5 * y), 1.9 * u); }
  p.poly([T(6, -5), T(44, -8.5), T(46, 0), T(44, 8.5), T(6, 5)], "#2c2233", 1.3 * u); // cordal
  p.poly([T(78, -6.4), T(206, -4.2), T(206, 4.2), T(78, 6.4)], "#2c2233", 1.3 * u); // diapasón
  p.poly([T(59, -11), T(64, -9), T(64, 9), T(59, 11)], "#f0d9a8", 1.2 * u); // puente
  for (const y of [-1.5, -0.5, 0.5, 1.5]) p.stroke([T(42, y * 4), T(61, y * 4.4), T(206, y * 1.9)], 0.75 * u, "#f4f0e2");
  p.ell(...T(13, 19), 15 * k, 10 * k, "#2c2233", 1.2 * u, 0, 360, (ang * 180) / Math.PI); // barbada
};
/** arco: `m` = mano (talón), `d` = dirección hacia la punta, `L` = largo */
export const arcoD = (p: Pen, m: P2, d: number, L: number, u: number) => {
  const c = Math.cos(d), s = Math.sin(d), T = (X: number, Y: number): P2 => [m[0] + X * c - Y * s, m[1] + X * s + Y * c];
  p.stroke([T(6, 7.6 * u), T(L - 4 * u, 5 * u)], 3.6 * u); p.stroke([T(6, 7.6 * u), T(L - 4 * u, 5 * u)], 2 * u, "#fffdf2");
  const v = curve(T(-14 * u, 0), T(L * 0.5, 2.4 * u), T(L, -1 * u), 12);
  p.band(v, "#7a3b1c", 2.8 * u, 1.3 * u, "round");
  p.poly([T(L - 5 * u, -1 * u), T(L + 1.5 * u, -2 * u), T(L - 1 * u, 6.6 * u), T(L - 6 * u, 6 * u)], "#fff3da", 1.1 * u);
  p.poly([T(-6 * u, 0), T(8 * u, 0), T(7 * u, 8.6 * u), T(-5 * u, 8.6 * u)], "#2c2233", 1.2 * u);
  p.dot(...T(1 * u, 4.4 * u), 1.7 * u, "#f4efe0");
};
export type Objeto = "bolso" | "panuelo" | "spray" | "impertinentes" | "batuta" | "gunbai" | "palomitas" | "abanico" | "movil" | "lupa" | "camara" | ObjetoSelva | ObjetoCorte | ObjetoAtraco;
/** los que van delante de la cara, no en la mano */
const EN_LA_CARA = new Set<Objeto | undefined>(["impertinentes", "lupa", "camara", "prismaticos"]);
/** objeto pequeño en una mano; `t` = segundos (para que se mueva) */
const objetoMano = (p: Pen, tipo: Objeto, x: number, y: number, u: number, t: number, light: number, s: number) => {
  if (OBJETOS_SELVA.has(tipo)) return objetoSelva(p, tipo as ObjetoSelva, x, y, u, t, light, s);
  if (OBJETOS_CORTE.has(tipo)) return objetoCorte(p, tipo as ObjetoCorte, x, y, u, t, light, s);
  if (OBJETOS_FERIA.has(tipo)) return objetoFeria(p, tipo as ObjetoFeria, x, y, u, t, light, s);
  if (OBJETOS_ATRACO.has(tipo)) return objetoAtraco(p, tipo as ObjetoAtraco, x, y, u, t, light, s);
  if (tipo === "bolso") {
    const a = rad(9 * Math.sin(t * 9)), R = (q: P2[]) => rotPts(q, a, x, y);
    p.stroke(R(suave([[x, y - 1 * u], [x - 12 * u, y + 12 * u], [x - 13 * u, y + 25 * u]], false, 5)), 5 * u); p.stroke(R(suave([[x, y - 1 * u], [x + 12 * u, y + 12 * u], [x + 13 * u, y + 25 * u]], false, 5)), 5 * u);
    p.stroke(R(suave([[x, y - 1 * u], [x - 12 * u, y + 12 * u], [x - 13 * u, y + 25 * u]], false, 5)), 2.8 * u, "#f3c33f"); p.stroke(R(suave([[x, y - 1 * u], [x + 12 * u, y + 12 * u], [x + 13 * u, y + 25 * u]], false, 5)), 2.8 * u, "#f3c33f");
    const f = R(suave([[x - 18 * u, y + 22 * u], [x + 18 * u, y + 22 * u], [x + 24 * u, y + 40 * u], [x + 21 * u, y + 54 * u], [x - 21 * u, y + 54 * u], [x - 24 * u, y + 40 * u]], true, 6));
    p.shadedFill(f, "#c2387a", "#7a1c4e", light, 26 * u); p.poly(f, null, 2.6 * u);
    p.band(R([[x - 17 * u, y + 23 * u], [x + 17 * u, y + 23 * u]]), "#f7cd4e", 4 * u, 1.3 * u, "round");
    for (const k of [-3, 3]) p.ell(...(R([[x + k * u, y + 20 * u]])[0]), 3 * u, 3 * u, "#f7cd4e", 1.2 * u);
    p.stroke(R([[x - 15 * u, y + 47 * u], [x + 15 * u, y + 47 * u]]), 1.4 * u, "#ff9cc6");
  } else if (tipo === "panuelo") {
    const o1 = Math.sin(t * 7), o2 = Math.sin(t * 7 + 1.4);
    const f = suave([[x - 5 * u, y - 3 * u], [x + 6 * u, y - 3 * u], [x + 17 * u + 3 * u * o1, y + 24 * u], [x + 12 * u + 6 * u * o2, y + 52 * u], [x + 1 * u + 4 * u * o1, y + 44 * u], [x - 10 * u + 6 * u * o2, y + 58 * u], [x - 14 * u + 3 * u * o1, y + 26 * u]], true, 7);
    p.shadedFill(f, "#ffffff", "#c9c6e2", light, 30 * u);
    p.clip(f, () => { for (const k of [-6, 1, 8]) p.stroke(curve([x + 0.3 * k * u, y], [x + k * u, y + 24 * u], [x + (1.2 * k + 4 * o2) * u, y + 50 * u]), 1.5 * u, "#a9a4c8"); });
    p.poly(f, null, 2.2 * u);
    p.dot(x, y, 6.2 * u);
  } else if (tipo === "spray") {
    const f = rrect(x - 9 * u, y - 14 * u, x + 9 * u, y + 24 * u, 3 * u);
    p.shadedFill(f, "#36c26a", "#1a7a44", light, 12 * u); p.poly(f, null, 2.2 * u);
    p.poly([[x - 9 * u, y - 1 * u], [x + 9 * u, y - 1 * u], [x + 9 * u, y + 11 * u], [x - 9 * u, y + 11 * u]], "#ffffff", 1.2 * u);
    p.ell(x, y + 5 * u, 4 * u, 4 * u, "#36c26a", 1 * u);
    p.poly(suave([[x - 9 * u, y - 14 * u], [x - 6 * u, y - 20 * u], [x + 6 * u, y - 20 * u], [x + 9 * u, y - 14 * u]], true, 4), "#d4dae0", 1.6 * u);
    p.poly([[x - 3.6 * u, y - 27 * u], [x + 3.6 * u, y - 27 * u], [x + 3.6 * u, y - 19 * u], [x - 3.6 * u, y - 19 * u]], "#fbfbf6", 1.4 * u);
    p.dot(x - s * 7 * u, y + 2 * u, 5.4 * u);
  } else if (tipo === "batuta") {
    p.band([[x, y], [x + s * 38 * u, y - 34 * u]], "#fbf7ec", 2.6 * u, 1.2 * u, "round");
    p.ell(x, y, 5 * u, 5 * u, "#a5522a", 1.3 * u);
  } else if (tipo === "gunbai") { // abanico de madera lacada del árbitro, con su sol y el cordón con borla
    const a = rad(s * (14 + 2.5 * Math.sin(t * 2.3))), R = (q: P2[]) => rotPts(q, a, x, y);
    const co = suave([[x, y + 13 * u], [x + s * 5 * u + 2 * u * Math.sin(t * 3), y + 30 * u], [x + s * 2 * u + 4 * u * Math.sin(t * 3 + 0.6), y + 46 * u]], false, 6);
    p.stroke(co, 4.4 * u); p.stroke(co, 2.4 * u, "#d6293a");
    const b = co[co.length - 1];
    p.poly([[b[0] - 2.6 * u, b[1] - 2 * u], [b[0] + 2.6 * u, b[1] - 2 * u], [b[0] + 5 * u, b[1] + 14 * u], [b[0] - 5 * u, b[1] + 14 * u]], "#d6293a", 1.8 * u);
    p.band(R([[x, y + 14 * u], [x, y - 20 * u]]), "#5a2c1a", 6.4 * u, 1.7 * u, "round");
    const m: P2[] = [[4, -15], [19, -20], [25, -34], [17, -46], [23, -58], [16, -72], [0, -77]];
    const f = R(suave([...m.map(([i, j]) => [x + i * u, y + j * u] as P2), ...m.slice(0, -1).reverse().map(([i, j]) => [x - i * u, y + j * u] as P2)], true, 6));
    p.shadedFill(f, "#2c1a40", "#170c26", light, 30 * u); p.poly(f, null, 6 * u); p.poly(f, null, 3 * u);
    p.path(f, true); p.g.lineWidth = 2.6 * u; p.g.strokeStyle = "#f3c33f"; p.g.stroke();
    p.ell(...R([[x, y - 58 * u]])[0], 9.5 * u, 9.5 * u, "#e2362f", 1.6 * u);
    p.ell(...R([[x, y - 33 * u]])[0], 8 * u, 8 * u, "#f3c33f", 1.6 * u);
    p.stroke(R([[x, y - 72 * u], [x, y - 20 * u]]), 1.8 * u, "#f3c33f");
    p.dot(x, y, 6.4 * u);
  } else if (tipo === "palomitas") { // cubo a rayas con sus palomitas
    const X = x - s * 4 * u, Y = y - 6 * u, f: P2[] = [[X - 19 * u, Y - 14 * u], [X + 19 * u, Y - 14 * u], [X + 14 * u, Y + 24 * u], [X - 14 * u, Y + 24 * u]];
    for (const [i, j, k] of [[-13, -20, 7], [0, -24, 8], [12, -20, 7], [-6, -28, 6.4], [7, -29, 6.4], [-17, -15, 5.6], [17, -15, 5.6]]) p.ell(X + i * u, Y + j * u, k * u, k * 0.86 * u, "#fff3c4", 1.7 * u);
    for (const [i, j] of [[-12, -21], [1, -25], [11, -22], [-6, -30], [6, -31]]) p.dot(X + i * u, Y + j * u, 2.3 * u, "#f2c544");
    p.poly(f, "#fffdf6", 0);
    p.clip(f, () => { for (const k of [-15, -3.4, 8.2]) p.poly([[X + k * u, Y - 15 * u], [X + (k + 6.4) * u, Y - 15 * u], [X + (k * 0.74 + 5) * u, Y + 26 * u], [X + k * 0.74 * u, Y + 26 * u]], "#e2362f", 0); });
    p.poly(f, null, 2.4 * u);
    p.dot(x, y + 4 * u, 6.2 * u);
  } else if (tipo === "abanico") { // paipái redondo
    const a = rad(s * 8 + 15 * Math.sin(t * 8.5)), R = (q: P2[]) => rotPts(q, a, x, y);
    p.band(R([[x, y + 9 * u], [x, y - 20 * u]]), "#e0b070", 4 * u, 1.4 * u, "round");
    const c = R([[x, y - 38 * u]])[0], rx = (20 + 3 * Math.cos(t * 8.5)) * u;
    p.ell(c[0], c[1], rx, 22 * u, "#fffdf6", 2.4 * u, 0, 360, (a * 180) / Math.PI);
    p.ell(c[0], c[1], rx * 0.5, 11 * u, "#e2362f", 0, 0, 360, (a * 180) / Math.PI);
    p.dot(x, y, 6.2 * u);
  } else if (tipo === "movil") { // móvil de tapa abierto, con la pantalla encendida
    const R = (q: P2[]) => rotPts(q, rad(-s * 7), x, y);
    const c = (x0: number, y0: number, x1: number, y1: number, k: string) => { const f = R(rrect(x + x0 * u, y + y0 * u, x + x1 * u, y + y1 * u, 3 * u)); p.poly(f, k, 2 * u); };
    c(-10, -9, 10, 14, "#d9d2e6"); c(-10, -35, 10, -9, "#d9d2e6");
    p.poly(R(rrect(x - 7.4 * u, y - 32 * u, x + 7.4 * u, y - 13 * u, 1.4 * u)), "#9ff0ff", 1 * u);
    for (const j of [-4, 1, 6]) for (const i of [-5, 0, 5]) p.dot(...R([[x + i * u, y + j * u]])[0], 1.5 * u, "#7a7290");
    p.dot(x - s * 9 * u, y + 6 * u, 5.4 * u);
  }
};
/** lupa delante de un ojo: el ojo se ve enorme y recorre la escena; mango hasta la mano de la barbilla */
const lupa = (p: Pen, cx: number, hc: number, u: number, facing: number, t: number, mano: P2) => {
  const s = facing < 0 ? -1 : 1, x = cx + 7 * u * facing + s * 13.5 * u, y = hc - 1 * u, r = 22 * u, m = 7 * u * Math.sin(t * 2.1), n = 3 * u * Math.sin(t * 1.3 + 1);
  p.band([[x + s * 0.72 * r, y + 0.72 * r], [mano[0], mano[1] + 6 * u]], "#6a3a20", 6.6 * u, 1.7 * u, "round");
  p.ell(x, y, r, r, "#e6f6ff", 0);
  p.ell(x, y + 1 * u, 17.5 * u, 15.5 * u, "#ffffff", 2.2 * u);
  p.dot(x + m, y + 1 * u + n, 8.2 * u); p.dot(x + m - 2.8 * u, y - 2 * u + n, 2.5 * u, "#ffffff");
  p.arc(x, y, r, r, 0, 360, 7.4 * u); p.arc(x, y, r, r, 0, 360, 4.2 * u, "#f3c33f");
  conAlfa(p, 0.75, () => p.stroke(curve([x - 13 * u, y - 5 * u], [x - 11 * u, y - 13 * u], [x - 4 * u, y - 15 * u]), 2.4 * u, "#ffffff"));
};
/** cámara de prensa tapando media cara; el flash salta a ratos (`t` = segundos con su desfase) */
const camaraCara = (p: Pen, cx: number, hc: number, u: number, facing: number, t: number, light: number) => {
  const x = cx + 6 * u * facing, y = hc + 1 * u, B = rrect(x - 33 * u, y - 15 * u, x + 33 * u, y + 20 * u, 5 * u);
  p.poly(rrect(x - 14 * u, y - 25 * u, x + 14 * u, y - 11 * u, 3 * u), "#3a3846", 2.4 * u);
  p.shadedFill(B, "#34323f", "#1d1b26", light, 34 * u); p.poly(B, null, 2.6 * u);
  p.poly(rrect(x - 18 * u, y - 41 * u, x + 18 * u, y - 24 * u, 3 * u), "#4a4858", 2.4 * u);
  p.poly(rrect(x - 14 * u, y - 38 * u, x + 14 * u, y - 27 * u, 2 * u), "#fff6d6", 1.2 * u);
  p.ell(x, y + 3 * u, 16.5 * u, 16.5 * u, "#22202b", 2.4 * u); p.ell(x, y + 3 * u, 11.5 * u, 11.5 * u, "#3a5c96", 1.6 * u);
  p.dot(x - 4 * u, y - 1 * u, 3.4 * u, "#cfe6ff"); p.ell(x + 25 * u, y - 8 * u, 4 * u, 3 * u, "#e2362f", 1 * u);
  const k = (t * 0.62) % 1;
  if (k < 0.1) { // fogonazo de cuatro puntas
    const r = (k < 0.05 ? 46 : 30) * u, q: P2[] = [];
    for (let i = 0; i < 16; i++) { const a = (i / 16) * 2 * Math.PI, d = i % 4 === 0 ? r : i % 2 === 0 ? 0.55 * r : 0.26 * r; q.push([x + Math.cos(a) * d, y - 32 * u + Math.sin(a) * d]); }
    p.poly(q, "#ffffff", 0);
  }
};
/** impertinentes de ópera delante de los ojos, con su mango dorado hasta la mano */
const impertinentes = (p: Pen, cx: number, hc: number, u: number, facing: number, mano: P2) => {
  const fx = cx + 7 * u * facing;
  p.band([[fx + 24 * u, hc + 4 * u], mano], "#f3c33f", 3.4 * u, 1.3 * u, "round");
  for (const s of [-1, 1]) {
    conAlfa(p, 0.42, () => p.ell(fx + s * 13.5 * u, hc, 13 * u, 13 * u, "#bfe6ff", 0));
    p.arc(fx + s * 13.5 * u, hc, 13 * u, 13 * u, 0, 360, 5.8 * u); p.arc(fx + s * 13.5 * u, hc, 13 * u, 13 * u, 0, 360, 3.2 * u, "#f3c33f");
    p.stroke([[fx + s * 13.5 * u - 6 * u, hc - 5 * u], [fx + s * 13.5 * u - 2 * u, hc - 8.5 * u]], 2 * u, "#ffffff");
  }
};
/** tarjeta del resplandor de un fantasma: el dibujo de 600 x 1000 con 230 unidades de margen por los lados, 210 por arriba y
 *  115 por abajo, a escala 0,3 (cw x ch píxeles). `w`, `h` = metros; `y` = altura del centro sobre los pies */
const RES_K = 0.3, RES_X = 230, RES_Y = 210, RES_H = 1325;
export const RESPLANDOR = { cw: Math.round((600 + 2 * RES_X) * RES_K), ch: Math.round(RES_H * RES_K), w: (600 + 2 * RES_X) * 0.00216, h: RES_H * 0.00216, y: (975 + RES_Y - RES_H / 2) * 0.00216 };
let resLienzo: HTMLCanvasElement | null = null;
/** resplandor del fantasma: su propia silueta teñida y desenfocada (un borde vivo y un aire más ancho), detrás del cuerpo */
export const fxResplandor = (p: Pen, dibuja: (p: Pen) => void, espejo: boolean, fuerza: number) => {
  const { cw, ch } = RESPLANDOR, cv = (resLienzo ??= document.createElement("canvas"));
  cv.width = cw; cv.height = ch; // también lo borra
  const q = cv.getContext("2d")!;
  if (espejo) q.setTransform(-RES_K, 0, 0, RES_K, cw - RES_X * RES_K, RES_Y * RES_K);
  else q.setTransform(RES_K, 0, 0, RES_K, RES_X * RES_K, RES_Y * RES_K);
  dibuja(new Pen(q));
  q.setTransform(1, 0, 0, 1, 0, 0);
  const g = p.g;
  g.save();
  for (const [col, blur, alfa, n] of [["#5fc8ff", 17, 0.55, 1], ["#8fe0ff", 7, 0.7, 1], ["#d6f6ff", 2.4, 0.8, 2]] as [string, number, number, number][]) {
    q.globalCompositeOperation = "source-in"; q.fillStyle = col; q.fillRect(0, 0, cw, ch);
    g.filter = `blur(${blur}px)`; g.globalAlpha = alfa * fuerza;
    for (let i = 0; i < n; i++) g.drawImage(cv, 0, 0);
  }
  g.restore();
};

// ---------------- bodies ----------------
export type Arms = [P2[], P2[]];
/** held prop; for the hammer the number is the strike 0 (raised) .. 1 (struck) */
export type Prop = null | "icecream" | "shako" | ["hammer", number] | ["mallet", number] | ["sword", number] | "painting" | "painting_hidden" | "letter" | "rifle_offer";

export const BUILD: Record<Build, { a: number; torso: number; legs: number; tw: number }> = {
  adult: { a: 118, torso: 1.1, legs: 1.4, tw: 0.8 },
  stout: { a: 118, torso: 1.15, legs: 1.32, tw: 0.92 },
  kid: { a: 112, torso: 0.85, legs: 1.0, tw: 0.72 },
};

/** [generador] tela de la túnica: dibujo bordado, pliegues, cenefa del bajo y hilo de luz */
const faldon = (p: Pen, o: Outfit, dp: P2[], cx: number, a: number, chin: number, yb: number, HH: number, u: number, light: number) => {
  p.clip(dp, () => {
    if (o.pattern) estampado(p, o.pattern, o.patternCol ?? mix(o.dress!, "#ffffff", 0.24), u, cx, a, chin + 0.66 * HH, yb - (o.trim ? 17 : 6) * u);
    tela(p, o.dress!, u, cx, a, chin + 0.3 * HH, yb, [[-0.78, 0.66], [-0.42, 0.4], [0.02, 0.3], [0.42, 0.44], [0.8, 0.7]]);
    selvaFalda(p, o, cx, a, chin, yb, HH, u);
    corteFalda(p, o, cx, a, chin, yb, HH, u);
    feriaFalda(p, o, cx, a, chin, yb, HH, u);
    if (o.trim) cenefa(p, o.trim, u, cx, a, yb);
  });
  canto(p, dp, o.dress!, light, u);
};

/** [generador] brazo de trazo: curva suave cuando está casi recto y codo redondo cuando se dobla (la curva sola hacía un pico) */
const brazo = (S: P2, E: P2, H: P2): P2[] => {
  const a = curve(S, E, H, 16), v1: P2 = [S[0] - E[0], S[1] - E[1]], v2: P2 = [H[0] - E[0], H[1] - E[1]];
  const l1 = Math.hypot(v1[0], v1[1]) || 1, l2 = Math.hypot(v2[0], v2[1]) || 1;
  const d = (v1[0] * v2[0] + v1[1] * v2[1]) / (l1 * l2), k = clamp((d + 0.4) / 0.6, 0, 1), w = k * k * (3 - 2 * k);
  if (w <= 0) return a;
  const p1 = lerp2(E, S, 0.62), p2 = lerp2(E, H, 0.62), b: P2[] = [];
  for (let i = 0; i <= 16; i++) {
    if (i <= 3) b.push(lerp2(S, p1, i / 3));
    else if (i >= 13) b.push(lerp2(p2, H, (i - 13) / 3));
    else { const q = (i - 3) / 10, s = 1 - q; b.push([s * s * p1[0] + 2 * s * q * E[0] + q * q * p2[0], s * s * p1[1] + 2 * s * q * E[1] + q * q * p2[1]]); }
  }
  return a.map((c, i) => lerp2(c, b[i], w));
};

export type FrontOpts = {
  phase?: number; expr?: Expr; mode?: "march" | "stroll" | "stand" | "sit" | "fall"; look?: number; blink?: boolean | number; lift?: number;
  prop?: Prop; tilt?: number; headTilt?: number; wave?: number;
  /** spear raised overhead for the battle cry, 0 (at the order) .. 1 (up) */
  raise?: number;
  /** canvas angle the key light comes FROM (painted crescent + thick outline side) */
  light?: number; facing?: -1 | 0 | 1; seed?: number;
  /** [generador] apertura de la boca al hablar (0..1) y pose libre de los brazos */
  talk?: number; arms?: ArmPose;
  /** [generador] segundos que lleva sudando (gotas en la cara) */
  sweat?: number;
  /** [generador] tocando el violín: posición del arco (-1..1); objeto en una mano y reloj (s) para lo que ondea */
  violin?: number; objeto?: Objeto; reloj?: number;
  /** [generador] sentado en alto: del asiento a la suela, en cabezas (las piernas cuelgan por delante). Sin él, sentado en el suelo */
  asiento?: number;
  /** [generador] sentado en alto: cuánto se ha levantado ya (0..1) y con cuánta fuerza patalea (0..1) */
  levanta?: number; patalea?: number;
  /** [generador] sin brazos (los pone el dibujo del abrazo) */
  sinBrazos?: boolean;
};

const footStroke = (p: Pen, a: P2, b: P2, w: number, col: string) => {
  if (col !== INK) p.stroke([a, b], w + 3, INK);
  p.stroke([a, b], w, col);
};

export const bodyFront = (p: Pen, o: Outfit, opts: FrontOpts) => {
  const { phase = 0, expr = "neutral", mode = "march", look = 0, blink = false, lift = 60, prop = null, tilt = 0, headTilt = 0, wave,
    light = DEF_LIGHT, facing = 0, seed = 1, raise = 0 } = opts;
  const Bd = BUILD[o.build ?? "adult"], skin = o.skin ?? SKIN, two = Math.PI * 2, lid = lidOf(blink);
  const H = headBlob(seed, Bd.a, facing), W = 2 * H.a, HH = 2 * H.b, u = W / 100;
  const tall = (1 + Bd.torso + Bd.legs) * HH, sole = 975;
  // body bob 5 % (march) / 3 % (stroll) of the height, lowest at contact (phase 0 and 0.5)
  const bob = mode === "march" ? 0.025 * tall * Math.cos(2 * two * phase) : mode === "stroll" ? 0.015 * tall * Math.cos(2 * two * phase) : 0;
  const cuelga = mode === "sit" && opts.asiento ? opts.asiento : 0; // [generador]
  const torsoBot = cuelga ? sole - cuelga * HH + 0.05 * HH : mode === "sit" ? sole - 0.2 * HH : sole - Bd.legs * HH + bob;
  const chin = torsoBot - Bd.torso * HH, hc = chin - H.b, crown = hc - H.b, hipY = torsoBot - 0.12 * HH;
  const thick = thickAngle(light), ow = 5 * u;
  const legCol = mix(o.pants, INK, 0.82), footCol = o.boots;
  const legW = 6.2 * u, footW = 7.8 * u;
  // ---- legs + feet (not rotated) ----
  p.rot = null;
  const calzas: [P2, P2, P2][] = [], lev = clamp(opts.levanta ?? 0, 0, 1), patea = opts.patalea ?? 0; // [generador] calzones, y cuánto se ha levantado ya
  if (cuelga && o.corte?.calzon) {
    for (const side of [-1, 1]) {
      const rl = opts.reloj ?? 0, g = side > 0 ? 1.7 : 0, sw = (3.2 * Math.sin(rl * 3.4 + g + seed) * (cuelga > 1.02 ? 1 : 0) + 15 * patea * Math.sin(rl * 21 + g * 1.85)) * (1 - lev);
      const al = patea * (0.5 + 0.5 * Math.sin(rl * 21 + g * 1.85 + 0.9)) * (1 - lev), px = 300 + side * 22 * u, py = sole - 4 * u;
      const h: P2 = [300 + side * 14 * u, hipY + 0.04 * HH];
      const k = lerp2([300 + side * 41 * u, hipY + (0.21 - 0.05 * al) * HH], [300 + side * 20 * u, 0.5 * (hipY + py)], lev);
      calzas.push([h, k, lerp2([300 + side * 31 * u + sw * u, py - al * 26 * u], [px, py], lev)]);
    }
    cortePiernas(p, o, calzas, u, HH, light, 1 - lev, torsoBot);
  } else if (cuelga) {
    // [generador] piernas de alguien sentado visto de frente: el muslo viene hacia la cámara (corto) y la espinilla cae recta
    for (const side of [-1, 1]) {
      const sw = 3.2 * Math.sin((opts.reloj ?? 0) * 3.4 + (side > 0 ? 1.7 : 0) + seed) * (cuelga > 1.02 ? 1 : 0);
      const h: P2 = [300 + side * 14 * u, hipY + 0.04 * HH], k: P2 = [300 + side * 41 * u, hipY + 0.21 * HH], f: P2 = [300 + side * 31 * u + sw * u, sole - 4 * u];
      p.stroke(curve(h, [300 + side * 36 * u, hipY + 0.05 * HH], k), legW * 1.35, legCol);
      p.dot(k[0], k[1], legW * 0.68, legCol);
      p.stroke([k, f], legW, legCol);
      footStroke(p, [f[0] - side * 3 * u, f[1]], [f[0] + side * 13 * u, f[1] + 0.5 * u], footW, footCol);
    }
  } else if (mode === "sit") {
    for (const side of [-1, 1]) {
      const h: P2 = [300 + side * 15 * u, hipY], k: P2 = [300 + side * 36 * u, hipY + 0.2 * HH], f: P2 = [300 + side * 44 * u, sole - 8 * u];
      p.stroke(curve(h, k, f), legW, legCol);
      footStroke(p, [f[0] - side * 2 * u, f[1]], [f[0] + side * 12 * u, f[1] - 5 * u], footW, footCol);
    }
  } else if (mode === "fall") {
    const legs: [P2, P2, P2][] = [
      [[300 - 15 * u, hipY], [300 - 46 * u, hipY + 0.5 * HH], [300 - 70 * u, hipY + 0.72 * HH]],
      [[300 + 15 * u, hipY], [300 + 50 * u, hipY + 0.45 * HH], [300 + 76 * u, hipY + 0.22 * HH]],
    ];
    legs.forEach(([h, k, f], i) => {
      p.stroke(curve(h, k, f), legW, legCol);
      footStroke(p, f, [f[0] + (i ? 14 : -14) * u, f[1] + (i ? -6 : 4) * u], footW, footCol);
    });
  } else if (o.ghost) {
    // [generador] fantasma: la cola se dibuja con el cuerpo (más abajo), aquí no hay piernas
  } else if (o.dress && !o.cross) {
    for (const side of [-1, 1]) {
      const fx = 300 + side * 12 * u, fy = sole - 4 * u;
      p.stroke([[fx, sole - 0.4 * HH], [fx + side * u, fy]], legW, legCol);
      footStroke(p, [fx - side * 3 * u, fy], [fx + side * 12 * u, fy + u], footW, footCol);
    }
  } else {
    const L = mode === "march" ? lift * 1.25 : mode === "stroll" ? lift * 0.55 : 0;
    for (const [side, ph] of [[-1, 0], [1, 0.5]] as const) {
      const up = Math.max(0, Math.sin(two * (phase + ph))) * L;
      const hx = 300 + side * 15 * u, fx = 300 + side * 22 * u, fy = sole - 4 * u - up;
      const k: P2 = [(hx + fx) / 2 + side * (1.5 * u + up * 0.16), (hipY + fy) / 2 - up * 0.08];
      if (o.corte?.calzon) { calzas.push([[hx, hipY], [k[0], k[1] - 0.04 * HH], [fx, fy]]); continue; }
      p.stroke(curve([hx, hipY], k, [fx, fy]), legW, legCol);
      footStroke(p, [fx - side * 3 * u, fy], [fx + side * 13 * u, fy + 0.5 * u], footW, footCol);
    }
  }
  if (calzas.length && !cuelga) cortePiernas(p, o, calzas, u, HH, light, 0, torsoBot); // [generador]
  // ---- upper body: rotates about the hips (tilt + a small weight-shift sway on every step) ----
  const sway = mode === "march" ? 1.6 * Math.sin(two * phase) : mode === "stroll" ? 1.0 * Math.sin(two * phase) : 0;
  const A = tilt + sway;
  p.rot = A ? [rad(A), 300, hipY] : null;
  const dress = !!o.dress && mode !== "sit" && mode !== "fall";
  const T: Blob = { a: ((Bd.tw / 2) * W) / 1.06, b: 0.5 * (torsoBot - (chin - 0.25 * HH)), nTop: 2.2, nBot: 2.6, egg: o.build === "stout" ? 0.17 : 0.12,
    asym: 0.04 * facing, rot: 0, noise: 0.006, seed: seed + 7 };
  const tcx = 300 + 3 * u * facing, tcy = torsoBot - T.b, tp = blobPts(tcx, tcy, T);
  const sh = (side: number): P2 => [tcx + side * 0.85 * T.a, chin + 0.12 * HH];
  const sa = (side: number): P2 => [tcx + side * (dress ? 0.27 * W : 0.72 * T.a), chin + (dress ? 0.17 : 0.2) * HH];
  const hang = (side: number, fwd: number): [P2, P2, P2] => {
    const S = sa(side), ex = tcx + side * (dress ? 0.57 * W : 1.24 * T.a + 6 * u);
    const hx = ex - side * (dress ? 15 : 9) * u - side * 6 * u * Math.max(0, fwd) + side * 4 * u * Math.max(0, -fwd);
    return [S, [ex, S[1] + 0.4 * HH], [hx, chin + 0.94 * HH - Math.abs(fwd) * 9 * u]];
  };
  const sw = mode === "march" || mode === "stroll" ? Math.sin(two * phase) : 0;
  // rifle at the order: butt by the right hip, held by the hanging right hand, muzzle past the crown
  const rz = clamp(raise, 0, 1);
  const R0: P2 = lerp2([300 + 47 * u, torsoBot + 0.12 * HH], [300 + 62 * u, chin - 0.12 * HH], rz);
  const R1: P2 = o.spear ? lerp2([300 + 62 * u, 46], [300 + 132 * u, 14], rz) : [300 + 64 * u, crown - 0.32 * HH];
  const dosManos = prop === "painting" || prop === "painting_hidden" || prop === "letter" || prop === "rifle_offer"; // [generador] objetos que se sujetan con las dos manos
  const rifle = (!!o.rifle || !!o.spear) && (mode === "march" || mode === "stand" || mode === "stroll") && !opts.arms?.r && !dosManos; // [generador] con pose libre suelta el fusil
  type Arm = { pts: [P2, P2, P2]; front: boolean; cara?: boolean; mano?: "dedo" | "dos" | "palma"; fuera?: number; dedos?: number; sinPuno?: boolean };
  const arms: Arm[] = [];
  if (mode === "sit") for (const side of [-1, 1]) {
    if (side === 1 && Array.isArray(prop)) {
      const S = sh(1), k = clamp(prop[1], 0, 1);
      const E = lerp2([tcx + 1.1 * T.a + 10 * u, S[1] - 0.15 * HH], [tcx + 1.2 * T.a + 10 * u, S[1] + 0.3 * HH], k);
      const Hd = lerp2([tcx + 1.15 * T.a + 14 * u, S[1] - 0.55 * HH], [tcx + 1.45 * T.a + 22 * u, S[1] + 0.35 * HH], k);
      arms.push({ pts: [S, E, Hd], front: true });
    } else if (cuelga) arms.push({ pts: [sh(side), [tcx + side * (1.36 * T.a + 7 * u), sh(side)[1] + 0.42 * HH], [300 + side * 38 * u, hipY + 0.17 * HH]], front: true }); // [generador] manos en las rodillas
    else arms.push({ pts: [sh(side), [tcx + side * (1.1 * T.a + 6 * u), sh(side)[1] + 0.4 * HH], [tcx + side * (1.2 * T.a + 10 * u), torsoBot + 0.04 * HH]], front: false });
  }
  else if (mode === "fall") for (const side of [-1, 1]) arms.push({ pts: [sh(side), [tcx + side * (1.15 * T.a + 12 * u), sh(side)[1] - 0.25 * HH], [tcx + side * (1.3 * T.a + 24 * u), sh(side)[1] - 0.68 * HH]], front: false });
  else if (prop === "painting" || prop === "painting_hidden") {
    // [generador] cuadro sujeto con las dos manos delante del pecho, o abrazado bajo el blusón
    for (const side of [-1, 1] as const) {
      const S = sh(side);
      const Hd: P2 = prop === "painting" ? [tcx + side * 0.84 * T.a, S[1] + 0.62 * HH] : [tcx + side * 0.5 * T.a, S[1] + 0.7 * HH];
      arms.push({ pts: [S, [tcx + side * (1.16 * T.a + 7 * u), S[1] + 0.46 * HH], Hd], front: true });
    }
  }
  else if (prop === "letter" || prop === "rifle_offer") {
    // [generador] carta abierta delante del pecho (leyendo) o el fusil en horizontal, ofrecido con las dos manos
    for (const side of [-1, 1] as const) {
      const S = sh(side);
      const Hd: P2 = prop === "letter" ? [tcx + side * 0.62 * T.a, S[1] + 0.5 * HH] : [tcx + side * 0.78 * T.a, S[1] + 0.66 * HH];
      arms.push({ pts: [S, [tcx + side * (1.14 * T.a + 6 * u), S[1] + 0.44 * HH], Hd], front: true });
    }
  }
  else {
    arms.push({ pts: prop === "shako" ? hang(-1, 0) : hang(-1, -sw), front: false });
    if (rifle) {
      const G = lerp2(R0, R1, 0.1);
      arms.push({ pts: [sh(1), lerp2([tcx + 1.12 * T.a + 5 * u, sh(1)[1] + 0.45 * HH], [tcx + 1.4 * T.a + 14 * u, sh(1)[1] + 0.02 * HH], rz), G], front: false });
    } else if (wave !== undefined) {
      const S = sh(1);
      arms.push({ pts: [S, [tcx + 1.1 * T.a + 10 * u + 3 * u * wave, S[1] - 0.22 * HH], [tcx + 1.18 * T.a + 16 * u + 12 * u * wave, S[1] - 0.6 * HH]], front: false });
    } else if (prop === "icecream") {
      const S = sh(1);
      arms.push({ pts: [S, [tcx + 1.05 * T.a + 4 * u, S[1] + 0.45 * HH], [tcx + 0.5 * T.a, S[1] + 0.4 * HH]], front: true });
    } else if (Array.isArray(prop) && prop[0] === "mallet") { // [generador] mazo de feria a una mano: de encima de la cresta a delante, dentro de la tarjeta
      const S = sh(1), k = clamp(prop[1], 0, 1);
      arms.push({ pts: [S, lerp2([S[0] + 82, S[1] - 40], [S[0] + 74, S[1] + 74], k), lerp2([S[0] + 74, S[1] - 178], [S[0] + 16, S[1] + 118], k)], front: true });
    } else if (Array.isArray(prop)) {
      const S = sh(1), k = clamp(prop[1], 0, 1);
      const E = lerp2([tcx + 1.1 * T.a + 10 * u, S[1] - 0.15 * HH], [tcx + 1.2 * T.a + 10 * u, S[1] + 0.3 * HH], k);
      const Hd = lerp2([tcx + 1.15 * T.a + 14 * u, S[1] - 0.55 * HH], [tcx + 1.45 * T.a + 22 * u, S[1] + 0.35 * HH], k);
      arms.push({ pts: [S, E, Hd], front: true });
    } else arms.push({ pts: hang(1, sw), front: false });
  }
  const vio = opts.violin !== undefined && mode !== "fall"; // [generador] violín bajo la barbilla (a la derecha de la pantalla) y arco
  const vQ: P2 = [300 + 21 * u, chin - 1 * u], vA = rad(30), vL = 258, bA = rad(-43), bL = 238;
  const vC: P2 = [vQ[0] + 70 * Math.cos(vA) + 4 * Math.sin(vA), vQ[1] + 70 * Math.sin(vA) - 4 * Math.cos(vA)]; // donde el arco toca las cuerdas
  const vM: P2 = vio ? [vC[0] - Math.cos(bA) * (118 + 52 * opts.violin!), vC[1] - Math.sin(bA) * (118 + 52 * opts.violin!)] : [0, 0];
  if (vio) {
    arms.length = 0;
    const N: P2 = [vQ[0] + 200 * Math.cos(vA) - 5 * Math.sin(vA), vQ[1] + 200 * Math.sin(vA) + 5 * Math.cos(vA)], A1 = sa(-1), A2 = sa(1);
    arms.push({ pts: [A1, [Math.min(A1[0], vM[0]) - 32 * u, Math.max(A1[1], vM[1]) - 2 * u], vM], front: true });
    arms.push({ pts: [A2, [Math.max(A2[0], N[0]) + 2 * u, N[1] + 0.34 * HH], N], front: true });
  }
  if (opts.arms && mode !== "fall" && !dosManos && !vio) { // [generador] pose libre de brazos (acciones de la app: señalar, aplaudir…)
    const L1 = 0.46 * HH, L2 = 0.46 * HH;
    // la tarjeta mide 600 de ancho: la mano entera tiene que caber dentro (al señalar salía cortada por el borde)
    const cabe = (q: P2): P2 => [clamp(q[0], 10.5 * u, 600 - 10.5 * u), q[1]];
    arms.length = 0;
    for (const side of [-1, 1] as const) {
      const ap = side < 0 ? opts.arms.l : opts.arms.r;
      if (!ap) { arms.push({ pts: hang(side, side < 0 ? -sw : sw), front: false }); continue; }
      // el trazo nace dentro del cuerpo (sa) y el codo y la mano se miden desde el hombro de siempre (sh)
      const S = sh(side), a1 = rad(ap[0]), a2 = rad(ap[1]);
      if (ap[2] === "cara" || ap[2] === "menton" || ap[2] === "ojos") { // la mano va encima de la cara: mejilla (susto), barbilla (pensar) u ojos (llorar)
        const larga = !!o.beard && !!o.cross;
        const Hd: P2 = ap[2] === "cara" ? [300 + side * 0.43 * W, hc + 0.4 * H.b] : ap[2] === "ojos" ? [300 + side * 0.27 * W, hc + 0.2 * H.b] : [300 + side * 0.13 * W, chin + (larga ? 0.16 : -0.03) * HH];
        arms.push({ pts: [sa(side), ap[2] === "menton" ? [tcx + side * 0.66 * W, S[1] + 0.46 * HH] : [tcx + side * 0.7 * W, S[1] + 0.14 * HH], Hd], front: false, cara: true });
        continue;
      }
      if (ap[2] === "boca") { // [generador] del cubo de palomitas a la boca
        const k = clamp(ap[0], 0, 1), Hd = lerp2([300 + side * 0.10 * W, chin + 0.44 * HH], [300 + side * 0.11 * W, hc + 0.66 * H.b], k);
        arms.push({ pts: [sa(side), lerp2([tcx + side * 0.80 * W, S[1] + 0.42 * HH], [tcx + side * 0.86 * W, S[1] + 0.24 * HH], k), Hd], front: k < 0.4, cara: k >= 0.4 });
        continue;
      }
      if (ap[2] === "oreja") { // [generador] la palma tapa el oído, con el codo abierto hacia fuera
        const Hd: P2 = [300 + side * 0.5 * W, hc + 0.16 * H.b];
        arms.push({ pts: [sa(side), [tcx + side * 0.99 * W, S[1] - 0.06 * HH], Hd], front: false, cara: true, mano: "palma", fuera: side, dedos: rad(-90 - side * 10) });
        continue;
      }
      if (ap[2] === "tel" || ap[2] === "visera") { // [generador] auricular pegado a la oreja, o la mano en la visera (saludo militar)
        const Hd: P2 = ap[2] === "tel" ? [300 + side * 0.47 * W, hc + 0.34 * H.b] : [300 + side * 0.4 * W, hc - 0.36 * H.b];
        arms.push({ pts: [sa(side), [tcx + side * (ap[2] === "tel" ? 0.86 : 1.02) * W, S[1] + (ap[2] === "tel" ? 0.24 : 0.0) * HH], Hd], front: false, cara: true, ...(ap[2] === "visera" ? { mano: "palma" as const, fuera: side, dedos: rad(side > 0 ? -166 : -14) } : {}) });
        continue;
      }
      if (ap[2] === "nariz") { // [generador] pellizca la nariz, con el codo en alto
        const Hd: P2 = [300 + (facing || 0) * 0.075 * W + side * 0.03 * W, hc + 0.19 * H.b];
        arms.push({ pts: [sa(side), [tcx + side * 0.84 * W, S[1] + 0.02 * HH], Hd], front: false, cara: true });
        continue;
      }
      if (ap[2] === "cruz") { // brazos cruzados delante del pecho
        arms.push({ pts: [sa(side), [tcx + side * 0.6 * W, S[1] + 0.34 * HH], [tcx - side * 0.24 * W, S[1] + (side < 0 ? 0.2 : 0.33) * HH]], front: true, sinPuno: true });
        continue;
      }
      if (ap[2] === "punto") { // la mano va a un sitio exacto (cogerse de la mano): codo hacia abajo; si no llega, el brazo se estira
        const A0 = sa(side), H0 = rotAbout(cabe([ap[0], ap[1]]), -rad(A), [300, hipY]);
        const dx = H0[0] - A0[0], dy = H0[1] - A0[1], d = Math.hypot(dx, dy) || 1, L = Math.max(L1, d * 0.502), h = Math.sqrt(Math.max(0, L * L - (d * d) / 4));
        const s = dx < 0 ? -1 : 1; // perpendicular que mira al suelo
        arms.push({ pts: [A0, [A0[0] + dx / 2 - (s * dy * h) / d, A0[1] + dy / 2 + (s * dx * h) / d], H0], front: false, fuera: side });
        continue;
      }
      const E: P2 = [S[0] + side * L1 * Math.sin(a1), S[1] + L1 * Math.cos(a1)];
      const mano = ap[2] === "dedo" || ap[2] === "dos" || ap[2] === "palma" ? ap[2] : undefined, encima = !!mano || ap[2] === "encima";
      arms.push({ pts: [sa(side), E, cabe([E[0] + side * L2 * Math.sin(a2), E[1] + L2 * Math.cos(a2)])], front: !!ap[2] && !encima, cara: encima, mano, fuera: side });
    }
  }
  if (opts.sinBrazos) arms.length = 0; // [generador]
  const drawArm = (a: Arm) => {
    p.stroke(brazo(a.pts[0], a.pts[1], a.pts[2]), 6.4 * u); // trazo negro por delante del cuerpo, como la referencia
    if (o.frac && !a.sinPuno) { // [generador] puño vuelto de la casaca: se abre hacia la mano, con galón, botón y volante de encaje
      const [, E, M] = a.pts, l = Math.hypot(M[0] - E[0], M[1] - E[1]) || 1, dx = (M[0] - E[0]) / l, dy = (M[1] - E[1]) / l;
      const q = (d: number, s = 0): P2 => [M[0] - (dx * d + dy * s) * u, M[1] - (dy * d - dx * s) * u];
      const ondas: P2[] = [];
      for (let i = 0; i <= 32; i++) { const k = i / 32; ondas.push(q(6.6 - 2.8 * Math.abs(Math.sin(k * 4 * Math.PI)), (2 * k - 1) * 7.6)); }
      p.poly([q(15, -5.6), ...ondas, q(15, 5.6)], "#ffffff", 1.9 * u);
      for (const s of [-3.8, 0, 3.8]) p.stroke([q(13, s * 0.85), q(7.4, s)], 0.8 * u, "#b7b1cf");
      const pano = [q(29, -5.4), q(12.2, -8.8), q(12.2, 8.8), q(29, 5.4)];
      p.poly(pano, o.jacket, 0);
      p.clip(pano, () => {
        p.poly([q(29, 1.6), q(12, 3.4), q(12, 9), q(29, 6)], mul(o.jacket, SH_CLOTH), 0);
        p.band([q(14.6, -12), q(14.6, 12)], o.frac!, 2.8 * u, 0.9 * u);
      });
      p.poly(pano, null, 2 * u);
      const [bx, by] = q(22.4);
      p.dot(bx, by, 3.1 * u);
      p.dot(bx, by, 2.1 * u, o.frac);
    }
    if (o.gloves) { p.dot(a.pts[2][0], a.pts[2][1], 8.2 * u); p.dot(a.pts[2][0], a.pts[2][1], 6.2 * u, o.gloves); }
    else p.dot(a.pts[2][0], a.pts[2][1], (a.mano === "palma" ? 7.4 : 6.4) * u);
    if (a.mano) { // índice en alto o palma abierta con sus dedos
      const [, E, M] = a.pts, dir = a.dedos ?? Math.atan2(M[1] - E[1], M[0] - E[0]);
      const dedo = (gir: number, l: number, w: number) => { const q = dir + rad(gir) * (a.fuera ?? 1); p.stroke([M, [M[0] + l * u * Math.cos(q), M[1] + l * u * Math.sin(q)]], w * u); };
      if (a.mano === "dedo") { dedo(0, 17, 5); dedo(-62, 9.5, 4.4); }
      else if (a.mano === "dos") { dedo(-19, 27, 6.6); dedo(17, 27, 6.6); dedo(-76, 10, 5); }
      else { for (const g of [-26, -9, 8, 25]) dedo(g, 16.5, 4.2); dedo(-72, 12.5, 4.4); }
    }
  };
  // behind the body: rifle, sword, arms
  if (rifle && o.spear) {
    p.band([R0, R1], "#8a5a34", 3.8 * u, 1.3 * u, "round");
    const [x, y] = R1, dx = (R1[0] - R0[0]) / Math.hypot(R1[0] - R0[0], R1[1] - R0[1]);
    p.poly([[x - 6 * u, y + 16 * u], [x + dx * 40, y - 24 * u], [x + 6 * u, y + 16 * u], [x, y + 22 * u]], "#d9a441", 1.6 * u);
  } else if (rifle) {
    p.band([R0, R1], "#7a4b2a", 5 * u, 1.5 * u, "round");
    p.band([lerp2(R0, R1, 0.6), R1], "#8d949c", 2.4 * u, 1.2 * u, "round");
  }
  if (o.cape && o.corte && mode !== "sit" && mode !== "fall") { // [generador] manto de rey: abre en campana hasta el suelo, con el canto de armiño
    const S0 = sh(-1), S1 = sh(1), a = T.a, yb = sole - 0.13 * HH, g = 3 * u * Math.sin(2 * Math.PI * phase);
    const cp = suave([[S0[0] - 6 * u, S0[1] - 4 * u], [tcx, S0[1] - 10 * u], [S1[0] + 6 * u, S1[1] - 4 * u], [tcx + 1.32 * a, S1[1] + 0.34 * (yb - S1[1])], [tcx + 1.62 * a + g, S1[1] + 0.72 * (yb - S1[1])], [tcx + 1.86 * a + g, yb - 8 * u],
      [tcx + 1.2 * a, yb + 7 * u], [tcx + 0.5 * a, yb - 2 * u], [tcx - 0.2 * a, yb + 8 * u], [tcx - 1.0 * a, yb + 1 * u], [tcx - 1.86 * a - g, yb - 5 * u], [tcx - 1.62 * a - g, S0[1] + 0.72 * (yb - S0[1])], [tcx - 1.32 * a, S0[1] + 0.34 * (yb - S0[1])]], true, 7);
    p.gradFill(cp, o.cape, mul(o.cape, SH_CLOTH), light);
    p.clip(cp, () => {
      tela(p, o.cape!, u, tcx, 1.8 * a, S0[1], yb, [[-0.9, 0.7], [-0.62, 0.5], [-0.24, 0.16], [0.18, 0.2], [0.58, 0.56], [0.88, 0.8]]);
      const borde = [...cp, cp[0]];
      p.stroke(borde, 40 * u);
      p.stroke(borde, 33 * u, "#fbf6ee");
      // colitas negras del armiño, a pasos iguales por el canto
      let d = 0;
      for (let i = 1; i < borde.length; i++) {
        d += Math.hypot(borde[i][0] - borde[i - 1][0], borde[i][1] - borde[i - 1][1]);
        if (d < 34 * u) continue;
        d = 0;
        const [x, y] = borde[i], kx = (tcx - x) * 0.0 + Math.sign(tcx - x) * 8 * u;
        if (Math.abs(x - tcx) < 0.9 * a && y < S0[1] + 30 * u) continue;
        const bajo = y > yb - 14 * u;
        p.stroke([[x + (bajo ? 0 : kx), y - (bajo ? 13 * u : 0)], [x + (bajo ? 1.5 * u : kx * 1.1), y - (bajo ? 4 * u : -8 * u)]], 4.4 * u);
      }
    });
    canto(p, cp, o.cape, light, u);
    p.inkRing(cp, ow, thick);
  } else if (o.cape && mode !== "sit" && mode !== "fall") {
    const S0 = sh(-1), S1 = sh(1), cp: P2[] = [[S0[0] - 8 * u, S0[1] - 4 * u], [S1[0] + 8 * u, S1[1] - 4 * u],
      ...([[1.55, 0.32], [0.4, 0.22], [-0.5, 0.26], [-1.6, 0.34]] as P2[]).map(([kx, ky]): P2 => [tcx + kx * T.a, sole - (ky + (o.lamellar ? 0.5 : 0)) * HH])];
    p.gradFill(cp, o.cape, mul(o.cape, SH_CLOTH), light);
    const yc = Math.max(cp[2][1], cp[5][1]);
    p.clip(cp, () => {
      tela(p, o.cape!, u, tcx, 1.62 * T.a, cp[0][1], yc, [[-0.86, 0.82], [-0.6, 0.6], [-0.22, 0.16], [0.16, 0.18], [0.56, 0.6], [0.84, 0.84]]);
      p.stroke(cp.slice(2).map(([x, y]) => [x, y - 8.5 * u] as P2), 5.2 * u);
      p.stroke(cp.slice(2).map(([x, y]) => [x, y - 8.5 * u] as P2), 3 * u, "#e2b03c");
    });
    canto(p, cp, o.cape, light, u);
    p.inkRing(cp, ow, thick);
  }
  if (o.sword && mode !== "sit") {
    const s0: P2 = [tcx - 0.75 * T.a, torsoBot - 0.2 * HH];
    p.band([s0, [s0[0] - Math.sin(rad(25)) * 0.8 * HH, s0[1] + Math.cos(rad(25)) * 0.8 * HH]], "#c9ccd2", 3 * u, 1.2 * u, "round");
  }
  if (o.shield && arms[0] && !arms[0].front && !arms[0].cara) drawArm(arms[0]);
  if (o.ghost) colaFantasma(p, o, 300, T.a, torsoBot - 0.24 * HH, 962, HH, u, phase, light, ow, thick); // [generador]
  if (o.frac) faldones(p, o, tcx, T.a, torsoBot, HH, u, light, ow, 2 * Math.PI * phase, cuelga && o.corte ? suave01((lev - 0.5) / 0.45) : 1); // [generador] sentado, los faldones quedan debajo; al levantarse van cayendo
  // torso / dress: shaded fill -> clothing clipped to it -> thick-thin ink ring
  if (dress) {
    const hem = (o.cross ? 0.8 : 0.35) * HH; // [generador] la túnica cruzada acaba por la rodilla: se ven las piernas
    const D: Blob = { a: 0.5 * W * 0.98, b: 0.5 * ((sole - hem) - (chin - 0.2 * HH)), nTop: 2.0, nBot: 3.0, egg: 0.35, asym: 0.03 * facing, rot: 0, noise: 0.006, seed: seed + 9 };
    const dp = blobPts(300, sole - hem - D.b, D);
    p.gradFill(dp, o.dress!, mul(o.dress!, SH_CLOTH), light);
    faldon(p, o, dp, 300, D.a, chin, sole - hem, HH, u, light);
    p.inkRing(dp, ow, thick);
    const Sw: Blob = { a: 0.37 * W, b: 0.3 * HH, nTop: 2.2, nBot: 2.4, egg: 0.1, asym: 0, rot: 0, noise: 0.006, seed: seed + 8 };
    const sp = blobPts(300, chin + 0.12 * HH, Sw);
    p.gradFill(sp, o.jacket, mul(o.jacket, SH_CLOTH), light);
    p.clip(sp, () => tela(p, o.jacket, u, 300, Sw.a, chin - 0.1 * HH, chin + 0.42 * HH, [[-0.72, 0.5], [0.72, 0.5]]));
    if (o.selva) p.clip(sp, () => { selvaTorso(p, o, 300, Sw.a, chin, chin + 0.42 * HH, HH, u, light); selvaPeto(p, o, 300, Sw.a, chin, HH, u); });
    if (o.corte) p.clip(sp, () => corteTorso(p, o, 300, Sw.a, chin, chin + 0.42 * HH, HH, u, light));
    if (o.feria) p.clip(sp, () => feriaTorso(p, o, 300, Sw.a, chin, chin + 0.42 * HH, HH, u, light));
    if (o.pajarera) p.clip(sp, () => pajareraTorso(p, o, 300, Sw.a, chin, chin + 0.42 * HH, HH, u, light));
    if (o.atraco) p.clip(sp, () => atracoTorso(p, o, 300, Sw.a, chin, chin + 0.42 * HH, HH, u, light));
    canto(p, sp, o.jacket, light, u);
    p.inkRing(sp, ow * 0.9, thick);
    if (o.cross) { // [generador] túnica cruzada (la tira de arriba baja del hombro derecho de la pantalla) y faja con cabo
      const c = o.cross;
      p.clip(sp, () => {
        p.poly([[300 - 0.16 * W, chin - 0.12 * HH], [300 + 0.16 * W, chin - 0.12 * HH], [300, chin + 0.2 * HH]], mix(c, "#ffffff", 0.6), 0);
        const hilo = mix(o.trim ?? o.jacket, INK, 0.25);
        for (const s of [-1, 1]) {
          const a0: P2 = [300 + s * 0.3 * W, chin - 0.14 * HH], b0: P2 = [300 - s * 0.17 * W, chin + 0.37 * HH];
          p.band([a0, b0], c, 9 * u, 1.5 * u);
          for (const d of [-2.6, 2.6]) p.stroke([[a0[0] + d * u, a0[1]], [b0[0] + d * u, b0[1]]], 1.1 * u, hilo);
        }
      });
    }
    if (o.sash) {
      const y = chin + 0.4 * HH, som = shade(o.sash, 0.68);
      p.clip(dp, () => {
        p.band([[300 - 0.6 * W, y], [300 + 0.6 * W, y]], o.sash!, 0.13 * HH, 1.7 * u);
        for (const d of [-0.026, 0.03]) p.stroke([[300 - 0.6 * W, y + d * HH - 1 * u], [300, y + d * HH + 1 * u], [300 + 0.6 * W, y + d * HH - 1 * u]], 1.1 * u, som);
        conAlfa(p, 0.55, () => p.stroke([[300 - 0.6 * W, y - 0.05 * HH], [300 + 0.6 * W, y - 0.05 * HH]], 1.3 * u, mix(o.sash!, "#ffffff", 0.6)));
      });
      const cabo = (x: number, dx: number, l: number) => { // cabo de la faja con pliegue y flecos
        p.poly([[x - 6 * u, y], [x + 6 * u, y], [x + 7.5 * u + dx, y + l * HH], [x - 6 * u + dx, y + (l + 0.02) * HH]], o.sash!, 1.6 * u);
        p.stroke([[x, y + 7 * u], [x + 0.9 * dx + 1.5 * u, y + (l - 0.06) * HH]], 1.2 * u, som);
        for (const k of [-4, 0, 4]) p.stroke([[x + dx + k * u, y + l * HH], [x + dx + k * 1.15 * u, y + (l + 0.05) * HH]], 1.3 * u, som);
      };
      cabo(300 + 6 * u, 7 * u, 0.42);
      cabo(300 - 3 * u, -2 * u, 0.56);
      p.ell(300, y, 8.5 * u, 7 * u, mix(o.sash, "#ffffff", 0.22), 1.7 * u);
      p.stroke([[300 - 3 * u, y - 3.5 * u], [300 + 1 * u, y], [300 - 2 * u, y + 3.5 * u]], 1.2 * u, som);
      if (o.pendant) { // anilla de jade con su borla, colgada de la faja
        const x = 300 + 0.25 * W, yp = y + 0.17 * HH;
        p.stroke([[x, y + 0.05 * HH], [x, yp]], 1.8 * u);
        p.stroke([[x, yp + 6 * u], [x, yp + 0.24 * HH]], 6.6 * u);
        p.stroke([[x, yp + 7 * u], [x, yp + 0.235 * HH]], 4 * u, "#c8322c");
        p.arc(x, yp + 3 * u, 5.4 * u, 5.4 * u, 0, 360, 6.2 * u);
        p.arc(x, yp + 3 * u, 5.4 * u, 5.4 * u, 0, 360, 3.4 * u, o.pendant);
        p.stroke([[x - 3.4 * u, yp + 13 * u], [x + 3.4 * u, yp + 13 * u]], 2 * u, "#e8c45a");
      }
    }
    if (o.necklace) for (let k = 0; k <= 8; k++) {
      const t = k / 8, nx = 300 + (t - 0.5) * 0.5 * W, ny = chin + 0.04 * HH + Math.sin(t * Math.PI) * 0.09 * HH;
      p.dot(nx, ny, 3.4 * u, INK); p.dot(nx, ny, 2.6 * u, o.necklace);
    }
  } else {
    p.gradFill(tp, o.jacket, mul(o.jacket, SH_CLOTH), light);
    p.clip(tp, () => {
      if (!o.lamellar) tela(p, o.jacket, u, tcx, T.a, chin - 0.1 * HH, torsoBot, [[-0.74, 0.42], [-0.42, 0.2], [0.46, 0.22], [0.76, 0.46]]);
      // [generador] detalle de vestuario
      const sgn = facing || 1, cx = tcx + 4 * u * facing, y0 = chin - 0.06 * HH, yv = chin + 0.34 * HH, cw = 0.34 * T.a;
      if (o.apron) {
        p.poly([[cx - 0.78 * T.a, chin + 0.42 * HH], [cx + 0.78 * T.a, chin + 0.42 * HH], [cx + 0.95 * T.a, torsoBot + 0.2 * HH], [cx - 0.95 * T.a, torsoBot + 0.2 * HH]], o.apron, 1.6 * u);
        p.band([[cx - 1.3 * T.a, chin + 0.44 * HH], [cx + 1.3 * T.a, chin + 0.44 * HH]], o.apron, 3.2 * u, 1.4 * u);
      }
      if (o.collar) {
        p.poly([[cx - cw, y0], [cx + cw, y0], [cx, yv]], o.collar, 1.4 * u);
        if (o.tie) {
          p.poly([[cx - 0.07 * T.a, chin + 0.02 * HH], [cx + 0.07 * T.a, chin + 0.02 * HH], [cx + 0.05 * T.a, chin + 0.09 * HH], [cx - 0.05 * T.a, chin + 0.09 * HH]], o.tie, 1.2 * u);
          p.poly([[cx - 0.05 * T.a, chin + 0.09 * HH], [cx + 0.05 * T.a, chin + 0.09 * HH], [cx + 0.11 * T.a, yv + 0.02 * HH], [cx, yv + 0.12 * HH], [cx - 0.11 * T.a, yv + 0.02 * HH]], o.tie, 1.3 * u);
        }
        for (const sd of [-1, 1]) p.poly([[cx + sd * cw, y0], [cx + sd * 0.04 * T.a, chin + 0.05 * HH], [cx + sd * 0.4 * T.a, chin + 0.13 * HH]], o.collar, 1.3 * u);
        if (o.bow) {
          const by = chin + 0.07 * HH;
          for (const sd of [-1, 1]) p.poly([[cx, by], [cx + sd * 0.24 * T.a, by - 0.055 * HH], [cx + sd * 0.24 * T.a, by + 0.055 * HH]], o.bow, 1.4 * u);
          p.dot(cx, by, 3.2 * u, INK); p.dot(cx, by, 2.4 * u, o.bow);
        }
        if (o.lapels) for (const sd of [-1, 1])
          p.poly([[cx + sd * cw, y0], [cx + sd * 0.06 * T.a, yv + 0.03 * HH], [cx + sd * 0.5 * T.a, chin + 0.24 * HH], [cx + sd * 0.62 * T.a, chin + 0.02 * HH]], mul(o.jacket, [0.82, 0.82, 0.86]), 1.5 * u);
      }
      if (o.scarf) {
        p.band([[cx - 0.7 * T.a, chin + 0.03 * HH], [cx + 0.7 * T.a, chin + 0.03 * HH]], o.scarf, 0.11 * HH, 1.6 * u);
        p.poly([[cx + 0.22 * T.a, chin + 0.05 * HH], [cx + 0.42 * T.a, chin + 0.05 * HH], [cx + 0.38 * T.a, chin + 0.42 * HH], [cx + 0.18 * T.a, chin + 0.4 * HH]], o.scarf, 1.5 * u);
      }
      if (o.pocket) {
        const px = cx - sgn * 0.5 * T.a, py = chin + 0.3 * HH;
        p.poly([[px - 0.13 * T.a, py - 0.05 * HH], [px - 0.02 * T.a, py - 0.11 * HH], [px + 0.06 * T.a, py - 0.05 * HH], [px + 0.13 * T.a, py - 0.1 * HH], [px + 0.15 * T.a, py]], o.pocket, 1.3 * u);
        p.stroke([[px - 0.2 * T.a, py], [px + 0.2 * T.a, py]], 1.8 * u);
      }
      if (o.badge) {
        const bx = cx - sgn * 0.48 * T.a, by = chin + 0.3 * HH, r = 0.13 * T.a, st: P2[] = [];
        for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + (k * Math.PI) / 5, rr = k % 2 ? r * 0.45 : r; st.push([bx + rr * Math.cos(a), by + rr * Math.sin(a)]); }
        p.poly(st, o.badge, 1.3 * u);
      }
      if (o.belt) {
        for (const s of [-1, 1]) p.band([[tcx - s * 0.75 * T.a, chin - 0.05 * HH], [tcx + s * 0.8 * T.a, torsoBot - 0.1 * HH]], o.belt!, 5.5 * u, 1.8 * u);
        const xc = tcx + 0.025 * T.a, yc = chin - 0.05 * HH + (torsoBot - 0.1 * HH - (chin - 0.05 * HH)) * (0.75 / 1.55);
        p.poly([[xc - 3.5 * u, yc - 3.5 * u], [xc + 3.5 * u, yc - 3.5 * u], [xc + 3.5 * u, yc + 3.5 * u], [xc - 3.5 * u, yc + 3.5 * u]], "#d9dde0", 1.5 * u);
      }
      if (o.lamellar) { // [generador] coraza de láminas: filas de placas cosidas, con hombreras y cinturón
        const L = o.lamellar, n = 6, y0 = chin + 0.1 * HH, y1 = torsoBot + 0.04 * HH, h = (y1 - y0) / n;
        for (let i = 0; i < n; i++) for (let k = -4; k <= 4; k++) {
          const w = 0.27 * T.a, x = tcx + (k + (i % 2 ? 0.5 : 0)) * w;
          p.poly([[x - w / 2, y0 + i * h], [x + w / 2, y0 + i * h], [x + w / 2, y0 + (i + 0.86) * h], [x, y0 + (i + 1.04) * h], [x - w / 2, y0 + (i + 0.86) * h]], (i + k) % 2 ? L : shade(L, 0.86), 1.2 * u);
          conAlfa(p, 0.75, () => p.stroke([[x - 0.32 * w, y0 + (i + 0.7) * h], [x - 0.32 * w, y0 + (i + 0.2) * h], [x + 0.12 * w, y0 + (i + 0.2) * h]], 1.1 * u, mix(L, "#ffffff", 0.6)));
          p.dot(x + 0.24 * w, y0 + (i + 0.26) * h, 1.3 * u, "#7a2a22");
        }
        p.band([[tcx - 1.3 * T.a, torsoBot - 0.36 * HH], [tcx + 1.3 * T.a, torsoBot - 0.36 * HH]], o.jacket, 0.12 * HH, 1.6 * u);
        p.ell(tcx, torsoBot - 0.36 * HH, 7 * u, 6.5 * u, "#e8c45a", 1.6 * u);
        for (const sd of [-1, 1]) p.ell(tcx + sd * 0.95 * T.a, chin + 0.12 * HH, 0.42 * T.a, 0.2 * HH, o.jacket, 1.8 * u);
      }
      if (o.sash) p.band([[tcx - 1.3 * T.a, torsoBot - 0.32 * HH], [tcx + 1.3 * T.a, torsoBot - 0.32 * HH]], o.sash, 0.13 * HH, 1.8 * u);
      ropaExtra(p, o, tcx + 2 * u * facing, T.a, chin, torsoBot, HH, u, light); // [generador]
      selvaTorso(p, o, tcx + 2 * u * facing, T.a, chin, torsoBot, HH, u, light); // [generador]
      corteTorso(p, o, tcx + 2 * u * facing, T.a, chin, torsoBot, HH, u, light); // [generador]
      feriaTorso(p, o, tcx + 2 * u * facing, T.a, chin, torsoBot, HH, u, light); // [generador]
      atracoTorso(p, o, tcx + 2 * u * facing, T.a, chin, torsoBot, HH, u, light); // [generador]
      pajareraTorso(p, o, tcx + 2 * u * facing, T.a, chin, torsoBot, HH, u, light); // [generador]
      for (let i = o.pajarera || o.lamellar || o.frac || o.studs || o.hood || o.vest || o.tux || o.flowers || o.selva?.arnes || o.selva?.medallas || o.selva?.parches || o.selva?.disfraz || o.corte?.corbata || o.corte?.banda || o.feria?.rayas || o.feria?.cuadros || o.feria?.tirantes || o.feria?.cuero || o.feria?.dirndl || o.feria?.marinera || o.atraco?.rayasH || o.atraco?.peto || o.atraco?.chalecop ? 9 : o.collar ? 2 : 0; i < 4; i++) {
        const y = chin + 0.12 * HH + i * 0.2 * HH + (o.collar ? 0.06 * HH : 0);
        if (o.apron && y > chin + 0.4 * HH) continue;
        if (o.sash && Math.abs(y - (torsoBot - 0.32 * HH)) < 0.08 * HH) continue;
        p.dot(tcx + 2 * u * facing, y, 2.2 * u + 0.8 * u, INK); p.dot(tcx + 2 * u * facing, y, 2.2 * u, o.buttons ?? shade(o.jacket, 0.7));
      }
    });
    canto(p, tp, o.lamellar ?? o.jacket, light, u);
    if (o.sash) { const s = facing || 1; p.poly([[tcx + s * 0.55 * T.a, torsoBot - 0.3 * HH], [tcx + s * 0.75 * T.a, torsoBot + 0.05 * HH], [tcx + s * 0.45 * T.a, torsoBot + 0.02 * HH]], o.sash, 1.6 * u); }
    p.inkRing(tp, ow, thick);
    if (o.shield) { // round hoplite shield on the left arm, a Vergina sun on the face
      const r = 0.95 * T.a, sx = tcx - 0.42 * T.a, sy = tcy + 0.05 * T.b, cp: P2[] = [];
      for (let i = 0; i < 56; i++) { const t = (i / 56) * two; cp.push([sx + r * Math.cos(t), sy + r * Math.sin(t)]); }
      p.shadedFill(cp, o.shield, mul(o.shield, SH_CLOTH), light, r);
      p.inkRing(cp, ow, thick);
      p.arc(sx, sy, 0.8 * r, 0.8 * r, 0, 360, 1.6 * u, shade(o.shield, 0.7));
      for (let k = 0; k < 8; k++) { const t = (k / 8) * two; p.stroke([[sx + 0.16 * r * Math.cos(t), sy + 0.16 * r * Math.sin(t)], [sx + 0.55 * r * Math.cos(t), sy + 0.55 * r * Math.sin(t)]], 3 * u, "#f3d57a"); }
      p.dot(sx, sy, 0.15 * r, "#f3d57a");
    }
  }
  // [generador] el cuadro va delante del cuerpo y detrás de las manos
  if (prop === "painting" || prop === "painting_hidden") {
    const S = sh(1), w = 1.72 * T.a, hgt = w * 1.42, cy = S[1] + 0.62 * HH;
    if (prop === "painting") monaLisa(p, tcx, cy, w, hgt, u, ow, thick, light);
    else {
      // bulto rectangular bajo el blusón: esquinas duras, pliegues tirantes y una punta del marco asomando
      const x0 = tcx - 0.98 * T.a, x1 = tcx + 0.98 * T.a, y0 = chin + 0.16 * HH, y1 = y0 + hgt * 0.92;
      const box: P2[] = [[x0, y0 + 6 * u], [x0 + 6 * u, y0], [x1 - 6 * u, y0], [x1, y0 + 6 * u], [x1 + 2 * u, y1 - 4 * u], [x1 - 4 * u, y1], [x0 + 4 * u, y1], [x0 - 2 * u, y1 - 4 * u]];
      p.shadedFill(box, o.jacket, mul(o.jacket, SH_CLOTH), light, w);
      p.inkRing(box, ow, thick);
      // tela tirante: dos arrugas cortas que salen de las esquinas de arriba
      for (const s of [-1, 1]) p.stroke([[tcx + s * 0.9 * T.a, y0 + 5 * u], [tcx + s * 0.55 * T.a, y0 + 0.22 * (y1 - y0)]], 1.8 * u, shade(o.jacket, 0.62));
      const fy = y1 - 2 * u;
      p.poly([[x0 + 3 * u, fy], [x0 + 26 * u, fy], [x0 + 26 * u, fy + 9 * u], [x0 + 3 * u, fy + 9 * u]], "#d6ac4c", 1.8 * u);
      p.poly([[x0 + 3 * u, fy], [x0 + 12 * u, fy], [x0 + 12 * u, fy + 20 * u], [x0 + 3 * u, fy + 20 * u]], "#d6ac4c", 1.8 * u);
    }
  }
  if (prop === "letter") {
    // hoja de papel con renglones escritos a mano, un poco inclinada
    const S = sh(1), w = 1.3 * T.a, hgt = w * 1.28, cy = S[1] + 0.5 * HH - 0.2 * hgt;
    const x0 = tcx - w / 2, x1 = tcx + w / 2, y0 = cy - hgt / 2, y1 = cy + hgt / 2;
    const hoja: P2[] = rotPts([[x0, y0], [x1, y0 + 3 * u], [x1 + 2 * u, y1], [x0 + 1 * u, y1 - 2 * u]], rad(-4), tcx, cy);
    p.shadedFill(hoja, "#f6f0e0", "#d8cdb2", light, w);
    p.inkRing(hoja, ow * 0.8, thick);
    for (let k = 0; k < 6; k++) {
      const yy = y0 + (0.2 + k * 0.12) * hgt, xa = x0 + 0.14 * w, xb = x1 - (k === 5 ? 0.45 : 0.14) * w;
      p.stroke(rotPts([[xa, yy], [xb, yy + 1.5 * u]], rad(-4), tcx, cy), 2 * u, "#6a7a9a");
    }
  } else if (prop === "rifle_offer") {
    // fusil en horizontal: culata de madera a la izquierda, cañón gris a la derecha, correa colgando
    const S = sh(1), yy = S[1] + 0.66 * HH, xa = tcx - 1.55 * T.a, xb = tcx + 1.9 * T.a;
    p.band([[xa, yy + 3 * u], [tcx + 0.35 * T.a, yy]], "#7a4b2a", 9 * u, 1.6 * u, "round");
    p.poly([[xa - 4 * u, yy - 3 * u], [xa + 26 * u, yy - 2 * u], [xa + 22 * u, yy + 16 * u], [xa - 6 * u, yy + 14 * u]], "#6a3f22", 1.6 * u);
    p.band([[tcx + 0.2 * T.a, yy - 1 * u], [xb, yy - 2 * u]], "#8d949c", 4 * u, 1.3 * u, "round");
    p.stroke([[xa + 30 * u, yy + 6 * u], [tcx + 0.1 * T.a, yy + 22 * u], [tcx + 0.9 * T.a, yy + 4 * u]], 2.2 * u, "#5a4a30");
  }
  arms.forEach((a, i) => { if (!a.front && !a.cara && !(o.shield && i === 0)) drawArm(a); });
  selvaHombros(p, o, tcx, T.a, chin, HH, u); // [generador]
  corteHombros(p, o, tcx, T.a, chin, HH, u, light); // [generador]
  feriaHombros(p, o, tcx, T.a, chin, HH, u, light); // [generador]
  corteCorbata(p, o, tcx + 2 * u * facing, chin, HH, u); // [generador]
  if (vio) { violinD(p, vQ, vA, vL, u, light, ow); arcoD(p, vM, bA, bL, u); } // [generador]
  if (opts.objeto && !EN_LA_CARA.has(opts.objeto)) { const m = arms[facing < 0 ? 0 : arms.length - 1]; if (m && !m.cara) objetoMano(p, opts.objeto, m.pts[2][0], m.pts[2][1], u, opts.reloj ?? 0, light, facing < 0 ? -1 : 1); } // [generador]
  // in front of the body: hands holding props
  for (const a of arms) if (a.front) {
    drawArm(a);
    const [hx, hy] = a.pts[2];
    if (prop === "icecream") {
      p.poly([[hx - 8 * u, hy - 12 * u], [hx + 8 * u, hy - 12 * u], [hx, hy + 7 * u]], "#e0a35a", 1.8 * u);
      p.ell(hx, hy - 19 * u, 11 * u, 10 * u, "#f7c6d9", 2.2 * u);
      p.dot(hx, hy, 5.5 * u);
    } else if (Array.isArray(prop) && prop[0] === "sword") {
      const ang = rad(-25 + 60 * clamp(prop[1], 0, 1));
      const Rh = (pts: P2[]) => rotPts(pts, ang, hx, hy);
      p.band(Rh([[hx, hy - 8 * u], [hx, hy - 105 * u]]), "#e3e7ec", 9 * u, 1.8 * u, "butt");
      p.poly(Rh([[hx - 4.5 * u, hy - 105 * u], [hx, hy - 122 * u], [hx + 4.5 * u, hy - 105 * u]]), "#e3e7ec", 1.8 * u);
      p.band(Rh([[hx - 13 * u, hy - 8 * u], [hx + 13 * u, hy - 8 * u]]), "#e8c45a", 4 * u, 1.4 * u, "round");
      p.band(Rh([[hx, hy + 9 * u], [hx, hy - 6 * u]]), "#6b3f22", 4.5 * u, 1.4 * u, "round");
      p.dot(hx, hy, 5.5 * u);
    } else if (Array.isArray(prop) && prop[0] === "mallet") {
      const Rh = (pts: P2[]) => rotPts(pts, rad(-38 + 122 * clamp(prop[1], 0, 1)), hx, hy);
      const y0 = hy - 122;
      p.band(Rh([[hx, hy + 34], [hx, y0]]), "#8a5a34", 19, 5, "round");
      p.poly(Rh([[hx - 66, y0 - 44], [hx + 66, y0 - 44], [hx + 66, y0 + 36], [hx - 66, y0 + 36]]), "#c98a4a", 8);
      p.poly(Rh([[hx - 60, y0 - 38], [hx + 60, y0 - 38], [hx + 60, y0 - 20], [hx - 60, y0 - 20]]), "#e6b274", 0);
      for (const d of [-46, 46]) p.poly(Rh([[hx + d - 9, y0 - 47], [hx + d + 9, y0 - 47], [hx + d + 9, y0 + 39], [hx + d - 9, y0 + 39]]), "#8f96a3", 5);
      p.dot(hx, hy, 5.8 * u);
    } else if (Array.isArray(prop)) {
      const ang = rad(-70 + 105 * clamp(prop[1], 0, 1));
      const Rh = (pts: P2[]) => rotPts(pts, ang, hx, hy);
      p.band(Rh([[hx, hy + 12 * u], [hx, hy - 44 * u]]), "#8a5a34", 5 * u, 1.5 * u, "round");
      p.poly(Rh([[hx - 12 * u, hy - 58 * u], [hx + 20 * u, hy - 58 * u], [hx + 20 * u, hy - 42 * u], [hx - 12 * u, hy - 42 * u]]), "#7d848c", 2.2 * u);
      p.dot(hx, hy, 5.5 * u);
    }
  }
  selvaCintura(p, o, tcx, T.a, torsoBot, HH, u, light); // [generador]
  if (prop === "shako") { // carried by the left hand
    const [hx, hy] = arms[0].pts[2];
    p.poly([[hx - 14 * u, hy + 3 * u], [hx + 14 * u, hy + 3 * u], [hx + 16 * u, hy + 30 * u], [hx - 16 * u, hy + 30 * u]], "#3a3d47", 2.2 * u);
    p.ell(hx, hy + 31 * u, 3.5 * u, 3.5 * u, "#2b7a4b", 1.5 * u);
    p.dot(hx, hy, 5.5 * u);
  }
  // ---- head: rotates with the body, plus its own tilt about the chin ----
  const Ah = A + headTilt, [cpx, cpy] = rotAbout([300, chin], rad(A), [300, hipY]);
  p.rot = Ah ? [rad(Ah), 300, chin, cpx - 300, cpy - chin] : null;
  hatBehind(p, o, H, 300, hc, light, thick, ow, false);
  hairBack(p, o, H, 300, hc, light, thick, ow, false); // [generador]
  capuchaAtras(p, o, H, 300, hc, light, thick, ow, false); // [generador]
  pelucaAtras(p, o, H, 300, hc, light, thick, ow, false, vio || !!o.shield2); // [generador] la coleta, al lado contrario del violín
  earsBehind(p, o, H, 300, hc, light, thick, ow, false); // [generador]
  selvaDetras(p, o, H, 300, hc, light, ow, false); // [generador]
  corteDetras(p, o, H, 300, hc, light, ow, false); // [generador]
  feriaDetras(p, o, H, 300, hc, light, ow, false); // [generador]
  const hp = blobPts(300, hc, H);
  if (o.hair && (o.hat === "greek" || o.hat === "greek_gold")) {
    for (const sx of [-1, 1]) {
      const hb = blobPts(300 + sx * 0.8 * H.a, hc + 0.85 * H.b, { ...H, a: H.a * 0.25, b: H.b * 0.95, nBot: 3, seed: H.seed + 5 + sx });
      p.shadedFill(hb, o.hair, mul(o.hair, SH_FELT), light, H.a * 0.25);
      p.inkRing(hb, ow * 0.85, thick);
    }
  }
  p.shadedFill(hp, skin, mul(skin, shSkin(skin)), light, H.a);
  p.inkRing(hp, ow, thick);
  if (o.beard && o.cross) { // [generador] barba larga de sabio, en punta sobre el pecho
    const bx = 300 + 2 * u * facing, y0 = hc + 0.5 * H.b;
    p.poly([[bx - 0.36 * W, y0 - 0.04 * HH], [bx - 0.3 * W, y0 + 0.24 * HH], [bx - 0.17 * W, y0 + 0.5 * HH], [bx + 0.02 * W, y0 + 0.78 * HH], [bx + 0.17 * W, y0 + 0.5 * HH], [bx + 0.3 * W, y0 + 0.24 * HH], [bx + 0.36 * W, y0 - 0.04 * HH], [bx + 0.16 * W, y0 + 0.03 * HH], [bx, y0 - 0.03 * HH], [bx - 0.16 * W, y0 + 0.03 * HH]], o.beard, ow * 0.85);
    for (const [k, a0, a1, w] of [[-0.26, 0.08, 0.24, 1.5], [-0.17, 0.2, 0.46, 2], [-0.07, 0.3, 0.6, 1.6], [0.03, 0.22, 0.68, 2.1], [0.13, 0.28, 0.54, 1.6], [0.2, 0.14, 0.42, 1.9], [0.28, 0.08, 0.22, 1.4]] as [number, number, number, number][])
      pincel(p, curve([bx + k * W, y0 + a0 * HH], [bx + k * 0.86 * W - 1.5 * u, y0 + ((a0 + a1) / 2) * HH], [bx + k * 0.52 * W + 0.01 * W, y0 + a1 * HH]), w * u, 0.6 * u, mix(o.beard, "#5a5078", 0.42));
  } else if (o.beard) p.ell(300 + 2 * u * facing, hc + 0.88 * H.b, 0.27 * W, 0.2 * HH, o.beard, ow * 0.8);
  barbaCerrada(p, o, hp, H, 300, hc, light, ow, facing); // [generador]
  selvaCara(p, o, hp, H, 300, hc, light, ow, facing, false); // [generador]
  atracoAntifaz(p, o, hp, H, 300, hc, facing, false); // [generador]
  hatOn(p, o, hp, H, 300, hc, light, seed, facing, false);
  hairTop(p, o, H, 300, hc, light, ow); // [generador]
  capuchaDelante(p, o, H, 300, hc, light, ow, false); // [generador]
  pelucaDelante(p, o, H, 300, hc, light, ow, false); // [generador]
  hatGeneric(p, o, H, 300, hc, light, ow, false); // [generador]
  selvaSombrero(p, o, H, 300, hc, light, ow, facing, false); // [generador]
  corteEncima(p, o, H, 300, hc, light, ow, facing, false); // [generador]
  feriaSombrero(p, o, H, 300, hc, light, ow, facing, false, expr); // [generador]
  atracoSombrero(p, o, H, 300, hc, light, ow, facing, false); // [generador]
  pajareraCabeza(p, o, H, 300, hc, ow, facing, false); // [generador]
  const brim = !!o.hat && o.hat !== "hair" && o.hat !== "bonnet" && o.hat !== "cap" && o.hat !== "beanie";
  faceFront(p, 300, hc, W, expr, facing, look, lid, brim, skin, o.moustache, o.build === "stout", opts.talk ?? 0, frente(o), !!opts.sweat, sitioGota(o, false));
  snoutOn(p, o, 300, hc, W, facing, false); // [generador]
  caraExtra(p, o, H, 300, hc, facing, false); // [generador]
  glassesOn(p, o, 300, hc, W, facing, false); // [generador]
  selvaDelante(p, o, H, 300, hc, light, ow, facing, false); // [generador]
  corteCara(p, o, H, 300, hc, facing, false); // [generador]
  feriaCara(p, o, H, 300, hc, facing, false); // [generador]
  atracoCara(p, o, H, 300, hc, false); // [generador]
  if (opts.objeto === "prismaticos") prismaticos(p, 300, hc, u, facing, opts.reloj ?? 0, light); // [generador]
  if (opts.objeto === "impertinentes") impertinentes(p, 300, hc, u, facing, [300 + 0.5 * W, hc + 0.62 * H.b]); // [generador]
  if (opts.objeto === "lupa") lupa(p, 300, hc, u, facing, opts.reloj ?? 0, [300 + (facing < 0 ? -1 : 1) * 0.13 * W, chin - 0.03 * HH]); // [generador]
  if (opts.objeto === "camara") camaraCara(p, 300, hc, u, facing, (opts.reloj ?? 0) + seed * 0.37, light); // [generador]
  if (opts.sweat) sweatOn(p, 300, hc, W, H.b, opts.sweat, false); // [generador]
  p.rot = A ? [rad(A), 300, hipY] : null;
  for (const a of arms) if (a.cara) drawArm(a);
  if (opts.objeto && !EN_LA_CARA.has(opts.objeto)) { const m = arms[facing < 0 ? 0 : arms.length - 1]; if (m?.cara) objetoMano(p, opts.objeto, m.pts[2][0], m.pts[2][1], u, opts.reloj ?? 0, light, facing < 0 ? -1 : 1); } // [generador] con el brazo por encima de la cara (el teléfono en la oreja)
  p.rot = null;
};

export type SideOpts = {
  phase?: number; expr?: Expr; mode?: "march" | "stand" | "swing" | "push"; blink?: boolean | number; stomp?: number; pose?: number;
  /** step length as a multiple of 0.8 m (370 units): matches 1.6 m/s at 2 steps/s; scale by the view's foreshortening */
  stride?: number; light?: number; seed?: number;
  /** push mode: where the hands land at pose 1, in final canvas units (e.g. the swing kid's back) */
  hand?: [number, number];
  /** [generador] apertura de la boca al hablar (0..1) */
  talk?: number;
  /** [generador] segundos que lleva sudando (gotas en la cara) */
  sweat?: number;
  /** [generador] se tapa los oídos mientras anda, u objeto en la mano */
  oidos?: boolean; objeto?: Objeto; reloj?: number;
  /** [generador] de puntillas: las dos manos delante, colgando */
  sigilo?: boolean;
};

/** two-bone leg, knee bending forward (+x) */
const ik = (hip: P2, ank: P2, l1: number, l2: number): P2 => {
  const dx = ank[0] - hip[0], dy = ank[1] - hip[1], d = clamp(Math.hypot(dx, dy), 1, l1 + l2 - 0.01);
  const A = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1)), k = Math.atan2(dy, dx) - A;
  return [hip[0] + l1 * Math.cos(k), hip[1] + l1 * Math.sin(k)];
};

/** hip height of the seated kid in `swing` mode (design units); swingKid seats the torso bottom on the plank */
const SWING_HIP = 733;

/** side view facing screen-right; march footfalls land at phase 0 (near foot) and 0.5 (far foot), like the front view.
 *  The stance foot is planted: it slides back at exactly the walking speed while the hip rises and falls over it. */
export const bodySide = (p: Pen, o: Outfit, opts: SideOpts) => {
  const { phase = 0, expr = "neutral", mode = "march", blink = false, stomp = 1, pose = 0, stride = 1, light = DEF_LIGHT, seed = 1 } = opts;
  const Bd = BUILD[o.build ?? "adult"], skin = o.skin ?? SKIN, two = Math.PI * 2, lid = lidOf(blink);
  const H: Blob = { ...headBlob(seed, Bd.a, 1), asym: 0.12, rot: rad(3 + 3 * (rnd(seed, 7) - 0.5)) };
  const W = 2 * H.a, HH = 2 * H.b, u = W / 100, sole = 975, ankY = sole - 4 * u;
  const thick = thickAngle(light), ow = 5 * u;
  const legLen = (Bd.legs + 0.12) * HH - 4 * u, l1 = legLen / 2, l2 = legLen / 2;
  const nearCol = mix(o.pants, INK, 0.82), farCol = mix(o.pants, INK, 0.7), footCol = o.boots;
  type LegS = { ank: P2; pitch: number; near: boolean };
  const legs: LegS[] = [];
  let hipY = ankY - legLen * 0.995, lean = 0, nearFwd = 0;
  if (mode === "march") {
    const S = 370 * stride, liftH = Math.max(22, 40 + 70 * (stomp - 1));
    const st = (ph: number) => {
      const c = (((phase + ph) % 1) + 1) % 1;
      if (c < 0.5) { const s = c / 0.5; return { x: S / 2 - S * s, h: 0, stance: true, s }; }
      const s = (c - 0.5) / 0.5; // swing: cycloid in world space, so the foot leaves and lands at zero ground speed
      return { x: -S / 2 + S * s - (S / Math.PI) * Math.sin(2 * Math.PI * s), h: liftH * Math.sin(Math.PI * s), stance: false, s };
    };
    const nL = st(0), fL = st(0.5), stance = nL.stance ? nL : fL;
    const Leff = legLen * (1 - 0.035 * Math.sin(Math.PI * stance.s));
    hipY = ankY - Math.sqrt(Math.max(1, Leff * Leff - stance.x * stance.x));
    for (const [L, near] of [[fL, false], [nL, true]] as const)
      legs.push({ ank: [300 + L.x, ankY - L.h], pitch: L.stance ? 0 : rad(35 * Math.sin(Math.PI * L.s) * (1 - 1.6 * L.s)), near });
    lean = 4 + 3 * Math.cos(2 * two * phase); // 7 deg at contact, 1 deg at passing
    nearFwd = nL.x / (S / 2);
  } else if (mode === "push") {
    hipY = ankY - 0.87 * legLen;
    legs.push({ ank: [300 - 0.5 * legLen, ankY], pitch: rad(-8), near: false }, { ank: [300 + 0.32 * legLen, ankY], pitch: 0, near: true });
    lean = 14 * pose;
  } else if (mode === "swing") {
    hipY = SWING_HIP;
    const a = rad(60 * pose);
    for (const [dx, near] of [[-6, false], [0, true]] as const) {
      const knee: P2 = [300 + l1 * 0.98 + dx * u, hipY + 6 * u];
      legs.push({ ank: [knee[0] + l2 * Math.sin(a), knee[1] + l2 * Math.cos(a)], pitch: -a * 0.5, near });
    }
  } else {
    legs.push({ ank: [300 - 4 * u, ankY], pitch: 0, near: false }, { ank: [300 + 4 * u, ankY], pitch: 0, near: true });
  }
  const torsoBot = hipY + 0.12 * HH, chin = torsoBot - Bd.torso * HH, hc = chin - H.b, crown = hc - H.b, hip: P2 = [300, hipY];
  p.rot = null;
  if (o.corte?.calzon && mode !== "swing") cortePiernas(p, o, legs.map((L) => [[300 + (L.near ? 0 : -5 * u), hipY], ik(hip, L.ank, l1, l2), L.ank] as [P2, P2, P2]), u, HH, light, 0, hipY + 0.12 * HH, true); // [generador]
  else for (const L of legs) {
    const knee = mode === "swing" ? ([300 + l1 * 0.98 + (L.near ? 0 : -6 * u), hipY + 6 * u] as P2) : ik(hip, L.ank, l1, l2);
    const hp0: P2 = [300 + (L.near ? 0 : -5 * u), hipY];
    p.stroke([hp0, knee, L.ank], 6.2 * u, L.near ? nearCol : farCol);
    const c = Math.cos(L.pitch), s = Math.sin(L.pitch);
    footStroke(p, [L.ank[0] - 3 * u * c, L.ank[1] - 3 * u * s], [L.ank[0] + 13 * u * c, L.ank[1] + 13 * u * s + 0.5 * u],
      7.5 * u, L.near ? footCol : footCol === INK ? INK : shade(footCol, 0.82));
  }
  // ---- upper body leans about the hip ----
  p.rot = lean ? [rad(lean), 300, hipY] : null;
  const T: Blob = { a: (o.build === "stout" ? 0.36 : 0.31) * W, b: 0.5 * (torsoBot - (chin - 0.25 * HH)), nTop: 2.2, nBot: 2.5, egg: 0.1, asym: 0.06,
    rot: 0, noise: 0.006, seed: seed + 7 };
  const tcx = 300 + 2 * u, tcy = torsoBot - T.b, tp = blobPts(tcx, tcy, T);
  const farArm = mix(o.jacket, INK, 0.82), tunica = !!o.dress && mode !== "swing", larga = tunica && !o.cross;
  const S: P2 = [tcx + 0.05 * T.a, chin + 0.14 * HH], aLen = 0.95 * HH;
  const swingArm = (ang: number): [P2, P2, P2] => {
    const e: P2 = [S[0] + Math.sin(ang) * aLen * 0.5, S[1] + Math.cos(ang) * aLen * 0.5], a2 = ang + rad(16) * Math.sign(ang || 1);
    return [S, e, [e[0] + Math.sin(a2) * aLen * 0.5, e[1] + Math.cos(a2) * aLen * 0.5]];
  };
  const rifle = !!o.rifle && (mode === "march" || mode === "stand");
  const B0: P2 = [tcx + 0.72 * T.a, chin + 0.58 * HH], B1: P2 = [tcx - 0.95 * T.a - 22 * u, crown - 0.4 * HH];
  let near: [P2, P2, P2], far: [P2, P2, P2] | null;
  if (mode === "swing") { near = [S, [S[0] + 12 * u, S[1] - 0.16 * HH], [300 + 6 * u, chin - 0.3 * HH]]; far = [S, [S[0] + 8 * u, S[1] - 0.18 * HH], [300 + 2 * u, chin - 0.36 * HH]]; }
  else if (mode === "push") {
    const reach = 0.55 * HH + 0.45 * HH * pose;
    let hN: P2 = [S[0] + reach, S[1] + 0.06 * HH];
    if (opts.hand) {
      // target is in final canvas units; the arm is drawn inside the lean rotation, so undo it
      const th = -rad(lean), dx = opts.hand[0] - 300, dy = opts.hand[1] - hipY;
      const tg: P2 = [300 + dx * Math.cos(th) - dy * Math.sin(th), hipY + dx * Math.sin(th) + dy * Math.cos(th)];
      hN = [hN[0] + (tg[0] - hN[0]) * pose, hN[1] + (tg[1] - hN[1]) * pose];
    }
    near = [S, [(S[0] + hN[0]) / 2, (S[1] + hN[1]) / 2 + 0.06 * HH], hN];
    far = [S, [(S[0] + hN[0]) / 2 - 4 * u, (S[1] + hN[1]) / 2 - 0.02 * HH], [hN[0] - 6 * u, hN[1] - 0.08 * HH]];
  } else if (rifle) { near = [S, [S[0] - 4 * u, S[1] + 0.42 * HH], B0]; far = mode === "march" ? swingArm(rad(30) * nearFwd) : swingArm(0); }
  else if (opts.sigilo) { // [generador]
    const v = 5 * u * Math.sin(two * phase * 2);
    near = [S, [S[0] + 13 * u, S[1] + 0.27 * HH], [S[0] + 45 * u, S[1] + 0.12 * HH + v]];
    far = [S, [S[0] + 20 * u, S[1] + 0.2 * HH], [S[0] + 58 * u, S[1] - 0.02 * HH - v]];
  }
  else { near = swingArm(rad(-30) * nearFwd); far = mode === "march" ? swingArm(rad(30) * nearFwd) : null; }
  if (far) { p.stroke(curve(far[0], far[1], far[2]), 6.2 * u, farArm); p.dot(far[2][0], far[2][1], 6.2 * u); }
  let falda: P2[] = tp;
  if (tunica) { // [generador] la túnica también baja hasta la rodilla de perfil (antes desaparecía al correr)
    const hem = 0.8 * HH, yb = larga ? sole - 0.33 * HH : sole - hem, D: Blob = { a: 0.45 * W, b: 0.5 * (yb - (chin + 0.1 * HH)), nTop: 2.1, nBot: 3.0, egg: 0.32, asym: 0.05, rot: 0, noise: 0.006, seed: seed + 9 };
    let cxf = 300, dp = blobPts(cxf, yb - D.b, D);
    if (larga) { // vestido largo: hasta los tobillos, y se abre con cada paso (antes de perfil quedaba en una camiseta con las piernas al aire)
      const k = rad(lean), des = (q: P2): P2 => rotAbout(q, -k, [300, hipY]); // el bajo no se inclina con el cuerpo: cuelga
      const xs = legs.map((L) => 300 + ((L.ank[0] - 300) * (yb - hipY)) / Math.max(1, L.ank[1] - hipY));
      const xa = Math.min(300 - 0.33 * W, Math.min(...xs) - 11 * u), xb = Math.max(300 + 0.36 * W, Math.max(...xs) + 13 * u), yc = chin + 0.2 * HH, m = 0.5 * (xa + xb);
      const lado = (x0: number, x1: number): P2[] => { // cae recto desde la cintura y se abre abajo
        const q: P2[] = [];
        for (let i = 0; i <= 14; i++) { const t = i / 14; q.push([x0 + (x1 - x0) * (0.32 * t + 0.68 * t * t), yc + (yb - 9 * u - yc) * t]); }
        return q;
      };
      const der = lado(tcx + 0.92 * T.a, xb), izq = lado(tcx - 0.92 * T.a, xa), bajo: P2[] = [];
      for (let i = 1; i < 16; i++) { const t = i / 16; bajo.push([xb + (xa - xb) * t, yb - 9 * u * (2 * t - 1) ** 4 + 2.2 * u * Math.sin(t * 9 + 2 * Math.PI * phase)]); }
      cxf = m; D.a = 0.5 * (xb - xa);
      dp = [...der, ...bajo, ...izq.reverse()].map(des);
    }
    falda = dp;
    p.gradFill(dp, o.dress!, mul(o.dress!, SH_CLOTH), light);
    faldon(p, o, dp, cxf, D.a, chin, yb, HH, u, light);
    p.inkRing(dp, ow, thick);
  }
  const alto: Blob = { ...T, a: 0.34 * W, b: 0.3 * HH, nBot: 2.4 }, cu = tunica ? blobPts(tcx, chin + 0.12 * HH, alto) : tp;
  p.gradFill(cu, o.jacket, mul(o.jacket, SH_CLOTH), light);
  p.clip(cu, () => {
    if (!o.lamellar) tela(p, o.jacket, u, tcx, T.a, chin - 0.1 * HH, tunica ? chin + 0.42 * HH : torsoBot, [[-0.7, 0.4], [0.3, 0.22]]);
    if (o.belt) p.band([[tcx - 0.65 * T.a, chin - 0.05 * HH], [tcx + 0.75 * T.a, torsoBot - 0.1 * HH]], o.belt!, 5.5 * u, 1.8 * u);
    if (o.sash && !tunica) p.band([[tcx - 1.3 * T.a, torsoBot - 0.32 * HH], [tcx + 1.3 * T.a, torsoBot - 0.32 * HH]], o.sash, 0.13 * HH, 1.8 * u);
    if (o.lamellar) for (let i = 0; i < 6; i++) for (let k = -4; k <= 4; k++) {
      const w = 0.3 * T.a, h = 0.19 * HH, x = tcx + (k + (i % 2 ? 0.5 : 0)) * w, y = chin + 0.1 * HH + i * h;
      p.poly([[x - w / 2, y], [x + w / 2, y], [x + w / 2, y + 0.86 * h], [x, y + 1.04 * h], [x - w / 2, y + 0.86 * h]], (i + k) % 2 ? o.lamellar : shade(o.lamellar, 0.86), 1.2 * u);
    }
    if (o.cross) { p.band([[tcx + 0.95 * T.a, chin - 0.12 * HH], [tcx + 0.1 * T.a, chin + 0.4 * HH]], o.cross, 9 * u, 1.5 * u); p.band([[tcx + 0.1 * T.a, chin - 0.12 * HH], [tcx + 0.85 * T.a, chin + 0.4 * HH]], o.cross, 9 * u, 1.5 * u); }
    ropaExtra(p, o, tcx + 0.5 * T.a, T.a, chin, torsoBot, HH, u, light); // [generador]
    selvaTorso(p, o, tcx + 0.4 * T.a, T.a, chin, tunica ? chin + 0.42 * HH : torsoBot, HH, u, light); // [generador]
    corteTorso(p, o, tcx + 0.4 * T.a, T.a, chin, tunica ? chin + 0.42 * HH : torsoBot, HH, u, light); // [generador]
    feriaTorso(p, o, tcx + 0.4 * T.a, T.a, chin, tunica ? chin + 0.42 * HH : torsoBot, HH, u, light); // [generador]
    atracoTorso(p, o, tcx + 0.4 * T.a, T.a, chin, tunica ? chin + 0.42 * HH : torsoBot, HH, u, light); // [generador]
    pajareraTorso(p, o, tcx + 0.4 * T.a, T.a, chin, tunica ? chin + 0.42 * HH : torsoBot, HH, u, light); // [generador]
    if (tunica) selvaPeto(p, o, tcx + 0.4 * T.a, T.a, chin, HH, u);
    if (!o.dress && !o.lamellar && !o.frac && !o.studs && !o.hood && !o.vest && !o.tux && !o.selva && !o.atraco && !o.pajarera) for (let i = 0; i < 3; i++) { const y = chin + 0.16 * HH + i * 0.24 * HH; p.dot(tcx + 0.8 * T.a, y, 3 * u, INK); p.dot(tcx + 0.8 * T.a, y, 2.2 * u, o.buttons ?? shade(o.jacket, 0.7)); }
  });
  canto(p, cu, o.lamellar ?? o.jacket, light, u);
  p.inkRing(cu, tunica ? ow * 0.9 : ow, thick);
  if (tunica && o.sash) {
    const y = chin + 0.4 * HH, som = shade(o.sash, 0.68);
    p.clip(falda, () => {
      p.band([[300 - 0.7 * W, y], [300 + 0.7 * W, y]], o.sash!, 0.13 * HH, 1.7 * u);
      p.stroke([[300 - 0.7 * W, y + 0.02 * HH], [300 + 0.7 * W, y + 0.02 * HH]], 1.1 * u, som);
    });
    const x = tcx + 0.5 * T.a;
    p.poly([[x - 6 * u, y], [x + 6 * u, y], [x - 2 * u, y + 0.46 * HH], [x - 15 * u, y + 0.42 * HH]], o.sash, 1.6 * u);
    p.ell(x, y, 7.5 * u, 6.5 * u, mix(o.sash, "#ffffff", 0.22), 1.7 * u);
  }
  if (rifle) {
    p.band([B0, B1], "#7a4b2a", 5 * u, 1.5 * u, "round");
    p.band([lerp2(B0, B1, 0.6), B1], "#8d949c", 2.4 * u, 1.2 * u, "round");
  }
  if (!opts.oidos) { // [generador]
    p.stroke(curve(near[0], near[1], near[2]), 6.4 * u); p.dot(near[2][0], near[2][1], 6.4 * u);
    if (opts.objeto && !EN_LA_CARA.has(opts.objeto)) objetoMano(p, opts.objeto, near[2][0], near[2][1], u, opts.reloj ?? 0, light, 1);
  }
  // ---- head ----
  const hx = 300 + 4 * u;
  hatBehind(p, o, H, hx, hc, light, thick, ow, true);
  hairBack(p, o, H, hx, hc, light, thick, ow, true); // [generador]
  capuchaAtras(p, o, H, hx, hc, light, thick, ow, true); // [generador]
  pelucaAtras(p, o, H, hx, hc, light, thick, ow, true); // [generador]
  earsBehind(p, o, H, hx, hc, light, thick, ow, true); // [generador]
  selvaDetras(p, o, H, hx, hc, light, ow, true); // [generador]
  corteHombros(p, o, tcx, 0.8 * T.a, chin, HH, u, light); // [generador]
  corteCorbata(p, o, tcx + 0.5 * T.a, chin, HH, u); // [generador]
  corteDetras(p, o, H, hx, hc, light, ow, true); // [generador]
  feriaDetras(p, o, H, hx, hc, light, ow, true); // [generador]
  const hp = blobPts(hx, hc, H);
  p.shadedFill(hp, skin, mul(skin, shSkin(skin)), light, H.a);
  p.inkRing(hp, ow, thick);
  if (o.beard) p.ell(hx + 22 * u, hc + 0.86 * H.b, 0.2 * W, 0.18 * HH, o.beard, ow * 0.8); // [generador] barba de perfil
  if (o.feria && o.fullBeard) feriaBarbaLado(p, o.fullBeard, skin, hp, H, hx, hc, light, ow); // [generador]
  selvaCara(p, o, hp, H, hx, hc, light, ow, 1, true); // [generador]
  atracoAntifaz(p, o, hp, H, hx, hc, 1, true); // [generador]
  hatOn(p, o, hp, H, hx, hc, light, seed, 1, true);
  hairTop(p, o, H, hx, hc, light, ow, true); // [generador]
  capuchaDelante(p, o, H, hx, hc, light, ow, true); // [generador]
  pelucaDelante(p, o, H, hx, hc, light, ow, true); // [generador]
  hatGeneric(p, o, H, hx, hc, light, ow, true); // [generador]
  selvaSombrero(p, o, H, hx, hc, light, ow, 1, true); // [generador]
  corteEncima(p, o, H, hx, hc, light, ow, 1, true); // [generador]
  feriaSombrero(p, o, H, hx, hc, light, ow, 1, true, expr); // [generador]
  atracoSombrero(p, o, H, hx, hc, light, ow, 1, true); // [generador]
  pajareraCabeza(p, o, H, hx, hc, ow, 1, true); // [generador]
  const brim = !!o.hat && o.hat !== "hair" && o.hat !== "bonnet" && o.hat !== "cap" && o.hat !== "beanie";
  faceSide(p, hx, hc, W, expr, lid, brim, skin, o.moustache, o.build === "stout", opts.talk ?? 0, frente(o), !!opts.sweat, sitioGota(o, true));
  snoutOn(p, o, hx, hc, W, 1, true); // [generador]
  caraExtra(p, o, H, hx, hc, 1, true); // [generador]
  feriaCara(p, o, H, hx, hc, 1, true); // [generador]
  atracoCara(p, o, H, hx, hc, true); // [generador]
  glassesOn(p, o, hx, hc, W, 1, true); // [generador]
  selvaDelante(p, o, H, hx, hc, light, ow, 1, true); // [generador]
  if (opts.sweat) sweatOn(p, hx, hc, W, H.b, opts.sweat, true); // [generador]
  if (opts.oidos) { // [generador] andando con la palma en el oído
    const M: P2 = [hx - 0.15 * W, hc + 0.2 * H.b];
    p.stroke(brazo([S[0] - 6 * u, S[1] + 4 * u], [S[0] - 0.5 * W, S[1] + 0.02 * HH], M), 6.4 * u);
    p.dot(M[0], M[1], 8.4 * u);
    for (const g of [-112, -92, -72, -50]) p.stroke([M, [M[0] + 17 * u * Math.cos(rad(g)), M[1] + 17 * u * Math.sin(rad(g))]], 4.4 * u);
  }
  p.rot = null;
};

/** rope + seat + seated kid on a 700 x 2300 canvas; the pivot is design (350, 20); kid drawn at 0.92 scale */
export const swingKid = (p: Pen, o: Outfit, kick: number, expr: Expr, light = DEF_LIGHT, blink: number = 0) => {
  const rope = 1830, k = 1.1, HH = 2 * headBlob(5, BUILD[o.build ?? "adult"].a, 1).b;
  // two ropes from the pivot to the ends of a wide plank, the kid framed between them: a single rope behind the kid
  // ended at the cap and read as a hanging. Far rope behind the kid, near rope drawn over (clear of the face).
  const seat = rope + 18, x0 = 150, x1 = 550;
  p.line([[350, 20], [x0 + 16, seat + 4]], "#a07a4c", 10);
  p.poly(rrect(x0, seat, x1, seat + 36, 10), "#b5653f", 9);
  const g = p.g;
  g.save();
  g.translate(350 - 300 * k, rope + 18 - (SWING_HIP + 0.12 * HH) * k);
  g.scale(k, k);
  bodySide(new Pen(g), o, { expr, mode: "swing", pose: kick, light, seed: 5, blink });
  g.restore();
  p.line([[350, 20], [x1 - 16, seat + 4]], "#a07a4c", 10);
};

// ---------------- effects ----------------
export const fxNote = (p: Pen, kind: number, col = "#1f2a44") => {
  p.ell(70, 200, 46, 34, col, 8, 0, 360, -20);
  p.stroke([[110, 190], [110, 40]], 14);
  if (kind === 0) p.poly([[110, 40], [170, 70], [170, 110], [110, 82]], col, 8);
  else {
    p.ell(150, 170, 40, 30, col, 8, 0, 360, -20);
    p.stroke([[186, 160], [186, 20]], 14);
    p.poly([[110, 40], [186, 20], [186, 50], [110, 70]], col, 8);
  }
};

/** spark / impact star on a 500 x 500 canvas; t in 0..1 */
export const fxBurst = (p: Pen, t: number, col = "#fff3b0", rays = 10, r0 = 40, r1 = 230) => {
  const c = 250, e = 1 - (1 - t) ** 3;
  for (let i = 0; i < rays; i++) {
    const a = rad((i * 360) / rays + 7 * (i % 2)), ra = r0 + (r1 - r0) * e * (0.75 + 0.25 * (i % 2));
    p.poly([[c + r0 * 0.5 * Math.cos(a + 0.18), c + r0 * 0.5 * Math.sin(a + 0.18)], [c + ra * Math.cos(a), c + ra * Math.sin(a)],
      [c + r0 * 0.5 * Math.cos(a - 0.18), c + r0 * 0.5 * Math.sin(a - 0.18)]], col, Math.max(3, 8 * (1 - t)));
  }
  if (t < 0.5) p.ell(c, c, r0 * (1.4 - t), r0 * (1.4 - t), WHITE, 8);
};

/** water splash crown on an 800 x 800 canvas; t in 0..1 */
export const fxSplash = (p: Pen, t: number) => {
  const c = 400, size = 800, rise = Math.sin(Math.min(1, t * 1.3) * Math.PI);
  const blue = "#bfe8ff", deep = "#6cc0f0";
  if (rise > 0.02) {
    const pts: P2[] = [];
    for (let i = 0; i < 19; i++) {
      const h = (i % 2 ? 260 : 130) * rise * (0.7 + 0.3 * Math.sin(i * 1.7));
      pts.push([c - 330 + (660 * i) / 18, size - 120 - h]);
    }
    p.poly([...pts, [c + 330, size - 90], [c - 330, size - 90]], blue, 10);
    p.ell(c, size - 100, 360, 46, deep, 10);
  }
  for (let i = 0; i < 8; i++) {
    const a = rad(200 + i * 18), d = 120 + 380 * t, y = size - 160 + d * Math.sin(a) + 520 * t * t, r = 26 * (1 - t) + 6;
    if (t > 0.08 && y < size - 40) p.ell(c + d * Math.cos(a), y, r, r * 1.25, blue, 7);
  }
};

/** [generador] nube de pedo de dibujos (640 x 640, sale del centro): bollos verdosos con contorno y volutas, que crecen de golpe,
 *  suben y se deshacen encogiendo. s = semilla */
export const fxPedo = (p: Pen, t: number, s = 0) => {
  const g = p.g, h = (i: number, k: number) => { const v = Math.sin(i * 127.1 + k * 311.7 + s * 74.7) * 43758.5453; return v - Math.floor(v); };
  const sua = (x: number) => { const q = Math.min(1, Math.max(0, x)); return q * q * (3 - 2 * q); };
  const crece = 1 - (1 - Math.min(1, t / 0.3)) ** 3, L: P2[] = [], R: number[] = [];
  const pon = (x: number, y: number, r: number, t0: number) => {
    const q = r * (0.25 + 0.75 * crece) * (1 - sua((t - t0) / (0.99 - t0)));
    if (q > 11) { L.push([320 + x * (0.3 + 0.7 * crece + 0.3 * t), 372 + y * (0.3 + 0.7 * crece + 0.25 * t) - 90 * t]); R.push(q); }
  };
  for (let i = 0; i < 8; i++) { const a = rad(i * 45 + 24 * (h(i, 5) - 0.5)), d = 118 + 34 * h(i, 6); pon(d * Math.cos(a) * 1.16, d * Math.sin(a) * 0.82, 58 + 30 * h(i, 7), 0.36 + 0.3 * h(i, 8)); }
  pon(0, 0, 122, 0.34);
  const bola = (dx: number, dy: number, k: number, mas: number) => { g.beginPath(); L.forEach(([x, y], i) => { const r = R[i] * k + mas; g.moveTo(x + dx * R[i] + r, y + dy * R[i]); g.arc(x + dx * R[i], y + dy * R[i], r, 0, Math.PI * 2); }); };
  bola(0, 0, 1, 9); g.fillStyle = "#3a4a1c"; g.fill();
  bola(0, 0, 1, 0); g.fillStyle = "#93b03a"; g.fill();
  g.save(); g.clip();
  bola(-0.08, -0.18, 0.93, 0); g.fillStyle = "#c4d95c"; g.fill();
  bola(-0.2, -0.36, 0.62, 0); g.fillStyle = "#e6f08e"; g.fill();
  g.restore();
  L.forEach(([x, y], i) => { // volutas
    if (R[i] < 34) return;
    const q: P2[] = [], z = i % 2 ? 1 : -1, r = R[i] * 0.52, a0 = h(i, 11) * 6 + t * 2.4 * z;
    for (let k = 0; k <= 16; k++) { const w = k / 16, a = a0 + z * w * 5.6; q.push([x + r * (1 - 0.8 * w) * Math.cos(a), y + r * (1 - 0.8 * w) * Math.sin(a)]); }
    p.stroke(q, 6.4, "#6f8a28");
  });
};
/** [generador] plumita suelta que cae dando vueltas (160 x 160); con la semilla de 100 en adelante, del color de las palomas: arena, parda, crema, gris, azul, blanca */
export const fxPluma = (p: Pen, t: number, s = 0) => {
  const P = s >= 100 ? ["#e2b777", "#9a7448", "#f6ebd0", "#9fb0dc", "#5f70b4", "#ffffff"] : ["#ffffff", "#ffd23c", "#f2496a", "#4fc0ea"], c = P[Math.floor(s) % P.length], a = rad(-40 + 70 * Math.sin(t * 11 + s * 2.1)), k = 1 - Math.max(0, (t - 0.86) / 0.14);
  const T = (x: number, y: number): P2 => [80 + k * (x * Math.cos(a) - y * Math.sin(a)), 80 + k * (x * Math.sin(a) + y * Math.cos(a))];
  p.poly(suave([T(-52, 6), T(-30, -16), T(8, -22), T(46, -6), T(56, 8), T(20, 18), T(-24, 16)], true, 5), c, 6);
  p.stroke([T(-64, 10), T(-20, 3), T(40, 2)], 4, mix(c, INK, 0.45));
  for (const x of [-18, 4, 26]) p.stroke([T(x, 2), T(x + 13, -12)], 3, mix(c, INK, 0.25));
};
/** [generador] gotas de agua que salpican (300 x 300) */
export const fxGota = (p: Pen, t: number, s = 0) => {
  const h = (i: number, k: number) => { const v = Math.sin(i * 127.1 + k * 311.7 + s * 74.7) * 43758.5453; return v - Math.floor(v); };
  for (let i = 0; i < 9; i++) {
    const a = rad(-162 + i * 18 + 10 * h(i, 1)), v = 190 + 150 * h(i, 2), x = 150 + v * t * Math.cos(a), y = 190 + v * t * Math.sin(a) + 330 * t * t, r = (13 + 8 * h(i, 3)) * (1 - 0.65 * t), g = Math.atan2(v * Math.sin(a) + 660 * t, v * Math.cos(a)) - Math.PI / 2;
    if (r < 3 || y > 286) continue;
    const T = (q: number, w: number): P2 => [x + q * Math.cos(g) - w * Math.sin(g), y + q * Math.sin(g) + w * Math.cos(g)];
    p.poly(suave([T(0, -1.7 * r), T(0.8 * r, 0), T(0, 0.95 * r), T(-0.8 * r, 0)], true, 4), "#8fd6f4", 4);
    p.dot(x - 0.25 * r, y, 0.24 * r, "#ffffff");
  }
};

/** dust puff on a 300 x 300 canvas; t in 0..1 */
export const fxPuff = (p: Pen, t: number) => {
  for (let i = 0; i < 5; i++) {
    const a = rad(160 + i * 55), d = 40 + 70 * t, r = (34 + 20 * (i % 2)) * (1 - 0.6 * t);
    p.ell(150 + d * Math.cos(a), 180 + d * 0.45 * Math.sin(a), r, r * 0.8, `rgba(238,225,205,${(1 - t).toFixed(3)})`, 0);
  }
};

/** [generador] nube de polvo de dibujo animado (512 x 512, el suelo a 430): bollos con contorno, luz arriba y sombra abajo.
 *  Crece de golpe y se deshace encogiendo bollo a bollo, no por transparencia (los círculos grises de fxPuff parecían un
 *  fallo). t 0..1; s = semilla, para que no haya dos iguales */
export const fxNube = (p: Pen, t: number, s = 0) => {
  const g = p.g;
  const h = (i: number, k: number) => { const v = Math.sin(i * 127.1 + k * 311.7 + s * 74.7) * 43758.5453; return v - Math.floor(v); };
  const suave = (x: number) => { const q = Math.min(1, Math.max(0, x)); return q * q * (3 - 2 * q); };
  const crece = 1 - (1 - Math.min(1, t / 0.24)) ** 3;
  const L: P2[] = [], R: number[] = [];
  const pon = (x: number, y: number, r: number, t0: number) => {
    const q = r * (0.35 + 0.65 * crece) * (1 - suave((t - t0) / (0.99 - t0)));
    if (q > 13) { L.push([256 + x * (0.45 + 0.55 * crece + 0.35 * t), 336 + y * (0.45 + 0.55 * crece + 0.3 * t) - 46 * t]); R.push(q); }
  };
  pon(-118, 40, 50 + 12 * h(1, 1), 0.34 + 0.2 * h(1, 2));
  pon(120, 42, 46 + 14 * h(2, 1), 0.3 + 0.2 * h(2, 2));
  for (let i = 0; i < 5; i++) {
    const a = rad(196 + 37 * i + 16 * (h(i, 5) - 0.5)), d = 92 + 26 * h(i, 6);
    pon(d * Math.cos(a), d * Math.sin(a) * 0.95, 52 + 26 * h(i, 7), 0.3 + 0.3 * h(i, 8));
  }
  pon(0, 8, 104, 0.26);
  const bola = (dx: number, dy: number, k: number, mas: number) => {
    g.beginPath();
    L.forEach(([x, y], i) => { const r = R[i] * k + mas; g.moveTo(x + dx * R[i] + r, y + dy * R[i]); g.arc(x + dx * R[i], y + dy * R[i], r, 0, Math.PI * 2); });
  };
  bola(0, 0, 1, 9); g.fillStyle = INK; g.fill();
  bola(0, 0, 1, 0); g.fillStyle = "#c7a878"; g.fill();
  g.save(); g.clip();
  bola(-0.08, -0.2, 0.94, 0); g.fillStyle = "#f3e2bd"; g.fill();
  bola(-0.2, -0.36, 0.66, 0); g.fillStyle = "#fff6df"; g.fill();
  g.restore();
};
/** [generador] estrella de golpe de cómic (500 x 500): tres estrellas de picos una dentro de otra, con su contorno. Sale de
 *  golpe, gira un poco y se encoge. Se pone POR DETRÁS de quien recibe (los rayos negros de fxBurst cruzaban las caras) */
export const fxGolpe = (p: Pen, t: number, s = 0) => {
  const h = (i: number) => { const v = Math.sin(i * 127.1 + s * 74.7) * 43758.5453; return v - Math.floor(v); };
  const crece = 1 - (1 - Math.min(1, t / 0.22)) ** 3, q = Math.max(0, (t - 0.5) / 0.5), k = (0.45 + 0.55 * crece) * (1 - q * q);
  if (k < 0.08) return;
  const n = 12, a0 = h(99) * 360 + 14 * t;
  const est = (e: number, d: number): P2[] => Array.from({ length: n * 2 }, (_, i) => {
    const a = rad(a0 + (i * 180) / n + d), r = (i % 2 ? 128 : 196 + 46 * h(i)) * e * k;
    return [250 + r * Math.cos(a), 250 + r * Math.sin(a)];
  });
  p.poly(est(1, 0), "#ff7a2e", 10);
  p.poly(est(0.74, 3), "#ffd02e", 0);
  p.poly(est(0.46, 8), "#fffbe6", 0);
};
/** [generador] cascote que salta (128 x 128): trocito de azulejo con contorno, dando vueltas */
export const fxCascote = (p: Pen, t: number, s = 0) => {
  const h = (k: number) => { const v = Math.sin(s * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };
  const k = 1 - Math.max(0, (t - 0.72) / 0.28), a0 = h(1) * 6.28 + (h(2) - 0.5) * 22 * Math.min(t, 0.6), n = 5;
  const P2s: P2[] = Array.from({ length: n }, (_, i) => { const a = a0 + (i / n) * Math.PI * 2, r = (20 + 32 * h(i + 3)) * k; return [64 + r * Math.cos(a), 64 + r * Math.sin(a)]; });
  // semillas de 100 en adelante: trocitos de granito (la roca de Treen); por debajo, de azulejo
  if (k > 0.1) p.poly(P2s, (s >= 100 ? ["#cfc5bb", "#a39ba2", "#e2d8c8"] : ["#f0e4c4", "#2f8f5e", "#e8d3a4"])[Math.floor(h(9) * 3)], 11);
};

/** circling stars on a 420 x 210 canvas */
export const fxStars = (p: Pen, t: number) => {
  for (let i = 0; i < 4; i++) {
    const a = t * Math.PI * 2 + (i * Math.PI) / 2, x = 210 + 150 * Math.cos(a), y = 110 + 40 * Math.sin(a), pts: P2[] = [];
    for (let k = 0; k < 10; k++) { const r = k % 2 ? 14 : 34, b = rad(k * 36 - 90); pts.push([x + r * Math.cos(b), y + r * Math.sin(b)]); }
    p.poly(pts, "#ffd84a", 6);
  }
};

/** three jittering strain ticks on a 300 x 300 canvas */
export const fxCreak = (p: Pen, t: number) => {
  const j = 6 * Math.sin(t * 40);
  for (const a of [-30, 0, 30]) {
    const b = rad(a - 90);
    p.stroke([[150 + 70 * Math.cos(b) + j, 230 + 70 * Math.sin(b)], [150 + 100 * Math.cos(b) + 10 + j, 230 + 100 * Math.sin(b)],
      [150 + 130 * Math.cos(b) + j, 230 + 130 * Math.sin(b)]], 10);
  }
};

/** flat water ring (drawn top-down) on a 600 x 600 canvas; t in 0..1 */
export const fxRing = (p: Pen, t: number) => {
  // thin light water rings (white crest, pale blue trailing rings), thinning as they spread
  const g = p.g;
  for (let k = 0; k < 3; k++) {
    const u = t - k * 0.22;
    if (u <= 0 || u >= 1) continue;
    g.beginPath(); g.ellipse(300, 300, 60 + 230 * u, 60 + 230 * u, 0, 0, Math.PI * 2);
    g.strokeStyle = k === 0 ? "#f6fcff" : "#cfe8fa"; g.lineWidth = 9 * (1 - u) + 3; g.stroke();
  }
};

/** text-free sign on a 700 x 520 canvas: "no marching in step on the bridge". A bridge (deck + arch + piers), four
 *  identical pairs of marching legs in the same stride (in step), a bold red X over all of it. */
export const fxSign = (p: Pen) => {
  const g = p.g, RED = "#d42f2f";
  p.poly(rrect(14, 14, 686, 506, 40), "#f6ecd2", 0);
  p.poly(rrect(14, 14, 686, 506, 40), null, 14);
  // bridge: deck, stone arch underneath, two piers
  p.poly(rrect(70, 352, 630, 384, 8), "#8a5a3a", 9);
  g.beginPath(); g.moveTo(112, 470); g.quadraticCurveTo(350, 300, 588, 470);
  g.strokeStyle = INK; g.lineWidth = 16; g.lineCap = "round"; g.stroke();
  for (const x of [88, 612]) p.poly(rrect(x - 16, 384, x + 16, 470, 4), "#8a5a3a", 9);
  // four identical soldiers' legs mid-stride: same leg forward on every one = in step
  for (const x of [150, 278, 406, 534]) {
    p.poly(rrect(x - 30, 150, x + 30, 214, 14), "#357650", 9);                  // coat hem
    p.stroke([[x - 8, 210], [x + 34, 262], [x + 46, 338]], 15, INK);           // front leg
    p.stroke([[x + 6, 210], [x - 12, 274], [x - 36, 336]], 15, INK);           // back leg
    p.poly(rrect(x + 30, 330, x + 74, 350, 9), INK, 0);                          // boots point forward
    p.poly(rrect(x - 52, 328, x - 8, 348, 9), INK, 0);
  }
  // big red X
  for (const [a, b] of [[[96, 70], [604, 452]], [[604, 70], [96, 452]]] as [[number, number], [number, number]][]) {
    p.stroke([a, b], 58, "#ffffff");
    p.stroke([a, b], 42, RED);
  }
};

/** soft cartoon cloud on a 600 x 300 canvas */
export const fxCloud = (p: Pen, seed: number) => {
  const blobs: [number, number, number][] = [[150, 190, 80], [250, 150, 105], [360, 160, 95], [450, 195, 70], [300, 210, 90]];
  for (const [x, y, r] of blobs) p.ell(x + ((seed * 37) % 20) - 10, y, r, r * 0.8, "#ffffff", 0);
  p.ell(300, 235, 230, 40, "#ffffff", 0);
};

/** cast shadow on a 128 x 256 canvas: dark soft contact pool at the feet (y 205) and a softer tail that runs up the
 *  canvas = away from the sun, fading with distance; multiply colour (sRGB-encoded linear ratio), white = no change */
export const fxShadow = (p: Pen, col: string) => {
  const g = p.g;
  g.fillStyle = WHITE; g.fillRect(0, 0, 128, 256);
  g.save(); g.filter = "blur(9px)";
  const lg = g.createLinearGradient(0, 205, 0, 22);
  lg.addColorStop(0, mix(col, WHITE, 0.08)); lg.addColorStop(0.55, mix(col, WHITE, 0.3)); lg.addColorStop(1, mix(col, WHITE, 0.85));
  g.fillStyle = lg;
  g.beginPath(); g.moveTo(40, 205); g.bezierCurveTo(36, 120, 46, 50, 64, 30); g.bezierCurveTo(82, 50, 92, 120, 88, 205); g.closePath(); g.fill();
  g.fillStyle = col; g.beginPath(); g.ellipse(64, 205, 30, 17, 0, 0, Math.PI * 2); g.fill();
  g.restore();
};

/** tight contact shadow right under the feet on a 128 x 128 canvas: dark core, short fall-off (multiply colour) */
export const fxContact = (p: Pen, col: string) => {
  const g = p.g;
  g.fillStyle = WHITE; g.fillRect(0, 0, 128, 128);
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  for (const [r, k] of [[0, 0], [0.32, 0.02], [0.5, 0.22], [0.66, 0.58], [0.82, 0.88], [1, 1]] as const) gr.addColorStop(r, mix(col, WHITE, k));
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
};

/** floating wooden plank, side-on, on a 320 x 110 canvas */
export const fxPlank = (p: Pen) => {
  p.poly(rrect(14, 30, 306, 78, 10), "#a8744a", 9);
  p.line([[40, 46], [150, 44], [270, 50]], "#7d5234", 4);
  p.line([[60, 62], [200, 64], [284, 60]], "#7d5234", 4);
  p.dot(36, 54, 5, INK); p.dot(284, 54, 5, INK);
};

/** floating marching drum (no text) on a 260 x 240 canvas: white shell, red hoops, ink zig-zag cord */
export const fxDrum = (p: Pen) => {
  p.poly(rrect(40, 70, 220, 190, 16), "#f1ece0", 9);
  p.poly(rrect(32, 58, 228, 86, 12), "#c9373a", 8);
  p.poly(rrect(32, 176, 228, 204, 12), "#c9373a", 8);
  p.line([[52, 88], [82, 172], [112, 88], [142, 172], [172, 88], [202, 172]], INK, 6);
  p.ell(130, 58, 98, 18, "#f7f3ea", 8);
};

/** soft ground contact blob on a 128 x 128 canvas, multiply colour (sRGB-encoded linear ratio) in the centre */
export const fxBlob = (p: Pen, col: string) => {
  const g = p.g;
  g.fillStyle = WHITE; g.fillRect(0, 0, 128, 128);
  // soft contact shadow: flat core, then a long smooth (roughly gaussian) fall-off to white = no change
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  for (const [r, k] of [[0, 0], [0.5, 0.04], [0.64, 0.18], [0.76, 0.42], [0.87, 0.72], [0.95, 0.92], [1, 1]] as const) gr.addColorStop(r, mix(col, WHITE, k));
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
};

// ---------------- Alexander short: animals and war machines (side view, facing +x) ----------------
// Wide design space 2000 x 1400, ground (hooves / wheels) at y = 1375.
export const WG = 1375;
type Coat = { coat: string; mane: string; blaze?: boolean; cloth?: string };
const withT = (p: Pen, tx: number, ty: number, s: number, fn: () => void) => { p.g.save(); p.g.translate(tx, ty); p.g.scale(s, s); fn(); p.g.restore(); };
/** horse in profile at x = cx; ph = gallop phase 0..1 (null = standing); returns the saddle point */
export const horse = (p: Pen, c: Coat, cx: number, ph: number | null, rider?: () => void, rear = 0) => {
  const G = WG, dk = shade(c.coat, 0.72), body: P2 = [cx, G - 455];
  if (rear) { p.g.save(); p.g.translate(cx - 200, G - 18); p.g.rotate((-rear * Math.PI) / 180); p.g.translate(-(cx - 200), -(G - 18)); }
  const tuck = Math.min(1, rear / 14);
  const leg = (lx: number, off: number, near: boolean) => {
    if (tuck > 0 && lx > cx) { // front legs folded while rearing
      const hip: P2 = [lx, G - 400], knee: P2 = [lx + 40 + 50 * tuck, G - 250 - 60 * tuck], hoof: P2 = [lx + 10 + 20 * tuck, G - 140 - 120 * tuck];
      p.stroke(curve(hip, knee, hoof), near ? 38 : 34, near ? c.coat : dk);
      p.stroke([[hoof[0] - 10, hoof[1]], [hoof[0] + 16, hoof[1] + 12]], 30, INK);
      return;
    }
    const sw = ph === null ? 0 : Math.sin(2 * Math.PI * (ph + off)), lift = ph === null ? 0 : Math.max(0, Math.cos(2 * Math.PI * (ph + off))) * 70;
    const hip: P2 = [lx, G - 400], knee: P2 = [lx + sw * 55, G - 210 - lift * 0.5], hoof: P2 = [lx + sw * 105, G - 18 - lift];
    p.stroke(curve(hip, knee, hoof), near ? 38 : 34, near ? c.coat : dk);
    p.stroke([[hoof[0] - 4, hoof[1]], [hoof[0] + 22, hoof[1] + 4]], 30, INK);
  };
  leg(cx + 205, 0.5, false); leg(cx - 175, 0.0, false);
  p.stroke(curve([cx - 250, G - 520], [cx - 330, G - 420], [cx - 320, G - 250]), 46, c.mane); // tail
  p.ell(body[0], body[1], 285, 140, c.coat, 10);
  // neck + head
  p.poly([[cx + 170, G - 540], [cx + 260, G - 760], [cx + 345, G - 790], [cx + 330, G - 600], [cx + 250, G - 410]], c.coat, 10);
  p.ell(cx + 360, G - 760, 105, 56, c.coat, 10, 0, 360, 38);
  p.ell(cx + 425, G - 700, 44, 38, dk, 7);
  p.poly([[cx + 290, G - 850], [cx + 310, G - 930], [cx + 335, G - 840]], c.coat, 8);
  p.dot(cx + 345, G - 785, 11);
  if (c.blaze) p.ell(cx + 372, G - 790, 14, 22, "#f7f3ea", 0, 0, 360, 38);
  const crest = curve([cx + 285, G - 835], [cx + 215, G - 690], [cx + 150, G - 545]);
  p.stroke(crest, 52, INK); p.stroke(crest, 40, c.mane);
  p.ell(cx + 320, G - 840, 26, 18, c.mane, 6, 0, 360, -20); // forelock
  if (c.cloth) {
    p.poly([[cx - 120, G - 590], [cx + 120, G - 590], [cx + 135, G - 420], [cx - 135, G - 420]], c.cloth, 8);
    p.band([[cx - 133, G - 440], [cx + 133, G - 440]], "#e8c45a", 16, 3);
  }
  rider?.();
  leg(cx + 160, 0.0, true); leg(cx - 215, 0.5, true);
  if (rear) p.g.restore();
  return [cx, G - 585] as P2;
};
/** a rider (front body, seated) put on a saddle point */
export const ride = (p: Pen, o: Outfit, at: P2, opts: FrontOpts, s = 1.1, lance = false) => {
  withT(p, at[0] - 300 * s, at[1] + 40 - 900 * s, s, () => bodyFront(p, o, { ...opts, mode: "sit" }));
  if (lance) { // long cavalry lance couched under the right arm, pointing ahead and up
    const a: P2 = [at[0] - 520, at[1] + 120], b: P2 = [at[0] + 720, at[1] - 330];
    p.band([a, b], "#a8743c", 16, 4, "round");
    const dx = (b[0] - a[0]) / Math.hypot(b[0] - a[0], b[1] - a[1]), dy = (b[1] - a[1]) / Math.hypot(b[0] - a[0], b[1] - a[1]);
    p.poly([[b[0] - dy * 18, b[1] + dx * 18], [b[0] + dx * 95, b[1] + dy * 95], [b[0] + dy * 18, b[1] - dx * 18]], "#e8c45a", 5);
    const hnd = lerp2(a, b, 0.47); p.dot(hnd[0], hnd[1], 15); p.dot(hnd[0] - 70, hnd[1] + 25, 15);
  }
  // both legs hang down the horse's flank, boots in the stirrups
  for (const side of [-1, 1]) {
    const hip: P2 = [at[0] + side * 34, at[1] + 20], knee: P2 = [at[0] + side * 46 + 30, at[1] + 140], foot: P2 = [at[0] + side * 40 + 6, at[1] + 255];
    const lg = curve(hip, knee, foot);
    p.stroke(lg, 44, INK); p.stroke(lg, 34, mix(o.pants, INK, 0.25));
    p.stroke([[foot[0] - 10, foot[1]], [foot[0] + 42, foot[1] + 6]], 40, INK); p.stroke([[foot[0] - 6, foot[1]], [foot[0] + 38, foot[1] + 6]], 30, o.boots);
  }
};

export const elephant = (p: Pen, ph: number, archer: Outfit, light: number) => {
  const G = WG, col = "#8d8f99", dk = "#6f717c";
  const leg = (lx: number, off: number, near: boolean) => {
    const sw = Math.sin(2 * Math.PI * (ph + off)) * 30;
    p.band([[lx, G - 520], [lx + sw, G - 20]], near ? col : dk, 92, 9, "butt");
    for (const k of [-24, 0, 24]) p.ell(lx + sw + k, G - 26, 12, 9, "#e9e4d6", 3);
  };
  leg(1130, 0.5, false); leg(760, 0, false);
  p.stroke(curve([680, G - 700], [620, G - 600], [640, G - 470]), 16, dk);
  p.ell(940, G - 690, 350, 250, col, 11);
  p.poly([[720, G - 870], [1150, G - 870], [1180, G - 590], [700, G - 590]], "#a8262c", 9);
  for (let k = 0; k < 12; k++) p.dot(712 + k * 40, G - 588, 12, "#e8c45a");
  p.band([[712, G - 820], [1162, G - 820]], "#e8c45a", 22, 4);
  // head, ear, trunk, tusk
  p.ell(1280, G - 760, 175, 165, col, 11);
  p.ell(1195, G - 760, 100, 150, dk, 9);
  p.stroke(curve([1395, G - 690], [1500, G - 440], [1430, G - 230]), 78, col);
  p.stroke(curve([1395, G - 690], [1500, G - 440], [1430, G - 230]), 58, col);
  p.stroke(curve([1360, G - 600], [1470, G - 520], [1530, G - 600]), 26, "#f4efe2");
  p.dot(1330, G - 810, 14);
  p.arc(1330, G - 825, 22, 12, 200, 340, 5);
  // tower (howdah) with an archer
  p.poly([[800, G - 1040], [1080, G - 1040], [1090, G - 900], [790, G - 900]], "#8a5a34", 9);
  p.band([[795, G - 960], [1085, G - 960]], "#e8c45a", 18, 3);
  withT(p, 940 - 300 * 0.75, G - 1010 - 900 * 0.75, 0.75, () => bodyFront(p, archer, { mode: "sit", expr: "stern", light, seed: 4 }));
  p.poly([[790, G - 980], [1090, G - 980], [1090, G - 900], [790, G - 900]], "#7a4b2a", 8);
  leg(1080, 0, true); leg(820, 0.5, true);
};

export const chariot = (p: Pen, ph: number, driver: Outfit, light: number, t: number) => {
  const G = WG;
  horse(p, { coat: "#c9b8a0", mane: "#5a4632" }, 1430, (ph + 0.25) % 1);
  horse(p, { coat: "#f1ece2", mane: "#8a7a66", cloth: "#6a3a96" }, 1330, ph);
  p.band([[760, G - 420], [1180, G - 470]], "#6b3f22", 16, 4);
  withT(p, 600 - 300 * 0.9, G - 230 - 975 * 0.9, 0.9, () => bodyFront(p, driver, { mode: "stand", expr: "stern", light, seed: 2, tilt: 8 }));
  p.poly([[430, G - 470], [780, G - 470], [800, G - 230], [420, G - 230]], "#8a5a34", 10);
  p.band([[425, G - 450], [785, G - 450]], "#e8c45a", 20, 4);
  const wx = 600, wy = G - 150, r = 140, a = -t * 9;
  p.poly([[wx, wy - 10], [wx - 330, wy + 30], [wx, wy + 14]], "#d6dbe2", 5);
  p.ell(wx, wy, r, r, null, 16);
  for (let k = 0; k < 6; k++) { const q = a + (k * Math.PI) / 3; p.stroke([[wx, wy], [wx + r * Math.cos(q), wy + r * Math.sin(q)]], 10, "#5a3a22"); }
  p.ell(wx, wy, r - 8, r - 8, null, 14);
  p.dot(wx, wy, 22, "#e8c45a");
};

// ---------------- front views (Luis 5-nov: "Alejandro de frente", the Persian king in front of his host) ----------------
/** horse seen from the front at x = cx (head turned a little to one side so the rider's chest shows); rear lifts the forelegs */
export const horseFront = (p: Pen, c: Coat, cx: number, rider?: () => void, rear = 0, headSide = -1) => {
  const G = WG, dk = shade(c.coat, 0.72), L = rear * 6, hs = headSide;
  for (const s of [-1, 1]) { // hind legs, far behind
    p.band([[cx + s * 95, G - 380], [cx + s * 92, G - 22]], dk, 40, 7, "butt");
    p.ell(cx + s * 92, G - 16, 28, 14, INK, 0);
  }
  p.ell(cx, G - 470 - L, 168, 150, dk, 10); // barrel, receding
  if (c.cloth) {
    p.poly([[cx - 172, G - 610 - L], [cx + 172, G - 610 - L], [cx + 188, G - 418 - L], [cx - 188, G - 418 - L]], c.cloth, 8);
    p.band([[cx - 186, G - 440 - L], [cx + 186, G - 440 - L]], "#e8c45a", 16, 3);
  }
  rider?.();
  for (const s of [-1, 1]) { // forelegs: straight, or folded up while rearing
    const top: P2 = [cx + s * 72, G - 420 - L];
    if (rear > 2) {
      const knee: P2 = [cx + s * 108, G - 300 - L * 0.7], hoof: P2 = [cx + s * 70, G - 380 - L * 0.9];
      const lg = curve(top, knee, hoof); p.stroke(lg, 56, INK); p.stroke(lg, 44, c.coat);
      p.ell(hoof[0], hoof[1] + 6, 26, 18, INK, 0);
    } else {
      p.band([top, [cx + s * 70, G - 24]], c.coat, 46, 8, "butt");
      p.ell(cx + s * 70, G - 18, 32, 16, INK, 0);
    }
  }
  p.ell(cx, G - 455 - L, 132, 138, c.coat, 10); // chest
  // neck and the long face, turned toward headSide
  const hx = cx + hs * 175, hy = G - 545 - L * 1.1; // low and to the side: the rider stays in view
  p.poly([[cx - 80, G - 540 - L], [cx + 80, G - 540 - L], [hx - hs * 10 + 55, hy + 40], [hx - hs * 10 - 55, hy + 40]], c.coat, 10);
  p.stroke(curve([cx - hs * 60, G - 560 - L], [hx - hs * 70, hy + 10], [hx - hs * 40, hy - 95]), 40, INK);
  p.stroke(curve([cx - hs * 60, G - 560 - L], [hx - hs * 70, hy + 10], [hx - hs * 40, hy - 95]), 30, c.mane);
  for (const s of [-1, 1]) p.poly([[hx + s * 28, hy - 92], [hx + s * 46, hy - 160], [hx + s * 8, hy - 104]], c.coat, 8);
  p.ell(hx, hy, 62, 112, c.coat, 10, 0, 360, hs * 14);
  p.ell(hx + hs * 18, hy + 88, 52, 40, dk, 7, 0, 360, hs * 14);
  for (const s of [-1, 1]) p.dot(hx + hs * 18 + s * 20, hy + 92, 8);
  for (const s of [-1, 1]) p.dot(hx + s * 50 - hs * 6, hy - 42, 11);
  if (c.blaze) p.ell(hx + hs * 6, hy - 10, 13, 62, "#f7f3ea", 0, 0, 360, hs * 10);
  p.ell(hx - hs * 4, hy - 100, 32, 20, c.mane, 6);
};
/** rider seated on a front-view horse: legs hang down both flanks; optional couched lance */
export const rideFront = (p: Pen, o: Outfit, cx: number, rear: number, opts: FrontOpts, s = 1.1, lance = false) => {
  const at: P2 = [cx, WG - 585 - rear * 6];
  for (const side of [-1, 1]) {
    const lg = curve([at[0] + side * 60, at[1] + 10], [at[0] + side * 182, at[1] + 120], [at[0] + side * 178, at[1] + 250]);
    p.stroke(lg, 46, INK); p.stroke(lg, 34, mix(o.pants, INK, 0.25));
    const ft = [at[0] + side * 178, at[1] + 252] as P2;
    p.stroke([[ft[0] - side * 4, ft[1]], [ft[0] + side * 34, ft[1] + 4]], 40, INK); p.stroke([[ft[0] - side * 2, ft[1]], [ft[0] + side * 30, ft[1] + 4]], 30, o.boots);
  }
  withT(p, at[0] - 300 * s, at[1] + 40 - 900 * s, s, () => bodyFront(p, o, { ...opts, mode: "sit" }));
  if (lance) {
    const a: P2 = [at[0] - 560, at[1] + 240], b: P2 = [at[0] + 600, at[1] - 700];
    p.band([a, b], "#a8743c", 16, 4, "round");
    const n = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / n, dy = (b[1] - a[1]) / n;
    p.poly([[b[0] - dy * 18, b[1] + dx * 18], [b[0] + dx * 95, b[1] + dy * 95], [b[0] + dy * 18, b[1] - dx * 18]], "#e8c45a", 5);
    const hnd = lerp2(a, b, 0.5); p.dot(hnd[0], hnd[1], 16); p.dot(hnd[0] - 80, hnd[1] + 64, 16);
  }
};
/** the Persian king standing in his chariot, seen from the front: two white horses, wheels edge-on */
export const chariotFront = (p: Pen, king: Outfit, opts: FrontOpts) => {
  const G = WG, cx = 1000;
  for (const s of [-1, 1]) { p.ell(cx + s * 330, G - 150, 34, 150, "#8a5a34", 12); p.dot(cx + s * 330, G - 150, 18, "#e8c45a"); }
  withT(p, cx - 300 * 1.05, G - 300 - 975 * 1.05, 1.05, () => bodyFront(p, king, { ...opts, mode: "stand" }));
  p.poly([[cx - 300, G - 560], [cx + 300, G - 560], [cx + 285, G - 200], [cx - 285, G - 200]], "#8a5a34", 10);
  p.band([[cx - 296, G - 530], [cx + 296, G - 530]], "#e8c45a", 22, 4);
  p.ell(cx, G - 380, 70, 70, "#e8c45a", 8); p.ell(cx, G - 380, 40, 40, "#6a3a96", 6);
  const sc = 0.78;
  for (const s of [-1, 1]) withT(p, (cx + s * 250) * (1 - sc), G * (1 - sc), sc, () => horseFront(p, { coat: "#f1ece2", mane: "#8a7a66", cloth: "#6a3a96" }, cx + s * 250, undefined, 0, s));
};
