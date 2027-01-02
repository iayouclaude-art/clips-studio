#!/usr/bin/env python3
"""Amplía los sitios que marca parpadeo.py: el cuadro sospechoso entre el anterior y el siguiente, a tamaño real.
Uso: sospechosos.py <video.mp4> <parpadeo.log> <salida.jpg> [lado=420] [grupos por fila=4]"""
import re, subprocess, sys
import numpy as np
from PIL import Image, ImageDraw
v, log, sal = sys.argv[1:4]
L = int(sys.argv[4]) if len(sys.argv) > 4 else 420
C = int(sys.argv[5]) if len(sys.argv) > 5 else 4
S = [(m[1], int(m[2]), int(m[3]), int(m[4])) for m in re.finditer(r'(\S+)\s+cuadro\s+(\d+).*?en \((\d+), (\d+)\)', open(log).read())]
W, H = 1080, 1920
Q = sorted({f + d for _, f, _, _ in S for d in (-1, 0, 1)})
sel = '+'.join(f'eq(n,{f})' for f in Q)
r = subprocess.run(['ffmpeg', '-nostdin', '-loglevel', 'error', '-i', v, '-vf', f"select='{sel}'", '-fps_mode', 'passthrough', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True, check=True).stdout
F = dict(zip(Q, np.frombuffer(r, np.uint8).reshape(-1, H, W, 3)))
k = 0.62
l = round(L * k)
im = Image.new('RGB', (C * (3 * l + 12), -(-len(S) // C) * (l + 22)), (18, 18, 18))
d = ImageDraw.Draw(im)
for i, (t, f, x, y) in enumerate(S):
    X, Y = (i % C) * (3 * l + 12), (i // C) * (l + 22)
    x0, y0 = max(0, min(W - L, x - L // 2)), max(0, min(H - L, y - L // 2))
    d.text((X + 4, Y + 4), f'{t} {f} ({x},{y})', fill=(255, 235, 90))
    for j, q in enumerate((f - 1, f, f + 1)):
        if q in F:
            im.paste(Image.fromarray(F[q][y0:y0 + L, x0:x0 + L]).resize((l, l), Image.LANCZOS), (X + j * l, Y + 20))
im.save(sal, quality=92)
print(sal, im.size, len(S))
