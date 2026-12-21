// «Nadie atraviesa nada» (petición del usuario, 21-12-2026): comprueba con la geometría real si alguna pieza 3D del
// decorado (la vara de un carro que gira, una mesa, una columna) corta a un personaje. Un personaje es una tarjeta plana
// que mira a la cámara: hay choque cuando un triángulo cruza el plano de la tarjeta por dentro de su silueta dibujada.
// Lo usa herramientas/choques.mjs a través de Motor.revisarChoques. No mira los objetos repetidos (InstancedMesh: hierba,
// hojas, piedrecitas) ni lo que va en la capa NOINK (halos, polvo, marcas de luz).
import * as THREE from 'three';
import { Pen } from './skill/toon';
import { SU } from './skill/troop';
import { NOINK } from './skill/ink';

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
const MW = 300;
const MH = 500;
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

export class Choques {
  readonly lista: Choque[] = [];
  readonly recortes: Recorte[] = [];
  private mascaras = new Map<string, Uint8Array>();
  private g: CanvasRenderingContext2D;
  private zs = new Float32Array(0);

  constructor() {
    const c = document.createElement('canvas');
    c.width = MW;
    c.height = MH;
    this.g = c.getContext('2d', { willReadFrequently: true })!;
  }

  private mascara(t: Tarjeta): Uint8Array {
    let m = this.mascaras.get(t.key);
    if (!m) {
      const g = this.g;
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.clearRect(0, 0, MW, MH);
      g.setTransform(ESC, 0, 0, ESC, 0, 0);
      t.draw(new Pen(g));
      const d = g.getImageData(0, 0, MW, MH).data;
      m = new Uint8Array(MW * MH);
      for (let i = 0; i < m.length; i++) m[i] = d[i * 4 + 3] > 128 ? 1 : 0;
      if (this.mascaras.size > 600) this.mascaras.clear();
      this.mascaras.set(t.key, m);
    }
    return m;
  }

  /** revisa un cuadro: mundo ya colocado y tarjetas en su sitio */
  mirar(toma: string, f: number, scene: THREE.Object3D, cam: THREE.Camera, tarjetas: Tarjeta[]) {
    scene.updateMatrixWorld();
    const piezas: { m: THREE.Mesh; c: THREE.Vector3; r: number }[] = [];
    const s = new THREE.Vector3();
    scene.traverseVisible((o) => {
      const m = o as THREE.Mesh;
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
        new THREE.Quaternion().setFromEuler(new THREE.Euler(0, Math.atan2(cam.position.x - t.x, cam.position.z - t.z), -t.roll, 'YXZ')),
        new THREE.Vector3((t.mirror ? -1 : 1) * ks, ks, 1),
      );
      return { t, ks, M, inv: M.clone().invert(), c: new THREE.Vector3(t.x, t.y + 0.95 * ks, t.z) };
    });
    for (const { t, ks, inv, c } of T) {
      const mk = this.mascara(t);
      const dentro = (x: number, y: number) => {
        const u = Math.round((x / SU + 300) * ESC);
        const v = Math.round((975 - y / SU) * ESC);
        return u >= 0 && u < MW && v >= 0 && v < MH && mk[v * MW + u] === 1;
      };
      // ¿sale cortado por la orilla del cuadro? (los pies fuera por abajo son un primer plano, no cuentan)
      const PV = new THREE.Matrix4().multiplyMatrices((cam as THREE.PerspectiveCamera).projectionMatrix, cam.matrixWorldInverse);
      const E = new THREE.Matrix4().multiplyMatrices(PV, T.find((q) => q.t === t)!.M).elements;
      const enCuadro = (x: number, y: number) => {
        const w = E[3] * x + E[7] * y + E[15];
        return w > 0 && Math.abs((E[0] * x + E[4] * y + E[12]) / w) <= 1 && Math.abs((E[1] * x + E[5] * y + E[13]) / w) <= 1;
      };
      let tot = 0;
      let lado = 0;
      let arriba = 0;
      for (let v = 0; v < MH; v += 6) {
        for (let u = 0; u < MW; u += 6) {
          if (!mk[v * MW + u]) continue;
          const x = (u / ESC - 300) * SU;
          const y = (975 - v / ESC) * SU;
          const w = E[3] * x + E[7] * y + E[15];
          if (w <= 0) continue;
          tot++;
          if (Math.abs((E[0] * x + E[4] * y + E[12]) / w) > 1) lado++;
          else if ((E[1] * x + E[5] * y + E[13]) / w > 1) arriba++;
        }
      }
      if (tot && (lado + arriba) / tot > 0.03) this.recortes.push({ toma, f, personaje: quien(t), lado: lado / tot, arriba: arriba / tot });
      const suma = new Map<string, { cm: number; y: number }>();
      for (const p of piezas) {
        if (p.c.distanceTo(c) > p.r + 1.15 * ks) continue;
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
        const AB = new THREE.Matrix4().multiplyMatrices(b.inv, a.M).elements;
        let px = 0;
        for (let v = 0; v < MH; v += 5) {
          for (let u = 0; u < MW; u += 5) {
            if (!ma[v * MW + u]) continue;
            const x = (u / ESC - 300) * SU;
            const y = (975 - v / ESC) * SU;
            if (y < PIES) continue;
            if (Math.abs(AB[2] * x + AB[6] * y + AB[14]) > 0.05) continue;
            const X = AB[0] * x + AB[4] * y + AB[12];
            const Y = AB[1] * x + AB[5] * y + AB[13];
            const U = Math.round((X / SU + 300) * ESC);
            const V = Math.round((975 - Y / SU) * ESC);
            if (U >= 0 && U < MW && V >= 0 && V < MH && mb[V * MW + U]) px++;
          }
        }
        if (px > 6) this.lista.push({ toma, f, personaje: quien(a.t), objeto: `personaje:${quien(b.t)}`, cm: px, alto: 1 });
      }
    }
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
