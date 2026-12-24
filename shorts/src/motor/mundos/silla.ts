// Los lugares del vídeo de la silla trampa (24-12-2026): el salón del rey de Dinamarca con la silla y su mecanismo (los hierros
// que se cierran, los leones que escupen agua, el charco, la radiografía de cristal), el castillo al anochecer, la gruta del vino
// y el museo de hoy. Lo que se ve de cerca está esculpido (herramientas/figuras_silla.py). Una luz dominante en cada sitio.
import * as THREE from 'three';
import { NOINK } from '../skill/ink';
import { ctex } from '../skill/paint';
import { untone } from '../skill/shade';
import type { Expr, FrontOpts } from '../skill/toon';
import { poseDe } from '../poses';
import { crearPersonaje } from '../reparto';
import type { Accion } from '../tipos';
import { PERSONAJES, cab, dama } from '../../videos/silla/personajes';
import { CADENA, COPA, E, G as GOLPE, XS, di, fin } from '../../videos/silla/tiempos';
import { siembra } from './jungla';
import { esculturas, imagenDe, lamina, ponerEscultura, recorte, type OpcEscultura } from '../esculturas';
import type { Mundo } from './base';
import { caja, halo, hh, lam, mesh, rayo } from './kit';
import { barra, rebote, suave, uno } from './londres';
import { alfombra } from './rico';
import { cono, polvillo } from './sumo';
import { gentio, type Gentio, type Sitio } from './gentio';

const PI = Math.PI;
type P2 = [number, number];
type P3 = [number, number, number];
/** suelo de una talla plana repetida (la cara buena, arriba) */
const piso = (R: THREE.Object3D, n: string, x0: number, x1: number, z0: number, z1: number, o: OpcEscultura, y = 0) => lamina(R, n, [x0, x1], [-z1, -z0], 1, 1, (u, w) => [u, y, -w], o);
/** muro de una talla plana, de `a` a `b` en planta (la cara buena, a la izquierda de la marcha) */
const pared = (R: THREE.Object3D, n: string, a: P2, b: P2, h: number, o: OpcEscultura, y = 0) => {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
  return lamina(R, n, [0, L], [0, h], 1, 1, (u, w) => [a[0] + ((b[0] - a[0]) * u) / L, y + w, a[1] + ((b[1] - a[1]) * u) / L], o);
};

const ORO: OpcEscultura = { luz: 0.5, propia: 0.04, brillo: '#c9a050', pulido: 46 };
const PLATA: OpcEscultura = { luz: 0.5, propia: 0.04, brillo: '#c8d6e8', pulido: 60 };
const HIERRO: OpcEscultura = { luz: 0.45, propia: 0.05, brillo: '#b8c0d0', pulido: 50 };

// ================================================================================================ la corte
/** los cortesanos del fondo: 24 vestidos distintos, ninguno repetido con los que hablan */
const CORTE_COL: [string, string, string, string, string, string][] = [
  ['#3a7ad8', '#f6d98a', '#fff0d0', '#2f5fa8', '#ff8a3c', '#e8d6a8'], ['#c23a5a', '#ffe6a8', '#fdf3e4', '#8a2442', '#3fb4d8', '#6a4028'],
  ['#2f9a8a', '#ffe08a', '#fff3d8', '#226e64', '#ffd23c', '#f0ecf6'], ['#8a4ac2', '#f2c14a', '#fff6e2', '#5f2f8a', '#8ae0c8', '#b5521f'],
  ['#e08a2a', '#fff0c0', '#4a2f7a', '#a85f14', '#e23a5a', '#d9b070'], ['#4f9a3a', '#f2d98a', '#fff0d0', '#366e28', '#ff7ab0', '#3a2a34'],
  ['#d2506a', '#fff0c0', '#2f3f7a', '#8f2f48', '#ffe08a', '#9a94a4'], ['#2a4a8a', '#ffd98a', '#e8d0a0', '#1f3668', '#f04a4a', '#c9783a'],
  ['#b8902a', '#6a3f10', '#5a2a4a', '#7f6218', '#3fc4b0', '#f2e2b8'], ['#6a8ad8', '#fff0c0', '#fdeede', '#44609f', '#ffb03c', '#5a3420'],
  ['#a83a8a', '#ffe08a', '#fff0d8', '#72265f', '#8ad84a', '#e6e0ee'], ['#3fa4c2', '#fff0c0', '#7a2a3c', '#2a7690', '#ffd23c', '#8a4a20'],
];
const genteCorte = () =>
  Array.from({ length: 24 }, (_, i) => {
    const c = CORTE_COL[i % 12];
    const h = i < 12;
    const r = h
      ? cab(c[0], c[1], c[2], c[3], c[4], { robusto: i % 3 === 1, corte: { rizos: c[5], ...(i % 4 === 2 ? { plumas: [c[3], c[4]] as [string, string] } : {}), ...(i % 5 === 3 ? { mostacho: '#5a3420' } : {}), ...(i % 3 === 0 ? { lunar: i % 2 ? 1 : -1 } : {}) } })
      : dama(CORTE_COL[(i + 5) % 12][0], c[2] === '#2f3f7a' || c[2] === '#4a2f7a' ? '#fff0d8' : '#fff6ea', c[4], { corte: { gala: ['#fff6ea', c[4]], tirabuzones: CORTE_COL[(i + 3) % 12][5], ...(i % 3 === 1 ? { lunar: -1 } : {}) } });
    const q = (accion: Accion, expr: Expr, f: number, mira = 0): FrontOpts => ({ ...poseDe({ accion, expr, f, fl: 60, fps: 30, semilla: i, habla: 0, mira, dir: 1, deLado: false }).front });
    const lado = i % 2 ? 1 : -1;
    return {
      o: crearPersonaje('corte' + i, '', 'persona', r).outfit,
      gestos: [
        q(h ? 'quieto' : 'abanicar', (['smile', 'evil', 'grin', 'smile_closed'] as Expr[])[i % 4], 40, lado * 0.5),
        { ...q('carcajada', i % 3 ? 'laughcry' : 'laugh', 7, 0), talk: 0 },
        { ...q('palmada', i % 2 ? 'laugh' : 'laughcry', 13, lado * 0.6), talk: 0 },
        { ...q('celebrar', 'laugh', 5, 0), talk: 1 },
        q('nariz', i % 2 ? 'pained' : 'shock', 11, lado * 0.6),
      ],
    };
  });

// ================================================================================================ el salón del rey
const XR = 8, ZR = -7.4, FR = 8.6, HR = 6.2;
/** la silla está sobre su tarima redonda y mira a +z */
export const TARIMA = 0.24;

/** velas encendidas: una llama por punto, cada una con su temblor */
function llamas(M: Mundo, R: THREE.Object3D, L: { p: P3; k?: number }[]) {
  const F = esculturas(R, 'flama', L.length, { luz: 1, propia: 1.1, sombra: false });
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), p = new THREE.Vector3(), s = new THREE.Vector3();
  for (const f of F) f.layers.set(NOINK);
  M.anim.push((t) => {
    L.forEach((l, i) => {
      const a = t * (7 + 3 * hh(i, 3)) + i * 1.9, k = l.k ?? 1;
      e.set(0.06 * Math.sin(a * 0.7), i, 0.1 * Math.sin(a) * 0.7 + 0.05 * Math.sin(a * 2.3));
      m.compose(p.set(...l.p), q.setFromEuler(e), s.set(k * (0.96 + 0.06 * Math.sin(a * 1.7)), k * (1 + 0.16 * Math.sin(a * 1.3)), k));
      for (const f of F) f.setMatrixAt(i, m);
    });
    for (const f of F) f.instanceMatrix.needsUpdate = true;
  });
}
/** puntas de las 18 velas de la lámpara de araña (figuras_londres.py, `arana`), colgada en y con giro yaw */
const PUNTAS_ARANA = (x: number, y: number, z: number, k: number, yaw: number): { p: P3; k: number }[] =>
  ([[12, 0.86, -0.92, 0], [6, 0.48, -0.55, 0.26]] as const).flatMap(([n, r, y0, f]) =>
    Array.from({ length: n }, (_, i) => {
      const b = (i * 2 * PI) / n + f, u = r * Math.cos(b), w = r * Math.sin(b);
      return { p: [x + k * (u * Math.cos(yaw) + w * Math.sin(yaw)), y + k * (y0 + 0.2), z + k * (w * Math.cos(yaw) - u * Math.sin(yaw))] as P3, k: 0.95 * k };
    }));
/** puntas de las velas de un candelabro (figuras_silla.py): la del centro y las cuatro de los brazos */
const PUNTAS = (x: number, y: number, z: number, k: number, yaw: number): { p: P3; k: number }[] => [
  { p: [x, y + 1.965 * k, z], k },
  ...[0, 1, 2, 3].map((i) => {
    const a = PI / 4 + (i * PI) / 2 + yaw;
    return { p: [x + 0.335 * k * Math.cos(a), y + (i % 2 ? 1.88 : 1.83) * k, z - 0.335 * k * Math.sin(a)] as P3, k: 0.9 * k };
  }),
];

function salon(M: Mundo, R: THREE.Object3D, o: { velas?: boolean } = {}) {
  const muro: OpcEscultura = { luz: 0.56, propia: 0.02, brillo: '#5a4a2c', pulido: 36, tinte: '#d2bfd0' };
  const vent: OpcEscultura = { luz: 0.62, propia: 0.12, brillo: '#5a4a2c', pulido: 36, tinte: '#dccbd8' };
  piso(R, 'marmolr', -XR, XR, ZR, FR, { luz: 0.45, propia: 0.02, brillo: '#9a94a8', pulido: 90 });
  for (let i = 0; i < 5; i++) {
    const n = i % 2 ? 'murotapiz' : 'ventanalr', o = i % 2 ? muro : vent;
    pared(R, n, [-XR + 3.2 * i, ZR], [-XR + 3.2 * (i + 1), ZR], HR, o);
    pared(R, n, [XR - 3.2 * i, FR], [XR - 3.2 * (i + 1), FR], HR, o);
    pared(R, n, [-XR, FR - 3.2 * i], [-XR, FR - 3.2 * (i + 1)], HR, o);
    pared(R, n, [XR, ZR + 3.2 * i], [XR, ZR + 3.2 * (i + 1)], HR, o);
  }
  lamina(R, 'techor', [0, 16], [0, 16], 1, 1, (u, w) => [-XR + u, HR, ZR + w], { luz: 0.7, propia: 0.08, tinte: '#cdbccc' });
  const oro = lam('oroR', () => ({ color: '#e2ac42' }));
  for (const z of [ZR + 0.12, FR - 0.12]) caja(R, 2 * XR, 0.2, 0.24, oro, 0, HR - 0.2, z).castShadow = false;
  for (const x of [-XR + 0.12, XR - 0.12]) caja(R, 0.24, 0.2, FR - ZR, oro, x, HR - 0.2, (FR + ZR) / 2).castShadow = false;
  // la alfombra roja lleva hasta la tarima
  const suelta = new THREE.Group(); // en grupo aparte: en el plano del agua se mete bajo la tarima para que no asome el fleco
  suelta.name = 'alfombra';
  R.add(suelta);
  alfombra(suelta, 0, 5.2, 2.3, 6.9, { campo: '#a81f36', a: '#c8344a', b: '#8a1428', borde: '#7a1026', oro: '#e8b84a', crema: '#ffe9b8', tile: 0.9, bw: 0.3 });
  ponerEscultura(R, 'peana', 0, 0, 0, 1, 0, { luz: 0.5, propia: 0.02, brillo: '#8a7a6a', pulido: 50 });
  // el trono de cuerno de narval, los leones de plata y los candelabros
  ponerEscultura(R, 'tronon', -5.3, 0, -5.3, 1, 0.72, { luz: 0.55, propia: 0.04, brillo: '#b8a070', pulido: 40 });
  for (const [x, z, y] of [[-2.15, -3.1, 0.35], [2.15, -3.1, -0.35], [5.6, -4.6, -0.8]] as const) ponerEscultura(R, 'leonplata', x, 0, z, 1.08, y, PLATA);
  const C: [number, number, number][] = [[-3.35, -1.7, 0.2], [3.35, -1.7, 0.5], [-3.6, 2.6, 0.9], [3.6, 2.6, 0.1], [-6.9, -2.6, 0.3], [6.9, -2.6, 0.7], [-1.1, -6.5, 0], [1.1, -6.5, 0.4]];
  const cand = esculturas(R, 'candelabro', C.length, ORO);
  const m = new THREE.Matrix4();
  C.forEach(([x, z, y], i) => { m.makeRotationY(y).setPosition(x, 0, z); for (const c of cand) c.setMatrixAt(i, m); });
  if (o.velas !== false) {
    llamas(M, R, C.flatMap(([x, z, y]) => PUNTAS(x, 0, z, 1, y)));
    for (const [x, z] of C) halo(R, x, 1.95, z, '#ffc46a', 1.9, 0.5);
  }
  const AR = [[0, -3.4, 1.35], [-4.2, 2.4, 1.2], [4.2, 2.4, 1.2]] as const;
  for (const [x, z, k] of AR) {
    barra(R, [x, HR, z], [x, HR - 0.6, z], 0.025, oro);
    ponerEscultura(R, 'arana', x, HR - 0.55, z, k, 0.2, { luz: 0.6, propia: o.velas === false ? 0 : 0.1, brillo: '#c0a060', pulido: 60, sombra: false });
    if (o.velas !== false) halo(R, x, HR - 0.55 - 0.7 * k, z, '#ffc870', 3.6 * k, 0.34);
  }
  if (o.velas !== false) llamas(M, R, AR.flatMap(([x, z, k]) => PUNTAS_ARANA(x, HR - 0.55, z, k, 0.2)));
}

// ------------------------------------------------------------------------------------------------ el agua
const AGUA_FS = `uniform float uT; varying vec2 vU; varying vec3 vN, vV;
  void main(){ float s = vU.x * uL_ - uT * 9.0; float a = vU.y * 6.2832;
    float r = sin( s * 5.0 + 1.6 * sin( a * 2.0 + s ) ) * 0.5 + 0.5;
    vec3 c = mix( uA, uB, smoothstep( 0.25, 0.8, r ) ); float f = max( dot( normalize( vN ), normalize( vV ) ), 0.0 );
    c = mix( c * 0.62, c, smoothstep( 0.05, 0.5, f ) ); c = mix( c, vec3( 1.0 ), 0.75 * smoothstep( 0.86, 0.95, r ) * smoothstep( 0.35, 0.7, f ) );
    gl_FragColor = vec4( c, 1.0 ); }`;
/** chorro de agua por una curva; `llena(a, b)` deja ver solo el tramo de a a b (0..1) */
export function chorro(R: THREE.Object3D, pts: P3[], r0: number, r1: number) {
  const curva = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)));
  const N = 44, S = 12;
  const g = new THREE.TubeGeometry(curva, N, 1, S, false);
  // radio que cambia a lo largo: se reabre desde el eje
  const p = g.attributes.position, c = new THREE.Vector3(), v = new THREE.Vector3(), ejes: number[] = [];
  for (let i = 0; i <= N; i++) {
    curva.getPointAt(i / N, c);
    ejes.push(c.x, c.y, c.z);
    const r = r0 + (r1 - r0) * (i / N);
    for (let j = 0; j <= S; j++) {
      const n = i * (S + 1) + j;
      v.fromBufferAttribute(p, n).sub(c).multiplyScalar(r * (1 + 0.14 * Math.sin(i * 1.3 + j))).add(c);
      p.setXYZ(n, v.x, v.y, v.z);
    }
  }
  const U = { uT: { value: 0 }, uA: { value: untone('#2f9fe8') }, uB: { value: untone('#8fe0ff') } };
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({
    uniforms: U, vertexShader: 'varying vec2 vU; varying vec3 vN, vV; void main(){ vU = uv; vec4 mv = modelViewMatrix * vec4( position, 1.0 ); vV = normalize( - mv.xyz ); vN = normalize( normalMatrix * normal ); gl_Position = projectionMatrix * mv; }',
    fragmentShader: 'uniform vec3 uA, uB;\n' + AGUA_FS.replace('uL_', (curva.getLength() * 6).toFixed(2)),
  }));
  m.frustumCulled = false;
  R.add(m);
  const base = (p.array as Float32Array).slice();
  const llena = (a: number, b: number, lejos = false) => {
    const x0 = uno(a) * N, x1 = uno(b) * N, i0 = Math.floor(x0), i1 = Math.ceil(x1);
    // cuando se acaba, el último trozo se afina y se queda sin tinta: si no, parecía una llamita de pie en el suelo
    const resto = x0 > 0 && x1 >= N ? uno((x1 - x0 - 20) / 16) : 1;
    m.visible = x1 - x0 > 0.4 && resto > 0;
    m.layers.set(lejos || resto < 0.75 || (x0 > 0 && r0 < 0.02) ? NOINK : 0); // de lejos, o al cortarse un hilo fino, el contorno se comía el agua
    g.setDrawRange(i0 * S * 6, (i1 - i0) * S * 6);
    // la punta que avanza y la cola que se acaba van en gota, no cortadas a tijera
    for (let i = i0; i <= i1; i++) {
      const cola = x0 > 0 ? (i - x0) / 9 : 1, punta = x1 < N ? (x1 - i) / 5 : 1, k = Math.sqrt(uno(Math.min(cola, punta)) * resto);
      for (let n = i * (S + 1); n < (i + 1) * (S + 1); n++) for (let q = 0; q < 3; q++) (p.array as Float32Array)[n * 3 + q] = ejes[i * 3 + q] + (base[n * 3 + q] - ejes[i * 3 + q]) * k;
    }
    p.needsUpdate = true;
  };
  llena(0, 0);
  return { m, U, llena };
}
/** gotas que saltan de unos puntos: cada una sale, sube y cae en `vida` segundos, una y otra vez */
export function salpica(R: THREE.Object3D, de: P3[], n: number, o: { v?: number; r?: number; vida?: number; suelo?: number } = {}) {
  const vida = o.vida ?? 0.42, v = o.v ?? 1.5;
  const m = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 8), new THREE.MeshBasicMaterial({ color: untone('#7cc8f2').multiplyScalar(0.8) }), n);
  m.frustumCulled = false;
  m.layers.set(NOINK);
  R.add(m);
  const q = new THREE.Matrix4(), s = new THREE.Vector3(), p = new THREE.Vector3(), r = new THREE.Quaternion();
  return (t: number, k: number) => {
    m.visible = k > 0;
    if (k <= 0) return;
    for (let i = 0; i < n; i++) {
      const c = t / vida + hh(i, 71), ciclo = Math.floor(c), u = c - ciclo, sem = i * 7 + ciclo * 13;
      const a = hh(sem, 72) * PI * 2, vv = v * (0.5 + 0.7 * hh(sem, 73)), s0 = de[(i + ciclo) % de.length], tt = u * vida;
      p.set(s0[0] + Math.cos(a) * vv * 0.55 * tt, Math.max(o.suelo ?? -1e9, s0[1] + vv * 1.25 * tt - 4.9 * tt * tt), s0[2] + Math.sin(a) * vv * 0.55 * tt);
      const rr = (o.r ?? 0.022) * (0.6 + 0.8 * hh(sem, 74)) * k * (1 - 0.6 * u);
      m.setMatrixAt(i, q.compose(p, r, s.set(rr, rr * 1.25, rr)));
    }
    m.instanceMatrix.needsUpdate = true;
  };
}
/** charco de borde redondeado que crece; `pon(r)` = radio en metros */
export function charco(M: Mundo, R: THREE.Object3D, x: number, y: number, z: number, sem: number, ancho = 1.25, tapa = false) {
  const g = new THREE.CircleGeometry(1, 96).rotateX(-PI / 2);
  const p = g.attributes.position;
  const d = new Float32Array(p.count);
  for (let i = 0; i < p.count; i++) {
    const a = Math.atan2(p.getZ(i), p.getX(i));
    const b = i === 0 ? 0 : 1 + 0.13 * Math.sin(a * 3 + sem) + 0.09 * Math.sin(a * 5 + sem * 2.1) + 0.05 * Math.sin(a * 8 + sem);
    p.setXYZ(i, p.getX(i) * b * ancho, 0, p.getZ(i) * b);
    d[i] = i === 0 ? 0 : 1;
  }
  g.setAttribute('aD', new THREE.BufferAttribute(d, 1));
  if (tapa) g.attributes.normal.setXYZ(0, 0, 0.2, 0.98); // donde le cae la cascada mira a cámara como ella; en el borde, como el suelo: así la tinta no marca la junta
  const U = { uT: { value: 0 }, uR: { value: 1 }, uA: { value: untone('#2b8fdc') }, uB: { value: untone('#7fd6ff') } };
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({
    uniforms: U, transparent: true, depthWrite: false,
    vertexShader: 'attribute float aD; varying float vD; varying vec2 vP; uniform float uR; void main(){ vD = aD; vP = position.xz * uR; gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 ); }',
    fragmentShader: `varying float vD; varying vec2 vP; uniform float uT, uR; uniform vec3 uA, uB;
      void main(){ float b = ( 1.0 - vD ) * uR; // metros hasta el borde
        float o = sin( length( vP ) * 26.0 - uT * 9.0 + 0.8 * sin( vP.x * 7.0 + uT ) );
        vec3 c = mix( uA, uB, 0.35 + 0.35 * smoothstep( 0.55, 0.95, o ) );
        c = mix( c, uB * 1.25, 1.0 - smoothstep( 0.012, 0.03, abs( b - 0.05 ) ) );
        // brillos: tres óvalos alargados que se mecen, siempre en el mismo sitio del charco
        vec2 q = vP / max( uR, 0.05 ); float h = 0.0;
        h = max( h, 1.0 - smoothstep( 0.8, 1.0, length( ( q - vec2( -0.55, 0.38 + 0.02 * sin( uT * 2.0 ) ) ) * vec2( 5.0, 22.0 ) ) ) );
        h = max( h, 1.0 - smoothstep( 0.8, 1.0, length( ( q - vec2( -0.28, 0.52 + 0.02 * sin( uT * 2.0 + 1.0 ) ) ) * vec2( 9.0, 26.0 ) ) ) );
        h = max( h, 1.0 - smoothstep( 0.8, 1.0, length( ( q - vec2( 0.62, -0.34 + 0.02 * sin( uT * 2.0 + 2.0 ) ) ) * vec2( 6.0, 24.0 ) ) ) );
        c = mix( c, vec3( 1.0 ), 0.8 * h );
        c = mix( c * 0.45, c, smoothstep( 0.0, 0.022, b ) );
        gl_FragColor = vec4( c, 0.9 * smoothstep( 0.0, 0.008, b ) ); }`,
  }));
  m.position.set(x, y, z);
  m.layers.set(tapa ? 0 : NOINK); // `tapa`: que no se vea por encima la tinta de lo que hay debajo (el dibujo de la alfombra)
  m.renderOrder = 2;
  R.add(m);
  M.anim.push((t) => (U.uT.value = t));
  return (r: number) => {
    m.visible = r > 0.01;
    m.scale.setScalar(Math.max(r, 0.01));
    U.uR.value = Math.max(r, 0.01);
  };
}

/** cascadita que baja los dos escalones de la tarima redonda (figuras_silla.py, `peana`): una lámina de agua pegada a su perfil, en
 *  la dirección `ang`; `pon(k)` = hasta dónde ha llegado (0..1) */
function cascada(R: THREE.Object3D, ang: number, ancho: number) {
  const PERF: P2[] = [[1.262, 0.2578], [1.3, 0.2595], [1.4, 0.262], [1.462, 0.257], [1.484, 0.21], [1.488, 0.156], [1.52, 0.141], [1.72, 0.138], [1.802, 0.13], [1.824, 0.085], [1.830, 0.040], [1.872, 0.0225]]; // acaba al pie del escalón, dentro del charco de la alfombra
  const curva = new THREE.CatmullRomCurve3(PERF.map(([r, y]) => new THREE.Vector3(r, y, 0)), false, 'catmullrom', 0.2);
  const N = 90, S = 24, P: number[] = [], U2: number[] = [], I: number[] = [], c = new THREE.Vector3();
  const L = curva.getLength();
  for (let i = 0; i <= N; i++) {
    curva.getPointAt(i / N, c);
    const w = ancho * (0.34 + 0.2 * (i / N) + 0.022 * Math.sin(i * 0.24 + 1));
    for (let j = 0; j <= S; j++) {
      const u = (j / S) * 2 - 1, a = ang + (u * w + 0.03 * Math.sin(i * 0.23)) / c.x;
      P.push(c.x * Math.sin(a), c.y + 0.012 * (1 - u * u) * suave((i / N - 0.02) / 0.14), c.x * Math.cos(a)); // nace a ras de la cinta lisa de la alfombra: sin escalón no hay tinta
      U2.push(u * w, (i / N) * L, w);
      if (i < N && j < S) { const n = i * (S + 1) + j; I.push(n, n + S + 1, n + 1, n + 1, n + S + 1, n + S + 2); }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  g.setAttribute('aQ', new THREE.Float32BufferAttribute(U2, 3));
  g.setIndex(I);
  g.computeVertexNormals();
  const U = { uT: { value: 0 }, uF: { value: 0 }, uA: { value: untone('#2b8fdc') }, uB: { value: untone('#7fd6ff') } };
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({
    uniforms: U, transparent: true, side: THREE.DoubleSide,
    vertexShader: 'attribute vec3 aQ; varying vec3 vQ, vN; void main(){ vQ = aQ; vN = normal; gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 ); }',
    fragmentShader: `varying vec3 vQ, vN; uniform float uT, uF; uniform vec3 uA, uB;
      void main(){ float s = vQ.y - uT * 1.5, b = min( vQ.z - abs( vQ.x ) + 0.012 * sin( s * 21.0 + vQ.x * 9.0 ), uF + 0.05 * sin( vQ.x * 23.0 ) - vQ.y ); // metros hasta el borde
        if ( b < 0.0 ) discard;
        float cae = 1.0 - smoothstep( 0.35, 0.8, vN.y ); // en los saltos, espuma y rayas más juntas
        float o = sin( vQ.x * 44.0 + 1.6 * sin( s * 9.0 ) + 0.9 * sin( s * 23.0 + vQ.x * 13.0 ) );
        vec3 c = mix( uA, uB, 0.35 + 0.45 * smoothstep( 0.30, 0.90, o ) + 0.25 * cae );
        c = mix( c, vec3( 1.0 ), ( 0.25 + 0.55 * cae ) * smoothstep( 0.72, 0.95, o ) );
        c = mix( c, uB * 1.25, 1.0 - smoothstep( 0.010, 0.026, abs( b - 0.042 ) ) );
        float nace = smoothstep( 0.01, 0.13, vQ.y ); // sale del charco sin corte
        c = mix( c * mix( 1.0, 0.45, nace ), c, smoothstep( 0.0, 0.020, b ) );
        gl_FragColor = vec4( c, 0.92 * nace ); }`,
  }));
  m.renderOrder = 3;
  m.userData.tintaSuave = 0.8; // igual que la tarima: con otra, la tinta marcaba una raya donde se juntan
  R.add(m);
  const pie: P3[] = [-0.92, -0.6, -0.3, 0, 0.3, 0.6, 0.92].map((u) => { const a = ang + (u * ancho * 0.54) / 1.86; return [1.86 * Math.sin(a), 0.05, 1.86 * Math.cos(a)]; });
  const gotas = salpica(R, pie, 46, { v: 1.15, r: 0.026, vida: 0.4, suelo: 0.03 });
  return (k: number, t: number) => {
    U.uT.value = t;
    gotas(t, k > 0.97 ? 1 : 0);
    m.visible = k > 0.01;
    U.uF.value = k * (L + 0.06);
    g.setDrawRange(0, Math.min(N, Math.ceil((N * (U.uF.value + 0.05)) / L)) * S * 6); // la tinta mira la malla entera: solo el tramo al que ya ha llegado el agua
  };
}

// ------------------------------------------------------------------------------------------------ la silla y su mecanismo
/** bocas de los leones de los reposabrazos y adónde cae su agua, en metros de la silla */
export const BOCA: P3 = [0.545, 0.9, 0.59];
export interface Trampa {
  G: THREE.Group;
  /** 0 = hierros escondidos, 1 = cerrados (se pasa un poco y vuelve) */
  hierros: (k: number, candado: number) => void;
  /** `lejos`: sin tinta; `finos`: solo los dos hilitos van sin tinta */
  agua: (t: number, a: number, b: number, lejos?: boolean, finos?: boolean) => void;
  cuerpo: THREE.Group;
}
export function sillaTrampa(R: THREE.Object3D, y: number, o: { cuerpo?: boolean } = {}): Trampa {
  const G = new THREE.Group();
  G.position.set(0, y, 0);
  R.add(G);
  const cuerpo = ponerEscultura(G, 'sillat', 0, 0, -0.075, 1, 0, ORO); // un pelín atrás: las piernas de quien se sienta no se meten en el faldón
  cuerpo.visible = o.cuerpo !== false;
  const A = [1, -1].map((s) => {
    const p = new THREE.Group();
    p.position.set(s * 0.56, 0.905, 0.61);
    G.add(p);
    ponerEscultura(p, 'cepo', 0, 0, 0, 1, 0, HIERRO).scale.x = s;
    return p;
  });
  const C = ponerEscultura(G, 'candado', 0, 0.745, 0.735, 0.8, 0, { luz: 0.5, propia: 0.05, brillo: '#c9a050', pulido: 46 });
  const J = [1, -1].map((s) => chorro(G, [[s * BOCA[0], BOCA[1], BOCA[2]], [s * 0.42, 0.99, 0.75], [s * 0.26, 0.96, 0.72], [s * 0.15, 0.79, 0.62]], 0.026, 0.04));
  // y por las piernas abajo hasta la tarima
  const B = ([[0.17, 0.71, 0.017, 1.24], [0.27, 0.66, 0.009, 1.1], [-0.17, 0.72, 0.019, 1.24], [-0.05, 0.64, 0.008, 1.0]] as const).map(([x, z, r, k]) => chorro(G, [[x * 0.8, 0.8, z - 0.05], [x, 0.68, z + 0.02], [x * (1 + k) / 2, 0.36, z + 0.03], [x * k, 0.006, z + 0.05]], r, r * 1.7));
  const S1 = salpica(G, [[0.15, 0.79, 0.68], [-0.15, 0.79, 0.68]], 26, { v: 1.7, r: 0.024 });
  const S2 = salpica(G, [[0.21, 0.02, 0.76], [-0.21, 0.02, 0.78], [0.29, 0.02, 0.7], [-0.05, 0.02, 0.7]], 26, { v: 1.3, r: 0.02, suelo: 0 });
  return {
    G,
    cuerpo,
    hierros: (k, c) => {
      A.forEach((p, i) => {
        p.visible = k > 0.03;
        p.rotation.z = (i ? -1 : 1) * (1 - k) * 1.9;
      });
      C.visible = c > 0;
      C.scale.setScalar(Math.max(0.01, 0.8 * c));
      C.rotation.z = 0.35 * (1 - c);
    },
    agua: (t, a, b, lejos = false, finos = false) => {
      for (const j of J) { j.llena(b * 3, a * 3, lejos); j.U.uT.value = t; }
      B.forEach((j, i) => { j.llena((b - 0.33) * 1.5, (a * (1 + 0.08 * i) - 0.33 - 0.05 * i) * 1.5, lejos || (finos && i % 2 === 1)); j.U.uT.value = t; }); // cada uno sale un poco después, pero todos llegan al suelo
      S1(t, a > 0.33 && b < 0.33 ? 1 : 0);
      S2(t, a > 0.95 && b < 0.95 ? 1 : 0);
    },
  };
}
/** estado de los hierros en un cuadro: k (0 abiertos … 1 cerrados, con rebote) y el candado */
export const estadoHierros = (f: number): [number, number] => {
  const ev: [number, 0 | 1 | 2][] = [[-30, 1], [5, 2], [GOLPE.cierra[0], 1], [E.s02a, 0], [GOLPE.cierra[1], 1], [E.s03, 0], [GOLPE.cierra[2], 1], [GOLPE.abre, 2]];
  const u = ev.filter((e) => e[0] <= f).pop()!;
  const d = f - u[0];
  if (u[1] === 0) return [0, 0];
  // el candado sale detrás del cierre; en el gancho, casi a la vez, porque el plano se corta a los siete cuadros
  const r = u[0] === GOLPE.cierra[0] ? 2 : 5;
  if (u[1] === 1) return [rebote(d / 6), d < r ? 0 : rebote((d - r) / (r === 2 ? 3 : 5))];
  return [1 - suave(d / 7), d < 2 ? 1 : 0];
};
/** cuánto se ha llenado (a) y vaciado (b) el recorrido del agua */
const estadoAgua = (f: number): [number, number] => {
  for (const [a, b] of [[GOLPE.agua0, E.s02c + 14], [GOLPE.agua1, E.s09b - 8]]) if (f >= a && f < b + 30) return [uno((f - a) / 13), uno((f - b) / 26)];
  return [0, 0];
};
const PEDOS = [GOLPE.pedo0, GOLPE.pedo1, GOLPE.pedo2];
/** temblor de la silla con cada pedo */
const temblor = (f: number) => PEDOS.reduce((s, p) => s + (f >= p && f < p + 26 ? Math.sin((f - p) * 2.7) * (1 - (f - p) / 26) : 0), 0);

/** variante 0: la corte alrededor; 1: el salón lleno, desde arriba */
export function salonrey(M: Mundo, v: number) {
  const R = M.root;
  salon(M, R);
  const alf = R.getObjectByName('alfombra')!;
  const T = sillaTrampa(R, TARIMA);
  const ch1 = charco(M, R, 0, TARIMA + 0.024, 0.62, 1.3), ch2 = charco(M, R, 0.15, 0.022, 2.24, 4.1, 1.5, true), baja = cascada(R, 0.07, 1.0);
  // --- la corte
  const L: Sitio[] = [];
  const mete = (n: number, x0: number, x1: number, z0: number, z1: number, sem: number, lejos = 0) => {
    for (let i = 0; i < n; i++) L.push({ x: x0 + ((x1 - x0) * (i + 0.5 + 0.3 * (hh(i, sem) - 0.5))) / n, z: z0 + (z1 - z0) * hh(i, sem + 1), lejos: lejos + 0.25 * hh(i, sem + 2), quien: (i * 7 + sem * 5) % 24 });
  };
  if (v === 1) {
    // corro apretado por los lados y por detrás de la tarima, y las dos alas que siguen a lo largo de la alfombra
    const cabe = (x: number, z: number) => L.every((q) => Math.hypot(q.x - x, (q.z - z) * 1.25) > 0.74);
    for (let i = 0; i < 1500 && L.length < 96; i++) {
      const x = -5.6 + 11.2 * hh(i, 31), z = -5.7 + 9.4 * hh(i, 32), r = Math.hypot(x, z);
      if (r < 2.25 || (z > 0.9 && Math.abs(x) < 1.75) || !cabe(x, z)) continue;
      L.push({ x, z, quien: (L.length * 7) % 24, lejos: 0.08 + 0.5 * uno((r - 2.4) / 4) });
    }
  } else {
    mete(5, -7.2, -3.2, -5.9, -4.6, 11, 0.45);
    mete(4, 3.2, 6.6, -5.9, -4.6, 12, 0.45);
    for (const [x, z, q] of [[-2.75, -4.75, 0], [-1.95, -5.15, 13], [-1.2, -4.85, 5], [1.25, -4.9, 20], [2.0, -5.2, 2], [2.8, -4.8, 15]] as const) L.push({ x, z, quien: q, lejos: 0.3 });
    mete(4, -7.0, -4.0, -3.0, -1.8, 13, 0.2);
    mete(4, 4.0, 7.0, -3.0, -1.8, 14, 0.2);
    for (const s of [-1, 1]) for (let i = 0; i < 7; i++) L.push({ x: s * (4.7 + 1.1 * hh(i, 21 + s)), z: 0.2 + i * 1.15, quien: (i * 5 + 3 * s + 9) % 24, lejos: 0.15 });
  }
  // nadie dentro de un candelabro, de un león ni del trono
  const OBS: [number, number, number][] = [[-3.35, -1.7, 0.6], [3.35, -1.7, 0.6], [-3.6, 2.6, 0.6], [3.6, 2.6, 0.6], [-6.9, -2.6, 0.6], [6.9, -2.6, 0.6], [-2.15, -3.1, 1.0], [2.15, -3.1, 1.0], [5.6, -4.6, 1.0], [-5.3, -5.3, 1.6]];
  const S = L.filter((q) => OBS.every(([x, z, r]) => Math.hypot(q.x - x, q.z - z) > r));
  const Q: Gentio = gentio(R, S, genteCorte(), M.anim, 5);
  // --- luz
  rayo(R, 0.4, 3.3, -5.4, 3.0, 6.4, '#c890ff', 0.16, -0.42, 0.0);
  rayo(R, -5.6, 3.2, 2.2, 3.0, 6.4, '#ff9a6a', 0.12, -0.2, 1.2);
  rayo(R, 5.6, 3.2, 1.0, 3.0, 6.4, '#ff9a6a', 0.12, -0.2, -1.2);
  polvillo(M, 90, [0, 2.4, 0.5], [7, 4, 8], '#ffe0a8', 0.4);
  const chispa = halo(R, 0, TARIMA + 0.9, 0.85, '#ffe08a', 1.5, 0);
  M.anim.push((t, cam) => {
    const f = t * 30;
    const [k, c] = estadoHierros(f);
    T.hierros(k, c);
    const g = GOLPE.cierra.reduce((s, q) => Math.max(s, f >= q + 2 && f < q + 9 ? 1 - (f - q - 2) / 7 : 0), 0);
    chispa.material.opacity = 0.7 * g * g;
    chispa.scale.setScalar(0.7 + 1.0 * (1 - g));
    T.agua(t, ...estadoAgua(f), cam.position.length() > 6, f >= E.s09);
    const tb = temblor(f);
    T.G.position.x = 0.02 * tb;
    T.G.rotation.z = 0.012 * tb;
    ch1(f < E.s03 ? 0.62 * suave((f - GOLPE.agua0 - 12) / 40) : f < GOLPE.agua1 ? 0 : 0.86 * suave((f - GOLPE.agua1 - 14) / 70));
    ch2(f < GOLPE.agua1 ? 0 : 0.86 * suave((f - GOLPE.agua1 - 20) / 84)); // al empezar el plano de la corte ya toca el pie de la cascada
    alf.position.z = f >= E.s09 && f < E.s09b ? -0.38 : 0;
    baja(f < E.s09 || f >= E.s09b ? 0 : suave((f - GOLPE.agua1 - 46) / 20), t); // el charco se desborda por los escalones y cae a la alfombra (solo se ve en el plano de toda la corte)
    // la corte: se aguanta la risa, estalla con el pedo, espera los hierros y se troncha con el agua
    const rie = (a: number, d = 7) => suave((f - a) / d);
    if (f < E.s03) { Q.animo = Math.max(rie(GOLPE.pedo0 + 1), f > E.s02a ? 0.45 : 0); Q.gestos = f > GOLPE.pedo0 ? [1, 4] : [1, 2]; }
    else if (f < E.s07) { Q.animo = rie(GOLPE.pedo1 + 3); Q.gestos = [1, 4]; }
    else if (f < E.s10) { Q.animo = f < GOLPE.agua1 ? 0.35 : Math.max(0.35, rie(GOLPE.agua1 + 10, 30)); Q.gestos = [1, 3]; }
    else { Q.animo = rie(GOLPE.pedo2 + 3); Q.gestos = [1, 4]; }
    const titila = 1 + 0.03 * Math.sin(t * 9) + 0.02 * Math.sin(t * 23);
    M.focos = [
      { p: [1.0, 5.4, 4.4], a: [0, 1.1, 0.1], r: 11, abre: 26, borde: 0.75, color: '#fff0d2', k: 0.75 },
      { p: [0, 4.6, -3.0], r: 8.5, color: '#ffc878', k: 0.62 * titila },
      { p: [0, 2.6, -6.4], r: 6.0, color: '#9a78ff', k: 0.75 },
      { p: [-3.4, 2.2, -1.2], r: 4.4, color: '#ffab52', k: 0.62 * titila },
      { p: [3.4, 2.2, -1.2], r: 4.4, color: '#ffab52', k: 0.62 * titila },
      { p: [0, 4.4, 5.0], r: 9, color: '#ffd8a0', k: 0.3 },
    ];
  });
  M.base = { mundo: 0.35, figuras: 0.6 };
}
// ================================================================================================ la silla por dentro
/** cristal turquesa: el borde brilla y el centro deja ver; por encima de `uY` (m del mundo) todavía es la silla de oro */
const CRISTAL_VS = 'varying vec3 vN, vV, vP; varying vec2 vU; void main(){ vU = uv; vP = ( modelMatrix * vec4( position, 1.0 ) ).xyz; vec4 mv = modelViewMatrix * vec4( position, 1.0 ); vV = normalize( - mv.xyz ); vN = normalize( normalMatrix * normal ); gl_Position = projectionMatrix * mv; }';
const CRISTAL_FS = `uniform sampler2D tC; uniform float uY, uK; varying vec3 vN, vV, vP; varying vec2 vU;
  void main(){ vec3 N = normalize( vN ); float nv = abs( dot( N, normalize( vV ) ) ), f = 1.0 - nv;
    float linea = 1.0 - smoothstep( 0.0, 0.07, abs( vP.y - uY ) );
    if ( vP.y > uY ) { vec3 c = texture2D( tC, vU ).rgb; gl_FragColor = vec4( c * ( 0.16 + 0.5 * pow( nv, 0.8 ) ) + linea * vec3( 0.35, 1.0, 0.95 ), 1.0 ); return; }
    float b = smoothstep( 0.22, 0.92, f ), luz = pow( max( dot( N, normalize( vec3( -0.45, 0.75, 0.5 ) ) ), 0.0 ), 9.0 );
    vec3 c = mix( vec3( 0.02, 0.20, 0.27 ), vec3( 0.20, 0.92, 0.88 ), b ) + vec3( 0.55, 0.9, 0.85 ) * luz * 0.5;
    gl_FragColor = vec4( ( c + linea * vec3( 0.4, 1.1, 1.0 ) ) * uK, clamp( 0.17 + 0.66 * b + 0.45 * luz + linea, 0.0, 1.0 ) ); }`;
/** giro de la silla: de frente, la espalda en «tank», de lado en «pipes» y otra vez de frente en «bellows» */
const GIRO: [number, number][] = [[E.s10 + 5, 0], [di('tank') - 5, PI - 0.55], [fin('back') + 5, PI - 0.25], [di('pipes') + 1, 2 * PI - 1.05], [fin('arms', 1) + 4, 2 * PI - 0.82], [di('bellows') + 1, 2 * PI - 0.34], [E.s12 - 1, 2 * PI - 0.12]];
const porLlaves = (L: [number, number][], f: number) => {
  if (f <= L[0][0]) return L[0][1];
  for (let i = 1; i < L.length; i++) if (f <= L[i][0]) return L[i - 1][1] + (L[i][1] - L[i - 1][1]) * suave((f - L[i - 1][0]) / (L[i][0] - L[i - 1][0]));
  return L[L.length - 1][1];
};
/** la línea de luz que convierte el oro en cristal, de abajo arriba */
const BARRE: [number, number] = [E.s11 - 24, E.s11 - 4];
export function rayosx(M: Mundo) {
  const R = M.root;
  salon(M, R, { velas: false });
  const V = new THREE.Group();
  V.position.set(0, TARIMA, 0);
  R.add(V);
  const oro = ponerEscultura(V, 'sillat', 0, 0, 0, 1, 0, ORO);
  const U = { tC: { value: imagenDe('sillat') }, uY: { value: -1 }, uK: { value: 1 } };
  const antes = new THREE.MeshBasicMaterial({ colorWrite: false, transparent: true });
  const vidrio = new THREE.ShaderMaterial({ uniforms: U, vertexShader: CRISTAL_VS, fragmentShader: CRISTAL_FS, transparent: true, depthWrite: false });
  const cristal = new THREE.Group();
  V.add(cristal);
  oro.children.forEach((c) => {
    const g = (c as THREE.Mesh).geometry;
    for (const [m, o] of [[antes, 3], [vidrio, 4]] as const) {
      const q = new THREE.Mesh(g, m);
      q.renderOrder = o;
      q.layers.set(NOINK);
      cristal.add(q);
    }
  });
  // --- lo que lleva dentro
  const D = new THREE.Group();
  V.add(D);
  const cobre: OpcEscultura = { luz: 0.55, propia: 0.16, brillo: '#e0a080', pulido: 44 };
  const deposito = ponerEscultura(D, 'deposito', 0, 0.97, -0.545, 1, PI, cobre);
  const tubos = new THREE.Group();
  D.add(tubos);
  for (const q of [1, -1]) ponerEscultura(tubos, 'tuberia', 0, 0, 0, 1, 0, cobre).scale.x = q;
  const FU = new THREE.Group();
  FU.position.set(0, 0.15, 0);
  D.add(FU);
  const fuelle = ponerEscultura(FU, 'fuelle', 0, 0, 0, 1, 0, { luz: 0.55, propia: 0.16, brillo: '#a07850', pulido: 30 });
  const bocina = ponerEscultura(D, 'bocina', 0, 0.25, 0.37, 1, 0, { luz: 0.55, propia: 0.14, brillo: '#e8c060', pulido: 60 });
  // agua por las cuatro boquillas en «pipes»
  const J = [1, -1].flatMap((q) => [
    chorro(D, [[q * 0.39, 0.8, 0.34], [q * 0.33, 0.86, 0.52], [q * 0.22, 0.8, 0.72], [q * 0.12, 0.6, 0.86]], 0.026, 0.045),
    chorro(D, [[q * 0.36, 0.35, 0.5], [q * 0.35, 0.42, 0.68], [q * 0.33, 0.33, 0.86], [q * 0.31, 0.06, 0.98]], 0.024, 0.042),
  ]);
  const gotas = salpica(D, [[0.12, 0.58, 0.88], [-0.12, 0.58, 0.88], [0.31, 0.05, 0.98], [-0.31, 0.05, 0.98]], 40, { v: 1.4, r: 0.022 });
  // --- letreros de latón: siempre de cara a la cámara
  const letrero = (n: string, f0: number, f1: number, k: number, donde: (cam: THREE.PerspectiveCamera) => P3) => {
    const g = ponerEscultura(R, n, 0, 0, 0, k, 0, { luz: 0.7, propia: 0.22, brillo: '#c9a050', pulido: 50, sombra: false });
    M.anim.push((t, cam) => {
      const f = t * 30, a = rebote((f - f0) / 8) * (1 - suave((f - f1) / 5));
      g.visible = a > 0.01;
      const p = donde(cam);
      g.position.set(...p);
      g.scale.setScalar(Math.max(0.01, k * a));
      g.rotation.set(0, Math.atan2(cam.position.x - p[0], cam.position.z - p[2]), 0.05 * Math.sin(t * 5) + 0.35 * (1 - rebote((f - f0) / 11)));
    });
  };
  // --- las tres cosas a las que se parece
  const cojin = ponerEscultura(R, 'cojinp', 0, 0, 0, 1, 0, { luz: 0.6, propia: 0.08, brillo: '#ffb0d0', pulido: 40 });
  const esposas = ponerEscultura(R, 'esposas', 0, 0, 0, 1, 0, { luz: 0.55, propia: 0.08, brillo: '#d8e0f0', pulido: 70 });
  const pistola = ponerEscultura(R, 'pistola', 0, 0, 0, 1, 0, { luz: 0.6, propia: 0.08, brillo: '#c0ffc0', pulido: 50 });
  // --- aros de luz en la tarima, haz de arriba y línea del barrido
  const aro = (r0: number, r1: number, y: number, k: number) => {
    const m = new THREE.Mesh(new THREE.RingGeometry(r0, r1, 96).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ color: '#52e8e0', transparent: true, opacity: k, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
    m.position.y = y;
    m.layers.set(NOINK);
    m.renderOrder = 5;
    R.add(m);
    return m;
  };
  aro(1.36, 1.4, TARIMA + 0.02, 0.5);
  aro(1.88, 1.93, 0.02, 0.4);
  const linea = aro(0.92, 1.12, 0, 0.55);
  const haz = cono(R, [0, 6.1, 0.3], [0, 0.25, 0.1], 0.35, 1.8, '#7fe8ff', 0.1);
  polvillo(M, 80, [0, 1.8, 0.3], [3.4, 3.4, 3.4], '#9ff4ff', 0.6);
  const deFrente = (r: number, y: number) => (cam: THREE.PerspectiveCamera): P3 => {
    const a = Math.atan2(cam.position.x, cam.position.z);
    return [r * Math.sin(a), y, r * Math.cos(a)];
  };
  letrero('placaw', di('water', 1) + 1, fin('back') + 6, 1.1, deFrente(0.95, 2.06));
  letrero('placap', di('pipes'), fin('arms', 1) + 4, 1.0, deFrente(0.95, 1.72));
  letrero('placaf', di('seat', 1) - 1, E.s12 + 2, 1.12, () => [0, 1.12, 0.86]);
  const sube = (f: number) => 0.2 + 3.1 * suave((f - BARRE[0]) / (BARRE[1] - BARRE[0]));
  const pasa = (yc: number) => { let f = BARRE[0]; while (f < BARRE[1] && sube(f) < yc) f += 0.25; return f; };
  const dentro = ([[deposito, 1.62], [tubos, 1.05], [FU, 0.6], [bocina, 0.56]] as [THREE.Object3D, number][]).map(([o, yc]) => { o.userData.y = o.position.y; return [o, yc, pasa(yc)] as const; });
  M.anim.push((t) => {
    const f = t * 30;
    const s12 = f >= E.s12;
    // el barrido: oro → cristal al empezar, y cristal → oro para la comparación
    const y = f < E.s12 ? sube(f) : 3.3 - 3.2 * suave((f - E.s12) / 12);
    const enCristal = f >= BARRE[0] && f < E.s12 + 12;
    oro.visible = !enCristal;
    cristal.visible = enCristal;
    D.visible = enCristal;
    U.uY.value = y;
    linea.visible = enCristal && ((f > BARRE[0] && f < BARRE[1]) || s12);
    linea.position.y = y;
    V.rotation.y = s12 ? 0 : porLlaves(GIRO, f);
    // cada pieza aparece cuando la luz pasa por su mitad (antes, su contorno se veía a través del oro)
    for (const [o, yc, f0] of dentro) {
      o.visible = y > yc;
      const k = f < E.s12 ? 0.55 + 0.45 * rebote((f - f0) / 7) : 1;
      o.scale.set(k, k, k);
      o.position.y = o.userData.y + (1 - k) * (yc - TARIMA - o.userData.y);
    }
    // fuelle: dos apretones y la bocina responde
    const ap = (a: number) => suave((f - a) / 5) * (1 - suave((f - a - 9) / 9));
    const k = Math.max(0.55 * ap(di('bellows') + 1), ap(di('seat', 1) - 2));
    fuelle.scale.set(1 + 0.06 * k, 1 - 0.62 * k, 1 + 0.06 * k);
    bocina.scale.multiplyScalar(1 + 0.22 * k * (1 + 0.25 * Math.sin(f * 2.4)));
    bocina.position.y -= 0.01 * k; // casi nada: hinchada y más baja, el borde se metía en la alfombra
    const a = uno((f - di('pipes') - 2) / 11), b = uno((f - fin('arms', 1) - 1) / 7);
    for (const j of J) { j.llena(b, a); j.U.uT.value = t; }
    gotas(t, a > 0.95 && b < 0.3 ? 1 : 0);
    // --- S12: llegan una a una, con su palabra, y se quedan flotando
    const llega = (o: THREE.Object3D, f0: number, d: P3, p: P3, k1: number, giro: number, fase: number) => {
      const u = rebote((f - f0) / 10), v = suave((f - f0) / 8);
      o.visible = f >= f0 && f < E.s13;
      o.position.set(d[0] + (p[0] - d[0]) * v, d[1] + (p[1] - d[1]) * v + 0.035 * Math.sin(t * 3.1 + fase), d[2] + (p[2] - d[2]) * v);
      o.scale.setScalar(Math.max(0.01, k1 * u));
      o.rotation.set(0, giro * (1 - v) * 5 + 0.16 * Math.sin(t * 2.3 + fase), 0.07 * Math.sin(t * 2.7 + fase) + 0.5 * giro * (1 - u));
    };
    llega(cojin, di('whoopee') - 1, [-2.4, 2.6, 2.4], [0, 1.42, 0.75], 1.08, 1, 0);
    llega(esposas, di('handcuffs') - 1, [2.4, 1.6, 2.4], [0, 0.72, 1.45], 1.0, -1, 1.7);
    llega(pistola, di('water', 2) - 1, [-2.2, 3.4, 2.4], [0.06, 2.55, 0.8], 1.0, 1, 3.1);
    // --- luces: se apagan las velas y queda un foco turquesa; en la comparación entra uno cálido de frente
    const osc = suave((f - E.s10 - 1) / 9), c = suave((f - E.s12) / 10);
    haz.uK.value = 0.1 * osc;
    U.uK.value = 0.9;
    M.focos = [
      { p: [0, 6.0, 1.4], a: [0, 0.6, 0.1], r: 10, abre: 20, borde: 0.7, color: '#fff4e2', k: 1.0 * osc },
      { p: [0.9, 2.5, 4.6], r: 7.5, color: '#ffe6c4', k: 0.55 + 0.25 * c },
      { p: [0, 2.4, -4.4], r: 6.0, color: '#7a4cff', k: 0.6 },
      { p: [-3.6, 1.5, 0.4], r: 4.6, color: '#2fd0d8', k: 0.55 * osc },
      { p: [3.6, 1.5, 0.4], r: 4.6, color: '#2fd0d8', k: 0.55 * osc },
      { p: [0, 4.6, -2.6], r: 9.5, color: '#ffc878', k: 0.62 * (1 - osc) },
    ];
    M.base.mundo = 0.35 - 0.25 * osc;
    M.base.figuras = 0.62 - 0.2 * osc;
  });
}
// ================================================================================================ el castillo, el foso y el puente
/** escala, sitio del castillo y altura del agua */
const KC = 8.5, ZC = -72, AGUA = -1.3;
/** agua del foso: ondas grandes de borde limpio; deja ver debajo el castillo puesto del revés, que hace de reflejo */
const FOSO_FS = `uniform float uT; uniform vec3 uCerca, uMedio, uLejos, uC1; varying vec3 vP;
float h2( vec2 p ){ p = fract( p * vec2( 123.34, 456.21 ) ); p += dot( p, p + 45.32 ); return fract( p.x * p.y ); }
float n2( vec2 p ){ vec2 i = floor( p ), f = fract( p ); f = f * f * ( 3.0 - 2.0 * f );
  return mix( mix( h2( i ), h2( i + vec2( 1.0, 0.0 ) ), f.x ), mix( h2( i + vec2( 0.0, 1.0 ) ), h2( i + vec2( 1.0, 1.0 ) ), f.x ), f.y ); }
vec2 ondas( vec2 q ){ q.y += 0.30 * sin( q.x * 1.7 + uT * 0.6 ); float a = n2( q ) * 0.66 + n2( q * 2.13 + vec2( 3.7, uT * 0.3 ) ) * 0.34, w = fwidth( a ) + 0.022;
  return vec2( smoothstep( 0.63 - w, 0.63 + w, a ), 1.0 - smoothstep( 0.34 - w, 0.34 + w, a ) ); }
void main(){
  float D = length( vP - cameraPosition ), el = degrees( atan( abs( cameraPosition.y - vP.y ) + 0.6, length( ( vP - cameraPosition ).xz ) ) );
  vec3 c = mix( uLejos, uMedio, smoothstep( 1.0, 7.0, el ) ); c = mix( c, uCerca, smoothstep( 6.0, 24.0, el ) );
  float l = log2( max( D, 1.0 ) / 7.0 ), i0 = floor( l ), k = smoothstep( 0.15, 0.85, fract( l ) );
  vec2 p = vec2( vP.x * 0.42, ( vP.z + uT * 0.16 ) * 1.5 );
  vec2 o = mix( ondas( p / exp2( i0 ) + i0 * 17.3 ), ondas( p / exp2( i0 + 1.0 ) + ( i0 + 1.0 ) * 17.3 ), k );
  c = mix( c, uC1, o.x * 0.36 ); c *= 1.0 - 0.2 * o.y;
  gl_FragColor = vec4( c, 0.62 + 0.24 * o.x + 0.1 * o.y );
}`;
/** cisne de perfil sobre el agua (mira a +x): cartel con su contorno, como los personajes */
const CISNE = () =>
  ctex('cisne', 512, 420, (g) => {
    const cuerpo = () => {
      g.beginPath();
      g.moveTo(40, 300);
      g.bezierCurveTo(60, 200, 170, 170, 260, 190);
      g.bezierCurveTo(330, 206, 352, 236, 372, 230);
      g.bezierCurveTo(412, 216, 392, 160, 372, 120);
      g.bezierCurveTo(352, 78, 372, 34, 416, 34);
      g.bezierCurveTo(452, 34, 470, 60, 462, 88);
      g.bezierCurveTo(446, 100, 424, 92, 420, 104);
      g.bezierCurveTo(424, 150, 470, 210, 452, 280);
      g.bezierCurveTo(436, 350, 330, 372, 230, 368);
      g.bezierCurveTo(120, 364, 30, 350, 40, 300);
      g.closePath();
    };
    g.lineJoin = g.lineCap = 'round';
    cuerpo(); g.lineWidth = 22; g.strokeStyle = '#241726'; g.stroke();
    g.fillStyle = '#fbf6f2'; g.fill();
    g.save(); cuerpo(); g.clip();
    g.fillStyle = 'rgba(150,110,170,0.32)'; g.beginPath(); g.ellipse(220, 392, 260, 92, 0, 0, 7); g.fill();
    g.restore();
    g.beginPath(); g.moveTo(96, 250); g.bezierCurveTo(150, 208, 250, 214, 330, 268); g.bezierCurveTo(280, 330, 170, 326, 96, 250); g.closePath();
    g.fillStyle = '#ffffff'; g.fill(); g.lineWidth = 9; g.stroke();
    for (const [x, y] of [[150, 286], [198, 300], [248, 302]]) { g.beginPath(); g.moveTo(x, y - 26); g.quadraticCurveTo(x + 26, y - 4, x + 50, y - 22); g.stroke(); }
    // pico, antifaz y ojo
    g.beginPath(); g.moveTo(452, 62); g.quadraticCurveTo(496, 72, 500, 96); g.quadraticCurveTo(476, 104, 450, 92); g.closePath();
    g.fillStyle = '#ff8a1e'; g.fill(); g.lineWidth = 10; g.stroke();
    g.fillStyle = '#241726'; g.beginPath(); g.ellipse(426, 66, 8, 10, 0, 0, 7); g.fill();
  });
/** bandera de Dinamarca de dos picos, ondeando hacia +x desde su asta */
const DANEBROG = () =>
  ctex('danebrog', 420, 260, (g) => {
    g.fillStyle = '#d2182e'; g.fillRect(0, 0, 420, 260);
    g.fillStyle = '#fff8ee'; g.fillRect(108, 0, 44, 260); g.fillRect(0, 108, 420, 44);
  });
function danebrog(M: Mundo, R: THREE.Object3D, L: { p: P3; k: number }[]) {
  const plana = new THREE.PlaneGeometry(1.6, 1, 28, 8).translate(0.8, -0.5, 0);
  const at = plana.attributes.position as THREE.BufferAttribute;
  // los dos picos: el borde de fuera se recoge hacia el centro
  for (let i = 0; i < at.count; i++) {
    const u = at.getX(i) / 1.6, w = Math.abs(at.getY(i) + 0.5) / 0.5;
    at.setX(i, 1.6 * u * (1 - 0.27 * (1 - w) * u * u * u));
  }
  const b = (at.array as Float32Array).slice();
  const m = lam('danebrog', () => ({ map: DANEBROG(), side: THREE.DoubleSide, emissive: '#ffffff', emissiveMap: DANEBROG(), emissiveIntensity: 0.42 }));
  for (const q of L) {
    const f = mesh(plana, m);
    f.position.set(...q.p);
    f.scale.setScalar(q.k);
    R.add(f);
  }
  M.anim.push((t) => {
    for (let i = 0; i < at.count; i++) {
      const x = b[i * 3], a = x / 1.6;
      at.setZ(i, 0.2 * a * Math.sin(t * 5.6 - x * 4.2) + 0.05 * a * Math.sin(t * 9 - x * 8 + b[i * 3 + 1] * 3));
      at.setY(i, b[i * 3 + 1] + 0.05 * a * Math.sin(t * 5.6 - x * 4.2 + 1.2));
    }
    at.needsUpdate = true;
    plana.computeVertexNormals();
  });
}
/** antorchas del puente: asta de hierro, cestillo y fuego */
function antorchas(M: Mundo, R: THREE.Object3D, L: P3[], alto: number) {
  const hierro = lam('antorchaH', () => ({ color: '#3a3040' }));
  for (const [x, y, z] of L) {
    barra(R, [x, y, z], [x, y + alto, z], 0.035, hierro, true);
    const c = mesh(new THREE.CylinderGeometry(0.17, 0.08, 0.26, 10, 1, true), lam('antorchaC', () => ({ color: '#4a3a44', side: THREE.DoubleSide })));
    c.position.set(x, y + alto + 0.1, z);
    R.add(c);
    halo(R, x, y + alto + 0.45, z, '#ffa040', 2.2, 0.5);
  }
  llamas(M, R, L.map(([x, y, z]) => ({ p: [x, y + alto + 0.06, z] as P3, k: 3.6 })));
}
export function castillorey(M: Mundo) {
  const R = M.root;
  const piedra: OpcEscultura = { luz: 0.55, tinte: '#ffe6c8' };
  // --- agua con el castillo del revés debajo
  const u = (h: string) => ({ value: untone(h) });
  const U = { uT: { value: 0 }, uCerca: u('#243a96'), uMedio: u('#6a4ab0'), uLejos: u('#d87ab8'), uC1: u('#ffb0c4') };
  const agua = new THREE.Mesh(new THREE.PlaneGeometry(420, 200).rotateX(-PI / 2), new THREE.ShaderMaterial({ uniforms: U, transparent: true, vertexShader: 'varying vec3 vP; void main(){ vP = ( modelMatrix * vec4( position, 1.0 ) ).xyz; gl_Position = projectionMatrix * viewMatrix * vec4( vP, 1.0 ); }', fragmentShader: FOSO_FS }));
  agua.position.set(0, AGUA, -60);
  R.add(agua);
  M.anim.push((t) => (U.uT.value = t));
  const castillo: OpcEscultura = { luz: 0.55, propia: 0.05, brillo: '#c9a070', pulido: 20 };
  ponerEscultura(R, 'castillod', 0, 0, ZC, KC, 0, castillo);
  const reves = ponerEscultura(R, 'castillod', 0, 2 * AGUA, ZC, KC, 0, { ...castillo, tinte: '#a890d8', sombra: false });
  reves.scale.y = -KC;
  // --- la isla: muro de contención, praderas, camino y setos
  const zi = ZC + 21;
  const hierba = lam('hierbaC', () => ({ color: '#4f8a3a' }));
  caja(R, 200, 1.5, 60, hierba, 0, -1.52, zi - 30.2);
  for (const s of [1, -1]) {
    pared(R, 'murogruta', s > 0 ? [2.7, zi] : [-62.7, zi], s > 0 ? [62.7, zi] : [-2.7, zi], 1.6, { ...piedra, tinte: '#ffd8b8' }, AGUA - 0.35);
    caja(R, 60, 0.16, 0.5, lam('albardilla', () => ({ color: '#e8c89a' })), s * 32.7, -0.06, zi);
  }
  piso(R, 'sueloc', -4.2, 4.2, ZC + 9, zi + 0.4, piedra, 0.02);
  const T: { x: number; z: number; k: number }[] = [];
  for (const s of [1, -1]) for (const [x, z, k] of [[6.5, zi - 3, 1.25], [6.5, zi - 8, 1.35], [12, zi - 4, 1.5], [18, zi - 5, 1.7], [24, zi - 4, 1.6], [30, zi - 6, 1.7]] as const) T.push({ x: s * x, z, k: k * 1.5 });
  siembra(R, 'topiario', T, { luz: 0.5 });
  const V = [new THREE.Color('#5f9a4a'), new THREE.Color('#d8863a'), new THREE.Color('#c25a3a'), new THREE.Color('#e0b04a'), new THREE.Color('#4a7a4a')];
  siembra(R, 'copalejos', Array.from({ length: 46 }, (_, i) => {
    const s = i % 2 ? 1 : -1, x = s * (27 + 70 * hh(i, 71)), k = 2.6 + 2.6 * hh(i, 72);
    return { x, y: 1.2 * k * (0.7 + 0.4 * hh(i, 73)), z: ZC - 16 + 34 * hh(i, 74), k, yaw: 6.28 * hh(i, 75), c: V[i % 5] };
  }), { luz: 0.5 });
  // --- el puente
  piso(R, 'sueloc', -2.4, 2.4, zi, 9, piedra, 0);
  alfombra(R, 0, (9 + zi) / 2, 2.1, 9 - zi, { campo: '#a81f36', a: '#c8344a', b: '#8a1428', borde: '#7a1026', oro: '#e8b84a', crema: '#ffe9b8', tile: 0.9, bw: 0.28 });
  const KP = 0.72, n = Math.ceil((9 - zi) / (3 * KP));
  siembra(R, 'pretil', [1, -1].flatMap((s) => Array.from({ length: n }, (_, i) => ({ x: s * 2.42, z: 9 - 3 * KP * i, k: KP, yaw: PI / 2 }))), { luz: 0.55, brillo: '#e0b060', pulido: 40 });
  for (const s of [1, -1]) {
    pared(R, 'murogruta', s > 0 ? [2.6, 9] : [-2.6, zi], s > 0 ? [2.6, zi] : [-2.6, 9], 1.7, { ...piedra, tinte: '#ffd8b8' }, AGUA - 0.4);
  }
  // antorchas y banderas, por turnos a los dos lados
  const A: P3[] = [], B: { p: P3; k: number }[] = [];
  const asta = lam('astaD', () => ({ color: '#f2c14a' }));
  for (let i = 0; i < 9; i++)
    for (const s of [1, -1]) {
      const z = 9 - 3 * KP * (3 + 3 * i);
      if (i % 2 === 0 || i === 1) A.push([s * 2.86, 0, z]);
      else {
        barra(R, [s * 2.86, -0.4, z], [s * 2.86, 4.3, z], 0.045, asta, true);
        const o = mesh(new THREE.SphereGeometry(0.1, 14, 10), asta);
        o.position.set(s * 2.86, 4.38, z);
        R.add(o);
        B.push({ p: [s * 2.86, 4.22, z], k: 1.15 });
      }
    }
  antorchas(M, R, A, 2.3);
  // en las agujas de las torres
  for (const [x, z, y, k] of [[-1.86, 0.22, 3.86, 4.6], [1.86, 0.22, 3.86, 4.6]] as const) B.push({ p: [x * KC, y * KC + 1.4, ZC + z * KC], k });
  for (const s of [1, -1]) barra(R, [s * 1.86 * KC, 3.7 * KC, ZC + 0.22 * KC], [s * 1.86 * KC, 3.86 * KC + 1.6, ZC + 0.22 * KC], 0.12, asta, true);
  danebrog(M, R, B);
  // --- cisnes
  const mc = new THREE.MeshBasicMaterial({ map: CISNE(), alphaTest: 0.5, side: THREE.DoubleSide, color: new THREE.Color(0.86, 0.78, 0.84) });
  for (const [x, z, k, d, f] of [[-6.2, -9, 1.5, 1, 0], [-8.6, -12.5, 1.3, 1, 2], [6.4, -14, 1.5, -1, 4], [9.5, -21, 1.6, -1, 1]] as const) {
    const c = new THREE.Mesh(new THREE.PlaneGeometry(1.22, 1), mc);
    c.layers.set(NOINK);
    c.scale.set(k * d, k, 1);
    R.add(c);
    M.anim.push((t) => c.position.set(x + d * 0.22 * t, AGUA + 0.36 * k + 0.03 * Math.sin(t * 2 + f), z));
  }
  polvillo(M, 60, [0, 2.4, -6], [9, 5, 16], '#ffd8a0', 0.5);
  M.base = { mundo: 0.8, figuras: 0.86 };
  M.anim.push((t) => {
    const w = 1 + 0.08 * Math.sin(t * 9.3) + 0.06 * Math.sin(t * 5.1);
    M.focos = [
      { p: [1.6, 2.7, 4.2], r: 6.5, color: '#ffcf96', k: 0.55 },
      { p: [2.86, 2.8, 2.5], r: 6, color: '#ff9a40', k: 0.5 * w },
      { p: [-2.86, 2.8, 2.5], r: 6, color: '#ff9a40', k: 0.5 * w },
      { p: [0, 6, ZC + 16], a: [0, 14, ZC + 8], r: 44, abre: 62, borde: 0.9, color: '#ffb45a', k: 0.8 },
    ];
  });
}
// ================================================================================================ la gruta del vino
/** cadena de eslabones por una curva; `pon(a, b)` enseña el tramo de a a b (0..1) */
function cadena(R: THREE.Object3D, pts: P3[], r = 0.034) {
  const c = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)));
  const n = Math.floor(c.getLength() / (r * 1.75));
  const m = new THREE.InstancedMesh(new THREE.TorusGeometry(r, r * 0.34, 8, 16).scale(1.3, 0.86, 1), lam('cadenaS', () => ({ color: '#c4c9d8' })), n);
  m.castShadow = true;
  m.frustumCulled = false;
  R.add(m);
  const X = new THREE.Vector3(1, 0, 0), q = new THREE.Quaternion(), g = new THREE.Quaternion(), M4 = new THREE.Matrix4(), p = new THREE.Vector3(), t = new THREE.Vector3(), uno3 = new THREE.Vector3(1, 1, 1), nada = new THREE.Vector3(0, 0, 0);
  return (a: number, b: number) => {
    m.visible = b > a;
    for (let i = 0; i < n; i++) {
      const u = (i + 0.5) / n;
      c.getPointAt(u, p);
      c.getTangentAt(u, t);
      q.setFromUnitVectors(X, t).multiply(g.setFromAxisAngle(X, i % 2 ? PI / 2 : 0.15));
      m.setMatrixAt(i, M4.compose(p, q, u >= a && u <= b ? uno3 : nada));
    }
    m.instanceMatrix.needsUpdate = true;
  };
}
/** pendón rojo, blanco y rojo de Austria, con flecos de oro y pliegues */
const PENDON = () =>
  ctex('pendonAt', 256, 640, (g) => {
    g.fillStyle = '#c8202e'; g.fillRect(0, 0, 256, 640);
    g.fillStyle = '#fbf3e6'; g.fillRect(0, 205, 256, 205);
    g.fillStyle = '#f2c14a'; g.fillRect(0, 596, 256, 44); g.fillRect(0, 0, 256, 16);
    g.strokeStyle = '#8a5a12'; g.lineWidth = 5;
    for (let x = 6; x < 256; x += 14) { g.beginPath(); g.moveTo(x, 604); g.lineTo(x, 640); g.stroke(); }
    for (let i = 0; i < 6; i++) { const x = 22 + i * 42, d = g.createLinearGradient(x, 0, x + 26, 0); d.addColorStop(0, 'rgba(40,0,30,0)'); d.addColorStop(0.5, 'rgba(40,0,30,0.26)'); d.addColorStop(1, 'rgba(40,0,30,0)'); g.fillStyle = d; g.fillRect(x, 16, 26, 580); }
  });
export function gruta(M: Mundo) {
  const R = M.root;
  const X = 3.7, Z0 = -3.7, Z1 = 7, H = 2.7, B = 1.75;
  const roca: OpcEscultura = { luz: 0.62, tinte: '#e6cccc' };
  piso(R, 'sueloc', -X, X, Z0, Z1, { luz: 0.5, tinte: '#b8a0b0', brillo: '#7a5050', pulido: 18 });
  pared(R, 'murogruta', [-X, Z0], [X, Z0], 4.6, roca);
  pared(R, 'murogruta', [-X, Z1], [-X, Z0], 3.0, roca);
  pared(R, 'murogruta', [X, Z0], [X, Z1], 3.0, roca);
  // bóveda de cañón y sus arcos
  const LB = 8.8;
  lamina(R, 'sueloc', [0, LB], [-Z1, -Z0], 40, 1, (u, w) => [X * Math.cos((PI * u) / LB), H + B * Math.sin((PI * u) / LB), -w], { luz: 0.42, tinte: '#a08498' });
  const arco = lam('arcoG', () => ({ color: '#c0988c' }));
  for (const z of [-3.45, -1.2, 1.1, 3.4]) {
    const c = new THREE.CatmullRomCurve3(Array.from({ length: 25 }, (_, i) => new THREE.Vector3((X - 0.06) * Math.cos((PI * i) / 24), H + (B - 0.06) * Math.sin((PI * i) / 24), z)));
    const m = mesh(new THREE.TubeGeometry(c, 48, 0.15, 8, false), arco);
    R.add(m);
    for (const s of [1, -1]) {
      caja(R, 0.36, H, 0.4, arco, s * (X - 0.12), 0, z);
      caja(R, 0.56, 0.16, 0.58, arco, s * (X - 0.12), H - 0.1, z);
    }
  }
  // toneles a los dos lados y al fondo
  const tonel: OpcEscultura = { luz: 0.5, propia: 0.03, brillo: '#c08a50', pulido: 26 };
  for (const [x, y, z, k, w] of [
    [-2.85, 0.72, -2.55, 1, 0.12], [-1.62, 0.72, -2.7, 1, 0], [-2.22, 1.78, -2.62, 1, 0.05], [1.66, 0.72, -2.7, 1, 0], [2.9, 0.72, -2.55, 1, -0.12], [2.26, 1.78, -2.62, 1, -0.05],
    [-2.75, 0.72, 0.1, 1, 0.9], [2.85, 0.72, -0.1, 1, -0.9], [-2.7, 0.72, 2.0, 1, 1.0], [2.75, 0.72, 2.0, 1, -1.0],
  ] as const) ponerEscultura(R, 'barrilv', x, y, z, k, w, tonel);
  // pendones
  for (const x of [-0.98, 0.98]) {
    const g = new THREE.PlaneGeometry(0.86, 2.15, 20, 4), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) p.setZ(i, 0.045 * Math.sin(p.getX(i) * 22));
    g.computeVertexNormals();
    const m = mesh(g, lam('pendonM', () => ({ map: PENDON(), side: THREE.DoubleSide })));
    m.position.set(x, 2.95, Z0 + 0.3);
    R.add(m);
    barra(R, [x - 0.52, 4.04, Z0 + 0.3], [x + 0.52, 4.04, Z0 + 0.3], 0.03, lam('astaD', () => ({ color: '#f2c14a' })), true);
  }
  const C: [number, number, number][] = [[-1.28, -1.35, 0.95], [1.36, -1.45, 0.95], [-1.95, 1.0, 1], [2.02, 0.85, 1]];
  const FL = C.flatMap(([x, z, k]) => PUNTAS(x, 0, z, k, 0.3));
  for (const [x, z, k] of C) {
    ponerEscultura(R, 'candelabro', x, 0, z, k, 0.3, ORO);
    halo(R, x, 1.95 * k, z, '#ffb050', 2.3, 0.5);
  }
  llamas(M, R, FL.map((q) => ({ ...q, k: (q.k ?? 1) * 1.25 })));
  // --- la silla y sus cadenas escondidas
  const G = new THREE.Group();
  R.add(G);
  ponerEscultura(G, 'sillah', 0, 0, -0.08, 1.06, 0, /* un pelín atrás: las arrugas del asiento se colaban en la barriga */ { luz: 0.5, propia: 0.05, brillo: '#c8a070', pulido: 40 });
  const K = [1, -1].map((s) => cadena(G, [[s * 0.5, 1.5, -0.28], [s * 0.46, 1.36, 0.2], [s * 0.3, 1.16, 0.62], [s * 0.1, 1.0, 0.7], [-s * 0.12, 0.88, 0.7], [-s * 0.32, 0.76, 0.6], [-s * 0.5, 0.66, 0.24], [-s * 0.52, 0.6, -0.1]]));
  const Q = ponerEscultura(G, 'candado', 0, 0.8, 0.77, 0.85, 0, { luz: 0.5, propia: 0.05, brillo: '#c9a050', pulido: 46 });
  // --- la copa gigante
  const V = ponerEscultura(R, 'copon', 0, 0, 1.0, 1.05, 0, { luz: 0.55, propia: 0.08, brillo: '#fff0d8', pulido: 70 });
  // por debajo del pie: la escultura está abierta por el suelo y al beber se veía hueca
  const pie = new THREE.Mesh(new THREE.LatheGeometry([[0, 0.042], [0.075, 0.038], [0.105, 0.022], [0.15, 0.016], [0.185, 0.004], [0.203, 0.006]].map(([x, y]) => new THREE.Vector2(x, y)), 48), lam('pieCopon', () => ({ side: THREE.DoubleSide, map: ctex('pieCopon', 8, 256, (g) => {
    const d = g.createLinearGradient(0, 256, 0, 0); // del centro (abajo) al borde
    for (const [q, c] of [[0, '#8a4a16'], [0.16, '#b8692a'], [0.2, '#f6b650'], [0.36, '#e39a34'], [0.41, '#7d3f12'], [0.47, '#ffce74'], [0.66, '#f0a83c'], [0.8, '#d98a2a'], [0.86, '#ffdf9a'], [1, '#e09a38']] as const) d.addColorStop(q, c);
    g.fillStyle = d; g.fillRect(0, 0, 8, 256);
  }) })));
  V.add(pie);
  const sal = salpica(R, [[0.12, 1.05, 1.0], [-0.14, 1.08, 1.05], [0, 1.1, 0.9]], 34, { v: 2.2, r: 0.026, vida: 0.5 });
  (R.children[R.children.length - 1] as THREE.InstancedMesh).material = new THREE.MeshBasicMaterial({ color: untone('#8a1238') });
  polvillo(M, 60, [0, 1.8, 0.5], [6, 3, 6], '#ffc070', 0.6);
  M.anim.push((t) => {
    const f = t * 30;
    const a = suave((f - CADENA[0]) / 8), s = suave((f - CADENA[1]) / 8);
    for (const k of K) k(s, a);
    const c = f >= CADENA[1] ? 0 : rebote((f - CADENA[0] - 7) / 6);
    Q.visible = f > CADENA[0] + 7 && c > 0;
    Q.scale.setScalar(Math.max(0.01, 0.85 * c));
    // copa: cae y rebota, la levanta y la vacía de un trago, y la tira
    const d = f - COPA.cae;
    V.visible = d > -9;
    const cae = d < 0 ? ((-d) / 9) ** 1.6 * 3.4 : 0.16 * Math.abs(Math.sin(Math.min(d, 12) * 0.52)) * Math.exp(-d / 5);
    const b = suave((f - COPA.bebe) / 7), g = 1 - rebote((f - COPA.cae) / 7), z = suave((f - COPA.tira) / 9);
    // la va empinando a tragos hasta apurarla: el pie acaba arriba y se le ve la cara por debajo
    const tr = uno((f - COPA.bebe - 4) / (COPA.tira - COPA.bebe - 6)) * 3, em = (Math.floor(tr) + suave((tr % 1) * 1.6)) / 3;
    const th = -(1.5 + 0.78 * em) * b;
    // la boca del cristal queda pegada a la del invitado
    const py = 1.31 - (1.1 * Math.cos(th) + 0.26 * Math.sin(th)), pz = 0.56 - (1.1 * Math.sin(th) - 0.26 * Math.cos(th));
    V.position.set(-3.4 * z, (cae * (1 - b) + py * b) * (1 - z) + (1.9 - 3.2 * (z - 0.35) ** 2) * z, 1.0 + (pz - 1.0) * b);
    V.rotation.set(th * (1 - z), 0, 6 * z + (d > 0 && d < 20 ? 0.06 * Math.sin(d * 0.9) * Math.exp(-d / 6) : 0));
    const ap = d >= 0 ? g : 0;
    V.scale.set(1.05 * (1 + 0.1 * ap), 1.05 * (1 - 0.14 * ap), 1.05 * (1 + 0.1 * ap));
    sal(t, d >= 0 && d < 11 ? 1 - d / 11 : 0);
    G.position.x = f > CADENA[0] && f < CADENA[0] + 10 ? 0.02 * Math.sin(f * 2.4) : 0;
    const w = 1 + 0.07 * Math.sin(t * 9.7) + 0.05 * Math.sin(t * 5.3 + 1);
    M.focos = [
      { p: [0.6, 3.6, 3.4], a: [0, 1.0, 0.3], r: 8.6, abre: 33, borde: 0.8, color: '#ffdca4', k: 1.15 },
      { p: [-1.95, 2.0, 1.4], r: 4.6, color: '#ff8f3a', k: 0.75 * w },
      { p: [2.02, 2.0, 1.2], r: 4.6, color: '#ff8f3a', k: 0.7 * w },
      { p: [-1.28, 2.0, -1.2], r: 4.2, color: '#ff9a40', k: 0.75 * w },
      { p: [1.36, 2.0, -1.3], r: 4.2, color: '#ff9a40', k: 0.75 * w },
      { p: [0, 3.4, -2.4], r: 4.6, color: '#8a4ad0', k: 0.5 },
    ];
  });
  M.base = { mundo: 0.86, figuras: 0.68 };
}

// ================================================================================================ el museo de hoy
/** plano del muro y su alto */
const ZM = -2.4, HM = 5.0;
/** retratos: x, centro del hueco, tamaño y lo que pone su cartela */
const RETRATOS: [number, number, number, string][] = [[-1.95, 2.42, 1, 'NOT ME'], [0, 2.42, 1, 'NOPE'], [1.95, 2.42, 1, 'WHO? ME?'], [XS, 3.88, 0.92, '']];
const CARTELA = (t: string) =>
  ctex('cartela' + t, 720, 180, (g) => {
    const d = g.createLinearGradient(0, 0, 0, 180);
    d.addColorStop(0, '#ffe08a'); d.addColorStop(0.5, '#e8b23a'); d.addColorStop(1, '#b87f1e');
    g.fillStyle = '#241726'; g.fillRect(0, 0, 720, 180);
    g.fillStyle = d; g.beginPath(); g.roundRect(9, 9, 702, 162, 26); g.fill();
    g.strokeStyle = '#7a4a10'; g.lineWidth = 6; g.beginPath(); g.roundRect(26, 26, 668, 128, 16); g.stroke();
    g.fillStyle = '#7a4a10'; for (const x of [48, 672]) { g.beginPath(); g.arc(x, 90, 9, 0, 7); g.fill(); }
    g.fillStyle = '#2a1710'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '104px Cabina, sans-serif'; g.fillText(t, 360, 96);
  });
/** fondo de retrato antiguo: cortina o paisaje oscuro */
const FONDO = (i: number) =>
  ctex('fondoR' + i, 512, 640, (g) => {
    const P = [['#4a6a5a', '#1f3a38', '#c88a4a'], ['#7a3a4a', '#3a1a2a', '#e8a86a'], ['#3a4f7a', '#1a2444', '#d8a05a'], ['#8a5a2a', '#3a2214', '#ffd28a']][i % 4];
    const d = g.createRadialGradient(256, 240, 40, 256, 300, 460);
    d.addColorStop(0, P[2]); d.addColorStop(0.35, P[0]); d.addColorStop(1, P[1]);
    g.fillStyle = d; g.fillRect(0, 0, 512, 640);
    // cortinón recogido a un lado
    const s = i % 2 ? 1 : -1;
    g.save(); if (s > 0) { g.translate(512, 0); g.scale(-1, 1); }
    g.fillStyle = '#8a2234'; g.beginPath(); g.moveTo(0, 0); g.lineTo(230, 0); g.quadraticCurveTo(150, 190, 92, 330); g.quadraticCurveTo(120, 470, 80, 640); g.lineTo(0, 640); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(40,6,24,0.55)'; g.lineWidth = 12;
    for (const x of [46, 100, 156]) { g.beginPath(); g.moveTo(x, 0); g.quadraticCurveTo(x * 0.72, 190, x * 0.42, 330); g.stroke(); }
    g.strokeStyle = '#f2c14a'; g.lineWidth = 14; g.beginPath(); g.moveTo(0, 318); g.quadraticCurveTo(50, 350, 96, 330); g.stroke();
    g.restore();
  });
/** el lucernario del museo: cristales con luz de día entre nervios verdes y filo dorado (4 x 4 cristales) */
const LUCERNARIO = () =>
  ctex('lucernarioM', 1024, 1024, (g) => {
    const d = g.createLinearGradient(0, 0, 1024, 1024);
    d.addColorStop(0, '#e6f4ff'); d.addColorStop(0.55, '#a9d2f2'); d.addColorStop(1, '#7fb2e2');
    g.fillStyle = d; g.fillRect(0, 0, 1024, 1024);
    g.fillStyle = 'rgba(255,255,255,0.55)';
    for (const [x, y, r] of [[190, 260, 120], [300, 230, 150], [420, 280, 110], [700, 720, 140], [820, 690, 170], [930, 740, 110]]) { g.beginPath(); g.ellipse(x, y, r, r * 0.42, 0, 0, 7); g.fill(); }
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { // brillo en cada cristal
      g.fillStyle = 'rgba(255,255,255,0.28)'; g.beginPath(); g.moveTo(i * 256 + 40, j * 256 + 216); g.lineTo(i * 256 + 96, j * 256 + 216); g.lineTo(i * 256 + 216, j * 256 + 40); g.lineTo(i * 256 + 160, j * 256 + 40); g.closePath(); g.fill();
    }
    for (const [c, w] of [['#1f4438', 34], ['#3a6a56', 22], ['#e0b050', 5]] as const) {
      g.strokeStyle = c; g.lineWidth = w;
      for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 256, 0); g.lineTo(i * 256, 1024); g.stroke(); g.beginPath(); g.moveTo(0, i * 256); g.lineTo(1024, i * 256); g.stroke(); }
    }
  });
/** cordón de terciopelo entre dos puntos */
function cordon(R: THREE.Object3D, a: P3, b: P3, cae = 0.3) {
  const c = new THREE.CatmullRomCurve3([0, 0.18, 0.5, 0.82, 1].map((u) => new THREE.Vector3(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - cae * (1 - (2 * u - 1) ** 2), a[2] + (b[2] - a[2]) * u)));
  const m = mesh(new THREE.TubeGeometry(c, 30, 0.033, 10, false), lam('cordonR', () => ({ color: '#d2203a' })));
  m.castShadow = true;
  R.add(m);
}
export function museosilla(M: Mundo) {
  const R = M.root;
  const x0 = -7, x1 = 19;
  piso(R, 'tarimam', x0, x1, ZM, 9, { luz: 0.5, brillo: '#a07040', pulido: 40 });
  // techo: una franja de escayola junto a la pared y, detrás, el lucernario con la luz del día
  const techo = (z0: number, z1: number, y: number, m: THREE.Material) => {
    const g = new THREE.PlaneGeometry(x1 - x0, z1 - z0).rotateX(PI / 2), uv = g.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) * (x1 - x0)) / 4.4, (uv.getY(i) * (z1 - z0)) / 4.4);
    const q = new THREE.Mesh(g, m);
    q.position.set((x0 + x1) / 2, y, (z0 + z1) / 2);
    R.add(q);
  };
  techo(ZM, -1.42, HM, lam('escayolaM', () => ({ color: '#efe6d4', emissive: '#6a6458', emissiveIntensity: 0.5 })));
  techo(-1.5, 9, HM + 0.16, lam('cristalM', () => ({ color: '#223844', emissive: '#ffffff', emissiveMap: LUCERNARIO(), emissiveIntensity: 0.62 })));
  caja(R, x1 - x0, 0.2, 0.1, lam('filoM', () => ({ color: '#d8a63c' })), (x0 + x1) / 2, HM - 0.02, -1.42).castShadow = false;
  const G = new THREE.Group();
  G.position.z = ZM;
  R.add(G);
  const muro = new THREE.Shape([[x0, 0], [x1, 0], [x1, HM], [x0, HM]].map(([x, y]) => new THREE.Vector2(x, y)));
  for (const [x, y, k] of RETRATOS) muro.holes.push(new THREE.Path([[-1, -1], [-1, 1], [1, 1], [1, -1]].map(([a, b]) => new THREE.Vector2(x + a * 0.56 * k, y + b * 0.71 * k))));
  recorte(G, 'muromus', muro, { luz: 0.5 });
  pared(R, 'muromus', [x0, 9], [x0, ZM], HM, { luz: 0.5 });
  pared(R, 'muromus', [x1, ZM], [x1, 9], HM, { luz: 0.5 });
  const oro: OpcEscultura = { luz: 0.55, propia: 0.06, brillo: '#d8b060', pulido: 50 };
  RETRATOS.forEach(([x, y, k, t], i) => {
    ponerEscultura(G, 'marcor', x, y, 0.03, k, 0, oro);
    const f = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 2.6), lam('fondoR' + i, () => ({ map: FONDO(i) })));
    f.position.set(x, y, -0.72);
    G.add(f);
    // canto del hueco, para que se vea que el retrato tiene fondo
    const canto = lam('cantoR', () => ({ color: '#6a3f1c' }));
    for (const s of [1, -1]) {
      caja(G, 0.04, 1.42 * k, 0.5, canto, x + s * 0.58 * k, y - 0.71 * k, -0.26);
      caja(G, 1.2 * k, 0.04, 0.5, canto, x, y + s * 0.73 * k - 0.02, -0.26);
    }
    if (!t) return;
    const c = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.23, 0.04), [0, 1, 2, 3, 4, 5].map((j) => (j === 4 ? lam('cartela' + t, () => ({ map: CARTELA(t) })) : lam('cartelaC', () => ({ color: '#c08a2a' })))));
    c.position.set(x, 1.22, 0.04);
    c.castShadow = true;
    G.add(c);
  });
  // focos del techo sobre su carril
  const negro = lam('carrilM', () => ({ color: '#2c2a34' }));
  caja(R, x1 - x0, 0.06, 0.08, negro, (x0 + x1) / 2, HM - 0.14, 0.1);
  for (const x of [-1.95, 0, 1.95, XS - 0.9, XS + 0.9]) {
    barra(R, [x, HM - 0.12, 0.1], [x, HM - 0.34, 0.06], 0.03, negro);
    const c = mesh(new THREE.CylinderGeometry(0.085, 0.13, 0.32, 16), negro);
    c.position.set(x, HM - 0.44, -0.02);
    c.rotation.x = 0.55;
    R.add(c);
    halo(R, x, HM - 0.58, -0.12, '#fff2d0', 0.8, 0.7);
  }
  // postes y cordones delante de los retratos
  const P = [-2.95, -0.98, 0.98, 2.95];
  for (const x of P) ponerEscultura(R, 'poste', x, 0, -1.45, 1, 0, oro);
  for (let i = 0; i < 3; i++) cordon(R, [P[i] + 0.09, 0.865, -1.45], [P[i + 1] - 0.09, 0.865, -1.45], 0.26);
  // --- los retratos sudan… y gotean
  const D = RETRATOS.slice(0, 3).map(([x, y], i) => {
    const b = y - 0.71 - 0.22;
    return {
      f0: [di('one', 1) - 4, di('victim') - 2, di('admits') - 2][i],
      j: ([[-0.3, 0.013], [0.12, 0.018], [0.34, 0.011]] as const).map(([dx, r]) => chorro(R, [[x + dx, b, ZM + 0.13], [x + dx + 0.01, b * 0.66, ZM + 0.12], [x + dx - 0.01, b * 0.33, ZM + 0.15], [x + dx, 0.01, ZM + 0.24]], r, r * 1.5)),
      ch: charco(M, R, x + 0.05, 0.014, ZM + 0.6, 1.7 + i * 2.3, 1.35),
      s: salpica(R, [[x - 0.3, 0.02, ZM + 0.26], [x + 0.12, 0.02, ZM + 0.26], [x + 0.34, 0.02, ZM + 0.26]], 14, { v: 1.2, r: 0.018, suelo: 0 }),
    };
  });
  // --- la silla de verdad en su pedestal, con cordones a los lados y el cartel
  const zp = -0.85;
  ponerEscultura(R, 'peanam', XS, 0, zp, 1.05, 0, { luz: 0.55, brillo: '#fff0d8', pulido: 40 });
  const S = new THREE.Group();
  S.position.set(XS, 0.231, zp);
  R.add(S);
  const T = sillaTrampa(S, 0);
  for (const s of [1, -1]) {
    ponerEscultura(R, 'poste', XS + s * 1.42, 0, 0.62, 1, PI / 2, oro);
    ponerEscultura(R, 'poste', XS + s * 1.42, 0, -1.55, 1, PI / 2, oro);
    cordon(R, [XS + s * 1.42, 0.865, 0.53], [XS + s * 1.42, 0.865, -1.46], 0.3);
  }
  // el cartel que nadie lee: el último pedo lo tumba
  const cartel = new THREE.Group();
  cartel.position.set(XS - 1.02, 0, 0.78);
  R.add(cartel);
  ponerEscultura(cartel, 'noseas', 0, 0, 0, 0.84, 0.12, { luz: 0.6, propia: 0.06, brillo: '#ffe0d0', pulido: 40 });
  M.anim.push((t) => {
    const c = t * 30 - GOLPE.pedo3 - 2, u = Math.max(0, Math.min(1, c / 9)), b = c > 9 ? 0.16 * Math.exp(-(c - 9) / 4) * Math.abs(Math.sin((c - 9) * 0.55)) : 0;
    cartel.rotation.z = 1.5 * u * u - b;
    cartel.position.x = XS - 1.02 - 0.3 * u;
  });
  const chispa = halo(S, 0, 0.9, 0.85, '#ffe08a', 1.5, 0);
  polvillo(M, 40, [XS, 2, 0.5], [4, 3, 4], '#fff4d8', 0.35);
  M.anim.push((t) => {
    const f = t * 30;
    for (const d of D) {
      const a = uno((f - d.f0) / 14);
      d.j.forEach((j, i) => { j.llena(0, a * (1.2 - 0.2 * i), true); j.U.uT.value = t; });
      d.ch(0.62 * suave((f - d.f0 - 10) / 46));
      d.s(t, a >= 1 ? 1 : 0);
    }
    const c = f - GOLPE.clac;
    T.hierros(c < 0 ? 0 : rebote(c / 6), c < 5 ? 0 : rebote((c - 5) / 5));
    T.agua(t, 0, 0);
    const g = c >= 2 && c < 9 ? 1 - (c - 2) / 7 : 0;
    chispa.material.opacity = 0.7 * g * g;
    chispa.scale.setScalar(0.7 + 1.0 * (1 - g));
    const p = f - GOLPE.pedo3, tb = p >= 0 && p < 26 ? Math.sin(p * 2.7) * (1 - p / 26) : 0;
    S.position.x = XS + 0.02 * tb;
    S.rotation.z = 0.012 * tb;
    M.focos = f < E.s17
      ? [
          ...RETRATOS.slice(0, 3).map(([x, y]) => ({ p: [x, 4.6, 0.4] as P3, a: [x, y - 0.2, ZM] as P3, r: 5.4, abre: 25, borde: 0.6, color: '#fff0cc', k: 1.0 })),
          { p: [0, 3.2, 4.4] as P3, r: 8, color: '#ffe6c8', k: 0.7 },
        ]
      : [
          { p: [XS + 0.4, 4.7, 2.6] as P3, a: [XS, 1.1, zp] as P3, r: 7, abre: 26, borde: 0.65, color: '#fff2d2', k: 1.0 },
          { p: [XS, 4.6, 0.9] as P3, a: [XS, 3.8, ZM] as P3, r: 5.4, abre: 26, borde: 0.6, color: '#fff0cc', k: 1.0 },
          { p: [XS, 3.0, 5.0] as P3, r: 8, color: '#ffe6c8', k: 0.66 },
        ];
  });
  M.base = { mundo: 0.74, figuras: 0.66 };
}
void ctex;
void PERSONAJES;
