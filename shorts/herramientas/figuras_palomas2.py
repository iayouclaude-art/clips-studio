# Esculturas del vídeo 20, segunda tanda (28-12-2026): dos nubes de dibujo animado (bolas fundidas con la panza casi plana; las esferas
# sueltas de antes se cortaban unas a otras y la sombra salía en dientes de sierra) y el cartel en forma de flecha clavado en una de ellas.
import numpy as np

from barro import Pieza, cap, elip, esf, poli2, smax, smin
from figuras_columpio2 import AMAR, BLANCO, METAL, NOGAL, ORO, ROJO, azar, texto
from figuras_columpio2 import COLOR as _COLOR

NUBA, NUBB = 72, 73
COLOR = {**_COLOR, NUBA: ('#a8b8ea', '#dce6fb', '#ffffff', '#ffffff'), NUBB: ('#8ca4e0', '#b0c6f4', '#d4e2fc', '#f2f8ff')}
ARRIBA, VETEADO, BARNIZ = {}, {}, {}
BOLD = 'Cabin-Bold'


def _nube(p, bolas, corte):
    x, y, z = p
    P = Pieza(x.shape)
    d = None
    for cx, cy, cz, r in bolas:
        e = elip(p, (cx, cy, cz), (r * 1.06, r * 0.96, r * 0.92))
        d = e if d is None else smin(d, e, 0.10)
    d = smax(d, -(y - corte), 0.16)  # la panza, casi plana
    P.mas(d, NUBA)
    on = 0.05 * np.sin(x * 3.1 + 0.7) + 0.03 * np.sin(x * 7.3)
    P.m = np.where(y < corte + 0.20 + on, NUBB, P.m).astype(np.int8)
    return P


def nubez(p):
    """nube grande y redondeada, 4.0 x 1.9 m; la panza en y = 0"""
    return _nube(p, [(-1.52, 0.30, 0.02, 0.44), (-1.06, 0.52, -0.10, 0.60), (-0.42, 0.86, 0.02, 0.80), (0.36, 1.00, -0.08, 0.84), (1.00, 0.60, 0.04, 0.62), (1.52, 0.32, -0.02, 0.44),
                     (-0.72, 0.34, 0.42, 0.52), (0.10, 0.38, 0.50, 0.60), (0.80, 0.30, 0.42, 0.48), (-0.06, 1.42, -0.16, 0.46)], 0.0)


def nubez2(p):
    """nube alargada, 5.0 x 1.4 m"""
    return _nube(p, [(-2.10, 0.22, 0.0, 0.34), (-1.62, 0.36, 0.06, 0.48), (-0.98, 0.58, -0.08, 0.62), (-0.30, 0.44, 0.10, 0.54), (0.36, 0.66, -0.04, 0.68), (1.06, 0.46, 0.08, 0.56), (1.66, 0.34, -0.04, 0.46),
                     (2.12, 0.20, 0.02, 0.32), (-0.60, 0.24, 0.40, 0.42), (0.74, 0.26, 0.42, 0.44)], 0.0)


def flechaz(p):
    """cartel de tablas en forma de flecha que apunta a +x y mira a +z, con el poste clavado en una nube; 3.7 x 2.9 m (el poste baja hasta y = -0.6)"""
    x, y, z = p
    P = Pieza(x.shape)
    P.mas(cap(p, (-0.25, -0.60, -0.07), (-0.25, 2.18, -0.07), 0.085, 0.070), NOGAL, 0.02)
    P.mas(esf(p, (-0.25, 2.26, -0.07), 0.095), ORO, 0.01)
    fl = [(-1.86, 1.14), (0.98, 1.10), (0.96, 0.82), (1.80, 1.54), (0.96, 2.26), (0.98, 1.98), (-1.86, 1.94), (-1.68, 1.54)]
    v = poli2(x, y, fl)
    P.mas(np.maximum(v, np.abs(z - 0.055) - 0.050) * 0.9, AMAR, 0.02)
    P.mas(np.maximum(v + 0.075, np.abs(z - 0.075) - 0.055) * 0.9, ROJO, 0.012)
    for yy in (1.41, 1.67):  # las juntas de las tablas
        P.menos(np.maximum(np.maximum(np.abs(y - yy) - 0.008, v + 0.08), np.abs(z - 0.13) - 0.012), 0.006)
    P.mas(np.maximum(texto(x, y, 'SHANGHAI', -0.36, 1.54, 0.36, BOLD), np.abs(z - 0.135) - 0.026) * 0.9, BLANCO, 0.004)
    for cx, cy in ((-1.60, 1.80), (-1.60, 1.28), (0.86, 1.86), (0.86, 1.22)):
        P.mas(elip(p, (cx, cy, 0.135), (0.034, 0.034, 0.020)), METAL, 0.003)
    return P


FIG = {'nubez': nubez, 'nubez2': nubez2, 'flechaz': flechaz}
PARTES = {
    'nubez': {'esc': 2.4, 'cajas': [((-2.05, -0.03, -1.10), (2.05, 1.96, 1.18), 2.4, 40000)]},
    'nubez2': {'esc': 2.4, 'cajas': [((-2.52, -0.03, -0.86), (2.52, 1.40, 0.92), 2.4, 40000)]},
    'flechaz': {'esc': 1.4, 'cajas': [((-1.94, -0.70, -0.18), (1.88, 2.40, 0.20), 1.3, 50000)]},
}
TEXTURA = {'nubez': 200, 'nubez2': 200, 'flechaz': 560}
PLANAS = {}
