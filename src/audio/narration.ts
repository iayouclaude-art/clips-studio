// Locución expresiva: divide el texto en frases y ajusta ritmo, tono y pausas de cada una
// para conseguir una narración dinámica estilo "Shorts" con la voz neuronal Piper.
import { piper, type LoadProgress } from './tts/piper';
import { resample, trimPcm, normalizePeak, fade } from './audioUtils';
import { hashString } from '../util/id';
import type { ProjectSettings } from '../types';

export interface NarrationOptions {
  voiceId: string;
  speed: number;
  pitch: number;
  expressiveness: number;
}

export function narrationHash(text: string, o: NarrationOptions): string {
  return hashString([cleanForSpeech(text), o.voiceId, o.speed.toFixed(2), o.pitch.toFixed(3), o.expressiveness.toFixed(2), 'v2'].join('|'));
}

export function narrationOptions(s: ProjectSettings): NarrationOptions {
  return { voiceId: s.voice.voiceId, speed: s.voice.speed, pitch: s.voice.pitch, expressiveness: s.voice.expressiveness };
}

const EMOJI = /[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}\u{200D}]/gu;

/** Limpia el texto para que el fonetizador lo lea bien en español. */
export function cleanForSpeech(text: string): string {
  return text
    .replace(EMOJI, '')
    .replace(/[*_#~`|<>[\]{}]/g, ' ')
    .replace(/(\d)\s*€/g, '$1 euros')
    .replace(/€\s*(\d[\d.,]*)/g, '$1 euros')
    .replace(/(\d)\s*\$/g, '$1 dólares')
    .replace(/\$\s*(\d[\d.,]*)/g, '$1 dólares')
    .replace(/(\d)\s*%/g, '$1 por ciento')
    .replace(/&/g, ' y ')
    .replace(/\s+[-–—]\s+/g, ', ')
    .replace(/[«»"“”]/g, '')
    .replace(/\.{3,}/g, '…')
    .replace(/¡|¿/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

interface Sentence {
  text: string;
  end: string; // signo final
}

export function splitSentences(text: string): Sentence[] {
  const clean = cleanForSpeech(text);
  const parts = clean.match(/[^.!?…]+[.!?…]+|[^.!?…]+$/g) || [];
  const out: Sentence[] = [];
  for (const raw of parts) {
    const t = raw.trim();
    if (!t || !/[\p{L}\p{N}]/u.test(t)) continue;
    const m = t.match(/[.!?…]+$/);
    const end = m ? (m[0].includes('…') ? '…' : m[0].includes('?') ? '?' : m[0].includes('!') ? '!' : '.') : '.';
    // Une fragmentos muy cortos ("No." "Nada.") con la frase anterior si es posible para un ritmo natural
    if (out.length && t.split(/\s+/).length <= 1 && out[out.length - 1].end === ',') {
      out[out.length - 1].text += ' ' + t;
      out[out.length - 1].end = end;
      continue;
    }
    // Frases larguísimas: se cortan por comas para no saturar el modelo
    if (t.length > 320) {
      const pieces = t.split(/(?<=,)\s+/);
      let acc = '';
      for (const p of pieces) {
        if ((acc + ' ' + p).length > 280 && acc) {
          out.push({ text: acc.trim(), end: ',' });
          acc = p;
        } else acc = acc ? acc + ' ' + p : p;
      }
      if (acc) out.push({ text: acc.trim(), end });
    } else out.push({ text: t, end });
  }
  return out;
}

/** Pausa tras cada frase, en segundos (antes de aplicar la velocidad). */
const PAUSE: Record<string, number> = { '.': 0.34, '!': 0.3, '?': 0.36, '…': 0.55, ',': 0.16 };

export interface NarrationResult {
  pcm: Float32Array;
  sampleRate: number;
  duration: number;
}

export async function synthesizeNarration(
  text: string,
  o: NarrationOptions,
  onProgress?: (msg: string, frac: number) => void,
  onLoad?: (p: LoadProgress) => void,
): Promise<NarrationResult> {
  const sentences = splitSentences(text);
  if (!sentences.length) return { pcm: new Float32Array(0), sampleRate: 22050, duration: 0 };
  await piper.load(o.voiceId, onLoad);
  const expr = Math.max(0, Math.min(1, o.expressiveness));
  const pieces: Float32Array[] = [];
  let sr = piper.sampleRate;
  let seed = 0;
  for (let i = 0; i < sentences.length; i++) {
    const s = sentences[i];
    onProgress?.(`Generando voz: frase ${i + 1} de ${sentences.length}`, i / sentences.length);
    let lengthK = 1 / Math.max(0.5, o.speed);
    let pitchK = o.pitch;
    let gain = 1;
    const caps = (s.text.match(/\b[A-ZÁÉÍÓÚÑ]{3,}\b/g) || []).length;
    if (s.end === '!') {
      lengthK *= 1 - 0.07 * expr;
      pitchK *= 1 + 0.045 * expr;
      gain *= 1 + 0.1 * expr;
    } else if (s.end === '?') {
      lengthK *= 1 - 0.02 * expr;
      pitchK *= 1 + 0.03 * expr;
    } else if (s.end === '…') {
      lengthK *= 1 + 0.09 * expr;
      pitchK *= 1 - 0.025 * expr;
      gain *= 1 - 0.08 * expr;
    }
    if (caps) gain *= 1 + 0.05 * expr;
    // Pequeña variación entre frases para evitar monotonía
    seed = (seed * 1103515245 + 12345 + s.text.length * 7919) >>> 0;
    const jitter = ((seed % 1000) / 1000 - 0.5) * 0.03 * expr;
    pitchK *= 1 + jitter;
    const res = await piper.synth(o.voiceId, s.text, {
      lengthFactor: lengthK * pitchK,
      noiseFactor: 0.75 + 0.45 * expr,
      noiseWFactor: 0.75 + 0.45 * expr,
    });
    sr = res.sampleRate;
    let pcm = res.pcm;
    if (Math.abs(pitchK - 1) > 0.002) pcm = resample(pcm, pitchK);
    pcm = trimPcm(pcm, sr, -44, 0.02);
    if (gain !== 1) for (let k = 0; k < pcm.length; k++) pcm[k] *= gain;
    pieces.push(pcm);
    if (i < sentences.length - 1) {
      const pause = (PAUSE[s.end] ?? 0.3) * (1.15 - 0.3 * expr) / Math.max(0.6, o.speed);
      pieces.push(new Float32Array(Math.floor(pause * sr)));
    }
  }
  const total = pieces.reduce((a, p) => a + p.length, 0);
  const out = new Float32Array(total);
  let off = 0;
  for (const p of pieces) {
    out.set(p, off);
    off += p.length;
  }
  normalizePeak(out, 0.92);
  fade(out, sr, 0.004, 0.02);
  onProgress?.('Voz generada', 1);
  return { pcm: out, sampleRate: sr, duration: out.length / sr };
}

/** Lee un texto en voz alta (vista previa rápida de la voz). */
export async function previewVoice(text: string, o: NarrationOptions, onLoad?: (p: LoadProgress) => void): Promise<void> {
  const r = await synthesizeNarration(text, o, undefined, onLoad);
  const ctx = new AudioContext();
  const b = ctx.createBuffer(1, Math.max(1, r.pcm.length), r.sampleRate);
  b.copyToChannel(r.pcm as Float32Array<ArrayBuffer>, 0);
  const src = ctx.createBufferSource();
  src.buffer = b;
  src.connect(ctx.destination);
  src.start();
  await new Promise<void>((res) => (src.onended = () => res()));
  await ctx.close();
}
