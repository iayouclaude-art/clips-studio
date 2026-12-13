// Etiquetas en español para todas las opciones de la interfaz.
import type {
  AgeGroup,
  Era,
  Gender,
  Action,
  BottomKind,
  CameraMove,
  ColorGrade,
  EnvPreset,
  Emote,
  Expression,
  ExtraAcc,
  FaceAcc,
  HairKind,
  HatKind,
  Mood,
  MusicStyle,
  NeckAcc,
  SfxKind,
  ShotSize,
  SubAnim,
  SubFont,
  SubStyle,
  TimeOfDay,
  TitleStyle,
  TopKind,
  TransitionType,
  VfxType,
  Weather,
} from '../types';

export type Opt<T extends string> = { value: T; label: string };
const o = <T extends string>(rec: Record<T, string>): Opt<T>[] =>
  (Object.keys(rec) as T[]).map((value) => ({ value, label: rec[value] }));

export const EXPRESSIONS = o<Expression>({
  neutral: '😐 Neutral',
  feliz: '🙂 Feliz',
  risa: '😆 Riendo',
  triste: '😢 Triste',
  llorando: '😭 Llorando',
  enfadado: '😠 Enfadado',
  furioso: '🤬 Furioso',
  sorprendido: '😮 Sorprendido',
  asustado: '😱 Asustado',
  pensativo: '🤔 Pensativo',
  confundido: '😕 Confundido',
  malvado: '😈 Malvado',
  enamorado: '😍 Enamorado',
  cansado: '😩 Cansado',
  nervioso: '😬 Nervioso',
  decidido: '😤 Decidido',
  aburrido: '😑 Aburrido',
  avergonzado: '😳 Avergonzado',
  orgulloso: '😏 Orgulloso',
});

export const ACTIONS = o<Action>({
  quieto: 'De pie',
  hablar: 'Hablar con gestos',
  caminar: 'Caminar',
  correr: 'Correr',
  saltar: 'Saltar',
  saludar: 'Saludar',
  senalar: 'Señalar',
  brazos_cruzados: 'Brazos cruzados',
  jarras: 'Manos en la cintura',
  pensar: 'Pensar (mano en barbilla)',
  celebrar: 'Celebrar',
  encogerse: 'Encogerse de hombros',
  facepalm: 'Facepalm',
  llorar: 'Llorar',
  reir: 'Reír a carcajadas',
  temblar: 'Temblar de miedo',
  sentado: 'Sentado',
  tumbado: 'Tumbado',
  caer: 'Caerse',
  pelear: 'Pelear',
  bailar: 'Bailar',
  gritar: 'Gritar',
  agacharse: 'Agacharse / cubrirse',
  manos_arriba: 'Manos arriba',
  aplaudir: 'Aplaudir',
  telefono: 'Hablar por teléfono',
  escribir: 'Escribir en el móvil',
});

export const EMOTES = o<Emote>({
  ninguno: 'Ninguno',
  exclamacion: '❗ Exclamación',
  interrogacion: '❓ Interrogación',
  corazon: '❤️ Corazón',
  enfado: '💢 Enfado',
  idea: '💡 Idea',
  sudor: '💧 Sudor',
  zzz: '💤 Dormido',
  musica: '🎵 Música',
  puntos: '… Puntos suspensivos',
});

export const TOPS = o<TopKind>({
  ninguno: 'Sin ropa (stickman)',
  camiseta: 'Camiseta',
  camisa: 'Camisa',
  traje: 'Traje',
  sudadera: 'Sudadera',
  vestido: 'Vestido',
  bata: 'Bata (médico/científico)',
  uniforme: 'Uniforme',
  chaqueta: 'Chaqueta',
  jersey: 'Jersey',
  militar: 'Uniforme militar',
  armadura: 'Armadura',
  tunica: 'Túnica / toga',
});
export const BOTTOMS = o<BottomKind>({ ninguno: 'Nada', pantalon: 'Pantalón', corto: 'Pantalón corto', falda: 'Falda' });
export const HAIRS = o<HairKind>({
  ninguno: 'Calvo / sin pelo',
  corto: 'Corto',
  pincho: 'De punta',
  largo: 'Largo',
  coleta: 'Coleta',
  rizado: 'Rizado',
  mohicano: 'Cresta',
  flequillo: 'Flequillo',
  mono: 'Moño',
});
export const HATS = o<HatKind>({
  ninguno: 'Ninguno',
  gorra: 'Gorra',
  chistera: 'Chistera',
  corona: 'Corona',
  gorro: 'Gorro de lana',
  vaquero: 'Sombrero vaquero',
  casco: 'Casco',
  chef: 'Gorro de chef',
  policia: 'Gorra de policía',
  fiesta: 'Gorro de fiesta',
  mago: 'Sombrero de mago',
  birrete: 'Birrete de graduación',
  casco_militar: 'Casco de soldado',
  gorra_militar: 'Gorra de oficial',
  boina: 'Boina',
  yelmo: 'Yelmo de caballero',
  pirata: 'Sombrero pirata',
  bombero: 'Casco de bombero',
});
export const FACES = o<FaceAcc>({
  ninguno: 'Nada',
  gafas: 'Gafas',
  gafas_sol: 'Gafas de sol',
  bigote: 'Bigote',
  barba: 'Barba',
  parche: 'Parche',
  mascarilla: 'Mascarilla',
  monoculo: 'Monóculo',
});
export const NECKS = o<NeckAcc>({ ninguno: 'Nada', corbata: 'Corbata', pajarita: 'Pajarita', bufanda: 'Bufanda', collar: 'Collar' });
export const EXTRAS = o<ExtraAcc>({ ninguno: 'Nada', capa: 'Capa', mochila: 'Mochila', maletin: 'Maletín', baston: 'Bastón', fusil: 'Fusil a la espalda', espada: 'Espada' });

export const GENDERS = o<Gender>({ hombre: 'Hombre', mujer: 'Mujer', neutro: 'Sin definir' });
export const AGES = o<AgeGroup>({ bebe: 'Bebé', nino: 'Niño/a', adolescente: 'Adolescente', joven: 'Joven', adulto: 'Adulto/a', anciano: 'Anciano/a' });
export const ERAS = o<Era>({
  actual: 'Actual',
  guerra: 'Guerra (siglo XX)',
  medieval: 'Medieval / fantasía',
  antigua: 'Antigüedad (Roma, Egipto…)',
  oeste: 'Salvaje Oeste',
  piratas: 'Piratas',
  futuro: 'Futuro / espacio',
  prehistoria: 'Prehistoria',
});

export const ENV_PRESETS = o<EnvPreset>({
  salon: '🛋️ Salón',
  dormitorio: '🛏️ Dormitorio',
  cocina: '🍳 Cocina',
  oficina: '💼 Oficina',
  aula: '🏫 Aula / colegio',
  hospital: '🏥 Hospital',
  restaurante: '🍽️ Restaurante / bar',
  tienda: '🛒 Tienda / supermercado',
  calle: '🏙️ Calle de ciudad',
  casa_exterior: '🏡 Exterior de casa',
  parque: '🌳 Parque',
  feria: '🎡 Feria / parque de atracciones',
  taller: '🔧 Taller / fábrica',
  bosque: '🌲 Bosque',
  playa: '🏖️ Playa',
  desierto: '🏜️ Desierto',
  montana: '🏔️ Montaña nevada',
  cueva: '🕯️ Cueva / mazmorra',
  espacio: '🚀 Espacio',
  escenario: '🎭 Escenario con foco',
  estudio: '⬜ Estudio neutro',
  imagen: '🖼️ Imagen propia / IA',
});

export const TIMES = o<TimeOfDay>({ dia: '☀️ Día', atardecer: '🌇 Atardecer', noche: '🌙 Noche' });
export const WEATHERS = o<Weather>({
  ninguno: 'Despejado',
  lluvia: '🌧️ Lluvia',
  tormenta: '⛈️ Tormenta',
  nieve: '❄️ Nieve',
  niebla: '🌫️ Niebla',
});

export const SHOTS = o<ShotSize>({
  general: 'Plano general',
  medio: 'Plano medio',
  americano: 'Plano americano',
  primer_plano: 'Primer plano',
  detalle: 'Primerísimo plano',
});

export const CAMERA_MOVES = o<CameraMove>({
  estatica: 'Estática',
  acercar: 'Acercar (dolly in)',
  alejar: 'Alejar (dolly out)',
  zoom_rapido: 'Zoom rápido (crash zoom)',
  izquierda: 'Travelling a la izquierda',
  derecha: 'Travelling a la derecha',
  orbita_izq: 'Órbita izquierda',
  orbita_der: 'Órbita derecha',
  subir: 'Grúa subiendo',
  bajar: 'Grúa bajando',
  vertigo: 'Efecto vértigo',
  contrapicado: 'Contrapicado',
  picado: 'Picado',
  temblor: 'Temblor',
  seguimiento: 'Seguimiento',
  giro: 'Giro holandés',
});

export const TRANSITIONS = o<TransitionType>({
  corte: 'Corte seco',
  fundido: 'Fundido',
  negro: 'Fundido a negro',
  blanco: 'Destello blanco',
  barrido: 'Barrido rápido',
  zoom: 'Zoom',
  deslizar: 'Deslizar',
  glitch: 'Glitch',
  circulo: 'Círculo (iris)',
  giro: 'Giro',
});

export const VFX = o<VfxType>({
  lineas_velocidad: 'Líneas de velocidad',
  destello: 'Destello',
  impacto: 'Fotograma de impacto',
  temblor: 'Temblor de pantalla',
  lluvia: 'Lluvia',
  nieve: 'Nieve',
  confeti: 'Confeti',
  chispas: 'Chispas / brillo',
  humo: 'Humo',
  alerta: 'Alerta roja',
  corazones: 'Corazones',
  polvo: 'Partículas de polvo',
  luz: 'Destellos de luz',
  glitch: 'Glitch',
  dinero: 'Lluvia de billetes',
  vhs: 'Efecto VHS',
  blanco_negro: 'Blanco y negro',
});

export const SFX_KINDS = o<SfxKind>({
  whoosh: 'Whoosh',
  golpe: 'Golpe',
  boom: 'Boom grave',
  pop: 'Pop',
  ding: 'Ding',
  campana: 'Campana',
  click: 'Click',
  riser: 'Subida de tensión',
  latido: 'Latido',
  trueno: 'Trueno',
  puerta: 'Puerta (chirrido y portazo)',
  pasos: 'Pasos',
  glitch: 'Glitch',
  camara: 'Foto (obturador)',
  notificacion: 'Notificación',
  error: 'Error / fallo',
  dinero: 'Caja registradora',
  tension: 'Golpe de tensión',
  magia: 'Magia',
  risas: 'Risas',
  grito: 'Grito',
  explosion: 'Explosión',
  telefono: 'Teléfono sonando',
  reloj: 'Tic-tac',
  disco: 'Disco rayado',
  personalizado: 'Audio propio…',
});

export const MUSIC_STYLES = o<MusicStyle>({
  auto: '🎬 Automática (según la historia)',
  suspense: 'Suspense',
  misterio: 'Misterio',
  epica: 'Épica',
  comedia: 'Comedia',
  emotiva: 'Emotiva',
  lofi: 'Lo-fi',
  accion: 'Acción',
  terror: 'Terror',
  alegre: 'Alegre',
  personalizada: 'Archivo propio…',
  ninguna: 'Sin música',
});

export const SUB_STYLES = o<SubStyle>({
  contorno: 'Dibujos (blanco con borde negro)',
  shorts: 'Shorts clásico (palabra resaltada)',
  karaoke: 'Karaoke',
  caja: 'Caja de color',
  neon: 'Neón',
  comic: 'Cómic',
  impacto: 'Impacto (mayúsculas)',
  minimal: 'Minimalista',
});
export const SUB_FONTS = o<SubFont>({ Montserrat: 'Montserrat Black', Anton: 'Anton', Bangers: 'Bangers', Inter: 'Inter' });
export const SUB_ANIMS = o<SubAnim>({ pop: 'Pop', rebote: 'Rebote', deslizar: 'Deslizar', ninguna: 'Sin animación' });
export const GRADES = o<ColorGrade>({
  brillante: 'Brillante (colores vivos y limpios)',
  cine: 'Cinematográfico',
  calido: 'Cálido',
  frio: 'Frío',
  noir: 'Noir (B/N)',
  vivo: 'Vivo',
  retro: 'Retro',
  ninguno: 'Sin corrección',
});
export const TITLE_STYLES = o<TitleStyle>({ impacto: 'Impacto', maquina: 'Máquina de escribir', neon: 'Neón', cine: 'Cine', comic: 'Cómic' });

export const MOODS: Record<Mood, string> = {
  neutral: 'Neutral',
  alegre: 'Alegre',
  triste: 'Triste',
  tension: 'Tensión',
  miedo: 'Miedo',
  accion: 'Acción',
  misterio: 'Misterio',
  comico: 'Cómico',
  epico: 'Épico',
  romantico: 'Romántico',
};

export const label = <T extends string>(opts: Opt<T>[], v: T) => opts.find((x) => x.value === v)?.label ?? v;
