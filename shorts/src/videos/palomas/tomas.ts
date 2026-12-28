// Lista de tomas del vídeo de las palomas del tren bala (vídeo 20). Los cuadros salen de la voz (tiempos.ts), así que al cambiar la voz las
// tomas, la bandada, el tren y las luces se vuelven a colocar solos. Se convierte en proyecto.json con herramientas/plan_manual.ts.
import type { ActorToma, ClaveCam, Efecto, Toma, V3 } from '../../motor/tipos';
import type { AdornosPaloma } from '../../motor/paloma';
import { PERSONAJES as P } from './personajes';
import { BANDEJA20, CARTONES20, CRONO20, PLATOS20, E, G, TOTAL as T, brinco20, carrera20, di, entre, fin } from './tiempos';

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
/** llaves cada `d` cuadros de a hasta b */
const llaves = <K,>(a: number, b: number, f: (f: number) => K, d = 1): K[] => Array.from({ length: Math.ceil((b - a) / d) + 1 }, (_, i) => f(Math.min(b, a + i * d)));
const OCHO = ['p1', 'p2', 'p3', 'p4'] as const;
/** las cuatro tramposas en el cielo: dónde se paran delante del cartel [quién, x, z, altura, cara] */
const TRAMPOSAS = [['p1', 0.18, 1.0, 0.02, 'determined'], ['p2', 1.18, 0.8, 0.22, 'grin'], ['p3', 0.34, 1.15, -0.78, 'smile'], ['p4', 1.26, 1.05, -0.62, 'determined']] as const;
const PILOTO: AdornosPaloma = { gafas: 'vuelo', bufanda: '#ff3d3d', viento: 1 };

/** S01: las nubes que cruzan por delante a toda velocidad y tapan el cartón: con el objetivo largo parece que vuela de verdad */
const corriente = (a: number, b: number): Efecto[] => Array.from({ length: Math.ceil((b - a) / 2) }, (_, i) => nube(a + i * 2, [1.46, 0.905 + 0.022 * ((i * 7) % 3), -0.42], [-4, 0, 0], 0.24 + 0.03 * ((i * 5) % 3), i + 3));
/** el vapor de los fideos, que el ventilador convierte en nubes delante del cartón */
const vapor = (a: number, b: number): Efecto[] => Array.from({ length: Math.ceil((b - a) / 5) }, (_, i) => nube(a + i * 5, [1.15, 0.83 + 0.03 * (i % 3), -0.46 + 0.03 * (i % 2)], [-1.15, 0.45, 0.05], 0.15, i + 3));

/** hasta dónde sale cada paloma de su cartón: por encima de las cabezas, en zigzag */
const SALE20 = [[-0.20, 1.86], [0.33, 2.16], [0.82, 1.90], [1.32, 2.18]] as const;

export const TOMAS: Toma[] = [
  // ------------------------------------------------------------------ S01, S02 · el gancho: la paloma más rápida del mundo
  toma('S01', E.s01, E.s02, 'tren20', 0, 'This pigeon is doing a hundred and eighty miles an hour!', [
    act('p1', 0.95, -0.62, 'sentado', 'determined', 1, { alzado: 0.74, ...ad(PILOTO), cambios: [{ f: di('pigeon') + 4, expr: 'scared' }, { f: di('hundred') + 2, expr: 'determined' }, { f: di('miles') + 2, expr: 'wow' }] }),
  ], [
    // desde el pasillo y con el objetivo largo: solo se ven la paloma, las nubes y el campo a toda velocidad (ni cartón ni ventanilla)
    c(E.s01, [1.10, 1.216, 2.60], [1.036, 1.216, -0.62], 11.6),
    c(di('hundred') - 2, [1.10, 1.212, 2.60], [1.034, 1.212, -0.62], 10.8),
    c(E.s02 - 1, [1.10, 1.206, 2.60], [1.032, 1.206, -0.62], 9.7),
  ], { lineas: [{ f: 0, d: 26 }, { f: di('hundred') - 1, d: 40 }], efectos: corriente(E.s01 - 12, E.s02), beat: 'gancho' }),
  toma('S02', E.s02, E.s03, 'tren20', 0, "And no… it isn't even flapping!", [
    act('p1', 0.95, -0.62, 'sentado', 'determined', 1, { alzado: 0.74, ...ad(PILOTO), cambios: [{ f: di('flapping') - 2, expr: 'nervous', mira: 0 }] }),
    act('dueno', 1.98, -0.50, 'sentado', 'whistle', -1, { asiento: 0.47, alzado: 0.0, lleva: 'cafe', cambios: [{ f: di('even') - 2, expr: 'grin' }, { f: di('flapping') + 4, expr: 'smile_closed' }] }),
  ], [
    // y el zoom se abre de golpe: va sentada en un cartón de leche, con un ventilador y unos fideos
    c(E.s02, [1.10, 1.206, 2.60], [1.032, 1.206, -0.62], 9.6),
    c(E.s02 + 18, [1.52, 1.32, 2.82], [1.52, 1.12, -0.60], 51, L),
    c(E.s03 - 1, [1.53, 1.34, 2.98], [1.53, 1.11, -0.60], 51),
  ], { efectos: [...corriente(E.s02 - 18, E.s02 + 3), ...vapor(E.s02 + 2, E.s03)], entrada: 'continua', beat: 'gancho' }),
  // ------------------------------------------------------------------ S03–S06 · la carrera y sus reglas
  toma('S03', E.s03, E.s04, 'azotea20', 0, 'Say you want to win a pigeon race to Shanghai.', [
    act('dueno', 0.27, 0.55, 'jarras', 'determined', 1, { cambios: [{ f: di('win'), accion: 'celebrar', expr: 'grin' }, { f: di('race') + 6, accion: 'jarras', expr: 'smile' }] }),
    // en la tabla de aterrizaje del palomar, a la altura de su mano
    act('p1', -0.70, -0.70, 'quieto', 'smile', 1, { alzado: 0.945, escala: 1.35, cambios: [{ f: di('win') + 3, accion: 'celebrar', expr: 'laugh' }, { f: di('race') + 6, accion: 'quieto', expr: 'smile' }] }),
    act('rival2', 2.44, -0.55, 'hablar', 'determined', -1, { cambios: [{ f: di('win') + 6, expr: 'angry' }] }),
    act('rival1', -3.4, 0.0, 'saludar', 'smile', 1),
  ], [
    // primero la pancarta entera con la ciudad detrás; luego baja al dueño
    c(E.s03, [0.95, 2.45, 5.0], [1.42, 3.05, -4.5], 57),
    c(di('win') - 2, [0.16, 1.18, 3.42], [0.10, 1.58, -0.6], 54, L),
    c(E.s04 - 1, [0.0, 1.12, 3.12], [0.0, 1.52, -0.6], 54),
  ], { beat: 'lugar' }),
  toma('S04', E.s04, E.s05, 'azotea20', 1, 'The prize? About a hundred and fifty thousand dollars!', [
    act('dueno', -0.64, 1.10, 'pensar', 'think', 1, { cambios: [{ f: G.premio + 1, accion: 'asustarse', expr: 'shock' }, { f: G.premio + 12, accion: 'celebrar', expr: 'love' }] }),
    act('p1', 0.68, 1.30, 'quieto', 'neutral', -1, { escala: 1.25, cambios: [{ f: G.premio + 2, accion: 'asustarse', expr: 'shock' }, { f: G.premio + 14, accion: 'celebrar', expr: 'love' }] }),
  ], [
    c(E.s04, [-0.42, 1.52, 3.45], [-0.46, 1.40, -0.3], 48),
    c(G.premio, [-0.26, 1.36, 3.75], [-0.24, 1.38, -0.5], 50),
    c(G.premio + 14, [0.02, 1.0, 5.20], [0.0, 1.46, -0.6], 52, S),
    c(E.s05 - 1, [0.04, 1.02, 5.02], [0.0, 1.48, -0.6], 52),
  ], { golpes: [G.premio + 3], cifra: { texto: '$150,000', f: G.premio + 2 }, beat: 'escalada' }),
  toma('S05', E.s05, E.s05b, 'campo20', 0, 'The rules are simple:', [
    act('arbitro', 1.75, 0.55, 'senalar', 'whistle', 1, { cambios: [{ f: G.silba, expr: 'whistle' }, { f: di('simple') + 6, expr: 'stern' }] }),
  ], [
    c(E.s05, [2.35, 1.52, 4.25], [2.28, 1.66, -0.6], 50),
    c(E.s05b - 1, [2.28, 1.52, 4.05], [2.22, 1.68, -0.6], 50),
  ], { golpes: [G.silba + 1], beat: 'escalada' }),
  toma('S05b', E.s05b, E.s06, 'campo20', 0, 'they let the birds go over four hundred miles away…', [
    act('arbitro', 1.75, 0.55, 'senalar', 'shout', 1, { cambios: [{ f: di('go') + 4, expr: 'stern' }] }),
    // subida en el cartel de la distancia: se asoma a leerlo y se le cae el alma a los pies
    act('p1', -4.60, -0.86, 'quieto', 'smile', 1, { alzado: 2.19, escala: 1.45, cambios: [{ f: di('miles', 1) - 3, accion: 'asustarse', expr: 'shock' }, { f: di('away') + 3, accion: 'quieto', expr: 'nervous' }] }),
  ], [
    c(E.s05b, [2.27, 1.52, 4.05], [2.20, 1.68, -0.6], 50),
    c(di('go') - 5, [-0.10, 1.85, 6.1], [-0.40, 1.78, -2.6], 54, L),
    c(di('miles', 1) - 1, [-4.18, 1.82, 4.45], [-4.56, 1.94, -0.84], 50, L),
    c(E.s06 - 1, [-4.30, 1.87, 4.10], [-4.60, 1.99, -0.84], 50),
  ], { entrada: 'continua', beat: 'escalada' }),
  toma('S06', E.s06, E.s07, 'azotea20', 0, 'and the fastest one home wins.', [
    act('p2', 0.6, -0.55, 'correr', 'determined', -1, { ruta: vuelo([E.s06, 1.9, -0.45, 2.7], [G.campana - 6, -0.95, -0.62, 1.42], [G.campana, -1.47, -0.70, 0.93], [E.s07, -1.47, -0.70, 0.93]), cambios: [{ f: G.campana, accion: 'celebrar', expr: 'laugh' }] }),
    act('rival2', -0.30, -0.25, 'mirar', 'nervous', 1, { cambios: [{ f: G.campana + 1, accion: 'celebrar', expr: 'laugh', mira: -1 }] }),
  ], [
    // al final caben los dos: la paloma en su puerta y el dueño con los brazos en alto
    c(E.s06, [-0.45, 1.75, 3.2], [-0.50, 1.85, -1.0], 50),
    c(G.campana, [-0.76, 1.44, 3.20], [-0.80, 1.44, -1.0], 51, L),
    c(E.s07 - 1, [-0.78, 1.42, 3.04], [-0.80, 1.42, -1.0], 51),
  ], { golpes: [G.campana + 1], beat: 'escalada' }),
  // ------------------------------------------------------------------ S07, S08 · la trampa: dos casas
  toma('S07', E.s07, E.s08, 'azotea20', 3, 'But what if your pigeons… had two homes?', [
    // la idea es de los dos: la bombilla (3D, en el mundo) sale al lado de la paloma, que está subida en su sombrero
    act('dueno', 0.55, 0.75, 'pensar', 'think', -1, { cambios: [{ f: di('pigeons', 0) + 2, mira: 1 }, { f: G.idea, accion: 'dos', expr: 'evil', mira: 0 }] }),
    act('p1', 0.55, 0.70, 'quieto', 'think', 1, { alzado: 1.80, escala: 0.80, cambios: [{ f: di('pigeons', 0) + 6, expr: 'neutral' }, { f: G.idea + 2, accion: 'celebrar', expr: 'evil' }] }),
  ], [
    c(E.s07, [0.38, 1.72, 3.95], [0.52, 1.66, 0.5], 46),
    c(E.s08 - 1, [0.50, 1.64, 3.60], [0.53, 1.70, 0.5], 46),
  ], { golpes: [G.idea + 1], beat: 'giro' }),
  toma('S08', E.s08, E.s08b, 'azotea20', 3, 'One in Shanghai…', [
    act('dueno', -0.05, -0.10, 'presentar', 'grin', -1),
    act('p1', -0.89, -0.70, 'quieto', 'smile', 1, { alzado: 0.93 }),
    act('p3', -1.47, -0.70, 'quieto', 'grin', 1, { alzado: 0.93 }),
  ], [
    c(E.s08, [-0.62, 1.50, 3.85], [-0.70, 1.52, -1.2], 53),
    c(E.s08b - 1, [-0.64, 1.48, 3.60], [-0.70, 1.50, -1.2], 53),
  ], { beat: 'giro' }),
  toma('S08b', E.s08b, E.s09, 'campo20', 0, 'and a secret one, right next to the starting line!', [
    act('arbitro', 1.75, 0.35, 'mirar', 'bored', -1),
    act('dueno', 5.05, -0.95, 'puntillas', 'evil', 1, { desde: G.barrido, cambios: [{ f: di('starting') - 2, accion: 'dedo', expr: 'grin', mira: 0 }] }),
    act('p1', 6.32, -0.86, 'quieto', 'smile', -1, { alzado: 1.10, escala: 0.8, desde: G.barrido, cambios: [{ f: di('line') - 2, expr: 'evil' }] }),
  ], [
    c(E.s08b, [2.28, 1.55, 4.45], [2.18, 1.62, -1.5], 50),
    c(G.barrido, [2.42, 1.55, 4.35], [2.34, 1.60, -1.5], 50),
    c(G.barrido + 11, [5.55, 1.38, 3.75], [5.80, 1.30, -1.5], 54, S),
    c(E.s09 - 1, [5.66, 1.34, 3.40], [5.86, 1.28, -1.5], 54),
  ], { beat: 'giro' }),
  // ------------------------------------------------------------------ S09 · la estampida y la cena
  toma('S09', E.s09, E.s09b, 'campo20', 0, 'The cages open!', [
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
    ...OCHO.map((p, i) => act(p, PLATOS20[i], 0.34, 'comer', (['laugh', 'smile_closed', 'lick', 'grin'] as const)[i], 1, { alzado: 0.46, ...ad({ servilleta: true }), cambios: [{ f: G.cena + 2 + 2 * i, accion: 'celebrar', expr: 'laugh' }] })),
    act('dueno', 6.95, -0.75, 'presentar', 'grin', -1, { hastaX: 6.25, lleva: 'bandejab', cambios: [{ f: G.cena, accion: 'ofrecer', expr: 'smile_closed' }] }),
  ], [
    c(E.s09d, [5.85, 1.66, 5.0], [5.98, 1.10, -0.4], 48),
    c(E.s10 - 1, [5.97, 1.40, 4.35], [6.00, 1.04, -0.4], 48),
  ], { beat: 'climax' }),
  // ------------------------------------------------------------------ S10, S11 · los cartones y el tren
  toma('S10', E.s10, E.s10b, 'campo20', 1, 'You stuff them into milk cartons…', [
    ...OCHO.map((p, i) => act(p, PLATOS20[i], 0.30, 'sentado', (['smile', 'nervous', 'laugh', 'scared'] as const)[i], 1, { alzado: 0.46, escala: i === 3 ? 1.25 : 1, ...(i === 3 ? { cambios: G.embute.map((f) => ({ f, expr: 'pained' as const })) } : {}) })),
    act('dueno', 6.74, -0.35, 'empujar', 'determined', 0, { manos: [{ f: E.s10, l: [6.52, 1.42, 0.28], r: [6.90, 1.42, 0.28] }, ...G.embute.flatMap((f) => [{ f: f - 4, l: [6.52, 1.46, 0.28] as V3, r: [6.90, 1.46, 0.28] as V3 }, { f, l: [6.54, 1.14, 0.28] as V3, r: [6.88, 1.14, 0.28] as V3 }])], cambios: [{ f: G.embute[0], expr: 'pained' }, { f: G.embute[2], expr: 'grin' }] }),
  ], [
    c(E.s10, [5.92, 1.38, 4.35], [6.02, 1.08, 0], 48),
    c(E.s10b - 1, [6.22, 1.32, 3.70], [6.28, 1.08, 0], 48),
  ], { golpes: G.embute.map((f) => f + 1), beat: 'climax' }),
  toma('S10b', E.s10b, E.s11, 'anden20', 0, 'and jump on the bullet train!', [
    // corre con la bandeja de los cuatro cartones, salta y cae justo dentro; la hoja se cierra delante de su cara
    act('dueno', -1.30, 1.10, 'empujar', 'scared', 1, {
      paso: 1.6, ruta: llaves(E.s10b, E.s11, (f) => { const q = carrera20(f); return { f, x: q[0], z: q[2], alzado: q[1], recto: true }; }, 1),
      manos: llaves(E.s10b, E.s11, (f) => { const [x, y, z] = carrera20(f); return { f, l: [x - 0.36, y + BANDEJA20.y, z + 0.06] as V3, r: [x + 0.36, y + BANDEJA20.y, z + 0.06] as V3 }; }, 1),
      cambios: [{ f: G.salta, expr: 'shout' }, { f: G.salta + 11, accion: 'alzar', expr: 'relief_open', mira: 0 }, { f: G.cierra, expr: 'shock' }, { f: G.cierra + 6, expr: 'grin' }],
    }),
    ...OCHO.map((p, i) => act(p, -1.30 + BANDEJA20.x[i], 1.20, 'sentado', (['scared', 'laugh', 'shock', 'nervous'] as const)[i], i < 2 ? 1 : -1, {
      escala: 0.74, ruta: llaves(E.s10b, E.s11, (f) => { const q = carrera20(f); return { f, x: q[0] + BANDEJA20.x[i], z: q[2] + BANDEJA20.z + 0.02, alzado: q[1] + BANDEJA20.y + brinco20(i, f), recto: true }; }, 1),
      cambios: [{ f: G.salta + 1, expr: (['shock', 'scared', 'laugh', 'shock'] as const)[i] }, { f: G.salta + 16, expr: (['relief', 'laugh', 'dazed', 'relief'] as const)[i] }],
    })),
  ], [
    c(E.s10b, [-0.62, 1.10, 3.95], [-0.50, 1.24, -0.4], 53),
    c(G.salta + 12, [1.14, 1.14, 3.62], [1.27, 1.34, -0.4], 53, L),
    c(E.s11 - 1, [1.36, 1.18, 3.48], [1.52, 1.36, -0.4], 53),
  ], { golpes: [G.salta + 11, G.cierra + 1], lineas: [{ f: G.salta, d: 12 }], efectos: [{ tipo: 'polvo', f: G.salta, pos: [-0.35, 0.02, 0.8], tam: 0.4, sem: 5 }], beat: 'climax' }),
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
    c(E.s11b, [0.93, 1.36, 2.00], [0.93, 1.17, -0.7], 46),
    c(di('window') - 3, [0.94, 1.36, 1.90], [0.94, 1.17, -0.7], 46),
    c(di('window') + 9, [1.46, 1.36, 3.46], [1.46, 1.12, -0.6], 52, L),
    c(E.s12 - 1, [1.46, 1.35, 3.54], [1.46, 1.11, -0.6], 52),
  ], { beat: 'climax' }),
  // ------------------------------------------------------------------ S12 · los corchos
  toma('S12', E.s12, E.s12b, 'azotea20', 2, 'In Shanghai, you open the cartons.', [
    // los cuatro cartones (3D, en el mundo) tiemblan encima de la mesa y de cada uno asoman dos ojos
    act('dueno', 0.06, -0.60, 'presentar', 'nervous', 1, { globo: 'sudor', globoF: di('open', 1), cambios: [{ f: di('open', 1), accion: 'frotar', expr: 'evil', mira: 0 }] }),
    act('arbitro', 1.09, -0.62, 'mirar', 'bored', -1, { cambios: [{ f: di('cartons', 1) - 2, expr: 'confused' }] }),
  ], [
    c(E.s12, [0.30, 1.80, 3.45], [0.55, 1.62, -1.0], 55),
    c(di('open', 1) - 2, [0.50, 1.44, 3.20], [0.55, 1.26, -0.2], 54, L),
    c(E.s12b - 1, [0.55, 1.40, 3.00], [0.56, 1.22, -0.2], 54),
  ], { beat: 'giro' }),
  toma('S12b', E.s12b, E.s13, 'azotea20', 2, 'First! Second! Third! And fourth!', [
    ...OCHO.map((p, i) => act(p, CARTONES20[i], 0.16, 'correr', 'laugh', i % 2 ? -1 : 1, { alzado: 0.80, desde: G.corcho[i], ruta: vuelo([G.corcho[i], CARTONES20[i], 0.16, 0.80], [G.corcho[i] + 6, SALE20[i][0], 0.22, SALE20[i][1] + 0.26], [G.corcho[i] + 13, SALE20[i][0], 0.24, SALE20[i][1]], [E.s13, SALE20[i][0], 0.24, SALE20[i][1] + 0.05]) })),
    act('dueno', 0.06, -0.60, 'alzar', 'grin', 0, { cambios: [{ f: G.corcho[1], expr: 'laugh' }, { f: G.corcho[3] + 4, expr: 'evil' }] }),
    act('arbitro', 1.09, -0.62, 'mirar', 'neutral', -1, { cambios: [{ f: G.corcho[0] + 2, expr: 'wow' }, { f: G.corcho[1] + 2, expr: 'shock' }, { f: G.corcho[2] + 2, accion: 'asustarse', expr: 'shock' }, { f: G.corcho[3] + 2, expr: 'dazed' }] }),
  ], [
    c(E.s12b, [0.52, 1.34, 3.35], [0.55, 1.45, -0.2], 55),
    c(E.s13 - 1, [0.58, 1.18, 3.95], [0.56, 1.56, -0.2], 55),
  ], { golpes: G.corcho.map((f) => f + 1), efectos: G.corcho.flatMap((f, i) => [nube(f, [CARTONES20[i], 1.18, 0.25], [-0.35, 0.7, 0.5], 0.18, i * 3), nube(f, [CARTONES20[i] + 0.06, 1.18, 0.25], [0.35, 0.8, 0.5], 0.18, i * 3 + 1), { tipo: 'pluma' as const, f: f + 1, pos: [CARTONES20[i], 1.25, 0.3] as V3, vel: [i % 2 ? 0.7 : -0.7, 1.3, 0.2] as V3, tam: 0.14, sem: 31 + i }]), beat: 'climax' }),
  // ------------------------------------------------------------------ S13, S14 · las cuentas
  toma('S13', E.s13, E.s13b, 'azotea20', 3, 'There was just one problem:', [
    act('arbitro', 0.55, 0.75, 'pensar', 'confused', -1, { cambios: [{ f: di('problem') - 2, accion: 'cruzar', expr: 'stern', mira: 0 }] }),
  ], [
    c(E.s13, [0.35, 1.55, 3.0], [0.50, 1.55, 0.5], 46),
    c(E.s13b - 1, [0.55, 1.52, 2.5], [0.55, 1.56, 0.5], 46),
  ], { beat: 'ruptura' }),
  toma('S13b', E.s13b, E.s14, 'azotea20', 4, 'no pigeon flies that fast.', [
    act('arbitro', 0.72, 0.42, 'asustarse', 'shock', -1, { globo: 'sudor', globoF: G.humo, cambios: [{ f: G.humo, accion: 'senalar', expr: 'angry' }] }),
    // subida en el cronómetro, silbando como si no fuera con ella
    act('p1', CRONO20[0], 0.06, 'quieto', 'whistle', 1, { alzado: 1.71, ...ad({ medalla: '#ffc81e' }), cambios: [{ f: G.humo + 1, expr: 'nervous', mira: 1 }] }),
  ], [
    c(E.s13b, [0.42, 1.45, 4.35], [0.10, 1.32, 0], 53),
    c(E.s14 - 1, [0.24, 1.36, 3.85], [0.08, 1.30, 0], 53),
  ], { golpes: [G.humo + 1], efectos: [0, 5, 10, 15].flatMap((d, i) => [nube(G.humo + d, [CRONO20[0] - 0.42 + 0.06 * i, 1.35, 0.25], [-0.5 + 0.1 * i, 0.8, 0.1], 0.24, 20 + i), nube(G.humo + d + 2, [CRONO20[0] + 0.40 - 0.05 * i, 1.38, 0.25], [0.35, 0.9, 0.1], 0.22, 40 + i)]), beat: 'ruptura' }),
  toma('S14', E.s14, E.s14b, 'azotea20', 3, 'The other owners did the math…', [
    act('rival1', -0.30, 0.42, 'teclear', 'think', 1, { lleva: 'libreta', cambios: [{ f: G.cuentas[2] + 2, accion: 'cruzar', expr: 'angry', mira: 0, lleva: 'nada' }] }),
    act('rival2', 0.44, 0.22, 'pensar', 'confused', -1, { cambios: [{ f: G.cuentas[2] + 4, accion: 'jarras', expr: 'furious', mira: 0 }] }),
    act('rival3', 1.18, 0.42, 'telefono', 'think', -1, { cambios: [{ f: G.cuentas[2] + 6, accion: 'cruzar', expr: 'stern', mira: 0 }] }),
  ], [
    c(E.s14, [0.34, 1.62, 4.75], [0.45, 1.80, -0.3], 55),
    c(E.s14b - 1, [0.46, 1.52, 4.40], [0.45, 1.72, -0.3], 55),
  ], { golpes: [G.cuentas[2] + 3], beat: 'ruptura' }),
  toma('S14b', E.s14b, E.s15, 'azotea20', 1, 'and you never dared to pick up the money.', [
    act('dueno', -0.72, 0.95, 'alcanzar', 'love', 1, { hastaX: -0.60, cambios: [{ f: G.mano + 6, expr: 'nervous' }, { f: G.retira, accion: 'puntillas', expr: 'scared', mira: -1 }], globo: 'sudor', globoF: G.mano + 6 }),
    // los tres rivales no le quitan ojo desde detrás del montón
    act('rival2', 0.82, -2.05, 'jarras', 'furious', -1),
    act('rival1', 1.28, -1.70, 'cruzar', 'angry', -1),
    act('rival3', 1.76, -2.10, 'cruzar', 'stern', -1),
  ], [
    c(E.s14b, [-0.36, 1.38, 5.00], [-0.04, 1.34, -0.4], 54.5),
    c(E.s15 - 1, [-0.36, 1.46, 5.30], [0.04, 1.38, -0.4], 55),
  ], { beat: 'ruptura' }),
  // ------------------------------------------------------------------ S15, S16 · el juez y el remate
  toma('S15', E.s15, E.s16, 'juzgado20', 0, 'The judge called it fraud!', [
    // el mazo da su tercer golpe justo con «fraud!» (la acción golpea a los 6 cuadros y luego cada 18,75)
    act('juez', 0.12, -2.15, 'mazo', 'stern', 0, { alzado: 0.96, accionDesde: G.mazo - 43, cambios: [{ f: G.mazo - 8, expr: 'angry' }, { f: G.mazo, expr: 'shout' }] }),
    act('dueno', -0.42, 1.30, 'encogerse', 'nervous', 1, { globo: 'sudor', globoF: E.s15 + 4, cambios: [{ f: G.mazo + 1, accion: 'asustarse', expr: 'shock' }] }),
    act('p1', -0.26, -1.32, 'quieto', 'whistle', -1, { alzado: 1.74, cambios: [{ f: G.mazo + 1, expr: 'shock' }, { f: G.mazo + 9, expr: 'nervous', mira: 1 }] }),
    act('p3', 1.16, -1.30, 'quieto', 'whistle', 1, { alzado: 1.74, cambios: [{ f: G.mazo + 2, expr: 'shock' }, { f: G.mazo + 10, expr: 'nervous', mira: -1 }] }),
  ], [
    // de cerca con el juez y su cómplice; con el mazazo, la cámara sale hacia atrás por encima del dueño
    c(E.s15, [0.24, 2.06, 1.62], [0.04, 2.34, -2.15], 48),
    c(G.mazo, [0.18, 2.08, 1.34], [0.04, 2.32, -2.15], 48),
    c(G.mazo + 12, [0.04, 1.34, 4.4], [0.0, 1.98, -1.5], 52, S),
    c(E.s16 - 1, [0.02, 1.30, 4.6], [0.0, 1.96, -1.5], 52),
  ], { golpes: [G.mazo + 1], lineas: [{ f: G.mazo, d: 9 }], beat: 'consecuencia' }),
  toma('S16', E.s16, E.s16b, 'anden20', 1, 'So if you ever cheat with a train…', [
    act('dueno', -0.06, 1.38, 'sentado', 'bored', 0, { asiento: 0.478, cambios: [{ f: di('cheat'), expr: 'sad' }, { f: di('train', 1), expr: 'tired', mira: 1 }] }),
    act('p1', 0.58, 1.38, 'quieto', 'bored', -1, { alzado: 0.485 }),
    act('p2', -0.72, 1.38, 'quieto', 'tired', 1, { alzado: 0.485 }),
  ], [
    c(E.s16, [-0.05, 1.12, 5.35], [-0.06, 1.16, 0.5], 46),
    c(E.s16b - 1, [-0.05, 1.10, 5.62], [-0.05, 1.40, 0.2], 48),
  ], { beat: 'remate' }),
  toma('S16b', E.s16b, T, 'anden20', 1, 'at least pick one that runs late!', [
    act('dueno', -0.06, 1.38, 'sentado', 'tired', 1, { asiento: 0.478, cambios: [{ f: G.panel, expr: 'confused' }, { f: G.caracol + 10, expr: 'shock', mira: -1 }, { f: G.caracol + 26, mira: 0 }, { f: G.caracol + 40, expr: 'tired', mira: 1 }] }),
    act('p1', 0.58, 1.38, 'quieto', 'bored', 1, { alzado: 0.485, cambios: [{ f: G.caracol + 12, expr: 'shock', mira: -1 }, { f: G.caracol + 42, expr: 'laugh', mira: 1 }] }),
    act('p2', -0.72, 1.38, 'quieto', 'tired', 1, { alzado: 0.485, cambios: [{ f: G.caracol + 6, expr: 'wow', mira: -1 }, { f: G.caracol + 24, expr: 'laugh', mira: 1 }] }),
  ], [
    c(E.s16b, [-0.05, 1.10, 5.64], [-0.05, 1.41, 0.2], 48),
    c(fin('late'), [-0.05, 1.06, 5.62], [-0.05, 1.46, 0.2], 48.6),
    c(T - 1, [-0.03, 0.98, 5.36], [-0.04, 1.30, 0.4], 49),
  ], { entrada: 'continua', beat: 'remate' }),
];
void entre;
