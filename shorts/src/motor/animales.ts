// Animales de cuatro patas en el estilo de la skill (perfil, contorno ciruela, sombreado de dos tonos), dibujados con
// la misma Pen que los personajes y en la misma tarjeta de 600x1000 (pies en y = 975, 1000 unidades = 2,16 m).
// Primero: el cerdo (Guerra del Cerdo, 1859). Mira hacia +x; el motor lo refleja si mira a la izquierda.
//
// Acciones que entiende el cerdo (las mismas palabras de tipos.ts):
//   quieto / hablar  → hoza en el suelo y mastica una patata, rabo moviéndose
//   asustarse        → levanta la cabeza y las orejas, saltito
//   caminar / correr → trote
//   caer             → se da la vuelta y queda patas arriba con ojos en X (golpe de caricatura)
//   tumbado          → ya patas arriba
//   celebrar         → cerdito con aureola y alas que sube flotando (el remate)
import { INK, mix, type Pen } from './skill/toon';
import type { Accion } from './tipos';

type P2 = [number, number];
const rad = (d: number) => (d * Math.PI) / 180;
const q = (v: number, s: number) => Math.round(v / s) * s;
const smooth = (x: number) => {
  const t = Math.max(0, Math.min(1, x));
  return t * t * (3 - 2 * t);
};
const ell = (cx: number, cy: number, rx: number, ry: number, n = 40, a0 = 0, a1 = 360): P2[] => {
  const out: P2[] = [];
  for (let i = 0; i <= n; i++) {
    const a = rad(a0 + ((a1 - a0) * i) / n);
    out.push([cx + rx * Math.cos(a), cy + ry * Math.sin(a)]);
  }
  return out;
};

export interface ColoresCerdo {
  /** pelo del cuerpo */
  fur: string;
  /** calcetines, punta del rabo y hocico claro (cerdo Berkshire: negro con puntas blancas) */
  points: string;
}

/** estado del dibujo en un cuadro (todo cuantizado: sirve de clave de caché de la tarjeta) */
export interface PoseCerdo {
  /** giro de la cabeza hacia abajo (°) y cuánto baja el cuello (unidades) */
  cab: number;
  baja: number;
  /** fase de las patas 0..1 (-1 = quietas) y amplitud */
  fase: number;
  amp: number;
  /** vuelta de campana 0..1 (patas arriba) */
  vuelta: number;
  /** subida en el aire (m) */
  lift: number;
  /** alas y aureola (0 = sin alas) y aleteo (°) */
  alas: number;
  aleteo: number;
  ojos: 'punto' | 'feliz' | 'susto' | 'x' | 'cerrado';
  boca: number;
  orejas: number;
  rabo: number;
  patata: boolean;
}

export function poseCerdo(accion: Accion, expr: string, fl: number, fps: number, semilla: number, blink: number): PoseCerdo {
  const t = fl / fps + semilla * 0.31;
  const p: PoseCerdo = { cab: 0, baja: 0, fase: -1, amp: 0, vuelta: 0, lift: 0, alas: 0, aleteo: 0, ojos: 'punto', boca: 0, orejas: 0, rabo: 0, patata: false };
  p.rabo = q(12 * Math.sin(t * 9), 1);
  switch (accion) {
    case 'caminar':
    case 'correr': {
      p.fase = q(((t * (accion === 'correr' ? 2.6 : 1.7)) % 1 + 1) % 1, 1 / 48);
      p.amp = accion === 'correr' ? 1 : 0.7;
      p.cab = q(-4 + 3 * Math.sin(t * 10), 0.5);
      p.ojos = 'feliz';
      break;
    }
    case 'asustarse': {
      const k = smooth(fl / 6);
      p.cab = q(-14 * k, 0.5);
      p.orejas = q(-22 * k, 1);
      p.lift = q(0.08 * Math.sin(Math.min(1, fl / 10) * Math.PI), 0.005);
      p.ojos = 'susto';
      break;
    }
    case 'caer':
    case 'tumbado': {
      // golpe: un respingo de 3 cuadros y se da la vuelta en 9; las patas quedan tiesas
      const k = accion === 'tumbado' ? 1 : smooth((fl - 3) / 9);
      p.vuelta = q(k, 1 / 60);
      p.lift = accion === 'caer' ? q(0.12 * Math.sin(Math.min(1, fl / 12) * Math.PI), 0.005) : 0;
      p.ojos = fl < 3 && accion === 'caer' ? 'susto' : 'x';
      p.boca = 0.6;
      p.rabo = 0;
      break;
    }
    case 'celebrar': {
      // cerdito ángel: sube despacio con alas y aureola
      p.alas = 1;
      p.aleteo = q(18 * Math.sin(t * 7), 1);
      p.lift = q(0.25 + Math.min(1.3, (fl / fps) * 0.42) + 0.05 * Math.sin(t * 2.4), 0.005);
      p.cab = q(-6 + 2 * Math.sin(t * 2), 0.5);
      p.ojos = 'feliz';
      p.boca = 0.3;
      break;
    }
    default: {
      // hozar y masticar una patata
      p.cab = q(30 + 5 * Math.sin(t * 5.5), 0.5);
      p.baja = q(62 + 8 * Math.sin(t * 5.5), 1);
      p.boca = q(0.5 + 0.5 * Math.sin(t * 11), 0.25);
      p.ojos = expr === 'grin' || expr === 'smile' || expr === 'laugh' ? 'feliz' : 'punto';
      p.patata = true;
    }
  }
  if (blink > 0.5 && (p.ojos === 'punto' || p.ojos === 'susto')) p.ojos = 'cerrado';
  return p;
}

/** dibuja el cerdo en la tarjeta (600x1000, pies en y = 975); light = ángulo de canvas desde el que llega la luz */
export function cerdoLado(pen: Pen, c: ColoresCerdo, s: PoseCerdo, light: number) {
  const g = pen.g;
  const fur = c.fur;
  const lit = mix(fur, '#ffffff', 0.16);
  const dark = mix(fur, INK, 0.45);
  const far = mix(fur, INK, 0.3);
  const pink = '#f2b6c0';
  const ol = 10;
  g.save();
  // la tarjeta mide 2,16 m: lo que sube el cerdo ya lo pone el motor (y); aquí solo el dibujo en su sitio
  g.translate(300, 975);
  // vuelta de campana alrededor del centro del cuerpo, cayendo hasta apoyar el lomo
  const B: P2 = [-20, -210];
  if (s.vuelta > 0) {
    const a = Math.PI * s.vuelta;
    g.translate(B[0], B[1] + 96 * s.vuelta);
    g.rotate(a);
    g.translate(-B[0], -B[1]);
  }
  const ring = (pts: P2[], fill: string | null, w = ol) => pen.poly(pts, fill, w);
  const leg = (x: number, near: boolean, ph: number) => {
    const col = near ? fur : far;
    const sw = s.fase < 0 ? 0 : Math.sin(2 * Math.PI * (s.fase + ph)) * 26 * s.amp;
    const up = s.fase < 0 ? 0 : Math.max(0, Math.cos(2 * Math.PI * (s.fase + ph))) * 22 * s.amp;
    // ángel y patas arriba: patas colgando / tiesas
    const hang = s.alas ? 10 : 0;
    const hip: P2 = [x, -125];
    const foot: P2 = [x + sw, -14 - up + hang];
    const knee: P2 = [(hip[0] + foot[0]) / 2 + sw * 0.15, (hip[1] + foot[1]) / 2];
    pen.line([hip, knee, foot], col, near ? 36 : 32);
    // calcetín claro y pezuña
    pen.line([[knee[0] * 0.4 + foot[0] * 0.6, knee[1] * 0.4 + foot[1] * 0.6], foot], c.points, near ? 30 : 26, false);
    pen.poly(ell(foot[0] + 2, foot[1] + 6, 19, 10, 16), INK, 0);
  };
  // patas del lado lejano
  leg(-88, false, 0.5);
  leg(128, false, 0);
  // rabo rizado
  {
    const pts: P2[] = [];
    const cx = -205;
    const cy = -232;
    for (let i = 0; i <= 18; i++) {
      const u = i / 18;
      const a = rad(200 - 470 * u + s.rabo);
      const r = 26 - 12 * u;
      pts.push([cx + 12 * (1 - u) + r * Math.cos(a), cy + r * Math.sin(a)]);
    }
    pts.unshift([-185, -228]);
    pen.line(pts, fur, 11);
    pen.dot(pts[pts.length - 1][0], pts[pts.length - 1][1], 6, c.points);
  }
  const ala = (dx: number, k: number, colA: string) => {
    g.save();
    g.translate(-30 + dx, -300);
    g.rotate(rad(-s.aleteo * k - 14));
    g.scale(1.3, 1.3);
    const w: P2[] = [[0, 0], [-40, -70], [-110, -120], [-150, -112], [-138, -80], [-160, -60], [-140, -34], [-150, -10], [-110, 6], [-60, 10]];
    ring(w, colA, 7);
    pen.stroke([[-60, -40], [-120, -70]], 5, '#c9d2e0');
    pen.stroke([[-50, -10], [-125, -30]], 5, '#c9d2e0');
    g.restore();
  };
  // ala lejana (detrás del cuerpo)
  if (s.alas) ala(30, 0.85, '#e2e8f1');
  // cuerpo: huevo tumbado, más alto atrás (lomo)
  const body = ell(B[0], B[1], 178, 110, 48).map(([x, y]) => [x, y - (y < B[1] ? 10 * Math.max(0, -(x - B[0]) / 178) : 0)] as P2);
  pen.shadedFill(body, lit, dark, light, 178, 0.45, 0.95, 1.3);
  ring(body, null, ol);
  // vientre algo más claro
  pen.clip(body, () => pen.poly(ell(B[0] + 10, B[1] + 118, 150, 40, 30), mix(fur, '#ffffff', 0.06), 0));
  ring(body, null, ol);
  // ala cercana (encima del lomo)
  if (s.alas) ala(-10, 1, '#fbfcff');
  // patata en el suelo (delante del hocico)
  if (s.patata) {
    pen.poly(ell(292, -24, 24, 17, 24), '#b8874e', 7);
    pen.dot(285, -28, 3, '#7a5530');
    pen.dot(300, -20, 2.5, '#7a5530');
  }
  // patas del lado cercano
  leg(-128, true, 0);
  leg(92, true, 0.5);
  // cabeza: gira hacia abajo alrededor del cuello
  g.save();
  const N: P2 = [118, -232];
  g.translate(N[0], N[1] + s.baja);
  g.rotate(rad(s.cab));
  g.translate(-N[0], -N[1]);
  const H: P2 = [180, -238];
  // oreja lejana
  ring([[150, -292], [178, -340 + s.orejas], [205, -300]], far, 8);
  const head = ell(H[0], H[1], 84, 76, 40);
  pen.shadedFill(head, lit, dark, light, 84, 0.45, 0.95, 1.3);
  ring(head, null, ol);
  // hocico (cilindro visto de lado)
  const sn: P2 = [262, -224];
  pen.poly([[226, -258], [sn[0], -258], [sn[0], -190], [226, -190]], mix(c.points, pink, 0.5), 0);
  pen.stroke([[226, -258], [sn[0] - 4, -258]], ol, INK);
  pen.stroke([[226, -190], [sn[0] - 4, -190]], ol, INK);
  pen.poly(ell(sn[0], sn[1], 20, 34, 28), pink, ol);
  pen.poly(ell(sn[0] + 3, sn[1] - 8, 5, 9, 16), INK, 0);
  pen.poly(ell(sn[0] + 3, sn[1] + 10, 5, 9, 16), INK, 0);
  // boca
  if (s.boca > 0.05) pen.poly(ell(222, -176, 16, 5 + 10 * s.boca, 20), '#5a1f2a', 6);
  else pen.stroke([[238, -182], [220, -174], [200, -180]], 7, '#e48e9e');
  // ojo
  const E: P2 = [204, -266];
  // sobre el pelo oscuro, cada ojo lleva su blanco (si no, la tinta no se ve)
  const blanco = (rx = 15, ry = 17) => pen.poly(ell(E[0], E[1], rx, ry, 24), '#ffffff', 6);
  switch (s.ojos) {
    case 'feliz':
      blanco(15, 13);
      pen.stroke([[E[0] - 11, E[1] + 5], [E[0], E[1] - 6], [E[0] + 11, E[1] + 5]], 6, INK);
      break;
    case 'cerrado':
      blanco(15, 13);
      pen.stroke([[E[0] - 11, E[1]], [E[0] + 11, E[1]]], 6, INK);
      break;
    case 'x':
      blanco(17, 17);
      pen.stroke([[E[0] - 9, E[1] - 9], [E[0] + 9, E[1] + 9]], 6, INK);
      pen.stroke([[E[0] - 9, E[1] + 9], [E[0] + 9, E[1] - 9]], 6, INK);
      break;
    case 'susto':
      blanco(19, 22);
      pen.dot(E[0] + 4, E[1], 5);
      break;
    default:
      blanco();
      pen.dot(E[0] + 5, E[1] + 1, 7.5);
      pen.dot(E[0] + 7, E[1] - 3, 2.2, '#ffffff');
  }
  // ceja clara (se ve sobre el pelo oscuro)
  pen.stroke([[E[0] - 14, E[1] - 26], [E[0] + 12, E[1] - 29]], 6, mix(fur, '#ffffff', 0.45));
  // oreja cercana: cae hacia delante sobre el ojo
  ring([[150, -298], [215, -330 + s.orejas * 1.4], [208, -282]], fur, 9);
  pen.poly([[163, -298], [205, -318 + s.orejas * 1.2], [200, -290]], mix(pink, fur, 0.5), 0);
  g.restore();
  // aureola
  if (s.alas) {
    pen.stroke(ell(175, -365, 52, 14, 32), 18, INK);
    pen.stroke(ell(175, -365, 52, 14, 32), 10, '#f5d24a');
  }
  g.restore();
}
