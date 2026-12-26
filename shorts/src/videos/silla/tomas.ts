// Lista de tomas del vídeo de la silla trampa (24-12-2026). Los cuadros salen de la voz (tiempos.ts), así que al cambiar la voz
// las tomas y los mecanismos se vuelven a colocar solos. Se convierte en proyecto.json con herramientas/plan_manual.ts.
// Una luz dominante por escena: velas y anochecer en el salón, cristal turquesa por dentro, fuego en la gruta, focos en el museo.
import type { ActorToma, ClaveCam, Efecto, Toma, V3 } from '../../motor/tipos';
import type { Outfit } from '../../motor/skill/toon';
import { PERSONAJES as P } from './personajes';
import { CADENA, COPA, E, G, TOTAL as T, XS, di, fin } from './tiempos';

export const PERSONAJES = P;
export const TITULO = "The King's Chair Nobody Could Escape";
export const TOTAL = T;

const S: Partial<ClaveCam> = { curva: 'salida' };
const L: Partial<ClaveCam> = { glide: true };
const c = (f: number, pos: V3, look: V3, fov: number, o: Partial<ClaveCam> = {}): ClaveCam => ({ f: Math.round(f), pos, look, fov, ...o });
const toma = (id: string, a: number, b: number, lugar: Toma['lugar'], variante: number, texto: string, actores: ActorToma[], camara: ClaveCam[], o: Partial<Toma> = {}): Toma => ({
  id, a, b, lugar, hora: 'dia', clima: 'despejado', variante, actores, camara, dof: { cInf: 12 }, entrada: 'corte', texto, ...o,
});
const act = (personaje: string, x: number, z: number, accion: ActorToma['accion'], expr: ActorToma['expr'], mira: -1 | 0 | 1 = 0, o: Partial<ActorToma> = {}): ActorToma => ({ personaje, x, z, accion, expr, mira, ...o });
/** la tarima de la silla y el asiento */
const Y = 0.25;
const EN = { alzado: Y, asiento: 0.68 } as const;
/** manos en los hierros cerrados */
const HIERROS = (f: number): ActorToma['manos'] => [{ f, l: [-0.3, Y + 1.0, 0.69], r: [0.3, Y + 1.0, 0.69] }];
const ropaDe = (id: string) => P.find((p) => p.id === id)!.outfit;
/** sin peluca: se queda con la calva y tres pelos */
const calvo = (id: string): Partial<Outfit> => ({ corte: { ...ropaDe(id).corte, rizos: undefined, tirabuzones: undefined, plumas: undefined, calva: '#5a4a3a' } });
/** ráfaga del pedo en la peluca y las plumas, desde el cuadro f, hacia el lado s */
const rafaga = (f: number, s: number, k = 1): ActorToma['corte'] => [{ f, viento: 0 }, { f: f + 3, viento: s * k }, { f: f + 9, viento: s * 0.75 * k }, { f: f + 15, viento: s * 0.9 * k }, { f: f + 28, viento: s * 0.12 * k }, { f: f + 40, viento: 0 }];
const pedo = (f: number, pos: V3, tam = 1.6, sem = 1): Efecto => ({ tipo: 'pedo', f, pos, tam, sem });

export const TOMAS: Toma[] = [
  // ------------------------------------------------------------------ S1 · el gancho: el rey ofrece la silla y los hierros se cierran
  toma('S01', E.s01, E.s02a, 'salonrey', 0, 'If a king ever offers you this chair… run!', [
    act('rey', 1.16, 0.5, 'ofrecer', 'grin', -1, { alzado: Y, cambios: [{ f: di('chair', 0), expr: 'smile' }, { f: G.cierra[0] - 1, expr: 'evil', accion: 'presentar' }] }),
  ], [
    c(0, [-1.05, 0.6, 6.0], [0.42, 1.62, 0], 44),
    c(G.cierra[0] - 6, [-0.3, 0.95, 5.2], [0.5, 1.55, 0], 44),
    c(G.cierra[0] + 4, [-0.1, 1.3, 3.0], [0.16, 1.25, 0.4], 42, S),
    c(E.s02a - 1, [-0.06, 1.31, 2.85], [0.16, 1.25, 0.4], 42),
  ], { golpes: [G.cierra[0] + 3], beat: 'gancho' }),
  toma('S02a', E.s02a, E.s02b, 'salonrey', 0, 'It grabs you,', [
    act('tu', 0, 0.5, 'sentado', 'smile', 0, { ...EN, manos: HIERROS(E.s02a), cambios: [{ f: G.cierra[1] + 2, expr: 'shock', accion: 'atrapado' }] }),
  ], [
    c(E.s02a, [0.85, 1.55, 3.3], [0.02, 1.4, 0.4], 42),
    c(E.s02b - 1, [0.45, 1.5, 2.55], [0.0, 1.38, 0.5], 42),
  ], { golpes: [G.cierra[1] + 3], beat: 'gancho' }),
  toma('S02b', E.s02b, E.s02c, 'salonrey', 0, 'it soaks your pants,', [
    act('tu', 0, 0.5, 'atrapado', 'scared', 0, { ...EN, paso: 1, manos: HIERROS(E.s02b), corte: [{ f: G.agua0 + 8, mojado: 0 }, { f: G.agua0 + 26, mojado: 1 }], cambios: [{ f: G.agua0 + 7, expr: 'shock' }, { f: G.agua0 + 19, expr: 'agony' }] }),
  ], [
    c(E.s02b, [-0.7, 0.92, 2.9], [0.0, 1.05, 0.5], 46),
    c(E.s02c - 1, [-0.4, 0.86, 2.5], [0.0, 1.04, 0.5], 46),
  ], { beat: 'gancho' }),
  toma('S02c', E.s02c, E.s03, 'salonrey', 0, 'and then… it farts!', [
    act('tu', 0, 0.5, 'atrapado', 'pained', 0, { ...EN, paso: 0.6, manos: HIERROS(E.s02c), corte: [{ f: E.s02c, mojado: 1 }], cambios: [{ f: G.pedo0 - 8, expr: 'nervous' }, { f: G.pedo0, expr: 'shock' }] }),
    act('n1', -1.06, -1.25, 'quieto', 'smile', 1, { alzado: 0.125, corte: rafaga(G.pedo0 + 1, -1), cambios: [{ f: G.pedo0 + 2, expr: 'shock', accion: 'nariz' }] }),
    act('d1', 1.06, -1.25, 'abanicar', 'smile', -1, { alzado: 0.125, corte: rafaga(G.pedo0 + 1, 1), cambios: [{ f: G.pedo0 + 2, expr: 'shock', accion: 'nariz' }] }),
  ], [
    c(E.s02c, [0.35, 1.25, 4.3], [0, 1.35, 0.2], 44),
    c(G.pedo0, [0.2, 1.3, 3.9], [0, 1.38, 0.2], 44),
    c(G.pedo0 + 5, [0.1, 1.25, 4.6], [0, 1.4, 0.2], 46, S),
    c(E.s03 - 1, [0.06, 1.24, 4.7], [0, 1.4, 0.2], 46),
  ], { golpes: [G.pedo0], efectos: [pedo(G.pedo0, [0, 1.36, 0.24], 1.75, 1)], beat: 'gancho' }),
  // ------------------------------------------------------------------ S3 · el castillo al anochecer
  toma('S03', E.s03, E.s04a, 'castillorey', 0, 'Picture this: the King of Denmark invites you to his castle.', [
    act('tu', -0.5, 1.2, 'quieto', 'wow', 1, { lleva: 'carta' }),
    act('paje', 0.68, 0.7, 'quieto', 'smile', -1, { cambios: [{ f: di('invites') + 1, accion: 'reverencia' }] }),
  ], [
    c(E.s03, [7, 25, -28], [0, 24.5, -66], 40),
    c(E.s03 + 12, [6, 24, -25], [0, 24, -66], 41),
    c(di('invites') - 2, [0.1, 1.5, 6.4], [0, 3.6, -20], 50, L),
    c(E.s04a - 1, [0.0, 1.32, 5.5], [0, 3.3, -20], 49),
  ], { dof: { cInf: 5, nitido: [[-0.2, 1.3, 1]] }, beat: 'lugar' }),
  // ------------------------------------------------------------------ S4 · «siéntese, por favor»
  toma('S04a', E.s04a, E.s04b, 'salonrey', 0, 'He smiles.', [
    act('rey', 1.2, 0.35, 'quieto', 'smile_closed', 0, { alzado: Y, cambios: [{ f: di('smiles') + 2, expr: 'grin' }] }),
  ], [
    c(E.s04a, [1.1, 1.62, 2.75], [1.21, 1.73, 0.35], 36),
    c(E.s04b - 1, [1.14, 1.64, 2.4], [1.21, 1.74, 0.35], 35),
  ], { beat: 'escalada' }),
  toma('S04b', E.s04b, E.s05, 'salonrey', 0, 'Please, have a seat!', [
    act('rey', 1.22, 0.6, 'reverencia', 'smile', -1, { alzado: Y, cambios: [{ f: di('have', 0), accion: 'ofrecer', expr: 'grin' }] }),
    act('n1', -1.06, -1.3, 'quieto', 'smile_closed', 1, { alzado: 0.125 }),
    act('d1', 2.3, -1.6, 'abanicar', 'grin', -1),
  ], [
    c(E.s04b, [-0.6, 1.1, 5.9], [0.55, 1.45, 0], 46),
    c(E.s05 - 1, [-0.2, 1.15, 5.35], [0.56, 1.45, 0], 46),
  ], { beat: 'escalada' }),
  // ------------------------------------------------------------------ S5 · te sientas y…
  toma('S05', E.s05, E.s06, 'salonrey', 0, 'You sit down, and…', [
    act('tu', 0, 0.5, 'sentado', 'smile', 0, { ...EN, ruta: [{ f: E.s05, x: 0, z: 0.66, alzado: Y }, { f: di('sit') + 4, x: 0, z: 0.66, alzado: Y }, { f: di('down') + 4, x: 0, z: 0.5, alzado: Y }], levanta: [{ f: E.s05, k: 1 }, { f: di('sit') + 2, k: 1 }, { f: di('down') + 4, k: 0 }], cambios: [{ f: di('and', 1), expr: 'smile_closed' }, { f: G.pedo1, expr: 'shock' }] }),
    act('rey', 1.26, 0.05, 'ofrecer', 'smile_closed', -1, { alzado: Y, corte: rafaga(G.pedo1 + 1, 1, 0.8), cambios: [{ f: G.pedo1 + 3, expr: 'laugh', accion: 'palmada' }] }),
  ], [
    c(E.s05, [0.75, 1.3, 4.95], [0.53, 1.5, 0.3], 45),
    c(G.pedo1 - 1, [0.42, 1.35, 3.6], [0.22, 1.43, 0.4], 43),
    c(G.pedo1 + 7, [0.6, 1.3, 4.95], [0.53, 1.47, 0.3], 46, S),
    c(E.s06 - 1, [0.58, 1.3, 4.85], [0.56, 1.47, 0.3], 46),
  ], { golpes: [G.pedo1], efectos: [pedo(G.pedo1, [0, 1.36, 0.24], 1.75, 2)], beat: 'escalada' }),
  // ------------------------------------------------------------------ S6 · todo el mundo lo ha oído
  toma('S06', E.s06, E.s07, 'salonrey', 0, 'Everybody heard that!', [
    act('n2', -2.9, 1.28, 'nariz', 'pained', 1, { corte: rafaga(E.s06 - 8, -1) }),
    act('d2', -2.95, 0.42, 'nariz', 'shock', -1, { corte: rafaga(E.s06 - 6, -1) }),
    act('n3', -3.7, 1.62, 'abanicar', 'shock', 0, { corte: rafaga(E.s06 - 6, -1), alzado: 0.1, lleva: 'abanicoc' }),
    act('n4', -3.6, 0.72, 'asustarse', 'shock', 0, { corte: rafaga(E.s06 - 7, -1), alzado: 0.26, cambios: [{ f: E.s06 + 9, ropa: calvo('n4') }, { f: E.s06 + 20, expr: 'shy' }] }),
  ], [
    c(E.s06, [0.9, 1.5, 1.3], [-3.2, 1.42, 0.95], 44),
    c(E.s07 - 1, [0.35, 1.55, 1.2], [-3.2, 1.46, 0.95], 43),
  ], { efectos: [{ tipo: 'peluca', f: E.s06 + 9, personaje: 'n4', de: 'n4', vel: [-0.6, 2.4, -1.1], tam: 1, sem: 2 }], beat: 'escalada' }),
  // ------------------------------------------------------------------ S7 · los hierros
  toma('S07', E.s07, E.s08, 'salonrey', 0, 'You try to get up, but two metal arms snap shut!', [
    act('tu', 0, 0.5, 'sentado', 'nervous', 1, { ...EN, manos: HIERROS(E.s07), levanta: [{ f: di('try') + 4, k: 0 }, { f: di('up') + 3, k: 0.42 }, { f: G.cierra[2] - 1, k: 0.5 }, { f: G.cierra[2] + 3, k: 0 }], cambios: [{ f: di('get'), expr: 'determined', mira: 0 }, { f: G.cierra[2] + 2, expr: 'shock', accion: 'atrapado' }] }),
  ], [
    c(E.s07, [0.95, 1.45, 3.7], [0, 1.45, 0.4], 44),
    c(G.cierra[2] - 3, [0.55, 1.42, 3.2], [0, 1.45, 0.4], 43),
    c(G.cierra[2] + 4, [0.1, 1.38, 2.35], [0, 1.28, 0.5], 43, S),
    c(E.s08 - 1, [0.08, 1.38, 2.25], [0, 1.28, 0.5], 43),
  ], { golpes: [G.cierra[2] + 3], lineas: [{ f: G.cierra[2] + 2, d: 8 }], beat: 'escalada' }),
  // ------------------------------------------------------------------ S8 · el agua
  toma('S08', E.s08, E.s09, 'salonrey', 0, "Then you hear running water… and it's running down your legs!", [
    act('tu', 0, 0.5, 'atrapado', 'confused', 1, { ...EN, paso: 0.15, manos: HIERROS(E.s08), corte: [{ f: G.agua1 + 10, mojado: 0 }, { f: G.agua1 + 50, mojado: 1 }], cambios: [{ f: G.agua1 + 4, expr: 'think', mira: -1 }, { f: di('and', 2), expr: 'shock', mira: 0 }, { f: di('down', 1), expr: 'agony' }] }),
  ], [
    c(E.s08, [0.35, 1.5, 2.6], [0, 1.5, 0.5], 40),
    c(G.agua1 + 6, [0.2, 1.5, 2.4], [0, 1.5, 0.5], 40),
    c(di('and', 2) + 8, [-0.5, 0.8, 3.0], [0, 0.95, 0.5], 46, L),
    c(E.s09 - 1, [-0.3, 0.72, 2.8], [0, 0.9, 0.5], 46),
  ], { beat: 'escalada' }),
  // ------------------------------------------------------------------ S9 · la corte entera se troncha (y tú también: es el rey)
  toma('S09a', E.s09, E.s09b, 'salonrey', 1, 'The whole court cries laughing,', [
    act('tu', 0, 0.5, 'atrapado', 'agony', 0, { ...EN, paso: 0.7, manos: HIERROS(E.s09), corte: [{ f: E.s09, mojado: 1 }] }),
    act('rey', 1.31, 0.45, 'palmada', 'laughcry', -1, { alzado: Y }),
  ], [
    c(E.s09, [0.6, 1.5, 3.9], [0.3, 1.4, 0.3], 46),
    c(E.s09b - 14, [1.5, 5.0, 8.2], [0, 1.0, -0.6], 58, S),
    c(E.s09b - 1, [1.3, 5.1, 8.3], [0, 1.0, -0.6], 58),
  ], { dof: { cInf: 0 }, beat: 'momento' }),
  toma('S09b', E.s09b, E.s10, 'salonrey', 0, "and you laugh too. He's the king!", [
    act('tu', 0, 0.5, 'atrapado', 'nervous', 1, { ...EN, paso: 0.2, manos: HIERROS(E.s09b), corte: [{ f: E.s09b, mojado: 1 }], cambios: [{ f: di('laugh', 0), expr: 'laugh' }, { f: di('hes'), expr: 'nervous' }] }),
    act('rey', 1.13, 0.35, 'carcajada', 'laughcry', -1, { alzado: Y }),
  ], [
    c(E.s09b, [0.42, 1.55, 5.2], [0.53, 1.5, 0.4], 43),
    c(E.s10 - 1, [0.46, 1.58, 4.8], [0.55, 1.52, 0.4], 43),
  ], { beat: 'momento' }),
  // ------------------------------------------------------------------ S10-S12 · cómo funciona
  toma('S10', E.s10, E.s11, 'rayosx', 0, 'So how does it work?', [], [
    c(E.s10, [0.3, 1.25, 6.4], [0, 1.62, 0], 42),
    c(E.s11 - 1, [0.1, 1.5, 5.1], [0, 1.68, 0], 42),
  ], { dof: { cInf: 8, nitido: [[0, 1.6, 0.3]] }, beat: 'giro' }),
  toma('S11', E.s11, E.s12, 'rayosx', 0, "There's a water tank in the back, pipes in the arms, and a bellows under the seat!", [], [
    c(E.s11, [0.1, 1.5, 5.05], [0, 1.68, 0], 42),
    c(di('tank') + 3, [0.0, 1.75, 4.0], [0, 1.62, 0], 40, S),
    c(fin('back') + 3, [-0.05, 1.78, 3.75], [0, 1.6, 0], 40),
    c(di('pipes') + 6, [0.15, 1.45, 3.55], [0.02, 1.12, 0.1], 41, S),
    c(fin('arms', 1) + 2, [0.1, 1.42, 3.35], [0.0, 1.1, 0.1], 41),
    c(di('bellows') + 1, [0.0, 0.95, 3.5], [0.0, 0.8, 0.2], 40, S),
    c(E.s12 - 1, [0.0, 0.92, 3.2], [0.0, 0.8, 0.2], 40),
  ], { dof: { cInf: 8, nitido: [[0, 1.2, 0.3]] }, efectos: [pedo(di('seat', 1) + 2, [-0.1, 0.6, 0.95], 0.7, 6)], beat: 'giro' }),
  toma('S12', E.s12, E.s13, 'rayosx', 0, 'Basically, a whoopee cushion with handcuffs and a water gun!', [], [
    c(E.s12, [0.2, 1.4, 5.6], [0, 1.55, 0], 42),
    c(di('gun') - 2, [0.05, 1.5, 5.0], [0, 1.58, 0], 42),
    c(E.s13 - 1, [0.0, 1.5, 4.7], [0, 1.6, 0], 42),
  ], { golpes: [di('whoopee') + 7, di('handcuffs') + 7, di('water', 2) + 7], dof: { cInf: 8, nitido: [[0, 1.4, 0.8]] }, beat: 'giro' }),
  // ------------------------------------------------------------------ S13 · la gruta de Austria
  toma('S13', E.s13, E.s14, 'gruta', 0, "Austria had one too! It wouldn't let you go until you drank a giant glass of wine!", [
    act('noble_au', 0, 0.57, 'sentado', 'smile_closed', 0, {
      asiento: 0.66, paso: 0.7,
      manos: [
        { f: E.s13, l: [-0.52, 1.02, 0.6], r: [0.52, 1.02, 0.6] }, { f: COPA.coge - 4, l: [-0.52, 1.02, 0.6], r: [0.52, 1.02, 0.6] },
        { f: COPA.coge, l: [-0.31, 0.84, 1.0], r: [0.31, 0.84, 1.0] }, { f: COPA.bebe, l: [-0.31, 0.84, 1.0], r: [0.31, 0.84, 1.0] },
        { f: COPA.bebe + 6, l: [-0.33, 1.42, 0.98], r: [0.33, 1.42, 0.98] }, { f: COPA.tira - 3, l: [-0.33, 1.66, 0.9], r: [0.33, 1.66, 0.9] }, { f: COPA.tira + 1, l: [-0.33, 1.66, 0.9], r: [0.33, 1.66, 0.9] }, { f: COPA.tira + 6, l: [-0.62, 1.3, 0.6], r: [0.5, 1.0, 0.6] },
      ],
      cambios: [
        { f: CADENA[0] + 3, accion: 'atrapado', expr: 'shock' }, { f: di('wouldnt'), expr: 'scared', mira: 1 }, { f: di('until'), expr: 'confused', mira: 0 }, { f: COPA.cae, expr: 'shock' },
        { f: COPA.tira + 2, expr: 'dazed' }, { f: COPA.tira + 9, accion: 'sentado', expr: 'dazed' },
      ],
    }),
    act('archi', 1.13, 0.6, 'jarras', 'grin', -1, { cambios: [{ f: CADENA[0] + 5, accion: 'carcajada', expr: 'laugh' }, { f: di('let') , accion: 'dedo', expr: 'evil' }, { f: COPA.cae, accion: 'presentar', expr: 'laugh' }, { f: COPA.tira, accion: 'palmada', expr: 'laughcry' }] }),
  ], [
    c(E.s13, [-0.3, 1.5, 6.2], [0.42, 1.6, 0], 46),
    c(CADENA[0] + 5, [0.25, 1.5, 4.9], [0.45, 1.45, 0.2], 46, S),
    c(COPA.cae - 5, [0.35, 1.5, 4.7], [0.46, 1.42, 0.3], 45),
    c(COPA.cae + 5, [0.3, 1.7, 5.1], [0.42, 1.35, 0.4], 46, S),
    c(COPA.bebe, [0.25, 1.62, 4.8], [0.42, 1.38, 0.5], 45),
    c(E.s14 - 1, [0.25, 1.52, 4.4], [0.42, 1.42, 0.5], 44),
  ], { golpes: [CADENA[0] + 8, COPA.cae + 1], efectos: [{ tipo: 'estrellas', f: COPA.tira + 4, personaje: 'noble_au', tam: 1 }], beat: 'escalada' }),
  // ------------------------------------------------------------------ S14 · te sueltan… y suena otra vez
  toma('S14a', E.s14, E.s14b, 'salonrey', 0, 'Finally, the king sets you free.', [
    act('tu', 0, 0.5, 'atrapado', 'tired', 0, { ...EN, paso: 0, manos: HIERROS(E.s14), corte: [{ f: E.s14, mojado: 1 }], cambios: [{ f: G.abre + 2, expr: 'relief', accion: 'sentado' }] }),
    act('rey', 1.2, 0.6, 'ofrecer', 'smile', -1, { alzado: Y, lleva: 'llavin', cambios: [{ f: G.abre, expr: 'grin' }] }),
  ], [
    c(E.s14, [0.62, 1.5, 4.9], [0.57, 1.52, 0.5], 45),
    c(E.s14b - 1, [0.57, 1.5, 4.5], [0.55, 1.5, 0.5], 45),
  ], { beat: 'desenlace' }),
  toma('S14b', E.s14b, E.s15, 'salonrey', 0, 'You stand up, with the last of your dignity, and…', [
    act('tu', 0, 0.5, 'sentado', 'proud', 0, { ...EN, ruta: [{ f: E.s14b, x: 0, z: 0.5, alzado: Y }, { f: di('stand'), x: 0, z: 0.5, alzado: Y }, { f: di('dignity'), x: 0, z: 0.7, alzado: Y }], levanta: [{ f: di('stand') - 2, k: 0 }, { f: di('last') + 4, k: 1 }], corte: [{ f: E.s14b, mojado: 1 }], cambios: [{ f: G.pedo2, expr: 'shock' }] }),
    act('n1', -1.04, -1.25, 'quieto', 'smile_closed', 1, { alzado: 0.125, corte: rafaga(G.pedo2 + 1, -1), cambios: [{ f: G.pedo2 + 2, expr: 'shock', accion: 'nariz' }] }),
    act('d1', 1.04, -1.25, 'abanicar', 'smile_closed', -1, { alzado: 0.125, corte: rafaga(G.pedo2 + 1, 1), cambios: [{ f: G.pedo2 + 2, expr: 'shock', accion: 'nariz' }] }),
  ], [
    c(E.s14b, [0.3, 1.25, 4.4], [0, 1.4, 0.4], 43),
    c(G.pedo2 - 1, [0.12, 1.4, 3.4], [0, 1.55, 0.4], 42),
    c(G.pedo2 + 4, [0.1, 1.3, 4.3], [0, 1.45, 0.3], 45, S),
    c(E.s15 - 1, [0.1, 1.3, 4.35], [0, 1.45, 0.3], 45),
  ], { golpes: [G.pedo2], efectos: [pedo(G.pedo2, [0, 1.5, 0.24], 1.98, 3)], beat: 'desenlace' }),
  toma('S15', E.s15, E.s16, 'salonrey', 0, 'Yep. It farts twice!', [
    act('rey', 0.3, 0.98, 'quieto', 'grin', 1, { alzado: Y, cambios: [{ f: di('farts', 1) - 3, accion: 'dos', expr: 'evil' }, { f: di('twice') + 4, accion: 'dos', expr: 'laugh' }] }),
    act('tu', -0.57, 0.72, 'quieto', 'shy', 1, { alzado: Y, corte: [{ f: E.s15, mojado: 1 }], cambios: [{ f: di('farts', 1), expr: 'dazed' }] }),
  ], [
    c(E.s15, [0.05, 1.5, 5.2], [0.06, 1.55, 0.8], 44),
    c(E.s16 - 1, [0.12, 1.55, 4.6], [0.12, 1.57, 0.8], 44),
  ], { beat: 'desenlace' }),
  // ------------------------------------------------------------------ S16-S17 · el museo de hoy
  toma('S16', E.s16, E.s17, 'museosilla', 0, "So who fell for it? Historians still haven't found one victim who admits it!", [
    act('n1', -1.95, -2.85, 'quieto', 'proud', 0, { alzado: 0.84, escala: 1.24, cambios: [{ f: E.s16 + 12, expr: 'nervous', mira: 1 }, { f: di('historians') + 3, expr: 'whistle', mira: -1 }, { f: di('one', 1) - 6, expr: 'scared', mira: -1 }] }),
    act('d2', 0, -2.85, 'quieto', 'smile', 0, { alzado: 0.84, escala: 1.24, cambios: [{ f: E.s16 + 16, expr: 'nervous', mira: 1 }, { f: di('still', 0), expr: 'whistle', mira: 1, accion: 'abanicar' }, { f: di('victim') - 4, expr: 'shy', mira: 1 }] }),
    act('n2', 1.95, -2.85, 'quieto', 'stern', 0, { alzado: 0.84, escala: 1.24, cambios: [{ f: E.s16 + 14, expr: 'nervous', mira: -1 }, { f: di('found'), expr: 'whistle', mira: 1 }, { f: di('admits') - 3, expr: 'scared', mira: 1 }] }),
    act('historiadora', -2.6, -0.55, 'caminar', 'think', 1, { hastaX: 1.2, hastaZ: -0.55, llega: 0.86, lleva: 'lupa', cambios: [{ f: di('admits') + 4, accion: 'mirar', expr: 'stern', mira: 1 }] }),
  ], [
    c(E.s16, [0.1, 1.9, 6.6], [0, 2.2, -2.4], 48),
    c(di('for') + 2, [0.0, 1.85, 6.0], [-0.1, 2.15, -2.4], 48),
    c(E.s16b + 8, [-1.2, 1.7, 3.4], [-1.35, 1.95, -2.4], 46, S),
    c(E.s17 - 1, [1.3, 1.72, 3.2], [1.5, 1.95, -2.4], 46),
  ], { dof: { cInf: 6, nitido: [[0, 2, -2.4], [0, 1.4, -0.5]] }, beat: 'remate' }),
  toma('S17', E.s17, E.s17b, 'museosilla', 0, 'The real chair is still in a Danish castle.', [
    act('rey', XS, -2.82, 'quieto', 'smile', 0, { alzado: 2.58, escala: 0.92, cambios: [{ f: di('castle', 1), expr: 'grin' }] }),
    act('turista', XS + 2.3, 1.1, 'caminar', 'wow', -1, { hastaX: XS + 0.8, hastaZ: 0.95, llega: 0.8, cambios: [{ f: E.s17b - 12, accion: 'asustarse', expr: 'wow' }] }),
  ], [
    c(E.s17, [XS - 0.75, 1.15, 5.7], [XS - 0.14, 2.25, -1], 50),
    c(E.s17b - 1, [XS - 0.05, 1.3, 5.1], [XS + 0.08, 2.2, -1], 50),
  ], { dof: { cInf: 6, nitido: [[XS, 1.6, -0.5]] }, beat: 'remate' }),
  toma('S17b', E.s17b, TOTAL, 'museosilla', 0, 'Go ahead… have a seat!', [
    act('rey', XS, -2.82, 'ofrecer', 'evil', 0, { alzado: 2.58, escala: 0.92, cambios: [{ f: G.clac, accion: 'carcajada', expr: 'laughcry' }] }),
    act('turista', XS, -0.33, 'sentado', 'smile', 0, {
      alzado: 0.231, asiento: 0.68, paso: 1, manos: [{ f: E.s17b, l: [XS - 0.3, 1.231, -0.19], r: [XS + 0.3, 1.231, -0.19] }],
      levanta: [{ f: di('seat', 2) - 5, k: 1 }, { f: di('seat', 2) + 2, k: 0 }],
      cambios: [{ f: di('have', 1), expr: 'grin' }, { f: G.clac + 2, accion: 'atrapado', expr: 'shock' }, { f: G.pedo3 + 14, expr: 'shy' }],
    }),
    act('vigilante', XS + 2.7, 1.05, 'caminar', 'stern', -1, { ruta: [{ f: G.pedo3 + 4, x: XS + 2.7, z: 1.05, alzado: 0 }, { f: G.pedo3 + 20, x: XS + 0.98, z: 0.95, alzado: 0, recto: true }], cambios: [{ f: G.pedo3 + 20, accion: 'nariz', expr: 'tired' }] }),
  ], [
    c(E.s17b, [XS + 0.2, 1.55, 3.9], [XS, 1.7, -0.4], 46),
    c(di('seat', 2) - 2, [XS + 0.05, 1.5, 3.3], [XS, 1.55, -0.4], 45),
    c(G.clac + 5, [XS, 1.45, 2.7], [XS, 1.45, -0.35], 43, S),
    c(G.pedo3 - 1, [XS, 1.45, 2.65], [XS, 1.45, -0.35], 43),
    c(G.pedo3 + 8, [XS + 0.2, 1.5, 5.4], [XS + 0.24, 2.1, -0.7], 49, S),
    c(TOTAL - 1, [XS + 0.2, 1.5, 5.15], [XS + 0.24, 2.08, -0.7], 49),
  ], { golpes: [G.clac + 3, G.pedo3], dof: { cInf: 6, nitido: [[XS, 1.6, -0.4]] }, efectos: [pedo(G.pedo3, [XS, 1.4, -0.61], 1.85, 4)], beat: 'remate' }),
];
