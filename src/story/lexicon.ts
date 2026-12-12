// Léxico en español para convertir una historia en escenas: lugares, emociones, acciones, efectos...
// Las palabras se comparan sin tildes y en minúsculas, por la raíz (prefijo) de cada palabra.
import type { Action, CharacterDef, Emote, EnvPreset, Expression, Mood, SfxKind, TimeOfDay, VfxType, Weather } from '../types';

export type Rule<T> = [stems: string[], value: T, weight?: number];

export function norm(s: string): string {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/ñ/g, 'n');
}

/** Busca la primera aparición de cualquiera de las raíces (inicio de palabra). Devuelve índice o -1. */
const reCache = new Map<string, RegExp>();
function stemRe(st: string): RegExp {
  let re = reCache.get(st);
  if (!re) {
    // Un espacio final significa "fin de palabra"; los espacios internos admiten varios blancos.
    const body = st.trimEnd().replace(/ /g, '\\s+') + (st.endsWith(' ') ? '(?![a-z])' : '');
    re = new RegExp('(^|[^a-z])' + body);
    reCache.set(st, re);
  }
  return re;
}

export function findStem(text: string, stems: string[]): number {
  let best = -1;
  for (const st of stems) {
    const m = stemRe(st).exec(text);
    if (m) {
      const i = m.index + m[1].length;
      if (best < 0 || i < best) best = i;
    }
  }
  return best;
}

/** Puntúa todas las reglas y devuelve la mejor (o null). */
export function bestRule<T>(text: string, rules: Rule<T>[]): { value: T; at: number; score: number } | null {
  let best: { value: T; at: number; score: number } | null = null;
  for (const [stems, value, w = 1] of rules) {
    let hits = 0;
    let first = -1;
    for (const st of stems) {
      const i = findStem(text, [st]);
      if (i >= 0) {
        hits++;
        if (first < 0 || i < first) first = i;
      }
    }
    if (!hits) continue;
    const score = hits * w;
    if (!best || score > best.score) best = { value, at: first, score };
  }
  return best;
}

export function allRules<T>(text: string, rules: Rule<T>[]): { value: T; at: number }[] {
  const out: { value: T; at: number }[] = [];
  for (const [stems, value] of rules) {
    const i = findStem(text, stems);
    if (i >= 0 && !out.some((o) => o.value === value)) out.push({ value, at: i });
  }
  return out.sort((a, b) => a.at - b.at);
}

export const SETTINGS: Rule<EnvPreset>[] = [
  [['salon', 'sofa', 'television', 'tele ', 'sala de estar', 'en casa', 'su casa', 'mi casa', 'piso', 'apartamento', 'hogar', 'comedor'], 'salon'],
  [['dormitorio', 'habitacion', 'cama', 'cuarto', 'almohada', 'dormia', 'dormir', 'se desperto', 'despertarse', 'desperto', 'pesadilla'], 'dormitorio', 1.2],
  [['cocina', 'nevera', 'frigorifico', 'cocinando', 'cocinaba', 'horno', 'desayun'], 'cocina', 1.2],
  [['oficina', 'empresa', 'despacho', 'reunion', 'companeros de trabajo', 'ordenador', 'entrevista de trabajo', 'comisaria', 'juzgado', 'notaria', 'abogad'], 'oficina'],
  [['trabajo', 'jefe'], 'oficina', 0.6],
  [['colegio', 'clase', 'aula', 'instituto', 'profesor', 'profesora', 'examen', 'escuela', 'universidad', 'pizarra', 'alumnos'], 'aula'],
  [['hospital', 'medico', 'doctor', 'doctora', 'enfermer', 'urgencias', 'quirofano', 'operacion', 'clinica', 'ambulancia'], 'hospital', 1.2],
  [['restaurante', 'bar ', 'cafeteria', 'camarero', 'camarera', 'cena', 'cenar', 'cita', 'menu', 'cafe '], 'restaurante'],
  [['tienda', 'supermercado', 'compras', 'comprar', 'caja registradora', 'cajero', 'cajera', 'centro comercial', 'joyeria', 'banco'], 'tienda'],
  [['calle', 'ciudad', 'acera', 'coche', 'trafico', 'semaforo', 'contenedor', 'avenida', 'barrio', 'esquina', 'aparcamiento', 'parada'], 'calle'],
  [['fachada', 'puerta de su casa', 'jardin', 'vecino', 'vecina', 'porche', 'timbre', 'mudanza'], 'casa_exterior'],
  [['parque', 'banco del parque', 'columpio', 'cesped', 'perro', 'paseando'], 'parque'],
  [['bosque', 'arboles', 'selva', 'campo', 'acampada', 'camping', 'lobo'], 'bosque', 1.2],
  [['playa', 'mar ', 'arena', 'olas', 'costa', 'isla', 'barco', 'vacaciones de verano'], 'playa', 1.2],
  [['desierto', 'dunas', 'oasis', 'camello'], 'desierto', 1.5],
  [['montana', 'cima', 'esquiar', 'nieve', 'escalar', 'pico ', 'refugio'], 'montana', 1.2],
  [['cueva', 'mina', 'tunel', 'sotano', 'catacumba', 'gruta'], 'cueva', 1.3],
  [['espacio', 'nave', 'planeta', 'astronauta', 'galaxia', 'cohete', 'marte', 'luna llena', 'extraterrestre', 'alien', 'ovni'], 'espacio', 1.4],
  [['escenario', 'concierto', 'concurso', 'talent show', 'el publico', 'actuacion', 'cantar', 'canto en', 'gala', 'teatro'], 'escenario'],
  [['estudio', 'plato', 'entrevista', 'presentador', 'directo', 'streaming', 'podcast', 'camara de television', 'noticias'], 'estudio'],
];

export const TIMES: Rule<TimeOfDay>[] = [
  [['noche', 'medianoche', 'oscur', 'madrugada', 'de madrugada', 'las once', 'las doce', 'luna', 'cenar', 'anochec'], 'noche'],
  [['atardec', 'puesta de sol', 'por la tarde', 'esa tarde', 'al caer la tarde', 'ocaso'], 'atardecer'],
  [['manana', 'amanec', 'mediodia', 'por el dia', 'de dia', 'al dia siguiente', 'desayun', 'sol '], 'dia'],
];

export const WEATHER: Rule<Weather>[] = [
  [['tormenta', 'relampag', 'trueno', 'rayo'], 'tormenta', 1.5],
  [['lluvia', 'llovia', 'lloviendo', 'llovio', 'paraguas', 'diluvi', 'empapad'], 'lluvia'],
  [['nieve', 'nevaba', 'nevando', 'nevada', 'ventisca', 'copos'], 'nieve'],
  [['niebla', 'neblina', 'bruma'], 'niebla'],
];

export const EXPRESSIONS: Rule<Expression>[] = [
  [['llor', 'lagrim', 'sollo', 'rompio a llorar'], 'llorando', 1.6],
  [['furios', 'rabia', 'ira ', 'furia', 'fuera de si', 'estallo'], 'furioso', 1.5],
  [['enfad', 'molest', 'harto', 'cabre', 'indign', 'grito', 'gritando', 'discut'], 'enfadado', 1.2],
  [['aterr', 'miedo', 'asust', 'panico', 'terror', 'horror', 'tembl', 'escalofrio', 'pesadilla', 'fantasma'], 'asustado', 1.4],
  [['sorpr', 'increibl', 'no podia creer', 'no se lo podia creer', 'no se lo creia', 'boquiabiert', 'asombr', 'se quedo helad', 'helado', 'en shock', 'impact', 'de repente', 'de pronto'], 'sorprendido', 1.2],
  [['carcajad', 'se rio', 'reia', 'rieron', 'risa', 'chiste', 'broma', 'gracios', 'riendo'], 'risa', 1.3],
  [['enamor', 'amor', 'beso', 'besar', 'romant', 'flechazo', 'te quiero'], 'enamorado', 1.3],
  [['malvad', 'venganz', 'trampa', 'engan', 'plan secreto', 'sonrisa malevola', 'traicion', 'estafa'], 'malvado', 1.2],
  [['avergonz', 'verguenza', 'ridicul', 'se puso rojo', 'humill', 'sonroj'], 'avergonzado', 1.3],
  [['nervios', 'ansie', 'sudaba', 'preocup', 'inquiet', 'tenso', 'no podia dormir', 'no pego ojo', 'remordimiento', 'culpa'], 'nervioso', 1.1],
  [['confus', 'no entend', 'extran', 'raro', 'sin saber', 'no sabia', 'que estaba pasando'], 'confundido', 1.1],
  [['pens', 'reflexion', 'se pregunt', 'duda', 'dudo', 'recordo', 'idea'], 'pensativo'],
  [['cansad', 'agotad', 'sueno', 'bostez', 'rendid', 'exhaust'], 'cansado', 1.2],
  [['aburr', 'monoton', 'rutina'], 'aburrido', 1.2],
  [['decid', 'determin', 'valor', 'no se rindio', 'luchar', 'por fin', 'se armo de valor'], 'decidido'],
  [['orgull', 'lo consigu', 'gano', 'gana', 'exito', 'ascen', 'logro', 'premio', 'recompensa', 'heroe'], 'orgulloso', 1.2],
  [['trist', 'pena', 'deprim', 'soledad', 'echaba de menos', 'murio', 'fallecio', 'perdio', 'despid', 'rechaz', 'abandon'], 'triste', 1.2],
  [['feliz', 'content', 'alegr', 'sonri', 'ilusion', 'encant', 'genial', 'emocion', 'celebr', 'fiesta', 'regalo', 'por suerte'], 'feliz'],
];

export const EXPRESSION_MOOD: Partial<Record<Expression, Mood>> = {
  llorando: 'triste',
  triste: 'triste',
  furioso: 'accion',
  enfadado: 'tension',
  asustado: 'miedo',
  sorprendido: 'tension',
  risa: 'comico',
  enamorado: 'romantico',
  malvado: 'misterio',
  avergonzado: 'comico',
  nervioso: 'tension',
  confundido: 'misterio',
  pensativo: 'misterio',
  cansado: 'neutral',
  aburrido: 'comico',
  decidido: 'epico',
  orgulloso: 'epico',
  feliz: 'alegre',
};

export const MOODS: Rule<Mood>[] = [
  [['persecuc', 'huyo', 'huia', 'huyeron', 'escap', 'corrio', 'corria', 'corriendo', 'pelea', 'luch', 'atac', 'disparo', 'explos', 'carrera', 'a toda velocidad'], 'accion', 1.1],
  [['misterio', 'secreto', 'extran', 'sospech', 'desaparec', 'nadie sabia', 'oculto', 'pista', 'enigma', 'investig'], 'misterio', 1.2],
  [['peligro', 'tension', 'de repente', 'de pronto', 'sin embargo', 'pero entonces', 'cuidado', 'amenaz', 'alarma'], 'tension'],
  [['fantasma', 'terror', 'miedo', 'oscur', 'grito', 'sangre', 'monstruo', 'aterr', 'escalofrio', 'muerto'], 'miedo', 1.3],
  [['broma', 'chiste', 'ridicul', 'gracios', 'carcajad', 'absurd', 'torpe', 'resbalo'], 'comico', 1.2],
  [['heroe', 'salvo', 'victoria', 'gano', 'batalla', 'campeon', 'leyenda', 'millonario', 'recompensa', 'honradez'], 'epico', 1.1],
  [['amor', 'enamor', 'beso', 'boda', 'novia', 'novio', 'cita'], 'romantico', 1.1],
  [['trist', 'llor', 'murio', 'fallecio', 'despedida', 'solo ', 'soledad', 'hospital', 'enfermedad'], 'triste', 1.1],
  [['feliz', 'fiesta', 'celebr', 'alegr', 'vacaciones', 'cumpleanos', 'sorpresa bonita', 'regalo'], 'alegre'],
];

export const ACTIONS: Rule<Action>[] = [
  [['corrio', 'corria', 'corriendo', 'corrieron', 'salio corriendo', 'huyo', 'huia', 'escapo', 'persigu', 'a toda prisa'], 'correr', 1.4],
  [['salto', 'saltaba', 'brinco', 'salto de alegria'], 'saltar', 1.3],
  [['camin', 'andaba', 'paseaba', 'se acerco', 'entro', 'volvia', 'fue a', 'se dirigio', 'llego', 'se marcho', 'salio de'], 'caminar'],
  [['saludo', 'saludando', 'hola'], 'saludar', 1.2],
  [['senal', 'apunto con el dedo', 'mira esto', 'mirad'], 'senalar', 1.2],
  [['cruzo los brazos', 'brazos cruzados', 'se nego', 'no quiso', 'serio'], 'brazos_cruzados', 1.2],
  [['exigi', 'ordeno', 'con los brazos en jarra', 'regan'], 'jarras', 1.1],
  [['pens', 'se pregunt', 'reflexion', 'dudaba', 'recordo'], 'pensar'],
  [['celebr', 'gano', 'lo consigu', 'victoria', 'gritaba de alegria', 'fiesta'], 'celebrar', 1.3],
  [['encogio de hombros', 'ni idea', 'que mas da', 'no sabia que hacer'], 'encogerse', 1.2],
  [['madre mia', 'no puede ser', 'que desastre', 'se equivoco', 'metio la pata', 'error'], 'facepalm', 1.1],
  [['llor', 'lagrim', 'sollo'], 'llorar', 1.5],
  [['carcajad', 'se rio', 'reia', 'riendo', 'rieron'], 'reir', 1.4],
  [['temblaba', 'temblando', 'aterr', 'tirit'], 'temblar', 1.4],
  [['se sento', 'sentad', 'sofa', 'silla', 'esperaba sentado'], 'sentado', 1.2],
  [['dormia', 'durmio', 'tumbad', 'en la cama', 'se acosto', 'desmay', 'inconsciente'], 'tumbado', 1.2],
  [['se cayo', 'cayo al suelo', 'tropez', 'resbal', 'se desplom'], 'caer', 1.5],
  [['pelea', 'le pego', 'golpeo', 'golpearon', 'le dio un golpe', 'punetazo', 'luchar', 'lucharon', 'atac', 'se pelearon'], 'pelear', 1.4],
  [['bail', 'danza'], 'bailar', 1.5],
  [['grito', 'gritaba', 'gritando', 'chillo', 'exclamo'], 'gritar', 1.3],
  [['se agacho', 'se escondi', 'escondido', 'agachad'], 'agacharse', 1.3],
  [['manos arriba', 'arriba las manos', 'se rindio', 'atraco', 'pistola'], 'manos_arriba', 1.3],
  [['aplaud', 'ovacion'], 'aplaudir', 1.4],
  [['llamo', 'llamada', 'telefono', 'movil', 'mensaje', 'whatsapp', 'le escribio', 'colgo'], 'telefono', 1.2],
  [['escribi', 'apunt', 'firmo', 'carta', 'ordenador', 'tecle'], 'escribir', 1.1],
  [['dijo', 'conto', 'explico', 'respondio', 'pregunto', 'hablo', 'contesto', 'anuncio', 'confeso'], 'hablar'],
];

export const EMOTES: Rule<Emote>[] = [
  [['no entend', 'que estaba pasando', 'por que', 'confus', 'extran'], 'interrogacion'],
  [['de repente', 'de pronto', 'sorpr', 'increibl', 'no podia creer', 'helado', 'cuidado'], 'exclamacion'],
  [['enamor', 'amor', 'beso', 'te quiero'], 'corazon'],
  [['idea', 'se le ocurrio', 'plan ', 'solucion', 'entonces lo entendio'], 'idea'],
  [['enfad', 'furios', 'rabia', 'harto'], 'enfado'],
  [['nervios', 'sudaba', 'preocup', 'verguenza'], 'sudor'],
  [['dorm', 'sueno', 'cansad', 'bostez'], 'zzz'],
  [['cantaba', 'musica', 'cancion', 'bailaba'], 'musica'],
  [['silencio', 'nadie dijo nada', 'se quedo callado', 'callad'], 'puntos'],
];

export const VFX_RULES: Rule<VfxType>[] = [
  [['dinero', 'euros', 'dolares', 'millones', 'billetes', 'rico ', 'loteria', 'herencia', 'fortuna'], 'dinero'],
  [['golpe', 'choc', 'explos', 'estrell', 'impacto', 'punetazo', 'bofetada', 'portazo', 'se cayo'], 'impacto'],
  [['terremoto', 'explos', 'temblo todo', 'se derrumb', 'estruendo'], 'temblor'],
  [['corrio', 'corria', 'corriendo', 'corrieron', 'huyo', 'huia', 'a toda velocidad', 'persecuc', 'escapo', 'escaparon', 'rapidisimo'], 'lineas_velocidad'],
  [['fiesta', 'celebr', 'cumpleanos', 'gano', 'boda', 'felicidades'], 'confeti'],
  [['magia', 'magic', 'brillaba', 'milagro', 'hechizo', 'deseo'], 'chispas'],
  [['alarma', 'peligro', 'alerta', 'emergencia', 'sirena', 'atraco'], 'alerta'],
  [['enamor', 'amor', 'beso', 'flechazo'], 'corazones'],
  [['humo', 'fuego', 'incendio', 'quemad'], 'humo'],
  [['polvo', 'derrap', 'frenazo'], 'polvo'],
  [['recordo', 'anos atras', 'hace anos', 'cuando era nino', 'cuando era nina', 'en el pasado', 'flashback', 'de pequeno', 'de pequena'], 'vhs'],
  [['revelacion', 'lo entendio todo', 'descubrio', 'la verdad', 'se dio cuenta'], 'destello'],
  [['error', 'fallo', 'virus', 'hacke', 'algo no iba bien', 'glitch'], 'glitch'],
  [['amanecer', 'esperanza', 'una luz'], 'luz'],
];

export const SFX_RULES: Rule<SfxKind>[] = [
  [['puerta', 'portazo', 'llamaron a la puerta', 'abrio la puerta'], 'puerta'],
  [['telefono', 'llamada', 'le llamo', 'la llamo', 'sono el movil', 'llamo por telefono'], 'telefono'],
  [['dinero', 'euros', 'billetes', 'pago', 'pagar', 'cobr', 'dolares', 'millones'], 'dinero'],
  [['golpe', 'punetazo', 'bofetada', 'choc', 'se cayo', 'cayo al suelo'], 'golpe'],
  [['explos', 'bomba', 'estallo'], 'explosion'],
  [['grito', 'chillo', 'gritaba'], 'grito'],
  [['carcajad', 'todos se rieron', 'el publico se rio', 'risas'], 'risas'],
  [['pasos', 'caminaba', 'camino hacia', 'se acerco', 'subio las escaleras', 'bajo las escaleras'], 'pasos'],
  [['reloj', 'minutos', 'segundos', 'tiempo se acababa', 'cuenta atras', 'esperando'], 'reloj'],
  [['foto', 'camara', 'selfie', 'fotografi'], 'camara'],
  [['mensaje', 'whatsapp', 'notificacion', 'correo', 'email'], 'notificacion'],
  [['error', 'equivoc', 'incorrect', 'denegad'], 'error'],
  [['magia', 'hechizo', 'milagro'], 'magia'],
  [['trueno', 'tormenta', 'relampag'], 'trueno'],
  [['corazon latia', 'latido', 'el corazon le', 'se le acelero el corazon'], 'latido'],
  [['idea', 'se le ocurrio', 'lo entendio'], 'ding'],
  [['de repente', 'de pronto', 'pero entonces', 'sin embargo', 'y entonces'], 'boom'],
  [['campana', 'boda', 'iglesia', 'timbre'], 'campana'],
  [['plan secreto', 'un secreto', 'misterio', 'sospech'], 'tension'],
  [['pues no', 'error garrafal', 'menudo ridiculo'], 'disco', 0.5],
];

/** Indicadores de salto temporal (transición a negro). */
export const TIME_SKIP = ['al dia siguiente', 'dias despues', 'semanas despues', 'meses despues', 'anos despues', 'horas despues', 'horas mas tarde', 'a la manana siguiente', 'tiempo despues', 'esa misma noche', 'esa noche', 'un ano despues', 'una semana despues', 'tres semanas', 'dos semanas', 'un mes despues'];
export const TWIST = ['de repente', 'de pronto', 'pero entonces', 'sin embargo', 'lo que no sabia', 'resulta que', 'pero lo peor', 'y entonces', 'nadie esperaba', 'pero un dia'];

/** Palabras con mayúscula que NO son nombres de personaje. */
export const NOT_NAMES = new Set(
  'el la los las un una unos unas yo tu el ella ellos ellas nosotros vosotros usted ustedes mi su sus tu tus nuestro pero y o ni que cuando donde como entonces aunque porque si no sí ya al del este esta estos estas ese esa eso aquel aquella todo todos toda todas nadie alguien algo nada hoy ayer manana despues antes luego mientras durante tras hasta desde con sin por para en de a ante bajo sobre entre hacia segun lunes martes miercoles jueves viernes sabado domingo enero febrero marzo abril mayo junio julio agosto septiembre octubre noviembre diciembre dios senor senora don dona espana madrid barcelona valencia sevilla mexico europa america internet google youtube instagram tiktok whatsapp facebook navidad pascua ok vale bueno bien mal asi tambien tampoco quiza quizas tal vez aqui alli ahi alla ahora siempre nunca jamas solo sola cada otro otra otros otras hola adios gracias perdon claro madre padre jefe amigo amiga hermano hermana policia doctor doctora profesor profesora capitulo dia parte fin final titulo tu usted vosotras ademas incluso tras luego primero segundo tercero un lo le les se me te nos os eres era fue fueron habia'
    .split(/\s+/),
);

export interface Archetype {
  stems: string[];
  name: string;
  female?: boolean;
  look: Partial<CharacterDef>;
}

/** Personajes por rol cuando la historia no da nombres ("su jefe", "un policía"...). */
export const ARCHETYPES: Archetype[] = [
  { stems: ['jefe', 'jefa', 'director', 'directora', 'gerente', 'empresario', 'empresaria', 'millonario', 'millonaria', 'dueno', 'duena', 'ceo', 'rico '], name: 'Jefe', look: { top: 'traje', topColor: '#1f2937', bottom: 'pantalon', bottomColor: '#111827', neck: 'corbata', neckColor: '#b91c1c', shoes: true, face: 'bigote', height: 1.04 } },
  { stems: ['policia', 'agente', 'guardia', 'comisario', 'detective', 'inspector'], name: 'Policía', look: { top: 'uniforme', topColor: '#1e3a8a', bottom: 'pantalon', bottomColor: '#0f172a', hat: 'policia', hatColor: '#1e3a8a', shoes: true } },
  { stems: ['medico', 'medica', 'doctor', 'doctora', 'enfermer', 'cirujan'], name: 'Doctor', look: { top: 'bata', topColor: '#f8fafc', bottom: 'pantalon', bottomColor: '#64748b', face: 'gafas', shoes: true } },
  { stems: ['profesor', 'profesora', 'maestro', 'maestra', 'tutor'], name: 'Profesor', look: { top: 'jersey', topColor: '#7c2d12', bottom: 'pantalon', bottomColor: '#374151', face: 'gafas', hair: 'corto', hairColor: '#57534e', shoes: true } },
  { stems: ['abuelo', 'anciano', 'viejo '], name: 'Abuelo', look: { top: 'jersey', topColor: '#78716c', bottom: 'pantalon', bottomColor: '#44403c', hair: 'corto', hairColor: '#d6d3d1', face: 'gafas', extra: 'baston', extraColor: '#78350f', height: 0.93 } },
  { stems: ['abuela', 'anciana', 'vieja '], name: 'Abuela', female: true, look: { top: 'vestido', topColor: '#7e22ce', hair: 'rizado', hairColor: '#e7e5e4', face: 'gafas', extra: 'baston', extraColor: '#78350f', height: 0.9, cheeks: true } },
  { stems: ['nino', 'hijo', 'chaval', 'nene', 'crio', 'sobrino', 'hermano pequeno'], name: 'Niño', look: { top: 'camiseta', topColor: '#f59e0b', bottom: 'corto', bottomColor: '#1d4ed8', hair: 'pincho', hairColor: '#3f2a14', height: 0.76, headSize: 1.15, extra: 'mochila', extraColor: '#dc2626' } },
  { stems: ['nina', 'hija', 'chiquilla', 'sobrina', 'hermana pequena'], name: 'Niña', female: true, look: { top: 'vestido', topColor: '#f472b6', hair: 'coleta', hairColor: '#5b3a1e', height: 0.76, headSize: 1.15, cheeks: true } },
  { stems: ['madre', 'mama', 'esposa', 'mujer de', 'tia ', 'suegra'], name: 'Madre', female: true, look: { top: 'jersey', topColor: '#be123c', bottom: 'falda', bottomColor: '#1f2937', hair: 'largo', hairColor: '#3b2416', cheeks: true, height: 0.97 } },
  { stems: ['padre', 'papa', 'marido', 'esposo', 'tio ', 'suegro'], name: 'Padre', look: { top: 'camisa', topColor: '#0e7490', bottom: 'pantalon', bottomColor: '#1f2937', hair: 'corto', hairColor: '#292524', face: 'bigote', shoes: true } },
  { stems: ['novia', 'chica', 'mujer', 'vecina', 'amiga', 'companera', 'desconocida', 'senora'], name: 'Ella', female: true, look: { top: 'vestido', topColor: '#db2777', hair: 'largo', hairColor: '#4a2c1a', cheeks: true, height: 0.96 } },
  { stems: ['novio', 'chico', 'vecino', 'amigo', 'companero', 'colega'], name: 'Amigo', look: { top: 'sudadera', topColor: '#16a34a', bottom: 'pantalon', bottomColor: '#374151', hat: 'gorra', hatColor: '#f97316', shoes: true } },
  { stems: ['ladron', 'ladrona', 'atracador', 'criminal', 'delincuente', 'estafador', 'secuestrador'], name: 'Ladrón', look: { top: 'sudadera', topColor: '#111827', bottom: 'pantalon', bottomColor: '#111827', hat: 'gorro', hatColor: '#111827', face: 'mascarilla', shoes: true } },
  { stems: ['desconocido', 'desconocida', 'un extrano ', 'el extrano ', 'una extrana ', 'la extrana ', 'hombre misterioso', 'encapuchado', 'un senor ', 'el senor ', 'aquel senor'], name: 'Desconocido', look: { top: 'chaqueta', topColor: '#292524', bottom: 'pantalon', bottomColor: '#1c1917', hat: 'vaquero', hatColor: '#292524', face: 'gafas_sol', shoes: true } },
  { stems: ['cocinero', 'cocinera', 'chef'], name: 'Chef', look: { top: 'bata', topColor: '#ffffff', hat: 'chef', hatColor: '#ffffff', neck: 'pajarita', neckColor: '#dc2626', bottom: 'pantalon', bottomColor: '#1f2937' } },
  { stems: ['camarero', 'camarera'], name: 'Camarero', look: { top: 'camisa', topColor: '#f8fafc', neck: 'pajarita', neckColor: '#111827', bottom: 'pantalon', bottomColor: '#111827', shoes: true } },
  { stems: ['rey ', 'reina', 'principe', 'princesa'], name: 'Rey', look: { top: 'traje', topColor: '#7f1d1d', hat: 'corona', hatColor: '#facc15', extra: 'capa', extraColor: '#991b1b', face: 'barba' } },
  { stems: ['mago', 'bruja', 'brujo', 'hechicer'], name: 'Mago', look: { top: 'bata', topColor: '#312e81', hat: 'mago', hatColor: '#312e81', extra: 'capa', extraColor: '#4c1d95', face: 'barba' } },
  { stems: ['astronauta'], name: 'Astronauta', look: { top: 'uniforme', topColor: '#e5e7eb', bottom: 'pantalon', bottomColor: '#d1d5db', hat: 'casco', hatColor: '#f8fafc', extra: 'mochila', extraColor: '#9ca3af', shoes: true } },
  { stems: ['vaquero', 'sheriff'], name: 'Vaquero', look: { top: 'camisa', topColor: '#92400e', bottom: 'pantalon', bottomColor: '#1e3a8a', hat: 'vaquero', hatColor: '#78350f', neck: 'bufanda', neckColor: '#b91c1c', shoes: true } },
];

export const PALETTE = ['#2563eb', '#16a34a', '#dc2626', '#9333ea', '#ea580c', '#0891b2', '#ca8a04', '#db2777', '#4f46e5', '#059669'];

/** Nombres de pila frecuentes (sin tildes): permiten reconocerlos aunque vayan al principio de frase. */
export const KNOWN_NAMES = new Set(
  'aaron adrian agustin alberto alejandro alex alfonso alfredo alvaro andres angel antonio ariel arturo benjamin bernardo borja bruno carlos cesar cristian cristobal daniel dario david diego eduardo emilio enrique ernesto esteban eugenio federico felipe fernando francisco gabriel gerardo german gonzalo guillermo gustavo hector hugo ignacio isaac ismael ivan jaime javier jesus joaquin jorge jose josue juan julian julio leo leon leonardo lorenzo lucas luis manuel marcos mario martin mateo mauricio miguel nacho nicolas oscar pablo paco pedro pepe rafael ramon raul ricardo roberto rodrigo ruben salvador samuel santiago sebastian sergio simon teo tomas toni ulises valentin vicente victor xavier alba alejandra alicia amparo ana andrea angela antonia aurora beatriz belen blanca carla carmen carolina catalina celia clara claudia cristina daniela diana dolores elena elisa elsa emma esther eva fatima gloria graciela helena ines irene isabel jimena josefina julia laura leire lidia lola lorena lucia luisa lourdes manuela mar margarita maria marina marta mercedes mia miriam monica natalia noelia nora nuria olga paola patricia paula pilar raquel rocio rosa sandra sara silvia sofia sonia susana teresa valentina valeria vanesa vera veronica victoria violeta ximena yolanda zoe'
    .split(/\s+/),
);
