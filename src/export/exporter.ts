// Exportación a MP4 vertical (hasta 4K 2160x3840) en el propio dispositivo.
// Vía principal: WebCodecs + Mediabunny (rápido, sin pérdidas de fotogramas, H.264 + AAC).
// Alternativa: MediaRecorder en tiempo real cuando el navegador no tiene WebCodecs.
import {
  Output,
  Mp4OutputFormat,
  BufferTarget,
  CanvasSource,
  AudioBufferSource,
  canEncodeAudio,
  getFirstEncodableVideoCodec,
  QUALITY_HIGH,
  QUALITY_MEDIUM,
  QUALITY_VERY_HIGH,
  type VideoCodec,
} from 'mediabunny';
import type { Project } from '../types';
import { StudioRenderer, ensureFonts } from '../engine/renderer';
import { buildSoundtrack } from '../audio/soundtrack';
import { loadProjectImages } from '../engine/assets';

export interface ExportProgress {
  phase: 'audio' | 'video' | 'final';
  frac: number;
  message: string;
  eta?: number;
}

export interface ExportOptions {
  width: number;
  height: number;
  fps: number;
  quality: 'alta' | 'media' | 'rapida';
  onProgress?: (p: ExportProgress) => void;
  signal?: AbortSignal;
}

export interface ExportResult {
  blob: Blob;
  mime: string;
  ext: 'mp4' | 'webm';
  duration: number;
  method: 'webcodecs' | 'mediarecorder';
  codec: string;
  /** Tamaño real del vídeo (puede ser menor que el pedido si el móvil no puede codificar 4K). */
  width: number;
  height: number;
}

/** Tamaños a probar, del pedido hacia abajo (algunos móviles no codifican 4K). */
function sizeCandidates(W: number, H: number): [number, number][] {
  const out: [number, number][] = [[W, H]];
  for (const [w, h] of [
    [1440, 2560],
    [1080, 1920],
  ] as [number, number][])
    if (w < W) out.push([w, h]);
  return out;
}

const QUALITY_NUM: Record<ExportOptions['quality'], number> = { alta: 2, media: 1, rapida: 0 };

export function webCodecsAvailable() {
  return typeof VideoEncoder !== 'undefined' && typeof AudioEncoder !== 'undefined' && typeof VideoFrame !== 'undefined';
}

function abortError() {
  const e = new Error('Exportación cancelada');
  e.name = 'AbortError';
  return e;
}

async function prepare(p: Project, o: ExportOptions) {
  o.onProgress?.({ phase: 'audio', frac: 0, message: 'Preparando audio…' });
  const track = await buildSoundtrack(p, (m) => o.onProgress?.({ phase: 'audio', frac: 0.5, message: m }));
  if (o.signal?.aborted) throw abortError();
  o.onProgress?.({ phase: 'audio', frac: 1, message: 'Preparando escenarios 3D…' });
  await ensureFonts();
  const images = await loadProjectImages(p);
  const canvas = document.createElement('canvas');
  canvas.width = o.width;
  canvas.height = o.height;
  const r = new StudioRenderer(canvas, { quality: QUALITY_NUM[o.quality], renderScale: 1 });
  r.setProject(p, { images, envelopes: track.envelopes });
  return { track, canvas, r };
}

export async function exportVideo(p: Project, o: ExportOptions): Promise<ExportResult> {
  if (webCodecsAvailable()) {
    try {
      return await exportWebCodecs(p, o);
    } catch (e) {
      if ((e as Error).name === 'AbortError') throw e;
      console.warn('WebCodecs falló, se usa MediaRecorder', e);
      if (typeof MediaRecorder === 'undefined') throw e;
    }
  }
  return exportMediaRecorder(p, o);
}

async function exportWebCodecs(p: Project, o: ExportOptions): Promise<ExportResult> {
  const { fps } = o;
  const vq = o.quality === 'alta' ? QUALITY_VERY_HIGH : o.quality === 'media' ? QUALITY_HIGH : QUALITY_MEDIUM;
  let codec: VideoCodec | null = null;
  let W = o.width;
  let H = o.height;
  for (const [w, h] of sizeCandidates(o.width, o.height)) {
    codec = await getFirstEncodableVideoCodec(['avc', 'hevc', 'vp9', 'av1'] as VideoCodec[], { width: w, height: h, quality: vq, frameRate: fps });
    if (codec) {
      W = w;
      H = h;
      break;
    }
  }
  if (!codec) throw new Error('Este dispositivo no puede codificar vídeo con WebCodecs');
  o = { ...o, width: W, height: H };
  if (!(await canEncodeAudio('aac', { numberOfChannels: 2, sampleRate: 44100 }))) {
    const { registerAacEncoder } = await import('@mediabunny/aac-encoder');
    registerAacEncoder();
  }
  const { track, canvas, r } = await prepare(p, o);
  const output = new Output({ format: new Mp4OutputFormat({ fastStart: 'in-memory' }), target: new BufferTarget() });
  const video = new CanvasSource(canvas, { codec, quality: vq, keyFrameInterval: 1 });
  output.addVideoTrack(video, { frameRate: fps });
  const audio = new AudioBufferSource({ codec: 'aac', quality: QUALITY_VERY_HIGH });
  output.addAudioTrack(audio);
  const onAbort = () => output.cancel().catch(() => {});
  o.signal?.addEventListener('abort', onAbort);
  try {
    await output.start();
    const total = track.timeline.total;
    const frames = Math.max(1, Math.round(total * fps));
    const t0 = performance.now();
    let lastUi = 0;
    for (let i = 0; i < frames; i++) {
      if (o.signal?.aborted) throw abortError();
      const t = i / fps;
      r.renderFrame(t, { subtitles: true });
      await video.add(t, 1 / fps);
      const now = performance.now();
      if (now - lastUi > 120 || i === frames - 1) {
        lastUi = now;
        const done = (i + 1) / frames;
        const el = (now - t0) / 1000;
        o.onProgress?.({ phase: 'video', frac: done, message: `Renderizando fotograma ${i + 1} de ${frames}`, eta: done > 0.02 ? (el / done) * (1 - done) : undefined });
        await new Promise((res) => setTimeout(res, 0));
      }
    }
    o.onProgress?.({ phase: 'final', frac: 0.5, message: 'Añadiendo audio…' });
    await audio.add(track.buffer);
    if (o.signal?.aborted) throw abortError();
    o.onProgress?.({ phase: 'final', frac: 0.8, message: 'Finalizando MP4…' });
    await output.finalize();
    const buf = (output.target as BufferTarget).buffer!;
    const mime = await output.getMimeType().catch(() => 'video/mp4');
    return { blob: new Blob([buf], { type: 'video/mp4' }), mime, ext: 'mp4', duration: total, method: 'webcodecs', codec: String(codec), width: W, height: H };
  } finally {
    o.signal?.removeEventListener('abort', onAbort);
    r.dispose();
  }
}

/** Grabación en tiempo real (más lenta y depende de la potencia del móvil). */
async function exportMediaRecorder(p: Project, o: ExportOptions): Promise<ExportResult> {
  // En tiempo real no da tiempo a dibujar 4K: como mucho 1080x1920
  if (o.width > 1080) o = { ...o, width: 1080, height: 1920 };
  const { track, canvas, r } = await prepare(p, o);
  const total = track.timeline.total;
  const types = ['video/mp4;codecs=avc1.42E01F,mp4a.40.2', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm'];
  const mimeType = types.find((t) => MediaRecorder.isTypeSupported(t)) || '';
  const ctx = new AudioContext({ sampleRate: track.buffer.sampleRate });
  const dest = ctx.createMediaStreamDestination();
  const src = ctx.createBufferSource();
  src.buffer = track.buffer;
  src.connect(dest);
  const stream = (canvas as HTMLCanvasElement).captureStream(o.fps);
  for (const t of dest.stream.getAudioTracks()) stream.addTrack(t);
  const rec = new MediaRecorder(stream, { mimeType: mimeType || undefined, videoBitsPerSecond: o.quality === 'alta' ? 12_000_000 : 6_000_000, audioBitsPerSecond: 192_000 });
  const chunks: Blob[] = [];
  rec.ondataavailable = (e) => e.data.size && chunks.push(e.data);
  const stopped = new Promise<void>((res) => (rec.onstop = () => res()));
  r.renderFrame(0, { subtitles: true });
  rec.start(500);
  await ctx.resume();
  const start = ctx.currentTime + 0.05;
  src.start(start);
  await new Promise<void>((resolve, reject) => {
    const tick = () => {
      if (o.signal?.aborted) return reject(abortError());
      const t = Math.max(0, ctx.currentTime - start);
      r.renderFrame(Math.min(t, total), { subtitles: true });
      o.onProgress?.({ phase: 'video', frac: Math.min(1, t / total), message: 'Grabando en tiempo real (no cambies de app)…', eta: Math.max(0, total - t) });
      if (t >= total) resolve();
      else requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }).finally(() => {
    try {
      rec.stop();
    } catch {
      /* ignorar */
    }
  });
  await stopped;
  src.stop();
  await ctx.close();
  r.dispose();
  const type = rec.mimeType || mimeType || 'video/webm';
  const ext = type.includes('mp4') ? 'mp4' : 'webm';
  return { blob: new Blob(chunks, { type }), mime: type, ext, duration: total, method: 'mediarecorder', codec: type, width: o.width, height: o.height };
}

/** Comparte (Android: abre la hoja de compartir, p. ej. YouTube) o descarga el archivo. */
export async function shareOrDownload(blob: Blob, filename: string, preferShare = true): Promise<'shared' | 'downloaded'> {
  const file = new File([blob], filename, { type: blob.type });
  const nav = navigator as Navigator & { canShare?: (d: ShareData) => boolean };
  if (preferShare && nav.share && nav.canShare?.({ files: [file] })) {
    try {
      await nav.share({ files: [file], title: filename });
      return 'shared';
    } catch (e) {
      if ((e as Error).name === 'AbortError') return 'shared';
    }
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
  return 'downloaded';
}
