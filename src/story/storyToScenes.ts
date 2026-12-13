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
import { makeActor, makeScene } from '../data/defaults';
import { uid } from '../util/id';
import { seedFrom } from '../util/math';
import { estimateSpeech, sceneDuration } from '../engine/timeline';
import { analyzeCast } from './characters';
import { planCameraKeys } from './cameraPlan';
import {
  ACTIONS,
  EMOTES,
  EXPRESSIONS,
  EXPRESSION_MOOD,
  MOODS,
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
} from './lexicon';

export interface StoryResult {
  scenes: Scene[];
  characters: CharacterDef[];
  warnings: string[];
  estimatedDuration: number;
  voiceSpeed: number;
  /** La persona escribió una idea corta y se ha escrito una historia completa con ella. */
  fromIdea?: boolean;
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

// ------------------------------------------------------------------ escenas
// Planos de narración: ciclo fijo (sin azar) que alterna acercamientos suaves, paneos laterales
// y órbitas lentas para que la imagen nunca se quede muerta.
const NARRATION_SHOTS: [ShotSize, CameraMove][] = [
  ['medio', 'acercar'],
  ['americano', 'derecha'],
  ['medio', 'orbita_der'],
  ['americano', 'izquierda'],
  ['medio', 'orbita_izq'],
];
// Cambio de lugar: zoom out para mostrar el entorno, alternando con paneos laterales
const ESTABLISH: CameraMove[] = ['alejar', 'derecha', 'alejar', 'izquierda'];
// Llegadas: el personaje entra andando por su lado; apariciones súbitas: entra de golpe
const ARRIVE = ['llego', 'llega', 'entro', 'entra ', 'se acerco', 'se acerca', 'vino', 'viene', 'regreso', 'volvio', 'irrumpio', 'aparecio por'];
const POP_IN = ['aparecio', 'surgio', 'de la nada', 'salto delante'];
const ALT_MOVE: Partial<Record<CameraMove, CameraMove>> = {
  zoom_rapido: 'acercar',
  acercar: 'orbita_der',
  alejar: 'derecha',
  derecha: 'izquierda',
  izquierda: 'derecha',
  orbita_der: 'orbita_izq',
  orbita_izq: 'orbita_der',
  seguimiento: 'derecha',
  contrapicado: 'acercar',
  picado: 'acercar',
  vertigo: 'zoom_rapido',
};
// Estilo de los Shorts de referencia: al cambiar de lugar, fundido encadenado (de vez en cuando un
// zoom); en el mismo lugar, corte seco o fundido corto. Nada de barridos ni giros llamativos.
const SETTING_TRANSITIONS: TransitionType[] = ['fundido', 'fundido', 'zoom', 'fundido'];
const SAME_TRANSITIONS: TransitionType[] = ['corte', 'fundido', 'corte', 'corte', 'fundido'];

const STRONG: Expression[] = ['llorando', 'furioso', 'asustado', 'sorprendido', 'enamorado', 'risa'];
const SLOTS: Record<number, number[]> = { 1: [0], 2: [-0.42, 0.42], 3: [-0.66, 0, 0.66] };

/** Reparte los personajes en posiciones manteniendo el lado que ocupaban en la escena anterior
 *  (si alguien estaba a la izquierda, sigue a la izquierda: sin saltos de un lado a otro). */
function assignSlots(ids: string[], lastX: Map<string, number>): number[] {
  const xs = SLOTS[ids.length] ?? SLOTS[3];
  if (ids.length < 2) return [0];
  const perms: number[][] = ids.length === 2 ? [[0, 1], [1, 0]] : [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];
  let best = perms[0];
  let bestScore = -Infinity;
  for (const pm of perms) {
    let score = 0;
    ids.forEach((id, k) => {
      const lx = lastX.get(id);
      if (lx !== undefined) score -= Math.abs(xs[pm[k]] - lx) + (Math.sign(xs[pm[k]]) !== Math.sign(lx) && lx !== 0 && xs[pm[k]] !== 0 ? 1 : 0);
    });
    if (score > bestScore + 1e-6) {
      bestScore = score;
      best = pm;
    }
  }
  return ids.map((_, k) => xs[best[k]]);
}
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
  return !['calle', 'casa_exterior', 'parque', 'feria', 'bosque', 'playa', 'desierto', 'montana', 'espacio'].includes(p);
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

  // Reparto: se analiza TODA la historia antes de crear las escenas (fichas coherentes)
  const analysis = analyzeCast(project, sentences.map((s) => s.text));
  const { cast } = analysis;
  const protagonistId = analysis.protagonistId;
  const sentIdx = new Map(sentences.map((s, i) => [s, i]));
  const names = new Map([...project.characters, ...cast.map((c) => c.def)].map((c) => [c.id, c.name]));
  const lastX = new Map<string, number>();

  let env: { preset: EnvPreset; time: TimeOfDay; weather: Weather } = { preset: 'salon', time: 'dia', weather: 'ninguno' };
  // Lugar inicial: el que mejor encaja con el comienzo; si no dice nada, el primero que aparezca en la historia
  const fullNorm = norm(sentences.map((s) => s.text).join(' '));
  const openSetting = bestRule(norm(groups[0].map((s) => s.text).join(' ')), SETTINGS);
  const firstSetting = openSetting ?? allRules(fullNorm, SETTINGS)[0];
  if (firstSetting) env.preset = firstSetting.value;
  const firstTime = bestRule(norm(groups[0].map((s) => s.text).join(' ') + ' ' + (groups[1] || []).map((s) => s.text).join(' ')), TIMES);
  if (firstTime) env.time = firstTime.value;

  let prevActors: string[] = [protagonistId];
  let prevMood: Mood = 'tension';
  let prevShot = '';
  let rot = 0;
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
    let setHit = bestRule(nPlace, SETTINGS);
    // pista débil ("el público") con el lugar ya establecido: no cambiamos de sitio
    if (setHit && setHit.value === 'escenario' && setHit.score < 0.8 && !isFirst) setHit = null;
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

    // Personajes presentes (según las menciones del análisis de toda la historia)
    const hits: { id: string; at: number }[] = [];
    let off = 0;
    for (const s of g) {
      for (const m of analysis.mentions[sentIdx.get(s) ?? -1] ?? []) hits.push({ id: m.id, at: off + m.at });
      off += norm(s.text).length + 1;
    }
    hits.sort((a, b) => a.at - b.at);
    const mentioned = hits.map((x) => x.id);
    let ids = mentioned.length ? [...new Set(mentioned)] : [...prevActors];
    // ¿El primer personaje nombrado es complemento ("llamó a su jefe", "habló con la policía")?
    // Entonces el sujeto implícito es el protagonista, que pasa a dirigir la escena.
    const firstAt = hits.length ? hits[0].at : -1;
    const firstIsObject =
      firstAt > 0 && hits[0].id !== protagonistId && /(^|\s)(a|al|con|de|del|para|por|contra|sin|hacia)\s+((su|sus|la|el|los|las|mi|mis|tu|un|una|aquel|aquella|este|esta)\s+)?$/.test(n.slice(0, firstAt));
    // El protagonista suele estar en escena salvo que se hable claramente de otros
    if (!ids.includes(protagonistId) && (ids.length < 2 || isFirst || isLast || firstIsObject)) {
      if (mentioned.length && !isFirst && !firstIsObject) ids.push(protagonistId);
      else ids.unshift(protagonistId);
    } else if (firstIsObject && ids[0] !== protagonistId) {
      ids = [protagonistId, ...ids.filter((x) => x !== protagonistId)];
    }
    if (isLast && ids[0] !== protagonistId) ids = [protagonistId, ...ids.filter((x) => x !== protagonistId)];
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
      // si alguien camina o corre, la cámara lo acompaña; si no, se abre para enseñar el lugar
      move = action === 'caminar' || action === 'correr' ? 'seguimiento' : ESTABLISH[estIdx++ % ESTABLISH.length];
    } else if (twist && (expression === 'sorprendido' || expression === 'asustado')) {
      shot = 'primer_plano';
      move = 'vertigo';
      intensity = 1.2;
    } else if (STRONG.includes(expression)) {
      shot = 'primer_plano';
      // sorpresa o miedo: acercamiento rápido; el resto de emociones: acercamiento lento
      move = expression === 'sorprendido' || expression === 'asustado' ? 'zoom_rapido' : 'acercar';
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
    } else if (dialogue) {
      // conversación: plano medio con acercamiento lento (las dos caras a la vista)
      shot = 'medio';
      move = 'acercar';
      intensity = 0.6;
    } else if (setHit && setHit.value === prevPreset && setHit.score >= 1 && !mentioned.length) {
      // se describe el lugar sin personajes nuevos: zoom out para mostrar el entorno
      shot = 'americano';
      move = 'alejar';
    } else {
      [shot, move] = NARRATION_SHOTS[rot++ % NARRATION_SHOTS.length];
    }
    // no repetir el mismo plano y movimiento dos escenas seguidas: variante con la misma intención
    if (shot + move === prevShot && !isFirst) move = ALT_MOVE[move] ?? move;
    prevShot = shot + move;

    // Transición de entrada
    let transition: TransitionType = 'corte';
    if (!isFirst) {
      if (skip) transition = 'negro';
      else if (twist) transition = allRules(n, VFX_RULES).some((x) => x.value === 'glitch') ? 'glitch' : 'blanco';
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

    // Actores: cada uno conserva su lado respecto a la escena anterior
    const slotX = assignSlots(ids, lastX);
    // entra andando quien "llega"/"entra" (verbo poco después de nombrarlo); aparece de golpe quien "aparece"
    const arriveAt = findStem(n, ARRIVE);
    const popAt = findStem(n, POP_IN);
    const firstMention = (id: string) => hits.find((h) => h.id === id)?.at ?? -1;
    const verbFor = (id: string, at: number) => {
      const m = firstMention(id);
      return at >= 0 && m >= 0 && at > m && at - m < 60;
    };
    const actors: SceneActor[] = ids.map((id, k) => {
      const main = k === 0;
      const count = ids.length;
      const x = slotX[k];
      const first = !seen.has(id);
      seen.add(id);
      const exp: Expression = main ? expression : REACTION[expression] ?? (question ? 'pensativo' : 'neutral');
      let act: Action = main ? action : dialogue ? 'quieto' : exp === 'risa' ? 'reir' : 'quieto';
      if (!main && (expression === 'furioso' || action === 'gritar')) act = 'encogerse';
      if (!main && action === 'pelear') act = 'pelear';
      const walking = main && (action === 'caminar' || action === 'correr');
      // mirada: hacia el centro (hacia los demás); si está solo, hacia donde estaba la acción antes
      const prev = lastX.get(id);
      const facing: 1 | -1 = count > 1 ? (x < 0 ? 1 : x > 0 ? -1 : main ? 1 : -1) : prev !== undefined && prev > 0.05 ? -1 : 1;
      const enter = first && !isFirst && !walking ? (verbFor(id, arriveAt) ? (x < 0 ? 'izquierda' : 'derecha') : verbFor(id, popAt) ? 'pop' : 'ninguna') : 'ninguna';
      // quien camina llega desde el lado de fuera hasta su sitio (nunca atraviesa a los demás)
      const from = x > 0.05 ? x + 0.55 : x < -0.05 ? x - 0.55 : x - 0.5;
      const to = Math.abs(x) > 0.05 ? x : x + 0.15;
      return makeActor(id, {
        x: walking ? from : x,
        moveToX: walking ? to : null,
        depth: count === 3 && x === 0 ? 0.45 : main ? 0.18 : 0.24,
        facing,
        expression: exp,
        action: act,
        emote: main ? emote : 'ninguno',
        enter,
        speaking: dialogue && main,
      });
    });
    actors.forEach((a) => lastX.set(a.characterId, a.moveToX ?? a.x));

    // Línea de tiempo de la cámara (zoom y enfoque) sincronizada con la narración
    const keys = planCameraKeys({ text, settings, shot, move, actorIds: ids, mentions: hits, isLast, names });
    if (keys.some((k) => k.zoom > 1) && move === 'acercar') intensity = Math.min(intensity, 0.55);

    const scene = makeScene({
      text,
      env: { preset: env.preset, time: env.time, weather: env.weather, imageId: null, variant: 1 + (seedFrom(env.preset + gi) % 5) },
      camera: { shot, move, intensity, focus: 'auto', dof: shot === 'primer_plano' ? 0.75 : shot === 'general' ? 0.1 : shot === 'americano' ? 0.3 : 0.45, handheld: true, keys },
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
  // Los personajes reutilizados llevan la ficha actualizada (mismo id, mismo aspecto en todas las escenas)
  const updated = new Map(cast.map((c) => [c.def.id, c.def]));
  const characters = project.characters.filter((c) => usedIds.has(c.id) || !PLACEHOLDER.has(norm(c.name))).map((c) => updated.get(c.id) ?? c);
  for (const c of cast) if (!characters.some((x) => x.id === c.def.id)) characters.push(c.def);

  return { scenes, characters, warnings, estimatedDuration: estimated, voiceSpeed: speed };
}

