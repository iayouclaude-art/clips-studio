import type { CharacterDef, Project, ProjectSettings, Scene, SceneActor } from '../types';
import { uid } from '../util/id';

export const DEFAULT_VOICE_ID = 'es_ES-davefx-medium';

export function defaultSettings(): ProjectSettings {
  return {
    targetDuration: 45,
    fps: 30,
    voice: {
      voiceId: DEFAULT_VOICE_ID,
      speed: 1.08,
      pitch: 1,
      expressiveness: 0.7,
      volume: 1,
      leadIn: 0.12,
      tail: 0.18,
    },
    music: { style: 'auto', volume: 0.32, assetId: null, ducking: true },
    sfxVolume: 0.8,
    autoSfx: true,
    subtitles: {
      enabled: true,
      style: 'contorno',
      font: 'Montserrat',
      size: 1,
      position: 0.66,
      color: '#ffffff',
      highlight: '#ffe100',
      uppercase: false,
      wordsPerChunk: 2,
      animation: 'pop',
    },
    look: { grade: 'ninguno', grain: 0, vignette: 0, bloom: true, letterbox: false, sharpenCharacters: true, charStyle: 'cartoon', matchScenes: true, warmth: 0.15, engine: 'skill' },
    watermark: '',
    quality: 'alta',
  };
}

export function makeCharacter(partial: Partial<CharacterDef> = {}): CharacterDef {
  return {
    id: uid('c'),
    name: 'Personaje',
    lineColor: '#141414',
    skinColor: '#ffffff',
    top: 'ninguno',
    topColor: '#3b82f6',
    bottom: 'ninguno',
    bottomColor: '#1f2937',
    shoes: false,
    shoesColor: '#111111',
    hair: 'ninguno',
    hairColor: '#2b1d14',
    hat: 'ninguno',
    hatColor: '#dc2626',
    face: 'ninguno',
    neck: 'ninguno',
    neckColor: '#b91c1c',
    extra: 'ninguno',
    extraColor: '#7c2d12',
    height: 1,
    build: 1,
    headSize: 1,
    cheeks: false,
    ...partial,
  };
}

/** Reparto inicial con estilos variados. */
export function defaultCast(): CharacterDef[] {
  return [
    makeCharacter({ name: 'Protagonista', top: 'camiseta', topColor: '#2563eb', bottom: 'pantalon', bottomColor: '#1e293b', hair: 'corto', shoes: true }),
    makeCharacter({ name: 'Amigo', top: 'sudadera', topColor: '#16a34a', bottom: 'pantalon', bottomColor: '#374151', hat: 'gorra', hatColor: '#f97316', shoes: true }),
    makeCharacter({ name: 'Jefe', top: 'traje', topColor: '#1f2937', bottom: 'pantalon', bottomColor: '#111827', neck: 'corbata', neckColor: '#b91c1c', face: 'bigote', hair: 'ninguno', shoes: true, height: 1.04 }),
    makeCharacter({ name: 'Ella', top: 'vestido', topColor: '#db2777', hair: 'largo', hairColor: '#4a2c1a', cheeks: true, height: 0.96 }),
    makeCharacter({ name: 'Narrador', top: 'ninguno', bottom: 'ninguno' }),
  ];
}

export function makeActor(characterId: string, partial: Partial<SceneActor> = {}): SceneActor {
  return {
    characterId,
    x: 0,
    depth: 0.2,
    facing: 1,
    expression: 'neutral',
    action: 'quieto',
    emote: 'ninguno',
    moveToX: null,
    enter: 'ninguna',
    speaking: false,
    scale: 1,
    ...partial,
  };
}

export function makeScene(partial: Partial<Scene> = {}): Scene {
  return {
    id: uid('s'),
    text: '',
    subtitle: null,
    durationMode: 'auto',
    duration: 3,
    env: { preset: 'salon', time: 'dia', weather: 'ninguno', imageId: null, variant: 1 },
    camera: { shot: 'medio', move: 'acercar', intensity: 1, focus: 'auto', dof: 0.25, handheld: true },
    actors: [],
    transition: 'corte',
    vfx: [],
    sfx: [],
    title: null,
    voice: { source: 'tts', assetId: null, hash: null, duration: 0, trimStart: 0, trimEnd: 0 },
    mood: 'neutral',
    ...partial,
  };
}

export function makeProject(name = 'Nuevo vídeo'): Project {
  const now = Date.now();
  return {
    id: uid('p'),
    name,
    createdAt: now,
    updatedAt: now,
    story: '',
    settings: defaultSettings(),
    characters: defaultCast(),
    scenes: [],
    version: 1,
  };
}

export const SAMPLE_STORY = `Este hombre encontró una maleta llena de dinero en mitad de la calle.

Carlos volvía del trabajo a las once de la noche cuando la vio junto a un contenedor. Miró a todos lados. No había nadie.

La abrió y se quedó helado: había más de doscientos mil euros en billetes.

Su amigo Pedro le dijo: "¡Quédatela, nadie se va a enterar!".

Pero Carlos no podía dormir. Al día siguiente fue a la comisaría y la entregó.

Tres semanas después, la policía le llamó. El dueño quería conocerle.

Era un empresario millonario que había perdido la maleta en una mudanza.

Y como recompensa por su honradez, le regaló la mitad del dinero.

A veces, hacer lo correcto tiene premio. ¿Tú qué habrías hecho?`;
