// Generador de poses para los personajes stickman.
// Todas las medidas están en "unidades de altura" (1 = altura total del personaje).
// Ángulos absolutos: 0 = hacia abajo, positivo = hacia +x (delante cuando mira a la derecha).
import type { Action } from '../types';
import { clamp, ease, noise1 } from '../util/math';

export interface Limb {
  a: number; // ángulo del segmento superior
  b: number; // ángulo del segmento inferior
}

export interface Pose {
  x: number;
  y: number; // desplazamiento vertical (negativo = arriba)
  rot: number; // rotación de todo el cuerpo alrededor de los pies
  lean: number; // inclinación del torso alrededor de la cadera
  headTilt: number;
  look: number; // -1..1 dirección de la mirada
  lookY: number;
  arms: [Limb, Limb]; // 0 = izquierda de pantalla, 1 = derecha (relativos al torso)
  legs: [Limb, Limb];
  hipDrop: number; // bajar la cadera (sentado / agachado)
  shoulderUp: number;
  armsOverHead: boolean;
  prop: 'ninguno' | 'telefono' | 'movil';
  mouthOpen: number; // apertura extra de boca
  talk: number; // intensidad de gesto al hablar
}

// Proporciones del esqueleto
export const SK = {
  hipY: -0.42,
  torso: 0.28,
  shoulderX: 0.03,
  shoulderY: -0.255, // relativo a la cadera
  upperArm: 0.165,
  foreArm: 0.155,
  thigh: 0.215,
  shin: 0.205,
  hipX: 0.022,
  headR: 0.135,
};

function limb(a: number, b: number): Limb {
  return { a, b };
}

/** IK de dos huesos: devuelve los ángulos para alcanzar (tx,ty) desde (sx,sy). */
export function ik(sx: number, sy: number, tx: number, ty: number, l1: number, l2: number, bendDir: 1 | -1): Limb {
  const dx = tx - sx;
  const dy = ty - sy;
  let d = Math.hypot(dx, dy);
  d = clamp(d, Math.abs(l1 - l2) + 1e-4, l1 + l2 - 1e-4);
  const base = Math.atan2(dx, dy); // ángulo respecto a "abajo"
  const cosA = (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d);
  const A = Math.acos(clamp(cosA, -1, 1));
  const a = base + bendDir * A;
  // posición del codo
  const ex = sx + Math.sin(a) * l1;
  const ey = sy + Math.cos(a) * l1;
  const b = Math.atan2(tx - ex, ty - ey);
  return { a, b };
}

const shL = () => [-SK.shoulderX, SK.shoulderY] as const;
const shR = () => [SK.shoulderX, SK.shoulderY] as const;
function armIK(side: 0 | 1, tx: number, ty: number, bendOut = true): Limb {
  const [sx, sy] = side === 0 ? shL() : shR();
  // codo hacia fuera del cuerpo
  const dir: 1 | -1 = side === 0 ? (bendOut ? -1 : 1) : bendOut ? 1 : -1;
  return ik(sx, sy, tx, ty, SK.upperArm, SK.foreArm, dir);
}

function basePose(): Pose {
  return {
    x: 0,
    y: 0,
    rot: 0,
    lean: 0,
    headTilt: 0,
    look: 0.35,
    lookY: 0,
    arms: [limb(-0.22, -0.1), limb(0.22, 0.1)],
    legs: [limb(-0.11, -0.08), limb(0.11, 0.08)],
    hipDrop: 0,
    shoulderUp: 0,
    armsOverHead: false,
    prop: 'ninguno',
    mouthOpen: 0,
    talk: 0,
  };
}

/**
 * Calcula la pose de una acción en el instante t (segundos).
 * @param amp amplitud de voz (0..1) para sincronizar gestos al hablar
 * @param seed variación por personaje
 */
export function computePose(action: Action, t: number, amp: number, seed: number, sceneT = t): Pose {
  const p = basePose();
  const n = (k: number, f = 1) => noise1(t * f + seed * 13.7 + k * 31.1);
  const breathe = Math.sin(t * 2.2 + seed) * 0.5 + 0.5;
  p.y = -breathe * 0.004;
  p.headTilt = n(1, 0.6) * 0.05;
  p.arms[0].a += n(2, 0.5) * 0.04;
  p.arms[1].a += n(3, 0.5) * 0.04;
  p.look = 0.3 + n(4, 0.25) * 0.3;
  p.lookY = n(5, 0.3) * 0.15;

  const TAU = Math.PI * 2;
  switch (action) {
    case 'quieto':
      break;
    case 'hablar': {
      const g = 0.55 + amp * 0.6;
      const ph = t * 3.2 + seed;
      p.arms[1] = limb(0.55 + Math.sin(ph) * 0.18 * g + amp * 0.25, 1.9 + Math.sin(ph * 1.3) * 0.35 * g);
      const left = Math.max(0, Math.sin(t * 0.9 + seed * 2));
      p.arms[0] = limb(-0.25 - left * 0.35 - amp * 0.1, -0.2 - left * 1.3);
      p.headTilt += Math.sin(t * 5.5) * 0.05 * amp;
      p.lean = Math.sin(t * 1.3 + seed) * 0.03;
      p.talk = 1;
      break;
    }
    case 'caminar': {
      const ph = t * TAU * 1.7;
      const s = Math.sin(ph);
      p.legs[0] = limb(0.42 * s, 0.42 * s - 0.15 - Math.max(0, -Math.cos(ph)) * 0.6);
      p.legs[1] = limb(-0.42 * s, -0.42 * s - 0.15 - Math.max(0, Math.cos(ph)) * 0.6);
      p.arms[0] = limb(-0.38 * s, -0.38 * s + 0.35);
      p.arms[1] = limb(0.38 * s, 0.38 * s + 0.35);
      p.y = -Math.abs(Math.cos(ph)) * 0.018;
      p.lean = 0.05;
      p.look = 0.9;
      break;
    }
    case 'correr': {
      const ph = t * TAU * 2.8;
      const s = Math.sin(ph);
      const c = Math.cos(ph);
      p.legs[0] = limb(0.8 * s, 0.8 * s - 0.4 - Math.max(0, -c) * 1.3);
      p.legs[1] = limb(-0.8 * s, -0.8 * s - 0.4 - Math.max(0, c) * 1.3);
      p.arms[0] = limb(-0.75 * s + 0.2, -0.75 * s + 1.75);
      p.arms[1] = limb(0.75 * s + 0.2, 0.75 * s + 1.75);
      p.y = -Math.abs(c) * 0.05 + 0.02;
      p.lean = 0.28;
      p.look = 1;
      break;
    }
    case 'saltar': {
      const cyc = (t % 1.1) / 1.1;
      let h = 0;
      let crouch = 0;
      if (cyc < 0.2) crouch = Math.sin((cyc / 0.2) * Math.PI) * 0.6;
      else if (cyc < 0.85) h = Math.sin(((cyc - 0.2) / 0.65) * Math.PI);
      else crouch = Math.sin(((cyc - 0.85) / 0.15) * Math.PI) * 0.5;
      p.y = -h * 0.28;
      p.hipDrop = crouch * 0.06;
      p.legs[0] = limb(-0.12 - h * 0.25 + crouch * 0.5, -0.12 + h * 0.5 - crouch * 0.4);
      p.legs[1] = limb(0.12 + h * 0.25 + crouch * 0.4, 0.12 - h * 0.5 - crouch * 0.4);
      p.arms[0] = limb(-0.3 - h * 2.3, -0.3 - h * 2.5);
      p.arms[1] = limb(0.3 + h * 2.3, 0.3 + h * 2.5);
      p.lookY = -h * 0.4;
      break;
    }
    case 'saludar': {
      const w = Math.sin(t * 10) * 0.45;
      p.arms[1] = limb(2.35, 2.9 + w);
      p.headTilt = 0.08;
      break;
    }
    case 'senalar': {
      const bob = Math.sin(t * 2.5) * 0.04;
      p.arms[1] = limb(1.5 + bob, 1.52 + bob);
      p.lean = -0.03;
      p.look = 1;
      break;
    }
    case 'brazos_cruzados':
      p.arms[0] = armIK(0, 0.075, -0.15);
      p.arms[1] = armIK(1, -0.075, -0.13);
      p.headTilt = 0.05 + n(9, 0.4) * 0.04;
      break;
    case 'jarras':
      p.arms[0] = armIK(0, -0.055, -0.03);
      p.arms[1] = armIK(1, 0.055, -0.03);
      p.lean = -0.02;
      break;
    case 'pensar':
      p.arms[1] = armIK(1, 0.025, -0.305);
      p.arms[0] = armIK(0, 0.06, -0.11);
      p.headTilt = 0.12 + Math.sin(t * 0.8) * 0.03;
      p.look = 0.7;
      p.lookY = -0.6;
      p.armsOverHead = true;
      break;
    case 'celebrar': {
      const b = Math.abs(Math.sin(t * 7));
      p.arms[0] = limb(-2.55 - b * 0.2, -2.9 - b * 0.3);
      p.arms[1] = limb(2.55 + b * 0.2, 2.9 + b * 0.3);
      p.y = -b * 0.06;
      p.legs[0] = limb(-0.2 - b * 0.1, -0.1);
      p.legs[1] = limb(0.2 + b * 0.1, 0.1);
      p.lookY = -0.3;
      break;
    }
    case 'encogerse': {
      const k = 0.7 + Math.sin(t * 2) * 0.15;
      p.arms[0] = limb(-0.75 * k, -2.2 * k);
      p.arms[1] = limb(0.75 * k, 2.2 * k);
      p.shoulderUp = 0.02 * k;
      p.headTilt = 0.18;
      break;
    }
    case 'facepalm':
      p.arms[1] = armIK(1, 0.0, -0.39);
      p.headTilt = -0.15 + Math.sin(t * 1.5) * 0.04;
      p.lean = 0.06;
      p.armsOverHead = true;
      break;
    case 'llorar': {
      const sh = Math.sin(t * 14) * 0.006;
      p.arms[0] = armIK(0, -0.045, -0.39 + sh);
      p.arms[1] = armIK(1, 0.045, -0.39 - sh);
      p.y += sh;
      p.lean = 0.08;
      p.headTilt = 0.1;
      p.armsOverHead = true;
      break;
    }
    case 'reir': {
      const b = Math.abs(Math.sin(t * 9));
      p.arms[0] = armIK(0, -0.03, -0.06);
      p.arms[1] = armIK(1, 0.03, -0.06);
      p.lean = -0.14 - b * 0.06;
      p.headTilt = -0.12;
      p.y = -b * 0.012;
      p.mouthOpen = 0.4 + b * 0.4;
      break;
    }
    case 'temblar': {
      const j = Math.sin(t * 38) * 0.008;
      p.x = j;
      p.arms[0] = armIK(0, -0.005, -0.19);
      p.arms[1] = armIK(1, 0.005, -0.2);
      p.legs[0] = limb(-0.16, 0.05);
      p.legs[1] = limb(0.16, -0.05);
      p.hipDrop = 0.02;
      p.lean = 0.04;
      break;
    }
    case 'sentado':
      p.hipDrop = 0.18;
      p.legs[0] = limb(1.45, 0.05);
      p.legs[1] = limb(1.35, -0.03);
      p.arms[0] = armIK(0, 0.1, 0.0, false);
      p.arms[1] = armIK(1, 0.16, -0.01, false);
      p.lean = -0.04;
      break;
    case 'tumbado':
      p.rot = -Math.PI / 2;
      p.arms[0] = limb(-0.15, -0.1);
      p.arms[1] = limb(0.15, 0.1);
      p.legs[0] = limb(-0.03, -0.02);
      p.legs[1] = limb(0.03, 0.02);
      p.look = 0;
      p.lookY = -0.5;
      break;
    case 'caer': {
      const k = ease.inCubic(clamp(sceneT / 0.55));
      const bounce = sceneT > 0.55 ? Math.abs(Math.sin((sceneT - 0.55) * 12)) * Math.exp(-(sceneT - 0.55) * 6) : 0;
      p.rot = -k * Math.PI * 0.5 + bounce * 0.1;
      const fl = Math.sin(t * 16) * 0.5 * (1 - k * 0.6);
      p.arms[0] = limb(-1.6 + fl, -2.2 + fl);
      p.arms[1] = limb(1.6 - fl, 2.2 - fl);
      p.legs[0] = limb(-0.3 + fl * 0.4, -0.2);
      p.legs[1] = limb(0.4 - fl * 0.4, 0.1);
      break;
    }
    case 'pelear': {
      const cyc = (t * 2.4) % 2;
      const punch = cyc < 0.35 ? Math.sin((cyc / 0.35) * Math.PI) : 0;
      const punch2 = cyc > 1 && cyc < 1.35 ? Math.sin(((cyc - 1) / 0.35) * Math.PI) : 0;
      p.arms[1] = armIK(1, 0.08 + punch * 0.24, -0.3 + punch * 0.02);
      p.arms[0] = armIK(0, 0.04 + punch2 * 0.26, -0.28);
      p.legs[0] = limb(-0.25, -0.05);
      p.legs[1] = limb(0.3, 0.05);
      p.lean = 0.08 + punch * 0.06;
      p.y = Math.sin(t * 7) * 0.006;
      p.look = 1;
      break;
    }
    case 'bailar': {
      const ph = t * TAU * 1.1;
      const s = Math.sin(ph);
      p.arms[1] = s > 0 ? limb(2.6, 2.7) : limb(0.6, 0.2);
      p.arms[0] = s > 0 ? limb(-0.6, -0.2) : limb(-2.6, -2.7);
      p.x = Math.sin(ph) * 0.03;
      p.lean = Math.sin(ph) * 0.12;
      p.legs[0] = limb(-0.22 + Math.max(0, s) * 0.2, -0.22 - Math.max(0, s) * 0.3);
      p.legs[1] = limb(0.22 + Math.max(0, -s) * -0.2, 0.22 + Math.max(0, -s) * 0.3);
      p.y = -Math.abs(Math.cos(ph)) * 0.02;
      break;
    }
    case 'gritar': {
      const sh = Math.sin(t * 30) * 0.004;
      p.arms[0] = limb(-1.9, -2.3);
      p.arms[1] = limb(1.9, 2.3);
      p.headTilt = -0.16;
      p.lean = -0.08;
      p.x = sh;
      p.mouthOpen = 1;
      p.lookY = -0.4;
      break;
    }
    case 'agacharse': {
      const sh = Math.sin(t * 25) * 0.004;
      p.hipDrop = 0.14;
      p.legs[0] = limb(-0.9, 0.35);
      p.legs[1] = limb(0.9, -0.35);
      p.arms[0] = armIK(0, -0.04, -0.47 + sh);
      p.arms[1] = armIK(1, 0.04, -0.47 - sh);
      p.lean = 0.25;
      p.armsOverHead = true;
      p.x = sh;
      break;
    }
    case 'manos_arriba':
      p.arms[0] = limb(-2.75, -3.1);
      p.arms[1] = limb(2.75, 3.1);
      p.x = Math.sin(t * 20) * 0.002;
      break;
    case 'aplaudir': {
      const c = Math.abs(Math.sin(t * 8));
      p.arms[0] = armIK(0, -0.005 - c * 0.07, -0.2);
      p.arms[1] = armIK(1, 0.005 + c * 0.07, -0.2);
      break;
    }
    case 'telefono':
      p.arms[1] = armIK(1, 0.105, -0.37);
      p.prop = 'telefono';
      p.armsOverHead = true;
      p.headTilt = 0.08;
      p.talk = 0.6;
      break;
    case 'escribir': {
      const tap = Math.sin(t * 12) * 0.005;
      p.arms[0] = armIK(0, -0.015, -0.17 + tap, true);
      p.arms[1] = armIK(1, 0.015, -0.17 - tap, true);
      p.prop = 'movil';
      p.headTilt = 0.2;
      p.lookY = 0.8;
      p.look = 0.1;
      break;
    }
  }
  return p;
}
