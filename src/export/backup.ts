// Copia de seguridad de un proyecto en un único archivo JSON (incluye voces, imágenes y audios propios).
import type { Project } from '../types';
import { db } from '../util/db';

function blobToDataUrl(b: Blob): Promise<string> {
  return new Promise((res, rej) => {
    const r = new FileReader();
    r.onload = () => res(r.result as string);
    r.onerror = () => rej(r.error);
    r.readAsDataURL(b);
  });
}

export function projectAssetIds(p: Project): string[] {
  const ids = new Set<string>();
  for (const s of p.scenes) {
    if (s.voice.assetId) ids.add(s.voice.assetId);
    if (s.env.imageId) ids.add(s.env.imageId);
    for (const x of s.sfx) if (x.assetId) ids.add(x.assetId);
  }
  if (p.settings.music.assetId) ids.add(p.settings.music.assetId);
  return [...ids];
}

export async function projectBackup(p: Project, includeAssets = true): Promise<Blob> {
  const assets = [];
  if (includeAssets) {
    for (const id of projectAssetIds(p)) {
      const a = await db.getAsset(id);
      if (a) assets.push({ id: a.id, kind: a.kind, mime: a.mime, name: a.name, dataUrl: await blobToDataUrl(a.blob) });
    }
  }
  const data = { app: 'clips-studio', format: 1, exportedAt: new Date().toISOString(), project: p, assets };
  return new Blob([JSON.stringify(data)], { type: 'application/json' });
}
