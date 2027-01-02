// Reparto: fichas de personaje en palabras sencillas (edad, pelo, sombrero, ropa…) → vestuario de la skill (Outfit
// de toon.ts). Cada personaje se guarda una vez en el proyecto y sale igual en todas las tomas.
import type { AnimalKind, Build, HairStyle, Outfit } from './skill/toon';
import type { Selva } from './skill/selva';
import type { Corte } from './skill/corte';
import type { Feria } from './skill/feria';
import type { Atraco } from './skill/atraco';
import type { Pajarera } from './skill/pajarera';
import type { Personaje } from './tipos';

export type Especie = 'humano' | 'gato' | 'perro' | 'conejo' | 'oso' | 'raton' | 'zorro' | 'leon' | 'cerdo' | 'mono' | 'dinosaurio' | 'pajaro' | 'cochino' | 'toro' | 'paloma' | 'pinzon';
export type Edad = 'nino' | 'adulto' | 'mayor';
export type Pelo = 'ninguno' | 'corto' | 'largo' | 'coleta' | 'rizado' | 'pincho' | 'mohicano' | 'mono' | 'cresta';
export type Sombrero =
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
  | 'boina'
  | 'pirata'
  | 'bombero'
  | 'yelmo'
  | 'cofia'
  | 'militar'
  | 'turbante'
  | 'bicornio'
  | 'tricornio'
  | 'fedora'
  | 'guan'
  | 'mian'
  | 'casco_han'
  | 'guardia'
  | 'eboshi';
export type Cara = 'nada' | 'bigote' | 'barba' | 'gafas' | 'gafas_sol';
export type Extra = 'nada' | 'capa' | 'espada' | 'fusil' | 'lanza_escudo';

export interface Rasgos {
  especie: Especie;
  edad: Edad;
  /** complexión: normal o robusta */
  robusto: boolean;
  piel: string;
  pelo: Pelo;
  colorPelo: string;
  sombrero: Sombrero;
  colorSombrero: string;
  chaqueta: string;
  pantalon: string;
  zapatos: string;
  /** vestido del color de la chaqueta */
  vestido: boolean;
  cara: Cara;
  extra: Extra;
  colorExtra: string;
  botones?: string;
  cinturon?: string;
  /** detalle de vestuario (como la referencia): cuello de camisa, solapas, corbata o pajarita, pañuelo, delantal */
  cuello?: string;
  solapas?: boolean;
  corbata?: string;
  pajarita?: string;
  panuelo?: string;
  delantal?: string;
  /** guantes (color): p. ej. blancos para el personal de los trenes japoneses */
  guantes?: string;
  /** ropa de la China antigua: tira del cuello cruzado de la túnica, faja y coraza de láminas (color del metal) */
  cruzado?: string;
  faja?: string;
  laminas?: string;
  /** detalle de la túnica: cenefa del bajo, dibujo bordado y su color, y borla de jade en la faja */
  cenefa?: string;
  estampado?: 'medallones' | 'nubes' | 'rombos';
  colorEstampado?: string;
  borla?: string;
  /** vídeo de Mozart: fantasma (color de la cola), peluca empolvada, casaca (color del galón) con chaleco y chorrera, placa,
   *  cinta y rótulo de la gorra de plato, chaleco reflectante, sudadera con capucha, letrero de la cadena, cazadora con
   *  tachuelas (color de la camiseta), camisa de flores, barba cerrada, tirita, barba de tres días, lunar y pendiente */
  fantasma?: string;
  peluca?: 'caballero' | 'dama';
  colorPeluca?: string;
  casaca?: string;
  chaleco?: string;
  chorrera?: string;
  placa?: boolean;
  cintaGorra?: string;
  rotuloGorra?: string;
  reflectante?: string;
  capucha?: 'abajo' | 'puesta';
  cadena?: string;
  tachuelas?: string;
  flores?: string;
  barbaCerrada?: boolean;
  /** frac de concierto (color de la pechera) y gafas además de bigote (color de la montura) */
  frac?: string;
  gafas?: string;
  tirita?: boolean;
  barbaDias?: boolean;
  lunar?: boolean;
  pendiente?: string;
  /** cinta en la frente (color): aficionado del sumo */
  cinta?: string;
  /** bufanda o pañuelo al cuello (color) y vestuario de la selva (skill/selva.ts) */
  bufanda?: string;
  selva?: Selva;
  /** corte de 1670 (skill/corte.ts): pelucas de rizos, corona, armiño, plumas, calzones… */
  corte?: Corte;
  /** feria de 1894 y de hoy (skill/feria.ts): canotier, bombín, sombrero de frutas, dirndl… */
  feria?: Feria;
  /** el billete chivato (skill/atraco.ts): antifaz, gorro de lana, rayas, uniforme de hamburguesería, policía, brillo… */
  atraco?: Atraco;
  /** los 35 pájaros (skill/pajarera.ts): traje de cuadros con bolsillos, gabardina, rulos, jefe, preso y aduana */
  pajarera?: Pajarera;
}

/** estatura dibujada por la skill (m) a escala 1, por complexión */
export const ESTATURA = { adult: 1.68, stout: 1.67, kid: 1.3 } as const;

const HAT: Record<Sombrero, string | null> = {
  ninguno: null,
  gorra: 'cap',
  chistera: 'tophat',
  corona: 'crown',
  gorro: 'beanie',
  vaquero: 'cowboy',
  casco: 'helmet',
  chef: 'chef',
  policia: 'police',
  fiesta: 'party',
  mago: 'wizard',
  birrete: 'grad',
  boina: 'beret',
  pirata: 'pirate',
  bombero: 'fire',
  yelmo: 'greek',
  cofia: 'bonnet',
  militar: 'shako',
  turbante: 'turban',
  bicornio: 'bicorne',
  tricornio: 'tricorne',
  fedora: 'fedora',
  guan: 'guan',
  mian: 'mian',
  casco_han: 'han_helmet',
  guardia: 'guard',
  eboshi: 'eboshi',
};
const HAIR: Record<Pelo, HairStyle | null> = {
  ninguno: null,
  corto: 'short',
  largo: 'long',
  coleta: 'ponytail',
  rizado: 'curly',
  pincho: 'spiky',
  mohicano: 'mohawk',
  mono: 'bun',
  cresta: 'cresta',
};
const ANIMAL: Record<Exclude<Especie, 'humano'>, AnimalKind> = {
  gato: 'cat',
  perro: 'dog',
  conejo: 'rabbit',
  oso: 'bear',
  raton: 'mouse',
  zorro: 'fox',
  leon: 'lion',
  cerdo: 'pig',
  mono: 'monkey',
  dinosaurio: 'dino',
  pajaro: 'bird',
  cochino: 'pig',
  toro: 'pig',
  paloma: 'bird',
  pinzon: 'bird',
};

const mix = (a: string, b: string, t: number) => {
  const pa = parseInt(a.slice(1), 16);
  const pb = parseInt(b.slice(1), 16);
  const c = [16, 8, 0].map((s) => Math.round(((pa >> s) & 255) * (1 - t) + ((pb >> s) & 255) * t));
  return '#' + c.map((v) => v.toString(16).padStart(2, '0')).join('');
};

/** Vestuario de la skill para unos rasgos */
export function vestuario(r: Rasgos): { outfit: Outfit; build: Build } {
  const build: Build = r.edad === 'nino' ? 'kid' : r.robusto ? 'stout' : 'adult';
  const o: Outfit = { jacket: r.chaqueta, pants: r.pantalon, boots: r.zapatos, skin: r.piel, build, hat: null };
  if (r.vestido) o.dress = r.chaqueta;
  if (r.botones) o.buttons = r.botones;
  if (r.cinturon) o.belt = r.cinturon;
  if (r.cuello) o.collar = r.cuello;
  if (r.solapas) o.lapels = true;
  if (r.corbata) o.tie = r.corbata;
  if (r.pajarita) o.bow = r.pajarita;
  if (r.panuelo) o.pocket = r.panuelo;
  if (r.delantal) o.apron = r.delantal;
  if (r.guantes) o.gloves = r.guantes;
  if (r.cruzado) o.cross = r.cruzado;
  if (r.faja) o.sash = r.faja;
  if (r.laminas) o.lamellar = r.laminas;
  if (r.cenefa) o.trim = r.cenefa;
  if (r.estampado) o.pattern = r.estampado;
  if (r.colorEstampado) o.patternCol = r.colorEstampado;
  if (r.borla) o.pendant = r.borla;
  if (r.fantasma) o.ghost = r.fantasma;
  if (r.peluca) o.wig = r.peluca;
  if (r.colorPeluca) o.wigCol = r.colorPeluca;
  if (r.casaca) o.frac = r.casaca;
  if (r.chaleco) o.waist = r.chaleco;
  if (r.chorrera) o.jabot = r.chorrera;
  if (r.placa) o.shield2 = '#f7cd4e';
  if (r.cintaGorra) o.hatBand = r.cintaGorra;
  if (r.rotuloGorra) o.hatText = r.rotuloGorra;
  if (r.reflectante) o.vest = r.reflectante;
  if (r.capucha) o.hood = r.capucha;
  if (r.cadena) o.chain = r.cadena;
  if (r.tachuelas) o.studs = r.tachuelas;
  if (r.flores) o.flowers = r.flores;
  if (r.barbaCerrada) o.fullBeard = r.colorPelo;
  if (r.frac) o.tux = r.frac;
  if (r.gafas) o.glasses = r.gafas;
  if (r.tirita) o.bandaid = true;
  if (r.barbaDias) o.stubble = true;
  if (r.lunar) o.mole = true;
  if (r.pendiente) o.earring = r.pendiente;
  if (r.cinta) o.headband = r.cinta;
  if (r.bufanda) o.scarf = r.bufanda;
  if (r.selva) o.selva = r.selva;
  if (r.corte) o.corte = r.corte;
  if (r.feria) o.feria = r.feria;
  if (r.atraco) o.atraco = r.atraco;
  if (r.pajarera) o.pajarera = r.pajarera;
  const pelo = r.edad === 'mayor' && r.colorPelo === '#4a3426' ? '#d9d6d2' : r.colorPelo;
  const hs = HAIR[r.pelo];
  const hat = HAT[r.sombrero];
  if (hs) {
    o.hair = pelo;
    o.hairStyle = hs;
  }
  if (hat) {
    o.hat = hat;
    o.hatColor = r.colorSombrero;
    if (hat === 'cap') o.cap = r.colorSombrero;
  } else if (hs) o.hat = 'hair';
  if (r.cara === 'bigote') o.moustache = pelo;
  if (r.cara === 'barba') o.beard = pelo;
  if (r.cara === 'gafas') o.glasses = '#2a2530';
  if (r.cara === 'gafas_sol') o.sunglasses = true;
  if (r.extra === 'capa') o.cape = r.colorExtra;
  if (r.extra === 'espada') o.sword = true;
  if (r.extra === 'fusil') o.rifle = true;
  if (r.extra === 'lanza_escudo') {
    o.spear = true;
    o.shield = r.colorExtra;
  }
  if (r.especie !== 'humano') {
    const kind = ANIMAL[r.especie];
    const fur = r.piel;
    const inner = kind === 'lion' ? mix(fur, '#6a2a10', 0.45) : kind === 'dino' ? mix(fur, '#1a3a1a', 0.35) : kind === 'bird' ? '#e2453c' : mix(fur, '#ffffff', 0.55);
    o.animal = { kind, fur, inner };
    if (r.especie === 'cochino' || r.especie === 'toro') o.hair = r.colorPelo;
    if (o.hat === 'hair') o.hat = null;
  }
  return { outfit: o, build };
}

const BASE: Rasgos = {
  especie: 'humano',
  edad: 'adulto',
  robusto: false,
  piel: '#ffe2c2',
  pelo: 'corto',
  colorPelo: '#4a3426',
  sombrero: 'ninguno',
  colorSombrero: '#3a3d47',
  chaqueta: '#3f6fb5',
  pantalon: '#3b3f52',
  zapatos: '#3a2a20',
  vestido: false,
  cara: 'nada',
  extra: 'nada',
  colorExtra: '#b0262c',
};

export const PIELES = ['#ffe2c2', '#f6cfa6', '#e8b48a', '#c98c5f', '#a36a43', '#7a4a2c'];
export const PELOS = ['#4a3426', '#1f1a17', '#8a5a2b', '#d9a441', '#b5442a', '#d9d6d2'];

/** Papeles listos para usar: el generador elige uno por personaje de la historia y luego varía colores */
export const PAPELES: Record<string, Partial<Rasgos>> = {
  persona: {},
  hombre: { pelo: 'corto' },
  mujer: { pelo: 'largo', chaqueta: '#c25a7a', vestido: true },
  nino: { edad: 'nino', pelo: 'pincho', chaqueta: '#e2533c', pantalon: '#3b5a8a' },
  nina: { edad: 'nino', pelo: 'coleta', chaqueta: '#f2b233', vestido: true },
  abuelo: { edad: 'mayor', pelo: 'corto', colorPelo: '#d9d6d2', cara: 'bigote', chaqueta: '#7a6a55', robusto: true },
  abuela: { edad: 'mayor', pelo: 'mono', colorPelo: '#d9d6d2', chaqueta: '#8a5a9a', vestido: true, cara: 'gafas' },
  rey: { sombrero: 'corona', colorSombrero: '#f2c94c', chaqueta: '#8a2433', extra: 'capa', colorExtra: '#b0262c', cara: 'barba', robusto: true, botones: '#f2c94c' },
  reina: { sombrero: 'corona', colorSombrero: '#f2c94c', pelo: 'largo', chaqueta: '#5a3a9a', vestido: true, extra: 'capa', colorExtra: '#3a2a7a' },
  soldado: { sombrero: 'casco', colorSombrero: '#5a6a3a', chaqueta: '#5a6a3a', pantalon: '#4a5530', cinturon: '#3a2a1a', extra: 'fusil' },
  guerrero: { sombrero: 'yelmo', chaqueta: '#a8322c', extra: 'lanza_escudo', colorExtra: '#c9a23a', cara: 'barba' },
  caballero: { sombrero: 'casco', colorSombrero: '#c9ccd2', chaqueta: '#c9ccd2', pantalon: '#8a8d94', extra: 'espada', botones: '#d9dde0' },
  policia: { sombrero: 'policia', colorSombrero: '#1f2a44', chaqueta: '#2a3a6a', pantalon: '#1f2a44', botones: '#f2c94c' },
  bombero: { sombrero: 'bombero', colorSombrero: '#d23a2a', chaqueta: '#d23a2a', pantalon: '#2a2a30', cinturon: '#f2c94c' },
  chef: { sombrero: 'chef', colorSombrero: '#ffffff', chaqueta: '#f4f1ea', pantalon: '#3a3a40', cara: 'bigote', robusto: true, botones: '#2a2530' },
  panadero: { sombrero: 'chef', colorSombrero: '#ffffff', chaqueta: '#f4f1ea', pantalon: '#6a5a4a', robusto: true },
  granjero: { sombrero: 'vaquero', colorSombrero: '#b08a4a', chaqueta: '#c94a3a', pantalon: '#3b5a8a', cara: 'barba' },
  vaquero: { sombrero: 'vaquero', colorSombrero: '#7a5232', chaqueta: '#b07a4a', pantalon: '#3b5a8a', cara: 'bigote' },
  cientifico: { pelo: 'rizado', colorPelo: '#d9d6d2', chaqueta: '#f4f6f8', pantalon: '#3a3d47', cara: 'gafas' },
  cientifica: { pelo: 'coleta', chaqueta: '#f4f6f8', pantalon: '#3a3d47', cara: 'gafas' },
  astronauta: { sombrero: 'casco', colorSombrero: '#f4f6f8', chaqueta: '#f4f6f8', pantalon: '#e4e6ea', zapatos: '#8a8d94', botones: '#d23a2a' },
  pirata: { sombrero: 'pirata', colorSombrero: '#1f1a17', chaqueta: '#8a2433', pantalon: '#2a2a30', cara: 'barba', extra: 'espada' },
  mago: { sombrero: 'mago', colorSombrero: '#3a2a7a', chaqueta: '#3a2a7a', vestido: true, cara: 'barba', colorPelo: '#d9d6d2' },
  estudiante: { sombrero: 'birrete', colorSombrero: '#1f1a17', chaqueta: '#1f1a17', pantalon: '#2a2a30' },
  artista: { sombrero: 'boina', colorSombrero: '#2a2530', chaqueta: '#e8d8b8', pantalon: '#3a3d47', cara: 'bigote' },
  rockero: { pelo: 'mohicano', colorPelo: '#d23a6a', chaqueta: '#1f1a17', pantalon: '#2a2a30', cara: 'gafas_sol' },
  invierno: { sombrero: 'gorro', colorSombrero: '#d23a2a', chaqueta: '#3a6a8a', pantalon: '#2a2a30' },
  fiesta: { sombrero: 'fiesta', colorSombrero: '#e84a8a', chaqueta: '#f2b233' },
  gato: { especie: 'gato', piel: '#f2a65a', chaqueta: '#3f6fb5', pelo: 'ninguno' },
  perro: { especie: 'perro', piel: '#c9965a', chaqueta: '#c25a3a', pelo: 'ninguno' },
  conejo: { especie: 'conejo', piel: '#f4f1ea', chaqueta: '#e86a8a', pelo: 'ninguno' },
  oso: { especie: 'oso', piel: '#8a5a3a', chaqueta: '#3a6a3a', pelo: 'ninguno', robusto: true },
  raton: { especie: 'raton', piel: '#a9a6b0', chaqueta: '#f2b233', pelo: 'ninguno', edad: 'nino' },
  zorro: { especie: 'zorro', piel: '#e2733a', chaqueta: '#3a3d47', pelo: 'ninguno' },
  leon: { especie: 'leon', piel: '#e8b04a', chaqueta: '#8a2433', pelo: 'ninguno', sombrero: 'corona', colorSombrero: '#f2c94c' },
  cerdo: { especie: 'cerdo', piel: '#f4a6b0', chaqueta: '#3b5a8a', pelo: 'ninguno', robusto: true },
  mono: { especie: 'mono', piel: '#8a5a3a', chaqueta: '#f2b233', pelo: 'ninguno' },
  dinosaurio: { especie: 'dinosaurio', piel: '#6ab04a', chaqueta: '#6ab04a', pantalon: '#5a9a3a', pelo: 'ninguno' },
  // cerdo de verdad, a cuatro patas (animales.ts): piel = pelo, colorPelo = calcetines y hocico claros
  cochino: { especie: 'cochino', piel: '#f2a8b4', pelo: 'ninguno', colorPelo: '#f6d4da', robusto: true },
  toro: { especie: 'toro', piel: '#8a3f26', pelo: 'ninguno', colorPelo: '#ffe2b8', robusto: true },
  pajaro: { especie: 'pajaro', piel: '#4a9ad2', chaqueta: '#4a9ad2', pelo: 'ninguno', edad: 'nino' },
};

export const rasgosDe = (papel: string, cambios: Partial<Rasgos> = {}): Rasgos => ({ ...BASE, ...(PAPELES[papel] ?? {}), ...cambios });

/** Personaje listo para el proyecto */
export function crearPersonaje(id: string, nombre: string, papel: string, cambios: Partial<Rasgos> = {}): Personaje {
  const rasgos = rasgosDe(papel, cambios);
  const { outfit, build } = vestuario(rasgos);
  return { id, nombre, papel, outfit, build, rasgos };
}
