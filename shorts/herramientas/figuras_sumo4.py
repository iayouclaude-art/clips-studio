# Esculturas del final del vídeo del sumo (lo pidió el usuario el 23-12-2026: «El de sumo no esta completo creo»):
# la copa gigante de las matemáticas, el cartel que cancela el torneo y el hatillo que les tiran detrás a los expulsados.
import numpy as np

from barro import F, Pieza, cajar, cap, elip, esf, espiral, perfil, smax, smin, ss, tira
from figuras_sumo import CIPRES, CIPRES2, COLOR as _C, PAPELJ, SEDA
from figuras_tubo import BLANCO, GRANATE, METAL, NOCHE, ORO, ROJO, VERDE2, YESO, rect, texto

COLOR = {**_C}
ARRIBA = {}
VETEADO = {'trofeo': 0.006, 'cancelado': 0.014}
BARNIZ = {}

# ------------------------------------------------------------------------------------------------ la copa
CY = [0.80, 0.86, 0.94, 1.06, 1.22, 1.40, 1.58, 1.70, 1.78, 1.84, 1.88]
CR = [0.13, 0.27, 0.42, 0.55, 0.655, 0.705, 0.715, 0.70, 0.715, 0.765, 0.775]
TY = [0.36, 0.42, 0.50, 0.57, 0.62, 0.67, 0.73, 0.80, 0.86]
TR = [0.31, 0.20, 0.115, 0.10, 0.175, 0.175, 0.095, 0.13, 0.27]


def _curva(pts, rs, n=7):
    """los mismos puntos unidos por una curva suave (Catmull-Rom), con su grosor: las asas a tramos rectos parecían ramas"""
    A = np.array([(*a, r) for a, r in zip(pts, rs)])
    A = np.vstack([2 * A[0] - A[1], A, 2 * A[-1] - A[-2]])
    L = []
    for i in range(1, len(A) - 2):
        for t in np.arange(n) / n:
            L.append(0.5 * (2 * A[i] + (A[i + 1] - A[i - 1]) * t + (2 * A[i - 1] - 5 * A[i] + 4 * A[i + 1] - A[i + 2]) * t ** 2 + (3 * A[i] - A[i - 1] - 3 * A[i + 1] + A[i + 2]) * t ** 3))
    L.append(A[-2])
    L = np.array(L)
    return [tuple(v[:3]) for v in L], [float(v[3]) for v in L]


def trofeo(p):
    """copa de campeones de 2.6 m: MATH en grande, dos asas y, de remate, el busto de un cerebrito con sus gafas"""
    x, y, z = p
    P = Pieza(x.shape)
    ax = np.abs(x)
    q = (ax, y, z)
    r, th = np.hypot(x, z), np.arctan2(z, x)
    # peana lacada de dos cuerpos con filetes de oro y su placa
    for y0, y1, R in ((0.0, 0.17, 0.50), (0.17, 0.35, 0.415)):
        P.mas(smax(r - R, np.abs(y - (y0 + y1) / 2) - (y1 - y0) / 2, 0.02), GRANATE)
        for yy in (y0 + 0.018, y1 - 0.018):
            P.mas(np.hypot(r - R, y - yy) - 0.017, ORO, 0.004)
    P.mas(np.maximum(np.maximum(rect(x, y, 0, 0.26, 0.56, 0.135, 0.02), np.abs(r - 0.42) - 0.016), -z), ORO, 0.003)
    g = texto(x, y, 'CHAMPS', 0, 0.26, 0.086)
    P.menos(np.maximum(np.maximum(g, np.abs(r - 0.440) - 0.014), -z), 0.002, GRANATE)
    # pie torneado con su nudo
    R = perfil(y, TY, TR)
    P.mas(np.maximum((r - R) * 0.75, np.abs(y - 0.61) - 0.25), ORO, 0.01)
    P.d = np.where((np.abs(y - 0.645) < 0.05) & (r > 0.10), P.d + 0.010 * (np.abs(np.sin(th * 10)) - 0.5), P.d).astype(F)
    # cuenco: gallones abajo, cenefa de esmalte arriba y labio vuelto
    ga = ss(1.20, 1.02, y) * ss(0.82, 0.92, y)
    R = perfil(y, CY, CR) + ga * (0.030 * np.abs(np.cos(th * 11)) ** 0.7 - 0.012)
    P.mas(np.maximum((r - R) * 0.72, np.abs(y - 1.34) - 0.54), ORO, 0.012)
    P.mas(np.hypot(r - 0.770, y - 1.872) - 0.030, ORO, 0.01)
    P.mas(np.hypot(r - perfil(np.full_like(y, 1.215), CY, CR) - 0.004, y - 1.215) - 0.018, ORO, 0.006)
    P.mas(np.maximum(np.abs(r - perfil(y, CY, CR)) - 0.010, np.abs(y - 1.70) - 0.048), SEDA, 0.002)
    for yy in (1.645, 1.755):
        P.mas(np.hypot(r - perfil(np.full_like(y, yy), CY, CR) - 0.006, y - yy) - 0.013, ORO, 0.003)
    u = ((th / (2 * np.pi) * 26) % 1 - 0.5) * 2 * np.pi * 0.70 / 26
    P.mas(np.sqrt(u * u + (y - 1.70) ** 2 + (r - perfil(y, CY, CR) - 0.010) ** 2) - 0.020, ORO, 0.003)
    # MATH: letras gordas de esmalte con reborde de oro, pegadas a la curva del cuenco
    t = texto(x, y, 'MATH', 0, 1.425, 0.300)
    piel = r - perfil(y, CY, CR)
    P.mas(np.maximum(np.maximum(t - 0.026, np.abs(piel) - 0.022), -z) * 0.9, ORO, 0.004)
    P.mas(np.maximum(np.maximum(t, np.abs(piel) - 0.044), -z) * 0.9, SEDA)
    # asas: una curva grande con sus dos volutas
    for pts, rs in (
        ([(0.66, 1.735, 0), (0.80, 1.82, 0), (0.98, 1.86, 0), (1.12, 1.75, 0), (1.15, 1.56, 0), (1.08, 1.37, 0), (0.94, 1.24, 0), (0.78, 1.175, 0), (0.60, 1.15, 0)], [0.044, 0.050, 0.056, 0.062, 0.064, 0.060, 0.054, 0.048, 0.044]),
        ([(1.02, 1.85, 0), (1.14, 1.90, 0), (1.25, 1.87, 0), (1.28, 1.78, 0), (1.22, 1.72, 0), (1.17, 1.77, 0)], [0.044, 0.040, 0.036, 0.032, 0.028, 0.026]),
        ([(1.02, 1.30, 0), (1.12, 1.24, 0), (1.16, 1.14, 0), (1.09, 1.07, 0), (1.01, 1.11, 0), (1.03, 1.18, 0)], [0.042, 0.038, 0.034, 0.030, 0.027, 0.025]),
    ):
        P.mas(tira(q, *_curva(pts, rs)), ORO, 0.014)
    # tapa gallonada
    t = elip(p, (0, 1.875, 0), (0.715, 0.300, 0.715)) - 0.011 * np.abs(np.cos(th * 11)) ** 0.7 * ss(0.16, 0.42, r)
    P.mas(np.maximum(t, 1.86 - y) * 0.85, ORO, 0.014)
    P.mas(np.hypot(r - 0.125, y - 2.165) - 0.030, ORO, 0.01)
    # busto del cerebrito: hombros, pajarita, cabeza de judía, rizos y gafas
    P.mas(elip(p, (0, 2.20, 0), (0.185, 0.095, 0.120)), ORO, 0.02)
    P.mas(elip(p, (0, 2.425, 0.0), (0.178, 0.190, 0.150)), ORO, 0.012)
    for s in (-1, 1):
        P.mas(elip(p, (s * 0.052, 2.232, 0.118), (0.048, 0.034, 0.022)), SEDA, 0.004)
    P.mas(esf(p, (0, 2.232, 0.126), 0.020), ORO, 0.003)
    for i, (hx, hy, hz, hr) in enumerate([(-0.13, 2.545, 0.04, 0.062), (-0.055, 2.600, 0.055, 0.066), (0.035, 2.612, 0.05, 0.064), (0.115, 2.560, 0.045, 0.062), (0.165, 2.480, 0.02, 0.052), (-0.172, 2.475, 0.02, 0.052),
                                          (-0.10, 2.575, -0.05, 0.075), (0.02, 2.620, -0.04, 0.078), (0.11, 2.560, -0.06, 0.072), (0.0, 2.50, -0.10, 0.10)]):
        P.mas(esf(p, (hx, hy, hz), hr), ORO, 0.012)
    for s in (-1, 1):
        g = np.hypot(np.hypot(x - s * 0.078, y - 2.428) - 0.062, z - 0.150) - 0.014
        P.mas(g, NOCHE, 0.002)
        P.mas(elip(p, (s * 0.078, 2.428, 0.140), (0.016, 0.024, 0.016)), NOCHE, 0.002)
        P.mas(cap(p, (s * 0.138, 2.435, 0.140), (s * 0.180, 2.445, 0.02), 0.010), NOCHE, 0.002)
    P.mas(cap(p, (-0.020, 2.432, 0.156), (0.020, 2.432, 0.156), 0.010), NOCHE, 0.002)
    P.menos(np.maximum(np.maximum(np.abs(y - 2.318 - 1.8 * x * x) - 0.008, ax - 0.055), 0.10 - z), 0.003, NOCHE)
    return P


# ------------------------------------------------------------------------------------------------ el cartel
CAN_W, CAN_H = 2.72, 0.70


def cancelado(p):
    """cartel de tablas de 5.4 x 1.4 m, marco lacado con cantoneras de oro y CANCELED en letras rojas gordas"""
    x, y, z = p
    P = Pieza(x.shape)
    ax, ay = np.abs(x), np.abs(y)
    q = (ax, y, z)
    P.mas(cajar(p, (0, 0, 0), (CAN_W - 0.06, CAN_H - 0.06, 0.045), 0.01), PAPELJ)
    # las juntas de las cuatro tablas y su veta
    v = np.abs(((y + CAN_H) / (CAN_H / 2)) % 1 - 0.5)
    P.d = (P.d + np.where(z > 0, 0.008 * ss(0.47, 0.5, v) + 0.003 * np.sin(y * 60 + 2.2 * np.sin(x * 2.3) + 1.1 * np.sin(x * 5.1 + y * 4)), 0)).astype(F)
    m = np.maximum(np.abs(rect(x, y, 0, 0, 2 * CAN_W - 0.10, 2 * CAN_H - 0.10, 0.03)) - 0.065, np.abs(z) - 0.095)
    P.mas(m * 0.9, GRANATE, 0.006)
    P.mas(np.maximum(np.abs(rect(x, y, 0, 0, 2 * CAN_W - 0.28, 2 * CAN_H - 0.28, 0.02)) - 0.012, np.abs(z - 0.05) - 0.022), ORO, 0.004)
    e = np.maximum(np.maximum(np.abs(ax - CAN_W + 0.13) - 0.17, np.abs(ay - CAN_H + 0.13) - 0.17), np.abs(z) - 0.108)
    e = np.maximum(e, (CAN_W - ax) + (CAN_H - ay) - 0.36)
    P.mas(e * 0.9, ORO, 0.006)
    P.mas(esf((ax, ay, np.abs(z)), (CAN_W - 0.07, CAN_H - 0.07, 0.108), 0.030), ORO, 0.006)
    # letras: reborde oscuro y cara roja
    t = texto(x, y, 'CANCELED', 0, -0.005, 0.72)
    P.mas(np.maximum(t - 0.030, np.abs(z - 0.05) - 0.030) * 0.9, NOCHE, 0.002)
    P.mas(np.maximum(t, np.abs(z - 0.06) - 0.055) * 0.9, ROJO)
    # clavos y argollas para las cadenas
    for a in (0.62, 1.90):
        P.mas(np.hypot(np.hypot(ax - a, y - CAN_H - 0.085) - 0.075, z) - 0.024, METAL, 0.004)
        P.mas(cajar(q, (a, CAN_H + 0.005, 0), (0.075, 0.030, 0.07), 0.012), METAL, 0.006)
    return P


# ------------------------------------------------------------------------------------------------ el hatillo
def hatillo(p):
    """hatillo de tela verde con roleos blancos (karakusa), el de irse de casa con lo puesto: 0.6 m"""
    x, y, z = p
    P = Pieza(x.shape)
    r, th = np.hypot(x, z), np.arctan2(z, x)
    pl = 0.012 * np.abs(np.sin(th * 7 + 2.0 * np.sin(y * 9))) * ss(0.10, 0.44, y)
    d = smin(elip(p, (0, 0.215, 0), (0.300, 0.215, 0.280)), np.maximum(r - 0.10 - 0.16 * ss(0.50, 0.36, y), np.abs(y - 0.40) - 0.09), 0.06) + pl
    P.mas(np.maximum(d, -y), VERDE2)
    # nudo con las dos puntas
    P.mas(elip(p, (0, 0.485, 0), (0.090, 0.062, 0.075)), VERDE2, 0.015)
    for s in (-1, 1):
        o = tira(p, [(s * 0.04, 0.49, 0), (s * 0.15, 0.585, 0.02), (s * 0.27, 0.575, 0.0), (s * 0.335, 0.49, -0.02)], [0.050, 0.070, 0.058, 0.018], 0.03)
        P.mas(o + 0.010 * np.abs(np.sin(np.abs(x) * 40 + y * 18)), VERDE2, 0.012)
        P.mas(tira(p, [(s * 0.03, 0.46, 0.05), (s * 0.10, 0.40, 0.13), (s * 0.15, 0.31, 0.19)], [0.040, 0.046, 0.014], 0.02), VERDE2, 0.010)
    # dibujo: caracolillos blancos repartidos a tresbolillo sobre la tela, enlazados por un rabito
    u, v = th * 0.27, y * 1.05
    g = espiral(u, v, 0.142)
    fi = np.floor(v / 0.142)
    uu, vv = ((u + (fi % 2) * 0.071) / 0.142) % 1 - 0.5, (v / 0.142) % 1 - 0.5
    ro = np.hypot(uu, vv)
    rabo = (np.abs(ro - 0.44) < 0.030) & (np.arctan2(vv, uu) > 0.4) & (np.arctan2(vv, uu) < 2.4)
    P.m = np.where((P.m == VERDE2) & (np.abs(P.d) < 0.03) & ((g < 0.0066) | rabo), BLANCO, P.m).astype(np.int8)
    return P


FIG = {'trofeo': trofeo, 'cancelado': cancelado, 'hatillo': hatillo}
PARTES = {
    'trofeo': {'esc': 1.6, 'cajas': [((-1.36, -0.02, -0.84), (1.36, 2.215, 0.84), 1.6, 110000), ((-0.30, 2.215, -0.24), (0.30, 2.74, 0.24), 0.9, 26000)]},
    'cancelado': {'esc': 1.6, 'cajas': [((-2.80, -0.78, -0.14), (2.80, 0.92, 0.18), 1.7, 60000)]},
    'hatillo': {'esc': 1.0, 'cajas': [((-0.40, -0.02, -0.34), (0.40, 0.70, 0.34), 1.0, 16000)]},
}
TEXTURA = {'trofeo': 460, 'cancelado': 300, 'hatillo': 620}
PLANAS = {}
