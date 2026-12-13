// Mundo del motor de la skill: convierte un escenario 3D de Clips Studio (src/engine/sets) al aspecto de la skill
// «shorts-animados-3d»: materiales de dos tonos con la sombra real del sol (shade.ts twoTone), cielo pintado por
// elevación y niebla del color del horizonte (lights.ts LOOK + shade.ts untone), nubes planas pintadas (paint.ts
// cloudHD) y un sol fijo por plano y relativo a la cámara (lights.ts LIGHTS), como world.ts de la skill.
// La geometría detallada de los 21 escenarios se conserva; solo cambian materiales, luz, cielo y niebla.
import * as THREE from 'three';
import type { SceneEnv } from '../types';
import type { BuiltSet } from '../engine/sets/sets';
import { isExterior } from '../engine/sets/sets';
import { LIGHTS, LOOK, type LightPreset, type WorldLook } from './skill/lights';
import { CHAR, TONE, twoTone, untone } from './skill/shade';
import { cloudHD } from './skill/paint';
import { NOINK } from './skill/ink';

export type Luz = 'day' | 'golden' | 'night' | 'interior' | 'interior_golden' | 'interior_night' | 'storm' | 'space';

// ------------------------------------------------------------ presets de luz (los de la skill + los que faltan)
const NIGHT: LightPreset = {
  ...LIGHTS.day,
  az: 60, el: 38,
  lit: [0.5, 0.6, 1.0], shade: [0.07, 0.08, 0.2], lift: [0.02, 0.03, 0.09], lambert: 0.35, sideK: 0.84, term: 0.18,
  charTint: [0.66, 0.74, 1.0], charShade: 0.8, charGrad: 0.09, bodyGrad: 0.22, sideTint: [0.82, 0.84, 1.0],
  blob: [0.55, 0.55, 0.7], actorShadow: false,
  fog: '#141a38', fogNear: 14, fogFar: 90, sunCol: '#9fb3ff', sunI: 1.2,
};
const INTERIOR: LightPreset = {
  ...LIGHTS.day,
  az: 120, el: 40,
  lit: [1.36, 1.28, 1.12], shade: [0.46, 0.42, 0.5], lift: [0.05, 0.05, 0.08], term: 0.25,
  charTint: [1.0, 0.96, 0.92], charShade: 0.9,
  fog: '#d8cfc4', fogNear: 30, fogFar: 160,
};
const INTERIOR_GOLDEN: LightPreset = {
  ...LIGHTS.golden,
  az: 110, el: 18,
  lit: [1.4, 0.92, 0.55], shade: [0.3, 0.26, 0.4], lift: [0.05, 0.05, 0.1], term: 0.12,
  charTint: [1.0, 0.86, 0.72], charShade: 0.88, actorShadow: false,
  fog: '#d9a888', fogNear: 30, fogFar: 160,
};
const INTERIOR_NIGHT: LightPreset = {
  ...LIGHTS.golden,
  az: 120, el: 50,
  lit: [1.15, 0.9, 0.62], shade: [0.16, 0.15, 0.28], lift: [0.04, 0.04, 0.1], term: 0.2,
  charTint: [1.0, 0.85, 0.7], charShade: 0.82, actorShadow: false,
  fog: '#2a2230', fogNear: 20, fogFar: 120,
};
const STORM: LightPreset = {
  ...LIGHTS.day,
  az: 70, el: 50,
  lit: [0.95, 0.98, 1.05], shade: [0.3, 0.32, 0.42], lift: [0.04, 0.05, 0.09],
  charTint: [0.9, 0.92, 0.98], charShade: 0.9,
  fog: '#7d8794', fogNear: 15, fogFar: 160, sunI: 1.6,
};
const SPACE: LightPreset = {
  ...LIGHTS.day,
  az: 80, el: 30,
  lit: [1.55, 1.5, 1.42], shade: [0.1, 0.1, 0.2], lift: [0.02, 0.02, 0.06], term: 0.1,
  charTint: [1.0, 0.97, 0.95], charShade: 0.8,
  fog: '#000000', fogNear: 400, fogFar: 1200,
};
export const PRESETS: Record<Luz, LightPreset> = {
  day: LIGHTS.day,
  golden: LIGHTS.golden,
  night: NIGHT,
  interior: INTERIOR,
  interior_golden: INTERIOR_GOLDEN,
  interior_night: INTERIOR_NIGHT,
  storm: STORM,
  space: SPACE,
};
/** Etalonaje de la skill que corresponde a cada luz (grade.ts solo trae día y atardecer). */
export const GRADE_OF: Record<Luz, { light: 'day' | 'golden'; amount: number }> = {
  day: { light: 'day', amount: 1 },
  golden: { light: 'golden', amount: 1 },
  night: { light: 'day', amount: 0.55 },
  interior: { light: 'day', amount: 0.85 },
  interior_golden: { light: 'golden', amount: 0.85 },
  interior_night: { light: 'golden', amount: 0.6 },
  storm: { light: 'day', amount: 0.6 },
  space: { light: 'day', amount: 0.5 },
};

export function luzFor(env: SceneEnv): Luz {
  if (env.preset === 'espacio') return 'space';
  const ext = isExterior(env.preset) || env.preset === 'imagen';
  if (!ext) {
    if (env.preset === 'cueva' || env.preset === 'escenario') return 'interior_night';
    return env.time === 'noche' ? 'interior_night' : env.time === 'atardecer' ? 'interior_golden' : 'interior';
  }
  if (env.time === 'noche') return 'night';
  if (env.weather === 'lluvia' || env.weather === 'tormenta') return 'storm';
  return env.time === 'atardecer' ? 'golden' : 'day';
}

// ------------------------------------------------------------ materiales de dos tonos
const converted = new WeakMap<THREE.Material, THREE.Material>();
type AnyLit = THREE.MeshStandardMaterial & THREE.MeshPhongMaterial & { flatShading?: boolean };
const isLit = (m: THREE.Material) => {
  const x = m as unknown as Record<string, boolean>;
  return !!(x.isMeshStandardMaterial || x.isMeshLambertMaterial || x.isMeshPhongMaterial || x.isMeshToonMaterial);
};

/** Material iluminado de la app → MeshLambertMaterial con el sombreado de dos tonos de la skill (mismo color,
 *  textura, transparencia y emisión: lámparas y pantallas siguen brillando). */
function toTwoTone(m: THREE.Material): THREE.Material {
  if (!isLit(m)) return m;
  const hit = converted.get(m);
  if (hit) return hit;
  const s = m as AnyLit;
  const l = new THREE.MeshLambertMaterial({
    color: s.color?.clone() ?? new THREE.Color('#ffffff'),
    map: s.map ?? null,
    vertexColors: s.vertexColors,
    transparent: s.transparent,
    opacity: s.opacity,
    side: s.side,
    alphaTest: s.alphaTest,
    alphaMap: s.alphaMap ?? null,
    emissive: s.emissive?.clone() ?? new THREE.Color(0),
    emissiveIntensity: s.emissiveIntensity ?? 1,
    emissiveMap: s.emissiveMap ?? null,
    fog: s.fog,
    depthWrite: s.depthWrite,
    depthTest: s.depthTest,
    flatShading: !!s.flatShading,
    polygonOffset: s.polygonOffset,
    polygonOffsetFactor: s.polygonOffsetFactor,
    polygonOffsetUnits: s.polygonOffsetUnits,
  });
  l.name = m.name;
  twoTone(l);
  converted.set(m, l);
  return l;
}

// ------------------------------------------------------------ cielo pintado de la skill (world.ts)
const SKY_VS = 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }';
const SKY_FS = `uniform vec3 c0, c1, c2, c3, c4; uniform vec4 e; varying vec3 vP;
void main(){ float el = asin(clamp(normalize(vP).y, -1.0, 1.0));
  vec3 c = mix(c0, c1, smoothstep(0.0, e.x, el)); c = mix(c, c2, smoothstep(e.x, e.y, el));
  c = mix(c, c3, smoothstep(e.y, e.z, el)); c = mix(c, c4, smoothstep(e.z, e.w, el)); gl_FragColor = vec4(c, 1.0); }`;

const hh = (i: number, s = 0) => {
  const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453;
  return v - Math.floor(v);
};

/** Un escenario de la app con el aspecto de la skill. Se crea una vez por escenario y se ajusta en cada fotograma. */
export class MundoSkill {
  readonly set: BuiltSet;
  readonly env: SceneEnv;
  readonly luz: Luz;
  readonly L: LightPreset;
  readonly K: WorldLook | null;
  readonly sun: THREE.DirectionalLight;
  /** Grupo para los personajes y efectos de la skill (tarjetas). */
  readonly cast = new THREE.Group();
  private skyMat: THREE.ShaderMaterial | null = null;
  private sky: THREE.Mesh | null = null;
  private clouds: THREE.Mesh[] = [];
  private fog: THREE.Fog;
  private baseFog: { near: number; far: number } | null;

  constructor(set: BuiltSet, env: SceneEnv, quality: number) {
    this.set = set;
    this.env = env;
    this.luz = luzFor(env);
    this.L = PRESETS[this.luz];
    const scene = set.scene;
    const exterior = isExterior(env.preset);
    // con niebla, lluvia o tormenta el cielo pintado de la skill (azul limpio) no encaja: se queda el del escenario
    const clear = env.weather === 'ninguno' || env.weather === 'nieve';
    const paintSky = exterior && clear && (this.luz === 'day' || this.luz === 'golden');
    this.K = paintSky ? LOOK[this.luz as 'day' | 'golden'] : null;

    // 1) materiales de dos tonos; el resto de luces del escenario no cuenta (la skill solo usa el sol)
    const suns: THREE.DirectionalLight[] = [];
    scene.traverse((o) => {
      const m = o as THREE.Mesh;
      if (m.isMesh && m.material) {
        m.material = Array.isArray(m.material) ? m.material.map(toTwoTone) : toTwoTone(m.material);
      }
      const d = o as THREE.DirectionalLight;
      if (d.isDirectionalLight) {
        if (d.castShadow) suns.push(d);
        d.castShadow = false;
      }
    });
    scene.environment = null;
    // 2) cielo: el pintado de la skill en exteriores de día y atardecer (el del escenario se oculta)
    if (paintSky) {
      scene.traverse((o) => {
        const m = o as THREE.Mesh;
        const mat = m.material as THREE.Material | undefined;
        if (!m.isMesh || !mat || Array.isArray(mat)) return;
        const geo = m.geometry as THREE.BufferGeometry;
        if (!geo.boundingSphere) geo.computeBoundingSphere();
        const r = (geo.boundingSphere?.radius ?? 0) * Math.max(m.scale.x, m.scale.y, m.scale.z);
        if (mat.side === THREE.BackSide && r >= 150) m.visible = false;
        if (o.type === 'Sky') m.visible = false;
      });
      scene.background = null;
      this.skyMat = new THREE.ShaderMaterial({
        uniforms: {
          c0: { value: new THREE.Color() }, c1: { value: new THREE.Color() }, c2: { value: new THREE.Color() },
          c3: { value: new THREE.Color() }, c4: { value: new THREE.Color() }, e: { value: new THREE.Vector4() },
        },
        vertexShader: SKY_VS, fragmentShader: SKY_FS, side: THREE.BackSide, depthWrite: false, fog: false,
      });
      this.sky = new THREE.Mesh(new THREE.SphereGeometry(950, 48, 24), this.skyMat);
      this.sky.renderOrder = -1;
      this.sky.frustumCulled = false;
      this.sky.layers.set(NOINK);
      scene.add(this.sky);
      // nubes planas pintadas en un anillo alrededor del horizonte
      const pal = this.luz === 'golden' ? { lit: '#ffd2a8', mid: '#f2a08f', shade: '#a98fc4' } : { lit: '#fbf8f1', mid: '#e1e5f3', shade: '#c3cbe9' };
      const maps = [0, 1, 2, 3].map((k) => cloudHD(k, pal));
      const n = quality >= 1 ? 22 : 12;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 + hh(i, env.variant) * 0.5;
        const d = 520 + hh(i, 21) * 300;
        const w = 120 + hh(i, 23) * 120;
        const c = new THREE.Mesh(
          new THREE.PlaneGeometry(1, 1),
          new THREE.MeshBasicMaterial({ map: maps[i % 4], color: new THREE.Color(1.08, 1.08, 1.08), transparent: true, depthWrite: false, fog: false }),
        );
        c.position.set(Math.cos(a) * d, 70 + hh(i, 22) * 170, Math.sin(a) * d);
        c.scale.set(w, w / 2, 1);
        c.layers.set(NOINK);
        c.renderOrder = -0.5;
        this.clouds.push(c);
        scene.add(c);
      }
    }
    // 3) sol de la skill: el único que proyecta sombra (es la luz direccional 0 del shader de dos tonos)
    this.sun = suns[0] ?? new THREE.DirectionalLight('#fff0d6', 2.6);
    if (!suns[0]) scene.add(this.sun, this.sun.target);
    this.sun.castShadow = true;
    // las tarjetas de personaje viven en la capa NOINK: la cámara de sombra tiene que verlas para que proyecten
    this.sun.shadow.camera.layers.enable(NOINK);
    const sm =quality >= 2 ? 2048 : quality >= 1 ? 2048 : 1024;
    this.sun.shadow.mapSize.set(sm, sm);
    this.sun.shadow.map?.dispose();
    this.sun.shadow.map = null;
    // 4) niebla del color del horizonte (la distancia la decide el escenario: niebla, lluvia, interiores…)
    const f = scene.fog as THREE.Fog | null;
    this.baseFog = f && (f as THREE.Fog).isFog ? { near: f.near, far: f.far } : null;
    this.fog = new THREE.Fog('#b8d0ec', this.L.fogNear, this.L.fogFar);
    scene.add(this.cast);
  }

  /** Ajusta luz, cielo y niebla para un fotograma (los uniformes de la skill son globales: se ponen antes de cada render). */
  apply(cam: THREE.PerspectiveCamera, focus: THREE.Vector3, sunDir: THREE.Vector3, flash = 0) {
    const L = this.L;
    const scene = this.set.scene;
    const k = 1 + flash * 1.5;
    // sol y su cámara de sombra alrededor de lo que se mira
    this.sun.color.set(L.sunCol);
    this.sun.intensity = L.sunI;
    const dist = cam.position.distanceTo(focus);
    const R = THREE.MathUtils.clamp(dist * 1.15 + 7, 10, 120);
    this.sun.position.copy(focus).addScaledVector(sunDir, 300);
    this.sun.target.position.copy(focus);
    this.sun.target.updateMatrixWorld();
    const sc = this.sun.shadow.camera;
    sc.left = -R; sc.right = R; sc.top = R; sc.bottom = -R; sc.near = 20; sc.far = 700;
    sc.updateProjectionMatrix();
    this.sun.shadow.bias = L.bias;
    this.sun.shadow.normalBias = L.normalBias * (R / 12);
    // sombreado de dos tonos (mundo) y tarjetas de personaje
    TONE.uLitCol.value.set(L.lit[0] * k, L.lit[1] * k, L.lit[2] * k);
    TONE.uShadeCol.value.set(L.shade[0] * k, L.shade[1] * k, L.shade[2] * k);
    TONE.uShadeLift.value.set(...L.lift);
    TONE.uLambert.value = L.lambert;
    TONE.uSideK.value = L.sideK;
    TONE.uTerm.value = L.term;
    TONE.uBounce.value.set(...(this.K?.bounce ?? [0, 0, 0]));
    TONE.uSat.value = this.K ? 0.9 : 1;
    CHAR.uCharTint.value.set(L.charTint[0] * Math.min(k, 1.4), L.charTint[1] * Math.min(k, 1.4), L.charTint[2] * Math.min(k, 1.4));
    CHAR.uCharShade.value = L.charShade;
    CHAR.uGrad.value = L.charGrad;
    CHAR.uBodyGrad.value = L.bodyGrad;
    CHAR.uSideTint.value.set(...L.sideTint);
    // cielo pintado y nubes
    if (this.sky && this.skyMat && this.K) {
      const su = this.skyMat.uniforms;
      this.K.sky.c.forEach((h, i) => untone(h, su['c' + i].value as THREE.Color));
      const e = this.K.sky.e.map((d) => THREE.MathUtils.degToRad(d));
      (su.e.value as THREE.Vector4).set(e[1], e[2], e[3], e[4]);
      this.sky.position.copy(cam.position);
      for (const c of this.clouds) c.quaternion.copy(cam.quaternion);
    }
    // niebla del color del horizonte de la skill, a la distancia del escenario
    untone(L.fog, this.fog.color);
    if (this.baseFog) {
      this.fog.near = this.baseFog.near;
      this.fog.far = this.baseFog.far;
    } else {
      this.fog.near = L.fogNear;
      this.fog.far = L.fogFar;
    }
    if (this.luz === 'night' || this.luz === 'space') {
      // de noche y en el espacio se conserva el cielo del escenario (estrellas, luna, planeta)
      if (this.baseFog) scene.fog = this.fog;
      else scene.fog = null;
    } else scene.fog = this.fog;
  }

  /** Dirección del sol para un plano (fija durante el plano, relativa a la cámara, como shotSun de la skill). */
  static sunFor(L: LightPreset, viewDir: THREE.Vector3, sign: number): THREE.Vector3 {
    let fx = viewDir.x;
    let fz = viewDir.z;
    const n = Math.hypot(fx, fz) || 1;
    fx /= n;
    fz /= n;
    const az = THREE.MathUtils.degToRad(L.az * sign);
    const el = THREE.MathUtils.degToRad(L.el);
    const hx = fx * Math.cos(az) - fz * Math.sin(az);
    const hz = fz * Math.cos(az) + fx * Math.sin(az);
    return new THREE.Vector3(hx * Math.cos(el), Math.sin(el), hz * Math.cos(el)).normalize();
  }

  dispose() {
    this.sky?.geometry.dispose();
    this.skyMat?.dispose();
    for (const c of this.clouds) {
      c.geometry.dispose();
      (c.material as THREE.Material).dispose();
    }
  }
}
