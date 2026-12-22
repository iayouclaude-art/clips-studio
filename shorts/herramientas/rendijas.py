"""Busca rendijas entre paredes: fotos hechas con REMOTION_FONDO=1 (cielo quitado y fondo magenta).
   REMOTION_FONDO=1 node herramientas/fotos.mjs <Comp> <carpeta>/r_ 30,100,… 1   y luego   $V herramientas/rendijas.py <carpeta>/r_*.jpg
En un interior no debe verse nada de magenta; en la calle, solo la mancha grande del cielo. Dice dónde hay manchas."""
import sys
import numpy as np
from PIL import Image
from scipy import ndimage as nd

for r in sys.argv[1:]:
    a = np.asarray(Image.open(r).convert('RGB')).astype(np.int16)
    r_, g_, b_ = a[..., 0], a[..., 1], a[..., 2]
    # el fondo sale con tanto rojo como azul y casi sin verde; la ropa rosa tiene más rojo y la morada más azul
    m = (np.minimum(r_, b_) - g_ > 45) & (np.abs(r_ - b_) < 0.15 * np.maximum(r_, b_))
    lab, n = nd.label(m, structure=np.ones((3, 3)))
    if not n:
        print(r.split('/')[-1], 'sin rendijas')
        continue
    t = np.bincount(lab.ravel())[1:]
    cajas = nd.find_objects(lab)
    o = np.argsort(-t)
    print(r.split('/')[-1], f'{n} manchas, {t.sum()} px:', ' | '.join(
        f'{t[i]} px en x {cajas[i][1].start}-{cajas[i][1].stop} y {cajas[i][0].start}-{cajas[i][0].stop}' for i in o[:6] if t[i] >= 3))
