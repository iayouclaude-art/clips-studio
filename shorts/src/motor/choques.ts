// «Nadie atraviesa nada» (petición del usuario, 21-12-2026): comprueba con la geometría real si alguna pieza 3D del
// decorado (la vara de un carro que gira, una mesa, una columna) corta a un personaje. Un personaje es una tarjeta plana
// que mira a la cámara: hay choque cuando un triángulo cruza el plano de la tarjeta por dentro de su silueta dibujada.
// Lo usa herramientas/choques.mjs a través de Motor.revisarChoques. No mira los objetos repetidos (InstancedMesh: hierba,
// hojas, piedrecitas) ni lo que va en la capa NOINK (halos, polvo, marcas de luz).
import * as THREE from 'three';
import { Pen } from './skill/toon';
import { SU } from './skill/troop';
import { NOINK } from './skill/ink';
import { CARD_H, CARD_W, CARD_WW, PADW, PADX, PADY } from './skill/cardshade';

export interface Tarjeta {
  key: string;
  draw: (pen: Pen) => void;
  x: number;
  y: number;
  z: number;
  mirror: boolean;
  roll: number;
  escala?: number;
  /** va de la mano de otro: entre ellos las manos se tocan a propósito */
  deLaMano?: boolean;
  /** dos luchadores en un solo dibujo, con el lienzo casi el doble de ancho */
  ancha?: boolean;
  /** giro hacia la cámara ya calculado (el luchador tumbado lo toma desde el centro del cuerpo, no desde los pies) */
  encara?: number;
}
export interface Choque {
  toma: string;
  f: number;
  personaje: string;
  /** nombre de la pieza (escultura) u otro personaje */
  objeto: string;
  /** contorno del corte dentro de la silueta, en cm (una vara de 4 cm de radio da unos 25) */
  cm: number;
  /** altura del corte sobre los pies, en m */
  alto: number;
}

const ESC = 0.5;
// el lienzo de la máscara lleva el mismo margen que las tarjetas (cardshade.ts); (OX, OY) = los pies dentro de él
const MWM = CARD_WW * ESC; // el lienzo de medir vale para las dos anchuras
const ancho = (t: Tarjeta) => (t.ancha ? CARD_WW : CARD_W) * ESC;
const centro = (t: Tarjeta) => 300 + (t.ancha ? PADW : PADX);
const MH = CARD_H * ESC;
const OY = 975 + PADY;
/** debajo de esta altura son los pies en el suelo, no un choque */
const PIES = 0.09;

export interface Recorte {
  toma: string;
  f: number;
  personaje: string;
  /** parte de la silueta que queda fuera por los lados y por arriba (0..1) */
  lado: number;
  arriba: number;
}

/** caja de una cara en pantalla (0..1 del cuadro): cejas, ojos y boca. Solo las que se ven */
export interface Cara {
  f: number;
  personaje: string;
  caja: [number, number, number, number];
}

/** un material por el que se ve lo de detrás (cristal, haz de luz) no tapa una cara */
const deja = (m: THREE.Mesh) => {
  const l = Array.isArray(m.material) ? m.material : [m.material];
  return l.every((x) => x.transparent && x.opacity < 0.75);
};

export class Choques {
  readonly lista: Choque[] = [];
  readonly recortes: Recorte[] = [];
  readonly caras: Cara[] = [];
  /** cuánto lava un resplandor (halo de una lámpara) la cara de alguien que está detrás de él: 0..1 por cuadro */
  readonly lavados = new Map<string, { f: number; k: number }[]>();
  /** dibujos que tocan el borde de su lienzo (margen incluido): salen cortados en línea recta (la pluma de la dama, 22-12-2026) */
  readonly bordes: { toma: string; f: number; personaje: string; lado: string; n: number }[] = [];
  private bordesDe = new Map<string, [number, number][]>();
  private mascaras = new Map<string, Uint8Array>();
  private carasDe = new Map<string, [number, number, number, number] | null>();
  /** ¿la tapa una columna u otra pieza? Se mira cada 4 cuadros (un rayo por cara) y se guarda */
  private tapada = new Map<string, { f: number; si: boolean }>();
  private rayo = new THREE.Raycaster();
  private g: CanvasRenderingContext2D;
  private zs = new Float32Array(0);

  constructor() {
    const c = document.createElement('canvas');
    c.width = MWM;
    c.height = MH;
    this.g = c.getContext('2d', { willReadFrequently: true })!;
  }

  private mascara(t: Tarjeta): Uint8Array {
    const MW = ancho(t);
    const OX = centro(t);
    let m = this.mascaras.get(t.key);
    if (!m) {
      const g = this.g;
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.clearRect(0, 0, MWM, MH);
      g.setTransform(ESC, 0, 0, ESC, (OX - 300) * ESC, PADY * ESC);
      const pen = new Pen(g);
      t.draw(pen);
      const c = pen.cara;
      this.carasDe.set(t.key, c && [(c[0] / ESC - OX) * SU, (OY - c[1] / ESC) * SU, (c[2] / ESC) * SU, (c[3] / ESC) * SU]);
      const d = g.getImageData(0, 0, MW, MH).data;
      m = new Uint8Array(MW * MH);
      for (let i = 0; i < m.length; i++) m[i] = d[i * 4 + 3] > 128 ? 1 : 0;
      const bo: [number, number][] = [];
      for (let u = 0; u < MW; u++) {
        if (m[u]) bo.push([u, 0]);
        if (m[(MH - 1) * MW + u]) bo.push([u, MH - 1]);
      }
      for (let v = 1; v < MH - 1; v++) {
        if (m[v * MW]) bo.push([0, v]);
        if (m[v * MW + MW - 1]) bo.push([MW - 1, v]);
      }
      if (this.mascaras.size > 600) {
        this.bordesDe.clear();
        this.mascaras.clear();
        const q = this.carasDe.get(t.key)!;
        this.carasDe.clear();
        this.carasDe.set(t.key, q);
      }
      this.mascaras.set(t.key, m);
      this.bordesDe.set(t.key, bo);
    }
    return m;
  }

  /** revisa un cuadro: mundo ya colocado y tarjetas en su sitio */
  mirar(toma: string, f: number, scene: THREE.Object3D, cam: THREE.Camera, tarjetas: Tarjeta[]) {
    scene.updateMatrixWorld();
    const piezas: { m: THREE.Mesh; c: THREE.Vector3; r: number }[] = [];
    const s = new THREE.Vector3();
    const halos: { c: THREE.Vector3; r: number; k: number }[] = [];
    scene.traverseVisible((o) => {
      const m = o as THREE.Mesh;
      const sp = o as THREE.Sprite;
      if (sp.isSprite && sp.material.blending === THREE.AdditiveBlending && sp.material.opacity > 0.02) {
        const e = sp.matrixWorld.elements;
        halos.push({ c: new THREE.Vector3(e[12], e[13], e[14]), r: Math.hypot(e[0], e[1], e[2]) / 2, k: sp.material.opacity });
        return;
      }
      if (!m.isMesh || (m as THREE.InstancedMesh).isInstancedMesh || m.layers.mask === 1 << NOINK) return;
      const g = m.geometry;
      if (!g.attributes.position) return;
      if (!g.boundingSphere) g.computeBoundingSphere();
      const b = g.boundingSphere!;
      s.setFromMatrixScale(m.matrixWorld);
      piezas.push({ m, c: b.center.clone().applyMatrix4(m.matrixWorld), r: b.radius * Math.max(s.x, s.y, s.z) });
    });
    const quien = (t: Tarjeta) => t.key.split('|')[1].split('#')[0];
    const T = tarjetas.map((t) => {
      const ks = t.escala ?? 1;
      const M = new THREE.Matrix4().compose(
        new THREE.Vector3(t.x, t.y, t.z),
        new THREE.Quaternion().setFromEuler(new THREE.Euler(0, t.encara ?? Math.atan2(cam.position.x - t.x, cam.position.z - t.z), -t.roll, 'YXZ')),
        new THREE.Vector3((t.mirror ? -1 : 1) * ks, ks, 1),
      );
      return { t, ks, M, inv: M.clone().invert(), c: new THREE.Vector3(t.x, t.y + 0.95 * ks, t.z) };
    });
    for (const { t, ks, inv, c } of T) {
      const MW = ancho(t);
      const OX = centro(t);
      const mk = this.mascara(t);
      const dentro = (x: number, y: number) => {
        const u = Math.round((x / SU + OX) * ESC);
        const v = Math.round((OY - y / SU) * ESC);
        return u >= 0 && u < MW && v >= 0 && v < MH && mk[v * MW + u] === 1;
      };
      // ¿sale cortado por la orilla del cuadro? (los pies fuera por abajo son un primer plano, no cuentan)
      const PV = new THREE.Matrix4().multiplyMatrices((cam as THREE.PerspectiveCamera).projectionMatrix, cam.matrixWorldInverse);
      const E = new THREE.Matrix4().multiplyMatrices(PV, T.find((q) => q.t === t)!.M).elements;
      const enCuadro = (x: number, y: number) => {
        const w = E[3] * x + E[7] * y + E[15];
        return w > 0 && Math.abs((E[0] * x + E[4] * y + E[12]) / w) <= 1 && Math.abs((E[1] * x + E[5] * y + E[13]) / w) <= 1;
      };
      const bo = (this.bordesDe.get(t.key) ?? []).filter(([u, v]) => enCuadro((u / ESC - OX) * SU, (OY - v / ESC) * SU));
      if (bo.length > 2) {
        const [u, v] = bo[0];
        this.bordes.push({ toma, f, personaje: quien(t), n: bo.length, lado: v === 0 ? 'arriba' : v === MH - 1 ? 'abajo' : u === 0 ? 'la izquierda' : 'la derecha' });
      }
      let tot = 0;
      let lado = 0;
      let arriba = 0;
      for (let v = 0; v < MH; v += 6) {
        for (let u = 0; u < MW; u += 6) {
          if (!mk[v * MW + u]) continue;
          const x = (u / ESC - OX) * SU;
          const y = (OY - v / ESC) * SU;
          const w = E[3] * x + E[7] * y + E[15];
          if (w <= 0) continue;
          tot++;
          if (Math.abs((E[0] * x + E[4] * y + E[12]) / w) > 1) lado++;
          else if ((E[1] * x + E[5] * y + E[13]) / w > 1) arriba++;
        }
      }
      if (tot && (lado + arriba) / tot > 0.03) this.recortes.push({ toma, f, personaje: quien(t), lado: lado / tot, arriba: arriba / tot });
      const vista = this.mirarCara(toma, f, t, E, T, piezas, cam);
      if (vista && halos.length) {
        const dir = vista.clone().sub(cam.position);
        const d = dir.length();
        dir.divideScalar(d);
        let k = 0;
        for (const h of halos) {
          const v = h.c.clone().sub(cam.position);
          const al = v.dot(dir);
          if (al <= 0.2 || al >= d - 0.02) continue; // detrás de la cámara o detrás de la cara: no la tapa
          const r = Math.sqrt(Math.max(0, v.lengthSq() - al * al)) / h.r;
          if (r < 1) k += h.k * (1 - r) ** 2;
        }
        const q = `${toma} ${quien(t)}#${T.findIndex((o) => o.t === t)}`;
        const l = this.lavados.get(q) ?? [];
        l.push({ f, k });
        this.lavados.set(q, l);
      }
      const suma = new Map<string, { cm: number; y: number }>();
      for (const p of piezas) {
        if (p.c.distanceTo(c) > p.r + (t.ancha ? 1.95 : 1.15) * ks) continue;
        const A = new THREE.Matrix4().multiplyMatrices(inv, p.m.matrixWorld).elements;
        const pos = p.m.geometry.attributes.position;
        const n = pos.count;
        if (this.zs.length < n) this.zs = new Float32Array(n);
        const zs = this.zs;
        let mas = false;
        let menos = false;
        for (let i = 0; i < n; i++) {
          const z = A[2] * pos.getX(i) + A[6] * pos.getY(i) + A[10] * pos.getZ(i) + A[14];
          zs[i] = z;
          if (z > 0) mas = true;
          else menos = true;
        }
        if (!mas || !menos) continue;
        const ix = p.m.geometry.index;
        const nt = (ix ? ix.count : n) / 3;
        let L = 0;
        let ySum = 0;
        const corte = (a: number, b: number): [number, number] => {
          const k = zs[a] / (zs[a] - zs[b]);
          const X = pos.getX(a) + (pos.getX(b) - pos.getX(a)) * k;
          const Y = pos.getY(a) + (pos.getY(b) - pos.getY(a)) * k;
          const Z = pos.getZ(a) + (pos.getZ(b) - pos.getZ(a)) * k;
          return [A[0] * X + A[4] * Y + A[8] * Z + A[12], A[1] * X + A[5] * Y + A[9] * Z + A[13]];
        };
        for (let q = 0; q < nt; q++) {
          const a = ix ? ix.getX(q * 3) : q * 3;
          const b = ix ? ix.getX(q * 3 + 1) : q * 3 + 1;
          const d = ix ? ix.getX(q * 3 + 2) : q * 3 + 2;
          const sa = zs[a] > 0;
          const sb = zs[b] > 0;
          const sd = zs[d] > 0;
          if (sa === sb && sb === sd) continue;
          const P = sa !== sb ? corte(a, b) : corte(b, d);
          const Q = sa !== sd ? corte(a, d) : corte(b, d);
          // trozos de 2 cm: un triángulo grande puede cruzar la silueta solo por el medio
          const largo = Math.hypot(P[0] - Q[0], P[1] - Q[1]);
          const N = Math.min(80, Math.max(1, Math.ceil(largo / 0.02)));
          for (let k = 0; k < N; k++) {
            const w = (k + 0.5) / N;
            const x = P[0] + (Q[0] - P[0]) * w;
            const y = P[1] + (Q[1] - P[1]) * w;
            if (y > PIES && dentro(x, y) && enCuadro(x, y)) {
              L += largo / N;
              ySum += (y * largo) / N;
            }
          }
        }
        if (L > 0) {
          let o: THREE.Object3D | null = p.m;
          while (o && !o.name) o = o.parent;
          const nom = o?.name || `${p.m.geometry.type}@${p.c.toArray().map((v) => v.toFixed(1)).join(',')}`;
          const e = suma.get(nom) ?? { cm: 0, y: 0 };
          e.cm += L * ks * 100;
          e.y += ySum * ks * 100;
          suma.set(nom, e);
        }
      }
      for (const [objeto, e] of suma) if (e.cm > 4) this.lista.push({ toma, f, personaje: quien(t), objeto, cm: e.cm, alto: e.y / e.cm });
    }
    // dos personajes a la misma distancia de la cámara cuyas siluetas se pisan: se cortan entre ellos
    for (let i = 0; i < T.length; i++) {
      for (let j = i + 1; j < T.length; j++) {
        const a = T[i];
        const b = T[j];
        if (a.t.deLaMano && b.t.deLaMano) continue;
        if (Math.hypot(a.t.x - b.t.x, a.t.z - b.t.z) > 1.4) continue;
        const ma = this.mascara(a.t);
        const mb = this.mascara(b.t);
        const [MW, OX, WB, OB] = [ancho(a.t), centro(a.t), ancho(b.t), centro(b.t)];
        const AB = new THREE.Matrix4().multiplyMatrices(b.inv, a.M).elements;
        let px = 0;
        for (let v = 0; v < MH; v += 5) {
          for (let u = 0; u < MW; u += 5) {
            if (!ma[v * MW + u]) continue;
            const x = (u / ESC - OX) * SU;
            const y = (OY - v / ESC) * SU;
            if (y < PIES) continue;
            if (Math.abs(AB[2] * x + AB[6] * y + AB[14]) > 0.05) continue;
            const X = AB[0] * x + AB[4] * y + AB[12];
            const Y = AB[1] * x + AB[5] * y + AB[13];
            const U = Math.round((X / SU + OB) * ESC);
            const V = Math.round((OY - Y / SU) * ESC);
            if (U >= 0 && U < WB && V >= 0 && V < MH && mb[V * WB + U]) px++;
          }
        }
        if (px > 6) this.lista.push({ toma, f, personaje: quien(a.t), objeto: `personaje:${quien(b.t)}`, cm: px, alto: 1 });
      }
    }
  }

  /** dónde cae en pantalla la cara de un personaje, si se ve (ni fuera del cuadro, ni detrás de otro, ni de una columna) */
  private mirarCara(toma: string, f: number, t: Tarjeta, E: number[], T: { t: Tarjeta; M: THREE.Matrix4; inv: THREE.Matrix4 }[], piezas: { m: THREE.Mesh; c: THREE.Vector3; r: number }[], cam: THREE.Camera): THREE.Vector3 | null {
    const c = this.carasDe.get(t.key);
    if (!c) return null;
    const pr = (x: number, y: number): [number, number] | null => {
      const w = E[3] * x + E[7] * y + E[15];
      return w > 0 ? [((E[0] * x + E[4] * y + E[12]) / w + 1) / 2, (1 - (E[1] * x + E[5] * y + E[13]) / w) / 2] : null;
    };
    const q = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => pr(c[0] + i * c[2], c[1] + j * c[3]));
    if (q.some((v) => !v)) return null;
    const xs = q.map((v) => v![0]);
    const ys = q.map((v) => v![1]);
    const caja: Cara['caja'] = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
    if (caja[2] < 0 || caja[0] > 1 || caja[3] < 0 || caja[1] > 1) return null;
    // ¿la tapa otro personaje? cinco puntos de la cara
    const yo = T.find((v) => v.t === t)!;
    const puntos = [[0, 0], [-0.55, 0.3], [0.55, 0.3], [0, -0.6], [0, 0.7]].map(([i, j]) => new THREE.Vector3(c[0] + i * c[2], c[1] + j * c[3], 0).applyMatrix4(yo.M));
    const dYo = cam.position.distanceTo(puntos[0]);
    let vistos = puntos.length;
    for (const P of puntos) {
      for (const o of T) {
        if (o.t === t || Math.hypot(o.t.x - cam.position.x, o.t.z - cam.position.z) > dYo) continue;
        const a = cam.position.clone().applyMatrix4(o.inv);
        const b = P.clone().applyMatrix4(o.inv);
        const k = a.z / (a.z - b.z);
        if (!(k > 0 && k < 1)) continue;
        const MW = ancho(o.t);
        const u = Math.round(((a.x + (b.x - a.x) * k) / SU + centro(o.t)) * ESC);
        const v = Math.round((OY - (a.y + (b.y - a.y) * k) / SU) * ESC);
        const mk = this.mascara(o.t);
        if (u >= 0 && u < MW && v >= 0 && v < MH && mk[v * MW + u]) {
          vistos--;
          break;
        }
      }
    }
    if (vistos < 2) return null;
    // ¿la tapa el decorado? un rayo de la cámara al centro de la cara, cada 4 cuadros y solo si la cara es grande
    if (caja[3] - caja[1] > 0.02) {
      const k = `${toma}|${t.key.split('|')[1]}|${T.indexOf(yo)}`;
      let e = this.tapada.get(k);
      if (!e || f - e.f >= 4 || f < e.f) {
        const dir = puntos[0].clone().sub(cam.position).normalize();
        this.rayo.set(cam.position, dir);
        this.rayo.near = 0.05;
        this.rayo.far = dYo - 0.05;
        const si = piezas.some((p) => {
          const h = p.c.clone().sub(cam.position);
          const al = h.dot(dir);
          if (al < -p.r || al > dYo + p.r || h.lengthSq() - al * al > p.r * p.r) return false;
          return !deja(p.m) && this.rayo.intersectObject(p.m, false).length > 0;
        });
        e = { f, si };
        this.tapada.set(k, e);
      }
      if (e.si) return null;
    }
    this.caras.push({ f, personaje: t.key.split('|')[1].split('#')[0], caja });
    return puntos[0];
  }

  /** caras lavadas por un resplandor que tienen delante, y saltos (alguien cruza el resplandor y cambia de color de golpe) */
  resumenLavados(cada: number) {
    const r: string[] = [];
    for (const [q, l] of this.lavados) {
      const p = l.reduce((a, b) => (b.k > a.k ? b : a));
      const s = l.slice(1).find((c, i) => c.f - l[i].f <= cada && Math.abs(c.k - l[i].k) > 0.07);
      if (s) r.push(`lavado ${q}: cambia de golpe en el cuadro ${s.f} (cruza un resplandor)`);
      else if (p.k > 0.3) r.push(`lavado ${q}: un resplandor delante de la cara, peor en ${p.f} (${Math.round(p.k * 100)} %)`);
    }
    return r;
  }

  /** una línea por cuadro: «cara f quien:x0,y0,x1,y1 …» (la lee choques.mjs y la guarda para subtitulos.py) */
  resumenCaras() {
    const G = new Map<number, string[]>();
    for (const c of this.caras) {
      const l = G.get(c.f) ?? [];
      l.push(`${c.personaje}:${c.caja.map((v) => v.toFixed(4)).join(',')}`);
      G.set(c.f, l);
    }
    return [...G].map(([f, l]) => `cara ${f} ${l.join(' ')}`);
  }

  private static tramos(fs: number[], cada: number) {
    const tr: [number, number][] = [];
    for (const f of fs) {
      const u = tr[tr.length - 1];
      if (u && f - u[1] <= cada) u[1] = f;
      else tr.push([f, f]);
    }
    return tr.map(([a, b]) => (a === b ? a : `${a}-${b}`)).join(', ');
  }

  /** quién sale cortado por la orilla y en qué cuadros (al entrar o salir corriendo es normal; hablando, no) */
  resumenRecortes(cada: number) {
    const G = new Map<string, Recorte[]>();
    for (const c of this.recortes) {
      const k = `${c.toma} ${c.personaje}`;
      const l = G.get(k);
      if (l) l.push(c);
      else G.set(k, [c]);
    }
    return [...G].map(([k, l]) => {
      const p = l.reduce((a, b) => (b.lado + b.arriba > a.lado + a.arriba ? b : a));
      return `cortado ${k}: cuadros ${Choques.tramos(l.map((c) => c.f), cada)} | peor en ${p.f}: ${Math.round(p.lado * 100)} % por el lado, ${Math.round(p.arriba * 100)} % por arriba`;
    });
  }

  /** dibujos que no caben en su lienzo y se ven cortados: hay que bajar o encoger lo que sobresale en toon.ts */
  resumenBordes(cada: number) {
    const G = new Map<string, (typeof this.bordes)[number][]>();
    for (const c of this.bordes) {
      const k = `${c.toma} ${c.personaje} por ${c.lado}`;
      const l = G.get(k);
      if (l) l.push(c);
      else G.set(k, [c]);
    }
    return [...G].map(([k, l]) => {
      const p = l.reduce((a, b) => (b.n > a.n ? b : a));
      return `lienzo ${k}: el dibujo no cabe y sale cortado, cuadros ${Choques.tramos(l.map((c) => c.f), cada)} | peor en ${p.f} (${p.n * 2} unidades)`;
    });
  }

  /** agrupa por toma, personaje y pieza: tramos de cuadros y el corte más grande */
  resumen(cada: number) {
    const G = new Map<string, Choque[]>();
    for (const c of this.lista) {
      const k = `${c.toma} ${c.personaje} × ${c.objeto}`;
      const l = G.get(k);
      if (l) l.push(c);
      else G.set(k, [c]);
    }
    return [...G].map(([k, l]) => {
      const p = l.reduce((a, b) => (b.cm > a.cm ? b : a));
      return `choque ${k}: cuadros ${Choques.tramos(l.map((c) => c.f), cada)} | peor ${p.cm.toFixed(0)} cm en ${p.f} a ${p.alto.toFixed(2)} m`;
    });
  }
}
