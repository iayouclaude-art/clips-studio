// Los lugares del vídeo de la roca de Treen (24-12-2026): el acantilado de Cornualles con la roca que se mueve con un dedo (de
// turistas, con las grúas y el gentío a la luz de la tarde, y hoy con su cartel), la calle del pueblo, la cubierta del barco, el
// despacho del almirante y el pub. Lo que se ve de cerca está esculpido (herramientas/figuras_roca.py).
import * as THREE from 'three';
import { NOINK } from '../skill/ink';
import { ctex } from '../skill/paint';
import { untone } from '../skill/shade';
import { E, G as GOLPE, di, fin } from '../../videos/roca/tiempos';
import { esculturas, lamina, ponerEscultura, type OpcEscultura } from '../esculturas';
import type { Mundo } from './base';
import { hh, lam, mesh } from './kit';
import { siembra } from './jungla';
import { suave, uno } from './londres';
import { polvillo } from './sumo';

const PI = Math.PI;
type P3 = [number, number, number];

/** escala de la roca y de su peña, altura del punto de apoyo sobre la hierba y nivel del mar */
export const KR = 1.35, HP = 2.6, MAR = -26;
const GRANITO: OpcEscultura = { luz: 0.5, brillo: '#e8d8c8', pulido: 12 };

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
    const g = GOLPE.abuelaEmpuja;
    r += f < g ? 0 : 0.085 * Math.sin((2 * PI * (f - g)) / 46) * Math.min(1, (f - g) / 12) * (f < E.s02 ? 1 : Math.exp(-(f - E.s02) / 26));
    r += vaiven(f, GOLPE.toro, 0.125, 34, 34);
  } else if (f >= E.s04 && f < E.s06) r = 0.075 * Math.sin((2 * PI * (f - E.s04)) / 52);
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
function mar(M: Mundo, R: THREE.Object3D, c: { cerca: string; medio: string; lejos: string; espuma: string; sol: string; dir: [number, number] }) {
  const u = (h: string) => ({ value: untone(h) });
  const U = { uT: { value: 0 }, uCerca: u(c.cerca), uMedio: u(c.medio), uLejos: u(c.lejos), uEspuma: u(c.espuma), uSol: u(c.sol), uDir: { value: new THREE.Vector2(...c.dir).normalize() } };
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(2600, 1600).rotateX(-PI / 2),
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
  y += 9.5 * suave(uno((l - 17) / 30)) + 2.5 * suave(uno((z - 20) / 26));
  // la grieta donde se encaja la roca y el barranco que baja al mar
  y -= 3.4 * Math.exp(-(((x - 9.2) / 2.6) ** 2)) * suave(uno((6.2 - z) / 3.4));
  y -= 30 * suave(uno((borde(x) - z) / 7));
  return y;
};
function tierra(R: THREE.Object3D, o: OpcEscultura) {
  lamina(R, 'cespedr', [-75, 84], [-42, 16], 150, 76, (u, w) => [u, suelo(u, -w), -w], o);
}
/** matas de tojo en flor y piedras sueltas, fuera de `libre` */
function matas(R: THREE.Object3D, n: number, sem: number, libre: (x: number, z: number) => boolean, zona: [number, number, number, number]) {
  const L: { x: number; y: number; z: number; k: number; yaw: number; c: THREE.Color }[] = [];
  for (let i = 0; i < n * 12 && L.length < n; i++) {
    const x = zona[0] + (zona[1] - zona[0]) * hh(i, sem), z = zona[2] + (zona[3] - zona[2]) * hh(i, sem + 1);
    if (!libre(x, z) || z < borde(x) + 0.6) continue;
    const k = 0.8 + 0.9 * hh(i, sem + 2), v = 0.86 + 0.24 * hh(i, sem + 3);
    if (L.some((q) => Math.hypot(q.x - x, q.z - z) < 0.75 * (q.k + k))) continue;
    L.push({ x, y: suelo(x, z) - 0.05, z, k, yaw: 6.28 * hh(i, sem + 4), c: new THREE.Color(v, v, v * 0.96) });
  }
  siembra(R, 'tojo', L, { luz: 0.5 });
}
/** la costa: farallones de granito saliendo del mar, a los dos lados */
function costa(R: THREE.Object3D, tinte?: string) {
  const o: OpcEscultura = { luz: 0.5, ...(tinte ? { tinte } : {}) };
  const L: [number, number, number, number][] = [
    [-34, -30, 3.3, 0.5], [-52, -46, 4.2, 0.3], [-30, -72, 2.6, -0.2], [-74, -92, 5.2, 0.2], [-44, -140, 4.0, 0.1], [40, -34, 3.4, -0.5], [58, -58, 4.4, -0.3], [34, -96, 2.4, 0.2], [82, -120, 5.4, -0.2], [14, -190, 3.0, 0], [-104, -190, 6.5, 0.1],
  ];
  siembra(R, 'farallon', L.map(([x, z, k, yaw], i) => ({ x, y: MAR - 0.6, z, k, yaw, c: new THREE.Color().setScalar(1 - 0.05 * (i % 3)) })), o);
  // el corte de la costa bajo la hierba de los lados
  siembra(R, 'farallon', [[-24, -13, 2.6, 0.25], [-44, -16, 2.8, 0.05], [-64, -15, 3.0, -0.1], [36, -15, 2.7, -0.25], [56, -17, 2.9, 0.0], [78, -16, 3.0, 0.1]].map(([x, z, k, yaw]) => ({ x, y: MAR - 0.6, z, k, yaw })), o);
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
function gaviotas(M: Mundo, R: THREE.Object3D, n: number, zona: P3, sem = 1) {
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

// ================================================================================================ el acantilado
/** v0 = de turistas (y la caída), v1 = grúas y gentío, v2 = hoy */
export function treen(M: Mundo, v: number) {
  const R = M.root;
  const tarde = v === 1;
  mar(M, R, tarde
    ? { cerca: '#17808f', medio: '#2f62a6', lejos: '#f0a878', espuma: '#ffe2b8', sol: '#fff0c0', dir: [-0.35, -1] }
    : { cerca: '#12b0ac', medio: '#1479b8', lejos: '#74bfe8', espuma: '#f2fffa', sol: '#ffffff', dir: [0.3, -1] });
  tierra(R, { luz: 0.4, ...(tarde ? { tinte: '#ffe6c0' } : {}) });
  costa(R, tarde ? '#ffd8b8' : undefined);
  matas(R, 46, 31, (x, z) => Math.hypot((x - 3) / 1.7, z - 2) > 8.6 && !(x > -7 && x < 15 && z > 0), [-34, 42, -10, 30]);
  // la peña, su compañera de la derecha y la roca
  ponerEscultura(R, 'plataforma', 0, HP, 0, KR, 0, GRANITO);
  ponerEscultura(R, 'plataforma', 16.6, HP - 0.9, -0.6, KR, PI, GRANITO);
  ponerEscultura(R, 'plataforma', -15.4, HP - 1.9, -3.2, KR * 1.05, 0.5, GRANITO);
  const roca = ponerEscultura(R, 'roque', 0, HP, 0, KR, 0, GRANITO);
  gaviotas(M, R, 9, [2, 11, -26], 41);
  if (!tarde) polvillo(M, 40, [0, 3, 6], [12, 6, 8], '#fff6d8', 0.25);
  M.base = tarde ? { mundo: 0.92, figuras: 0.95 } : { mundo: 0.9, figuras: 0.94 };
  M.anim.push((t) => {
    const [x, y, z, r] = poseRoca(t * 30);
    roca.position.set(x, y, z);
    roca.rotation.z = r;
  });
}
export { esculturas, lam, mesh, fin };
