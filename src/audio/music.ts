// Generador de música procedural (libre de derechos): cada estilo compone progresiones,
// bajos, arpegios, pads y percusión sintetizados con Web Audio en un OfflineAudioContext.
import type { Mood, MusicStyle, Project } from '../types';
import type { Timeline } from '../engine/timeline';
import { rng } from '../util/math';
import { hashString } from '../util/id';

export type GenStyle = Exclude<MusicStyle, 'ninguna' | 'auto' | 'personalizada'>;

export interface MusicSegment {
  style: GenStyle;
  start: number;
  end: number;
}

type Ctx = BaseAudioContext;
type Rand = () => number;

export const MOOD_STYLE: Record<Mood, GenStyle> = {
  neutral: 'suspense',
  alegre: 'alegre',
  triste: 'emotiva',
  tension: 'suspense',
  miedo: 'terror',
  accion: 'accion',
  misterio: 'misterio',
  comico: 'comedia',
  epico: 'epica',
  romantico: 'emotiva',
};

/** Decide qué música suena en cada tramo del vídeo. */
export function musicPlan(p: Project, tl: Timeline): MusicSegment[] {
  const st = p.settings.music.style;
  if (st === 'ninguna' || st === 'personalizada') return [];
  if (st !== 'auto') return [{ style: st, start: 0, end: tl.total }];
  let segs: MusicSegment[] = [];
  for (const ts of tl.scenes) {
    const style = MOOD_STYLE[ts.scene.mood] ?? 'suspense';
    const last = segs[segs.length - 1];
    if (last && last.style === style) last.end = ts.start + ts.dur;
    else segs.push({ style, start: ts.start, end: ts.start + ts.dur });
  }
  // Fusiona tramos demasiado cortos para que la música respire
  const minLen = Math.min(7, tl.total / 3);
  let changed = true;
  while (changed && segs.length > 1) {
    changed = false;
    for (let i = 0; i < segs.length; i++) {
      const s = segs[i];
      if (s.end - s.start >= minLen) continue;
      const prev = segs[i - 1];
      const next = segs[i + 1];
      const target = prev && (!next || prev.end - prev.start >= next.end - next.start) ? prev : next;
      if (target === prev) prev.end = s.end;
      else next.start = s.start;
      segs.splice(i, 1);
      changed = true;
      break;
    }
    // Une vecinos iguales
    segs = segs.filter((s, i) => {
      const prev = segs[i - 1];
      if (prev && prev.style === s.style) {
        prev.end = s.end;
        return false;
      }
      return true;
    });
  }
  while (segs.length > 4) {
    let k = 0;
    for (let i = 1; i < segs.length; i++) if (segs[i].end - segs[i].start < segs[k].end - segs[k].start) k = i;
    const s = segs[k];
    if (k > 0) segs[k - 1].end = s.end;
    else segs[1].start = s.start;
    segs.splice(k, 1);
  }
  if (segs.length) {
    segs[0].start = 0;
    segs[segs.length - 1].end = tl.total;
  }
  return segs;
}

export function musicHash(p: Project, segs: MusicSegment[], total: number) {
  return hashString(JSON.stringify(segs.map((s) => [s.style, s.start.toFixed(2), s.end.toFixed(2)])) + '|' + total.toFixed(2) + '|' + p.id + '|m3');
}

// ---------------------------------------------------------------- teoría musical
const mtof = (m: number) => 440 * Math.pow(2, (m - 69) / 12);
const SCALES = {
  major: [0, 2, 4, 5, 7, 9, 11],
  minor: [0, 2, 3, 5, 7, 8, 10],
  harmonic: [0, 2, 3, 5, 7, 8, 11],
  phrygian: [0, 1, 3, 5, 7, 8, 10],
};
type ScaleName = keyof typeof SCALES;
function degree(root: number, scale: ScaleName, d: number): number {
  const s = SCALES[scale];
  const oct = Math.floor(d / 7);
  const i = ((d % 7) + 7) % 7;
  return root + s[i] + 12 * oct;
}
function chord(root: number, scale: ScaleName, d: number, size = 3): number[] {
  return Array.from({ length: size }, (_, k) => degree(root, scale, d + k * 2));
}

// ---------------------------------------------------------------- motor DSP
// Síntesis directa en JavaScript (mucho más rápida que miles de nodos Web Audio en móviles).

const NOISE_LEN = 1 << 17;
let NOISE: Record<'white' | 'pink' | 'brown', Float32Array> | null = null;
function noiseTables() {
  if (NOISE) return NOISE;
  const r = rng(777);
  const white = new Float32Array(NOISE_LEN);
  const pink = new Float32Array(NOISE_LEN);
  const brown = new Float32Array(NOISE_LEN);
  let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0, last = 0;
  for (let i = 0; i < NOISE_LEN; i++) {
    const w = r() * 2 - 1;
    white[i] = w;
    b0 = 0.99886 * b0 + w * 0.0555179;
    b1 = 0.99332 * b1 + w * 0.0750759;
    b2 = 0.969 * b2 + w * 0.153852;
    b3 = 0.8665 * b3 + w * 0.3104856;
    b4 = 0.55 * b4 + w * 0.5329522;
    b5 = -0.7616 * b5 - w * 0.016898;
    pink[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.11;
    b6 = w * 0.115926;
    last = (last + 0.02 * w) / 1.02;
    brown[i] = last * 3.5;
  }
  NOISE = { white, pink, brown };
  return NOISE;
}

class Track {
  L: Float32Array;
  R: Float32Array;
  WL: Float32Array;
  WR: Float32Array;
  constructor(public sr: number, public t0: number, public len: number) {
    this.L = new Float32Array(len);
    this.R = new Float32Array(len);
    this.WL = new Float32Array(len);
    this.WR = new Float32Array(len);
  }
}

interface Bus {
  g: number;
  wet: number;
  pan: number;
}

interface M {
  tr: Track;
  r: Rand;
}

type Wave = 'sine' | 'saw' | 'square' | 'tri';
interface OscSpec {
  type: Wave;
  f: number;
  f2?: number; // frecuencia final (glissando exponencial)
  glide?: number;
  det?: number; // centésimas
  g: number;
}
interface NoteSpec {
  t: number;
  len: number;
  oscs?: OscSpec[];
  fm?: { ratio: number; i0: number; i1: number; time: number };
  noise?: { color: 'white' | 'pink' | 'brown'; g: number };
  filter?: { type: 'lp' | 'hp' | 'bp'; f: number; f2?: number; ft?: number; fa?: number; fat?: number; q: number; lfo?: { rate: number; depth: number } };
  env: { a: number; d?: number; hold?: number; r?: number; s?: number };
  gain: number;
  vib?: { rate: number; depth: number };
}

function blep(t: number, dt: number) {
  if (t < dt) {
    t /= dt;
    return t + t - t * t - 1;
  }
  if (t > 1 - dt) {
    t = (t - 1) / dt;
    return t * t + t + t + 1;
  }
  return 0;
}

const TWO_PI = Math.PI * 2;
const SIN_N = 4096;
const SIN = new Float32Array(SIN_N + 1);
for (let i = 0; i <= SIN_N; i++) SIN[i] = Math.sin((i / SIN_N) * TWO_PI);
/** Seno por tabla: x en ciclos (cualquier valor real). */
function fsin(x: number) {
  x -= Math.floor(x);
  const f = x * SIN_N;
  const i = f | 0;
  const t = f - i;
  return SIN[i] + (SIN[i + 1] - SIN[i]) * t;
}
const LN_SILENCE = Math.log(1e-4);

function play(m: M, b: Bus, n: NoteSpec) {
  const tr = m.tr;
  const sr = tr.sr;
  const i0 = Math.round((n.t - tr.t0) * sr);
  const total = Math.ceil(n.len * sr);
  if (i0 >= tr.len || i0 + total <= 0) return;
  const gain = n.gain * b.g;
  const pl = Math.cos(((b.pan + 1) * Math.PI) / 4);
  const pr = Math.sin(((b.pan + 1) * Math.PI) / 4);
  const wet = b.wet;
  const oscs = n.oscs || [];
  const ph = new Float64Array(oscs.length);
  let fmPh = 0;
  const noiseTab = n.noise ? noiseTables()[n.noise.color] : null;
  let nIdx = Math.floor(m.r() * NOISE_LEN);
  // filtro biquad
  const F = n.filter;
  let b0 = 1, b1 = 0, b2 = 0, a1 = 0, a2 = 0, x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  const setF = (f: number) => {
    f = Math.min(sr * 0.45, Math.max(20, f));
    const w0 = (TWO_PI * f) / sr;
    const c = Math.cos(w0);
    const al = Math.sin(w0) / (2 * F!.q);
    const a0 = 1 + al;
    if (F!.type === 'lp') {
      b0 = (1 - c) / 2 / a0;
      b1 = (1 - c) / a0;
      b2 = b0;
    } else if (F!.type === 'hp') {
      b0 = (1 + c) / 2 / a0;
      b1 = -(1 + c) / a0;
      b2 = b0;
    } else {
      b0 = al / a0;
      b1 = 0;
      b2 = -al / a0;
    }
    a1 = (-2 * c) / a0;
    a2 = (1 - al) / a0;
  };
  const filterFreq = (t: number) => {
    const f = F!;
    let v: number;
    if (f.fa != null && t < (f.fat ?? 0.04)) v = f.fa + (f.f - f.fa) * (t / (f.fat ?? 0.04));
    else if (f.f2 != null) {
      const tt = t - (f.fa != null ? f.fat ?? 0.04 : 0);
      const k = Math.min(1, Math.max(0, tt / (f.ft ?? n.len)));
      v = f.f * Math.pow(f.f2 / f.f, k);
    } else v = f.f;
    if (f.lfo) v += Math.sin(TWO_PI * f.lfo.rate * (n.t + t)) * f.lfo.depth;
    return v;
  };
  const modF = !!F && (F.f2 != null || F.fa != null || !!F.lfo);
  if (F) setF(filterFreq(0));
  const e = n.env;
  const a = Math.max(1e-4, e.a);
  const from = Math.max(0, -i0);
  const to = Math.min(total, tr.len - i0);
  const fmk = n.fm;
  // Precálculos para que el bucle interno sea barato
  const nO = oscs.length;
  const baseF = new Float64Array(nO);
  const glideK = new Float64Array(nO); // factor multiplicativo por muestra
  const glideN = new Float64Array(nO); // muestras de glissando
  for (let k = 0; k < nO; k++) {
    const o = oscs[k];
    baseF[k] = o.f * (o.det ? Math.pow(2, o.det / 1200) : 1);
    if (o.f2) {
      const gs = Math.max(1, (o.glide ?? n.len) * sr);
      glideN[k] = gs;
      glideK[k] = Math.pow(o.f2 / o.f, 1 / gs);
    }
  }
  const curF = Float64Array.from(baseF);
  const decayK = Math.exp(LN_SILENCE / ((e.d ?? 0.3) * sr));
  let envExp = 1;
  const hold = e.hold;
  const sus = e.s ?? 1;
  const rel = e.r ?? 0.05;
  let fmIdx = fmk ? fmk.i0 : 0;
  const fmK = fmk ? Math.pow(fmk.i1 / fmk.i0, 1 / Math.max(1, fmk.time * sr)) : 1;
  const fmN = fmk ? fmk.time * sr : 0;
  const vibW = n.vib ? (TWO_PI * n.vib.rate) / sr : 0;
  const vibD = n.vib ? n.vib.depth : 0;
  const noiseG = n.noise ? n.noise.g : 0;
  // Avance hasta "from" si la nota empieza antes del tramo
  for (let k = 0; k < nO; k++) if (glideN[k] && from) curF[k] = baseF[k] * Math.pow(glideK[k], Math.min(from, glideN[k]));
  if (from) envExp = from / sr > a ? Math.pow(decayK, from - a * sr) : 1;
  const aS = a * sr;
  for (let i = from; i < to; i++) {
    // envolvente
    let env: number;
    if (i < aS) env = i / aS;
    else if (hold != null) {
      const t = i / sr;
      if (t < hold) env = sus;
      else if (t < hold + rel) env = sus * (1 - (t - hold) / rel);
      else break;
    } else {
      env = envExp;
      envExp *= decayK;
      if (env < 1e-5) break;
    }
    let x = 0;
    const vib = vibW ? 1 + fsin((vibW * i) / TWO_PI) * vibD : 1;
    for (let k = 0; k < nO; k++) {
      const o = oscs[k];
      const f = curF[k] * vib;
      if (glideN[k] && i < glideN[k]) curF[k] *= glideK[k];
      const dt = f / sr;
      let p = ph[k];
      let y: number;
      const type = o.type;
      if (type === 'sine') {
        let pm = 0;
        if (fmk && k === 0) {
          pm = fsin(fmPh) * fmIdx;
          if (i < fmN) fmIdx *= fmK;
          fmPh += dt * fmk.ratio;
          if (fmPh >= 1) fmPh -= Math.floor(fmPh);
        }
        y = fsin(p + pm / TWO_PI);
      } else if (type === 'saw') y = 2 * p - 1 - blep(p, dt);
      else if (type === 'square') {
        const q = p + 0.5;
        y = (p < 0.5 ? 1 : -1) + blep(p, dt) - blep(q >= 1 ? q - 1 : q, dt);
      } else y = 4 * Math.abs(p - 0.5) - 1;
      x += y * o.g;
      p += dt;
      if (p >= 1) p -= 1;
      ph[k] = p;
    }
    if (noiseTab) {
      x += noiseTab[nIdx] * noiseG;
      nIdx = (nIdx + 1) & (NOISE_LEN - 1);
    }
    if (F) {
      if (modF && (i & 31) === 0) setF(filterFreq(i / sr));
      const y = b0 * x + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2;
      x2 = x1;
      x1 = x;
      y2 = y1;
      y1 = y;
      x = y;
    }
    const v = x * env * gain;
    const j = i0 + i;
    tr.L[j] += v * pl;
    tr.R[j] += v * pr;
    if (wet) {
      tr.WL[j] += v * pl * wet;
      tr.WR[j] += v * pr * wet;
    }
  }
}

function bus(_m: M, vol: number, wet = 0.2, pan = 0): Bus {
  return { g: vol, wet, pan };
}

// Instrumentos
const I = {
  piano(m: M, b: Bus, t: number, n: number, v: number, dur = 1.6) {
    const f = mtof(n);
    for (const [k, a, dd] of [[1, 1, dur], [2, 0.42, dur * 0.6], [3, 0.18, dur * 0.4], [4.02, 0.08, dur * 0.25]] as const)
      play(m, b, { t, len: dd + 0.01, oscs: [{ type: 'sine', f: f * k, g: a }], env: { a: 0.004, d: dd }, gain: v });
  },
  epiano(m: M, b: Bus, t: number, n: number, v: number, dur = 1.4) {
    const f = mtof(n);
    play(m, b, { t, len: dur, oscs: [{ type: 'sine', f, g: 1 }, { type: 'sine', f: f * 2, g: 0.2 }], fm: { ratio: 1, i0: 1.6, i1: 0.05, time: 0.4 }, env: { a: 0.006, d: dur }, gain: v });
  },
  pad(m: M, b: Bus, t: number, notes: number[], dur: number, v: number, cutoff = 1200, att = 0.6) {
    for (const n of notes)
      play(m, b, {
        t,
        len: dur + 0.5,
        oscs: [{ type: 'saw', f: mtof(n), det: -7, g: 0.5 }, { type: 'saw', f: mtof(n), det: 7, g: 0.5 }],
        filter: { type: 'lp', f: cutoff, q: 0.7 },
        env: { a: att, hold: Math.max(att, dur - 0.3), r: 0.8 },
        gain: v * 0.55,
      });
  },
  pluck(m: M, b: Bus, t: number, n: number, v: number, decay = 0.35, bright = 3200) {
    play(m, b, {
      t,
      len: decay + 0.02,
      oscs: [{ type: 'tri', f: mtof(n), g: 1 }, { type: 'saw', f: mtof(n), det: 4, g: 0.35 }],
      filter: { type: 'lp', f: bright, f2: 260, ft: decay, q: 1 },
      env: { a: 0.002, d: decay },
      gain: v,
    });
  },
  bass(m: M, b: Bus, t: number, n: number, dur: number, v: number, saw = 0.4, cutoff = 500) {
    const oscs: OscSpec[] = [{ type: 'sine', f: mtof(n), g: 1 }];
    if (saw > 0) oscs.push({ type: 'saw', f: mtof(n), g: saw });
    play(m, b, {
      t,
      len: dur + 0.01,
      oscs,
      filter: saw > 0 ? { type: 'lp', f: cutoff * 2.2, f2: cutoff, ft: 0.12, q: 1.2 } : undefined,
      env: { a: 0.008, hold: Math.max(0.01, dur - 0.04), r: 0.04, s: 0.9 },
      gain: v,
    });
  },
  bell(m: M, b: Bus, t: number, n: number, v: number, decay = 1.4, ratio = 3.5) {
    play(m, b, { t, len: decay, oscs: [{ type: 'sine', f: mtof(n), g: 1 }], fm: { ratio, i0: 2, i1: 0.01, time: decay }, env: { a: 0.002, d: decay }, gain: v });
  },
  stab(m: M, b: Bus, t: number, notes: number[], v: number, dur = 0.45, bright = 2600) {
    const oscs: OscSpec[] = [];
    for (const n of notes) oscs.push({ type: 'saw', f: mtof(n), det: -5, g: 0.5 }, { type: 'saw', f: mtof(n), det: 5, g: 0.5 });
    play(m, b, { t, len: dur, oscs, filter: { type: 'lp', fa: 300, fat: 0.04, f: bright, f2: 600, ft: dur, q: 1.1 }, env: { a: 0.015, d: dur }, gain: v * 0.6 });
  },
  string(m: M, b: Bus, t: number, n: number, v: number, dur = 0.14) {
    play(m, b, { t, len: dur, oscs: [{ type: 'saw', f: mtof(n), det: -6, g: 0.5 }, { type: 'saw', f: mtof(n), det: 6, g: 0.5 }], filter: { type: 'lp', f: 2200, q: 0.8 }, env: { a: 0.008, d: dur }, gain: v });
  },
  lead(m: M, b: Bus, t: number, n: number, dur: number, v: number, type: Wave = 'square', cutoff = 1600) {
    play(m, b, { t, len: dur, oscs: [{ type, f: mtof(n), g: 1 }], filter: { type: 'lp', f: cutoff, q: 1.4 }, env: { a: 0.01, hold: dur * 0.6, r: dur * 0.4, s: 0.8 }, gain: v * 0.6 });
  },
  kick(m: M, b: Bus, t: number, v: number, low = 45) {
    play(m, b, { t, len: 0.36, oscs: [{ type: 'sine', f: 150, f2: low, glide: 0.11, g: 1 }], env: { a: 0.002, d: 0.32 }, gain: v });
  },
  snare(m: M, b: Bus, t: number, v: number, tone = 190) {
    play(m, b, { t, len: 0.18, noise: { color: 'white', g: 1 }, filter: { type: 'hp', f: 1100, q: 0.7 }, env: { a: 0.001, d: 0.17 }, gain: v * 0.8 });
    play(m, b, { t, len: 0.1, oscs: [{ type: 'tri', f: tone, g: 1 }], env: { a: 0.001, d: 0.09 }, gain: v * 0.6 });
  },
  hat(m: M, b: Bus, t: number, v: number, open = false) {
    const d = open ? 0.22 : 0.035;
    play(m, b, { t, len: d + 0.01, noise: { color: 'white', g: 1 }, filter: { type: 'hp', f: 7500, q: 0.7 }, env: { a: 0.001, d }, gain: v * 0.7 });
  },
  clap(m: M, b: Bus, t: number, v: number) {
    for (const o of [0, 0.011, 0.023])
      play(m, b, { t: t + o, len: o === 0.023 ? 0.16 : 0.015, noise: { color: 'white', g: 1 }, filter: { type: 'bp', f: 1500, q: 1.2 }, env: { a: 0.001, d: o === 0.023 ? 0.15 : 0.012 }, gain: v * 1.4 });
  },
  shaker(m: M, b: Bus, t: number, v: number) {
    play(m, b, { t, len: 0.06, noise: { color: 'white', g: 1 }, filter: { type: 'bp', f: 6500, q: 1.5 }, env: { a: 0.015, d: 0.04 }, gain: v * 1.2 });
  },
  tom(m: M, b: Bus, t: number, f: number, v: number, decay = 0.55) {
    play(m, b, { t, len: decay, oscs: [{ type: 'sine', f, f2: f * 0.55, glide: decay, g: 1 }], env: { a: 0.002, d: decay }, gain: v });
    play(m, b, { t, len: 0.09, noise: { color: 'brown', g: 1 }, filter: { type: 'lp', f: 600, q: 0.7 }, env: { a: 0.001, d: 0.08 }, gain: v * 0.5 });
  },
  crash(m: M, b: Bus, t: number, v: number) {
    play(m, b, { t, len: 1.8, noise: { color: 'white', g: 1 }, filter: { type: 'hp', f: 4000, q: 0.7 }, env: { a: 0.002, d: 1.8 }, gain: v * 0.7 });
  },
  wood(m: M, b: Bus, t: number, f: number, v: number) {
    play(m, b, { t, len: 0.08, oscs: [{ type: 'sine', f, g: 1 }], env: { a: 0.001, d: 0.07 }, gain: v });
  },
  swell(m: M, b: Bus, t: number, dur: number, v: number) {
    play(m, b, {
      t,
      len: dur + 0.05,
      noise: { color: 'white', g: 1 },
      filter: { type: 'bp', f: 300, f2: 5000, ft: dur, q: 1.5 },
      env: { a: dur, hold: dur, r: 0.05 },
      gain: v * 1.5,
    });
  },
  drone(m: M, b: Bus, t: number, dur: number, notes: [number, number][], v: number) {
    play(m, b, {
      t,
      len: dur,
      oscs: notes.map(([n, det]) => ({ type: 'saw' as Wave, f: mtof(n), det, g: 0.3 })),
      filter: { type: 'lp', f: 500, q: 1.6, lfo: { rate: 0.09, depth: 300 } },
      env: { a: 2, hold: Math.max(2, dur - 1), r: 1 },
      gain: v,
    });
  },
  screech(m: M, b: Bus, t: number, n: number, v: number) {
    play(m, b, { t, len: 2.5, oscs: [{ type: 'saw', f: mtof(n), f2: mtof(n) * 0.97, glide: 2.4, g: 1 }], filter: { type: 'lp', f: 4000, q: 0.7 }, env: { a: 0.8, hold: 0.8, r: 1.6 }, gain: v, vib: { rate: 5.5, depth: 0.006 } });
  },
  vinyl(m: M, b: Bus, t: number, dur: number, v: number) {
    play(m, b, { t, len: dur, noise: { color: 'pink', g: 1 }, filter: { type: 'lp', f: 3500, q: 0.7 }, env: { a: 0.3, hold: Math.max(0.3, dur - 0.3), r: 0.3 }, gain: v });
  },
};

// ---------------------------------------------------------------- estilos
interface Grid {
  t0: number; // inicio del tramo (incluye margen)
  t1: number;
  beat: number;
  bar: number;
}

function grid(start: number, end: number, bpm: number): Grid {
  const beat = 60 / bpm;
  return { t0: start, t1: end, beat, bar: beat * 4 };
}

type StyleFn = (m: M, g: Grid) => void;

function eachBar(g: Grid, fn: (t: number, i: number) => void) {
  let i = 0;
  for (let t = g.t0; t < g.t1; t += g.bar, i++) fn(t, i);
}

const STYLES: Record<GenStyle, StyleFn> = {
  suspense(m, gr) {
    const root = 50; // D3
    const prog = [0, 5, 3, 4];
    const padB = bus(m, 0.14, 0.35);
    const bassB = bus(m, 0.5, 0.05);
    const pl = bus(m, 0.16, 0.4, 0.25);
    const hats = bus(m, 0.12, 0.1, -0.2);
    const drums = bus(m, 0.55, 0.12);
    eachBar(gr, (t, i) => {
      const d = prog[i % 4];
      const sc: ScaleName = d === 4 ? 'harmonic' : 'minor';
      I.pad(m, padB, t, chord(root, sc, d).map((n) => n), gr.bar, 1, 700 + (i % 8) * 60, 1);
      const bn = degree(root - 24, sc, d);
      for (let k = 0; k < 8; k++) I.bass(m, bassB, t + k * gr.beat * 0.5, bn, gr.beat * 0.42, k % 2 ? 0.55 : 0.85, 0.5, 380);
      for (let k = 0; k < 16; k++) I.hat(m, hats, t + k * gr.beat * 0.25, k % 4 === 2 ? 0.7 : 0.35);
      I.kick(m, drums, t, 0.9);
      if (i % 2 === 1) I.kick(m, drums, t + gr.beat * 2.5, 0.6);
      if (i % 4 === 3) I.swell(m, drums, t + gr.bar - gr.beat * 2, gr.beat * 2, 0.35);
      for (let k = 0; k < 4; k++) if (m.r() < 0.45) I.pluck(m, pl, t + k * gr.beat + gr.beat * 0.5, degree(root + 12, sc, d + [0, 2, 4, 7][Math.floor(m.r() * 4)]), 0.7, 0.5);
    });
  },
  misterio(m, gr) {
    const root = 52; // E3
    const prog = [0, 5, 0, 6];
    const pz = bus(m, 0.3, 0.25);
    const padB = bus(m, 0.08, 0.4);
    const bl = bus(m, 0.13, 0.5, 0.3);
    const br = bus(m, 0.18, 0.1);
    eachBar(gr, (t, i) => {
      const d = prog[i % 4];
      const c = chord(root, 'phrygian', d);
      I.pad(m, padB, t, c, gr.bar, 1, 900, 1.2);
      const walk = [c[0] - 12, c[2] - 12, c[1], c[2] - 12, c[0], c[2] - 12, c[1], c[2] - 12];
      walk.forEach((n, k) => I.pluck(m, pz, t + k * gr.beat * 0.5, n, k % 2 ? 0.5 : 0.85, 0.22, 2000));
      if (i % 2 === 0) for (let k = 0; k < 3; k++) I.bell(m, bl, t + (k * 1.5 + 0.5) * gr.beat, degree(root + 24, 'phrygian', d + [0, 4, 2, 6][Math.floor(m.r() * 4)]), 0.5, 1.6, 2.01);
      for (let k = 0; k < 8; k++) I.shaker(m, br, t + k * gr.beat * 0.5, k % 2 ? 0.25 : 0.5);
      I.wood(m, br, t + gr.beat * 1.5, 900, 0.3);
      I.wood(m, br, t + gr.beat * 3.5, 700, 0.3);
    });
  },
  epica(m, gr) {
    const root = 48; // C3
    const prog = [0, 5, 2, 6];
    const strings = bus(m, 0.12, 0.35);
    const st = bus(m, 0.1, 0.25);
    const brass = bus(m, 0.12, 0.35);
    const perc = bus(m, 0.6, 0.35);
    const bassB = bus(m, 0.45, 0.1);
    eachBar(gr, (t, i) => {
      const d = prog[i % 4];
      const c = chord(root, 'minor', d);
      I.pad(m, strings, t, [...c, c[0] + 12], gr.bar, 1, 1800, 0.4);
      I.bass(m, bassB, t, degree(root - 24, 'minor', d), gr.bar * 0.95, 0.8, 0.3, 300);
      for (let k = 0; k < 8; k++) I.string(m, st, t + k * gr.beat * 0.5, (k % 4 === 3 ? c[1] : c[0]) + 12, k % 2 ? 0.6 : 1);
      if (i % 2 === 0) I.stab(m, brass, t, c.map((n) => n), 1, 0.9, 2200);
      // Tambores épicos
      [0, 1.5, 2, 3, 3.5].forEach((b, k) => I.tom(m, perc, t + b * gr.beat, k === 0 ? 70 : 110, k === 0 ? 1 : 0.55, k === 0 ? 0.9 : 0.4));
      if (i % 4 === 3) for (let k = 0; k < 8; k++) I.tom(m, perc, t + gr.beat * 2 + k * gr.beat * 0.25, 130 - k * 6, 0.3 + k * 0.06, 0.25);
      if (i % 4 === 0) I.crash(m, perc, t, 0.25);
    });
  },
  comedia(m, gr) {
    const root = 53; // F3
    const prog = [0, 5, 1, 4];
    const bassB = bus(m, 0.42, 0.05);
    const lead = bus(m, 0.12, 0.15, 0.2);
    const xy = bus(m, 0.15, 0.2, -0.25);
    const perc = bus(m, 0.35, 0.08);
    eachBar(gr, (t, i) => {
      const d = prog[i % 4];
      const c = chord(root, 'major', d);
      const r0 = degree(root - 12, 'major', d);
      I.pluck(m, bassB, t, r0, 1, 0.25, 900);
      I.pluck(m, bassB, t + gr.beat, r0 + 7, 0.8, 0.25, 900);
      I.pluck(m, bassB, t + gr.beat * 2, r0, 1, 0.25, 900);
      I.pluck(m, bassB, t + gr.beat * 3, r0 + 7, 0.8, 0.25, 900);
      // Melodía "fagot" con pasitos cómicos
      let n = c[0] + 12;
      for (let k = 0; k < 8; k++) {
        if (m.r() < 0.6) I.lead(m, lead, t + k * gr.beat * 0.5 + (k % 2 ? 0.04 : 0), n, gr.beat * 0.3, 0.8, 'square', 1200);
        n = degree(root + 12, 'major', d + Math.floor(m.r() * 5));
      }
      if (i % 2 === 1) [0, 0.25, 0.5, 0.75].forEach((o, k) => I.bell(m, xy, t + gr.beat * 3 + o * gr.beat, c[k % 3] + 24, 0.5, 0.3, 4));
      for (let k = 0; k < 4; k++) I.wood(m, perc, t + k * gr.beat + gr.beat * 0.5, k % 2 ? 1200 : 900, 0.45);
      I.snare(m, perc, t + gr.beat, 0.25, 230);
      I.snare(m, perc, t + gr.beat * 3, 0.25, 230);
    });
  },
  emotiva(m, gr) {
    const root = 55; // G3
    const prog = [0, 4, 5, 3];
    const pn = bus(m, 0.3, 0.45);
    const padB = bus(m, 0.07, 0.5);
    const mel = bus(m, 0.22, 0.5);
    eachBar(gr, (t, i) => {
      const d = prog[i % 4];
      const c = chord(root, 'major', d);
      I.pad(m, padB, t, c.map((n) => n + 12), gr.bar, 1, 1400, 1.2);
      I.piano(m, pn, t, degree(root - 12, 'major', d), 0.8, 2.5);
      const arp = [c[0], c[1], c[2], c[1] + 12, c[2], c[1], c[0] + 12, c[2]];
      arp.forEach((n, k) => I.piano(m, pn, t + k * gr.beat * 0.5, n, k === 0 ? 0.55 : 0.35, 1.2));
      if (i >= 2) for (let k = 0; k < 2; k++) if (m.r() < 0.8) I.piano(m, mel, t + k * gr.beat * 2 + (m.r() < 0.3 ? gr.beat : 0), degree(root + 12, 'major', d + [0, 2, 4, 1][Math.floor(m.r() * 4)]), 0.6, 2);
    });
  },
  lofi(m, gr) {
    const root = 51; // Eb3
    const prog = [1, 4, 0, 5];
    const keys = bus(m, 0.22, 0.25);
    const bassB = bus(m, 0.5, 0.02);
    const drums = bus(m, 0.45, 0.08);
    const sw = gr.beat * 0.09;
    // Crepitar de vinilo
    I.vinyl(m, bus(m, 0.05, 0), gr.t0, gr.t1 - gr.t0, 1);
    eachBar(gr, (t, i) => {
      const d = prog[i % 4];
      const c = chord(root, 'major', d, 4);
      c.forEach((n, k) => I.epiano(m, keys, t + k * 0.015, n, 0.35, gr.bar * 0.9));
      if (m.r() < 0.6) c.slice(1).forEach((n, k) => I.epiano(m, keys, t + gr.beat * 2.5 + sw + k * 0.015, n + 12, 0.2, gr.beat * 1.2));
      const bn = degree(root - 24, 'major', d);
      I.bass(m, bassB, t, bn, gr.beat * 1.4, 0.9, 0, 300);
      I.bass(m, bassB, t + gr.beat * 2.5 + sw, bn, gr.beat * 1, 0.7, 0, 300);
      I.kick(m, drums, t, 0.9, 50);
      I.kick(m, drums, t + gr.beat * 2.5 + sw, 0.7, 50);
      I.snare(m, drums, t + gr.beat, 0.45);
      I.snare(m, drums, t + gr.beat * 3, 0.45);
      for (let k = 0; k < 8; k++) I.hat(m, drums, t + k * gr.beat * 0.5 + (k % 2 ? sw : 0), k % 2 ? 0.18 : 0.3);
    });
  },
  accion(m, gr) {
    const root = 45; // A2
    const prog = [0, 6, 5, 6];
    const bassB = bus(m, 0.36, 0.02);
    const stabs = bus(m, 0.12, 0.2);
    const drums = bus(m, 0.6, 0.1);
    eachBar(gr, (t, i) => {
      const d = prog[i % 4];
      const bn = degree(root - 12, 'minor', d);
      for (let k = 0; k < 16; k++) I.bass(m, bassB, t + k * gr.beat * 0.25, bn + (k % 8 === 6 ? 12 : 0), gr.beat * 0.2, k % 4 === 0 ? 1 : 0.65, 0.8, 700);
      const pc = [degree(root + 12, 'minor', d), degree(root + 12, 'minor', d) + 7, degree(root + 12, 'minor', d) + 12];
      [0, 0.75, 1.5, 2.5, 3].forEach((b) => I.stab(m, stabs, t + b * gr.beat, pc, 0.8, 0.22, 3000));
      I.kick(m, drums, t, 1);
      I.kick(m, drums, t + gr.beat * 1.5, 0.8);
      I.kick(m, drums, t + gr.beat * 2, 1);
      I.snare(m, drums, t + gr.beat, 0.7);
      I.snare(m, drums, t + gr.beat * 3, 0.7);
      for (let k = 0; k < 8; k++) I.hat(m, drums, t + k * gr.beat * 0.5, k % 2 ? 0.3 : 0.45, k === 7);
      if (i % 4 === 0) I.crash(m, drums, t, 0.3);
      if (i % 4 === 3) {
        I.swell(m, drums, t, gr.bar, 0.4);
        for (let k = 0; k < 4; k++) I.snare(m, drums, t + gr.beat * 3 + k * gr.beat * 0.25, 0.3 + k * 0.12);
      }
    });
  },
  terror(m, gr) {
    const dr = bus(m, 0.16, 0.5);
    const hi = bus(m, 0.05, 0.6, 0.4);
    const hb = bus(m, 0.7, 0.2);
    const bl = bus(m, 0.07, 0.7, -0.4);
    // Drones disonantes con filtro que respira
    I.drone(m, dr, gr.t0, gr.t1 - gr.t0 + 0.5, [[33, 0], [34, 8], [45, -10], [51, 6]], 1);
    for (let t = gr.t0 + 1.5; t < gr.t1; t += 3 + m.r() * 4) I.screech(m, hi, t, 84 + Math.floor(m.r() * 6), 1);
    for (let t = gr.t0 + 0.5; t < gr.t1; t += 1.1) {
      I.kick(m, hb, t, 0.6, 38);
      I.kick(m, hb, t + 0.24, 0.45, 36);
    }
    for (let t = gr.t0 + 3; t < gr.t1; t += 5 + m.r() * 3) I.bell(m, bl, t, 70 + Math.floor(m.r() * 5), 0.6, 3, 1.41);
  },
  alegre(m, gr) {
    const root = 60; // C4
    const prog = [0, 4, 5, 3];
    const uke = bus(m, 0.2, 0.15);
    const glock = bus(m, 0.12, 0.3, 0.2);
    const bassB = bus(m, 0.38, 0.03);
    const drums = bus(m, 0.4, 0.08);
    const strum = [0, 1, 1.5, 2.5, 3, 3.5];
    eachBar(gr, (t, i) => {
      const d = prog[i % 4];
      const c = chord(root, 'major', d);
      strum.forEach((b, k) => {
        const up = b % 1 !== 0;
        const ns = up ? [...c].reverse() : c;
        ns.forEach((n, j) => I.pluck(m, uke, t + b * gr.beat + j * 0.012, n, k === 0 ? 0.9 : 0.6, 0.3, 2600));
      });
      I.bass(m, bassB, t, degree(root - 24, 'major', d), gr.beat * 0.9, 0.9, 0.2, 400);
      I.bass(m, bassB, t + gr.beat * 2, degree(root - 24, 'major', d) + 7, gr.beat * 0.9, 0.8, 0.2, 400);
      if (i % 2 === 0) for (let k = 0; k < 4; k++) if (m.r() < 0.75) I.bell(m, glock, t + k * gr.beat, degree(root + 12, 'major', d + [0, 2, 4, 5, 7][Math.floor(m.r() * 5)]), 0.5, 0.8, 3.5);
      I.kick(m, drums, t, 0.7);
      I.kick(m, drums, t + gr.beat * 2, 0.7);
      I.clap(m, drums, t + gr.beat, 0.5);
      I.clap(m, drums, t + gr.beat * 3, 0.5);
      for (let k = 0; k < 16; k++) I.shaker(m, drums, t + k * gr.beat * 0.25, k % 2 ? 0.2 : 0.35);
    });
  },
};

const STYLE_GAIN: Record<GenStyle, number> = {
  suspense: 0.8,
  misterio: 2.6,
  epica: 0.58,
  comedia: 2,
  emotiva: 1.8,
  lofi: 0.6,
  accion: 1,
  terror: 1.4,
  alegre: 0.9,
};

export const STYLE_BPM: Record<GenStyle, number> = {
  suspense: 96,
  misterio: 84,
  epica: 110,
  comedia: 130,
  emotiva: 72,
  lofi: 82,
  accion: 140,
  terror: 60,
  alegre: 118,
};

/** Renderiza la banda sonora completa (estéreo). */
export async function renderMusic(segs: MusicSegment[], total: number, seed: number, sampleRate = 44100): Promise<AudioBuffer> {
  const len = Math.max(1, Math.ceil((total + 0.2) * sampleRate));
  const L = new Float32Array(len);
  const R = new Float32Array(len);
  const WL = new Float32Array(len);
  const WR = new Float32Array(len);
  const X = 0.6; // fundido cruzado entre estilos
  segs.forEach((s, i) => {
    const a = Math.max(0, s.start - (i ? X : 0));
    const b = Math.min(total + 0.2, s.end + (i < segs.length - 1 ? X : 0.2));
    const tr = new Track(sampleRate, a, Math.ceil((b - a) * sampleRate));
    const m: M = { tr, r: rng(seed + i * 101) };
    STYLES[s.style](m, grid(a, b, STYLE_BPM[s.style]));
    const k = STYLE_GAIN[s.style];
    const fadeIn = i ? 2 * X * sampleRate : 0;
    const fadeOut = i < segs.length - 1 ? 2 * X * sampleRate : 0;
    const off = Math.round(a * sampleRate);
    for (let j = 0; j < tr.len; j++) {
      const o = off + j;
      if (o >= len) break;
      let g = k;
      if (j < fadeIn) g *= j / fadeIn;
      if (j > tr.len - fadeOut) g *= Math.max(0, (tr.len - j) / fadeOut);
      L[o] += tr.L[j] * g;
      R[o] += tr.R[j] * g;
      WL[o] += tr.WL[j] * g;
      WR[o] += tr.WR[j] * g;
    }
  });
  // Reverberación algorítmica + compresión suave, todo en JavaScript (rápido en móviles)
  freeverb(WL, WR, L, R, sampleRate, 0.86, 0.3, 2.4);
  compressAndFade(L, R, sampleRate, total);
  const out = new AudioBuffer({ numberOfChannels: 2, length: len, sampleRate });
  out.copyToChannel(L, 0);
  out.copyToChannel(R, 1);
  return out;
}

/** Reverb tipo Freeverb (8 filtros peine + 4 pasa-todo por canal) que suma la cola a out. */
function freeverb(inL: Float32Array, inR: Float32Array, outL: Float32Array, outR: Float32Array, sr: number, room: number, damp: number, wet: number) {
  const k = sr / 44100;
  const COMBS = [1116, 1188, 1277, 1356, 1422, 1491, 1557, 1617];
  const APS = [556, 441, 341, 225];
  const n = inL.length;
  for (let ch = 0; ch < 2; ch++) {
    const spread = ch ? 23 : 0;
    const out = ch ? outR : outL;
    const cb = COMBS.map((l) => new Float32Array(Math.round((l + spread) * k)));
    const ci = new Int32Array(8);
    const cf = new Float32Array(8);
    const ab = APS.map((l) => new Float32Array(Math.round((l + spread) * k)));
    const ai = new Int32Array(4);
    const d1 = damp;
    const d2 = 1 - damp;
    for (let i = 0; i < n; i++) {
      const input = (inL[i] + inR[i]) * 0.015;
      let acc = 0;
      for (let c = 0; c < 8; c++) {
        const buf = cb[c];
        const idx = ci[c];
        const y = buf[idx];
        cf[c] = y * d2 + cf[c] * d1;
        buf[idx] = input + cf[c] * room;
        ci[c] = idx + 1 === buf.length ? 0 : idx + 1;
        acc += y;
      }
      for (let a = 0; a < 4; a++) {
        const buf = ab[a];
        const idx = ai[a];
        const bo = buf[idx];
        buf[idx] = acc + bo * 0.5;
        acc = bo - acc;
        ai[a] = idx + 1 === buf.length ? 0 : idx + 1;
      }
      out[i] += acc * wet;
    }
  }
}

/** Compresor de "pegamento" (-14 dB, 3:1) y fundido final. */
function compressAndFade(L: Float32Array, R: Float32Array, sr: number, total: number) {
  const thr = Math.pow(10, -14 / 20);
  const atk = Math.exp(-1 / (0.01 * sr));
  const rel = Math.exp(-1 / (0.2 * sr));
  let env = 0;
  const fadeA = Math.max(0, total - 0.8) * sr;
  const fadeB = (total + 0.1) * sr;
  for (let i = 0; i < L.length; i++) {
    const x = Math.max(Math.abs(L[i]), Math.abs(R[i]));
    env = x > env ? atk * env + (1 - atk) * x : rel * env + (1 - rel) * x;
    let g = 0.9;
    if (env > thr) g *= Math.pow(env / thr, 1 / 3 - 1);
    if (i > fadeA) g *= Math.max(0, 1 - (i - fadeA) / (fadeB - fadeA));
    L[i] *= g;
    R[i] *= g;
  }
}
