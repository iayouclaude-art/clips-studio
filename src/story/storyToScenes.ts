// Convierte una historia escrita en español en una lista de escenas animadas:
// divide el texto, detecta personajes, lugares, emociones y acciones, y elige cámara,
// transiciones, efectos visuales y sonidos con ritmo de YouTube Shorts.
import type {
  Action,
  CameraMove,
  CharacterDef,
  Emote,
  EnvPreset,
  Expression,
  Mood,
  Project,
  Scene,
  SceneActor,
  SceneSfx,
  ShotSize,
  TimeOfDay,
  TransitionType,
  VfxType,
  Weather,
} from '../types';
import { makeActor, makeCharacter, makeScene } from '../data/defaults';
import { uid } from '../util/id';
import { rng, seedFrom } from '../util/math';
import { estimateSpeech, sceneDuration } from '../engine/timeline';
import {
  ACTIONS,
  ARCHETYPES,
  EMOTES,
  EXPRESSIONS,
  EXPRESSION_MOOD,
  MOODS,
  NOT_NAMES,
  PALETTE,
  SETTINGS,
  SFX_RULES,
  TIMES,
  TIME_SKIP,
  TWIST,
  VFX_RULES,
  WEATHER,
  allRules,
  bestRule,
  findStem,
  norm,
  KNOWN_NAMES,
} from './lexicon';

export interface StoryResult {
  scenes: Scene[];
  characters: CharacterDef[];
  warnings: string[];
  estimatedDuration: number;
  voiceSpeed: number;
}

interface Sentence {
  text: string;
  para: number;
  words: number;
  dialogue: boolean;
}

// ------------------------------------------------------------------ texto
function splitSentences(story: string): { title: string | null; sentences: Sentence[] } {
  const paras = story
    .replace(/\r/g, '')
    .split(/\n\s*\n|\n(?=\s*[-—–])/)
    .map((p) => p.replace(/\s+/g, ' ').trim())
    .filter(Boolean);
  let title: string | null = null;
  if (paras.length > 1) {
    const first = paras[0].replace(/^t[ií]tulo:\s*/i, '');
    const words = first.split(/\s+/).length;
    if ((/^t[ií]tulo:/i.test(paras[0]) || !/[.!?…:"»”]$/.test(first)) && words <= 10) {
      title = first.replace(/^#+\s*/, '');
      paras.shift();
    }
  }
  const sentences: Sentence[] = [];
  paras.forEach((p, para) => {
    // Respeta las comillas: no corta dentro de un diálogo entrecomillado
    const parts: string[] = [];
    let buf = '';
    let inQuote = false;
    for (let i = 0; i < p.length; i++) {
      const ch = p[i];
      buf += ch;
      if (ch === '"' || ch === '«' || ch === '“') inQuote = ch === '"' ? !inQuote : true;
      else if (ch === '»' || ch === '”') inQuote = false;
      if (!inQuote && /[.!?…]/.test(ch)) {
        while (i + 1 < p.length && /[.!?…"»”)]/.test(p[i + 1])) buf += p[++i];
        // No corta antes de una acotación de diálogo ("—¿Hay alguien? —preguntó.") ni si sigue minúscula
        if (i + 1 >= p.length || (/\s/.test(p[i + 1]) && !/^\s*(?:[—–-]\s*)?\p{Ll}/u.test(p.slice(i + 1)))) {
          parts.push(buf.trim());
          buf = '';
        }
      }
    }
    if (buf.trim()) parts.push(buf.trim());
    for (const t of parts) {
      if (!/[\p{L}\p{N}]/u.test(t)) continue;
      sentences.push({ text: t, para, words: t.split(/\s+/).length, dialogue: /^[-—–]|["«“]/.test(t) });
    }
  });
  return { title, sentences };
}

/** Parte frases muy largas por comas o conjunciones. */
function splitLong(s: Sentence, maxWords: number): Sentence[] {
  if (s.words <= maxWords) return [s];
  const pieces = s.text.split(/(?<=[,;:])\s+|\s+(?=(?:pero|aunque|mientras|cuando|porque|así que|y entonces|hasta que)\s)/i);
  const out: Sentence[] = [];
  let acc = '';
  for (const p of pieces) {
    const cand = acc ? acc + ' ' + p : p;
    if (acc && cand.split(/\s+/).length > maxWords) {
      out.push({ ...s, text: acc, words: acc.split(/\s+/).length });
      acc = p;
    } else acc = cand;
  }
  if (acc) out.push({ ...s, text: acc, words: acc.split(/\s+/).length });
  return out;
}

// ------------------------------------------------------------------ personajes
interface CastEntry {
  named?: boolean;
  def: CharacterDef;
  keys: string[]; // nombres/raíces normalizadas que lo identifican
  count: number;
  firstAt: number;
}

function femaleName(name: string): boolean {
  const n = norm(name);
  const male = ['luca', 'borja', 'josema', 'jota', 'garcia', 'kika'];
  if (male.includes(n)) return false;
  return /a$/.test(n) || ['carmen', 'isabel', 'pilar', 'raquel', 'ines', 'belen', 'rocio', 'consuelo', 'mercedes', 'dolores', 'lourdes', 'ruth', 'esther', 'noemi', 'beatriz', 'raquel', 'iris', 'abril', 'carol', 'miriam'].includes(n);
}

function detectNames(sentences: Sentence[]): { name: string; count: number; first: number }[] {
  const counts = new Map<string, { name: string; count: number; mid: number; first: number }>();
  sentences.forEach((s, si) => {
    for (const m of s.text.matchAll(/\p{L}+/gu)) {
      const w = m[0];
      if (!/^\p{Lu}\p{Ll}{1,}$/u.test(w)) continue;
      if (NOT_NAMES.has(norm(w))) continue;
      const before = s.text.slice(0, m.index).trimEnd();
      // Tras un punto, comillas, exclamación, guion o dos puntos la mayúscula no indica nombre propio
      const startLike = !before || /[.!?¡¿"«“—–:(-]$/.test(before);
      const k = norm(w);
      const e = counts.get(k) || { name: w, count: 0, mid: 0, first: si };
      e.count++;
      if (!startLike) e.mid++;
      counts.set(k, e);
    }
  });
  return [...counts.values()]
    .filter((e) => e.mid > 0 || e.count > 1 || KNOWN_NAMES.has(norm(e.name)))
    .sort((a, b) => b.count - a.count || a.first - b.first)
    .slice(0, 5)
    .map((e) => ({ name: e.name, count: e.count, first: e.first }));
}

function buildCast(project: Project, sentences: Sentence[]): { cast: CastEntry[]; protagonist: CastEntry } {
  const full = norm(sentences.map((s) => s.text).join(' '));
  const names = detectNames(sentences);
  const existing = project.characters.filter((c) => norm(c.name) !== 'narrador');
  const cast: CastEntry[] = [];
  const used = new Set<string>();
  let colorIdx = 0;
  const nextColor = () => PALETTE[colorIdx++ % PALETTE.length];

  // 1) Nombres propios: reutiliza personajes existentes con ese nombre o crea uno nuevo
  for (const n of names) {
    const key = norm(n.name);
    let def = existing.find((c) => norm(c.name) === key);
    if (!def) {
      const fem = femaleName(n.name);
      // ¿Aparece junto a un rol? ("su jefe Ramón", "la policía Ana")
      const role = ARCHETYPES.find((a) => a.stems.some((st) => new RegExp(st.trim() + '\\s+' + key).test(full) || new RegExp(key + ',?\\s+(el|la|su)\\s+' + st.trim()).test(full)));
      const base = role ? role.look : fem ? ARCHETYPES.find((a) => a.name === 'Ella')!.look : {};
      def = makeCharacter({
        name: n.name,
        top: fem ? 'vestido' : 'camiseta',
        topColor: nextColor(),
        bottom: fem ? 'ninguno' : 'pantalon',
        bottomColor: '#1e293b',
        hair: fem ? 'largo' : cast.length % 3 === 1 ? 'pincho' : 'corto',
        hairColor: ['#2b1d14', '#4a2c1a', '#111111', '#7c4a1e'][cast.length % 4],
        shoes: !fem,
        cheeks: fem,
        height: fem ? 0.96 : 1,
        ...base,
      });
    }
    used.add(def.id);
    cast.push({ def, keys: [key], count: n.count, firstAt: n.first, named: true });
  }
  // 2) Roles sin nombre ("su jefe", "un policía")
  for (const a of ARCHETYPES) {
    const at = findStem(full, a.stems);
    if (at < 0) continue;
    // Si un personaje con nombre ya ocupa ese rol, añade la raíz como alias
    const named = cast.find((c) => a.stems.some((st) => new RegExp(st.trim() + '\\s+' + c.keys[0]).test(full)));
    if (named) {
      named.keys.push(...a.stems.map((s) => s.trim()));
      continue;
    }
    if (cast.length >= 5) break;
    let def = existing.find((c) => norm(c.name) === norm(a.name) && !used.has(c.id));
    if (!def) def = makeCharacter({ name: a.name, ...a.look });
    used.add(def.id);
    const count = a.stems.reduce((n, st) => n + (full.match(new RegExp('(^|[^a-z])' + st.trim(), 'g'))?.length || 0), 0);
    cast.push({ def, keys: a.stems.map((s) => s.trim()), count, firstAt: Math.floor((at / Math.max(1, full.length)) * sentences.length) });
  }
  // 3) Protagonista: el más mencionado; si no hay nadie, el protagonista del reparto
  const byWeight = (a: CastEntry, b: CastEntry) => b.count - a.count || a.firstAt - b.firstAt;
  let protagonist = cast.filter((c) => c.named).sort(byWeight)[0] ?? [...cast].sort(byWeight)[0];
  if (!protagonist) {
    const def = existing.find((c) => norm(c.name) === 'protagonista') || existing[0] || makeCharacter({ name: 'Protagonista', top: 'camiseta', topColor: '#2563eb', bottom: 'pantalon', hair: 'corto', shoes: true });
    protagonist = { def, keys: ['protagonista'], count: 99, firstAt: 0 };
    cast.unshift(protagonist);
  }
  // Pronombres y referencias genéricas apuntan al protagonista
  protagonist.keys.push('este hombre', 'esta mujer', 'este chico', 'esta chica', 'nuestro protagonista', 'nuestra protagonista');
  return { cast, protagonist };
}

// ------------------------------------------------------------------ escenas
const SHOT_ROTATION: [ShotSize, CameraMove][] = [
  ['medio', 'acercar'],
  ['americano', 'derecha'],
  ['primer_plano', 'acercar'],
  ['medio', 'orbita_der'],
  ['americano', 'izquierda'],
  ['medio', 'alejar'],
  ['primer_plano', 'subir'],
  ['medio', 'orbita_izq'],
];
const ESTABLISH: CameraMove[] = ['izquierda', 'derecha', 'alejar', 'orbita_izq', 'subir', 'orbita_der', 'bajar'];
const SETTING_TRANSITIONS: TransitionType[] = ['barrido', 'zoom', 'deslizar', 'fundido', 'circulo', 'giro'];
const SAME_TRANSITIONS: TransitionType[] = ['corte', 'corte', 'zoom', 'corte', 'barrido', 'corte', 'deslizar'];

const STRONG: Expression[] = ['llorando', 'furioso', 'asustado', 'sorprendido', 'enamorado', 'risa'];
const REACTION: Partial<Record<Expression, Expression>> = {
  furioso: 'asustado',
  enfadado: 'nervioso',
  llorando: 'triste',
  triste: 'triste',
  risa: 'risa',
  feliz: 'feliz',
  sorprendido: 'sorprendido',
  asustado: 'asustado',
  enamorado: 'avergonzado',
  malvado: 'confundido',
  orgulloso: 'feliz',
};

const ACTIVE_ACTIONS: Action[] = ['correr', 'saltar', 'pelear', 'caer', 'bailar', 'celebrar'];

function interiorPreset(p: EnvPreset) {
  return !['calle', 'casa_exterior', 'parque', 'bosque', 'playa', 'desierto', 'montana', 'espacio'].includes(p);
}

export function storyToScenes(story: string, project: Project): StoryResult {
  const warnings: string[] = [];
  const settings = project.settings;
  const { title, sentences: raw } = splitSentences(story);
  if (!raw.length) return { scenes: [], characters: project.characters, warnings: ['La historia está vacía.'], estimatedDuration: 0, voiceSpeed: settings.voice.speed };

  const totalWords = raw.reduce((a, s) => a + s.words, 0);
  const target = Math.max(10, settings.targetDuration);
  const targetScenes = Math.max(3, Math.min(40, Math.round(target / 3.4)));
  const ideal = Math.max(6, Math.min(24, totalWords / targetScenes));
  const sentences = raw.flatMap((s) => splitLong(s, Math.max(18, Math.round(ideal * 1.8))));

  // Agrupa frases en escenas
  const groups: Sentence[][] = [];
  let cur: Sentence[] = [];
  let curWords = 0;
  sentences.forEach((s, i) => {
    const hook = groups.length === 0 && cur.length > 0; // la primera frase va sola: es el gancho
    const breakPara = cur.length > 0 && cur[cur.length - 1].para !== s.para;
    const tooLong = curWords + s.words > ideal * 1.25;
    const dialogueBreak = cur.length > 0 && (s.dialogue || cur[cur.length - 1].dialogue);
    const skip = cur.length > 0 && TIME_SKIP.some((k) => norm(s.text).startsWith(k));
    if (cur.length && (hook || breakPara || tooLong || dialogueBreak || skip)) {
      groups.push(cur);
      cur = [];
      curWords = 0;
    }
    cur.push(s);
    curWords += s.words;
    if (i === sentences.length - 1) groups.push(cur);
  });

  const { cast, protagonist } = buildCast(project, sentences);
  const r = rng(seedFrom(story.slice(0, 200)) || 7);

  let env: { preset: EnvPreset; time: TimeOfDay; weather: Weather } = { preset: 'salon', time: 'dia', weather: 'ninguno' };
  // Lugar inicial: el primero que aparezca en toda la historia
  const fullNorm = norm(sentences.map((s) => s.text).join(' '));
  const firstSetting = allRules(fullNorm, SETTINGS)[0];
  if (firstSetting) env.preset = firstSetting.value;
  const firstTime = bestRule(norm(groups[0].map((s) => s.text).join(' ') + ' ' + (groups[1] || []).map((s) => s.text).join(' ')), TIMES);
  if (firstTime) env.time = firstTime.value;

  let prevActors: string[] = [protagonist.def.id];
  let prevMood: Mood = 'tension';
  let prevShot = '';
  let rot = Math.floor(r() * SHOT_ROTATION.length);
  let estIdx = 0;
  let trIdx = 0;
  let sameIdx = 0;
  const seen = new Set<string>();
  const scenes: Scene[] = [];

  groups.forEach((g, gi) => {
    const text = g.map((s) => s.text).join(' ');
    const n = norm(text);
    const isFirst = gi === 0;
    const isLast = gi === groups.length - 1;
    const dialogue = g.some((s) => s.dialogue);
    const question = /\?/.test(text);
    const exclaim = /!/.test(text);

    // Lugar, momento y clima (se mantienen hasta que el texto los cambie)
    const prevPreset = env.preset;
    // "volvía del trabajo" indica de dónde viene, no dónde está
    const nPlace = n.replace(/(volv|sal|regres|ven|llegab|llego|vuelv)[a-z]*\s+(del|de la|de)\s+[a-z]+/g, ' ');
    const setHit = bestRule(nPlace, SETTINGS);
    if (setHit && !isFirst) env = { ...env, preset: setHit.value };
    const timeHit = bestRule(n, TIMES);
    if (timeHit) env = { ...env, time: timeHit.value };
    const wHit = bestRule(n, WEATHER);
    const skipping = !isFirst && TIME_SKIP.some((k) => n.includes(k));
    if (wHit) env = { ...env, weather: wHit.value };
    else if (skipping) env = { ...env, weather: 'ninguno' };
    else if (setHit && setHit.value !== prevPreset) env = { ...env, weather: 'ninguno' };
    if (env.weather === 'nieve' && interiorPreset(env.preset)) env = { ...env, weather: 'ninguno' };
    const settingChanged = !isFirst && env.preset !== prevPreset;

    // Personajes presentes
    const hits = cast
      .map((c) => ({ c, at: findStem(n, c.keys) }))
      .filter((x) => x.at >= 0)
      .sort((a, b) => a.at - b.at);
    const mentioned = hits.map((x) => x.c.def.id);
    let ids = mentioned.length ? [...new Set(mentioned)] : [...prevActors];
    // ¿El primer personaje nombrado es complemento ("llamó a su jefe", "habló con la policía")?
    // Entonces el sujeto implícito es el protagonista, que pasa a dirigir la escena.
    const firstAt = hits.length ? hits[0].at : -1;
    const firstIsObject =
      firstAt > 0 && hits[0].c !== protagonist && /(^|\s)(a|al|con|de|del|para|por|contra|sin|hacia)\s+((su|sus|la|el|los|las|mi|mis|tu|un|una|aquel|aquella|este|esta)\s+)?$/.test(n.slice(0, firstAt));
    // El protagonista suele estar en escena salvo que se hable claramente de otros
    if (!ids.includes(protagonist.def.id) && (ids.length < 2 || isFirst || isLast || firstIsObject)) {
      if (mentioned.length && !isFirst && !firstIsObject) ids.push(protagonist.def.id);
      else ids.unshift(protagonist.def.id);
    } else if (firstIsObject && ids[0] !== protagonist.def.id) {
      ids = [protagonist.def.id, ...ids.filter((x) => x !== protagonist.def.id)];
    }
    if (isLast && ids[0] !== protagonist.def.id) ids = [protagonist.def.id, ...ids.filter((x) => x !== protagonist.def.id)];
    ids = ids.slice(0, 3);
    if (mentioned.length) prevActors = ids;

    // Emoción, acción, emoticono
    const exprHit = bestRule(n, EXPRESSIONS);
    let expression: Expression = exprHit?.value ?? (question ? 'pensativo' : exclaim ? 'sorprendido' : 'neutral');
    const actHit = bestRule(n, ACTIONS);
    let action: Action = actHit?.value ?? (dialogue ? 'hablar' : 'quieto');
    if (expression === 'llorando' && action === 'quieto') action = 'llorar';
    if (expression === 'risa' && action === 'quieto') action = 'reir';
    if (expression === 'asustado' && action === 'quieto') action = 'temblar';
    if (expression === 'pensativo' && action === 'quieto') action = 'pensar';
    if (expression === 'orgulloso' && action === 'quieto') action = 'celebrar';
    const emoteHit = bestRule(n, EMOTES);
    let emote: Emote = emoteHit?.value ?? 'ninguno';
    if (isLast && question) {
      emote = 'interrogacion';
      if (expression === 'neutral') expression = 'pensativo';
    }

    // Ambiente musical (suavizado: solo cambia con indicios claros)
    const moodHit = bestRule(n, MOODS);
    let mood: Mood = prevMood;
    const exprMood = EXPRESSION_MOOD[expression];
    if (moodHit && moodHit.score >= 1) mood = moodHit.value;
    else if (exprMood && STRONG.includes(expression)) mood = exprMood;
    if (isFirst && mood === 'neutral') mood = 'tension';
    prevMood = mood;

    const twist = TWIST.some((k) => n.includes(k));
    const skip = TIME_SKIP.some((k) => n.includes(k));

    // Cámara
    let shot: ShotSize;
    let move: CameraMove;
    let intensity = 1;
    if (isFirst) {
      shot = 'medio';
      move = 'zoom_rapido';
      intensity = 1.2;
    } else if (settingChanged || skip) {
      shot = 'general';
      move = ESTABLISH[estIdx++ % ESTABLISH.length];
    } else if (twist && (expression === 'sorprendido' || expression === 'asustado')) {
      shot = 'primer_plano';
      move = 'vertigo';
      intensity = 1.2;
    } else if (STRONG.includes(expression)) {
      shot = 'primer_plano';
      move = r() < 0.5 ? 'acercar' : 'zoom_rapido';
    } else if (ACTIVE_ACTIONS.includes(action)) {
      shot = 'americano';
      move = action === 'pelear' || action === 'caer' ? 'temblor' : 'seguimiento';
    } else if (expression === 'malvado' || n.includes('poder') || n.includes('amenaz')) {
      shot = 'medio';
      move = 'contrapicado';
    } else if (expression === 'triste' || expression === 'avergonzado') {
      shot = 'medio';
      move = 'picado';
    } else if (isLast) {
      shot = 'primer_plano';
      move = 'acercar';
    } else {
      [shot, move] = SHOT_ROTATION[rot++ % SHOT_ROTATION.length];
    }
    if (shot + move === prevShot) [shot, move] = SHOT_ROTATION[rot++ % SHOT_ROTATION.length];
    prevShot = shot + move;

    // Transición de entrada
    let transition: TransitionType = 'corte';
    if (!isFirst) {
      if (skip) transition = 'negro';
      else if (twist) transition = r() < 0.5 ? 'glitch' : 'blanco';
      else if (settingChanged) transition = SETTING_TRANSITIONS[trIdx++ % SETTING_TRANSITIONS.length];
      else transition = SAME_TRANSITIONS[sameIdx++ % SAME_TRANSITIONS.length];
    }

    // Efectos visuales
    const vfx = new Set<VfxType>(allRules(n, VFX_RULES).map((x) => x.value).slice(0, 2));
    if (env.weather === 'lluvia' || env.weather === 'tormenta') vfx.delete('lluvia');
    if (isFirst && exclaim) vfx.add('destello');
    if (twist && !vfx.has('glitch') && transition === 'glitch') vfx.add('glitch');

    // Efectos de sonido sincronizados con la palabra que los provoca
    const speech = estimateSpeech(text, settings);
    const lead = settings.voice.leadIn;
    const sfx: SceneSfx[] = [];
    for (const hit of allRules(n, SFX_RULES).slice(0, 2)) {
      const at = Math.max(0, lead + speech * (hit.at / Math.max(1, n.length)) - (hit.value === 'riser' ? 2 : 0.05));
      sfx.push({ id: uid('x'), kind: hit.value, at: Math.round(at * 100) / 100, volume: hit.value === 'disco' || hit.value === 'tension' ? 0.5 : 0.8, assetId: null });
    }
    if (isFirst && !sfx.some((x) => x.kind === 'boom')) sfx.unshift({ id: uid('x'), kind: 'boom', at: 0, volume: 0.55, assetId: null });
    if (isLast && question && !sfx.length) sfx.push({ id: uid('x'), kind: 'pop', at: Math.round((lead + speech * 0.9) * 100) / 100, volume: 0.6, assetId: null });

    // Actores
    const actors: SceneActor[] = ids.map((id, k) => {
      const main = k === 0;
      const count = ids.length;
      const xs = count === 1 ? [0] : count === 2 ? [-0.42, 0.42] : [-0.62, 0, 0.62];
      const x = xs[k];
      const first = !seen.has(id);
      seen.add(id);
      const exp: Expression = main ? expression : REACTION[expression] ?? (r() < 0.5 ? 'neutral' : 'pensativo');
      let act: Action = main ? action : dialogue ? 'quieto' : exp === 'risa' ? 'reir' : 'quieto';
      if (!main && (expression === 'furioso' || action === 'gritar')) act = 'encogerse';
      if (!main && action === 'pelear') act = 'pelear';
      const walking = main && (action === 'caminar' || action === 'correr');
      return makeActor(id, {
        x: walking ? x - 0.5 : x,
        moveToX: walking ? x + 0.15 : null,
        depth: count === 3 && k === 1 ? 0.45 : 0.15 + r() * 0.12,
        facing: count === 1 ? (r() < 0.5 ? 1 : -1) : x < 0 ? 1 : -1,
        expression: exp,
        action: act,
        emote: main ? emote : 'ninguno',
        enter: first && !isFirst && !walking ? (r() < 0.5 ? 'pop' : x < 0 ? 'izquierda' : 'derecha') : 'ninguna',
        speaking: dialogue && main,
      });
    });

    const scene = makeScene({
      text,
      env: { preset: env.preset, time: env.time, weather: env.weather, imageId: null, variant: 1 + (seedFrom(env.preset + gi) % 5) },
      camera: { shot, move, intensity, focus: 'auto', dof: shot === 'primer_plano' ? 0.45 : shot === 'general' ? 0.1 : 0.28, handheld: true },
      actors,
      transition,
      vfx: [...vfx],
      sfx,
      mood,
      title: isFirst && title ? { text: title, style: 'impacto', position: 'arriba' } : null,
    });
    scenes.push(scene);
  });

  // Duración: ajusta la velocidad de la voz para acercarse a la duración objetivo
  const est = (speed: number) => {
    const s = { ...settings, voice: { ...settings.voice, speed } };
    return scenes.reduce((a, sc) => a + sceneDuration(sc, s).dur, 0);
  };
  let speed = settings.voice.speed;
  let estimated = est(speed);
  if (estimated > target * 1.1) {
    const want = Math.min(1.35, speed * (estimated / target));
    if (want > speed + 0.01) {
      speed = Math.round(want * 100) / 100;
      estimated = est(speed);
      warnings.push(`Para acercarse a ${Math.round(target)} s se ha subido la velocidad de la voz a ${speed.toFixed(2)}×.`);
    }
    if (estimated > target * 1.15) warnings.push(`La historia es larga: el vídeo durará unos ${Math.round(estimated)} s. Acorta el texto o sube la duración objetivo.`);
  } else if (estimated < target * 0.7) {
    if (speed > 1.0) {
      speed = Math.max(0.95, Math.round(speed * Math.max(0.9, estimated / target) * 100) / 100);
      estimated = est(speed);
    }
    warnings.push(`La historia es corta: el vídeo durará unos ${Math.round(estimated)} s (objetivo ${Math.round(target)} s). Puedes añadir texto.`);
  }

  // Reparto final: personajes existentes + nuevos detectados. Los personajes de ejemplo
  // ("Protagonista", "Amigo"…) que la historia no usa se quitan para no llenar el reparto.
  const usedIds = new Set(scenes.flatMap((s) => s.actors.map((a) => a.characterId)));
  const PLACEHOLDER = new Set(['protagonista', 'amigo', 'jefe', 'ella']);
  const characters = project.characters.filter((c) => usedIds.has(c.id) || !PLACEHOLDER.has(norm(c.name)));
  for (const c of cast) if (!characters.some((x) => x.id === c.def.id)) characters.push(c.def);

  return { scenes, characters, warnings, estimatedDuration: estimated, voiceSpeed: speed };
}

