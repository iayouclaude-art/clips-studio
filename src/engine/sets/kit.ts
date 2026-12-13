// Kit de construcción de escenarios 3D: muebles, edificios, vegetación, vehículos y luces.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { rng } from '../../util/math';
import { rep, tex } from './textures';

export type Obj = THREE.Object3D;

const matCache = new Map<string, THREE.Material>();
export function std(color: string | number, o: Partial<THREE.MeshStandardMaterialParameters> = {}, key?: string): THREE.MeshStandardMaterial {
  const k = key ?? (typeof color === 'string' ? color : color.toString(16)) + JSON.stringify(Object.keys(o).length ? { r: o.roughness, m: o.metalness, e: o.emissiveIntensity } : '');
  if (!o.map && !o.emissiveMap && !o.normalMap && !o.bumpMap && !o.transparent) {
    const hit = matCache.get(k);
    if (hit) return hit as THREE.MeshStandardMaterial;
  }
  const m = new THREE.MeshStandardMaterial({ color, roughness: 0.75, metalness: 0, ...o });
  if (!o.map && !o.emissiveMap && !o.normalMap && !o.bumpMap && !o.transparent) matCache.set(k, m);
  return m;
}

export function texMat(t: THREE.Texture, o: Partial<THREE.MeshStandardMaterialParameters> = {}) {
  return new THREE.MeshStandardMaterial({ map: t, bumpMap: t, bumpScale: 0.6, roughness: 0.8, ...o });
}

export function emissive(color: string, intensity = 2, map?: THREE.Texture) {
  return new THREE.MeshStandardMaterial({
    color: map ? '#ffffff' : color,
    emissive: color,
    emissiveIntensity: intensity,
    emissiveMap: map ?? null,
    map: map ?? null,
    roughness: 0.4,
  });
}

export function glowMat(t: THREE.Texture, color = '#ffffff', intensity = 1.5) {
  const m = new THREE.MeshBasicMaterial({ map: t, color, toneMapped: false });
  m.color.multiplyScalar(intensity);
  return m;
}

export function mesh(geo: THREE.BufferGeometry, mat: THREE.Material, x = 0, y = 0, z = 0, shadows = true): THREE.Mesh {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.castShadow = shadows;
  m.receiveShadow = shadows;
  return m;
}

export function box(w: number, h: number, d: number, mat: THREE.Material, x = 0, y = 0, z = 0) {
  return mesh(new THREE.BoxGeometry(w, h, d), mat, x, y, z);
}
export function rbox(w: number, h: number, d: number, r: number, mat: THREE.Material, x = 0, y = 0, z = 0) {
  return mesh(new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2, h / 2, d / 2)), mat, x, y, z);
}
export function cyl(rt: number, rb: number, h: number, mat: THREE.Material, x = 0, y = 0, z = 0, seg = 20) {
  return mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat, x, y, z);
}
export function sphere(r: number, mat: THREE.Material, x = 0, y = 0, z = 0, seg = 20) {
  return mesh(new THREE.SphereGeometry(r, seg, Math.round(seg * 0.75)), mat, x, y, z);
}
export function plane(w: number, h: number, mat: THREE.Material, x = 0, y = 0, z = 0) {
  return mesh(new THREE.PlaneGeometry(w, h), mat, x, y, z);
}

export function group(...children: Obj[]) {
  const g = new THREE.Group();
  children.forEach((c) => g.add(c));
  return g;
}

export function at<T extends Obj>(o: T, x: number, y: number, z: number, ry = 0, s = 1): T {
  o.position.set(x, y, z);
  o.rotation.y = ry;
  o.scale.setScalar(s);
  return o;
}

// ---------------------------------------------------------------- Habitación
export interface RoomOpts {
  width?: number;
  depth?: number;
  height?: number;
  floor: THREE.Material;
  wall: THREE.Material;
  sideWall?: THREE.Material;
  ceiling?: THREE.Material | null;
  baseboard?: string;
}
export function room(o: RoomOpts) {
  const W = o.width ?? 13;
  const D = o.depth ?? 4.2; // pared del fondo en z = -D
  const H = o.height ?? 3.3;
  const g = new THREE.Group();
  const floor = plane(40, 30, o.floor, 0, 0, 0);
  floor.rotation.x = -Math.PI / 2;
  floor.castShadow = false;
  g.add(floor);
  const back = plane(W, H, o.wall, 0, H / 2, -D);
  back.castShadow = false;
  g.add(back);
  const sw = o.sideWall ?? o.wall;
  for (const s of [-1, 1]) {
    const side = plane(D + 12, H, sw, (s * W) / 2, H / 2, -D + (D + 12) / 2);
    side.rotation.y = -s * (Math.PI / 2);
    side.castShadow = false;
    g.add(side);
  }
  if (o.ceiling !== null) {
    const ceil = plane(W, D + 12, o.ceiling ?? std('#f2efe9'), 0, H, -D + (D + 12) / 2);
    ceil.rotation.x = Math.PI / 2;
    ceil.castShadow = false;
    g.add(ceil);
  }
  const bb = std(o.baseboard ?? '#f5f2ea', { roughness: 0.5 });
  g.add(box(W, 0.12, 0.03, bb, 0, 0.06, -D + 0.015));
  return g;
}

export function windowFrame(w: number, h: number, view: THREE.Texture, frameColor = '#f4f1ea', brightness = 1.6) {
  const g = new THREE.Group();
  const glass = plane(w, h, glowMat(view, '#ffffff', brightness), 0, 0, 0);
  glass.castShadow = false;
  glass.receiveShadow = false;
  g.add(glass);
  const fm = std(frameColor, { roughness: 0.5 });
  const t = 0.08;
  g.add(box(w + t * 2, t, 0.12, fm, 0, h / 2 + t / 2, 0.03));
  g.add(box(w + t * 2, t, 0.18, fm, 0, -h / 2 - t / 2, 0.06));
  g.add(box(t, h, 0.12, fm, -w / 2 - t / 2, 0, 0.03));
  g.add(box(t, h, 0.12, fm, w / 2 + t / 2, 0, 0.03));
  g.add(box(0.045, h, 0.06, fm, 0, 0, 0.02));
  g.add(box(w, 0.045, 0.06, fm, 0, h * 0.1, 0.02));
  return g;
}

export function curtains(w: number, h: number, color: string) {
  const g = new THREE.Group();
  const m = texMat(tex.curtain(color), { roughness: 0.95, bumpScale: 2 });
  for (const s of [-1, 1]) {
    const c = plane(w * 0.28, h, m, s * (w / 2 + 0.05), 0, 0.12);
    g.add(c);
  }
  g.add(cyl(0.025, 0.025, w + 0.9, std('#3f3f46', { metalness: 0.6, roughness: 0.3 }), 0, h / 2 + 0.05, 0.12));
  (g.children[g.children.length - 1] as THREE.Mesh).rotation.z = Math.PI / 2;
  return g;
}

export function door(color = '#7c4a2a', frame = '#f4f1ea') {
  const g = new THREE.Group();
  const dm = texMat(tex.wood(color), { roughness: 0.6, bumpScale: 0.3 });
  g.add(box(0.95, 2.1, 0.05, dm, 0, 1.05, 0));
  const fm = std(frame, { roughness: 0.5 });
  g.add(box(0.1, 2.2, 0.09, fm, -0.52, 1.1, 0.01));
  g.add(box(0.1, 2.2, 0.09, fm, 0.52, 1.1, 0.01));
  g.add(box(1.14, 0.1, 0.09, fm, 0, 2.2, 0.01));
  for (const y of [0.55, 1.5]) g.add(box(0.7, 0.65, 0.02, std(color, { roughness: 0.6 }), 0, y, 0.035));
  g.add(sphere(0.04, std('#d4af37', { metalness: 0.9, roughness: 0.25 }), 0.36, 1.0, 0.07));
  return g;
}

export function frame(seed: number, w = 0.7, h = 0.9) {
  const g = new THREE.Group();
  g.add(box(w + 0.08, h + 0.08, 0.04, std('#2b2118', { roughness: 0.5 }), 0, 0, 0));
  g.add(plane(w, h, new THREE.MeshStandardMaterial({ map: tex.painting(seed), roughness: 0.6 }), 0, 0, 0.022));
  return g;
}

export function rug(w: number, d: number, color: string) {
  const r = plane(w, d, texMat(tex.carpet(color), { roughness: 1, bumpScale: 1 }), 0, 0.006, 0);
  r.rotation.x = -Math.PI / 2;
  r.castShadow = false;
  return r;
}

export function ceilingLight(color = '#fff3dd', intensity = 6, distance = 9) {
  const g = new THREE.Group();
  g.add(cyl(0.28, 0.32, 0.06, emissive(color, 1.1), 0, -0.03, 0));
  const l = new THREE.PointLight(color, intensity, distance, 1.6);
  l.position.y = -0.3;
  g.add(l);
  return g;
}

export function pendantLamp(color = '#ffcf8a', intensity = 4) {
  const g = new THREE.Group();
  g.add(cyl(0.006, 0.006, 0.9, std('#111'), 0, 0.45, 0));
  const shade = mesh(new THREE.ConeGeometry(0.22, 0.25, 24, 1, true), std('#1f2937', { side: THREE.DoubleSide, roughness: 0.4, metalness: 0.5 }), 0, -0.1, 0);
  g.add(shade);
  g.add(sphere(0.07, emissive(color, 6), 0, -0.2, 0));
  const l = new THREE.PointLight(color, intensity, 7, 1.8);
  l.position.y = -0.35;
  g.add(l);
  return g;
}

export function floorLamp(on: boolean, color = '#ffd7a0') {
  const g = new THREE.Group();
  const metal = std('#2a2a2a', { metalness: 0.7, roughness: 0.35 });
  g.add(cyl(0.18, 0.2, 0.04, metal, 0, 0.02, 0));
  g.add(cyl(0.018, 0.018, 1.55, metal, 0, 0.8, 0));
  const shade = mesh(
    new THREE.CylinderGeometry(0.17, 0.26, 0.34, 28, 1, true),
    new THREE.MeshStandardMaterial({ color: '#f3e7d1', emissive: on ? color : '#000', emissiveIntensity: on ? 0.9 : 0, side: THREE.DoubleSide, roughness: 0.9 }),
    0,
    1.62,
    0,
  );
  g.add(shade);
  if (on) {
    const l = new THREE.PointLight(color, 5, 7, 1.7);
    l.position.y = 1.55;
    l.castShadow = false;
    g.add(l);
  }
  return g;
}

export function tableLamp(on: boolean) {
  const g = new THREE.Group();
  g.add(sphere(0.1, std('#7c9cbf', { roughness: 0.3 }), 0, 0.1, 0));
  g.add(
    mesh(
      new THREE.CylinderGeometry(0.1, 0.16, 0.2, 24, 1, true),
      new THREE.MeshStandardMaterial({ color: '#f5ecd9', emissive: on ? '#ffcf8a' : '#000', emissiveIntensity: on ? 1 : 0, side: THREE.DoubleSide }),
      0,
      0.33,
      0,
    ),
  );
  if (on) {
    const l = new THREE.PointLight('#ffcf8a', 2.5, 4, 1.8);
    l.position.y = 0.3;
    g.add(l);
  }
  return g;
}

// ---------------------------------------------------------------- Muebles
export function sofa(color: string) {
  const g = new THREE.Group();
  const m = texMat(tex.fabric(color), { roughness: 0.95, bumpScale: 1.2 });
  g.add(rbox(2.3, 0.42, 0.95, 0.08, m, 0, 0.26, 0));
  g.add(rbox(2.3, 0.62, 0.24, 0.1, m, 0, 0.72, -0.36));
  g.add(rbox(0.24, 0.62, 0.95, 0.1, m, -1.08, 0.42, 0));
  g.add(rbox(0.24, 0.62, 0.95, 0.1, m, 1.08, 0.42, 0));
  g.add(rbox(0.95, 0.16, 0.72, 0.07, m, -0.48, 0.54, 0.08));
  g.add(rbox(0.95, 0.16, 0.72, 0.07, m, 0.48, 0.54, 0.08));
  const pm = std('#e7d7b8', { roughness: 0.9 });
  g.add(at(rbox(0.42, 0.38, 0.14, 0.06, pm), -0.7, 0.78, -0.18, 0.2));
  const legs = std('#2b1d14');
  for (const x of [-1.05, 1.05]) for (const z of [-0.38, 0.38]) g.add(cyl(0.03, 0.025, 0.08, legs, x, 0.04, z, 8));
  return g;
}

export function coffeeTable() {
  const g = new THREE.Group();
  const wood = texMat(tex.wood('#6b4226'), { roughness: 0.45, bumpScale: 0.2 });
  g.add(rbox(1.2, 0.06, 0.62, 0.02, wood, 0, 0.42, 0));
  g.add(rbox(1.1, 0.03, 0.55, 0.01, wood, 0, 0.12, 0));
  for (const x of [-0.55, 0.55]) for (const z of [-0.27, 0.27]) g.add(box(0.04, 0.42, 0.04, wood, x, 0.21, z));
  g.add(cyl(0.045, 0.04, 0.1, std('#e11d48', { roughness: 0.4 }), 0.25, 0.5, 0.05));
  g.add(box(0.3, 0.05, 0.22, std('#1e3a8a'), -0.25, 0.47, 0));
  return g;
}

export function tvUnit(on: boolean) {
  const g = new THREE.Group();
  const wood = texMat(tex.wood('#3b2a1e'), { roughness: 0.5, bumpScale: 0.2 });
  g.add(rbox(1.9, 0.45, 0.45, 0.02, wood, 0, 0.23, 0));
  g.add(box(1.5, 0.86, 0.06, std('#0b0b0d', { roughness: 0.3, metalness: 0.4 }), 0, 0.95, -0.05));
  const scr = plane(1.42, 0.78, on ? glowMat(tex.screen('tv', 2), '#ffffff', 1.3) : std('#050507', { roughness: 0.15, metalness: 0.5 }), 0, 0.95, -0.015);
  scr.castShadow = false;
  g.add(scr);
  if (on) {
    const l = new THREE.PointLight('#8b7cff', 1.6, 4, 2);
    l.position.set(0, 0.95, 0.4);
    g.add(l);
  }
  return g;
}

export function bookshelf(seed = 1) {
  const g = new THREE.Group();
  const wood = texMat(tex.wood('#5a3a22'), { roughness: 0.6, bumpScale: 0.2 });
  const W = 1.3;
  const H = 2.1;
  g.add(box(W, H, 0.04, wood, 0, H / 2, -0.17));
  g.add(box(0.05, H, 0.38, wood, -W / 2, H / 2, 0));
  g.add(box(0.05, H, 0.38, wood, W / 2, H / 2, 0));
  const rows = 5;
  for (let i = 0; i <= rows; i++) g.add(box(W, 0.04, 0.38, wood, 0, 0.04 + (i * (H - 0.08)) / rows, 0));
  for (let i = 0; i < rows; i++) {
    const p = plane(W - 0.08, (H - 0.08) / rows - 0.06, new THREE.MeshStandardMaterial({ map: tex.books(seed + i), roughness: 0.8 }), 0, 0.06 + ((i + 0.5) * (H - 0.08)) / rows - 0.01, 0.05);
    p.castShadow = false;
    g.add(p);
  }
  return g;
}

export function plant(scale = 1, seed = 1) {
  const g = new THREE.Group();
  const r = rng(seed);
  g.add(cyl(0.2, 0.15, 0.38, std('#c2a07c', { roughness: 0.8 }), 0, 0.19, 0));
  g.add(cyl(0.18, 0.18, 0.02, std('#3b2a1e'), 0, 0.37, 0));
  const leafM = std('#2f6b2f', { roughness: 0.6, side: THREE.DoubleSide });
  const leafM2 = std('#3f8a3a', { roughness: 0.6, side: THREE.DoubleSide });
  for (let i = 0; i < 14; i++) {
    const leaf = mesh(new THREE.SphereGeometry(0.1, 10, 6), i % 2 ? leafM : leafM2, 0, 0, 0);
    leaf.scale.set(0.55, 3 + r() * 1.5, 0.25);
    const a = r() * Math.PI * 2;
    const tilt = 0.3 + r() * 0.6;
    leaf.position.set(Math.cos(a) * 0.12, 0.62 + r() * 0.2, Math.sin(a) * 0.12);
    leaf.rotation.set(Math.sin(a) * tilt, a, Math.cos(a) * tilt);
    g.add(leaf);
  }
  g.scale.setScalar(scale);
  return g;
}

export function chair(color = '#6b4226') {
  const g = new THREE.Group();
  const wood = texMat(tex.wood(color), { roughness: 0.55, bumpScale: 0.2 });
  g.add(rbox(0.46, 0.05, 0.46, 0.02, wood, 0, 0.46, 0));
  g.add(rbox(0.46, 0.5, 0.05, 0.02, wood, 0, 0.72, -0.21));
  for (const x of [-0.2, 0.2]) for (const z of [-0.2, 0.2]) g.add(box(0.04, 0.46, 0.04, wood, x, 0.23, z));
  return g;
}

export function diningTable(w = 1.6, d = 0.9, color = '#7a4b2a', cloth?: string) {
  const g = new THREE.Group();
  const wood = texMat(tex.wood(color), { roughness: 0.45, bumpScale: 0.2 });
  g.add(rbox(w, 0.06, d, 0.02, cloth ? std(cloth, { roughness: 0.9 }) : wood, 0, 0.76, 0));
  if (cloth) g.add(box(w + 0.04, 0.25, d + 0.04, std(cloth, { roughness: 0.95 }), 0, 0.66, 0));
  for (const x of [-w / 2 + 0.08, w / 2 - 0.08]) for (const z of [-d / 2 + 0.08, d / 2 - 0.08]) g.add(box(0.06, 0.76, 0.06, wood, x, 0.38, z));
  return g;
}

export function bed(color = '#3b5b8c') {
  const g = new THREE.Group();
  const wood = texMat(tex.wood('#5b3b26'), { roughness: 0.5, bumpScale: 0.2 });
  g.add(rbox(1.7, 0.3, 2.1, 0.03, wood, 0, 0.2, 0));
  g.add(rbox(1.78, 1.05, 0.1, 0.04, wood, 0, 0.6, -1.05));
  g.add(rbox(1.6, 0.22, 2.0, 0.08, std('#f3f4f6', { roughness: 0.95 }), 0, 0.45, 0));
  g.add(rbox(1.66, 0.12, 1.45, 0.06, texMat(tex.fabric(color), { roughness: 1 }), 0, 0.58, 0.3));
  g.add(rbox(0.6, 0.14, 0.38, 0.07, std('#ffffff', { roughness: 0.95 }), -0.38, 0.62, -0.72));
  g.add(rbox(0.6, 0.14, 0.38, 0.07, std('#ffffff', { roughness: 0.95 }), 0.38, 0.62, -0.72));
  return g;
}

export function nightstand() {
  const g = new THREE.Group();
  const wood = texMat(tex.wood('#5b3b26'), { roughness: 0.5, bumpScale: 0.2 });
  g.add(rbox(0.5, 0.55, 0.42, 0.02, wood, 0, 0.275, 0));
  g.add(box(0.4, 0.01, 0.01, std('#d4af37', { metalness: 0.9, roughness: 0.3 }), 0, 0.42, 0.215));
  return g;
}

export function wardrobe() {
  const g = new THREE.Group();
  const wood = texMat(tex.wood('#d8c3a5'), { roughness: 0.6, bumpScale: 0.1 });
  g.add(rbox(1.5, 2.2, 0.6, 0.02, wood, 0, 1.1, 0));
  g.add(box(0.01, 2.1, 0.01, std('#3b2a1e'), 0, 1.1, 0.301));
  const h = std('#c0c0c0', { metalness: 0.9, roughness: 0.25 });
  g.add(box(0.02, 0.25, 0.03, h, -0.07, 1.1, 0.32));
  g.add(box(0.02, 0.25, 0.03, h, 0.07, 1.1, 0.32));
  return g;
}

export function kitchen(width = 4.2) {
  const g = new THREE.Group();
  const cab = std('#eef0f2', { roughness: 0.45 });
  const cab2 = std('#2f4858', { roughness: 0.5 });
  const top = new THREE.MeshStandardMaterial({ map: rep(tex.marble(), 2, 1), roughness: 0.25 });
  const n = Math.floor(width / 0.6);
  for (let i = 0; i < n; i++) {
    const x = -width / 2 + 0.3 + i * 0.6;
    g.add(rbox(0.58, 0.85, 0.6, 0.01, cab2, x, 0.45, 0));
    g.add(box(0.15, 0.02, 0.02, std('#d1d5db', { metalness: 0.9, roughness: 0.25 }), x, 0.78, 0.31));
    g.add(rbox(0.58, 0.7, 0.35, 0.01, cab, x, 1.95, -0.12));
  }
  g.add(box(width + 0.04, 0.04, 0.64, top, 0, 0.9, 0.01));
  // backsplash
  const bs = plane(width, 0.6, texMat(tex.tiles('#e8eef2', '#b8c4cc', 6), { roughness: 0.3, bumpScale: 0.4 }), 0, 1.22, -0.295);
  g.add(bs);
  // fregadero y grifo
  g.add(box(0.55, 0.02, 0.4, std('#9ca3af', { metalness: 0.8, roughness: 0.3 }), -0.6, 0.925, 0));
  const tap = std('#d1d5db', { metalness: 0.95, roughness: 0.15 });
  g.add(cyl(0.015, 0.015, 0.3, tap, -0.6, 1.07, -0.22));
  g.add(at(cyl(0.015, 0.015, 0.18, tap), -0.6, 1.21, -0.14, 0));
  (g.children[g.children.length - 1] as THREE.Mesh).rotation.x = Math.PI / 2;
  // placa
  g.add(box(0.6, 0.015, 0.5, std('#0a0a0a', { roughness: 0.15, metalness: 0.3 }), 0.8, 0.928, 0));
  // cazuela
  g.add(cyl(0.16, 0.15, 0.16, std('#b91c1c', { roughness: 0.35 }), 0.8, 1.02, 0));
  // nevera
  const fridge = std('#d9dde1', { metalness: 0.6, roughness: 0.25 });
  g.add(rbox(0.8, 2.0, 0.7, 0.03, fridge, width / 2 + 0.45, 1.0, 0.04));
  g.add(box(0.03, 0.6, 0.04, std('#6b7280', { metalness: 0.8, roughness: 0.3 }), width / 2 + 0.15, 1.3, 0.42));
  g.add(box(0.78, 0.01, 0.01, std('#6b7280'), width / 2 + 0.45, 1.25, 0.395));
  return g;
}

export function desk(withMonitor = true, seed = 1) {
  const g = new THREE.Group();
  const top = texMat(tex.wood('#c9a57a'), { roughness: 0.5, bumpScale: 0.15 });
  const metal = std('#3f3f46', { metalness: 0.7, roughness: 0.35 });
  g.add(rbox(1.5, 0.04, 0.75, 0.01, top, 0, 0.74, 0));
  for (const x of [-0.7, 0.7]) g.add(box(0.05, 0.72, 0.65, metal, x, 0.36, 0));
  if (withMonitor) {
    g.add(box(0.75, 0.45, 0.03, std('#111', { roughness: 0.3 }), 0, 1.12, -0.2));
    const s = plane(0.71, 0.41, glowMat(tex.screen(seed % 2 ? 'code' : 'chart', seed), '#ffffff', 1.2), 0, 1.12, -0.184);
    s.castShadow = false;
    g.add(s);
    g.add(box(0.05, 0.2, 0.05, metal, 0, 0.86, -0.2));
    g.add(box(0.25, 0.02, 0.18, metal, 0, 0.77, -0.2));
    g.add(box(0.45, 0.02, 0.15, std('#1f2937'), 0, 0.77, 0.1));
    g.add(cyl(0.04, 0.035, 0.1, std('#f8fafc'), 0.5, 0.81, 0.1));
  }
  return g;
}

export function officeChair(color = '#111827') {
  const g = new THREE.Group();
  const m = std(color, { roughness: 0.7 });
  const metal = std('#6b7280', { metalness: 0.8, roughness: 0.3 });
  g.add(rbox(0.52, 0.09, 0.5, 0.04, m, 0, 0.5, 0));
  g.add(rbox(0.48, 0.6, 0.08, 0.04, m, 0, 0.88, -0.24));
  g.add(cyl(0.025, 0.025, 0.4, metal, 0, 0.27, 0));
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const leg = box(0.32, 0.03, 0.04, metal, Math.cos(a) * 0.16, 0.06, Math.sin(a) * 0.16);
    leg.rotation.y = -a;
    g.add(leg);
  }
  return g;
}

export function blackboard(w = 3.2, h = 1.3) {
  const g = new THREE.Group();
  g.add(box(w + 0.12, h + 0.12, 0.05, std('#6b4226', { roughness: 0.6 }), 0, 0, 0));
  g.add(plane(w, h, new THREE.MeshStandardMaterial({ map: tex.blackboard(), roughness: 0.9 }), 0, 0, 0.027));
  g.add(box(w, 0.04, 0.1, std('#6b4226'), 0, -h / 2 - 0.05, 0.05));
  return g;
}

export function schoolDesk() {
  const g = new THREE.Group();
  const wood = texMat(tex.wood('#c49a6c'), { roughness: 0.5, bumpScale: 0.15 });
  const metal = std('#475569', { metalness: 0.6, roughness: 0.4 });
  g.add(rbox(0.8, 0.04, 0.55, 0.01, wood, 0, 0.72, 0));
  for (const x of [-0.36, 0.36]) for (const z of [-0.23, 0.23]) g.add(cyl(0.015, 0.015, 0.72, metal, x, 0.36, z, 8));
  g.add(box(0.4, 0.06, 0.3, std('#0f766e'), 0.1, 0.77, 0));
  return g;
}

export function hospitalBed() {
  const g = new THREE.Group();
  const metal = std('#cbd5e1', { metalness: 0.7, roughness: 0.3 });
  g.add(rbox(1.0, 0.12, 2.1, 0.03, metal, 0, 0.62, 0));
  g.add(rbox(0.95, 0.16, 2.0, 0.07, std('#f8fafc', { roughness: 0.95 }), 0, 0.76, 0));
  g.add(rbox(0.97, 0.08, 1.2, 0.04, std('#93c5fd', { roughness: 1 }), 0, 0.86, 0.35));
  g.add(rbox(0.6, 0.12, 0.35, 0.05, std('#ffffff', { roughness: 0.95 }), 0, 0.88, -0.75));
  g.add(rbox(1.0, 0.8, 0.06, 0.02, metal, 0, 0.95, -1.05));
  for (const s of [-1, 1]) g.add(box(0.03, 0.25, 1.1, metal, s * 0.52, 0.85, 0));
  for (const x of [-0.42, 0.42]) for (const z of [-0.95, 0.95]) g.add(cyl(0.025, 0.025, 0.56, metal, x, 0.28, z, 8));
  return g;
}

export function heartMonitor() {
  const g = new THREE.Group();
  const metal = std('#94a3b8', { metalness: 0.6, roughness: 0.35 });
  g.add(cyl(0.02, 0.02, 1.4, metal, 0, 0.7, 0, 8));
  g.add(rbox(0.5, 0.38, 0.12, 0.02, std('#1f2937', { roughness: 0.4 }), 0, 1.45, 0));
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 192;
  const x = c.getContext('2d')!;
  x.fillStyle = '#020617';
  x.fillRect(0, 0, 256, 192);
  x.strokeStyle = '#22c55e';
  x.lineWidth = 4;
  x.beginPath();
  for (let i = 0; i < 256; i += 4) {
    const k = i % 64;
    const y = k > 28 && k < 34 ? (k === 32 ? 30 : 150) : 96;
    if (i === 0) x.moveTo(i, y);
    else x.lineTo(i, y);
  }
  x.stroke();
  x.fillStyle = '#22c55e';
  x.font = 'bold 36px monospace';
  x.fillText('78', 190, 40);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  g.add(plane(0.44, 0.32, glowMat(t, '#ffffff', 1.4), 0, 1.45, 0.061));
  return g;
}

export function barCounter(w = 4) {
  const g = new THREE.Group();
  const wood = texMat(tex.wood('#4a2c1a'), { roughness: 0.4, bumpScale: 0.2 });
  g.add(rbox(w, 1.05, 0.6, 0.02, wood, 0, 0.53, 0));
  g.add(rbox(w + 0.1, 0.06, 0.75, 0.02, std('#1c1917', { roughness: 0.2, metalness: 0.2 }), 0, 1.08, 0.05));
  return g;
}

export function stool() {
  const g = new THREE.Group();
  const metal = std('#a1a1aa', { metalness: 0.85, roughness: 0.25 });
  g.add(cyl(0.2, 0.2, 0.08, std('#7f1d1d', { roughness: 0.5 }), 0, 0.78, 0));
  g.add(cyl(0.025, 0.025, 0.75, metal, 0, 0.38, 0, 8));
  g.add(cyl(0.2, 0.22, 0.03, metal, 0, 0.015, 0));
  return g;
}

export function shelfUnit(w: number, h: number, texture: THREE.Texture, rows = 4) {
  const g = new THREE.Group();
  const metal = std('#e5e7eb', { metalness: 0.3, roughness: 0.5 });
  g.add(box(w, h, 0.04, metal, 0, h / 2, -0.25));
  for (const s of [-1, 1]) g.add(box(0.04, h, 0.5, metal, (s * w) / 2, h / 2, 0));
  for (let i = 0; i <= rows; i++) g.add(box(w, 0.03, 0.5, metal, 0, 0.1 + (i * (h - 0.2)) / rows, 0));
  for (let i = 0; i < rows; i++) {
    const t = rep(texture, w / 1.2, 1);
    const p = plane(w - 0.06, (h - 0.2) / rows - 0.05, new THREE.MeshStandardMaterial({ map: t, roughness: 0.6 }), 0, 0.12 + ((i + 0.5) * (h - 0.2)) / rows, 0.1);
    p.castShadow = false;
    g.add(p);
  }
  return g;
}

// ---------------------------------------------------------------- Exterior
export function building(w: number, h: number, d: number, color: string, night: boolean, seed: number) {
  const g = new THREE.Group();
  const facade = tex.windows(color, night, seed);
  const t = rep(facade, Math.max(1, Math.round(w / 3)), Math.max(1, Math.round(h / 3)));
  const mat = new THREE.MeshStandardMaterial({ map: t, roughness: 0.85, metalness: 0.05 });
  if (night) {
    const em = rep(tex.windowsEmissive(seed), Math.max(1, Math.round(w / 3)), Math.max(1, Math.round(h / 3)));
    mat.emissiveMap = em;
    mat.emissive = new THREE.Color('#ffffff');
    mat.emissiveIntensity = 1.6;
  }
  const b = box(w, h, d, mat, 0, h / 2, 0);
  g.add(b);
  g.add(box(w + 0.2, 0.3, d + 0.2, std('#3f3f46', { roughness: 0.8 }), 0, h + 0.15, 0));
  return g;
}

export function streetLamp(on: boolean) {
  const g = new THREE.Group();
  const metal = std('#1f2933', { metalness: 0.7, roughness: 0.4 });
  g.add(cyl(0.06, 0.09, 4.2, metal, 0, 2.1, 0, 10));
  const arm = box(0.9, 0.06, 0.06, metal, 0.42, 4.15, 0);
  g.add(arm);
  g.add(box(0.45, 0.1, 0.25, metal, 0.85, 4.1, 0));
  g.add(box(0.38, 0.03, 0.2, on ? emissive('#ffd7a0', 8) : std('#cbd5e1'), 0.85, 4.04, 0));
  if (on) {
    const l = new THREE.SpotLight('#ffcf8a', 40, 12, 0.9, 0.6, 1.5);
    l.position.set(0.85, 4.0, 0);
    l.target.position.set(0.85, 0, 0);
    g.add(l);
    g.add(l.target);
  }
  return g;
}

export function car(color: string, night: boolean) {
  const g = new THREE.Group();
  const paint = std(color, { metalness: 0.6, roughness: 0.25 });
  g.add(rbox(4.0, 0.6, 1.75, 0.18, paint, 0, 0.55, 0));
  g.add(rbox(2.2, 0.55, 1.6, 0.2, paint, -0.2, 1.05, 0));
  const glass = std('#0f172a', { metalness: 0.9, roughness: 0.05 });
  g.add(rbox(2.0, 0.42, 1.64, 0.15, glass, -0.2, 1.07, 0));
  const tire = std('#111111', { roughness: 0.9 });
  for (const x of [-1.3, 1.3])
    for (const z of [-0.85, 0.85]) {
      const w = cyl(0.36, 0.36, 0.25, tire, x, 0.36, z, 18);
      w.rotation.x = Math.PI / 2;
      g.add(w);
      const rim = cyl(0.2, 0.2, 0.26, std('#d4d4d8', { metalness: 0.9, roughness: 0.2 }), x, 0.36, z, 12);
      rim.rotation.x = Math.PI / 2;
      g.add(rim);
    }
  g.add(box(0.05, 0.14, 0.4, emissive('#fff7d6', night ? 6 : 1), 2.0, 0.65, 0.55));
  g.add(box(0.05, 0.14, 0.4, emissive('#fff7d6', night ? 6 : 1), 2.0, 0.65, -0.55));
  g.add(box(0.05, 0.12, 0.35, emissive('#ff2a2a', night ? 4 : 0.8), -2.0, 0.68, 0.6));
  g.add(box(0.05, 0.12, 0.35, emissive('#ff2a2a', night ? 4 : 0.8), -2.0, 0.68, -0.6));
  return g;
}

/**
 * Deforma una geometría de forma orgánica SIN romperla: las geometrías de three.js no están indexadas
 * (cada triángulo lleva sus propios vértices), así que el desplazamiento se calcula a partir de la
 * posición y los vértices compartidos se mueven igual. Antes cada copia se movía por separado y
 * aparecían grietas, picos y triángulos negros.
 */
export function lumpy(geo: THREE.BufferGeometry, min: number, range: number, seed: number, squashY = 1) {
  const pos = geo.attributes.position;
  for (let k = 0; k < pos.count; k++) {
    const x = pos.getX(k);
    const y = pos.getY(k);
    const z = pos.getZ(k);
    const h = Math.sin(Math.round(x * 997) * 12.9898 + Math.round(y * 997) * 78.233 + Math.round(z * 997) * 37.719 + seed * 0.618) * 43758.5453;
    const f = min + (h - Math.floor(h)) * range;
    pos.setXYZ(k, x * f, y * f * squashY, z * f);
  }
  geo.computeVertexNormals();
  return geo;
}

export function tree(seed: number, scale = 1, color = '#3d6b2a') {
  const g = new THREE.Group();
  const r = rng(seed);
  const bark = texMat(tex.rock('#5a4330'), { roughness: 1, bumpScale: 2 });
  const trunkH = 2.2 + r() * 1.2;
  g.add(cyl(0.12, 0.22, trunkH, bark, 0, trunkH / 2, 0, 10));
  const c = new THREE.Color(color);
  for (let i = 0; i < 7; i++) {
    const col = c.clone().offsetHSL((r() - 0.5) * 0.04, 0, (r() - 0.5) * 0.12);
    const geo = lumpy(new THREE.IcosahedronGeometry(0.9 + r() * 0.6, 2), 0.86, 0.22, seed * 7 + i);
    const blob = mesh(geo, std(`#${col.getHexString()}`, { roughness: 0.9, flatShading: true }), (r() - 0.5) * 1.6, trunkH + 0.3 + r() * 1.3, (r() - 0.5) * 1.6);
    g.add(blob);
  }
  g.scale.setScalar(scale);
  g.userData.sway = r() * 10;
  return g;
}

export function pine(seed: number, scale = 1, snow = false) {
  const g = new THREE.Group();
  const r = rng(seed);
  g.add(cyl(0.1, 0.15, 1.2, std('#4a3524', { roughness: 1 }), 0, 0.6, 0, 8));
  const green = std(snow ? '#2c4a3a' : '#24502e', { roughness: 0.9, flatShading: true });
  const white = std('#f1f5f9', { roughness: 0.8 });
  for (let i = 0; i < 4; i++) {
    const rad = 1.3 - i * 0.27;
    const cone = mesh(new THREE.ConeGeometry(rad, 1.4, 9), green, 0, 1.2 + i * 0.75, 0);
    cone.rotation.y = r() * 3;
    g.add(cone);
    if (snow) {
      const cap = mesh(new THREE.ConeGeometry(rad * 0.55, 0.55, 9), white, 0, 1.2 + i * 0.75 + 0.45, 0);
      g.add(cap);
    }
  }
  g.scale.setScalar(scale * (0.85 + r() * 0.4));
  return g;
}

export function bush(seed: number, scale = 1, color = '#3f6f2a') {
  const g = new THREE.Group();
  const r = rng(seed);
  for (let i = 0; i < 4; i++) {
    const s = sphere(0.35 + r() * 0.25, std(color, { roughness: 0.95, flatShading: true }), (r() - 0.5) * 0.7, 0.3, (r() - 0.5) * 0.5, 7);
    g.add(s);
  }
  g.scale.setScalar(scale);
  return g;
}

export function rock(seed: number, scale = 1, color = '#77716a') {
  const r = rng(seed);
  const geo = lumpy(new THREE.DodecahedronGeometry(0.6, 1), 0.78, 0.4, seed + r() * 100, 0.7);
  const m = mesh(geo, texMat(tex.rock(color), { roughness: 0.95, flatShading: true, bumpScale: 3 }), 0, 0.2 * scale, 0);
  m.scale.setScalar(scale);
  return m;
}

export function bench() {
  const g = new THREE.Group();
  const wood = texMat(tex.wood('#8b5a2b'), { roughness: 0.6, bumpScale: 0.3 });
  const metal = std('#1f2937', { metalness: 0.6, roughness: 0.4 });
  for (let i = 0; i < 3; i++) g.add(box(1.8, 0.04, 0.12, wood, 0, 0.45, -0.15 + i * 0.15));
  for (let i = 0; i < 2; i++) g.add(box(1.8, 0.12, 0.04, wood, 0, 0.65 + i * 0.16, -0.27));
  for (const x of [-0.75, 0.75]) {
    g.add(box(0.06, 0.45, 0.45, metal, x, 0.22, 0));
    g.add(box(0.06, 0.45, 0.05, metal, x, 0.7, -0.27));
  }
  return g;
}

export function fence(len: number, color = '#f5f5f4') {
  const g = new THREE.Group();
  const m = std(color, { roughness: 0.7 });
  for (let x = -len / 2; x <= len / 2; x += 0.25) {
    const p = box(0.1, 1.0, 0.04, m, x, 0.5, 0);
    g.add(p);
  }
  g.add(box(len, 0.08, 0.05, m, 0, 0.75, -0.04));
  g.add(box(len, 0.08, 0.05, m, 0, 0.3, -0.04));
  return g;
}

export function house(color: string, roof: string, night: boolean) {
  const g = new THREE.Group();
  const wall = texMat(tex.paint(color), { roughness: 0.9, bumpScale: 0.5 });
  g.add(box(7, 3.4, 5, wall, 0, 1.7, 0));
  g.add(box(7, 2.8, 4.8, wall, 0, 4.8, 0));
  const rm = std(roof, { roughness: 0.8 });
  const roofGeo = new THREE.CylinderGeometry(0.01, 4.4, 2.2, 4, 1);
  const rf = mesh(roofGeo, rm, 0, 7.3, 0);
  rf.rotation.y = Math.PI / 4;
  rf.scale.set(1.15, 1, 0.85);
  g.add(rf);
  const d = door('#7c2d12', '#ffffff');
  d.position.set(0, 0, 2.51);
  g.add(d);
  const view = tex.view(night ? 'noche' : 'dia');
  for (const x of [-2.2, 2.2]) {
    const w = windowFrame(1.2, 1.2, view, '#ffffff', night ? 2.2 : 0.7);
    w.position.set(x, 1.7, 2.52);
    g.add(w);
    const w2 = windowFrame(1.2, 1.0, view, '#ffffff', night ? 2.2 : 0.7);
    w2.position.set(x, 4.6, 2.52);
    g.add(w2);
  }
  g.add(box(1.8, 0.15, 1.0, std('#d6d3d1'), 0, 0.07, 3.0));
  return g;
}

export function palm(seed: number, scale = 1) {
  const g = new THREE.Group();
  const r = rng(seed);
  const trunkM = std('#8b6b45', { roughness: 1 });
  let x = 0;
  let y = 0;
  const bend = (r() - 0.5) * 0.15;
  for (let i = 0; i < 9; i++) {
    const s = cyl(0.13 - i * 0.006, 0.15 - i * 0.006, 0.55, trunkM, x, y + 0.27, 0, 8);
    s.rotation.z = -bend * i * 0.4;
    g.add(s);
    x += bend * i * 0.25;
    y += 0.52;
  }
  const leafM = std('#2f7a2f', { roughness: 0.8, side: THREE.DoubleSide });
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const leaf = mesh(new THREE.PlaneGeometry(0.5, 2.4, 1, 6), leafM, x, y, 0);
    const pos = leaf.geometry.attributes.position;
    for (let k = 0; k < pos.count; k++) {
      const yy = pos.getY(k) + 1.2;
      pos.setZ(k, -yy * yy * 0.18);
      pos.setX(k, pos.getX(k) * (1 - yy / 2.6));
    }
    leaf.geometry.computeVertexNormals();
    leaf.geometry.translate(0, 1.2, 0);
    leaf.rotation.set(-1.0, a, 0, 'YXZ');
    g.add(leaf);
  }
  g.scale.setScalar(scale);
  return g;
}

export function cactus(seed: number, scale = 1) {
  const g = new THREE.Group();
  const r = rng(seed);
  const m = std('#3f7d3a', { roughness: 0.8 });
  const h = 2 + r() * 1.2;
  g.add(cyl(0.22, 0.25, h, m, 0, h / 2, 0, 12));
  g.add(sphere(0.22, m, 0, h, 0, 12));
  for (const s of [-1, 1]) {
    const ah = 0.6 + r() * 0.5;
    const y = 0.8 + r() * 0.6;
    const arm = cyl(0.14, 0.14, 0.45, m, s * 0.4, y, 0, 10);
    arm.rotation.z = Math.PI / 2;
    g.add(arm);
    g.add(cyl(0.14, 0.14, ah, m, s * 0.6, y + ah / 2, 0, 10));
    g.add(sphere(0.14, m, s * 0.6, y + ah, 0, 10));
  }
  g.scale.setScalar(scale);
  return g;
}

export function torch() {
  const g = new THREE.Group();
  g.add(cyl(0.04, 0.03, 0.5, std('#3b2a1e'), 0, 0, 0, 8));
  const flame = mesh(new THREE.ConeGeometry(0.09, 0.3, 10), emissive('#ff8a1f', 6), 0, 0.38, 0, false);
  g.add(flame);
  const l = new THREE.PointLight('#ff8a2a', 6, 8, 1.6);
  l.position.y = 0.45;
  g.add(l);
  g.userData.flicker = { light: l, flame };
  return g;
}

export function cloud(seed: number, scale = 1) {
  const g = new THREE.Group();
  const r = rng(seed);
  const m = std('#ffffff', { roughness: 1, emissive: '#ffffff', emissiveIntensity: 0.25 });
  for (let i = 0; i < 6; i++) {
    const s = sphere(1 + r() * 0.8, m, i * 1.1 - 3, r() * 0.6, (r() - 0.5) * 1.2, 10);
    s.castShadow = false;
    g.add(s);
  }
  g.scale.set(scale, scale * 0.6, scale);
  return g;
}

// ------------------------------------------------------------ Feria / parque de atracciones
const BULB_COLORS = ['#ff4d4d', '#ffd34d', '#4dd2ff', '#7dff6b', '#ff7de9'];
const bulbMats = new Map<string, THREE.Material>();
/** Bombilla de colores (material compartido: hay cientos). */
export function bulbMat(color: string, on: boolean) {
  const k = color + (on ? '1' : '0');
  let m = bulbMats.get(k);
  if (!m) {
    m = emissive(color, on ? 7 : 0.9);
    bulbMats.set(k, m);
  }
  return m;
}

/** Bombillas a lo largo de una curva. */
export function bulbsAlong(curve: THREE.Curve<THREE.Vector3>, n: number, on: boolean, r = 0.07) {
  const g = new THREE.Group();
  const geo = new THREE.SphereGeometry(r, 6, 4);
  for (let i = 0; i < n; i++) {
    const p = curve.getPointAt(n === 1 ? 0.5 : i / (n - 1));
    const b = new THREE.Mesh(geo, bulbMat(BULB_COLORS[i % BULB_COLORS.length], on));
    b.position.copy(p);
    g.add(b);
  }
  return g;
}

/** Guirnalda de bombillas colgada entre dos puntos. */
export function lightString(a: THREE.Vector3, b: THREE.Vector3, sag: number, on: boolean, n = 18) {
  const mid = a.clone().lerp(b, 0.5);
  mid.y -= sag;
  const curve = new THREE.QuadraticBezierCurve3(a, mid, b);
  const g = new THREE.Group();
  const wire = mesh(new THREE.TubeGeometry(curve, 20, 0.008, 4, false), std('#1f2937'), 0, 0, 0, false);
  g.add(wire);
  const bulbs = bulbsAlong(curve, n, on, 0.055);
  bulbs.position.y = -0.05;
  g.add(bulbs);
  return g;
}

/** Noria con cabinas que giran (llama a userData.update(t)). */
export function ferrisWheel(night: boolean, R = 7) {
  const g = new THREE.Group();
  const steel = std('#eef2f7', { metalness: 0.55, roughness: 0.35 });
  const frame = std('#d1d5db', { metalness: 0.6, roughness: 0.4 });
  const hubY = R + 1.4;
  // patas en A a cada lado
  for (const z of [-1.1, 1.1])
    for (const s of [-1, 1]) {
      const len = Math.hypot(R * 0.55, hubY);
      const leg = box(0.22, len, 0.22, frame, (s * R * 0.55) / 2, hubY / 2, z);
      leg.rotation.z = s * Math.atan2(R * 0.55, hubY);
      g.add(leg);
    }
  const wheel = new THREE.Group();
  wheel.position.y = hubY;
  for (const z of [-0.65, 0.65]) {
    wheel.add(mesh(new THREE.TorusGeometry(R, 0.09, 8, 72), steel, 0, 0, z));
    wheel.add(mesh(new THREE.TorusGeometry(R * 0.62, 0.06, 6, 56), steel, 0, 0, z));
  }
  const N = 16;
  const spokeGeo = new THREE.BoxGeometry(0.06, R, 0.06);
  for (let i = 0; i < N; i++) {
    const a = (i / N) * Math.PI * 2;
    for (const z of [-0.65, 0.65]) {
      const s = new THREE.Mesh(spokeGeo, steel);
      s.position.set((Math.cos(a) * R) / 2, (Math.sin(a) * R) / 2, z);
      s.rotation.z = a - Math.PI / 2;
      wheel.add(s);
    }
  }
  const hub = cyl(0.5, 0.5, 1.6, std('#9ca3af', { metalness: 0.7, roughness: 0.3 }), 0, 0, 0, 18);
  hub.rotation.x = Math.PI / 2;
  wheel.add(hub);
  const rimCurve = new THREE.EllipseCurve(0, 0, R, R, 0, Math.PI * 2, false, 0);
  const rim3 = new THREE.CatmullRomCurve3(
    rimCurve.getPoints(64).map((p) => new THREE.Vector3(p.x, p.y, 0.78)),
    true,
  );
  wheel.add(bulbsAlong(rim3, 56, night, 0.09));
  const cabins: THREE.Group[] = [];
  const CAB = ['#ef4444', '#3b82f6', '#f59e0b', '#10b981', '#a855f7', '#ec4899', '#14b8a6', '#f97316'];
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const cab = new THREE.Group();
    cab.position.set(Math.cos(a) * R, Math.sin(a) * R, 0);
    cab.add(cyl(0.03, 0.03, 0.9, frame, 0, -0.45, 0, 6));
    cab.add(rbox(1.1, 0.75, 1.0, 0.12, std(CAB[i], { roughness: 0.45 }), 0, -1.15, 0));
    cab.add(rbox(1.15, 0.12, 1.05, 0.05, std('#f8fafc'), 0, -0.72, 0));
    wheel.add(cab);
    cabins.push(cab);
  }
  g.add(wheel);
  g.userData.update = (t: number) => {
    wheel.rotation.z = t * 0.07;
    for (const c of cabins) c.rotation.z = -wheel.rotation.z;
  };
  return g;
}

/** Montaña rusa: recta con un gran bucle vertical, raíles, traviesas y pilares. */
export function coasterLoop(night: boolean, R = 4.5, color = '#e5e7eb') {
  const g = new THREE.Group();
  const rail = std(color, { metalness: 0.6, roughness: 0.3 });
  const tie = std('#6b7280', { metalness: 0.4, roughness: 0.6 });
  const pillar = std('#9ca3af', { metalness: 0.5, roughness: 0.45 });
  const base = 1.1;
  // bucle en forma de lágrima (más alto que ancho), cerrado sobre la recta
  const loopPts: THREE.Vector3[] = [];
  for (let i = 0; i <= 80; i++) {
    const a = (i / 80) * Math.PI * 2;
    loopPts.push(new THREE.Vector3(Math.sin(a) * R * 0.78, base + R * 1.12 * (1 - Math.cos(a)), 0));
  }
  const loop = new THREE.CatmullRomCurve3(loopPts, true);
  const straight = new THREE.LineCurve3(new THREE.Vector3(-16, base, 0), new THREE.Vector3(16, base, 0));
  for (const z of [-0.42, 0.42]) {
    g.add(mesh(new THREE.TubeGeometry(loop, 160, 0.07, 6, true), rail, 0, 0, z));
    g.add(mesh(new THREE.TubeGeometry(straight, 4, 0.07, 6, false), rail, 0, 0, z));
  }
  const tieGeo = new THREE.BoxGeometry(0.12, 0.08, 0.95);
  for (let i = 0; i < 80; i++) {
    const p = loop.getPointAt(i / 80);
    const tg = loop.getTangentAt(i / 80);
    const m = new THREE.Mesh(tieGeo, tie);
    m.position.copy(p);
    m.rotation.z = Math.atan2(tg.y, tg.x);
    g.add(m);
  }
  for (let x = -16; x <= 16; x += 0.9) g.add(box(0.12, 0.08, 0.95, tie, x, base - 0.05, 0));
  for (let x = -14; x <= 14; x += 4) g.add(cyl(0.12, 0.16, base, pillar, x, base / 2, 0, 8));
  for (const s of [-1, 1]) {
    const h = base + R * 1.12;
    g.add(cyl(0.14, 0.2, h, pillar, s * R * 0.95, h / 2, -0.9, 8));
  }
  g.add(bulbsAlong(new THREE.CatmullRomCurve3(loopPts.map((p) => p.clone().setZ(0.55)), true), 70, night, 0.08));
  return g;
}

/** Caseta de feria con toldo de rayas. */
export function stall(color: string, night: boolean, seed = 1) {
  const g = new THREE.Group();
  const wood = texMat(tex.wood('#a0703f'), { roughness: 0.7, bumpScale: 0.3 });
  g.add(box(2.4, 1.0, 1.0, wood, 0, 0.5, 0));
  g.add(box(2.5, 0.08, 1.15, std('#f8fafc'), 0, 1.04, 0.05));
  g.add(box(2.4, 2.4, 0.08, wood, 0, 1.2, -1.0));
  const post = std('#f8fafc', { roughness: 0.5 });
  for (const x of [-1.15, 1.15]) for (const z of [-0.95, 0.5]) g.add(cyl(0.05, 0.05, 2.5, post, x, 1.25, z, 8));
  const white = std('#ffffff', { roughness: 0.8 });
  const col = std(color, { roughness: 0.8 });
  for (let i = 0; i < 8; i++) {
    const s = box(0.3, 0.06, 1.8, i % 2 ? white : col, -1.05 + i * 0.3, 2.62, -0.2);
    s.rotation.x = 0.28;
    g.add(s);
    const v = box(0.3, 0.3, 0.04, i % 2 ? white : col, -1.05 + i * 0.3, 2.38, 0.68);
    g.add(v);
  }
  const r = rng(seed);
  const prizes = ['#f472b6', '#60a5fa', '#facc15', '#34d399', '#fb923c'];
  for (let i = 0; i < 5; i++) g.add(sphere(0.16 + r() * 0.06, std(prizes[i % 5], { roughness: 0.9 }), -0.9 + i * 0.45, 1.5 + r() * 0.5, -0.85, 10));
  const curve = new THREE.LineCurve3(new THREE.Vector3(-1.2, 2.3, 0.72), new THREE.Vector3(1.2, 2.3, 0.72));
  g.add(bulbsAlong(curve, 9, night, 0.05));
  return g;
}

// ------------------------------------------------------------ Taller / fábrica
export function workbench(seed = 1) {
  const g = new THREE.Group();
  const top = texMat(tex.wood('#8b5e34'), { roughness: 0.7, bumpScale: 0.3 });
  const metal = std('#374151', { metalness: 0.6, roughness: 0.45 });
  g.add(box(2.6, 0.1, 0.9, top, 0, 0.92, 0));
  for (const x of [-1.2, 1.2]) for (const z of [-0.38, 0.38]) g.add(box(0.08, 0.92, 0.08, metal, x, 0.46, z));
  g.add(box(2.4, 0.05, 0.8, top, 0, 0.25, 0));
  // panel de herramientas
  g.add(box(2.6, 1.3, 0.05, std('#9ca3af', { roughness: 0.8 }), 0, 1.75, -0.45));
  const r = rng(seed);
  const tools = ['#dc2626', '#1d4ed8', '#f59e0b', '#111827', '#6b7280'];
  for (let i = 0; i < 9; i++) g.add(box(0.06, 0.25 + r() * 0.35, 0.04, std(tools[i % 5], { metalness: 0.4 }), -1.1 + i * 0.27, 1.7 + r() * 0.2, -0.41));
  g.add(box(0.5, 0.3, 0.35, std('#b91c1c', { roughness: 0.5 }), -0.8, 1.12, 0.05));
  g.add(cyl(0.12, 0.12, 0.25, std('#d4d4d8', { metalness: 0.8, roughness: 0.25 }), 0.6, 1.1, 0.1, 12));
  return g;
}

export function crate(s = 1) {
  return box(0.8 * s, 0.8 * s, 0.8 * s, texMat(tex.wood('#b07d45'), { roughness: 0.8, bumpScale: 0.4 }), 0, 0.4 * s, 0);
}

/** Máquina de engranajes que giran (userData.update). */
export function gearMachine() {
  const g = new THREE.Group();
  const body = std('#4b5563', { metalness: 0.55, roughness: 0.4 });
  const brass = std('#c08a2b', { metalness: 0.8, roughness: 0.3 });
  g.add(rbox(2.2, 1.8, 1.2, 0.08, body, 0, 0.9, 0));
  g.add(cyl(0.35, 0.35, 1.2, std('#9ca3af', { metalness: 0.7, roughness: 0.3 }), 0.6, 2.4, 0, 16));
  g.add(cyl(0.08, 0.1, 1.6, body, -0.7, 2.6, 0, 10));
  const gears: THREE.Mesh[] = [];
  for (const [x, y, r, dir] of [
    [-0.45, 1.15, 0.45, 1],
    [0.32, 0.8, 0.3, -1.5],
    [0.55, 1.4, 0.22, 2],
  ] as [number, number, number, number][]) {
    const gear = mesh(new THREE.CylinderGeometry(r, r, 0.1, 12), brass, x, y, 0.63);
    gear.rotation.x = Math.PI / 2;
    gear.userData.dir = dir;
    gears.push(gear);
    g.add(gear);
  }
  g.add(box(0.3, 0.2, 0.05, emissive('#22c55e', 2), -0.75, 1.6, 0.61));
  g.add(box(0.3, 0.2, 0.05, emissive('#ef4444', 2), -0.35, 1.6, 0.61));
  g.userData.update = (t: number) => {
    for (const gr of gears) gr.rotation.y = t * 0.8 * (gr.userData.dir as number);
  };
  return g;
}
