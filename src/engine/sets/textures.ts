// Texturas procedurales generadas en canvas (sin descargas): madera, baldosas, ladrillo,
// césped, arena, asfalto, pintura, papel pintado, ventanas iluminadas, pizarra, libros...
import * as THREE from 'three';
import { rng } from '../../util/math';

const cache = new Map<string, THREE.Texture>();

type Painter = (ctx: CanvasRenderingContext2D, s: number, r: () => number) => void;

function make(key: string, size: number, paint: Painter, opts: { repeat?: [number, number]; srgb?: boolean } = {}): THREE.Texture {
  const k = `${key}|${size}|${opts.repeat?.join('x') ?? ''}`;
  const hit = cache.get(k);
  if (hit) return hit;
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const ctx = c.getContext('2d')!;
  paint(ctx, size, rng(key.length * 977 + size));
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  if (opts.repeat) tex.repeat.set(opts.repeat[0], opts.repeat[1]);
  if (opts.srgb !== false) tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  cache.set(k, tex);
  return tex;
}

/** Clona una textura cacheada con otro "repeat" sin regenerar el canvas. */
export function rep(tex: THREE.Texture, x: number, y: number): THREE.Texture {
  const t = tex.clone();
  t.repeat.set(x, y);
  t.needsUpdate = true;
  return t;
}

/** Ruido de valor periódico (enlosable) en una matriz size×size, valores 0..1. */
export function periodicNoise(size: number, basePeriod: number, octaves: number, seed: number): Float32Array {
  const r = rng(seed * 7919 + 13);
  const out = new Float32Array(size * size);
  let norm = 0;
  let amp = 1;
  let P = Math.max(1, Math.round(basePeriod));
  for (let o = 0; o < octaves; o++) {
    const lat = new Float32Array(P * P);
    for (let i = 0; i < lat.length; i++) lat[i] = r();
    for (let y = 0; y < size; y++) {
      const fy = (y / size) * P;
      const yi = Math.floor(fy);
      const ty = fy - yi;
      const v = ty * ty * (3 - 2 * ty);
      const y0 = (yi % P) * P;
      const y1 = ((yi + 1) % P) * P;
      for (let x = 0; x < size; x++) {
        const fx = (x / size) * P;
        const xi = Math.floor(fx);
        const tx = fx - xi;
        const u = tx * tx * (3 - 2 * tx);
        const x0 = xi % P;
        const x1 = (xi + 1) % P;
        const a = lat[y0 + x0];
        const b = lat[y0 + x1];
        const c = lat[y1 + x0];
        const d = lat[y1 + x1];
        out[y * size + x] += amp * ((a + (b - a) * u) * (1 - v) + (c + (d - c) * u) * v);
      }
    }
    norm += amp;
    amp *= 0.5;
    P *= 2;
  }
  for (let i = 0; i < out.length; i++) out[i] /= norm;
  return out;
}

function noiseFill(ctx: CanvasRenderingContext2D, s: number, base: [number, number, number], amp: number, scale: number, seed = 0) {
  const img = ctx.createImageData(s, s);
  const d = img.data;
  const n = periodicNoise(s, Math.max(2, scale), 4, seed);
  // grano fino con semilla fija: la misma textura en la vista previa y en el vídeo exportado
  const r = rng(seed * 7919 + s);
  for (let i = 0; i < s * s; i++) {
    const v = (n[i] - 0.5) * amp * 1.6 + (r() - 0.5) * amp * 0.25;
    d[i * 4] = base[0] + v;
    d[i * 4 + 1] = base[1] + v;
    d[i * 4 + 2] = base[2] + v;
    d[i * 4 + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
}

export function hexToRgb(hex: string): [number, number, number] {
  const n = parseInt(hex.replace('#', ''), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export const tex = {
  wood(tone = '#8a5a35') {
    return make('wood' + tone, 512, (ctx, s, r) => {
      const [R, G, B] = hexToRgb(tone);
      const planks = 6;
      const ph = s / planks;
      for (let i = 0; i < planks; i++) {
        const k = 0.82 + r() * 0.3;
        ctx.fillStyle = `rgb(${R * k},${G * k},${B * k})`;
        ctx.fillRect(0, i * ph, s, ph);
        // vetas
        for (let j = 0; j < 26; j++) {
          ctx.strokeStyle = `rgba(40,20,5,${0.05 + r() * 0.12})`;
          ctx.lineWidth = 0.6 + r() * 1.6;
          ctx.beginPath();
          const y0 = i * ph + r() * ph;
          ctx.moveTo(0, y0);
          for (let x = 0; x <= s; x += 32) ctx.lineTo(x, y0 + Math.sin(x * 0.02 + j) * 2.5 + (r() - 0.5) * 1.5);
          ctx.stroke();
        }
        // juntas
        ctx.fillStyle = 'rgba(20,10,0,0.55)';
        ctx.fillRect(0, i * ph, s, 2);
        const off = r() * s;
        ctx.fillRect(off, i * ph, 2, ph);
        // nudos
        if (r() > 0.5) {
          ctx.fillStyle = 'rgba(50,25,8,0.35)';
          ctx.beginPath();
          ctx.ellipse(r() * s, i * ph + ph / 2, 10 + r() * 10, 4 + r() * 3, 0, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    });
  },
  tiles(color = '#d9d4cc', grout = '#9b958c', n = 4, checker?: string) {
    return make(`tiles${color}${grout}${n}${checker ?? ''}`, 512, (ctx, s, r) => {
      ctx.fillStyle = grout;
      ctx.fillRect(0, 0, s, s);
      const t = s / n;
      const [R, G, B] = hexToRgb(color);
      const cB = checker ? hexToRgb(checker) : null;
      for (let y = 0; y < n; y++)
        for (let x = 0; x < n; x++) {
          const k = 0.93 + r() * 0.1;
          const base = cB && (x + y) % 2 ? cB : [R, G, B];
          ctx.fillStyle = `rgb(${base[0] * k},${base[1] * k},${base[2] * k})`;
          ctx.fillRect(x * t + 3, y * t + 3, t - 6, t - 6);
          const g = ctx.createLinearGradient(x * t, y * t, x * t + t, y * t + t);
          g.addColorStop(0, 'rgba(255,255,255,0.12)');
          g.addColorStop(1, 'rgba(0,0,0,0.06)');
          ctx.fillStyle = g;
          ctx.fillRect(x * t + 3, y * t + 3, t - 6, t - 6);
        }
    });
  },
  paint(color = '#e8e1d4') {
    return make('paint' + color, 256, (ctx, s) => noiseFill(ctx, s, hexToRgb(color), 14, 8, 3));
  },
  wallpaper(color = '#5b6b5a', stripe = '#6c7d6a') {
    return make(`wp${color}${stripe}`, 256, (ctx, s) => {
      noiseFill(ctx, s, hexToRgb(color), 8, 6, 5);
      ctx.fillStyle = stripe;
      for (let i = 0; i < 8; i++) ctx.fillRect(i * (s / 8), 0, s / 32, s);
      ctx.globalAlpha = 0.25;
      for (let i = 0; i < 8; i++) ctx.fillRect(i * (s / 8) + s / 16, 0, s / 64, s);
      ctx.globalAlpha = 1;
    });
  },
  brick(color = '#9a4a32') {
    return make('brick' + color, 512, (ctx, s, r) => {
      ctx.fillStyle = '#b8b0a4';
      ctx.fillRect(0, 0, s, s);
      const rows = 12;
      const bh = s / rows;
      const bw = s / 4;
      const [R, G, B] = hexToRgb(color);
      for (let y = 0; y < rows; y++) {
        const off = (y % 2) * (bw / 2);
        for (let x = -1; x < 5; x++) {
          const k = 0.75 + r() * 0.4;
          ctx.fillStyle = `rgb(${R * k},${G * k},${B * k})`;
          ctx.fillRect(x * bw + off + 3, y * bh + 3, bw - 6, bh - 6);
        }
      }
      ctx.globalAlpha = 0.25;
      noiseOverlay(ctx, s, r, 2500);
      ctx.globalAlpha = 1;
    });
  },
  concrete(color = '#8d8d8a') {
    return make('concrete' + color, 512, (ctx, s, r) => {
      noiseFill(ctx, s, hexToRgb(color), 40, 10, 7);
      ctx.globalAlpha = 0.2;
      noiseOverlay(ctx, s, r, 6000);
      ctx.globalAlpha = 1;
    });
  },
  asphalt() {
    return make('asphalt', 512, (ctx, s, r) => {
      noiseFill(ctx, s, [68, 69, 73], 26, 16, 11);
      for (let i = 0; i < 9000; i++) {
        const v = 52 + r() * 76;
        ctx.fillStyle = `rgba(${v},${v},${v},0.6)`;
        ctx.fillRect(r() * s, r() * s, 1.5, 1.5);
      }
    });
  },
  grass(color = '#4f7d2e') {
    return make('grass' + color, 512, (ctx, s, r) => {
      noiseFill(ctx, s, hexToRgb(color), 50, 6, 13);
      const [R, G, B] = hexToRgb(color);
      for (let i = 0; i < 14000; i++) {
        const k = 0.6 + r() * 0.8;
        ctx.strokeStyle = `rgba(${R * k},${G * k * 1.05},${B * k},0.7)`;
        ctx.lineWidth = 1;
        const x = r() * s;
        const y = r() * s;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + (r() - 0.5) * 4, y - 3 - r() * 6);
        ctx.stroke();
      }
    });
  },
  sand(color = '#d8bf8a') {
    return make('sand' + color, 512, (ctx, s, r) => {
      noiseFill(ctx, s, hexToRgb(color), 30, 5, 17);
      for (let i = 0; i < 20000; i++) {
        const v = r() > 0.5 ? 255 : 120;
        ctx.fillStyle = `rgba(${v},${v * 0.9},${v * 0.7},0.18)`;
        ctx.fillRect(r() * s, r() * s, 1, 1);
      }
    });
  },
  snow() {
    return make('snow', 256, (ctx, s) => noiseFill(ctx, s, [236, 241, 248], 22, 5, 19));
  },
  rock(color = '#6f6a63') {
    return make('rock' + color, 512, (ctx, s, r) => {
      noiseFill(ctx, s, hexToRgb(color), 70, 7, 23);
      ctx.globalAlpha = 0.3;
      for (let i = 0; i < 40; i++) {
        ctx.strokeStyle = 'rgba(30,28,25,0.8)';
        ctx.lineWidth = 1 + r() * 2;
        ctx.beginPath();
        let x = r() * s;
        let y = r() * s;
        ctx.moveTo(x, y);
        for (let j = 0; j < 6; j++) {
          x += (r() - 0.5) * 50;
          y += (r() - 0.5) * 50;
          ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    });
  },
  carpet(color = '#7a2e2e') {
    return make('carpet' + color, 256, (ctx, s, r) => {
      noiseFill(ctx, s, hexToRgb(color), 24, 20, 29);
      const [R, G, B] = hexToRgb(color);
      ctx.strokeStyle = `rgba(${Math.min(255, R + 60)},${Math.min(255, G + 50)},${Math.min(255, B + 40)},0.6)`;
      ctx.lineWidth = 6;
      ctx.strokeRect(14, 14, s - 28, s - 28);
      ctx.lineWidth = 2;
      ctx.strokeRect(30, 30, s - 60, s - 60);
      void r;
    });
  },
  fabric(color = '#5a6b8c') {
    return make('fabric' + color, 128, (ctx, s, r) => {
      noiseFill(ctx, s, hexToRgb(color), 18, 30, 31);
      ctx.globalAlpha = 0.08;
      for (let i = 0; i < s; i += 2) {
        ctx.fillStyle = '#000';
        ctx.fillRect(0, i, s, 1);
        ctx.fillRect(i, 0, 1, s);
      }
      ctx.globalAlpha = 1;
      void r;
    });
  },
  marble() {
    return make('marble', 512, (ctx, s, r) => {
      noiseFill(ctx, s, [228, 226, 222], 18, 4, 37);
      ctx.globalAlpha = 0.35;
      for (let i = 0; i < 14; i++) {
        ctx.strokeStyle = 'rgba(120,120,125,0.6)';
        ctx.lineWidth = 0.5 + r() * 2;
        ctx.beginPath();
        let x = r() * s;
        let y = 0;
        ctx.moveTo(x, y);
        while (y < s) {
          x += (r() - 0.5) * 40;
          y += 20 + r() * 30;
          ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    });
  },
  /** Fachada con ventanas (emisivas de noche). */
  windows(wallColor: string, night: boolean, seed: number) {
    return make(`win${wallColor}${night}${seed}`, 256, (ctx, s) => {
      const r = rng(seed);
      noiseFill(ctx, s, hexToRgb(wallColor), 16, 6, seed);
      const cols = 4;
      const rows = 4;
      const cw = s / cols;
      const rh = s / rows;
      for (let y = 0; y < rows; y++)
        for (let x = 0; x < cols; x++) {
          const lit = night ? r() > 0.45 : false;
          const warm = r() > 0.3;
          if (night) ctx.fillStyle = lit ? (warm ? `rgb(255,${190 + r() * 40},${110 + r() * 40})` : 'rgb(190,220,255)') : 'rgb(18,22,32)';
          else ctx.fillStyle = `rgb(${120 + r() * 40},${150 + r() * 40},${180 + r() * 30})`;
          ctx.fillRect(x * cw + cw * 0.2, y * rh + rh * 0.2, cw * 0.6, rh * 0.62);
          if (!night) {
            ctx.fillStyle = 'rgba(255,255,255,0.35)';
            ctx.fillRect(x * cw + cw * 0.2, y * rh + rh * 0.2, cw * 0.25, rh * 0.62);
          }
          ctx.fillStyle = 'rgba(0,0,0,0.25)';
          ctx.fillRect(x * cw + cw * 0.18, y * rh + rh * 0.8, cw * 0.64, rh * 0.04);
        }
    });
  },
  windowsEmissive(seed: number) {
    return make(`winE${seed}`, 256, (ctx, s) => {
      const r = rng(seed);
      ctx.fillStyle = '#000';
      ctx.fillRect(0, 0, s, s);
      const cols = 4;
      const rows = 4;
      const cw = s / cols;
      const rh = s / rows;
      for (let y = 0; y < rows; y++)
        for (let x = 0; x < cols; x++) {
          const lit = r() > 0.45;
          const warm = r() > 0.3;
          if (!lit) continue;
          ctx.fillStyle = warm ? `rgb(255,${180 + r() * 50},${100 + r() * 40})` : 'rgb(170,210,255)';
          ctx.fillRect(x * cw + cw * 0.2, y * rh + rh * 0.2, cw * 0.6, rh * 0.62);
        }
    });
  },
  blackboard() {
    return make('blackboard', 512, (ctx, s, r) => {
      noiseFill(ctx, s, [38, 62, 48], 20, 6, 41);
      ctx.strokeStyle = 'rgba(240,240,235,0.75)';
      ctx.lineWidth = 3;
      ctx.font = '42px "Comic Sans MS", cursive';
      ctx.fillStyle = 'rgba(240,240,235,0.8)';
      ctx.fillText('E = mc²', 40, 90);
      ctx.fillText('a² + b² = c²', 40, 170);
      ctx.font = '30px "Comic Sans MS", cursive';
      ctx.fillText('x = (-b ± √Δ) / 2a', 40, 240);
      ctx.beginPath();
      ctx.arc(380, 330, 70, 0, Math.PI * 2);
      ctx.moveTo(310, 330);
      ctx.lineTo(450, 330);
      ctx.stroke();
      for (let i = 0; i < 6; i++) {
        ctx.beginPath();
        ctx.moveTo(40 + r() * 200, 300 + i * 30);
        ctx.lineTo(120 + r() * 160, 300 + i * 30 + (r() - 0.5) * 6);
        ctx.stroke();
      }
    }, { srgb: true });
  },
  books(seed = 1) {
    return make('books' + seed, 256, (ctx, s) => {
      const r = rng(seed);
      ctx.fillStyle = '#2b1a10';
      ctx.fillRect(0, 0, s, s);
      const palette = ['#7f1d1d', '#1e3a8a', '#14532d', '#78350f', '#4c1d95', '#0f766e', '#a16207', '#334155', '#be185d'];
      let x = 0;
      while (x < s) {
        const w = 8 + r() * 18;
        const h = s * (0.65 + r() * 0.33);
        ctx.fillStyle = palette[Math.floor(r() * palette.length)];
        ctx.fillRect(x, s - h, w - 1, h);
        ctx.fillStyle = 'rgba(255,220,150,0.5)';
        ctx.fillRect(x + 2, s - h + h * 0.15, w - 5, 2);
        ctx.fillRect(x + 2, s - h + h * 0.75, w - 5, 2);
        x += w;
      }
    });
  },
  painting(seed = 1) {
    return make('painting' + seed, 256, (ctx, s) => {
      const r = rng(seed * 31);
      const hues = [r() * 360, r() * 360, r() * 360];
      const g = ctx.createLinearGradient(0, 0, 0, s);
      g.addColorStop(0, `hsl(${hues[0]},45%,70%)`);
      g.addColorStop(0.6, `hsl(${hues[1]},40%,55%)`);
      g.addColorStop(1, `hsl(${hues[2]},35%,35%)`);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, s, s);
      // paisaje abstracto
      ctx.fillStyle = `hsl(${hues[2]},30%,25%)`;
      ctx.beginPath();
      ctx.moveTo(0, s * 0.7);
      for (let x = 0; x <= s; x += 16) ctx.lineTo(x, s * (0.55 + Math.sin(x * 0.03 + seed) * 0.08 + r() * 0.03));
      ctx.lineTo(s, s);
      ctx.lineTo(0, s);
      ctx.fill();
      ctx.fillStyle = `hsla(${hues[0] + 40},80%,85%,0.9)`;
      ctx.beginPath();
      ctx.arc(s * (0.2 + r() * 0.6), s * 0.3, s * 0.08, 0, Math.PI * 2);
      ctx.fill();
    });
  },
  screen(kind: 'tv' | 'code' | 'chart' | 'monitor', seed = 1) {
    return make(`screen${kind}${seed}`, 256, (ctx, s) => {
      const r = rng(seed);
      if (kind === 'code') {
        ctx.fillStyle = '#0b1220';
        ctx.fillRect(0, 0, s, s);
        for (let y = 10; y < s; y += 12) {
          let x = 10 + Math.floor(r() * 3) * 12;
          const n = 2 + Math.floor(r() * 5);
          for (let i = 0; i < n; i++) {
            ctx.fillStyle = ['#60a5fa', '#f472b6', '#a3e635', '#fbbf24', '#e2e8f0'][Math.floor(r() * 5)];
            const w = 10 + r() * 40;
            ctx.fillRect(x, y, w, 5);
            x += w + 6;
          }
        }
      } else if (kind === 'chart') {
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(0, 0, s, s);
        ctx.strokeStyle = '#22c55e';
        ctx.lineWidth = 5;
        ctx.beginPath();
        let y = s * 0.8;
        ctx.moveTo(10, y);
        for (let x = 10; x < s; x += 20) {
          y -= (r() - 0.35) * 30;
          ctx.lineTo(x, y);
        }
        ctx.stroke();
      } else {
        const g = ctx.createLinearGradient(0, 0, s, s);
        g.addColorStop(0, '#1d4ed8');
        g.addColorStop(0.5, '#9333ea');
        g.addColorStop(1, '#f97316');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, s, s);
        ctx.fillStyle = 'rgba(255,255,255,0.85)';
        ctx.fillRect(0, s * 0.78, s, s * 0.14);
        ctx.fillStyle = '#b91c1c';
        ctx.fillRect(0, s * 0.78, s * 0.3, s * 0.14);
      }
    });
  },
  /** Vista por la ventana: cielo + siluetas de ciudad. */
  view(time: 'dia' | 'atardecer' | 'noche') {
    return make('view' + time, 512, (ctx, s, r) => {
      const g = ctx.createLinearGradient(0, 0, 0, s);
      if (time === 'dia') {
        g.addColorStop(0, '#5aa2e6');
        g.addColorStop(1, '#cfe6f7');
      } else if (time === 'atardecer') {
        g.addColorStop(0, '#3b4f8f');
        g.addColorStop(0.5, '#f08a4b');
        g.addColorStop(1, '#ffd29a');
      } else {
        g.addColorStop(0, '#04070f');
        g.addColorStop(1, '#1a2340');
      }
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, s, s);
      if (time === 'noche') {
        for (let i = 0; i < 120; i++) {
          ctx.fillStyle = `rgba(255,255,255,${r()})`;
          ctx.fillRect(r() * s, r() * s * 0.6, 1.5, 1.5);
        }
      } else {
        ctx.fillStyle = 'rgba(255,255,255,0.7)';
        for (let i = 0; i < 6; i++) {
          const cx = r() * s;
          const cy = s * (0.1 + r() * 0.3);
          for (let j = 0; j < 5; j++) {
            ctx.beginPath();
            ctx.ellipse(cx + j * 18, cy + (r() - 0.5) * 8, 26, 12, 0, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }
      // edificios
      let x = 0;
      while (x < s) {
        const w = 30 + r() * 60;
        const h = s * (0.25 + r() * 0.4);
        const c = time === 'noche' ? 18 + r() * 12 : time === 'atardecer' ? 70 + r() * 30 : 110 + r() * 50;
        ctx.fillStyle = `rgb(${c},${c * 1.02},${c * 1.12})`;
        ctx.fillRect(x, s - h, w, h);
        for (let wy = s - h + 8; wy < s - 8; wy += 14)
          for (let wx = x + 5; wx < x + w - 8; wx += 12) {
            if (time === 'noche') {
              if (r() > 0.55) {
                ctx.fillStyle = 'rgba(255,214,140,0.95)';
                ctx.fillRect(wx, wy, 6, 8);
              }
            } else {
              ctx.fillStyle = 'rgba(200,225,255,0.35)';
              ctx.fillRect(wx, wy, 6, 8);
            }
          }
        x += w + 2;
      }
    });
  },
  glow(color = '#ffffff') {
    return make('glow' + color, 128, (ctx, s) => {
      const g = ctx.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
      g.addColorStop(0, color);
      g.addColorStop(0.25, color.length === 7 ? color + 'aa' : color);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, s, s);
    });
  },
  shadowBlob() {
    return make('shadowBlob', 128, (ctx, s) => {
      const g = ctx.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
      g.addColorStop(0, 'rgba(0,0,0,0.75)');
      g.addColorStop(0.45, 'rgba(0,0,0,0.4)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, s, s);
    });
  },
  waterNormal() {
    return make('waterN', 256, (ctx, s) => {
      const img = ctx.createImageData(s, s);
      const d = img.data;
      const n = periodicNoise(s, 6, 4, 51);
      const h = (x: number, y: number) => n[((y + s) % s) * s + ((x + s) % s)];
      for (let y = 0; y < s; y++)
        for (let x = 0; x < s; x++) {
          const dx = h(x + 1, y) - h(x - 1, y);
          const dy = h(x, y + 1) - h(x, y - 1);
          const i = (y * s + x) * 4;
          d[i] = 128 + dx * 700;
          d[i + 1] = 128 + dy * 700;
          d[i + 2] = 255;
          d[i + 3] = 255;
        }
      ctx.putImageData(img, 0, 0);
    }, { srgb: false });
  },
  stars() {
    return make('starsky', 1024, (ctx, s, r) => {
      ctx.fillStyle = '#000';
      ctx.fillRect(0, 0, s, s);
      for (let i = 0; i < 1800; i++) {
        const b = r();
        ctx.fillStyle = `rgba(${200 + r() * 55},${200 + r() * 55},255,${0.3 + b * 0.7})`;
        const z = b > 0.97 ? 2.5 : b > 0.85 ? 1.6 : 1;
        ctx.fillRect(r() * s, r() * s, z, z);
      }
      // nebulosa
      for (let i = 0; i < 5; i++) {
        const g = ctx.createRadialGradient(r() * s, r() * s, 0, r() * s, r() * s, 200 + r() * 200);
        g.addColorStop(0, `hsla(${200 + r() * 120},70%,50%,0.18)`);
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, s, s);
      }
    });
  },
  planet(color = '#c2410c') {
    return make('planet' + color, 512, (ctx, s, r) => {
      noiseFill(ctx, s, hexToRgb(color), 90, 4, 61);
      ctx.globalAlpha = 0.3;
      for (let i = 0; i < 12; i++) {
        ctx.fillStyle = r() > 0.5 ? '#ffffff' : '#000000';
        ctx.fillRect(0, r() * s, s, 4 + r() * 20);
      }
      ctx.globalAlpha = 1;
    });
  },
  curtain(color = '#8b0d1a') {
    return make('curtain' + color, 256, (ctx, s) => {
      const [R, G, B] = hexToRgb(color);
      for (let x = 0; x < s; x++) {
        const k = 0.55 + 0.45 * Math.pow(Math.sin((x / s) * Math.PI * 8), 2);
        ctx.fillStyle = `rgb(${R * k},${G * k},${B * k})`;
        ctx.fillRect(x, 0, 1, s);
      }
    });
  },
  products(seed = 3) {
    return make('products' + seed, 256, (ctx, s) => {
      const r = rng(seed);
      ctx.fillStyle = '#e5e7eb';
      ctx.fillRect(0, 0, s, s);
      let x = 0;
      while (x < s) {
        const w = 18 + r() * 22;
        const h = s * (0.45 + r() * 0.5);
        const hue = r() * 360;
        ctx.fillStyle = `hsl(${hue},70%,${40 + r() * 25}%)`;
        ctx.fillRect(x + 1, s - h, w - 2, h);
        ctx.fillStyle = 'rgba(255,255,255,0.8)';
        ctx.fillRect(x + 4, s - h * 0.6, w - 8, h * 0.2);
        x += w;
      }
    });
  },
  bottles(seed = 5) {
    return make('bottles' + seed, 256, (ctx, s) => {
      const r = rng(seed);
      ctx.fillStyle = '#1c1410';
      ctx.fillRect(0, 0, s, s);
      let x = 4;
      while (x < s - 10) {
        const w = 14 + r() * 8;
        const h = s * (0.5 + r() * 0.4);
        const hue = [30, 120, 0, 45, 200][Math.floor(r() * 5)];
        ctx.fillStyle = `hsla(${hue},60%,${25 + r() * 25}%,0.95)`;
        ctx.fillRect(x, s - h, w, h);
        ctx.fillRect(x + w * 0.3, s - h - 18, w * 0.4, 18);
        ctx.fillStyle = 'rgba(255,255,255,0.35)';
        ctx.fillRect(x + 2, s - h + 4, 3, h - 8);
        ctx.fillStyle = '#f5f5f4';
        ctx.fillRect(x + 1, s - h * 0.55, w - 2, h * 0.18);
        x += w + 4;
      }
    });
  },
};

function noiseOverlay(ctx: CanvasRenderingContext2D, s: number, r: () => number, n: number) {
  for (let i = 0; i < n; i++) {
    const v = r() > 0.5 ? 255 : 0;
    ctx.fillStyle = `rgba(${v},${v},${v},0.5)`;
    ctx.fillRect(r() * s, r() * s, 2, 2);
  }
}

export function disposeTextureCache() {
  cache.forEach((t) => t.dispose());
  cache.clear();
}
