/// <reference lib="webworker" />
// Worker de síntesis de voz: fonetizador espeak-ng (WASM) + modelo neuronal Piper (ONNX Runtime WASM).
// Todo se ejecuta en el dispositivo: no se envía texto a ningún servidor.
import * as ort from 'onnxruntime-web/wasm';
import { fetchCached } from '../fetchCache';

interface PiperConfig {
  audio: { sample_rate: number };
  espeak: { voice: string };
  inference: { noise_scale: number; length_scale: number; noise_w: number };
  phoneme_id_map: Record<string, number[]>;
  speaker_id_map?: Record<string, number>;
  num_speakers?: number;
}

type Req =
  | { id: number; type: 'init'; vendorBase: string }
  | { id: number; type: 'load'; key: string; modelKey: string; configKey: string; modelUrls: string[]; configUrls: string[]; sizeMB: number }
  | { id: number; type: 'synth'; text: string; speaker?: string; noiseFactor?: number; lengthFactor?: number; noiseWFactor?: number };

const scope = self as unknown as DedicatedWorkerGlobalScope;
let vendorBase = '';
let phonemizerFactory: ((m: Record<string, unknown>) => Promise<PhonemizerModule>) | null = null;
let phonemizerWasm: ArrayBuffer | null = null;
let phonemizerData: ArrayBuffer | null = null;
let phonemizer: PhonemizerModule | null = null;
let printSink: ((s: string) => void) | null = null;

interface PhonemizerModule {
  callMain(args: string[]): void;
}

let session: ort.InferenceSession | null = null;
let config: PiperConfig | null = null;
let loadedKey = '';

function post(msg: unknown, transfer: Transferable[] = []) {
  scope.postMessage(msg, transfer);
}

async function initPhonemizer(id: number) {
  if (phonemizerFactory) return;
  const progress = (stage: string) => (loaded: number, total: number) => post({ id, type: 'progress', stage, loaded, total });
  const [js, wasm, data] = await Promise.all([
    fetchCached(vendorBase + 'piper/piper_phonemize.js', [vendorBase + 'piper/piper_phonemize.js'], { cacheName: 'rcs-motor-v1' }),
    fetchCached(vendorBase + 'piper/piper_phonemize.wasm', [vendorBase + 'piper/piper_phonemize.wasm'], { cacheName: 'rcs-motor-v1' }),
    fetchCached(vendorBase + 'piper/piper_phonemize.data', [vendorBase + 'piper/piper_phonemize.data'], {
      cacheName: 'rcs-motor-v1',
      onProgress: progress('fonetizador'),
      expectedSize: 18077249,
    }),
  ]);
  const text = new TextDecoder().decode(js);
  // El script es de tipo "clásico": lo evaluamos para obtener la fábrica del módulo Emscripten.
  phonemizerFactory = new Function(text + '\n;return createPiperPhonemize;')();
  phonemizerWasm = wasm;
  phonemizerData = data;
}

async function getPhonemizer(): Promise<PhonemizerModule> {
  if (phonemizer) return phonemizer;
  if (!phonemizerFactory) throw new Error('Fonetizador no inicializado');
  phonemizer = await phonemizerFactory({
    wasmBinary: phonemizerWasm,
    getPreloadedPackage: () => phonemizerData!.slice(0),
    locateFile: (u: string) => vendorBase + 'piper/' + u,
    print: (s: string) => printSink?.(s),
    printErr: (s: string) => console.warn('[espeak]', s),
    noInitialRun: true,
  });
  return phonemizer;
}

async function phonemize(text: string, voice: string): Promise<{ ids: number[] | null; phonemes: string[] | null }> {
  let tries = 0;
  for (;;) {
    const mod = await getPhonemizer();
    const lines: string[] = [];
    printSink = (s) => lines.push(s);
    try {
      mod.callMain(['-l', voice, '--input', JSON.stringify([{ text }]), '--espeak_data', '/espeak-ng-data']);
    } catch (e) {
      // Si el runtime terminó, se recrea el módulo y se reintenta una vez.
      phonemizer = null;
      if (++tries > 1) throw e;
      continue;
    } finally {
      printSink = null;
    }
    const ids: number[] = [];
    const phonemes: string[] = [];
    let gotIds = false;
    let gotPh = false;
    for (const l of lines) {
      try {
        const j = JSON.parse(l);
        if (Array.isArray(j.phoneme_ids)) {
          ids.push(...j.phoneme_ids);
          gotIds = true;
        }
        if (Array.isArray(j.phonemes)) {
          phonemes.push(...j.phonemes);
          gotPh = true;
        }
      } catch {
        /* línea no JSON */
      }
    }
    if (!gotIds && !gotPh) {
      if (++tries > 1) throw new Error('El fonetizador no devolvió resultados');
      phonemizer = null;
      continue;
    }
    return { ids: gotIds ? ids : null, phonemes: gotPh ? phonemes : null };
  }
}

/** Convierte fonemas a ids usando el mapa del propio modelo (método oficial de Piper). */
function idsFromPhonemes(phonemes: string[], map: Record<string, number[]>): number[] {
  const pad = map['_']?.[0] ?? 0;
  const bos = map['^']?.[0] ?? 1;
  const eos = map['$']?.[0] ?? 2;
  const out: number[] = [bos, pad];
  for (const ph of phonemes) {
    for (const ch of Array.from(ph)) {
      const id = map[ch];
      if (!id) continue;
      out.push(...id, pad);
    }
  }
  out.push(eos);
  return out;
}

async function load(req: Extract<Req, { type: 'load' }>) {
  if (loadedKey === req.key && session && config) return { sampleRate: config.audio.sample_rate, speakers: Object.keys(config.speaker_id_map || {}) };
  await initPhonemizer(req.id);
  const cfgBuf = await fetchCached(req.configKey, req.configUrls);
  const cfg = JSON.parse(new TextDecoder().decode(cfgBuf)) as PiperConfig;
  const model = await fetchCached(req.modelKey, req.modelUrls, {
    onProgress: (loaded, total) => post({ id: req.id, type: 'progress', stage: 'modelo', loaded, total }),
    expectedSize: req.sizeMB * 1024 * 1024,
  });
  post({ id: req.id, type: 'progress', stage: 'preparando', loaded: 0, total: 1 });
  if (session) {
    try {
      await session.release();
    } catch {
      /* ignorar */
    }
    session = null;
  }
  session = await ort.InferenceSession.create(new Uint8Array(model), {
    executionProviders: ['wasm'],
    graphOptimizationLevel: 'all',
  });
  config = cfg;
  loadedKey = req.key;
  return { sampleRate: cfg.audio.sample_rate, speakers: Object.keys(cfg.speaker_id_map || {}) };
}

async function synth(req: Extract<Req, { type: 'synth' }>) {
  if (!session || !config) throw new Error('No hay ninguna voz cargada');
  const ph = await phonemize(req.text, config.espeak.voice);
  let ids: number[];
  if (ph.phonemes && Object.keys(config.phoneme_id_map || {}).length) ids = idsFromPhonemes(ph.phonemes, config.phoneme_id_map);
  else ids = ph.ids || [];
  if (ids.length < 3) return { pcm: new Float32Array(0), sampleRate: config.audio.sample_rate };
  const inf = config.inference;
  const feeds: Record<string, ort.Tensor> = {
    input: new ort.Tensor('int64', BigInt64Array.from(ids.map((x) => BigInt(x))), [1, ids.length]),
    input_lengths: new ort.Tensor('int64', BigInt64Array.from([BigInt(ids.length)]), [1]),
    scales: new ort.Tensor(
      'float32',
      Float32Array.from([inf.noise_scale * (req.noiseFactor ?? 1), inf.length_scale * (req.lengthFactor ?? 1), inf.noise_w * (req.noiseWFactor ?? 1)]),
      [3],
    ),
  };
  const map = config.speaker_id_map || {};
  if (Object.keys(map).length || (config.num_speakers ?? 1) > 1) {
    const sid = req.speaker != null && map[req.speaker] != null ? map[req.speaker] : 0;
    feeds.sid = new ort.Tensor('int64', BigInt64Array.from([BigInt(sid)]), [1]);
  }
  const out = await session.run(feeds);
  const first = out.output ?? out[Object.keys(out)[0]];
  const pcm = new Float32Array(first.data as Float32Array);
  return { pcm, sampleRate: config.audio.sample_rate };
}

scope.onmessage = async (ev: MessageEvent<Req>) => {
  const req = ev.data;
  try {
    if (req.type === 'init') {
      vendorBase = req.vendorBase;
      ort.env.wasm.wasmPaths = vendorBase + 'ort/';
      ort.env.wasm.numThreads = (self as unknown as { crossOriginIsolated?: boolean }).crossOriginIsolated
        ? Math.min(4, navigator.hardwareConcurrency || 2)
        : 1;
      ort.env.wasm.proxy = false;
      ort.env.logLevel = 'error';
      post({ id: req.id, type: 'done', result: true });
    } else if (req.type === 'load') {
      const r = await load(req);
      post({ id: req.id, type: 'done', result: r });
    } else if (req.type === 'synth') {
      const r = await synth(req);
      post({ id: req.id, type: 'done', result: r }, [r.pcm.buffer]);
    }
  } catch (e) {
    post({ id: req.id, type: 'error', error: e instanceof Error ? e.message : String(e) });
  }
};
