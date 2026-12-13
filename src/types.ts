// Modelo de datos de Clips Studio

export type Expression =
  | 'neutral'
  | 'feliz'
  | 'risa'
  | 'triste'
  | 'llorando'
  | 'enfadado'
  | 'furioso'
  | 'sorprendido'
  | 'asustado'
  | 'pensativo'
  | 'confundido'
  | 'malvado'
  | 'enamorado'
  | 'cansado'
  | 'nervioso'
  | 'decidido'
  | 'aburrido'
  | 'avergonzado'
  | 'orgulloso';

export type Action =
  | 'quieto'
  | 'hablar'
  | 'caminar'
  | 'correr'
  | 'saltar'
  | 'saludar'
  | 'senalar'
  | 'brazos_cruzados'
  | 'jarras'
  | 'pensar'
  | 'celebrar'
  | 'encogerse'
  | 'facepalm'
  | 'llorar'
  | 'reir'
  | 'temblar'
  | 'sentado'
  | 'tumbado'
  | 'caer'
  | 'pelear'
  | 'bailar'
  | 'gritar'
  | 'agacharse'
  | 'manos_arriba'
  | 'aplaudir'
  | 'telefono'
  | 'escribir';

export type LookEngine = 'skill' | 'clasico';

export type Emote =
  | 'ninguno'
  | 'exclamacion'
  | 'interrogacion'
  | 'corazon'
  | 'enfado'
  | 'idea'
  | 'sudor'
  | 'zzz'
  | 'musica'
  | 'puntos';

export type TopKind =
  | 'ninguno'
  | 'camiseta'
  | 'camisa'
  | 'traje'
  | 'sudadera'
  | 'vestido'
  | 'bata'
  | 'uniforme'
  | 'chaqueta'
  | 'jersey'
  | 'militar'
  | 'armadura'
  | 'tunica';
export type BottomKind = 'ninguno' | 'pantalon' | 'corto' | 'falda';
export type HairKind =
  | 'ninguno'
  | 'corto'
  | 'pincho'
  | 'largo'
  | 'coleta'
  | 'rizado'
  | 'mohicano'
  | 'flequillo'
  | 'mono';
export type HatKind =
  | 'ninguno'
  | 'gorra'
  | 'chistera'
  | 'corona'
  | 'gorro'
  | 'vaquero'
  | 'casco'
  | 'chef'
  | 'policia'
  | 'fiesta'
  | 'mago'
  | 'birrete'
  | 'casco_militar'
  | 'gorra_militar'
  | 'boina'
  | 'yelmo'
  | 'pirata'
  | 'bombero';
export type FaceAcc = 'ninguno' | 'gafas' | 'gafas_sol' | 'bigote' | 'barba' | 'parche' | 'mascarilla' | 'monoculo';
export type NeckAcc = 'ninguno' | 'corbata' | 'pajarita' | 'bufanda' | 'collar';
export type ExtraAcc = 'ninguno' | 'capa' | 'mochila' | 'maletin' | 'baston' | 'fusil' | 'espada';

export interface CharacterDef {
  id: string;
  name: string;
  lineColor: string;
  skinColor: string;
  top: TopKind;
  topColor: string;
  bottom: BottomKind;
  bottomColor: string;
  shoes: boolean;
  shoesColor: string;
  hair: HairKind;
  hairColor: string;
  hat: HatKind;
  hatColor: string;
  face: FaceAcc;
  neck: NeckAcc;
  neckColor: string;
  extra: ExtraAcc;
  extraColor: string;
  height: number; // 0.75 - 1.25
  build: number; // grosor de línea 0.7 - 1.5
  headSize: number; // 0.8 - 1.3
  cheeks: boolean;
  /** Animal (gato, perro…) dibujado con el mismo estilo; sin valor = persona. */
  species?: Species;
  /** Ficha del personaje: lo que la historia dice de él. Se usa para diseñar su aspecto. */
  profile?: CharacterProfile;
}

export type Species = 'humano' | 'gato' | 'perro' | 'conejo' | 'oso' | 'raton' | 'zorro' | 'leon' | 'cerdo' | 'mono' | 'dinosaurio' | 'pajaro';

export type Gender = 'hombre' | 'mujer' | 'neutro';
export type AgeGroup = 'bebe' | 'nino' | 'adolescente' | 'joven' | 'adulto' | 'anciano';
export type Era = 'actual' | 'guerra' | 'medieval' | 'antigua' | 'oeste' | 'piratas' | 'futuro' | 'prehistoria';

export interface CharacterProfile {
  gender: Gender;
  age: AgeGroup;
  /** Edad exacta si la historia la dice. */
  years: number | null;
  /** Rol o profesión (id de ROLES: 'soldado', 'policia'...). 'civil' = sin profesión concreta. */
  role: string;
  era: Era;
  /** Bando en historias de guerra: los enemigos llevan otro uniforme. */
  enemy: boolean;
  /** Detalles explícitos de la historia: 'top:vestido', 'topColor:#dc2626', 'hair:rubio', 'face:barba'... */
  traits: string[];
  /** true si la ficha se ha sacado de la historia (false = creada o editada a mano). */
  auto: boolean;
  /** Firma del aspecto diseñado desde la ficha; si no coincide, el usuario lo ha retocado y se respeta. */
  lookSig: string | null;
}

export type EnvPreset =
  | 'salon'
  | 'dormitorio'
  | 'cocina'
  | 'oficina'
  | 'aula'
  | 'hospital'
  | 'restaurante'
  | 'tienda'
  | 'calle'
  | 'casa_exterior'
  | 'parque'
  | 'feria'
  | 'taller'
  | 'bosque'
  | 'playa'
  | 'desierto'
  | 'montana'
  | 'cueva'
  | 'espacio'
  | 'escenario'
  | 'estudio'
  | 'imagen';

export type TimeOfDay = 'dia' | 'atardecer' | 'noche';
export type Weather = 'ninguno' | 'lluvia' | 'nieve' | 'niebla' | 'tormenta';

export interface SceneEnv {
  preset: EnvPreset;
  time: TimeOfDay;
  weather: Weather;
  imageId: string | null; // asset de imagen cuando preset === 'imagen'
  variant: number; // semilla de variación del escenario
}

export type ShotSize = 'general' | 'medio' | 'americano' | 'primer_plano' | 'detalle';
export type CameraMove =
  | 'estatica'
  | 'acercar'
  | 'alejar'
  | 'zoom_rapido'
  | 'izquierda'
  | 'derecha'
  | 'orbita_izq'
  | 'orbita_der'
  | 'subir'
  | 'bajar'
  | 'vertigo'
  | 'contrapicado'
  | 'picado'
  | 'temblor'
  | 'seguimiento'
  | 'giro';

export interface SceneCamera {
  shot: ShotSize;
  move: CameraMove;
  intensity: number; // 0.3 - 2
  focus: string; // 'auto' o id de personaje
  dof: number; // desenfoque de fondo 0 - 1
  handheld: boolean;
  /** Línea de tiempo de la cámara: zooms y cambios de enfoque sincronizados con la narración. */
  keys?: CameraKey[];
}

/** corte = cambio de plano seco (sin movimiento), como en el montaje de los Shorts. */
export type CamEase = 'suave' | 'rapido' | 'lineal' | 'corte';

export interface CameraKey {
  id: string;
  /** Inicio, como fracción de la narración de la escena (0 = empieza la voz, 1 = termina). Así sigue sincronizado con la voz real. */
  at: number;
  /** Duración del movimiento (segundos). */
  dur: number;
  /** Intensidad del encuadre: 1 = plano de la escena, 1.3 = 30 % más cerca, 0.85 = más abierto. */
  zoom: number;
  /** Punto de enfoque: 'auto' (todos) o id del personaje. */
  focus: string;
  /** Aceleración: 'suave' (entra y sale despacio), 'rapido' (golpe de zoom), 'lineal'. */
  ease: CamEase;
  /** Por qué se mueve (palabra del texto), para mostrarlo en el editor. */
  reason: string;
}

export interface SceneActor {
  characterId: string;
  x: number; // -1 (izquierda) .. 1 (derecha)
  depth: number; // 0 delante .. 1 detrás
  facing: 1 | -1;
  expression: Expression;
  action: Action;
  emote: Emote;
  moveToX: number | null; // desplazarse durante la escena
  enter: 'ninguna' | 'izquierda' | 'derecha' | 'arriba' | 'pop';
  speaking: boolean;
  scale: number;
}

export type TransitionType =
  | 'corte'
  | 'fundido'
  | 'negro'
  | 'blanco'
  | 'barrido'
  | 'zoom'
  | 'deslizar'
  | 'glitch'
  | 'circulo'
  | 'giro';

export type VfxType =
  | 'lineas_velocidad'
  | 'destello'
  | 'impacto'
  | 'temblor'
  | 'lluvia'
  | 'nieve'
  | 'confeti'
  | 'chispas'
  | 'humo'
  | 'alerta'
  | 'corazones'
  | 'polvo'
  | 'luz'
  | 'glitch'
  | 'dinero'
  | 'vhs'
  | 'blanco_negro';

export type SfxKind =
  | 'whoosh'
  | 'golpe'
  | 'boom'
  | 'pop'
  | 'ding'
  | 'campana'
  | 'click'
  | 'riser'
  | 'latido'
  | 'trueno'
  | 'puerta'
  | 'pasos'
  | 'glitch'
  | 'camara'
  | 'notificacion'
  | 'error'
  | 'dinero'
  | 'tension'
  | 'magia'
  | 'risas'
  | 'grito'
  | 'explosion'
  | 'telefono'
  | 'reloj'
  | 'disco'
  | 'personalizado';

export interface SceneSfx {
  id: string;
  kind: SfxKind;
  at: number; // segundos desde el inicio de la escena
  volume: number; // 0 - 1.5
  assetId: string | null; // audio propio si kind === 'personalizado'
}

export type TitleStyle = 'impacto' | 'maquina' | 'neon' | 'cine' | 'comic';

export interface SceneTitle {
  text: string;
  style: TitleStyle;
  position: 'arriba' | 'centro' | 'abajo';
}

export type VoiceSource = 'tts' | 'micro' | 'archivo' | 'ninguna';

export interface SceneVoice {
  source: VoiceSource;
  assetId: string | null; // audio generado / grabado
  hash: string | null; // huella de texto+ajustes con la que se generó
  duration: number; // segundos
  trimStart: number; // silencio inicial detectado
  trimEnd: number; // silencio final detectado
}

export interface Scene {
  id: string;
  text: string; // narración
  subtitle: string | null; // texto alternativo de subtítulo
  durationMode: 'auto' | 'manual';
  duration: number; // si manual
  env: SceneEnv;
  camera: SceneCamera;
  actors: SceneActor[];
  transition: TransitionType; // transición de entrada
  vfx: VfxType[];
  sfx: SceneSfx[];
  title: SceneTitle | null;
  voice: SceneVoice;
  mood: Mood;
}

export type Mood = 'neutral' | 'alegre' | 'triste' | 'tension' | 'miedo' | 'accion' | 'misterio' | 'comico' | 'epico' | 'romantico';

export type MusicStyle =
  | 'ninguna'
  | 'auto'
  | 'suspense'
  | 'misterio'
  | 'epica'
  | 'comedia'
  | 'emotiva'
  | 'lofi'
  | 'accion'
  | 'terror'
  | 'alegre'
  | 'personalizada';

export type SubStyle = 'contorno' | 'shorts' | 'karaoke' | 'caja' | 'neon' | 'comic' | 'minimal' | 'impacto';
export type SubFont = 'Montserrat' | 'Anton' | 'Bangers' | 'Inter';
export type SubAnim = 'pop' | 'rebote' | 'deslizar' | 'ninguna';
export type ColorGrade = 'brillante' | 'cine' | 'calido' | 'frio' | 'noir' | 'vivo' | 'retro' | 'ninguno';
/** Dibujo de los personajes: cartoon (cabeza grande y cuerpo redondeado) o clásico (palitos). */
export type CharStyle = 'cartoon' | 'clasico';

export interface ProjectSettings {
  targetDuration: number;
  fps: number;
  voice: {
    voiceId: string;
    speed: number; // 0.6 - 1.6 (1 = normal)
    pitch: number; // 0.85 - 1.2
    expressiveness: number; // 0.2 - 1
    volume: number;
    leadIn: number; // segundos antes de empezar a hablar en cada escena
    tail: number; // segundos tras terminar
  };
  music: {
    style: MusicStyle;
    volume: number;
    assetId: string | null;
    ducking: boolean;
  };
  sfxVolume: number;
  autoSfx: boolean;
  subtitles: {
    enabled: boolean;
    style: SubStyle;
    font: SubFont;
    size: number;
    position: number; // 0 arriba - 1 abajo
    color: string;
    highlight: string;
    uppercase: boolean;
    wordsPerChunk: number;
    animation: SubAnim;
  };
  look: {
    grade: ColorGrade;
    grain: number;
    vignette: number;
    bloom: boolean;
    letterbox: boolean;
    sharpenCharacters: boolean;
    /** Sin definir = cartoon (proyectos antiguos). */
    charStyle?: CharStyle;
    /** Igualar exposición y balance de blancos entre escenarios (sin definir = sí). */
    matchScenes?: boolean;
    /** Temperatura de color común a todo el vídeo: -1 fría … 0 neutra … 1 cálida (sin definir = 0.15). */
    warmth?: number;
    /**
     * Motor de animación. 'skill': el de la skill «shorts-animados-3d» (personajes de caricatura como tarjetas
     * iluminadas dentro del 3D, tinta, desenfoque de lente y color de la skill). 'clasico': el compositor 2D
     * anterior. Sin definir = clásico (proyectos creados antes del motor de la skill).
     */
    engine?: LookEngine;
  };
  watermark: string;
  quality: 'alta' | 'media' | 'rapida';
}

export interface Project {
  id: string;
  name: string;
  createdAt: number;
  updatedAt: number;
  story: string;
  settings: ProjectSettings;
  characters: CharacterDef[];
  scenes: Scene[];
  version: number;
}

export interface ProjectSummary {
  id: string;
  name: string;
  updatedAt: number;
  scenes: number;
  duration: number;
}

export interface AssetRecord {
  id: string;
  kind: 'audio' | 'image';
  mime: string;
  name: string;
  blob: Blob;
  createdAt: number;
}
