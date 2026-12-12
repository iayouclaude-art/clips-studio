// Gestión de la voz de cada escena: generar con IA local, grabar o importar archivo.
import type { AssetRecord, Project, Scene, SceneVoice } from '../types';
import { db } from '../util/db';
import { uid } from '../util/id';
import { synthesizeNarration, narrationHash, narrationOptions } from './narration';
import { decodeAudio, audioBufferToWav, encodeWav, detectSilence, toMono } from './audioUtils';
import type { LoadProgress } from './tts/piper';

export function voiceIsStale(scene: Scene, p: Project): boolean {
  const v = scene.voice;
  if (v.source !== 'tts') return false;
  if (!scene.text.trim()) return false;
  return !v.assetId || v.hash !== narrationHash(scene.text, narrationOptions(p.settings));
}

export function scenesNeedingVoice(p: Project): Scene[] {
  return p.scenes.filter((s) => voiceIsStale(s, p));
}

// El audio anterior no se borra aquí (se podría recuperar con "deshacer" o lo puede usar
// una copia del proyecto): la limpieza de recursos huérfanos se hace al cerrar el proyecto.
async function replaceAsset(_old: string | null, rec: AssetRecord) {
  await db.saveAsset(rec);
}

export async function generateSceneVoice(
  p: Project,
  scene: Scene,
  onProgress?: (msg: string, frac: number) => void,
  onLoad?: (lp: LoadProgress) => void,
): Promise<SceneVoice> {
  const opts = narrationOptions(p.settings);
  if (!scene.text.trim()) return { ...scene.voice, source: 'tts', assetId: null, hash: null, duration: 0, trimStart: 0, trimEnd: 0 };
  const r = await synthesizeNarration(scene.text, opts, onProgress, onLoad);
  const blob = encodeWav([r.pcm], r.sampleRate);
  const id = uid('a');
  await replaceAsset(scene.voice.source === 'tts' ? scene.voice.assetId : null, {
    id,
    kind: 'audio',
    mime: 'audio/wav',
    name: 'voz-' + scene.id + '.wav',
    blob,
    createdAt: Date.now(),
  });
  return { source: 'tts', assetId: id, hash: narrationHash(scene.text, opts), duration: r.duration, trimStart: 0, trimEnd: 0 };
}

/** Guarda una grabación o un archivo de audio como voz de la escena (recorta silencios). */
export async function saveVoiceAudio(scene: Scene, data: Blob, source: 'micro' | 'archivo', name = 'voz'): Promise<SceneVoice> {
  const buf = await decodeAudio(data);
  const mono = toMono(buf);
  const sil = detectSilence(mono, buf.sampleRate, -45, 0.04);
  const wav = buf.numberOfChannels > 1 ? encodeWav([mono], buf.sampleRate) : audioBufferToWav(buf);
  const id = uid('a');
  await replaceAsset(scene.voice.source !== 'tts' ? scene.voice.assetId : null, {
    id,
    kind: 'audio',
    mime: 'audio/wav',
    name: name.replace(/\.[^.]+$/, '') + '.wav',
    blob: wav,
    createdAt: Date.now(),
  });
  return { source, assetId: id, hash: null, duration: buf.duration, trimStart: sil.start, trimEnd: sil.end };
}

/** Guarda un audio genérico (música o efecto propio). */
export async function saveAudioAsset(file: Blob, name: string): Promise<string> {
  // Se valida que el navegador sea capaz de decodificarlo
  await decodeAudio(file);
  const id = uid('a');
  await db.saveAsset({ id, kind: 'audio', mime: file.type || 'audio/*', name, blob: file, createdAt: Date.now() });
  return id;
}
