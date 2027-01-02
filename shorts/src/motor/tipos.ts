// Modelo de un short: todo lo que el motor necesita para dibujar cualquier cuadro (es una función pura del proyecto y
// del número de cuadro, como story.ts + world.ts de la skill). El generador (src/generador) lo escribe solo a partir
// de una idea; la app lo guarda como JSON y el render de PC (pc/) lee el mismo archivo.
import type { Build, Expr, Outfit } from './skill/toon';
import type { Rasgos } from './reparto';
import type { Sumo } from './skill/sumo';
import type { SumoToma } from './sumo';

export type V3 = [number, number, number];

export type Lugar = 'pueblo' | 'campo' | 'bosque' | 'playa' | 'casa' | 'ciudad' | 'desierto' | 'montana' | 'espacio' | 'castillo' | 'paris' | 'salon' | 'estacion' | 'carcel' | 'medieval' | 'sala' | 'ermita' | 'isla' | 'bahia' | 'sanfran' | 'muellesf' | 'turco' | 'ceca' | 'pizza' | 'hoy' | 'mapas' | 'agloe' | 'museo' | 'buhardilla' | 'anden' | 'metro' | 'cabina' | 'portal' | 'frente' | 'rin' | 'selva' | 'libreria' | 'patio' | 'corte' | 'taller' | 'tubo' | 'vestibulo' | 'calleelm' | 'despacho' | 'escalera' | 'viena' | 'fiesta' | 'estadio' | 'torneo' | 'sento' | 'mates' | 'vestuario' | 'aula' | 'prensa' | 'comisaria' | 'movil' | 'jungla' | 'selvaire' | 'guerra' | 'agencia' | 'rio' | 'hogar' | 'salida' | 'salonrey' | 'rayosx' | 'castillorey' | 'gruta' | 'museosilla' | 'treen' | 'barco' | 'callepueblo' | 'almirantazgo' | 'pubtreen' | 'columpio' | 'paseomar' | 'trenesc' | 'oktober' | 'burgerh' | 'rotterdam' | 'poli19' | 'bano19' | 'codigo19' | 'tren20' | 'azotea20' | 'campo20' | 'cielo20' | 'anden20' | 'juzgado20'
  | 'avion21' | 'callejon21' | 'cielo21' | 'hotel21' | 'pelu21' | 'parque21' | 'terminal21' | 'aduana21' | 'dinero21' | 'celda21';
export type Hora = 'dia' | 'atardecer' | 'noche';
export type Clima = 'despejado' | 'lluvia' | 'nieve' | 'niebla';

export type Accion =
  | 'quieto'
  | 'hablar'
  | 'caminar'
  | 'correr'
  | 'saltar'
  | 'sentado'
  | 'sentado_cruzar'
  | 'sentado_musica' // con cascos: cabeza y cuerpo siguen el compás (`paso` = segundos por negra, 0.44)
  /** sentado (en el suelo o en un asiento) con los dos brazos en alto: «¡ganamos!» desde el suelo */
  | 'sentado_viva'
  /** se huele el sobaco; se frota con el cepillo */
  | 'oler'
  | 'frotar'
  | 'celebrar'
  | 'saludar'
  | 'senalar'
  | 'pensar'
  | 'encogerse'
  | 'asustarse'
  | 'caer'
  | 'tumbado'
  | 'pelear'
  | 'bailar'
  | 'llorar'
  | 'corro'
  /** índice en alto (afirma u ordena), palma de «¡basta!» y brazos cruzados: caben en un primer plano, «senalar» no */
  | 'dedo'
  /** dos dedos en alto, en uve: «¡dos veces!» */
  | 'dos'
  | 'alto'
  | 'cruzar'
  /** vídeo de Mozart: tocar el violín, taparse los oídos (quieto, andando o corriendo), cantar ópera, flotar y dar mazazos */
  | 'violin'
  | 'orejas'
  | 'irse'
  | 'huir'
  | 'opera'
  | 'flotar'
  | 'mazo'
  /** vídeo del sumo: teclear deprisa, reírse a carcajadas agarrándose la barriga, comer palomitas, hacer fotos, dar aire */
  | 'teclear'
  | 'carcajada'
  | 'comer'
  | 'foto'
  | 'abanicar'
  /** algo pesadísimo sujeto en alto con los dos brazos (la copa); con `paso` > 0, da pasitos y le tiembla todo */
  | 'alzar'
  /** vídeo de la roca: empujar algo con la mano (o las dos) puesta en los puntos de `manos`; la que no se da va a la cadera.
   *  Con `paso` > 0, empuja con todo el cuerpo: pasitos y temblor */
  | 'empujar'
  /** un puño en alto a un lado, quieto: lleva un palo (parasol, bandera) */
  | 'sostener'
  /** vídeo de la selva: colgado de una cuerda, de puntillas, cortar un cable con pulso, alcanzar algo con mucho cuidado, mirar
   *  con prismáticos, hablar por teléfono, «¡ta-chán!», manos en las caderas, saludo militar, y a dos en una tarjeta ancha
   *  (`con`): abrazarse y llevar a alguien de la oreja */
  | 'colgar'
  | 'puntillas'
  | 'cortar'
  | 'alcanzar'
  | 'mirar'
  | 'telefono'
  | 'presentar'
  | 'jarras'
  | 'firmes'
  | 'abrazar'
  | 'tirar_oreja'
  /** vídeo de la silla trampa: sentado y atrapado (las manos, en los puntos de `manos`, empujan los hierros mientras patalea),
   *  taparse la nariz dándose aire, palmada en la rodilla de la risa, reverencia y ofrecer asiento con el brazo */
  | 'atrapado'
  | 'nariz'
  | 'palmada'
  | 'reverencia'
  | 'ofrecer'
  /** vídeo del columpio: sale dando tumbos, con los brazos buscando dónde agarrarse (con `ruta`, anda) */
  | 'mareado';

export type Globo = 'ninguno' | 'exclamacion' | 'interrogacion' | 'corazon' | 'enfado' | 'idea' | 'sudor' | 'zzz' | 'musica' | 'puntos';

export interface Personaje {
  id: string;
  nombre: string;
  /** vestuario de la skill (toon.ts): el mismo en todas las tomas */
  outfit: Outfit;
  build: Build;
  /** descripción corta para la ficha («soldado», «gata astronauta»…) */
  papel: string;
  /** rasgos en palabras sencillas (para editar la ficha); el vestuario sale de aquí */
  rasgos?: Rasgos;
  /** luchador de sumo: colores de la faja y señas; se dibuja con skill/sumo.ts en vez del cuerpo de siempre */
  sumo?: Sumo;
}

export interface ActorToma {
  personaje: string;
  /** posición en el suelo (m); la cámara se planifica alrededor de esta zona */
  x: number;
  z: number;
  /** si camina o corre: hasta dónde llega al final de la toma */
  hastaX?: number;
  hastaZ?: number;
  /** altura del suelo al final del camino (escaleras mecánicas); empieza en `alzado` */
  hastaAlzado?: number;
  accion: Accion;
  expr: Expr;
  /** hacia dónde mira en pantalla: -1 izquierda, 0 de frente, 1 derecha */
  mira: -1 | 0 | 1;
  globo?: Globo;
  /** cuadro (absoluto) en que aparece el globo */
  globoF?: number;
  /** la boca se mueve con la voz cuando dice una frase entre comillas */
  habla?: { a: number; b: number }[];
  /** tamaño de la tarjeta (1 = normal; p. ej. 0.55 para alguien apretujado dentro de una caja) */
  escala?: number;
  /** cuánto se eleva sobre el suelo (m), p. ej. sentado sobre algo */
  alzado?: number;
  /** 'sentado' en un banco o encima de algo: altura (m) del asiento sobre las suelas; las piernas caen por delante */
  asiento?: number;
  /** hacia qué lado de la pantalla queda la cabeza al caer (−1 izquierda, 1 derecha), si no es hacia el centro */
  caeA?: -1 | 1;
  /** cuadro (absoluto) desde el que se le ve; antes no está en la escena (p. ej. alguien que asoma por detrás) */
  desde?: number;
  /** cuadro (absoluto) desde el que ya no se le ve (p. ej. el que estaba quieto y lo releva otro igual que se va andando) */
  hasta?: number;
  /** cambios de cara y gesto dentro de la toma, en su palabra (como la referencia: la cara cambia de golpe 2–4 veces
   *  por frase, ojos que se abren, cejas, boca). Cuadros absolutos; la posición no cambia. */
  /** cuadro en que empieza el reloj del gesto base (puede ser anterior a la toma: así un golpe que se repite cae justo en su palabra) */
  accionDesde?: number;
  cambios?: { f: number; expr?: Expr; accion?: Accion; mira?: -1 | 0 | 1; lleva?: Lleva; ropa?: Partial<Outfit> }[];
  /** corte de 1670: ráfaga en el pelo y las plumas (-1..1) y calzones mojados (0..1), por llaves (cuadros absolutos, recto entre dos) */
  corte?: { f: number; viento?: number; mojado?: number }[];
  /** va montado en el columpio de la toma (`gira.vaiven`): se balancea con él */
  subido?: boolean;
  /** (pinzones) va pegado a otro personaje de la toma, que tiene que estar ANTES en la lista: `dx`/`dy` en metros de quien lo lleva a escala 1,
   *  desde el centro de los pies (derecha de la pantalla y arriba); sigue su balanceo, su tamaño y su camino. `d` = cuánto por delante (0,05) */
  pegado?: { a: string; dx: number; dy: number; d?: number };
  /** plano z (m) al que se trae su tarjeta SIN que cambie de sitio ni de tamaño en la imagen (se acerca y se encoge a la vez). Para quien va de
   *  frente en un banco hondo, como el del columpio: en medio del banco, el asiento le tapaba las piernas y el respaldo le cortaba el brazo.
   *  Solo con la cámara de frente (mirando hacia −z) */
  delante?: number;
  /** sentado en alto (`asiento`): cuánto se ha levantado ya (0 sentado … 1 de pie), por llaves */
  levanta?: { f: number; k: number }[];
  /** gira alrededor de un punto (montado en un carro que da vueltas, empujándolo, o de la mano en corro): centro y
   *  radio (m) y ángulo en rad (x = cx + r·cos, z = cz + r·sen). Con `a1`, de a0 a a1 durante la toma; con `w`,
   *  a0 + w·segundos del vídeo (para ir a la par de un objeto del mundo que gira con el tiempo) */
  orbita?: { cx: number; cz: number; r: number; a0: number; a1?: number; w?: number };
  /** velocidad de los pasos en 'corro' (1 = andar tranquilo) */
  paso?: number;
  /** brota de un punto (el fantasma que sale del altavoz): desde `desde`, en `d` cuadros pasa del punto a su sitio y
   *  crece de `k0` (0.12) a su tamaño con un pequeño rebote */
  brota?: { x: number; y: number; z: number; d: number; k0?: number };
  /** camino por llaves (cuadros absolutos): sitio y altura en cada una; entre dos llaves va suave, o recto con `recto`.
   *  Para quien va subido en algo que se mueve (un pedestal que baja) o vuela de un sitio a otro. Manda sobre x, z y alzado */
  ruta?: { f: number; x: number; z: number; alzado: number; recto?: boolean }[];
  /** ropa cambiada en esta toma (colores y piezas de Outfit): los figurantes no salen como copias del mismo personaje */
  ropa?: Partial<Outfit>;
  /** semilla propia (forma de la cabeza, parpadeo y reloj): dos copias con la misma semilla parpadeaban a la vez */
  semilla?: number;
  /** fuerza del resplandor de un fantasma (1 = normal, 0 = sin él) */
  aura?: number;
  /** cómo se reparte el camino al moverse: 'frena' llega y se queda (fracción de la toma en que ya ha llegado) */
  llega?: number;
  /** luchador de sumo: qué hace (agarrado al otro, volando, dándose la mano…) y sus llaves de postura */
  sumo?: SumoToma;
  /** objeto en las manos: un cuadro delante del pecho o escondido bajo la ropa ('nada' lo suelta en un cambio) */
  lleva?: Lleva;
  /** acción 'alzar': puntos del mundo (m) donde van las manos, por llaves (cuadros absolutos, recto entre dos): `l` es la que
   *  queda a la izquierda de la pantalla. Se llevan al dibujo por el rayo de la cámara: coinciden siempre con lo que sujetan */
  manos?: { f: number; l?: V3; r?: V3 }[];
  /** 'abrazar' y 'tirar_oreja': el otro de la pareja (queda a la derecha de la pantalla), su cara, su boca y su tamaño */
  con?: string;
  conExpr?: Expr;
  conCambios?: { f: number; expr?: Expr }[];
  conHabla?: { a: number; b: number }[];
  conEscala?: number;
}

export type Lleva = 'nada' | 'cuadro' | 'cuadro_oculto' | 'carta' | 'fusil_mano' | 'bolso' | 'panuelo' | 'spray' | 'impertinentes' | 'batuta' | 'gunbai' | 'palomitas' | 'abanico' | 'movil' | 'lupa' | 'camara'
  | 'abanicoc' | 'cetro' | 'llavin' | 'copa'
  | 'helado' | 'jarra' | 'bocadillo' | 'libreta' | 'baston' | 'entrada' | 'jengibre' | 'pretzel' | 'canotierm'
  | 'billete10' | 'fajo' | 'sacob' | 'burger' | 'bandejab' | 'cepillob' | 'lamparauv' | 'mandob'
  | 'alicates' | 'prismaticos' | 'telefono' | 'cafe' | 'album' | 'chancla' | 'bola' | 'estrellita' | 'linterna' | 'sombrero' | 'foto' | 'globito';

/** Giro alrededor de un eje, por llaves (cuadros absolutos): `a` en grados y `v` en grados por cuadro al pasar por la llave (si no
 *  se da, la que piden las vecinas; 0 en las puntas). Entre dos llaves va suave (Hermite) y fuera sigue con su `v` */
export interface ClaveGiro {
  f: number;
  a: number;
  v?: number;
}
/** El columpio que no se mueve (27-12-2026): la sala del lugar (Mundo.girar) da vueltas alrededor de un eje paralelo a z que pasa por
 *  `eje`. Si la cámara gira lo mismo que la sala, la sala parece quieta y son los del columpio los que se ponen boca abajo: es la
 *  ilusión de verdad de aquella atracción */
export interface Gira {
  /** de qué cuadro a cuál no se ve la sala (algo la tapa entera): ahí no hacen falta pasadas de desenfoque por su giro */
  oculta?: [number, number];
  eje: [number, number];
  /** ángulo de la sala */
  sala: ClaveGiro[];
  /** ángulo de la cámara: da la vuelta con el eje, sitio y mirada incluidos */
  cam?: ClaveGiro[];
  /** la cámara gira sobre sí misma, sin moverse del sitio: una cara sigue en el centro y se pone boca abajo */
  tumba?: boolean;
  /** vaivén de verdad del columpio y de los que van en él (`subido`) */
  vaiven?: ClaveGiro[];
}

/** Llave de cámara, igual que en story.ts de la skill: glide = deslizamiento suave (smootherstep) */
export interface ClaveCam {
  f: number;
  pos: V3;
  look: V3;
  fov: number;
  glide?: boolean;
  /** curva del tramo que llega a esta llave: 'salida' arranca rápido y frena suave (~8–10 cuadros), como la
   *  referencia; sin curva y sin glide = velocidad constante (acercamiento lento que nunca se detiene) */
  curva?: 'salida';
  /** cámara holandesa: giro sobre su eje en grados (+ = horario), se interpola entre llaves como pos y look */
  giro?: number;
}

/** Un paso del contenido de un gráfico: empieza en su cuadro (absoluto) y dura hasta el siguiente paso */
export interface PasoGrafico {
  f: number;
  /** texto grande: titular, palabra de la pantalla, nombre en el mapa, letras del cartel */
  texto?: string;
  /** línea pequeña debajo */
  sub?: string;
  /** sello que cae de golpe encima (COPIED!, FAKE, APPROVED…) */
  sello?: string;
  /** color del texto (pantalla) o del sello */
  color?: string;
  /** tacha el texto con una raya roja que se dibuja en 6 cuadros */
  tachar?: boolean;
}

/** Plano detalle (inserto) de un objeto con texto, como las pantallas, móviles y radares de la referencia: dentro de
 *  la toma, la imagen corta a un primer plano del objeto, el contenido cambia con la voz y se vuelve a la escena. */
export interface Inserto {
  /** cuadros absolutos [a, b) dentro de la toma (lejos de sus fundidos) */
  a: number;
  b: number;
  tipo: 'papel' | 'mapa' | 'periodico' | 'telegrama' | 'pantalla' | 'cartel';
  /** rótulo fijo: cabecera del periódico, título del mapa o del documento */
  titulo?: string;
  pasos: PasoGrafico[];
  /** inclinación holandesa (grados); por defecto ±6, alternando */
  giro?: number;
}

/** efecto 2D plano dentro de la escena (dibujos fx* de toon.ts) */
export interface Efecto {
  /** golpe = estrella de cómic opaca, centrada en `pos` (ponerla detrás de las caras: z algo menor) */
  tipo: 'impacto' | 'polvo' | 'nube' | 'cascote' | 'golpe' | 'estrellas' | 'chapuzon' | 'pedo' | 'pluma' | 'gota' | 'peluca' | 'sombrero';
  /** cuadro absoluto en que empieza */
  f: number;
  /** personaje sobre el que sale (cabeza para impacto/estrellas, pies para polvo) o punto fijo */
  personaje?: string;
  pos?: V3;
  /** 'peluca': la de quién sale volando (id del personaje; se dibuja con su pelo) */
  de?: string;
  /** 'sombrero': el de `de` salta de su cabeza y vuelve a caer en ella dando `vueltas` (1), o cae en el punto `fin` del mundo y allí se
   *  queda; `vel[1]` = con qué fuerza sube (2,6 m/s). Mientras tanto la cabeza va sin él */
  fin?: V3;
  vueltas?: number;
  /** nube y cascote: con qué velocidad sale (m/s; la nube se frena, el cascote cae), tamaño (m) y semilla del dibujo */
  vel?: V3;
  tam?: number;
  sem?: number;
}

export interface Toma {
  /** líneas de velocidad (rayas blancas hacia el centro, en pantalla) en los momentos de susto: desde f, d cuadros */
  lineas?: { f: number; d?: number }[];
  id: string;
  /** cuadros [a, b) */
  a: number;
  b: number;
  lugar: Lugar;
  hora: Hora;
  clima: Clima;
  variante: number;
  actores: ActorToma[];
  camara: ClaveCam[];
  /** desenfoque de lente (px a 1080x1920) y punto de enfoque */
  dof: {
    cInf: number;
    foco?: V3;
    /** puntos que también deben salir nítidos (un objeto importante); los personajes de la toma ya cuentan solos */
    nitido?: V3[];
  };
  /** cifra importante: discreta, arriba del cuadro, sin tapar a nadie */
  cifra?: { texto: string; sub?: string; f: number };
  /** golpes de cámara (impactos): cuadros absolutos */
  golpes?: number[];
  /** zoom de golpe sobre una palabra (estilo referencia): el fov se cierra un k (0..1) en 8 cuadros con curva
   *  'salida' y se mantiene; con `hasta` vuelve suave en 12 cuadros (para tomas que siguen en continuo) */
  /** foco: adónde se lanza la cámara durante el golpe (como la referencia: de plano medio a la cara o al objeto en
   *  ~15 cuadros). Un punto [x, y, z] del mundo o 'cara:<personaje>' para la cara de un actor de la toma. */
  zooms?: { f: number; k: number; hasta?: number; foco?: V3 | string }[];
  /** zoom grande de la toma (medido en la referencia: +60…+160 % en ~30 cuadros): 'in' acerca a la cara del foco,
   *  'out' arranca en la cara y abre hasta el plano planeado */
  zoom?: 'in' | 'out';
  /** cómo entra la toma: fundido de 6 cuadros (por defecto), cámara continua (misma escena, sin corte) o
   *  destello de 4 cuadros */
  entrada?: 'fundido' | 'continua' | 'destello' | 'corte';
  efectos?: Efecto[];
  /** la sala da vueltas alrededor del columpio (vídeo 18) */
  /** tiempo de obturación del desenfoque de movimiento, en cuadros (0,5 si no se dice) */
  obturador?: number;
  gira?: Gira;
  /** planos detalle de objetos con texto animado (papel, mapa, periódico, telegrama, pantalla, cartel) */
  insertos?: Inserto[];
  /** texto de la narración que cubre la toma (para la ficha de la toma) */
  texto: string;
  /** papel en la fórmula del guion (gancho, lugar, escalada…) */
  beat?: string;
}

export interface Palabra {
  w: string;
  /** cuadros [a, b) */
  a: number;
  b: number;
}

export interface Proyecto {
  version: 1;
  id: string;
  titulo: string;
  idea: string;
  guion: string;
  fps: number;
  total: number;
  ancho: number;
  alto: number;
  personajes: Personaje[];
  tomas: Toma[];
  palabras: Palabra[];
  /** nivel de la voz por cuadro (0..1), para mover las bocas; sin voz, se simula con las palabras */
  envolvente?: number[];
  creado: number;
  modificado: number;
}
