// Los cuadros del vídeo de las palomas del tren bala, sacados de la voz (palabras.json): los usan las tomas, los mecanismos del mundo
// (las rejas del camión, la bandada, el tren, el cronómetro, el mazo) y la música. Si cambia la voz, todo se vuelve a colocar solo.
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
  s02: di('and', 1) - 3,
  s03: di('say') - 3,
  s04: di('the') - 3,
  s05: di('the', 1) - 3,
  s05b: di('they') - 3,
  s06: di('and', 3) - 3,
  s07: di('but') - 3,
  s08: di('one', 1) - 3,
  s08b: di('and', 4) - 3,
  s09: di('the', 5) - 3,
  s09b: di('every') - 3,
  s09c: di('except') - 3,
  s09d: di('they', 1) - 3,
  s10: di('you', 1) - 3,
  s10b: di('and', 5) - 3,
  s11: di('the', 7) - 3,
  s11b: di('yours', 1) - 3,
  s12: di('in', 1) - 3,
  s12b: di('first') - 3,
  s13: di('there') - 3,
  s13b: di('no', 1) - 3,
  s14: di('the', 10) - 3,
  s14b: di('and', 7) - 3,
  s15: di('the', 13) - 3,
  s16: di('so') - 3,
  s16b: di('at') - 3,
} as const;
export const TOTAL = fin('late') + 62;

/** los golpes */
export const G = {
  /** el premio aparece de golpe */
  premio: di('hundred', 1) - 1,
  /** suena el silbato, y la campana del palomar cuando llega la primera */
  silba: di('simple') - 2,
  campana: di('home') + 1,
  /** la idea: se enciende la bombilla */
  idea: di('two') - 1,
  /** el barrido hasta el arbusto */
  barrido: di('right') - 4,
  /** las rejas se levantan y sale la estampida */
  abre: di('cages') + 3,
  /** cuatro dan media vuelta */
  vuelta: di('except') + 1,
  /** la campanilla de la cena */
  cena: di('dinner') - 2,
  /** empuja a la que no cabe en el cartón */
  embute: [di('stuff') + 2, di('milk') + 2, di('cartons') + 3],
  /** salta al tren y se cierran las puertas */
  salta: di('jump') - 1,
  cierra: di('train') - 2,
  /** el relámpago de la tormenta */
  rayo: di('wind') - 1,
  /** las gafas de sol caen en su sitio */
  gafas: di('yours', 1) + 4,
  /** los cartones se abren y salen como corchos, una por palabra */
  corcho: [di('first') - 1, di('second') - 1, di('third') - 1, di('fourth') - 1],
  /** el cronómetro echa humo */
  humo: di('fast') - 6,
  /** las cuentas: tres golpes de ábaco */
  cuentas: [di('owners'), di('did') + 2, di('math') + 1],
  /** la mano va al dinero, se para y se retira */
  mano: di('dared') - 4,
  retira: di('pick') + 2,
  /** el mazo del juez */
  mazo: di('fraud') - 1,
  /** el panel cambia a DELAYED, y pasa el caracol */
  panel: di('late') - 3,
  caracol: fin('late') + 6,
} as const;

/** sitios que comparten el decorado y las tomas: cada cartón de leche en la mesa de la llegada (x) y el cronómetro gigante */
/** la cena y los cartones: dónde se pone cada una de las cuatro (x) */
export const PLATOS20 = [5.26, 5.74, 6.22, 6.70] as const;
export const CARTONES20 = [-0.13, 0.32, 0.77, 1.22] as const;
export const CRONO20: [number, number, number] = [-0.48, 0, 0];
/** el andén: la puerta abierta del tren (centro x, altura del suelo y plano del costado) */
export const PUERTA20 = { x: 1.30, y: 0.06, z: -0.41 } as const;
/** cuánto ha avanzado el tren desde que se cierran las puertas (m) */
export const trenAnden = (f: number) => { const u = Math.max(0, (f - G.cierra - 3) / 30); return 5 * u * u; };
/** por dónde va el dueño con la bandeja: corre, salta, cae dentro y viaja con el tren: [x, altura de los pies, z] */
export const carrera20 = (f: number): [number, number, number] => {
  const a = G.salta, b = G.salta + 11, P = PUERTA20;
  if (f <= a) { const u = (f - E.s10b) / Math.max(1, a - E.s10b); return [-1.30 + 0.95 * u, 0, 1.10 - 0.30 * u]; }
  if (f <= b) { const u = (f - a) / (b - a); return [-0.35 + (P.x + 0.35) * u, 1.75 * u * (1 - u) + P.y * u, 0.80 + (P.z + 0.15 - 0.80) * u]; }
  return [P.x + trenAnden(f), P.y, P.z + 0.15];
};
/** los cartones de la bandeja: posición de cada uno respecto al dueño, y el brinco que pegan al saltar y al caer */
export const BANDEJA20 = { y: 0.70, z: 0.10, x: [-0.279, -0.093, 0.093, 0.279] } as const;
export const brinco20 = (i: number, f: number) => {
  const g = (f0: number, d: number, h: number) => { const u = (f - f0) / d; return u > 0 && u < 1 ? 4 * h * u * (1 - u) : 0; };
  return g(G.salta + 5 + (i % 2), 9, 0.10 + 0.03 * ((i * 2) % 3)) + g(G.salta + 15 + ((i * 2) % 3), 6, 0.05) + g(G.cierra + 1, 6, 0.04);
};

/** interpola una tabla [cuadro, valor…] con entrada y salida suaves (recto = lineal) */
export const entre = (K: readonly (readonly number[])[], f: number, recto = false): number[] => {
  if (f <= K[0][0]) return K[0].slice(1);
  for (let i = 1; i < K.length; i++) if (f <= K[i][0]) {
    const u = (f - K[i - 1][0]) / Math.max(1e-6, K[i][0] - K[i - 1][0]), s = recto ? u : u * u * (3 - 2 * u);
    return K[i].slice(1).map((v, j) => K[i - 1][j + 1] + (v - K[i - 1][j + 1]) * s);
  }
  return K[K.length - 1].slice(1);
};
