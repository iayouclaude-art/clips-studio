// Luchadores de sumo dentro del motor (vídeo 14): convierte las llaves de una toma (agacharse, empujar, volar, dar la mano…)
// en las opciones de dibujo de skill/sumo.ts. Todo sale del número de cuadro: el mismo cuadro se dibuja siempre igual.
import type { Pen } from './skill/toon';
import type { Expr } from './skill/toon';
import { dosSumo, espaldaSumo, luchadorFrente, parejaSumo, type BrazoS, type OpcSumo, type Sumo } from './skill/sumo';
import { salida, smooth } from './camara';

export interface LlaveSumo {
  /** cuadro absoluto en que se llega a esta postura */
  f: number;
  /** cómo se llega: suave (por defecto), de golpe frenando al final, recta o a saltos */
  curva?: 'suave' | 'salida' | 'recta' | 'salto';
  agacha?: number;
  inclina?: number;
  vuela?: number;
  tilt?: number;
  headTilt?: number;
  /** pasos por segundo andando de frente */
  paso?: number;
  /** giro de la tarjeta (grados, + = horario) alrededor de su barriga y altura sobre su sitio (m) */
  giro?: number;
  alza?: number;
  l?: Partial<BrazoS>;
  r?: Partial<BrazoS>;
  /** agarrados: quién gana terreno (-1 el de la derecha … 1 el de la izquierda) y temblor del esfuerzo */
  empuje?: number;
  fuerza?: number;
  /** disco: en qué mano está (-1 izquierda … 1 derecha); alto de las manos y separación entre los dos */
  va?: number;
  alto?: number;
  sep?: number;
  espuma?: number;
}
export interface SumoToma {
  modo?: 'frente' | 'agarre' | 'trato' | 'espalda';
  /** el otro luchador (agarre y trato): va a la derecha del cuadro */
  con?: string;
  llaves?: LlaveSumo[];
  /** trato: la postura del de la derecha (si no, la misma) */
  llavesCon?: LlaveSumo[];
  manos?: 'apreton' | 'disco_blanco' | 'disco_negro';
  objeto?: OpcSumo['objeto'];
  objetoEn?: OpcSumo['objetoEn'];
  exprCon?: Expr;
  miraCon?: -1 | 0 | 1;
  cambiosCon?: { f: number; expr?: Expr; mira?: -1 | 0 | 1 }[];
  /** frases que dice el otro (agarre y trato), como `habla` en el actor */
  hablaCon?: { a: number; b: number }[];
  /** cuadro absoluto desde el que suda cada uno */
  suda?: number;
  sudaCon?: number;
  /** cae de lado: la pierna que se queda recta en el suelo mientras la otra vuela (-1 la izquierda del cuadro, 1 la derecha) */
  firme?: -1 | 1;
  /** hasta qué punto miran a la cámara las pupilas (0 = al frente) */
  ojos?: number;
  ojosCon?: number;
}
/** cara y mirada en un cuadro, y los cuadros en que cambia la cara (los tapa un parpadeo) */
export function caraEn(expr: Expr, mira: -1 | 0 | 1, cambios: { f: number; expr?: Expr; mira?: -1 | 0 | 1 }[] | undefined, f: number) {
  const caras: number[] = [];
  let ult = expr;
  for (const c of cambios ?? []) {
    if (c.expr && c.expr !== ult) {
      ult = c.expr;
      caras.push(c.f);
    }
    if (c.f > f) continue;
    if (c.expr) expr = c.expr;
    if (c.mira !== undefined) mira = c.mira;
  }
  return { expr, mira, caras };
}

type Estado = Required<Omit<LlaveSumo, 'f' | 'curva' | 'l' | 'r'>> & { l?: Partial<BrazoS>; r?: Partial<BrazoS> };
const CERO: Estado = { agacha: 0, inclina: 0, vuela: 0, tilt: 0, headTilt: 0, paso: 0, giro: 0, alza: 0, empuje: 0, fuerza: 1, va: 0, alto: 640, sep: 306, espuma: 1 };
const L = (a: number, b: number, t: number) => a + (b - a) * t;
/** mano en reposo: colgando separada de la cadera; en cuclillas, sobre la rodilla */
const reposo = (s: 1 | -1, g: number): BrazoS => {
  const cad = 748 + 82 * g;
  const hom = cad - 384 + 26 * g;
  return { x: 300 + s * L(292, 256, g), y: L(hom + 0.74 * (cad + 62 - hom), cad - 52, g), codo: 1, mano: 'puno', capa: 'cuerpo', k: 1 };
};
const brazo = (e: Estado, s: 1 | -1): BrazoS => ({ ...reposo(s, e.agacha), ...((s < 0 ? e.l : e.r) ?? {}) });

/** postura en el cuadro f: cada llave hereda lo que no dice de la anterior */
function posturaEn(K: LlaveSumo[] | undefined, f: number): Estado & { bl: BrazoS; br: BrazoS } {
  const st: Estado[] = [];
  let e = CERO;
  for (const { f: _f, curva: _c, ...k } of K ?? []) {
    void _f;
    void _c;
    // las manos también heredan: una llave que solo mueve la mano conserva el gesto (palma, por delante de la cara…)
    e = { ...e, ...k, l: k.l ? { ...e.l, ...k.l } : e.l, r: k.r ? { ...e.r, ...k.r } : e.r };
    st.push(e);
  }
  if (!K || !K.length) return { ...CERO, bl: brazo(CERO, -1), br: brazo(CERO, 1) };
  let i = K.findIndex((k) => k.f > f);
  if (i === 0) i = 1;
  if (i < 0 || K.length === 1) {
    const z = st[st.length - 1];
    const w = K.length === 1 || i < 0 ? z : st[0];
    return { ...w, bl: brazo(w, -1), br: brazo(w, 1) };
  }
  const [A, B] = [st[i - 1], st[i]];
  const v = Math.max(0, Math.min(1, (f - K[i - 1].f) / Math.max(1, K[i].f - K[i - 1].f)));
  const c = K[i].curva ?? 'suave';
  const u = c === 'salto' ? 0 : c === 'recta' ? v : c === 'salida' ? salida(v) : smooth(v);
  const out = { ...B } as Estado & { bl: BrazoS; br: BrazoS };
  for (const k of ['agacha', 'inclina', 'vuela', 'tilt', 'headTilt', 'paso', 'giro', 'alza', 'empuje', 'fuerza', 'va', 'alto', 'sep', 'espuma'] as const) out[k] = L(A[k], B[k], u);
  const mz = (s: 1 | -1): BrazoS => {
    const a = brazo(A, s);
    const b = brazo(B, s);
    const m = u > 0.5 ? b : a;
    return { ...m, x: L(a.x, b.x, u), y: L(a.y, b.y, u), k: L(a.k ?? 1, b.k ?? 1, u), codo: L(a.codo ?? 1, b.codo ?? 1, u) < 0 ? -1 : 1, dir: a.dir != null && b.dir != null ? L(a.dir, b.dir, u) : m.dir };
  };
  out.bl = mz(-1);
  out.br = mz(1);
  return out;
}

const r1 = (x: number) => Math.round(x * 10) / 10;
const r3 = (x: number) => Math.round(x * 1000) / 1000;
export interface EntradaSumo {
  s: SumoToma;
  S: Sumo;
  S2: Sumo | null;
  f: number;
  fps: number;
  semilla: number;
  semilla2: number;
  light: number;
  a: { expr: Expr; mira: number; blink: number; talk: number };
  b: { expr: Expr; mira: number; blink: number; talk: number };
}
export interface DibujoSumo {
  key: string;
  draw: (p: Pen) => void;
  ancha: boolean;
  /** giro (rad) y subida (m, a escala 1) */
  roll: number;
  alza: number;
}
export function dibujarSumo(e: EntradaSumo): DibujoSumo {
  const { s, S, S2, f, fps, light } = e;
  const modo = s.modo ?? 'frente';
  const reloj = r3(f / fps + e.semilla * 0.37);
  const P = posturaEn(s.llaves, f);
  const cara = (c: EntradaSumo['a'], suda: number | undefined, ojos: number | undefined) => ({
    expr: c.expr, talk: r1(c.talk * 5) / 5, blink: c.blink, look: r3(ojos ?? c.mira * 0.6), facing: (c.mira > 0.3 ? 1 : c.mira < -0.3 ? -1 : 0) as -1 | 0 | 1,
    ...(suda !== undefined && f >= suda ? { sweat: r3((f - suda) / fps + 0.35) } : {}),
  });
  const cuerpo = (q: typeof P, sem: number, desfase = 0): OpcSumo => {
    const t = reloj + desfase;
    const ph = q.paso ? (((f / fps) * q.paso) / 2) % 1 : 0;
    const bal = q.paso ? Math.sin(ph * Math.PI * 2) : 0;
    const mv = (b: BrazoS, k: 1 | -1): BrazoS => ({
      ...b,
      x: r1(b.x + 2.4 * Math.sin(t * 2.1 + k) + (q.vuela ? q.vuela * 9 * Math.sin(t * 17 + k) : 0)),
      y: r1(b.y + 2 * Math.sin(t * 1.7 + 2 * k) + (q.paso ? k * bal * 20 : 0) + (q.vuela ? q.vuela * 22 * Math.sin(t * 13 + 2 * k) : 0)),
    });
    return {
      seed: sem, light, reloj: r3(t), agacha: r3(q.agacha), inclina: r3(q.inclina), vuela: r3(q.vuela), ...(s.firme ? { firme: s.firme } : {}), ...(q.paso ? { anda: r3(ph) } : {}),
      tilt: r1(q.tilt + 0.7 * Math.sin(t * 1.6) + bal * 2.4), headTilt: r1(q.headTilt + 1.7 * Math.sin(t * 1.15 + 1) - bal * 2),
      l: mv(q.bl, -1), r: mv(q.br, 1),
    };
  };
  const cola = { roll: (P.giro * Math.PI) / 180, alza: P.alza };
  if (modo === 'espalda') {
    const o = { light, reloj, espuma: r3(P.espuma) };
    return { key: `espalda|${JSON.stringify(o)}`, draw: (p) => espaldaSumo(p, S, o), ancha: false, ...cola };
  }
  if (modo === 'agarre' && S2) {
    const o = { a: cara(e.a, s.suda, s.ojos), b: cara(e.b, s.sudaCon, s.ojosCon), light, reloj, empuje: r3(P.empuje), fuerza: r3(P.fuerza) };
    return { key: `agarre|${JSON.stringify(o)}`, draw: (p) => parejaSumo(p, S, S2, o), ancha: true, ...cola };
  }
  if (modo === 'trato' && S2) {
    const Q = s.llavesCon ? posturaEn(s.llavesCon, f) : { ...P, bl: { ...P.br, x: 600 - P.br.x }, br: { ...P.bl, x: 600 - P.bl.x }, tilt: -P.tilt, headTilt: -P.headTilt };
    const o = {
      a: { ...cuerpo(P, e.semilla), ...cara(e.a, s.suda, s.ojos) }, b: { ...cuerpo(Q, e.semilla2, 1.3), ...cara(e.b, s.sudaCon, s.ojosCon) },
      light, reloj, va: r3(P.va), alto: r1(P.alto), sep: r1(P.sep), ...(s.manos ? { manos: s.manos } : {}),
    };
    return { key: `trato|${JSON.stringify(o)}`, draw: (p) => dosSumo(p, S, S2, o), ancha: true, ...cola };
  }
  const o: OpcSumo = { ...cuerpo(P, e.semilla), ...cara(e.a, s.suda, s.ojos), ...(s.objeto ? { objeto: s.objeto, objetoEn: s.objetoEn } : {}) };
  return { key: `frente|${JSON.stringify(o)}`, draw: (p) => luchadorFrente(p, S, o), ancha: false, ...cola };
}
