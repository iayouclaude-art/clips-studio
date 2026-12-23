// Lista de tomas del vídeo del árbol de Navidad en la selva (24-12-2026), escrita a mano (cuadros absolutos a 30 fps; las
// palabras, en palabras.json). Se convierte en proyecto.json con herramientas/plan_manual.ts. Una luz dominante por escena.
import type { ActorToma, ClaveCam, Toma, V3 } from '../../motor/tipos';
import { PERSONAJES as P } from './personajes';

export const PERSONAJES = P;
export const TITULO = 'This Christmas Tree Was a Military Trap';
export const TOTAL = 1384;

const c = (f: number, pos: V3, look: V3, fov: number, o: Partial<ClaveCam> = {}): ClaveCam => ({ f, pos, look, fov, ...o });
const S: Partial<ClaveCam> = { curva: 'salida' };
const toma = (id: string, a: number, b: number, lugar: Toma['lugar'], variante: number, texto: string, actores: ActorToma[], camara: ClaveCam[], o: Partial<Toma> = {}): Toma => ({
  id, a, b, lugar, hora: 'dia', clima: 'despejado', variante, actores, camara, dof: { cInf: 14 }, entrada: 'corte', texto, ...o,
});
const act = (personaje: string, x: number, z: number, accion: ActorToma['accion'], expr: ActorToma['expr'], mira: -1 | 0 | 1 = 0, o: Partial<ActorToma> = {}): ActorToma => ({ personaje, x, z, accion, expr, mira, ...o });
const N: Partial<Toma> = { hora: 'noche' };
/** asoma de golpe por detrás de algo en el cuadro f (de -1.5 m a h) */
const asoma = (a: number, f: number, x: number, z: number, h: number, d = 6): Partial<ActorToma> => ({ ruta: [{ f: a, x, z, alzado: -1.6 }, { f, x, z, alzado: -1.6 }, { f: f + d, x, z, alzado: h + 0.14 }, { f: f + d + 4, x, z, alzado: h }] });

export const TOMAS: Toma[] = [
  // ------------------------------------------------------------------ S1 · el gancho: el árbol encendido y los que esperan
  toma('S01a', 0, 63, 'jungla', 0, 'This Christmas tree is a military trap!', [
    act('rebelde', -0.72, 3.1, 'quieto', 'relief_open', 1, { cambios: [{ f: 9, expr: 'shock' }, { f: 24, expr: 'love' }] }),
    act('cmd1', 3.0, -1.0, 'quieto', 'grin', -1, { ...asoma(0, 48, 3.0, -1.0, -0.2), cambios: [{ f: 57, expr: 'evil' }] }),
    act('cmd2', 4.3, -1.5, 'quieto', 'evil', -1, { ...asoma(0, 51, 4.3, -1.5, -0.1), cambios: [{ f: 58, expr: 'grin' }] }),
    act('cmd4', 2.15, -2.2, 'quieto', 'whistle', -1, asoma(0, 54, 2.15, -2.2, -0.25)),
  ], [
    c(0, [-0.55, 0.62, 7.3], [0.25, 7.6, -24], 60),
    c(40, [-0.45, 0.72, 6.5], [0.3, 7.4, -24], 58),
    c(51, [1.15, 0.95, 5.3], [3.15, 0.95, -0.9], 46, S),
    c(62, [1.4, 0.98, 4.5], [3.2, 1.0, -1.0], 44),
  ], { ...N, golpes: [52], beat: 'gancho', dof: { cInf: 10, nitido: [[0.2, 9, -20]] } }),
  toma('S01b', 63, 100, 'jungla', 1, "But there's no bomb.", [
    act('rebelde', -0.42, 0.02, 'cortar', 'nervous', 1, { lleva: 'alicates', globo: 'sudor', globoF: 60, cambios: [{ f: 74, expr: 'scared' }, { f: 84, expr: 'pained' }] }),
  ], [
    c(63, [1.25, 1.3, 2.75], [0.12, 1.0, 0.05], 42),
    c(99, [0.85, 1.32, 2.0], [-0.02, 1.12, 0.05], 40),
  ], { ...N, beat: 'gancho' }),
  toma('S01c', 100, 125, 'jungla', 1, 'Just lights!', [
    act('rebelde', -0.42, 0.02, 'cortar', 'shock', 1, { lleva: 'alicates', cambios: [{ f: 109, expr: 'nervous', accion: 'quieto', lleva: 'nada' }, { f: 114, expr: 'grin', mira: 0 }] }),
  ], [
    c(100, [0.35, 1.05, 2.3], [-0.05, 1.15, 0], 46),
    c(109, [0.2, 0.95, 3.7], [0.05, 1.25, 0], 46, S),
    c(124, [0.1, 1.0, 3.9], [0.02, 1.25, 0], 45),
  ], { ...N, golpes: [102], lineas: [{ f: 101, d: 8 }], beat: 'gancho' }),
  // ------------------------------------------------------------------ S2 · la selva entera, dorada
  toma('S02', 125, 145, 'selvaire', 0, 'Colombia.', [], [
    c(125, [3, 66, 74], [0, 38, -60], 56),
    c(144, [-1, 61.5, 58], [-2, 34, -70], 54),
  ], { hora: 'atardecer', dof: { cInf: 0 }, beat: 'lugar' }),
  // ------------------------------------------------------------------ S3 · cuarenta años escondidos
  toma('S03a', 145, 155, 'jungla', 2, 'For over', [
    act('rebelde', 0.05, 0.5, 'sentado', 'determined', 0, { asiento: 0.62 }),
  ], [c(145, [0.95, 0.95, 4.2], [0.02, 1.02, 0.3], 42), c(154, [0.88, 0.96, 3.95], [0.02, 1.04, 0.3], 42)], { beat: 'escalada' }),
  toma('S03a2', 155, 165, 'jungla', 2, 'forty', [
    act('rebelde_barba', 0.05, 0.5, 'sentado', 'bored', 0, { asiento: 0.62 }),
  ], [c(155, [0.86, 0.96, 3.9], [0.02, 1.05, 0.3], 42), c(164, [0.79, 0.97, 3.65], [0.02, 1.07, 0.3], 42)], { ...N, beat: 'escalada' }),
  toma('S03a3', 165, 177, 'jungla', 2, 'years,', [
    act('rebelde_viejo', 0.05, 0.5, 'sentado', 'tired', 0, { asiento: 0.62, cambios: [{ f: 171, expr: 'relief_open' }] }),
  ], [c(165, [0.77, 0.97, 3.6], [0.02, 1.08, 0.3], 42), c(176, [0.68, 0.98, 3.3], [0.02, 1.1, 0.3], 42)], { hora: 'atardecer', beat: 'escalada' }),
  toma('S03b', 177, 212, 'jungla', 2, 'rebels hide in the jungle,', [
    act('rebelde', -1.5, -3.2, 'quieto', 'grin', 1, { ...asoma(177, 194, -1.5, -3.2, -0.15), cambios: [{ f: 206, expr: 'whistle' }] }),
    act('reb2', 1.45, -4.05, 'quieto', 'smile', -1, { ...asoma(177, 196, 1.45, -4.05, -0.15), cambios: [{ f: 205, expr: 'grin' }] }),
    act('reb3', -0.15, -5.65, 'quieto', 'evil', 0, asoma(177, 198, -0.15, -5.65, -0.05)),
    act('reb4', 2.8, -6.0, 'quieto', 'grin', -1, asoma(177, 200, 2.8, -6.0, 0)),
  ], [
    c(177, [0.3, 1.0, 3.3], [0, 1.05, -4], 56),
    c(193, [0.15, 1.0, 1.9], [0, 1.0, -4], 55),
    c(211, [-0.1, 1.15, 1.3], [0, 1.15, -4], 55),
  ], { beat: 'escalada' }),
  toma('S03c', 212, 254, 'jungla', 2, "and the army can't get them out.", [
    act('cmd2', -0.62, 0.45, 'mirar', 'determined', -1, { lleva: 'prismaticos', cambios: [{ f: 240, expr: 'confused' }] }),
    act('cmd1', 0.6, 0.15, 'mirar', 'neutral', 1, { lleva: 'prismaticos', cambios: [{ f: 236, expr: 'angry' }] }),
    act('rebelde', 1.75, -1.55, 'puntillas', 'nervous', -1, { hastaX: -0.35, paso: 2.1, globo: 'sudor' }),
  ], [
    c(212, [0.45, 1.05, 4.7], [0.05, 1.12, 0], 46),
    c(253, [0.0, 1.1, 4.1], [-0.05, 1.12, 0], 45),
  ], { beat: 'escalada', dof: { cInf: 9 } }),
  // ------------------------------------------------------------------ S4 · la llamada
  toma('S04a', 254, 289, 'guerra', 0, 'So the government calls…', [
    act('general', -0.28, -1.72, 'cruzar', 'angry', 1, { cambios: [{ f: 262, expr: 'shock' }, { f: 272, accion: 'telefono', lleva: 'telefono', expr: 'shout', mira: -1 }, { f: 282, expr: 'nervous' }] }),
    act('coronel', 1.25, -2.45, 'cruzar', 'stern', -1),
  ], [
    c(254, [0.75, 1.1, 1.5], [0.2, 1.2, -1.2], 44),
    c(270, [0.45, 1.2, 1.15], [0.05, 1.28, -1.4], 43),
    c(288, [0.1, 1.35, 0.75], [-0.2, 1.42, -1.6], 42),
  ], { golpes: [258], zooms: [{ f: 273, k: 0.2 }], beat: 'giro' }),
  toma('S04b', 289, 327, 'agencia', 0, 'an advertising guy!', [
    act('creativo', 0, -0.16, 'sentado', 'grin', 0, { desde: 301, asiento: 0.78, habla: [], cambios: [{ f: 308, expr: 'laugh' }, { f: 315, expr: 'grin', mira: 1 }] }),
  ], [
    c(289, [0.7, 1.0, 4.4], [0, 1.15, -0.4], 46),
    c(303, [0.3, 1.1, 3.3], [0, 1.25, -0.4], 44, S),
    c(326, [0.05, 1.2, 2.5], [0, 1.4, -0.4], 42),
  ], { golpes: [303], beat: 'giro' }),
  // ------------------------------------------------------------------ S5 · el plan
  toma('S05a', 327, 346, 'guerra', 1, 'His plan?', [
    act('creativo', 0.98, -1.25, 'alcanzar', 'grin', -1, { cambios: [{ f: 331, accion: 'presentar', expr: 'laugh' }] }),
  ], [
    c(327, [0.6, 1.25, 2.6], [0.3, 1.35, -1.6], 44),
    c(345, [0.45, 1.3, 1.9], [0.3, 1.4, -1.6], 43),
  ], { beat: 'giro' }),
  toma('S05b', 346, 368, 'guerra', 1, "Don't shoot them.", [
    act('creativo', 0.98, -1.25, 'dedo', 'determined', -1, { cambios: [{ f: 353, expr: 'grin' }] }),
  ], [
    c(346, [0.15, 1.45, 1.1], [0.12, 1.45, -1.7], 44),
    c(355, [0.05, 1.45, 0.75], [0.1, 1.45, -1.7], 43),
    c(367, [0.0, 1.45, 0.6], [0.1, 1.45, -1.7], 43),
  ], { golpes: [348], beat: 'giro' }),
  toma('S05c', 368, 382, 'guerra', 1, 'Make them', [
    act('creativo', 0.98, -1.25, 'presentar', 'love', -1),
  ], [
    c(368, [0.35, 1.4, 1.5], [0.2, 1.42, -1.7], 44),
    c(381, [0.25, 1.42, 1.1], [0.15, 1.42, -1.7], 43),
  ], { beat: 'giro' }),
  toma('S05d', 382, 400, 'guerra', 1, 'homesick!', [
    act('general', -0.42, 2.7, 'llorar', 'cry', 0, { lleva: 'panuelo' }),
    act('coronel', 0.62, 2.95, 'cruzar', 'sad', -1, { cambios: [{ f: 390, expr: 'cry' }] }),
  ], [
    c(382, [0.4, 1.35, -0.7], [0.02, 1.4, 2.7], 44),
    c(399, [0.15, 1.38, -0.15], [0.0, 1.42, 2.7], 43),
  ], { beat: 'giro' }),
  // ------------------------------------------------------------------ S6 · la misión
  toma('S06a', 400, 431, 'selvaire', 1, 'So two Black Hawks', [], [
    c(400, [-4, 47.5, 13], [0, 57, -60], 54),
    c(430, [-2.5, 46.5, 9], [0.5, 57, -50], 54),
  ], { ...N, dof: { cInf: 0 }, beat: 'escalada' }),
  toma('S06b', 431, 464, 'selvaire', 1, 'drop elite soldiers into rebel', [
    act('cmd1', -1.25, -33.85, 'colgar', 'determined', 1, { lleva: 'estrellita', ruta: [{ f: 431, x: -1.25, z: -33.85, alzado: 38.4 }, { f: 463, x: -1.25, z: -33.85, alzado: 34.6, recto: true }], cambios: [{ f: 446, expr: 'pained' }] }),
    act('cmd2', 1.25, -33.85, 'colgar', 'stern', -1, { lleva: 'bola', ruta: [{ f: 431, x: 1.25, z: -33.85, alzado: 36.9 }, { f: 463, x: 1.25, z: -33.85, alzado: 33.4, recto: true }], cambios: [{ f: 441, expr: 'nervous' }] }),
  ], [
    c(431, [0.9, 34.2, -28.2], [0, 39.0, -34], 58),
    c(463, [0.3, 33.6, -28.6], [0, 36.4, -34], 56),
  ], { ...N, dof: { cInf: 6 }, beat: 'escalada' }),
  toma('S06c', 464, 484, 'jungla', 1, 'territory…', [
    act('cmd1', 0.1, 0.2, 'dedo', 'stern', 0, { ruta: [{ f: 464, x: 0.1, z: 0.2, alzado: 0.9 }, { f: 468, x: 0.1, z: 0.2, alzado: 0 }], cambios: [{ f: 474, accion: 'alto', expr: 'determined' }] }),
    act('cmd3', -0.95, -0.7, 'quieto', 'neutral', 1, { ruta: [{ f: 464, x: -0.95, z: -0.7, alzado: 1.6 }, { f: 471, x: -0.95, z: -0.7, alzado: 0 }] }),
    act('cmd4', 1.05, -0.8, 'quieto', 'determined', -1, { ruta: [{ f: 464, x: 1.05, z: -0.8, alzado: 2.2 }, { f: 474, x: 1.05, z: -0.8, alzado: 0 }] }),
  ], [
    c(464, [0.5, 0.65, 3.4], [0.05, 1.15, -0.2], 48),
    c(483, [0.25, 0.75, 2.8], [0.05, 1.2, -0.2], 46),
  ], { ...N, golpes: [468], beat: 'escalada', efectos: [{ tipo: 'nube', f: 467, pos: [-0.5, 0.055, 0.5], tam: 0.8, vel: [-1.2, 0, 0.3], sem: 1 }, { tipo: 'nube', f: 467, pos: [0.7, 0.055, 0.5], tam: 0.8, vel: [1.2, 0, 0.3], sem: 2 }] }),
  // ------------------------------------------------------------------ S7 · …para adornar un árbol
  toma('S07', 484, 520, 'jungla', 0, 'to decorate a tree!', [
    act('cmd2', -0.95, -16.1, 'colgar', 'stern', 1, { alzado: 3.7, lleva: 'bola', cambios: [{ f: 494, expr: 'pained' }, { f: 503, expr: 'smile' }] }),
    act('cmd1', 2.3, -17.7, 'colgar', 'determined', -1, { alzado: 7.4, lleva: 'bola' }),
    act('cmd4', -2.5, -18.6, 'colgar', 'grin', 1, { alzado: 9.4, lleva: 'estrellita' }),
    act('cmd3', 1.0, -19.4, 'colgar', 'neutral', -1, { alzado: 13.2, lleva: 'bola' }),
  ], [
    c(484, [-0.2, 5.1, -13.4], [-0.72, 5.0, -16.1], 42),
    c(500, [-0.35, 5.1, -13.8], [-0.75, 5.0, -16.1], 42),
    c(511, [1.6, 3.0, -3.4], [0.2, 9.6, -21], 58, S),
    c(519, [1.8, 2.9, -2.6], [0.2, 9.8, -21], 58),
  ], { ...N, dof: { cInf: 9 }, beat: 'escalada' }),
  // ------------------------------------------------------------------ S8 · las cifras
  toma('S08a', 520, 548, 'jungla', 0, 'Seventy-five feet,', [
    act('cmd4', -1.55, -22.4, 'colgar', 'determined', 1, { alzado: 21.9, lleva: 'nada', cambios: [{ f: 541, expr: 'grin' }] }),
    act('cmd3', 1.0, -19.4, 'colgar', 'neutral', -1, { alzado: 13.2, lleva: 'bola' }),
  ], [
    c(520, [2.6, 2.6, -11.5], [0.4, 7.0, -20], 60),
    c(541, [0.6, 23.4, -16.6], [-0.35, 23.2, -23], 52, { glide: true }),
    c(547, [0.4, 23.6, -17.0], [-0.35, 23.3, -23], 51),
  ], { ...N, dof: { cInf: 6 }, cifra: { texto: '75 ft', f: 522 }, beat: 'escalada' }),
  toma('S08b', 548, 584, 'jungla', 1, 'two thousand lights,', [
    act('cmd1', 0, 0.02, 'quieto', 'angry', 0, { cambios: [{ f: 558, expr: 'pained', mira: 1 }, { f: 569, expr: 'shock', mira: 0 }, { f: 577, expr: 'bored' }] }),
    act('cmd2', 1.0, -0.85, 'carcajada', 'laugh', -1),
  ], [
    c(548, [0.5, 1.05, 3.9], [0.15, 1.1, -0.1], 45),
    c(566, [0.3, 1.15, 3.2], [0.12, 1.15, -0.1], 44),
    c(583, [0.2, 1.2, 2.8], [0.08, 1.2, -0.1], 43),
  ], { ...N, golpes: [569], cifra: { texto: '2,000 lights', f: 550 }, beat: 'escalada' }),
  toma('S08c', 584, 611, 'jungla', 1, 'and a motion sensor.', [], [
    c(584, [8.95, 1.35, 8.6], [9.4, 1.62, 6.5], 42),
    c(603, [9.15, 1.5, 7.9], [9.4, 1.6, 6.5], 40),
    c(610, [9.25, 1.55, 7.5], [9.4, 1.58, 6.5], 38, S),
  ], { ...N, dof: { cInf: 14, foco: [9.4, 1.55, 6.6], nitido: [[9.0, 1.3, 7.0]] }, golpes: [604], beat: 'escalada' }),
  // ------------------------------------------------------------------ S9 · «ahora eres un rebelde»
  toma('S09a', 611, 638, 'jungla', 0, "Now you're a rebel,", [
    act('reb3', 0.42, 3.75, 'alcanzar', 'grin', -1, { cambios: [{ f: 621, accion: 'dedo', expr: 'laugh', mira: 0 }, { f: 630, expr: 'grin' }] }),
    act('reb2', -0.55, 2.95, 'quieto', 'smile', 1, { cambios: [{ f: 624, accion: 'saludar', expr: 'grin' }] }),
  ], [
    c(611, [0.15, 1.5, 6.0], [0.05, 1.32, 3], 52),
    c(622, [0.12, 1.42, 6.0], [0.02, 1.28, 3], 52),
    c(637, [0.1, 1.44, 5.85], [0.0, 1.3, 3], 51),
  ], { ...N, beat: 'climax' }),
  toma('S09b', 638, 705, 'jungla', 0, 'sneaking through the dark, and… Merry Christmas!', [], [
    c(638, [0.15, 1.4, 7.0], [0.2, 3.6, -20], 58),
    c(652, [0.05, 1.5, 6.2], [0.4, 4.6, -20], 58),
    c(666, [0.25, 1.42, 5.4], [0.0, 5.6, -20], 58),
    c(684, [0.12, 1.5, 4.4], [0.2, 7.6, -22], 60),
    c(696, [0.15, 1.4, 4.0], [0.2, 9.4, -23], 64, S),
    c(704, [0.15, 1.4, 3.8], [0.2, 9.7, -23], 64),
  ], { ...N, golpes: [688], dof: { cInf: 0 }, beat: 'climax' }),
  toma('S10', 705, 729, 'jungla', 0, 'Christmas!', [
    act('rebelde', 0.02, 2.6, 'asustarse', 'shock', 0, { cambios: [{ f: 713, expr: 'relief_open', accion: 'quieto' }, { f: 721, expr: 'love' }] }),
    act('reb3', 0.98, 3.4, 'asustarse', 'shock', -1, { cambios: [{ f: 717, expr: 'relief_open', accion: 'quieto' }] }),
    act('reb2', -0.92, 3.3, 'quieto', 'shock', 1, { cambios: [{ f: 715, expr: 'love' }] }),
  ], [
    c(705, [0.3, 0.8, -0.9], [0.02, 1.3, 2.8], 48),
    c(728, [0.12, 0.85, -0.1], [0.02, 1.35, 2.8], 46),
  ], { ...N, beat: 'climax' }),
  // ------------------------------------------------------------------ S11 · el letrero
  toma('S11a', 729, 753, 'jungla', 0, 'The sign says:', [
    act('rebelde', -1.02, -1.75, 'quieto', 'confused', 1, { cambios: [{ f: 741, expr: 'relief_open' }] }),
  ], [
    c(729, [-0.5, 1.15, 2.9], [0.05, 2.9, -11.6], 50),
    c(752, [-0.35, 1.3, 1.6], [0.05, 3.0, -11.6], 49),
  ], { ...N, dof: { cInf: 7, nitido: [[0, 3, -11.5]] }, beat: 'climax' }),
  toma('S11b', 753, 794, 'jungla', 0, 'if Christmas can come to the jungle,', [], [
    c(753, [0.7, 2.0, -5.2], [0, 3.35, -11.6], 48),
    c(793, [0.25, 2.3, -6.2], [0, 3.2, -11.6], 47),
  ], { ...N, dof: { cInf: 6, foco: [0, 3, -11.5] }, beat: 'climax' }),
  toma('S11c', 794, 812, 'jungla', 0, 'you can come', [], [
    c(794, [-0.45, 1.7, -6.6], [0, 2.35, -11.6], 46),
    c(811, [-0.2, 1.8, -7.2], [0, 2.3, -11.6], 45),
  ], { ...N, dof: { cInf: 6, foco: [0, 3, -11.5] }, beat: 'climax' }),
  toma('S11d', 812, 825, 'jungla', 0, 'home.', [
    act('rebelde_sin', 0.0, 2.7, 'quieto', 'sad', 0, { lleva: 'sombrero', cambios: [{ f: 817, expr: 'cry' }] }),
    act('reb3', 0.98, 3.4, 'quieto', 'sad', -1),
    act('reb2', -0.92, 3.3, 'llorar', 'cry', 1),
  ], [
    c(812, [0.2, 1.05, 0.1], [0.0, 1.32, 2.8], 46),
    c(824, [0.1, 1.1, 0.5], [0.0, 1.36, 2.8], 45),
  ], { ...N, beat: 'climax' }),
  // ------------------------------------------------------------------ S12 · y salen de la selva
  toma('S12a', 825, 861, 'salida', 0, 'And that Christmas, three hundred', [
    act('rebelde', -0.55, -12.6, 'caminar', 'smile', 0, { hastaX: -0.3, hastaZ: -10.2, cambios: [{ f: 842, expr: 'grin' }] }),
    act('reb2', 0.65, -13.6, 'caminar', 'grin', 0, { hastaX: 0.62, hastaZ: -11.2 }),
    act('reb3', -1.35, -14.8, 'caminar', 'laugh', 0, { hastaX: -1.25, hastaZ: -12.4 }),
    act('reb4', 1.55, -15.6, 'caminar', 'smile', 0, { hastaX: 1.45, hastaZ: -13.2 }),
  ], [
    c(825, [0.7, 0.7, -5.4], [0, 1.6, -12.5], 50),
    c(860, [0.3, 0.8, -4.4], [0, 1.6, -11.5], 50),
  ], { cifra: { texto: '331', f: 848 }, beat: 'consecuencia' }),
  toma('S12b', 861, 901, 'salida', 0, 'thirty-one rebels do!', [
    act('reb3', -0.72, -4.4, 'abrazar', 'smile_closed', 0, { con: 'mama2', conExpr: 'love', conCambios: [{ f: 880, expr: 'laugh' }] }),
    act('rebelde', 0.95, -5.6, 'celebrar', 'laugh', -1),
    act('hija', 1.15, -3.7, 'celebrar', 'laugh', -1),
    act('papa', 2.0, -5.0, 'saludar', 'grin', -1),
    act('hermana', -2.1, -5.6, 'celebrar', 'grin', 1),
  ], [
    c(861, [0.9, 0.9, 1.0], [0.05, 1.25, -4.6], 48),
    c(900, [0.3, 1.0, 0.2], [0.0, 1.3, -4.6], 46),
  ], { cifra: { texto: '331', f: 848 }, beat: 'consecuencia' }),
  // ------------------------------------------------------------------ S13 · el río de las luces
  toma('S13a', 901, 935, 'rio', 0, 'Next, they fill the rivers with', [
    act('cmd4', 2.85, -1.72, 'alcanzar', 'determined', -1, { alzado: 0.14, cambios: [{ f: 916, expr: 'smile' }] }),
    act('cmd1', 4.7, -1.72, 'quieto', 'grin', -1, { alzado: 0.14, cambios: [{ f: 920, expr: 'relief_open' }] }),
  ], [
    c(901, [2.0, 1.1, 5.2], [3.4, 1.2, -2.5], 54),
    c(934, [0.8, 3.3, 7.4], [3.8, 0.7, -5.5], 56),
  ], { dof: { cInf: 8 }, beat: 'escalada' }),
  toma('S13b', 935, 961, 'rio', 0, 'glowing balls,', [], [
    c(935, [0.65, 0.62, 5.4], [0.9, 0.3, 3.3], 40),
    c(960, [0.8, 0.5, 4.75], [0.92, 0.28, 3.3], 38),
  ], { dof: { cInf: 14, foco: [0.9, 0.2, 3.5] }, beat: 'escalada' }),
  toma('S13c', 961, 992, 'rio', 0, 'with letters from home.', [
    act('rebelde', -2.15, 1.9, 'quieto', 'confused', 0, { lleva: 'carta', cambios: [{ f: 971, expr: 'relief_open' }, { f: 981, expr: 'cry' }] }),
  ], [
    c(961, [-0.4, 0.75, 4.8], [-2.0, 1.1, 1.9], 44),
    c(991, [-0.85, 0.95, 4.0], [-2.05, 1.25, 1.9], 42),
  ], { beat: 'escalada' }),
  // ------------------------------------------------------------------ S14 · el arma secreta
  toma('S14a', 992, 1020, 'guerra', 2, 'But their best weapon?', [
    act('general', -0.62, -1.95, 'quieto', 'stern', 1, { cambios: [{ f: 1005, expr: 'shock' }] }),
    act('coronel', 0.7, -2.0, 'cruzar', 'neutral', -1, { cambios: [{ f: 1007, expr: 'scared' }] }),
  ], [
    c(992, [0.55, 1.35, 1.9], [0.02, 1.25, -1.2], 44),
    c(1004, [0.35, 1.4, 1.4], [0.02, 1.3, -1.2], 43),
    c(1019, [0.12, 1.5, 0.95], [0.02, 1.42, -1.1], 42, S),
  ], { golpes: [1004], beat: 'explicacion' }),
  toma('S14b', 1020, 1046, 'hogar', 0, 'Moms!', [
    act('mama', 0, -2.3, 'jarras', 'angry', 0, { alzado: 0.14, escala: 0.88, cambios: [{ f: 1034, accion: 'dedo', lleva: 'chancla', expr: 'furious' }] }),
    act('cmd1', -1.15, -0.6, 'asustarse', 'scared', 1),
    act('cmd2', 1.2, -0.75, 'asustarse', 'shock', -1),
  ], [
    c(1020, [0.5, 0.6, 2.6], [0.02, 1.2, -2.3], 48),
    c(1028, [0.25, 0.7, 1.7], [0.02, 1.2, -2.3], 46, S),
    c(1045, [0.1, 0.8, 1.1], [0.02, 1.2, -2.3], 45),
  ], { golpes: [1021], beat: 'explicacion' }),
  // ------------------------------------------------------------------ S15 · juegan sucio
  toma('S15a', 1046, 1086, 'hogar', 0, 'And moms fight dirty:', [
    act('mama', 0.05, -1.2, 'cruzar', 'evil', 0, { escala: 0.88, cambios: [{ f: 1062, accion: 'sostener', lleva: 'album', expr: 'grin', mira: 1 }, { f: 1072, expr: 'laugh' }] }),
    act('coronel', 1.15, -2.0, 'quieto', 'nervous', -1, { cambios: [{ f: 1064, expr: 'shock' }] }),
  ], [
    c(1046, [-0.5, 1.0, 2.2], [0.12, 1.12, -1.3], 44),
    c(1062, [-0.25, 1.1, 1.6], [0.15, 1.18, -1.3], 43),
    c(1085, [0.0, 1.15, 1.1], [0.18, 1.2, -1.3], 42),
  ], { golpes: [1062], beat: 'explicacion' }),
  toma('S15b', 1086, 1135, 'jungla', 2, 'baby photos all over the jungle!', [], [
    c(1086, [0.5, 1.55, 1.2], [-1.6, 1.7, -2.2], 50),
    c(1098, [0.2, 1.6, -0.8], [1.6, 1.85, -5], 52, { glide: true }),
    c(1116, [0.0, 1.7, -3.6], [0.0, 1.9, -11], 58, { glide: true }),
    c(1134, [0.1, 1.9, -5.6], [0.1, 2.0, -14], 60),
  ], { dof: { cInf: 5 }, beat: 'explicacion' }),
  // ------------------------------------------------------------------ S16 · ¿quién es ese niño?
  toma('S16a', 1135, 1177, 'jungla', 2, 'Nobody knows who these kids are…', [
    act('reb2', -0.02, -19.9, 'encogerse', 'confused', 1, { cambios: [{ f: 1152, accion: 'senalar', expr: 'laugh' }] }),
    act('reb4', -0.85, -20.4, 'pensar', 'confused', 1, { cambios: [{ f: 1157, accion: 'carcajada', expr: 'laugh' }] }),
    act('reb3', 2.0, -20.2, 'quieto', 'think', -1, { cambios: [{ f: 1155, accion: 'carcajada', expr: 'laugh' }] }),
  ], [
    c(1135, [0.2, 1.35, -15.6], [0.6, 1.5, -20.4], 46),
    c(1176, [0.35, 1.45, -16.6], [0.65, 1.52, -20.4], 44),
  ], { hora: 'atardecer', beat: 'explicacion' }),
  toma('S16b', 1177, 1233, 'jungla', 2, 'except the rebel staring at himself!', [
    act('rebelde', 0.0, -19.7, 'quieto', 'nervous', 1, { hasta: 1207, globo: 'sudor', globoF: 1180, cambios: [{ f: 1197, expr: 'shock' }] }),
    act('rebelde_sin', 0.0, -19.7, 'quieto', 'scared', 0, { desde: 1207, globo: 'sudor', globoF: 1180, lleva: 'sombrero', cambios: [{ f: 1220, expr: 'nervous' }] }),
  ], [
    c(1177, [0.95, 1.7, -18.6], [1.0, 1.75, -20.5], 44),
    c(1192, [0.55, 1.5, -16.9], [0.5, 1.5, -20.0], 42, { glide: true }),
    c(1232, [0.5, 1.5, -17.4], [0.48, 1.5, -20.0], 40),
  ], { hora: 'atardecer', beat: 'explicacion' }),
  // ------------------------------------------------------------------ S17 · «fuiste mi niño»
  toma('S17a', 1233, 1280, 'jungla', 2, 'It says: before you were a rebel,', [], [
    c(1233, [0.85, 1.35, -18.9], [1.0, 1.42, -20.5], 42),
    c(1279, [0.92, 1.3, -19.15], [1.0, 1.33, -20.5], 40),
  ], { hora: 'atardecer', dof: { cInf: 12, foco: [1.02, 1.5, -20.5] }, beat: 'remate' }),
  toma('S17b', 1280, 1315, 'hogar', 1, 'you were my child.', [
    act('rebelde_sin', 0, -1.7, 'abrazar', 'smile_closed', 0, { con: 'mama', conExpr: 'love', cambios: [{ f: 1296, expr: 'cry' }], conCambios: [{ f: 1300, expr: 'smile_closed' }] }),
  ], [
    c(1280, [0.7, 0.95, 2.2], [0.02, 1.2, -1.8], 44),
    c(1314, [0.25, 1.1, 1.2], [0.02, 1.25, -1.8], 42),
  ], { hora: 'atardecer', beat: 'remate' }),
  // ------------------------------------------------------------------ S18 · el remate
  toma('S18a', 1315, 1347, 'jungla', 0, 'You can hide from an army…', [
    act('rebelde', 3.05, -1.05, 'quieto', 'nervous', -1, { alzado: -0.42, globo: 'sudor', globoF: 1310, cambios: [{ f: 1326, expr: 'grin', mira: 0 }] }),
    act('cmd1', 0.6, 1.4, 'caminar', 'stern', 1, { hastaX: 2.9 }),
    act('cmd2', -0.6, 1.1, 'caminar', 'determined', 1, { hastaX: 1.75 }),
  ], [
    c(1315, [1.5, 0.95, 6.2], [2.3, 1.1, -0.6], 48),
    c(1346, [2.0, 1.0, 5.2], [2.7, 1.1, -0.8], 46),
  ], { ...N, beat: 'remate' }),
  toma('S18b', 1347, 1384, 'jungla', 0, 'but not from your mom!', [
    act('mama', 0.75, 3.2, 'tirar_oreja', 'furious', 0, { con: 'rebelde', conExpr: 'pained', ruta: [{ f: 1347, x: 0.95, z: 3.0, alzado: 0 }, { f: 1384, x: -0.35, z: 3.2, alzado: 0, recto: true }], conCambios: [{ f: 1366, expr: 'agony' }], cambios: [{ f: 1372, expr: 'angry' }] }),
  ], [
    c(1347, [0.1, 0.85, 6.9], [0.2, 2.6, -12], 54),
    c(1383, [-0.35, 0.7, 7.3], [0.25, 6.6, -24], 58),
  ], { ...N, golpes: [1348], beat: 'remate' }),
];
