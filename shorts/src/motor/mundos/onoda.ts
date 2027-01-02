// Hiroo Onoda (vídeo «The Soldier Who Fought for 29 Years After the War», isla de Lubang 1944-1974 y Japón 1974):
//  - selva: la selva de Lubang (Filipinas): suelo de hojarasca, ceibas con raíces de tabla y lianas, palmeras,
//    plataneras, helechos y hojas gigantes, rocas con musgo y las colinas verdes al fondo. Variante v % 4:
//      0 el escondite de Onoda: cobertizo de bambú con techo de palma, fuego de piedras con la olla, cantimplora;
//      1 octavillas que caen del cielo (y otras ya caídas en el suelo y en las matas);
//      2 el campamento de Suzuki (1974): tienda naranja, mochila, hornillo y un fuego pequeño;
//      3 un claro con un tronco caído (donde se leyó la orden de rendición).
//    De noche: luciérnagas y el fuego encendido.
//  - libreria: librería pequeña de Japón (1974): estanterías hasta el techo llenas de libros, mostrador con la caja
//    registradora, pilas de libros, lámpara de escritorio, ventana de papel (shoji) y el cartel «本».
import * as THREE from 'three';
import { Mundo } from './base';
import { ctex, grassHD, rep } from '../skill/paint';
import { SUELO_MADERA, caja, col, glow, halo, hh, lam, mesh, palmera, rayo, roca, sueloTex, suelo } from './kit';

const TAU = Math.PI * 2;
const VERDES = ['#4f8f2e', '#5c9c34', '#467f2a', '#66a83a', '#3f7526'];
const md = (a: number, n: number) => ((Math.round(a) % n) + n) % n;

// ------------------------------------------------------------------------------------------------ texturas
const HOJARASCA = () => sueloTex('hojarasca', '#6f7a3a', ['#5d6a30', '#7f8742', '#6a5a30', '#58702c'], ['#8a6a3a', '#a07a44', '#3f5a24', '#b08a4a'], 320);
/** corteza clara de ceiba con vetas verticales */
const CORTEZA = () =>
  ctex('cortezaSelva', 256, 512, (g, r) => {
    g.fillStyle = '#9a8a6a';
    g.fillRect(0, 0, 256, 512);
    for (let i = 0; i < 60; i++) {
      g.strokeStyle = `rgba(${r() < 0.5 ? '70,60,40' : '190,180,150'},0.35)`;
      g.lineWidth = 2 + r() * 4;
      const x = r() * 256;
      g.beginPath();
      g.moveTo(x, 0);
      g.bezierCurveTo(x + (r() - 0.5) * 30, 170, x + (r() - 0.5) * 30, 340, x + (r() - 0.5) * 20, 512);
      g.stroke();
    }
    for (let i = 0; i < 40; i++) {
      g.fillStyle = `rgba(80,120,50,${0.15 + r() * 0.2})`;
      g.beginPath();
      g.ellipse(r() * 256, r() * 512, 8 + r() * 20, 4 + r() * 10, r() * 3, 0, TAU);
      g.fill();
    }
  });
/** octavilla: papel crema con un titular y renglones */
const OCTAVILLA = () =>
  ctex('octavilla', 128, 160, (g) => {
    g.fillStyle = '#f6f1e2';
    g.fillRect(0, 0, 128, 160);
    g.fillStyle = '#2a2a2a';
    g.fillRect(14, 16, 100, 14);
    g.fillStyle = '#b02a2a';
    g.fillRect(30, 38, 68, 8);
    g.fillStyle = 'rgba(40,40,40,0.55)';
    for (let k = 0; k < 7; k++) g.fillRect(14, 60 + k * 12, k === 6 ? 56 : 100, 4);
    g.strokeStyle = 'rgba(60,50,30,0.5)';
    g.lineWidth = 3;
    g.strokeRect(2, 2, 124, 156);
  });
/** lomos de libros en baldas (estantería llena) */
const LIBROS = () =>
  ctex('librosShelf', 1024, 1024, (g, r) => {
    g.fillStyle = '#4a2e1a';
    g.fillRect(0, 0, 1024, 1024);
    const cols = ['#8a2a2a', '#2a4a7a', '#3a6a3a', '#c9a24a', '#6a3a6a', '#d8d0bc', '#a8582a', '#2a2a30', '#5a7a8a', '#b8402e', '#e0c890', '#3a5a2a'];
    const fila = 1024 / 5;
    for (let i = 0; i < 5; i++) {
      const y1 = (i + 1) * fila - 14;
      let x = 4;
      while (x < 1020) {
        const w = 14 + r() * 26;
        const h = fila * (0.55 + r() * 0.35);
        const c = cols[Math.floor(r() * cols.length)];
        if (r() < 0.06) {
          // un libro tumbado
          g.fillStyle = c;
          g.fillRect(x, y1 - 22, 70, 22);
          g.fillStyle = 'rgba(0,0,0,0.3)';
          g.fillRect(x, y1 - 22, 70, 3);
          x += 74;
          continue;
        }
        g.fillStyle = c;
        g.fillRect(x, y1 - h, w, h);
        g.fillStyle = 'rgba(255,255,255,0.14)';
        g.fillRect(x + 2, y1 - h, 3, h);
        g.fillStyle = 'rgba(0,0,0,0.28)';
        g.fillRect(x + w - 3, y1 - h, 3, h);
        if (r() < 0.6) {
          g.fillStyle = r() < 0.5 ? '#e8cc6a' : 'rgba(255,255,255,0.7)';
          g.fillRect(x + 3, y1 - h * 0.8, w - 6, 3);
          g.fillRect(x + 3, y1 - h * 0.25, w - 6, 3);
        }
        x += w + 1;
      }
      // balda
      g.fillStyle = '#7a4e2a';
      g.fillRect(0, y1, 1024, 14);
      g.fillStyle = 'rgba(0,0,0,0.5)';
      g.fillRect(0, y1 + 12, 1024, 3);
    }
  });
/** papel de shoji: retícula de madera clara sobre papel que deja pasar la luz */
const SHOJI = () =>
  ctex('shoji', 256, 256, (g) => {
    g.fillStyle = '#f4ecd8';
    g.fillRect(0, 0, 256, 256);
    g.strokeStyle = '#a07a4a';
    g.lineWidth = 7;
    for (let k = 0; k <= 4; k++) {
      g.beginPath();
      g.moveTo(k * 64, 0);
      g.lineTo(k * 64, 256);
      g.stroke();
      g.beginPath();
      g.moveTo(0, k * 64);
      g.lineTo(256, k * 64);
      g.stroke();
    }
  });
/** cartel colgado con el carácter 本 («libro») */
const CARTEL_HON = () =>
  ctex('cartelHon', 256, 384, (g) => {
    g.fillStyle = '#efe4c8';
    g.fillRect(0, 0, 256, 384);
    g.strokeStyle = '#5a3a1e';
    g.lineWidth = 16;
    g.strokeRect(8, 8, 240, 368);
    g.fillStyle = '#1e1a18';
    g.font = 'bold 230px serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText('本', 128, 200);
  });
/** calendario de pared de 1974 (marzo) */
const CALENDARIO = () =>
  ctex('calendario74', 256, 320, (g) => {
    g.fillStyle = '#f6f2ea';
    g.fillRect(0, 0, 256, 320);
    g.fillStyle = '#b8282a';
    g.fillRect(0, 0, 256, 70);
    g.fillStyle = '#ffffff';
    g.font = 'bold 46px sans-serif';
    g.textAlign = 'center';
    g.fillText('1974', 128, 52);
    g.fillStyle = '#2a2a2a';
    g.font = 'bold 34px sans-serif';
    g.fillText('3', 128, 110);
    g.fillStyle = 'rgba(40,40,40,0.75)';
    for (let k = 0; k < 31; k++) g.fillRect(22 + (k % 7) * 31, 135 + Math.floor(k / 7) * 34, 18, 14);
  });

// ------------------------------------------------------------------------------------------------ plantas
const lamDS = (key: string, hex: string) => lam(key, () => ({ color: hex, side: THREE.DoubleSide }));
/** hoja alargada con punta (forma plana) */
const hojaGeo = (largo: number, ancho: number) => {
  const s = new THREE.Shape();
  s.moveTo(0, 0);
  s.bezierCurveTo(ancho * 0.6, largo * 0.15, ancho * 0.55, largo * 0.75, 0, largo);
  s.bezierCurveTo(-ancho * 0.55, largo * 0.75, -ancho * 0.6, largo * 0.15, 0, 0);
  return new THREE.ShapeGeometry(s, 8);
};
/** platanera: tallo y 7 hojas grandes caídas, algunas rasgadas */
function platanera(R: THREE.Object3D, x: number, z: number, h: number, seed: number) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  const t = mesh(new THREE.CylinderGeometry(0.1 * h, 0.14 * h, h * 0.62, 8), col('#7a8a3e', true));
  t.position.y = h * 0.31;
  g.add(t);
  const geo = hojaGeo(h * 0.75, h * 0.32);
  for (let k = 0; k < 7; k++) {
    const f = mesh(geo, lamDS('hojaPl' + (k % 3), ['#5aa036', '#4f9230', '#68ac3c'][k % 3]), false);
    f.position.set(0, h * 0.6, 0);
    f.rotation.set(-0.5 - hh(seed, k) * 0.7, (k / 7) * TAU + hh(seed, k + 9), 0, 'YXZ');
    g.add(f);
  }
  R.add(g);
}
/** helecho: frondas finas que salen del centro y se arquean */
function helecho(R: THREE.Object3D, x: number, z: number, s: number, seed: number) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  const geo = hojaGeo(0.9 * s, 0.22 * s);
  for (let k = 0; k < 9; k++) {
    const f = mesh(geo, lamDS('helecho' + (k % 2), k % 2 ? '#4a8a2c' : '#5a9c34'), false);
    f.position.y = 0.05;
    f.rotation.set(-1.0 - hh(seed, k) * 0.4, (k / 9) * TAU + hh(seed, 3), 0, 'YXZ');
    g.add(f);
  }
  R.add(g);
}
/** oreja de elefante: hojas grandes en forma de corazón sobre tallos */
function orejas(R: THREE.Object3D, x: number, z: number, s: number, seed: number) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  const geo = hojaGeo(0.85 * s, 0.75 * s);
  for (let k = 0; k < 5; k++) {
    const a = (k / 5) * TAU + hh(seed, k);
    const tallo = mesh(new THREE.CylinderGeometry(0.02 * s, 0.03 * s, 0.7 * s, 5), col('#6a9a3a'), false);
    tallo.position.set(Math.cos(a) * 0.15 * s, 0.35 * s, Math.sin(a) * 0.15 * s);
    tallo.rotation.set(Math.sin(a) * 0.4, 0, -Math.cos(a) * 0.4);
    g.add(tallo);
    const f = mesh(geo, lamDS('oreja' + (k % 2), k % 2 ? '#3f7f2a' : '#4a9030'), false);
    f.position.set(Math.cos(a) * 0.3 * s, 0.66 * s, Math.sin(a) * 0.3 * s);
    f.rotation.set(-0.9, -a + Math.PI / 2, 0, 'YXZ');
    g.add(f);
  }
  R.add(g);
}
/** ceiba de la selva: tronco claro con raíces de tabla, copa ancha en varias capas y lianas colgando */
function ceiba(R: THREE.Object3D, x: number, z: number, h: number, seed: number, lianas = true) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  const mt = lam('ceibaTr', () => ({ map: rep(CORTEZA(), 1, 2), color: '#ffffff' }));
  const tr = mesh(new THREE.CylinderGeometry(0.28 * h * 0.12, 0.42 * h * 0.12, h * 0.75, 9), mt);
  tr.position.y = h * 0.37;
  g.add(tr);
  for (let k = 0; k < 4; k++) {
    // raíces de tabla
    const a = (k / 4) * TAU + hh(seed, k);
    const t = mesh(new THREE.BoxGeometry(0.08, h * 0.16, h * 0.14), mt);
    t.position.set(Math.cos(a) * h * 0.07, h * 0.07, Math.sin(a) * h * 0.07);
    t.rotation.y = -a;
    g.add(t);
  }
  for (let k = 0; k < 6; k++) {
    const r = h * (0.18 + hh(seed, k + 2) * 0.08);
    const c = mesh(new THREE.IcosahedronGeometry(r, 1), col(VERDES[md(seed + k, VERDES.length)], true));
    const a = (k / 6) * TAU + hh(seed, 9);
    c.position.set(Math.cos(a) * h * 0.2, h * (0.78 + hh(seed, k + 5) * 0.12), Math.sin(a) * h * 0.2);
    c.scale.y = 0.62;
    g.add(c);
  }
  if (lianas)
    for (let k = 0; k < 4; k++) {
      const a = hh(seed, k + 20) * TAU;
      const px = Math.cos(a) * h * 0.24;
      const pz = Math.sin(a) * h * 0.24 + 0.3;
      const largo = h * (0.35 + hh(seed, k + 30) * 0.3);
      const pts = [];
      for (let i = 0; i <= 8; i++) pts.push(new THREE.Vector3(px + Math.sin(i * 0.7 + k) * 0.12, h * 0.74 - (i / 8) * largo, pz));
      const l = mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 16, 0.035, 5), col('#4a6a2a'), false);
      g.add(l);
    }
  R.add(g);
}
/** mata de bambú: cañas verdes con nudos y hojas finas arriba */
function bambu(R: THREE.Object3D, x: number, z: number, h: number, seed: number) {
  for (let k = 0; k < 7; k++) {
    const px = x + (hh(seed, k) - 0.5) * 1.2;
    const pz = z + (hh(seed, k + 7) - 0.5) * 0.8;
    const hk = h * (0.7 + hh(seed, k + 14) * 0.4);
    const c = mesh(new THREE.CylinderGeometry(0.05, 0.06, hk, 6), col(k % 2 ? '#8aa84a' : '#7a9a3e'), false);
    c.position.set(px, hk / 2, pz);
    c.rotation.z = (hh(seed, k + 21) - 0.5) * 0.18;
    R.add(c);
    for (let n = 1; n < 5; n++) {
      const nudo = mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.04, 6), col('#5a7a2a'), false);
      nudo.position.set(px, (hk * n) / 5, pz);
      R.add(nudo);
    }
    const geo = hojaGeo(0.5, 0.1);
    for (let j = 0; j < 4; j++) {
      const f = mesh(geo, lamDS('bambuH', '#6aa83c'), false);
      f.position.set(px, hk * (0.82 + j * 0.05), pz);
      f.rotation.set(-1.1, j * 1.7 + k, 0, 'YXZ');
      R.add(f);
    }
  }
}
function colinasVerdes(R: THREE.Object3D, z: number, noche: boolean, seed: number) {
  const m = lam('colinaSelva' + noche, () => ({ map: rep(grassHD(), 30, 10), color: noche ? '#3a5a3a' : '#6a9a4a' }));
  for (let k = 0; k < 8; k++) {
    const h = mesh(new THREE.SphereGeometry(1, 28, 12, 0, TAU, 0, Math.PI / 2), m, false);
    h.position.set((k - 4) * 70 + hh(k, seed) * 30, -1, z - hh(k, seed + 1) * 40);
    h.scale.set(60 + hh(k, seed + 2) * 40, 30 + hh(k, seed + 3) * 25, 40);
    R.add(h);
  }
  // copas de árboles que cubren las laderas
  for (let k = 0; k < 40; k++) {
    const c = mesh(new THREE.IcosahedronGeometry(5 + hh(k, seed + 5) * 4, 0), col(noche ? '#2e4a2a' : VERDES[k % VERDES.length], true), false);
    c.position.set(-140 + k * 7 + hh(k, seed + 6) * 5, 6 + hh(k, seed + 7) * 10, z + 20 - hh(k, seed + 8) * 30);
    c.scale.y = 0.7;
    R.add(c);
  }
}
/** fuego de campamento: piedras, leña y llamas que tiemblan (luz cálida) */
function fuego(M: Mundo, x: number, z: number, s: number, encendido: boolean) {
  const R = M.root;
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * TAU;
    roca(R, x + Math.cos(a) * 0.34 * s, z + Math.sin(a) * 0.34 * s, 0.1 * s, k + 70, '#7a7670');
  }
  for (let k = 0; k < 3; k++) {
    const l = mesh(new THREE.CylinderGeometry(0.035 * s, 0.035 * s, 0.6 * s, 6), col('#5a3a22'));
    l.position.set(x, 0.07 * s, z);
    l.rotation.set(Math.PI / 2, (k / 3) * Math.PI, 0, 'YXZ');
    R.add(l);
  }
  if (!encendido) return;
  const llamas: THREE.Mesh[] = [];
  for (let k = 0; k < 3; k++) {
    const f = mesh(new THREE.ConeGeometry((0.16 - k * 0.04) * s, (0.5 - k * 0.1) * s, 7), glow(['#ff8a2a', '#ffb43a', '#ffe08a'][k]), false);
    f.position.set(x, (0.25 - k * 0.04) * s, z);
    R.add(f);
    llamas.push(f);
  }
  halo(R, x, 0.5 * s, z, '#ffb060', 2.6 * s, 0.75);
  M.anim.push((t) => llamas.forEach((f, k) => (f.scale.y = 1 + 0.18 * Math.sin(t * (11 + k * 3) + k))));
}

// ------------------------------------------------------------------------------------------------ lugares
export function selva(M: Mundo, v: number, noche: boolean) {
  const R = M.root;
  const k = md(v, 4);
  suelo(R, HOJARASCA(), 900, 6, 0, 0, 0, noche ? '#9aa890' : '#ffffff');
  // muro de selva detrás: ceibas, palmeras, bambú y plataneras
  const fondo: [number, number, number][] = [[-7, -7, 11], [6.5, -8, 12], [-1.5, -12, 13], [12, -13, 12], [-13, -11, 12], [3, -18, 14], [-9, -19, 13]];
  fondo.forEach(([x, z, h], i) => ceiba(R, x + hh(i, v) * 0.8, z, h, i + 3 * v, Math.abs(x) < 10));
  for (const [x, z, h] of [[-4.2, -5, 7.5], [4.6, -5.6, 8], [9, -6, 7], [-10, -6, 8.5], [1.8, -9, 9]]) palmera(R, x, z, h, x * 13 + v);
  bambu(R, -3.6, -3.4, 4.5, 11 + v);
  bambu(R, 5.2, -3.8, 5, 17 + v);
  for (const [x, z, h] of [[-2.6, -2.6, 2.4], [3.4, -2.8, 2.2], [-6, -3, 2.6], [7, -3.4, 2.5], [0.6, -4.8, 2.8]]) platanera(R, x, z, h, x * 7 + v);
  for (const [x, z, s] of [[-2.2, -1.2, 1.1], [2.6, -1.4, 1.0], [-4.8, -0.4, 1.3], [4.9, -0.6, 1.2], [-1.0, -2.3, 0.9], [1.4, -2.4, 0.9]]) helecho(R, x, z, s, x * 5 + v);
  for (const [x, z, s] of [[-3.4, 0.4, 1.5], [3.8, 0.2, 1.4], [-5.8, 1.6, 1.7], [6.2, 1.4, 1.6]]) orejas(R, x, z, s, x * 3 + v);
  for (const [x, z, s] of [[-2.9, -0.2, 0.35], [3.0, -0.4, 0.3], [-5.0, -2.0, 0.5], [5.6, -2.2, 0.45]]) {
    const r = roca(R, x, z, s, x * 9, '#7d7a6a');
    // musgo encima
    const m = mesh(new THREE.SphereGeometry(s * 0.8, 10, 6, 0, TAU, 0, Math.PI / 2), col('#5a8a34'), false);
    m.position.set(x, r.position.y + s * 0.25, z);
    m.scale.y = 0.35;
    R.add(m);
  }
  colinasVerdes(R, -90, noche, 5 + v);
  // rayos de sol entre las copas (de día)
  if (!noche) {
    rayo(R, -1.8, 4.5, -4, 1.2, 9, '#fff2c0', 0.22, 0.35);
    rayo(R, 2.6, 4.5, -5, 0.9, 9, '#fff2c0', 0.18, 0.3);
  }
  if (k === 0) {
    // el escondite: cobertizo de bambú con techo de hojas de palma, el fuego y las cosas de Onoda
    const bx = -1.9;
    const bz = -1.6;
    for (const [dx, h] of [[-0.9, 1.9], [0.9, 1.9], [-0.9, 1.1], [0.9, 1.1]] as const) {
      const p = mesh(new THREE.CylinderGeometry(0.05, 0.05, h, 6), col('#a08a4a'));
      p.position.set(bx + dx, h / 2, bz + (h > 1.5 ? -0.6 : 0.6));
      R.add(p);
    }
    const techo = mesh(new THREE.BoxGeometry(2.3, 0.08, 1.7), col('#8a7a3e', true));
    techo.position.set(bx, 1.55, bz);
    techo.rotation.x = 0.45;
    R.add(techo);
    // hojas de palma sobre el techo
    const geo = hojaGeo(1.6, 0.4);
    for (let i = 0; i < 6; i++) {
      const f = mesh(geo, lamDS('palmaTecho', i % 2 ? '#9a8a40' : '#a89a4a'), false);
      f.position.set(bx - 1 + i * 0.4, 1.95, bz - 0.75);
      f.rotation.set(-Math.PI / 2 + 0.45, 0, 0.1 * (i - 3));
      R.add(f);
    }
    // estera y cantimplora de bambú
    const est = mesh(new THREE.BoxGeometry(1.4, 0.02, 0.9), col('#c8aa6a'), false);
    est.position.set(bx, 0.02, bz);
    R.add(est);
    const cant = mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.4, 8), col('#8aa84a'));
    cant.position.set(bx + 0.7, 0.2, bz + 0.5);
    R.add(cant);
    fuego(M, 1.6, -1.2, 1, true);
    const olla = mesh(new THREE.CylinderGeometry(0.16, 0.13, 0.2, 10), col('#3a3a3a'));
    olla.position.set(1.6, 0.36, -1.2);
    R.add(olla);
  } else if (k === 1) {
    // octavillas: unas caen dando vueltas, otras ya están en el suelo y en las matas
    const mat = lam('octavillaM', () => ({ map: OCTAVILLA(), side: THREE.DoubleSide }));
    const geo = new THREE.PlaneGeometry(0.22, 0.28);
    const caen: { m: THREE.Mesh; x: number; z: number; p: number; s: number }[] = [];
    for (let i = 0; i < 46; i++) {
      const m = mesh(geo, mat, false);
      const x = -4.5 + hh(i, 1) * 9;
      const z = -4 + hh(i, 2) * 6.2;
      R.add(m);
      caen.push({ m, x, z, p: hh(i, 3), s: 0.55 + hh(i, 4) * 0.4 });
    }
    M.anim.push((t) => {
      for (const [i, c] of caen.entries()) {
        const y = 8.5 - ((t * c.s + c.p * 8.5) % 8.6);
        c.m.position.set(c.x + Math.sin(t * 1.3 + i) * 0.35, y, c.z + Math.cos(t * 1.1 + i) * 0.2);
        c.m.rotation.set(Math.sin(t * 2.6 + i) * 1.1, t * 0.8 + i, Math.cos(t * 2.1 + i) * 0.7);
      }
    });
    for (let i = 0; i < 26; i++) {
      const m = mesh(geo, mat, false);
      m.rotation.set(-Math.PI / 2 + (hh(i, 6) - 0.5) * 0.4, 0, hh(i, 7) * TAU);
      m.position.set(-4 + hh(i, 8) * 8, 0.02 + (i % 5 === 0 ? 0.6 : 0), -3 + hh(i, 9) * 4.5);
      R.add(m);
    }
  } else if (k === 2) {
    // el campamento de Suzuki: tienda naranja, mochila, hornillo y fuego pequeño
    const tienda = mesh(new THREE.SphereGeometry(1.0, 16, 8, 0, TAU, 0, Math.PI / 2), col('#e8782a'));
    tienda.position.set(-2.1, 0, -1.6);
    tienda.scale.set(1.3, 0.95, 1.0);
    R.add(tienda);
    const puerta = mesh(new THREE.CircleGeometry(0.45, 12, 0, Math.PI), col('#5a2a12'), false);
    puerta.position.set(-2.1, 0.01, -0.62);
    R.add(puerta);
    for (const s of [-1, 1]) {
      const v1 = mesh(new THREE.CylinderGeometry(0.012, 0.012, 1.4, 4), col('#d8d0bc'), false);
      v1.position.set(-2.1 + s * 1.5, 0.5, -1.6);
      v1.rotation.z = s * 0.9;
      R.add(v1);
    }
    const moch = mesh(new THREE.BoxGeometry(0.45, 0.6, 0.28), col('#3a5a8a'));
    moch.position.set(-0.9, 0.3, -1.0);
    moch.rotation.y = 0.4;
    R.add(moch);
    const tapa = mesh(new THREE.BoxGeometry(0.47, 0.12, 0.3), col('#2a4a7a'));
    tapa.position.set(-0.9, 0.62, -1.0);
    tapa.rotation.y = 0.4;
    R.add(tapa);
    fuego(M, 1.7, -1.0, 0.8, true);
    caja(R, 0.3, 0.1, 0.3, col('#8a8d94'), 2.4, 0, -1.4);
  } else {
    // claro con un tronco caído
    const tronco = mesh(new THREE.CylinderGeometry(0.28, 0.32, 3.2, 10), lam('ceibaTr', () => ({ map: rep(CORTEZA(), 1, 2), color: '#ffffff' })));
    tronco.rotation.set(0, 0.3, Math.PI / 2);
    tronco.position.set(-2.6, 0.28, -1.4);
    R.add(tronco);
  }
  if (noche) {
    // luciérnagas
    const pts: { m: THREE.Mesh; x: number; y: number; z: number }[] = [];
    for (let i = 0; i < 26; i++) {
      const m = mesh(new THREE.SphereGeometry(0.03, 6, 4), glow('#e8ff8a'), false);
      const p = { m, x: -5 + hh(i, 11) * 10, y: 0.6 + hh(i, 12) * 2.4, z: -4 + hh(i, 13) * 4 };
      R.add(m);
      pts.push(p);
    }
    M.anim.push((t) => pts.forEach((p, i) => {
      p.m.position.set(p.x + Math.sin(t * 0.7 + i) * 0.3, p.y + Math.sin(t * 1.1 + i * 2) * 0.2, p.z);
      p.m.visible = Math.sin(t * 2.3 + i * 1.7) > -0.3;
    }));
    if (k === 1 || k === 3) fuego(M, 1.7, -1.2, 1, true);
  }
}

export function libreria(M: Mundo, v: number, noche: boolean) {
  const R = M.root;
  suelo(R, SUELO_MADERA(), 40, 6, 0, 0, 0, '#d8b890');
  const pared = lam('paredLib', () => ({ color: '#d8c8a8' }));
  caja(R, 14, 4.2, 0.2, pared, 0, 0, -2.6);
  caja(R, 0.2, 4.2, 8, pared, -4.2, 0, 1.2);
  caja(R, 0.2, 4.2, 8, pared, 4.2, 0, 1.2);
  const techo = mesh(new THREE.BoxGeometry(14, 0.2, 10), col('#c8b898'), false);
  techo.position.set(0, 4.2, 0);
  R.add(techo);
  // estanterías llenas de libros en la pared del fondo y en los lados
  const libros = lam('librosM', () => ({ map: LIBROS() }));
  const madera = col('#6a4226');
  const estante = (x: number, z: number, w: number, yaw: number, h = 3.6) => {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    g.rotation.y = yaw;
    const fondo = mesh(new THREE.PlaneGeometry(w, h), libros, false);
    fondo.position.set(0, h / 2, 0.02);
    g.add(fondo);
    for (const s of [-1, 1]) {
      const l = mesh(new THREE.BoxGeometry(0.08, h + 0.1, 0.42), madera);
      l.position.set((s * w) / 2, h / 2, 0.16);
      g.add(l);
    }
    const top = mesh(new THREE.BoxGeometry(w + 0.16, 0.1, 0.46), madera);
    top.position.set(0, h + 0.05, 0.16);
    g.add(top);
    R.add(g);
  };
  estante(-2.4, -2.45, 2.9, 0);
  estante(0.7, -2.45, 2.9, 0);
  estante(3.0, -2.45, 1.4, 0);
  estante(-4.05, 0.2, 3.4, Math.PI / 2);
  estante(4.05, 0.2, 3.4, -Math.PI / 2);
  // escalera de madera apoyada en la estantería
  for (const s of [-1, 1]) {
    const p = mesh(new THREE.BoxGeometry(0.05, 3.2, 0.05), col('#8a5a32'));
    p.position.set(-3.2 + s * 0.22, 1.55, -1.95);
    p.rotation.x = -0.18;
    R.add(p);
  }
  for (let k = 0; k < 8; k++) {
    const p = mesh(new THREE.BoxGeometry(0.44, 0.04, 0.04), col('#8a5a32'), false);
    p.position.set(-3.2, 0.25 + k * 0.38, -1.95 + 0.07 * (k - 4) * 0.55 + 0.2);
    R.add(p);
  }
  // mostrador con la caja registradora, pilas de libros y la lámpara
  caja(R, 2.6, 1.0, 0.7, col('#7a4a2a'), 0.1, 0, 0.75);
  caja(R, 2.7, 0.06, 0.8, col('#9a6a3a'), 0.1, 1.0, 0.75);
  const cajaR = mesh(new THREE.BoxGeometry(0.5, 0.3, 0.4), col('#3a3d47'));
  cajaR.position.set(0.95, 1.21, 0.7);
  R.add(cajaR);
  const pantalla = mesh(new THREE.BoxGeometry(0.4, 0.18, 0.05), col('#2a2d35'));
  pantalla.position.set(0.95, 1.44, 0.55);
  pantalla.rotation.x = -0.3;
  R.add(pantalla);
  for (let k = 0; k < 4; k++) {
    const b = mesh(new THREE.BoxGeometry(0.34, 0.08, 0.24), col(['#8a2a2a', '#2a4a7a', '#c9a24a', '#3a6a3a'][k]));
    b.position.set(-1.15 + hh(k, 3) * 0.04, 1.08 + k * 0.08, 0.7);
    b.rotation.y = (hh(k, 4) - 0.5) * 0.5;
    R.add(b);
  }
  const brazo = mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.45, 6), col('#2a3a2a'));
  brazo.position.set(-0.55, 1.25, 0.55);
  brazo.rotation.z = 0.3;
  R.add(brazo);
  const pant = mesh(new THREE.ConeGeometry(0.14, 0.16, 10, 1, true), col('#2a6a3a'));
  pant.position.set(-0.65, 1.47, 0.55);
  R.add(pant);
  halo(R, -0.65, 1.35, 0.6, '#ffd890', 1.3, 0.6);
  // pilas de libros en el suelo
  for (let p = 0; p < 3; p++)
    for (let k = 0; k < 5; k++) {
      const b = mesh(new THREE.BoxGeometry(0.4, 0.09, 0.3), col(['#8a2a2a', '#2a4a7a', '#c9a24a', '#3a6a3a', '#6a3a6a'][(k + p) % 5]));
      b.position.set([-2.6, 2.4, 3.2][p], 0.045 + k * 0.09, [-1.2, -1.4, -0.2][p]);
      b.rotation.y = hh(k + p * 5, 2) * 0.6;
      R.add(b);
    }
  // ventana de papel (shoji) con la luz de fuera, cartel 本 colgado y calendario de 1974
  const sh = mesh(new THREE.PlaneGeometry(1.8, 1.6), noche ? col('#8a7a6a') : lam('shojiM', () => ({ map: SHOJI(), emissive: '#5a4a30' })), false);
  sh.position.set(-4.08, 2.0, 2.6);
  sh.rotation.y = Math.PI / 2;
  R.add(sh);
  const cartel = mesh(new THREE.PlaneGeometry(0.5, 0.75), lam('honM', () => ({ map: CARTEL_HON() })), false);
  cartel.position.set(2.0, 3.0, 0.2);
  R.add(cartel);
  for (const s of [-1, 1]) {
    const hilo = mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.8, 4), col('#2a2a2a'), false);
    hilo.position.set(2.0 + s * 0.2, 3.77, 0.2);
    R.add(hilo);
  }
  const cal = mesh(new THREE.PlaneGeometry(0.45, 0.56), lam('calM', () => ({ map: CALENDARIO() })), false);
  cal.position.set(2.85, 2.05, -2.48);
  R.add(cal);
  // lámpara de techo con luz cálida
  const cable = mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.9, 4), col('#2a2a2a'), false);
  cable.position.set(-0.2, 3.75, -0.6);
  R.add(cable);
  const tulipa = mesh(new THREE.ConeGeometry(0.4, 0.3, 14, 1, true), col('#e8e0c8'));
  tulipa.position.set(-0.2, 3.2, -0.6);
  R.add(tulipa);
  const bombilla = mesh(new THREE.SphereGeometry(0.09, 10, 8), glow('#fff0c0'), false);
  bombilla.position.set(-0.2, 3.07, -0.6);
  R.add(bombilla);
  halo(R, -0.2, 3.0, -0.6, '#ffe0a0', 3.2, 0.55);
  void v;
}
