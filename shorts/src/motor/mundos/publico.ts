// Público del estadio (vídeo del sumo, 23-12-2026): miles de espectadores, una tarjeta por persona sentada en su grada, con
// el método de la multitud de la skill (plantillas/alejandro/crowd.ts): un atlas pintado con los mismos dibujos que los
// personajes y planos que miran a la cámara desde el vértice. Aquí, además, cada uno cambia de gesto a su ritmo (quieto,
// pasmado, brazos en alto), bota al animarse, se apaga con la distancia y saltan flases de cámara entre ellos.
import * as THREE from 'three';
import { NOINK } from '../skill/ink';
import { Pen, bodyFront, type FrontOpts } from '../skill/toon';
import { crearPersonaje, type Rasgos } from '../reparto';
import { hh } from './kit';

const TW = 240;
const TH = 256;
const K = 0.4; // 600 x 640 unidades del dibujo por casilla (de la coronilla con los brazos en alto a la cintura)
const Y0 = 60;
const U = 0.00216; // metros por unidad del dibujo
const COLS = 12;
const N_P = 24;
const POSES = 4;

const PIEL = '#f8f3ee';
const GENTE: Partial<Rasgos>[] = [
  { pelo: 'corto', colorPelo: '#2a2230', chaqueta: '#e2533c' },
  { pelo: 'largo', colorPelo: '#3a2418', chaqueta: '#f2b233' },
  { pelo: 'corto', colorPelo: '#d9d6d2', edad: 'mayor', chaqueta: '#5a8a5a', gafas: '#1c1a24' },
  { pelo: 'mono', colorPelo: '#2a2230', vestido: true, chaqueta: '#e86a9a', cruzado: '#ffffff', faja: '#f3c33f' },
  { pelo: 'pincho', colorPelo: '#2a2230', chaqueta: '#3f6fd0', cinta: '#ffffff' },
  { pelo: 'coleta', colorPelo: '#6a3a20', chaqueta: '#7a4ad0' },
  { pelo: 'ninguno', robusto: true, chaqueta: '#2f8a8a', cara: 'bigote', colorPelo: '#6a6572' },
  { pelo: 'rizado', colorPelo: '#b5442a', chaqueta: '#f4f1ea' },
  { pelo: 'corto', colorPelo: '#4a3426', chaqueta: '#c23a6a', robusto: true },
  { pelo: 'largo', colorPelo: '#1f1a24', chaqueta: '#3fb0c9' },
  { sombrero: 'gorra', colorSombrero: '#d6293a', chaqueta: '#f4f1ea', pelo: 'corto' },
  { pelo: 'mono', colorPelo: '#d9d6d2', edad: 'mayor', vestido: true, chaqueta: '#4a5ab0', cruzado: '#ffffff', faja: '#e86a9a' },
  { pelo: 'corto', colorPelo: '#2a2230', chaqueta: '#e8a23a', gafas: '#1c1a24' },
  { pelo: 'coleta', colorPelo: '#d9a441', chaqueta: '#e2533c' },
  { sombrero: 'gorro', colorSombrero: '#2f8a5c', chaqueta: '#6a5a8a', pelo: 'corto' },
  { pelo: 'corto', colorPelo: '#2a2230', robusto: true, cinta: '#ffd84a', chaqueta: '#d6293a' },
  { pelo: 'largo', colorPelo: '#8a5a2b', chaqueta: '#8ac24a' },
  { pelo: 'corto', colorPelo: '#8f8a98', edad: 'mayor', chaqueta: '#8a5a3a', cara: 'bigote' },
  { sombrero: 'gorra', colorSombrero: '#2456c9', chaqueta: '#f2c94c', pelo: 'corto' },
  { pelo: 'mono', colorPelo: '#3a2418', chaqueta: '#c25a7a', gafas: '#b8303a' },
  { pelo: 'cresta', colorPelo: '#f0722c', chaqueta: '#2b2d3d' },
  { pelo: 'corto', colorPelo: '#1f1a24', chaqueta: '#9adbe8' },
  { pelo: 'ninguno', chaqueta: '#b0488a' },
  { pelo: 'pincho', colorPelo: '#4a3426', chaqueta: '#4ac28a' },
];
type Gesto = { expr: FrontOpts['expr']; arms?: FrontOpts['arms']; talk?: number };
const GESTOS = (i: number): Gesto[] => [
  { expr: (['neutral', 'smile', 'think', 'grin', 'smile_closed', 'stern'] as const)[i % 6] },
  { expr: i % 2 ? 'shock' : 'shout', talk: 0.8, arms: i % 3 ? { l: [38, -150, 'cara'], r: [38, -150, 'cara'] } : undefined },
  { expr: 'laugh', arms: { l: [152, 172], r: [138, 158] } },
  { expr: i % 2 ? 'shout' : 'laugh', talk: 1, arms: { l: [128, 150], r: [160, 180] } },
];

let ATLAS: THREE.CanvasTexture | null = null;
const atlas = () => {
  if (ATLAS) return ATLAS;
  const cv = document.createElement('canvas');
  cv.width = COLS * TW;
  cv.height = (N_P / COLS) * POSES * TH;
  const g = cv.getContext('2d')!;
  GENTE.forEach((r, i) => {
    const o = crearPersonaje('p' + i, '', 'persona', { piel: PIEL, ...r }).outfit;
    GESTOS(i).forEach((q, j) => {
      const x = (i % COLS) * TW;
      const y = (Math.floor(i / COLS) * POSES + j) * TH;
      g.save();
      g.beginPath();
      g.rect(x + 1, y + 1, TW - 2, TH - 2);
      g.clip();
      g.setTransform(K, 0, 0, K, x, y - Y0 * K);
      bodyFront(new Pen(g), o, { mode: 'stand', light: -2.2, seed: (i % 7) + 1, facing: ([0, 1, 0, -1] as const)[i % 4], look: [0, 0.6, 0, -0.6][i % 4], tilt: [-4, 3, 0, 5, -2][(i + j) % 5], ...q });
      g.restore();
    });
  });
  ATLAS = new THREE.CanvasTexture(cv);
  ATLAS.colorSpace = THREE.SRGBColorSpace;
  ATLAS.anisotropy = 8;
  return ATLAS;
};

/** un asiento: posición y cuánto se ha alejado de la pista (0..1, se va apagando) */
export interface Asiento {
  x: number;
  y: number;
  z: number;
  lejos: number;
  k?: number;
}
export interface Publico {
  /** 0 = sentados mirando, 1 = todos de pie gritando */
  animo: number;
  /** color de los de cerca y de los del fondo */
  cerca: THREE.Color;
  lejos: THREE.Color;
  /** flases de cámara: parte de la gente que dispara en cada instante */
  flases: number;
  /** distancia desde la que tapan: los que quedan entre la cámara y la pista se agachan si asoman (0 = nadie se agacha) */
  abre: number;
  mesh: THREE.InstancedMesh;
}

const VS_DECL = `#include <common>
attribute vec4 aDato; uniform float uT, uAnimo, uAbre; varying float vLejos;`;
const VS_UV = `#include <uv_vertex>
  {
    float s1 = aDato.y;
    float paso = floor( uT * ( 1.5 + 1.6 * s1 ) + s1 * 17.0 );
    float azar = fract( sin( paso * 12.9898 + s1 * 78.233 ) * 43758.5453 );
    float pose = azar < uAnimo ? 1.0 + floor( fract( azar * 7.77 + s1 ) * 2.999 ) : 0.0;
    float per = aDato.x;
    vec2 cas = vec2( mod( per, ${COLS}.0 ), floor( per / ${COLS}.0 ) * ${POSES}.0 + pose );
    vMapUv = vec2( ( cas.x + uv.x ) / ${COLS}.0, 1.0 - ( cas.y + 1.0 - uv.y ) / ${((N_P / COLS) * POSES).toFixed(1)} );
  }`;
const VS_POS = `
  vec4 mvPosition = modelViewMatrix * ( instanceMatrix * vec4( 0.0, 0.0, 0.0, 1.0 ) );
  {
    float s1 = aDato.y;
    float bote = abs( sin( uT * ( 5.0 + 3.0 * s1 ) + s1 * 40.0 ) ) * uAnimo * 0.13 + 0.012 * sin( uT * 1.7 + s1 * 30.0 );
    float lado = 0.03 * sin( uT * ( 0.8 + s1 ) + s1 * 20.0 );
    // quien quede entre la cámara y la pista se agacha si su cabeza sube más allá del borde de abajo del cuadro
    vec4 ct = projectionMatrix * ( mvPosition + vec4( 0.0, 1.2, 0.0, 0.0 ) );
    float tapa = step( -mvPosition.z, uAbre ) * smoothstep( -0.86, -0.7, ct.y / ct.w );
    tapa = max( tapa, step( -mvPosition.z, 1.6 ) );
    mvPosition.xy += position.xy * aDato.z + vec2( lado, bote - 4.0 * tapa );
    vLejos = aDato.w;
  }
  gl_Position = projectionMatrix * mvPosition;`;

/** llena los asientos; se anima con `M.anim` (tiempo absoluto del vídeo) */
export function publico(R: THREE.Object3D, sitios: Asiento[], anim: ((t: number, cam: THREE.PerspectiveCamera) => void)[], semilla = 1): Publico {
  const w = 600 * U;
  const h = 640 * U;
  const geo = new THREE.PlaneGeometry(w, h).translate(0, h / 2 - 36 * U, 0);
  const dato = new Float32Array(sitios.length * 4);
  sitios.forEach((s, i) => dato.set([Math.floor(hh(i, semilla) * N_P), hh(i, semilla + 1), (0.86 + 0.16 * hh(i, semilla + 2)) * (s.k ?? 1), s.lejos], i * 4));
  geo.setAttribute('aDato', new THREE.InstancedBufferAttribute(dato, 4));
  const P: Publico = { animo: 0.1, cerca: new THREE.Color(0.8, 0.74, 0.78), lejos: new THREE.Color(0.2, 0.17, 0.34), flases: 0.004, abre: 0, mesh: null as unknown as THREE.InstancedMesh };
  const Un = { uT: { value: 0 }, uAnimo: { value: 0 }, uAbre: { value: 0 }, uCerca: { value: P.cerca }, uLejos: { value: P.lejos } };
  const mat = new THREE.MeshBasicMaterial({ map: atlas(), alphaTest: 0.4, alphaToCoverage: true, side: THREE.DoubleSide });
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, Un);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', VS_DECL).replace('#include <uv_vertex>', VS_UV).replace('#include <project_vertex>', VS_POS);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform vec3 uCerca, uLejos; varying float vLejos;')
      .replace('#include <opaque_fragment>', 'outgoingLight *= mix( uCerca, uLejos, vLejos );\n#include <opaque_fragment>');
  };
  mat.customProgramCacheKey = () => 'publico';
  const m = new THREE.InstancedMesh(geo, mat, sitios.length);
  const q = new THREE.Matrix4();
  sitios.forEach((s, i) => m.setMatrixAt(i, q.makeTranslation(s.x, s.y, s.z)));
  m.frustumCulled = false;
  m.layers.set(NOINK);
  R.add(m);
  P.mesh = m;

  // flases: puntos que se encienden un instante sobre algunas cabezas
  const nf = Math.min(900, sitios.length);
  const pos = new Float32Array(nf * 3);
  const sem = new Float32Array(nf);
  for (let i = 0; i < nf; i++) {
    const s = sitios[Math.floor(hh(i, semilla + 7) * sitios.length)];
    pos.set([s.x, s.y + 0.95, s.z], i * 3);
    sem[i] = hh(i, semilla + 8);
  }
  const gf = new THREE.BufferGeometry();
  gf.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  gf.setAttribute('aS', new THREE.BufferAttribute(sem, 1));
  const Uf = { uT: Un.uT, uPx: { value: 1000 }, uK: { value: 0 } };
  const mf = new THREE.ShaderMaterial({
    uniforms: Uf, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `attribute float aS; uniform float uT, uPx, uK; varying float vA;
      void main(){ float x = uT * 7.0 + aS * 31.0; float h = fract( sin( floor( x ) * 91.7 + aS * 311.7 ) * 43758.5453 );
        vA = h < uK ? 1.0 - 0.75 * fract( x ) : 0.0; vec4 mv = modelViewMatrix * vec4( position, 1.0 );
        gl_PointSize = vA > 0.0 ? clamp( 1.5 * uPx / max( 0.1, - mv.z ), 8.0, 150.0 ) : 0.0; gl_Position = projectionMatrix * mv; if ( vA <= 0.0 ) gl_Position = vec4( 2.0, 2.0, 2.0, 1.0 ); }`,
    fragmentShader: `varying float vA; void main(){ vec2 d = abs( gl_PointCoord - 0.5 ) * 2.0; float r = length( d );
        float c = pow( max( 0.0, 1.0 - r * 2.6 ), 1.5 ) * 2.0 + 0.35 * pow( max( 0.0, 1.0 - r ), 2.0 );
        c += max( 0.0, 1.0 - d.x * 26.0 ) * pow( max( 0.0, 1.0 - d.y ), 2.0 ) + max( 0.0, 1.0 - d.y * 26.0 ) * pow( max( 0.0, 1.0 - d.x ), 2.0 );
        gl_FragColor = vec4( vec3( 0.95, 0.97, 1.0 ) * c * vA, 1.0 ); }`,
  });
  const F = new THREE.Points(gf, mf);
  F.frustumCulled = false;
  F.layers.set(NOINK);
  F.renderOrder = 4;
  F.onBeforeRender = (r, _s, c) => {
    const rt = r.getRenderTarget();
    Uf.uPx.value = (rt ? rt.height : r.domElement.height) / (2 * Math.tan(THREE.MathUtils.degToRad((c as THREE.PerspectiveCamera).fov) / 2));
  };
  R.add(F);
  anim.push((t) => {
    Un.uT.value = t;
    Un.uAnimo.value = P.animo;
    Un.uAbre.value = P.abre;
    Uf.uK.value = P.flases;
    F.visible = P.flases > 0;
  });
  return P;
}
