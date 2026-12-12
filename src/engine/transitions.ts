// Transiciones cinematográficas entre escenas (composición 2D de dos fotogramas).
import type { TransitionType } from '../types';
import { clamp, ease, rng } from '../util/math';

type Ctx = CanvasRenderingContext2D;
type Src = HTMLCanvasElement | OffscreenCanvas;

export function composeTransition(ctx: Ctx, A: Src, B: Src, type: TransitionType, p: number, W: number, H: number) {
  p = clamp(p);
  ctx.save();
  switch (type) {
    case 'fundido':
      ctx.drawImage(A, 0, 0, W, H);
      ctx.globalAlpha = ease.inOutSine(p);
      ctx.drawImage(B, 0, 0, W, H);
      break;
    case 'negro':
    case 'blanco': {
      const col = type === 'negro' ? '0,0,0' : '255,255,255';
      if (p < 0.5) {
        ctx.drawImage(A, 0, 0, W, H);
        ctx.fillStyle = `rgba(${col},${ease.inOutSine(p * 2)})`;
      } else {
        ctx.drawImage(B, 0, 0, W, H);
        ctx.fillStyle = `rgba(${col},${ease.inOutSine((1 - p) * 2)})`;
      }
      ctx.fillRect(0, 0, W, H);
      break;
    }
    case 'barrido': {
      const e = ease.inOutCubic(p);
      const off = -e * W * 1.0;
      const blur = Math.sin(p * Math.PI);
      motionDraw(ctx, A, off, 0, W, H, blur);
      motionDraw(ctx, B, off + W, 0, W, H, blur);
      break;
    }
    case 'deslizar': {
      const e = ease.inOutCubic(p);
      ctx.drawImage(A, 0, -e * H, W, H);
      ctx.drawImage(B, 0, H - e * H, W, H);
      break;
    }
    case 'zoom': {
      if (p < 0.5) {
        const s = 1 + ease.inCubic(p * 2) * 1.4;
        radialBlurDraw(ctx, A, s, W, H, p * 2);
      } else {
        const s = 0.6 + ease.outCubic((p - 0.5) * 2) * 0.4;
        radialBlurDraw(ctx, B, s, W, H, (1 - p) * 2);
      }
      break;
    }
    case 'glitch': {
      ctx.drawImage(p < 0.5 ? A : B, 0, 0, W, H);
      const r = rng(Math.floor(p * 30) + 5);
      for (let i = 0; i < 12; i++) {
        const y = r() * H;
        const h = (0.02 + r() * 0.08) * H;
        const src = r() > 0.5 ? A : B;
        const dx = (r() - 0.5) * W * 0.25;
        ctx.drawImage(src, 0, y, W, h, dx, y, W, h);
      }
      ctx.globalCompositeOperation = 'screen';
      ctx.globalAlpha = 0.5 * Math.sin(p * Math.PI);
      ctx.fillStyle = '#ff004c';
      ctx.fillRect(r() * W * 0.02, 0, W, H);
      ctx.globalCompositeOperation = 'source-over';
      break;
    }
    case 'circulo': {
      ctx.drawImage(A, 0, 0, W, H);
      const R = ease.inOutCubic(p) * Math.hypot(W, H) * 0.55;
      ctx.beginPath();
      ctx.arc(W / 2, H * 0.45, Math.max(0.1, R), 0, Math.PI * 2);
      ctx.clip();
      ctx.drawImage(B, 0, 0, W, H);
      break;
    }
    case 'giro': {
      ctx.fillStyle = '#000';
      ctx.fillRect(0, 0, W, H);
      const src = p < 0.5 ? A : B;
      const k = p < 0.5 ? ease.inCubic(p * 2) : 1 - ease.outCubic((p - 0.5) * 2);
      ctx.translate(W / 2, H / 2);
      ctx.rotate(k * Math.PI * (p < 0.5 ? 0.5 : -0.5));
      const s = 1 + k * 0.8;
      ctx.scale(s, s);
      ctx.drawImage(src, -W / 2, -H / 2, W, H);
      break;
    }
    default:
      ctx.drawImage(p < 0.5 ? A : B, 0, 0, W, H);
  }
  ctx.restore();
}

function motionDraw(ctx: Ctx, src: Src, x: number, y: number, W: number, H: number, blur: number) {
  const n = blur > 0.1 ? 6 : 1;
  const spread = W * 0.08 * blur;
  for (let i = 0; i < n; i++) {
    ctx.globalAlpha = i === 0 ? 1 : 0.35;
    ctx.drawImage(src, x + (i / Math.max(1, n - 1) - 0.5) * spread, y, W, H);
  }
  ctx.globalAlpha = 1;
}

function radialBlurDraw(ctx: Ctx, src: Src, s: number, W: number, H: number, amount: number) {
  const n = amount > 0.15 ? 5 : 1;
  for (let i = 0; i < n; i++) {
    const ss = s * (1 + i * 0.04 * amount);
    ctx.globalAlpha = i === 0 ? 1 : 0.3;
    ctx.drawImage(src, W / 2 - (W * ss) / 2, H / 2 - (H * ss) / 2, W * ss, H * ss);
  }
  ctx.globalAlpha = 1;
}
