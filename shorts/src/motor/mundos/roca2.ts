// Los otros lugares del vídeo de la roca (25-12-2026): la cubierta del barco (el oficial lee el libro; y la broma del cañón), la calle
// del pueblo con la carta gigante, el despacho del almirante y el pub de hoy con la cuenta. Todo lo que se ve de cerca está esculpido
// (herramientas/figuras_roca.py y figuras_roca2.py). Una luz dominante en cada sitio.
import * as THREE from 'three';
import { NOINK } from '../skill/ink';
import { ctex } from '../skill/paint';
import { E, G as GOLPE, di } from '../../videos/roca/tiempos';
import { escultura, lamina, ponerEscultura, type OpcEscultura } from '../esculturas';
import type { Mundo } from './base';
import { gentio, type Sitio } from './gentio';
import { caja, glow, halo, hh, lam, mesh, rayo } from './kit';
import { barra, suave, uno } from './londres';
import { alfombra } from './rico';
import { HIERRO, MADERA, ORO, casita, cuerda, gaviotas, gente1824, gestosDe, mar, papel, torreIglesia } from './roca';
import { llamas } from './silla';
import { cono, polvillo } from './sumo';

const PI = Math.PI;
type P2 = [number, number];
type P3 = [number, number, number];
const V3 = (p: P3) => new THREE.Vector3(...p);
/** suelo de una talla plana repetida (la cara buena, arriba) */
const piso = (R: THREE.Object3D, n: string, x0: number, x1: number, z0: number, z1: number, o: OpcEscultura, y = 0) => lamina(R, n, [x0, x1], [-z1, -z0], 1, 1, (u, w) => [u, y, -w], o);
/** muro de una talla plana, de `a` a `b` en planta (la cara buena, a la izquierda de la marcha) */
const pared = (R: THREE.Object3D, n: string, a: P2, b: P2, h: number, o: OpcEscultura, y = 0) => {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
  return lamina(R, n, [0, L], [0, h], 1, 1, (u, w) => [a[0] + ((b[0] - a[0]) * u) / L, y + w, a[1] + ((b[1] - a[1]) * u) / L], o);
};

// ================================================================================================ el barco
/** lona de vela: paños cosidos, dos remiendos y los cabos de rizo */
const LONA = () =>
  ctex('lonaR', 1024, 1024, (g) => {
    g.fillStyle = '#f6ecd4'; g.fillRect(0, 0, 1024, 1024);
    for (let i = 0; i < 60; i++) { const x = hh(i, 1) * 1024, y = hh(i, 2) * 1024, r = 60 + 160 * hh(i, 3), q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, 'rgba(196,164,112,0.13)'); q.addColorStop(1, 'rgba(196,164,112,0)'); g.fillStyle = q; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
    for (let i = 1; i < 8; i++) {
      g.fillStyle = 'rgba(150,118,72,0.55)'; g.fillRect(i * 128 - 3, 0, 6, 1024);
      g.fillStyle = 'rgba(255,255,255,0.6)'; g.fillRect(i * 128 + 4, 0, 5, 1024);
    }
    g.fillStyle = 'rgba(150,118,72,0.4)'; g.fillRect(0, 800, 1024, 26); g.fillRect(0, 560, 1024, 16);
    for (const [x, y, w, h, c, a] of [[250, 330, 190, 170, '#e2c48c', 0.1], [640, 600, 150, 190, '#d8e0e6', -0.08]] as const) {
      g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = c; g.fillRect(0, 0, w, h); g.strokeStyle = '#7a5a34'; g.lineWidth = 6; g.setLineDash([18, 12]); g.strokeRect(9, 9, w - 18, h - 18); g.restore();
    }
  });
/** vela hinchada entre cuatro esquinas (abajo-izquierda, abajo-derecha, arriba-derecha, arriba-izquierda), que respira con el viento */
function vela(M: Mundo, R: THREE.Object3D, e: [P3, P3, P3, P3], panza: number) {
  const N = 18, g = new THREE.PlaneGeometry(1, 1, N, N), p = g.attributes.position as THREE.BufferAttribute;
  const [a, b, c, d] = e.map(V3), q = new THREE.Vector3(), w = new THREE.Vector3();
  const m = mesh(g, lam('lonaM', () => ({ map: LONA(), side: THREE.DoubleSide, emissive: '#ffffff', emissiveMap: LONA(), emissiveIntensity: 0.42 })));
  m.castShadow = false;
  R.add(m);
  const pon = (t: number) => {
    for (let j = 0; j <= N; j++)
      for (let i = 0; i <= N; i++) {
        const u = i / N, v = 1 - j / N;
        q.copy(a).lerp(b, u); w.copy(d).lerp(c, u); q.lerp(w, v);
        q.z += panza * Math.sin(PI * u) * Math.sin(PI * Math.min(1, 0.12 + 0.88 * v)) * (0.92 + 0.08 * Math.sin(t * 1.9 + u * 3 + v * 2));
        p.setXYZ(j * (N + 1) + i, q.x, q.y, q.z);
      }
    p.needsUpdate = true;
    g.computeVertexNormals();
  };
  M.anim.push(pon);
}
/** la bandera de la marina británica: cruz roja sobre blanco y la Union Flag en la esquina */
const ENSENA = () =>
  ctex('ensenaR', 900, 540, (g) => {
    g.fillStyle = '#fbf8f0'; g.fillRect(0, 0, 900, 540);
    g.fillStyle = '#c8202c'; g.fillRect(405, 0, 90, 540); g.fillRect(0, 225, 900, 90);
    // la esquina: azul con aspas blancas y rojas y la cruz encima
    g.save(); g.beginPath(); g.rect(0, 0, 405, 225); g.clip();
    g.fillStyle = '#1f2f86'; g.fillRect(0, 0, 405, 225);
    const asp = (c: string, w: number) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(-10, -6); g.lineTo(415, 231); g.moveTo(-10, 231); g.lineTo(415, -6); g.stroke(); };
    asp('#fbf8f0', 44); asp('#c8202c', 15);
    g.fillStyle = '#fbf8f0'; g.fillRect(165, 0, 75, 225); g.fillRect(0, 75, 405, 75);
    g.fillStyle = '#c8202c'; g.fillRect(180, 0, 45, 225); g.fillRect(0, 90, 405, 45);
    g.restore();
  });
/** bandera que ondea: nace en `p` (el asta) y se va hacia +x */
function ensena(M: Mundo, R: THREE.Object3D, p: P3, k: number, s = 1) {
  const g = new THREE.PlaneGeometry(1.6, 0.96, 26, 8).translate(0.8, -0.48, 0), at = g.attributes.position as THREE.BufferAttribute, b = (at.array as Float32Array).slice();
  const f = mesh(g, lam('ensenaM', () => ({ map: ENSENA(), side: THREE.DoubleSide, emissive: '#ffffff', emissiveMap: ENSENA(), emissiveIntensity: 0.3 })));
  f.position.set(...p);
  f.scale.set(k * s, k, k);
  f.castShadow = false;
  R.add(f);
  M.anim.push((t) => {
    for (let i = 0; i < at.count; i++) {
      const x = b[i * 3], a = x / 1.6;
      at.setZ(i, 0.17 * a * Math.sin(t * 5.8 - x * 4.4));
      at.setY(i, b[i * 3 + 1] + 0.05 * a * Math.sin(t * 5.8 - x * 4.4 + 1.2) - 0.05 * a);
    }
    at.needsUpdate = true;
    g.computeVertexNormals();
  });
}
/** el libro en las manos del oficial, visto por fuera: lomo en el centro, tapa a la derecha y contratapa a la izquierda */
export const LIBRO = { x: 0, y: 1.02, z: 0.86, k: 0.30 } as const;
/** cuánto está abierto (1) o cerrado (0), y su sitio y giro cuando sale por los aires */
const estadoLibro = (f: number) => {
  const c = suave(uno((f - GOLPE.cierra) / 4)), d = f - GOLPE.tira;
  return { abre: 1 - c, golpe: f >= GOLPE.cierra + 3 ? Math.exp(-(f - GOLPE.cierra - 3) / 3) * Math.cos((f - GOLPE.cierra - 3) * 1.4) : 0, vuela: Math.max(0, d) };
};
/** dónde coge el libro cada mano (l = izquierda de la pantalla) */
export const enLibro = (f: number, s: -1 | 1): P3 => {
  const e = estadoLibro(f), w = 1.6 * LIBRO.k * (0.16 + 0.80 * e.abre);
  return [LIBRO.x + s * w, LIBRO.y + 0.30 * LIBRO.k + 0.04 * e.golpe, LIBRO.z + 0.36 * (1 - e.abre)];
};
function libroEnMano(M: Mundo, R: THREE.Object3D) {
  const G = new THREE.Group(), k = LIBRO.k;
  R.add(G);
  const rojo = lam('tapaRojaB', () => ({ color: '#9c2420' })), canto = lam('cantoHojas', () => ({ color: '#ecd9ae' }));
  // cada media: tapa (la derecha, con su título) y su taco de hojas por detrás; giran en el lomo
  const der = new THREE.Group(), izq = new THREE.Group();
  G.add(der, izq);
  der.add(escultura('tapal', { luz: 0.55, brillo: '#6a2a20', pulido: 16 }));
  caja(der, 1.48, 2.04, 0.12, canto, 0.77, 0.08, -0.09);
  caja(izq, 1.6, 2.2, 0.06, rojo, -0.8, 0, 0.0);
  caja(izq, 1.48, 2.04, 0.12, canto, -0.77, 0.08, -0.09);
  const oro = lam('filoL', () => ({ color: '#d8a63c' }));
  for (const [w, h, x, y] of [[1.3, 0.05, -0.8, 0.14], [1.3, 0.05, -0.8, 2.02], [0.05, 1.9, -1.44, 0.15], [0.05, 1.9, -0.17, 0.15]] as const) caja(izq, w, h, 0.02, oro, x, y, 0.035);
  const lomo = mesh(new THREE.CylinderGeometry(0.11, 0.11, 2.2, 16), rojo);
  lomo.position.set(0, 1.1, -0.04);
  G.add(lomo);
  for (const y of [0.3, 0.7, 1.5, 1.9]) { const a = mesh(new THREE.CylinderGeometry(0.122, 0.122, 0.07, 16), oro); a.position.set(0, y, -0.04); G.add(a); }
  // los dedos, por delante de las tapas
  const mano = lam('dedosR', () => ({ color: '#241726' })), D = [-1, 1].map((s) => { const q = mesh(new THREE.SphereGeometry(0.056, 14, 10), mano, false); q.layers.set(NOINK); R.add(q); return { s: s as -1 | 1, q }; });
  M.anim.push((t) => {
    const f = t * 30, e = estadoLibro(f), a = 0.30 + 1.22 * (1 - e.abre), v = e.vuela;
    G.visible = f >= E.s06 && f < E.s07 && v < 26;
    G.scale.setScalar(k * (1 + 0.10 * e.golpe));
    const y0 = LIBRO.y - 1.1 * k + 0.03 * Math.sin(t * 2.1);
    // lo lanza por encima de la borda, dando vueltas
    G.position.set(LIBRO.x - 0.125 * v, y0 + 0.29 * v - 0.0098 * v * v, LIBRO.z + 0.36 * (1 - e.abre) - 0.30 * v);
    G.rotation.set(-0.10 - 0.5 * v, 0, 0.42 * v);
    der.rotation.y = a;
    izq.rotation.y = -a;
    for (const { s, q } of D) { q.visible = G.visible && v <= 0; q.position.set(...enLibro(f, s)); q.position.z += 0.06; }
  });
}
/** escala de cuerda (obenques) desde la borda hasta el palo, con sus flechastes */
function obenques(R: THREE.Object3D, x0: number, x1: number, z: number, cima: P3) {
  const n = 4, B = Array.from({ length: n }, (_, i): P3 => [x0 + ((x1 - x0) * i) / (n - 1), 1.42, z]);
  const en = (p: P3, u: number): P3 => [p[0] + (cima[0] - p[0]) * u, p[1] + (cima[1] - p[1]) * u, p[2] + (cima[2] - p[2]) * u];
  for (const b of B) cuerda(R, [b, en(b, 0.98)], 0.030);
  for (let j = 1; j < 14; j++) cuerda(R, [en(B[0], j * 0.062), en(B[n - 1], j * 0.062)], 0.018, 0.03);
}
/** v0 = el oficial lee el libro, v1 = la broma del cañón */
export function barco(M: Mundo, v: number) {
  const R = M.root;
  // fuera, el mar y el cabo se mecen; la cubierta se queda quieta
  const W = new THREE.Group();
  W.position.y = 20.4;
  R.add(W);
  mar(M, W, { cerca: '#12b0ac', medio: '#1479b8', lejos: '#74bfe8', espuma: '#f2fffa', sol: '#ffffff', dir: [0.3, -1] });
  const o: OpcEscultura = { luz: 0.5, sombra: false };
  for (const [x, z, k, s] of [[-46, -190, 5.2, 1], [58, -250, 5.6, -1]] as const) { const c = ponerEscultura(W, 'cabor', x, -26, z, k, 0, o); c.scale.x = k * s; }
  ponerEscultura(W, 'farallon', 14, -26.4, -210, 1.9, 0.3, o);
  M.anim.push((t) => { W.rotation.z = 0.022 * Math.sin(t * 1.15); W.position.y = 20.4 + 0.5 * Math.sin(t * 1.5); });
  gaviotas(M, R, 7, [0, 7, -24], 61);
  // la cubierta y la borda
  const mad: OpcEscultura = { luz: 0.5, brillo: '#c08a4a', pulido: 26 };
  piso(R, 'cubiertar', -7.5, 7.5, -3.3, 12, mad);
  for (let i = -2; i < 2; i++) ponerEscultura(R, 'bordar', i * 3.2, 0, -3.25, 1, 0, { luz: 0.55 });
  const palo = lam('paloB', () => ({ color: '#a8662e', emissive: '#5a3010', emissiveIntensity: 0.55 }));
  if (v === 0) {
    ponerEscultura(R, 'mastilr', 2.05, 0, -1.9, 1, 0, MADERA);
    barra(R, [2.05, 5.1, -1.9], [2.05, 16, -1.9], 0.19, palo);
    barra(R, [2.3, 3.35, -1.75], [-5.6, 3.75, -1.5], 0.095, palo);
    vela(M, R, [[-5.4, 3.86, -1.5], [1.86, 3.5, -1.8], [1.9, 10.6, -1.8], [-3.6, 12.6, -1.6]], 1.1);
    obenques(R, 2.7, 5.4, -3.15, [2.1, 11, -1.95]);
    for (const [a, b] of [[-5.0, -5.3], [-2.6, -2.9]] as P2[]) cuerda(R, [[a, 3.72, -1.5], [b, 1.42, -3.1]], 0.026, 0.12);
    ponerEscultura(R, 'timonr', -1.62, 0, -1.7, 1, 0.12, MADERA);
    ponerEscultura(R, 'barrilv', 3.6, 0.55, -2.2, 0.8, 0.5, MADERA);
    ponerEscultura(R, 'canonr', -4.6, 0, -1.9, 1.0, PI / 2, HIERRO);
    libroEnMano(M, R);
  } else {
    // el mortero de la broma: el oficial metido hasta la cintura, la mecha y la chispa que corre
    ponerEscultura(R, 'morteror', CANON[0], 0, CANON[1], 1, 0, { luz: 0.55, propia: 0.04, brillo: '#c8d0f0', pulido: 50 });
    const ME: P3[] = [[0.02, 0.62, 0.55], [0.13, 0.36, 0.84], [0.30, 0.07, 1.04], [0.62, 0.045, 1.12]];
    cuerda(R, ME, 0.030);
    const cu = new THREE.CatmullRomCurve3(ME.map(V3));
    const ch = mesh(new THREE.SphereGeometry(0.06, 12, 8), glow('#fff6c8'), false), H = halo(R, 0, 0, 0, '#ffb040', 0.9, 1), F = halo(R, CANON[0], 2.0, CANON[1] + 0.3, '#ffe2a0', 5.2, 1);
    ch.layers.set(NOINK);
    R.add(ch);
    // las chispas
    const n = 26, sp = Array.from({ length: n }, (_, i) => { const q = mesh(new THREE.SphereGeometry(0.018 + 0.014 * hh(i, 5), 6, 5), glow(i % 3 ? '#ffd23c' : '#ffffff'), false); q.layers.set(NOINK); R.add(q); return q; });
    // el botafuego del almirante: un palo con la mecha encendida en la punta
    const BF = new THREE.Group(), pv = mesh(new THREE.CylinderGeometry(0.026, 0.034, 0.92, 12), lam('palBF', () => ({ color: '#a8642c' }))), hb = halo(R, 0, 0, 0, '#ffb040', 0.55, 1);
    pv.position.y = 0.30;
    BF.add(pv);
    for (const y of [0.62, 0.68, 0.74]) { const a = mesh(new THREE.TorusGeometry(0.036, 0.016, 8, 16).rotateX(PI / 2), lam('cueBF', () => ({ color: '#e8c884' }))); a.position.y = y; BF.add(a); }
    R.add(BF);
    llamas(M, BF, [{ p: [0, 0.76, 0], k: 1.5 }]);
    M.anim.push((t) => {
      const { mano, punta } = botafuego(t * 30), a = V3(mano), d = V3(punta).sub(a).normalize();
      BF.position.copy(a);
      BF.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d);
      hb.position.copy(a).addScaledVector(d, 0.84);
    });
    M.anim.push((t) => {
      const f = t * 30, u = uno((f - (GOLPE.fuego - 14)) / 13), p = cu.getPoint(1 - u), on = f < GOLPE.fuego;
      ch.visible = H.visible = on;
      ch.position.copy(p);
      H.position.copy(p);
      H.scale.setScalar(0.75 + 0.3 * Math.sin(f * 2.3));
      sp.forEach((q, i) => {
        q.visible = on;
        const d = (f * 0.9 + i * 0.37) % 5, a = 6.28 * hh(i, Math.floor((f * 0.9 + i * 0.37) / 5)), w = 0.035 + 0.05 * hh(i, 7);
        q.position.set(p.x + Math.cos(a) * w * d, p.y + (0.075 * d - 0.014 * d * d) + 0.02, p.z + Math.sin(a) * w * d * 0.7);
      });
      const d = f - GOLPE.fuego;
      F.visible = d >= 0 && d < 5;
      F.scale.setScalar(6.5 - 0.9 * d);
    });
  }
  polvillo(M, 30, [0, 2, 1], [8, 4, 6], '#fff6d8', 0.22);
  M.base = { mundo: 0.92, figuras: 0.95 };
}
/** el botafuego: por dónde lo coge el almirante y hacia dónde apunta (a la mecha; tras el cañonazo, al cielo) */
export const botafuego = (f: number): { mano: P3; punta: P3 } => {
  const u = suave(uno((f - GOLPE.fuego - 1) / 7)), a: P3 = [0.80 - 0.10 * u, 0.80 + 0.30 * u, 0.86], b = -1.32 + 2.98 * u;
  return { mano: a, punta: [a[0] - 0.84 * Math.cos(b) * 0.28 - 0.10 * (1 - u), a[1] + 0.84 * Math.sin(b), a[2] + 0.26 * (1 - u)] };
};
/** sitio del mortero (x, z) */
export const CANON: P2 = [-0.42, 0.1];

// ================================================================================================ la calle del pueblo
/** la carta: papel viejo con letra de rotulador que se va escribiendo; `n` = letras escritas */
const RENGLONES: [string, number, number, string][] = [['DEAR NAVY,', 118, 128, '#22306e'], ['YOUR OFFICER', 262, 136, '#22306e'], ['BROKE', 432, 168, '#22306e'], ['OUR ROCK!', 640, 196, '#c81e1e']];
export const LETRAS = RENGLONES.reduce((s, r) => s + r[0].length, 0);
function cartaGigante(M: Mundo, R: THREE.Object3D, y: number, w: number, h: number) {
  const W = 1200, H = Math.round((W * h) / w), cv = document.createElement('canvas');
  cv.width = W; cv.height = H;
  const g = cv.getContext('2d')!, tx = new THREE.CanvasTexture(cv);
  tx.colorSpace = THREE.SRGBColorSpace;
  tx.anisotropy = 8;
  const G = new THREE.Group();
  G.position.set(0, y, 0);
  R.add(G);
  // papel con un poco de curva y los picos levantados
  const curva = (geo: THREE.PlaneGeometry, z: number) => { const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const a = p.getX(i) / (w / 2), b = p.getY(i) / (h / 2); p.setZ(i, z + 0.10 * a * a + 0.10 * Math.max(0, Math.abs(a * b) - 0.55)); } geo.computeVertexNormals(); return geo; };
  const pl = new THREE.Mesh(curva(new THREE.PlaneGeometry(w, h, 24, 16), 0), new THREE.MeshBasicMaterial({ map: tx, color: '#f4efe2' }));
  const at = mesh(curva(new THREE.PlaneGeometry(w + 0.05, h + 0.05, 24, 16), -0.03), lam('dorsoCarta', () => ({ color: '#c9a868', side: THREE.DoubleSide })));
  G.add(pl, at);
  // la pluma, que va detrás de la última letra
  const PL = ponerEscultura(G, 'plumar', 0, 0, 0.12, 1.55, 0, { luz: 0.6 });
  let hecho = -1;
  const pinta = (n: number): [number, number] => {
    g.clearRect(0, 0, W, H);
    g.fillStyle = '#f7e8c4'; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 46; i++) { const x = hh(i, 3) * W, yy = hh(i, 4) * H, r = 30 + 130 * hh(i, 5), q = g.createRadialGradient(x, yy, 0, x, yy, r); q.addColorStop(0, 'rgba(190,140,70,0.15)'); q.addColorStop(1, 'rgba(190,140,70,0)'); g.fillStyle = q; g.fillRect(x - r, yy - r, 2 * r, 2 * r); }
    g.strokeStyle = 'rgba(120,150,200,0.35)'; g.lineWidth = 4;
    for (const [, yy, s] of RENGLONES) { g.beginPath(); g.moveTo(60, yy + s * 0.52); g.lineTo(W - 60, yy + s * 0.52); g.stroke(); }
    g.textBaseline = 'middle'; g.textAlign = 'left'; g.lineJoin = 'round';
    let q = n, x = 90, yy = RENGLONES[0][1];
    for (const [txt, y0, s, c] of RENGLONES) {
      if (q <= 0) break;
      const p = txt.slice(0, Math.ceil(q));
      g.font = `${s}px Rotulador`;
      const total = g.measureText(txt).width, e = Math.min(1, (W - 150) / total);
      g.font = `${s * e}px Rotulador`;
      const x0 = (W - total * e) / 2;
      g.fillStyle = c; g.fillText(p, x0, y0);
      x = x0 + g.measureText(p).width; yy = y0;
      q -= txt.length;
    }
    if (n >= LETRAS) { g.strokeStyle = '#c81e1e'; g.lineCap = 'round'; g.lineWidth = 16; for (const k of [0, 1]) { g.beginPath(); g.moveTo(130, 772 + k * 34); g.quadraticCurveTo(W / 2, 752 + k * 34, W - 130, 776 + k * 34); g.stroke(); } }
    // de la rabia, la pluma escupe dos borrones (con sus gotas; en los huecos, sin tocar las letras)
    for (const [desde, bx, by, r, s] of [[9, 0.115, 0.15, 30, 5], [27, 0.885, 0.52, 36, 9]] as const) {
      if (n < desde) continue;
      g.fillStyle = '#24327a';
      const P: P2[] = Array.from({ length: 14 }, (_, i) => { const w = (2 * PI * i) / 14, k = r * (i % 2 ? 0.72 : 1.05 + 0.75 * hh(i, s)); return [bx * W + Math.cos(w) * k, by * H + Math.sin(w) * k]; });
      g.beginPath(); g.moveTo((P[13][0] + P[0][0]) / 2, (P[13][1] + P[0][1]) / 2);
      P.forEach((p, i) => { const q = P[(i + 1) % 14]; g.quadraticCurveTo(p[0], p[1], (p[0] + q[0]) / 2, (p[1] + q[1]) / 2); });
      g.fill();
      for (let i = 0; i < 5; i++) { const w = 2 * PI * hh(i, s + 1), k = r * (1.7 + 0.8 * hh(i, s + 2)); g.beginPath(); g.ellipse(bx * W + Math.cos(w) * k, by * H + Math.sin(w) * k, r * (0.16 + 0.14 * hh(i, s + 3)), r * 0.11, w, 0, 7); g.fill(); }
    }
    tx.needsUpdate = true;
    return [x, yy];
  };
  let punta: [number, number] = [90, 100];
  M.anim.push((t) => {
    const f = t * 30, [a, b] = GOLPE.carta, n = Math.min(LETRAS, Math.max(0, Math.floor(((f - a) / (b - a)) * LETRAS * 1.0001)));
    if (n !== hecho) { punta = pinta(n); hecho = n; }
    const e = n >= LETRAS ? suave(uno((f - b) / 6)) : 0;
    PL.position.set((punta[0] / W - 0.5) * w + 0.5 * e, (0.5 - punta[1] / H) * h - 0.12 + 0.05 * Math.sin(f * 2.1) * (1 - e) - 0.25 * e, 0.16);
    PL.rotation.z = -0.55 + 0.10 * Math.sin(f * 1.7) * (1 - e);
    // la agitan de rabia
    G.rotation.z = 0.018 * Math.sin(f * 0.62);
    G.position.y = y + 0.03 * Math.sin(f * 0.9);
  });
  return G;
}
/** dónde está el canto de abajo de la carta (para las manos de los que la levantan) */
export const CARTA = { y: 3.42, w: 3.5, h: 2.75 } as const;
export const bordeCarta = (f: number, x: number): P3 => { const r = 0.018 * Math.sin(f * 0.62), y = CARTA.y + 0.03 * Math.sin(f * 0.9), a = x / (CARTA.w / 2); return [x, y - (CARTA.h / 2) * Math.cos(r) + x * Math.sin(r) + 0.05, 0.05 + 0.10 * a * a]; };
export function callepueblo(M: Mundo) {
  const R = M.root;
  piso(R, 'empedrado', -4.2, 4.2, -62, 14, { luz: 0.45 });
  for (const s of [-1, 1]) piso(R, 'cespedr', s > 0 ? 4.2 : -60, s > 0 ? 60 : -4.2, -70, 14, { luz: 0.45 }, -0.02);
  // dos hileras de casas de granito que bajan hacia la iglesia
  const TON = ['#ffffff', '#ffeedd', '#f2f0ff', '#fff6e0', '#eef8ff'];
  for (let i = 0; i < 6; i++) for (const s of [-1, 1]) casita(R, s * (6.1 + 0.35 * (i % 2)), -0.02, -3.5 - 8.35 * i, (-s * PI) / 2, 1, { luz: 0.5, tinte: TON[(i * 2 + (s > 0 ? 1 : 0)) % 5] }, (i * 2.6 + (s > 0 ? 3 : 0)) % 8, 8);
  torreIglesia(R, 0.6, 0, -62, '#ffffff');
  // lomas del fondo
  const lo = lam('lomaP', () => ({ color: '#6fbf3a' })), lo2 = lam('lomaP2', () => ({ color: '#58a83a' }));
  for (const [x, z, a, b, m] of [[-40, -105, 60, 22, lo], [38, -120, 70, 27, lo2], [0, -150, 90, 24, lo]] as const) { const e = mesh(new THREE.SphereGeometry(1, 40, 16, 0, 2 * PI, 0, PI / 2), m, false); e.position.set(x, -1, z); e.scale.set(a, b, 34); R.add(e); }
  // banderines de fiesta, que ya no hay fiesta que valga
  const BA = ['#e2453a', '#ffd23c', '#2f8fd8', '#ffffff', '#3fae5a'];
  for (const [z, y] of [[-6.5, 5.6], [-15, 5.4]] as P2[]) {
    cuerda(R, [[-3.7, y, z], [3.7, y + 0.15, z]], 0.022, 0.7);
    for (let i = 0; i < 13; i++) {
      const u = (i + 0.7) / 13.4, x = -3.7 + 7.4 * u, sh = new THREE.Shape([new THREE.Vector2(-0.2, 0), new THREE.Vector2(0.2, 0), new THREE.Vector2(0, -0.5)]);
      const q = mesh(new THREE.ShapeGeometry(sh), lam('bandP' + (i % 5), () => ({ color: BA[i % 5], side: THREE.DoubleSide })));
      q.position.set(x, y + 0.15 * u - 0.7 * 4 * u * (1 - u), z);
      R.add(q);
      M.anim.push((t) => (q.rotation.x = 0.35 * Math.sin(t * 3.1 + i * 0.8 + z)));
    }
  }
  cartaGigante(M, R, CARTA.y, CARTA.w, CARTA.h);
  gaviotas(M, R, 6, [0, 8.6, -16], 77);
  // el pueblo entero, enfadado, detrás
  const L: Sitio[] = [];
  for (let j = 0; j < 9; j++) for (let i = 0; i < 7; i++) { const z = -1.5 - 1.15 * j, x = (i - 3 + (j % 2 ? 0.5 : 0)) * 1.02 + 0.3 * (hh(i, j) - 0.5); if (Math.abs(x) < 3.5) L.push({ x, z, y: 0, quien: (i * 5 + j * 7 + 3) % 24, k: 0.94 + 0.12 * hh(j, i), lejos: j / 12 }); }
  const g = gentio(R, L, gestosDe(gente1824(), [['celebrar', ['angry', 'shout', 'furious'], 0], ['celebrar', ['shout', 'furious', 'angry'], 0], ['dedo', ['angry', 'shout'], 0.5], ['senalar', ['furious', 'angry'], 0.6]]), M.anim, 5);
  g.cerca.setRGB(1.0, 0.98, 0.95);
  g.lejos.setRGB(0.9, 0.93, 1.0);
  M.anim.push(() => { g.animo = 0.8; g.gestos = [1, 3]; });
  M.base = { mundo: 0.92, figuras: 0.95 };
}

// ================================================================================================ el despacho del almirante
export const MESA = { x: 0.2, z: -0.95, y: 0.9 } as const;
export function almirantazgo(M: Mundo) {
  const R = M.root;
  const x0 = -4.8, x1 = 4.8, z0 = -3.4, H = 4.62;
  const mu: OpcEscultura = { luz: 0.5, propia: 0.03, brillo: '#b08040', pulido: 30 };
  piso(R, 'tarimam', x0, x1, z0, 9, { luz: 0.5, brillo: '#a07040', pulido: 40 });
  pared(R, 'muroalm', [x0, z0], [x1, z0], H, mu);
  pared(R, 'muroalm', [x0, 9], [x0, z0], H, mu);
  pared(R, 'muroalm', [x1, z0], [x1, 9], H, mu);
  lamina(R, 'techor', [x0, x1], [z0, 9], 1, 1, (u, w) => [u, H - 0.01, w], { luz: 0.6 });
  alfombra(R, 0.1, 1.1, 5.6, 5.8, { campo: '#a81f36', a: '#c8344a', b: '#8a1428', borde: '#1f2f86', oro: '#e8b84a', crema: '#ffe9b8', tile: 0.9, bw: 0.42 });
  ponerEscultura(R, 'mesaalm', MESA.x, 0.016, MESA.z, 1.05, 0, { ...MADERA, luz: 0.55 });
  ponerEscultura(R, 'globor', -1.95, 0.0, -2.35, 1.15, 0.4, { luz: 0.55, brillo: '#e8d0a0', pulido: 50 });
  caja(R, 1.3, 0.86, 0.62, lam('pedB', () => ({ color: '#6a3a1c' })), 2.35, 0, -2.6);
  caja(R, 1.42, 0.07, 0.72, lam('pedB2', () => ({ color: '#d8a63c' })), 2.35, 0.86, -2.6);
  ponerEscultura(R, 'barquitor', 2.3, 0.93, -2.6, 1.05, 0, { luz: 0.55 });
  // el sol entra por la izquierda
  for (const [x, y, z, w, k] of [[-1.9, 2.1, -0.7, 0.95, 0.24], [-1.15, 3.15, -1.2, 0.7, 0.18]] as const) rayo(R, x, y, z, w, 7.4, '#ffe8b8', k, 0, 0).rotation.z = 0.944;
  polvillo(M, 60, [-0.5, 1.9, 0.2], [5, 3.2, 3], '#fff0c8', 0.4);
  M.base = { mundo: 0.95, figuras: 0.97 };
}

// ================================================================================================ el pub de hoy
/** la cuenta: papel largo con sus renglones y el total en rojo */
const CUENTA = () =>
  ctex('cuentaR', 700, 1000, (g) => {
    g.fillStyle = '#f8e9c6'; g.fillRect(0, 0, 700, 1000);
    for (let i = 0; i < 30; i++) { const x = hh(i, 3) * 700, y = hh(i, 4) * 1000, r = 30 + 100 * hh(i, 5), q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, 'rgba(190,140,70,0.18)'); q.addColorStop(1, 'rgba(190,140,70,0)'); g.fillStyle = q; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
    g.fillStyle = '#3a2430'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = '900 104px Georgia, serif'; g.fillText('THE BILL', 350, 112);
    g.fillRect(70, 184, 560, 7);
    g.textAlign = 'left'; g.font = '700 56px Georgia, serif';
    ['Cranes', 'Chains', 'Sixty men'].forEach((s, i) => { const y = 268 + i * 92; g.fillText(s, 74, y); g.save(); g.setLineDash([5, 13]); g.lineWidth = 6; g.strokeStyle = 'rgba(58,36,48,0.6)'; const a = 90 + g.measureText(s).width; g.beginPath(); g.moveTo(a, y + 16); g.lineTo(530, y + 16); g.stroke(); g.restore(); g.fillText('£££', 545, y, 90); });
    g.fillRect(70, 548, 560, 7);
    g.fillStyle = '#c81e1e'; g.textAlign = 'center';
    g.font = '900 96px Georgia, serif'; g.fillText('£130', 350, 650);
    g.font = '900 84px Georgia, serif'; g.fillText('8s 6d', 350, 762);
    g.save(); g.translate(500, 880); g.rotate(-0.22); g.strokeStyle = '#c81e1e'; g.lineWidth = 9; g.strokeRect(-130, -46, 260, 92); g.font = '900 64px Georgia, serif'; g.fillText('OUCH!', 0, 4); g.restore();
  });
/** el papel que se desenrolla del marco al suelo y corre hacia nosotros */
const TIRA = () =>
  ctex('tiraR', 420, 420, (g) => {
    g.fillStyle = '#f8e9c6'; g.fillRect(0, 0, 420, 420);
    g.fillStyle = 'rgba(190,140,70,0.35)'; g.fillRect(0, 0, 16, 420); g.fillRect(404, 0, 16, 420);
    g.lineCap = 'round';
    for (let i = 0; i < 6; i++) { const y = 35 + i * 70; g.strokeStyle = 'rgba(58,36,48,0.85)'; g.lineWidth = 11; let x = 44; for (let k = 0; k < 3; k++) { const b = x + 28 + 58 * hh(k, i); g.beginPath(); g.moveTo(x, y); g.lineTo(b, y); g.stroke(); x = b + 24; } g.fillStyle = '#c81e1e'; g.font = '900 44px Georgia, serif'; g.textBaseline = 'middle'; g.fillText('£' + (1 + Math.floor(9 * hh(i, 9))), 318, y); }
  });
export const MARCO = { x: 0.35, y: 1.98, z: -2.36, k: 0.86 } as const;
export function pubtreen(M: Mundo) {
  const R = M.root;
  const x0 = -6, x1 = 6, z0 = -2.45, H = 3.04;
  const mu: OpcEscultura = { luz: 0.55 };
  piso(R, 'cubiertar', x0, x1, z0, 9, { luz: 0.45, tinte: '#d8b088', brillo: '#a07040', pulido: 40 });
  pared(R, 'muropub', [x0, z0], [x1, z0], H, mu);
  pared(R, 'muropub', [x0, 9], [x0, z0], H, mu);
  pared(R, 'muropub', [x1, z0], [x1, 9], H, mu);
  // techo de tablas entre vigas de barco, con jarras colgadas
  lamina(R, 'cubiertar', [x0, x1], [z0, 9], 1, 1, (u, w) => [u, H + 0.02, w], { luz: 0.6, tinte: '#ffe6c0', brillo: '#a07040', pulido: 30 });
  const vi = lam('vigaP', () => ({ color: '#84502a', emissive: '#4a2810', emissiveIntensity: 0.6 }));
  for (let i = 0; i < 9; i++) caja(R, 0.24, 0.22, 9 - z0, vi, x0 + 0.72 + i * 1.32, H - 0.2, (9 + z0) / 2);
  // la chimenea encendida, la barra y dos banquetas
  ponerEscultura(R, 'chimeneap', -1.85, 0, z0 + 0.42, 0.92, 0, { luz: 0.55 });
  llamas(M, R, [{ p: [-1.97, 0.42, z0 + 0.62], k: 3.4 }, { p: [-1.72, 0.42, z0 + 0.60], k: 2.9 }, { p: [-1.85, 0.44, z0 + 0.66], k: 4.0 }, { p: [-2.7, 2.36, z0 + 0.42], k: 0.8 }, { p: [-1.0, 2.36, z0 + 0.42], k: 0.8 }]);
  const lu = halo(R, -1.85, 0.75, z0 + 0.75, '#ff9a3a', 2.6, 0.75);
  M.anim.push((t) => lu.scale.setScalar(2.5 + 0.2 * Math.sin(t * 9) + 0.12 * Math.sin(t * 23)));
  ponerEscultura(R, 'barrar', 3.15, 0, -0.75, 1, -0.42, { ...MADERA, luz: 0.55 });
  // la lámpara, que alumbra el marco
  const T = MARCO, oro = lam('laton', () => ({ color: '#d8a63c' }));
  barra(R, [T.x, H - 0.2, z0 + 0.12], [T.x, H - 0.14, z0 + 0.46], 0.02, oro);
  const pa = mesh(new THREE.CylinderGeometry(0.05, 0.13, 0.14, 18), oro);
  pa.position.set(T.x, H - 0.24, z0 + 0.46);
  R.add(pa);
  halo(R, T.x, H - 0.33, z0 + 0.50, '#fff0c0', 0.42, 0.9);
  cono(R, [T.x, H - 0.3, z0 + 0.46], [T.x, 1.15, z0 + 0.16], 0.1, 0.95, '#fff0c8', 0.16);
  // la cuenta en su marco
  ponerEscultura(R, 'marcor', T.x, T.y, z0 + 0.03, T.k, 0, ORO);
  const hoja = new THREE.Mesh(new THREE.PlaneGeometry(1.14 * T.k, 1.44 * T.k), papel('cuentaH', CUENTA, 0.96));
  hoja.position.set(T.x, T.y, z0 + 0.075);
  R.add(hoja);
  // …y el resto, que se desenrolla hasta el suelo
  const yb = T.y - 0.78 * T.k, zp = z0 + 0.20, w = 0.72 * T.k, Lt = yb + 4.3, N = 60;
  const sitio = (s: number): [number, number] => { const c = 0.16, a = yb - c; if (s < a) return [yb - s, zp]; const q = s - a, L = (c * PI) / 2; if (q < L) { const u = q / c; return [c - c * Math.sin(u) + 0.014, zp + c - c * Math.cos(u)]; } return [0.014, zp + c + q - L]; };
  const geo = new THREE.PlaneGeometry(1, 1, 1, N), at = geo.attributes.position as THREE.BufferAttribute, uv = geo.attributes.uv as THREE.BufferAttribute;
  const tm = TIRA().clone();
  tm.wrapS = tm.wrapT = THREE.RepeatWrapping;
  tm.needsUpdate = true;
  const tira = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: tm, color: '#f0e8d8', side: THREE.DoubleSide }));
  const rollo = mesh(new THREE.CylinderGeometry(1, 1, w + 0.02, 22), lam('rolloP', () => ({ color: '#f0dcae' })));
  rollo.rotation.z = PI / 2;
  R.add(tira, rollo);
  M.anim.push((t) => {
    const f = t * 30, u = uno((f - GOLPE.cuenta) / 26), s1 = Lt * (u < 1 ? 1 - (1 - u) ** 1.7 : 1);
    tira.visible = rollo.visible = s1 > 0.02;
    for (let j = 0; j <= N; j++) {
      const s = (s1 * j) / N, [y, z] = sitio(s);
      for (const i of [0, 1]) { at.setXYZ(j * 2 + i, T.x + (i - 0.5) * w, y, z); uv.setXY(j * 2 + i, i, -s / w); }
    }
    at.needsUpdate = uv.needsUpdate = true;
    geo.computeVertexNormals();
    const [y, z] = sitio(s1), r = 0.045 + 0.13 * (1 - s1 / Lt) + 0.02, suelo = s1 > yb;
    rollo.scale.set(r, 1, r);
    rollo.position.set(T.x, suelo ? r + 0.01 : y - r * 0.5, suelo ? z : z + r);
    rollo.rotation.x = -s1 / r;
  });
  polvillo(M, 50, [-0.6, 1.6, -0.6], [5, 2.6, 3], '#ffd8a0', 0.4);
  M.base = { mundo: 0.95, figuras: 0.97 };
}
void di;
