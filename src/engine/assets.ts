// Carga de imágenes de fondo (preset "imagen") desde IndexedDB.
import type { Project } from '../types';
import { db } from '../util/db';

const cache = new Map<string, ImageBitmap>();

export async function loadImage(id: string): Promise<ImageBitmap | null> {
  const hit = cache.get(id);
  if (hit) return hit;
  const rec = await db.getAsset(id);
  if (!rec) return null;
  try {
    const bmp = await createImageBitmap(rec.blob);
    cache.set(id, bmp);
    return bmp;
  } catch {
    return null;
  }
}

export async function loadProjectImages(p: Project): Promise<Map<string, ImageBitmap>> {
  const out = new Map<string, ImageBitmap>();
  for (const s of p.scenes) {
    const id = s.env.imageId;
    if (s.env.preset === 'imagen' && id && !out.has(id)) {
      const b = await loadImage(id);
      if (b) out.set(id, b);
    }
  }
  return out;
}
