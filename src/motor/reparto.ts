// Reparto del motor de la skill: traduce las fichas de personaje, expresiones y poses de Clips Studio al dibujo
// de la skill «shorts-animados-3d» (src/motor/skill/toon.ts). Todo es una función pura de los datos del
// proyecto, así el mismo personaje sale igual en todas las escenas (mismo traje, misma cabeza, misma semilla).
import * as THREE from 'three';
import type { Action, CharacterDef, Expression, HatKind, HairKind, Species } from '../types';
import type { Pose } from '../engine/poses';
import { seedFrom } from '../util/math';
import type { AnimalKind, ArmAngles, ArmPose, Expr, FrontOpts, HairStyle, Outfit } from './skill/toon';

// ------------------------------------------------------------ colores
const tmp = new THREE.Color();
/** Color en #rrggbb (la skill multiplica canales a partir del hexadecimal de 6 cifras). */
export function hex6(c: string | undefined, fallback = '#888888'): string {
  if (!c) return fallback;
  if (/^#[0-9a-f]{6}$/i.test(c)) return c.toLowerCase();
  try {
    tmp.set(c as THREE.ColorRepresentation);
    return `#${tmp.getHexString()}`;
  } catch {
    return fallback;
  }
}
const mixHex = (a: string, b: string, t: number) => `#${tmp.set(a).lerp(new THREE.Color(b), t).getHexString()}`;

// ------------------------------------------------------------ sombreros, pelo, animales
const HAT: Record<HatKind, string | null> = {
  ninguno: null,
  gorra: 'cap',
  chistera: 'tophat',
  corona: 'crown',
  gorro: 'beanie',
  vaquero: 'cowboy',
  casco: 'helmet',
  chef: 'chef',
  policia: 'police',
  fiesta: 'party',
  mago: 'wizard',
  birrete: 'grad',
  casco_militar: 'helmet',
  gorra_militar: 'police',
  boina: 'beret',
  yelmo: 'greek',
  pirata: 'pirate',
  bombero: 'fire',
};
const HAIR: Record<HairKind, HairStyle | null> = {
  ninguno: null,
  corto: 'short',
  pincho: 'spiky',
  largo: 'long',
  coleta: 'ponytail',
  rizado: 'curly',
  mohicano: 'mohawk',
  flequillo: 'short',
  mono: 'bun',
};
const ANIMAL: Record<Exclude<Species, 'humano'>, AnimalKind> = {
  gato: 'cat',
  perro: 'dog',
  conejo: 'rabbit',
  oso: 'bear',
  raton: 'mouse',
  zorro: 'fox',
  leon: 'lion',
  cerdo: 'pig',
  mono: 'monkey',
  dinosaurio: 'dino',
  pajaro: 'bird',
};

/** Estatura dibujada por la skill (m) a escala 1, por complexión: sirve para que el personaje mida lo que dice su ficha. */
export const DRAWN_HEIGHT = { adult: 1.68, stout: 1.67, kid: 1.3 } as const;

export interface CastMember {
  outfit: Outfit;
  /** Firma corta del aspecto, para las claves de la caché de dibujos. */
  sig: string;
  /** Semilla de la forma de la cabeza (siempre la misma para el mismo personaje). */
  seed: number;
  build: 'adult' | 'stout' | 'kid';
}

const castCache = new Map<string, CastMember>();

/** Traje de la skill para una ficha de personaje (cacheado: la misma ficha da siempre el mismo dibujo). */
export function castFor(def: CharacterDef): CastMember {
  const key = JSON.stringify(def);
  const hit = castCache.get(key);
  if (hit) return hit;
  const age = def.profile?.age;
  const kid = age === 'bebe' || age === 'nino';
  const build: CastMember['build'] = kid ? 'kid' : def.build >= 1.3 ? 'stout' : 'adult';
  const skin = hex6(def.skinColor, '#ffe2c2');
  const top = hex6(def.topColor, '#3f6fb5');
  const bottom = hex6(def.bottomColor, '#3b3f52');
  const o: Outfit = {
    jacket: def.top === 'ninguno' ? skin : top,
    pants: def.bottom === 'ninguno' ? (def.top === 'ninguno' ? skin : top) : bottom,
    boots: def.shoes ? hex6(def.shoesColor, '#3a2a20') : '#3a2a20',
    skin,
    build,
    hat: null,
  };
  if (def.top === 'vestido') o.dress = top;
  else if (def.bottom === 'falda') o.dress = bottom;
  if (def.top === 'armadura') o.buttons = '#d9dde0';
  if (def.top === 'militar' || def.top === 'uniforme') o.belt = '#3a2a1a';
  if (def.top === 'traje') o.buttons = '#2a2530';
  // pelo y sombrero
  const hairStyle = HAIR[def.hair] ?? null;
  const hat = HAT[def.hat] ?? null;
  if (hairStyle) {
    o.hair = hex6(def.hairColor, '#4a3426');
    o.hairStyle = hairStyle;
  }
  if (hat) {
    o.hat = hat;
    o.hatColor = hex6(def.hatColor, '#3a3d47');
    if (hat === 'cap') o.cap = o.hatColor;
    if (hat === 'greek') o.hat = 'greek';
  } else if (hairStyle) o.hat = 'hair';
  // cara
  if (def.face === 'bigote') o.moustache = hex6(def.hairColor, '#4a3426');
  if (def.face === 'barba') o.beard = hex6(def.hairColor, '#4a3426');
  if (def.face === 'gafas' || def.face === 'monoculo') o.glasses = '#2a2530';
  if (def.face === 'gafas_sol' || def.face === 'parche') o.sunglasses = true;
  // complementos
  if (def.extra === 'capa') o.cape = hex6(def.extraColor, '#b0262c');
  if (def.extra === 'fusil') o.rifle = true;
  if (def.extra === 'espada') o.sword = true;
  // animales: la piel es el pelaje y se dibujan orejas, hocico o pico con el trazo de la skill
  if (def.species && def.species !== 'humano') {
    const kind = ANIMAL[def.species];
    const fur = skin;
    const inner =
      kind === 'lion' ? mixHex(fur, '#6a2a10', 0.45) : kind === 'dino' ? mixHex(fur, '#1a3a1a', 0.35) : kind === 'bird' ? '#e2453c' : mixHex(fur, '#ffffff', 0.55);
    o.animal = { kind, fur, inner };
    if (o.hat === 'hair') o.hat = null; // los animales no llevan casquete de pelo
  }
  const member: CastMember = { outfit: o, sig: String(seedFrom(key) % 100000), seed: (seedFrom(def.id) % 7) + 1, build };
  castCache.set(key, member);
  if (castCache.size > 200) castCache.delete(castCache.keys().next().value!);
  return member;
}

// ------------------------------------------------------------ expresiones
const EXPR: Record<Expression, Expr> = {
  neutral: 'smile', // el «neutral» de la skill (párpados caídos) se lee como enfado en una historia
  feliz: 'smile_closed',
  risa: 'laugh',
  triste: 'sad',
  llorando: 'cry',
  enfadado: 'angry',
  furioso: 'furious',
  sorprendido: 'shock',
  asustado: 'scared',
  pensativo: 'think',
  confundido: 'confused',
  malvado: 'evil',
  enamorado: 'love',
  cansado: 'tired',
  nervioso: 'nervous',
  decidido: 'determined',
  aburrido: 'bored',
  avergonzado: 'shy',
  orgulloso: 'proud',
};
export const exprFor = (e: Expression): Expr => EXPR[e] ?? 'neutral';

// ------------------------------------------------------------ poses
const DEG = 180 / Math.PI;
const q = (v: number, step: number) => Math.round(v / step) * step;

/** Brazos de la pose de la app (ángulos absolutos, 0 = abajo, + = hacia +x mirando a la derecha) → brazos de la
 *  skill (por lado de pantalla, + = hacia fuera del cuerpo). La mano va delante del torso si cruza hacia dentro. */
export function armsFromPose(pose: Pose, facing: 1 | -1): ArmPose {
  const out: ArmPose = {};
  for (const side of [-1, 1] as const) {
    const appArm = facing === 1 ? pose.arms[side < 0 ? 0 : 1] : pose.arms[side < 0 ? 1 : 0];
    const a1 = side * facing * appArm.a * DEG;
    const a2 = side * facing * appArm.b * DEG;
    const inward = Math.sin((a1 * Math.PI) / 180) + Math.sin((a2 * Math.PI) / 180);
    const angles: ArmAngles = [q(a1, 3), q(a2, 3), inward < -0.45];
    if (side < 0) out.l = angles;
    else out.r = angles;
  }
  return out;
}

const SIT: Action[] = ['sentado', 'agacharse'];
const LIE: Action[] = ['tumbado', 'caer'];

export interface SkillPose {
  /** opciones de bodyFront (sin luz ni semilla, que pone el motor) */
  front: FrontOpts;
  /** dibujar de perfil caminando (bodySide) en vez de frente */
  side: boolean;
  /** fase del paso (0..1) */
  phase: number;
  /** elevación de la tarjeta (m): saltos, caídas desde arriba */
  lift: number;
  /** giro de la tarjeta alrededor de los pies (rad, sentido de la pantalla: + = horario) */
  roll: number;
}

/** Pose de la skill para un personaje en un instante. */
export function skillPose(action: Action, pose: Pose, facing: 1 | -1, expression: Expression, talk: number, t: number, height: number, seed: number): SkillPose {
  const walking = action === 'caminar' || action === 'correr';
  const run = action === 'correr';
  const hz = run ? 1.55 : 0.95;
  const phase = (((t * hz + seed * 0.137) % 1) + 1) % 1;
  // tumbado / caer: el dibujo va de pie y es la tarjeta la que gira alrededor de los pies (roll)
  const mode: FrontOpts['mode'] = SIT.includes(action) || pose.hipDrop > 0.12 ? 'sit' : walking ? (run ? 'march' : 'stroll') : 'stand';
  const front: FrontOpts = {
    mode,
    phase: q(phase, 1 / 16),
    expr: exprFor(expression),
    facing,
    look: q(Math.max(-1, Math.min(1, pose.look)) * facing, 0.25),
    tilt: q(Math.max(-25, Math.min(25, pose.lean * DEG * facing)), 1),
    headTilt: q(Math.max(-18, Math.min(18, pose.headTilt * DEG * facing)), 1),
    talk: q(Math.max(0, Math.min(1, talk + pose.mouthOpen)), 0.2),
    lift: run ? 80 : 60,
  };
  if (!walking) front.arms = armsFromPose(pose, facing);
  return {
    front,
    side: walking,
    phase,
    lift: Math.max(0, -pose.y * height),
    roll: LIE.includes(action) || Math.abs(pose.rot) > 0.02 ? pose.rot * facing : 0,
  };
}
