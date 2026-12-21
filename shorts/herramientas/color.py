"""Lleva la luz del vídeo mudo a la de la referencia sin tocar el color (LUT 3D) antes de montar.

La curva se aplica solo a la LUMINANCIA: cada color se multiplica por lo que sube su brillo, así que el tono y la
saturación se quedan como los dibuja el motor. Hasta el 21-12-2026 la curva iba canal por canal (curves=all) con
saturación 1.08 encima y quemaba los colores: en Onoda la saturación pasaba de 0.63 a 0.80 y el 22 % de los píxeles
quedaba al tope (referencia: 1 %).
Referencia medida en 38 cuadros: Y' p5 0.114 · p50 0.347 · p95 0.839 · saturación HSV 0.488 (p90 0.748) · 1 % de
píxeles con saturación > 0.93 · croma 27.

Uso: python herramientas/color.py out/<Comp>_mudo.mp4 out/<Comp>_mudo_color.mp4 [p50_meta] [--ref]
     (--ref se acepta por compatibilidad: es lo que hace siempre). Tarda ~1 min en un vídeo de 40 s.
"""
import json, os, subprocess, sys, tempfile

import cv2
import numpy as np

META = {'p5': 0.105, 'p50': 0.38, 'p95': 0.77, 'sat': 0.52, 'tope': 0.03}
N = 33


def cuadros(ruta, n=40):
    cap = cv2.VideoCapture(ruta)
    tot = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
    out = []
    for k in range(n):
        cap.set(cv2.CAP_PROP_POS_FRAMES, int((k + 0.5) * tot / n))
        ok, im = cap.read()
        if ok:
            out.append(cv2.resize(im, (270, 480), interpolation=cv2.INTER_AREA).astype(np.float32)[..., ::-1] / 255)
    return out


def luma(x):
    return x[..., 0] * 0.299 + x[..., 1] * 0.587 + x[..., 2] * 0.114


def medir(fs):
    fila = []
    for f in fs:
        Y = luma(f)
        hsv = cv2.cvtColor(f, cv2.COLOR_RGB2HSV)
        lab = cv2.cvtColor(f, cv2.COLOR_RGB2LAB)
        v = hsv[..., 2] > 0.15
        s = hsv[..., 1][v]
        fila.append([np.percentile(Y, 5), np.median(Y), np.percentile(Y, 95), np.median(s), np.percentile(s, 90), (s > 0.93).mean(),
                     np.median(np.hypot(lab[..., 1], lab[..., 2])), (f.min(-1) > 0.97).mean()])
    v = np.median(np.array(fila), 0)
    v[5] = np.mean([r[5] for r in fila])
    v[7] = np.mean([r[7] for r in fila])
    return dict(zip(['p5', 'p50', 'p95', 'sat', 'sat90', 'tope', 'croma', 'blanco'], [round(float(x), 3) for x in v]))


def curva(antes, meta):
    """curva monótona (cúbica de Fritsch-Carlson) por p5, p50 y p95; las caras (0.9) quedan por debajo de 0.96"""
    from scipy.interpolate import PchipInterpolator
    x, y = [0.0], [0.02]
    for k in ('p5', 'p50', 'p95'):
        # como mucho sube 1.5 veces: un vídeo de noche sigue siendo de noche
        q = min(max(meta[k], antes[k] * 0.9), antes[k] * 1.5)
        if antes[k] > x[-1] + 0.03 and q > y[-1]:
            x.append(antes[k])
            y.append(q)
    if x[-1] < 0.93:
        x.append(0.95)
        y.append(max(0.955, y[-1] + 0.02))
    x.append(1.0)
    y.append(max(0.985, y[-1] + 0.005))
    return PchipInterpolator(x, y)


def aplicar(rgb, cv, sat):
    Y = np.maximum(luma(rgb), 1e-4)
    Y2 = np.clip(cv(np.clip(Y, 0, 1)), 0, 1)
    o = rgb * (Y2 / Y)[..., None]
    # un color que se sale por arriba se aclara hacia su propio brillo en vez de cortarse (no se quema)
    mx = o.max(-1)
    k = np.where(mx > 0.97, (0.97 - Y2) / np.maximum(mx - Y2, 1e-4), 1.0)
    k = np.clip(k, 0, 1)[..., None]
    o = Y2[..., None] + (o - Y2[..., None]) * k * sat
    return np.clip(o, 0, 1).astype(np.float32)


def main():
    a = [x for x in sys.argv[1:] if not x.startswith('--')]
    ent, sal = a[0], a[1]
    meta = dict(META)
    if len(a) > 2:
        meta['p50'] = float(a[2])
    fs = cuadros(ent)
    antes = medir(fs)
    cv = curva(antes, meta)
    mejor = None
    for s in (1.0, 0.96, 0.92, 0.88, 0.84, 0.8, 0.76):
        d = medir([aplicar(f, cv, s) for f in fs])
        mejor = (s, d)
        if d['sat'] <= meta['sat'] + 0.02 and d['tope'] <= meta['tope']:
            break
    s, despues = mejor
    g = np.linspace(0, 1, N, dtype=np.float32)
    b, gg, r = np.meshgrid(g, g, g, indexing='ij')
    lut = aplicar(np.stack([r, gg, b], -1).reshape(-1, 3), cv, s)
    d = tempfile.mkdtemp(prefix='color_')
    with open(d + '/l.cube', 'w') as f:
        f.write(f'LUT_3D_SIZE {N}\n' + '\n'.join('%.5f %.5f %.5f' % tuple(x) for x in lut) + '\n')
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', ent, '-vf', f'format=gbrp,lut3d=file={d}/l.cube:interp=tetrahedral',
                    '-c:v', 'libx264', '-crf', '12', '-preset', 'medium', '-pix_fmt', 'yuv420p', sal], check=True)
    info = {'antes': antes, 'despues': despues, 'final': medir(cuadros(sal)), 'meta': meta, 'saturacion': s}
    json.dump(info, open(os.path.splitext(sal)[0] + '_color.json', 'w'), indent=1)
    print(json.dumps(info, indent=1))


if __name__ == '__main__':
    main()
