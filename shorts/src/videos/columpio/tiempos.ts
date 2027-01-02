// Los cuadros del vídeo del columpio, sacados de la voz (palabras.json): los usan las tomas, los mecanismos del mundo (la sala que da
// vueltas, los obreros que tiran de ella, los trenes, la noria) y la música. Si cambia la voz, todo se vuelve a colocar solo.
import type { ClaveGiro } from '../../motor/tipos';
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
  s02: di('but') - 2,
  s03: di('and') - 2,
  s04: di('on', 1) - 4,
  s05: di('people') - 2,
  s06: di('swing', 1) - 13,
  s07: di('one') - 3,
  s08: di('and', 1) - 2,
  s09: di('higher') - 3,
  s10: di('right') - 2,
  s11: di('grown') - 3,
  s12: di('wait') - 4,
  s13: di('the', 2) - 2,
  s14: di('the', 4) - 1,
  s15: di('and', 2) - 1,
  s16: di('the', 5) - 2,
  s16b: di('the', 6) - 2,
  s16c: di('even') - 2,
  s16d: di('all') - 2,
  s17: di('its', 1) - 2,
  s18: di('and', 3) - 2,
  s19: di('one', 1) - 3,
  s20: di('and', 4) - 1,
  s21: di('the', 11) - 2,
  s22: di('closing') - 2,
  s23: di('and', 5) - 2,
  s24: di('its', 2) - 2,
  s25: di('right', 2) - 3,
} as const;
export const TOTAL = fin('beer') + 58;

/** los golpes: el sombrero, el empujón, la vuelta entera, los tornillos, el tren de al lado, los ojos y el sombrero en la cerveza */
export const G = {
  /** el sombrero salta y vuelve a la cabeza (24 cuadros en el aire) */
  sombrero: di('its') + 1,
  moneda: di('paid') - 1,
  empujon: di('push') - 2,
  vuelta: [E.s10, di('top')],
  tornillo: [di('table') + 1, di('piano') + 1, di('carriage') + 1, di('bolted') + 1],
  /** arranca el tren de al lado y deja ver el andén, que está quieto */
  tren: [di('pulls') - 2, di('swears') + 6],
  cierra: di('closing') + 4,
  abre: di('and', 5) - 2,
  /** la broma del final: el sombrero cae en la cerveza */
  chof: fin('beer') + 22,
} as const;

// ------------------------------------------------------------ la moneda de la entrada: el cliente la lanza, cae en la palma del pregonero
// y se queda en ella. La usan las manos de los dos (tomas.ts) y el decorado (columpio2.ts), así no puede quedarse flotando.
const recorrido = (K: [number, number, number][], f: number): [number, number] => {
  let i = 0;
  while (i + 2 < K.length && K[i + 1][0] <= f) i++;
  const [a, b] = [K[i], K[i + 1]], u = Math.max(0, Math.min(1, (f - a[0]) / (b[0] - a[0]))), q = u * u * (3 - 2 * u);
  return [a[1] + (b[1] - a[1]) * q, a[2] + (b[2] - a[2]) * q];
};
const SALE = G.moneda - 6, LLEGA = G.moneda + 1;
export const manoPaga = (f: number) => recorrido([[E.s05, 0.18, 0.98], [SALE, 0.14, 1.14], [SALE + 3, 0.16, 1.17], [LLEGA + 3, 0.26, 0.84], [E.s06, 0.27, 0.80]], f);
export const manoCobra = (f: number) => recorrido([[E.s05, -0.21, 1.00], [LLEGA - 2, -0.17, 1.07], [LLEGA, -0.17, 1.06], [LLEGA + 2, -0.18, 0.99], [LLEGA + 5, -0.20, 1.11], [E.s06, -0.22, 1.16]], f);
export const monedaEn = (f: number) => {
  const alto = 0.095;
  if (f <= SALE || f >= LLEGA) { const [x, y] = (f <= SALE ? manoPaga : manoCobra)(f); return { x, y: y + alto, giro: 0.6 }; }
  const u = (f - SALE) / (LLEGA - SALE), [x0, y0] = manoPaga(SALE), [x1, y1] = manoCobra(LLEGA);
  return { x: x0 + (x1 - x0) * u, y: y0 + alto + (y1 - y0) * u + 1.6 * u * (1 - u), giro: 0.6 + u * Math.PI * 4 };
};

// ------------------------------------------------------------ la sala que gira: ángulo (grados) de cada escena. Positivo = la sala da
// vueltas en contra de las agujas; con la cámara fija a la sala (cam = sala) son los del columpio los que giran a favor.
const k = (f: number, a: number, v?: number): ClaveGiro => ({ f: Math.round(f), a, ...(v === undefined ? {} : { v }) });
export const SALA = {
  /** el gancho: ya van subiendo, y en «upside down» están boca abajo */
  s01: [k(0, 34, 3.4), k(di('upside') + 3, 176, 1.9), k(E.s02, 191, 0.3)],
  s02: [k(E.s02, 191, 0.12), k(E.s03, 197, 0.12)],
  s03: [k(E.s03, 197, 0.12), k(E.s04, 203, 0.12)],
  /** el columpio que coge impulso: cada vez más alto… */
  s08: [k(E.s08, 0, 1.6), k(E.s08 + 12, 23, 0), k(E.s09 + 1, -14, -4.2)],
  s09: [k(E.s09, -10, -4.6), k(E.s09 + 12, -50, 0), k(E.s09 + 28, 74, 0), k(E.s10, 14, -6.8)],
  /** …y vuelta entera */
  s10: [k(E.s10, -34, -7.4), k(di('top') + 4, -172, -3.6), k(E.s11, -232, -6.4)],
  /** el truco, de cara: la sala no para y el columpio se queda quieto */
  s13: [k(E.s13, -62, 3.0), k(E.s14, -62 + 3.0 * (E.s14 - E.s13), 3.0)],
  s14: [k(E.s14, 154, 2.2), k(E.s15, 154 + 2.2 * (E.s15 - E.s14), 2.2)],
  s15: [k(E.s15, 0, 2.0), k(E.s16, 2.0 * (E.s16 - E.s15), 2.0)],
  /** boca abajo, despacio: los muebles cuelgan del suelo */
  s16: [k(E.s16, 172, 0.13), k(E.s17, 172 + 0.13 * (E.s17 - E.s16), 0.13)],
  /** el físico: primero se balancea y luego, vueltas y más vueltas */
  s19: [k(E.s19, -4, 0.5), k(E.s19 + 20, 9, 0), k(E.s19 + 44, -16, 0), k(E.s20, 22, 3.4)],
  s20: [k(E.s20, 22, 3.6), k(E.s20 + 14, 96, 7.0), k(E.s21, 270, 6.8)],
  s21: [k(E.s21, 0, 7.0), k(E.s22, 7.0 * (E.s22 - E.s21), 7.0)],
  s22: [k(E.s22, 203, 7.0), k(E.s23, 203 + 7.0 * (E.s23 - E.s22), 7.0)],
  s23: [k(E.s23, 60, 8.0), k(E.s24, 60 + 8.0 * (E.s24 - E.s23), 8.0)],
} as const satisfies Record<string, ClaveGiro[]>;
