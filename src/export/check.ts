// Revisión automática antes de exportar.
// 1) Revisión de datos (instantánea): escenas vacías, personajes que faltan o están duplicados,
//    medidas imposibles, cámara con valores fuera de rango… y lo corrige.
// 2) Prueba de render: dibuja cada escena en pequeño y comprueba que la imagen no sale vacía,
//    que los personajes se ven, que nadie queda cortado y que la cámara no da saltos bruscos.
import type { CameraKey, Project, Scene } from '../types';
import { ACTIONS, CAMERA_MOVES, EMOTES, EXPRESSIONS, SHOTS, TRANSITIONS } from '../data/options';
import { buildTimeline } from '../engine/timeline';
import { StudioRenderer, ensureFonts, type FrameInfo } from '../engine/renderer';
import { loadProjectImages } from '../engine/assets';
import { clamp } from '../util/math';
import { uid } from '../util/id';

export type IssueLevel = 'error' | 'aviso' | 'arreglado';

export interface CheckIssue {
  level: IssueLevel;
  /** Número de escena (1, 2, 3…) o null si afecta a todo el vídeo. */
  scene: number | null;
  msg: string;
}

export interface CheckReport {
  project: Project;
  issues: CheckIssue[];
  /** true si hay algún error que impide exportar. */
  blocking: boolean;
  /** true si se ha cambiado algo del proyecto. */
  changed: boolean;
}

const has = <T extends string>(opts: { value: T }[], v: unknown): v is T => opts.some((o) => o.value === v);
const num = (v: unknown, def: number, lo: number, hi: number) => (typeof v === 'number' && Number.isFinite(v) ? clamp(v, lo, hi) : def);
const sameNum = (a: number, b: number) => Math.abs(a - b) < 1e-9;

// ------------------------------------------------------------------ 1) revisión de datos
export function repairProject(src: Project): CheckReport {
  const p: Project = structuredClone(src);
  const issues: CheckIssue[] = [];
  const fixed = (scene: number | null, msg: string) => issues.push({ level: 'arreglado', scene, msg });
  const warn = (scene: number | null, msg: string) => issues.push({ level: 'aviso', scene, msg });
  const error = (scene: number | null, msg: string) => issues.push({ level: 'error', scene, msg });

  // Personajes: medidas posibles y nombres únicos (un mismo diseño por personaje en todo el vídeo)
  const names = new Map<string, number>();
  for (const c of p.characters) {
    const before = [c.height, c.headSize, c.build];
    c.height = num(c.height, 1, 0.6, 1.3);
    c.headSize = num(c.headSize, 1, 0.75, 1.35);
    c.build = num(c.build, 1, 0.6, 1.6);
    if (!sameNum(before[0], c.height) || !sameNum(before[1], c.headSize) || !sameNum(before[2], c.build)) fixed(null, `«${c.name}» tenía medidas fuera de rango (personaje deformado): se han corregido.`);
    if (!c.name?.trim()) {
      c.name = 'Personaje';
      fixed(null, 'Había un personaje sin nombre: se llama «Personaje».');
    }
    const key = c.name.trim().toLowerCase();
    const n = (names.get(key) ?? 0) + 1;
    names.set(key, n);
    if (n > 1) {
      const old = c.name;
      c.name = `${old} ${n}`;
      fixed(null, `Había dos personajes distintos llamados «${old}»: el segundo ahora es «${c.name}» para no confundirlos.`);
    }
  }
  const charIds = new Set(p.characters.map((c) => c.id));

  if (!p.scenes.length) error(null, 'El proyecto no tiene escenas.');

  const keep: Scene[] = [];
  p.scenes.forEach((sc, i) => {
    // los números de escena de los avisos son los del vídeo final (sin las escenas quitadas)
    const n = keep.length + 1;
    // Escena vacía: sin narración, sin personajes, sin rótulo y sin efectos → se quita
    if (!sc.text.trim() && !sc.actors.length && !sc.title?.text.trim() && !sc.vfx.length && !(sc.voice.source !== 'ninguna' && sc.voice.assetId)) {
      fixed(null, `La escena que iba en el puesto ${i + 1} estaba vacía (sin texto, personajes ni efectos): se ha quitado.`);
      return;
    }
    // Personajes que ya no existen
    const lost = sc.actors.filter((a) => !charIds.has(a.characterId)).length;
    if (lost) {
      sc.actors = sc.actors.filter((a) => charIds.has(a.characterId));
      fixed(n, `${lost} personaje(s) borrado(s) del reparto seguían en la escena: se han quitado.`);
    }
    // Personaje duplicado en la misma escena
    const seen = new Set<string>();
    const dups = sc.actors.filter((a) => (seen.has(a.characterId) ? true : (seen.add(a.characterId), false))).length;
    if (dups) {
      const s2 = new Set<string>();
      sc.actors = sc.actors.filter((a) => (s2.has(a.characterId) ? false : (s2.add(a.characterId), true)));
      fixed(n, 'Un personaje aparecía dos veces en la misma escena: se ha dejado uno.');
    }
    // Valores de cada actor
    for (const a of sc.actors) {
      const name = p.characters.find((c) => c.id === a.characterId)?.name ?? '?';
      const x0 = a.x;
      a.x = num(a.x, 0, -1.6, 1.6);
      if (a.moveToX !== null) a.moveToX = num(a.moveToX, a.x, -1.4, 1.4);
      a.depth = num(a.depth, 0.2, 0, 1);
      a.scale = num(a.scale, 1, 0.4, 2);
      if (a.facing !== 1 && a.facing !== -1) a.facing = 1;
      if (!has(EXPRESSIONS, a.expression)) a.expression = 'neutral';
      if (!has(ACTIONS, a.action)) a.action = 'quieto';
      if (!has(EMOTES, a.emote)) a.emote = 'ninguno';
      if (!sameNum(x0, a.x)) fixed(n, `«${name}» estaba fuera del escenario: se ha colocado dentro.`);
    }
    // Personajes encimados (mismo sitio y misma profundidad) → se reparten
    const xs = sc.actors.map((a) => a.moveToX ?? a.x);
    let overlap = false;
    for (let a = 0; a < xs.length; a++)
      for (let b = a + 1; b < xs.length; b++) if (Math.abs(xs[a] - xs[b]) < 0.22 && Math.abs(sc.actors[a].depth - sc.actors[b].depth) < 0.15) overlap = true;
    if (overlap) {
      const slots = sc.actors.length === 2 ? [-0.42, 0.42] : [-0.66, 0, 0.66];
      const order = sc.actors.map((a, k) => ({ a, k, x: a.moveToX ?? a.x })).sort((u, v) => u.x - v.x || u.k - v.k);
      order.forEach(({ a }, k) => {
        const target = slots[k] ?? 0;
        if (a.moveToX !== null) {
          const d = a.moveToX - a.x;
          a.moveToX = target;
          a.x = target - d;
        } else a.x = target;
        a.facing = target < 0 ? 1 : target > 0 ? -1 : a.facing;
      });
      fixed(n, 'Había personajes uno encima de otro: se han separado.');
    }
    if (sc.text.trim() && !sc.actors.length && sc.env.preset !== 'imagen') warn(n, 'La escena tiene narración pero ningún personaje (se verá solo el escenario).');

    // Cámara
    const cam = sc.camera;
    let camFix = false;
    if (!has(SHOTS, cam.shot)) ((cam.shot = 'medio'), (camFix = true));
    if (!has(CAMERA_MOVES, cam.move)) ((cam.move = 'acercar'), (camFix = true));
    const i0 = cam.intensity;
    cam.intensity = num(cam.intensity, 1, 0.3, 2);
    cam.dof = num(cam.dof, 0.25, 0, 1);
    if (!sameNum(i0, cam.intensity)) camFix = true;
    if (cam.focus !== 'auto' && !sc.actors.some((a) => a.characterId === cam.focus)) ((cam.focus = 'auto'), (camFix = true));
    if (camFix) fixed(n, 'La cámara tenía valores no válidos: se han corregido.');
    if (cam.keys?.length) {
      const r = repairKeys(cam.keys, sc);
      cam.keys = r.keys;
      for (const m of r.msgs) fixed(n, m);
    }

    // Transición, duración y sonidos
    if (!has(TRANSITIONS, sc.transition)) sc.transition = 'corte';
    if (sc.durationMode === 'manual' && !(sc.duration >= 0.6)) {
      sc.duration = 2;
      fixed(n, 'La duración manual era demasiado corta: ahora dura 2 s.');
    }
    sc.sfx = sc.sfx.filter((x) => Number.isFinite(x.at));
    keep.push(sc);
  });
  p.scenes = keep;

  // Duración total
  const tl = buildTimeline(p);
  if (tl.total > 180) warn(null, `El vídeo dura ${Math.round(tl.total)} s: YouTube solo acepta Shorts de hasta 3 minutos.`);
  tl.scenes.forEach((ts) => {
    const late = ts.scene.sfx.filter((x) => x.at > ts.dur + 0.05).length;
    if (late) warn(ts.index + 1, `${late} efecto(s) de sonido empiezan después de que acabe la escena y no se oirán.`);
  });

  const changed = issues.some((x) => x.level === 'arreglado');
  return { project: changed ? p : src, issues, blocking: issues.some((x) => x.level === 'error'), changed };
}

/** Movimientos de cámara: dentro de rango, en orden, sin solaparse y sin saltos imposibles. */
function repairKeys(keys: CameraKey[], sc: Scene): { keys: CameraKey[]; msgs: string[] } {
  const msgs: string[] = [];
  let bad = false;
  const out = keys
    .filter((k) => k && typeof k === 'object')
    .map((k) => {
      const c = { ...k };
      c.id = c.id || uid('k');
      const before = JSON.stringify([c.at, c.dur, c.zoom]);
      c.at = num(c.at, 0, 0, 0.98);
      c.dur = num(c.dur, 1, 0.1, 6);
      c.zoom = num(c.zoom, 1, 0.6, 2.2);
      if (c.ease !== 'suave' && c.ease !== 'rapido' && c.ease !== 'lineal' && c.ease !== 'corte') c.ease = 'suave';
      if (c.focus !== 'auto' && !sc.actors.some((a) => a.characterId === c.focus)) {
        c.focus = 'auto';
        bad = true;
      }
      if (JSON.stringify([c.at, c.dur, c.zoom]) !== before) bad = true;
      return c;
    })
    .sort((a, b) => a.at - b.at);
  if (bad) msgs.push('Algún movimiento de cámara tenía valores imposibles o enfocaba a alguien que no está: se ha corregido.');
  if (out.length > 6) {
    out.length = 6;
    msgs.push('Demasiados movimientos de cámara seguidos: se han dejado 6.');
  }
  // un zoom muy grande en muy poco tiempo sin ser un "golpe de zoom" es un salto: se suaviza
  let prevZoom = 1;
  let smooth = false;
  for (const k of out) {
    const speed = Math.abs(k.zoom - prevZoom) / k.dur;
    const limit = k.ease === 'rapido' ? 4 : 1.2;
    // un corte de plano es instantáneo a propósito
    if (k.ease !== 'corte' && speed > limit) {
      k.dur = Math.min(6, Math.abs(k.zoom - prevZoom) / limit);
      smooth = true;
    }
    prevZoom = k.zoom;
  }
  if (smooth) msgs.push('Había un zoom demasiado brusco: se ha alargado para que sea suave.');
  return { keys: out, msgs };
}

// ------------------------------------------------------------------ 2) prueba de render
export interface RenderCheckProgress {
  frac: number;
  message: string;
}

/** Fotograma en blanco/negro/plano: casi sin variación de color. */
let probe: HTMLCanvasElement | null = null;
function blankStats(c: HTMLCanvasElement): { flat: boolean; mean: number } {
  // copia pequeña en un lienzo propio (leer píxeles del lienzo de render es lento)
  probe ??= document.createElement('canvas');
  probe.width = 90;
  probe.height = 160;
  const g = probe.getContext('2d', { willReadFrequently: true })!;
  g.drawImage(c, 0, 0, probe.width, probe.height);
  const { data } = g.getImageData(0, 0, probe.width, probe.height);
  let s = 0;
  let s2 = 0;
  let n = 0;
  for (let i = 0; i < data.length; i += 8) {
    const l = data[i] * 0.299 + data[i + 1] * 0.587 + data[i + 2] * 0.114;
    s += l;
    s2 += l * l;
    n++;
  }
  const mean = s / n;
  const sd = Math.sqrt(Math.max(0, s2 / n - mean * mean));
  return { flat: sd < 3, mean };
}

const visibleHead = (a: FrameInfo['actors'][number]) => !a.behind && a.alpha > 0.5 && Math.abs(a.headX) < 0.98 && a.headY > -1 && a.headY < 1.02;
const straddles = (a: FrameInfo['actors'][number]) => !a.behind && a.alpha > 0.5 && ((a.L < -1.02 && a.R > -0.9) || (a.R > 1.02 && a.L < 0.9));

/**
 * Dibuja cada escena (en pequeño) y comprueba imagen, personajes y cámara.
 * Devuelve el proyecto con los arreglos que se pueden hacer solos.
 */
export async function renderCheck(src: Project, onProgress?: (p: RenderCheckProgress) => void, signal?: AbortSignal): Promise<CheckReport> {
  const p: Project = structuredClone(src);
  const issues: CheckIssue[] = [];
  let changed = false;
  const W = 180;
  const H = 320;
  await ensureFonts();
  const images = await loadProjectImages(p).catch(() => new Map());
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  let r: StudioRenderer | null = null;
  try {
    r = new StudioRenderer(canvas, { quality: 0, renderScale: 1 });
  } catch (e) {
    issues.push({ level: 'aviso', scene: null, msg: 'No se pudo hacer la prueba de imagen en este dispositivo (WebGL no disponible): se exportará sin ella.' });
    return { project: src, issues, blocking: false, changed: false };
  }
  try {
    const analyse = (sceneIdx: number) => {
      r!.setProject(p, { images });
      const tl = buildTimeline(p);
      const ts = tl.scenes[sceneIdx];
      const sc = ts.scene;
      const res = { error: null as string | null, flat: 0, frames: 0, noneVisible: 0, focusLost: 0, cut: 0, steady: 0, jumps: [] as number[] };
      // a) render de 3 fotogramas
      for (const f of [0.2, 0.5, 0.85]) {
        try {
          r!.renderFrame(ts.start + Math.min(ts.dur - 0.02, ts.dur * f), { subtitles: false });
          res.frames++;
          if (blankStats(canvas).flat) res.flat++;
        } catch (e) {
          res.error = e instanceof Error ? e.message : String(e);
        }
      }
      // b) recorrido de la cámara (12 muestras por segundo)
      const step = 1 / 12;
      const keys = sc.camera.keys ?? [];
      const len = ts.speechEnd - ts.speechStart;
      const fastAt = (lt: number) =>
        (sc.camera.move === 'zoom_rapido' && lt < 0.5) ||
        sc.camera.move === 'temblor' ||
        sc.vfx.some((v) => v === 'temblor' || v === 'impacto') ||
        keys.some((k) => (k.ease === 'rapido' || k.ease === 'corte') && lt >= ts.speechStart + k.at * len - 0.05 && lt <= ts.speechStart + k.at * len + k.dur + 0.1);
      const blending = (lt: number) => keys.some((k) => k.focus !== 'auto' && lt >= ts.speechStart + k.at * len - 0.05 && lt <= ts.speechStart + k.at * len + k.dur + 0.05);
      // momento en que han terminado las entradas de personajes (antes es normal que no se vean)
      const enterEnd = Math.max(
        0.5,
        ...sc.actors.map((a) => {
          if (a.enter === 'izquierda' || a.enter === 'derecha') return (2.9 + Math.abs(a.moveToX ?? a.x)) / (a.action === 'correr' ? 2.8 : 1.15) + 0.15;
          if (a.enter === 'arriba') return 0.7;
          if (a.enter === 'pop') return 0.45;
          return 0;
        }),
      );
      let prev: FrameInfo | null = null;
      for (let lt = 0.02; lt < ts.dur - 0.02; lt += step) {
        const info = r!.inspect(ts.start + lt);
        if (!info) continue;
        if (!info.finite) {
          res.error = 'la cámara calculó una posición imposible';
          break;
        }
        const enterDone = lt > enterEnd; // las entradas (andando, desde arriba…) ya han terminado
        // durante un paneo de un personaje a otro es normal que estén a medias: no se cuenta
        if (sc.actors.length && enterDone && !blending(lt)) {
          const vis = info.actors.filter(visibleHead);
          if (!vis.length) res.noneVisible++;
          const foc = info.actors.filter((a) => a.focused);
          if (foc.length && !foc.some(visibleHead)) res.focusLost++;
          res.steady++;
          if (info.actors.some((a) => !a.focused && straddles(a))) res.cut++;
        }
        if (prev) {
          const dist = info.pos.distanceTo(info.target);
          const visH = 2 * dist * Math.tan(((info.fov * Math.PI) / 180) / 2);
          const move = (info.target.distanceTo(prev.target) + info.pos.distanceTo(prev.pos)) / Math.max(0.2, visH);
          if (move > 0.5 && !fastAt(lt)) res.jumps.push(lt);
        }
        prev = info;
      }
      return res;
    };

    for (let i = 0; i < p.scenes.length; i++) {
      if (signal?.aborted) throw Object.assign(new Error('Revisión cancelada'), { name: 'AbortError' });
      onProgress?.({ frac: i / p.scenes.length, message: `Revisando escena ${i + 1} de ${p.scenes.length}…` });
      await new Promise((res) => setTimeout(res, 0));
      const n = i + 1;
      let res = analyse(i);
      const sc = p.scenes[i];

      if (res.error) {
        issues.push({ level: 'error', scene: n, msg: `Error al dibujar la escena: ${res.error}.` });
        continue;
      }
      if (res.frames && res.flat === res.frames) issues.push({ level: 'error', scene: n, msg: 'La imagen sale vacía (todo de un color). Revisa el escenario o la imagen de fondo.' });

      // Personajes fuera de plano: se vuelve a un encuadre que los incluya
      if (res.noneVisible > 2 || res.focusLost > 2) {
        sc.camera.focus = 'auto';
        if (sc.camera.shot === 'detalle' || sc.camera.shot === 'primer_plano') sc.camera.shot = 'medio';
        if (sc.camera.keys) sc.camera.keys = sc.camera.keys.map((k) => ({ ...k, focus: 'auto', zoom: Math.min(k.zoom, 1.2) }));
        changed = true;
        res = analyse(i);
        if (res.noneVisible > 2) issues.push({ level: 'aviso', scene: n, msg: 'Los personajes casi no se ven en la escena (revisa su posición).' });
        else issues.push({ level: 'arreglado', scene: n, msg: 'La cámara dejaba al personaje principal fuera de plano: se ha abierto el encuadre.' });
      }
      // Personajes cortados por el borde (fuera de los paneos)
      if (res.steady > 0 && res.cut / res.steady > 0.3 && sc.camera.shot !== 'general') {
        const wasClose = sc.camera.shot === 'primer_plano' || sc.camera.shot === 'detalle';
        sc.camera.focus = 'auto';
        if (sc.camera.keys) sc.camera.keys = sc.camera.keys.map((k) => ({ ...k, focus: 'auto' }));
        if (!wasClose && sc.camera.shot === 'medio') sc.camera.shot = 'americano';
        changed = true;
        const again = analyse(i);
        if (again.steady > 0 && again.cut / again.steady > 0.3) issues.push({ level: 'aviso', scene: n, msg: 'Un personaje queda cortado por el borde de la imagen. Prueba otro plano o sepáralos.' });
        else issues.push({ level: 'arreglado', scene: n, msg: 'Un personaje quedaba cortado por el borde: se ha ajustado el encuadre.' });
        res = again;
      }
      // Saltos bruscos de cámara: se suavizan los movimientos activos en ese momento
      if (res.jumps.length) {
        const ts = buildTimeline(p).scenes[i];
        const len = ts.speechEnd - ts.speechStart;
        let touched = false;
        for (const k of sc.camera.keys ?? []) {
          const s = ts.speechStart + k.at * len;
          if (res.jumps.some((t) => t >= s - 0.1 && t <= s + k.dur + 0.1)) {
            k.ease = 'suave';
            k.dur = Math.max(k.dur, 0.8);
            touched = true;
          }
        }
        if (!touched) sc.camera.intensity = Math.max(0.3, sc.camera.intensity * 0.6);
        changed = true;
        const again = analyse(i);
        if (again.jumps.length) issues.push({ level: 'aviso', scene: n, msg: `La cámara da un salto brusco hacia el segundo ${again.jumps[0].toFixed(1)}.` });
        else issues.push({ level: 'arreglado', scene: n, msg: 'La cámara daba un salto brusco: se ha suavizado el movimiento.' });
      }
    }
    onProgress?.({ frac: 1, message: 'Revisión terminada' });
  } finally {
    r.dispose();
  }
  return { project: changed ? p : src, issues, blocking: issues.some((x) => x.level === 'error'), changed };
}

/** Revisión completa: datos + prueba de render. */
export async function checkBeforeExport(p: Project, onProgress?: (p: RenderCheckProgress) => void, signal?: AbortSignal): Promise<CheckReport> {
  const a = repairProject(p);
  if (!a.project.scenes.length) return a;
  const b = await renderCheck(a.project, onProgress, signal);
  return { project: b.project, issues: [...a.issues, ...b.issues], blocking: a.blocking || b.blocking, changed: a.changed || b.changed };
}
