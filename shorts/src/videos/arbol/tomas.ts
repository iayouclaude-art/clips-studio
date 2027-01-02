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
    act('rebelde', -1.0, 3.55, 'quieto', 'wow', 1, { cambios: [{ f: 24, expr: 'love' }, { f: 36, expr: 'wow' }] }),
    act('cmd1', 3.36, -1.0, 'quieto', 'evil', -1, { ...asoma(0, 47, 3.36, -1.0, -0.2), cambios: [{ f: 57, expr: 'grin' }] }),
    act('cmd2', 4.42, -1.5, 'quieto', 'evil', -1, asoma(0, 50, 4.42, -1.5, -0.1)),
    act('cmd4', 4.0, -2.5, 'quieto', 'evil', -1, asoma(0, 53, 4.0, -2.5, 0.16)),
  ], [
    c(0, [-0.55, 0.62, 7.3], [0.25, 7.6, -24], 60),
    c(33, [-0.4675, 0.7025, 6.7225], [0.29125, 7.435, -24], 58.35),
    c(54, [1.8, 0.98, 5.2], [3.2, 1.02, -1.0], 45, { glide: true }), // más corto, la cámara daba un salto y el rebelde desaparecía
    c(62, [2.0, 1.0, 4.75], [3.35, 1.05, -1.0], 43),
  ], { ...N, golpes: [52], beat: 'gancho', dof: { cInf: 10, nitido: [[0.2, 9, -20]] } }),
  toma('S01b', 63, 100, 'jungla', 1, "But there's no bomb.", [
    act('rebelde', -0.42, 0.02, 'cortar', 'nervous', 1, { lleva: 'alicates', globo: 'sudor', globoF: 60, cambios: [{ f: 74, expr: 'scared' }, { f: 84, expr: 'pained' }] }),
  ], [
    c(63, [0.6, 1.35, 3.5], [0.02, 1.1, 0.05], 42),
    c(99, [0.3, 1.36, 2.9], [-0.06, 1.18, 0.05], 41),
  ], { ...N, beat: 'gancho' }),
  toma('S01c', 100, 125, 'jungla', 1, 'Just lights!', [
    act('rebelde', -0.42, 0.02, 'cortar', 'shock', 1, { lleva: 'alicates', cambios: [{ f: 107, expr: 'nervous', accion: 'quieto', lleva: 'nada' }, { f: 111, expr: 'wow', mira: 0 }] }),
  ], [
    c(100, [0.35, 1.15, 2.7], [0.0, 1.2, 0], 46),
    c(109, [0.25, 1.05, 3.9], [0.12, 1.3, 0], 46, S),
    c(124, [0.18, 1.1, 3.7], [0.08, 1.3, 0], 45),
  ], { ...N, golpes: [102], lineas: [{ f: 101, d: 8 }], beat: 'gancho' }),
  // ------------------------------------------------------------------ S2 · la selva entera, dorada
  toma('S02', 125, 145, 'selvaire', 0, 'Colombia.', [], [
    c(125, [3, 66, 74], [0, 38, -60], 56),
    c(144, [-1, 61.5, 58], [-2, 34, -70], 54),
  ], { hora: 'atardecer', dof: { cInf: 0 }, beat: 'lugar' }),
  // ------------------------------------------------------------------ S3 · cuarenta años escondidos
  toma('S03a', 145, 155, 'jungla', 2, 'For over', [
    act('rebelde', 0.05, 0.5, 'sentado', 'determined', 0, { asiento: 0.62 }),
  ], [c(145, [0.6, 1.12, 3.3], [0.02, 1.15, 0.3], 42), c(154, [0.55, 1.13, 3.15], [0.02, 1.16, 0.3], 42)], { beat: 'escalada' }),
  toma('S03a2', 155, 165, 'jungla', 2, 'forty', [
    act('rebelde_barba', 0.05, 0.5, 'sentado', 'think', 0, { asiento: 0.62, semilla: 4 }),
  ], [c(155, [0.54, 1.13, 3.12], [0.02, 1.16, 0.3], 42), c(164, [0.49, 1.14, 2.97], [0.02, 1.18, 0.3], 42)], { ...N, beat: 'escalada' }),
  toma('S03a3', 165, 177, 'jungla', 2, 'years,', [
    act('rebelde_viejo', 0.05, 0.5, 'sentado', 'tired', 0, { asiento: 0.62, cambios: [{ f: 170, expr: 'confused' }] }),
  ], [c(165, [0.48, 1.15, 3.0], [0.02, 1.2, 0.3], 43), c(176, [0.42, 1.17, 2.82], [0.02, 1.22, 0.3], 43)], { hora: 'atardecer', beat: 'escalada' }),
  toma('S03b', 177, 212, 'jungla', 2, 'rebels hide in the jungle,', [
    act('rebelde', -0.92, -3.0, 'quieto', 'evil', 1, { ...asoma(177, 193, -0.92, -3.0, -0.12), cambios: [{ f: 206, expr: 'whistle' }] }),
    act('reb2', 1.0, -3.62, 'quieto', 'smile', -1, { ...asoma(177, 195, 1.0, -3.62, -0.12), cambios: [{ f: 205, expr: 'grin' }] }),
    act('reb3', -0.1, -5.15, 'quieto', 'evil', 0, asoma(177, 197, -0.1, -5.15, 0.02)),
  ], [
    c(177, [0.06, 0.8, 3.4], [-0.04, 1.34, -3.4], 48),
    c(193, [0.0, 0.84, 3.2], [-0.06, 1.4, -3.4], 47),
    c(211, [-0.05, 0.88, 2.9], [-0.06, 1.46, -3.4], 47),
  ], { beat: 'escalada' }),
  toma('S03c', 212, 254, 'jungla', 2, "and the army can't get them out.", [
    act('cmd2', -0.34, 0.85, 'mirar', 'determined', -1, { lleva: 'prismaticos', cambios: [{ f: 239, accion: 'quieto', lleva: 'nada', expr: 'confused', mira: 0 }] }),
    act('cmd1', 0.72, -2.1, 'mirar', 'neutral', 1, { lleva: 'prismaticos', cambios: [{ f: 244, expr: 'angry' }] }),
    act('rebelde', 1.35, -1.05, 'puntillas', 'nervous', -1, { hastaX: 0.42, paso: 0.95 }),
  ], [
    c(212, [0.36, 1.12, 4.7], [0.06, 1.16, -0.3], 46),
    c(253, [0.14, 1.14, 4.3], [0.0, 1.18, -0.3], 45),
  ], { beat: 'escalada', dof: { cInf: 9 } }),
  // ------------------------------------------------------------------ S4 · la llamada
  toma('S04a', 254, 289, 'guerra', 0, 'So the government calls…', [
    act('general', -0.28, -1.72, 'cruzar', 'angry', 1, { cambios: [{ f: 262, expr: 'shock' }, { f: 272, accion: 'telefono', lleva: 'telefono', expr: 'shout', mira: -1 }, { f: 282, expr: 'nervous' }] }),
    act('coronel', 1.05, -2.45, 'cruzar', 'stern', -1),
  ], [
    c(254, [0.75, 1.1, 1.7], [0.2, 1.2, -1.2], 44),
    c(270, [0.45, 1.2, 1.4], [0.08, 1.26, -1.4], 43),
    c(288, [0.02, 1.33, 1.3], [-0.34, 1.36, -1.6], 42),
  ], { golpes: [258], zooms: [{ f: 273, k: 0.12 }], beat: 'giro' }),
  toma('S04b', 289, 327, 'agencia', 0, 'an advertising guy!', [
    act('creativo', 0, 0.3, 'sentado', 'evil', 0, { desde: 302, asiento: 0.78, alzado: 0.055, habla: [], cambios: [{ f: 308, expr: 'laugh' }, { f: 315, expr: 'wow' }] }),
  ], [
    c(289, [0.7, 1.0, 4.6], [0, 1.15, -0.4], 46),
    c(303, [0.3, 1.1, 3.6], [0, 1.22, -0.3], 44, S),
    c(326, [0.05, 1.2, 2.95], [0, 1.34, -0.3], 42),
  ], { golpes: [303], beat: 'giro' }),
  // ------------------------------------------------------------------ S5 · el plan
  toma('S05a', 327, 346, 'guerra', 1, 'His plan?', [
    act('creativo', 1.02, -1.25, 'alcanzar', 'evil', -1, { cambios: [{ f: 331, accion: 'presentar', expr: 'wow' }] }),
  ], [
    c(327, [0.75, 1.25, 3.1], [0.4, 1.32, -1.6], 44),
    c(345, [0.6, 1.3, 2.7], [0.4, 1.36, -1.6], 43),
  ], { beat: 'giro' }),
  toma('S05b', 346, 357, 'guerra', 1, "Don't shoot", [
    act('creativo', 1.02, -1.25, 'dedo', 'determined', -1),
  ], [
    c(346, [0.55, 1.38, 2.7], [0.43, 1.4, -1.7], 44),
    c(356, [0.5, 1.4, 2.45], [0.43, 1.42, -1.7], 44),
  ], { golpes: [348], beat: 'giro' }),
  toma('S05b2', 357, 368, 'guerra', 1, 'them.', [
    act('general', -0.36, 2.7, 'asustarse', 'shock', 0),
    act('coronel', 0.48, 3.0, 'asustarse', 'shock', -1),
  ], [
    c(357, [0.3, 1.32, -1.35], [0.05, 1.36, 2.7], 44),
    c(367, [0.22, 1.33, -1.1], [0.05, 1.38, 2.7], 44),
  ], { golpes: [357], beat: 'giro' }),
  toma('S05c', 368, 382, 'guerra', 1, 'Make them', [
    act('creativo', 1.02, -1.25, 'presentar', 'love', -1),
  ], [
    c(368, [0.55, 1.36, 2.72], [0.42, 1.4, -1.7], 44),
    c(381, [0.5, 1.38, 2.47], [0.42, 1.42, -1.7], 44),
  ], { beat: 'giro' }),
  toma('S05d', 382, 400, 'guerra', 1, 'homesick!', [
    act('general', -0.36, 2.7, 'llorar', 'cry', 0, { lleva: 'panuelo' }),
    act('coronel', 0.48, 3.0, 'cruzar', 'sad', -1, { cambios: [{ f: 390, expr: 'cry' }] }),
  ], [
    c(382, [0.3, 1.34, -1.35], [0.05, 1.36, 2.7], 44),
    c(399, [0.12, 1.36, -0.95], [0.04, 1.4, 2.7], 43),
  ], { beat: 'giro' }),
  // ------------------------------------------------------------------ S6 · la misión
  toma('S06a', 400, 431, 'selvaire', 1, 'So two Black Hawks', [], [
    c(400, [-4, 47.5, 13], [0, 57, -60], 54),
    c(430, [-2.5, 46.5, 9], [0.5, 57, -50], 54),
  ], { ...N, dof: { cInf: 0 }, beat: 'escalada' }),
  toma('S06b', 431, 464, 'selvaire', 1, 'drop elite soldiers into rebel', [
    act('cmd1', -1.25, -33.85, 'colgar', 'determined', 1, { lleva: 'estrellita', ruta: [{ f: 431, x: -1.25, z: -33.85, alzado: 38.6 }, { f: 463, x: -1.25, z: -33.85, alzado: 35.6, recto: true }], cambios: [{ f: 446, expr: 'wow' }] }),
    act('cmd2', 1.25, -33.85, 'colgar', 'stern', -1, { lleva: 'bola', ruta: [{ f: 431, x: 1.25, z: -33.85, alzado: 36.9 }, { f: 463, x: 1.25, z: -33.85, alzado: 34.2, recto: true }], cambios: [{ f: 441, expr: 'scared' }] }),
  ], [
    c(431, [0.5, 35.9, -28.1], [0, 38.3, -34], 56),
    c(463, [-0.1, 35.5, -28.4], [0, 36.7, -34], 55),
  ], { ...N, dof: { cInf: 6 }, beat: 'escalada' }),
  toma('S06c', 464, 484, 'jungla', 1, 'territory…', [
    act('cmd1', 0.08, 0.2, 'dedo', 'stern', 0, { ruta: [{ f: 464, x: 0.08, z: 0.2, alzado: 0.9 }, { f: 468, x: 0.08, z: 0.2, alzado: 0 }], cambios: [{ f: 474, accion: 'alto', expr: 'determined' }] }),
    act('cmd3', -0.78, -0.8, 'quieto', 'neutral', 1, { ruta: [{ f: 464, x: -0.78, z: -0.8, alzado: 1.6 }, { f: 471, x: -0.78, z: -0.8, alzado: 0 }] }),
    act('cmd4', 0.86, -0.95, 'quieto', 'determined', -1, { ruta: [{ f: 464, x: 0.86, z: -0.95, alzado: 2.2 }, { f: 474, x: 0.86, z: -0.95, alzado: 0 }] }),
  ], [
    c(464, [0.45, 0.72, 3.9], [0.05, 1.12, -0.2], 48),
    c(483, [0.22, 0.8, 3.45], [0.05, 1.16, -0.2], 46),
  ], { ...N, golpes: [468], beat: 'escalada' }),
  // ------------------------------------------------------------------ S7 · …para adornar un árbol
  toma('S07', 484, 501, 'jungla', 0, 'to decorate a', [
    act('cmd2', -0.95, -14.9, 'colgar', 'stern', 1, { alzado: 3.7, lleva: 'bola', cambios: [{ f: 494, expr: 'think' }] }),
    act('cmd1', 2.3, -16.0, 'colgar', 'determined', -1, { alzado: 7.4, lleva: 'bola' }),
    act('cmd4', -2.5, -16.8, 'colgar', 'grin', 1, { alzado: 9.4, lleva: 'estrellita' }),
    act('cmd3', 1.0, -18.0, 'colgar', 'neutral', -1, { alzado: 13.2, lleva: 'bola' }),
  ], [
    c(484, [-0.35, 4.75, -11.7], [-0.82, 4.8, -14.9], 42),
    c(500, [-0.5, 4.8, -12.0], [-0.84, 4.82, -14.9], 42),
  ], { ...N, dof: { cInf: 9 }, beat: 'escalada' }),
  toma('S07b', 501, 520, 'jungla', 0, 'tree!', [
    act('cmd2', -0.95, -14.9, 'colgar', 'wow', 1, { alzado: 3.7, lleva: 'bola' }),
    act('cmd1', 2.3, -16.0, 'colgar', 'determined', -1, { alzado: 7.4, lleva: 'bola' }),
    act('cmd4', -2.5, -16.8, 'colgar', 'grin', 1, { alzado: 9.4, lleva: 'estrellita' }),
    act('cmd3', 1.0, -18.0, 'colgar', 'neutral', -1, { alzado: 13.2, lleva: 'bola' }),
  ], [
    c(501, [0.9, 3.6, -6.6], [-0.15, 7.9, -18.6], 54),
    c(512, [1.6, 3.0, -3.4], [0.2, 9.6, -21], 58, S),
    c(519, [1.8, 2.9, -2.6], [0.2, 9.8, -21], 58),
  ], { ...N, beat: 'escalada' }),
  // ------------------------------------------------------------------ S8 · las cifras
  toma('S08a', 520, 548, 'jungla', 0, 'Seventy-five feet,', [
    act('cmd4', -1.55, -22.0, 'colgar', 'determined', 1, { alzado: 21.9, lleva: 'nada', cambios: [{ f: 541, expr: 'wow' }] }),
    act('cmd3', 1.0, -18.0, 'colgar', 'neutral', -1, { alzado: 13.2, lleva: 'bola' }),
  ], [
    c(520, [2.6, 2.6, -10.8], [0.4, 7.0, -20], 60),
    c(541, [0.6, 23.4, -16.2], [-0.35, 23.2, -22.6], 52, { glide: true }),
    c(547, [0.4, 23.6, -16.6], [-0.35, 23.3, -22.6], 51),
  ], { ...N, dof: { cInf: 6 }, cifra: { texto: '75 ft', f: 522 }, beat: 'escalada' }),
  toma('S08b', 548, 584, 'jungla', 1, 'two thousand lights,', [
    act('cmd1', 0, 0.02, 'quieto', 'angry', 0, { cambios: [{ f: 558, expr: 'pained', mira: 1 }, { f: 569, expr: 'shock', mira: 0 }, { f: 577, expr: 'bored' }] }),
    act('cmd2', 0.85, -0.95, 'carcajada', 'laugh', -1),
  ], [
    c(548, [0.45, 1.05, 4.1], [0.18, 1.1, -0.1], 45),
    c(566, [0.3, 1.12, 3.6], [0.16, 1.14, -0.1], 44),
    c(583, [0.24, 1.16, 3.25], [0.14, 1.18, -0.1], 43),
  ], { ...N, golpes: [569], cifra: { texto: '2,000 lights', f: 550 }, beat: 'escalada' }),
  toma('S08c', 584, 611, 'jungla', 1, 'and a motion sensor.', [], [
    c(584, [9.15, 1.2, 9.5], [9.4, 1.5, 6.5], 42),
    c(603, [9.25, 1.35, 8.7], [9.4, 1.48, 6.5], 41),
    c(610, [9.32, 1.42, 8.2], [9.4, 1.48, 6.5], 40, S),
  ], { ...N, dof: { cInf: 14, foco: [9.4, 1.55, 6.6], nitido: [[9.0, 1.3, 7.0]] }, golpes: [604], beat: 'escalada' }),
  // ------------------------------------------------------------------ S9 · «ahora eres un rebelde»
  toma('S09a', 611, 638, 'jungla', 0, "Now you're a rebel,", [
    act('reb3', 0.12, 3.7, 'alcanzar', 'evil', -1, { cambios: [{ f: 621, accion: 'dedo', expr: 'laugh', mira: 0 }, { f: 630, expr: 'wow' }] }),
    act('reb2', -0.72, 2.7, 'quieto', 'smile', 1, { cambios: [{ f: 624, accion: 'saludar', expr: 'grin' }] }),
  ], [
    c(611, [0.1, 1.42, 6.35], [-0.12, 1.28, 3], 50),
    c(622, [0.05, 1.38, 6.3], [-0.12, 1.26, 3], 50),
    c(637, [0.02, 1.4, 6.1], [-0.1, 1.28, 3], 49),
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
    act('rebelde', 0.0, 2.35, 'asustarse', 'shock', 0, { semilla: 9, cambios: [{ f: 712, expr: 'wow', accion: 'quieto' }] }),
    act('reb3', 0.74, 3.15, 'asustarse', 'shock', -1, { cambios: [{ f: 716, expr: 'wow', accion: 'quieto' }] }),
    act('reb2', -0.72, 3.05, 'quieto', 'shock', 1, { cambios: [{ f: 714, expr: 'love' }] }),
  ], [
    c(705, [0.35, 0.95, -1.35], [0.02, 1.28, 2.6], 46),
    c(728, [0.12, 1.0, -0.85], [0.01, 1.32, 2.6], 45),
  ], { ...N, beat: 'climax' }),
  // ------------------------------------------------------------------ S11 · el letrero
  toma('S11a', 729, 753, 'jungla', 0, 'The sign says:', [
    act('rebelde', -1.02, -1.75, 'quieto', 'confused', 1, { cambios: [{ f: 740, expr: 'wow' }] }),
  ], [
    c(729, [-0.2, 1.15, 3.1], [-0.72, 2.9, -11.6], 50),
    c(752, [-0.08, 1.3, 2.3], [-0.68, 3.0, -11.6], 49),
  ], { ...N, dof: { cInf: 7, nitido: [[0, 3, -11.5]] }, beat: 'climax' }),
  toma('S11b', 753, 794, 'jungla', 0, 'if Christmas can come to the jungle,', [], [
    c(753, [0.7, 2.1, -3.9], [0, 3.25, -11.6], 48),
    c(793, [0.2, 2.4, -4.5], [0, 3.2, -11.6], 47),
  ], { ...N, dof: { cInf: 6, foco: [0, 3, -11.5] }, beat: 'climax' }),
  toma('S11c', 794, 812, 'jungla', 0, 'you can come', [], [
    c(794, [-0.4, 1.8, -4.2], [0, 2.45, -11.6], 46),
    c(811, [-0.15, 1.9, -4.8], [0, 2.4, -11.6], 45),
  ], { ...N, dof: { cInf: 6, foco: [0, 3, -11.5] }, beat: 'climax' }),
  toma('S11d', 812, 825, 'jungla', 0, 'home.', [
    act('rebelde_sin', 0.0, 2.35, 'quieto', 'sad', 0, { lleva: 'sombrero', cambios: [{ f: 818, expr: 'cry' }] }),
    act('reb3', 0.78, 3.15, 'quieto', 'sad', -1),
    act('reb2', -0.76, 3.05, 'llorar', 'cry', 1),
  ], [
    c(812, [0.22, 1.05, -1.2], [0.0, 1.28, 2.6], 45),
    c(824, [0.12, 1.08, -0.9], [0.0, 1.3, 2.6], 44),
  ], { ...N, beat: 'climax' }),
  // ------------------------------------------------------------------ S12 · y salen de la selva
  toma('S12a', 825, 861, 'salida', 0, 'And that Christmas, three hundred', [
    act('rebelde', -0.5, -12.6, 'caminar', 'smile', 0, { hastaX: -0.38, hastaZ: -10.2, cambios: [{ f: 840, expr: 'wow' }] }),
    act('reb2', 0.55, -13.4, 'caminar', 'grin', 0, { hastaX: 0.46, hastaZ: -11.0 }),
    act('reb3', -1.3, -14.6, 'caminar', 'laugh', 0, { hastaX: -1.15, hastaZ: -12.2 }),
    act('reb4', 1.4, -15.2, 'caminar', 'wow', 0, { hastaX: 1.25, hastaZ: -12.8 }),
  ], [
    c(825, [0.5, 0.85, -7.7], [0, 1.4, -12.5], 48),
    c(860, [0.2, 0.95, -6.0], [0, 1.4, -11.0], 48),
  ], { cifra: { texto: '331', f: 848 }, beat: 'consecuencia' }),
  toma('S12b', 861, 901, 'salida', 0, 'thirty-one rebels do!', [
    act('reb3', -0.42, -4.3, 'abrazar', 'smile_closed', 0, { con: 'mama2', conExpr: 'love', conCambios: [{ f: 880, expr: 'laugh' }] }),
    act('rebelde', 0.42, -5.9, 'celebrar', 'wow', -1),
    act('hija', 0.92, -3.6, 'celebrar', 'laugh', -1),
    act('papa', 2.0, -7.0, 'saludar', 'grin', -1),
    act('hermana', -1.85, -6.6, 'celebrar', 'wow', 1),
  ], [
    c(861, [0.7, 0.9, 1.5], [0.12, 1.2, -4.6], 48),
    c(900, [0.25, 1.0, 0.9], [0.1, 1.22, -4.6], 47),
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
    c(935, [0.62, 0.76, 6.3], [0.9, 0.24, 3.3], 40),
    c(960, [0.78, 0.6, 5.7], [0.92, 0.22, 3.3], 39),
  ], { dof: { cInf: 14, foco: [0.9, 0.2, 3.5] }, beat: 'escalada' }),
  toma('S13c', 961, 992, 'rio', 0, 'with letters from home.', [
    act('rebelde', -2.35, 1.75, 'quieto', 'confused', 0, { alzado: 0.225, lleva: 'carta', cambios: [{ f: 970, expr: 'wow' }, { f: 979, expr: 'sad' }, { f: 985, expr: 'cry' }] }),
  ], [
    c(961, [-3.95, 1.22, 4.15], [-2.2, 1.34, 1.75], 44),
    c(991, [-3.6, 1.34, 3.75], [-2.28, 1.46, 1.75], 43),
  ], { beat: 'escalada', dof: { cInf: 7 } }),
  // ------------------------------------------------------------------ S14 · el arma secreta
  toma('S14a', 992, 1020, 'guerra', 2, 'But their best weapon?', [
    act('general', -0.55, -1.95, 'quieto', 'stern', 1, { cambios: [{ f: 1005, expr: 'shock' }] }),
    act('coronel', 0.52, -2.05, 'cruzar', 'neutral', -1, { cambios: [{ f: 1007, expr: 'shock' }] }),
  ], [
    c(992, [0.4, 1.38, 2.2], [0.0, 1.22, -1.2], 44),
    c(1004, [0.28, 1.42, 1.8], [0.0, 1.28, -1.2], 43),
    c(1019, [0.1, 1.5, 1.45], [0.0, 1.4, -1.1], 42, S),
  ], { dof: { cInf: 12, foco: [0, 1.6, -0.75], nitido: [[0, 1.6, -2.0]] }, golpes: [1004], beat: 'explicacion' }),
  toma('S14b', 1020, 1046, 'hogar', 0, 'Moms!', [
    act('mama', 0, -2.3, 'jarras', 'angry', 0, { alzado: 0.14, escala: 0.88, cambios: [{ f: 1034, accion: 'dedo', lleva: 'chancla', expr: 'furious' }] }),
  ], [
    c(1020, [0.5, 0.6, 2.6], [0.02, 1.2, -2.3], 48),
    c(1028, [0.25, 0.7, 1.7], [0.02, 1.2, -2.3], 46, S),
    c(1045, [0.1, 0.8, 1.1], [0.02, 1.2, -2.3], 45),
  ], { golpes: [1021], beat: 'explicacion' }),
  // ------------------------------------------------------------------ S15 · juegan sucio
  toma('S15a', 1046, 1086, 'hogar', 0, 'And moms fight dirty:', [
    act('mama', -0.3, -1.2, 'cruzar', 'evil', 0, { escala: 0.88, cambios: [{ f: 1062, accion: 'sostener', lleva: 'album', expr: 'evil', mira: 1 }, { f: 1072, expr: 'laugh' }] }),
    act('coronel', 0.72, -1.95, 'quieto', 'nervous', -1, { cambios: [{ f: 1064, expr: 'shock' }] }),
  ], [
    c(1046, [-0.2, 1.05, 2.9], [0.14, 1.15, -1.4], 45),
    c(1062, [-0.05, 1.12, 2.5], [0.16, 1.18, -1.4], 45),
    c(1085, [0.08, 1.16, 2.15], [0.16, 1.2, -1.4], 45),
  ], { golpes: [1062], beat: 'explicacion' }),
  toma('S15b', 1086, 1096, 'jungla', 2, 'baby photos', [], [
    c(1086, [-0.85, 1.86, 0.11], [-1.75, 1.84, -1.9], 42),
    c(1095, [-1.02, 1.86, -0.26], [-1.75, 1.85, -1.9], 42),
  ], { dof: { cInf: 9, foco: [-1.75, 1.8, -1.9] }, golpes: [1086], beat: 'explicacion' }),
  toma('S15b2', 1096, 1106, 'jungla', 2, '', [], [
    c(1096, [1.06, 2.05, -2.3], [2.0, 2.04, -4.4], 42),
    c(1105, [1.23, 2.06, -2.67], [2.0, 2.05, -4.4], 42),
  ], { dof: { cInf: 9, foco: [2.0, 2.0, -4.4] }, golpes: [1096], beat: 'explicacion' }),
  toma('S15b3', 1106, 1135, 'jungla', 2, 'all over the jungle!', [
    act('reb4', 0.52, -7.2, 'mirar', 'confused', -1, { cambios: [{ f: 1120, accion: 'pensar', expr: 'think' }] }),
    act('reb3', -0.75, -8.6, 'quieto', 'shock', 1, { cambios: [{ f: 1124, expr: 'confused' }] }),
  ], [
    c(1106, [0.35, 1.1, -0.3], [0.05, 2.35, -8], 56),
    c(1134, [-0.05, 1.25, -1.5], [0.0, 2.5, -8], 56),
  ], { dof: { cInf: 4 }, beat: 'explicacion' }),
  // ------------------------------------------------------------------ S16 · ¿quién es ese niño?
  toma('S16a', 1135, 1177, 'jungla', 2, 'Nobody knows who these kids are…', [
    act('reb2', 0.05, -19.75, 'encogerse', 'confused', 1, { cambios: [{ f: 1152, accion: 'senalar', expr: 'laugh' }] }),
    act('reb3', 1.98, -19.7, 'quieto', 'think', -1, { cambios: [{ f: 1155, accion: 'carcajada', expr: 'laugh' }] }),
  ], [
    c(1135, [0.8, 1.32, -13.7], [1.0, 1.42, -20.4], 46),
    c(1176, [0.95, 1.4, -14.4], [1.0, 1.46, -20.4], 45),
  ], { hora: 'atardecer', beat: 'explicacion' }),
  toma('S16b', 1177, 1233, 'jungla', 2, 'except the rebel staring at himself!', [
    act('rebelde', 0.02, -19.8, 'quieto', 'nervous', 1, { hasta: 1207, globo: 'sudor', globoF: 1180, cambios: [{ f: 1196, expr: 'shock' }] }),
    act('rebelde_sin', 0.02, -19.8, 'quieto', 'scared', 0, { desde: 1207, globo: 'sudor', globoF: 1180, lleva: 'sombrero', cambios: [{ f: 1220, expr: 'nervous' }] }),
  ], [
    c(1177, [0.98, 1.85, -18.7], [1.02, 1.9, -20.5], 44),
    c(1192, [0.6, 1.42, -14.9], [0.52, 1.48, -20.0], 42, { glide: true }),
    c(1232, [0.55, 1.44, -15.3], [0.5, 1.5, -20.0], 42),
  ], { hora: 'atardecer', beat: 'explicacion' }),
  // ------------------------------------------------------------------ S17 · «fuiste mi niño»
  toma('S17a', 1233, 1280, 'jungla', 2, 'It says: before you were a rebel,', [], [
    c(1233, [0.8, 1.42, -17.75], [1.02, 1.5, -20.5], 42),
    c(1279, [0.94, 1.36, -18.05], [1.02, 1.42, -20.5], 41),
  ], { hora: 'atardecer', dof: { cInf: 12, foco: [1.02, 1.5, -20.5] }, beat: 'remate' }),
  toma('S17b', 1280, 1315, 'hogar', 1, 'you were my child.', [
    act('rebelde_sin', 0, -1.7, 'abrazar', 'smile_closed', 0, { con: 'mama', conExpr: 'love', cambios: [{ f: 1296, expr: 'cry' }], conCambios: [{ f: 1300, expr: 'smile_closed' }] }),
  ], [
    c(1280, [0.7, 0.95, 2.2], [0.02, 1.2, -1.8], 44),
    c(1314, [0.25, 1.1, 1.2], [0.02, 1.25, -1.8], 42),
  ], { hora: 'atardecer', beat: 'remate' }),
  // ------------------------------------------------------------------ S18 · el remate
  toma('S18a', 1315, 1347, 'jungla', 0, 'You can hide from an army…', [
    act('rebelde', 3.02, 1.62, 'quieto', 'nervous', -1, { alzado: -0.46, globo: 'sudor', globoF: 1310, cambios: [{ f: 1322, mira: 1 }, { f: 1330, expr: 'evil', mira: 0 }] }),
    act('cmd1', 1.75, -1.4, 'caminar', 'stern', 1, { hastaX: 3.55, alzado: 0.5 }),
    act('cmd2', 0.75, -1.9, 'caminar', 'determined', 1, { hastaX: 2.5, alzado: 0.58 }),
    act('mama', 3.62, 0.75, 'jarras', 'angry', -1, { escala: 0.88, ruta: [{ f: 1315, x: 3.62, z: 0.75, alzado: -1.75 }, { f: 1331, x: 3.62, z: 0.75, alzado: -1.75 }, { f: 1341, x: 3.62, z: 0.75, alzado: 0.24 }] }),
  ], [
    c(1315, [2.85, 1.2, 5.1], [3.06, 1.32, 0], 44),
    c(1346, [2.95, 1.24, 4.85], [3.14, 1.38, 0], 43),
  ], { ...N, beat: 'remate' }),
  toma('S18b', 1347, 1384, 'jungla', 0, 'but not from your mom!', [
    act('mama', 0.35, 3.2, 'tirar_oreja', 'furious', 0, { con: 'rebelde', conExpr: 'pained', ruta: [{ f: 1347, x: 0.35, z: 3.1, alzado: 0 }, { f: 1384, x: -0.3, z: 3.3, alzado: 0, recto: true }], conCambios: [{ f: 1366, expr: 'agony' }], cambios: [{ f: 1372, expr: 'angry' }] }),
  ], [
    c(1347, [0.3, 0.85, 6.9], [0.3, 2.6, -12], 54),
    c(1383, [-0.3, 0.7, 7.4], [0.22, 6.6, -24], 58),
  ], { ...N, golpes: [1348], beat: 'remate' }),
];
