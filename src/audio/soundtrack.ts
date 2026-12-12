// Prepara la banda sonora del proyecto (voz + música + efectos) con cachés para no recalcular.
import type { Project } from '../types';
import { buildTimeline, type Timeline } from '../engine/timeline';
import type { Envelope } from '../engine/renderer';
import { db } from '../util/db';
import { hashString } from '../util/id';
import { seedFrom } from '../util/math';
import { decodeAudio, computeEnvelope, toMono } from './audioUtils';
import { musicPlan, musicHash, renderMusic } from './music';
import { renderMix, MIX_RATE } from './mixer';

const bufferCache = new Map<string, AudioBuffer>();
const envCache = new Map<string, Envelope>();
let musicCache: { hash: string; buffer: AudioBuffer } | null = null;
let mixCache: { hash: string; buffer: AudioBuffer } | null = null;

export async function loadAudioAsset(id: string): Promise<AudioBuffer | null> {
  const hit = bufferCache.get(id);
  if (hit) return hit;
  const rec = await db.getAsset(id);
  if (!rec) return null;
  const b = await decodeAudio(rec.blob);
  bufferCache.set(id, b);
  if (bufferCache.size > 80) bufferCache.delete(bufferCache.keys().next().value as string);
  return b;
}

export function forgetAsset(id: string) {
  bufferCache.delete(id);
  envCache.delete(id);
}

/** Buffers de voz y envolventes para el lip-sync, por escena. */
export async function loadVoices(p: Project): Promise<{ voices: Map<string, AudioBuffer>; envelopes: Map<string, Envelope> }> {
  const voices = new Map<string, AudioBuffer>();
  const envelopes = new Map<string, Envelope>();
  for (const sc of p.scenes) {
    const id = sc.voice.assetId;
    if (sc.voice.source === 'ninguna' || !id) continue;
    try {
      const b = await loadAudioAsset(id);
      if (!b) continue;
      voices.set(sc.id, b);
      let env = envCache.get(id);
      if (!env) {
        env = computeEnvelope(toMono(b), b.sampleRate);
        envCache.set(id, env);
      }
      envelopes.set(sc.id, env);
    } catch (e) {
      console.warn('No se pudo cargar la voz de la escena', sc.id, e);
    }
  }
  return { voices, envelopes };
}

function audioKey(p: Project, tl: Timeline): string {
  const s = p.settings;
  return hashString(
    JSON.stringify({
      v: s.voice.volume,
      m: s.music,
      f: s.sfxVolume,
      a: s.autoSfx,
      sc: tl.scenes.map((t) => [t.scene.id, t.start.toFixed(3), t.dur.toFixed(3), t.voiceOffset.toFixed(3), t.scene.voice.assetId, t.scene.voice.source, t.scene.sfx, t.scene.vfx, t.scene.transition, t.scene.env.weather, t.scene.mood]),
    }),
  );
}

export interface Soundtrack {
  buffer: AudioBuffer;
  envelopes: Map<string, Envelope>;
  timeline: Timeline;
}

export async function buildSoundtrack(p: Project, onProgress?: (msg: string) => void): Promise<Soundtrack> {
  const tl = buildTimeline(p);
  onProgress?.('Cargando voces…');
  const { voices, envelopes } = await loadVoices(p);
  const key = audioKey(p, tl);
  if (mixCache && mixCache.hash === key) return { buffer: mixCache.buffer, envelopes, timeline: tl };
  let music: AudioBuffer | null = null;
  let custom = false;
  const st = p.settings.music.style;
  if (st === 'personalizada' && p.settings.music.assetId) {
    music = await loadAudioAsset(p.settings.music.assetId);
    custom = true;
  } else if (st !== 'ninguna' && st !== 'personalizada') {
    const segs = musicPlan(p, tl);
    const mh = musicHash(p, segs, tl.total);
    if (musicCache && musicCache.hash === mh) music = musicCache.buffer;
    else {
      onProgress?.('Componiendo música…');
      music = await renderMusic(segs, tl.total, seedFrom(p.id), MIX_RATE);
      musicCache = { hash: mh, buffer: music };
    }
  }
  const customSfx = new Map<string, AudioBuffer>();
  for (const sc of p.scenes)
    for (const e of sc.sfx)
      if (e.kind === 'personalizado' && e.assetId && !customSfx.has(e.assetId)) {
        const b = await loadAudioAsset(e.assetId).catch(() => null);
        if (b) customSfx.set(e.assetId, b);
      }
  onProgress?.('Mezclando audio…');
  const buffer = await renderMix(p, tl, { voices, music, musicIsCustom: custom, customSfx });
  mixCache = { hash: key, buffer };
  return { buffer, envelopes, timeline: tl };
}
