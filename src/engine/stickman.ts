// Dibujo vectorial de personajes stickman 2D: cabeza blanca redonda, ojos negros,
// cejas expresivas, cuerpo de líneas, ropa, peinados, sombreros y accesorios.
import type { CharacterDef, CharStyle, Emote, Expression } from '../types';
import { clamp, ease } from '../util/math';
import { type Limb, type Pose, SK } from './poses';

type Ctx = CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D;

export interface DrawCharOpts {
  expression: Expression;
  pose: Pose;
  facing: 1 | -1;
  talkOpen: number;
  blink: number;
  emote: Emote;
  emoteT: number;
  time: number;
  alpha?: number;
  /** 'cartoon': cabeza grande sobre un cuerpo redondeado con la ropa pintada y extremidades muy finas.
   *  'clasico': cuerpo de palo con ropa en mangas y perneras. */
  style?: CharStyle;
  /**
   * Dirección horizontal de la luz principal en pantalla (-1 izquierda … 1 derecha). Mueve el brillo
   * y la sombra suave de la cabeza para que el personaje parezca iluminado por el escenario.
   */
  lightX?: number;
}

export type { CharStyle };

type EyeKind = 'dot' | 'wide' | 'happy' | 'closed' | 'squint' | 'half' | 'x' | 'heart' | 'tearful' | 'sad_closed';
type MouthKind = 'smile' | 'bigsmile' | 'grin' | 'frown' | 'o' | 'scream' | 'flat' | 'wavy' | 'smirk' | 'cry';
interface FaceSpec {
  eyes: EyeKind;
  eyeScale: number;
  brows: [number, number, number, number]; // izq interior, izq exterior, der interior, der exterior (dy, negativo = arriba)
  browY: number;
  mouth: MouthKind;
  mouthW: number;
  extras: ('tears' | 'stream' | 'blush' | 'sweat' | 'vein' | 'gloom' | 'shadow' | 'redface' | 'sparkle')[];
  lookY?: number;
  tilt?: number;
}

const FACES: Record<Expression, FaceSpec> = {
  neutral: { eyes: 'dot', eyeScale: 1, brows: [0, -0.02, 0, -0.02], browY: -0.44, mouth: 'flat', mouthW: 0.28, extras: [] },
  feliz: { eyes: 'dot', eyeScale: 1, brows: [-0.06, -0.02, -0.06, -0.02], browY: -0.47, mouth: 'smile', mouthW: 0.42, extras: [] },
  risa: { eyes: 'happy', eyeScale: 1, brows: [-0.1, -0.04, -0.1, -0.04], browY: -0.5, mouth: 'bigsmile', mouthW: 0.5, extras: [] },
  triste: { eyes: 'tearful', eyeScale: 1.05, brows: [-0.16, 0.06, -0.16, 0.06], browY: -0.44, mouth: 'frown', mouthW: 0.32, extras: [] },
  llorando: { eyes: 'sad_closed', eyeScale: 1, brows: [-0.2, 0.08, -0.2, 0.08], browY: -0.44, mouth: 'cry', mouthW: 0.42, extras: ['stream'] },
  enfadado: { eyes: 'squint', eyeScale: 1, brows: [0.14, -0.08, 0.14, -0.08], browY: -0.4, mouth: 'frown', mouthW: 0.34, extras: [] },
  furioso: { eyes: 'squint', eyeScale: 0.85, brows: [0.2, -0.12, 0.2, -0.12], browY: -0.38, mouth: 'grin', mouthW: 0.46, extras: ['vein', 'redface'] },
  sorprendido: { eyes: 'wide', eyeScale: 1.1, brows: [-0.2, -0.18, -0.2, -0.18], browY: -0.5, mouth: 'o', mouthW: 0.2, extras: [] },
  asustado: { eyes: 'wide', eyeScale: 1.05, brows: [-0.2, -0.02, -0.2, -0.02], browY: -0.5, mouth: 'wavy', mouthW: 0.38, extras: ['sweat', 'gloom'] },
  pensativo: { eyes: 'dot', eyeScale: 0.95, brows: [-0.14, -0.1, 0.04, 0.0], browY: -0.45, mouth: 'smirk', mouthW: 0.22, extras: [], lookY: -0.7 },
  confundido: { eyes: 'dot', eyeScale: 1, brows: [-0.16, -0.12, 0.08, 0.04], browY: -0.45, mouth: 'wavy', mouthW: 0.3, extras: [] },
  malvado: { eyes: 'half', eyeScale: 1, brows: [0.18, -0.14, 0.18, -0.14], browY: -0.4, mouth: 'smirk', mouthW: 0.42, extras: ['shadow'] },
  enamorado: { eyes: 'heart', eyeScale: 1.15, brows: [-0.08, -0.04, -0.08, -0.04], browY: -0.5, mouth: 'smile', mouthW: 0.36, extras: ['blush'] },
  cansado: { eyes: 'half', eyeScale: 1, brows: [-0.06, 0.06, -0.06, 0.06], browY: -0.4, mouth: 'flat', mouthW: 0.24, extras: [] },
  nervioso: { eyes: 'dot', eyeScale: 0.85, brows: [-0.14, 0.02, -0.14, 0.02], browY: -0.46, mouth: 'grin', mouthW: 0.4, extras: ['sweat'] },
  decidido: { eyes: 'squint', eyeScale: 1.05, brows: [0.1, -0.06, 0.1, -0.06], browY: -0.42, mouth: 'smirk', mouthW: 0.3, extras: ['sparkle'] },
  aburrido: { eyes: 'half', eyeScale: 1, brows: [0.02, 0.02, 0.02, 0.02], browY: -0.4, mouth: 'flat', mouthW: 0.26, extras: [] },
  avergonzado: { eyes: 'dot', eyeScale: 0.9, brows: [-0.14, 0.02, -0.14, 0.02], browY: -0.46, mouth: 'wavy', mouthW: 0.24, extras: ['blush', 'sweat'], lookY: 0.6 },
  orgulloso: { eyes: 'happy', eyeScale: 1, brows: [-0.12, -0.08, -0.12, -0.08], browY: -0.5, mouth: 'smirk', mouthW: 0.36, extras: ['sparkle'], tilt: -0.1 },
};

const BODY_LW = 0.027;
// Estilo cartoon: extremidades muy finas, cabeza un poco más grande y apoyada sobre el cuerpo
const CARTOON_LW = 0.0155;
const CARTOON_HEAD = 1.1;
const CARTOON_HEAD_SIT = 0.8;
const BEAN_BOTTOM = 0.075;

/** Parte superior (hombros) del cuerpo redondeado, relativa a la cadera. */
function beanTop(shoulderUp: number) {
  return -SK.torso + 0.012 - shoulderUp;
}

/** Contorno del cuerpo en forma de judía/pera: estrecho en los hombros y redondo abajo. */
function beanPath(ctx: Ctx, T: number, B: number) {
  const H = B - T;
  const wS = 0.08;
  const wM = 0.122;
  const yM = T + 0.66 * H;
  ctx.beginPath();
  ctx.moveTo(0, T);
  ctx.bezierCurveTo(0.055, T, 0.077, T + 0.02, wS, T + 0.05);
  ctx.bezierCurveTo(0.083, T + 0.2 * H, wM, T + 0.42 * H, wM, yM);
  ctx.bezierCurveTo(wM, B - 0.012, 0.072, B, 0, B);
  ctx.bezierCurveTo(-0.072, B, -wM, B - 0.012, -wM, yM);
  ctx.bezierCurveTo(-wM, T + 0.42 * H, -0.083, T + 0.2 * H, -wS, T + 0.05);
  ctx.bezierCurveTo(-0.077, T + 0.02, -0.055, T, 0, T);
  ctx.closePath();
}

function collarV(ctx: Ctx, T: number, color: string, line: string, depth = 0.06) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(-0.045, T + 0.004);
  ctx.lineTo(-0.003, T + depth);
  ctx.lineTo(-0.036, T + depth * 0.62);
  ctx.closePath();
  ctx.moveTo(0.045, T + 0.004);
  ctx.lineTo(0.003, T + depth);
  ctx.lineTo(0.036, T + depth * 0.62);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = line;
  ctx.lineWidth = 0.006;
  ctx.stroke();
}

function buttons(ctx: Ctx, x: number, y0: number, n: number, gap: number, color: string) {
  ctx.fillStyle = color;
  for (let i = 0; i < n; i++) {
    ctx.beginPath();
    ctx.arc(x, y0 + i * gap, 0.0065, 0, Math.PI * 2);
    ctx.fill();
  }
}

function belt(ctx: Ctx, y: number, color: string, buckle: string, line: string) {
  ctx.fillStyle = color;
  ctx.fillRect(-0.12, y - 0.011, 0.24, 0.022);
  ctx.strokeStyle = line;
  ctx.lineWidth = 0.005;
  ctx.beginPath();
  ctx.moveTo(-0.12, y - 0.011);
  ctx.lineTo(0.12, y - 0.011);
  ctx.moveTo(-0.12, y + 0.011);
  ctx.lineTo(0.12, y + 0.011);
  ctx.stroke();
  ctx.fillStyle = buckle;
  ctx.fillRect(-0.013, y - 0.012, 0.026, 0.024);
  ctx.strokeRect(-0.013, y - 0.012, 0.026, 0.024);
}

/** Cuerpo cartoon con la ropa pintada encima (camisa, traje, uniforme, armadura…). */
function drawBean(ctx: Ctx, def: CharacterDef, line: string, shoulderUp: number) {
  const T = beanTop(shoulderUp);
  const B = BEAN_BOTTOM;
  const W = -0.04; // cintura
  const c = def.topColor;
  const bc = def.bottomColor;
  const top = def.top;

  // Prendas que sobresalen por debajo del cuerpo (se dibujan detrás)
  const flare = (color: string, wTop: number, yTop: number, wBot: number, yBot: number) => {
    ctx.beginPath();
    ctx.moveTo(-wTop, yTop);
    ctx.quadraticCurveTo(-wBot * 0.95, (yTop + yBot) / 2, -wBot, yBot);
    ctx.quadraticCurveTo(0, yBot + 0.025, wBot, yBot);
    ctx.quadraticCurveTo(wBot * 0.95, (yTop + yBot) / 2, wTop, yTop);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
    ctx.strokeStyle = line;
    ctx.lineWidth = 0.009;
    ctx.stroke();
  };
  if (top === 'vestido') flare(c, 0.11, 0.0, 0.17, 0.18);
  else if (def.bottom === 'falda') flare(bc, 0.11, 0.0, 0.16, 0.16);
  if (top === 'tunica') flare(c, 0.11, 0.0, 0.135, 0.17);
  if (top === 'bata') {
    ctx.fillStyle = '#f4f6f8';
    ctx.strokeStyle = line;
    ctx.lineWidth = 0.008;
    for (const sx of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(sx * 0.115, -0.04);
      ctx.lineTo(sx * 0.13, 0.21);
      ctx.lineTo(sx * 0.018, 0.2);
      ctx.lineTo(sx * 0.018, 0.0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
  }

  // Relleno base y ropa (recortada a la silueta)
  beanPath(ctx, T, B);
  ctx.save();
  ctx.clip();
  ctx.fillStyle = top === 'ninguno' ? def.skinColor : top === 'bata' ? '#f4f6f8' : c;
  ctx.fillRect(-0.2, T - 0.05, 0.4, B - T + 0.1);

  // Parte de abajo: pantalón / falda (tela de la cintura hacia abajo)
  if (top !== 'vestido' && top !== 'tunica' && (def.bottom === 'pantalon' || def.bottom === 'corto' || def.bottom === 'falda')) {
    ctx.fillStyle = bc;
    ctx.fillRect(-0.2, W, 0.4, B - W + 0.05);
    if (def.bottom !== 'falda') {
      // costura central del pantalón
      ctx.strokeStyle = shade(bc, -0.35);
      ctx.lineWidth = 0.004;
      ctx.beginPath();
      ctx.moveTo(0, W + 0.02);
      ctx.lineTo(0, B);
      ctx.stroke();
    }
  }

  switch (top) {
    case 'camiseta':
      ctx.fillStyle = shade(c, -0.25);
      ctx.beginPath();
      ctx.ellipse(0, T, 0.045, 0.028, 0, 0, Math.PI);
      ctx.fill();
      break;
    case 'camisa':
      collarV(ctx, T, shade(c, 0.3), line);
      buttons(ctx, 0, T + 0.09, 4, 0.045, shade(c, -0.45));
      ctx.strokeStyle = shade(c, -0.2);
      ctx.lineWidth = 0.004;
      ctx.beginPath();
      ctx.moveTo(0.008, T + 0.06);
      ctx.lineTo(0.008, W);
      ctx.stroke();
      break;
    case 'uniforme': {
      collarV(ctx, T, shade(c, 0.2), line);
      buttons(ctx, 0, T + 0.09, 4, 0.045, '#e5e7eb');
      // bolsillos con solapa y placa
      ctx.lineWidth = 0.005;
      ctx.strokeStyle = line;
      for (const bx of [-0.072, 0.024]) {
        ctx.fillStyle = shade(c, -0.15);
        roundRect(ctx, bx, T + 0.1, 0.048, 0.045, 0.006);
        ctx.fill();
        ctx.stroke();
      }
      star(ctx, -0.048, T + 0.075, 0.02, '#facc15', line);
      belt(ctx, W, '#111827', '#d4d4d8', line);
      break;
    }
    case 'jersey': {
      ctx.fillStyle = shade(c, -0.25);
      ctx.beginPath();
      ctx.ellipse(0, T, 0.05, 0.03, 0, 0, Math.PI);
      ctx.fill();
      // franja con rombos
      ctx.fillStyle = shade(c, 0.3);
      for (let i = -3; i <= 3; i++) {
        const cx = i * 0.03;
        const cy = T + 0.12;
        ctx.beginPath();
        ctx.moveTo(cx, cy - 0.014);
        ctx.lineTo(cx + 0.012, cy);
        ctx.lineTo(cx, cy + 0.014);
        ctx.lineTo(cx - 0.012, cy);
        ctx.fill();
      }
      ctx.strokeStyle = shade(c, -0.25);
      ctx.lineWidth = 0.005;
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.moveTo(-0.12, W - 0.005 - i * 0.012);
        ctx.lineTo(0.12, W - 0.005 - i * 0.012);
        ctx.stroke();
      }
      break;
    }
    case 'traje': {
      // camisa blanca en V
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.moveTo(-0.05, T - 0.01);
      ctx.lineTo(0, T + 0.17);
      ctx.lineTo(0.05, T - 0.01);
      ctx.closePath();
      ctx.fill();
      // solapas
      ctx.fillStyle = shade(c, -0.28);
      ctx.strokeStyle = line;
      ctx.lineWidth = 0.006;
      ctx.beginPath();
      ctx.moveTo(-0.05, T);
      ctx.lineTo(-0.002, T + 0.17);
      ctx.lineTo(-0.066, T + 0.075);
      ctx.closePath();
      ctx.moveTo(0.05, T);
      ctx.lineTo(0.002, T + 0.17);
      ctx.lineTo(0.066, T + 0.075);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      buttons(ctx, 0.004, T + 0.2, 2, 0.045, shade(c, 0.4));
      // bolsillo de pecho con pañuelo
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(0.045, T + 0.1, 0.026, 0.008);
      break;
    }
    case 'sudadera': {
      ctx.fillStyle = shade(c, -0.12);
      ctx.strokeStyle = line;
      ctx.lineWidth = 0.006;
      ctx.beginPath();
      ctx.moveTo(-0.055, W - 0.075);
      ctx.lineTo(0.055, W - 0.075);
      ctx.lineTo(0.072, W + 0.012);
      ctx.lineTo(-0.072, W + 0.012);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = '#f1f5f9';
      ctx.lineWidth = 0.005;
      ctx.beginPath();
      ctx.moveTo(-0.016, T + 0.01);
      ctx.lineTo(-0.018, T + 0.08);
      ctx.moveTo(0.016, T + 0.01);
      ctx.lineTo(0.018, T + 0.08);
      ctx.stroke();
      ctx.fillStyle = shade(c, -0.3);
      ctx.fillRect(-0.12, W + 0.012, 0.24, 0.016);
      break;
    }
    case 'vestido': {
      ctx.fillStyle = shade(c, -0.25);
      ctx.beginPath();
      ctx.ellipse(0, T, 0.05, 0.034, 0, 0, Math.PI);
      ctx.fill();
      ctx.fillRect(-0.12, W - 0.012, 0.24, 0.02);
      break;
    }
    case 'bata': {
      // camisa interior entre las solapas de la bata
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.moveTo(-0.03, T - 0.01);
      ctx.lineTo(0.03, T - 0.01);
      ctx.lineTo(0.018, B);
      ctx.lineTo(-0.018, B);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = line;
      ctx.lineWidth = 0.005;
      ctx.stroke();
      collarV(ctx, T, '#ffffff', line, 0.07);
      ctx.strokeRect(0.045, T + 0.1, 0.035, 0.035);
      ctx.strokeStyle = '#2563eb';
      ctx.lineWidth = 0.006;
      ctx.beginPath();
      ctx.moveTo(0.056, T + 0.105);
      ctx.lineTo(0.056, T + 0.08);
      ctx.stroke();
      break;
    }
    case 'militar': {
      const blobs: [number, number, number, number, number, number][] = [
        [-0.06, T + 0.07, 0.04, 0.017, 0.4, -0.22],
        [0.05, T + 0.15, 0.045, 0.018, -0.3, -0.22],
        [-0.035, T + 0.23, 0.045, 0.016, 0.2, -0.22],
        [0.06, T + 0.27, 0.035, 0.015, 0.1, -0.22],
        [0.03, T + 0.05, 0.03, 0.013, -0.5, 0.16],
        [-0.07, T + 0.17, 0.032, 0.014, 0.6, 0.16],
        [0.0, T + 0.31, 0.04, 0.014, 0.0, 0.16],
      ];
      for (const [bx, by, rx, ry, rot, sh] of blobs) {
        ctx.fillStyle = shade(c, sh);
        ctx.beginPath();
        ctx.ellipse(bx, by, rx, ry, rot, 0, Math.PI * 2);
        ctx.fill();
      }
      collarV(ctx, T, shade(c, 0.1), line);
      ctx.strokeStyle = line;
      ctx.lineWidth = 0.005;
      for (const bx of [-0.074, 0.026]) {
        ctx.fillStyle = shade(c, -0.12);
        roundRect(ctx, bx, T + 0.085, 0.048, 0.05, 0.006);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(bx, T + 0.1);
        ctx.lineTo(bx + 0.048, T + 0.1);
        ctx.stroke();
      }
      buttons(ctx, 0, T + 0.09, 4, 0.045, '#3f3a2e');
      belt(ctx, W, '#3f3a2e', '#c8b273', line);
      break;
    }
    case 'armadura': {
      const g = ctx.createLinearGradient(-0.11, 0, 0.11, 0);
      g.addColorStop(0, shade(c, -0.35));
      g.addColorStop(0.42, shade(c, 0.45));
      g.addColorStop(1, shade(c, -0.4));
      ctx.fillStyle = g;
      ctx.fillRect(-0.2, T - 0.05, 0.4, B - T + 0.1);
      ctx.strokeStyle = shade(c, -0.55);
      ctx.lineWidth = 0.006;
      for (let i = 0; i < 4; i++) {
        const yy = T + 0.15 + i * 0.045;
        ctx.beginPath();
        ctx.moveTo(-0.12, yy);
        ctx.quadraticCurveTo(0, yy + 0.016, 0.12, yy);
        ctx.stroke();
      }
      belt(ctx, W + 0.02, '#44403c', '#ca8a04', line);
      break;
    }
    case 'tunica': {
      ctx.strokeStyle = '#a16207';
      ctx.lineWidth = 0.011;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-0.12, W);
      ctx.lineTo(0.12, W);
      ctx.stroke();
      ctx.strokeStyle = shade(c, -0.2);
      ctx.lineWidth = 0.004;
      for (const fx of [-0.05, 0, 0.05]) {
        ctx.beginPath();
        ctx.moveTo(fx * 0.6, T + 0.05);
        ctx.lineTo(fx, W - 0.01);
        ctx.stroke();
      }
      break;
    }
    case 'chaqueta': {
      ctx.fillStyle = '#f1f5f9';
      ctx.beginPath();
      ctx.moveTo(-0.034, T - 0.01);
      ctx.lineTo(0.034, T - 0.01);
      ctx.lineTo(0.026, B);
      ctx.lineTo(-0.026, B);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = line;
      ctx.lineWidth = 0.006;
      ctx.stroke();
      ctx.strokeStyle = '#9ca3af';
      ctx.lineWidth = 0.004;
      ctx.beginPath();
      ctx.moveTo(0.028, T + 0.01);
      ctx.lineTo(0.026, W + 0.03);
      ctx.stroke();
      // cuello de la chaqueta
      collarV(ctx, T, shade(c, -0.18), line, 0.05);
      break;
    }
  }

  // Volumen: luz por la izquierda, sombra suave a la derecha y abajo
  const gx = ctx.createLinearGradient(-0.11, 0, 0.11, 0);
  gx.addColorStop(0, 'rgba(255,255,255,0.14)');
  gx.addColorStop(0.45, 'rgba(255,255,255,0)');
  gx.addColorStop(1, 'rgba(0,0,0,0.2)');
  ctx.fillStyle = gx;
  ctx.fillRect(-0.2, T - 0.05, 0.4, B - T + 0.1);
  const gy = ctx.createLinearGradient(0, T, 0, B);
  gy.addColorStop(0.65, 'rgba(0,0,0,0)');
  gy.addColorStop(1, 'rgba(0,0,0,0.14)');
  ctx.fillStyle = gy;
  ctx.fillRect(-0.2, T - 0.05, 0.4, B - T + 0.1);
  ctx.restore();

  // Contorno
  beanPath(ctx, T, B);
  ctx.strokeStyle = line;
  ctx.lineWidth = 0.012;
  ctx.lineJoin = 'round';
  ctx.stroke();

  // Hombreras de la armadura (por fuera de la silueta)
  if (top === 'armadura') {
    ctx.lineWidth = 0.008;
    for (const sx of [-1, 1]) {
      ctx.fillStyle = shade(c, 0.15);
      ctx.beginPath();
      ctx.ellipse(sx * 0.08, T + 0.035, 0.05, 0.032, sx * 0.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  }
}

function limbPoints(sx: number, sy: number, l: Limb, l1: number, l2: number) {
  const ex = sx + Math.sin(l.a) * l1;
  const ey = sy + Math.cos(l.a) * l1;
  const hx = ex + Math.sin(l.b) * l2;
  const hy = ey + Math.cos(l.b) * l2;
  return { ex, ey, hx, hy };
}

function polyline(ctx: Ctx, pts: number[]) {
  ctx.beginPath();
  ctx.moveTo(pts[0], pts[1]);
  for (let i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]);
}

/** Recorta una polilínea a una fracción de su longitud. */
function partial(pts: number[], frac: number): number[] {
  let total = 0;
  const segs: number[] = [];
  for (let i = 2; i < pts.length; i += 2) {
    const d = Math.hypot(pts[i] - pts[i - 2], pts[i + 1] - pts[i - 1]);
    segs.push(d);
    total += d;
  }
  let remain = total * frac;
  const out = [pts[0], pts[1]];
  for (let i = 0; i < segs.length; i++) {
    const x0 = pts[i * 2];
    const y0 = pts[i * 2 + 1];
    const x1 = pts[i * 2 + 2];
    const y1 = pts[i * 2 + 3];
    if (remain >= segs[i]) {
      out.push(x1, y1);
      remain -= segs[i];
    } else {
      const k = segs[i] > 0 ? remain / segs[i] : 0;
      out.push(x0 + (x1 - x0) * k, y0 + (y1 - y0) * k);
      break;
    }
  }
  return out;
}

function strokeOutlined(ctx: Ctx, pts: number[], width: number, color: string, outline: string, olw: number, cap: CanvasLineCap = 'round') {
  ctx.lineCap = cap;
  ctx.lineJoin = 'round';
  polyline(ctx, pts);
  ctx.strokeStyle = outline;
  ctx.lineWidth = width + olw * 2;
  ctx.stroke();
  polyline(ctx, pts);
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.stroke();
}

function shade(hex: string, amt: number): string {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) return hex;
  const n = parseInt(m[1], 16);
  let r = (n >> 16) & 255;
  let g = (n >> 8) & 255;
  let b = n & 255;
  if (amt >= 0) {
    r += (255 - r) * amt;
    g += (255 - g) * amt;
    b += (255 - b) * amt;
  } else {
    r *= 1 + amt;
    g *= 1 + amt;
    b *= 1 + amt;
  }
  return `rgb(${r | 0},${g | 0},${b | 0})`;
}

const LONG_SLEEVES = new Set(['camisa', 'traje', 'sudadera', 'bata', 'chaqueta', 'jersey', 'uniforme', 'militar', 'armadura', 'tunica']);

export function drawStickman(ctx: Ctx, def: CharacterDef, x: number, y: number, pxH: number, o: DrawCharOpts) {
  const p = o.pose;
  const u = pxH * def.height;
  if (u < 2) return;
  const cartoon = (o.style ?? 'cartoon') === 'cartoon';
  const line = def.lineColor;
  // estilo cartoon: brazos y piernas muy finos
  const lw = (cartoon ? CARTOON_LW : BODY_LW) * def.build;
  const olw = 0.0075;
  const R = SK.headR * def.headSize * (cartoon ? CARTOON_HEAD : 1);

  ctx.save();
  if (o.alpha !== undefined) ctx.globalAlpha *= o.alpha;
  ctx.translate(x, y);
  ctx.scale(u * o.facing, u);
  const lift = Math.abs(Math.sin(p.rot)) * (R + 0.01);
  ctx.translate(p.x, p.y - lift);
  ctx.rotate(p.rot);

  const hipY = SK.hipY + p.hipDrop;
  const legStart = cartoon ? [-0.048, 0.048] : [-SK.hipX, SK.hipX];

  // ---------- Elementos traseros ----------
  ctx.save();
  ctx.translate(0, hipY);
  ctx.rotate(p.lean);
  if (def.extra === 'capa') drawCape(ctx, def, o.time, line);
  if (def.extra === 'fusil') drawRifleBack(ctx, def, line);
  if (def.species && def.species !== 'humano') drawTail(ctx, def, line, o.time);
  if (def.top === 'sudadera') {
    // capucha detrás del cuello
    ctx.beginPath();
    ctx.ellipse(0, -SK.torso + 0.005, 0.085, 0.045, 0, Math.PI, 0);
    ctx.fillStyle = shade(def.topColor, -0.2);
    ctx.fill();
    ctx.lineWidth = olw * 1.4;
    ctx.strokeStyle = line;
    ctx.stroke();
  }
  ctx.restore();

  // Pelo largo (parte trasera)
  if (def.hair === 'largo' || def.hair === 'coleta') {
    ctx.save();
    ctx.translate(0, hipY);
    ctx.rotate(p.lean);
    ctx.translate(0, cartoon ? beanTop(p.shoulderUp) : -SK.torso);
    ctx.rotate(p.headTilt);
    ctx.translate(0, -R * (cartoon ? CARTOON_HEAD_SIT : 0.92));
    ctx.scale(R, R);
    ctx.fillStyle = def.hairColor;
    ctx.strokeStyle = line;
    ctx.lineWidth = 0.1;
    if (def.hair === 'largo') {
      ctx.beginPath();
      ctx.moveTo(-1.08, -0.1);
      ctx.quadraticCurveTo(-1.25, 1.1, -0.95, 1.65);
      ctx.lineTo(0.95, 1.65);
      ctx.quadraticCurveTo(1.25, 1.1, 1.08, -0.1);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else {
      const sw = Math.sin(o.time * 3) * 0.08;
      ctx.beginPath();
      ctx.ellipse(-1.05, 0.5 + sw * 0.3, 0.32, 0.75, 0.35 + sw, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }

  // ---------- Piernas ----------
  const legPts: number[][] = [];
  for (let i = 0; i < 2; i++) {
    const lp = limbPoints(legStart[i], hipY, p.legs[i], SK.thigh, SK.shin);
    legPts.push([legStart[i], hipY, lp.ex, lp.ey, lp.hx, lp.hy]);
  }
  // pierna trasera primero (la que va hacia atrás)
  const order = p.legs[0].a < p.legs[1].a ? [0, 1] : [1, 0];
  for (const i of order) {
    const pts = legPts[i];
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    polyline(ctx, pts);
    ctx.strokeStyle = line;
    ctx.lineWidth = lw;
    ctx.stroke();
    if (cartoon) {
      // pie pequeño redondeado (zapato si lleva)
      const fx = pts[4];
      const fy = pts[5];
      ctx.beginPath();
      ctx.ellipse(fx + 0.012, fy - 0.004, 0.026, 0.014, 0, 0, Math.PI * 2);
      ctx.fillStyle = def.shoes ? def.shoesColor : line;
      ctx.fill();
      ctx.lineWidth = olw * 0.8;
      ctx.strokeStyle = line;
      ctx.stroke();
      continue;
    }
    if (def.bottom === 'pantalon') strokeOutlined(ctx, partial(pts, 0.93), 0.056, def.bottomColor, line, olw, 'butt');
    else if (def.bottom === 'corto') strokeOutlined(ctx, partial(pts, 0.42), 0.062, def.bottomColor, line, olw, 'butt');
    if (def.shoes) {
      const fx = pts[4];
      const fy = pts[5];
      ctx.beginPath();
      ctx.ellipse(fx + 0.018, fy - 0.004, 0.036, 0.019, 0, 0, Math.PI * 2);
      ctx.fillStyle = def.shoesColor;
      ctx.fill();
      ctx.lineWidth = olw;
      ctx.strokeStyle = line;
      ctx.stroke();
    }
  }
  // Cadera del pantalón (une las dos perneras)
  if (!cartoon && (def.bottom === 'pantalon' || def.bottom === 'corto')) {
    ctx.save();
    ctx.translate(0, hipY);
    ctx.beginPath();
    ctx.moveTo(-0.055, -0.03);
    ctx.lineTo(0.055, -0.03);
    ctx.lineTo(legPts[1][0] - hipY * 0 + 0.03, 0.05);
    ctx.lineTo(legPts[0][0] - 0.03, 0.05);
    ctx.closePath();
    ctx.fillStyle = def.bottomColor;
    ctx.fill();
    ctx.restore();
  }

  // ---------- Torso ----------
  ctx.save();
  ctx.translate(0, hipY);
  ctx.rotate(p.lean);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  if (cartoon) {
    drawBean(ctx, def, line, p.shoulderUp);
  } else {
    ctx.beginPath();
    ctx.moveTo(0, 0.005);
    ctx.lineTo(0, -SK.torso);
    ctx.strokeStyle = line;
    ctx.lineWidth = lw;
    ctx.stroke();
  }

  if (def.bottom === 'falda' && !cartoon) drawSkirt(ctx, def, line, olw);
  if (def.extra === 'mochila' && !cartoon) {
    ctx.fillStyle = shade(def.extraColor, -0.1);
    ctx.strokeStyle = line;
    ctx.lineWidth = olw;
    roundRect(ctx, -0.085, -0.22, 0.03, 0.17, 0.012);
    ctx.fill();
    ctx.stroke();
    roundRect(ctx, 0.055, -0.22, 0.03, 0.17, 0.012);
    ctx.fill();
    ctx.stroke();
  }
  if (!cartoon) drawTop(ctx, def, line, olw, p.shoulderUp);
  if (def.extra === 'fusil') {
    // correa del fusil cruzando el pecho
    ctx.strokeStyle = '#3f3a2e';
    ctx.lineWidth = 0.011;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-0.05, -0.245);
    ctx.lineTo(0.056, -0.03);
    ctx.stroke();
  }
  if (def.extra === 'espada') drawSword(ctx, def, line);
  if (def.extra === 'mochila') {
    ctx.strokeStyle = def.extraColor;
    ctx.lineWidth = 0.014;
    ctx.beginPath();
    ctx.moveTo(-0.045, -0.265);
    ctx.lineTo(-0.05, -0.12);
    ctx.moveTo(0.045, -0.265);
    ctx.lineTo(0.05, -0.12);
    ctx.stroke();
  }
  drawNeck(ctx, def, line, olw, o.time);

  const arms = () => drawArms(ctx, def, p, line, lw, olw, o.time, cartoon);
  if (!p.armsOverHead) arms();

  // ---------- Cabeza ----------
  ctx.save();
  // en el estilo cartoon la cabeza se apoya directamente sobre el cuerpo (sin cuello)
  ctx.translate(0, cartoon ? beanTop(p.shoulderUp) + p.shoulderUp * 0.3 : -SK.torso + p.shoulderUp * 0.3);
  const face = FACES[o.expression] ?? FACES.neutral;
  ctx.rotate(p.headTilt + (face.tilt ?? 0));
  ctx.translate(0, -R * (cartoon ? CARTOON_HEAD_SIT : 0.92));
  ctx.scale(R, R);
  drawHead(ctx, def, face, p, o, line);
  ctx.restore();

  if (p.armsOverHead) arms();
  ctx.restore(); // torso

  ctx.restore(); // personaje

  // Emote encima de la cabeza (sin voltear para que los símbolos se lean bien)
  if (o.emote !== 'ninguno') {
    const headTopY = y + u * (p.y - lift - 0.97 * Math.cos(p.rot) + p.hipDrop);
    const hx = x + u * o.facing * (0.13 + p.x);
    drawEmote(ctx, o.emote, hx, headTopY - u * 0.09, u, o.emoteT, o.time);
  }
}

function roundRect(ctx: Ctx, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function torsoShape(ctx: Ctx, top: number, bottom: number, wTop: number, wBot: number, neck: 'u' | 'v' | 'round' | 'none') {
  ctx.beginPath();
  ctx.moveTo(-0.04, top - 0.005);
  ctx.quadraticCurveTo(-wTop - 0.004, top - 0.004, -wTop, top + 0.022);
  ctx.lineTo(-wBot, bottom);
  ctx.lineTo(wBot, bottom);
  ctx.lineTo(wTop, top + 0.022);
  ctx.quadraticCurveTo(wTop + 0.004, top - 0.004, 0.04, top - 0.005);
  if (neck === 'u') ctx.quadraticCurveTo(0, top + 0.035, -0.04, top - 0.005);
  else if (neck === 'v') {
    ctx.lineTo(0, top + 0.07);
    ctx.closePath();
  } else if (neck === 'round') ctx.quadraticCurveTo(0, top + 0.02, -0.04, top - 0.005);
  else ctx.closePath();
}

function drawTop(ctx: Ctx, def: CharacterDef, line: string, olw: number, shoulderUp: number) {
  if (def.top === 'ninguno') return;
  const top = -SK.torso + 0.008 - shoulderUp;
  ctx.lineWidth = olw * 1.3;
  ctx.strokeStyle = line;
  ctx.lineJoin = 'round';
  const c = def.topColor;
  switch (def.top) {
    case 'camiseta':
    case 'jersey':
    case 'uniforme':
    case 'camisa': {
      torsoShape(ctx, top, 0.02, 0.068, 0.058, def.top === 'camisa' || def.top === 'uniforme' ? 'v' : def.top === 'jersey' ? 'round' : 'u');
      ctx.fillStyle = c;
      ctx.fill();
      ctx.stroke();
      if (def.top === 'camisa' || def.top === 'uniforme') {
        // cuello y botones
        ctx.fillStyle = shade(c, 0.25);
        ctx.beginPath();
        ctx.moveTo(-0.04, top - 0.006);
        ctx.lineTo(-0.002, top + 0.05);
        ctx.lineTo(-0.03, top + 0.03);
        ctx.closePath();
        ctx.moveTo(0.04, top - 0.006);
        ctx.lineTo(0.002, top + 0.05);
        ctx.lineTo(0.03, top + 0.03);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = line;
        for (let i = 0; i < 3; i++) {
          ctx.beginPath();
          ctx.arc(0, top + 0.1 + i * 0.06, 0.006, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      if (def.top === 'uniforme') {
        // placa
        star(ctx, -0.034, top + 0.08, 0.018, '#facc15', line);
        ctx.fillStyle = shade(c, -0.25);
        ctx.fillRect(-0.06, -0.02, 0.12, 0.022);
        ctx.fillStyle = '#d4d4d8';
        ctx.fillRect(-0.012, -0.02, 0.024, 0.022);
      }
      if (def.top === 'jersey') {
        ctx.strokeStyle = shade(c, -0.25);
        ctx.lineWidth = 0.006;
        for (let i = 0; i < 3; i++) {
          ctx.beginPath();
          ctx.moveTo(-0.057, 0.0 - i * 0.012);
          ctx.lineTo(0.057, 0.0 - i * 0.012);
          ctx.stroke();
        }
        // dibujo de rombos
        ctx.fillStyle = shade(c, 0.3);
        for (let i = -1; i <= 1; i++) {
          ctx.beginPath();
          ctx.moveTo(i * 0.035, top + 0.09);
          ctx.lineTo(i * 0.035 + 0.012, top + 0.105);
          ctx.lineTo(i * 0.035, top + 0.12);
          ctx.lineTo(i * 0.035 - 0.012, top + 0.105);
          ctx.fill();
        }
      }
      break;
    }
    case 'traje': {
      torsoShape(ctx, top, 0.045, 0.072, 0.064, 'none');
      ctx.fillStyle = c;
      ctx.fill();
      ctx.stroke();
      // camisa blanca en V
      ctx.beginPath();
      ctx.moveTo(-0.038, top - 0.002);
      ctx.lineTo(0, top + 0.13);
      ctx.lineTo(0.038, top - 0.002);
      ctx.closePath();
      ctx.fillStyle = '#f8fafc';
      ctx.fill();
      // solapas
      ctx.fillStyle = shade(c, -0.25);
      ctx.beginPath();
      ctx.moveTo(-0.04, top);
      ctx.lineTo(-0.002, top + 0.13);
      ctx.lineTo(-0.05, top + 0.06);
      ctx.closePath();
      ctx.moveTo(0.04, top);
      ctx.lineTo(0.002, top + 0.13);
      ctx.lineTo(0.05, top + 0.06);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = shade(c, 0.35);
      ctx.beginPath();
      ctx.arc(0.004, top + 0.17, 0.006, 0, Math.PI * 2);
      ctx.arc(0.004, top + 0.22, 0.006, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'sudadera': {
      torsoShape(ctx, top, 0.03, 0.072, 0.064, 'round');
      ctx.fillStyle = c;
      ctx.fill();
      ctx.stroke();
      // bolsillo canguro
      ctx.beginPath();
      ctx.moveTo(-0.04, -0.07);
      ctx.lineTo(0.04, -0.07);
      ctx.lineTo(0.05, 0.0);
      ctx.lineTo(-0.05, 0.0);
      ctx.closePath();
      ctx.fillStyle = shade(c, -0.12);
      ctx.fill();
      ctx.lineWidth = olw;
      ctx.stroke();
      // cordones
      ctx.strokeStyle = '#f1f5f9';
      ctx.lineWidth = 0.005;
      ctx.beginPath();
      ctx.moveTo(-0.014, top + 0.01);
      ctx.lineTo(-0.016, top + 0.07);
      ctx.moveTo(0.014, top + 0.01);
      ctx.lineTo(0.016, top + 0.07);
      ctx.stroke();
      break;
    }
    case 'vestido': {
      torsoShape(ctx, top, 0.0, 0.06, 0.05, 'u');
      ctx.fillStyle = c;
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-0.05, -0.005);
      ctx.quadraticCurveTo(-0.11, 0.12, -0.15, 0.21);
      ctx.quadraticCurveTo(0, 0.235, 0.15, 0.21);
      ctx.quadraticCurveTo(0.11, 0.12, 0.05, -0.005);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = shade(c, -0.25);
      ctx.fillRect(-0.052, -0.02, 0.104, 0.02);
      break;
    }
    case 'bata': {
      // camisa interior
      torsoShape(ctx, top, 0.02, 0.06, 0.055, 'v');
      ctx.fillStyle = c;
      ctx.fill();
      // bata blanca larga abierta
      const coat = '#f4f6f8';
      ctx.fillStyle = coat;
      ctx.beginPath();
      ctx.moveTo(-0.04, top - 0.004);
      ctx.quadraticCurveTo(-0.076, top - 0.004, -0.074, top + 0.022);
      ctx.lineTo(-0.095, 0.2);
      ctx.lineTo(-0.012, 0.2);
      ctx.lineTo(-0.018, top + 0.1);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0.04, top - 0.004);
      ctx.quadraticCurveTo(0.076, top - 0.004, 0.074, top + 0.022);
      ctx.lineTo(0.095, 0.2);
      ctx.lineTo(0.012, 0.2);
      ctx.lineTo(0.018, top + 0.1);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // bolsillo con boli
      ctx.strokeStyle = line;
      ctx.lineWidth = olw * 0.8;
      ctx.strokeRect(0.03, top + 0.07, 0.03, 0.03);
      ctx.strokeStyle = '#2563eb';
      ctx.lineWidth = 0.006;
      ctx.beginPath();
      ctx.moveTo(0.04, top + 0.075);
      ctx.lineTo(0.04, top + 0.05);
      ctx.stroke();
      break;
    }
    case 'militar': {
      torsoShape(ctx, top, 0.03, 0.07, 0.062, 'v');
      ctx.fillStyle = c;
      ctx.fill();
      // camuflaje
      ctx.save();
      ctx.clip();
      const blobs: [number, number, number, number, number, number][] = [
        [-0.04, top + 0.06, 0.026, 0.013, 0.4, -0.22],
        [0.036, top + 0.14, 0.03, 0.014, -0.3, -0.22],
        [-0.025, top + 0.21, 0.03, 0.012, 0.2, -0.22],
        [0.03, -0.012, 0.026, 0.011, 0.1, -0.22],
        [0.02, top + 0.045, 0.02, 0.01, -0.5, 0.16],
        [-0.045, top + 0.15, 0.022, 0.011, 0.6, 0.16],
      ];
      for (const [bx, by, rx, ry, rot, sh] of blobs) {
        ctx.fillStyle = shade(c, sh);
        ctx.beginPath();
        ctx.ellipse(bx, by, rx, ry, rot, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      torsoShape(ctx, top, 0.03, 0.07, 0.062, 'v');
      ctx.stroke();
      // cuello
      ctx.fillStyle = shade(c, 0.12);
      ctx.beginPath();
      ctx.moveTo(-0.04, top - 0.006);
      ctx.lineTo(-0.002, top + 0.05);
      ctx.lineTo(-0.03, top + 0.03);
      ctx.closePath();
      ctx.moveTo(0.04, top - 0.006);
      ctx.lineTo(0.002, top + 0.05);
      ctx.lineTo(0.03, top + 0.03);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // bolsillos del pecho con solapa
      ctx.lineWidth = olw;
      for (const bx of [-0.054, 0.019]) {
        ctx.fillStyle = shade(c, -0.12);
        roundRect(ctx, bx, top + 0.075, 0.035, 0.036, 0.005);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(bx, top + 0.087);
        ctx.lineTo(bx + 0.035, top + 0.087);
        ctx.stroke();
      }
      // cinturón
      ctx.fillStyle = '#3f3a2e';
      ctx.fillRect(-0.064, -0.012, 0.128, 0.022);
      ctx.strokeRect(-0.064, -0.012, 0.128, 0.022);
      ctx.fillStyle = '#c8b273';
      ctx.fillRect(-0.011, -0.012, 0.022, 0.022);
      break;
    }
    case 'armadura': {
      torsoShape(ctx, top, 0.04, 0.074, 0.064, 'round');
      const g = ctx.createLinearGradient(-0.07, 0, 0.07, 0);
      g.addColorStop(0, shade(c, -0.3));
      g.addColorStop(0.45, shade(c, 0.4));
      g.addColorStop(1, shade(c, -0.35));
      ctx.fillStyle = g;
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = shade(c, -0.5);
      ctx.lineWidth = olw * 0.8;
      for (let i = 0; i < 3; i++) {
        const yy = top + 0.13 + i * 0.045;
        ctx.beginPath();
        ctx.moveTo(-0.064, yy);
        ctx.quadraticCurveTo(0, yy + 0.012, 0.064, yy);
        ctx.stroke();
      }
      // hombreras
      ctx.strokeStyle = line;
      ctx.lineWidth = olw * 1.2;
      for (const sx of [-1, 1]) {
        ctx.fillStyle = shade(c, 0.15);
        ctx.beginPath();
        ctx.ellipse(sx * 0.062, top + 0.02, 0.034, 0.024, sx * 0.3, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.fillStyle = '#44403c';
      ctx.fillRect(-0.064, -0.012, 0.128, 0.02);
      ctx.strokeRect(-0.064, -0.012, 0.128, 0.02);
      break;
    }
    case 'tunica': {
      torsoShape(ctx, top, 0.0, 0.066, 0.06, 'round');
      ctx.fillStyle = c;
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-0.06, -0.005);
      ctx.lineTo(-0.088, 0.17);
      ctx.quadraticCurveTo(0, 0.185, 0.088, 0.17);
      ctx.lineTo(0.06, -0.005);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // cinturón de cuerda
      ctx.strokeStyle = '#a16207';
      ctx.lineWidth = 0.009;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-0.062, -0.01);
      ctx.lineTo(0.062, -0.01);
      ctx.moveTo(0.02, -0.01);
      ctx.lineTo(0.026, 0.06);
      ctx.stroke();
      break;
    }
    case 'chaqueta': {
      torsoShape(ctx, top, 0.035, 0.072, 0.064, 'none');
      ctx.fillStyle = c;
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#f1f5f9';
      ctx.beginPath();
      ctx.moveTo(-0.03, top);
      ctx.lineTo(0.03, top);
      ctx.lineTo(0.022, 0.035);
      ctx.lineTo(-0.022, 0.035);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = line;
      ctx.lineWidth = olw;
      ctx.stroke();
      ctx.strokeStyle = '#9ca3af';
      ctx.beginPath();
      ctx.moveTo(0.023, top + 0.01);
      ctx.lineTo(0.023, 0.03);
      ctx.stroke();
      break;
    }
  }
}

function drawRifleBack(ctx: Ctx, def: CharacterDef, line: string) {
  ctx.save();
  ctx.translate(0, -0.14);
  ctx.rotate(-0.55);
  ctx.strokeStyle = line;
  ctx.lineWidth = 0.008;
  ctx.lineJoin = 'round';
  // culata
  ctx.fillStyle = def.extraColor;
  ctx.beginPath();
  ctx.moveTo(-0.022, 0.14);
  ctx.lineTo(0.022, 0.14);
  ctx.lineTo(0.014, 0.03);
  ctx.lineTo(-0.012, 0.03);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // guardamanos
  roundRect(ctx, -0.012, -0.1, 0.024, 0.135, 0.006);
  ctx.fill();
  ctx.stroke();
  // cañón
  ctx.fillStyle = '#374151';
  roundRect(ctx, -0.006, -0.26, 0.012, 0.17, 0.003);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawSword(ctx: Ctx, def: CharacterDef, line: string) {
  ctx.save();
  ctx.translate(-0.052, -0.012);
  ctx.rotate(0.45);
  ctx.strokeStyle = line;
  ctx.lineWidth = 0.007;
  ctx.fillStyle = def.extraColor;
  roundRect(ctx, -0.009, 0, 0.018, 0.21, 0.008);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#ca8a04';
  roundRect(ctx, -0.032, -0.008, 0.064, 0.013, 0.004);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#44403c';
  roundRect(ctx, -0.006, -0.052, 0.012, 0.044, 0.003);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#ca8a04';
  ctx.beginPath();
  ctx.arc(0, -0.058, 0.011, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawSkirt(ctx: Ctx, def: CharacterDef, line: string, olw: number) {
  ctx.beginPath();
  ctx.moveTo(-0.055, -0.01);
  ctx.lineTo(-0.12, 0.15);
  ctx.quadraticCurveTo(0, 0.17, 0.12, 0.15);
  ctx.lineTo(0.055, -0.01);
  ctx.closePath();
  ctx.fillStyle = def.bottomColor;
  ctx.fill();
  ctx.strokeStyle = line;
  ctx.lineWidth = olw * 1.3;
  ctx.stroke();
}

function drawCape(ctx: Ctx, def: CharacterDef, t: number, line: string) {
  const sway = Math.sin(t * 2.4) * 0.03;
  ctx.beginPath();
  ctx.moveTo(-0.06, -SK.torso + 0.02);
  ctx.quadraticCurveTo(-0.16 + sway, 0.0, -0.2 + sway * 2, 0.3);
  ctx.quadraticCurveTo(0, 0.34 + sway, 0.2 + sway * 2, 0.3);
  ctx.quadraticCurveTo(0.16 + sway, 0.0, 0.06, -SK.torso + 0.02);
  ctx.closePath();
  ctx.fillStyle = def.extraColor;
  ctx.fill();
  ctx.strokeStyle = line;
  ctx.lineWidth = 0.009;
  ctx.stroke();
}

function star(ctx: Ctx, x: number, y: number, r: number, fill: string, line: string) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rr = i % 2 ? r * 0.45 : r;
    ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
  }
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = line;
  ctx.lineWidth = r * 0.25;
  ctx.stroke();
}

function drawNeck(ctx: Ctx, def: CharacterDef, line: string, olw: number, t: number) {
  const top = -SK.torso;
  ctx.strokeStyle = line;
  ctx.lineWidth = olw;
  switch (def.neck) {
    case 'corbata':
      ctx.fillStyle = def.neckColor;
      ctx.beginPath();
      ctx.moveTo(-0.012, top + 0.012);
      ctx.lineTo(0.012, top + 0.012);
      ctx.lineTo(0.008, top + 0.03);
      ctx.lineTo(-0.008, top + 0.03);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-0.008, top + 0.03);
      ctx.lineTo(0.008, top + 0.03);
      ctx.lineTo(0.018, top + 0.15);
      ctx.lineTo(0, top + 0.175);
      ctx.lineTo(-0.018, top + 0.15);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;
    case 'pajarita':
      ctx.fillStyle = def.neckColor;
      ctx.beginPath();
      ctx.moveTo(0, top + 0.02);
      ctx.lineTo(-0.035, top + 0.002);
      ctx.lineTo(-0.035, top + 0.038);
      ctx.closePath();
      ctx.moveTo(0, top + 0.02);
      ctx.lineTo(0.035, top + 0.002);
      ctx.lineTo(0.035, top + 0.038);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, top + 0.02, 0.008, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      break;
    case 'bufanda': {
      ctx.fillStyle = def.neckColor;
      roundRect(ctx, -0.06, top - 0.01, 0.12, 0.035, 0.015);
      ctx.fill();
      ctx.stroke();
      const sw = Math.sin(t * 2.5) * 0.01;
      ctx.beginPath();
      ctx.moveTo(0.02, top + 0.015);
      ctx.lineTo(0.045 + sw, top + 0.14);
      ctx.lineTo(0.015 + sw, top + 0.145);
      ctx.lineTo(0.0, top + 0.02);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;
    }
    case 'collar':
      ctx.strokeStyle = '#eab308';
      ctx.lineWidth = 0.005;
      ctx.beginPath();
      ctx.arc(0, top - 0.01, 0.045, 0.35, Math.PI - 0.35);
      ctx.stroke();
      ctx.fillStyle = def.neckColor;
      ctx.beginPath();
      ctx.arc(0, top + 0.04, 0.01, 0, Math.PI * 2);
      ctx.fill();
      break;
  }
}

function drawArms(ctx: Ctx, def: CharacterDef, p: Pose, line: string, lw: number, olw: number, t: number, cartoon = false) {
  const sleeveLong = LONG_SLEEVES.has(def.top);
  const hasSleeve = !cartoon && def.top !== 'ninguno' && def.top !== 'vestido';
  const sleeveColor = def.top === 'bata' ? '#f4f6f8' : def.topColor;
  const sides = [-1, 1];
  const hands: { x: number; y: number }[] = [];
  for (let i = 0; i < 2; i++) {
    // cartoon: los brazos salen de los lados del cuerpo redondeado
    const sx = sides[i] * (cartoon ? 0.078 : SK.shoulderX);
    const sy = cartoon ? beanTop(p.shoulderUp) + 0.05 : SK.shoulderY - p.shoulderUp;
    const lp = limbPoints(sx, sy, p.arms[i], SK.upperArm, SK.foreArm);
    const pts = [sx, sy, lp.ex, lp.ey, lp.hx, lp.hy];
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    polyline(ctx, pts);
    ctx.strokeStyle = line;
    ctx.lineWidth = lw;
    ctx.stroke();
    if (hasSleeve) {
      const frac = sleeveLong ? 0.9 : 0.3;
      strokeOutlined(ctx, partial(pts, frac), 0.046, sleeveColor, line, olw, 'butt');
    }
    // mano
    ctx.beginPath();
    ctx.arc(lp.hx, lp.hy, cartoon ? lw * 1.1 : lw * 0.85, 0, Math.PI * 2);
    ctx.fillStyle = line;
    ctx.fill();
    hands.push({ x: lp.hx, y: lp.hy });
  }
  // Objetos en la mano
  if (p.prop === 'telefono') {
    const h = hands[1];
    ctx.save();
    ctx.translate(h.x - 0.006, h.y - 0.02);
    ctx.rotate(-0.25);
    ctx.fillStyle = '#111827';
    roundRect(ctx, -0.014, -0.035, 0.028, 0.07, 0.006);
    ctx.fill();
    ctx.restore();
  } else if (p.prop === 'movil') {
    const cx = (hands[0].x + hands[1].x) / 2;
    const cy = (hands[0].y + hands[1].y) / 2 - 0.012;
    ctx.fillStyle = '#111827';
    roundRect(ctx, cx - 0.022, cy - 0.034, 0.044, 0.062, 0.006);
    ctx.fill();
    ctx.fillStyle = '#7dd3fc';
    roundRect(ctx, cx - 0.017, cy - 0.029, 0.034, 0.05, 0.004);
    ctx.fill();
  }
  if (def.extra === 'maletin') {
    const h = hands[0];
    ctx.fillStyle = def.extraColor;
    ctx.strokeStyle = line;
    ctx.lineWidth = olw;
    roundRect(ctx, h.x - 0.06, h.y + 0.012, 0.12, 0.085, 0.01);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(h.x - 0.02, h.y + 0.012);
    ctx.lineTo(h.x - 0.02, h.y - 0.002);
    ctx.lineTo(h.x + 0.02, h.y - 0.002);
    ctx.lineTo(h.x + 0.02, h.y + 0.012);
    ctx.stroke();
  } else if (def.extra === 'baston') {
    const h = hands[1];
    ctx.strokeStyle = def.extraColor;
    ctx.lineWidth = 0.012;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(h.x, h.y);
    ctx.lineTo(h.x + 0.05, h.y + 0.4);
    ctx.stroke();
  }
}

function drawHead(ctx: Ctx, def: CharacterDef, f: FaceSpec, p: Pose, o: DrawCharOpts, line: string) {
  const t = o.time;
  const animal = def.species && def.species !== 'humano' ? def.species : null;
  if (animal) drawAnimalBehind(ctx, def, animal, line);
  // Cabeza
  ctx.beginPath();
  ctx.arc(0, 0, 1, 0, Math.PI * 2);
  ctx.fillStyle = def.skinColor;
  ctx.fill();
  // volumen suave: la cabeza se oscurece hacia el lado contrario a la luz del escenario (sensación de
  // esfera iluminada). El dibujo está volteado según hacia dónde mira, por eso se multiplica por facing.
  {
    const lit = o.lightX !== undefined;
    const lx = lit ? clamp(o.lightX!, -1, 1) * o.facing : 0;
    const g = lit
      ? ctx.createRadialGradient(lx * 0.32, -0.35, 0.2, -lx * 0.08, 0, 1.02)
      : ctx.createRadialGradient(-0.25, -0.35, 0.2, 0, 0, 1.02);
    g.addColorStop(0, 'rgba(255,255,255,0)');
    g.addColorStop(0.72, 'rgba(0,0,0,0.02)');
    g.addColorStop(1, lit ? 'rgba(40,40,60,0.2)' : 'rgba(40,40,60,0.16)');
    ctx.fillStyle = g;
    ctx.fill();
  }
  if (f.extras.includes('redface')) {
    const g = ctx.createLinearGradient(0, -1, 0, 1);
    g.addColorStop(0, 'rgba(220,38,38,0.65)');
    g.addColorStop(0.7, 'rgba(220,38,38,0.1)');
    g.addColorStop(1, 'rgba(220,38,38,0)');
    ctx.fillStyle = g;
    ctx.fill();
  }
  if (f.extras.includes('shadow')) {
    const g = ctx.createLinearGradient(0, -1, 0, 0.2);
    g.addColorStop(0, 'rgba(60,20,90,0.55)');
    g.addColorStop(1, 'rgba(60,20,90,0)');
    ctx.fillStyle = g;
    ctx.fill();
  }
  ctx.lineWidth = 0.13;
  ctx.strokeStyle = line;
  ctx.stroke();

  const look = clamp(p.look, -1, 1);
  const fx = look * 0.2;
  const lookY = (f.lookY ?? 0) * 0.5 + p.lookY * 0.5;
  const spread = 0.32 * (1 - Math.abs(look) * 0.12);

  // Mejillas
  if (def.cheeks || f.extras.includes('blush')) {
    ctx.fillStyle = f.extras.includes('blush') ? 'rgba(244,63,94,0.5)' : 'rgba(251,113,133,0.35)';
    ctx.beginPath();
    ctx.ellipse(fx - 0.55, 0.2, 0.2, 0.11, 0, 0, Math.PI * 2);
    ctx.ellipse(fx + 0.55, 0.2, 0.2, 0.11, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  if (f.extras.includes('gloom')) {
    ctx.strokeStyle = 'rgba(79,70,229,0.55)';
    ctx.lineWidth = 0.06;
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath();
      ctx.moveTo(fx + i * 0.16, -0.95 + Math.abs(i) * 0.08);
      ctx.lineTo(fx + i * 0.16, -0.6);
      ctx.stroke();
    }
  }

  if (animal) {
    drawAnimalFace(ctx, def, animal, fx, line);
    // el contorno de la cabeza se repasa: las manchas de la cara no lo tapan
    ctx.beginPath();
    ctx.arc(0, 0, 1, 0, Math.PI * 2);
    ctx.lineWidth = 0.13;
    ctx.strokeStyle = line;
    ctx.stroke();
  }

  // Ojos
  const hideEyes = def.face === 'gafas_sol';
  const blink = o.blink;
  const ey = -0.04 + lookY * 0.1;
  const px = look * 0.05;
  for (const s of [-1, 1]) {
    const ex = fx + s * spread;
    if (hideEyes) break;
    if (def.face === 'parche' && s === -1) continue;
    drawEye(ctx, f.eyes, ex, ey, f.eyeScale, blink, px, lookY, s, line, t);
  }

  // Cejas
  ctx.strokeStyle = line;
  ctx.lineCap = 'round';
  ctx.lineWidth = 0.13;
  const b = f.brows;
  const by = f.browY - (f.eyes === 'wide' ? 0.06 : 0);
  for (const s of [-1, 1]) {
    const inner = s < 0 ? b[0] : b[2];
    const outer = s < 0 ? b[1] : b[3];
    const ix = fx + s * 0.13;
    const ox = fx + s * 0.5;
    ctx.beginPath();
    ctx.moveTo(ix, by + inner);
    ctx.quadraticCurveTo((ix + ox) / 2, by + (inner + outer) / 2 - 0.05, ox, by + outer);
    ctx.stroke();
  }

  if (animal) drawAnimalNose(ctx, def, animal, fx * 0.85, line);

  // Barba antes de la boca
  if (def.face === 'barba') {
    ctx.fillStyle = def.hairColor;
    ctx.beginPath();
    ctx.moveTo(-0.92, 0.1);
    ctx.quadraticCurveTo(-0.8, 1.15, 0, 1.12);
    ctx.quadraticCurveTo(0.8, 1.15, 0.92, 0.1);
    ctx.quadraticCurveTo(0.5, 0.45, fx, 0.28);
    ctx.quadraticCurveTo(-0.5, 0.45, -0.92, 0.1);
    ctx.fill();
    ctx.strokeStyle = line;
    ctx.lineWidth = 0.08;
    ctx.stroke();
  }

  // Boca
  if (def.face !== 'mascarilla') drawMouth(ctx, f, fx * 0.85, 0.45 + lookY * 0.05, o.talkOpen + p.mouthOpen, line, def.face === 'barba');

  if (def.face === 'bigote') {
    ctx.fillStyle = def.hairColor;
    ctx.beginPath();
    const mx = fx * 0.85;
    ctx.moveTo(mx, 0.22);
    ctx.quadraticCurveTo(mx - 0.25, 0.1, mx - 0.45, 0.35);
    ctx.quadraticCurveTo(mx - 0.2, 0.3, mx, 0.32);
    ctx.quadraticCurveTo(mx + 0.2, 0.3, mx + 0.45, 0.35);
    ctx.quadraticCurveTo(mx + 0.25, 0.1, mx, 0.22);
    ctx.fill();
  }

  // Extras faciales
  if (f.extras.includes('stream')) {
    ctx.fillStyle = 'rgba(56,189,248,0.85)';
    for (const s of [-1, 1]) {
      const ex = fx + s * spread;
      const wob = Math.sin(t * 9 + s) * 0.03;
      ctx.beginPath();
      ctx.moveTo(ex - 0.08, ey + 0.08);
      ctx.quadraticCurveTo(ex - 0.12 + wob, ey + 0.7, ex - 0.06, 1.0);
      ctx.lineTo(ex + 0.06, 1.0);
      ctx.quadraticCurveTo(ex + 0.12 + wob, ey + 0.7, ex + 0.08, ey + 0.08);
      ctx.fill();
    }
  }
  if (f.extras.includes('sweat')) {
    const k = (t * 0.8) % 1;
    ctx.fillStyle = '#7dd3fc';
    ctx.strokeStyle = '#0284c7';
    ctx.lineWidth = 0.05;
    const sx = 0.78;
    const sy = -0.45 + k * 0.4;
    ctx.beginPath();
    ctx.moveTo(sx, sy - 0.2);
    ctx.quadraticCurveTo(sx + 0.14, sy, sx, sy + 0.08);
    ctx.quadraticCurveTo(sx - 0.14, sy, sx, sy - 0.2);
    ctx.fill();
    ctx.stroke();
  }
  if (f.extras.includes('vein')) {
    ctx.strokeStyle = '#dc2626';
    ctx.lineWidth = 0.08;
    const vx = 0.55;
    const vy = -0.62;
    const pulse = 1 + Math.sin(t * 10) * 0.12;
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2 + Math.PI / 4;
      ctx.beginPath();
      ctx.arc(vx + Math.cos(a) * 0.14 * pulse, vy + Math.sin(a) * 0.14 * pulse, 0.08 * pulse, a + Math.PI * 0.6, a + Math.PI * 1.4);
      ctx.stroke();
    }
  }
  if (f.extras.includes('sparkle')) {
    const k = (Math.sin(t * 4) + 1) / 2;
    starburst(ctx, fx + spread + 0.25, ey - 0.25, 0.12 + k * 0.06, '#ffffff', line);
  }

  // Pelo
  drawHair(ctx, def, line, t);
  // Accesorios de cara
  drawFaceAcc(ctx, def, fx, spread, ey, line);
  // Sombrero
  drawHat(ctx, def, line);
  // Orejas de punta por encima del sombrero (como si salieran por dos agujeros)
  if (animal) drawAnimalTopEars(ctx, def, animal, line);
}

// ---------------------------------------------------------------- animales
// Mismo estilo que las personas: contorno negro, formas simples. Coordenadas de la cabeza (radio 1)
// y, para la cola, del cuerpo (altura 1, la espalda hacia -x).
type AnimalKind = Exclude<CharacterDef['species'], 'humano' | undefined>;
const onHead = (a: number, r: number): [number, number] => [Math.sin(a) * r, -Math.cos(a) * r];

function drawAnimalBehind(ctx: Ctx, def: CharacterDef, sp: AnimalKind, line: string) {
  const fur = def.skinColor;
  ctx.lineWidth = 0.11;
  ctx.strokeStyle = line;
  ctx.lineJoin = 'round';
  const disc = (x: number, y: number, r: number, fill: string, stroke = true) => {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = fill;
    ctx.fill();
    if (stroke) ctx.stroke();
  };
  switch (sp) {
    case 'leon': {
      // melena: corona de mechones alrededor de la cabeza
      ctx.beginPath();
      const n = 14;
      for (let i = 0; i <= n; i++) {
        const a0 = (i / n) * Math.PI * 2;
        const [x0, y0] = onHead(a0, 1.18);
        if (i === 0) ctx.moveTo(x0, y0);
        else ctx.quadraticCurveTo(...onHead(a0 - Math.PI / n, 1.5), x0, y0);
      }
      ctx.closePath();
      ctx.fillStyle = def.hairColor;
      ctx.fill();
      ctx.stroke();
      for (const s of [-1, 1]) {
        const [x, y] = onHead(s * 0.72, 1.05);
        disc(x, y, 0.24, fur);
        disc(x, y, 0.12, shade(fur, -0.25), false);
      }
      break;
    }
    case 'oso':
      for (const s of [-1, 1]) {
        const [x, y] = onHead(s * 0.72, 0.98);
        disc(x, y, 0.32, fur);
        disc(...onHead(s * 0.72, 1.04), 0.16, shade(fur, -0.25), false);
      }
      break;
    case 'raton':
      for (const s of [-1, 1]) {
        const [x, y] = onHead(s * 0.85, 1.0);
        disc(x, y, 0.52, fur);
        disc(...onHead(s * 0.85, 1.08), 0.32, '#f9a8d4', false);
      }
      break;
    case 'mono':
      for (const s of [-1, 1]) {
        disc(s * 1.02, 0.05, 0.3, fur);
        disc(s * 1.06, 0.05, 0.16, shade(fur, 0.45), false);
      }
      break;
    case 'dinosaurio':
      // placas sobre la cabeza (nacen por detrás: la cabeza tapa su base)
      for (const a of [-0.62, -0.2, 0.22, 0.64]) {
        const r = 1.36 - Math.abs(a) * 0.18;
        ctx.beginPath();
        ctx.moveTo(...onHead(a - 0.2, 0.86));
        ctx.lineTo(...onHead(a, r));
        ctx.lineTo(...onHead(a + 0.2, 0.86));
        ctx.closePath();
        ctx.fillStyle = shade(fur, -0.28);
        ctx.fill();
        ctx.stroke();
      }
      break;
    case 'conejo':
      for (const s of [-1, 1]) {
        ctx.save();
        ctx.translate(...onHead(s * 0.32, 1.45));
        ctx.rotate(s * 0.28);
        ctx.beginPath();
        ctx.ellipse(0, 0, 0.21, 0.66, 0, 0, Math.PI * 2);
        ctx.fillStyle = fur;
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.ellipse(0, 0.06, 0.1, 0.48, 0, 0, Math.PI * 2);
        ctx.fillStyle = '#f9a8d4';
        ctx.fill();
        ctx.restore();
      }
      break;
  }
}

function drawAnimalFace(ctx: Ctx, def: CharacterDef, sp: AnimalKind, fx: number, line: string) {
  const fur = def.skinColor;
  const mx = fx * 0.85;
  ctx.lineWidth = 0.06;
  ctx.strokeStyle = line;
  switch (sp) {
    case 'oso':
    case 'leon':
      ctx.beginPath();
      ctx.ellipse(mx, 0.38, 0.38, 0.28, 0, 0, Math.PI * 2);
      ctx.fillStyle = shade(fur, 0.4);
      ctx.fill();
      ctx.stroke();
      break;
    case 'zorro':
      // carrillos blancos
      ctx.beginPath();
      ctx.moveTo(-0.98, 0.12);
      ctx.quadraticCurveTo(-0.55, 0.05, mx, 0.2);
      ctx.quadraticCurveTo(0.55, 0.05, 0.98, 0.12);
      ctx.quadraticCurveTo(0.8, 0.85, 0, 1.0);
      ctx.quadraticCurveTo(-0.8, 0.85, -0.98, 0.12);
      ctx.fillStyle = '#fff7ed';
      ctx.fill();
      break;
    case 'mono':
      ctx.beginPath();
      ctx.ellipse(fx * 0.9 - 0.2, -0.02, 0.36, 0.36, 0, 0, Math.PI * 2);
      ctx.ellipse(fx * 0.9 + 0.2, -0.02, 0.36, 0.36, 0, 0, Math.PI * 2);
      ctx.fillStyle = shade(fur, 0.45);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(mx, 0.42, 0.5, 0.36, 0, 0, Math.PI * 2);
      ctx.fill();
      break;
    case 'dinosaurio':
      ctx.beginPath();
      ctx.ellipse(mx, 0.44, 0.56, 0.32, 0, 0, Math.PI * 2);
      ctx.fillStyle = shade(fur, 0.32);
      ctx.fill();
      ctx.stroke();
      break;
    case 'perro':
      // orejas caídas a los lados
      for (const s of [-1, 1]) {
        ctx.save();
        ctx.translate(s * 0.9, 0.02);
        ctx.rotate(s * -0.22);
        ctx.beginPath();
        ctx.ellipse(0, 0, 0.25, 0.56, 0, 0, Math.PI * 2);
        ctx.fillStyle = shade(fur, -0.22);
        ctx.fill();
        ctx.lineWidth = 0.1;
        ctx.stroke();
        ctx.restore();
      }
      ctx.beginPath();
      ctx.ellipse(mx, 0.36, 0.34, 0.24, 0, 0, Math.PI * 2);
      ctx.fillStyle = shade(fur, 0.35);
      ctx.fill();
      break;
  }
}

function drawAnimalNose(ctx: Ctx, def: CharacterDef, sp: AnimalKind, mx: number, line: string) {
  ctx.strokeStyle = line;
  ctx.lineCap = 'round';
  const whiskers = () => {
    ctx.lineWidth = 0.035;
    for (const s of [-1, 1]) {
      for (let k = 0; k < 3; k++) {
        ctx.beginPath();
        ctx.moveTo(mx + s * 0.3, 0.27 + k * 0.07);
        ctx.lineTo(mx + s * 0.92, 0.16 + k * 0.13);
        ctx.stroke();
      }
    }
  };
  switch (sp) {
    case 'gato':
    case 'raton':
    case 'conejo':
      ctx.beginPath();
      ctx.moveTo(mx - 0.1, 0.17);
      ctx.lineTo(mx + 0.1, 0.17);
      ctx.lineTo(mx, 0.29);
      ctx.closePath();
      ctx.fillStyle = '#f472b6';
      ctx.fill();
      ctx.lineWidth = 0.04;
      ctx.lineJoin = 'round';
      ctx.stroke();
      whiskers();
      break;
    case 'cerdo':
      ctx.beginPath();
      ctx.ellipse(mx, 0.24, 0.27, 0.18, 0, 0, Math.PI * 2);
      ctx.fillStyle = shade(def.skinColor, -0.1);
      ctx.fill();
      ctx.lineWidth = 0.06;
      ctx.stroke();
      ctx.fillStyle = shade(def.skinColor, -0.55);
      for (const s of [-1, 1]) {
        ctx.beginPath();
        ctx.ellipse(mx + s * 0.09, 0.24, 0.04, 0.07, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    case 'mono':
      ctx.fillStyle = line;
      for (const s of [-1, 1]) {
        ctx.beginPath();
        ctx.ellipse(mx + s * 0.06, 0.26, 0.035, 0.05, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    case 'dinosaurio':
      ctx.fillStyle = shade(def.skinColor, -0.6);
      for (const s of [-1, 1]) {
        ctx.beginPath();
        ctx.ellipse(mx + s * 0.14, 0.3, 0.045, 0.035, s * 0.4, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    case 'pajaro': {
      // pico de frente: mitad de arriba clara, mitad de abajo más oscura
      const by = 0.24;
      ctx.lineJoin = 'round';
      ctx.lineWidth = 0.05;
      ctx.beginPath();
      ctx.moveTo(mx - 0.2, by);
      ctx.lineTo(mx, by - 0.16);
      ctx.lineTo(mx + 0.2, by);
      ctx.closePath();
      ctx.fillStyle = '#f59e0b';
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(mx - 0.2, by);
      ctx.lineTo(mx, by + 0.2);
      ctx.lineTo(mx + 0.2, by);
      ctx.closePath();
      ctx.fillStyle = '#d97706';
      ctx.fill();
      ctx.stroke();
      break;
    }
    default: {
      // perro, oso, zorro, león: trufa oscura con brillo
      const big = sp === 'perro' ? 1.15 : 1;
      ctx.beginPath();
      ctx.ellipse(mx, 0.22, 0.15 * big, 0.1 * big, 0, 0, Math.PI * 2);
      ctx.fillStyle = sp === 'leon' || sp === 'oso' ? '#3b2416' : line;
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(mx - 0.05, 0.18, 0.04, 0.025, 0, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255,255,255,0.8)';
      ctx.fill();
      if (sp === 'zorro' || sp === 'leon') whiskers();
    }
  }
}

function drawAnimalTopEars(ctx: Ctx, def: CharacterDef, sp: AnimalKind, line: string) {
  if (sp === 'pajaro') {
    // penacho de tres plumas
    for (const a of [-0.24, 0, 0.24]) {
      ctx.save();
      ctx.rotate(a);
      ctx.beginPath();
      ctx.moveTo(-0.09, -0.9);
      ctx.quadraticCurveTo(-0.16, -1.25, 0.02 + a * 0.3, -1.5 + Math.abs(a) * 0.3);
      ctx.quadraticCurveTo(0.14, -1.2, 0.09, -0.9);
      ctx.closePath();
      ctx.fillStyle = shade(def.skinColor, -0.25);
      ctx.fill();
      ctx.lineWidth = 0.08;
      ctx.lineJoin = 'round';
      ctx.strokeStyle = line;
      ctx.stroke();
      ctx.restore();
    }
    return;
  }
  if (sp !== 'gato' && sp !== 'zorro' && sp !== 'cerdo') return;
  const fur = def.skinColor;
  const a = sp === 'cerdo' ? 0.78 : 0.6;
  const w = sp === 'cerdo' ? 0.26 : 0.3;
  const len = sp === 'zorro' ? 1.68 : sp === 'cerdo' ? 1.36 : 1.55;
  const inner = sp === 'zorro' ? '#fff7ed' : sp === 'cerdo' ? shade(fur, -0.12) : '#f9a8d4';
  for (const s of [-1, 1]) {
    const c = s * a;
    const tip = onHead(c + s * (sp === 'cerdo' ? 0.12 : 0.04), len);
    // relleno desde dentro de la cabeza: la oreja nace de ella sin línea en la base
    ctx.beginPath();
    ctx.moveTo(...onHead(c - w, 0.84));
    ctx.lineTo(...tip);
    ctx.lineTo(...onHead(c + w, 0.84));
    ctx.closePath();
    ctx.fillStyle = fur;
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(...onHead(c - w, 0.985));
    ctx.lineTo(...tip);
    ctx.lineTo(...onHead(c + w, 0.985));
    ctx.lineWidth = 0.11;
    ctx.lineJoin = 'round';
    ctx.strokeStyle = line;
    ctx.stroke();
    // interior
    const [tx, ty] = onHead(c + s * 0.02, len - 0.2);
    ctx.beginPath();
    ctx.moveTo(...onHead(c - w * 0.55, 1.02));
    ctx.lineTo(tx, ty);
    ctx.lineTo(...onHead(c + w * 0.55, 1.02));
    ctx.closePath();
    ctx.fillStyle = inner;
    ctx.fill();
  }
}

function drawTail(ctx: Ctx, def: CharacterDef, line: string, t: number) {
  const sp = def.species as AnimalKind;
  const fur = def.skinColor;
  const sway = Math.sin(t * 2.4) * 0.025;
  const outlined = (w: number, color: string, path: () => void) => {
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    path();
    ctx.strokeStyle = line;
    ctx.lineWidth = w + 0.016;
    ctx.stroke();
    path();
    ctx.strokeStyle = color;
    ctx.lineWidth = w;
    ctx.stroke();
  };
  const ball = (x: number, y: number, r: number, color: string) => {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
    ctx.lineWidth = 0.008;
    ctx.strokeStyle = line;
    ctx.stroke();
  };
  switch (sp) {
    case 'gato':
      outlined(0.022, fur, () => {
        ctx.beginPath();
        ctx.moveTo(-0.05, -0.04);
        ctx.quadraticCurveTo(-0.22, -0.02, -0.2 + sway, -0.2);
      });
      break;
    case 'raton':
      outlined(0.009, '#f9a8d4', () => {
        ctx.beginPath();
        ctx.moveTo(-0.05, -0.03);
        ctx.quadraticCurveTo(-0.25, 0.03, -0.3 + sway, -0.1);
      });
      break;
    case 'mono':
      outlined(0.015, fur, () => {
        ctx.beginPath();
        ctx.moveTo(-0.05, -0.04);
        ctx.bezierCurveTo(-0.26, 0.0, -0.32 + sway, -0.26, -0.21, -0.24);
      });
      break;
    case 'perro': {
      const wag = Math.sin(t * 11) * 0.04;
      outlined(0.024, fur, () => {
        ctx.beginPath();
        ctx.moveTo(-0.05, -0.06);
        ctx.quadraticCurveTo(-0.14, -0.1, -0.15 + wag, -0.2);
      });
      break;
    }
    case 'leon':
      outlined(0.012, fur, () => {
        ctx.beginPath();
        ctx.moveTo(-0.05, -0.03);
        ctx.quadraticCurveTo(-0.2, 0.0, -0.24 + sway, -0.12);
      });
      ball(-0.24 + sway, -0.13, 0.03, def.hairColor);
      break;
    case 'zorro':
      ctx.save();
      ctx.translate(-0.16, -0.08);
      ctx.rotate(-0.55 + sway * 3);
      ctx.beginPath();
      ctx.ellipse(-0.02, 0, 0.13, 0.05, 0, 0, Math.PI * 2);
      ctx.fillStyle = fur;
      ctx.fill();
      ctx.lineWidth = 0.009;
      ctx.strokeStyle = line;
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(-0.11, 0, 0.04, 0.035, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#fff7ed';
      ctx.fill();
      ctx.restore();
      break;
    case 'cerdo':
      ctx.beginPath();
      ctx.arc(-0.09, -0.06, 0.028, Math.PI * 0.2, Math.PI * 1.9);
      ctx.lineWidth = 0.012;
      ctx.strokeStyle = shade(fur, -0.3);
      ctx.stroke();
      break;
    case 'conejo':
      ball(-0.07, -0.04, 0.04, shade(fur, 0.3));
      break;
    case 'dinosaurio': {
      // cola gruesa que baja hasta casi el suelo
      const tip = sway * 2;
      ctx.beginPath();
      ctx.moveTo(-0.02, -0.09);
      ctx.quadraticCurveTo(-0.2, -0.07, -0.36 + tip, 0.3);
      ctx.quadraticCurveTo(-0.18, 0.06, -0.02, 0.02);
      ctx.closePath();
      ctx.fillStyle = fur;
      ctx.fill();
      ctx.lineWidth = 0.01;
      ctx.lineJoin = 'round';
      ctx.strokeStyle = line;
      ctx.stroke();
      break;
    }
    case 'pajaro':
      // abanico de plumas
      for (const a of [-0.35, 0, 0.35]) {
        ctx.save();
        ctx.translate(-0.05, -0.02);
        ctx.rotate(2.2 + a + sway * 2);
        ctx.beginPath();
        ctx.ellipse(0, -0.09, 0.028, 0.09, 0, 0, Math.PI * 2);
        ctx.fillStyle = shade(fur, -0.25);
        ctx.fill();
        ctx.lineWidth = 0.008;
        ctx.strokeStyle = line;
        ctx.stroke();
        ctx.restore();
      }
      break;
    case 'oso':
      ball(-0.065, -0.04, 0.03, fur);
      break;
  }
}

function starburst(ctx: Ctx, x: number, y: number, r: number, fill: string, line: string) {
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    const rr = i % 2 ? r * 0.35 : r;
    ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
  }
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = line;
  ctx.lineWidth = 0.03;
  ctx.stroke();
}

function drawEye(ctx: Ctx, kind: EyeKind, ex: number, ey: number, sc: number, blink: number, px: number, lookY: number, side: number, line: string, t: number) {
  const rx = 0.11 * sc;
  const ry = 0.165 * sc;
  ctx.fillStyle = line;
  ctx.strokeStyle = line;
  ctx.lineCap = 'round';
  const blinkable = kind === 'dot' || kind === 'squint' || kind === 'tearful' || kind === 'half';
  const by = blinkable ? Math.max(0.08, 1 - blink) : 1;
  switch (kind) {
    case 'dot':
      ctx.beginPath();
      ctx.ellipse(ex + px, ey, rx, ry * by, 0, 0, Math.PI * 2);
      ctx.fill();
      if (by > 0.5) {
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.arc(ex + px + rx * 0.35, ey - ry * 0.4, rx * 0.32, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    case 'tearful':
      ctx.beginPath();
      ctx.ellipse(ex + px, ey, rx * 1.15, ry * 1.1 * by, 0, 0, Math.PI * 2);
      ctx.fill();
      if (by > 0.5) {
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.arc(ex + px + rx * 0.4, ey - ry * 0.4, rx * 0.36, 0, Math.PI * 2);
        ctx.arc(ex + px - rx * 0.35, ey + ry * 0.4, rx * 0.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(125,211,252,0.85)';
        ctx.beginPath();
        ctx.ellipse(ex + px, ey + ry * 1.05, rx * 1.1, ry * 0.25, 0, 0, Math.PI);
        ctx.fill();
      }
      break;
    case 'wide': {
      const r = 0.2 * sc;
      ctx.beginPath();
      ctx.arc(ex, ey, r, 0, Math.PI * 2);
      ctx.fillStyle = '#fff';
      ctx.fill();
      ctx.lineWidth = 0.06;
      ctx.stroke();
      ctx.fillStyle = line;
      const jx = Math.sin(t * 31) * 0.01;
      ctx.beginPath();
      ctx.arc(ex + px * 1.2 + jx, ey + lookY * 0.06, r * 0.36, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'happy':
      ctx.lineWidth = 0.1;
      ctx.beginPath();
      ctx.arc(ex, ey + 0.06, rx * 1.15, Math.PI * 1.15, Math.PI * 1.85);
      ctx.stroke();
      break;
    case 'closed':
    case 'sad_closed':
      ctx.lineWidth = 0.09;
      ctx.beginPath();
      if (kind === 'sad_closed') {
        ctx.moveTo(ex - rx * 1.2, ey - 0.02 * side);
        ctx.lineTo(ex + rx * 1.2, ey + 0.02 * side);
      } else {
        ctx.arc(ex, ey - 0.06, rx * 1.15, Math.PI * 0.15, Math.PI * 0.85);
      }
      ctx.stroke();
      break;
    case 'squint':
      ctx.beginPath();
      ctx.ellipse(ex + px, ey + 0.02, rx * 1.05, ry * 0.55 * by, 0, 0, Math.PI * 2);
      ctx.fill();
      break;
    case 'half':
      ctx.save();
      ctx.beginPath();
      ctx.rect(ex - rx * 2, ey - ry * 0.05, rx * 4, ry * 2);
      ctx.clip();
      ctx.beginPath();
      ctx.ellipse(ex + px, ey, rx, ry * by, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      ctx.lineWidth = 0.07;
      ctx.beginPath();
      ctx.moveTo(ex - rx * 1.4, ey - ry * 0.05);
      ctx.lineTo(ex + rx * 1.4, ey - ry * 0.05);
      ctx.stroke();
      break;
    case 'x':
      ctx.lineWidth = 0.08;
      ctx.beginPath();
      ctx.moveTo(ex - rx, ey - rx);
      ctx.lineTo(ex + rx, ey + rx);
      ctx.moveTo(ex + rx, ey - rx);
      ctx.lineTo(ex - rx, ey + rx);
      ctx.stroke();
      break;
    case 'heart': {
      const s = 0.2 * sc * (1 + Math.sin(t * 8) * 0.08);
      ctx.fillStyle = '#e11d48';
      ctx.beginPath();
      ctx.moveTo(ex, ey + s * 0.9);
      ctx.bezierCurveTo(ex - s * 1.4, ey - s * 0.1, ex - s * 0.6, ey - s * 1.1, ex, ey - s * 0.35);
      ctx.bezierCurveTo(ex + s * 0.6, ey - s * 1.1, ex + s * 1.4, ey - s * 0.1, ex, ey + s * 0.9);
      ctx.fill();
      ctx.lineWidth = 0.04;
      ctx.stroke();
      break;
    }
  }
}

function drawMouth(ctx: Ctx, f: FaceSpec, mx: number, my: number, open: number, line: string, beard: boolean) {
  const w = f.mouthW;
  ctx.strokeStyle = line;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.lineWidth = 0.1;
  const dark = '#3b0a0a';
  const tongue = '#ef6b7b';
  const talking = open > 0.06;
  const positive = f.mouth === 'smile' || f.mouth === 'bigsmile' || f.mouth === 'smirk';
  if (talking && f.mouth !== 'scream' && f.mouth !== 'o') {
    const ow = w * (0.75 + Math.min(open, 1) * 0.25);
    const oh = 0.05 + Math.min(open, 1.2) * 0.3;
    ctx.beginPath();
    if (positive) {
      ctx.moveTo(mx - ow / 2, my - oh * 0.2);
      ctx.quadraticCurveTo(mx, my - oh * 0.35, mx + ow / 2, my - oh * 0.2);
      ctx.quadraticCurveTo(mx + ow * 0.4, my + oh, mx, my + oh);
      ctx.quadraticCurveTo(mx - ow * 0.4, my + oh, mx - ow / 2, my - oh * 0.2);
    } else {
      ctx.ellipse(mx, my + oh * 0.25, ow / 2, oh * 0.6, 0, 0, Math.PI * 2);
    }
    ctx.fillStyle = dark;
    ctx.fill();
    ctx.lineWidth = 0.07;
    ctx.stroke();
    if (open > 0.45) {
      ctx.save();
      ctx.clip();
      ctx.fillStyle = tongue;
      ctx.beginPath();
      ctx.ellipse(mx, my + oh * 0.85, ow * 0.3, oh * 0.35, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    return;
  }
  switch (f.mouth) {
    case 'smile':
      ctx.beginPath();
      ctx.moveTo(mx - w / 2, my - 0.04);
      ctx.quadraticCurveTo(mx, my + 0.2, mx + w / 2, my - 0.04);
      ctx.stroke();
      break;
    case 'bigsmile': {
      ctx.beginPath();
      ctx.moveTo(mx - w / 2, my - 0.06);
      ctx.lineTo(mx + w / 2, my - 0.06);
      ctx.quadraticCurveTo(mx + w * 0.45, my + 0.34, mx, my + 0.34);
      ctx.quadraticCurveTo(mx - w * 0.45, my + 0.34, mx - w / 2, my - 0.06);
      ctx.fillStyle = dark;
      ctx.fill();
      ctx.save();
      ctx.clip();
      ctx.fillStyle = tongue;
      ctx.beginPath();
      ctx.ellipse(mx, my + 0.32, w * 0.28, 0.12, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.fillRect(mx - w / 2, my - 0.06, w, 0.07);
      ctx.restore();
      ctx.lineWidth = 0.07;
      ctx.stroke();
      break;
    }
    case 'grin': {
      const h = 0.16;
      ctx.beginPath();
      ctx.moveTo(mx - w / 2, my - h / 2);
      ctx.lineTo(mx + w / 2, my - h / 2);
      ctx.lineTo(mx + w / 2 - 0.03, my + h / 2);
      ctx.lineTo(mx - w / 2 + 0.03, my + h / 2);
      ctx.closePath();
      ctx.fillStyle = '#fff';
      ctx.fill();
      ctx.lineWidth = 0.06;
      ctx.stroke();
      ctx.lineWidth = 0.035;
      ctx.beginPath();
      ctx.moveTo(mx - w / 2, my);
      ctx.lineTo(mx + w / 2, my);
      for (let i = 1; i < 5; i++) {
        const xx = mx - w / 2 + (w * i) / 5;
        ctx.moveTo(xx, my - h / 2);
        ctx.lineTo(xx, my + h / 2);
      }
      ctx.stroke();
      break;
    }
    case 'frown':
      ctx.beginPath();
      ctx.moveTo(mx - w / 2, my + 0.1);
      ctx.quadraticCurveTo(mx, my - 0.1, mx + w / 2, my + 0.1);
      ctx.stroke();
      break;
    case 'o': {
      const s = 1 + Math.min(open, 1) * 0.5;
      ctx.beginPath();
      ctx.ellipse(mx, my + 0.05, w / 2 * s, 0.14 * s, 0, 0, Math.PI * 2);
      ctx.fillStyle = dark;
      ctx.fill();
      ctx.lineWidth = 0.06;
      ctx.stroke();
      break;
    }
    case 'scream':
    case 'cry': {
      const h = f.mouth === 'cry' ? 0.18 + open * 0.15 : 0.3;
      ctx.beginPath();
      if (f.mouth === 'cry') {
        ctx.moveTo(mx - w / 2, my + h);
        ctx.quadraticCurveTo(mx, my - h * 0.8, mx + w / 2, my + h);
        ctx.closePath();
      } else ctx.ellipse(mx, my + 0.1, w / 2, h, 0, 0, Math.PI * 2);
      ctx.fillStyle = dark;
      ctx.fill();
      ctx.lineWidth = 0.06;
      ctx.stroke();
      break;
    }
    case 'flat':
      ctx.beginPath();
      ctx.moveTo(mx - w / 2, my + 0.02);
      ctx.quadraticCurveTo(mx, my + 0.05, mx + w / 2, my + 0.02);
      ctx.stroke();
      break;
    case 'wavy':
      ctx.beginPath();
      ctx.moveTo(mx - w / 2, my + 0.04);
      for (let i = 1; i <= 4; i++) {
        const xx = mx - w / 2 + (w * i) / 4;
        ctx.quadraticCurveTo(xx - w / 8, my + (i % 2 ? -0.06 : 0.1), xx, my + 0.02);
      }
      ctx.stroke();
      break;
    case 'smirk':
      ctx.beginPath();
      ctx.moveTo(mx - w / 2, my + 0.06);
      ctx.quadraticCurveTo(mx + w * 0.1, my + 0.12, mx + w / 2, my - 0.08);
      ctx.stroke();
      break;
  }
  if (beard) {
    /* la barba ya se dibujó debajo */
  }
}

function drawHair(ctx: Ctx, def: CharacterDef, line: string, t: number) {
  if (def.hair === 'ninguno') return;
  // Bajo un casco, gorra, sombrero… el pelo de punta, la cresta, el moño o los rizos de arriba no
  // pueden asomar por encima (salían como pinchos alrededor del casco): queda solo lo que se ve debajo
  const covered = def.hat !== 'ninguno' && def.hat !== 'corona' && def.hat !== 'fiesta';
  const hair = covered && (def.hair === 'pincho' || def.hair === 'mohicano' || def.hair === 'mono' || def.hair === 'rizado') ? 'corto' : def.hair;
  ctx.fillStyle = def.hairColor;
  ctx.strokeStyle = line;
  ctx.lineWidth = 0.09;
  ctx.lineJoin = 'round';
  const cap = (bottom: number, fringe: number) => {
    ctx.beginPath();
    ctx.arc(0, 0, 1.06, Math.PI + 0.35, -0.35);
    const n = 6;
    for (let i = 0; i <= n; i++) {
      const xx = 0.99 - (1.98 * i) / n;
      ctx.lineTo(xx, bottom + (i % 2 ? fringe : 0));
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  };
  switch (hair) {
    case 'corto':
      cap(-0.55, 0.1);
      break;
    case 'largo':
    case 'coleta':
      cap(-0.5, 0.12);
      if (hair === 'largo') {
        ctx.beginPath();
        ctx.moveTo(-1.02, -0.4);
        ctx.quadraticCurveTo(-1.12, 0.4, -0.86, 0.8);
        ctx.lineTo(-0.78, 0.1);
        ctx.closePath();
        ctx.moveTo(1.02, -0.4);
        ctx.quadraticCurveTo(1.12, 0.4, 0.86, 0.8);
        ctx.lineTo(0.78, 0.1);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      break;
    case 'pincho': {
      ctx.beginPath();
      ctx.moveTo(-0.95, -0.45);
      const spikes = 6;
      for (let i = 0; i <= spikes; i++) {
        const a = Math.PI + 0.35 + ((Math.PI - 0.7) * i) / spikes;
        const r = i % 1 === 0 ? 1.0 : 1;
        ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
        if (i < spikes) {
          const am = a + (Math.PI - 0.7) / spikes / 2;
          ctx.lineTo(Math.cos(am) * 1.55, Math.sin(am) * 1.55);
        }
      }
      ctx.lineTo(0.95, -0.45);
      ctx.quadraticCurveTo(0, -0.62, -0.95, -0.45);
      ctx.fill();
      ctx.stroke();
      break;
    }
    case 'rizado':
      for (let i = 0; i < 9; i++) {
        const a = Math.PI + 0.25 + ((Math.PI - 0.5) * i) / 8;
        ctx.beginPath();
        ctx.arc(Math.cos(a) * 1.02, Math.sin(a) * 1.02, 0.33, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.arc(0, 0, 0.98, Math.PI + 0.3, -0.3);
      ctx.closePath();
      ctx.fill();
      break;
    case 'mohicano':
      ctx.beginPath();
      ctx.moveTo(-0.3, -0.92);
      for (let i = 0; i < 5; i++) {
        const xx = -0.3 + i * 0.15;
        ctx.lineTo(xx + 0.07, -1.55 + Math.abs(i - 2) * 0.1);
        ctx.lineTo(xx + 0.15, -0.98);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;
    case 'flequillo':
      ctx.beginPath();
      ctx.arc(0, 0, 1.06, Math.PI + 0.3, -0.3);
      ctx.quadraticCurveTo(0.6, -0.2, -0.2, -0.35);
      ctx.quadraticCurveTo(-0.7, -0.4, -0.98, -0.3);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;
    case 'mono':
      cap(-0.6, 0.06);
      ctx.beginPath();
      ctx.arc(0, -1.25, 0.38, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      break;
  }
  void t;
}

function drawFaceAcc(ctx: Ctx, def: CharacterDef, fx: number, spread: number, ey: number, line: string) {
  ctx.strokeStyle = line;
  switch (def.face) {
    case 'gafas':
    case 'gafas_sol': {
      const sun = def.face === 'gafas_sol';
      ctx.lineWidth = 0.08;
      for (const s of [-1, 1]) {
        const ex = fx + s * spread;
        ctx.beginPath();
        if (sun) {
          roundRect(ctx, ex - 0.27, ey - 0.2, 0.54, 0.36, 0.12);
          ctx.fillStyle = '#0b0b0f';
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = 'rgba(255,255,255,0.35)';
          ctx.fillRect(ex - 0.15, ey - 0.13, 0.12, 0.05);
        } else {
          ctx.arc(ex, ey, 0.26, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(186,230,253,0.18)';
          ctx.fill();
          ctx.stroke();
        }
      }
      ctx.beginPath();
      ctx.moveTo(fx - spread + 0.26, ey - 0.04);
      ctx.quadraticCurveTo(fx, ey - 0.12, fx + spread - 0.26, ey - 0.04);
      ctx.stroke();
      break;
    }
    case 'parche':
      ctx.fillStyle = line;
      ctx.beginPath();
      ctx.ellipse(fx - spread, ey, 0.22, 0.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.lineWidth = 0.05;
      ctx.beginPath();
      ctx.moveTo(-0.98, -0.25);
      ctx.lineTo(0.9, -0.55);
      ctx.stroke();
      break;
    case 'mascarilla':
      ctx.fillStyle = '#bae6fd';
      ctx.lineWidth = 0.06;
      ctx.beginPath();
      ctx.moveTo(-0.75, 0.15);
      ctx.quadraticCurveTo(0, 0.05, 0.75, 0.15);
      ctx.lineTo(0.62, 0.72);
      ctx.quadraticCurveTo(0, 0.95, -0.62, 0.72);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = '#7dd3fc';
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.moveTo(-0.55, 0.3 + i * 0.15);
        ctx.lineTo(0.55, 0.3 + i * 0.15);
        ctx.stroke();
      }
      break;
    case 'monoculo':
      ctx.lineWidth = 0.07;
      ctx.beginPath();
      ctx.arc(fx + spread, ey, 0.27, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = '#ca8a04';
      ctx.lineWidth = 0.03;
      ctx.beginPath();
      ctx.moveTo(fx + spread + 0.2, ey + 0.2);
      ctx.quadraticCurveTo(fx + spread + 0.3, ey + 0.8, fx + spread - 0.1, ey + 1.2);
      ctx.stroke();
      break;
  }
}

function drawHat(ctx: Ctx, def: CharacterDef, line: string) {
  if (def.hat === 'ninguno') return;
  const c = def.hatColor;
  ctx.fillStyle = c;
  ctx.strokeStyle = line;
  ctx.lineWidth = 0.09;
  ctx.lineJoin = 'round';
  const fillStroke = () => {
    ctx.fill();
    ctx.stroke();
  };
  switch (def.hat) {
    case 'gorra':
      ctx.beginPath();
      ctx.arc(0, -0.38, 0.92, Math.PI + 0.05, -0.05);
      ctx.closePath();
      fillStroke();
      ctx.beginPath();
      ctx.ellipse(0.75, -0.42, 0.55, 0.12, -0.05, 0, Math.PI * 2);
      ctx.fillStyle = shade(c, -0.2);
      fillStroke();
      ctx.fillStyle = shade(c, 0.3);
      ctx.beginPath();
      ctx.arc(0, -1.3, 0.1, 0, Math.PI * 2);
      ctx.fill();
      break;
    case 'chistera':
      ctx.beginPath();
      ctx.ellipse(0, -0.82, 1.25, 0.2, 0, 0, Math.PI * 2);
      fillStroke();
      ctx.beginPath();
      ctx.rect(-0.72, -2.1, 1.44, 1.3);
      fillStroke();
      ctx.fillStyle = '#b91c1c';
      ctx.fillRect(-0.72, -1.05, 1.44, 0.2);
      break;
    case 'corona': {
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.moveTo(-0.75, -0.75);
      ctx.lineTo(-0.85, -1.55);
      ctx.lineTo(-0.42, -1.12);
      ctx.lineTo(0, -1.7);
      ctx.lineTo(0.42, -1.12);
      ctx.lineTo(0.85, -1.55);
      ctx.lineTo(0.75, -0.75);
      ctx.closePath();
      fillStroke();
      ctx.fillStyle = '#dc2626';
      ctx.beginPath();
      ctx.arc(0, -1.0, 0.12, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#2563eb';
      ctx.beginPath();
      ctx.arc(-0.45, -0.92, 0.09, 0, Math.PI * 2);
      ctx.arc(0.45, -0.92, 0.09, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'gorro':
      ctx.beginPath();
      ctx.arc(0, -0.4, 0.95, Math.PI, 0);
      ctx.closePath();
      fillStroke();
      ctx.fillStyle = shade(c, -0.2);
      roundRect(ctx, -1.02, -0.62, 2.04, 0.34, 0.12);
      fillStroke();
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.arc(0, -1.42, 0.24, 0, Math.PI * 2);
      fillStroke();
      break;
    case 'vaquero':
      ctx.beginPath();
      ctx.moveTo(-1.7, -0.65);
      ctx.quadraticCurveTo(0, -1.05, 1.7, -0.65);
      ctx.quadraticCurveTo(1.6, -0.5, 1.3, -0.6);
      ctx.quadraticCurveTo(0, -0.7, -1.3, -0.6);
      ctx.quadraticCurveTo(-1.6, -0.5, -1.7, -0.65);
      fillStroke();
      ctx.beginPath();
      ctx.moveTo(-0.75, -0.85);
      ctx.quadraticCurveTo(-0.8, -1.75, -0.3, -1.6);
      ctx.quadraticCurveTo(0, -1.4, 0.3, -1.6);
      ctx.quadraticCurveTo(0.8, -1.75, 0.75, -0.85);
      ctx.closePath();
      fillStroke();
      break;
    case 'casco':
      ctx.beginPath();
      ctx.arc(0, -0.42, 1.0, Math.PI, 0);
      ctx.closePath();
      fillStroke();
      ctx.beginPath();
      ctx.ellipse(0, -0.42, 1.25, 0.14, 0, 0, Math.PI * 2);
      fillStroke();
      ctx.beginPath();
      ctx.moveTo(0, -1.38);
      ctx.lineTo(0, -0.5);
      ctx.stroke();
      break;
    case 'chef':
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.rect(-0.75, -1.05, 1.5, 0.45);
      fillStroke();
      ctx.beginPath();
      ctx.arc(-0.5, -1.35, 0.42, 0, Math.PI * 2);
      ctx.arc(0.5, -1.35, 0.42, 0, Math.PI * 2);
      fillStroke();
      ctx.beginPath();
      ctx.arc(0, -1.6, 0.5, 0, Math.PI * 2);
      fillStroke();
      ctx.fillRect(-0.7, -1.4, 1.4, 0.42);
      break;
    case 'policia':
      ctx.fillStyle = '#1e3a8a';
      ctx.beginPath();
      ctx.moveTo(-1.0, -0.6);
      ctx.lineTo(-1.15, -1.15);
      ctx.quadraticCurveTo(0, -1.45, 1.15, -1.15);
      ctx.lineTo(1.0, -0.6);
      ctx.closePath();
      fillStroke();
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.ellipse(0.35, -0.55, 0.85, 0.13, -0.05, 0, Math.PI);
      fillStroke();
      star(ctx, 0, -0.95, 0.18, '#facc15', line);
      break;
    case 'fiesta': {
      ctx.beginPath();
      ctx.moveTo(-0.6, -0.78);
      ctx.lineTo(0.1, -2.1);
      ctx.lineTo(0.7, -0.75);
      ctx.closePath();
      fillStroke();
      ctx.save();
      ctx.clip();
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 0.14;
      for (let i = 0; i < 5; i++) {
        ctx.beginPath();
        ctx.moveTo(-1, -0.9 - i * 0.3);
        ctx.lineTo(1, -1.2 - i * 0.3);
        ctx.stroke();
      }
      ctx.restore();
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(0.1, -2.15, 0.17, 0, Math.PI * 2);
      fillStroke();
      break;
    }
    case 'mago':
      ctx.beginPath();
      ctx.ellipse(0, -0.75, 1.45, 0.22, 0, 0, Math.PI * 2);
      fillStroke();
      ctx.beginPath();
      ctx.moveTo(-0.85, -0.8);
      ctx.quadraticCurveTo(-0.2, -1.6, 0.6, -2.6);
      ctx.quadraticCurveTo(0.2, -1.6, 0.85, -0.8);
      ctx.closePath();
      fillStroke();
      star(ctx, -0.1, -1.3, 0.16, '#fde047', line);
      star(ctx, 0.25, -1.75, 0.1, '#fde047', line);
      break;
    case 'casco_militar': {
      ctx.beginPath();
      ctx.moveTo(-1.12, -0.3);
      ctx.bezierCurveTo(-1.15, -1.45, 1.15, -1.45, 1.12, -0.3);
      ctx.quadraticCurveTo(0, -0.44, -1.12, -0.3);
      fillStroke();
      ctx.fillStyle = shade(c, -0.28);
      for (const [hx, hy, hr] of [[-0.45, -0.82, 0.08], [0.3, -0.98, 0.07], [0.62, -0.62, 0.07], [-0.75, -0.52, 0.06], [0.0, -0.66, 0.06]]) {
        ctx.beginPath();
        ctx.arc(hx, hy, hr, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = shade(c, -0.15);
      ctx.beginPath();
      ctx.ellipse(0, -0.32, 1.24, 0.13, 0, 0, Math.PI * 2);
      fillStroke();
      ctx.strokeStyle = '#3f3a2e';
      ctx.lineWidth = 0.07;
      ctx.beginPath();
      ctx.moveTo(-0.98, -0.26);
      ctx.lineTo(-0.9, 0.35);
      ctx.moveTo(0.98, -0.26);
      ctx.lineTo(0.9, 0.35);
      ctx.stroke();
      break;
    }
    case 'gorra_militar':
      ctx.beginPath();
      ctx.moveTo(-0.92, -0.62);
      ctx.lineTo(-1.22, -1.12);
      ctx.quadraticCurveTo(0, -1.44, 1.22, -1.12);
      ctx.lineTo(0.92, -0.62);
      ctx.closePath();
      fillStroke();
      ctx.fillStyle = shade(c, -0.35);
      roundRect(ctx, -0.95, -0.84, 1.9, 0.24, 0.05);
      fillStroke();
      ctx.fillStyle = '#111827';
      ctx.beginPath();
      ctx.ellipse(0.35, -0.58, 0.85, 0.13, -0.05, 0, Math.PI);
      fillStroke();
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.arc(0, -1.0, 0.13, 0, Math.PI * 2);
      fillStroke();
      break;
    case 'boina':
      ctx.beginPath();
      ctx.ellipse(-0.15, -0.84, 1.1, 0.38, -0.14, 0, Math.PI * 2);
      fillStroke();
      ctx.fillStyle = shade(c, -0.2);
      ctx.beginPath();
      ctx.ellipse(0, -0.64, 0.96, 0.12, 0, 0, Math.PI * 2);
      fillStroke();
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.arc(-0.12, -1.22, 0.08, 0, Math.PI * 2);
      fillStroke();
      break;
    case 'yelmo': {
      const g = ctx.createLinearGradient(-1.1, 0, 1.1, 0);
      g.addColorStop(0, shade(c, -0.3));
      g.addColorStop(0.45, shade(c, 0.4));
      g.addColorStop(1, shade(c, -0.35));
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(-1.1, -0.22);
      ctx.quadraticCurveTo(-1.15, -1.1, 0, -1.48);
      ctx.quadraticCurveTo(1.15, -1.1, 1.1, -0.22);
      ctx.quadraticCurveTo(0, -0.4, -1.1, -0.22);
      fillStroke();
      ctx.fillStyle = shade(c, -0.25);
      roundRect(ctx, -1.1, -0.46, 2.2, 0.2, 0.08);
      fillStroke();
      ctx.fillStyle = shade(c, -0.05);
      roundRect(ctx, -0.09, -0.36, 0.18, 0.64, 0.06);
      fillStroke();
      break;
    }
    case 'pirata':
      ctx.beginPath();
      ctx.moveTo(-1.55, -0.95);
      ctx.quadraticCurveTo(-0.9, -0.55, 0, -0.62);
      ctx.quadraticCurveTo(0.9, -0.55, 1.55, -0.95);
      ctx.quadraticCurveTo(1.0, -1.25, 0.6, -1.55);
      ctx.quadraticCurveTo(0, -1.78, -0.6, -1.55);
      ctx.quadraticCurveTo(-1.0, -1.25, -1.55, -0.95);
      fillStroke();
      ctx.strokeStyle = '#eab308';
      ctx.lineWidth = 0.06;
      ctx.beginPath();
      ctx.moveTo(-1.42, -0.92);
      ctx.quadraticCurveTo(-0.9, -0.63, 0, -0.7);
      ctx.quadraticCurveTo(0.9, -0.63, 1.42, -0.92);
      ctx.stroke();
      ctx.strokeStyle = '#f8fafc';
      ctx.lineWidth = 0.07;
      ctx.beginPath();
      ctx.moveTo(-0.3, -0.95);
      ctx.lineTo(0.3, -1.3);
      ctx.moveTo(0.3, -0.95);
      ctx.lineTo(-0.3, -1.3);
      ctx.stroke();
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.arc(0, -1.15, 0.17, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#111827';
      ctx.beginPath();
      ctx.arc(-0.06, -1.17, 0.04, 0, Math.PI * 2);
      ctx.arc(0.06, -1.17, 0.04, 0, Math.PI * 2);
      ctx.fill();
      break;
    case 'bombero':
      ctx.fillStyle = shade(c, -0.15);
      ctx.beginPath();
      ctx.ellipse(0.05, -0.42, 1.45, 0.18, 0.05, 0, Math.PI * 2);
      fillStroke();
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.moveTo(-1.0, -0.44);
      ctx.bezierCurveTo(-1.05, -1.55, 1.05, -1.55, 1.0, -0.44);
      ctx.closePath();
      fillStroke();
      ctx.strokeStyle = shade(c, -0.4);
      ctx.lineWidth = 0.12;
      ctx.beginPath();
      ctx.moveTo(-0.62, -1.02);
      ctx.quadraticCurveTo(0, -1.42, 0.62, -1.02);
      ctx.stroke();
      ctx.strokeStyle = line;
      ctx.lineWidth = 0.09;
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.moveTo(-0.28, -1.08);
      ctx.lineTo(0.28, -1.08);
      ctx.lineTo(0.22, -0.76);
      ctx.quadraticCurveTo(0, -0.6, -0.22, -0.76);
      ctx.closePath();
      fillStroke();
      break;
    case 'birrete':
      ctx.fillStyle = '#111827';
      ctx.beginPath();
      ctx.moveTo(-1.45, -1.05);
      ctx.lineTo(0, -1.45);
      ctx.lineTo(1.45, -1.05);
      ctx.lineTo(0, -0.7);
      ctx.closePath();
      fillStroke();
      ctx.beginPath();
      ctx.rect(-0.7, -0.95, 1.4, 0.32);
      fillStroke();
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 0.07;
      ctx.beginPath();
      ctx.moveTo(0, -1.08);
      ctx.lineTo(0.95, -0.95);
      ctx.lineTo(1.0, -0.4);
      ctx.stroke();
      break;
  }
}

function drawEmote(ctx: Ctx, emote: Emote, x: number, y: number, u: number, et: number, t: number) {
  const s = ease.outBack(clamp(et / 0.35)) * u * 0.11;
  if (s <= 0.5) return;
  ctx.save();
  ctx.translate(x, y + Math.sin(t * 4) * u * 0.006);
  ctx.scale(s, s);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  const outline = (fill: string) => {
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.strokeStyle = '#111';
    ctx.lineWidth = 0.12;
    ctx.stroke();
  };
  switch (emote) {
    case 'exclamacion':
      ctx.beginPath();
      ctx.moveTo(-0.22, -1.1);
      ctx.lineTo(0.22, -1.1);
      ctx.lineTo(0.1, 0.15);
      ctx.lineTo(-0.1, 0.15);
      ctx.closePath();
      outline('#ef4444');
      ctx.beginPath();
      ctx.arc(0, 0.5, 0.18, 0, Math.PI * 2);
      outline('#ef4444');
      break;
    case 'interrogacion':
      ctx.font = `900 1.6px Montserrat, Arial, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineWidth = 0.18;
      ctx.strokeStyle = '#111';
      ctx.strokeText('?', 0, -0.2);
      ctx.fillStyle = '#facc15';
      ctx.fillText('?', 0, -0.2);
      break;
    case 'corazon':
      ctx.beginPath();
      ctx.moveTo(0, 0.55);
      ctx.bezierCurveTo(-1.1, -0.2, -0.55, -1.0, 0, -0.45);
      ctx.bezierCurveTo(0.55, -1.0, 1.1, -0.2, 0, 0.55);
      outline('#e11d48');
      break;
    case 'enfado':
      ctx.strokeStyle = '#dc2626';
      ctx.lineWidth = 0.18;
      for (let i = 0; i < 4; i++) {
        const a = (i * Math.PI) / 2 + Math.PI / 4;
        ctx.beginPath();
        ctx.arc(Math.cos(a) * 0.35, Math.sin(a) * 0.35, 0.22, a + Math.PI * 0.6, a + Math.PI * 1.4);
        ctx.stroke();
      }
      break;
    case 'idea':
      ctx.beginPath();
      ctx.arc(0, -0.3, 0.55, Math.PI * 0.8, Math.PI * 2.2);
      ctx.lineTo(0.18, 0.45);
      ctx.lineTo(-0.18, 0.45);
      ctx.closePath();
      outline('#fde047');
      ctx.fillStyle = '#9ca3af';
      ctx.fillRect(-0.2, 0.45, 0.4, 0.22);
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 0.1;
      for (let i = 0; i < 5; i++) {
        const a = -Math.PI / 2 + (i - 2) * 0.55;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * 0.75, -0.3 + Math.sin(a) * 0.75);
        ctx.lineTo(Math.cos(a) * 1.0, -0.3 + Math.sin(a) * 1.0);
        ctx.stroke();
      }
      break;
    case 'sudor':
      ctx.beginPath();
      ctx.moveTo(0, -0.8);
      ctx.quadraticCurveTo(0.6, 0.1, 0, 0.4);
      ctx.quadraticCurveTo(-0.6, 0.1, 0, -0.8);
      outline('#7dd3fc');
      break;
    case 'zzz':
      ctx.font = `900 0.9px Montserrat, Arial, sans-serif`;
      ctx.fillStyle = '#e0e7ff';
      ctx.strokeStyle = '#1e1b4b';
      ctx.lineWidth = 0.12;
      for (let i = 0; i < 3; i++) {
        const k = (t * 0.6 + i / 3) % 1;
        ctx.globalAlpha = 1 - k;
        ctx.strokeText('Z', i * 0.4, -k * 1.4);
        ctx.fillText('Z', i * 0.4, -k * 1.4);
      }
      break;
    case 'musica':
      ctx.font = `900 1.2px Arial, sans-serif`;
      ctx.fillStyle = '#a855f7';
      ctx.strokeStyle = '#111';
      ctx.lineWidth = 0.08;
      ctx.strokeText('♪', -0.4, Math.sin(t * 5) * 0.15);
      ctx.fillText('♪', -0.4, Math.sin(t * 5) * 0.15);
      ctx.strokeText('♫', 0.35, -0.4 + Math.cos(t * 5) * 0.15);
      ctx.fillText('♫', 0.35, -0.4 + Math.cos(t * 5) * 0.15);
      break;
    case 'puntos':
      for (let i = 0; i < 3; i++) {
        const on = Math.floor(t * 3) % 4 > i;
        ctx.beginPath();
        ctx.arc(-0.5 + i * 0.5, 0, 0.16, 0, Math.PI * 2);
        ctx.globalAlpha = on ? 1 : 0.25;
        outline('#ffffff');
      }
      break;
  }
  ctx.restore();
}

/** Parpadeo determinista: devuelve 0..1 */
export function blinkAt(t: number, seed: number): number {
  const period = 3.2 + (seed % 7) * 0.31;
  const ph = (t + seed * 0.77) % period;
  if (ph < 0.14) return Math.sin((ph / 0.14) * Math.PI);
  return 0;
}
