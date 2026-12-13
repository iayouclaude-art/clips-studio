// Conexión con la IA de Google (Gemini) usando la clave GRATUITA de cada persona.
//
// - La clave se crea gratis en Google AI Studio y se guarda solo en este dispositivo (localStorage).
//   Nunca se guarda en los proyectos ni en las copias de seguridad, y solo se envía a Google.
// - El plan gratuito tiene límites por minuto y por día que Google cambia con el tiempo: por eso el
//   modelo no está fijo; se pide la lista de modelos disponibles para esa clave y se elige uno "flash".
// - Si algo falla, se explica el motivo real (clave no válida, límite alcanzado, sin conexión…). Nunca
//   se finge una respuesta.

const API = 'https://generativelanguage.googleapis.com/v1beta';
const KEY_STORE = 'rcs-gemini-key';
const MODEL_STORE = 'rcs-gemini-model';

export function getGeminiKey(): string {
  try {
    return localStorage.getItem(KEY_STORE) ?? '';
  } catch {
    return '';
  }
}

export function setGeminiKey(key: string) {
  try {
    if (key.trim()) localStorage.setItem(KEY_STORE, key.trim());
    else {
      localStorage.removeItem(KEY_STORE);
      localStorage.removeItem(MODEL_STORE);
    }
  } catch {
    /* almacenamiento no disponible */
  }
  cachedModels = null;
}

export class AiError extends Error {
  constructor(
    message: string,
    /** 'clave' | 'limite' | 'red' | 'modelo' | 'respuesta' | 'otro' */
    readonly kind: 'clave' | 'limite' | 'red' | 'modelo' | 'respuesta' | 'otro',
  ) {
    super(message);
  }
}

interface ModelInfo {
  name: string; // "models/gemini-2.5-flash"
  displayName?: string;
  supportedGenerationMethods?: string[];
}

let cachedModels: string[] | null = null;

async function call(path: string, key: string, body?: unknown, timeoutMs = 90000): Promise<any> {
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), timeoutMs);
  let res: Response;
  try {
    res = await fetch(`${API}/${path}`, {
      method: body ? 'POST' : 'GET',
      headers: { 'x-goog-api-key': key, ...(body ? { 'content-type': 'application/json' } : {}) },
      body: body ? JSON.stringify(body) : undefined,
      signal: ctl.signal,
    });
  } catch (e) {
    if ((e as Error).name === 'AbortError') throw new AiError('La IA ha tardado demasiado en responder. Inténtalo otra vez.', 'red');
    throw new AiError('No hay conexión con la IA de Google. Comprueba tu conexión a internet.', 'red');
  } finally {
    clearTimeout(timer);
  }
  let data: any = null;
  try {
    data = await res.json();
  } catch {
    /* sin cuerpo JSON */
  }
  if (!res.ok) {
    const msg: string = data?.error?.message ?? '';
    const status: string = data?.error?.status ?? '';
    if (res.status === 400 && /api key|API_KEY/i.test(msg + JSON.stringify(data?.error?.details ?? ''))) throw new AiError('La clave de Gemini no es válida. Cópiala otra vez desde Google AI Studio.', 'clave');
    if (res.status === 400 && /location|region|country/i.test(msg)) throw new AiError('Google no ofrece la API gratuita de Gemini en tu país o región.', 'clave');
    if (res.status === 403) throw new AiError('Esta clave no tiene permiso para usar Gemini. Crea una clave nueva en Google AI Studio.', 'clave');
    if (res.status === 429 || status === 'RESOURCE_EXHAUSTED') throw new AiError('Has llegado al límite gratuito de Gemini por ahora. Espera un minuto (o hasta mañana si es el límite diario) o usa el motor local.', 'limite');
    if (res.status === 404) throw new AiError('Ese modelo de Gemini ya no está disponible.', 'modelo');
    if (res.status >= 500) throw new AiError('Los servidores de Gemini están saturados ahora mismo. Inténtalo en un momento.', 'modelo');
    throw new AiError(`Gemini respondió con un error (${res.status}${msg ? ': ' + msg.slice(0, 160) : ''}).`, 'otro');
  }
  return data;
}

/** Puntuación para elegir modelo: rápido ("flash"), estable y reciente. */
function score(name: string): number {
  const n = name.toLowerCase();
  if (!/gemini/.test(n)) return -1;
  if (/image|tts|audio|live|embedding|vision|veo|imagen|robotics|computer|native|thinking-exp|learnlm|aqa/.test(n)) return -1;
  let s = 0;
  if (/flash/.test(n)) s += 100;
  else if (/pro/.test(n)) s += 40;
  if (/latest/.test(n)) s += 30;
  if (/lite/.test(n)) s -= 12;
  if (/preview|exp/.test(n)) s -= 8;
  const v = n.match(/gemini-(\d+(?:\.\d+)?)/);
  if (v) s += parseFloat(v[1]) * 6;
  if (/-\d{3}$|-\d{2}-\d{2}/.test(n)) s -= 3; // versiones con fecha: mejor el alias estable
  return s;
}

/** Modelos de texto disponibles para esta clave, del mejor al peor. */
export async function listModels(key = getGeminiKey()): Promise<string[]> {
  if (!key) throw new AiError('Falta la clave de Gemini.', 'clave');
  if (cachedModels) return cachedModels;
  const data = await call('models?pageSize=200', key);
  const models: ModelInfo[] = data?.models ?? [];
  const names = models
    .filter((m) => (m.supportedGenerationMethods ?? []).includes('generateContent'))
    .map((m) => m.name)
    .filter((n) => score(n) >= 0)
    .sort((a, b) => score(b) - score(a));
  if (!names.length) throw new AiError('Tu clave no tiene ningún modelo de texto de Gemini disponible.', 'modelo');
  cachedModels = names;
  return names;
}

export interface GenResult {
  text: string;
  model: string;
}

/** Pide un texto a Gemini (JSON si json=true). Si un modelo está saturado o no existe, prueba el siguiente. */
export async function generate(prompt: string, opts: { json?: boolean; temperature?: number; key?: string } = {}): Promise<GenResult> {
  const key = opts.key ?? getGeminiKey();
  if (!key) throw new AiError('Falta la clave de Gemini.', 'clave');
  const models = await listModels(key);
  let preferred: string | null = null;
  try {
    preferred = localStorage.getItem(MODEL_STORE);
  } catch {
    /* nada */
  }
  const order = preferred && models.includes(preferred) ? [preferred, ...models.filter((m) => m !== preferred)] : models;
  let last: AiError | null = null;
  for (const model of order.slice(0, 4)) {
    try {
      const data = await call(`${model}:generateContent`, key, {
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig: { temperature: opts.temperature ?? 0.9, ...(opts.json ? { responseMimeType: 'application/json' } : {}) },
      });
      const cand = data?.candidates?.[0];
      const text: string = (cand?.content?.parts ?? []).map((p: { text?: string }) => p.text ?? '').join('');
      if (!text.trim()) {
        const why = cand?.finishReason === 'SAFETY' || data?.promptFeedback?.blockReason ? 'La IA no ha querido escribir esa historia (filtro de contenido de Google). Prueba con otra idea.' : 'La IA ha devuelto una respuesta vacía. Inténtalo otra vez.';
        throw new AiError(why, 'respuesta');
      }
      try {
        localStorage.setItem(MODEL_STORE, model);
      } catch {
        /* nada */
      }
      return { text, model: model.replace(/^models\//, '') };
    } catch (e) {
      if (!(e instanceof AiError)) throw e;
      last = e;
      // con la clave mal o sin conexión no sirve probar otro modelo
      if (e.kind === 'clave' || e.kind === 'red' || e.kind === 'respuesta') throw e;
    }
  }
  throw last ?? new AiError('No se pudo usar Gemini.', 'otro');
}

/** Comprueba la clave de verdad: lista los modelos y hace una petición mínima. */
export async function testConnection(key: string): Promise<{ model: string; models: number }> {
  cachedModels = null;
  const models = await listModels(key);
  const r = await generate('Responde solo con la palabra: listo', { key, temperature: 0 });
  return { model: r.model, models: models.length };
}
