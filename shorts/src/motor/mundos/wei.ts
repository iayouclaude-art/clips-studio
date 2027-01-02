// El reino de Wei (China, año 235) para el corto del carro que señala al sur: el patio del palacio con el carro
// (gira, y la estatua de encima no), el salón del trono y el taller de Ma Jun con los engranajes a la vista.
// Los movimientos del carro van con el tiempo absoluto del vídeo (cuadros de palabras.json / 30).
import * as THREE from 'three';
import { NOINK } from '../skill/ink';
import { ctex, grassHD, planksHD, rep, roofHD, stoneHD } from '../skill/paint';
import { smoother } from '../camara';
import { escultura, ponerEscultura, type OpcEscultura } from '../esculturas';
import type { Mundo } from './base';
import { TIERRA, agua, arbol, caja, col, franja, glow, halo, hh, lam, mesh, pino, rayo, roca, suelo } from './kit';
import { alfombra, arbolRico, cortina } from './rico';

const PI = Math.PI;
const ROJO = '#c0342c';
const ROJO_OSC = '#8a2320';
const ORO = '#e6b23e';
const MADERA = '#8f5a30';
/** hacia dónde señala siempre la estatua: a la derecha de la pantalla y un poco hacia la cámara */
export const SUR = -0.6;

// ------------------------------------------------------------------ texturas
/** losas grandes del patio, a juntas alternas: canto redondeado, grietas, desconchones y musgo en las juntas */
const LOSAS = () =>
  ctex('losasWei', 2048, 2048, (g, r) => {
    const N = 2048;
    g.fillStyle = '#6f665f';
    g.fillRect(0, 0, N, N);
    const n = 4;
    const w = N / n;
    const h = w / 2;
    for (let j = 0; j < n * 2; j++)
      for (let i = -1; i < n; i++) {
        const x = i * w + (j % 2 ? w / 2 : 0) + 7;
        const y = j * h + 7;
        const W = w - 14;
        const H = h - 14;
        // la losa que se sale por la izquierda es la misma que entra por la derecha
        const id = (j * 8 + ((i + n) % n)) * 7;
        const q = (k: number) => hh(id + k, 77);
        const losa = () => {
          g.beginPath();
          g.roundRect(x, y, W, H, 13);
        };
        g.save();
        losa();
        g.clip();
        g.fillStyle = ['#d8cdb9', '#cbbfac', '#e2d8c6', '#c6baa8', '#d2c3ae'][Math.floor(q(1) * 5)];
        g.fillRect(x, y, W, H);
        for (let s = 0; s < 26; s++) {
          const a = q(10 + s);
          g.fillStyle = a > 0.5 ? 'rgba(112,98,90,0.13)' : 'rgba(255,248,232,0.20)';
          g.beginPath();
          g.ellipse(x + q(40 + s) * W, y + q(70 + s) * H, 16 + q(100 + s) * 70, 7 + q(130 + s) * 26, q(160 + s) * 3, 0, 7);
          g.fill();
        }
        for (let s = 0; s < 60; s++) {
          g.fillStyle = q(200 + s) > 0.5 ? 'rgba(96,82,78,0.35)' : 'rgba(255,250,240,0.55)';
          g.beginPath();
          g.arc(x + q(270 + s) * W, y + q(340 + s) * H, 1.2 + q(410 + s) * 3, 0, 7);
          g.fill();
        }
        // luz en el canto de arriba y a la izquierda, sombra abajo y a la derecha
        for (const [c, dx, dy] of [['rgba(255,252,240,0.75)', 5, 5], ['rgba(84,68,72,0.42)', -5, -5]] as const) {
          g.strokeStyle = c;
          g.lineWidth = 10;
          g.beginPath();
          if (dx > 0) { g.moveTo(x + 4, y + H); g.lineTo(x + 4, y + 4); g.lineTo(x + W, y + 4); }
          else { g.moveTo(x + 4, y + H - 4); g.lineTo(x + W - 4, y + H - 4); g.lineTo(x + W - 4, y); }
          g.stroke();
        }
        if (q(2) > 0.5) {
          // grieta con su filo claro
          const x0 = x + W * (0.15 + q(3) * 0.7);
          const L: [number, number][] = [[x0, q(4) > 0.5 ? y : y + H]];
          const s = L[0][1] === y ? 1 : -1;
          for (let k = 0; k < 6; k++) L.push([L[k][0] + (q(20 + k) - 0.5) * 70, L[k][1] + s * (12 + q(30 + k) * 34)]);
          for (const [c, lw, d] of [['rgba(255,250,236,0.6)', 5, 3], ['rgba(74,60,62,0.8)', 3.5, 0]] as const) {
            g.strokeStyle = c;
            g.lineWidth = lw;
            g.beginPath();
            L.forEach(([a, b], k) => (k ? g.lineTo(a + d, b + d) : g.moveTo(a + d, b + d)));
            g.stroke();
          }
        }
        if (q(5) > 0.55) {
          // esquina rota
          const cx = q(6) > 0.5 ? x : x + W;
          const cy = q(7) > 0.5 ? y : y + H;
          g.fillStyle = '#8b7f74';
          g.beginPath();
          for (let k = 0; k < 9; k++) {
            const a = (k / 9) * PI * 2;
            const d = 18 + q(50 + k) * 24;
            g.lineTo(cx + Math.cos(a) * d * 1.4, cy + Math.sin(a) * d);
          }
          g.fill();
        }
        g.restore();
        g.strokeStyle = 'rgba(58,46,50,0.55)';
        g.lineWidth = 3.5;
        losa();
        g.stroke();
      }
    // musgo y hierbecitas en las juntas
    for (let k = 0; k < 90; k++) {
      const j = Math.floor(r() * n * 2);
      const y = j * h;
      const x = r() * N;
      const l = 14 + r() * 60;
      g.fillStyle = ['#7f9a4c', '#6b8a44', '#93ad58'][k % 3];
      for (let s = 0; s < 12; s++) {
        g.beginPath();
        g.arc(x + (r() - 0.5) * l * 2, y + (r() - 0.5) * 12, 3 + r() * 6, 0, 7);
        g.fill();
      }
    }
  });
/** pared encalada: manchas suaves, chorretes y algún desconchón con el ladrillo debajo */
const CAL = () =>
  ctex('calWei', 1024, 1024, (g, r) => {
    g.fillStyle = '#f6eedd';
    g.fillRect(0, 0, 1024, 1024);
    for (let k = 0; k < 90; k++) {
      const x = r() * 1024;
      const y = r() * 1024;
      const q = 40 + r() * 150;
      const c = r() > 0.5 ? '255,252,242' : '206,188,168';
      const gr = g.createRadialGradient(x, y, 0, x, y, q);
      gr.addColorStop(0, `rgba(${c},0.32)`);
      gr.addColorStop(1, `rgba(${c},0)`);
      g.fillStyle = gr;
      g.fillRect(x - q, y - q, q * 2, q * 2);
    }
    for (let k = 0; k < 26; k++) {
      const x = r() * 1024;
      g.fillStyle = `rgba(150,130,120,${0.05 + r() * 0.09})`;
      g.fillRect(x, 0, 4 + r() * 14, 120 + r() * 420);
    }
    // desconchones: mancha redondeada con el ladrillo a la vista, el canto del revoque y alguna grieta que sale de ella
    // (los de antes, de once puntas al azar, parecían estrellas de papel marrón)
    [[170, 250, 74], [560, 610, 58], [905, 300, 66], [330, 860, 62]].forEach(([cx, cy, R0], k) => {
      const f = [r() * 6.3, r() * 6.3, r() * 6.3];
      const P: [number, number][] = Array.from({ length: 72 }, (_, i) => {
        const a = (i / 72) * PI * 2;
        const q = R0 * (1 + 0.16 * Math.sin(2 * a + f[0]) + 0.13 * Math.sin(3 * a + f[1]) + 0.06 * Math.sin(5 * a + f[2]) + 0.03 * Math.sin(11 * a + f[0]));
        return [cx + Math.cos(a) * q * 1.08, cy + Math.sin(a) * q * 0.95];
      });
      const borde = (dx = 0, dy = 0) => {
        g.beginPath();
        P.forEach(([a, b]) => g.lineTo(a + dx, b + dy));
        g.closePath();
      };
      // grieta que sube o baja desde el desconchón
      const s = k % 2 ? 1 : -1;
      let gx = cx + s * R0 * 0.7;
      let gy = cy - R0 * 0.55;
      g.strokeStyle = 'rgba(120,96,88,0.75)';
      g.lineWidth = 3.5;
      g.lineJoin = 'round';
      g.beginPath();
      g.moveTo(gx, gy);
      for (let i = 0; i < 5; i++) g.lineTo((gx += s * (6 + r() * 26)), (gy -= 10 + r() * 22));
      g.stroke();
      g.save();
      borde();
      g.clip();
      g.fillStyle = '#d9bfa4';
      g.fillRect(cx - 200, cy - 200, 400, 400);
      const [bw, bh] = [46, 21];
      for (let j = -6; j < 7; j++)
        for (let i = -4; i < 5; i++) {
          const x = cx + i * bw + (j % 2 ? bw / 2 : 0);
          const y = cy + j * bh;
          g.fillStyle = ['#c4694a', '#b55a40', '#d07c58', '#bd6346'][(((i * 3 + j * 5) % 4) + 4) % 4];
          g.beginPath();
          g.roundRect(x + 2, y + 2, bw - 5, bh - 5, 4);
          g.fill();
          g.fillStyle = 'rgba(255,226,196,0.35)';
          g.fillRect(x + 6, y + 4, bw - 16, 3);
        }
      // sombra del canto del revoque por arriba y a la izquierda
      g.strokeStyle = 'rgba(70,40,48,0.55)';
      g.lineWidth = 22;
      borde(-3, -5);
      g.stroke();
      g.restore();
      g.strokeStyle = '#fff8ea';
      g.lineWidth = 7;
      borde(2, 3);
      g.stroke();
      g.strokeStyle = '#5d434a';
      g.lineWidth = 4.5;
      borde();
      g.stroke();
    });
  });
/** laca roja del carro: nubes en espiral doradas y filo */
const LACA = () =>
  ctex('lacaCarro', 1024, 512, (g) => {
    g.fillStyle = ROJO;
    g.fillRect(0, 0, 1024, 512);
    g.fillStyle = 'rgba(255,140,110,0.22)';
    g.fillRect(0, 0, 1024, 60);
    g.strokeStyle = ORO;
    g.lineCap = 'round';
    g.lineWidth = 26;
    g.strokeRect(28, 28, 968, 456);
    g.lineWidth = 17;
    for (let k = 0; k < 4; k++) {
      const x = 172 + k * 228;
      for (const [sx, sy] of [[1, 1], [-1, -1]]) {
        g.beginPath();
        for (let a = 0; a < 9; a += 0.2) {
          const q = 8 + a * 8.5;
          const px = x + sx * (Math.cos(a) * q * 0.9);
          const py = 256 + sy * (Math.sin(a) * q);
          if (a === 0) g.moveTo(px, py);
          else g.lineTo(px, py);
        }
        g.stroke();
      }
    }
  });
/** vientre del alero (w x d metros): cabios verdes de punta dorada sobre tablas rojas, que salen hacia los cuatro lados, y
 *  artesones en el centro. Se ve desde abajo en cuanto la cámara se acerca a un pabellón */
const VIENTRE = (w: number, d: number) => {
  const E = 105; // puntos por metro
  return ctex(`vientre${w.toFixed(1)}x${d.toFixed(1)}`, Math.round(w * E), Math.round(d * E), (g) => {
    const W = w * E;
    const H = d * E;
    const V = 1.75 * E; // lo que vuela el alero
    g.fillStyle = '#a02a24';
    g.fillRect(0, 0, W, H);
    const cabio = (l: number) => {
      // un cabio de l puntos, con la punta en y = 0
      const a = 0.105 * E;
      g.fillStyle = '#2a0c18';
      g.fillRect(-a - 4, 0, 2 * a + 8, l);
      const q = g.createLinearGradient(-a, 0, a, 0);
      [['0', '#1c5a52'], ['0.3', '#3f9f7c'], ['0.5', '#8fd8a4'], ['0.72', '#33876c'], ['1', '#164640']].forEach(([k, c]) => q.addColorStop(+k, c));
      g.fillStyle = q;
      g.fillRect(-a, 0, 2 * a, l);
      g.fillStyle = '#2a0c18';
      g.fillRect(-a, 0.27 * E, 2 * a, 4);
      g.fillStyle = '#efbf4c';
      g.fillRect(-a, 0, 2 * a, 0.27 * E);
      g.fillStyle = '#fff0b8';
      g.fillRect(-a * 0.35, 0, a * 0.5, 0.27 * E);
      g.fillStyle = '#efbf4c';
      g.fillRect(-a, 0.8 * E, 2 * a, 0.09 * E);
    };
    const lado = (x: number, y: number, giro: number, largo: number) => {
      g.save();
      g.translate(x, y);
      g.rotate(giro);
      g.beginPath(); // cada lado acaba en la diagonal de la esquina
      g.moveTo(0, 0);
      g.lineTo(largo, 0);
      g.lineTo(largo - V, V);
      g.lineTo(V, V);
      g.closePath();
      g.clip();
      const n = Math.round(largo / (0.42 * E));
      for (let k = 0; k < n; k++) {
        g.save();
        g.translate(((k + 0.5) * largo) / n, 0);
        cabio(V);
        g.restore();
      }
      g.restore();
    };
    lado(0, 0, 0, W);
    lado(W, H, PI, W);
    lado(W, 0, PI / 2, H);
    lado(0, H, -PI / 2, H);
    // las cuatro limas, de azul y oro
    for (const [x, y, sx, sy] of [[0, 0, 1, 1], [W, 0, -1, 1], [0, H, 1, -1], [W, H, -1, -1]]) {
      for (const [an, c] of [[0.36, '#2a0c18'], [0.28, '#2f62a8'], [0.08, '#efbf4c']] as const) {
        g.strokeStyle = c;
        g.lineWidth = an * E;
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(x + sx * V, y + sy * V);
        g.stroke();
      }
    }
    // viga de oro y artesones
    const x0 = V;
    const y0 = V;
    const cw = W - 2 * V;
    const ch = H - 2 * V;
    g.fillStyle = '#2a0c18';
    g.fillRect(x0 - 5, y0 - 5, cw + 10, ch + 10);
    g.fillStyle = '#e6b23e';
    g.fillRect(x0, y0, cw, ch);
    const m = 0.22 * E;
    const nx = Math.max(1, Math.round((cw - m) / (1.15 * E)));
    const ny = Math.max(1, Math.round((ch - m) / (1.15 * E)));
    const lx = (cw - m) / nx;
    const ly = (ch - m) / ny;
    for (let i = 0; i < nx; i++)
      for (let j = 0; j < ny; j++) {
        const x = x0 + m / 2 + i * lx + 9;
        const y = y0 + m / 2 + j * ly + 9;
        const a = lx - 18;
        const b = ly - 18;
        g.fillStyle = '#2a0c18';
        g.fillRect(x - 4, y - 4, a + 8, b + 8);
        g.fillStyle = (i + j) % 2 ? '#2b8a78' : '#2f62a8';
        g.fillRect(x, y, a, b);
        const r = Math.min(a, b) * 0.34;
        for (const [k, c] of [[1.08, '#2a0c18'], [1, '#efbf4c'], [0.8, '#c0342c'], [0.5, '#efbf4c'], [0.24, '#fff0b8']] as const) {
          g.fillStyle = c;
          g.beginPath();
          g.arc(x + a / 2, y + b / 2, r * k, 0, 7);
          g.fill();
        }
      }
  });
};
/** techo de artesones pintados del salón: cuadrados verdes y azules con su medallón dorado y nubes en las esquinas (2 x 2) */
const ARTESON = () =>
  ctex('artesonWei', 1024, 1024, (g) => {
    const L = 512;
    const flor = (x: number, y: number, R: number, n: number, c: string, borde: string) => {
      for (let k = 0; k < n; k++) {
        const a = (k / n) * PI * 2;
        g.save();
        g.translate(x + Math.cos(a) * R * 0.62, y + Math.sin(a) * R * 0.62);
        g.rotate(a);
        g.fillStyle = c;
        g.strokeStyle = borde;
        g.lineWidth = 5;
        g.beginPath();
        g.ellipse(0, 0, R * 0.42, R * 0.27, 0, 0, 7);
        g.fill();
        g.stroke();
        g.restore();
      }
    };
    for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) {
      const x = i * L, y = j * L, cx = x + L / 2, cy = y + L / 2, azul = (i + j) % 2 === 0;
      const campo = azul ? '#1f63b0' : '#12805e', claro = azul ? '#5fa8e8' : '#4cc08e';
      g.fillStyle = '#b8322a';
      g.fillRect(x, y, L, L);
      g.fillStyle = ORO;
      g.fillRect(x + 30, y + 30, L - 60, L - 60);
      g.fillStyle = campo;
      g.fillRect(x + 46, y + 46, L - 92, L - 92);
      g.strokeStyle = claro;
      g.lineWidth = 8;
      g.strokeRect(x + 66, y + 66, L - 132, L - 132);
      // nubecitas de las esquinas
      g.strokeStyle = '#f6e3b0';
      g.lineWidth = 9;
      g.lineCap = 'round';
      for (const [sx, sy] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) {
        const ex = cx + sx * 146, ey = cy + sy * 146;
        g.beginPath();
        for (let a = 0; a < 6.4; a += 0.3) {
          const q = 6 + a * 4.4;
          const px = ex + sx * Math.cos(a) * q, py = ey + sy * Math.sin(a) * q;
          if (a === 0) g.moveTo(px, py);
          else g.lineTo(px, py);
        }
        g.stroke();
      }
      // medallón: aro dorado, pétalos y botón de jade o rojo
      g.fillStyle = '#7a1f1c';
      g.beginPath();
      g.arc(cx, cy, 134, 0, 7);
      g.fill();
      g.strokeStyle = ORO;
      g.lineWidth = 20;
      g.stroke();
      flor(cx, cy, 108, 8, '#f2c14a', '#8a4a14');
      flor(cx, cy, 58, 6, azul ? '#e8573c' : '#4cc0b0', '#5a2014');
      g.fillStyle = '#fff0c0';
      g.beginPath();
      g.arc(cx, cy, 20, 0, 7);
      g.fill();
    }
  });
/** peana de la estatua, de abajo arriba: aros dorados con filete claro y cuellos de laca roja (antes, lisa, salía marrón a la sombra) */
const PEANA = () =>
  ctex('peanaCarro', 64, 512, (g) => {
    // el torno reparte la v por puntos: hay 11, uno cada 0.1 (v = 0 abajo)
    const banda = (v0: number, v1: number, c: string) => {
      g.fillStyle = c;
      g.fillRect(0, 512 * (1 - v1), 64, 512 * (v1 - v0) + 1);
    };
    banda(0, 1, ORO);
    banda(0.23, 0.38, ROJO);
    banda(0.52, 0.68, ROJO);
    for (const v of [0.23, 0.38, 0.52, 0.68]) banda(v - 0.012, v + 0.012, '#ffe9a0');
    for (const v of [0.12, 0.45, 0.85]) banda(v - 0.01, v + 0.01, '#b9801e');
  });
/** palabra pintada a brocha para un letrero (fondo transparente: la madera es la escultura `flecha`) */
const LETRERO = (txt: string) =>
  ctex('letrero' + txt, 1024, 320, (g) => {
    g.clearRect(0, 0, 1024, 320);
    g.font = '900 214px "Inter ExtraBold", "Arial Black", Arial, sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.lineJoin = 'round';
    g.strokeStyle = '#ffe8b8';
    g.lineWidth = 20;
    g.strokeText(txt, 500, 172);
    g.fillStyle = '#4a0f08';
    g.fillText(txt, 500, 172);
  });
/** flecha de madera tallada con su palabra; el clavo queda en el origen y la punta mira a +x (o a -x) */
function flecha(txt: string, izq = false) {
  const f = new THREE.Group();
  const t = escultura('flecha', { luz: 0.35 });
  t.rotation.y = izq ? PI : 0;
  f.add(t);
  const c = mesh(new THREE.PlaneGeometry(1.24, 0.39), lam('let' + txt, () => ({ map: LETRERO(txt), alphaTest: 0.5, emissive: '#ffffff', emissiveMap: LETRERO(txt), emissiveIntensity: 0.42 })), false);
  c.position.set(izq ? -0.64 : 0.64, -0.005, 0.066);
  f.add(c);
  return f;
}

// ------------------------------------------------------------------ piezas
type Engranaje = 'engO22' | 'engC14' | 'engM20' | 'engM16' | 'engM11';
/** rueda dentada tallada (oro, cobre o madera), eje = z local */
function engranaje(r: number, tipo: Engranaje, h: number, propia = 0.12) {
  const g = new THREE.Group();
  const e = escultura(tipo, { brillo: '#6a4c24', pulido: 26, luz: 0.5, propia });
  e.scale.set(r, r, h / 0.28);
  g.add(e);
  return g;
}
/** rueda del carro (radio 0.78, eje = x local); `llanta`: aro de color encendido para distinguirla */
const RR = 0.78;
function rueda(llanta?: string, propia = 0) {
  const g = escultura('rueda', { brillo: '#5a4424', pulido: 24, luz: 0.35, propia });
  if (llanta) {
    const aro = mesh(new THREE.TorusGeometry(RR - 0.045, 0.085, 10, 48).rotateY(PI / 2), glow(llanta));
    g.add(aro);
  }
  return g;
}
/** la estatua de bronce dorado (escultura propia); señala hacia +x local */
const estatua = (propia = 0) => escultura('estatua', { brillo: '#7a5a28', pulido: 24, luz: 0.45, propia });

interface Carro {
  g: THREE.Group;
  /** gira el carro (rad); la estatua sigue señalando a `sur` */
  poner: (yaw: number, sur?: number, ruedaI?: number, ruedaD?: number) => void;
}
interface OpcCarro {
  abierto?: boolean;
  llantaI?: string;
  llantaD?: string;
  /** sin el poste alto de la estatua (para ver la cara de quien va montado) */
  poste?: number;
  /** tabla delantera para ir montado */
  pescante?: boolean;
  /** sin las varas de delante (la portada: asomaba una punta entre los personajes) */
  sinVaras?: boolean;
  /** luz propia, para las escenas de noche */
  propia?: number;
}
const VIA = 0.86;
function carro(R: THREE.Object3D, o: OpcCarro = {}): Carro {
  const g = new THREE.Group();
  R.add(g);
  const y0 = 0.44;
  const y1 = 1.26;
  const c = (w: number, h: number, d: number, m: THREE.Material, x: number, y: number, z: number, sombra = true) => {
    const q = mesh(new THREE.BoxGeometry(w, h, d), m, sombra);
    q.position.set(x, y, z);
    g.add(q);
    return q;
  };
  const L = 1.44;
  const cuerpo = escultura(o.abierto ? 'carroab' : 'carro', { brillo: '#5a4424', pulido: 24, luz: 0.35, propia: o.propia });
  g.add(cuerpo);
  if (o.sinVaras)
    for (const q of cuerpo.children as THREE.Mesh[]) {
      const geo = q.geometry.clone();
      const z = geo.attributes.position;
      const ix = geo.index!;
      const deja: number[] = [];
      for (let i = 0; i < ix.count; i += 3) {
        const t = [ix.getX(i), ix.getX(i + 1), ix.getX(i + 2)];
        if (t.every((k) => z.getZ(k) < 0.8 || z.getY(k) > 0.95)) deja.push(...t); // la cornisa también sobresale: se queda
      }
      geo.setIndex(deja);
      q.geometry = geo;
    }
  // pescante: la tabla de delante, donde va de pie quien monta (lejos de la estatua: nadie la atraviesa)
  if (o.pescante) {
    c(0.96, 0.07, 0.62, lam('pescante', () => ({ map: rep(planksHD(), 0.5, 0.35), color: '#d09a68' })), 0, y0 + 0.15, L / 2 + 0.38);
    c(1.0, 0.09, 0.05, col(ORO), 0, y0 + 0.15, L / 2 + 0.7);
  }
  const rI = rueda(o.llantaI, o.propia);
  const rD = rueda(o.llantaD, o.propia);
  rI.position.set(-VIA, RR, 0);
  rD.position.set(VIA, RR, 0);
  g.add(rI, rD);
  // engranajes de dentro: uno con cada rueda, y la corona que sube a la estatua
  const eng: THREE.Group[] = [];
  let corona: THREE.Group | null = null;
  if (o.abierto) {
    for (const s of [-1, 1]) {
      const e = engranaje(0.25, 'engC14', 0.075, 0.3);
      e.rotation.order = 'YXZ';
      e.position.set(s * 0.3, 0.76, 0.42);
      g.add(e);
      eng.push(e);
    }
    corona = engranaje(0.42, 'engO22', 0.08, 0.3);
    corona.rotation.order = 'YXZ';
    corona.position.set(0, 1.1, 0.2);
    corona.rotation.x = PI / 2 - 0.22;
    g.add(corona);
  }
  const alto = o.poste ?? 0.16;
  // peana torneada de la estatua
  const poste = mesh(new THREE.LatheGeometry(([[0.2, 0], [0.2, 0.05], [0.13, 0.1], [0.085, 0.3], [0.12, 0.42], [0.12, 0.5], [0.08, 0.62], [0.1, 0.85], [0.2, 0.95], [0.2, 1.05], [0, 1.05]] as const).map(([x, y]) => new THREE.Vector2(x, y * alto)), 28), lam('peanaCarro', () => ({ map: PEANA(), emissive: '#ffffff', emissiveMap: PEANA(), emissiveIntensity: 0.28 })));
  poste.position.set(0, y1 + 0.06, 0);
  g.add(poste);
  const st = estatua(o.propia);
  st.position.set(0, y1 + 0.06 + alto, 0);
  g.add(st);
  return {
    g,
    poner: (yaw, sur = SUR, aI = (yaw * VIA) / RR, aD = (-yaw * VIA) / RR) => {
      g.rotation.y = yaw;
      st.rotation.y = sur - yaw;
      rI.rotation.x = aI;
      rD.rotation.x = aD;
      if (eng.length) {
        eng[0].rotation.z = aI * 1.6;
        eng[1].rotation.z = -aD * 1.6;
        corona!.rotation.z = -(sur - yaw);
      }
    },
  };
}

/** farol colgante de gajos, con su borla (escultura propia) */
function farol(R: THREE.Object3D, x: number, y: number, z: number, s: number, noche: boolean) {
  ponerEscultura(R, noche ? 'farolluz' : 'farol', x, y, z, s, 0, { luz: noche ? 1 : 0.4, propia: noche ? 0.75 : 0, sombra: false, brillo: '#3a2c1c' });
  if (noche) halo(R, x, y, z, '#ff9a50', 2.2 * s, 0.6);
}
/** estandarte vertical con un aro dorado, en su mástil (ondea) */
function estandarte(M: Mundo, R: THREE.Object3D, x: number, z: number, h: number, color: string, i: number) {
  const p = mesh(new THREE.CylinderGeometry(0.06, 0.08, h, 8), col('#4a2a20'));
  p.position.set(x, h / 2, z);
  R.add(p);
  const punta = mesh(new THREE.ConeGeometry(0.12, 0.35, 8), col(ORO), false);
  punta.position.set(x, h + 0.15, z);
  R.add(punta);
  const tex = ctex('estand' + color, 128, 384, (g) => {
    g.fillStyle = color;
    g.fillRect(0, 0, 128, 384);
    g.strokeStyle = '#f2c65a';
    g.lineWidth = 10;
    g.strokeRect(8, 8, 112, 368);
    g.lineWidth = 12;
    for (const y of [92, 192, 292]) {
      g.beginPath();
      g.arc(64, y, 26, 0, 7);
      g.stroke();
      g.fillStyle = '#f2c65a';
      g.beginPath();
      g.arc(64, y, 9, 0, 7);
      g.fill();
    }
  });
  const geo = new THREE.PlaneGeometry(1.0, h * 0.62, 6, 10);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const bx = Array.from({ length: pos.count }, (_, k) => (pos.getX(k) + 0.5) / 1.0);
  const by = Array.from({ length: pos.count }, (_, k) => pos.getY(k));
  const tela = mesh(geo, lam('estandM' + color, () => ({ map: tex, side: THREE.DoubleSide })));
  tela.position.set(x + 0.56, h * 0.64, z);
  R.add(tela);
  M.anim.push((t) => {
    for (let k = 0; k < pos.count; k++) pos.setZ(k, Math.sin(bx[k] * 5 - t * 4 + by[k] * 0.8 + i) * 0.13 * bx[k]);
    pos.needsUpdate = true;
  });
}
/** junta en una sola malla las tejas de canal de un tejado: medias cañas con sus juntas, y el disco de oro del alero */
class Tejas {
  p: number[] = [];
  n: number[] = [];
  c: number[] = [];
  i: number[] = [];
  static T = ['#0e343c', '#1f6c72', '#3f9fa0', '#b4ece0'].map((h) => new THREE.Color(h));
  static O = ['#5a2c10', '#b06c20', '#eab040', '#ffe9a0'].map((h) => new THREE.Color(h));
  static R = ['#3c0a10', '#7c1a1c', '#b82c28', '#e86a50'].map((h) => new THREE.Color(h));
  private v(x: number, y: number, z: number, n: THREE.Vector3, C: THREE.Color[], t: number) {
    const q = Math.max(0, Math.min(2.999, t * 3));
    const a = Math.floor(q);
    const k = C[a].clone().lerp(C[a + 1], q - a);
    this.p.push(x, y, z);
    this.n.push(n.x, n.y, n.z);
    this.c.push(k.r, k.g, k.b);
    return this.p.length / 3 - 1;
  }
  /** P: puntos de arriba abajo; lat: hacia el lado; filas: tejas por metro */
  cana(P: THREE.Vector3[], lat: THREE.Vector3, r: number, disco = true, C = Tejas.T, filas = 2.6) {
    const m = 6;
    let s = 0;
    let prev = -1;
    for (let k = 0; k < P.length; k++) {
      const d = P[Math.min(k + 1, P.length - 1)].clone().sub(P[Math.max(0, k - 1)]).normalize();
      const up = lat.clone().cross(d).normalize();
      if (up.y < 0) up.negate();
      if (k) s += P[k].distanceTo(P[k - 1]);
      const f = (s * filas) % 1;
      const q = r * (0.9 + 0.2 * f);
      const b = this.p.length / 3;
      for (let j = 0; j <= m; j++) {
        const a = (j / m) * PI;
        const nn = lat.clone().multiplyScalar(Math.cos(a)).addScaledVector(up, Math.sin(a));
        const o = P[k].clone().addScaledVector(nn, q);
        this.v(o.x, o.y, o.z, nn, C, 0.12 + 0.62 * Math.sin(a) + 0.24 * f - (f < 0.12 ? 0.2 : 0));
      }
      if (prev >= 0) for (let j = 0; j < m; j++) this.i.push(prev + j, b + j, prev + j + 1, prev + j + 1, b + j, b + j + 1);
      prev = b;
    }
    if (!disco) return;
    const fin = P[P.length - 1];
    const d = fin.clone().sub(P[P.length - 2]).setY(0).normalize();
    const up = new THREE.Vector3(0, 1, 0);
    const ce = fin.clone().addScaledVector(d, 0.03);
    const b = this.v(ce.x, ce.y, ce.z, d, Tejas.O, 1);
    for (const [rr, t] of [[0.55, 0.75], [0.62, 0.15], [1.25, 0.7]] as const)
      for (let j = 0; j < 10; j++) {
        const a = (j / 10) * PI * 2;
        const o = ce.clone().addScaledVector(lat, Math.cos(a) * r * rr).addScaledVector(up, Math.sin(a) * r * rr);
        this.v(o.x, o.y, o.z, d, Tejas.O, t);
      }
    for (let j = 0; j < 10; j++) {
      const j1 = (j + 1) % 10;
      this.i.push(b, b + 1 + j, b + 1 + j1);
      for (const q of [1, 11]) this.i.push(b + q + j, b + q + 10 + j, b + q + j1, b + q + j1, b + q + 10 + j, b + q + 10 + j1);
    }
  }
  malla(sombra = true) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3));
    g.setIndex(this.i);
    const m = mesh(g, lam('tejasWei', () => ({ vertexColors: true, side: THREE.DoubleSide })), sombra);
    m.userData.tintaSuave = 0.75;
    return m;
  }
}
const AX = new THREE.Vector3(1, 0, 0);
const AZ = new THREE.Vector3(0, 0, 1);
/** tejado chino: faldones curvos de tejas de canal, esquinas levantadas, cumbrera con dragones, limas y alero con canecillos */
function tejado(R: THREE.Object3D, x: number, y: number, z: number, w: number, d: number, h: number) {
  const alt = (px: number, pz: number) => {
    const u = Math.abs(px) / (w / 2);
    const v = Math.abs(pz) / (d / 2);
    const cum = Math.max(v, (u - 0.62) / 0.38);
    return h * (1 - Math.pow(Math.max(0, cum), 0.72)) + 0.9 * Math.pow(u, 5) * Math.pow(v, 3);
  };
  const geo = new THREE.PlaneGeometry(w, d, 40, 24).rotateX(-PI / 2);
  const p = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) p.setY(i, alt(p.getX(i), p.getZ(i)));
  geo.computeVertexNormals();
  const G = new THREE.Group();
  G.position.set(x, y, z);
  R.add(G);
  const base = mesh(geo, lam('tejaBase', () => ({ color: '#1d5a62', side: THREE.DoubleSide })));
  base.userData.tintaSuave = 0.75;
  G.add(base);
  const T = new Tejas();
  const paso = 0.4;
  const N = 20;
  for (let px = -w / 2 + 0.12; px < w / 2; px += paso) {
    const v0 = Math.max(0.02, (Math.abs(px) / (w / 2) - 0.62) / 0.38);
    if (v0 > 0.97) continue;
    const L: THREE.Vector3[] = [];
    for (let k = 0; k <= N; k++) {
      const v = v0 + ((1.012 - v0) * k) / N;
      const pz = (v * d) / 2;
      L.push(new THREE.Vector3(px, alt(px, pz) + 0.01, pz));
    }
    T.cana(L, AX, 0.105);
  }
  for (const s of [-1, 1])
    for (let pz = -d / 2 + 0.2; pz < d / 2; pz += paso) {
      const u0 = 0.62 + 0.38 * (Math.abs(pz) / (d / 2));
      if (u0 > 0.985) continue;
      const L: THREE.Vector3[] = [];
      for (let k = 0; k <= 10; k++) {
        const px = (s * (u0 + ((1.006 - u0) * k) / 10) * w) / 2;
        L.push(new THREE.Vector3(px, alt(px, pz) + 0.01, pz));
      }
      T.cana(L, AZ, 0.105);
    }
  // limas (las aristas que bajan a las esquinas) y cumbrera, más gruesas
  for (const s of [-1, 1]) {
    const L: THREE.Vector3[] = [];
    for (let k = 0; k <= 16; k++) {
      const v = 0.02 + (1.0 * k) / 16;
      const px = (s * (0.62 + 0.38 * v) * w) / 2;
      const pz = (v * d) / 2;
      L.push(new THREE.Vector3(px, alt(px, pz) + 0.1, pz));
    }
    T.cana(L, new THREE.Vector3(s, 0, -1).normalize(), 0.2, true, Tejas.T, 1.6);
    ponerEscultura(G, 'chiwen', s * w * 0.482, alt(w * 0.482, d * 0.464) + 0.2, d * 0.464, 0.62, s > 0 ? -PI * 0.75 : -PI * 0.25, { luz: 0.4, brillo: '#4a5a4a' });
  }
  // canecillos rojos bajo el alero, con la punta de oro
  for (let px = -w * 0.46; px < w * 0.46; px += 0.42) {
    const ye = alt(px, d / 2) - 0.16;
    T.cana([new THREE.Vector3(px, ye + 0.12, d / 2 - 1.0), new THREE.Vector3(px, ye + 0.04, d / 2 - 0.5), new THREE.Vector3(px, ye, d / 2 - 0.12)], AX, 0.085, true, Tejas.R, 0.1);
  }
  G.add(T.malla());
  caja(G, w * 0.64, 0.42, 0.34, col('#2c7078'), 0, h - 0.14, 0);
  caja(G, w * 0.64, 0.10, 0.42, col('#e0a83a'), 0, h + 0.02, 0);
  const cu = new Tejas();
  const L: THREE.Vector3[] = [];
  for (let k = 0; k <= 50; k++) L.push(new THREE.Vector3((k / 50 - 0.5) * w * 0.64, h + 0.27, 0));
  cu.cana(L, AZ, 0.21, false, Tejas.T, 2.2);
  G.add(cu.malla());
  for (const s of [-1, 1]) ponerEscultura(G, 'chiwen', s * w * 0.32, h - 0.1, 0, 1.25, s > 0 ? 0 : PI, { luz: 0.4, brillo: '#4a5a4a' });
  caja(R, w * 0.94, 0.34, d * 0.86, col(ROJO_OSC), x, y - 0.42, z);
  caja(R, w * 0.95, 0.12, d * 0.88, col(ORO), x, y - 0.5, z);
  const vt = VIENTRE(w * 0.95, d * 0.88);
  const vi = mesh(new THREE.PlaneGeometry(w * 0.95 - 0.12, d * 0.88 - 0.12).rotateX(PI / 2), lam(`vientre${w}x${d}`, () => ({ map: vt, emissive: '#ffffff', emissiveMap: vt, emissiveIntensity: 0.2 })), false);
  vi.position.set(x, y - 0.504, z);
  R.add(vi);
}
/** tejadillo de una tapia recta de largo w (a lo ancho de x) */
function tejadillo(R: THREE.Object3D, x: number, y: number, z: number, w: number, yaw = 0, fondo = 0.62) {
  const G = new THREE.Group();
  G.position.set(x, y, z);
  G.rotation.y = yaw;
  R.add(G);
  const T = new Tejas();
  for (let px = -w / 2 + 0.15; px < w / 2; px += 0.34)
    for (const s of [-1, 1]) {
      const L = [0, 0.25, 0.5, 0.75, 1].map((k) => new THREE.Vector3(px, 0.42 - 0.4 * Math.pow(k, 0.8), s * k * fondo));
      T.cana(L, AX, 0.095);
    }
  const L: THREE.Vector3[] = [];
  const n = Math.max(6, Math.round(w * 2));
  for (let k = 0; k <= n; k++) L.push(new THREE.Vector3((k / n - 0.5) * w, 0.42, 0));
  T.cana(L, AZ, 0.15, false, Tejas.T, 2.2);
  G.add(T.malla());
  const q = mesh(new THREE.CylinderGeometry(0.02, fondo * 1.35, 0.42, 4, 1, false, PI / 4), col('#1d5a62'));
  q.geometry.rotateY(0);
  q.scale.set((w / fondo) * 0.52, 1, 0.74);
  q.position.y = 0.2;
  G.add(q);
  caja(G, w, 0.1, fondo * 1.3, col(ROJO_OSC), 0, -0.1, 0);
}
/** pabellón: terraza de piedra con escalera tallada y balaustrada, columnas lacadas, puertas de celosía, ménsulas y tejado */
function pabellon(R: THREE.Object3D, x: number, z: number, w: number, alto: number, noche: boolean, n = 6, lejos = false) {
  const T = 1.1;
  const d = 7;
  const piedra = lam('terrazaWei', () => ({ map: rep(stoneHD('stoneWei', ['#e6ddcf', '#dcd2c2', '#efe7da', '#d2c7b6'], '#a89c8c'), 6, 0.6) }));
  const clara = col('#efe7da');
  caja(R, w + 4, T, d + 3.4, piedra, x, 0, z);
  caja(R, w + 4.3, 0.16, d + 3.7, clara, x, T - 0.15, z);
  caja(R, w + 4.3, 0.2, d + 3.7, clara, x, 0, z);
  const st: OpcEscultura = { brillo: '#2a2622', pulido: 18, luz: 0.42 };
  ponerEscultura(R, 'escalera', x, 0, z + d / 2 + 1.7, 1, 0, st);
  const bz = z + d / 2 + 1.55;
  const nb = Math.round((w + 3.8) / 1.3);
  const mod = (w + 3.8) / nb;
  for (let k = 0; k < nb; k++) {
    const px = x - (w + 3.8) / 2 + (k + 0.5) * mod;
    if (Math.abs(px - x) - mod / 2 < 2.3) continue;
    ponerEscultura(R, 'baranda', px, T, bz, 1, 0, st).scale.x = mod / 1.3;
  }
  const H = alto - T;
  const vano = w / (n - 1);
  const mad: OpcEscultura = { brillo: '#3a2018', pulido: 26, luz: 0.42 };
  for (let k = 0; k < n; k++) {
    const px = x - w / 2 + k * vano;
    ponerEscultura(R, 'pilar', px, T, z + d / 2, 1, 0, mad).scale.y = H / 5.1;
    if (k === n - 1) continue;
    ponerEscultura(R, lejos ? 'puertal' : 'puerta', px + vano / 2, T, z + d / 2 - 1.4, 1, 0, { ...mad, luz: 0.55, propia: noche ? 0.25 : 0.08, sombra: false }).scale.set(vano / 2.4, H / 5.0, 1);
    farol(R, px + vano / 2, alto - 0.95, z + d / 2 + 0.1, 1.15, noche);
  }
  // friso pintado y ménsulas que sostienen el alero
  caja(R, w + 0.8, 0.42, 0.3, lam('friso', () => ({ map: rep(LACA(), 6, 1) })), x, alto - 0.42, z + d / 2);
  caja(R, w + 0.7, 0.62, 0.16, col('#7a2420'), x, alto, z + d / 2 - 0.12);
  for (let k = 0; k <= (n - 1) * 2; k++) ponerEscultura(R, 'mensula', x - w / 2 + (k * vano) / 2, alto, z + d / 2 + 0.05, 1, 0, { ...mad, sombra: false });
  tejado(R, x, alto + 1.0, z, w + 4.6, d + 5, 2.9);
}

// ------------------------------------------------------------------ el patio
const F = 1 / 30;
/** 0→1 entre dos cuadros, suave */
const paso = (t: number, f0: number, f1: number) => smoother((t / F - f0) / (f1 - f0));

/** patio del palacio. Variantes: 1 gancho (gira sin parar) · 2 parado y abierto · 3 sin carro · 4 funciona ·
 *  5 a la izquierda · 6 a la derecha · 7 vuelta entera · 8 desde arriba, en curva, con sus huellas ·
 *  9 de la mano (en el jardín de los cerezos, con las huellas) · 10 en un cruce de caminos: señala mal y lo corrigen a mano */
export function patioWei(M: Mundo, v: number, noche: boolean) {
  if (v === 9) jardin(M);
  else if (v === 10) cruce(M);
  else palacio(M, v, noche);
  escena(M, v);
}
/** cordillera de picos de roca alrededor (esculturas), azulados por la niebla */
function picos(R: THREE.Object3D, d0: number, seed: number, n = 13, k0 = 4.2) {
  for (let k = 0; k < n; k++) {
    const a = PI + ((k + 0.5) / n) * PI + (hh(k, seed) - 0.5) * 0.12;
    const d = d0 + hh(k, seed + 1) * 50;
    ponerEscultura(R, 'pico', Math.cos(a) * d, -3, Math.sin(a) * d, k0 * (0.8 + hh(k, seed + 2) * 0.7), hh(k, seed + 3) * 6, { luz: 0.35, sombra: false });
  }
}
/** cerezo en flor de altura h (escultura propia) */
const cerezo = (R: THREE.Object3D, x: number, z: number, h: number, seed: number) => ponerEscultura(R, 'cerezo', x, 0, z, h / 4.9, seed * 1.7, { luz: 0.45 });
/** pétalos que caen (deterministas) */
function petalos(M: Mundo, n: number) {
  // un pétalo de verdad: ovalado y con la muesca en la punta
  const s = new THREE.Shape();
  s.moveTo(0, -0.034);
  s.bezierCurveTo(0.03, -0.012, 0.028, 0.026, 0.008, 0.034);
  s.lineTo(0, 0.024);
  s.lineTo(-0.008, 0.034);
  s.bezierCurveTo(-0.028, 0.026, -0.03, -0.012, 0, -0.034);
  const petalo = new THREE.ShapeGeometry(s, 5);
  const m = new THREE.InstancedMesh(petalo, new THREE.MeshBasicMaterial({ color: '#ffb4cc', side: THREE.DoubleSide }), n);
  m.layers.set(NOINK);
  m.frustumCulled = false;
  M.root.add(m);
  const o = new THREE.Object3D();
  M.anim.push((t) => {
    for (let k = 0; k < n; k++) {
      const y = 6 - ((hh(k, 1) * 6 + t * (0.7 + hh(k, 2) * 0.5)) % 6);
      o.position.set((hh(k, 3) - 0.5) * 11 + Math.sin(t * 1.3 + k) * 0.4, y, -6 + hh(k, 4) * 8.2);
      o.rotation.set(t * 2 + k, t * 1.4 + k * 2, k);
      o.updateMatrix();
      m.setMatrixAt(k, o.matrix);
    }
    m.instanceMatrix.needsUpdate = true;
  });
}
/** jardín del palacio: plazoleta de piedra entre césped, tapia blanca con puerta redonda, cerezos, estanque y puente rojo */
function jardin(M: Mundo) {
  const R = M.root;
  suelo(R, grassHD(), 300, 4);
  const pl = mesh(new THREE.CircleGeometry(4.6, 56).rotateX(-PI / 2), lam('plazJard', () => ({ map: rep(LOSAS(), 2.2, 2.2), color: '#f6eee2' })), false);
  pl.position.set(-0.4, 0.012, -0.2);
  R.add(pl);
  for (let k = 0; k < 46; k++) {
    // bordillo de piedras
    const a = (k / 46) * PI * 2;
    ponerEscultura(R, 'roca', -0.4 + Math.cos(a) * 4.72, -0.12, -0.2 + Math.sin(a) * 4.72, 0.3 + hh(k, 8) * 0.12, k * 2.1, { luz: 0.35 });
  }
  // tapia blanca con la puerta redonda
  const s = new THREE.Shape();
  s.moveTo(-15, 0);
  s.lineTo(15, 0);
  s.lineTo(15, 3.5);
  s.lineTo(-15, 3.5);
  s.closePath();
  const hu = new THREE.Path();
  hu.absarc(1.3, 1.55, 1.45, 0, PI * 2, true);
  s.holes.push(hu);
  const tapia = mesh(new THREE.ExtrudeGeometry(s, { depth: 0.4, bevelEnabled: false, curveSegments: 40 }), lam('tapiaJ', () => ({ map: rep(CAL(), 0.2, 0.28), emissive: '#ffe2bc', emissiveIntensity: 0.42 })));
  tapia.position.set(0, 0, -7.4);
  R.add(tapia);
  ponerEscultura(R, 'aro', 1.3, 1.55, -6.98, 1, 0, { luz: 0.42 });
  // zócalo de piedra a los lados de la puerta, y tejadillo de tejas
  const zoc = lam('zocaloJ', () => ({ map: rep(stoneHD('stoneWei', ['#e6ddcf', '#dcd2c2', '#efe7da', '#d2c7b6'], '#a89c8c'), 5, 0.22) }));
  caja(R, 15.1, 0.55, 0.62, zoc, -7.4, 0, -7.2);
  caja(R, 12.6, 0.55, 0.62, zoc, 8.75, 0, -7.2);
  tejadillo(R, 0, 3.5, -7.2, 30.4);
  for (const x of [-3.2, 5.4, -7.2, 9.2]) ponerEscultura(R, 'ventana', x, 2.0, -7.0, 1.05, 0, { luz: 0.5, propia: 0.08 });
  pabellon(R, 9, -22, 11, 7.4, false, 5, true);
  [[-4.5, -5.3, 5.4], [4.9, -5.4, 5.0], [-7.2, -1.8, 5.6], [7.4, -2.0, 6.0], [-1.9, -10.6, 6.8], [4.6, -11.4, 8.4], [7.6, -13.5, 9.4], [-8.0, -11, 7.6]].forEach(([x, z, h], i) => cerezo(R, x, z, h, i + 5));
  // estanque con su puente
  const ag = agua(R, 5.4, 3.4, -5.6, -4.4, 0.03);
  ag.renderOrder = 0;
  for (let k = 0; k < 16; k++) {
    const a = (k / 16) * PI * 2;
    ponerEscultura(R, 'roca', -5.6 + Math.cos(a) * 2.9, -0.08, -4.4 + Math.sin(a) * 1.8, 0.42 + hh(k, 5) * 0.28, k * 1.3, { luz: 0.35 });
  }
  for (const [x, z, k, a] of [[-4.6, -3.9, 0.9, 0.4], [-6.2, -4.8, 1.0, 2.2], [-5.4, -5.3, 0.7, 4.0]]) ponerEscultura(R, 'loto', x, 0.05, z, k, a, { luz: 0.45, sombra: false });
  // linternas de piedra encendidas
  for (const [x, z] of [[-3.5, -3.6], [4.4, -3.3]]) {
    ponerEscultura(R, 'linterna', x, 0, z, 0.95, 0.3, { luz: 0.42, brillo: '#2a2622', pulido: 18 });
    halo(R, x, 1.07, z + 0.3, '#ffcf70', 0.9, 0.35);
  }
  // rocas de jardín, matas y flores al pie de la tapia
  for (const [x, z, k, a] of [[-2.4, -6.3, 0.8, 0.5], [3.7, -6.2, 0.7, 2.0], [6.4, -4.6, 0.9, 3.4], [-1.7, -6.5, 0.5, 5.0]]) ponerEscultura(R, 'roca', x, 0, z, k, a);
  for (let k = 0; k < 34; k++) {
    const a = hh(k, 31) * PI * 2;
    const q = 5.0 + hh(k, 32) * 2.4;
    const x = -0.4 + Math.cos(a) * q;
    const z = -0.2 + Math.sin(a) * q;
    if (z < -6.3 || z > 2.4 || (Math.abs(x - 1.3) < 1.5 && z < -4) || (x < -3 && z < -2.6)) continue;
    ponerEscultura(R, 'mata', x, 0, z, 0.5 + hh(k, 33) * 0.45, hh(k, 34) * 6);
  }
  picos(R, 120, 4);
  petalos(M, 70);
}
/** camino de tierra de borde irregular, con el canto oscuro de la hierba. Los bordes de todos los caminos quedan debajo
 *  de la tierra de todos (`seed` solo cambia unos milímetros la altura): así un cruce se ve de una pieza */
function camino(R: THREE.Object3D, w: number, len: number, x: number, z: number, yaw: number, seed: number) {
  const y = 0.02 + seed * 0.002;
  const n = 620;
  const tira = (k: number, mat: THREE.Material, yy: number) => {
    const p: number[] = [];
    const uv: number[] = [];
    const nn: number[] = [];
    const ix: number[] = [];
    for (let i = 0; i <= n; i++) {
      const l = (i / n - 0.5) * len;
      for (const s of [-1, 1]) {
        const o = s * (w / 2 + k + 0.13 * Math.sin(l * 1.9 + s * 2 + seed) + 0.08 * Math.sin(l * 4.3 + s + seed * 3) + 0.05 * Math.sin(l * 9.7 + s * 5) + 0.03 * Math.sin(l * 23 + seed));
        p.push(o, 0, l);
        uv.push(o / 4, l / 4);
        nn.push(0, 1, 0);
      }
      if (i) ix.push(i * 2 - 2, i * 2, i * 2 - 1, i * 2 - 1, i * 2, i * 2 + 1);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(nn, 3));
    g.setIndex(ix);
    const m = new THREE.Mesh(g, mat);
    m.position.set(x, yy, z);
    m.rotation.y = yaw;
    m.receiveShadow = true;
    R.add(m);
  };
  tira(0.17, lam('bordeCamino', () => ({ color: '#4c7a34', side: THREE.DoubleSide })), y - 0.016);
  tira(0.05, lam('cantoCamino', () => ({ color: '#6e4c30', side: THREE.DoubleSide })), y - 0.009);
  const tex = rep(TIERRA(), 1, 1);
  tira(0, lam('tierraCamino', () => ({ map: tex, side: THREE.DoubleSide })), y);
}
/** cruce de caminos en el campo: terrazas de arroz, pinos, montañas, la Gran Muralla al fondo y un poste que no se aclara */
function cruce(M: Mundo) {
  const R = M.root;
  suelo(R, grassHD(), 600, 4);
  camino(R, 3.5, 90, 0, -10, 0.16, 1);
  camino(R, 3.1, 90, 0, -0.4, 1.36, 2);
  // terrazas de arroz, pinos retorcidos, rocas y matas (esculturas propias)
  for (const [x, z, k, a] of [[-11, -36, 1.05, 0.4], [14, -46, 1.35, 2.2], [-1, -72, 1.7, 4.0], [-34, -66, 1.6, 1.2], [37, -78, 1.8, 5.1]]) ponerEscultura(R, 'terraza', x, 0, z, k, a);
  const PINOS = [
    [-4.3, -7.2, 0.9, 0.3], [5.6, -9.4, 1.0, 2.1], [-6.9, -12.5, 1.2, 4.0], [8.4, -15, 1.25, 5.2], [-2.9, -20, 1.1, 1.1], [4.2, -23, 1.2, 3.3],
    [-9.6, -21, 1.35, 2.6], [12, -25, 1.4, 0.9], [-7.8, -3.4, 1.05, 5.6], [8.8, -4.6, 1.05, 3.9],
  ];
  for (const [x, z, k, a] of PINOS) ponerEscultura(R, 'pino', x, 0, z, k, a);
  for (const [x, z, k, a] of [[-2.9, -3.3, 0.72, 0.4], [3.5, -4.4, 0.85, 2.0], [-3.7, 1.0, 0.5, 4.4], [4.0, -0.9, 0.5, 1.2], [-5.4, -8.6, 1.1, 3.0], [6.6, -11, 1.2, 5.0]]) ponerEscultura(R, 'roca', x, 0, z, k, a);
  for (let k = 0; k < 46; k++) {
    const x = -7 + hh(k, 61) * 14;
    const z = -15 + hh(k, 62) * 18;
    // el camino y el sitio de los actores quedan libres
    if (Math.abs(x) < 2.5 && z > -3.6) continue;
    if (Math.abs(x - 0.16 * (z + 10)) < 2.0) continue;
    ponerEscultura(R, 'mata', x, 0, z, 0.45 + hh(k, 63) * 0.5, hh(k, 64) * 6);
  }
  // hierba y piedras en los bordes de los dos caminos
  for (let k = 0; k < 44; k++) {
    const s = k % 2 ? 1 : -1;
    const [cx, cz, yaw, w] = k % 4 < 2 ? [0, -10, 0.16, 3.5] : [0, -0.4, 1.36, 3.1];
    const l = k % 4 < 2 ? -9 + hh(k, 71) * 20 : -9 + hh(k, 71) * 18;
    const o = s * (w / 2 + 0.05 + hh(k, 72) * 0.25);
    const x = cx + Math.cos(yaw) * o + Math.sin(yaw) * l;
    const z = cz - Math.sin(yaw) * o + Math.cos(yaw) * l;
    // nada dentro del otro camino ni delante de la cámara
    if (z > 2.6 || (Math.abs(x) < 2.7 && z > -3.6) || (k % 4 < 2 && Math.abs(z + 0.4) < 2.4) || (k % 4 >= 2 && Math.abs(x - 0.16 * (z + 10)) < 2.2)) continue;
    if (k % 5 === 0) ponerEscultura(R, 'roca', x, -0.03, z, 0.14 + hh(k, 73) * 0.16, k);
    else ponerEscultura(R, 'mata', x, 0, z, 0.32 + hh(k, 73) * 0.34, k);
  }
  // picos de roca con árboles, como los de las pinturas chinas
  for (const [x, z, k, a] of [[-58, -150, 5.2, 0.2], [-30, -138, 4.2, 1.7], [-12, -168, 6.0, 3.1], [15, -142, 4.4, 4.4], [36, -160, 5.8, 5.3], [62, -150, 5.0, 2.4]]) ponerEscultura(R, 'pico', x, -3, z, k, a);
  // la muralla, subiendo y bajando por la loma del fondo
  for (let k = -16; k <= 16; k++) {
    const y = 9 + 5 * Math.sin(k * 0.42) + 2 * Math.sin(k * 0.9);
    caja(R, 7.4, 5 + y, 3, col('#d2bd98'), k * 7, -1, -104);
    for (let j = 0; j < 4; j++) caja(R, 1.0, 1.1, 3.1, col('#d2bd98'), k * 7 - 2.8 + j * 1.85, y + 4, -104);
    if (k % 5 === 0) {
      caja(R, 6, 13 + y, 5, col('#c4ab84'), k * 7, -1, -103);
      caja(R, 7.4, 1.2, 6.2, col('#7a4a34'), k * 7, y + 12, -103);
    }
  }
  // el poste, muy alto: todas las flechas dicen SOUTH? y cada una mira a un lado
  const L = new THREE.Group();
  L.position.set(0.82, 0, -3.4);
  ponerEscultura(L, 'postem', 0, 0, 0, 1.1, 0.4, { luz: 0.35 }).scale.y = 1.4;
  ([[5.46, false, 0.05, 0.05], [5.03, true, -0.1, -0.07], [4.6, false, -0.12, 0.08], [4.17, true, 0.12, 0.05]] as const).forEach(([y, izq, a, r]) => {
    const f = flecha('SOUTH?', izq);
    f.position.set(0, y, 0.15);
    f.rotation.set(0, a * 1.2, r);
    f.scale.setScalar(0.82);
    L.add(f);
  });
  R.add(L);
}
/** león guardián de piedra en su pedestal (escultura propia); `s` = lado: cada uno es el espejo del otro */
function leon(R: THREE.Object3D, x: number, z: number, yaw: number, s: number) {
  const g = escultura('leon', { brillo: '#2a2622', pulido: 18, luz: 0.42 });
  g.position.set(x, 0, z);
  g.rotation.y = yaw;
  g.scale.set(-s, 1, 1);
  R.add(g);
}
function palacio(M: Mundo, v: number, noche: boolean) {
  suelo(M.root, LOSAS(), 160, 4.4, 0, 0, 0, '#f4ece0');
  // el palacio mira al sur, como los de verdad: por eso se ve en diagonal, hacia donde señala la estatua. En la
  // presentación (3) y en la explicación desde arriba (8), de frente.
  const R = new THREE.Group();
  if (v !== 3 && v !== 8) {
    R.rotation.y = 0.52;
    R.position.set(3.4, 0, -0.6);
  }
  M.root.add(R);
  const luces = noche;
  pabellon(R, 0, -16.5, 17, 6.2, luces, 7);
  pabellon(R, -21, -9, 9, 4.8, luces, 4, true);
  pabellon(R, 21, -9, 9, 4.8, luces, 4, true);
  // muralla roja con tejadillo a los lados y detrás
  const muro = (x: number, z: number, w: number, yaw: number) => {
    caja(R, w, 3.4, 0.6, col('#b8483a'), x, 0, z, yaw);
    caja(R, w + 0.2, 0.5, 0.7, col('#e6ddcf'), x, 0, z, yaw);
    tejadillo(R, x, 3.4, z, w + 0.4, yaw);
  };
  muro(0, -27, 90, 0);
  muro(-27, 6, 60, PI / 2);
  muro(27, 6, 60, PI / 2);
  muro(0, 34, 60, 0);
  for (let k = 0; k < 9; k++) ponerEscultura(R, k % 3 === 1 ? 'cerezo' : 'pino', -34 + k * 8.6 + hh(k, 2) * 2, 0, -31 - hh(k, 3) * 4, 1.5 + hh(k, 4) * 0.5, k * 1.9);
  [[-7.2, -8.2], [7.2, -8.2], [-9.5, -1.5], [9.5, -1.5]].forEach(([x, z], i) => estandarte(M, R, x, z, 5.4, i % 2 ? '#c8a02c' : '#c23428', i));
  // incensarios de bronce a los lados de la escalera
  for (const s of [-1, 1]) {
    ponerEscultura(R, 'ding', s * 4.6, 0, -7.5, 1, 0.3 * s, { brillo: '#3a5a4a', pulido: 24, luz: 0.42 });
  }
  for (const s of [-1, 1]) leon(R, s * 3.3, -8.6, -s * 0.15, s);
  picos(R, 112, 3);
}
/** centro de la curva de la explicación (variante 8): ahí está Ma Jun */
const ESQUINA: [number, number] = [-1.1, -0.3];
/** el carro (y el letrero del sur) de cada variante, con su movimiento */
function escena(M: Mundo, v: number) {
  const R = M.root;
  // el letrero del sur: solo cuando la estatua señala bien
  if (v !== 10 && v !== 3 && v !== 8 && v !== 9 && v !== 2) {
    const L = new THREE.Group();
    const alto = v === 1 ? 2.95 : v === 11 ? 3.08 : 2.55;
    L.position.set(v === 11 ? 1.46 : 1.55, 0, -1.75);
    L.scale.setScalar(0.84);
    L.rotation.y = -0.12;
    const h = alto / 0.84 + 0.35;
    ponerEscultura(L, 'postem', 0, 0, 0, 0.85, 0.7, { luz: 0.35 }).scale.y = h / 4.12;
    const f = flecha('SOUTH');
    f.position.set(-0.62, alto / 0.84, 0.13);
    f.scale.setScalar(1.04);
    L.add(f);
    R.add(L);
  }
  if (v === 3 || v === 9) {
    // la vuelta de los actores: de -0.9 a 0.75 rad entre los cuadros 805 y 892; la huella nace 0.1 rad antes y va a su paso
    if (v === 9) huellas(M, -1.35, -0.2, [1.1, 2.2], ['#ffd25a', '#ff4a36'], -1.0, 1.9, 799.73, 899.9, undefined, true);
    return;
  }
  if (v === 8) {
    // en curva alrededor de Ma Jun, que hace de esquina: la rueda de fuera (roja) recorre mucho más que la de dentro (azul).
    // Ma Jun está a la izquierda para que la curva entera, con las dos ruedas, quepa en el cuadro vertical.
    const C = carro(R, { llantaI: '#3aa0ff', llantaD: '#ff4030', propia: 0.4 });
    const RC = 1.92;
    const [cx, cz] = ESQUINA;
    const f0 = 722;
    const f1 = 800;
    const a0 = -1.95;
    const da = 2.75;
    huellas(M, cx, cz, [RC - VIA, RC + VIA], ['#58b4ff', '#ff4a36'], a0, da, f0, f1, [758, 792]);
    // el camino entero de cada rueda, a tiza: trazos igual de largos, así se ve de un vistazo que el de fuera es mucho mayor
    [RC - VIA, RC + VIA].forEach((r, i) => {
      const n = Math.round((2 * PI * r) / 0.42);
      for (let k = 0; k < n; k++) {
        const geo = new THREE.RingGeometry(r - 0.035, r + 0.035, 6, 1, (k / n) * PI * 2, (0.6 / n) * PI * 2).rotateX(PI / 2);
        const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: i ? '#ffd9d0' : '#d4ecff', side: THREE.DoubleSide, transparent: true, opacity: 0.6, depthWrite: false }));
        m.position.set(cx, 0.02, cz);
        m.layers.set(NOINK);
        R.add(m);
      }
    });
    M.anim.push((t) => {
      const u = lineal(t, f0, f1);
      const a = a0 + da * u;
      C.g.position.set(cx + Math.cos(a) * RC, 0, cz + Math.sin(a) * RC);
      C.poner(-a, SUR, (da * u * (RC - VIA)) / RR, (da * u * (RC + VIA)) / RR);
    });
    return;
  }
  // variante 11: la portada (carro abierto, con los engranajes a la vista, el letrero y un resplandor que despega la estatua)
  if (v === 11) halo(R, 0.05, 2.35, -1.2, '#ffe6a0', 3.4, 0.55);
  const C = carro(R, { abierto: v === 2 || v === 11, poste: v === 1 ? 0.3 : 0.16, pescante: v === 1, sinVaras: v === 11 });
  M.anim.push((t) => {
    switch (v) {
      case 1:
        C.poner(HOOK_W * t);
        break;
      case 2:
        C.poner(0.32 + 0.1 * Math.sin(t * 1.3), SUR, t * 1.6, -t * 1.6);
        break;
      case 4:
        C.poner(-0.5 + 1.5 * paso(t, 545, 576));
        break;
      case 5:
        C.poner(0.3 + (PI * 0.46) * paso(t, 577, 595)); // arranca a 0.3: la vara no barre el sitio del general
        break;
      case 6:
        C.poner(1.75 - (PI * 0.95) * paso(t, 611, 629));
        break;
      case 7:
        C.poner(-0.4 - PI * 2 * paso(t, 640, 680));
        break;
      case 11:
        C.poner(0.34, SUR, 0.3, -0.3);
        break;
      case 10:
        // la estatua señala mal (a la izquierda y al fondo) hasta que Ma Jun la gira con la mano
        C.poner(0.2, PI * 0.86 + 0.05 * Math.sin(t * 2.2) * (1 - paso(t, 1076, 1082)) - (PI * 0.86 - SUR) * paso(t, 1082, 1096));
        break;
      default:
        C.poner(0.45);
    }
  });
}
/** velocidad del carro en el gancho (rad/s); los actores montados o empujando llevan la misma en `orbita.w` (con el
 *  signo cambiado: rotation.y positivo gira de +z a +x) */
export const HOOK_W = 3.4;
const lineal = (t: number, f0: number, f1: number) => {
  const x = Math.max(0, Math.min(1, (t / F - f0) / (f1 - f0)));
  return x < 0.12 ? (x * x) / 0.24 / 0.94 : (x - 0.06) / 0.94;
};
/** huellas de luz en el suelo que se van dibujando en arco; `pulso` = cuadros en que late la de fuera (cuando la voz la nombra) */
function huellas(M: Mundo, cx: number, cz: number, radios: number[], cols: string[], a0: number, da: number, f0: number, f1: number, pulso?: [number, number], seguido = false) {
  radios.forEach((r, i) => {
    const n = seguido ? 480 : 120;
    const geo = new THREE.RingGeometry(r - 0.075, r + 0.075, n, 1, a0, da).rotateX(PI / 2);
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: cols[i], side: THREE.DoubleSide }));
    m.position.set(cx, 0.025, cz);
    M.root.add(m);
    const luz = new THREE.Mesh(new THREE.RingGeometry(r - 0.26, r + 0.26, n, 1, a0, da).rotateX(PI / 2), new THREE.MeshBasicMaterial({ color: cols[i], side: THREE.DoubleSide, transparent: true, opacity: 0.22, blending: THREE.AdditiveBlending, depthWrite: false }));
    luz.position.set(cx, 0.03, cz);
    luz.layers.set(NOINK);
    M.root.add(luz);
    M.anim.push((t) => {
      const k = Math.round(n * (seguido ? Math.max(0, Math.min(1, (t / F - f0) / (f1 - f0))) : lineal(t, f0, f1))) * 6;
      geo.setDrawRange(0, k);
      luz.geometry.setDrawRange(0, k);
      if (pulso && i === radios.length - 1) {
        const q = (t / F - pulso[0]) / (pulso[1] - pulso[0]);
        (luz.material as THREE.MeshBasicMaterial).opacity = 0.22 + (q > 0 && q < 1 ? 0.5 * Math.sin(q * PI * 3) ** 2 : 0);
      }
    });
  });
}

// ------------------------------------------------------------------ el salón del trono
export function corteWei(M: Mundo, v: number, noche: boolean) {
  const R = M.root;
  suelo(R, planksHD(), 40, 5, 0, 0, 0, '#c98a68');
  alfombra(R, 0, -1.5, 3.0, 12, { campo: '#b02a30', a: '#e0a83a', b: '#1f6a78', borde: '#1f4f6a', oro: '#e8b84a', crema: '#f2e2c0' });
  const pu: OpcEscultura = { brillo: '#3a2018', pulido: 26, luz: 0.5, propia: 0.06, sombra: false };
  for (let k = -3; k <= 3; k++) ponerEscultura(R, 'puerta', k * 2.42, 0, -9.6, 1, 0, pu).scale.y = 1.28;
  for (const s of [-1, 1]) {
    for (let k = 0; k < 6; k++) ponerEscultura(R, 'puertal', s * 8.4, 0, -8.3 + k * 2.42, 1, -s * PI * 0.5, pu).scale.y = 1.28;
  }
  // techo de artesones: cuadros de 1,3 m entre las vigas, con nervios verdes en relieve
  const techo = mesh(new THREE.BoxGeometry(23.4, 0.3, 31.2), lam('arteson', () => ({ map: rep(ARTESON(), 9, 12), emissive: '#ffffff', emissiveMap: rep(ARTESON(), 9, 12), emissiveIntensity: 0.2 })), false);
  techo.position.set(0, 6.5, 2.7);
  R.add(techo);
  for (let k = -6; k <= 6; k++) caja(R, 0.17, 0.16, 27, col('#1c6a58'), k * 1.3, 6.2, 3);
  for (let k = 0; k < 19; k++) if (k % 2) caja(R, 17, 0.16, 0.17, col('#1c6a58'), 0, 6.2, -9 + k * 1.3);
  for (let k = 0; k < 7; k++) {
    caja(R, 17, 0.42, 0.42, lam('viga', () => ({ map: rep(LACA(), 8, 1) })), 0, 5.95, -9 + k * 2.6);
  }
  for (const z of [-7.4, -4.4, -1.4, 2.4]) for (const s of [-1, 1]) {
    const c = ponerEscultura(R, 'columna', s * 4.0, 0, z, 1, 0, { brillo: '#6a4a24', pulido: 26, luz: 0.42 });
    c.scale.x = -s; // cada lado es el espejo del otro: los dragones miran a la alfombra
    farol(R, s * 2.75, 4.35, z + 0.6, 1.15, true);
  }
  // estrado con el trono y el biombo dorado detrás
  caja(R, 6.6, 0.24, 3.8, col(ROJO_OSC), 0, 0, -7.2);
  caja(R, 6.7, 0.05, 3.9, col(ORO), 0, 0.24, -7.2);
  caja(R, 5.2, 0.24, 3.0, col(ROJO), 0, 0.29, -7.4);
  ponerEscultura(R, 'biombo', 0, 0.55, -8.78, 1, 0, { brillo: '#6a4a24', pulido: 22, luz: 0.45 });
  // el trono: escultura propia, madera dorada y laca con cojín de seda
  ponerEscultura(R, 'trono', 0, 0.53, -7.6, 1, 0, { brillo: '#7a5a28', pulido: 24, luz: 0.4 });
  for (const s of [-1, 1]) {
    // braseros a los lados del estrado
    ponerEscultura(R, 'brasero', s * 2.75, 0, -5.2, 1.05, 0, { brillo: '#5a5a34', pulido: 24, luz: 0.42 });
    const llama = ponerEscultura(R, 'llama', s * 2.75, 1.36, -5.2, 1, 0, { luz: 1, propia: 0.9, sombra: false });
    const h = halo(R, s * 2.75, 1.65, -5.2, '#ff9a40', 2.4, 0.6);
    M.anim.push((t) => {
      const k = 1 + 0.14 * Math.sin(t * 13 + s * 2) + 0.08 * Math.sin(t * 29);
      llama.scale.set(1 + 0.05 * Math.sin(t * 17 + s), k, 1);
      llama.rotation.y = t * 2.2 + s;
      h.scale.set(2.4 * k, 2.4 * k, 1);
    });
    cortina(R, s * 5.9, 0, -9.2, 1.9, 5.4, s, [168, 40, 40]);
  }
  rayo(R, 3.6, 3.4, -1.4, 2.4, 6.5, '#ffd890', noche ? 0.1 : 0.2, -0.5, 0.7);
  void v;
}

// ------------------------------------------------------------------ el taller
export function tallerWei(M: Mundo, v: number, noche: boolean) {
  const R = M.root;
  suelo(R, planksHD(), 30, 4.5, 0, 0, 0, '#b98660');
  const tabla = lam('tablaTaller', () => ({ map: rep(planksHD(), 3, 1.2), color: '#a8785a' }));
  caja(R, 13, 5, 0.2, tabla, 0, 0, -3.6);
  for (const s of [-1, 1]) caja(R, 0.2, 5, 12, tabla, s * 5.2, 0, 1);
  for (let k = 0; k < 6; k++) caja(R, 0.26, 5, 0.26, lam('pieDerecho', () => ({ map: rep(planksHD(), 0.12, 1.6), color: '#8a5c40' })), -5 + k * 2, 0, -3.42);
  const techo = mesh(new THREE.BoxGeometry(13, 0.2, 14), col('#4a2c20'), false);
  techo.position.set(0, 5, 1);
  R.add(techo);
  // ventana redonda con la luna
  const luna = mesh(new THREE.CircleGeometry(0.95, 36), glow(noche ? '#2a4a9a' : '#8ec8f0'), false);
  luna.position.set(2.75, 3.0, -3.47);
  R.add(luna);
  const lun = mesh(new THREE.CircleGeometry(0.3, 24), glow('#fff6d8'), false);
  lun.position.set(2.98, 3.24, -3.45);
  R.add(lun);
  const marco = mesh(new THREE.TorusGeometry(0.98, 0.1, 10, 40), col(ROJO));
  marco.position.set(2.75, 3.0, -3.42);
  R.add(marco);
  for (const a of [0, 1]) caja(R, a ? 0.06 : 1.9, a ? 1.9 : 0.06, 0.06, col(ROJO_OSC), 2.75, a ? 2.05 : 2.97, -3.42);
  // engranajes de madera colgados en la pared (giran despacio los que se tocan)
  const pared: [number, number, number, Engranaje, number][] = [
    [-2.9, 3.25, 0.85, 'engM20', 1], [-1.62, 2.55, 0.62, 'engC14', -1.36], [-0.75, 3.55, 0.7, 'engM16', 1.2],
    [-3.9, 1.95, 0.6, 'engC14', -1.4], [1.0, 2.5, 0.42, 'engO22', 1.8], [0.55, 3.9, 0.36, 'engM11', -2.2],
  ];
  for (const [x, y, r, tipo, w] of pared) {
    const e = engranaje(r, tipo, 0.16, 0.1);
    e.position.set(x, y, -3.3);
    R.add(e);
    M.anim.push((t) => {
      e.rotation.z = t * 0.7 * w;
    });
  }
  // banco de trabajo con planos, un modelo pequeño y una vela
  const mb: OpcEscultura = { luz: 0.42, brillo: '#2a1c14', pulido: 18 };
  ponerEscultura(R, 'banco', -3.4, 0, -2.2, 1, 0, mb);
  ponerEscultura(R, 'estante', 3.75, 0, -3.05, 1.12, -0.12, mb);
  ponerEscultura(R, 'engM20', -4.75, 0.72, -0.6, 0.72, PI / 2 - 0.25, mb).rotation.z = 0.2;
  for (const [x, y, z] of [[-2.35, 0.96, -1.95], [2.55, 0.02, -2.7]]) {
    const ve = mesh(new THREE.CylinderGeometry(0.05, 0.055, 0.24, 10), col('#fff2d0'));
    ve.position.set(x, y + 0.1, z);
    R.add(ve);
    const ll = mesh(new THREE.ConeGeometry(0.035, 0.12, 8), glow('#ffd060'), false);
    ll.position.set(x, y + 0.29, z);
    ll.layers.set(NOINK);
    R.add(ll);
    halo(R, x, y + 0.3, z, '#ffb050', 2.2, 0.55);
  }
  farol(R, -1.4, 4.2, -0.6, 1.0, true);
  farol(R, 2.2, 4.3, 0.2, 1.0, true);
  // el carro abierto en el centro: gira, la estatua se va con él y los engranajes la devuelven (cuadros 895–969)
  const C = carro(R, { abierto: true, poste: 0.3 });
  M.anim.push((t) => {
    const g1 = paso(t, 899, 930);
    const g2 = paso(t, 939, 958);
    const yaw = -0.12 + 0.62 * g1;
    C.poner(yaw, SUR + 0.95 * g1 * (1 - g2), t * 1.5 + 2.2 * g1, -t * 3.2 - 1.5 * g2);
  });
  void v;
}
