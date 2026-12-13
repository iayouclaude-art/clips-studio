// Planificador de cámara: decide los movimientos de cada escena a partir del texto de la narración.
// Nada es aleatorio: cada zoom o cambio de enfoque nace de una palabra concreta del texto
// y empieza justo cuando el narrador la dice.
import type { CameraKey, CameraMove, Expression, Project, ProjectSettings, Scene, ShotSize } from '../types';
import { estimateSpeech } from '../engine/timeline';
import { uid } from '../util/id';
import { EXPRESSIONS, bestRule, findStem, norm } from './lexicon';

/** Sorpresa: acercamiento rápido. */
export const SURPRISE = [
  'de repente', 'de pronto', 'sin previo aviso', 'en ese momento', 'en ese instante', 'de golpe', 'zas', 'boom',
  'no podia creer', 'no me lo podia creer', 'no se lo podia creer', 'boquiabiert', 'se quedo helad', 'me quede helad',
  'sorpr', 'increibl', 'exploto', 'estallo', 'aparecio', 'grito', 'grite',
];
/** Algo importante que se explica o se revela: zoom in suave. */
export const IMPORTANT = [
  'la verdad', 'el secreto', 'en realidad', 'resulta que', 'lo que no sabia', 'lo que nadie sabia', 'nadie sabia',
  'descubrio', 'descubri', 'se dio cuenta', 'me di cuenta', 'comprendio', 'comprendi', 'entendio que', 'entendi que',
  'la clave', 'lo importante', 'lo peor', 'lo mejor', 'lo mas raro', 'por eso', 'confeso', 'confese', 'revelo',
  'millones', 'mil euros', 'euros', 'dolares', 'herencia', 'loteria', 'premio', 'fortuna',
];
const STRONG: Expression[] = ['llorando', 'furioso', 'asustado', 'sorprendido', 'enamorado', 'risa'];

export interface PlanInput {
  /** Texto de la escena. */
  text: string;
  settings: ProjectSettings;
  shot: ShotSize;
  move: CameraMove;
  /** Personajes en escena, el principal primero. */
  actorIds: string[];
  /** Menciones de personajes en el texto normalizado (posición en caracteres). */
  mentions: { id: string; at: number }[];
  isLast: boolean;
  /** Nombres para explicar los movimientos en el editor. */
  names?: Map<string, string>;
  /** Cambios de plano cada ~2 s (ritmo de Shorts). Por defecto, sí. */
  pacing?: boolean;
}

/** Fracción de la narración (0..1) en la que se dice el carácter `at` del texto normalizado. */
function fracAt(n: string, at: number, settings: ProjectSettings): number {
  const total = estimateSpeech(n, settings);
  if (total <= 0 || at <= 0) return 0;
  return Math.min(0.95, estimateSpeech(n.slice(0, at), settings) / total);
}

function firstExclamation(text: string): number {
  const i = text.search(/[!¡]/);
  return i;
}

/** Crea la línea de tiempo de la cámara de una escena (hasta 3 movimientos con motivo y 3 cambios de plano, sin solaparse). */
export function planCameraKeys(inp: PlanInput): CameraKey[] {
  const n = norm(inp.text);
  if (!n.trim()) return [];
  const speech = Math.max(0.5, estimateSpeech(n, inp.settings));
  const main = inp.actorIds[0] ?? 'auto';
  const many = inp.actorIds.length > 1;
  // a quién mira la cámara en un momento del texto: al último personaje nombrado antes de esa palabra
  const subjectAt = (at: number): string => {
    if (!many) return 'auto';
    let id: string | null = null;
    for (const m of inp.mentions) if (m.at <= at && inp.actorIds.includes(m.id)) id = m.id;
    // si no se nombró a nadie antes, el primero que se nombra justo después ("la verdad es que Marta…")
    if (!id) id = [...inp.mentions].sort((a, b) => a.at - b.at).find((m) => m.at > at && m.at - at < 80 && inp.actorIds.includes(m.id))?.id ?? null;
    return id ?? main;
  };
  const cands: (Omit<CameraKey, 'id'> & { prio: number })[] = [];
  // Estos movimientos de escena ya son un golpe de cámara: no se suma otro zoom encima
  const busyMove = inp.move === 'zoom_rapido' || inp.move === 'vertigo' || inp.move === 'temblor';
  const zoomCap = inp.shot === 'detalle' ? 1.12 : inp.shot === 'primer_plano' ? 1.22 : 1.32;

  // 1) Sorpresa → acercamiento rápido al personaje principal
  let sAt = findStem(n, SURPRISE);
  const ex = firstExclamation(inp.text);
  if (sAt < 0 && ex > 0) {
    // la exclamación: el golpe llega al empezar la frase exclamativa
    const prev = Math.max(inp.text.lastIndexOf('.', ex), inp.text.lastIndexOf('¡', ex), inp.text.lastIndexOf('"', ex - 1), 0);
    sAt = prev;
  }
  if (sAt >= 0 && !busyMove) {
    cands.push({ at: fracAt(n, sAt, inp.settings), dur: 0.28, zoom: Math.min(zoomCap, 1.3), focus: subjectAt(sAt), ease: 'rapido', reason: 'Sorpresa', prio: 3 });
  }

  // 2) Algo importante → zoom in suave mientras se explica
  const iAt = findStem(n, IMPORTANT);
  if (iAt >= 0 && inp.move !== 'vertigo') {
    cands.push({ at: fracAt(n, iAt, inp.settings), dur: 1.5, zoom: Math.min(zoomCap, 1.18), focus: subjectAt(iAt), ease: 'suave', reason: 'Momento importante', prio: 2 });
  }

  // 3) Emoción fuerte → acercamiento suave a la cara
  const eHit = bestRule(n, EXPRESSIONS);
  if (eHit && STRONG.includes(eHit.value) && eHit.value !== 'sorprendido' && !busyMove) {
    cands.push({ at: fracAt(n, eHit.at, inp.settings), dur: 1.6, zoom: Math.min(zoomCap, 1.2), focus: subjectAt(eHit.at), ease: 'suave', reason: 'Emoción', prio: 1 });
  }

  // 4) Otro personaje entra en la narración → la cámara lo acompaña (paneo suave hacia él)
  if (many && inp.shot !== 'general') {
    const seen = new Set<string>();
    for (const m of [...inp.mentions].sort((a, b) => a.at - b.at)) {
      const first = !seen.has(m.id);
      seen.add(m.id);
      if (!first || m.id === main || !inp.actorIds.includes(m.id)) continue;
      const f = fracAt(n, m.at, inp.settings);
      if (f < 0.3) continue;
      cands.push({ at: f, dur: 0.9, zoom: NaN, focus: m.id, ease: 'suave', reason: 'Mira a ' + (inp.names?.get(m.id) ?? 'otro personaje'), prio: 0 });
      break;
    }
  }

  // 5) Final del vídeo → acercamiento lento si la escena no lo hace ya
  if (inp.isLast && inp.move !== 'acercar' && !busyMove) {
    cands.push({ at: 0.45, dur: 2.2, zoom: Math.min(zoomCap, 1.15), focus: 'auto', ease: 'suave', reason: 'Final', prio: 0 });
  }

  // Orden temporal, sin solaparse (si chocan, gana el más importante), máximo 3
  cands.sort((a, b) => a.at - b.at || b.prio - a.prio);
  const chosen: typeof cands = [];
  for (const c of cands) {
    const last = chosen[chosen.length - 1];
    if (last && c.at < last.at + last.dur / speech + 0.04) {
      if (c.prio > last.prio) chosen[chosen.length - 1] = c;
      continue;
    }
    chosen.push(c);
  }
  const main3 = chosen.slice(0, 3);

  // 6) Ritmo de Shorts: si pasan más de ~2 s sin que la cámara cambie, cambio de plano (corte seco)
  //    justo entre dos palabras, mejor tras una coma o un punto. Nunca encima de otro movimiento.
  const cuts: { t: number; at: number }[] = [];
  if (inp.pacing !== false && inp.move !== 'vertigo' && speech > 2.4) {
    const bounds: { t: number; at: number; strong: boolean }[] = [];
    let prevEnd = 0;
    for (const w of n.matchAll(/\S+/g)) {
      const at = w.index!;
      if (at > 0) bounds.push({ t: fracAt(n, at, inp.settings) * speech, at, strong: /[,.;:!?…»"]/.test(n.slice(Math.max(0, prevEnd - 1), at)) });
      prevEnd = at + w[0].length;
    }
    const busy = main3.map((c) => [c.at * speech - 0.5, c.at * speech + c.dur + 0.4] as [number, number]).sort((a, b) => a[0] - b[0]);
    const free: [number, number][] = [];
    let from = 0;
    for (const [a, b] of busy) {
      if (a > from) free.push([from, a]);
      from = Math.max(from, b);
    }
    free.push([from, speech]);
    const MAX_GAP = 2.2;
    const TARGET = 1.7;
    const MIN_SEP = 1.0;
    for (const [a, b] of free) {
      let cur = a;
      while (b - cur > MAX_GAP && cuts.length < 3) {
        const ideal = cur + TARGET;
        const ok = bounds.filter((x) => x.t >= cur + MIN_SEP && x.t <= b - MIN_SEP * 0.6);
        if (!ok.length) break;
        const near = (x: { t: number }) => Math.abs(x.t - ideal);
        const strong = ok.filter((x) => x.strong && near(x) < 0.6).sort((p, q) => near(p) - near(q))[0];
        const pick = strong ?? ok.sort((p, q) => near(p) - near(q))[0];
        cuts.push({ t: pick.t, at: pick.at });
        cur = pick.t;
      }
    }
  }

  const close = inp.shot === 'primer_plano' || inp.shot === 'detalle';
  const tight = inp.shot === 'general' ? 1.55 : 1.3;
  const items = [
    ...main3.map((c) => ({ c, cut: null as null | { at: number } })),
    ...cuts.map((x) => ({ c: { at: x.t / speech, dur: 0.1, zoom: NaN, focus: '', ease: 'corte' as const, reason: 'Cambio de plano', prio: -1 }, cut: { at: x.at } })),
  ].sort((p, q) => p.c.at - q.c.at);

  const keys: CameraKey[] = [];
  let level = 1; // zoom de los movimientos con motivo (no retrocede)
  let boost = 1; // encuadre del plano actual (cortes): más cerrado o más abierto
  let focus = 'auto';
  let cutN = 0;
  for (const { c, cut } of items) {
    if (cut) {
      cutN++;
      if (many) {
        // plano de los dos ↔ plano de uno (el que se nombra), o contraplano del otro
        if (focus === 'auto') {
          focus = subjectAt(cut.at);
          // plano de uno: lo bastante cerrado para que el de al lado salga entero del encuadre (no a medias)
          boost = close ? 1 : inp.shot === 'americano' ? 1.55 : tight;
        } else {
          const other = inp.actorIds.find((id) => id !== focus);
          if (cutN % 2 === 0 && other) focus = other;
          else {
            focus = 'auto';
            boost = close ? 0.85 : 1;
          }
        }
      } else boost = boost === 1 ? (close ? 0.8 : tight) : 1;
      const z = Math.min(1.6, Math.max(0.7, level * boost));
      keys.push({ id: uid('k'), at: Math.round(c.at * 1000) / 1000, dur: 0.1, zoom: Math.round(z * 100) / 100, focus, ease: 'corte', reason: c.reason });
      continue;
    }
    // los zooms no retroceden: una vez cerca, la cámara no se aleja sin motivo
    level = Number.isNaN(c.zoom) ? level : Math.max(level, c.zoom);
    // un cambio de enfoque a 'auto' tras enfocar a alguien devolvería la cámara: se mantiene el enfoque
    const f = c.focus === 'auto' && focus !== 'auto' ? focus : c.focus;
    const z = Math.min(1.6, level * boost);
    keys.push({ id: uid('k'), at: Math.round(c.at * 1000) / 1000, dur: c.dur, zoom: Math.round(z * 100) / 100, focus: f, ease: c.ease, reason: c.reason });
    focus = f;
  }
  return keys;
}

/** Recalcula los movimientos de cámara de una escena ya creada (botón del editor). */
export function autoCameraKeys(scene: Scene, project: Project, isLast: boolean): CameraKey[] {
  const n = norm(scene.text);
  const actorIds = scene.actors.map((a) => a.characterId);
  const names = new Map(project.characters.map((c) => [c.id, c.name]));
  const mentions: { id: string; at: number }[] = [];
  for (const id of actorIds) {
    const name = names.get(id);
    if (!name) continue;
    const at = findStem(n, [norm(name)]);
    if (at >= 0) mentions.push({ id, at });
  }
  // el personaje principal es el que habla; si no, el primero que se nombra
  const speaker = scene.actors.find((a) => a.speaking)?.characterId;
  const firstNamed = [...mentions].sort((a, b) => a.at - b.at)[0]?.id;
  const main = speaker ?? firstNamed ?? actorIds[0];
  const ordered = main ? [main, ...actorIds.filter((x) => x !== main)] : actorIds;
  return planCameraKeys({ text: scene.text, settings: project.settings, shot: scene.camera.shot, move: scene.camera.move, actorIds: ordered, mentions, isLast, names });
}
