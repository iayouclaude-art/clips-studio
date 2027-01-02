"""Hoja con TODOS los subtítulos: un cuadro del vídeo final por cada subtítulo, para comprobar de un vistazo que
ninguno tapa una cara ni un objeto importante, y que todos se leen.
Uso: python3 herramientas/hoja_subtitulos.py <subs.ass> <video_subtitulos.mp4> <salida.jpg> [columnas=12] [ancho=200]
"""
import re
import subprocess
import sys

import numpy as np
from PIL import Image, ImageDraw

ass, vid, sal = sys.argv[1:4]
cols = int(sys.argv[4]) if len(sys.argv) > 4 else 12
w = int(sys.argv[5]) if len(sys.argv) > 5 else 200
h = round(w * 16 / 9 / 2) * 2


def seg(t):
    a, b, c = t.split(':')
    return int(a) * 3600 + int(b) * 60 + float(c)


ev = []
for li in open(ass, encoding='utf-8'):
    if li.startswith('Dialogue:'):
        c = li[len('Dialogue:'):].split(',', 9)
        y = re.search(r'\\pos\([\d.]+,([\d.]+)\)', c[9])
        ev.append((round((seg(c[1]) + seg(c[2])) / 2 * 30), y.group(1) if y else ''))
q = sorted({f for f, _ in ev})
sel = '+'.join(f'eq(n\\,{f})' for f in q)
p = subprocess.run(['ffmpeg', '-v', 'error', '-i', vid, '-vf', f"select='{sel}',scale={w}:{h}:flags=area", '-vsync', '0',
                    '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True, check=True)
a = np.frombuffer(p.stdout, np.uint8).reshape(-1, h, w, 3)
fot = dict(zip(q, a))
H = Image.new('RGB', (w * cols, h * ((len(ev) + cols - 1) // cols)), (20, 20, 20))
d = ImageDraw.Draw(H)
for i, (f, y) in enumerate(ev):
    if f not in fot:
        continue
    x0, y0 = (i % cols) * w, (i // cols) * h
    H.paste(Image.fromarray(fot[f]), (x0, y0))
    d.text((x0 + 4, y0 + 3), f'{f} y{y}', fill='yellow', stroke_width=1, stroke_fill='black')
H.save(sal, quality=88)
print(len(ev), 'subtítulos ->', sal, H.size)
