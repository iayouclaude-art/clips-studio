// Esculturas propias (public/esculturas/*.glb, hechas con herramientas/esculpir.py): la estatua que señala al sur, el
// león guardián… Las pequeñas o de un solo material llevan el color en cada vértice; las que se ven de cerca, en una imagen
// a su medida (<nombre>.jpg) con otra para el relieve (<nombre>_n.jpg). Se cargan antes del primer cuadro, como los modelos.
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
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
/** Tallas planas: el color no va en los vértices sino en una imagen sacada de la propia escultura (esculpir.py <figura>
 *  --hornear), nítida a cualquier distancia. x0, y0, w, h = trozo de la figura que cubre la imagen, en metros. Con `tabla`,
 *  la malla se cambia por un tablero liso a esa profundidad, con un respaldo algo más ancho que tapa las rendijas. */
const PLANAS: Record<string, { img: string; x0: number; y0: number; w: number; h: number; tabla?: number }> = {
  puerta: { img: 'puerta', x0: -1.2, y0: 0, w: 2.4, h: 5, tabla: 0.05 },
  puertal: { img: 'puerta', x0: -1.2, y0: 0, w: 2.4, h: 5, tabla: 0.05 },
  biombo: { img: 'biombo', x0: -3.06, y0: 0, w: 6.12, h: 3.54 },
  ventana: { img: 'ventana', x0: -0.715, y0: -0.715, w: 1.43, h: 1.43 },
};
const CACHE = new Map<string, THREE.BufferGeometry[]>();
const MATS = new Map<string, THREE.Material>();
const IMAGENES = new Map<string, THREE.Texture>();
async function imagen(n: string, color = true) {
  if (IMAGENES.has(n)) return;
  const t = await new THREE.TextureLoader().loadAsync(staticFile(`esculturas/${n}.jpg`));
  if (color) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  IMAGENES.set(n, t);
}

function tablero(w: number, h: number, z: number): THREE.BufferGeometry {
  const cara = new THREE.PlaneGeometry(w, h).translate(0, h / 2, z);
  const fondo = new THREE.BoxGeometry(w + 0.08, h, 0.05).translate(0, h / 2, z - 0.03);
  const uv = fondo.attributes.uv; // el respaldo coge todo él el rojo liso del marco
  for (let i = 0; i < uv.count; i++) uv.setXY(i, 0.03, 0.2);
  return mergeGeometries([cara, fondo])!;
}

export async function precargarEsculturas(lugares: string[]): Promise<void> {
  const faltan = [...new Set(lugares.flatMap((l) => DE[l] ?? []))].filter((n) => !CACHE.has(n));
  const loader = new GLTFLoader();
  await Promise.all(
    faltan.map(async (n) => {
      const P = PLANAS[n];
      if (P) await imagen(P.img);
      if (P?.tabla !== undefined) {
        CACHE.set(n, [tablero(P.w, P.h, P.tabla)]);
        return;
      }
      const g = await loader.loadAsync(staticFile(`esculturas/${n}.glb`));
      const L: THREE.BufferGeometry[] = [];
      g.scene.traverse((o) => (o as THREE.Mesh).isMesh && L.push((o as THREE.Mesh).geometry));
      if (P) {
        for (const q of L) {
          const pos = q.attributes.position;
          const uv = new Float32Array(pos.count * 2);
          for (let i = 0; i < pos.count; i++) {
            uv[i * 2] = (pos.getX(i) - P.x0) / P.w;
            uv[i * 2 + 1] = (pos.getY(i) - P.y0) / P.h;
          }
          q.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
        }
      } else if (L[0].hasAttribute('uv')) await Promise.all([imagen(n), imagen(n + '_n', false)]);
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
  const img = PLANAS[nombre]?.img ?? (IMAGENES.has(nombre) ? nombre : undefined);
  const relieve = IMAGENES.get(img + '_n');
  const k = `${o.brillo}|${o.pulido}|${o.luz}|${o.propia}|${img ?? ''}`;
  let m = MATS.get(k);
  if (!m) {
    m = twoTone(new THREE.MeshPhongMaterial({ ...(img ? { map: IMAGENES.get(img), ...(relieve ? { normalMap: relieve, normalMapType: THREE.ObjectSpaceNormalMap } : {}) } : { vertexColors: true }), specular: o.brillo ?? '#000000', shininess: o.pulido ?? 30 }));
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
