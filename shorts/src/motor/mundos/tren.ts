// Trenes (vídeo «Why Japanese Train Drivers Point at Nothing»):
//  - anden: andén de una estación de cercanías de Japón (hoy): borde con la franja amarilla de botones, marquesina con
//    tubos fluorescentes, letrero con el nombre en hiragana, panel de salidas, máquina expendedora, papeleras de
//    reciclaje, espejo convexo, catenaria y la ciudad detrás con letreros. Variante v % 2: 0 con el tren parado,
//    1 vía vacía (el andén vacío de noche).
//  - metro: andén del metro de Nueva York: azulejos blancos con la franja de mosaico y el nombre, columnas de acero,
//    franja amarilla, el vagón de acero con la puerta abierta (el revisor dentro) y el «zebra board» de rayas.
//  - cabina: cabina del maquinista mirando hacia delante por el parabrisas (+x): consola con velocímetro, el reloj de
//    bolsillo y el horario, la vía hasta el horizonte y la señal en verde. Variante v % 2 = 1: cabina de una locomotora
//    de vapor de principios del siglo XX (caldera con manómetros de latón, puerta del hogar encendida, ventanillas
//    redondas, el ténder con carbón y una señal de brazo fuera).
// Las letras japonesas se pintan con IPAGothic (instalada en el sistema).
import * as THREE from 'three';
import { Mundo } from './base';
import { ctex, grassHD, jit, rep } from '../skill/paint';
import { caja, col, glow, halo, hh, lam, mesh } from './kit';

const TAU = Math.PI * 2;
const U = (r: () => number, a: number, b: number) => a + (b - a) * r();
const JP = "'IPAGothic', 'IPAPGothic', sans-serif";

const plano = (R: THREE.Object3D, w: number, h: number, mat: THREE.Material, x: number, y: number, z: number, yaw = 0, sombra = false) => {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
  m.position.set(x, y, z);
  m.rotation.y = yaw;
  m.receiveShadow = true;
  m.castShadow = sombra;
  R.add(m);
  return m;
};
const cil = (R: THREE.Object3D, r0: number, r1: number, h: number, mat: THREE.Material, x: number, y: number, z: number, seg = 12, cast = true) => {
  const m = mesh(new THREE.CylinderGeometry(r0, r1, h, seg), mat, cast);
  m.position.set(x, y, z);
  R.add(m);
  return m;
};
/** barra entre dos puntos (cables, tubos, varillas) */
const barra = (R: THREE.Object3D, a: THREE.Vector3, b: THREE.Vector3, r: number, mat: THREE.Material, seg = 6) => {
  const d = new THREE.Vector3().subVectors(b, a);
  const m = mesh(new THREE.CylinderGeometry(r, r, d.length(), seg), mat, false);
  m.position.copy(a).addScaledVector(d, 0.5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
  R.add(m);
  return m;
};
const P = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

// ------------------------------------------------------------------------------------------------ texturas
/** hormigón del andén en baldosas grandes con juntas y manchas */
const ANDEN = (base: string, key: string) =>
  ctex('andenJP' + key, 1024, 1024, (g, r) => {
    g.fillStyle = base;
    g.fillRect(0, 0, 1024, 1024);
    for (let i = 0; i < 4; i++)
      for (let j = 0; j < 4; j++) {
        g.fillStyle = jit(r, base, 0.05, 3);
        g.fillRect(i * 256 + 3, j * 256 + 3, 250, 250);
      }
    for (let i = 0; i < 600; i++) {
      g.fillStyle = `rgba(${r() < 0.5 ? '40,40,40' : '255,255,255'},0.05)`;
      g.fillRect(U(r, 0, 1024), U(r, 0, 1024), U(r, 2, 6), U(r, 2, 6));
    }
    g.strokeStyle = 'rgba(60,60,60,0.5)';
    g.lineWidth = 4;
    for (let k = 0; k <= 4; k++) {
      g.beginPath();
      g.moveTo(k * 256, 0);
      g.lineTo(k * 256, 1024);
      g.moveTo(0, k * 256);
      g.lineTo(1024, k * 256);
      g.stroke();
    }
    for (let i = 0; i < 14; i++) {
      const gr = g.createRadialGradient(U(r, 0, 1024), U(r, 0, 1024), 0, 512, 512, U(r, 40, 120));
      gr.addColorStop(0, 'rgba(50,50,50,0.06)');
      gr.addColorStop(1, 'rgba(50,50,50,0)');
      g.fillStyle = gr;
      g.fillRect(0, 0, 1024, 1024);
    }
  });
/** baldosas amarillas de botones (guía para ciegos) */
const TACTIL = () =>
  ctex('tactil', 256, 256, (g) => {
    g.fillStyle = '#f2c21a';
    g.fillRect(0, 0, 256, 256);
    g.strokeStyle = '#b88a0a';
    g.lineWidth = 3;
    g.strokeRect(1, 1, 254, 254);
    for (let i = 0; i < 6; i++)
      for (let j = 0; j < 6; j++) {
        const x = 22 + i * 42;
        const y = 22 + j * 42;
        g.fillStyle = '#c99a0c';
        g.beginPath();
        g.arc(x + 2, y + 3, 13, 0, TAU);
        g.fill();
        g.fillStyle = '#ffd84a';
        g.beginPath();
        g.arc(x, y, 12, 0, TAU);
        g.fill();
      }
  });
/** balasto con traviesas de hormigón */
const BALASTO = () =>
  ctex('balastoJP', 512, 512, (g, r) => {
    g.fillStyle = '#6e6862';
    g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 2600; i++) {
      g.fillStyle = jit(r, ['#8a847c', '#5a5550', '#9a948a', '#4a4642'][i % 4], 0.08, 4);
      g.beginPath();
      g.ellipse(U(r, 0, 512), U(r, 0, 512), U(r, 2, 6), U(r, 2, 5), U(r, 0, 3), 0, TAU);
      g.fill();
    }
  });

/** costado de un vagón de cercanías de acero inoxidable (20 m × 3,85 m): ventanas, cuatro puertas, franja de color */
const COSTADO = (franja: string, noche: boolean) =>
  ctex('costadoJP' + franja + noche, 2048, 400, (g, r) => {
    const s = 102.4; // px por metro
    const vy = (y: number) => (2.95 - y) * s; // y del mundo (m) → píxel
    const gr = g.createLinearGradient(0, 0, 0, 400);
    gr.addColorStop(0, '#e2e6ec');
    gr.addColorStop(0.5, '#c4c9d1');
    gr.addColorStop(1, '#aab0ba');
    g.fillStyle = gr;
    g.fillRect(0, 0, 2048, 400);
    // nervaduras verticales del acero
    for (let x = 0; x < 2048; x += 9) {
      g.fillStyle = 'rgba(255,255,255,0.12)';
      g.fillRect(x, vy(2.8), 2, vy(0.1) - vy(2.8));
      g.fillStyle = 'rgba(60,70,80,0.08)';
      g.fillRect(x + 3, vy(2.8), 2, vy(0.1) - vy(2.8));
    }
    // bajos del vagón (equipos oscuros)
    g.fillStyle = '#3a3e46';
    g.fillRect(0, vy(0.05), 2048, 400 - vy(0.05));
    for (let k = 0; k < 7; k++) {
      g.fillStyle = k % 2 ? '#2a2d34' : '#4a4e58';
      g.fillRect(150 + k * 260, vy(-0.15), 190, vy(-0.75) - vy(-0.15));
    }
    // franja de color bajo las ventanas y fina arriba
    g.fillStyle = franja;
    g.fillRect(0, vy(1.0), 2048, 0.2 * s);
    g.fillRect(0, vy(2.62), 2048, 0.08 * s);
    const puertas = [2.6, 7.5, 12.5, 17.4];
    const ventana = (x0: number, x1: number, y0: number, y1: number) => {
      const X0 = x0 * s;
      const W = (x1 - x0) * s;
      const Y0 = vy(y1);
      const H = vy(y0) - vy(y1);
      g.fillStyle = '#1a1f2a';
      g.fillRect(X0 - 4, Y0 - 4, W + 8, H + 8);
      const vg = g.createLinearGradient(0, Y0, 0, Y0 + H);
      vg.addColorStop(0, noche ? '#fff4d8' : '#5a7088');
      vg.addColorStop(1, noche ? '#e6dcc4' : '#2e3a4c');
      g.fillStyle = vg;
      g.fillRect(X0, Y0, W, H);
      // interior: asientos, asideros y gente borrosa
      g.fillStyle = noche ? 'rgba(90,110,160,0.55)' : 'rgba(120,140,190,0.5)';
      g.fillRect(X0, Y0 + H * 0.62, W, H * 0.38);
      for (let k = 0; k < W / 22; k++) {
        g.strokeStyle = noche ? 'rgba(120,110,90,0.6)' : 'rgba(200,210,220,0.35)';
        g.lineWidth = 2;
        g.beginPath();
        g.arc(X0 + 11 + k * 22, Y0 + 16, 5, 0, TAU);
        g.stroke();
      }
      for (let k = 0; k < W / 70; k++)
        if (r() < 0.55) {
          g.fillStyle = noche ? 'rgba(60,50,60,0.45)' : 'rgba(20,24,34,0.45)';
          const px = X0 + U(r, 10, W - 30);
          g.beginPath();
          g.ellipse(px, Y0 + H * 0.45, 13, 17, 0, 0, TAU);
          g.fill();
          g.fillRect(px - 16, Y0 + H * 0.55, 32, H * 0.45);
        }
      // reflejo diagonal
      g.fillStyle = 'rgba(255,255,255,0.13)';
      g.beginPath();
      g.moveTo(X0 + W * 0.15, Y0);
      g.lineTo(X0 + W * 0.35, Y0);
      g.lineTo(X0 + W * 0.15, Y0 + H);
      g.lineTo(X0 - W * 0.05, Y0 + H);
      g.fill();
    };
    // ventanas entre puertas
    const tramos = [[0.35, puertas[0] - 0.85], [puertas[0] + 0.85, puertas[1] - 0.85], [puertas[1] + 0.85, puertas[2] - 0.85], [puertas[2] + 0.85, puertas[3] - 0.85], [puertas[3] + 0.85, 19.65]];
    for (const [a, b] of tramos) {
      const n = Math.max(1, Math.round((b - a) / 1.7));
      const w = (b - a) / n;
      for (let k = 0; k < n; k++) ventana(a + k * w + 0.06, a + (k + 1) * w - 0.06, 1.25, 2.3);
    }
    // puertas dobles con ventanillas altas y el panel de destino encima
    for (const c of puertas) {
      const X0 = (c - 0.65) * s;
      g.fillStyle = '#b8bec8';
      g.fillRect(X0, vy(1.95), 1.3 * s, vy(0.05) - vy(1.95));
      g.strokeStyle = '#4a505a';
      g.lineWidth = 4;
      g.strokeRect(X0, vy(1.95), 1.3 * s, vy(0.05) - vy(1.95));
      g.beginPath();
      g.moveTo(c * s, vy(1.95));
      g.lineTo(c * s, vy(0.05));
      g.stroke();
      ventana(c - 0.55, c - 0.08, 1.05, 1.8);
      ventana(c + 0.08, c + 0.55, 1.05, 1.8);
      g.fillStyle = '#101216';
      g.fillRect((c - 0.4) * s, vy(2.32), 0.8 * s, 0.22 * s);
      g.fillStyle = '#ff9a2a';
      g.font = `bold 15px ${JP}`;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText('各停 みなと', c * s, vy(2.21));
    }
    // número del coche
    g.fillStyle = '#3a3e46';
    g.font = 'bold 16px sans-serif';
    g.fillText('MOHA 2104', 1.3 * s, vy(2.45));
  });

/** letrero del andén con el nombre de la estación (blanco, letras negras, franja de color) */
const NOMBRE = () =>
  ctex('nombreEstacion', 1024, 320, (g) => {
    g.fillStyle = '#fbfbf8';
    g.fillRect(0, 0, 1024, 320);
    g.fillStyle = '#1d8f5a';
    g.fillRect(0, 196, 1024, 26);
    g.fillStyle = '#1a1a1a';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.font = `bold 120px ${JP}`;
    g.fillText('さくら', 512, 88);
    g.font = 'bold 40px sans-serif';
    g.fillText('SAKURA', 512, 168);
    g.font = `bold 34px ${JP}`;
    g.textAlign = 'left';
    g.fillText('← もみじ', 30, 270);
    g.textAlign = 'right';
    g.fillText('ひかり →', 994, 270);
    g.strokeStyle = '#2a2a2a';
    g.lineWidth = 10;
    g.strokeRect(5, 5, 1014, 310);
  });
/** panel de salidas: letras naranjas y verdes en LED */
const SALIDAS = () =>
  ctex('salidas', 1024, 300, (g) => {
    g.fillStyle = '#0c0d10';
    g.fillRect(0, 0, 1024, 300);
    g.textBaseline = 'middle';
    const fila = (y: number, tipo: string, ct: string, hora: string, dest: string) => {
      g.font = `bold 64px ${JP}`;
      g.fillStyle = ct;
      g.textAlign = 'left';
      g.fillText(tipo, 30, y);
      g.fillStyle = '#ffb02a';
      g.fillText(hora, 330, y);
      g.fillStyle = '#f4f4f0';
      g.fillText(dest, 620, y);
    };
    fila(80, '各停', '#3aff7a', '8:15', 'みなと');
    fila(210, '快速', '#ff5a3a', '8:21', 'やまて');
    g.strokeStyle = '#4a4e58';
    g.lineWidth = 12;
    g.strokeRect(6, 6, 1012, 288);
  });
/** frente de la máquina expendedora: botellas iluminadas, botones y la ranura */
const EXPENDEDORA = (noche: boolean) =>
  ctex('expendedora' + noche, 400, 740, (g, r) => {
    g.fillStyle = '#d42a2a';
    g.fillRect(0, 0, 400, 740);
    g.fillStyle = '#f6f4f0';
    g.fillRect(20, 20, 360, 420);
    const cols = ['#2a6ad4', '#f2b233', '#3ab06a', '#e84a4a', '#8a4ad4', '#f4f4f0', '#4ac8e8', '#c87a3a'];
    for (let fy = 0; fy < 3; fy++)
      for (let k = 0; k < 6; k++) {
        const x = 40 + k * 56;
        const y = 50 + fy * 130;
        g.fillStyle = cols[(k + fy * 3) % cols.length];
        g.fillRect(x, y + 20, 34, 72);
        g.beginPath();
        g.ellipse(x + 17, y + 20, 17, 10, 0, 0, TAU);
        g.fill();
        g.fillStyle = '#d0d0d0';
        g.fillRect(x + 10, y, 14, 14);
        g.fillStyle = 'rgba(255,255,255,0.4)';
        g.fillRect(x + 5, y + 26, 6, 56);
        g.fillStyle = '#2a2a2a';
        g.fillRect(x + 2, y + 102, 30, 12);
        g.fillStyle = r() < 0.5 ? '#ff4a3a' : '#3ac8ff';
        g.fillRect(x + 11, y + 104, 12, 8);
      }
    if (noche) {
      g.fillStyle = 'rgba(255,250,230,0.25)';
      g.fillRect(20, 20, 360, 420);
    }
    g.fillStyle = '#2a2a2e';
    g.fillRect(250, 470, 110, 90);
    g.fillStyle = '#6a6e78';
    g.fillRect(280, 495, 50, 10);
    g.fillStyle = '#1a1a1e';
    g.fillRect(60, 600, 280, 90);
    g.fillStyle = '#f6f4f0';
    g.font = `bold 46px ${JP}`;
    g.textAlign = 'center';
    g.fillText('つめたい', 140, 520);
  });
/** fachada de un edificio de la ciudad con ventanas y su letrero en katakana */
const EDIFICIO = (k: number, noche: boolean) =>
  ctex('edificioJP' + k + noche, 512, 1024, (g, r) => {
    const muros = ['#c8c2b8', '#a8b0b8', '#d8cfc0', '#8a929e', '#b8a896', '#e0dcd4'];
    g.fillStyle = muros[k % muros.length];
    g.fillRect(0, 0, 512, 1024);
    for (let y = 40; y < 1000; y += 70)
      for (let x = 30; x < 490; x += 80) {
        const luz = noche ? r() < 0.55 : false;
        g.fillStyle = luz ? (r() < 0.5 ? '#ffe2a0' : '#dff0ff') : noche ? '#1e2638' : '#5a6a80';
        g.fillRect(x, y, 56, 44);
        g.fillStyle = 'rgba(255,255,255,0.15)';
        g.fillRect(x, y, 56, 6);
      }
    const carteles = ['カフェ', 'ラーメン', 'ホテル', 'カラオケ', 'すし', 'ゲーム'];
    const fondo = ['#e83a3a', '#f2b233', '#2a6ad4', '#3ab06a', '#f4f4f0', '#8a4ad4'][k % 6];
    g.fillStyle = fondo;
    g.fillRect(60, 120, 120, 640);
    g.fillStyle = fondo === '#f4f4f0' ? '#1a1a1a' : '#ffffff';
    g.font = `bold 92px ${JP}`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    const t = carteles[k % carteles.length];
    for (let i = 0; i < t.length; i++) g.fillText(t[i], 120, 190 + i * 110);
  });

// ------------------------------------------------------------------------------------------------ piezas
/** un vagón de cercanías de 20 m centrado en x, costado hacia +z en zc */
function vagon(R: THREE.Object3D, x: number, zc: number, noche: boolean, frente: 0 | 1 | -1, pantografo: boolean) {
  const G = new THREE.Group();
  G.position.set(x, 0, zc);
  R.add(G);
  const W = 2.9;
  const acero = col('#c4c9d1');
  const cuerpo = mesh(new THREE.BoxGeometry(20, 3.6, W), acero);
  cuerpo.position.y = 1.0;
  G.add(cuerpo);
  const lado = lam('costado' + noche, () => ({ map: COSTADO('#1e88c8', noche) }));
  for (const s of [1, -1]) {
    const pl = new THREE.Mesh(new THREE.PlaneGeometry(20, 3.85), lado);
    pl.position.set(0, (2.95 - 0.9) / 2, s * (W / 2 + 0.012));
    if (s < 0) pl.rotation.y = Math.PI;
    pl.receiveShadow = true;
    G.add(pl);
  }
  // techo redondeado con equipos de aire acondicionado
  const techo = mesh(new THREE.CylinderGeometry(1.6, 1.6, 20, 20, 1, false, -Math.PI / 2 - 0.9, 1.8).rotateZ(Math.PI / 2), col('#9aa0aa'));
  techo.scale.set(1, 0.32, 1);
  techo.position.y = 2.7;
  G.add(techo);
  for (const ax of [-6, 0, 6]) {
    caja(G, 2.6, 0.32, 1.6, col('#b4bac4'), ax, 3.12, 0);
    for (let k = 0; k < 4; k++) caja(G, 0.12, 0.04, 1.5, col('#6a707a'), ax - 0.9 + k * 0.6, 3.44, 0);
  }
  if (pantografo) {
    const neg = col('#2a2d34');
    const y0 = 3.2;
    for (const s of [-1, 1]) {
      barra(G, P(-7.6, y0, s * 0.5), P(-7.1, y0 + 0.9, 0), 0.03, neg);
      barra(G, P(-7.1, y0 + 0.9, 0), P(-7.6, y0 + 1.55, s * 0.5), 0.03, neg);
    }
    caja(G, 0.12, 0.06, 1.6, neg, -7.6, y0 + 1.55, 0);
  }
  // bogies y ruedas
  const neg = col('#24262c');
  for (const bx of [-7, 7]) {
    caja(G, 2.6, 0.5, 2.2, neg, bx, -0.85, 0);
    for (const wx of [-0.85, 0.85])
      for (const wz of [-0.55, 0.55]) {
        const rueda = mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.1, 16).rotateX(Math.PI / 2), col('#3a3d44'));
        rueda.position.set(bx + wx, -0.8, wz * 1.9);
        G.add(rueda);
      }
  }
  // frente del coche de cabeza: morro con parabrisas oscuro y faros
  if (frente) {
    const fx = frente * 10.02;
    const morro = mesh(new THREE.BoxGeometry(0.3, 3.5, W), col('#e8ecf0'));
    morro.position.set(fx + frente * 0.15, 1.0, 0);
    G.add(morro);
    const cristal = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.3, 1.1), new THREE.MeshLambertMaterial({ color: '#1a2230' }));
    cristal.position.set(fx + frente * 0.31, 1.95, 0);
    cristal.rotation.y = frente * (Math.PI / 2);
    G.add(cristal);
    const banda = new THREE.Mesh(new THREE.PlaneGeometry(W, 0.35), col('#1e88c8'));
    banda.position.set(fx + frente * 0.31, 1.1, 0);
    banda.rotation.y = frente * (Math.PI / 2);
    G.add(banda);
    for (const s of [-1, 1]) {
      const faro = new THREE.Mesh(new THREE.CircleGeometry(0.16, 16), glow('#fff6d8'));
      faro.position.set(fx + frente * 0.32, 0.55, s * 1.0);
      faro.rotation.y = frente * (Math.PI / 2);
      G.add(faro);
      halo(G, fx + frente * 0.5, 0.55, s * 1.0, '#fff0c0', 1.4, noche ? 0.8 : 0.35);
    }
  }
  return G;
}

/** catenaria: postes de acero con ménsula y el hilo de contacto a lo largo de x */
function catenaria(R: THREE.Object3D, zPoste: number, zVias: number[], yBase: number, x0: number, x1: number, paso: number) {
  const acero = col('#5a616c');
  for (let x = x0; x <= x1; x += paso) {
    caja(R, 0.28, 6.6, 0.28, acero, x, yBase, zPoste);
    const zMin = Math.min(zPoste, ...zVias) - 0.3;
    const zMax = Math.max(zPoste, ...zVias) + 0.3;
    caja(R, 0.16, 0.16, zMax - zMin, acero, x, yBase + 5.9, (zMin + zMax) / 2);
    for (const zv of zVias) barra(R, P(x, yBase + 5.9, zv), P(x, yBase + 5.25, zv), 0.02, acero);
  }
  const cable = col('#2a2a2e');
  for (const zv of zVias) {
    barra(R, P(x0, yBase + 5.25, zv), P(x1, yBase + 5.25, zv), 0.018, cable);
    barra(R, P(x0, yBase + 5.75, zv), P(x1, yBase + 5.75, zv), 0.014, cable);
  }
}

/** vía a lo largo de x: balasto, traviesas de hormigón y dos carriles (ancho japonés 1,067 m) */
function via(R: THREE.Object3D, zc: number, y: number, x0: number, x1: number, traviesas = true) {
  const L = x1 - x0;
  const bal = new THREE.Mesh(new THREE.PlaneGeometry(L, 3.2).rotateX(-Math.PI / 2), lam('balastoM' + L, () => ({ map: rep(BALASTO(), L / 3, 1) })));
  bal.position.set((x0 + x1) / 2, y, zc);
  bal.receiveShadow = true;
  R.add(bal);
  if (traviesas) for (let x = x0; x <= x1; x += 0.62) caja(R, 0.22, 0.12, 2.0, col('#9a968e'), x, y, zc);
  for (const s of [-1, 1]) caja(R, L, 0.15, 0.07, col('#8a8e96'), (x0 + x1) / 2, y + 0.1, zc + s * 0.535);
}

/** máquina expendedora de bebidas */
function expendedora(R: THREE.Object3D, x: number, z: number, noche: boolean) {
  const cuerpo = caja(R, 1.0, 1.85, 0.75, col('#c82626'), x, 0, z);
  cuerpo.castShadow = true;
  const fr = new THREE.Mesh(new THREE.PlaneGeometry(0.92, 1.72), new THREE.MeshBasicMaterial({ map: EXPENDEDORA(noche), color: noche ? '#ffffff' : '#e8e8e8' }));
  fr.position.set(x, 0.95, z + 0.38);
  R.add(fr);
  caja(R, 1.04, 0.08, 0.8, col('#2a2a2e'), x, 1.85, z);
  if (noche) halo(R, x, 1.3, z + 0.6, '#fff4e0', 2.2, 0.5);
}

/** papeleras de reciclaje (latas, botellas, papel) */
function papeleras(R: THREE.Object3D, x: number, z: number) {
  const cols = ['#2a6ad4', '#3ab06a', '#e8b030'];
  cols.forEach((c, i) => {
    caja(R, 0.42, 0.85, 0.4, col(c), x + (i - 1) * 0.46, 0, z);
    caja(R, 0.44, 0.05, 0.42, col('#d8dce2'), x + (i - 1) * 0.46, 0.85, z);
    const boca = new THREE.Mesh(new THREE.CircleGeometry(0.07, 12), col('#1a1a1a'));
    boca.position.set(x + (i - 1) * 0.46, 0.7, z + 0.205);
    R.add(boca);
  });
}

/** fila de asientos de plástico */
function asientos(R: THREE.Object3D, x: number, z: number, n: number, color = '#2a6ad4') {
  const pie = col('#7a808a');
  caja(R, n * 0.5, 0.06, 0.12, pie, x, 0.42, z);
  for (const s of [-1, 1]) caja(R, 0.06, 0.42, 0.06, pie, x + s * (n * 0.25 - 0.1), 0, z);
  for (let k = 0; k < n; k++) {
    const sx = x - (n * 0.5) / 2 + 0.25 + k * 0.5;
    caja(R, 0.44, 0.06, 0.42, col(color), sx, 0.46, z);
    const resp = caja(R, 0.44, 0.48, 0.05, col(color), sx, 0.5, z - 0.2);
    resp.rotation.x = -0.12;
  }
}

/** ciudad japonesa detrás de las vías: bloques con ventanas, letreros verticales, postes de luz con cables */
function ciudad(R: THREE.Object3D, zFrente: number, noche: boolean, seed: number) {
  for (let k = 0; k < 26; k++) {
    const w = 7 + hh(k, seed) * 9;
    const h = 8 + hh(k, seed + 1) * 22;
    const d = 8 + hh(k, seed + 2) * 6;
    const x = -90 + k * 7.4 + hh(k, seed + 3) * 3;
    const z = zFrente - d / 2 - hh(k, seed + 4) * 14;
    const m = lam('edif' + (k % 6) + noche, () => ({ map: EDIFICIO(k % 6, noche) }));
    const e = mesh(new THREE.BoxGeometry(w, h, d), [col('#9a9a9a'), col('#9a9a9a'), col('#7a7e84'), col('#7a7e84'), m, m], false);
    e.position.set(x, h / 2 - 1.2, z);
    R.add(e);
    // depósitos y antenas en el tejado
    if (hh(k, seed + 5) < 0.5) caja(R, 1.6, 1.4, 1.6, col('#c8ccd2'), x + w * 0.2, h - 1.2, z);
    if (hh(k, seed + 6) < 0.3) caja(R, 0.08, 3.0, 0.08, col('#4a4e58'), x - w * 0.3, h - 1.2, z);
    if (noche) halo(R, x, h * 0.5, z + d / 2 + 0.5, hh(k, 9) < 0.5 ? '#ffd890' : '#a0d8ff', w * 0.9, 0.18);
  }
  // postes de electricidad con cables colgando
  const madera = col('#5a5650');
  for (let x = -60; x <= 60; x += 14) {
    caja(R, 0.24, 9, 0.24, madera, x, -1.2, zFrente + 1.5);
    caja(R, 1.6, 0.12, 0.12, madera, x, 6.8, zFrente + 1.5);
    caja(R, 1.2, 0.12, 0.12, madera, x, 6.2, zFrente + 1.5);
    caja(R, 0.4, 0.5, 0.35, col('#8a8e96'), x + 0.3, 5.4, zFrente + 1.5);
  }
  const cable = col('#1a1a1e');
  for (const [dy, dz] of [[6.88, -0.7], [6.88, 0.7], [6.28, 0], [5.7, 0.3]]) barra(R, P(-60, dy, zFrente + 1.5 + dz * 0.3), P(60, dy, zFrente + 1.5 + dz * 0.3), 0.015, cable, 4);
}

/** espejo convexo en su poste (el que miran los revisores para ver todo el andén) */
function espejo(R: THREE.Object3D, x: number, z: number, yaw: number) {
  caja(R, 0.08, 2.5, 0.08, col('#8a8e96'), x, 0, z);
  const G = new THREE.Group();
  G.position.set(x, 2.6, z + 0.05);
  G.rotation.y = yaw;
  R.add(G);
  const aro = mesh(new THREE.TorusGeometry(0.42, 0.06, 8, 24), col('#f07a1a'));
  G.add(aro);
  const cara = new THREE.Mesh(new THREE.CircleGeometry(0.42, 24), new THREE.MeshLambertMaterial({ color: '#cfe2f2' }));
  cara.position.z = 0.01;
  G.add(cara);
}

// ------------------------------------------------------------------------------------------------ andén (Japón)
export function anden(M: Mundo, v: number, noche: boolean) {
  const R = M.root;
  const conTren = v % 2 === 0;
  const zE = -3.0; // borde del andén
  const yV = -1.15; // nivel de la vía
  // andén
  const sueloA = new THREE.Mesh(new THREE.PlaneGeometry(120, 14).rotateX(-Math.PI / 2), lam('andenJPm', () => ({ map: rep(ANDEN('#b8b4ac', 'a'), 120 / 4, 14 / 4) })));
  sueloA.position.set(0, 0, zE + 7);
  sueloA.receiveShadow = true;
  R.add(sueloA);
  caja(R, 120, -yV, 0.25, col('#a8a49c'), 0, yV, zE + 0.12);
  caja(R, 120, 0.04, 0.12, col('#f4f2ec'), 0, 0, zE + 0.12);
  const tac = new THREE.Mesh(new THREE.PlaneGeometry(120, 0.3).rotateX(-Math.PI / 2), lam('tactilM', () => ({ map: rep(TACTIL(), 120 / 0.3, 1) })));
  tac.position.set(0, 0.012, zE + 0.85);
  tac.receiveShadow = true;
  R.add(tac);
  // línea blanca de seguridad y marcas de las puertas en el suelo
  plano(R, 120, 0.06, col('#f6f4ee'), 0, 0.011, zE + 0.4).rotation.x = -Math.PI / 2;
  for (let x = -30; x <= 30; x += 5)
    for (const s of [-1, 1]) {
      const fl = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.25).rotateX(-Math.PI / 2), col('#4aa0e8'));
      fl.position.set(x + s * 0.8, 0.013, zE + 1.4);
      R.add(fl);
    }
  // vías y suelo bajo el nivel del andén
  const bajo = new THREE.Mesh(new THREE.PlaneGeometry(200, 40).rotateX(-Math.PI / 2), col('#5a5650'));
  bajo.position.set(0, yV - 0.02, zE - 20);
  R.add(bajo);
  via(R, -4.7, yV, -60, 60);
  via(R, -9.3, yV, -60, 60);
  catenaria(R, -7.0, [-4.7, -9.3], yV, -48, 48, 24);
  // valla verde y la ciudad
  for (let x = -60; x <= 60; x += 2.5) caja(R, 0.06, 2.2, 0.06, col('#3a6a4a'), x, yV, -12.2);
  const malla = new THREE.Mesh(new THREE.PlaneGeometry(120, 2.0), new THREE.MeshLambertMaterial({ color: '#4a7a5a', transparent: true, opacity: 0.45 }));
  malla.position.set(0, yV + 1.1, -12.2);
  R.add(malla);
  ciudad(R, -15, noche, 3 + v);
  // tren parado
  if (conTren) {
    vagon(R, -21.0, -4.7, noche, 0, true);
    vagon(R, -0.6, -4.7, noche, 0, false);
    vagon(R, 19.8, -4.7, noche, 1, true);
  }
  // marquesina: chapa, vigas, pilares y tubos fluorescentes
  const zA = zE - 0.4;
  const zB = 9;
  const techo = new THREE.Mesh(new THREE.PlaneGeometry(120, zB - zA).rotateX(Math.PI / 2), lam('techoAnden', () => ({ color: '#d8dad6' })));
  techo.position.set(0, 3.9, (zA + zB) / 2);
  R.add(techo);
  const vigaM = col('#6a7a8a');
  for (let x = -60; x <= 60; x += 5) caja(R, 0.18, 0.3, zB - zA, vigaM, x, 3.6, (zA + zB) / 2);
  caja(R, 120, 0.4, 0.2, vigaM, 0, 3.5, zA);
  for (const x of [-27, -9, 9, 27]) {
    caja(R, 0.3, 3.6, 0.3, vigaM, x, 0, 1.0);
    caja(R, 0.36, 0.3, 0.36, vigaM, x, 0, 1.0);
  }
  for (let x = -36; x <= 36; x += 3)
    for (const z of [zE + 1.2, 2.2]) {
      const tubo = mesh(new THREE.BoxGeometry(1.3, 0.06, 0.12), noche ? glow('#f4fbff') : col('#eef2f4'), false);
      tubo.position.set(x, 3.42, z);
      R.add(tubo);
      caja(R, 1.36, 0.05, 0.2, col('#c8ccd2'), x, 3.46, z);
      if (noche) halo(R, x, 3.25, z, '#e8f4ff', 3.4, 0.4);
    }
  // letrero con el nombre de la estación colgado de la marquesina
  const NX = -2.6;
  const nombre = plano(R, 2.6, 0.81, new THREE.MeshBasicMaterial({ map: NOMBRE(), color: noche ? '#ffffff' : '#e8e8e4' }), NX, 2.75, zE + 0.6);
  nombre.castShadow = false;
  const nombreB = plano(R, 2.6, 0.81, new THREE.MeshBasicMaterial({ map: NOMBRE(), color: '#e8e8e4' }), NX, 2.75, zE + 0.58, Math.PI);
  nombreB.castShadow = false;
  for (const s of [-1, 1]) barra(R, P(NX + s * 1.1, 3.15, zE + 0.6), P(NX + s * 1.1, 3.62, zE + 0.6), 0.015, col('#5a606a'));
  if (noche) halo(R, NX, 2.75, zE + 0.9, '#fffaf0', 3.0, 0.3);
  // panel de salidas
  const SX = 3.0;
  caja(R, 1.9, 0.6, 0.14, col('#2a2d34'), SX, 2.55, zE + 1.0);
  plano(R, 1.8, 0.53, new THREE.MeshBasicMaterial({ map: SALIDAS() }), SX, 2.85, zE + 1.075);
  for (const s of [-1, 1]) barra(R, P(SX + s * 0.8, 3.15, zE + 1.0), P(SX + s * 0.8, 3.62, zE + 1.0), 0.015, col('#5a606a'));
  // poste con el número de andén
  caja(R, 0.1, 2.9, 0.1, col('#8a8e96'), -5.4, 0, zE + 1.6);
  const num = ctex('numAnden', 256, 256, (g) => {
    g.fillStyle = '#1d4f9a';
    g.fillRect(0, 0, 256, 256);
    g.fillStyle = '#ffffff';
    g.font = 'bold 190px sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText('2', 128, 140);
  });
  plano(R, 0.5, 0.5, new THREE.MeshBasicMaterial({ map: num, color: noche ? '#ffffff' : '#e0e0e0' }), -5.4, 2.6, zE + 1.66);
  // mobiliario
  expendedora(R, 6.2, -0.2, noche);
  papeleras(R, 4.4, 0.0);
  asientos(R, -7.6, 0.4, 4);
  asientos(R, 10.5, 0.4, 3, '#e8a030');
  espejo(R, 8.6, zE + 0.9, -0.5);
  espejo(R, -11.5, zE + 0.9, 0.5);
  // de noche: farolas del andén y halo cálido de la máquina
  for (const o of R.children) if ((o as THREE.Mesh).isMesh && (o as THREE.Mesh).geometry.type === 'PlaneGeometry') o.castShadow = false;
}

// ------------------------------------------------------------------------------------------------ metro de Nueva York
const AZULEJO = () =>
  ctex('azulejoNY', 512, 512, (g, r) => {
    g.fillStyle = '#8a8a84';
    g.fillRect(0, 0, 512, 512);
    const w = 64;
    const h = 32;
    for (let j = 0; j < 512 / h; j++)
      for (let i = -1; i < 512 / w + 1; i++) {
        const x = i * w + (j % 2 ? w / 2 : 0);
        g.fillStyle = jit(r, '#ece8de', 0.04, 2);
        g.fillRect(x + 2, j * h + 2, w - 4, h - 4);
        g.fillStyle = 'rgba(255,255,255,0.35)';
        g.fillRect(x + 4, j * h + 4, w - 12, 4);
      }
    for (let i = 0; i < 30; i++) {
      g.fillStyle = 'rgba(90,80,60,0.06)';
      g.fillRect(U(r, 0, 512), U(r, 0, 512), U(r, 20, 80), U(r, 30, 140));
    }
  });
const MOSAICO = (nombre: string) =>
  ctex('mosaicoNY' + nombre, 1024, 256, (g, r) => {
    g.fillStyle = '#7a2a2a';
    g.fillRect(0, 0, 1024, 256);
    for (let i = 0; i < 1024; i += 16)
      for (let j = 0; j < 256; j += 16) {
        g.fillStyle = jit(r, (i / 16 + j / 16) % 7 === 0 ? '#c8a24a' : '#8a3430', 0.1, 4);
        g.fillRect(i + 1, j + 1, 14, 14);
      }
    g.fillStyle = '#f2ece0';
    g.fillRect(240, 40, 544, 176);
    g.strokeStyle = '#2a5a6a';
    g.lineWidth = 12;
    g.strokeRect(246, 46, 532, 164);
    g.fillStyle = '#1a1a1a';
    g.font = 'bold 110px Georgia, serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(nombre, 512, 132);
  });
/** costado de un vagón de metro de acero ondulado (18 m × 3,7 m) */
const COSTADO_NY = () =>
  ctex('costadoNY', 2048, 420, (g, r) => {
    const s = 2048 / 18;
    const vy = (y: number) => (3.1 - y) * s;
    g.fillStyle = '#b6bcc4';
    g.fillRect(0, 0, 2048, 420);
    for (let y = vy(1.05); y < vy(0.05); y += 10) {
      g.fillStyle = 'rgba(255,255,255,0.25)';
      g.fillRect(0, y, 2048, 3);
      g.fillStyle = 'rgba(50,60,70,0.15)';
      g.fillRect(0, y + 5, 2048, 3);
    }
    for (let x = 0; x < 2048; x += 14) {
      g.fillStyle = 'rgba(255,255,255,0.08)';
      g.fillRect(x, vy(3.0), 3, vy(1.1) - vy(3.0));
    }
    g.fillStyle = '#2a2d34';
    g.fillRect(0, vy(0.05), 2048, 420 - vy(0.05));
    const puertas = [2.2, 6.7, 11.3, 15.8];
    const vent = (x0: number, x1: number, y0: number, y1: number) => {
      g.fillStyle = '#1a1d24';
      g.fillRect(x0 * s - 4, vy(y1) - 4, (x1 - x0) * s + 8, vy(y0) - vy(y1) + 8);
      const gr = g.createLinearGradient(0, vy(y1), 0, vy(y0));
      gr.addColorStop(0, '#f6f0dc');
      gr.addColorStop(1, '#c8c0a8');
      g.fillStyle = gr;
      g.fillRect(x0 * s, vy(y1), (x1 - x0) * s, vy(y0) - vy(y1));
      for (let k = 0; k < (x1 - x0) * 1.5; k++)
        if (r() < 0.5) {
          g.fillStyle = 'rgba(40,40,50,0.4)';
          const px = (x0 + U(r, 0.1, x1 - x0 - 0.2)) * s;
          g.beginPath();
          g.ellipse(px, vy(1.65), 12, 16, 0, 0, TAU);
          g.fill();
          g.fillRect(px - 15, vy(1.5), 30, vy(1.15) - vy(1.5));
        }
    };
    const tramos = [[0.3, puertas[0] - 0.8], [puertas[0] + 0.8, puertas[1] - 0.8], [puertas[1] + 0.8, puertas[2] - 0.8], [puertas[2] + 0.8, puertas[3] - 0.8], [puertas[3] + 0.8, 17.7]];
    for (const [a, b] of tramos) vent(a + 0.1, b - 0.1, 1.2, 2.2);
    for (const c of puertas) {
      g.fillStyle = '#c4cad2';
      g.fillRect((c - 0.65) * s, vy(2.0), 1.3 * s, vy(0.05) - vy(2.0));
      g.strokeStyle = '#3a3e46';
      g.lineWidth = 4;
      g.strokeRect((c - 0.65) * s, vy(2.0), 1.3 * s, vy(0.05) - vy(2.0));
      vent(c - 0.5, c - 0.1, 1.3, 1.85);
      vent(c + 0.1, c + 0.5, 1.3, 1.85);
    }
    // franja de color y número
    g.fillStyle = '#e8762a';
    g.fillRect(0, vy(2.55), 2048, 10);
    g.fillStyle = '#1a1a1a';
    g.font = 'bold 26px sans-serif';
    g.fillText('8517', 0.6 * s, vy(2.75));
  });
/** el «zebra board»: rayas negras y blancas verticales (por las dos caras) */
const ZEBRA = () =>
  ctex('zebra', 256, 200, (g) => {
    g.fillStyle = '#f6f6f2';
    g.fillRect(0, 0, 256, 200);
    g.fillStyle = '#121212';
    for (let k = 0; k < 8; k += 2) g.fillRect(k * 32, 0, 32, 200);
    g.strokeStyle = '#121212';
    g.lineWidth = 8;
    g.strokeRect(4, 4, 248, 192);
  });

export function metro(M: Mundo, v: number, noche: boolean) {
  void v;
  void noche;
  const R = M.root;
  const zE = -3.0;
  const yV = -1.15;
  const H = 3.5;
  const sueloA = new THREE.Mesh(new THREE.PlaneGeometry(80, 12).rotateX(-Math.PI / 2), lam('andenNY', () => ({ map: rep(ANDEN('#9a948a', 'ny'), 80 / 4, 12 / 4) })));
  sueloA.position.set(0, 0, zE + 6);
  sueloA.receiveShadow = true;
  R.add(sueloA);
  caja(R, 80, -yV, 0.25, col('#7a766e'), 0, yV, zE + 0.12);
  const tac = new THREE.Mesh(new THREE.PlaneGeometry(80, 0.6).rotateX(-Math.PI / 2), lam('tactilNY', () => ({ map: rep(TACTIL(), 80 / 0.6, 1) })));
  tac.position.set(0, 0.012, zE + 0.3);
  R.add(tac);
  const bajo = new THREE.Mesh(new THREE.PlaneGeometry(80, 6).rotateX(-Math.PI / 2), col('#3a3632'));
  bajo.position.set(0, yV - 0.02, zE - 3);
  R.add(bajo);
  via(R, -4.7, yV, -40, 40);
  // tercer carril con su tapa de madera
  caja(R, 80, 0.12, 0.2, col('#6a6e76'), 0, yV + 0.25, -6.6);
  caja(R, 80, 0.04, 0.4, col('#6a4a2a'), 0, yV + 0.45, -6.6);
  // pared del fondo detrás de la vía: azulejos blancos, franja de mosaico con el nombre y carteles
  const zw = -7.4;
  const az = lam('azulejoNYm', () => ({ map: rep(AZULEJO(), 80 / 1.2, (H - yV) / 1.2) }));
  plano(R, 80, H - yV, az, 0, (H + yV) / 2, zw);
  plano(R, 80, 0.45, lam('mosaicoBorde', () => ({ map: rep(MOSAICO(''), 20, 1) })), 0, 2.55, zw + 0.01);
  for (const x of [-12, 0, 12]) plano(R, 3.2, 0.8, lam('tabla' + x, () => ({ map: MOSAICO('PARK ST') })), x, 1.55, zw + 0.02);
  const anuncio = (x: number, c1: string, c2: string, t: string) => {
    const tex = ctex('anuncioNY' + t, 512, 340, (g) => {
      const gr = g.createLinearGradient(0, 0, 512, 340);
      gr.addColorStop(0, c1);
      gr.addColorStop(1, c2);
      g.fillStyle = gr;
      g.fillRect(0, 0, 512, 340);
      g.fillStyle = '#ffffff';
      g.font = 'bold 70px sans-serif';
      g.textAlign = 'center';
      g.fillText(t, 256, 190);
      g.strokeStyle = '#1a1a1a';
      g.lineWidth = 16;
      g.strokeRect(8, 8, 496, 324);
    });
    plano(R, 2.4, 1.6, lam('anuncioM' + t, () => ({ map: tex })), x, 0.9, zw + 0.03);
  };
  anuncio(-6, '#e84a4a', '#f2b233', 'PIZZA!');
  anuncio(6, '#2a6ad4', '#3ab0a0', 'MUSEUM');
  anuncio(18, '#8a4ad4', '#e84a8a', 'SHOW');
  // pared detrás del andén (detrás de la cámara) y techo con vigas y tubos
  plano(R, 80, H, az, 0, H / 2, 9, Math.PI);
  const techo = new THREE.Mesh(new THREE.PlaneGeometry(80, 17).rotateX(Math.PI / 2), col('#4a4c50'));
  techo.position.set(0, H, 1);
  R.add(techo);
  const acero = col('#2f3a34');
  for (let x = -40; x <= 40; x += 4) caja(R, 0.2, 0.35, 17, acero, x, H - 0.35, 1);
  for (let x = -30; x <= 30; x += 3) {
    const tubo = mesh(new THREE.BoxGeometry(1.4, 0.07, 0.14), glow('#f4fbff'), false);
    tubo.position.set(x, H - 0.55, -1.2);
    R.add(tubo);
    halo(R, x, H - 0.7, -1.2, '#e8f4ff', 3.0, 0.35);
  }
  // columnas de acero en I con franja blanca
  for (const x of [-10.5, -5.5, 5.5, 10.5, 16]) {
    const c = caja(R, 0.3, H, 0.3, acero, x, 0, -1.9);
    c.castShadow = true;
    caja(R, 0.32, 0.25, 0.32, col('#f2f0ea'), x, 1.4, -1.9);
    caja(R, 0.5, 0.14, 0.5, acero, x, 0, -1.9);
  }
  // vagón con la puerta del centro abierta (interior iluminado detrás)
  const zc = -4.7;
  const W = 2.9;
  const G = new THREE.Group();
  G.position.set(0, 0, zc);
  R.add(G);
  const caraM = lam('costadoNYm', () => ({ map: COSTADO_NY() }));
  // el costado en tres trozos alrededor de la puerta abierta (puerta en x 0, ancho 1,3)
  const s = 2048 / 18;
  void s;
  const trozo = (x0: number, x1: number, y0: number, y1: number) => {
    const g = new THREE.PlaneGeometry(x1 - x0, y1 - y0);
    const uv = g.attributes.uv as THREE.BufferAttribute;
    // costado de 18 m de -9 a 9 (u), alto de -0.6 a 3.1 (v)
    for (let i = 0; i < uv.count; i++) {
      const px = i % 2 === 0 ? x0 : x1;
      const py = i < 2 ? y1 : y0;
      uv.setXY(i, (px + 9) / 18, (py + 0.6) / 3.7);
    }
    const m = new THREE.Mesh(g, caraM);
    m.position.set((x0 + x1) / 2, (y0 + y1) / 2, W / 2 + 0.01);
    m.receiveShadow = true;
    G.add(m);
  };
  // la puerta abierta está en la puerta 3 del dibujo (x = 11.3 − 9 = 2.3 en coordenadas del vagón) → movemos el vagón
  G.position.x = -2.3;
  trozo(-9, 2.3 - 0.65, -0.6, 3.1);
  trozo(2.3 + 0.65, 9, -0.6, 3.1);
  trozo(2.3 - 0.65, 2.3 + 0.65, 2.0, 3.1);
  trozo(2.3 - 0.65, 2.3 + 0.65, -0.6, 0.05);
  // cuerpo (sin cara delantera: la tapan los trozos)
  const acNY = col('#b6bcc4');
  caja(G, 18, 0.3, W, acNY, 0, 3.0, 0);
  caja(G, 18, 3.7, 0.1, acNY, 0, -0.6, -W / 2 + 0.05);
  for (const sx of [-1, 1]) caja(G, 0.1, 3.7, W, acNY, sx * 9, -0.6, 0);
  // interior iluminado: suelo, asientos, barras y luz
  caja(G, 17.8, 0.05, W - 0.2, col('#8a7a6a'), 0, 0.0, 0);
  const crema = glow('#e8e0c8');
  const fondoI = new THREE.Mesh(new THREE.PlaneGeometry(17.8, 2.9), lam('interiorNY', () => ({ color: '#d8d2c0' })));
  fondoI.position.set(0, 1.5, -W / 2 + 0.12);
  G.add(fondoI);
  const techoI = new THREE.Mesh(new THREE.PlaneGeometry(17.8, W - 0.2).rotateX(Math.PI / 2), crema);
  techoI.position.set(0, 2.95, 0);
  G.add(techoI);
  caja(G, 6, 0.45, 0.5, col('#3a6ab0'), 2.3, 0.0, -W / 2 + 0.4);
  for (const bx of [1.4, 3.2]) cil(G, 0.025, 0.025, 2.9, col('#c8ccd2'), bx, 1.45, -0.3, 8, false);
  halo(G, 2.3, 2.2, 0.6, '#fff4d8', 2.6, 0.5);
  // el «zebra board» colgado del techo, a la derecha de la puerta
  const ZX = 1.6;
  const zb = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.47), new THREE.MeshBasicMaterial({ map: ZEBRA(), side: THREE.DoubleSide, color: '#e8e8e8' }));
  zb.position.set(ZX, 2.45, zE + 0.35);
  R.add(zb);
  for (const sx of [-1, 1]) barra(R, P(ZX + sx * 0.25, 2.68, zE + 0.35), P(ZX + sx * 0.25, H - 0.35, zE + 0.35), 0.012, col('#3a3e46'));
  halo(R, ZX, 2.45, zE + 0.6, '#ffffff', 1.2, 0.25);
  // bancos de madera, papelera y cartel colgante
  for (const bx of [-7.8, 8.2]) {
    caja(R, 2.4, 0.06, 0.45, col('#8a5a32'), bx, 0.45, 0.6);
    caja(R, 2.4, 0.4, 0.06, col('#8a5a32'), bx, 0.55, 0.38);
    for (const s2 of [-1, 1]) caja(R, 0.06, 0.45, 0.4, col('#3a3e46'), bx + s2 * 1.0, 0, 0.6);
  }
  cil(R, 0.28, 0.25, 0.9, col('#3a4a3a'), -4.0, 0.45, 0.9, 14);
  const cartel = ctex('cartelNY', 1024, 200, (g) => {
    g.fillStyle = '#111111';
    g.fillRect(0, 0, 1024, 200);
    g.fillStyle = '#ffffff';
    g.font = 'bold 90px Helvetica, Arial, sans-serif';
    g.textBaseline = 'middle';
    g.fillText('Downtown', 160, 104);
    g.fillStyle = '#e8762a';
    g.beginPath();
    g.arc(85, 100, 55, 0, TAU);
    g.fill();
    g.fillStyle = '#ffffff';
    g.font = 'bold 76px Helvetica, Arial, sans-serif';
    g.textAlign = 'center';
    g.fillText('F', 85, 104);
  });
  plano(R, 2.6, 0.5, new THREE.MeshBasicMaterial({ map: cartel, side: THREE.DoubleSide }), -3.6, 2.75, -0.8);
  for (const sx of [-1, 1]) barra(R, P(-3.6 + sx * 1.1, 3.0, -0.8), P(-3.6 + sx * 1.1, H - 0.35, -0.8), 0.012, col('#3a3e46'));
  for (const o of R.children) if ((o as THREE.Mesh).isMesh && (o as THREE.Mesh).geometry.type === 'PlaneGeometry') o.castShadow = false;
}

// ------------------------------------------------------------------------------------------------ cabina
const CONSOLA = () =>
  ctex('consolaJP3', 1024, 320, (g) => {
    g.fillStyle = '#3a4250';
    g.fillRect(0, 0, 1024, 320);
    g.fillStyle = '#2a303a';
    g.fillRect(12, 12, 1000, 296);
    const dial = (cx: number, cy: number, rad: number, max: number, val: number, rojo: boolean) => {
      g.fillStyle = '#111317';
      g.beginPath();
      g.arc(cx, cy, rad + 8, 0, TAU);
      g.fill();
      g.fillStyle = '#f6f4ee';
      g.beginPath();
      g.arc(cx, cy, rad, 0, TAU);
      g.fill();
      g.strokeStyle = '#1a1a1a';
      g.fillStyle = '#1a1a1a';
      g.font = `bold ${Math.round(rad * 0.2)}px sans-serif`;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      for (let k = 0; k <= 12; k++) {
        const a = Math.PI * 0.75 + (k / 12) * Math.PI * 1.5;
        g.lineWidth = k % 2 ? 2 : 4;
        g.beginPath();
        g.moveTo(cx + Math.cos(a) * rad * 0.82, cy + Math.sin(a) * rad * 0.82);
        g.lineTo(cx + Math.cos(a) * rad * 0.95, cy + Math.sin(a) * rad * 0.95);
        g.stroke();
        if (k % 2 === 0) g.fillText(String(Math.round((k / 12) * max)), cx + Math.cos(a) * rad * 0.64, cy + Math.sin(a) * rad * 0.64);
      }
      if (rojo) {
        g.strokeStyle = '#d42a2a';
        g.lineWidth = 7;
        g.beginPath();
        g.arc(cx, cy, rad * 0.9, Math.PI * 0.75 + Math.PI * 1.5 * 0.83, Math.PI * 2.25);
        g.stroke();
      }
      const a = Math.PI * 0.75 + (val / max) * Math.PI * 1.5;
      g.strokeStyle = '#e83a1a';
      g.lineWidth = 6;
      g.beginPath();
      g.moveTo(cx, cy);
      g.lineTo(cx + Math.cos(a) * rad * 0.8, cy + Math.sin(a) * rad * 0.8);
      g.stroke();
      g.fillStyle = '#1a1a1a';
      g.beginPath();
      g.arc(cx, cy, rad * 0.1, 0, TAU);
      g.fill();
    };
    dial(770, 160, 130, 120, 72, true);
    dial(950, 140, 62, 10, 5, false);
    g.fillStyle = '#0a1a2a';
    g.fillRect(60, 36, 260, 170);
    g.fillStyle = '#3aff7a';
    for (let k = 0; k < 4; k++) g.fillRect(78, 54 + k * 34, 40 + ((k * 53) % 170), 18);
    g.fillStyle = '#ffb02a';
    g.font = 'bold 30px sans-serif';
    g.textAlign = 'left';
    g.fillText('ATS  OK', 80, 190);
    const bc = ['#e83a3a', '#3ab06a', '#f2b233', '#2a6ad4'];
    for (let k = 0; k < 6; k++) {
      g.fillStyle = bc[k % 4];
      g.beginPath();
      g.arc(380 + (k % 2) * 70, 70 + Math.floor(k / 2) * 80, 22, 0, TAU);
      g.fill();
    }
    for (let k = 0; k < 7; k++) {
      g.fillStyle = '#c8ccd2';
      g.fillRect(60 + k * 60, 262, 40, 24);
    }
  });
/** esfera del reloj de bolsillo */
const RELOJ = () =>
  ctex('relojBolsillo', 256, 256, (g) => {
    g.fillStyle = '#fbf8f0';
    g.beginPath();
    g.arc(128, 128, 120, 0, TAU);
    g.fill();
    g.fillStyle = '#1a1a1a';
    g.font = 'bold 30px Georgia, serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    for (let k = 1; k <= 12; k++) {
      const a = (k / 12) * TAU - Math.PI / 2;
      g.fillText(String(k), 128 + Math.cos(a) * 92, 128 + Math.sin(a) * 92);
    }
    g.strokeStyle = '#1a1a1a';
    g.lineWidth = 7;
    g.beginPath();
    g.moveTo(128, 128);
    g.lineTo(128 + 50 * Math.cos(-1.2), 128 + 50 * Math.sin(-1.2));
    g.moveTo(128, 128);
    g.lineTo(128 + 80 * Math.cos(0.2), 128 + 80 * Math.sin(0.2));
    g.stroke();
    g.strokeStyle = '#d42a2a';
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(128, 128);
    g.lineTo(128 + 95 * Math.cos(2.1), 128 + 95 * Math.sin(2.1));
    g.stroke();
  });
const HORARIO = () =>
  ctex('horarioJP', 256, 360, (g) => {
    g.fillStyle = '#fbfaf4';
    g.fillRect(0, 0, 256, 360);
    g.fillStyle = '#1a1a1a';
    g.font = `bold 30px ${JP}`;
    g.fillText('運転時刻表', 40, 42);
    g.font = 'bold 26px monospace';
    const filas = [['さくら', '8:15'], ['もみじ', '8:18'], ['ひかり', '8:22'], ['みなと', '8:27'], ['やまて', '8:31']];
    filas.forEach(([e, h], i) => {
      g.font = `24px ${JP}`;
      g.fillText(e, 24, 100 + i * 52);
      g.font = 'bold 26px monospace';
      g.fillText(h, 160, 100 + i * 52);
      g.fillStyle = '#9a9a9a';
      g.fillRect(16, 114 + i * 52, 224, 2);
      g.fillStyle = '#1a1a1a';
    });
  });

/** campo japonés junto a la vía: arrozales, casas con tejado, colinas y una montaña nevada al fondo */
function campoJP(R: THREE.Object3D, y: number, noche: boolean) {
  const suelo = new THREE.Mesh(new THREE.PlaneGeometry(1400, 1400).rotateX(-Math.PI / 2), lam('campoJP', () => ({ map: rep(grassHD(), 140, 140), color: noche ? '#6a7a6a' : '#cfe0a8' })));
  suelo.position.set(300, y - 0.05, 0);
  suelo.receiveShadow = true;
  R.add(suelo);
  // arrozales (agua verde que refleja el cielo) a los lados
  for (let k = 0; k < 18; k++) {
    const x = 40 + (k % 9) * 34;
    const z = (k < 9 ? 1 : -1) * (14 + hh(k, 4) * 10);
    const p = new THREE.Mesh(new THREE.PlaneGeometry(28, 16).rotateX(-Math.PI / 2), col(hh(k, 5) < 0.5 ? '#8ab86a' : '#9ac0a8'));
    p.position.set(x, y, z);
    R.add(p);
  }
  // casas bajas con tejado de tejas grises/azules
  for (let k = 0; k < 16; k++) {
    const x = 30 + k * 22 + hh(k, 7) * 8;
    const z = (k % 2 ? 1 : -1) * (26 + hh(k, 8) * 30);
    const w = 6 + hh(k, 9) * 4;
    const d = 5 + hh(k, 10) * 3;
    caja(R, w, 3.2, d, col(['#e8e0d0', '#d8d0c0', '#c8b8a0'][k % 3]), x, y, z);
    const tej = mesh(new THREE.ConeGeometry(Math.max(w, d) * 0.78, 1.8, 4).rotateY(Math.PI / 4), col(k % 2 ? '#3a4a6a' : '#4a4a52'));
    tej.scale.set(w / Math.max(w, d), 1, d / Math.max(w, d));
    tej.position.set(x, y + 4.1, z);
    R.add(tej);
    if (noche) halo(R, x, y + 1.6, z + d / 2 + 0.3, '#ffd890', 2.4, 0.5);
  }
  // colinas verdes y la montaña con nieve
  const verde = lam('colinaJP', () => ({ map: rep(grassHD(), 30, 10), color: noche ? '#4a5a52' : '#a8c890' }));
  for (let k = 0; k < 10; k++) {
    const h = mesh(new THREE.SphereGeometry(1, 28, 12, 0, TAU, 0, Math.PI / 2), verde, false);
    h.position.set(260 + hh(k, 11) * 200, y - 2, (k - 5) * 120 + hh(k, 12) * 40);
    h.scale.set(110 + hh(k, 13) * 60, 22 + hh(k, 14) * 28, 70);
    R.add(h);
  }
  const monte = mesh(new THREE.ConeGeometry(260, 230, 40), col(noche ? '#3a4a6a' : '#6a82a8'), false);
  monte.position.set(820, y + 110, -120);
  R.add(monte);
  const nieve = mesh(new THREE.ConeGeometry(96, 85, 40), col(noche ? '#c8d4e8' : '#f6f8fc'), false);
  nieve.position.set(820, y + 183, -120);
  R.add(nieve);
}

/** señal luminosa al lado de la vía (luz verde encendida) */
function senal(R: THREE.Object3D, x: number, z: number, y: number, noche: boolean) {
  caja(R, 0.18, 4.2, 0.18, col('#6a6e78'), x, y, z);
  const cab = caja(R, 0.7, 1.6, 0.4, col('#1a1c20'), x, y + 3.6, z);
  cab.rotation.y = 0;
  const visera = col('#121316');
  const luces = ['#2a1a1a', '#2a2a1a', '#3aff7a'];
  luces.forEach((c, i) => {
    const l = new THREE.Mesh(new THREE.CircleGeometry(0.17, 16), i === 2 ? glow(c) : col(c));
    l.position.set(x - 0.36, y + 4.85 - i * 0.48, z);
    l.rotation.y = -Math.PI / 2;
    R.add(l);
    caja(R, 0.16, 0.06, 0.4, visera, x - 0.42, y + 5.02 - i * 0.48, z);
  });
  halo(R, x - 0.6, y + 3.89, z, '#6aff9a', 3.2, noche ? 0.9 : 0.6);
  // placa del número de la señal
  caja(R, 0.04, 0.4, 0.3, col('#f4f4f0'), x - 0.37, y + 2.6, z);
}

export function cabina(M: Mundo, v: number, noche: boolean) {
  const R = M.root;
  const vapor = v % 2 === 1;
  const yV = -1.25; // nivel del carril: la cabina va alta sobre la vía
  // exterior: la vía hacia delante (+x), otra vía al lado, catenaria o postes de telégrafo, campo y montaña
  via(R, 0, yV, -40, 600);
  via(R, -4.4, yV, -40, 600);
  campoJP(R, yV - 0.2, noche);
  if (!vapor) {
    catenaria(R, -2.2, [0, -4.4], yV, 20, 580, 45);
    // la señal a la derecha de la vía (se ve por el parabrisas, a la derecha del maquinista)
    senal(R, 24, 3.6, yV, noche);
    senal(R, 190, 3.6, yV, noche);
  } else {
    // postes de telégrafo y la señal de brazo (semáforo) con su farol verde, a la derecha de la vía
    for (let x = 10; x <= 580; x += 38) {
      caja(R, 0.2, 6, 0.2, col('#4a3a2a'), x, yV, -3.2);
      caja(R, 1.4, 0.12, 0.12, col('#4a3a2a'), x, yV + 5.4, -3.2);
    }
    barra(R, P(10, yV + 5.5, -3.2), P(580, yV + 5.5, -3.2), 0.015, col('#1a1a1a'));
    const sx = 26;
    caja(R, 0.22, 6, 0.22, col('#3a3a40'), sx, yV, 2.4);
    const brazo = mesh(new THREE.BoxGeometry(0.1, 0.3, 1.5), col('#c82626'));
    brazo.position.set(sx - 0.15, yV + 5.3, 1.75);
    brazo.rotation.x = 0.6;
    R.add(brazo);
    const raya = mesh(new THREE.BoxGeometry(0.11, 0.31, 0.25), col('#f4f4f0'), false);
    raya.position.set(sx - 0.15, yV + 5.55, 1.4);
    raya.rotation.x = 0.6;
    R.add(raya);
    const farol = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), glow('#7aff9a'));
    farol.position.set(sx - 0.3, yV + 4.9, 2.4);
    R.add(farol);
    halo(R, sx - 0.4, yV + 4.9, 2.4, '#7aff9a', 2.6, 0.9);
  }
  // ---- la cabina: suelo, pared lateral (al fondo, z −1,5) con ventanilla, pared trasera y techo; sin pared cercana
  const X0 = -2.2;
  const X1 = 1.7;
  const ZB = -1.5;
  const HC = 2.45;
  const interior = vapor ? col('#3a3430') : col('#c8ccd0');
  const interior2 = vapor ? col('#2a2622') : col('#a8b0b8');
  caja(R, X1 - X0, 0.08, 3.0, vapor ? col('#4a3e34') : col('#5a606a'), (X0 + X1) / 2, -0.08, 0);
  // pared lateral del fondo con ventanilla (dos trozos y dintel)
  const ventA = 0.1;
  const ventB = 1.3;
  caja(R, ventA - X0, HC, 0.08, interior, (X0 + ventA) / 2, 0, ZB);
  caja(R, X1 - ventB, HC, 0.08, interior, (ventB + X1) / 2, 0, ZB);
  caja(R, ventB - ventA, 1.15, 0.08, interior, (ventA + ventB) / 2, 0, ZB);
  caja(R, ventB - ventA, HC - 2.1, 0.08, interior, (ventA + ventB) / 2, 2.1, ZB);
  caja(R, X1 - X0, 0.08, 0.14, interior2, (X0 + X1) / 2, 1.15, ZB + 0.05);
  // pared trasera con puerta
  caja(R, 0.08, HC, 3.0, interior, X0, 0, 0);
  caja(R, 0.04, 1.95, 0.8, interior2, X0 + 0.05, 0, -0.3);
  const techoC = caja(R, X1 - X0 + 0.1, 0.1, 3.1, interior2, (X0 + X1) / 2, HC, 0);
  techoC.castShadow = false;
  caja(R, X1 - X0 + 0.2, -yV - 0.1, 3.0, col('#2a2d34'), (X0 + X1) / 2, yV + 0.02, 0);
  caja(R, 20, HC - yV, 3.0, vapor ? col('#1e1e22') : col('#c4c9d1'), X0 - 10.1, yV, 0);
  if (!vapor) {
    // parabrisas: marco con pilares; cristal casi invisible con un reflejo
    const marco = col('#2a2d34');
    caja(R, 0.12, 0.12, 3.0, marco, X1, 1.12, 0);
    caja(R, 0.12, 0.2, 3.0, marco, X1, HC - 0.2, 0);
    for (const z of [-1.45, 1.45]) caja(R, 0.12, HC - 1.12, 0.1, marco, X1, 1.12, z);
    const cristal = new THREE.Mesh(new THREE.PlaneGeometry(2.9, HC - 1.3), new THREE.MeshBasicMaterial({ color: '#cfe4ff', transparent: true, opacity: 0.06, depthWrite: false }));
    cristal.position.set(X1, (HC + 1.12) / 2, 0);
    cristal.rotation.y = -Math.PI / 2;
    R.add(cristal);
    // limpiaparabrisas
    barra(R, P(X1 - 0.02, 1.25, 0.6), P(X1 - 0.02, 1.95, 0.25), 0.015, col('#1a1a1a'));
    // consola inclinada con el velocímetro, pantallas y botones
    caja(R, 0.7, 0.9, 3.0, col('#4a525e'), X1 - 0.35, 0, 0);
    caja(R, 0.14, 0.38, 3.0, col('#4a525e'), X1 - 0.07, 0.9, 0);
    const gt = new THREE.PlaneGeometry(2.4, 0.75);
    gt.rotateX(-Math.PI / 2);
    gt.rotateY(-Math.PI / 2);
    gt.rotateZ(0.5);
    const tapa = new THREE.Mesh(gt, lam('consolaM3', () => ({ map: CONSOLA() })));
    tapa.position.set(X1 - 0.38, 1.08, 0.1);
    tapa.receiveShadow = true;
    R.add(tapa);
    // manetas: tracción (T) y freno
    const neg = col('#1a1a1e');
    barra(R, P(X1 - 0.55, 1.05, 0.85), P(X1 - 0.75, 1.3, 0.85), 0.03, neg);
    caja(R, 0.08, 0.06, 0.34, col('#d42a2a'), X1 - 0.75, 1.28, 0.85);
    barra(R, P(X1 - 0.55, 1.05, -0.95), P(X1 - 0.7, 1.32, -0.95), 0.03, neg);
    // reloj de bolsillo en su soporte y el horario, de cara al maquinista
    const ojo = P(-0.2, 1.65, 0.3);
    const mira = (o: THREE.Object3D, x: number, y: number, z: number, adelante = 0) => {
      o.position.set(x, y, z);
      const d = new THREE.Vector3().subVectors(ojo, o.position).normalize();
      o.position.addScaledVector(d, adelante);
      o.lookAt(ojo);
      R.add(o);
    };
    caja(R, 0.05, 0.3, 0.26, col('#2a2d34'), X1 - 0.5, 1.05, 0.42);
    mira(mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.03, 24).rotateX(Math.PI / 2), col('#d0d4da')), X1 - 0.55, 1.36, 0.42);
    mira(new THREE.Mesh(new THREE.CircleGeometry(0.095, 24), new THREE.MeshBasicMaterial({ map: RELOJ(), color: '#eeeeee' })), X1 - 0.55, 1.36, 0.42, 0.02);
    const aroR = mesh(new THREE.TorusGeometry(0.03, 0.008, 6, 12), col('#d0d4da'), false);
    aroR.position.set(X1 - 0.55, 1.49, 0.42);
    R.add(aroR);
    caja(R, 0.04, 0.32, 0.26, col('#2a2d34'), X1 - 0.5, 1.05, 1.05);
    mira(new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.31), new THREE.MeshBasicMaterial({ map: HORARIO(), color: '#e8e8e8' })), X1 - 0.53, 1.36, 1.05, 0.01);
    // luz del techo
    const luz = mesh(new THREE.BoxGeometry(1.2, 0.04, 0.3), glow('#f4f8ff'), false);
    luz.position.set(-0.6, HC - 0.03, 0);
    R.add(luz);
    halo(R, -0.6, HC - 0.3, 0.2, '#eef6ff', 2.6, noche ? 0.6 : 0.25);
    // asiento del maquinista
    caja(R, 0.5, 0.08, 0.5, col('#2a4a7a'), 0.4, 0.62, 0.9);
    caja(R, 0.06, 0.62, 0.06, col('#6a6e78'), 0.4, 0, 0.9);
    caja(R, 0.08, 0.6, 0.5, col('#2a4a7a'), 0.12, 0.66, 0.9);
  } else {
    // frente de la caldera: tapa redonda de hierro, puerta del hogar con el fuego, manómetros y tubos de latón
    const hierro = col('#22201e');
    const laton = col('#c89a3a');
    const tapa = mesh(new THREE.CylinderGeometry(1.15, 1.15, 0.3, 32).rotateZ(Math.PI / 2), hierro);
    tapa.position.set(X1 - 0.1, 1.45, 0);
    R.add(tapa);
    caja(R, 0.3, 1.0, 2.6, hierro, X1 - 0.1, 0, 0);
    const puerta = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.42), glow('#ff8a2a'));
    puerta.position.set(X1 - 0.27, 0.82, 0);
    puerta.rotation.y = -Math.PI / 2;
    R.add(puerta);
    caja(R, 0.06, 0.06, 0.72, laton, X1 - 0.28, 1.04, 0);
    caja(R, 0.06, 0.06, 0.72, laton, X1 - 0.28, 0.58, 0);
    halo(R, X1 - 0.45, 0.82, 0, '#ff9a3a', 1.8, 0.85);
    halo(R, X1 - 1.2, 0.9, 0.4, '#ff8a3a', 3.2, 0.18);
    for (const [gz, gy] of [[-0.45, 2.15], [0.45, 2.15]] as const) {
      const g0 = mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.08, 20).rotateZ(Math.PI / 2), laton);
      g0.position.set(X1 - 0.3, gy, gz);
      R.add(g0);
      const cara = new THREE.Mesh(new THREE.CircleGeometry(0.14, 20), new THREE.MeshBasicMaterial({ map: RELOJ(), color: '#d8d0b8' }));
      cara.position.set(X1 - 0.35, gy, gz);
      cara.rotation.y = -Math.PI / 2;
      R.add(cara);
    }
    // nivel de agua (tubos de vidrio) y tuberías
    for (const z of [-0.85, 0.85]) {
      caja(R, 0.06, 0.6, 0.06, laton, X1 - 0.32, 1.2, z);
      const agua = mesh(new THREE.BoxGeometry(0.03, 0.3, 0.03), glow('#9ac8e8'), false);
      agua.position.set(X1 - 0.36, 1.45, z);
      R.add(agua);
    }
    barra(R, P(X1 - 0.3, 2.45, -1.2), P(X1 - 0.3, 1.8, -1.2), 0.04, laton);
    barra(R, P(X1 - 0.3, 1.8, -1.2), P(X1 - 0.3, 1.8, 1.2), 0.04, laton);
    // regulador (palanca larga)
    barra(R, P(X1 - 0.3, 1.85, 0.2), P(X1 - 0.9, 1.6, 0.75), 0.035, hierro);
    // ventanillas redondas a los lados de la caldera (el exterior se ve por ellas)
    const marco = laton;
    for (const z of [-1.05, 1.05]) {
      const aro = mesh(new THREE.TorusGeometry(0.28, 0.04, 8, 20).rotateY(Math.PI / 2), marco);
      aro.position.set(X1 + 0.05, 2.0, z);
      R.add(aro);
    }
    // pared frontal con los dos huecos redondos
    const sh = new THREE.Shape();
    sh.moveTo(-1.5, 0);
    sh.lineTo(1.5, 0);
    sh.lineTo(1.5, HC);
    sh.lineTo(-1.5, HC);
    sh.lineTo(-1.5, 0);
    for (const z of [-1.05, 1.05]) {
      const h = new THREE.Path();
      h.absarc(z, 2.0, 0.26, 0, TAU, true);
      sh.holes.push(h);
    }
    const gf = new THREE.ShapeGeometry(sh, 24);
    gf.rotateY(-Math.PI / 2);
    const frontal = new THREE.Mesh(gf, interior);
    frontal.position.set(X1 + 0.08, 0, 0);
    frontal.receiveShadow = true;
    R.add(frontal);
    // farol de aceite colgado y su luz cálida
    const farol = mesh(new THREE.SphereGeometry(0.08, 10, 8), glow('#ffcf70'), false);
    farol.position.set(-1.1, 2.05, -1.3);
    R.add(farol);
    halo(R, -1.1, 2.05, -1.2, '#ffb85a', 2.2, 0.8);
    // el ténder con el carbón detrás (por la puerta trasera abierta)
    for (let k = 0; k < 40; k++) {
      const p = mesh(new THREE.DodecahedronGeometry(0.12 + hh(k, 3) * 0.1), col('#141414', true));
      p.position.set(X0 - 0.4 - hh(k, 4) * 1.2, 0.9 + hh(k, 5) * 0.5, -1.2 + hh(k, 6) * 2.4);
      R.add(p);
    }
    caja(R, 1.8, 1.0, 3.0, col('#1e1e22'), X0 - 1.0, 0, 0);
    // pala apoyada
    barra(R, P(-1.6, 0.05, 1.1), P(-1.2, 1.3, 1.25), 0.025, col('#6a4a2a'));
    caja(R, 0.3, 0.02, 0.25, col('#3a3a3e'), -1.62, 0.0, 1.08);
    // vapor y humo saliendo por delante
    const humo = new THREE.MeshLambertMaterial({ color: noche ? '#8a8e9a' : '#e8e8ec', transparent: true, opacity: 0.75 });
    for (let k = 0; k < 9; k++) {
      const p = mesh(new THREE.SphereGeometry(0.8 + k * 0.35, 12, 8), humo, false);
      p.position.set(6 - k * 1.4, 3.6 + k * 0.5, -0.4 + Math.sin(k) * 0.6);
      R.add(p);
    }
  }
}

// ------------------------------------------------------------------------------------------------ rellano (puerta de casa)
/** rellano de un bloque de pisos: la puerta de casa con su cerradura y la llave puesta, felpudo, maceta, número,
 *  aplique encendido y el interruptor. Para «cerrar la puerta y no acordarte de si la cerraste». */
export function portal(M: Mundo, v: number, noche: boolean) {
  void v;
  const R = M.root;
  const zb = -2.2;
  const W = 14;
  const H = 2.9;
  const suelo = new THREE.Mesh(new THREE.PlaneGeometry(W, 12).rotateX(-Math.PI / 2), lam('sueloPortal', () => ({ map: rep(ANDEN('#c8b8a0', 'portal'), W / 2, 12 / 2) })));
  suelo.position.set(0, 0, zb + 6);
  suelo.receiveShadow = true;
  R.add(suelo);
  const pared = lam('paredPortal', () => ({ color: '#e8dcc8' }));
  plano(R, W, H, pared, 0, H / 2, zb);
  plano(R, 12, H, pared, -W / 2, H / 2, zb + 6, Math.PI / 2);
  plano(R, 12, H, pared, W / 2, H / 2, zb + 6, -Math.PI / 2);
  caja(R, W, 0.12, 0.03, col('#8a6a4a'), 0, 0, zb + 0.015);
  const techo = new THREE.Mesh(new THREE.PlaneGeometry(W, 12).rotateX(Math.PI / 2), col('#f2ece0'));
  techo.position.set(0, H, zb + 6);
  R.add(techo);
  // puerta de casa (azul oscuro) con marco, manilla, cerradura y la llave puesta
  const PX = -0.9;
  for (const [w, h, x, y] of [[1.3, 0.1, PX, 2.15], [0.1, 2.15, PX - 0.6, 0], [0.1, 2.15, PX + 0.6, 0]] as const) caja(R, w, h, 0.08, col('#f4f0e6'), x, y, zb + 0.04);
  caja(R, 1.1, 2.12, 0.06, col('#2a4a7a'), PX, 0.02, zb + 0.03);
  for (const py of [0.25, 1.2]) caja(R, 0.8, 0.75, 0.02, col('#34588c'), PX, py, zb + 0.07);
  const plata = col('#d0d4da');
  caja(R, 0.05, 0.22, 0.03, plata, PX + 0.42, 0.95, zb + 0.08);
  const manilla = mesh(new THREE.BoxGeometry(0.16, 0.03, 0.03), plata);
  manilla.position.set(PX + 0.36, 1.02, zb + 0.13);
  R.add(manilla);
  const bombin = mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.04, 14).rotateX(Math.PI / 2), col('#c8a24a'));
  bombin.position.set(PX + 0.42, 1.2, zb + 0.1);
  R.add(bombin);
  const llave = mesh(new THREE.BoxGeometry(0.02, 0.07, 0.06), col('#c8a24a'));
  llave.position.set(PX + 0.42, 1.2, zb + 0.15);
  R.add(llave);
  const anilla = mesh(new THREE.TorusGeometry(0.035, 0.008, 6, 14), plata, false);
  anilla.position.set(PX + 0.42, 1.13, zb + 0.18);
  R.add(anilla);
  // mirilla, número y timbre
  const mir = mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.02, 10).rotateX(Math.PI / 2), plata, false);
  mir.position.set(PX, 1.6, zb + 0.08);
  R.add(mir);
  const num = ctex('numPuerta', 256, 128, (g) => {
    g.fillStyle = '#c8a24a';
    g.fillRect(0, 0, 256, 128);
    g.fillStyle = '#1a1a1a';
    g.font = 'bold 96px Georgia, serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText('12', 128, 68);
  });
  plano(R, 0.26, 0.13, lam('numPuertaM', () => ({ map: num })), PX, 1.85, zb + 0.075);
  caja(R, 0.08, 0.12, 0.03, col('#f4f4f0'), PX + 0.85, 1.25, zb + 0.015);
  // felpudo, maceta con planta, paragüero y aplique
  const felp = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.6).rotateX(-Math.PI / 2), col('#8a5a2a'));
  felp.position.set(PX, 0.012, zb + 0.5);
  R.add(felp);
  cil(R, 0.2, 0.15, 0.4, col('#c8643a'), PX - 1.35, 0.2, zb + 0.3, 14);
  for (let k = 0; k < 7; k++) {
    const h = mesh(new THREE.SphereGeometry(0.16, 8, 6), col(k % 2 ? '#3a8a4a' : '#4a9a3a'), false);
    h.position.set(PX - 1.35 + Math.cos(k) * 0.12, 0.6 + (k % 3) * 0.14, zb + 0.3 + Math.sin(k) * 0.1);
    R.add(h);
  }
  cil(R, 0.13, 0.13, 0.55, col('#3a3e46'), PX - 2.0, 0.275, zb + 0.25, 14);
  barra(R, P(PX - 2.0, 0.3, zb + 0.25), P(PX - 1.95, 0.95, zb + 0.2), 0.02, col('#d42a2a'));
  const ap = mesh(new THREE.SphereGeometry(0.12, 12, 8), glow('#fff0c8'), false);
  ap.position.set(PX + 1.0, 2.2, zb + 0.15);
  R.add(ap);
  halo(R, PX + 1.0, 2.15, zb + 0.3, '#ffe4a8', 2.6, noche ? 0.8 : 0.45);
  // otras puertas del pasillo a los lados
  for (const x of [-5.2, 3.6]) {
    caja(R, 1.1, 2.12, 0.06, col('#6a4a2a'), x, 0.02, zb + 0.03);
    caja(R, 1.3, 0.1, 0.08, col('#f4f0e6'), x, 2.15, zb + 0.04);
  }
  for (const o of R.children) if ((o as THREE.Mesh).isMesh && (o as THREE.Mesh).geometry.type === 'PlaneGeometry') o.castShadow = false;
}
