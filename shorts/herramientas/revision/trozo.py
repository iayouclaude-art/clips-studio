"""trozo.py <trozo.mp4> <salida.jpg> <alto> <cols> <paso> <primer cuadro real> [desde] [hasta]: hoja de un trozo con el número de cuadro de verdad"""
import sys, subprocess, numpy as np
from PIL import Image, ImageDraw
v, sal, h, c, p, a0 = sys.argv[1], sys.argv[2], *map(int, sys.argv[3:7])
d = int(sys.argv[7]) if len(sys.argv) > 7 else a0
z = int(sys.argv[8]) if len(sys.argv) > 8 else 10 ** 9
w = round(h * 9 / 16 / 2) * 2
r = subprocess.run(['ffmpeg', '-nostdin', '-loglevel', 'error', '-i', v, '-vf', f'scale={w}:{h}:flags=lanczos', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True).stdout
x = np.frombuffer(r, np.uint8).reshape(-1, h, w, 3)
q = [(a0 + i, x[i]) for i in range(len(x)) if d <= a0 + i < z and (a0 + i - d) % p == 0]
f = (len(q) + c - 1) // c
H = Image.new('RGB', (c * (w + 4), f * (h + 4)), (20, 20, 20))
for i, (n, im) in enumerate(q):
    im = Image.fromarray(im); ImageDraw.Draw(im).text((4, 2), str(n), fill=(255, 255, 0), stroke_width=2, stroke_fill=(0, 0, 0))
    H.paste(im, ((i % c) * (w + 4), (i // c) * (h + 4)))
H.save(sal, quality=90); print(sal, H.size, len(x))
