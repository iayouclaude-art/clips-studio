// Motor de la skill «shorts-animados-3d» dentro de Clips Studio.
//
// La skill dibuja cada short con un world.ts y un story.ts escritos a mano. Aquí esas dos piezas salen solas del
// proyecto: el escenario es uno de los 21 de la app convertido al aspecto de la skill (mundo.ts), los personajes son
// tarjetas planas iluminadas dentro del 3D con el dibujo de la skill (toon.ts + troop.ts + cardshade.ts), la cámara es
// la de la app (sincronizada con la voz) con la gramática de la skill encima (nunca se queda quieta, desenfoque por
// tipo de plano) y todo pasa por la cadena de la skill (post.ts: tinta → desenfoque → bloom → tono → color).
import * as THREE from 'three';
import type { Action, Emote, Project, Scene } from '../types';
import type { ActorFrame } from '../engine/renderer';
import type { CamState } from '../engine/camera';
import { applyCamera } from '../engine/camera';
import { computePose } from '../engine/poses';
import { blinkAt } from '../engine/stickman';
import { isExterior, lightningFlash, type BuiltSet } from '../engine/sets/sets';
import type { TimedScene } from '../engine/timeline';
import { drawFlash, drawVfx } from '../engine/vfx';
import { clamp } from '../util/math';
import { bodyFront, bodySide, fxNote, INK, type Pen } from './skill/toon';
import { BODY, Fx, Pool, blob, light2D, tier, type Stage } from './skill/troop';
import { cardShade, CARD_K } from './skill/cardshade';
import { NOINK } from './skill/ink';
import { castFor, DRAWN_HEIGHT, skillPose } from './reparto';
import { GRADE_OF, MundoSkill } from './mundo';
import { CadenaSkill } from './post';

/** Lo que el motor necesita del compositor de la app (StudioRenderer). */
export interface HostRenderer {
  readonly W: number;
  readonly H: number;
  readonly quality: number;
  readonly gl: THREE.WebGLRenderer;
  readonly camera: THREE.PerspectiveCamera;
  project: Project | null;
  getSet(scene: Scene): BuiltSet;
  actorFrames(ts: TimedScene, lt: number): ActorFrame[];
  cameraFor(ts: TimedScene, lt: number, frames: ActorFrame[]): { cs: CamState; focusIds: string[] };
  talkLevel(ts: TimedScene, lt: number): number;
}

// ------------------------------------------------------------ tarjeta de personaje (Actor de la skill + sombra)
const blank = (() => {
  const c = document.createElement('canvas');
  c.width = c.height = 2;
  return new THREE.CanvasTexture(c);
})();

class Tarjeta {
  mesh: THREE.Mesh;
  mat: THREE.MeshLambertMaterial;
  dmat: THREE.MeshDepthMaterial;
  r: ReturnType<Pool['req']> | null = null;
  constructor(parent: THREE.Object3D) {
    this.mat = cardShade(new THREE.MeshLambertMaterial({ map: blank, alphaTest: 0.5, side: THREE.DoubleSide }));
    this.dmat = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: blank, alphaTest: 0.5, side: THREE.DoubleSide });
    this.mesh = new THREE.Mesh(BODY, this.mat);
    this.mesh.customDepthMaterial = this.dmat;
    this.mesh.onBeforeRender = (r) => {
      const rt = r.getRenderTarget();
      CARD_K.uPx.value = (rt ? rt.height : r.domElement.height) / 1920;
    };
    this.mesh.receiveShadow = true;
    this.mesh.visible = false;
    this.mesh.rotation.order = 'YXZ';
    this.mesh.renderOrder = 1;
    this.mesh.layers.set(NOINK);
    parent.add(this.mesh);
  }
  bind() {
    const t = this.r?.tex;
    if (t) {
      this.mat.map = t;
      this.dmat.map = t;
    }
  }
}

// ------------------------------------------------------------ globos de emoción (mismo trazo de la skill)
const emoteDraw = (e: Emote) => (p: Pen) => {
  const g = p.g;
  const text = (s: string, col: string, size: number) => {
    g.font = `900 ${size}px Arial, sans-serif`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.lineJoin = 'round';
    g.lineWidth = 18;
    g.strokeStyle = INK;
    g.strokeText(s, 128, 136);
    g.fillStyle = col;
    g.fillText(s, 128, 136);
  };
  switch (e) {
    case 'exclamacion':
      text('!', '#ff4b3a', 210);
      break;
    case 'interrogacion':
      text('?', '#ffd23f', 200);
      break;
    case 'zzz':
      text('Zz', '#cfe3ff', 130);
      break;
    case 'puntos':
      for (const k of [-1, 0, 1]) p.ell(128 + k * 62, 128, 22, 22, '#ffffff', 8);
      break;
    case 'corazon':
      p.poly(
        Array.from({ length: 40 }, (_, i) => {
          const t = (i / 40) * Math.PI * 2;
          return [128 + 92 * Math.pow(Math.sin(t), 3) * 0.95, 120 - 6 * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * 0.95] as [number, number];
        }),
        '#ff4f7a',
        9,
      );
      break;
    case 'enfado':
      for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]])
        p.line([[128 + a * 28, 128 + b * 80], [128 + a * 40, 128 + b * 40], [128 + a * 80, 128 + b * 28]], '#ff3b30', 16);
      break;
    case 'idea':
      p.ell(128, 110, 64, 66, '#ffe45a', 9);
      p.poly([[100, 168], [156, 168], [150, 212], [106, 212]], '#c9ccd2', 8);
      for (let k = 0; k < 5; k++) {
        const a = -Math.PI / 2 + (k - 2) * 0.55;
        p.stroke([[128 + Math.cos(a) * 82, 110 + Math.sin(a) * 82], [128 + Math.cos(a) * 112, 110 + Math.sin(a) * 112]], 10);
      }
      break;
    case 'sudor':
      p.poly([[128, 30], [176, 140], [168, 190], [128, 214], [88, 190], [80, 140]], '#8fd0ff', 9);
      break;
    case 'musica':
      g.translate(-8, 0);
      fxNote(p, 0, '#1f2a44');
      break;
    default:
      break;
  }
};

// ------------------------------------------------------------ motor
interface Elenco {
  cards: Tarjeta[];
  fxs: Fx[];
}

const SIT_BLOB: Action[] = ['tumbado', 'caer', 'saltar'];
const v3 = new THREE.Vector3();
const fwd = new THREE.Vector3();

export class MotorSkill {
  private mundos = new WeakMap<BuiltSet, MundoSkill>();
  private elencos = new WeakMap<BuiltSet, Elenco>();
  private pool = new Pool();
  private cadena: CadenaSkill | null = null;
  private suns = new Map<string, THREE.Vector3>();

  constructor(private host: HostRenderer) {}

  private mundo(set: BuiltSet, sc: Scene): MundoSkill {
    let m = this.mundos.get(set);
    if (!m) {
      m = new MundoSkill(set, sc.env, this.host.quality);
      this.mundos.set(set, m);
    }
    return m;
  }

  /** Sol de un plano: fijo durante toda la escena y relativo a su cámara (shotSun de la skill). */
  private sunFor(ts: TimedScene, m: MundoSkill): THREE.Vector3 {
    const key = `${ts.scene.id}|${m.set.key}|${ts.dur.toFixed(2)}`;
    let s = this.suns.get(key);
    if (!s) {
      const mid = ts.dur * 0.5;
      const { cs } = this.host.cameraFor(ts, mid, this.host.actorFrames(ts, mid));
      const dir = v3.copy(cs.target).sub(cs.pos);
      s = MundoSkill.sunFor(m.L, dir, ts.scene.env.variant % 2 === 0 ? 1 : -1);
      this.suns.set(key, s);
      if (this.suns.size > 300) this.suns.delete(this.suns.keys().next().value!);
    }
    return s;
  }

  /** Desenfoque de la skill por tipo de plano: primeros planos 12–16 px, medios 10–12, abiertos 0. */
  private cInfFor(sc: Scene): number {
    const base = sc.camera.shot === 'primer_plano' ? 14 : sc.camera.shot === 'detalle' ? 16 : sc.camera.shot === 'medio' ? 11 : sc.camera.shot === 'americano' ? 9 : 0;
    // el ajuste de desenfoque de la escena (0..1, 0,25 por defecto) lo sube o lo baja alrededor del valor de la skill
    return base * clamp(0.55 + sc.camera.dof * 1.8, 0, 1.6);
  }

  renderScene(ts: TimedScene, lt: number, target: CanvasRenderingContext2D, globalT: number) {
    const host = this.host;
    const sc = ts.scene;
    const set = host.getSet(sc);
    const m = this.mundo(set, sc);
    const sunDir = this.sunFor(ts, m);

    // cámara de la app (sincronizada con la voz) + la regla de la skill: nunca se queda quieta
    const frames = host.actorFrames(ts, lt);
    const { cs } = host.cameraFor(ts, lt, frames);
    const creep = (sc.camera.move === 'estatica' ? 0.03 : 0.012) * lt;
    cs.pos.lerp(cs.target, Math.min(0.22, creep));
    const cam = host.camera;
    applyCamera(cam, cs);
    cam.layers.enable(NOINK);
    set.update(globalT);
    const flash = set.lightning ? lightningFlash(globalT) : 0;
    m.apply(cam, cs.target, sunDir, flash);

    // ---- personajes como tarjetas iluminadas ----
    const right = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 0);
    const light = light2D(sunDir, right);
    const screenSign = right.x >= 0 ? 1 : -1; // +x del mundo hacia la derecha de la pantalla
    const talk = host.talkLevel(ts, lt);
    const st: Stage = { places: [], fx: [] };
    type Placed = { key: string; draw: (pen: Pen) => void; x: number; y: number; z: number; s: number; mirror: boolean; roll: number; size: [number, number, number] };
    const placed: Placed[] = [];
    for (const f of frames) {
      if (f.alpha < 0.05 || f.scale < 0.02) continue;
      const cast = castFor(f.def);
      const a = f.actor;
      const action: Action = a.speaking && f.action === 'quieto' ? 'hablar' : f.action;
      const amp = a.speaking ? talk : 0;
      const pose = computePose(action, globalT + f.seed * 0.37, amp, f.seed, lt);
      const facing = (f.facing * screenSign) as 1 | -1;
      const sp = skillPose(action, pose, facing, a.expression, amp, globalT, f.height, f.seed);
      const bl = blinkAt(globalT, f.seed);
      const blink = bl > 0.6 ? 1 : bl > 0.15 ? 0.5 : 0;
      const s = (f.height / DRAWN_HEIGHT[cast.build]) * (f.scale / Math.max(a.scale, 1e-3));
      const y = f.dropY + sp.lift;
      const d = cam.position.distanceTo(v3.set(f.x, y + f.height * 0.7, f.z)) / Math.max(s, 0.2);
      const size = tier(d);
      const o = cast.outfit;
      if (sp.side) {
        const opts = { phase: Math.round(sp.phase * 16) / 16, mode: 'march' as const, expr: sp.front.expr, light, seed: cast.seed, talk: sp.front.talk, blink, stride: action === 'correr' ? 1.25 : 0.9, stomp: action === 'correr' ? 1.3 : 1 };
        placed.push({ key: `S|${cast.sig}|${JSON.stringify(opts)}`, draw: (pen) => bodySide(pen, o, opts), x: f.x, y, z: f.z, s, mirror: facing < 0, roll: sp.roll, size });
      } else {
        const opts = { ...sp.front, light, seed: cast.seed, blink };
        placed.push({ key: `F|${cast.sig}|${JSON.stringify(opts)}`, draw: (pen) => bodyFront(pen, o, opts), x: f.x, y, z: f.z, s, mirror: false, roll: sp.roll, size });
      }
      // sombra de contacto bajo los pies (blob de la skill), salvo en el aire
      if (y < 0.25 && !SIT_BLOB.includes(action)) blob(st, sunDir, f.x, 0, f.z, s * 0.95, f.alpha);
      // globo de emoción encima de la cabeza
      if (a.emote && a.emote !== 'ninguno') {
        const et = lt - 0.15;
        if (et > 0) {
          const pop = Math.min(1, et / 0.25);
          const k = (pop < 1 ? 1.25 - 0.25 * pop : 1) * pop;
          const w = 0.42 * Math.max(0.6, s) * k;
          st.fx.push({ key: `emote|${a.emote}`, cw: 256, ch: 256, draw: emoteDraw(a.emote), x: f.x + 0.18 * s * facing * screenSign, y: y + f.height * 1.06 + Math.sin(globalT * 3 + f.seed) * 0.03, z: f.z, w, h: w });
        }
      }
    }

    let el = this.elencos.get(set);
    if (!el) {
      el = { cards: [], fxs: [] };
      this.elencos.set(set, el);
    }
    const castShadow = m.L.actorShadow;
    placed.forEach((pl, i) => {
      while (el!.cards.length <= i) el!.cards.push(new Tarjeta(m.cast));
      const c = el!.cards[i];
      const [w, h, k] = pl.size;
      c.r = this.pool.req(pl.key, w, h, k, pl.draw);
      c.mesh.visible = true;
      c.mesh.castShadow = castShadow;
      c.mesh.position.set(pl.x, pl.y, pl.z);
      c.mesh.rotation.set(0, Math.atan2(cam.position.x - pl.x, cam.position.z - pl.z), -pl.roll);
      c.mesh.scale.set(pl.mirror ? -pl.s : pl.s, pl.s, pl.s);
    });
    for (let i = placed.length; i < el.cards.length; i++) el.cards[i].mesh.visible = false;
    let fi = 0;
    for (const q of st.fx) {
      while (el.fxs.length <= fi) el.fxs.push(new Fx(m.cast));
      const e = el.fxs[fi++];
      e.r = this.pool.req(q.key, q.cw, q.ch, 1, q.draw);
      e.use(!!q.soft);
      e.mesh.visible = true;
      e.mesh.position.set(q.x, q.y, q.z);
      if (q.flat) e.mesh.rotation.set(-Math.PI / 2, 0, q.rot ?? 0);
      else {
        e.mesh.rotation.order = 'YXZ';
        e.mesh.rotation.set(0, Math.atan2(cam.position.x - q.x, cam.position.z - q.z), 0);
      }
      e.mesh.scale.set(q.w, q.h, 1);
    }
    for (let i = fi; i < el.fxs.length; i++) el.fxs[i].mesh.visible = false;
    this.pool.flush();
    for (let i = 0; i < placed.length; i++) el.cards[i].bind();
    for (let i = 0; i < fi; i++) el.fxs[i].bind();

    // ---- cadena de la skill ----
    if (!this.cadena) this.cadena = new CadenaSkill(host.gl, cam, host.quality >= 1 ? 4 : 0);
    cam.getWorldDirection(fwd);
    const focus = v3.copy(cs.target).sub(cam.position).dot(fwd);
    const gr = GRADE_OF[m.luz];
    this.cadena.render(set.scene, { cInf: this.cInfFor(sc), focus, grade: gr.light, gradeAmount: gr.amount });

    const W = host.W;
    const H = host.H;
    target.save();
    target.globalCompositeOperation = 'source-over';
    target.globalAlpha = 1;
    target.filter = 'none';
    target.drawImage(host.gl.domElement, 0, 0, W, H);
    target.restore();
    // efectos de escena de la app (lluvia, confeti, destellos…) encima
    drawVfx(target, W, H, sc.vfx, lt, ts.dur, sc.env.weather, isExterior(sc.env.preset) || sc.env.preset === 'imagen');
    if (flash > 0) drawFlash(target, W, H, flash);
  }

  dispose() {
    this.cadena?.dispose();
    this.cadena = null;
  }
}
