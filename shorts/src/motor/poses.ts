// Acciones de los personajes → opciones de dibujo de la skill (bodyFront / bodySide de toon.ts).
// Todo depende solo del cuadro, la semilla del personaje y la acción: el mismo cuadro sale siempre igual.
// Los valores se redondean muy fino (fase a 1/240, ángulos a 0,05–0,25°): con pasos gruesos (1/16, 1° y 3°) el cuerpo,
// la cabeza y los brazos saltaban de golpe cada pocos cuadros y en los primeros planos se veía como vídeo trabado.
import type { ArmAngles, ArmPose, Expr, FrontOpts, SideOpts } from './skill/toon';
import type { Accion } from './tipos';

const TAU = Math.PI * 2;
const q = (v: number, step: number) => Math.round(v / step) * step;
const fr = (x: number) => ((x % 1) + 1) % 1;
const s01 = (x: number) => 0.5 + 0.5 * Math.sin(x);
const smooth = (x: number) => {
  const t = Math.max(0, Math.min(1, x));
  return t * t * (3 - 2 * t);
};

/** Parpadeo de la skill (world.ts, lidAt): parpadeos de 4 cuadros cada 0,5–2,3 s, distintos por personaje */
export function parpadeo(f: number, semilla: number): number {
  const hh = (i: number, s: number) => {
    const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453;
    return x - Math.floor(x);
  };
  let s = Math.round(-60 * hh(semilla, 9));
  for (let n = 0; s <= f && n < 400; n++) {
    const k = f - s;
    if (k >= 0 && k < 4) return [0.5, 1, 1, 0.5][k];
    s += Math.round(15 + 54 * hh(semilla * 31 + n, 13));
  }
  return 0;
}

/** Parpadeo que tapa cada cambio de cara (medido en la referencia: «blinks cover expression swaps»): medio, cerrado con la
 *  cara vieja, cerrado con la nueva y medio. Cerca de un cambio no hay parpadeo suelto, que se vería como un tembleque. */
export function parpadeoCara(f: number, semilla: number, cambios: number[]): number {
  let cerca = false;
  for (const c of cambios) {
    const k = f - c + 2;
    if (k >= 0 && k < 4) return [0.5, 1, 1, 0.5][k];
    if (Math.abs(f - c) < 10) cerca = true;
  }
  return cerca ? 0 : parpadeo(f, semilla);
}

export interface PoseCuadro {
  /** dibujar de perfil (bodySide) en vez de frente */
  perfil: boolean;
  front: FrontOpts;
  side: SideOpts;
  /** elevación de la tarjeta (m): saltos */
  lift: number;
  /** giro de la tarjeta sobre los pies (rad, + = horario en pantalla): caídas, tumbado */
  roll: number;
  /** temblor lateral (m) */
  dx: number;
}

export interface EntradaPose {
  accion: Accion;
  expr: Expr;
  /** cuadro absoluto y cuadro dentro de la toma */
  f: number;
  fl: number;
  fps: number;
  semilla: number;
  /** apertura de la boca (0..1) si está hablando */
  habla: number;
  /** hacia dónde mira en pantalla (-1..1) */
  mira: number;
  /** si se desplaza: hacia qué lado de la pantalla (+1 derecha) y si va sobre todo de lado (perfil) */
  dir: number;
  deLado: boolean;
  /** velocidad de los pasos en 'corro' */
  paso?: number;
  /** fantasma: flota y la cola ondea */
  fantasma?: boolean;
}

/** Pose de un personaje en un cuadro */
export function poseDe(e: EntradaPose): PoseCuadro {
  const t = e.f / e.fps + e.semilla * 0.37; // reloj propio (cada personaje desfasado)
  const tl = e.fl / e.fps;
  const mira = Math.max(-1, Math.min(1, e.mira));
  const facing = (mira > 0.3 ? 1 : mira < -0.3 ? -1 : 0) as -1 | 0 | 1;
  const talk = q(Math.max(0, Math.min(1, e.habla)), 0.2);
  const front: FrontOpts = {
    mode: 'stand',
    expr: e.expr,
    facing,
    look: q(mira * 0.6, 0.02),
    talk,
    lift: 60,
    // respiración: el cuerpo y la cabeza nunca quedan congelados
    tilt: q(1.2 * Math.sin(t * 1.7), 0.05),
    headTilt: q(2.5 * Math.sin(t * 1.1 + 1), 0.05),
  };
  const side: SideOpts = { mode: 'stand', expr: e.expr, talk };
  const out: PoseCuadro = { perfil: false, front, side, lift: 0, roll: 0, dx: 0 };
  const arms = (a: ArmPose) => {
    const r = (v?: ArmAngles) => (v ? ([q(v[0], 0.25), q(v[1], 0.25), v[2]] as ArmAngles) : undefined);
    front.arms = { l: r(a.l), r: r(a.r) };
  };

  // gesto al hablar: una mano explica (sube y baja con la voz)
  const gesto = () => {
    if (e.habla <= 0.05) return;
    const k = Math.sin(t * 5.3) * 0.5 + e.habla * 0.5;
    const lado = facing < 0 ? 'l' : 'r';
    arms({ [lado]: [32 + 6 * k, -84 - 30 * k, true] });
  };

  switch (e.accion) {
    case 'quieto':
      gesto();
      break;
    case 'hablar': {
      const k = Math.sin(t * 4.1) * 0.5 + 0.5;
      const lado = facing < 0 ? 'l' : 'r';
      arms({ [lado]: [32 + 8 * k, -80 - 36 * k, true] });
      front.tilt = q(3 * Math.sin(t * 2.3), 0.05);
      break;
    }
    case 'caminar':
    case 'correr': {
      const run = e.accion === 'correr';
      const hz = (run ? 1.55 : 0.95) * (e.paso ?? 1); // ciclos de paso por segundo (2 pasos/ciclo); con `paso`, a cámara lenta
      const phase = q(fr(t * hz), 1 / 240);
      if (e.deLado) {
        out.perfil = true;
        Object.assign(side, { mode: 'march', phase, stride: run ? 1.25 : 0.9, stomp: run ? 1.3 : 1 } as SideOpts);
      } else {
        front.mode = run ? 'march' : 'stroll';
        front.phase = phase;
        front.lift = run ? 80 : 60;
      }
      break;
    }
    case 'saltar': {
      const p = fr(t * 1.4);
      const h = Math.max(0, Math.sin(p * Math.PI * 1.25));
      out.lift = 0.42 * h * h;
      const up = h > 0.15;
      arms(up ? { l: [150, 170], r: [150, 170] } : { l: [30, 20], r: [30, 20] });
      if (e.expr === 'neutral' || e.expr === 'smile') front.expr = 'laugh';
      break;
    }
    case 'sentado':
      front.mode = 'sit';
      gesto();
      break;
    case 'sentado_cruzar': // enfadado en el banco: brazos cruzados, da con el pie y resopla (con las manos en las rodillas, los brazos de tres sentados juntos salían enganchados como eslabones)
      front.mode = 'sit';
      arms({ l: [0, 0, 'cruz'], r: [0, 0, 'cruz'] });
      front.headTilt = q(3.2 * Math.sin(t * 2.3), 0.05);
      front.tilt = q(1.6 * Math.sin(t * 4.6), 0.05);
      break;
    case 'sentado_musica': { // con cascos: la cabeza y el cuerpo siguen el compás
      front.mode = 'sit';
      const w = (t * Math.PI) / (e.paso ?? 0.44);
      front.headTilt = q(6.5 * Math.sin(w), 0.05);
      front.tilt = q(2.4 * Math.sin(w - 0.5), 0.05);
      break;
    }
    case 'sentado_viva': {
      front.mode = 'sit';
      const k = smooth(tl / 0.2);
      const w = 9 * Math.sin(t * 10);
      arms({ l: [40 + 108 * k + w, 40 + 126 * k - w], r: [40 + 108 * k - w, 40 + 126 * k + w] });
      front.tilt = q(3 * Math.sin(t * 6), 0.05);
      front.headTilt = q(5 * Math.sin(t * 5 + 1), 0.05);
      break;
    }
    case 'celebrar': {
      const a = 150 + 12 * Math.sin(t * 9);
      const b = 150 + 12 * Math.sin(t * 9 + 2);
      arms({ l: [a, a + 15], r: [b, b + 15] });
      out.lift = 0.1 * Math.abs(Math.sin(t * 6));
      break;
    }
    case 'saludar':
      front.wave = q(s01(t * 9), 1 / 64);
      break;
    case 'senalar': {
      const lado = facing < 0 ? 'l' : 'r';
      const k = smooth(tl / 0.3);
      arms({ [lado]: [20 + 64 * k, 20 + 70 * k] });
      break;
    }
    case 'dedo': {
      // índice en alto: afirma u ordena, y lo mueve un poco al hablar
      const lado = facing < 0 ? 'l' : 'r';
      const k = smooth(tl / 0.2);
      arms({ [lado]: [18 + 24 * k, 20 + (150 + 7 * Math.sin(t * 11)) * k, 'dedo'] });
      front.tilt = q(-2 * k + 1.2 * Math.sin(t * 5.5), 0.05);
      break;
    }
    case 'dos': {
      // dos dedos en uve, bien altos y sacudiéndolos: «¡dos veces!»
      const lado = facing < 0 ? 'l' : 'r';
      const k = smooth(tl / 0.16);
      arms({ [lado]: [20 + 56 * k, 20 + (138 + 9 * Math.sin(t * 13)) * k, 'dos'] });
      front.tilt = q(-3 * k + 1.6 * Math.sin(t * 6.5), 0.05);
      break;
    }
    case 'alto': {
      // palma abierta: «¡basta!»
      const lado = facing < 0 ? 'l' : 'r';
      const k = smooth(tl / 0.16);
      arms({ [lado]: [20 + 42 * k, 20 + 155 * k, 'palma'] });
      break;
    }
    case 'cruzar':
      arms({ l: [0, 0, 'cruz'], r: [0, 0, 'cruz'] });
      front.headTilt = q(3.5 * Math.sin(t * 1.7), 0.05);
      break;
    case 'pensar': {
      const lado = facing < 0 ? 'l' : 'r';
      arms({ [lado]: [12, -150, 'menton'] });
      front.headTilt = q(7 + 2 * Math.sin(t * 1.3), 0.05);
      break;
    }
    case 'encogerse': {
      const k = smooth(tl / 0.25);
      arms({ l: [18 + 14 * k, 30 + 90 * k], r: [18 + 14 * k, 30 + 90 * k] });
      front.headTilt = q(8 * k, 0.05);
      break;
    }
    case 'asustarse': {
      arms({ l: [38, -150, 'cara'], r: [38, -150, 'cara'] }); // manos a las mejillas
      out.dx = 0.012 * Math.sin(e.f * 2.7);
      front.tilt = q(-4 + 2 * Math.sin(e.f * 1.9), 0.05);
      break;
    }
    case 'mareado': {
      // sale dando tumbos: los pies van por un lado y el cuerpo por otro, y los brazos buscan dónde agarrarse
      const w = t * 4.1, c = Math.sin(w), b = Math.sin(w * 1.9 + 0.7);
      front.mode = 'stroll';
      front.phase = q(fr(t * 0.85), 1 / 240);
      front.lift = 52;
      front.tilt = q(6.5 * Math.sin(w - 0.7), 0.05);
      front.headTilt = q(13 * Math.sin(w - 1.5), 0.05);
      out.roll = q(0.155 * c + 0.03 * b, 0.002);
      out.dx = 0.05 * Math.sin(w - 0.3);
      arms({ l: [58 + 20 * Math.max(0, c) + 6 * b, 74 + 42 * c - 10 * b], r: [58 + 20 * Math.max(0, -c) - 6 * b, 74 - 42 * c + 10 * b] });
      break;
    }
    case 'caer': {
      // cae hacia atrás durante 12 cuadros y se queda tumbado
      const k = smooth(e.fl / 12);
      front.mode = e.fl < 12 ? 'fall' : 'stand';
      out.roll = (e.dir >= 0 ? -1 : 1) * 1.45 * k;
      // la tarjeta gira sobre los pies: se levanta medio cuerpo para que el tronco no quede bajo el suelo
      out.lift = 0.25 * Math.sin(Math.min(1, e.fl / 12) * Math.PI) + 0.16 * k;
      if (e.fl >= 12) front.expr = e.expr === 'neutral' ? 'dazed' : e.expr;
      break;
    }
    case 'tumbado':
      out.roll = (e.dir >= 0 ? -1 : 1) * 1.45;
      out.lift = 0.16;
      front.headTilt = q(3 * Math.sin(t * 0.9), 0.05);
      break;
    case 'pelear': {
      const p = fr(t * 2.2);
      const golpe = p < 0.3 ? Math.sin((p / 0.3) * Math.PI) : 0;
      const izq = Math.floor(t * 2.2) % 2 === 0;
      // guardia con los puños junto a la mandíbula (antes quedaban pegados a los hombros)
      const guard: ArmAngles = [62, -146, 'encima'];
      const punch: ArmAngles = [62 + 24 * golpe, 214 - 120 * golpe, 'encima'];
      arms(izq ? { l: punch, r: guard } : { l: guard, r: punch });
      front.tilt = q((izq ? -1 : 1) * 4 * golpe, 0.05);
      out.dx = 0.02 * Math.sin(t * 4.4);
      break;
    }
    case 'corro': {
      // de la mano con los de al lado: brazos abiertos en cruz y las piernas a su ritmo (el de fuera corre)
      const k = e.paso ?? 1;
      front.mode = k > 1.6 ? 'march' : 'stroll';
      front.phase = q(fr(t * 0.95 * k), 1 / 240);
      front.lift = 50 + 14 * k;
      front.look = q(0.4 * mira, 0.02);
      // los brazos que cogen a otro los pone el motor (manosEnCorro); el que corre lleva el libre en alto, dando aspavientos
      if (k > 1.6) {
        const b = Math.sin(t * 0.95 * k * TAU);
        const libre: ArmAngles = [124 + 10 * b, 184 - 24 * b]; // codo fuera y mano arriba: así cabe entera en el cuadro
        arms({ l: libre, r: libre });
      }
      out.lift = k > 1.6 ? 0.05 * Math.abs(Math.sin(t * 0.95 * k * TAU)) : 0;
      break;
    }
    case 'bailar': {
      const b = t * 2.2 * TAU * 0.5;
      const a = Math.sin(b);
      arms({ l: [95 + 55 * a, 140 + 30 * a], r: [95 - 55 * a, 140 - 30 * a] });
      front.tilt = q(9 * Math.sin(b), 0.05);
      front.headTilt = q(-6 * Math.sin(b), 0.05);
      out.lift = 0.06 * Math.abs(Math.cos(b));
      break;
    }
    case 'violin': {
      // arcos de ida y vuelta (con acentos), cuerpo que se mece y cabeza apoyada en el violín
      const b = Math.sin(t * 2.15 * TAU) * (0.72 + 0.28 * Math.sin(t * 1.9));
      front.violin = q(b, 0.01);
      front.tilt = q(4.2 * Math.sin(t * 2.7), 0.05);
      front.headTilt = q(6 + 3.5 * Math.sin(t * 2.7 + 0.8), 0.05);
      break;
    }
    case 'orejas': {
      // no lo soporta: palmas en los oídos, se encoge y sacude la cabeza
      arms({ l: [0, 0, 'oreja'], r: [0, 0, 'oreja'] });
      out.dx = 0.010 * Math.sin(e.f * 2.3);
      front.tilt = q(3 * Math.sin(t * 5.2), 0.05);
      front.headTilt = q(6.5 * Math.sin(t * 7.4), 0.05);
      break;
    }
    case 'irse':
    case 'huir': {
      const run = e.accion === 'huir';
      const phase = q(fr(t * (run ? 1.6 : 1.0)), 1 / 240);
      if (e.deLado) {
        out.perfil = true;
        Object.assign(side, { mode: 'march', phase, stride: run ? 1.25 : 0.9, stomp: run ? 1.3 : 1, oidos: true } as SideOpts);
      } else {
        front.mode = run ? 'march' : 'stroll';
        front.phase = phase;
        front.lift = run ? 80 : 60;
        arms({ l: [0, 0, 'oreja'], r: [0, 0, 'oreja'] });
        front.headTilt = q(4 * Math.sin(t * 6), 0.05);
      }
      break;
    }
    case 'opera': {
      // brazos abiertos de par en par, pecho fuera y vibrato
      const k = smooth(tl / 0.22), v = Math.sin(t * 5.6 * TAU);
      // las manos salen del pecho hacia arriba y afuera: subiéndolas estiradas barrían las barandillas
      arms({ l: [24 + (76 + 5 * Math.sin(t * 2.3)) * k, 172 - (44 - 6 * Math.sin(t * 2.3)) * k], r: [24 + (76 + 5 * Math.sin(t * 2.1 + 1)) * k, 172 - (44 - 6 * Math.sin(t * 2.1 + 1)) * k] });
      front.tilt = q(-2.5 * k + 1.5 * Math.sin(t * 2.2), 0.05);
      front.headTilt = q(-4 * k + 0.9 * v, 0.05);
      break;
    }
    case 'mazo': {
      // mazazos: sube despacio, baja de golpe y rebota
      const p = fr(tl * 1.6 + 0.36); // primer golpe a los 6 cuadros del gesto, luego uno cada 18,75
      const k = p < 0.55 ? 1 - smooth(p / 0.55) : p < 0.68 ? smooth((p - 0.55) / 0.13) : 1 - 0.12 * Math.sin(((p - 0.68) / 0.32) * Math.PI);
      front.prop = ['mallet', q(k, 0.02)];
      front.tilt = q(-7 + 13 * k, 0.05);
      break;
    }
    case 'teclear': {
      // las dos manos sobre las teclas, una y otra, cada vez más deprisa
      const a = Math.abs(Math.sin(t * 13));
      const b = Math.abs(Math.sin(t * 13 + 1.5));
      arms({ l: [30 + 4 * a, -70 + 24 * a, true], r: [30 + 4 * b, -70 + 24 * b, true] });
      front.headTilt = q(3 * Math.sin(t * 3.1), 0.05);
      front.tilt = q(1.5 * Math.sin(t * 2.2), 0.05);
      break;
    }
    case 'carcajada': {
      // se dobla de risa con las manos en la barriga; la cabeza va atrás y adelante
      const g = Math.sin(t * 15);
      arms({ l: [34, -72 + 4 * g, true], r: [34, -72 - 4 * g, true] });
      front.tilt = q(7 * Math.sin(t * 2.9) + 1.6 * g, 0.05);
      front.headTilt = q(-9 * Math.sin(t * 2.9 + 0.5), 0.05);
      out.lift = 0.02 * Math.abs(g);
      if (e.expr === 'neutral' || e.expr === 'smile') front.expr = 'laugh';
      break;
    }
    case 'comer': {
      // palomitas: el cubo en una mano y la otra del cubo a la boca
      const p = fr(t * 0.95);
      const k = p < 0.3 ? smooth(p / 0.3) : p < 0.45 ? 1 : p < 0.7 ? 1 - smooth((p - 0.45) / 0.25) : 0;
      arms(facing < 0 ? { l: [26, -66, true], r: [q(k, 0.02), 0, 'boca'] } : { r: [26, -66, true], l: [q(k, 0.02), 0, 'boca'] });
      break;
    }
    case 'foto':
      arms({ l: [0, 0, 'cara'], r: [0, 0, 'cara'] });
      front.tilt = q(2.4 * Math.sin(t * 1.9), 0.05);
      break;
    case 'abanicar': {
      const lado = facing < 0 ? 'l' : 'r';
      const k = Math.sin(t * 8.5);
      arms({ [lado]: [70 + 6 * k, 118 + 10 * k] });
      front.tilt = q(2.2 * k, 0.05);
      break;
    }
    case 'alzar': {
      // los brazos suben en ocho cuadros; con `paso`, pasitos cortos para no perder el equilibrio y temblor de esfuerzo
      const k = smooth(tl / 0.27);
      const p = e.paso ?? 0;
      const v = (0.4 + 1.5 * Math.min(1, p)) * Math.sin(e.f * 2.6 + e.semilla);
      const a: ArmAngles = [58 + 100 * k + v, 70 + 112 * k - v];
      arms({ l: a, r: [a[0] - 2 * v, a[1] + 2 * v] });
      if (p > 0) {
        front.mode = 'march';
        front.phase = q(fr(t * 1.5 * p), 1 / 240);
        front.lift = 46;
      }
      front.tilt = q((0.8 + p) * Math.sin(t * 7.3), 0.05);
      front.headTilt = q(3 * Math.sin(t * 5.1 + 1), 0.05);
      break;
    }
    case 'empujar': {
      // las manos las pone el motor en los puntos de `manos`; la libre, en la cadera. Con `paso`, empuja con el cuerpo entero
      const p = e.paso ?? 0;
      const ot = facing < 0 ? 'r' : 'l';
      arms({ [ot]: [52, -58, true], [facing < 0 ? 'l' : 'r']: [84, 90] });
      if (p > 0) {
        front.mode = 'march';
        front.phase = q(fr(t * 1.7 * p), 1 / 240);
        front.lift = 40;
        front.tilt = q(facing * (5 + 1.6 * Math.sin(t * 9)), 0.05);
        front.headTilt = q(3 * Math.sin(t * 11), 0.05);
      } else {
        front.tilt = q(facing * (2.4 + 1.6 * Math.sin(t * 4.1)), 0.05);
        front.headTilt = q(-2 * facing + 2.5 * Math.sin(t * 2.2), 0.05);
      }
      break;
    }
    case 'sostener': {
      const lado = facing < 0 ? 'l' : 'r';
      arms({ [lado]: [46, 118 + q(1.5 * Math.sin(t * 2.3), 0.1)] });
      break;
    }
    case 'colgar': {
      // una mano en la cuerda (por encima de la cabeza) y en la otra algo muy delicado; las piernas patalean un poco
      const k = Math.sin(t * 2.2);
      front.mode = 'stroll';
      front.phase = q(fr(t * 0.5), 1 / 240);
      front.lift = 46;
      arms(facing < 0 ? { r: [131, 196, 'encima'], l: [58 + 4 * k, 96 + 6 * k] } : { l: [131, 196, 'encima'], r: [58 + 4 * k, 96 + 6 * k] });
      front.tilt = q(5 * Math.sin(t * 1.5), 0.05);
      front.headTilt = q(-4 * Math.sin(t * 1.5 + 0.6), 0.05);
      break;
    }
    case 'puntillas': {
      // de puntillas: pasos lentos y muy altos, manos colgando delante como un ladrón de dibujos
      const phase = q(fr(t * 0.55 * (e.paso ?? 1)), 1 / 240);
      if (e.deLado) {
        out.perfil = true;
        Object.assign(side, { mode: 'march', phase, stride: 0.8, stomp: 1.8, sigilo: true } as SideOpts);
      } else {
        front.mode = 'march';
        front.phase = phase;
        front.lift = 92;
        const b = 5 * Math.sin(phase * TAU * 2);
        arms({ l: [30, -118 + b, true], r: [30, -118 - b, true] });
      }
      break;
    }
    case 'cortar': {
      // el pulso le tiembla: las dos manos delante, la herramienta en la del lado al que mira
      const j = Math.sin(e.f * 2.9) * 1.6, m = facing < 0;
      const cerca: ArmAngles = [30 + j, -58 + 1.5 * j, true], otra: ArmAngles = [24 - j, -84 - j, true];
      arms(m ? { l: cerca, r: otra } : { r: cerca, l: otra });
      out.dx = 0.004 * Math.sin(e.f * 2.9);
      front.tilt = q((m ? -1 : 1) * 5 + 0.7 * j, 0.05);
      front.headTilt = q((m ? -1 : 1) * 7 + 1.4 * Math.sin(t * 2.6), 0.05);
      break;
    }
    case 'alcanzar': {
      // estira un brazo con todo el cuidado del mundo (colgar una bola); el otro, de contrapeso
      const k = smooth(tl / 0.5), v = Math.sin(e.f * 1.7) * 0.8, m = facing < 0;
      const alto: ArmAngles = [40 + 62 * k + v, 60 + 88 * k + 1.5 * v, 'encima'], bajo: ArmAngles = [40, 66 + 3 * Math.sin(t * 3)];
      arms(m ? { l: alto, r: bajo } : { r: alto, l: bajo });
      front.tilt = q((m ? -1 : 1) * 6 * k, 0.05);
      front.headTilt = q((m ? -1 : 1) * (5 + 1.5 * Math.sin(t * 1.9)), 0.05);
      break;
    }
    case 'mirar': // con prismáticos: barre despacio de lado a lado
      arms({ l: [0, 0, 'cara'], r: [0, 0, 'cara'] });
      front.headTilt = q(3 * Math.sin(t * 1.2), 0.05);
      front.tilt = q(4.5 * Math.sin(t * 0.95), 0.05);
      break;
    case 'telefono': {
      const k = Math.sin(t * 5.1) * 0.5 + e.habla * 0.5;
      const libre: ArmAngles = [34 + 8 * k, -84 - 30 * k, true];
      arms(facing < 0 ? { l: [0, 0, 'tel'], r: libre } : { r: [0, 0, 'tel'], l: libre });
      front.headTilt = q((facing < 0 ? -1 : 1) * 5 + 2 * Math.sin(t * 2.1), 0.05);
      break;
    }
    case 'presentar': {
      // «¡ta-chán!»: los dos brazos abiertos con las palmas arriba
      const k = smooth(tl / 0.18), v = 4 * Math.sin(t * 5);
      arms({ l: [24 + 56 * k, 30 + (104 + v) * k], r: [24 + 56 * k, 30 + (104 - v) * k] });
      front.tilt = q(-3 * k + 1.5 * Math.sin(t * 2.6), 0.05);
      break;
    }
    case 'jarras':
      arms({ l: [52, -58, true], r: [52, -58, true] });
      front.headTilt = q(4 * Math.sin(t * 1.9), 0.05);
      front.tilt = q(1.4 * Math.sin(t * 3.4), 0.05);
      break;
    case 'firmes':
      arms({ r: [0, 0, 'visera'] });
      front.tilt = q(0.4 * Math.sin(t * 1.7), 0.05);
      front.headTilt = 0;
      break;
    case 'atrapado': {
      // sentado con los hierros cerrados delante: se retuerce, tira y patalea (`paso`: con cuánta fuerza; 0 = se rinde)
      const p = e.paso ?? 1, g = Math.sin(t * 8.6), h = Math.sin(t * 5.3 + 0.8);
      front.mode = 'sit';
      front.patalea = q(Math.min(1, p), 0.05);
      arms({ l: [30 + 5 * p * g, -46 + 9 * p * g, true], r: [30 - 5 * p * g, -46 - 9 * p * g, true] });
      front.tilt = q(7 * p * g, 0.05);
      front.headTilt = q(-8 * p * Math.sin(t * 8.6 + 0.5) + 2 * h, 0.05);
      out.lift = 0.012 * p * Math.abs(g);
      break;
    }
    case 'nariz': {
      // una mano pellizca la nariz y la otra da aire
      const m = facing < 0, k = Math.sin(t * 10);
      const aire: ArmAngles = [56 + 5 * k, 96 + 20 * k], pinza: ArmAngles = [0, 0, 'nariz'];
      arms(m ? { l: aire, r: pinza } : { r: aire, l: pinza });
      front.headTilt = q((m ? 1 : -1) * 6 + 1.5 * k, 0.05);
      front.tilt = q((m ? 1 : -1) * 4, 0.05);
      break;
    }
    case 'palmada': {
      // se dobla de risa y se da palmadas en el muslo; la otra mano, en la barriga
      const c = fr(t * 2.1), k = c < 0.35 ? smooth(c / 0.35) : 1 - smooth((c - 0.35) / 0.22), g = Math.sin(t * 15);
      const sube: ArmAngles = [22 + 62 * k, 6 + 96 * k], tripa: ArmAngles = [34, -72 + 4 * g, true];
      arms(facing < 0 ? { l: sube, r: tripa } : { r: sube, l: tripa });
      front.tilt = q((facing < 0 ? -1 : 1) * (5 - 5 * k) + 1.4 * g, 0.05);
      front.headTilt = q(-7 * Math.sin(t * 2.7) + 1.5 * g, 0.05);
      out.lift = 0.018 * Math.abs(g);
      if (e.expr === 'neutral' || e.expr === 'smile') front.expr = 'laugh';
      break;
    }
    case 'oler': {
      // se huele el sobaco: un brazo arriba, la cabeza hundida hacia él y tres olfateos cortos
      const m = facing < 0, k = smooth(tl / 0.16), o = Math.abs(Math.sin(tl * 13)) * (tl < 0.75 ? 1 : 0.2);
      const alto: ArmAngles = [30 + 118 * k, 40 + 128 * k], otro: ArmAngles = [52, -58, true];
      arms(m ? { l: alto, r: otro } : { r: alto, l: otro });
      front.headTilt = q((m ? -1 : 1) * (17 * k + 5 * o), 0.05);
      front.tilt = q((m ? -1 : 1) * 4 * k, 0.05);
      break;
    }
    case 'frotar': {
      // se frota el pecho con el cepillo, arriba y abajo, con todas sus fuerzas
      const m = facing < 0, k = Math.sin(t * 15.5);
      const cep: ArmAngles = [34 + 7 * k, -122 - 13 * k, true], otro: ArmAngles = [64 + 4 * k, 128 - 6 * k];
      arms(m ? { l: cep, r: otro } : { r: cep, l: otro });
      front.tilt = q(2.6 * k, 0.05);
      front.headTilt = q(-4.5 * k, 0.05);
      break;
    }
    case 'reverencia': {
      // inclinación de corte: un brazo cruzado al pecho y el otro barre hacia fuera; baja, se queda y vuelve
      const k = smooth(tl / 0.35) * (1 - smooth((tl - 0.95) / 0.35)), s = facing < 0 ? -1 : 1;
      const barre: ArmAngles = [38 + 44 * k, 44 + 58 * k], pecho: ArmAngles = [28 + 4 * k, -112 * k + 8, true];
      arms(s < 0 ? { l: barre, r: pecho } : { r: barre, l: pecho });
      front.tilt = q(-s * 15 * k, 0.05);
      front.headTilt = q(-s * 9 * k, 0.05);
      out.lift = -0.05 * k;
      break;
    }
    case 'ofrecer': {
      // «siéntese, por favor»: el brazo del lado al que mira señala con la palma abierta; el otro, a la espalda
      const k = smooth(tl / 0.24), v = 3 * Math.sin(t * 2.7), m = facing < 0;
      const palma: ArmAngles = [28 + 66 * k + v, 30 + 100 * k + 1.5 * v, 'palma'], quieta: ArmAngles = [40, -44, true];
      arms(m ? { l: palma, r: quieta } : { r: palma, l: quieta });
      front.tilt = q((m ? -1 : 1) * 6 * k, 0.05);
      front.headTilt = q((m ? -1 : 1) * 5 * k + 1.6 * Math.sin(t * 2.2), 0.05);
      break;
    }
    case 'abrazar': // el dibujo de los dos lo pone el motor (skill/selva.ts, dibujaPareja)
    case 'tirar_oreja':
      break;
    case 'flotar':
      gesto();
      break;
    case 'llorar':
      arms({ l: [22, -165, 'ojos'], r: [22, -165, 'ojos'] }); // puños en los ojos
      out.dx = 0.006 * Math.sin(e.f * 1.3);
      front.headTilt = q(-6 + 2 * Math.sin(t * 6), 0.05);
      if (e.expr === 'neutral' || e.expr === 'smile') front.expr = 'cry';
      break;
  }
  if (e.fantasma) { // sin pies en el suelo: sube y baja despacio y la cola ondea (una vuelta cada 1,4 s)
    front.phase = q(fr(t * 0.72), 1 / 200);
    out.lift += 0.1 + 0.05 * Math.sin(t * 2.4);
  }
  return out;
}

/** Acciones que llevan al personaje de un punto a otro */
export const SE_MUEVE: Accion[] = ['caminar', 'correr', 'irse', 'huir', 'violin', 'flotar', 'opera', 'puntillas'];
/** Acciones sin sombra de contacto (en el aire o tumbado: la sombra de la tarjeta ya basta) */
export const SIN_CONTACTO: Accion[] = ['saltar', 'caer', 'tumbado', 'colgar'];
