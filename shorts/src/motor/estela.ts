// Cuántas muestras de desenfoque de movimiento necesita cada cuadro (motor.ts las dibuja y las promedia).
import { camAt, enTorno, giroEn, velPantalla, velPunto } from './camara';
import { SE_MUEVE } from './poses';
import type { ActorToma, Toma, V3 } from './tipos';

/** tiempo de obturación del desenfoque de movimiento, en cuadros (0.5 = media vuelta, como el cine) */
export const OBTURADOR = 0.5;
/** el de cada toma: si pide menos, las caras se leen aunque todo dé vueltas (27-12-2026) */
export const obturador = (t: Toma) => t.obturador ?? OBTURADOR;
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
  const O = obturador(t), a = camAt(t, f - O / 2), b = camAt(t, f + O / 2);
  let px = velPantalla(a, b); // px a 1080x1920 mientras el obturador está abierto
  for (const ac of t.actores) {
    if ((ac.desde !== undefined && f < ac.desde) || (ac.hasta !== undefined && f >= ac.hasta)) continue;
    const [x, y, z] = sitioDe(t, ac, f), e = ac.escala ?? 1; // en todas las muestras está en el mismo sitio: solo se mueve la cámara
    for (const h of [0.2, 1.5]) px = Math.max(px, velPunto(a, b, [x, y + h * e, z]));
  }
  const oc = t.gira?.oculta;
  if (t.gira && !(oc && f >= oc[0] && f < oc[1])) { // la sala da vueltas: puntos de sus paredes (y del aro de fuera, si se ve desde lejos) antes y después
    const G = t.gira, [g0, g1] = [-1, 1].map((s) => (giroEn(G.sala, f + (s * O) / 2) * Math.PI) / 180);
    if (g0 !== g1) for (const [r, z] of [[2.5, -2.9], [2.5, -0.2], ...(a.pos[2] > 5 ? [[4.3, 1.5]] : [])]) for (let k = 0; k < 8; k++) {
      const w: V3 = [G.eje[0] + r * Math.cos((k * Math.PI) / 4), G.eje[1] + r * Math.sin((k * Math.PI) / 4), z];
      px = Math.max(px, velPunto(a, b, enTorno(w, G.eje, g0), enTorno(w, G.eje, g1)));
    }
  }
  if (!(px > 7 * O)) return 1;
  // con 18 copias o más cada una pesa tan poco que basta con que los trazos (3-5 px) se sigan tocando: una cada 3,1 px. Con una cada
  // 2,4, los giros de la sala del columpio pedían 38 dibujos por cuadro y una hora larga para 80 cuadros (27-12-2026)
  const n = Math.ceil(px / 2.4) + 1;
  return Math.min(44, n <= 18 ? Math.max(3, n) : Math.max(18, Math.ceil(px / 3.1) + 1));
}
