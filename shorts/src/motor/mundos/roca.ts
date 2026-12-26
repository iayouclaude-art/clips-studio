// Los lugares del vídeo de la roca de Treen (24-12-2026): el acantilado de Cornualles con la roca que se mueve con un dedo (de
// turistas, con las grúas y el gentío a la luz de la tarde, y hoy con su cartel), la calle del pueblo, la cubierta del barco, el
// despacho del almirante y el pub. Lo que se ve de cerca está esculpido (herramientas/figuras_roca.py).
import * as THREE from 'three';
import { NOINK } from '../skill/ink';
import { ctex } from '../skill/paint';
import { untone } from '../skill/shade';
import type { Expr, FrontOpts, Outfit } from '../skill/toon';
import { poseDe } from '../poses';
import { crearPersonaje, type Rasgos } from '../reparto';
import type { Accion } from '../tipos';
import { E, G as GOLPE, di, fin } from '../../videos/roca/tiempos';
import { escultura, esculturas, lamina, ponerEscultura, type OpcEscultura } from '../esculturas';
import type { Mundo } from './base';
import { caja, hh, lam, mesh } from './kit';
import { entre, siembra, type Mata } from './jungla';
import { rebote, suave, uno } from './londres';
import { polvillo } from './sumo';
import { gentio, type Gentio, type Sitio } from './gentio';

const PI = Math.PI;
type P3 = [number, number, number];
const V3 = (p: P3) => new THREE.Vector3(...p);
const ARR = new THREE.Vector3(0, 1, 0);

/** escala de la roca y de su peña, altura del punto de apoyo sobre la hierba y nivel del mar */
export const KR = 1.35, HP = 2.6, MAR = -26;
const GRANITO: OpcEscultura = { luz: 0.5, brillo: '#e8d8c8', pulido: 12 };
export const MADERA: OpcEscultura = { luz: 0.46, brillo: '#4a3626', pulido: 18 };
export const HIERRO: OpcEscultura = { luz: 0.45, propia: 0.05, brillo: '#b8c0d0', pulido: 50 };
export const ORO: OpcEscultura = { luz: 0.5, propia: 0.06, brillo: '#ffe0a0', pulido: 46 };

// ================================================================================================ la roca
/** oscilación que empieza en f0 y se va apagando: amplitud (rad), periodo y duración en cuadros */
const vaiven = (f: number, f0: number, A: number, per: number, dura: number) => (f < f0 ? 0 : A * Math.sin((2 * PI * (f - f0)) / per) * Math.exp(-(f - f0) / dura));
const G5 = PI / 180;
/** la caída: cuadros desde el empujón, sitio del punto de apoyo y giro */
const CAE: [number, number, number, number][] = [
  [0, 0, 0, 0], [5, 0.25, 0.02, -5], [10, 1.4, 0.02, -8], [15, 3.6, -0.15, -20], [19, 5.9, -1.1, -41], [23, 7.55, -2.55, -60], [25, 7.5, -2.4, -57], [28, 7.6, -2.62, -60], [31, 7.6, -2.6, -59.4],
];
const HUNDIDA = CAE[CAE.length - 1];
/** sitio del punto de apoyo (sobre la peña) y giro de la roca en cada cuadro: [x, y, z, rz] */
export function poseRoca(f: number): [number, number, number, number] {
  const e = E as Record<string, number>;
  if (f >= GOLPE.heave && f < E.s17) {
    const d = f - GOLPE.heave;
    let i = 0;
    while (i < CAE.length - 2 && CAE[i + 1][0] <= d) i++;
    const [a, b] = [CAE[i], CAE[i + 1]], u = Math.min(1, (d - a[0]) / (b[0] - a[0]));
    const m = (k: number) => a[k] + (b[k] - a[k]) * u;
    // el oficial empuja con una mano la roca hundida: un temblor y nada
    const n = f > e.s14 ? 0.004 * Math.sin(f * 1.7) * uno((f - e.s14 - 26) / 4) * uno((e.s15 - f) / 6) : 0;
    return [m(1), HP + m(2), 0, m(3) * G5 + n];
  }
  if (f >= E.s17 && f < E.s18) {
    // la suben: se despega, sube torcida, se endereza en el aire y encaja con un golpe seco
    const [s0, s1] = GOLPE.sube;
    const u = suave(uno((f - s0) / (s1 - s0 - 7))), v = uno((f - (s1 - 7)) / 7);
    const x = HUNDIDA[1] * (1 - suave(uno((u - 0.3) / 0.7))), alto = 2.2 * Math.sin(PI * Math.min(1, u * 0.86)) ** 0.8;
    const y = HP + HUNDIDA[2] * (1 - suave(uno(u / 0.5))) + alto * (1 - v * v);
    return [x, y, 0, HUNDIDA[3] * G5 * (1 - suave(uno((u - 0.12) / 0.72))) + 0.03 * Math.sin(f * 0.35) * (1 - v) * u + vaiven(f, s1, 0.035, 13, 9)];
  }
  let r = 0;
  if (f < E.s03) {
    // la abuela empuja hacia la izquierda: baja ese lado, y de vuelta levanta al forzudo del suelo
    const g = GOLPE.abuelaEmpuja, c = E.s01c, m = E.s02;
    if (f < c) r += f < g ? 0 : 0.105 * Math.sin((PI * (f - g)) / (c - g));
    else if (f < m) r -= 0.17 * Math.sin((PI * (f - c + 3)) / (m - c + 5));
    r += vaiven(f, GOLPE.toro, -0.13, 36, 40);
  } else if (f >= E.s03 && f < E.s04) r = 0.06 * Math.sin((2 * PI * (f - E.s03)) / 56);
  else if (f >= E.s04 && f < E.s06) r = 0.075 * Math.sin((2 * PI * (f - E.s04)) / 52);
  else if (f >= E.s07 && f < GOLPE.heave) {
    // a la una, a las dos…: la levantan un poco por la izquierda y vuelve
    const p = (f0: number, A: number) => (f < f0 ? 0 : -A * Math.sin(PI * uno((f - f0) / 15)));
    r = p(di('one', 1), 0.03) + p(di('two'), 0.06);
  } else if (f >= E.s18 && f < E.s19) r = 0.016 * Math.sin((2 * PI * (f - E.s18 - 26)) / 40) * uno((f - E.s18 - 26) / 8);
  else if (f >= GOLPE.empuja) r = 0.07 * (1 - Math.cos((2 * PI * (f - GOLPE.empuja)) / 58)) * 0.8;
  return [0, HP, 0, r];
}
/** un punto de la roca (en metros, sin escalar) en el mundo, en el cuadro f */
export const enRoca = (f: number, p: P3): P3 => {
  const [x, y, z, r] = poseRoca(f), c = Math.cos(r), s = Math.sin(r);
  return [x + KR * (p[0] * c - p[1] * s), y + KR * (p[0] * s + p[1] * c), z + KR * p[2]];
};

// ================================================================================================ el mar
const MAR_FS = `uniform float uT; uniform vec3 uCerca, uMedio, uLejos, uEspuma, uSol; uniform vec2 uDir; varying vec3 vP;
float h2( vec2 p ){ p = fract( p * vec2( 123.34, 456.21 ) ); p += dot( p, p + 45.32 ); return fract( p.x * p.y ); }
float n2( vec2 p ){ vec2 i = floor( p ), f = fract( p ); f = f * f * ( 3.0 - 2.0 * f );
  return mix( mix( h2( i ), h2( i + vec2( 1.0, 0.0 ) ), f.x ), mix( h2( i + vec2( 0.0, 1.0 ) ), h2( i + vec2( 1.0, 1.0 ) ), f.x ), f.y ); }
vec2 ondas( vec2 q ){ q.y += 0.35 * sin( q.x * 1.3 + uT * 0.7 ); float a = n2( q ) * 0.62 + n2( q * 2.17 + vec2( 3.7, uT * 0.35 ) ) * 0.38, w = fwidth( a ) + 0.02;
  return vec2( smoothstep( 0.69 - w, 0.69 + w, a ), 1.0 - smoothstep( 0.36 - w, 0.36 + w, a ) ); }
void main(){
  vec3 d = vP - cameraPosition; float D = length( d ), el = degrees( atan( abs( d.y ), length( d.xz ) ) );
  vec3 c = mix( uLejos, uMedio, smoothstep( 0.6, 5.0, el ) ); c = mix( c, uCerca, smoothstep( 5.0, 24.0, el ) );
  float l = log2( max( D, 1.0 ) / 24.0 ), i0 = floor( l ), k = smoothstep( 0.15, 0.85, fract( l ) );
  vec2 p = vec2( vP.x * 0.11, ( vP.z + uT * 1.1 ) * 0.34 );
  vec2 o = mix( ondas( p / exp2( i0 ) + i0 * 17.3 ), ondas( p / exp2( i0 + 1.0 ) + ( i0 + 1.0 ) * 17.3 ), k );
  float lejos = smoothstep( 0.4, 3.0, el );
  c = mix( c, uEspuma, o.x * ( 0.25 + 0.65 * lejos ) ); c *= 1.0 - 0.16 * o.y * lejos;
  // el camino de luz del sol sobre el agua
  float s = pow( max( 0.0, dot( normalize( d.xz ), uDir ) ), 60.0 );
  c = mix( c, uSol, s * ( 0.18 + 0.7 * o.x ) );
  gl_FragColor = vec4( c, 1.0 );
}`;
export function mar(M: Mundo, R: THREE.Object3D, c: { cerca: string; medio: string; lejos: string; espuma: string; sol: string; dir: [number, number] }) {
  const u = (h: string) => ({ value: untone(h) });
  const U = { uT: { value: 0 }, uCerca: u(c.cerca), uMedio: u(c.medio), uLejos: u(c.lejos), uEspuma: u(c.espuma), uSol: u(c.sol), uDir: { value: new THREE.Vector2(...c.dir).normalize() } };
  const m = new THREE.Mesh(
    // en trozos: con solo dos triángulos gigantes, desde algún punto uno se pierde al recortarlo y el mar sale blanco un cuadro
    new THREE.PlaneGeometry(2600, 1600, 20, 24).rotateX(-PI / 2),
    new THREE.ShaderMaterial({ uniforms: U, vertexShader: 'varying vec3 vP; void main(){ vP = ( modelMatrix * vec4( position, 1.0 ) ).xyz; gl_Position = projectionMatrix * viewMatrix * vec4( vP, 1.0 ); }', fragmentShader: MAR_FS }),
  );
  m.position.set(0, MAR, -780);
  m.layers.set(NOINK);
  R.add(m);
  M.anim.push((t) => (U.uT.value = t));
}

// ================================================================================================ la tierra
/** borde del acantilado (z) en cada x: pegado a la peña en el centro, más adentro a los lados */
const borde = (x: number) => -1.6 - 11 * suave(uno((Math.abs(x - 6) - 13) / 12)) - 2.2 * Math.sin(x * 0.19 + 1) * uno((Math.abs(x - 6) - 12) / 8);
/** altura de la hierba */
export const suelo = (x: number, z: number) => {
  const l = Math.abs(x - 4);
  let y = 0.16 * Math.sin(x * 0.33 + 1.3) * Math.sin(z * 0.27) * uno((l - 8) / 8);
  y += 9.5 * suave(uno((l - 17) / 30)) * (1 - 0.55 * suave(uno((z - 24) / 30))) + 2.8 * suave(uno((z - 16) / 26));
  // tierra adentro sube en lomas
  y += 13 * suave(uno((z - 40) / 88)) + 1.6 * Math.sin(x * 0.052 + 1) * Math.sin(z * 0.047) * suave(uno((z - 34) / 40));
  // la grieta donde se encaja la roca y el barranco que baja al mar
  y -= 3.4 * Math.exp(-(((x - 9.2) / 2.6) ** 2)) * suave(uno((6.2 - z) / 3.4));
  y -= 30 * suave(uno((borde(x) - z) / 7));
  return y;
};
/** manchas suaves de otro tono (vértice a vértice) sobre una talla plana */
function tonos(m: THREE.Mesh, f: (x: number, z: number) => P3) {
  const p = m.geometry.attributes.position, c = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) c.set(f(p.getX(i), p.getZ(i)), i * 3);
  m.geometry.setAttribute('color', new THREE.BufferAttribute(c, 3));
  const a = m.material as THREE.MeshLambertMaterial, b = a.clone();
  b.onBeforeCompile = a.onBeforeCompile;
  b.customProgramCacheKey = () => a.customProgramCacheKey() + 'T';
  b.vertexColors = true;
  m.material = b;
}
const mancha = (x: number, z: number, a: number, s: number) => Math.sin(x * a + 1.7 * Math.sin(z * a * 0.73 + s) + s) * Math.sin(z * a * 1.21 + 1.4 * Math.sin(x * a * 0.61 + 2 * s));
/** el color de la pradera: hierba seca, helechos, calvas claras y sombra al pie de las peñas */
const pradera = (x: number, z: number): P3 => {
  const c: P3 = [1, 1, 1];
  const mez = (q: P3, k: number) => { for (let i = 0; i < 3; i++) c[i] *= 1 + (q[i] - 1) * k; };
  mez([1.42, 1.06, 0.62], suave(uno((mancha(x, z, 0.16, 0.7) - 0.18) / 0.4)));
  mez([0.6, 0.8, 0.78], suave(uno((mancha(x, z, 0.21, 2.9) - 0.3) / 0.35)));
  mez([1.12, 1.16, 0.9], suave(uno((mancha(x, z, 0.4, 4.4) - 0.25) / 0.4)));
  mez([0.62, 0.66, 0.74], suave(uno(1 - Math.max(Math.abs(x) - 6.4, z - 4.3, 0) / 1.6)));
  if (z > 46) {
    // bancales de tierra adentro: cada campo, de un verde
    const u = Math.floor((x + 0.35 * z) / 17), w = Math.floor((z - 0.2 * x) / 15), q = hh(u * 31 + w * 7, 3);
    mez(q < 0.3 ? [1.5, 1.1, 0.55] : q < 0.55 ? [0.72, 0.86, 0.7] : q < 0.8 ? [1.12, 1.1, 0.85] : [0.9, 1.0, 0.95], suave(uno((z - 46) / 10)));
  }
  return c;
};
function tierra(R: THREE.Object3D, o: OpcEscultura) {
  tonos(lamina(R, 'cespedr', [-75, 84], [-42, 16], 212, 96, (u, w) => [u, suelo(u, -w), -w], o), pradera);
  tonos(lamina(R, 'cespedr', [-135, 144], [-168, -42], 124, 70, (u, w) => [u, suelo(u, -w) - 0.0, -w], o), pradera);
}

/** el camino: viene del pueblo por las lomas, pasa junto al puesto y acaba al pie de la escalera */
const CAMINO = new THREE.CatmullRomCurve3(
  ([[-9.95, 1.5], [-11.6, 2.3], [-12.7, 4.6], [-12.2, 8.0], [-9.6, 11.4], [-6.2, 14.6], [-3.4, 18.6], [-3.6, 24], [-7.5, 30], [-12.5, 37], [-13, 46], [-7, 56], [2, 66], [7, 78], [3, 92], [-6, 106], [-9, 122], [-4, 140]] as [number, number][]).map(([x, z]) => new THREE.Vector3(x, 0, z)),
  false, 'centripetal',
);
const LARGO = CAMINO.getLength();
/** punto del camino a `s` metros de la escalera, desplazado `w` a un lado */
export const enCamino = (s: number, w = 0): P3 => {
  const u = uno(s / LARGO), p = CAMINO.getPointAt(u), d = CAMINO.getTangentAt(u);
  const x = p.x + d.z * w, z = p.z - d.x * w;
  return [x, suelo(x, z), z];
};
function camino(R: THREE.Object3D, o: OpcEscultura) {
  // el ancho va de lado a lado (v) y el largo, a lo largo (u); los bordes se hunden en la hierba
  lamina(R, 'sendero', [0, LARGO], [0, 2.4], 420, 6, (u, v) => {
    const w = 1.2 - v, p = enCamino(u, w * 1.12);
    return [p[0], p[1] + 0.055 - 0.09 * Math.abs(w / 1.2) ** 3, p[2]];
  }, o);
}
/** matas de tojo en flor y piedras sueltas, fuera de `libre` */
function matas(R: THREE.Object3D, n: number, sem: number, libre: (x: number, z: number) => boolean, zona: [number, number, number, number], tinte?: string) {
  const L: { x: number; y: number; z: number; k: number; yaw: number; c: THREE.Color }[] = [];
  for (let i = 0; i < n * 12 && L.length < n; i++) {
    const x = zona[0] + (zona[1] - zona[0]) * hh(i, sem), z = zona[2] + (zona[3] - zona[2]) * hh(i, sem + 1);
    if (!libre(x, z) || z < borde(x) + 0.6) continue;
    const k = 0.8 + 0.9 * hh(i, sem + 2), v = 0.86 + 0.24 * hh(i, sem + 3);
    if (L.some((q) => Math.hypot(q.x - x, q.z - z) < 0.75 * (q.k + k))) continue;
    L.push({ x, y: suelo(x, z) - 0.05, z, k, yaw: 6.28 * hh(i, sem + 4), c: new THREE.Color(v, v, v * 0.96) });
  }
  siembra(R, 'tojo', L, { luz: 0.5, ...(tinte ? { tinte } : {}) });
}
/** la pradera de cerca: matojos de hierba, clavellinas y margaritas, y peñas medio enterradas */
function praderio(R: THREE.Object3D, libre: (x: number, z: number) => boolean, tinte?: string) {
  const o: OpcEscultura = { luz: 0.5, ...(tinte ? { tinte } : {}) };
  const reparte = (n: number, sem: number, zona: [number, number, number, number], sep: number, k: [number, number], hunde = 0.03) => {
    const L: Mata[] = [];
    for (let i = 0; i < n * 14 && L.length < n; i++) {
      const x = zona[0] + (zona[1] - zona[0]) * hh(i, sem), z = zona[2] + (zona[3] - zona[2]) * hh(i, sem + 1);
      if (!libre(x, z) || z < borde(x) + 0.5 || L.some((q) => Math.hypot(q.x - x, q.z - z) < sep)) continue;
      const v = 0.86 + 0.26 * hh(i, sem + 3), e = k[0] + (k[1] - k[0]) * hh(i, sem + 2);
      L.push({ x, y: suelo(x, z) - hunde * e, z, k: e, yaw: 6.28 * hh(i, sem + 4), c: new THREE.Color(v, v, v * 0.96) });
    }
    return L;
  };
  siembra(R, 'mechonr', reparte(420, 71, [-24, 30, -6, 27], 0.42, [0.8, 1.6]), o);
  siembra(R, 'florecr', reparte(150, 81, [-20, 26, -4, 24], 0.7, [0.8, 1.35]), o);
  siembra(R, 'penar', reparte(20, 95, [-30, 38, -4, 34], 2.4, [0.5, 1.5], 0.12).filter((q) => (Math.abs(q.x - 1) > 7.5 || q.z > 24) && !(q.x > 7 && q.x < 11 && q.z > 0 && q.z < 8)), { ...GRANITO, ...(tinte ? { tinte } : {}) });
}
/** setos de piedra y zarza entre los bancales, y el pueblo con la torre de su iglesia en lo alto */
function tierraAdentro(R: THREE.Object3D, tinte = '#ffffff') {
  const T = new THREE.Color(tinte);
  const L: P3[] = [];
  for (let i = -7; i <= 8; i++) for (let j = 3; j <= 9; j++) {
    // los mismos lindes que pinta `pradera`: x + 0.35 z = 17 i, z - 0.2 x = 15 j
    const cruce = (a: number, b: number): [number, number] => { const x = (17 * a - 0.35 * 15 * b) / 1.07; return [x, 15 * b + 0.2 * x]; };
    for (const [a, b] of [[cruce(i, j), cruce(i + 1, j)], [cruce(i, j), cruce(i, j + 1)]] as [[number, number], [number, number]][]) {
      const n = Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 1.25);
      for (let k = 0; k < n; k++) {
        const x = a[0] + ((b[0] - a[0]) * (k + 0.5)) / n, z = a[1] + ((b[1] - a[1]) * (k + 0.5)) / n;
        if (z < 49 || z > 142 || Math.abs(x) > 95) continue;
        L.push([x, suelo(x, z), z]);
      }
    }
  }
  const cerca = (x: number, z: number) => { for (let k = 0; k <= 60; k++) { const p = CAMINO.getPoint(k / 60); if (Math.hypot(p.x - x, p.z - z) < 2.6) return true; } return false; };
  const S = L.filter(([x, , z]) => !cerca(x, z));
  const g = new THREE.IcosahedronGeometry(1, 2);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const a = p.getX(i), b = p.getY(i), c = p.getZ(i), k = 1 + 0.16 * Math.sin(a * 5 + 1) * Math.sin(b * 6) * Math.sin(c * 5 + 2); p.setXYZ(i, a * k, b * k, c * k); }
  g.computeVertexNormals();
  const m = new THREE.InstancedMesh(g, lam('setoR', () => ({ color: '#ffffff' })), S.length);
  const M4 = new THREE.Matrix4(), q = new THREE.Quaternion();
  S.forEach(([x, y, z], i) => {
    const k = 0.85 + 0.4 * hh(i, 3);
    m.setMatrixAt(i, M4.compose(new THREE.Vector3(x, y + 0.25, z), q.setFromAxisAngle(ARR, 6.28 * hh(i, 4)), new THREE.Vector3(0.95 * k, 0.8 * k, 0.95 * k)));
    m.setColorAt(i, new THREE.Color(hh(i, 5) < 0.2 ? '#9a94a0' : hh(i, 6) < 0.4 ? '#4f8a34' : '#3a7230').multiply(T));
  });
  m.castShadow = true;
  m.frustumCulled = false;
  R.add(m);
  // el pueblo
  const o: OpcEscultura = { luz: 0.55, tinte };
  for (const [x, z, yaw, k] of [[-24, 104, 2.9, 1.0], [-12, 112, 3.3, 1.1], [12, 100, -2.9, 1.05], [22, 110, 3.0, 1.1], [34, 101, 2.75, 1.0], [2, 124, 3.15, 1.15], [-36, 114, 2.8, 1.05]] as [number, number, number, number][]) casita(R, x, suelo(x, z) - 0.2, z, yaw, k, o);
  torreIglesia(R, 8, suelo(8, 118) - 0.4, 118, tinte);
}
/** casa del pueblo con volumen: fachada y tejado de la talla, hastiales y trasera de piedra (la fachada mira a +z) */
export function casita(R: THREE.Object3D, x: number, y: number, z: number, yaw: number, k: number, o: OpcEscultura, u0 = 0, ancho = 8) {
  const G = new THREE.Group();
  const H = 4.02, F = 2.5, C = 1.95; // alto del muro, fondo hasta la cumbrera y alto del tejado
  lamina(G, 'casasg', [u0, u0 + ancho], [0, H], 1, 1, (u, v) => [u - u0 - ancho / 2, v, F], { ...o, sombra: true });
  lamina(G, 'casasg', [u0, u0 + ancho], [H, 5.6], 1, 1, (u, v) => { const w = (v - H) / (5.6 - H); return [u - u0 - ancho / 2, H - 0.10 + (C + 0.1) * w, F + 0.22 - (F + 0.22) * w]; }, { ...o, sombra: true });
  lamina(G, 'casasg', [u0, u0 + ancho], [H, 5.6], 1, 1, (u, v) => { const w = (v - H) / (5.6 - H); return [ancho / 2 - (u - u0), H - 0.10 + (C + 0.1) * w, -F - 0.22 + (F + 0.22) * w]; }, { ...o, sombra: true });
  const s = new THREE.Shape([new THREE.Vector2(-F, 0), new THREE.Vector2(F, 0), new THREE.Vector2(F, H), new THREE.Vector2(0, H + C - 0.04), new THREE.Vector2(-F, H)]);
  const piedra = lam('hastialR' + (o.tinte ?? ''), () => ({ color: new THREE.Color('#a29cA6').multiply(new THREE.Color(o.tinte ?? '#ffffff')), side: THREE.DoubleSide }));
  for (const l of [-1, 1]) {
    const h = mesh(new THREE.ShapeGeometry(s), piedra);
    h.rotation.y = PI / 2;
    h.position.x = l * (ancho / 2 - 0.02);
    G.add(h);
    // chimenea con su caperuza
    caja(G, 0.62, 1.5, 0.62, piedra, l * (ancho / 2 - 0.55), H + C - 0.5, 0);
    caja(G, 0.76, 0.14, 0.76, lam('capeR', () => ({ color: '#5a5462' })), l * (ancho / 2 - 0.55), H + C + 0.96, 0);
  }
  G.position.set(x, y, z);
  G.rotation.y = yaw;
  G.scale.setScalar(k);
  R.add(G);
  return G;
}
export function torreIglesia(R: THREE.Object3D, x: number, y: number, z: number, tinte: string) {
  const T = new THREE.Color(tinte);
  const p = lam('torreR' + tinte, () => ({ color: new THREE.Color('#b4aeb4').multiply(T) })), q = lam('torreR2' + tinte, () => ({ color: new THREE.Color('#8f8996').multiply(T) })), n = lam('torreR3', () => ({ color: '#2a2438' }));
  caja(R, 5.2, 15, 5.2, p, x, y, z);
  for (const h of [5, 10, 14.6]) caja(R, 5.6, 0.45, 5.6, q, x, y + h, z);
  for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { caja(R, 0.9, 2.4, 0.9, q, x + a * 2.4, y + 15, z + b * 2.4); }
  for (const a of [-1, 0, 1]) for (const b of [-1, 1]) caja(R, 0.95, 0.9, 0.5, p, x + a * 1.5, y + 15, z + b * 2.5);
  caja(R, 1.2, 2.6, 0.3, n, x, y + 10.9, z - 2.55);
  caja(R, 7, 6, 15, p, x + 9.5, y, z);
}
/** la costa: dos cabos de granito a cada lado, islotes que salen del mar y peñas al borde de la hierba */
function costa(R: THREE.Object3D, tinte?: string) {
  const o: OpcEscultura = { luz: 0.5, ...(tinte ? { tinte } : {}) };
  // la cara buena del cabo mira hacia nosotros y la punta, mar adentro; los de la derecha son el mismo, en espejo
  for (const [x, z, k, yaw, s] of [[-62, -58, 6.4, 1.42, 1], [-118, -190, 9.5, 1.15, 1], [66, -64, 6.0, -1.5, -1], [112, -170, 8.6, -1.2, -1]] as [number, number, number, number, number][]) {
    const c = ponerEscultura(R, 'cabor', x, MAR, z, k, yaw, { ...o, sombra: false });
    c.scale.x = k * s;
  }
  siembra(R, 'farallon', ([[-30, -86, 2.3, -0.2], [27, -104, 2.0, 0.2], [-52, -170, 3.0, 0.1], [10, -230, 2.8, 0]] as [number, number, number, number][]).map(([x, z, k, yaw]) => ({ x, y: MAR - 0.6, z, k, yaw })), o);
  const L: Mata[] = [];
  for (let i = 0; i < 26; i++) {
    const x = i < 13 ? -11 - 4.6 * i + 2 * hh(i, 51) : 20 + 4.6 * (i - 13) + 2 * hh(i, 51), k = 1.1 + 1.7 * hh(i, 52), v = 0.9 + 0.14 * hh(i, 53);
    const z = borde(x) - 0.6 + 1.6 * hh(i, 54);
    L.push({ x, y: suelo(x, z) - 0.1 * k, z, k, ky: 0.8 + 0.5 * hh(i, 55), yaw: 6.28 * hh(i, 56), c: new THREE.Color(v, v, v) });
  }
  siembra(R, 'penar', L, { ...GRANITO, ...(tinte ? { tinte } : {}) });
}
/** ovejas pastando por las lomas */
function ovejas(R: THREE.Object3D, tinte?: string) {
  const L: Mata[] = [];
  for (const [cx, cz, n] of [[-22, 34, 7], [14, 40, 9], [-30, 62, 8], [24, 66, 8], [-18, 84, 6], [16, 88, 6]] as [number, number, number][])
    for (let i = 0; i < n; i++) {
      const x = cx + 13 * (hh(i, cz) - 0.5), z = cz + 9 * (hh(i, cz + 1) - 0.5);
      if (L.some((q) => Math.hypot(q.x - x, q.z - z) < 1.6)) continue;
      const v = 0.94 + 0.08 * hh(i, cz + 2);
      L.push({ x, y: suelo(x, z) - 0.02, z, k: 1.0 + 0.35 * hh(i, cz + 3), yaw: 6.28 * hh(i, cz + 4), c: new THREE.Color(v, v, v) });
    }
  siembra(R, 'ovejar', L, { luz: 0.6, ...(tinte ? { tinte } : {}) });
}

// ================================================================================================ las gaviotas
const GAVIOTA = () =>
  ctex('gaviota', 512, 256, (g) => {
    const T = '#241726';
    g.lineJoin = g.lineCap = 'round';
    const ala = (s: number) => {
      g.beginPath();
      g.moveTo(256, 150);
      g.bezierCurveTo(256 + s * 50, 70, 256 + s * 120, 48, 256 + s * 232, 92);
      g.bezierCurveTo(256 + s * 150, 96, 256 + s * 90, 130, 256 + s * 30, 182);
      g.closePath();
    };
    for (const s of [-1, 1]) {
      ala(s);
      g.lineWidth = 20; g.strokeStyle = T; g.stroke();
      g.fillStyle = '#f6f4f8'; g.fill();
      g.save(); ala(s); g.clip();
      g.fillStyle = '#9aa2b8'; g.beginPath(); g.moveTo(256, 178); g.quadraticCurveTo(256 + s * 100, 96, 256 + s * 236, 108); g.lineTo(256 + s * 236, 190); g.lineTo(256, 200); g.fill();
      g.fillStyle = T; g.beginPath(); g.arc(256 + s * 232, 92, 30, 0, 7); g.fill();
      g.restore();
    }
    g.beginPath(); g.ellipse(256, 170, 34, 46, 0, 0, 7); g.lineWidth = 18; g.strokeStyle = T; g.stroke(); g.fillStyle = '#ffffff'; g.fill();
    g.beginPath(); g.moveTo(244, 206); g.lineTo(268, 206); g.lineTo(256, 236); g.closePath(); g.fillStyle = '#ffb01e'; g.fill(); g.lineWidth = 7; g.stroke();
    g.fillStyle = T; g.beginPath(); g.arc(243, 184, 5, 0, 7); g.arc(269, 184, 5, 0, 7); g.fill();
  });
export function gaviotas(M: Mundo, R: THREE.Object3D, n: number, zona: P3, sem = 1) {
  const mat = new THREE.MeshBasicMaterial({ map: GAVIOTA(), alphaTest: 0.5, side: THREE.DoubleSide, color: new THREE.Color(0.94, 0.94, 0.96) });
  for (let i = 0; i < n; i++) {
    const q = new THREE.Mesh(new THREE.PlaneGeometry(2, 1), mat);
    q.layers.set(NOINK);
    R.add(q);
    const r = 5 + 9 * hh(i, sem), w = (0.22 + 0.2 * hh(i, sem + 1)) * (i % 2 ? 1 : -1), a0 = 6.28 * hh(i, sem + 2), k = 0.8 + 0.5 * hh(i, sem + 3), y = zona[1] + 5 * (hh(i, sem + 4) - 0.5), x0 = zona[0] + 26 * (hh(i, sem + 5) - 0.5);
    M.anim.push((t, cam) => {
      const a = a0 + w * t;
      q.position.set(x0 + r * Math.cos(a), y + 0.5 * Math.sin(t * 0.9 + i), zona[2] + r * Math.sin(a));
      q.quaternion.copy(cam.quaternion);
      q.rotateZ(0.25 * Math.sin(t * 0.8 + i * 2));
      // planea y, de vez en cuando, bate las alas
      const b = Math.max(0, Math.sin(t * 0.7 + i * 1.9));
      q.scale.set(k, k * (1 + 0.55 * b * Math.sin(t * 11 + i)), 1);
    });
  }
}

/** una gaviota que baja planeando, se posa en `en(f)` en el cuadro f0 y se ríe a sacudidas desde f1; se ve entre `a` y `b` */
export function posada(M: Mundo, R: THREE.Object3D, a: number, b: number, f0: number, f1: number, en: (f: number) => P3, k = 1, yaw = 0, desde: P3 = [1.6, 1.5, 0.4]) {
  const G = ponerEscultura(R, 'gaviotar', 0, 0, 0, k, yaw, { luz: 0.55 });
  const V = new THREE.Mesh(new THREE.PlaneGeometry(2, 1), new THREE.MeshBasicMaterial({ map: GAVIOTA(), alphaTest: 0.5, side: THREE.DoubleSide, color: new THREE.Color(0.94, 0.94, 0.96) }));
  V.layers.set(NOINK);
  R.add(V);
  M.anim.push((t, cam) => {
    const f = t * 30, ve = f >= a && f < b, p = en(f), d = f - f0;
    G.visible = ve && d >= 0;
    V.visible = ve && d < 0 && d > -16;
    if (V.visible) {
      const u = 1 + d / 16, w = (1 - u) ** 1.4;
      V.position.set(p[0] + desde[0] * w, p[1] + 0.26 * k + desde[1] * w, p[2] + desde[2] * w);
      V.quaternion.copy(cam.quaternion);
      V.rotateZ(0.35 * (1 - u));
      V.scale.set(0.62 * k, 0.62 * k * (1 + 0.6 * Math.sin(f * 1.6)), 1);
    }
    if (G.visible) {
      const as = Math.exp(-d / 4) * Math.cos(d * 1.1), h = f >= f1 ? Math.abs(Math.sin((f - f1) * 0.62)) : 0;
      G.position.set(p[0], p[1], p[2]);
      G.scale.set(k * (1 + 0.12 * as), k * (1 - 0.2 * as + 0.05 * h), k * (1 + 0.12 * as));
      G.rotation.z = 0.05 + 0.16 * h;
    }
  });
}

// ================================================================================================ cuerdas y cadenas
const SOGA = () =>
  ctex('sogaR', 64, 64, (g) => {
    g.fillStyle = '#c89a52'; g.fillRect(0, 0, 64, 64);
    for (let k = -1; k < 3; k++) {
      const y = k * 32;
      g.beginPath(); g.moveTo(0, y + 26); g.lineTo(64, y - 6); g.lineTo(64, y + 4); g.lineTo(0, y + 36); g.closePath(); g.fillStyle = '#7a5020'; g.fill();
      g.beginPath(); g.moveTo(0, y + 8); g.lineTo(64, y - 24); g.lineTo(64, y - 16); g.lineTo(0, y + 16); g.closePath(); g.fillStyle = '#f0cf8a'; g.fill();
    }
  });
const sogaMat = () => lam('sogaRm', () => { const m = SOGA().clone(); m.wrapS = m.wrapT = THREE.RepeatWrapping; m.needsUpdate = true; return { map: m }; });
/** cuerda por varios puntos, con lo que cuelga entre cada dos (m) */
export function cuerda(R: THREE.Object3D, pts: P3[], r = 0.035, cae = 0) {
  const Q: THREE.Vector3[] = [];
  for (let i = 0; i < pts.length - 1; i++) for (let k = 0; k < 8; k++) { const u = k / 8, p = V3(pts[i]).lerp(V3(pts[i + 1]), u); p.y -= cae * 4 * u * (1 - u); Q.push(p); }
  Q.push(V3(pts[pts.length - 1]));
  const c = new THREE.CatmullRomCurve3(Q, false, 'centripetal'), L = c.getLength();
  const g = new THREE.TubeGeometry(c, Math.max(8, Q.length * 2), r, 7);
  const uv = g.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getY(i), (uv.getX(i) * L) / (r * 8));
  const m = mesh(g, sogaMat());
  R.add(m);
  return m;
}
/** cuerda que cambia de largo: se coloca en cada cuadro entre dos puntos */
export function cuerdaViva(R: THREE.Object3D, r = 0.03, vueltas = 24) {
  const g = new THREE.CylinderGeometry(r, r, 1, 7, 1);
  const uv = g.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setY(i, uv.getY(i) * vueltas);
  const m = mesh(g, sogaMat());
  m.frustumCulled = false;
  R.add(m);
  const d = new THREE.Vector3();
  return (a: THREE.Vector3, b: THREE.Vector3, ve = true) => {
    m.visible = ve;
    d.subVectors(b, a);
    m.position.copy(a).addScaledVector(d, 0.5);
    m.scale.set(1, Math.max(0.01, d.length()), 1);
    m.quaternion.setFromUnitVectors(ARR, d.normalize());
  };
}
const ESLABON = (r: number) => new THREE.TorusGeometry(r, r * 0.34, 8, 16).scale(1.3, 0.86, 1);
const acero = () => lam('cadenaR', () => ({ color: '#9aa2b8' }));
/** cadena por una curva (cerrada o no); devuelve la que enseña solo los eslabones entre dos fracciones */
export function cadena(R: THREE.Object3D, pts: P3[], r = 0.06, cerrada = false) {
  const c = new THREE.CatmullRomCurve3(pts.map(V3), cerrada, 'centripetal');
  const n = Math.round(c.getLength() / (r * 1.75));
  const m = new THREE.InstancedMesh(ESLABON(r), acero(), n);
  m.castShadow = m.receiveShadow = true;
  m.frustumCulled = false;
  R.add(m);
  const X = new THREE.Vector3(1, 0, 0), q = new THREE.Quaternion(), g = new THREE.Quaternion(), M4 = new THREE.Matrix4(), p = new THREE.Vector3(), t = new THREE.Vector3(), si = new THREE.Vector3(1, 1, 1), no = new THREE.Vector3(0, 0, 0);
  const pon = (a: number, b: number) => {
    m.visible = b > a;
    for (let i = 0; i < n; i++) {
      const u = (i + 0.5) / n;
      c.getPointAt(u, p);
      c.getTangentAt(u, t);
      q.setFromUnitVectors(X, t).multiply(g.setFromAxisAngle(X, i % 2 ? PI / 2 : 0.15));
      m.setMatrixAt(i, M4.compose(p, q, u >= a && u <= b ? si : no));
    }
    m.instanceMatrix.needsUpdate = true;
  };
  pon(0, 1);
  return pon;
}
/** cadena tirante entre dos puntos que se mueven */
function cadenaViva(R: THREE.Object3D, r: number, max: number) {
  const n = Math.ceil(max / (r * 1.75));
  const m = new THREE.InstancedMesh(ESLABON(r), acero(), n);
  m.castShadow = true;
  m.frustumCulled = false;
  R.add(m);
  const X = new THREE.Vector3(1, 0, 0), q = new THREE.Quaternion(), g = new THREE.Quaternion(), M4 = new THREE.Matrix4(), p = new THREE.Vector3(), d = new THREE.Vector3(), si = new THREE.Vector3(1, 1, 1), no = new THREE.Vector3(0, 0, 0);
  return (a: THREE.Vector3, b: THREE.Vector3, ve = true) => {
    m.visible = ve;
    d.subVectors(b, a);
    const L = d.length();
    d.normalize();
    q.setFromUnitVectors(X, d);
    for (let i = 0; i < n; i++) {
      const s = (i + 0.5) * r * 1.75;
      p.copy(a).addScaledVector(d, s);
      m.setMatrixAt(i, M4.compose(p, g.setFromAxisAngle(d, i % 2 ? PI / 2 : 0.15).multiply(q), s < L ? si : no));
    }
    m.instanceMatrix.needsUpdate = true;
  };
}

// ================================================================================================ grúas y cabrestantes
/** lazos de cadena pegados a la roca (metros de la figura, medidos con su distancia): dos por encima y la cintura */
const LAZO1: P3[] = [[-1.15, 1.549, -1.62], [-1.15, 1.05, -1.47], [-1.15, 0.554, -1.266], [-1.15, 0.318, -0.868], [-1.15, 0.148, -0.316], [-1.15, 0.141, 0.1], [-1.15, 0.28, 0.762], [-1.15, 0.457, 1.143], [-1.15, 0.742, 1.469], [-1.15, 1.41, 1.746], [-1.15, 1.851, 1.828], [-1.15, 2.4, 1.63], [-1.15, 2.815, 1.429], [-1.15, 3.01, 1.017], [-1.15, 3.144, 0.487], [-1.15, 3.19, 0.0], [-1.15, 3.149, -0.576], [-1.15, 3.069, -0.858], [-1.15, 2.5, -1.17]];
const LAZO2: P3[] = [[1.05, 1.864, -1.78], [1.05, 1.537, -1.764], [1.05, 0.768, -1.513], [1.05, 0.518, -1.309], [1.05, 0.279, -0.895], [1.05, 0.117, -0.324], [1.05, 0.117, 0.1], [1.05, 0.236, 0.783], [1.05, 0.432, 1.164], [1.05, 0.641, 1.362], [1.05, 1.0, 1.49], [1.05, 1.432, 1.62], [1.05, 1.9, 1.47], [1.05, 2.768, 1.168], [1.05, 3.043, 1.04], [1.05, 3.171, 0.786], [1.05, 3.19, 0.1], [1.05, 3.178, -0.589], [1.05, 3.146, -1.113], [1.05, 2.975, -1.419], [1.05, 2.4, -1.64]];
const CINTURA: P3[] = [[0.05, 1.2, 1.96], [0.2, 1.215, 1.8], [0.42, 1.22, 1.6], [0.7, 1.22, 1.54], [1.484, 1.22, 1.484], [1.712, 1.22, 1.199], [1.859, 1.22, 0.677], [1.906, 1.22, 0.0], [1.86, 1.22, -0.7], [1.817, 1.22, -1.272], [1.699, 1.22, -1.426], [1.07, 1.22, -1.529], [-0.6, 1.22, -1.44], [-1.948, 1.22, -1.364], [-2.149, 1.22, -1.241], [-2.191, 1.22, -1.022], [-2.161, 1.22, -0.381], [-2.081, 1.22, 0.557], [-1.945, 1.22, 0.907], [-1.692, 1.22, 1.185], [-1.433, 1.22, 1.433], [-1.112, 1.22, 1.588], [-0.6, 1.22, 1.6], [-0.42, 1.22, 1.59], [-0.2, 1.215, 1.8], [-0.05, 1.2, 1.96]];
const ENG1: P3 = [-1.15, 3.24, 0.05], ENG2: P3 = [1.05, 3.24, -0.1];

interface Grua {
  G: THREE.Group;
  /** engancha en `p` (mundo) con la cadena tirante; sin p, el gancho cuelga quieto a la altura y */
  tira: (p: P3 | null, y?: number) => void;
}
/** dos troncos cruzados que se vuelcan sobre la carga, con sus vientos, su aparejo de seis cuerdas y su gancho */
function grua(R: THREE.Object3D, pies: [P3, P3], cima: P3, vientos: P3[], tiro: P3[]): Grua {
  const G = new THREE.Group();
  R.add(G);
  const C = V3(cima), [A, B] = pies.map(V3);
  const n = new THREE.Vector3().subVectors(A, C).cross(new THREE.Vector3().subVectors(B, C)).normalize();
  for (const [P, s] of [[A, 1], [B, -1]] as [THREE.Vector3, number][]) {
    const d = C.clone().addScaledVector(n, 0.155 * s).sub(P), L = d.length() + 0.95;
    const g = escultura('palor', MADERA);
    g.position.copy(P);
    g.scale.set(1, L / 12, 1);
    g.quaternion.setFromUnitVectors(ARR, d.normalize());
    G.add(g);
  }
  const eje = C.clone().sub(A.clone().add(B).multiplyScalar(0.5)).normalize();
  const nudo = escultura('lazor', { luz: 0.5 });
  nudo.position.copy(C);
  nudo.quaternion.setFromUnitVectors(ARR, eje);
  G.add(nudo);
  for (const v of vientos) cuerda(G, [cima, v], 0.034, 0.35);
  cuerda(G, tiro, 0.036, 0);
  const alto = escultura('motonrr', MADERA), bajo = escultura('motonr', MADERA);
  G.add(alto, bajo);
  const C0 = [-1, 1].flatMap((a) => [-0.135, 0, 0.135].map((b) => ({ a, b, c: cuerdaViva(G, 0.024, 60) })));
  const cad = cadenaViva(G, 0.075, 7);
  const u = new THREE.Vector3(), q = new THREE.Quaternion(), X = new THREE.Vector3(), Z = new THREE.Vector3(), p = new THREE.Vector3(), s = new THREE.Vector3(), t = new THREE.Vector3(), g0 = new THREE.Vector3();
  return {
    G,
    tira: (P, y = 4) => {
      if (P) p.set(...P).sub(G.position); else p.set(C.x, y, C.z);
      u.subVectors(C, p).normalize();
      q.setFromUnitVectors(ARR, u);
      alto.position.copy(C).addScaledVector(u, -1.25);
      alto.quaternion.copy(q);
      g0.copy(p).addScaledVector(u, P ? 0.9 : 0);
      bajo.position.copy(g0);
      bajo.quaternion.copy(q);
      cad(p, s.copy(g0).addScaledVector(u, -0.12), !!P);
      X.set(1, 0, 0).applyQuaternion(q);
      Z.set(0, 0, 1).applyQuaternion(q);
      for (const { a, b, c } of C0) c(s.copy(g0).addScaledVector(u, 0.92).addScaledVector(X, a * 0.27).addScaledVector(Z, b), t.copy(alto.position).addScaledVector(X, a * 0.25).addScaledVector(Z, b));
    },
  };
}
/** los cinco cabrestantes y sus sesenta marineros, doce en cada uno */
export const CABS: [number, number][] = [[-2.9, 7.4], [0.4, 11.4], [10.8, 7.4], [7.4, 11.4], [3.9, 15.4]];
const marinero = () => {
  const c = ['#ffffff', '#6ac0e8', '#f28a4a', '#ffffff', '#e2574a', '#f2c14a', '#8ad0b8', '#ffffff'], p = ['#3a62b8', '#f2ead8', '#4a4a7a', '#2f4a8a', '#f2ead8', '#3a4a7a', '#4a3a5a', '#5a3a2a'];
  const r: Partial<Rasgos>[] = [{ sombrero: 'gorro', colorSombrero: '#d2342c', cara: 'barba' }, { pelo: 'coleta' }, { sombrero: 'boina', colorSombrero: '#2a2438', cara: 'bigote' }, { sombrero: 'gorro', colorSombrero: '#2440a8' }, { pelo: 'corto', cara: 'bigote', robusto: true }, { sombrero: 'boina', colorSombrero: '#2f5a4a' }, { pelo: 'coleta', cara: 'barba' }, { pelo: 'ninguno', robusto: true, cara: 'barba' }];
  return Array.from({ length: 8 }, (_, i) => crearPersonaje('mar' + i, '', 'persona', { piel: '#f8f3ee', pelo: 'corto', colorPelo: ['#3a2a22', '#c9702a', '#2a1d2c', '#8a5a2b', '#5a3420', '#d9a050', '#7a3a1a', '#c9c4d2'][i], chaqueta: c[i], pantalon: p[i], panuelo: ['#d2342c', '#f2c14a', '#2440a8', '#d2342c', '#ffffff', '#2440a8', '#d2342c', '#2fa87a'][i], zapatos: '#2a1d2c', ...r[i] }).outfit);
};
function cabrestantes(M: Mundo, R: THREE.Object3D, giro: (f: number) => number, ve: (f: number, c: number) => boolean) {
  const K = 0.92, G: THREE.Group[] = [], B: THREE.Group[] = [];
  for (const [x, z] of CABS) {
    B.push(ponerEscultura(R, 'bancada', x, suelo(x, z) - 0.02, z, K, 0.3 + x, MADERA));
    G.push(ponerEscultura(R, 'cabrestante', x, suelo(x, z), z, K, 0, MADERA));
  }
  const o = marinero();
  const gente = (m: number) => o.map((q, i) => ({ o: q, gestos: [0, 1, 2, 3, 4, 5, 6].map((k) => ({ ...poseDe({ accion: 'empujar', expr: (['agony', 'determined', 'shout', 'angry'] as Expr[])[i % 4], f: k * 3 + 1, fl: 40, fps: 30, semilla: i, habla: 0, mira: m, dir: 1, deLado: false, paso: 1.18 }).front })) }));
  const S: Sitio[] = CABS.flatMap((_, i) => Array.from({ length: 12 }, (_, j) => ({ x: 0, z: 0, quien: (i * 5 + j * 3 + (j >> 3)) % 8, k: 1 })));
  const D = gentio(R, S, gente(1), M.anim, 21, { ciclo: 9 }), I = gentio(R, S, gente(-1), M.anim, 21, { ciclo: 9 });
  M.anim.push((t) => {
    const a = giro(t * 30);
    CABS.forEach(([x, z], c) => {
      const y = suelo(x, z), s = c % 2 ? 1 : -1;
      const on = ve(t * 30, c);
      G[c].visible = B[c].visible = on;
      G[c].rotation.y = -s * a - c;
      for (let j = 0; j < 12; j++) {
        // en cada barra dos hombres, un paso por detrás de ella
        const b = s * a + c + ((j >> 1) * PI) / 3, r = K * (j % 2 ? 1.74 : 1.16), at = b - s * (0.30 / r), px = x + r * Math.cos(at), pz = z + r * Math.sin(at), der = -Math.sin(at) * s > 0;
        D.pon(c * 12 + j, px, y, pz, on && der ? 1 : 0);
        I.pon(c * 12 + j, px, y, pz, on && !der ? 1 : 0);
      }
    });
  });
  return { D, I };
}

// ================================================================================================ la gente
const COLG = ['#e2457a', '#2fa8d8', '#f28a1e', '#3f9a4a', '#8a4ac2', '#d2342c', '#e8b03a', '#2f7ad8', '#2fa87a', '#c9502a', '#5a62c8', '#b84a8a'];
const PELOS = ['#6a4028', '#2a1d2c', '#b5521f', '#d9a050', '#8a8494', '#ece6f2', '#3a2a22', '#a8441a'];
/** turistas y vecinos de 1824: 24 vestidos distintos */
export const gente1824 = (): Outfit[] =>
  Array.from({ length: 24 }, (_, i) => {
    const c = COLG[(i * 5) % 12], c2 = COLG[(i * 5 + 4) % 12], v = i >= 12;
    const r = ([
      { sombrero: 'chistera', colorSombrero: v ? '#6a4a3a' : '#2a2438', chaqueta: c, solapas: true, corbata: '#ffffff', pantalon: '#e8d8b8', pelo: 'corto', cara: v ? 'nada' : 'bigote' },
      { sombrero: 'cofia', colorSombrero: v ? c2 : '#fff3dc', chaqueta: c, vestido: true, pelo: 'largo', panuelo: c2 },
      { sombrero: 'gorro', colorSombrero: c2, chaqueta: c, pantalon: '#4a5a7a', cara: 'barba', robusto: v },
      { pelo: 'mono', chaqueta: c, vestido: true, delantal: '#fff3dc', edad: v ? 'mayor' : 'adulto' },
      { sombrero: 'gorra', colorSombrero: '#7a5a3a', chaqueta: c, pantalon: '#5a3a2a', pelo: 'corto', edad: v ? 'nino' : 'adulto', panuelo: c2 },
      { robusto: true, pelo: v ? 'ninguno' : 'corto', chaqueta: c, chaleco: '#fff0d0', pantalon: '#6a4a5a', cara: v ? 'bigote' : 'barba' },
    ] as Partial<Rasgos>[])[i % 6];
    return crearPersonaje('gen' + i, '', 'persona', { piel: '#f8f3ee', zapatos: '#2a1d2c', colorPelo: PELOS[(i * 3 + (i >> 3)) % 8], ...r }).outfit;
  });
export const gestosDe = (o: Outfit[], L: [Accion, Expr[], number][]) =>
  o.map((q, i) => ({ o: q, gestos: L.map(([a, e, mira]) => ({ ...poseDe({ accion: a, expr: e[i % e.length], f: 7 + 5 * i, fl: 90, fps: 30, semilla: i, habla: 0, mira: mira * (i % 2 ? 1 : -1), dir: 1, deLado: false }).front, talk: 0 }) as FrontOpts) }));

// ================================================================================================ el libro
const HOJA_IZQ = () =>
  ctex('libroIzq', 760, 1050, (g) => {
    hojaVieja(g, 760, 1050);
    // el grabado: la roca en equilibrio y un señor que la empuja con un dedo
    const T = '#3a2430';
    g.lineCap = g.lineJoin = 'round'; g.strokeStyle = T; g.fillStyle = T;
    g.lineWidth = 7; g.strokeRect(70, 110, 620, 600); g.lineWidth = 3; g.strokeRect(86, 126, 588, 568);
    g.save(); g.beginPath(); g.rect(88, 128, 584, 564); g.clip();
    g.lineWidth = 3; // cielo rayado y mar
    for (let y = 150; y < 470; y += 17) { g.beginPath(); for (let x = 88; x <= 672; x += 14) g.lineTo(x, y + 3 * Math.sin(x * 0.03 + y)); g.globalAlpha = 0.28; g.stroke(); }
    g.globalAlpha = 0.6; for (let y = 480; y < 560; y += 12) { g.beginPath(); for (let x = 88; x <= 672; x += 10) g.lineTo(x, y + 4 * Math.sin(x * 0.06 + y)); g.stroke(); }
    g.globalAlpha = 1;
    const forma = (P: [number, number][], relleno: string) => { g.beginPath(); P.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fillStyle = relleno; g.fill(); g.lineWidth = 8; g.stroke(); };
    forma([[150, 700], [160, 560], [300, 545], [310, 520], [520, 520], [535, 556], [640, 570], [650, 700]], '#d9c49a');
    forma([[250, 508], [212, 450], [170, 410], [178, 340], [250, 300], [272, 236], [470, 226], [540, 300], [604, 350], [590, 420], [520, 452], [500, 508]], '#cdb489');
    g.lineWidth = 3; for (let k = 0; k < 26; k++) { const x = 480 + (k % 7) * 15, y = 280 + k * 8.4; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 40, y - 26); g.stroke(); }
    g.lineWidth = 5; g.beginPath(); g.moveTo(180, 410); g.quadraticCurveTo(380, 440, 590, 414); g.stroke();
    g.lineWidth = 8; // flechas de vaivén
    for (const s of [-1, 1]) { const x = 385 + s * 250; g.beginPath(); g.arc(385, 520, 330, s < 0 ? PI * 1.10 : PI * 1.78, s < 0 ? PI * 1.22 : PI * 1.90); g.stroke(); void x; }
    g.restore();
    g.fillStyle = T; g.textAlign = 'center'; g.font = 'italic 700 44px Georgia, serif';
    g.fillText('Fig. 1.  The Rocking Stone', 380, 775);
    lineas(g, 90, 830, 580, 4, 5);
  });
const HOJA_DER = () =>
  ctex('libroDer', 760, 1050, (g) => {
    hojaVieja(g, 760, 1050);
    const T = '#3a2430';
    g.fillStyle = T; g.textAlign = 'center';
    lineas(g, 90, 110, 580, 2, 9);
    g.font = '700 74px Georgia, serif';
    ['“…ANY HAND', 'may move it', 'to and fro…”'].forEach((s, i) => g.fillText(s, 380, 260 + i * 88));
    lineas(g, 90, 500, 580, 2, 14);
    g.font = '700 74px Georgia, serif'; g.fillStyle = '#b3201c';
    ['“…morally', 'IMPOSSIBLE', 'that any lever,', 'or indeed force…”'].forEach((s, i) => { g.font = i === 1 ? '900 92px Georgia, serif' : '700 66px Georgia, serif'; g.fillText(s, 380, 640 + i * 88); });
    g.strokeStyle = '#b3201c'; g.lineWidth = 7; g.beginPath(); g.moveTo(110, 750); g.quadraticCurveTo(380, 768, 650, 748); g.stroke();
  });
function hojaVieja(g: CanvasRenderingContext2D, w: number, h: number) {
  g.fillStyle = '#f4e3bb'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 40; i++) { const x = hh(i, 3) * w, y = hh(i, 4) * h, r = 20 + 90 * hh(i, 5), q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, 'rgba(190,140,70,0.16)'); q.addColorStop(1, 'rgba(190,140,70,0)'); g.fillStyle = q; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
  const b = g.createLinearGradient(0, 0, w, 0); b.addColorStop(0, 'rgba(120,70,30,0.34)'); b.addColorStop(0.08, 'rgba(120,70,30,0)'); b.addColorStop(0.92, 'rgba(120,70,30,0)'); b.addColorStop(1, 'rgba(120,70,30,0.34)'); g.fillStyle = b; g.fillRect(0, 0, w, h);
}
function lineas(g: CanvasRenderingContext2D, x: number, y: number, w: number, n: number, s: number) {
  g.save(); g.strokeStyle = 'rgba(58,36,48,0.75)'; g.lineWidth = 7; g.lineCap = 'round';
  for (let i = 0; i < n; i++) { let a = x; const fin = x + w * (i === n - 1 ? 0.6 : 1); let k = 0; while (a < fin - 20) { const b = Math.min(fin, a + 26 + 74 * hh(k + i * 13, s)); g.beginPath(); g.moveTo(a, y + i * 34); g.lineTo(b, y + i * 34); g.stroke(); a = b + 18; k++; } }
  g.restore();
}
const PAPELES = new Map<string, THREE.Material>();
/** papel que se tiene que leer: no se apaga a contraluz */
export const papel = (k: string, f: () => THREE.Texture, c = 0.95) => {
  let m = PAPELES.get(k);
  if (!m) PAPELES.set(k, (m = new THREE.MeshBasicMaterial({ map: f(), color: new THREE.Color(c, c * 0.98, c * 0.95) })));
  return m;
};
/** libro gigante de pie: la tapa gira en el lomo (x = 0) de cerrado (0) a abierto (1) y pasan tres hojas */
export function libro(R: THREE.Object3D, k = 1) {
  const G = new THREE.Group();
  G.scale.setScalar(k);
  R.add(G);
  const rojo = lam('tapaRoja', () => ({ color: '#8f1f1c' })), canto = lam('cantoHojas', () => ({ color: '#ecd9ae' }));
  caja(G, 1.6, 2.2, 0.05, rojo, 0.8, 0, -0.27);
  caja(G, 1.5, 2.06, 0.20, canto, 0.78, 0.07, -0.145);
  const der = mesh(new THREE.PlaneGeometry(1.5, 2.06), papel('hojaDer', HOJA_DER), false);
  der.position.set(0.78, 1.1, -0.043);
  G.add(der);
  const eje = new THREE.Group();
  eje.position.z = 0.0;
  G.add(eje);
  const t = escultura('tapal', { luz: 0.5, brillo: '#6a2a20', pulido: 16 });
  eje.add(t);
  const izq = mesh(new THREE.PlaneGeometry(1.5, 2.06), papel('hojaIzq', HOJA_IZQ), false);
  izq.rotation.y = PI;
  izq.position.set(0.78, 1.1, -0.028);
  eje.add(izq);
  const hojas = [0, 1, 2].map((i) => {
    const h = new THREE.Group();
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1.48, 2.04), lam('hojaSuelta', () => ({ color: '#fff0cc', emissive: '#6a5a3a', side: THREE.DoubleSide })));
    m.position.set(0.76, 1.1, 0);
    m.castShadow = true;
    h.add(m);
    h.position.z = -0.036 + i * 0.004;
    G.add(h);
    return h;
  });
  return {
    G,
    abre: (u: number) => {
      eje.rotation.y = -PI * 0.985 * uno(u);
      hojas.forEach((h, i) => {
        const v = suave(uno((u * 1.9 - 0.55 - i * 0.16) / 0.55));
        h.visible = v > 0.01 && v < 0.99;
        h.rotation.y = -PI * 0.98 * v;
      });
    },
  };
}

// ================================================================================================ el acantilado
/** la escalera de tablones que sube a la peña por la izquierda: pie, y cuánto sube en 4 m */
export const ESCALERA = { x: -9.78, z: 1.5, largo: 4.0, alto: 2.6 } as const;
/** el puesto de recuerdos, junto al camino: sitio y giro; y un punto suyo en el mundo */
export const PUESTO = { x: -5.6, z: 10.6, yaw: -0.5 } as const;
export const enPuesto = (p: P3): P3 => {
  const c = Math.cos(PUESTO.yaw), s = Math.sin(PUESTO.yaw);
  return [PUESTO.x + p[0] * c + p[2] * s, suelo(PUESTO.x, PUESTO.z) + p[1], PUESTO.z - p[0] * s + p[2] * c];
};
/** sitio (en el puesto) de la caja del dinero, encima del mostrador */
const CAJA: P3 = [-0.62, 0.965, 0.14];
/** las barras de hierro: punta bajo el canto izquierdo de la roca; inclinación en cada cuadro */
export const PALANCAS = [-0.75, 0.45, 1.55];
export const anguloPalanca = (f: number) => {
  const p = (f0: number, A: number) => (f < f0 ? 0 : A * Math.sin(PI * uno((f - f0) / 15)));
  return 0.5 - p(di('one', 1), 0.12) - p(di('two'), 0.17) - (f < GOLPE.heave ? 0 : 0.42 * rebote((f - GOLPE.heave) / 9));
};
/** cuándo encaja cada barra bajo la roca, y cuánto le falta (m) en cada cuadro */
export const CLANC = [di('some') + 3, di('iron') + 2, di('bars') + 1];
export const metePalanca = (f: number, i: number) => 0.95 * (1 - suave((f - CLANC[2 - i] + 5) / 5));
/** dónde va la mano del que empuja la barra i, a `s` metros de la punta */
export const enPalanca = (f: number, i: number, s = 2.45): P3 => {
  const a = anguloPalanca(f);
  return [-1.95 - s * Math.cos(a) - metePalanca(f, i), HP + 0.20 + s * Math.sin(a), PALANCAS[i]];
};
/** giro acumulado de los cabrestantes (rad) */
const giroCab = (f: number) => {
  const T: [number, number, number][] = [[E.s15b - 6, E.s16, 0.55], [E.s16, E.s17, 0.16], [E.s17, GOLPE.sube[1], 0.95]];
  return T.reduce((s, [a, b, w]) => s + (w * Math.max(0, Math.min(f, b) - a)) / 30, 0);
};

/** v0 = de turistas (y la caída), v1 = grúas y gentío, v2 = hoy */
export function treen(M: Mundo, v: number) {
  const R = M.root;
  const tarde = v === 1;
  const TI = tarde ? '#ffdcb4' : undefined;
  mar(M, R, tarde
    ? { cerca: '#17808f', medio: '#2f62a6', lejos: '#f0a878', espuma: '#ffe2b8', sol: '#fff0c0', dir: [-0.35, -1] }
    : { cerca: '#12b0ac', medio: '#1479b8', lejos: '#74bfe8', espuma: '#f2fffa', sol: '#ffffff', dir: [0.3, -1] });
  tierra(R, { luz: 0.4, ...(TI ? { tinte: TI } : {}) });
  camino(R, { luz: 0.45, ...(TI ? { tinte: TI } : {}) });
  costa(R, tarde ? '#ffd8b8' : undefined);
  const S: [number, number][] = Array.from({ length: 90 }, (_, i) => { const p = enCamino(i * 0.9); return [p[0], p[2]]; });
  const delCamino = (x: number, z: number, d: number) => S.every((q) => Math.hypot(q[0] - x, q[1] - z) > d);
  const nada = (x: number, z: number) => Math.abs(x) < 7.6 && z < 4.6; // debajo de la peña
  const puesto = (x: number, z: number, d: number) => v !== 0 || Math.hypot(x - PUESTO.x, z - PUESTO.z) > d;
  const cabs = (x: number, z: number, d: number) => !tarde || CABS.every((q) => Math.hypot(q[0] - x, q[1] - z) > d);
  const escal = (x: number, z: number, d: number) => !(x > ESCALERA.x - d && x < -5 && Math.abs(z - ESCALERA.z) < 0.7 + d);
  matas(R, 74, 31, (x, z) => !nada(x, z) && Math.hypot((x - 2) / 1.5, z - 7) > 7.2 && delCamino(x, z, 2.4) && puesto(x, z, 4) && cabs(x, z, 3.4) && escal(x, z, 1.4), [-36, 44, -10, 34], TI);
  praderio(R, (x, z) => !nada(x, z) && delCamino(x, z, 1.05) && puesto(x, z, 1.7) && cabs(x, z, 2.1) && escal(x, z, 0.2), TI);
  tierraAdentro(R, TI);
  if (!tarde) ovejas(R);
  // la peña, sus compañeras y la roca
  const G: OpcEscultura = { ...GRANITO, ...(tarde ? { tinte: '#ffe8d4' } : {}) };
  ponerEscultura(R, 'plataforma', 0, HP, 0, KR, 0, G);
  ponerEscultura(R, 'plataforma', 16.6, HP - 0.9, -0.6, KR, PI, G);
  ponerEscultura(R, 'plataforma', -15.4, HP - 1.9, -3.2, KR * 1.05, 0.5, G);
  const roca = ponerEscultura(R, 'roque', 0, HP, 0, KR, 0, G);
  gaviotas(M, R, 9, [2, 11, -26], 41);
  if (!tarde) polvillo(M, 40, [0, 3, 6], [12, 6, 8], '#fff6d8', 0.25);
  M.base = tarde ? { mundo: 0.92, figuras: 0.95 } : { mundo: 0.9, figuras: 0.94 };
  M.anim.push((t) => {
    const [x, y, z, r] = poseRoca(t * 30);
    roca.position.set(x, y, z);
    roca.rotation.z = v === 8 ? 0.25 : r; // (8 = la foto de la portada: la roca, bien ladeada)
  });
  if (v === 0) {
    // la mata que tapa el pie de la peña: solo se ve desde lo alto, cuando miran la roca caída
    const mata = ponerEscultura(R, 'tojo', 7.8, suelo(7.8, 3.0) - 0.08, 3.0, 1.3, 0.6, { luz: 0.5 });
    M.anim.push((t) => { mata.visible = t * 30 > E.s10 - 0.5 && t * 30 < E.s11 - 0.5; });
  }
  if (v === 0 || v === 8) turistas(M, R);
  else if (v === 1) maniobra(M, R, roca);
  else hoy(R);
}

/** de turistas: la escalera, la cola, el puesto, el cartel, el libro y las barras de los marineros */
function turistas(M: Mundo, R: THREE.Object3D) {
  const e = ESCALERA;
  ponerEscultura(R, 'peldanor', e.x, 0.0, e.z, 1, 0, MADERA);
  // el cartel de las 80 toneladas cae y se clava en su palabra
  const f80 = di('eighty') + 1, ct = ponerEscultura(R, 'cartelt', -1.93, HP, 2.62, 0.98, 0.10, { luz: 0.5 });
  M.anim.push((t) => {
    const f = t * 30, u = f - f80;
    ct.visible = f < E.s02 && u > -7;
    ct.position.y = HP - 0.02 + (u < 0 ? 0.165 * u * u : 0.22 * Math.abs(Math.sin(u * 0.62)) * Math.exp(-u / 3.2));
    ct.rotation.z = u < 0 ? 0.1 : 0.11 * Math.cos(u * 0.75) * Math.exp(-u / 5) - 0.03;
  });
  // el puesto y su caja
  const P = new THREE.Group();
  P.position.set(PUESTO.x, suelo(PUESTO.x, PUESTO.z) - 0.02, PUESTO.z);
  P.rotation.y = PUESTO.yaw;
  M.anim.push((t) => (P.visible = !(t * 30 >= E.s02 && t * 30 < E.s03)));  // la cámara del toro pasa justo por ahí
  R.add(P);
  ponerEscultura(P, 'puestor', 0, 0, 0, 1, 0, { luz: 0.5 });
  ponerEscultura(P, 'cofrer', CAJA[0], CAJA[1], CAJA[2], 0.92, 0.12, MADERA);
  monedero(M, P);
  // una gaviota se posa en el sombrero del oficial y se ríe de él
  posada(M, R, E.s09, E.s10, E.s09 + 14, E.s09 + 19, () => [4.35, HP + 1.75, 2.92], 0.86, 0.3);
  polilla(M, P);
  // la cola: baja la escalera y se pierde por las lomas
  const o = gente1824();
  const L: Sitio[] = [];
  for (let i = 0; i < 8; i++) L.push({ x: e.x + e.largo * ((i + 0.5) / 9), y: e.alto * ((i + 1) / 9) - 0.02, z: e.z + 0.02 * (i % 2), quien: (i * 7 + 2) % 24 });
  for (let i = 0; i < 120; i++) { const p = enCamino(0.7 + 0.86 * i, (hh(i, 7) - 0.5) * 0.5); L.push({ x: p[0], y: p[1] + 0.03, z: p[2], quien: (i * 5 + 1 + Math.floor(i / 24)) % 24, k: 0.94 + 0.12 * hh(i, 8), lejos: uno(i / 150) }); }
  const cola = gentio(R, L, gestosDe(o, [['quieto', ['smile', 'grin', 'wow', 'smile_closed'], 0.5], ['celebrar', ['laugh', 'wow'], 0], ['saludar', ['grin', 'laugh'], 0.6], ['senalar', ['wow', 'grin'], 0.7]]), M.anim, 9);
  const delante = L.map((p, i) => [i, p] as [number, Sitio]).filter(([, p]) => {
    const dx = p.x - PUESTO.x, dz = p.z - PUESTO.z, c = Math.cos(PUESTO.yaw), s = Math.sin(PUESTO.yaw), u = dx * c - dz * s, w = dx * s + dz * c;
    return Math.abs(u) < 2.6 && w > 0.4 && w < 8;
  });
  cola.cerca.setRGB(1.0, 0.98, 0.94);
  cola.lejos.setRGB(0.86, 0.92, 1.02);
  M.anim.push((t) => {
    const f = t * 30, ve = f >= E.s04 && f < E.s06;
    cola.mesh.visible = cola.sombra.visible = ve;
    for (const [i, p] of delante) cola.pon(i, p.x, p.y!, p.z, f >= E.s05 ? 0 : 1);
    cola.animo = 0.5;
    cola.gestos = [1, 3];
  });
  // el libro cae de pie en la hierba y se abre
  const B = libro(R, 1.12);
  M.anim.push((t) => {
    const f = t * 30, u = f - GOLPE.libro;
    B.G.visible = f >= E.s03 && f < E.s04 && u > -7;
    B.G.position.set(0.05, suelo(0, 7) - 0.03 + (u < 0 ? 0.17 * u * u : 0.3 * Math.abs(Math.sin(u * 0.5)) * Math.exp(-u / 3)), 7.0);
    const a = suave((f - GOLPE.abre) / 13);
    B.G.position.x += -0.85 * (1 - a);
    B.G.rotation.set(-0.13, 0, u < 0 ? 0.06 : 0.07 * Math.cos(u * 0.6) * Math.exp(-u / 4));
    B.abre(a);
  });
  // las barras y las piedras donde hacen palanca
  PALANCAS.forEach((z, i) => {
    const q = ponerEscultura(R, 'palancar', 0, 0, 0, 1, PI, HIERRO);
    const c = ponerEscultura(R, 'penar', -2.62, HP + 0.02, z, 0.24, i * 2.1, GRANITO);
    M.anim.push((t) => {
      const f = t * 30;
      q.visible = c.visible = f >= CLANC[0] - 12 && f < E.s09;
      const a = anguloPalanca(f);
      q.position.set(-1.95 - metePalanca(f, i), HP + 0.20, z);
      q.rotation.set(0, PI, 0);
      q.rotation.z = a; // primero sube y luego se da la vuelta: con -a se metían en el suelo
    });
  });
}
/** el dinero del puesto: las monedas llueven en la caja y rebosan */
function monedero(M: Mundo, P: THREE.Object3D) {
  const n = 84, I = esculturas(P, 'coronar', n, ORO);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), eu = new THREE.Euler(), p = new THREE.Vector3(), s = new THREE.Vector3();
  M.anim.push((t) => {
    const f = t * 30, ve = f >= E.s05 && f < E.s06;
    for (const a of I) a.visible = ve;
    if (!ve) return;
    for (let i = 0; i < n; i++) {
      const u = i / n, f0 = E.s05 + 3 + 26 * u, d = f - f0, a = 2.4 * i;
      // montón: sube por capas y a partir de la mitad se derrama por el mostrador
      const fuera = i > 52, r = fuera ? 0.24 + 0.17 * hh(i, 3) : 0.19 * Math.sqrt(hh(i, 2)) * (1 - 0.45 * u);
      const x = CAJA[0] + (fuera ? r * Math.cos(a) * 1.25 : r * Math.cos(a) * 1.25), z = CAJA[2] + (fuera ? 0.10 + Math.abs(r * Math.sin(a)) * 1.2 : 0.62 * r * Math.sin(a) + 0.02);
      const y = fuera ? CAJA[1] + 0.012 + 0.012 * (i % 3) : CAJA[1] + 0.12 + 0.42 * u;
      const cae = d < 0 ? 0 : d < 5 ? 1 - (d / 5) ** 2 : 0;
      eu.set(-PI / 2 + (fuera ? 0.12 : 0.7) * (hh(i, 5) - 0.5) + cae * 4, 0, 6.28 * hh(i, 6));
      m.compose(p.set(x, y + 0.7 * cae, z), q.setFromEuler(eu), s.setScalar(d < 0 ? 0.0001 : 0.115));
      for (const b of I) b.setMatrixAt(i, m);
    }
    for (const b of I) b.instanceMatrix.needsUpdate = true;
  });
}
/** «no money!»: de la caja vacía sale una polilla */
const POLILLA = () =>
  ctex('polilla', 256, 200, (g) => {
    const T = '#241726';
    g.lineJoin = g.lineCap = 'round';
    for (const s of [-1, 1]) {
      g.beginPath(); g.moveTo(128, 92); g.bezierCurveTo(128 + s * 30, 10, 128 + s * 112, 10, 128 + s * 112, 66); g.bezierCurveTo(128 + s * 110, 100, 128 + s * 50, 112, 128, 104);
      g.fillStyle = '#c9b49a'; g.fill(); g.lineWidth = 9; g.strokeStyle = T; g.stroke();
      g.beginPath(); g.moveTo(128, 104); g.bezierCurveTo(128 + s * 50, 108, 128 + s * 84, 140, 128 + s * 62, 172); g.bezierCurveTo(128 + s * 34, 180, 128 + s * 10, 150, 128, 122); g.fillStyle = '#a88f78'; g.fill(); g.stroke();
      g.beginPath(); g.arc(128 + s * 72, 56, 14, 0, 7); g.fillStyle = '#7a5f52'; g.fill(); g.beginPath(); g.arc(128 + s * 72, 56, 6, 0, 7); g.fillStyle = '#f2e2c8'; g.fill();
      g.beginPath(); g.moveTo(128 + s * 6, 66); g.quadraticCurveTo(128 + s * 14, 34, 128 + s * 34, 26); g.lineWidth = 6; g.stroke();
    }
    g.beginPath(); g.ellipse(128, 108, 13, 44, 0, 0, 7); g.fillStyle = '#6a5048'; g.fill(); g.lineWidth = 8; g.stroke();
    g.beginPath(); g.arc(128, 66, 17, 0, 7); g.fillStyle = '#8a6f60'; g.fill(); g.stroke();
    g.fillStyle = '#ffffff'; for (const s of [-1, 1]) { g.beginPath(); g.arc(128 + s * 8, 64, 6.5, 0, 7); g.fill(); }
    g.fillStyle = T; for (const s of [-1, 1]) { g.beginPath(); g.arc(128 + s * 8, 65, 3, 0, 7); g.fill(); }
  });
function polilla(M: Mundo, P: THREE.Object3D) {
  const q = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 0.25), new THREE.MeshBasicMaterial({ map: POLILLA(), alphaTest: 0.5, side: THREE.DoubleSide }));
  q.layers.set(NOINK);
  P.add(q);
  const pq = new THREE.Quaternion();
  M.anim.push((t, cam) => {
    const f = t * 30, u = (f - di('money') + 3) / 26;
    q.visible = f >= E.s11 && f < E.s12 && u > 0;
    q.position.set(CAJA[0] + 0.02 + 0.22 * Math.sin(u * 5.2) * u, CAJA[1] + 0.2 + 0.62 * uno(u) ** 0.8, CAJA[2] + 0.12 + 0.2 * u);
    P.getWorldQuaternion(pq).invert();
    q.quaternion.copy(cam.quaternion).premultiply(pq);
    q.scale.set(0.45 + 0.55 * Math.abs(Math.sin(f * 1.3)), 1, 1);
  });
}

/** las grúas, las cadenas, los cabrestantes con sus sesenta marineros, el gentío y el candado */
function maniobra(M: Mundo, R: THREE.Object3D, roca: THREE.Object3D) {
  const a = grua(R, [[-4.95, HP - 0.1, 2.75], [-4.75, HP - 0.1, -2.5]], [-0.3, 13.6, 0.05], [[-21, 1.6, -3], [-15.5, 0.5, 7.5]], [[-0.55, 12.3, 0.1], [-4.7, 3.1, 2.6], [CABS[0][0], suelo(...CABS[0]) + 0.55, CABS[0][1]]]);
  const b = grua(R, [[13.7, 1.55, 1.9], [13.9, 1.55, -2.5]], [8.3, 13.6, 0.05], [[29, 3.4, -3], [24.5, 2.0, 6.5]], [[8.55, 12.3, 0.1], [13.5, 2.2, 1.8], [CABS[2][0], suelo(...CABS[2]) + 0.55, CABS[2][1]]]);
  const cae = (g: Grua, f: number, f0: number) => {
    const d = f - f0;
    g.G.visible = f >= E.s15 && d > -8;
    g.G.position.y = d < 0 ? 0.26 * d * d : 0.42 * Math.abs(Math.sin(d * 0.55)) * Math.exp(-d / 3.4);
  };
  const l1 = cadena(roca, LAZO1, 0.055, true), l2 = cadena(roca, LAZO2, 0.055, true), ci = cadena(roca, CINTURA, 0.075);
  // mirando a tierra no están (taparían al gentío), y el de delante solo sale en su palabra
  cabrestantes(M, R, giroCab, (f, c) => !(f >= E.s16 && f < E.s17) && f < E.s18 && (c < 4 || f >= E.s15b));
  // el candado: gigante, cuelga de los dos cabos de la cadena
  const K = new THREE.Group();
  K.position.set(0, 1.22, 1.95);
  roca.add(K);
  const cu = escultura('candador', { luz: 0.5, propia: 0.05, brillo: '#fff0c0', pulido: 60 }), ar = escultura('arcor', HIERRO);
  K.add(cu, ar);
  K.scale.setScalar(0.92);
  // el gentío: a los lados cuando se mira al mar; llenando la pradera y las lomas cuando se mira a tierra
  const o = gente1824();
  const g = gestosDe(o, [['quieto', ['wow', 'smile', 'shock', 'grin'], 0.4], ['celebrar', ['laugh', 'wow', 'shout'], 0], ['celebrar', ['shout', 'laugh'], 0], ['asustarse', ['shock', 'wow'], 0], ['carcajada', ['laughcry', 'laugh'], 0]]);
  const siembraG = (n: number, sem: number, zona: [number, number, number, number], d0: number, d1: number, ok: (x: number, z: number) => boolean) => {
    // por filas, con los pies desordenados: más juntos cerca, más sueltos lejos
    const L: Sitio[] = [];
    let z = zona[2];
    for (let j = 0; z < zona[3]; j++) {
      const u = (z - zona[2]) / (zona[3] - zona[2]), d = d0 + (d1 - d0) * u;
      for (let x = zona[0] + (j % 2) * d * 0.5; x < zona[1]; x += d) {
        const i = L.length + j * 977, xx = x + (hh(i, sem) - 0.5) * d * 0.5, zz = z + (hh(i, sem + 1) - 0.5) * d * 0.5;
        if (!ok(xx, zz)) continue;
        L.push({ x: xx, z: zz, y: suelo(xx, zz), quien: Math.floor(hh(i, sem + 2) * 24), k: 0.92 + 0.14 * hh(i, sem + 3), lejos: u });
      }
      z += d * 0.95;
    }
    return L.slice(0, n);
  };
  const frente = gentio(R, siembraG(4200, 7, [-38, 44, 8.6, 74], 1.0, 1.75, (x, z) => Math.abs(x - 2) < 13 + z * 0.62), g, M.anim, 6);
  frente.cerca.setRGB(1.0, 0.95, 0.88);
  frente.lejos.setRGB(0.96, 0.80, 0.72);
  M.anim.push((t) => {
    const f = t * 30;
    cae(a, f, GOLPE.gruas[0]);
    cae(b, f, GOLPE.gruas[1]);
    const c0 = GOLPE.gruas[2], atada = f >= E.s15 ? uno((f - c0 + 3) / 14) : 0;
    l1(0, f < E.s19 ? atada : 0);
    l2(0, f < E.s19 ? atada : 0);
    const eng = f >= c0 + 11 && f < E.s19;
    a.tira(eng ? enRoca(f, ENG1) : null, 9.4);
    b.tira(eng ? enRoca(f, ENG2) : null, 8.2);
    if (f >= E.s19) a.G.visible = b.G.visible = false;
    const vuelta = uno((f - E.s19 - 8) / 34);
    ci(0, f >= E.s19 ? suave(vuelta) : 0);
    const d = f - GOLPE.candado;
    K.visible = f >= E.s19 + 34;
    const baja = 1 - uno((f - E.s19 - 34) / 9);
    K.position.y = 1.22 + 0.9 * baja * baja;
    cu.position.set(0, -0.76, 0);
    ar.position.set(0, -0.23 + (d < 0 ? 0.17 : d < 3 ? 0.17 * (1 - d / 3) : 0), 0);
    ar.rotation.y = 0;
    K.rotation.z = d < 0 ? 0 : 0.16 * Math.cos(d * 0.8) * Math.exp(-d / 6);
    const tierra = (f >= E.s16 && f < E.s17) || (f >= E.s18 && f < E.s19);
    frente.mesh.visible = frente.sombra.visible = tierra;
    frente.animo = f < E.s17 ? 0.55 : f > fin('little') - 2 ? 0.95 : 0.06;
    frente.gestos = f < E.s17 ? [2, 4] : [1, 2];
  });
}
/** hoy: el cartel de no empujar */
function hoy(R: THREE.Object3D) {
  ponerEscultura(R, 'cartelr', -1.35, HP - 0.02, 2.75, 1.0, 0.1, { luz: 0.5 });
}
export { fin };
