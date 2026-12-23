// Luchadores de sumo (vídeo 14, 22-12-2026): cuerpo enorme con la misma cabeza de judía, la misma tinta y las mismas caras
// que el resto del reparto (toon.ts). Tres dibujos: de frente (luchadorFrente, con las manos donde se pida), los dos agarrados
// de la faja (parejaSumo, en una sola tarjeta ancha para que los brazos se crucen bien) y de espaldas (espaldaSumo).
// Espacio de dibujo de siempre: 600 x 1000, suelas en y = 975; la pareja ocupa 1600 de ancho con el centro en x = 300.
import { INK, Pen, blobPts, canto, clamp, conAlfa, curve, ellPts, faceFront, headBlob, mix, mul, pincel, rad, rotPts, shSkin, shade, suave, sweatOn, taper, thickAngle, type Expr, type P2 } from './toon';

export interface Sumo {
  /** color de la faja (mawashi) y de los flecos */
  faja: string;
  flecos?: string;
  piel?: string;
  /** barriga: 1 = normal */
  barriga?: number;
  /** cejas gordas, bigote fino, tirita en la frente, lunar, mofletes */
  cejas?: boolean;
  bigote?: boolean;
  tirita?: boolean;
  lunar?: boolean;
  /** delantal bordado de gala (color de la tela) con su cuerda blanca trenzada */
  gala?: string;
  /** toalla en la cabeza (baño) */
  toalla?: string;
  /** forma de la cabeza (semilla de headBlob): fija para que sea el mismo en todas las tomas */
  cabeza?: number;
}
type Mano = 'puno' | 'palma' | 'dedo' | 'abierta';
/** mano en (x, y) del lienzo; `delante`: por delante del cuerpo o de la cabeza; `codo`: hacia dónde sale el codo (1 = fuera) */
export interface BrazoS {
  x: number;
  y: number;
  capa?: 'atras' | 'cuerpo' | 'cara';
  mano?: Mano;
  codo?: number;
  /** tamaño de la mano (1 = normal): más grande si viene hacia la cámara */
  k?: number;
  /** hacia dónde apuntan los dedos (grados, -90 = arriba); sin él, sigue al antebrazo */
  dir?: number;
}
export interface OpcSumo {
  expr?: Expr;
  talk?: number;
  blink?: number;
  look?: number;
  facing?: -1 | 0 | 1;
  light?: number;
  seed?: number;
  /** 0 = de pie, 1 = en cuclillas con las rodillas abiertas */
  agacha?: number;
  tilt?: number;
  headTilt?: number;
  /** pisotón ritual: pierna en alto (-1 izquierda … 1 derecha) */
  pisa?: number;
  /** cae o vuela: brazos y piernas abiertos (0..1) */
  vuela?: number;
  /** andando de frente: fase del paso (0..1) */
  anda?: number;
  /** echado hacia delante: la cabeza baja y tapa el pecho (0..1) */
  inclina?: number;
  l?: BrazoS;
  r?: BrazoS;
  sweat?: number;
  /** segundos: lo que cuelga se mueve */
  reloj?: number;
  /** objeto en la mano derecha de la pantalla (o en las dos) */
  objeto?: 'movil' | 'cepillo' | 'disco_blanco' | 'disco_negro' | 'sal' | 'lapiz' | 'abanico' | 'sobres';
  objetoEn?: 'l' | 'r' | 'dos';
}
const PIEL = '#fbf4ee';
const PELO = '#1c1922';
const dos = Math.PI * 2;

/** curva cerrada suave por unos puntos de control */
const cerrada = (pts: P2[], n = 7): P2[] => suave(pts, true, n);

/** ¿cae el punto dentro del polígono? */
const caeEn = (q: P2[], x: number, y: number) => {
  let s = false;
  for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
    const [xi, yi] = q[i];
    const [xj, yj] = q[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) s = !s;
  }
  return s;
};
/** Miembro gordo: grosor distinto en cada tramo, redondo por los dos lados. Se funde con el cuerpo: el trozo de contorno que
 *  cae dentro de `cuerpo` antes de `corte` (parte del largo) no lleva tinta, así el hombro no se ve pegado encima.
 *  `punta`: 1 = remate redondo; menos = más chato (el tobillo, que lo tapa el pie) */
const miembro = (p: Pen, eje: P2[], ws: number[], col: string, light: number, ow: number, o: { cuerpo?: P2[]; corte?: number; punta?: number; sombra?: string; ts?: number[]; seco?: boolean; fin?: boolean; entra?: number } = {}) => {
  const n = eje.length;
  const an = (i: number) => {
    const a = eje[Math.max(0, i - 1)];
    const b = eje[Math.min(n - 1, i + 1)];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return [(b[0] - a[0]) / l, (b[1] - a[1]) / l] as P2;
  };
  const w = (i: number) => {
    const t = (i / (n - 1)) * (ws.length - 1);
    const k = Math.min(ws.length - 2, Math.floor(t));
    const f = t - k;
    return ws[k] + (ws[k + 1] - ws[k]) * f * f * (3 - 2 * f);
  };
  const cont: P2[] = [];
  const ts: number[] = [];
  const mete = (x: number, y: number, k: number) => {
    cont.push([x, y]);
    ts.push(k);
  };
  const remate = (i: number, sg: 1 | -1, chato: number) => {
    const [dx, dy] = an(i);
    for (let j = 1; j < 20; j++) {
      const a = (Math.PI * j) / 20;
      const c = Math.cos(a) * w(i);
      const s = Math.sin(a) * w(i) * chato;
      mete(eje[i][0] + sg * (dy * c + dx * s), eje[i][1] + sg * (-dx * c + dy * s), i / (n - 1));
    }
  };
  for (let i = 0; i < n; i++) {
    const [dx, dy] = an(i);
    mete(eje[i][0] + dy * w(i), eje[i][1] - dx * w(i), i / (n - 1));
  }
  remate(n - 1, 1, o.punta ?? 1);
  for (let i = n - 1; i >= 0; i--) {
    const [dx, dy] = an(i);
    mete(eje[i][0] - dy * w(i), eje[i][1] + dx * w(i), i / (n - 1));
  }
  remate(0, -1, 1);
  p.poly(cont, col, 0);
  const som = o.sombra ?? mul(col, shSkin(col));
  const lx = Math.cos(light);
  const ly = Math.sin(light);
  p.clip(cont, () => {
    const t0 = o.cuerpo ? (o.corte ?? 0.3) * 0.7 : 0;
    for (const [e0, al] of [[0.02, 0.2], [0.2, 0.24], [0.38, 0.3], [0.56, 0.4]] as P2[]) {
      let dentroL: P2[] = [];
      let fuera: P2[] = [];
      let ant = 0;
      const echa = () => {
        if (dentroL.length > 1) conAlfa(p, al, () => p.poly([...dentroL, ...fuera.reverse()], som, 0));
        dentroL = [];
        fuera = [];
      };
      for (let i = 0; i < n; i++) {
        const [dx, dy] = an(i);
        // normal del lado que no ve la luz, y cuánto lo es (si el miembro apunta a la luz no hay lado oscuro)
        const c = dy * lx - dx * ly;
        const sg = c > 0 ? -1 : 1;
        // al cambiar de lado se corta: si no, la mancha cruzaba el miembro de lado a lado y dejaba una raya
        if (ant && sg !== ant) echa();
        ant = sg;
        const T = i / (n - 1);
        const k = clamp((T - t0) / (o.entra ?? 0.22), 0, 1) * clamp(Math.abs(c) * 1.6, 0, 1) * (o.fin ? clamp((0.96 - T) / 0.34, 0, 1) : 1);
        const e = 1.1 - (1.1 - e0) * k;
        dentroL.push([eje[i][0] + sg * dy * w(i) * e, eje[i][1] - sg * dx * w(i) * e]);
        fuera.push([eje[i][0] + sg * dy * w(i) * 1.3, eje[i][1] - sg * dx * w(i) * 1.3]);
      }
      echa();
    }
  });
  if (o.seco) {
    o.ts?.push(...ts);
    return cont;
  }
  tintaVisible(p, cont, cont.map(([x, y], i) => !o.cuerpo || ts[i] > (o.corte ?? 0.3) || !caeEn(o.cuerpo, x, y)), ow);
  return cont;
};
/** repasa con tinta solo los trozos del contorno que se ven */
const tintaVisible = (p: Pen, cont: P2[], ve: boolean[], ow: number) => {
  if (ve.every(Boolean)) {
    p.poly(cont, null, ow);
    return;
  }
  const m = cont.length;
  const k0 = ve.findIndex((x, i) => x && !ve[(i + m - 1) % m]);
  if (k0 < 0) return;
  let run: P2[] = [];
  let largo = 0;
  for (let i = 0; i <= m; i++) {
    const j = (k0 + i) % m;
    if (i < m && ve[j]) {
      if (run.length) largo += Math.hypot(cont[j][0] - run[run.length - 1][0], cont[j][1] - run[run.length - 1][1]);
      run.push(cont[j]);
    } else {
      // los trocitos sueltos (menos de dos gruesos de tinta) son restos, no contorno
      if (run.length > 1 && largo > ow * 2) p.stroke(run, ow);
      run = [];
      largo = 0;
    }
  }
};
/** Miembro muy doblado (codo o rodilla cerrados): dos tramos rectos y gordos, uno por encima del otro, y la tinta al final
 *  solo donde toca. Con un solo tubo el contorno de dentro se cruzaba consigo mismo y salían rayitas y «huesos» en la muñeca.
 *  `encima`: qué tramo va delante (en los brazos el antebrazo; en las piernas en cuclillas, el muslo) */
const doblado = (p: Pen, S: P2, E: P2, H: P2, ws: number[], col: string, light: number, ow: number, o: { cuerpo?: P2[]; corte?: number; punta?: number; encima?: 'a' | 'b'; tapa?: number } = {}) => {
  const recta = (a: P2, b: P2): P2[] => Array.from({ length: 40 }, (_, i) => [a[0] + ((b[0] - a[0]) * i) / 39, a[1] + ((b[1] - a[1]) * i) / 39]);
  const T = { a: { eje: recta(S, E), ws: ws.slice(0, 3), ts: [] as number[], cont: [] as P2[] }, b: { eje: recta(E, H), ws: ws.slice(2), ts: [] as number[], cont: [] as P2[] } };
  const enc = o.encima ?? 'b';
  const deb = enc === 'b' ? 'a' : 'b';
  // el de debajo se funde con el cuerpo (si es el del hombro) y el de encima, con el de debajo
  for (const k of [deb, enc] as const) T[k].cont = miembro(p, T[k].eje, T[k].ws, col, light, ow, { punta: k === 'b' ? o.punta : 1, seco: true, ts: T[k].ts, fin: k === 'a', entra: 0.4, ...(k === 'a' && o.cuerpo ? { cuerpo: o.cuerpo, corte: (o.corte ?? 0.3) * 2 } : k === 'b' ? { cuerpo: T.a.cont, corte: 0.6 } : {}) });
  const dentro = (q: { eje: P2[]; ws: number[] }, x: number, y: number) =>
    q.eje.some(([a, b], i) => {
      const v = (i / (q.eje.length - 1)) * (q.ws.length - 1);
      const k = Math.min(q.ws.length - 2, Math.floor(v));
      const w = q.ws[k] + (q.ws[k + 1] - q.ws[k]) * (v - k);
      return Math.hypot(x - a, y - b) < w * 0.955;
    });
  const cerca = (k: 'a' | 'b', u: number) => (k === 'a' ? u > 0.5 : u < 0.5); // lado de la articulación
  for (const k of [deb, enc] as const) {
    const q = T[k];
    const otro = T[k === 'a' ? 'b' : 'a'];
    tintaVisible(p, q.cont, q.cont.map(([x, y], i) => {
      if (k === 'a' && o.cuerpo && q.ts[i] <= (o.corte ?? 0.3) * 2 && caeEn(o.cuerpo, x, y)) return false;
      // lo que tapa la mano no se repasa (asomaban rayitas sueltas por debajo de la palma)
      if (o.tapa && Math.hypot(x - H[0], y - H[1]) < o.tapa) return false;
      if (k === deb || cerca(k, q.ts[i])) return !dentro(otro, x, y);
      return true;
    }), ow);
  }
};
/** codo de un brazo de dos tramos iguales que va de S a H */
const codoDe = (S: P2, H: P2, L: number, lado: number): P2 => {
  const dx = H[0] - S[0];
  const dy = H[1] - S[1];
  const d = Math.hypot(dx, dy) || 1;
  const l = Math.max(L, d * 0.503);
  const h = Math.sqrt(Math.max(0, l * l - (d * d) / 4));
  return [S[0] + dx / 2 + ((lado * dy) / d) * h, S[1] + dy / 2 - ((lado * dx) / d) * h];
};
/** ¿la articulación está tan cerrada (menos de ~105°) que un solo tubo se pisaría a sí mismo? */
const cierra = (S: P2, E: P2, H: P2, tope = 0.26) => {
  const a = [E[0] - S[0], E[1] - S[1]];
  const b = [H[0] - E[0], H[1] - E[1]];
  return a[0] * b[0] + a[1] * b[1] < tope * Math.hypot(a[0], a[1]) * Math.hypot(b[0], b[1]);
};
const ejeBrazo = (S: P2, E: P2, H: P2): P2[] => {
  const out: P2[] = [];
  const a: P2 = [S[0] + (E[0] - S[0]) * 0.55, S[1] + (E[1] - S[1]) * 0.55];
  const b: P2 = [H[0] + (E[0] - H[0]) * 0.5, H[1] + (E[1] - H[1]) * 0.5];
  for (let i = 0; i < 5; i++) out.push([S[0] + ((a[0] - S[0]) * i) / 5, S[1] + ((a[1] - S[1]) * i) / 5]);
  for (let i = 0; i <= 10; i++) {
    const t = i / 10;
    const s = 1 - t;
    out.push([s * s * a[0] + 2 * s * t * E[0] + t * t * b[0], s * s * a[1] + 2 * s * t * E[1] + t * t * b[1]]);
  }
  for (let i = 1; i <= 5; i++) out.push([b[0] + ((H[0] - b[0]) * i) / 5, b[1] + ((H[1] - b[1]) * i) / 5]);
  return out;
};
/** mano de manopla: puño, palma abierta o índice. dir = hacia dónde sale el antebrazo */
const mano = (p: Pen, H: P2, dir: number, tipo: Mano, col: string, light: number, ow: number, lado: number, r = 35) => {
  const c = (d: number, s: number): P2 => [H[0] + Math.cos(dir) * d - Math.sin(dir) * s, H[1] + Math.sin(dir) * d + Math.cos(dir) * s];
  if (tipo === 'palma' || tipo === 'abierta') {
    const abre = tipo === 'palma' ? 1 : 0.55;
    for (const k of [-1.5, -0.5, 0.5, 1.5]) {
      const a = k * 0.27 * abre;
      const q0 = c(6, k * 14);
      const q1: P2 = [H[0] + Math.cos(dir + a) * (r * 1.75), H[1] + Math.sin(dir + a) * (r * 1.75)];
      p.line([q0, [q1[0] + -Math.sin(dir) * k * 5, q1[1] + Math.cos(dir) * k * 5]], col, r * 0.44);
    }
    const pu = c(r * 0.5, lado * r * 1.35);
    p.line([c(-4, lado * r * 0.5), pu], col, r * 0.46);
    p.ell(H[0], H[1], r * 0.98, r * 0.92, col, 0);
    p.arc(H[0], H[1], r * 0.98, r * 0.92, (dir * 180) / Math.PI + 120, (dir * 180) / Math.PI + 240, ow * 0.9);
    return;
  }
  if (tipo === 'dedo') p.line([c(10, -lado * r * 0.3), c(r * 1.95, -lado * r * 0.34)], col, r * 0.5);
  const f = ellPts(H[0], H[1], r * 1.04, r * 0.98);
  p.gradFill(f, col, mul(col, shSkin(col)), light, 0.4);
  p.poly(f, null, ow);
  for (const k of [-0.42, 0.02, 0.44]) p.stroke([c(r * 0.42, k * r), c(r * 0.92, k * r * 0.96)], ow * 0.55);
  p.stroke([c(-r * 0.1, lado * r * 0.62), c(r * 0.42, lado * r * 0.5), c(r * 0.5, lado * r * 0.12)], ow * 0.6);
};
/** pie gordo visto de frente, apoyado en y: empeine alto, talón corto y los dedos hacia fuera (lado = -1 | 1) */
const pie = (p: Pen, x: number, y: number, lado: number, col: string, light: number, ow: number, k = 1, giro = 0) => {
  const X = (d: number) => x + d * k * lado;
  const Y = (d: number) => y + d * k;
  let f = cerrada([[X(-54), Y(-22)], [X(-46), Y(-50)], [X(-8), Y(-62)], [X(34), Y(-54)], [X(68), Y(-34)], [X(80), Y(-14)], [X(66), Y(0)], [X(6), Y(1)], [X(-44), Y(0)]], 6);
  if (lado < 0) f = f.reverse();
  if (giro) f = rotPts(f, rad(giro), x, y - 30 * k);
  p.gradFill(f, col, mul(col, shSkin(col)), light, 0.4);
  p.poly(f, null, ow);
  if (!giro) for (const [d, h] of [[62, 15], [48, 19], [33, 22], [17, 24]] as P2[]) p.stroke(curve([X(d), Y(-4)], [X(d - 1), Y(-4 - h * 0.6)], [X(d - 5), Y(-4 - h)], 5), ow * 0.55);
};

/** planta del pie de quien vuela hacia la cámara: óvalo con sus cinco dedos (giro en grados, 0 = dedos arriba) */
const planta = (p: Pen, x: number, y: number, lado: number, giro: number, col: string, light: number, ow: number, k = 1) => {
  const R = (q: P2[]) => rotPts(q, rad(giro), x, y);
  const [c, s] = [Math.cos(rad(giro)), Math.sin(rad(giro))];
  const en = (dx: number, dy: number): P2 => [x + dx * k * c - dy * k * s, y + dx * k * s + dy * k * c];
  for (const [i, r] of [[-2, 15], [-1, 16], [0, 17], [1, 18.5], [2, 23]] as P2[]) {
    const [a, b] = en(-lado * i * 24, -58 + Math.abs(i + 0.6) * 5);
    p.ell(a, b, r * k, r * k, col, ow * 0.8);
  }
  const f = cerrada(R([[x - 50 * k, y - 34 * k], [x, y - 52 * k], [x + 50 * k, y - 34 * k], [x + 44 * k, y + 20 * k], [x + 32 * k, y + 60 * k], [x, y + 72 * k], [x - 32 * k, y + 60 * k], [x - 44 * k, y + 20 * k]]), 6);
  p.gradFill(f, col, mul(col, shSkin(col)), light, 0.4);
  p.poly(f, null, ow);
  p.stroke(curve(en(-30, -18), en(0, -6), en(30, -18), 7), ow * 0.5);
  p.stroke(curve(en(-20, 34), en(0, 42), en(20, 34), 6), ow * 0.45);
};

/** pelo recogido en el moño del sumo, visto de frente: casquete, mechones y el abanico del moño encima */
const pelo = (p: Pen, cx: number, hc: number, H: ReturnType<typeof headBlob>, hp: P2[], light: number, ow: number, facing: number) => {
  const a = H.a;
  const b = H.b;
  // moño: el rabo sube por detrás y se dobla hacia delante en abanico
  const mx = cx - facing * 0.1 * a;
  const my = hc - 1.02 * b;
  const base = cerrada([[mx - 24, my + 10], [mx - 27, my - 18], [mx, my - 27], [mx + 27, my - 18], [mx + 24, my + 10]]);
  p.poly(base, PELO, ow * 0.7);
  const ab = cerrada([[mx - 20 + facing * 14, my - 14], [mx - 46 + facing * 20, my - 34], [mx - 30 + facing * 24, my - 52], [mx + facing * 26, my - 58], [mx + 30 + facing * 24, my - 52], [mx + 46 + facing * 20, my - 34], [mx + 20 + facing * 14, my - 14]]);
  p.poly(ab, PELO, ow * 0.7);
  for (const k of [-24, -9, 9, 24]) conAlfa(p, 0.75, () => p.stroke([[mx + k * 0.5 + facing * 16, my - 20], [mx + k + facing * 23, my - 48]], 2.4, '#5a5078'));
  p.band([[mx - 21 + facing * 8, my - 10], [mx + 21 + facing * 8, my - 10]], '#f3efe6', 7, 2);
  // casquete con entradas
  p.clip(hp, () => {
    const y0 = hc - 0.36 * b;
    const f = facing * 0.12 * a;
    const c = cerrada([[cx - 1.25 * a, hc - 0.02 * b], [cx - 0.92 * a, hc - 0.2 * b], [cx - 0.62 * a + f, y0 - 0.02 * b], [cx - 0.3 * a + f, y0 - 0.2 * b], [cx + f, y0 - 0.27 * b], [cx + 0.3 * a + f, y0 - 0.2 * b], [cx + 0.62 * a + f, y0 - 0.02 * b], [cx + 0.92 * a, hc - 0.2 * b], [cx + 1.25 * a, hc - 0.02 * b], [cx + 1.3 * a, hc - 1.5 * b], [cx - 1.3 * a, hc - 1.5 * b]]);
    p.poly(c, PELO, ow * 0.8);
    for (const [k, w] of [[-0.86, 2.2], [-0.62, 3.2], [-0.36, 2.4], [-0.12, 3], [0.14, 2.2], [0.4, 3], [0.66, 2.4], [0.88, 2]] as [number, number][]) {
      const q = curve([cx + k * 0.98 * a + f * 0.6, hc - (0.62 + 0.1 * Math.abs(k)) * b + 0.42 * Math.abs(k) ** 2.2 * b], [cx + k * 0.72 * a, hc - 0.83 * b], [mx + k * 0.16 * a, hc - 1.0 * b], 8);
      conAlfa(p, 0.7, () => pincel(p, q, w, w * 0.4, '#5a5078'));
    }
  });
  void light;
};

/** cabeza del luchador completa: cabeza, papada, pelo, cara y detalles */
const cabeza = (p: Pen, S: Sumo, cx: number, hc: number, o: OpcSumo, H: ReturnType<typeof headBlob>, light: number) => {
  const W = 2 * H.a;
  const u = W / 100;
  const ow = 5 * u;
  const thick = thickAngle(light);
  const skin = S.piel ?? PIEL;
  const facing = o.facing ?? 0;
  const hp = blobPts(cx, hc, H);
  if (S.toalla) {
    // toalla doblada encima de la cabeza (en el baño)
    p.shadedFill(hp, skin, mul(skin, shSkin(skin)), light, H.a);
    pelo(p, cx, hc, H, hp, light, ow, facing);
    p.inkRing(hp, ow, thick);
    const y = hc - 1.0 * H.b;
    p.poly(cerrada([[cx - 78, y + 26], [cx - 84, y - 2], [cx - 40, y - 26], [cx + 40, y - 26], [cx + 84, y - 2], [cx + 78, y + 26], [cx, y + 14]]), S.toalla, ow * 0.9);
    p.stroke([[cx - 74, y + 6], [cx, y - 5], [cx + 74, y + 6]], ow * 0.5);
  } else {
    p.shadedFill(hp, skin, mul(skin, shSkin(skin)), light, H.a);
    pelo(p, cx, hc, H, hp, light, ow, facing);
    p.inkRing(hp, ow, thick);
  }
  // papada
  p.arc(cx + facing * 10, hc + 0.66 * H.b, 0.3 * H.a, 0.13 * H.b, 25, 155, 2.6 * u, mix(INK, skin, 0.25));
  faceFront(p, cx, hc + 0.06 * H.b, W, o.expr ?? 'neutral', facing, o.look ?? 0, o.blink ?? 0, false, skin, undefined, true, o.talk ?? 0, 22, !!o.sweat, [40, -12]);
  const fx = cx + 7 * u * facing;
  if (S.bigote) for (const s of [-1, 1]) p.stroke(curve([cx + 8 * u * facing + s * 3 * u, hc + 0.06 * H.b + 13 * u], [cx + 8 * u * facing + s * 12 * u, hc + 0.06 * H.b + 12 * u], [cx + 8 * u * facing + s * 18 * u, hc + 0.06 * H.b + 17 * u]), 2.8 * u, PELO);
  if (S.tirita) {
    const [x, y] = [fx - (facing || 1) * 27 * u, hc - 0.18 * H.b];
    p.poly(rotPts([[x - 13 * u, y - 4.6 * u], [x + 13 * u, y - 4.6 * u], [x + 13 * u, y + 4.6 * u], [x - 13 * u, y + 4.6 * u]], rad(-24), x, y), '#e9b98d', 1.8 * u);
    p.poly(rotPts([[x - 4.4 * u, y - 4.6 * u], [x + 4.4 * u, y - 4.6 * u], [x + 4.4 * u, y + 4.6 * u], [x - 4.4 * u, y + 4.6 * u]], rad(-24), x, y), '#f7dcc0', 1.1 * u);
  }
  if (S.lunar) p.dot(fx + (facing || 1) * 21 * u, hc + 0.3 * H.b, 2.3 * u);
  if (o.sweat) sweatOn(p, cx, hc, W, H.b, o.sweat, false);
};

/** faja (mawashi) de frente: vueltas de tela, pieza de delante y flecos tiesos que se balancean */
const faja = (p: Pen, S: Sumo, cx: number, yb: number, a: number, u: number, light: number, t: number, cuerpo: P2[]) => {
  const col = S.faja;
  const osc = shade(col, 0.62);
  const cla = mix(col, '#ffffff', 0.34);
  const arco = (dy: number): P2[] => {
    const q: P2[] = [];
    for (let i = -12; i <= 12; i++) {
      const k = i / 12;
      q.push([cx + k * a * 1.12, yb + dy - 0.2 * a * k * k]);
    }
    return q;
  };
  // flecos (sagari), por detrás de la pieza de delante
  const fl = S.flecos ?? mix(col, '#ffffff', 0.2);
  for (let i = -4; i <= 4; i++) {
    const x = cx + i * 0.092 * a;
    const v = 6 * Math.sin(t * 3.1 + i * 0.7);
    p.band([[x, yb + 26 * u * 0.4], [x + i * 1.2 + v * 0.4, yb + 62 * u * 0.62], [x + i * 2.4 + v, yb + 0.5 * a + 38 * u * 0.6]], i % 2 ? fl : shade(fl, 0.84), 4.6 * u, 1.3 * u, 'round');
  }
  p.clip(cuerpo, () => {
    p.band(arco(0), col, 30 * u, 2.2 * u);
    for (const [d, c, w] of [[-9.5, cla, 1.6], [-5, osc, 1.5], [0.6, osc, 1.7], [6.4, osc, 1.5], [11.4, shade(col, 0.5), 2]] as [number, string, number][]) p.stroke(arco(d * u), w * u, c);
  });
  // pieza de delante
  const y0 = yb + 4 * u;
  const pz = cerrada([[cx - 0.22 * a, y0], [cx - 0.21 * a, y0 + 14 * u], [cx - 0.17 * a, y0 + 36 * u], [cx, y0 + 42 * u], [cx + 0.17 * a, y0 + 36 * u], [cx + 0.21 * a, y0 + 14 * u], [cx + 0.22 * a, y0], [cx, y0 - 5 * u]], 5);
  p.gradFill(pz, col, shade(col, 0.66), light);
  p.poly(pz, null, 3.6 * u);
  for (const k of [-0.1, 0.02, 0.12]) conAlfa(p, 0.8, () => p.stroke(curve([cx + k * a, y0 + 4 * u], [cx + k * a * 0.85, y0 + 20 * u], [cx + k * a * 0.6, y0 + 35 * u]), 1.4 * u, osc));
};

/** delantal bordado de gala (kesho-mawashi) con fleco de oro, y cuerda blanca trenzada con sus papeles en zigzag */
const gala = (p: Pen, S: Sumo, cx: number, yb: number, a: number, u: number, light: number, t: number) => {
  const col = S.gala!;
  const v = 5 * Math.sin(t * 2.6);
  const y0 = yb - 4 * u;
  const y1 = 935;
  const w0 = 0.52 * a;
  const w1 = 0.62 * a;
  const tela: P2[] = [[cx - w0, y0], [cx + w0, y0], [cx + w1 + v, y1], [cx - w1 + v, y1]];
  p.gradFill(tela, col, shade(col, 0.66), light);
  p.clip(tela, () => {
    const mx = cx + v * 0.5;
    const my = (y0 + y1) / 2 - 4;
    // sol con rayos, montaña nevada y olas de oro
    for (let k = 0; k < 16; k++) if (k % 2) p.poly([[mx, my], [mx + 400 * Math.cos((k * dos) / 16), my + 400 * Math.sin((k * dos) / 16)], [mx + 400 * Math.cos(((k + 1) * dos) / 16), my + 400 * Math.sin(((k + 1) * dos) / 16)]], mix(col, '#ffcf4a', 0.36), 0);
    p.ell(mx, my - 6, 44, 44, '#ffd84a', 2.4 * u);
    p.poly([[mx - 104, my + 62], [mx - 24, my - 16], [mx, my - 8], [mx + 24, my - 16], [mx + 104, my + 62]], '#3f6fd0', 2.2 * u);
    p.poly([[mx - 44, my + 4], [mx - 24, my - 16], [mx, my - 8], [mx + 24, my - 16], [mx + 44, my + 4], [mx + 22, my + 2], [mx + 8, my + 14], [mx - 8, my + 2], [mx - 24, my + 14]], '#ffffff', 1.6 * u);
    for (const [dy, c] of [[52, '#f7cd4e'], [70, '#ffffff']] as [number, string][]) for (let k = -4; k <= 4; k++) p.arc(mx + k * 34 + (dy === 70 ? 17 : 0), my + dy + 12, 18, 16, 180, 360, 3 * u, c);
    p.stroke([[cx - w0 + 9, y0], [cx - w1 + v + 9, y1]], 3.4 * u, '#f7cd4e');
    p.stroke([[cx + w0 - 9, y0], [cx + w1 + v - 9, y1]], 3.4 * u, '#f7cd4e');
  });
  // fleco de oro
  for (let k = 0; k <= 22; k++) {
    const x = cx - w1 + v + (2 * w1 * k) / 22;
    p.stroke([[x, y1 - 2], [x + 2.5 * Math.sin(t * 3 + k), y1 + 27]], 4.4 * u);
    p.stroke([[x, y1 - 2], [x + 2.5 * Math.sin(t * 3 + k), y1 + 26]], 2.7 * u, k % 2 ? '#f7cd4e' : '#d99a2a');
  }
  p.band([[cx - w1 + v - 2, y1 - 3], [cx + w1 + v + 2, y1 - 3]], '#f7cd4e', 5 * u, 1.6 * u);
  p.poly(tela, null, 4.2 * u);
  // cuerda trenzada
  const q: P2[] = [];
  for (let i = -14; i <= 14; i++) q.push([cx + (i / 14) * a * 1.06, yb - 0.16 * a * (i / 14) ** 2 - 2 * u]);
  p.band(q, '#fffdf6', 21 * u, 2.4 * u, 'round');
  for (let i = 1; i < q.length - 1; i += 1) p.stroke(curve([q[i][0] - 9 * u * 0.5, q[i][1] - 10 * u], [q[i][0] + 1.5 * u, q[i][1]], [q[i][0] + 9 * u * 0.5, q[i][1] + 10 * u]), 1.6 * u, '#a8a0b8');
  for (const k of [-0.62, -0.31, 0, 0.31, 0.62]) {
    const x = cx + k * a;
    const y = yb + 9 * u - 0.16 * a * k * k;
    const m = 2.5 * Math.sin(t * 3 + k * 5);
    p.poly([[x - 7 * u, y], [x + 4 * u, y], [x + 4 * u + m, y + 13 * u], [x + 10 * u + m, y + 13 * u], [x + 9 * u + m * 1.6, y + 28 * u], [x + 1 * u + m * 1.6, y + 28 * u], [x + 0 * u + m, y + 17 * u], [x - 6 * u + m, y + 17 * u]], '#ffffff', 1.8 * u);
  }
};

/** objetos que llevan en la mano */
const objetoS = (p: Pen, tipo: NonNullable<OpcSumo['objeto']>, H: P2, u: number, ow: number, t: number, lado: number, light: number) => {
  const [x, y] = H;
  if (tipo === 'disco_blanco' || tipo === 'disco_negro') {
    const b = tipo === 'disco_blanco';
    const d = ellPts(x, y - 40, 62, 62);
    p.shadedFill(d, b ? '#ffffff' : '#2b2733', b ? '#cfc8dc' : '#121018', light, 62);
    p.poly(d, null, ow);
    p.arc(x, y - 40, 47, 47, 0, 360, 2.2 * u, b ? '#d9d2e4' : '#4b4458');
  } else if (tipo === 'movil') {
    // móvil de tapa, diminuto en esas manos; la pantalla mira al que escribe
    p.poly(rotPts([[x - 20, y - 86], [x + 20, y - 86], [x + 20, y - 26], [x - 20, y - 26]], rad(4 * lado), x, y - 26), '#e2e6ee', ow * 0.8);
    p.poly([[x - 20, y - 26], [x + 20, y - 26], [x + 22, y + 26], [x - 22, y + 26]], '#c9cedb', ow * 0.8);
  } else if (tipo === 'cepillo') {
    p.band([[x - 8 * lado, y + 46], [x + 24 * lado, y - 150]], '#c98a4a', 7 * u, 2 * u, 'round');
    const q = rotPts([[x + 24 * lado - 40, y - 180], [x + 24 * lado + 40, y - 180], [x + 24 * lado + 40, y - 146], [x + 24 * lado - 40, y - 146]], rad(10 * lado), x + 24 * lado, y - 160);
    p.poly(q, '#c98a4a', ow * 0.9);
    for (let k = -4; k <= 4; k++) p.stroke(rotPts([[x + 24 * lado + k * 9, y - 181], [x + 24 * lado + k * 9.6, y - 203]], rad(10 * lado), x + 24 * lado, y - 160), 3.2 * u, k % 2 ? '#fff3d6' : '#e2cfa4');
  } else if (tipo === 'lapiz') {
    // lapicero gordo apoyado en el papel: punta abajo, goma arriba
    const e = (d: number, q: number): P2 => rotPts([[x + q, y + d]], rad(26 * lado), x, y)[0];
    p.band([e(-104, 0), e(54, 0)], '#ffc62e', 8.5 * u, 2 * u, 'butt');
    p.stroke([e(-100, -5), e(52, -5)], 1.6 * u, '#fff0a8');
    p.band([e(-122, 0), e(-104, 0)], '#c9ccd8', 8.5 * u, 2 * u, 'butt');
    p.band([e(-142, 0), e(-122, 0)], '#ff7f96', 8.5 * u, 2 * u, 'round');
    p.poly([e(54, -11), e(54, 11), e(86, 0)], '#f6dcb4', 2 * u);
    p.poly([e(76, -4), e(76, 4), e(87, 0)], '#2b2733', 0);
  } else if (tipo === 'sobres') {
    // abanico de sobres de premio (blancos, con el cordón rojo y oro)
    for (let k = -2; k <= 2; k++) {
      const a = rad(k * 17 + 6 * lado + 2.2 * Math.sin(t * 9 + k));
      const q = (dx: number, dy: number): P2 => [x + dx * Math.cos(a) - dy * Math.sin(a), y - 8 + dx * Math.sin(a) + dy * Math.cos(a)];
      p.poly([q(-27, -30), q(27, -30), q(27, -142), q(-27, -142)], k % 2 ? '#fff4dc' : '#ffffff', ow * 0.62);
      p.band([q(-27, -92), q(27, -92)], '#d6202c', 6, 0);
      p.band([q(-27, -84), q(27, -84)], '#e8b830', 6, 0);
      p.ell(...q(-8, -89), 9, 7, null, 2 * u * 0.8);
      p.ell(...q(8, -89), 9, 7, null, 2 * u * 0.8);
    }
  } else if (tipo === 'sal') {
    for (let k = 0; k < 9; k++) p.dot(x + (k - 4) * 8, y - 34 - 9 * Math.sin(k * 1.7), 6, '#ffffff');
  } else if (tipo === 'abanico') {
    p.band([[x, y + 30], [x + 6 * lado, y - 60]], '#7a4b2a', 5 * u, 1.7 * u, 'round');
    p.ell(x + 10 * lado, y - 120, 62, 70, '#fff6e0', ow * 0.9);
    p.ell(x + 10 * lado, y - 120, 27, 27, '#d8303a', 0);
  }
  void t;
};

/** luchador de frente. Las manos van a donde se les diga; sin decir nada, cuelgan a los lados separadas del cuerpo */
export function luchadorFrente(p: Pen, S: Sumo, o: OpcSumo) {
  const light = o.light ?? rad(-120);
  const seed = o.seed ?? 1;
  const g = clamp(o.agacha ?? 0, 0, 1);
  const v = clamp(o.vuela ?? 0, 0, 1);
  const t = o.reloj ?? 0;
  const skin = S.piel ?? PIEL;
  const facing = o.facing ?? 0;
  const H = headBlob(seed, 118, facing);
  const u = (2 * H.a) / 100;
  const ow = 5 * u;
  const thick = thickAngle(light);
  const bar = S.barriga ?? 1;
  const resp = 1 + 0.012 * Math.sin(t * 2.6 + seed);
  const cx = 300;
  const cad = 748 + 82 * g; // cadera
  const hom = cad - 384 + 26 * g; // alto de los hombros
  const pis = o.pisa ?? 0;
  p.rot = null;
  // ---- piernas ----
  for (const s of [-1, 1] as const) {
    const sube = Math.max(0, pis * s);
    const h: P2 = [cx + s * 92, cad - 4];
    let k: P2 = [cx + s * (122 + 146 * g), cad + 108 - 128 * g];
    let f: P2 = [cx + s * (120 + 128 * g), 940];
    if (o.anda !== undefined) {
      const z = Math.max(0, Math.sin((o.anda + (s > 0 ? 0.5 : 0)) * dos));
      k = [k[0] + s * 8 * z, k[1] - 34 * z];
      f = [f[0] - s * 6 * z, f[1] - 48 * z];
    }
    if (sube) {
      k = [cx + s * (122 + 130 * sube), cad + 108 - 92 * sube];
      f = [cx + s * (120 + 214 * sube), 940 - 214 * sube];
    }
    if (v) {
      k = [cx + s * (150 + 50 * v), cad + 92 - 20 * v];
      f = [cx + s * (180 + 90 * v), cad + 186 - 34 * v + 10 * Math.sin(t * 19 + s)];
    }
    // en cuclillas la rodilla se cierra: muslo delante, espinilla detrás
    if (cierra(h, k, f, 0.86)) doblado(p, h, k, f, [94, 92, 74, 58, 47], skin, light, ow, { punta: 0.25, encima: 'a' });
    else miembro(p, ejeBrazo(h, k, f), [94, 92, 74, 58, 47], skin, light, ow, { punta: 0.25 });
    if (!v && g < 0.35) p.stroke(curve([k[0] - 26, k[1] + 8], [k[0], k[1] + 20], [k[0] + 26, k[1] + 8]), 2.4 * u, mix(INK, skin, 0.2));
    if (v || sube > 0.2) planta(p, f[0] + s * 10, f[1] + 22, s, s * 28, skin, light, ow, 1.02);
    else pie(p, f[0], f[1] + 35, s, skin, light, ow);
  }
  // ---- tronco ----
  const A = o.tilt ?? 0;
  p.rot = A ? [rad(A), cx, cad] : null;
  const a = 232 * bar * resp;
  const y = (k: number) => hom + k * (cad + 62 - hom);
  const lado = (s: number): P2[] => [[cx + s * 62, y(-0.035)], [cx + s * 150, y(0.02)], [cx + s * 193, y(0.16)], [cx + s * (0.88 * a), y(0.38)], [cx + s * a, y(0.64)], [cx + s * 0.95 * a, y(0.82)], [cx + s * 0.62 * a, y(0.965)]];
  const cuerpo = cerrada([...lado(1), [cx, y(1)], ...lado(-1).reverse()], 8);
  const brazos: { S: P2; H: P2; s: -1 | 1; b: BrazoS }[] = [];
  for (const s of [-1, 1] as const) {
    const b = (s < 0 ? o.l : o.r) ?? (v ? { x: cx + s * (330 - 10 * Math.sin(t * 17 + s)), y: hom - 60 + 26 * Math.sin(t * 13 + s * 2), mano: 'abierta' as Mano, codo: -1 } : { x: cx + s * (292 + 3 * Math.sin(t * 2.1 + s)), y: y(0.74), codo: 1 });
    brazos.push({ S: [cx + s * 156, y(0.115)], H: [b.x, b.y], s, b });
  }
  const pinta = (q: (typeof brazos)[number]) => {
    const E = codoDe(q.S, q.H, 138, (q.b.codo ?? 1) * q.s);
    const oB = q.b.capa === 'atras' ? {} : { cuerpo, corte: q.b.capa === 'cara' ? 0.2 : 0.34 };
    if (cierra(q.S, E, q.H)) doblado(p, q.S, E, q.H, [56, 59, 50, 41, 33], skin, light, ow, { ...oB, tapa: 35 * (q.b.k ?? 1) * 1.12 });
    else miembro(p, ejeBrazo(q.S, E, q.H), [56, 59, 50, 41, 33], skin, light, ow, oB);
    const dir = Math.atan2(q.H[1] - E[1], q.H[0] - E[0]);
    const lleva = o.objeto && (o.objeto === 'sobres' ? true : o.objetoEn === 'dos' ? q.s > 0 : (o.objetoEn ?? 'r') === (q.s > 0 ? 'r' : 'l'));
    const atras = lleva && (o.objeto === 'cepillo' || o.objeto === 'abanico' || o.objeto === 'lapiz' || o.objeto === 'movil' || o.objeto === 'sobres');
    const M: P2 = o.objetoEn === 'dos' && o.objeto !== 'sobres' ? [(brazos[0].H[0] + brazos[1].H[0]) / 2, q.H[1]] : q.H;
    if (atras) objetoS(p, o.objeto!, M, u, ow, t, q.s, light);
    if (lleva && !atras) objetoS(p, o.objeto!, M, u, ow, t, q.s, light);
    mano(p, q.H, q.b.dir == null ? dir : rad(q.b.dir), q.b.mano ?? 'puno', skin, light, ow * 0.9, q.s, 35 * (q.b.k ?? 1));
  };
  for (const q of brazos) if (q.b.capa === 'atras') pinta(q);
  p.shadedFill(cuerpo, skin, mul(skin, shSkin(skin)), light, 250, 0.4, 0.98, 1.3);
  p.clip(cuerpo, () => {
    // pecho, ombligo y pliegues
    const t0 = mix(INK, skin, 0.12);
    const fx = facing * 16;
    for (const s of [-1, 1]) {
      p.stroke(curve([cx + fx + s * 12, y(0.3)], [cx + fx + s * 92, y(0.415)], [cx + fx + s * 168, y(0.27)], 14), 3 * u, t0);
      p.stroke(curve([cx + s * 0.97 * a, y(0.5)], [cx + s * 0.8 * a, y(0.535)], [cx + s * 0.7 * a, y(0.5)], 8), 2.5 * u, t0);
    }
    p.stroke(curve([cx + fx - 9, y(0.6)], [cx + fx, y(0.625)], [cx + fx + 9, y(0.6)], 6), 3 * u, t0);
    p.stroke(curve([cx + fx - 42, y(0.665)], [cx + fx, y(0.69)], [cx + fx + 42, y(0.665)], 8), 1.9 * u, mix(INK, skin, 0.4));
  });
  canto(p, cuerpo, skin, light, u);
  p.inkRing(cuerpo, ow, thick);
  if (S.gala) gala(p, S, cx, y(0.79), a, u, light, t);
  else faja(p, S, cx, y(0.835), a, u, light, t, cuerpo);
  for (const q of brazos) if ((q.b.capa ?? 'cuerpo') === 'cuerpo') pinta(q);
  // ---- cabeza ----
  const Ah = A + (o.headTilt ?? 0);
  const chin = hom + 22 + 96 * clamp(o.inclina ?? 0, 0, 1);
  const c = Math.cos(rad(A));
  const sn = Math.sin(rad(A));
  const qx = cx - (chin - cad) * sn;
  const qy = cad + (chin - cad) * c;
  p.rot = Ah ? [rad(Ah), cx, chin, qx - cx, qy - chin] : null;
  cabeza(p, S, cx + facing * 10, chin - H.b, o, H, light);
  p.rot = A ? [rad(A), cx, cad] : null;
  for (const q of brazos) if (q.b.capa === 'cara') pinta(q);
  p.rot = null;
}

export interface OpcPareja {
  /** caras: a = el de la izquierda, b = el de la derecha */
  a: { expr: Expr; look?: number; blink?: number; talk?: number; sweat?: number; facing?: -1 | 0 | 1 };
  b: { expr: Expr; look?: number; blink?: number; talk?: number; sweat?: number; facing?: -1 | 0 | 1 };
  light?: number;
  reloj?: number;
  /** quién empuja: -1 el de la derecha gana terreno … 1 el de la izquierda */
  empuje?: number;
  /** temblor del esfuerzo (0..1) */
  fuerza?: number;
}
/** cuánto lienzo de más necesita la pareja a cada lado del dibujo de 600 */
export const PAREJA_PAD = 480;

/** Los dos agarrados de la faja, de perfil y con las caras vueltas hacia la cámara, mejilla contra mejilla */
export function parejaSumo(p: Pen, A: Sumo, B: Sumo, o: OpcPareja) {
  const light = o.light ?? rad(-120);
  const t = o.reloj ?? 0;
  const F = o.fuerza ?? 1;
  const e = clamp(o.empuje ?? 0, -1, 1);
  const tie = (s: number) => F * (2.2 * Math.sin(t * 57 + s) + 1.6 * Math.sin(t * 83 + s * 2)); // temblor del esfuerzo
  const u = 2.36;
  const ow = 5 * u;
  const thick = thickAngle(light);
  const cuerpoDe = (S: Sumo, s: 1 | -1) => {
    // s = 1: el de la izquierda, mira a la derecha. Todo se mide desde el centro hacia su espalda
    const bar = S.barriga ?? 1;
    const dx = e * 34 + tie(s * 3) * 0.5;
    const X = (k: number) => 300 - s * k + dx;
    const sube = -s * e * 6 + 5 * Math.sin(t * 2.2 + s) * 0.5;
    const cad: P2 = [X(236), 742 + sube];
    const hom: P2 = [X(128), 452 + sube + tie(s)];
    return { S, s, X, bar, cad, hom, sube, skin: S.piel ?? PIEL, cuerpo: [] as P2[] };
  };
  const L = cuerpoDe(A, 1);
  const R = cuerpoDe(B, -1);
  type C = typeof L;
  const pierna = (c: C, atras: boolean) => {
    const { X, cad, skin, s } = c;
    const col = atras ? mul(skin, [0.86, 0.83, 0.93]) : skin;
    const paso = 8 * Math.sin(t * 3.1 + (atras ? 2 : 0) + s);
    const h: P2 = [X(atras ? 190 : 266), cad[1] + 14];
    const k: P2 = atras ? [X(86), cad[1] + 108] : [X(404), cad[1] + 84];
    const f: P2 = atras ? [X(96 + paso), 940] : [X(446 + paso), 940];
    miembro(p, ejeBrazo(h, k, f), [98, 94, 74, 58, 46], col, light, ow, { punta: 0.25 });
    p.stroke(curve([k[0] - 24, k[1] + 6], [k[0], k[1] + 19], [k[0] + 24, k[1] + 6]), 2.4 * u, mix(INK, skin, 0.2));
    pie(p, f[0], 975, s, col, light, ow, 1.02);
  };
  const tronco = (c: C) => {
    const { X, skin, bar, sube, s } = c;
    const y = (k: number) => k + sube;
    // espalda arriba, culo, barriga contra la del otro y pecho
    const pts: P2[] = [[X(70), y(410)], [X(150), y(388)], [X(226), y(424)], [X(276), y(520)], [X(330 * bar), y(650)], [X(372 * bar), y(742)], [X(352 * bar), y(830)], [X(262), y(868)], [X(150), y(862)], [X(44), y(808)], [X(-8), y(700)], [X(-2), y(590)], [X(20), y(490)]];
    const q = cerrada(s > 0 ? pts.slice().reverse() : pts, 8);
    c.cuerpo = q;
    p.shadedFill(q, skin, mul(skin, shSkin(skin)), light, 280, 0.4, 0.98, 1.3);
    p.clip(q, () => {
      const t0 = mix(INK, skin, 0.12);
      p.stroke(curve([X(40), y(560)], [X(120), y(616)], [X(196), y(556)], 12), 3 * u, t0); // pecho
      p.stroke(curve([X(300 * bar), y(600)], [X(262), y(626)], [X(232), y(604)], 8), 2.5 * u, t0); // michelín
      p.stroke(curve([X(250), y(470)], [X(214), y(508)], [X(222), y(560)], 8), 2.2 * u, mix(INK, skin, 0.35)); // omóplato
      p.stroke(curve([X(20), y(676)], [X(90), y(704)], [X(170), y(690)], 10), 2 * u, mix(INK, skin, 0.4));
    });
    canto(p, q, skin, light, u);
    p.inkRing(q, ow, thick);
    // faja: rodea la cintura, inclinada con el cuerpo, con el nudo gordo detrás
    const col = c.S.faja;
    const osc = shade(col, 0.6);
    const cla = mix(col, '#ffffff', 0.34);
    const banda = (d: number): P2[] => curve([X(392 * bar), y(690 + d)], [X(190), y(806 + d)], [X(-40), y(742 + d)], 18);
    p.clip(q, () => {
      p.band(banda(0), col, 33 * u, 2.2 * u);
      for (const [d, k, w] of [[-26, cla, 1.7], [-13, osc, 1.6], [3, osc, 1.8], [18, osc, 1.6], [31, shade(col, 0.48), 2.2]] as [number, string, number][]) p.stroke(banda(d), w * u, k);
      // la tira que pasa entre las piernas
      p.band(curve([X(330 * bar), y(742)], [X(306), y(820)], [X(238), y(890)], 10), col, 26 * u, 2.2 * u);
      p.stroke(curve([X(326 * bar), y(748)], [X(300), y(824)], [X(232), y(890)], 10), 1.6 * u, osc);
    });
    const nx = X(362 * bar);
    const ny = y(700);
    p.poly(cerrada([[nx - 34, ny - 46], [nx + 30, ny - 50], [nx + 44, ny - 6], [nx + 34, ny + 42], [nx - 30, ny + 46], [nx - 46, ny]]), col, ow * 0.9);
    p.stroke([[nx - 34, ny - 16], [nx + 36, ny - 20]], 1.8 * u, osc);
    p.stroke([[nx - 36, ny + 14], [nx + 36, ny + 12]], 1.8 * u, osc);
    p.stroke([[nx - 26, ny - 36], [nx + 22, ny - 39]], 1.7 * u, cla);
    // flecos que cuelgan por delante
    const fl = c.S.flecos ?? mix(col, '#ffffff', 0.2);
    for (let i = 0; i < 6; i++) {
      const x = X(34 + i * 17);
      const v = 7 * Math.sin(t * 4.3 + i * 0.8 + s);
      p.band([[x, y(790 + i * 3)], [x + v * 0.4, y(838 + i * 2)], [x + v, y(886)]], i % 2 ? fl : shade(fl, 0.84), 4.4 * u, 1.3 * u, 'round');
    }
  };
  const brazo = (c: C, S: P2, H: P2, codo: number, atras = false) => {
    const E = codoDe(S, H, 168, codo);
    const col = atras ? mul(c.skin, [0.86, 0.83, 0.93]) : c.skin;
    miembro(p, ejeBrazo(S, E, H), [62, 64, 54, 45, 36], col, light, ow, { cuerpo: c.cuerpo, corte: 0.3 });
    mano(p, H, Math.atan2(H[1] - E[1], H[0] - E[0]), 'puno', col, light, ow * 0.9, c.s * codo, 38);
  };
  const cajas: [number, number, number, number][] = [];
  const cab = (c: C, k: OpcPareja['a'], x: number, y: number, giro: number) => {
    const H = headBlob(c.s > 0 ? 3 : 5, 118, c.s as 1 | -1);
    p.rot = [rad(giro), x, y + H.b];
    cabeza(p, c.S, x, y, { ...k, facing: k.facing ?? (c.s as 1 | -1) }, H, light);
    if (p.cara) cajas.push([...p.cara]);
    p.rot = null;
  };
  p.rot = null;
  pierna(R, true);
  pierna(L, true);
  // el brazo de detrás del de la derecha asoma por la espalda del otro
  pierna(R, false);
  tronco(R);
  pierna(L, false);
  tronco(L);
  // el brazo de la izquierda pasa por debajo y agarra la faja; el de la derecha abraza por encima la espalda del otro
  brazo(L, [L.X(166), L.hom[1] + 62], [R.X(214), 716 + R.sube], 1);
  brazo(R, [R.X(150), R.hom[1] + 34], [L.X(266), 566 + L.sube], -1);
  // cabezas: la del que está detrás primero, y las dos se aprietan
  const yb = 330 + 4 * Math.sin(t * 2.2);
  cab(R, o.b, R.X(110) + tie(5), yb + R.sube + 4, 7 + 1.6 * Math.sin(t * 2.9));
  cab(L, o.a, L.X(110) + tie(4), yb + L.sube - 4, -7 + 1.6 * Math.sin(t * 2.9 + 1));
  p.cara = juntas(cajas);
}
/** caja que abarca varias caras (centro y medios lados): la tarjeta solo guarda una */
const juntas = (q: [number, number, number, number][]): [number, number, number, number] | null => {
  if (!q.length) return null;
  const x0 = Math.min(...q.map((c) => c[0] - c[2]));
  const x1 = Math.max(...q.map((c) => c[0] + c[2]));
  const y0 = Math.min(...q.map((c) => c[1] - c[3]));
  const y1 = Math.max(...q.map((c) => c[1] + c[3]));
  return [(x0 + x1) / 2, (y0 + y1) / 2, (x1 - x0) / 2, (y1 - y0) / 2];
};

export interface OpcDos {
  a: OpcSumo;
  b: OpcSumo;
  /** separación de cada uno al centro */
  sep?: number;
  /** qué hacen las manos de dentro: se las dan, o uno le pasa al otro un disco de victoria */
  manos?: 'apreton' | 'disco_blanco' | 'disco_negro';
  /** dónde está esa mano: -1 en la del de la izquierda … 1 en la del de la derecha */
  va?: number;
  alto?: number;
  light?: number;
  reloj?: number;
}
/** Los dos de frente, uno al lado del otro, en la tarjeta ancha: se dan la mano o se pasan el disco */
export function dosSumo(p: Pen, A: Sumo, B: Sumo, o: OpcDos) {
  const g = p.g;
  const sep = o.sep ?? 262;
  const light = o.light ?? rad(-120);
  const t = o.reloj ?? 0;
  const my = (o.alto ?? 640) + (o.manos === 'apreton' ? 15 * Math.sin(t * 11) : 0);
  const va = clamp(o.va ?? 0, -1, 1);
  const mx = 300 + va * 74;
  const u = 2.36;
  const ow = 5 * u;
  const m = o.manos;
  const uno = (S: Sumo, q: OpcSumo, s: 1 | -1) => {
    g.save();
    g.translate(-s * sep, 0);
    const H: BrazoS = { x: mx + s * sep - s * (m === 'apreton' ? 26 : 52), y: my + (m === 'apreton' ? 0 : 12), capa: 'cuerpo', mano: m === 'apreton' ? 'puno' : 'abierta', codo: -1 };
    luchadorFrente(p, S, { light, reloj: t, ...q, ...(m ? (s > 0 ? { r: H } : { l: H }) : {}) });
    g.restore();
  };
  const cajas: [number, number, number, number][] = [];
  uno(B, o.b, -1);
  if (p.cara) cajas.push([...p.cara]);
  uno(A, o.a, 1);
  if (p.cara) cajas.push([...p.cara]);
  p.cara = juntas(cajas);
  if (m === 'apreton') {
    // las dos manazas cerradas una sobre otra
    const skin = A.piel ?? PIEL;
    const f = cerrada([[mx - 62, my - 6], [mx - 50, my - 40], [mx - 6, my - 50], [mx + 44, my - 40], [mx + 62, my - 4], [mx + 48, my + 38], [mx + 2, my + 48], [mx - 48, my + 38]], 6);
    p.gradFill(f, skin, mul(skin, shSkin(skin)), light, 0.4);
    p.poly(f, null, ow);
    for (const k of [-24, -6, 12, 29]) p.stroke(curve([mx + 4 + k * 0.2, my + k - 6], [mx + 26, my + k - 9], [mx + 47 - Math.abs(k) * 0.25, my + k - 3], 6), ow * 0.6);
    p.stroke(curve([mx - 44, my - 30], [mx - 12, my - 28], [mx + 2, my - 6], 8), ow * 0.7);
  } else if (m) objetoS(p, m, [mx, my + 34], u, ow, t, 1, light);
}

/** Luchador de espaldas, sentado en la bañera (solo hombros, espalda y cabeza): el fregado manda en esa escena */
export function espaldaSumo(p: Pen, S: Sumo, o: { light?: number; reloj?: number; espuma?: number }) {
  const light = o.light ?? rad(-120);
  const t = o.reloj ?? 0;
  const skin = S.piel ?? PIEL;
  const u = 2.36;
  const ow = 5 * u;
  const thick = thickAngle(light);
  const cx = 300 + 3 * Math.sin(t * 1.7);
  const tor = (s: number): P2[] => [[cx + s * 66, 392], [cx + s * 150, 410], [cx + s * 214, 452], [cx + s * 236, 560], [cx + s * 262, 700], [cx + s * 286, 830], [cx + s * 280, 1010]];
  const q = cerrada([...tor(1), ...tor(-1).reverse()], 8);
  p.shadedFill(q, skin, mul(skin, shSkin(skin)), light, 330, 0.4, 0.98, 1.3);
  p.clip(q, () => {
    const t0 = mix(INK, skin, 0.15);
    p.stroke(curve([cx, 480], [cx + 6, 640], [cx, 880], 14), 2.8 * u, mix(INK, skin, 0.3));
    for (const s of [-1, 1]) {
      p.stroke(curve([cx + s * 62, 520], [cx + s * 150, 560], [cx + s * 158, 660], 12), 3 * u, t0);
      p.stroke(curve([cx + s * 262, 706], [cx + s * 190, 752], [cx + s * 118, 724], 10), 2.6 * u, t0);
      p.stroke(curve([cx + s * 282, 812], [cx + s * 196, 856], [cx + s * 104, 826], 10), 2.6 * u, t0);
    }
    // espuma: primero todos los bordes y luego los blancos encima, para que sea una nube y no bolas sueltas
    const h = (i: number, k: number) => { const x = Math.sin(i * 91.7 + k * 47.3) * 43758.5; return x - Math.floor(x); };
    const n = Math.round(30 * (o.espuma ?? 1));
    const bolas = Array.from({ length: n }, (_, i) => {
      const g = i % 3;
      const c0: P2 = [[cx - 96, 590], [cx + 70, 640], [cx - 10, 760]][g] as P2;
      const r = 17 + 27 * h(i, 1);
      return [c0[0] + (h(i, 3) - 0.5) * 190, c0[1] + (h(i, 2) - 0.5) * 90 + ((t * 13 + 40 * h(i, 4)) % 40) + (h(i, 5) > 0.8 ? 60 : 0), r] as [number, number, number];
    });
    for (const [x, y, r] of bolas) p.ell(x, y, r + 2.4 * u, r + 2.2 * u, mix(INK, '#7f8fc0', 0.45), 0);
    for (const [x, y, r] of bolas) p.ell(x, y, r, r * 0.97, '#ffffff', 0);
    for (const [x, y, r] of bolas) p.arc(x, y, r * 0.72, r * 0.7, 20, 95, 1.5 * u, '#c9d6f2');
  });
  canto(p, q, skin, light, u);
  p.inkRing(q, ow, thick);
  // brazos caídos a los lados, con el hombro fundido en la espalda
  for (const s of [-1, 1] as const) miembro(p, ejeBrazo([cx + s * 186, 496], [cx + s * 306, 690], [cx + s * 312, 985]), [76, 82, 68, 60, 54], skin, light, ow, { cuerpo: q, corte: 0.3 });
  // cabeza por detrás: pelo entero, orejas y toalla
  const H = headBlob(5, 124, 0);
  const hc = 292;
  p.rot = [rad(3 * Math.sin(t * 1.9)), cx, hc + H.b];
  const hp = blobPts(cx, hc, H);
  p.shadedFill(hp, skin, mul(skin, shSkin(skin)), light, H.a);
  p.clip(hp, () => {
    p.poly(cerrada([[cx - 1.3 * H.a, hc - 0.1 * H.b], [cx - 0.94 * H.a, hc + 0.28 * H.b], [cx - 0.5 * H.a, hc + 0.52 * H.b], [cx, hc + 0.6 * H.b], [cx + 0.5 * H.a, hc + 0.52 * H.b], [cx + 0.94 * H.a, hc + 0.28 * H.b], [cx + 1.3 * H.a, hc - 0.1 * H.b], [cx + 1.3 * H.a, hc - 1.6 * H.b], [cx - 1.3 * H.a, hc - 1.6 * H.b]]), PELO, ow * 0.8);
    for (const k of [-0.8, -0.5, -0.2, 0.12, 0.42, 0.74]) conAlfa(p, 0.7, () => pincel(p, curve([cx + k * H.a, hc + (0.5 - 0.3 * Math.abs(k)) * H.b], [cx + k * 0.8 * H.a, hc - 0.3 * H.b], [cx + k * 0.2 * H.a, hc - 0.86 * H.b], 10), 3.4, 1, '#5a5078'));
  });
  p.inkRing(hp, ow, thick);
  const y = hc - 1.0 * H.b;
  p.poly(cerrada([[cx - 86, y + 28], [cx - 92, y - 2], [cx - 44, y - 30], [cx + 44, y - 30], [cx + 92, y - 2], [cx + 86, y + 28], [cx, y + 14]]), S.toalla ?? '#ffffff', ow * 0.9);
  p.stroke([[cx - 80, y + 6], [cx, y - 6], [cx + 80, y + 6]], ow * 0.5);
  p.rot = null;
  taper(p, [-999, -999], [-998, -998], 0.01, 0.01);
}
