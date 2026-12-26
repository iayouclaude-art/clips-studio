// Ghost Army (vídeo «How Fake Tanks Fooled an Army», Francia 1944 y el Rin 1945):
//  - frente: campo de Normandía con setos altos (bocage), manzanos, álamos, una granja de piedra y entramado y el
//    campanario del pueblo al fondo. Variante v % 6:
//      0 filas de tanques de goma (Sherman hinchables) con el jeep y las tiendas;
//      1 un tanque hinchándose con el compresor y la manguera (se infla entre T_INFLA[0] y T_INFLA[1] s);
//      2 el semioruga del sonido con el altavoz gigante y ondas que salen;
//      3 la radio: mesa plegable con el equipo, la lámpara, la antena y la tienda;
//      4 tanques que «brotan» uno tras otro (T_POP: segundos del vídeo en que aparece cada uno);
//      5 el camino con las dos bicicletas y el tanque levantado a pulso por cuatro soldados.
//  - rin: orilla del Rin de noche; al otro lado, las «divisiones» falsas (tanques de goma, pontones, faroles) y un
//    pueblo con campanario y colinas.
// Los tiempos de las animaciones son del vídeo `ghost` (segundos de palabras.json); fuera de ese tramo el tanque
// queda inflado del todo.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { Mundo } from './base';
import { ctex, grassHD, rep } from '../skill/paint';
import { TIERRA, agua, arbol, caja, casa, col, franja, glow, halo, hh, lam, mesh, suelo } from './kit';

const TAU = Math.PI * 2;
/** segundos del vídeo en que se infla el tanque de la variante 1 («Inflatable tanks…») */
export const T_INFLA: [number, number] = [4.0, 5.5];
/** segundos en que brota cada tanque de la variante 4 («Rubber tanks popped up overnight») */
export const T_POP = [13.05, 13.4, 13.62, 13.82, 14.05];

const OLIVA = '#5f6a3c';
const GOMA = '#3a3d30';
const P = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const rbox = (w: number, h: number, d: number, r: number, mat: THREE.Material) => mesh(new RoundedBoxGeometry(w, h, d, 3, r), mat);
const barra = (R: THREE.Object3D, a: THREE.Vector3, b: THREE.Vector3, r: number, mat: THREE.Material, seg = 6) => {
  const d = new THREE.Vector3().subVectors(b, a);
  const m = mesh(new THREE.CylinderGeometry(r, r, d.length(), seg), mat, false);
  m.position.copy(a).addScaledVector(d, 0.5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
  R.add(m);
  return m;
};
const suave = (u: number) => {
  const x = Math.min(1, Math.max(0, u));
  return x * x * (3 - 2 * x);
};

// ------------------------------------------------------------------------------------------------ texturas
/** estrella blanca del ejército de EE. UU. en un círculo */
const ESTRELLA = () =>
  ctex('estrellaUS', 256, 256, (g) => {
    g.clearRect(0, 0, 256, 256);
    g.strokeStyle = '#f4f2ea';
    g.lineWidth = 14;
    g.beginPath();
    g.arc(128, 128, 110, 0, TAU);
    g.stroke();
    g.fillStyle = '#f4f2ea';
    g.beginPath();
    for (let k = 0; k < 10; k++) {
      const a = -Math.PI / 2 + (k * Math.PI) / 5;
      const r = k % 2 ? 40 : 100;
      g.lineTo(128 + r * Math.cos(a), 128 + r * Math.sin(a));
    }
    g.closePath();
    g.fill();
  });
/** lona verde oliva con costuras (tiendas, redes) */
const LONA = () =>
  ctex('lonaGA', 512, 512, (g, r) => {
    g.fillStyle = '#6a7046';
    g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 90; i++) {
      g.fillStyle = `rgba(${r() < 0.5 ? '40,45,25' : '150,150,110'},0.07)`;
      g.beginPath();
      g.ellipse(r() * 512, r() * 512, 20 + r() * 50, 10 + r() * 30, r() * 3, 0, TAU);
      g.fill();
    }
    g.strokeStyle = 'rgba(40,40,25,0.45)';
    g.lineWidth = 3;
    for (let k = 1; k < 4; k++) {
      g.beginPath();
      g.moveTo(k * 128, 0);
      g.lineTo(k * 128, 512);
      g.stroke();
    }
  });
/** frente de la radio: diales, ventana de frecuencias que brilla, mandos y rejilla */
const RADIO = () =>
  ctex('radioGA', 512, 320, (g) => {
    g.fillStyle = '#4a5034';
    g.fillRect(0, 0, 512, 320);
    g.fillStyle = '#2a2c22';
    g.fillRect(16, 16, 480, 288);
    g.fillStyle = '#f2d27a';
    g.fillRect(40, 40, 200, 56);
    g.strokeStyle = '#6a4a1a';
    g.lineWidth = 2;
    for (let k = 0; k < 20; k++) {
      g.beginPath();
      g.moveTo(48 + k * 10, 60);
      g.lineTo(48 + k * 10, k % 5 ? 72 : 82);
      g.stroke();
    }
    g.fillStyle = '#c0302a';
    g.fillRect(128, 44, 4, 48);
    for (const [x, y, r] of [[300, 70, 30], [400, 70, 30], [90, 200, 40], [220, 200, 34], [350, 210, 26], [440, 210, 26]] as const) {
      g.fillStyle = '#d9d4c4';
      g.beginPath();
      g.arc(x, y, r, 0, TAU);
      g.fill();
      g.fillStyle = '#1a1a16';
      g.beginPath();
      g.arc(x, y, r * 0.62, 0, TAU);
      g.fill();
      g.strokeStyle = '#d9d4c4';
      g.lineWidth = 4;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + r * 0.55, y - r * 0.3);
      g.stroke();
    }
    g.fillStyle = '#7ad86a';
    g.beginPath();
    g.arc(470, 40, 8, 0, TAU);
    g.fill();
    g.fillStyle = '#e84a3a';
    g.beginPath();
    g.arc(446, 40, 8, 0, TAU);
    g.fill();
  });

// ------------------------------------------------------------------------------------------------ piezas
/** tanque de goma con la forma de un Sherman: orugas con ruedas, casco, torreta, cañón y la estrella.
 *  Devuelve el grupo y un mando `inflar(s)` (0 plano en el suelo, 1 inflado del todo). */
export function tanque(R: THREE.Object3D, x: number, z: number, yaw = 0, y = 0) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.rotation.y = yaw;
  const cuerpo = new THREE.Group();
  g.add(cuerpo);
  const ol = col(OLIVA);
  const gm = col(GOMA);
  for (const s of [-1, 1]) {
    const o = rbox(5.8, 0.85, 0.6, 0.3, gm);
    o.position.set(0, 0.45, s * 1.02);
    cuerpo.add(o);
    for (let k = 0; k < 6; k++) {
      const w = mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.12, 16).rotateX(Math.PI / 2), col('#2a2c24'), false);
      w.position.set(-2.1 + k * 0.84, 0.38, s * 1.35);
      cuerpo.add(w);
      const hub = mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.14, 10).rotateX(Math.PI / 2), col('#6a7048'), false);
      hub.position.set(-2.1 + k * 0.84, 0.38, s * 1.37);
      cuerpo.add(hub);
    }
  }
  const casco = rbox(5.4, 0.85, 2.3, 0.22, ol);
  casco.position.set(0, 1.12, 0);
  cuerpo.add(casco);
  const glacis = rbox(1.4, 0.7, 2.2, 0.22, ol);
  glacis.position.set(2.45, 1.05, 0);
  glacis.rotation.z = -0.55;
  cuerpo.add(glacis);
  const torre = mesh(new THREE.SphereGeometry(1, 24, 14), ol);
  torre.scale.set(1.15, 0.6, 1.0);
  torre.position.set(-0.3, 1.62, 0);
  cuerpo.add(torre);
  const escotilla = mesh(new THREE.CylinderGeometry(0.32, 0.36, 0.14, 16), col('#56603a'));
  escotilla.position.set(-0.5, 2.22, 0.15);
  cuerpo.add(escotilla);
  const canon = new THREE.Group();
  canon.position.set(0.75, 1.85, 0);
  const mantel = rbox(0.5, 0.48, 0.8, 0.14, ol);
  canon.add(mantel);
  const tubo = mesh(new THREE.CylinderGeometry(0.085, 0.1, 2.7, 12).rotateZ(Math.PI / 2), ol);
  tubo.position.set(1.4, 0, 0);
  canon.add(tubo);
  cuerpo.add(canon);
  // válvula de inflado y costuras
  const valv = mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.18, 8), col('#c9b88a'), false);
  valv.position.set(-2.3, 1.6, 0.6);
  cuerpo.add(valv);
  const est = new THREE.MeshBasicMaterial({ map: ESTRELLA(), transparent: true, depthWrite: false });
  for (const s of [-1, 1]) {
    const p = new THREE.Mesh(new THREE.PlaneGeometry(0.85, 0.85), est);
    p.position.set(-0.9, 1.15, s * 1.165);
    if (s < 0) p.rotation.y = Math.PI;
    cuerpo.add(p);
  }
  const arriba = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.9).rotateX(-Math.PI / 2), est);
  arriba.position.set(1.4, 1.56, 0);
  cuerpo.add(arriba);
  R.add(g);
  const inflar = (s: number) => {
    const u = Math.max(0, Math.min(1, s));
    cuerpo.scale.set(1 + (1 - u) * 0.12, 0.07 + 0.93 * u, 1 + (1 - u) * 0.1);
    canon.rotation.z = -(1 - u) * 0.6;
  };
  return { g, cuerpo, inflar };
}

/** seto alto de Normandía (bocage) a lo largo de una línea */
function seto(R: THREE.Object3D, x0: number, z0: number, x1: number, z1: number, alto: number, seed: number) {
  const m = lam('setoGA', () => ({ map: rep(grassHD(), 2, 2), color: '#5f7a3e' }));
  const m2 = lam('setoGA2', () => ({ map: rep(grassHD(), 2, 2), color: '#4e6a34' }));
  const L = Math.hypot(x1 - x0, z1 - z0);
  const n = Math.max(2, Math.round(L / 1.6));
  for (let k = 0; k <= n; k++) {
    const u = k / n;
    const s = mesh(new THREE.SphereGeometry(1, 14, 10), hh(k, seed) < 0.5 ? m : m2, false);
    const r = 1.1 + hh(k, seed + 1) * 0.7;
    s.scale.set(r * 1.2, alto * (0.42 + hh(k, seed + 2) * 0.2), r);
    s.position.set(x0 + (x1 - x0) * u, alto * 0.45, z0 + (z1 - z0) * u);
    R.add(s);
  }
  // talud de tierra debajo
  const t = mesh(new THREE.BoxGeometry(L + 2, 0.7, 2.4), col('#7a6a4a'), false);
  t.position.set((x0 + x1) / 2, 0.2, (z0 + z1) / 2);
  t.rotation.y = -Math.atan2(z1 - z0, x1 - x0);
  R.add(t);
}

/** álamo alto y estrecho */
function alamo(R: THREE.Object3D, x: number, z: number, h: number, seed: number) {
  const tr = mesh(new THREE.CylinderGeometry(0.12, 0.2, h * 0.35, 8), col('#6a5a44'), false);
  tr.position.set(x, h * 0.17, z);
  R.add(tr);
  const c = mesh(new THREE.SphereGeometry(1, 14, 10), lam('alamoGA' + (seed % 2), () => ({ map: rep(grassHD(), 2, 3), color: seed % 2 ? '#6a8a44' : '#5a7a3a' })), false);
  c.scale.set(h * 0.13, h * 0.42, h * 0.13);
  c.position.set(x, h * 0.58, z);
  R.add(c);
}

/** jeep con la estrella en el capó */
function jeep(R: THREE.Object3D, x: number, z: number, yaw: number) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.rotation.y = yaw;
  const ol = col('#56603a');
  const b = rbox(3.1, 0.7, 1.55, 0.1, ol);
  b.position.set(0, 0.85, 0);
  g.add(b);
  const capo = rbox(1.2, 0.3, 1.4, 0.08, ol);
  capo.position.set(1.0, 1.25, 0);
  g.add(capo);
  for (const [wx, wz] of [[-1.05, 0.72], [1.05, 0.72], [-1.05, -0.72], [1.05, -0.72]]) {
    const w = mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.3, 16).rotateX(Math.PI / 2), col('#222220'), false);
    w.position.set(wx, 0.4, wz);
    g.add(w);
  }
  const parab = mesh(new THREE.BoxGeometry(0.06, 0.6, 1.4), col('#3a4030'), false);
  parab.position.set(0.35, 1.5, 0);
  g.add(parab);
  const asiento = rbox(0.9, 0.4, 1.3, 0.08, col('#4a3a2a'));
  asiento.position.set(-0.4, 1.3, 0);
  g.add(asiento);
  const est = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.7).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: ESTRELLA(), transparent: true, depthWrite: false }));
  est.position.set(1.0, 1.41, 0);
  g.add(est);
  R.add(g);
}

/** tienda de campaña de lona (prisma) con la puerta abierta oscura */
function tienda(R: THREE.Object3D, x: number, z: number, yaw: number, w = 3.0, h = 2.2, d = 3.6) {
  const sh = new THREE.Shape();
  sh.moveTo(-w / 2, 0);
  sh.lineTo(w / 2, 0);
  sh.lineTo(0, h);
  sh.closePath();
  const geo = new THREE.ExtrudeGeometry(sh, { depth: d, bevelEnabled: false });
  geo.translate(0, 0, -d / 2);
  const m = mesh(geo, lam('lonaGAm', () => ({ map: rep(LONA(), 1, 1) })));
  m.position.set(x, 0, z);
  m.rotation.y = yaw;
  R.add(m);
  const puerta = new THREE.Mesh(new THREE.ShapeGeometry((() => {
    const s = new THREE.Shape();
    s.moveTo(-w * 0.28, 0);
    s.lineTo(w * 0.28, 0);
    s.lineTo(0, h * 0.75);
    s.closePath();
    return s;
  })()), col('#1e2016'));
  puerta.position.set(0, 0.01, d / 2 + 0.01);
  const pg = new THREE.Group();
  pg.position.set(x, 0, z);
  pg.rotation.y = yaw;
  pg.add(puerta);
  R.add(pg);
}

/** bicicleta de paseo apoyada (a lo largo de x) */
function bici(R: THREE.Object3D, x: number, z: number, yaw: number, color: string) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.rotation.y = yaw;
  const negro = col('#1a1a1a');
  const cuadro = col(color);
  for (const wx of [-0.55, 0.55]) {
    const w = mesh(new THREE.TorusGeometry(0.34, 0.03, 8, 28), negro, false);
    w.position.set(wx, 0.36, 0);
    g.add(w);
    for (let k = 0; k < 6; k++) barra(g, P(wx, 0.36, 0), P(wx + 0.33 * Math.cos((k * Math.PI) / 3), 0.36 + 0.33 * Math.sin((k * Math.PI) / 3), 0), 0.006, col('#c9ccd2'), 4);
  }
  const sill = P(-0.18, 0.82, 0);
  const manillar = P(0.42, 0.88, 0);
  const pedal = P(-0.05, 0.36, 0);
  barra(g, P(-0.55, 0.36, 0), pedal, 0.022, cuadro);
  barra(g, pedal, sill, 0.022, cuadro);
  barra(g, sill, P(0.38, 0.74, 0), 0.022, cuadro);
  barra(g, pedal, P(0.38, 0.74, 0), 0.022, cuadro);
  barra(g, P(-0.55, 0.36, 0), sill, 0.018, cuadro);
  barra(g, P(0.55, 0.36, 0), manillar, 0.022, cuadro);
  barra(g, P(0.42, 0.88, -0.25), P(0.42, 0.88, 0.25), 0.018, negro);
  const asiento = rbox(0.26, 0.06, 0.12, 0.03, col('#4a2a1a'));
  asiento.position.set(-0.2, 0.86, 0);
  g.add(asiento);
  const cesta = rbox(0.3, 0.2, 0.3, 0.04, col('#b08a4a'));
  cesta.position.set(0.62, 0.8, 0);
  g.add(cesta);
  R.add(g);
}

/** semioruga con el altavoz gigante del engaño sonoro; ondas que salen de la bocina */
function semioruga(M: Mundo, x: number, z: number, yaw: number) {
  const R = M.root;
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.rotation.y = yaw;
  const ol = col('#56603a');
  const cab = rbox(1.7, 1.3, 2.1, 0.12, ol);
  cab.position.set(1.4, 1.55, 0);
  g.add(cab);
  const capo = rbox(1.5, 0.8, 1.9, 0.1, ol);
  capo.position.set(2.8, 1.2, 0);
  g.add(capo);
  const cristal = mesh(new THREE.BoxGeometry(0.05, 0.45, 1.8), col('#9ab0c0'), false);
  cristal.position.set(2.04, 1.95, 0);
  g.add(cristal);
  for (const s of [-1, 1]) {
    const w = mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.3, 18).rotateX(Math.PI / 2), col('#222220'), false);
    w.position.set(2.8, 0.45, s * 0.95);
    g.add(w);
    const o = rbox(3.2, 0.85, 0.5, 0.3, col(GOMA));
    o.position.set(-0.6, 0.45, s * 0.9);
    g.add(o);
  }
  const caja_ = rbox(3.4, 0.8, 2.1, 0.08, ol);
  caja_.position.set(-0.7, 1.15, 0);
  g.add(caja_);
  // amplificadores y la bocina
  const amp = rbox(1.2, 0.9, 1.4, 0.06, col('#3a3f2c'));
  amp.position.set(-0.3, 2.0, 0);
  g.add(amp);
  for (let k = 0; k < 3; k++) {
    const luz = mesh(new THREE.SphereGeometry(0.05, 8, 6), glow(k === 0 ? '#e84a3a' : '#ffd86a'), false);
    luz.position.set(0.31, 2.2 - k * 0.15, 0.4);
    g.add(luz);
  }
  const boca = new THREE.Group();
  boca.position.set(-1.4, 2.55, 0);
  boca.rotation.y = -2.75;
  const bocina = mesh(new THREE.CylinderGeometry(1.0, 0.18, 1.8, 24, 1, true).rotateZ(Math.PI / 2), lam('bocinaGA', () => ({ color: '#4a4f38', side: THREE.DoubleSide })));
  bocina.position.set(0.9, 0, 0);
  boca.add(bocina);
  const fondo = mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.3, 12).rotateZ(Math.PI / 2), col('#2a2c22'));
  boca.add(fondo);
  const borde = mesh(new THREE.TorusGeometry(1.0, 0.05, 8, 28).rotateY(Math.PI / 2), col('#6a7048'), false);
  borde.position.set(1.8, 0, 0);
  boca.add(borde);
  barra(g, P(-1.4, 1.55, 0), P(-1.4, 2.4, 0), 0.08, col('#3a3f2c'));
  g.add(boca);
  // ondas de sonido: anillos que salen de la bocina y se desvanecen
  const ondas: THREE.Mesh[] = [];
  for (let k = 0; k < 4; k++) {
    const m = new THREE.MeshBasicMaterial({ color: '#fff2c0', transparent: true, opacity: 0, depthWrite: false, fog: false });
    const o = new THREE.Mesh(new THREE.TorusGeometry(1, 0.035, 6, 40).rotateY(Math.PI / 2), m);
    boca.add(o);
    ondas.push(o);
  }
  M.anim.push((t) => {
    ondas.forEach((o, k) => {
      const u = (t * 1.1 + k / 4) % 1;
      o.position.set(1.9 + u * 3.2, 0, 0);
      o.scale.setScalar(1.05 + u * 1.6);
      (o.material as THREE.MeshBasicMaterial).opacity = 0.75 * (1 - u) * Math.min(1, u * 6);
    });
  });
  R.add(g);
}

/** mesa plegable con la radio, el micro, la lámpara y la antena */
function radio(R: THREE.Object3D, x: number, z: number, noche: boolean) {
  const madera = col('#7a5a3a');
  const tab = rbox(1.6, 0.06, 0.8, 0.02, madera);
  tab.position.set(x, 0.76, z);
  R.add(tab);
  for (const [dx, dz] of [[-0.7, -0.32], [0.7, -0.32], [-0.7, 0.32], [0.7, 0.32]]) barra(R, P(x + dx, 0, z + dz), P(x + dx * 0.95, 0.74, z + dz * 0.9), 0.025, col('#5a4a30'));
  const caja_ = rbox(0.9, 0.56, 0.42, 0.04, col('#4a5034'));
  caja_.position.set(x - 0.15, 1.07, z - 0.12);
  R.add(caja_);
  const cara = new THREE.Mesh(new THREE.PlaneGeometry(0.84, 0.52), new THREE.MeshBasicMaterial({ map: RADIO(), fog: false }));
  cara.position.set(x - 0.15, 1.07, z + 0.095);
  R.add(cara);
  const micro = mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.18, 10), col('#1a1a1a'));
  micro.position.set(x + 0.5, 0.88, z + 0.12);
  R.add(micro);
  // cascos sobre la mesa
  const cascos = mesh(new THREE.TorusGeometry(0.13, 0.02, 6, 16, Math.PI), col('#2a2a26'), false);
  cascos.position.set(x + 0.48, 0.8, z - 0.2);
  R.add(cascos);
  // papeles con el «guion» de la radio falsa
  const papel = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.4).rotateX(-Math.PI / 2), col('#f2ead8'));
  papel.position.set(x + 0.15, 0.795, z + 0.15);
  papel.rotation.y = 0.2;
  R.add(papel);
  // lámpara
  const lamp = mesh(new THREE.CylinderGeometry(0.08, 0.11, 0.25, 12), col('#3a3a30'));
  lamp.position.set(x - 0.68, 0.92, z - 0.1);
  R.add(lamp);
  const llama = mesh(new THREE.SphereGeometry(0.06, 10, 8), glow('#ffd27a'), false);
  llama.position.set(x - 0.68, 1.1, z - 0.1);
  R.add(llama);
  halo(R, x - 0.68, 1.1, z - 0.05, '#ffc870', noche ? 2.6 : 1.0, noche ? 0.75 : 0.25);
  // antena
  barra(R, P(x - 1.3, 0, z - 1.0), P(x - 1.3, 5.5, z - 1.0), 0.03, col('#3a3a30'));
  barra(R, P(x - 1.3, 5.5, z - 1.0), P(x - 0.2, 1.2, z - 0.3), 0.006, col('#1a1a1a'));
  // banqueta de cajas de munición
  const banq = rbox(0.5, 0.42, 0.4, 0.03, col('#5a5a38'));
  banq.position.set(x, 0.21, z + 0.75);
  R.add(banq);
}

/** compresor con la manguera hasta la válvula del tanque */
function compresor(R: THREE.Object3D, x: number, z: number, hasta: THREE.Vector3) {
  const b = rbox(1.0, 0.75, 0.65, 0.06, col('#7a2a22'));
  b.position.set(x, 0.42, z);
  R.add(b);
  for (const s of [-1, 1]) {
    const w = mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.08, 12).rotateX(Math.PI / 2), col('#1a1a1a'), false);
    w.position.set(x + s * 0.35, 0.16, z + 0.36);
    R.add(w);
  }
  const reloj = mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.04, 16).rotateX(Math.PI / 2), col('#f2ead8'), false);
  reloj.position.set(x + 0.2, 0.55, z + 0.34);
  R.add(reloj);
  const curva = new THREE.CatmullRomCurve3([P(x + 0.5, 0.5, z), P(x + 1.2, 0.05, z + 0.4), P((x + hasta.x) / 2, 0.05, (z + hasta.z) / 2 + 0.6), P(hasta.x - 0.3, 0.3, hasta.z + 0.2), hasta]);
  const tubo = mesh(new THREE.TubeGeometry(curva, 40, 0.045, 8), col('#1a1a1a'), false);
  R.add(tubo);
}

/** granja normanda de piedra clara y entramado, y el campanario del pueblo a lo lejos */
function granja(R: THREE.Object3D, x: number, z: number, yaw: number, luces: boolean) {
  casa(R, x, z, yaw, 9, 6.5, 5.2, { pared: '#e2d6bc', contra: '#6a4a32', tejado: '#7a5a46', madera: true, luces }, 'granjaGA');
}
function campanario(R: THREE.Object3D, x: number, z: number, h: number, noche: boolean) {
  const piedra = col(noche ? '#8a8a90' : '#cfc6b4');
  caja(R, 4, h, 4, piedra, x, 0, z);
  const aguja = mesh(new THREE.ConeGeometry(2.9, h * 0.6, 4).rotateY(Math.PI / 4), col('#5a5a64'), false);
  aguja.position.set(x, h + h * 0.3, z);
  R.add(aguja);
  for (let k = 0; k < 6; k++) casa(R, x - 14 + k * 5.5, z + 4 + hh(k, 3) * 4, 0, 4.5, 4, 4 + hh(k, 4) * 2, { pared: '#d8ccb0', contra: '#6a4a32', tejado: '#7a5040', luces: noche }, 'puebloGA' + (k % 3));
}

function colinas(R: THREE.Object3D, z: number, noche: boolean, seed: number) {
  const m = lam('colinaGA' + noche, () => ({ map: rep(grassHD(), 30, 10), color: noche ? '#4a5a4a' : '#a8c088' }));
  for (let k = 0; k < 9; k++) {
    const h = mesh(new THREE.SphereGeometry(1, 28, 12, 0, TAU, 0, Math.PI / 2), m, false);
    h.position.set((k - 4) * 90 + hh(k, seed) * 40, -1, z - hh(k, seed + 1) * 60);
    h.scale.set(80 + hh(k, seed + 2) * 50, 14 + hh(k, seed + 3) * 18, 50);
    R.add(h);
  }
}

// ------------------------------------------------------------------------------------------------ lugares
export function frente(M: Mundo, v: number, noche: boolean) {
  const R = M.root;
  const k = ((v % 6) + 6) % 6;
  suelo(R, grassHD(), 900, 4, 0, 0, 0, noche ? '#b8c8a8' : '#e4ecc8');
  // setos (bocage) que cierran el campo, la granja, manzanos, álamos y el pueblo al fondo
  seto(R, -40, -26, 40, -26, 3.2, 11);
  seto(R, -24, -26, -24, 14, 3.0, 12);
  seto(R, 26, -26, 26, 14, 3.0, 13);
  granja(R, -15, -34, 0.15, noche);
  for (let i = 0; i < 9; i++) alamo(R, -30 + i * 7.5, -46 - hh(i, 2) * 6, 13 + hh(i, 3) * 5, i);
  for (let i = 0; i < 5; i++) arbol(R, 10 + i * 4.5, -33 - hh(i, 5) * 3, 4 + hh(i, 6) * 1.5, i + 40);
  campanario(R, 30, -120, 16, noche);
  colinas(R, -160, noche, 3);
  if (k === 5) {
    // el camino de tierra con las bicicletas y el tanque levantado a pulso
    franja(R, TIERRA(), 4.2, 120, 3, 0, 0, Math.PI / 2);
    seto(R, -40, -7, 40, -7, 2.8, 21);
    bici(R, -1.6, 0.95, 0.3, '#2a4a8a');
    bici(R, -3.1, 0.35, -0.2, '#8a2a22');
    const t = tanque(R, 1.2, -3.2, 0.6, 1.78);
    t.inflar(1);
    tanque(R, 12, -4.5, 0.3).inflar(1);
    return;
  }
  // el campo con tiendas, jeep y tanques al fondo (todas las variantes del campamento)
  tienda(R, 11, -8, -0.3);
  tienda(R, 15, -11, -0.2);
  jeep(R, -9.5, -6, 0.4);
  if (k === 0) {
    for (const [x, z, yaw] of [[-5.5, -9, 0.05], [3.2, -10, -0.05], [11, -16, 0.1], [-12, -17, 0.15], [-2, -19, 0]] as const) tanque(R, x, z, yaw).inflar(1);
  } else if (k === 1) {
    const t = tanque(R, 1.6, -4.6, 0);
    compresor(R, -2.2, -2.8, P(-0.7, 1.6, -4.0));
    M.anim.push((tt) => t.inflar(tt < T_INFLA[0] ? 0.05 : suave((tt - T_INFLA[0]) / (T_INFLA[1] - T_INFLA[0]))));
    // una goma aún aplastada y otro tanque ya inflado detrás
    tanque(R, 8.5, -9, 0.2).inflar(0.06);
    tanque(R, -7, -11, 0.1).inflar(1);
  } else if (k === 2) {
    semioruga(M, 0.4, -4.2, 0);
    for (const [x, z] of [[-8, -12], [7, -14]] as const) tanque(R, x, z, 0.1).inflar(1);
    if (noche) for (const [x, z] of [[-3, -8], [6, -9]] as const) halo(R, x, 1.2, z, '#ffc870', 2.2, 0.5);
  } else if (k === 3) {
    radio(R, 0.9, -0.9, noche);
    tienda(R, 0.6, -4.6, 0, 3.4, 2.5, 3.6);
    tanque(R, -8, -12, 0.1).inflar(1);
  } else if (k === 4) {
    const ts = [[-6, -9, 0.05], [2.5, -8, -0.08], [10, -13, 0.1], [-13, -15, 0.1], [4, -17, 0]] as const;
    ts.forEach(([x, z, yaw], i) => {
      const t = tanque(R, x, z, yaw);
      const t0 = T_POP[i] ?? 14;
      // brota con un rebote (sobrepasa un poco y vuelve)
      M.anim.push((tt) => {
        const u = (tt - t0) / 0.28;
        const s = tt < t0 ? 0.0 : u >= 1 ? 1 : suave(u) * (1 + 0.25 * Math.sin(Math.PI * u));
        t.g.visible = tt >= t0 || tt < T_POP[0] - 3;
        t.inflar(tt < T_POP[0] - 3 ? 1 : s);
      });
    });
    if (noche) halo(R, -1, 1.4, -6, '#ffc870', 2.2, 0.4);
  }
}

export function rin(M: Mundo, v: number, noche: boolean) {
  const R = M.root;
  // orilla de este lado (alemana): hierba, juncos y un muro de sacos
  const orilla = new THREE.Mesh(new THREE.PlaneGeometry(400, 60).rotateX(-Math.PI / 2), lam('orillaGA', () => ({ map: rep(grassHD(), 100, 15), color: noche ? '#a8b8a0' : '#dfe8c0' })));
  orilla.position.set(0, 0, 28);
  orilla.receiveShadow = true;
  R.add(orilla);
  const talud = new THREE.Mesh(new THREE.PlaneGeometry(400, 3.2), col('#6a5a40'));
  talud.rotation.x = -Math.PI / 2 + 0.2;
  talud.position.set(0, -0.3, -3.3);
  R.add(talud);
  agua(R, 600, 44, 0, -25, -0.6);
  // juncos: matas de tallos finos (un cono solo se veía como una púa)
  for (let i = 0; i < 14; i++) {
    for (let k = 0; k < 5; k++) {
      const h = 0.7 + hh(i * 5 + k, 1) * 0.6;
      const j = mesh(new THREE.ConeGeometry(0.025, h, 4), col(k % 2 ? '#7a8a4a' : '#5f7040'), false);
      j.position.set(-8 + i * 1.3 + hh(i, 2) + (k - 2) * 0.09, h / 2 - 0.05, -1.6 - hh(i, 3) * 0.6 + hh(i * 5 + k, 4) * 0.15);
      j.rotation.z = (k - 2) * 0.12;
      R.add(j);
    }
  }
  for (let i = 0; i < 7; i++) {
    const s = rbox(0.9, 0.35, 0.55, 0.15, col('#b8a47a'));
    s.position.set(3.2 + (i % 4) * 0.85, 0.18 + Math.floor(i / 4) * 0.33, -0.6);
    R.add(s);
  }
  // la otra orilla: las divisiones falsas (tanques de goma, camiones, pontones y faroles) y el pueblo detrás
  const otra = new THREE.Mesh(new THREE.PlaneGeometry(600, 160).rotateX(-Math.PI / 2), lam('otraGA', () => ({ map: rep(grassHD(), 100, 30), color: noche ? '#8a9a88' : '#cfdcb0' })));
  otra.position.set(0, 0, -127);
  R.add(otra);
  for (let i = 0; i < 9; i++) tanque(R, -40 + i * 10 + hh(i, 4) * 3, -53 - hh(i, 5) * 6, 0.1 * (hh(i, 6) - 0.5)).inflar(1);
  for (let i = 0; i < 6; i++) {
    const p = rbox(5, 0.7, 1.8, 0.3, col('#5a6040'));
    p.position.set(-25 + i * 9, -0.35, -48.5);
    R.add(p);
  }
  if (noche) for (let i = 0; i < 8; i++) halo(R, -38 + i * 11, 1.6, -51, '#ffc870', 3.2, 0.7);
  for (let i = 0; i < 8; i++) alamo(R, -60 + i * 16, -72 - hh(i, 7) * 6, 12 + hh(i, 8) * 4, i);
  campanario(R, 18, -120, 20, noche);
  colinas(R, -190, noche, 7);
}
