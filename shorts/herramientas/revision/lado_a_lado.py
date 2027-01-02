# rec2.py salida.jpg escala  foto:x,y,w,h …   recortes lado a lado a la misma altura (px de la foto)
import sys
from PIL import Image
o, k = sys.argv[1], float(sys.argv[2]); L = []
for a in sys.argv[3:]:
    f, r = a.rsplit(':', 1); x, y, w, h = map(int, r.split(','))
    im = Image.open(f).convert('RGB').crop((x, y, x + w, y + h)); L.append(im.resize((int(w * k), int(h * k)), Image.LANCZOS))
H = max(i.height for i in L); W = sum(i.width for i in L) + 6 * (len(L) - 1); S = Image.new('RGB', (W, H), '#444'); x = 0
for i in L: S.paste(i, (x, 0)); x += i.width + 6
S.save(o, quality=92); print(S.size)
