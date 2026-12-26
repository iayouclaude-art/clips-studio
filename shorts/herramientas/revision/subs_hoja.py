# hoja con cada subtítulo puesto sobre su cuadro, sacada de los trozos sueltos (antes de montar el vídeo)
import re, subprocess, sys, glob, os
from PIL import Image, ImageDraw
ass, trozos, sal, alto, cols, desde, hasta = sys.argv[1], sys.argv[2], sys.argv[3], int(sys.argv[4]), int(sys.argv[5]), int(sys.argv[6]), int(sys.argv[7])
def seg(t):
    h, m, s = t.split(':'); return int(h) * 3600 + int(m) * 60 + float(s)
L = []
for l in open(ass, encoding='utf8'):
    if l.startswith('Dialogue:'):
        q = l[9:].split(',', 9)
        L.append((seg(q[1]), seg(q[2]), re.sub(r'\{[^}]*\}', '', q[9]).strip()))
# un cuadro por grupo de tiempo distinto
F = {}
for a, b, t in L:
    f = int(round((a + b) / 2 * 30))
    if desde <= f < hasta: F.setdefault(f, t)
ch = sorted((int(re.findall(r'_(\d+)\.mp4$', p)[0]), p) for p in glob.glob(trozos + '/*.mp4') if 'tmp' not in p)
tmp = '/home/user/tmp/subs_hoja'; os.makedirs(tmp, exist_ok=True)
ims = []
for i, (a0, p) in enumerate(ch):
    a1 = ch[i + 1][0] if i + 1 < len(ch) else 10 ** 9
    fs = [f for f in sorted(F) if a0 <= f < a1]
    if not fs: continue
    sel = '+'.join(f'eq(n\\,{f - a0})' for f in fs)
    for q in glob.glob(tmp + '/s*.png'): os.remove(q)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', p, '-vf', f"setpts=PTS-STARTPTS+{a0 / 30:.6f}/TB,ass={ass}:fontsdir=herramientas/fuentes,select='{sel}',scale=-2:{alto}", '-vsync', '0', tmp + '/s%03d.png'], check=True)
    for f, q in zip(fs, sorted(glob.glob(tmp + '/s*.png'))):
        im = Image.open(q).convert('RGB'); ImageDraw.Draw(im).text((4, 2), str(f), fill=(255, 255, 0)); ims.append(im)
if not ims: sys.exit('nada')
w, h = ims[0].size; n = -(-len(ims) // cols)
o = Image.new('RGB', (cols * w, n * h))
for i, im in enumerate(ims): o.paste(im, (i % cols * w, i // cols * h))
o.save(sal, quality=88); print(sal, o.size, len(ims))
