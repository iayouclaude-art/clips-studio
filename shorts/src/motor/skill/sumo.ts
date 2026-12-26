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
  /** al caer de lado, la pierna que se queda recta apoyada en el suelo (-1 la izquierda del cuadro, 1 la derecha) */
  firme?: -1 | 1;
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
  tintaVisible(p, cont, cont.map(([x, y], i) => !o.cuerpo || ts[i] > (o.corte ?? 0.3) || !caeEn(o.cuerpo, x, y)), ow, light, o.cuerpo && ((x, y) => caeEn(o.cuerpo!, x, y) && lejos(o.cuerpo!, x, y) > ow * 1.1));
  return cont;
};
/** distancia de un punto a un contorno cerrado */
const lejos = (q: P2[], x: number, y: number) => {
  let m = 1e9;
  for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
    const [ax, ay] = q[j];
    const [dx, dy] = [q[i][0] - ax, q[i][1] - ay];
    const k = clamp(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1);
    m = Math.min(m, Math.hypot(x - ax - dx * k, y - ay - dy * k));
  }
  return m;
};
/** raya de tinta de grosor variable (uno por punto) que se afila en las puntas que quedan sueltas sobre la piel, como un
 *  trazo de pincel (antes acababan en seco, con la punta redonda, y parecían rayas cortadas) */
type Punta = 0 | 1 | 2;
const trazo = (p: Pen, q: P2[], gs: number[], a0: Punta, a1: Punta, col: string = INK) => {
  const d = [0];
  for (let i = 1; i < q.length; i++) d.push(d[i - 1] + Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1]));
  const L = d[d.length - 1];
  const s = (x: number, a: Punta) => {
    if (!a) return 1;
    const k = clamp(x / Math.min(a === 1 ? 78 : 34, L * (a0 && a1 ? 0.5 : 0.8)), 0, 1);
    const b = a === 1 ? 0.1 : 0.5;
    return b + (1 - b) * k * k * (3 - 2 * k);
  };
  const A: P2[] = [];
  const B: P2[] = [];
  const codos: [number, number, number][] = [];
  q.forEach(([x, y], i) => {
    const a = q[Math.max(0, i - 1)];
    const b = q[Math.min(q.length - 1, i + 1)];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const w = 0.5 * gs[i] * s(d[i], a0) * s(L - d[i], a1);
    A.push([x - ((b[1] - a[1]) / l) * w, y + ((b[0] - a[0]) / l) * w]);
    B.push([x + ((b[1] - a[1]) / l) * w, y - ((b[0] - a[0]) / l) * w]);
    if ((!i && a0 !== 1) || (i === q.length - 1 && a1 !== 1)) codos.push([x, y, w]);
    else if (i && i < q.length - 1) {
      const u = [x - a[0], y - a[1]];
      const v = [b[0] - x, b[1] - y];
      if (u[0] * v[0] + u[1] * v[1] < 0.93 * Math.hypot(u[0], u[1]) * Math.hypot(v[0], v[1])) codos.push([x, y, w]); // esquina
    }
  });
  p.poly([...A, ...B.reverse()], col, 0);
  for (const [x, y, w] of codos) p.dot(x, y, w, col);
};
/** raya del cuerpo (pecho, michelín) que se retira afilándose donde pasa un brazo por delante: cortada en seco por el relleno
 *  del brazo parecía un error */
const rayaPiel = (p: Pen, q: P2[], g: number, col: string, brazos: P2[][], par?: P2[]) => {
  const vista = (x: P2[]) => x.map(([a, b]) => !brazos.some((c) => caeEn(c, a, b) || lejos(c, a, b) < 13));
  const ve = vista(q);
  if (ve.every(Boolean)) {
    p.stroke(q, g, col);
    return;
  }
  if (par) { // `par` = la raya gemela del otro lado: con las dos cortadas y casi nada de una, la otra sola parecía una cicatriz
    const parte = (v: boolean[]) => v.filter(Boolean).length / v.length;
    const [a, b] = [parte(ve), parte(vista(par))];
    if (b < 1 && Math.min(a, b) < 0.36 && Math.max(a, b) < 0.6) return;
  }
  let [a, b, i0] = [0, 0, -1];
  for (let i = 0; i <= q.length; i++) {
    if (i < q.length && ve[i]) { if (i0 < 0) i0 = i; }
    else if (i0 >= 0) { if (i - i0 > b - a) [a, b] = [i0, i]; i0 = -1; }
  }
  const s = q.slice(a, b);
  const l = s.reduce((x, c, i) => (i ? x + Math.hypot(c[0] - s[i - 1][0], c[1] - s[i - 1][1]) : 0), 0);
  if (s.length > 2 && l > 34) trazo(p, s, s.map(() => g), a ? 1 : 0, b < q.length ? 1 : 0, col);
};
/** sombra propia pegada al borde: una tira a lo largo del contorno, más ancha cuanto más da la espalda a la luz. `w(i)` = ancho */
const sombraBorde = (p: Pen, cont: P2[], ve: boolean[], w: (i: number) => number, light: number, col: string) => {
  const m = cont.length;
  let area = 0;
  for (let i = 0; i < m; i++) area += cont[i][0] * cont[(i + 1) % m][1] - cont[(i + 1) % m][0] * cont[i][1];
  const sg = area > 0 ? 1 : -1;
  const [lx, ly] = [Math.cos(light), Math.sin(light)];
  const den = cont.map(([x, y], i): P2 => {
    const a = cont[(i + m - 2) % m];
    const b = cont[(i + 2) % m];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const [nx, ny] = [(sg * (b[1] - a[1])) / l, (sg * (a[0] - b[0])) / l]; // hacia fuera
    const k = Math.max(0, -(nx * lx + ny * ly)) * w(i);
    return [x - nx * k, y - ny * k];
  });
  const g = p.g;
  g.fillStyle = col;
  g.beginPath();
  const k0 = ve.findIndex((x, i) => x && !ve[(i + m - 1) % m]);
  for (let i = 0, run: number[] = []; i <= m; i++) {
    const j = ((k0 < 0 ? 0 : k0) + i) % m;
    if (i < m && ve[j]) run.push(j);
    else {
      if (run.length > 1) {
        if (k0 < 0) run.push(run[0]);
        [...run.map((x) => cont[x]), ...run.slice().reverse().map((x) => den[x])].forEach(([x0, y0], q) => { const [x, y] = p.P(x0, y0); if (q) g.lineTo(x, y); else g.moveTo(x, y); });
        g.closePath();
      }
      run = [];
    }
  }
  g.fill('nonzero');
};
/** grosor de la tinta en cada punto de un contorno, como inkRing: más gruesa en el lado de la sombra */
const gruesos = (cont: P2[], ow: number, light: number) => {
  const m = cont.length;
  let area = 0;
  for (let i = 0; i < m; i++) area += cont[i][0] * cont[(i + 1) % m][1] - cont[(i + 1) % m][0] * cont[i][1];
  const sg = area > 0 ? 1 : -1;
  const th = thickAngle(light);
  return cont.map((_, i) => {
    const a = cont[(i + m - 2) % m];
    const b = cont[(i + 2) % m];
    return ow * (1 + 0.36 * Math.cos(Math.atan2(sg * (a[0] - b[0]), sg * (b[1] - a[1])) - th));
  });
};
/** repasa con tinta solo los trozos del contorno que se ven. `suelta`: ¿esa punta acaba en medio de la piel? */
const tintaVisible = (p: Pen, cont: P2[], ve: boolean[], ow: number, light: number, suelta?: (x: number, y: number) => Punta | boolean) => {
  const gs = gruesos(cont, ow, light);
  if (ve.every(Boolean)) {
    trazo(p, [...cont, cont[0]], [...gs, gs[0]], 0, 0);
    return;
  }
  const m = cont.length;
  const k0 = ve.findIndex((x, i) => x && !ve[(i + m - 1) % m]);
  if (k0 < 0) return;
  let run: P2[] = [];
  let g: number[] = [];
  let largo = 0;
  for (let i = 0; i <= m; i++) {
    const j = (k0 + i) % m;
    if (i < m && ve[j]) {
      if (run.length) largo += Math.hypot(cont[j][0] - run[run.length - 1][0], cont[j][1] - run[run.length - 1][1]);
      run.push(cont[j]);
      g.push(gs[j]);
    } else {
      // los trocitos con una punta suelta en la piel son restos, no contorno (parecían bigotes junto a la mano)
      const [a0, a1] = run.length > 1 ? [Number(suelta?.(...run[0]) ?? 0) as Punta, Number(suelta?.(...run[run.length - 1]) ?? 0) as Punta] : [0 as Punta, 0 as Punta];
      if (run.length > 1 && largo > (a0 === 1 || a1 === 1 ? 84 : suelta ? ow * 0.6 : ow * 2)) trazo(p, run, g, a0, a1);
      run = [];
      g = [];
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
  // la tapa redonda de la articulación solo se repasa por fuera del codo: por dentro dejaba un bulto de tinta con escalón
  const dir = (a: P2, b: P2): P2 => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
  const [da, db] = [dir(S, E), dir(E, H)];
  const tapaDentro = (k: 'a' | 'b', i: number, x: number, y: number) => {
    const m = T[k].cont.length;
    const n = (m - 38) / 2;
    if (k === 'a' ? i < n || i > n + 18 : i < 2 * n + 19) return false;
    return (x - E[0]) * da[0] + (y - E[1]) * da[1] < -1 || (x - E[0]) * db[0] + (y - E[1]) * db[1] > 1;
  };
  // en la pierna, la espinilla adelgaza enseguida y su borde caía por dentro de la tapa del muslo (que ahí no lleva tinta):
  // quedaba un hueco en el contorno de la rodilla con agacha 0,14-0,38
  const pasaRodilla = (k: 'a' | 'b', x: number, y: number) => enc === 'a' && k === 'b' && (x - E[0]) * da[0] + (y - E[1]) * da[1] > 0;
  for (const k of [deb, enc] as const) {
    const q = T[k];
    const otro = T[k === 'a' ? 'b' : 'a'];
    tintaVisible(p, q.cont, q.cont.map(([x, y], i) => {
      if (tapaDentro(k, i, x, y)) return false;
      if (k === 'a' && o.cuerpo && q.ts[i] <= (o.corte ?? 0.3) * 2 && caeEn(o.cuerpo, x, y)) return false;
      // lo que tapa la mano no se repasa (asomaban rayitas sueltas por debajo de la palma)
      if (o.tapa && Math.hypot(x - H[0], y - H[1]) < o.tapa) return false;
      if (k === deb || cerca(k, q.ts[i])) return pasaRodilla(k, x, y) || !dentro(otro, x, y);
      return true;
    }), ow, light, (x, y) => ((!!o.cuerpo && caeEn(o.cuerpo, x, y) && lejos(o.cuerpo, x, y) > ow * 1.1) || caeEn(otro.cont, x, y)) && lejos(otro.cont, x, y) > ow * 1.1);
  }
};
const rgba = (hex: string, a: number) => { const v = parseInt(hex.slice(1), 16); return `rgba(${v >> 16},${(v >> 8) & 255},${v & 255},${a})`; };
/** punto donde se cruzan dos segmentos (null si no se tocan) */
const cruce = (a: P2, b: P2, c: P2, d: P2): P2 | null => {
  const [rx, ry, sx, sy] = [b[0] - a[0], b[1] - a[1], d[0] - c[0], d[1] - c[1]];
  const k = rx * sy - ry * sx;
  if (Math.abs(k) < 1e-9) return null;
  const t = ((c[0] - a[0]) * sy - (c[1] - a[1]) * sx) / k;
  const u = ((c[0] - a[0]) * ry - (c[1] - a[1]) * rx) / k;
  return t >= 0 && t <= 1 && u >= 0 && u <= 1 ? [a[0] + rx * t, a[1] + ry * t] : null;
};
interface FormaBrazo { cont: P2[]; ts: number[]; eje: P2[]; T: number[]; ancho: (t: number) => number; X?: P2; kX: number; cosb: number; cruza: boolean; interior: (i: number) => boolean; ax: number; ay: number; la: number }
const uni = (a: P2, b: P2) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l, l]; };
/** contorno y eje de un brazo, sin dibujarlo */
const formaBrazo = (S: P2, E: P2, H: P2, ws: number[]): FormaBrazo => {
  const [ax, ay, la] = uni(S, E);
  const [bx, by, lb] = uni(E, H);
  const cosb = ax * bx + ay * by;
  const k0 = clamp((cosb + 0.15) / 0.85, 0, 1);
  const abre = k0 * k0 * (3 - 2 * k0);
  const A: P2 = [E[0] - ax * la * (0.07 + 0.38 * abre), E[1] - ay * la * (0.07 + 0.38 * abre)];
  const B: P2 = [E[0] + bx * lb * (0.07 + 0.43 * abre), E[1] + by * lb * (0.07 + 0.43 * abre)];
  const eje: P2[] = [];
  for (let i = 0; i < 16; i++) eje.push([S[0] + ((A[0] - S[0]) * i) / 16, S[1] + ((A[1] - S[1]) * i) / 16]);
  for (let i = 0; i <= 18; i++) {
    const t = i / 18;
    const s = 1 - t;
    eje.push([s * s * A[0] + 2 * s * t * E[0] + t * t * B[0], s * s * A[1] + 2 * s * t * E[1] + t * t * B[1]]);
  }
  for (let i = 1; i <= 16; i++) eje.push([B[0] + ((H[0] - B[0]) * i) / 16, B[1] + ((H[1] - B[1]) * i) / 16]);
  const n = eje.length;
  const d = [0];
  for (let i = 1; i < n; i++) d.push(d[i - 1] + Math.hypot(eje[i][0] - eje[i - 1][0], eje[i][1] - eje[i - 1][1]));
  const T = d.map((x) => x / d[n - 1]);
  const ancho = (t: number) => {
    const v = t * (ws.length - 1);
    const k = Math.min(ws.length - 2, Math.floor(v));
    const f = v - k;
    return ws[k] + (ws[k + 1] - ws[k]) * f * f * (3 - 2 * f);
  };
  const an = (i: number) => uni(eje[Math.max(0, i - 1)], eje[Math.min(n - 1, i + 1)]);
  type Lado = { q: P2[]; ts: number[]; X?: P2 };
  const lado = (sg: 1 | -1): Lado => ({ q: eje.map(([x, y], i) => { const [dx, dy] = an(i); const g = ancho(T[i]); return [x + sg * dy * g, y - sg * dx * g] as P2; }), ts: T.slice() });
  // por dentro del codo las dos paralelas se cruzan: se corta el lazo y queda la esquina
  const sinLazo = (l: Lado): Lado => {
    const { q, ts } = l;
    for (let i = 0; i < q.length - 2; i++)
      for (let j = q.length - 2; j > i + 1; j--) {
        const X = cruce(q[i], q[i + 1], q[j], q[j + 1]);
        if (X) return { q: [...q.slice(0, i + 1), X, ...q.slice(j + 1)], ts: [...ts.slice(0, i + 1), (ts[i] + ts[j + 1]) / 2, ...ts.slice(j + 1)], X };
      }
    return l;
  };
  const dentroSg = ax * by - ay * bx > 0 ? -1 : 1;
  const L1 = dentroSg > 0 ? sinLazo(lado(1)) : lado(1);
  const L2 = dentroSg < 0 ? sinLazo(lado(-1)) : lado(-1);
  const cont: P2[] = [...L1.q];
  const ts = [...L1.ts];
  const tapa = (i: number, sg: 1 | -1) => {
    const [dx, dy] = an(i);
    for (let j = 1; j < 16; j++) {
      const a = (Math.PI * j) / 16;
      const c = Math.cos(a) * ancho(T[i]);
      const s = Math.sin(a) * ancho(T[i]);
      cont.push([eje[i][0] + sg * (dy * c + dx * s), eje[i][1] + sg * (-dx * c + dy * s)]);
      ts.push(T[i]);
    }
  };
  tapa(n - 1, 1);
  cont.push(...L2.q.slice().reverse());
  ts.push(...L2.ts.slice().reverse());
  tapa(0, -1);
  const X = L1.X ?? L2.X;
  const n1 = L1.q.length;
  return {
    cont, ts, eje, T, ancho, X, cosb, cruza: !!X, ax, ay, la,
    kX: X ? (L1.X ? L1 : L2).ts[(L1.X ? L1 : L2).q.indexOf(X)] : 0,
    interior: (i) => (dentroSg > 0 ? i < n1 : i >= n1 + 15 && i < n1 + 15 + L2.q.length),
  };
};
/** Brazo gordo de una sola pieza: hombro, codo y muñeca con un único contorno. Casi recto, el codo es una curva; cuanto más se
 *  dobla más se cierra, y por dentro queda la esquina limpia con su pliegue. Nace del cuerpo sin raya, la sombra entra poco a
 *  poco y deja su propia sombra en la barriga. `sobre`: los cuerpos en los que cae esa sombra */
const brazoGordo = (p: Pen, S: P2, E: P2, H: P2, ws: number[], col: string, light: number, ow: number, o: { cuerpo?: P2[]; corte?: number; tapa?: number; sombra?: string; cara?: boolean; sobre?: P2[][] } = {}) => {
  const f = formaBrazo(S, E, H, ws);
  const { cont, ts, eje, T, ancho, X, kX, cosb, interior, ax, ay, la } = f;
  const g = p.g;
  const cu = o.cuerpo;
  const corte = o.corte ?? 0.3;
  const degrada = (c: string, al: number) => {
    const [x0, y0] = p.P(S[0] + ax * la * 0.35, S[1] + ay * la * 0.35);
    const [x1, y1] = p.P(E[0], E[1]);
    const gr = g.createLinearGradient(x0, y0, x1, y1);
    gr.addColorStop(0, rgba(c, 0));
    gr.addColorStop(1, rgba(c, al));
    return gr;
  };
  // sombra que deja en la barriga (y en la faja), al lado contrario de la luz
  const sobre = o.sobre ?? (cu ? [cu] : []);
  if (sobre.length) {
    const camino = (q: P2[], dx = 0, dy = 0) => {
      q.forEach(([x0, y0], i) => { const [x, y] = p.P(x0, y0); if (i) g.lineTo(x + dx, y + dy); else g.moveTo(x + dx, y + dy); });
      g.closePath();
    };
    g.save();
    g.beginPath();
    for (const q of sobre) camino(q);
    g.clip('nonzero');
    for (const d of [13, 21, 30]) {
      g.beginPath();
      camino(cont, -Math.cos(light) * d, -Math.sin(light) * d);
      g.fillStyle = degrada('#3a2458', 0.1);
      g.fill();
    }
    g.restore();
  }
  p.poly(cont, col, 0);
  const enB = (x: number, y: number) => eje.some(([a, b], i) => T[i] > 0.52 && Math.hypot(x - a, y - b) < ancho(T[i]) * 0.95);
  const cerrado = cosb < 0.2 && !f.cruza; // tan doblado que ni se cruzan: el antebrazo tapa la raya de dentro del brazo
  const enCu = cu ? cont.map(([x, y]) => caeEn(cu, x, y)) : [];
  const deCu = cu ? cont.map(([x, y], i) => (ts[i] <= corte && enCu[i] ? lejos(cu, x, y) : 99)) : [];
  // codo doblado delante de la barriga: por dentro solo se dibuja la raya del antebrazo (con las dos salía una punta de flecha)
  const aX = X && cu && caeEn(cu, X[0], X[1]) ? lejos(cu, X[0], X[1]) : 0;
  const plegado = !!X && cosb < 0.5 && aX > ow;
  const tapado = cont.map(([x, y], i) => (plegado && interior(i) && ts[i] < kX) || (cerrado && ts[i] < 0.5 && enB(x, y)));
  // sombra propia en cuatro pasos, entrando desde el hombro
  const som = o.sombra ?? mul(col, shSkin(col));
  p.clip(cont, () => {
    for (const [q, al] of [[8, 0.2], [16, 0.22], [25, 0.26], [35, 0.32]] as P2[])
      sombraBorde(p, cont, tapado.map((x) => !x), (i) => { const k = cu ? clamp((ts[i] - 0.1) / 0.42, 0, 1) : 1; return q * k * k * (3 - 2 * k); }, light, rgba(som, al));
  });
  // con el codo doblado y la mano cerca de la esquina, la raya de arriba del antebrazo quedaba en un bigote: entra en el brazo
  const linea = cont.slice();
  const sigue = new Set<number>();
  if (X && plegado) {
    const iX = cont.indexOf(X);
    const q = interior(iX + 1) && ts[Math.min(cont.length - 1, iX + 1)] < kX ? 1 : -1; // hacia el hombro
    const [ux, uy] = uni(cont[iX - 4 * q] ?? H, X);
    const falta = Math.min(clamp(168 - Math.hypot(X[0] - H[0], X[1] - H[1]), 0, 96), aX - 20); // sin llegar a la raya del cuerpo
    if (falta > 12) for (let k = 1; k <= 7; k++) {
      const j = iX + q * k;
      if (j < 0 || j >= cont.length || !interior(j)) break;
      linea[j] = [X[0] + (ux * falta * k) / 7, X[1] + (uy * falta * k) / 7];
      sigue.add(j);
    }
  }
  tintaVisible(p, linea, linea.map(([x, y], i) => {
    if (sigue.has(i)) return true;
    if (tapado[i]) return false;
    // la esquina cae casi en la raya del cuerpo: la del antebrazo acaba ahí (asomaba un muñón con la punta redonda)
    if (plegado && aX < 32 && interior(i) && caeEn(cu!, x, y) && Math.hypot(x - X![0], y - X![1]) < 70) return false;
    if (cu && ts[i] <= corte && enCu[i] && deCu[i] > 2.5) return false;
    return !(o.tapa && Math.hypot(x - H[0], y - H[1]) < o.tapa);
  }), ow, light, (x, y) => {
    if (o.tapa && Math.hypot(x - H[0], y - H[1]) < o.tapa + 18) return 0; // sigue por debajo de la mano
    if (!cu) return 0;
    const l = lejos(cu, x, y);
    return l < ow * 1.1 ? 2 : caeEn(cu, x, y) ? 1 : 0;
  });
  if (cu) {
    // el relleno del brazo se comía media raya del cuerpo donde van juntas: se repasa el trozo del hombro
    const cerca = o.cara ? 62 : 105;
    tintaVisible(p, cu, cu.map(([x, y]) => Math.hypot(x - S[0], y - S[1]) < cerca && (!caeEn(cont, x, y) || lejos(cont, x, y) < 2.5)), ow, light, () => 2);
  }
  // el pliegue del codo no se dibuja: con la esquina limpia basta (de cerca la raya suelta parecía una espina)
  return f;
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
  // puño: los dedos doblados son tres rayas que nacen en el borde de fuera y se afilan; el pulgar cruza por encima
  const dedo = tipo === 'dedo';
  if (dedo) p.line([c(8, lado * r * 0.2), c(r * 2.02, lado * r * 0.16)], col, r * 0.52);
  const f = cerrada([c(-r * 0.98, 0), c(-r * 0.72, -r * 0.76), c(r * 0.08, -r * 0.99), c(r * 0.8, -r * 0.74), c(r * 1.06, 0), c(r * 0.8, r * 0.74), c(r * 0.08, r * 0.99), c(-r * 0.72, r * 0.76)], 6);
  p.gradFill(f, col, mul(col, shSkin(col)), light, 0.4);
  p.poly(f, null, ow);
  for (const k of dedo ? [-0.6, -0.14] : [-0.6, -0.16, 0.28]) {
    const s = lado * r * k;
    const e = r * 1.04 * Math.sqrt(1 - k * k * 0.92);
    pincel(p, [c(e, s), c((e + r * 0.26) / 2, s * 0.97), c(r * 0.22, s * 0.88)], ow * 0.66, ow * 0.2, INK);
  }
  if (r > 20) p.band([c(-r * 0.5, lado * r * 0.6), c(-r * 0.04, lado * r * 0.66), c(r * 0.36, lado * r * 0.52)], col, r * 0.36, ow * 0.5, 'round');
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
    const y2 = yb + 0.5 * a + 38 * u * 0.6;
    const toca = clamp((y2 - 956) / 60, 0, 1); // los que tocan el suelo se abren hacia los lados
    p.band([[x, yb + 26 * u * 0.4], [x + i * 1.2 + v * 0.4, Math.min(yb + 62 * u * 0.62, 940)], [x + i * (2.4 + 5 * toca) + v * (1 - toca), Math.min(y2, 956 + 4 * (i & 1))]], i % 2 ? fl : shade(fl, 0.84), 4.6 * u, 1.3 * u, 'round');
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
const objetoS = (p: Pen, tipo: NonNullable<OpcSumo['objeto']>, H: P2, u: number, ow: number, t: number, lado: number, light: number, col = '#5c74f0') => {
  const [x, y] = H;
  if (tipo === 'disco_blanco' || tipo === 'disco_negro') {
    const b = tipo === 'disco_blanco';
    const d = ellPts(x, y - 40, 62, 62);
    p.shadedFill(d, b ? '#ffffff' : '#2b2733', b ? '#cfc8dc' : '#121018', light, 62);
    p.poly(d, null, ow);
    p.arc(x, y - 40, 47, 47, 0, 360, 2.2 * u, b ? '#d9d2e4' : '#4b4458');
  } else if (tipo === 'movil') {
    // móvil de tapa del color de su faja, diminuto en esas manos; la pantalla mira al que escribe
    const osc = shade(col, 0.7);
    const R = (q: P2[]) => rotPts(q, rad(3 * lado), x, y - 22);
    p.poly(R([[x - 30, y - 112], [x - 24, y - 120], [x + 24, y - 120], [x + 30, y - 112], [x + 30, y - 24], [x - 30, y - 24]]), col, ow * 0.8);
    p.poly(R([[x - 21, y - 109], [x + 21, y - 109], [x + 21, y - 40], [x - 21, y - 40]]), '#d9f1ff', ow * 0.42);
    for (const [k, w] of [[0, 28], [1, 20], [2, 25]] as P2[]) p.stroke(R([[x - 14, y - 97 + k * 15], [x - 14 + w, y - 97 + k * 15]]), 2.2 * u, '#5b7fc4');
    p.poly([[x - 30, y - 24], [x + 30, y - 24], [x + 32, y + 40], [x + 24, y + 48], [x - 24, y + 48], [x - 32, y + 40]], col, ow * 0.8);
    p.stroke([[x - 27, y - 22], [x + 27, y - 22]], 3 * u, osc);
    for (let i = 0; i < 9; i++) p.dot(x + ((i % 3) - 1) * 17, y - 5 + Math.floor(i / 3) * 16, 5.4, '#eef2ff');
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
    const vp = o.firme === s ? 0 : v; // la pierna que se queda en el suelo no se abre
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
    if (vp) {
      k = [cx + s * (150 + 50 * v), cad + 92 - 20 * v];
      f = [cx + s * (180 + 90 * v), Math.min(cad + 186 - 34 * v, 878) + 9 * Math.sin(t * 19 + s)];
    }
    // en cuclillas la rodilla se cierra: muslo delante, espinilla detrás
    if (cierra(h, k, f, 0.86)) doblado(p, h, k, f, [94, 92, 74, 58, 47], skin, light, ow, { punta: 0.25, encima: 'a' });
    else miembro(p, ejeBrazo(h, k, f), [94, 92, 74, 58, 47], skin, light, ow, { punta: 0.25 });
    if (!vp && g < 0.35) p.stroke(curve([k[0] - 26, k[1] + 8], [k[0], k[1] + 20], [k[0] + 26, k[1] + 8]), 2.4 * u, mix(INK, skin, 0.2));
    if (vp || sube > 0.2) planta(p, f[0] + s * 10, f[1] + 22, s, s * 28, skin, light, ow, 1.02);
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
  /** hombro: el brazo que baja nace tangente a la línea del cuerpo (si no, quedaba un escalón junto al cuello).
   * Contorno fino y pasos a medias: con pocos puntos el hombro iba a saltos y el codo temblaba con la mano quieta (lo mide herramientas/codos.mjs) */
  const orilla = cerrada([...lado(1), [cx, y(1)], ...lado(-1).reverse()], 48).filter((c) => Math.abs(c[0] - cx) >= 70 && c[1] <= y(0.21));
  const hombro = (s: -1 | 1, H: P2, codo: number): P2 => {
    const S0: P2 = [cx + s * 156, y(0.115)];
    const lomo = orilla.filter((c) => (c[0] - cx) * s > 0);
    // hacia fuera y hacia abajo
    const rumbo = (q: P2): P2 => {
      const E = codoDe(q, H, 138, codo);
      const l = Math.hypot(E[0] - q[0], E[1] - q[1]) || 1;
      return [((E[0] - q[0]) / l) * s, (E[1] - q[1]) / l];
    };
    const r0 = rumbo(S0);
    let q = S0;
    for (let it = 0; it < 12; it++) {
      // el hombro movido solo cuenta a medias: entero se realimenta y, con la mano cerca del pecho, saltaba entre dos posturas
      const r1 = rumbo(q);
      const [ex, ey] = [r0[0] + (r1[0] - r0[0]) * 0.5, r0[1] + (r1[1] - r0[1]) * 0.5];
      // brazo en alto: el hombro no se mueve (ahí sí hay esquina con el cuello)
      const alza = clamp((0.12 - ey - 0.35 * clamp(-ex / 0.12, 0, 1)) / 0.4, 0, 1);
      const w = 1 - alza * alza * (3 - 2 * alza);
      const fi = clamp(Math.atan2(ey, ex), rad(24), rad(74)); // la normal del brazo, contada desde arriba hacia fuera
      const N: P2 = [s * Math.sin(fi), -Math.cos(fi)];
      // punto de apoyo: media de los que casi tocan (el lomo es casi recto y el punto exacto lo recorría de golpe con 3° de giro)
      const v = lomo.map((c) => c[0] * N[0] + c[1] * N[1]);
      const m = Math.max(...v);
      let [px, py, pw] = [0, 0, 0];
      lomo.forEach((c, i) => {
        const k = Math.exp((v[i] - m) / 4);
        px += c[0] * k;
        py += c[1] * k;
        pw += k;
      });
      const T0: P2 = [px / pw, py / pw];
      const r: P2 = [S0[0] + clamp(T0[0] - N[0] * 56 - S0[0], -60, 60) * w, S0[1] + clamp(T0[1] - N[1] * 56 - S0[1], -60, 60) * w];
      q = [q[0] + (r[0] - q[0]) * 0.5, q[1] + (r[1] - q[1]) * 0.5];
    }
    return q;
  };
  for (const s of [-1, 1] as const) {
    const b = (s < 0 ? o.l : o.r) ?? (v ? { x: cx + s * (330 - 10 * Math.sin(t * 17 + s)), y: hom - 60 + 26 * Math.sin(t * 13 + s * 2), mano: 'abierta' as Mano, codo: -1 } : { x: cx + s * (292 + 3 * Math.sin(t * 2.1 + s)), y: y(0.74), codo: 1 });
    brazos.push({ S: b.capa === 'atras' ? [cx + s * 156, y(0.115)] : hombro(s, [b.x, b.y], (b.codo ?? 1) * s), H: [b.x, b.y], s, b });
  }
  /** el móvil entre las dos manos y los dos pulgares tecleando por turnos */
  const teclea = () => {
    const [I, D] = [brazos[0].H, brazos[1].H];
    const x = (I[0] + D[0]) / 2;
    const yy = (I[1] + D[1]) / 2 - 12;
    objetoS(p, 'movil', [x, yy], u, ow, t, 1, light, mix(S.faja, '#ffffff', 0.22));
    for (const s of [-1, 1]) {
      const h = s < 0 ? I : D;
      const k = Math.max(0, Math.sin(t * 17 + (s > 0 ? Math.PI : 0)));
      p.line([[h[0] - s * 16, h[1] - 17 - 2 * k], [x + s * 15, yy + 11 - 9 * k]], skin, 22);
    }
  };
  const ANCHOS = [56, 59, 50, 41, 33];
  // el hombro de un brazo que pasa por delante de la cara se comía la raya de la barbilla: se repasa donde solo la tapa el hombro
  let mandibula: P2[] = [];
  const barbilla = (b: FormaBrazo) => {
    const ej = b.eje.map(([x, y]) => p.P(x, y));
    const tapa = (x: number, y: number, a: number, z: number) => ej.some(([i, j], n) => b.T[n] >= a && b.T[n] <= z && Math.hypot(x - i, y - j) < b.ancho(b.T[n]) + 5);
    const giro = p.rot;
    p.rot = null;
    tintaVisible(p, mandibula, mandibula.map(([x, y]) => x > -900 && tapa(x, y, 0, 0.4) && !tapa(x, y, 0.5, 1)), ow, light);
    p.rot = giro;
  };
  const pinta = (q: (typeof brazos)[number]) => {
    const E = codoDe(q.S, q.H, 138, (q.b.codo ?? 1) * q.s);
    const oB = q.b.capa === 'atras' ? {} : { cuerpo, corte: q.b.capa === 'cara' ? 0.2 : 0.34, cara: q.b.capa === 'cara' };
    const forma = brazoGordo(p, q.S, E, q.H, ANCHOS, skin, light, ow, { ...oB, tapa: 35 * (q.b.k ?? 1) * (q.b.mano === 'palma' || q.b.mano === 'abierta' ? 0.96 : 0.8) });
    if (q.b.capa === 'cara') barbilla(forma);
    const dir = Math.atan2(q.H[1] - E[1], q.H[0] - E[0]);
    const lleva = o.objeto && (o.objeto === 'sobres' ? true : o.objetoEn === 'dos' ? q.s > 0 : (o.objetoEn ?? 'r') === (q.s > 0 ? 'r' : 'l'));
    if (lleva && o.objeto === 'movil' && o.objetoEn === 'dos') {
      mano(p, q.H, q.b.dir == null ? dir : rad(q.b.dir), 'puno', skin, light, ow * 0.9, q.s, 35 * (q.b.k ?? 1));
      return teclea();
    }
    const atras = lleva && (o.objeto === 'cepillo' || o.objeto === 'abanico' || o.objeto === 'lapiz' || o.objeto === 'movil' || o.objeto === 'sobres');
    const colMovil = mix(S.faja, '#ffffff', 0.22);
    const M: P2 = o.objetoEn === 'dos' && o.objeto !== 'sobres' ? [(brazos[0].H[0] + brazos[1].H[0]) / 2, q.H[1]] : q.H;
    if (atras) objetoS(p, o.objeto!, M, u, ow, t, q.s, light, colMovil);
    if (lleva && !atras) objetoS(p, o.objeto!, M, u, ow, t, q.s, light, colMovil);
    mano(p, q.H, q.b.dir == null ? dir : rad(q.b.dir), q.b.mano ?? 'puno', skin, light, ow * 0.9, q.s, 35 * (q.b.k ?? 1));
  };
  for (const q of brazos) if (q.b.capa === 'atras') pinta(q);
  p.shadedFill(cuerpo, skin, mul(skin, shSkin(skin)), light, 250, 0.4, 0.98, 1.3);
  canto(p, cuerpo, skin, light, u);
  p.clip(cuerpo, () => {
    // pecho, ombligo y pliegues
    const t0 = mix(INK, skin, 0.12);
    const fx = facing * 16;
    const delante = brazos.filter((q) => q.b.capa !== 'atras').map((q) => formaBrazo(q.S, codoDe(q.S, q.H, 138, (q.b.codo ?? 1) * q.s), q.H, ANCHOS).cont);
    if (o.objeto === 'movil' && o.objetoEn === 'dos') { // el móvil también tapa: las rayas del pecho asomaban a los lados
      const [mx, my] = [(brazos[0].H[0] + brazos[1].H[0]) / 2, (brazos[0].H[1] + brazos[1].H[1]) / 2];
      delante.push([[mx - 74, my - 190], [mx + 74, my - 190], [mx + 74, my + 60], [mx - 74, my + 60]]);
    }
    const pecho = (s: number) => curve([cx + fx + s * 12, y(0.3)], [cx + fx + s * 92, y(0.415)], [cx + fx + s * 168, y(0.27)], 22);
    for (const s of [-1, 1]) {
      rayaPiel(p, pecho(s), 3 * u, t0, delante, pecho(-s));
      rayaPiel(p, curve([cx + s * 0.97 * a, y(0.5)], [cx + s * 0.8 * a, y(0.535)], [cx + s * 0.7 * a, y(0.5)], 14), 2.5 * u, t0, delante);
    }
    p.stroke(curve([cx + fx - 9, y(0.6)], [cx + fx, y(0.625)], [cx + fx + 9, y(0.6)], 6), 3 * u, t0);
    p.stroke(curve([cx + fx - 42, y(0.665)], [cx + fx, y(0.69)], [cx + fx + 42, y(0.665)], 8), 1.9 * u, mix(INK, skin, 0.4));
  });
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
  mandibula = blobPts(cx + facing * 10, chin - H.b, H).map(([x, y]) => (y > chin - 1.05 * H.b ? p.P(x, y) : [-999, -999]));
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
  const brazo = (c: C, S: P2, H: P2, codo: number, corte: number, atras = false) => {
    const E = codoDe(S, H, 168, codo);
    const col = atras ? mul(c.skin, [0.86, 0.83, 0.93]) : c.skin;
    brazoGordo(p, S, E, H, [62, 64, 54, 45, 36], col, light, ow, { cuerpo: c.cuerpo, corte, tapa: 30, sobre: [R.cuerpo, L.cuerpo] });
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
  brazo(L, [L.X(166), L.hom[1] + 62], [R.X(214), 716 + R.sube], 1, 0.08);
  brazo(R, [R.X(150), R.hom[1] + 34], [L.X(266), 566 + L.sube], -1, 0.13);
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
  const colgando = [-1, 1].map((s) => formaBrazo([cx + s * 178, 498], [cx + s * 300, 700], [cx + s * 312, 985], [80, 84, 68, 60, 54]).cont);
  p.clip(q, () => {
    const t0 = mix(INK, skin, 0.15);
    p.stroke(curve([cx, 480], [cx + 6, 640], [cx, 880], 14), 2.8 * u, mix(INK, skin, 0.3));
    for (const s of [-1, 1]) {
      rayaPiel(p, curve([cx + s * 62, 520], [cx + s * 150, 560], [cx + s * 158, 660], 18), 3 * u, t0, colgando);
      p.stroke(curve([cx + s * 262, 706], [cx + s * 190, 752], [cx + s * 118, 724], 10), 2.6 * u, t0);
      p.stroke(curve([cx + s * 282, 812], [cx + s * 196, 856], [cx + s * 104, 826], 10), 2.6 * u, t0);
    }
  });
  canto(p, q, skin, light, u);
  p.inkRing(q, ow, thick);
  // brazos caídos a los lados, con el hombro fundido en la espalda
  for (const s of [-1, 1] as const) brazoGordo(p, [cx + s * 178, 498], [cx + s * 300, 700], [cx + s * 312, 985], [80, 84, 68, 60, 54], skin, light, ow, { cuerpo: q, corte: 0.3 });
  // espuma: primero todos los bordes y luego los blancos encima, para que sea una nube y no bolas sueltas. Va delante de los
  // brazos (su relleno la cortaba) y cada bola crece arriba y se deshace abajo, para que no salte al volver a empezar
  const h = (i: number, k: number) => { const x = Math.sin(i * 91.7 + k * 47.3) * 43758.5; return x - Math.floor(x); };
  const n = Math.round(30 * (o.espuma ?? 1));
  const bolas = Array.from({ length: n }, (_, i) => {
    const c0 = ([[cx - 96, 590], [cx + 70, 640], [cx - 10, 760]] as P2[])[i % 3];
    const v = (t * 0.33 + h(i, 4)) % 1;
    const k = Math.min(1, v * 5, (1 - v) * 5);
    return [c0[0] + (h(i, 3) - 0.5) * 190, c0[1] + (h(i, 2) - 0.5) * 90 + 40 * v + (h(i, 5) > 0.8 ? 60 : 0), (17 + 27 * h(i, 1)) * k * (2 - k)] as [number, number, number];
  }).filter((b) => b[2] > 2);
  for (const [x, y, r] of bolas) p.ell(x, y, r + 2.4 * u, r + 2.2 * u, mix(INK, '#7f8fc0', 0.45), 0);
  for (const [x, y, r] of bolas) p.ell(x, y, r, r * 0.97, '#ffffff', 0);
  for (const [x, y, r] of bolas) p.arc(x, y, r * 0.72, r * 0.7, 20, 95, 1.5 * u, '#c9d6f2');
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
