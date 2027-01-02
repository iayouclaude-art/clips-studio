// Lista de tomas del vídeo de los 35 pájaros en un traje (vídeo 21). Los cuadros salen de la voz (tiempos.ts), así que al cambiar la voz las
// tomas, los picos que asoman, las luces de la parrilla y la balanza se vuelven a colocar solos. Se convierte en proyecto.json con
// herramientas/plan_manual.ts.
import type { ActorToma, ClaveCam, Efecto, Toma, V3 } from '../../motor/tipos';
import type { AdornosPinzon } from '../../motor/pinzon';
import { PERSONAJES as P, TRAJE21 } from './personajes';
import { BUTACA21, E, G, JAULAS21, JEFE21, NIDO21, PARRILLA21, PLAZA21, RAYA21, SUITE21, TOTAL as T, TRIBUNA21, di, fin } from './tiempos';

export const PERSONAJES = P;
export const TITULO = '35 Birds in One Suit';
export const TOTAL = T;

const S: Partial<ClaveCam> = { curva: 'salida' };
const L: Partial<ClaveCam> = { glide: true };
const c = (f: number, pos: V3, look: V3, fov: number, o: Partial<ClaveCam> = {}): ClaveCam => ({ f: Math.round(f), pos, look, fov, ...o });
const HORA: Partial<Record<Toma['lugar'], Toma['hora']>> = { callejon21: 'noche', cielo21: 'atardecer', hotel21: 'atardecer', parque21: 'atardecer', dinero21: 'atardecer', celda21: 'noche' };
const toma = (id: string, a: number, b: number, lugar: Toma['lugar'], variante: number, texto: string, actores: ActorToma[], camara: ClaveCam[], o: Partial<Toma> = {}): Toma => ({
  id, a, b, lugar, hora: lugar === 'avion21' && variante === 1 ? 'atardecer' : (HORA[lugar] ?? 'dia'), clima: 'despejado', variante, actores, camara, dof: { cInf: 6 }, entrada: 'corte', texto, ...o,
});
const act = (personaje: string, x: number, z: number, accion: ActorToma['accion'], expr: ActorToma['expr'], mira: -1 | 0 | 1 = 0, o: Partial<ActorToma> = {}): ActorToma => ({ personaje, x, z, accion, expr, mira, ...o });
const ad = (pinzon: AdornosPinzon): Partial<ActorToma> => ({ ropa: { pinzon } });
const SENTADO = { asiento: 0.54 } as const;
/** sentado, el cuerpo baja: piernas de 0.634 m menos la altura del asiento */
const BAJA = 0.634 - 0.54;
/** en mangas de camisa y tirantes: sin el traje, o con la chaqueta abierta */
const CAMISA: Partial<ActorToma> = { ropa: { pajarera: { traje: TRAJE21, abierto: true } } };

/** el jefe, de presidiario y sin gafas de sol */
const PRESO: NonNullable<ActorToma['ropa']> = { jacket: '#f2f0fa', pants: '#4a4a6a', sunglasses: false, pajarera: { preso: ['#f2f0fa', '#4a4a6a'] } };

/** los bolsillos y rendijas del traje por donde asoman los picos: [quién, dx, dy, tamaño, lado, plumaje] en metros desde los pies */
const BOLSILLOS = {
  izq: [-0.140, 0.725, 0.86, -1], der: [0.142, 0.725, 0.86, 1], pecho: [-0.138, 0.985, 0.72, -1], solapa: [0.075, 1.005, 0.70, 1], cuello: [0.150, 1.135, 0.66, 1], manga: [-0.235, 0.86, 0.66, -1], boton: [0.0, 0.845, 0.70, 1],
} as const;
type Hueco = keyof typeof BOLSILLOS;
/** un pinzón que asoma del traje de quien lo lleva; `baja` = cuánto se hunde el traje al ir sentado */
const pica = (id: string, h: Hueco, pluma: number, expr: ActorToma['expr'], desde: number | undefined, hasta: number | undefined, o: Partial<ActorToma> = {}, adorno: AdornosPinzon = {}, quien = 'viajero', baja = 0): ActorToma => {
  const [dx, dy, k, lado] = BOLSILLOS[h];
  return { ...act(id, 0, 0, 'quieto', expr, lado as -1 | 1, { escala: k, pegado: { a: quien, dx, dy: dy - baja }, ...ad({ en: 'asoma', pluma, ...adorno }) }), ...(desde === undefined ? {} : { desde: Math.round(desde) }), ...(hasta === undefined ? {} : { hasta: Math.round(hasta) }), ...o };
};
/** los cinco pilotos: dorsal, casco y plumaje */
const PILOTOS = ['a1', 'a2', 'a3', 'a4', 'a5'] as const;
const CASCOS = ['#ff4a4a', '#2c8cff', '#ffc21e', '#2cc05a', '#b05aff'];
const piloto = (i: number, accion: ActorToma['accion'], expr: ActorToma['expr'], o: Partial<ActorToma> = {}): ActorToma => act(PILOTOS[i], PARRILLA21[i], RAYA21, accion, expr, i < 2 ? 1 : i > 2 ? -1 : 1, { escala: 1.45, ...ad({ casco: CASCOS[i], dorsal: i + 1, pluma: i }), ...o });
const nota = (f: number, x: number, y: number, z: number, vx: number, sem: number): Efecto => ({ tipo: 'pluma', f: Math.round(f), pos: [x, y, z], vel: [vx, 0.02, 0], tam: 0.16, sem });

export const TOMAS: Toma[] = [
  // ------------------------------------------------------------------ S01, S02 · el gancho: el traje que pía
  toma('S01', E.s01, E.s02, 'avion21', 0, 'There are thirty-five birds inside this suit!', [
    act('viajero', PLAZA21[0], PLAZA21[2], 'sentado', 'nervous', 0, { ...SENTADO, cambios: [{ f: G.asoma[1], expr: 'scared', mira: -1 }, { f: G.asoma[3], expr: 'shock', mira: 1 }, { f: G.asoma[5] + 4, expr: 'nervous', mira: 0 }] }),
    act('vecino', 0.38, PLAZA21[2], 'sentado', 'bored', -1, { ...SENTADO, lleva: 'cafe', cambios: [{ f: G.asoma[2] + 6, expr: 'confused' }, { f: G.asoma[5] + 2, expr: 'wow' }] }),
    pica('a1', 'izq', 0, 'smile', G.asoma[0], G.esconde + 5, {}, {}, 'viajero', BAJA), pica('a2', 'pecho', 1, 'grin', G.asoma[1], G.esconde + 5, {}, {}, 'viajero', BAJA), pica('a3', 'der', 2, 'sing', G.asoma[2], G.esconde + 5, {}, {}, 'viajero', BAJA),
    pica('a4', 'solapa', 3, 'wow', G.asoma[3], G.esconde + 5, {}, {}, 'viajero', BAJA), pica('a5', 'cuello', 4, 'sing', G.asoma[4], G.esconde + 5, {}, {}, 'viajero', BAJA), pica('a6', 'manga', 1, 'smile', G.asoma[5], G.esconde + 5, {}, {}, 'viajero', BAJA), pica('a7', 'boton', 3, 'laugh', G.asoma[6], G.esconde + 5, {}, {}, 'viajero', BAJA),
  ], [
    // empieza pegada al bolsillo que se mueve, desde abajo, y se abre a la vez que van saliendo
    c(E.s01, [-0.62, 0.98, 1.02], [-0.44, 1.03, -0.62], 36),
    c(di('birds') - 2, [-0.50, 1.10, 1.62], [-0.36, 1.13, -0.62], 41, L),
    c(E.s02 - 1, [-0.03, 1.18, 2.30], [0.0, 1.13, -0.62], 46),
  ], { beat: 'gancho' }),
  toma('S02', E.s02, E.s03, 'avion21', 0, "And no… it's not a magic trick!", [
    act('viajero', PLAZA21[0], PLAZA21[2], 'sentado', 'nervous', 0, { ...SENTADO, cambios: [{ f: E.s02 + 13, expr: 'smile' }, { f: di('magic') + 2, expr: 'nervous', mira: -1 }, { f: fin('trick') + 2, expr: 'smile_closed', mira: 0 }] }),
    act('vecino', 0.38, PLAZA21[2], 'sentado', 'wow', -1, { ...SENTADO, lleva: 'cafe', cambios: [{ f: E.s02 + 15, expr: 'think' }, { f: di('magic') + 4, expr: 'grin' }] }),
    pica('a1', 'izq', 0, 'smile', undefined, G.esconde + 5, {}, {}, 'viajero', BAJA), pica('a2', 'pecho', 1, 'grin', undefined, G.esconde + 5, {}, {}, 'viajero', BAJA), pica('a3', 'der', 2, 'sing', undefined, G.esconde + 5, {}, {}, 'viajero', BAJA),
    pica('a4', 'solapa', 3, 'wow', undefined, G.esconde + 5, {}, {}, 'viajero', BAJA), pica('a5', 'cuello', 4, 'sing', undefined, G.esconde + 5, {}, {}, 'viajero', BAJA), pica('a6', 'manga', 1, 'smile', undefined, G.esconde + 5, {}, {}, 'viajero', BAJA), pica('a7', 'boton', 3, 'laugh', undefined, G.esconde + 5, {}, {}, 'viajero', BAJA),
    // el mago sale con su chistera… y se queda con las ganas
    pica('a2', 'pecho', 1, 'proud', G.mago, undefined, { cambios: [{ f: fin('trick') - 3, expr: 'sad' }] }, { gorro: 'chistera' }, 'viajero', BAJA),
  ], [
    c(E.s02, [-0.03, 1.18, 2.30], [0.0, 1.13, -0.62], 46),
    c(G.mago, [-0.42, 1.18, 1.42], [-0.38, 1.17, -0.62], 38, L),
    c(E.s03 - 1, [-0.44, 1.20, 1.28], [-0.39, 1.18, -0.62], 36.5),
  ], { entrada: 'continua', beat: 'gancho' }),
  // ------------------------------------------------------------------ S03 · el trato
  toma('S03', E.s03, E.s03b, 'callejon21', 0, 'Say a stranger offers you three thousand dollars', [
    act('viajero', -0.74, 0.42, 'pensar', 'confused', 1, { ...CAMISA, cambios: [{ f: G.fajo + 3, accion: 'asustarse', expr: 'wow' }, { f: G.fajo + 16, accion: 'frotar', expr: 'love' }] }),
    act('extrano', 0.02, 0.30, 'presentar', 'grin', -1, { cambios: [{ f: G.fajo - 3, accion: 'ofrecer', expr: 'evil', lleva: 'fajo' }] }),
  ], [
    c(E.s03, [1.30, 0.86, 2.70], [0.50, 1.20, -0.35], 44),
    c(di('stranger') + 10, [0.22, 1.12, 3.30], [0.02, 1.18, -0.1], 45, L),
    c(E.s03b - 1, [-0.02, 1.20, 3.02], [-0.06, 1.20, -0.1], 44),
  ], { beat: 'lugar' }),
  toma('S03b', E.s03b, E.s04, 'cielo21', 0, 'just to wear it on a plane to New York.', [], [
    c(E.s03b, [2.6, 1.7, 4.6], [0.2, 1.05, 0], 46),
    c(di('plane') + 2, [-1.2, 0.4, 6.4], [0.1, 1.15, 0], 50, L),
    c(E.s04 - 1, [-1.9, 0.2, 7.4], [0.4, 1.35, -1], 52),
  ], { beat: 'lugar' }),
  // ------------------------------------------------------------------ S04, S05 · los rulos de la abuela
  toma('S04', E.s04, E.s05, 'hotel21', 0, 'Every bird rides inside its own hair curler.', [
    act('a1', SUITE21[0] - 0.05, SUITE21[2] + 0.12, 'quieto', 'proud', 1, { alzado: SUITE21[1] + 0.54, escala: 1.75, ...ad({ pluma: 0, gorro: 'dormir' }), cambios: [{ f: di('own'), accion: 'celebrar', expr: 'laugh' }, { f: di('curler') + 4, accion: 'quieto', expr: 'smile' }] }),
  ], [
    c(E.s04, [0.22, 1.05, 2.95], [0.0, 0.98, 0.9], 38),
    c(di('own') - 6, [0.12, 1.10, 3.30], [0.0, 1.01, 0.9], 40),
    // y se abre de golpe: detrás están las treinta y cinco habitaciones
    c(di('curler') + 9, [0.0, 2.55, 7.6], [0.0, 3.75, -2.1], 55, L),
    c(E.s05 - 1, [0.0, 2.75, 7.9], [0.0, 3.95, -2.1], 55),
  ], { beat: 'escalada' }),
  toma('S05', E.s05, E.s06, 'pelu21', 0, "Yes… your grandma's hair curlers!", [
    act('abuela', BUTACA21[0], BUTACA21[2] + 0.30, 'sentado', 'relief', 0, { asiento: 0.52, ropa: { pajarera: { rulos: ['#ff6fb2', '11110'] } }, cambios: [{ f: G.casco + 5, expr: 'confused', mira: 1 }, { f: di('hair', 1) + 2, expr: 'shy', mira: 0 }, { f: di('curlers') - 1, ropa: { pajarera: { rulos: ['#ff6fb2', '10110'] } } }, { f: di('curlers') + 3, expr: 'shock', mira: -1 }] }),
    // uno de sus rulos se abre como una tapa: había alguien dentro
    act('a2', 0, 0, 'quieto', 'wow', 1, { escala: 0.86, pegado: { a: 'abuela', dx: -0.15, dy: 1.60 - 0.152 }, desde: di('curlers') - 1, ...ad({ en: 'rulo', rulo: '#ff6fb2', pluma: 1 }), cambios: [{ f: di('curlers') + 9, accion: 'dedo', expr: 'nervous' }] }),
  ], [
    c(E.s05, [0.56, 1.46, 2.80], [0.30, 1.42, 0.1], 40),
    c(G.casco + 4, [0.46, 1.45, 2.72], [0.28, 1.43, 0.1], 40, L),
    c(E.s06 - 1, [0.26, 1.47, 2.28], [0.22, 1.45, 0.15], 38),
  ], { beat: 'remate' }),
  // ------------------------------------------------------------------ S06, S07 · el Gran Premio
  toma('S06', E.s06, E.s06b, 'parque21', 0, 'Why? Because in a park in Queens,', PILOTOS.map((_, i) => piloto(i, 'quieto', (['determined', 'grin', 'determined', 'stern', 'proud'] as const)[i])), [
    c(E.s06, [0.0, 3.10, 4.30], [0.0, 3.05, -1.55], 50),
    c(di('park') + 2, [0.0, 0.62, 3.90], [0.0, 1.28, -0.6], 53, L),
    c(E.s06b - 1, [0.0, 0.58, 3.72], [0.0, 1.22, -0.6], 53),
  ], { beat: 'lugar' }),
  toma('S06b', E.s06b, E.s07, 'parque21', 0, 'these little finches race!', PILOTOS.map((_, i) => piloto(i, 'quieto', (['determined', 'grin', 'determined', 'stern', 'proud'] as const)[i], { cambios: [{ f: E.s06b + 8 + 5 * i, expr: 'angry' }] })), [
    // al ras del suelo, pasando por delante de los cinco cascos
    c(E.s06b, [-1.30, 0.36, 2.35], [-0.86, 0.40, 0.6], 34),
    c(E.s07 - 1, [1.15, 0.34, 2.35], [0.78, 0.42, 0.6], 34),
  ], { golpes: [G.sale], beat: 'escalada' }),
  toma('S07', E.s07, E.s08, 'parque21', 0, 'But nobody flies. They sing!', PILOTOS.map((_, i) => piloto(i, 'quieto', 'bored', { cambios: [{ f: E.s07 + 10 + 3 * i, expr: 'think' }, { f: G.canta + (i % 3), accion: 'opera', expr: 'sing' }] })), [
    c(E.s07, [0.20, 0.72, 3.30], [0.0, 0.56, 0.5], 44),
    c(G.canta - 3, [0.12, 0.66, 3.10], [0.0, 0.54, 0.5], 43),
    c(G.canta + 5, [0.0, 0.42, 2.55], [0.0, 0.50, 0.5], 46, L),
    c(E.s08 - 1, [0.0, 0.40, 2.45], [0.0, 0.50, 0.5], 46),
  ], { golpes: [G.canta], beat: 'giro' }),
  // ------------------------------------------------------------------ S08, S09 · el concurso
  toma('S08', E.s08, E.s08b, 'parque21', 1, 'Two cages. Two judges.', [
    act('a1', JAULAS21[0][0], JAULAS21[0][2], 'quieto', 'determined', 1, { alzado: 1.0, escala: 0.95, ...ad({ pluma: 0 }) }),
    act('a4', JAULAS21[1][0], JAULAS21[1][2], 'quieto', 'stern', -1, { alzado: 1.0, escala: 0.95, ...ad({ pluma: 3 }) }),
    act('juez1', -0.52, TRIBUNA21.z - 0.52, 'mirar', 'stern', 1, { alzado: TRIBUNA21.y, desde: G.jueces - 1, lleva: 'libreta' }),
    act('juez2', 0.52, TRIBUNA21.z - 0.52, 'mirar', 'determined', -1, { alzado: TRIBUNA21.y, desde: G.jueces + 3, lleva: 'lupa' }),
  ], [
    c(E.s08, [0.0, 1.10, 2.75], [0.0, 1.05, 0.3], 44),
    c(G.jueces - 3, [0.0, 1.16, 2.90], [0.0, 1.12, 0.3], 45),
    c(G.jueces + 5, [0.0, 1.30, 4.55], [0.0, 1.62, -0.4], 47, L),
    c(E.s08b - 1, [0.0, 1.32, 4.62], [0.0, 1.64, -0.4], 47),
  ], { beat: 'escalada' }),
  toma('S08b', E.s08b, E.s09, 'parque21', 1, 'The first bird to chirp fifty times wins!', [
    act('a1', JAULAS21[0][0], JAULAS21[0][2], 'opera', 'sing', 1, { alzado: 1.0, escala: 0.95, ...ad({ pluma: 0 }), cambios: [{ f: G.gana + 1, accion: 'celebrar', expr: 'laugh' }] }),
    act('a4', JAULAS21[1][0], JAULAS21[1][2], 'opera', 'sing', -1, { alzado: 1.0, escala: 0.95, ...ad({ pluma: 3 }), cambios: [{ f: G.gana + 1, accion: 'asustarse', expr: 'shock' }, { f: G.gana + 13, accion: 'quieto', expr: 'sad' }] }),
    act('juez1', -0.52, TRIBUNA21.z - 0.52, 'mirar', 'determined', 1, { alzado: TRIBUNA21.y, lleva: 'libreta', cambios: [{ f: G.gana + 3, accion: 'celebrar', expr: 'laugh', lleva: 'nada' }] }),
    act('juez2', 0.52, TRIBUNA21.z - 0.52, 'mirar', 'determined', -1, { alzado: TRIBUNA21.y, lleva: 'lupa', cambios: [{ f: G.gana + 5, accion: 'celebrar', expr: 'wow', lleva: 'nada' }] }),
  ], [
    c(E.s08b, [0.0, 0.72, 2.72], [0.0, 0.86, 0.4], 46),
    c(G.gana - 4, [-0.10, 0.74, 2.52], [-0.08, 0.86, 0.4], 45),
    c(G.gana + 6, [-0.34, 0.92, 2.90], [-0.26, 1.16, 0.2], 50, L),
    c(E.s09 - 1, [-0.36, 0.94, 2.98], [-0.26, 1.20, 0.2], 50),
  ], { golpes: [G.gana], beat: 'climax' }),
  toma('S09', E.s09, E.s09b, 'parque21', 2, 'People bet real money…', [
    act('a1', NIDO21[0], NIDO21[2], 'quieto', 'proud', 1, { alzado: NIDO21[1], escala: 1.55, ...ad({ pluma: 0 }) }),
    act('paso1', -0.92, 0.75, 'celebrar', 'shout', 1, { lleva: 'fajo', cambios: [{ f: di('real') + 2, expr: 'laugh' }] }),
    act('paso2', 0.92, 0.70, 'ofrecer', 'shout', -1, { lleva: 'fajo', cambios: [{ f: di('money') + 1, accion: 'celebrar', expr: 'laugh' }] }),
    act('juez1', 1.62, -0.70, 'palmada', 'grin', -1),
    act('juez2', -1.62, -0.75, 'palmada', 'smile', 1),
  ], [
    c(E.s09, [0.25, 1.20, 4.15], [0.0, 1.22, 0.1], 50),
    c(E.s09b - 1, [0.05, 1.28, 3.70], [0.0, 1.30, 0.1], 48),
  ], { beat: 'escalada' }),
  toma('S09b', E.s09b, E.s10, 'parque21', 2, 'and one champion can sell for more than ten thousand dollars!', [
    act('a1', NIDO21[0], NIDO21[2], 'quieto', 'proud', 1, { alzado: NIDO21[1], escala: 1.55, ...ad({ pluma: 0 }), cambios: [{ f: G.corona, accion: 'asustarse', expr: 'wow', ropa: { pinzon: { pluma: 0, gorro: 'corona' } } }, { f: G.corona + 12, accion: 'quieto', expr: 'grin' }, { f: G.diezmil + 2, accion: 'celebrar', expr: 'love' }, { f: G.diezmil + 22, accion: 'quieto', expr: 'proud' }] }),
    act('juez1', 0.98, 0.10, 'abanicar', 'smile', -1, { lleva: 'abanico', cambios: [{ f: G.diezmil + 4, expr: 'wow' }] }),
    act('juez2', -0.98, 0.10, 'reverencia', 'smile', 1, { cambios: [{ f: G.diezmil + 3, accion: 'celebrar', expr: 'laugh' }] }),
  ], [
    c(E.s09b, [0.10, 1.40, 2.55], [0.0, 1.50, 0.0], 40),
    c(G.corona + 10, [0.04, 1.36, 2.35], [0.0, 1.50, 0.0], 40),
    c(G.diezmil + 6, [0.0, 0.92, 4.35], [0.0, 1.52, 0.0], 50, L),
    c(E.s10 - 1, [-0.10, 0.90, 4.55], [0.0, 1.54, 0.0], 50),
  ], { golpes: [G.corona], beat: 'climax' }),
  // ------------------------------------------------------------------ S10, S11 · de puntillas por el aeropuerto
  toma('S10', E.s10, E.s10b, 'terminal21', 0, 'So you walk through the airport.', [
    act('viajero', 0.0, -3.4, 'puntillas', 'nervous', 0, { hastaX: 0.0, hastaZ: -1.0 }),
    act('paso1', -2.9, -2.6, 'telefono', 'smile', 1), act('paso2', 2.7, -5.4, 'caminar', 'smile', -1, { hastaX: 2.4, hastaZ: -3.6 }),
  ], [
    // vista gigantesca: el pasillo no se acaba nunca
    c(E.s10, [0.0, 4.6, 7.4], [0.0, 2.4, -14], 62),
    c(E.s10b - 1, [0.0, 1.05, 3.1], [0.0, 1.45, -6], 56, S),
  ], { beat: 'lugar' }),
  toma('S10b', E.s10b, E.s11, 'terminal21', 0, 'Slowly.', [
    act('viajero', 0.0, -0.95, 'puntillas', 'nervous', 0, { hastaX: 0.0, hastaZ: -0.35 }),
  ], [
    c(E.s10b, [0.46, 0.13, 1.42], [0.02, 0.30, -0.8], 40),
    c(E.s11 - 1, [0.40, 0.13, 1.62], [0.02, 0.32, -0.6], 40),
  ], { beat: 'escalada' }),
  toma('S11', E.s11, E.s11b, 'terminal21', 1, "Don't sweat.", [
    act('viajero', 0.0, 0.30, 'firmes', 'nervous', 0, { globo: 'sudor', globoF: G.gota, cambios: [{ f: G.gota + 6, expr: 'scared' }] }),
  ], [
    c(E.s11, [0.10, 1.46, 2.05], [0.0, 1.42, 0.3], 34),
    c(E.s11b - 1, [0.06, 1.46, 1.86], [0.0, 1.43, 0.3], 34),
  ], { beat: 'escalada' }),
  toma('S11b', E.s11b, E.s11c, 'terminal21', 1, "Don't sneeze.", [
    act('viajero', 0.0, 0.30, 'firmes', 'scared', 0, { globo: 'sudor', globoF: G.gota, cambios: [{ f: G.pluma + 5, expr: 'dazed', mira: 1 }, { f: di('sneeze') + 4, accion: 'nariz', expr: 'pained', mira: 0 }] }),
    pica('a2', 'pecho', 1, 'grin', G.pluma - 2, undefined, { cambios: [{ f: di('sneeze') + 5, accion: 'dedo', expr: 'nervous' }] }),
  ], [
    c(E.s11b, [-0.30, 1.32, 2.10], [-0.05, 1.30, 0.3], 38),
    c(E.s11c - 1, [-0.26, 1.33, 1.92], [-0.05, 1.31, 0.3], 38),
  ], { efectos: [nota(G.pluma, 0.34, 1.78, 0.62, -0.012, 3)], beat: 'escalada' }),
  toma('S11c', E.s11c, E.s12, 'terminal21', 1, 'And please… nobody sing!', [
    act('viajero', 0.0, 0.30, 'dedo', 'nervous', 0, { cambios: [{ f: di('sing', 1) + 6, expr: 'shock', mira: 1 }] }),
    pica('a1', 'izq', 0, 'nervous', E.s11c + 3, undefined, { accion: 'dedo' }), pica('a2', 'pecho', 1, 'nervous', E.s11c + 6, undefined, { accion: 'dedo' }),
    pica('a5', 'cuello', 4, 'nervous', E.s11c + 12, undefined, { accion: 'dedo' }),
    pica('a3', 'der', 2, 'nervous', E.s11c + 9, undefined, { accion: 'dedo', cambios: [{ f: di('sing', 1) + 3, accion: 'opera', expr: 'sing' }] }),
  ], [
    c(E.s11c, [0.0, 1.02, 2.95], [0.0, 1.10, 0.3], 42),
    c(di('sing', 1) + 2, [0.0, 1.04, 2.70], [0.0, 1.10, 0.3], 42),
    c(E.s12 - 1, [0.10, 1.00, 2.35], [0.04, 1.08, 0.3], 42),
  ], { beat: 'giro' }),
  // ------------------------------------------------------------------ S12, S13 · la aduana
  toma('S12', E.s12, E.s13, 'aduana21', 0, 'Then an officer asks you to open your jacket.', [
    act('viajero', -0.46, 0.05, 'firmes', 'nervous', 1, { cambios: [{ f: di('officer') + 3, expr: 'shock' }, { f: di('open') + 2, accion: 'encogerse', expr: 'scared' }] }),
    act('agente', 0.52, 0.00, 'alto', 'stern', -1, { cambios: [{ f: di('open') - 1, accion: 'senalar', expr: 'determined' }] }),
    act('perro', -0.02, 0.85, 'oler', 'think', -1, { escala: 0.95 }),
    pica('a1', 'izq', 0, 'shock', di('open') + 4, undefined),
  ], [
    c(E.s12, [0.62, 0.86, 3.40], [0.16, 1.20, 0.0], 46),
    c(E.s13 - 1, [0.10, 1.10, 3.35], [0.02, 1.12, 0.0], 46),
  ], { beat: 'giro' }),
  toma('S13', E.s13, E.s13b, 'aduana21', 1, 'Curlers! In your jacket…', [
    act('viajero', 0.0, 0.0, 'encogerse', 'nervous', 0, { ...CAMISA, cambios: [{ f: G.abre + 12, expr: 'cry' }] }),
  ], [
    c(E.s13, [0.0, 1.10, 2.10], [0.0, 1.16, 0.0], 40),
    c(G.abre + 7, [0.0, 0.86, 3.75], [0.0, 1.06, 0.0], 47, L),
    c(E.s13b - 1, [0.0, 0.88, 3.62], [0.0, 1.06, 0.0], 47),
  ], { golpes: [G.abre + 1], beat: 'climax' }),
  toma('S13b', E.s13b, E.s14, 'aduana21', 1, 'and around your ankles!', [
    act('viajero', 0.0, 0.0, 'encogerse', 'cry', 0, { ...CAMISA, accionDesde: E.s13 }),
  ], [
    c(E.s13b, [0.0, 0.88, 3.62], [0.0, 1.06, 0.0], 47),
    c(G.tobillos + 2, [0.10, 0.20, 1.75], [0.0, 0.20, 0.1], 40, L),
    c(E.s14 - 1, [0.06, 0.20, 1.62], [0.0, 0.20, 0.1], 40),
  ], { entrada: 'continua', golpes: [G.tobillos], beat: 'climax' }),
  // ------------------------------------------------------------------ S14 · la balanza
  toma('S14', E.s14, E.s14b, 'dinero21', 0, 'They promised you three thousand dollars.', [
    act('viajero', -0.98, 0.45, 'senalar', 'smile', 1, { cambios: [{ f: di('dollars', 2), accion: 'celebrar', expr: 'love' }] }),
  ], [
    c(E.s14, [-0.55, 1.05, 2.55], [-0.42, 1.18, -0.3], 42),
    c(E.s14b - 1, [-0.10, 1.12, 3.45], [-0.06, 1.22, -0.3], 46),
  ], { beat: 'escalada' }),
  toma('S14b', E.s14b, E.s15, 'dinero21', 0, 'Getting out costs a twenty-five thousand dollar bond!', [
    act('viajero', -0.98, 0.45, 'celebrar', 'love', 1, { accionDesde: di('dollars', 2), cambios: [{ f: di('costs'), accion: 'pensar', expr: 'confused' }, { f: G.fianza + 1, accion: 'asustarse', expr: 'shock' }, { f: G.fianza + 26, accion: 'llorar', expr: 'cry' }] }),
  ], [
    c(E.s14b, [-0.10, 1.12, 3.45], [-0.06, 1.22, -0.3], 46),
    c(G.fianza - 2, [0.0, 1.10, 3.85], [0.04, 1.28, -0.4], 49),
    c(G.fianza + 8, [0.12, 0.80, 4.25], [0.10, 1.34, -0.4], 52, L),
    c(E.s15 - 1, [0.10, 0.82, 4.12], [0.10, 1.32, -0.4], 52),
  ], { entrada: 'continua', golpes: [G.fianza], beat: 'remate' }),
  // ------------------------------------------------------------------ S15 · el jefe
  toma('S15', E.s15, E.s15b, 'celda21', 0, 'And the boss who paid for the trip?', [
    act('jefe', JEFE21[0], JEFE21[2], 'abanicar', 'grin', 0, { lleva: 'fajo', cambios: [{ f: di('paid'), expr: 'laugh' }, { f: G.reja - 3, accion: 'quieto', expr: 'confused', lleva: 'nada' }, { f: G.reja + 1, accion: 'asustarse', expr: 'shock', ropa: PRESO }] }),
  ], [
    c(E.s15, [-0.10, 1.12, 2.25], [-0.36, 1.22, 0.0], 40),
    c(G.reja - 4, [-0.16, 1.14, 2.45], [-0.36, 1.20, 0.0], 41),
    c(E.s15b - 1, [-0.02, 1.16, 3.05], [-0.06, 1.18, 0.1], 45, L),
  ], { golpes: [G.reja], beat: 'consecuencia' }),
  toma('S15b', E.s15b, E.s16, 'celda21', 0, 'A year in prison… and one day!', [
    act('jefe', JEFE21[0], JEFE21[2], 'atrapado', 'shock', 0, { ropa: PRESO, cambios: [{ f: di('prison') + 2, expr: 'sad', mira: 1 }, { f: G.dia366 + 1, expr: 'cry' }] }),
    act('a1', 0.62, 0.56, 'quieto', 'smile', -1, { alzado: 1.94, escala: 1.0, desde: G.dia366 - 8, ...ad({ pluma: 0 }), cambios: [{ f: G.dia366 + 1, accion: 'celebrar', expr: 'laugh' }] }),
  ], [
    c(E.s15b, [0.0, 1.16, 3.05], [0.02, 1.18, 0.1], 45),
    c(G.dia366 - 4, [0.06, 1.24, 2.95], [0.08, 1.30, 0.2], 46),
    c(E.s16 - 1, [0.10, 1.28, 2.70], [0.12, 1.34, 0.2], 46),
  ], { entrada: 'continua', golpes: [G.dia366], beat: 'consecuencia' }),
  // ------------------------------------------------------------------ S16 · y la próxima vez… unos cascos
  toma('S16', E.s16, T, 'avion21', 1, 'So next time you want music on a plane… just bring headphones!', [
    act('viajero', PLAZA21[0], PLAZA21[2], 'sentado', 'smile_closed', 0, { ...SENTADO, ropa: { feria: { cascos: '#ff4a4a' } }, cambios: [{ f: di('headphones') - 2, expr: 'grin' }, { f: G.pia + 3, expr: 'shock', mira: 1 }, { f: G.pia + 20, expr: 'nervous', mira: 0 }] }),
    act('vecino', 0.38, PLAZA21[2], 'sentado', 'relief', -1, { ...SENTADO, cambios: [{ f: G.pia + 5, expr: 'wow' }, { f: G.pia + 22, expr: 'laugh' }] }),
    act('a1', 0, 0, 'opera', 'sing', 1, { escala: 0.95, pegado: { a: 'viajero', dx: 0.30, dy: 1.60 - BAJA }, desde: G.pia, ...ad({ pluma: 0, auriculares: '#ff4a4a' }) }),
  ], [
    c(E.s16, [0.34, 1.52, 3.05], [0.06, 1.22, -0.62], 47),
    c(di('headphones') - 6, [-0.14, 1.30, 2.05], [-0.22, 1.26, -0.62], 41),
    c(G.pia - 2, [-0.20, 1.32, 1.80], [-0.26, 1.30, -0.62], 40),
    c(T - 1, [-0.14, 1.32, 2.05], [-0.18, 1.30, -0.62], 42),
  ], { golpes: [G.pia], beat: 'remate' }),
];
