// Catálogo de voces neuronales Piper en español (licencias libres, se descargan una sola vez).

export interface VoiceInfo {
  id: string;
  name: string;
  description: string;
  gender: 'hombre' | 'mujer';
  region: 'España' | 'México' | 'Local';
  quality: 'x_low' | 'low' | 'medium' | 'high';
  sizeMB: number;
  /** Ruta dentro del repositorio piper-voices, sin extensión. */
  path: string;
  /** Nombre del hablante en modelos con varios hablantes. */
  speaker?: string;
  recommended?: boolean;
}

export const VOICES: VoiceInfo[] = [
  {
    id: 'es_ES-davefx-medium',
    name: 'Dave (narrador)',
    description: 'Voz masculina de España, grave y clara. La mejor para narrar historias.',
    gender: 'hombre',
    region: 'España',
    quality: 'medium',
    sizeMB: 63,
    path: 'es/es_ES/davefx/medium/es_ES-davefx-medium',
    recommended: true,
  },
  {
    id: 'es_ES-sharvard-medium',
    name: 'Sharvard (hombre)',
    description: 'Voz masculina de España con entonación más viva.',
    gender: 'hombre',
    region: 'España',
    quality: 'medium',
    sizeMB: 77,
    path: 'es/es_ES/sharvard/medium/es_ES-sharvard-medium',
    speaker: 'M',
  },
  {
    id: 'es_ES-sharvard-medium-F',
    name: 'Sharvard (mujer)',
    description: 'Voz femenina de España (mismo modelo que Sharvard hombre).',
    gender: 'mujer',
    region: 'España',
    quality: 'medium',
    sizeMB: 77,
    path: 'es/es_ES/sharvard/medium/es_ES-sharvard-medium',
    speaker: 'F',
  },
  {
    id: 'es_ES-carlfm-x_low',
    name: 'Carl (ligera)',
    description: 'Voz masculina de España muy ligera: descarga rápida para móviles con poca memoria.',
    gender: 'hombre',
    region: 'España',
    quality: 'x_low',
    sizeMB: 28,
    path: 'es/es_ES/carlfm/x_low/es_ES-carlfm-x_low',
  },
  {
    id: 'es_ES-mls_10246-low',
    name: 'MLS 10246',
    description: 'Voz masculina de España, tono de lectura.',
    gender: 'hombre',
    region: 'España',
    quality: 'low',
    sizeMB: 63,
    path: 'es/es_ES/mls_10246/low/es_ES-mls_10246-low',
  },
  {
    id: 'es_ES-mls_9972-low',
    name: 'MLS 9972',
    description: 'Voz masculina de España, tono pausado.',
    gender: 'hombre',
    region: 'España',
    quality: 'low',
    sizeMB: 63,
    path: 'es/es_ES/mls_9972/low/es_ES-mls_9972-low',
  },
  {
    id: 'es_MX-ald-medium',
    name: 'Ald (México)',
    description: 'Voz masculina con acento mexicano.',
    gender: 'hombre',
    region: 'México',
    quality: 'medium',
    sizeMB: 63,
    path: 'es/es_MX/ald/medium/es_MX-ald-medium',
  },
];

export const LOCAL_VOICE_PREFIX = 'local:';

const MIRRORS = [
  'https://huggingface.co/rhasspy/piper-voices/resolve/main/',
  'https://huggingface.co/rhasspy/piper-voices/resolve/v1.0.0/',
  'https://huggingface.co/diffusionstudio/piper-voices/resolve/main/',
];

export function voiceById(id: string): VoiceInfo | undefined {
  return VOICES.find((v) => v.id === id);
}

export interface VoiceSource {
  key: string; // clave del modelo (compartida entre hablantes del mismo modelo)
  modelKey: string;
  configKey: string;
  modelUrls: string[];
  configUrls: string[];
  speaker?: string;
  sizeMB: number;
}

/** Claves de caché "locales" para voces cargadas desde archivo. */
export function localKeys(name: string) {
  const base = new URL('./__voz_local__/' + encodeURIComponent(name), self.location.href).href;
  return { modelKey: base + '.onnx', configKey: base + '.onnx.json' };
}

export function voiceSource(id: string): VoiceSource | null {
  if (id.startsWith(LOCAL_VOICE_PREFIX)) {
    const name = id.slice(LOCAL_VOICE_PREFIX.length);
    const k = localKeys(name);
    return { key: id, modelKey: k.modelKey, configKey: k.configKey, modelUrls: [], configUrls: [], sizeMB: 0 };
  }
  const v = voiceById(id);
  if (!v) return null;
  return {
    key: v.path,
    modelKey: MIRRORS[0] + v.path + '.onnx',
    configKey: MIRRORS[0] + v.path + '.onnx.json',
    modelUrls: MIRRORS.map((m) => m + v.path + '.onnx'),
    configUrls: MIRRORS.map((m) => m + v.path + '.onnx.json'),
    speaker: v.speaker,
    sizeMB: v.sizeMB,
  };
}
