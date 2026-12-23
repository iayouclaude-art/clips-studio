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
    c(0, [1.5, 0.42, 8.2], [0, 1.75, 0], 44),
    c(16, [1.0, 0.6, 7.2], [0, 1.6, 0], 42),
    c(52, [0.2, 1.0, 5.6], [0, 1.4, 0], 41),
    c(74, [0.55, 1.25, 5.0], [0.12, 1.42, 0], 41),
  ], { golpes: [3], efectos: [{ tipo: 'impacto', f: 2, pos: [0, 1.0, 0.25] }, { tipo: 'polvo', f: 3, pos: [0, 0.05, 0.3] }], zooms: [{ f: 54, k: 0.42, foco: CARA_AZUL }], beat: 'gancho' }),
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
    act('juez1', -0.3, -4.0, 'pensar', 'confused', 1, { alzado: -0.56, lleva: 'lupa', escala: 1.12 }),
    act('juez2', 0.52, -4.35, 'encogerse', 'confused', -1, { alzado: -0.56, escala: 1.12 }),
  ], [
    c(104, [0.5, 0.62, -0.7], [0.05, 0.88, -4.1], 38),
    c(134, [-0.15, 0.72, -1.7], [-0.1, 0.98, -4.1], 38),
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
  toma('S04', 181, 1350, 'estadio', 0, 'But these two math nerds can!', [
    act('alto', -0.42, -7.15, 'teclear', 'determined', 0, { alzado: -0.26 }),
    act('bajo', 0.5, -7.1, 'teclear', 'think', 0, { alzado: -0.26, cambios: [{ f: 218, expr: 'laugh', accion: 'celebrar' }] }),
  ], [
    c(181, [0.7, 0.9, -2.4], [0.05, 0.95, -7.1], 38),
    c(236, [-0.2, 1.05, -3.4], [0.05, 1.0, -7.1], 38),
  ], { beat: 'gancho' }),
];
