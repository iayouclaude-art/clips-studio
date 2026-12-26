// Characters as lit flat cards in the 3D world (same system as the template's cast.ts, without the bridge story):
// a canvas pool that shares one drawing per distinct pose, cardShade() billboards on the NOINK layer, unlit effect
// cards and soft contact blobs under every standing card.
import * as THREE from "three";
import { Pen, fxShadow, fxContact } from "./toon";
import { NOINK } from "./ink";
import { cardShade, blobMaterial, CARD_K, PADX, PADY, PADW, CARD_W, CARD_WW, CARD_H } from "./cardshade";

/** [generador] dónde queda la cara en la tarjeta: centro y medios lados en metros, con el origen entre los pies */
type Cara = [number, number, number, number] | null;
type Entry = { cv: HTMLCanvasElement; tex: THREE.CanvasTexture; w: number; h: number; cara?: Cara };
export type Req = { key: string; w: number; h: number; k: number; draw: (p: Pen) => void; ox: number; oy: number; tex?: THREE.CanvasTexture; cara?: Cara };
const makeEntry = (w: number, h: number): Entry => {
  const cv = document.createElement("canvas");
  cv.width = w; cv.height = h;
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  return { cv, tex, w, h };
};
export class Pool {
  private live = new Map<string, Entry>();
  private free: Entry[] = [];
  private reqs: Req[] = [];
  req(key: string, w: number, h: number, k: number, draw: (p: Pen) => void, ox = 0, oy = 0) {
    const r: Req = { key: `${w}x${h}|${key}`, w, h, k, draw, ox, oy };
    this.reqs.push(r);
    return r;
  }
  flush() {
    const want = new Map<string, Req[]>();
    for (const r of this.reqs) { const l = want.get(r.key); if (l) l.push(r); else want.set(r.key, [r]); }
    for (const [key, e] of this.live) if (!want.has(key)) { this.live.delete(key); this.free.push(e); }
    for (const [key, rs] of want) {
      let e = this.live.get(key);
      if (!e) {
        const r = rs[0], i = this.free.findIndex((x) => x.w === r.w && x.h === r.h);
        e = i >= 0 ? this.free.splice(i, 1)[0] : makeEntry(r.w, r.h);
        const g = e.cv.getContext("2d")!;
        g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, e.w, e.h); g.setTransform(r.k, 0, 0, r.k, r.ox, r.oy);
        const pen = new Pen(g);
        r.draw(pen);
        const c = pen.cara;
        e.cara = c && [((c[0] - r.ox) / r.k - 300) * SU, (975 - (c[1] - r.oy) / r.k) * SU, (c[2] / r.k) * SU, (c[3] / r.k) * SU];
        e.tex.needsUpdate = true;
        this.live.set(key, e);
      }
      for (const r of rs) { r.tex = e.tex; r.cara = e.cara; }
    }
    this.reqs = [];
  }
}

const blank = (() => { const c = document.createElement("canvas"); c.width = c.height = 2; return new THREE.CanvasTexture(c); })();
export const SU = 0.00216; // metres per design unit: 1000 units = 2.16 m
/** tarjeta de un personaje: dibujo de 600 x 1000 (pies en y = 975) con margen a los lados y por arriba (cardshade.ts) */
export const BODY = (() => { const g = new THREE.PlaneGeometry(CARD_W * SU, CARD_H * SU); g.translate(0, (975 - (1000 - PADY) / 2) * SU, 0); return g; })();
/** [generador] la de dos luchadores juntos: el mismo alto y casi el doble de ancho */
export const DOBLE = (() => { const g = new THREE.PlaneGeometry(CARD_WW * SU, CARD_H * SU); g.translate(0, (975 - (1000 - PADY) / 2) * SU, 0); return g; })();
/** pide el dibujo de un personaje al tamaño de `tier`, con su margen */
export const pideTarjeta = (pool: Pool, key: string, [w, h, k]: [number, number, number], draw: (p: Pen) => void, ancha = false) =>
  pool.req(key, Math.round(w + 2 * (ancha ? PADW : PADX) * k), Math.round(h + PADY * k), k, draw, (ancha ? PADW : PADX) * k, PADY * k);
/** wide cards (horses, elephants, chariots): 2000 x 1400 design, ground at y = 1375 */
export const WIDE = (() => { const g = new THREE.PlaneGeometry(2000 * SU, 1400 * SU); g.translate(0, (1375 - 700) * SU, 0); return g; })();
const CARD = new THREE.PlaneGeometry(1, 1);

export class Actor {
  mesh: THREE.Mesh; mat: THREE.MeshLambertMaterial; matW: THREE.MeshLambertMaterial | null = null; r: Req | null = null;
  /** tarjeta normal o ancha (dos luchadores en un dibujo) */
  ancha(si: boolean) {
    if (si) this.matW ??= cardShade(new THREE.MeshLambertMaterial({ map: blank, alphaTest: 0.5, side: THREE.DoubleSide }), true);
    this.mesh.geometry = si ? DOBLE : BODY;
    this.mesh.material = si ? this.matW! : this.mat;
  }
  constructor(parent: THREE.Object3D) {
    this.mat = cardShade(new THREE.MeshLambertMaterial({ map: blank, alphaTest: 0.5, side: THREE.DoubleSide }));
    this.mesh = new THREE.Mesh(BODY, this.mat);
    this.mesh.onBeforeRender = (r) => { const rt = r.getRenderTarget(); CARD_K.uPx.value = (rt ? rt.height : r.domElement.height) / 1920; };
    this.mesh.receiveShadow = true; this.mesh.visible = false;
    this.mesh.rotation.order = "YXZ"; this.mesh.renderOrder = 1; this.mesh.layers.set(NOINK);
    parent.add(this.mesh);
  }
  bind() { const t = this.r?.tex; if (t) (this.mesh.material as THREE.MeshLambertMaterial).map = t; }
}
export class Fx {
  mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial; soft: THREE.MeshBasicMaterial; tapa: THREE.MeshBasicMaterial; blob: THREE.MeshBasicMaterial; r: Req | null = null;
  constructor(parent: THREE.Object3D) {
    this.mat = new THREE.MeshBasicMaterial({ map: blank, alphaTest: 0.5, side: THREE.DoubleSide });
    // [generador] borde suave pero tapando de verdad lo de detrás: con `soft` el contorno del mundo se veía por encima de las nubes de polvo
    this.tapa = new THREE.MeshBasicMaterial({ map: blank, transparent: true, alphaTest: 0.35, side: THREE.DoubleSide });
    this.soft = new THREE.MeshBasicMaterial({ map: blank, transparent: true, depthWrite: false, side: THREE.DoubleSide });
    this.blob = blobMaterial(blank);
    this.mesh = new THREE.Mesh(CARD, this.mat);
    this.mesh.visible = false; this.mesh.layers.set(NOINK);
    parent.add(this.mesh);
  }
  use(soft: boolean, tapa = false) { this.mesh.material = tapa ? this.tapa : soft ? this.soft : this.mat; }
  bind() {
    const t = this.r?.tex;
    if (!t) return;
    if (this.r!.key.includes("|blob|")) {
      if (t.generateMipmaps) { t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; t.needsUpdate = true; }
      this.blob.map = t; this.mesh.material = this.blob; this.mesh.renderOrder = 0.5;
    } else { this.mat.map = t; this.soft.map = t; this.tapa.map = t; this.mesh.renderOrder = 0; }
  }
}

export type Place = { key: string; draw: (p: Pen) => void; x: number; y: number; z: number; scale?: number; mirror?: boolean; wide?: boolean; size: [number, number, number] };
export type FxPlace = { key: string; cw: number; ch: number; draw: (p: Pen) => void; x: number; y: number; z: number; w: number; h: number; flat?: boolean; rot?: number; soft?: boolean; tapa?: boolean; lean?: number };
export type Stage = { places: Place[]; fx: FxPlace[] };

/** drawing resolution by distance: [canvas w, h, scale from the 600 x 1000 design] */
export const tier = (d: number): [number, number, number] =>
  d < 3.2 ? [1800, 3000, 3.0] : d < 6.5 ? [1080, 1800, 1.8] : d < 16 ? [480, 800, 0.8] : d < 40 ? [240, 400, 0.4] : [120, 200, 0.2];
export const tierW = (d: number): [number, number, number] =>
  d < 7 ? [3000, 2100, 1.5] : d < 16 ? [1400, 980, 0.7] : d < 40 ? [700, 490, 0.35] : [300, 210, 0.15];

/** canvas angle the sun comes FROM on an upright card facing the camera, in 45-degree steps */
export const light2D = (sun: THREE.Vector3, right: THREE.Vector3) =>
  Math.round(Math.atan2(-sun.y, sun.dot(right)) / (Math.PI / 4)) * (Math.PI / 4);

const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const toSrgb = (v: number) => { const c = clamp01(v); return c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055; };
const hexOf = (c: [number, number, number], k: number) => "#" + c.map((v) => Math.round(255 * toSrgb(1 - (1 - v) * k)).toString(16).padStart(2, "0")).join("");
const CONTACT: [number, number, number] = [0.2, 0.21, 0.33], TAIL: [number, number, number] = [0.42, 0.44, 0.62];
/** day contact pool right under the feet + a soft tail away from the sun (template cast.ts blob); tail = false on a small
 *  raised surface (a cart, a dais), where the tail would hang in the air past the edge */
export const blob = (out: Stage, sun: THREE.Vector3, x: number, y: number, z: number, sc = 1, k = 1, tail = true) => {
  const hl = Math.hypot(sun.x, sun.z) || 1, ox = -sun.x / hl, oz = -sun.z / hl, rot = Math.atan2(-ox, -oz);
  const el = Math.asin(Math.min(0.99, Math.max(0.1, sun.y)));
  const len = Math.min(2.4, Math.max(0.5, 1.6 / Math.tan(el))) * sc, h = len + 0.55 * sc, c = 0.3 * h;
  const tc = hexOf(TAIL, k), cc = hexOf(CONTACT, k);
  if (tail) out.fx.push({ key: `blob|shadow|${tc}`, cw: 128, ch: 256, draw: (p) => fxShadow(p, tc), x: x + ox * c, y: y + 0.018, z: z + oz * c, w: 0.72 * sc, h, flat: true, rot });
  out.fx.push({ key: `blob|contact|${cc}`, cw: 128, ch: 128, draw: (p) => fxContact(p, cc), x, y: y + 0.022, z, w: 0.52 * sc, h: 0.4 * sc, flat: true, rot });
};
