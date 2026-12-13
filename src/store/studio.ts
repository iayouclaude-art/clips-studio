// Estado global de la aplicación (zustand) con autoguardado en IndexedDB y deshacer/rehacer.
import { create } from 'zustand';
import type { CharacterDef, Project, ProjectSettings, ProjectSummary, Scene } from '../types';
import { db, requestPersistentStorage } from '../util/db';
import { makeActor, makeCharacter, makeProject, makeScene, SAMPLE_STORY } from '../data/defaults';
import { uid } from '../util/id';
import { storyToScenes, type StoryResult } from '../story/storyToScenes';
import { ideaToStory, isIdea } from '../story/ideaToStory';
import { applyProfile, defaultProfile } from '../story/characters';
import { importAiJson } from '../story/aiImport';
import { generateSceneVoice, scenesNeedingVoice } from '../audio/voice';
import type { LoadProgress } from '../audio/tts/piper';
import { buildTimeline } from '../engine/timeline';

export type Tab = 'historia' | 'escenas' | 'personajes' | 'ajustes' | 'exportar';

export interface Toast {
  id: number;
  text: string;
  kind: 'info' | 'ok' | 'error';
}

export interface VoiceJob {
  done: number;
  total: number;
  message: string;
  frac: number;
  load: LoadProgress | null;
}

interface StudioState {
  view: 'proyectos' | 'editor';
  tab: Tab;
  projects: ProjectSummary[];
  project: Project | null;
  selectedSceneId: string | null;
  past: Project[];
  future: Project[];
  toasts: Toast[];
  voiceJob: VoiceJob | null;
  lastStoryResult: { warnings: string[]; estimated: number } | null;
  saveState: 'guardado' | 'pendiente' | 'guardando' | 'error';

  loadProjects(): Promise<void>;
  newProject(opts?: { name?: string; sample?: boolean }): Promise<void>;
  openProject(id: string): Promise<void>;
  closeProject(): void;
  deleteProject(id: string): Promise<void>;
  duplicateProject(id: string): Promise<void>;
  importProjectFile(file: File): Promise<void>;

  setTab(t: Tab): void;
  selectScene(id: string | null): void;
  mutate(fn: (p: Project) => void, opts?: { history?: boolean }): void;
  undo(): void;
  redo(): void;

  setStory(text: string): void;
  generateScenes(): StoryResult | null;
  importAi(text: string): void;

  updateScene(id: string, fn: (s: Scene) => void): void;
  addScene(afterId?: string | null): void;
  duplicateScene(id: string): void;
  deleteScene(id: string): void;
  moveScene(id: string, dir: -1 | 1): void;

  updateCharacter(id: string, fn: (c: CharacterDef) => void): void;
  addCharacter(): string;
  deleteCharacter(id: string): void;
  updateSettings(fn: (s: ProjectSettings) => void): void;

  generateVoices(sceneIds?: string[]): Promise<boolean>;
  cancelVoices(): void;

  toast(text: string, kind?: Toast['kind']): void;
  dismissToast(id: number): void;
}

let saveTimer: number | undefined;
let toastSeq = 0;
let voiceCancel = false;
const HISTORY = 40;

/** Borra voces, imágenes y audios que ya no usa ningún proyecto. */
async function gcAssets() {
  const used = new Set<string>();
  for (const p of await db.allProjects()) {
    for (const s of p.scenes) {
      if (s.voice.assetId) used.add(s.voice.assetId);
      if (s.env.imageId) used.add(s.env.imageId);
      for (const x of s.sfx) if (x.assetId) used.add(x.assetId);
    }
    if (p.settings.music.assetId) used.add(p.settings.music.assetId);
  }
  for (const k of await db.allAssetIds()) if (!used.has(String(k))) await db.deleteAsset(String(k));
}

function clone<T>(v: T): T {
  return structuredClone(v);
}

export const useStudio = create<StudioState>((set, get) => {
  const scheduleSave = () => {
    set({ saveState: 'pendiente' });
    window.clearTimeout(saveTimer);
    saveTimer = window.setTimeout(async () => {
      const p = get().project;
      if (!p) return;
      set({ saveState: 'guardando' });
      try {
        await db.saveProject(p);
        set({ saveState: 'guardado' });
      } catch (e) {
        console.error(e);
        set({ saveState: 'error' });
      }
    }, 700);
  };

  const flushSave = async () => {
    window.clearTimeout(saveTimer);
    const p = get().project;
    if (p) await db.saveProject(p);
  };
  window.addEventListener('pagehide', () => {
    const p = get().project;
    if (p && get().saveState !== 'guardado') db.saveProject(p).catch(() => {});
  });
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') flushSave().catch(() => {});
  });

  return {
    view: 'proyectos',
    tab: 'historia',
    projects: [],
    project: null,
    selectedSceneId: null,
    past: [],
    future: [],
    toasts: [],
    voiceJob: null,
    lastStoryResult: null,
    saveState: 'guardado',

    async loadProjects() {
      try {
        set({ projects: await db.listProjects() });
        if (!get().project) gcAssets().catch((e) => console.warn('Limpieza de recursos', e));
      } catch (e) {
        console.error(e);
        get().toast('No se pudo abrir el almacenamiento local del navegador.', 'error');
      }
    },

    async newProject(opts = {}) {
      await requestPersistentStorage();
      const p = makeProject(opts.name || 'Nuevo vídeo');
      if (opts.sample) {
        p.name = 'Ejemplo: la maleta';
        p.story = SAMPLE_STORY;
        const r = storyToScenes(p.story, p);
        p.scenes = r.scenes;
        p.characters = r.characters;
        p.settings.voice.speed = r.voiceSpeed;
      }
      await db.saveProject(p);
      set({ project: p, view: 'editor', tab: opts.sample ? 'escenas' : 'historia', selectedSceneId: p.scenes[0]?.id ?? null, past: [], future: [], lastStoryResult: null });
      get().loadProjects();
    },

    async openProject(id) {
      const p = await db.getProject(id);
      if (!p) {
        get().toast('No se encontró el proyecto.', 'error');
        return;
      }
      set({ project: p, view: 'editor', tab: p.scenes.length ? 'escenas' : 'historia', selectedSceneId: p.scenes[0]?.id ?? null, past: [], future: [], lastStoryResult: null });
    },

    closeProject() {
      const saving = flushSave().catch(() => {});
      voiceCancel = true;
      set({ project: null, view: 'proyectos', selectedSceneId: null, past: [], future: [], saveState: 'guardado' });
      // Se espera al guardado antes de listar (y limpiar recursos) para no perder nada
      saving.then(() => get().loadProjects());
    },

    async deleteProject(id) {
      await db.deleteProject(id);
      await get().loadProjects();
    },

    async duplicateProject(id) {
      const p = await db.getProject(id);
      if (!p) return;
      const c = clone(p);
      c.id = uid('p');
      c.name = p.name + ' (copia)';
      c.createdAt = c.updatedAt = Date.now();
      // Las voces se comparten por id de recurso; se regeneran si se cambian
      await db.saveProject(c);
      get().loadProjects();
    },

    async importProjectFile(file) {
      try {
        const data = JSON.parse(await file.text());
        const p: Project = data.project ?? data;
        if (!p || !Array.isArray(p.scenes) || !p.settings) throw new Error('formato');
        p.id = uid('p');
        p.updatedAt = Date.now();
        // Recursos incluidos en el archivo (voces, imágenes, audios propios)
        if (Array.isArray(data.assets)) {
          for (const a of data.assets) {
            const blob = await (await fetch(a.dataUrl)).blob();
            await db.saveAsset({ id: a.id, kind: a.kind, mime: a.mime, name: a.name, blob, createdAt: Date.now() });
          }
        }
        await db.saveProject(p);
        await get().loadProjects();
        get().toast('Proyecto importado.', 'ok');
      } catch {
        get().toast('El archivo no es un proyecto válido.', 'error');
      }
    },

    setTab(t) {
      set({ tab: t });
    },
    selectScene(id) {
      set({ selectedSceneId: id });
    },

    mutate(fn, opts = {}) {
      const p = get().project;
      if (!p) return;
      const next = clone(p);
      fn(next);
      next.updatedAt = Date.now();
      const history = opts.history !== false;
      set({
        project: next,
        past: history ? [...get().past.slice(-HISTORY + 1), p] : get().past,
        future: history ? [] : get().future,
      });
      scheduleSave();
    },

    undo() {
      const { past, project, future } = get();
      if (!past.length || !project) return;
      const prev = past[past.length - 1];
      set({ project: prev, past: past.slice(0, -1), future: [project, ...future].slice(0, HISTORY) });
      if (!prev.scenes.some((s) => s.id === get().selectedSceneId)) set({ selectedSceneId: prev.scenes[0]?.id ?? null });
      scheduleSave();
    },
    redo() {
      const { past, project, future } = get();
      if (!future.length || !project) return;
      const next = future[0];
      set({ project: next, future: future.slice(1), past: [...past, project].slice(-HISTORY) });
      scheduleSave();
    },

    setStory(text) {
      get().mutate((p) => {
        p.story = text;
      }, { history: false });
    },

    generateScenes() {
      const p = get().project;
      if (!p) return null;
      // Una idea corta ("crea un vídeo de un soldado") se convierte antes en una historia completa
      const fromIdea = isIdea(p.story);
      const story = fromIdea ? ideaToStory(p.story) : p.story;
      const r: StoryResult = { ...storyToScenes(story, p), fromIdea };
      if (!r.scenes.length) {
        get().toast('Escribe primero la historia.', 'error');
        return r;
      }
      get().mutate((d) => {
        if (fromIdea) d.story = story;
        d.scenes = r.scenes;
        d.characters = r.characters;
        d.settings.voice.speed = r.voiceSpeed;
        if (d.name === 'Nuevo vídeo') {
          // Nombre automático: el título o la primera frase, cortado en una palabra completa
          const line = d.story.trim().split(/\n/)[0].replace(/^t[ií]tulo:\s*/i, '');
          const sentence = line.split(/(?<=[.!?…])\s/)[0].replace(/[.!?…:;,]+$/, '').trim();
          const first = sentence.length <= 42 ? sentence : sentence.slice(0, 42).replace(/\s+\S*$/, '') + '…';
          if (first) d.name = first;
        }
      });
      set({ selectedSceneId: r.scenes[0]?.id ?? null, lastStoryResult: { warnings: r.warnings, estimated: r.estimatedDuration } });
      return r;
    },

    importAi(text) {
      const p = get().project;
      if (!p) return;
      try {
        const r = importAiJson(text, p);
        get().mutate((d) => {
          d.scenes = r.scenes;
          d.characters = r.characters;
          if (!d.story.trim()) d.story = r.scenes.map((s) => s.text).join('\n\n');
        });
        const tl = buildTimeline(get().project!);
        set({ selectedSceneId: r.scenes[0]?.id ?? null, lastStoryResult: { warnings: r.warnings, estimated: tl.total } });
        get().toast(`Importadas ${r.scenes.length} escenas.`, 'ok');
      } catch (e) {
        get().toast(e instanceof Error ? e.message : 'No se pudo importar.', 'error');
      }
    },

    updateScene(id, fn) {
      get().mutate((p) => {
        const s = p.scenes.find((x) => x.id === id);
        if (s) fn(s);
      });
    },
    addScene(afterId) {
      const p = get().project;
      if (!p) return;
      const idx = afterId ? p.scenes.findIndex((s) => s.id === afterId) : p.scenes.length - 1;
      const prev = p.scenes[idx];
      const main = p.characters.find((c) => c.name !== 'Narrador') ?? p.characters[0];
      const s = makeScene({
        text: '',
        env: prev ? { ...prev.env } : undefined,
        mood: prev?.mood ?? 'neutral',
        actors: prev ? clone(prev.actors).map((a) => ({ ...a, enter: 'ninguna' as const, speaking: false })) : main ? [makeActor(main.id)] : [],
      });
      get().mutate((d) => {
        d.scenes.splice(idx + 1, 0, s);
      });
      set({ selectedSceneId: s.id });
    },
    duplicateScene(id) {
      const p = get().project;
      if (!p) return;
      const idx = p.scenes.findIndex((s) => s.id === id);
      if (idx < 0) return;
      const c = clone(p.scenes[idx]);
      c.id = uid('s');
      c.sfx = c.sfx.map((x) => ({ ...x, id: uid('x') }));
      get().mutate((d) => {
        d.scenes.splice(idx + 1, 0, c);
      });
      set({ selectedSceneId: c.id });
    },
    deleteScene(id) {
      const p = get().project;
      if (!p) return;
      const idx = p.scenes.findIndex((s) => s.id === id);
      get().mutate((d) => {
        d.scenes = d.scenes.filter((s) => s.id !== id);
      });
      const rest = get().project!.scenes;
      set({ selectedSceneId: rest[Math.min(idx, rest.length - 1)]?.id ?? null });
    },
    moveScene(id, dir) {
      get().mutate((p) => {
        const i = p.scenes.findIndex((s) => s.id === id);
        const j = i + dir;
        if (i < 0 || j < 0 || j >= p.scenes.length) return;
        [p.scenes[i], p.scenes[j]] = [p.scenes[j], p.scenes[i]];
      });
    },

    updateCharacter(id, fn) {
      get().mutate((p) => {
        const c = p.characters.find((x) => x.id === id);
        if (c) fn(c);
      });
    },
    addCharacter() {
      const n = get().project?.characters.length ?? 0;
      const c = applyProfile(makeCharacter({ name: 'Personaje ' + (n + 1) }), defaultProfile(), n);
      get().mutate((p) => {
        p.characters.push(c);
      });
      return c.id;
    },
    deleteCharacter(id) {
      get().mutate((p) => {
        p.characters = p.characters.filter((c) => c.id !== id);
        for (const s of p.scenes) s.actors = s.actors.filter((a) => a.characterId !== id);
      });
    },
    updateSettings(fn) {
      get().mutate((p) => fn(p.settings));
    },

    async generateVoices(sceneIds) {
      const p = get().project;
      if (!p || get().voiceJob) return false;
      const list = (sceneIds ? p.scenes.filter((s) => sceneIds.includes(s.id)) : scenesNeedingVoice(p)).filter((s) => s.text.trim() && s.voice.source === 'tts');
      if (!list.length) return true;
      voiceCancel = false;
      set({ voiceJob: { done: 0, total: list.length, message: 'Preparando la voz…', frac: 0, load: null } });
      try {
        for (let i = 0; i < list.length; i++) {
          if (voiceCancel) break;
          const cur = get().project;
          if (!cur) break;
          const scene = cur.scenes.find((s) => s.id === list[i].id);
          if (!scene) continue;
          const voice = await generateSceneVoice(
            cur,
            scene,
            (message, frac) => set((st) => ({ voiceJob: st.voiceJob && { ...st.voiceJob, message: `Escena ${i + 1}/${list.length}: ${message.toLowerCase()}`, frac } })),
            (load) => set((st) => ({ voiceJob: st.voiceJob && { ...st.voiceJob, load } })),
          );
          if (voiceCancel) break;
          get().mutate((d) => {
            const s = d.scenes.find((x) => x.id === scene.id);
            if (s && s.text === scene.text) s.voice = voice;
          }, { history: false });
          set((st) => ({ voiceJob: st.voiceJob && { ...st.voiceJob, done: i + 1, load: null } }));
        }
        return !voiceCancel;
      } catch (e) {
        console.error(e);
        const msg = e instanceof Error ? e.message : String(e);
        get().toast(
          /fetch|network|HTTP|descargar/i.test(msg)
            ? 'No se pudo descargar la voz. Comprueba la conexión a internet (solo hace falta la primera vez).'
            : 'Error al generar la voz: ' + msg,
          'error',
        );
        return false;
      } finally {
        set({ voiceJob: null });
      }
    },
    cancelVoices() {
      voiceCancel = true;
    },

    toast(text, kind = 'info') {
      const id = ++toastSeq;
      set((s) => ({ toasts: [...s.toasts.slice(-3), { id, text, kind }] }));
      window.setTimeout(() => get().dismissToast(id), kind === 'error' ? 6500 : 3500);
    },
    dismissToast(id) {
      set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) }));
    },
  };
});

export const selectedScene = (s: StudioState) => s.project?.scenes.find((x) => x.id === s.selectedSceneId) ?? null;
