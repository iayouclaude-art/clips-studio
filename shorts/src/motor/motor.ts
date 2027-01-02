// Motor del generador: dibuja cualquier cuadro de un Proyecto con el motor de la skill «shorts-animados-3d».
//
// En la skill cada short lleva su world.ts y su story.ts escritos a mano. Aquí salen del proyecto (JSON):
//  - el escenario es uno de los lugares de mundos/lugares.ts (piezas de paint.ts, sombreado de dos tonos de shade.ts),
//  - los personajes son tarjetas planas iluminadas dentro del 3D (toon.ts + troop.ts + cardshade.ts) con sombra,
//    contacto con el suelo, parpadeo, boca que habla y poses por acción (poses.ts),
//  - la cámara son llaves {f, pos, look, fov, glide} como en story.ts (camara.ts), con fundido de 6 cuadros entre tomas,
//  - la imagen pasa por la cadena de la skill (post.ts: tinta → desenfoque → bloom → tono NEUTRAL → color),
//  - la cifra importante va discreta arriba del cuadro (como Marks en Alex.tsx).
// El mismo código sirve para la vista previa del navegador, la exportación a MP4 y el render de PC con Remotion.
import * as THREE from 'three';
import { BUILD, bodyFront, bodySide, fxBurst, fxPuff, fxNube, fxCascote, fxGolpe, fxResplandor, RESPLANDOR, fxSplash, fxStars, fxPedo, fxPluma, fxGota, headBlob, type ArmAngles, type Build, type FrontOpts, type Objeto, type Pen } from './skill/toon';
import { Actor, Fx, Pool, SU, blob, light2D, pideTarjeta, tier, type Stage } from './skill/troop';
import { NOINK } from './skill/ink';
import { CadenaSkill, SIN_MSAA } from './post';
import { camAt, enTorno, giroEn, insertoEn } from './camara';
import { enRuta, muestras, obturador } from './estela';
import { EscenaInserto } from './insertos';
import { GRADE_OF, INTERIORES, PRESETS, luzDe, solDeToma, type Luz } from './luz';
import { crearMundo } from './mundos/lugares';
import { ponerFocos, type Mundo } from './mundos/base';
import { parpadeo, parpadeoCara, poseDe, SE_MUEVE, SIN_CONTACTO } from './poses';
import { dibujoGlobo } from './globos';
import type { ActorToma, Efecto, Inserto, Personaje, Proyecto, Toma, V3 } from './tipos';

/** efectos planos de toon.ts: tamaño del lienzo, duración (cuadros), ancho en el mundo (m) y altura (× estatura) */
const EFECTOS: Record<Efecto['tipo'], { cw: number; ch: number; dur: number; w: number; yk: number; y0?: number; loop?: boolean; soft?: boolean; tapa?: boolean; cae?: boolean; draw: (p: Pen, t: number, s: number) => void }> = {
  impacto: { cw: 500, ch: 500, dur: 9, w: 1.1, yk: 0.7, draw: (p, t) => fxBurst(p, t) },
  polvo: { cw: 300, ch: 300, dur: 14, w: 1.0, yk: 0, y0: 0.32, soft: true, draw: (p, t) => fxPuff(p, t) },
  nube: { cw: 512, ch: 512, dur: 19, w: 1.0, yk: 0, y0: 0.34, tapa: true, draw: (p, t, s) => fxNube(p, t, s) },
  cascote: { cw: 128, ch: 128, dur: 22, w: 0.16, yk: 0, tapa: true, cae: true, draw: (p, t, s) => fxCascote(p, t, s) },
  golpe: { cw: 500, ch: 500, dur: 10, w: 1.4, yk: 0, tapa: true, draw: (p, t, s) => fxGolpe(p, t, s) },
  estrellas: { cw: 420, ch: 210, dur: 60, w: 0.75, yk: 1.02, loop: true, draw: (p, t) => fxStars(p, t) },
  chapuzon: { cw: 800, ch: 800, dur: 18, w: 1.8, yk: 0, y0: 0.8, draw: (p, t) => fxSplash(p, t) },
  pedo: { cw: 640, ch: 640, dur: 34, w: 1.5, yk: 0, tapa: true, draw: (p, t, s) => fxPedo(p, t, s) },
  pluma: { cw: 160, ch: 160, dur: 46, w: 0.2, yk: 0, tapa: true, draw: (p, t, s) => fxPluma(p, t, s) },
  gota: { cw: 300, ch: 300, dur: 13, w: 0.6, yk: 0, y0: 0.12, tapa: true, draw: (p, t, s) => fxGota(p, t, s) },
  peluca: { cw: 8, ch: 8, dur: 60, w: 1, yk: 0, draw: () => undefined }, // es una tarjeta que da vueltas (más abajo)
  sombrero: { cw: 8, ch: 8, dur: 60, w: 1, yk: 0, draw: () => undefined }, // también
};

/** fundido entre tomas (cuadros), como XFADE de story.ts */
export const XFADE = 6;
import { Choques } from './choques';
export { ESTATURA } from './reparto';
import { ESTATURA } from './reparto';
import { cerdoLado, perroLado, poseCerdo, posePerro, poseToro, toroLado } from './animales';
import { palomaLado, posePaloma } from './paloma';
import { OJAL, PLUMAS_PINZON, pinzonLado, posePinzon } from './pinzon';
import { caraEn, dibujarSumo } from './sumo';
import { OBJETOS_SELVA, SEPARA, dibujaPareja } from './skill/selva';
import { OBJETOS_CORTE, pelucaVolando } from './skill/corte';
import { OBJETOS_FERIA, sombreroVolando } from './skill/feria';
import { OBJETOS_ATRACO } from './skill/atraco';

const hash = (s: string) => {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
};
const smooth = (x: number) => {
  const t = Math.max(0, Math.min(1, x));
  return t * t * (3 - 2 * t);
};
interface Escenario {
  key: string;
  mundo: Mundo;
  actores: Actor[];
  fxs: Fx[];
  usado: number;
}

interface Ficha {
  p: Personaje;
  semilla: number;
  sig: string;
  n: number;
}

/** Capas de un cuadro: una toma, o dos durante el fundido (la nueva entra encima) */
export function capasEn(p: Proyecto, f: number): { i: number; alpha: number }[] {
  const T = p.tomas;
  for (let i = T.length - 1; i > 0; i--) {
    const a = T[i].a;
    // la toma continua también se funde: la cámara sigue igual, pero los personajes cambian de sitio y de pose, y sin
    // fundido saltaban de golpe en un cuadro (se veía como un tirón)
    const e = T[i].entrada ?? 'fundido';
    const fundido = e === 'fundido' || e === 'continua';
    if (f >= a + XFADE || (f >= a && !fundido)) return [{ i, alpha: 1 }];
    if (f >= a) return [{ i: i - 1, alpha: 1 }, { i, alpha: (f - a + 1) / (XFADE + 1) }];
  }
  return [{ i: 0, alpha: 1 }];
}

/** destello blanco de 4 cuadros que tapa el cambio de toma (la mayoría de los «cortes» de la referencia) */
export function destelloEn(p: Proyecto, f: number): number {
  for (const t of p.tomas) {
    if (t.entrada !== 'destello') continue;
    const k = f - t.a;
    if (k >= -2 && k <= 1) return [0.45, 0.9, 0.9, 0.45][k + 2];
  }
  return 0;
}

/** Destello de relámpago (tormenta): dos golpes de luz cada 4–7 s, siempre en los mismos cuadros */
export function relampago(f: number, fps: number): number {
  const per = Math.round(fps * 5.5);
  const n = Math.floor(f / per);
  const off = Math.round(((Math.sin(n * 91.7) * 43758.5) % 1 + 1) % 1 * per * 0.6);
  const k = f - n * per - off;
  if (k === 0 || k === 1) return 1 - k * 0.4;
  if (k === 4) return 0.7;
  if (k === 5) return 0.3;
  return 0;
}

export interface OpcMotor {
  ancho: number;
  alto: number;
  /** muestras MSAA (4 como la skill; 0 en equipos lentos) */
  msaa?: number;
  /** cuántos escenarios guardar construidos */
  cache?: number;
}


/** uno de los que van de la mano: su tarjeta, su distancia al centro de la vuelta y sus opciones de dibujo */
interface EnCorro {
  i: number;
  r: number;
  opts: FrontOpts;
  rehacer: () => { key: string; draw: (pen: Pen) => void };
}
/** de la mano de verdad: cada pareja de vecinos junta las manos en el punto medio entre sus hombros, algo más abajo cuanto
 *  más cerca están. El punto se lleva al plano de cada tarjeta por el rayo de la cámara: así coinciden siempre en pantalla. */
function manosEnCorro(L: EnCorro[], puestos: { x: number; y: number; z: number; escala?: number }[], cam: THREE.PerspectiveCamera) {
  const HOMBRO = 0.13; // del eje del cuerpo al nacimiento del brazo
  const ALTO = 1.02;
  const BRAZOS = 0.85; // los dos brazos estirados
  const eje = (p: { x: number; z: number }) => {
    const a = Math.atan2(cam.position.x - p.x, cam.position.z - p.z);
    return { ux: Math.cos(a), uz: -Math.sin(a), nx: Math.sin(a), nz: Math.cos(a) };
  };
  for (let k = 0; k + 1 < L.length; k++) {
    const A = puestos[L[k].i];
    const B = puestos[L[k + 1].i];
    const ea = eje(A);
    const eb = eje(B);
    const s = (B.x - A.x) * ea.ux + (B.z - A.z) * ea.uz >= 0 ? 1 : -1; // B queda a la derecha (1) o a la izquierda (-1)
    const ka = A.escala ?? 1;
    const kb = B.escala ?? 1;
    const ha = new THREE.Vector3(A.x + s * HOMBRO * ka * ea.ux, A.y + ALTO * ka, A.z + s * HOMBRO * ka * ea.uz);
    const hb = new THREE.Vector3(B.x - s * HOMBRO * kb * eb.ux, B.y + ALTO * kb, B.z - s * HOMBRO * kb * eb.uz);
    const M = ha.clone().add(hb).multiplyScalar(0.5);
    const lado = Math.abs((hb.x - ha.x) * ea.ux + (hb.z - ha.z) * ea.uz);
    M.y -= 0.42 * Math.sqrt(Math.max(0.01, BRAZOS * BRAZOS - lado * lado));
    ([[A, ea, L[k].opts, s], [B, eb, L[k + 1].opts, -s]] as const).forEach(([p, e, o, lp]) => {
      const u = ((p.x - cam.position.x) * e.nx + (p.z - cam.position.z) * e.nz) / ((M.x - cam.position.x) * e.nx + (M.z - cam.position.z) * e.nz);
      const q = M.clone().sub(cam.position).multiplyScalar(u).add(cam.position);
      const esc = SU * (p.escala ?? 1);
      const X = 300 + ((q.x - p.x) * e.ux + (q.z - p.z) * e.uz) / esc;
      const Y = 975 - (q.y - p.y) / esc;
      const mano: ArmAngles = [Math.round(X * 10) / 10, Math.round(Y * 10) / 10, 'punto'];
      o.arms = lp > 0 ? { ...o.arms, r: mano } : { ...o.arms, l: mano };
    });
  }
}

/** las manos de quien sujeta algo en alto (acción 'alzar' con `manos`): el punto del mundo se lleva al plano de su tarjeta por el
 *  rayo de la cámara → sitio exacto en su dibujo */
function manosArriba(M: NonNullable<ActorToma['manos']>, f: number, p: { x: number; y: number; z: number; escala: number; encara?: number }, cam: THREE.PerspectiveCamera, si: { l: ArmAngles; r: ArmAngles }): { l: ArmAngles; r: ArmAngles } {
  let i = 0;
  while (i + 1 < M.length && M[i + 1].f <= f) i++;
  const [A, B] = [M[i], M[Math.min(i + 1, M.length - 1)]];
  const k = B.f > A.f ? Math.max(0, Math.min(1, (f - A.f) / (B.f - A.f))) : 0;
  const a = p.encara ?? Math.atan2(cam.position.x - p.x, cam.position.z - p.z);
  const [ux, uz, nx, nz] = [Math.cos(a), -Math.sin(a), Math.sin(a), Math.cos(a)];
  const uno = (m: V3 | undefined, n: V3 | undefined, pose: ArmAngles): ArmAngles => {
    if (!m || !n) return pose; // esa mano no sujeta nada: se queda como en su postura
    const q = new THREE.Vector3(...m).lerp(new THREE.Vector3(...n), k).sub(cam.position);
    q.multiplyScalar(((p.x - cam.position.x) * nx + (p.z - cam.position.z) * nz) / (q.x * nx + q.z * nz)).add(cam.position);
    const esc = SU * p.escala;
    return [Math.round((300 + ((q.x - p.x) * ux + (q.z - p.z) * uz) / esc) * 10) / 10, Math.round((975 - (q.y - p.y) / esc) * 10) / 10, 'punto'];
  };
  return { l: uno(A.l, B.l, si.l), r: uno(A.r, B.r, si.r) };
}

/** objetos que se dibujan en una mano o delante de la cara (skill/toon.ts), no como cuadro a dos manos */
/** valor de una magnitud entre las dos llaves más cercanas (recto; antes de la primera y tras la última, se queda) */
function entreLlaves<K extends string>(L: ({ f: number } & { [k in K]?: number })[], f: number, cual: K): number {
  const M = L.filter((q) => q[cual] !== undefined);
  if (!M.length) return 0;
  let i = 0;
  while (i + 1 < M.length && M[i + 1].f <= f) i++;
  const A = M[i], B = M[Math.min(i + 1, M.length - 1)], va = A[cual] as number, vb = B[cual] as number;
  return B.f > A.f ? va + (vb - va) * Math.max(0, Math.min(1, (f - A.f) / (B.f - A.f))) : va;
}
/** el sombrero que salta y vuelve a la cabeza: cae despacio (6,5 m/s²), que dé tiempo a verlo; cuánto tarda (cuadros), `baja` m más abajo */
const G_SOMBRERO = 6.5;
const durSombrero = (e: { vel?: V3 }, fps: number, baja = 0) => {
  const v = e.vel?.[1] ?? 2.6;
  return ((v + Math.sqrt(Math.max(0, v * v + 2 * G_SOMBRERO * baja))) / G_SOMBRERO) * fps;
};
const EN_MANO = new Set<string>(['bolso', 'panuelo', 'spray', 'impertinentes', 'batuta', 'gunbai', 'palomitas', 'abanico', 'movil', 'lupa', 'camara', ...OBJETOS_SELVA, ...OBJETOS_CORTE, ...OBJETOS_FERIA, ...OBJETOS_ATRACO]);

export class Motor {
  /** lienzo final (2D): imagen 3D + fundidos + cifra */
  readonly canvas: HTMLCanvasElement;
  readonly gl: THREE.WebGLRenderer;
  readonly cam = new THREE.PerspectiveCamera(40, 9 / 16, 0.2, 3000);
  private ctx: CanvasRenderingContext2D;
  private cadena: CadenaSkill;
  private escenarios = new Map<string, Escenario>();
  private pools = [new Pool(), new Pool()];
  private soles = new Map<string, THREE.Vector3>();
  private fichas = new Map<string, Ficha>();
  private proyecto: Proyecto | null = null;
  private reloj = 0;
  W: number;
  H: number;

  constructor(private opc: OpcMotor) {
    this.W = opc.ancho;
    this.H = opc.alto;
    this.canvas = document.createElement('canvas');
    this.canvas.width = this.W;
    this.canvas.height = this.H;
    this.ctx = this.canvas.getContext('2d')!;
    const glCanvas = document.createElement('canvas');
    this.gl = new THREE.WebGLRenderer({ canvas: glCanvas, antialias: false, stencil: false, powerPreference: 'high-performance', preserveDrawingBuffer: true });
    this.gl.setPixelRatio(1);
    this.gl.setSize(this.W, this.H, false);
    this.gl.shadowMap.enabled = true;
    this.gl.shadowMap.type = THREE.PCFShadowMap;
    this.gl.outputColorSpace = THREE.SRGBColorSpace;
    this.cam.layers.enable(NOINK);
    this.cadena = new CadenaSkill(this.gl, this.cam, opc.msaa ?? 4);
  }

  /** cambia la resolución (vista previa rápida ↔ exportación) */
  tamano(ancho: number, alto: number) {
    if (ancho === this.W && alto === this.H) return;
    this.W = ancho;
    this.H = alto;
    this.canvas.width = ancho;
    this.canvas.height = alto;
    this.gl.setSize(ancho, alto, false);
  }

  cargar(p: Proyecto) {
    this.proyecto = p;
    this.soles.clear();
    this.fichas.clear();
    p.personajes.forEach((c, n) => {
      const h = hash(c.id);
      // la complexión manda en el dibujo (toon.ts lee outfit.build)
      const pc: Personaje = { ...c, outfit: { ...c.outfit, build: c.build } };
      this.fichas.set(c.id, { p: pc, semilla: (h % 7) + 1, sig: `${c.id}#${hash(JSON.stringify(pc.outfit)).toString(36)}`, n });
    });
  }

  get actual() {
    return this.proyecto;
  }

  /** escenario construido (y guardado) para un lugar, variante y luz */
  private escenario(t: Toma): Escenario {
    const noche = t.hora === 'noche';
    const key = `${t.lugar}|${t.variante}|${noche ? 'n' : 'd'}`;
    let e = this.escenarios.get(key);
    if (!e) {
      const mundo = crearMundo(t.lugar, t.variante, noche);
      e = { key, mundo, actores: [], fxs: [], usado: 0 };
      this.escenarios.set(key, e);
      const max = this.opc.cache ?? 6;
      if (this.escenarios.size > max) {
        const viejo = [...this.escenarios.values()].sort((a, b) => a.usado - b.usado)[0];
        if (viejo !== e) {
          viejo.mundo.dispose();
          this.escenarios.delete(viejo.key);
        }
      }
    }
    e.usado = ++this.reloj;
    return e;
  }

  /** construye por adelantado los escenarios del proyecto (para que la reproducción no se trabe) */
  precargar(alAvanzar?: (hechos: number, total: number) => void) {
    const p = this.proyecto;
    if (!p) return;
    const vistos = new Set<string>();
    const lista = p.tomas.filter((t) => {
      const k = `${t.lugar}|${t.variante}|${t.hora === 'noche'}`;
      if (vistos.has(k)) return false;
      vistos.add(k);
      return true;
    });
    lista.forEach((t, i) => {
      this.escenario(t);
      alAvanzar?.(i + 1, lista.length);
    });
  }

  private sol(t: Toma, luz: Luz): THREE.Vector3 {
    const key = `${t.id}|${luz}|${t.variante}|${JSON.stringify(t.camara)}`;
    let s = this.soles.get(key);
    if (!s) {
      s = solDeToma(t, PRESETS[luz]);
      this.soles.set(key, s);
    }
    return s;
  }

  private revision: Choques | null = null;
  /** ¿alguna pieza del decorado corta a un personaje? No pinta nada: solo coloca el mundo de cada cuadro (choques.ts) */
  revisarChoques(cada = 1): string[] {
    const p = this.proyecto;
    if (!p) return [];
    this.revision = new Choques();
    for (const t of p.tomas) for (let f = t.a; f < t.b; f += cada) this.dibujarToma(p, t, f, 0);
    const r = [...this.revision.resumen(cada), ...this.revision.resumenRecortes(cada), ...this.revision.resumenLavados(cada), ...this.revision.resumenBordes(cada), ...this.revision.resumenCaras()];
    this.revision = null;
    return r;
  }

  /** dibuja el cuadro f del proyecto en this.canvas */
  dibujar(f: number) {
    const p = this.proyecto;
    const g = this.ctx;
    if (!p || !p.tomas.length) {
      g.fillStyle = '#1b1d2a';
      g.fillRect(0, 0, this.W, this.H);
      return;
    }
    const capas = capasEn(p, f);
    // desenfoque de movimiento: si la cámara corre, el cuadro es la media de varias tomas dentro del tiempo de
    // obturación (media vuelta: de f-0.25 a f+0.25), como una cámara de verdad. Así los movimientos rápidos de la
    // referencia (100–230 px/cuadro) se ven suaves y no a tirones.
    const manda = p.tomas[capas[capas.length - 1].i], n = muestras(manda, f), ob = obturador(manda);
    if (n <= 1) this.dibujarCapas(p, capas, f, g);
    else {
      if (!this.acum) {
        this.acum = document.createElement('canvas');
        this.acum.width = this.W;
        this.acum.height = this.H;
      }
      const a = this.acum.getContext('2d')!;
      for (let i = 0; i < n; i++) {
        const fi = f + (i / (n - 1) - 0.5) * ob;
        a.clearRect(0, 0, this.W, this.H);
        this.dibujarCapas(p, capas, f, a, fi, { k: i, n });
        g.save();
        g.globalAlpha = 1 / (i + 1);
        g.drawImage(this.acum, 0, 0);
        g.restore();
      }
    }
    const top = p.tomas[capas[capas.length - 1].i];
    this.ambiente(top, f);
    this.lineasVelocidad(top, f);
    const blanco = destelloEn(p, f);
    if (blanco > 0) {
      g.save();
      g.globalAlpha = blanco;
      g.fillStyle = '#fffaf0';
      g.fillRect(0, 0, this.W, this.H);
      g.restore();
    }
    // cifra arriba del cuadro (de la toma que está encima)
    for (const c of capas) this.cifra(p.tomas[c.i], f, c.alpha, !!p.tomas[c.i].cifra && p.tomas[c.i + 1]?.cifra?.texto === p.tomas[c.i].cifra?.texto);
  }

  private acum: HTMLCanvasElement | null = null;
  private sub = { k: 0, n: 1 };
  /** corrimiento de la pasada: un punto distinto dentro del píxel en cada una (sucesión R2), para que la media suavice los bordes */
  private correr() {
    const { k, n } = this.sub;
    if (n < SIN_MSAA) return this.cam.clearViewOffset();
    this.cam.setViewOffset(this.W, this.H, ((0.5 + k * 0.7548776662) % 1) - 0.5, ((0.5 + k * 0.5698402910) % 1) - 0.5, this.W, this.H);
  }

  /** fc: instante de la cámara (puede ser fraccionario para el desenfoque); el resto del cuadro va con f */
  private dibujarCapas(p: Proyecto, capas: ReturnType<typeof capasEn>, f: number, g: CanvasRenderingContext2D, fc = f, sub = { k: 0, n: 1 }) {
    // entre pasada y pasada solo se mueve la cámara: las sombras del cuadro se calculan una vez
    // (si la sala da vueltas, en todas: con las del primer instante las paredes salían a rayas)
    this.gl.shadowMap.autoUpdate = sub.k === 0 || capas.some((c) => p.tomas[c.i].gira);
    this.sub = sub;
    // toma continua: mientras se funden, la que se va sigue la cámara de la que entra. Con la suya, que ya ha llegado al
    // final y está quieta, salía una imagen doble en cuanto la nueva echaba a correr
    const entra = p.tomas[capas[capas.length - 1].i];
    const camDe = entra.entrada === 'continua' ? entra : null;
    capas.forEach((c, k) => {
      this.dibujarToma(p, p.tomas[c.i], f, k, fc, camDe);
      g.save();
      g.globalAlpha = c.alpha;
      // color de la referencia (medido): más saturación (.38 → .42) y algo menos de contraste (.21 → .18)
      g.filter = 'saturate(1.16) contrast(0.93) brightness(1.02)';
      g.drawImage(this.gl.domElement, 0, 0, this.W, this.H);
      g.restore();
    });
  }

  /** Líneas de velocidad de manga (la referencia las usa cuando alguien se asusta): cuñas blancas finas que entran
   *  desde los bordes hacia el centro, distintas en cada cuadro (parpadean), con entrada y salida rápidas. */
  private lineasVelocidad(t: Toma, f: number) {
    for (const l of t.lineas ?? []) {
      const d = l.d ?? 22;
      const u = f - l.f;
      if (u < 0 || u >= d) continue;
      const a = Math.min(1, (u + 1) / 3) * Math.min(1, (d - u) / 6);
      const g = this.ctx;
      const W = this.W;
      const H = this.H;
      const cx = W / 2;
      const cy = H * 0.42;
      const R = Math.hypot(W, H);
      // trazos finos que nacen transparentes y se afilan hacia el centro; el dibujo cambia cada dos cuadros. Antes eran
      // triángulos blancos enormes que tapaban los pies y parecían cristales rotos.
      let sem = ((f >> 1) * 9301 + 49297) % 233280;
      const rnd = () => ((sem = (sem * 9301 + 49297) % 233280) / 233280);
      g.save();
      const deg = g.createRadialGradient(cx, cy, H * 0.33, cx, cy, H * 0.66);
      deg.addColorStop(0, 'rgba(255,255,255,0)');
      deg.addColorStop(0.45, `rgba(255,255,255,${0.42 * a})`);
      deg.addColorStop(1, `rgba(255,255,255,${0.88 * a})`);
      g.fillStyle = deg;
      const n = 104;
      for (let k = 0; k < n; k++) {
        const ang = ((k + rnd() * 0.9) / n) * Math.PI * 2;
        const r0 = H * (0.34 + rnd() * 0.2);
        const gordo = rnd();
        const w = 0.0024 + gordo * gordo * gordo * 0.0165; // casi todas finas y alguna más gruesa
        g.beginPath();
        g.moveTo(cx + Math.cos(ang) * r0, cy + Math.sin(ang) * r0);
        g.lineTo(cx + Math.cos(ang - w) * R, cy + Math.sin(ang - w) * R);
        g.lineTo(cx + Math.cos(ang + w) * R, cy + Math.sin(ang + w) * R);
        g.closePath();
        g.fill();
      }
      g.restore();
    }
  }

  /** Brillos y profundidad de la referencia: luz cálida que entra desde arriba, motas de luz desenfocadas a varias
   *  distancias (las grandes, cerca del lente) y una viñeta suave. Todo determinista por cuadro. */
  private ambiente(t: Toma, f: number) {
    const g = this.ctx;
    const W = this.W;
    const H = this.H;
    const noche = t.hora === 'noche';
    const interior = INTERIORES.includes(t.lugar);
    const tono = noche ? (interior ? [255, 205, 140] : [190, 210, 255]) : t.hora === 'atardecer' ? [255, 190, 120] : [255, 236, 190];
    g.save();
    g.globalCompositeOperation = 'lighter';
    // luz que entra (arriba, del lado del sol): de día más fuerte
    const fuga = g.createRadialGradient(W * 0.18, -H * 0.05, 0, W * 0.18, -H * 0.05, H * 0.85);
    const k0 = noche ? 0.07 : 0.13;
    fuga.addColorStop(0, `rgba(${tono[0]},${tono[1]},${tono[2]},${k0})`);
    fuga.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = fuga;
    g.fillRect(0, 0, W, H);
    // motas de luz (bokeh) que flotan despacio
    const n = 26;
    const cielo = !interior && t.hora === 'dia'; // sobre un cielo azul liso parecen manchas del cristal: casi nada
    const sem = (t.a * 7919) % 1000;
    const hh = (k: number) => {
      const x = Math.sin((k + sem) * 127.1) * 43758.5453;
      return x - Math.floor(x);
    };
    for (let k = 0; k < n; k++) {
      const z = hh(k * 3 + 1); // 0 = pegada al lente
      const r = (H / 1920) * (5 + 34 * (1 - z) ** 2);
      const vy = (0.0006 + 0.0012 * (1 - z)) * H;
      const x = (hh(k * 3 + 2) * 1.2 - 0.1) * W + Math.sin(f * 0.02 + k) * 18 * (H / 1920);
      const y = ((hh(k * 3 + 3) * H - f * vy) % (H * 1.1) + H * 1.1) % (H * 1.1) - H * 0.05;
      // sobre una cara se apagan: un punto de luz que le cruza la mejilla parece un fallo del dibujo (22-12-2026)
      const libre = Math.min(1, ...this.cabezas.map(([cx, cy, R]) => smooth((Math.hypot(x - cx, y - cy) / R - 0.85) / 0.4)));
      const a = libre * (0.06 + 0.16 * hh(k * 5 + 7)) * (0.7 + 0.3 * Math.sin(f * 0.08 + k * 2.1)) * (noche ? 0.8 : cielo ? 0.35 : 1);
      if (a <= 0) continue;
      const gr = g.createRadialGradient(x, y, 0, x, y, r);
      gr.addColorStop(0, `rgba(${tono[0]},${tono[1]},${tono[2]},${a})`);
      gr.addColorStop(0.55, `rgba(${tono[0]},${tono[1]},${tono[2]},${a * 0.55})`);
      gr.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = gr;
      g.beginPath();
      g.arc(x, y, r, 0, Math.PI * 2);
      g.fill();
    }
    g.globalCompositeOperation = 'source-over';
    // viñeta suave
    const v = g.createRadialGradient(W / 2, H * 0.48, H * 0.32, W / 2, H * 0.48, H * 0.78);
    v.addColorStop(0, 'rgba(0,0,0,0)');
    v.addColorStop(1, `rgba(10,8,20,${noche ? 0.32 : 0.22})`);
    g.fillStyle = v;
    g.fillRect(0, 0, W, H);
    g.restore();
  }

  private hablaEn(p: Proyecto, a: ActorToma, f: number, semilla: number): number {
    if (!a.habla?.some((h) => f >= h.a && f < h.b)) return 0;
    const env = p.envolvente;
    if (env && env.length > f) return Math.min(1, env[f] * 1.6);
    // sin voz: sílabas simuladas (≈ 5 por segundo) solo mientras hay palabras
    const w = p.palabras.find((x) => f >= x.a && f < x.b);
    if (!w) return 0;
    const s = Math.sin(((f - w.a) / p.fps) * Math.PI * 2 * 5 + semilla);
    return Math.max(0, 0.35 + 0.65 * s);
  }

  private inserto: EscenaInserto | null = null;

  /** plano detalle: el objeto con su texto en su propio escenario, con la misma cadena de la skill */
  private dibujarInserto(t: Toma, ins: Inserto, f: number, fc: number) {
    ponerFocos([]); // los charcos de luz son del lugar, no del plano detalle
    const st = (this.inserto ??= new EscenaInserto());
    st.preparar(ins, f, t.hora);
    const cam = this.cam;
    const cf = camAt(t, fc);
    cam.position.set(...cf.pos);
    cam.fov = cf.fov;
    cam.aspect = this.W / this.H;
    cam.near = 0.05;
    cam.far = 50;
    cam.up.set(0, 1, 0);
    cam.lookAt(...cf.look);
    if (cf.roll) cam.rotateZ(cf.roll);
    this.correr();
    cam.updateProjectionMatrix();
    cam.updateMatrixWorld();
    const fwd = new THREE.Vector3();
    cam.getWorldDirection(fwd);
    const focus = Math.max(0.3, new THREE.Vector3(0, 0, 0).sub(cam.position).dot(fwd));
    const gr = GRADE_OF[luzDe(t.lugar, t.hora, t.clima)];
    this.cadena.render(st.scene, { cInf: 9, focus, grade: gr.light, gradeAmount: gr.amount, sub: this.sub });
  }

  /** dónde cae en pantalla cada cabeza de la última toma dibujada: centro y radio, en píxeles (lo usa `ambiente`) */
  private cabezas: [number, number, number][] = [];

  private dibujarToma(p: Proyecto, t: Toma, f: number, capa: number, fc = f, camDe: Toma | null = null) {
    this.cabezas = [];
    const ins = insertoEn(t, f);
    if (ins) return this.dibujarInserto(t, ins, f, fc);
    const fps = p.fps;
    const esc = this.escenario(t);
    const M = esc.mundo;
    const cam = this.cam;
    // ---- cámara ----
    const cf = camAt(camDe ?? t, fc);
    cam.position.set(...cf.pos);
    cam.fov = cf.fov;
    cam.aspect = this.W / this.H;
    cam.near = 0.2;
    cam.far = 3000;
    cam.up.set(...(cf.up ?? [0, 1, 0]));
    cam.lookAt(...cf.look);
    if (cf.roll) cam.rotateZ(cf.roll);
    this.correr();
    cam.updateProjectionMatrix();
    cam.updateMatrixWorld();
    // ---- luz y mundo ----
    const G = t.gira, vaiven = G ? THREE.MathUtils.degToRad(giroEn(G.vaiven, f)) : 0;
    M.girar?.(G ? THREE.MathUtils.degToRad(giroEn(G.sala, fc)) : 0, vaiven, f / fps);
    const luz = luzDe(t.lugar, t.hora, t.clima);
    const L = PRESETS[luz];
    const sun = this.sol(t, luz);
    const foco = new THREE.Vector3(...(cf.enfoque ?? t.dof.foco ?? cf.look));
    const flash = luz === 'storm' || (t.clima === 'lluvia' && t.hora === 'noche') ? relampago(f, fps) : 0;
    // la luz da la vuelta con la cámara (las lámparas van en la sala); la de los dibujos no: cambiaría a saltos de 45°
    M.aplicar(cam, foco, cf.phi ? sun.clone().applyAxisAngle(new THREE.Vector3(0, 0, 1), cf.phi) : sun, luz, t.clima, f / fps, flash);

    // ---- personajes: tarjetas iluminadas ----
    const right = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 0);
    const fwd = new THREE.Vector3();
    cam.getWorldDirection(fwd);
    if (cf.phi !== undefined) right.set(-fwd.z, 0, fwd.x).normalize();
    const light = light2D(sun, right);
    const st: Stage = { places: [], fx: [] };
    type Puesto = { key: string; draw: (pen: Pen) => void; x: number; y: number; z: number; mirror: boolean; roll: number; size: [number, number, number]; escala?: number; deLaMano?: boolean; ancha?: boolean; encara?: number };
    const puestos: Puesto[] = [];
    const dur = Math.max(1, t.b - t.a);
    const cm = camAt(t, Math.round((t.a + t.b) / 2));
    const derecha = new THREE.Vector3(cm.pos[2] - cm.look[2], 0, cm.look[0] - cm.pos[0]).normalize();
    const corro: EnCorro[] = [];
    const donde = new Map<string, { x: number; z: number; y: number; alto: number; roll?: number; cresta?: number; escala?: number; encara?: number; cabeza?: [number, Build, number] }>();
    for (const a of t.actores) {
      const ficha = this.fichas.get(a.personaje);
      if (!ficha || (a.desde !== undefined && f < a.desde) || (a.hasta !== undefined && f >= a.hasta)) continue;
      let o = a.ropa ? { ...ficha.p.outfit, ...a.ropa } : ficha.p.outfit;
      let sig = a.ropa ? `${ficha.sig}+${JSON.stringify(a.ropa)}` : ficha.sig;
      for (const c of a.cambios ?? []) if (c.ropa && c.f <= f) { // se le cae la peluca, se le ensucia la ropa…
        o = { ...o, ...c.ropa };
        sig += `+${JSON.stringify(c.ropa)}`;
      }
      if (a.corte && o.corte) { // ráfaga en el pelo y calzones que se mojan
        const v = Math.round(entreLlaves(a.corte, f, 'viento') * 16) / 16, m = Math.round(entreLlaves(a.corte, f, 'mojado') * 24) / 24;
        if (v || m) {
          o = { ...o, corte: { ...o.corte, viento: v, mojado: m } };
          sig += `+c${v},${m}`;
        }
      }
      if (o.feria && t.efectos?.some((e) => e.tipo === 'sombrero' && e.de === a.personaje && f >= e.f && (e.fin || f < e.f + durSombrero(e, fps)))) { // su sombrero va por el aire
        o = { ...o, feria: { ...o.feria, canotier: undefined, bombin: undefined, frutas: undefined, gorra: undefined, tiroles: undefined } };
        sig += '+sinsombrero';
      }
      const semilla = a.semilla ?? ficha.semilla;
      const build = ficha.p.build ?? 'adult';
      const alto = ESTATURA[build];
      // posición: los que caminan van de (x,z) a (hastaX,hastaZ) a velocidad constante (siguen durante el fundido)
      const orb = a.orbita;
      const mueve = !a.ruta && SE_MUEVE.includes(a.accion) && (a.hastaX !== undefined || a.hastaZ !== undefined || !!orb);
      // `llega`: con curva suave alcanza su sitio antes de que acabe la toma (el que entra y se queda)
      const uu = Math.max(0, (f - t.a) / dur);
      const u = a.llega ? smooth(uu / a.llega) : uu;
      const x1 = a.hastaX ?? a.x;
      const z1 = a.hastaZ ?? a.z;
      const angO = orb ? (orb.w !== undefined ? orb.a0 + orb.w * (f / fps) : orb.a0 + ((orb.a1 ?? orb.a0) - orb.a0) * u) : 0;
      const girO = orb ? Math.sign(orb.w ?? (orb.a1 ?? orb.a0) - orb.a0) : 0;
      const via = a.ruta ? enRuta(a.ruta, f) : null;
      const x = via ? via.x : orb ? orb.cx + orb.r * Math.cos(angO) : mueve ? a.x + (x1 - a.x) * u : a.x;
      const z = via ? via.z : orb ? orb.cz + orb.r * Math.sin(angO) : mueve ? a.z + (z1 - a.z) * u : a.z;
      const suelo = via ? via.alzado : (a.alzado ?? 0) + (mueve && a.hastaAlzado !== undefined ? (a.hastaAlzado - (a.alzado ?? 0)) * u : 0);
      const mx = orb ? -Math.sin(angO) * girO : x1 - a.x;
      const mz = orb ? Math.cos(angO) * girO : z1 - a.z;
      const len = Math.hypot(mx, mz);
      // de frente o de perfil se decide una vez por toma (con la cámara a mitad): mirándolo en cada cuadro, al girar la
      // cámara el personaje cambiaba de dibujo a medio paso
      const der = orb ? right : derecha;
      const lat = len > 1e-3 ? (mx * der.x + mz * der.z) / len : 0;
      // al caer o tumbarse, la cabeza va hacia el centro del cuadro (si no, el cuerpo sale de la imagen)
      const cae = a.accion === 'caer' || a.accion === 'tumbado';
      const ladoPantalla = (x - cam.position.x) * right.x + (z - cam.position.z) * right.z >= 0 ? 1 : -1;
      const dir = mueve ? (lat >= 0 ? 1 : -1) : a.caeA ? -a.caeA : cae ? ladoPantalla : a.mira || 1;
      const deLado = mueve && Math.abs(lat) > 0.55;
      // cerdo a cuatro patas (animales.ts): su propio dibujo de perfil, sin globos ni boca que habla
      if (ficha.p.rasgos?.especie === 'cochino' || ficha.p.papel === 'cochino' || ficha.p.rasgos?.especie === 'cerdo') {
        const dc = cam.position.distanceTo(new THREE.Vector3(x, 0.4, z));
        const pc = poseCerdo(a.accion, a.expr, f - t.a, fps, semilla, dc < 25 ? parpadeo(f, semilla * 13 + ficha.n * 7) : 0);
        const colores = { fur: o.animal?.fur ?? '#f2a8b4', points: o.hair ?? '#f6d4da' };
        const dirC = mueve ? (lat >= 0 ? 1 : -1) : a.mira || 1;
        puestos.push({ key: `C|${sig}|${JSON.stringify(pc)}|${light}`, draw: (pen) => cerdoLado(pen, colores, pc, light), x, y: pc.lift, z, mirror: dirC < 0, roll: 0, size: tier(dc), escala: 1.25 });
        donde.set(a.personaje, { x, z, y: pc.lift, alto: 0.85 });
        if (pc.alas === 0 && dc < 60) blob(st, sun, x, 0, z, 0.8, 1);
        continue;
      }
      // toro (animales.ts): embiste, se aplasta contra la roca y queda patas arriba
      if (ficha.p.rasgos?.especie === 'toro') {
        const dc = cam.position.distanceTo(new THREE.Vector3(x, 1, z));
        const k = 2.1 * (a.escala ?? 1);
        let acT = a.accion, desdeT = t.a;
        for (const c of a.cambios ?? []) if (c.accion && c.f <= f) { acT = c.accion; desdeT = c.f; }
        const pt = poseToro(acT, a.expr, f - desdeT, fps, semilla, dc < 25 ? parpadeo(f, semilla * 13 + ficha.n * 7) : 0);
        const colores = { fur: o.animal?.fur ?? '#8a3f26', claro: o.hair ?? '#ffe2b8' };
        const dirT = mueve ? (lat >= 0 ? 1 : -1) : a.mira || 1;
        const yt = pt.lift + suelo;
        puestos.push({ key: `T|${sig}|${JSON.stringify(pt)}|${light}`, draw: (pen) => toroLado(pen, colores, pt, light), x, y: yt, z, mirror: dirT < 0, roll: 0, size: tier(dc / k), escala: k });
        donde.set(a.personaje, { x, z, y: yt, alto: 1.05 * k });
        if (dc < 60) blob(st, sun, x, suelo, z, 1.15, 1);
        continue;
      }
      // paloma mensajera (paloma.ts): anda, vuela, picotea o viaja en un cartón de leche
      if (ficha.p.rasgos?.especie === 'paloma') {
        const kp = 0.42 * (a.escala ?? 1);
        const dc = cam.position.distanceTo(new THREE.Vector3(x, suelo + 0.6 * kp, z));
        let acP = a.accion, exP = a.expr, dirP: number = a.mira || 1, desdeP = t.a;
        for (const c of a.cambios ?? []) if (c.f <= f) { if (c.accion) { acP = c.accion; desdeP = c.f; } if (c.expr) exP = c.expr; if (c.mira) dirP = c.mira; }
        if (mueve) dirP = lat >= 0 ? 1 : -1;
        const pp = posePaloma(acP, exP, f - desdeP, fps, semilla, dc < 25 ? parpadeo(f, semilla * 13 + ficha.n * 7) : 0);
        const ad = { ...(o.paloma ?? {}), espejo: pp.modo === 'carton' && dirP < 0 };
        const colores = { pluma: o.animal?.fur ?? '#8fa2cc', cuello: ['#2fb59a', '#8a5ad0'] as [string, string], anilla: ficha.p.rasgos?.chaqueta ?? '#ff3d3d' };
        const yp = pp.lift * kp + suelo;
        puestos.push({ key: `PL|${sig}|${JSON.stringify(pp)}|${ad.espejo}|${light}`, draw: (pen) => palomaLado(pen, colores, pp, ad, light), x, y: yp, z, mirror: dirP < 0, roll: 0, size: tier(dc / kp), escala: kp });
        donde.set(a.personaje, { x, z, y: yp, alto: 1.45 * kp });
        if (pp.modo !== 'vuela' && dc < 60) blob(st, sun, x, suelo, z, 0.55 * kp, 1);
        continue;
      }
      // pinzón cantor (pinzon.ts): posado, cantando, metido en un rulo o asomado a un bolsillo (pegado al traje de quien lo lleva)
      if (ficha.p.rasgos?.especie === 'pinzon') {
        const ad = { ...(o.pinzon ?? {}) };
        const quien = a.pegado ? donde.get(a.pegado.a) : undefined;
        if (a.pegado && !quien) continue;
        const kw = quien?.escala ?? 1, kp = 0.3 * (a.escala ?? 1) * (a.pegado ? kw : 1);
        let acP = a.accion, exP = a.expr, dirP: number = a.mira || 1, desdeP = a.accionDesde ?? a.desde ?? t.a;
        for (const c of a.cambios ?? []) if (c.f <= f) { if (c.accion) { acP = c.accion; desdeP = c.f; } if (c.expr) exP = c.expr; if (c.mira) dirP = c.mira; }
        if (mueve) dirP = lat >= 0 ? 1 : -1;
        let X = x, Y = suelo, Z = z;
        if (a.pegado && quien) {
          const r = quien.roll ?? 0, dx = (a.pegado.dx * Math.cos(r) - a.pegado.dy * Math.sin(r)) * kw, dy = (a.pegado.dx * Math.sin(r) + a.pegado.dy * Math.cos(r)) * kw;
          X = quien.x + right.x * dx; Y = quien.y + dy; Z = quien.z + right.z * dx;
          const v = new THREE.Vector3(cam.position.x - X, cam.position.y - Y, cam.position.z - Z), kv = (a.pegado.d ?? 0.05) / v.length();
          X += v.x * kv; Y += v.y * kv; Z += v.z * kv;
        }
        const dc = cam.position.distanceTo(new THREE.Vector3(X, Y + 0.5 * kp, Z));
        const pp = posePinzon(acP, exP, f - desdeP, fps, semilla + ficha.n * 3, dc < 25 ? parpadeo(f, semilla * 13 + ficha.n * 7) : 0, ad);
        // asoma con un rebote y, antes de irse, se esconde
        const sale = a.desde !== undefined ? (f - a.desde + 1) / 6 : 1, entra = a.hasta !== undefined ? (a.hasta - f) / 5 : 1;
        const su = sale >= 1 ? 1 : 1 + 2.6 * (sale - 1) ** 3 + 1.6 * (sale - 1) ** 2;
        pp.sube = Math.round(Math.max(0, Math.min(su, entra < 1 ? entra * entra * (3 - 2 * entra) : 9)) * 24) / 24;
        if (ad.dorsal !== undefined && dirP < 0) ad.espejo = true;
        const colores = PLUMAS_PINZON[ficha.p.rasgos?.edad === 'nino' ? 0 : (ad.pluma as number | undefined) ?? 0];
        const yp = (pp.lift - (ad.ojal && pp.modo === 'asoma' ? OJAL * 0.00216 : 0)) * kp + Y;
        puestos.push({ key: `PZ|${sig}|${JSON.stringify(pp)}|${ad.espejo ?? false}|${light}`, draw: (pen) => pinzonLado(pen, colores, pp, ad, light), x: X, y: yp, z: Z, mirror: dirP < 0, roll: a.pegado ? quien?.roll ?? 0 : 0, size: tier(dc / kp), escala: kp });
        donde.set(a.personaje, { x: X, z: Z, y: yp, alto: 1.3 * kp, escala: kp });
        if (!a.pegado && pp.modo !== 'vuela' && dc < 60) blob(st, sun, X, Y, Z, 0.55 * kp, 1);
        if (a.globo && a.globo !== 'ninguno') {
          const k0 = (f - (a.globoF ?? t.a + 4)) / (0.25 * fps);
          if (k0 > 0) {
            const pop = Math.min(1, k0), sg = (pop < 1 ? 1.25 - 0.25 * pop : 1) * pop, w = 0.9 * kp * sg;
            st.fx.push({ key: `globo|${a.globo}`, cw: 256, ch: 256, draw: dibujoGlobo(a.globo), x: X + right.x * 0.62 * kp * dirP, y: yp + 1.55 * kp + Math.sin((f / fps) * 3 + semilla) * 0.03, z: Z + right.z * 0.62 * kp * dirP, w, h: w });
          }
        }
        continue;
      }
      // perro a cuatro patas (animales.ts): los animales se dibujan como animales, no con cuerpo de persona
      if (ficha.p.rasgos?.especie === 'perro' || ficha.p.papel === 'perro') {
        const dc = cam.position.distanceTo(new THREE.Vector3(x, 0.5, z));
        const pp = posePerro(a.accion, a.expr, f - t.a, fps, semilla, dc < 25 ? parpadeo(f, semilla * 13 + ficha.n * 7) : 0);
        pp.migas &&= t.lugar === 'pizza'; // las migas del morro son de aquel vídeo: en el metro salía con puntitos naranjas
        const colores = { fur: o.animal?.fur ?? '#c9965a', collar: ficha.p.rasgos?.chaqueta ?? '#c25a3a' };
        const dirP = mueve ? (lat >= 0 ? 1 : -1) : a.mira || 1;
        const kp = 0.7 * (a.escala ?? 1);
        const yp = pp.lift + (a.alzado ?? 0);
        puestos.push({ key: `P|${sig}|${JSON.stringify(pp)}|${light}`, draw: (pen) => perroLado(pen, colores, pp, light), x, y: yp, z, mirror: dirP < 0, roll: 0, size: tier(dc), escala: kp });
        donde.set(a.personaje, { x, z, y: yp, alto: 1.0 * kp });
        if (!a.alzado && dc < 60) blob(st, sun, x, 0, z, 0.75, 1);
        if (a.globo && a.globo !== 'ninguno') {
          const gf = a.globoF ?? t.a + 4;
          const k0 = (f - gf) / (0.25 * fps);
          if (k0 > 0) {
            const pop = Math.min(1, k0);
            const sg = (pop < 1 ? 1.25 - 0.25 * pop : 1) * pop;
            const w = 0.36 * sg;
            st.fx.push({ key: `globo|${a.globo}`, cw: 256, ch: 256, draw: dibujoGlobo(a.globo), x: x + right.x * 0.3 * dirP, y: yp + 1.25 * kp + Math.sin((f / fps) * 3 + semilla) * 0.03, z: z + right.z * 0.3 * dirP, w, h: w });
          }
        }
        continue;
      }
      const habla = this.hablaEn(p, a, f, semilla);
      // luchador de sumo (sumo.ts): solo, agarrado a otro en una tarjeta ancha, o de espaldas en la bañera
      if (ficha.p.sumo) {
        const otro = a.sumo?.con ? this.fichas.get(a.sumo.con) : undefined;
        const ks = a.escala ?? 1.14;
        const dc = cam.position.distanceTo(new THREE.Vector3(x, suelo + 1.3 * ks, z));
        const c1 = caraEn(a.expr, a.mira, a.cambios, f);
        const c2 = caraEn(a.sumo?.exprCon ?? 'neutral', a.sumo?.miraCon ?? 0, a.sumo?.cambiosCon, f);
        const guino = (n: number, caras: number[]) => (dc < 25 ? parpadeoCara(f, n, caras) : 0);
        const dib = dibujarSumo({
          s: a.sumo ?? {}, S: ficha.p.sumo, S2: otro?.p.sumo ?? null, f, fps, semilla: a.semilla ?? ficha.p.sumo.cabeza ?? semilla, semilla2: otro?.p.sumo?.cabeza ?? otro?.semilla ?? 5, light,
          a: { expr: c1.expr, mira: c1.mira, blink: guino(semilla * 13 + ficha.n * 7, c1.caras), talk: habla },
          b: { expr: c2.expr, mira: c2.mira, blink: guino((otro?.semilla ?? 5) * 13 + (otro?.n ?? 1) * 7, c2.caras), talk: a.sumo?.hablaCon ? this.hablaEn(p, { ...a, habla: a.sumo.hablaCon }, f, semilla + 3) : 0 },
        });
        // gira alrededor de la barriga, no de los pies: volando daba la vuelta como una puerta
        const pv = 0.92 * ks;
        const [sg, cg] = [Math.sin(dib.roll), Math.cos(dib.roll)];
        const y = suelo + dib.alza + pv * (1 - cg);
        // la tarjeta mira a la cámara desde el centro del cuerpo, no desde los pies: tumbados uno encima de otro con la cabeza a
        // lados distintos, los planos salían torcidos y se cortaban por la mitad (24-12-2026)
        const encara = Math.atan2(cam.position.x - x, cam.position.z - z);
        puestos.push({ key: `Z|${a.personaje}#${otro ? otro.p.id : ''}|${dib.key}`, draw: dib.draw, x: x - Math.cos(encara) * sg * pv, y, z: z + Math.sin(encara) * sg * pv, mirror: false, roll: dib.roll, size: tier(dc / ks), escala: ks, ancha: dib.ancha, encara });
        donde.set(a.personaje, { x, z, y: suelo + dib.alza, alto: 1.9 * ks });
        if (dib.alza < 0.5 && a.sumo?.modo !== 'espalda' && dc < 60) {
          const k = Math.max(0, 1 - dib.alza * 2);
          for (const s of dib.ancha ? [-1, 1] : [0]) blob(st, sun, x + right.x * s * 0.62 * ks, suelo, z + right.z * s * 0.62 * ks, 1.95 * ks, k, false);
        }
        continue;
      }
      // dos en un dibujo (skill/selva.ts): se abrazan, o uno se lleva al otro de la oreja
      const pareja = a.con && (a.accion === 'abrazar' || a.accion === 'tirar_oreja') ? this.fichas.get(a.con) : undefined;
      if (pareja) {
        const o2 = pareja.p.outfit, dc = cam.position.distanceTo(new THREE.Vector3(x, suelo + 1.2, z));
        const c1 = caraEn(a.expr, 0, a.cambios, f), c2 = caraEn(a.conExpr ?? 'neutral', 0, a.conCambios, f);
        const modo = a.accion === 'abrazar' ? ('abrazo' as const) : ('oreja' as const);
        const anda = via || mueve ? { mode: 'stroll' as const, phase: Math.round((((f / fps) * 1.1) % 1) * 240) / 240, lift: 60 } : { mode: 'stand' as const };
        const guino = (n: number, caras: number[]) => (dc < 25 ? parpadeoCara(f, n, caras) : 0);
        const suda = a.globo === 'sudor' ? { sweat: Math.max(0, Math.round(((f - (a.globoF ?? t.a + 4)) / fps) * 1000) / 1000) } : {};
        const oa: FrontOpts = { ...anda, expr: c1.expr, light, seed: semilla, blink: guino(semilla * 13 + ficha.n * 7, c1.caras), talk: Math.round(habla * 5) / 5, ...suda };
        const ob: FrontOpts = { ...anda, ...(anda.phase !== undefined ? { phase: (anda.phase + 0.37) % 1 } : {}), expr: c2.expr, light, seed: pareja.semilla, blink: guino(pareja.semilla * 13 + pareja.n * 7, c2.caras), talk: a.conHabla ? Math.round(this.hablaEn(p, { ...a, habla: a.conHabla }, f, semilla + 3) * 5) / 5 : 0 };
        const reloj = Math.round((f / fps) * 1000) / 1000, kB = a.conEscala ?? 0.86, ks = a.escala ?? 1;
        puestos.push({ key: `Y|${sig}|${pareja.sig}|${modo}|${kB}|${reloj}|${JSON.stringify(oa)}|${JSON.stringify(ob)}`, draw: (pen) => dibujaPareja(pen, modo, o, o2, oa, ob, kB, reloj), x, y: suelo, z, mirror: false, roll: 0, size: tier(dc / ks), escala: ks, ancha: true });
        donde.set(a.personaje, { x, z, y: suelo, alto: alto * ks });
        const sp = SEPARA[modo] * SU * ks;
        if (dc < 60) for (const s of [-1, 1]) blob(st, sun, x + right.x * s * sp, suelo, z + right.z * s * sp, ks, 1, !suelo);
        continue;
      }
      // cambios de cara y gesto en su palabra (de golpe, como la referencia); el gesto nuevo arranca de cero
      let accion = a.accion;
      let expr = a.expr;
      let miraC = a.mira;
      let lleva = a.lleva ?? 'nada';
      let f0 = a.accionDesde ?? t.a;
      let cara = a.expr;
      const caras: number[] = []; // cuadros en que cambia la cara: el parpadeo los tapa
      for (const c of a.cambios ?? []) {
        if (c.expr && c.expr !== cara) {
          cara = c.expr;
          caras.push(c.f);
        }
        if (c.f > f) continue;
        if (c.expr) expr = c.expr;
        if (c.lleva) lleva = c.lleva;
        if (c.mira !== undefined) miraC = c.mira;
        if (c.accion && c.accion !== accion) {
          accion = c.accion;
          f0 = c.f;
        }
      }
      const pose = poseDe({
        accion,
        expr,
        f,
        fl: f - f0,
        fps,
        semilla: semilla + ficha.n * 3,
        habla,
        mira: mueve && !deLado ? 0 : mueve ? dir : miraC,
        dir,
        deLado,
        paso: a.paso,
        fantasma: !!o.ghost,
      });
      const enAlto = accion === 'sentado' || accion === 'sentado_cruzar' || accion === 'sentado_musica' || accion === 'sentado_viva' || accion === 'atrapado';
      if (a.asiento && a.levanta && pose.front.mode !== 'fall') { // se levanta (o se sienta) sin saltos: las piernas pasan de una postura a otra
        const k = Math.round(entreLlaves(a.levanta, f, 'k') * 40) / 40;
        if (enAlto || k < 1) {
          pose.front.mode = 'sit';
          pose.front.levanta = k;
        }
      }
      if ((enAlto || pose.front.levanta !== undefined) && a.asiento) {
        pose.front.asiento = (a.asiento * (1 + BUILD[build].torso + BUILD[build].legs)) / alto;
        pose.front.reloj = Math.round((f / fps) * 100) / 100;
      }
      const d = cam.position.distanceTo(new THREE.Vector3(x, alto * 0.8, z));
      const size = tier(d);
      const blink = d < 25 ? parpadeoCara(f, semilla * 13 + ficha.n * 7, caras) : 0;
      // el sudor no es un globo: son gotas que le resbalan por la cara (petición del 21-12-2026)
      const sudor = a.globo === 'sudor' ? Math.max(0, Math.round(((f - (a.globoF ?? t.a + 4)) / fps) * 1000) / 1000) : 0;
      const conSudor = sudor > 0 ? { sweat: sudor } : {};
      let ks = a.escala ?? 1;
      let y = pose.lift + suelo;
      let px = x + right.x * pose.dx;
      let pz = z + right.z * pose.dx;
      if (a.brota) { // sale de un punto creciendo: rápido al principio, se pasa un 12 % y vuelve
        const b = a.brota;
        const kb = Math.max(0, Math.min(1, (f - (a.desde ?? t.a)) / b.d));
        const pos = 1 - (1 - kb) ** 3;
        const c = 1.9;
        const tam = kb >= 1 ? 1 : 1 + (c + 1) * (kb - 1) ** 3 + c * (kb - 1) ** 2;
        const k0 = b.k0 ?? 0.12;
        ks *= k0 + (1 - k0) * tam;
        px = b.x + (px - b.x) * pos;
        y = b.y - 0.9 * ks + (y - (b.y - 0.9 * ks)) * pos;
        pz = b.z + (pz - b.z) * pos;
      }
      let vuelco = pose.roll;
      if (a.subido && G && vaiven) { // va en el columpio: se balancea con él alrededor del eje
        [px, y] = enTorno([px, y, pz], G.eje, vaiven);
        vuelco -= vaiven;
      }
      let encara: number | undefined;
      if (a.delante !== undefined) { // acercado a la cámara y encogido en la misma proporción: se ve igual, pero por delante del banco
        const C = cam.position, kd = (C.z - a.delante) / (C.z - pz);
        px = C.x + (px - C.x) * kd;
        y = C.y + (y - C.y) * kd;
        pz = a.delante;
        ks *= kd;
        encara = 0;
      }
      // objetos de una mano (van con el dibujo, no son un cuadro a dos manos)
      const objeto: Objeto | undefined = EN_MANO.has(lleva) ? (lleva as Objeto) : undefined;
      const conObjeto = objeto ? { objeto, reloj: Math.round((f / fps) * 1000) / 1000 } : {};
      if (objeto) lleva = 'nada';
      // sentado en el suelo la cabeza queda más baja: las estrellas del mareo le salían medio metro por encima
      const bajo = (accion === 'sentado' || accion === 'sentado_cruzar' || accion === 'sentado_musica' || accion === 'sentado_viva') && !a.asiento ? (1.2 + BUILD[build].torso) / (1 + BUILD[build].torso + BUILD[build].legs) : 1;
      const enP = pose.front, colgado = enP.mode === 'sit' && enP.asiento ? enP.asiento : 0, B = BUILD[build];
      donde.set(a.personaje, { x: px, z: pz, y, alto: alto * ks * bajo, roll: vuelco, escala: ks, encara, cabeza: [semilla, build, enP.facing ?? 0], cresta: (colgado ? colgado - 0.05 : enP.mode === 'sit' ? 0.2 : B.legs) + B.torso + 0.5 });
      if (pose.perfil) {
        const opts = { ...pose.side, light, seed: semilla, blink, ...conSudor, ...conObjeto };
        puestos.push({ key: `S|${sig}|${JSON.stringify(opts)}`, draw: (pen) => bodySide(pen, o, opts), x: px, y, z: pz, mirror: dir < 0, roll: vuelco, size, escala: ks, encara });
      } else {
        const opts: FrontOpts = { ...pose.front, light, seed: semilla, blink, ...conSudor, ...conObjeto, ...(lleva !== 'nada' ? { prop: lleva === 'cuadro' ? ('painting' as const) : lleva === 'carta' ? ('letter' as const) : lleva === 'fusil_mano' ? ('rifle_offer' as const) : ('painting_hidden' as const) } : {}) };
        if ((accion === 'alzar' || accion === 'atrapado' || accion === 'empujar') && a.manos) opts.arms = manosArriba(a.manos, f, { x: px, y, z: pz, escala: ks, encara }, cam, opts.arms as { l: ArmAngles; r: ArmAngles });
        puestos.push({ key: `F|${sig}|${JSON.stringify(opts)}`, draw: (pen) => bodyFront(pen, o, opts), x: px, y, z: pz, mirror: false, roll: vuelco, size, escala: ks, encara, deLaMano: accion === 'corro' });
        if (accion === 'corro') corro.push({ i: puestos.length - 1, r: orb ? orb.r : 0, opts, rehacer: () => ({ key: `F|${sig}|${JSON.stringify(opts)}`, draw: (pen: Pen) => bodyFront(pen, o, opts) }) });
      }
      // sombra de contacto (blob de la skill) bajo los pies, salvo en el aire o tumbado
      if (o.ghost) {
        // resplandor azulado que sigue su contorno y late despacio. Antes era un óvalo de 2,5 m que blanqueaba lo de detrás:
        // el reloj, los rótulos, los altavoces y medio túnel (22-12-2026)
        const hx = px - cam.position.x;
        const hz = pz - cam.position.z;
        const hl = Math.hypot(hx, hz) || 1;
        const au = Math.round((a.aura ?? 1) * (0.86 + 0.14 * Math.sin((f / fps) * 3.1 + semilla)) * 40) / 40;
        const yo = puestos[puestos.length - 1];
        if (au > 0 && (t.actores.length < 9 || a === t.actores[0]))
          st.fx.push({
            key: `luz|${au}|${yo.mirror}|${yo.key}`, cw: RESPLANDOR.cw, ch: RESPLANDOR.ch, draw: (pen) => fxResplandor(pen, yo.draw, yo.mirror, au),
            x: px + (hx / hl) * 0.06, y: y + RESPLANDOR.y * ks, z: pz + (hz / hl) * 0.06, w: RESPLANDOR.w * ks, h: RESPLANDOR.h * ks, soft: true,
          });
        if (d < 60) blob(st, sun, px, suelo, pz, (0.62 * alto * ks) / 1.68, 0.55, false);
      } else if (!SIN_CONTACTO.includes(a.accion) && a.delante === undefined && d < 60) blob(st, sun, px, suelo, pz, (alto * ks) / 1.68, 1, !suelo);
      // globo de emoción
      if (a.globo && a.globo !== 'ninguno' && a.globo !== 'sudor') {
        const gf = a.globoF ?? t.a + 4;
        const k0 = (f - gf) / (0.25 * fps);
        if (k0 > 0) {
          const pop = Math.min(1, k0);
          const s = (pop < 1 ? 1.25 - 0.25 * pop : 1) * pop;
          const w = 0.42 * s;
          const side = pose.perfil ? dir : a.mira || 1;
          st.fx.push({ key: `globo|${a.globo}`, cw: 256, ch: 256, draw: dibujoGlobo(a.globo), x: px + right.x * 0.2 * side, y: y + alto * ks * 1.08 + Math.sin((f / fps) * 3 + semilla) * 0.03, z: pz + right.z * 0.2 * side, w, h: w });
        }
      }
    }

    if (corro.length > 1) {
      manosEnCorro(corro.sort((a, b) => a.r - b.r), puestos, cam);
      for (const c of corro) Object.assign(puestos[c.i], c.rehacer());
    }

    // ---- efectos 2D de la skill (impacto, polvo, estrellas, chapuzón) ----
    for (const ef of t.efectos ?? []) {
      const k = f - ef.f;
      if (ef.tipo === 'peluca') { // la peluca de alguien vuela en parábola dando vueltas sobre su centro
        const de = this.fichas.get(ef.de ?? ''), w0 = ef.pos ?? (ef.de && donde.get(ef.de) ? [donde.get(ef.de)!.x, donde.get(ef.de)!.y + 1.32, donde.get(ef.de)!.z] : undefined);
        if (!de || !w0 || k < 0) continue;
        const v = ef.vel ?? [0.6, 3.2, 0.3], s0 = k / fps, ks = ef.tam ?? 1, suelo = 0.2 * ks;
        const s = Math.min(s0, (v[1] + Math.sqrt(v[1] * v[1] + 13 * Math.max(0, w0[1] - suelo))) / 6.5), q = w0[1] + v[1] * s - 3.25 * s * s;
        const giro = (v[0] >= 0 ? 1 : -1) * s * (4.4 + 1.3 * ((ef.sem ?? 0) % 3)), x = w0[0] + v[0] * s, z = w0[2] + v[2] * s + (k < 1 ? (v[2] < 0 ? -0.04 : 0.04) : 0); // el primer cuadro, separada de la cabeza: en el mismo plano, la cara salía a puntitos
        const pv = (975 - 420) * SU * ks, encara = Math.atan2(cam.position.x - x, cam.position.z - z), [sg, cg] = [Math.sin(giro), Math.cos(giro)];
        puestos.push({ key: `W|${de.sig}|${light}`, draw: (pen) => pelucaVolando(pen, de.p.outfit, light), x: x - Math.cos(encara) * sg * pv, y: q - cg * pv, z: z + Math.sin(encara) * sg * pv, mirror: false, roll: giro, size: tier(cam.position.distanceTo(new THREE.Vector3(x, q, z))), escala: ks, encara });
        continue;
      }
      if (ef.tipo === 'sombrero') { // salta de la cabeza y vuelve a caer en ella (o en `fin`, y allí se queda)
        const de = this.fichas.get(ef.de ?? ''), w0 = donde.get(ef.de ?? '');
        if (!de || !w0?.cabeza || k < 0 || (!ef.fin && k >= durSombrero(ef, fps))) continue;
        const [sem, build, cara] = w0.cabeza, H = headBlob(sem, BUILD[build].a, cara), ks = w0.escala ?? 1, r0 = w0.roll ?? 0;
        const encara = w0.encara ?? Math.atan2(cam.position.x - w0.x, cam.position.z - w0.z), d2: V3 = [Math.cos(encara), 0, -Math.sin(encara)];
        const h = ((w0.cresta ?? 3) * 2 * H.b + 1.05 * H.b) * SU * ks, pv = (975 - 300) * SU * ks; // centro del sombrero sobre los pies, y dentro de su dibujo
        const c0: V3 = [w0.x + d2[0] * h * Math.sin(r0), w0.y + h * Math.cos(r0), w0.z + d2[2] * h * Math.sin(r0)], c1 = ef.fin ?? c0;
        const T = durSombrero(ef, fps, c0[1] - c1[1]) / fps, s = Math.min(k / fps, T), q = s / T, v = ef.vel?.[1] ?? 2.6;
        const giro = r0 + (ef.vueltas ?? 1) * 2 * Math.PI * q, [sg, cg] = [Math.sin(giro), Math.cos(giro)];
        const c: V3 = [c0[0] + (c1[0] - c0[0]) * q, c0[1] + v * s - (G_SOMBRERO / 2) * s * s, c0[2] + (c1[2] - c0[2]) * q];
        const ad = ef.fin ? 0 : 0.012; // un pelo por delante de la cabeza: en el mismo plano salía a puntitos
        puestos.push({ key: `H|${de.sig}|${sem}|${build}|${cara}|${light}`, draw: (pen) => sombreroVolando(pen, de.p.outfit, light, H, cara), x: c[0] - d2[0] * sg * pv + Math.sin(encara) * ad, y: c[1] - cg * pv, z: c[2] - d2[2] * sg * pv + Math.cos(encara) * ad, mirror: false, roll: giro, size: tier(cam.position.distanceTo(new THREE.Vector3(...c)) / ks), escala: ks, encara });
        continue;
      }
      const D = EFECTOS[ef.tipo];
      if (k < 0 || k >= D.dur) continue;
      const w0 = ef.personaje ? donde.get(ef.personaje) : undefined;
      const base = w0 ? [w0.x, w0.y, w0.z] : ef.pos;
      if (!base) continue;
      const alto = w0?.alto ?? 1.68;
      const u = D.loop ? (k / D.dur) * 3 % 1 : k / D.dur;
      // 120 pasos: con 12 el efecto avanzaba a saltos de casi 2 cuadros
      const q = Math.round(u * 120) / 120;
      // un poco delante del personaje (hacia la cámara) para que no lo tape su propia tarjeta
      const hacia = new THREE.Vector3(cam.position.x - base[0], 0, cam.position.z - base[2]).normalize().multiplyScalar(0.12);
      // con velocidad: la nube sale con fuerza y se frena; el cascote hace su parábola y se queda en el suelo
      const v = ef.vel ?? [0, 0, 0], w = ef.tam ?? D.w, sem = ef.sem ?? 0;
      let s = k / fps, sube = 0;
      if (D.cae) {
        s = Math.min(s, (v[1] + Math.sqrt(v[1] * v[1] + 19.6 * Math.max(0, base[1] - 0.05))) / 9.8);
        sube = v[1] * s - 4.9 * s * s;
      } else {
        s = (1 - Math.exp(-5 * s)) / 5;
        sube = v[1] * s;
      }
      st.fx.push({
        key: `ef|${ef.tipo}|${sem}|${q}`, cw: D.cw, ch: D.ch, draw: (pen) => D.draw(pen, q, sem),
        x: base[0] + hacia.x + v[0] * s, y: base[1] + alto * D.yk + (D.y0 ?? 0) * (ef.tam ? w / D.w : 1) + sube, z: base[2] + hacia.z + v[2] * s, w, h: (w * D.ch) / D.cw, soft: D.soft, tapa: D.tapa,
      });
    }

    if (this.revision) {
      this.revision.mirar(t.id, f, M.scene, cam, puestos);
      return;
    }

    // ---- enlazar tarjetas (pool por capa: durante el fundido las dos tomas no se pisan las texturas) ----
    const pool = this.pools[capa] ?? this.pools[0];
    puestos.forEach((pl, i) => {
      while (esc.actores.length <= i) esc.actores.push(new Actor(M.cast));
      const c = esc.actores[i];
      c.ancha(!!pl.ancha);
      c.r = pideTarjeta(pool, pl.key, pl.size, pl.draw, !!pl.ancha);
      c.mesh.visible = true;
      c.mesh.castShadow = L.actorShadow !== false;
      c.mesh.position.set(pl.x, pl.y, pl.z);
      c.mesh.rotation.set(0, pl.encara ?? Math.atan2(cam.position.x - pl.x, cam.position.z - pl.z), -pl.roll);
      const ks = pl.escala ?? 1;
      c.mesh.scale.set((pl.mirror ? -1 : 1) * ks, ks, 1);
    });
    for (let i = puestos.length; i < esc.actores.length; i++) esc.actores[i].mesh.visible = false;
    let fi = 0;
    for (const q of st.fx) {
      while (esc.fxs.length <= fi) esc.fxs.push(new Fx(M.cast));
      const e = esc.fxs[fi++];
      e.r = pool.req(q.key, q.cw, q.ch, 1, q.draw);
      e.use(!!q.soft, !!q.tapa);
      e.mesh.visible = true;
      e.mesh.position.set(q.x, q.y, q.z);
      if (q.flat) e.mesh.rotation.set(-Math.PI / 2, 0, q.rot ?? 0);
      else {
        e.mesh.rotation.order = 'YXZ';
        e.mesh.rotation.set(0, Math.atan2(cam.position.x - q.x, cam.position.z - q.z), 0);
      }
      e.mesh.scale.set(q.w, q.h, 1);
    }
    for (let i = fi; i < esc.fxs.length; i++) esc.fxs[i].mesh.visible = false;
    pool.flush();
    for (let i = 0; i < puestos.length; i++) {
      const { r, mesh } = esc.actores[i];
      esc.actores[i].bind();
      if (!r?.cara) continue;
      const [x, y, ha, hb] = r.cara;
      mesh.updateMatrixWorld();
      const c = new THREE.Vector3(x, y, 0).applyMatrix4(mesh.matrixWorld);
      const e = new THREE.Vector3(x, y + 2 * Math.max(ha, hb), 0).applyMatrix4(mesh.matrixWorld);
      if (c.clone().sub(cam.position).dot(fwd) < cam.near) continue;
      c.project(cam);
      e.project(cam);
      this.cabezas.push([((c.x + 1) / 2) * this.W, ((1 - c.y) / 2) * this.H, Math.hypot(((e.x - c.x) / 2) * this.W, ((e.y - c.y) / 2) * this.H)]);
    }
    for (let i = 0; i < fi; i++) esc.fxs[i].bind();

    // ---- cadena de la skill ----
    // Zona nítida automática: del personaje más cercano al más lejano de la toma (como mucho 4,5 m de fondo) y lo que pida
    // `dof.nitido`. Antes se enfocaba un punto fijo y, si un retoque movía a los personajes, salían desenfocados.
    const prof = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z).sub(cam.position).dot(fwd);
    let cerca = prof(foco.x, foco.y, foco.z), lejos = cerca;
    if (!cf.enfoque) {
      const D = puestos.map((q) => prof(q.x, foco.y, q.z)).filter((d) => d > 0.6);
      if (D.length) {
        cerca = Math.min(...D);
        lejos = Math.max(...D.filter((d) => d <= cerca + 4.5));
      }
      for (const n of t.dof.nitido ?? []) {
        const d = prof(...n);
        cerca = Math.min(cerca, d);
        lejos = Math.max(lejos, d);
      }
    }
    const gr = GRADE_OF[luz];
    this.cadena.render(M.scene, { cInf: t.dof.cInf, focus: Math.max(0.5, cerca), focusFar: Math.max(0.5, lejos), grade: gr.light, gradeAmount: gr.amount, sub: this.sub });
  }

  /** cifra importante: discreta, arriba del cuadro, sin caja (Marks de Alex.tsx: y 300 de 1920, 88 px + 42 px) */
  private cifra(t: Toma, f: number, alpha: number, sigue = false) {
    const c = t.cifra;
    if (!c || f < c.f) return;
    const pop = smooth((f - c.f) / 6);
    const out = sigue ? 1 : 1 - smooth((f - (t.b - 6)) / 6); // si la toma siguiente lleva la misma cifra, no se apaga en el corte
    if (pop <= 0 || out <= 0) return;
    const g = this.ctx;
    const k = this.H / 1920;
    g.save();
    g.globalAlpha = pop * out * alpha;
    g.translate(this.W / 2, 300 * k);
    g.scale(k * (0.85 + 0.15 * pop), k * (0.85 + 0.15 * pop));
    g.textAlign = 'center';
    g.textBaseline = 'alphabetic';
    g.lineJoin = 'round';
    g.font = `900 88px "Arial Rounded MT Bold", "Nunito", "Arial Black", Arial, sans-serif`;
    // textos largos («APRENDIZ DE VENDEDOR»): se encogen para dejar margen a los lados (como mucho 86 % del ancho)
    const ancho = g.measureText(c.texto).width + 16;
    if (ancho > 1080 * 0.86) g.font = `900 ${Math.floor((88 * 1080 * 0.86) / ancho)}px "Arial Rounded MT Bold", "Nunito", "Arial Black", Arial, sans-serif`;
    g.lineWidth = 16;
    g.strokeStyle = '#1a1010';
    g.strokeText(c.texto, 0, 0);
    g.fillStyle = '#ffd84a';
    g.fillText(c.texto, 0, 0);
    if (c.sub) {
      g.font = `800 42px "Arial Rounded MT Bold", "Nunito", "Arial Black", Arial, sans-serif`;
      g.lineWidth = 14;
      g.strokeText(c.sub, 0, 52);
      g.fillStyle = '#ffffff';
      g.fillText(c.sub, 0, 52);
    }
    g.restore();
  }

  dispose() {
    for (const e of this.escenarios.values()) e.mundo.dispose();
    this.escenarios.clear();
    this.inserto?.dispose();
    this.cadena.dispose();
    this.gl.dispose();
  }
}
