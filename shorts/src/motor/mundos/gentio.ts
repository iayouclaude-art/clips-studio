// Gentío de cuerpo entero (24-12-2026, la corte del vídeo de la silla trampa): una tarjeta por persona, con el método de la
// multitud de la skill (plantillas/alejandro/crowd.ts): un atlas pintado con los mismos dibujos que los personajes. Cada uno
// cambia de gesto a su ritmo, bota cuando se ríe y pisa su propia sombra. (publico.ts es el de los asientos del estadio.)
import * as THREE from 'three';
import { NOINK } from '../skill/ink';
import { Pen, bodyFront, type FrontOpts, type Outfit } from '../skill/toon';
import { hh } from './kit';

const TW = 216;
const TH = 372;
const K = 0.36; // 600 x 1033 unidades del dibujo por casilla
const Y0 = -40;
const U = 0.00216; // metros por unidad del dibujo
const COLS = 12;

export interface Sitio {
  x: number;
  z: number;
  y?: number;
  k?: number;
  /** quién es (si no, al azar) y cuánto se apaga con la distancia (0..1) */
  quien?: number;
  lejos?: number;
}
export interface Gentio {
  /** 0 = quietos con el gesto 0; 1 = todos con los otros gestos */
  animo: number;
  /** de cuáles de los otros gestos se elige (1 = el primero) */
  gestos: [number, number];
  cerca: THREE.Color;
  lejos: THREE.Color;
  mesh: THREE.InstancedMesh;
  /** las sombras de contacto, y mover a uno (k = 0 lo esconde): marineros que dan vueltas al cabrestante */
  sombra: THREE.InstancedMesh;
  pon: (i: number, x: number, y: number, z: number, k?: number) => void;
}

const VS_DECL = `#include <common>
attribute vec4 aDato; uniform float uT, uAnimo; uniform vec2 uGestos; varying float vLejos;`;

/** `gestos[i]` = los dibujos de la persona i (el 0, en calma; todos con el mismo número de gestos) */
export function gentio(R: THREE.Object3D, sitios: Sitio[], gente: { o: Outfit; gestos: FrontOpts[] }[], anim: ((t: number, cam: THREE.PerspectiveCamera) => void)[], semilla = 1, o: { ciclo?: number } = {}): Gentio {
  const P = gente.length;
  const N = gente[0].gestos.length;
  const filas = Math.ceil((P * N) / COLS);
  const cv = document.createElement('canvas');
  cv.width = COLS * TW;
  cv.height = filas * TH;
  const g = cv.getContext('2d')!;
  gente.forEach((q, i) =>
    q.gestos.forEach((o, j) => {
      const n = i * N + j;
      const x = (n % COLS) * TW;
      const y = Math.floor(n / COLS) * TH;
      g.save();
      g.beginPath();
      g.rect(x + 1, y + 1, TW - 2, TH - 2);
      g.clip();
      g.setTransform(K, 0, 0, K, x, y - Y0 * K);
      bodyFront(new Pen(g), q.o, { light: -2.2, seed: (i % 7) + 1, ...o });
      g.restore();
    }),
  );
  const atlas = new THREE.CanvasTexture(cv);
  atlas.colorSpace = THREE.SRGBColorSpace;
  atlas.anisotropy = 8;

  const w = (TW / K) * U;
  const h = (TH / K) * U;
  const geo = new THREE.PlaneGeometry(w, h).translate(0, h / 2 - (TH / K - (975 - Y0)) * U, 0);
  const dato = new Float32Array(sitios.length * 4);
  sitios.forEach((s, i) => dato.set([s.quien ?? Math.floor(hh(i, semilla) * P), hh(i, semilla + 1), (0.95 + 0.1 * hh(i, semilla + 2)) * (s.k ?? 1), s.lejos ?? 0], i * 4));
  geo.setAttribute('aDato', new THREE.InstancedBufferAttribute(dato, 4));
  const cerca = new THREE.Color(0.86, 0.8, 0.76), lejos = new THREE.Color(0.5, 0.42, 0.5);
  const Un = { uT: { value: 0 }, uAnimo: { value: 0 }, uGestos: { value: new THREE.Vector2(1, N - 1) }, uCerca: { value: cerca }, uLejos: { value: lejos } };
  // se escriben directos en los uniformes: así no llegan un cuadro tarde
  const G: Gentio = {
    get animo() { return Un.uAnimo.value; },
    set animo(v) { Un.uAnimo.value = v; },
    get gestos(): [number, number] { return [Un.uGestos.value.x, Un.uGestos.value.y]; },
    set gestos(v) { Un.uGestos.value.set(...v); },
    cerca, lejos, mesh: null as unknown as THREE.InstancedMesh, sombra: null as unknown as THREE.InstancedMesh,
    pon: (i, x, y, z, k = 1) => {
      G.mesh.setMatrixAt(i, q.makeScale(k, k, k).setPosition(x, k ? y : -900, z));
      G.sombra.setMatrixAt(i, q.makeScale(k, 1, k).setPosition(x, k ? y + 0.016 : -900, z));
      G.mesh.instanceMatrix.needsUpdate = G.sombra.instanceMatrix.needsUpdate = true;
    },
  };
  const q = new THREE.Matrix4();
  const mat = new THREE.MeshBasicMaterial({ map: atlas, alphaTest: 0.4, alphaToCoverage: true, side: THREE.DoubleSide });
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, Un);
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', VS_DECL)
      .replace('#include <uv_vertex>', `#include <uv_vertex>
  {
    float s1 = aDato.y;
    float paso = floor( uT * ( 1.3 + 1.2 * s1 ) + s1 * 17.0 );
    float azar = fract( sin( paso * 12.9898 + s1 * 78.233 ) * 43758.5453 );
    float pose = ${o.ciclo ? `1.0 + mod( floor( uT * ${o.ciclo.toFixed(2)} + s1 * 97.0 ), ${N - 1}.0 )` : 's1 * 0.86 + 0.07 < uAnimo ? uGestos.x + floor( azar * ( uGestos.y - uGestos.x + 0.999 ) ) : 0.0'};
    float n = aDato.x * ${N}.0 + pose;
    vMapUv = vec2( ( mod( n, ${COLS}.0 ) + uv.x ) / ${COLS}.0, 1.0 - ( floor( n / ${COLS}.0 ) + 1.0 - uv.y ) / ${filas}.0 );
  }`)
      .replace('#include <project_vertex>', `
  vec4 mvPosition = modelViewMatrix * ( instanceMatrix * vec4( 0.0, 0.0, 0.0, 1.0 ) );
  {
    float s1 = aDato.y;
    float on = step( s1 * 0.86 + 0.07, uAnimo );
    float bote = abs( sin( uT * ( 7.0 + 4.0 * s1 ) + s1 * 40.0 ) ) * on * 0.045 + 0.006 * sin( uT * 1.7 + s1 * 30.0 );
    // la tarjeta mira a la cámara girando solo sobre los pies: de pie, no tumbada, aunque se mire desde arriba
    vec3 arriba = normalize( ( viewMatrix * vec4( 0.0, 1.0, 0.0, 0.0 ) ).xyz );
    vec3 lado = normalize( cross( arriba, normalize( - mvPosition.xyz ) ) );
    float giro = ( 0.05 + 0.05 * s1 ) * on * sin( uT * ( 2.2 + 2.0 * s1 ) + s1 * 20.0 );
    vec2 q = vec2( position.x + giro * position.y, position.y ) * aDato.z * instanceMatrix[ 0 ][ 0 ];
    mvPosition.xyz += lado * q.x + arriba * ( q.y + bote );
    vLejos = aDato.w;
  }
  gl_Position = projectionMatrix * mvPosition;`);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform vec3 uCerca, uLejos; varying float vLejos;')
      .replace('#include <opaque_fragment>', 'outgoingLight *= mix( uCerca, uLejos, vLejos );\n#include <opaque_fragment>');
  };
  mat.customProgramCacheKey = () => `gentio${N}_${filas}_${o.ciclo ?? 0}`;
  const m = new THREE.InstancedMesh(geo, mat, sitios.length);
  sitios.forEach((s, i) => m.setMatrixAt(i, q.makeTranslation(s.x, s.y ?? 0, s.z)));
  m.frustumCulled = false;
  m.layers.set(NOINK);
  R.add(m);
  G.mesh = m;
  // sombra de contacto
  const s = new THREE.InstancedMesh(new THREE.CircleGeometry(0.42, 24).rotateX(-Math.PI / 2).scale(1, 1, 0.62), new THREE.MeshBasicMaterial({ color: '#120a1c', transparent: true, opacity: 0.4, depthWrite: false }), sitios.length);
  sitios.forEach((p, i) => s.setMatrixAt(i, q.makeTranslation(p.x, (p.y ?? 0) + 0.016, p.z)));
  s.frustumCulled = false;
  s.layers.set(NOINK);
  s.renderOrder = 1;
  R.add(s);
  G.sombra = s;
  anim.push((t) => (Un.uT.value = t));
  return G;
}
