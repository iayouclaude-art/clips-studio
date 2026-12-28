// Lista de tomas del vídeo de las palomas del tren bala (vídeo 20). Los cuadros salen de la voz (tiempos.ts), así que al cambiar la voz las
// tomas, la bandada, el tren y las luces se vuelven a colocar solos. Se convierte en proyecto.json con herramientas/plan_manual.ts.
import type { ActorToma, ClaveCam, Efecto, Toma, V3 } from '../../motor/tipos';
import type { AdornosPaloma } from '../../motor/paloma';
import { PERSONAJES as P } from './personajes';
import { E, G, TOTAL as T, di, entre, fin } from './tiempos';

export const PERSONAJES = P;
export const TITULO = 'The Pigeon That Won a Race by Bullet Train';
export const TOTAL = T;

const S: Partial<ClaveCam> = { curva: 'salida' };
const L: Partial<ClaveCam> = { glide: true };
const c = (f: number, pos: V3, look: V3, fov: number, o: Partial<ClaveCam> = {}): ClaveCam => ({ f: Math.round(f), pos, look, fov, ...o });
const HORA: Partial<Record<Toma['lugar'], Toma['hora']>> = { azotea20: 'atardecer' };
const toma = (id: string, a: number, b: number, lugar: Toma['lugar'], variante: number, texto: string, actores: ActorToma[], camara: ClaveCam[], o: Partial<Toma> = {}): Toma => ({
  id, a, b, lugar, hora: lugar === 'anden20' && variante === 1 ? 'noche' : (HORA[lugar] ?? 'dia'), clima: lugar === 'cielo20' && variante === 1 ? 'lluvia' : 'despejado', variante, actores, camara, dof: { cInf: 6 }, entrada: 'corte', texto, ...o,
});
const act = (personaje: string, x: number, z: number, accion: ActorToma['accion'], expr: ActorToma['expr'], mira: -1 | 0 | 1 = 0, o: Partial<ActorToma> = {}): ActorToma => ({ personaje, x, z, accion, expr, mira, ...o });
const ad = (paloma: AdornosPaloma): Partial<ActorToma> => ({ ropa: { paloma } });
const nube = (f: number, pos: V3, vel: V3, tam: number, sem: number): Efecto => ({ tipo: 'nube', f: Math.round(f), pos, vel, tam, sem });
/** camino por llaves [cuadro, x, z, alzado] (recto entre dos) */
const vuelo = (...K: [number, number, number, number][]): NonNullable<ActorToma['ruta']> => K.map(([f, x, z, alzado]) => ({ f: Math.round(f), x, z, alzado, recto: true }));
const OCHO = ['p1', 'p2', 'p3', 'p4'] as const;
/** las cuatro tramposas en el cielo: dónde se paran delante del cartel [quién, x, z, altura, cara] */
const TRAMPOSAS = [['p1', 0.18, 1.0, 0.02, 'determined'], ['p2', 1.18, 0.8, 0.22, 'grin'], ['p3', 0.34, 1.15, -0.78, 'smile'], ['p4', 1.26, 1.05, -0.62, 'determined']] as const;
const PILOTO: AdornosPaloma = { gafas: 'vuelo', bufanda: '#ff3d3d', viento: 1 };

/** el vapor de los fideos, que el ventilador convierte en nubes delante del cartón */
const vapor = (a: number, b: number): Efecto[] => Array.from({ length: Math.ceil((b - a) / 5) }, (_, i) => nube(a - 10 + i * 5, [1.30, 0.80 + 0.05 * (i % 3), -0.40 + 0.03 * (i % 2)], [-1.25, 0.10, 0.05], 0.16, i + 3));

export const TOMAS: Toma[] = [
  // ------------------------------------------------------------------ S01, S02 · el gancho: la paloma más rápida del mundo
  toma('S01', E.s01, E.s02, 'tren20', 0, 'This pigeon is doing a hundred and eighty miles an hour!', [
    act('p1', 0.95, -0.62, 'sentado', 'determined', 1, { alzado: 0.74, ...ad(PILOTO), cambios: [{ f: di('pigeon') + 4, expr: 'scared' }, { f: di('hundred') + 2, expr: 'determined' }, { f: di('miles') + 2, expr: 'wow' }] }),
  ], [
    c(E.s01, [0.66, 1.16, 0.10], [0.98, 1.23, -0.62], 46),
    c(di('hundred') - 2, [0.84, 1.17, 0.26], [0.98, 1.23, -0.62], 44, L),
    c(E.s02 - 1, [1.02, 1.18, 0.36], [0.98, 1.24, -0.62], 42),
  ], { lineas: [{ f: 0, d: 26 }, { f: di('hundred') - 1, d: 40 }], efectos: vapor(E.s01, E.s02), beat: 'gancho' }),
  toma('S02', E.s02, E.s03, 'tren20', 0, "And no… it isn't even flapping!", [
    act('p1', 0.95, -0.62, 'sentado', 'determined', 1, { alzado: 0.74, ...ad(PILOTO), cambios: [{ f: di('flapping') - 2, expr: 'nervous', mira: 0 }] }),
    act('dueno', 1.98, -0.50, 'sentado', 'whistle', -1, { asiento: 0.47, alzado: 0.0, lleva: 'cafe', cambios: [{ f: di('even') - 2, expr: 'grin' }, { f: di('flapping') + 4, expr: 'smile_closed' }] }),
  ], [
    c(E.s02, [1.04, 1.18, 0.42], [1.00, 1.22, -0.62], 42),
    c(E.s02 + 15, [1.46, 1.30, 2.30], [1.45, 1.12, -0.60], 47, S),
    c(E.s03 - 1, [1.46, 1.32, 2.48], [1.46, 1.13, -0.60], 47),
  ], { efectos: vapor(E.s02, E.s03), entrada: 'continua', beat: 'gancho' }),
  // ------------------------------------------------------------------ S03–S06 · la carrera y sus reglas
  toma('S03', E.s03, E.s04, 'azotea20', 0, 'Say you want to win a pigeon race to Shanghai.', [
    act('dueno', 0.15, 0.55, 'jarras', 'determined', 1, { cambios: [{ f: di('win'), accion: 'celebrar', expr: 'grin' }, { f: di('race') + 6, accion: 'jarras', expr: 'smile' }] }),
    act('p1', -0.62, 0.75, 'quieto', 'smile', 1, { cambios: [{ f: di('win') + 3, accion: 'celebrar', expr: 'laugh' }, { f: di('race') + 6, accion: 'quieto', expr: 'smile' }] }),
    act('rival2', 2.55, -0.55, 'hablar', 'determined', -1, { cambios: [{ f: di('win') + 6, expr: 'angry' }] }),
    act('rival1', -3.4, 0.0, 'saludar', 'smile', 1),
  ], [
    c(E.s03, [0.55, 2.55, 4.3], [0.95, 3.25, -4.5], 54),
    c(di('win') - 2, [0.18, 1.15, 3.25], [0.18, 1.62, -0.6], 54, L),
    c(E.s04 - 1, [0.05, 1.10, 2.85], [0.10, 1.55, -0.6], 54),
  ], { beat: 'lugar' }),
  toma('S04', E.s04, E.s05, 'azotea20', 1, 'The prize? About a hundred and fifty thousand dollars!', [
    act('dueno', -1.20, 0.55, 'pensar', 'think', 1, { cambios: [{ f: G.premio + 1, accion: 'asustarse', expr: 'shock' }, { f: G.premio + 12, accion: 'celebrar', expr: 'love' }] }),
    act('p1', 1.25, 0.75, 'quieto', 'neutral', -1, { cambios: [{ f: G.premio + 2, accion: 'asustarse', expr: 'shock' }, { f: G.premio + 14, accion: 'celebrar', expr: 'love' }] }),
  ], [
    c(E.s04, [-0.75, 1.55, 3.1], [-0.70, 1.45, -0.3], 48),
    c(G.premio, [-0.30, 1.35, 3.5], [-0.22, 1.35, -0.5], 52),
    c(G.premio + 14, [0.0, 0.95, 4.3], [0.0, 1.50, -0.6], 54, S),
    c(E.s05 - 1, [0.18, 0.98, 4.0], [0.0, 1.55, -0.6], 53),
  ], { golpes: [G.premio + 3], cifra: { texto: '$150,000', f: G.premio + 2 }, beat: 'escalada' }),
  toma('S05', E.s05, E.s05b, 'campo20', 0, 'The rules are simple:', [
    act('arbitro', -3.05, 0.55, 'senalar', 'whistle', 1, { cambios: [{ f: G.silba, expr: 'whistle' }, { f: di('simple') + 6, expr: 'stern' }] }),
  ], [
    c(E.s05, [-3.55, 1.55, 3.2], [-3.75, 1.62, -0.6], 50),
    c(E.s05b - 1, [-3.35, 1.52, 3.0], [-3.65, 1.62, -0.6], 50),
  ], { golpes: [G.silba + 1], beat: 'escalada' }),
  toma('S05b', E.s05b, E.s06, 'campo20', 0, 'they let the birds go over four hundred miles away…', [
    act('arbitro', -3.05, 0.55, 'senalar', 'shout', 1, { cambios: [{ f: di('go') + 4, expr: 'stern' }] }),
    act('p1', 1.65, 0.10, 'quieto', 'smile', -1, { cambios: [{ f: di('four') - 2, accion: 'asustarse', expr: 'shock' }, { f: di('miles', 1) + 6, accion: 'quieto', expr: 'nervous' }] }),
  ], [
    c(E.s05b, [-3.3, 1.5, 3.0], [-3.5, 1.62, -0.6], 50),
    c(di('go') + 8, [-1.3, 1.9, 6.4], [-1.0, 1.72, -2.4], 54, L),
    c(E.s06 - 1, [0.25, 1.7, 5.6], [0.2, 1.75, -2.4], 53),
  ], { entrada: 'continua', beat: 'escalada' }),
  toma('S06', E.s06, E.s07, 'azotea20', 0, 'and the fastest one home wins.', [
    act('p2', 0.6, -0.55, 'correr', 'determined', -1, { ruta: vuelo([E.s06, 1.9, -0.45, 2.7], [G.campana - 6, -0.95, -0.62, 1.42], [G.campana, -1.47, -0.70, 0.93], [E.s07, -1.47, -0.70, 0.93]), cambios: [{ f: G.campana, accion: 'celebrar', expr: 'laugh' }] }),
    act('rival2', -0.35, -0.35, 'mirar', 'nervous', 1, { cambios: [{ f: G.campana + 1, accion: 'celebrar', expr: 'laugh', mira: -1 }] }),
  ], [
    c(E.s06, [-0.45, 1.75, 3.0], [-0.55, 1.85, -1.0], 50),
    c(G.campana, [-1.05, 1.45, 2.3], [-1.15, 1.42, -1.0], 48, L),
    c(E.s07 - 1, [-1.10, 1.42, 2.1], [-1.15, 1.40, -1.0], 48),
  ], { golpes: [G.campana + 1], beat: 'escalada' }),
  // ------------------------------------------------------------------ S07, S08 · la trampa: dos casas
  toma('S07', E.s07, E.s08, 'azotea20', 3, 'But what if your pigeons… had two homes?', [
    act('dueno', 0.55, 0.75, 'pensar', 'think', -1, { globo: 'idea', globoF: G.idea, cambios: [{ f: di('pigeons', 0) + 2, mira: 1 }, { f: G.idea, accion: 'dos', expr: 'evil', mira: 0 }] }),
    act('p1', 0.55, 0.70, 'quieto', 'think', 1, { alzado: 1.80, escala: 0.80, cambios: [{ f: G.idea + 2, accion: 'celebrar', expr: 'evil' }] }),
  ], [
    c(E.s07, [0.30, 1.75, 3.2], [0.50, 1.62, 0.5], 46),
    c(E.s08 - 1, [0.55, 1.62, 2.45], [0.55, 1.68, 0.5], 46),
  ], { golpes: [G.idea + 1], beat: 'giro' }),
  toma('S08', E.s08, E.s08b, 'azotea20', 3, 'One in Shanghai…', [
    act('dueno', -0.30, -0.10, 'presentar', 'grin', -1),
    act('p1', -1.47, -0.70, 'quieto', 'smile', 1, { alzado: 0.93 }),
    act('p3', -2.03, -0.70, 'quieto', 'grin', 1, { alzado: 0.93 }),
  ], [
    c(E.s08, [-0.95, 1.50, 3.3], [-1.05, 1.55, -1.2], 52),
    c(E.s08b - 1, [-0.98, 1.48, 3.0], [-1.05, 1.52, -1.2], 52),
  ], { beat: 'giro' }),
  toma('S08b', E.s08b, E.s09, 'campo20', 0, 'and a secret one, right next to the starting line!', [
    act('arbitro', 1.95, 0.35, 'mirar', 'bored', -1),
    act('dueno', 4.75, -0.95, 'puntillas', 'evil', 1, { desde: G.barrido, cambios: [{ f: di('starting') - 2, accion: 'dedo', expr: 'grin', mira: 0 }] }),
    act('p1', 6.32, -0.86, 'quieto', 'smile', -1, { alzado: 1.10, escala: 0.8, desde: G.barrido, cambios: [{ f: di('line') - 2, expr: 'evil' }] }),
  ], [
    c(E.s08b, [1.75, 1.55, 3.9], [1.55, 1.60, -1.5], 50),
    c(G.barrido, [1.95, 1.55, 3.9], [1.90, 1.58, -1.5], 50),
    c(G.barrido + 11, [5.45, 1.35, 3.5], [5.75, 1.28, -1.5], 52, S),
    c(E.s09 - 1, [5.60, 1.32, 3.0], [5.80, 1.26, -1.5], 52),
  ], { beat: 'giro' }),
  // ------------------------------------------------------------------ S09 · la estampida y la cena
  toma('S09', E.s09, E.s09b, 'campo20', 0, 'The cages open!', [
    act('arbitro', 1.9, 0.75, 'senalar', 'shout', -1, { cambios: [{ f: G.abre + 8, accion: 'asustarse', expr: 'shock' }] }),
  ], [
    c(E.s09, [0.1, 1.25, 4.6], [0.2, 1.75, -2.0], 56),
    c(E.s09b - 1, [0.1, 1.05, 5.4], [0.2, 1.95, -2.0], 58, S),
  ], { golpes: [G.abre + 2, G.abre + 6], lineas: [{ f: G.abre + 2, d: 16 }], efectos: [nube(G.abre, [-1.6, 0.9, -1.2], [-0.8, 0.3, 1.6], 0.5, 1), nube(G.abre, [1.2, 0.9, -1.2], [0.9, 0.3, 1.6], 0.5, 2)], beat: 'climax' }),
  toma('S09b', E.s09b, E.s09c, 'cielo20', 0, 'Every pigeon heads for Shanghai…', [
    ...TRAMPOSAS.map(([p, x, z, y, e], i) => act(p, x - 2.5, z, 'correr', e, 1, { escala: 1.9, ruta: vuelo([E.s09b, x - 2.5, z, y - 0.35], [E.s09c, x - 0.25, z, y - 0.10]), semilla: 3 + i * 5 })),
  ], [
    c(E.s09b, [-1.5, -0.55, 6.3], [0.25, 0.95, -1.9], 54),
    c(E.s09c - 1, [0.45, -0.15, 5.5], [0.85, 0.95, -1.9], 52),
  ], { dof: { cInf: 0 }, beat: 'climax' }),
  // cuatro frenan delante de la flecha, se dan la vuelta y se van hacia el otro lado
  toma('S09c', E.s09c, E.s09d, 'cielo20', 0, 'except yours.', [
    ...TRAMPOSAS.map(([p, x, z, y, e], i) => act(p, x, z, 'correr', e, 1, { escala: 1.9, semilla: 3 + i * 5, ruta: vuelo([E.s09c, x - 0.22, z, y - 0.08], [G.vuelta, x, z, y], [G.vuelta + 7 + 2 * i, x + 0.04, z, y + 0.03], [G.vuelta + 18 + 2 * i, x - 1.9, z + 0.15, y - 0.35]), cambios: [{ f: G.vuelta, expr: 'wow' }, { f: G.vuelta + 5 + 2 * i, mira: -1, expr: 'evil' }, { f: G.vuelta + 11 + 2 * i, expr: 'laugh' }] })),
  ], [
    c(E.s09c, [0.62, 0.02, 5.1], [0.74, 0.86, -1.9], 52),
    c(E.s09d - 1, [0.36, -0.02, 4.7], [0.46, 0.78, -1.9], 52),
  ], { dof: { cInf: 4 }, golpes: [G.vuelta + 1], efectos: TRAMPOSAS.map(([, x, z, y], i) => ({ tipo: 'pluma' as const, f: G.vuelta + i, pos: [x - 0.25, y + 0.15, z + 0.05] as V3, vel: [0.7, 0.35, 0.2] as V3, tam: 0.16, sem: 11 + i })), beat: 'climax' }),
  toma('S09d', E.s09d, E.s10, 'campo20', 1, 'They pop next door for dinner!', [
    ...OCHO.map((p, i) => act(p, 5.04 + 0.68 * i, 0.34, 'comer', (['laugh', 'smile_closed', 'lick', 'grin'] as const)[i], i % 2 ? -1 : 1, { alzado: 0.0, ...ad({ servilleta: true }) , cambios: [{ f: G.cena + 2 + 2 * i, accion: 'celebrar', expr: 'laugh' }] })),
    act('dueno', 6.95, -0.75, 'presentar', 'grin', -1, { hastaX: 6.25, lleva: 'bandejab', cambios: [{ f: G.cena, accion: 'ofrecer', expr: 'smile_closed' }] }),
  ], [
    c(E.s09d, [5.7, 1.75, 4.4], [5.95, 1.10, -0.6], 48),
    c(E.s10 - 1, [5.95, 1.45, 3.5], [6.02, 0.98, -0.6], 48),
  ], { beat: 'climax' }),
  // ------------------------------------------------------------------ S10, S11 · los cartones y el tren
  toma('S10', E.s10, E.s10b, 'campo20', 1, 'You stuff them into milk cartons…', [
    ...OCHO.map((p, i) => act(p, 5.10 + 0.60 * i, 0.30, 'sentado', (['smile', 'nervous', 'laugh', 'scared'] as const)[i], 1, { alzado: 0.46, escala: i === 3 ? 1.35 : 1, ...(i === 3 ? { cambios: G.embute.map((f) => ({ f, expr: 'pained' as const })) } : {}) })),
    act('dueno', 6.90, -0.35, 'empujar', 'determined', 0, { manos: [{ f: E.s10, l: [6.72, 1.42, 0.28], r: [7.10, 1.42, 0.28] }, ...G.embute.flatMap((f) => [{ f: f - 4, l: [6.72, 1.46, 0.28] as V3, r: [7.10, 1.46, 0.28] as V3 }, { f, l: [6.74, 1.14, 0.28] as V3, r: [7.08, 1.14, 0.28] as V3 }])], cambios: [{ f: G.embute[0], expr: 'pained' }, { f: G.embute[2], expr: 'grin' }] }),
  ], [
    c(E.s10, [5.75, 1.35, 3.3], [5.95, 0.98, 0], 46),
    c(E.s10b - 1, [6.45, 1.30, 2.7], [6.55, 1.02, 0], 46),
  ], { golpes: G.embute.map((f) => f + 1), beat: 'climax' }),
  toma('S10b', E.s10b, E.s11, 'anden20', 0, 'and jump on the bullet train!', [
    act('dueno', -2.7, 1.35, 'correr', 'scared', 1, { ruta: vuelo([E.s10b, -2.7, 1.35, 0], [G.salta, -0.35, 0.75, 0], [G.salta + 9, 1.05, -0.45, 0.35], [E.s11, 1.35, -0.75, 0.10]), hasta: G.salta + 11, cambios: [{ f: G.salta, accion: 'saltar', expr: 'shout' }] }),
    act('p1', -3.35, 1.60, 'correr', 'nervous', 1, { ruta: vuelo([E.s10b, -3.4, 1.6, 0.7], [G.salta + 2, -0.9, 1.0, 1.1], [G.salta + 10, 1.0, -0.5, 1.0]), hasta: G.salta + 11, ...ad({ bufanda: '#ff3d3d', viento: 0.8 }) }),
  ], [
    c(E.s10b, [0.3, 1.25, 6.2], [0.4, 1.55, -1], 56),
    c(G.salta + 6, [1.7, 1.15, 5.4], [1.9, 1.45, -1], 55, L),
    c(E.s11 - 1, [2.4, 1.2, 5.6], [2.7, 1.5, -1], 56),
  ], { golpes: [G.cierra + 1], lineas: [{ f: G.salta, d: 14 }], beat: 'climax' }),
  toma('S11', E.s11, E.s11b, 'cielo20', 1, 'The other birds fight the wind.', [
    act('p5', 0.25, 1.6, 'correr', 'pained', 1, { alzado: -0.35, escala: 2.0, ruta: vuelo([E.s11, 0.45, 1.6, -0.40], [E.s11 + 14, 0.15, 1.6, -0.12], [E.s11 + 26, 0.28, 1.6, -0.42], [G.rayo, 0.0, 1.6, -0.22], [G.rayo + 4, -0.18, 1.6, 0.02], [E.s11b, -0.55, 1.6, -0.35]), cambios: [{ f: G.rayo, expr: 'shock' }, { f: G.rayo + 9, expr: 'agony' }] }),
  ], [
    c(E.s11, [-0.35, -0.35, 5.4], [0.15, 0.35, 0], 54),
    c(E.s11b - 1, [0.10, -0.25, 4.7], [0.0, 0.30, 0], 53),
  ], { golpes: [G.rayo + 1], lineas: [{ f: E.s11, d: 50 }], efectos: [0, 1, 2, 3].map((i) => ({ tipo: 'pluma' as const, f: G.rayo + 1 + i, pos: [-0.2, 0.05 + 0.08 * i, 1.55] as V3, vel: [-1.6 + 0.3 * i, 0.7 - 0.2 * i, 0.3] as V3, tam: 0.18, sem: 21 + i })), beat: 'climax' }),
  toma('S11b', E.s11b, E.s12, 'tren20', 1, 'Yours? Window seat.', [
    ...OCHO.map((p, i) => act(p, 0.60 + 0.235 * i, -0.60 + 0.02 * (i % 2), 'sentado', (['smile_closed', 'grin', 'smile', 'relief'] as const)[i], i < 2 ? 1 : -1, { alzado: 0.74, escala: 0.80, ropa: { paloma: { gafas: 'sol' } }, desde: E.s11b })),
    act('dueno', 1.98, -0.50, 'sentado_cruzar', 'smile_closed', -1, { asiento: 0.47, lleva: 'cafe', cambios: [{ f: di('seat') - 1, expr: 'grin' }] }),
  ], [
    c(E.s11b, [1.12, 1.36, 1.55], [1.10, 1.20, -0.7], 47),
    c(E.s12 - 1, [1.34, 1.32, 2.10], [1.34, 1.14, -0.7], 47),
  ], { beat: 'climax' }),
  // ------------------------------------------------------------------ S12 · los corchos
  toma('S12', E.s12, E.s12b, 'azotea20', 2, 'In Shanghai, you open the cartons.', [
    act('dueno', 0.55, -0.55, 'ofrecer', 'nervous', 0, { globo: 'sudor', globoF: di('open', 1), cambios: [{ f: di('open', 1), expr: 'evil' }] }),
    act('arbitro', 2.35, -0.25, 'mirar', 'bored', -1),
  ], [
    c(E.s12, [0.0, 2.0, 4.6], [0.55, 2.0, -1.5], 52),
    c(di('open', 1) - 2, [0.45, 1.55, 3.3], [0.70, 1.35, -0.4], 50, L),
    c(E.s12b - 1, [0.50, 1.50, 3.0], [0.70, 1.30, -0.4], 50),
  ], { beat: 'giro' }),
  toma('S12b', E.s12b, E.s13, 'azotea20', 2, 'First! Second! Third! And fourth!', [
    ...OCHO.map((p, i) => act(p, -0.32 + 0.58 * i, 0.10, 'correr', 'laugh', i % 2 ? -1 : 1, { alzado: 0.80, desde: G.corcho[i], ruta: vuelo([G.corcho[i], -0.32 + 0.58 * i, 0.12, 0.70], [G.corcho[i] + 6, -0.40 + 0.63 * i, 0.20, 2.0 + 0.12 * (i % 2)], [G.corcho[i] + 13, -0.40 + 0.63 * i, 0.22, 1.72 + 0.16 * (i % 2)], [E.s13, -0.40 + 0.63 * i, 0.22, 1.78 + 0.16 * (i % 2)]), ...ad({ medalla: ['#ffc81e', '#d4dcea', '#d8864a', '#7ac8ff'][i] }) })),
    act('dueno', 0.55, -0.55, 'alzar', 'grin', 0, { cambios: [{ f: G.corcho[1], expr: 'laugh' }, { f: G.corcho[3] + 4, expr: 'evil' }] }),
    act('arbitro', 2.05, -0.25, 'mirar', 'neutral', -1, { cambios: [{ f: G.corcho[0] + 2, expr: 'wow' }, { f: G.corcho[1] + 2, expr: 'shock' }, { f: G.corcho[2] + 2, accion: 'asustarse', expr: 'shock' }, { f: G.corcho[3] + 2, expr: 'dazed' }] }),
  ], [
    c(E.s12b, [0.25, 1.35, 3.3], [0.45, 1.55, -0.2], 52),
    c(E.s13 - 1, [0.75, 1.20, 3.7], [0.75, 1.62, -0.2], 53),
  ], { golpes: G.corcho.map((f) => f + 1), efectos: G.corcho.flatMap((f, i) => [nube(f, [-0.32 + 0.58 * i, 1.12, 0.25], [-0.35, 0.7, 0.5], 0.2, i * 3), nube(f, [-0.20 + 0.58 * i, 1.12, 0.25], [0.35, 0.8, 0.5], 0.2, i * 3 + 1)]), beat: 'climax' }),
  // ------------------------------------------------------------------ S13, S14 · las cuentas
  toma('S13', E.s13, E.s13b, 'azotea20', 3, 'There was just one problem:', [
    act('arbitro', 0.55, 0.75, 'pensar', 'confused', -1, { cambios: [{ f: di('problem') - 2, accion: 'cruzar', expr: 'stern', mira: 0 }] }),
  ], [
    c(E.s13, [0.35, 1.55, 3.0], [0.50, 1.55, 0.5], 46),
    c(E.s13b - 1, [0.55, 1.52, 2.5], [0.55, 1.56, 0.5], 46),
  ], { beat: 'ruptura' }),
  toma('S13b', E.s13b, E.s14, 'azotea20', 4, 'no pigeon flies that fast.', [
    act('arbitro', 1.05, 0.35, 'asustarse', 'shock', -1, { globo: 'sudor', globoF: G.humo, cambios: [{ f: G.humo, accion: 'senalar', expr: 'angry' }] }),
    act('p1', 1.75, 0.65, 'quieto', 'whistle', 1, { ...ad({ medalla: '#ffc81e' }), globo: 'sudor', globoF: di('pigeon', 2) }),
  ], [
    c(E.s13b, [0.55, 1.45, 3.9], [0.35, 1.30, 0], 50),
    c(E.s14 - 1, [0.35, 1.35, 3.3], [0.35, 1.28, 0], 50),
  ], { golpes: [G.humo + 1], efectos: [0, 5, 10, 15].flatMap((d, i) => [nube(G.humo + d, [-0.42 + 0.1 * i, 1.62, 0.25], [-0.3 + 0.2 * i, 0.9, 0.1], 0.24, 20 + i)]), beat: 'ruptura' }),
  toma('S14', E.s14, E.s14b, 'azotea20', 3, 'The other owners did the math…', [
    act('rival1', -0.62, 0.55, 'teclear', 'think', 1, { lleva: 'libreta', cambios: [{ f: G.cuentas[2] + 2, accion: 'cruzar', expr: 'angry', mira: 0, lleva: 'nada' }] }),
    act('rival2', 0.45, 0.35, 'telefono', 'confused', -1, { cambios: [{ f: G.cuentas[2] + 4, accion: 'jarras', expr: 'furious', mira: 0 }] }),
    act('rival3', 1.45, 0.60, 'pensar', 'think', -1, { cambios: [{ f: G.cuentas[2] + 6, accion: 'cruzar', expr: 'stern', mira: 0 }] }),
  ], [
    c(E.s14, [0.10, 1.60, 4.1], [0.42, 1.45, 0], 48),
    c(E.s14b - 1, [0.42, 1.50, 3.4], [0.42, 1.48, 0], 48),
  ], { golpes: [G.cuentas[2] + 3], beat: 'ruptura' }),
  toma('S14b', E.s14b, E.s15, 'azotea20', 1, 'and you never dared to pick up the money.', [
    act('dueno', 1.55, 0.85, 'alcanzar', 'love', -1, { hastaX: 1.30, cambios: [{ f: G.mano + 6, expr: 'nervous' }, { f: G.retira, accion: 'puntillas', expr: 'scared', mira: 1 }], globo: 'sudor', globoF: G.mano + 6 }),
    act('rival1', -2.2, -1.5, 'cruzar', 'angry', 1),
    act('rival2', -1.45, -1.75, 'cruzar', 'furious', 1),
    act('rival3', 2.6, -1.7, 'cruzar', 'stern', -1),
  ], [
    c(E.s14b, [0.55, 1.35, 3.6], [0.55, 1.30, -0.2], 50),
    c(E.s15 - 1, [0.75, 1.45, 4.1], [0.70, 1.35, -0.2], 51),
  ], { beat: 'ruptura' }),
  // ------------------------------------------------------------------ S15, S16 · el juez y el remate
  toma('S15', E.s15, E.s16, 'juzgado20', 0, 'The judge called it fraud!', [
    act('juez', 0.12, -2.15, 'mazo', 'stern', 0, { alzado: 0.80, cambios: [{ f: G.mazo - 8, expr: 'angry' }, { f: G.mazo, expr: 'shout' }] }),
    act('dueno', -0.62, 1.15, 'encogerse', 'nervous', 1, { globo: 'sudor', globoF: E.s15 + 4, cambios: [{ f: G.mazo + 1, accion: 'asustarse', expr: 'shock' }] }),
    act('p1', 0.55, 1.25, 'quieto', 'whistle', -1, { cambios: [{ f: G.mazo + 5, accion: 'celebrar', expr: 'stern' }] }),
    act('p3', 1.10, 1.05, 'quieto', 'whistle', -1, { cambios: [{ f: G.mazo + 7, accion: 'celebrar', expr: 'stern' }] }),
  ], [
    // de cerca con el juez; con el mazazo, la cámara sale hacia atrás entre el dueño y las palomas
    c(E.s15, [0.30, 1.98, 1.15], [0.16, 2.26, -2.15], 46),
    c(G.mazo, [0.22, 2.02, 0.80], [0.14, 2.24, -2.15], 46),
    c(G.mazo + 12, [0.14, 1.28, 4.5], [0.10, 1.92, -1.5], 52, S),
    c(E.s16 - 1, [0.12, 1.24, 4.7], [0.10, 1.90, -1.5], 52),
  ], { golpes: [G.mazo + 1], lineas: [{ f: G.mazo, d: 9 }], beat: 'consecuencia' }),
  toma('S16', E.s16, E.s16b, 'anden20', 1, 'So if you ever cheat with a train…', [
    act('dueno', -0.10, 1.35, 'sentado', 'bored', 0, { asiento: 0.46, cambios: [{ f: di('cheat'), expr: 'sad' }, { f: di('train', 1), expr: 'tired', mira: 1 }] }),
    act('p1', 0.62, 1.40, 'quieto', 'bored', -1),
    act('p2', -0.78, 1.45, 'quieto', 'tired', 1),
  ], [
    c(E.s16, [0.05, 1.05, 4.2], [0.0, 1.05, 0.5], 46),
    c(E.s16b - 1, [0.05, 1.12, 4.7], [0.05, 1.35, 0.2], 48),
  ], { beat: 'remate' }),
  toma('S16b', E.s16b, T, 'anden20', 1, 'at least pick one that runs late!', [
    act('dueno', -0.10, 1.35, 'sentado', 'tired', 1, { asiento: 0.46, cambios: [{ f: G.panel, expr: 'confused' }, { f: G.caracol + 10, expr: 'shock', mira: -1 }, { f: G.caracol + 26, mira: 0 }, { f: G.caracol + 40, expr: 'tired', mira: 1 }] }),
    act('p1', 0.62, 1.40, 'quieto', 'bored', 1, { cambios: [{ f: G.caracol + 12, expr: 'shock', mira: -1 }, { f: G.caracol + 42, expr: 'laugh', mira: 1 }] }),
    act('p2', -0.78, 1.45, 'quieto', 'tired', 1, { cambios: [{ f: G.caracol + 6, expr: 'wow', mira: -1 }, { f: G.caracol + 24, expr: 'laugh', mira: 1 }] }),
  ], [
    c(E.s16b, [0.05, 1.15, 4.9], [0.08, 1.55, 0.2], 49),
    c(fin('late'), [0.05, 1.05, 5.0], [0.05, 1.42, 0.2], 49),
    c(T - 1, [0.05, 0.98, 4.8], [0.05, 1.22, 0.4], 49),
  ], { entrada: 'continua', beat: 'remate' }),
];
void entre;
