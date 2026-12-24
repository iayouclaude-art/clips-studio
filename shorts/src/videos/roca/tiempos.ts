// Los cuadros del vídeo de la roca, sacados de la voz (palabras.json): los usan las tomas y los mecanismos del mundo (el balanceo,
// el libro, la caída, las grúas), así que si cambia la voz todo se vuelve a colocar solo.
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
  /** el forzudo, colgado de la roca, sube con ella */
  s01c: di('with') - 2,
  s02: di('but') - 2,
  s03: di('at') - 2,
  s04: di('tourists') - 2,
  s05: di('villagers') - 5,
  s06: di('then') - 2,
  s06b: di('took') - 5,
  s07: di('he') - 2,
  s08: di('one', 1) - 8,
  s09: di('oops') - 10,
  s10: di('rock', 1) - 5,
  s11: di('no') - 2,
  s12: di('furious') - 5,
  s13: di('puts') - 4,
  s14: di('so') - 2,
  s15: di('giant') - 5,
  s15b: di('sixty') - 3,
  s16: di('thousands') - 2,
  s17: di('up') - 12,
  s18: di('does') - 2,
  s19: di('just') - 6,
  s20: di('bill') - 5,
  s21: di('visit') - 14,
  s22: di('just', 1) - 2,
} as const;
/** los golpes: el toro contra la roca, el libro que cae y se abre, el empujón y la caída, las grúas, el encaje y el candado */
export const G = {
  /** la abuela apoya la mano y la roca empieza a moverse */
  abuelaEmpuja: di('your') + 6,
  toro: di('can', 1) + 2,
  libro: di('least') + 4,
  abre: di('famous') - 2,
  heave: di('heave') + 1,
  encaja: di('heave') + 24,
  gruas: [di('giant'), di('cranes'), di('chains')],
  sube: [di('up') - 2, fin('goes') + 4],
  candado: di('padlock'),
  /** el libro: lo cierra de golpe y lo tira por la borda */
  cierra: di('took') + 3,
  tira: di('personally') + 4,
  /** la carta: letra a letra, de aquí a aquí */
  carta: [di('village') - 4, di('navy', 1) + 6],
  /** «or you FIRE him!»: el cañonazo cae en su palabra */
  fuego: di('fire') + 1,
  /** la cuenta se desenrolla hasta el suelo */
  cuenta: di('bill') + 5,
  /** hoy: la abuela asoma y empuja */
  abuela: di('bring') - 2,
  empuja: fin('grandma', 1) + 4,
} as const;
export const TOTAL = fin('grandma', 1) + 48;
