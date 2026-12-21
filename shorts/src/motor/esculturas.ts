// Esculturas propias (public/esculturas/*.glb, hechas con herramientas/esculpir.py): la estatua que señala al sur y el
// león guardián. Llevan el color pintado en cada vértice y se cargan antes del primer cuadro, como los modelos.
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { staticFile } from 'remotion';
import { twoTone } from './skill/shade';

const DE: Record<string, string[]> = {
  patio: [
    'estatua', 'leon', 'pino', 'pico', 'terraza', 'roca', 'mata', 'pilar', 'mensula', 'puerta', 'puertal', 'escalera', 'baranda', 'farol', 'farolluz', 'ding', 'chiwen',
    'carro', 'carroab', 'rueda', 'engO22', 'engC14', 'cerezo', 'loto', 'linterna', 'ventana', 'aro', 'flecha', 'postem',
  ],
  corte: ['trono', 'columna', 'biombo', 'brasero', 'llama', 'farolluz', 'puerta', 'puertal'],
  taller: ['estatua', 'carroab', 'rueda', 'engO22', 'engC14', 'engM20', 'engM16', 'engM11', 'banco', 'estante', 'farolluz', 'postem'],
};
const CACHE = new Map<string, THREE.BufferGeometry[]>();
const MATS = new Map<string, THREE.Material>();

export async function precargarEsculturas(lugares: string[]): Promise<void> {
  const faltan = [...new Set(lugares.flatMap((l) => DE[l] ?? []))].filter((n) => !CACHE.has(n));
  const loader = new GLTFLoader();
  await Promise.all(
    faltan.map(async (n) => {
      const g = await loader.loadAsync(staticFile(`esculturas/${n}.glb`));
      const L: THREE.BufferGeometry[] = [];
      g.scene.traverse((o) => (o as THREE.Mesh).isMesh && L.push((o as THREE.Mesh).geometry));
      CACHE.set(n, L);
    }),
  );
}

export interface OpcEscultura {
  /** color del brillo de metal o piedra pulida, y lo cerrado que es */
  brillo?: string;
  pulido?: number;
  /** 0-1: cuánto se libra de la sombra, para que no se apague a contraluz */
  luz?: number;
  /** luz que da ella misma (faroles, fuego, lo que tiene que verse de noche) */
  propia?: number;
  /** false: no echa sombra (celosías, lo que cuelga del alero) */
  sombra?: boolean;
}
/** escultura ya colocada: posición, tamaño y giro */
export function ponerEscultura(R: THREE.Object3D, nombre: string, x: number, y: number, z: number, k = 1, yaw = 0, o: OpcEscultura = { luz: 0.35 }) {
  const g = escultura(nombre, o);
  g.position.set(x, y, z);
  g.scale.setScalar(k);
  g.rotation.y = yaw;
  R.add(g);
  return g;
}

/** la escultura con el sombreado de dos tonos y un brillo de metal o de piedra pulida */
export function escultura(nombre: string, o: OpcEscultura = {}): THREE.Group {
  const L = CACHE.get(nombre);
  if (!L) throw new Error(`escultura sin precargar: ${nombre} (añádela a DE en esculturas.ts)`);
  const k = `${o.brillo}|${o.pulido}|${o.luz}|${o.propia}`;
  let m = MATS.get(k);
  if (!m) {
    m = twoTone(new THREE.MeshPhongMaterial({ vertexColors: true, specular: o.brillo ?? '#000000', shininess: o.pulido ?? 30 }));
    // sombra más clara y con el borde más suave que el resto del mundo: el volumen ya va pintado en los vértices
    const base = m.onBeforeCompile;
    m.onBeforeCompile = function (this: THREE.Material, sh, r) {
      base.call(this, sh, r);
      const a = 'float sunTerm = sunVis * smoothstep( 0.0, uTerm, ndl );';
      if (!sh.fragmentShader.includes(a)) throw new Error('esculturas.ts: cambió twoTone');
      sh.fragmentShader = sh.fragmentShader.replace(a, `float sunTerm = mix( sunVis * smoothstep( 0.0, uTerm * 2.6, ndl ), 1.0, ${(o.luz ?? 0).toFixed(3)} );`);
      if (o.propia) sh.fragmentShader = sh.fragmentShader.replace('#include <opaque_fragment>', `outgoingLight += diffuseColor.rgb * ${o.propia.toFixed(3)};\n#include <opaque_fragment>`);
    };
    m.customProgramCacheKey = () => `escultura_${(o.luz ?? 0).toFixed(3)}_${(o.propia ?? 0).toFixed(3)}`;
    MATS.set(k, m);
  }
  const G = new THREE.Group();
  G.name = nombre;
  for (const g of L) {
    const q = new THREE.Mesh(g, m);
    q.castShadow = o.sombra !== false;
    q.receiveShadow = true;
    q.userData.tintaSuave = 0.8;
    G.add(q);
  }
  return G;
}
