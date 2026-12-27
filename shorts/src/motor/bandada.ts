// La bandada (vídeo de las palomas del tren bala): muchas palomas volando, una tarjeta por paloma con los dibujos de paloma.ts en un
// atlas (cuatro plumajes por diez fases del aleteo). Quien la usa dice dónde está cada una en cada cuadro; aquí se dibuja mirando a la
// cámara, batiendo las alas a su ritmo.
import * as THREE from 'three';
import { NOINK } from './skill/ink';
import { Pen } from './skill/toon';
import { palomaLado, posePaloma, type ColoresPaloma } from './paloma';
import { hh } from './mundos/kit';

export interface Ave {
  p: [number, number, number];
  /** tamaño (1 = como las protagonistas) y hacia qué lado de la pantalla vuela */
  k?: number;
  dir?: 1 | -1;
  /** inclinación (rad) y ritmo del aleteo (veces por segundo) */
  giro?: number;
  bate?: number;
  /** planea en vez de batir */
  planea?: boolean;
}

const FASES = 10; // las nueve primeras baten; la última planea
const TW = 330, TH = 440, K = 0.5, X0 = -30, Y0 = 120; // casilla de 660 x 880 unidades del dibujo
const U = 0.00216;
export const PLUMAJES: ColoresPaloma[] = [
  { pluma: '#8fa2cc', cuello: ['#2fb59a', '#8a5ad0'], anilla: '#2c8cff' },
  { pluma: '#eef0f8', cuello: ['#9ad8d0', '#c8b0f0'], anilla: '#ff3d3d' },
  { pluma: '#d09a74', cuello: ['#e0705a', '#b05a90'], anilla: '#2cc05a' },
  { pluma: '#6474a4', cuello: ['#26a08c', '#7a4ac8'], anilla: '#ffc21e' },
];

/** `estado(i, f)` = dónde está la paloma i en el cuadro f (null = no se ve) */
export function bandada(M: { anim: ((t: number, cam: THREE.PerspectiveCamera) => void)[] }, R: THREE.Object3D, n: number, estado: (i: number, f: number) => Ave | null, o: { tinte?: string; expr?: string } = {}) {
  const P = PLUMAJES.length;
  const cv = document.createElement('canvas');
  cv.width = FASES * TW; cv.height = P * TH;
  const g = cv.getContext('2d')!;
  for (let i = 0; i < P; i++) for (let j = 0; j < FASES; j++) {
    g.save();
    g.beginPath(); g.rect(j * TW + 1, i * TH + 1, TW - 2, TH - 2); g.clip();
    g.setTransform(K, 0, 0, K, j * TW - X0 * K, i * TH - Y0 * K);
    const s = posePaloma(j === FASES - 1 ? 'flotar' : 'correr', o.expr ?? (['determined', 'laugh', 'smile', 'nervous'][i]), ((j / (FASES - 1)) / 5.2) * 30, 30, 0, 0);
    palomaLado(new Pen(g), PLUMAJES[i], { ...s, lift: 0 }, {}, -2.2);
    g.restore();
  }
  const atlas = new THREE.CanvasTexture(cv);
  atlas.colorSpace = THREE.SRGBColorSpace;
  atlas.anisotropy = 8;
  const w = (TW / K) * U * 0.42, h = (TH / K) * U * 0.42;
  const geo = new THREE.PlaneGeometry(w, h).translate(0, 0, 0);
  const casilla = new THREE.InstancedBufferAttribute(new Float32Array(n * 2), 2);
  casilla.setUsage(THREE.DynamicDrawUsage);
  geo.setAttribute('aCasilla', casilla);
  const mat = new THREE.MeshBasicMaterial({ map: atlas, alphaTest: 0.4, alphaToCoverage: true, side: THREE.DoubleSide, color: o.tinte ?? '#f2ece8' });
  mat.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec2 aCasilla;')
      .replace('#include <uv_vertex>', `#include <uv_vertex>
  vMapUv = vec2( ( aCasilla.x + uv.x ) / ${FASES}.0, 1.0 - ( aCasilla.y + 1.0 - uv.y ) / ${P}.0 );`);
  };
  mat.customProgramCacheKey = () => 'bandada';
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
      const k = a.k ?? 1, d = a.dir ?? 1, c = (((t * (a.bate ?? 5) + hh(i, 71)) % 1) + 1) % 1;
      // el cuerpo sube cuando el ala baja, como en las grandes
      pos.set(a.p[0], a.p[1] - 0.05 * k * (a.planea ? 0 : Math.cos(c * 2 * Math.PI)), a.p[2]);
      rot.copy(cam.quaternion).multiply(z.setFromAxisAngle(eje, (a.giro ?? 0)));
      m.setMatrixAt(i, q.compose(pos, rot, esc.set(k * d, k, k)));
      casilla.setXY(i, a.planea ? FASES - 1 : Math.min(FASES - 2, Math.floor(c * (FASES - 1))), i % P);
    }
    m.instanceMatrix.needsUpdate = casilla.needsUpdate = true;
  });
  return m;
}
