// Lista de tomas del vídeo de la roca de Treen (24-12-2026). Los cuadros salen de la voz (tiempos.ts), así que al cambiar la voz las
// tomas y los mecanismos se vuelven a colocar solos. Se convierte en proyecto.json con herramientas/plan_manual.ts.
import type { ActorToma, ClaveCam, Efecto, Toma, V3 } from '../../motor/tipos';
import { CLANC, ESCALERA, PALANCAS, enPalanca, enPuesto, enRoca, metePalanca, suelo } from '../../motor/mundos/roca';
import { CANON, CARTA, MESA, bordeCarta, botafuego, enLibro } from '../../motor/mundos/roca2';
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
/** lo alto de la roca */
const CIMA: V3 = [0.05, 3.06, -0.2];
/** y por el lado del mar */
const MAR_IZQ: V3 = [-1.76, 0.92, -0.6];
const manoDer = (a: number, b: number): ActorToma['manos'] => llaves(a, b, (f) => ({ f, l: enRoca(f, DER) }));
const manoIzq = (a: number, b: number): ActorToma['manos'] => llaves(a, b, (f) => ({ f, r: enRoca(f, IZQ) }));
/** el borde de la roca por la izquierda, de donde tira el forzudo */
const R1: V3 = [-2.07, 1.32, 0.82], R2: V3 = [-1.86, 1.19, 0.82];
const manosForzudo = (a: number, b: number): ActorToma['manos'] => llaves(a, b, (f) => ({ f, l: enRoca(f, R1), r: enRoca(f, R2) }));
const sube = (f: number) => Math.max(0, enRoca(f, R1)[1] - enRoca(0, R1)[1]);
const s01b = di('and') - 1;
/** la segunda grúa */
const s15d = G.gruas[1] - 4;
/** la cadena, de cerca */
const s15c = G.gruas[2] - 3;
/** «or you…»: la broma del cañón */
const s13b = di('or') - 3;
/** las barras entran en su palabra */
const s07b = di('some') - 3;
const pu = (p: V3): V3 => enPuesto(p);
/** el toro salta la escalera: del cuadro BRINCO[0] (en la hierba) al BRINCO[1] (en la peña) */
const BRINCO = [E.s02 + (G.toro - E.s02) * 0.3, E.s02 + (G.toro - E.s02) * 0.76] as const;
const saltoToro = () => Array.from({ length: 9 }, (_, i) => {
  const u = i / 8;
  return { f: BRINCO[0] + (BRINCO[1] - BRINCO[0]) * u, x: -11.3 + 5.75 * u, z: 1.5 - 0.05 * u, alzado: suelo(-11.3, 1.5) * (1 - u) + Y * u + 1.25 * 4 * u * (1 - u), recto: true };
});
const nube = (f: number, pos: V3, vel: V3, tam: number, sem: number): Efecto => ({ tipo: 'nube', f, pos, vel, tam, sem });
const casco = (f: number, pos: V3, vel: V3, tam: number, sem: number): Efecto => ({ tipo: 'cascote', f, pos, vel, tam, sem });

export const TOMAS: Toma[] = [
  // ------------------------------------------------------------------ S1 · el gancho: ni el forzudo puede con ella… y la abuela, con una mano
  toma('S01a', E.s01, s01b, 'treen', 0, 'This rock weighs eighty tons…', [
    act('forzudo', -3.22, 1.06, 'alzar', 'agony', 0, { ...EN, paso: 0.8, manos: manosForzudo(0, s01b), globo: 'sudor', globoF: -20, cambios: [{ f: di('weighs'), expr: 'pained' }, { f: di('eighty') + 1, expr: 'agony' }] }),
  ], [
    c(0, [-2.9, 3.0, 8.4], [-1.9, 4.75, 0.4], 54),
    c(di('eighty') - 2, [-2.75, 3.2, 6.7], [-2.2, 4.35, 0.8], 54),
    c(s01b - 1, [-2.65, 3.25, 6.2], [-2.2, 4.2, 0.8], 54),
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
      // corre por la hierba y salta la escalera entera de un brinco (los pies siempre por encima de los peldaños)
      ruta: [{ f: E.s02, x: -13.6, z: 1.5, alzado: suelo(-13.6, 1.5) }, ...saltoToro(), { f: G.toro, x: -3.75, z: 1.35, alzado: Y, recto: true }, { f: G.toro + 10, x: -4.62, z: 1.7, alzado: Y }],
      cambios: [{ f: G.toro, accion: 'caer', expr: 'dazed' }],
    }),
    act('abuela', -0.5, 1.62, 'sentado', 'smile', 0, { asiento: 0.42, ruta: llaves(E.s02, E.s03, (f) => { const p = enRoca(f, [-0.45, 3.0, 1.0]); return { f, x: p[0], z: 1.62, alzado: p[1] - 0.42, recto: true }; }), cambios: [{ f: G.toro + 1, expr: 'wow' }, { f: G.toro + 13, expr: 'grin' }] }),
  ], [
    c(E.s02, [-11.6, 1.7, 9.4], [-12.7, 1.6, 1.5], 50),
    c(E.s02 + (G.toro - E.s02) * 0.36, [-8.3, 2.0, 10.2], [-9.1, 2.1, 1.5], 50),
    c(G.toro - 2, [-3.5, 3.8, 12.2], [-3.05, 4.7, 0.8], 55, S),
    c(E.s03 - 1, [-3.4, 3.9, 12.9], [-2.95, 4.85, 0.8], 56),
  ], { golpes: [Math.round(BRINCO[1]) + 1, G.toro], efectos: [nube(Math.round(BRINCO[0]), [-11.4, 0.25, 1.9], [-2.4, 0.8, 0.5], 0.8, 21), nube(Math.round(BRINCO[1]), [-5.7, Y + 0.15, 2.1], [-1.8, 0.7, 0.8], 0.7, 22), { tipo: 'golpe', f: G.toro, pos: [-2.75, Y + 1.15, 1.2] }, { tipo: 'estrellas', f: G.toro + 3, personaje: 'toro' }], beat: 'gancho' }),
  // ------------------------------------------------------------------ S3 · lo dijo un libro viejo
  toma('S03', E.s03, E.s04, 'treen', 0, "At least, that's what a famous old book said.", [
    act('erudito', 0.15, 6.35, 'dedo', 'proud', 0, { desde: G.abre + 10, ruta: [{ f: G.abre + 10, x: 0.15, z: 6.35, alzado: -0.1 }, { f: G.abre + 18, x: 0.15, z: 6.35, alzado: 1.42 }, { f: E.s04, x: 0.15, z: 6.35, alzado: 1.4 }], cambios: [{ f: di('book'), expr: 'grin' }] }),
  ], [
    c(E.s03, [0.6, 3.4, 16.6], [0.2, 3.7, 2], 50),
    c(G.libro, [0.5, 3.2, 15.6], [0.1, 3.0, 4], 50),
    c(G.abre + 6, [0.15, 2.5, 14.0], [0.02, 2.2, 7], 50, S),
    c(E.s04 - 1, [0.08, 2.35, 13.3], [0.02, 2.15, 7], 50),
  ], { golpes: [G.libro], efectos: [nube(G.libro, [-1.4, 0.3, 7.4], [-2.6, 0.9, 0.6], 0.9, 1), nube(G.libro, [0.9, 0.3, 7.4], [2.6, 0.9, 0.6], 0.9, 2)], beat: 'gancho' }),
  // ------------------------------------------------------------------ S4 · la cola de turistas
  toma('S04', E.s04, E.s05, 'treen', 0, 'Tourists came from everywhere to push it,', [
    act('t1', -3.62, -0.95, 'empujar', 'laugh', -1, { ...EN, manos: llaves(E.s04, E.s05, (f) => ({ f, l: enRoca(f, MAR_IZQ) })) }),
    act('t2', -4.55, -0.4, 'celebrar', 'wow', -1, { ...EN }),
    act('t3', -4.45, 1.9, 'saltar', 'laugh', -1, { ...EN }),
  ], [
    c(E.s04, [-2.35, 4.4, -6.4], [-3.62, 3.75, 1.5], 51),
    c(E.s04 + 15, [-2.25, 4.6, -6.7], [-3.75, 3.7, 1.8], 51),
    c(di('everywhere') + 6, [0.6, 8.8, -8.6], [-4.8, 2.6, 8], 55, L),
    c(E.s05 - 1, [0.9, 9.6, -9.0], [-5.15, 2.6, 9], 55),
  ], { beat: 'escalada' }),
  // ------------------------------------------------------------------ S5 · el pueblo vive de ellos
  toma('S05', E.s05, E.s06, 'treen', 0, 'and the villagers lived off them!', [
    act('tendera', pu([0.62, 0, 0.98])[0], pu([0.62, 0, 0.98])[2], 'celebrar', 'laugh', -1, { alzado: pu([0, 0, 0])[1], cambios: [{ f: di('lived') + 2, expr: 'love' }] }),
  ], [
    c(E.s05, pu([0.15, 1.75, 5.4]), pu([0.0, 1.55, 0.2]), 46),
    c(E.s06 - 1, pu([0.1, 1.68, 4.75]), pu([0.03, 1.52, 0.2]), 46),
  ], { beat: 'escalada' }),
  // ------------------------------------------------------------------ S6 · el oficial lee el libro (barco)
  toma('S06', E.s06, E.s06b, 'barco', 0, 'Then a navy officer read that book…', [
    act('oficial', 0, 0.55, 'alzar', 'smile_closed', 0, { manos: llaves(E.s06, E.s06b, (f) => ({ f, l: enLibro(f, -1), r: enLibro(f, 1) })), cambios: [{ f: di('officer') + 4, expr: 'think' }, { f: di('read') + 2, expr: 'confused' }, { f: di('book', 1), expr: 'shock' }, { f: di('book', 1) + 10, expr: 'stern' }] }),
    act('m3', -1.62, -2.25, 'empujar', 'smile', 0, { paso: 0, manos: [{ f: E.s06, l: [-2.18, 1.35, -1.75], r: [-1.06, 1.35, -1.75] }] }),
    act('m2', 1.35, -2.2, 'cruzar', 'grin', -1, { cambios: [{ f: di('book', 1) + 6, expr: 'nervous' }] }),
  ], [
    c(E.s06, [1.7, 2.3, 10.6], [0.1, 3.9, -0.6], 58),
    c(di('officer'), [0.7, 1.95, 6.6], [0.05, 2.1, 0.2], 50, S),
    c(E.s06b - 1, [0.15, 1.72, 4.6], [0.0, 1.55, 0.5], 46),
  ], { beat: 'giro' }),
  toma('S06b', E.s06b, E.s07, 'barco', 0, 'and took it personally.', [
    act('oficial', 0, 0.55, 'alzar', 'angry', 0, { manos: llaves(E.s06b, G.tira, (f) => ({ f, l: enLibro(f, -1), r: enLibro(f, 1) })), cambios: [{ f: G.cierra + 2, expr: 'furious' }, { f: G.tira, expr: 'shout', accion: 'celebrar' }, { f: G.tira + 9, expr: 'furious', accion: 'jarras' }] }),
    act('m3', -1.62, -2.25, 'empujar', 'nervous', 0, { paso: 0, manos: [{ f: E.s06b, l: [-2.18, 1.35, -1.75], r: [-1.06, 1.35, -1.75] }], cambios: [{ f: G.cierra + 3, expr: 'scared' }] }),
    act('m2', 1.35, -2.2, 'cruzar', 'nervous', -1, { cambios: [{ f: G.cierra + 3, expr: 'scared', accion: 'asustarse' }] }),
  ], [
    c(E.s06b, [0.1, 1.74, 3.9], [0.0, 1.52, 0.5], 46),
    c(E.s07 - 1, [0.05, 1.74, 3.45], [0.0, 1.55, 0.5], 46),
  ], { golpes: [G.cierra + 3], efectos: [
    nube(G.cierra + 3, [-0.22, 0.86, 1.0], [-2.2, 0.1, 0.4], 0.24, 21), nube(G.cierra + 3, [0.22, 0.86, 1.0], [2.2, 0.1, 0.4], 0.24, 22),
    ...[0, 5, 10].flatMap((d, i) => [nube(G.tira + 6 + d, [-0.46, 1.50, 0.58], [-1.9, 0.8, 0.1], 0.26, 23 + 2 * i), nube(G.tira + 6 + d, [0.46, 1.50, 0.58], [1.9, 0.8, 0.1], 0.26, 24 + 2 * i)]),
  ], beat: 'giro' }),
  // ------------------------------------------------------------------ S7 · la tripulación y las barras
  toma('S07', E.s07, s07b, 'treen', 0, 'He grabbed his crew,', [
    act('oficial', -4.3, 2.9, 'tirar_oreja', 'angry', 0, { ...EN, con: 'm1', conExpr: 'pained', ruta: [{ f: E.s07, x: -4.5, z: 3.05, alzado: Y }, { f: s07b, x: -4.12, z: 3.05, alzado: Y, recto: true }], conCambios: [{ f: di('crew') + 1, expr: 'agony' }], cambios: [{ f: di('crew') + 2, expr: 'evil' }] }),
    act('m2', -5.46, 1.9, 'firmes', 'scared', 1, { ...EN }),
    act('m3', -2.42, 2.0, 'firmes', 'nervous', -1, { ...EN }),
  ], [
    c(E.s07, [-3.9, 3.8, 10.4], [-3.86, 3.85, 2.4], 51),
    c(s07b - 1, [-3.86, 3.75, 9.5], [-3.84, 3.82, 2.4], 51),
  ], { beat: 'giro' }),
  toma('S07b', s07b, E.s08, 'treen', 0, 'some iron bars, and…', marineros(s07b, E.s08, 0), [
    c(s07b, [-9.9, 3.9, 5.6], [-3.5, 3.8, 0.2], 54),
    c(E.s08 - 1, [-9.6, 3.8, 5.3], [-3.3, 3.95, 0.2], 54),
  ], { golpes: CLANC, efectos: CLANC.map((f, i): Efecto => ({ tipo: 'golpe', f, pos: [-2.5, Y + 0.42, PALANCAS[2 - i] + 0.2] })), beat: 'giro' }),
  toma('S08', E.s08, G.heave - 1, 'treen', 0, 'one, two,', marineros(E.s08, G.heave - 1, 1), [
    c(E.s08, [-9.5, 3.75, 5.2], [-3.3, 4.0, 0.15], 54),
    c(G.heave - 2, [-8.9, 3.65, 4.8], [-3.2, 4.1, 0.1], 54),
  ], { beat: 'rompe' }),
  toma('S08b', G.heave - 1, E.s09, 'treen', 0, 'heave!', [
    ...marineros(G.heave - 1, E.s09, 1),
    act('oficial', 0.35, 3.0, 'dedo', 'shout', -1, { ...EN, cambios: [{ f: G.heave + 6, expr: 'wow' }, { f: G.heave + 13, expr: 'shock', accion: 'asustarse', mira: 1 }] }),
  ], [
    c(G.heave - 1, [1.6, 4.5, 16.4], [0.3, 4.2, 0], 52),
    c(G.heave + 10, [3.2, 4.6, 17.0], [3.4, 3.5, 0], 52, L),
    c(E.s09 - 1, [3.7, 4.5, 16.6], [4.3, 3.2, 0], 52),
  ], { golpes: [G.heave + 1, G.heave + 19, G.heave + 23], efectos: [
    nube(G.heave + 19, [6.6, 0.6, 2.6], [-1.6, 2.2, 1.6], 1.5, 3), nube(G.heave + 20, [8.4, 1.2, 2.6], [0.4, 3.0, 1.6], 1.9, 4), nube(G.heave + 22, [10.4, 0.8, 2.4], [2.2, 2.4, 1.4], 1.7, 5),
    casco(G.heave + 19, [7.0, 0.8, 2.6], [-3.0, 5.4, 1.4], 0.34, 101), casco(G.heave + 20, [8.8, 1.4, 2.6], [0.8, 6.4, 1.6], 0.3, 102), casco(G.heave + 23, [10.2, 1.2, 2.6], [3.0, 5.2, 1.4], 0.38, 103),
  ], beat: 'rompe' }),
  toma('S09', E.s09, E.s10, 'treen', 0, 'Oops.', [
    act('oficial', 4.35, 2.9, 'quieto', 'shock', 0, { ...EN, globo: 'sudor', globoF: di('oops') + 2, cambios: [{ f: di('oops'), expr: 'nervous' }] }),
  ], [
    c(E.s09, [4.5, 3.95, 7.1], [4.35, 3.88, 2.9], 40),
    c(E.s10 - 1, [4.4, 3.95, 6.5], [4.35, 3.94, 2.9], 40),
  ], { beat: 'rompe' }),
  toma('S10', E.s10, E.s11, 'treen', 0, 'The rock was down!', [
    // en fila vistos desde la cámara: nadie tapa la cara de nadie
    act('oficial', 5.55, 1.9, 'asustarse', 'shock', 1, EN),
    act('m1', 4.55, 1.6, 'asustarse', 'scared', 1, EN),
    act('m2', 4.15, 2.35, 'asustarse', 'shock', 1, EN),
    act('m3', 3.1, 1.85, 'asustarse', 'scared', 1, EN),
  ], [
    c(E.s10, [12.4, 7.0, 13.4], [5.9, 2.5, 0.9], 50),
    c(E.s11 - 1, [11.7, 6.6, 12.5], [6.0, 2.5, 0.9], 50),
  ], { beat: 'rompe' }),
  // ------------------------------------------------------------------ S11 · ni roca, ni turistas, ni dinero
  toma('S11a', E.s11, di('no', 1) - 2, 'treen', 0, 'No rock,', [
    act('t1', -1.4, 1.5, 'empujar', 'confused', 1, { ...EN, paso: 0.5, cambios: [{ f: E.s11 + 9, expr: 'shock', accion: 'caer' }] }),
  ], [c(E.s11, [-1.6, 3.75, 7.6], [-1.5, 3.45, 1], 46), c(di('no', 1) - 3, [-1.7, 3.7, 6.9], [-1.65, 3.35, 1], 46)], { beat: 'consecuencia' }),
  toma('S11b', di('no', 1) - 2, di('no', 2) - 2, 'treen', 0, 'no tourists,', [
    act('tendera', pu([0.62, 0, 0.98])[0], pu([0.62, 0, 0.98])[2], 'quieto', 'sad', -1, { alzado: pu([0, 0, 0])[1] }),
  ], [c(di('no', 1) - 2, pu([0.5, 2.3, 8.2]), pu([0.0, 1.7, 0.2]), 46), c(di('no', 2) - 3, pu([0.4, 2.2, 7.6]), pu([0.0, 1.7, 0.2]), 46)], { beat: 'consecuencia' }),
  toma('S11c', di('no', 2) - 2, E.s12, 'treen', 0, 'no money!', [
    act('tendera', pu([0.18, 0, 0.72])[0], pu([0.18, 0, 0.72])[2], 'llorar', 'cry', -1, { alzado: pu([0, 0, 0])[1] }),
  ], [c(di('no', 2) - 2, pu([-0.24, 1.66, 3.9]), pu([-0.16, 1.44, 0.2]), 42), c(E.s12 - 1, pu([-0.28, 1.62, 3.3]), pu([-0.18, 1.48, 0.2]), 42)], { beat: 'consecuencia' }),
  // ------------------------------------------------------------------ S12, S13 · la carta y el almirante
  toma('S12', E.s12, E.s13, 'callepueblo', 0, 'The furious village wrote to the navy:', [
    ...(['tendera', 'pescador', 'viuda', 'molinero'] as const).map((id, i) => { const x = -1.42 + 0.95 * i; return act(id, x, 0.2, 'alzar', (['furious', 'shout', 'furious', 'angry'] as const)[i], 0, {
      escala: 1, paso: 0.4, manos: llaves(E.s12, E.s13, (f) => ({ f, l: bordeCarta(f, x - 0.24), r: bordeCarta(f, x + 0.24) })), cambios: [{ f: di('village') + i * 3, expr: (['shout', 'furious', 'shout', 'furious'] as const)[i] }, { f: di('navy', 1) + 2 + i, expr: 'evil' }] }); }),
  ], [
    c(E.s12, [0.9, 1.35, 10.6], [0.05, 2.75, 0], 50),
    c(di('wrote'), [0.35, 1.7, 9.2], [0.0, 2.85, 0], 50),
    c(E.s13 - 1, [0.1, 1.95, 7.9], [0.0, 2.92, 0], 50),
  ], { beat: 'consecuencia' }),
  toma('S13', E.s13, s13b, 'almirantazgo', 0, 'he puts it back…', [
    act('almirante', MESA.x + 0.05, MESA.z - 0.72, 'dedo', 'furious', -1, { escala: 1.18, lleva: 'carta', cambios: [{ f: di('back') - 4, expr: 'shout' }] }),
    act('oficial', -0.78, 0.75, 'encogerse', 'nervous', 0, { escala: 0.86, globo: 'sudor', globoF: E.s13 - 14, cambios: [{ f: di('back'), expr: 'scared' }] }),
  ], [
    c(E.s13, [-0.75, 1.3, 5.8], [-0.12, 1.85, -1.0], 50),
    c(s13b - 1, [-0.68, 1.35, 5.2], [-0.14, 1.8, -1.0], 50),
  ], { beat: 'consecuencia' }),
  toma('S13b', s13b, E.s14, 'barco', 1, 'or you fire him!', [
    act('oficial', CANON[0], CANON[1], 'quieto', 'scared', 0, { alzado: 0.92, globo: 'sudor', globoF: s13b - 12, ruta: [{ f: s13b, x: CANON[0], z: CANON[1], alzado: 0.92 }, { f: G.fuego, x: CANON[0], z: CANON[1], alzado: 0.92, recto: true }, { f: G.fuego + 12, x: CANON[0] - 0.9, z: -2.5, alzado: 17, recto: true }], hasta: G.fuego + 13, cambios: [{ f: di('or') + 5, expr: 'cry' }, { f: G.fuego, expr: 'shout', accion: 'celebrar' }] }),
    act('almirante', 1.12, 0.55, 'empujar', 'evil', -1, { escala: 1.08, paso: 0, manos: llaves(s13b, E.s14, (f) => {
      const u = Math.max(0, Math.min(1, (f - G.fuego - 6) / 5)), r: V3 = [1.44 + 0.22 * u + 0.09 * u * Math.sin((f - G.fuego) * 0.75), 0.80 + 1.02 * u, 0.62];
      return { f, l: botafuego(f).mano, r };
    }), cambios: [{ f: G.fuego, expr: 'laugh' }, { f: G.fuego + 10, expr: 'grin' }] }),
  ], [
    c(s13b, [0.55, 2.35, 7.6], [0.32, 1.9, 0.2], 50),
    c(G.fuego, [0.45, 2.25, 7.0], [0.30, 1.95, 0.2], 50),
    c(G.fuego + 7, [0.35, 2.0, 7.4], [0.1, 3.3, 0], 54, S),
    c(E.s14 - 1, [0.3, 1.95, 7.6], [0.05, 3.5, 0], 54),
  ], { golpes: [G.fuego], efectos: [
    nube(G.fuego, [CANON[0], 1.95, CANON[1] + 0.3], [-2.6, 1.6, 0.8], 0.9, 41), nube(G.fuego, [CANON[0], 1.95, CANON[1] + 0.3], [2.4, 1.8, 0.8], 0.9, 42), nube(G.fuego, [CANON[0], 2.1, CANON[1] + 0.2], [0.2, 3.6, 0.6], 1.1, 43),
    nube(G.fuego + 2, [CANON[0] - 0.2, 2.4, CANON[1]], [-1.0, 4.4, 0.2], 0.9, 44), nube(G.fuego + 3, [CANON[0] - 0.3, 3.2, CANON[1]], [0.6, 5.0, 0], 0.8, 45),
  ], beat: 'consecuencia' }),
  // ------------------------------------------------------------------ S14 · ¿cómo se levanta?
  toma('S14', E.s14, E.s15, 'treen', 0, 'So how do you lift an eighty-ton rock?', [
    act('oficial', 6.5, 2.35, 'empujar', 'agony', 1, { alzado: 0.84, paso: 1, manos: [{ f: E.s14, r: [7.55, 2.05, 1.9] }], globo: 'sudor', globoF: E.s14 - 10, cambios: [{ f: di('eightyton'), expr: 'confused', accion: 'encogerse', mira: 0 }] }),
  ], [
    c(E.s14, [5.3, 2.75, 9.6], [7.3, 2.4, 0.8], 48),
    c(E.s15 - 1, [5.75, 2.45, 7.8], [7.3, 2.25, 0.8], 48),
  ], { beat: 'explicacion' }),
  // ------------------------------------------------------------------ S15 · grúas, cadenas y sesenta hombres
  toma('S15', E.s15, s15d, 'treen', 1, 'With giant', [
    act('oficial', -0.9, 3.0, 'celebrar', 'determined', 0, { ...EN, cambios: [{ f: G.gruas[0], expr: 'wow' }] }),
  ], [
    c(E.s15, [-0.4, 3.2, 23.4], [-1.9, 7.6, 0], 54),
    c(s15d - 1, [-0.2, 3.2, 22.4], [-1.8, 7.6, 0], 54),
  ], { golpes: [G.gruas[0]], efectos: [nube(G.gruas[0], [-4.9, 2.9, 3.0], [-1.6, 1.0, 1.0], 1.1, 6), nube(G.gruas[0], [-4.6, 2.9, 3.0], [1.8, 1.0, 1.0], 1.0, 7)], beat: 'explicacion' }),
  toma('S15d', s15d, s15c, 'treen', 1, 'cranes,', [], [
    c(s15d, [8.6, 3.0, 23.2], [9.9, 7.4, 0], 54),
    c(s15c - 1, [8.5, 3.0, 21.9], [9.8, 7.4, 0], 54),
  ], { golpes: [G.gruas[1]], efectos: [nube(G.gruas[1], [13.7, 1.9, 2.3], [-1.8, 1.0, 1.0], 1.1, 8), nube(G.gruas[1], [13.9, 1.9, 2.3], [1.8, 1.0, 1.0], 1.1, 9)], beat: 'explicacion' }),
  toma('S15c', s15c, E.s15b, 'treen', 1, 'chains, and', [
    act('oficial', 5.0, 2.5, 'dedo', 'evil', 1, { ...EN }),
  ], [
    c(s15c, [4.2, 3.5, 10.8], [6.75, 2.8, 0.5], 50),
    c(E.s15b - 1, [4.5, 3.4, 9.9], [6.7, 2.8, 0.5], 50),
  ], { beat: 'explicacion' }),
  toma('S15b', E.s15b, E.s16, 'treen', 1, 'sixty men!', [], [
    c(E.s15b, [3.9, 7.0, 26.5], [3.9, 1.7, 10.6], 50),
    c(E.s16 - 1, [3.9, 6.2, 24.6], [3.9, 1.6, 10.6], 50),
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
    c(E.s17, [5.2, 2.6, 18.6], [5.6, 4.9, 0], 56),
    c(G.sube[1] - 4, [2.4, 3.0, 18.0], [1.9, 5.6, 0], 56, L),
    c(E.s18 - 1, [2.1, 3.0, 17.2], [1.6, 5.4, 0], 56),
  ], { golpes: [G.sube[1]], efectos: [nube(G.sube[1], [-2.0, 2.9, 2.2], [-2.4, 0.9, 0.8], 1.1, 10), nube(G.sube[1], [2.0, 2.9, 2.2], [2.4, 0.9, 0.8], 1.1, 11)], beat: 'remate' }),
  // ------------------------------------------------------------------ S18 · ¿se sigue moviendo?
  toma('S18a', E.s18, di('a', 2) - 2, 'treen', 1, 'Does it still rock?', [
    act('oficial', -3.06, 1.18, 'empujar', 'agony', 1, { ...EN, paso: 1.2, manos: manoIzq(E.s18, E.s19), globo: 'sudor', globoF: E.s18 - 20 }),
  ], [
    c(E.s18, [-4.9, 3.3, 7.0], [-2.0, 4.3, 0.6], 50),
    c(di('a', 2) - 3, [-4.6, 3.3, 6.2], [-2.1, 4.2, 0.7], 50),
  ], { beat: 'remate' }),
  toma('S18b', di('a', 2) - 2, E.s19, 'treen', 1, 'A little.', [
    act('oficial', 0, 0, 'celebrar', 'laugh', 0, { ruta: llaves(di('a', 2) - 2, E.s19, (f) => { const p = enRoca(f, CIMA); return { f, x: p[0], z: p[2], alzado: p[1], recto: true }; }) }),
  ], [
    c(di('a', 2) - 2, [0.9, 8.3, -6.2], [-0.1, 6.95, 3], 52),
    c(E.s19 - 1, [0.7, 8.6, -7.2], [-0.1, 6.9, 3], 52),
  ], { beat: 'remate' }),
  // ------------------------------------------------------------------ S19 · la cadena y el candado
  toma('S19', E.s19, E.s20, 'treen', 1, 'And just in case, they locked it up with a chain and a padlock!', [
    act('oficial', -1.55, 3.05, 'quieto', 'relief', 1, { ...EN, cambios: [{ f: di('locked'), expr: 'stern' }, { f: G.candado, expr: 'proud', accion: 'cruzar' }] }),
  ], [
    c(E.s19, [0.3, 4.0, 12.6], [-0.2, 4.6, 0.4], 50),
    c(di('locked'), [0.0, 4.0, 10.8], [-0.3, 4.4, 0.8], 50),
    c(G.candado - 8, [-0.5, 3.85, 8.6], [-0.65, 4.0, 1.6], 47, L),
    c(E.s20 - 1, [-0.55, 3.8, 7.9], [-0.68, 3.95, 1.6], 47),
  ], { golpes: [G.candado], efectos: [{ tipo: 'golpe', f: G.candado, pos: [0, Y + 1.0, 3.0] }], beat: 'remate' }),
  // ------------------------------------------------------------------ S20 · la factura (pub)
  toma('S20', E.s20, E.s21, 'pubtreen', 0, 'His bill still hangs in the village pub!', [
    act('tabernera', 1.45, -1.55, 'ofrecer', 'smile', -1, { cambios: [{ f: G.cuenta + 8, expr: 'grin' }, { f: G.cuenta + 30, expr: 'laugh', accion: 'encogerse' }] }),
  ], [
    c(E.s20, [0.95, 1.75, 4.9], [0.3, 1.55, -2.2], 52),
    c(G.cuenta + 26, [0.75, 1.62, 3.9], [0.4, 1.45, -2.2], 52),
    c(di('pub'), [0.78, 1.68, 3.3], [0.56, 1.62, -2.3], 50),
    c(E.s21 - 1, [0.42, 1.92, 0.75], [0.36, 1.92, -2.35], 46, L),
  ], { beat: 'remate' }),
  // ------------------------------------------------------------------ S21, S22 · hoy
  toma('S21', E.s21, E.s22, 'treen', 2, 'And you can still visit the rock today.', [
    act('guarda', -0.1, 3.1, 'saludar', 'smile', 0, EN),
  ], [
    c(E.s21, [-7.5, 6.2, 17.5], [0.2, 4.0, 0], 50),
    c(E.s22 - 1, [-4.6, 5.0, 14.6], [0.4, 4.2, 0], 50),
  ], { beat: 'remate' }),
  toma('S22', E.s22, T, 'treen', 2, "Just… don't bring grandma!", [
    act('guarda', -0.1, 3.1, 'cruzar', 'stern', 0, { ...EN, cambios: [{ f: G.abuela + 7, mira: -1, expr: 'confused' }, { f: G.empuja + 6, expr: 'shock', accion: 'asustarse', mira: -1 }] }),
    act('abuelahoy', -3.06, 1.18, 'saludar', 'grin', 1, { ...EN, desde: G.abuela, ruta: [{ f: G.abuela, x: -4.6, z: 1.2, alzado: Y }, { f: G.abuela + 8, x: -3.06, z: 1.18, alzado: Y }, { f: T, x: -3.06, z: 1.18, alzado: Y }], manos: manoIzq(G.empuja, T), cambios: [{ f: G.empuja - 2, accion: 'empujar', expr: 'evil' }] }),
  ], [
    c(E.s22, [-0.45, 3.8, 8.3], [-0.5, 3.7, 2.8], 46),
    c(G.abuela - 2, [-0.55, 3.8, 7.9], [-0.55, 3.7, 2.8], 46),
    c(G.abuela + 9, [-1.5, 3.9, 11.4], [-1.05, 4.15, 1.0], 50, S),
    c(T - 1, [-1.4, 3.9, 10.3], [-1.05, 4.15, 1.0], 50),
  ], { golpes: [G.empuja + 4], beat: 'remate' }),
];
/** los tres marineros, cada uno con su barra: preparados (0) o empujando (1) */
function marineros(a: number, b: number, k: number): ActorToma[] {
  return ['m1', 'm2', 'm3'].map((id, i) => {
    const z = PALANCAS[2 - i] + 0.14, x0 = -4.55 + 0.1 * (i % 2);
    return act(id, x0, z, 'empujar', k ? 'agony' : 'determined', 1, {
      ...EN, paso: k ? 1 : 0, ...(k ? {} : { ruta: llaves(a, b, (f) => ({ f, x: x0 - metePalanca(f, 2 - i), z, alzado: Y, recto: true })) }), manos: llaves(a, b, (f) => ({ f, l: enPalanca(f, 2 - i, 2.72), r: enPalanca(f, 2 - i, 2.34) })),
      cambios: k ? ([{ f: G.heave, expr: 'shout' }, { f: G.heave + 9, expr: 'shock' }] as const).filter((q) => q.f >= a && q.f < b) : [{ f: CLANC[i] + 1, expr: i === 1 ? 'grin' : 'evil' }],
    });
  });
}
void fin; void CARTA;
