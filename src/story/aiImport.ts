// Alternativa gratuita a una API de IA de pago: la app genera un "prompt" que el usuario pega en
// cualquier chatbot gratuito (ChatGPT, Gemini, Copilot...) y luego importa el JSON de respuesta.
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
  SfxKind,
  ShotSize,
  TimeOfDay,
  TransitionType,
  VfxType,
  Weather,
} from '../types';
import { makeActor, makeCharacter, makeScene } from '../data/defaults';
import {
  ACTIONS,
  CAMERA_MOVES,
  EMOTES,
  ENV_PRESETS,
  EXPRESSIONS,
  MOODS,
  SFX_KINDS,
  SHOTS,
  TIMES,
  TRANSITIONS,
  VFX,
  WEATHERS,
} from '../data/options';
import { norm } from './lexicon';
import { ROLE_LABELS, applyProfile, profileFromHints } from './characters';
import { storyToScenes } from './storyToScenes';
import { autoCameraKeys } from './cameraPlan';
import { estimateSpeech } from '../engine/timeline';
import { uid } from '../util/id';

const vals = (o: { value: string }[]) => o.map((x) => x.value);
const MOOD_VALUES = Object.keys(MOODS) as Mood[];

function sceneCount(p: Project) {
  const secs = Math.round(p.settings.targetDuration);
  return { secs, n: Math.max(4, Math.round(secs / 3.4)) };
}

/** Forma del JSON, valores permitidos y reglas: lo mismo para un chatbot o para la IA conectada. */
function scriptSchema(): string {
  return `Responde SOLO con un bloque JSON válido (sin explicaciones) con esta forma exacta:
{
  "titulo": "texto corto opcional para la primera escena",
  "personajes": [{ "nombre": "Carlos", "especie": "humano", "genero": "hombre", "edad": "adulto", "anos": 35, "profesion": "ninguna", "ropa": "camisa y pantalón" }],
  "escenas": [
    {
      "texto": "Frase que lee el narrador (máximo 22 palabras, en español de España)",
      "lugar": "calle",
      "momento": "noche",
      "clima": "ninguno",
      "emocion": "tension",
      "plano": "medio",
      "camara": "acercar",
      "transicion": "corte",
      "efectos": ["dinero"],
      "sonidos": ["whoosh"],
      "personajes": [{ "nombre": "Carlos", "expresion": "sorprendido", "accion": "quieto", "emoticono": "exclamacion", "habla": false }]
    }
  ]
}

Valores permitidos (usa SOLO estos):
- especie: humano, gato, perro, conejo, oso, raton, zorro, leon, cerdo, mono, dinosaurio, pajaro (si la historia es de animales; un animal puede tener profesión: un gato astronauta es especie "gato" y profesion "astronauta")
- genero: hombre, mujer
- edad: bebe, nino, adolescente, joven, adulto, anciano (y "anos" con la edad exacta si la historia la dice)
- profesion: ninguna, ${Object.keys(ROLE_LABELS).filter((k) => k !== 'civil').join(', ')}
- lugar: ${vals(ENV_PRESETS).filter((v) => v !== 'imagen').join(', ')}
- momento: ${vals(TIMES).join(', ')}
- clima: ${vals(WEATHERS).join(', ')}
- emocion (música): ${MOOD_VALUES.join(', ')}
- plano: ${vals(SHOTS).join(', ')}
- camara: ${vals(CAMERA_MOVES).join(', ')}
- transicion: ${vals(TRANSITIONS).join(', ')}
- efectos: ${vals(VFX).join(', ')}
- sonidos: ${vals(SFX_KINDS).filter((v) => v !== 'personalizado').join(', ')}
- expresion: ${vals(EXPRESSIONS).join(', ')}
- accion: ${vals(ACTIONS).join(', ')}
- emoticono: ${vals(EMOTES).join(', ')}

Reglas sobre personajes (muy importante): respeta EXACTAMENTE el género, la edad, la especie, la profesión y la ropa de cada personaje (si es un soldado, "profesion": "soldado"; si es un anciano, "edad": "anciano"; si es un gato, "especie": "gato"). No cambies el género de nadie y usa siempre el mismo "nombre" para el mismo personaje en todas las escenas. Si un personaje no tiene nombre, usa su papel como nombre ("Sargento", "Madre"). Máximo 4 personajes en toda la historia.
Reglas de las escenas: máximo 3 personajes por escena; elige el "lugar" que mejor encaje con lo que se cuenta; varía planos y movimientos de cámara (primeros planos en los momentos de emoción, plano general al presentar un lugar nuevo); usa "fundido" al cambiar de lugar y "corte" dentro del mismo lugar; pon "habla": true solo al personaje que dice una frase entre comillas.`;
}

export function buildAiPrompt(story: string, p: Project): string {
  const { secs, n } = sceneCount(p);
  return `Eres guionista de YouTube Shorts de historias narradas con personajes stickman (muñecos de palo con cabeza blanca redonda) sobre fondos 3D realistas. Convierte la HISTORIA en un guion de unas ${n} escenas para un vídeo vertical de unos ${secs} segundos, con un gancho muy potente en la primera escena, ritmo rápido y un final que invite a comentar.

${scriptSchema()}
Además: no inventes personajes que la historia no menciona.

HISTORIA:
${story.trim()}`;
}

/** De una idea cualquiera a una historia ORIGINAL completa, ya dividida en escenas. */
export function buildIdeaPrompt(idea: string, p: Project): string {
  const { secs, n } = sceneCount(p);
  return `Eres guionista de YouTube Shorts de historias narradas (vídeo vertical) con personajes stickman (muñecos de palo con cabeza redonda; también pueden ser animales dibujados igual) sobre escenarios 3D.

A partir de la IDEA, inventa una historia ORIGINAL y coherente (no copies vídeos, canales ni personajes que ya existan) para un vídeo de unos ${secs} segundos dividido en unas ${n} escenas:
1. Gancho muy potente en la primera frase (que se entienda en menos de 3 segundos).
2. Presentación del protagonista y de lo que quiere.
3. Un problema o conflicto claro.
4. Una decisión valiente.
5. Un giro sorprendente.
6. Un final que cierre la historia y una pregunta al espectador para que comente.
Narración en español de España, natural, frases cortas (máximo 22 palabras por escena). Puedes incluir diálogos breves entre comillas dentro de "texto".
Respeta EXACTAMENTE lo que pide la idea: si el protagonista es un animal con profesión (un gato astronauta), es ese animal con esa profesión; si la idea dice una época o un lugar (la Segunda Guerra Mundial, Marte, un colegio), la historia pasa allí. Si la idea es de historia real o ciencia, cuenta datos correctos.

${scriptSchema()}

IDEA:
${idea.trim()}`;
}

/** Reescribe UNA escena manteniendo la historia, los personajes y la continuidad. */
export function buildScenePrompt(p: Project, index: number): string {
  const lines = p.scenes.map((s, i) => `${i + 1}. ${s.text.trim()}`).join('\n');
  const cast = p.characters
    .filter((c) => c.name !== 'Narrador')
    .map((c) => `${c.name} (${c.species && c.species !== 'humano' ? c.species + ', ' : ''}${c.profile?.gender ?? 'hombre'}, ${c.profile?.role ?? 'civil'})`)
    .join('; ');
  return `Eres guionista de YouTube Shorts narrados con personajes stickman sobre escenarios 3D. Esta es la historia, escena por escena:
${lines}

Personajes (no cambies su nombre, especie, género ni profesión): ${cast}

Reescribe SOLO la escena ${index + 1} para que sea más visual e impactante, sin cambiar lo que pasa en la historia ni romper la continuidad con la escena anterior y la siguiente. Puedes cambiar el plano, la cámara, las acciones y las expresiones.

${scriptSchema()}
Devuelve "escenas" con UNA sola escena (la ${index + 1}) y "personajes" solo con los que aparecen en ella.`;
}

function pick<T extends string>(v: unknown, allowed: readonly string[], fallback: T): T {
  if (typeof v !== 'string') return fallback;
  const n = norm(v).replace(/\s+/g, '_');
  const hit = allowed.find((a) => norm(a) === n);
  return (hit as T) ?? fallback;
}

function pickList<T extends string>(v: unknown, allowed: readonly string[]): T[] {
  if (!Array.isArray(v)) return [];
  const out: T[] = [];
  for (const x of v) {
    const r = pick<T | ''>(x, allowed, '');
    if (r && !out.includes(r as T)) out.push(r as T);
  }
  return out;
}

/** Extrae el JSON aunque venga rodeado de texto o de un bloque ```json. */
export function extractJson(text: string): unknown {
  const fence = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const body = fence ? fence[1] : text;
  const a = body.indexOf('{');
  const b = body.lastIndexOf('}');
  if (a < 0 || b <= a) throw new Error('No se encontró ningún JSON en el texto pegado.');
  const raw = body.slice(a, b + 1);
  try {
    return JSON.parse(raw);
  } catch {
    // Arreglos típicos: comillas tipográficas y comas finales
    const fixed = raw.replace(/[“”]/g, '"').replace(/,\s*([}\]])/g, '$1');
    try {
      return JSON.parse(fixed);
    } catch {
      throw new Error('El JSON no es válido. Pide al chatbot que responda solo con el JSON.');
    }
  }
}

export interface AiImportResult {
  scenes: Scene[];
  characters: CharacterDef[];
  warnings: string[];
}

export function importAiJson(text: string, project: Project): AiImportResult {
  const data = extractJson(text) as Record<string, any>;
  const rawScenes: any[] = Array.isArray(data.escenas) ? data.escenas : Array.isArray(data.scenes) ? data.scenes : [];
  if (!rawScenes.length) throw new Error('El JSON no contiene escenas ("escenas").');
  const warnings: string[] = [];

  // Análisis automático de respaldo para los campos que falten
  const auto = storyToScenes(rawScenes.map((s) => String(s.texto ?? s.text ?? '')).join('\n\n'), { ...project, settings: { ...project.settings, targetDuration: rawScenes.length * 3.4 } });

  // Personajes
  const characters = [...project.characters];
  const byName = new Map<string, CharacterDef>();
  for (const c of characters) byName.set(norm(c.name), c);
  const ensureChar = (name: string, hints: Record<string, unknown> = {}): CharacterDef => {
    const key = norm(name || 'Protagonista');
    let c = byName.get(key);
    if (c) return c;
    // La ficha sale del análisis de la historia; lo que diga el chatbot solo completa lo que falte
    const fromStory = auto.characters.find((x) => norm(x.name) === key);
    if (fromStory) {
      c = fromStory;
      if (fromStory.profile && (hints.profesion || hints.ropa || hints.edad || hints.anos || hints.especie)) {
        const merged = profileFromHints(hints, fromStory.profile, fromStory.profile.era);
        if (merged.role !== fromStory.profile.role || merged.traits.join() !== fromStory.profile.traits.join() || merged.age !== fromStory.profile.age) c = applyProfile(fromStory, merged, characters.length);
      }
    } else {
      const era = auto.characters.find((x) => x.profile)?.profile?.era ?? 'actual';
      c = applyProfile(makeCharacter({ name: name || 'Personaje' }), profileFromHints(hints, null, era), characters.length);
    }
    characters.push(c);
    byName.set(key, c);
    return c;
  };
  if (Array.isArray(data.personajes)) for (const pc of data.personajes) if (pc?.nombre) ensureChar(String(pc.nombre), { genero: pc.genero, edad: pc.edad, anos: pc.anos ?? pc.años, profesion: pc.profesion ?? pc.profesión, tipo: pc.tipo, ropa: pc.ropa, especie: pc.especie ?? pc.animal });

  const scenes: Scene[] = rawScenes.map((s, i) => {
    const base = auto.scenes[i] ?? makeScene();
    const text = String(s.texto ?? s.text ?? '').trim();
    const actorsRaw: any[] = Array.isArray(s.personajes) ? s.personajes.slice(0, 3) : [];
    const n = actorsRaw.length;
    const xs = n <= 1 ? [0] : n === 2 ? [-0.42, 0.42] : [-0.66, 0, 0.66];
    const actors = actorsRaw.length
      ? actorsRaw.map((a, k) => {
          const c = ensureChar(String(a?.nombre ?? ''), { tipo: a?.tipo });
          return makeActor(c.id, {
            x: xs[k],
            facing: n === 1 ? 1 : xs[k] < 0 ? 1 : -1,
            depth: 0.18,
            expression: pick<Expression>(a?.expresion, vals(EXPRESSIONS), 'neutral'),
            action: pick<Action>(a?.accion, vals(ACTIONS), a?.habla ? 'hablar' : 'quieto'),
            emote: pick<Emote>(a?.emoticono, vals(EMOTES), 'ninguno'),
            speaking: !!a?.habla,
          });
        })
      : base.actors.map((a) => {
          // Reasigna a los personajes del reparto final
          const c = auto.characters.find((x) => x.id === a.characterId);
          return { ...a, characterId: c ? ensureChar(c.name).id : a.characterId };
        });
    const speech = estimateSpeech(text, project.settings);
    const sfx = pickList<SfxKind>(s.sonidos, vals(SFX_KINDS).filter((v) => v !== 'personalizado')).map((kind, k) => ({
      id: uid('x'),
      kind,
      at: Math.round((k === 0 ? 0.05 : project.settings.voice.leadIn + speech * 0.5) * 100) / 100,
      volume: 0.8,
      assetId: null,
    }));
    const titleText = i === 0 && typeof data.titulo === 'string' && data.titulo.trim() ? data.titulo.trim() : null;
    const scene = makeScene({
      text,
      env: {
        preset: pick<EnvPreset>(s.lugar, vals(ENV_PRESETS), base.env.preset),
        time: pick<TimeOfDay>(s.momento, vals(TIMES), base.env.time),
        weather: pick<Weather>(s.clima, vals(WEATHERS), base.env.weather),
        imageId: null,
        variant: base.env.variant,
      },
      camera: {
        ...base.camera,
        shot: pick<ShotSize>(s.plano, vals(SHOTS), base.camera.shot),
        move: pick<CameraMove>(s.camara, vals(CAMERA_MOVES), base.camera.move),
      },
      actors,
      transition: i === 0 ? 'corte' : pick<TransitionType>(s.transicion, vals(TRANSITIONS), base.transition),
      vfx: Array.isArray(s.efectos) ? pickList<VfxType>(s.efectos, vals(VFX)) : base.vfx,
      sfx: Array.isArray(s.sonidos) ? sfx : base.sfx,
      mood: pick<Mood>(s.emocion, MOOD_VALUES, base.mood),
      title: titleText ? { text: titleText, style: 'impacto', position: 'arriba' } : null,
    });
    // movimientos de cámara recalculados para ESTE texto (los de la escena automática no coinciden)
    scene.camera.keys = autoCameraKeys(scene, { ...project, characters }, i === rawScenes.length - 1);
    return scene;
  });
  const empty = scenes.filter((s) => !s.text).length;
  if (empty) warnings.push(`${empty} escena(s) no tienen texto de narración.`);
  return { scenes, characters, warnings };
}
