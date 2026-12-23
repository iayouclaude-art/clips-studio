"""Portada vertical de un corto (1080x1920): una foto del motor con el mismo color que el vídeo y una o dos palabras con
la letra de los subtítulos, como las portadas de la referencia (sus portadas son cuadros del propio vídeo: personajes
grandes, una cara muy expresiva, el objeto de la historia y la palabra del subtítulo a un 70 % de la altura).

Uso: /opt/voz/venv/bin/python herramientas/portada.py <foto.jpg> <salida.jpg> "no magnet?!" [--y 1345] [--tam 150]
     [--color out/<Comp>_mudo_color_color.json]   (el informe que deja color.py: así la portada sale del mismo tono)
La foto se saca con fotos.mjs a escala 1 y un proyecto.json a medida (una toma pensada para la portada).
"""
import json
import os
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

AQUI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, AQUI)


def opcion(nombre, defecto):
    return sys.argv[sys.argv.index(nombre) + 1] if nombre in sys.argv else defecto


def main():
    pos = []
    i = 1
    while i < len(sys.argv):
        if sys.argv[i].startswith('--'):
            i += 2
            continue
        pos.append(sys.argv[i])
        i += 1
    foto, salida, texto = pos[:3]
    y, tam = int(opcion('--y', 1345)), int(opcion('--tam', 150))
    im = Image.open(foto).convert('RGB')
    if im.size != (1080, 1920):
        raise SystemExit(f'la foto mide {im.size}: sácala a escala 1 (1080x1920)')
    informe = opcion('--color', '')
    c = json.load(open(informe)) if informe else {}
    if 'curva' in c:  # la misma receta que el vídeo, frenando los colores la mitad: en pequeño tiene que llamar la atención
        from color import aplicar
        a = np.asarray(im, np.float32) / 255
        im = Image.fromarray((aplicar(a, c['curva'], c['freno'] * 0.5, c['oro']) * 255 + 0.5).astype(np.uint8))
    elif informe:
        print('el informe de color es de los antiguos: la portada sale sin retocar (repite color.py para que salga igual que el vídeo)')
    letra = ImageFont.truetype(os.path.join(AQUI, 'fuentes', 'ClipsSubBlack.ttf'), tam)
    lineas = texto.split('|')
    borde = round(tam * 0.066)
    alto = round(tam * 1.02)
    y0 = y - (len(lineas) - 1) * alto / 2
    sombra = Image.new('L', im.size, 0)
    d = ImageDraw.Draw(sombra)
    for k, li in enumerate(lineas):
        d.text((540 + tam * 0.03, y0 + k * alto + tam * 0.06), li, font=letra, fill=210, anchor='mm', stroke_width=borde, stroke_fill=210)
    im.paste((12, 8, 18), (0, 0), sombra.filter(ImageFilter.GaussianBlur(tam * 0.06)))
    d = ImageDraw.Draw(im)
    for k, li in enumerate(lineas):
        x0, _, x1, _ = d.textbbox((540, y0 + k * alto), li, font=letra, anchor='mm', stroke_width=borde)
        if x0 < 60 or x1 > 1020:
            raise SystemExit(f'«{li}» no cabe ({x1 - x0:.0f} px): baja --tam o parte la línea con |')
        d.text((540, y0 + k * alto), li, font=letra, fill='#ffffff', anchor='mm', stroke_width=borde, stroke_fill='#141414')
    im.save(salida, quality=93, subsampling=0)
    print(salida, im.size, f'{os.path.getsize(salida) / 1024:.0f} KB')


main()
