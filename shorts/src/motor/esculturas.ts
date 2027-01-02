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
  tubo: ['dovela', 'andenlosa', 'vagon', 'vagonab', 'interior', 'frontal', 'rondelu', 'rondelelm', 'rondelnext', 'bancotubo', 'lampara', 'marco', 'papelera', 'altavoz', 'relojest'],
  vestibulo: ['murohall', 'ventanal', 'suelohall', 'dovesc', 'caseta', 'torno', 'pala', 'maquina', 'altavoz', 'relojest', 'tambor', 'medbolso', 'medpuno', 'medspray', 'lampara', 'marco', 'papelera', 'bancotubo', 'rondelelm'],
  calleelm: ['marco', 'estacion', 'casas', 'acera', 'asfalto', 'murohall', 'suelohall', 'chimenea', 'marquesina', 'toldo', 'bus', 'cabina', 'buzon', 'farolalon', 'platano', 'papelera', 'rondelu', 'altavoz', 'torno', 'pala', 'lampara'],
  despacho: ['murodesp', 'murollaves', 'tarima', 'mesaof', 'equipo', 'altavozg', 'monitores', 'archivador', 'marco', 'altavoz', 'relojest'],
  escalera: ['peldano', 'balaustra', 'luzesc', 'dovesc', 'marco', 'altavoz'],
  viena: ['muroviena', 'parquet', 'arana', 'columnav', 'cortinav', 'sillav'],
  fiesta: ['murofiesta', 'ventanafiesta', 'tarima', 'alfombraf', 'sofa', 'boombox', 'bolaespejos', 'mesafiesta', 'globos', 'banderines', 'puertacasa', 'lampapie'],
  // --- vídeo del sumo
  estadio: ['dohyo', 'tejado', 'borla', 'cestasal', 'cubo', 'cojin', 'marcoret', 'tablero', 'ficha', 'calculadora', 'cancelado', 'trofeo'],
  torneo: ['kokugi', 'torre', 'tablero', 'ficha', 'sombrillaf', 'cerezo', 'farolp', 'coche', 'acera', 'hatillo'],
  sento: ['murofuji', 'suelobano', 'tina', 'cubeta', 'banqueta', 'farolp', 'shoji'],
  mates: ['muroliso', 'ventananoche', 'librero', 'pizarra', 'tarima', 'calculadora', 'pila', 'flexo', 'moneda'],
  vestuario: ['taquillas', 'shoji', 'tatami', 'farolp', 'banqueta', 'cojin', 'tarima'],
  aula: ['pizarrac', 'ventanac', 'pupitre', 'muroliso', 'tarima', 'lampara'],
  prensa: ['biombo', 'mesaprensa', 'micros', 'muroliso'],
  comisaria: ['muroliso', 'ventananoche', 'corcho', 'cajap', 'movilcerrado', 'flexo', 'archivador', 'tarima', 'pila'],
  movil: ['movil'],
  // --- vídeo del árbol de la selva
  jungla: ['roca', 'ceibal', 'copamini', 'copalejos', 'helechol', 'plataneral', 'palmal', 'matorrall', 'monsteral', 'ceiba', 'helecho', 'monstera', 'matorral', 'heliconia', 'tronco', 'arbolnav', 'panelnav', 'cajon', 'tapacajon', 'sensor', 'estrella', 'cartel'],
  selvaire: ['copalejos', 'copamini', 'tepuy', 'helico', 'aspas', 'estrella'],
  guerra: ['muroguerra', 'mapamural', 'mesaguerra', 'atril', 'telrojo', 'auricular', 'maletin', 'tapam', 'chancla', 'archivador', 'monitores', 'tarima', 'flexo'],
  agencia: ['muroagencia', 'sillahuevo', 'monsteral', 'sofa', 'lampapie', 'tarima', 'ventanafiesta'],
  rio: ['ceibal', 'copamini', 'plataneral', 'palmal', 'matorrall', 'canoa', 'cajon', 'rollo'],
  hogar: ['fachada', 'hojapuerta', 'palmal', 'plataneral', 'matorrall', 'heliconia', 'monsteral', 'copamini', 'banderines'],
  salida: ['fachada', 'hojapuerta', 'ceibal', 'copamini', 'palmal', 'plataneral', 'matorrall', 'helechol', 'heliconia', 'banderines'],
  // --- vídeo de la silla trampa del rey
  salonrey: ['murotapiz', 'ventanalr', 'marmolr', 'techor', 'peana', 'sillat', 'cepo', 'candado', 'tronon', 'leonplata', 'candelabro', 'flama', 'arana'],
  rayosx: ['murotapiz', 'ventanalr', 'marmolr', 'techor', 'peana', 'sillat', 'cepo', 'candado', 'tronon', 'leonplata', 'candelabro', 'flama', 'arana', 'deposito', 'tuberia', 'fuelle', 'bocina', 'placaw', 'placap', 'placaf', 'cojinp', 'esposas', 'pistola'],
  castillorey: ['castillod', 'pretil', 'topiario', 'copalejos', 'sueloc', 'murogruta', 'flama'],
  gruta: ['murogruta', 'sueloc', 'sillah', 'copon', 'barrilv', 'candelabro', 'flama', 'candado'],
  // --- vídeo de la roca que se mueve con un dedo
  treen: ['roque', 'plataforma', 'cabor', 'ovejar', 'gaviotar', 'farallon', 'cespedr', 'sendero', 'tojo', 'mechonr', 'florecr', 'penar', 'peldanor', 'casasg', 'puestor', 'cofrer', 'coronar', 'cartelr', 'cartelt', 'tapal', 'palancar', 'palor', 'lazor', 'motonr', 'motonrr', 'cabrestante', 'bancada', 'candador', 'arcor'],
  barco: ['cubiertar', 'bordar', 'timonr', 'canonr', 'mastilr', 'barrilv', 'tapal', 'morteror', 'cabor', 'farallon'],
  almirantazgo: ['muroalm', 'mesaalm', 'barquitor', 'globor', 'tarimam', 'techor'],
  pubtreen: ['muropub', 'barrar', 'chimeneap', 'cubiertar', 'marcor', 'flama'],
  callepueblo: ['casasg', 'empedrado', 'cespedr', 'plumar'],
  // --- vídeo del columpio que no se mueve
  columpio: ['empapelado', 'techoc', 'parquet', 'alfombrac', 'costadoc', 'cubiertar', 'gondolac', 'cuboc', 'pianov', 'cocheb', 'mesav', 'relojc', 'cajaf', 'butacav', 'alce', 'lamparac', 'macetac', 'ventanac2', 'aroc', 'caballetec', 'barrilv', 'farolluz'],
  paseomar: ['pabellonc', 'cuboc', 'cubiertar', 'costadoc', 'barandac', 'tiendasc', 'noriac', 'cestac', 'toldo', 'caseta', 'globos', 'banderines', 'sombrillaf', 'bancotubo', 'papelera', 'farolluz'],
  trenesc: ['trenbc', 'trenic', 'trenac', 'asientoc', 'andenc', 'relojest', 'bancotubo', 'papelera', 'andenlosa', 'lampara'],
  oktober: ['brujac', 'carpac', 'jarrag', 'mesac', 'noriac', 'cestac', 'empedrado', 'globos', 'banderines', 'barrilv', 'farolluz'],
  // --- vídeo del billete chivato
  burgerh: ['sueloh', 'azulejoh', 'puertah', 'hojah', 'mostradorh', 'cajareg', 'cajonreg', 'pinzab', 'rociador', 'cartelmarca', 'cocinah', 'menuh', 'mesah', 'hamburg', 'patatas', 'refresco'],
  rotterdam: ['fachadah', 'hojah', 'cartelmarca', 'casacubo', 'bicih', 'policianl', 'tiendasc', 'empedrado', 'farolalon'],
  poli19: ['tarima', 'muroliso', 'arbolnav', 'regalob', 'marcadorp', 'banderines', 'globos', 'archivador', 'hamburg', 'patatas', 'refresco'],
  bano19: ['suelobano', 'azulejoh', 'banerab'],
  codigo19: ['muroliso', 'tarima', 'hamburg'],
  tren20: ['paredz', 'asientoz', 'ventiz'],
  azotea20: ['acera', 'palomarz', 'tanquez', 'farol', 'pancz', 'montonz', 'copaz', 'cronoz', 'torresz', 'perlaz'],
  campo20: ['cespedr', 'sendero', 'arbustoz', 'camionz', 'rejaz'],
  cielo20: ['nubez', 'nubez2', 'flechaz'],
  anden20: ['marmolr', 'andenc', 'trenbala', 'vagonz', 'panelz', 'caracolz', 'bancotubo'],
  juzgado20: ['tarima', 'librero', 'muroliso', 'estradoz', 'marcor'],
  avion21: ['paredv', 'asientov', 'cortinav'],
  callejon21: ['callejr', 'maniquir', 'empedrado', 'cajap', 'papelera'],
  cielo21: ['avionr'],
  hotel21: ['rulog'],
  pelu21: ['secadorg', 'cascog', 'tocadorg', 'empapelado', 'macetac'],
  parque21: ['arbolo', 'hojasr', 'arcogp', 'jaulap', 'contadorg', 'mesaj', 'nidod', 'cespedr'],
  terminal21: ['pilart', 'avionr', 'mostradora', 'carritom'],
  aduana21: ['arcodet', 'mesaad', 'carritom'],
  dinero21: ['balanzab', 'brazob', 'platob', 'fajor', 'montonz', 'muroviena', 'columnav', 'techor', 'cortinav', 'marmolr'],
  celda21: ['murocel', 'rejac', 'calendr', 'sueloc'],
  museosilla: ['muromus', 'tarimam', 'marcor', 'poste', 'noseas', 'peanam', 'sillat', 'cepo', 'candado', 'lupa', 'techor'],
};
/** Tallas planas: el color no va en los vértices sino en una imagen sacada de la propia escultura (esculpir.py <figura>
 *  --hornear), nítida a cualquier distancia. x0, y0, w, h = trozo de la figura que cubre la imagen, en metros. Con `tabla`,
 *  la malla se cambia por un tablero liso a esa profundidad, con un respaldo algo más ancho que tapa las rendijas. */
/** Con `lamina` solo hay imagen: la forma (curva, recortada, repetida) se la da la escena con lamina() o recorte(). */
const PLANAS: Record<string, { img: string; x0: number; y0: number; w: number; h: number; tabla?: number; lamina?: boolean }> = {
  puerta: { img: 'puerta', x0: -1.2, y0: 0, w: 2.4, h: 5, tabla: 0.05 },
  puertal: { img: 'puerta', x0: -1.2, y0: 0, w: 2.4, h: 5, tabla: 0.05 },
  biombo: { img: 'biombo', x0: -3.06, y0: 0, w: 6.12, h: 3.54 },
  ventana: { img: 'ventana', x0: -0.715, y0: -0.715, w: 1.43, h: 1.43 },
  ...Object.fromEntries(
    (
      [
        ['dovela', 0, 0, 16.7598, 2.4], ['andenlosa', 0, 0, 3.6, 2.4], ['vagon', 0, 0, 5.6, 3.75], ['vagonab', 0, 0, 5.6, 3.75], ['interior', 0, 0, 3.6, 2.5],
        ['murohall', 0, 0, 2.4, 4.2], ['ventanal', 0, 0, 2.4, 4.2], ['suelohall', 0, 0, 2.4, 2.4], ['dovesc', 0, 0, 12.7863, 2.0],
        ['estacion', -4.8, 0, 9.6, 5.8], ['casas', 0, 0, 7.2, 8.4], ['acera', 0, 0, 2.4, 2.4], ['asfalto', 0, 0, 3.6, 3.6],
        ['murodesp', 0, 0, 2.4, 3.4], ['murollaves', 0, 0, 2.4, 3.4], ['tarima', 0, 0, 2.4, 2.4],
        ['muroviena', 0, 0, 3.2, 6.0], ['parquet', 0, 0, 1.2, 1.2], ['murofiesta', 0, 0, 2.4, 3.0], ['ventanafiesta', 0, 0, 2.4, 3.0], ['alfombraf', -1.52, -1.52, 3.04, 3.04],
        ['murofuji', 0, 0, 6.0, 3.5], ['suelobano', 0, 0, 2.4, 2.4], ['shoji', 0, 0, 3.6, 2.9], ['tatami', 0, 0, 1.8, 1.8], ['taquillas', 0, 0, 2.4, 2.4],
        ['librero', 0, 0, 2.4, 3.0], ['pizarra', 0, 0, 3.6, 2.0], ['pizarrac', 0, 0, 3.6, 2.0], ['muroliso', 0, 0, 2.4, 3.2], ['ventananoche', 0, 0, 2.4, 1.9],
        ['ventanac', 0, 0, 2.4, 3.2], ['corcho', 0, 0, 3.0, 1.9],
        ['muroguerra', 0, 0, 2.4, 3.6], ['mapamural', 0, 0, 3.4, 2.2], ['muroagencia', 0, 0, 4.8, 3.2],
        ['murotapiz', 0, 0, 3.2, 6.2], ['ventanalr', 0, 0, 3.2, 6.2], ['marmolr', 0, 0, 2.4, 2.4], ['techor', 0, 0, 3.2, 3.2], ['murogruta', 0, 0, 4, 4], ['sueloc', 0, 0, 2.4, 2.4], ['muromus', 0, 0, 3.2, 5.0], ['tarimam', 0, 0, 2.4, 2.4],
        ['casasg', 0, 0, 8, 5.6], ['empedrado', 0, 0, 3, 3], ['cespedr', 0, 0, 3, 3],
        ['empapelado', 0, 0, 2.5, 5], ['techoc', -2.5, -2.5, 5, 5], ['alfombrac', -1.82, -1.52, 3.64, 3.04], ['costadoc', 0, 0, 2.5, 2.5], ['tiendasc', 0, 0, 7.2, 5.4], ['trenic', 0, 0, 3, 2.4], ['andenc', 0, 0, 7.2, 4.4],
        ['azulejoh', 0, 0, 1.2, 3.6], ['sueloh', 0, 0, 1.2, 1.2],
        ['sendero', 0, 0, 3, 2.4], ['cubiertar', 0, 0, 3, 3], ['muroalm', 0, 0, 3.2, 4.62], ['muropub', 0, 0, 4, 3.04],
      ] as const
    ).map(([n, x0, y0, w, h]) => [n, { img: n, x0, y0, w, h, lamina: true }]),
  ),
};
const LONDRES = ['tubo', 'vestibulo', 'calleelm', 'despacho', 'escalera', 'viena', 'fiesta', 'estadio', 'torneo', 'sento', 'mates', 'vestuario', 'aula', 'prensa', 'comisaria', 'movil', 'jungla', 'selvaire', 'guerra', 'agencia', 'rio', 'hogar', 'salida', 'salonrey', 'rayosx', 'castillorey', 'gruta', 'museosilla', 'treen', 'barco', 'callepueblo', 'almirantazgo', 'pubtreen', 'columpio', 'paseomar', 'trenesc', 'oktober', 'burgerh', 'rotterdam', 'poli19', 'bano19', 'codigo19', 'tren20', 'azotea20', 'campo20', 'cielo20', 'anden20', 'juzgado20', 'avion21', 'callejon21', 'cielo21', 'hotel21', 'pelu21', 'parque21', 'terminal21', 'aduana21', 'dinero21', 'celda21'];
const CACHE = new Map<string, THREE.BufferGeometry[]>();
const MATS = new Map<string, THREE.Material>();
const IMAGENES = new Map<string, THREE.Texture>();
async function imagen(n: string, color = true) {
  if (IMAGENES.has(n)) return;
  const t = await new THREE.TextureLoader().loadAsync(staticFile(`esculturas/${n}.jpg`));
  if (color) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  t.wrapS = t.wrapT = THREE.RepeatWrapping; // las tallas que se repiten (túnel, muros, suelos)
  IMAGENES.set(n, t);
}

function tablero(w: number, h: number, z: number): THREE.BufferGeometry {
  const cara = new THREE.PlaneGeometry(w, h).translate(0, h / 2, z);
  const fondo = new THREE.BoxGeometry(w + 0.08, h, 0.05).translate(0, h / 2, z - 0.03);
  const uv = fondo.attributes.uv; // el respaldo coge todo él el rojo liso del marco
  for (let i = 0; i < uv.count; i++) uv.setXY(i, 0.03, 0.2);
  return mergeGeometries([cara, fondo])!;
}

/** letra a mano de las pintadas y rótulos de los sitios de Londres (public/fuentes, licencias libres) */
let LETRAS: Promise<unknown> | null = null;
const letras = () =>
  (LETRAS ??= Promise.all(
    (
      [
        ['Rotulador', 'PermanentMarker'],
        ['Cabina', 'Cabin-Bold'],
        ['Marquesina', 'Limelight'],
        ['Pincel', 'YujiBoku'],
      ] as const
    ).map(async ([n, f]) => {
      const c = new FontFace(n, `url(${staticFile(`fuentes/${f}.ttf`)})`);
      await c.load();
      (document.fonts as unknown as { add(f: FontFace): void }).add(c);
    }),
  ));

export async function precargarEsculturas(lugares: string[]): Promise<void> {
  if (lugares.some((l) => LONDRES.includes(l))) await letras();
  const faltan = [...new Set(lugares.flatMap((l) => DE[l] ?? []))].filter((n) => !CACHE.has(n));
  const loader = new GLTFLoader();
  await Promise.all(
    faltan.map(async (n) => {
      const P = PLANAS[n];
      if (P) await imagen(P.img);
      if (P?.lamina) {
        CACHE.set(n, []);
        return;
      }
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
  /** color que multiplica al suyo (la misma talla en otro tono) */
  tinte?: string;
  dosCaras?: boolean;
  /** hojas pintadas encima (copas vistas de lejos): dibujo repetido, metros que mide, y cuánto se nota (0-1) */
  hojas?: { t: THREE.Texture; mide: number; fuerza?: number };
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

/** material de dos tonos de una escultura (img = su imagen de color; sin ella, el color va en los vértices) */
function materialDe(img: string | undefined, o: OpcEscultura): THREE.Material {
  const relieve = IMAGENES.get(img + '_n');
  const k = `${o.brillo}|${o.pulido}|${o.luz}|${o.propia}|${o.tinte ?? ''}|${o.dosCaras ?? ''}|${img ?? ''}|${o.hojas ? `${o.hojas.mide}_${o.hojas.fuerza ?? 1}` : ''}`;
  let m = MATS.get(k);
  if (!m) {
    m = twoTone(new THREE.MeshPhongMaterial({ ...(img ? { map: IMAGENES.get(img), ...(relieve ? { normalMap: relieve, normalMapType: THREE.ObjectSpaceNormalMap } : {}) } : { vertexColors: true }), color: o.tinte ?? '#ffffff', specular: o.brillo ?? '#000000', shininess: o.pulido ?? 30, side: o.dosCaras ? THREE.DoubleSide : THREE.FrontSide }));
    // sombra más clara y con el borde más suave que el resto del mundo: el volumen ya va pintado en los vértices
    const base = m.onBeforeCompile;
    m.onBeforeCompile = function (this: THREE.Material, sh, r) {
      base.call(this, sh, r);
      const a = 'float sunTerm = sunVis * smoothstep( 0.0, uTerm, ndl );';
      if (!sh.fragmentShader.includes(a)) throw new Error('esculturas.ts: cambió twoTone');
      sh.fragmentShader = sh.fragmentShader.replace(a, `float sunTerm = mix( sunVis * smoothstep( 0.0, uTerm * 2.6, ndl ), 1.0, ${(o.luz ?? 0).toFixed(3)} );`);
      if (o.hojas) {
        // se proyecta por los tres lados en metros del mundo: todas las copas llevan hojas del mismo tamaño
        sh.uniforms.tHojas = { value: o.hojas.t };
        sh.vertexShader = 'varying vec3 vHp, vHn;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
          #ifdef USE_INSTANCING
            vHp = ( instanceMatrix * vec4( position, 1.0 ) ).xyz; vHn = mat3( instanceMatrix ) * normal;
          #else
            vHp = ( modelMatrix * vec4( position, 1.0 ) ).xyz; vHn = mat3( modelMatrix ) * normal;
          #endif`);
        sh.fragmentShader = 'uniform sampler2D tHojas;\nvarying vec3 vHp, vHn;\n' + sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
          vec3 hW = pow( abs( normalize( vHn ) ), vec3( 5.0 ) ); hW /= hW.x + hW.y + hW.z;
          vec3 hQ = vHp / ${o.hojas.mide.toFixed(3)};
          vec3 hC = texture2D( tHojas, hQ.zy ).rgb * hW.x + texture2D( tHojas, hQ.xz ).rgb * hW.y + texture2D( tHojas, hQ.xy ).rgb * hW.z;
          diffuseColor.rgb *= mix( vec3( 1.0 ), hC * 2.3, ${(o.hojas.fuerza ?? 1).toFixed(3)} );`);
      }
      if (o.propia) sh.fragmentShader = sh.fragmentShader.replace('#include <opaque_fragment>', `outgoingLight += diffuseColor.rgb * ${o.propia.toFixed(3)};\n#include <opaque_fragment>`);
    };
    m.customProgramCacheKey = () => `escultura_${(o.luz ?? 0).toFixed(3)}_${(o.propia ?? 0).toFixed(3)}_${o.hojas ? `${o.hojas.mide}_${o.hojas.fuerza ?? 1}` : ''}`;
    MATS.set(k, m);
  }
  return m;
}

/** la imagen de una talla plana, para suelos repetidos (kit.suelo) */
export const imagenDe = (nombre: string): THREE.Texture => {
  const t = IMAGENES.get(PLANAS[nombre]?.img ?? nombre);
  if (!t) throw new Error(`talla sin precargar: ${nombre} (añádela a DE en esculturas.ts)`);
  return t;
};

const chapa = (R: THREE.Object3D, nombre: string, geo: THREE.BufferGeometry, o: OpcEscultura) => {
  imagenDe(nombre);
  const m = new THREE.Mesh(geo, materialDe(PLANAS[nombre].img, o));
  m.name = nombre;
  m.castShadow = o.sombra === true; // bóvedas, muros y suelos no dan sombra: el sol de la escena entra desde fuera
  m.receiveShadow = true;
  m.userData.tintaSuave = 0.8;
  R.add(m);
  return m;
};

/** Talla plana puesta sobre una superficie cualquiera: (u, v) en metros de la figura → punto del mundo. La cara buena mira
 *  hacia du × dv. Si u o v se salen de la figura, se repite (túneles, trenes, suelos). */
export function lamina(R: THREE.Object3D, nombre: string, u: [number, number], v: [number, number], nu: number, nv: number, f: (u: number, v: number) => [number, number, number], o: OpcEscultura = { luz: 0.5 }) {
  const P = PLANAS[nombre];
  const pos: number[] = [];
  const uv: number[] = [];
  const idx: number[] = [];
  for (let j = 0; j <= nv; j++)
    for (let i = 0; i <= nu; i++) {
      const a = u[0] + ((u[1] - u[0]) * i) / nu;
      const b = v[0] + ((v[1] - v[0]) * j) / nv;
      pos.push(...f(a, b));
      uv.push((a - P.x0) / P.w, (b - P.y0) / P.h);
      if (i < nu && j < nv) {
        const q = j * (nu + 1) + i;
        idx.push(q, q + 1, q + nu + 2, q, q + nu + 2, q + nu + 1);
      }
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return chapa(R, nombre, g, o);
}

/** Talla plana recortada con una forma (muros con huecos de verdad); la forma va en metros de la figura y puede repetirla */
export function recorte(R: THREE.Object3D, nombre: string, forma: THREE.Shape, o: OpcEscultura = { luz: 0.5 }) {
  const P = PLANAS[nombre];
  const g = new THREE.ShapeGeometry(forma, 24);
  const pos = g.attributes.position;
  const uv = g.attributes.uv;
  for (let i = 0; i < pos.count; i++) uv.setXY(i, (pos.getX(i) - P.x0) / P.w, (pos.getY(i) - P.y0) / P.h);
  return chapa(R, nombre, g, o);
}

/** la escultura con el sombreado de dos tonos y un brillo de metal o de piedra pulida */
export function escultura(nombre: string, o: OpcEscultura = {}): THREE.Group {
  const L = CACHE.get(nombre);
  if (!L?.length) throw new Error(`escultura sin precargar: ${nombre} (añádela a DE en esculturas.ts)`);
  const m = materialDe(PLANAS[nombre]?.img ?? (IMAGENES.has(nombre) ? nombre : undefined), o);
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
/** muchas copias de una escultura (peldaños): una InstancedMesh por pieza */
export function esculturas(R: THREE.Object3D, nombre: string, n: number, o: OpcEscultura = {}): THREE.InstancedMesh[] {
  const L = CACHE.get(nombre);
  if (!L?.length) throw new Error(`escultura sin precargar: ${nombre} (añádela a DE en esculturas.ts)`);
  const m = materialDe(PLANAS[nombre]?.img ?? (IMAGENES.has(nombre) ? nombre : undefined), o);
  return L.map((g) => {
    const q = new THREE.InstancedMesh(g, m, n);
    q.castShadow = o.sombra !== false;
    q.receiveShadow = true;
    q.frustumCulled = false;
    q.userData.tintaSuave = 0.8;
    R.add(q);
    return q;
  });
}
