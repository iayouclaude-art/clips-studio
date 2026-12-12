// Descarga con progreso y caché persistente (Cache Storage). Funciona en ventana y en workers.

export type Progress = (loaded: number, total: number) => void;

export const VOICE_CACHE = 'rcs-voces-v1';

function hasCaches(): boolean {
  try {
    return typeof caches !== 'undefined';
  } catch {
    return false;
  }
}

async function readWithProgress(res: Response, onProgress?: Progress, expected = 0): Promise<ArrayBuffer> {
  const total = Number(res.headers.get('content-length')) || expected;
  if (!res.body || !onProgress) {
    const buf = await res.arrayBuffer();
    onProgress?.(buf.byteLength, buf.byteLength);
    return buf;
  }
  const reader = res.body.getReader();
  const chunks: Uint8Array[] = [];
  let loaded = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value);
    loaded += value.byteLength;
    onProgress(loaded, Math.max(total, loaded));
  }
  const out = new Uint8Array(loaded);
  let o = 0;
  for (const c of chunks) {
    out.set(c, o);
    o += c.byteLength;
  }
  onProgress(loaded, loaded);
  return out.buffer;
}

/** ¿Está ya guardado en caché? */
export async function isCached(key: string, cacheName = VOICE_CACHE): Promise<boolean> {
  if (!hasCaches()) return false;
  try {
    const c = await caches.open(cacheName);
    return !!(await c.match(key));
  } catch {
    return false;
  }
}

/**
 * Obtiene un recurso probando varias URL espejo. El resultado se guarda bajo `key`
 * (normalmente la primera URL) para que las siguientes veces se cargue sin conexión.
 */
export async function fetchCached(
  key: string,
  urls: string[],
  opts: { onProgress?: Progress; cacheName?: string; expectedSize?: number } = {},
): Promise<ArrayBuffer> {
  const cacheName = opts.cacheName ?? VOICE_CACHE;
  let cache: Cache | null = null;
  if (hasCaches()) {
    try {
      cache = await caches.open(cacheName);
      const hit = await cache.match(key);
      if (hit) return readWithProgress(hit, opts.onProgress, opts.expectedSize);
    } catch {
      cache = null;
    }
  }
  let lastErr: unknown = null;
  for (const url of urls) {
    try {
      const res = await fetch(url, { mode: 'cors', credentials: 'omit' });
      if (!res.ok) throw new Error(`HTTP ${res.status} en ${url}`);
      const buf = await readWithProgress(res, opts.onProgress, opts.expectedSize);
      if (cache) {
        try {
          await cache.put(
            key,
            new Response(buf.slice(0), { headers: { 'content-type': res.headers.get('content-type') || 'application/octet-stream', 'content-length': String(buf.byteLength) } }),
          );
        } catch {
          /* sin espacio: se usará sin caché */
        }
      }
      return buf;
    } catch (e) {
      lastErr = e;
    }
  }
  throw lastErr instanceof Error ? lastErr : new Error('No se pudo descargar ' + key);
}

export async function putCached(key: string, data: ArrayBuffer | string, cacheName = VOICE_CACHE) {
  if (!hasCaches()) return;
  const c = await caches.open(cacheName);
  await c.put(key, new Response(data));
}

export async function deleteCached(keys: string[], cacheName = VOICE_CACHE) {
  if (!hasCaches()) return;
  const c = await caches.open(cacheName);
  for (const k of keys) await c.delete(k);
}

/** Tamaño total aproximado de lo que hay en una caché. */
export async function cacheSize(cacheName = VOICE_CACHE): Promise<number> {
  if (!hasCaches()) return 0;
  const c = await caches.open(cacheName);
  let total = 0;
  for (const req of await c.keys()) {
    const r = await c.match(req);
    const len = Number(r?.headers.get('content-length'));
    total += len || 0;
  }
  return total;
}
