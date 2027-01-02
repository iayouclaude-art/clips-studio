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
  s12c: Math.min(Math.max(di('boom') + 24, di('police') + 8), di('again') - 26),
  s13: di('again') - 2,
  s13b: di('and', 7) - 2,
  s14: di('so', 1) - 3,
  s14b: di('zero') - 2,
  s15: Math.min(di('sign') - 2, Math.max(di('because') - 3, di('zero') + 28)), // «Zero!» necesita su segundo: se queda un poco dentro de «Because the…»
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

/** valores entre llaves [cuadro, …valores]: suave (o recto con `recto`), y quieto fuera de ellas */
export const entre = (K: number[][], f: number, recto = false): number[] => {
  if (f <= K[0][0]) return K[0].slice(1);
  for (let i = 1; i < K.length; i++) if (f <= K[i][0]) { const u = (f - K[i - 1][0]) / Math.max(1e-6, K[i][0] - K[i - 1][0]), q = recto ? u : u * u * (3 - 2 * u); return K[i].slice(1).map((v, j) => K[i - 1][j + 1] + (v - K[i - 1][j + 1]) * q); }
  return K[K.length - 1].slice(1);
};

// ------------------------------------------------------------------------------------------------ el billete: por dónde va y qué cara pone
type P3 = [number, number, number];
export type CaraB = 'dormido' | 'pillo' | 'grita' | 'susto' | 'serio' | 'guino' | 'silba';
export interface Bill {
  p: P3;
  /** giro en su plano; de lado y hacia atrás (rad) */
  giro?: number; yaw?: number; pitch?: number;
  k?: number; sx?: number; sy?: number;
  cara: CaraB;
  mira?: [number, number];
  boca?: number;
  /** brazo que señala: −1 hacia la izquierda de la tarjeta, 1 hacia la derecha; 0, los dos en jarras; sin él, sin brazos */
  brazo?: number;
  /** la luz de la lámpara se ve a través */
  luz?: number;
  /** el pulgar de quien lo sujeta, por delante del papel: −1 borde izquierdo, 1 borde derecho, 2 los dos, 0 abajo en el centro, 3 abajo a la derecha, 4 abajo a la izquierda */
  pulgar?: number;
}
/** ancho y alto del billete (m), a tamaño 1 */
export const ANCHO_B = 0.44, ALTO_B = (ANCHO_B * 340) / 640;
/** la pinza del mostrador y el centro del billete puesto en ella */
export const CLIP: P3 = [0.55, 1.05, 0.04];
export const EN_PINZA: P3 = [CLIP[0], CLIP[1] + 0.185 + ALTO_B / 2, CLIP[2]];
const PI = Math.PI;
/** sale de golpe y se pasa un poco */
const salta = (u: number) => (u <= 0 ? 0 : u >= 1 ? 1 : 1 - Math.pow(1 - u, 3) * Math.cos(u * 4.2));
const habla = (f: number) => 0.45 + 0.45 * Math.abs(Math.sin(f * 0.62));
const tiembla = (f: number, k: number) => k * Math.sin(f * 2.3) + 0.6 * k * Math.sin(f * 3.9 + 1);

/** S01: dormido en la pinza; lo cogen, se estira, sale disparado y, arriba, se chiva y señala al ladrón */
const gancho = (f: number): Bill => {
  const e = EN_PINZA, d = f - G.tira;
  if (d < 0) {
    const q = f < G.toca + 3 ? 0 : Math.min(1, (f - G.toca - 3) / (G.tira - G.toca - 3)), sy = 1 + 0.30 * q * q + (q > 0 ? 0.02 * Math.sin(f * 1.9) : 0.012 * Math.sin(f * 0.2));
    return { p: [e[0] - 0.02 * q, e[1] + ((sy - 1) * ALTO_B) / 2, e[2]], yaw: PI, giro: 0.05 * q * Math.sin(f * 1.5), sy, sx: 1 - 0.10 * q, cara: f < G.toca ? 'dormido' : 'susto', mira: [f < G.toca + 8 ? 0.9 : 0.1, f < G.toca + 8 ? 0.4 : -0.6], pulgar: f >= G.toca + 2 ? 1 : undefined };
  }
  const u = salta(d / 12), g = f - G.grita, y = 1.855 + 0.012 * Math.sin(f * 0.33);
  return {
    p: [e[0] - 0.02 + (0.47 - e[0] + 0.02) * u, e[1] + 0.035 + (y - e[1] - 0.035) * u, e[2] + 0.22 * u], yaw: PI, k: 1 - 0.13 * u + (g > 0 ? 0.07 * salta(g / 6) : 0), giro: 0.10 * (1 - Math.min(1, d / 14)) * Math.sin(d * 1.2) + (g > 0 ? 0.035 * Math.sin(f * 1.1) : 0) - (f >= G.senala ? 0.09 : 0),
    sy: 1 + 0.22 * Math.exp(-d / 3) * Math.cos(d * 1.1), sx: 1 - 0.14 * Math.exp(-d / 3) * Math.cos(d * 1.1),
    cara: g >= 0 ? 'grita' : f >= di('it') ? 'serio' : 'susto', mira: [g >= 0 ? 0.8 : f >= di('it') ? 0.7 : 0, g >= 0 ? 0.8 : 0.5], boca: g >= 0 ? habla(f) : 0, brazo: f >= G.senala ? 1 : f >= di('will') ? 0 : undefined, pulgar: d < 6 ? undefined : 4,
  };
};
/** S02: al trasluz de la lámpara, lo sacude para ver si lleva algo dentro */
const trasluz = (f: number): Bill => {
  const s = Math.max(0, 1 - Math.max(0, f - G.papa + 4) / 7) * Math.min(1, (f - E.s02 + 2) / 6);
  return { p: [0.50 + 0.022 * s * Math.sin(f * 1.7), 1.965 + 0.016 * s * Math.sin(f * 2.3), 0.52], yaw: PI, k: 1.02, giro: 0.13 * s * Math.sin(f * 1.45), pitch: 0.24, cara: f < G.papa + 3 ? 'susto' : f < fin('chip') + 6 ? 'serio' : 'silba', mira: f < G.papa + 3 ? [Math.sin(f * 0.8), Math.cos(f * 0.8)] : [0.3, 0.8], luz: 1, pulgar: 2 };
};
/** S04b: la cajera lo saca de la pinza, y el billete guiña un ojo */
const regalo = (f: number): Bill => {
  const e = EN_PINZA, u = salta((f - G.saca) / 9), v = entre([[fin('special'), 0], [E.s05 - 2, 1]], f)[0];
  return { p: [e[0] - 0.03 * u - 0.10 * v, e[1] + 0.10 * u + 0.03 * v, e[2] + 0.02 * u + 0.16 * v], yaw: PI, pitch: 0.30, giro: 0.05 * Math.sin(f * 0.3) - 0.10 * v, cara: f < di('one') ? 'dormido' : f < di('bill', 1) - 1 ? 'pillo' : 'guino', mira: [0.1, 0.2], sy: 1 + 0.16 * Math.exp(-Math.abs(f - G.saca) / 3), pulgar: f >= di('very') ? 0 : undefined };
};
/** S07a: otra vez, de cerca: sale de la pinza, se va por la derecha y deja la chispa corriendo por el cable */
const repite = (f: number): Bill => {
  const e = EN_PINZA, d = f - G.clac, q = d < 0 ? Math.max(0, Math.min(1, (f - di('bill', 2)) / 10)) : 0, u = Math.max(0, d) / 7;
  return { p: [e[0] - 0.95 * u * u, e[1] + (0.10 * q * ALTO_B) / 2 + 0.10 * Math.min(1, u * 3), e[2] + 0.10 * u], yaw: PI, sy: 1 + 0.10 * q, giro: -0.22 * Math.min(1, u), cara: d < 0 ? 'pillo' : 'grita', mira: [d < 0 ? 0 : 0.8, 0], boca: d < 0 ? 0 : 0.9, pulgar: f >= di('when') + 4 ? 0 : undefined };
};
/** S11 y S12a: en su pinza mira a la despistada; ella lo coge y lo da de cambio */
const despiste = (f: number): Bill => {
  const e = EN_PINZA;
  if (f < G.despiste) { const n = f >= E.s12 ? 1 : 0; return { p: [e[0], e[1] + 0.004 * Math.sin(f * 0.3), e[2]], giro: 0.05 * n * Math.sin(f * 0.9), cara: f < di('problem') ? 'serio' : n ? 'susto' : f < di('kept') ? 'pillo' : 'serio', mira: [f < di('problem') ? 0 : -0.8, f < di('problem') ? 0 : -0.7], brazo: n ? 0 : undefined, pulgar: f >= G.despiste - 3 ? -1 : undefined }; }
  const u = salta((f - G.despiste) / 10), v = entre([[di('make'), 0], [fin('change'), 1]], f)[0];
  // por el lado de fuera y bajando: si pasa por el centro le tapa la cara a ella
  return { p: [e[0] + 0.12 * u - 0.13 * v, e[1] + 0.05 * u - 0.235 * v, e[2] + 0.05 * u + 0.31 * v], k: 1 - 0.06 * v, giro: 0.07 * Math.sin(f * 1.3), cara: 'susto', mira: [Math.sin(f * 0.7), 0.1], brazo: 0, pulgar: -1 };
};
/** S12b–S13b: en la mano de quien estaba comprando; al entrar la policía, arriba las manos */
const manosArriba = (f: number, bum: number, bajo: number, alto: number): Bill => {
  const d = f - bum, u = salta((d - 2) / 8);
  return { p: [0.47 + 0.02 * u, bajo + (alto - bajo) * u + (d > 0 ? tiembla(f, 0.004) : 0), 0.50], yaw: PI, k: 0.92, giro: -0.10 + 0.05 * Math.sin(f * 0.4), cara: d < 0 ? 'pillo' : 'grita', mira: [d < 0 ? 0.6 : -0.3, d < 0 ? 0 : 0.5], boca: d < 0 ? 0 : habla(f), pulgar: 1 };
};
/** S16b: el cambio es ese billete */
const cambio = (f: number): Bill | null => {
  const d = f - G.cambio;
  if (d < -8) return null;
  const q = entre([[G.cambio - 8, 0.70, 1.10, -0.50], [G.cambio, 0.52, 1.27, 0.14], [G.cambio + 6, 0.46, 1.30, 0.26]], f);
  return { p: [q[0], q[1] + (d > 8 ? tiembla(f, 0.0025) : 0), q[2]], yaw: PI, k: 0.94, giro: -0.06 + 0.03 * Math.sin(f * 0.5), cara: d < 6 ? 'silba' : d < 15 ? 'pillo' : d < 26 ? 'guino' : 'pillo', mira: [d < 15 ? 0.9 : 0.2, 0.1], pulgar: d < 1 ? 0 : 3 };
};
export const billeteEn = (f: number, variante: number): Bill | null => {
  if (variante === 0) return f < E.s02 ? gancho(f) : f < E.s03 ? trasluz(f) : f >= E.s04b && f < E.s05 ? regalo(f) : f >= E.s07 && f < E.s07b ? repite(f) : null;
  if (variante === 2) return despiste(f);
  return f >= E.s16b ? cambio(f) : f >= E.s13b ? manosArriba(f, G.bum3, 1.82, 1.96) : f >= E.s13 ? manosArriba(f, G.bum2 - 3, 1.30, 1.81) : f >= E.s12b ? manosArriba(f, G.bum, 1.21, 1.93) : null;
};
/** punto del borde del billete donde va una mano: lado −1 = el que se ve a la izquierda de la pantalla, 1 = a la derecha */
export const enBorde = (b: Bill, lado: -1 | 1, dentro = 0.012, dy = -0.045): P3 => {
  const k = b.k ?? 1, a = b.giro ?? 0, lx = lado * (ANCHO_B / 2 - dentro) * k * (b.sx ?? 1), ly = dy * k * (b.sy ?? 1), s = Math.cos(b.yaw ?? 0);
  return [b.p[0] + s * (lx * Math.cos(a) - ly * Math.sin(a)), b.p[1] + lx * Math.sin(a) + ly * Math.cos(a), b.p[2] - 0.01 * s];
};
/** el centro del borde de abajo */
export const enBajo = (b: Bill, dx = 0): P3 => { const k = b.k ?? 1, a = b.giro ?? 0, ly = (-ALTO_B / 2 + 0.01) * k * (b.sy ?? 1), s = Math.cos(b.yaw ?? 0); return [b.p[0] + s * (dx - ly * Math.sin(a)), b.p[1] + ly * Math.cos(a), b.p[2] - 0.01 * s]; };
