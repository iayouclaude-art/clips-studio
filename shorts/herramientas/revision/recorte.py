# recortes a tamaño real de unos cuadros sacados de los trozos: recorte.py <trozos> <sal.jpg> <x,y,w,h> <cols> <f,f,...> [escala]
import re, subprocess, sys, glob, os
from PIL import Image, ImageDraw
trozos, sal, caja, cols, fs = sys.argv[1], sys.argv[2], sys.argv[3], int(sys.argv[4]), [int(q) for q in sys.argv[5].split(',')]
esc = float(sys.argv[6]) if len(sys.argv) > 6 else 1.0
x, y, w, h = map(int, caja.split(','))
ch = {}
for d in trozos.split(':'):
    for p in glob.glob(d + '/*.mp4'):
        if 'tmp' in p: continue
        a = int(re.findall(r'_(\d+)\.mp4$', p)[0])
        n = int(subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v', '-show_entries', 'stream=nb_frames', '-of', 'csv=p=0', p], capture_output=True, text=True).stdout.strip().strip(',') or 0)
        for f in fs:
            if a <= f < a + n: ch[f] = (p, f - a)
tmp = '/home/user/tmp/recorte'; os.makedirs(tmp, exist_ok=True)
ims = []
por = {}
for f, (p, k) in ch.items(): por.setdefault(p, []).append((k, f))
R = {}
for p, L in por.items():
    L.sort()
    for q in glob.glob(tmp + '/r*.png'): os.remove(q)
    sel = '+'.join(f'eq(n\\,{k})' for k, _ in L)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', p, '-vf', f"select='{sel}',crop={w}:{h}:{x}:{y},scale=iw*{esc}:-2", '-vsync', '0', tmp + '/r%03d.png'], check=True)
    for (k, f), q in zip(L, sorted(glob.glob(tmp + '/r*.png'))):
        im = Image.open(q).convert('RGB'); ImageDraw.Draw(im).text((4, 2), str(f), fill=(255, 0, 255)); R[f] = im
ims = [R[f] for f in fs if f in R]
W, H = ims[0].size; n = -(-len(ims) // cols)
o = Image.new('RGB', (cols * W, n * H))
for i, im in enumerate(ims): o.paste(im, (i % cols * W, i // cols * H))
o.save(sal, quality=90); print(sal, o.size, len(ims))
