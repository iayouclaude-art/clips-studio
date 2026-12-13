// De una idea corta ("crea un vídeo de un soldado") a una historia completa, sin internet ni IA de pago.
// La historia sigue el formato de los Shorts narrados: gancho, presentación, problema, diálogo,
// decisión, giro y una pregunta final. Siempre sale la misma historia para la misma idea.
import { SETTINGS, bestRule, norm } from './lexicon';
import { isAnimalWord, isRoleWord } from './characters';

type G = 'm' | 'f';

interface Kit {
  /** Palabras (normalizadas) que indican este tipo de personaje. */
  stems: string[];
  m: string;
  f: string;
  hook: string;
  where: string;
  routine: string;
  problem: string;
  friend: string;
  advice: string;
  action: string;
  rival: string;
  rivalReact: string;
  twist: string;
  ending: string;
  /** Historia que vale para cualquier protagonista (un robot, un gato o un pirata en el colegio). */
  open?: boolean;
}

// Marcadores de género: {o} → o/a, {el} → el/la, {un} → un/una, {este} → este/esta, {lo} → lo/la, {ella} → él/ella
const KITS: Kit[] = [
  {
    stems: ['soldad', 'militar', 'guerra', 'ejercito', 'batalla', 'frente', 'peloton'],
    m: 'soldado',
    f: 'soldada',
    hook: 'hizo algo en plena guerra que nadie se esperaba',
    where: 'en el frente, muy lejos de su familia',
    routine: 'Cada noche escribía una carta a su madre, aunque no sabía si alguna llegaría',
    problem: 'el pelotón recibió una orden imposible: cruzar el puente antes del amanecer',
    friend: 'Su compañero Luis',
    advice: '¡Quedémonos aquí escondidos, nadie se va a enterar!',
    action: 'cruzó el puente {el} primer{o}, con el corazón a mil',
    rival: 'El sargento',
    rivalReact: 'se quedó boquiabierto',
    twist: 'al otro lado del puente encontró a un niño perdido que llevaba dos días solo',
    ending: 'Llevó al niño hasta el campamento militar y le dieron una medalla. Pero el mejor premio fue volver a casa y abrazar a su madre',
  },
  {
    stems: ['pirata', 'corsario', 'tesoro', 'bucanero'],
    m: 'pirata',
    f: 'pirata',
    hook: 'encontró algo que llevaba cien años escondido',
    where: 'en un barco muy antiguo que navegaba por el Caribe',
    routine: 'Cada noche miraba las estrellas soñando con el tesoro más grande de los siete mares',
    problem: 'encontró dentro de una botella un mapa antiguo con una gran cruz roja',
    friend: 'Su amigo Pedro',
    advice: '¡Ese mapa es falso, no pierdas el tiempo!',
    action: 'puso rumbo a una isla desierta que nadie había pisado en cien años',
    rival: 'El capitán',
    rivalReact: 'se burló de {ella} delante de toda la tripulación',
    twist: 'al cavar bajo una palmera, la pala chocó contra algo metálico',
    ending: 'Era un cofre lleno de monedas de oro. Y lo repartió con toda la tripulación, incluso con el capitán',
  },
  {
    stems: ['policia', 'agente', 'detective', 'inspector', 'inspectora', 'comisaria', 'guardia civil'],
    m: 'policía',
    f: 'policía',
    hook: 'resolvió un caso que nadie había podido resolver',
    where: 'en una comisaría del centro de la ciudad',
    routine: 'Cada mañana patrullaba las mismas calles y conocía a todos los vecinos',
    problem: 'alguien empezó a robar en las tiendas del barrio y nadie sabía quién era',
    friend: 'Su compañera Marta',
    advice: '¡Déjalo, ese caso no lo resuelve nadie!',
    action: 'se pasó toda la noche revisando las cámaras de la calle',
    rival: 'El comisario',
    rivalReact: 'le dijo que estaba perdiendo el tiempo',
    twist: 'en una imagen vio algo que nadie había visto: el ladrón llevaba el uniforme del repartidor del barrio',
    ending: 'Al día siguiente lo pillaron con todo lo robado, y los vecinos le aplaudieron en plena calle',
  },
  {
    stems: ['bombero', 'bombera', 'incendio', 'fuego', 'llamas'],
    m: 'bombero',
    f: 'bombera',
    hook: 'entró donde nadie se atrevía a entrar',
    where: 'en el centro de una gran ciudad',
    routine: 'Cada día entrenaba durante horas por si llegaba la llamada más difícil',
    problem: 'sonó la alarma: un edificio entero estaba en llamas',
    friend: 'Su compañero Luis',
    advice: '¡Es demasiado peligroso, el techo se va a caer!',
    action: 'entró en el edificio entre el humo',
    rival: 'Toda la gente de la calle',
    rivalReact: 'miraba sin respirar',
    twist: 'en el último piso escuchó un llanto: una niña se había escondido debajo de la cama',
    ending: 'Salió con la niña en brazos justo antes de que el techo se derrumbara. Desde ese día, en el barrio le llaman héroe',
  },
  {
    stems: ['medico', 'medica', 'doctor', 'doctora', 'hospital', 'enfermer', 'cirujan'],
    m: 'médico',
    f: 'médica',
    hook: 'salvó una vida cuando todos se habían rendido',
    where: 'en el hospital de su pueblo',
    routine: 'Cada noche era {el} últim{o} en irse a casa',
    problem: 'llegó a urgencias un hombre muy grave y nadie sabía qué le pasaba',
    friend: 'La enfermera Elena',
    advice: '¡Mándalo a la ciudad, aquí no podemos hacer nada!',
    action: 'se quedó toda la noche a su lado, repasando cada análisis',
    rival: 'El director del hospital',
    rivalReact: 'le advirtió que si se equivocaba lo pagaría caro',
    twist: 'a las cuatro de la madrugada se dio cuenta: no era una enfermedad, era la picadura de un insecto muy raro',
    ending: 'Le puso el tratamiento justo a tiempo y el hombre se salvó. Desde ese día, en el pueblo nadie olvida lo que hizo {nombre}',
  },
  {
    stems: ['profesor', 'profesora', 'maestro', 'maestra'],
    m: 'profesor',
    f: 'profesora',
    hook: 'cambió la vida de un niño al que todos daban por perdido',
    where: 'en un colegio de barrio',
    routine: 'Cada mañana llegaba antes que nadie para preparar la clase',
    problem: 'vio que un alumno nuevo, Hugo, se sentaba siempre solo y no hablaba con nadie',
    friend: 'Su compañera Clara',
    advice: '¡Ese niño no tiene remedio, no pierdas el tiempo!',
    action: 'se quedó con él en el recreo y descubrió que dibujaba de maravilla',
    rival: 'El director',
    rivalReact: 'no estaba de acuerdo con sus métodos',
    twist: 'Hugo ganó el concurso de dibujo de toda la ciudad',
    ending: 'Y en su discurso solo dio las gracias a una persona: a {nombre}',
  },
  {
    stems: ['astronauta', 'espacio', 'nave espacial', 'cohete', 'marte', 'planeta', 'galaxia', 'luna'],
    open: true,
    m: 'astronauta',
    f: 'astronauta',
    hook: 'se jugó la vida en el espacio para salvar a su tripulación',
    where: 'en una nave espacial camino de Marte',
    routine: 'Cada día revisaba los motores y hablaba por radio con su familia',
    problem: 'una alarma empezó a sonar: se había roto una pieza del motor',
    friend: 'Su compañera Sara',
    advice: '¡Tenemos que volver a la Tierra ya!',
    action: 'salió de la nave a arreglarla, flotando en el vacío',
    rival: 'El astronauta Leo',
    rivalReact: 'le pidió por radio que volviera dentro',
    twist: 'a mitad del arreglo, se le soltó la cuerda de seguridad',
    ending: 'En el último segundo se agarró a la antena, terminó el arreglo y la nave siguió su viaje. Hoy su nombre está en los libros de historia',
  },
  {
    stems: ['caballero', 'castillo', 'princesa', 'dragon', 'espada', 'medieval', 'reino', 'guerrera'],
    m: 'caballero',
    f: 'guerrera',
    hook: 'se enfrentó a un dragón que tenía aterrorizado a todo un reino',
    where: 'en un reino muy lejano, cerca de una aldea',
    routine: 'Cada día entrenaba con su espada mientras los demás se reían de {ella}',
    problem: 'un dragón empezó a atacar la aldea',
    friend: 'Su amigo Pablo',
    advice: '¡Huyamos, nadie puede vencer a un dragón!',
    action: 'fue sol{o} hasta la cueva donde vivía el dragón',
    rival: 'El rey',
    rivalReact: 'ya había dado la aldea por perdida',
    twist: 'el dragón no atacaba por maldad: tenía una espina clavada en la pata',
    ending: 'Le quitó la espina y el dragón nunca más volvió a atacar. Desde entonces, protege la aldea',
  },
  {
    stems: ['vaquero', 'vaquera', 'sheriff', 'forajido', 'lejano oeste', 'del oeste', 'pistolero'],
    m: 'vaquero',
    f: 'vaquera',
    hook: 'recuperó el oro de todo un pueblo sin disparar ni una bala',
    where: 'en un pueblo perdido del desierto',
    routine: 'Cada tarde cuidaba de los caballos y bebía un vaso de leche en la cantina',
    problem: 'llegó una banda de forajidos y se llevó todo el oro del pueblo',
    friend: 'Su amigo Ramón',
    advice: '¡Son demasiados, deja que se vayan!',
    action: 'montó en su caballo y siguió sus huellas por el desierto',
    rival: 'El sheriff',
    rivalReact: 'no quiso ayudar{lo}',
    twist: 'al anochecer encontró a los forajidos dormidos junto a una hoguera',
    ending: 'Recuperó el oro y volvió antes del amanecer. Desde ese día, el pueblo tiene un nuevo sheriff',
  },
  {
    stems: ['inventor', 'inventora', 'invento', 'cientific', 'laboratorio', 'ingenier', 'experimento', 'maquina'],
    m: 'inventor',
    f: 'inventora',
    hook: 'creó un invento del que todo el mundo se reía',
    where: 'en un pequeño taller lleno de cables y herramientas',
    routine: 'Cada noche probaba un invento nuevo, y cada noche fallaba',
    problem: 'se apuntó a un concurso de inventos con su última máquina',
    friend: 'Su hermana Lucía',
    advice: '¡Déjalo ya, eso no va a funcionar nunca!',
    action: 'siguió trabajando sin dormir hasta el último día',
    rival: 'Un empresario muy rico',
    rivalReact: 'se rió de su máquina delante de todo el mundo',
    twist: 'cuando la encendió, la máquina funcionó a la primera',
    ending: 'Ganó el concurso, y el empresario que se reía acabó comprándole el invento por una fortuna',
  },
  {
    stems: ['cocinero', 'cocinera', 'chef', 'restaurante', 'receta'],
    m: 'cocinero',
    f: 'cocinera',
    hook: 'salvó su restaurante con una receta de su abuela',
    where: 'en un pequeño restaurante de barrio',
    routine: 'Cada día cocinaba la receta de su abuela, aunque casi nunca entraba nadie',
    problem: 'le dijeron que si no conseguía clientes tendría que cerrar el restaurante',
    friend: 'Su camarero Dani',
    advice: '¡Cambia el menú y haz hamburguesas como todos!',
    action: 'decidió seguir con la receta de su abuela',
    rival: 'El dueño del local',
    rivalReact: 'ya estaba buscando otro inquilino',
    twist: 'una noche entró a cenar un hombre muy serio que no dejaba de tomar notas',
    ending: 'Era el crítico más famoso del país. Una semana después, había cola en la puerta para probar la receta de la abuela',
  },
  {
    stems: ['millonari', 'rico', 'rica', 'fortuna', 'mansion', 'herencia', 'multimillonari', 'magnate'],
    m: 'millonario',
    f: 'millonaria',
    hook: 'lo tenía todo… menos lo único que el dinero no puede comprar',
    where: 'en una mansión enorme con piscina y diez coches',
    routine: 'Cada día comía sol{o} en una mesa para veinte personas',
    problem: 'se dio cuenta de que nadie le quería de verdad: solo querían su dinero',
    friend: 'Su mayordomo Ramón',
    advice: '¡Ponga a prueba a sus amigos y verá quién es quién!',
    action: 'se disfrazó de pobre y salió a la calle a ver quién le ayudaba',
    rival: 'Sus amigos de siempre',
    rivalReact: 'pasaron a su lado sin mirar{lo}',
    twist: 'un chico que no tenía casi nada le invitó a compartir su bocadillo',
    ending: 'Al día siguiente volvió con su ropa de siempre y le pagó los estudios. Desde entonces son inseparables',
  },
  {
    stems: ['robot', 'androide', 'ciborg', 'inteligencia artificial'],
    m: 'robot',
    f: 'robot',
    hook: 'descubrió que tenía algo que ningún robot debería tener: sentimientos',
    where: 'en una fábrica llena de máquinas iguales',
    routine: 'Cada día hacía el mismo trabajo, sin descansar ni equivocarse',
    problem: 'empezó a sentir cosas raras al ver a los niños jugar en la calle',
    friend: 'Su creadora, la ingeniera Clara',
    advice: '¡Si se enteran de esto, te desconectarán para siempre!',
    action: 'se escapó de la fábrica para conocer el mundo',
    rival: 'El dueño de la fábrica',
    rivalReact: 'mandó a todos sus guardias a buscar{lo}',
    twist: 'en plena calle vio a un niño a punto de ser atropellado por un camión',
    ending: 'Saltó delante y lo salvó. Ya nadie quiso desconectar{lo}: hoy es {el} héroe de toda la ciudad',
  },
  {
    // alumno (o animal, o robot…) nuevo en el colegio
    stems: ['colegio', 'escuela', 'instituto', 'clase', 'alumno', 'alumna'],
    open: true,
    m: 'alumno',
    f: 'alumna',
    hook: 'llegó nuev{o} al colegio y todos se rieron de {ella}… hasta aquel día',
    where: 'en su primer día en un colegio nuevo',
    routine: 'Se sentaba al fondo de la clase y no hablaba con nadie',
    problem: 'los demás empezaron a reírse de {ella} en el recreo',
    friend: 'La profesora Elena',
    advice: '¡No les hagas caso y demuéstrales lo que vales!',
    action: 'se apuntó a la obra de teatro de fin de curso',
    rival: 'El más chulo de la clase',
    rivalReact: 'dijo que haría el ridículo delante de todos',
    twist: 'el día de la función, el protagonista se puso enfermo y nadie se sabía su papel… salvo {nombre}',
    ending: 'Salió al escenario y se ganó el aplauso más largo de la historia del colegio. Desde ese día, nadie se volvió a reír de {ella}',
  },
  {
    stems: ['futbol', 'futbolista', 'balon', 'portero', 'portera', 'jugador', 'jugadora', 'delantero', 'delantera'],
    m: 'futbolista',
    f: 'futbolista',
    hook: 'pasó del banquillo a ser {el} héroe de todo un barrio',
    where: 'en un equipo de barrio que siempre perdía',
    routine: 'Cada tarde entrenaba sol{o} hasta que se hacía de noche',
    problem: 'el equipo llegó a la final contra el mejor equipo de la liga',
    friend: 'Su entrenador',
    advice: '¡Hoy te quedas en el banquillo!',
    action: 'esperó su oportunidad sin quejarse',
    rival: 'El capitán del otro equipo',
    rivalReact: 'se burlaba de ellos sin parar',
    twist: 'en el último minuto, el entrenador le hizo salir',
    ending: 'Marcó el gol de la victoria. Y aquel equipo que siempre perdía fue campeón por primera vez',
  },
];

/** Historia para un animal sin profesión ("un perro", "una gata que se pierde"). */
const PET: Kit = {
  stems: [],
  m: 'perro',
  f: 'perra',
  hook: 'demostró que no hace falta ser humano para ser un héroe',
  where: 'en una casa con jardín, con la familia que le adoptó',
  routine: 'Cada tarde esperaba en la puerta a que el pequeño de la casa volviera del colegio',
  problem: 'el niño no volvió a casa: se había perdido en el bosque',
  friend: 'El abuelo de la familia',
  advice: '¡Quédate aquí, tú no puedes hacer nada!',
  action: 'salió corriendo siguiendo el rastro del niño',
  rival: 'La tormenta',
  rivalReact: 'no dejaba de rugir',
  twist: 'encontró al niño temblando de frío debajo de un árbol',
  ending: 'Se quedó a su lado toda la noche dándole calor hasta que llegaron a buscarlos. Desde ese día, duerme a los pies de su cama',
};

const GENERIC: Kit = {
  stems: [],
  m: 'hombre',
  f: 'mujer',
  hook: 'hizo algo que nadie se esperaba',
  where: 'en un barrio tranquilo de la ciudad',
  routine: 'Cada mañana saludaba a todos sus vecinos con una sonrisa',
  problem: 'encontró en la calle una cartera llena de dinero',
  friend: 'Su amigo Pedro',
  advice: '¡Quédatela, nadie se va a enterar!',
  action: 'buscó al dueño por todo el barrio',
  rival: 'Un vecino',
  rivalReact: 'le dijo que era tont{o} por no quedársela',
  twist: 'sonó el teléfono: el dueño de la cartera era un empresario millonario',
  ending: 'Como recompensa, le ofreció el trabajo de sus sueños',
};

/** "un dinosaurio que quiere ser cantante": la historia de cumplir un sueño, valga para lo que valga. */
function dreamKit(dream: string): Kit {
  // un sueño de escenario (cantar, bailar, actuar…) se cumple en un teatro; los demás, en una prueba
  const stage = /\b(cantante|actor|actriz|bailar|music|artista|famos|youtuber|mag[oa]|humorista|raper|estrella|cantar|bailarin)/.test(norm(dream));
  return {
    stems: [],
    m: 'hombre',
    f: 'mujer',
    hook: '',
    where: 'en un barrio tranquilo de la ciudad',
    routine: `Desde pequeñ{o} soñaba con ser ${dream}, y cada noche practicaba a escondidas`,
    problem: `vio un cartel en la calle: al día siguiente había una prueba para ser ${dream}`,
    friend: 'Su amigo Pedro',
    advice: '¡No te presentes, todo el mundo se va a reír de ti!',
    action: stage ? 'subió al escenario de la prueba, aunque le temblaban las piernas' : 'se presentó a la prueba, aunque le temblaban las piernas',
    rival: 'Uno de los jueces',
    rivalReact: 'se echó a reír nada más ver{lo} entrar',
    twist: stage ? 'en cuanto empezó, todo el teatro se quedó en silencio' : 'en cuanto empezó, todos se quedaron con la boca abierta: lo hizo mejor que nadie',
    ending: stage
      ? 'Al terminar, el público entero se levantó a aplaudir. Hoy {nombre} ha cumplido su sueño… y aquel juez es su mayor fan'
      : 'Fue {el} primer{o} de la lista. Hoy {nombre} ha cumplido su sueño… y aquel juez es quien más presume de {ella}',
  };
}
const DREAM = /^(?:quiere|queria|quisiera|suena con|sonaba con|desea|deseaba|va a|iba a) (?:ser|convertirse en) (.+)$/;

const NAMES: Record<G, string[]> = {
  m: ['Marcos', 'Daniel', 'Javier', 'Hugo', 'Diego', 'Álvaro', 'Rubén', 'Sergio'],
  f: ['Lucía', 'Marta', 'Elena', 'Sara', 'Paula', 'Irene', 'Clara', 'Noelia'],
};
// nombres de mascota para los animales (también se reconocen como nombres propios)
const PET_NAMES: Record<G, string[]> = {
  m: ['Toby', 'Rocky', 'Max', 'Simba', 'Coco', 'Bruno', 'Thor', 'Leo'],
  f: ['Luna', 'Nala', 'Kira', 'Lola', 'Canela', 'Mía', 'Nube', 'Perla'],
};
// palabras que cierran el personaje de la idea: "un gato astronauta | que viaja a Marte"
const STOP = new Set('que y en a al con de del para por sobre cuando donde mientras se le lo la los las su sus'.split(' '));

const FEMALE_HINTS = /\b(una|ella|mujer|chica|nina|senora|abuela|madre|hija|soldada|bombera|medica|doctora|profesora|maestra|inventora|cientifica|cocinera|vaquera|jugadora|delantera|portera|guerrera|inspectora|princesa|reina|alumna)\b/;

const ORDER = /^(?:por favor[,\s]+)?(?:crea(?:me)?|haz(?:me)?|genera(?:me)?|escribe(?:me)?|cuenta(?:me)?|pon(?:me)?|dame|quiero|necesito|me gustaria|hacer|crear|generar)\b\s*/;
const WHAT = /^(?:(?:un|una|el|la)\s+)?(?:video|short|historia|cuento|relato|clip|corto|animacion)s?\b\s*(?:(?:de|sobre|con|acerca de|que trate de|en el que salga|donde salga)\s+)?/;

function hash(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

/** ¿Es una idea corta (o una petición) en vez de una historia escrita? */
export function isIdea(text: string): boolean {
  const t = text.trim();
  if (!t) return false;
  const words = t.split(/\s+/).length;
  const n = norm(t);
  if (ORDER.test(n) && words <= 40) return true;
  const sentences = t.split(/(?<=[.!?…])\s+/).filter((x) => x.trim()).length;
  const lines = t.split(/\n\s*\n/).filter((x) => x.trim()).length;
  return words <= 25 && sentences <= 2 && lines <= 1;
}

/** Quita la petición ("crea un vídeo de…") y deja el tema tal como lo escribió la persona. */
function topicOf(text: string): string {
  let t = text.trim().replace(/[.!¡¿?]+$/g, '').replace(/^[¡¿]/, '');
  // se recorta sobre el texto original, midiendo con el normalizado (misma longitud salvo acentos: norm no cambia longitudes)
  for (const re of [ORDER, WHAT]) {
    const m = norm(t).match(re);
    if (m) t = t.slice(m[0].length);
  }
  return t.trim();
}

function genderize(s: string, g: G): string {
  return s
    .replace(/\{o\}/g, g === 'f' ? 'a' : 'o')
    .replace(/\{el\}/g, g === 'f' ? 'la' : 'el')
    .replace(/\{un\}/g, g === 'f' ? 'una' : 'un')
    .replace(/\{este\}/g, g === 'f' ? 'esta' : 'este')
    .replace(/\{lo\}/g, g === 'f' ? 'la' : 'lo')
    .replace(/\{ella\}/g, g === 'f' ? 'ella' : 'él');
}

const cap = (s: string) => s.charAt(0).toLocaleUpperCase('es-ES') + s.slice(1);

/**
 * Escribe una historia completa a partir de una idea corta.
 * Respeta el personaje tal como se escribe en la idea ("un gato astronauta", "un perro millonario",
 * "un robot") y lo que haga o dónde esté ("que viaja a Marte", "en el colegio").
 */
export function ideaToStory(idea: string): string {
  const topic = topicOf(idea);
  const n = norm(topic || idea);

  // 1) El personaje: determinante + hasta 3 palabras ("gato astronauta", "soldado alemán"), y el resto
  const words = topic.split(/\s+/).filter(Boolean);
  let k = 0;
  let det = '';
  if (words[0] && /^(un|una|el|la)$/i.test(words[0])) det = norm(words[k++]);
  const subj: string[] = [];
  while (k < words.length && subj.length < 3) {
    const w = words[k].replace(/[,.;:]+$/, '');
    const wn = norm(w);
    if (STOP.has(wn)) break;
    subj.push(w);
    k++;
    if (/[,.;:]$/.test(words[k - 1])) break;
  }
  let rest = words.slice(k).join(' ').replace(/^,\s*/, '');
  // "llamado Pepe": el nombre lo pone la idea
  let given: string | null = null;
  const named = rest.match(/^(?:que\s+se\s+llama|llamad[oa])\s+(\p{Lu}[\p{L}]+)\s*,?\s*(.*)$/u);
  if (named) {
    given = named[1];
    rest = named[2];
  }
  const subjN = norm(subj.join(' '));
  const subjWords = subjN.split(' ').filter(Boolean);
  const animal = subjWords.some((w) => isAnimalWord(w));
  const knownRole = subjWords.some((w) => isRoleWord(w));

  // 2) El tipo de historia: primero por el propio personaje, después por el resto de la idea
  const byWords = (txt: string) => KITS.find((kt) => kt.stems.some((st) => new RegExp('\\b' + st).test(txt)));
  const restKit = byWords(norm(rest));
  // "que quiere ser cantante": su sueño manda sobre el tipo de historia
  const restN = norm(rest).replace(/^(?:que|y)\s+/, '');
  const dreamM = restN.match(DREAM);
  const dream = dreamM ? rest.trim().slice(rest.trim().length - dreamM[1].length).trim() : '';
  const kit = (dream ? dreamKit(dream) : undefined) ?? (restKit?.open ? restKit : undefined) ?? byWords(subjN) ?? restKit ?? byWords(n) ?? (animal ? PET : GENERIC);

  // 3) Género: lo dice el personaje ("una gata", "la soldado"), no el resto de la idea
  const g: G = det === 'una' || det === 'la' || FEMALE_HINTS.test(subjN) || (!det && !subj.length && FEMALE_HINTS.test(n)) ? 'f' : 'm';
  const h = hash(n);
  const name = given ?? (animal ? PET_NAMES : NAMES)[g][h % 8];

  // El personaje tal como lo escribió la persona; si no dice nada claro, el del tipo de historia
  const wn = subjN;
  let role = g === 'f' ? kit.f : kit.m;
  if (subj.length && wn.length > 2 && !/^(video|historia|cuento)$/.test(wn) && (animal || knownRole || kit === GENERIC || dream || kit.stems.some((st) => wn.startsWith(st.split(' ')[0])))) role = subj.join(' ').toLocaleLowerCase('es-ES');
  // lo que hace ("que viaja a Marte") o dónde está ("en el colegio")
  const doing = /^(que|y)\s+/i.test(rest) ? rest.replace(/^(?:que|y)\s+/i, '').trim() : '';
  const place = !doing && /^(en|a|al|de|del|por|sobre|durante)\s+/i.test(rest) ? rest.trim() : '';
  const un = g === 'f' ? 'una' : 'un';
  // Gancho: lo que pide la idea, y si no dice nada, el gancho del tipo de historia.
  // "Rubén, un soldado, …": con el nombre delante, el soldado del gancho es el mismo personaje.
  const who = `${name}, ${un} ${role},`;
  const hook = doing && doing.split(/\s+/).length >= 2 ? `${who} ${doing}… y lo que pasó después nadie se lo esperaba.` : `${who} ${genderize(kit.hook, g)}… y le cambió la vida para siempre.`;
  const fill = (s: string) => genderize(s, g).replace(/\{nombre\}/g, name);
  // Si el propio personaje ya dice dónde está ("un camarero" → restaurante), no lo mandamos a otro sitio
  const where = place ? place : (kit === GENERIC || dream) && bestRule(norm(role), SETTINGS) ? 'desde hacía muchos años' : fill(kit.where);
  const parts = [
    hook,
    `${name} era ${un} ${role} ${where}. ${fill(kit.routine)}.`,
    `Pero un día, ${fill(kit.problem)}.`,
    `${fill(kit.friend)} le dijo: "${fill(kit.advice)}".`,
    `${name} se quedó pensando un buen rato. Tenía miedo, pero sabía lo que tenía que hacer.`,
    `Al final, se armó de valor y ${fill(kit.action)}.`,
    `${fill(kit.rival)} ${fill(kit.rivalReact)}.`,
    `De repente, ${fill(kit.twist)}.`,
    `${fill(kit.ending)}.`,
    '¿Tú qué habrías hecho?',
  ];
  return parts.map(cap).join('\n\n');
}
