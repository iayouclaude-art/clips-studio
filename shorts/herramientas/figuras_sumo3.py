# Más esculturas del vídeo del sumo: el descapotable del desfile del campeón. Morro hacia +z.
import numpy as np

from barro import Pieza, cap, elip, esf, smax, smin, tira
from figuras_sumo import COLOR
from figuras_tubo import AMAR, BLANCO, CREMA, CREMA2, CREMA3, GOMA, LUZ, METAL, NEGRO, ROJO, rect


def _redonda(p, c, h, r):
    """caja con todas las aristas redondeadas"""
    q = [np.maximum(np.abs(p[i] - c[i]) - h[i] + r, 0) for i in range(3)]
    dentro = np.maximum(np.maximum(np.abs(p[0] - c[0]) - h[0], np.abs(p[1] - c[1]) - h[1]), np.abs(p[2] - c[2]) - h[2])
    return np.where(dentro < -r, dentro, np.sqrt(q[0] ** 2 + q[1] ** 2 + q[2] ** 2) - r)


def coche(p):
    """descapotable de los años cincuenta, corto y gordito (3.9 x 1.84 x 1.4 m)"""
    x, y, z = p
    P = Pieza(x.shape)
    ax = np.abs(x)
    q = (ax, y, z)
    # carrocería: cuerpo, aletas, capó y maletero
    d = _redonda(p, (0, 0.56, 0), (0.86, 0.25, 1.84), 0.20)
    d = smin(d, elip(q, (0.67, 0.66, 1.16), (0.25, 0.28, 0.78)), 0.10)
    d = smin(d, elip(q, (0.70, 0.66, -1.24), (0.25, 0.29, 0.76)), 0.10)
    d = smin(d, elip(p, (0, 0.76, 1.12), (0.60, 0.20, 0.92)), 0.12)
    d = smin(d, elip(p, (0, 0.76, -1.36), (0.62, 0.18, 0.60)), 0.12)
    # hueco de los asientos y pasos de rueda
    d = smax(d, -_redonda(p, (0, 1.02, -0.20), (0.665, 0.52, 0.86), 0.10), 0.04)
    for zz in (1.17, -1.17):
        d = smax(d, -np.maximum(np.hypot(y - 0.36, z - zz) - 0.445, 0.50 - ax), 0.03)
    P.mas(d, ROJO)
    P.m = np.where((P.m == ROJO) & (ax < 0.70) & (y > 0.40) & (np.abs(z + 0.20) < 0.88) & (y < 0.86), CREMA2, P.m).astype(np.int8)
    # panel claro de los lados con su junquillo cromado
    lado = (y - 0.60 - 0.07 * np.sin((z + 0.4) * 1.5)) * 0.9
    P.m = np.where((P.m == ROJO) & (lado < 0) & (ax > 0.60) & (y > 0.30), CREMA, P.m).astype(np.int8)
    P.mas(np.maximum(np.maximum(np.abs(d) - 0.026, np.abs(lado) - 0.020), 0.62 - ax), METAL, 0.004)
    P.mas(np.maximum(np.maximum(np.abs(d + 0.004) - 0.030, np.abs(rect(x, z, 0, -0.20, 1.36, 1.74, 0.12)) - 0.024), 0.70 - y), METAL, 0.006)
    # capó: nervio y adorno
    P.mas(cap(p, (0, 0.955, 0.42), (0, 0.80, 1.88), 0.013), METAL, 0.01)
    P.mas(tira(p, [(0, 0.88, 1.72), (0, 0.93, 1.80), (0, 0.98, 1.72)], [0.02, 0.028, 0.012], 0.01), METAL, 0.006)
    # asientos acolchados
    for zz, yy, h in ((-0.02, 0.84, 0.26), (-0.98, 0.93, 0.22)):
        a = _redonda(p, (0, yy, zz), (0.62, h, 0.10), 0.09)
        a = a - 0.012 * np.abs(np.sin(x * 21)) * (np.abs(y - yy) < h)
        P.mas(a, CREMA3, 0.02)
    for zz in (0.24, -0.70):
        a = _redonda(p, (0, 0.62, zz), (0.62, 0.11, 0.25), 0.09)
        P.mas(a - 0.010 * np.abs(np.sin(x * 21)), CREMA3, 0.02)
    # parabrisas (solo el marco), salpicadero y volante
    m = [(-0.68, 0.92, 0.66), (-0.62, 1.34, 0.46), (0.62, 1.34, 0.46), (0.68, 0.92, 0.66), (-0.68, 0.92, 0.66)]
    for a, b in zip(m[:-1], m[1:]):
        P.mas(cap(p, a, b, 0.024), METAL, 0.008)
    P.mas(_redonda(p, (0, 0.88, 0.60), (0.64, 0.07, 0.07), 0.05), CREMA2, 0.02)
    c = np.array([-0.32, 1.00, 0.40])
    n = np.array([0, 0.55, -0.835])
    w = (x - c[0]) * n[0] + (y - c[1]) * n[1] + (z - c[2]) * n[2]
    r = np.sqrt(np.maximum((x - c[0]) ** 2 + (y - c[1]) ** 2 + (z - c[2]) ** 2 - w ** 2, 0))
    P.mas(np.hypot(r - 0.17, w) - 0.024, NEGRO, 0.004)
    P.mas(np.maximum(np.abs(x - c[0]) - 0.020, np.maximum(r - 0.17, np.abs(w) - 0.018)), METAL, 0.004)
    P.mas(cap(p, tuple(c), (-0.32, 0.86, 0.62), 0.02), METAL, 0.004)
    # calandra, faros y paragolpes
    g = np.hypot(x / 0.46, (y - 0.56) / 0.155)
    P.mas(np.maximum(np.abs(g - 1) * 0.15 - 0.022, np.abs(z - 1.85) - 0.06), METAL, 0.01)
    P.mas(np.maximum((g - 1) * 0.15, np.abs(z - 1.82) - 0.04), NEGRO, 0.006)
    P.mas(np.maximum(np.maximum(np.abs((x / 0.085) % 1 - 0.5) * 0.085 - 0.016, (g - 1) * 0.15), np.abs(z - 1.85) - 0.035), METAL, 0.004)
    P.mas(elip(q, (0.67, 0.70, 1.80), (0.165, 0.165, 0.18)), METAL, 0.02)
    P.mas(elip(q, (0.67, 0.70, 1.88), (0.128, 0.128, 0.13)), LUZ, 0.004)
    for s in (1, -1):
        P.mas(cap(p, (-0.80, 0.36, s * 1.97), (0.80, 0.36, s * 1.97), 0.062), METAL, 0.02)
        P.mas(cap(q, (0.80, 0.36, s * 1.97), (0.90, 0.40, s * 1.66), 0.055), METAL, 0.02)
        P.mas(cap(q, (0.34, 0.30, s * 1.99), (0.34, 0.50, s * 1.99), 0.045), METAL, 0.015)
    for yy in (0.70, 0.58):  # pilotos
        P.mas(esf(q, (0.70, yy, -1.93), 0.062), ROJO if yy > 0.6 else AMAR, 0.004)
        P.mas(np.maximum(np.abs(np.hypot(ax - 0.70, y - yy) - 0.066) - 0.012, np.abs(z + 1.93) - 0.03), METAL, 0.004)
    # manillas y retrovisores
    P.mas(cap(q, (0.89, 0.76, -0.24), (0.89, 0.76, -0.06), 0.024), METAL, 0.004)
    P.mas(cap(q, (0.80, 0.86, 0.52), (0.92, 0.98, 0.54), 0.022), METAL, 0.004)
    P.mas(elip(q, (0.94, 1.00, 0.54), (0.075, 0.062, 0.030)), METAL, 0.006)
    # ruedas de banda blanca con tapacubos
    for zz in (1.17, -1.17):
        r = np.hypot(y - 0.36, z - zz)
        t = np.hypot(np.maximum(np.abs(r - 0.27) - 0.045, 0), np.maximum(np.abs(ax - 0.76) - 0.065, 0)) - 0.045
        t = t + 0.006 * np.where(r > 0.33, np.abs(np.sin(np.arctan2(y - 0.36, z - zz) * 26)), 0)
        P.mas(t, GOMA)
        P.m = np.where((P.m == GOMA) & (r > 0.205) & (r < 0.292) & (ax > 0.80), BLANCO, P.m).astype(np.int8)
        P.mas(np.maximum(r - 0.215, np.abs(ax - 0.77) - 0.055), METAL, 0.01)
        P.mas(elip((ax, y, z), (0.82, 0.36, zz), (0.045, 0.13, 0.13)), METAL, 0.01)
        P.m = np.where((np.hypot(r - 0.155, ax - 0.83) < 0.03) & (P.m == METAL), ROJO, P.m).astype(np.int8)
    return P


FIG = {'coche': coche}
PARTES = {'coche': {'esc': 2.0, 'cajas': [((-1.06, -0.06, -2.10), (1.06, 1.42, 2.10), 2.4, 70000)]}}
TEXTURA = {'coche': 420}
PLANAS = {}
ARRIBA = {}
VETEADO = {'coche': 0.004}
BARNIZ = {}
