// Análisis de personajes: lee TODA la historia antes de crear las escenas y saca una ficha de cada
// personaje (nombre, género, edad, profesión, época y detalles de ropa o aspecto que dice el texto).
// Con esa ficha se diseña su aspecto, que es el mismo en todas las escenas (mismo id, misma ropa).
import type { AgeGroup, CharacterDef, CharacterProfile, Era, Gender, Project, Species } from '../types';
import { makeCharacter } from '../data/defaults';
import { AMBIGUOUS_NAMES, GEO_NAMES, KNOWN_FEMALE, KNOWN_MALE, KNOWN_NAMES, NOT_NAMES, PALETTE, findStem, norm } from './lexicon';

// ------------------------------------------------------------------ roles
type G = 'm' | 'f' | 'e'; // e = epiceno: el determinante decide ("el/la soldado")
type RoleKind = 'persona' | 'familia' | 'social' | 'oficio' | 'animal';

export interface RoleDef {
  /** Rol visual que se guarda en la ficha ('civil' si no es una profesión). */
  id: string;
  /** Relación o tipo de palabra (madre, amigo, compañero...). */
  rel: string;
  kind: RoleKind;
  forms: Map<string, G>;
  det: Set<string>;
  age?: AgeGroup;
  /** Género por defecto si nada lo indica. */
  dg?: Gender;
}

function R(id: string, rel: string, kind: RoleKind, forms: string, opt: { age?: AgeGroup; det?: string; dg?: Gender } = {}): RoleDef {
  const m = new Map<string, G>();
  for (const f of forms.split(/\s+/)) {
    const [w, g] = f.split(':');
    m.set(w.replace(/_/g, ' '), (g as G) || 'e');
  }
  return { id, rel, kind, forms: m, det: new Set((opt.det || '').split(/\s+/).filter(Boolean)), age: opt.age, dg: opt.dg };
}

export const ROLES: RoleDef[] = [
  // Personas sin profesión: dan género y edad
  R('civil', 'persona', 'persona', 'hombre:m mujer:f senor:m senora:f individuo:m tipo:m', { age: 'adulto', det: 'tipo' }),
  R('civil', 'joven', 'persona', 'chico:m chica:f muchacho:m muchacha:f chaval:m chavala:f joven:e', { age: 'joven', det: 'joven' }),
  R('civil', 'adolescente', 'persona', 'adolescente:e', { age: 'adolescente' }),
  R('civil', 'nino', 'persona', 'nino:m nina:f crio:m nene:m nena:f pequeno:m pequena:f', { age: 'nino', det: 'pequeno pequena' }),
  R('civil', 'bebe', 'persona', 'bebe:e recien_nacido:m recien_nacida:f', { age: 'bebe' }),
  R('civil', 'anciano', 'persona', 'anciano:m anciana:f viejo:m vieja:f viejecito:m viejecita:f', { age: 'anciano', det: 'viejo vieja' }),
  // Familia
  R('civil', 'madre', 'familia', 'madre:f mama:f mami:f', { age: 'adulto' }),
  R('civil', 'padre', 'familia', 'padre:m papa:m papi:m', { age: 'adulto' }),
  R('civil', 'abuelo', 'familia', 'abuelo:m abuela:f abuelito:m abuelita:f yayo:m yaya:f', { age: 'anciano' }),
  R('civil', 'hijo', 'familia', 'hijo:m hija:f'),
  R('civil', 'hermano', 'familia', 'hermano:m hermana:f'),
  R('civil', 'nieto', 'familia', 'nieto:m nieta:f', { age: 'nino' }),
  R('civil', 'esposo', 'familia', 'esposo:m marido:m esposa:f', { age: 'adulto' }),
  R('civil', 'novio', 'familia', 'novio:m novia:f pareja:e'),
  R('civil', 'tio', 'familia', 'tio:m tia:f', { age: 'adulto' }),
  R('civil', 'primo', 'familia', 'primo:m prima:f'),
  R('civil', 'sobrino', 'familia', 'sobrino:m sobrina:f', { age: 'nino' }),
  R('civil', 'suegro', 'familia', 'suegro:m suegra:f', { age: 'anciano' }),
  // Relaciones sociales
  R('civil', 'amigo', 'social', 'amigo:m amiga:f colega:e'),
  R('civil', 'companero', 'social', 'companero:m companera:f socio:m socia:f'),
  R('civil', 'vecino', 'social', 'vecino:m vecina:f'),
  R('civil', 'desconocido', 'social', 'desconocido:m desconocida:f extrano:m extrana:f forastero:m forastera:f', { det: 'extrano extrana', age: 'adulto' }),
  R('civil', 'enemigo', 'social', 'enemigo:m enemiga:f rival:e adversario:m adversaria:f', { det: 'enemigo enemiga', age: 'adulto' }),
  R('civil', 'cliente', 'social', 'cliente:e clienta:f paciente:e', { det: 'paciente', age: 'adulto' }),
  R('civil', 'dueno', 'social', 'dueno:m duena:f propietario:m propietaria:f amo:m ama:f', { det: 'amo ama' }),
  // Profesiones y personajes con aspecto propio
  R('soldado', 'soldado', 'oficio', 'soldado:e soldada:f recluta:e militar:e marine:e paracaidista:e francotirador:m francotiradora:f combatiente:e guerrillero:m guerrillera:f miliciano:m miliciana:f centinela:e', { det: 'militar centinela', age: 'joven', dg: 'hombre' }),
  R('oficial', 'oficial', 'oficio', 'sargento:e sargenta:f cabo:e teniente:e capitan:m capitana:f comandante:e coronel:e general:e almirante:e oficial:e mariscal:e', { det: 'cabo general oficial', age: 'adulto', dg: 'hombre' }),
  R('policia', 'policia', 'oficio', 'policia:e poli:e agente:e guardia:e guardia_civil:e comisario:m inspector:m inspectora:f vigilante:e segurata:e patrullero:m gendarme:e', { det: 'guardia vigilante', age: 'adulto', dg: 'hombre' }),
  R('detective', 'detective', 'oficio', 'detective:e espia:e agente_secreto:m agente_secreta:f investigador_privado:m investigadora_privada:f', { age: 'adulto' }),
  R('bombero', 'bombero', 'oficio', 'bombero:m bombera:f', { age: 'adulto' }),
  R('medico', 'medico', 'oficio', 'medico:m medica:f doctor:m doctora:f cirujano:m cirujana:f pediatra:e dentista:e veterinario:m veterinaria:f psicologo:m psicologa:f', { det: 'medico medica veterinaria', age: 'adulto' }),
  R('enfermero', 'enfermero', 'oficio', 'enfermero:m enfermera:f sanitario:m sanitaria:f paramedico:m paramedica:f socorrista:e', { det: 'sanitario sanitaria', age: 'adulto' }),
  R('cientifico', 'cientifico', 'oficio', 'cientifico:m cientifica:f investigador:m investigadora:f inventor:m inventora:f quimico:m quimica:f', { det: 'cientifico cientifica quimico quimica', age: 'adulto' }),
  R('profesor', 'profesor', 'oficio', 'profesor:m profesora:f maestro:m maestra:f tutor:m tutora:f catedratico:m catedratica:f', { age: 'adulto' }),
  R('estudiante', 'estudiante', 'oficio', 'estudiante:e alumno:m alumna:f universitario:m universitaria:f', { det: 'universitario universitaria', age: 'joven' }),
  R('jefe', 'jefe', 'oficio', 'jefe:m jefa:f director:m directora:f gerente:e empresario:m empresaria:f millonario:m millonaria:f multimillonario:m multimillonaria:f ejecutivo:m ejecutiva:f ceo:e banquero:m banquera:f magnate:e rico:m rica:f', { det: 'rico rica millonario millonaria ejecutivo ejecutiva', age: 'adulto' }),
  R('politico', 'politico', 'oficio', 'presidente:m presidenta:f alcalde:m alcaldesa:f ministro:m ministra:f diputado:m diputada:f senador:m senadora:f politico:m gobernador:m gobernadora:f', { det: 'politico', age: 'adulto' }),
  R('abogado', 'abogado', 'oficio', 'abogado:m abogada:f fiscal:e notario:m', { det: 'fiscal', age: 'adulto' }),
  R('juez', 'juez', 'oficio', 'juez:e jueza:f magistrado:m magistrada:f', { age: 'adulto' }),
  R('cocinero', 'cocinero', 'oficio', 'cocinero:m cocinera:f chef:e pastelero:m pastelera:f panadero:m panadera:f carnicero:m carnicera:f', { age: 'adulto' }),
  R('camarero', 'camarero', 'oficio', 'camarero:m camarera:f mesero:m mesera:f barman:m', { age: 'joven' }),
  R('dependiente', 'dependiente', 'oficio', 'dependiente:m dependienta:f cajero:m cajera:f vendedor:m vendedora:f tendero:m tendera:f recepcionista:e', { age: 'joven' }),
  R('conductor', 'conductor', 'oficio', 'conductor:m conductora:f taxista:e camionero:m camionera:f chofer:e repartidor:m repartidora:f cartero:m', { age: 'adulto' }),
  R('obrero', 'obrero', 'oficio', 'obrero:m obrera:f albanil:e constructor:m fontanero:m fontanera:f electricista:e carpintero:m carpintera:f minero:m mecanico:m mecanica:f operario:m operaria:f', { det: 'minero mecanico mecanica', age: 'adulto' }),
  R('granjero', 'granjero', 'oficio', 'granjero:m granjera:f campesino:m campesina:f agricultor:m agricultora:f pastor:m pastora:f ganadero:m ganadera:f labrador:m', { det: 'pastor', age: 'adulto' }),
  R('pescador', 'pescador', 'oficio', 'pescador:m pescadora:f marinero:m marinera:f marino:m navegante:e', { det: 'marino marinera', age: 'adulto' }),
  R('piloto', 'piloto', 'oficio', 'piloto:e aviador:m aviadora:f azafata:f azafato:m', { age: 'adulto' }),
  R('periodista', 'periodista', 'oficio', 'periodista:e reportero:m reportera:f presentador:m presentadora:f youtuber:e influencer:e streamer:e fotografo:m fotografa:f', { age: 'joven' }),
  R('artista', 'artista', 'oficio', 'cantante:e musico:m actor:m actriz:f pintor:m pintora:f bailarin:m bailarina:f artista:e guitarrista:e rapero:m rapera:f payaso:m payasa:f escritor:m escritora:f poeta:e poetisa:f', { det: 'musico', age: 'joven' }),
  R('deportista', 'deportista', 'oficio', 'deportista:e futbolista:e jugador:m jugadora:f atleta:e boxeador:m boxeadora:f luchador:m luchadora:f corredor:m corredora:f tenista:e entrenador:m entrenadora:f ciclista:e nadador:m nadadora:f', { age: 'joven' }),
  R('religioso', 'religioso', 'oficio', 'cura:m sacerdote:m monja:f monje:m fraile:m obispo:m', { det: 'cura', age: 'adulto' }),
  R('astronauta', 'astronauta', 'oficio', 'astronauta:e cosmonauta:e', { age: 'adulto' }),
  R('vaquero', 'vaquero', 'oficio', 'vaquero:m vaquera:f cowboy:m', { det: 'vaquero vaquera', age: 'adulto' }),
  R('vaquero', 'sheriff', 'oficio', 'sheriff:e alguacil:e', { age: 'adulto', dg: 'hombre' }),
  R('forajido', 'forajido', 'oficio', 'forajido:m forajida:f pistolero:m bandolero:m bandolera:f', { age: 'adulto', dg: 'hombre' }),
  R('pirata', 'pirata', 'oficio', 'pirata:e corsario:m corsaria:f bucanero:m', { age: 'adulto', dg: 'hombre' }),
  R('rey', 'rey', 'oficio', 'rey:m reina:f emperador:m emperatriz:f faraon:m sultan:m monarca:e', { age: 'adulto' }),
  R('principe', 'principe', 'oficio', 'principe:m princesa:f duque:m duquesa:f conde:m condesa:f noble:e', { det: 'noble', age: 'joven' }),
  R('caballero', 'caballero', 'oficio', 'caballero:m guerrero:m guerrera:f escudero:m vikingo:m vikinga:f gladiador:m gladiadora:f samurai:e espadachin:e centurion:m legionario:m templario:m arquero:m arquera:f mosquetero:m', { age: 'adulto', dg: 'hombre' }),
  R('mago', 'mago', 'oficio', 'mago:m maga:f bruja:f brujo:m hechicero:m hechicera:f hada:f druida:e chaman:e alquimista:e', { age: 'anciano' }),
  R('ladron', 'ladron', 'oficio', 'ladron:m ladrona:f atracador:m atracadora:f criminal:e delincuente:e estafador:m estafadora:f secuestrador:m secuestradora:f asesino:m asesina:f mafioso:m mafiosa:f carterista:e bandido:m bandida:f villano:m villana:f traficante:e maton:m', { det: 'criminal asesino asesina', age: 'adulto', dg: 'hombre' }),
  R('preso', 'preso', 'oficio', 'preso:m prisionero:m prisionera:f recluso:m reclusa:f rehen:e', { age: 'adulto' }),
  R('robot', 'robot', 'oficio', 'robot:e androide:e ciborg:e cyborg:e', { age: 'adulto', dg: 'neutro' }),
  R('alien', 'alien', 'oficio', 'extraterrestre:e alien:e alienigena:e marciano:m marciana:f', { age: 'adulto', dg: 'neutro' }),
  R('zombi', 'zombi', 'oficio', 'zombi:e zombie:e', { age: 'adulto' }),
  R('cavernicola', 'cavernicola', 'oficio', 'cavernicola:e neandertal:e', { age: 'adulto' }),
  R('turista', 'turista', 'oficio', 'turista:e viajero:m viajera:f excursionista:e mochilero:m mochilera:f', { age: 'joven' }),
  // Animales: se dibujan con el mismo estilo (cabeza redonda con orejas, hocico y cola). Pueden tener
  // además una profesión: "un gato astronauta", "un perro millonario". Siempre con determinante
  // ("el gato", "una gata") para no confundirlos con adjetivos ("¡qué mono!") o con lugares (León).
  ...animal('gato', 'gato:m gata:f gatito:m gatita:f minino:m minina:f felino:m'),
  ...animal('perro', 'perro:m perra:f perrito:m perrita:f cachorro:m cachorra:f chucho:m'),
  ...animal('conejo', 'conejo:m coneja:f conejito:m conejita:f liebre:f'),
  ...animal('oso', 'oso:m osa:f osito:m osita:f panda:e'),
  ...animal('raton', 'raton:m ratona:f ratoncito:m ratoncita:f rata:f hamster:m'),
  ...animal('zorro', 'zorro:m zorra:f zorrito:m lobo:m loba:f'),
  ...animal('leon', 'leon:m leona:f tigre:m tigresa:f'),
  ...animal('cerdo', 'cerdo:m cerda:f cerdito:m cerdita:f'),
  ...animal('mono', 'mono:m mona:f monito:m monita:f chimpance:e gorila:e'),
  ...animal('dinosaurio', 'dinosaurio:m tiranosaurio:m cocodrilo:m lagarto:m lagartija:f'),
  // sin "pata" (de un animal), "pajarita" (corbata) ni "pollo" (comida)
  ...animal('pajaro', 'pajaro:m pajarito:m loro:m pato:m patito:m gallina:f gallo:m buho:m pinguino:m aguila:e periquito:m'),
];

function animal(species: Species, forms: string): RoleDef[] {
  const det = forms
    .split(/\s+/)
    .map((f) => f.split(':')[0])
    .join(' ');
  return [R('civil', species, 'animal', forms, { age: 'adulto', det, dg: 'hombre' })];
}

/** ¿Esta palabra (normalizada) es un animal? ("gato", "perrita") */
export function isAnimalWord(w: string): boolean {
  return FORM_INDEX.get(w)?.role.kind === 'animal';
}
/** ¿Esta palabra (normalizada) es una profesión o papel conocido? ("astronauta", "millonario") */
export function isRoleWord(w: string): boolean {
  const k = FORM_INDEX.get(w)?.role.kind;
  return k === 'oficio' || k === 'persona';
}

export const ANIMALS: { id: Species; label: string }[] = [
  { id: 'humano', label: 'Persona' },
  { id: 'gato', label: 'Gato' },
  { id: 'perro', label: 'Perro' },
  { id: 'conejo', label: 'Conejo' },
  { id: 'oso', label: 'Oso' },
  { id: 'raton', label: 'Ratón' },
  { id: 'zorro', label: 'Zorro / lobo' },
  { id: 'leon', label: 'León / tigre' },
  { id: 'cerdo', label: 'Cerdo' },
  { id: 'mono', label: 'Mono' },
  { id: 'dinosaurio', label: 'Dinosaurio / reptil' },
  { id: 'pajaro', label: 'Pájaro / ave' },
];

/** Opciones de la ficha (rol visual). */
export const ROLE_LABELS: Record<string, string> = {
  civil: 'Sin profesión (civil)',
  soldado: 'Soldado',
  oficial: 'Oficial militar',
  policia: 'Policía',
  detective: 'Detective / espía',
  bombero: 'Bombero/a',
  medico: 'Médico/a',
  enfermero: 'Enfermero/a',
  cientifico: 'Científico/a',
  profesor: 'Profesor/a',
  estudiante: 'Estudiante',
  jefe: 'Jefe / empresario',
  politico: 'Político/a',
  abogado: 'Abogado/a',
  juez: 'Juez/a',
  cocinero: 'Cocinero/a',
  camarero: 'Camarero/a',
  dependiente: 'Dependiente/a',
  conductor: 'Conductor/a',
  obrero: 'Obrero/a o mecánico',
  granjero: 'Granjero/a o campesino',
  pescador: 'Pescador/a o marinero',
  piloto: 'Piloto',
  periodista: 'Periodista / youtuber',
  artista: 'Artista / cantante',
  deportista: 'Deportista',
  religioso: 'Religioso/a',
  astronauta: 'Astronauta',
  vaquero: 'Vaquero/a o sheriff',
  forajido: 'Forajido / pistolero',
  pirata: 'Pirata',
  rey: 'Rey / reina',
  principe: 'Príncipe / princesa',
  caballero: 'Caballero / guerrero',
  mago: 'Mago / bruja',
  ladron: 'Ladrón / villano',
  preso: 'Preso/a',
  robot: 'Robot',
  alien: 'Extraterrestre',
  zombi: 'Zombi',
  cavernicola: 'Cavernícola',
  turista: 'Turista',
};

interface FormHit {
  role: RoleDef;
  form: string;
  g: G;
  plural: boolean;
  len: number; // nº de palabras
}

const FORM_INDEX = new Map<string, FormHit>();
function plural(w: string): string {
  const [first, ...rest] = w.split(' ');
  let p: string;
  if (/[aeiou]$/.test(first)) p = first + 's';
  else if (/z$/.test(first)) p = first.slice(0, -1) + 'ces';
  else p = first + 'es';
  return [p, ...rest].join(' ');
}
for (const role of ROLES) {
  for (const [form, g] of role.forms) {
    const len = form.split(' ').length;
    if (!FORM_INDEX.has(form)) FORM_INDEX.set(form, { role, form, g, plural: false, len });
    const pl = plural(form);
    if (!FORM_INDEX.has(pl)) FORM_INDEX.set(pl, { role, form, g, plural: true, len });
  }
}
const ROLE_WORDS = new Set([...FORM_INDEX.keys()].filter((k) => !k.includes(' ')));

const ACCENTS: Record<string, string> = Object.fromEntries(
  'capitan:Capitán capitana:Capitana ladron:Ladrón faraon:Faraón sultan:Sultán chaman:Chamán centurion:Centurión rehen:Rehén albanil:Albañil espadachin:Espadachín bailarin:Bailarín policia:Policía medico:Médico medica:Médica mecanico:Mecánico mecanica:Mecánica cientifico:Científico cientifica:Científica cavernicola:Cavernícola quimico:Químico quimica:Química nino:Niño nina:Niña bebe:Bebé senor:Señor senora:Señora dueno:Dueño duena:Dueña companero:Compañero companera:Compañera mama:Mamá papa:Papá tio:Tío tia:Tía extrano:Extraño extrana:Extraña pequeno:Pequeño pequena:Pequeña alienigena:Alienígena politico:Político fotografo:Fotógrafo fotografa:Fotógrafa musico:Músico paramedico:Paramédico paramedica:Paramédica psicologo:Psicólogo psicologa:Psicóloga catedratico:Catedrático catedratica:Catedrática recien_nacido:Recién_nacido recien_nacida:Recién_nacida espia:Espía crio:Crío chofer:Chófer samurai:Samurái raton:Ratón ratoncito:Ratoncito leon:León leona:Leona hamster:Hámster chimpance:Chimpancé pajaro:Pájaro pajarito:Pajarito buho:Búho pinguino:Pingüino aguila:Águila'
    .split(' ')
    .map((x) => x.split(':').map((y) => y.replace(/_/g, ' ')) as [string, string]),
);
function labelOf(form: string): string {
  const a = ACCENTS[form];
  if (a) return a;
  return form.charAt(0).toUpperCase() + form.slice(1);
}

// ------------------------------------------------------------------ palabras auxiliares
const DET_M = new Set('el un este ese aquel del al otro nuestro vuestro ningun algun primer mismo los unos estos esos aquellos otros nuestros'.split(' '));
const DET_F = new Set('la una esta esa aquella otra nuestra vuestra ninguna alguna primera misma las unas estas esas aquellas otras nuestras'.split(' '));
const DET_N = new Set('su sus mi mis tu tus cada'.split(' '));
const isDet = (w: string) => DET_M.has(w) || DET_F.has(w) || DET_N.has(w);
const ADJ_SKIP = new Set('joven valiente pobre gran buen buena viejo vieja pequeno pequena unico unica nuevo nueva mejor querido querida fiel temido temida famoso famosa misterioso misteriosa malvado malvada anciano anciana'.split(' '));
const COPULA = new Set('era es fue soy somos eres seria sera parecia parece resulto resulta trabajaba trabaja trabajo trabajamos ejercia como eran son fueron parecian seran serian'.split(' '));
const PLACE_PREP = new Set('en desde hacia hasta sobre rumbo'.split(' '));
const MOTION = new Set('llego llegaron llegamos viajo viajaron volvio volvieron regreso regresaron fue fueron huyo huyeron marcho marcharon mudo mudaron emigro emigraron vuelta camino'.split(' '));
const PLACE_NOUNS = new Set('ciudad pueblo aldea reino isla playa calle rio monte montana provincia region pais capital costa puerto valle bosque desierto tierras imperio republica condado barrio avenida plaza estacion aeropuerto hospital colegio universidad hotel'.split(' '));
const SAY = new Set('dijo grito pregunto respondio susurro exclamo contesto penso murmuro anadio explico'.split(' '));
const POSSESSED = new Set('casa desvan habitacion coche cuarto piso granja jardin tumba foto fotografia recuerdo carta nombre cama cocina tienda despacho oficina mesa ordenador movil telefono perro gato maleta cartera dinero voz funeral entierro boda castillo palacio reino trono corona ejercito tesoro barco nave hija hijo esposa esposo marido mujer madre padre hermano hermana amigo amiga muerte orden ordenes'.split(' '));

const NUMS: Record<string, number> = Object.fromEntries(
  'un:1 uno:1 una:1 dos:2 tres:3 cuatro:4 cinco:5 seis:6 siete:7 ocho:8 nueve:9 diez:10 once:11 doce:12 trece:13 catorce:14 quince:15 dieciseis:16 diecisiete:17 dieciocho:18 diecinueve:19 veinte:20 veintiun:21 veintiuno:21 veintiuna:21 veintidos:22 veintitres:23 veinticuatro:24 veinticinco:25 veintiseis:26 veintisiete:27 veintiocho:28 veintinueve:29 treinta:30 cuarenta:40 cincuenta:50 sesenta:60 setenta:70 ochenta:80 noventa:90 cien:100 ciento:100'
    .split(' ')
    .map((x) => {
      const [a, b] = x.split(':');
      return [a, +b];
    }),
);

export function ageFromYears(y: number): AgeGroup {
  if (y < 2) return 'bebe';
  if (y < 13) return 'nino';
  if (y < 18) return 'adolescente';
  if (y < 30) return 'joven';
  if (y < 65) return 'adulto';
  return 'anciano';
}

const COLORS: Record<string, string> = {
  rojo: '#dc2626', roja: '#dc2626', azul: '#2563eb', verde: '#16a34a', amarillo: '#facc15', amarilla: '#facc15', negro: '#111827', negra: '#111827',
  blanco: '#f8fafc', blanca: '#f8fafc', gris: '#6b7280', rosa: '#f472b6', morado: '#7e22ce', morada: '#7e22ce', naranja: '#f97316', marron: '#78350f',
  beige: '#d6c7a1', dorado: '#ca8a04', dorada: '#ca8a04', plateado: '#cbd5e1', plateada: '#cbd5e1', granate: '#7f1d1d', celeste: '#7dd3fc', violeta: '#8b5cf6',
  turquesa: '#14b8a6', caqui: '#7c7a4a', oscuro: '#1f2937', oscura: '#1f2937',
};
const HAIR_COLORS: Record<string, string> = {
  rubio: '#e3b04b', rubia: '#e3b04b', moreno: '#1c1410', morena: '#1c1410', negro: '#1c1410', castano: '#6b4226', castana: '#6b4226',
  pelirrojo: '#c2410c', pelirroja: '#c2410c', rojo: '#c2410c', canoso: '#d6d3d1', canosa: '#d6d3d1', blanco: '#e7e5e4', gris: '#a8a29e',
};
/** Prendas y accesorios que la historia puede describir. */
const GARMENTS: Record<string, string> = {
  traje: 'top:traje', chaqueta: 'top:chaqueta', cazadora: 'top:chaqueta', abrigo: 'top:chaqueta', gabardina: 'top:chaqueta', camisa: 'top:camisa', camiseta: 'top:camiseta',
  sudadera: 'top:sudadera', jersey: 'top:jersey', sueter: 'top:jersey', vestido: 'top:vestido', bata: 'top:bata', tunica: 'top:tunica', toga: 'top:tunica', armadura: 'top:armadura',
  falda: 'bottom:falda', pantalones: 'bottom:pantalon', pantalon: 'bottom:pantalon', bermudas: 'bottom:corto', gorra: 'hat:gorra', sombrero: 'hat:vaquero', boina: 'hat:boina',
  corona: 'hat:corona', casco: 'hat:casco', chistera: 'hat:chistera', gorro: 'hat:gorro', bufanda: 'neck:bufanda', corbata: 'neck:corbata', pajarita: 'neck:pajarita', collar: 'neck:collar',
  capa: 'extra:capa', mochila: 'extra:mochila', maletin: 'extra:maletin', baston: 'extra:baston', espada: 'extra:espada', fusil: 'extra:fusil', rifle: 'extra:fusil',
  gafas: 'face:gafas', barba: 'face:barba', bigote: 'face:bigote', parche: 'face:parche', mascarilla: 'face:mascarilla', monoculo: 'face:monoculo', coleta: 'hair:coleta',
  trenza: 'hair:coleta', trenzas: 'hair:coleta', mono: 'hair:mono', melena: 'hair:largo', rizos: 'hair:rizado',
};
const WEAR = new Set('llevaba lleva llevar llevando llevaban vestia viste vestida vestido vestidos vestidas con puesto puesta puso ponia lucia luce usaba usa'.split(' '));
const LOOK_ADJ: Record<string, string> = {
  calvo: 'hair:ninguno', calva: 'hair:ninguno', barbudo: 'face:barba', alto: 'height:+', alta: 'height:+', bajito: 'height:-', bajita: 'height:-',
  gordo: 'build:+', gorda: 'build:+', musculoso: 'build:+', musculosa: 'build:+', rizado: 'hair:rizado', rizada: 'hair:rizado',
};

// ------------------------------------------------------------------ tokens
interface Tok {
  o: string;
  n: string;
  s: number;
  at: number; // posición en norm(frase)
  gap: string; // texto entre el token anterior (de la misma frase) y este
  start: boolean;
  cap: boolean;
  q: boolean; // dentro de diálogo
}

function tokenize(sentences: string[]): Tok[] {
  const toks: Tok[] = [];
  sentences.forEach((text, s) => {
    let prevEnd = 0;
    let inQ = false;
    let dashDialog = /^\s*[—–-]/.test(text);
    let dashes = 0;
    let first = true;
    for (const m of text.matchAll(/[\p{L}\p{N}]+/gu)) {
      const gap = text.slice(prevEnd, m.index);
      for (const ch of gap) {
        if (ch === '"') inQ = !inQ;
        else if (ch === '«' || ch === '“') inQ = true;
        else if (ch === '»' || ch === '”') inQ = false;
        else if (dashDialog && (ch === '—' || ch === '–')) dashes++;
      }
      const inDash = dashDialog && dashes % 2 === 1;
      toks.push({
        o: m[0],
        n: norm(m[0]),
        s,
        at: norm(text.slice(0, m.index)).length,
        gap: first ? '' : gap,
        start: first || /[.!?¡¿"«“—–:(]/.test(gap),
        cap: /^\p{Lu}/u.test(m[0]),
        q: inQ || inDash,
      });
      prevEnd = m.index! + m[0].length;
      first = false;
    }
  });
  return toks;
}
const spaceOnly = (g: string) => /^\s*$/.test(g);

function readNumber(t: Tok[], i: number): { v: number; len: number } | null {
  const a = t[i];
  if (!a) return null;
  if (/^\d{1,3}$/.test(a.n)) return { v: +a.n, len: 1 };
  const v = NUMS[a.n];
  if (v === undefined) return null;
  if (v >= 30 && v < 100 && t[i + 1]?.n === 'y' && t[i + 2] && NUMS[t[i + 2].n] !== undefined && NUMS[t[i + 2].n] < 10) return { v: v + NUMS[t[i + 2].n], len: 3 };
  return { v, len: 1 };
}

// ------------------------------------------------------------------ entidades
interface Ent {
  id: number;
  name: string | null;
  keys: Set<string>;
  oficio: RoleDef | null;
  rel: RoleDef | null;
  persona: RoleDef | null;
  label: string | null;
  gm: number; // pruebas de género masculino
  gf: number; // pruebas de género femenino
  age: AgeGroup | null;
  years: number | null;
  mentions: number[]; // índices de token
  plural: boolean;
  enemy: boolean;
  traits: string[];
  owner: Ent | null; // "su madre" → de quién
  narrator?: boolean;
  alias?: Ent; // fusionado en otra entidad
  /** Animal que es este personaje ("el gato", "un perro millonario"). */
  species?: Species;
}

export interface CastMember {
  def: CharacterDef;
  count: number;
  firstAt: number;
}

export interface CastAnalysis {
  cast: CastMember[];
  protagonistId: string;
  /** Por cada frase: qué personajes se nombran y en qué posición (del texto normalizado). */
  mentions: { id: string; at: number }[][];
  era: Era;
}

interface StoryCtx {
  era: Era;
  cold: boolean;
  hot: boolean;
  school: boolean;
  combat: boolean;
}

const ERA_RULES: [Era, string[], number][] = [
  ['guerra', ['guerra', 'soldado', 'trinchera', 'batalla', 'ejercito', 'peloton', 'tanque', 'bombardeo', 'al frente', 'el frente', 'nazi', 'sargento', 'teniente', 'fusil', 'rifle', 'granada', 'invasion', 'desembarco', 'cuartel', 'militar', 'tropas', 'bombas', 'metralla', 'artilleria', 'batallon', 'regimiento', 'campo de batalla', 'se alisto', 'reclut', 'uniforme militar', 'combate'], 1],
  ['medieval', ['caballero', 'castillo', 'reino', 'rey ', 'reina', 'principe', 'princesa', 'espada', 'dragon', 'aldea', 'armadura', 'edad media', 'medieval', 'hechicer', 'escudero', 'trono', 'vikingo', 'mazmorra', 'feudal', 'juglar', 'bruja', 'mago ', 'hada', 'elfo', 'orco', 'hace mil anos', 'hace siglos'], 1],
  ['antigua', ['romano', 'imperio romano', 'gladiador', 'faraon', 'piramide', 'egipto', 'antigua grecia', 'esparta', 'legionario', 'centurion', 'coliseo', 'emperador'], 1.2],
  ['oeste', ['vaquero', 'sheriff', 'salvaje oeste', 'lejano oeste', 'saloon', 'rancho', 'forajido', 'diligencia', 'pistolero'], 1.3],
  ['piratas', ['pirata', 'barco pirata', 'galeon', 'corsario', 'bucanero', 'isla del tesoro', 'cofre del tesoro', 'abordaje'], 1.2],
  ['futuro', ['nave espacial', 'robot', 'androide', 'futuro', 'galaxia', 'astronauta', 'alienigena', 'extraterrestre', 'laser', 'ciborg', 'teletransport', 'estacion espacial', 'ano 3000', 'ano 2500'], 1],
  ['prehistoria', ['cavernicola', 'dinosaurio', 'mamut', 'prehistoria', 'tribu', 'edad de piedra'], 1.3],
];
const MODERN = ['movil', 'telefono', 'whatsapp', 'instagram', 'youtube', 'tiktok', 'internet', 'ordenador', 'coche', 'autobus', 'metro ', 'oficina', 'television', 'redes sociales', 'aeropuerto', 'supermercado', 'portatil'];

function countStems(full: string, stems: string[]): number {
  let n = 0;
  for (const st of stems) if (findStem(full, [st]) >= 0) n++;
  return n;
}

export function detectEra(fullNorm: string): Era {
  let best: Era = 'actual';
  let bestScore = 0;
  for (const [era, stems, w] of ERA_RULES) {
    let sc = countStems(fullNorm, stems) * w;
    for (const m of fullNorm.matchAll(/(^|[^0-9])(1[0-9]{3}|20[0-9]{2})(?![0-9])/g)) {
      const y = +m[2];
      if (era === 'guerra' && ((y >= 1914 && y <= 1918) || (y >= 1936 && y <= 1945))) sc += 2;
      if (era === 'medieval' && y < 1500) sc += 2;
    }
    if (sc > bestScore) {
      bestScore = sc;
      best = era;
    }
  }
  const modern = countStems(fullNorm, MODERN);
  if (bestScore < 2 || (best !== 'guerra' && modern * 1.2 >= bestScore)) return 'actual';
  return best;
}

function storyContext(fullNorm: string): StoryCtx {
  return {
    era: detectEra(fullNorm),
    cold: countStems(fullNorm, ['nieve', 'nevaba', 'nevando', 'invierno', 'frio ', 'helad', 'ventisca', 'polo norte', 'congel']) >= 2,
    hot: countStems(fullNorm, ['playa', 'verano', 'calor', 'piscina', 'banador', 'bikini', 'sol abrasador']) >= 2,
    school: countStems(fullNorm, ['colegio', 'escuela', 'recreo', 'clase de', 'deberes', 'instituto']) >= 1,
    combat: countStems(fullNorm, ['dispar', 'combat', 'lucho', 'luchaba', 'batalla', 'trinchera', 'fusil', 'frente', 'peloton', 'ataque', 'bombas', 'se alisto']) >= 2,
  };
}

/** Lee toda la historia y crea el reparto con fichas coherentes. */
export function analyzeCast(project: Project, sentences: string[]): CastAnalysis {
  const t = tokenize(sentences);
  const fullNorm = norm(sentences.join(' '));
  const ctx = storyContext(fullNorm);
  const ents: Ent[] = [];
  const tokEnt = new Map<number, Ent>(); // token → entidad nombrada en ese token
  const newEnt = (p: Partial<Ent>): Ent => {
    const e: Ent = { id: ents.length, name: null, keys: new Set(), oficio: null, rel: null, persona: null, label: null, gm: 0, gf: 0, age: null, years: null, mentions: [], plural: false, enemy: false, traits: [], owner: null, ...p };
    ents.push(e);
    return e;
  };
  const real = (e: Ent): Ent => (e.alias ? real(e.alias) : e);

  // ---------------------------------------------------------------- 1) Nombres propios
  const consumed = new Set<number>();
  const nameEnt = new Map<string, Ent>();
  const isRoleTok = (i: number) => !!t[i] && ROLE_WORDS.has(t[i].n);
  for (let i = 0; i < t.length; i++) {
    const tk = t[i];
    if (consumed.has(i) || !tk.cap || !/^\p{Lu}\p{Ll}+$/u.test(tk.o)) continue;
    // Racha de palabras en mayúscula seguidas ("Segunda Guerra Mundial", "Juan Pérez")
    const run = [i];
    while (t[run[run.length - 1] + 1] && t[run[run.length - 1] + 1].s === tk.s && t[run[run.length - 1] + 1].cap && spaceOnly(t[run[run.length - 1] + 1].gap)) run.push(run[run.length - 1] + 1);
    for (const r of run) consumed.add(r);
    const words = run.filter((r) => !NOT_NAMES.has(t[r].n) && !isRoleTok(r));
    if (!words.length) continue;
    const allCap = run.length >= 2;
    const first = words[0];
    if (allCap && !KNOWN_NAMES.has(t[first].n)) continue; // nombre compuesto sin nombre de pila: lugar, evento u organización
    if (GEO_NAMES.has(t[first].n) && !KNOWN_NAMES.has(t[first].n)) continue;
    const key = t[first].n;
    const surname = words.slice(1).filter((r) => !KNOWN_NAMES.has(t[r].n));
    const given = allCap ? words.filter((r) => KNOWN_NAMES.has(t[r].n) && !surname.includes(r)) : [first];
    const name = given.map((r) => t[r].o).join(' ');
    let e = nameEnt.get(key);
    if (!e) {
      e = newEnt({ name });
      nameEnt.set(key, e);
      e.keys.add(key);
    }
    for (const r of surname) e.keys.add(t[r].n);
    e.mentions.push(first);
    tokEnt.set(first, e);
  }
  // Apellido suelto que aparece después ("Pérez") → misma persona
  for (let i = 0; i < t.length; i++) {
    if (tokEnt.has(i) || !t[i].cap) continue;
    const e = [...nameEnt.values()].find((x) => x.keys.has(t[i].n));
    if (e) {
      e.mentions.push(i);
      tokEnt.set(i, e);
    }
  }

  // Puntuación persona/lugar de cada nombre
  for (const [key, e] of nameEnt) {
    let person = KNOWN_NAMES.has(key) ? (AMBIGUOUS_NAMES.has(key) ? 1 : 3) : 0;
    let place = GEO_NAMES.has(key) ? 4 : 0;
    let mid = 0;
    for (const i of e.mentions) {
      const prev = t[i - 1]?.s === t[i].s ? t[i - 1] : undefined;
      const prev2 = t[i - 2]?.s === t[i].s ? t[i - 2] : undefined;
      const next = t[i + 1]?.s === t[i].s ? t[i + 1] : undefined;
      if (!t[i].start) mid++;
      else if (t[i].q && !KNOWN_NAMES.has(key)) place += 1; // "¡Quédatela!": mayúscula de inicio de diálogo
      if (prev && isRoleTok(i - 1) && spaceOnly(t[i].gap)) person += 3; // "el soldado Juan"
      if (prev && /^(llamad[oa]|apodad[oa]|llamo|llama|llamaba)$/.test(prev.n)) person += 3;
      if (prev && SAY.has(prev.n) && spaceOnly(t[i].gap)) person += 3; // "—Vamos —dijo Juan."
      // "Bruno y Lili", "Lili y Bruno": unido a un nombre de persona conocido
      const n2b = t[i + 2]?.s === t[i].s ? t[i + 2] : undefined;
      if ((prev?.n === 'y' && prev2 && KNOWN_NAMES.has(prev2.n)) || (next?.n === 'y' && n2b && KNOWN_NAMES.has(n2b.n))) person += 2;
      if (next && SAY.has(next.n)) person += 2;
      if (next && /,/.test(next.gap) && (next.n === 'un' || next.n === 'una') && isRoleTok(i + 2)) person += 3; // "Juan, un soldado"
      const n2 = t[i + 2]?.s === t[i].s ? t[i + 2] : undefined;
      if (next && COPULA.has(next.n) && spaceOnly(next.gap) && n2 && (n2.n === 'un' || n2.n === 'una') && t[i + 3]?.s === t[i].s && isRoleTok(i + 3)) person += 3; // "Elisha era un mecánico"
      if (prev && PLACE_PREP.has(prev.n)) place += 2;
      if (prev && (prev.n === 'a' || prev.n === 'de') && prev2 && MOTION.has(prev2.n)) place += 2;
      if (prev && (prev.n === 'de' || prev.n === 'del') && prev2 && PLACE_NOUNS.has(prev2.n)) place += 3;
      if (prev && (prev.n === 'los' || prev.n === 'las')) place += 2;
    }
    person += mid + (e.mentions.length > 1 ? 1 : 0);
    const ok = person > place && (KNOWN_NAMES.has(key) ? person >= 2 || mid > 0 : person >= 2);
    if (!ok) {
      for (const i of e.mentions) tokEnt.delete(i);
      nameEnt.delete(key);
      e.alias = undefined;
      e.mentions = [];
      e.name = null;
      e.keys.clear();
      (e as Ent & { dead?: boolean }).dead = true;
    }
  }
  const alive = (e: Ent) => !(e as Ent & { dead?: boolean }).dead;

  // ---------------------------------------------------------------- 2) Menciones de roles
  interface RM {
    i: number;
    len: number;
    hit: FormHit;
    g: G; // género efectivo
    det: string | null;
    ent: Ent | null;
    skip?: boolean;
    /** Animal que va delante del rol: "un gato astronauta" → el astronauta es un gato. */
    sp?: RM;
  }
  const rms: RM[] = [];
  for (let i = 0; i < t.length; i++) {
    if (tokEnt.has(i)) continue;
    let hit: FormHit | undefined;
    for (const L of [3, 2, 1]) {
      if (L > 1 && (!t[i + L - 1] || t[i + L - 1].s !== t[i].s)) continue;
      const k = t
        .slice(i, i + L)
        .map((x) => x.n)
        .join(' ');
      const h = FORM_INDEX.get(k);
      if (h && h.len === L) {
        hit = h;
        break;
      }
    }
    if (!hit) continue;
    const prev = t[i - 1]?.s === t[i].s ? t[i - 1] : undefined;
    const next = t[i + hit.len]?.s === t[i].s ? t[i + hit.len] : undefined;
    const n = t[i].n;
    // Determinante (saltando un adjetivo: "la joven soldado", "su viejo amigo")
    let det: string | null = null;
    let detGender: G = 'e';
    for (let k = 1; k <= 2; k++) {
      const p = t[i - k];
      if (!p || p.s !== t[i].s) break;
      if (isDet(p.n)) {
        det = p.n;
        detGender = DET_M.has(p.n) ? 'm' : DET_F.has(p.n) ? 'f' : 'e';
        break;
      }
      // "un perro millonario": el animal hace de adjetivo del rol que sigue
      const animalBefore = k === 1 && FORM_INDEX.get(p.n)?.role.kind === 'animal' && hit.role.kind !== 'animal';
      if (!ADJ_SKIP.has(p.n) && !animalBefore) break;
      if (animalBefore) continue;
      if (/a$/.test(p.n) && p.n !== 'joven') detGender = 'f';
    }
    const needDet = hit.role.det.has(hit.form);
    // "eran médicos", "eran gatos callejeros": plural justo tras el verbo, sin determinante
    if (needDet && !det && !(hit.plural && prev && COPULA.has(prev.n))) continue;
    // Vocativo dentro de un diálogo: "¡Todo a salvo, señores!", "Sí, señor."
    if (t[i].q && !det) {
      const after = t[i + hit.len];
      const vocBefore = t[i].start || /[,¡]\s*$/.test(t[i].gap);
      const vocAfter = !after || after.s !== t[i].s || !after.q || /^\s*[,!?.…]/.test(after.gap);
      if (vocBefore && vocAfter) continue;
    }
    // Usos que no son personajes
    // "quiere ser bombera", "soñaba con ser un gran cantante": es un deseo, no otro personaje
    {
      const p1 = t[i - 1]?.s === t[i].s ? t[i - 1] : undefined;
      const p2 = t[i - 2]?.s === t[i].s ? t[i - 2] : undefined;
      if (p1?.n === 'ser' || (p2?.n === 'ser' && p1 && (isDet(p1.n) || ADJ_SKIP.has(p1.n)))) continue;
    }
    if (n === 'madre' && next?.n === 'mia') continue; // "¡madre mía!"
    if (n === 'cabo' && next?.n === 'de') continue; // "al cabo de"
    if (n === 'general' && (prev?.n === 'en' || prev?.n === 'lo')) continue;
    if (hit.role.kind === 'persona' && ['nino', 'joven', 'pequeno', 'anciano', 'adolescente'].includes(hit.role.rel)) {
      if (prev && (prev.n === 'de' || prev.n === 'desde') && !det) continue; // "de niño"
      const back = t.slice(Math.max(0, i - 4), i).filter((x) => x.s === t[i].s).map((x) => x.n);
      if (back.includes('cuando') && back.some((w) => COPULA.has(w))) continue; // "cuando era niño"
    }
    // Adjetivo delante de otro rol o de un nombre: "un viejo amigo", "la joven Ana", "un soldado enemigo"
    if (hit.role.kind === 'persona' && next && spaceOnly(next.gap) && (ROLE_WORDS.has(next.n) || tokEnt.has(i + hit.len))) {
      if (hit.role.rel === 'persona') {
        // "una mujer policía", "un hombre lobo": da el género a lo siguiente
        rms.push({ i, len: hit.len, hit, g: hit.g, det, ent: null, skip: true });
      }
      continue;
    }
    // "un gato astronauta", "una perra policía": el animal pasa al rol que sigue
    if (hit.role.kind === 'animal' && next && spaceOnly(next.gap) && ROLE_WORDS.has(next.n) && FORM_INDEX.get(next.n)?.role.kind !== 'animal') {
      rms.push({ i, len: hit.len, hit, g: hit.g !== 'e' ? hit.g : detGender, det, ent: null, skip: true });
      continue;
    }
    if (hit.role.rel === 'enemigo' && prev && ROLE_WORDS.has(prev.n)) {
      const last = rms[rms.length - 1];
      if (last && last.i + last.len === i) last.hit = { ...last.hit }, (last as RM & { enemy?: boolean }).enemy = true;
      continue;
    }
    if (hit.role.id === 'policia' && n === 'policia' && det === 'la' && !(next && tokEnt.has(i + 1))) detGender = 'e'; // "la policía" = el cuerpo
    let g: G = hit.g === 'f' ? 'f' : detGender !== 'e' ? detGender : hit.g;
    // "una mujer policía"
    const before = rms[rms.length - 1];
    const glued = !!before?.skip && before.i + before.len === i;
    if (glued) g = before.g !== 'e' ? before.g : g;
    const sp = glued && before.hit.role.kind === 'animal' ? before : undefined;
    if (n === 'mujer' && det && DET_N.has(det) && !hit.plural) {
      // "su mujer" = su esposa
      hit = { ...FORM_INDEX.get('esposa')!, plural: false };
      g = 'f';
    }
    rms.push({ i, len: hit.len, hit, g, det, ent: null, sp });
  }
  const roleMentions = rms.filter((r) => !r.skip);
  const skipAt = new Set(rms.filter((r) => r.skip).map((r) => r.i));
  const skipTok = new Set(rms.filter((r) => r.skip).map((r) => t[r.i]));

  const fpWords = new Set(['yo', 'me', 'mi', 'conmigo', 'mis']);
  // ---------------------------------------------------------------- 3) Unir roles con nombres
  const giveRole = (e: Ent, rm: RM, strong: boolean) => {
    const r = rm.hit.role;
    if (r.kind === 'oficio') e.oficio = e.oficio && !strong ? e.oficio : r;
    else if (r.kind === 'persona') e.persona = r;
    else if (r.kind === 'animal') e.species = r.rel as Species;
    else e.rel = e.rel ?? r;
    if (rm.sp) e.species = rm.sp.hit.role.rel as Species;
    if (rm.g === 'm') e.gm += strong ? 4 : 2;
    if (rm.g === 'f') e.gf += strong ? 4 : 2;
    if ((rm as RM & { enemy?: boolean }).enemy) e.enemy = true;
    rm.ent = e;
    e.mentions.push(rm.i);
  };
  const subjectBefore = (i: number, sameSentence: boolean): Ent | null => {
    for (let k = i - 1; k >= 0; k--) {
      if (sameSentence && t[k].s !== t[i].s) return null;
      const e = tokEnt.get(k);
      if (e && alive(e)) return real(e);
      const rm = roleMentions.find((r) => r.i === k && r.ent);
      if (rm?.ent) return real(rm.ent);
    }
    return null;
  };
  /** Último personaje mencionado antes de i que no sea el narrador ("su hija" en un relato en primera persona). */
  const lastThirdPerson = (i: number): Ent | null => {
    for (let k = i - 1; k >= 0; k--) {
      const e = tokEnt.get(k) ?? roleMentions.find((r) => r.i === k && r.ent)?.ent;
      if (e && alive(e) && !real(e).narrator && !fpWords.has(t[k].n)) return real(e);
    }
    return null;
  };
  /** Token del que este rol es aposición ("Juan, un soldado", "Su jefa, una mujer"), o -1. */
  const appositionAnchor = (i: number): number => {
    let k = i - 1;
    let det: string | null = null;
    while (k >= 0 && t[k].s === t[i].s && k > i - 4 && (isDet(t[k].n) || ADJ_SKIP.has(t[k].n) || skipAt.has(k))) {
      if (isDet(t[k].n)) det = t[k].n;
      k--;
    }
    if (k < 0 || t[k].s !== t[i].s || !t[k + 1] || !/,/.test(t[k + 1].gap)) return -1;
    if (det && det !== 'un' && det !== 'una') return -1;
    return k;
  };
  const mentionOwner = (i: number): Ent | null => {
    const e = tokEnt.get(i);
    if (e && alive(e)) return real(e);
    const rm = roleMentions.find((r) => i >= r.i && i < r.i + r.len && r.ent);
    return rm?.ent ? real(rm.ent) : null;
  };
  for (const rm of roleMentions) {
    const i = rm.i;
    const after = i + rm.len;
    // a) "el soldado Juan", "su hermana Lucía", "la agente Laura"
    if (tokEnt.has(after) && t[after].s === t[i].s && spaceOnly(t[after].gap)) {
      giveRole(tokEnt.get(after)!, rm, true);
      continue;
    }
    // b) "un caballero llamado Arturo"
    if (t[after]?.s === t[i].s && /^(llamad[oa]|apodad[oa])$/.test(t[after].n) && tokEnt.has(after + 1)) {
      giveRole(tokEnt.get(after + 1)!, rm, true);
      continue;
    }
    // c) "Juan, un soldado de 19 años" (aposición con un/una: una enumeración "Juan, su madre y..." no cuenta)
    {
      const k = appositionAnchor(i);
      if (k >= 0 && tokEnt.has(k)) {
        giveRole(tokEnt.get(k)!, rm, true);
        continue;
      }
    }
  }

  // ---------------------------------------------------------------- 4) Roles sin nombre → personajes
  // Se recorren en orden de lectura: así "Era un empresario" se une al personaje del que se hablaba.
  const named = () => ents.filter((e) => e.name && alive(e) && !e.alias);
  const pending = roleMentions.filter((r) => !r.ent);
  for (const rm of pending) {
    const r = rm.hit.role;
    const i = rm.i;
    // "Su jefa, una mujer muy seria" → la misma persona
    {
      const k = appositionAnchor(i);
      const owner = k >= 0 ? mentionOwner(k) : null;
      if (owner) {
        giveRole(owner, rm, false);
        continue;
      }
    }
    // Atributo: "Juan era soldado", "trabajo de enfermera", "Era un niño de diez años"
    {
      const back = t.slice(Math.max(0, i - 4), i).filter((x) => x.s === t[i].s);
      const cop = back.findIndex((x) => COPULA.has(x.n));
      // "Bruno y Lili eran amigos": un plural tras el verbo describe a los sujetos, no es otro personaje
      if (cop >= 0 && rm.hit.plural && !back.some((x) => x.n === 'cuando') && !back.slice(cop + 1).some((x) => !isDet(x.n) && !ADJ_SKIP.has(x.n))) {
        // "Marcos y Luis eran soldados": la profesión es de los dos (sin tocar su género)
        if (r.kind === 'oficio' || r.kind === 'animal') {
          for (let k = i - 1; k >= 0 && t[k].s === t[i].s; k--) {
            const e = tokEnt.get(k);
            if (e && alive(e)) giveRole(real(e), { ...rm, g: 'e' }, false);
          }
        }
        continue;
      }
      // "Simba era un gato astronauta": el animal delante del rol no rompe el atributo
      if (cop >= 0 && !back.some((x) => x.n === 'cuando') && !rm.hit.plural && !back.slice(cop + 1).some((x) => !isDet(x.n) && !ADJ_SKIP.has(x.n) && x.n !== 'de' && !skipTok.has(x))) {
        const subj = subjectBefore(i - (back.length - cop), false);
        if (subj && alive(subj)) {
          giveRole(subj, rm, false);
          continue;
        }
      }
    }
    // ¿Un personaje con nombre ya tiene esa profesión? ("la policía llegó" + "la agente Laura")
    if (r.kind === 'oficio' && !['un', 'una', 'otro', 'otra'].includes(rm.det || '') && !rm.hit.plural) {
      const same = named().filter((e) => e.oficio?.rel === r.rel);
      if (same.length === 1) {
        rm.ent = same[0];
        same[0].mentions.push(rm.i);
        continue;
      }
    }
    // "el gato" después de "Michi, un gato": es Michi
    if (r.kind === 'animal' && !['un', 'una', 'otro', 'otra'].includes(rm.det || '') && !rm.hit.plural) {
      const same = named().filter((e) => e.species === r.rel);
      if (same.length === 1) {
        rm.ent = same[0];
        same[0].mentions.push(rm.i);
        continue;
      }
    }
    // "este hombre" / "esta mujer" al principio: es el protagonista (se resuelve luego)
    if (r.kind === 'persona' && (rm.det === 'este' || rm.det === 'esta') && r.rel !== 'anciano') {
      (rm as RM & { protag?: boolean }).protag = true;
      continue;
    }
    // "El hombre estaba agotado" tras nombrar a Juan → es Juan
    if (r.kind === 'persona' && (rm.det === 'el' || rm.det === 'la') && !rm.hit.plural) {
      const introduced = roleMentions.some((o) => o !== rm && o.i < rm.i && o.hit.form === rm.hit.form && o.ent && !o.ent.name);
      if (!introduced) {
        const prev = subjectBefore(rm.i, false);
        const pg = prev ? (prev.gf > prev.gm ? 'f' : 'm') : null;
        if (prev && prev.name && pg === (rm.g === 'e' ? pg : rm.g)) {
          rm.ent = prev;
          prev.mentions.push(rm.i);
          continue;
        }
      }
    }
    // Misma palabra o mismo rol ya visto → mismo personaje (salvo "otro/otra")
    const g = rm.g === 'e' ? null : rm.g;
    let e = ents.find(
      (x) =>
        alive(x) &&
        !x.name &&
        !x.alias &&
        (r.kind === 'animal' ? x.species === r.rel : (x.oficio ?? x.rel ?? x.persona)?.rel === r.rel) &&
        (g === null || (g === 'm' ? x.gf <= x.gm : x.gf >= x.gm) || x.gm + x.gf === 0) &&
        !['otro', 'otra'].includes(rm.det || ''),
    );
    if (!e) {
      e = newEnt({ plural: rm.hit.plural, label: labelOf(g === 'f' && rm.hit.g !== 'f' && rm.hit.plural ? rm.hit.form : rm.hit.form) });
      if (!rm.hit.plural) e.label = labelOf(rm.hit.form);
      if (r.kind === 'oficio') e.oficio = r;
      else if (r.kind === 'persona') e.persona = r;
      else if (r.kind === 'animal') e.species = r.rel as Species;
      else e.rel = r;
      if (rm.sp) {
        e.species = rm.sp.hit.role.rel as Species;
        if (!rm.hit.plural) e.label = labelOf(rm.sp.hit.form);
      }
    } else if (!rm.hit.plural && e.plural) {
      e.plural = false;
      e.label = labelOf(rm.hit.form);
    }
    if (rm.g === 'm') e.gm += 3;
    if (rm.g === 'f') e.gf += 3;
    if ((rm as RM & { enemy?: boolean }).enemy) e.enemy = true;
    e.mentions.push(rm.i);
    rm.ent = e;
    // Dueño de la relación: "su madre" → del sujeto de la frase o del protagonista
    if (r.kind !== 'oficio' || r.rel === 'oficial') e.owner = e.owner ?? subjectBefore(rm.i, true) ?? lastThirdPerson(rm.i);
  }

  // ---------------------------------------------------------------- 5) Narrador en primera persona
  const fp = t.filter((x) => !x.q && ['yo', 'me', 'mi', 'conmigo', 'mis'].includes(x.n));
  let narrator: Ent | null = null;
  if (fp.length >= 3 && fp.length >= named().reduce((a, e) => a + e.mentions.length, 0) * 0.6) {
    // "me llamo Ana" / "mi nombre es Ana"
    let nm: Ent | null = null;
    for (let i = 0; i < t.length - 2; i++) {
      if ((t[i].n === 'me' && /^llam/.test(t[i + 1].n)) || (t[i].n === 'nombre' && t[i + 1].n === 'es')) {
        const e = tokEnt.get(i + 2);
        if (e) nm = real(e);
      }
    }
    narrator = nm ?? newEnt({ label: 'Protagonista' });
    narrator.narrator = true;
    const seen = new Set(narrator.mentions.map((i) => t[i].s));
    for (const x of fp) {
      const i = t.indexOf(x);
      if (!seen.has(x.s)) {
        narrator.mentions.push(i);
        seen.add(x.s);
      }
    }
  }

  // ---------------------------------------------------------------- 6) Edades
  const setYears = (e: Ent | null, y: number) => {
    if (!e || y <= 0 || y > 120) return;
    e.years = y;
    e.age = ageFromYears(y);
  };
  for (let i = 0; i < t.length; i++) {
    const num = readNumber(t, i);
    if (!num) continue;
    const after = t[i + num.len];
    const trig = t[i - 1]?.s === t[i].s ? t[i - 1] : undefined;
    const sentenceHasYears = t.some((x) => x.s === t[i].s && x.n === 'anos');
    if (after && after.s === t[i].s && after.n === 'anos' && trig) {
      if (trig.n === 'de' && i >= 2) {
        let e: Ent | null = null;
        for (let k = i - 2; k >= i - 4 && k >= 0 && t[k].s === t[i].s && !e; k--) {
          e = mentionOwner(k);
          if (!e && (SAY.has(t[k].n) || COPULA.has(t[k].n) || /[,.;]/.test(t[k + 1].gap))) break;
        }
        setYears(e, num.v);
      } else if (/^(tenia|tiene|cumplio|cumplia|cumple|cumplir|tenian|tienen)$/.test(trig.n)) {
        setYears(subjectBefore(i - 1, true) ?? subjectBefore(i - 1, false), num.v);
      } else if (trig.n === 'con' || (trig.n === 'sus' && t[i - 2]?.n === 'a')) {
        let e: Ent | null = null;
        for (let k = i + num.len + 1; k < t.length && t[k].s === t[i].s; k++) if ((e = mentionOwner(k))) break;
        setYears(e ?? subjectBefore(i - 1, false), num.v);
      }
    } else if (sentenceHasYears && trig && /,/.test(t[i].gap) && (!after || after.s !== t[i].s || /[.;]/.test(after.gap))) {
      // "Pablo tenía ocho años y su hermana Lucía, seis."
      setYears(mentionOwner(i - 1), num.v);
    }
  }
  // Palabras de edad sueltas
  for (const x of t) {
    const e = /^(jubilad[oa]|octogenari[oa]|nonagenari[oa])$/.test(x.n) ? 'anciano' : /^(veinteaner[oa])$/.test(x.n) ? 'joven' : null;
    if (e) {
      const owner = subjectBefore(t.indexOf(x), true);
      if (owner && !owner.age) owner.age = e as AgeGroup;
    }
  }

  // ---------------------------------------------------------------- 7) Rasgos descritos en el texto
  const sentEnts = (s: number) => {
    const out: { i: number; e: Ent }[] = [];
    t.forEach((x, i) => {
      if (x.s !== s) return;
      const e = mentionOwner(i);
      if (e) out.push({ i, e });
    });
    return out;
  };
  let lastEnt: Ent | null = null;
  for (let s = 0; s < sentences.length; s++) {
    const here = sentEnts(s);
    const owner = (i: number): Ent | null => {
      const before = here.filter((h) => h.i < i);
      if (before.length) return before[before.length - 1].e;
      if (here.length) return here[0].e;
      return lastEnt;
    };
    t.forEach((x, i) => {
      if (x.s !== s || x.q) return;
      const prev = t.slice(Math.max(0, i - 3), i).filter((y) => y.s === s);
      const worn = prev.some((y) => WEAR.has(y.n) || y.n === 'de' || y.n === 'del');
      // Pelo: "pelo rubio", "melena larga", "de pelo canoso"
      if (/^(pelo|cabello|melena)$/.test(x.n)) {
        const nx = t[i + 1]?.s === s ? t[i + 1].n : '';
        const e = owner(i);
        if (e) {
          if (HAIR_COLORS[nx]) e.traits.push('hairColor:' + HAIR_COLORS[nx]);
          if (/^larg/.test(nx)) e.traits.push('hair:largo');
          if (/^cort/.test(nx)) e.traits.push('hair:corto');
          if (/^rizad/.test(nx)) e.traits.push('hair:rizado');
          if (/^(canos|blanc|gris)/.test(nx)) e.traits.push('hairColor:#d6d3d1');
        }
        return;
      }
      const hc = HAIR_COLORS[x.n];
      if (hc && /^(rubi|pelirroj|canos|castan|moren)/.test(x.n)) {
        // "un hombre rubio", "Ana, pelirroja", "era canoso"
        const e = owner(i);
        if (e && prev.length && (mentionOwner(i - 1) || prev.some((y) => COPULA.has(y.n) || y.n === 'y'))) e.traits.push('hairColor:' + hc);
        return;
      }
      const la = LOOK_ADJ[x.n];
      if (la) {
        const e = owner(i);
        if (e && (mentionOwner(i - 1) || prev.some((y) => COPULA.has(y.n)))) e.traits.push(la);
        return;
      }
      let gar = GARMENTS[x.n];
      if (x.n === 'gafas' && t[i + 1]?.n === 'de' && t[i + 2]?.n === 'sol') gar = 'face:gafas_sol';
      if (x.n === 'vestido' && !(t[i - 1] && isDet(t[i - 1].n))) {
        // "iba vestido de negro" → color de la ropa
        const c = t[i + 1]?.n === 'de' ? COLORS[t[i + 2]?.n ?? ''] : undefined;
        const e = owner(i);
        if (c && e) e.traits.push('topColor:' + c);
        return;
      }
      if (!gar || !worn) return;
      const e = owner(i);
      if (!e) return;
      e.traits.push(gar);
      // Color de la prenda: "un vestido rojo", "una chaqueta de cuero negra"
      for (let k = 1; k <= 3; k++) {
        const c = t[i + k]?.s === s ? COLORS[t[i + k].n.replace(/s$/, '')] ?? COLORS[t[i + k].n] : undefined;
        if (c) {
          const [kind] = gar.split(':');
          const field = kind === 'top' ? 'topColor' : kind === 'bottom' ? 'bottomColor' : kind === 'hat' ? 'hatColor' : kind === 'neck' ? 'neckColor' : kind === 'extra' ? 'extraColor' : null;
          if (field) e.traits.push(field + ':' + c);
          break;
        }
      }
    });
    if (here.length) lastEnt = here[here.length - 1].e;
  }

  // ---------------------------------------------------------------- 8) Género de cada personaje
  for (const e of ents) {
    if (!alive(e) || e.alias) continue;
    if (e.name) {
      const k = norm(e.name.split(' ')[0]);
      if (KNOWN_FEMALE.has(k)) e.gf += 2;
      else if (KNOWN_MALE.has(k)) e.gm += 2;
      else if (/a$/.test(k)) e.gf += 0.6;
      else if (/o$/.test(k)) e.gm += 0.6;
    }
    // Pronombres y adjetivos en frases donde solo aparece este personaje
    const ss = new Set(e.mentions.map((i) => t[i].s));
    for (const s of ss) {
      const others = sentEnts(s).filter((h) => h.e !== e);
      if (others.length) continue;
      const text = sentences[s].toLowerCase();
      if (/(^|[^\p{L}])él([^\p{L}]|$)/u.test(text)) e.gm += 0.5;
      if (/(^|[^\p{L}])ella([^\p{L}]|$)/u.test(text)) e.gf += 0.5;
      const words = t.filter((x) => x.s === s && !x.q).map((x) => x.n);
      for (let k = 1; k < words.length; k++) {
        if (!/^(estaba|estaba|estuvo|era|fue|se sentia|quedo|parecia|esta|es)$/.test(words[k - 1])) continue;
        const w = words[k];
        if (/(ad|id|os|ient|uert|eliz|ans)a$/.test(w) || /^(sola|cansada|asustada|nerviosa|contenta|preocupada|enfadada|sorprendida|emocionada|agotada|feliz)$/.test(w)) e.gf += 0.4;
        else if (/(ad|id|os|uert)o$/.test(w) || /^(solo|contento)$/.test(w)) e.gm += 0.4;
      }
    }
  }
  if (narrator) {
    const words = t.filter((x) => !x.q).map((x) => x.n);
    for (let k = 1; k < words.length; k++) {
      if (!/^(estaba|estoy|soy|era|me|quede|sentia|senti)$/.test(words[k - 1])) continue;
      const w = words[k];
      if (/(ad|id|os)a$/.test(w)) narrator.gf += 0.5;
      else if (/(ad|id|os)o$/.test(w)) narrator.gm += 0.5;
    }
  }

  // ---------------------------------------------------------------- 9) Protagonista
  const live = () => ents.filter((e) => alive(e) && !e.alias && e.mentions.length);
  // "el desván de su abuela", "el castillo del rey": se le nombra, pero no está en la escena
  const genitive = (i: number) => {
    const de = t[i - 1]?.n === 'del' ? i - 1 : t[i - 1] && isDet(t[i - 1].n) && t[i - 2]?.n === 'de' ? i - 2 : -1;
    return de > 0 && t[de - 1]?.s === t[i].s && POSSESSED.has(t[de - 1].n);
  };
  const present = (e: Ent) => e.narrator || e.mentions.some((i) => !genitive(i));
  const sentencesOf = (e: Ent) => new Set(e.mentions.filter((i) => !genitive(i)).map((i) => t[i].s)).size;
  const weight = (e: Ent) => sentencesOf(e) * 2 + (e.name ? 2 : 0) + (e.narrator ? 4 : 0) - (e.plural ? 2 : 0);
  const firstMention = (e: Ent) => Math.min(...e.mentions);
  let protag: Ent | null = narrator ?? [...named()].filter(present).sort((a, b) => weight(b) - weight(a) || firstMention(a) - firstMention(b))[0] ?? null;
  const demo = rms.filter((r) => (r as RM & { protag?: boolean }).protag);
  if (!protag) {
    const cands = live().filter((e) => !e.plural && e.rel?.kind !== 'familia' && present(e));
    protag = cands.sort((a, b) => weight(b) - weight(a) || firstMention(a) - firstMention(b))[0] ?? null;
  }
  if (!protag) protag = newEnt({ label: 'Protagonista' });
  for (const rm of demo) {
    protag.mentions.push(rm.i);
    if (rm.g === 'm') protag.gm += protag.name ? 1 : 3;
    if (rm.g === 'f') protag.gf += protag.name ? 1 : 3;
    if (!protag.persona) protag.persona = rm.hit.role;
  }
  if (protag.gm + protag.gf === 0) {
    // Pronombres en toda la historia
    const txt = sentences.join(' ').toLowerCase();
    protag.gm += (txt.match(/(^|[^\p{L}])él([^\p{L}]|$)/gu) || []).length * 0.3;
    protag.gf += (txt.match(/(^|[^\p{L}])ella([^\p{L}]|$)/gu) || []).length * 0.3;
  }

  // ---------------------------------------------------------------- 10) Coherencia según el contexto
  const genderOf = (e: Ent): Gender => {
    if (e.gm === 0 && e.gf === 0) {
      const dg = (e.oficio ?? e.rel ?? e.persona)?.dg;
      return dg ?? 'hombre';
    }
    return e.gf > e.gm ? 'mujer' : 'hombre';
  };
  const ageOrder: AgeGroup[] = ['bebe', 'nino', 'adolescente', 'joven', 'adulto', 'anciano'];
  const ageOf = (e: Ent, depth = 0): AgeGroup => {
    if (e.age) return e.age;
    const owner = e.owner && e.owner !== e && depth < 3 ? ageOf(e.owner, depth + 1) : protag && protag !== e && depth < 3 ? ageOf(protag, depth + 1) : 'adulto';
    const rel = e.rel?.rel;
    if (rel === 'hijo') return owner === 'anciano' ? 'adulto' : owner === 'adulto' ? 'nino' : 'bebe';
    if (rel === 'madre' || rel === 'padre') return owner === 'anciano' ? 'anciano' : 'adulto';
    if (rel && ['hermano', 'amigo', 'companero', 'novio', 'primo', 'vecino'].includes(rel) && !e.oficio) return owner === 'anciano' && rel === 'hermano' ? 'anciano' : owner;
    const fromRole = (e.persona ?? e.oficio ?? e.rel)?.age;
    if (fromRole) return fromRole;
    if (e.oficio?.id === 'estudiante' && ctx.school) return 'nino';
    return 'adulto';
  };
  const ownerOficio = (e: Ent): RoleDef | null => {
    const o = e.owner && e.owner !== e ? e.owner : protag !== e ? protag : null;
    return o?.oficio ?? null;
  };
  const roleOf = (e: Ent): string => {
    if (e.oficio) return e.oficio.id;
    const rel = e.rel?.rel;
    // Un compañero de un soldado o de una policía tiene su misma profesión
    if (rel === 'companero' || rel === 'enemigo') {
      const o = ownerOficio(e);
      if (o && o.id !== 'jefe') return o.id === 'oficial' ? 'soldado' : o.id;
    }
    if (ctx.era === 'guerra') {
      const age = ageOf(e);
      const adultMale = genderOf(e) === 'hombre' && (age === 'joven' || age === 'adulto');
      if (adultMale && (rel === 'companero' || rel === 'enemigo' || e.enemy || (e === protag && ctx.combat && !e.rel))) return 'soldado';
    }
    if (e.enemy && ctx.era === 'guerra') return 'soldado';
    return 'civil';
  };

  // ---------------------------------------------------------------- 11) Fichas y aspecto
  // Solo personajes que la historia pone en escena (no se inventa a nadie)
  const people = live()
    .filter((e) => e === protag || present(e))
    .sort((a, b) => (a === protag ? -1 : b === protag ? 1 : weight(b) - weight(a) || firstMention(a) - firstMention(b)))
    .slice(0, 6);
  if (!people.includes(protag)) people.unshift(protag);

  const existing = project.characters.filter((c) => norm(c.name) !== 'narrador');
  const used = new Set<string>();
  const labels = new Map<string, number>();
  const cast: CastMember[] = [];
  const entDef = new Map<Ent, CharacterDef>();
  people.forEach((e, idx) => {
    let name = e.name ?? e.label ?? 'Personaje';
    if (!e.name) {
      const k = norm(name);
      const n = (labels.get(k) ?? 0) + 1;
      labels.set(k, n);
      if (n > 1) name = `${name} ${n}`;
    }
    const profile: CharacterProfile = {
      gender: genderOf(e),
      age: ageOf(e),
      years: e.years,
      role: roleOf(e),
      era: ctx.era,
      enemy: e.enemy,
      traits: [...new Set(e.traits)],
      auto: true,
      lookSig: null,
    };
    if (e.species && e.species !== 'humano') profile.traits.push(`especie:${e.species}`);
    if (ctx.cold) profile.traits.push('clima:frio');
    if (ctx.hot) profile.traits.push('clima:calor');
    let def = existing.find((c) => norm(c.name) === norm(name) && !used.has(c.id));
    if (!def && e === protag) def = existing.find((c) => norm(c.name) === 'protagonista' && !used.has(c.id));
    def = def ? reuseCharacter(def, name, profile, idx) : createCharacter(name, profile, idx);
    used.add(def.id);
    entDef.set(e, def);
    cast.push({ def, count: e.mentions.length, firstAt: e.mentions.length ? t[firstMention(e)].s : 0 });
  });

  // Menciones por frase para colocar a los personajes en cada escena
  const mentions: { id: string; at: number }[][] = sentences.map(() => []);
  for (const [e, def] of entDef) {
    for (const i of e.mentions) {
      const tk = t[i];
      if (!tk) continue;
      if (genitive(i)) continue;
      mentions[tk.s].push({ id: def.id, at: tk.at });
    }
  }
  for (const m of mentions) m.sort((a, b) => a.at - b.at);
  return { cast, protagonistId: entDef.get(protag)!.id, mentions, era: ctx.era };
}

// ------------------------------------------------------------------ diseño del aspecto
const LOOK_KEYS = ['lineColor', 'skinColor', 'top', 'topColor', 'bottom', 'bottomColor', 'shoes', 'shoesColor', 'hair', 'hairColor', 'hat', 'hatColor', 'face', 'neck', 'neckColor', 'extra', 'extraColor', 'height', 'build', 'headSize', 'cheeks'] as const;
type Look = Pick<CharacterDef, (typeof LOOK_KEYS)[number]> & { species: Species | undefined };

export function lookSignature(def: Partial<CharacterDef>): string {
  const sig = LOOK_KEYS.map((k) => {
    const v = def[k];
    return typeof v === 'number' ? v.toFixed(3) : String(v);
  }).join('|');
  // el animal solo entra en la firma si lo hay (las fichas antiguas siguen siendo válidas)
  return def.species && def.species !== 'humano' ? `${sig}|${def.species}` : sig;
}

/** Colores de pelaje de cada animal (claros, para que los ojos negros se vean bien). */
const FUR: Record<Exclude<Species, 'humano'>, string[]> = {
  gato: ['#f6a75c', '#c3c7ce', '#fdfdfd', '#e9c9a0'],
  perro: ['#d9a066', '#f1dcc0', '#fdfdfd', '#c49563'],
  conejo: ['#fdfdfd', '#e7e2dc', '#dcc7a8'],
  oso: ['#b07d52', '#9a6a43', '#c59a6e'],
  raton: ['#c9ccd1', '#b8bcc3', '#d6d0c8'],
  zorro: ['#ee8c3e', '#e3803a'],
  leon: ['#e8b462', '#ddb25f'],
  cerdo: ['#f8b9c5', '#f4a9b9'],
  mono: ['#a8774f', '#97684a'],
  dinosaurio: ['#8fd18a', '#9ccf6e', '#7fc7a4'],
  pajaro: ['#fde68a', '#93c5fd', '#fdfdfd', '#fdba74'],
};

/** ¿El usuario ha retocado a mano el aspecto que se diseñó desde la ficha? */
export function lookEdited(def: CharacterDef): boolean {
  return !!def.profile?.lookSig && def.profile.lookSig !== lookSignature(def);
}

function createCharacter(name: string, profile: CharacterProfile, idx: number): CharacterDef {
  const look = designLook(profile, idx);
  return makeCharacter({ name, ...look, profile: { ...profile, lookSig: lookSignature(look) } });
}

const PLACEHOLDERS = new Set(['protagonista', 'amigo', 'jefe', 'ella', 'personaje']);

function sameProfile(a: CharacterProfile, b: CharacterProfile) {
  return a.gender === b.gender && a.age === b.age && a.role === b.role && a.era === b.era && a.enemy === b.enemy && a.traits.join() === b.traits.join();
}

/** Reutiliza un personaje del proyecto (mismo id) sin pisar los retoques del usuario. */
function reuseCharacter(def: CharacterDef, name: string, profile: CharacterProfile, idx: number): CharacterDef {
  const old = def.profile;
  const untouchedPlaceholder = !old && PLACEHOLDERS.has(norm(def.name));
  if (old && !old.auto) return { ...def, name: def.name }; // ficha hecha a mano: se respeta
  if (old && lookEdited(def)) return { ...def, profile: { ...profile, lookSig: old.lookSig } }; // aspecto retocado: se respeta
  if (old && sameProfile(old, profile)) return def;
  if (old || untouchedPlaceholder) {
    const look = designLook(profile, idx);
    return { ...def, name, ...look, profile: { ...profile, lookSig: lookSignature(look) } };
  }
  // Personaje creado a mano sin ficha: se conserva su aspecto y se le añade la ficha
  return { ...def, profile: { ...profile, auto: false, lookSig: null } };
}

const ERA_COLORS: Record<Era, string[]> = {
  actual: PALETTE,
  guerra: ['#6b4f3a', '#4b5563', '#7c6f5b', '#3f4a5a', '#8a7a63', '#5b4636'],
  medieval: ['#7c5c3b', '#4d6b3c', '#8b3a2e', '#5a4a7a', '#9a8456', '#3f5f6f'],
  antigua: ['#f5f5f4', '#e7e5e4', '#b91c1c', '#d6c7a1', '#f8fafc'],
  oeste: ['#92400e', '#7c2d12', '#a16207', '#57534e', '#1e3a8a', '#9a3412'],
  piratas: ['#f8fafc', '#7f1d1d', '#1f2937', '#92400e', '#1e3a8a'],
  futuro: ['#cbd5e1', '#94a3b8', '#e2e8f0', '#a5b4fc', '#67e8f9'],
  prehistoria: ['#8b5a2b', '#7a4e2d', '#6b4423', '#a0703a'],
};
const HAIR_PALETTE = ['#2b1d14', '#4a2c1a', '#111111', '#7c4a1e', '#a16207', '#3b2416'];
const PANTS = ['#1e3a8a', '#1e293b', '#374151', '#44403c', '#0f172a'];

/**
 * Diseña el aspecto completo a partir de la ficha. Es determinista: la misma ficha y el mismo
 * número de variante dan siempre el mismo personaje.
 */
export function designLook(p: CharacterProfile, variant = 0): Look {
  const v = Math.abs(Math.round(variant));
  const pick = <T,>(a: readonly T[], k = 0): T => a[(v + k) % a.length];
  const fem = p.gender === 'mujer';
  const pal = ERA_COLORS[p.era] ?? PALETTE;
  const L: Look = {
    lineColor: '#141414',
    skinColor: '#ffffff',
    top: 'camiseta',
    topColor: pick(pal, 0),
    bottom: 'pantalon',
    bottomColor: pick(PANTS, 1),
    shoes: true,
    shoesColor: '#111111',
    hair: fem ? pick(['largo', 'coleta', 'mono', 'largo', 'rizado'] as const) : pick(['corto', 'pincho', 'flequillo', 'corto'] as const),
    hairColor: pick(HAIR_PALETTE, 2),
    hat: 'ninguno',
    hatColor: '#dc2626',
    face: 'ninguno',
    neck: 'ninguno',
    neckColor: '#b91c1c',
    extra: 'ninguno',
    extraColor: '#7c2d12',
    height: fem ? 0.96 : 1.02,
    build: 1,
    headSize: 1,
    cheeks: fem,
    species: undefined,
  };
  // ---- Edad
  switch (p.age) {
    case 'bebe':
      Object.assign(L, { height: 0.75, headSize: 1.3, hair: 'ninguno', bottom: 'ninguno', shoes: false, cheeks: true, top: 'camiseta', topColor: pick(['#fde68a', '#bae6fd', '#fbcfe8', '#bbf7d0']) });
      break;
    case 'nino':
      Object.assign(L, { height: 0.78, headSize: 1.18, cheeks: true, hair: fem ? pick(['coleta', 'largo'] as const) : pick(['pincho', 'flequillo', 'corto'] as const) });
      break;
    case 'adolescente':
      Object.assign(L, { height: 0.9, headSize: 1.06, hair: fem ? pick(['coleta', 'largo'] as const) : pick(['flequillo', 'pincho'] as const) });
      break;
    case 'anciano':
      Object.assign(L, {
        height: fem ? 0.9 : 0.93,
        hair: fem ? pick(['mono', 'rizado'] as const) : pick(['corto', 'ninguno'] as const),
        hairColor: pick(['#d6d3d1', '#e7e5e4', '#a8a29e']),
        face: fem ? pick(['gafas', 'ninguno'] as const) : pick(['bigote', 'gafas', 'barba'] as const),
      });
      break;
  }
  const child = p.age === 'bebe' || p.age === 'nino';
  const old = p.age === 'anciano';
  // ---- Ropa de diario según la época
  const civil = () => {
    switch (p.era) {
      case 'guerra':
        if (child) Object.assign(L, { top: 'camisa', bottom: fem ? 'falda' : 'corto', topColor: pick(pal), bottomColor: '#4b5563' });
        else if (fem) Object.assign(L, { top: 'vestido', bottom: 'ninguno', topColor: pick(pal), hair: old ? L.hair : pick(['mono', 'rizado', 'largo'] as const), shoes: true });
        else Object.assign(L, { top: pick(['camisa', 'chaqueta', 'jersey'] as const), topColor: pick(pal), bottomColor: pick(['#44403c', '#57534e', '#3f3f46']), hat: pick(['boina', 'ninguno'] as const), hatColor: '#3f3f46' });
        break;
      case 'medieval':
      case 'antigua':
        Object.assign(L, { top: 'tunica', topColor: pick(pal), bottom: fem ? 'ninguno' : 'pantalon', bottomColor: '#57534e', shoesColor: '#78350f' });
        if (fem && !child) L.hair = old ? L.hair : pick(['mono', 'largo', 'coleta'] as const);
        break;
      case 'prehistoria':
        Object.assign(L, { top: 'tunica', topColor: pick(pal), bottom: 'ninguno', shoes: false, hair: fem ? 'largo' : 'rizado', hairColor: '#3b2416', face: fem || child ? 'ninguno' : 'barba' });
        break;
      case 'oeste':
        if (fem) Object.assign(L, { top: 'vestido', bottom: 'ninguno', topColor: pick(pal) });
        else Object.assign(L, { top: 'camisa', topColor: pick(pal), bottomColor: '#1e3a8a', hat: child ? 'ninguno' : 'vaquero', hatColor: '#78350f', neck: 'bufanda', neckColor: '#b91c1c' });
        break;
      case 'piratas':
        Object.assign(L, { top: 'camisa', topColor: '#f8fafc', bottom: fem ? 'falda' : 'pantalon', bottomColor: '#1f2937', neck: 'bufanda', neckColor: pick(['#b91c1c', '#1e3a8a']) });
        break;
      case 'futuro':
        Object.assign(L, { top: 'chaqueta', topColor: pick(pal), bottom: 'pantalon', bottomColor: '#334155' });
        break;
      default:
        if (p.age === 'bebe') break;
        if (child) {
          if (fem) Object.assign(L, pick([{ top: 'vestido', bottom: 'ninguno' }, { top: 'camiseta', bottom: 'falda', bottomColor: '#1d4ed8' }, { top: 'camiseta', bottom: 'pantalon' }]));
          else Object.assign(L, { top: pick(['camiseta', 'sudadera'] as const), bottom: 'corto', bottomColor: '#1d4ed8' });
          if (p.traits.length === 0 && v % 2 === 0) Object.assign(L, { extra: 'mochila', extraColor: '#dc2626' });
        } else if (p.age === 'adolescente') {
          Object.assign(L, { top: pick(['sudadera', 'camiseta'] as const), bottom: 'pantalon', bottomColor: '#1e3a8a' });
        } else if (old) {
          if (fem) Object.assign(L, pick([{ top: 'jersey', bottom: 'falda', bottomColor: '#44403c' }, { top: 'vestido', bottom: 'ninguno' }, { top: 'chaqueta', bottom: 'falda', bottomColor: '#57534e' }]));
          else Object.assign(L, { top: pick(['jersey', 'chaqueta', 'camisa'] as const), bottom: 'pantalon', bottomColor: '#44403c' });
          if (p.years === null || p.years >= 75) Object.assign(L, { extra: 'baston', extraColor: '#78350f' });
        } else if (fem) {
          Object.assign(L, pick([{ top: 'camiseta', bottom: 'pantalon' }, { top: 'jersey', bottom: 'falda', bottomColor: '#1f2937' }, { top: 'vestido', bottom: 'ninguno' }, { top: 'chaqueta', bottom: 'pantalon' }, { top: 'camisa', bottom: 'falda', bottomColor: '#334155' }]));
        } else {
          Object.assign(L, { top: pick(['camiseta', 'camisa', 'sudadera', 'chaqueta'] as const), bottom: 'pantalon' });
        }
    }
  };
  const ancientEra = p.era === 'medieval' || p.era === 'antigua';
  const uniform = p.enemy ? '#6b7280' : p.era === 'actual' ? '#6b7046' : '#556b2f';
  const helmet = p.enemy ? '#4b5563' : '#4b5320';
  const tie = (c = '#b91c1c') => (fem ? { neck: 'collar' as const, neckColor: '#e5e7eb' } : { neck: 'corbata' as const, neckColor: c });
  const coverHair = () => {
    if (L.hair === 'largo' || L.hair === 'rizado' || L.hair === 'mono') L.hair = fem ? 'coleta' : 'corto';
  };
  switch (p.role) {
    case 'soldado':
      if (ancientEra) Object.assign(L, { top: 'armadura', topColor: '#9ca3af', bottom: 'pantalon', bottomColor: '#57534e', hat: 'yelmo', hatColor: '#9ca3af', extra: 'espada', extraColor: '#57534e', shoesColor: '#44403c' });
      else if (p.era === 'oeste') Object.assign(L, { top: 'militar', topColor: '#1e3a5f', bottom: 'pantalon', bottomColor: '#1e3a5f', hat: 'gorra_militar', hatColor: '#1e3a5f' });
      else if (p.era === 'piratas') Object.assign(L, { top: 'camisa', topColor: '#f8fafc', bottomColor: '#1f2937', hat: 'pirata', hatColor: '#111827', neck: 'bufanda', neckColor: '#b91c1c', extra: 'espada', extraColor: '#9ca3af' });
      else if (p.era === 'futuro') Object.assign(L, { top: 'militar', topColor: '#64748b', bottom: 'pantalon', bottomColor: '#475569', hat: 'casco_militar', hatColor: '#475569', extra: 'fusil', extraColor: '#1f2937' });
      else Object.assign(L, { top: 'militar', topColor: uniform, bottom: 'pantalon', bottomColor: uniform, shoesColor: '#2b2116', hat: 'casco_militar', hatColor: helmet, extra: 'fusil', extraColor: '#6b4423', neck: 'ninguno' });
      coverHair();
      break;
    case 'oficial':
      if (ancientEra) Object.assign(L, { top: 'armadura', topColor: '#a8a29e', hat: 'yelmo', hatColor: '#ca8a04', extra: 'capa', extraColor: '#991b1b', bottomColor: '#57534e' });
      else if (p.era === 'piratas') Object.assign(L, { top: 'chaqueta', topColor: '#7f1d1d', bottomColor: '#1f2937', hat: 'pirata', hatColor: '#111827', face: 'parche', extra: 'espada', extraColor: '#9ca3af' });
      else Object.assign(L, { top: 'militar', topColor: uniform, bottom: 'pantalon', bottomColor: uniform, shoesColor: '#2b2116', hat: 'gorra_militar', hatColor: p.era === 'actual' ? '#3f4a2a' : helmet, face: !fem && !child && L.face === 'ninguno' ? pick(['bigote', 'ninguno'] as const) : L.face });
      coverHair();
      break;
    case 'policia':
      if (ancientEra) Object.assign(L, { top: 'armadura', topColor: '#9ca3af', hat: 'yelmo', hatColor: '#9ca3af', extra: 'espada', extraColor: '#57534e' });
      else Object.assign(L, { top: 'uniforme', topColor: '#1e3a8a', bottom: 'pantalon', bottomColor: '#0f172a', hat: 'policia', hatColor: '#1e3a8a' });
      coverHair();
      break;
    case 'detective':
      Object.assign(L, { top: 'chaqueta', topColor: '#a8a29e', bottom: 'pantalon', bottomColor: '#44403c', ...tie('#7f1d1d'), face: pick(['gafas_sol', 'ninguno'] as const) });
      break;
    case 'bombero':
      Object.assign(L, { top: 'uniforme', topColor: '#1f2937', bottom: 'pantalon', bottomColor: '#1f2937', hat: 'bombero', hatColor: '#dc2626' });
      coverHair();
      break;
    case 'medico':
      Object.assign(L, { top: 'bata', topColor: '#60a5fa', bottom: 'pantalon', bottomColor: '#64748b', face: L.face === 'ninguno' ? pick(['gafas', 'ninguno'] as const) : L.face });
      break;
    case 'enfermero':
      Object.assign(L, { top: 'camisa', topColor: '#38bdf8', bottom: 'pantalon', bottomColor: '#38bdf8' });
      break;
    case 'cientifico':
      Object.assign(L, { top: 'bata', topColor: '#a7f3d0', bottom: 'pantalon', bottomColor: '#374151', face: 'gafas', hair: fem ? L.hair : pick(['rizado', 'pincho', 'ninguno'] as const) });
      break;
    case 'profesor':
      Object.assign(L, { top: pick(['jersey', 'chaqueta'] as const), topColor: pick(['#7c2d12', '#365314', '#1e3a8a']), bottom: fem ? 'falda' : 'pantalon', bottomColor: '#374151', face: 'gafas' });
      break;
    case 'estudiante':
      Object.assign(L, { top: pick(['sudadera', 'camiseta'] as const), bottom: 'pantalon', extra: 'mochila', extraColor: pick(['#dc2626', '#2563eb', '#16a34a']) });
      break;
    case 'jefe':
    case 'politico':
      Object.assign(L, { top: 'traje', topColor: pick(['#1f2937', '#0f172a', '#334155']), bottom: fem ? pick(['falda', 'pantalon'] as const) : 'pantalon', bottomColor: '#111827', ...tie(pick(['#b91c1c', '#1d4ed8', '#7e22ce'])) });
      if (!fem && !child && L.face === 'ninguno' && p.age !== 'joven') L.face = pick(['bigote', 'ninguno', 'gafas'] as const);
      if (!fem && L.hair !== 'ninguno') L.hair = 'corto';
      break;
    case 'abogado':
      Object.assign(L, { top: 'traje', topColor: '#111827', bottom: fem ? 'falda' : 'pantalon', bottomColor: '#111827', ...tie('#1d4ed8'), extra: 'maletin', extraColor: '#78350f' });
      break;
    case 'juez':
      Object.assign(L, { top: 'tunica', topColor: '#111827', bottom: 'pantalon', bottomColor: '#111827', face: 'gafas', neck: 'pajarita', neckColor: '#f8fafc' });
      break;
    case 'cocinero':
      Object.assign(L, { top: 'bata', topColor: '#ffffff', bottom: 'pantalon', bottomColor: '#1f2937', hat: 'chef', hatColor: '#ffffff', neck: 'pajarita', neckColor: '#dc2626' });
      break;
    case 'camarero':
      Object.assign(L, { top: 'camisa', topColor: '#f8fafc', bottom: 'pantalon', bottomColor: '#111827', neck: 'pajarita', neckColor: '#111827' });
      break;
    case 'dependiente':
      Object.assign(L, { top: 'camisa', topColor: pick(['#0ea5e9', '#16a34a', '#dc2626']), bottom: 'pantalon', bottomColor: '#1f2937' });
      break;
    case 'conductor':
      Object.assign(L, { top: 'camisa', topColor: '#475569', bottom: 'pantalon', bottomColor: '#1f2937', hat: 'gorra', hatColor: '#1f2937' });
      break;
    case 'obrero':
      Object.assign(L, { top: 'camiseta', topColor: '#f97316', bottom: 'pantalon', bottomColor: '#1e3a8a', hat: 'casco', hatColor: '#facc15' });
      break;
    case 'granjero':
      if (ancientEra) Object.assign(L, { top: 'tunica', topColor: pick(ERA_COLORS.medieval), bottomColor: '#57534e' });
      else Object.assign(L, { top: 'camisa', topColor: '#b45309', bottom: 'pantalon', bottomColor: '#1e3a8a', hat: 'vaquero', hatColor: '#d4a373' });
      break;
    case 'pescador':
      Object.assign(L, { top: 'jersey', topColor: '#1e3a8a', bottom: 'pantalon', bottomColor: '#374151', hat: 'gorro', hatColor: '#dc2626', face: !fem && !child ? 'barba' : L.face });
      break;
    case 'piloto':
      if (p.era === 'guerra') Object.assign(L, { top: 'chaqueta', topColor: '#6b4f2a', bottom: 'pantalon', bottomColor: '#57534e', hat: 'gorro', hatColor: '#6b4f2a', neck: 'bufanda', neckColor: '#f8fafc' });
      else Object.assign(L, { top: 'traje', topColor: '#1e3a8a', bottom: 'pantalon', bottomColor: '#1e3a8a', hat: 'gorra_militar', hatColor: '#1e3a8a', ...tie('#111827') });
      break;
    case 'periodista':
      Object.assign(L, { top: 'chaqueta', topColor: pick(['#334155', '#7c2d12', '#1d4ed8']), bottom: 'pantalon' });
      break;
    case 'artista':
      Object.assign(L, { top: 'chaqueta', topColor: pick(['#7c3aed', '#db2777', '#111827']), bottom: 'pantalon', bottomColor: '#111827', face: pick(['gafas_sol', 'ninguno'] as const) });
      break;
    case 'deportista':
      Object.assign(L, { top: 'camiseta', topColor: pick(['#dc2626', '#2563eb', '#16a34a', '#facc15']), bottom: 'corto', bottomColor: '#f8fafc' });
      break;
    case 'religioso':
      Object.assign(L, { top: 'tunica', topColor: fem ? '#1f2937' : '#111827', bottom: 'pantalon', bottomColor: '#111827', neck: fem ? 'ninguno' : 'collar', neckColor: '#f8fafc' });
      break;
    case 'astronauta':
      Object.assign(L, { top: 'uniforme', topColor: '#e5e7eb', bottom: 'pantalon', bottomColor: '#d1d5db', hat: 'casco', hatColor: '#f8fafc', extra: 'mochila', extraColor: '#9ca3af' });
      coverHair();
      break;
    case 'vaquero':
      Object.assign(L, { top: 'camisa', topColor: '#92400e', bottom: 'pantalon', bottomColor: '#1e3a8a', hat: 'vaquero', hatColor: '#78350f', neck: 'bufanda', neckColor: '#b91c1c', shoesColor: '#78350f' });
      break;
    case 'forajido':
      Object.assign(L, { top: 'camisa', topColor: '#1f2937', bottom: 'pantalon', bottomColor: '#44403c', hat: 'vaquero', hatColor: '#111827', neck: 'bufanda', neckColor: '#7f1d1d', face: fem ? L.face : pick(['bigote', 'barba'] as const), shoesColor: '#3f2a14' });
      break;
    case 'pirata':
      Object.assign(L, { top: 'camisa', topColor: '#f8fafc', bottom: 'pantalon', bottomColor: '#1f2937', hat: 'pirata', hatColor: '#111827', neck: 'bufanda', neckColor: '#b91c1c', extra: 'espada', extraColor: '#9ca3af', face: !fem ? pick(['parche', 'barba', 'ninguno'] as const) : L.face });
      break;
    case 'rey':
      if (fem) Object.assign(L, { top: 'vestido', topColor: '#7e22ce', bottom: 'ninguno', hat: 'corona', hatColor: '#facc15', extra: 'capa', extraColor: '#581c87', hair: 'mono' });
      else Object.assign(L, { top: 'traje', topColor: '#7f1d1d', bottom: 'pantalon', bottomColor: '#450a0a', hat: 'corona', hatColor: '#facc15', extra: 'capa', extraColor: '#991b1b', face: child || p.age === 'joven' ? 'ninguno' : 'barba' });
      break;
    case 'principe':
      if (fem) Object.assign(L, { top: 'vestido', topColor: '#f472b6', bottom: 'ninguno', hat: 'corona', hatColor: '#facc15', hair: 'largo', hairColor: L.hairColor === '#111111' ? '#e3b04b' : L.hairColor });
      else Object.assign(L, { top: 'traje', topColor: '#1d4ed8', bottom: 'pantalon', bottomColor: '#1e293b', hat: 'corona', hatColor: '#facc15', extra: 'capa', extraColor: '#1e40af' });
      break;
    case 'caballero':
      if (p.era === 'actual' || p.era === 'futuro') Object.assign(L, { top: 'traje', topColor: '#1f2937', bottom: 'pantalon', bottomColor: '#111827', ...tie() });
      else Object.assign(L, { top: 'armadura', topColor: '#9ca3af', bottom: 'pantalon', bottomColor: '#57534e', hat: 'yelmo', hatColor: '#9ca3af', extra: 'espada', extraColor: '#57534e', shoesColor: '#44403c' });
      coverHair();
      break;
    case 'mago':
      if (fem) Object.assign(L, { top: 'vestido', topColor: '#111827', bottom: 'ninguno', hat: 'mago', hatColor: '#111827', hair: 'largo' });
      else Object.assign(L, { top: 'bata', topColor: '#312e81', bottom: 'pantalon', bottomColor: '#1e1b4b', hat: 'mago', hatColor: '#312e81', extra: 'capa', extraColor: '#4c1d95', face: child ? 'ninguno' : 'barba', hairColor: old ? L.hairColor : '#d6d3d1' });
      break;
    case 'ladron':
      Object.assign(L, { top: 'sudadera', topColor: '#111827', bottom: 'pantalon', bottomColor: '#111827', hat: 'gorro', hatColor: '#111827', face: 'mascarilla' });
      coverHair();
      break;
    case 'preso':
      Object.assign(L, { top: 'camiseta', topColor: '#f97316', bottom: 'pantalon', bottomColor: '#f97316' });
      break;
    case 'robot':
      Object.assign(L, { skinColor: '#cbd5e1', lineColor: '#1f2937', top: 'armadura', topColor: '#94a3b8', bottom: 'pantalon', bottomColor: '#64748b', hair: 'ninguno', cheeks: false });
      break;
    case 'alien':
      Object.assign(L, { skinColor: '#86efac', top: 'chaqueta', topColor: '#a855f7', bottom: 'pantalon', bottomColor: '#4c1d95', hair: 'ninguno', cheeks: false });
      break;
    case 'zombi':
      Object.assign(L, { skinColor: '#a7c4a0', top: 'camisa', topColor: '#6b7280', bottom: 'pantalon', bottomColor: '#374151' });
      break;
    case 'cavernicola':
      Object.assign(L, { top: 'tunica', topColor: '#8b5a2b', bottom: 'ninguno', shoes: false, hair: fem ? 'largo' : 'rizado', hairColor: '#3b2416', face: fem ? 'ninguno' : 'barba' });
      break;
    case 'turista':
      Object.assign(L, { top: 'camisa', topColor: pick(['#f97316', '#06b6d4', '#facc15']), bottom: 'corto', bottomColor: '#d6c7a1', hat: 'gorra', hatColor: '#f8fafc', face: 'gafas_sol', extra: 'mochila', extraColor: '#16a34a' });
      break;
    default:
      civil();
      if (p.enemy) Object.assign(L, { top: 'sudadera', topColor: '#111827' });
  }
  // ---- Clima (solo ropa de diario)
  if (p.role === 'civil' && p.era === 'actual') {
    if (p.traits.includes('clima:frio')) Object.assign(L, { top: L.top === 'vestido' ? 'vestido' : 'chaqueta', neck: 'bufanda', neckColor: pick(['#dc2626', '#2563eb', '#16a34a']), bottom: L.bottom === 'corto' ? 'pantalon' : L.bottom });
    else if (p.traits.includes('clima:calor') && !old) Object.assign(L, { top: L.top === 'vestido' ? 'vestido' : 'camiseta', bottom: L.bottom === 'falda' || L.bottom === 'ninguno' ? L.bottom : 'corto', bottomColor: '#0ea5e9' });
  }
  // ---- Lo que la historia dice explícitamente siempre manda
  for (const tr of p.traits) {
    const [k, val] = tr.split(':');
    switch (k) {
      case 'top':
        L.top = val as Look['top'];
        if (val === 'vestido' || val === 'tunica') L.bottom = 'ninguno';
        break;
      case 'bottom':
        L.bottom = val as Look['bottom'];
        break;
      case 'hat':
        L.hat = (val === 'casco' && (p.role === 'soldado' || p.era === 'guerra') ? 'casco_militar' : val) as Look['hat'];
        break;
      case 'face':
        L.face = val as Look['face'];
        break;
      case 'neck':
        L.neck = val as Look['neck'];
        break;
      case 'extra':
        L.extra = val as Look['extra'];
        if (val === 'fusil') L.extraColor = '#6b4423';
        if (val === 'espada') L.extraColor = '#57534e';
        if (val === 'baston') L.extraColor = '#78350f';
        break;
      case 'hair':
        L.hair = val as Look['hair'];
        break;
      case 'topColor':
      case 'bottomColor':
      case 'hatColor':
      case 'neckColor':
      case 'extraColor':
      case 'hairColor':
        (L as unknown as Record<string, string>)[k] = val;
        break;
      case 'height':
        L.height = Math.max(0.75, Math.min(1.25, L.height + (val === '+' ? 0.08 : -0.07)));
        break;
      case 'build':
        L.build = 1.25;
        break;
    }
  }
  // Un hombre no lleva vestido ni falda salvo que la historia lo diga
  if (p.gender === 'hombre' && !p.traits.some((x) => x === 'top:vestido') && L.top === 'vestido') Object.assign(L, { top: 'camiseta', bottom: 'pantalon' });
  if (p.gender === 'hombre' && !p.traits.some((x) => x === 'bottom:falda') && L.bottom === 'falda') L.bottom = 'pantalon';
  if (L.top === 'vestido' || L.top === 'tunica') L.bottom = L.bottom === 'pantalon' && L.top === 'tunica' ? 'pantalon' : L.bottom === 'falda' ? 'ninguno' : L.bottom;
  // ---- Animales: mismo estilo, cabeza del color del pelaje; sin profesión no llevan ropa
  const sp = p.traits.find((x) => x.startsWith('especie:'))?.slice(8) as Species | undefined;
  if (sp && sp !== 'humano' && FUR[sp]) {
    const fur = pick(FUR[sp], 3);
    Object.assign(L, {
      species: sp,
      skinColor: fur,
      hair: 'ninguno',
      hairColor: sp === 'leon' ? pick(['#b45309', '#92400e', '#a16207']) : L.hairColor,
      face: L.face === 'barba' || L.face === 'bigote' ? 'ninguno' : L.face,
    });
    const dressed = p.role !== 'civil' || p.enemy || p.traits.some((x) => /^(top|bottom):/.test(x));
    if (!dressed) Object.assign(L, { top: 'ninguno', bottom: 'ninguno', shoes: false, extra: L.extra === 'baston' ? 'baston' : 'ninguno' });
  }
  return L;
}

/** Aplica la ficha al personaje: rediseña su aspecto conservando id y nombre. */
export function applyProfile(def: CharacterDef, profile: CharacterProfile, variant = 0): CharacterDef {
  const look = designLook(profile, variant);
  return { ...def, ...look, profile: { ...profile, lookSig: lookSignature(look) } };
}

/** Ficha por defecto de un personaje creado a mano. */
export function defaultProfile(): CharacterProfile {
  return { gender: 'hombre', age: 'adulto', years: null, role: 'civil', era: 'actual', enemy: false, traits: [], auto: false, lookSig: null };
}

/** Traduce lo que escribe un chatbot ("mujer", "anciano", "soldado") a la ficha. */
export function profileFromHints(h: { genero?: unknown; edad?: unknown; anos?: unknown; profesion?: unknown; tipo?: unknown; ropa?: unknown; especie?: unknown }, base: CharacterProfile | null, era: Era): CharacterProfile {
  const p: CharacterProfile = base ? { ...base, traits: [...base.traits] } : { ...defaultProfile(), era, auto: true };
  const txt = (x: unknown) => (typeof x === 'string' ? norm(x) : '');
  const g = txt(h.genero) || txt(h.tipo);
  // La historia manda: solo se usa el dato del chatbot si el análisis no encontró nada claro
  const weakGender = !base;
  if (/\b(mujer|femenin|chica|nina|senora|ella)\b/.test(g) && weakGender) p.gender = 'mujer';
  else if (/\b(hombre|masculin|chico|nino|senor|el)\b/.test(g) && weakGender) p.gender = 'hombre';
  const years = typeof h.anos === 'number' ? h.anos : typeof h.anos === 'string' && /^\d+$/.test(h.anos) ? +h.anos : null;
  const e = txt(h.edad);
  if (!base?.years) {
    if (years) {
      p.years = years;
      p.age = ageFromYears(years);
    } else if (/bebe/.test(e)) p.age = 'bebe';
    else if (/nin/.test(e)) p.age = 'nino';
    else if (/adolesc/.test(e)) p.age = 'adolescente';
    else if (/joven/.test(e)) p.age = 'joven';
    else if (/ancian|mayor|viej/.test(e)) p.age = 'anciano';
    else if (/adult/.test(e)) p.age = 'adulto';
  }
  for (const w of [txt(h.profesion), txt(h.tipo)]) {
    if (!w) continue;
    const words = w.split(/[^a-z]+/).filter(Boolean);
    for (let k = 0; k < words.length; k++) {
      const hit = FORM_INDEX.get(words.slice(k, k + 2).join(' ')) ?? FORM_INDEX.get(words[k]);
      if (hit && hit.role.kind === 'oficio' && (!base || base.role === 'civil')) {
        p.role = hit.role.id;
        if (hit.g === 'f' && weakGender) p.gender = 'mujer';
        break;
      }
    }
  }
  // Animal: "gato", "perra", "un perro"…
  if (!p.traits.some((x) => x.startsWith('especie:'))) {
    for (const w of [txt(h.especie), txt(h.tipo)]) {
      const hit = w
        .split(/[^a-z]+/)
        .map((x) => FORM_INDEX.get(x))
        .find((x) => x?.role.kind === 'animal');
      if (hit) {
        p.traits.push(`especie:${hit.role.rel}`);
        break;
      }
    }
  }
  const ropa = txt(h.ropa);
  if (ropa) {
    for (const w of ropa.split(/[^a-z]+/)) {
      const gar = GARMENTS[w];
      if (gar && !p.traits.includes(gar) && !/^(face|hair)/.test(gar)) p.traits.push(gar);
    }
    if (/militar|camuflaje/.test(ropa) && p.role === 'civil') p.role = 'soldado';
  }
  return p;
}
