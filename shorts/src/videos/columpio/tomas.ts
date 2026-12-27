import type { ActorToma, ClaveCam, Toma, V3 } from '../../motor/tipos';
import { PERSONAJES as P } from './personajes';
import { E, SALA, TOTAL as T } from './tiempos';

export const PERSONAJES = P;
export const TITULO = 'The Swing That Never Moves';
export const TOTAL = T;
const c = (f: number, pos: V3, look: V3, fov: number, o: Partial<ClaveCam> = {}): ClaveCam => ({ f: Math.round(f), pos, look, fov, ...o });
const toma = (id: string, a: number, b: number, lugar: Toma['lugar'], variante: number, texto: string, actores: ActorToma[], camara: ClaveCam[], o: Partial<Toma> = {}): Toma => ({
  id, a, b, lugar, hora: variante === 1 && lugar === 'paseomar' ? 'atardecer' : lugar === 'oktober' ? 'noche' : 'dia', clima: 'despejado', variante, actores, camara, dof: { cInf: 6 }, entrada: 'corte', texto, ...o,
});
const EJE: [number, number] = [0, 2.5];
const monta = (personaje: string, x: number, expr: ActorToma['expr'], mira: -1 | 0 | 1, o: Partial<ActorToma> = {}): ActorToma => ({ personaje, x, z: 0, accion: 'sentado', expr, mira, alzado: 0.55, asiento: 0.515, subido: true, ...o });
export const TOMAS: Toma[] = [
  toma('P1', 0, 64, 'columpio', 0, '', [monta('hero', -0.9, 'wow', 1), monta('dama', 0.9, 'scared', -1)], [c(0, [0, 2.5, 3.2], [0, 2.4, 0], 75), c(64, [0, 2.5, 3.1], [0, 2.4, 0], 74)], { gira: { eje: EJE, sala: SALA.s01, cam: SALA.s01 } }),
  toma('P2', 64, 300, 'columpio', 0, '', [monta('hero', -0.9, 'wow', 1), monta('oso', 0.9, 'scared', -1)], [c(64, [0, 2.4, 3.2], [0, 2.3, 0], 75), c(300, [0, 2.4, 3.1], [0, 2.3, 0], 74)], { gira: { eje: EJE, sala: [{ f: 64, a: 0, v: 0.4 }, { f: 300, a: 200, v: 1 }] } }),
  toma('P3', 300, 500, 'columpio', 0, '', [monta('hero', -0.9, 'wow', 1), monta('oso', 0.9, 'scared', -1), { personaje: 'obrero1', x: 3.3, z: 2.0, accion: 'empujar', expr: 'pained', mira: -1, alzado: -2.3 }, { personaje: 'obrero2', x: -3.4, z: 2.0, accion: 'quieto', expr: 'whistle', mira: 1, alzado: -2.3, lleva: 'bocadillo' }], [c(300, [0.6, 1.2, 15], [0, 1.6, 0], 60), c(500, [-3, 0.6, 14], [0, 1.6, 0], 60)], { gira: { eje: EJE, sala: [{ f: 300, a: 20, v: 1 }, { f: 500, a: 220, v: 1 }] } }),
  toma('P4', 500, 700, 'paseomar', 0, '', [{ personaje: 'pregonero', x: -0.7, z: -4.6, accion: 'presentar', expr: 'grin', mira: 1 }], [c(500, [1.2, 1.5, 6], [0, 3.6, -8], 62), c(700, [2.5, 6.5, 16], [0, 3.6, -8], 60)]),
  toma('P5', 700, 860, 'paseomar', 1, '', [{ personaje: 'oso', x: -0.7, z: -4.6, accion: 'quieto', expr: 'dazed', mira: 1 }], [c(700, [0.2, 1.5, 2], [0, 2.6, -8], 58), c(860, [-3.0, 3.0, 9], [2, 3.6, -8], 60)]),
  toma('P6', 860, 1000, 'trenesc', 0, '', [{ personaje: 'viajero', x: -0.78, z: 1.0, accion: 'sentado', expr: 'nervous', mira: 1, asiento: 0.54 }], [c(860, [0, 1.5, 3.4], [0, 1.4, 0], 56), c(1000, [0, 1.5, 3.2], [0, 1.4, 0], 54)]),
  toma('P7', 1000, T, 'oktober', 0, '', [{ personaje: 'bavaro', x: -1.6, z: -4.6, accion: 'quieto', expr: 'dazed', mira: 1, lleva: 'jarra' }], [c(1000, [-0.6, 1.4, 2], [0, 3.2, -9], 60), c(T, [1.5, 7, 15], [0, 4.6, -9], 62)]),
];
