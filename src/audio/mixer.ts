// Mezclador final: voz procesada, música con "ducking", efectos programados y ambiente.
import type { Project, SfxKind } from '../types';
import type { Timeline } from '../engine/timeline';
import { scheduleSfx, noiseBuffer, impulse } from './sfx';
import { seedFrom } from '../util/math';

export interface MixSources {
  voices: Map<string, AudioBuffer>; // por id de escena
  music: AudioBuffer | null; // banda sonora generada o propia
  musicIsCustom: boolean;
  customSfx: Map<string, AudioBuffer>; // por id de recurso
}

export const MIX_RATE = 44100;

/** Momentos de destello de la tormenta (coinciden con lightningFlash del motor 3D). */
function lightningTimes(a: number, b: number): number[] {
  const out: number[] = [];
  const period = 3.7;
  for (let k = Math.floor(a / period); k * period < b; k++) {
    const t = k * period + ((Math.sin(k * 91.7) + 1) / 2) * 1.5;
    if (t >= a && t < b) out.push(t);
  }
  return out;
}

interface Interval {
  a: number;
  b: number;
}

export function speechIntervals(p: Project, tl: Timeline): Interval[] {
  const iv: Interval[] = [];
  for (const ts of tl.scenes) {
    if (ts.scene.voice.source === 'ninguna' || ts.speechEnd <= ts.speechStart) continue;
    iv.push({ a: ts.start + ts.speechStart, b: ts.start + ts.speechEnd });
  }
  const merged: Interval[] = [];
  for (const i of iv) {
    const last = merged[merged.length - 1];
    if (last && i.a - last.b < 0.7) last.b = Math.max(last.b, i.b);
    else merged.push({ ...i });
  }
  void p;
  return merged;
}

export async function renderMix(p: Project, tl: Timeline, src: MixSources, sampleRate = MIX_RATE): Promise<AudioBuffer> {
  const s = p.settings;
  const total = tl.total;
  const ctx = new OfflineAudioContext(2, Math.max(1, Math.ceil(total * sampleRate)), sampleRate);

  // Máster con limitador
  const master = ctx.createGain();
  master.gain.value = 1;
  const lim = ctx.createDynamicsCompressor();
  lim.threshold.value = -4;
  lim.knee.value = 2;
  lim.ratio.value = 14;
  lim.attack.value = 0.002;
  lim.release.value = 0.12;
  master.connect(lim).connect(ctx.destination);

  const roomRev = ctx.createConvolver();
  roomRev.buffer = impulse(ctx, 0.8, 4);
  roomRev.connect(master);

  // ---------------- Voz: filtro, ecualización "de radio", compresión
  const vIn = ctx.createGain();
  const hp = ctx.createBiquadFilter();
  hp.type = 'highpass';
  hp.frequency.value = 75;
  const warm = ctx.createBiquadFilter();
  warm.type = 'lowshelf';
  warm.frequency.value = 140;
  warm.gain.value = 2.5;
  const mud = ctx.createBiquadFilter();
  mud.type = 'peaking';
  mud.frequency.value = 350;
  mud.Q.value = 1;
  mud.gain.value = -2;
  const pres = ctx.createBiquadFilter();
  pres.type = 'peaking';
  pres.frequency.value = 3200;
  pres.Q.value = 0.8;
  pres.gain.value = 3;
  const air = ctx.createBiquadFilter();
  air.type = 'highshelf';
  air.frequency.value = 9000;
  air.gain.value = 1.5;
  const vComp = ctx.createDynamicsCompressor();
  vComp.threshold.value = -22;
  vComp.knee.value = 6;
  vComp.ratio.value = 3.5;
  vComp.attack.value = 0.004;
  vComp.release.value = 0.14;
  const vOut = ctx.createGain();
  vOut.gain.value = 1.35 * s.voice.volume;
  vIn.connect(hp).connect(warm).connect(mud).connect(pres).connect(air).connect(vComp).connect(vOut).connect(master);
  const vSend = ctx.createGain();
  vSend.gain.value = 0.06;
  vOut.connect(vSend).connect(roomRev);

  for (const ts of tl.scenes) {
    const buf = src.voices.get(ts.scene.id);
    if (!buf || !ts.hasVoiceAudio) continue;
    const when = ts.start + ts.voiceOffset;
    const n = ctx.createBufferSource();
    n.buffer = buf;
    n.connect(vIn);
    const end = ts.start + ts.dur + 0.12;
    n.start(Math.max(0, when), Math.max(0, -when));
    n.stop(Math.min(total, end));
  }

  // ---------------- Música con ducking
  if (src.music && s.music.style !== 'ninguna') {
    const mGain = ctx.createGain();
    mGain.gain.value = s.music.volume;
    const duck = ctx.createGain();
    duck.gain.value = 1;
    const n = ctx.createBufferSource();
    n.buffer = src.music;
    if (src.musicIsCustom) {
      n.loop = true;
      duck.gain.setValueAtTime(1, Math.max(0, total - 1.2));
      duck.gain.linearRampToValueAtTime(0.0001, total);
    }
    n.connect(mGain).connect(duck).connect(master);
    n.start(0);
    if (s.music.ducking) {
      const low = 0.38;
      const ivs = speechIntervals(p, tl);
      const g = duck.gain;
      g.setValueAtTime(1, 0);
      for (const iv of ivs) {
        const a = Math.max(0, iv.a - 0.15);
        g.setTargetAtTime(low, a, 0.06);
        g.setTargetAtTime(1, iv.b + 0.05, 0.22);
      }
      if (src.musicIsCustom) {
        g.setTargetAtTime(0.0001, Math.max(0, total - 1.2), 0.3);
      }
    }
  }

  // ---------------- Efectos
  const fx = ctx.createGain();
  fx.gain.value = s.sfxVolume;
  fx.connect(master);
  const fxSend = ctx.createGain();
  fxSend.gain.value = 0.12;
  fx.connect(fxSend).connect(roomRev);

  const play = (kind: SfxKind, at: number, vol: number, seed: number, assetId?: string | null) => {
    if (at >= total) return;
    if (kind === 'personalizado') {
      const b = assetId ? src.customSfx.get(assetId) : null;
      if (!b) return;
      const n = ctx.createBufferSource();
      n.buffer = b;
      const g = ctx.createGain();
      g.gain.value = vol;
      n.connect(g).connect(fx);
      n.start(Math.max(0, at));
      return;
    }
    scheduleSfx(ctx, kind, fx, at, vol, seed);
  };

  for (const ts of tl.scenes) {
    const sc = ts.scene;
    const seed = seedFrom(sc.id);
    sc.sfx.forEach((e, i) => play(e.kind, ts.start + Math.max(0, Math.min(e.at, ts.dur)), e.volume, seed + i, e.assetId));
    if (s.autoSfx) {
      const has = (k: SfxKind, from: number, to: number) => sc.sfx.some((e) => e.kind === k && e.at >= from && e.at <= to);
      if (ts.index > 0 && sc.transition !== 'corte' && !has('whoosh', -1, 0.6)) play('whoosh', ts.start - 0.28, 0.5, seed + 50);
      if (sc.vfx.includes('impacto') && !has('golpe', 0, 0.5) && !has('boom', 0, 0.5)) play('golpe', ts.start + 0.05, 0.9, seed + 51);
      if (sc.vfx.includes('glitch') && !has('glitch', 0, 0.5)) play('glitch', ts.start + 0.02, 0.5, seed + 52);
      if (sc.vfx.includes('destello') && !has('camara', 0, 0.5)) play('whoosh', ts.start, 0.35, seed + 53);
      if (sc.vfx.includes('dinero') && !has('dinero', 0, 1)) play('dinero', ts.start + 0.25, 0.6, seed + 54);
      if (sc.vfx.includes('corazones') && !has('magia', 0, 1)) play('magia', ts.start + 0.2, 0.35, seed + 55);
      if (sc.vfx.includes('temblor') && !has('boom', 0, 1)) play('boom', ts.start + 0.02, 0.5, seed + 56);
      if (sc.vfx.includes('confeti') && !has('pop', 0, 1)) for (let k = 0; k < 4; k++) play('pop', ts.start + 0.1 + k * 0.09, 0.4, seed + 57 + k);
      if (sc.vfx.includes('alerta') && !has('error', 0, 1)) play('notificacion', ts.start + 0.1, 0.4, seed + 62);
      // Ambiente: lluvia y truenos sincronizados con los relámpagos
      const w = sc.env.weather;
      if (w === 'lluvia' || w === 'tormenta' || sc.vfx.includes('lluvia')) {
        const n = ctx.createBufferSource();
        n.buffer = noiseBuffer(ctx, 'pink', 4);
        n.loop = true;
        const f = ctx.createBiquadFilter();
        f.type = 'bandpass';
        f.frequency.value = 2500;
        f.Q.value = 0.4;
        const g = ctx.createGain();
        const a = ts.start;
        const b = Math.min(total, ts.start + ts.dur);
        g.gain.setValueAtTime(0.0001, a);
        g.gain.linearRampToValueAtTime(w === 'tormenta' ? 0.22 : 0.16, a + 0.3);
        g.gain.setValueAtTime(w === 'tormenta' ? 0.22 : 0.16, Math.max(a + 0.3, b - 0.3));
        g.gain.linearRampToValueAtTime(0.0001, b);
        n.connect(f).connect(g).connect(fx);
        n.start(a, (seed % 300) / 100);
        n.stop(b + 0.05);
      }
      if (w === 'tormenta' && !sc.sfx.some((e) => e.kind === 'trueno')) {
        lightningTimes(ts.start, ts.start + ts.dur).forEach((t, k) => play('trueno', t + 0.15, 0.55, seed + 70 + k));
      }
    }
  }

  const out = await ctx.startRendering();
  // Normalización final suave
  let pk = 0;
  for (let c = 0; c < out.numberOfChannels; c++) {
    const d = out.getChannelData(c);
    for (let i = 0; i < d.length; i++) pk = Math.max(pk, Math.abs(d[i]));
  }
  if (pk > 0.001) {
    const k = pk > 0.97 ? 0.97 / pk : pk < 0.7 ? Math.min(2, 0.92 / pk) : 1;
    if (k !== 1) {
      for (let c = 0; c < out.numberOfChannels; c++) {
        const d = out.getChannelData(c);
        for (let i = 0; i < d.length; i++) d[i] *= k;
      }
    }
  }
  return out;
}
