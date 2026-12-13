// Subtítulos grandes y animados estilo Shorts, con la palabra actual resaltada.
import type { ProjectSettings, SceneTitle, SubFont } from '../types';
import { clamp, ease } from '../util/math';
import type { Timeline } from './timeline';

type Ctx = CanvasRenderingContext2D;

export interface SubWord {
  text: string;
  start: number;
  end: number;
}
export interface SubChunk {
  start: number;
  end: number;
  words: SubWord[];
  sceneIndex: number;
}

function syllables(w: string): number {
  const m = w
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .match(/[aeiouy]+/g);
  return Math.max(1, m ? m.length : 1);
}

export function wordTimings(text: string, start: number, end: number): SubWord[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (!words.length || end <= start) return [];
  const weights = words.map((w) => syllables(w) + 0.6);
  const pauses = words.map((w): number => (/[.!?…]["»”)]?$/.test(w) ? 1.8 : /[,;:]["»”)]?$/.test(w) ? 1.0 : 0));
  const total = weights.reduce((a, b) => a + b, 0) + pauses.slice(0, -1).reduce((a: number, b) => a + b, 0);
  const unit = (end - start) / total;
  let t = start;
  return words.map((w, i) => {
    const s = t;
    const e = t + weights[i] * unit;
    t = e + (i < words.length - 1 ? pauses[i] * unit : 0);
    return { text: w, start: s, end: e };
  });
}

export function buildSubtitleTrack(tl: Timeline, s: ProjectSettings): SubChunk[] {
  const out: SubChunk[] = [];
  const per = Math.max(1, Math.round(s.subtitles.wordsPerChunk));
  for (const ts of tl.scenes) {
    const text = (ts.scene.subtitle ?? ts.scene.text).trim();
    if (!text) continue;
    const start = ts.start + ts.speechStart;
    const end = ts.start + Math.max(ts.speechStart + 0.4, ts.speechEnd);
    const words = wordTimings(text, start, end);
    let cur: SubWord[] = [];
    const flush = () => {
      if (!cur.length) return;
      out.push({ start: cur[0].start, end: cur[cur.length - 1].end, words: cur, sceneIndex: ts.index });
      cur = [];
    };
    for (const w of words) {
      cur.push(w);
      const brk = /[.!?…,;:]["»”)]?$/.test(w.text);
      const len = cur.reduce((a, x) => a + x.text.length, 0);
      if (cur.length >= per || brk || len > 18) flush();
    }
    flush();
  }
  // cada bloque permanece hasta que empieza el siguiente (máx. 0.6 s de espera)
  for (let i = 0; i < out.length; i++) {
    const next = out[i + 1];
    const sceneEnd = tl.scenes[out[i].sceneIndex].start + tl.scenes[out[i].sceneIndex].dur;
    out[i].end = next ? Math.min(next.start, out[i].end + 0.6) : Math.min(sceneEnd, out[i].end + 0.6);
  }
  return out;
}

const FONT_WEIGHT: Record<SubFont, string> = { Montserrat: '900', Anton: '400', Bangers: '400', Inter: '800' };

export function fontString(f: SubFont, px: number) {
  return `${FONT_WEIGHT[f]} ${Math.round(px)}px "${f}", "Arial Black", Impact, sans-serif`;
}

export function drawSubtitles(ctx: Ctx, W: number, H: number, t: number, track: SubChunk[], s: ProjectSettings) {
  const cfg = s.subtitles;
  if (!cfg.enabled || !track.length) return;
  // búsqueda binaria del bloque activo
  let lo = 0;
  let hi = track.length - 1;
  let idx = -1;
  while (lo <= hi) {
    const m = (lo + hi) >> 1;
    if (track[m].start <= t) {
      idx = m;
      lo = m + 1;
    } else hi = m - 1;
  }
  if (idx < 0) return;
  const ch = track[idx];
  if (t > ch.end) return;
  const style = cfg.style;
  const font = style === 'impacto' ? 'Anton' : style === 'comic' ? 'Bangers' : cfg.font;
  const base = W * 0.083 * cfg.size * (font === 'Anton' || font === 'Bangers' ? 1.12 : 1) * (style === 'impacto' ? 1.15 : 1);
  const upper = cfg.uppercase || style === 'impacto';
  // sin comillas ni rayas de diálogo: en pantalla solo se ven las palabras
  const words = ch.words.map((w) => {
    // '"¡ya!".' → 'ya!' (sin el punto que queda tras cerrar comillas)
    const clean = w.text.replace(/["«»“”—–]/g, '').replace(/([!?…])[.,]$/, '$1') || w.text;
    return upper ? clean.toLocaleUpperCase('es-ES') : clean;
  });

  ctx.save();
  ctx.font = fontString(font, base);
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  // Separación extra: el trazo y el "pop" de la palabra activa no deben comerse el espacio
  const space = ctx.measureText(' ').width + base * 0.22;
  const maxW = W * 0.86;
  // reparto en líneas
  const lines: { idx: number[]; w: number }[] = [];
  let cur: number[] = [];
  let cw = 0;
  words.forEach((w, i) => {
    const ww = ctx.measureText(w).width;
    if (cur.length && cw + space + ww > maxW) {
      lines.push({ idx: cur, w: cw });
      cur = [];
      cw = 0;
    }
    cw += (cur.length ? space : 0) + ww;
    cur.push(i);
  });
  if (cur.length) lines.push({ idx: cur, w: cw });
  // si alguna línea es demasiado ancha (palabra larga), reducimos
  const widest = Math.max(...lines.map((l) => l.w));
  let scaleFit = widest > maxW ? maxW / widest : 1;
  const lineH = base * 1.18;
  const cx = W / 2;
  const cy = H * cfg.position;

  // animación de aparición
  const at = t - ch.start;
  let sc = 1;
  let dy = 0;
  let alpha = 1;
  if (cfg.animation === 'pop') sc = 0.72 + 0.28 * ease.outBack(clamp(at / 0.16));
  else if (cfg.animation === 'rebote') sc = 0.5 + 0.5 * ease.outElastic(clamp(at / 0.45));
  else if (cfg.animation === 'deslizar') {
    dy = (1 - ease.outCubic(clamp(at / 0.18))) * base * 0.6;
    alpha = clamp(at / 0.12);
  }
  ctx.globalAlpha = alpha;
  ctx.translate(cx, cy + dy);
  ctx.scale(sc * scaleFit, sc * scaleFit);
  if (style === 'comic') ctx.rotate(((idx % 3) - 1) * 0.03);

  const totalH = lines.length * lineH;
  const stroke = base * (style === 'minimal' ? 0 : style === 'neon' ? 0.06 : style === 'contorno' ? 0.22 : 0.17);
  lines.forEach((ln, li) => {
    let x = -ln.w / 2;
    const y = -totalH / 2 + lineH * (li + 0.5);
    for (const i of ln.idx) {
      const w = words[i];
      const wd = ch.words[i];
      const ww = ctx.measureText(w).width;
      const active = t >= wd.start && t < (ch.words[i + 1]?.start ?? ch.end);
      const spoken = t >= wd.end;
      drawWord(ctx, w, x, y, ww, base, stroke, active, spoken, (t - wd.start) / Math.max(0.05, wd.end - wd.start), style, cfg.color, cfg.highlight, t - wd.start);
      x += ww + space;
    }
  });
  ctx.restore();
  scaleFit = 1;
}

function drawWord(
  ctx: Ctx,
  w: string,
  x: number,
  y: number,
  ww: number,
  base: number,
  stroke: number,
  active: boolean,
  spoken: boolean,
  prog: number,
  style: ProjectSettings['subtitles']['style'],
  color: string,
  hl: string,
  sinceStart: number,
) {
  ctx.save();
  let fill = color;
  let pop = 1;
  if (style === 'shorts' || style === 'impacto' || style === 'comic') {
    if (active) {
      fill = hl;
      pop = 1 + 0.1 * (1 - ease.outCubic(clamp(sinceStart / 0.15)));
      pop = Math.max(pop, 1.04);
    }
    if (style === 'comic' && !active) fill = '#ffffff';
  } else if (style === 'minimal') {
    ctx.globalAlpha *= active || spoken ? 1 : 0.7;
  } else if (style === 'neon') {
    fill = active ? '#ffffff' : color;
  }
  ctx.translate(x + ww / 2, y);
  ctx.scale(pop, pop);
  ctx.translate(-ww / 2, 0);
  ctx.lineJoin = 'round';
  ctx.miterLimit = 2;

  if (style === 'caja' && active) {
    const pad = base * 0.14;
    ctx.fillStyle = hl;
    roundRect(ctx, -pad, -base * 0.62, ww + pad * 2, base * 1.2, base * 0.18);
    ctx.fill();
    fill = '#111111';
  }
  if (style === 'neon') {
    ctx.shadowColor = hl;
    ctx.shadowBlur = base * (active ? 0.6 : 0.35);
    ctx.fillStyle = fill;
    ctx.fillText(w, 0, 0);
    ctx.fillText(w, 0, 0);
    ctx.restore();
    return;
  }
  if (stroke > 0 && !(style === 'caja' && active)) {
    ctx.shadowColor = 'rgba(0,0,0,0.55)';
    ctx.shadowBlur = base * 0.12;
    ctx.shadowOffsetY = base * 0.06;
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = stroke;
    ctx.strokeText(w, 0, 0);
    ctx.shadowColor = 'transparent';
  } else if (style === 'minimal') {
    ctx.shadowColor = 'rgba(0,0,0,0.7)';
    ctx.shadowBlur = base * 0.25;
    ctx.shadowOffsetY = base * 0.04;
  }
  if (style === 'karaoke') {
    ctx.fillStyle = color;
    ctx.fillText(w, 0, 0);
    const p = spoken ? 1 : active ? clamp(prog) : 0;
    if (p > 0) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(-2, -base, ww * p + 2, base * 2);
      ctx.clip();
      ctx.fillStyle = hl;
      ctx.fillText(w, 0, 0);
      ctx.restore();
    }
  } else {
    ctx.fillStyle = fill;
    ctx.fillText(w, 0, 0);
  }
  ctx.restore();
}

function roundRect(ctx: Ctx, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/** Rótulos de escena ("3 AÑOS DESPUÉS..."). */
export function drawTitle(ctx: Ctx, W: number, H: number, title: SceneTitle, lt: number, dur: number) {
  const text = title.text.trim();
  if (!text) return;
  const y = title.position === 'arriba' ? H * 0.17 : title.position === 'abajo' ? H * 0.84 : H * 0.42;
  const out = clamp((dur - lt) / 0.25);
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  const maxW = W * 0.88;
  switch (title.style) {
    case 'impacto': {
      const s = ease.outBack(clamp(lt / 0.25));
      let px = W * 0.13;
      ctx.font = fontString('Anton', px);
      const tw = ctx.measureText(text.toUpperCase()).width;
      if (tw > maxW) px *= maxW / tw;
      ctx.font = fontString('Anton', px);
      ctx.globalAlpha = out;
      ctx.translate(W / 2 + Math.sin(lt * 60) * (lt < 0.25 ? 6 : 0), y);
      ctx.scale(s, s);
      ctx.rotate(-0.04);
      ctx.lineWidth = px * 0.18;
      ctx.strokeStyle = '#000';
      ctx.strokeText(text.toUpperCase(), 0, 0);
      ctx.fillStyle = '#ffe100';
      ctx.fillText(text.toUpperCase(), 0, 0);
      break;
    }
    case 'maquina': {
      const n = Math.floor(clamp(lt / Math.max(0.6, Math.min(dur * 0.6, text.length * 0.05))) * text.length);
      const shown = text.slice(0, n) + (Math.floor(lt * 3) % 2 ? '▌' : ' ');
      let px = W * 0.065;
      ctx.font = `700 ${px}px "Courier New", monospace`;
      const tw = ctx.measureText(text + '▌').width;
      if (tw > maxW) px *= maxW / tw;
      ctx.font = `700 ${px}px "Courier New", monospace`;
      ctx.globalAlpha = out;
      ctx.fillStyle = 'rgba(0,0,0,0.75)';
      const bw = ctx.measureText(text + '▌').width + px;
      ctx.fillRect(W / 2 - bw / 2, y - px * 0.85, bw, px * 1.7);
      ctx.fillStyle = '#f5f5f5';
      ctx.textAlign = 'left';
      ctx.fillText(shown, W / 2 - bw / 2 + px / 2, y);
      break;
    }
    case 'neon': {
      let px = W * 0.1;
      ctx.font = fontString('Montserrat', px);
      const tw = ctx.measureText(text).width;
      if (tw > maxW) px *= maxW / tw;
      ctx.font = fontString('Montserrat', px);
      const flick = lt < 0.4 ? (Math.floor(lt * 20) % 3 ? 1 : 0.3) : 1;
      ctx.globalAlpha = out * flick;
      ctx.shadowColor = '#ff2bd6';
      ctx.shadowBlur = px * 0.5;
      ctx.fillStyle = '#ffe6fb';
      ctx.fillText(text, W / 2, y);
      ctx.shadowColor = '#19e3ff';
      ctx.fillText(text, W / 2, y);
      break;
    }
    case 'cine': {
      let px = W * 0.07;
      ctx.font = `400 ${px}px "Anton", sans-serif`;
      const spaced = text.toUpperCase().split('').join(' ');
      const tw = ctx.measureText(spaced).width;
      if (tw > maxW) px *= maxW / tw;
      ctx.font = `400 ${px}px "Anton", sans-serif`;
      ctx.globalAlpha = clamp(lt / 0.6) * out;
      ctx.fillStyle = '#f8f4ea';
      ctx.shadowColor = 'rgba(0,0,0,0.8)';
      ctx.shadowBlur = px * 0.4;
      ctx.fillText(spaced, W / 2, y);
      ctx.fillRect(W / 2 - tw * 0.3, y + px * 0.85, tw * 0.6 * ease.outCubic(clamp(lt / 0.8)), Math.max(2, px * 0.05));
      break;
    }
    case 'comic': {
      const s = ease.outElastic(clamp(lt / 0.5));
      let px = W * 0.11;
      ctx.font = fontString('Bangers', px);
      const tw = ctx.measureText(text).width;
      if (tw > maxW * 0.85) px *= (maxW * 0.85) / tw;
      ctx.font = fontString('Bangers', px);
      const bw = ctx.measureText(text).width;
      ctx.globalAlpha = out;
      ctx.translate(W / 2, y);
      ctx.scale(s, s);
      ctx.rotate(-0.05);
      ctx.beginPath();
      const R = bw * 0.62;
      for (let i = 0; i < 24; i++) {
        const a = (i / 24) * Math.PI * 2;
        const rr = i % 2 ? R * 0.82 : R;
        ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr * 0.55);
      }
      ctx.closePath();
      ctx.fillStyle = '#ffd400';
      ctx.fill();
      ctx.lineWidth = px * 0.08;
      ctx.strokeStyle = '#000';
      ctx.stroke();
      ctx.fillStyle = '#e11d48';
      ctx.lineWidth = px * 0.12;
      ctx.strokeText(text, 0, 0);
      ctx.fillText(text, 0, 0);
      break;
    }
  }
  ctx.restore();
}
