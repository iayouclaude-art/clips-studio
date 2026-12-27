// Los lugares del vídeo del columpio que no se mueve (27-12-2026): la sala victoriana que es una caja gigante y da vueltas alrededor del
// columpio, con el taller donde la mueven dos obreros; el paseo marítimo de Atlantic City, los dos trenes y la Oktoberfest de noche.
// Lo que se ve de cerca está esculpido (herramientas/figuras_columpio.py y figuras_columpio2.py).
import * as THREE from 'three';
import { NOINK } from '../skill/ink';
import { ctex } from '../skill/paint';
import type { Outfit } from '../skill/toon';
import { crearPersonaje, type Rasgos } from '../reparto';
import { E, G as GOLPE, di, fin } from '../../videos/columpio/tiempos';
import { escultura, lamina, ponerEscultura, recorte, type OpcEscultura } from '../esculturas';
import type { Mundo } from './base';
import { caja, col, glow, halo, hh, lam, mesh, rayo } from './kit';
import { suave, uno } from './londres';
import { gaviotas, gestosDe, mar } from './roca';
import { cuadro } from './rico';
import { polvillo } from './sumo';
import { gentio, type Sitio } from './gentio';

const PI = Math.PI;
type P3 = [number, number, number];
const MAD: OpcEscultura = { luz: 0.46, brillo: '#5a4030', pulido: 20 };
const ORO: OpcEscultura = { luz: 0.52, propia: 0.05, brillo: '#ffe0a0', pulido: 46 };
const TELA: OpcEscultura = { luz: 0.5 };
const ACERO: OpcEscultura = { luz: 0.5, brillo: '#c8d0dc', pulido: 44 };

// ================================================================================================ la sala que da vueltas
/** altura del eje sobre el suelo de la sala, fondo y boca de la sala, radio de la llanta y suelo del taller */
export const EJE = 2.5, ZF = -2.9, ZB = 1.5, RA = 3.86, BAJO = -2.3;

/** paredes, techo, suelo y muebles, en metros de la sala (el suelo es y = 0); `T` = tinte de la versión de la bruja */
function salon(I: THREE.Object3D, bruja: boolean) {
  const T = (o: OpcEscultura, t: string): OpcEscultura => (bruja ? { ...o, tinte: t } : o);
  const L = ZB - ZF;
  const papel = T({ luz: 0.55 }, '#c08cff');
  lamina(I, 'empapelado', [-2.5, 2.5], [0, 5], 1, 1, (u, v) => [u, v, ZF], papel);
  lamina(I, 'empapelado', [0, L], [0, 5], 1, 1, (u, v) => [-2.5, v, ZB - u], papel);
  lamina(I, 'empapelado', [0, L], [0, 5], 1, 1, (u, v) => [2.5, v, ZF + u], papel);
  lamina(I, 'techoc', [-2.5, 2.5], [-1.4, 3.0], 1, 1, (u, v) => [u, 5, v - 1.5], T({ luz: 0.6 }, '#d0b0ff'));
  lamina(I, 'parquet', [-2.5, 2.5], [0, L], 1, 1, (u, v) => [u, 0, ZB - v], { luz: 0.5, brillo: '#6a4a30', pulido: 26 });
  lamina(I, 'alfombrac', [-1.82, 1.82], [-1.52, 1.52], 1, 1, (u, v) => [u, 0.014, -1.05 - v], T({ luz: 0.5 }, '#a0ff9c'));
  // esquinas y boca: molduras gordas que tapan las juntas
  const nogal = lam('nogalC', () => ({ color: '#6a3a20' })), oro = lam('oroC', () => ({ color: '#e2ac3c' }));
  for (const s of [-1, 1]) {
    caja(I, 0.10, 5, 0.10, nogal, s * 2.46, 0, ZF + 0.04);
    caja(I, 0.16, 5.32, 0.16, oro, s * 2.58, -0.16, ZB + 0.03);
    caja(I, 5.0, 0.16, 0.16, oro, 0, s > 0 ? 5.0 : -0.16, ZB + 0.03);
  }
  // los muebles: todos con sus tornillos
  ponerEscultura(I, 'pianov', -1.56, 0, -2.46, 1, 0, { luz: 0.5, brillo: '#a06a48', pulido: 40 });
  ponerEscultura(I, 'ventanac2', 1.12, 1.02, -2.88, 0.98, 0, { luz: 0.6, propia: 0.06 });
  ponerEscultura(I, 'relojc', 2.06, 0, -2.62, 1.0, 0, MAD);
  ponerEscultura(I, 'cajaf', 0.02, 0, -2.52, 1, 0, ACERO);
  ponerEscultura(I, 'mesav', 1.42, 0, -1.62, 1, 0.3, MAD);
  ponerEscultura(I, 'cocheb', -0.42, 0, -1.62, 0.96, 0.45, { luz: 0.52, brillo: '#c8d0dc', pulido: 40 });
  ponerEscultura(I, 'butacav', -1.86, 0, -1.36, 0.98, 0.7, TELA);
  ponerEscultura(I, 'alce', -0.62, 3.42, -2.86, 0.92, 0, { luz: 0.52 });
  ponerEscultura(I, 'macetac', 2.08, 0, -0.86, 0.78, 0.4, { luz: 0.5 });
  const lampara = ponerEscultura(I, 'lamparac', 0, 5, -1.62, 1.08, 0, { luz: 0.6, propia: 0.16, brillo: '#ffe8b0', pulido: 50 });
  cuadro(I, -1.96, 3.02, ZF + 0.05, 0, 0.62, 0.8, 1);
  cuadro(I, -2.46, 2.9, -1.5, PI / 2, 0.9, 1.1, 3);
  cuadro(I, 2.46, 3.1, -1.75, -PI / 2, 0.8, 1.0, 2);
  return lampara;
}

/** la caja por fuera: tablas, el frente entre la boca y la llanta, y la llanta con sus ocho empuñaduras; el eje es (0, 0) */
function caja94(S: THREE.Object3D) {
  const L = ZB - ZF, o: OpcEscultura = { luz: 0.48, brillo: '#4a3626', pulido: 16, sombra: true }, q = 2.66;
  lamina(S, 'costadoc', [0, L], [-q, q], 1, 1, (u, v) => [q, v, ZB - u], o);
  lamina(S, 'costadoc', [0, L], [-q, q], 1, 1, (u, v) => [-q, v, ZF + u], o);
  lamina(S, 'costadoc', [-q, q], [0, L], 1, 1, (u, v) => [u, q, ZB - v], o);
  lamina(S, 'costadoc', [-q, q], [0, L], 1, 1, (u, v) => [u, -q, ZF + v], o);
  for (const z of [ZB, ZF]) {
    const f = new THREE.Shape();
    f.absarc(0, 0, RA - 0.05, 0, 2 * PI, false);
    const h = new THREE.Path();
    h.moveTo(-2.5, -2.5); h.lineTo(-2.5, 2.5); h.lineTo(2.5, 2.5); h.lineTo(2.5, -2.5); h.closePath();
    f.holes.push(h);
    recorte(S, 'costadoc', f, { ...o, dosCaras: true }).position.z = z;
    for (let i = 0; i < 8; i++) {
      const g = new THREE.Group();
      g.rotation.z = (i * PI) / 4 + PI / 8;
      g.position.z = z;
      S.add(g);
      ponerEscultura(g, 'aroc', 0, 0, 0, 1, 0, { luz: 0.5, brillo: '#caa070', pulido: 30 });
    }
  }
}

/** el taller de madera donde está metida la rueda: tablas, vigas, faroles y rayos de sol por las rendijas */
function taller(M: Mundo, R: THREE.Object3D) {
  const osc: OpcEscultura = { luz: 0.4, tinte: '#b08a78' }, y = BAJO, X = 9.5, Z = -8.5;
  lamina(R, 'cubiertar', [-X, X], [0, 34], 1, 1, (u, v) => [u, y, 25 - v], { luz: 0.42, tinte: '#d0a888', brillo: '#4a3626', pulido: 12 });
  lamina(R, 'cubiertar', [-X, X], [0, 14], 1, 1, (u, v) => [u, y + v, Z], osc);
  for (const s of [-1, 1]) lamina(R, 'cubiertar', [0, 34], [0, 14], 1, 1, (u, v) => [s * X, y + v, s < 0 ? 25.5 - u : Z + u], osc);
  const viga = lam('vigaC', () => ({ color: '#6a4434' })), viga2 = lam('viga2C', () => ({ color: '#4e3028' }));
  lamina(R, 'cubiertar', [-X, X], [0, 34], 1, 1, (u, v) => [u, y + 11.7, Z + v], { luz: 0.5, tinte: '#a07888' });
  for (const [x, z] of [[-5.0, -5.4], [5.0, -5.4], [-5.0, 0.2], [5.0, 0.2]] as const) { // claraboyas
    caja(R, 3.5, 0.14, 2.6, viga2, x, y + 11.52, z);
    caja(R, 3.1, 0.06, 2.2, glow('#ffe6b0'), x, y + 11.46, z);
    caja(R, 0.12, 0.10, 2.2, viga2, x, y + 11.40, z); caja(R, 3.1, 0.10, 0.12, viga2, x, y + 11.40, z);
    halo(R, x, y + 11.2, z + 0.4, '#ffdc98', 5.5, 0.4);
  }
  for (let i = 0; i < 5; i++) {
    const z = -8 + i * 5.2;
    caja(R, 2 * X, 0.5, 0.42, viga, 0, y + 11.2, z);
    for (const s of [-1, 1]) {
      caja(R, 0.46, 14, 0.46, viga2, s * (X - 0.2), y, z);
      const d = caja(R, 0.3, 3.6, 0.3, viga, s * (X - 1.5), y + 8.6, z);
      d.rotation.z = s * 0.75;
    }
  }
  // el caballete de atrás, que sujeta el eje
  ponerEscultura(R, 'caballetec', 0, y, ZF - 0.75, 1.17, 0, MAD);
  const eje = mesh(new THREE.CylinderGeometry(0.13, 0.13, 3.7, 64).rotateX(PI / 2), lam('ejeC', () => ({ color: '#9aa2b8' })));
  eje.position.set(0, EJE, -2.4);
  R.add(eje);
  for (const [z, r, w] of [[ZF + 0.05, 0.30, 0.10], [ZF + 0.13, 0.21, 0.08]] as const) { const q = mesh(new THREE.CylinderGeometry(r, r, w, 64).rotateX(PI / 2), lam('platoC', () => ({ color: '#e2ac3c' }))); q.position.set(0, EJE, z); R.add(q); }
  // trastos de taller a los lados
  ponerEscultura(R, 'barrilv', -5.9, y, -3.2, 1.15, 0.4, MAD);
  ponerEscultura(R, 'barrilv', -7.1, y, -2.4, 1.15, 1.4, MAD);
  ponerEscultura(R, 'barrilv', -6.5, y + 1.32, -2.8, 1.1, 2.4, MAD);
  const pino = lam('pinoC', () => ({ color: '#b8824c' })), pino2 = lam('pino2C', () => ({ color: '#8a5a34' }));
  for (const [x, z, w, h, g] of [[6.2, -3.4, 1.5, 1.3, 0.2], [7.6, -1.9, 1.2, 1.0, -0.3], [6.5, -3.3, 1.0, 0.9, 0.5]] as const) {
    const G = new THREE.Group();
    G.position.set(x, y + (h === 0.9 ? 1.3 : 0), z);
    G.rotation.y = g;
    R.add(G);
    caja(G, w, h, w * 0.9, pino, 0, 0, 0);
    for (const a of [0.02, h - 0.16]) caja(G, w + 0.06, 0.14, w * 0.9 + 0.06, pino2, 0, a, 0);
    for (const s of [-1, 1]) caja(G, 0.14, h, w * 0.9 + 0.06, pino2, s * (w / 2 - 0.04), 0, 0);
  }
  for (const [x, yy, z] of [[-6.4, 6.6, -7.2], [6.4, 6.2, -7.2], [-7.4, 5.4, 4.5], [7.4, 5.4, 4.5]] as const) {
    caja(R, 0.05, y + 11.2 - yy, 0.05, viga2, x, yy, z);
    ponerEscultura(R, 'farolluz', x, yy - 0.7, z, 1.0, 0, { luz: 0.7, propia: 0.5 });
    halo(R, x, yy - 0.35, z + 0.2, '#ffb45a', 3.4, 0.55);
  }
  for (const [x, z, k, g] of [[-5.2, -6.8, 0.30, 0.42], [-2.2, -7.4, 0.24, 0.42], [4.4, -7.0, 0.28, 0.42], [7.0, -5.0, 0.2, 0.42]] as const) rayo(R, x, y + 7.4, z, 2.6, 15, '#ffd890', k, 0, 0).rotation.z = g;
  polvillo(M, 90, [0, 2.5, 3.5], [16, 9, 12], '#ffe2a8', 0.45);
}

/** la noche en calma de quien cierra los ojos: cielo con estrellas, luna y nubes de algodón, detrás del columpio */
const CALMA = () =>
  ctex('calmaC', 1024, 1024, (g) => {
    const q = g.createLinearGradient(0, 0, 0, 1024);
    q.addColorStop(0, '#1c1a5c'); q.addColorStop(0.5, '#3a3a9c'); q.addColorStop(0.8, '#7a6acc'); q.addColorStop(1, '#c49ae0');
    g.fillStyle = q; g.fillRect(0, 0, 1024, 1024);
    for (let i = 0; i < 190; i++) {
      const x = hh(i, 1) * 1024, y = hh(i, 2) * 820, r = 1.5 + 4.5 * hh(i, 3) ** 3;
      g.fillStyle = i % 5 ? '#fff8e0' : '#ffe08a'; g.globalAlpha = 0.45 + 0.55 * hh(i, 4);
      g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
      if (r > 3.6) { g.beginPath(); for (let k = 0; k < 8; k++) { const a = (k * PI) / 4, d = k % 2 ? r * 0.9 : r * 3.4; g.lineTo(x + d * Math.cos(a), y + d * Math.sin(a)); } g.fill(); }
    }
    g.globalAlpha = 1;
    const l = g.createRadialGradient(512, 250, 60, 512, 250, 260); l.addColorStop(0, 'rgba(255,240,190,0.55)'); l.addColorStop(1, 'rgba(255,240,190,0)'); g.fillStyle = l; g.fillRect(200, 0, 640, 560);
    g.fillStyle = '#ffeeb4'; g.beginPath(); g.arc(512, 250, 92, 0, 7); g.fill();
    g.fillStyle = '#f2d890'; for (const [x, y, r] of [[480, 225, 18], [545, 275, 24], [500, 300, 12], [550, 215, 10]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
  });

export function columpio(M: Mundo, v: number) {
  const R = M.root, bruja = v === 1;
  const S = new THREE.Group(), I = new THREE.Group(), C = new THREE.Group();
  S.position.set(0, EJE, 0);
  I.position.set(0, -EJE, 0);
  C.position.set(0, EJE, 0);
  S.add(I);
  R.add(S, C);
  salon(I, bruja);
  caja94(S);
  const TA = new THREE.Group();
  R.add(TA);
  taller(M, TA);
  ponerEscultura(C, 'gondolac', 0, 0, 0, 1, 0, { luz: 0.52, brillo: '#ffe0b0', pulido: 40 });
  const sol = ponerEscultura(C, 'cuboc', 0, 0, 0.72, 0.86, 0, ORO);
  // la noche en calma
  const noche = new THREE.Mesh(new THREE.PlaneGeometry(9, 9), new THREE.MeshBasicMaterial({ map: CALMA(), transparent: true, depthWrite: false, fog: false }));
  noche.position.set(0, 2.6, -0.95);
  noche.layers.set(NOINK);
  noche.renderOrder = -0.4;
  R.add(noche);
  let ang = 0;
  M.girar = (a, b) => {
    ang = a;
    S.rotation.z = a;
    C.rotation.z = b;
    sol.rotation.z = 0;
  };
  M.anim.push((t, cam) => {
    const f = t * 30, z = cam.position.z, fuera = suave((z - 4.2) / 5);
    // de fuera, el taller en penumbra y la sala encendida como un farol
    const calma = f > GOLPE.cierra && f < GOLPE.abre ? uno((f - GOLPE.cierra) / 5) : 0;
    M.base = { mundo: (0.9 - 0.42 * fuera) * (1 - 0.75 * calma), figuras: 0.96 - 0.05 * fuera - 0.12 * calma };
    noche.visible = calma > 0;
    // con los ojos cerrados del todo no hay ni sala ni taller: la tinta dibujaba sus bordes por detrás de la noche
    S.visible = TA.visible = calma < 0.7;
    (noche.material as THREE.MeshBasicMaterial).opacity = calma;
    const lx = -Math.sin(ang) * 1.5, ly = Math.cos(ang) * 1.5; // la lámpara va con la sala
    M.focos = [
      { p: [lx, EJE + ly, -1.0], r: 3.6, color: bruja ? '#a8ff9a' : '#ffc070', k: 0.30 * (1 - calma) },
      { p: [0, EJE, 1.9], r: 4.6, color: bruja ? '#e0a8ff' : '#ffd8a0', k: 0.62 * fuera },
      // los muebles atornillados: una luz junto a la cámara, que boca abajo se quedaban en penumbra
      { p: [cam.position.x, cam.position.y, cam.position.z + 0.2], r: 4.4, color: '#ffe6c0', k: f > E.s16 - 0.5 && f < E.s16d - 0.5 ? 0.55 : 0 },
    ];
  });
}

/** lo que hacen las manos de los obreros: cogen una empuñadura cuando pasa, la acompañan y vuelven a por la siguiente. `lado` = 1 el de
 *  la derecha, que la sube; −1 el de la izquierda, que la baja. `a` = ángulo de la sala (grados) */
export function manoObrero(a: number, lado: 1 | -1, dz = 0.34): P3 {
  const r = 4.34, md45 = (x: number) => ((x % 45) + 45) % 45;
  // empuñaduras a 90+22.5+45i grados de la sala; el tramo que acompaña la mano, en grados desde la horizontal
  const [i0, tramo] = lado > 0 ? [-64, 14] : [180 + 44, 22]; // derecha: de −64° a −50° (más arriba, los brazos se van detrás de la cabeza y asoman tras la gorra como una antena); izquierda: de 224° a 246°
  const p = md45(a + 90 + 22.5 - i0);
  const u = p <= tramo ? p : tramo * (1 - suave((p - tramo) / (45 - tramo)));
  const g = ((i0 + u) * PI) / 180, fuera = p <= tramo ? 0 : 0.28 * Math.sin((PI * (p - tramo)) / (45 - tramo));
  return [(r + fuera) * Math.cos(g), EJE + (r + fuera) * Math.sin(g), ZB + dz + fuera * 0.6];
}
