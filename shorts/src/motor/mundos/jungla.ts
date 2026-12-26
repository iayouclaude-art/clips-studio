// La selva de Colombia (vídeo del árbol de Navidad, 23-12-2026). Las plantas, el árbol gigante, el letrero y los objetos están
// esculpidos (herramientas/figuras_selva.py y figuras_selva2.py); aquí se plantan, se encienden y se mueven. Variantes:
//    0 el claro del árbol: laguna que lo refleja, sus 1.150 luces (se encienden de abajo arriba en «Merry») y el letrero,
//    1 un rincón oscuro: el cajón que parecía una bomba, el sensor en su tronco y el enredo de luces,
//    2 el sendero de día: el tronco caído, los matorrales con ojos y los carteles con las fotos de niño.
import * as THREE from 'three';
import V from '../../videos/arbol/palabras.json';
import NAV from './arbolnav.json';
import { NOINK } from '../skill/ink';
import { ctex } from '../skill/paint';
import { twoTone } from '../skill/shade';
import { escultura, esculturas, ponerEscultura, type OpcEscultura } from '../esculturas';
import type { Mundo } from './base';
import { caja, col, glow, halo, hh, lam, mesh, rayo, suelo, sueloTex } from './kit';
import { barra, rebote, suave, uno } from './londres';
import { afiche, guacamayas, ojosEnMata, ojosQueAndan, perezoso, polaroid, rana, visera } from './selva_dibujos';

const PI = Math.PI;
const FPS = 30;
export type P3 = [number, number, number];
const PAL = V as { w: string; a: number; b: number }[];
/** segundo del vídeo en que la voz dice la palabra (n = cuál de las veces que sale) */
export const dice = (w: string, n = 0) => (PAL.filter((x) => x.w.toLowerCase().replace(/[^a-z0-9]/g, '') === w)[n]?.a ?? 1e7) / FPS;
/** segundo de un cuadro */
export const sg = (f: number) => f / FPS;
/** solo se ve entre dos cuadros */
export const entre = (M: Mundo, o: THREE.Object3D, a: number, b: number) => {
  M.anim.push((t) => (o.visible = t >= sg(a) - 1e-4 && t < sg(b) - 1e-4));
  return o;
};

// ------------------------------------------------------------------------------------------------ luces de colores
/** las luces de Navidad: blanco cálido sobre todo, y rojo, verde, azul, fucsia y ámbar */
const COLORES = ['#ffd98a', '#ffcf74', '#ff4a3a', '#ffe0a0', '#3aff86', '#ffd27c', '#4aa2ff', '#ffdf9a', '#ff57c8', '#ffb02e', '#ffd98a', '#35e6e0'].map((c) => new THREE.Color(c));
const LUZ_VS = (agua: boolean) => `attribute vec3 aC; attribute vec4 aS; uniform float uT, uPx, uK, uFijo, uFlota; uniform vec3 uCam; varying vec3 vC;
${agua ? LAGUNA_GLSL : ''}
void main(){
  float dt = uT - aS.y;
  float on = max( uFijo, smoothstep( 0.0, 0.10, dt ) );
  float pop = 1.0 + ( 1.0 - uFijo ) * 2.2 * step( 0.0, dt ) * exp( -5.0 * max( dt, 0.0 ) );
  float tw = 1.0 - aS.w * ( 0.5 + 0.5 * sin( uT * ( 2.0 + 4.0 * fract( aS.z * 7.3 ) ) + aS.z * 40.0 ) );
  vC = aC * uK * on * pop * tw;
  vec3 p = ( modelMatrix * vec4( position, 1.0 ) ).xyz;
  float talla = abs( aS.x ) * ( 0.75 + 0.25 * pop );
${
  agua
    ? `  // reflejo: la luz del revés, solo donde el rayo cruza el agua, a la profundidad del agua y rizada por las ondas
  float yA = 0.02;
  vec3 q = vec3( p.x, 2.0 * yA - p.y, p.z );
  float s = ( uCam.y - yA ) / max( 1e-3, uCam.y - q.y );
  vec3 X = mix( uCam, q, s );
  q.x += 0.10 * sin( X.z * 5.0 + uT * 2.1 + X.x * 2.0 ) * ( 1.0 + 0.10 * p.y );
  q.y += 0.16 * sin( X.z * 7.0 - uT * 2.6 );
  vC *= 0.62 * step( laguna( X.xz ), 0.0 ) * step( 0.0, s ) * step( s, 1.0 );
  vec4 mv = viewMatrix * vec4( q, 1.0 );
  gl_Position = projectionMatrix * mv;
  vec4 cx = projectionMatrix * viewMatrix * vec4( X + vec3( 0.0, 0.012, 0.0 ), 1.0 );
  gl_Position.z = cx.z / cx.w * gl_Position.w;`
    : `  vec4 mv = viewMatrix * vec4( p, 1.0 );
  gl_Position = projectionMatrix * mv;
  // flotando: sin esto el agua cortaba la mitad de abajo del resplandor en línea recta (tamaño negativo: tiene algo delante, no se adelanta)
  if ( uFlota > 0.0 && aS.x > 0.0 ) { float R = 0.5 * talla; vec4 cx = projectionMatrix * vec4( mv.xy, min( mv.z * ( 1.0 - R / ( max( 0.2, uCam.y - p.y ) + R ) ), -0.12 ), 1.0 ); gl_Position.z = cx.z / cx.w * gl_Position.w; }`
}
  gl_PointSize = clamp( talla * uPx / max( 0.1, -mv.z ), 2.0, 420.0 );
  if ( vC.r + vC.g + vC.b < 0.004 ) gl_Position = vec4( 2.0, 2.0, 2.0, 1.0 );
}`;
const LUZ_FS = `varying vec3 vC;
void main(){ float r = length( gl_PointCoord - 0.5 ) * 2.0; if ( r > 1.0 ) discard;
  float n = exp( -r * r * 60.0 ), h = pow( 1.0 - r, 3.2 ) * 0.34;
  gl_FragColor = vec4( vC * ( h + n * 1.6 ) + vec3( n * 0.75 ) * min( 1.0, vC.r + vC.g + vC.b ), 1.0 ); }`;
export interface Bombilla {
  p: P3;
  c: THREE.Color;
  /** tamaño del resplandor (m), segundo en que se enciende y cuánto parpadea (0..1) */
  s: number;
  t: number;
  f?: number;
}
export interface Luces {
  U: { uT: { value: number }; uPx: { value: number }; uK: { value: number }; uFijo: { value: number }; uFlota: { value: number }; uCam: { value: THREE.Vector3 } };
  g: THREE.BufferGeometry;
}
/** puntos de luz con su resplandor (no llevan tinta). Con `reflejo`, los mismos puntos vistos en la laguna */
export function luces(M: Mundo, R: THREE.Object3D, L: Bombilla[], o: { k?: number; reflejo?: boolean; flota?: boolean } = {}): Luces {
  const g = new THREE.BufferGeometry();
  const pos = new Float32Array(L.length * 3);
  const c = new Float32Array(L.length * 3);
  const s = new Float32Array(L.length * 4);
  L.forEach((b, i) => {
    pos.set(b.p, i * 3);
    c.set([b.c.r, b.c.g, b.c.b], i * 3);
    s.set([b.s, b.t, hh(i, 77), b.f ?? 0.35], i * 4);
  });
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('aC', new THREE.BufferAttribute(c, 3));
  g.setAttribute('aS', new THREE.BufferAttribute(s, 4));
  const U: Luces['U'] = { uT: { value: 0 }, uPx: { value: 1000 }, uK: { value: o.k ?? 1 }, uFijo: { value: 0 }, uFlota: { value: o.flota ? 1 : 0 }, uCam: { value: new THREE.Vector3() } };
  const haz = (agua: boolean) => {
    const q = new THREE.Points(g, new THREE.ShaderMaterial({ uniforms: U, vertexShader: LUZ_VS(agua), fragmentShader: LUZ_FS, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
    q.frustumCulled = false;
    q.layers.set(NOINK);
    q.renderOrder = 6;
    q.onBeforeRender = (r, _s, cam) => {
      const rt = r.getRenderTarget();
      U.uPx.value = (rt ? rt.height : r.domElement.height) / (2 * Math.tan(THREE.MathUtils.degToRad((cam as THREE.PerspectiveCamera).fov) / 2));
      U.uCam.value.setFromMatrixPosition(cam.matrixWorld);
    };
    R.add(q);
  };
  haz(false);
  if (o.reflejo) haz(true);
  M.anim.push((t) => (U.uT.value = t));
  return { U, g };
}

/** bombillas de cristal (apagadas se ven oscuras, del color de su luz) */
const BOMB_VS = `attribute vec3 aC; attribute float aT; uniform float uT, uFijo; varying vec3 vC, vN, vV; varying float vOn;
void main(){ vC = aC; vOn = max( uFijo, smoothstep( 0.0, 0.1, uT - aT ) ); vec4 mv = modelViewMatrix * instanceMatrix * vec4( position, 1.0 );
  vN = normalize( normalMatrix * mat3( instanceMatrix ) * normal ); vV = normalize( - mv.xyz ); gl_Position = projectionMatrix * mv; }`;
const BOMB_FS = `varying vec3 vC, vN, vV; varying float vOn; uniform float uApagada;
void main(){ float f = max( dot( normalize( vN ), normalize( vV ) ), 0.0 );
  vec3 off = vC * ( 0.10 + 0.22 * f ) * uApagada + vec3( 0.35 ) * pow( f, 26.0 ) * uApagada;
  gl_FragColor = vec4( mix( off, vC * 1.1 + vec3( 0.9 ) * f * f * f, vOn ), 1.0 ); }`;
export function bombillas(R: THREE.Object3D, L: Bombilla[], r: number, U: Luces['U'], apagada = 0.6) {
  const g = new THREE.IcosahedronGeometry(r, 1).toNonIndexed();
  const I = new THREE.InstancedMesh(g, new THREE.ShaderMaterial({ uniforms: { ...U, uApagada: { value: apagada } }, vertexShader: BOMB_VS, fragmentShader: BOMB_FS }), L.length);
  g.computeVertexNormals();
  const p = g.attributes.position;
  g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(p.count * 3).map((_, i) => p.array[i] / r), 3));
  const q = new THREE.Matrix4();
  L.forEach((b, i) => I.setMatrixAt(i, q.makeTranslation(...b.p)));
  g.setAttribute('aC', new THREE.InstancedBufferAttribute(new Float32Array(L.flatMap((b) => [b.c.r, b.c.g, b.c.b])), 3));
  g.setAttribute('aT', new THREE.InstancedBufferAttribute(new Float32Array(L.map((b) => b.t)), 1));
  I.frustumCulled = false;
  I.layers.set(NOINK);
  R.add(I);
  return I;
}
/** luciérnagas: motas verdes y doradas que vagan y se encienden a su ritmo */
export function luciernagas(M: Mundo, n: number, c: P3, t: P3, k = 1, talla = 0.3) {
  const L: Bombilla[] = [];
  for (let i = 0; i < n; i++) L.push({ p: [c[0] + (hh(i, 71) - 0.5) * t[0], c[1] + (hh(i, 72) - 0.5) * t[1], c[2] + (hh(i, 73) - 0.5) * t[2]], c: new THREE.Color(hh(i, 74) < 0.65 ? '#c8ff6a' : '#ffd86a'), s: talla * (0.5 + hh(i, 75)), t: -1, f: 1 });
  const q = luces(M, M.root, L, { k });
  const at = q.g.attributes.position as THREE.BufferAttribute;
  M.anim.push((s) => {
    L.forEach((b, i) => at.setXYZ(i, b.p[0] + 0.7 * Math.sin(s * 0.5 + i * 1.3), b.p[1] + 0.35 * Math.sin(s * 0.8 + i * 2.1), b.p[2] + 0.7 * Math.cos(s * 0.43 + i * 0.7)));
    at.needsUpdate = true;
  });
}

// ------------------------------------------------------------------------------------------------ plantas
export interface Mata {
  x: number;
  y?: number;
  z: number;
  k: number;
  ky?: number;
  yaw?: number;
  /** tinte propio (multiplica) */
  c?: THREE.Color;
  /** vuelco en x y en z (copas y lianas) */
  rx?: number;
  rz?: number;
}
/** muchas plantas iguales, cada una con su tamaño, giro y tono */
export function siembra(R: THREE.Object3D, nombre: string, L: Mata[], o: OpcEscultura = { luz: 0.35 }) {
  if (!L.length) return [];
  const I = esculturas(R, nombre, L.length, o);
  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const e = new THREE.Euler();
  L.forEach((p, i) => {
    q.setFromEuler(e.set(p.rx ?? 0, p.yaw ?? hh(i, 5) * 6.28, p.rz ?? 0, 'YXZ'));
    m.compose(new THREE.Vector3(p.x, p.y ?? 0, p.z), q, new THREE.Vector3(p.k, p.k * (p.ky ?? 1), p.k));
    for (const a of I) {
      a.setMatrixAt(i, m);
      a.setColorAt(i, p.c ?? BLANCO);
    }
  });
  return I;
}
const BLANCO = new THREE.Color(1, 1, 1);
/** puntos al azar a una distancia del hueco libre (m), separados entre sí */
export function sitiosLibres(n: number, sem: number, libre: (x: number, z: number) => number, d: [number, number], sep: number, zona: [number, number, number, number]): { x: number; z: number; d: number; i: number }[] {
  const L: { x: number; z: number; d: number; i: number }[] = [];
  for (let j = 0; j < n * 40 && L.length < n; j++) {
    const x = zona[0] + hh(j, sem) * (zona[1] - zona[0]);
    const z = zona[2] + hh(j, sem + 1) * (zona[3] - zona[2]);
    const q = libre(x, z);
    if (q < d[0] || q > d[1] || L.some((p) => (p.x - x) ** 2 + (p.z - z) ** 2 < sep * sep)) continue;
    L.push({ x, z, d: q, i: j });
  }
  return L;
}
export const sitios = sitiosLibres;
const tono = (i: number, lejos: number, frio = 0.0) => {
  const k = (0.82 + 0.36 * hh(i, 91)) * (1 - 0.45 * lejos);
  return new THREE.Color(k * (1 - 0.25 * frio) * (0.92 + 0.2 * hh(i, 92)), k, k * (0.9 + 0.35 * frio * hh(i, 93)));
};
/** liana colgando entre dos puntos, con hojitas */
export function liana(R: THREE.Object3D, a: P3, b: P3, cae: number, r = 0.035, color = '#4f5a2c') {
  const A = new THREE.Vector3(...a);
  const B = new THREE.Vector3(...b);
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i <= 14; i++) {
    const u = i / 14;
    const p = A.clone().lerp(B, u);
    p.y -= cae * 4 * u * (1 - u);
    p.x += 0.09 * Math.sin(u * 17 + a[0]);
    p.z += 0.09 * Math.cos(u * 13 + a[2]);
    pts.push(p);
  }
  const m = mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 42, r, 5), col(color), false);
  R.add(m);
  return m;
}
/** cuerda de lianas con fotos de niño colgadas de una pinza: se mecen con el aire */
function tendedero(M: Mundo, R: THREE.Object3D, a: P3, b: P3, cae: number, n: number, k: number, sem: number) {
  liana(R, a, b, cae, 0.022, '#6b4a2a');
  for (let i = 0; i < n; i++) {
    const u = (i + 0.7 + 0.25 * (hh(i, 81 + sem) - 0.5)) / (n + 0.4);
    const G = new THREE.Group();
    G.position.set(a[0] + (b[0] - a[0]) * u + 0.09 * Math.sin(u * 17 + a[0]), a[1] + (b[1] - a[1]) * u - cae * 4 * u * (1 - u), a[2] + (b[2] - a[2]) * u + 0.09 * Math.cos(u * 13 + a[2]));
    const yaw = 0.34 * (hh(i, 84 + sem) - 0.5), ro = 0.2 * (hh(i, 87 + sem) - 0.5);
    G.scale.setScalar(k * (0.94 + 0.16 * hh(i, 90 + sem)));
    R.add(G);
    const f = (i * 2 + sem * 3 + (i > 2 ? 1 : 0)) % 6;
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.46, 0.006), lam('polaroid' + f, () => ({ map: polaroid(f), emissiveMap: polaroid(f), emissive: '#fff2d8', emissiveIntensity: 0.42 })));
    m.position.set(0, -0.25, 0.03);
    m.castShadow = true;
    G.add(m);
    for (const x of [-0.13, 0.13]) caja(G, 0.028, 0.085, 0.05, col('#d9a25c'), x, -0.055, 0.03, 0);
    M.anim.push((t) => G.rotation.set(0.07 * Math.sin(t * 2.1 + i * 1.7 + sem), yaw + 0.1 * Math.sin(t * 1.3 + i * 2.3), ro + 0.055 * Math.sin(t * 1.9 + i + sem * 2)));
  }
}
/** suelo de hojarasca y musgo */
export const HOJAS = (dia: boolean) =>
  dia
    ? sueloTex('hojasSelva', '#6d6a34', ['#58702c', '#7f8742', '#6a5230', '#4c6a2a'], ['#8a6a3a', '#b08a4a', '#3f5a24', '#a8762e', '#5a7a30'], 320)
    : sueloTex('hojasSelvaN', '#5a5a34', ['#3f5c2c', '#6a6a3a', '#54442c', '#38542a'], ['#7a6238', '#96794a', '#34502a', '#8a6630', '#4c6a34'], 320);

/** troncos delgados y algo torcidos, para que ninguna copa quede en el aire */
export function varas(R: THREE.Object3D, L: { x: number; z: number; h: number; r: number; i: number }[]) {
  const g = new THREE.CylinderGeometry(0.62, 1, 1, 9, 5).translate(0, 0.5, 0);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i), e = 1 + 0.9 * Math.exp(-y * 16);
    p.setXYZ(i, p.getX(i) * e + 0.9 * Math.sin(y * 3.4) * y * (1 - y), y, p.getZ(i) * e + 0.7 * Math.sin(y * 4.6 + 1) * y * (1 - y));
  }
  g.computeVertexNormals();
  const I = new THREE.InstancedMesh(g, lam('vara', () => ({ color: '#ffffff' })), L.length);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), c = new THREE.Color();
  L.forEach((v, i) => {
    q.setFromEuler(e.set(0, hh(v.i, 5) * 6.28, 0));
    I.setMatrixAt(i, m.compose(new THREE.Vector3(v.x, -0.05, v.z), q, new THREE.Vector3(v.r, v.h, v.r)));
    I.setColorAt(i, c.set(['#8a6a44', '#7c6a48', '#96724a', '#6e6a4a'][v.i % 4]).multiplyScalar(0.75 + 0.35 * hh(v.i, 6)));
  });
  I.castShadow = I.receiveShadow = true;
  I.frustumCulled = false;
  R.add(I);
  return I;
}
/** la selva que rodea un hueco: troncos con sus copas, palmeras, plataneras, matorrales y helechos */
export function selvaAlrededor(M: Mundo, sem: number, libre: (x: number, z: number) => number, zona: [number, number, number, number], o: { ceibas: number; palmas: number; platanos: number; matas: number; helechos: number; techo?: number; frio?: number; fondo?: number; quita?: (x: number, z: number) => boolean }) {
  const R = M.root;
  const fr = o.frio ?? 0;
  // `quita`: sitios que se dejan vacíos sin mover el resto de la selva (delante de una cámara)
  const sitios = (...a: Parameters<typeof sitiosLibres>) => sitiosLibres(...a).filter((p) => !o.quita?.(p.x, p.z));
  const lejos = (d: number) => uno(d / (o.fondo ?? 26));
  const T = sitios(o.ceibas, sem, libre, [1.6, 30], 4.2, zona);
  siembra(R, 'ceibal', T.map((p) => ({ x: p.x, z: p.z, y: -0.05, k: 0.8 + 0.5 * hh(p.i, 11), yaw: hh(p.i, 12) * 6.28, c: tono(p.i, lejos(p.d) * 0.7, fr) })), { luz: 0.3 });
  const C: Mata[] = [];
  T.forEach((p) => {
    const k = 0.8 + 0.5 * hh(p.i, 11);
    for (let j = 0; j < 6; j++) {
      const a = j * 1.05 + hh(p.i, 13) * 6;
      const r = j ? 2.3 * k * (0.7 + 0.5 * hh(p.i * 7 + j, 14)) : 0;
      C.push({ x: p.x + Math.cos(a) * r, y: 12.6 * k + (j ? -0.6 : 1.1) + 1.6 * hh(p.i * 7 + j, 15), z: p.z + Math.sin(a) * r, k: k * (0.95 + 0.4 * hh(p.i * 7 + j, 16)), c: tono(p.i * 7 + j, lejos(p.d) * 0.6, fr) });
    }
  });
  // techo de copas sueltas, más atrás
  const V = sitios(o.techo ?? 40, sem + 20, libre, [5, 40], 2.6, zona);
  for (const p of V) C.push({ x: p.x, y: 8 + 7 * hh(p.i, 17), z: p.z, k: 1.3 + 0.9 * hh(p.i, 18), c: tono(p.i, lejos(p.d) * 0.8, fr) });
  varas(R, V.map((p) => ({ x: p.x, z: p.z, h: 8.4 + 7 * hh(p.i, 17), r: 0.17 + 0.14 * hh(p.i, 19), i: p.i })));
  siembra(R, 'copamini', C, { luz: 0.4 });
  siembra(R, 'palmal', sitios(o.palmas, sem + 40, libre, [2.2, 22], 2.8, zona).map((p) => ({ x: p.x, z: p.z, k: 0.75 + 0.45 * hh(p.i, 21), yaw: hh(p.i, 22) * 6.28, c: tono(p.i, lejos(p.d) * 0.7, fr) })), { luz: 0.35 });
  siembra(R, 'plataneral', sitios(o.platanos, sem + 60, libre, [1.0, 13], 1.9, zona).map((p) => ({ x: p.x, z: p.z, k: 0.8 + 0.6 * hh(p.i, 23), yaw: hh(p.i, 24) * 6.28, c: tono(p.i, lejos(p.d) * 0.7, fr) })), { luz: 0.35 });
  siembra(R, 'matorrall', sitios(o.matas, sem + 80, libre, [0.5, 15], 1.1, zona).map((p) => ({ x: p.x, z: p.z, k: 0.8 + 0.9 * hh(p.i, 25), yaw: hh(p.i, 26) * 6.28, c: tono(p.i, lejos(p.d) * 0.7, fr) })), { luz: 0.35 });
  siembra(R, 'helechol', sitios(o.helechos, sem + 90, libre, [0.1, 9], 0.8, zona).map((p) => ({ x: p.x, z: p.z, k: 0.5 + 0.6 * hh(p.i, 27), yaw: hh(p.i, 28) * 6.28, c: tono(p.i, lejos(p.d) * 0.6, fr) })), { luz: 0.35 });
  // lianas entre los troncos cercanos
  const S = [...T].sort((a, b) => a.d - b.d).slice(0, 12);
  for (let i = 0; i + 1 < S.length; i++) if (Math.hypot(S[i].x - S[i + 1].x, S[i].z - S[i + 1].z) < 16) liana(R, [S[i].x, 9.5 + hh(i, 31), S[i].z], [S[i + 1].x, 8.5 + 2 * hh(i, 32), S[i + 1].z], 2.4 + 2 * hh(i, 33), 0.045);
  S.forEach((p, i) => {
    const a = hh(i, 34) * 6;
    liana(R, [p.x + Math.cos(a) * 1.5, 11, p.z + Math.sin(a) * 1.5], [p.x + Math.cos(a) * 1.7, 1.5 + 3 * hh(i, 35), p.z + Math.sin(a) * 1.7], 0.05, 0.03);
  });
  return T;
}

// ------------------------------------------------------------------------------------------------ la laguna
export const LAG = { x: 0.3, z: -7.6, a: 6.4, b: 4.6 };
/** distancia con signo aproximada a la orilla (negativa = agua): la misma cuenta en el dibujo del agua y en los reflejos */
const LAGUNA_GLSL = `float laguna( vec2 p ){ vec2 q = ( p - vec2( ${LAG.x.toFixed(2)}, ${LAG.z.toFixed(2)} ) ) / vec2( ${LAG.a.toFixed(2)}, ${LAG.b.toFixed(2)} );
  float a = atan( q.y, q.x ); return length( q ) - 1.0 - 0.10 * sin( a * 3.0 + 0.8 ) - 0.05 * sin( a * 7.0 + 2.0 ); }\n`;
const orilla = (a: number) => 1 + 0.1 * Math.sin(a * 3 + 0.8) + 0.05 * Math.sin(a * 7 + 2);
/** cono del árbol en el agua: radio según la altura (el árbol a escala 1) */
const AGUA_FS = `uniform float uT, uLuz, uAlt; uniform vec3 uArb; varying vec3 vP;
${LAGUNA_GLSL}
float ruido( vec2 p ){ return sin( p.x * 1.7 + 1.3 * sin( p.y * 1.1 ) ) * sin( p.y * 1.9 + 1.7 * sin( p.x * 0.9 ) ); }
void main(){
  vec3 d = normalize( vP - cameraPosition );
  vec2 o = vec2( sin( vP.x * 3.1 + uT * 0.9 + 1.4 * sin( vP.z * 2.3 - uT * 0.4 ) ), sin( vP.z * 5.3 - uT * 1.3 + sin( vP.x * 1.7 ) ) );
  vec3 r = normalize( vec3( d.x + 0.010 * o.x, max( 0.004, - d.y + 0.016 * o.y ), d.z ) );
  float el = r.y / max( 1e-3, length( r.xz ) );
  // el cielo entre las copas y el muro de selva
  float az = atan( r.x, - r.z );
  float copas = 0.42 + 0.10 * sin( az * 9.0 ) + 0.06 * sin( az * 23.0 + 1.0 ) + 0.03 * sin( az * 51.0 );
  vec3 c = mix( vec3( 0.010, 0.040, 0.040 ), mix( vec3( 0.05, 0.21, 0.21 ), vec3( 0.012, 0.045, 0.075 ), smoothstep( 0.45, 1.3, el ) ), smoothstep( copas - 0.02, copas + 0.03, el ) );
  c += vec3( 0.05, 0.035, 0.012 ) * uLuz * ( 1.0 - smoothstep( 0.2, 0.7, el ) );
  // el árbol del revés
  if ( r.z < -0.05 ) {
    float t = ( uArb.y - vP.z ) / r.z;
    float X = ( vP.x + r.x * t - uArb.x ) / uArb.z, Y = ( r.y * t ) / uArb.z;
    float R = Y < 2.7 ? mix( 1.0, 4.7, smoothstep( 1.9, 2.9, Y ) ) : 4.8 * ( 1.0 - ( Y - 2.7 ) / 12.6 );
    R += 0.28 * ruido( vec2( X * 1.3, Y * 1.9 ) );
    float en = 1.0 - smoothstep( -0.10, 0.16, abs( X ) - R );
    float on = max( uLuz, 0.0 ) * ( 1.0 - smoothstep( uAlt - 1.0, uAlt + 1.5, Y * uArb.z ) );
    vec3 co = 0.5 + 0.5 * cos( vec3( 0.0, 2.1, 4.2 ) + 2.4 * ruido( vec2( X, Y ) * 1.4 ) );
    vec3 fo = mix( vec3( 0.008, 0.045, 0.034 ), vec3( 0.10, 0.30, 0.09 ) + 0.34 * co * vec3( 1.0, 0.8, 0.7 ), on );
    c = mix( c, fo * ( 0.72 + 0.4 * ruido( vec2( X * 3.1, Y * 3.7 ) ) ), en * step( 0.0, Y ) * step( Y, 15.4 ) );
  }
  float F = 0.30 + 0.70 * pow( 1.0 - max( 0.0, - d.y ), 3.0 );
  c = mix( vec3( 0.010, 0.050, 0.055 ), c, F );
  // brillo de las ondas y orilla
  c += vec3( 0.05, 0.12, 0.11 ) * smoothstep( 0.93, 1.0, sin( vP.z * 9.0 + 2.0 * sin( vP.x * 1.3 + uT * 0.7 ) - uT * 1.6 ) * ( 0.6 + 0.4 * o.x ) ) * 0.7;
  c = mix( c, c * 0.35 + vec3( 0.02, 0.035, 0.02 ), smoothstep( -0.10, 0.0, laguna( vP.xz ) ) );
  gl_FragColor = vec4( c, 1.0 );
}`;
function lagunaMesh(M: Mundo, arb: P3) {
  const forma = (k: number) => new THREE.Shape(Array.from({ length: 72 }, (_, i) => {
    const a = (i / 72) * PI * 2;
    return new THREE.Vector2(LAG.x + Math.cos(a) * LAG.a * orilla(a) * k, -(LAG.z + Math.sin(a) * LAG.b * orilla(a) * k));
  }));
  const barro = mesh(new THREE.ShapeGeometry(forma(1.09)).rotateX(-PI / 2), col('#2f2a1c'), false);
  barro.position.y = 0.012;
  M.root.add(barro);
  const U = { uT: { value: 0 }, uLuz: { value: 0 }, uAlt: { value: 40 }, uArb: { value: new THREE.Vector3(arb[0], arb[2], arb[1]) } };
  const m = new THREE.Mesh(new THREE.ShapeGeometry(forma(1)).rotateX(-PI / 2), new THREE.ShaderMaterial({ uniforms: U, vertexShader: 'varying vec3 vP; void main(){ vP = ( modelMatrix * vec4( position, 1.0 ) ).xyz; gl_Position = projectionMatrix * viewMatrix * vec4( vP, 1.0 ); }', fragmentShader: AGUA_FS }));
  m.position.y = 0.02;
  M.root.add(m);
  M.anim.push((t) => (U.uT.value = t));
  // piedras esculpidas en la orilla, con un tono de musgo
  const PI_: Mata[] = [];
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * PI * 2 + hh(i, 41) * 0.2;
    const k = orilla(a) * (1.03 + 0.05 * hh(i, 42)), s = (0.2 + 0.34 * hh(i, 43)) * 1.3;
    PI_.push({ x: LAG.x + Math.cos(a) * LAG.a * k, y: -0.03, z: LAG.z + Math.sin(a) * LAG.b * k, k: s, ky: 0.8 + 0.35 * hh(i, 44), yaw: hh(i, 45) * 6.28, c: new THREE.Color(i % 3 ? '#b8c4a0' : '#8fb474') });
  }
  siembra(M.root, 'roca', PI_, { luz: 0.4 });
  return U;
}

// ------------------------------------------------------------------------------------------------ el árbol de Navidad
const APAGA = sg(145); // después del gancho, el árbol vuelve a estar apagado hasta que el rebelde lo encuentra
/** cuánto está encendido y hasta qué altura (0..1): del todo en el gancho; en «Merry», una ola que sube del pie a la estrella */
const T_MERRY = dice('merry') - 0.1;
const SUBE = 0.62;
export const estadoArbol = (t: number) => (t < APAGA ? { fijo: 1, alt: 1.3, k: 1 } : t < T_MERRY ? { fijo: 0, alt: -0.2, k: 0 } : { fijo: 0, alt: -0.05 + 1.35 * suave((t - T_MERRY) / SUBE), k: 1 });
/** follaje que coge la luz de sus propias bombillas: manchas de color, y solo hasta donde ha subido la ola */
function hojaLuminosa() {
  const U = { uAlt: { value: 40 }, uLuz: { value: 1 }, uT: { value: 0 } };
  const m = twoTone(new THREE.MeshPhongMaterial({ vertexColors: true, color: '#ffffff', specular: '#0a120a', shininess: 20 }));
  const base = m.onBeforeCompile;
  m.onBeforeCompile = function (this: THREE.Material, sh, r) {
    base.call(this, sh, r);
    Object.assign(sh.uniforms, U);
    sh.fragmentShader = ('uniform float uAlt, uLuz, uT;\n' + sh.fragmentShader).replace(
      '#include <opaque_fragment>',
      `{ vec3 wq = cameraPosition - aMundo( vViewPosition );
        float on = uLuz * ( 1.0 - smoothstep( uAlt - 1.2, uAlt + 1.6, wq.y ) );
        float z1 = sin( wq.x * 1.25 + 1.6 * sin( wq.y * 0.9 ) ) + cos( wq.z * 1.1 - wq.y * 1.35 );
        vec3 co = 0.5 + 0.5 * cos( vec3( 0.0, 2.1, 4.2 ) + 1.9 * z1 + 0.5 * sin( uT * 1.7 + wq.y ) );
        float cerca = 0.75 + 0.25 * sin( wq.y * 3.1 + 2.0 * sin( wq.x * 2.3 + wq.z * 1.9 ) );
        outgoingLight += on * cerca * ( diffuseColor.rgb * ( vec3( 1.05, 0.86, 0.52 ) + 0.95 * co ) + 0.030 * co );
        outgoingLight += 0.20 * on * exp( - abs( wq.y - uAlt + 0.6 ) * 1.1 ) * vec3( 1.0, 0.85, 0.5 ); }
      #include <opaque_fragment>`,
    );
  };
  m.customProgramCacheKey = () => 'hojaLuminosa1';
  return { m, U };
}
export const ARBOL: { x: number; z: number; k: number } = { x: 0.2, z: -23.5, k: 1.5 };
/** la estrella de la punta: se ilumina la última */
export const PUNTA = 15.35;
function arbolNavidad(M: Mundo) {
  const { x, z, k } = ARBOL;
  const G = new THREE.Group();
  G.position.set(x, 0, z);
  G.scale.setScalar(k);
  M.root.add(G);
  const H = hojaLuminosa();
  const T = escultura('arbolnav', { luz: 0.4 });
  T.traverse((o) => (o as THREE.Mesh).isMesh && ((o as THREE.Mesh).material = H.m));
  G.add(T);
  const L: Bombilla[] = (NAV.luces as number[][]).map((p, i) => ({
    p: [p[0] * 1.012, p[1], p[2] * 1.012] as P3,
    c: COLORES[Math.floor(hh(i, 51) * COLORES.length)],
    s: 1.05 + 0.75 * hh(i, 52),
    t: T_MERRY + SUBE * (0.02 + 0.93 * uno((p[1] - 1.5) / 14)) + 0.09 * hh(i, 53),
    f: 0.42,
  }));
  const Q = luces(M, G, L, { k: 0.95, reflejo: true });
  bombillas(G, L, 0.045, Q.U);
  // bolas de cristal
  const B = NAV.bolas as number[][];
  const cb = ['#e8243a', '#f7b52c', '#ff3fae', '#18c2c8', '#ff7a22', '#8a4af0'].map((c) => new THREE.Color(c));
  const bola = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 22, 16), lam('bolaNav', () => ({ color: '#ffffff', emissive: '#000000' })), B.length);
  const q = new THREE.Matrix4();
  B.forEach((b, i) => {
    bola.setMatrixAt(i, q.makeScale(b[3], b[3], b[3]).setPosition(b[0] * 1.03, b[1], b[2] * 1.03));
    bola.setColorAt(i, cb[i % cb.length]);
  });
  bola.castShadow = true;
  bola.frustumCulled = false;
  G.add(bola);
  // brillo de cada bola: un puntito que mira a la cámara
  luces(M, G, B.map((b, i) => ({ p: [b[0] * 1.03 - b[3] * 0.3, b[1] + b[3] * 0.45, b[2] * 1.03 + b[3] * 0.8] as P3, c: new THREE.Color('#fff4e0'), s: b[3] * 1.5, t: -1, f: 0.2 + 0.0 * i })), { k: 0.5 });
  // la estrella de la punta (en su sitio desde que el comando la clava)
  const E = ponerEscultura(G, 'estrella', 0, PUNTA + 0.55, 0, 1.0, 0, { luz: 0.9, brillo: '#8a6a34', pulido: 30, propia: 0.14 });
  const he = halo(G, 0, PUNTA + 0.55, 0.3, '#ffd27a', 9, 0.8);
  const hg = halo(G, 0, 8.5, -3, '#ffb84a', 34, 0.3);
  const hs = halo(G, 0, 4.5, 3.5, '#ff9a4a', 17, 0.18);
  const brazos = [0, 1, 2, 3].map((j) => {
    const p = new THREE.Mesh(new THREE.PlaneGeometry(0.28, 9), new THREE.MeshBasicMaterial({ map: destelloTex(), color: '#ffe2a0', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
    p.position.set(0, PUNTA + 0.55, 0.35);
    p.rotation.z = (j * PI) / 4;
    p.scale.setScalar(j % 2 ? 0.55 : 1);
    p.layers.set(NOINK);
    p.renderOrder = 7;
    G.add(p);
    return p;
  });
  M.anim.push((t) => {
    const e = estadoArbol(t);
    H.U.uAlt.value = e.alt * 23.2;
    H.U.uLuz.value = e.k;
    H.U.uT.value = t;
    Q.U.uFijo.value = e.fijo;
    const ee = e.fijo ? 1 : suave((t - T_MERRY - SUBE * 0.96) / 0.12);
    const pop = e.fijo ? 0 : ee * Math.exp(-3.2 * Math.max(0, t - T_MERRY - SUBE));
    E.scale.setScalar(1 + 0.35 * pop);
    he.material.opacity = 0.85 * ee;
    he.scale.setScalar(9 + 9 * pop + 0.5 * Math.sin(t * 5));
    hg.material.opacity = 0.3 * e.k * uno(e.alt * 1.2);
    hs.material.opacity = 0.18 * e.k * uno(e.alt * 2);
    for (const p of brazos) (p.material as THREE.MeshBasicMaterial).opacity = ee * (0.5 + 0.12 * Math.sin(t * 6)) + 0.5 * pop;
  });
  return { G, E };
}
const destelloTex = () =>
  ctex('destelloNav', 32, 256, (g) => {
    const v = g.createRadialGradient(16, 128, 0, 16, 128, 128);
    v.addColorStop(0, 'rgba(255,255,255,1)');
    v.addColorStop(0.15, 'rgba(255,255,255,0.45)');
    v.addColorStop(1, 'rgba(255,255,255,0)');
    g.save();
    g.translate(16, 0);
    g.scale(0.12, 1);
    g.translate(-16, 0);
    g.fillStyle = v;
    g.fillRect(-200, 0, 440, 256);
    g.restore();
  });

// ------------------------------------------------------------------------------------------------ el letrero
const RENGLONES: { y: number; h: number; p: [string, number][]; c: string }[] = [
  { y: 4.36, h: 0.5, p: [['IF', sg(752)], ['CHRISTMAS', sg(756)]], c: '#ffe9b0' },
  { y: 3.72, h: 0.5, p: [['CAN', sg(765)], ['COME', sg(770)]], c: '#ffe9b0' },
  { y: 3.08, h: 0.5, p: [['TO THE', sg(775)], ['JUNGLE,', sg(780)]], c: '#ffe9b0' },
  { y: 2.36, h: 0.66, p: [['YOU', sg(794)], ['CAN', sg(799)]], c: '#ffc93c' },
  { y: 1.62, h: 0.66, p: [['COME', sg(804)], ['HOME', sg(810)]], c: '#ffc93c' },
];
const letra = (txt: string, c: string, on: boolean, W: number) => {
  const Hh = 256;
  const t = ctex(`letrero_${txt}_${c}_${on}`, W, Hh, (g) => {
    g.font = `200px Cabina, sans-serif`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.lineJoin = 'round';
    const y = Hh * 0.54;
    if (on) {
      g.shadowColor = '#ffae3a';
      g.shadowBlur = 34;
      g.lineWidth = 26;
      g.strokeStyle = '#d9542a';
      g.strokeText(txt, W / 2, y);
      g.shadowBlur = 0;
      g.lineWidth = 12;
      g.strokeStyle = '#7a1f18';
      g.strokeText(txt, W / 2, y);
      g.fillStyle = c;
      g.fillText(txt, W / 2, y);
      // filamento de bombillas por dentro de cada letra
      g.save();
      g.globalCompositeOperation = 'source-atop';
      for (let j = 0; j < 7; j++) for (let i = 0; i < W / 27; i++) {
        g.fillStyle = 'rgba(255,255,255,0.85)';
        g.beginPath();
        g.arc(14 + i * 27 + (j % 2) * 13, 44 + j * 28, 5.5, 0, 7);
        g.fill();
      }
      g.restore();
    } else {
      g.lineWidth = 14;
      g.strokeStyle = '#3a2a1c';
      g.strokeText(txt, W / 2, y);
      g.fillStyle = '#6e5a3e';
      g.fillText(txt, W / 2, y);
    }
  });
  return t;
};
/** ancho relativo de cada palabra (para juntarlas en su renglón) */
const anchoDe = (() => {
  let g: CanvasRenderingContext2D | null = null;
  return (txt: string) => {
    g ??= document.createElement('canvas').getContext('2d')!;
    g.font = '200px Cabina, sans-serif';
    return g.measureText(txt).width;
  };
})();
export const LETRERO: P3 = [0.0, 0, -11.6];
function letrero(M: Mundo) {
  const G = new THREE.Group();
  G.position.set(...LETRERO);
  M.root.add(G);
  ponerEscultura(G, 'panelnav', 0, 0, 0, 1, 0, { luz: 0.55, brillo: '#3a3026', pulido: 24 });
  const act: { on: THREE.Mesh; t: number; b: number }[] = [];
  for (const r of RENGLONES) {
    const e = r.h / 256; // metros por píxel de la letra
    const w = r.p.map(([t]) => anchoDe(t) * e * 1.0);
    const hueco = 0.2;
    let x = -(w.reduce((a, b) => a + b, 0) + hueco * (w.length - 1)) / 2;
    const cab = Math.min(1, 2.7 / (-2 * x));
    r.p.forEach(([t, s], i) => {
      const cx = (x + w[i] / 2) * cab;
      x += w[i] + hueco;
      for (const on of [false, true]) {
        const W = Math.ceil((anchoDe(t) + 130) / 4) * 4;
        const m = new THREE.Mesh(new THREE.PlaneGeometry(W * e * cab, r.h * cab), new THREE.MeshBasicMaterial({ map: letra(t, r.c, on, W), transparent: true, depthWrite: false, color: on ? new THREE.Color(1.5, 1.35, 1.15) : new THREE.Color(0.5, 0.5, 0.5) }));
        m.position.set(cx, r.y, on ? 0.085 : 0.075);
        m.layers.set(NOINK);
        m.renderOrder = on ? 3 : 2;
        G.add(m);
        if (on) act.push({ on: m, t: s, b: 1 });
      }
    });
  }
  // bombillas alrededor del marco, corriendo como en una marquesina
  const L: Bombilla[] = [];
  const paso = 0.235;
  for (let x = -1.52; x <= 1.53; x += paso) for (const y of [1.22, 4.78]) L.push({ p: [x, y, 0.12], c: COLORES[(L.length * 5) % COLORES.length], s: 0.62, t: sg(729) + 0.012 * L.length, f: 0.75 });
  for (let y = 1.45; y < 4.7; y += paso) for (const x of [-1.52, 1.52]) L.push({ p: [x, y, 0.12], c: COLORES[(L.length * 5) % COLORES.length], s: 0.62, t: sg(729) + 0.012 * L.length, f: 0.75 });
  const Q = luces(M, G, L, { k: 1 });
  bombillas(G, L, 0.04, Q.U);
  const h = halo(G, 0, 3, 0.6, '#ffb24a', 7, 0);
  M.anim.push((t) => {
    G.visible = t >= sg(728.5) && t < sg(1000);
    let n = 0;
    for (const a of act) {
      const u = t - a.t;
      a.on.visible = u >= 0;
      a.on.scale.setScalar(u >= 0 ? 0.72 + 0.28 * rebote(uno(u / 0.2)) : 1);
      if (u >= 0) n++;
    }
    h.material.opacity = 0.05 + 0.022 * n;
  });
  return G;
}

/** comandos colgados del árbol (de a a b): sitio de las suelas y hacia dónde miran; la cuerda pasa por la mano que agarra */
export const COLGADOS: { x: number; y: number; z: number; mira: -1 | 1; a: number; b: number }[] = [
  { x: -0.95, y: 3.7, z: -14.9, mira: 1, a: 484, b: 520 },
  { x: 2.3, y: 7.4, z: -16.0, mira: -1, a: 484, b: 520 },
  { x: -2.5, y: 9.4, z: -16.8, mira: 1, a: 484, b: 520 },
  { x: 1.0, y: 13.2, z: -18.0, mira: -1, a: 484, b: 548 },
  { x: -1.55, y: 21.9, z: -22.0, mira: 1, a: 520, b: 548 },
];
// ------------------------------------------------------------------------------------------------ el claro del árbol
/** sensor en su tronco: el ojo rojo parpadea; con `t`, se queda encendido (te ha visto) */
export function sensor(M: Mundo, R: THREE.Object3D, x: number, y: number, z: number, yaw: number, k: number, visto = 1e9) {
  const G = new THREE.Group();
  G.position.set(x, y, z);
  G.rotation.y = yaw;
  G.scale.setScalar(k);
  R.add(G);
  ponerEscultura(G, 'sensor', 0, 0, 0, 1, 0, { luz: 0.6, brillo: '#4a4a44', pulido: 26 });
  const l = mesh(new THREE.SphereGeometry(0.052, 20, 14), new THREE.MeshBasicMaterial({ color: '#ff2a1a' }), false);
  l.position.set(0, 0.075, 0.17);
  l.layers.set(NOINK);
  G.add(l);
  const h = halo(G, 0, 0.075, 0.26, '#ff3a22', 0.7, 0.8);
  M.anim.push((t) => {
    const on = t >= visto ? 1 : 0.25 + 0.75 * (Math.sin(t * 13) > 0.1 ? 1 : 0);
    (l.material as THREE.MeshBasicMaterial).color.setRGB(0.35 + 1.5 * on, 0.05 + 0.2 * on, 0.04 + 0.1 * on);
    h.material.opacity = 0.9 * on;
    h.scale.setScalar(0.5 + 0.35 * on + (t >= visto ? 0.9 * Math.exp(-5 * (t - visto)) : 0));
  });
  return G;
}
function claro(M: Mundo) {
  const R = M.root;
  suelo(R, HOJAS(false), 150, 5, 0, -10, 0);
  // hueco libre: elipse que va de la cámara al árbol
  const libre = (x: number, z: number) => (Math.sqrt((x / 10.5) ** 2 + ((z + 9.5) / 20.5) ** 2) - 1) * 10.5;
  selvaAlrededor(M, 300, libre, [-38, 38, -52, 32], { ceibas: 30, palmas: 16, platanos: 26, matas: 62, helechos: 46, techo: 54, frio: 0.5 });
  arbolNavidad(M);
  const A = lagunaMesh(M, [ARBOL.x, ARBOL.k, ARBOL.z]);
  letrero(M);
  // matas del claro: al pie del árbol y en la orilla
  const orl = sitios(34, 611, (x, z) => (Math.hypot((x - LAG.x) / LAG.a, (z - LAG.z) / LAG.b) - 1) * 5, [0.5, 1.7], 0.75, [-10, 10, -14.5, -1.8]).filter((p) => Math.abs(p.x) > 2.2 || p.z < -10);
  siembra(R, 'helechol', orl.map((p) => ({ x: p.x, z: p.z, k: 0.34 + 0.4 * hh(p.i, 3), c: tono(p.i, 0.1, 0.3) })), { luz: 0.4 });
  siembra(R, 'monsteral', [[-7.2, -13, 1.1], [7.6, -12.5, 1.2], [-4.6, -17.2, 0.9], [5.4, -17.4, 1.0], [-8.4, -6, 1.2], [8.6, -5.6, 1.1], [-6.6, 1.6, 1.0], [6.9, 2.2, 1.1]].map(([x, z, k], i) => ({ x, z, k, c: tono(i + 40, 0, 0.3) })), { luz: 0.4 });
  // el matorral de los soldados y el tronco del sensor (el gancho gira hasta aquí)
  siembra(R, 'matorral', [[3.0, -0.35, 0.98, 0.4], [4.35, -0.75, 1.1, 2.2], [2.25, -1.5, 0.8, 4.0], [5.6, -0.2, 1.0, 5.1]].map(([x, z, k, yaw], i) => ({ x, z, k, yaw, c: tono(i + 60, 0, 0.2) })), { luz: 0.45 });
  const tr = ponerEscultura(R, 'ceibal', 2.0, -0.05, 1.15, 0.42, 1.1, { luz: 0.4 });
  tr.scale.set(0.42, 1, 0.42);
  sensor(M, R, 2.02, 1.02, 1.52, 0.12, 0.95);
  luciernagas(M, 46, [0, 2.2, -8], [20, 4.2, 24], 0.85, 0.34);
  // bruma baja con la luz del árbol: rayos que bajan de la estrella
  const RY = [[-5.5, 0.5], [-2.6, 0.22], [2.4, -0.2], [5.8, -0.48]].map(([x, r], i) => {
    const q = rayo(R, ARBOL.x + x, 11.5, ARBOL.z + 8.6, 2.6 + 0.6 * (i % 2), 23, '#ffc873', 0.1, 0, 0);
    q.rotation.z = r;
    return q;
  });
  const luna = [[-9, 9, -4, 0.35], [7.5, 9.5, 1, -0.3], [-4, 9, 6, 0.2]].map(([x, y, z, r]) => {
    const q = rayo(R, x, y, z, 2.4, 18, '#8fe8d4', 0.12, 0, 0);
    q.rotation.z = r;
    return q;
  });
  visera(M);
  const F = new THREE.Group();
  R.add(F);
  M.anim.push((t) => (F.visible = (t > sg(704.5) && t < sg(728.5)) || (t > sg(811.5) && t < sg(824.5))));
  siembra(F, 'matorral', [[-2.7, 6.2, 1.05, 0.4], [-1.0, 7.0, 0.95, 2.2], [0.9, 6.7, 1.05, 4.0], [2.6, 6.3, 1.1, 5.1], [4.4, 7.4, 1.2, 1.0], [-4.5, 7.3, 1.2, 3.0]].map(([x, z, k, yaw], i) => ({ x, z, k, yaw, c: tono(i + 160, 0.1, 0.2) })), { luz: 0.45 });
  siembra(F, 'ceibal', [[-3.0, 9.6, 0.8, 0.3], [2.4, 10.4, 0.9, 2.0], [6.2, 11.6, 0.9, 4.0], [-6.6, 11.4, 0.95, 1.2]].map(([x, z, k, yaw], i) => ({ x, z, k, yaw, c: tono(i + 170, 0.2, 0.3) })), { luz: 0.35 });
  siembra(F, 'plataneral', [[-1.9, 8.4, 1.0], [0.4, 9.0, 1.1], [4.0, 9.0, 1.05], [-5.2, 9.2, 1.1]].map(([x, z, k], i) => ({ x, z, k, yaw: i * 1.7, c: tono(i + 180, 0.15, 0.3) })), { luz: 0.4 });
  siembra(F, 'copamini', Array.from({ length: 26 }, (_, i) => ({ x: -9 + 18 * hh(i, 61), y: 4.6 + 7.5 * hh(i, 62), z: 10.5 + 5 * hh(i, 63), k: 1.2 + 0.6 * hh(i, 64), c: tono(i + 190, 0.25, 0.3) })), { luz: 0.4 });
  // donde se esconde al final: una mata delante de él
  entre(M, ponerEscultura(R, 'matorral', 3.25, -0.05, 2.15, 0.82, 1.3, { luz: 0.5 }), 1310, 1347);
  perezoso(M, 1.3, 3.3, 2.6, 0.9, sg(520), sg(900));
  perezoso(M, 1.02, 3.12, 2.2, 0.95, sg(1340), sg(1400), { gorro: true });
  entre(M, liana(R, [2.0, 3.0, 1.25], [0.5, 3.52, 2.12], 0.03, 0.05, '#5a4a2c'), 1340, 1400);
  for (const c of COLGADOS) entre(M, barra(R, [c.x - c.mira * 0.3, c.y - 1.6, c.z - 0.02], [c.x - c.mira * 0.3, c.y + 17, c.z - 0.02], 0.022, col('#d8b46a'), false, 7) as unknown as THREE.Object3D, c.a, c.b);
  M.base = { mundo: 1, figuras: 1 };
  M.anim.push((t) => {
    const e = estadoArbol(t);
    const k = e.k * uno(e.alt * 1.1);
    A.uLuz.value = e.k;
    A.uAlt.value = e.alt * 23.2;
    for (const q of RY) (q.material as THREE.MeshBasicMaterial).opacity = 0.1 * k * uno((e.alt - 0.7) * 3);
    for (const q of luna) (q.material as THREE.MeshBasicMaterial).opacity = 0.12 * (1 - 0.6 * k);
    const p = 1 + 0.06 * Math.sin(t * 5.1) + 0.04 * Math.sin(t * 11.3);
    const rojo = Math.sin(t * 13) > 0.1 ? 1 : 0.2;
    M.focos = [
      { p: [ARBOL.x - 3.4, 5.5, ARBOL.z + 11.5], r: 34, color: '#ffb052', k: 1.15 * k * p },
      { p: [ARBOL.x + 4.4, 12, ARBOL.z + 10], r: 34, color: '#ff8a5a', k: 0.62 * k },
      { p: [0.2, 3.4, 5.2], r: 11, color: '#ffc27a', k: 0.62 * k * p },
      { p: [2.0, 1.4, 3.0], r: 4.6, color: '#ff4a2a', k: t < sg(63) ? 0.9 * rojo : 0 },
      // linternas de los comandos mientras adornan el árbol a oscuras
      t < sg(63)
        ? { p: [3.5, 2.2, 1.7], r: 6.5, color: '#ffc27a', k: 1.0 }
        : t > sg(610.5) && t < sg(637.5)
          ? { p: [0.2, 0.75, 4.7], r: 3.6, color: '#ffd89a', k: 1.25 }
          : (t > sg(704.5) && t < sg(728.5)) || (t > sg(811.5) && t < sg(824.5))
            ? { p: [0.1, 2.3, 0.6], r: 6.5, color: t < sg(760) ? '#ffc46a' : '#ffb45a', k: 1.05 * p }
            : { p: [-4.5, 1.2, ARBOL.z + 14], a: [0.5, 9, ARBOL.z + 3], r: 30, abre: 30, borde: 0.7, color: '#ffe2a4', k: t > sg(430) && t < sg(600) ? 1.5 : 0 },
      (t > sg(704.5) && t < sg(728.5)) || (t > sg(811.5) && t < sg(824.5))
        ? { p: [-1.9, 1.5, 1.2], r: 5, color: '#ff5fb0', k: 0.5 }
        : { p: [5.2, 1.2, ARBOL.z + 13], a: [-0.5, 15, ARBOL.z + 3], r: 34, abre: 26, borde: 0.7, color: '#a8f0d8', k: t > sg(430) && t < sg(600) ? 1.4 : 0 },
    ];
    M.base.mundo = t > sg(600) && t < T_MERRY ? 0.62 : 0.9;
    M.base.figuras = t > sg(600) && t < T_MERRY ? 0.8 : 0.92;
  });
}

// ------------------------------------------------------------------------------------------------ el rincón
/** hilera de luces enroscada (el rebelde del cajón y el comando enredado): punto a lo largo de u (0..1) */
const ALTA = 0.3; // canto de la tapa del cajón
const tablaTex = () => ctex('tablaTapa', 512, 128, (g, r) => {
  g.fillStyle = '#d98a44';
  g.fillRect(0, 0, 512, 128);
  for (let i = 0; i < 46; i++) {
    g.strokeStyle = `rgba(${r() < 0.5 ? '120,62,24' : '255,196,130'},${0.12 + 0.2 * r()})`;
    g.lineWidth = 1 + 3 * r();
    const y = 128 * r();
    g.beginPath();
    g.moveTo(0, y);
    g.bezierCurveTo(160, y + 9 * (r() - 0.5), 340, y + 9 * (r() - 0.5), 512, y);
    g.stroke();
  }
  g.fillStyle = 'rgba(70,30,12,0.75)';
  g.fillRect(0, 62, 512, 5);
  for (const x of [18, 494]) for (const y of [32, 96]) { g.fillStyle = '#6a4a36'; g.beginPath(); g.arc(x, y, 8, 0, 7); g.fill(); g.fillStyle = '#e8d8c0'; g.beginPath(); g.arc(x - 2, y - 2, 3, 0, 7); g.fill(); }
});
const enrosca = (c: P3, r: number, y0: number, y1: number, n: number, v: number, sem = 0): P3[] =>
  Array.from({ length: n }, (_, i) => {
    const u = i / (n - 1);
    const a = u * v * PI * 2 + sem;
    const q = r * (1 + 0.16 * Math.sin(u * 23 + sem));
    return [c[0] + Math.cos(a) * q, c[1] + y0 + (y1 - y0) * u + 0.05 * Math.sin(u * 31), c[2] + Math.sin(a) * q * 0.8];
  });
export function ristra(M: Mundo, R: THREE.Object3D, pts: P3[], cada: number, t0: number, dur: number, o: { cable?: string; talla?: number } = {}) {
  const C = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)));
  const cable = mesh(new THREE.TubeGeometry(C, pts.length * 8, 0.012, 6), col(o.cable ?? '#1f5a3a'), false);
  cable.layers.set(NOINK); // con la tinta por los dos lados parecía una cadena
  R.add(cable);
  const n = Math.floor(C.getLength() / cada);
  const L: Bombilla[] = Array.from({ length: n }, (_, i) => {
    const p = C.getPointAt((i + 0.5) / n);
    return { p: [p.x, p.y, p.z] as P3, c: COLORES[(i * 7) % COLORES.length], s: (o.talla ?? 0.46) * (0.85 + 0.3 * hh(i, 4)), t: t0 + (dur * i) / n, f: 0.3 };
  });
  const Q = luces(M, R, L, { k: 1.05 });
  const b = bombillas(R, L, 0.027, Q.U, 1.2);
  return { cable, b, U: Q.U };
}
export const CAJON: P3 = [0.62, 0, 0.0];
function rincon(M: Mundo) {
  const R = M.root;
  suelo(R, HOJAS(false), 90, 4.2, 0, 0, 0);
  const libre = (x: number, z: number) => (Math.sqrt((x / 5.2) ** 2 + ((z - 1.6) / 5.6) ** 2) - 1) * 5.4;
  selvaAlrededor(M, 700, libre, [-26, 26, -28, 20], {
    ceibas: 20, palmas: 9, platanos: 22, matas: 40, helechos: 40, techo: 34, frio: 0.5, fondo: 18,
    quita: (x, z) => Math.hypot((x - 9.35) / 2.9, (z - 8.6) / 3.3) < 1,
  });
  ponerEscultura(R, 'ceiba', -2.7, -0.05, -4.6, 1.0, 0.5, { luz: 0.4 });
  ponerEscultura(R, 'monstera', 2.7, 0, -1.9, 1.15, 0.8, { luz: 0.45 });
  ponerEscultura(R, 'heliconia', 3.5, 0, -3.0, 1.0, 2.0, { luz: 0.45 });
  ponerEscultura(R, 'helecho', -2.5, 0, -1.3, 0.95, 1.7, { luz: 0.45 });
  ponerEscultura(R, 'helecho', 1.9, 0, -3.5, 1.1, 0.3, { luz: 0.45 });
  ponerEscultura(R, 'helecho', -3.3, 0, 1.9, 0.8, 4.0, { luz: 0.45 });
  luciernagas(M, 26, [0, 1.8, -2], [11, 3.4, 9], 0.8, 0.22);
  for (const [x, y, z, r] of [[-3, 8, -3.4, 0.28], [2.6, 8, -4.4, -0.22]]) rayo(R, x, y, z, 1.7, 16, '#8fe8d4', 0.13, 0, 0).rotation.z = r;
  // --- la bomba que no lo es: cajón, cable rojo y, en «lights!», la ristra que sale disparada y lo envuelve
  const B = new THREE.Group();
  R.add(B);
  entre(M, B, 55, 126);
  const cj = ponerEscultura(B, 'cajon', CAJON[0], 0, CAJON[2], 1.02, -0.1, { luz: 0.55, brillo: '#2a241c', pulido: 18 });
  // tapa honda: tapa los adornos hasta que salta
  const tp = new THREE.Group();
  tp.position.set(CAJON[0], 0.74, CAJON[2]);
  tp.rotation.y = -0.1;
  B.add(tp);
  ponerEscultura(tp, 'tapacajon', 0, ALTA, 0, 1.05, 0, { luz: 0.55, brillo: '#2a241c', pulido: 18 });
  const tabla = lam('tablaTapa', () => ({ map: tablaTex() }));
  for (const [w, d, x, z] of [[1.6, 0.05, 0, 0.47], [1.6, 0.05, 0, -0.47], [0.05, 0.92, 0.775, 0], [0.05, 0.92, -0.775, 0]]) caja(tp, w, ALTA + 0.06, d, tabla, x, -0.02, z);
  const tL = dice('just');
  const cbl = liana(B, [CAJON[0] - 0.25, 0.7, 0.42], [-0.32, 1.02, 0.36], 0.16, 0.017, '#d8231c');
  const piloto = mesh(new THREE.SphereGeometry(0.045, 16, 12), new THREE.MeshBasicMaterial({ color: '#ff2a1a' }), false);
  piloto.position.set(CAJON[0] + 0.36, 0.92, 0.3);
  piloto.layers.set(NOINK);
  B.add(piloto);
  const hp = halo(B, CAJON[0] + 0.36, 0.92, 0.36, '#ff3a22', 0.9, 0.8);
  const hl = halo(B, CAJON[0], 1.0, -0.6, '#ffd27a', 4.2, 0);
  const T1 = ristra(M, B, [[CAJON[0], 0.6, 0.1], [CAJON[0] - 0.1, 1.5, 0.35], [0.3, 1.9, 0.5], ...enrosca([-0.42, 0, 0.02], 0.52, 1.55, 0.35, 40, 4.2, 0.6)], 0.085, tL + 0.03, 0.42, { talla: 0.27 });
  const T2 = ristra(M, B, [[CAJON[0] + 0.1, 0.6, 0], [CAJON[0] + 0.5, 1.7, 0.1], [1.7, 1.25, -0.2], [2.4, 1.9, -0.9], [2.0, 2.9, -1.4], [0.6, 2.5, -1.2], [-0.9, 3.0, -1.4], [-2.2, 2.3, -1.2]], 0.12, tL + 0.12, 0.4, { talla: 0.34 });
  // --- el enredo del comando (dos mil luces)
  const E = new THREE.Group();
  R.add(E);
  entre(M, E, 548, 584);
  const t2 = dice('lights', 1) - 0.12;
  const T3 = ristra(M, E, [[-1.9, 0.02, 0.9], [-1.2, 0.03, 0.55], // la última vuelta salta del cuello al casco: así no le tapa los ojos, y el cable se va por encima del compañero
    ...enrosca([0, 0, 0.02], 0.5, 0.12, 1.62, 64, 6.4, 2.4).map(([x, y, z]): P3 => [x, y < 1.29 ? y : 1.29 + (y - 1.29) * 2.2, z]), [0.75, 2.2, -0.5], [1.5, 2.12, -0.9], [2.4, 2.75, -1.2]], 0.07, t2, 0.3, { talla: 0.25 });
  const T4 = ristra(M, E, [[-2.5, 2.7, -1.1], [-1.3, 2.35, -0.9], [0, 2.75, -1.1], [1.3, 2.3, -0.9], [2.6, 2.8, -1.3]], 0.13, t2 + 0.12, 0.25, { talla: 0.36 });
  void T3;
  void T4;
  // --- el sensor de cerca, en su tronco, a un lado del rincón
  const S = new THREE.Group();
  S.position.set(SENSOR[0], 0, SENSOR[2]);
  R.add(S);
  const tr = ponerEscultura(S, 'ceiba', 0, -0.6, -0.62, 0.62, 2.0, { luz: 0.45 });
  tr.scale.set(0.62, 1.0, 0.62);
  sensor(M, S, 0, SENSOR[1], 0.12, 0, 1, sg(604));
  ponerEscultura(S, 'monstera', -1.55, -0.3, -1.3, 0.9, 1.0, { luz: 0.45 });
  ponerEscultura(S, 'helecho', 1.65, 0.0, -1.3, 0.8, 2.4, { luz: 0.45 });
  liana(S, [-0.85, 4.4, 0.05], [0.95, 3.2, 0.12], 0.9, 0.05, '#4a5a2a');
  rana(M, S, sg(584), sg(612));
  M.base = { mundo: 0.8, figuras: 0.9 };
  M.anim.push((t) => {
    const u = t - tL;
    const on = suave(u / 0.12);
    tp.position.y = 0.74 + 2.6 * uno(u / 0.55) * (u > 0 ? 1 : 0);
    tp.position.x = CAJON[0] + 1.5 * uno(u / 0.55);
    tp.rotation.set(-3.2 * uno(u / 0.55), -0.1, -5 * uno(u / 0.55));
    const tq = u < 0 ? 0.008 * Math.sin(t * 90) : 0;
    cj.position.x = CAJON[0] + tq;
    if (u < 0) tp.position.x = CAJON[0] + tq;
    cbl.visible = u < 0.02;
    for (const r of [T1, T2]) {
      r.cable.visible = u > 0;
      r.b.visible = u > 0;
    }
    const pip = Math.sin(t * 22) > 0 ? 1 : 0.15;
    piloto.visible = u < 0;
    hp.material.opacity = u < 0 ? 0.9 * pip : 0;
    hl.material.opacity = 0.42 * on * Math.exp(-1.6 * Math.max(0, u)) + 0.12 * on;
    const enredo = t > sg(547.5) && t < sg(583.5);
    const e2 = suave((t - t2) / 0.12);
    const sen = t > sg(583.5) && t < sg(610.5);
    const visto = t > sg(604) ? 1 : 0;
    M.focos = enredo
      ? [{ p: [0.4, 1.7, 2.6], r: 9, color: '#ffc06a', k: 0.25 + 1.0 * e2 }, { p: [-2.2, 1.2, 1.6], r: 7, color: '#ff5fc0', k: 0.6 * e2 }, { p: [2.4, 1.6, 1.4], r: 7, color: '#4ad8ff', k: 0.6 * e2 }]
      : sen
        ? [{ p: [SENSOR[0], SENSOR[1] + 0.1, SENSOR[2] + 1.0], r: 3.2, color: '#ff3a22', k: 0.55 + (Math.sin(t * 13) > 0.1 || visto ? 0.75 : 0) }, { p: [SENSOR[0] - 1.6, SENSOR[1] + 1.4, SENSOR[2] + 1.8], r: 6, color: '#a8f0d0', k: 0.75 }]
        : t < sg(130)
          ? [
              { p: [CAJON[0], 1.15, 1.2], r: 7.5, color: u < 0 ? '#ff3a24' : '#ffc46a', k: u < 0 ? 0.55 + 0.7 * pip : 1.5 * on },
              { p: [-2.2, 1.5, 1.6], r: 7, color: '#ff57b8', k: u < 0 ? 0 : 0.7 * on },
              { p: [2.6, 2.0, 0.8], r: 7.5, color: '#4ad8ff', k: u < 0 ? 0 : 0.75 * on },
            ]
          : [{ p: [1.8, 3.2, 2.8], r: 9, color: '#a8f0d0', k: 0.55 }, { p: [-2.4, 0.9, 2.0], r: 5, color: '#ffb052', k: 0.3 }];
  });
}
export const SENSOR: P3 = [9.4, 1.5, 6.4];

// ------------------------------------------------------------------------------------------------ el sendero de día
/** dónde está cada cartel: sitio, giro y qué foto lleva; el 0 es el del rebelde que se reconoce */
export const CARTELES: { x: number; y: number; z: number; yaw: number; k: number; foto: number }[] = [
  { x: 1.02, y: 1.72, z: -20.55, yaw: -0.1, k: 1.12, foto: 0 },
  { x: -1.75, y: 1.75, z: -1.9, yaw: 0.42, k: 0.95, foto: 1 },
  { x: 2.0, y: 1.95, z: -4.4, yaw: -0.42, k: 1.0, foto: 2 },
  { x: -2.05, y: 1.7, z: -7.0, yaw: 0.4, k: 1.05, foto: 3 },
  { x: 2.15, y: 1.65, z: -9.6, yaw: -0.4, k: 1.05, foto: 4 },
  { x: -2.1, y: 2.0, z: -12.4, yaw: 0.36, k: 1.05, foto: 5 },
  { x: 2.3, y: 2.05, z: -14.6, yaw: -0.36, k: 1.05, foto: 1 },
  { x: -2.4, y: 1.8, z: -17.2, yaw: 0.3, k: 1.05, foto: 2 },
  { x: -1.9, y: 3.6, z: -7.6, yaw: 0.4, k: 0.85, foto: 4 },
  { x: 2.4, y: 3.9, z: -10.2, yaw: -0.4, k: 0.85, foto: 5 },
  { x: -2.5, y: 4.0, z: -17.8, yaw: 0.3, k: 0.9, foto: 3 },
  { x: 3.6, y: 2.0, z: -18.8, yaw: -0.5, k: 0.9, foto: 1 },
  { x: -3.4, y: 1.9, z: -23.2, yaw: 0.35, k: 0.9, foto: 5 },
];
/** matorrales donde se esconden (los ojos parpadean dentro) */
export const MATAS: [number, number, number][] = [[-0.98, -2.4, 0.92], [1.02, -3.0, 0.98], [-0.12, -4.5, 1.0], [1.95, -5.2, 1.1], [-1.9, -5.4, 1.15]];
/** por dónde pasa la mata que anda (el actor va dentro, un poco más atrás) */
export const ANDANTE = { x0: 1.35, x1: 0.42, z: -0.75 };
function sendero(M: Mundo, noche: boolean) {
  const R = M.root;
  suelo(R, HOJAS(true), 120, 4.6, 0, -10, 0);
  // hueco: el claro del tronco y, detrás, el camino que se mete en la selva
  const libre = (x: number, z: number) => {
    const c = Math.hypot(x, (z - 2.2) * 0.8) - 5.2;
    const cam = Math.abs(x - 0.5 * Math.sin(z * 0.22)) - 1.75;
    return z < -1 && z > -25 ? Math.min(c, cam) : Math.min(c, z < 0 ? Math.hypot(x, z + 25) - 1.6 : 99);
  };
  selvaAlrededor(M, 1200, libre, [-26, 26, -46, 24], { ceibas: 24, palmas: 14, platanos: 26, matas: 48, helechos: 56, techo: 52, frio: 0, fondo: 30 });
  // el tronco caído del centro y las matas con ojos
  const antes = new THREE.Group(); // lo que solo está antes de los carteles
  R.add(antes);
  entre(M, antes, 0, 500);
  entre(M, ponerEscultura(antes, 'tronco', 0, 0, 0, 1, 0.06, { luz: 0.5 }), 0, 177);
  siembra(antes, 'matorral', MATAS.map(([x, z, k], i) => ({ x, z, k, yaw: i * 1.7, c: tono(i + 5, 0) })), { luz: 0.45 });
  ojosEnMata(M, antes, MATAS);
  const an = ponerEscultura(antes, 'matorral', 0, 0, ANDANTE.z + 0.3, 0.98, 0.7, { luz: 0.45 });
  entre(M, an, 212, 254);
  M.anim.push((t) => {
    const f = t * 30, u = (f - 212) / 42, paso = f * 0.36;
    an.position.x = ANDANTE.x0 + (ANDANTE.x1 - ANDANTE.x0) * u + 0.03 * Math.sin(paso);
    an.position.y = 0.44 + 0.05 * Math.abs(Math.sin(paso));
    an.rotation.z = 0.07 * Math.sin(paso);
  });
  ojosQueAndan(M, antes, an, 212, 254);
  // hojas borrosas en primer término mientras aparecen los escondidos
  const pt = new THREE.Group();
  antes.add(pt);
  entre(M, pt, 177, 212);
  siembra(pt, 'monsteral', [[-0.66, 1.65, 0.62, 0.4], [0.72, 1.5, 0.66, 2.4]].map(([x, z, k, yaw], i) => ({ x, y: -0.18, z, k, yaw, c: tono(i + 90, 0) })), { luz: 0.5 });
  ponerEscultura(R, 'heliconia', -3.6, 0, -1.6, 1.05, 0.4, { luz: 0.5 });
  ponerEscultura(R, 'heliconia', 3.9, 0, -2.2, 1.0, 2.1, { luz: 0.5 });
  ponerEscultura(R, 'monstera', 4.0, 0, 1.0, 1.1, 0.2, { luz: 0.5 });
  ponerEscultura(R, 'monstera', -4.2, 0, 0.8, 1.05, 2.0, { luz: 0.5 });
  ponerEscultura(R, 'helecho', -2.6, 0, 1.6, 0.8, 1.0, { luz: 0.5 });
  // los troncos de los carteles, a los dos lados del camino
  const P = new THREE.Group();
  R.add(P);
  entre(M, P, 1000, 1400);
  const TR = CARTELES.filter((c) => c.y < 3);
  // giro de cada tronco para que ninguna raíz asome por delante de su cartel (calculado con la malla de la ceiba)
  const GIRO = [5.98, 4.52, 3.62, 4.47, 5.73, 4.37, 3.67, 6.18, 3.57, 4.42];
  for (const [i, c] of TR.entries()) {
    const d = 0.66 * c.k;
    const g = ponerEscultura(R, 'ceibal', c.x - Math.sin(c.yaw) * d, -0.05, c.z - Math.cos(c.yaw) * d, 0.5, GIRO[i], { luz: 0.451 });
    g.scale.set(0.5, 1, 0.5);
    // con el sol tan bajo, la sombra empezaba a 40 cm del tronco y quedaban manchas de luz debajo: que tape la cara de delante
    g.traverse((o) => { const m = (o as THREE.Mesh).material as THREE.Material | undefined; if (m) m.shadowSide = THREE.FrontSide; });
  }
  // sus copas (sin ellas se veía el tronco cortado contra el cielo)
  siembra(R, 'copamini', TR.flatMap((c, i) => Array.from({ length: 6 }, (_, j) => {
    const d = 0.66 * c.k, a = j * 1.26 + i, r = j ? 1.7 + 0.5 * hh(i * 7 + j, 71) : 0;
    return { x: c.x - Math.sin(c.yaw) * d + Math.cos(a) * r, y: 13.1 + (j ? -0.5 : 1.0) + 0.9 * hh(i * 7 + j, 72), z: c.z - Math.cos(c.yaw) * d + Math.sin(a) * r, k: 0.9 + 0.35 * hh(i * 7 + j, 73), c: tono(i * 7 + j, 0.1, 0) };
  })), { luz: 0.4 });
  // «por toda la selva»: fotos de niño tendidas de tronco a tronco, como la ropa
  const F = new THREE.Group();
  R.add(F);
  entre(M, F, 1000, 1135);
  for (const [i, [a, b, cae, n, k]] of ([
    [[-2.0, 3.85, -2.3], [2.27, 3.75, -4.7], 0.62, 6, 1.0],
    [[2.27, 4.5, -4.9], [-2.32, 4.2, -7.5], 0.6, 6, 1.05],
    [[-2.32, 5.6, -7.6], [2.42, 5.3, -10.0], 0.7, 6, 1.15],
    [[2.42, 5.0, -10.3], [-2.34, 4.8, -13.0], 0.7, 6, 1.15],
    [[-2.6, 6.3, -13.0], [2.54, 6.0, -15.2], 0.8, 6, 1.3],
  ] as [P3, P3, number, number, number][]).entries()) tendedero(M, F, a, b, cae, n, k, i);
  CARTELES.forEach((c) => {
    const G = new THREE.Group();
    G.position.set(c.x, c.y, c.z);
    G.rotation.y = c.yaw;
    G.scale.setScalar(c.k);
    P.add(G);
    ponerEscultura(G, 'cartel', 0, 0, 0, 1, 0, { luz: 0.7 });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.84, 1.1), lam('afiche' + c.foto, () => ({ map: afiche(c.foto), emissiveMap: afiche(c.foto), emissive: '#fff2d8', emissiveIntensity: 0.4 })));
    m.position.z = 0.047;
    m.receiveShadow = true;
    G.add(m);
  });
  // rayos de sol entre las copas
  if (!noche)
    for (const [x, z, r, w] of [[-3.2, -3.2, 0.3, 1.5], [0.6, -5.8, 0.22, 2.0], [3.0, -9, 0.3, 1.6], [-1.6, -12.5, 0.2, 2.0], [1.8, -17, 0.26, 2.2], [-3.4, -21, 0.3, 2.0]]) rayo(R, x, 6.4, z, w, 13.6, '#ffeeb0', 0.2, 0, 0).rotation.z = r;
  luciernagas(M, 30, [0, 1.7, -9], [9, 3, 26], noche ? 0.8 : 0.22, 0.2);
  perezoso(M, 0.84, 3.2, -2.2, 0.9, sg(177), sg(500));
  guacamayas(M, [[-3.4, 5.0, -9, 1], [2.6, 5.8, -13, -1]], sg(1086), sg(1140), 1.5, 7, sg(1106)); // antes solo asomaba un trozo de cola detrás de la foto
  M.base = { mundo: noche ? 0.8 : 1, figuras: 1 };
  M.focos = noche ? [{ p: [1.5, 2.6, 2.8], r: 9, color: '#a8f0d0', k: 0.6 }, { p: [-2, 1.0, 1.8], r: 5, color: '#ffb052', k: 0.35 }] : [{ p: [0.4, 2.6, -17.4], r: 6.5, color: '#ffd58a', k: 0.45 }, { p: [0.6, 1.6, -17.6], r: 7.5, color: '#ff9a4a', k: 0 }];
  // al atardecer (los guerrilleros delante del cartel) entra luz naranja baja: el suelo no se queda azul
  if (!noche) M.anim.push((t) => (M.focos[1].k = t >= sg(1135) - 1e-4 && t < sg(1280) ? 0.85 : 0));
}

export function jungla(M: Mundo, v: number, noche: boolean) {
  if (v === 0) claro(M);
  else if (v === 1) rincon(M);
  else sendero(M, noche);
}
void barra;
void glow;
