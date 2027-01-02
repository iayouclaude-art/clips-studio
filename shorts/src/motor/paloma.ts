// La paloma mensajera (vídeo de las palomas y el tren bala): dibujada como animal, de perfil y mirando a +x, con la misma Pen que los
// personajes y en la misma tarjeta de 600x1000 (patas en y = 975, 1000 unidades = 2,16 m a escala 1; el motor la encoge).
//   quieto / hablar → de pie, cabeceando · caminar → pasitos con golpe de cabeza · correr → vuela batiendo las alas · flotar → planea
//   comer → picotea · celebrar → de pie con las alas en alto · asustarse → plumas de punta · sentado → metida en un cartón de leche
import { INK, mix, type Pen } from './skill/toon';
import type { Accion } from './tipos';

type P2 = [number, number];
const rad = (d: number) => (d * Math.PI) / 180;
const q = (v: number, s: number) => Math.round(v / s) * s;
const suave = (x: number) => { const t = Math.max(0, Math.min(1, x)); return t * t * (3 - 2 * t); };

export interface ColoresPaloma { pluma: string; cuello: [string, string]; anilla: string }
/** adornos que cambian según la toma (ropa: { paloma: … }) */
export interface AdornosPaloma { /** en la postura del cartón, dibuja el pecho en vez del cartón (el gancho: parece que vuela) */ sinCarton?: boolean; gafas?: 'vuelo' | 'sol'; bufanda?: string; medalla?: string; viento?: number; servilleta?: boolean; /** la tarjeta va en espejo: las letras se dibujan del revés para que se lean */ espejo?: boolean }
export interface PosePaloma {
  modo: 'pie' | 'vuela' | 'carton';
  /** ala: −1 abajo … 1 arriba (volando); 0 plegada … 1 en alto (de pie) */
  ala: number;
  /** cabeza: adelanto, subida (unidades) y giro (°) */
  cab: [number, number, number];
  paso: number;
  lift: number;
  ojo: 'normal' | 'susto' | 'feliz' | 'cerrado' | 'chulo' | 'cansado' | 'triste' | 'amor';
  ceja: number;
  pico: number;
  erizo: number;
  tiembla: number;
}

const OJO: Record<string, [PosePaloma['ojo'], number]> = {
  shock: ['susto', -10], scared: ['susto', -14], wow: ['susto', -8], nervous: ['susto', -12], grin: ['chulo', 6], evil: ['chulo', 12], proud: ['chulo', -2], laugh: ['feliz', -4], smile: ['normal', -6],
  smile_closed: ['cerrado', -4], love: ['amor', -8], sad: ['triste', -14], cry: ['triste', -16], tired: ['cansado', 0], bored: ['cansado', 2], angry: ['normal', 16], furious: ['normal', 20], determined: ['normal', 12],
  confused: ['normal', -10], think: ['chulo', -8], stern: ['normal', 8], relief: ['cerrado', -6], dazed: ['susto', 0], whistle: ['chulo', -6], happy: ['feliz', -4],
};

export function posePaloma(accion: Accion, expr: string, fl: number, fps: number, semilla: number, blink: number): PosePaloma {
  const t = fl / fps + semilla * 0.31;
  const [ojo, ceja] = OJO[expr] ?? ['normal', 0];
  const p: PosePaloma = { modo: 'pie', ala: 0, cab: [0, 0, 0], paso: -1, lift: 0, ojo, ceja, pico: expr === 'laugh' || expr === 'grin' || expr === 'wow' ? 0.5 : expr === 'shock' ? 1 : 0.06, erizo: 0, tiembla: 0 };
  p.cab = [q(5 * Math.sin(t * 2.3), 1), q(4 * Math.sin(t * 4.6), 1), q(2 * Math.sin(t * 2.3 + 1), 0.5)];
  switch (accion) {
    case 'correr': {
      const c = ((t * 5.2) % 1 + 1) % 1;
      p.modo = 'vuela';
      p.ala = q(Math.cos(c * 2 * Math.PI), 1 / 16);
      p.lift = q(-0.05 * Math.cos(c * 2 * Math.PI), 0.005);
      p.cab = [0, q(4 * Math.sin(c * 2 * Math.PI), 1), 0];
      break;
    }
    case 'flotar':
      p.modo = 'vuela';
      p.ala = q(0.42 + 0.06 * Math.sin(t * 3), 1 / 32);
      p.lift = q(0.04 * Math.sin(t * 2.1), 0.005);
      break;
    case 'caminar': {
      const c = ((t * 2.6) % 1 + 1) % 1;
      p.paso = q(c, 1 / 24);
      p.cab = [q(34 * (c < 0.35 ? suave(c / 0.35) : 1 - suave((c - 0.35) / 0.65)) - 12, 1), 0, 0];
      break;
    }
    case 'comer': {
      const c = ((t * 2.2) % 1 + 1) % 1, k = c < 0.3 ? suave(c / 0.3) : c < 0.45 ? 1 : 1 - suave((c - 0.45) / 0.55);
      p.cab = [q(46 * k, 1), q(-250 * k, 2), q(58 * k, 1)];
      p.pico = q(0.45 * k, 0.05);
      break;
    }
    case 'celebrar':
      p.ala = q(0.86 + 0.14 * Math.sin(t * 17), 1 / 24);
      p.lift = q(0.07 * Math.abs(Math.sin(t * 8.5)), 0.005);
      p.pico = 0.6;
      break;
    case 'asustarse': {
      const k = suave(fl / 5);
      p.erizo = q(k, 1 / 12);
      p.ala = q(0.34 * k, 1 / 24);
      p.lift = q(0.09 * Math.sin(Math.min(1, fl / 9) * Math.PI), 0.005);
      p.cab = [q(-16 * k, 1), q(14 * k, 1), q(-8 * k, 0.5)];
      p.tiembla = fl > 6 ? (fl % 2 ? 2 : -2) : 0;
      break;
    }
    case 'sentado': case 'atrapado':
      p.modo = 'carton';
      p.cab = [q(5 * Math.sin(t * 2.3), 1), q(5 * Math.sin(t * 3.1), 1), q(4 * Math.sin(t * 1.9), 0.5)];
      break;
    default:
  }
  if (blink > 0.5 && p.ojo !== 'cerrado' && p.ojo !== 'feliz') p.ojo = 'cerrado';
  return p;
}

export const curva = (P: P2[], n = 8, cerrada = true): P2[] => {
  const m = P.length, L: P2[] = [];
  for (let i = 0; i < (cerrada ? m : m - 1); i++) {
    const [a, b, c, d] = [-1, 0, 1, 2].map((k) => P[cerrada ? (i + k + m) % m : Math.max(0, Math.min(m - 1, i + k))]);
    for (let j = 0; j < n; j++) {
      const u = j / n, w = (k: 0 | 1) => 0.5 * (2 * b[k] + (c[k] - a[k]) * u + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * u * u + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * u ** 3);
      L.push([w(0), w(1)]);
    }
  }
  if (!cerrada) L.push(P[m - 1]);
  return L;
};
export const elipse = (cx: number, cy: number, rx: number, ry: number, giro = 0, n = 44): P2[] => Array.from({ length: n }, (_, i): P2 => {
  const a = (i / n) * 2 * Math.PI, x = rx * Math.cos(a), y = ry * Math.sin(a), c = Math.cos(rad(giro)), s = Math.sin(rad(giro));
  return [cx + x * c - y * s, cy + x * s + y * c];
});

/** ala abierta con sus plumas: hombro, ángulo (° hacia arriba desde la horizontal de atrás) y largo */
/** de canto no se queda nunca (parecería un garabato): pasa de golpe de arriba a abajo */
export const batir = (k: number) => (k < 0 ? Math.min(k, -0.26) : Math.max(k, 0.26));
/** `sy`: cuánto sube (1) o baja (−0.75) vista de lado; al pasar por el medio se ve de canto. Así aletea arriba y abajo sin taparle la cara */
export function alaAbierta(pen: Pen, h: P2, ang: number, largo: number, claro: string, medio: string, punta: string, light: number, ow: number, sy = 1) {
  const n = 7, dir = (d: number, r: number): P2 => [h[0] - Math.cos(rad(d)) * r, h[1] - Math.sin(rad(d)) * r * sy];
  // primarias: abanico de plumas redondeadas, de la más larga (borde de delante) a la más corta
  for (let i = n - 1; i >= 0; i--) {
    const a = ang - 9 - i * 11.5, r = largo * (1 - 0.052 * i - 0.004 * i * i), e = dir(a, r), b = dir(a + 7, r * 0.32), c = dir(a - 9, r * 0.32);
    const nx = -(e[1] - h[1]) / r, ny = (e[0] - h[0]) / r, w = 25;
    const P = curva([b, [e[0] + nx * w * 0.6 + (h[0] - e[0]) * 0.12, e[1] + ny * w * 0.6 + (h[1] - e[1]) * 0.12], e, [e[0] - nx * w + (h[0] - e[0]) * 0.14, e[1] - ny * w + (h[1] - e[1]) * 0.14], c], 7);
    pen.poly(P, medio, ow * 0.8);
    pen.clip(P, () => pen.poly(elipse(e[0], e[1], 62, 40, -a), punta, 0));
    pen.poly(P, null, ow * 0.8);
  }
  // cobertoras: brazo del ala, claro, con dos barras oscuras
  const B = curva([dir(ang + 30, 40), dir(ang + 9, largo * 0.45), dir(ang + 3, largo * 0.70), dir(ang - 22, largo * 0.60), dir(ang - 52, largo * 0.52), dir(ang - 84, largo * 0.42), dir(ang - 120, 52)], 9);
  pen.shadedFill(B, claro, medio, light, largo * 0.5, 0.4, 0.9, 1.3);
  pen.clip(B, () => { for (const k of [0.44, 0.60]) pen.stroke(curva([dir(ang + 16, largo * k), dir(ang - 20, largo * k * 0.95), dir(ang - 60, largo * k * 0.80), dir(ang - 95, largo * k * 0.72)], 8, false), 15, mix(punta, INK, 0.25)); });
  pen.poly(B, null, ow);
}

function cabeza(pen: Pen, c: ColoresPaloma, s: PosePaloma, ad: AdornosPaloma, H: P2, light: number, ow: number, giro: number) {
  const g = pen.g, base = c.pluma, luz = mix(base, '#ffffff', 0.22), osc = mix(base, INK, 0.30);
  g.save(); g.translate(H[0], H[1]); g.rotate(rad(giro));
  // pico de abajo, boca y pico de arriba
  const ab = 26 * s.pico;
  if (s.pico > 0.1) pen.poly(curva([[62, 22], [128, 20], [150, 30 + ab * 0.5], [118, 34 + ab], [60, 40 + ab * 0.6]], 6), '#7a2238', 6);
  pen.poly(curva([[58, 26 + ab * 0.35], [112, 30 + ab], [136, 32 + ab], [104, 46 + ab], [54, 48 + ab * 0.5]], 6), '#4c4358', ow * 0.75);
  pen.poly(curva([[52, -14], [98, -6], [146, 12], [163, 34], [140, 31], [100, 27], [52, 30]], 7), '#5d5470', ow * 0.85);
  pen.stroke([[78, 2], [120, 12]], 6, '#8f86a4');
  // cráneo
  const K = curva([[-88, 8], [-70, -58], [-8, -92], [58, -62], [86, 2], [58, 62], [-6, 84], [-66, 64]], 8);
  pen.shadedFill(K, luz, osc, light, 92, 0.42, 0.95, 1.3);
  if (s.erizo > 0) for (let i = 0; i < 5; i++) { const a = rad(-148 + i * 26), r = 84, l = 52 * s.erizo; pen.poly([[Math.cos(a - 0.13) * r, Math.sin(a - 0.13) * r], [Math.cos(a - 0.05) * (r + l), Math.sin(a - 0.05) * (r + l)], [Math.cos(a + 0.13) * r, Math.sin(a + 0.13) * r]], luz, ow * 0.7); }
  pen.poly(K, null, ow);
  if (s.erizo > 0) pen.clip(K, () => pen.poly(elipse(-6, -4, 74, 74), luz, 0));
  // cera blanca encima del pico
  pen.poly(curva([[44, -20], [68, -40], [92, -22], [86, -2], [56, 2]], 6), '#f6f1ee', ow * 0.65);
  // ojo grande con su aro
  const ex = 14, ey = -16, R = s.ojo === 'susto' ? 45 : 39;
  const aro = '#ff8a3a';
  if (s.ojo === 'cerrado' || s.ojo === 'feliz') {
    const y = s.ojo === 'feliz' ? -1 : 1;
    pen.stroke(curva([[ex - 34, ey + 6 * -y], [ex, ey + 24 * y], [ex + 34, ey + 6 * -y]], 8, false), 12, INK);
  } else {
    pen.poly(elipse(ex, ey, R + 9, R + 9), aro, ow * 0.6);
    pen.poly(elipse(ex, ey, R, R), '#ffffff', ow * 0.6);
    if (s.ojo === 'amor') {
      const h = (k: number): P2[] => curva([[0, 26], [-27, -2], [-20, -22], [-5, -18], [0, -9], [5, -18], [20, -22], [27, -2]].map(([x, y]): P2 => [ex + x * k, ey + y * k]), 5);
      pen.poly(h(1), '#ff3d5e', 5);
    } else {
      const px = s.ojo === 'susto' ? ex + 5 : ex + 10, r = s.ojo === 'susto' ? 13 : 19;
      pen.dot(px, ey + 2, r); pen.dot(px + r * 0.35, ey - r * 0.3, r * 0.34, '#ffffff');
    }
    const T = elipse(ex, ey, R, R);
    const parp = s.ojo === 'chulo' ? 0.46 : s.ojo === 'cansado' ? 0.62 : s.ojo === 'triste' ? 0.34 : 0;
    if (parp > 0) pen.clip(T, () => { const y = ey - R + 2 * R * parp, k = s.ojo === 'triste' ? 14 : s.ojo === 'chulo' ? -6 : 0; pen.poly([[ex - R - 9, ey - R - 9], [ex + R + 9, ey - R - 9], [ex + R + 9, y - k], [ex - R - 9, y + k]], osc, ow * 0.7); });
    pen.poly(T, null, ow * 0.6);
  }
  pen.stroke([[ex - 34, ey - R - 20 - s.ceja * 0.9], [ex + 38, ey - R - 20 + s.ceja * 1.3]], 13, INK);
  // gafas de aviador
  if (ad.gafas === 'vuelo') {
    pen.stroke(curva([[-86, -22], [-40, -34], [ex - R - 5, -26]], 6, false), 22, INK); pen.stroke(curva([[-86, -22], [-40, -34], [ex - R - 5, -26]], 6, false), 11, '#8a4a2a');
    g.save(); g.globalAlpha = 0.34; pen.poly(elipse(ex, ey, R + 8, R + 8), '#8fe6ff', 0); g.restore();
    pen.poly(elipse(ex, ey, R + 13, R + 13), null, 24); pen.poly(elipse(ex, ey, R + 13, R + 13), null, 9);
    g.strokeStyle = '#e8b13c'; g.lineWidth = 12; pen.path(elipse(ex, ey, R + 13, R + 13), true); g.stroke();
    pen.stroke([[ex - 22, ey - 26], [ex - 4, ey - 34]], 8, '#ffffff');
  }
  // gafas de sol
  if (ad.gafas === 'sol') {
    pen.stroke([[-84, -34], [ex - 40, ey - 16]], 15, INK); pen.stroke([[ex + 40, ey - 18], [ex + 62, ey - 10]], 13, INK);
    const F = curva([[ex - 50, ey - 28], [ex, ey - 38], [ex + 48, ey - 28], [ex + 46, ey + 18], [ex + 6, ey + 44], [ex - 38, ey + 26]], 8);
    pen.poly(F, '#2a2038', ow * 0.9);
    pen.clip(F, () => { pen.poly([[ex - 44, ey + 40], [ex - 8, ey - 44], [ex + 14, ey - 44], [ex - 22, ey + 48]], '#6a5a8c', 0); pen.poly([[ex + 2, ey + 48], [ex + 34, ey - 40], [ex + 42, ey - 40], [ex + 12, ey + 48]], '#4c3f6a', 0); });
    pen.poly(F, null, ow * 0.9);
  }
  g.restore();
}

/** dibuja la paloma en la tarjeta (600x1000, patas en y = 975) */
export function palomaLado(pen: Pen, c: ColoresPaloma, s: PosePaloma, ad: AdornosPaloma, light: number) {
  const g = pen.g, ow = 11, base = c.pluma, luz = mix(base, '#ffffff', 0.24), osc = mix(base, INK, 0.32), lejos = mix(base, INK, 0.20), punta = mix(base, INK, 0.62), pata = '#ff6a5a';
  const cuello = (P: P2[], y0: number, y1: number) => {
    const G = g.createLinearGradient(0, y0, 0, y1);
    G.addColorStop(0, luz); G.addColorStop(0.24, c.cuello[0]); G.addColorStop(0.58, c.cuello[1]); G.addColorStop(1, base);
    pen.path(P, true); g.fillStyle = G; g.fill();
    pen.clip(P, () => { for (let i = 0; i < 3; i++) for (let j = 0; j < 5; j++) pen.stroke(curva([[P[0][0] - 40 + j * 42 + (i % 2) * 20, y0 + (y1 - y0) * (0.30 + 0.20 * i)], [P[0][0] - 22 + j * 42 + (i % 2) * 20, y0 + (y1 - y0) * (0.30 + 0.20 * i) + 11], [P[0][0] - 4 + j * 42 + (i % 2) * 20, y0 + (y1 - y0) * (0.30 + 0.20 * i)]], 5, false), 4.5, mix(c.cuello[1], '#ffffff', 0.35)); });
  };
  const bufanda = (a: P2, b: P2, cola: number) => {
    if (!ad.bufanda) return;
    const v = ad.viento ?? 0, x = a[0], y = a[1];
    const F = curva([[x + 8, y - 8], [x - 60 - 60 * v, y + 40 * (1 - v) - 8 * v], [x - 118 - 90 * v, y + cola * (1 - v) + 10 * v], [x - 104 - 84 * v, y + cola * (1 - v) + 46 * v + 12], [x - 40 - 50 * v, y + 70 * (1 - v) + 34 * v], [x + 20, y + 28]], 7);
    pen.poly(F, mix(ad.bufanda, INK, 0.12), ow * 0.85);
    pen.line([a, b], ad.bufanda, 44);
  };
  g.save();
  g.translate(300 + s.tiembla, 975);
  if (s.modo === 'vuela') {
    g.translate(-38, -300); g.scale(0.74, 0.74); g.translate(0, 300); // de la cola al pico mide 760: entera en la tarjeta de 600
    // cola, ala de lejos, cuerpo, cuello, cabeza y ala de cerca
    const v = -300, C = curva([[-120, v - 20], [-300, v - 34], [-322, v - 4], [-316, v + 34], [-276, v + 62], [-110, v + 48]], 7);
    pen.poly(C, lejos, ow);
    pen.clip(C, () => pen.poly([[-330, v - 60], [-262, v - 60], [-250, v + 90], [-330, v + 90]], punta, 0));
    for (const k of [-14, 14, 40]) pen.stroke([[-300, v + k], [-190, v + k * 0.6]], 6, mix(base, INK, 0.45));
    pen.poly(C, null, ow);
    alaAbierta(pen, [92, v - 52], 120 + 8 * s.ala, 292, mix(luz, INK, 0.18), lejos, punta, light, ow, batir(0.14 + 0.84 * s.ala));
    for (const x of [-96, -70]) pen.line([[x, v + 78], [x - 62, v + 94]], pata, 13);
    const B = curva([[-150, v - 8], [-70, v - 78], [60, v - 92], [150, v - 48], [168, v + 16], [110, v + 84], [0, v + 104], [-100, v + 66]], 9);
    pen.shadedFill(B, luz, osc, light, 170, 0.45, 0.95, 1.3); pen.poly(B, null, ow);
    const H: P2 = [262 + s.cab[0], v - 112 - s.cab[1]];
    const N = curva([[78, v - 88], [150, v - 128], [H[0] - 40, H[1] - 40], [H[0] + 20, H[1] + 60], [196, v - 6], [150, v + 40], [96, v + 10]], 8);
    cuello(N, v - 150, v + 40); pen.poly(N, null, ow);
    pen.clip(B, () => pen.poly(elipse(96, v - 26, 56, 64), mix(luz, base, 0.4), 0));
    bufanda([H[0] - 74, H[1] + 34], [H[0] - 12, H[1] + 82], 60);
    cabeza(pen, c, s, ad, H, light, ow, s.cab[2] + 4);
    alaAbierta(pen, [36, v - 30], 108 + 8 * s.ala, 330, luz, base, punta, light, ow, batir(0.13 + 0.87 * s.ala));
  } else if (s.modo === 'carton') {
    // cuello y cabeza saliendo de un cartón de leche
    const T = -352, H: P2 = [16 + s.cab[0], T - 150 - s.cab[1]];
    if (ad.sinCarton) { const B = curva([[-190, T + 250], [-172, T + 96], [-84, T - 6], [70, T - 6], [140, T + 96], [150, T + 250]], 8); pen.shadedFill(B, luz, osc, light, 170, 0.45, 0.95, 1.3); pen.poly(B, null, ow); }
    else pen.poly([[-128, T], [-92, T - 66], [96, T - 66], [66, T]], '#cfe2f2', ow);
    const N = curva([[-62, T + 20], [-66, T - 60], [H[0] - 62, H[1] + 20], [H[0] + 44, H[1] + 40], [62, T - 40], [60, T + 20]], 8);
    cuello(N, H[1] + 30, T + 30); pen.poly(N, null, ow);
    bufanda([H[0] - 60, H[1] + 74], [H[0] + 44, H[1] + 84], 60);
    // costado, frente y solapa
    if (!ad.sinCarton) {
    pen.poly([[66, T], [152, T - 34], [152, -46], [66, 0]], '#a9c4e2', ow);
    pen.poly([[66, T], [152, T - 34], [152, T + 104], [66, T + 146]], '#2f6ad0', ow * 0.7);
    pen.poly([[-128, T], [66, T], [66, 0], [-128, 0]], '#ffffff', ow);
    pen.clip([[-128, T], [66, T], [66, 0], [-128, 0]], () => {
      for (const [x, y, a, b, r] of [[-96, -70, 48, 34, 20], [40, -40, 44, 30, -14], [30, -196, 30, 22, 30], [-118, -196, 26, 34, 0]]) pen.poly(elipse(x, y, a, b, r), '#2c2440', 0);
      pen.poly([[-140, T - 10], [80, T - 10], [80, T + 146], [-140, T + 146]], '#3f8cf0', 0);
      pen.poly([[-140, T + 134], [80, T + 134], [80, T + 150], [-140, T + 150]], '#ffd23c', 0);
    });
    pen.poly([[-128, T], [66, T], [66, 0], [-128, 0]], null, ow);
    g.font = '900 78px Outfit, Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    g.save(); g.translate(-31, 0); if (ad.espejo) g.scale(-1, 1);
    g.strokeStyle = INK; g.lineWidth = 14; g.strokeText('MILK', 0, T + 88); g.fillStyle = '#ffffff'; g.fillText('MILK', 0, T + 88); g.restore();
    pen.poly([[-128, T], [66, T], [40, T + 34], [-104, T + 34]], '#e6f0fa', ow * 0.85);
    }
    cabeza(pen, c, s, ad, H, light, ow, s.cab[2]);
    if (ad.medalla) { pen.stroke([[H[0] - 40, H[1] + 80], [H[0] + 2, T + 20], [H[0] + 44, H[1] + 82]], 13, '#e0364a'); }
  } else {
    // de pie: cola, patas, cuerpo, cuello, cabeza y ala plegada
    const e = 1 + 0.09 * s.erizo;
    const pt = (x: number, fase: number, col: string) => {
      const d = s.paso < 0 ? 0 : Math.sin(2 * Math.PI * (s.paso + fase)) * 40, u = s.paso < 0 ? 0 : Math.max(0, Math.cos(2 * Math.PI * (s.paso + fase))) * 26;
      pen.line([[x, -150], [x + d * 0.4 - 6, -80 - u * 0.5], [x + d, -14 - u]], col, 15);
      for (const k of [-26, 4, 34]) pen.line([[x + d, -12 - u], [x + d + k, -5 - u * 0.8]], col, 11);
    };
    pt(-26, 0.5, mix(pata, INK, 0.25));
    const C = curva([[-86, -262], [-232, -176], [-276, -132], [-262, -92], [-214, -92], [-70, -170]], 7);
    pen.poly(C, lejos, ow); pen.clip(C, () => pen.poly([[-300, -160], [-222, -190], [-180, -80], [-300, -60]], punta, 0)); pen.poly(C, null, ow);
    if (s.ala > 0.05) alaAbierta(pen, [40, -372], 70 + 40 * s.ala, 150 + 170 * s.ala, mix(luz, INK, 0.18), lejos, punta, light, ow);
    const B = curva([[-122, -214], [-86, -316], [10, -404], [104, -414], [156, -340], [146, -236], [76, -150], [-30, -128]].map(([x, y]): P2 => [x * e, (y + 260) * e - 260]), 9);
    pen.shadedFill(B, luz, osc, light, 170, 0.45, 0.95, 1.3); pen.poly(B, null, ow);
    pt(34, 0, pata);
    pen.poly(elipse(35, -66, 15, 13), c.anilla, 7);
    const H: P2 = [128 + s.cab[0], -590 - s.cab[1]];
    const N = curva([[14, -366], [36, -450], [H[0] - 74, H[1] + 14], [H[0] + 10, H[1] + 70], [H[0] * 0.35 + 118, -430], [158, -330], [92, -300]], 8);
    cuello(N, H[1] + 40, -310); pen.poly(N, null, ow);
    pen.clip(B, () => pen.poly(elipse(70, -322, 60, 52, -20), mix(luz, base, 0.4), 0));
    bufanda([H[0] - 66, H[1] + 72], [H[0] + 34, H[1] + 88], 90);
    if (ad.servilleta) pen.poly(curva([[H[0] - 40, H[1] + 82], [H[0] + 48, H[1] + 88], [H[0] + 66, H[1] + 190], [H[0] + 8, H[1] + 226], [H[0] - 52, H[1] + 184]], 5), '#ffffff', ow * 0.8);
    if (ad.medalla) {
      pen.stroke([[H[0] - 46, H[1] + 78], [104, -372], [H[0] + 46, H[1] + 84]], 14, '#e0364a');
      pen.poly(elipse(104, -340, 40, 40), ad.medalla, ow * 0.8); pen.poly(elipse(104, -340, 27, 27), mix(ad.medalla, '#ffffff', 0.4), 5);
    }
    cabeza(pen, c, s, ad, H, light, ow, s.cab[2]);
    if (s.ala > 0.05) alaAbierta(pen, [0, -340], 58 + 40 * s.ala, 160 + 180 * s.ala, luz, base, punta, light, ow);
    else {
      const A = curva([[72, -356], [10, -374], [-70, -316], [-160, -214], [-214, -140], [-150, -160], [-30, -186], [58, -248]], 9);
      pen.shadedFill(A, mix(luz, '#ffffff', 0.12), base, light, 150, 0.4, 0.9, 1.3);
      pen.clip(A, () => {
        for (const [a, b] of [[[-118, -290], [-8, -170]], [[-64, -330], [44, -206]]] as [P2, P2][]) pen.stroke(curva([a, [(a[0] + b[0]) / 2 - 16, (a[1] + b[1]) / 2 + 6], b], 6, false), 20, punta);
        pen.poly([[-230, -120], [-150, -230], [-96, -170], [-200, -100]], punta, 0);
      });
      pen.poly(A, null, ow);
    }
  }
  g.restore();
}
