// El pinzón cantor (vídeo de los 35 pájaros en un traje): dibujado como animal, de perfil y mirando a +x, con la misma Pen que los
// personajes y en la misma tarjeta de 600x1000 (patas en y = 975, 1000 unidades = 2,16 m a escala 1; el motor lo encoge).
//   quieto / hablar → posado · opera → canta a pleno pulmón · caminar → saltitos · correr → vuela · celebrar → alas en alto
//   asustarse → plumas de punta · dedo → se tapa el pico con el ala («¡chis!»)
// Adorno `en`: 'rulo' lo mete en un rulo rosa de la abuela; 'asoma' dibuja solo el busto (para bolsillos y solapas). Con la cara 'sing'
// canta en cualquier postura.
import { INK, mix, type Pen } from './skill/toon';
import type { Accion } from './tipos';
import { alaAbierta, batir, curva, elipse } from './paloma';

type P2 = [number, number];
const rad = (d: number) => (d * Math.PI) / 180;
const q = (v: number, s: number) => Math.round(v / s) * s;
const suave = (x: number) => { const t = Math.max(0, Math.min(1, x)); return t * t * (3 - 2 * t); };

export interface ColoresPinzon { pluma: string; tripa: string; pico: string }
export interface AdornosPinzon {
  en?: 'rulo' | 'asoma';
  /** color del rulo (rosa si no se dice nada) y cinturón de seguridad cruzado */
  rulo?: string; cinturon?: boolean;
  /** casco de carreras de cuero, antenas de rizos… */
  casco?: string; gorro?: 'corona' | 'chistera' | 'dormir'; auriculares?: string;
  dorsal?: number;
  /** la tarjeta va en espejo (mira a la izquierda): el número del dorsal se dibuja al revés para que se lea */
  espejo?: boolean;
  /** color de la tela: sale por una ranura cosida en el traje, no de un bolsillo (los bolsillos los dibuja el propio traje) */
  ojal?: string;
  /** plumaje (índice de PLUMAS_PINZON) */
  pluma?: number;
  [k: string]: unknown;
}
export interface PosePinzon {
  modo: 'pie' | 'vuela' | 'rulo' | 'asoma';
  ala: number; cab: [number, number, number]; paso: number; lift: number;
  ojo: 'normal' | 'susto' | 'feliz' | 'cerrado' | 'chulo' | 'cansado' | 'triste' | 'amor';
  ceja: number; pico: number; erizo: number; tiembla: number;
  /** pecho hinchado al cantar y ala delante del pico (0…1) */
  pecho: number; chis: number;
  /** cuánto ha asomado ya (0 escondido … 1 fuera, con rebote); lo pone el motor */
  sube?: number;
}

const OJO: Record<string, [PosePinzon['ojo'], number]> = {
  shock: ['susto', -10], scared: ['susto', -14], wow: ['susto', -8], nervous: ['susto', -12], grin: ['chulo', 6], evil: ['chulo', 12], proud: ['chulo', -2], laugh: ['feliz', -4], smile: ['normal', -6],
  smile_closed: ['cerrado', -4], love: ['amor', -8], sad: ['triste', -14], cry: ['triste', -16], tired: ['cansado', 0], bored: ['cansado', 2], angry: ['normal', 16], furious: ['normal', 20], determined: ['normal', 12],
  confused: ['normal', -10], think: ['chulo', -8], stern: ['normal', 8], relief: ['cerrado', -6], dazed: ['susto', 0], whistle: ['chulo', -6], sing: ['cerrado', -10], neutral: ['normal', 0],
};

export function posePinzon(accion: Accion, expr: string, fl: number, fps: number, semilla: number, blink: number, ad: AdornosPinzon = {}): PosePinzon {
  const t = fl / fps + semilla * 0.37;
  const [ojo, ceja] = OJO[expr] ?? ['normal', 0];
  const p: PosePinzon = { modo: 'pie', ala: 0, cab: [0, 0, 0], paso: -1, lift: 0, ojo, ceja, pico: expr === 'laugh' || expr === 'grin' || expr === 'wow' ? 0.5 : expr === 'shock' ? 1 : 0.06, erizo: 0, tiembla: 0, pecho: 0, chis: 0 };
  // los pinzones mueven la cabeza a golpecitos: se queda en una postura y salta a la siguiente
  const n = Math.floor(t * 1.7), u = suave((t * 1.7 - n) / 0.16), g = (i: number) => (((Math.sin(i * 12.9898 + semilla * 78.2) * 43758.5453) % 1) + 1) % 1;
  const mez = (a: number, b: number) => a + (b - a) * u;
  p.cab = [q(mez(g(n - 1), g(n)) * 14 - 7, 1), q(4 * Math.sin(t * 4.2), 1), q(mez(g(n + 40), g(n + 41)) * 16 - 8, 0.5)];
  switch (accion) {
    case 'correr': case 'flotar': {
      const c = ((t * 7.5) % 1 + 1) % 1;
      p.modo = 'vuela';
      p.ala = accion === 'flotar' ? q(0.42 + 0.06 * Math.sin(t * 3), 1 / 32) : q(Math.cos(c * 2 * Math.PI), 1 / 16);
      p.lift = q(-0.05 * Math.cos(c * 2 * Math.PI), 0.005);
      p.cab = [0, 0, 0];
      break;
    }
    case 'caminar': {
      const c = ((t * 3.2) % 1 + 1) % 1;
      p.lift = q(0.16 * Math.sin(c * Math.PI), 0.005);
      p.paso = q(c, 1 / 12);
      break;
    }
    case 'celebrar':
      p.ala = q(0.86 + 0.14 * Math.sin(t * 19), 1 / 24);
      p.lift = q(0.09 * Math.abs(Math.sin(t * 9)), 0.005);
      p.pico = 0.6;
      break;
    case 'asustarse': {
      const k = suave(fl / 5);
      p.erizo = q(k, 1 / 12);
      p.ala = q(0.34 * k, 1 / 24);
      p.lift = q(0.09 * Math.sin(Math.min(1, fl / 9) * Math.PI), 0.005);
      p.cab = [q(-10 * k, 1), q(10 * k, 1), q(-6 * k, 0.5)];
      p.tiembla = fl > 6 ? (fl % 2 ? 2 : -2) : 0;
      break;
    }
    case 'dedo':
      p.chis = q(suave(fl / 6), 1 / 12);
      p.cab = [0, q(3 * Math.sin(t * 3), 1), 2];
      p.pico = 0;
      break;
    default:
  }
  if (accion === 'opera' || expr === 'sing') {
    // canto a trinos: 0,75 s de gorjeo con el pico temblando y una pausita
    const c = ((t / 0.95) % 1 + 1) % 1, k = c < 0.8 ? 1 : 0, tr = 0.5 + 0.5 * Math.sin(t * 2 * Math.PI * 8);
    p.pico = q(k * (0.55 + 0.45 * tr), 0.125);
    p.pecho = q(k ? suave(c / 0.12) : 1 - suave((c - 0.8) / 0.15), 1 / 8);
    p.cab = [q(6 * p.pecho, 1), q(16 * p.pecho + 3 * k * tr, 1), q(-17 * p.pecho, 0.5)];
    if (accion === 'opera') p.ala = q(0.10 * p.pecho, 1 / 32);
  }
  if (ad.en) p.modo = ad.en;
  if (blink > 0.5 && p.ojo !== 'cerrado' && p.ojo !== 'feliz') p.ojo = 'cerrado';
  return p;
}

function cabeza(pen: Pen, c: ColoresPinzon, s: PosePinzon, ad: AdornosPinzon, H: P2, light: number, ow: number, giro: number) {
  const g = pen.g, base = c.pluma, luz = mix(base, '#ffffff', 0.26), osc = mix(base, INK, 0.30);
  g.save(); g.translate(H[0], H[1]); g.rotate(rad(giro));
  // penacho: tres plumas de punta hacia atrás
  const ez = s.erizo;
  for (const [a, l] of [[-128, 46], [-108, 60], [-88, 44]] as const) {
    const L = l + 34 * ez, x = Math.cos(rad(a)) * 92, y = Math.sin(rad(a)) * 92, d = a - 26;
    const tx = x + Math.cos(rad(d)) * L, ty = y + Math.sin(rad(d)) * L, nx = -Math.sin(rad(d)) * 15, ny = Math.cos(rad(d)) * 15;
    pen.poly(curva([[x - nx, y - ny], [(x + tx) / 2 - nx * 0.9, (y + ty) / 2 - ny * 0.9], [tx, ty], [(x + tx) / 2 + nx * 0.9, (y + ty) / 2 + ny * 0.9], [x + nx, y + ny]], 5), osc, ow * 0.8);
  }
  // pico de comer semillas: un cono gordo; la mandíbula de abajo baja al cantar
  const ab = 62 * s.pico, pi = c.pico;
  if (s.pico > 0.1) {
    const B = curva([[64, 4], [140, 8], [166, 22 + ab * 0.4], [132, 38 + ab], [60, 48 + ab * 0.7]], 6);
    pen.poly(B, '#8a2442', 6);
    if (s.pico > 0.35) pen.clip(B, () => pen.poly(elipse(104, 40 + ab * 0.78, 34, 13, 10), '#ff8397', 0));
  }
  pen.poly(curva([[54, 30 + ab * 0.3], [118, 28 + ab * 0.95], [150, 30 + ab], [110, 58 + ab], [48, 66 + ab * 0.55]], 6), mix(pi, INK, 0.2), ow * 0.8);
  pen.poly(curva([[44, -48], [104, -44], [160, -6], [182, 31], [150, 28], [100, 27], [46, 36]], 7), pi, ow * 0.9);
  pen.stroke([[84, -24], [130, -8]], 10, mix(pi, '#ffffff', 0.65));
  // cráneo y cara
  const K = curva([[-104, 6], [-82, -72], [-10, -106], [64, -76], [98, -2], [70, 70], [-6, 98], [-78, 74]], 8);
  pen.shadedFill(K, luz, osc, light, 108, 0.42, 0.95, 1.3);
  pen.clip(K, () => pen.poly(elipse(34, 104, 96, 58, -10), c.tripa, 0));
  pen.poly(K, null, ow);
  // ojo grande
  const ex = 20, ey = -16, R = s.ojo === 'susto' ? 50 : 43;
  if (s.ojo === 'cerrado' || s.ojo === 'feliz') {
    const y = s.ojo === 'feliz' ? -1 : 1;
    pen.stroke(curva([[ex - 36, ey + 7 * -y], [ex, ey + 25 * y], [ex + 36, ey + 7 * -y]], 8, false), 13, mix(INK, '#000000', 0.3));
  } else {
    pen.poly(elipse(ex, ey, R, R), '#ffffff', ow * 0.75);
    if (s.ojo === 'amor') pen.poly(curva([[0, 26], [-27, -2], [-20, -22], [-5, -18], [0, -9], [5, -18], [20, -22], [27, -2]].map(([x, y]): P2 => [ex + x, ey + y]), 5), '#ff3d5e', 5);
    else {
      const px = s.ojo === 'susto' ? ex + 5 : ex + 11, r = s.ojo === 'susto' ? 15 : 21;
      pen.dot(px, ey + 2, r); pen.dot(px + r * 0.35, ey - r * 0.32, r * 0.36, '#ffffff');
    }
    const T = elipse(ex, ey, R, R);
    const parp = s.ojo === 'chulo' ? 0.44 : s.ojo === 'cansado' ? 0.6 : s.ojo === 'triste' ? 0.32 : 0;
    if (parp > 0) pen.clip(T, () => { const y = ey - R + 2 * R * parp, k = s.ojo === 'triste' ? 14 : s.ojo === 'chulo' ? -6 : 0; pen.poly([[ex - R - 9, ey - R - 9], [ex + R + 9, ey - R - 9], [ex + R + 9, y - k], [ex - R - 9, y + k]], osc, ow * 0.7); });
    pen.poly(T, null, ow * 0.75);
  }
  pen.stroke([[ex - 34, ey - R - 17 - s.ceja * 0.9], [ex + 38, ey - R - 17 + s.ceja * 1.3]], 14, INK);
  if (ad.casco) {
    const C = curva([[-108, 0], [-92, -76], [-12, -120], [70, -84], [84, -56], [20, -66], [-46, -50], [-72, 14], [-88, 52], [-104, 40]], 7);
    pen.poly(C, ad.casco, ow);
    pen.clip(C, () => { pen.stroke(curva([[-30, -130], [-52, -60], [-70, 30]], 6, false), 26, '#ffffff'); });
    pen.poly(C, null, ow);
    pen.stroke(curva([[-88, 50], [-60, 92], [-6, 100]], 6, false), 15, mix(ad.casco, INK, 0.35));
  }
  if (ad.gorro === 'corona') {
    const C: P2[] = [[-66, -84], [-86, -158], [-46, -128], [-8, -178], [30, -132], [66, -164], [58, -88], [0, -104]];
    pen.poly(C, '#ffc62e', ow * 0.9);
    for (const [x, y] of [[-86, -160], [-8, -180], [68, -166]] as P2[]) pen.poly(elipse(x, y, 11, 11), '#ff4d6d', 6);
    pen.stroke([[-58, -98], [0, -118], [52, -100]], 9, '#fff0a8');
  }
  if (ad.gorro === 'chistera') {
    g.save(); g.translate(-10, -92); g.rotate(rad(-8));
    pen.poly([[-62, 4], [-72, -128], [70, -128], [60, 4]], '#33285a', ow * 0.9);
    pen.poly([[-64, -2], [-67, -36], [64, -36], [62, -2]], '#ff4d6d', ow * 0.7);
    pen.poly(elipse(0, 4, 104, 20), '#33285a', ow * 0.9);
    pen.stroke([[-48, -112], [-46, -52]], 9, '#6a5aa0');
    g.restore();
  }
  if (ad.gorro === 'dormir') {
    const C = curva([[-98, -36], [-70, -112], [-120, -176], [-196, -176], [-172, -140], [-104, -130], [-30, -140], [60, -88], [66, -66], [-20, -76]], 7);
    pen.poly(C, '#5aa7ff', ow * 0.9);
    pen.clip(C, () => { for (const x of [-150, -96, -42, 12]) pen.stroke([[x, -190], [x + 40, -50]], 15, '#d8ecff'); });
    pen.poly(C, null, ow * 0.9);
    pen.poly(elipse(-204, -170, 26, 26), '#ffffff', ow * 0.8);
    pen.stroke(curva([[-102, -30], [-20, -74], [70, -64]], 6, false), 30, INK); pen.stroke(curva([[-102, -30], [-20, -74], [70, -64]], 6, false), 18, '#ffffff');
  }
  if (ad.auriculares) {
    pen.stroke(curva([[-24, 6], [-40, -94], [-6, -122], [26, -110]], 7, false), 30, INK); pen.stroke(curva([[-24, 6], [-40, -94], [-6, -122], [26, -110]], 7, false), 16, ad.auriculares);
    pen.poly(elipse(-34, 14, 40, 50), ad.auriculares, ow); pen.poly(elipse(-34, 14, 22, 30), mix(ad.auriculares, '#ffffff', 0.45), 6);
  }
  g.restore();
}

/** ala usada como manita: agarrada al borde del rulo (o del bolsillo) */
function manita(pen: Pen, x: number, y: number, d: 1 | -1, c: string, ow: number) {
  const P = curva([[x - 26 * d, y - 26], [x + 4 * d, y - 38], [x + 34 * d, y - 22], [x + 32 * d, y + 14], [x + 14 * d, y + 32], [x - 4 * d, y + 22], [x - 20 * d, y + 28], [x - 34 * d, y + 8]], 6);
  pen.poly(P, c, ow * 0.85);
  for (const k of [-10, 10]) pen.stroke([[x + k, y + 2], [x + k, y + 20]], 6, INK);
}

/** lo que sube el dibujo en la tarjeta para que quepa el labio de la ranura */
export const OJAL = 78;
/** ranura cosida en la tela: hueco oscuro, lo que asoma por ella (`dentro`, sin pasar del borde de abajo) y el labio de delante con sus puntadas */
function ranura(pen: Pen, tela: string, sube: number, ow: number, dentro: () => void) {
  const g = pen.g, k = Math.max(0.12, Math.min(1, sube * 1.5)), L = 172, A = 46 * k, B = 36 * k;
  const arco = (r: number, a0: number, a1: number, w = L, n = 24): P2[] => Array.from({ length: n + 1 }, (_, i): P2 => { const a = rad(a0 + ((a1 - a0) * i) / n); return [w * Math.cos(a), r * Math.sin(a)]; });
  pen.poly([...arco(A, 180, 360), ...arco(B, 0, 180)], mix(tela, INK, 0.84), ow);
  g.save();
  g.beginPath(); g.moveTo(-500, -900); g.lineTo(500, -900); g.lineTo(500, 0); for (const [x, y] of arco(B, 0, 180)) g.lineTo(x, y); g.lineTo(-500, 0); g.closePath(); g.clip();
  g.translate(0, (1 - sube) * 360);
  dentro();
  g.restore();
  pen.poly([...arco(B, 180, 0), ...arco(B + 34, 0, 180, L + 12)], mix(tela, '#ffffff', 0.2), ow * 0.9);
  for (let i = -4; i <= 4; i++) { const a = rad(90 - i * 16), x = (L + 5) * Math.cos(a), y = (B + 17) * Math.sin(a), t = Math.atan2((B + 17) * Math.cos(a), -(L + 5) * Math.sin(a)); pen.stroke([[x - 10 * Math.cos(t), y - 10 * Math.sin(t)], [x + 10 * Math.cos(t), y + 10 * Math.sin(t)]], 7, mix(tela, '#ffffff', 0.78)); }
}

/** el rulo de la abuela, de pie: cilindro de rejilla con púas y dos aros. `W` medio ancho, `T` altura de la boca (negativa) */
function ruloDelante(pen: Pen, col: string, W: number, T: number, ow: number) {
  const g = pen.g, e = 0.2, cl = mix(col, '#ffffff', 0.42), os = mix(col, INK, 0.3), hu = mix(col, INK, 0.52);
  // púas a los lados
  for (let y = T + 54; y < -44; y += 46) for (const d of [-1, 1]) pen.poly([[d * (W - 6), y - 12], [d * (W + 26), y], [d * (W - 6), y + 12]], cl, ow * 0.6);
  const borde = (y: number, a0: number, a1: number, w = W, n = 22): P2[] => Array.from({ length: n + 1 }, (_, i): P2 => { const a = rad(a0 + ((a1 - a0) * i) / n); return [w * Math.cos(a), y + w * e * Math.sin(a)]; });
  const F = [...borde(T, 180, 0), ...borde(-W * e, 0, 180)];
  pen.path(F, true);
  const G = g.createLinearGradient(-W, 0, W, 0);
  G.addColorStop(0, os); G.addColorStop(0.2, col); G.addColorStop(0.62, col); G.addColorStop(0.78, cl); G.addColorStop(0.9, col); G.addColorStop(1, os);
  g.fillStyle = G; g.fill();
  pen.clip(F, () => {
    for (let j = 0; T + 92 + j * 62 < -36; j++) for (let i = -3; i <= 3; i++) {
      const a = (i + (j % 2) * 0.5) * 0.42; if (Math.abs(a) > 1.35) continue;
      const x = W * Math.sin(a), y = T + 92 + j * 62 + W * e * Math.cos(a) - 14;
      pen.poly(elipse(x, y, 19 * Math.cos(a) + 2, 17), hu, 0);
    }
  });
  pen.poly(F, null, ow);
  // aros de arriba y de abajo
  for (const [y, h] of [[T, 36], [-W * e - 34, 34]] as const) {
    const A = [...borde(y, 180, 0, W + 9), ...borde(y + h, 0, 180, W + 9)];
    pen.poly(A, cl, ow * 0.9);
    pen.clip(A, () => pen.stroke([[W * 0.42, y - 10], [W * 0.42, y + h + 40]], 26, mix(cl, '#ffffff', 0.55)));
    pen.poly(A, null, ow * 0.9);
  }
}

/** dibuja el pinzón en la tarjeta (600x1000, patas en y = 975) */
export function pinzonLado(pen: Pen, c: ColoresPinzon, s: PosePinzon, ad: AdornosPinzon, light: number) {
  const g = pen.g, ow = 12, base = c.pluma, luz = mix(base, '#ffffff', 0.24), osc = mix(base, INK, 0.32), lejos = mix(base, INK, 0.2), punta = mix(base, INK, 0.55), pata = '#ff9a5a';
  g.save();
  g.translate(300 + s.tiembla, 975 - (ad.ojal ? OJAL : 0));
  if (s.modo === 'asoma' && !ad.ojal && s.sube !== undefined && s.sube !== 1) { // sale del bolsillo: solo se ve lo que ya asoma por encima de la raya
    g.beginPath(); g.rect(-300, -700, 600, 700 + 6); g.clip();
    g.translate(0, (1 - s.sube) * 330);
  }
  /** ala delante del pico: «¡chis!» */
  const chiss = (H: P2, hombro: P2) => {
    if (s.chis <= 0.02) return;
    const k = s.chis, X = hombro[0] + (H[0] + 122 - hombro[0]) * k, Y = hombro[1] + (H[1] + 8 - hombro[1]) * k;
    const dx = X - hombro[0], dy = Y - hombro[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
    const P = curva([[hombro[0] - nx * 30, hombro[1] - ny * 30], [hombro[0] + dx * 0.5 - nx * 46, hombro[1] + dy * 0.5 - ny * 46], [X - nx * 34, Y - ny * 34], [X + dx / L * 44, Y + dy / L * 44], [X + nx * 34, Y + ny * 34], [hombro[0] + dx * 0.5 + nx * 46, hombro[1] + dy * 0.5 + ny * 46], [hombro[0] + nx * 30, hombro[1] + ny * 30]], 7);
    pen.shadedFill(P, luz, osc, light, 120, 0.4, 0.9, 1.3); pen.poly(P, null, ow);
    for (const m of [-13, 13]) pen.stroke([[X + nx * m - dx / L * 22, Y + ny * m - dy / L * 22], [X + nx * m + dx / L * 26, Y + ny * m + dy / L * 26]], 7, INK);
  };
  if (s.modo === 'vuela') {
    g.translate(-20, -250); g.scale(0.78, 0.78); g.translate(0, 250);
    const v = -300, C = curva([[-110, v - 18], [-250, v - 40], [-276, v - 8], [-262, v + 34], [-104, v + 44]], 7);
    pen.poly(C, lejos, ow); pen.clip(C, () => pen.poly([[-300, v - 80], [-218, v - 80], [-206, v + 90], [-300, v + 90]], punta, 0)); pen.poly(C, null, ow);
    alaAbierta(pen, [70, v - 58], 120 + 8 * s.ala, 236, mix(luz, INK, 0.18), lejos, punta, light, ow, batir(0.14 + 0.84 * s.ala));
    for (const x of [-60, -30]) pen.line([[x, v + 92], [x - 44, v + 122]], pata, 12);
    const B = curva([[-150, v - 6], [-80, v - 92], [44, v - 112], [150, v - 60], [164, v + 26], [96, v + 104], [-14, v + 118], [-108, v + 74]], 9);
    pen.shadedFill(B, luz, osc, light, 170, 0.45, 0.95, 1.3);
    pen.clip(B, () => pen.poly(elipse(56, v + 78, 150, 76, -6), c.tripa, 0)); pen.poly(B, null, ow);
    cabeza(pen, c, s, ad, [176 + s.cab[0], v - 92 - s.cab[1]], light, ow, s.cab[2] + 4);
    alaAbierta(pen, [6, v - 34], 108 + 8 * s.ala, 260, luz, base, punta, light, ow, batir(0.13 + 0.87 * s.ala));
  } else if (s.modo === 'rulo' || s.modo === 'asoma') {
    const enRulo = s.modo === 'rulo', col = ad.rulo ?? '#ff6fb2', W = 152, T = enRulo ? -430 : 0, ojal = enRulo ? undefined : ad.ojal, y0 = enRulo ? T + 70 : ojal ? 60 : 0;
    if (enRulo) { pen.poly(elipse(0, T, W + 9, W * 0.2 + 4), mix(col, INK, 0.55), ow); }
    // sale del rulo: el rulo se queda quieto y solo se ve lo que ya asoma por encima del borde
    const sb = s.sube ?? 1, dentro = enRulo && sb < 0.999;
    if (dentro) { g.save(); g.beginPath(); g.rect(-500, -1400, 1000, 1400 + T + 34); g.clip(); g.translate(0, (1 - sb) * 360); }
    const p = 1 + 0.10 * s.pecho, H: P2 = [2 + s.cab[0], (enRulo ? T - 128 : -178) - s.cab[1] - 10 * s.pecho];
    const Y = enRulo ? T : -46;
    const B = curva([[-104 * p, y0], [-120 * p, Y - 6], [-84 * p, Y - 82], [0, Y - 112], [90 * p, Y - 82], [124 * p, Y - 6], [106 * p, y0]], 8, false);
    const cuerpo = () => {
      pen.shadedFill(B, luz, osc, light, 150, 0.45, 0.95, 1.3);
      pen.clip(B, () => pen.poly(elipse(48, Y + 10, 92 * p, 96), c.tripa, 0));
      pen.poly(B, null, ow);
    };
    if (ojal) { // por la ranura: el hueco detrás, el labio de tela delante y las alas agarradas a él
      ranura(pen, ojal, sb, ow, () => { cuerpo(); cabeza(pen, c, s, ad, H, light, ow, s.cab[2]); });
      if (sb > 0.7) { manita(pen, -96, 20, -1, base, ow); if (s.chis > 0.02) chiss(H, [70, 20]); else manita(pen, 104, 20, 1, base, ow); }
      g.restore();
      return;
    }
    cuerpo();
    if (ad.cinturon) { pen.clip(B, () => { pen.stroke([[-110, Y - 74], [96, Y + 42]], 46, INK); pen.stroke([[-110, Y - 74], [96, Y + 42]], 30, '#8b93b8'); }); }
    if (dentro) { cabeza(pen, c, s, ad, H, light, ow, s.cab[2]); g.restore(); }
    if (enRulo) ruloDelante(pen, col, W, T, ow);
    if (ad.cinturon && enRulo) { pen.poly([[-34, T + 2], [34, T + 2], [34, T + 56], [-34, T + 56]], '#d8deee', ow * 0.8); pen.poly([[-14, T + 16], [14, T + 16], [14, T + 42], [-14, T + 42]], '#ff4d6d', ow * 0.6); }
    if (!dentro) cabeza(pen, c, s, ad, H, light, ow, s.cab[2]);
    const yb = enRulo ? T + 26 : -30;
    if (!dentro || sb > 0.7) {
      manita(pen, -96, yb, -1, base, ow);
      if (s.chis > 0.02) chiss(H, [70, yb]); else manita(pen, 104, yb, 1, base, ow);
    }
  } else {
    // de pie: cola, patas, cuerpo redondo, ala plegada y cabeza
    const e = 1 + 0.09 * s.erizo, ps = 26 * s.pecho;
    const pt = (x: number, fase: number, col: string) => {
      const u = s.paso < 0 ? 0 : Math.sin(Math.PI * s.paso) * 22, d = s.paso < 0 ? 0 : (fase ? -1 : 1) * 8 * Math.sin(2 * Math.PI * s.paso);
      pen.line([[x, -132], [x - 10, -66 + u * 0.6], [x + d, -14 + u * 0.4]], col, 14);
      for (const k of [-28, 6, 36]) pen.line([[x + d, -12 + u * 0.4], [x + d + k, -5 + u * 0.7]], col, 10);
    };
    pt(-30, 1, mix(pata, INK, 0.25));
    const C = curva([[-108, -262], [-216, -236], [-288, -206], [-292, -168], [-236, -160], [-92, -186]], 7);
    pen.poly(C, lejos, ow); pen.clip(C, () => pen.poly([[-310, -240], [-236, -250], [-214, -140], [-310, -130]], punta, 0)); pen.poly(C, null, ow);
    if (s.ala > 0.12) alaAbierta(pen, [40, -330], 70 + 40 * s.ala, 130 + 150 * s.ala, mix(luz, INK, 0.18), lejos, punta, light, ow);
    const B = curva([[-150, -238], [-122, -330], [-34, -398], [78 + ps * 0.6, -394], [152 + ps, -318], [160 + ps, -224], [98 + ps * 0.4, -138], [-18, -108], [-112, -150]].map(([x, y]): P2 => [x * e, (y + 250) * e - 250]), 9);
    pen.shadedFill(B, luz, osc, light, 176, 0.45, 0.95, 1.3);
    pen.clip(B, () => pen.poly(elipse(84 + ps * 0.7, -214, 132, 136, -16), c.tripa, 0));
    pen.poly(B, null, ow);
    pt(40, 0, pata);
    const H: P2 = [88 + s.cab[0], -452 - s.cab[1]];
    if (s.ala > 0.12) alaAbierta(pen, [-6, -300], 58 + 40 * s.ala, 140 + 160 * s.ala, luz, base, punta, light, ow);
    else {
      const w = 60 * s.ala;
      const A = curva([[34, -326], [-36, -340 - w], [-104, -296 - w], [-182, -214 - w], [-236, -150 - w * 0.6], [-150, -160], [-48, -176], [30, -236]], 9);
      pen.shadedFill(A, mix(luz, '#ffffff', 0.1), base, light, 150, 0.4, 0.9, 1.3);
      pen.clip(A, () => {
        pen.poly([[-250, -130], [-172, -236], [-118, -170], [-220, -110]], punta, 0);
        pen.stroke(curva([[-104, -286], [-66, -226], [-48, -176]], 6, false), 26, '#ffffff'); // la mancha blanca del ala
        pen.stroke(curva([[-160, -232], [-126, -190], [-108, -160]], 6, false), 9, INK);
      });
      pen.poly(A, null, ow);
    }
    if (ad.dorsal !== undefined) {
      g.save(); g.translate(-40, -258); g.rotate(rad(-6)); if (ad.espejo) g.scale(-1, 1);
      pen.poly(elipse(0, 0, 58, 54), '#ffffff', ow * 0.8);
      g.font = '900 76px Outfit, Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = INK; g.fillText(String(ad.dorsal), 0, 5);
      g.restore();
    }
    cabeza(pen, c, s, ad, H, light, ow, s.cab[2]);
    chiss(H, [30, -300]);
  }
  g.restore();
}

/** los plumajes del reparto: el macho de lomo azul noche y tripa castaña, y sus primos */
export const PLUMAS_PINZON: ColoresPinzon[] = [
  { pluma: '#3f5aa8', tripa: '#e8743a', pico: '#ffc24a' },
  { pluma: '#a8703f', tripa: '#f2cf96', pico: '#ff9a5a' },
  { pluma: '#2f8f8a', tripa: '#f0a04a', pico: '#ffd66a' },
  { pluma: '#5b4a9a', tripa: '#d8553c', pico: '#ffc24a' },
  { pluma: '#d8a03a', tripa: '#fff0c4', pico: '#ff8a5a' },
];
