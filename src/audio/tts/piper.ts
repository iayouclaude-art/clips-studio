// Cliente de la voz neuronal Piper: gestiona el worker, la descarga del modelo y la síntesis.
import { voiceById, voiceSource, LOCAL_VOICE_PREFIX, localKeys } from './voices';
import { isCached, putCached, deleteCached } from '../fetchCache';

export interface LoadProgress {
  stage: 'fonetizador' | 'modelo' | 'preparando';
  loaded: number;
  total: number;
}

type Pending = { resolve: (v: any) => void; reject: (e: Error) => void; onProgress?: (p: LoadProgress) => void };

class PiperClient {
  private worker: Worker | null = null;
  private seq = 0;
  private pending = new Map<number, Pending>();
  private ready: Promise<void> | null = null;
  private loadedVoice = '';
  private loading: Promise<{ sampleRate: number; speakers: string[] }> | null = null;
  private loadingVoice = '';
  sampleRate = 22050;

  private ensureWorker(): Promise<void> {
    if (this.ready) return this.ready;
    this.worker = new Worker(new URL('./piper.worker.ts', import.meta.url), { type: 'module', name: 'voz-piper' });
    this.worker.onmessage = (ev) => {
      const m = ev.data;
      const p = this.pending.get(m.id);
      if (!p) return;
      if (m.type === 'progress') p.onProgress?.({ stage: m.stage, loaded: m.loaded, total: m.total });
      else if (m.type === 'done') {
        this.pending.delete(m.id);
        p.resolve(m.result);
      } else if (m.type === 'error') {
        this.pending.delete(m.id);
        p.reject(new Error(m.error));
      }
    };
    this.worker.onerror = (e) => {
      const err = new Error('El motor de voz falló: ' + (e.message || 'error desconocido'));
      for (const p of this.pending.values()) p.reject(err);
      this.pending.clear();
      this.reset();
    };
    const vendorBase = new URL('./vendor/', document.baseURI).href;
    this.ready = this.call({ type: 'init', vendorBase }).then(() => undefined);
    return this.ready;
  }

  private reset() {
    this.worker?.terminate();
    this.worker = null;
    this.ready = null;
    this.loadedVoice = '';
    this.loading = null;
  }

  private call<T = unknown>(msg: Record<string, unknown>, onProgress?: (p: LoadProgress) => void): Promise<T> {
    const id = ++this.seq;
    return new Promise<T>((resolve, reject) => {
      this.pending.set(id, { resolve, reject, onProgress });
      this.worker!.postMessage({ ...msg, id });
    });
  }

  /** Descarga (si hace falta) y prepara una voz. */
  async load(voiceId: string, onProgress?: (p: LoadProgress) => void) {
    const src = voiceSource(voiceId);
    if (!src) throw new Error('Voz desconocida: ' + voiceId);
    await this.ensureWorker();
    if (this.loadedVoice === src.key) return;
    if (this.loading && this.loadingVoice === src.key) {
      await this.loading;
      return;
    }
    this.loadingVoice = src.key;
    this.loading = this.call<{ sampleRate: number; speakers: string[] }>({ type: 'load', ...src }, onProgress);
    try {
      const r = await this.loading;
      this.sampleRate = r.sampleRate;
      this.loadedVoice = src.key;
    } finally {
      this.loading = null;
    }
  }

  async synth(voiceId: string, text: string, p: { lengthFactor: number; noiseFactor: number; noiseWFactor: number }) {
    await this.load(voiceId);
    const src = voiceSource(voiceId)!;
    return this.call<{ pcm: Float32Array; sampleRate: number }>({ type: 'synth', text, speaker: src.speaker, ...p });
  }

  async isDownloaded(voiceId: string): Promise<boolean> {
    const src = voiceSource(voiceId);
    if (!src) return false;
    return (await isCached(src.modelKey)) && (await isCached(src.configKey));
  }

  async remove(voiceId: string) {
    const src = voiceSource(voiceId);
    if (!src) return;
    if (this.loadedVoice === src.key) this.reset();
    await deleteCached([src.modelKey, src.configKey]);
  }

  /** Importa un modelo Piper propio (.onnx + .onnx.json) desde archivos del dispositivo. */
  async importLocal(model: File, configFile: File): Promise<string> {
    const cfgText = await configFile.text();
    let cfg: any;
    try {
      cfg = JSON.parse(cfgText);
    } catch {
      throw new Error('El archivo .json de la voz no es válido');
    }
    if (!cfg?.audio?.sample_rate || !cfg?.espeak?.voice) throw new Error('El .json no parece la configuración de una voz Piper');
    const name = model.name.replace(/\.onnx$/i, '');
    const k = localKeys(name);
    await putCached(k.modelKey, await model.arrayBuffer());
    await putCached(k.configKey, cfgText);
    return LOCAL_VOICE_PREFIX + name;
  }

  get current() {
    return this.loadedVoice;
  }
}

export const piper = new PiperClient();

export function voiceLabel(id: string) {
  if (id.startsWith(LOCAL_VOICE_PREFIX)) return 'Voz propia: ' + id.slice(LOCAL_VOICE_PREFIX.length);
  return voiceById(id)?.name ?? id;
}
