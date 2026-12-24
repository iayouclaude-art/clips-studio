// Lista de tomas del vídeo de la roca de Treen (24-12-2026). Los cuadros salen de la voz (tiempos.ts), así que al cambiar la voz las
// tomas y los mecanismos se vuelven a colocar solos. Se convierte en proyecto.json con herramientas/plan_manual.ts.
import type { ActorToma, ClaveCam, Efecto, Toma, V3 } from '../../motor/tipos';
import { ESCALERA, PALANCAS, enPalanca, enPuesto, enRoca, suelo } from '../../motor/mundos/roca';
import { PERSONAJES as P } from './personajes';
import { E, G, TOTAL as T, di, fin } from './tiempos';

export const PERSONAJES = P;
export const TITULO = 'The 80-Ton Rock Your Grandma Can Move';
export const TOTAL = T;

const S: Partial<ClaveCam> = { curva: 'salida' };
const L: Partial<ClaveCam> = { glide: true };
const c = (f: number, pos: V3, look: V3, fov: number, o: Partial<ClaveCam> = {}): ClaveCam => ({ f: Math.round(f), pos, look, fov, ...o });
const toma = (id: string, a: number, b: number, lugar: Toma['lugar'], variante: number, texto: string, actores: ActorToma[], camara: ClaveCam[], o: Partial<Toma> = {}): Toma => ({
  id, a, b, lugar, hora: variante === 1 && lugar === 'treen' ? 'atardecer' : 'dia', clima: 'despejado', variante, actores, camara, dof: { cInf: 6 }, entrada: 'corte', texto, ...o,
});
const act = (personaje: string, x: number, z: number, accion: ActorToma['accion'], expr: ActorToma['expr'], mira: -1 | 0 | 1 = 0, o: Partial<ActorToma> = {}): ActorToma => ({ personaje, x, z, accion, expr, mira, ...o });
/** encima de la peña */
const Y = 2.58;
const EN = { alzado: Y } as const;
/** llaves cada `d` cuadros para lo que va pegado a algo que se mueve */
const llaves = <K,>(a: number, b: number, f: (f: number) => K, d = 2): K[] => Array.from({ length: Math.ceil((b - a) / d) + 1 }, (_, i) => f(Math.min(b, a + i * d)));
/** la mano en la roca: el punto donde empuja quien está a su derecha (abuela, erudito) o a su izquierda (turistas, oficial) */
const DER: V3 = [1.7, 0.92, 0.85], IZQ: V3 = [-1.76, 0.92, 0.85];
const manoDer = (a: number, b: number): ActorToma['manos'] => llaves(a, b, (f) => ({ f, l: enRoca(f, DER) }));
const manoIzq = (a: number, b: number): ActorToma['manos'] => llaves(a, b, (f) => ({ f, r: enRoca(f, IZQ) }));
/** el borde de la roca por la izquierda, de donde tira el forzudo */
const R1: V3 = [-2.07, 1.32, 0.82], R2: V3 = [-1.86, 1.19, 0.82];
const manosForzudo = (a: number, b: number): ActorToma['manos'] => llaves(a, b, (f) => ({ f, l: enRoca(f, R1), r: enRoca(f, R2) }));
const sube = (f: number) => Math.max(0, enRoca(f, R1)[1] - enRoca(0, R1)[1]);
const s01b = di('and') - 1;
const pu = (p: V3): V3 => enPuesto(p);
const nube = (f: number, pos: V3, vel: V3, tam: number, sem: number): Efecto => ({ tipo: 'nube', f, pos, vel, tam, sem });
const casco = (f: number, pos: V3, vel: V3, tam: number, sem: number): Efecto => ({ tipo: 'cascote', f, pos, vel, tam, sem });

export const TOMAS: Toma[] = [
  // ------------------------------------------------------------------ S1 · el gancho: ni el forzudo puede con ella… y la abuela, con una mano
  toma('S01a', E.s01, s01b, 'treen', 0, 'This rock weighs eighty tons…', [
    act('forzudo', -3.22, 1.06, 'alzar', 'agony', 0, { ...EN, paso: 0.8, manos: manosForzudo(0, s01b), globo: 'sudor', globoF: -20, cambios: [{ f: di('weighs'), expr: 'pained' }, { f: di('eighty') + 1, expr: 'agony' }] }),
  ], [
    c(0, [-5.4, 2.55, 8.2], [-1.7, 4.9, 0.4], 52),
    c(di('eighty') - 2, [-4.7, 2.75, 7.2], [-1.75, 4.6, 0.6], 52),
    c(s01b - 1, [-4.4, 2.8, 6.7], [-1.8, 4.45, 0.7], 52),
  ], { golpes: [di('eighty') + 1], beat: 'gancho' }),
  toma('S01b', s01b, E.s01c, 'treen', 0, 'and your grandma can move it', [
    act('abuela', 3.06, 1.18, 'empujar', 'smile', -1, { ...EN, manos: manoDer(s01b, E.s01c), cambios: [{ f: di('grandma') + 3, expr: 'grin', mira: -1 }] }),
  ], [
    c(s01b, [4.5, 3.2, 6.5], [1.95, 4.5, 0.5], 48),
    c(E.s01c - 1, [4.1, 3.3, 5.6], [2.0, 4.3, 0.6], 48),
  ], { beat: 'gancho' }),
  toma('S01c', E.s01c, E.s02, 'treen', 0, 'with one hand!', [
    act('forzudo', -3.22, 1.06, 'alzar', 'shock', 0, { ...EN, paso: 1.6, manos: manosForzudo(E.s01c, E.s02), ruta: llaves(E.s01c, E.s02, (f) => ({ f, x: -3.22, z: 1.06, alzado: Y + sube(f), recto: true })), cambios: [{ f: E.s01c + 14, expr: 'scared' }] }),
    act('abuela', 3.06, 1.18, 'empujar', 'grin', -1, { ...EN, manos: manoDer(E.s01c, E.s02) }),
  ], [
    c(E.s01c, [-4.7, 3.3, 6.2], [-2.35, 4.3, 0.6], 50),
    c(E.s02 - 1, [-4.3, 3.5, 5.3], [-2.5, 4.2, 0.7], 50),
  ], { lineas: [{ f: E.s01c + 6, d: 10 }], beat: 'gancho' }),
  // ------------------------------------------------------------------ S2 · nada la tira: el toro sube la escalera y se estampa
  toma('S02', E.s02, E.s03, 'treen', 0, 'But nothing on Earth can knock it over!', [
    act('toro', -13, 1.5, 'correr', 'angry', 1, {
      ruta: [{ f: E.s02, x: -13.4, z: 1.5, alzado: suelo(-13.4, 1.5) }, { f: E.s02 + (G.toro - E.s02) * 0.36, x: ESCALERA.x, z: 1.5, alzado: 0.05, recto: true }, { f: E.s02 + (G.toro - E.s02) * 0.74, x: ESCALERA.x + 4, z: 1.45, alzado: Y, recto: true }, { f: G.toro, x: -3.75, z: 1.35, alzado: Y, recto: true }, { f: G.toro + 10, x: -5.0, z: 1.7, alzado: Y }],
      cambios: [{ f: G.toro, accion: 'caer', expr: 'dazed' }],
    }),
    act('abuela', -0.5, 1.62, 'sentado', 'smile', 0, { asiento: 0.42, ruta: llaves(E.s02, E.s03, (f) => { const p = enRoca(f, [-0.45, 3.12, 1.0]); return { f, x: p[0], z: 1.62, alzado: p[1] - 0.42, recto: true }; }), cambios: [{ f: G.toro + 1, expr: 'wow' }, { f: G.toro + 13, expr: 'grin' }] }),
  ], [
    c(E.s02, [-9.4, 2.3, 9.4], [-11.2, 2.0, 1.5], 50),
    c(G.toro - 3, [-4.6, 4.0, 9.8], [-3.0, 4.5, 0.6], 52, L),
    c(E.s03 - 1, [-4.0, 4.1, 10.8], [-2.2, 4.7, 0.5], 52),
  ], { golpes: [G.toro], efectos: [{ tipo: 'golpe', f: G.toro, pos: [-2.75, Y + 1.15, 1.2] }, { tipo: 'estrellas', f: G.toro + 3, personaje: 'toro' }], beat: 'gancho' }),
  // ------------------------------------------------------------------ S3 · lo dijo un libro viejo
  toma('S03', E.s03, E.s04, 'treen', 0, "At least, that's what a famous old book said.", [
    act('erudito', 0.15, 6.35, 'dedo', 'proud', 0, { desde: G.abre + 10, ruta: [{ f: G.abre + 10, x: 0.15, z: 6.35, alzado: -0.1 }, { f: G.abre + 18, x: 0.15, z: 6.35, alzado: 1.42 }, { f: E.s04, x: 0.15, z: 6.35, alzado: 1.4 }], cambios: [{ f: di('book'), expr: 'grin' }] }),
  ], [
    c(E.s03, [0.6, 3.4, 16.6], [0.2, 3.7, 2], 50),
    c(G.libro, [0.5, 3.2, 15.6], [0.1, 3.0, 4], 50),
    c(G.abre + 6, [0.2, 2.5, 13.6], [0.05, 2.1, 7], 50, S),
    c(E.s04 - 1, [0.1, 2.35, 12.6], [0.05, 2.05, 7], 50),
  ], { golpes: [G.libro], efectos: [nube(G.libro, [-1.4, 0.3, 7.4], [-2.6, 0.9, 0.6], 0.9, 1), nube(G.libro, [0.9, 0.3, 7.4], [2.6, 0.9, 0.6], 0.9, 2)], beat: 'gancho' }),
  // ------------------------------------------------------------------ S4 · la cola de turistas
  toma('S04', E.s04, E.s05, 'treen', 0, 'Tourists came from everywhere to push it,', [
    act('t1', -3.06, 1.18, 'empujar', 'laugh', 1, { ...EN, manos: manoIzq(E.s04, E.s05) }),
    act('t2', -4.15, 1.45, 'celebrar', 'wow', 1, { ...EN }),
    act('t3', -4.95, 1.55, 'saltar', 'laugh', 1, { ...EN }),
  ], [
    c(E.s04, [-0.9, 5.3, -4.4], [-4.7, 3.3, 3.4], 52),
    c(di('everywhere') + 2, [1.6, 10.2, -8.2], [-5.0, 2.4, 9], 54, L),
    c(E.s05 - 1, [1.9, 10.9, -8.9], [-5.0, 2.5, 9.5], 54),
  ], { beat: 'escalada' }),
  // ------------------------------------------------------------------ S5 · el pueblo vive de ellos
  toma('S05', E.s05, E.s06, 'treen', 0, 'and the villagers lived off them!', [
    act('tendera', pu([0.62, 0, 0.98])[0], pu([0.62, 0, 0.98])[2], 'celebrar', 'laugh', -1, { alzado: pu([0, 0, 0])[1], cambios: [{ f: di('lived') + 2, expr: 'love' }] }),
  ], [
    c(E.s05, pu([0.15, 1.75, 5.4]), pu([0.0, 1.55, 0.2]), 46),
    c(E.s06 - 1, pu([-0.2, 1.62, 3.9]), pu([-0.14, 1.42, 0.2]), 46),
  ], { beat: 'escalada' }),
  // ------------------------------------------------------------------ S6 · el oficial lee el libro (barco)
  toma('S06', E.s06, E.s07, 'treen', 0, 'Then a navy officer read that book… and took it personally.', [
    act('oficial', -1, 1.5, 'quieto', 'angry', 0, EN),
  ], [c(E.s06, [-1, 4.4, 6], [-1, 3.6, 0], 46), c(E.s07 - 1, [-1, 4.3, 5], [-1, 3.6, 0], 46)], { beat: 'giro' }),
  // ------------------------------------------------------------------ S7 · la tripulación y las barras
  toma('S07', E.s07, E.s08, 'treen', 0, 'He grabbed his crew, some iron bars, and…', [
    ...marineros(E.s07, E.s08, 0),
    act('oficial', 0.35, 3.0, 'senalar', 'determined', -1, { ...EN, cambios: [{ f: di('iron'), expr: 'evil', accion: 'cruzar' }, { f: di('and', 3), expr: 'evil', accion: 'dedo' }] }),
  ], [
    c(E.s07, [-5.6, 3.5, 8.6], [-3.2, 3.7, 0.7], 48),
    c(E.s08 - 1, [-3.2, 3.4, 9.0], [-2.0, 3.95, 0.8], 50),
  ], { beat: 'giro' }),
  toma('S08', E.s08, E.s09, 'treen', 0, 'one, two, heave!', [
    ...marineros(E.s08, E.s09, 1),
    act('oficial', 0.35, 3.0, 'dedo', 'shout', -1, { ...EN, hasta: G.heave + 2 }),
  ], [
    c(E.s08, [-3.9, 3.2, 7.6], [-2.6, 3.85, 0.6], 48),
    c(G.heave - 1, [-3.2, 3.3, 7.0], [-2.3, 3.9, 0.6], 48),
    c(G.heave + 8, [2.2, 4.4, 15.4], [2.9, 3.9, 0], 52, S),
    c(E.s09 - 1, [3.4, 4.6, 16.4], [4.2, 3.4, 0], 52),
  ], { golpes: [G.heave + 1, G.heave + 19, G.heave + 23], efectos: [
    nube(G.heave + 19, [6.6, 0.6, 2.6], [-1.6, 2.2, 1.6], 1.5, 3), nube(G.heave + 20, [8.4, 1.2, 2.6], [0.4, 3.0, 1.6], 1.9, 4), nube(G.heave + 22, [10.4, 0.8, 2.4], [2.2, 2.4, 1.4], 1.7, 5),
    casco(G.heave + 19, [7.0, 0.8, 2.6], [-3.0, 5.4, 1.4], 0.34, 1), casco(G.heave + 20, [8.8, 1.4, 2.6], [0.8, 6.4, 1.6], 0.3, 2), casco(G.heave + 23, [10.2, 1.2, 2.6], [3.0, 5.2, 1.4], 0.38, 3),
  ], beat: 'rompe' }),
  toma('S09', E.s09, E.s10, 'treen', 0, 'Oops.', [
    act('oficial', 4.35, 2.9, 'quieto', 'shock', 0, { ...EN, globo: 'sudor', globoF: di('oops') + 2, cambios: [{ f: di('oops'), expr: 'nervous' }] }),
  ], [
    c(E.s09, [4.5, 3.95, 6.7], [4.35, 3.75, 2.9], 40),
    c(E.s10 - 1, [4.4, 3.95, 6.1], [4.35, 3.78, 2.9], 40),
  ], { beat: 'rompe' }),
  toma('S10', E.s10, E.s11, 'treen', 0, 'The rock was down!', [
    act('oficial', 5.25, 2.3, 'asustarse', 'shock', 1, EN),
    act('m1', 4.35, 1.4, 'asustarse', 'scared', 1, EN),
    act('m2', 3.5, 2.5, 'asustarse', 'shock', 1, EN),
    act('m3', 2.7, 1.6, 'asustarse', 'scared', 1, EN),
  ], [
    c(E.s10, [14.6, 7.6, 12.4], [7.4, 2.0, 0.4], 48),
    c(E.s11 - 1, [13.6, 7.0, 11.4], [7.5, 2.0, 0.4], 48),
  ], { beat: 'rompe' }),
  // ------------------------------------------------------------------ S11 · ni roca, ni turistas, ni dinero
  toma('S11a', E.s11, di('no', 1) - 2, 'treen', 0, 'No rock,', [
    act('t1', -1.4, 1.5, 'empujar', 'confused', 1, { ...EN, paso: 0.5, cambios: [{ f: E.s11 + 9, expr: 'shock', accion: 'caer' }] }),
  ], [c(E.s11, [-0.5, 3.75, 7.0], [-0.55, 3.45, 1], 46), c(di('no', 1) - 3, [-0.4, 3.7, 6.4], [-0.5, 3.35, 1], 46)], { beat: 'consecuencia' }),
  toma('S11b', di('no', 1) - 2, di('no', 2) - 2, 'treen', 0, 'no tourists,', [
    act('tendera', pu([0.62, 0, 0.98])[0], pu([0.62, 0, 0.98])[2], 'quieto', 'sad', -1, { alzado: pu([0, 0, 0])[1] }),
  ], [c(di('no', 1) - 2, pu([0.5, 2.3, 8.2]), pu([0.0, 1.7, 0.2]), 46), c(di('no', 2) - 3, pu([0.4, 2.2, 7.6]), pu([0.0, 1.7, 0.2]), 46)], { beat: 'consecuencia' }),
  toma('S11c', di('no', 2) - 2, E.s12, 'treen', 0, 'no money!', [
    act('tendera', pu([0.18, 0, 0.72])[0], pu([0.18, 0, 0.72])[2], 'llorar', 'cry', -1, { alzado: pu([0, 0, 0])[1] }),
  ], [c(di('no', 2) - 2, pu([-0.42, 1.62, 3.3]), pu([-0.26, 1.42, 0.2]), 40), c(E.s12 - 1, pu([-0.46, 1.6, 2.8]), pu([-0.28, 1.45, 0.2]), 40)], { beat: 'consecuencia' }),
  // ------------------------------------------------------------------ S12, S13 · la carta y el almirante
  toma('S12', E.s12, E.s14, 'treen', 0, 'The furious village wrote to the navy: he puts it back… or you fire him!', [
    act('almirante', -1, 1.5, 'quieto', 'furious', 0, EN),
  ], [c(E.s12, [-1, 4.4, 6], [-1, 3.6, 0], 46), c(E.s14 - 1, [-1, 4.3, 5], [-1, 3.6, 0], 46)], { beat: 'consecuencia' }),
  // ------------------------------------------------------------------ S14 · ¿cómo se levanta?
  toma('S14', E.s14, E.s15, 'treen', 0, 'So how do you lift an eighty-ton rock?', [
    act('oficial', 6.5, 2.35, 'empujar', 'agony', 1, { alzado: 0.84, paso: 1, manos: [{ f: E.s14, r: [7.55, 2.05, 1.9] }], globo: 'sudor', globoF: E.s14 - 10, cambios: [{ f: di('eightyton'), expr: 'confused', accion: 'encogerse', mira: 0 }] }),
  ], [
    c(E.s14, [5.0, 2.9, 10.6], [7.8, 2.5, 0.8], 50),
    c(E.s15 - 1, [5.6, 2.5, 8.2], [7.6, 2.3, 0.8], 50),
  ], { beat: 'explicacion' }),
  // ------------------------------------------------------------------ S15 · grúas, cadenas y sesenta hombres
  toma('S15', E.s15, E.s15b, 'treen', 1, 'With giant cranes, chains, and', [
    act('oficial', 1.6, 3.0, 'celebrar', 'determined', 0, { ...EN, cambios: [{ f: G.gruas[0], expr: 'wow' }, { f: G.gruas[2], expr: 'grin' }] }),
  ], [
    c(E.s15, [2.6, 2.0, 24.5], [3.6, 7.4, 0], 56),
    c(E.s15b - 1, [3.6, 2.2, 22.5], [4.0, 6.9, 0], 56),
  ], { golpes: [G.gruas[0], G.gruas[1]], efectos: [
    nube(G.gruas[0], [-4.9, 2.9, 3.0], [-1.6, 1.0, 1.0], 1.1, 6), nube(G.gruas[0], [-4.6, 2.9, 3.0], [1.8, 1.0, 1.0], 1.0, 7), nube(G.gruas[1], [13.7, 1.9, 2.3], [-1.8, 1.0, 1.0], 1.1, 8), nube(G.gruas[1], [13.9, 1.9, 2.3], [1.8, 1.0, 1.0], 1.1, 9),
  ], beat: 'explicacion' }),
  toma('S15b', E.s15b, E.s16, 'treen', 1, 'sixty men!', [], [
    c(E.s15b, [6.6, 3.4, 20.8], [3.6, 1.4, 13.4], 46),
    c(E.s16 - 1, [5.6, 3.1, 20.4], [3.6, 1.5, 13.4], 46),
  ], { beat: 'explicacion' }),
  // ------------------------------------------------------------------ S16 · miles de personas mirando cómo suda
  toma('S16', E.s16, E.s17, 'treen', 1, 'Thousands of people came to watch him sweat!', [
    act('oficial', 0.4, 2.5, 'quieto', 'nervous', 0, { ...EN, globo: 'sudor', globoF: E.s16 - 30, cambios: [{ f: di('watch'), expr: 'scared' }, { f: di('sweat'), expr: 'agony' }] }),
  ], [
    c(E.s16, [-1.8, 9.6, -7.6], [0.4, 2.6, 13], 56),
    c(di('watch') - 2, [0.0, 7.2, -5.4], [0.4, 2.9, 12], 54),
    c(di('sweat') - 1, [0.55, 4.25, -1.35], [0.4, 3.72, 2.6], 44, S),
    c(E.s17 - 1, [0.52, 4.2, -0.9], [0.4, 3.75, 2.6], 44),
  ], { beat: 'explicacion' }),
  // ------------------------------------------------------------------ S17 · ¡y arriba!
  toma('S17', E.s17, E.s18, 'treen', 1, 'And… up it goes!', [
    act('oficial', 3.1, 3.05, 'dedo', 'shout', 0, { ...EN, cambios: [{ f: G.sube[1], expr: 'laugh', accion: 'celebrar' }] }),
  ], [
    c(E.s17, [5.6, 2.6, 20.5], [6.2, 5.0, 0], 54),
    c(G.sube[1] - 6, [2.2, 3.0, 20.0], [2.0, 6.0, 0], 54, L),
    c(E.s18 - 1, [1.8, 3.0, 19.4], [1.4, 5.6, 0], 54),
  ], { golpes: [G.sube[1]], efectos: [nube(G.sube[1], [-2.0, 2.9, 2.2], [-2.4, 0.9, 0.8], 1.1, 10), nube(G.sube[1], [2.0, 2.9, 2.2], [2.4, 0.9, 0.8], 1.1, 11)], beat: 'remate' }),
  // ------------------------------------------------------------------ S18 · ¿se sigue moviendo?
  toma('S18a', E.s18, di('a', 2) - 2, 'treen', 1, 'Does it still rock?', [
    act('oficial', -3.06, 1.18, 'empujar', 'agony', 1, { ...EN, paso: 1.2, manos: manoIzq(E.s18, E.s19), globo: 'sudor', globoF: E.s18 - 20 }),
  ], [
    c(E.s18, [-4.9, 3.3, 7.0], [-2.0, 4.3, 0.6], 50),
    c(di('a', 2) - 3, [-4.6, 3.3, 6.2], [-2.1, 4.2, 0.7], 50),
  ], { beat: 'remate' }),
  toma('S18b', di('a', 2) - 2, E.s19, 'treen', 1, 'A little.', [
    act('oficial', 0.4, 2.5, 'celebrar', 'laugh', 0, EN),
  ], [
    c(di('a', 2) - 2, [-0.6, 5.6, -3.4], [0.3, 3.2, 8], 52),
    c(E.s19 - 1, [-0.8, 6.2, -4.2], [0.3, 3.2, 8], 52),
  ], { beat: 'remate' }),
  // ------------------------------------------------------------------ S19 · la cadena y el candado
  toma('S19', E.s19, E.s20, 'treen', 1, 'And just in case, they locked it up with a chain and a padlock!', [
    act('oficial', -2.35, 3.0, 'quieto', 'relief', 1, { ...EN, cambios: [{ f: di('locked'), expr: 'stern' }, { f: G.candado, expr: 'proud', accion: 'cruzar' }] }),
  ], [
    c(E.s19, [0.8, 3.9, 11.4], [-0.1, 4.5, 0.4], 50),
    c(di('locked'), [0.3, 3.9, 9.6], [-0.4, 4.3, 0.8], 50),
    c(G.candado - 8, [0.0, 3.8, 7.6], [-0.5, 4.0, 1.4], 48, L),
    c(E.s20 - 1, [-0.1, 3.8, 6.9], [-0.55, 3.95, 1.4], 48),
  ], { golpes: [G.candado], efectos: [{ tipo: 'golpe', f: G.candado, pos: [0, Y + 1.0, 2.2] }], beat: 'remate' }),
  // ------------------------------------------------------------------ S20 · la factura (pub)
  toma('S20', E.s20, E.s21, 'treen', 2, 'His bill still hangs in the village pub!', [
    act('tabernera', -1, 1.5, 'quieto', 'smile', 0, EN),
  ], [c(E.s20, [-1, 4.4, 6], [-1, 3.6, 0], 46), c(E.s21 - 1, [-1, 4.3, 5], [-1, 3.6, 0], 46)], { beat: 'remate' }),
  // ------------------------------------------------------------------ S21, S22 · hoy
  toma('S21', E.s21, E.s22, 'treen', 2, 'And you can still visit the rock today.', [
    act('guarda', 3.25, 2.9, 'saludar', 'smile', 0, EN),
  ], [
    c(E.s21, [-7.5, 6.2, 17.5], [0.2, 4.0, 0], 50),
    c(E.s22 - 1, [-4.6, 5.0, 14.6], [0.4, 4.2, 0], 50),
  ], { beat: 'remate' }),
  toma('S22', E.s22, T, 'treen', 2, "Just… don't bring grandma!", [
    act('guarda', 3.25, 2.95, 'cruzar', 'stern', 0, { ...EN, cambios: [{ f: G.abuela + 6, mira: -1 }, { f: G.empuja + 6, expr: 'shock', accion: 'asustarse', mira: -1 }] }),
    act('abuelahoy', -3.06, 1.18, 'saludar', 'grin', 1, { ...EN, desde: G.abuela, ruta: [{ f: G.abuela, x: -4.6, z: 1.2, alzado: Y }, { f: G.abuela + 8, x: -3.06, z: 1.18, alzado: Y }, { f: T, x: -3.06, z: 1.18, alzado: Y }], manos: manoIzq(G.empuja, T), cambios: [{ f: G.empuja - 2, accion: 'empujar', expr: 'evil' }] }),
  ], [
    c(E.s22, [2.6, 3.7, 8.2], [1.9, 3.7, 2], 46),
    c(G.abuela - 2, [2.2, 3.7, 8.6], [1.6, 3.8, 2], 46),
    c(G.abuela + 8, [0.2, 4.0, 13.2], [0.1, 4.3, 0.6], 50, S),
    c(T - 1, [0.1, 4.0, 12.2], [0.0, 4.4, 0.6], 50),
  ], { golpes: [G.empuja + 4], beat: 'remate' }),
];
/** los tres marineros, cada uno con su barra: preparados (0) o empujando (1) */
function marineros(a: number, b: number, k: number): ActorToma[] {
  return ['m1', 'm2', 'm3'].map((id, i) => {
    const z = PALANCAS[2 - i] + 0.14;
    return act(id, -4.55 + 0.1 * (i % 2), z, 'empujar', k ? 'agony' : 'determined', 1, {
      ...EN, paso: k ? 1 : 0, manos: llaves(a, b, (f) => ({ f, l: enPalanca(f, 2 - i, 2.72), r: enPalanca(f, 2 - i, 2.34) })),
      cambios: k ? [{ f: G.heave, expr: 'shout' }, { f: G.heave + 9, expr: 'shock' }] : [{ f: di('bars') + i * 2, expr: i === 1 ? 'grin' : 'evil' }],
    });
  });
}
void fin; void L;
