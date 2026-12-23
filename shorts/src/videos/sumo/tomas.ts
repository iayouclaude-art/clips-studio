// Lista de tomas del vídeo del sumo, escrita a mano (cuadros absolutos a 30 fps; las palabras, en palabras.json).
// Se convierte en proyecto.json con herramientas/plan_manual.ts. Una luz dominante por escena.
import type { ActorToma, ClaveCam, Toma, V3 } from '../../motor/tipos';
import { PERSONAJES as P } from './personajes';

export const PERSONAJES = P;
export const TITULO = 'Math Caught These Sumo Wrestlers Cheating';
export const TOTAL = 1350;

const c = (f: number, pos: V3, look: V3, fov: number, o: Partial<ClaveCam> = {}): ClaveCam => ({ f, pos, look, fov, ...o });
const toma = (id: string, a: number, b: number, lugar: Toma['lugar'], variante: number, texto: string, actores: ActorToma[], camara: ClaveCam[], o: Partial<Toma> = {}): Toma => ({
  id, a, b, lugar, hora: 'dia', clima: 'despejado', variante, actores, camara, dof: { cInf: 14 }, entrada: 'corte', texto, ...o,
});
const act = (personaje: string, x: number, z: number, accion: ActorToma['accion'], expr: ActorToma['expr'], mira: -1 | 0 | 1 = 0, o: Partial<ActorToma> = {}): ActorToma => ({ personaje, x, z, accion, expr, mira, ...o });

// caras de los dos agarrados (la pareja es una sola tarjeta en el centro de la pista)
const CARA_ROJO: V3 = [-0.27, 1.59, 0];
const CARA_AZUL: V3 = [0.3, 1.54, 0];

export const TOMAS: Toma[] = [
  // ------------------------------------------------------------------ S1 · el gancho: agarrados bajo un foco blanco y oro
  toma('S01a', 0, 75, 'estadio', 0, 'One of these sumo wrestlers is losing on purpose!', [
    act('rojo', 0, 0, 'quieto', 'pained', 0, {
      sumo: {
        modo: 'agarre', con: 'azul', suda: 0, exprCon: 'pained', miraCon: 0,
        llaves: [{ f: 0, empuje: -0.6, fuerza: 1 }, { f: 14, empuje: 0.35 }, { f: 30, empuje: -0.15 }, { f: 46, empuje: 0.5 }, { f: 62, empuje: 0.8 }, { f: 74, empuje: 0.6 }],
        cambiosCon: [{ f: 55, expr: 'smile', mira: 1 }],
      },
      cambios: [{ f: 24, expr: 'determined' }, { f: 44, expr: 'pained' }],
    }),
  ], [
    c(0, [1.25, 0.5, 6.5], [0, 1.62, 0], 44),
    c(16, [0.9, 0.7, 5.9], [0, 1.5, 0], 42),
    c(52, [0.2, 1.0, 5.2], [0, 1.4, 0], 41),
    c(74, [0.55, 1.25, 4.8], [0.12, 1.42, 0], 41),
  ], { golpes: [0], efectos: [{ tipo: 'impacto', f: -2, pos: [0, 0.02, 0.35], tam: 1.7 }, { tipo: 'polvo', f: 0, pos: [0, 0.05, 0.3] }], zooms: [{ f: 54, k: 0.42, foco: CARA_AZUL }], beat: 'gancho' }),
  toma('S01b', 75, 104, 'estadio', 0, 'Can you tell which?', [
    act('rojo', 0, 0, 'quieto', 'nervous', 0, {
      sumo: { modo: 'agarre', con: 'azul', suda: 0, exprCon: 'whistle', miraCon: 0, llaves: [{ f: 75, empuje: 0.2 }, { f: 90, empuje: -0.1 }, { f: 103, empuje: 0.1 }] },
    }),
  ], [
    c(75, [-1.1, 1.5, 3.5], [0, 1.45, 0], 40),
    c(103, [-0.5, 1.5, 2.9], [0.02, 1.47, 0], 38),
  ], { beat: 'gancho' }),
  // ------------------------------------------------------------------ S2 · los jueces, asomados al borde de la pista
  toma('S02', 104, 135, 'estadio', 0, "The judges can't.", [
    act('juez1', -0.32, -4.0, 'pensar', 'confused', 1, { alzado: -0.56, lleva: 'lupa', escala: 1.12 }),
    act('juez2', 0.55, -4.35, 'encogerse', 'confused', -1, { alzado: -0.56, escala: 1.12 }),
  ], [
    c(104, [0.55, 0.72, -0.1], [0.1, 0.92, -4.1], 41),
    c(134, [-0.1, 0.8, -0.85], [0.1, 0.98, -4.1], 41),
  ], { beat: 'gancho' }),
  // ------------------------------------------------------------------ S3 · la vista gigantesca
  toma('S03', 135, 181, 'estadio', 0, "Eleven thousand fans can't.", [
    act('rojo', 0, 0, 'quieto', 'pained', 0, { sumo: { modo: 'agarre', con: 'azul', exprCon: 'pained', llaves: [{ f: 135, empuje: -0.3 }, { f: 160, empuje: 0.4 }, { f: 180, empuje: 0 }] } }),
  ], [
    c(135, [1.2, 5.6, 13.0], [0, 1.0, 0], 46),
    c(168, [0.4, 16.2, 32.5], [0, 2.6, 0], 60, { curva: 'salida' }),
    c(180, [0.0, 16.6, 33.4], [0, 2.8, 0], 60),
  ], { dof: { cInf: 5 }, beat: 'gancho' }),
  // ------------------------------------------------------------------ S4 · los dos cerebritos en la grada, luz verde
  toma('S04', 181, 236, 'estadio', 0, 'But these two math nerds can!', [
    act('alto', -0.5, -6.75, 'teclear', 'determined', 1, { alzado: -0.56, cambios: [{ f: 206, expr: 'think' }, { f: 219, expr: 'laugh', accion: 'celebrar', mira: 0 }] }),
    act('bajo', 0.56, -6.7, 'teclear', 'think', -1, { alzado: -0.56, cambios: [{ f: 203, expr: 'determined' }, { f: 221, expr: 'shout', accion: 'celebrar', mira: 0 }] }),
  ], [
    c(181, [1.5, 0.85, -1.2], [0.08, 0.7, -6.3], 42),
    c(214, [0.35, 0.84, -2.15], [0.02, 0.7, -6.3], 42),
    c(224, [0.05, 1.02, -2.2], [0.02, 0.78, -6.4], 42, { curva: 'salida' }),
    c(235, [-0.1, 1.04, -2.4], [0.02, 0.8, -6.4], 42),
  ], { golpes: [219], beat: 'gancho' }),
  // ------------------------------------------------------------------ S5 · la calle del torneo, mediodía de fiesta
  toma('S05a', 236, 258, 'torneo', 0, 'Japan.', [
    act('rojo', 0.55, -3.4, 'quieto', 'grin', 0, { hastaX: 0.35, hastaZ: -2.2, sumo: { llaves: [{ f: 236, paso: 2.4 }] } }),
  ], [
    c(236, [-1.0, 0.55, 2.6], [0.35, 4.6, -12], 58),
    c(257, [-0.6, 0.85, 1.7], [0.4, 2.0, -6], 54, { curva: 'salida' }),
  ], { dof: { cInf: 7 }, beat: 'lugar' }),
  toma('S05b', 258, 300, 'torneo', 0, 'Win eight of your fifteen fights,', [
    act('rojo', 6.72, -2.3, 'quieto', 'nervous', 1, {
      sumo: { llaves: [{ f: 258, l: { x: 190, y: 560, capa: 'cuerpo' }, r: { x: 410, y: 560, capa: 'cuerpo' } }, { f: 283 }, { f: 289, curva: 'salida', l: { x: 10, y: 150, codo: -1, capa: 'atras' }, r: { x: 590, y: 150, codo: -1, capa: 'atras' }, alza: 0.22 }, { f: 294, alza: 0 }, { f: 299, alza: 0.18 }] },
      cambios: [{ f: 270, expr: 'smile' }, { f: 283, expr: 'laugh', mira: 0 }],
    }),
  ], [
    c(258, [9.3, 1.35, 3.0], [9.0, 2.15, -3], 46),
    c(282, [8.9, 1.75, 1.7], [9.0, 2.0, -3], 46),
    c(291, [7.7, 1.35, 1.4], [6.95, 1.5, -2.5], 46, { curva: 'salida' }),
    c(299, [7.6, 1.3, 1.2], [6.85, 1.52, -2.5], 46),
  ], { golpes: [283], beat: 'lugar' }),
  toma('S05c', 300, 327, 'torneo', 0, "and you're a star:", [
    act('campeon', 0, -7.3, 'quieto', 'grin', 0, {
      ruta: [{ f: 300, x: 0, z: -7.33, alzado: 0.62 }, { f: 374, x: 0, z: -3.48, alzado: 0.62, recto: true }],
      sumo: { llaves: [{ f: 300, l: { x: 20, y: 170, codo: -1, capa: 'atras', mano: 'palma', dir: -90 }, r: { x: 600, y: 420, capa: 'cuerpo' } }, { f: 312, l: { x: -30, y: 200 } }, { f: 324, l: { x: 30, y: 165 } }] },
      cambios: [{ f: 316, expr: 'laugh' }],
    }),
    act('poli', -0.34, -6.0, 'sentado', 'smile_closed', 0, { asiento: 0.36, escala: 0.86, ruta: [{ f: 300, x: -0.34, z: -6.02, alzado: 0.33 }, { f: 374, x: -0.34, z: -2.17, alzado: 0.33, recto: true }] }),
  ], [
    c(300, [1.9, 0.5, 1.6], [0.1, 1.75, -7], 48),
    c(326, [1.0, 0.75, 0.0], [0.02, 1.7, -6], 48),
  ], { dof: { cInf: 9 }, beat: 'escalada' }),
  toma('S05d', 327, 340, 'torneo', 0, 'money,', [
    act('campeon', 0, -5.93, 'quieto', 'shock', 0, {
      ruta: [{ f: 327, x: 0, z: -5.92, alzado: 0.62 }, { f: 374, x: 0, z: -3.48, alzado: 0.62, recto: true }],
      sumo: { objeto: 'sobres', objetoEn: 'dos', llaves: [{ f: 327, l: { x: 60, y: 400, capa: 'cuerpo' }, r: { x: 540, y: 400, capa: 'cuerpo' } }, { f: 332, curva: 'salida', l: { x: 170, y: 520 }, r: { x: 430, y: 520 } }, { f: 339, l: { x: 160, y: 500 }, r: { x: 440, y: 500 } }] },
      cambios: [{ f: 331, expr: 'love' }],
    }),
  ], [
    c(327, [-0.7, 1.95, -2.5], [0, 2.02, -5.9], 42),
    c(339, [-0.35, 2.0, -2.1], [0, 2.02, -5.4], 42),
  ], { beat: 'escalada' }),
  toma('S05e', 340, 354, 'torneo', 0, 'fame,', [
    act('foto1', -0.62, -10.1, 'foto', 'grin', 0, { lleva: 'camara' }),
    act('foto2', 0.1, -9.75, 'foto', 'grin', 0, { lleva: 'camara' }),
    act('foto3', 0.82, -10.1, 'foto', 'grin', 0, { lleva: 'camara' }),
  ], [
    c(340, [0.5, 1.35, -6.4], [0.1, 1.42, -10], 42),
    c(353, [0.25, 1.4, -6.9], [0.1, 1.45, -10], 42),
  ], { beat: 'escalada' }),
  toma('S05f', 354, 374, 'torneo', 0, 'servants!', [
    act('campeon', 0, -4.5, 'quieto', 'smile_closed', 0, {
      ruta: [{ f: 354, x: 0, z: -4.52, alzado: 0.62 }, { f: 374, x: 0, z: -3.48, alzado: 0.62, recto: true }],
      sumo: { llaves: [{ f: 354, headTilt: -5, l: { x: 60, y: 640 }, r: { x: 540, y: 640 } }, { f: 373, headTilt: 5 }] },
    }),
    act('criado', -0.86, -4.9, 'abanicar', 'determined', 1, { lleva: 'abanico', ruta: [{ f: 354, x: -0.86, z: -4.86, alzado: 0.62 }, { f: 374, x: -0.86, z: -3.82, alzado: 0.62, recto: true }] }),
    act('criado2', 0.98, -4.9, 'sostener', 'smile', -1, { ruta: [{ f: 354, x: 0.98, z: -4.88, alzado: 0.62 }, { f: 374, x: 0.98, z: -3.84, alzado: 0.62, recto: true }] }),
  ], [
    c(354, [0.45, 1.6, 0.55], [0.04, 2.0, -4.5], 47),
    c(373, [-0.2, 1.65, 1.35], [0.04, 2.0, -3.6], 47),
  ], { beat: 'escalada' }),
  // ------------------------------------------------------------------ S6 · siete no bastan: tormenta y baño
  toma('S06a', 374, 398, 'torneo', 1, 'Win seven,', [
    act('rojo', 10.42, -2.35, 'quieto', 'smile', -1, {
      sumo: { suda: 386, llaves: [{ f: 374, l: { x: 200, y: 540, capa: 'cuerpo' }, r: { x: 400, y: 540, capa: 'cuerpo' } }, { f: 384 }, { f: 389, curva: 'salida', l: { x: 166, y: 292, codo: -1, capa: 'cara', mano: 'abierta', dir: -78 }, r: { x: 434, y: 292, codo: -1, capa: 'cara', mano: 'abierta', dir: -102 }, inclina: 0.06 }] },
      cambios: [{ f: 385, expr: 'agony' }],
    }),
  ], [
    c(374, [10.0, 1.5, 3.7], [9.72, 1.72, -3], 44),
    c(384, [9.85, 1.5, 3.0], [9.7, 1.72, -3], 44),
    c(397, [10.15, 1.55, 1.75], [10.28, 1.66, -2.7], 44, { curva: 'salida' }),
  ], { clima: 'lluvia', golpes: [386], beat: 'escalada' }),
  toma('S06b', 398, 458, 'sento', 0, "and you could end up washing another wrestler's back!", [
    act('estrella', 0.74, -1.0, 'quieto', 'smile', 0, { alzado: 0.66, sumo: { modo: 'espalda' } }),
    act('lavado', -0.95, -0.22, 'quieto', 'tired', 1, {
      sumo: {
        objeto: 'cepillo', objetoEn: 'r', suda: 398,
        llaves: Array.from({ length: 11 }, (_, i) => ({ f: 398 + i * 6, tilt: i % 2 ? 5 : -1, headTilt: i % 2 ? -3 : 2, l: { x: 60, y: 700 - (i % 2) * 20 }, r: { x: 636, y: i % 2 ? 505 : 385, codo: 1, capa: 'cuerpo' as const } })),
      },
      cambios: [{ f: 424, expr: 'sad' }, { f: 442, expr: 'cry', mira: 0 }],
    }),
  ], [
    c(398, [0.5, 1.5, 1.1], [0.46, 1.46, -1], 36),
    c(411, [0.4, 1.52, 1.35], [0.4, 1.46, -1], 36),
    c(424, [-0.3, 1.6, 5.0], [-0.1, 1.28, -0.6], 47, { curva: 'salida' }),
    c(457, [-0.55, 1.6, 4.2], [-0.28, 1.34, -0.6], 47),
  ], { hora: 'noche', zooms: [{ f: 441, k: 0.3, foco: 'cara:lavado' }], beat: 'escalada' }),
  // ------------------------------------------------------------------ S7 · el último día: siete contra ocho
  toma('S07', 458, 562, 'estadio', 1, 'Last day. This guy has seven wins, his rival already has eight.', [
    act('rojo', -0.92, 0.1, 'quieto', 'nervous', 1, {
      sumo: {
        suda: 482, llaves: [{ f: 458, agacha: 1, l: { x: 120, y: 800 }, r: { x: 480, y: 800 } }, { f: 490, agacha: 1, headTilt: 3 }, { f: 520, agacha: 1, headTilt: -3 }],
      },
      cambios: [{ f: 486, mira: 0, expr: 'scared' }, { f: 506, expr: 'nervous' }],
    }),
    act('azul', 0.98, 0.1, 'quieto', 'smile_closed', -1, {
      sumo: { llaves: [{ f: 458, agacha: 1, l: { x: 120, y: 800 }, r: { x: 480, y: 800 } }, { f: 522, agacha: 0.8 }, { f: 534, agacha: 0.6, r: { x: 640, y: 250, codo: -1, mano: 'palma', capa: 'atras', dir: -90 } }, { f: 541, r: { x: 690, y: 270 } }, { f: 548, r: { x: 630, y: 245 } }, { f: 556, r: { x: 690, y: 270 } }] },
      cambios: [{ f: 524, mira: 0, expr: 'grin' }, { f: 550, expr: 'laugh' }],
    }),
    act('arbitro', 0.02, -2.0, 'quieto', 'stern', 0, { lleva: 'gunbai' }),
  ], [
    c(458, [0.7, 0.85, 7.5], [0.02, 1.5, -1], 47),
    c(481, [0.2, 1.0, 6.9], [0.02, 1.5, -1], 47),
    c(491, [-1.0, 1.85, 3.9], [-1.2, 1.92, -1], 44, { curva: 'salida' }),
    c(519, [-0.95, 1.85, 3.55], [-1.18, 1.92, -1], 44),
    c(529, [1.05, 1.85, 3.9], [1.22, 1.92, -1], 44, { curva: 'salida' }),
    c(561, [1.0, 1.85, 3.5], [1.2, 1.94, -1], 44),
  ], { beat: 'giro' }),
  // ------------------------------------------------------------------ S8 · ¿cara o cruz? la moneda entre los dos
  toma('S08', 562, 610, 'mates', 1, 'Should be fifty-fifty, right?', [
    act('alto', -0.54, -1.85, 'quieto', 'think', 1, { cambios: [{ f: 584, expr: 'shock' }, { f: 598, expr: 'confused', mira: 0 }] }),
    act('bajo', 0.56, -1.8, 'quieto', 'think', -1, { cambios: [{ f: 580, expr: 'shock' }, { f: 600, expr: 'neutral', mira: 0, accion: 'encogerse' }] }),
  ], [
    c(562, [0.5, 1.55, 1.15], [0, 1.56, -0.8], 42),
    c(588, [0.1, 1.5, 1.45], [0, 1.5, -1.0], 43),
    c(600, [-0.05, 1.66, 1.8], [0, 1.26, -1.3], 44, { curva: 'salida' }),
    c(609, [-0.1, 1.66, 1.68], [0, 1.28, -1.3], 44),
  ], { hora: 'noche', dof: { cInf: 14, nitido: [[0, 1.5, -0.8]] }, golpes: [596], beat: 'giro' }),
  // ------------------------------------------------------------------ S9 · las cuentas: montañas de papel
  toma('S09', 610, 678, 'mates', 0, 'But the nerds check thirty-two thousand fights:', [
    act('alto', -0.46, -1.8, 'teclear', 'determined', 1, { cambios: [{ f: 640, expr: 'tired' }, { f: 660, expr: 'determined' }] }),
    act('bajo', 0.62, -1.75, 'teclear', 'determined', -1, { cambios: [{ f: 632, expr: 'evil' }, { f: 654, expr: 'grin' }] }),
  ], [
    c(610, [-0.45, 0.4, 3.0], [0.02, 1.1, -1], 43),
    c(630, [0.25, 1.42, 1.75], [0.09, 1.3, -1], 43, { curva: 'salida' }),
    c(647, [0.18, 1.44, 1.35], [0.09, 1.28, -1], 42),
    c(664, [0.8, 2.5, 4.3], [0.1, 0.98, -1.2], 50, { curva: 'salida' }),
    c(677, [0.7, 2.6, 4.7], [0.1, 0.98, -1.2], 50),
  ], { hora: 'noche', dof: { cInf: 12, nitido: [[0.12, 1.2, -0.9]] }, beat: 'giro' }),
  // ------------------------------------------------------------------ S10 · el desesperado gana el ochenta por ciento
  toma('S10a', 678, 704, 'estadio', 3, 'the desperate guy wins', [
    act('rojo', -0.25, -0.6, 'quieto', 'furious', 0, {
      sumo: { llaves: [{ f: 678, agacha: 0.45, inclina: 0.35, l: { x: 210, y: 560, capa: 'cara', mano: 'palma', k: 1.5, dir: -95 }, r: { x: 390, y: 560, capa: 'cara', mano: 'palma', k: 1.5, dir: -85 } }, { f: 684, curva: 'salida', agacha: 0.2, inclina: 0.1, l: { x: 170, y: 430, k: 1.9 }, r: { x: 430, y: 430, k: 1.9 } }, { f: 703, agacha: 0.15 }] },
      cambios: [{ f: 692, expr: 'laugh' }],
    }),
    act('azul', 0.1, 0.3, 'quieto', 'shock', 0, {
      ruta: [{ f: 678, x: 0.05, z: 0.35, alzado: 0 }, { f: 681, x: 0.05, z: 0.4, alzado: 0 }, { f: 703, x: 0.62, z: 2.7, alzado: 0.0, recto: true }],
      sumo: { llaves: [{ f: 678, agacha: 0.3, vuela: 0 }, { f: 682, curva: 'salida', vuela: 1, agacha: 0, alza: 0.35, giro: -6 }, { f: 692, curva: 'recta', alza: 0.6, giro: 10 }, { f: 703, curva: 'recta', alza: 0.5, giro: 30 }] },
      cambios: [{ f: 682, expr: 'agony' }],
    }),
  ], [
    c(678, [-0.6, 1.0, 5.9], [0, 1.4, 0], 46),
    c(703, [-0.75, 0.95, 7.2], [0.12, 1.45, 0], 48),
  ], { golpes: [682], lineas: [{ f: 681, d: 14 }], efectos: [{ tipo: 'impacto', f: 681, pos: [0, 0.95, 0.4] }, { tipo: 'polvo', f: 682, pos: [0, 0.05, 0.4] }], beat: 'giro' }),
  toma('S10b', 704, 731, 'mates', 2, 'eighty percent!', [
    act('alto', 0.5, -2.05, 'asustarse', 'shock', 1, { alzado: -0.46 }),
    act('bajo', 1.52, -2.0, 'senalar', 'shock', -1, { alzado: -0.40, cambios: [{ f: 716, expr: 'laugh', mira: 0 }] }),
  ], [
    c(704, [1.05, 1.35, 1.3], [1.0, 1.6, -2.8], 38),
    c(712, [1.0, 1.35, 1.75], [1.0, 1.42, -2.8], 40, { curva: 'salida' }),
    c(730, [0.95, 1.35, 1.45], [1.0, 1.42, -2.8], 40),
  ], { hora: 'noche', dof: { cInf: 14, nitido: [[1.0, 1.66, -2.8]] }, golpes: [706], beat: 'giro' }),
  // ------------------------------------------------------------------ S11 · se ríen de ellos
  toma('S11a', 731, 773, 'estadio', 4, 'People laugh: he just wants it more!', [
    act('fan', -0.42, 6.0, 'carcajada', 'laugh', 0, { alzado: -0.56, escala: 1.1, habla: [{ a: 755, b: 789 }], cambios: [{ f: 755, accion: 'hablar', expr: 'grin' }] }),
    act('fan2', 0.78, 6.35, 'carcajada', 'laugh', -1, { alzado: -0.56 }),
    act('foto1', -1.3, 7.3, 'carcajada', 'laugh', 1, { alzado: -0.26 }),
    act('foto3', 0.15, 7.4, 'carcajada', 'laugh', 0, { alzado: -0.26 }),
    act('criado', 1.35, 7.35, 'carcajada', 'laugh', -1, { alzado: -0.26 }),
  ], [
    c(731, [0.5, 0.62, 2.0], [0.12, 0.94, 6.3], 44),
    c(753, [0.25, 0.74, 2.7], [0.08, 0.92, 6.2], 44),
    c(761, [-0.35, 0.84, 3.4], [-0.38, 0.86, 6.0], 42, { curva: 'salida' }),
    c(772, [-0.4, 0.86, 3.65], [-0.4, 0.88, 6.0], 42),
  ], { beat: 'giro' }),
  toma('S11b', 773, 789, 'estadio', 4, 'more!', [
    act('alto', -0.42, -6.95, 'quieto', 'shock', 0, { alzado: -0.26, cambios: [{ f: 777, expr: 'pained', accion: 'encogerse' }] }),
    act('bajo', 0.46, -6.9, 'quieto', 'angry', 0, { alzado: -0.26, cambios: [{ f: 782, expr: 'dazed', accion: 'encogerse' }] }),
  ], [
    c(773, [0.3, 0.95, -3.1], [0.02, 0.92, -7], 41),
    c(788, [0.05, 0.98, -3.5], [0.02, 0.94, -7], 41),
  ], { golpes: [777, 782, 787], efectos: [{ tipo: 'impacto', f: 777, personaje: 'alto' }, { tipo: 'impacto', f: 782, personaje: 'bajo' }], beat: 'giro' }),
  // ------------------------------------------------------------------ S12 · entonces, ¿por qué pierde la siguiente?
  toma('S12a', 789, 826, 'estadio', 2, 'Okay, so why does he usually', [
    act('alto', -0.28, -6.95, 'dedo', 'determined', 0, { alzado: -0.26, habla: [{ a: 789, b: 826 }], cambios: [{ f: 806, expr: 'evil' }] }),
    act('bajo', 0.56, -7.2, 'cruzar', 'proud', -1, { alzado: -0.26 }),
  ], [
    c(789, [0.5, 0.98, -3.1], [0.14, 0.94, -7], 41),
    c(825, [0.0, 1.02, -3.9], [0.04, 0.98, -7], 41),
  ], { beat: 'pregunta' }),
  toma('S12b', 826, 876, 'estadio', 2, 'lose the next time they meet?', [
    act('rojo', -0.62, 0, 'quieto', 'determined', 1, {
      sumo: {
        llaves: [
          { f: 826, l: { x: 20, y: 520 }, r: { x: 580, y: 520 } }, { f: 837, l: { x: 20, y: 520 }, r: { x: 580, y: 520 } },
          { f: 846, tilt: -8, headTilt: -10, l: { x: 60, y: 160, codo: -1, capa: 'atras', mano: 'abierta' }, r: { x: 400, y: 210, codo: -1, capa: 'cara', mano: 'abierta', dir: -100 }, giro: -8 },
          { f: 858, giro: -34, alza: 0.02, vuela: 0.5 }, { f: 869, curva: 'recta', giro: -84, alza: -0.46, vuela: 0.9 }, { f: 872, giro: -80, alza: -0.40 }, { f: 875, giro: -86, alza: -0.47, vuela: 1 },
        ],
      },
      cambios: [{ f: 838, expr: 'agony' }, { f: 868, expr: 'dazed' }],
    }),
    act('azul', 0.86, -0.1, 'quieto', 'smile', -1, {
      sumo: { llaves: [{ f: 826, l: { x: 60, y: 620 }, r: { x: 560, y: 690 } }, { f: 836, curva: 'salida', l: { x: -40, y: 500, codo: 1, mano: 'dedo', capa: 'cuerpo', dir: 180, k: 1.15 } }, { f: 850, l: { x: -30, y: 500 } }, { f: 866, l: { x: 60, y: 640, mano: 'puno', k: 1 } }] },
      cambios: [{ f: 848, expr: 'shock', mira: 0 }, { f: 862, expr: 'whistle', mira: 0 }],
    }),
  ], [
    c(826, [0.5, 1.25, 5.3], [0.08, 1.35, 0], 46),
    c(838, [0.3, 1.2, 5.0], [0.05, 1.32, 0], 46),
    c(875, [-0.35, 0.85, 6.3], [-0.2, 1.08, 0], 48),
  ], { golpes: [869], efectos: [{ tipo: 'impacto', f: 837, pos: [-0.02, 0.0, 0.2], tam: 0.5 }, { tipo: 'polvo', f: 869, pos: [-1.3, 0.05, 0.3] }], beat: 'pregunta' }),
  // ------------------------------------------------------------------ S13 · el trato, a oscuras
  toma('S13', 876, 916, 'vestuario', 0, "You see, it's a trade:", [
    act('azul', 0, -0.55, 'quieto', 'nervous', -1, {
      sumo: { modo: 'trato', con: 'rojo', manos: 'apreton', exprCon: 'nervous', miraCon: 1, llaves: [{ f: 876, alto: 610 }, { f: 916, alto: 600 }], cambiosCon: [{ f: 902, mira: -1 }, { f: 910, expr: 'whistle' }] },
      cambios: [{ f: 899, mira: 1 }, { f: 908, expr: 'whistle' }],
    }),
  ], [
    c(876, [0.25, 1.1, 1.25], [0, 0.95, -0.55], 34),
    c(888, [0.12, 1.15, 1.5], [0, 0.98, -0.55], 34),
    c(900, [0.05, 1.45, 4.75], [0, 1.2, -0.55], 44, { curva: 'salida' }),
    c(915, [-0.05, 1.45, 4.5], [0, 1.22, -0.55], 44),
  ], { hora: 'noche', beat: 'mecanismo' }),
  toma('S14a', 916, 946, 'vestuario', 1, 'I lose for you today,', [
    act('azul', 0, -0.55, 'quieto', 'smile', 1, {
      habla: [{ a: 918, b: 946 }],
      sumo: { modo: 'trato', con: 'rojo', manos: 'disco_blanco', exprCon: 'neutral', miraCon: -1, llaves: [{ f: 916, va: -1, alto: 520 }, { f: 924, va: -1 }, { f: 936, va: 1, alto: 500 }, { f: 945, va: 1, alto: 470 }], cambiosCon: [{ f: 928, expr: 'love' }, { f: 938, expr: 'laugh', mira: 0 }] },
    }),
  ], [
    c(916, [0.5, 1.45, 4.4], [0, 1.3, -0.55], 43),
    c(945, [-0.1, 1.45, 4.05], [0.02, 1.32, -0.55], 43),
  ], { hora: 'noche', beat: 'mecanismo' }),
  toma('S14b', 946, 979, 'vestuario', 2, 'you lose for me next time.', [
    act('azul', 0, -0.55, 'quieto', 'evil', 1, {
      habla: [{ a: 948, b: 978 }],
      sumo: { modo: 'trato', con: 'rojo', manos: 'disco_blanco', exprCon: 'laugh', miraCon: 0, llaves: [{ f: 946, va: 1, alto: 470 }, { f: 953, va: 1 }, { f: 965, va: -1, alto: 520 }, { f: 978, va: -1, alto: 500 }], cambiosCon: [{ f: 954, expr: 'shock', mira: -1 }, { f: 966, expr: 'sad' }] },
      cambios: [{ f: 966, expr: 'laugh', mira: 0 }],
    }),
  ], [
    c(946, [-0.55, 1.45, 4.35], [0, 1.3, -0.55], 43),
    c(978, [0.1, 1.45, 4.0], [-0.02, 1.32, -0.55], 43),
  ], { hora: 'noche', beat: 'mecanismo' }),
  // ------------------------------------------------------------------ S15 · como copiarse los deberes
  toma('S15', 979, 1031, 'aula', 0, 'Just like copying homework!', [
    act('rojo', -0.63, 0.5, 'quieto', 'nervous', 1, {
      sumo: {
        objeto: 'lapiz', objetoEn: 'l',
        llaves: [
          { f: 979, agacha: 0.62, inclina: 0.2, l: { x: 210, y: 600, capa: 'cara' }, r: { x: 430, y: 640, capa: 'cara' } },
          ...Array.from({ length: 9 }, (_, i) => ({ f: 985 + i * 3, tilt: 7, headTilt: 5, l: { x: 206 + (i % 2) * 26, y: 598 + (i % 2) * 8 } })),
          { f: 1013, tilt: 7, l: { x: 210, y: 600 } }, { f: 1017, curva: 'salida' as const, tilt: 0, inclina: 0, headTilt: -5 }, { f: 1030, headTilt: 5 },
        ],
      },
      cambios: [{ f: 986, expr: 'evil' }, { f: 1015, expr: 'whistle', mira: 0 }],
    }),
    act('azul', 0.63, 0.5, 'quieto', 'smile', -1, {
      sumo: {
        objeto: 'lapiz', objetoEn: 'r',
        llaves: [
          { f: 979, agacha: 0.62, inclina: 0.2, l: { x: 170, y: 640, capa: 'cara' }, r: { x: 390, y: 600, capa: 'cara' } },
          ...Array.from({ length: 9 }, (_, i) => ({ f: 986 + i * 3, tilt: -5, headTilt: -3, r: { x: 394 - (i % 2) * 24, y: 598 + (i % 2) * 8 } })),
          { f: 1013, tilt: -5, r: { x: 390, y: 600 } }, { f: 1017, curva: 'salida' as const, tilt: 0, inclina: 0, headTilt: 5 }, { f: 1030, headTilt: -5 },
        ],
      },
      cambios: [{ f: 990, expr: 'grin' }, { f: 1015, expr: 'whistle', mira: 0 }],
    }),
    act('profe', 0.02, -1.7, 'pensar', 'smile_closed', 1, { alzado: 0.16, cambios: [{ f: 1013, expr: 'stern', mira: 0, accion: 'cruzar' }] }),
  ], [
    c(979, [0.7, 1.6, 5.4], [0.02, 1.12, 0], 43),
    c(1010, [0.1, 1.6, 4.9], [0.0, 1.14, 0], 43),
    c(1030, [-0.15, 1.6, 4.5], [0.0, 1.2, 0], 43),
  ], { golpes: [1014], beat: 'comparación' }),
  // ------------------------------------------------------------------ S16 · los jefes lo niegan todo
  toma('S16', 1031, 1101, 'prensa', 0, 'For years, the sumo bosses deny everything.', [
    act('jefe1', -0.75, -1.72, 'quieto', 'stern', 0, { alzado: 0.12, cambios: [{ f: 1056, expr: 'shy', mira: 1 }, { f: 1072, expr: 'determined', accion: 'cruzar', mira: 0 }] }),
    act('jefe2', 0.0, -1.68, 'hablar', 'stern', 0, { alzado: 0.12, cambios: [{ f: 1060, expr: 'angry', accion: 'cruzar' }, { f: 1083, expr: 'proud' }] }),
    act('jefe3', 0.75, -1.72, 'quieto', 'nervous', 0, { alzado: 0.12, cambios: [{ f: 1064, expr: 'whistle', mira: -1 }, { f: 1080, expr: 'determined', accion: 'cruzar', mira: 0 }] }),
    act('rojo', 0.0, -2.35, 'quieto', 'grin', 1, {
      desde: 1066, alzado: 0.46,
      sumo: { modo: 'trato', con: 'azul', manos: 'disco_blanco', exprCon: 'grin', miraCon: -1, llaves: [{ f: 1066, va: -1, alto: 330 }, { f: 1078, va: 1, alto: 330 }, { f: 1092, va: -1, alto: 330 }, { f: 1100, va: 0 }], cambiosCon: [{ f: 1094, expr: 'whistle', mira: 0 }] },
      cambios: [{ f: 1095, expr: 'whistle', mira: 0 }],
    }),
  ], [
    c(1031, [0.6, 1.6, 3.4], [0, 1.42, -1.7], 42),
    c(1062, [0.15, 1.62, 3.1], [0, 1.44, -1.7], 42),
    c(1074, [0.0, 1.8, 4.3], [0, 1.8, -1.9], 45, { curva: 'salida' }),
    c(1100, [-0.2, 1.8, 3.8], [0, 1.84, -1.9], 45),
  ], { beat: 'escándalo' }),
  // ------------------------------------------------------------------ S17 · la policía y los móviles
  toma('S17', 1101, 1177, 'comisaria', 0, 'Until police grab some phones, and find this text:', [
    act('detective', -0.34, -1.35, 'quieto', 'think', 1, { cambios: [{ f: 1118, expr: 'determined' }, { f: 1146, lleva: 'movil', expr: 'think', mira: 0 }, { f: 1160, expr: 'shock' }] }),
    act('poli', 0.62, -1.5, 'quieto', 'proud', -1, { cambios: [{ f: 1150, expr: 'think' }, { f: 1163, expr: 'shock' }] }),
  ], [
    c(1101, [0.95, 1.75, 3.1], [0.12, 1.3, -0.9], 44),
    c(1112, [0.6, 1.72, 2.05], [0.2, 1.2, -0.8], 43, { curva: 'salida' }),
    c(1140, [0.38, 1.64, 1.8], [0.14, 1.2, -0.8], 43),
    c(1153, [-0.05, 1.5, 1.35], [-0.26, 1.36, -1.35], 41, { curva: 'salida' }),
    c(1176, [-0.16, 1.5, 0.75], [-0.33, 1.38, -1.35], 39),
  ], { hora: 'noche', dof: { cInf: 14, nitido: [[0.42, 1.15, -0.5]] }, zooms: [{ f: 1164, k: 0.4, foco: 'cara:detective' }], beat: 'escándalo' }),
  // ------------------------------------------------------------------ S18 · el mensaje
  toma('S18', 1177, 1230, 'movil', 0, 'Please hit hard, then go with the flow.', [], [
    c(1177, [0.35, 1.85, 3.5], [0, 2.0, 0], 44),
    c(1188, [0.1, 2.0, 2.7], [0, 2.08, 0], 44, { curva: 'salida' }),
    c(1229, [-0.1, 2.05, 2.35], [0, 2.1, 0], 44),
  ], { hora: 'noche', dof: { cInf: 14, foco: [0, 2.15, 0.05] }, beat: 'prueba' }),
  // ------------------------------------------------------------------ S19 · ¿y la respuesta?
  toma('S19', 1230, 1262, 'vestuario', 3, 'And the reply?', [
    act('azul', 0, -0.3, 'quieto', 'think', 0, {
      sumo: { objeto: 'movil', objetoEn: 'dos', llaves: [{ f: 1230, inclina: 0.25, l: { x: 262, y: 610, capa: 'cara' }, r: { x: 338, y: 610, capa: 'cara' } }, { f: 1236, l: { x: 262, y: 602 } }, { f: 1241, l: { x: 262, y: 612 }, r: { x: 338, y: 602 } }, { f: 1246, l: { x: 262, y: 602 }, r: { x: 338, y: 612 } }, { f: 1251, l: { x: 262, y: 612 }, r: { x: 338, y: 602 } }, { f: 1257, l: { x: 262, y: 604 }, r: { x: 338, y: 612 } }] },
      cambios: [{ f: 1238, expr: 'evil' }, { f: 1250, expr: 'grin' }],
    }),
  ], [
    c(1230, [0.4, 1.35, 2.6], [0, 1.38, -0.3], 40),
    c(1261, [-0.05, 1.4, 2.0], [0, 1.4, -0.3], 38),
  ], { hora: 'noche', beat: 'prueba' }),
  // ------------------------------------------------------------------ S20 · la respuesta y el teatro
  toma('S20a', 1262, 1302, 'movil', 1, "Will do! I'll put up a little", [], [
    c(1262, [-0.35, 1.95, 3.1], [0, 2.05, 0], 44),
    c(1272, [-0.1, 2.0, 2.5], [0, 2.06, 0], 44, { curva: 'salida' }),
    c(1301, [0.1, 2.0, 2.3], [0, 2.04, 0], 44),
  ], { hora: 'noche', dof: { cInf: 14, foco: [0, 2.15, 0.05] }, beat: 'remate' }),
  toma('S20b', 1302, 1326, 'estadio', 0, 'resistance, to make it', [
    act('rojo', 0, 0, 'quieto', 'shout', 0, {
      sumo: { modo: 'agarre', con: 'azul', suda: 1302, sudaCon: 1302, exprCon: 'agony', miraCon: 0, llaves: [{ f: 1302, empuje: -0.9, fuerza: 1 }, { f: 1310, empuje: 0.9 }, { f: 1318, empuje: -0.8 }, { f: 1325, empuje: 0.6 }], cambiosCon: [{ f: 1314, expr: 'shout' }] },
      cambios: [{ f: 1312, expr: 'agony' }],
    }),
  ], [
    c(1302, [-1.6, 0.8, 4.4], [0, 1.45, 0], 43),
    c(1325, [0.9, 0.95, 4.1], [0, 1.45, 0], 43),
  ], { golpes: [1310, 1318], beat: 'remate' }),
  toma('S20c', 1326, 1341, 'estadio', 0, 'look good!', [
    act('alto', -0.5, -6.75, 'comer', 'bored', 1, { alzado: -0.56, lleva: 'palomitas' }),
    act('bajo', 0.56, -6.7, 'cruzar', 'bored', 0, { alzado: -0.56 }),
  ], [
    c(1326, [0.3, 1.0, -2.1], [0.02, 0.78, -6.4], 42),
    c(1340, [0.05, 1.04, -2.45], [0.02, 0.8, -6.4], 42),
  ], { beat: 'remate' }),
  toma('S20d', 1341, 1350, 'estadio', 0, '', [
    act('rojo', -1.6, 0, 'quieto', 'shout', 1, { ruta: [{ f: 1341, x: -1.9, z: 0, alzado: 0 }, { f: 1349, x: -0.72, z: 0, alzado: 0, recto: true }], sumo: { llaves: [{ f: 1341, agacha: 0.5, inclina: 0.3, paso: 6, l: { x: 200, y: 520, capa: 'cara', mano: 'palma', k: 1.3 }, r: { x: 480, y: 500, capa: 'cara', mano: 'palma', k: 1.3 } }] } }),
    act('azul', 1.6, 0, 'quieto', 'shout', -1, { ruta: [{ f: 1341, x: 1.95, z: 0, alzado: 0 }, { f: 1349, x: 0.76, z: 0, alzado: 0, recto: true }], sumo: { llaves: [{ f: 1341, agacha: 0.5, inclina: 0.3, paso: 6, l: { x: 120, y: 500, capa: 'cara', mano: 'palma', k: 1.3 }, r: { x: 400, y: 520, capa: 'cara', mano: 'palma', k: 1.3 } }] } }),
  ], [
    c(1341, [1.65, 0.42, 7.0], [0, 1.6, 0], 44),
    c(1349, [1.32, 0.48, 6.6], [0, 1.62, 0], 44),
  ], { beat: 'remate' }),
];
