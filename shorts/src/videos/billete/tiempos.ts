// Los cuadros del vídeo del billete chivato, sacados de la voz (palabras.json): los usan las tomas, los mecanismos del mundo (el billete
// con cara, la pinza, la caja naranja que se despierta, la lluvia de pintura, la luz morada, el marcador) y la música. Si cambia la voz,
// todo se vuelve a colocar solo.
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
  s01b: di('and') - 2,
  s02: di('and', 1) - 2,
  s03: di('say') - 3,
  s04: di('the') - 3,
  s04b: di('plus') - 3,
  s05: di('you', 3) - 3,
  s05b: di('and', 2) - 2,
  s06: di('nothing', 1) - 3,
  s07: di('but') - 3,
  s07b: di('it', 1) - 2,
  s07c: di('and', 3) - 2,
  s08: di('you', 6) - 2,
  s08b: di('you', 7) - 2,
  s08c: di('and', 4) - 2,
  s09: di('then') - 3,
  s09b: di('and', 5) - 2,
  s10: di('every') - 3,
  s10b: di('so') - 2,
  s11: di('there') - 3,
  s12: di('theyd') - 3,
  s12b: di('and', 6) - 2,
  s13: di('again') - 2,
  s13b: di('and', 7) - 2,
  s14: di('so', 1) - 3,
  s14b: di('zero') - 2,
  s15: di('because') - 3,
  s16: di('and', 8) - 3,
  s16b: di('nobody') - 2,
} as const;
export const TOTAL = fin('tried') + 58;

/** los golpes */
export const G = {
  /** la mano llega al billete, tira y sale de la pinza (el gancho) */
  toca: di('this') + 1,
  tira: di('bill') + 2,
  /** el billete se chiva: grita y señala */
  grita: di('tell') - 1,
  senala: di('you') - 2,
  /** la patata que cae del billete */
  papa: di('chip') + 1,
  /** los billetes pasan de la cajera al saco */
  pasa: [di('hands') + 2, di('cash') + 8],
  /** la cajera saca el billete especial y el piloto se pone rojo */
  saca: di('special') + 1,
  /** el golpe seco de la puerta y el frenazo */
  portazo: di('door') - 5,
  frena: di('and', 2) + 4,
  /** la mancha que casi se ve */
  chispa: di('see') + 3,
  /** la pinza se cierra, el chispazo corre por el cable y despierta a la caja */
  clac: di('left') + 1,
  despierta: di('orange') - 1,
  /** la caja escupe */
  escupe: di('sprayed') - 2,
  /** la luz se vuelve morada */
  morada: di('purple') + 1,
  estrella: di('tree') - 1,
  /** la bombilla del mapa */
  mapa: di('exactly') - 1,
  /** la cajera coge el billete despistada, y la policía revienta la puerta */
  despiste: di('bill', 3) - 1,
  bum: di('boom') - 1,
  bum2: di('again') + 1,
  bum3: di('again', 1) - 1,
  /** el marcador cae a cero */
  cero: di('zero') + 2,
  /** broma final: el cambio es ese billete */
  cambio: fin('tried') + 6,
} as const;
