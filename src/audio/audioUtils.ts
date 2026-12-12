// Utilidades de audio: WAV, decodificación, remuestreo, silencios y envolvente para el lip-sync.
import type { Envelope } from '../engine/renderer';

let decodeCtx: OfflineAudioContext | null = null;

/** Decodifica cualquier audio soportado por el navegador. */
export async function decodeAudio(data: Blob | ArrayBuffer): Promise<AudioBuffer> {
  const buf = data instanceof Blob ? await data.arrayBuffer() : data.slice(0);
  // Los WAV PCM se leen directamente (más rápido y sin pérdidas de remuestreo).
  const wav = parseWav(buf);
  if (wav) return wav;
  if (!decodeCtx) decodeCtx = new OfflineAudioContext(1, 1, 44100);
  try {
    return await decodeCtx.decodeAudioData(buf);
  } catch {
    throw new Error('No se pudo leer el audio (formato no compatible con este navegador)');
  }
}

export function makeBuffer(channels: Float32Array[], sampleRate: number): AudioBuffer {
  const len = channels[0]?.length || 1;
  const b = new AudioBuffer({ numberOfChannels: channels.length || 1, length: Math.max(1, len), sampleRate });
  channels.forEach((c, i) => b.copyToChannel(c as Float32Array<ArrayBuffer>, i));
  return b;
}

function parseWav(buf: ArrayBuffer): AudioBuffer | null {
  if (buf.byteLength < 44) return null;
  const v = new DataView(buf);
  if (v.getUint32(0, false) !== 0x52494646 || v.getUint32(8, false) !== 0x57415645) return null; // RIFF WAVE
  let p = 12;
  let fmt: { format: number; ch: number; rate: number; bits: number } | null = null;
  while (p + 8 <= buf.byteLength) {
    const id = v.getUint32(p, false);
    const size = v.getUint32(p + 4, true);
    const body = p + 8;
    if (id === 0x666d7420) {
      fmt = { format: v.getUint16(body, true), ch: v.getUint16(body + 2, true), rate: v.getUint32(body + 4, true), bits: v.getUint16(body + 14, true) };
    } else if (id === 0x64617461 && fmt) {
      if (!((fmt.format === 1 && (fmt.bits === 16 || fmt.bits === 24)) || (fmt.format === 3 && fmt.bits === 32))) return null;
      const bytes = fmt.bits / 8;
      const end = Math.min(buf.byteLength, body + size);
      const frames = Math.floor((end - body) / (bytes * fmt.ch));
      const chans = Array.from({ length: fmt.ch }, () => new Float32Array(frames));
      let o = body;
      for (let i = 0; i < frames; i++) {
        for (let c = 0; c < fmt.ch; c++) {
          let s: number;
          if (fmt.bits === 16) s = v.getInt16(o, true) / 32768;
          else if (fmt.bits === 24) {
            const x = v.getUint8(o) | (v.getUint8(o + 1) << 8) | (v.getInt8(o + 2) << 16);
            s = x / 8388608;
          } else s = v.getFloat32(o, true);
          chans[c][i] = s;
          o += bytes;
        }
      }
      return makeBuffer(chans, fmt.rate);
    }
    p = body + size + (size & 1);
  }
  return null;
}

/** Codifica PCM a WAV 16 bits. */
export function encodeWav(channels: Float32Array[], sampleRate: number): Blob {
  const ch = channels.length;
  const frames = channels[0].length;
  const data = frames * ch * 2;
  const ab = new ArrayBuffer(44 + data);
  const v = new DataView(ab);
  const w = (o: number, s: string) => {
    for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i));
  };
  w(0, 'RIFF');
  v.setUint32(4, 36 + data, true);
  w(8, 'WAVE');
  w(12, 'fmt ');
  v.setUint32(16, 16, true);
  v.setUint16(20, 1, true);
  v.setUint16(22, ch, true);
  v.setUint32(24, sampleRate, true);
  v.setUint32(28, sampleRate * ch * 2, true);
  v.setUint16(32, ch * 2, true);
  v.setUint16(34, 16, true);
  w(36, 'data');
  v.setUint32(40, data, true);
  let o = 44;
  for (let i = 0; i < frames; i++) {
    for (let c = 0; c < ch; c++) {
      const s = Math.max(-1, Math.min(1, channels[c][i]));
      v.setInt16(o, s < 0 ? s * 32768 : s * 32767, true);
      o += 2;
    }
  }
  return new Blob([ab], { type: 'audio/wav' });
}

export function audioBufferToWav(b: AudioBuffer): Blob {
  const chans = Array.from({ length: b.numberOfChannels }, (_, i) => b.getChannelData(i));
  return encodeWav(chans, b.sampleRate);
}

/** Mezcla a mono. */
export function toMono(b: AudioBuffer): Float32Array {
  if (b.numberOfChannels === 1) return b.getChannelData(0).slice();
  const out = new Float32Array(b.length);
  for (let c = 0; c < b.numberOfChannels; c++) {
    const d = b.getChannelData(c);
    for (let i = 0; i < d.length; i++) out[i] += d[i];
  }
  const k = 1 / b.numberOfChannels;
  for (let i = 0; i < out.length; i++) out[i] *= k;
  return out;
}

/** Remuestreo por interpolación cúbica (ratio > 1 acorta y sube el tono). */
export function resample(input: Float32Array, ratio: number): Float32Array {
  if (Math.abs(ratio - 1) < 1e-4) return input;
  const n = Math.floor(input.length / ratio);
  const out = new Float32Array(n);
  const last = input.length - 1;
  for (let i = 0; i < n; i++) {
    const x = i * ratio;
    const i1 = Math.floor(x);
    const t = x - i1;
    const y0 = input[Math.max(0, i1 - 1)];
    const y1 = input[Math.min(last, i1)];
    const y2 = input[Math.min(last, i1 + 1)];
    const y3 = input[Math.min(last, i1 + 2)];
    const a = -0.5 * y0 + 1.5 * y1 - 1.5 * y2 + 0.5 * y3;
    const b = y0 - 2.5 * y1 + 2 * y2 - 0.5 * y3;
    const c = -0.5 * y0 + 0.5 * y2;
    out[i] = ((a * t + b) * t + c) * t + y1;
  }
  return out;
}

/** Detecta silencio inicial y final (en segundos). */
export function detectSilence(data: Float32Array, sampleRate: number, thresholdDb = -42, padSec = 0.03): { start: number; end: number } {
  const thr = Math.pow(10, thresholdDb / 20);
  const win = Math.max(1, Math.floor(sampleRate * 0.01));
  const rms = (from: number) => {
    let s = 0;
    const to = Math.min(data.length, from + win);
    for (let i = from; i < to; i++) s += data[i] * data[i];
    return Math.sqrt(s / Math.max(1, to - from));
  };
  let a = 0;
  while (a < data.length && rms(a) < thr) a += win;
  let b = data.length;
  while (b > a && rms(Math.max(0, b - win)) < thr) b -= win;
  if (a >= b) return { start: 0, end: 0 };
  const start = Math.max(0, a / sampleRate - padSec);
  const end = Math.max(0, (data.length - b) / sampleRate - padSec);
  return { start, end };
}

/** Recorta silencios y aplica fundidos cortos para evitar clics. */
export function trimPcm(data: Float32Array, sampleRate: number, thresholdDb = -42, padSec = 0.025): Float32Array {
  const s = detectSilence(data, sampleRate, thresholdDb, padSec);
  const a = Math.floor(s.start * sampleRate);
  const b = data.length - Math.floor(s.end * sampleRate);
  if (b <= a) return new Float32Array(0);
  const out = data.slice(a, b);
  fade(out, sampleRate, 0.006, 0.012);
  return out;
}

export function fade(d: Float32Array, sampleRate: number, inSec: number, outSec: number) {
  const fi = Math.min(d.length, Math.floor(inSec * sampleRate));
  const fo = Math.min(d.length, Math.floor(outSec * sampleRate));
  for (let i = 0; i < fi; i++) d[i] *= i / fi;
  for (let i = 0; i < fo; i++) d[d.length - 1 - i] *= i / fo;
}

export function peak(d: Float32Array): number {
  let m = 0;
  for (let i = 0; i < d.length; i++) {
    const a = Math.abs(d[i]);
    if (a > m) m = a;
  }
  return m;
}

export function normalizePeak(d: Float32Array, target = 0.9) {
  const p = peak(d);
  if (p < 1e-5) return;
  const k = target / p;
  for (let i = 0; i < d.length; i++) d[i] *= k;
}

/** Envolvente de volumen (60 Hz) normalizada 0..1 para mover la boca de los personajes. */
export function computeEnvelope(data: Float32Array, sampleRate: number, rate = 60): Envelope {
  const hop = sampleRate / rate;
  const n = Math.ceil(data.length / hop);
  const env = new Float32Array(n);
  let max = 1e-6;
  for (let k = 0; k < n; k++) {
    const a = Math.floor(k * hop);
    const b = Math.min(data.length, Math.floor((k + 1) * hop));
    let s = 0;
    for (let i = a; i < b; i++) s += data[i] * data[i];
    const r = Math.sqrt(s / Math.max(1, b - a));
    env[k] = r;
    if (r > max) max = r;
  }
  // Compresión suave + puerta de ruido para una boca más expresiva
  const gate = max * 0.06;
  for (let k = 0; k < n; k++) {
    const v = env[k] < gate ? 0 : (env[k] - gate) / (max - gate);
    env[k] = Math.min(1, Math.pow(v, 0.6) * 1.15);
  }
  // Suavizado (ataque rápido, caída lenta)
  let prev = 0;
  for (let k = 0; k < n; k++) {
    const v = env[k];
    prev = v > prev ? prev + (v - prev) * 0.75 : prev + (v - prev) * 0.35;
    env[k] = prev;
  }
  return { rate, data: env };
}
