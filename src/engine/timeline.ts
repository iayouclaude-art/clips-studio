// Línea de tiempo: duración e inicio de cada escena y tiempos de la voz.
import type { Project, ProjectSettings, Scene, TransitionType } from '../types';

export interface TimedScene {
  scene: Scene;
  index: number;
  start: number;
  dur: number;
  speechStart: number; // relativo a la escena: cuándo empieza a oírse la voz
  speechEnd: number;
  voiceOffset: number; // posición (relativa a la escena) donde colocar el audio de voz
  hasVoiceAudio: boolean;
}

export interface Timeline {
  scenes: TimedScene[];
  total: number;
}

export const TRANSITION_DUR: Record<TransitionType, number> = {
  corte: 0,
  fundido: 0.45,
  negro: 0.6,
  blanco: 0.4,
  barrido: 0.32,
  zoom: 0.4,
  deslizar: 0.38,
  glitch: 0.3,
  circulo: 0.5,
  giro: 0.45,
};

export function countWords(text: string): number {
  return text.trim() ? text.trim().split(/\s+/).length : 0;
}

/** Duración estimada de la locución sin audio generado (palabras por segundo en español). */
export function estimateSpeech(text: string, s: ProjectSettings): number {
  const words = countWords(text);
  if (!words) return 0;
  const pauses = (text.match(/[.!?…]/g) || []).length * 0.25 + (text.match(/[,;:]/g) || []).length * 0.12;
  return words / (2.75 * s.voice.speed) + pauses;
}

export function sceneDuration(scene: Scene, s: ProjectSettings): { dur: number; speechStart: number; speechEnd: number; voiceOffset: number; hasAudio: boolean } {
  const lead = s.voice.leadIn;
  const tail = s.voice.tail;
  const v = scene.voice;
  const hasAudio = v.source !== 'ninguna' && !!v.assetId && v.duration > 0;
  let speechLen = 0;
  let voiceOffset = lead;
  if (hasAudio) {
    speechLen = Math.max(0.1, v.duration - v.trimStart - v.trimEnd);
    voiceOffset = lead - v.trimStart;
  } else if (v.source !== 'ninguna') {
    speechLen = estimateSpeech(scene.text, s);
  }
  let dur: number;
  if (scene.durationMode === 'manual') dur = Math.max(0.4, scene.duration);
  else dur = speechLen > 0 ? lead + speechLen + tail : Math.max(1.5, scene.duration || 2);
  dur = Math.max(dur, 0.6);
  return { dur, speechStart: lead, speechEnd: Math.min(dur, lead + speechLen), voiceOffset, hasAudio };
}

export function buildTimeline(p: Project): Timeline {
  let t = 0;
  const scenes: TimedScene[] = p.scenes.map((scene, index) => {
    const d = sceneDuration(scene, p.settings);
    const ts: TimedScene = {
      scene,
      index,
      start: t,
      dur: d.dur,
      speechStart: d.speechStart,
      speechEnd: d.speechEnd,
      voiceOffset: d.voiceOffset,
      hasVoiceAudio: d.hasAudio,
    };
    t += d.dur;
    return ts;
  });
  return { scenes, total: Math.max(t, 0.1) };
}

export function sceneAt(tl: Timeline, t: number): number {
  const s = tl.scenes;
  if (!s.length) return -1;
  let lo = 0;
  let hi = s.length - 1;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (s[mid].start <= t) lo = mid;
    else hi = mid - 1;
  }
  return lo;
}
