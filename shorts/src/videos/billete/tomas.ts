// Lista de tomas del vídeo del billete chivato (28-12-2026). Los cuadros salen de la voz (tiempos.ts), así que al cambiar la voz las tomas,
// el billete, la caja y las luces se vuelven a colocar solos. Se convierte en proyecto.json con herramientas/plan_manual.ts.
import type { ActorToma, ClaveCam, Efecto, Toma, V3 } from '../../motor/tipos';
import { PERSONAJES as P } from './personajes';
import { E, G, TOTAL as T, billeteEn, di, enBajo, enBorde, entre, fin } from './tiempos';

export const PERSONAJES = P;
export const TITULO = 'The Ten-Euro Bill That Catches Robbers';
export const TOTAL = T;

const S: Partial<ClaveCam> = { curva: 'salida' };
const L: Partial<ClaveCam> = { glide: true };
const c = (f: number, pos: V3, look: V3, fov: number, o: Partial<ClaveCam> = {}): ClaveCam => ({ f: Math.round(f), pos, look, fov, ...o });
const HORA: Partial<Record<Toma['lugar'], Toma['hora']>> = { rotterdam: 'noche', codigo19: 'noche' };
const toma = (id: string, a: number, b: number, lugar: Toma['lugar'], variante: number, texto: string, actores: ActorToma[], camara: ClaveCam[], o: Partial<Toma> = {}): Toma => ({
  id, a, b, lugar, hora: lugar === 'burgerh' && variante === 0 ? 'noche' : (HORA[lugar] ?? 'dia'), clima: 'despejado', variante, actores, camara, dof: { cInf: 6 }, entrada: 'corte', texto, ...o,
});
const act = (personaje: string, x: number, z: number, accion: ActorToma['accion'], expr: ActorToma['expr'], mira: -1 | 0 | 1 = 0, o: Partial<ActorToma> = {}): ActorToma => ({ personaje, x, z, accion, expr, mira, ...o });
/** llaves cada `d` cuadros para lo que va pegado a algo que se mueve */
const llaves = <K,>(a: number, b: number, f: (f: number) => K, d = 1): K[] => Array.from({ length: Math.ceil((b - a) / d) + 1 }, (_, i) => f(Math.min(b, a + i * d)));
const nube = (f: number, pos: V3, vel: V3, tam: number, sem: number): Efecto => ({ tipo: 'nube', f, pos, vel, tam, sem });
/** camino por llaves [cuadro, x, z] (recto entre dos) */
const camino = (...K: [number, number, number][]): NonNullable<ActorToma['ruta']> => K.map(([f, x, z]) => ({ f: Math.round(f), x, z, alzado: 0, recto: true }));

/** la mano que lleva el billete, pegada a su borde (lado de la pantalla: −1 izquierda, 1 derecha) */
const agarra = (a: number, b: number, v: number, borde: -1 | 1, mano: 'l' | 'r', otra?: V3) => llaves(a, b, (f) => { const q = billeteEn(Math.min(f, b - 1), v); const p = q ? enBorde(q, borde) : ([0.3, 1.1, 0.5] as V3); return { f, [mano]: p, ...(otra ? { [mano === 'l' ? 'r' : 'l']: otra } : {}) }; });

/** la ropa del ladrón con la pintura encendida, y con la estrella del árbol; y la de la ducha */
const RAYAS = { antifaz: '#241a34', lana: ['#6a3ac2', '#ffb21e'] as [string, string], rayasH: '#4a2c8c' };
const BRILLA = { atraco: { ...RAYAS, brilla: 1 } };
const ESTRELLA = { atraco: { ...RAYAS, brilla: 1, estrella: true } };
const NORMAL = { atraco: RAYAS };
const DUCHA = { atraco: { antifaz: '#241a34', ducha: ['#7ad8f0', '#ff7ab0'] as [string, string], rayasH: '#4a2c8c' } };

export const TOMAS: Toma[] = [
  // ------------------------------------------------------------------ S01, S02 · el gancho: el billete que se chiva
  toma('S01', E.s01, E.s02, 'burgerh', 0, 'Steal this ten-euro bill, and it will tell on you!', [
    act('ladron', 0.20, 0.82, 'empujar', 'evil', -1, {
      manos: llaves(E.s01, E.s02, (f) => { const q = billeteEn(f, 0)!, w = entre([[G.tira, 0], [G.tira + 6, 1]], f)[0], b = enBorde(q, 1).map((v, i) => v + (enBajo(q, -0.11 * (q.k ?? 1))[i] - v) * w), u = entre([[E.s01, 0], [G.toca + 2, 1]], f)[0]; return { f, l: [0.20 + (b[0] - 0.20) * u, 1.10 + (b[1] - 1.10) * u, 0.45 + (b[2] - 0.45) * u] as V3 }; }),
      cambios: [{ f: G.toca + 1, expr: 'grin' }, { f: G.toca + 11, expr: 'pained' }, { f: G.tira + 1, expr: 'laugh' }, { f: di('it') + 2, expr: 'confused' }, { f: G.grita + 2, expr: 'shock' }, { f: G.senala + 6, expr: 'nervous' }],
      globo: 'sudor', globoF: G.grita + 5,
    }),
  ], [
    c(E.s01, [0.47, 1.62, -1.16], [0.42, 1.53, 0.75], 50),
    c(G.tira, [0.47, 1.62, -1.02], [0.42, 1.54, 0.75], 50),
    c(G.tira + 13, [0.44, 1.60, -0.92], [0.39, 1.64, 0.75], 51, S),
    c(E.s02 - 1, [0.425, 1.60, -0.82], [0.37, 1.65, 0.75], 51),
  ], { golpes: [G.grita + 1], lineas: [{ f: G.grita, d: 12 }], beat: 'gancho' }),
  toma('S02', E.s02, E.s03, 'burgerh', 0, "And no, there's no chip inside.", [
    act('ladron', 0.50, 0.85, 'alzar', 'confused', 0, {
      manos: llaves(E.s02, E.s03, (f) => { const q = billeteEn(Math.min(f, E.s03 - 1), 0)!; return { f, l: enBorde(q, -1), r: enBorde(q, 1) }; }),
      cambios: [{ f: di('no') + 3, expr: 'determined' }, { f: G.papa + 6, expr: 'shock' }, { f: G.papa + 15, expr: 'lick' }],
    }),
  ], [
    c(E.s02, [0.50, 1.32, -0.75], [0.50, 1.66, 0.85], 58),
    c(E.s03 - 1, [0.50, 1.36, -0.55], [0.50, 1.66, 0.85], 57),
  ], { dof: { cInf: 6, nitido: [[0.5, 1.95, 0.52]] }, beat: 'gancho' }),
  // ------------------------------------------------------------------ S03–S06 · el atraco perfecto
  toma('S03', E.s03, E.s04, 'rotterdam', 0, 'Say you rob this burger place in Rotterdam.', [
    act('ladron', -0.75, -2.35, 'puntillas', 'evil', 1, { hastaX: 0.80, hastaZ: -2.25, cambios: [{ f: di('burger'), expr: 'grin' }] }),
  ], [
    c(E.s03, [-0.35, 1.5, 1.9], [0.10, 4.75, -4], 54),
    c(di('burger') - 2, [0.15, 1.30, 0.9], [0.25, 2.45, -4], 56, L),
    c(E.s04 - 1, [0.30, 1.25, 0.45], [0.36, 2.05, -4], 56),
  ], { beat: 'lugar' }),
  toma('S04a', E.s04, E.s04b, 'burgerh', 0, 'The cashier hands you the cash…', [
    act('cajera', 0.12, -0.72, 'empujar', 'scared', 1, { lleva: 'fajo', globo: 'sudor', globoF: E.s04 - 10, manos: [{ f: E.s04, r: [0.38, 1.10, -0.20] }, { f: G.pasa[0] - 3, r: [0.40, 1.12, -0.20] }, { f: G.pasa[0] + 4, r: [0.46, 1.22, 0.02] }, { f: E.s04b, r: [0.46, 1.24, 0.04] }], cambios: [{ f: G.pasa[0], expr: 'nervous' }] }),
  ], [
    c(E.s04, [0.05, 1.74, 1.85], [0.08, 1.33, -0.7], 52),
    c(E.s04b - 1, [0.05, 1.70, 1.70], [0.08, 1.35, -0.7], 51),
  ], { beat: 'escalada' }),
  toma('S04b', E.s04b, E.s05, 'burgerh', 0, 'plus one very special bill.', [
    act('ladron', 0.20, 0.86, 'quieto', 'love', -1, { cambios: [{ f: G.saca, expr: 'wow' }, { f: di('bill', 1), expr: 'love' }] }),
  ], [
    c(E.s04b, [0.60, 1.88, -0.95], [0.52, 1.44, 0.04], 50),
    c(E.s05 - 1, [0.56, 1.86, -0.90], [0.44, 1.49, 0.04], 49),
  ], { dof: { cInf: 6, nitido: [[0.55, 1.35, 0.04]] }, beat: 'escalada' }),
  toma('S05a', E.s05, E.s05b, 'rotterdam', 0, 'You run out the door, laughing…', [
    act('ladron', 2.05, -5.1, 'correr', 'grin', 0, { lleva: 'sacob', ruta: camino([E.s05, 2.05, -5.15], [G.portazo - 2, 2.05, -4.15], [E.s05b, 1.22, -1.1]), cambios: [{ f: G.portazo - 1, expr: 'laugh' }] }),
  ], [
    c(E.s05, [1.05, 0.72, 0.9], [1.92, 1.42, -4], 48),
    c(G.portazo - 2, [1.0, 0.72, 0.9], [1.9, 1.40, -4], 48),
    c(E.s05b - 1, [0.62, 0.78, 1.8], [1.30, 1.36, -4], 50),
  ], { golpes: [G.portazo], efectos: [nube(G.portazo, [1.25, 0.25, -3.6], [-1.4, 0.7, 0.6], 0.5, 11), nube(G.portazo, [2.85, 0.25, -3.6], [1.4, 0.7, 0.6], 0.5, 12), nube(G.portazo + 2, [2.05, 0.18, -3.4], [0.2, 0.9, 0.8], 0.45, 13)], beat: 'escalada' }),
  toma('S05b', E.s05b, E.s06, 'rotterdam', 0, 'and nothing happens.', [
    act('ladron', 1.10, -1.2, 'quieto', 'scared', -1, { lleva: 'sacob', cambios: [{ f: G.frena + 6, mira: 1, expr: 'confused' }, { f: di('happens') - 2, mira: 0, expr: 'smile' }, { f: di('happens') + 9, expr: 'grin' }] }),
  ], [
    c(E.s05b, [0.82, 1.12, 1.55], [1.0, 1.28, -1.2], 50),
    c(E.s06 - 1, [0.90, 1.20, 1.05], [1.05, 1.32, -1.2], 50),
  ], { efectos: [nube(E.s05b + 1, [1.0, 0.1, -1.0], [-0.9, 0.5, 0.3], 0.3, 14), nube(E.s05b + 1, [1.3, 0.1, -1.0], [0.9, 0.5, 0.3], 0.3, 15)], beat: 'quiebre' }),
  toma('S06', E.s06, E.s07, 'rotterdam', 0, 'Nothing you can see!', [
    act('ladron', 1.10, -1.2, 'quieto', 'proud', 0, { lleva: 'sacob', cambios: [{ f: di('can') + 2, expr: 'laugh' }, { f: G.chispa, ropa: BRILLA }, { f: G.chispa + 9, ropa: NORMAL, expr: 'confused' }] }),
  ], [
    c(E.s06, [0.95, 1.40, 0.95], [1.1, 1.36, -1.2], 47),
    c(E.s07 - 1, [1.02, 1.44, 0.22], [1.1, 1.42, -1.2], 45),
  ], { beat: 'quiebre' }),
  // ------------------------------------------------------------------ S07 · lo que pasó de verdad
  toma('S07a', E.s07, E.s07b, 'burgerh', 0, 'But when that bill left its clip,', [], [
    c(E.s07, [0.59, 1.43, -1.10], [0.60, 1.35, 0.06], 55),
    c(G.clac - 1, [0.59, 1.42, -1.02], [0.60, 1.34, 0.06], 54),
    c(E.s07b - 1, [1.02, 1.60, -1.36], [1.20, 1.62, 0.12], 60, L),
  ], { golpes: [G.clac + 1], dof: { cInf: 6, foco: [0.55, 1.2, 0.04] }, beat: 'explicacion' }),
  toma('S07b', E.s07b, E.s07c, 'burgerh', 0, 'it woke up an orange box over the door…', [], [
    c(E.s07b, [0.80, 2.15, 1.7], [0.25, 3.0, 6.0], 50),
    c(G.despierta - 1, [0.42, 2.36, 2.9], [0.10, 2.98, 6.0], 46, S),
    c(E.s07c - 1, [0.10, 2.55, 3.85], [0, 2.97, 6.0], 43),
  ], { golpes: [G.despierta], dof: { cInf: 5, foco: [0, 2.95, 6.0] }, beat: 'explicacion' }),
  toma('S07c', E.s07c, E.s08, 'burgerh', 0, 'and it sprayed you on your way out!', [
    act('ladron', 0, 5.0, 'correr', 'laugh', 1, { lleva: 'sacob', paso: 0.42, ruta: camino([E.s07c, 0, 5.10], [G.escupe + 12, 0, 5.72], [E.s08, 0, 6.05]) }),
  ], [
    c(E.s07c, [-2.05, 1.32, 3.75], [0.1, 1.86, 5.9], 58),
    c(E.s08 - 1, [-1.88, 1.38, 3.9], [0.1, 1.86, 5.9], 57),
  ], { dof: { cInf: 5, foco: [0, 2.0, 5.9] }, beat: 'explicacion' }),
  // ------------------------------------------------------------------ S08 · ni se ve, ni huele, ni se quita
  toma('S08a', E.s08, E.s08b, 'bano19', 0, "You can't see it.", [
    act('ladron', 0.02, 0.5, 'pensar', 'confused', -1, { lleva: 'lupa', cambios: [{ f: di('see', 1), expr: 'think' }] }),
  ], [
    c(E.s08, [0.05, 1.42, 2.55], [0.05, 1.24, 0.3], 47),
    c(E.s08b - 1, [0.03, 1.40, 2.25], [0.03, 1.26, 0.3], 46),
  ], { beat: 'explicacion' }),
  toma('S08b', E.s08b, E.s08c, 'bano19', 0, "You can't smell it.", [
    act('ladron', 0.02, 0.5, 'oler', 'smile_closed', -1, { cambios: [{ f: di('smell') + 7, expr: 'confused', accion: 'encogerse', mira: 0 }] }),
  ], [
    // algo más abierta: al agacharse a olerse, el gorro se salía por el lado
    c(E.s08b, [-0.11, 1.46, 2.12], [-0.045, 1.38, 0.3], 55),
    c(E.s08c - 1, [-0.05, 1.46, 2.00], [0.015, 1.38, 0.3], 55),
  ], { beat: 'explicacion' }),
  toma('S08c', E.s08c, E.s09, 'bano19', 0, "And it won't wash off!", [
    act('ladron', 0, -0.62, 'empujar', 'determined', -1, {
      // el brazo sale de la espuma y se restriega la cara, cada vez más deprisa; al final se le cae
      alzado: -0.10, lleva: 'cepillob', ropa: DUCHA, manos: llaves(E.s08c, E.s09, (f) => { const k = 1 - entre([[fin('off') - 4, 0], [fin('off') + 3, 1]], f)[0], w = (f - E.s08c) * 1.05; return { f, l: [-0.37 + 0.03 * k * Math.cos(w * 0.5), 1.17 + 0.08 * k * Math.sin(w) - 0.08 * (1 - k), -0.62] as V3 }; }),
      cambios: [{ f: di('wash') + 4, expr: 'furious' }, { f: fin('off') - 2, expr: 'cry' }],
    }),
  ], [
    c(E.s08c, [0.02, 1.50, 2.12], [0, 1.16, -0.6], 49),
    c(E.s09 - 1, [0, 1.46, 1.76], [0, 1.20, -0.6], 48),
  ], { beat: 'explicacion' }),
  // ------------------------------------------------------------------ S09, S10 · la luz morada
  toma('S09a', E.s09, E.s09b, 'poli19', 0, 'Then the police turn on a purple light…', [
    act('ladron', -0.30, -0.95, 'quieto', 'whistle', 0, { cambios: [{ f: di('police'), expr: 'smile' }, { f: G.morada, ropa: BRILLA }, { f: G.morada + 4, expr: 'shock', accion: 'asustarse' }] }),
    act('poli1', 0.66, 0.15, 'empujar', 'stern', -1, { lleva: 'lamparauv', manos: [{ f: E.s09, l: [0.34, 1.02, 0.3] }, { f: di('turn'), l: [0.27, 1.27, 0.3] }, { f: E.s09b, l: [0.26, 1.28, 0.3] }], cambios: [{ f: G.morada + 5, expr: 'grin' }] }),
  ], [
    c(E.s09, [0.17, 1.46, 3.78], [0.12, 1.30, -1.2], 50),
    c(E.s09b - 1, [0.14, 1.44, 3.36], [0.09, 1.30, -1.2], 49),
  ], { beat: 'explicacion' }),
  toma('S09b', E.s09b, E.s10, 'poli19', 0, 'and you glow like a Christmas tree!', [
    act('ladron', -0.24, -0.72, 'quieto', 'scared', 1, { ropa: BRILLA, cambios: [{ f: di('christmas') - 2, expr: 'shock' }, { f: G.estrella, ropa: ESTRELLA, expr: 'dazed' }, { f: G.estrella + 6, expr: 'nervous', mira: 0 }] }),
  ], [
    c(E.s09b, [0.18, 1.34, 2.45], [0.22, 1.26, -1.0], 52),
    c(E.s10 - 1, [0.18, 1.38, 2.05], [0.21, 1.32, -1.0], 52),
  ], { golpes: [G.estrella + 1], beat: 'explicacion' }),
  toma('S10a', E.s10, E.s10b, 'codigo19', 0, 'Every shop even gets its own secret code,', [], [
    c(E.s10, [0, 1.50, 1.85], [0, 1.44, -0.62], 50),
    c(E.s10b - 1, [0, 1.49, 1.42], [0, 1.45, -0.62], 48),
  ], { dof: { cInf: 5, foco: [0, 1.45, -0.6] }, beat: 'explicacion' }),
  toma('S10b', E.s10b, E.s11, 'codigo19', 1, "so the glow says exactly where you've been.", [
    act('ladron', -0.44, -0.55, 'quieto', 'smile', 1, { ropa: BRILLA, globo: 'sudor', globoF: G.mapa + 6, cambios: [{ f: G.mapa + 2, expr: 'shock' }, { f: fin('where'), expr: 'nervous', mira: 0 }] }),
    act('poli2', 0.64, -0.62, 'empujar', 'think', -1, { manos: [{ f: E.s10b, l: [0.36, 0.98, -0.6] }, { f: G.mapa - 9, l: [0.36, 0.98, -0.6] }, { f: G.mapa, l: [0.27, 1.68, -0.62] }, { f: E.s11, l: [0.27, 1.69, -0.62] }], cambios: [{ f: G.mapa, expr: 'grin' }] }),
  ], [
    c(E.s10b, [0.10, 1.60, 2.85], [0.08, 1.56, -1.45], 50),
    c(E.s11 - 1, [0.12, 1.63, 2.62], [0.11, 1.60, -1.45], 50),
  ], { beat: 'explicacion' }),
  // ------------------------------------------------------------------ S11–S13 · el problema: los despistes
  toma('S11', E.s11, E.s12, 'burgerh', 2, 'There was just one problem: the workers kept forgetting.', [
    act('cajera', 0.24, -0.72, 'quieto', 'smile', 0, { cambios: [{ f: di('problem') + 4, expr: 'tired' }, { f: di('kept') - 2, expr: 'bored', mira: 1 }, { f: di('forgetting') - 2, expr: 'think', accion: 'pensar' }] }),
  ], [
    c(E.s11, [0.58, 1.44, 1.50], [0.46, 1.20, 0.2], 48),
    c(di('problem') + 2, [0.53, 1.46, 1.48], [0.44, 1.22, 0.2], 47),
    c(di('workers') + 4, [0.40, 1.62, 1.86], [0.34, 1.38, -0.7], 48, L),
    c(E.s12 - 1, [0.37, 1.62, 1.66], [0.33, 1.38, -0.7], 47),
  ], { dof: { cInf: 6, nitido: [[0.55, 1.35, 0.04]] }, beat: 'quiebre' }),
  toma('S12a', E.s12, E.s12b, 'burgerh', 2, "They'd grab that bill to make change…", [
    act('cajera', 0.24, -0.72, 'empujar', 'tired', 1, { manos: llaves(E.s12, E.s12b, (f) => { const q = billeteEn(f, 2)!, b = enBorde(q, -1), u = entre([[E.s12 + 2, 0], [G.despiste - 3, 1]], f)[0]; return { f, r: [0.45 + (b[0] - 0.45) * u, 1.08 + (b[1] - 1.08) * u, -0.30 + (b[2] + 0.30) * u] as V3 }; }), cambios: [{ f: di('make'), expr: 'smile_closed', mira: 0 }] }),
  ], [
    // muy cerca del billete asustado (S11 acaba en plano medio: si no, el corte parece un salto) y se abre cuando ella lo coge
    c(E.s12, [0.74, 1.52, 1.08], [0.52, 1.39, -0.3], 52),
    c(G.despiste - 1, [0.77, 1.54, 1.16], [0.54, 1.40, -0.35], 52),
    c(E.s12b - 1, [0.78, 1.72, 1.76], [0.46, 1.205, -0.7], 54, L), // baja un poco: el billete queda por encima del subtítulo
  ], { dof: { cInf: 6, nitido: [[0.45, 1.4, 0.3]] }, beat: 'quiebre' }),
  // la puerta revienta: los dos entran corriendo hacia la cámara
  toma('S12b', E.s12b, E.s12c, 'burgerh', 1, 'and boom! Police…', [
    act('poli1', -0.34, 8.7, 'correr', 'furious', 0, { ruta: camino([E.s12b, -0.32, 8.7], [G.bum - 1, -0.32, 7.45], [G.bum + 8, -0.33, 5.30], [G.bum + 14, -0.37, 4.72], [E.s12c, -0.38, 4.60]), cambios: [{ f: G.bum + 11, accion: 'dedo', expr: 'shout' }] }),
    act('poli2', 0.36, 9.4, 'correr', 'shout', 0, { ruta: camino([E.s12b, 0.36, 9.4], [G.bum - 1, 0.36, 8.0], [G.bum + 10, 0.38, 5.50], [G.bum + 16, 0.42, 5.02], [E.s12c, 0.43, 4.90]), cambios: [{ f: G.bum + 14, accion: 'alto', expr: 'furious' }] }),
  ], [
    c(E.s12b, [0.06, 1.16, 2.62], [0.0, 1.72, 6.2], 53),
    c(G.bum, [0.06, 1.15, 2.56], [0.0, 1.70, 6.2], 53),
    c(G.bum + 9, [0.05, 1.10, 2.12], [0.0, 1.58, 6.2], 56, S),
    c(E.s12c - 1, [0.04, 1.08, 1.98], [0.0, 1.54, 6.2], 56),
  ], { golpes: [G.bum + 1], lineas: [{ f: G.bum, d: 12 }], efectos: [nube(G.bum, [-0.9, 0.6, 5.9], [-1.5, 0.8, -0.8], 0.8, 21), nube(G.bum, [0.9, 0.6, 5.9], [1.5, 0.8, -0.8], 0.8, 22), nube(G.bum + 1, [0.0, 0.3, 5.8], [0.2, 1.0, -1.0], 0.7, 23)], beat: 'quiebre' }),
  toma('S12c', E.s12c, E.s13, 'burgerh', 1, '…at the door.', [
    act('abuela', 0.18, 0.85, 'alzar', 'shock', -1, { manos: agarra(E.s12c, E.s13, 1, 1, 'l', [-0.03, 1.95, 0.80]), cambios: [{ f: E.s12c + 9, expr: 'scared' }] }),
    act('poli1', -0.40, 4.2, 'correr', 'furious', 0, { ruta: camino([E.s12c, -0.42, 4.3], [E.s12c + 14, -0.58, 2.95], [E.s13, -0.60, 2.75]), cambios: [{ f: E.s12c + 15, accion: 'jarras', expr: 'confused', mira: 1 }] }),
    act('poli2', 0.60, 4.6, 'correr', 'shout', 0, { ruta: camino([E.s12c, 0.64, 4.7], [E.s12c + 16, 0.92, 3.2], [E.s13, 0.94, 3.05]), cambios: [{ f: E.s12c + 18, accion: 'jarras', expr: 'confused', mira: -1 }] }),
  ], [
    c(E.s12c, [0.36, 1.62, -0.98], [0.28, 1.62, 0.85], 58),
    c(E.s13 - 1, [0.36, 1.62, -0.78], [0.28, 1.62, 0.85], 58),
  ], { beat: 'quiebre' }),
  toma('S13a', E.s13, E.s13b, 'burgerh', 1, 'Again.', [
    act('chaval', 0.18, 0.80, 'empujar', 'shock', -1, { alzado: 0.36, manos: agarra(E.s13, E.s13b, 1, 1, 'l', [-0.10, 1.0, 0.7]) }),
    act('poli1', -0.72, 3.2, 'correr', 'angry', 0, { ruta: camino([E.s13, -0.50, 4.3], [E.s13b, -0.62, 3.0]) }),
    act('poli2', 0.95, 3.4, 'correr', 'angry', 0, { ruta: camino([E.s13, 0.60, 4.6], [E.s13b, 0.98, 3.2]) }),
  ], [
    c(E.s13, [0.36, 1.60, -0.95], [0.28, 1.50, 0.85], 58),
    c(E.s13b - 1, [0.36, 1.60, -0.86], [0.28, 1.50, 0.85], 58),
  ], { golpes: [G.bum2], beat: 'quiebre' }),
  toma('S13b', E.s13b, E.s14, 'burgerh', 1, 'And again!', [
    act('abuela', 0.18, 0.85, 'alzar', 'bored', 0, { manos: agarra(E.s13b, E.s14, 1, 1, 'l', [-0.03, 1.95, 0.80]) }),
    act('poli1', -0.62, 2.7, 'caminar', 'tired', 0, { lleva: 'burger', ruta: camino([E.s13b, -0.48, 3.9], [E.s14, -0.57, 2.75]), cambios: [{ f: G.bum3 + 6, expr: 'bored' }] }),
    act('poli2', 0.90, 3.0, 'caminar', 'tired', 0, { lleva: 'burger', ruta: camino([E.s13b, 0.62, 4.2], [E.s14, 0.92, 3.0]) }),
  ], [
    c(E.s13b, [0.36, 1.62, -0.95], [0.28, 1.62, 0.85], 58),
    c(E.s14 - 1, [0.36, 1.62, -0.80], [0.28, 1.62, 0.85], 57),
  ], { beat: 'quiebre' }),
  // ------------------------------------------------------------------ S14 · cuántos ladrones: cero
  toma('S14a', E.s14, E.s14b, 'poli19', 1, 'So how many robbers did it catch?', [
    act('poli1', -0.51, -0.08, 'celebrar', 'grin', 1, { cambios: [{ f: di('robbers'), accion: 'alzar', expr: 'wow' }] }),
    act('poli2', 0.52, -0.12, 'celebrar', 'laugh', -1, { cambios: [{ f: di('robbers') + 3, accion: 'jarras', expr: 'wow' }] }),
    act('cajera', 0.02, -0.44, 'celebrar', 'grin', 0, { cambios: [{ f: di('did'), expr: 'wow' }] }),
  ], [
    c(E.s14, [0, 1.24, 3.45], [0, 2.02, -2.4], 56),
    c(E.s14b - 1, [0, 1.24, 3.12], [0, 2.08, -2.4], 55),
  ], { beat: 'consecuencia' }),
  toma('S14b', E.s14b, E.s15, 'poli19', 1, 'Zero!', [
    act('poli1', -0.51, -0.08, 'jarras', 'shock', 0, { cambios: [{ f: G.cero + 5, expr: 'bored' }] }),
    act('poli2', 0.52, -0.12, 'jarras', 'shock', 0, { cambios: [{ f: G.cero + 7, expr: 'sad' }] }),
    act('cajera', 0.02, -0.44, 'quieto', 'shock', 0, { cambios: [{ f: G.cero + 6, expr: 'nervous' }] }),
  ], [
    c(E.s14b, [0, 1.30, 3.10], [0, 2.06, -2.4], 53),
    c(E.s15 - 1, [0, 1.32, 2.86], [0, 2.08, -2.4], 53),
  ], { golpes: [G.cero], entrada: 'corte', beat: 'consecuencia' }),
  // ------------------------------------------------------------------ S15, S16 · el cartel, y nadie más lo intentó
  toma('S15a', E.s15, di('you', 9) - 3, 'rotterdam', 1, 'Because the sign on the door says:', [
    act('ladron', 0.75, -3.0, 'puntillas', 'evil', 1, { hastaX: 1.72, hastaZ: -3.2, llega: 0.55, cambios: [{ f: di('sign'), expr: 'wow' }, { f: di('door', 3), expr: 'confused', accion: 'pensar' }] }),
  ], [
    c(E.s15, [1.62, 1.42, 0.10], [1.80, 1.36, -3.9], 48),
    c(di('you', 9) - 4, [1.95, 1.50, -0.72], [2.055, 1.48, -3.9], 47),
  ], { beat: 'remate' }),
  toma('S15b', di('you', 9) - 3, E.s16, 'rotterdam', 1, "You steal, you're marked.", [], [
    c(di('you', 9) - 3, [2.32, 1.55, -1.95], [2.455, 1.515, -3.9], 44),
    c(E.s16 - 1, [2.40, 1.54, -2.42], [2.455, 1.515, -3.9], 44),
  ], { golpes: [di('youre'), di('marked')], dof: { cInf: 4, foco: [2.455, 1.51, -3.85] }, beat: 'remate' }),
  toma('S16a', E.s16, E.s16b, 'rotterdam', 1, 'And in two years…', [
    act('ladron', 1.72, -3.1, 'caminar', 'nervous', -1, { globo: 'sudor', globoF: E.s16 - 12, ruta: camino([E.s16, 1.72, -3.1], [E.s16 + 8, 1.66, -3.05], [E.s16b, 0.62, -2.5]), cambios: [{ f: E.s16 + 9, expr: 'whistle' }] }),
  ], [
    c(E.s16, [1.35, 1.36, -0.55], [1.55, 1.36, -3.2], 50),
    c(E.s16b - 1, [0.82, 1.30, -0.25], [0.86, 1.34, -3.2], 50),
  ], { beat: 'remate' }),
  toma('S16b', E.s16b, T, 'burgerh', 1, 'nobody even tried.', [
    act('ladron', 0.10, 0.82, 'empujar', 'grin', -1, {
      manos: llaves(E.s16b, T, (f) => { const q = billeteEn(Math.min(f, T - 1), 1), u = entre([[G.cambio - 9, 0], [G.cambio, 1]], f)[0], b = q ? enBajo(q, 0.10) : ([0.40, 1.18, 0.2] as V3); return { f, l: [0.36 + (b[0] - 0.36) * u, 1.08 + (b[1] - 1.08) * u, 0.42 + (b[2] - 0.42) * u] as V3 }; }),
      cambios: [{ f: di('tried'), expr: 'smile_closed' }, { f: G.cambio + 4, expr: 'smile' }, { f: G.cambio + 13, expr: 'shock' }, { f: G.cambio + 28, expr: 'nervous', mira: 0 }], globo: 'sudor', globoF: G.cambio + 20,
    }),
  ], [
    c(E.s16b, [0.44, 1.64, -1.12], [0.34, 1.60, 0.75], 53),
    c(G.cambio + 12, [0.40, 1.64, -0.98], [0.30, 1.63, 0.75], 54.5),
    c(T - 1, [0.39, 1.64, -0.95], [0.29, 1.63, 0.75], 54.5),
  ], { golpes: [G.cambio + 14], beat: 'remate' }),
];
