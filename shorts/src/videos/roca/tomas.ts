// Lista de tomas del vídeo de la roca de Treen (24-12-2026). Los cuadros salen de la voz (tiempos.ts), así que al cambiar la voz las
// tomas y los mecanismos se vuelven a colocar solos. Se convierte en proyecto.json con herramientas/plan_manual.ts.
import type { ActorToma, ClaveCam, Toma, V3 } from '../../motor/tipos';
import { PERSONAJES as P } from './personajes';
import { E, G, TOTAL as T, di, fin } from './tiempos';

export const PERSONAJES = P;
export const TITULO = 'The 80-Ton Rock Your Grandma Can Move';
export const TOTAL = T;

const S: Partial<ClaveCam> = { curva: 'salida' };
const c = (f: number, pos: V3, look: V3, fov: number, o: Partial<ClaveCam> = {}): ClaveCam => ({ f: Math.round(f), pos, look, fov, ...o });
const toma = (id: string, a: number, b: number, lugar: Toma['lugar'], variante: number, texto: string, actores: ActorToma[], camara: ClaveCam[], o: Partial<Toma> = {}): Toma => ({
  id, a, b, lugar, hora: 'dia', clima: 'despejado', variante, actores, camara, dof: { cInf: 6 }, entrada: 'corte', texto, ...o,
});
const act = (personaje: string, x: number, z: number, accion: ActorToma['accion'], expr: ActorToma['expr'], mira: -1 | 0 | 1 = 0, o: Partial<ActorToma> = {}): ActorToma => ({ personaje, x, z, accion, expr, mira, ...o });
/** encima de la peña */
const Y = 2.6;
const EN = { alzado: Y } as const;
const s01b = di('and') - 1;

export const TOMAS: Toma[] = [
  toma('S01a', E.s01, s01b, 'treen', 0, 'This rock weighs eighty tons…', [
    act('forzudo', -1.1, 2.75, 'alzar', 'agony', 0, { ...EN, paso: 0.5 }),
  ], [
    c(0, [-2.6, 1.5, 12.6], [0.1, 4.6, 0], 50),
    c(s01b - 1, [-1.2, 2.6, 9.6], [0.1, 4.7, 0], 50),
  ], { beat: 'gancho' }),
  toma('S01b', s01b, E.s02, 'treen', 0, 'and your grandma can move it with one hand!', [
    act('abuela', -4.05, 1.7, 'senalar', 'smile', 1, { ...EN }),
    act('forzudo', -5.2, 0.6, 'asustarse', 'shock', 1, { ...EN }),
  ], [
    c(s01b, [-4.4, 4.0, 7.2], [-2.9, 4.3, 0.6], 46),
    c(E.s02 - 1, [-3.6, 4.1, 6.6], [-2.6, 4.4, 0.6], 46),
  ], { beat: 'gancho' }),
  toma('S02', E.s02, E.s03, 'treen', 0, 'But nothing on Earth can knock it over!', [
    act('toro', 9, 1.6, 'correr', 'angry', -1, { ...EN, ruta: [{ f: E.s02, x: 11, z: 2.0, alzado: Y }, { f: G.toro, x: 4.6, z: 1.6, alzado: Y }, { f: G.toro + 14, x: 6.4, z: 2.2, alzado: Y }], cambios: [{ f: G.toro - 5, accion: 'asustarse' }, { f: G.toro, accion: 'caer' }] }),
  ], [
    c(E.s02, [3.6, 3.7, 11.5], [2.4, 4.5, 0], 50),
    c(E.s03 - 1, [3.0, 3.8, 10.4], [2.2, 4.4, 0], 50),
  ], { golpes: [G.toro], beat: 'gancho' }),
  toma('PRU1', E.s03, E.s08, 'treen', 0, 'x', [], [c(E.s03, [-10, 15, 30], [3, 1, -4], 52), c(E.s08 - 1, [14, 9, 26], [3, 2, -4], 52)]),
  toma('PRU2', E.s08, E.s14, 'treen', 0, 'x', [act('oficial', -1, 1.5, 'quieto', 'shock', 1, EN)], [c(E.s08, [4.2, 5.4, 17], [3.6, 3.2, 0], 52), c(E.s14 - 1, [5.4, 6.0, 15.6], [4.6, 2.6, 0], 52)]),
  toma('PRU3', E.s14, E.s18, 'treen', 1, 'x', [act('oficial', 3.4, 4.6, 'quieto', 'nervous', 1)], [c(E.s14, [3.6, 5.0, 19], [4, 3.6, 0], 52), c(E.s18 - 1, [0, 14, 34], [3.4, 2.4, -6], 52)]),
  toma('PRU4', E.s18, T, 'treen', 2, 'x', [act('abuelahoy', -4.05, 1.7, 'senalar', 'grin', 1, EN)], [c(E.s18, [-2, 3.4, 12], [0, 4.4, 0], 50), c(T - 1, [2, 3.4, 11], [0, 4.4, 0], 50)]),
];
void S; void fin;
