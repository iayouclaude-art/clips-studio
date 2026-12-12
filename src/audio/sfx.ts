// Efectos de sonido sintetizados con Web Audio (sin archivos ni licencias de terceros).
import type { SfxKind } from '../types';
import { rng } from '../util/math';

type Ctx = BaseAudioContext;
type Rand = () => number;

const noiseCache = new WeakMap<Ctx, Map<string, AudioBuffer>>();

export function noiseBuffer(ctx: Ctx, color: 'white' | 'pink' | 'brown' = 'white', seconds = 2): AudioBuffer {
  let m = noiseCache.get(ctx);
  if (!m) noiseCache.set(ctx, (m = new Map()));
  const key = color + seconds;
  const hit = m.get(key);
  if (hit) return hit;
  const len = Math.floor(ctx.sampleRate * seconds);
  const b = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = b.getChannelData(0);
  const r = rng(color.length * 7919 + seconds);
  let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0, last = 0;
  for (let i = 0; i < len; i++) {
    const w = r() * 2 - 1;
    if (color === 'white') d[i] = w;
    else if (color === 'pink') {
      b0 = 0.99886 * b0 + w * 0.0555179;
      b1 = 0.99332 * b1 + w * 0.0750759;
      b2 = 0.969 * b2 + w * 0.153852;
      b3 = 0.8665 * b3 + w * 0.3104856;
      b4 = 0.55 * b4 + w * 0.5329522;
      b5 = -0.7616 * b5 - w * 0.016898;
      d[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.11;
      b6 = w * 0.115926;
    } else {
      last = (last + 0.02 * w) / 1.02;
      d[i] = last * 3.5;
    }
  }
  m.set(key, b);
  return b;
}

const irCache = new WeakMap<Ctx, Map<string, AudioBuffer>>();
export function impulse(ctx: Ctx, seconds = 2.2, decay = 3): AudioBuffer {
  let m = irCache.get(ctx);
  if (!m) irCache.set(ctx, (m = new Map()));
  const key = seconds + ':' + decay;
  const hit = m.get(key);
  if (hit) return hit;
  const len = Math.floor(ctx.sampleRate * seconds);
  const b = ctx.createBuffer(2, len, ctx.sampleRate);
  const r = rng(424242);
  for (let c = 0; c < 2; c++) {
    const d = b.getChannelData(c);
    for (let i = 0; i < len; i++) {
      const t = i / len;
      d[i] = (r() * 2 - 1) * Math.pow(1 - t, decay) * (i < 40 ? i / 40 : 1);
    }
  }
  m.set(key, b);
  return b;
}

function gainNode(ctx: Ctx, v: number, dest: AudioNode) {
  const g = ctx.createGain();
  g.gain.value = v;
  g.connect(dest);
  return g;
}

/** Envolvente ataque-decaimiento sobre un parámetro de ganancia. */
function ad(p: AudioParam, t: number, peakV: number, a: number, d: number, curve = 'exp') {
  p.setValueAtTime(0.0001, t);
  p.linearRampToValueAtTime(peakV, t + a);
  if (curve === 'exp') p.exponentialRampToValueAtTime(0.0001, t + a + d);
  else p.linearRampToValueAtTime(0, t + a + d);
}

function tone(ctx: Ctx, dest: AudioNode, type: OscillatorType, f: number, t: number, a: number, d: number, v: number, f2?: number, detune = 0) {
  const o = ctx.createOscillator();
  o.type = type;
  o.frequency.setValueAtTime(f, t);
  if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + a + d);
  o.detune.value = detune;
  const g = ctx.createGain();
  ad(g.gain, t, v, a, d);
  o.connect(g).connect(dest);
  o.start(t);
  o.stop(t + a + d + 0.05);
  return o;
}

function noise(ctx: Ctx, dest: AudioNode, t: number, dur: number, color: 'white' | 'pink' | 'brown', offset = 0) {
  const s = ctx.createBufferSource();
  s.buffer = noiseBuffer(ctx, color, 4);
  s.loop = true;
  s.connect(dest);
  s.start(t, offset % 3.5);
  s.stop(t + dur + 0.05);
  return s;
}

function filt(ctx: Ctx, type: BiquadFilterType, f: number, q: number, dest: AudioNode) {
  const b = ctx.createBiquadFilter();
  b.type = type;
  b.frequency.value = f;
  b.Q.value = q;
  b.connect(dest);
  return b;
}

function shaper(ctx: Ctx, amount: number, dest: AudioNode) {
  const ws = ctx.createWaveShaper();
  const n = 1024;
  const c = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const x = (i / (n - 1)) * 2 - 1;
    c[i] = Math.tanh(x * amount) / Math.tanh(amount);
  }
  ws.curve = c;
  ws.connect(dest);
  return ws;
}

function reverbSend(ctx: Ctx, dest: AudioNode, wet: number, seconds = 2.2) {
  const cv = ctx.createConvolver();
  cv.buffer = impulse(ctx, seconds, 3);
  const g = gainNode(ctx, wet, dest);
  cv.connect(g);
  return cv;
}

type Synth = (ctx: Ctx, out: AudioNode, t: number, r: Rand) => number;

const S: Record<Exclude<SfxKind, 'personalizado'>, Synth> = {
  whoosh(ctx, out, t, r) {
    const dur = 0.55;
    const pan = ctx.createStereoPanner();
    pan.pan.setValueAtTime(-0.7, t);
    pan.pan.linearRampToValueAtTime(0.7, t + dur);
    pan.connect(out);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.9, t + dur * 0.55);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    g.connect(pan);
    const bp = filt(ctx, 'bandpass', 300, 1.4, g);
    bp.frequency.setValueAtTime(260, t);
    bp.frequency.exponentialRampToValueAtTime(2600 + r() * 800, t + dur * 0.6);
    bp.frequency.exponentialRampToValueAtTime(900, t + dur);
    noise(ctx, bp, t, dur, 'pink', r() * 3);
    return dur;
  },
  golpe(ctx, out, t, r) {
    const g = gainNode(ctx, 1, out);
    tone(ctx, g, 'sine', 150, t, 0.003, 0.28, 1, 45);
    const hp = filt(ctx, 'lowpass', 2400, 0.7, g);
    const ng = ctx.createGain();
    ad(ng.gain, t, 0.7, 0.001, 0.09);
    ng.connect(hp);
    noise(ctx, ng, t, 0.12, 'white', r() * 3);
    return 0.35;
  },
  boom(ctx, out, t, r) {
    const rv = reverbSend(ctx, out, 0.35, 3);
    const d = shaper(ctx, 2.5, out);
    d.connect(rv);
    tone(ctx, d, 'sine', 95, t, 0.005, 1.6, 1, 28);
    tone(ctx, d, 'triangle', 60, t, 0.005, 1.2, 0.5, 30);
    const lp = filt(ctx, 'lowpass', 900, 0.5, d);
    lp.frequency.setValueAtTime(1800, t);
    lp.frequency.exponentialRampToValueAtTime(120, t + 1.4);
    const ng = ctx.createGain();
    ad(ng.gain, t, 0.9, 0.004, 1.4);
    ng.connect(lp);
    noise(ctx, ng, t, 1.5, 'brown', r() * 3);
    return 2.6;
  },
  pop(ctx, out, t) {
    tone(ctx, out, 'sine', 380, t, 0.002, 0.09, 0.8, 1100);
    return 0.12;
  },
  ding(ctx, out, t) {
    const rv = reverbSend(ctx, out, 0.25);
    const g = gainNode(ctx, 1, out);
    g.connect(rv);
    tone(ctx, g, 'sine', 1318.5, t, 0.002, 1.6, 0.5);
    tone(ctx, g, 'sine', 2637, t, 0.002, 0.7, 0.15);
    tone(ctx, g, 'sine', 3950, t, 0.002, 0.35, 0.06);
    return 1.7;
  },
  campana(ctx, out, t) {
    const rv = reverbSend(ctx, out, 0.4, 3);
    const g = gainNode(ctx, 1, out);
    g.connect(rv);
    const f = 523;
    [1, 2.76, 5.4, 8.93, 0.5].forEach((m, i) => tone(ctx, g, 'sine', f * m, t, 0.002, 3.2 / (1 + i * 0.6), 0.45 / (1 + i)));
    return 3.4;
  },
  click(ctx, out, t, r) {
    const hp = filt(ctx, 'highpass', 2500, 0.7, out);
    const g = ctx.createGain();
    ad(g.gain, t, 0.9, 0.0005, 0.025);
    g.connect(hp);
    noise(ctx, g, t, 0.04, 'white', r() * 3);
    tone(ctx, out, 'square', 1800, t, 0.0005, 0.015, 0.15);
    return 0.06;
  },
  riser(ctx, out, t, r) {
    const dur = 2;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.8, t + dur);
    g.gain.linearRampToValueAtTime(0, t + dur + 0.05);
    g.connect(out);
    const bp = filt(ctx, 'bandpass', 400, 2, g);
    bp.frequency.setValueAtTime(300, t);
    bp.frequency.exponentialRampToValueAtTime(7000, t + dur);
    noise(ctx, bp, t, dur, 'white', r() * 3);
    const o = ctx.createOscillator();
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(110, t);
    o.frequency.exponentialRampToValueAtTime(880, t + dur);
    const lp = filt(ctx, 'lowpass', 2000, 1, g);
    const og = ctx.createGain();
    og.gain.value = 0.18;
    o.connect(og).connect(lp);
    o.start(t);
    o.stop(t + dur + 0.05);
    return dur;
  },
  latido(ctx, out, t) {
    const lp = filt(ctx, 'lowpass', 180, 1, out);
    for (let k = 0; k < 2; k++) {
      const b = t + k * 0.85;
      tone(ctx, lp, 'sine', 70, b, 0.006, 0.16, 1.2, 40);
      tone(ctx, lp, 'sine', 62, b + 0.22, 0.006, 0.18, 0.9, 38);
    }
    return 1.8;
  },
  trueno(ctx, out, t, r) {
    const rv = reverbSend(ctx, out, 0.5, 3.5);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(1, t + 0.04);
    g.gain.exponentialRampToValueAtTime(0.4, t + 0.6);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 3.6);
    g.connect(out);
    g.connect(rv);
    const lp = filt(ctx, 'lowpass', 2500, 0.6, g);
    lp.frequency.setValueAtTime(3000, t);
    lp.frequency.exponentialRampToValueAtTime(140, t + 2.5);
    noise(ctx, lp, t, 3.6, 'brown', r() * 3);
    const cr = ctx.createGain();
    ad(cr.gain, t, 0.5, 0.002, 0.25);
    cr.connect(filt(ctx, 'highpass', 1500, 0.7, out));
    noise(ctx, cr, t, 0.3, 'white', r() * 3);
    return 3.8;
  },
  puerta(ctx, out, t, r) {
    // Chirrido
    const o = ctx.createOscillator();
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(180, t);
    for (let k = 0; k < 8; k++) o.frequency.linearRampToValueAtTime(160 + r() * 120, t + 0.08 + k * 0.08);
    const bp = filt(ctx, 'bandpass', 1400, 6, out);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.25, t + 0.1);
    g.gain.linearRampToValueAtTime(0.0001, t + 0.7);
    o.connect(g).connect(bp);
    o.start(t);
    o.stop(t + 0.75);
    // Portazo
    const b = t + 0.72;
    tone(ctx, out, 'sine', 110, b, 0.003, 0.3, 1, 45);
    const ng = ctx.createGain();
    ad(ng.gain, b, 0.7, 0.002, 0.18);
    ng.connect(filt(ctx, 'lowpass', 1200, 0.7, out));
    noise(ctx, ng, b, 0.25, 'brown', r() * 3);
    return 1.1;
  },
  pasos(ctx, out, t, r) {
    for (let k = 0; k < 4; k++) {
      const b = t + k * 0.42 + r() * 0.03;
      const g = ctx.createGain();
      ad(g.gain, b, 0.7, 0.002, 0.09);
      g.connect(filt(ctx, 'bandpass', 500 + r() * 300, 1.2, out));
      noise(ctx, g, b, 0.12, 'pink', r() * 3);
      tone(ctx, out, 'sine', 90, b, 0.002, 0.08, 0.35, 60);
    }
    return 1.8;
  },
  glitch(ctx, out, t, r) {
    let b = t;
    for (let k = 0; k < 9; k++) {
      const d = 0.02 + r() * 0.05;
      tone(ctx, out, 'square', 80 + r() * 1800, b, 0.001, d, 0.25 + r() * 0.2);
      if (r() > 0.5) {
        const g = ctx.createGain();
        ad(g.gain, b, 0.4, 0.001, d);
        g.connect(out);
        noise(ctx, g, b, d, 'white', r() * 3);
      }
      b += d + r() * 0.03;
    }
    return b - t + 0.05;
  },
  camara(ctx, out, t, r) {
    S.click(ctx, out, t, r);
    const g = ctx.createGain();
    ad(g.gain, t + 0.05, 0.5, 0.002, 0.12);
    g.connect(filt(ctx, 'bandpass', 3000, 1, out));
    noise(ctx, g, t + 0.05, 0.15, 'white', r() * 3);
    S.click(ctx, out, t + 0.16, r);
    return 0.3;
  },
  notificacion(ctx, out, t) {
    tone(ctx, out, 'sine', 880, t, 0.003, 0.18, 0.45);
    tone(ctx, out, 'sine', 1318.5, t + 0.12, 0.003, 0.35, 0.45);
    tone(ctx, out, 'triangle', 1760, t + 0.12, 0.003, 0.2, 0.08);
    return 0.55;
  },
  error(ctx, out, t) {
    const lp = filt(ctx, 'lowpass', 2200, 0.8, out);
    tone(ctx, lp, 'square', 220, t, 0.004, 0.18, 0.35);
    tone(ctx, lp, 'square', 165, t + 0.2, 0.004, 0.32, 0.35);
    return 0.6;
  },
  dinero(ctx, out, t, r) {
    // Caja registradora: campanilla + monedas
    const rv = reverbSend(ctx, out, 0.2);
    const g = gainNode(ctx, 1, out);
    g.connect(rv);
    tone(ctx, g, 'sine', 2093, t + 0.08, 0.002, 0.9, 0.35);
    tone(ctx, g, 'sine', 2637, t + 0.08, 0.002, 0.7, 0.2);
    S.click(ctx, out, t, r);
    for (let k = 0; k < 7; k++) {
      const b = t + 0.25 + k * 0.05 + r() * 0.04;
      tone(ctx, g, 'sine', 3500 + r() * 2500, b, 0.001, 0.12, 0.12);
    }
    return 1.1;
  },
  tension(ctx, out, t) {
    const dur = 3;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.5, t + dur * 0.8);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    const lp = filt(ctx, 'lowpass', 900, 0.8, out);
    g.connect(lp);
    [55, 58.3, 82.4, 87.3, 110].forEach((f, i) => {
      const o = ctx.createOscillator();
      o.type = 'sawtooth';
      o.frequency.value = f;
      o.detune.value = (i - 2) * 6;
      const og = ctx.createGain();
      og.gain.value = 0.16;
      o.connect(og).connect(g);
      o.start(t);
      o.stop(t + dur + 0.05);
    });
    return dur;
  },
  magia(ctx, out, t, r) {
    const rv = reverbSend(ctx, out, 0.5, 2.5);
    const g = gainNode(ctx, 0.8, out);
    g.connect(rv);
    const notes = [1046.5, 1318.5, 1568, 2093, 2637, 3136];
    notes.forEach((f, i) => tone(ctx, g, 'sine', f, t + i * 0.06, 0.004, 0.6, 0.22, undefined, (r() - 0.5) * 12));
    for (let k = 0; k < 10; k++) tone(ctx, g, 'triangle', 3000 + r() * 4000, t + 0.1 + r() * 0.7, 0.002, 0.15, 0.05);
    return 1.4;
  },
  risas(ctx, out, t, r) {
    // Risas de público sintéticas: ráfagas "ja-ja" con formantes de varias "voces"
    const rv = reverbSend(ctx, out, 0.45, 1.8);
    const bus = gainNode(ctx, 0.7, out);
    bus.connect(rv);
    for (let v = 0; v < 9; v++) {
      const base = 160 + r() * 220;
      const start = t + r() * 0.3;
      const n = 5 + Math.floor(r() * 4);
      const pan = ctx.createStereoPanner();
      pan.pan.value = r() * 1.6 - 0.8;
      pan.connect(bus);
      const f1 = filt(ctx, 'bandpass', 750 + r() * 200, 5, pan);
      const f2 = filt(ctx, 'bandpass', 1250 + r() * 300, 6, pan);
      for (let k = 0; k < n; k++) {
        const b = start + k * (0.17 + r() * 0.05);
        const o = ctx.createOscillator();
        o.type = 'sawtooth';
        o.frequency.setValueAtTime(base * (1.1 - k * 0.025), b);
        o.frequency.linearRampToValueAtTime(base * (0.95 - k * 0.025), b + 0.11);
        const g = ctx.createGain();
        ad(g.gain, b, 0.12, 0.015, 0.1, 'lin');
        o.connect(g);
        g.connect(f1);
        g.connect(f2);
        o.start(b);
        o.stop(b + 0.14);
      }
    }
    return 2;
  },
  grito(ctx, out, t, r) {
    const dur = 1.1;
    const bus = gainNode(ctx, 0.6, out);
    const o = ctx.createOscillator();
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(420, t);
    o.frequency.linearRampToValueAtTime(560, t + 0.25);
    o.frequency.linearRampToValueAtTime(380, t + dur);
    const vib = ctx.createOscillator();
    vib.frequency.value = 6.5;
    const vg = ctx.createGain();
    vg.gain.value = 18;
    vib.connect(vg).connect(o.frequency);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.5, t + 0.06);
    g.gain.setValueAtTime(0.5, t + dur * 0.7);
    g.gain.linearRampToValueAtTime(0.0001, t + dur);
    const d = shaper(ctx, 1.8, bus);
    for (const [f, q, v] of [[900, 6, 1], [1400, 7, 0.7], [2800, 8, 0.4]] as const) {
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = f;
      bp.Q.value = q;
      const fg = gainNode(ctx, v, d);
      g.connect(bp).connect(fg);
    }
    o.connect(g);
    const ng = ctx.createGain();
    ng.gain.value = 0.05;
    ng.connect(g);
    noise(ctx, ng, t, dur, 'white', r() * 3);
    o.start(t);
    vib.start(t);
    o.stop(t + dur + 0.05);
    vib.stop(t + dur + 0.05);
    return dur;
  },
  explosion(ctx, out, t, r) {
    S.boom(ctx, out, t, r);
    const g = ctx.createGain();
    ad(g.gain, t, 1, 0.003, 1.2);
    const lp = filt(ctx, 'lowpass', 5000, 0.5, out);
    lp.frequency.setValueAtTime(6000, t);
    lp.frequency.exponentialRampToValueAtTime(300, t + 1.2);
    g.connect(lp);
    noise(ctx, g, t, 1.3, 'white', r() * 3);
    // crepitar
    for (let k = 0; k < 14; k++) {
      const b = t + 0.2 + r() * 1.4;
      const cg = ctx.createGain();
      ad(cg.gain, b, 0.25 * r(), 0.001, 0.03);
      cg.connect(out);
      noise(ctx, cg, b, 0.05, 'white', r() * 3);
    }
    return 2.8;
  },
  telefono(ctx, out, t) {
    for (let ring = 0; ring < 2; ring++) {
      const b = t + ring * 1.4;
      const g = ctx.createGain();
      g.gain.value = 0;
      for (let k = 0; k < 20; k++) {
        g.gain.setValueAtTime(0.22, b + k * 0.05);
        g.gain.setValueAtTime(0, b + k * 0.05 + 0.025);
      }
      g.connect(out);
      for (const f of [440, 480]) {
        const o = ctx.createOscillator();
        o.frequency.value = f;
        o.connect(g);
        o.start(b);
        o.stop(b + 1.0);
      }
    }
    return 2.4;
  },
  reloj(ctx, out, t, r) {
    for (let k = 0; k < 4; k++) {
      const b = t + k * 0.5;
      const bp = filt(ctx, 'bandpass', k % 2 ? 2400 : 3200, 8, out);
      const g = ctx.createGain();
      ad(g.gain, b, 0.9, 0.0005, 0.03);
      g.connect(bp);
      noise(ctx, g, b, 0.04, 'white', r() * 3);
    }
    return 2;
  },
  disco(ctx, out, t, r) {
    // Rayado de disco (parada cómica)
    const dur = 0.5;
    const bp = filt(ctx, 'bandpass', 1200, 1.5, out);
    bp.frequency.setValueAtTime(2500, t);
    bp.frequency.exponentialRampToValueAtTime(300, t + dur * 0.5);
    bp.frequency.exponentialRampToValueAtTime(1800, t + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.9, t + 0.03);
    g.gain.linearRampToValueAtTime(0.0001, t + dur);
    g.connect(bp);
    noise(ctx, g, t, dur, 'white', r() * 3);
    const o = ctx.createOscillator();
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(600, t);
    o.frequency.exponentialRampToValueAtTime(90, t + dur * 0.5);
    o.frequency.exponentialRampToValueAtTime(500, t + dur);
    const og = ctx.createGain();
    ad(og.gain, t, 0.15, 0.01, dur);
    o.connect(og).connect(filt(ctx, 'lowpass', 1500, 1, out));
    o.start(t);
    o.stop(t + dur + 0.05);
    return dur;
  },
};

/** Duración aproximada de cada efecto (para la interfaz). */
export const SFX_DURATION: Partial<Record<SfxKind, number>> = {
  whoosh: 0.55, golpe: 0.35, boom: 2.6, pop: 0.12, ding: 1.7, campana: 3.4, click: 0.06, riser: 2, latido: 1.8, trueno: 3.8,
  puerta: 1.1, pasos: 1.8, glitch: 0.4, camara: 0.3, notificacion: 0.55, error: 0.6, dinero: 1.1, tension: 3, magia: 1.4,
  risas: 2, grito: 1.1, explosion: 2.8, telefono: 2.4, reloj: 2, disco: 0.5,
};

/** Programa un efecto en un contexto de audio (offline o en vivo). */
export function scheduleSfx(ctx: Ctx, kind: SfxKind, out: AudioNode, t: number, volume: number, seed = 1): number {
  if (kind === 'personalizado') return 0;
  const fn = S[kind];
  if (!fn) return 0;
  const g = ctx.createGain();
  g.gain.value = volume;
  g.connect(out);
  return fn(ctx, g, Math.max(0, t), rng(seed));
}

let previewCtx: AudioContext | null = null;
/** Escucha un efecto en la interfaz. */
export async function previewSfx(kind: SfxKind, volume = 0.8) {
  if (!previewCtx) previewCtx = new AudioContext();
  if (previewCtx.state === 'suspended') await previewCtx.resume();
  scheduleSfx(previewCtx, kind, previewCtx.destination, previewCtx.currentTime + 0.02, volume, Date.now() & 0xffff);
}
