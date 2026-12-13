// Compositor principal: escenario 3D (Three.js) + personajes 2D + efectos + subtítulos.
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import type { Action, CharacterDef, ColorGrade, Project, Scene, SceneActor, SceneEnv } from '../types';
import { clamp, ease, lerp, noise1, seedFrom } from '../util/math';
import { applyCamera, computeCamera, DOF_SHOT, evalKeys, type CamState, type Focus } from './camera';
import { computePose } from './poses';
import { buildSet, isExterior, lightningFlash, setKey, type BuiltSet } from './sets/sets';
import { tex } from './sets/textures';
import { blinkAt, drawStickman } from './stickman';
import { buildSubtitleTrack, drawSubtitles, drawTitle, type SubChunk } from './subtitles';
import { buildTimeline, sceneAt, TRANSITION_DUR, type TimedScene, type Timeline } from './timeline';
import { composeTransition } from './transitions';
import { drawFlash, drawVfx, shakeAmount } from './vfx';

export interface Envelope {
  rate: number;
  data: Float32Array;
}

export interface RenderAssets {
  images: Map<string, ImageBitmap | HTMLImageElement>;
  envelopes: Map<string, Envelope>;
}

export const CHAR_H = 1.75;
const STAGE_X = 1.0;
const STAGE_Z = 2.4;

type C2D = CanvasRenderingContext2D;

function canvas(w: number, h: number) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

const GRADE_FILTER: Record<ColorGrade, string> = {
  brillante: 'brightness(1.05) saturate(1.2) contrast(1.05)',
  cine: 'contrast(1.08) saturate(1.06)',
  calido: 'sepia(0.16) saturate(1.12) contrast(1.05)',
  frio: 'saturate(0.88) hue-rotate(-6deg) contrast(1.06) brightness(1.02)',
  noir: 'grayscale(1) contrast(1.35) brightness(0.96)',
  vivo: 'saturate(1.35) contrast(1.1)',
  retro: 'sepia(0.38) saturate(0.85) contrast(1.12)',
  ninguno: 'none',
};

/**
 * Aspecto común a todo el vídeo: cada escenario se mide una vez desde un encuadre estándar y se
 * corrige su exposición y su balance de blancos para que todas las escenas compartan brillo y
 * temperatura de color (la noche y el atardecer conservan su ambiente, pero sin quedar apagados).
 */
interface Calib {
  key: string;
  exp: number;
  gains: [number, number, number];
  /** Medidas tras corregir (para pruebas): luminancia media y relación R/B. */
  L: number;
  rb: number;
}

/** Brillo medio (0-255) y relación rojo/azul a los que se lleva cada tipo de escenario. */
export function lookTarget(env: SceneEnv, warmth: number): { L: number; rb: number } {
  const night = env.time === 'noche';
  const evening = env.time === 'atardecer';
  let L = night ? 84 : evening ? 108 : 118;
  // lugares oscuros por naturaleza: más oscuros que el día, pero nunca negros
  if (env.preset === 'cueva' || env.preset === 'espacio' || env.preset === 'escenario') L = Math.min(L, 80);
  // lugares claros por naturaleza (nieve, arena, plató blanco): algo más luminosos
  if (!night && (env.preset === 'montana' || env.preset === 'estudio' || env.preset === 'playa' || env.preset === 'desierto')) L += 14;
  let rb = evening ? 1.32 : night ? 0.8 : 1.06;
  rb *= 1 + clamp(warmth, -1, 1) * 0.22;
  return { L, rb };
}

export interface ActorFrame {
  actor: SceneActor;
  def: CharacterDef;
  x: number;
  z: number;
  dropY: number;
  scale: number;
  alpha: number;
  facing: 1 | -1;
  action: Action;
  height: number;
  seed: number;
  /** Posición final (en reposo) en el mundo: la que usa la cámara para encuadrar. */
  restX: number;
}

export interface FrameInfo {
  scene: number;
  lt: number;
  pos: THREE.Vector3;
  target: THREE.Vector3;
  fov: number;
  finite: boolean;
  /** Posición en pantalla (−1..1) de la cabeza y del cuerpo de cada personaje. */
  actors: { id: string; headX: number; headY: number; L: number; R: number; behind: boolean; alpha: number; focused: boolean }[];
}

export class StudioRenderer {
  W: number;
  H: number;
  readonly out: HTMLCanvasElement;
  private outCtx: C2D;
  private gl: THREE.WebGLRenderer;
  private glW = 0;
  private glH = 0;
  private camera = new THREE.PerspectiveCamera(50, 9 / 16, 0.05, 1200);
  private composer: EffectComposer | null = null;
  private renderPass: RenderPass | null = null;
  private bloom: UnrealBloomPass | null = null;
  private sets = new Map<string, BuiltSet>();
  private setOrder: string[] = [];
  private frameC: HTMLCanvasElement;
  private frameCtx: C2D;
  private bufA: HTMLCanvasElement;
  private bufB: HTMLCanvasElement;
  private charC: HTMLCanvasElement;
  private charCtx: C2D;
  private grain: HTMLCanvasElement[] = [];
  private shadowPools = new WeakMap<BuiltSet, THREE.Mesh[]>();
  private calibs = new WeakMap<BuiltSet, Calib>();
  private probe = canvas(18, 32);
  project: Project | null = null;
  timeline: Timeline = { scenes: [], total: 0.1 };
  track: SubChunk[] = [];
  assets: RenderAssets = { images: new Map(), envelopes: new Map() };
  quality: number; // 0 rápida, 1 media, 2 alta
  renderScale: number;
  disposed = false;

  constructor(out: HTMLCanvasElement, opts: { quality?: number; renderScale?: number } = {}) {
    this.out = out;
    this.W = out.width;
    this.H = out.height;
    this.outCtx = out.getContext('2d', { alpha: false })!;
    this.quality = opts.quality ?? 1;
    this.renderScale = opts.renderScale ?? 1;
    const glCanvas = document.createElement('canvas');
    this.gl = new THREE.WebGLRenderer({ canvas: glCanvas, antialias: true, alpha: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
    this.gl.setPixelRatio(1);
    this.gl.toneMapping = THREE.ACESFilmicToneMapping;
    this.gl.outputColorSpace = THREE.SRGBColorSpace;
    this.gl.shadowMap.enabled = true;
    this.gl.shadowMap.type = THREE.PCFShadowMap;
    this.frameC = canvas(this.W, this.H);
    this.frameCtx = this.frameC.getContext('2d')!;
    this.bufA = canvas(this.W, this.H);
    this.bufB = canvas(this.W, this.H);
    this.charC = canvas(this.W, this.H);
    this.charCtx = this.charC.getContext('2d')!;
    this.resizeGL();
    for (let i = 0; i < 4; i++) this.grain.push(makeGrain(256, i));
  }

  get glCanvas() {
    return this.gl.domElement;
  }

  setSize(W: number, H: number) {
    if (W === this.W && H === this.H) return;
    this.W = this.out.width = W;
    this.H = this.out.height = H;
    for (const c of [this.frameC, this.bufA, this.bufB, this.charC]) {
      c.width = W;
      c.height = H;
    }
    this.resizeGL();
  }

  private resizeGL() {
    // Algunos móviles no admiten lienzos 3D de 3840 px: se reduce solo lo necesario
    const g = this.gl.getContext();
    const vp = g.getParameter(g.MAX_VIEWPORT_DIMS) as Int32Array | null;
    const maxSide = Math.min(g.getParameter(g.MAX_RENDERBUFFER_SIZE) as number, vp ? vp[0] : 4096, vp ? vp[1] : 4096) || 4096;
    const fit = Math.min(1, maxSide / Math.max(this.W * this.renderScale, this.H * this.renderScale));
    const w = Math.max(2, Math.round(this.W * this.renderScale * fit));
    const h = Math.max(2, Math.round(this.H * this.renderScale * fit));
    if (w === this.glW && h === this.glH) return;
    this.glW = w;
    this.glH = h;
    this.gl.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    if (this.composer) {
      this.composer.setSize(w, h);
      this.bloom?.setSize(w, h);
    }
  }

  private ensureComposer(on: boolean) {
    if (!on) return null;
    if (!this.composer) {
      this.composer = new EffectComposer(this.gl);
      this.renderPass = new RenderPass(new THREE.Scene(), this.camera);
      this.composer.addPass(this.renderPass);
      this.bloom = new UnrealBloomPass(new THREE.Vector2(this.glW, this.glH), 0.32, 0.5, 1.0);
      this.composer.addPass(this.bloom);
      this.composer.addPass(new OutputPass());
      this.composer.setSize(this.glW, this.glH);
    }
    return this.composer;
  }

  setProject(p: Project, assets?: Partial<RenderAssets>) {
    this.project = p;
    if (assets?.images) this.assets.images = assets.images;
    if (assets?.envelopes) this.assets.envelopes = assets.envelopes;
    this.timeline = buildTimeline(p);
    this.track = buildSubtitleTrack(this.timeline, p.settings);
    // descartar escenarios que ya no se usan
    const used = new Set(p.scenes.map((s) => setKey(s.env, this.quality)));
    for (const [k, set] of this.sets) {
      if (!used.has(k)) {
        set.dispose();
        this.sets.delete(k);
        this.setOrder = this.setOrder.filter((x) => x !== k);
      }
    }
  }

  private getSet(scene: Scene): BuiltSet {
    const k = setKey(scene.env, this.quality);
    let s = this.sets.get(k);
    if (!s) {
      const img = scene.env.imageId ? this.assets.images.get(scene.env.imageId) : null;
      s = buildSet(this.gl, scene.env, this.quality, img ?? null);
      this.sets.set(k, s);
      this.setOrder.push(k);
      const limit = this.quality >= 2 ? 4 : 6;
      while (this.setOrder.length > limit) {
        const old = this.setOrder.shift()!;
        if (old === k) continue;
        this.sets.get(old)?.dispose();
        this.sets.delete(old);
      }
    } else {
      this.setOrder = this.setOrder.filter((x) => x !== k);
      this.setOrder.push(k);
    }
    return s;
  }

  /**
   * Mide el escenario desde un encuadre estándar (sin personajes) y calcula la corrección de
   * exposición y de balance de blancos que lo lleva al aspecto común del vídeo. Se hace una vez por
   * escenario; el resultado no depende de la cámara de la escena, así que vista previa y vídeo
   * exportado coinciden.
   */
  private calibrate(set: BuiltSet, env: SceneEnv): Calib {
    const look = this.project!.settings.look;
    const match = look.matchScenes !== false && env.preset !== 'imagen';
    const warmth = look.warmth ?? 0.15;
    const key = `${match ? 1 : 0}|${warmth.toFixed(2)}|${this.glW}x${this.glH}`;
    const prev = this.calibs.get(set);
    if (prev && prev.key === key) return prev;
    const res: Calib = { key, exp: 1, gains: [1, 1, 1], L: 0, rb: 1 };
    if (!match) {
      this.calibs.set(set, res);
      return res;
    }
    const target = lookTarget(env, warmth);
    const cam = this.camera;
    const saved = { pos: cam.position.clone(), quat: cam.quaternion.clone(), fov: cam.fov };
    // dos encuadres estándar del centro del escenario: plano americano y plano medio (más suelo)
    const views: [number, number, number, number, number, number][] = [
      [0, 1.55, 5.4, 0, 1.05, -0.8],
      [0.4, 1.25, 3.4, 0, 0.95, -0.8],
    ];
    cam.fov = 50;
    cam.up.set(0, 1, 0);
    set.update(0);
    const pc = this.probe.getContext('2d', { willReadFrequently: true })!;
    // se mide con la misma cadena que el vídeo (bloom incluido): las ventanas y farolas iluminadas
    // de noche suman mucho brillo y sin el bloom la corrección se pasaba
    const composer = this.ensureComposer(look.bloom && this.quality >= 1);
    if (composer && this.renderPass && this.bloom) {
      this.bloom.threshold = set.bloom.threshold;
      this.bloom.strength = set.bloom.strength;
      this.renderPass.scene = set.scene;
      this.renderPass.camera = cam;
    }
    const measure = (exp: number) => {
      this.gl.toneMappingExposure = set.exposure * exp;
      let r = 0;
      let g = 0;
      let b = 0;
      let n = 0;
      for (const v of views) {
        cam.position.set(v[0], v[1], v[2]);
        cam.lookAt(v[3], v[4], v[5]);
        cam.updateProjectionMatrix();
        cam.updateMatrixWorld();
        if (composer) composer.render();
        else this.gl.render(set.scene, cam);
        pc.clearRect(0, 0, this.probe.width, this.probe.height);
        pc.drawImage(this.gl.domElement, 0, 0, this.probe.width, this.probe.height);
        const d = pc.getImageData(0, 0, this.probe.width, this.probe.height).data;
        for (let i = 0; i < d.length; i += 4) {
          r += d[i];
          g += d[i + 1];
          b += d[i + 2];
        }
        n += d.length / 4;
      }
      return { r: r / n, g: g / n, b: b / n };
    };
    const lum = (c: { r: number; g: number; b: number }, gn: [number, number, number]) => 0.2126 * c.r * gn[0] + 0.7152 * c.g * gn[1] + 0.0722 * c.b * gn[2];
    let exp = 1;
    let gains: [number, number, number] = [1, 1, 1];
    let m = measure(exp);
    for (let it = 0; it < 4; it++) {
      // balance de blancos parcial: acerca la relación R/B a la del aspecto común
      const rb = (m.r + 1) / (m.b + 1);
      const d = clamp(Math.pow(target.rb / rb, 0.75), 0.72, 1.38);
      const gr = Math.sqrt(d);
      const gb = 1 / Math.sqrt(d);
      const mx = Math.max(gr, 1, gb);
      gains = [gr / mx, 1 / mx, gb / mx];
      const L = lum(m, gains);
      if (Math.abs(L - target.L) < 3) break;
      // exposición: la respuesta (ACES + sRGB) no es lineal, se corrige con una potencia
      // de noche se sube menos: más exposición quema las luces y se pierde el ambiente
      exp = clamp(exp * Math.pow(target.L / Math.max(4, L), 1.5), 0.55, env.time === 'noche' ? 1.6 : 2.2);
      m = measure(exp);
    }
    res.exp = exp;
    res.gains = gains;
    res.L = lum(m, gains);
    res.rb = (m.r * gains[0] + 1) / (m.b * gains[2] + 1);
    cam.position.copy(saved.pos);
    cam.quaternion.copy(saved.quat);
    cam.fov = saved.fov;
    cam.updateProjectionMatrix();
    cam.updateMatrixWorld();
    this.calibs.set(set, res);
    return res;
  }

  /** Corrección aplicada a una escena (para pruebas). */
  lookOf(index: number): Calib | null {
    const sc = this.project?.scenes[index];
    if (!sc) return null;
    return this.calibrate(this.getSet(sc), sc.env);
  }

  /** Construye por adelantado los escenarios de todas las escenas (evita tirones). */
  warmup(indices?: number[]) {
    if (!this.project) return;
    const list = indices ?? this.project.scenes.map((_, i) => i);
    for (const i of list) {
      const sc = this.project.scenes[i];
      if (sc) this.getSet(sc);
    }
  }

  invalidateSetsUsingImage(imageId: string) {
    for (const [k, s] of this.sets) {
      if (k.includes(imageId)) {
        s.dispose();
        this.sets.delete(k);
      }
    }
  }

  // ------------------------------------------------------------ actores
  /** En primeros planos con varios personajes se separan un poco (igual durante toda la escena)
   *  para que el vecino quede fuera de plano y no asome cortado por el borde. */
  private spreadFor(ts: TimedScene): number {
    const sc = ts.scene;
    if (sc.actors.length < 2 || (sc.camera.shot !== 'primer_plano' && sc.camera.shot !== 'detalle')) return 1;
    const xs = sc.actors.map((a) => (a.moveToX ?? a.x) * STAGE_X).sort((a, b) => a - b);
    let gap = Infinity;
    for (let i = 1; i < xs.length; i++) gap = Math.min(gap, xs[i] - xs[i - 1]);
    if (!isFinite(gap) || gap < 0.05) return 1;
    const tall = Math.max(...sc.actors.map((a) => this.project!.characters.find((c) => c.id === a.characterId)?.height ?? 1));
    return clamp((1.02 * tall) / gap, 1, 2.2);
  }

  private actorFrames(ts: TimedScene, lt: number): ActorFrame[] {
    const p = this.project!;
    const res: ActorFrame[] = [];
    const spread = this.spreadFor(ts);
    for (const a of ts.scene.actors) {
      const def = p.characters.find((c) => c.id === a.characterId);
      if (!def) continue;
      const seed = seedFrom(def.id) % 1000;
      let x = a.x * STAGE_X * spread;
      const z = -a.depth * STAGE_Z;
      let facing = a.facing;
      let action: Action = a.action;
      let dropY = 0;
      let scale = a.scale;
      let alpha = 1;
      const run = a.action === 'correr';
      const speed = run ? 2.8 : 1.15;
      let from = x;
      let to = a.moveToX !== null ? a.moveToX * STAGE_X * spread : x;
      const restX = to;
      if (a.enter === 'izquierda') from = -2.9;
      if (a.enter === 'derecha') from = 2.9;
      if (from !== to) {
        const d = Math.abs(to - from);
        const tMove = d / speed;
        const k = clamp((lt - 0.05) / tMove);
        x = lerp(from, to, k);
        const moving = k > 0 && k < 1;
        facing = to > from ? 1 : -1;
        if (moving) action = run ? 'correr' : 'caminar';
        else if (k >= 1 && (action === 'caminar' || action === 'correr')) action = 'quieto';
      } else if ((action === 'caminar' || action === 'correr') && a.enter === 'ninguna') {
        x += facing * Math.min(lt * speed * 0.35, 1.0);
      }
      if (a.enter === 'arriba') {
        const k = clamp(lt / 0.45);
        dropY = (1 - ease.inCubic(k)) * 3.2;
        if (k >= 1) dropY = -Math.abs(Math.sin((lt - 0.45) * 14)) * Math.exp(-(lt - 0.45) * 8) * 0.15;
      }
      if (a.enter === 'pop') {
        scale *= ease.outBack(clamp(lt / 0.35));
        alpha = clamp(lt / 0.12);
      }
      void to;
      to = 0;
      res.push({ actor: a, def, x, z, dropY, scale, alpha, facing, action, height: CHAR_H * def.height * a.scale, seed, restX });
    }
    return res;
  }

  /** Punto de enfoque de la cámara. focusId: 'auto' (todos / quien habla) o id de personaje. */
  private focusFor(ts: TimedScene, frames: ActorFrame[], focusId: string): Focus {
    const sc = ts.scene;
    if (!frames.length) return { x: 0, z: -0.8, h: CHAR_H, span: 0 };
    let list = frames;
    const id = focusId === 'auto' ? sc.camera.focus : focusId;
    const close = sc.camera.shot === 'primer_plano' || sc.camera.shot === 'detalle';
    if (id !== 'auto') {
      const f = frames.filter((f) => f.actor.characterId === id);
      if (f.length) list = f;
    } else if (close) {
      const sp = frames.filter((f) => f.actor.speaking);
      list = sp.length ? [sp[0]] : [frames[0]];
    }
    const follow = sc.camera.move === 'seguimiento';
    let x = 0;
    let z = 0;
    let h = 0;
    let minX = Infinity;
    let maxX = -Infinity;
    for (const f of list) {
      const rest = f.restX;
      const fx = follow ? f.x : rest;
      x += fx;
      z += f.z;
      h = Math.max(h, f.height);
      minX = Math.min(minX, rest);
      maxX = Math.max(maxX, rest);
    }
    // ancho mínimo para que quepan todos los enfocados (cuerpo + margen a cada lado)
    const span = list.length > 1 ? maxX - minX + h * 0.55 : 0;
    return { x: x / list.length, z: z / list.length, h, span, ids: list.map((f) => f.actor.characterId) };
  }

  /** Evita personajes "cortados" por el borde: si alguien que no está enfocado queda a medias
   *  en el borde del encuadre, la cámara se desplaza lo justo para dejarlo fuera
   *  (sin sacar del plano a los enfocados). El desplazamiento es continuo: no hay saltos. */
  private edgeCutShift(cs: CamState, frames: ActorFrame[], focusIds: string[]): number {
    if (frames.length < 2 || !focusIds.length) return 0;
    applyCamera(this.camera, cs);
    const v = new THREE.Vector3();
    const box = (f: ActorFrame) => {
      const rx = f.restX;
      const w = f.height * 0.24; // cuerpo + brazos + cabeza
      const y = f.height * 0.72;
      v.set(rx - w, y, f.z).project(this.camera);
      if (v.z > 1) return null;
      const L = v.x;
      v.set(rx + w, y, f.z).project(this.camera);
      const R = v.x;
      if (R - L < 1e-4) return null;
      return { L, R, C: (L + R) / 2, perNdc: (2 * w) / (R - L) };
    };
    let needR = 0; // desplazar la cámara a la derecha (el personaje sale por la izquierda)
    let needL = 0;
    let minL = Infinity;
    let maxR = -Infinity;
    let minC = Infinity;
    let maxC = -Infinity;
    let fPer = 1;
    for (const f of frames) {
      if (f.alpha < 0.05) continue;
      const b = box(f);
      if (!b) continue;
      if (focusIds.includes(f.actor.characterId)) {
        minL = Math.min(minL, b.L);
        maxR = Math.max(maxR, b.R);
        minC = Math.min(minC, b.C);
        maxC = Math.max(maxC, b.C);
        fPer = b.perNdc;
        continue;
      }
      if (b.L < -1 && b.R > -1 && b.R < 1) needR = Math.max(needR, (b.R + 1 + 0.04) * b.perNdc);
      else if (b.R > 1 && b.L < 1 && b.L > -1) needL = Math.max(needL, (1 - b.L + 0.04) * b.perNdc);
    }
    if (!isFinite(minL) || (needR > 0 && needL > 0)) return 0;
    // margen permitido: los enfocados no salen del plano (en primeros planos, su cara sigue centrada)
    if (needR > 0) return Math.min(needR, Math.max(0, (minL + 0.92) * fPer, (minC + 0.15) * fPer));
    if (needL > 0) return -Math.min(needL, Math.max(0, (0.92 - maxR) * fPer, (0.15 - maxC) * fPer));
    return 0;
  }

  private talkLevel(ts: TimedScene, lt: number): number {
    const env = this.assets.envelopes.get(ts.scene.id);
    if (env && ts.hasVoiceAudio) {
      const i = Math.floor((lt - ts.voiceOffset) * env.rate);
      if (i < 0 || i >= env.data.length) return 0;
      const v = (env.data[i] + (env.data[i + 1] ?? 0) * 0.5 + (env.data[i - 1] ?? 0) * 0.5) / 2;
      return clamp(Math.pow(v, 0.7) * 1.25);
    }
    if (lt < ts.speechStart || lt > ts.speechEnd || !ts.scene.text.trim()) return 0;
    return clamp(Math.abs(Math.sin(lt * 15.5)) * 0.75 + noise1(lt * 7) * 0.25);
  }

  // ------------------------------------------------------------ render de una escena
  /** Cámara de una escena en un instante: plano, línea de tiempo (zoom/enfoque) y anti-corte. */
  private cameraFor(ts: TimedScene, lt: number, frames: ActorFrame[]): { cs: CamState; focusIds: string[] } {
    const sc = ts.scene;
    // línea de tiempo de cámara: zoom y enfoque sincronizados con la narración
    const ks = evalKeys(sc.camera.keys, lt, ts.speechStart, ts.speechEnd);
    const f1 = this.focusFor(ts, frames, ks.focus);
    let focus = f1;
    let f0: Focus | null = null;
    const k = ks.focusK;
    if (k < 1 && ks.prevFocus !== ks.focus) {
      f0 = this.focusFor(ts, frames, ks.prevFocus);
      focus = { x: lerp(f0.x, f1.x, k), z: lerp(f0.z, f1.z, k), h: lerp(f0.h, f1.h, k), span: lerp(f0.span, f1.span, k) };
    }
    const shake = shakeAmount(sc.vfx, lt);
    const cs = computeCamera(sc, lt, ts.dur, focus, shake, this.camera.aspect, ks.zoom);
    // anti-corte: durante un cambio de enfoque se mezcla de forma continua (sin saltos)
    const sh1 = this.edgeCutShift(cs, frames, f1.ids ?? []);
    const shift = f0 ? lerp(this.edgeCutShift(cs, frames, f0.ids ?? []), sh1, k) : sh1;
    if (Math.abs(shift) > 1e-4) {
      const right = new THREE.Vector3().setFromMatrixColumn(this.camera.matrixWorld, 0);
      right.y = 0;
      right.normalize();
      cs.pos.addScaledVector(right, shift);
      cs.target.addScaledVector(right, shift);
    }
    return { cs, focusIds: k < 0.5 && f0 ? f0.ids ?? [] : f1.ids ?? [] };
  }

  /**
   * Inspección de un instante (sin dibujar): dónde queda cada personaje en pantalla y la cámara.
   * La usa la revisión automática antes de exportar.
   */
  inspect(t: number): FrameInfo | null {
    if (this.disposed || !this.project || !this.timeline.scenes.length) return null;
    const tl = this.timeline;
    t = clamp(t, 0, tl.total - 1e-4);
    const ts = tl.scenes[sceneAt(tl, t)];
    const lt = t - ts.start;
    const frames = this.actorFrames(ts, lt);
    const { cs, focusIds } = this.cameraFor(ts, lt, frames);
    applyCamera(this.camera, cs);
    const v = new THREE.Vector3();
    const actors = frames.map((f) => {
      const w = f.height * 0.22;
      v.set(f.x, f.dropY + f.height * 0.88, f.z).project(this.camera);
      const behind = v.z > 1;
      const headX = v.x;
      const headY = v.y;
      v.set(f.x - w, f.dropY + f.height * 0.5, f.z).project(this.camera);
      const L = v.x;
      v.set(f.x + w, f.dropY + f.height * 0.5, f.z).project(this.camera);
      const R = v.x;
      return { id: f.actor.characterId, headX, headY, L, R, behind, alpha: f.alpha, focused: focusIds.includes(f.actor.characterId) };
    });
    const ok = [cs.pos.x, cs.pos.y, cs.pos.z, cs.target.x, cs.target.y, cs.target.z, cs.fov].every(Number.isFinite);
    return { scene: ts.index, lt, pos: cs.pos.clone(), target: cs.target.clone(), fov: cs.fov, finite: ok, actors };
  }

  private renderScene(ts: TimedScene, lt: number, target: C2D, globalT: number) {
    const p = this.project!;
    const sc = ts.scene;
    const set = this.getSet(sc);
    const calib = this.calibrate(set, sc.env);
    const frames = this.actorFrames(ts, lt);
    const { cs } = this.cameraFor(ts, lt, frames);
    applyCamera(this.camera, cs);
    set.update(globalT);

    const talk = this.talkLevel(ts, lt);
    const poses = frames.map((f) => {
      const amp = f.actor.speaking ? talk : 0;
      const action = f.actor.speaking && f.action === 'quieto' ? 'hablar' : f.action;
      return computePose(action, globalT + f.seed * 0.37, amp, f.seed, lt);
    });

    // sombras de contacto
    let pool = this.shadowPools.get(set);
    if (!pool) {
      pool = [];
      this.shadowPools.set(set, pool);
    }
    while (pool.length < frames.length) {
      const m = new THREE.Mesh(
        new THREE.PlaneGeometry(1, 1),
        new THREE.MeshBasicMaterial({ map: tex.shadowBlob(), transparent: true, depthWrite: false, opacity: set.shadowOpacity, toneMapped: false }),
      );
      m.rotation.x = -Math.PI / 2;
      m.renderOrder = 2;
      set.scene.add(m);
      pool.push(m);
    }
    pool.forEach((m, i) => {
      const f = frames[i];
      m.visible = !!f && f.alpha > 0.05;
      if (!f) return;
      const pose = poses[i];
      const lying = Math.abs(Math.sin(pose.rot));
      const air = Math.max(0, -pose.y * f.height * 1.2 + f.dropY);
      const s = f.scale * (1 - clamp(air / 3) * 0.6);
      m.scale.set((0.75 + lying * 1.1) * s * (f.height / CHAR_H), 0.32 * s, 1);
      m.position.set(f.x - lying * 0.6 * f.facing * f.height * 0.5, 0.012, f.z);
      (m.material as THREE.MeshBasicMaterial).opacity = set.shadowOpacity * (1 - clamp(air / 3) * 0.7) * f.alpha;
    });

    // render 3D
    const flash = set.lightning ? lightningFlash(globalT) : 0;
    this.gl.toneMappingExposure = set.exposure * calib.exp * (1 + flash * 0.8);
    const composer = this.ensureComposer(p.settings.look.bloom && this.quality >= 1);
    if (composer && this.renderPass) {
      if (this.bloom) {
        this.bloom.threshold = set.bloom.threshold;
        this.bloom.strength = set.bloom.strength;
      }
      this.renderPass.scene = set.scene;
      this.renderPass.camera = this.camera;
      composer.render();
    } else {
      this.gl.render(set.scene, this.camera);
    }

    const W = this.W;
    const H = this.H;
    target.save();
    target.globalCompositeOperation = 'source-over';
    target.globalAlpha = 1;
    target.filter = 'none';
    target.drawImage(this.gl.domElement, 0, 0, W, H);
    const blur = sc.camera.dof * DOF_SHOT[sc.camera.shot] * W * 0.0065;
    if (blur > 0.4) {
      target.filter = `blur(${blur.toFixed(1)}px)`;
      target.drawImage(this.gl.domElement, 0, 0, W, H);
      target.filter = 'none';
    }
    // balance de blancos común (solo al fondo: los personajes conservan siempre sus colores)
    const [gr, gg, gb] = calib.gains;
    if (gr < 0.995 || gg < 0.995 || gb < 0.995) {
      target.globalCompositeOperation = 'multiply';
      target.fillStyle = `rgb(${Math.round(gr * 255)},${Math.round(gg * 255)},${Math.round(gb * 255)})`;
      target.fillRect(0, 0, W, H);
      target.globalCompositeOperation = 'source-over';
    }
    target.restore();

    // personajes 2D proyectados
    const cc = this.charCtx;
    cc.setTransform(1, 0, 0, 1, 0, 0);
    cc.clearRect(0, 0, W, H);
    const order = frames.map((_, i) => i).sort((a, b) => frames[a].z - frames[b].z);
    const v0 = new THREE.Vector3();
    const v1 = new THREE.Vector3();
    for (const i of order) {
      const f = frames[i];
      if (f.alpha <= 0.01 || f.scale <= 0.01) continue;
      v0.set(f.x, f.dropY, f.z).project(this.camera);
      v1.set(f.x, f.dropY + CHAR_H * f.scale, f.z).project(this.camera);
      if (v0.z > 1 || v1.z > 1) continue;
      const fx = (v0.x * 0.5 + 0.5) * W;
      const fy = (-v0.y * 0.5 + 0.5) * H;
      const hx = (v1.x * 0.5 + 0.5) * W;
      const hy = (-v1.y * 0.5 + 0.5) * H;
      const pxH = Math.hypot(hx - fx, hy - fy);
      if (pxH < 3 || pxH > H * 12) continue;
      const ang = Math.atan2(hx - fx, -(hy - fy));
      cc.save();
      cc.translate(fx, fy);
      cc.rotate(ang);
      drawStickman(cc, f.def, 0, 0, pxH, {
        expression: f.actor.expression,
        pose: poses[i],
        facing: f.facing,
        talkOpen: f.actor.speaking ? talk : 0,
        blink: blinkAt(globalT, f.seed),
        emote: f.actor.emote,
        emoteT: lt - 0.15,
        time: globalT,
        alpha: f.alpha,
        style: p.settings.look.charStyle ?? 'cartoon',
      });
      cc.restore();
    }
    const u = W / 1080;
    const tint = set.charTint * (1 + flash * 0.5);
    const filters: string[] = [];
    if (Math.abs(tint - 1) > 0.01) filters.push(`brightness(${tint.toFixed(3)})`);
    if (set.charGlow > 0) filters.push(`drop-shadow(0 0 ${(4 * u).toFixed(1)}px rgba(255,255,255,${(set.charGlow * 0.75).toFixed(2)}))`);
    else if (p.settings.look.sharpenCharacters) filters.push(`drop-shadow(0 ${(3 * u).toFixed(1)}px ${(7 * u).toFixed(1)}px rgba(0,0,0,0.32))`);
    target.save();
    target.filter = filters.length ? filters.join(' ') : 'none';
    target.drawImage(this.charC, 0, 0);
    target.restore();

    // efectos de escena
    drawVfx(target, W, H, sc.vfx, lt, ts.dur, sc.env.weather, isExterior(sc.env.preset) || sc.env.preset === 'imagen');
    if (flash > 0) drawFlash(target, W, H, flash);
  }

  // ------------------------------------------------------------ fotograma completo
  renderFrame(t: number, opts: { subtitles?: boolean } = {}) {
    if (this.disposed || !this.project) return;
    const p = this.project;
    const W = this.W;
    const H = this.H;
    const ctx = this.outCtx;
    const tl = this.timeline;
    if (!tl.scenes.length) {
      ctx.fillStyle = '#0b0b0f';
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#9ca3af';
      ctx.font = `600 ${Math.round(W * 0.045)}px Inter, sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillText('Añade escenas para empezar', W / 2, H / 2);
      return;
    }
    t = clamp(t, 0, tl.total - 1e-4);
    const i = sceneAt(tl, t);
    const ts = tl.scenes[i];
    const lt = t - ts.start;
    const fctx = this.frameCtx;
    fctx.setTransform(1, 0, 0, 1, 0, 0);

    // ¿estamos en una transición?
    let trans: { a: TimedScene; b: TimedScene; p: number } | null = null;
    const next = tl.scenes[i + 1];
    if (next) {
      const d = TRANSITION_DUR[next.scene.transition];
      if (d > 0 && t > next.start - d / 2) trans = { a: ts, b: next, p: (t - (next.start - d / 2)) / d };
    }
    if (!trans && i > 0) {
      const d = TRANSITION_DUR[ts.scene.transition];
      if (d > 0 && lt < d / 2) trans = { a: tl.scenes[i - 1], b: ts, p: (t - (ts.start - d / 2)) / d };
    }

    if (trans) {
      const actx = this.bufA.getContext('2d')!;
      const bctx = this.bufB.getContext('2d')!;
      this.renderScene(trans.a, t - trans.a.start, actx, t);
      this.renderScene(trans.b, Math.max(0, t - trans.b.start), bctx, t);
      fctx.clearRect(0, 0, W, H);
      composeTransition(fctx, this.bufA, this.bufB, trans.b.scene.transition, trans.p, W, H);
    } else {
      this.renderScene(ts, lt, fctx, t);
    }

    // etalonaje
    const look = p.settings.look;
    const bw = ts.scene.vfx.includes('blanco_negro');
    let filter = GRADE_FILTER[look.grade];
    if (bw) filter = (filter === 'none' ? '' : filter + ' ') + 'grayscale(1) contrast(1.2)';
    ctx.save();
    ctx.filter = filter || 'none';
    ctx.drawImage(this.frameC, 0, 0);
    ctx.restore();
    if (look.grade === 'cine') {
      ctx.save();
      ctx.globalCompositeOperation = 'soft-light';
      const g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, 'rgba(0,90,110,0.35)');
      g.addColorStop(0.5, 'rgba(255,150,70,0.18)');
      g.addColorStop(1, 'rgba(0,70,90,0.35)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
    } else if (look.grade === 'frio') {
      ctx.save();
      ctx.globalCompositeOperation = 'soft-light';
      ctx.fillStyle = 'rgba(40,110,200,0.35)';
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
    } else if (look.grade === 'calido') {
      ctx.save();
      ctx.globalCompositeOperation = 'soft-light';
      ctx.fillStyle = 'rgba(255,150,60,0.3)';
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
    }
    if (look.vignette > 0) {
      const g = ctx.createRadialGradient(W / 2, H * 0.48, H * 0.25, W / 2, H * 0.5, H * 0.72);
      g.addColorStop(0, 'rgba(0,0,0,0)');
      g.addColorStop(1, `rgba(0,0,0,${(look.vignette * 0.75).toFixed(3)})`);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
    }
    if (look.grain > 0) {
      const gi = Math.floor(t * 24) % this.grain.length;
      ctx.save();
      ctx.globalCompositeOperation = 'overlay';
      ctx.globalAlpha = look.grain * 0.32 * (look.grade === 'retro' ? 1.6 : 1);
      const pat = ctx.createPattern(this.grain[gi], 'repeat');
      if (pat) {
        const ox = Math.floor(noise1(t * 3) * 128);
        ctx.translate(ox, ox * 0.7);
        ctx.fillStyle = pat;
        ctx.fillRect(-ox, -ox, W + 256, H + 256);
      }
      ctx.restore();
    }
    if (look.letterbox) {
      ctx.fillStyle = '#000';
      ctx.fillRect(0, 0, W, H * 0.055);
      ctx.fillRect(0, H * 0.945, W, H * 0.055);
    }

    // rótulos y subtítulos
    const titleScene = ts.scene.title ? ts : null;
    if (titleScene?.scene.title) drawTitle(ctx, W, H, titleScene.scene.title, lt, ts.dur);
    if (opts.subtitles !== false) drawSubtitles(ctx, W, H, t, this.track, p.settings);
    if (p.settings.watermark.trim()) {
      ctx.save();
      ctx.font = `800 ${Math.round(W * 0.032)}px Montserrat, sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(255,255,255,0.55)';
      ctx.shadowColor = 'rgba(0,0,0,0.6)';
      ctx.shadowBlur = W * 0.008;
      ctx.fillText(p.settings.watermark.trim(), W / 2, H * 0.06);
      ctx.restore();
    }
  }

  /** Renderiza un fotograma de una escena concreta en un canvas pequeño (miniaturas). */
  renderThumb(sceneIndex: number, target: HTMLCanvasElement, at = 0.6) {
    const ts = this.timeline.scenes[sceneIndex];
    if (!ts) return;
    this.renderFrame(ts.start + Math.min(ts.dur * at, Math.max(0, ts.dur - 0.05)), { subtitles: false });
    const tctx = target.getContext('2d')!;
    tctx.drawImage(this.out, 0, 0, target.width, target.height);
  }

  dispose() {
    this.disposed = true;
    for (const s of this.sets.values()) s.dispose();
    this.sets.clear();
    this.composer?.dispose();
    this.gl.dispose();
    this.gl.forceContextLoss();
  }
}

function makeGrain(s: number, seed: number) {
  const c = canvas(s, s);
  const x = c.getContext('2d')!;
  const img = x.createImageData(s, s);
  let a = seed * 9301 + 49297;
  for (let i = 0; i < s * s; i++) {
    a = (a * 1103515245 + 12345) & 0x7fffffff;
    const v = 128 + ((a >> 8) % 120) - 60;
    img.data[i * 4] = img.data[i * 4 + 1] = img.data[i * 4 + 2] = v;
    img.data[i * 4 + 3] = 255;
  }
  x.putImageData(img, 0, 0);
  return c;
}

export async function ensureFonts() {
  const fonts = ['900 40px Montserrat', '800 40px Montserrat', '400 40px Anton', '400 40px Bangers', '800 40px Inter', '600 20px Inter'];
  try {
    await Promise.all(fonts.map((f) => document.fonts.load(f, 'ÁÉÍÓÚÑ¿?¡! abc')));
  } catch {
    /* sin API de fuentes */
  }
}
