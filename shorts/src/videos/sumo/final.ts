// Final del vídeo del sumo (v2, 24-12-2026; lo pidió el usuario: «no esta completo creo»): qué pasó con los tramposos.
// Cuadros absolutos: los comparten el plan (tomas.ts) y los decorados (mundos/sumo.ts y mundos/japon.ts).
export const FIN = {
  /** se apagan las luces y los pilla el foco («Busted!») */
  foco: 1353,
  /** «Over twenty wrestlers kicked out!»: la puerta del estadio */
  echados: 1378,
  /** «A whole tournament, canceled!»: el estadio vacío, y el cuadro en que el cartel se para */
  vacio: 1430,
  cartel: 1459,
  /** «So the nerds win…»: la copa en alto */
  ganan: 1484,
  /** «and this time,»: primer plano, empieza a pesar */
  pesa: 1524,
  /** «nobody lost on purpose!»: plano general, y el cuadro en que se les cae */
  general: 1545,
  cae: 1580,
  /** «¡ta-chán!»: brazos arriba desde el suelo */
  viva: 1618,
  fin: 1642,
};
/** en qué cuadro aterriza cada expulsado en el montón, y el hatillo */
export const CAIDAS = [FIN.echados - 20, FIN.echados + 3, FIN.echados + 13, FIN.echados + 24, FIN.echados + 35];
export const HATILLO = FIN.echados + 44;
export const VUELO = 11;
/** sitio del montón y altura de cada cuerpo tumbado */
export const MONTON = { x: -0.86, z: -13, alto: 0.93 };
/** cuánto se hunde el montón cuando le cae otro encima (m, en lo alto) */
export const hunde = (f: number, nivel: number) => {
  let d = 0;
  for (const [i, t] of [...CAIDAS, HATILLO].entries()) if (i > nivel && f >= t) d += (i === 5 ? 0.4 : 1) * 0.055 * (nivel + 1) * Math.exp(-(f - t) / 3.2) * Math.cos((f - t) * 0.95);
  return d;
};
/** punto del vuelo desde la puerta hasta el montón: e de 0 (sale) a 1 (cae) */
export const vuelo = (e: number, y1: number): [number, number, number] => {
  const [x0, y0, z0] = [0.25, 0.75, -23.6];
  const alto = 1.9 + 0.25 * y1;
  return [x0 + (MONTON.x - x0) * e, y0 + (y1 - y0) * e + 4 * alto * e * (1 - e), z0 + (MONTON.z - z0) * e];
};

/** tamaño de la copa y dónde está en cada cuadro: altura de su base, ladeo (rad, + = hacia la izquierda) y paso a un lado */
export const COPA_K = 0.8;
/** la sujetan justo por encima de la cabeza; `salto` es el brinco de alegría con ella en alto */
export const COPA_ALTA = 1.93;
export const salto = (f: number) => {
  for (const [a, d, h] of [[FIN.ganan + 6, 11, 0.2], [FIN.ganan + 18, 9, 0.13]]) if (f > a && f < a + d) return h * Math.sin(((f - a) / d) * Math.PI);
  return 0;
};
/** al escurrírseles sube un poco del último empujón y luego cae a plomo */
const TOMA = 6;
const CAIDA = 10;
export const COPA_SUELO = FIN.cae + TOMA + CAIDA;
const tambaleo = (f: number) => {
  const w = Math.max(0, f - FIN.pesa + 2);
  const A = Math.min(1, w / (FIN.cae - FIN.pesa)) ** 1.2;
  const fase = w * (0.2 + 0.0025 * w);
  return { A, x: 0.36 * A * Math.sin(fase - 0.5), ladeo: -0.125 * A * Math.sin(fase) };
};
export const copaEn = (f: number) => {
  const c = tambaleo(Math.min(f, FIN.cae));
  if (f < FIN.cae) return { y: COPA_ALTA + salto(f) + 0.008 * c.A * Math.sin(f * 2.1), ladeo: c.ladeo, x: c.x, A: c.A };
  const t = f - FIN.cae;
  const arriba = COPA_ALTA + 0.2;
  const q = Math.max(0, 1 - t / (TOMA + CAIDA));
  const x = c.x * q; // termina en el centro
  if (f < COPA_SUELO) {
    const y = t < TOMA ? COPA_ALTA + 0.2 * (1 - (1 - t / TOMA) ** 2) : arriba * (1 - ((t - TOMA) / CAIDA) ** 2);
    return { y, ladeo: c.ladeo * q, x, A: 1 };
  }
  // bota una vez y se queda bailando sobre el canto hasta pararse
  const u = f - COPA_SUELO;
  return { y: u < 6 ? 0.13 * Math.sin((u / 6) * Math.PI) : 0, ladeo: 0.085 * Math.exp(-u / 8) * Math.sin(u * 0.9), x: 0, A: 1 };
};
/** punto (bx, bz) del canto de abajo de la base, en el mundo: ahí van las manos */
export const cantoCopa = (f: number, bx: number, bz: number): [number, number, number] => {
  const c = copaEn(f);
  return [c.x + bx * Math.cos(c.ladeo), c.y + bx * Math.sin(c.ladeo) - 0.028, bz];
};
