// Los cuadros del vídeo de la silla trampa, sacados de la voz (palabras.json): los usan las tomas y los mecanismos del mundo
// (los hierros, el agua, la trompeta), así que si cambia la voz todo se vuelve a colocar solo.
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

/** principio de cada escena (dos cuadros antes de su palabra) */
export const E = {
  s01: 0,
  s02a: di('it', 0) - 2,
  s02b: di('it', 1) - 2,
  s02c: di('and', 0) - 2,
  s03: di('picture') - 2,
  s04a: di('he') - 2,
  s04b: di('please') - 2,
  s05: di('you', 3) - 2,
  s06: di('everybody') - 2,
  s07: di('you', 4) - 2,
  s08: di('then', 1) - 2,
  s09: di('the', 1) - 2,
  s09b: di('and', 3) - 2,
  s10: di('so', 0) - 2,
  s11: di('theres') - 2,
  s12: di('basically') - 2,
  s13: di('austria') - 2,
  s14: di('finally') - 2,
  s14b: di('you', 10) - 2,
  s15: di('yep') - 2,
  s16: di('so', 1) - 2,
  s16b: di('historians') - 2,
  s17: di('the', 8) - 2,
  s17b: di('go', 1) - 2,
} as const;
/** los golpes: hierros que se cierran (0 «run!», 1 «grabs», 2 «snap»), que se abren («free»), los pedos y el agua */
export const G = {
  cierra: [di('run'), di('grabs') + 3, di('snap') + 1],
  abre: di('free') + 1,
  pedo0: di('farts', 0) + 1,
  pedo1: fin('and', 1) + 5,
  pedo2: fin('and', 6) + 5,
  agua0: di('soaks') - 1,
  agua1: di('running', 0) - 1,
  /** el museo: la turista se sienta y todo vuelve a pasar */
  clac: fin('seat', 2) + 1,
  pedo3: fin('seat', 2) + 9,
} as const;
export const TOTAL = fin('seat', 2) + 54;
/** la gruta: las cadenas se cruzan y sueltan; la copa cae, la coge, bebe de un trago y la tira */
export const COPA = { cae: di('drank') - 1, coge: di('giant') + 3, bebe: di('glass') + 1, tira: fin('wine') + 2 } as const;
export const CADENA: readonly [number, number] = [E.s13 + 9, COPA.tira + 5];
/** el museo: sitio de la silla de verdad en la sala */
export const XS = 12;
