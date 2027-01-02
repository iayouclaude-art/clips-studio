// Los cuadros del vídeo de los 35 pájaros en un traje, sacados de la voz (palabras.json): los usan las tomas, los mecanismos del mundo (el
// semáforo de salida, los contadores, la chaqueta que se abre, la balanza, el calendario) y la música. Si cambia la voz, todo se coloca solo.
import V from './palabras.json';

const L = V as { w: string; a: number; b: number }[];
const lim = (w: string) => w.toLowerCase().replace(/[^a-z0-9]/g, '');
const la = (w: string, n: number) => {
  const x = L.filter((q) => lim(q.w) === w)[n];
  if (!x) throw new Error(`tiempos.ts: la voz no dice «${w}» (${n})`);
  return x;
};
/** cuadro en que empieza la palabra (n = cuál de las veces que sale) */
export const di = (w: string, n = 0) => la(w, n).a;
/** cuadro en que acaba */
export const fin = (w: string, n = 0) => la(w, n).b;

/** principio de cada escena (dos o tres cuadros antes de su palabra) */
export const E = {
  s01: 0,
  s02: di('and') - 3,
  s03: di('say') - 3,
  s03b: di('just') - 3,
  s04: di('every') - 3,
  s05: di('yes') - 3,
  s06: di('why') - 3,
  s06b: di('these') - 3,
  s07: di('but') - 3,
  s08: di('two') - 3,
  s08b: di('the') - 3,
  s09: di('people') - 3,
  s09b: di('and', 1) - 3,
  s10: di('so') - 3,
  s10b: di('slowly') - 3,
  s11: di('dont') - 3,
  s11b: di('dont', 1) - 3,
  s11c: di('and', 2) - 3,
  s12: di('then') - 3,
  s13: di('curlers', 1) - 3,
  s13b: di('and', 3) - 3,
  s14: di('they', 1) - 3,
  s14b: di('getting') - 3,
  s15: di('and', 4) - 3,
  s15b: di('a', 5) - 3,
  s16: di('so', 1) - 3,
} as const;
export const TOTAL = fin('headphones') + 48;

/** los golpes */
export const G = {
  /** asoman los pájaros, de uno en uno, y se esconden todos de golpe */
  asoma: [2, di('thirtyfive') - 2, di('thirtyfive') + 5, di('birds') - 3, di('birds') + 2, di('inside') + 2],
  esconde: di('and') + 1,
  /** el mago de la chistera sale… y se decepciona */
  mago: di('its') - 2,
  /** el fajo aparece de golpe */
  fajo: di('three') - 1,
  /** el casco del secador sube y se ve la cabeza a medio peinar */
  casco: di('grandmas') - 4,
  /** el semáforo: cinco luces que se encienden y se apagan a la vez */
  luces: [di('because'), di('park') - 2, di('queens') - 2, di('these') + 2, di('finches')],
  sale: di('race') - 1,
  /** y se ponen a cantar */
  canta: di('sing') - 2,
  /** las dos jaulas y los dos jueces */
  jaulas: di('cages') - 2,
  jueces: di('judges') - 2,
  /** el contador llega a cincuenta */
  gana: di('fifty') + 2,
  /** el campeón */
  corona: di('champion') - 1,
  diezmil: di('ten') - 1,
  /** la gota de sudor y la pluma que hace cosquillas */
  gota: di('sweat') - 3,
  pluma: di('sneeze') - 8,
  /** la chaqueta se abre de par en par, y luego los tobillos */
  abre: di('curlers', 1) - 2,
  tobillos: di('ankles') - 6,
  /** la balanza: cae la fianza y el fajo sale volando */
  fianza: di('twentyfive') - 1,
  /** la reja cae delante del jefe */
  reja: di('trip') - 1,
  /** y se agarra a los barrotes */
  agarra: E.s15b + 9,
  /** las hojas del calendario: 365 de carrerilla… y una más */
  hojas: di('year') - 2,
  dia366: di('day') - 1,
  /** el auricular que pía */
  pia: fin('headphones') + 5,
} as const;

/** entre dos cuadros, de 0 a 1 y con entrada y salida suaves */
export const entre = (f: number, a: number, b: number) => { const t = Math.max(0, Math.min(1, (f - a) / Math.max(1e-6, b - a))); return t * t * (3 - 2 * t); };
/** golpe elástico: 0 antes de a, 1 al asentarse */
export const brinco = (f: number, a: number, d = 8) => { const t = (f - a) / d; return t <= 0 ? 0 : t >= 2.5 ? 1 : 1 - Math.exp(-3.4 * t) * Math.cos(t * 5.2); };

// ------------------------------------------------------------------ medidas que comparten las tomas y los lugares
type P3 = [number, number, number];
/** el asiento del protagonista en el avión */
export const PLAZA21: P3 = [-0.38, 0, -0.62];
/** el traje en su maniquí, bajo la farola */
export const MANIQUI21: P3 = [0.62, 0, -0.35];
/** la parrilla de salida: x de cada pinzón, y la z de la raya */
export const PARRILLA21 = [-0.92, -0.46, 0, 0.46, 0.92] as const;
export const RAYA21 = 0.7;
/** las dos jaulas (el contador va al pie de cada una y su juez encima, en la tribuna) */
export const JAULAS21: readonly P3[] = [[-0.47, 0, 0.30], [0.47, 0, 0.30]];
/** la tribuna de los jueces: altura de la tarima y z de la mesa */
export const TRIBUNA21 = { y: 1.18, z: -0.95 } as const;
export const CUENTA21 = (f: number, quien: 0 | 1) => {
  // de 41 a 50 el que gana; el otro se queda en 49
  const a = E.s08b, b = G.gana, u = Math.max(0, Math.min(1, (f - a) / (b - a)));
  return quien === 0 ? Math.min(50, 41 + Math.floor(9.001 * u)) : Math.min(49, 40 + Math.floor(9.6 * u));
};
/** el cojín del campeón: encima del nido de billetes */
export const NIDO21: P3 = [0, 1.12, 0];
/** la suite del rulo de primera clase, delante de la pared de los 35 */
export const SUITE21: P3 = [0, 0, 0.9];
/** la butaca de la abuela y lo que sube el casco (0 puesto, 1 echado hacia atrás) */
export const BUTACA21: P3 = [0.30, 0, -0.10];
export const casco21 = (f: number) => brinco(f, G.casco, 8);
/** la chaqueta gigante: dos paños de 3 x 5 rulos; cuánto está abierta en cada cuadro (0 cerrada, 1 de par en par) */
export const PANO21 = { ancho: 0.62, alto: 1.00, y: 0.52, x: 0.19, cols: 3, filas: 5 } as const;
export const abierta21 = (f: number) => brinco(f, G.abre, 7);
/** los cinco de los tobillos, alrededor de los pies de quien está en x = 0 */
export const TOBILLOS21: readonly P3[] = [[-0.215, 0.100, 0.15], [-0.095, 0.100, 0.33], [0.02, 0.100, 0.16], [0.13, 0.100, 0.33], [0.25, 0.100, 0.15]]; // apoyados: el rulo baja 0,577·k
/** la balanza: su sitio, y la inclinación del brazo (rad; positivo = baja la derecha) */
export const BALANZA21: P3 = [0.42, 0, -0.45];
export const balanza21 = (f: number) => (f < G.fianza ? -0.14 + 0.02 * Math.sin(f * 0.18) : -0.14 + 0.44 * brinco(f, G.fianza, 7));
/** día que marca el calendario del jefe */
export const dia21 = (f: number) => (f < G.hojas ? 1 : f < G.dia366 ? Math.min(365, 1 + Math.round(364 * entre(f, G.hojas, G.dia366 - 12))) : 366);
/** el jefe en su celda y el calendario que cuelga de la reja */
export const JEFE21: P3 = [-0.46, 0, -0.05];
export const CAL21: P3 = [0.40, 0.98, 0.52];
/** los dos barrotes entre los que saca la cara, a la altura de las manos */
export const MANOS21: readonly P3[] = [[-0.6145, 1.11, 0.42], [-0.3055, 1.11, 0.42]];
