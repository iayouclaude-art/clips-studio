// Persistencia local en IndexedDB: proyectos y recursos (audios, imágenes).
import type { AssetRecord, Project, ProjectSummary } from '../types';

const DB_NAME = 'ricks-clips-studio';
const DB_VERSION = 1;
let dbPromise: Promise<IDBDatabase> | null = null;

function openDb(): Promise<IDBDatabase> {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains('projects')) db.createObjectStore('projects', { keyPath: 'id' });
      if (!db.objectStoreNames.contains('assets')) db.createObjectStore('assets', { keyPath: 'id' });
      if (!db.objectStoreNames.contains('meta')) db.createObjectStore('meta');
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
  return dbPromise;
}

function tx<T>(store: string, mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T> | void): Promise<T> {
  return openDb().then(
    (db) =>
      new Promise<T>((resolve, reject) => {
        const t = db.transaction(store, mode);
        const s = t.objectStore(store);
        const r = fn(s);
        let result: T;
        if (r) r.onsuccess = () => (result = r.result);
        t.oncomplete = () => resolve(result);
        t.onerror = () => reject(t.error);
        t.onabort = () => reject(t.error);
      }),
  );
}

export const db = {
  saveProject: (p: Project) => tx('projects', 'readwrite', (s) => s.put(p)),
  getProject: (id: string) => tx<Project | undefined>('projects', 'readonly', (s) => s.get(id)),
  allProjects: () => tx<Project[]>('projects', 'readonly', (s) => s.getAll()),
  deleteProject: (id: string) => tx('projects', 'readwrite', (s) => s.delete(id)),
  async listProjects(): Promise<ProjectSummary[]> {
    const all = await tx<Project[]>('projects', 'readonly', (s) => s.getAll());
    return (all || [])
      .map((p) => ({
        id: p.id,
        name: p.name,
        updatedAt: p.updatedAt,
        scenes: p.scenes.length,
        duration: p.settings.targetDuration,
      }))
      .sort((a, b) => b.updatedAt - a.updatedAt);
  },
  saveAsset: (a: AssetRecord) => tx('assets', 'readwrite', (s) => s.put(a)),
  getAsset: (id: string) => tx<AssetRecord | undefined>('assets', 'readonly', (s) => s.get(id)),
  deleteAsset: (id: string) => tx('assets', 'readwrite', (s) => s.delete(id)),
  allAssetIds: () => tx<IDBValidKey[]>('assets', 'readonly', (s) => s.getAllKeys()),
  setMeta: (k: string, v: unknown) => tx('meta', 'readwrite', (s) => s.put(v, k)),
  getMeta: <T>(k: string) => tx<T | undefined>('meta', 'readonly', (s) => s.get(k)),
};

export async function requestPersistentStorage() {
  try {
    if (navigator.storage && navigator.storage.persist) await navigator.storage.persist();
  } catch {
    /* sin soporte */
  }
}
