// Los otros lugares del vídeo del árbol de Navidad (24-12-2026): la selva desde el aire, la sala de operaciones, la agencia de
// publicidad, el río de las bolas de luz, la casa de la mamá y la salida de la selva. Lo que se ve de cerca está esculpido
// (herramientas/figuras_selva.py y figuras_selva2.py). Una luz dominante distinta en cada sitio.
import * as THREE from 'three';
import { NOINK } from '../skill/ink';
import { ctex } from '../skill/paint';
import { corazon } from '../skill/selva';
import { INK, Pen, curve, suave as lisa, type P2 } from '../skill/toon';
import { imagenDe, lamina, ponerEscultura, type OpcEscultura } from '../esculturas';
import { untone } from '../skill/shade';
import type { Mundo } from './base';
import { caja, col, halo, hh, lam, mesh, rayo, suelo, sueloTex } from './kit';
import { COSA, METALICO, barra, cil, plano, rebote, suave, uno } from './londres';
import { cono, polvillo } from './sumo';
import { bombillas, dice, entre, liana, luces, luciernagas, selvaAlrededor, sg, siembra, sitios, HOJAS, type Bombilla, type Mata, type P3 } from './jungla';
import { guacamayas, perezoso } from './selva_dibujos';

const PI = Math.PI;
type P2z = [number, number];
/** suelo de una talla plana repetida (la cara buena, arriba) */
const piso = (R: THREE.Object3D, n: string, x0: number, x1: number, z0: number, z1: number, o: OpcEscultura) => lamina(R, n, [x0, x1], [-z1, -z0], 1, 1, (u, w) => [u, 0, -w], o);
/** muro de una talla plana, de `a` a `b` en planta (la cara buena, a la izquierda de la marcha) */
const pared = (R: THREE.Object3D, n: string, a: P2z, b: P2z, h: number, o: OpcEscultura, y = 0) => {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
  return lamina(R, n, [0, L], [0, h], 1, 1, (u, w) => [a[0] + ((b[0] - a[0]) * u) / L, y + w, a[1] + ((b[1] - a[1]) * u) / L], o);
};

// ================================================================================================ la selva desde el aire
const cauce = (z: number) => 24 * Math.sin(z * 0.0118 + 1.15) + 8 * Math.sin(z * 0.031 + 0.4) - 4;
const mitad = (z: number) => 10.5 + 3 * Math.sin(z * 0.023) + 0.012 * Math.max(0, -z);
const loma = (x: number, z: number) => {
  const d = uno((Math.abs(x - cauce(z)) - mitad(z)) / 60);
  return d * (7 + 9 * Math.sin(x * 0.021 + 1.3) * Math.cos(z * 0.017) + 5 * Math.sin(x * 0.043 - z * 0.029));
};
const RIO_FS = `varying vec3 vP; varying float vU; uniform float uT; uniform vec3 uCerca, uLejos, uOrilla; uniform vec3 uNiebla; uniform vec2 uNd;
  void main(){ float d = length( vP - cameraPosition ); float k = smoothstep( 40.0, 420.0, d );
    vec3 c = mix( uCerca, uLejos, k );
    float o = sin( vP.x * 0.35 + 1.6 * sin( vP.z * 0.21 ) + 2.3 * sin( vP.z * 0.083 + vP.x * 0.31 ) + uT * 0.7 ) * sin( vP.z * 0.9 + 1.3 * sin( vP.x * 0.27 ) + 1.9 * sin( vP.x * 0.53 - vP.z * 0.17 ) - uT * 1.1 );
    float mm = sin( vP.x * 0.13 + vP.z * 0.061 + 0.6 ) * sin( vP.z * 0.047 - vP.x * 0.09 + 1.7 );
    c += ( uLejos * 0.55 + 0.05 ) * smoothstep( 0.62, 0.95, o ) * smoothstep( -0.15, 0.35, mm ) * ( 1.0 - 0.5 * k );
    c = mix( c, uLejos, 0.22 * smoothstep( 0.0, 0.8, mm ) );
    c = mix( uOrilla, c, smoothstep( 0.0, 0.10, min( vU, 1.0 - vU ) ) );
    c = mix( c, uNiebla, smoothstep( uNd.x, uNd.y, d ) );
    gl_FragColor = vec4( c, 1.0 ); }`;
/** hojas apretadas que se repiten sin junta: se proyectan sobre las copas que se ven desde el aire (0.5 = deja el color igual) */
const copaTex = () => {
  const T = 512;
  const t = ctex('hojasCopa', T, T, (g, r) => {
    g.fillStyle = 'rgb(66,84,80)';
    g.fillRect(0, 0, T, T);
    const hoja = (x: number, y: number, a: number, L: number, w: number, c: string, b: string) => {
      g.save();
      g.translate(x, y);
      g.rotate(a);
      g.beginPath();
      g.moveTo(-L / 2, 0);
      g.quadraticCurveTo(-L * 0.08, -w, L / 2, 0);
      g.quadraticCurveTo(-L * 0.08, w, -L / 2, 0);
      g.fillStyle = c;
      g.fill();
      g.lineWidth = 2.2;
      g.strokeStyle = 'rgba(22,44,40,0.62)';
      g.stroke();
      g.beginPath();
      g.moveTo(-L * 0.36, -w * 0.1);
      g.quadraticCurveTo(0, -w * 0.32, L * 0.32, -w * 0.06);
      g.lineWidth = 2.6;
      g.strokeStyle = b;
      g.stroke();
      g.restore();
    };
    const capa = (n: number, L0: number, tonos: [string, string][]) => {
      for (let i = 0; i < n; i++) {
        const x = T * r(), y = T * r(), a = 6.283 * r(), L = L0 * (0.8 + 0.5 * r()), w = L * (0.3 + 0.1 * r());
        const [c, b] = tonos[Math.floor(r() * tonos.length)];
        for (const dx of [-T, 0, T]) for (const dy of [-T, 0, T]) if (x + dx > -L && x + dx < T + L && y + dy > -L && y + dy < T + L) hoja(x + dx, y + dy, a, L, w, c, b);
      }
    };
    capa(330, 46, [['rgb(88,106,96)', 'rgb(104,124,104)'], ['rgb(80,100,100)', 'rgb(98,118,112)']]);
    capa(250, 44, [['rgb(112,128,104)', 'rgb(140,154,112)'], ['rgb(104,124,112)', 'rgb(128,146,120)'], ['rgb(124,134,98)', 'rgb(150,160,108)']]);
    capa(120, 42, [['rgb(150,158,106)', 'rgb(186,190,122)'], ['rgb(138,154,112)', 'rgb(172,184,126)'], ['rgb(168,166,102)', 'rgb(200,196,120)']]);
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.NoColorSpace; // es un multiplicador, no un color
  t.anisotropy = 4;
  return t;
};
/** luna enorme con sus mares, o sol de atardecer con su cerco */
const lunaTex = () => ctex('lunaSelva', 512, 512, (g, r) => {
  const q = g.createRadialGradient(220, 210, 40, 256, 256, 250);
  q.addColorStop(0, '#fffbe6');
  q.addColorStop(0.75, '#ffe9b0');
  q.addColorStop(1, '#f4c878');
  g.fillStyle = q;
  g.beginPath();
  g.arc(256, 256, 250, 0, 7);
  g.fill();
  g.save();
  g.clip();
  for (const [x, y, a, b, k] of [[170, 170, 80, 60, 0.3], [250, 130, 50, 34, 0.24], [310, 220, 62, 50, 0.28], [200, 300, 90, 54, 0.26], [330, 350, 48, 40, 0.24], [120, 260, 34, 40, 0.2], [380, 150, 30, 24, 0.18]]) { g.fillStyle = `rgba(206,160,96,${k})`; g.beginPath(); g.ellipse(x, y, a, b, 0.5, 0, 7); g.fill(); }
  for (let i = 0; i < 34; i++) { const x = 512 * r(), y = 512 * r(), s = 4 + 15 * r(); g.fillStyle = 'rgba(190,140,80,0.3)'; g.beginPath(); g.arc(x, y, s, 0, 7); g.fill(); g.fillStyle = 'rgba(255,250,226,0.5)'; g.beginPath(); g.arc(x - s * 0.22, y - s * 0.22, s * 0.72, 0, 7); g.fill(); }
  g.restore();
});
/** helicóptero de transporte con las dos hélices girando y la nariz roja encendida */
export function helicoptero(M: Mundo, R: THREE.Object3D, o: { noche: boolean; fase?: number }) {
  const G = new THREE.Group();
  R.add(G);
  ponerEscultura(G, 'helico', 0, 0, 0, 1, 0, { luz: 0.42, brillo: '#5a625a', pulido: 30, propia: 0.02 });
  const A = ponerEscultura(G, 'aspas', 0, 3.84, 0.25, 1, 0, { luz: 0.3 });
  const C = new THREE.Group();
  C.position.set(0.34, 4.1, -8.1);
  C.rotation.z = -PI / 2;
  G.add(C);
  const c = ponerEscultura(C, 'aspas', 0, 0, 0, 0.21, 0, { luz: 0.3 });
  // estela de las palas: arcos finos que giran con ellas (no una mancha lisa)
  const est = new THREE.Mesh(new THREE.CircleGeometry(6.1, 64).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ map: estelaTex(), transparent: true, opacity: o.noche ? 0.3 : 0.4, depthWrite: false, side: THREE.DoubleSide }));
  est.position.set(0, 3.9, 0.25);
  est.layers.set(NOINK);
  G.add(est);
  // cabina encendida por dentro (puertas abiertas) y nariz de reno
  const cab = mesh(new THREE.PlaneGeometry(1.9, 1.2), new THREE.MeshBasicMaterial({ color: '#ffb860', side: THREE.DoubleSide }), false);
  cab.position.set(0, 1.82, 0.05);
  cab.rotation.y = PI / 2;
  cab.layers.set(NOINK);
  if (o.noche) G.add(cab);
  const hc = halo(G, 0, 1.9, 0.1, '#ffb050', 5.5, o.noche ? 0.75 : 0.0);
  const hn = halo(G, 0, 1.35, 4.95, '#ff2a1a', 2.6, 0.9);
  const hv = halo(G, 0, 4.3, -8.4, '#5affa0', 1.4, 0.7);
  M.anim.push((t) => {
    const f = t + (o.fase ?? 0);
    A.rotation.y = -f * 21;
    c.rotation.y = f * 34;
    est.rotation.y = -f * 9;
    const p = 0.55 + 0.45 * Math.sin(f * 9);
    hn.material.opacity = 0.5 + 0.5 * p;
    hn.scale.setScalar(2.2 + 1.0 * p);
    hv.material.opacity = 0.8 * (Math.sin(f * 14) > 0.4 ? 1 : 0.1);
    void hc;
  });
  return G;
}
const estelaTex = () => ctex('estelaAspas', 512, 512, (g) => {
  g.translate(256, 256);
  for (let i = 0; i < 9; i++) {
    const r = 70 + i * 21;
    for (let j = 0; j < 4; j++) {
      const a = (j * PI) / 2 + i * 0.13;
      g.strokeStyle = `rgba(236,240,236,${0.3 - 0.02 * i})`;
      g.lineWidth = 3 + (i % 3) * 3;
      g.beginPath();
      g.arc(0, 0, r, a, a + 0.9 - i * 0.05);
      g.stroke();
    }
  }
});
/** donde se descuelgan los comandos: helicóptero quieto sobre las copas */
export const RAPEL = { x: 0, y: 40, z: -34 };
export function selvaire(M: Mundo, v: number, noche: boolean) {
  const R = M.root;
  const N = noche ? 760 : 900;
  const L: Mata[] = [];
  const C: Mata[] = [];
  const tinte = (i: number, d: number) => {
    const u = hh(i, 92);
    const e = 0.72 + 0.5 * hh(i, 91);
    if (u < 0.045) return new THREE.Color(2.3 * e, 1.7 * e, 0.42 * e); // guayacanes en flor
    if (u < 0.075) return new THREE.Color(2.2 * e, 0.75 * e, 1.25 * e);
    if (u < 0.12) return new THREE.Color(1.7 * e, 0.86 * e, 0.5 * e);
    const q = new THREE.Color(e * (0.82 + 0.4 * hh(i, 93)), e, e * (0.7 + 0.3 * hh(i, 94)) * (1 - 0.1 * uno(d / 500)));
    return noche ? q : new THREE.Color(q.r * 1.42, q.g * 1.26, q.b * 0.6);
  };
  for (let i = 0; i < N * 2 && L.length + C.length < N; i++) {
    const d = Math.sqrt(hh(i, 81)) * 640;
    const z = 74 - d;
    const x = (hh(i, 82) - 0.5) * 2 * (52 + 0.43 * d);
    const k = 2.5 + 0.0062 * d + 1.4 * hh(i, 83);
    if (Math.abs(x - cauce(z)) < mitad(z) + 1.6 * k) continue;
    const p = { x, y: loma(x, z) + 1.4 * k + 3.2 * hh(i, 84), z, k, ky: 0.8 + 0.4 * hh(i, 85), yaw: hh(i, 86) * 6.28, c: tinte(i, d) };
    (d < 175 && Math.abs(x) < 62 ? C : L).push(p);
  }
  for (let i = 0, n = 0; i < 5200 && n < 620; i++) { // copas que tapan los claros: desde el aire no se ve el suelo
      const w = hh(i, 282) ** 1.3, z = 66 - 250 * w, x = cauce(z) + (hh(i, 281) - 0.5) * (110 + 130 * w), k = 2.5 + 1.7 * hh(i, 283);
      if (Math.abs(x - cauce(z)) < mitad(z) + 1.2 * k || [...L, ...C].some((p) => (p.x - x) ** 2 + (p.z - z) ** 2 < 8.5 * k)) continue;
      (Math.abs(x - cauce(z)) < 34 && z > -60 ? C : L).push({ x, y: loma(x, z) + 1.2 * k + 2.4 * hh(i, 284), z, k, ky: 0.8 + 0.4 * hh(i, 285), yaw: hh(i, 286) * 6.28, c: tinte(i + 4000, 40) });
      n++;
    }
  // matas en las dos orillas: el agua llega hasta las hojas
  for (let i = 0, z = 78; z > -300; i++, z -= 2.6 + 0.012 * Math.max(0, -z))
    for (const s of [-1, 1]) {
      const j = i * 2 + (s > 0 ? 1 : 0), k = 0.95 + 1.7 * hh(j, 291) ** 2 + 0.002 * Math.max(0, -z);
      L.push({ x: cauce(z) + s * (mitad(z) + 0.3 * k + 2.2 * hh(j, 292)), y: 0.5 + 0.7 * k, z: z + 1.2 * hh(j, 293), k, ky: 0.75 + 0.3 * hh(j, 294), yaw: hh(j, 295) * 6.28, c: tinte(j + 7000, 40) });
    }
  // y donde todavía asoma el suelo, un árbol pequeño (una copa mide 2.3 m de radio por cada unidad de k)
  for (let i = 0; i < 5000; i++) {
    const z = 70 - 210 * hh(i, 296), s = i % 2 ? 1 : -1, x = cauce(z) + s * (mitad(z) + 2.5 + 40 * hh(i, 297) ** 1.4);
    if ([...L, ...C].some((p) => (p.x - x) ** 2 + (p.z - z) ** 2 < (1.85 * p.k) ** 2)) continue;
    const k = 1.8 + 0.7 * hh(i, 298);
    L.push({ x, y: loma(x, z) + 1.0 * k + 0.6, z, k, ky: 0.85 + 0.3 * hh(i, 299), yaw: hh(i, 300) * 6.28, c: tinte(i + 9000, 40) });
  }
  const hojas = { t: copaTex(), mide: 15 };
  siembra(R, 'copamini', L, { luz: 0.34, sombra: false, hojas });
  siembra(R, 'copalejos', C, { luz: 0.34, hojas });
  // el terreno, por debajo de las copas, y el río que serpentea
  const T = new THREE.PlaneGeometry(760, 820, 48, 52).rotateX(-PI / 2);
  const tp = T.attributes.position;
  for (let i = 0; i < tp.count; i++) { const x = tp.getX(i), z = tp.getZ(i) - 320; tp.setZ(i, z); tp.setY(i, Math.abs(x - cauce(z)) < mitad(z) + 14 ? -1.5 : loma(x, z) + 0.6); }
  T.computeVertexNormals();
  R.add(new THREE.Mesh(T, new THREE.MeshBasicMaterial({ color: noche ? '#0c2420' : '#2c4a1a' }))); // plano y sin sombras: solo asoma entre las copas
  const pos: number[] = [], uv: number[] = [], idx: number[] = [];
  const NZ = 150;
  for (let j = 0; j <= NZ; j++) {
    const z = 90 - (j / NZ) * 760;
    for (const s of [-1, 1]) { pos.push(cauce(z) + s * (mitad(z) + 1.5), 0.6, z); uv.push(s * 0.5 + 0.5, z); }
    if (j < NZ) idx.push(2 * j, 2 * j + 1, 2 * j + 3, 2 * j, 2 * j + 3, 2 * j + 2);
  }
  const G = new THREE.BufferGeometry();
  G.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  G.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  G.setIndex(idx);
  const lin = (h: string) => new THREE.Color(h);
  const U = { uT: { value: 0 }, uCerca: { value: lin(noche ? '#123c46' : '#3c8a82') }, uLejos: { value: lin(noche ? '#8fb8a0' : '#ffd488') }, uOrilla: { value: lin(noche ? '#1c3a34' : '#7a6a36') }, uNiebla: { value: lin(noche ? '#1a5a5c' : '#ffc890') }, uNd: { value: new THREE.Vector2(180, 900) } };
  const rio = new THREE.Mesh(G, new THREE.ShaderMaterial({ uniforms: U, vertexShader: 'varying vec3 vP; varying float vU; void main(){ vU = uv.x; vP = ( modelMatrix * vec4( position, 1.0 ) ).xyz; gl_Position = projectionMatrix * viewMatrix * vec4( vP, 1.0 ); }', fragmentShader: RIO_FS, side: THREE.DoubleSide }));
  rio.layers.set(NOINK);
  R.add(rio);
  M.anim.push((t) => (U.uT.value = t));
  // mesetas gigantes con sus cascadas, y bancos de niebla entre las lomas
  for (const [x, z, k, a, ky] of [[-150, -430, 8.5, 0.4, 1.35], [118, -500, 10, 2.3, 1.5], [-20, -640, 9, 4.0, 1.7], [250, -420, 7, 1.2, 1.2]]) {
    const q = ponerEscultura(R, 'tepuy', x, 2, z, k, a, { luz: 0.4, sombra: false });
    q.scale.set(k, k * ky, k);
  }
  for (let i = 0; i < 16; i++) {
    const z = -40 - i * 34;
    const q = halo(R, cauce(z) + (hh(i, 95) - 0.5) * (60 + 0.4 * -z), 10 + 9 * hh(i, 96), z, noche ? '#6fd8c8' : '#ffdca0', 60 + 80 * hh(i, 97), noche ? 0.1 : 0.17);
    q.scale.y = 16 + 14 * hh(i, 98);
  }
  if (!noche) {
    guacamayas(M, [[-3.6, 60.5, 24, 1], [2.4, 63.4, 14, 1], [5.4, 58.6, 4, 1], [-8, 64.6, -6, 1]], sg(118), sg(152), 2.5, 5.5);
    halo(R, -70, 92, -560, '#ffe0a0', 300, 0.55);
  } else {
    const l = new THREE.Mesh(new THREE.CircleGeometry(118, 72), new THREE.MeshBasicMaterial({ map: lunaTex(), fog: false, transparent: true, color: new THREE.Color(1.5, 1.36, 1.1) }));
    l.position.set(26, 196, -900);
    l.layers.set(NOINK);
    l.renderOrder = -0.4;
    R.add(l);
    halo(R, 26, 196, -890, '#ffd08a', 560, 0.4);
    // los dos helicópteros, volando hacia nosotros por encima de las copas
    const H = [0, 1].map((i) => {
      const g = helicoptero(M, R, { noche, fase: i * 0.37 });
      const f = cono(g, [0, 0.5, 2.2], [0.5, -26, 13], 0.35, 6.5, '#ffe6b0', 0.16);
      void f;
      return entre(M, g, 396, 431);
    });
    M.anim.push((t) => {
      const u = (t * 30 - 400) / 31;
      H[0].position.set(-5.6 + 1.6 * u, 50.5 - 1.4 * u + 0.35 * Math.sin(t * 2.1), -28 + 15 * u);
      H[0].rotation.set(0.10, 0.12 + 0.05 * u, 0.05 * Math.sin(t * 1.7) + 0.05);
      H[1].position.set(8.4 + 0.6 * u, 57.5 - 1.2 * u + 0.35 * Math.sin(t * 1.8 + 2), -58 + 15 * u);
      H[1].rotation.set(0.09, -0.14, 0.05 * Math.sin(t * 1.5 + 1) - 0.05);
    });
    // el del descenso: quieto en el aire, con sus dos cuerdas
    const D = helicoptero(M, R, { noche, fase: 0.2 });
    entre(M, D, 431, 464);
    D.rotation.y = 0.0;
    const cu = [-1, 1].map((s) => {
      const c = barra(R, [RAPEL.x + s * 1.55, RAPEL.y + 2.62, RAPEL.z + 0.15], [RAPEL.x + s * 1.55, RAPEL.y - 26, RAPEL.z + 0.15], 0.028, col('#d8b46a'), false, 7);
      return entre(M, c as unknown as THREE.Object3D, 431, 464);
    });
    void cu;
    M.anim.push((t) => D.position.set(RAPEL.x, RAPEL.y + 0.12 * Math.sin(t * 2.4), RAPEL.z));
    // hojas que levanta el viento de las palas
    const n = 60;
    const I = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.34, 0.17), new THREE.MeshBasicMaterial({ color: '#8fc06a', side: THREE.DoubleSide }), n);
    I.frustumCulled = false;
    R.add(I);
    entre(M, I, 431, 464);
    const q = new THREE.Object3D();
    M.anim.push((t) => {
      if (!I.visible) return;
      for (let i = 0; i < n; i++) {
        const u = (t * (0.5 + 0.4 * hh(i, 1)) + hh(i, 2)) % 1, a = hh(i, 3) * 6.28 + t * 2.4, r = 2 + 7 * u;
        q.position.set(RAPEL.x + Math.cos(a) * r, RAPEL.y - 17 + 15 * u * hh(i, 4) + 2 * hh(i, 5), RAPEL.z + Math.sin(a) * r);
        q.rotation.set(t * 5 + i, t * 4 + i * 2, i);
        q.updateMatrix();
        I.setMatrixAt(i, q.matrix);
      }
      I.instanceMatrix.needsUpdate = true;
    });
    luciernagas(M, 30, [0, 34, -30], [30, 14, 26], 0.5, 0.35);
  }
  M.base = { mundo: noche ? 0.95 : 1, figuras: 1 };
  if (noche) M.anim.push((t) => {
    const des = t > sg(430.5) && t < sg(463.5);
    M.focos = des
      ? [{ p: [RAPEL.x, RAPEL.y + 1.6, RAPEL.z + 2.6], r: 15, color: '#ffb45a', k: 1.25 }, { p: [RAPEL.x - 4, RAPEL.y - 5, RAPEL.z + 5], r: 14, color: '#a8f0d0', k: 0.75 }]
      : [{ p: [-6, 53, -12], r: 26, color: '#ffc070', k: 0.8 }, { p: [9, 60, -40], r: 26, color: '#ffc070', k: 0.8 }];
  });
  void v;
}

// ================================================================================================ sala de operaciones
/** hojas del caballete: la tapa «TOP SECRET», el arma tachada y la casita con mamá */
const pagina = (n: number) => ctex('pagina_' + n, 880, 688, (g, r) => {
  const p = new Pen(g);
  g.fillStyle = '#fffdf4';
  g.fillRect(0, 0, 880, 688);
  for (let i = 0; i < 14; i++) { g.fillStyle = `rgba(120,100,70,${0.02 + 0.03 * r()})`; g.beginPath(); g.ellipse(880 * r(), 688 * r(), 60 + 90 * r(), 30 + 60 * r(), r() * 3, 0, 7); g.fill(); }
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  const T = (t: string, x: number, y: number, px: number, c: string, a = 0) => { g.save(); g.translate(x, y); g.rotate(a); g.font = `${px}px Rotulador, sans-serif`; g.fillStyle = c; g.fillText(t, 0, 0); g.restore(); };
  if (n === 0) {
    g.save();
    g.translate(440, 344);
    g.rotate(-0.09);
    g.strokeStyle = '#c81e2e';
    g.lineWidth = 17;
    g.strokeRect(-340, -126, 680, 252);
    g.lineWidth = 6;
    g.strokeRect(-316, -102, 632, 204);
    g.fillStyle = '#c81e2e';
    g.font = '150px Cabina, sans-serif';
    g.scale(Math.min(1, 590 / g.measureText('TOP SECRET').width), 1);
    g.fillText('TOP SECRET', 0, 8);
    g.restore();
  } else if (n === 1) {
    // cañón de dibujos animados con su tapón de corcho, tachado
    p.band([[300, 420], [640, 262]], '#7a8a5a', 118, 15);
    p.ell(652, 256, 32, 66, '#4a5436', 14, 0, 360, -25);
    p.ell(300, 424, 74, 74, '#7a8a5a', 15);
    p.stroke(curve([286, 352], [250, 300], [286, 268]), 11);
    p.dot(290, 262, 13, '#ff8a2a');
    for (const [x, y, R0] of [[330, 500, 86], [540, 500, 86]]) { p.ell(x, y, R0, R0, '#b0763a', 15); p.ell(x, y, 20, 20, '#5a3a20', 8); for (let k = 0; k < 6; k++) p.stroke([[x + 24 * Math.cos(k * 1.047), y + 24 * Math.sin(k * 1.047)], [x + 78 * Math.cos(k * 1.047), y + 78 * Math.sin(k * 1.047)]], 10); }
    p.stroke([[214, 116], [668, 540]], 54, '#d81e30');
    p.stroke([[668, 116], [214, 540]], 54, '#d81e30');
    T('NOPE!', 440, 632, 104, '#d81e30', -0.02);
  } else {
    // la casa, la mamá y el árbol, como los pintaría un niño
    g.fillStyle = '#bfeaf8';
    g.fillRect(24, 24, 832, 430);
    g.fillStyle = '#8fd060';
    g.fillRect(24, 454, 832, 210);
    p.dot(764, 118, 58, '#ffd23a');
    for (let k = 0; k < 10; k++) p.stroke([[764 + 72 * Math.cos(k * 0.628), 118 + 72 * Math.sin(k * 0.628)], [764 + 100 * Math.cos(k * 0.628), 118 + 100 * Math.sin(k * 0.628)]], 11, '#ffb02e');
    p.poly([[330, 300], [700, 300], [700, 548], [330, 548]], '#fff1d0', 13);
    p.poly([[286, 312], [515, 128], [744, 312]], '#e2533c', 13);
    p.poly([[470, 548], [470, 396], [566, 396], [566, 548]], '#8a5a34', 11);
    p.dot(548, 476, 8, '#ffd23a');
    for (const x of [368, 604]) { p.poly([[x, 372], [x + 66, 372], [x + 66, 440], [x, 440]], '#ffe27a', 9); p.stroke([[x + 33, 372], [x + 33, 440]], 6); p.stroke([[x, 406], [x + 66, 406]], 6); }
    // árbol de Navidad
    for (const [y, w] of [[300, 92], [372, 122], [452, 152]]) p.poly([[156, y - 108], [156 + w, y], [156 - w, y]], '#2f9a4a', 11);
    p.band([[156, 520], [156, 460]], '#7a4a2a', 26, 8);
    for (const [x, y, c] of [[130, 280, '#ff4a5a'], [186, 330, '#ffd23a'], [110, 376, '#4ab8ff'], [208, 414, '#ff7ad0'], [140, 432, '#ffd23a']] as [number, number, string][]) p.dot(x, y, 13, c);
    const e: P2[] = [];
    for (let k = 0; k < 10; k++) { const a = -PI / 2 + (k * PI) / 5, q = k % 2 ? 15 : 36; e.push([156 + q * Math.cos(a), 176 + q * Math.sin(a)]); }
    p.poly(e, '#ffd23a', 8);
    // mamá saludando en la puerta
    p.poly(lisa([[768, 470], [824, 470], [846, 596], [746, 596]], true, 3), '#8a4ac0', 9);
    p.ell(796, 424, 47, 44, '#f8f3ee', 9); p.ell(796, 374, 24, 22, '#d8d4dc', 8);
    for (const s of [-1, 1]) p.dot(796 + s * 15, 422, 5);
    p.stroke(curve([778, 438], [796, 454], [814, 438]), 6);
    p.stroke(curve([768, 492], [734, 470], [716, 426]), 11);
    corazon(p, 640, 74, 36, '#e2263a', 8);
    T('HOME', 410, 82, 118, '#2c2430', -0.03);
  }
});
/** bandera tricolor (amarillo la mitad, azul y rojo un cuarto) en su mástil, con pliegues */
function bandera(R: THREE.Object3D, x: number, z: number, yaw: number) {
  const G = new THREE.Group();
  G.position.set(x, 0, z);
  G.rotation.y = yaw;
  R.add(G);
  cil(G, 0.17, 0.2, 0.06, lam('peanaB', () => ({ color: '#c89a3a' })), 0, 0.03, 0, 24);
  barra(G, [0, 0, 0], [0, 2.75, 0], 0.022, lam('mastilB', () => ({ color: '#d8a83a' })), true, 10);
  const b = mesh(new THREE.SphereGeometry(0.06, 16, 12), lam('mastilB', () => ({ color: '#d8a83a' })));
  b.position.y = 2.8;
  G.add(b);
  const g = new THREE.PlaneGeometry(1, 1, 30, 24);
  const p = g.attributes.position;
  const c: number[] = [];
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i) + 0.5, w = p.getY(i) + 0.5; // colgada: la tela cae del mástil recogida en pliegues
    const cae = 1.45 - 0.35 * u;
    p.setXYZ(i, 0.03 + 0.42 * u + 0.03 * Math.sin(w * 5), 2.62 - (1 - w) * cae * (0.92 + 0.08 * Math.cos(u * 9)) - 0.32 * u, 0.09 * Math.sin(u * 17 + 0.6 * w) * (0.4 + 0.6 * (1 - w)) + 0.02);
    const k = new THREE.Color(w > 0.5 ? '#ffd21a' : w > 0.25 ? '#1f49a8' : '#d8202e');
    c.push(k.r, k.g, k.b);
  }
  g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3));
  g.computeVertexNormals();
  const m = mesh(g, lam('telaB', () => ({ vertexColors: true, side: THREE.DoubleSide })));
  G.add(m);
}
/** lámpara de campaña colgada sobre la mesa, con su cono de luz */
function colgante(M: Mundo, R: THREE.Object3D, x: number, y: number, z: number, H: number, color: string, k: number, suelo0: number, ancho: number) {
  barra(R, [x, y, z], [x, H, z], 0.014, col('#1c1c1c'));
  cil(R, 0.07, 0.36, 0.24, lam('pantallaG', () => ({ color: '#2f5a3c', side: THREE.DoubleSide })), x, y + 0.06, z, 32);
  const b = mesh(new THREE.SphereGeometry(0.075, 16, 12), new THREE.MeshBasicMaterial({ color: '#fff2c8' }), false);
  b.position.set(x, y - 0.03, z);
  b.layers.set(NOINK);
  R.add(b);
  halo(R, x, y - 0.05, z, color, 1.3, 0.6);
  cono(R, [x, y - 0.06, z], [x, suelo0, z], 0.32, ancho, color, k);
  void M;
}
export const CASO = { x: 0, y: 0.86, z: -0.85 };
export function guerra(M: Mundo, v: number) {
  const R = M.root;
  const X = 4.2, Z = -3.5, H = 3.5, F = 5.2;
  const op: OpcEscultura = { luz: 0.55, propia: 0.02 };
  piso(R, 'tarima', -X, X, Z, F, { luz: 0.4, tinte: '#8a9078' });
  pared(R, 'muroguerra', [-X, Z], [X, Z], H, op);
  pared(R, 'muroguerra', [-X, F], [-X, Z], H, op);
  pared(R, 'muroguerra', [X, Z], [X, F], H, op);
  pared(R, 'muroguerra', [X, F], [-X, F], H, op);
  plano(R, 2 * X, F - Z, col('#2c3328'), 0, H, (F + Z) / 2, 0, PI / 2).receiveShadow = false;
  // vigas y tubos del techo
  for (const z of [-2.4, -0.4, 1.6, 3.6]) caja(R, 2 * X, 0.24, 0.26, col('#3a4434'), 0, H - 0.24, z);
  for (const [x, r, c] of [[-2.9, 0.09, '#8a3a2a'], [-2.6, 0.06, '#5a6a72'], [3.1, 0.1, '#6a7252']] as [number, number, string][]) barra(R, [x, H - 0.36, Z], [x, H - 0.36, F], r, col(c), true, 14);
  lamina(R, 'mapamural', [0, 3.4], [0, 2.2], 1, 1, (u, w) => [-1.7 + u, 0.98 + w, Z + 0.06], { luz: 0.62, propia: 0.06 });
  for (const q of [-1, 1]) { ponerEscultura(R, 'flexo', q * 1.35, 3.1, Z + 0.34, 0.9, q > 0 ? PI : 0, METALICO).rotation.x = PI; }
  ponerEscultura(R, 'monitores', -3.05, 0.0, Z + 0.62, 1.0, 0.18, COSA);
  ponerEscultura(R, 'archivador', 2.55, 0, Z + 0.5, 1, 0, METALICO);
  ponerEscultura(R, 'archivador', 3.22, 0, Z + 0.5, 1, 0, METALICO);
  bandera(R, v === 1 ? 3.1 : 2.2, v === 1 ? -2.4 : Z + 0.95, -0.35);
  polvillo(M, 60, [0, 1.8, -0.6], [5, 2.4, 4], '#ffe2b0', 0.35);
  if (v !== 1) {
    // mesa del mando: tablero de cuero verde con canto de latón
    const G = new THREE.Group();
    G.position.set(0, 0, -0.95);
    R.add(G);
    const mad = lam('mesaMando', () => ({ map: imagenDe('tarima'), color: '#a8785a' }));
    caja(G, 2.7, 0.09, 1.1, mad, 0, 0.74, 0);
    caja(G, 2.44, 0.03, 0.86, col('#2f6a48'), 0, 0.822, 0);
    for (const q of [-1, 1]) {
      caja(G, 0.62, 0.74, 0.98, mad, q * 0.98, 0, 0);
      for (let i = 0; i < 3; i++) { caja(G, 0.52, 0.2, 0.03, lam('cajonM', () => ({ color: '#c8925e' })), q * 0.98, 0.06 + i * 0.225, 0.495); cil(G, 0.02, 0.02, 0.05, lam('mastilB', () => ({ color: '#d8a83a' })), q * 0.98, 0.17 + i * 0.225, 0.53, 10).rotation.x = PI / 2; }
    }
    caja(G, 1.36, 0.5, 0.05, mad, 0, 0.22, -0.4);
  }
  if (v === 0) {
    // el teléfono rojo de las urgencias: salta en la mesa hasta que el general lo descuelga
    const T = ponerEscultura(R, 'telrojo', 0.55, CASO.y, -0.55, 1.35, -0.28, { luz: 0.55, brillo: '#8a5a50', pulido: 60 });
    const A = ponerEscultura(R, 'auricular', 0.55, CASO.y + 0.3, -0.55, 1.35, -0.28, { luz: 0.55, brillo: '#8a5a50', pulido: 60 });
    const h = halo(R, 0.55, CASO.y + 0.26, -0.95, '#ff3a22', 1.9, 0.6);
    ponerEscultura(R, 'flexo', -0.98, CASO.y, -1.12, 1.05, 0.2, { luz: 0.5, brillo: '#5a6a50', pulido: 40 });
    halo(R, -0.74, CASO.y + 0.54, -1.06, '#ffd07a', 1.3, 0.55);
    for (let i = 0; i < 4; i++) caja(R, 0.34, 0.035, 0.46, col(['#e8dcb8', '#c8a878', '#d8cba8', '#b8463a'][i]), -0.42 + 0.02 * i, CASO.y + i * 0.036, -0.68, 0.1 * i - 0.1);
    colgante(M, R, 0, 2.62, -1.05, H, '#ffd48a', 0.2, 0.9, 1.5);
    const luzR = mesh(new THREE.SphereGeometry(0.12, 18, 14), new THREE.MeshBasicMaterial({ color: '#ff3020' }), false);
    luzR.position.set(-2.1, 3.16, Z + 0.24);
    luzR.layers.set(NOINK);
    R.add(luzR);
    const hr = halo(R, -2.1, 3.16, Z + 0.36, '#ff2a1a', 2.6, 0.7);
    const COGE = 272; // «calls…»: descuelga (el mismo cuadro en que el general ya lo tiene en la mano)
    M.anim.push((t) => {
      const f = t * 30, llama = f < COGE, r = llama && (f % 20) < 13 ? 1 : 0;
      T.rotation.z = 0.05 * r * Math.sin(f * 2.6);
      T.position.y = CASO.y + 0.018 * r * Math.abs(Math.sin(f * 1.7));
      A.visible = llama;
      A.position.y = CASO.y + 0.3 + r * 0.055 * Math.abs(Math.sin(f * 2.1));
      A.rotation.z = 0.16 * r * Math.sin(f * 2.6 + 0.6);
      h.material.opacity = 0.05 + 0.3 * r;
      const g = 0.5 + 0.5 * Math.sin(f * 0.42);
      hr.material.opacity = llama ? 0.3 + 0.6 * g : 0.2;
      M.focos = [
        { p: [0, 2.5, -1.0], a: [0, 0.8, -1.05], r: 7, abre: 58, borde: 0.75, color: '#ffd48a', k: 1.25 },
        { p: [0.4, 1.5, 1.6], r: 5.5, color: '#ffc890', k: 0.62 },
        { p: [0.55, 1.35, -0.2], r: 2.6, color: '#ff3a22', k: 0.7 * r },
        { p: [-2.1, 2.9, -2.2], r: 5.5, color: '#ff2a1a', k: llama ? 1.0 * g : 0.25 },
        { p: [2.8, 2.4, -1.4], r: 5, color: '#8ad0a0', k: 0.4 },
      ];
    });
    M.base = { mundo: 0.36, figuras: 0.5 };
  } else if (v === 1) {
    // el caballete del publicista: la sábana vuela y las hojas pasan de golpe
    const G = new THREE.Group();
    G.position.set(0, 0, -1.7);
    R.add(G);
    ponerEscultura(G, 'atril', 0, 0, 0, 1.08, 0, { luz: 0.5 });
    const HOJAS_F = [330, 346, 367]; // tapa, arma tachada, casita
    const hojas = [0, 1, 2].map((n) => {
      const g = new THREE.Group(); // pivota por el borde de arriba
      g.position.set(0, 2.08, 0.07);
      g.rotation.x = -0.125;
      G.add(g);
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.938, 1, 8).translate(0, -0.5, 0), lam('pag' + n, () => ({ map: pagina(n), side: THREE.DoubleSide })));
      m.position.z = 0.012 * (3 - n);
      m.receiveShadow = true;
      g.add(m);
      return g;
    });
    // la tela que lo tapa
    const tg = new THREE.PlaneGeometry(1.62, 1.62, 72, 26);
    const t0 = (tg.attributes.position as THREE.BufferAttribute).clone();
    tg.setAttribute('color', new THREE.BufferAttribute(new Float32Array(t0.count * 3).fill(1), 3));
    const tela = mesh(tg, lam('telaCab', () => ({ color: '#ff5a96', vertexColors: true, side: THREE.DoubleSide })));
    G.add(tela);
    M.anim.push((t) => {
      const f = t * 30;
      const u = uno((f - 329) / 11);
      tela.visible = f < 342;
      const p = tg.attributes.position as THREE.BufferAttribute, tc = tg.attributes.color as THREE.BufferAttribute;
      for (let i = 0; i < p.count; i++) {
        const x = t0.getX(i), y = t0.getY(i), k = uno((y + 0.81) / 1.62);
        // pliegues de tela pesada: nacen juntos arriba y se abren abajo; el fondo del pliegue va oscuro
        const fp = x * (15 - 3 * k) + 0.6 + 1.2 * Math.sin(y * 2.3 + x * 1.7) + 2.2 * u * Math.sin(y * 3.1 - f * 0.8);
        const pl = Math.sin(fp), som = 0.76 + 0.34 * Math.sin(fp - 0.8) * (1 - 0.45 * k) + 0.10 * k + 0.12 * u * Math.sin(x * 5 + y * 7 - f * 0.9);
        tc.setXYZ(i, Math.min(1.12, som * 1.05), som * som, som);
        const cae = Math.max(0, Math.abs(x) - 0.62);
        const on = 0.055 * pl * (1 - 0.7 * k) + 0.1 * u * Math.sin(x * 5 + y * 7 - f * 0.9);
        p.setXYZ(i, x * (1 - 0.12 * k) - u * u * (2.6 + 1.2 * k), 1.36 + y - cae * 0.55 - 0.035 * pl * (1 - k) * (1 - k) + u * (1.1 * k + 0.5) - 1.4 * u * u * (1 - k), 0.37 - 0.17 * (y / 0.81) * 0.6 + on - cae * 0.25 + 0.5 * u);
      }
      p.needsUpdate = tc.needsUpdate = true;
      tg.computeVertexNormals();
      hojas.forEach((h, n) => {
        const s = n < 2 ? uno((f - HOJAS_F[n + 1] + 4) / 7) : 0;
        h.rotation.x = -0.125 - 2.9 * suave(s) + (n === 2 ? 0 : 0);
        h.visible = n === 2 ? f > HOJAS_F[2] - 6 : s < 0.92 && (n === 0 || f > HOJAS_F[1] - 6);
      });
      const casa = uno((f - 366) / 8);
      M.focos = [
        { p: [0.2, 2.9, 1.2], a: [0, 1.5, -1.7], r: 7, abre: 34, borde: 0.6, color: casa > 0.5 ? '#ffd890' : '#fff0d0', k: 0.62 },
        { p: [0, 1.6, 0.4], r: 6.5, color: casa > 0.5 ? '#ffb864' : '#ffd8b0', k: 0.42 + 0.25 * casa },
        { p: [0, 2.7, 2.2], a: [0, 1.0, 2.7], r: 6.5, abre: 58, borde: 0.8, color: '#ffd48a', k: 1.0 },
        { p: [-2.6, 1.8, -0.8], r: 4.5, color: '#ff4fa0', k: 0.35 },
        { p: [2.8, 2.4, 0.4], r: 6, color: '#8ad0a0', k: 0.4 },
      ];
    });
    halo(R, 0, 1.55, -2.2, '#ffd89a', 4.2, 0.22);
    // enfrente: la mesa del relieve, con los mandos detrás (contraplano)
    const S = new THREE.Group();
    R.add(S);
    ponerEscultura(S, 'mesaguerra', 0, 0, 1.55, 0.86, PI, { luz: 0.5 });
    colgante(M, S, 0, 2.62, 1.9, H, '#ffd48a', 0.16, 0.9, 1.3);
    M.base = { mundo: 0.42, figuras: 0.56 };
  } else {
    // el maletín: se abre solo en «weapon?» y dentro… la chancla
    const G = new THREE.Group();
    G.position.set(CASO.x, CASO.y, CASO.z);
    R.add(G);
    ponerEscultura(G, 'maletin', 0, 0, 0, 1, 0, { luz: 0.5, brillo: '#4a4038', pulido: 34 });
    const T = ponerEscultura(G, 'tapam', 0, 0.26, -0.42, 1, 0, { luz: 0.5, brillo: '#4a4038', pulido: 34 });
    const C = ponerEscultura(G, 'chancla', 0, 0.2, 0, 1.06, 0, { luz: 0.6, propia: 0.05 });
    const h = halo(G, 0, 0.5, 0.05, '#ffcf6a', 3.2, 0);
    const hc = halo(G, 0, 0.75, -0.2, '#fff0c0', 1.7, 0);
    const k = cono(G, [0, 0.14, 0], [0, 2.3, -0.1], 0.5, 1.7, '#ffd27a', 0);
    // rayos que giran detrás de la chancla: nacen y mueren transparentes (cortados por la tapa parecían cristales)
    const haz = new THREE.PlaneGeometry(0.14, 1.9, 1, 12).translate(0, 1.1, 0);
    const cz: number[] = [];
    for (let i = 0; i < haz.attributes.position.count; i++) { const y = haz.attributes.position.getY(i), k = suave((y - 0.4) / 0.5) * (1 - suave((y - 1.55) / 0.5)); cz.push(k, k, k); }
    haz.setAttribute('color', new THREE.Float32BufferAttribute(cz, 3));
    const ray = Array.from({ length: 10 }, (_, i) => {
      const m = new THREE.Mesh(haz, new THREE.MeshBasicMaterial({ color: '#ffd98a', vertexColors: true, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
      m.position.set(0, 0.72, -0.42);
      m.layers.set(NOINK);
      G.add(m);
      return { m, a: (i / 10) * PI * 2 };
    });
    const ABRE = 1004;
    M.anim.push((t) => {
      const f = t * 30, u = rebote(uno((f - ABRE) / 9)), on = suave((f - ABRE) / 6), s = suave((f - ABRE - 3) / 9);
      T.rotation.x = PI / 2 * (1 - u) + (f < ABRE ? 0 : -0.24 * u);
      T.position.z = -0.42;
      G.position.x = CASO.x + (f > ABRE - 12 && f < ABRE ? 0.008 * Math.sin(f * 2.4) : 0);
      C.position.set(0, 0.16 + 0.56 * s + 0.02 * Math.sin(f * 0.25), 0.06 + 0.1 * s);
      C.rotation.set(1.05 * s, 0.35 * Math.sin(f * 0.11) * s, 0.12 * s);
      h.material.opacity = 0.12 * on;
      hc.material.opacity = 0.15 * on;
      k.uK.value = 0.1 * on;
      for (const q of ray) { q.m.rotation.z = q.a + t * 0.7; (q.m.material as THREE.MeshBasicMaterial).opacity = 0.32 * on * suave((Math.cos(q.m.rotation.z) + 0.05) / 0.4); } // los que apuntan al suelo se veían como manchas en la mesa
      M.focos = [
        { p: [0, CASO.y + 0.9, CASO.z + 0.75], r: 4.6, color: '#ffcf7a', k: 0.8 * on },
        { p: [0, 2.7, -0.6], a: [0, 0.8, -1.0], r: 7, abre: 46, borde: 0.8, color: '#d8e8d0', k: 0.95 - 0.5 * on },
        { p: [-2.9, 1.6, -2.4], r: 4.5, color: '#6af0b0', k: 0.5 },
        { p: [2.4, 2.2, 1.2], r: 6, color: '#a8c8f0', k: 0.35 },
      ];
    });
    M.base = { mundo: 0.34, figuras: 0.5 };
  }
}

// ================================================================================================ la agencia
export function agencia(M: Mundo) {
  const R = M.root;
  const X = 3.6, Z = -2.6, H = 3.2, F = 5;
  piso(R, 'tarima', -X, X, Z, F, { luz: 0.5, tinte: '#ffe2c0' });
  lamina(R, 'muroagencia', [0, 4.8], [0, 3.2], 1, 1, (u, w) => [-2.4 + u, w, Z], { luz: 0.62, propia: 0.05 });
  for (const q of [-1, 1]) plano(R, 1.2, H, lam('muroCian' , () => ({ color: '#17b6b8' })), q * 3.0, H / 2, Z + 0.001);
  plano(R, F - Z, H, lam('muroAma', () => ({ color: '#ffb52e' })), X, H / 2, (F + Z) / 2, -PI / 2);
  plano(R, F - Z, H, lam('muroCian', () => ({ color: '#17b6b8' })), -X, H / 2, (F + Z) / 2, PI / 2);
  plano(R, 2 * X, F - Z, col('#fff4e6'), 0, H, (F + Z) / 2, 0, PI / 2).receiveShadow = false;
  lamina(R, 'ventanafiesta', [0, 2.4], [0, 3.0], 1, 1, (u, w) => [-X + 0.03, w, 1.1 - u], { luz: 0.9, propia: 0.3 });
  // alfombra de círculos
  [[1.75, '#8a3ad0'], [1.42, '#ff5fa8'], [1.08, '#ffd23a'], [0.72, '#ffffff'], [0.4, '#17c0c4']].forEach(([r, c], i) => {
    const m = mesh(new THREE.CircleGeometry(r as number, 56).rotateX(-PI / 2), lam('alf' + i, () => ({ color: c as string })), false);
    m.position.set(0, 0.012 + i * 0.006, -0.35);
    m.receiveShadow = true;
    R.add(m);
  });
  // el sillón huevo que gira y se para en «advertising»
  const S = ponerEscultura(R, 'sillahuevo', 0, 0.03, -0.45, 1.18, PI, { luz: 0.5, brillo: '#a8a0a0', pulido: 60 });
  ponerEscultura(R, 'monsteral', -2.75, 0, -1.55, 1.35, 0.6, { luz: 0.5 });
  ponerEscultura(R, 'monsteral', 2.9, 0, -1.7, 1.2, 2.0, { luz: 0.5 });
  for (const [x, z, k, c] of [[-2.75, -1.55, 0.33, '#ff7a2a'], [2.9, -1.7, 0.3, '#ffffff']] as [number, number, number, string][]) cil(R, k, k * 0.8, 0.42, lam('tiesto' + c, () => ({ color: c })), x, 0.21, z, 32);
  ponerEscultura(R, 'sofa', 2.55, 0, 0.55, 1.0, -PI / 2 + 0.12, { luz: 0.5, tinte: '#ff9ad0' });
  ponerEscultura(R, 'lampapie', -2.35, 0, -0.55, 1.1, 0.4, METALICO);
  halo(R, -2.35, 1.72, -0.5, '#ffd890', 1.7, 0.6);
  // globos de papel que cuelgan a distinta altura
  ([[-1.35, 2.55, -1.3, 0.27, '#ffd23a'], [1.45, 2.42, -1.35, 0.31, '#ff5fa8'], [0.2, 2.86, -1.75, 0.2, '#17c0c4'], [2.2, 2.7, 0.6, 0.24, '#ffffff'], [-2.2, 2.72, 0.9, 0.24, '#ff8a3a']] as [number, number, number, number, string][]).forEach(([x, y, z, r, c], i) => {
    const G = new THREE.Group();
    R.add(G);
    barra(G, [x, y, z], [x, H, z], 0.008, col('#3a2a40'));
    const b = mesh(new THREE.SphereGeometry(r, 26, 14), lam('papelA' + i, () => ({ color: c, emissive: c, emissiveIntensity: 0.42, flatShading: false })));
    b.position.set(x, y, z);
    b.scale.y = 0.86;
    G.add(b);
    for (const k of [-0.5, 0, 0.5]) { const a = mesh(new THREE.TorusGeometry(r * Math.sqrt(1 - k * k) * 1.005, 0.006, 6, 36), col('#ffffff'), false); a.rotation.x = PI / 2; a.position.set(x, y + k * r * 0.86, z); G.add(a); }
    halo(G, x, y, z, c, r * 4.4, 0.3);
  });
  // notas de colores que vuelan con el giro
  const n = 34;
  const N = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.17, 0.17), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), n);
  const nc = ['#ffe45a', '#ff7ab8', '#7ae8e0', '#ffffff', '#b8f06a'].map((c) => new THREE.Color(c));
  for (let i = 0; i < n; i++) N.setColorAt(i, nc[i % 5]);
  N.frustumCulled = false;
  R.add(N);
  const q = new THREE.Object3D();
  const GIRA = 289, PARA = 303;
  M.anim.push((t) => {
    const f = t * 30;
    const u = suave((f - GIRA) / (PARA - GIRA));
    const reb = f > PARA ? 0.16 * Math.exp(-(f - PARA) / 5) * Math.sin((f - PARA) * 0.7) : 0;
    S.rotation.y = PI * (1 - 5 * u) + reb; // dos vueltas y media: acaba de frente
    for (let i = 0; i < n; i++) {
      const a = hh(i, 1) * 6.28 + f * 0.05 * (0.6 + hh(i, 2)) , r = 1.15 + 1.25 * hh(i, 3);
      const y = 0.35 + 2.4 * ((hh(i, 4) + 1 - ((f * 0.006 * (0.6 + 0.8 * hh(i, 5))) % 1)) % 1);
      let x = Math.cos(a) * r;
      const z = -0.7 + Math.sin(a) * r * 0.62;
      if (z > -0.75 && Math.abs(x) < 1.0) x = (x < 0 ? -1 : 1) * (1.0 + 0.35 * hh(i, 6));
      q.position.set(x, y, z);
      q.rotation.set(f * 0.11 + i, f * 0.08 + i * 2, i);
      q.updateMatrix();
      N.setMatrixAt(i, q.matrix);
    }
    N.instanceMatrix.needsUpdate = true;
  });
  polvillo(M, 40, [0, 1.6, -0.4], [5, 2.6, 3.4], '#fff0c0', 0.4);
  rayo(R, -X + 1.1, 1.6, 0.0, 2.2, 3.2, '#ffd79a', 0.22, 0, PI / 2 - 0.5);
  M.base = { mundo: 0.86, figuras: 0.95 };
  M.focos = [{ p: [0.3, 2.9, 1.9], a: [0, 1.0, -0.4], r: 8, abre: 40, borde: 0.8, color: '#ffe2b0', k: 0.75 }, { p: [-2.6, 1.7, 0.6], r: 5, color: '#ffb45a', k: 0.4 }, { p: [2.8, 1.5, -1.2], r: 4.5, color: '#ff6ac0', k: 0.35 }];
}

// ================================================================================================ el río de las luces
const RX0 = (z: number) => -2.35 + 0.55 * Math.sin(z * 0.23 + 0.6) + 0.3 * Math.sin(z * 0.61) - 0.02 * Math.max(0, -z - 10);
const RX1 = (z: number) => 12.8 + 1.1 * Math.sin(z * 0.13 + 1) + 0.03 * Math.max(0, -z - 10);
const BOLAS_C = ['#ffd45a', '#ff5fa8', '#4ae8ff', '#8aff7a', '#ffb03a', '#c07aff', '#ff6a4a', '#fff0b0'].map((c) => new THREE.Color(c));
export const CANOA: P3 = [3.7, -0.04, -1.6];
export const BOLON: P3 = [0.9, 0.2, 3.3];
/** agua del río al atardecer: ondas largas de borde suave que bajan con la corriente, el cielo reflejado (azul hondo de cerca,
 *  rosa de lejos) y la canoa del revés. La de la skill dibujaba aquí rayitas rosas sueltas que parecían gusanos */
const RIO_LUCES_FS = `uniform float uT; uniform vec3 uCerca, uMedio, uLejos, uFin, uC1, uC2, uCasco; uniform vec4 uCanoa; varying vec3 vP;
float h2( vec2 p ){ p = fract( p * vec2( 123.34, 456.21 ) ); p += dot( p, p + 45.32 ); return fract( p.x * p.y ); }
float n2( vec2 p ){ vec2 i = floor( p ), f = fract( p ); f = f * f * ( 3.0 - 2.0 * f );
  return mix( mix( h2( i ), h2( i + vec2( 1.0, 0.0 ) ), f.x ), mix( h2( i + vec2( 0.0, 1.0 ) ), h2( i + vec2( 1.0, 1.0 ) ), f.x ), f.y ); }
// x: onda clara, y: valle oscuro
vec2 ondas( vec2 q ){ q.y += 0.30 * sin( q.x * 1.9 + uT * 0.7 ); float a = n2( q ) * 0.66 + n2( q * 2.13 + vec2( 3.7, uT * 0.22 ) ) * 0.34, w = fwidth( a ) + 0.022;
  return vec2( smoothstep( 0.62 - w, 0.62 + w, a ), 1.0 - smoothstep( 0.35 - w, 0.35 + w, a ) ); }
void main(){
  vec3 V = vP - cameraPosition; float D = length( V ); vec3 d = V / D;
  float el = degrees( atan( 3.0, length( V.xz ) ) ); // por distancia: con la cámara a ras de agua también queda azul hondo de cerca
  vec3 c = mix( uFin, uLejos, smoothstep( 1.0, 4.5, el ) ); c = mix( c, uMedio, smoothstep( 4.0, 13.0, el ) ); c = mix( c, uCerca, smoothstep( 12.0, 34.0, el ) );
  // el mismo dibujo a cualquier distancia: la escala se dobla con la distancia y se funde de una a otra
  float l = log2( max( D, 0.6 ) / 5.0 ), i0 = floor( l ), k = smoothstep( 0.15, 0.85, fract( l ) );
  vec2 p = vec2( vP.x * 0.62, ( vP.z + uT * 0.30 ) * 1.75 );
  vec2 o = mix( ondas( p / exp2( i0 ) + i0 * 17.3 ), ondas( p / exp2( i0 + 1.0 ) + ( i0 + 1.0 ) * 17.3 ), k ) * ( 1.0 - smoothstep( 40.0, 90.0, D ) );
  // la canoa del revés
  vec3 r = vec3( d.x, - d.y, d.z ); vec2 a = vec2( cos( uCanoa.w ), - sin( uCanoa.w ) ), nn = vec2( sin( uCanoa.w ), cos( uCanoa.w ) );
  float t = dot( uCanoa.xz - vP.xz, nn ) / dot( r.xz, nn );
  if ( t > 0.0 && t < 4.0 ) { vec2 H = vP.xz + r.xz * t; float X = dot( H - uCanoa.xz, a ), Y = r.y * t + 0.09 * ( n2( vec2( vP.x * 1.7, vP.z * 5.0 + uT * 0.8 ) ) - 0.5 );
    float al = 0.34 + 0.34 * pow( abs( X ) / 2.2, 3.0 ); float en = ( 1.0 - smoothstep( 1.70, 2.24, abs( X ) ) ) * ( 1.0 - smoothstep( al - 0.16, al + 0.10, Y ) );
    c = mix( c, mix( uCasco * 0.55, uCasco, smoothstep( 0.05, 0.30, Y ) ), en * ( 0.70 - 0.25 * o.x ) ); }
  c = mix( c, mix( uC1, uC2, smoothstep( 26.0, 5.0, el ) ), o.x * 0.34 );
  c *= 1.0 - 0.16 * o.y;
  gl_FragColor = vec4( c, 1.0 );
}`;
function aguaRio(M: Mundo) {
  const u = (h: string) => ({ value: untone(h) });
  const U = { uT: { value: 0 }, uCerca: u('#2c4bab'), uMedio: u('#8a5fc4'), uLejos: u('#d982c4'), uFin: u('#f0a8c4'), uC1: u('#7f9cf2'), uC2: u('#ffc4d2'), uCasco: u('#e07a36'), uCanoa: { value: new THREE.Vector4(CANOA[0], 0, CANOA[2], 0.16) } };
  const m = new THREE.Mesh(new THREE.PlaneGeometry(170, 260).rotateX(-PI / 2), new THREE.ShaderMaterial({ uniforms: U, vertexShader: 'varying vec3 vP; void main(){ vP = ( modelMatrix * vec4( position, 1.0 ) ).xyz; gl_Position = projectionMatrix * viewMatrix * vec4( vP, 1.0 ); }', fragmentShader: RIO_LUCES_FS }));
  m.position.set(0, 0, -100);
  M.root.add(m);
  M.anim.push((t) => (U.uT.value = t));
}
/** bola de luz: cristal con el corazón casi blanco, el borde de su color y un brillo arriba (planas parecían confeti) */
const bolaLuz = () => new THREE.ShaderMaterial({
  vertexShader: 'varying vec3 vC, vN, vV; void main(){ vC = instanceColor; vec4 mv = modelViewMatrix * instanceMatrix * vec4( position, 1.0 ); vV = normalize( - mv.xyz ); vN = normalize( normalMatrix * mat3( instanceMatrix ) * normal ); gl_Position = projectionMatrix * mv; }',
  fragmentShader: `varying vec3 vC, vN, vV; void main(){ vec3 N = normalize( vN ); float f = max( dot( N, normalize( vV ) ), 0.0 );
    vec3 c = mix( vC * vC * 0.50, vC, smoothstep( 0.05, 0.60, f ) );
    c = mix( c, vC * 0.55 + vec3( 0.62, 0.58, 0.48 ), 0.62 * smoothstep( 0.66, 1.0, f ) );
    c += vec3( 0.75 ) * smoothstep( 0.955, 0.985, dot( N, normalize( vec3( -0.48, 0.66, 0.58 ) ) ) );
    gl_FragColor = vec4( c, 1.0 ); }`,
});
export function rio(M: Mundo, v: number) {
  const R = M.root;
  aguaRio(M);
  const orillaM = (s: number) => {
    const g = new THREE.PlaneGeometry(1, 1, 22, 300);
    const p = g.attributes.position;
    const uvA = g.attributes.uv;
    for (let i = 0; i < p.count; i++) {
      const u = p.getX(i) + 0.5, z = 16 - (0.5 - p.getY(i)) * 220;
      const x0 = s < 0 ? RX0(z) : RX1(z);
      const x = x0 + s * (u ** 1.8 * 60 - 0.7);
      const dd = Math.abs(x - x0) * (s * (x - x0) > 0 ? 1 : -1);
      p.setXYZ(i, x, dd < 0 ? 0.4 * dd : 0.26 * suave(dd / 0.9) + 0.35 * uno((dd - 3) / 14), z);
      uvA.setXY(i, x / 4.4, z / 4.4);
    }
    if (s < 0) g.setIndex(Array.from(g.index!.array).reverse());
    g.computeVertexNormals();
    const m = mesh(g, lam('orillaRio', () => ({ map: HOJAS(false), side: THREE.DoubleSide })), false);
    m.receiveShadow = true;
    R.add(m);
  };
  orillaM(-1);
  orillaM(1);
  const libre = (x: number, z: number) => Math.max(RX0(z) - x, x - RX1(z)) - (z > -5 ? 2.2 : 0.4);
  selvaAlrededor(M, 1700, libre, [-34, 46, -120, 14], { ceibas: 34, palmas: 34, platanos: 34, matas: 84, helechos: 0, techo: 70, frio: 0.35, fondo: 40 });
  // muro de selva al fondo, donde el río tuerce
  const FD: Mata[] = [];
  for (let i = 0; i < 90; i++) FD.push({ x: -50 + 110 * hh(i, 1), y: 2 + 11 * hh(i, 2) ** 1.3, z: -126 - 22 * hh(i, 3), k: 2.4 + 2.2 * hh(i, 4), c: new THREE.Color(0.5, 0.44, 0.62).multiplyScalar(0.8 + 0.4 * hh(i, 5)) });
  siembra(R, 'copamini', FD, { luz: 0.5, sombra: false });
  // --- las bolas de luz con su mensaje dentro
  const n = 430;
  const L: Bombilla[] = [];
  const S0 = Array.from({ length: n }, (_, i) => {
    const near = i < 90;
    return { z: near ? 4.5 - 13 * hh(i, 11) : -6 - 108 * hh(i, 12) ** 1.25, u: hh(i, 13), r: 0.15 + 0.045 * hh(i, 14), w: hh(i, 15) * 6.28, i };
  });
  S0.forEach((s) => L.push({ p: [0, 0, 0], c: BOLAS_C[s.i % 8], s: 1.25 + 0.5 * hh(s.i, 16), t: -1, f: 0.25 }));
  const Q = luces(M, R, L, { k: 0.46, flota: true });
  const bola = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 28, 20), bolaLuz(), n);
  const ref = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ map: rielTex(), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }), n);
  for (const I of [bola, ref]) { I.frustumCulled = false; I.layers.set(NOINK); R.add(I); }
  ref.renderOrder = 4;
  const c1 = new THREE.Color();
  S0.forEach((s) => { bola.setColorAt(s.i, c1.copy(BOLAS_C[s.i % 8]).multiplyScalar(1.15)); ref.setColorAt(s.i, c1.copy(BOLAS_C[s.i % 8]).multiplyScalar(0.62)); });
  const at = Q.g.attributes.position as THREE.BufferAttribute;
  const as = Q.g.attributes.aS as THREE.BufferAttribute;
  const m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), e4 = new THREE.Euler(), a3 = new THREE.Vector3(), b3 = new THREE.Vector3();
  M.anim.push((t, cam) => {
    const macro = t > sg(934.5) && t < sg(960.5);
    for (const s of S0) {
      const z = s.z - 0.32 * (t - sg(900)) * (0.7 + 0.6 * s.u);
      const x0 = RX0(z) + 0.5, x1 = RX1(z) - 0.5;
      let x = x0 + (x1 - x0) * (0.02 + 0.96 * s.u) + 0.16 * Math.sin(t * 0.7 + s.w);
      // hueco para la canoa y para el bolón del primer plano
      const dx = x - CANOA[0], dz = (z - CANOA[2]) * 2.2, d = Math.hypot(dx, dz);
      if (d < 2.4) x += ((dx < 0 ? -1 : 1) * (2.4 - d));
      if (macro && z > 1.6 && Math.abs(x - BOLON[0]) < 1.7) x = BOLON[0] + (x < BOLON[0] ? -1 : 1) * (1.7 + 0.5 * s.u);
      const y = 0.035 + 0.03 * Math.sin(t * 2.1 + s.w * 3);
      at.setXYZ(s.i, x, y + 0.03, z);
      // ¿tiene la canoa (o a quien va en ella) delante? entonces su resplandor no se adelanta: se veía encima del casco
      const kc = (CANOA[2] - cam.position.z) / (z - cam.position.z), xc = cam.position.x + (x - cam.position.x) * kc, yc = cam.position.y * (1 - kc);
      as.setX(s.i, L[s.i].s * (kc > 0 && kc < 1 && Math.abs(xc - CANOA[0]) < 2.9 && yc < 2.4 ? -1 : 1));
      bola.setMatrixAt(s.i, m4.makeScale(s.r, s.r, s.r).setPosition(x, y, z));
      const an = Math.atan2(cam.position.x - x, cam.position.z - z), l = 1.5 + 0.05 * Math.hypot(cam.position.x - x, cam.position.z - z);
      q4.setFromEuler(e4.set(0, an, 0));
      ref.setMatrixAt(s.i, m4.compose(a3.set(x + Math.sin(an) * l * 0.5, 0.045, z + Math.cos(an) * l * 0.5), q4, b3.set(0.34, 1, l)));
    }
    at.needsUpdate = true;
    as.needsUpdate = true;
    bola.instanceMatrix.needsUpdate = true;
    ref.instanceMatrix.needsUpdate = true;
  });
  // --- la canoa y el cajón que se vuelca
  const CN = new THREE.Group();
  CN.position.set(...CANOA);
  R.add(CN);
  ponerEscultura(CN, 'canoa', 0, 0, 0, 1.12, 0, { luz: 0.5 });
  const CJ = new THREE.Group();
  CJ.position.set(-0.98, 0.72, 0.30);
  CN.add(CJ);
  ponerEscultura(CJ, 'cajon', 0, -0.36, 0, 0.62, 0, { luz: 0.55 });
  const nb = 34;
  const cae = new THREE.InstancedMesh(new THREE.SphereGeometry(0.115, 24, 16), bolaLuz(), nb);
  cae.frustumCulled = false;
  cae.layers.set(NOINK);
  CN.add(cae);
  const LC: Bombilla[] = Array.from({ length: nb }, (_, i) => ({ p: [0, -9, 0] as P3, c: BOLAS_C[i % 8], s: 0.8, t: -1, f: 0.1 }));
  const QC = luces(M, CN, LC, { k: 0.34 });
  const ac = QC.g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < nb; i++) cae.setColorAt(i, BOLAS_C[i % 8]);
  M.anim.push((t) => {
    const b = 0.03 * Math.sin(t * 1.6);
    CN.position.y = CANOA[1] + b;
    CN.rotation.set(0.02 * Math.sin(t * 1.3), 0.16 + 0.02 * Math.sin(t * 0.9), 0.02 * Math.sin(t * 1.9));
    CJ.rotation.set(1.02 + 0.05 * Math.sin(t * 5), 0.1, 0);
    for (let i = 0; i < nb; i++) {
      const u = (t * 1.35 + i / nb) % 1;
      const x = -0.98 + (hh(i, 21) - 0.5) * 0.42, z = 0.62 + 1.25 * u + 0.1 * hh(i, 22), y = 0.78 + 0.28 * u - 1.5 * u * u;
      const vis = y > -0.1;
      cae.setMatrixAt(i, m4.makeScale(vis ? 1 : 0, vis ? 1 : 0, vis ? 1 : 0).setPosition(x, y, z));
      ac.setXYZ(i, x, vis ? y : -9, z);
    }
    cae.instanceMatrix.needsUpdate = true;
    ac.needsUpdate = true;
  });
  // --- el bolón del primer plano, con la carta enrollada dentro
  const B = new THREE.Group();
  R.add(B);
  const rad = 0.46;
  const cristal = (lado: THREE.Side, k: number) => new THREE.Mesh(new THREE.SphereGeometry(rad, 48, 32), new THREE.ShaderMaterial({
    uniforms: { uC: { value: new THREE.Color('#ffc04a') }, uK: { value: k } },
    vertexShader: 'varying vec3 vN, vV; void main(){ vec4 mv = modelViewMatrix * vec4( position, 1.0 ); vV = normalize( - mv.xyz ); vN = normalize( normalMatrix * normal ); gl_Position = projectionMatrix * mv; }',
    fragmentShader: `uniform vec3 uC; uniform float uK; varying vec3 vN, vV; void main(){ float f = 1.0 - abs( dot( normalize( vN ), normalize( vV ) ) ); vec3 r = reflect( - normalize( vV ), normalize( vN ) );
      float b = 0.85 * smoothstep( 0.962, 0.985, dot( normalize( r ), normalize( vec3( -0.62, 0.72, 0.42 ) ) ) ) + 0.35 * smoothstep( 0.990, 0.997, dot( normalize( r ), normalize( vec3( -0.35, 0.90, 0.30 ) ) ) );
      gl_FragColor = vec4( uC * ( 0.10 + 1.15 * pow( f, 2.6 ) ) * uK + vec3( b ) * uK, 1.0 ); }`,
    side: lado, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  }));
  for (const [s, k] of [[THREE.BackSide, 0.6], [THREE.FrontSide, 1]] as [THREE.Side, number][]) { const m = cristal(s, k); m.layers.set(NOINK); m.renderOrder = 5; B.add(m); }
  const borde = new THREE.Mesh(new THREE.SphereGeometry(rad * 1.002, 48, 32), new THREE.ShaderMaterial({
    vertexShader: 'varying vec3 vN, vV; void main(){ vec4 mv = modelViewMatrix * vec4( position, 1.0 ); vV = normalize( - mv.xyz ); vN = normalize( normalMatrix * normal ); gl_Position = projectionMatrix * mv; }',
    fragmentShader: 'varying vec3 vN, vV; void main(){ float f = 1.0 - abs( dot( normalize( vN ), normalize( vV ) ) ); gl_FragColor = vec4( mix( vec3( 1.0, 0.72, 0.26 ), vec3( 0.95, 0.36, 0.08 ), smoothstep( 0.70, 1.0, f ) ), 0.05 + 0.80 * smoothstep( 0.45, 1.0, f ) * f * f ); }',
    transparent: true, depthWrite: false,
  }));
  borde.layers.set(NOINK);
  borde.renderOrder = 4;
  B.add(borde);
  const aro = mesh(new THREE.TorusGeometry(rad * 1.001, 0.0045, 8, 80), new THREE.MeshBasicMaterial({ color: '#ffdf9a' }), false);
  aro.rotation.x = PI / 2;
  aro.layers.set(NOINK);
  B.add(aro);
  const RO = ponerEscultura(B, 'rollo', 0, -0.03, 0, 1.12, 0, { luz: 0.8, propia: 0.16 });
  RO.rotation.set(0.1, 0.25, 0.34);
  const hb = halo(B, 0, 0, -0.5, '#ffc45a', 2.4, 0.3);
  luces(M, B, Array.from({ length: 9 }, (_, i) => ({ p: [0.3 * Math.cos(i * 0.7), -0.22 + 0.05 * Math.sin(i * 2), 0.3 * Math.sin(i * 0.7)] as P3, c: BOLAS_C[i % 8], s: 0.28, t: -1, f: 0.6 })), { k: 1 });
  M.anim.push((t) => {
    const f = t * 30;
    B.visible = f >= 934.5 && f < 960.5;
    B.position.set(BOLON[0] + 0.02 * Math.sin(t * 1.1), BOLON[1] + 0.035 * Math.sin(t * 1.9), BOLON[2]);
    B.rotation.set(0.05 * Math.sin(t * 1.4), 0.5 * (t - sg(947)), 0.06 * Math.sin(t * 1.2));
    hb.material.opacity = 0.28 + 0.04 * Math.sin(t * 4);
  });
  luciernagas(M, 40, [3, 2.0, -6], [22, 3.6, 24], 0.8, 0.26);
  M.base = { mundo: 0.95, figuras: 0.95 };
  M.anim.push((t) => {
    const f = t * 30;
    const carta = f >= 961;
    M.focos = carta
      ? [{ p: [-1.7, 0.5, 2.9], r: 4.2, color: '#ffc45a', k: 1.0 }, { p: [0.4, 0.5, 0.6], r: 6, color: '#ff7ab8', k: 0.6 }, { p: [-3.8, 1.8, 0.4], r: 5, color: '#5ae0ff', k: 0.4 }]
      : [{ p: [CANOA[0] - 1.0, 0.7, CANOA[2] + 1.6], r: 5.5, color: '#ffc45a', k: 1.15 }, { p: [CANOA[0] + 1.6, 0.5, CANOA[2] + 1.4], r: 5, color: '#ff6ab0', k: 0.65 }, { p: [CANOA[0], 0.5, CANOA[2] - 2.4], r: 6, color: '#5ae0ff', k: 0.5 }, { p: [0.4, 0.8, -9], r: 12, color: '#ffb44a', k: 0.5 }, { p: [8, 0.8, -14], r: 14, color: '#ff7ab0', k: 0.5 }];
  });
  void v;
}
const rielTex = () => ctex('rielAgua', 64, 256, (g) => {
  // de cerca (abajo) se deshace en rayitas, como un reflejo rizado
  for (let y = 0; y < 256; y += 1) {
    const u = y / 256, w = 10 + 18 * u + 6 * Math.sin(y * 0.6), k = (1 - u) ** 1.4 * (0.55 + 0.45 * Math.sin(y * 0.55 + 2 * Math.sin(y * 0.13)));
    const q = g.createLinearGradient(32 - w, 0, 32 + w, 0);
    q.addColorStop(0, 'rgba(255,255,255,0)');
    q.addColorStop(0.5, `rgba(255,255,255,${Math.max(0, k)})`);
    q.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = q;
    g.fillRect(32 - w, y, 2 * w, 1);
  }
});

// ================================================================================================ la casa de la mamá
/** casa del pueblo con su puerta de dos hojas; `abre` = cuánto (0..1) según el tiempo; dentro, luz de hogar */
function casa(M: Mundo, R: THREE.Object3D, x: number, z: number, yaw: number, tinte: string | undefined, abre: ((t: number) => number) | null, k = 1) {
  const G = new THREE.Group();
  G.position.set(x, 0, z);
  G.rotation.y = yaw;
  G.scale.setScalar(k);
  R.add(G);
  ponerEscultura(G, 'fachada', 0, 0, 0, 1, 0, { luz: 0.48, ...(tinte ? { tinte } : {}) });
  const A = [-1, 1].map((s) => {
    const p = new THREE.Group();
    p.position.set(s * 0.62, 0.02, -0.06);
    G.add(p);
    const h = ponerEscultura(p, 'hojapuerta', 0, 0, 0, 1, 0, { luz: 0.5, ...(tinte ? { tinte } : {}) });
    h.scale.x = -s; // la hoja se dibuja de la bisagra hacia el centro
    return { p, s };
  });
  // dentro: pared cálida con su lámpara y un retrato
  const d = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 2.5), new THREE.MeshBasicMaterial({ map: dentroTex() }));
  d.position.set(0, 1.18, -1.2);
  G.add(d);
  for (const s of [-1, 1]) { const l = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 2.5), new THREE.MeshBasicMaterial({ color: '#c8783a', side: THREE.DoubleSide })); l.position.set(s * 0.86, 1.18, -0.68); l.rotation.y = -s * PI / 2; G.add(l); }
  halo(G, 0.98, 2.14, 0.3, '#ffcf7a', 1.0, 0.5);
  if (abre) M.anim.push((t) => { const u = abre(t); for (const { p, s } of A) p.rotation.y = s * -1.75 * u; });
  return G;
}
const dentroTex = () => ctex('dentroCasa', 440, 500, (g) => {
  const q = g.createRadialGradient(220, 190, 30, 220, 220, 330);
  q.addColorStop(0, '#ffe9a8');
  q.addColorStop(0.55, '#ffb858');
  q.addColorStop(1, '#c8682e');
  g.fillStyle = q;
  g.fillRect(0, 0, 440, 500);
  const p = new Pen(g);
  p.poly([[60, 120], [150, 120], [150, 230], [60, 230]], '#fff3d8', 8);
  p.ell(105, 172, 24, 26, '#f8f3ee', 5);
  p.stroke(curve([92, 150], [104, 128], [118, 140]), 9, '#b5562a');
  for (const s of [-1, 1]) p.dot(105 + s * 8, 172, 3);
  p.poly([[290, 330], [400, 330], [400, 500], [290, 500]], '#8a5a34', 8);
  p.poly(lisa([[312, 330], [318, 286], [345, 270], [372, 286], [378, 330]], true, 5), '#4aa85a', 7);
  p.dot(332, 300, 7, '#ff4a5a'); p.dot(356, 306, 7, '#ffd23a'); p.dot(345, 268, 9, '#ffd23a');
});
/** farolitos de papel con su vela, en fila (la noche de las velitas) */
function farolitos(M: Mundo, R: THREE.Object3D, L: P3[], k: number) {
  const C = ['#ff5a6a', '#ffc83a', '#4ad8c8', '#ff8ad0', '#8ae05a', '#ff9a3a'];
  L.forEach(([x, y, z], i) => {
    const c = C[i % 6];
    const m = mesh(new THREE.BoxGeometry(0.2, 0.3, 0.2), lam('farolito' + c, () => ({ color: c, emissive: c, emissiveIntensity: 0.55 })));
    m.position.set(x, y + 0.15, z);
    m.rotation.y = hh(i, 3);
    R.add(m);
    const h = halo(R, x, y + 0.18, z + 0.05, '#ffcf7a', 0.95, k);
    M.anim.push((t) => (h.material.opacity = k * (0.82 + 0.18 * Math.sin(t * 9 + i * 2.1))));
  });
}
const banderinesEntre = (R: THREE.Object3D, a: P3, b: P3) => {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), L = A.distanceTo(B), n = Math.max(1, Math.round(L / 2.4)), yaw = Math.atan2(-(b[2] - a[2]), b[0] - a[0]);
  for (let i = 0; i < n; i++) {
    const u = i / n, u1 = (i + 1) / n, y = (q: number) => a[1] + (b[1] - a[1]) * q - 0.55 * 4 * q * (1 - q);
    const g = ponerEscultura(R, 'banderines', a[0] + (b[0] - a[0]) * u, y(u), a[2] + (b[2] - a[2]) * u, L / n / 2.4, yaw, { luz: 0.55, dosCaras: true });
    g.rotation.set(0, yaw, Math.atan2(y(u1) - y(u), L / n), 'YXZ');
  }
};
const PLAZA = () => sueloTex('plazaPueblo', '#d2a878', ['#c0936a', '#e0bb8c', '#b8895c', '#cda07a'], ['#a87a52', '#e8c89c', '#9a7050', '#c79a6a'], 260);
export const PUERTA: P3 = [0, 0.02, -3.2];
export function hogar(M: Mundo, v: number) {
  const R = M.root;
  suelo(R, PLAZA(), 90, 4.4, 0, 0, 0);
  const ABRE = v === 0 ? 1014 : 900;
  casa(M, R, 0, -3.2, 0, undefined, (t) => rebote(uno((t * 30 - ABRE) / 7)));
  casa(M, R, -6.55, -3.0, 0.1, '#a8ffe8', null);
  casa(M, R, 6.55, -3.0, -0.1, '#ffd0e8', null);
  // escalón de la puerta y acera
  caja(R, 20, 0.14, 1.5, lam('acera', () => ({ color: '#c8b8a0' })), 0, 0, -2.75);
  // detrás: palmeras y la loma verde
  siembra(R, 'palmal', [[-3.5, -6.2, 1.0], [3.7, -6.6, 1.12], [-8.4, -7.2, 1.15], [8.8, -7, 1.0], [0.6, -8.6, 1.25], [-5.8, -10, 1.3], [6.2, -10.5, 1.2]].map(([x, z, k], i) => ({ x, z, k, yaw: i * 1.9 })), { luz: 0.4 });
  const L: Mata[] = [];
  for (let i = 0; i < 110; i++) { const d = 15 + 60 * hh(i, 1), x = (hh(i, 2) - 0.5) * (40 + 1.3 * d); L.push({ x, y: 1 + 0.17 * d + 3 * hh(i, 3), z: -d, k: 1.7 + 1.6 * hh(i, 4), c: new THREE.Color(0.8 + 0.3 * hh(i, 5), 0.95 + 0.25 * hh(i, 6), 0.7) }); }
  siembra(R, 'copamini', L, { luz: 0.4, sombra: false });
  // macetas y plantas a los lados de la puerta
  for (const [n, x, z, k, a] of [['heliconia', -1.35, -2.1, 0.62, 0.4], ['monsteral', 1.5, -2.15, 0.6, 1.4], ['heliconia', 2.75, -2.2, 0.66, 2.0], ['monsteral', -2.8, -2.2, 0.66, 0.2]] as [string, number, number, number, number][]) {
    cil(R, 0.23, 0.17, 0.32, lam('barroT', () => ({ color: '#c86a3c' })), x, 0.3, z, 24);
    ponerEscultura(R, n, x, 0.42, z, k, a, { luz: 0.48 });
  }
  banderinesEntre(R, [-6.4, 4.3, -1.6], [0, 4.0, -1.5]);
  banderinesEntre(R, [0, 4.0, -1.5], [6.4, 4.3, -1.6]);
  banderinesEntre(R, [-5.2, 4.6, 0.8], [5.2, 4.6, 0.6]);
  farolitos(M, R, Array.from({ length: 12 }, (_, i) => [-4.4 + i * 0.8 + (i > 5 ? 0.0 : 0) + (i < 6 ? -0.45 : 0.45), 0.14, -2.12] as P3), v ? 0.6 : 0.28);
  for (const s of [-1, 1]) siembra(R, 'plataneral', [{ x: s * 9.6, z: 0.4, k: 1.1, yaw: s }, { x: s * 10.4, z: 3.2, k: 1.2, yaw: s * 2 }], { luz: 0.4 });
  // enfrente de la casa (contraplano): la plaza y la selva del otro lado
  const E: Mata[] = [];
  for (let i = 0; i < 70; i++) { const d = 13 + 26 * hh(i, 11); E.push({ x: (hh(i, 12) - 0.5) * (30 + d), y: 1 + 0.2 * d * hh(i, 13), z: d, k: 1.6 + 1.3 * hh(i, 14), c: new THREE.Color(0.85, 1, 0.72) }); }
  siembra(R, 'copamini', E, { luz: 0.4, sombra: false });
  siembra(R, 'palmal', [[-4.5, 11, 1], [3.8, 12.4, 1.15], [-9, 12, 1.2], [9.5, 11.5, 1.0]].map(([x, z, k], i) => ({ x, z, k, yaw: i * 2.3 })), { luz: 0.4 });
  polvillo(M, 50, [0, 1.6, -0.5], [7, 3, 5], '#ffe2a0', v ? 0.6 : 0.3, 0.05);
  if (v) { // hora dorada: la puerta echa luz y caen flores de papel
    halo(R, 0, 1.4, -3.9, '#ffc46a', 5, 0.35);
    M.focos = [{ p: [0, 1.6, -2.4], r: 6, color: '#ffb85a', k: 0.8 }];
  } else M.focos = [{ p: [0, 1.5, -3.6], r: 3.6, color: '#ffb85a', k: 0.6 }];
  M.base = { mundo: 1, figuras: 1 };
}

// ================================================================================================ la salida de la selva
export function salida(M: Mundo, v: number) {
  const R = M.root;
  suelo(R, PLAZA(), 70, 4.4, 0, 14, 0);
  suelo(R, HOJAS(true), 90, 4.6, 0, -50, 0.006);
  // sendero de tierra que sale de la selva hacia el pueblo
  const forma = new THREE.Shape();
  const P: P2[] = [];
  for (let i = 0; i <= 138; i++) { const z = 2 - i * 0.3; P.push([0.9 * Math.sin(z * 0.17) - 1.5 - 0.35 * Math.sin(z * 0.9) - Math.max(0, z + 7) * 0.62, -z]); }
  for (let i = 138; i >= 0; i--) { const z = 2 - i * 0.3; P.push([0.9 * Math.sin(z * 0.17) + 1.5 + 0.35 * Math.sin(z * 1.1 + 1) + Math.max(0, z + 7) * 0.62, -z]); }
  P.forEach(([x, y], i) => (i ? forma.lineTo(x, y) : forma.moveTo(x, y)));
  const g = new THREE.ShapeGeometry(forma, 8);
  const uvA = g.attributes.uv, pa = g.attributes.position;
  for (let i = 0; i < uvA.count; i++) uvA.setXY(i, pa.getX(i) / 4.4, pa.getY(i) / 4.4);
  const cam = mesh(g.rotateX(-PI / 2), lam('senda', () => ({ map: PLAZA() })), false);
  cam.position.y = 0.016;
  cam.receiveShadow = true;
  R.add(cam);
  // helechos y matas que rompen el borde del sendero
  const orl: Mata[] = [];
  for (let i = 0; i < 60; i++) {
    const z = -6.5 - 22 * hh(i, 71), s = i % 2 ? 1 : -1;
    const e = 0.9 * Math.sin(z * 0.17) + s * (1.62 + 0.35 * Math.sin(z * (s > 0 ? 1.1 : 0.9) + (s > 0 ? 1 : 0)) * s + Math.max(0, z + 7) * 0.62 + 0.55 * hh(i, 72));
    orl.push({ x: e, z, k: 0.3 + 0.34 * hh(i, 73), c: new THREE.Color(0.9 + 0.3 * hh(i, 74), 1 + 0.15 * hh(i, 75), 0.75) });
  }
  siembra(R, 'helechol', orl, { luz: 0.42 });
  const centro = (z: number) => 0.9 * Math.sin(z * 0.17);
  const libre = (x: number, z: number) => (z > -7 ? Math.min(12 - 0, Math.abs(x) - 11.5) : Math.abs(x - centro(z)) - (2.0 + Math.max(0, z + 12) * 1.4));
  selvaAlrededor(M, 2300, libre, [-30, 30, -58, -5], { ceibas: 26, palmas: 16, platanos: 28, matas: 54, helechos: 50, techo: 56, frio: 0, fondo: 34 });
  // el pueblo recibe: una casa a cada lado, banderines y farolitos
  casa(M, R, -5.4, -1.4, 0.78, '#ffd8a8', null, 0.95);
  casa(M, R, 5.4, -1.4, -0.78, '#a8f0ff', null, 0.95);
  banderinesEntre(R, [-4.4, 4.1, -2.6], [4.4, 4.1, -2.6]);
  banderinesEntre(R, [-3.9, 3.9, -0.6], [3.9, 3.9, -0.6]);
  banderinesEntre(R, [-4.4, 4.6, 2.2], [4.4, 4.6, 2.2]);
  farolitos(M, R, Array.from({ length: 10 }, (_, i) => { const s = i % 2 ? 1 : -1, z = -2.6 - Math.floor(i / 2) * 1.5; return [centro(z) + s * (1.95 + Math.max(0, z + 7) * 0.5), 0, z] as P3; }), 0.7);
  siembra(R, 'heliconia', [[-3.6, -5.2, 0.95, 0.3], [3.8, -5.4, 1.0, 1.9], [-2.9, -8.4, 1.0, 1.1], [3.2, -8.8, 0.9, 2.6]].map(([x, z, k, yaw]) => ({ x, z, k, yaw })), { luz: 0.48 });
  // el sol entra por el hueco del camino
  halo(R, centro(-40), 5.0, -44, '#ffe6a8', 26, 0.5);
  halo(R, centro(-34), 3.2, -34, '#ffd080', 14, 0.34);
  for (const [x, z, r, w] of [[-2.6, -12, 0.34, 1.8], [1.6, -15, -0.26, 2.0], [-0.6, -20, 0.12, 2.6], [3.0, -10, -0.42, 1.5]]) rayo(R, x, 5.8, z, w, 13, '#ffe6a8', 0.24, 0, 0).rotation.z = r;
  // pétalos y papelillos que tira la gente
  const n = 110;
  const I = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.1, 0.065), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), n);
  const cc = ['#ffd23a', '#ff5a8a', '#ffffff', '#4ad0e0', '#ff8a3a'].map((c) => new THREE.Color(c));
  for (let i = 0; i < n; i++) I.setColorAt(i, cc[i % 5]);
  I.frustumCulled = false;
  R.add(I);
  const q = new THREE.Object3D();
  M.anim.push((t) => {
    for (let i = 0; i < n; i++) {
      const y = 4.2 - ((t * (0.55 + 0.35 * hh(i, 1)) + 4.2 * hh(i, 2)) % 4.2);
      q.position.set((hh(i, 3) - 0.5) * 9 + 0.3 * Math.sin(t * 2 + i), y, -9.5 + 7.6 * hh(i, 4) + 0.2 * Math.cos(t * 1.7 + i));
      q.rotation.set(t * 5 + i, t * 3 + i * 2, i);
      q.updateMatrix();
      I.setMatrixAt(i, q.matrix);
    }
    I.instanceMatrix.needsUpdate = true;
  });
  guacamayas(M, [[-2.2, 5.0, -8, 1], [1.4, 5.7, -11, 1]], sg(822), sg(866), 1.4, 6);
  M.base = { mundo: 1, figuras: 1 };
  M.focos = [{ p: [0, 3.0, -9], r: 11, color: '#ffd890', k: 0.55 }];
  void v;
  void sitios;
}
void dice;
void bombillas;
void INK;
