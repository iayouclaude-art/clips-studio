// Los lugares del vídeo 19 (28-12-2026), el billete chivato de Róterdam: la hamburguesería por dentro (mostrador, pinza, caja naranja
// encima de la puerta), su calle al anochecer con las casas cubo, la comisaría con la luz morada y el marcador, el baño del ladrón y el
// primer plano de la pintura con su código. Los muebles son esculturas (herramientas/figuras_billete.py); lo que se mueve (el billete con
// cara, los ojos de la caja, el chispazo del cable, la lluvia de pintura) va con los cuadros de src/videos/billete/tiempos.ts.
import * as THREE from 'three';
import { NOINK } from '../skill/ink';
import { ctex } from '../skill/paint';
import { INK } from '../skill/toon';
import { NEON, pintaBillete, type CaraBillete } from '../skill/atraco';
import { crearPersonaje, type Rasgos } from '../reparto';
import { ALTO_B, ANCHO_B as ANCHO, CLIP, E, G as GOLPE, billeteEn, di, enBajo, entre, fin, type Bill } from '../../videos/billete/tiempos';
import { lamina, ponerEscultura, recorte, type OpcEscultura } from '../esculturas';
import type { Mundo } from './base';
import { caja, col, glow, halo, hh, lam, mesh } from './kit';
import { barra, cil, letrero, plano, rebote, suave, uno } from './londres';
import { pared, piso } from './japon';
import { gestosDe } from './roca';
import { cono, polvillo } from './sumo';
import { gentio, type Sitio } from './gentio';
import NAV from './arbolnav.json';

const PI = Math.PI;
type P3 = [number, number, number];
/** estrella de fuego pintada (naranja por fuera, casi blanca por dentro) */
const CHISPITA = (R: THREE.Object3D, orden: number) => {
  const map = ctex('chispa19', 128, 128, (x) => {
    x.clearRect(0, 0, 128, 128); x.save(); x.translate(64, 64);
    ([[63, '#b8260a'], [56, '#ff6a10'], [45, '#ffcc2c'], [32, '#fffbe2']] as const).forEach(([r, c]) => {
      x.beginPath();
      for (let i = 0; i < 18; i++) { const a = (i * PI) / 9, q = i % 2 ? r * 0.46 : r * (0.72 + 0.28 * hh(i, 7)); x.lineTo(Math.cos(a) * q, Math.sin(a) * q); }
      x.closePath(); x.fillStyle = c; x.fill();
    });
    x.restore();
  });
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map, transparent: true, depthWrite: false, toneMapped: false, fog: false }));
  s.layers.set(NOINK); s.renderOrder = orden; R.add(s);
  return s;
};
const ACE: OpcEscultura = { luz: 0.55, brillo: '#c8d0e0', pulido: 46 };
const LACA: OpcEscultura = { luz: 0.58, brillo: '#ffd8c0', pulido: 34 };
const RICO: OpcEscultura = { luz: 0.62, propia: 0.06, brillo: '#ffe8c0', pulido: 26 };

// ================================================================================================ el billete con cara y brazos
const BW = 640, BH = 340, MX = 250, MY = 200;
const LIENZO = (cara: CaraBillete, mx: number, my: number, boca: number, brazo: number | null, luz: number, pulgar: number | null) =>
  ctex(`billete19|${cara}|${mx}|${my}|${boca}|${brazo}|${luz}|${pulgar}`, BW + 2 * MX, BH + 2 * MY, (g) => {
    g.lineCap = g.lineJoin = 'round';
    const tubo = (P: [number, number][], w: number, c: string) => { g.beginPath(); g.moveTo(...P[0]); g.quadraticCurveTo(...P[1], ...P[2]); g.lineWidth = w; g.strokeStyle = c; g.stroke(); };
    const mano = (x: number, y: number, a: number, dedo: boolean) => {
      g.save(); g.translate(x, y); g.rotate(a);
      const forma = () => { g.beginPath(); g.arc(0, 0, 32, 0, 7); g.fill(); g.stroke(); };
      g.fillStyle = '#ffffff'; g.strokeStyle = INK; g.lineWidth = 9;
      if (dedo) { g.beginPath(); g.roundRect(8, -30, 82, 27, 13); g.fill(); g.stroke(); }
      forma();
      g.lineWidth = 6; for (const q of [-8, 8]) { g.beginPath(); g.moveTo(8, q); g.lineTo(25, q); g.stroke(); }
      g.restore();
    };
    const y0 = MY + BH * 0.6;
    if (brazo !== null) for (const s of [-1, 1]) {
      const x = MX + (s < 0 ? 12 : BW - 12), sen = brazo === s;
      const c: [number, number] = sen ? [x + s * 90, y0 - 70] : [x + s * 150, y0 + 10], m: [number, number] = sen ? [x + s * 142, y0 - 88] : [x + s * 26, y0 + 108];
      tubo([[x, y0], c, m], 25, INK);
      mano(m[0], m[1], sen ? (s < 0 ? PI + 0.12 : -0.12) : 0, sen);
    }
    g.save(); g.translate(MX, MY); pintaBillete(g, BW, BH, cara, [mx, my], boca);
    if (luz > 0) { // al trasluz: el papel se aclara, y dentro solo hay filigrana
      g.globalAlpha = 0.62 * luz; g.fillStyle = '#fff2b8'; g.beginPath(); g.roundRect(8, 8, BW - 16, BH - 16, 20); g.fill();
      g.globalAlpha = 0.5 * luz; g.strokeStyle = '#d8743c'; g.lineWidth = 6;
      for (let i = 0; i < 7; i++) { g.beginPath(); for (let x = 20; x < BW - 16; x += 10) g.lineTo(x, 50 + i * 40 + 12 * Math.sin(x * 0.03 + i)); g.stroke(); }
      g.globalAlpha = 1;
    }
    g.restore();
    // el pulgar de quien lo sujeta, por delante del papel (la mano la dibuja su personaje, detrás)
    if (pulgar !== null) for (const s of pulgar === 2 ? [-1, 1] : [pulgar]) {
      g.save();
      if (s && s < 3) { g.translate(MX + (s < 0 ? 6 : BW - 6), MY + BH * 0.5 + 58); g.rotate(s < 0 ? 0.16 : PI - 0.16); } else { g.translate(MX + BW * (s === 3 ? 0.74 : s === 4 ? 0.25 : 0.5), MY + BH - 2); g.rotate(-PI / 2 + 0.1); }
      g.fillStyle = '#f8f3ee'; g.strokeStyle = INK; g.lineWidth = 9; g.beginPath(); g.roundRect(-26, -24, 104, 48, 24); g.fill(); g.stroke();
      g.lineWidth = 5; g.beginPath(); g.arc(56, 0, 13, -1.1, 1.1); g.stroke();
      g.restore();
    }
  });
/** el billete vivo: `estado(f)` dice dónde está y qué cara pone (null = no se ve) */
export function billeteVivo(M: Mundo, R: THREE.Object3D, estado: (f: number) => Bill | null) {
  const w = (ANCHO * (BW + 2 * MX)) / BW, h = (ANCHO * (BH + 2 * MY)) / BW;
  const geo = new THREE.PlaneGeometry(w, h, 24, 1), pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) pos.setZ(i, -0.16 * Math.min(ANCHO * 0.5, Math.abs(pos.getX(i))) ** 2 * 4 + 0.012 * Math.sin(pos.getX(i) * 14));
  const mat = new THREE.MeshBasicMaterial({ map: LIENZO('serio', 0, 0, 0, null, 0, null), alphaTest: 0.4, alphaToCoverage: true, side: THREE.DoubleSide });
  const m = new THREE.Mesh(geo, mat);
  m.layers.set(NOINK);
  m.castShadow = true;
  m.rotation.order = 'YXZ';
  R.add(m);
  const red = (v: number, n: number) => Math.round(v * n) / n;
  M.anim.push((t) => {
    const f = t * 30, e = estado(f);
    m.visible = !!e;
    if (!e) return;
    const [mx, my] = e.mira ?? [0, 0], k = e.k ?? 1, b = 0.9 + 0.1 * M.base.figuras;
    mat.map = LIENZO(e.cara, red(mx, 4), red(my, 4), red(e.boca ?? 0, 5), e.brazo === undefined ? null : e.brazo, red(e.luz ?? 0, 5), e.pulgar === undefined ? null : e.pulgar);
    mat.color.setRGB(b, b * 0.985, b * 0.97);
    m.position.set(...e.p);
    m.rotation.set(e.pitch ?? 0, e.yaw ?? 0, e.giro ?? 0);
    m.scale.set(k * (e.sx ?? 1), k * (e.sy ?? 1), k);
  });
  return m;
}

// ================================================================================================ la caja naranja, viva
export interface Caja19 { abre: number; mira?: [number, number]; mala?: number; tiembla?: number }
/** la caja del espray con ojos y párpados de bulto: duerme, abre un ojo, se despierta y pone cara de mala idea */
export function cajaViva(M: Mundo, R: THREE.Object3D, p: P3, yaw: number, k: number, estado: (f: number) => Caja19) {
  const C = new THREE.Group(), B = new THREE.Group();
  C.position.set(...p); C.rotation.y = yaw; C.scale.setScalar(k);
  R.add(C); C.add(B);
  ponerEscultura(B, 'rociador', 0, 0, 0, 1, 0, { luz: 0.6, propia: 0.10, brillo: '#ffe0b0', pulido: 44 });
  const bl = lam('ojo19', () => ({ color: '#ffffff', emissive: '#ffffff', emissiveIntensity: 0.3 })), ne = lam('pup19', () => ({ color: '#241726' })), pa = lam('par19', () => ({ color: '#f58220' })), pes = lam('pes19', () => ({ color: '#7a2a10' }));
  const r = 0.088, ojos = [-1, 1].map((s) => {
    const O = new THREE.Group(), P = new THREE.Group(), A = new THREE.Group(), D = new THREE.Group();
    O.position.set(s * 0.128, 0.062, 0.112);
    B.add(O);
    O.add(mesh(new THREE.SphereGeometry(r, 32, 22), bl, false));
    const q = mesh(new THREE.SphereGeometry(0.047, 24, 16).scale(1, 1, 0.3), ne, false); q.position.z = r * 0.96; P.add(q);
    const b = mesh(new THREE.SphereGeometry(0.0155, 14, 10), glow('#ffffff'), false); b.position.set(-0.017, 0.02, r * 1.09); P.add(b);
    O.add(P);
    A.add(mesh(new THREE.SphereGeometry(r * 1.09, 32, 14, 0, 2 * PI, 0, PI / 2), pa, false), mesh(new THREE.TorusGeometry(r * 1.09, 0.0085, 10, 44).rotateX(PI / 2), pes, false));
    D.add(mesh(new THREE.SphereGeometry(r * 1.07, 32, 14, 0, 2 * PI, PI / 2, PI / 2), pa, false));
    O.add(A, D);
    const c = mesh(new THREE.CapsuleGeometry(0.0145, 0.12, 6, 14).rotateZ(PI / 2), pes, false);
    B.add(c);
    return { s, P, A, D, c };
  });
  M.anim.push((t) => {
    const e = estado(t * 30), a = uno(e.abre), [mx, my] = e.mira ?? [0, 0], ml = e.mala ?? 0;
    ojos.forEach(({ s, P, A, D, c }) => {
      P.rotation.set(-0.5 * my, 0.55 * mx, 0);
      A.rotation.set(0.5 - 1.22 * a * (1 - 0.34 * ml), 0, -s * 0.30 * ml * a);
      D.rotation.x = 0.5 + 0.45 * a - 0.25 * ml * a;
      c.position.set(s * 0.128, 0.182 + 0.035 * a - 0.028 * ml * a, 0.150);
      c.rotation.z = s * (0.42 * ml * a - 0.10 * (1 - a));
    });
    const q = e.tiembla ?? 0;
    B.position.set(0.012 * q * Math.sin(t * 71), 0.01 * q * Math.sin(t * 93 + 1), 0);
    B.rotation.z = 0.05 * q * Math.sin(t * 64);
    B.scale.set(1 + 0.03 * q * Math.sin(t * 50), 1 - 0.03 * q * Math.sin(t * 50), 1);
  });
  return C;
}

// ================================================================================================ piezas sueltas
/** lámpara de campana esmaltada, con su bombilla y su luz */
function campana(R: THREE.Object3D, x: number, y: number, z: number, techo: number, k: number, color: string, luz = 0.5) {
  const P: THREE.Vector2[] = [[0.03, 0.26], [0.05, 0.22], [0.07, 0.17], [0.16, 0.12], [0.25, 0.05], [0.29, -0.03], [0.285, -0.045], [0.24, 0.04], [0.15, 0.10], [0.05, 0.14]].map(([a, b]) => new THREE.Vector2(a * k, b * k));
  const m = mesh(new THREE.LatheGeometry(P, 48), lam('camp19' + color, () => ({ color, side: THREE.DoubleSide })), false);
  m.position.set(x, y, z);
  R.add(m);
  barra(R, [x, y + 0.24 * k, z], [x, techo, z], 0.012, lam('cable19', () => ({ color: '#2a1c34' })), false, 10);
  const b = mesh(new THREE.SphereGeometry(0.085 * k, 24, 16), glow('#fff2c4'), false);
  b.position.set(x, y - 0.01, z);
  R.add(b);
  if (luz) { halo(R, x, y - 0.03, z, '#ffd890', 1.5 * k, luz); cono(R, [x, y - 0.04, z], [x, y - 1.6, z], 0.24 * k, 0.95 * k, '#ffdf9a', 0.13); }
  return m;
}
/** bombillas de colores en ristra */
function guirnalda(R: THREE.Object3D, a: P3, b: P3, n: number, cae: number, colores: string[], r: number, brillo: number) {
  const pts = Array.from({ length: n + 1 }, (_, i) => { const u = i / n; return new THREE.Vector3(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - cae * 4 * u * (1 - u), a[2] + (b[2] - a[2]) * u); });
  R.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), n * 2, 0.011, 6), lam('cable19', () => ({ color: '#2a1c34' })), false));
  for (let i = 1; i < n; i++) {
    const c = colores[i % colores.length], m = mesh(new THREE.SphereGeometry(r, 16, 12).scale(1, 1.3, 1), glow(c), false);
    m.position.set(pts[i].x, pts[i].y - r * 1.2, pts[i].z);
    R.add(m);
    if (brillo) halo(R, pts[i].x, pts[i].y - r, pts[i].z + 0.03, c, r * 9, brillo);
  }
}
/** cristal con dos brillos inclinados */
const VIDRIO = (noche: boolean) => ctex('vidrio19' + noche, 512, 512, (g) => {
  g.fillStyle = noche ? 'rgba(80,120,220,0.10)' : 'rgba(255,255,255,0.10)'; g.fillRect(0, 0, 512, 512);
  for (const [x, w, a] of [[250, 70, 0.26], [345, 22, 0.22], [60, 36, 0.16]]) { g.fillStyle = `rgba(255,255,255,${a})`; g.beginPath(); g.moveTo(x + 110, 0); g.lineTo(x + 110 + w, 0); g.lineTo(x - 110 + w, 512); g.lineTo(x - 110, 512); g.fill(); }
});
const vidrio = (R: THREE.Object3D, w: number, h: number, x: number, y: number, z: number, yaw: number, noche: boolean) => {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: VIDRIO(noche), transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide }));
  m.position.set(x, y, z); m.rotation.y = yaw; m.layers.set(NOINK); m.renderOrder = 4;
  R.add(m);
  return m;
};
/** lo que se ve por la puerta y la ventana del local: la calle al anochecer o de día */
const FUERA = (dia: boolean) => ctex('fuera19' + dia, 2048, 900, (g) => {
  const c = g.createLinearGradient(0, 0, 0, 900);
  if (dia) { c.addColorStop(0, '#5ab4ee'); c.addColorStop(0.62, '#c4e8f8'); c.addColorStop(1, '#e8f4ee'); } else { c.addColorStop(0, '#2a1858'); c.addColorStop(0.55, '#7a3a90'); c.addColorStop(1, '#e0708a'); }
  g.fillStyle = c; g.fillRect(0, 0, 2048, 900);
  // casas estrechas con hastial, una detrás de otra
  const CO = dia ? ['#c85a40', '#e8a050', '#b8483c', '#e8c878', '#8a5a74', '#d87a4a'] : ['#5a2850', '#7a3450', '#4a2258', '#8a4048', '#3c2256', '#6a2c4c'];
  let x = -30, i = 0;
  while (x < 2060) {
    const w = 120 + 70 * hh(i, 1), h = 420 + 190 * hh(i, 2), y = 900 - h;
    g.fillStyle = CO[i % 6]; g.strokeStyle = INK; g.lineWidth = 6;
    g.beginPath(); g.moveTo(x, 900); g.lineTo(x, y + 50);
    for (let k = 0; k < 4; k++) { g.lineTo(x + (k * w) / 8, y + 50 - k * 22); g.lineTo(x + ((k + 1) * w) / 8, y + 50 - k * 22); }
    for (let k = 3; k >= 0; k--) { g.lineTo(x + w - ((k + 1) * w) / 8, y + 50 - k * 22); g.lineTo(x + w - (k * w) / 8, y + 50 - k * 22); }
    g.lineTo(x + w, 900); g.closePath(); g.fill(); g.stroke();
    for (let r = 0; r < 5; r++) for (let q = 0; q < 3; q++) {
      const on = hh(i * 31 + r * 7 + q, 5) > (dia ? 2 : 0.42);
      g.fillStyle = dia ? '#dff2fa' : on ? '#ffd070' : '#2a1a4a'; g.lineWidth = 4;
      g.fillRect(x + (0.14 + q * 0.27) * w, y + 76 + r * 88, 0.18 * w, 54); g.strokeRect(x + (0.14 + q * 0.27) * w, y + 76 + r * 88, 0.18 * w, 54);
    }
    x += w; i++;
  }
  g.fillStyle = dia ? '#9aa6b0' : '#4a2a5a'; g.fillRect(0, 846, 2048, 54);
});
const fuera = (R: THREE.Object3D, x: number, y: number, z: number, w: number, yaw: number, dia: boolean) => {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, (w * 900) / 2048), new THREE.MeshBasicMaterial({ map: FUERA(dia), fog: false }));
  m.position.set(x, y, z); m.rotation.y = yaw; m.layers.set(NOINK);
  R.add(m);
};
/** notas adhesivas que gritan «¡esto no se toca!» */
const NOTA = (txt: string[], c: string) => ctex('nota19' + txt.join('') + c, 300, 300, (g) => {
  g.fillStyle = c; g.fillRect(0, 0, 300, 300);
  const q = g.createLinearGradient(0, 0, 0, 300); q.addColorStop(0, 'rgba(0,0,0,0.14)'); q.addColorStop(0.18, 'rgba(0,0,0,0)'); q.addColorStop(1, 'rgba(255,255,255,0.25)'); g.fillStyle = q; g.fillRect(0, 0, 300, 300);
  g.fillStyle = '#c21c38'; g.textAlign = 'center'; g.textBaseline = 'middle';
  txt.forEach((s, i) => { g.font = `${txt.length > 2 ? 84 : 104}px Rotulador`; const an = g.measureText(s).width; if (an > 262) g.font = `${((txt.length > 2 ? 84 : 104) * 262) / an}px Rotulador`; g.fillText(s, 150, 150 + (i - (txt.length - 1) / 2) * (txt.length > 2 ? 86 : 112)); });
});
const nota = (R: THREE.Object3D, txt: string[], c: string, x: number, y: number, z: number, t: number, yaw: number, giro: number) => {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(t, t), lam('nota19' + txt.join('') + c, () => ({ map: NOTA(txt, c), side: THREE.DoubleSide, emissive: '#ffffff', emissiveMap: NOTA(txt, c), emissiveIntensity: 0.25 })));
  m.position.set(x, y, z); m.rotation.set(0, yaw, giro, 'YXZ');
  R.add(m);
  return m;
};

// ================================================================================================ la hamburguesería por dentro
const H = 3.6, X = 4.2, ZF = -3.3;
/** la pared de la puerta (mira hacia −z) y la caja naranja encima de la puerta; la pinza del billete, CLIP, está en tiempos.ts */
export const ZP = 6.2;
export const CAJA19: P3 = [0, 2.95, ZP - 0.17];
/** el cable de la pinza a la caja: por la encimera, la columna y el techo */
const RUTA: P3[] = [[0.58, 1.065, 0.24], [0.85, 1.062, 0.27], [1.30, 1.062, 0.25], [1.50, 1.08, 0.20], [1.50, 1.5, 0.12], [1.50, 3.2, 0.12], [1.48, 3.48, 0.24], [1.30, 3.52, 1.0], [0.42, 3.52, 5.2], [0.22, 3.48, 5.95], [0.16, 3.2, 6.02]];
export const CABLE = new THREE.CatmullRomCurve3(RUTA.map((p) => new THREE.Vector3(...p)), false, 'centripetal');
/** por dónde va el chispazo (0..1) */
export const chispazo = (f: number) => entre([[GOLPE.clac, 0], [GOLPE.clac + 3, 0.015], [GOLPE.clac + 5, 0.03], [GOLPE.clac + 7, 0.05], [GOLPE.clac + 9, 0.07], [GOLPE.clac + 11, 0.10], [GOLPE.clac + 12, 0.115], [E.s07b - 0.01, 0.245], [E.s07b, 0.74], [E.s07b + 5, 0.82], [GOLPE.despierta + 1, 1]], f, true)[0]; // al paso de la cámara: no se sale del cuadro

const GENTE = ['#e2457a', '#2fa8d8', '#f28a1e', '#3f9a4a', '#8a4ac2', '#d2342c', '#e8b03a', '#2f7ad8', '#2fa87a', '#c9502a', '#5a62c8', '#b84a8a'];
/** clientes de hoy, abrigados: es invierno en Róterdam */
const clientes = () => Array.from({ length: 12 }, (_, i) => {
  const c = GENTE[(i * 5) % 12], c2 = GENTE[(i * 5 + 4) % 12];
  return crearPersonaje('cl' + i, '', 'persona', { piel: '#f8f3ee', zapatos: '#2a1d2c', chaqueta: c, pantalon: '#3a3458', panuelo: i % 3 === 0 ? c2 : undefined, capucha: i % 3 === 1 ? 'abajo' : undefined, colorPelo: ['#6a4028', '#2a1d2c', '#d9a050', '#b5521f', '#c23a2a', '#3a2a22'][i % 6],
    pelo: (['corto', 'largo', 'rizado', 'pincho', 'rizado', 'corto'] as const)[i % 6], cara: (['nada', 'gafas', 'barba', 'nada', 'nada', 'bigote'] as const)[i % 6], robusto: i % 5 === 2, sombrero: i % 4 === 3 ? 'gorro' : undefined, colorSombrero: c2 } as Partial<Rasgos>).outfit;
});

/** 0 la noche del atraco · 1 de día, con los clientes · 2 de día, solo el mostrador con las notas (la cajera despistada) */
export function burgerh(M: Mundo, v: number) {
  const R = M.root, dia = v > 0, TI = dia ? '#fff6ea' : '#ffd8b4';
  const o = (q: OpcEscultura): OpcEscultura => ({ ...q, tinte: q.tinte ?? TI });
  piso(R, 'sueloh', -X, X, ZF, ZP, o({ luz: 0.55, brillo: '#6a4a40', pulido: 30 }));
  const mu = o({ luz: 0.6, propia: dia ? 0.05 : 0.02 });
  pared(R, 'azulejoh', [-X, ZF], [X, ZF], H, mu);
  pared(R, 'azulejoh', [-X, ZP], [-X, ZF], H, mu);
  pared(R, 'azulejoh', [X, ZF], [X, ZP], H, mu);
  const techo = plano(R, 2 * X, ZP - ZF, lam('techo19' + dia, () => ({ color: dia ? '#fff0d8' : '#c88a68' })), 0, H, (ZP + ZF) / 2, 0, PI / 2);
  techo.receiveShadow = false;
  for (let i = 0; i < 5; i++) caja(R, 2 * X, 0.10, 0.14, lam('viga19', () => ({ color: '#b8323a' })), 0, H - 0.1, -1.6 + i * 1.75);
  // la pared de la puerta, con sus huecos (se dibuja mirando a +z y se da la vuelta)
  const S = new THREE.Shape(([[-X, 0], [-0.86, 0], [-0.86, 2.5], [0.86, 2.5], [0.86, 0], [X, 0], [X, H], [-X, H]] as const).map(([x, y]) => new THREE.Vector2(x, y))); // el hueco de la puerta va en el contorno: como agujero pegado al borde no se recortaba
  const hueco = (x0: number, x1: number, y0: number, y1: number) => S.holes.push(new THREE.Path([new THREE.Vector2(x0, y0), new THREE.Vector2(x1, y0), new THREE.Vector2(x1, y1), new THREE.Vector2(x0, y1)]));
  const VE: [number, number, number, number] = [-3.75, -1.35, 0.95, 2.55]; // en la pared dada la vuelta, x cambia de signo: en el mundo es +1.35..+3.75
  hueco(...VE);
  const w = recorte(R, 'azulejoh', S, mu);
  w.rotation.y = PI; w.position.z = ZP;
  const rojo = lam('marco19', () => ({ color: '#c8283a' })), cx = -(VE[0] + VE[1]) / 2, an = VE[1] - VE[0], al = VE[3] - VE[2], cy = (VE[2] + VE[3]) / 2;
  for (const s of [-1, 1]) { caja(R, an + 0.24, 0.12, 0.2, rojo, cx, cy + (s * (al + 0.12)) / 2 - 0.06, ZP); caja(R, 0.12, al, 0.2, rojo, cx + (s * (an + 0.12)) / 2, VE[2], ZP); }
  caja(R, 0.07, al, 0.12, rojo, cx, VE[2], ZP);
  vidrio(R, an, al, cx, cy, ZP, PI, !dia);
  ponerEscultura(R, 'puertah', 0, 0, ZP, 1, PI, o(LACA));
  fuera(R, 0, 2.5, ZP + 5, 17, PI, dia);
  caja(R, 14, 0.1, 5, lam('acera19' + dia, () => ({ color: dia ? '#c8c0b8' : '#6a4a78' })), 0, -0.1, ZP + 2.5);
  // las dos hojas: se abren hacia fuera cuando sale corriendo y hacia dentro cuando entra la policía
  const hojas = [-1, 1].map((s) => {
    const g = new THREE.Group();
    g.position.set(s * 0.80, 0, ZP);
    ponerEscultura(g, 'hojah', 0, 0, 0, 1, 0, o(ACE));
    vidrio(g, 0.56, 1.66, 0.395, 1.36, 0, 0, !dia);
    R.add(g);
    return { s, g };
  });
  const golpea = (f: number, a: number) => { const q = (f - a) / 4.5; return q <= 0 ? 0 : 1.62 * (q < 1 ? q * q * (3 - 2 * q) : 1 + 0.10 * Math.exp(-(q - 1) * 0.9) * Math.sin((q - 1) * 5)); };
  M.anim.push((t) => {
    const f = t * 30;
    let a = 0;
    if (v === 0) a = f >= E.s07c && f < E.s08 ? 1.35 * suave((f - E.s07c + 6) / 22) : 0;
    else if (f >= E.s12b && f < E.s14) a = -golpea(f, f >= E.s13b ? GOLPE.bum3 - 3 : f >= E.s13 ? GOLPE.bum2 - 3 : GOLPE.bum - 2);
    hojas.forEach(({ s, g }) => (g.rotation.y = s < 0 ? -a : PI + a));
  });
  // el mostrador y lo que lleva encima; la caja registradora y la pinza miran al que atiende
  ponerEscultura(R, 'mostradorh', 0, 0, 0, 1, 0, o(LACA));
  ponerEscultura(R, 'cajareg', -0.72, 1.05, 0.02, 1, PI, o(LACA));
  ponerEscultura(R, 'cajonreg', -0.72, 1.075, -0.20, 1, PI, o(LACA));
  const PZ = new THREE.Group(); R.add(PZ);
  ponerEscultura(PZ, 'pinzab', ...CLIP, 1, PI, o(ACE));
  const led = mesh(new THREE.SphereGeometry(0.021, 20, 14), glow('#4dff5a'), false);
  led.position.set(CLIP[0] - 0.125, CLIP[1] + 0.080, CLIP[2] - 0.045);
  R.add(led);
  const lh = [halo(R, led.position.x, led.position.y, led.position.z - 0.03, '#5aff6a', 0.20, 0.7), halo(R, led.position.x, led.position.y, led.position.z - 0.03, '#ff3a2a', 0.46, 0.95)];
  const roja = (led.material as THREE.MeshBasicMaterial).clone();
  roja.color.set('#ff4030');
  const verde = led.material;
  M.anim.push((t) => {
    const f = t * 30, fuera1 = (f >= GOLPE.tira && f < E.s04) || (f >= GOLPE.saca && f < E.s08) || (f >= GOLPE.despiste && f < E.s14) || f >= E.s16b;
    const on = fuera1 && Math.sin(t * 22) > -0.35;
    const ve = !(v === 0 && f >= E.s02 && f < E.s03); // al trasluz, la cámara la tendría pegada y taparía al ladrón
    PZ.visible = led.visible = ve;
    led.material = fuera1 ? roja : verde;
    lh[0].visible = ve && !fuera1; lh[1].visible = ve && on;
  });
  // la bandeja de siempre: hamburguesa, patatas y refresco
  const bandeja = (x: number, z: number, y = 1.045, yaw = 0) => {
    const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = yaw; R.add(g);
    caja(g, 0.56, 0.022, 0.38, lam('band19', () => ({ color: '#e8a02a' })), 0, 0, 0); caja(g, 0.50, 0.006, 0.32, lam('papel19', () => ({ color: '#fff4e0' })), 0, 0.022, 0);
    ponerEscultura(g, 'hamburg', -0.12, 0.028, 0.02, 0.27, 0.3, RICO); ponerEscultura(g, 'patatas', 0.13, 0.028, -0.06, 0.34, -0.1, RICO); ponerEscultura(g, 'refresco', 0.16, 0.028, 0.09, 0.30, 0.6, LACA);
  };
  bandeja(-1.22, 0.02);
  // la cocina y el menú luminoso
  ponerEscultura(R, 'cocinah', 0, 0, ZF + 0.46, 1.22, 0, o(ACE));
  ponerEscultura(R, 'menuh', 0.62, 2.34, ZF + 1.02, 1.0, 0, { luz: 0.8, propia: 0.34 });
  halo(R, 0.62, 2.9, ZF + 1.35, '#ffd080', 3.6, 0.22);
  for (const s of [-1, 1]) barra(R, [0.62 + s * 1.3, 3.36, ZF + 1.02], [0.62 + s * 1.3, H, ZF + 1.02], 0.018, col('#3a2c40'), false, 10);
  // la columna del extremo del mostrador, por la que sube el cable
  cil(R, 0.075, 0.075, H, lam('columna19', () => ({ color: '#c8283a' })), 1.60, H / 2, 0.06, 28);
  for (const y of [0.06, 1.02, H - 0.06]) cil(R, 0.10, 0.10, 0.07, lam('anilla19', () => ({ color: '#ffd23c' })), 1.60, y, 0.06, 28);
  const cable = mesh(new THREE.TubeGeometry(CABLE, 160, 0.0125, 10), lam('naranja19', () => ({ color: '#ff8a1e', emissive: '#c84a00', emissiveIntensity: 0.4 })), false);
  R.add(cable);
  // mesas con bancos rojos y su comida
  for (const [x, z] of [[-2.95, 1.75], [-2.95, 3.75], [2.95, 1.75], [2.95, 3.75]] as const) {
    ponerEscultura(R, 'mesah', x, 0, z, 1, 0, o(LACA));
    if (z < 3) bandeja(x, z + 0.1, 0.785, x > 0 ? 0.4 : -0.3);
    campana(R, x, 2.35, z, H, 1, x > 0 ? '#e8b02a' : '#2f9a9a', dia ? 0.22 : 0.5);
  }
  campana(R, -0.72, 2.62, 0.2, H, 1.1, '#e8b02a', dia ? 0.22 : 0.5);
  if (dia) campana(R, 0.62, 2.62, 0.2, H, 1.1, '#2f9a9a', 0.22); else campana(R, 0.50, 2.41, 1.45, H, 1.15, '#2f9a9a', 0.62); // detrás del billete cuando lo mira al trasluz
  // la hamburguesa gigante de la entrada, en su peana, y el cartel
  cil(R, 0.62, 0.70, 0.42, lam('peana19', () => ({ color: '#ffd23c' })), -2.45, 0.21, 5.35, 40);
  ponerEscultura(R, 'hamburg', -2.45, 0.42, 5.35, 1.12, 0.4, RICO);
  ponerEscultura(R, 'cartelmarca', -1.62, 1.18, ZP - 0.05, 1.0, PI, { luz: 0.7, propia: 0.16 });
  // la caja naranja: duerme hasta que el billete sale de su pinza
  const CV = cajaViva(M, R, CAJA19, PI, 1.16, (f) => {
    const son = Math.sin(f * 0.11) * 0.03;
    if (v === 0) {
      if (f < E.s04) return f < GOLPE.tira ? { abre: 0.02 + son } : { abre: suave((f - GOLPE.tira - 1) / 5), mira: [0, 0.5], mala: suave((f - GOLPE.grita) / 6) };
      if (f < GOLPE.saca + 3) return { abre: 0.02 + son };
      if (f < GOLPE.despierta) return { abre: 0.02 + son };
      if (f < E.s08) return { abre: rebote((f - GOLPE.despierta) / 7), mira: f < E.s07c ? [0.35 * Math.sin((f - GOLPE.despierta) * 0.24), 0.35] : [0.1, 0.8], mala: suave((f - GOLPE.despierta - 14) / 8), tiembla: f >= GOLPE.escupe - 9 && f < GOLPE.escupe ? 1 : f >= GOLPE.escupe && f < E.s08 ? 0.35 : 0 };
      return { abre: 0.02 + son };
    }
    if (f >= E.s16b) return { abre: suave((f - GOLPE.cambio - 15) / 6), mira: [0, 0.55], mala: suave((f - GOLPE.cambio - 21) / 6) };
    if (f >= E.s12b && f < E.s12c) return { abre: 0.8 + 0.2 * suave((f - GOLPE.bum) / 3), mira: [0, 0.4 - 1.3 * suave((f - E.s12b) / 4)], mala: 0.2 * (1 - suave((f - GOLPE.bum) / 3)) }; // mira a los policías que entran por debajo
    if (f >= GOLPE.despiste + 6 && f < E.s14) return { abre: 0.8, mira: [0, 0.4], mala: 0.2 };
    return { abre: 0.02 + son };
  });
  void CV;
  // el chispazo que corre por el cable: una estrella de fuego que gira, con su resplandor y chispitas que saltan hacia atrás
  const chi = [0, 1, 2, 3, 4, 5].map((i) => halo(R, 0, 0, 0, i ? '#ff9a2a' : '#fff2b0', i ? 0.40 - 0.04 * i : 0.80, i ? 0.8 - 0.12 * i : 1));
  for (const q of chi) q.material.depthTest = false; // que el techo, la pared y el mostrador no corten el resplandor en línea recta
  const nuc = CHISPITA(R, 6), saltan = Array.from({ length: 9 }, () => CHISPITA(R, 6));
  const PT = new THREE.Vector3();
  const por = (u: number) => { CABLE.getPointAt(u, PT); const m = 1 - suave((u - 0.09) / 0.04); PT.y += 0.085 * m; PT.z -= 0.05 * m; }; // por encima del mostrador, que si no el borde la tapa
  M.anim.push((t) => {
    const f = t * 30, u = chispazo(f), on = v === 0 && f >= GOLPE.clac && f <= GOLPE.despierta + 2;
    nuc.visible = on;
    const baja = 1 - 0.88 * suave((u - 0.90) / 0.09); // al meterse en la caja se apaga, que si no le tapa los ojos
    chi.forEach((q, i) => { q.visible = on; por(uno(u - i * 0.016)); q.position.copy(PT); q.material.opacity = (i ? 0.8 - 0.12 * i : 1) * baja; if (!i) nuc.position.copy(PT); });
    nuc.scale.setScalar(0.20 + 0.04 * Math.sin(f * 2.9)); nuc.material.rotation = f * 0.9;
    saltan.forEach((q, i) => {
      const n = Math.floor((f - GOLPE.clac + i * 1.0) / 9), d = f - GOLPE.clac + i * 1.0 - n * 9, f0 = f - d; // cada una vive 9 cuadros
      q.visible = on && f0 >= GOLPE.clac;
      if (!q.visible) return;
      por(uno(chispazo(f0)));
      q.position.set(PT.x + (hh(i, n) - 0.5) * 0.045 * d, PT.y + 0.05 * d * (0.4 + hh(i, n + 7) * 0.5) - 0.0042 * d * d, PT.z - 0.012 * d * hh(i, n + 3));
      q.scale.setScalar(0.075 * (1 - d / 9.5)); q.material.rotation = i + f * 0.7;
    });
  });
  billeteVivo(M, R, (f) => billeteEn(f, v));
  if (v === 0) { lluvia19(M, R); patata19(M, R); saco19(M, R); }
  manoCajera(M, R, v);
  if (v === 1) bandeja(-0.02, 0.10, 1.045, PI + 0.2);
  if (v === 1) {
    // clientes sentados a las mesas y de pie al fondo; miran la película: saltan cuando entra la policía
    const g = gestosDe(clientes(), [['quieto', ['smile', 'grin', 'neutral', 'smile_closed'], 0.5], ['celebrar', ['shock', 'scared', 'wow'], 0], ['asustarse', ['shock', 'scared'], 0]]);
    const L: Sitio[] = [];
    for (const [x, z, q] of [[1.75, 2.9, 0], [2.15, 4.75, 1], [-1.75, 3.3, 2], [1.35, 4.35, 3], [-1.35, 4.9, 4], [3.3, 5.35, 5], [-3.55, 5.0, 6], [-1.95, 1.05, 7], [2.05, 1.15, 8]] as const) L.push({ x, y: 0, z, quien: q, k: 1, lejos: 0.05 });
    const gen = gentio(R, L, g, M.anim, 4);
    gen.cerca.setRGB(1, 0.98, 0.95); gen.lejos.setRGB(0.95, 0.92, 0.95);
    M.anim.push((t) => { const f = t * 30, s = f >= GOLPE.bum && f < E.s14; gen.animo = s ? 1 : 0.0; gen.gestos = [1, 2]; });
  }
  if (v === 2) { // «¡este no!»: notas por todas partes que ella no mira
    const palito = (txt: string[], c: string, x: number, y: number, z: number, t: number, giro: number) => {
      barra(R, [x, 1.05, z], [x - Math.sin(giro) * (y - 1.05), y, z], 0.0075, lam('palito19', () => ({ color: '#e8c088' })), false, 10);
      cil(R, 0.045, 0.055, 0.022, lam('piepalito19', () => ({ color: '#c8283a' })), x, 1.061, z, 24);
      nota(R, txt, c, x - Math.sin(giro) * (y - 1.05), y, z + 0.010, t, 0, giro);
    };
    palito(['NOT', 'THIS', 'ONE!'], '#ffe84a', 0.26, 1.27, 0.20, 0.24, 0.10);
    palito(['NO!!'], '#ff8ab8', 0.84, 1.23, 0.22, 0.20, -0.14);
    nota(R, ['DO NOT', 'TOUCH'], '#8ae8ff', 0.56, 0.88, 0.40, 0.25, 0, 0.05);
    nota(R, ['NO!'], '#a8ff7a', -0.56, 1.62, 0.21, 0.17, 0, 0.12);
    nota(R, ['STOP'], '#ffb04a', -0.90, 1.60, 0.21, 0.17, 0, -0.1);
  }
  polvillo(M, 36, [0, 1.9, 2], [7, 2.4, 6], dia ? '#fff4d0' : '#ffd890', 0.32);
  M.base = dia ? { mundo: 0.92, figuras: 0.98 } : { mundo: 0.62, figuras: 0.94 };
  M.focos = dia
    ? [{ p: [0, 3.0, 0.6], r: 6, color: '#ffe6b0', k: 0.22 }]
    : [
        { p: [-0.72, 2.5, 0.5], r: 4.6, color: '#ffcf80', k: 0.55 }, { p: [0.62, 2.5, 0.5], r: 4.6, color: '#ffcf80', k: 0.55 },
        { p: [-2.95, 2.2, 2.8], r: 4.2, color: '#ffc070', k: 0.5 }, { p: [2.95, 2.2, 2.8], r: 4.2, color: '#ffc070', k: 0.5 },
        { p: [0, 2.7, ZP - 1.1], r: 3.6, color: '#ffb060', k: 0.55 }, { p: [0.62, 2.9, ZF + 2.0], r: 4.0, color: '#ffe0a0', k: 0.4 },
      ];
  if (v === 0) M.anim.push((t) => { // al despertarse, la caja lo tiñe todo de naranja un momento
    const f = t * 30, q = f >= GOLPE.despierta && f < E.s08 ? 0.35 + 0.35 * Math.exp(-(f - GOLPE.despierta) / 9) : 0;
    M.focos[4].k = 0.55 + q; M.focos[4].color = q ? '#ff8a30' : '#ffb060';
  });
}
/** una mano que entra desde fuera del cuadro (la de la cajera, con la cámara en su sitio; las del ladrón, con el saco abierto) */
function manoSuelta(M: Mundo, R: THREE.Object3D, manga: [string, string?], estado: (f: number) => { p: P3; de: P3; pulgar?: number } | null) {
  const G = new THREE.Group(), n = 9, tubos = Array.from({ length: n }, (_, i) => mesh(new THREE.CylinderGeometry(0.031, 0.031, 1, 20), lam('manga19' + (manga[1] && i % 2 ? manga[1] : manga[0]), () => ({ color: manga[1] && i % 2 ? manga[1] : manga[0] })), false));
  const ma = lam('mano19', () => ({ color: '#fbf6f0', emissive: '#fff0e4', emissiveIntensity: 0.18 })), pu = mesh(new THREE.TorusGeometry(0.036, 0.015, 12, 28), lam('puno19' + manga[0], () => ({ color: manga[1] ?? '#ffffff' })), false);
  const palma = new THREE.Group();
  palma.add(mesh(new THREE.SphereGeometry(0.054, 26, 18).scale(1, 1.08, 0.72), ma, false));
  for (let i = 0; i < 3; i++) { const d = mesh(new THREE.CapsuleGeometry(0.0165, 0.045, 6, 14), ma, false); d.position.set(-0.030 + i * 0.030, 0.060, 0.012); d.rotation.z = (1 - i) * 0.16; palma.add(d); }
  G.add(palma, pu, ...tubos); R.add(G);
  const A = new THREE.Vector3(), B = new THREE.Vector3(), D = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0);
  M.anim.push((t) => {
    const e = estado(t * 30);
    G.visible = !!e;
    if (!e) return;
    A.set(...e.p); B.set(...e.de); D.subVectors(A, B); const l = D.length(); D.normalize();
    palma.position.copy(A).addScaledVector(D, -0.03); palma.quaternion.setFromUnitVectors(Y, D);
    pu.position.copy(A).addScaledVector(D, -0.085); pu.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), D);
    tubos.forEach((m, i) => { const L1 = (l - 0.08) / n; m.scale.y = L1 * 1.002; m.position.copy(B).addScaledVector(D, L1 * (i + 0.5)); m.quaternion.setFromUnitVectors(Y, D); });
  });
}
/** la mano de la cajera cuando la cámara está en su sitio: saca el billete de la pinza (S04b, S07a) y da el cambio (S16b) */
function manoCajera(M: Mundo, R: THREE.Object3D, v: number) {
  if (v > 1) return;
  manoSuelta(M, R, ['#ffd23c', '#d8283a'], (f) => {
    const alza = v === 0 ? suave((f - fin('special') + 6) / 14) : 0; // S04b: al alargar el brazo sube el codo y pasa por encima de la pinza, que si no la atraviesa
    const b = billeteEn(f, v), rep = v === 0 && f >= E.s07 && f < E.s07b, de: P3 = rep ? [-0.35, 0.72, -0.28] : [0.98 - 0.10 * alza, 0.62 + 0.62 * alza, -0.62 - 0.04 * alza], D: P3 = rep ? [0.22, 0.86, -0.36] : [0.86, 0.80, -0.42]; // en S07a entra y se va por la derecha
    if (!b) return null;
    if (v === 0) {
      const [a, z, llega] = f >= E.s04b && f < E.s05 ? [E.s04b, E.s05, di('very')] : f >= E.s07 && f < E.s07b ? [E.s07, E.s07b, di('when') + 4] : [0, 0, 0];
      if (f < a || f >= z) return null;
      const q = entre([[llega - 9, 0], [llega, 1]], f)[0], p = enBajo(b, 0.02);
      return { p: [D[0] + (p[0] - D[0]) * q, D[1] + (p[1] - D[1]) * q, D[2] + (p[2] - 0.01 - D[2]) * q], de };
    }
    if (f < E.s16b || f < GOLPE.cambio - 8) return null;
    const q = entre([[GOLPE.cambio + 2, 1], [GOLPE.cambio + 12, 0]], f)[0], p = enBajo(b, -0.05);
    return q < 0.02 ? null : { p: [0.92 + (p[0] - 0.92) * q, 0.72 + (p[1] - 0.72) * q, -0.5 + (p[2] + 0.5) * q], de };
  });
}
/** «there's no chip inside»: pero cae una patata frita, rebota en la nariz y se la come (la cara la pone tomas.ts) */
export const NARIZ: P3 = [0.50, 1.42, 0.80];
function patata19(M: Mundo, R: THREE.Object3D) {
  const G = new THREE.Group(), m = mesh(new THREE.BoxGeometry(0.030, 0.150, 0.030, 2, 6, 2), lam('patata19', () => ({ color: '#ffd04a', emissive: '#e88a00', emissiveIntensity: 0.25 })), false), p = m.geometry.attributes.position;
  for (let i = 0; i < p.count; i++) p.setX(i, p.getX(i) + 0.10 * (p.getY(i) ** 2) / 0.15);
  G.add(m); R.add(G);
  M.anim.push((t) => {
    const f = t * 30, d = f - GOLPE.papa;
    G.visible = d >= 0 && f < di('inside') + 7;
    if (!G.visible) return;
    const y0 = 1.86, cae = Math.min(1, d / 7), b = d - 7;
    const y = b < 0 ? y0 + (NARIZ[1] + 0.03 - y0) * cae * cae : NARIZ[1] + 0.03 + (b < 8 ? 0.10 * 4 * (b / 8) * (1 - b / 8) : 0);
    G.position.set(NARIZ[0] + 0.02 * (1 - cae), y, NARIZ[2] - 0.12 + 0.05 * cae);
    G.rotation.z = b < 0 ? 0.5 + d * 0.35 : PI / 2 + (b < 8 ? 0.5 * Math.sin(b * 0.8) : 0.10 * Math.sin(b * 0.7));
  });
}
/** S04a: el saco abierto en primer plano, visto con los ojos del ladrón, y los billetes que le van cayendo */
const NOTAB = (c: string) => ctex('notab19' + c, 256, 136, (g) => { g.fillStyle = c; g.beginPath(); g.roundRect(3, 3, 250, 130, 12); g.fill(); g.lineWidth = 7; g.strokeStyle = INK; g.stroke(); g.globalAlpha = 0.6; g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(128, 68, 40, 44, 0, 0, 7); g.fill(); g.globalAlpha = 1; g.lineWidth = 4; g.stroke(); g.strokeStyle = 'rgba(255,255,255,0.7)'; for (const x of [28, 46, 210, 228]) { g.beginPath(); g.moveTo(x, 18); g.lineTo(x, 118); g.stroke(); } });
export const BOCA: P3 = [0.05, 1.17, 0.70];
function saco19(M: Mundo, R: THREE.Object3D) {
  const G = new THREE.Group(), [bx, by, bz] = BOCA, tela = lam('saco19', () => ({ color: '#dba968', side: THREE.DoubleSide }));
  const P = [[0.02, -0.66], [0.24, -0.62], [0.33, -0.42], [0.30, -0.22], [0.19, -0.10], [0.175, -0.06], [0.205, 0.0], [0.222, 0.035], [0.205, 0.040], [0.180, 0.0], [0.155, -0.06], [0.165, -0.10], [0.24, -0.22]].map(([a, b]) => new THREE.Vector2(a, b));
  const s = mesh(new THREE.LatheGeometry(P, 56), tela, false), p = s.geometry.attributes.position;
  for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)), k = 1 + 0.045 * Math.sin(a * 9 + p.getY(i) * 6) + 0.02 * Math.sin(a * 17); p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); }
  s.geometry.computeVertexNormals();
  G.add(s, mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.02, 40).translate(0, -0.08, 0), lam('hondo19', () => ({ color: '#4a2c30' })), false));
  const lazo = mesh(new THREE.TorusGeometry(0.182, 0.017, 12, 60).rotateX(PI / 2), lam('lazo19', () => ({ color: '#d8283a' })), false); lazo.position.y = -0.085; G.add(lazo);
  // billetes que ya asoman
  [['#7ac88a', -0.07, 0.5], ['#7ab8f0', 0.06, -0.35], ['#ffb45a', 0.0, 0.1]].forEach(([c, x, r], i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.19, 0.10), new THREE.MeshBasicMaterial({ map: NOTAB(c as string), side: THREE.DoubleSide, alphaTest: 0.4 })); m.position.set(x as number, 0.0, 0.02 * (i - 1)); m.rotation.set(-0.5, 0, PI / 2 + (r as number)); G.add(m); });
  R.add(G);
  const son = (f: number) => f >= E.s04 && f < E.s04b;
  const N = Array.from({ length: 11 }, (_, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.21, 0.111, 6, 1), new THREE.MeshBasicMaterial({ map: NOTAB(['#7ac88a', '#7ab8f0', '#ffb45a', '#ff9a86'][i % 4]), side: THREE.DoubleSide, alphaTest: 0.4 })); R.add(m); return m; });
  M.anim.push((t) => {
    const f = t * 30, on = son(f), rec = N.reduce((q, _, i) => q + Math.exp(-Math.max(0, f - (GOLPE.pasa[0] + 13 + i * 2.6)) / 2.5) * (f >= GOLPE.pasa[0] + 13 + i * 2.6 ? 1 : 0), 0);
    G.visible = on; G.position.set(bx, by - 0.012 * Math.min(2, rec) + 0.006 * Math.sin(f * 0.25), bz);
    N.forEach((m, i) => { const u = (f - GOLPE.pasa[0] - i * 2.6) / 13; m.visible = on && u > 0 && u < 1; if (!m.visible) return; m.position.set(0.46 + (bx - 0.46 + 0.14 * (hh(i, 5) - 0.5)) * u, 1.26 + (by - 0.04 - 1.26) * u + (0.07 + 0.09 * hh(i, 6)) * 4 * u * (1 - u), 0.02 + (bz - 0.02) * u); m.rotation.set(u * 5 + i, i * 0.7, u * (hh(i, 7) - 0.5) * 9); });
  });
  for (const l of [-1, 1]) manoSuelta(M, R, ['#fff4ea', '#4a2c8c'], (f) => (son(f) ? { p: [bx + l * 0.215, by - 0.03 + 0.006 * Math.sin(f * 0.25), bz + 0.02], de: [bx + l * 0.50, 0.53, bz + 0.42] } : null));
}
/** la pintura que cae de las dos boquillas, a cámara lenta: gotas que brillan y neblina */
function lluvia19(M: Mundo, R: THREE.Object3D) {
  const n = 260, g = new THREE.InstancedMesh(new THREE.SphereGeometry(0.017, 12, 9), new THREE.MeshBasicMaterial({ color: '#ffffff' }), n), q = new THREE.Matrix4();
  g.frustumCulled = false; g.layers.set(NOINK);
  const C = ['#9affff', '#d8fff8', '#7af0ff', '#c8ff9a'].map((c) => new THREE.Color(c));
  for (let i = 0; i < n; i++) g.setColorAt(i, C[i % 4]);
  R.add(g);
  const niebla = Array.from({ length: 10 }, (_, i) => halo(R, 0, 0, 0, '#8ae8ff', 1, 0) && { i, s: halo(R, 0, 0, 0, '#8ae8ff', 1, 0) });
  const LENTO = 0.42; // cámara lenta
  M.anim.push((t) => {
    const f = t * 30, d = (f - GOLPE.escupe) / 30, on = d > 0 && f < E.s08;
    g.visible = on;
    niebla.forEach(({ i, s }) => { s.visible = on; if (!on) return; const a = d * LENTO, l = i % 2 ? 0.2 : -0.2; s.position.set(CAJA19[0] + l * 1.4 + 0.25 * Math.sin(i * 2.1), 2.5 - 1.7 * uno(a * 1.5 - i * 0.05), CAJA19[2] - 0.1 - 0.2 * hh(i, 3)); const z = 0.6 + 1.3 * uno(a * 1.6); s.scale.set(z, z, 1); (s.material as THREE.SpriteMaterial).opacity = 0.16 * uno(a * 6 - i * 0.2); });
    if (!on) return;
    for (let i = 0; i < n; i++) {
      const nace = 0.55 * hh(i, 71), a = Math.max(0, d * LENTO * 2.1 - nace), l = i % 2 ? 1 : -1;
      const x = CAJA19[0] - l * 0.197 + (hh(i, 72) - 0.5) * 1.3 * a, z = CAJA19[2] - 0.05 - (0.1 + 0.9 * hh(i, 73)) * a * 0.75, y = CAJA19[1] - 0.31 - 0.5 * a - 1.5 * a * a;
      const k = a > 0 && y > 0.02 ? 0.55 + 0.9 * hh(i, 74) : 0;
      g.setMatrixAt(i, q.makeScale(k, k * (1 + 0.8 * a), k).setPosition(x, k ? y : -50, z));
    }
    g.instanceMatrix.needsUpdate = true;
  });
}

// ================================================================================================ la calle de Róterdam, al anochecer
/** la fachada: x del hueco de la puerta y plano en que está */
export const FACH = { x: 2.05, z: -4 } as const;
const DENTRO = () => ctex('dentro19', 512, 768, (g) => {
  const c = g.createLinearGradient(0, 0, 0, 768); c.addColorStop(0, '#ffb04a'); c.addColorStop(0.5, '#ffd98a'); c.addColorStop(1, '#c86a3a'); g.fillStyle = c; g.fillRect(0, 0, 512, 768);
  for (let y = 0; y < 5; y++) for (let x = -8; x < 9; x++) { const y0 = 560 + y * y * 9 + y * 6, y1 = 560 + (y + 1) * (y + 1) * 9 + (y + 1) * 6, a = 34 + y * 9, b = 34 + (y + 1) * 9; g.fillStyle = (x + y) % 2 ? '#c83a3a' : '#fff0d8'; g.beginPath(); g.moveTo(256 + x * a, y0); g.lineTo(256 + (x + 1) * a, y0); g.lineTo(256 + (x + 1) * b, y1); g.lineTo(256 + x * b, y1); g.fill(); }
  g.fillStyle = '#c8283a'; g.fillRect(60, 420, 392, 140); g.fillStyle = '#fff0d8'; for (let i = 0; i < 9; i++) g.fillRect(66 + i * 44, 436, 20, 124); g.fillStyle = '#e8e4f0'; g.fillRect(48, 404, 416, 22);
  g.fillStyle = '#5a1c34'; g.fillRect(70, 90, 372, 150); for (let i = 0; i < 3; i++) { g.fillStyle = ['#ffd23c', '#ff8a4a', '#8ae0c8'][i]; g.fillRect(84 + i * 120, 104, 104, 122); }
});
/** carril bici rojo, con su bici pintada */
const CARRIL = () => ctex('carril19', 1024, 512, (g) => {
  g.fillStyle = '#b8484a'; g.fillRect(0, 0, 1024, 512);
  for (let i = 0; i < 2600; i++) { g.fillStyle = hh(i, 1) > 0.5 ? 'rgba(90,20,40,0.35)' : 'rgba(255,190,170,0.3)'; g.fillRect(hh(i, 2) * 1024, hh(i, 3) * 512, 4, 4); }
  g.fillStyle = '#fff4e8'; g.fillRect(0, 14, 1024, 20); g.fillRect(0, 478, 1024, 20);
  g.strokeStyle = '#fff4e8'; g.lineWidth = 17; g.lineCap = 'round'; g.lineJoin = 'round';
  for (const x of [400, 620]) { g.beginPath(); g.arc(x, 300, 74, 0, 7); g.stroke(); }
  g.beginPath(); g.moveTo(400, 300); g.lineTo(456, 200); g.lineTo(585, 200); g.lineTo(505, 300); g.closePath(); g.moveTo(505, 300); g.lineTo(440, 170); g.moveTo(410, 168); g.lineTo(470, 168); g.moveTo(620, 300); g.lineTo(572, 160); g.lineTo(620, 150); g.stroke();
});
/** puente Erasmus: el pilono doblado y sus cables, blanco e iluminado */
function puenteErasmo(R: THREE.Object3D, x: number, z: number, k: number) {
  const G = new THREE.Group(), b = lam('puente19', () => ({ color: '#eaf2ff', emissive: '#8ab4f0', emissiveIntensity: 0.55 })), hi = glow('#cfe4ff');
  G.position.set(x, 0, z); G.scale.setScalar(k); R.add(G);
  const P: P3[] = [[-1.4, 0, 0], [0.4, 9.5, 0], [-1.9, 21, 0]];
  for (const s of [-0.9, 0.9]) { barra(G, [P[0][0], P[0][1], s * 1.6], [P[1][0], P[1][1], s], 0.55, b, false, 16); barra(G, [P[1][0], P[1][1], s], [P[2][0], P[2][1], s * 0.25], 0.48, b, false, 16); }
  caja(G, 74, 0.8, 4, b, 6, 3.4, 0);
  for (let i = 0; i < 12; i++) barra(G, [-1.0 - 0.07 * i, 12.4 + 0.7 * i, 0], [8 + i * 3.1, 4.1, 0], 0.07, hi, false, 6);
  for (let i = 0; i < 3; i++) barra(G, [-1.8, 20.4 - i, 0], [-15 + i * 1.2, 4.1, 0], 0.11, hi, false, 6);
  for (let i = 0; i < 18; i++) halo(R, x + k * (-28 + i * 4), k * 4.6, z + 2.2 * k, '#ffe0a0', 1.5 * k, 0.6);
}
/** 0 la noche del atraco · 1 vuelve y lee el cartel */
export function rotterdam(M: Mundo, v: number) {
  const R = M.root, Z = FACH.z, TI = '#e8c8dc', o = (q: OpcEscultura): OpcEscultura => ({ ...q, tinte: q.tinte ?? TI });
  // suelo: adoquines, carril bici rojo y calzada
  lamina(R, 'empedrado', [-30, 30], [0, 6.2], 1, 1, (u, w) => [u, 0, Z + 6.2 - w], o({ luz: 0.5, tinte: '#d8b0c4' }));
  const T = CARRIL(); T.repeat.set(15, 1);
  const ca = mesh(new THREE.PlaneGeometry(60, 2.0).rotateX(-PI / 2), lam('carrilM19', () => ({ map: T })), false); ca.position.set(0, 0.0, Z + 7.2); R.add(ca);
  caja(R, 60, 0.10, 0.16, lam('bordillo19', () => ({ color: '#d8c8d0' })), 0, -0.03, Z + 6.2);
  const ag = mesh(new THREE.PlaneGeometry(160, 60).rotateX(-PI / 2), lam('calzada19', () => ({ color: '#6a4a72' })), false); ag.position.set(0, -0.02, Z - 34); R.add(ag);
  const cal = mesh(new THREE.PlaneGeometry(60, 30).rotateX(-PI / 2), lam('calzada19b', () => ({ color: '#5a4468' })), false); cal.position.set(0, -0.01, Z + 23.2); R.add(cal);
  // el local, con su puerta de verdad y el neón de la hamburguesa del tejado
  ponerEscultura(R, 'fachadah', 0, 0, Z, 1, 0, { luz: 0.62, propia: 0.10, brillo: '#ffe0c0', pulido: 30 });
  const de = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 2.7), new THREE.MeshBasicMaterial({ map: DENTRO(), fog: false })); de.position.set(FACH.x, 1.3, Z - 1.35); R.add(de);
  for (const s of [-1, 1]) caja(R, 0.06, 2.6, 1.4, lam('jamba19', () => ({ color: '#e8a860' })), FACH.x + s * 0.88, 0, Z - 0.72);
  caja(R, 1.9, 0.05, 1.5, lam('umbral19', () => ({ color: '#c86a4a' })), FACH.x, 0, Z - 0.7);
  caja(R, 8.4, 5.4, 7, lam('cuerpo19', () => ({ color: '#6a3048' })), 0.3, 0, Z - 5.2);
  halo(R, 0, 5.2, Z + 1.5, '#ffb050', 6.5, 0.42); halo(R, 0, 3.62, Z + 0.8, '#ff7a5a', 6, 0.35); halo(R, -1.05, 1.7, Z + 0.5, '#ffd080', 4.4, 0.26); halo(R, FACH.x, 1.4, Z + 0.4, '#ffd080', 2.6, 0.34);
  // las hojas de la puerta, con el cartel colgado en la de la derecha
  const hojas = [-1, 1].map((s) => {
    const g = new THREE.Group(), i = new THREE.Group();
    g.position.set(FACH.x + s * 0.80, 0, Z + 0.10);
    if (s > 0) { i.rotation.y = PI; g.add(i); } else g.add(i);
    ponerEscultura(i, 'hojah', 0, 0, 0, 1, 0, o(ACE));
    vidrio(i, 0.56, 1.66, 0.395, 1.36, 0, 0, true);
    if (s > 0) ponerEscultura(g, 'cartelmarca', -0.395, 1.09, 0.055, 0.62, 0, { luz: 0.8, propia: 0.22 });
    R.add(g);
    return { s, g };
  });
  M.anim.push((t) => {
    const f = t * 30, q = (f - GOLPE.portazo + 5) / 6;
    let a = 0;
    if (v === 0 && f >= E.s05 && f < E.s06 + 40) a = q <= 0 ? 0 : 1.75 * (q < 1 ? suave(q) : 0.86 + 0.14 * Math.cos((q - 1) * 1.4) * Math.exp(-(q - 1) * 0.12)) * (1 - 0.85 * suave((f - E.s05b - 4) / 34));
    hojas.forEach(({ s, g }) => (g.rotation.y = s < 0 ? -a : a));
  });
  // a los lados, tiendas; detrás, las casas cubo; a lo lejos, el puente
  lamina(R, 'tiendasc', [0, 21.6], [0, 5.4], 1, 1, (u, w) => [-25.2 + u, w, Z - 0.3], o({ luz: 0.6, propia: 0.05, tinte: '#d8a0c0' }));
  lamina(R, 'tiendasc', [2, 23.6], [0, 5.4], 1, 1, (u, w) => [4.55 + u - 2, w, Z - 0.3], o({ luz: 0.6, propia: 0.05, tinte: '#d8a0c0' }));
  for (const [x, w] of [[-14.4, 21.6], [15.35, 21.6]]) caja(R, w, 5.4, 5, lam('traseras19', () => ({ color: '#5a3058' })), x, 0, Z - 2.9);
  for (const [x, z, k, y] of [[-6.6, -9.5, 1.05, 0.25], [-12.2, -11, 1.12, 0.8], [7.2, -9.2, 1.08, 0.5], [12.8, -10.6, 1.12, 0.1], [18.2, -12.5, 1.15, 0.6], [-18, -13, 1.15, 0.35], [1.8, -14, 1.2, 0.7]] as const) ponerEscultura(R, 'casacubo', x, 1.2, Z + z + 4, k, y, { luz: 0.62, propia: 0.14, brillo: '#fff0b0', pulido: 20 });
  puenteErasmo(R, -26, -92, 1.75);
  // bicis, farolas y el nombre de la ciudad
  for (const [x, z, y, k] of [[-2.75, 0.95, 0.06, 1], [-1.75, 1.05, -0.08, 1.02], [-0.72, 0.92, 0.10, 0.98], [4.3, 1.0, -0.1, 1]] as const) ponerEscultura(R, 'bicih', x, 0, Z + z, k, y, o({ luz: 0.5, brillo: '#c0c8e0', pulido: 40 }));
  for (const [x, z] of [[-4.6, 4.6], [5.0, 4.6]] as const) { ponerEscultura(R, 'farolalon', x, 0, Z + z, 1, 0, { luz: 0.5, brillo: '#6a6a80', pulido: 30, propia: 0.18 }); halo(R, x, 3.55, Z + z + 0.1, '#ffd890', 2.4, 0.7); }
  for (const s of [-1, 1]) cil(R, 0.045, 0.045, 3.1, lam('poste19', () => ({ color: '#c8c8d8' })), -3.9 + s * 0.85, 1.55, Z + 2.55, 16);
  letrero(R, 'ROTTERDAM', -3.9, 2.72, Z + 2.62, 2.35, 0.56, { fondo: '#1f56b8', tinta: '#ffffff', borde: '#ffffff', luz: true });
  // guirnaldas de lado a lado
  const bo = ['#ffe08a', '#ff8a8a', '#8ae0ff', '#ffe08a', '#a8ff9a', '#ffb0f0'];
  for (const [z, y] of [[2.6, 5.2], [5.6, 5.6]] as const) { guirnalda(R, [-9.5, y, Z + z], [0, y + 0.35, Z + z - 0.3], 16, 0.9, bo, 0.075, 0.5); guirnalda(R, [0, y + 0.35, Z + z - 0.3], [9.5, y, Z + z], 16, 0.9, bo, 0.075, 0.5); }
  polvillo(M, 40, [0, 3, 0], [12, 5, 9], '#ffe0b0', 0.3);
  M.base = { mundo: 0.80, figuras: 0.95 };
  M.focos = [
    { p: [FACH.x, 2.2, Z + 1.6], r: 5.0, color: '#ffc070', k: 0.6 }, { p: [-1.05, 2.0, Z + 1.8], r: 5.4, color: '#ffb868', k: 0.55 }, { p: [0, 5.0, Z + 2.6], r: 6.5, color: '#ff9a50', k: 0.5 },
    { p: [-4.6, 3.5, Z + 4.6], r: 5.5, color: '#ffd890', k: 0.45 }, { p: [5.0, 3.5, Z + 4.6], r: 5.5, color: '#ffd890', k: 0.45 }, { p: [0, 3.0, 2.5], r: 4, color: '#b04cff', k: 0 },
  ];
  // «Nothing you can see!»: un fogonazo morado en el que casi se le ve la pintura
  M.anim.push((t) => { const f = t * 30, q = v === 0 && f >= GOLPE.chispa && f < GOLPE.chispa + 9 ? 1 - Math.abs((f - GOLPE.chispa - 4) / 5) ** 2 : 0; M.neon = q; M.focos[5].k = 1.1 * q; M.base.mundo = 0.80 - 0.45 * q; M.base.figuras = 0.95 - 0.38 * q; });
}

// ================================================================================================ la comisaría
/** pared de las fichas policiales: rayas de altura con su número */
const ALTURAS = () => ctex('alturas19', 1600, 1024, (g) => {
  const c = g.createLinearGradient(0, 0, 0, 1024); c.addColorStop(0, '#e8e0ea'); c.addColorStop(1, '#c8bcd0'); g.fillStyle = c; g.fillRect(0, 0, 1600, 1024);
  g.fillStyle = '#3a2c54'; g.textBaseline = 'middle'; g.font = '900 62px Cabina';
  // 3.2 m de alto: 320 px por metro
  for (let h = 40; h <= 300; h += 10) { const y = 1024 - h * 3.2, gr = h % 20 === 0; g.globalAlpha = gr ? 0.95 : 0.4; g.fillRect(gr ? 150 : 0, y - (gr ? 4 : 2), gr ? 1300 : 1600, gr ? 8 : 4); if (gr) { g.textAlign = 'left'; g.fillText(String(h), 24, y); g.textAlign = 'right'; g.fillText(String(h), 1576, y); } }
  g.globalAlpha = 1;
});
const COLORES = ['#ff3a4a', '#ffd23c', '#3af07a', '#4ab8ff', '#ff6ad8', '#ff9a2a'];
/** árbol de Navidad de 2.4 m, con las luces de verdad del árbol de la selva (arbolnav.json) */
function arbolito(M: Mundo, R: THREE.Object3D, x: number, z: number, k: number) {
  const G = new THREE.Group(); G.position.set(x, 0, z); G.scale.setScalar(k); R.add(G);
  ponerEscultura(G, 'arbolnav', 0, 0, 0, 1, 0, { luz: 0.55, propia: 0.10 });
  const L = (NAV as { luces: number[][] }).luces.filter((_, i) => i % 3 === 0), B = (NAV as { bolas: number[][] }).bolas, q = new THREE.Matrix4();
  const lu = new THREE.InstancedMesh(new THREE.SphereGeometry(0.30, 12, 9), new THREE.MeshBasicMaterial({ color: '#ffffff' }), L.length), C = COLORES.map((c) => new THREE.Color(c)), a = new THREE.Color();
  lu.frustumCulled = false; G.add(lu);
  L.forEach((p, i) => { lu.setMatrixAt(i, q.makeTranslation(p[0] * 1.03, p[1], p[2] * 1.03)); lu.setColorAt(i, C[i % 6]); });
  const bo = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 20, 14), lam('bola19', () => ({ color: '#ffffff' })), B.length); bo.frustumCulled = false; G.add(bo);
  B.forEach((b, i) => { bo.setMatrixAt(i, q.makeScale(b[3] * 1.5, b[3] * 1.5, b[3] * 1.5).setPosition(b[0] * 1.04, b[1], b[2] * 1.04)); bo.setColorAt(i, C[(i * 2 + 1) % 6]); });
  const hs = L.filter((_, i) => i % 9 === 4).map((p, i) => halo(R, x + p[0] * k * 1.05, p[1] * k, z + p[2] * k * 1.05, COLORES[(i * 2) % 6], 0.55, 0.5));
  M.anim.push((t) => { L.forEach((_, i) => lu.setColorAt(i, a.copy(C[i % 6]).multiplyScalar(0.55 + 0.6 * uno(0.5 + 1.2 * Math.sin(t * 5 + i * 2.1))))); lu.instanceColor!.needsUpdate = true; hs.forEach((h, i) => ((h.material as THREE.SpriteMaterial).opacity = 0.3 + 0.25 * Math.sin(t * 5 + i * 1.7))); });
  // la estrella de arriba
  const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 0.55 : 1.2, w = (i * PI) / 5; if (i) s.lineTo(r * Math.sin(w), r * Math.cos(w)); else s.moveTo(0, r); }
  const e = mesh(new THREE.ExtrudeGeometry(s, { depth: 0.3, bevelEnabled: true, bevelSize: 0.08, bevelThickness: 0.08, bevelSegments: 2 }), lam('estrella19', () => ({ color: '#ffd23c', emissive: '#ffb000', emissiveIntensity: 0.55 })), false); e.position.set(0, 16.4, -0.15); G.add(e);
  halo(R, x, 16.4 * k, z + 0.1, '#ffe08a', 1.3, 0.6);
  return G;
}
/** las cifras del marcador, en sus dos ventanas */
const CIFRA = (n: string) => ctex('cifra19' + n, 256, 300, (g) => {
  g.fillStyle = '#1c1430'; g.fillRect(0, 0, 256, 300); g.fillStyle = 'rgba(255,255,255,0.05)'; g.fillRect(0, 0, 256, 148); g.fillStyle = 'rgba(0,0,0,0.6)'; g.fillRect(0, 147, 256, 6);
  g.font = '900 270px Cabina'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = n === '0' ? '#ff5040' : '#ffe08a'; g.fillText(n, 128, 164);
});
/** la boca de la lámpara morada, en la mano del policía (tomas.ts, S09a) */
export const LAMPARA: P3 = [0.11, 1.285, 0.28];
/** 0 rueda de reconocimiento y luz morada · 1 la fiesta con el marcador */
export function poli19(M: Mundo, v: number) {
  const R = M.root, Z = -2.6, XX = 3.4, HH = v ? 4.3 : 3.2, YM = 1.98, op: OpcEscultura = { luz: 0.55, propia: 0.02, tinte: v ? '#9ab4e8' : '#8a9ad0' };
  piso(R, 'tarima', -XX, XX, Z, 5.2, { luz: 0.42, tinte: v ? '#b8a8c8' : '#9a94b8' });
  pared(R, 'muroliso', [-XX, Z], [XX, Z], HH, op); pared(R, 'muroliso', [-XX, 5.2], [-XX, Z], HH, op); pared(R, 'muroliso', [XX, Z], [XX, 5.2], HH, op);
  plano(R, 2 * XX, 7.8, col('#2a3258'), 0, HH, 1.3, 0, PI / 2).receiveShadow = false;
  if (v === 0) {
    const m = mesh(new THREE.PlaneGeometry(4.4, 2.816), lam('fichas19', () => ({ map: ALTURAS() })), false); m.position.set(-0.45, 1.408, Z + 0.05); R.add(m);
    for (const s of [-1, 1]) caja(R, 0.09, 2.86, 0.08, lam('marcof19', () => ({ color: '#4a3a78' })), -0.45 + s * 2.24, 0, Z + 0.05); caja(R, 4.57, 0.09, 0.08, lam('marcof19', () => ({ color: '#4a3a78' })), -0.45, 2.82, Z + 0.05);
    arbolito(M, R, 0.90, -1.50, 0.142);
    ponerEscultura(R, 'regalob', 0.40, 0, -0.86, 0.92, 0.4, LACA); ponerEscultura(R, 'regalob', 1.52, 0, -0.76, 0.78, -0.3, { ...LACA, tinte: '#ffb0c0' }); ponerEscultura(R, 'regalob', 0.94, 0, -0.66, 0.58, 0.9, { ...LACA, tinte: '#d0b0ff' });
    const uv = [halo(R, ...LAMPARA, '#b44aff', 1.0, 0.8), halo(R, ...LAMPARA, '#e8c8ff', 0.42, 0.9)], cn = cono(R, LAMPARA, [-0.34, 1.12, -0.95], 0.07, 0.62, '#a040ff', 0.5);
    M.neon = 0;
    M.focos = [
      { p: [0.2, 2.9, 0.8], r: 7, color: '#ffd8a0', k: 0.55 }, { p: [0.90, 1.5, -0.5], r: 2.6, color: '#ffc070', k: 0.4 }, { p: [-2.6, 2.6, 2.6], r: 7, color: '#6a8cff', k: 0.4 },
      { p: [0.1, 1.5, 0.1], r: 6.5, color: '#9a30ff', k: 0 }, { p: [1.2, 2.6, 1.6], r: 5.5, color: '#5a30ff', k: 0 }, { p: [-0.2, 1.2, 0.5], r: 2.4, color: '#7aff5a', k: 0 },
    ];
    M.anim.push((t) => {
      const f = t * 30, d = f - GOLPE.morada, q = d < 0 ? 0 : d < 3 ? [0.8, 0.15, 0.9][Math.floor(d)] : 1; // parpadea como un tubo al encenderse
      M.neon = q; M.base.mundo = 0.52 - 0.34 * q; M.base.figuras = 0.90 - 0.46 * q;
      [0.55, 0.4, 0.4].forEach((k, i) => (M.focos[i].k = k * (1 - q * (i === 1 ? 0.1 : 0.94)))); M.focos[3].k = 1.25 * q; M.focos[4].k = 0.75 * q; M.focos[5].k = 0.34 * q;
      uv.forEach((h) => (h.visible = q > 0.3 && f < E.s09b)); cn.uK.value = f < E.s09b ? 0.5 * q : 0; // al irse la jefa del cuadro no se queda su resplandor flotando
    });
    M.base = { mundo: 0.52, figuras: 0.9 };
    polvillo(M, 50, [-0.6, 1.5, 0], [4.4, 2.2, 2], '#d8b0ff', 0.4);
    return;
  }
  // la fiesta: marcador, banderines, globos, tarta en forma de hamburguesa y confeti
  ponerEscultura(R, 'marcadorp', 0, YM, Z + 0.22, 1.12, 0, { luz: 0.66, propia: 0.14, brillo: '#ffe8a0', pulido: 40 });
  const num = [-1, 1].map((s) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.66), new THREE.MeshBasicMaterial({ map: CIFRA('0'), fog: false })); m.position.set(s * 0.335 * 1.12, YM + 0.555 * 1.12, Z + 0.22 + 0.075 * 1.12); R.add(m); return m; });
  M.anim.push((t) => {
    const f = t * 30, d = f - GOLPE.cero, r = Math.floor(Math.max(0, f - E.s14) / 2);
    const n = d >= 0 ? ['', '0'] : [String(1 + Math.floor(hh(r, 81) * 9)), String(Math.floor(hh(r, 82) * 10))];
    num.forEach((m, i) => { const mt = m.material as THREE.MeshBasicMaterial; mt.map = CIFRA(n[i]); m.scale.y = d >= 0 && d < 6 ? 0.6 + 0.4 * rebote(d / 6) : 1; });
  });
  for (let i = 0; i < 15; i++) halo(R, (-1.165 + i * 0.1664) * 1.12, YM + 1.565 * 1.12, Z + 0.42, i % 2 ? '#ffd23c' : '#fff0c0', 0.42, 0.55);
  for (const x0 of [-2.4, 0]) ponerEscultura(R, 'banderines', x0, 4.02, Z + 0.7, 1.0, 0, { luz: 0.7 }); // cada tira mide 2,4 y empieza en su x
  for (const s of [-1, 1]) ponerEscultura(R, 'globos', s * 2.35, 1.9, Z + 0.9, 0.95, s * 0.4, { luz: 0.66 });
  ponerEscultura(R, 'archivador', -2.85, 0, -1.9, 1, 0, ACE);
  caja(R, 1.9, 0.76, 0.8, lam('mantel19', () => ({ color: '#f2efe6' })), 0, 0, -0.95); caja(R, 1.98, 0.05, 0.88, lam('mantel19b', () => ({ color: '#c8283a' })), 0, 0.76, -0.95);
  ponerEscultura(R, 'hamburg', 0, 0.81, -0.95, 0.62, 0.2, RICO); for (const s of [-1, 1]) { ponerEscultura(R, 'patatas', s * 0.58, 0.81, -0.9, 0.42, 0.2 * s, RICO); ponerEscultura(R, 'refresco', s * 0.82, 0.81, -1.02, 0.36, 0.4, LACA); }
  // confeti: revienta con «So how many…» y al llegar el cero ya no queda alegría
  const n = 170, cf = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.055, 0.032), new THREE.MeshBasicMaterial({ color: '#ffffff', side: THREE.DoubleSide }), n), q = new THREE.Object3D(); cf.frustumCulled = false; cf.layers.set(NOINK); R.add(cf);
  for (let i = 0; i < n; i++) cf.setColorAt(i, new THREE.Color(COLORES[i % 6]));
  M.anim.push((t) => {
    const s = (t * 30 - E.s14) / 30;
    for (let i = 0; i < n; i++) {
      const v0 = 2.6 + 2.2 * hh(i, 91), a = (hh(i, 92) - 0.5) * 1.5, la = i % 2 ? 1 : -1, y = 1.7 + v0 * Math.min(s, 0.55) * 1.1 - 0.62 * Math.max(0, s - 0.35 - 0.3 * hh(i, 93));
      q.position.set(la * 1.7 - la * Math.min(1, s * 2.2) * (0.3 + 1.6 * hh(i, 94)) + 0.14 * Math.sin(s * 3 + i), Math.max(0.02 + 0.002 * (i % 9), y), -0.9 + 1.9 * hh(i, 95) + a * 0.2);
      q.rotation.set(s * (4 + 5 * hh(i, 96)) * (y > 0.02 ? 1 : 0) + (y > 0.02 ? 0 : PI / 2), i, s * 3); q.updateMatrix(); cf.setMatrixAt(i, q.matrix);
    }
    cf.instanceMatrix.needsUpdate = true;
  });
  M.base = { mundo: 0.72, figuras: 0.96 };
  M.focos = [{ p: [0, 3.0, 0.6], r: 7, color: '#ffe0a0', k: 0.55 }, { p: [0, 2.7, Z + 1.1], r: 3.6, color: '#ffc860', k: 0.5 }];
  M.anim.push((t) => { const d = t * 30 - GOLPE.cero; M.focos[0].k = d < 0 ? 0.55 : 0.55 - 0.25 * suave(d / 8); });
}

// ================================================================================================ el baño del ladrón
export function bano19(M: Mundo) {
  const R = M.root, Z = -1.5, XX = 2.3, HH = 2.9, TI = '#b8e8e8', mu: OpcEscultura = { luz: 0.6, propia: 0.05, tinte: TI };
  piso(R, 'suelobano', -XX, XX, Z, 4.6, { luz: 0.5, tinte: '#c8e0e8' });
  pared(R, 'azulejoh', [-XX, Z], [XX, Z], HH, mu); pared(R, 'azulejoh', [-XX, 4.6], [-XX, Z], HH, mu); pared(R, 'azulejoh', [XX, Z], [XX, 4.6], HH, mu);
  plano(R, 2 * XX, 6.1, col('#e8f4f0'), 0, HH, 1.55, 0, PI / 2).receiveShadow = false;
  ponerEscultura(R, 'banerab', 0.0, 0, -0.55, 1.12, 0, { luz: 0.62, propia: 0.05, brillo: '#ffffff', pulido: 60 });
  // ventana redonda con la luna, espejo, ducha, toalla y estante de botes
  const v = mesh(new THREE.CircleGeometry(0.34, 48), new THREE.MeshBasicMaterial({ map: LUNA19() }), false); v.position.set(1.35, 2.05, Z + 0.03); R.add(v);
  const a = mesh(new THREE.TorusGeometry(0.35, 0.045, 14, 56), lam('laton19', () => ({ color: '#e8b03a' })), false); a.position.set(1.35, 2.05, Z + 0.05); R.add(a);
  const lt = lam('laton19', () => ({ color: '#e8b03a' }));
  barra(R, [0.98, 1.1, -0.95], [0.98, 2.42, -0.95], 0.024, lt, false, 14); barra(R, [0.98, 2.42, -0.95], [0.52, 2.46, -0.72], 0.024, lt, false, 14);
  const al = mesh(new THREE.CylinderGeometry(0.05, 0.16, 0.09, 32), lt, false); al.position.set(0.50, 2.40, -0.70); R.add(al);
  caja(R, 0.72, 0.035, 0.18, lam('balda19', () => ({ color: '#ffffff' })), -1.35, 1.62, Z + 0.11);
  [['#ff6a8a', 0.24], ['#4ab8ff', 0.30], ['#ffd23c', 0.20], ['#8ae05a', 0.27]].forEach(([c, h], i) => { cil(R, 0.045, 0.055, h as number, lam('bote19' + c, () => ({ color: c as string })), -1.62 + i * 0.18, 1.655 + (h as number) / 2, Z + 0.12, 24); cil(R, 0.022, 0.03, 0.05, lam('tapon19', () => ({ color: '#ffffff' })), -1.62 + i * 0.18, 1.68 + (h as number), Z + 0.12, 16); });
  letrero(R, 'WASH ME', -1.35, 2.18, Z + 0.05, 0.8, 0.24, { fondo: '#fff4e0', tinta: '#c8283a', borde: '#c8283a' });
  // pompas que suben
  const P = Array.from({ length: 16 }, (_, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), new THREE.MeshPhongMaterial({ color: '#c8f0ff', transparent: true, opacity: 0.34, shininess: 120, specular: '#ffffff', depthWrite: false })); m.layers.set(NOINK); R.add(m); return m; });
  M.anim.push((t) => P.forEach((m, i) => { const u = (t * (0.16 + 0.12 * hh(i, 1)) + hh(i, 2)) % 1, r = 0.028 + 0.05 * hh(i, 3); const x0 = -1.0 + 2.0 * hh(i, 4), z0 = -0.7 + 0.9 * hh(i, 5); // las de delante suben por los lados: una pasaba entre los ojos y parecía una nariz
    m.position.set((z0 > -0.64 && Math.abs(x0) < 0.5 ? Math.sign(x0) * (0.44 + 0.5 * Math.abs(x0)) : x0) + 0.08 * Math.sin(t * 2 + i), 0.9 + 1.9 * u, z0); m.scale.setScalar(r * Math.min(1, 8 * u, 8 * (1 - u))); }));
  halo(R, 0, 2.5, -0.2, '#fff0c0', 2.6, 0.35);
  M.base = { mundo: 0.84, figuras: 0.98 };
  M.focos = [{ p: [0, 2.6, 0.6], r: 5, color: '#fff0c8', k: 0.4 }];
}
const LUNA19 = () => ctex('luna19', 256, 256, (g) => { g.fillStyle = '#4a2a78'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 26; i++) { g.fillStyle = '#ffe8b0'; g.globalAlpha = 0.4 + 0.6 * hh(i, 3); g.beginPath(); g.arc(hh(i, 1) * 256, hh(i, 2) * 256, 1.5 + 2 * hh(i, 4), 0, 7); g.fill(); } g.globalAlpha = 1; g.fillStyle = '#fff0c0'; g.beginPath(); g.arc(150, 104, 56, 0, 7); g.fill(); g.fillStyle = '#4a2a78'; g.beginPath(); g.arc(124, 90, 50, 0, 7); g.fill(); });

// ================================================================================================ la pintura de cerca y el mapa
const TELA19 = () => ctex('tela19', 1024, 1024, (g) => {
  for (let i = 0; i < 6; i++) { g.fillStyle = i % 2 ? '#2a1a5c' : '#7a5ac8'; g.fillRect(0, (i * 1024) / 6, 1024, 1024 / 6 + 1); }
  for (let y = 0; y < 1024; y += 16) for (let x = 0; x < 1024; x += 16) { g.fillStyle = (x + y) % 32 ? 'rgba(255,255,255,0.05)' : 'rgba(10,0,40,0.16)'; g.beginPath(); g.ellipse(x + 8, y + 8, 7, 4.6, (y / 16) % 2 ? 0.6 : -0.6, 0, 7); g.fill(); }
});
/** el mapa de la ciudad, de noche: el río con sus puentes, manzanas, canales y una lucecita por tienda */
const MAPA19 = () => ctex('mapa19', 1600, 1160, (g) => {
  g.fillStyle = '#2c1c5a'; g.fillRect(0, 0, 1600, 1160);
  g.strokeStyle = 'rgba(170,140,255,0.34)'; g.lineWidth = 5;
  for (let i = -6; i < 26; i++) { g.beginPath(); g.moveTo(i * 86 - 120, 0); g.lineTo(i * 86 + 180, 1160); g.stroke(); }
  for (let i = -4; i < 20; i++) { g.beginPath(); g.moveTo(0, i * 84 + 120); g.lineTo(1600, i * 84 - 140); g.stroke(); }
  for (let i = 0; i < 260; i++) { g.save(); g.translate(hh(i, 1) * 1600, hh(i, 2) * 1160); g.rotate(-0.16); g.fillStyle = ['#4a328c', '#3f2a7c', '#583a9c'][i % 3]; g.fillRect(-26, -22, 34 + 30 * hh(i, 3), 30 + 20 * hh(i, 4)); g.restore(); }
  const rio = () => { g.beginPath(); g.moveTo(-40, 700); g.bezierCurveTo(260, 560, 420, 860, 700, 790); g.bezierCurveTo(960, 726, 1010, 520, 1240, 560); g.bezierCurveTo(1420, 590, 1500, 700, 1660, 640); };
  g.lineCap = 'round'; rio(); g.lineWidth = 170; g.strokeStyle = '#1a1040'; g.stroke(); rio(); g.lineWidth = 150; g.strokeStyle = '#2f7ad8'; g.stroke(); rio(); g.lineWidth = 96; g.strokeStyle = '#4a9af0'; g.stroke();
  g.strokeStyle = '#eaf2ff'; g.lineWidth = 15; for (const [x0, y0, x1, y1] of [[560, 700, 600, 910], [900, 610, 1010, 800]]) { g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); }
  g.font = '900 118px Cabina'; g.textAlign = 'center'; g.lineWidth = 22; g.lineJoin = 'round'; g.strokeStyle = '#1a1040'; g.strokeText('ROTTERDAM', 800, 176); g.fillStyle = '#ffe08a'; g.fillText('ROTTERDAM', 800, 176);
});
/** la hélice del código: dos hebras de bolitas con sus peldaños */
function helice(M: Mundo, R: THREE.Object3D, x: number, y: number, z: number, k: number, giro: number) {
  const G = new THREE.Group(), n = 15; G.position.set(x, y, z); G.rotation.z = giro; G.scale.setScalar(k); R.add(G);
  const A = new THREE.Group(); G.add(A);
  for (let i = 0; i < n; i++) {
    const a = i * 0.52, h = (i - (n - 1) / 2) * 0.115, c = [NEON[0], NEON[4], NEON[2]][i % 3];
    for (const s of [0, PI]) { const m = mesh(new THREE.SphereGeometry(0.058, 20, 14), glow(s ? NEON[2] : NEON[1]), false); m.position.set(0.26 * Math.cos(a + s), h, 0.26 * Math.sin(a + s)); A.add(m); }
    barra(A, [0.22 * Math.cos(a), h, 0.22 * Math.sin(a)], [-0.22 * Math.cos(a), h, -0.22 * Math.sin(a)], 0.020, glow(c), false, 10);
  }
  M.anim.push((t) => (A.rotation.y = t * 1.8));
  return G;
}
/** dónde está la lucecita del local en el mapa (m, en el plano de la pared) */
export const LUZ_MAPA: P3 = [0.34, 1.86, -1.46];
/** 0 la lupa sobre la camiseta: cada gota lleva el código de su tienda · 1 el mapa de la ciudad que delata dónde has estado */
export function codigo19(M: Mundo, v: number) {
  const R = M.root;
  M.neon = 1;
  if (v === 0) {
    const T = TELA19(); T.repeat.set(1.2, 1.6);
    const f = new THREE.Mesh(new THREE.PlaneGeometry(6, 8, 30, 30), new THREE.MeshBasicMaterial({ map: T })); f.position.set(0, 1.4, -1.2); { const p = f.geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, 0.10 * Math.sin(p.getX(i) * 1.7 + p.getY(i) * 0.6) + 0.05 * Math.sin(p.getY(i) * 2.3)); } R.add(f);
    for (let i = 0; i < 46; i++) {
      const x = -1.9 + 3.8 * hh(i, 1), y = -0.6 + 4.2 * hh(i, 2), r = 0.05 + 0.13 * hh(i, 3) ** 2, c = NEON[i % 5], m = mesh(new THREE.SphereGeometry(r, 26, 18).scale(1, 0.94, 0.45), glow(c), false);
      m.position.set(x, y, -1.06); R.add(m); halo(R, x, y, -0.98, c, r * 6, 0.42);
      const b = mesh(new THREE.SphereGeometry(r * 0.2, 12, 9), glow('#ffffff'), false); b.position.set(x - r * 0.34, y + r * 0.36, -1.06 + r * 0.4); R.add(b);
    }
    // la lupa: aro dorado, mango y, dentro, la gota aumentada con su hélice y la hamburguesita de la tienda
    const L = new THREE.Group(); R.add(L);
    const la = lam('lupa19', () => ({ color: '#ffc42e', emissive: '#a86a00', emissiveIntensity: 0.5 }));
    const di0 = new THREE.Mesh(new THREE.CircleGeometry(0.80, 72), new THREE.MeshBasicMaterial({ map: GOTA19() })); L.add(di0);
    const ar = mesh(new THREE.TorusGeometry(0.84, 0.075, 20, 84), la, false); ar.position.z = 0.03; L.add(ar);
    barra(L, [0.60, -0.62, 0.03], [1.24, -1.30, 0.03], 0.085, lam('mango19', () => ({ color: '#8a3a1c' })), false, 24);
    helice(M, L, -0.20, 0.13, 0.16, 0.54, 0.16); // por encima del letrero de la tienda, sin taparlo
    const ham = ponerEscultura(L, 'hamburg', 0.24, 0.02, 0.14, 0.44, 0.3, { luz: 0.9, propia: 0.30, tinte: '#d8ffb0' });
    M.anim.push((t) => { const f1 = t * 30, q = entre([[E.s10, 0.9, 0.75, 0.5], [E.s10 + 18, 0.0, 1.43, 0], [E.s10b, -0.03, 1.45, 0]], f1); L.position.set(q[0], q[1], -0.62); L.rotation.z = q[2] * 0.5; ham.rotation.y = 0.3 + 0.5 * Math.sin(t * 1.4); });
    M.base = { mundo: 0.9, figuras: 0.95 };
    M.focos = [{ p: [0, 1.6, 1.4], r: 5, color: '#c08aff', k: 0.4 }];
    return;
  }
  const Z = -1.5;
  pared(R, 'muroliso', [-4, Z], [4, Z], 3.2, { luz: 0.55, tinte: '#7a6ac8' }); piso(R, 'tarima', -4, 4, Z, 4, { luz: 0.4, tinte: '#8a7ac0' });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(2.9, 2.1), new THREE.MeshBasicMaterial({ map: MAPA19() })); m.position.set(0, 1.62, Z + 0.05); R.add(m);
  for (const s of [-1, 1]) { caja(R, 0.10, 2.3, 0.10, lam('marcom19', () => ({ color: '#c8843a' })), s * 1.5, 0.47, Z + 0.06); caja(R, 3.1, 0.10, 0.10, lam('marcom19', () => ({ color: '#c8843a' })), 0, 1.57 + s * 1.10, Z + 0.06); }
  for (let i = 0; i < 34; i++) { const x = -1.32 + 2.64 * hh(i, 11), y = 0.75 + 1.45 * hh(i, 12); if (Math.hypot(x - LUZ_MAPA[0], y - LUZ_MAPA[1]) < 0.2) continue; const b = mesh(new THREE.SphereGeometry(0.018, 14, 10), glow('#ffb84a'), false); b.position.set(x, y, Z + 0.075); R.add(b); halo(R, x, y, Z + 0.10, '#ffa030', 0.14, 0.5); }
  const N = [mesh(new THREE.SphereGeometry(0.042, 22, 16), glow('#8aff4a'), false), halo(R, LUZ_MAPA[0], LUZ_MAPA[1], Z + 0.13, '#6aff4a', 1.0, 0.9)] as const; N[0].position.set(LUZ_MAPA[0], LUZ_MAPA[1], Z + 0.085); R.add(N[0]);
  const aros = [0, 1, 2].map(() => { const q = mesh(new THREE.TorusGeometry(0.1, 0.008, 10, 48), new THREE.MeshBasicMaterial({ color: '#a8ff6a', transparent: true }), false); q.position.set(LUZ_MAPA[0], LUZ_MAPA[1], Z + 0.09); q.layers.set(NOINK); R.add(q); return q; });
  const hb = ponerEscultura(R, 'hamburg', LUZ_MAPA[0], LUZ_MAPA[1] + 0.10, Z + 0.22, 0.34, 0.3, { luz: 0.8, propia: 0.22 });
  M.anim.push((t) => { const f = t * 30, d = f - GOLPE.mapa, on = d >= 0; N[0].visible = N[1].visible = on; aros.forEach((q, i) => { const u = ((d / 26 + i / 3) % 1 + 1) % 1; q.visible = on; q.scale.setScalar(0.5 + 3.2 * u); (q.material as THREE.MeshBasicMaterial).opacity = 0.9 * (1 - u); }); const k = on ? 0.34 * rebote(d / 9) : 0.0001; hb.scale.setScalar(Math.max(1e-4, k)); hb.visible = on; hb.rotation.y = 0.3 + 0.08 * d; });
  M.base = { mundo: 0.62, figuras: 0.74 };
  M.focos = [{ p: [0, 2.4, 1.2], r: 5.5, color: '#b070ff', k: 0.6 }, { p: [LUZ_MAPA[0], LUZ_MAPA[1], -0.9], r: 1.8, color: '#8aff5a', k: 0 }];
  M.anim.push((t) => { const d = t * 30 - GOLPE.mapa; M.focos[1].k = d < 0 ? 0 : 0.5 + 0.18 * Math.sin(d * 0.3); });
}
const GOTA19 = () => ctex('gota19', 900, 900, (g) => {
  const c = g.createRadialGradient(400, 360, 40, 450, 450, 470); c.addColorStop(0, '#5a3ab0'); c.addColorStop(0.7, '#2c1670'); c.addColorStop(1, '#180a44'); g.fillStyle = c; g.fillRect(0, 0, 900, 900);
  g.strokeStyle = 'rgba(120,255,160,0.35)'; g.lineWidth = 4; for (let i = 0; i < 9; i++) { g.beginPath(); g.arc(450, 450, 60 + i * 44, 0, 7); g.stroke(); }
  g.font = '900 76px Cabina'; g.textAlign = 'center'; g.fillStyle = '#c8ff4a'; g.fillText('SHOP No. 7', 450, 752);
  for (let i = 0, x = 250; x < 650; i++) { const w = 6 + 12 * hh(i, 5); g.fillRect(x, 778, w, 44); x += w + 6 + 8 * hh(i, 6); }
});
