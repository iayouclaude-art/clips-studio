// Efectos visuales 2D deterministas (dependen solo del tiempo): partículas, destellos, glitch...
import type { VfxType, Weather } from '../types';
import { clamp, rng } from '../util/math';

type Ctx = CanvasRenderingContext2D;

const frac = (x: number) => x - Math.floor(x);

function particles(n: number, seed: number) {
  const r = rng(seed);
  return Array.from({ length: n }, () => ({ a: r(), b: r(), c: r(), d: r(), e: r() }));
}
const P = {
  rain: particles(220, 11),
  snow: particles(160, 12),
  confetti: particles(140, 13),
  sparkle: particles(40, 14),
  dust: particles(70, 15),
  hearts: particles(22, 16),
  money: particles(36, 17),
  smoke: particles(10, 18),
  lines: particles(70, 19),
};

export function shakeAmount(vfx: VfxType[], lt: number): number {
  let s = 0;
  if (vfx.includes('temblor')) s = Math.max(s, 0.6);
  if (vfx.includes('impacto')) s = Math.max(s, 1.6 * Math.exp(-lt * 5));
  return s;
}

export function drawVfx(ctx: Ctx, W: number, H: number, list: VfxType[], lt: number, dur: number, weather: Weather, outdoor = true) {
  if (!outdoor) weather = 'ninguno';
  const u = W / 1080;
  const rainy = weather === 'lluvia' || weather === 'tormenta' || list.includes('lluvia');
  if (rainy) rain(ctx, W, H, lt, u, weather === 'tormenta' ? 1.4 : 1);
  if (weather === 'nieve' || list.includes('nieve')) snow(ctx, W, H, lt, u);
  if (weather === 'niebla') fogLayer(ctx, W, H, lt, 0.55);
  for (const v of list) {
    switch (v) {
      case 'lineas_velocidad':
        speedLines(ctx, W, H, lt, u);
        break;
      case 'destello': {
        const a = clamp(1 - lt / 0.3);
        if (a > 0) {
          ctx.fillStyle = `rgba(255,255,255,${a})`;
          ctx.fillRect(0, 0, W, H);
        }
        break;
      }
      case 'impacto':
        if (lt < 0.14) {
          ctx.save();
          ctx.globalCompositeOperation = 'difference';
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, W, H);
          ctx.restore();
          ctx.save();
          ctx.globalCompositeOperation = 'saturation';
          ctx.fillStyle = '#808080';
          ctx.fillRect(0, 0, W, H);
          ctx.restore();
        } else if (lt < 0.3) {
          ctx.fillStyle = `rgba(255,255,255,${(0.3 - lt) * 3})`;
          ctx.fillRect(0, 0, W, H);
        }
        break;
      case 'confeti':
        confetti(ctx, W, H, lt, u);
        break;
      case 'chispas':
        sparkles(ctx, W, H, lt, u);
        break;
      case 'humo':
        fogLayer(ctx, W, H, lt, 0.4);
        break;
      case 'alerta': {
        const k = 0.5 + 0.5 * Math.sin(lt * 7);
        const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.2, W / 2, H / 2, H * 0.75);
        g.addColorStop(0, 'rgba(255,0,0,0)');
        g.addColorStop(1, `rgba(255,0,0,${0.25 + k * 0.35})`);
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, W, H);
        ctx.fillStyle = `rgba(255,30,30,${0.05 + k * 0.06})`;
        ctx.fillRect(0, 0, W, H);
        break;
      }
      case 'corazones':
        hearts(ctx, W, H, lt, u);
        break;
      case 'polvo':
        dust(ctx, W, H, lt, u);
        break;
      case 'luz':
        lightLeak(ctx, W, H, lt);
        break;
      case 'glitch':
        glitch(ctx, W, H, lt);
        break;
      case 'dinero':
        money(ctx, W, H, lt, u);
        break;
      case 'vhs':
        vhs(ctx, W, H, lt, u);
        break;
      default:
        break;
    }
  }
  void dur;
}

function rain(ctx: Ctx, W: number, H: number, t: number, u: number, k: number) {
  ctx.save();
  ctx.strokeStyle = 'rgba(200,215,235,0.42)';
  ctx.lineWidth = 2.2 * u;
  ctx.lineCap = 'round';
  ctx.beginPath();
  const n = Math.floor(P.rain.length * Math.min(1, k));
  for (let i = 0; i < n; i++) {
    const p = P.rain[i];
    const speed = 2.2 + p.c * 1.5;
    const y = frac(p.b + t * speed) * (H + 200 * u) - 100 * u;
    const x = frac(p.a + t * 0.12) * (W + 200 * u) - 100 * u;
    const len = (40 + p.d * 60) * u * (0.6 + p.e);
    ctx.moveTo(x, y);
    ctx.lineTo(x - len * 0.18, y + len);
  }
  ctx.stroke();
  ctx.restore();
}

function snow(ctx: Ctx, W: number, H: number, t: number, u: number) {
  ctx.save();
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  for (const p of P.snow) {
    const y = frac(p.b + t * (0.06 + p.c * 0.08)) * (H + 40 * u) - 20 * u;
    const x = frac(p.a + Math.sin(t * (0.6 + p.d) + p.e * 6) * 0.02) * W;
    const r = (2 + p.d * 5) * u;
    ctx.globalAlpha = 0.5 + p.e * 0.5;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function fogLayer(ctx: Ctx, W: number, H: number, t: number, a: number) {
  ctx.save();
  for (const p of P.smoke) {
    const x = frac(p.a + t * (0.01 + p.c * 0.02)) * (W * 1.6) - W * 0.3;
    const y = H * (0.45 + p.b * 0.5);
    const r = W * (0.35 + p.d * 0.4);
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, `rgba(220,225,232,${a * (0.35 + p.e * 0.3)})`);
    g.addColorStop(1, 'rgba(220,225,232,0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
  ctx.restore();
}

function speedLines(ctx: Ctx, W: number, H: number, t: number, u: number) {
  ctx.save();
  const cx = W / 2;
  const cy = H * 0.42;
  const frame = Math.floor(t * 20);
  const r = rng(frame * 7 + 3);
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  const R = Math.hypot(W, H);
  for (let i = 0; i < P.lines.length; i++) {
    const a = r() * Math.PI * 2;
    const inner = R * (0.33 + r() * 0.15);
    const w = (0.004 + r() * 0.01) * (1 + 0.5 * Math.sin(i));
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * inner, cy + Math.sin(a) * inner);
    ctx.lineTo(cx + Math.cos(a - w) * R, cy + Math.sin(a - w) * R);
    ctx.lineTo(cx + Math.cos(a + w) * R, cy + Math.sin(a + w) * R);
    ctx.closePath();
    ctx.fill();
  }
  void u;
  ctx.restore();
}

function confetti(ctx: Ctx, W: number, H: number, t: number, u: number) {
  const colors = ['#ef4444', '#f59e0b', '#22c55e', '#3b82f6', '#a855f7', '#ec4899', '#facc15'];
  ctx.save();
  for (let i = 0; i < P.confetti.length; i++) {
    const p = P.confetti[i];
    const y = frac(p.b - 0.3 + t * (0.18 + p.c * 0.2)) * (H + 60 * u) - 30 * u;
    const x = p.a * W + Math.sin(t * 3 + p.d * 10) * 30 * u;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(t * (2 + p.e * 4) + p.d * 6);
    ctx.scale(1, Math.cos(t * 6 + p.a * 10));
    ctx.fillStyle = colors[i % colors.length];
    ctx.fillRect(-8 * u, -4 * u, 16 * u, 8 * u);
    ctx.restore();
  }
  ctx.restore();
}

function star4(ctx: Ctx, x: number, y: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.quadraticCurveTo(x, y, x, y + r);
  ctx.quadraticCurveTo(x, y, x - r, y);
  ctx.quadraticCurveTo(x, y, x, y - r);
  ctx.fill();
}

function sparkles(ctx: Ctx, W: number, H: number, t: number, u: number) {
  ctx.save();
  ctx.fillStyle = '#fffbe6';
  ctx.shadowColor = '#ffd84d';
  ctx.shadowBlur = 18 * u;
  for (const p of P.sparkle) {
    const ph = frac(t * (0.5 + p.c) + p.d);
    const s = Math.sin(ph * Math.PI);
    if (s <= 0.05) continue;
    star4(ctx, p.a * W, H * (0.15 + p.b * 0.7), (10 + p.e * 26) * u * s);
  }
  ctx.restore();
}

function dust(ctx: Ctx, W: number, H: number, t: number, u: number) {
  ctx.save();
  ctx.fillStyle = 'rgba(255,240,210,0.7)';
  for (const p of P.dust) {
    const x = frac(p.a + t * 0.01 * (p.c - 0.5)) * W;
    const y = frac(p.b - t * 0.015 * p.d) * H;
    ctx.globalAlpha = 0.25 + 0.5 * Math.abs(Math.sin(t * (0.5 + p.e) + p.a * 9));
    ctx.beginPath();
    ctx.arc(x, y, (1.5 + p.e * 3) * u, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function hearts(ctx: Ctx, W: number, H: number, t: number, u: number) {
  ctx.save();
  for (const p of P.hearts) {
    const k = frac(p.b + t * (0.12 + p.c * 0.1));
    const y = H * (1.05 - k * 1.1);
    const x = p.a * W + Math.sin(t * 2 + p.d * 8) * 25 * u;
    const s = (20 + p.e * 34) * u;
    ctx.globalAlpha = Math.sin(k * Math.PI) * 0.9;
    ctx.fillStyle = p.d > 0.5 ? '#f43f5e' : '#fb7185';
    ctx.beginPath();
    ctx.moveTo(x, y + s * 0.6);
    ctx.bezierCurveTo(x - s * 1.1, y - s * 0.2, x - s * 0.55, y - s, x, y - s * 0.4);
    ctx.bezierCurveTo(x + s * 0.55, y - s, x + s * 1.1, y - s * 0.2, x, y + s * 0.6);
    ctx.fill();
  }
  ctx.restore();
}

function lightLeak(ctx: Ctx, W: number, H: number, t: number) {
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  const x = W * (0.2 + 0.6 * (0.5 + 0.5 * Math.sin(t * 0.7)));
  const y = H * (0.25 + 0.2 * Math.cos(t * 0.5));
  const g = ctx.createRadialGradient(x, y, 0, x, y, W * 0.9);
  g.addColorStop(0, 'rgba(255,170,80,0.45)');
  g.addColorStop(0.5, 'rgba(255,90,60,0.15)');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  ctx.restore();
}

function glitch(ctx: Ctx, W: number, H: number, t: number) {
  const f = Math.floor(t * 12);
  const r = rng(f * 13 + 1);
  if (r() > 0.55) return;
  const src = ctx.canvas;
  ctx.save();
  for (let i = 0; i < 7; i++) {
    const y = r() * H;
    const h = (0.01 + r() * 0.06) * H;
    const dx = (r() - 0.5) * W * 0.12;
    ctx.drawImage(src, 0, y, W, h, dx, y, W, h);
  }
  ctx.globalCompositeOperation = 'screen';
  ctx.globalAlpha = 0.35;
  ctx.fillStyle = r() > 0.5 ? '#ff0040' : '#00e5ff';
  ctx.fillRect(0, r() * H, W, H * 0.02);
  ctx.restore();
}

function money(ctx: Ctx, W: number, H: number, t: number, u: number) {
  ctx.save();
  for (const p of P.money) {
    const y = frac(p.b - 0.2 + t * (0.1 + p.c * 0.12)) * (H + 120 * u) - 60 * u;
    const x = p.a * W + Math.sin(t * 2 + p.d * 9) * 40 * u;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(Math.sin(t * 2.5 + p.e * 7) * 0.8);
    ctx.scale(1, 0.4 + 0.6 * Math.abs(Math.cos(t * 3 + p.a * 5)));
    ctx.fillStyle = '#4ade80';
    ctx.strokeStyle = '#166534';
    ctx.lineWidth = 3 * u;
    ctx.fillRect(-40 * u, -20 * u, 80 * u, 40 * u);
    ctx.strokeRect(-40 * u, -20 * u, 80 * u, 40 * u);
    ctx.fillStyle = '#166534';
    ctx.font = `900 ${26 * u}px Arial`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('€', 0, 1 * u);
    ctx.restore();
  }
  ctx.restore();
}

function vhs(ctx: Ctx, W: number, H: number, t: number, u: number) {
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.12)';
  for (let y = 0; y < H; y += 4 * u) ctx.fillRect(0, y, W, 1.5 * u);
  const by = frac(t * 0.15) * H;
  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  ctx.fillRect(0, by, W, 30 * u);
  ctx.font = `700 ${42 * u}px "Courier New", monospace`;
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  ctx.shadowColor = '#000';
  ctx.shadowBlur = 6 * u;
  ctx.fillText('▶ PLAY', 60 * u, 110 * u);
  const s = Math.floor(t);
  ctx.fillText(`00:${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`, 60 * u, H - 90 * u);
  ctx.restore();
}

/** Destello blanco de los relámpagos (tormenta). */
export function drawFlash(ctx: Ctx, W: number, H: number, a: number) {
  if (a <= 0) return;
  ctx.fillStyle = `rgba(235,240,255,${a * 0.55})`;
  ctx.fillRect(0, 0, W, H);
}
