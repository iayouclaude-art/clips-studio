// Lista de tomas del vídeo de los 35 pájaros en un traje (vídeo 21). Los cuadros salen de la voz (tiempos.ts), así que al cambiar la voz las
// tomas, los picos que asoman, las luces de la parrilla y la balanza se vuelven a colocar solos. Se convierte en proyecto.json con
// herramientas/plan_manual.ts.
import type { ActorToma, ClaveCam, Efecto, Toma, V3 } from '../../motor/tipos';
import type { AdornosPinzon } from '../../motor/pinzon';
import { PERSONAJES as P, TELA21, TRAJE21 } from './personajes';
import { BUTACA21, CAL21, E, G, JAULAS21, JEFE21, MANOS21, NIDO21, PARRILLA21, PLAZA21, RAYA21, SUITE21, TOTAL as T, TRIBUNA21, di, fin } from './tiempos';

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
/** lo que bajan los bolsillos al sentarse: piernas de 0.634 m menos la altura del asiento, más lo que se hunde al doblarse. Medido en las fotos */
const BAJA = 0.156;
/** lo alto de la cabeza del viajero sentado, con los auriculares puestos */
const CORONILLA = 1.468;
/** en mangas de camisa y tirantes: sin el traje, o con la chaqueta abierta */
const CAMISA: Partial<ActorToma> = { ropa: { pajarera: { traje: TRAJE21, abierto: true } } };

/** el jefe, de presidiario y sin gafas de sol */
const PRESO: NonNullable<ActorToma['ropa']> = { jacket: '#f2f0fa', pants: '#4a4a6a', sunglasses: false, pajarera: { preso: ['#f2f0fa', '#4a4a6a'] } };

/** por dónde asoman los picos: [dx, dy, tamaño, lado, cuánto por delante del traje] en metros desde los pies; los de abajo, delante.
 *  Los tres bolsillos los dibuja el traje (dy = el borde de
 *  la tapeta); en la solapa, el cierre y la barriga sale por una ranura cosida (`ojal`) */
const BOLSILLOS = {
  pecho: [-0.120, 1.018, 0.62, -1, 0.040], solapa: [0.120, 1.022, 0.60, 1, 0.040], boton: [0.0, 0.915, 0.60, 1, 0.055], izq: [-0.123, 0.880, 0.74, -1, 0.070], der: [0.123, 0.880, 0.74, 1, 0.070], barriga: [0.0, 0.775, 0.60, -1, 0.085],
} as const;
const RANURAS = ['solapa', 'boton', 'barriga'];
type Hueco = keyof typeof BOLSILLOS;
/** un pinzón que asoma del traje de quien lo lleva; `baja` = cuánto se hunde el traje al ir sentado */
const pica = (id: string, h: Hueco, pluma: number, expr: ActorToma['expr'], desde: number | undefined, hasta: number | undefined, o: Partial<ActorToma> = {}, adorno: AdornosPinzon = {}, quien = 'viajero', baja = 0): ActorToma => {
  const [dx, dy, k, lado, d] = BOLSILLOS[h];
  return { ...act(id, 0, 0, 'quieto', expr, lado as -1 | 1, { escala: k, pegado: { a: quien, dx, dy: dy - baja, d }, ...ad({ en: 'asoma', pluma, ...(RANURAS.includes(h) ? { ojal: TELA21 } : {}), ...adorno }) }), ...(desde === undefined ? {} : { desde: Math.round(desde) }), ...(hasta === undefined ? {} : { hasta: Math.round(hasta) }), ...o };
};
/** los cinco pilotos: dorsal, casco y plumaje */
const PILOTOS = ['a1', 'a2', 'a3', 'a4', 'a5'] as const;
const CASCOS = ['#ff4a4a', '#2c8cff', '#ffc21e', '#2cc05a', '#b05aff'];
const piloto = (i: number, accion: ActorToma['accion'], expr: ActorToma['expr'], o: Partial<ActorToma> = {}): ActorToma => act(PILOTOS[i], PARRILLA21[i], RAYA21, accion, expr, i < 2 ? 1 : i > 2 ? -1 : 1, { escala: 1.28, ...ad({ casco: CASCOS[i], dorsal: i + 1, pluma: i }), ...o });

export const TOMAS: Toma[] = [
  // ------------------------------------------------------------------ S01, S02 · el gancho: el traje que pía
  toma('S01', E.s01, E.s02, 'avion21', 0, 'There are thirty-five birds inside this suit!', [
    act('viajero', PLAZA21[0], PLAZA21[2], 'sentado', 'nervous', 0, { ...SENTADO, cambios: [{ f: G.asoma[1], expr: 'scared', mira: -1 }, { f: G.asoma[3], expr: 'shock', mira: 1 }, { f: G.asoma[5] + 4, expr: 'nervous', mira: 0 }] }),
    act('vecino', 0.38, PLAZA21[2], 'sentado', 'bored', -1, { ...SENTADO, lleva: 'cafe', cambios: [{ f: G.asoma[2] + 6, expr: 'confused' }, { f: G.asoma[5] + 2, expr: 'wow' }] }),
    pica('a1', 'izq', 0, 'smile', G.asoma[0], G.esconde + 5, {}, {}, 'viajero', BAJA), pica('a2', 'pecho', 1, 'grin', G.asoma[1], G.esconde + 5, {}, {}, 'viajero', BAJA), pica('a3', 'der', 2, 'sing', G.asoma[2], G.esconde + 5, {}, {}, 'viajero', BAJA),
    pica('a4', 'solapa', 3, 'wow', G.asoma[3], G.esconde + 5, {}, {}, 'viajero', BAJA), pica('a5', 'boton', 4, 'sing', G.asoma[4], G.esconde + 5, {}, {}, 'viajero', BAJA), pica('a6', 'barriga', 1, 'smile', G.asoma[5], G.esconde + 5, {}, {}, 'viajero', BAJA),
  ], [
    // empieza pegada al bolsillo que se mueve, desde abajo, y se abre a la vez que van saliendo
    c(E.s01, [-0.56, 0.86, 1.28], [-0.39, 0.97, -0.62], 38), // la cara entera y el bolsillo desde el primer cuadro
    c(di('birds') - 2, [-0.50, 1.00, 1.62], [-0.36, 0.98, -0.62], 41, L),
    c(E.s02 - 1, [-0.03, 1.06, 2.30], [0.0, 0.98, -0.62], 46), // la gente, alta en el cuadro: los picos quedan por encima del subtítulo
  ], { beat: 'gancho' }),
  toma('S02', E.s02, E.s03, 'avion21', 0, "And no… it's not a magic trick!", [
    act('viajero', PLAZA21[0], PLAZA21[2], 'sentado', 'nervous', 0, { ...SENTADO, cambios: [{ f: E.s02 + 13, expr: 'smile' }, { f: di('magic') + 2, expr: 'nervous', mira: -1 }, { f: fin('trick') + 2, expr: 'smile_closed', mira: 0 }] }),
    act('vecino', 0.38, PLAZA21[2], 'sentado', 'wow', -1, { ...SENTADO, lleva: 'cafe', cambios: [{ f: E.s02 + 15, expr: 'think' }, { f: di('magic') + 4, expr: 'grin' }] }),
    pica('a1', 'izq', 0, 'smile', undefined, G.esconde + 5, {}, {}, 'viajero', BAJA), pica('a2', 'pecho', 1, 'grin', undefined, G.esconde + 5, {}, {}, 'viajero', BAJA), pica('a3', 'der', 2, 'sing', undefined, G.esconde + 5, {}, {}, 'viajero', BAJA),
    pica('a4', 'solapa', 3, 'wow', undefined, G.esconde + 5, {}, {}, 'viajero', BAJA), pica('a5', 'boton', 4, 'sing', undefined, G.esconde + 5, {}, {}, 'viajero', BAJA), pica('a6', 'barriga', 1, 'smile', undefined, G.esconde + 5, {}, {}, 'viajero', BAJA),
    // el mago sale con su chistera… y se queda con las ganas
    pica('a2', 'pecho', 1, 'proud', G.mago, undefined, { cambios: [{ f: fin('trick') - 3, expr: 'sad' }] }, { gorro: 'chistera' }, 'viajero', BAJA),
  ], [
    c(E.s02, [-0.03, 1.06, 2.30], [0.0, 0.98, -0.62], 46),
    c(G.mago, [-0.42, 1.06, 1.42], [-0.38, 1.08, -0.62], 38, L),
    c(E.s03 - 1, [-0.44, 1.08, 1.28], [-0.39, 1.09, -0.62], 36.5),
  ], { entrada: 'continua', beat: 'gancho' }),
  // ------------------------------------------------------------------ S03 · el trato
  toma('S03', E.s03, E.s03b, 'callejon21', 0, 'Say a stranger offers you three thousand dollars', [
    act('viajero', -0.85, 0.36, 'pensar', 'confused', 1, { ...CAMISA, cambios: [{ f: G.fajo + 3, accion: 'asustarse', expr: 'wow' }, { f: G.fajo + 16, accion: 'frotar', expr: 'love' }] }),
    act('extrano', 0.08, 0.40, 'presentar', 'grin', -1, { cambios: [{ f: G.fajo - 3, accion: 'ofrecer', expr: 'evil', lleva: 'fajo' }] }),
  ], [
    c(E.s03, [1.30, 0.86, 2.70], [0.50, 1.20, -0.35], 44),
    c(di('stranger') + 10, [-0.22, 1.12, 3.80], [-0.34, 1.14, -0.1], 48, L),
    c(E.s03b - 1, [-0.32, 1.18, 3.64], [-0.34, 1.15, -0.1], 48),
  ], { beat: 'lugar' }),
  toma('S03b', E.s03b, E.s04, 'cielo21', 0, 'just to wear it on a plane to New York.', [], [
    c(E.s03b, [2.6, 2.05, 4.6], [0.2, 1.15, 0], 46),
    c(di('plane') + 2, [-1.2, 2.30, 6.4], [0.1, 1.25, 0], 50, L), // por encima del ala: se ven los nueve que van en ella
    c(E.s04 - 1, [-1.9, 2.45, 7.4], [0.4, 1.50, -1], 52),
  ], { beat: 'lugar' }),
  // ------------------------------------------------------------------ S04, S05 · los rulos de la abuela
  toma('S04', E.s04, E.s05, 'hotel21', 0, 'Every bird rides inside its own hair curler.', [
    act('a1', SUITE21[0] + 0.06, SUITE21[2] + 0.12, 'quieto', 'proud', 1, { alzado: SUITE21[1] + 0.54, escala: 1.12, ...ad({ pluma: 0, gorro: 'dormir' }), cambios: [{ f: di('own'), accion: 'celebrar', expr: 'laugh' }, { f: di('curler') + 4, accion: 'quieto', expr: 'smile' }] }),
  ], [
    // desde abajo: se ve al huésped entero por debajo del borde del rulo, y el cartel encima
    c(E.s04, [0.20, 0.80, 2.74], [0.01, 0.92, 0.9], 38),
    c(di('own') - 6, [0.12, 0.84, 3.00], [0.0, 0.94, 0.9], 39),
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
    c(E.s06, [0.0, 3.10, 4.95], [0.0, 3.02, -1.55], 55), // el cartel entero
    c(di('park') + 2, [0.0, 0.58, 4.95], [0.0, 0.98, -0.6], 56, L),
    c(E.s06b - 1, [0.0, 0.55, 4.78], [0.0, 0.95, -0.6], 56),
  ], { beat: 'lugar' }),
  toma('S06b', E.s06b, E.s07, 'parque21', 0, 'these little finches race!', PILOTOS.map((_, i) => piloto(i, 'quieto', (['determined', 'grin', 'determined', 'stern', 'proud'] as const)[i], { cambios: [{ f: E.s06b + 8 + 5 * i, expr: 'angry' }] })), [
    // al ras del suelo, pasando por delante de los cinco cascos
    c(E.s06b, [-1.28, 0.35, 2.66], [-0.86, 0.39, 0.6], 34),
    c(E.s07 - 1, [1.22, 0.33, 2.62], [0.88, 0.41, 0.6], 34),
  ], { golpes: [G.sale], obturador: 0.34, beat: 'escalada' }),
  toma('S07', E.s07, E.s08, 'parque21', 0, 'But nobody flies. They sing!', PILOTOS.map((_, i) => piloto(i, 'quieto', 'bored', { cambios: [{ f: E.s07 + 10 + 3 * i, expr: 'think' }, { f: G.canta + (i % 3), accion: 'opera', expr: 'sing' }] })), [
    // primero los cinco enteros, con cara de aburrimiento; y al ponerse a cantar, encima de ellos
    c(E.s07, [0.22, 0.90, 5.15], [0.0, 0.62, 0.5], 48),
    c(G.canta - 3, [0.14, 0.84, 4.95], [0.0, 0.60, 0.5], 48),
    c(G.canta + 5, [0.0, 0.34, 3.45], [0.0, 0.40, 0.5], 48, L),
    c(E.s08 - 1, [0.0, 0.32, 3.30], [0.0, 0.40, 0.5], 48),
  ], { golpes: [G.canta], beat: 'giro' }),
  // ------------------------------------------------------------------ S08, S09 · el concurso
  toma('S08', E.s08, E.s08b, 'parque21', 1, 'Two cages. Two judges.', [
    act('a1', JAULAS21[0][0], JAULAS21[0][2], 'quieto', 'determined', 1, { alzado: 1.0, escala: 1.08, ...ad({ pluma: 0 }) }),
    act('a4', JAULAS21[1][0], JAULAS21[1][2], 'quieto', 'stern', -1, { alzado: 1.0, escala: 1.08, ...ad({ pluma: 3 }) }),
    act('juez1', -0.34, TRIBUNA21.z - 0.52, 'mirar', 'stern', 1, { alzado: TRIBUNA21.y, desde: G.jueces - 1, lleva: 'prismaticos' }),
    act('juez2', 0.34, TRIBUNA21.z - 0.47, 'mirar', 'determined', -1, { alzado: TRIBUNA21.y, desde: G.jueces + 3, lleva: 'lupa' }),
  ], [
    // los números de los contadores, por encima de los subtítulos, y los jueces enteros
    c(E.s08, [0.0, 1.00, 3.75], [0.0, 0.74, 0.3], 46),
    c(G.jueces - 3, [0.0, 1.02, 3.90], [0.0, 0.76, 0.3], 46),
    c(G.jueces + 5, [0.0, 0.94, 4.58], [0.0, 0.96, -0.4], 49, L),
    c(E.s08b - 1, [0.0, 0.94, 4.70], [0.0, 0.97, -0.4], 49),
  ], { beat: 'escalada' }),
  toma('S08b', E.s08b, E.s09, 'parque21', 1, 'The first bird to chirp fifty times wins!', [
    act('a1', JAULAS21[0][0], JAULAS21[0][2], 'opera', 'sing', 1, { alzado: 1.0, escala: 1.08, ...ad({ pluma: 0 }), cambios: [{ f: G.gana + 1, accion: 'celebrar', expr: 'laugh' }] }),
    act('a4', JAULAS21[1][0], JAULAS21[1][2], 'opera', 'sing', -1, { alzado: 1.0, escala: 1.08, ...ad({ pluma: 3 }), cambios: [{ f: G.gana + 1, accion: 'asustarse', expr: 'shock' }, { f: G.gana + 13, accion: 'quieto', expr: 'sad' }] }),
    act('juez1', -0.34, TRIBUNA21.z - 0.52, 'mirar', 'determined', 1, { alzado: TRIBUNA21.y, lleva: 'prismaticos', cambios: [{ f: G.gana + 3, accion: 'celebrar', expr: 'laugh', lleva: 'nada' }] }),
    act('juez2', 0.34, TRIBUNA21.z - 0.47, 'mirar', 'determined', -1, { alzado: TRIBUNA21.y, lleva: 'lupa', cambios: [{ f: G.gana + 5, accion: 'celebrar', expr: 'wow', lleva: 'nada' }] }),
  ], [
    // ni la anilla ni el tejadillo de la jaula tapan la cara a los jueces
    c(E.s08b, [0.06, 0.50, 3.90], [0.02, 1.00, 0.3], 47),
    c(G.gana - 4, [-0.06, 0.56, 3.72], [-0.04, 1.02, 0.3], 47),
    c(G.gana + 6, [-0.29, 0.61, 3.42], [-0.23, 1.00, 0.3], 47, L),
    c(E.s09 - 1, [-0.31, 0.63, 3.32], [-0.25, 1.01, 0.3], 47),
  ], { golpes: [G.gana], beat: 'climax' }),
  toma('S09', E.s09, E.s09b, 'parque21', 2, 'People bet real money…', [
    act('a1', NIDO21[0], NIDO21[2], 'quieto', 'proud', 1, { alzado: NIDO21[1], escala: 1.9, ...ad({ pluma: 0 }) }),
    act('paso1', -0.82, 0.50, 'celebrar', 'shout', 1, { alzado: 0.06, lleva: 'fajo', cambios: [{ f: di('real') + 2, expr: 'laugh' }] }),
    act('paso2', 0.82, 0.46, 'celebrar', 'angry', -1, { alzado: 0.06, lleva: 'fajo', semilla: 7, cambios: [{ f: di('money') + 1, expr: 'love' }] }), // el fajo, siempre con el mismo gesto: si no, da un salto
  ], [
    c(E.s09, [0.20, 1.18, 5.22], [0.0, 1.16, 0.1], 50),
    c(E.s09b - 1, [0.04, 1.24, 5.02], [0.0, 1.22, 0.1], 50),
  ], { beat: 'escalada' }),
  toma('S09b', E.s09b, E.s10, 'parque21', 2, 'and one champion can sell for more than ten thousand dollars!', [
    act('a1', NIDO21[0], NIDO21[2], 'quieto', 'proud', 1, { alzado: NIDO21[1], escala: 1.9, ...ad({ pluma: 0 }), cambios: [{ f: G.corona, accion: 'asustarse', expr: 'wow', ropa: { pinzon: { pluma: 0, gorro: 'corona' } } }, { f: G.corona + 12, accion: 'quieto', expr: 'grin' }, { f: G.diezmil + 2, accion: 'celebrar', expr: 'love' }, { f: G.diezmil + 22, accion: 'quieto', expr: 'proud' }] }),
    act('juez1', 0.92, -0.32, 'abanicar', 'smile', -1, { alzado: 0.06, lleva: 'abanicoc', cambios: [{ f: G.diezmil + 4, expr: 'wow' }] }),
    // la reverencia, cuando ya se le ve entera (en el primer plano solo se colaba una mano suelta) y por delante del nido: la mano no se mete dentro
    act('juez2', -0.80, 0.46, 'quieto', 'smile', 1, { alzado: 0.06, cambios: [{ f: G.corona + 30, accion: 'reverencia' }, { f: G.diezmil + 9, accion: 'celebrar', expr: 'laugh' }] }),
  ], [
    c(E.s09b, [0.10, 1.40, 2.55], [0.0, 1.50, 0.0], 40),
    c(G.corona + 10, [0.04, 1.36, 2.35], [0.0, 1.50, 0.0], 40),
    c(G.diezmil + 6, [0.0, 0.92, 4.60], [0.0, 1.46, 0.0], 50, L),
    c(E.s10 - 1, [-0.08, 0.90, 4.78], [0.0, 1.48, 0.0], 50),
  ], { golpes: [G.corona], cifra: { texto: '$10,000+', f: Math.round(G.diezmil) }, beat: 'climax' }),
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
    // desde arriba: la cabeza entera (con 34 se cortaba por los lados) y sin el cartel a medias
    c(E.s11, [0.10, 1.82, 1.98], [0.0, 1.40, 0.3], 38.5),
    c(E.s11b - 1, [0.06, 1.81, 1.84], [0.0, 1.41, 0.3], 38.5),
  ], { beat: 'escalada' }),
  toma('S11b', E.s11b, E.s11c, 'terminal21', 1, "Don't sneeze.", [
    act('viajero', 0.0, 0.30, 'firmes', 'scared', 0, { globo: 'sudor', globoF: G.gota, cambios: [{ f: G.pluma + 5, expr: 'dazed', mira: 1 }, { f: di('sneeze') + 4, accion: 'nariz', expr: 'pained', mira: 0 }] }),
    pica('a2', 'pecho', 1, 'grin', G.pluma - 2, undefined, { cambios: [{ f: di('sneeze') + 5, accion: 'dedo', expr: 'nervous' }] }),
  ], [
    // aquí el cartel «NO SINGING ON BOARD» se lee entero
    c(E.s11b, [-0.23, 1.32, 2.14], [-0.03, 1.30, 0.3], 38.5),
    c(E.s11c - 1, [-0.21, 1.33, 2.00], [-0.03, 1.31, 0.3], 38.5),
  ], { efectos: [{ tipo: 'pluma', f: Math.round(G.pluma), pos: [0.17, 1.60, 0.58], vel: [-0.75, -1.02, 0], tam: 0.13, sem: 3 }], beat: 'escalada' }),
  toma('S11c', E.s11c, E.s12, 'terminal21', 1, 'And please… nobody sing!', [
    act('viajero', 0.0, 0.30, 'dedo', 'nervous', 0, { cambios: [{ f: di('sing', 1) + 6, expr: 'shock', mira: 1 }] }),
    pica('a1', 'izq', 0, 'nervous', E.s11c + 3, undefined, { accion: 'dedo' }), pica('a2', 'pecho', 1, 'nervous', E.s11c + 6, undefined, { accion: 'dedo' }),
    pica('a5', 'solapa', 4, 'nervous', E.s11c + 12, undefined, { accion: 'dedo' }),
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
    act('perro', -0.02, 0.85, 'oler', 'think', -1, { escala: 0.95, cambios: [{ f: di('open') + 5, accion: 'asustarse', expr: 'shock' }] }),
    pica('a1', 'izq', 0, 'shock', di('open') + 4, undefined),
  ], [
    c(E.s12, [0.56, 0.88, 3.50], [0.07, 1.19, 0.0], 46.5),
    c(E.s13 - 1, [0.16, 1.10, 3.52], [0.10, 1.15, 0.0], 46.5), // la gorra entera y los dos carteles del techo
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
    c(G.tobillos + 2, [0.10, 0.20, 1.88], [0.02, 0.20, 0.1], 40, L),
    c(E.s14 - 1, [0.06, 0.20, 1.75], [0.02, 0.20, 0.1], 40), // los cinco rulos enteros
  ], { entrada: 'continua', golpes: [G.tobillos], beat: 'climax' }),
  // ------------------------------------------------------------------ S14 · la balanza
  toma('S14', E.s14, E.s14b, 'dinero21', 0, 'They promised you three thousand dollars.', [
    act('viajero', -1.05, 0.25, 'senalar', 'smile', 1, { cambios: [{ f: di('dollars', 2), accion: 'celebrar', expr: 'love' }] }),
  ], [
    c(E.s14, [-1.02, 1.10, 3.12], [-0.82, 1.16, -0.1], 42), // el cartel de los 3000, entero
    c(E.s14b - 1, [-0.80, 1.12, 3.50], [-0.75, 1.16, -0.1], 45),
  ], { beat: 'escalada' }),
  toma('S14b', E.s14b, E.s15, 'dinero21', 0, 'Getting out costs a twenty-five thousand dollar bond!', [
    act('viajero', -1.05, 0.25, 'celebrar', 'love', 1, { accionDesde: di('dollars', 2), cambios: [{ f: di('costs'), accion: 'pensar', expr: 'confused' }, { f: G.fianza + 1, accion: 'asustarse', expr: 'shock' }, { f: G.fianza + 26, accion: 'llorar', expr: 'cry' }] }),
  ], [
    c(E.s14b, [-0.80, 1.12, 3.50], [-0.75, 1.16, -0.1], 45),
    c(G.fianza - 2, [-0.64, 1.10, 3.90], [-0.58, 1.20, -0.2], 47),
    c(G.fianza + 8, [0.06, 0.88, 5.45], [0.10, 1.30, -0.3], 55, L), // del viajero al montón, los dos enteros
    c(E.s15 - 1, [0.08, 0.88, 5.62], [0.11, 1.30, -0.3], 55),
  ], { entrada: 'continua', golpes: [G.fianza], beat: 'remate' }),
  // ------------------------------------------------------------------ S15 · el jefe
  toma('S15', E.s15, E.s15b, 'celda21', 0, 'And the boss who paid for the trip?', [
    act('jefe', JEFE21[0], JEFE21[2], 'abanicar', 'grin', 0, { lleva: 'fajo', cambios: [{ f: di('paid'), expr: 'laugh' }, { f: G.reja - 3, accion: 'quieto', expr: 'confused', lleva: 'nada' }, { f: G.reja + 1, accion: 'asustarse', expr: 'shock', ropa: PRESO }] }),
  ], [
    c(E.s15, [-0.10, 1.12, 2.78], [-0.27, 1.28, 0.0], 40), // con el abanico de billetes dentro y sin enseñar dónde acaba el decorado
    c(G.reja - 4, [-0.14, 1.13, 2.92], [-0.29, 1.34, 0.0], 41),
    c(E.s15b - 1, [0.0, 1.12, 3.62], [0.0, 1.16, 0.1], 48, L),
  ], { golpes: [G.reja], beat: 'consecuencia' }),
  toma('S15b', E.s15b, E.s16, 'celda21', 0, 'A year in prison… and one day!', [
    act('jefe', JEFE21[0], JEFE21[2], 'asustarse', 'shock', 0, { accionDesde: G.reja + 1, ropa: PRESO, manos: [{ f: G.agarra, l: MANOS21[0] as V3, r: MANOS21[1] as V3 }], cambios: [{ f: G.agarra, accion: 'alzar', expr: 'shock' }, { f: di('prison') + 2, expr: 'sad', mira: 1 }, { f: G.dia366 + 1, expr: 'cry' }] }),
    // un pájaro suelto llega volando y se le posa en el calendario: él sí puede irse cuando quiera
    act('a1', CAL21[0] + 1.0, CAL21[2] + 0.04, 'correr', 'smile', -1, { desde: E.s15b + 3, hasta: E.s15b + 16, ruta: [{ f: E.s15b + 3, x: CAL21[0] + 1.0, z: CAL21[2] + 0.04, alzado: 2.45 }, { f: E.s15b + 16, x: CAL21[0], z: CAL21[2] + 0.04, alzado: 1.92 }], ...ad({ pluma: 0 }) }),
    act('a1', CAL21[0], CAL21[2] + 0.04, 'quieto', 'smile', -1, { alzado: 1.92, desde: E.s15b + 16, ...ad({ pluma: 0 }), cambios: [{ f: G.hojas + 2, expr: 'wow' }, { f: G.dia366 + 1, accion: 'celebrar', expr: 'laugh' }] }),
  ], [
    c(E.s15b, [0.0, 1.12, 3.62], [0.0, 1.16, 0.1], 48),
    c(G.dia366 - 4, [0.02, 1.16, 3.50], [0.02, 1.21, 0.2], 48),
    c(E.s16 - 1, [0.03, 1.20, 3.40], [0.03, 1.27, 0.2], 48), // la cabeza del jefe, entera hasta el final
  ], { entrada: 'continua', golpes: [G.dia366], beat: 'consecuencia' }),
  // ------------------------------------------------------------------ S16 · y la próxima vez… unos cascos
  toma('S16', E.s16, T, 'avion21', 1, 'So next time you want music on a plane… just bring headphones!', [
    // él, a su música; el vecino no se fía (mira la chaqueta de reojo) hasta que ve que esta vez solo suenan los cascos
    act('viajero', PLAZA21[0], PLAZA21[2], 'sentado_musica', 'smile_closed', 0, { ...SENTADO, ropa: { feria: { cascos: '#ff4a4a' } }, cambios: [{ f: di('want'), expr: 'whistle' }, { f: di('headphones') - 2, expr: 'grin' }, { f: G.pia, accion: 'sentado' }, { f: G.pia + 3, expr: 'shock', mira: 1 }, { f: G.pia + 20, expr: 'nervous', mira: 0 }] }),
    act('vecino', 0.38, PLAZA21[2], 'sentado', 'stern', -1, { ...SENTADO, cambios: [{ f: di('plane', 1), expr: 'relief' }, { f: di('headphones') + 2, expr: 'smile' }, { f: G.pia + 5, expr: 'wow' }, { f: G.pia + 22, expr: 'laugh' }] }),
    // llega volando por el pasillo, se le posa en la coronilla y se pone a cantar a pleno pulmón
    act('a1', 1.40, -0.36, 'correr', 'smile', -1, { escala: 0.95, desde: G.pia - 11, hasta: G.pia, ruta: [{ f: G.pia - 11, x: 1.40, z: -0.36, alzado: 2.05 }, { f: G.pia, x: PLAZA21[0], z: PLAZA21[2] + 0.03, alzado: CORONILLA }], ...ad({ pluma: 0, auriculares: '#ff4a4a' }) }),
    act('a1', 0, 0, 'opera', 'sing', 1, { escala: 0.95, pegado: { a: 'viajero', dx: 0, dy: CORONILLA, d: 0.03 }, desde: G.pia, ...ad({ pluma: 0, auriculares: '#ff4a4a' }) }),
  ], [
    c(E.s16, [0.30, 1.40, 3.25], [0.04, 1.08, -0.62], 47),
    c(di('headphones') - 6, [0.06, 1.26, 2.86], [0.0, 1.10, -0.62], 46),
    c(T - 1, [0.0, 1.20, 2.66], [0.0, 1.12, -0.62], 45),
  ], { golpes: [G.pia], beat: 'remate' }),
];
