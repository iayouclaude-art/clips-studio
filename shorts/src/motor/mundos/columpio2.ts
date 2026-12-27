// Los otros lugares del vídeo del columpio (27-12-2026): el paseo marítimo de Atlantic City con el pabellón «Haunted Swing» (de día y al
// anochecer), los dos trenes en la estación y la Oktoberfest de noche con la casa de la bruja, la carpa de la cerveza y la noria.
import * as THREE from 'three';
import { NOINK } from '../skill/ink';
import { ctex } from '../skill/paint';
import type { Outfit } from '../skill/toon';
import { crearPersonaje, type Rasgos } from '../reparto';
import { E, G as GOLPE, di, monedaEn } from '../../videos/columpio/tiempos';
import { escultura, lamina, ponerEscultura, type OpcEscultura } from '../esculturas';
import type { Mundo } from './base';
import { caja, col, glow, halo, hh, lam, mesh, rayo } from './kit';
import { suave, uno } from './londres';
import { gaviotas, gestosDe, mar } from './roca';
import { polvillo } from './sumo';
import { gentio, type Sitio } from './gentio';

const PI = Math.PI;
type P3 = [number, number, number];
const MAD: OpcEscultura = { luz: 0.46, brillo: '#5a4030', pulido: 20 };
const ORO: OpcEscultura = { luz: 0.52, propia: 0.05, brillo: '#ffe0a0', pulido: 46 };
const PINT: OpcEscultura = { luz: 0.54, brillo: '#c8b0a0', pulido: 26 };

const COL = ['#e2457a', '#2fa8d8', '#f28a1e', '#3f9a4a', '#8a4ac2', '#d2342c', '#e8b03a', '#2f7ad8', '#2fa87a', '#c9502a', '#5a62c8', '#b84a8a'];
const PEL = ['#6a4028', '#2a1d2c', '#b5521f', '#d9a050', '#8a8494', '#ece6f2', '#3a2a22', '#a8441a'];
const vestir = (L: Partial<Rasgos>[], base: Partial<Rasgos> = {}): Outfit[] =>
  L.map((r, i) => crearPersonaje('gf' + i, '', 'persona', { piel: '#f8f3ee', zapatos: '#2a1d2c', colorPelo: PEL[(i * 3 + (i >> 3)) % 8], ...base, ...r }).outfit);
/** 24 paseantes de 1894: canotiers, bombines, sombreros con frutas, blusas de farol, niños de marinero */
export const gente1894 = () =>
  vestir(Array.from({ length: 24 }, (_, i) => {
    const c = COL[(i * 5) % 12], c2 = COL[(i * 5 + 4) % 12], v = i >= 12;
    return ([
      { pelo: 'corto', chaqueta: '#fff6e6', cuello: '#ffffff', pajarita: c2, pantalon: '#f0dcb4', cara: v ? 'bigote' : 'nada', feria: { canotier: ['#ffd98c', c], rayas: c } },
      { pelo: 'largo', chaqueta: c, vestido: true, feria: { frutas: [c2, '#ffd23c'], farol: c } },
      { robusto: v, pelo: 'corto', chaqueta: v ? '#6a5a7a' : '#8a5a34', cuello: '#ffffff', pajarita: c, pantalon: '#4a4458', cara: 'barba', feria: { bombin: [v ? '#6a4a3a' : '#3a3048', c], cuadros: ['#e8c88a', '#4a2a2c'] } },
      { pelo: 'mono', chaqueta: c, vestido: true, cuello: '#ffffff', feria: { farol: v ? '#ffffff' : c2, lazo: c2 } },
      { edad: 'nino', pelo: 'corto', chaqueta: '#ffffff', pantalon: '#3a62b8', ...(v ? { vestido: true } : {}), feria: { marinera: [c, c2], ...(v ? { lazo: c2, trenzas: '#d9a050' } : { gorra: '#5a6a9a' }) } },
      { pelo: 'corto', chaqueta: c2, pantalon: '#5a4a3c', robusto: v, cara: v ? 'bigote' : 'nada', feria: { gorra: v ? '#8a6a44' : '#5a7a5c', tirantes: c } },
    ] as Partial<Rasgos>[])[i % 6];
  }));
/** 24 de la Oktoberfest de hoy: sombreros tiroleses, dirndls y gente con sudadera */
export const genteHoy = () =>
  vestir(Array.from({ length: 24 }, (_, i) => {
    const c = COL[(i * 5) % 12], c2 = COL[(i * 5 + 4) % 12], v = i >= 12;
    return ([
      { pelo: 'corto', chaqueta: '#ffffff', cuello: '#ffffff', pantalon: '#8a5a2c', cara: v ? 'barba' : 'nada', robusto: v, feria: { tiroles: [v ? '#6a5a4a' : '#2f7a4a', c], cuero: '#8a5a2c' } },
      { pelo: 'corto', chaqueta: '#ffffff', vestido: true, feria: { trenzas: v ? '#6a3a20' : '#e8a83c', dirndl: [c, c2, '#ffd23c'], farol: '#ffffff' } },
      { pelo: 'pincho', chaqueta: c, capucha: 'abajo', pantalon: '#3a4a7a', zapatos: '#f4f1ea' },
      { pelo: 'largo', chaqueta: '#ffffff', vestido: true, feria: { dirndl: [c2, c, '#ffffff'], farol: '#ffffff', ...(v ? { lazo: c } : {}) } },
      { pelo: 'corto', chaqueta: '#ffffff', cuello: '#ffffff', pantalon: '#6a4a2c', robusto: true, cara: 'bigote', feria: { tiroles: ['#7a2f3a', c2], cuero: '#6a4a2c' } },
      { edad: v ? 'nino' : 'adulto', pelo: 'rizado', chaqueta: c2, pantalon: '#4a3a5a', cara: v ? 'nada' : 'gafas' },
    ] as Partial<Rasgos>[])[i % 6];
  }));

/** 24 viajeros del tren de al lado: nadie va de amarillo, que es el color del nuestro */
const genteTren = () => {
  const C = ['#2fa8d8', '#e2457a', '#3f9a4a', '#8a4ac2', '#d2342c', '#2f7ad8', '#2fa87a', '#5a62c8'];
  return vestir(Array.from({ length: 24 }, (_, i) => ({
    pelo: (['largo', 'corto', 'rizado', 'corto', 'largo', 'corto'] as const)[i % 6], colorPelo: ['#c8542c', '#2a2030', '#5a3420', '#d8d2c8', '#2a2030', '#e0a83c', '#7a3a2a'][i % 7],
    chaqueta: C[(i * 3 + 1) % 8], cara: (['nada', 'gafas', 'nada', 'bigote', 'gafas', 'barba'] as const)[i % 6], robusto: i % 6 === 3,
  } as Partial<Rasgos>)));
};

/** noria: el aro, y las cestas que cuelgan siempre derechas */
function noria(M: Mundo, R: THREE.Object3D, x: number, y: number, z: number, k: number, yaw: number, w: number, o: OpcEscultura) {
  const G = new THREE.Group(), A = new THREE.Group(), cestas: THREE.Object3D[] = [];
  G.position.set(x, y, z);
  G.rotation.y = yaw;
  G.scale.setScalar(k);
  R.add(G);
  G.add(A);
  A.add(escultura('noriac', o));
  for (let i = 0; i < 10; i++) {
    const c = escultura('cestac', o);
    c.scale.setScalar(0.92);
    G.add(c);
    cestas.push(c);
  }
  M.anim.push((t) => {
    const a = w * t;
    A.rotation.z = a;
    cestas.forEach((c, i) => {
      const b = a + (i * PI) / 5;
      c.position.set(4.45 * Math.cos(b), 4.45 * Math.sin(b), 0);
      c.rotation.z = 0.09 * Math.sin(t * 1.3 + i * 1.7);
    });
  });
  return G;
}
/** ristra de bombillas (o de banderines de color) que cuelga entre dos puntos */
function ristra(R: THREE.Object3D, a: P3, b: P3, n: number, cae: number, colores: string[], r = 0.085, brillo = 0.5) {
  const cable = lam('cableF', () => ({ color: '#2a1c34' })), pts: THREE.Vector3[] = [];
  for (let i = 0; i <= n; i++) { const u = i / n; pts.push(new THREE.Vector3(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - cae * 4 * u * (1 - u), a[2] + (b[2] - a[2]) * u)); }
  const q = mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), n * 2, 0.018, 6), cable, false);
  R.add(q);
  for (let i = 1; i < n; i++) {
    const c = colores[i % colores.length], p = pts[i], m = mesh(new THREE.SphereGeometry(r, 14, 10).scale(1, 1.25, 1), glow(c), false);
    m.position.set(p.x, p.y - r * 1.1, p.z);
    R.add(m);
    if (brillo && i % 2) halo(R, p.x, p.y - r, p.z + 0.05, c, r * 9, brillo);
  }
}
/** punta a rayas: tejado de puesto de feria */
const RAYAS = (a: string, b: string) => ctex('rayasF' + a + b, 512, 128, (g) => { for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? a : b; g.fillRect(i * 32, 0, 32, 128); g.fillStyle = 'rgba(40,10,40,0.18)'; g.fillRect(i * 32, 0, 3, 128); } });
function puesto(R: THREE.Object3D, x: number, z: number, r: number, h: number, a: string, b: string) {
  const G = new THREE.Group(), m = lam('puestoF' + a + b, () => ({ map: RAYAS(a, b), emissive: '#ffffff', emissiveMap: RAYAS(a, b), emissiveIntensity: 0.25 }));
  G.position.set(x, 0, z);
  R.add(G);
  const t = mesh(new THREE.ConeGeometry(r * 1.22, h * 0.62, 48, 1), m); t.position.y = h * 0.62 + h * 0.31; G.add(t);
  const c = mesh(new THREE.CylinderGeometry(r, r, h * 0.62, 48, 1), m); c.position.y = h * 0.31; G.add(c);
  const e = mesh(new THREE.TorusGeometry(r * 1.2, 0.09 * r, 10, 48).rotateX(PI / 2), lam('orlaF', () => ({ color: '#ffd23c' }))); e.position.y = h * 0.62; G.add(e);
  const p = mesh(new THREE.SphereGeometry(0.11 * r, 20, 14), glow('#ffe08a')); p.position.y = h * 1.26; G.add(p);
  return G;
}

// ================================================================================================ Atlantic City
/** plano del fondo de una puerta: penumbra granate con un resplandor cálido dentro */
const ADENTRO = (a: string, b: string) => ctex('adentroF' + a, 256, 512, (g) => { g.fillStyle = a; g.fillRect(0, 0, 256, 512); const q = g.createRadialGradient(128, 330, 10, 128, 330, 230); q.addColorStop(0, b); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(0, 0, 256, 512); });
export const PAB = { z: -8 } as const;
export function paseomar(M: Mundo, v: number) {
  const R = M.root, tarde = v === 1, TI = tarde ? '#ffd8d8' : undefined;
  const o = (q: OpcEscultura): OpcEscultura => (TI ? { ...q, tinte: q.tinte ?? TI } : q);
  // el mar, la playa y el paseo de tablas
  const hondo = new THREE.Group();
  hondo.position.set(0, 26 - 2.4, 1000); // mar() lo pone a −26 y mirando a −z
  R.add(hondo);
  mar(M, hondo, tarde
    ? { cerca: '#8a4aa0', medio: '#6a4ab0', lejos: '#ff9a8a', espuma: '#ffd0c8', sol: '#fff0b0', dir: [0.5, -1] }
    : { cerca: '#17b8b4', medio: '#1a84c4', lejos: '#7cc6ec', espuma: '#f4fffa', sol: '#ffffff', dir: [0.6, -1] });
  const arena = mesh(new THREE.PlaneGeometry(60, 260, 40, 60).rotateX(-PI / 2), lam('arenaC' + v, () => ({ color: tarde ? '#e8a890' : '#f4dc9c' })));
  { const p = arena.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i) - 9, z = p.getZ(i); p.setY(i, -1.25 - 2.2 * suave((x - 15 - 2.4 * Math.sin(z * 0.11)) / 12) + 0.07 * Math.sin(x * 1.3 + z * 0.4) * Math.sin(z * 0.9)); p.setX(i, x); } arena.geometry.computeVertexNormals(); }
  arena.position.z = -70;
  R.add(arena);
  lamina(R, 'cubiertar', [0, 74], [-7.2, 6.6], 1, 1, (u, w) => [w, 0, 40 - 74 + u], o({ luz: 0.46, tinte: tarde ? '#ffc8b0' : '#ffe2c0', brillo: '#6a5038', pulido: 10 }));
  caja(R, 0.3, 1.5, 74, lam('cantoC', () => ({ color: '#9a6a44' })), 6.62, -1.52, 3);
  for (let i = 0; i < 26; i++) ponerEscultura(R, 'barandac', 6.35, 0, 34 - i * 2.4 - 1.2, 1, PI / 2, o(PINT));
  // las tiendas de la izquierda, con sus toldos
  lamina(R, 'tiendasc', [0, 72], [0, 5.4], 1, 1, (u, w) => [-7.0, w, 40 - u], o({ luz: 0.55 }));
  caja(R, 9, 5.4, 72, lam('traserasC', () => ({ color: '#a8604a' })), -11.6, 0, 4);
  // el pabellón
  const Z = PAB.z;
  ponerEscultura(R, 'pabellonc', 0, 0, Z, 1, 0, o({ luz: 0.56, brillo: '#ffe8c0', pulido: 30 }));
  const dentro = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 5.2), new THREE.MeshBasicMaterial({ map: ADENTRO('#2c0c1c', tarde ? 'rgba(255,170,80,0.75)' : 'rgba(230,110,60,0.5)'), fog: false }));
  dentro.position.set(0, 2.4, Z - 1.5);
  R.add(dentro);
  lamina(R, 'costadoc', [0, 12], [0, 7.5], 1, 1, (u, w) => [4.25, w, Z - 0.2 - u], o(MAD));
  lamina(R, 'costadoc', [0, 12], [0, 7.5], 1, 1, (u, w) => [-4.25, w, Z - 12.2 + u], o(MAD));
  const tej = mesh(new THREE.BoxGeometry(8.7, 0.3, 12), lam('tejadoC', () => ({ color: tarde ? '#b04a5c' : '#c8404a' }))); tej.position.set(0, 7.4, Z - 6.4); R.add(tej);
  const sol = ponerEscultura(R, 'cuboc', 0, 7.30, Z + 0.55, 2.5, 0, ORO);
  M.anim.push((t) => (sol.rotation.z = -0.9 * t));
  ponerEscultura(R, 'caseta', 5.0, 0, Z + 1.7, 0.92, -0.35, o(PINT));
  for (const s of [-1, 1]) ponerEscultura(R, 'globos', s * 4.4, 3.0, Z + 1.0, 0.95, s * 0.4, o({ luz: 0.6 }));
  // el embarcadero con su noria
  const T = new THREE.Group();
  T.position.set(9, -2.4, -62);
  R.add(T);
  const pil = lam('pilotesC', () => ({ color: tarde ? '#7a4a6a' : '#8a6a50' }));
  caja(T, 74, 0.7, 11, lam('muelleC', () => ({ color: tarde ? '#b87a80' : '#d8b080' })), 30, 3.6, 0);
  for (let i = 0; i < 15; i++) for (const z of [-4.4, 4.4]) { const q = mesh(new THREE.CylinderGeometry(0.34, 0.4, 5.4, 14), pil); q.position.set(-5 + i * 5, 1.2, z); T.add(q); }
  noria(M, T, 12, 17.6, 0, 2.7, -0.5, 0.16, o({ luz: 0.6 }));
  for (const s of [-1, 1]) for (const zz of [-2.6, 2.6]) { const q = mesh(new THREE.CylinderGeometry(0.28, 0.4, 15.6, 14), lam('patasN', () => ({ color: '#f4ead8' }))); q.position.set(12 + s * 3.4 + zz * 0.45, 10.6, zz * 0.85); q.rotation.z = s * 0.44; T.add(q); }
  puesto(T, 27, 0, 4, 9, '#e2404a', '#fff4e0').position.y = 4.2;
  puesto(T, 38, 0, 3.4, 7.6, '#2f9ad8', '#fff4e0').position.y = 4.2;
  puesto(T, -2, 0, 3, 6.6, '#f2a21e', '#fff4e0').position.y = 4.2;
  // sombrillas en la playa
  for (let i = 0; i < 16; i++) { const x = 9 + 10 * hh(i, 3), z = -30 + 46 * hh(i, 4); ponerEscultura(R, 'sombrillaf', x, -1.3, z, 1.15 + 0.3 * hh(i, 5), 6 * hh(i, 6), o({ luz: 0.55 })); }
  // banderines o bombillas de lado a lado del paseo
  const cs = tarde ? ['#ffe08a', '#ff9a7a', '#fff2c0'] : ['#ff5a5a', '#ffd23c', '#3aa8f0', '#5ac46a', '#ff8ac0'];
  const PZ = [-4.6, 1.4, 7.4, 13.4, 19.4, 25.4], poste = lam('posteC', () => ({ color: tarde ? '#f0c8b8' : '#f4ead8' }));
  for (let i = 0; i < PZ.length; i++) {
    for (const s of [-1, 1]) {
      const x = s < 0 ? -6.3 : 6.1;
      if (i) ristra(R, [x, 5.0, PZ[i - 1]], [x, 5.0, PZ[i]], 9, 0.75, cs, tarde ? 0.10 : 0.12, tarde ? 0.55 : 0);
      const p = mesh(new THREE.CylinderGeometry(0.07, 0.10, 5.1, 24), poste); p.position.set(x, 2.55, PZ[i]); R.add(p);
      const b = mesh(new THREE.SphereGeometry(0.17, 28, 18), lam('bolaP', () => ({ color: '#ffd24a' }))); b.position.set(x, 5.2, PZ[i]); R.add(b);
    }
  }
  // la moneda de la entrada: del cliente a la palma del pregonero, dando vueltas en el aire (su sitio sale de tiempos.ts, igual que las manos)
  const moneda = new THREE.Group();
  const oroM = lam('oroM', () => ({ color: '#ffc42e', emissive: '#b87a00' })), oroM2 = lam('oroM2', () => ({ color: '#ffeb9a', emissive: '#d8a840' }));
  moneda.add(mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.02, 48).rotateX(PI / 2), oroM), mesh(new THREE.TorusGeometry(0.083, 0.012, 12, 48), oroM2));
  const estr = new THREE.Shape(); // una estrella plana por las dos caras: con relieve, la tinta le pinta rayitas sueltas
  for (let i = 0; i < 10; i++) { const r = i % 2 ? 0.023 : 0.052, w = (i * PI) / 5; if (i) estr.lineTo(r * Math.sin(w), r * Math.cos(w)); else estr.moveTo(0, r); }
  moneda.add(mesh(new THREE.ShapeGeometry(estr).translate(0, 0, 0.0112), oroM2), mesh(new THREE.ShapeGeometry(estr).rotateY(PI).translate(0, 0, -0.0112), oroM2));
  R.add(moneda);
  M.anim.push((t) => {
    const f = t * 30, m = monedaEn(f);
    moneda.visible = !tarde && f >= E.s05 && f < E.s06;
    moneda.position.set(m.x, m.y, -1.99);
    moneda.rotation.y = m.giro;
  });
  gaviotas(M, R, 8, [14, 11, -30], 57);
  M.base = tarde ? { mundo: 0.95, figuras: 0.98 } : { mundo: 0.9, figuras: 0.95 };
  if (tarde) {
    M.focos = [{ p: [0, 3.4, Z + 2.2], r: 8.5, color: '#ffb060', k: 0.55 }, { p: [0, 6.4, Z + 3], r: 7, color: '#ffd090', k: 0.4 }];
    for (let i = 0; i < 12; i++) { const u = i / 11; halo(R, -3.5 + 7 * u, 7.62 + 0.5 * Math.sin(PI * u), Z + 0.8, '#ffd070', 0.9, 0.5); halo(R, -3.5 + 7 * u, 5.28, Z + 0.9, '#ffd070', 0.8, 0.45); }
  }
  // los paseantes: a los lados del pasillo que lleva a la puerta, mirando a cámara los que se van y de fiesta los demás
  const g = gestosDe(gente1894(), [['quieto', ['smile', 'grin', 'wow', 'smile_closed'], 0.5], ['celebrar', ['laugh', 'wow'], 0], ['senalar', ['wow', 'grin'], 0.6], ['asustarse', ['shock', 'scared'], 0], ['carcajada', ['laughcry', 'laugh'], 0]]);
  const L: Sitio[] = [];
  for (let j = 0; j < 13; j++) for (let i = 0; i < 9; i++) {
    const z = Z + 2.6 + j * 1.35 + 0.5 * (hh(i + j * 9, 1) - 0.5), x = -5.9 + i * 1.42 + (j % 2) * 0.6 + 0.4 * (hh(i + j * 9, 2) - 0.5);
    if (Math.abs(x) < 1.75 + 0.10 * j || x > 5.7) continue;
    L.push({ x, y: 0, z, quien: (i * 5 + j * 7) % 24, k: 0.94 + 0.12 * hh(i + j * 9, 3), lejos: 0.2 * hh(i, 4) });
  }
  const gen = gentio(R, L, g, M.anim, 5);
  gen.cerca.setRGB(1.0, tarde ? 0.93 : 0.98, tarde ? 0.92 : 0.94);
  gen.lejos.setRGB(0.92, 0.9, 0.98);
  M.anim.push((t) => {
    const f = t * 30;
    gen.animo = tarde ? 0.6 : 0.5;
    gen.gestos = tarde ? [2, 4] : [1, 2];
    // la fila de delante no tapa a los que salen ni a la niña
    L.forEach((p, i) => gen.pon(i, p.x, 0, p.z, tarde && p.z > -1.5 ? 0 : 1));
    void f;
  });
}

// ================================================================================================ los dos trenes
/** cuánto se ha ido el tren de al lado (m) */
export const iTren = (f: number) => { const d = Math.max(0, f - GOLPE.tren[0]); return -0.0037 * d * d; };
/** el brillo del cristal de nuestra ventana: dos franjas inclinadas, recortadas al hueco de esquinas redondas */
const CRISTAL = () =>
  ctex('cristalT', 920, 440, (g) => {
    g.beginPath(); g.roundRect(4, 4, 912, 432, 78); g.clip();
    for (const [x, w, a] of [[600, 92, 0.30], [716, 30, 0.24], [250, 60, 0.22]]) {
      g.fillStyle = `rgba(255,255,255,${a})`;
      g.beginPath(); g.moveTo(x + 150, 0); g.lineTo(x + 150 + w, 0); g.lineTo(x - 150 + w, 440); g.lineTo(x - 150, 440); g.fill();
    }
  });
/** centro de nuestra ventana: corrida a la izquierda para que se vea su borde derecho y se entienda que lo de fuera es otro tren */
const VX = -0.74;
export function trenesc(M: Mundo) {
  const R = M.root;
  ponerEscultura(R, 'trenac', VX, 0, 0, 1, 0, { luz: 0.52, tinte: '#e8b888', brillo: '#ffe8c8', pulido: 30 });
  for (const s of [-1, 1]) caja(R, 2, 2.62, 0.2, lam('paredT', () => ({ color: '#cfa074' })), VX + s * 3.1, 0, -0.1);
  const vid = new THREE.Mesh(new THREE.PlaneGeometry(2.30, 1.10), new THREE.MeshBasicMaterial({ map: CRISTAL(), transparent: true, depthWrite: false, fog: false }));
  vid.position.set(VX, 1.46, 0.0);
  vid.layers.set(NOINK);
  R.add(vid);
  const moq = mesh(new THREE.PlaneGeometry(6, 6).rotateX(-PI / 2), lam('moquetaT', () => ({ color: '#3a4a7c' }))); moq.position.set(0, 0, 3); R.add(moq);
  const te = mesh(new THREE.PlaneGeometry(6, 6).rotateX(PI / 2), lam('techoT', () => ({ color: '#e8c8a0' }))); te.position.set(0, 2.6, 3); R.add(te);
  for (const x of [-1.2, 0.2, 1.6]) caja(R, 0.9, 0.05, 0.26, glow('#fff6e0'), x, 2.55, 0.9);
  ponerEscultura(R, 'asientoc', -0.92, 0, 0.78, 1, -1.02, { luz: 0.56 });
  ponerEscultura(R, 'asientoc', 1.72, 0, 0.62, 1, -2.12, { luz: 0.56 });
  // el andén y la estación, que no se mueven
  const Z = -6.6;
  lamina(R, 'andenc', [-14.4, 14.4], [0, 4.4], 1, 1, (u, w) => [u, 0.35 + w, Z - 4.2], { luz: 0.6 });
  lamina(R, 'andenlosa', [-14.4, 14.4], [0, 4.6], 1, 1, (u, w) => [u, 0.35, Z + 0.4 - w], { luz: 0.55 });
  caja(R, 30, 0.12, 0.3, lam('bordeT', () => ({ color: '#ffd23c' })), 0, 0.36, Z + 0.3);
  caja(R, 30, 1.2, 0.2, lam('mureteT', () => ({ color: '#8a8494' })), 0, -0.85, Z + 0.45);
  ponerEscultura(R, 'relojest', 1.0, 3.75, Z - 2.4, 1.15, 0, { luz: 0.6 });
  ponerEscultura(R, 'bancotubo', -2.7, 0.35, Z - 3.2, 1.0, 0, { luz: 0.55 });
  ponerEscultura(R, 'papelera', 2.9, 0.35, Z - 3.2, 1.0, 0, { luz: 0.55 });
  caja(R, 40, 0.1, 12, lam('viaT', () => ({ color: '#6a6470' })), 0, -1.0, -4);
  // el tren de al lado
  const N = new THREE.Group();
  N.position.set(0, 0, -2.3);
  R.add(N);
  const X0 = -18, n = 4;
  for (let i = 0; i < n; i++) {
    ponerEscultura(N, 'trenbc', X0 + i * 6, -0.55, 0, 1, 0, { luz: 0.66, brillo: '#e8f0f8', pulido: 34 });
    lamina(N, 'trenic', [0, 6], [0, 2.4], 1, 1, (u, w) => [X0 + i * 6 + u, 0.1 + w, -1.25], { luz: 0.62, propia: 0.05 });
  }
  caja(N, 0.12, 3.1, 1.3, lam('colaT', () => ({ color: '#2a3a7a' })), X0 + n * 6 + 0.02, -0.45, -0.62);
  for (const y of [0.1, 2.55]) caja(N, n * 6, 0.08, 1.2, lam('pisoT', () => ({ color: '#4a5080' })), X0 + n * 3, y, -0.64);
  const L: Sitio[] = [];
  for (let i = 0; i < n * 2; i++) for (const d of [-0.48, 0.5]) L.push({ x: X0 + 1.5 + i * 3 + d, y: 0.02, z: -2.3 - 0.62, quien: (i * 7 + (d > 0 ? 3 : 0)) % 24, k: 0.98 });
  const g = gentio(R, L, gestosDe(genteTren(), [['quieto', ['smile', 'bored', 'neutral', 'smile_closed'], 0.5], ['saludar', ['grin', 'smile'], 0.4], ['quieto', ['grin', 'laugh'], 0.4]]), M.anim, 3);
  g.sombra.visible = false;
  M.anim.push((t) => {
    const f = t * 30, s = iTren(f);
    N.position.x = s;
    N.visible = g.mesh.visible = f < E.s19;
    g.animo = 0.35;
    g.gestos = [1, 2];
    L.forEach((p, i) => g.pon(i, p.x + s, p.y!, p.z, 1));
  });
  M.base = { mundo: 0.92, figuras: 0.97 };
}

// ================================================================================================ la Oktoberfest
export const BRUJA = { x: -2.2, z: -9 } as const;
/** la jarra en la que cae el sombrero */
export const CERVEZA = { x: -0.88, z: -2.1 } as const;
export function oktober(M: Mundo, v: number) {
  const R = M.root;
  lamina(R, 'empedrado', [-60, 60], [0, 90], 1, 1, (u, w) => [u, 0, 26 - w], { luz: 0.45, tinte: '#d8a8c0' });
  ponerEscultura(R, 'brujac', BRUJA.x, 0, BRUJA.z, 1, 0.06, { luz: 0.6, propia: 0.10, brillo: '#c0a0ff', pulido: 24 });
  const dentro = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 4.6), new THREE.MeshBasicMaterial({ map: ADENTRO('#160a2c', 'rgba(150,255,120,0.7)'), fog: false }));
  dentro.position.set(BRUJA.x, 2.2, BRUJA.z - 1.3);
  R.add(dentro);
  ponerEscultura(R, 'carpac', 7.6, 0, -10.5, 1.12, -0.34, { luz: 0.6, propia: 0.08 });
  const dc = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 4), new THREE.MeshBasicMaterial({ map: ADENTRO('#5a2a10', 'rgba(255,200,100,0.95)'), fog: false }));
  dc.position.set(7.9, 2, -11.9); dc.rotation.y = -0.34; R.add(dc);
  // la jarra gigante del reclamo
  const jar = ponerEscultura(R, 'jarrag', 3.2, 0.5, -8.4, 2.7, -0.4, { luz: 0.62, propia: 0.10, brillo: '#fff4d0', pulido: 60 });
  void jar;
  caja(R, 2.6, 0.5, 2.6, lam('peanaO', () => ({ color: '#8a5a34' })), 3.2, 0, -8.4);
  // la noria, gigante, y las puntas de los puestos
  noria(M, R, 9, 19.5, -44, 3.9, -0.12, 0.2, { luz: 0.62, propia: 0.16 });
  for (const s of [-1, 1]) { const q = mesh(new THREE.CylinderGeometry(0.4, 0.6, 21, 14), lam('patasO', () => ({ color: '#f0e0ff' }))); q.position.set(9 + s * 4.4, 9.6, -46.5); q.rotation.z = s * 0.42; R.add(q); }
  const pu: [number, number, number, number, string, string][] = [[-17, -22, 4.4, 9, '#e2404a', '#fff0d8'], [-9.5, -27, 4, 10, '#3a7ae0', '#fff0d8'], [1.5, -26, 3.6, 8.4, '#2fae6a', '#fff0d8'], [20, -24, 4.8, 10.5, '#f2a21e', '#fff0d8'], [28, -32, 5, 12, '#c04ad0', '#fff0d8'], [-27, -34, 5.4, 12.5, '#f28a1e', '#fff0d8']];
  for (const [x, z, r, h, a, b] of pu) { puesto(R, x, z, r, h, a, b); halo(R, x, h * 1.2, z + 2, '#ffd890', 7, 0.35); }
  // las bombillas, de lado a lado
  const bo = ['#ffe08a', '#ff8a8a', '#8ae0ff', '#ffe08a', '#a8ff9a', '#ffb0f0'];
  const P = lam('posteO', () => ({ color: '#4a2a5a' }));
  for (const [z, y] of [[-6.4, 9.0], [-1.5, 7.6], [4, 7.2], [9.5, 7.2]] as const) {
    ristra(R, [-9.5, y, z], [1.2, y + 0.4, z - 0.6], 15, 1.0, bo, 0.115, 0.55);
    ristra(R, [1.2, y + 0.4, z - 0.6], [11.5, y, z], 15, 1.0, bo, 0.115, 0.55);
    for (const x of [-9.5, 11.5]) { const q = mesh(new THREE.CylinderGeometry(0.08, 0.1, y + 0.2, 16), P); q.position.set(x, y / 2, z); R.add(q); }
  }
  for (const [x, z, g] of [[-6.6, -3.4, 0.25], [6.9, -4.6, -0.2], [7.4, -1.2, -0.12], [-7.2, 0.4, 0.2]] as const) {
    ponerEscultura(R, 'mesac', x, 0, z, 1, g, MAD);
    for (const k of [-0.7, 0.1, 0.8]) ponerEscultura(R, 'jarrag', x + k * Math.cos(g), 0.80, z - k * Math.sin(g) + 0.08, 0.30, 0.6 * k, { luz: 0.6, propia: 0.08, brillo: '#ffffff', pulido: 60 });
  }
  if (v === 1) { // la jarra de la broma final, encima de un barril de pie
    const b = ponerEscultura(R, 'barrilv', CERVEZA.x, 0.49, CERVEZA.z, 0.6, 0, MAD);
    b.rotation.x = PI / 2;
    ponerEscultura(R, 'jarrag', CERVEZA.x, 0.955, CERVEZA.z, 0.62, 0.35, { luz: 0.66, propia: 0.50, tinte: '#ecfff6', brillo: '#fff4d0', pulido: 60 }); // con luz propia y tinte: el cielo morado dejaba la espuma rosa
  }
  const g = gestosDe(genteHoy(), [['quieto', ['smile', 'grin', 'laugh', 'smile_closed'], 0.5], ['celebrar', ['laugh', 'wow'], 0], ['carcajada', ['laughcry', 'laugh'], 0], ['saludar', ['grin', 'laugh'], 0.5]]);
  const L: Sitio[] = [];
  for (let j = 0; j < 15; j++) for (let i = 0; i < 15; i++) {
    const q = i + j * 15, z = -7.4 + j * 1.3 + 0.5 * (hh(q, 1) - 0.5), x = -11 + i * 1.6 + (j % 2) * 0.7 + 0.5 * (hh(q, 2) - 0.5);
    if (Math.abs(x - (v === 1 ? -1.0 : BRUJA.x * 0.6)) < 2.5 + 0.05 * j || hh(q, 5) < 0.12) continue;
    if ([[-6.6, -3.4], [6.9, -4.6], [7.4, -1.2], [-7.2, 0.4]].some(([a, b]) => Math.abs(x - a) < 1.5 && z - b > -0.45 && z - b < 1.0) || Math.hypot(x - 3.2, z + 8.4) < 2) continue;
    L.push({ x, y: 0, z, quien: Math.floor(hh(q, 6) * 24), k: 0.94 + 0.12 * hh(q, 3), lejos: 0.25 * hh(q, 4) });
  }
  for (let i = 0; i < 90; i++) { const x = -26 + 54 * hh(i, 11), z = -21 + 9 * hh(i, 12); if (x > 2.6 && x < 13) continue; L.push({ x, z, y: 0, quien: Math.floor(hh(i, 13) * 24), k: 1, lejos: 0.6 }); }
  const gen = gentio(R, L, g, M.anim, 8);
  gen.cerca.setRGB(1.0, 0.93, 0.94);
  gen.lejos.setRGB(0.86, 0.72, 0.98);
  M.anim.push(() => { gen.animo = 0.65; gen.gestos = [1, 3]; });
  polvillo(M, 50, [0, 4, 2], [16, 7, 12], '#ffe0a0', 0.4);
  M.base = { mundo: 0.92, figuras: 0.98 };
  M.focos = [
    { p: [BRUJA.x, 3.2, BRUJA.z + 3.2], r: 9.5, color: '#ffb060', k: 0.55 },
    { p: [8.0, 3.0, -6.5], r: 9, color: '#ffc070', k: 0.6 },
    { p: [0, 5.4, 3], r: 10, color: '#ffa0b8', k: 0.3 },
    { p: [BRUJA.x, 2.0, BRUJA.z + 0.6], r: 4.2, color: '#a0ff80', k: 0.5 },
  ];
}
