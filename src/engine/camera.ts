// Movimientos de cámara 3D cinematográficos.
import * as THREE from 'three';
import type { CamEase, CameraKey, Scene, ShotSize } from '../types';
import { clamp, ease, fbm1, lerp } from '../util/math';

export const BASE_FOV = 50;

const VISIBLE_H: Record<ShotSize, number> = { general: 6.4, americano: 3.0, medio: 2.05, primer_plano: 1.2, detalle: 0.72 };
// altura del objetivo relativa a la altura del personaje (1 = cabeza)
const TARGET_Y: Record<ShotSize, number> = { general: 0.72, americano: 0.52, medio: 0.64, primer_plano: 0.76, detalle: 0.82 };
const CAM_LIFT: Record<ShotSize, number> = { general: 0.75, americano: 0.2, medio: 0.1, primer_plano: 0.04, detalle: 0 };
export const DOF_SHOT: Record<ShotSize, number> = { general: 0.45, americano: 0.7, medio: 1, primer_plano: 1.35, detalle: 1.7 };

export interface Focus {
  x: number;
  z: number;
  h: number; // altura del personaje enfocado (unidades de mundo)
  /** Ancho que debe verse para que no se corte a nadie (0 = no importa). */
  span: number;
  /** Personajes enfocados (los demás no deben quedar cortados por el borde). */
  ids?: string[];
}

export const EASES: Record<CamEase, (t: number) => number> = {
  suave: ease.inOutCubic,
  rapido: ease.outExpo,
  lineal: ease.linear,
  corte: (t: number) => (t > 0 ? 1 : 0),
};

/** Momento (segundos dentro de la escena) en que empieza un movimiento de la línea de tiempo. */
export function keyStart(k: CameraKey, speechStart: number, speechEnd: number): number {
  const len = Math.max(0.3, speechEnd - speechStart);
  return speechStart + clamp(k.at) * len;
}

export interface KeyState {
  zoom: number;
  focus: string;
  prevFocus: string;
  /** 0..1: avance del cambio de enfoque de prevFocus a focus. */
  focusK: number;
}

/** Evalúa la línea de tiempo de la cámara en el instante lt (con aceleración y frenada suaves). */
export function evalKeys(keys: CameraKey[] | undefined, lt: number, speechStart: number, speechEnd: number): KeyState {
  const st: KeyState = { zoom: 1, focus: 'auto', prevFocus: 'auto', focusK: 1 };
  if (!keys?.length) return st;
  const sorted = [...keys].sort((a, b) => a.at - b.at);
  for (const k of sorted) {
    const s = keyStart(k, speechStart, speechEnd);
    if (lt < s) break;
    const e = EASES[k.ease] ?? ease.inOutCubic;
    const p = e(clamp((lt - s) / Math.max(0.05, k.dur)));
    st.zoom = lerp(st.zoom, clamp(k.zoom, 0.6, 2.2), p);
    const f = k.focus || 'auto';
    if (f !== st.focus) {
      st.prevFocus = st.focus;
      st.focus = f;
      st.focusK = p;
    } else if (st.focusK < 1) st.focusK = Math.max(st.focusK, p);
  }
  return st;
}

export interface CamState {
  pos: THREE.Vector3;
  target: THREE.Vector3;
  fov: number;
  roll: number;
}

export function computeCamera(scene: Scene, lt: number, dur: number, focus: Focus, shake: number, aspect = 9 / 16, zoom = 1): CamState {
  const c = scene.camera;
  const i = clamp(c.intensity, 0.2, 2.5);
  const shot = c.shot;
  const fov = BASE_FOV;
  const tanH = Math.tan(THREE.MathUtils.degToRad(fov / 2));
  let vh = VISIBLE_H[shot];
  if (shot === 'general') vh = Math.max(vh, focus.h * 3.4);
  // Que no se corte a ningún personaje por accidente: el plano se abre lo necesario para que quepan
  if (focus.span > 0 && shot !== 'primer_plano' && shot !== 'detalle') vh = Math.max(vh, focus.span / Math.max(0.3, aspect));
  let dist = vh / (2 * tanH);
  const ty = focus.h * TARGET_Y[shot] + (shot === 'general' ? 0.1 : 0);
  const target = new THREE.Vector3(focus.x, ty, focus.z);
  let camY = ty + CAM_LIFT[shot];
  let camX = focus.x;
  let orbit = 0;
  let roll = 0;
  let fovOut = fov;
  const kRaw = dur > 0 ? clamp(lt / dur) : 0;
  const k = ease.inOutSine(kRaw);

  switch (c.move) {
    case 'estatica':
      break;
    case 'acercar':
      dist *= lerp(1 + 0.2 * i, 1 - 0.14 * i, k);
      break;
    case 'alejar':
      dist *= lerp(1 - 0.14 * i, 1 + 0.22 * i, k);
      break;
    case 'zoom_rapido': {
      const z = ease.outExpo(clamp(lt / 0.42));
      dist *= lerp(1 + 1.1 * i, 1, z) * lerp(1, 0.94, k);
      break;
    }
    case 'izquierda':
    case 'derecha': {
      const s = c.move === 'izquierda' ? -1 : 1;
      const w = dist * 0.32 * i;
      camX += lerp(-w, w, k) * s;
      target.x += lerp(-w, w, k) * s * 0.55;
      break;
    }
    case 'orbita_izq':
    case 'orbita_der': {
      const s = c.move === 'orbita_izq' ? -1 : 1;
      orbit = THREE.MathUtils.degToRad(lerp(-16, 16, k) * i * s);
      break;
    }
    case 'subir':
    case 'bajar': {
      const s = c.move === 'subir' ? 1 : -1;
      const a = dist * 0.35 * i;
      camY += lerp(-a, a, k) * s;
      camY = Math.max(0.25, camY);
      break;
    }
    case 'vertigo': {
      const d2 = dist * lerp(1, 1 + 0.9 * i, ease.inOutCubic(kRaw));
      fovOut = THREE.MathUtils.radToDeg(2 * Math.atan(vh / 2 / d2));
      dist = d2;
      break;
    }
    case 'contrapicado':
      camY = Math.max(0.22, focus.h * 0.18);
      target.y = ty + focus.h * 0.12;
      dist *= lerp(1.08, 0.92, k);
      break;
    case 'picado':
      camY = ty + dist * 0.65;
      dist *= lerp(1.05, 0.9, k) * 0.85;
      break;
    case 'temblor':
      break;
    case 'seguimiento':
      dist *= lerp(1.05, 0.95, k);
      break;
    case 'giro':
      roll = THREE.MathUtils.degToRad(lerp(-7, 7, k) * i);
      dist *= lerp(1.08, 0.92, k);
      break;
  }

  // Zoom de la línea de tiempo (acercar/alejar sincronizado con la narración)
  if (zoom !== 1) {
    const z = clamp(zoom, 0.6, 2.2);
    dist /= z;
    // al acercarse, la cámara baja un poco hacia la cara para no perder la cabeza del encuadre
    if (z > 1) {
      const toFace = clamp((z - 1) / 0.8) * focus.h * 0.12;
      target.y += toFace;
      camY += toFace;
    }
  }
  // Que no se corte la cabeza al acercarse: el encuadre sube lo justo para que quepa (con margen)
  if (c.move !== 'vertigo') {
    const visH = 2 * dist * tanH;
    const headTop = focus.h * 1.1; // cabeza + pelo
    const want = Math.min(focus.h * 0.88, headTop - visH * 0.44);
    if (want > target.y) {
      const dy = want - target.y;
      target.y += dy;
      camY += dy;
    }
  }
  const pos = new THREE.Vector3(camX, camY, focus.z + dist);
  if (orbit) {
    const off = pos.clone().sub(target);
    off.applyAxisAngle(new THREE.Vector3(0, 1, 0), orbit);
    pos.copy(target).add(off);
  }

  // cámara en mano y temblores
  const hh = c.handheld ? 1 : 0;
  const amp = dist * (0.006 * hh + (c.move === 'temblor' ? 0.03 * i : 0) + shake * 0.035);
  if (amp > 0) {
    const f = c.move === 'temblor' || shake > 0 ? 9 : 0.45;
    pos.x += fbm1(lt * f + 3.1) * amp;
    pos.y += fbm1(lt * f + 7.7) * amp;
    target.x += fbm1(lt * f + 11.3) * amp * 0.6;
    target.y += fbm1(lt * f + 19.9) * amp * 0.6;
    roll += fbm1(lt * f + 23.3) * amp * 0.05;
  }
  return { pos, target, fov: fovOut, roll };
}

export function applyCamera(cam: THREE.PerspectiveCamera, s: CamState) {
  cam.fov = s.fov;
  cam.position.copy(s.pos);
  cam.up.set(0, 1, 0);
  cam.lookAt(s.target);
  if (s.roll) cam.rotateZ(s.roll);
  cam.updateProjectionMatrix();
  cam.updateMatrixWorld();
}
