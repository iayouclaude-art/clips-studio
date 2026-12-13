// Escenarios 3D procedurales con iluminación cinematográfica.
import * as THREE from 'three';
import { Sky } from 'three/examples/jsm/objects/Sky.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import type { EnvPreset, SceneEnv, TimeOfDay } from '../../types';
import { rng } from '../../util/math';
import * as K from './kit';
import { rep, tex } from './textures';

export interface BuiltSet {
  key: string;
  scene: THREE.Scene;
  exposure: number;
  charTint: number; // brillo de los personajes 2D
  charGlow: number; // contorno luminoso para escenas oscuras (0..1)
  shadowOpacity: number;
  bloom: { threshold: number; strength: number };
  update(t: number): void;
  dispose(): void;
  lightning: boolean;
}

interface Ctx {
  renderer: THREE.WebGLRenderer;
  scene: THREE.Scene;
  time: TimeOfDay;
  weather: SceneEnv['weather'];
  seed: number;
  r: () => number;
  updaters: ((t: number) => void)[];
  night: boolean;
  quality: number; // 0 rápida .. 2 alta
  skyHorizon?: string;
}

/** Mapas de entorno del cielo, uno por motor WebGL (ver roomEnv). */
const skyEnvByRenderer = new WeakMap<THREE.WebGLRenderer, Map<string, THREE.Texture>>();
/**
 * Mapa de entorno (reflejos y luz ambiental). Es una textura de la GPU: pertenece al motor WebGL que
 * la creó y NO sirve en otro. Antes se guardaba una sola para toda la app y el motor de exportación
 * (distinto del de la vista previa) se quedaba sin reflejos ni luz ambiental: el vídeo exportado
 * salía distinto de la vista previa. Ahora hay una por motor.
 */
const envByRenderer = new WeakMap<THREE.WebGLRenderer, THREE.Texture>();
function roomEnv(renderer: THREE.WebGLRenderer): THREE.Texture {
  let t = envByRenderer.get(renderer);
  if (!t) {
    const pm = new THREE.PMREMGenerator(renderer);
    t = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    pm.dispose();
    envByRenderer.set(renderer, t);
  }
  return t;
}

function skyParams(time: TimeOfDay) {
  if (time === 'atardecer') return { elevation: 4, azimuth: 248, turbidity: 6, rayleigh: 2.4, mie: 0.005, g: 0.85 };
  return { elevation: 48, azimuth: 35, turbidity: 1.6, rayleigh: 2.0, mie: 0.003, g: 0.8 };
}

const SKY_VERT = 'varying vec3 vDir; void main(){ vDir = normalize(position); vec4 p = modelViewMatrix*vec4(position,1.0); gl_Position = projectionMatrix*p; gl_Position.z = gl_Position.w; }';
const SKY_FRAG = `
uniform vec3 top; uniform vec3 horizon; uniform vec3 bottom; uniform vec3 sunDir; uniform vec3 sunColor; uniform float clouds; uniform float seed;
varying vec3 vDir;
float h(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)) + seed) * 43758.5453); }
float n(vec2 p){ vec2 i=floor(p), f=fract(p); vec2 u=f*f*(3.0-2.0*f);
  return mix(mix(h(i),h(i+vec2(1,0)),u.x), mix(h(i+vec2(0,1)),h(i+vec2(1,1)),u.x), u.y); }
float fbm(vec2 p){ float v=0.0, a=0.5; for(int i=0;i<5;i++){ v+=a*n(p); p*=2.03; a*=0.5; } return v; }
void main(){
  vec3 d = normalize(vDir);
  float e = d.y;
  vec3 col = e > 0.0 ? mix(horizon, top, pow(clamp(e,0.0,1.0), 0.55)) : mix(horizon, bottom, clamp(-e*4.0,0.0,1.0));
  float sd = max(dot(d, normalize(sunDir)), 0.0);
  col += sunColor * (pow(sd, 600.0) * 6.0 + pow(sd, 12.0) * 0.18);
  if (e > 0.01 && clouds > 0.0) {
    vec2 uv = d.xz / (e + 0.08) * 1.2;
    float c = fbm(uv * 1.1 + vec2(seed*0.37, 0.0));
    c = smoothstep(0.52 - clouds*0.18, 0.85, c) * smoothstep(0.0, 0.18, e);
    vec3 cc = mix(vec3(0.62,0.66,0.72), vec3(1.0), clamp(fbm(uv*2.0+3.0)*1.2,0.0,1.0));
    cc = mix(cc, sunColor, 0.15);
    col = mix(col, cc, c * 0.92);
  }
  gl_FragColor = vec4(col, 1.0);
  #include <colorspace_fragment>
}`;

function skyMesh(top: string, horizon: string, bottom: string, sunDir: THREE.Vector3, sunColor: string, clouds: number, seed: number) {
  const lin = (h: string) => new THREE.Color(h);
  return new THREE.Mesh(
    new THREE.SphereGeometry(350, 48, 24),
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
      uniforms: {
        top: { value: lin(top) },
        horizon: { value: lin(horizon) },
        bottom: { value: lin(bottom) },
        sunDir: { value: sunDir.clone() },
        sunColor: { value: lin(sunColor) },
        clouds: { value: clouds },
        seed: { value: seed },
      },
      vertexShader: SKY_VERT,
      fragmentShader: SKY_FRAG,
    }),
  );
}

function addSky(c: Ctx): THREE.Vector3 {
  const p = skyParams(c.time);
  const phi = THREE.MathUtils.degToRad(90 - p.elevation);
  const theta = THREE.MathUtils.degToRad(p.azimuth);
  const sun = new THREE.Vector3().setFromSphericalCoords(1, phi, theta);
  const stormy = c.weather === 'lluvia' || c.weather === 'tormenta' || c.weather === 'nieve';
  const evening = c.time === 'atardecer';
  let cols: [string, string, string, string];
  if (stormy) cols = ['#4b5563', '#9aa3ad', '#6b7280', '#c8ccd2'];
  else if (evening) cols = ['#24305e', '#f6a15c', '#7a4a3a', '#ffb070'];
  else cols = ['#1f5fbf', '#a8cdf0', '#8aa1b5', '#fff6e0'];
  if (!stormy && !evening && c.seed % 3 === 2) cols = ['#2a6fd1', '#c4e0f7', '#8aa1b5', '#fff6e0'];
  const clouds = stormy ? 0.9 : evening ? 0.45 : 0.35 + (c.seed % 3) * 0.15;
  if (evening) {
    // Sky físico para atardeceres (queda espectacular)
    const sky = new Sky();
    sky.scale.setScalar(380);
    const u = sky.material.uniforms;
    u['turbidity'].value = p.turbidity;
    u['rayleigh'].value = p.rayleigh;
    u['mieCoefficient'].value = p.mie;
    u['mieDirectionalG'].value = p.g;
    u['sunPosition'].value.copy(sun);
    c.scene.add(sky);
  } else {
    c.scene.add(skyMesh(cols[0], cols[1], cols[2], sun, cols[3], clouds, c.seed));
  }
  const key = 'sky' + c.time + (stormy ? 's' : '') + (c.seed % 3);
  let envCache = skyEnvByRenderer.get(c.renderer);
  if (!envCache) skyEnvByRenderer.set(c.renderer, (envCache = new Map()));
  let env = envCache.get(key);
  if (!env) {
    const pm = new THREE.PMREMGenerator(c.renderer);
    const s2 = new THREE.Scene();
    s2.add(skyMesh(cols[0], cols[1], cols[2], sun, cols[3], 0, c.seed));
    env = pm.fromScene(s2).texture;
    pm.dispose();
    envCache.set(key, env);
  }
  c.scene.environment = env;
  c.skyHorizon = cols[1];
  return sun;
}

function addNightSky(c: Ctx, moon = true) {
  const sphereGeo = new THREE.SphereGeometry(300, 32, 16);
  const stars = new THREE.Mesh(sphereGeo, new THREE.MeshBasicMaterial({ map: rep(tex.stars(), 3, 2), side: THREE.BackSide, fog: false, toneMapped: false }));
  (stars.material as THREE.MeshBasicMaterial).color.setRGB(1, 1, 1.1);
  c.scene.add(stars);
  const grad = new THREE.Mesh(
    new THREE.SphereGeometry(290, 32, 16),
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      transparent: true,
      depthWrite: false,
      fog: false,
      uniforms: {},
      vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
      fragmentShader:
        'varying vec3 vP; void main(){ float h = clamp(vP.y,0.0,1.0); vec3 c = mix(vec3(0.07,0.10,0.22), vec3(0.0,0.01,0.04), pow(h,0.5)); gl_FragColor = vec4(c, 1.0 - smoothstep(0.0,0.6,h)*0.85);}',
    }),
  );
  c.scene.add(grad);
  if (moon) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(7, 32, 16), new THREE.MeshBasicMaterial({ map: tex.planet('#cfd6e4'), color: '#e8eefc', fog: false, toneMapped: false }));
    m.position.set(-60, 95, -200);
    c.scene.add(m);
    const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex.glow('#9db4ff'), color: '#8ea6ff', transparent: true, opacity: 0.6, depthWrite: false, fog: false }));
    glow.position.copy(m.position);
    glow.scale.setScalar(60);
    c.scene.add(glow);
  }
  c.scene.environment = roomEnv(c.renderer);
  c.scene.environmentIntensity = 0.06;
}

function sunLight(c: Ctx, dir: THREE.Vector3, color: string, intensity: number, size = 14) {
  const l = new THREE.DirectionalLight(color, intensity);
  l.position.copy(dir.clone().normalize().multiplyScalar(30));
  l.castShadow = true;
  const sm = c.quality >= 2 ? 2048 : 1024;
  l.shadow.mapSize.set(sm, sm);
  l.shadow.camera.left = -size;
  l.shadow.camera.right = size;
  l.shadow.camera.top = size;
  l.shadow.camera.bottom = -size;
  l.shadow.camera.near = 1;
  l.shadow.camera.far = 80;
  l.shadow.bias = -0.0004;
  l.shadow.normalBias = 0.03;
  l.shadow.radius = 4;
  c.scene.add(l);
  c.scene.add(l.target);
  return l;
}

function hemi(c: Ctx, sky: string, ground: string, i: number) {
  const h = new THREE.HemisphereLight(sky, ground, i);
  c.scene.add(h);
  return h;
}

function fog(c: Ctx, color: string, near: number, far: number) {
  let n = near;
  let f = far;
  if (c.weather === 'niebla') {
    n = 1.5;
    f = Math.min(far, 22);
  } else if (c.weather === 'lluvia' || c.weather === 'tormenta' || c.weather === 'nieve') {
    n = near * 0.6;
    f = far * 0.55;
  }
  c.scene.fog = new THREE.Fog(color, n, f);
}

function groundPlane(mat: THREE.Material, size = 400) {
  const g = K.plane(size, size, mat, 0, 0, 0);
  g.rotation.x = -Math.PI / 2;
  g.castShadow = false;
  return g;
}

/**
 * Contraluz: luz suave desde detrás y por el lado contrario a la luz principal. Perfila los bordes de
 * los objetos y separa los planos (esquema de tres luces: principal, relleno y contraluz).
 */
function rimLight(c: Ctx, color: string, intensity: number, keyX: number) {
  const l = new THREE.DirectionalLight(color, intensity);
  l.position.set((keyX <= 0 ? 1 : -1) * 12, 14, -26);
  l.castShadow = false;
  c.scene.add(l);
  return l;
}

// ------------------------------------------------------------ Iluminación interior
function interiorLighting(c: Ctx, opts: { lampsOn?: boolean; warm?: boolean; cold?: boolean } = {}) {
  c.scene.environment = roomEnv(c.renderer);
  if (c.time === 'dia') {
    // contraste de cine: principal ≈ 3 veces el relleno (las sombras se ven, sin llegar a negro)
    c.scene.environmentIntensity = 0.32;
    hemi(c, opts.cold ? '#eef4ff' : '#fff6ea', '#6b5a48', 0.42);
    const l = sunLight(c, new THREE.Vector3(-0.8, 0.75, 0.38), opts.cold ? '#f4f8ff' : '#fff1dc', 2.4, 9);
    l.target.position.set(0, 0, -1.5);
    rimLight(c, '#fff6ea', 0.6, -0.8);
  } else if (c.time === 'atardecer') {
    c.scene.environmentIntensity = 0.3;
    hemi(c, '#ffd9b0', '#4a3424', 0.45);
    const l = sunLight(c, new THREE.Vector3(-0.85, 0.35, 0.45), '#ffb070', 3.2, 9);
    l.target.position.set(0, 0, -1.5);
    rimLight(c, '#ffc28a', 0.8, -0.85);
  } else {
    c.scene.environmentIntensity = 0.12;
    hemi(c, '#5868a8', '#1b1612', 0.28);
    const l = sunLight(c, new THREE.Vector3(-0.75, 0.7, 0.4), '#a9b8ff', 0.55, 9);
    l.target.position.set(0, 0, -1.5);
    rimLight(c, '#8fa6ff', 0.45, -0.75);
  }
}

function exteriorLighting(c: Ctx, groundColor = '#4f5d3a') {
  const stormy = c.weather === 'lluvia' || c.weather === 'tormenta';
  if (c.time === 'noche') {
    addNightSky(c, !stormy);
    hemi(c, '#4a5b9c', '#14110e', 0.4);
    sunLight(c, new THREE.Vector3(-0.75, 0.75, 0.4), '#9fb3ff', 0.7, 16);
    rimLight(c, '#9fb3ff', 0.55, -0.75);
    fog(c, '#0b1024', 12, 80);
  } else {
    const sun = addSky(c);
    const evening = c.time === 'atardecer';
    c.scene.environmentIntensity = stormy ? 0.3 : evening ? 0.38 : 0.42;
    // relleno (cielo y rebote del suelo): ≈ 1/3 de la luz principal, contraste de cine sin negros
    hemi(c, evening ? '#ffcf9e' : '#cfe3ff', groundColor, stormy ? 0.7 : evening ? 0.48 : 0.52);
    // luz principal a tres cuartos (lateral y algo por delante): da volumen a los objetos y deja ver
    // en el suelo las sombras de los personajes; al atardecer, baja y con sombras largas
    const side = sun.x >= 0 ? 1 : -1;
    const dir = new THREE.Vector3(side * 0.82, evening ? 0.24 : 0.62, 0.42);
    sunLight(c, dir, evening ? '#ffb27a' : '#fff4e2', stormy ? 1.1 : evening ? 2.8 : 3.0, 18);
    rimLight(c, evening ? '#ffb98a' : '#eaf2ff', stormy ? 0.4 : evening ? 1.0 : 0.65, dir.x);
    fog(c, evening ? '#d99a78' : c.skyHorizon ?? '#a9c4e0', 45, 260);
    if (stormy) {
      // cielo encapotado: cubrimos el Sky con una cúpula gris
      if (c.time === 'atardecer') {
        const dome = new THREE.Mesh(new THREE.SphereGeometry(300, 24, 12), new THREE.MeshBasicMaterial({ color: '#59626e', side: THREE.BackSide, fog: false }));
        c.scene.add(dome);
      }
    }
  }
}

// ------------------------------------------------------------ Escenarios
type Builder = (c: Ctx) => void;

const WALLS = ['#c9b79f', '#9fb7b4', '#cfae8c', '#97a8c4', '#c29d9d', '#aebf9c'];

const builders: Record<Exclude<EnvPreset, 'imagen'>, Builder> = {
  salon(c) {
    const wallC = WALLS[c.seed % WALLS.length];
    c.scene.add(
      K.room({
        floor: K.texMat(rep(tex.wood('#8a5a35'), 6, 6), { roughness: 0.55, bumpScale: 0.3 }),
        wall: K.texMat(rep(c.seed % 2 ? tex.wallpaper('#6d7f6a', '#7d8f79') : tex.paint(wallC), 4, 2), { roughness: 0.95, bumpScale: 0.3 }),
      }),
    );
    const view = tex.view(c.time);
    const win = K.windowFrame(1.5, 1.7, view, '#f4f1ea', c.night ? 1.2 : 1.8);
    win.position.set(-2.6, 1.75, -4.17);
    c.scene.add(win);
    const cur = K.curtains(1.5, 2.2, ['#7a2e2e', '#2e4a7a', '#4a6b3a'][c.seed % 3]);
    cur.position.set(-2.6, 1.8, -4.12);
    c.scene.add(cur);
    c.scene.add(K.at(K.sofa(['#56647a', '#7a5a46', '#4f6b5a', '#8b8b8b'][c.seed % 4]), 0.4, 0, -3.55));
    c.scene.add(K.at(K.frame(c.seed, 0.8, 0.6), 0.4, 1.95, -4.17));
    c.scene.add(K.at(K.frame(c.seed + 4, 0.4, 0.5), 1.4, 1.85, -4.17));
    c.scene.add(K.at(K.floorLamp(c.night || c.time === 'atardecer'), 2.0, 0, -3.7));
    c.scene.add(K.at(K.bookshelf(c.seed), 3.6, 0, -3.95));
    c.scene.add(K.at(K.plant(1.2, c.seed), -1.5, 0, -3.7));
    c.scene.add(K.at(K.rug(3.6, 2.4, '#7a3b2e'), 0.2, 0, -1.6));
    c.scene.add(K.at(K.coffeeTable(), 0.3, 0, -2.45));
    c.scene.add(K.at(K.tvUnit(c.night), -4.2, 0, -1.6, Math.PI / 2));
    c.scene.add(K.at(K.plant(0.9, c.seed + 3), 4.6, 0, -0.5));
    c.scene.add(K.at(K.door(), 5.0, 0, -4.16));
    interiorLighting(c);
    if (c.night) c.scene.add(K.at(K.ceilingLight('#ffe2b8', 3), 0, 3.3, -1));
  },
  dormitorio(c) {
    c.scene.add(
      K.room({
        floor: K.texMat(rep(tex.wood('#a27650'), 6, 6), { roughness: 0.55, bumpScale: 0.3 }),
        wall: K.texMat(rep(tex.paint(['#a9b8d0', '#d0b2a6', '#b3c6a8'][c.seed % 3]), 4, 2), { roughness: 0.95 }),
      }),
    );
    c.scene.add(K.at(K.bed(['#3b5b8c', '#8c3b5b', '#3b8c6b'][c.seed % 3]), -1.3, 0, -3.1));
    c.scene.add(K.at(K.nightstand(), 0.0, 0, -3.95));
    c.scene.add(K.at(K.tableLamp(c.time !== 'dia'), 0.0, 0.55, -3.95));
    c.scene.add(K.at(K.nightstand(), -2.65, 0, -3.95));
    c.scene.add(K.at(K.wardrobe(), 3.6, 0, -3.85));
    const win = K.windowFrame(1.3, 1.5, tex.view(c.time), '#ffffff', c.night ? 1.1 : 1.8);
    win.position.set(1.6, 1.7, -4.17);
    c.scene.add(win);
    const cur = K.curtains(1.3, 2.1, '#e9e3d5');
    cur.position.set(1.6, 1.8, -4.12);
    c.scene.add(cur);
    c.scene.add(K.at(K.frame(c.seed + 7, 1.0, 0.6), -1.3, 2.05, -4.17));
    c.scene.add(K.at(K.rug(2.2, 1.6, '#6b5b95'), 0.6, 0, -1.2));
    c.scene.add(K.at(K.plant(0.8, c.seed), 2.5, 0, -3.8));
    interiorLighting(c);
  },
  cocina(c) {
    c.scene.add(
      K.room({
        floor: K.texMat(rep(tex.tiles('#efefef', '#9ca3af', 4, '#2b2b2b'), 8, 8), { roughness: 0.35, bumpScale: 0.3 }),
        wall: K.texMat(rep(tex.paint('#d9cdb8'), 4, 2), { roughness: 0.95 }),
      }),
    );
    c.scene.add(K.at(K.kitchen(4.2), -0.4, 0, -3.85));
    const win = K.windowFrame(1.0, 0.8, tex.view(c.time), '#ffffff', c.night ? 1 : 1.8);
    win.position.set(-1.0, 2.0, -4.17);
    c.scene.add(win);
    c.scene.add(K.at(K.diningTable(1.4, 0.85, '#8b5a2b'), 3.4, 0, -1.2, Math.PI / 2));
    c.scene.add(K.at(K.chair('#8b5a2b'), 2.7, 0, -1.2, Math.PI / 2));
    c.scene.add(K.at(K.chair('#8b5a2b'), 4.1, 0, -1.2, -Math.PI / 2));
    for (const x of [-1.6, 0.6]) c.scene.add(K.at(K.pendantLamp('#ffd9a0', c.night ? 5 : 2), x, 3.3, -2.6));
    interiorLighting(c);
  },
  oficina(c) {
    c.scene.add(
      K.room({
        floor: K.texMat(rep(tex.carpet('#4b5563'), 10, 10), { roughness: 1, bumpScale: 0.5 }),
        wall: K.texMat(rep(tex.paint('#b9c0c9'), 4, 2), { roughness: 0.9 }),
        height: 3.2,
      }),
    );
    // ventanal con la ciudad
    const view = tex.view(c.time);
    for (let i = -2; i <= 2; i++) {
      const w = K.windowFrame(1.9, 2.3, view, '#9ca3af', c.night ? 1.3 : 1.7);
      w.position.set(i * 2.05, 1.6, -4.17);
      c.scene.add(w);
    }
    c.scene.add(K.at(K.desk(true, 1), -2.6, 0, -2.6, 0.3));
    c.scene.add(K.at(K.officeChair(), -2.5, 0, -1.9, 0.3 + Math.PI));
    c.scene.add(K.at(K.desk(true, 2), 2.6, 0, -2.6, -0.3));
    c.scene.add(K.at(K.officeChair(), 2.5, 0, -1.9, -0.3 + Math.PI));
    c.scene.add(K.at(K.plant(1.3, 5), 4.6, 0, -3.5));
    c.scene.add(K.at(K.plant(1.1, 9), -4.6, 0, -3.4));
    for (const x of [-2.5, 0, 2.5]) {
      const p = K.box(1.2, 0.04, 0.6, K.emissive('#f5f9ff', 0.9), x, 3.18, -1.5);
      p.castShadow = false;
      c.scene.add(p);
    }
    interiorLighting(c, { cold: true });
    const l = new THREE.PointLight('#f2f6ff', c.night ? 8 : 3, 10, 1.5);
    l.position.set(0, 2.9, -1);
    c.scene.add(l);
  },
  aula(c) {
    c.scene.add(
      K.room({
        floor: K.texMat(rep(tex.tiles('#c9c2b4', '#a39a8a', 3), 8, 8), { roughness: 0.6 }),
        wall: K.texMat(rep(tex.paint('#d4c08f'), 4, 2), { roughness: 0.95 }),
      }),
    );
    c.scene.add(K.at(K.blackboard(3.4, 1.3), 0, 1.65, -4.14));
    c.scene.add(K.at(K.desk(false), -2.4, 0, -3.0, 0.15));
    for (const x of [-3.2, 3.2]) for (const z of [-1.0, 0.6]) c.scene.add(K.at(K.schoolDesk(), x, 0, z, 0));
    for (const x of [-3.2, 3.2]) for (const z of [-0.5, 1.1]) c.scene.add(K.at(K.chair('#c49a6c'), x, 0, z, Math.PI));
    const clockC = document.createElement('canvas');
    clockC.width = clockC.height = 128;
    const x = clockC.getContext('2d')!;
    x.fillStyle = '#fff';
    x.beginPath();
    x.arc(64, 64, 60, 0, 7);
    x.fill();
    x.lineWidth = 6;
    x.stroke();
    x.beginPath();
    x.moveTo(64, 64);
    x.lineTo(64, 20);
    x.moveTo(64, 64);
    x.lineTo(95, 70);
    x.stroke();
    const ct = new THREE.CanvasTexture(clockC);
    ct.colorSpace = THREE.SRGBColorSpace;
    const clock = new THREE.Mesh(new THREE.CircleGeometry(0.25, 32), new THREE.MeshStandardMaterial({ map: ct }));
    clock.position.set(2.6, 2.65, -4.16);
    c.scene.add(clock);
    for (let i = 0; i < 3; i++) c.scene.add(K.at(K.frame(20 + i, 0.5, 0.7), -4.4 + i * 0.7, 1.9, -4.17));
    const win = K.windowFrame(1.4, 1.5, tex.view(c.time), '#ffffff', 1.7);
    win.position.set(3.9, 1.7, -4.17);
    c.scene.add(win);
    interiorLighting(c);
  },
  hospital(c) {
    c.scene.add(
      K.room({
        floor: K.texMat(rep(tex.tiles('#dfe7e5', '#b8c4c2', 3), 8, 8), { roughness: 0.3 }),
        wall: K.texMat(rep(tex.paint('#a9cfc4'), 4, 2), { roughness: 0.9 }),
      }),
    );
    c.scene.add(K.at(K.hospitalBed(), -1.6, 0, -2.9, 0));
    c.scene.add(K.at(K.heartMonitor(), -0.4, 0, -3.7));
    // gotero
    const ivg = new THREE.Group();
    ivg.add(K.cyl(0.015, 0.015, 1.9, K.std('#cbd5e1', { metalness: 0.7 }), 0, 0.95, 0, 8));
    ivg.add(K.rbox(0.18, 0.28, 0.05, 0.04, K.std('#bae6fd', { transparent: true, opacity: 0.7 }), 0.08, 1.75, 0));
    c.scene.add(K.at(ivg, -2.8, 0, -3.3));
    // cortina separadora
    const cur = K.plane(2.6, 2.2, K.texMat(tex.curtain('#8fc7c0'), { side: THREE.DoubleSide, roughness: 0.9 }), 3.4, 1.2, -2.6);
    cur.rotation.y = -Math.PI / 2.4;
    c.scene.add(cur);
    const win = K.windowFrame(1.4, 1.4, tex.view(c.time), '#ffffff', 1.6);
    win.position.set(1.5, 1.7, -4.17);
    c.scene.add(win);
    for (const xx of [-1.6, 1.6]) {
      const p = K.box(1.2, 0.04, 0.5, K.emissive('#f0fbff', 0.9), xx, 3.28, -2);
      p.castShadow = false;
      c.scene.add(p);
    }
    interiorLighting(c, { cold: true });
  },
  restaurante(c) {
    c.scene.add(
      K.room({
        floor: K.texMat(rep(tex.wood('#5c3a22'), 6, 6), { roughness: 0.45, bumpScale: 0.3 }),
        wall: K.texMat(rep(tex.brick('#8a4632'), 3, 1.5), { roughness: 0.95, bumpScale: 2 }),
      }),
    );
    c.scene.add(K.at(K.barCounter(4.5), 0.5, 0, -3.3));
    for (const x of [-1.2, 0.0, 1.2, 2.4]) c.scene.add(K.at(K.stool(), x, 0, -2.75));
    const sh = K.shelfUnit(4.4, 1.6, tex.bottles(c.seed), 3);
    c.scene.add(K.at(sh, 0.5, 1.15, -3.95));
    for (const x of [-1, 0.5, 2]) c.scene.add(K.at(K.pendantLamp('#ffb35c', 3.5), x, 3.3, -3.0));
    c.scene.add(K.at(K.diningTable(1.0, 1.0, '#5c3a22', '#f8f4ec'), -3.6, 0, -1.0));
    c.scene.add(K.at(K.chair('#3b2416'), -3.6, 0, -0.3, Math.PI));
    c.scene.add(K.at(K.diningTable(1.0, 1.0, '#5c3a22', '#f8f4ec'), 4.0, 0, -0.8));
    c.scene.add(K.at(K.plant(1.2, 4), -4.6, 0, -3.6));
    c.time = c.time === 'dia' ? 'atardecer' : c.time;
    interiorLighting(c, { warm: true });
  },
  tienda(c) {
    c.scene.add(
      K.room({
        floor: K.texMat(rep(tex.tiles('#f2f2f0', '#cfcfcb', 2), 10, 10), { roughness: 0.25 }),
        wall: K.texMat(rep(tex.paint('#d8dde3'), 4, 2), { roughness: 0.9 }),
        height: 3.4,
      }),
    );
    for (let i = -1; i <= 1; i++) c.scene.add(K.at(K.shelfUnit(2.4, 2.0, tex.products(10 + i), 4), i * 2.6, 0, -3.85));
    c.scene.add(K.at(K.shelfUnit(2.4, 1.8, tex.products(20), 4), -4.8, 0, -1.2, Math.PI / 2));
    const counter = K.rbox(1.8, 1.0, 0.7, 0.03, K.std('#1d4ed8', { roughness: 0.5 }), 4.2, 0.5, -1.2);
    c.scene.add(counter);
    c.scene.add(K.box(1.9, 0.05, 0.8, K.std('#e5e7eb', { roughness: 0.3 }), 4.2, 1.02, -1.2));
    for (const x of [-3, 0, 3]) {
      const p = K.box(2.2, 0.05, 0.25, K.emissive('#f8fbff', 1.0), x, 3.36, -1.8);
      p.castShadow = false;
      c.scene.add(p);
    }
    interiorLighting(c, { cold: true });
    const l = new THREE.PointLight('#ffffff', 6, 12, 1.3);
    l.position.set(0, 3.0, -1);
    c.scene.add(l);
  },
  calle(c) {
    const wet = c.weather === 'lluvia' || c.weather === 'tormenta';
    const asphalt = K.texMat(rep(tex.asphalt(), 40, 40), { roughness: wet ? 0.18 : 0.9, metalness: wet ? 0.3 : 0, bumpScale: 0.5 });
    c.scene.add(groundPlane(asphalt));
    // acera
    const side = K.texMat(rep(tex.tiles('#a8a29e', '#78716c', 2), 30, 3), { roughness: wet ? 0.3 : 0.85 });
    const sw = K.box(80, 0.16, 6, side, 0, 0.08, 1.2);
    // la parte de arriba de la acera queda 8 mm sobre el asfalto: antes coincidía con él (parpadeo
    // de profundidad) y los personajes parecían estar en mitad de la carretera
    sw.position.y = -0.072;
    c.scene.add(sw);
    const sw2 = K.box(80, 0.18, 5, side, 0, 0.0, -14.5);
    c.scene.add(sw2);
    // líneas de carretera
    const lineM = K.std('#f1f5f9', { roughness: 0.6 });
    for (let x = -40; x < 40; x += 4) {
      const l = K.box(2, 0.01, 0.15, lineM, x, 0.006, -7.6);
      l.castShadow = false;
      c.scene.add(l);
    }
    // edificios
    const cols = ['#b9a48f', '#8f9db9', '#c9b79c', '#9c8f8f', '#d1c6b8', '#7f8c8d', '#a88b7d'];
    let x = -36;
    let i = 0;
    while (x < 36) {
      const w = 5 + c.r() * 5;
      const h = 8 + c.r() * 22;
      c.scene.add(K.at(K.building(w, h, 8, cols[i % cols.length], c.night, c.seed * 10 + i), x + w / 2, 0, -21));
      x += w + 0.3;
      i++;
    }
    // edificios cercanos laterales
    c.scene.add(K.at(K.building(6, 14, 6, '#a3826b', c.night, 3), -9, 0, -2.5));
    c.scene.add(K.at(K.building(6, 18, 6, '#8d99ae', c.night, 4), 9.5, 0, -2.5));
    for (const lx of [-12, -4, 4, 12]) c.scene.add(K.at(K.streetLamp(c.night || c.time === 'atardecer'), lx, 0, -1.6, Math.PI / 2));
    c.scene.add(K.at(K.car(['#b91c1c', '#1d4ed8', '#e5e7eb', '#111827'][c.seed % 4], c.night), -2.8, 0, -4.6));
    c.scene.add(K.at(K.car(['#065f46', '#f59e0b', '#6b7280'][c.seed % 3], c.night), 5.5, 0, -10.4, Math.PI));
    c.scene.add(K.at(K.tree(c.seed, 0.8), 6.5, 0, -0.8));
    exteriorLighting(c, '#3a3a3a');
  },
  casa_exterior(c) {
    const snow = c.weather === 'nieve';
    c.scene.add(groundPlane(K.texMat(rep(snow ? tex.snow() : tex.grass('#4d7a2c'), 60, 60), { roughness: 1, bumpScale: 1 })));
    c.scene.add(K.at(K.house(['#e7dccb', '#c9d6df', '#e6c9a8', '#f3f4f6'][c.seed % 4], ['#7f1d1d', '#334155', '#78350f'][c.seed % 3], c.night), 0, 0, -10));
    const path = K.plane(1.6, 7, K.texMat(rep(tex.tiles('#bdb5a8', '#8f877a', 2), 1, 4), { roughness: 0.9 }), 0, 0.01, -4);
    path.rotation.x = -Math.PI / 2;
    c.scene.add(path);
    for (const s of [-1, 1]) c.scene.add(K.at(K.fence(7, '#f8fafc'), s * 4.8, 0, -3.2));
    for (const s of [-1, 1]) c.scene.add(K.at(K.bush(c.seed + s, 1.2), s * 2.4, 0, -7.2));
    c.scene.add(K.at(K.tree(c.seed + 1, 1.2), -7.5, 0, -7));
    c.scene.add(K.at(K.tree(c.seed + 2, 1.0), 8, 0, -8));
    c.scene.add(K.at(K.tree(c.seed + 3, 1.3), -14, 0, -18));
    c.scene.add(K.at(K.tree(c.seed + 4, 1.3), 15, 0, -20));
    const mail = new THREE.Group();
    mail.add(K.box(0.08, 1.1, 0.08, K.std('#3f3f46'), 0, 0.55, 0));
    mail.add(K.rbox(0.3, 0.3, 0.5, 0.1, K.std('#1d4ed8', { metalness: 0.4, roughness: 0.4 }), 0, 1.2, 0));
    c.scene.add(K.at(mail, 2.6, 0, -2.6));
    exteriorLighting(c, '#3f5f2a');
  },
  parque(c) {
    const snow = c.weather === 'nieve';
    c.scene.add(groundPlane(K.texMat(rep(snow ? tex.snow() : tex.grass('#4f8030'), 60, 60), { roughness: 1, bumpScale: 1 })));
    const path = K.plane(60, 3, K.texMat(rep(tex.sand('#c9b48c'), 20, 1), { roughness: 1 }), 0, 0.01, -3);
    path.rotation.x = -Math.PI / 2;
    path.castShadow = false;
    c.scene.add(path);
    c.scene.add(K.at(K.bench(), -2.2, 0, -4.9));
    c.scene.add(K.at(K.bench(), 4.5, 0, -4.9));
    c.scene.add(K.at(K.streetLamp(c.night), 1.4, 0, -5.2, Math.PI / 2));
    for (let i = 0; i < 16; i++) {
      const tx = (c.r() - 0.5) * 50;
      const tz = -7 - c.r() * 30;
      c.scene.add(K.at(K.tree(c.seed * 7 + i, 0.9 + c.r() * 0.6, ['#3d6b2a', '#4a7a30', '#2f5a24', '#5b7d2b'][i % 4]), tx, 0, tz));
    }
    for (let i = 0; i < 8; i++) c.scene.add(K.at(K.bush(i + c.seed, 0.8 + c.r() * 0.5), (c.r() - 0.5) * 20, 0, -5.8 - c.r() * 3));
    c.scene.add(K.at(K.tree(c.seed + 99, 1.1), -6.5, 0, -1));
    // estanque
    const pond = new THREE.Mesh(new THREE.CircleGeometry(4, 40), new THREE.MeshStandardMaterial({ color: '#4b7896', roughness: 0.05, metalness: 0.2, normalMap: tex.waterNormal() }));
    pond.rotation.x = -Math.PI / 2;
    pond.position.set(9, 0.02, -9);
    c.scene.add(pond);
    exteriorLighting(c, '#4a6b2a');
  },
  feria(c) {
    const snow = c.weather === 'nieve';
    const lit = c.night || c.time === 'atardecer';
    c.scene.add(groundPlane(K.texMat(rep(snow ? tex.snow() : tex.grass('#5a8f34'), 60, 60), { roughness: 1, bumpScale: 1 })));
    const path = K.plane(70, 5, K.texMat(rep(tex.sand('#c8ab7e'), 24, 2), { roughness: 1 }), 0, 0.01, -1.6);
    path.rotation.x = -Math.PI / 2;
    path.castShadow = false;
    c.scene.add(path);
    const wheel = K.at(K.ferrisWheel(lit, 7), -7.5, 0, -19);
    c.scene.add(wheel);
    c.updaters.push(wheel.userData.update);
    c.scene.add(K.at(K.coasterLoop(lit, 4.6, ['#e5e7eb', '#f87171', '#60a5fa'][c.seed % 3]), 3.2, 0, -15));
    const cols = ['#ef4444', '#2563eb', '#16a34a', '#f59e0b', '#db2777'];
    c.scene.add(K.at(K.stall(cols[c.seed % 5], lit, c.seed), -3.6, 0, -5.6, 0.25));
    c.scene.add(K.at(K.stall(cols[(c.seed + 2) % 5], lit, c.seed + 1), 3.9, 0, -6.2, -0.3));
    // guirnaldas de bombillas por encima del paseo
    const poles = [-6, -2, 2, 6];
    const pm = K.std('#334155', { metalness: 0.5, roughness: 0.5 });
    for (const x of poles) c.scene.add(K.cyl(0.05, 0.07, 3.6, pm, x, 1.8, -3.6, 8));
    for (let i = 0; i < poles.length - 1; i++) c.scene.add(K.lightString(new THREE.Vector3(poles[i], 3.5, -3.6), new THREE.Vector3(poles[i + 1], 3.5, -3.6), 0.5, lit, 14));
    for (let i = 0; i < 14; i++) {
      const tx = (c.r() - 0.5) * 70;
      const tz = -24 - c.r() * 20;
      c.scene.add(K.at(K.tree(c.seed * 5 + i, 1 + c.r() * 0.6, ['#3d6b2a', '#4a7a30', '#2f5a24'][i % 3]), tx, 0, tz));
    }
    for (const s of [-1, 1]) c.scene.add(K.at(K.fence(9, '#f8fafc'), s * 9, 0, -4.4));
    c.scene.add(K.at(K.bench(), 7.2, 0, -3.2, -0.2));
    if (!c.night) for (let i = 0; i < 4; i++) c.scene.add(K.at(K.cloud(c.seed + i, 3 + c.r() * 2), (c.r() - 0.5) * 120, 40 + c.r() * 15, -120 - c.r() * 40));
    exteriorLighting(c, '#4a6b2a');
  },
  taller(c) {
    c.scene.add(
      K.room({
        floor: K.texMat(rep(tex.concrete('#8a8780'), 8, 8), { roughness: 0.9, bumpScale: 0.4 }),
        wall: K.texMat(rep(tex.brick(['#9a4a32', '#8a5a44', '#7c4a3a'][c.seed % 3]), 6, 2), { roughness: 0.95, bumpScale: 0.6 }),
        height: 4,
        ceiling: K.std('#3f3f46'),
      }),
    );
    const win = K.windowFrame(2.2, 1.6, tex.view(c.time), '#334155', c.night ? 1.1 : 2.0);
    win.position.set(-2.2, 2.4, -4.17);
    c.scene.add(win);
    c.scene.add(K.at(K.workbench(c.seed), 0.6, 0, -3.6));
    const m = K.gearMachine();
    c.scene.add(K.at(m, 3.9, 0, -3.3, -0.35));
    c.updaters.push(m.userData.update);
    c.scene.add(K.at(K.crate(1), -4.2, 0, -3.4, 0.3));
    c.scene.add(K.at(K.crate(0.8), -3.4, 0, -3.7, -0.2));
    c.scene.add(K.at(K.crate(0.7), -4.1, 0.8, -3.45, 0.6));
    c.scene.add(K.at(K.shelfUnit(1.6, 2.4, tex.products(c.seed), 4), -5.5, 0, -2.2, Math.PI / 2));
    for (const x of [-2.2, 1.0, 3.8]) c.scene.add(K.at(K.pendantLamp('#ffd49a', c.night ? 6 : 3), x, 3.6, -1.6));
    interiorLighting(c, { warm: true });
  },
  bosque(c) {
    const snow = c.weather === 'nieve';
    c.scene.add(groundPlane(K.texMat(rep(snow ? tex.snow() : tex.grass('#3e5f25'), 60, 60), { roughness: 1, bumpScale: 1.5 })));
    for (let i = 0; i < 46; i++) {
      const a = c.r();
      let tx = (c.r() - 0.5) * 40;
      const tz = -3 - c.r() * 40;
      if (Math.abs(tx) < 3 && tz > -6) tx += Math.sign(tx || 1) * 4;
      if (a > 0.45) c.scene.add(K.at(K.pine(c.seed * 13 + i, 1.4 + c.r() * 1.2, snow), tx, 0, tz));
      else c.scene.add(K.at(K.tree(c.seed * 13 + i, 1 + c.r() * 0.7, '#2f5a24'), tx, 0, tz));
    }
    for (let i = 0; i < 12; i++) c.scene.add(K.at(K.bush(i, 0.7 + c.r() * 0.6, '#35562a'), (c.r() - 0.5) * 16, 0, -2 - c.r() * 8));
    for (let i = 0; i < 6; i++) c.scene.add(K.at(K.rock(i + c.seed, 0.6 + c.r()), (c.r() - 0.5) * 14, 0, -2 - c.r() * 10));
    for (const s of [-1, 1]) c.scene.add(K.at(K.pine(c.seed + s * 5, 2.2, snow), s * 4.2, 0, 1.5));
    exteriorLighting(c, '#2c3d1d');
    if (!c.night) (c.scene.fog as THREE.Fog).far *= 0.6;
  },
  playa(c) {
    c.scene.add(groundPlane(K.texMat(rep(tex.sand('#dcc392'), 50, 50), { roughness: 1, bumpScale: 1 })));
    const nt = tex.waterNormal().clone();
    nt.repeat.set(30, 30);
    nt.wrapS = nt.wrapT = THREE.RepeatWrapping;
    nt.needsUpdate = true;
    const water = new THREE.Mesh(
      new THREE.PlaneGeometry(600, 300),
      new THREE.MeshPhysicalMaterial({ color: c.night ? '#0b2238' : '#1f6f8b', roughness: 0.08, metalness: 0.1, normalMap: nt, normalScale: new THREE.Vector2(0.6, 0.6), clearcoat: 1 }),
    );
    water.rotation.x = -Math.PI / 2;
    water.position.set(0, 0.05, -158);
    c.scene.add(water);
    const foam = K.plane(600, 1.2, new THREE.MeshStandardMaterial({ color: '#f8fafc', transparent: true, opacity: 0.7, roughness: 1 }), 0, 0.06, -8.2);
    foam.rotation.x = -Math.PI / 2;
    foam.castShadow = false;
    c.scene.add(foam);
    c.updaters.push((t) => {
      nt.offset.set(t * 0.02, t * 0.035);
      foam.position.z = -8.2 + Math.sin(t * 0.8) * 0.4;
    });
    c.scene.add(K.at(K.palm(c.seed, 1.2), -4.2, 0, -3));
    c.scene.add(K.at(K.palm(c.seed + 1, 1.0), 5, 0, -5.5));
    c.scene.add(K.at(K.palm(c.seed + 2, 1.3), -11, 0, -6));
    const umb = new THREE.Group();
    umb.add(K.cyl(0.03, 0.03, 2.3, K.std('#f8fafc'), 0, 1.15, 0, 8));
    umb.add(K.mesh(new THREE.ConeGeometry(1.3, 0.45, 12), K.std(['#ef4444', '#3b82f6', '#f59e0b'][c.seed % 3], { roughness: 0.7 }), 0, 2.3, 0));
    c.scene.add(K.at(umb, 2.6, 0, -2.5));
    const towel = K.plane(0.8, 1.7, K.std('#f472b6'), 2.8, 0.01, -1.6);
    towel.rotation.x = -Math.PI / 2;
    c.scene.add(towel);
    exteriorLighting(c, '#b59a6a');
  },
  desierto(c) {
    const geo = new THREE.PlaneGeometry(300, 300, 120, 120);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const dist = Math.hypot(x, y + 0);
      const h = (Math.sin(x * 0.08 + c.seed) * Math.cos(y * 0.06) * 2.2 + Math.sin(x * 0.03 - y * 0.05) * 3.5) * Math.min(1, Math.max(0, (dist - 8) / 25));
      pos.setZ(i, h);
    }
    geo.computeVertexNormals();
    const g = new THREE.Mesh(geo, K.texMat(rep(tex.sand('#d9a866'), 60, 60), { roughness: 1, bumpScale: 1.5 }));
    g.rotation.x = -Math.PI / 2;
    g.receiveShadow = true;
    c.scene.add(g);
    c.scene.add(K.at(K.cactus(c.seed, 1.1), -3.6, 0, -4));
    c.scene.add(K.at(K.cactus(c.seed + 1, 0.9), 4.2, 0, -7));
    c.scene.add(K.at(K.cactus(c.seed + 2, 1.3), -9, 0, -14));
    for (let i = 0; i < 7; i++) c.scene.add(K.at(K.rock(i * 3 + c.seed, 0.5 + c.r() * 1.3, '#a1764a'), (c.r() - 0.5) * 24, 0, -3 - c.r() * 18));
    // mesetas lejanas
    for (let i = 0; i < 6; i++) {
      const m = K.cyl(6 + c.r() * 6, 9 + c.r() * 6, 8 + c.r() * 10, K.texMat(rep(tex.rock('#a0623a'), 4, 2), { roughness: 1, bumpScale: 3 }), -80 + i * 32, 4, -110 - c.r() * 30, 7);
      c.scene.add(m);
    }
    exteriorLighting(c, '#a0763f');
  },
  montana(c) {
    c.scene.add(groundPlane(K.texMat(rep(tex.snow(), 40, 40), { roughness: 0.9, bumpScale: 1 })));
    // cordillera
    const geo = new THREE.PlaneGeometry(500, 140, 160, 48);
    const pos = geo.attributes.position;
    const colors: number[] = [];
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i) + 70;
      const ridge = Math.abs(Math.sin(x * 0.02 + c.seed)) * 38 + Math.abs(Math.sin(x * 0.051 + 2)) * 22 + Math.sin(x * 0.13) * 5;
      const h = Math.max(0, ridge * Math.min(1, y / 70) - (1 - y / 140) * 8);
      pos.setZ(i, h);
      const snowLine = h > 22 + Math.sin(x * 0.1) * 5;
      colors.push(...(snowLine ? [0.95, 0.97, 1] : [0.33, 0.33, 0.36]));
    }
    geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    geo.computeVertexNormals();
    const mtn = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, flatShading: true }));
    mtn.rotation.x = -Math.PI / 2;
    mtn.position.set(0, -1, -150);
    c.scene.add(mtn);
    for (let i = 0; i < 26; i++) {
      let tx = (c.r() - 0.5) * 50;
      const tz = -5 - c.r() * 35;
      if (Math.abs(tx) < 3 && tz > -8) tx += 5 * Math.sign(tx || 1);
      c.scene.add(K.at(K.pine(c.seed + i, 1.3 + c.r(), true), tx, 0, tz));
    }
    for (let i = 0; i < 6; i++) c.scene.add(K.at(K.rock(i + 40, 0.6 + c.r(), '#5b5f66'), (c.r() - 0.5) * 16, 0, -3 - c.r() * 8));
    exteriorLighting(c, '#e5edf5');
  },
  cueva(c) {
    c.scene.environment = roomEnv(c.renderer);
    c.scene.environmentIntensity = 0.05;
    const rockM = K.texMat(rep(tex.rock('#5d554c'), 6, 3), { roughness: 1, bumpScale: 4, side: THREE.BackSide });
    const r = c.r;
    // deformación según la posición: sin grietas en la costura de la esfera
    const geo = K.lumpy(new THREE.SphereGeometry(14, 48, 32), 0.85, 0.25, c.seed * 13, 0.55);
    const cave = new THREE.Mesh(geo, rockM);
    cave.position.set(0, 2.5, -4);
    cave.receiveShadow = true;
    c.scene.add(cave);
    c.scene.add(groundPlane(K.texMat(rep(tex.rock('#4a443d'), 20, 20), { roughness: 1, bumpScale: 3 }), 60));
    for (let i = 0; i < 22; i++) {
      const st = K.mesh(new THREE.ConeGeometry(0.2 + r() * 0.4, 1 + r() * 2.5, 7), K.std('#6b6157', { roughness: 1, flatShading: true }), (r() - 0.5) * 18, 9 - r() * 2, -2 - r() * 12);
      st.rotation.x = Math.PI;
      c.scene.add(st);
    }
    for (let i = 0; i < 9; i++) c.scene.add(K.at(K.rock(i + 70, 0.8 + r() * 1.2, '#5d554c'), (r() - 0.5) * 16, 0, -3 - r() * 9));
    const torches: THREE.Object3D[] = [];
    for (const [tx, tz] of [
      [-3.2, -4],
      [3.4, -4.6],
      [0.5, -8],
    ]) {
      const t = K.torch();
      t.position.set(tx, 1.8, tz);
      c.scene.add(t);
      torches.push(t);
    }
    hemi(c, '#3a3040', '#120e0a', 0.15);
    c.updaters.push((t) => {
      torches.forEach((tr, i) => {
        const f = tr.userData.flicker;
        const k = 0.8 + Math.sin(t * 13 + i * 3) * 0.12 + Math.sin(t * 27 + i) * 0.08;
        f.light.intensity = 6 * k;
        f.flame.scale.set(1, k, 1);
      });
    });
    c.scene.fog = new THREE.Fog('#0d0b0a', 6, 26);
    c.scene.background = new THREE.Color('#0d0b0a');
  },
  espacio(c) {
    c.scene.background = new THREE.Color('#000000');
    const sky = new THREE.Mesh(new THREE.SphereGeometry(300, 32, 16), new THREE.MeshBasicMaterial({ map: rep(tex.stars(), 3, 2), side: THREE.BackSide, toneMapped: false }));
    c.scene.add(sky);
    const ground = new THREE.PlaneGeometry(200, 200, 100, 100);
    const pos = ground.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      let h = Math.sin(x * 0.3) * Math.cos(y * 0.25) * 0.15;
      for (let k = 0; k < 6; k++) {
        const cx = Math.sin(k * 12.3 + c.seed) * 30;
        const cy = -10 - k * 8;
        const d = Math.hypot(x - cx, y - cy);
        if (d < 4) h -= Math.cos((d / 4) * Math.PI * 0.5) * 0.9;
        else if (d < 5) h += (5 - d) * 0.3;
      }
      pos.setZ(i, h);
    }
    ground.computeVertexNormals();
    const g = new THREE.Mesh(ground, K.texMat(rep(tex.concrete('#9a9a9a'), 30, 30), { roughness: 1, bumpScale: 2 }));
    g.rotation.x = -Math.PI / 2;
    g.receiveShadow = true;
    c.scene.add(g);
    const earth = new THREE.Mesh(new THREE.SphereGeometry(30, 48, 32), new THREE.MeshStandardMaterial({ map: tex.planet('#2f6fb3'), roughness: 0.8 }));
    earth.position.set(40, 60, -200);
    c.scene.add(earth);
    const atmo = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex.glow('#7cc4ff'), transparent: true, opacity: 0.55, depthWrite: false }));
    atmo.position.copy(earth.position);
    atmo.scale.setScalar(85);
    c.scene.add(atmo);
    for (let i = 0; i < 8; i++) c.scene.add(K.at(K.rock(i + 90, 0.5 + c.r(), '#8a8a8a'), (c.r() - 0.5) * 18, 0, -3 - c.r() * 12));
    // bandera
    const flag = new THREE.Group();
    flag.add(K.cyl(0.02, 0.02, 1.8, K.std('#e5e7eb', { metalness: 0.8 }), 0, 0.9, 0, 8));
    flag.add(K.plane(0.9, 0.55, K.std('#e11d48', { side: THREE.DoubleSide }), 0.45, 1.5, 0));
    c.scene.add(K.at(flag, 3, 0, -3));
    c.scene.environment = roomEnv(c.renderer);
    c.scene.environmentIntensity = 0.1;
    hemi(c, '#8ea0c8', '#1a1a1a', 0.15);
    sunLight(c, new THREE.Vector3(-0.8, 0.5, 0.5), '#ffffff', 4, 14);
    c.updaters.push((t) => (earth.rotation.y = t * 0.03));
  },
  escenario(c) {
    c.scene.background = new THREE.Color('#050505');
    c.scene.environment = roomEnv(c.renderer);
    c.scene.environmentIntensity = 0.05;
    const floor = K.texMat(rep(tex.wood('#5a3a22'), 10, 10), { roughness: 0.4, bumpScale: 0.3 });
    c.scene.add(groundPlane(floor, 60));
    const cur = K.plane(16, 7, K.texMat(rep(tex.curtain('#7a0d17'), 4, 1), { roughness: 0.9, bumpScale: 3 }), 0, 3.5, -4.2);
    c.scene.add(cur);
    for (const s of [-1, 1]) {
      const side = K.plane(3, 7, K.texMat(rep(tex.curtain('#7a0d17'), 1, 1), { roughness: 0.9, bumpScale: 3 }), s * 4.5, 3.5, -1.5);
      side.rotation.y = -s * 0.6;
      c.scene.add(side);
    }
    const spot = new THREE.SpotLight('#fff2d6', 260, 20, 0.33, 0.45, 1.4);
    spot.position.set(0, 9, 3);
    spot.target.position.set(0, 0, -0.6);
    spot.castShadow = true;
    spot.shadow.mapSize.set(1024, 1024);
    c.scene.add(spot);
    c.scene.add(spot.target);
    // cono volumétrico falso
    const coneGeo = new THREE.ConeGeometry(2.6, 9.5, 40, 1, true);
    coneGeo.translate(0, -4.75, 0);
    const cone = new THREE.Mesh(
      coneGeo,
      new THREE.MeshBasicMaterial({ color: '#fff0c8', transparent: true, opacity: 0.07, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending }),
    );
    cone.position.copy(spot.position);
    cone.lookAt(spot.target.position);
    cone.rotateX(-Math.PI / 2);
    c.scene.add(cone);
    for (let i = -3; i <= 3; i++) {
      const fl = K.box(0.3, 0.08, 0.15, K.emissive('#ffcf8a', 3), i * 1.3, 0.04, 2.0);
      fl.castShadow = false;
      c.scene.add(fl);
    }
    hemi(c, '#2a2030', '#0a0806', 0.12);
  },
  estudio(c) {
    const dark = c.time === 'noche';
    const col = dark ? '#2a2d34' : c.time === 'atardecer' ? '#f2d3b5' : '#f4f4f2';
    // ciclorama curvo
    const shape = new THREE.Shape();
    const geo = new THREE.PlaneGeometry(40, 30, 1, 60);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const v = (pos.getY(i) + 15) / 30; // 0..1
      const s = v * 30;
      let y = 0;
      let z = 0;
      const R = 4;
      if (s < 12) {
        z = 8 - s;
        y = 0;
      } else if (s < 12 + (Math.PI / 2) * R) {
        const a = (s - 12) / R;
        z = -4 - Math.sin(a) * R;
        y = R - Math.cos(a) * R;
      } else {
        z = -4 - R;
        y = R + (s - 12 - (Math.PI / 2) * R);
      }
      pos.setXYZ(i, pos.getX(i), y, z);
    }
    geo.computeVertexNormals();
    void shape;
    const cyc = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: col, roughness: 0.85, side: THREE.DoubleSide }));
    cyc.receiveShadow = true;
    c.scene.add(cyc);
    c.scene.background = new THREE.Color(col);
    c.scene.environment = roomEnv(c.renderer);
    c.scene.environmentIntensity = dark ? 0.15 : 0.55;
    hemi(c, '#ffffff', '#888888', dark ? 0.3 : 0.9);
    sunLight(c, new THREE.Vector3(-0.5, 0.9, 0.7), '#ffffff', dark ? 1.2 : 2.2, 8);
  },
};

export function setKey(env: SceneEnv, quality: number) {
  return `${env.preset}|${env.time}|${env.weather}|${env.variant}|${env.imageId ?? ''}|${quality}`;
}

export function buildSet(renderer: THREE.WebGLRenderer, env: SceneEnv, quality: number, image?: HTMLImageElement | ImageBitmap | null): BuiltSet {
  const scene = new THREE.Scene();
  const seed = Math.max(1, env.variant | 0);
  const c: Ctx = {
    renderer,
    scene,
    time: env.time,
    weather: env.weather,
    seed,
    r: rng(seed * 101 + env.preset.length * 7),
    updaters: [],
    night: env.time === 'noche',
    quality,
  };
  let exposure = 1;
  let charTint = 1;
  let charGlow = 0;
  let shadowOpacity = 0.55;
  let bloom = { threshold: 1.0, strength: 0.3 };

  if (env.preset === 'imagen') {
    buildImageSet(c, image ?? null);
    charTint = 1;
    shadowOpacity = 0.45;
  } else {
    builders[env.preset](c);
    const exterior = isExterior(env.preset);
    if (exterior && env.time !== 'noche') {
      exposure = env.time === 'atardecer' ? 0.62 : 0.78;
      bloom = env.time === 'atardecer' ? { threshold: 3.2, strength: 0.16 } : { threshold: 1.4, strength: 0.18 };
    }
    if (env.time === 'noche') bloom = { threshold: 0.85, strength: 0.42 };
    if (!exterior) exposure = env.time === 'noche' ? 1.0 : 0.82;
    if (env.preset === 'escenario') exposure = 1.1;
    if (env.time === 'noche' || env.preset === 'cueva' || env.preset === 'escenario' || env.preset === 'espacio') {
      // los personajes conservan sus colores: solo se oscurecen un poco para integrarse
      charTint = env.preset === 'escenario' ? 1 : 0.9;
      charGlow = env.preset === 'escenario' ? 0.2 : 0.55;
    } else if (env.time === 'atardecer') charTint = 0.95;
    if (env.weather === 'tormenta' || env.weather === 'lluvia') charTint *= 0.95;
  }

  const lightning = env.weather === 'tormenta';
  let hemiLights: THREE.HemisphereLight[] = [];
  if (lightning) {
    scene.traverse((o) => {
      if ((o as THREE.HemisphereLight).isHemisphereLight) hemiLights.push(o as THREE.HemisphereLight);
    });
    const base = hemiLights.map((h) => h.intensity);
    c.updaters.push((t) => {
      const f = lightningFlash(t);
      hemiLights.forEach((h, i) => (h.intensity = base[i] * (1 + f * 6)));
    });
  }

  return {
    key: setKey(env, quality),
    scene,
    exposure,
    charTint,
    charGlow,
    shadowOpacity,
    bloom,
    lightning,
    update(t: number) {
      for (const u of c.updaters) u(t);
    },
    dispose() {
      scene.traverse((o) => {
        const m = o as THREE.Mesh;
        if (m.geometry) m.geometry.dispose();
        const mat = m.material as THREE.Material | THREE.Material[] | undefined;
        if (mat) (Array.isArray(mat) ? mat : [mat]).forEach((mm) => mm.dispose());
      });
      hemiLights = [];
    },
  };
}

export const EXTERIOR_PRESETS: SceneEnv['preset'][] = ['calle', 'casa_exterior', 'parque', 'feria', 'bosque', 'playa', 'desierto', 'montana'];
export function isExterior(p: SceneEnv['preset']) {
  return EXTERIOR_PRESETS.includes(p);
}

export function lightningFlash(t: number): number {
  // destellos pseudoaleatorios cada pocos segundos
  const period = 3.7;
  const ph = t % period;
  const k = Math.floor(t / period);
  const offset = ((Math.sin(k * 91.7) + 1) / 2) * 1.5;
  const d = ph - offset;
  if (d < 0 || d > 0.35) return 0;
  return (d < 0.06 ? 1 : d > 0.12 && d < 0.18 ? 0.8 : 0) * (1 - d / 0.35);
}

function buildImageSet(c: Ctx, image: HTMLImageElement | ImageBitmap | null) {
  c.scene.background = new THREE.Color('#111');
  c.scene.environment = roomEnv(c.renderer);
  c.scene.environmentIntensity = 0.4;
  hemi(c, '#ffffff', '#555555', 1);
  if (!image) return;
  const t = new THREE.Texture(image as HTMLImageElement);
  t.colorSpace = THREE.SRGBColorSpace;
  t.needsUpdate = true;
  const iw = (image as HTMLImageElement).width || 1080;
  const ih = (image as HTMLImageElement).height || 1920;
  const aspect = iw / ih;
  const H = 19;
  const W = Math.max(H * aspect, 11);
  const Hf = W / aspect;
  const bg = new THREE.Mesh(new THREE.PlaneGeometry(W, Hf), new THREE.MeshBasicMaterial({ map: t, toneMapped: false, fog: false }));
  // el horizonte de la imagen queda aproximadamente a la altura de los ojos
  bg.position.set(0, Hf * 0.28, -7);
  c.scene.add(bg);
}
