"""Lleva la luz y el color del vídeo mudo a los de la referencia (LUT 3D) antes de montar.

Tres cosas, en este orden:
 1. Freno: la saturación se baja SOLO donde se pasa (S' = S·(1 − freno·S²)); el brillo de cada color y su tono no se
    tocan, así que los rojos dejan de chillar y los amarillos siguen siendo amarillos.
 2. Oro: los amarillos claros suben un poco de brillo (los de la referencia son limpios, V 0.91; los nuestros 0.80).
 3. Luz: curva solo en la luminancia por p5, p50 y el BLANCO DE LAS PIELES (no por p95).
Hasta el 23-12-2026 se bajaba todo por igual (saturación ×0.84) y se usaba p95 como techo: en el sumo, con dos
luchadores blancos llenando el cuadro, p95 era su piel, y salían las pieles grises (0.82) y el oro mostaza (0.66).
Hasta el 21-12-2026 la curva iba canal por canal y quemaba los colores.
Referencia medida en 38 cuadros: Y' p5 0.114 · p50 0.347 · p95 0.839 · blanco de las pieles 0.88 · saturación HSV
0.488 (p90 0.748) · 1 % de píxeles con saturación > 0.93 · croma 27.

Uso: python herramientas/color.py out/<Comp>_mudo.mp4 out/<Comp>_mudo_color.mp4 [p50_meta] [--ref] [--prueba hoja.jpg]
     --prueba solo mide y guarda una hoja (arriba antes, abajo después), sin codificar: tarda 10 s. MÍRALA.
     (--ref se acepta por compatibilidad: es lo que hace siempre).
"""
import json, os, subprocess, sys, tempfile

import cv2
import numpy as np

META = {'p5': 0.105, 'p50': 0.38, 'piel': [0.86, 0.92], 'sat90': 0.82, 'tope': 0.03}
ORO = 0.2
ROJO = 0.75
N = 33
# YouTube y los móviles leen un vertical de 1080 como BT.709: si se graba en 601 sin etiqueta, rojos y verdes se corren
BT709 = ['-color_range', 'tv', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709']


def cuadros(ruta, n=40):
    """n cuadros repartidos, leídos con ffmpeg (respeta la norma de color del archivo; cv2 supone siempre BT.601)"""
    tot = int(subprocess.run(['ffprobe', '-v', 'error', '-count_packets', '-select_streams', 'v:0', '-show_entries', 'stream=nb_read_packets',
                              '-of', 'csv=p=0', ruta], capture_output=True, text=True, check=True).stdout.strip().strip(','))
    sel = '+'.join(f'eq(n\\,{k})' for k in sorted({int((k + 0.5) * tot / n) for k in range(n)}))
    crudo = subprocess.run(['ffmpeg', '-nostdin', '-loglevel', 'error', '-i', ruta, '-vf', f'select={sel},scale=270:480:flags=area,format=rgb24',
                            '-fps_mode', 'passthrough', '-f', 'rawvideo', '-'], capture_output=True, check=True).stdout
    return list(np.frombuffer(crudo, np.uint8).reshape(-1, 480, 270, 3).astype(np.float32) / 255)


def luma(x):
    return x[..., 0] * 0.299 + x[..., 1] * 0.587 + x[..., 2] * 0.114


def medir(fs):
    fila, piel, oro = [], [], []
    for f in fs:
        Y = luma(f)
        hsv = cv2.cvtColor(f, cv2.COLOR_RGB2HSV)
        lab = cv2.cvtColor(f, cv2.COLOR_RGB2LAB)
        h, s0, v0 = hsv[..., 0], hsv[..., 1], hsv[..., 2]
        s = s0[v0 > 0.15]
        fila.append([np.percentile(Y, 5), np.median(Y), np.percentile(Y, 95), np.median(s), np.percentile(s, 90), (s > 0.93).mean(),
                     np.median(np.hypot(lab[..., 1], lab[..., 2])), (f.min(-1) > 0.97).mean()])
        b = (s0 < 0.10) & (v0 > 0.6)                                        # pieles y papeles blancos
        if b.mean() > 0.02:
            piel.append(np.median(Y[b]))
        o = (h > 38) & (h < 58) & (s0 > 0.55) & (v0 > 0.45)                  # amarillos
        if o.mean() > 0.01:
            oro.append(np.percentile(v0[o], 75))
    v = np.median(np.array(fila), 0)
    v[5] = np.mean([r[5] for r in fila])
    v[7] = np.mean([r[7] for r in fila])
    d = dict(zip(['p5', 'p50', 'p95', 'sat', 'sat90', 'tope', 'croma', 'blanco'], [round(float(x), 3) for x in v]))
    d['piel'] = round(float(np.median(piel)), 3) if len(piel) >= 4 else None
    d['oro'] = round(float(np.median(oro)), 3) if len(oro) >= 4 else None
    return d


def frena(rgb, a, oro=ORO):
    """baja la saturación donde se pasa, sin tocar el brillo (V) ni el tono, y aclara un poco los amarillos claros"""
    mx, mn = rgb.max(-1), rgb.min(-1)
    d = mx - mn
    s = d / np.maximum(mx, 1e-4)
    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    dd = np.maximum(d, 1e-4)
    h = np.where(mx == r, ((g - b) / dd) % 6, np.where(mx == g, (b - r) / dd + 2, (r - g) / dd + 4)) * 60
    # los rojos se frenan mucho menos: con el freno entero, la boina y los botones rojos salían rosados (23-12-2026)
    rojo = np.exp(-((((h + 176) % 360 - 180) / 16) ** 2))
    o = mx[..., None] - (mx[..., None] - rgb) * (1 - a * (1 - ROJO * rojo) * s ** 2)[..., None]
    paso = lambda x, p, q: np.clip((x - p) / (q - p), 0, 1) ** 2 * (3 - 2 * np.clip((x - p) / (q - p), 0, 1))
    w = np.exp(-((h - 47) / 12) ** 2) * paso(s, 0.4, 0.7) * paso(mx, 0.4, 0.7)
    return o * (np.maximum(mx, 1e-4) ** (-oro * w))[..., None]


def puntos(m, meta):
    """puntos de la curva de luz: oscuros, medios y el blanco de las pieles (si no hay pieles, los claros se quedan)"""
    x, y = [0.0], [0.012]
    for k in ('p5', 'p50'):
        # como mucho sube 1.5 veces: un vídeo de noche sigue siendo de noche
        q = min(max(meta[k], m[k] * 0.9), m[k] * 1.5)
        if m[k] > x[-1] + 0.03 and q > y[-1]:
            x.append(m[k])
            y.append(q)
    p = m.get('piel') or max(m['p95'], 0.85)
    if p > x[-1] + 0.1:
        lo, hi = meta['piel']
        x.append(p)
        y.append(max(y[-1] + 0.05, min(max(p, min(lo, p * 1.12)), max(hi, p * 0.94))))
    x.append(1.0)
    y.append(max(0.99, y[-1] + 0.005))
    return [round(float(v), 4) for v in x], [round(float(v), 4) for v in y]


def aplicar(rgb, xy, a, oro=ORO):
    from scipy.interpolate import PchipInterpolator
    f = frena(rgb, a, oro)
    Y = np.maximum(luma(f), 1e-4)
    Y2 = np.clip(PchipInterpolator(*xy)(np.clip(Y, 0, 1)), 0, 1)
    o = f * (Y2 / Y)[..., None]
    # un color que se sale por arriba se aclara hacia su propio brillo en vez de cortarse (no se quema)
    mx = o.max(-1)
    k = np.where(mx > 0.985, (0.985 - Y2) / np.maximum(mx - Y2, 1e-4), 1.0)
    o = Y2[..., None] + (o - Y2[..., None]) * np.clip(k, 0, 1)[..., None]
    return np.clip(o, 0, 1).astype(np.float32)


def main():
    a = [x for x in sys.argv[1:] if not x.startswith('--')]
    prueba = sys.argv[sys.argv.index('--prueba') + 1] if '--prueba' in sys.argv else ''
    a = [x for x in a if x != prueba]
    ent, sal = a[0], a[1]
    meta = dict(META)
    if len(a) > 2:
        meta['p50'] = float(a[2])
    fs = cuadros(ent)
    antes = medir(fs)
    for freno in (0.0, 0.05, 0.08, 0.11, 0.14, 0.17, 0.2, 0.24):
        xy = puntos(medir([frena(f, freno) for f in fs]), meta)
        hechos = [aplicar(f, xy, freno) for f in fs]
        despues = medir(hechos)
        if despues['sat90'] <= meta['sat90'] and despues['tope'] <= meta['tope']:
            break
    info = {'antes': antes, 'despues': despues, 'meta': meta, 'freno': freno, 'oro': ORO, 'curva': xy}
    if prueba:
        sel = range(1, len(fs), 4)
        im = np.vstack([np.hstack([L[i] for i in sel]) for L in (fs, hechos)])
        cv2.imwrite(prueba, (im[..., ::-1] * 255).astype(np.uint8), [cv2.IMWRITE_JPEG_QUALITY, 93])
        print(json.dumps(info, indent=1))
        return
    g = np.linspace(0, 1, N, dtype=np.float32)
    b, gg, r = np.meshgrid(g, g, g, indexing='ij')
    lut = aplicar(np.stack([r, gg, b], -1).reshape(-1, 3), xy, freno)
    d = tempfile.mkdtemp(prefix='color_')
    with open(d + '/l.cube', 'w') as f:
        f.write(f'LUT_3D_SIZE {N}\n' + '\n'.join('%.5f %.5f %.5f' % tuple(x) for x in lut) + '\n')
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', ent, '-vf', f'format=gbrp,lut3d=file={d}/l.cube:interp=tetrahedral,'
                    'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p,setparams=range=tv:color_primaries=bt709:color_trc=bt709:colorspace=bt709',
                    '-c:v', 'libx264', '-crf', '10', '-preset', 'veryfast', '-pix_fmt', 'yuv420p', *BT709, sal], check=True)
    info['final'] = medir(cuadros(sal))
    json.dump(info, open(os.path.splitext(sal)[0] + '_color.json', 'w'), indent=1)
    print(json.dumps(info, indent=1))


if __name__ == '__main__':
    main()
