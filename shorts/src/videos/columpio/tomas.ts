// Lista de tomas del vídeo del columpio que no se mueve (27-12-2026). Los cuadros salen de la voz (tiempos.ts), así que al cambiar la voz
// las tomas y los mecanismos se vuelven a colocar solos. Se convierte en proyecto.json con herramientas/plan_manual.ts.
import type { ActorToma, ClaveCam, ClaveGiro, Efecto, Gira, Toma, V3 } from '../../motor/tipos';
import { giroEn } from '../../motor/camara';
import { manoObrero } from '../../motor/mundos/columpio';
import { CERVEZA } from '../../motor/mundos/columpio2';
import { PERSONAJES as P } from './personajes';
import { E, G, SALA, TOTAL as T, di, fin, manoCobra, manoPaga } from './tiempos';

export const PERSONAJES = P;
export const TITULO = 'The Swing That Never Moves';
export const TOTAL = T;

const S: Partial<ClaveCam> = { curva: 'salida' };
const L: Partial<ClaveCam> = { glide: true };
const c = (f: number, pos: V3, look: V3, fov: number, o: Partial<ClaveCam> = {}): ClaveCam => ({ f: Math.round(f), pos, look, fov, ...o });
const toma = (id: string, a: number, b: number, lugar: Toma['lugar'], variante: number, texto: string, actores: ActorToma[], camara: ClaveCam[], o: Partial<Toma> = {}): Toma => ({
  id, a, b, lugar, hora: variante === 1 && lugar === 'paseomar' ? 'atardecer' : lugar === 'oktober' ? 'noche' : 'dia', clima: 'despejado', variante, actores, camara, dof: { cInf: 6 }, entrada: 'corte', texto, ...o,
});
const act = (personaje: string, x: number, z: number, accion: ActorToma['accion'], expr: ActorToma['expr'], mira: -1 | 0 | 1 = 0, o: Partial<ActorToma> = {}): ActorToma => ({ personaje, x, z, accion, expr, mira, ...o });
/** llaves cada `d` cuadros para lo que va pegado a algo que se mueve */
const llaves = <K,>(a: number, b: number, f: (f: number) => K, d = 1): K[] => Array.from({ length: Math.ceil((b - a) / d) + 1 }, (_, i) => f(Math.min(b, a + i * d)));
const nube = (f: number, pos: V3, vel: V3, tam: number, sem: number): Efecto => ({ tipo: 'nube', f, pos, vel, tam, sem });

const EJE: [number, number] = [0, 2.5];
type K = readonly ClaveGiro[];
/** la cámara da la vuelta con la sala: parece que se dan la vuelta ellos */
const conSala = (k: K, o: Partial<Gira> = {}): Gira => ({ eje: EJE, sala: [...k], cam: [...k], ...o });
/** la cámara quieta: se ve girar la sala */
const quieta = (k: K, o: Partial<Gira> = {}): Gira => ({ eje: EJE, sala: [...k], ...o });
/** montado en el columpio: −1 = banco de la izquierda, 1 = el de la derecha */
const monta = (personaje: string, lado: -1 | 1, accion: ActorToma['accion'], expr: ActorToma['expr'], o: Partial<ActorToma> = {}): ActorToma => ({ personaje, x: lado * 0.82, z: 0, accion, expr, mira: -lado as -1 | 1, alzado: 0.61, asiento: 0.455, subido: true, delante: 0.585, ...o });

/** el obrero que sube las empuñaduras (derecha) y el que las baja (izquierda), con las manos pegadas a ellas */
const SUELO = -2.3;
const sube1 = (a: number, b: number, k: K, o: Partial<ActorToma> = {}): ActorToma => act('obrero1', 3.12, 2.0, 'alzar', 'pained', -1, {
  alzado: SUELO, paso: 1.2, globo: 'sudor', globoF: a - 20, manos: llaves(a, b, (f) => { const g = giroEn([...k], f); return { f, l: manoObrero(g, 1), r: manoObrero(g - 3.2, 1) }; }), ...o });
const baja2 = (a: number, b: number, k: K, o: Partial<ActorToma> = {}): ActorToma => act('obrero2', -3.3, 2.0, 'alzar', 'whistle', 1, {
  alzado: SUELO, paso: 0, manos: llaves(a, b, (f) => { const g = giroEn([...k], f); return { f, r: manoObrero(g, -1) }; }), ...o });

const VERDE = '#cfe8b0';
/** el sombrero del final sale volando a tiempo de caer en la espuma en `G.chof` */
const HAT = G.chof - 28;
const s09b = di('higher', 1) - 3, s11b = di('barely') - 4, s15b = di('spun') - 1;

export const TOMAS: Toma[] = [
  // ------------------------------------------------------------------ S1–S3 · el gancho: boca abajo y con el sombrero puesto
  toma('S01', E.s01, E.s02, 'columpio', 0, 'This swing flips you completely upside down…', [
    monta('hero', -1, 'sentado', 'wow', { cambios: [{ f: di('completely'), expr: 'shock' }, { f: di('down') - 2, expr: 'laugh' }] }),
    monta('dama', 1, 'sentado', 'scared', { cambios: [{ f: di('completely') + 6, expr: 'shout' }, { f: di('down'), expr: 'shock' }] }),
  ], [
    c(E.s01, [0, 2.5, 3.9], [0, 2.46, 0], 78),
    c(E.s02 - 1, [0, 2.5, 3.62], [0, 2.44, 0], 77),
  ], { gira: conSala(SALA.s01), obturador: 0.26, beat: 'gancho' }),
  toma('S02', E.s02, E.s03, 'columpio', 0, 'but your hat never falls off!', [
    monta('hero', -1, 'sentado', 'laugh', { mira: 0, cambios: [{ f: di('hat') - 2, expr: 'wow', accion: 'sentado_viva' }, { f: di('falls'), expr: 'grin' }] }),
  ], [
    c(E.s02, [-0.45, 2.0, 2.55], [-0.84, 1.80, 0], 48),
    c(E.s03 - 1, [-0.55, 1.98, 2.15], [-0.86, 1.86, 0], 47),
  ], { gira: conSala(SALA.s02, { tumba: true }), beat: 'gancho' }),
  toma('S03', E.s03, E.s04, 'columpio', 0, "And no, it's not glued on.", [
    monta('hero', -1, 'sentado', 'grin', { cambios: [{ f: G.sombrero, expr: 'wow' }, { f: G.sombrero + 22, expr: 'proud' }] }),
    monta('dama', 1, 'sentado', 'scared', { cambios: [{ f: G.sombrero + 2, expr: 'shock' }, { f: G.sombrero + 24, expr: 'wow' }] }),
  ], [
    c(E.s03, [-0.10, 2.2, 4.0], [-0.10, 2.10, 0], 72),
    c(E.s04 - 1, [-0.12, 2.2, 3.4], [-0.10, 2.18, 0], 72),
  ], { gira: conSala(SALA.s03, { tumba: true }), efectos: [{ tipo: 'sombrero', f: G.sombrero, de: 'hero', vel: [0, 2.6, 0], vueltas: 1 }], beat: 'gancho' }),
  // ------------------------------------------------------------------ S4–S6 · Atlantic City: pagar por sentarse en un salón
  toma('S04', E.s04, E.s05, 'paseomar', 0, "On Atlantic City's boardwalk,", [
    act('pregonero', -0.62, -0.5, 'presentar', 'grin', 1, { cambios: [{ f: di('boardwalk'), expr: 'laugh' }] }),
  ], [
    c(E.s04, [2.7, 8.4, 19], [0.8, 4.4, -8], 58),
    c(di('boardwalk') + 6, [0.5, 1.75, 4.0], [0.12, 2.9, -8], 60, L),
    c(E.s05 - 1, [0.42, 1.7, 3.5], [0.1, 2.9, -8], 60),
  ], { beat: 'lugar' }),
  toma('S05', E.s05, E.s06, 'paseomar', 0, 'people paid to sit', [
    act('pregonero', -0.62, -2.1, 'empujar', 'grin', 1, { paso: 0, manos: llaves(E.s05, E.s06, (f) => ({ f, r: [...manoCobra(f), -1.99] as V3 })), cambios: [{ f: G.moneda + 5, expr: 'love' }] }),
    act('hero', 0.56, -2.2, 'empujar', 'smile', -1, { paso: 0, manos: llaves(E.s05, E.s06, (f) => ({ f, l: [...manoPaga(f), -1.99] as V3 })), cambios: [{ f: G.moneda + 4, expr: 'grin' }] }),
  ], [
    c(E.s05, [0.05, 1.55, 1.7], [0, 1.42, -2], 48),
    c(E.s06 - 1, [0.02, 1.52, 1.4], [0, 1.44, -2], 48),
  ], { beat: 'lugar' }),
  toma('S06', E.s06, E.s07, 'columpio', 0, 'on a swing in the middle of a living room.', [
    monta('hero', -1, 'sentado', 'smile', { cambios: [{ f: di('middle') - 2, expr: 'confused', mira: 0 }, { f: di('room') + 2, expr: 'think', mira: 1 }] }),
    monta('oso', 1, 'sentado', 'neutral', { cambios: [{ f: di('middle') + 2, expr: 'confused', mira: 0 }, { f: di('room'), expr: 'bored', mira: -1 }] }),
  ], [
    c(E.s06, [0, 1.95, 3.15], [0, 1.72, 0], 72),
    c(di('living') + 4, [0.62, 2.5, 3.85], [-0.04, 2.2, -0.6], 77, L),
    c(E.s07 - 1, [0.70, 2.5, 3.8], [-0.04, 2.2, -0.6], 77),
  ], { gira: quieta([{ f: E.s06, a: 0 }]), beat: 'lugar' }),
  // ------------------------------------------------------------------ S7–S10 · un empujoncito… y vuelta entera
  toma('S07', E.s07, E.s08, 'columpio', 0, 'One little push,', [
    act('pregonero', 2.02, 0.35, 'empujar', 'smile', -1, { paso: 0, manos: [{ f: E.s07, l: [1.86, 1.42, 0.5], r: [2.2, 0.95, 0.6] }, { f: G.empujon, l: [1.56, 1.42, 0.5], r: [2.2, 0.95, 0.6] }, { f: G.empujon + 5, l: [1.46, 1.42, 0.5], r: [2.2, 0.95, 0.6] }, { f: E.s08, l: [1.8, 1.6, 0.5], r: [2.2, 0.95, 0.6] }], cambios: [{ f: G.empujon + 2, expr: 'evil' }] }),
    monta('oso', 1, 'sentado', 'smile', { cambios: [{ f: G.empujon + 3, expr: 'confused' }] }),
  ], [
    c(E.s07, [1.62, 1.72, 3.5], [1.45, 1.42, 0], 57),
    c(E.s08 - 1, [1.60, 1.68, 3.3], [1.45, 1.42, 0], 57),
  ], { gira: quieta([{ f: E.s07, a: 0 }], { vaiven: [{ f: G.empujon, a: 0, v: 0 }, { f: G.empujon + 7, a: -3.6, v: 0 }, { f: E.s08, a: -1.2, v: 0.6 }] }), beat: 'escalada' }),
  toma('S08', E.s08, E.s09, 'columpio', 0, 'and up they went.', [
    monta('hero', -1, 'sentado', 'smile', { cambios: [{ f: di('up') + 2, expr: 'laugh' }] }),
    monta('oso', 1, 'sentado', 'confused', { cambios: [{ f: di('up'), expr: 'wow' }] }),
  ], [
    c(E.s08, [0, 2.35, 3.65], [0, 2.2, 0], 76),
    c(E.s09 - 1, [0, 2.35, 3.5], [0, 2.2, 0], 75),
  ], { gira: conSala(SALA.s08), beat: 'escalada' }),
  toma('S09a', E.s09, s09b, 'columpio', 0, 'Higher…', [
    monta('hero', -1, 'sentado', 'grin', { mira: 0, cambios: [{ f: di('higher') + 7, expr: 'nervous' }] }),
  ], [
    c(E.s09, [-0.5, 1.95, 2.5], [-0.86, 1.80, 0], 50),
    c(s09b - 1, [-0.6, 1.92, 2.2], [-0.87, 1.80, 0], 50),
  ], { obturador: 0.34, gira: quieta(SALA.s09), beat: 'escalada' }),
  toma('S09b', s09b, E.s10, 'columpio', 0, 'higher…', [
    monta('oso', 1, 'sentado', 'nervous', { mira: 0, cambios: [{ f: di('higher', 1) + 6, expr: 'scared' }] }),
  ], [
    c(s09b, [0.5, 1.98, 2.5], [0.86, 1.82, 0], 50),
    c(E.s10 - 1, [0.6, 1.95, 2.2], [0.87, 1.82, 0], 50),
  ], { obturador: 0.34, gira: quieta(SALA.s09), beat: 'escalada' }),
  toma('S10', E.s10, E.s11, 'columpio', 0, 'right over the top!', [
    monta('hero', -1, 'sentado_viva', 'scared', { cambios: [{ f: di('over'), expr: 'shout' }, { f: di('top') + 3, expr: 'laugh' }] }),
    monta('oso', 1, 'sentado', 'scared', { cambios: [{ f: di('over') + 2, expr: 'agony' }] }),
  ], [
    c(E.s10, [0, 2.5, 3.9], [0, 2.48, 0], 80),
    c(E.s11 - 1, [0, 2.5, 3.78], [0, 2.48, 0], 80),
  ], { gira: conSala(SALA.s10), obturador: 0.24, lineas: [{ f: E.s10 + 5, d: 18 }], beat: 'escalada' }),
  // ------------------------------------------------------------------ S11, S12 · salen a rastras; a la niña no le ha pasado nada
  toma('S11a', E.s11, s11b, 'paseomar', 1, 'Grown men staggered out,', [
    act('oso', 0, -5, 'mareado', 'dazed', 0, { ropa: { skin: VERDE }, ruta: llaves(E.s11, s11b, (f) => { const u = (f - E.s11) / (s11b - E.s11); return { f, x: -0.32 + 0.15 * Math.sin(u * 7.0 + 0.4) - 0.10 * u, z: -5.0 + 2.2 * u, alzado: 0, recto: true }; }, 2) }),
    act('hero', 0.4, -6, 'mareado', 'dazed', 0, { semilla: 5, ropa: { skin: VERDE }, ruta: llaves(E.s11, s11b, (f) => { const u = (f - E.s11) / (s11b - E.s11); return { f, x: 0.60 - 0.13 * Math.sin(u * 7.6 + 1.2) + 0.12 * u, z: -6.3 + 2.4 * u, alzado: 0, recto: true }; }, 2) }),
  ], [
    c(E.s11, [0.25, 1.3, 1.7], [0.08, 1.62, -8], 45),
    c(s11b - 1, [0.2, 1.25, 1.35], [0.08, 1.45, -8], 45),
  ], { efectos: [{ tipo: 'estrellas', f: E.s11 - 6, personaje: 'oso' }, { tipo: 'estrellas', f: E.s11 - 16, personaje: 'hero' }], beat: 'consecuencia' }),
  toma('S11b', s11b, E.s12, 'paseomar', 1, 'barely able to walk.', [
    // cruza dando tumbos y se desploma hacia la izquierda, delante de la niña, que no se inmuta (en S12 sigue con la cabeza a la izquierda)
    act('oso', 0.28, -2.2, 'mareado', 'dazed', 0, { caeA: -1, ropa: { skin: VERDE }, ruta: llaves(s11b, di('walk'), (f) => { const u = (f - s11b) / (di('walk') - s11b); return { f, x: -0.28 + 0.56 * u + 0.08 * Math.sin(u * 4 * Math.PI), z: -2.7 + 0.5 * u, alzado: 0, recto: true }; }, 2), cambios: [{ f: di('walk'), accion: 'caer', expr: 'dazed' }] }),
    act('nina', -1.7, -3.2, 'caminar', 'lick', 1, { lleva: 'helado', hastaX: -0.52, hastaZ: -3.2, llega: 0.62, cambios: [{ f: di('walk') + 7, expr: 'confused' }] }),
  ], [
    // a ras de suelo: él se tambalea como un gigante y se desploma delante de la cámara (de frente era el mismo plano que S11a y se notaba el salto)
    c(s11b, [0.0, 0.44, 0.45], [-0.04, 1.32, -2.6], 55),
    c(di('walk') - 2, [-0.02, 0.38, 0.95], [-0.05, 1.16, -2.6], 55),
    c(E.s12 - 1, [-0.38, 0.32, 1.45], [-0.49, 0.72, -2.6], 55),
  ], { golpes: [di('walk') + 11], efectos: [{ tipo: 'estrellas', f: di('walk') + 11, pos: [-1.02, -1.10, -2.0] }, nube(di('walk') + 10, [0.34, 0.12, -2.95], [1.6, 0.6, 0], 0.5, 31), nube(di('walk') + 10, [-1.48, 0.12, -2.95], [-1.4, 0.6, 0], 0.5, 32)], beat: 'consecuencia' }),
  toma('S12', E.s12, E.s13, 'paseomar', 1, 'Wait, how?', [
    act('nina', 0.06, -1.7, 'quieto', 'lick', -1, { lleva: 'helado', cambios: [{ f: di('wait'), expr: 'confused', mira: 0 }, { f: di('how') + 1, expr: 'think', mira: 1 }] }),
    act('oso', 0.74, -3.4, 'tumbado', 'dazed', 0, { caeA: -1, ropa: { skin: VERDE } }),
  ], [
    c(E.s12, [0.2, 1.16, 0.95], [0.02, 1.0, -1.7], 44),
    c(di('how') - 3, [0.17, 1.14, 0.72], [0.02, 1.02, -1.7], 44),
    c(di('how') + 7, [0.10, 1.12, 0.30], [0.03, 1.06, -1.7], 42, S),
    c(E.s13 - 1, [0.09, 1.12, 0.22], [0.03, 1.07, -1.7], 42),
  ], { efectos: [{ tipo: 'estrellas', f: E.s12 - 4, pos: [-0.74, -1.02, -3.3] }], beat: 'giro' }),
  // ------------------------------------------------------------------ S13–S15 · el truco: el columpio está quieto y lo que gira es la sala
  toma('S13', E.s13, E.s14, 'columpio', 0, 'The swing hardly moved. The room did!', [
    monta('hero', -1, 'sentado', 'shout', { cambios: [{ f: di('hardly') + 4, expr: 'scared' }, { f: di('moved'), expr: 'confused', mira: 0 }, { f: di('room', 1) + 2, expr: 'shock' }] }),
    monta('oso', 1, 'sentado', 'agony', { cambios: [{ f: di('hardly') + 6, expr: 'scared' }, { f: di('moved') + 3, expr: 'confused', mira: 0 }, { f: di('room', 1) + 4, expr: 'wow' }] }),
    sube1(E.s13, E.s14, SALA.s13, { desde: di('room', 1) - 6 }),
    baja2(E.s13, E.s14, SALA.s13, { desde: di('room', 1) - 6 }),
  ], [
    c(E.s13, [0, 2.45, 3.9], [0, 2.35, 0], 78),
    c(di('the', 3) - 1, [0, 2.35, 3.5], [0, 2.25, 0], 76),
    c(fin('did') + 6, [0.5, 1.2, 14.2], [0, 1.55, 0], 60, L),
    c(E.s14 - 1, [0.55, 1.15, 14.5], [0, 1.55, 0], 60),
  ], { gira: { eje: EJE, sala: [...SALA.s13], cam: [{ f: E.s13, a: -62, v: 3.0 }, { f: E.s13 + 33, a: 0, v: 0 }] }, beat: 'giro' }),
  toma('S14', E.s14, E.s15, 'columpio', 0, 'The whole living room was a giant box,', [
    monta('hero', -1, 'sentado', 'wow', { cambios: [{ f: di('giant'), expr: 'laugh' }] }),
    monta('oso', 1, 'sentado', 'scared'),
    sube1(E.s14, E.s15, SALA.s14),
    baja2(E.s14, E.s15, SALA.s14),
    act('nina', -3.5, 8.3, 'asustarse', 'wow', 1, { alzado: SUELO, cambios: [{ f: di('giant') - 1, expr: 'laugh', accion: 'celebrar' }] }),
  ], [
    c(E.s14, [-5.7, -1.35, 14.2], [-0.2, 1.7, 0], 62),
    c(E.s15 - 1, [-4.4, -1.2, 12.9], [-0.25, 1.75, 0], 62),
  ], { gira: quieta(SALA.s14), beat: 'explicacion' }),
  toma('S15a', E.s15, s15b, 'columpio', 0, 'and outside, workers', [
    // (sin `delante`: aquí la cámara mira desde un lado y el truco solo vale mirando de frente)
    monta('hero', -1, 'sentado', 'laugh', { delante: undefined }),
    monta('oso', 1, 'sentado', 'scared', { delante: undefined }),
    sube1(E.s15, s15b, SALA.s15, { cambios: [{ f: di('workers'), expr: 'agony' }] }),
  ], [
    c(E.s15, [4.15, -1.45, 5.7], [2.55, -0.30, 1.2], 56),
    c(s15b - 1, [3.85, -1.4, 5.2], [2.6, -0.36, 1.2], 56),
  ], { obturador: 0.34, gira: quieta(SALA.s15), beat: 'explicacion' }),
  toma('S15b', s15b, E.s16, 'columpio', 0, 'spun it right around you!', [
    monta('hero', -1, 'sentado', 'shout', { delante: undefined }),
    monta('oso', 1, 'sentado', 'agony', { delante: undefined }),
    // el otro, tan tranquilo: una mano en la rueda y en la otra la merienda
    baja2(s15b, E.s16, SALA.s15, { lleva: 'bocadillo', mira: -1, x: -3.5, manos: llaves(s15b, E.s16, (f) => { const g = giroEn([...SALA.s15], f), sorbo = Math.sin((f - s15b) * 0.16) * 0.05; return { f, l: [-3.95, SUELO + 1.10 + sorbo, 2.1] as V3, r: manoObrero(g, -1) }; }) }),
  ], [
    c(s15b, [-4.35, -1.45, 5.7], [-2.75, -0.30, 1.2], 56),
    c(E.s16 - 1, [-4.05, -1.4, 5.2], [-2.8, -0.36, 1.2], 56),
  ], { obturador: 0.34, gira: quieta(SALA.s15), beat: 'explicacion' }),
  // ------------------------------------------------------------------ S16 · todo atornillado
  toma('S16a', E.s16, E.s16b, 'columpio', 0, 'The table,', [], [
    c(E.s16, [-0.75, 3.05, 1.3], [-1.36, 4.25, -1.62], 42),
    c(E.s16b - 1, [-0.8, 3.1, 1.0], [-1.36, 4.27, -1.62], 42),
  ], { gira: quieta(SALA.s16), golpes: [G.tornillo[0] + 2], beat: 'explicacion' }),
  toma('S16b', E.s16b, E.s16c, 'columpio', 0, 'the piano,', [], [
    // entre el cochecito y la butaca: el piano entero, sin nada delante
    c(E.s16b, [0.86, 2.75, -0.10], [1.42, 4.10, -2.3], 60),
    c(E.s16c - 1, [0.95, 2.95, -0.50], [1.42, 4.15, -2.3], 60),
  ], { gira: quieta(SALA.s16), golpes: [G.tornillo[1] + 2], beat: 'explicacion' }),
  toma('S16c', E.s16c, E.s16d, 'columpio', 0, 'even the baby carriage…', [], [
    c(E.s16c, [0.1, 3.3, 1.6], [0.38, 4.35, -1.6], 42),
    c(E.s16d - 1, [0.3, 3.5, 0.9], [0.38, 4.36, -1.6], 42),
  ], { gira: quieta(SALA.s16), golpes: [G.tornillo[2] + 2], beat: 'explicacion' }),
  toma('S16d', E.s16d, E.s17, 'columpio', 0, 'all bolted down!', [
    monta('hero', -1, 'sentado', 'wow', { mira: 0, cambios: [{ f: di('bolted') + 3, expr: 'laugh' }] }),
    monta('oso', 1, 'sentado', 'shock', { mira: 0, cambios: [{ f: di('bolted') + 5, expr: 'nervous' }] }),
  ], [
    c(E.s16d, [0, 2.35, 3.7], [0, 2.85, -0.5], 78),
    c(E.s17 - 1, [0, 2.3, 3.45], [0, 2.85, -0.5], 77),
  ], { gira: quieta(SALA.s16), beat: 'explicacion' }),
  // ------------------------------------------------------------------ S17, S18 · el tren de al lado
  toma('S17', E.s17, E.s18, 'trenesc', 0, "It's like when the train next to yours pulls out,", [
    act('viajero', -0.42, 0.98, 'sentado', 'smile_closed', 0, { asiento: 0.54, cambios: [{ f: di('train') + 2, expr: 'smile', mira: 1 }, { f: di('pulls') + 3, expr: 'confused' }, { f: di('out', 1), expr: 'nervous' }] }),
  ], [
    c(E.s17, [0.02, 1.45, 3.45], [-0.17, 1.26, 0], 50),
    c(E.s18 - 1, [-0.02, 1.43, 3.1], [-0.19, 1.26, 0], 50),
  ], { beat: 'explicacion' }),
  toma('S18', E.s18, E.s19, 'trenesc', 0, "and your stomach swears you're moving.", [
    act('viajero', -0.42, 0.98, 'atrapado', 'scared', 1, { asiento: 0.54, paso: 0.7, manos: [{ f: E.s18, l: [-0.86, 0.86, 1.1], r: [0.02, 0.86, 1.1] }], cambios: [{ f: di('swears'), expr: 'shout' }, { f: G.tren[1] + 3, expr: 'shock', accion: 'sentado' }, { f: di('moving') + 5, expr: 'nervous', mira: 0 }] }),
  ], [
    c(E.s18, [-0.06, 1.45, 3.0], [-0.28, 1.28, 0], 50),
    c(E.s19 - 1, [-0.13, 1.43, 2.75], [-0.35, 1.29, 0], 50),
  ], { golpes: [], beat: 'explicacion' }),
  // ------------------------------------------------------------------ S19, S20 · el físico que se sabía el truco
  toma('S19', E.s19, E.s20, 'columpio', 0, 'One physicist took the ride knowing the trick…', [
    // la libreta, en la mano de fuera, delante del respaldo rojo (en la otra, la cuerda pasaba por encima del dibujo); con la otra se coge a la cuerda
    monta('sabio', -1, 'atrapado', 'proud', { mira: -1, paso: 0, lleva: 'libreta', manos: [{ f: E.s19, l: [-1.06, 1.44, 0.3], r: [-0.50, 1.66, 0.655] }, { f: di('knowing') - 2, l: [-1.06, 1.44, 0.3], r: [-0.50, 1.66, 0.655] }, { f: di('knowing') + 6, l: [-1.10, 1.56, 0.3], r: [-0.50, 1.66, 0.655] }], cambios: [{ f: di('took'), expr: 'smile' }, { f: di('knowing'), expr: 'proud' }, { f: di('trick') + 4, expr: 'grin' }] }),
  ], [
    c(E.s19, [-0.3, 2.05, 3.1], [-0.8, 1.68, 0], 50),
    c(E.s20 - 1, [-0.45, 1.98, 2.5], [-0.84, 1.74, 0], 48),
  ], { gira: quieta(SALA.s19), beat: 'consecuencia' }),
  toma('S20', E.s20, E.s21, 'columpio', 0, 'and his stomach still dropped!', [
    monta('sabio', -1, 'sentado', 'nervous', { mira: 0, cambios: [{ f: di('stomach', 1) - 2, expr: 'shock' }, { f: di('still') + 2, expr: 'agony', accion: 'sentado_viva', ropa: { skin: VERDE } }] }),
  ], [
    c(E.s20, [-0.5, 1.98, 2.8], [-0.84, 1.80, 0], 52),
    c(E.s21 - 1, [-0.58, 1.95, 2.55], [-0.85, 1.80, 0], 52),
  ], { gira: conSala(SALA.s20, { tumba: true }), obturador: 0.34, lineas: [{ f: di('still'), d: 16 }], beat: 'consecuencia' }),
  // ------------------------------------------------------------------ S21–S23 · cerrar los ojos… y abrirlos hoy
  toma('S21', E.s21, E.s22, 'columpio', 0, 'The only escape?', [
    monta('hero', -1, 'sentado', 'shout', { cambios: [{ f: di('escape') + 2, expr: 'scared' }] }),
    monta('oso', 1, 'sentado_viva', 'agony'),
  ], [
    c(E.s21, [0, 2.2, 3.6], [0, 2.1, 0], 72),
    c(E.s22 - 1, [0, 2.15, 3.3], [0, 2.05, 0], 72),
  ], { obturador: 0.34, gira: quieta(SALA.s21), beat: 'remate' }),
  toma('S22', E.s22, E.s23, 'columpio', 0, 'Closing your eyes.', [
    monta('hero', -1, 'sentado', 'scared', { mira: 0, cambios: [{ f: G.cierra, expr: 'smile_closed' }] }),
  ], [
    c(E.s22, [-0.72, 1.92, 2.5], [-0.88, 1.80, 0], 48),
    c(E.s23 - 1, [-0.8, 1.9, 2.15], [-0.89, 1.80, 0], 48),
  ], { obturador: 0.34, gira: quieta(SALA.s22, { oculta: [G.cierra + 5, E.s23] }), beat: 'remate' }),
  toma('S23', E.s23, E.s24, 'columpio', 1, 'And it still works.', [
    monta('bavaro', -1, 'sentado', 'smile_closed', { mira: 0, cambios: [{ f: di('it', 1), expr: 'shock' }, { f: di('works'), expr: 'agony', accion: 'sentado_viva' }] }),
  ], [
    c(E.s23, [-0.8, 1.9, 2.15], [-0.89, 1.80, 0], 48),
    c(E.s24 - 1, [-0.7, 1.95, 2.9], [-0.86, 1.80, 0], 52),
  ], { obturador: 0.34, gira: quieta(SALA.s23), lineas: [{ f: di('works'), d: 12 }], beat: 'remate' }),
  // ------------------------------------------------------------------ S24, S25 · la Oktoberfest, y la broma del sombrero
  toma('S24', E.s24, E.s25, 'oktober', 0, "It's the oldest ride at Oktoberfest…", [
    act('camarera', 1.15, 0.6, 'presentar', 'grin', -1, { lleva: 'jarra', cambios: [{ f: di('oktoberfest') + 8, expr: 'laugh' }] }),
  ], [
    c(E.s24, [4.2, 9.5, 17], [3.4, 9.5, -14], 62),
    c(di('oktoberfest') + 6, [0.45, 1.9, 6.8], [-0.75, 3.5, -9], 60, L),
    c(E.s25 - 1, [0.35, 1.8, 6.2], [-0.75, 3.5, -9], 60),
  ], { beat: 'remate' }),
  // sale mareado, frena delante de la cerveza y el sombrero sigue solo: el que no se caía nunca acaba de tapadera
  toma('S25', E.s25, T, 'oktober', 1, 'right next to the beer!', [
    act('bavaro', -1.7, -3.0, 'mareado', 'dazed', 0, { ropa: { skin: VERDE }, ruta: llaves(E.s25, HAT, (f) => { const u = (f - E.s25) / (HAT - E.s25), q = 1 - (1 - u) ** 2; return { f, x: -2.2 + 0.50 * q + 0.10 * Math.sin(u * 8) * (1 - u), z: -4.4 + 2.05 * q, alzado: 0, recto: true }; }, 2), cambios: [{ f: di('beer') - 3, expr: 'love', mira: 1 }, { f: HAT, accion: 'asustarse', expr: 'shock' }, { f: G.chof + 4, accion: 'quieto', expr: 'confused' }, { f: G.chof + 20, accion: 'encogerse', expr: 'smile' }] }),
    act('camarera', -0.12, -2.6, 'jarras', 'grin', -1, { cambios: [{ f: HAT + 6, expr: 'wow' }, { f: G.chof + 6, expr: 'laughcry', accion: 'carcajada' }] }),
  ], [
    // más abierta y más cerca: los dos grandes y el letrero entero hasta el último cuadro (con fov 54 se cortaba la W)
    c(E.s25, [0.02, 1.42, 2.05], [-2.18, 2.05, -8.5], 61),
    c(G.chof - 6, [-0.04, 1.40, 1.80], [-2.18, 1.97, -8.5], 61),
    c(T - 1, [-0.10, 1.38, 1.55], [-2.18, 1.90, -8.5], 61),
  ], { golpes: [G.chof], efectos: [
    { tipo: 'estrellas', f: E.s25 - 14, personaje: 'bavaro' },
    { tipo: 'sombrero', f: HAT, de: 'bavaro', vel: [0, 2.6, 0], vueltas: 1, fin: [CERVEZA.x, 1.66, CERVEZA.z + 0.05] },
    ...[-1, 1].flatMap((s, i) => [nube(G.chof, [CERVEZA.x + s * 0.20, 1.50, CERVEZA.z + 0.30], [s * 1.9, 1.7, 0.3], 0.40, 41 + i), nube(G.chof, [CERVEZA.x + s * 0.12, 1.46, CERVEZA.z + 0.34], [s * 0.9, 0.7, 0.5], 0.32, 43 + i), nube(G.chof + 2, [CERVEZA.x + s * 0.26, 1.42, CERVEZA.z + 0.32], [s * 1.3, 0.3, 0.4], 0.26, 45 + i)]),
  ], beat: 'remate' }),
];
