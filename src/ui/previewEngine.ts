// Motor de vista previa compartido: un único renderizador WebGL para el reproductor y las
// miniaturas (los móviles limitan el número de contextos WebGL).
import type { Project, Scene } from '../types';
import { StudioRenderer, ensureFonts, type Envelope } from '../engine/renderer';
import { loadProjectImages } from '../engine/assets';
import { loadVoices } from '../audio/soundtrack';
import { hashString } from '../util/id';

const PREVIEW_W = 540;
const PREVIEW_H = 960;

type ThumbJob = { key: string; sceneId: string; cb: (url: string) => void };

class PreviewEngine {
  canvas: HTMLCanvasElement;
  private r: StudioRenderer | null = null;
  private project: Project | null = null;
  private envelopes = new Map<string, Envelope>();
  private images = new Map<string, ImageBitmap>();
  time = 0;
  playing = false;
  private thumbCache = new Map<string, string>();
  private queue: ThumbJob[] = [];
  private working = false;
  private assetsVersion = 0;
  private listeners = new Set<() => void>();
  private fontsReady = false;

  constructor() {
    this.canvas = document.createElement('canvas');
    this.canvas.width = PREVIEW_W;
    this.canvas.height = PREVIEW_H;
    this.canvas.className = 'preview-canvas';
    ensureFonts().then(() => {
      this.fontsReady = true;
      this.draw();
    });
  }

  get renderer(): StudioRenderer {
    if (!this.r) {
      const q = this.project?.settings.quality;
      this.r = new StudioRenderer(this.canvas, { quality: q === 'rapida' ? 0 : 1, renderScale: 1 });
    }
    return this.r;
  }

  get total() {
    return this.r?.timeline.total ?? 0;
  }

  onChange(fn: () => void) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  setProject(p: Project) {
    const prev = this.project;
    this.project = p;
    if (prev && prev.settings.quality !== p.settings.quality && this.r) {
      this.r.dispose();
      this.r = null;
    }
    this.renderer.setProject(p, { images: this.images, envelopes: this.envelopes });
    this.refreshAssets(p);
    this.draw();
  }

  /** Carga en segundo plano voces (lip-sync) e imágenes de fondo. */
  private async refreshAssets(p: Project) {
    const v = ++this.assetsVersion;
    try {
      const [{ envelopes }, images] = await Promise.all([loadVoices(p), loadProjectImages(p)]);
      if (v !== this.assetsVersion || this.project !== p) return;
      const imgChanged = [...images.keys()].some((k) => !this.images.has(k));
      this.envelopes = envelopes;
      this.images = images;
      this.renderer.setProject(p, { images, envelopes });
      if (imgChanged) for (const id of images.keys()) this.renderer.invalidateSetsUsingImage(id);
      if (imgChanged) this.thumbCache.clear();
      this.draw();
    } catch (e) {
      console.warn(e);
    }
  }

  setEnvelopes(env: Map<string, Envelope>) {
    this.envelopes = env;
    if (this.project) this.renderer.setProject(this.project, { images: this.images, envelopes: env });
  }

  seek(t: number) {
    this.time = Math.max(0, Math.min(t, Math.max(0, this.total - 0.01)));
    this.draw();
    this.emit();
  }

  draw() {
    if (!this.project) return;
    try {
      this.renderer.renderFrame(this.time, { subtitles: true });
    } catch (e) {
      console.error('Error al dibujar la vista previa', e);
    }
    void this.fontsReady;
  }

  emit() {
    for (const l of this.listeners) l();
  }

  // ------------------------------------------------------------ miniaturas
  thumbKey(scene: Scene, p: Project): string {
    const chars = scene.actors.map((a) => p.characters.find((c) => c.id === a.characterId));
    return hashString(JSON.stringify([scene.env, scene.camera, scene.actors, scene.vfx, chars, p.settings.look, p.settings.quality, scene.transition]));
  }

  cachedThumb(key: string) {
    return this.thumbCache.get(key);
  }

  requestThumb(sceneId: string, key: string, cb: (url: string) => void) {
    const hit = this.thumbCache.get(key);
    if (hit) return cb(hit);
    this.queue = this.queue.filter((j) => j.sceneId !== sceneId);
    this.queue.push({ key, sceneId, cb });
    this.pump();
  }

  private pump() {
    if (this.working) return;
    this.working = true;
    const step = () => {
      if (!this.queue.length || !this.project) {
        this.working = false;
        return;
      }
      if (this.playing) {
        setTimeout(step, 400);
        return;
      }
      const job = this.queue.shift()!;
      const idx = this.project.scenes.findIndex((s) => s.id === job.sceneId);
      if (idx >= 0) {
        const c = document.createElement('canvas');
        c.width = 108;
        c.height = 192;
        try {
          this.renderer.renderThumb(idx, c, 0.6);
          const url = c.toDataURL('image/jpeg', 0.72);
          this.thumbCache.set(job.key, url);
          if (this.thumbCache.size > 300) this.thumbCache.delete(this.thumbCache.keys().next().value as string);
          job.cb(url);
        } catch (e) {
          console.warn(e);
        }
        // Restaura el fotograma del reproductor
        this.draw();
      }
      setTimeout(step, 30);
    };
    setTimeout(step, 60);
  }
}

let engine: PreviewEngine | null = null;
export function previewEngine(): PreviewEngine {
  if (!engine) engine = new PreviewEngine();
  return engine;
}
