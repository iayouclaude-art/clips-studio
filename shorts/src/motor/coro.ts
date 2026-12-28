// El coro (vídeo de los 35 pájaros): muchos pinzones cada uno en su rulo, con los dibujos de pinzon.ts en un atlas (seis plumajes y rulos por
// nueve gestos). Quien lo usa dice dónde está cada uno, hacia dónde mira y qué hace en cada cuadro; aquí se dibuja y se le hace respirar.
import * as THREE from 'three';
import { NOINK } from './skill/ink';
import { Pen } from './skill/toon';
import { PLUMAS_PINZON, pinzonLado, posePinzon, type AdornosPinzon } from './pinzon';
import { hh } from './mundos/kit';

export type Gesto = 'mira' | 'canta' | 'chis' | 'susto' | 'risa' | 'duerme' | 'feliz' | 'vuela';
export interface Pinzoncito {
  p: [number, number, number];
  /** alto del rulo con su pinzón, en metros (0,20 = tamaño de bolsillo) */
  k?: number;
  /** hacia qué lado de la pantalla mira */
  dir?: 1 | -1;
  giro?: number;
  hace?: Gesto;
  /** achatado al entrar y salir (1 = normal) */
  aplasta?: number;
}

const TW = 260, TH = 328, K = 0.4, X0 = -25, Y0 = 180; // casilla de 650 x 820 unidades del dibujo
const RULOS = ['#ff6fb2', '#63c9a6', '#ff9f43', '#7fa8ff', '#c58bff', '#ffd23f'];
// acción, expresión, cuadro del dibujo, parpadeo y adorno
const CASILLAS: [string, string, number, number, AdornosPinzon][] = [
  ['quieto', 'smile', 20, 0, { en: 'rulo' }], ['quieto', 'smile', 20, 1, { en: 'rulo' }],
  ['quieto', 'sing', 5, 0, { en: 'rulo' }], ['quieto', 'sing', 9, 0, { en: 'rulo' }],
  ['dedo', 'nervous', 14, 0, { en: 'rulo' }], ['asustarse', 'shock', 12, 0, { en: 'rulo' }],
  ['quieto', 'laugh', 9, 0, { en: 'rulo' }], ['quieto', 'relief', 20, 0, { en: 'rulo', gorro: 'dormir' }], ['quieto', 'proud', 20, 0, { en: 'rulo', cinturon: true }],
];
const N = CASILLAS.length;

/** `estado(i, f)` = dónde está y qué hace el pinzón i en el cuadro f (null = no se ve) */
export function coro(M: { anim: ((t: number, cam: THREE.PerspectiveCamera) => void)[] }, R: THREE.Object3D, n: number, estado: (i: number, f: number) => Pinzoncito | null, o: { tinte?: string; plano?: boolean } = {}) {
  const P = RULOS.length, cv = document.createElement('canvas');
  cv.width = N * TW; cv.height = P * TH;
  const g = cv.getContext('2d')!;
  for (let i = 0; i < P; i++) CASILLAS.forEach(([ac, ex, fl, bl, ad], j) => {
    const a = { ...ad, rulo: RULOS[i] };
    g.save();
    g.beginPath(); g.rect(j * TW + 1, i * TH + 1, TW - 2, TH - 2); g.clip();
    g.setTransform(K, 0, 0, K, j * TW - X0 * K, i * TH - Y0 * K);
    pinzonLado(new Pen(g), PLUMAS_PINZON[i % PLUMAS_PINZON.length], posePinzon(ac as never, ex, fl, 30, 0, bl, a), a, -2.2);
    g.restore();
  });
  const atlas = new THREE.CanvasTexture(cv);
  atlas.colorSpace = THREE.SRGBColorSpace;
  atlas.anisotropy = 8;
  // el rulo mide 1 de alto: la tarjeta se escala con k
  const h = 1.4, w = (h * TW) / TH, geo = new THREE.PlaneGeometry(w, h).translate(0, 0.08, 0);
  const casilla = new THREE.InstancedBufferAttribute(new Float32Array(n * 2), 2);
  casilla.setUsage(THREE.DynamicDrawUsage);
  geo.setAttribute('aCasilla', casilla);
  const mat = new THREE.MeshBasicMaterial({ map: atlas, alphaTest: 0.4, alphaToCoverage: true, side: THREE.DoubleSide, color: o.tinte ?? '#f0ecec' });
  mat.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec2 aCasilla;')
      .replace('#include <uv_vertex>', `#include <uv_vertex>
  vMapUv = vec2( ( aCasilla.x + uv.x ) / ${N}.0, 1.0 - ( aCasilla.y + 1.0 - uv.y ) / ${P}.0 );`);
  };
  mat.customProgramCacheKey = () => 'coro';
  const m = new THREE.InstancedMesh(geo, mat, n);
  m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  m.frustumCulled = false;
  m.layers.set(NOINK);
  R.add(m);
  const q = new THREE.Matrix4(), rot = new THREE.Quaternion(), eje = new THREE.Vector3(0, 0, 1), pos = new THREE.Vector3(), esc = new THREE.Vector3(), z = new THREE.Quaternion();
  M.anim.push((t, cam) => {
    const f = t * 30;
    for (let i = 0; i < n; i++) {
      const a = estado(i, f);
      if (!a) { m.setMatrixAt(i, q.makeScale(0, 0, 0).setPosition(0, -900, 0)); continue; }
      const k = a.k ?? 0.2, d = a.dir ?? 1, r = hh(i, 71), G = a.hace ?? 'mira', s = a.aplasta ?? 1;
      // cada cual a su ritmo: respira, parpadea y, si canta, abre y cierra el pico
      const c = (t * (G === 'canta' ? 3.4 : G === 'risa' ? 4.2 : 0.9) + r) % 1, vaiven = (G === 'canta' || G === 'risa' ? 0.05 : 0.02) * Math.sin(c * 2 * Math.PI);
      const par = (t * 0.36 + r * 7) % 1 < 0.045;
      const col = G === 'canta' ? (c < 0.55 ? 3 : 1) : G === 'chis' ? 4 : G === 'susto' ? 5 : G === 'risa' ? (c < 0.5 ? 6 : 0) : G === 'duerme' ? 7 : G === 'feliz' ? 8 : par ? 1 : 0;
      pos.set(a.p[0], a.p[1], a.p[2]);
      if (o.plano) rot.identity(); else rot.copy(cam.quaternion);
      rot.multiply(z.setFromAxisAngle(eje, a.giro ?? 0));
      m.setMatrixAt(i, q.compose(pos, rot, esc.set(k * d * (1 - vaiven * 0.7) * (2 - s), k * (1 + vaiven) * s, k)));
      casilla.setXY(i, col, i % P);
    }
    m.instanceMatrix.needsUpdate = casilla.needsUpdate = true;
  });
  return m;
}
