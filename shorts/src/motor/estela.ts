// Cuántas muestras de desenfoque de movimiento necesita cada cuadro (motor.ts las dibuja y las promedia).
import { camAt, velPantalla, velPunto } from './camara';
import { SE_MUEVE } from './poses';
import type { ActorToma, Toma, V3 } from './tipos';

/** tiempo de obturación del desenfoque de movimiento, en cuadros (0.5 = media vuelta, como el cine) */
export const OBTURADOR = 0.5;
const FPS = 30;
const smooth = (x: number) => {
  const t = Math.max(0, Math.min(1, x));
  return t * t * (3 - 2 * t);
};
/** punto de un camino por llaves en el cuadro f */
export const enRuta = (r: NonNullable<ActorToma['ruta']>, f: number) => {
  const i = r.findIndex((k) => k.f >= f);
  if (i < 0) return r[r.length - 1];
  if (i === 0) return r[0];
  const [p, q] = [r[i - 1], r[i]];
  const v = (f - p.f) / (q.f - p.f);
  const k = q.recto ? v : smooth(v);
  return { x: p.x + (q.x - p.x) * k, z: p.z + (q.z - p.z) * k, alzado: p.alzado + (q.alzado - p.alzado) * k };
};
/** dónde está de verdad un personaje en el cuadro f: el que camina no está donde empezó */
export const sitioDe = (t: Toma, a: ActorToma, f: number): V3 => {
  if (a.ruta) {
    const r = enRuta(a.ruta, f);
    return [r.x, r.alzado, r.z];
  }
  const y = a.alzado ?? 0;
  if (!SE_MUEVE.includes(a.accion)) return [a.x, y, a.z];
  const uu = Math.max(0, (f - t.a) / Math.max(1, t.b - t.a));
  const u = a.llega ? smooth(uu / a.llega) : uu;
  const o = a.orbita;
  if (o) {
    const g = o.w !== undefined ? o.a0 + o.w * (f / FPS) : o.a0 + ((o.a1 ?? o.a0) - o.a0) * u;
    return [o.cx + o.r * Math.cos(g), y, o.cz + o.r * Math.sin(g)];
  }
  return [a.x + ((a.hastaX ?? a.x) - a.x) * u, y + (a.hastaAlzado !== undefined ? (a.hastaAlzado - y) * u : 0), a.z + ((a.hastaZ ?? a.z) - a.z) * u];
};

/** 1 si la cámara va despacio; si corre, una cada 2,4 px (a la distancia del sujeto). Con 6 como mucho, las juntas del
 *  suelo se veían como 5 líneas repetidas y no como estela; con 14, en los barridos de más de 65 px por cuadro los
 *  contornos aún salían repetidos en escalones (22-12-2026). Si la cámara mira lejos, quien está cerca del lente corre
 *  mucho más: se mira también a cada personaje, donde esté en ese cuadro (24-12-2026). */
export function muestras(t: Toma, f: number): number {
  const fa = f - OBTURADOR / 2, fb = f + OBTURADOR / 2;
  const a = camAt(t, fa), b = camAt(t, fb);
  let px = velPantalla(a, b); // px a 1080x1920 mientras el obturador está abierto
  for (const ac of t.actores) {
    if ((ac.desde !== undefined && f < ac.desde) || (ac.hasta !== undefined && f >= ac.hasta)) continue;
    const p = sitioDe(t, ac, fa), q = sitioDe(t, ac, fb), e = ac.escala ?? 1;
    for (const h of [0.2, 1.5]) px = Math.max(px, velPunto(a, b, [p[0], p[1] + h * e, p[2]], [q[0], q[1] + h * e, q[2]]));
  }
  if (!(px > 7 * OBTURADOR)) return 1;
  return Math.min(44, Math.max(3, Math.ceil(px / 2.4) + 1));
}
