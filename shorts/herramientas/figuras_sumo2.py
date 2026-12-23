# Más esculturas del vídeo 14 (sumo): baño público, despacho de los economistas, vestuario, aula, rueda de prensa y comisaría.
import numpy as np

from barro import F, Pieza, cajar, cap, elip, esf, motas, perfil, poli2, segm2, smax, smin, ss, tira  # noqa: F401
from figuras_sumo import *  # noqa: F401,F403
from figuras_sumo import COLOR, JP  # noqa: F401
from figuras_tubo import repetible
from figuras_wei import Relieve

ARRIBA = {}
VETEADO = {'calculadora': 0.012, 'movil': 0.008, 'camarafoto': 0.015, 'micros': 0.02}


def _mad(x, y, k=1.0):
    """vetas de madera: relieve pequeño a lo largo de x"""
    return 0.0035 * np.sin(y * 46 * k + 2.4 * np.sin(x * 2.9) + 1.3 * np.sin(x * 6.7 + y * 3))


# ------------------------------------------------------------------------------------------------ el baño
def tina(p):
    """tina de ciprés ovalada: 3.0 x 1.9 x 0.92, con aros de cobre"""
    x, y, z = p
    P = Pieza(x.shape)
    r = np.hypot(x / 1.5, z / 0.95)
    th = np.arctan2(z / 0.95, x / 1.5)
    d = (r - 1 - 0.04 * (y / 0.92)) * 1.05
    du = np.abs((th / (2 * np.pi) * 40) % 1 - 0.5)
    P.mas(np.maximum(d + 0.010 * ss(0.44, 0.5, du), np.abs(y - 0.46) - 0.46) * 0.85, CIPRES)
    P.menos(np.maximum(d + 0.085, 0.16 - y), 0.02, CIPRES2)
    P.d = (P.d + 0.35 * _mad(y * 3, th * 2)).astype(F)
    for yy in (0.20, 0.68):
        P.mas(np.maximum(np.abs(d - 0.045 * 0 - 0.008) - 0.020, np.abs(y - yy) - 0.036) * 0.85, BRONCE, 0.004)
    P.mas(np.maximum(np.abs(d + 0.04) - 0.075, np.abs(y - 0.93) - 0.028) * 0.85, CIPRES, 0.012)
    return P


def cubeta(p):
    """cubo pequeño de enjuagarse y su banqueta de madera"""
    x, y, z = p
    P = Pieza(x.shape)
    ro, th = np.hypot(x, z), np.arctan2(z, x)
    w = 0.135 + 0.02 * y / 0.2
    du = np.abs((th / (2 * np.pi) * 14) % 1 - 0.5)
    P.mas(np.maximum(np.abs(ro - w + 0.012 + 0.005 * ss(0.42, 0.5, du)) - 0.013, np.abs(y - 0.10) - 0.10), CIPRES)
    P.mas(np.maximum(ro - w + 0.02, np.abs(y - 0.02) - 0.02), CIPRES2)
    for yy in (0.05, 0.155):
        P.mas(np.maximum(np.abs(ro - 0.140 - 0.02 * yy / 0.2) - 0.008, np.abs(y - yy) - 0.012), ROJO, 0.003)
    P.mas(cap(p, (-0.13, 0.215, 0), (0.13, 0.215, 0), 0.013), CIPRES2, 0.01)
    for s in (-1, 1):
        P.mas(cajar(p, (s * 0.145, 0.185, 0), (0.010, 0.05, 0.03), 0.004), CIPRES, 0.004)
    return P


def banqueta(p):
    x, y, z = p
    P = Pieza(x.shape)
    P.mas(cajar(p, (0, 0.27, 0), (0.19, 0.022, 0.13), 0.01), CIPRES)
    for s in (-1, 1):
        P.mas(cajar(p, (s * 0.145, 0.13, 0), (0.018, 0.14, 0.115), 0.006), CIPRES2, 0.006)
    P.mas(cajar(p, (0, 0.13, 0), (0.15, 0.03, 0.012), 0.004), CIPRES)
    P.d = (P.d + 0.25 * _mad(x * 3, z * 2)).astype(F)
    return P


FUJ_W, FUJ_H = 6.0, 3.5


def murofuji(p):
    """pared del baño: azulejo blanco con espejos y grifos abajo, y el mural del monte Fuji arriba (6.0 x 3.5 m)"""
    x, y, z = p
    R = Relieve(x.shape, CIELO)
    Y0 = 1.32
    # --- mural
    t = (y - Y0) / (FUJ_H - Y0)
    R.m = np.where(y > Y0, np.where(t + 0.05 * np.sin(x * 2.2) < 0.50, CIELO2, CIELO), HORM).astype(np.int8)
    for i in range(3):  # bandas suaves del cielo
        q = y - Y0 - (FUJ_H - Y0) * (0.50 + 0.13 * i) - 0.05 * np.sin(x * (1.7 + i) + i)
        R.capa(np.maximum(np.abs(q) - 0.02, Y0 - y), 0.004, NIEVE, 0.02)
    sol = np.hypot(x - 4.75, y - 2.92) - 0.27
    R.capa(sol, 0.02, ROJO, 0.02)
    cx, base, cima = 2.75, 1.95, 3.18
    ax = np.abs(x - cx)
    lad = base + (cima - base) * np.clip(1 - (ax - 0.17) / 2.25, 0, 1) ** 2.1
    monte = np.maximum(y - np.where(ax < 0.17, cima - 0.03 + 0.02 * np.sin(x * 40), lad), base - y)
    R.capa(monte, 0.030, FUJI, 0.03)
    for k in range(9):  # barrancos
        a = -0.95 + 0.2375 * k
        R.capa(np.maximum(np.abs((x - cx) - a * (cima - y) * 1.35 - 0.02 * np.sin(y * 9 + k)) - 0.016, np.maximum(monte + 0.03, base - y)), 0.034, MAR, 0.016)
    diente = 2.70 + 0.16 * np.abs(((x - cx) * 3.4 + 0.3) % 1 - 0.5) * 2 + 0.05 * np.sin(x * 13)
    R.capa(np.maximum(monte + 0.01, diente - y), 0.042, NIEVE, 0.02)
    for c, h, w in ((0.7, 2.62, 0.62), (4.35, 2.36, 0.72), (1.55, 2.98, 0.40), (5.45, 2.42, 0.45), (3.75, 3.18, 0.44)):  # nubes de tres lóbulos
        d = np.minimum(np.minimum(np.hypot((x - c) / 1.5, y - h) - w * 0.22, np.hypot((x - c - w * 0.42) / 1.4, y - h + 0.03) - w * 0.16), np.hypot((x - c + w * 0.45) / 1.4, y - h + 0.03) - w * 0.15)
        R.capa(np.maximum(d, h - w * 0.13 - y), 0.05, NIEVE, 0.05)
    mar = y - 1.97 - 0.012 * np.sin(x * 11)
    R.capa(np.maximum(mar, Y0 - y), 0.034, MAR2, 0.02)
    for i in range(6):  # olas
        yy = 1.90 - 0.095 * i
        u = (x * (2.2 - 0.18 * i) + 0.37 * i) % 1 - 0.5
        R.capa(np.maximum(np.maximum(np.abs(y - yy - 0.028 * np.cos(u * 2 * np.pi)) - 0.010 - 0.003 * i, np.abs(u) - 0.40), Y0 - y), 0.044, MAR if i % 2 else NIEVE, 0.01)
    for s, c in ((1, 0.42), (-1, 5.65)):  # islotes con pino
        R.capa(np.maximum(np.hypot((x - c) / 1.9, y - 1.60) - 0.40, 1.52 - y), 0.06, VERDEO, 0.04)
        R.capa(np.maximum(np.hypot((x - c) / 1.9, y - 1.52) - 0.34, 1.42 - y), 0.055, HORM2, 0.03)
        tr = np.minimum(segm2(x, y, (c, 1.9), (c + 0.10 * s, 2.25)), segm2(x, y, (c + 0.10 * s, 2.25), (c + 0.02 * s, 2.62))) - 0.028
        R.capa(tr, 0.075, CORTEZAT, 0.02)
        for dx, dy, w in ((0.26, 2.22, 0.26), (-0.12, 2.38, 0.24), (0.16, 2.52, 0.22), (0.0, 2.68, 0.19)):
            R.capa(np.hypot((x - c - dx * s) / 2.0, y - dy) - w * 0.36 + 0.010 * np.sin(x * 60) * np.sin(y * 70), 0.095, VERDEO, 0.03)
    # barquito
    R.capa(poli2(x, y, [(1.52, 1.72), (2.02, 1.72), (1.92, 1.62), (1.60, 1.62)]), 0.065, ROBLE, 0.02)
    R.capa(poli2(x, y, [(1.75, 1.75), (1.75, 2.16), (2.0, 1.80)]), 0.065, NIEVE, 0.015)
    # --- cenefa y azulejo
    R.capa(np.abs(y - Y0) - 0.06, 0.07, AZUL, 0.02)
    R.capa(np.maximum(np.abs(y - Y0) - 0.035, np.abs(np.abs((x / 0.15) % 1 - 0.5) + np.abs((y - Y0) / 0.15) - 0.25) - 0.05), 0.082, BLANCO, 0.01)
    d, r = losetas(x, y, 0.10, 0.10, 0.0)
    ab = y < Y0 - 0.06
    R.h = np.where(ab, 0.004 + 0.012 * np.sqrt(ss(0, 0.010, d - 0.004)), R.h).astype(F)
    R.m = np.where(ab, np.where(d > 0.004, np.where((np.floor(y / 0.10) == 11), CELESTE, np.where(r < 0.75, BLANCO, YESO2)), HORM2), R.m).astype(np.int8)
    u = (x % 1.2) - 0.6
    R.capa(rect(u, y, 0, 0.92, 0.52, 0.42, 0.03), 0.045, METAL, 0.02)
    esp = rect(u, y, 0, 0.92, 0.46, 0.36, 0.02)
    R.capa(esp, 0.05, VIDRIO, 0.004)
    R.capa(np.maximum(np.abs(u + 0.4 * (y - 0.92) + 0.06) - 0.03, esp + 0.01), 0.053, CRISTAL, 0.004)
    R.capa(rect(u, y, 0, 0.52, 0.36, 0.05, 0.02), 0.06, METAL, 0.02)
    for s, m in ((-1, ROJO), (1, AZUL)):
        R.capa(np.hypot(u - 0.13 * s, y - 0.52) - 0.045, 0.09, m, 0.03)
        R.capa(np.maximum(np.abs(u - 0.13 * s) - 0.018, np.abs(y - 0.44) - 0.05), 0.075, METAL, 0.015)
    return talla(R, z, rect(x, y, FUJ_W / 2, FUJ_H / 2, FUJ_W, FUJ_H))


@repetible(2.4)
def suelobano(p):
    """suelo del baño: piedrecitas redondas azules y blancas"""
    x, y, z = p
    R = Relieve(x.shape, HORM2)
    n = 20
    w = 2.4 / n
    d = np.full(x.shape, 9.0, F)
    r = np.zeros(x.shape, F)
    i0, j0 = np.floor(x / w), np.floor(y / w)
    for i in (-1, 0, 1):
        for j in (-1, 0, 1):
            a, b = i0 + i, j0 + j
            A, B = a % n, b % n
            cx = (a + 0.5 + 0.5 * (azar(A, B) - 0.5)) * w
            cy = (b + 0.5 + 0.5 * (azar(A, B, 3.0) - 0.5)) * w
            q = np.hypot((x - cx) * (0.85 + 0.3 * azar(A, B, 5.0)), y - cy)
            r = np.where(q < d, azar(A, B, 7.0), r)
            d = np.where(q < d, q, d)
    q = d - 0.052
    R.h = np.where(q < 0, 0.018 * np.sqrt(ss(0, 0.03, -q)), 0).astype(F)
    R.m = np.where(q < 0, np.where(r < 0.35, BLANCO, np.where(r < 0.6, YESO2, np.where(r < 0.85, CELESTE, FUJI))), HORM2).astype(np.int8)
    return talla(R, z, rect(x, y, 1.2, 1.2, 2.4, 2.4))


# ------------------------------------------------------------------------------------------------ vestuario
def shoji(p):
    """dos puertas correderas de papel con su celosía y el dintel calado (3.6 x 2.9 m); la luz viene de detrás"""
    x, y, z = p
    R = Relieve(x.shape, CIPRES2)
    R.h += 0.02
    for c in (0.93, 2.67):
        q = rect(x, y, c, 1.12, 1.62, 2.06)
        R.h = np.where(q < 0, 0.0, R.h).astype(F)
        R.m = np.where(q < 0, PAPELJ, R.m).astype(np.int8)
        R.capa(np.abs(q + 0.02) - 0.045, 0.055, CIPRES, 0.012)
        R.capa(np.maximum(np.abs(y - 0.30) - 0.21, q), 0.040, CIPRES, 0.012)  # tabla de abajo, con ondas talladas
        R.capa(np.maximum(np.maximum(np.abs(np.hypot((x - c) % 0.3 - 0.15, y - 0.16) % 0.07 - 0.035) - 0.008, np.abs(y - 0.30) - 0.16), q + 0.09), 0.055, CIPRES2, 0.006)
        ce = np.minimum(np.abs(((x - c) / 0.27 + 0.5) % 1 - 0.5) * 0.27, np.abs(((y - 0.55) / 0.235 + 0.5) % 1 - 0.5) * 0.235) - 0.011
        R.capa(np.maximum(np.maximum(ce, q), 0.50 - y), 0.034, CIPRES, 0.008)
    R.capa(np.abs(y - 2.23) - 0.055, 0.085, CIPRES, 0.02)
    R.capa(np.abs(y - 2.84) - 0.06, 0.09, CIPRES, 0.02)
    q = rect(x, y, 1.8, 2.535, 3.5, 0.50)
    R.h = np.where(q < 0, 0.0, R.h).astype(F)
    R.m = np.where(q < 0, PAPELJ, R.m).astype(np.int8)
    k = np.abs(((x + y) / 0.16) % 1 - 0.5) * 0.16
    k2 = np.abs(((x - y) / 0.16) % 1 - 0.5) * 0.16
    R.capa(np.maximum(np.minimum(k, k2) - 0.010, q), 0.03, CIPRES, 0.008)
    for c in (0.0, 1.8, 3.6):
        R.capa(np.abs(x - c) - 0.075, 0.095, CIPRES, 0.02)
    R.capa(np.hypot(x - 1.72 + 0.13, y - 1.05) - 0.035, 0.07, BRONCE, 0.01)
    R.capa(np.hypot(x - 1.88 - 0.13, y - 1.05) - 0.035, 0.07, BRONCE, 0.01)
    R.h = (R.h + np.where((R.m == CIPRES) | (R.m == CIPRES2), _mad(x, y), 0)).astype(F)
    return talla(R, z, rect(x, y, 1.8, 1.45, 3.6, 2.9))


@repetible(1.8)
def tatami(p):
    """dos tatamis de 1.8 x 0.9 con su ribete de tela"""
    x, y, z = p
    fila = np.floor(y / 0.9)
    v = y - fila * 0.9
    R = Relieve(x.shape, TATAMI)
    q = np.sin(x * 2 * np.pi / 0.0145)
    R.h = (0.012 + 0.0022 * q * np.where(np.sin(v * 2 * np.pi / 0.035) > 0, 1, -1)).astype(F)
    R.m = np.where(azar(np.floor(x / 0.06), np.floor(v / 0.45) + fila) > 0.62, TATAMI2, TATAMI).astype(np.int8)
    b = np.minimum(v, 0.9 - v) - 0.038
    R.capa(b, 0.018, VERDE, 0.004)
    R.capa(np.maximum(np.abs(np.abs(((x / 0.09) % 1) - 0.5) + np.abs(np.minimum(v, 0.9 - v) - 0.019) / 0.09 - 0.17) - 0.03, b), 0.020, ORO, 0.003)
    R.h = np.where(np.minimum(np.minimum(v, 0.9 - v), np.minimum(x, 1.8 - x)) < 0.003, 0, R.h).astype(F)
    return talla(R, z, rect(x, y, 0.9, 0.9, 1.8, 1.8))


def farolp(p):
    """farol de papel (chōchin) con sus costillas, tapas negras y letras"""
    x, y, z = p
    P = Pieza(x.shape)
    ro, th = np.hypot(x, z), np.arctan2(x, z)
    w = perfil(y, [-0.36, -0.30, -0.12, 0.12, 0.30, 0.36], [0.135, 0.20, 0.262, 0.262, 0.20, 0.135])
    cost = 0.012 * np.abs(np.sin((y + 0.36) * np.pi / 0.052))
    P.mas(np.maximum(ro - w + 0.012 - cost, np.abs(y) - 0.36) * 0.75, PAPELJ)
    v = texto(th * 0.262, y, '相', 0, 0.115, 0.19, JP)
    v = np.minimum(v, texto(th * 0.262, y, '撲', 0, -0.115, 0.19, JP))
    v = np.minimum(v, np.where(z < 0, 9.0, 9.0))
    cuerpo = P.m == PAPELJ
    P.m = np.where(cuerpo & (v < 0) & (z > 0) & (np.abs(P.d) < 0.03), NEGRO, P.m).astype(np.int8)
    P.m = np.where(cuerpo & (np.abs(np.abs(y) - 0.275) < 0.028) & (np.abs(P.d) < 0.03), ROJO, P.m).astype(np.int8)
    for s in (-1, 1):
        P.mas(np.maximum(np.abs(ro - 0.125) - 0.022, np.abs(y - s * 0.385) - 0.032), NEGRO, 0.004)
        P.mas(np.hypot(ro - 0.142, y - s * 0.36) - 0.012, ORO, 0.003)
    P.mas(np.maximum(np.abs(np.hypot(x, y - 0.42) - 0.115) - 0.008, np.maximum(np.abs(z) - 0.008, 0.41 - y)), NEGRO)
    P.mas(tira(p, [(0, -0.41, 0), (0, -0.50, 0), (0, -0.66, 0)], [0.012, 0.028, 0.042], 0.01) + 0.004 * np.sin(th * 14), ROJO)
    return P


def taquillas(p):
    """estantería de vestuario: huecos con ropa doblada, toallas, sandalias y aceite del pelo (2.4 x 2.4 m)"""
    x, y, z = p
    R = Relieve(x.shape, CIPRES)
    R.h += 0.24
    nx, ny = 3, 4
    w, h = 2.4 / nx, 2.4 / ny
    i, j = np.floor(x / w), np.floor(y / h)
    u, v = x - (i + 0.5) * w, y - j * h
    q = rect(u, v, 0, h / 2, w - 0.09, h - 0.08, 0.01)
    R.h = np.where(q < 0, 0.0, R.h).astype(F)
    R.m = np.where(q < 0, ROBLE2, R.m).astype(np.int8)
    r = azar(i, j, 1.0)
    # pila de ropa doblada
    k = np.floor((v - 0.04) / 0.062)
    ca = azar(i, j, k)
    ro = np.maximum(rect(u, v, -0.12, 0.04 + 0.062 * (k + 0.5), 0.34 + 0.03 * ca, 0.060, 0.026), np.where((k >= 0) & (k < 3 + np.floor(3 * r)), -9, 9))
    cols = np.array([TELA2, GRANATE, BLANCO, MORADO, VERDE2, NARANJA, CELESTE])
    for m in range(len(cols)):
        R.capa(np.where(np.floor(ca * 6.99) == m, ro, 9.0), 0.17, int(cols[m]), 0.03)
    # toalla enrollada o botes
    t = np.hypot(u - 0.20, v - 0.115) - 0.075
    R.capa(np.where(r > 0.5, t, 9.0), 0.16, BLANCO, 0.05)
    R.linea(np.where(r > 0.5, np.maximum(np.abs(np.hypot(u - 0.20, v - 0.115) % 0.026 - 0.013), t + 0.01), 9.0), 0.003, 0.165, TELA2)
    b = np.minimum(rect(u, v, 0.18, 0.13, 0.10, 0.18, 0.02), rect(u, v, 0.18, 0.25, 0.05, 0.07, 0.01))
    R.capa(np.where(r <= 0.5, b, 9.0), 0.15, COBREV, 0.03)
    R.capa(np.where(r <= 0.5, rect(u, v, 0.18, 0.13, 0.102, 0.07), 9.0), 0.155, CREMA3, 0.01)
    # rótulo de madera en el canto
    R.capa(rect(u, v, 0, h - 0.005, 0.24, 0.07, 0.01), 0.27, CREMA3, 0.01)
    R.capa(np.where(np.floor(azar(i, j, 9.0) * 2) > 0, texto(u, v, '力士', 0, h - 0.005, 0.05, JP), texto(u, v, '東西', 0, h - 0.005, 0.05, JP)), 0.276, NEGRO, 0.004)
    R.h = (R.h + np.where((R.m == CIPRES) & (q >= 0), _mad(x, y), 0)).astype(F)
    return talla(R, z, rect(x, y, 1.2, 1.2, 2.4, 2.4))


# ------------------------------------------------------------------------------------------------ despacho de los economistas
def librero(p):
    """estantería llena de libros y papeles (2.4 x 3.0 m)"""
    x, y, z = p
    R = Relieve(x.shape, ROBLE)
    R.h += 0.26
    n = 6
    h = 3.0 / n
    j = np.floor(y / h)
    v = y - j * h
    c = np.floor(x / 1.2)
    u = x - (c + 0.5) * 1.2
    q = rect(u, v, 0, h / 2, 1.13, h - 0.055, 0.006)
    R.h = np.where(q < 0, 0.0, R.h).astype(F)
    R.m = np.where(q < 0, ROBLE2, R.m).astype(np.int8)
    cols = np.array([GRANATE, AZUL, VERDE, NARANJA, CREMA2, MORADO, ROJO, TELA2, AMAR, PIZARRA, CELESTE, NEGRO])
    ancho = 0.058
    k = np.floor((u + 0.565) / ancho)
    s = u + 0.565 - (k + 0.5) * ancho
    a, b = azar(k + 31 * c, j), azar(k + 31 * c, j, 5.0)
    H = (h - 0.09) * (0.62 + 0.34 * a)
    lib = np.maximum(rect(s, v, 0, 0.028 + H / 2, ancho * (0.80 + 0.16 * b), H, 0.008), q + 0.004)
    hueco = azar(np.floor(k / 4), j + 7 * c, 2.0) > 0.80  # un hueco cada tanto, con papeles tumbados
    kk = np.floor((v - 0.03) / 0.034)
    pap = np.maximum(np.maximum(np.abs(((k % 4) * ancho + s + ancho / 2 - ancho * 2)) - 0.095 + 0.02 * azar(kk, j), np.abs((v - 0.03) - (kk + 0.5) * 0.034) - 0.015), np.maximum(-kk, kk - 6 - 3 * azar(np.floor(k / 4), j)))
    for m in range(len(cols)):
        R.capa(np.where(~hueco & (np.floor(b * 11.99) == m), lib, 9.0), 0.20, int(cols[m]), 0.018)
    R.capa(np.where(hueco, np.maximum(pap, q), 9.0), 0.19, CREMA3, 0.008)
    tit = np.maximum(np.abs(s) - 0.012, np.minimum(np.abs(v - 0.028 - H * 0.62) - H * 0.14, np.abs(v - 0.028 - H * 0.2) - 0.012))
    R.capa(np.where(~hueco, np.maximum(tit, lib + 0.012), 9.0), 0.205, ORO, 0.004)
    R.h = (R.h + np.where((R.m == ROBLE) & (q >= 0), _mad(x, y), 0)).astype(F)
    return talla(R, z, rect(x, y, 1.2, 1.5, 2.4, 3.0))


PIZ_W, PIZ_H = 3.6, 2.0


def _tiza(x, y, d, g=0.011):
    return np.abs(d) - g * (0.72 + 0.42 * np.abs(np.sin(x * 173 + y * 131) * np.sin(x * 61 - y * 97)))


def pizarra(p):
    """pizarra de los economistas: el histograma de victorias, con el pico sospechoso en ocho"""
    x, y, z = p
    R = Relieve(x.shape, PIZV)
    R.h = (0.02 + 0.002 * np.sin(x * 3 + 2 * np.sin(y * 4))).astype(F)
    T = 'PermanentMarker'
    # histograma: victorias por luchador en quince combates (forma de campana con el pico en 8)
    alt = [0.02, 0.04, 0.09, 0.17, 0.30, 0.44, 0.56, 0.42, 1.02, 0.52, 0.32, 0.18, 0.09, 0.05, 0.03]
    x0, y0, w = 0.30, 0.36, 0.118
    for i, a in enumerate(alt):
        q = rect(x, y, x0 + w * (i + 0.5), y0 + a / 2, w * 0.80, a)
        if i == 8:
            R.capa(q, 0.028, HILO, 0.01)
            R.capa(np.maximum(np.abs((x * 1.0 + y) % 0.05 - 0.025) - 0.010, q + 0.012), 0.030, ROSA, 0.004)
        else:
            R.capa(_tiza(x, y, q, 0.010), 0.028, TIZA, 0.006)
            R.capa(np.maximum(_tiza(x, y, (x + y) % 0.055 - 0.0275, 0.005), q + 0.01), 0.026, TIZA, 0.004)
    R.capa(_tiza(x, y, segm2(x, y, (0.22, y0), (2.16, y0)), 0.012), 0.03, TIZA, 0.006)
    R.capa(_tiza(x, y, segm2(x, y, (0.24, 0.30), (0.24, 1.66)), 0.012), 0.03, TIZA, 0.006)
    R.capa(texto(x, y, '7', x0 + w * 7.45, y0 - 0.12, 0.11, T), 0.03, TIZA, 0.004)
    R.capa(texto(x, y, '8', x0 + w * 8.55, y0 - 0.12, 0.13, T), 0.03, AMAR, 0.004)
    ov = np.hypot((x - x0 - w * 8.5) / 0.13, (y - 0.94) / 0.52) - 1
    R.capa(_tiza(x, y, ov * 0.15, 0.012), 0.032, AMAR, 0.006)
    R.capa(texto(x, y, '???', 1.80, 1.52, 0.20, T), 0.032, AMAR, 0.004)
    # cuentas
    for t, cx, cy, h, m in (('7-7  vs  8-6', 2.78, 1.70, 0.17, TIZA), ('n = 32,000', 2.72, 1.40, 0.14, TIZA), ('should be 50 %', 2.80, 1.12, 0.125, TIZA)):
        R.capa(texto(x, y, t, cx, cy, h, T), 0.032, m, 0.004)
    b = rect(x, y, PIZ_W / 2, PIZ_H / 2, PIZ_W, PIZ_H)
    R.capa(np.maximum(-b - 0.075, b), 0.075, ROBLE, 0.02)
    R.h = (R.h + np.where(R.m == ROBLE, _mad(x, y), 0)).astype(F)
    return talla(R, z, b)


def pizarrac(p):
    """pizarra del aula: la cuenta del día (siete y ocho hacen quince combates)"""
    x, y, z = p
    R = Relieve(x.shape, PIZV)
    R.h = (0.02 + 0.002 * np.sin(x * 3 + 2 * np.sin(y * 4))).astype(F)
    T = 'PermanentMarker'
    R.capa(texto(x, y, 'MATH TEST', 1.8, 1.67, 0.24, T), 0.032, AMAR, 0.004)
    R.capa(_tiza(x, y, segm2(x, y, (0.84, 1.48), (2.78, 1.50)), 0.012), 0.03, AMAR, 0.006)
    R.capa(texto(x, y, '7 + 8 = ?', 1.78, 0.70, 0.36, T), 0.032, TIZA, 0.004)
    R.capa(texto(x, y, 'NO COPYING!', 1.8, 1.20, 0.23, T), 0.032, ROSA, 0.004)
    for a, b_, c in ((0.45, 0.60, 0.17), (3.15, 0.62, 0.15)):  # garabatos
        q = np.hypot((x - a) / 1.12, y - b_) - c
        for d in (q, np.hypot(x - a, y - b_ - c - 0.03) - 0.045, np.hypot(x - a - 0.055, y - b_ - 0.02) - 0.002, np.hypot(x - a + 0.055, y - b_ - 0.02) - 0.002,
                  np.maximum(np.hypot(x - a, y - b_ + 0.02) - 0.07, 9.0 * (y > b_ - 0.05)), segm2(x, y, (a - 0.17, b_ - 0.34), (a - 0.10, b_ - 0.18)), segm2(x, y, (a + 0.17, b_ - 0.34), (a + 0.10, b_ - 0.18))):
            R.capa(np.maximum(_tiza(x, y, d, 0.010), 0.10 - y), 0.03, CELESTE, 0.006)
    b = rect(x, y, PIZ_W / 2, PIZ_H / 2, PIZ_W, PIZ_H)
    R.capa(np.maximum(-b - 0.075, b), 0.075, ROBLE, 0.02)
    R.h = (R.h + np.where(R.m == ROBLE, _mad(x, y), 0)).astype(F)
    return talla(R, z, b)


def calculadora(p):
    """calculadora de mesa con rollo de papel, a lo grande (1.0 x 0.5 x 1.3 m); la pantalla y la tira, en la escena"""
    x, y, z = p
    P = Pieza(x.shape)
    ax = np.abs(x)
    yt = 0.20 + 0.10 * ss(0.62, -0.30, z)
    cu = np.maximum(np.maximum(ax - 0.47, np.abs(z) - 0.62), np.maximum(y - yt, -y))
    e = [np.maximum(ax - 0.42, 0), np.maximum(np.abs(z) - 0.57, 0), np.maximum(y - yt + 0.05, 0)]
    P.mas(np.where(cu > -0.05, np.maximum(np.sqrt(e[0] ** 2 + e[1] ** 2 + e[2] ** 2) - 0.05, -y), cu) * 0.9, CREMA)
    P.mas(np.maximum(np.maximum(ax - 0.475, np.abs(z) - 0.625), np.abs(y - 0.055) - 0.022), ROBLE2, 0.006)
    # capota de la pantalla, inclinada hacia quien teclea
    c, s = np.cos(0.62), np.sin(0.62)
    yy, zz = (y - 0.36) * c - (z + 0.26) * s, (y - 0.36) * s + (z + 0.26) * c
    P.mas(cajar((x, yy, zz), (0, 0, 0), (0.43, 0.19, 0.075), 0.03), CREMA2, 0.02)
    P.menos(cajar((x, yy, zz), (0, 0.0, 0.10), (0.375, 0.135, 0.055), 0.015), 0.006, NEGRO)
    # teclas: cinco por seis, con las de operar en color
    u = np.clip(np.round(x / 0.165), -2, 2)
    w = np.clip(np.round((z - 0.27) / 0.125), -2, 2)
    q = (x - u * 0.165, y - yt - 0.012, z - 0.27 - w * 0.125)
    k = cajar(q, (0, 0.02, 0), (0.064, 0.035, 0.046), 0.018)
    hund = np.hypot(np.hypot(q[0] / 1.4, q[2]) , q[1] - 0.16) - 0.112
    k = smax(k, -hund, 0.006)
    P.mas(k, TECLA)
    mk = np.where((u == 2) & (w <= 0), NARANJA, np.where((u == 2) | ((u == -2) & (w == -2)), ROJO, np.where((w == -2) | (u == -2), CELESTE, TECLA)))
    P.m = np.where((P.m == TECLA), mk, P.m).astype(np.int8)
    for (i, j), t in {(-1, 1): '1', (0, 1): '2', (1, 1): '3', (-1, 0): '4', (0, 0): '5', (1, 0): '6', (-1, -1): '7', (0, -1): '8', (1, -1): '9', (0, 2): '0', (2, 2): '=', (2, 1): '+', (2, 0): '-', (2, -1): 'x'}.items():
        g = texto(x, -z, t, i * 0.165, -(0.27 + j * 0.125), 0.052)
        P.m = np.where((g < 0) & (u == i) & (w == j) & (y > yt + 0.015) & (np.abs(P.d) < 0.02), NEGRO if i < 2 else BLANCO, P.m).astype(np.int8)
    # rollo de papel atrás
    ro = np.hypot(y - 0.50, z + 0.60)
    P.mas(np.maximum(ro - 0.135, ax - 0.30) + 0.0015 * np.sin(ro * 300), CREMA3)
    P.mas(np.maximum(ro - 0.045, ax - 0.36), METAL)
    for a in (-1, 1):
        P.mas(cap(p, (a * 0.355, 0.22, -0.52), (a * 0.355, 0.50, -0.60), 0.028), METAL, 0.01)
    P.mas(cajar(p, (0, 0.335, -0.49), (0.33, 0.035, 0.05), 0.015), NEGRO, 0.01)
    return P


def pila(p):
    """montón de papeles de combates, torcidos, con marcadores de colores (0.62 m de alto)"""
    x, y, z = p
    P = Pieza(x.shape)
    g = 0.0165
    H = 0.62
    for di in (0,):
        i = np.clip(np.floor(y / g), 0, H / g - 1)
        a = 0.20 * (azar(np.floor(i / 3), 1.0) - 0.5) + 0.06 * (azar(i, 2.0) - 0.5)
        dx, dz = 0.055 * np.sin(i * 0.21) + 0.030 * (azar(i, 3.0) - 0.5), 0.050 * np.cos(i * 0.17) + 0.030 * (azar(i, 4.0) - 0.5)
        X, Z = (x - dx) * np.cos(a) - (z - dz) * np.sin(a), (x - dx) * np.sin(a) + (z - dz) * np.cos(a)
        d = np.maximum(np.maximum(np.abs(X) - 0.155, np.abs(Z) - 0.215), np.abs(y - (i + 0.5) * g) - g * 0.47 + 0.0045 * ss(0.12, 0.17, np.abs(X)))
        P.mas(np.maximum(d * 0.7, np.maximum(y - H, -y)), np.where(azar(i, 5.0) > 0.86, 1, 0), 0)
        r = azar(i, 6.0)
        tab = np.maximum(np.maximum(np.abs(X - 0.170) - 0.020, np.abs(Z - 0.30 * (r - 0.5)) - 0.030), np.abs(y - (i + 0.5) * g) - g * 0.30)
    m = np.where(azar(i, 5.0) > 0.86, AMAR, np.where(azar(i, 5.0) > 0.76, CELESTE, np.where(azar(i, 5.0) > 0.45, BLANCO, CREMA3)))
    P.m = m.astype(np.int8)
    P.mas(np.where(r > 0.72, tab, 9.0), ROJO)
    P.mas(np.maximum(np.maximum(np.abs(X) - 0.150, np.abs(Z) - 0.210), np.abs(y - 0.31) - 0.30), BLANCO)
    lin = (y > H - 0.02) & (np.abs(X) < 0.12) & (np.abs(Z) < 0.18) & (np.abs((Z / 0.03) % 1 - 0.5) < 0.16)
    P.m = np.where(lin, PIZARRA, P.m).astype(np.int8)
    return P


def flexo(p):
    """lámpara de mesa articulada"""
    x, y, z = p
    P = Pieza(x.shape)
    P.mas(np.maximum(np.hypot(x, z) - perfil(y, [0, 0.02, 0.05], [0.13, 0.13, 0.05]), np.abs(y - 0.025) - 0.025), ROJO)
    a, b, c = (0, 0.04, 0), (-0.13, 0.36, 0), (0.10, 0.62, 0)
    for dz in (-0.018, 0.018):
        P.mas(cap((x, y, z - dz), a, b, 0.009), METAL, 0.002)
        P.mas(cap((x, y, z - dz), b, c, 0.009), METAL, 0.002)
    for q in (a, b, c):
        P.mas(elip(p, q, (0.028, 0.028, 0.036)), ROJO, 0.006)
    e = np.array([0.72, -0.69])
    w = (x - 0.10) * e[0] + (y - 0.62) * e[1]
    v = np.hypot(-(x - 0.10) * e[1] + (y - 0.62) * e[0], z)
    r = perfil(w, [-0.06, 0.0, 0.08, 0.20], [0.03, 0.05, 0.075, 0.125])
    P.mas(np.maximum(np.abs(v - r + 0.004) - 0.007, np.abs(w - 0.07) - 0.13), ROJO, 0.004)
    P.mas(esf(p, (0.10 + e[0] * 0.13, 0.62 + e[1] * 0.13, 0), 0.055), LUZ)
    return P


@repetible(2.4)
def muroliso(p):
    """pared de oficina: friso de madera abajo, moldura y yeso (2.4 x 3.2 m); se tiñe en la escena"""
    x, y, z = p
    R = Relieve(x.shape, YESO)
    R.h = (0.010 + 0.0016 * np.sin(x * 2 * np.pi / 2.4 * 9 + 2 * np.sin(y * 7)) * np.sin(y * 19)).astype(F)
    R.capa(np.abs(y - 0.50) - 0.50, 0.045, CREMA2, 0.01)
    u = (x % 0.6) - 0.3
    q = rect(u, y, 0, 0.55, 0.42, 0.62, 0.01)
    R.capa(np.abs(q) - 0.018, 0.062, CREMA, 0.012)
    R.capa(np.abs(y - 1.03) - 0.035, 0.085, CREMA, 0.02)
    R.capa(np.abs(y - 0.075) - 0.075, 0.075, CREMA, 0.02)
    R.capa(np.abs(y - 3.12) - 0.08, 0.09, CREMA, 0.03)
    return talla(R, z, rect(x, y, 1.2, 1.6, 2.4, 3.2))


def ventananoche(p):
    """ventana de oficina con persiana a medio echar y la ciudad de noche (2.4 x 1.9 m)"""
    x, y, z = p
    R = Relieve(x.shape, NOCHE)
    for k, (hh, m) in enumerate(((1.15, PIZARRA), (0.80, NOCHE))):  # edificios con ventanas encendidas
        w = 0.30 - 0.06 * k
        i = np.floor((x + 0.13 * k) / w)
        H = 0.30 + hh * azar(i, 3.0 + k)
        q = np.maximum(np.abs((x + 0.13 * k) - (i + 0.5) * w) - w * 0.47, y - H)
        R.capa(q, 0.006 + 0.006 * k, m, 0.004)
        a, b = np.floor(x / 0.045), np.floor(y / 0.065)
        v = rect(x - (a + 0.5) * 0.045, y - (b + 0.5) * 0.065, 0, 0, 0.026, 0.036)
        R.capa(np.where(azar(a, b, k) > 0.52, np.maximum(v, q + 0.012), 9.0), 0.010 + 0.006 * k, LUZ if k else AMAR, 0.003)
    R.capa(np.hypot(x - 1.92, y - 1.42) - 0.12, 0.004, NIEVE, 0.01)
    k = np.floor((y - 0.92) / 0.075)
    s = (y - 0.92) - (k + 0.5) * 0.075
    R.capa(np.maximum(np.abs(s) - 0.031, 0.92 - y), 0.03 + 0.02 * ss(0.03, -0.03, s), CREMA2, 0.006)
    R.capa(np.abs(y - 0.90) - 0.022, 0.05, CREMA, 0.01)
    for c in (0.45, 1.95):
        R.capa(np.maximum(np.abs(x - c) - 0.008, 0.92 - y), 0.055, CREMA3, 0.006)
    b = rect(x, y, 1.2, 0.95, 2.4, 1.9)
    R.capa(np.maximum(-b - 0.085, b), 0.075, CREMA3, 0.02)
    R.capa(np.maximum(np.abs(x - 1.2) - 0.03, np.maximum(y - 0.90, b)), 0.05, CREMA3, 0.015)
    return talla(R, z, b)


# ------------------------------------------------------------------------------------------------ aula, prensa y comisaría
def pupitre(p):
    """pupitre de madera con patas de tubo, estuche y cuaderno (0.78 x 0.76 x 0.52)"""
    x, y, z = p
    P = Pieza(x.shape)
    ax, az = np.abs(x), np.abs(z)
    P.mas(cajar(p, (0, 0.735, 0), (0.39, 0.022, 0.26), 0.012) + 0.25 * _mad(x, z), CIPRES)
    P.mas(cajar(p, (0, 0.655, -0.01), (0.33, 0.055, 0.21), 0.01), METAL)
    P.menos(cajar(p, (0, 0.655, -0.12), (0.30, 0.04, 0.22), 0.006), 0.004, PIZARRA)
    q = (ax, y, az)
    P.mas(cap(q, (0.32, 0.70, 0.20), (0.35, 0.02, 0.23), 0.017), METAL, 0.01)
    P.mas(cap(q, (0.345, 0.10, 0.0), (0.345, 0.10, 0.22), 0.013), METAL, 0.006)
    P.mas(elip(q, (0.35, 0.015, 0.23), (0.028, 0.018, 0.028)), GOMA, 0.004)
    P.mas(cajar(p, (-0.05, 0.765, 0.03), (0.13, 0.010, 0.095), 0.004), CELESTE, 0.002)
    P.mas(cajar(p, (-0.05, 0.779, 0.03), (0.125, 0.006, 0.09), 0.003), BLANCO, 0.002)
    P.mas(cap(p, (0.14, 0.774, 0.10), (0.27, 0.774, 0.0), 0.009), AMAR)
    P.mas(cajar(p, (0.24, 0.775, 0.12), (0.075, 0.018, 0.03), 0.012), ROJO, 0.002)
    return P


@repetible(2.4)
def ventanac(p):
    """pared del aula con ventanales y el cerezo en flor fuera (2.4 x 3.2 m)"""
    x, y, z = p
    R = Relieve(x.shape, YESO)
    R.h += 0.05
    q = rect(x, y, 1.2, 1.90, 2.16, 1.90)
    R.h = np.where(q < 0, 0.0, R.h).astype(F)
    R.m = np.where(q < 0, np.where(y > 1.75, CIELO, NIEVE), R.m).astype(np.int8)
    for a, b, r in ((0.5, 2.6, 0.24), (0.75, 2.52, 0.18), (1.75, 2.75, 0.2)):
        R.capa(np.maximum(np.hypot((x - a) / 1.4, y - b) - r * 0.7, q), 0.004, NIEVE, 0.03)
    rng = np.random.default_rng(5)
    R.capa(np.maximum(segm2(x, y, (2.3, 0.9), (1.75, 1.75)) - 0.05, q), 0.010, CORTEZAT, 0.02)
    R.capa(np.maximum(np.minimum(segm2(x, y, (1.75, 1.75), (1.1, 2.1)), segm2(x, y, (1.75, 1.75), (1.95, 2.5))) - 0.03, q), 0.010, CORTEZAT, 0.015)
    for i in range(34):
        t = rng.random()
        a, b = (1.0 + 1.2 * rng.random(), 1.75 + 0.95 * t)
        r = 0.10 + 0.09 * rng.random()
        R.capa(np.maximum(np.hypot(x - a, y - b) - r + 0.012 * np.sin(np.arctan2(y - b, x - a) * 7), q), 0.012 + 0.0006 * i, ROSA if i % 3 else BLANCO, 0.02)
    R.capa(np.maximum(-q - 0.05, q), 0.07, BLANCO, 0.02)
    for c in (0.66, 1.2, 1.74):
        R.capa(np.maximum(np.abs(x - c) - (0.030 if c == 1.2 else 0.016), q), 0.06, BLANCO, 0.012)
    R.capa(np.maximum(np.abs(y - 2.28) - 0.022, q), 0.06, BLANCO, 0.012)
    R.capa(rect(x, y, 1.2, 0.90, 2.3, 0.09, 0.01), 0.14, CIPRES, 0.02)
    R.capa(np.abs(y - 0.42) - 0.42, 0.055, CIPRES2, 0.01)
    k = np.abs((x / 0.15) % 1 - 0.5) * 0.15
    R.h = np.where((y < 0.84) & (k > 0.071), 0.045, R.h).astype(F)
    R.h = (R.h + np.where((R.m == CIPRES2), _mad(y, x), 0)).astype(F)
    return talla(R, z, rect(x, y, 1.2, 1.6, 2.4, 3.2))


def mesaprensa(p):
    """mesa larga con mantel plisado y cenefa dorada (4.2 x 0.78 x 0.8)"""
    x, y, z = p
    P = Pieza(x.shape)
    ax, az = np.abs(x), np.abs(z)
    P.mas(cajar(p, (0, 0.76, 0), (2.10, 0.025, 0.42), 0.015), BLANCO)
    s = np.where(ax / 2.08 > az / 0.40, z, x)
    pl = 0.016 * np.sin(s * 42) * ss(0.74, 0.55, y)
    b = np.maximum(ax - 2.075, az - 0.395)
    P.mas(np.maximum(np.abs(b - pl) - 0.014, np.abs(y - 0.39) - 0.37) * 0.8, TELA)
    P.m = np.where((P.m == TELA) & (np.abs(y - 0.655) < 0.030), ORO, P.m).astype(np.int8)
    P.m = np.where((P.m == TELA) & (np.abs(y - 0.06) < 0.02), ORO, P.m).astype(np.int8)
    for c in (-1.35, 0.0, 1.35):  # cartelitos con el nombre y vasos de agua
        P.mas(np.maximum(np.maximum(np.abs(x - c) - 0.20, np.abs(z - 0.27) + (y - 0.785) * 0.55 - 0.055), np.abs(y - 0.835) - 0.05), CREMA3)
        P.mas(np.maximum(np.maximum(np.abs(x - c) - 0.13, np.abs(y - 0.830) - 0.010), np.abs(z - 0.30) - 0.05), NEGRO)
        r = np.hypot(x - c - 0.34, z - 0.18)
        P.mas(np.maximum(r - 0.034 - 0.06 * (y - 0.785), np.abs(y - 0.84) - 0.055), CRISTAL)
        P.mas(np.maximum(r - 0.036 - 0.06 * (y - 0.785), np.abs(y - 0.815) - 0.030), AGUAT)
    return P


def micros(p):
    """racimo de micrófonos de la prensa, cada uno con su cubo de color"""
    x, y, z = p
    P = Pieza(x.shape)
    P.mas(cajar(p, (0, 0.02, 0), (0.36, 0.02, 0.13), 0.01), NEGRO)
    rng = np.random.default_rng(3)
    ms = (ROJO, CELESTE, AMAR, VERDECL, NARANJA, AZUL, MORADO, BLANCO)
    for i in range(8):
        a = -0.30 + 0.60 * i / 7
        b = np.array([a * 0.95, 0.03, 0.03 * (i % 2)])
        t = np.array([a * 1.25 + 0.03 * rng.standard_normal(), 0.30 + 0.09 * rng.random() + 0.05 * (i % 2), -0.11 + 0.05 * (i % 2)])
        e = (t - b) / np.linalg.norm(t - b)
        P.mas(cap(p, b, t, 0.014), NEGRO, 0.002)
        P.mas(cap(p, t - e * 0.10, t, 0.020, 0.026), PIZARRA, 0.002)
        c = t - e * 0.055
        q = (x - c[0], y - c[1], z - c[2])
        P.mas(cajar(q, (0, 0, 0), (0.044, 0.040, 0.044), 0.008), ms[i], 0)
        d = esf(p, tuple(t + e * 0.035), 0.042)
        P.mas(d + 0.0022 * np.sin(x * 420) * np.sin(y * 420) * np.sin(z * 420), PIZARRA if i % 2 else GOMA, 0.002)
    return P


def movil(p):
    """móvil de tapa abierto, a lo grande: 1.1 x 2.5 m. Abajo las teclas, arriba el marco de la pantalla (hueco)"""
    x, y, z = p
    P = Pieza(x.shape)
    ax = np.abs(x)

    def losa(c, h, w, r, g):
        q = rect(x, y, 0, c, 2 * w, 2 * h, r)
        return smax(q, np.abs(z) - g, 0.05)
    P.mas(losa(-0.64, 0.60, 0.54, 0.16, 0.085), PERLA)
    P.mas(losa(0.64, 0.60, 0.54, 0.16, 0.065), PERLA)
    P.mas(np.maximum(np.hypot(y, z + 0.005) - 0.085, ax - 0.44), METAL, 0.01)
    P.mas(np.maximum(np.hypot(y, z + 0.005) - 0.092, np.abs(ax - 0.30) - 0.012), PIZARRA)
    # pantalla: marco negro y hueco (la imagen la pone la escena)
    P.menos(np.maximum(rect(x, y, 0, 0.66, 0.90, 0.98, 0.05), 0.045 - z), 0.008, NEGRO)
    P.mas(np.maximum(np.abs(rect(x, y, 0, 0.66, 0.90, 0.98, 0.05)) - 0.010, np.abs(z - 0.055) - 0.014), METAL, 0.006)
    P.menos(np.maximum(rect(x, y, 0, 1.195, 0.22, 0.026, 0.013), 0.05 - z), 0.004, NEGRO)
    # cruceta y teclas de colgar
    P.mas(np.maximum(np.hypot(x, y + 0.27) - 0.155, np.abs(z - 0.080) - 0.018), METAL, 0.012)
    P.menos(np.maximum(np.abs(np.hypot(x, y + 0.27) - 0.092) - 0.006, 0.085 - z), 0.004)
    P.mas(np.maximum(np.hypot(x, y + 0.27) - 0.075, np.abs(z - 0.085) - 0.022), PERLA, 0.008)
    for s, m in ((-1, VERDECL), (1, ROJO)):
        P.mas(smax(rect(x, y, s * 0.335, -0.30, 0.21, 0.105, 0.05), np.abs(z - 0.08) - 0.024, 0.02), TECLA, 0.004)
        P.mas(np.maximum(rect(x, y, s * 0.335, -0.30, 0.10, 0.030, 0.015), np.abs(z - 0.09) - 0.022), m, 0.004)
        P.mas(smax(rect(x, y, s * 0.335, -0.165, 0.21, 0.075, 0.035), np.abs(z - 0.08) - 0.022, 0.02), TECLA, 0.004)
    t = ('1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#')
    for i in range(12):
        cx, cy = (i % 3 - 1) * 0.325, -0.515 - 0.170 * (i // 3)
        P.mas(smax(rect(x, y, cx, cy, 0.275, 0.130, 0.05), np.abs(z - 0.08) - 0.026, 0.024), TECLA, 0.004)
        P.mas(np.maximum(texto(x, y, t[i], cx, cy, 0.068), np.abs(z - 0.09) - 0.0185), PIZARRA, 0.002)
    P.mas(np.maximum(np.hypot(x - 0.47, y + 0.12) - 0.02, np.abs(z) - 0.09), METAL)
    return P


def movilcerrado(p):
    """móvil de tapa cerrado, para la caja de pruebas (0.5 x 1.0 x 0.2; se encoge en la escena)"""
    x, y, z = p
    P = Pieza(x.shape)
    q = rect(x, z, 0, 0, 0.52, 1.0, 0.13)
    P.mas(smax(q, np.abs(y - 0.055) - 0.045, 0.03), PERLA)
    P.mas(smax(q, np.abs(y - 0.155) - 0.045, 0.03), PERLA)
    P.mas(np.maximum(q + 0.012, np.abs(y - 0.105) - 0.02), PIZARRA)
    P.mas(np.maximum(rect(x, z, 0, 0.12, 0.26, 0.20, 0.03), np.abs(y - 0.198) - 0.008), NEGRO, 0.002)
    P.mas(np.maximum(np.abs(rect(x, z, 0, 0.12, 0.26, 0.20, 0.03)) - 0.010, np.abs(y - 0.20) - 0.010), METAL, 0.002)
    P.mas(np.maximum(np.hypot(x, z + 0.25) - 0.055, np.abs(y - 0.20) - 0.012), METAL, 0.003)
    P.mas(np.maximum(np.hypot(y - 0.105, z + 0.48) - 0.065, np.abs(x) - 0.20), METAL, 0.01)
    return P


def cajap(p):
    """caja de pruebas de cartón (1.1 x 0.55 x 0.75), abierta"""
    x, y, z = p
    P = Pieza(x.shape)
    ax, az = np.abs(x), np.abs(z)
    P.mas(cajar(p, (0, 0.27, 0), (0.55, 0.27, 0.375), 0.012), CARTON)
    P.menos(np.maximum(np.maximum(ax - 0.525, az - 0.35), 0.05 - y), 0.004, CARTON2)
    for s in (-1, 1):  # solapas
        P.mas(cap((np.maximum(ax - 0.50, 0), y, z), (0, 0.54, s * 0.37), (0, 0.42, s * 0.60), 0.014), CARTON2, 0.004)
    P.mas(np.maximum(np.maximum(np.abs(y - 0.40) - 0.045, ax - 0.552), np.abs(az - 0.375) - 0.004), ROJO)
    P.mas(np.where(z > 0, np.maximum(texto(x, y, 'EVIDENCE', 0, 0.22, 0.135), np.abs(z - 0.376) - 0.005), 9.0), NEGRO)
    P.mas(np.where(z > 0, np.maximum(np.abs(rect(x, y, 0, 0.22, 0.92, 0.215, 0.01)) - 0.007, np.abs(z - 0.376) - 0.005), 9.0), NEGRO)
    return P


COR_W, COR_H = 3.0, 1.9


def corcho(p):
    """corcho de la investigación: fotos, papeles de combates e hilo rojo (3.0 x 1.9 m)"""
    x, y, z = p
    R = Relieve(x.shape, CORCHO)
    R.h = (0.02 + 0.003 * np.sin(x * 71 + 3 * np.sin(y * 43)) * np.sin(y * 83 + 2 * np.sin(x * 37))).astype(F)
    rng = np.random.default_rng(11)
    pts = []
    for i, (cx, cy, w, h, t) in enumerate(((0.55, 1.35, 0.46, 0.56, 1), (1.50, 1.30, 0.50, 0.60, 1), (2.45, 1.36, 0.46, 0.56, 1), (0.48, 0.55, 0.60, 0.42, 0), (1.18, 0.52, 0.44, 0.56, 0), (1.90, 0.56, 0.60, 0.44, 2), (2.58, 0.55, 0.44, 0.52, 0))):
        a = 0.16 * (rng.random() - 0.5)
        X, Y = (x - cx) * np.cos(a) + (y - cy) * np.sin(a), -(x - cx) * np.sin(a) + (y - cy) * np.cos(a)
        R.capa(rect(X, Y, 0, 0, w, h, 0.004), 0.034, BLANCO, 0.004)
        if t == 1:  # foto de un luchador: moño, cabezota y hombros
            f = rect(X, Y, 0, 0.035, w - 0.06, h - 0.13)
            R.capa(f, 0.036, (CELESTE, AMAR, VERDECL)[i % 3], 0.003)
            R.capa(np.maximum(np.hypot(X / 1.5, Y + 0.20) - 0.115, f), 0.040, TOFU, 0.01)
            R.capa(np.maximum(np.hypot(X, Y - 0.005) - 0.105, f), 0.043, TOFU, 0.01)
            R.capa(np.maximum(np.maximum(np.hypot(X, Y - 0.005) - 0.112, 0.055 - Y), f), 0.045, NEGRO, 0.006)
            R.capa(np.hypot(X / 1.3, Y - 0.135) - 0.030, 0.046, NEGRO, 0.006)
            for s in (-1, 1):
                R.capa(np.hypot(X - 0.036 * s, Y - 0.010) - 0.011, 0.046, NEGRO, 0.003)
            R.capa(np.maximum(np.abs(X) - 0.030, np.abs(Y + 0.045) - 0.005), 0.046, NEGRO, 0.003)
        else:
            k = np.abs((Y / 0.052) % 1 - 0.5) * 0.052
            R.capa(np.maximum(np.maximum(k - 0.008, rect(X, Y, 0, -0.02, w - 0.10, h - 0.16)), X - (w / 2 - 0.05) + 0.12 * azar(np.floor(Y / 0.052), i)), 0.036, PIZARRA, 0.003)
            if t == 2:
                R.capa(texto(X, Y, '8 - 7', 0, 0.02, 0.15, 'PermanentMarker'), 0.040, ROJO, 0.004)
        pts.append((cx - np.sin(a) * (h / 2 - 0.03), cy + np.cos(a) * (h / 2 - 0.03)))
    for a, b in ((0, 1), (1, 2), (0, 3), (1, 4), (1, 5), (2, 6), (3, 5)):
        R.capa(segm2(x, y, pts[a], pts[b]) - 0.0085, 0.052, HILO, 0.006)
    for q in pts:
        R.capa(np.hypot(x - q[0], y - q[1]) - 0.026, 0.075, ROJO, 0.02)
    b = rect(x, y, COR_W / 2, COR_H / 2, COR_W, COR_H)
    R.capa(np.maximum(-b - 0.07, b), 0.075, ROBLE, 0.02)
    R.h = (R.h + np.where(R.m == ROBLE, _mad(x, y), 0)).astype(F)
    return talla(R, z, b)


def camarafoto(p):
    """cámara de prensa con su flash (0.40 x 0.42 x 0.42)"""
    x, y, z = p
    P = Pieza(x.shape)
    P.mas(cajar(p, (0, 0, 0), (0.165, 0.105, 0.060), 0.025), NEGRO)
    P.mas(cajar(p, (0, 0.115, 0), (0.065, 0.045, 0.050), 0.018), NEGRO, 0.015)
    P.mas(cajar(p, (-0.14, -0.01, 0.045), (0.035, 0.09, 0.035), 0.02), GOMA, 0.01)
    r = np.hypot(x, y + 0.01)
    P.mas(np.maximum(r - perfil(z, [0.05, 0.10, 0.18, 0.27, 0.30], [0.085, 0.088, 0.082, 0.098, 0.098]), np.abs(z - 0.17) - 0.13), PIZARRA, 0.004)
    P.mas(np.maximum(np.abs(r - 0.090) - 0.006 + 0.003 * np.abs(np.sin(np.arctan2(y, x) * 18)), np.abs(z - 0.15) - 0.03), GOMA, 0.002)
    P.menos(np.maximum(r - 0.080, 0.27 - z), 0.004, AZUL)
    P.mas(np.maximum(np.abs(r - 0.089) - 0.006, np.abs(z - 0.295) - 0.006), ROJO)
    P.mas(cajar(p, (0, 0.20, 0.0), (0.045, 0.045, 0.035), 0.01), NEGRO, 0.004)
    P.mas(cajar(p, (0, 0.285, 0.015), (0.115, 0.060, 0.055), 0.015), PIZARRA, 0.004)
    P.mas(cajar(p, (0, 0.285, 0.068), (0.100, 0.046, 0.010), 0.006), LUZ, 0.002)
    P.mas(np.maximum(np.hypot(x - 0.10, z) - 0.022, np.abs(y - 0.115) - 0.018), METAL, 0.002)
    return P


def marcoret(p):
    """marco dorado de los retratos gigantes de campeones (hueco de 2.0 x 2.9 m)"""
    x, y, z = p
    P = Pieza(x.shape)
    q = rect(x, y, 0, 0, 2.0, 2.9)
    P.mas(np.maximum(np.maximum(q - 0.20, -q), np.abs(z - 0.02) - 0.06), ORO)
    P.mas(np.maximum(np.abs(q - 0.17) - 0.035, np.abs(z - 0.05) - 0.06), ORO, 0.02)
    P.mas(np.maximum(np.abs(q - 0.10) - 0.040, np.abs(z - 0.06) - 0.05), ROBLE2, 0.004)
    P.mas(np.maximum(np.abs(q - 0.022) - 0.022, np.abs(z - 0.05) - 0.05), ORO, 0.01)
    ax, ay = np.abs(x), np.abs(y)
    P.mas(np.maximum(np.hypot(ax - 1.10, ay - 1.55) - 0.16, np.abs(z - 0.05) - 0.10), ORO, 0.02)
    P.mas(np.maximum(rect(x, y, 0, -1.60, 1.0, 0.24, 0.03), np.abs(z - 0.08) - 0.08), ORO, 0.01)
    P.mas(np.maximum(rect(x, y, 0, -1.60, 0.90, 0.15, 0.02), np.abs(z - 0.10) - 0.075), NEGRO, 0.004)
    P.mas(np.maximum(texto(x, y, '横綱', 0, -1.60, 0.11, JP), np.abs(z - 0.10) - 0.082), ORO, 0.002)
    return P


def sombrillaf(p):
    """parasol de papel del desfile (2.0 m de ancho), con el mango"""
    x, y, z = p
    P = Pieza(x.shape)
    ro, th = np.hypot(x, z), np.arctan2(z, x)
    n = 16
    g = np.abs((th / (2 * np.pi) * n) % 1 - 0.5)
    yy = 2.62 - 0.50 * (ro / 1.0) ** 1.5 + 0.03 * g * ro
    P.mas(np.maximum(np.abs(y - yy) - 0.016, ro - 1.0 + 0.05 * (0.25 - g * g)) * 0.8, ROJO)
    an = np.where(np.abs(ro - 0.78) < 0.075, 1, 0) + np.where(ro < 0.22, 1, 0)
    P.m = np.where((P.m == ROJO) & (an > 0), BLANCO, P.m).astype(np.int8)
    P.mas(np.maximum(np.abs(y - yy + 0.02) - 0.016, np.maximum(ro - 1.01, (0.5 - g) * 2 * np.pi / n * ro - 0.010)), CIPRES, 0.003)
    P.mas(cap(p, (0, 0.0, 0), (0, 2.66, 0), 0.026), CIPRES2, 0.004)
    P.mas(elip(p, (0, 2.68, 0), (0.05, 0.07, 0.05)), ORO, 0.01)
    return P


FIG = {f.__name__: f for f in (tina, cubeta, banqueta, murofuji, suelobano, shoji, tatami, farolp, taquillas, librero, pizarra, pizarrac, calculadora, pila, flexo, muroliso, ventananoche, pupitre, ventanac,
                               mesaprensa, micros, movil, movilcerrado, cajap, corcho, camarafoto, marcoret, sombrillaf)}
PARTES = {
    'tina': {'esc': 1.8, 'cajas': [((-1.66, -0.02, -1.06), (1.66, 0.98, 1.06), 2.2, 30000)]},
    'cubeta': {'esc': 0.9, 'cajas': [((-0.18, -0.02, -0.18), (0.18, 0.26, 0.18), 0.7, 12000)]},
    'banqueta': {'esc': 0.9, 'cajas': [((-0.21, -0.02, -0.15), (0.21, 0.31, 0.15), 0.8, 6000)]},
    'murofuji': {'esc': 1.8, 'cajas': [((0, 0, -0.03), (FUJ_W, FUJ_H, 0.14), 2.6, 60000)]},
    'suelobano': {'esc': 1.2, 'cajas': [((0, 0, -0.03), (2.4, 2.4, 0.05), 2.0, 30000)]},
    'shoji': {'esc': 1.4, 'cajas': [((0, 0, -0.03), (3.6, 2.9, 0.12), 2.0, 40000)]},
    'tatami': {'esc': 1.2, 'cajas': [((0, 0, -0.03), (1.8, 1.8, 0.05), 2.0, 20000)]},
    'farolp': {'esc': 1.1, 'cajas': [((-0.30, -0.72, -0.30), (0.30, 0.56, 0.30), 1.2, 16000)]},
    'taquillas': {'esc': 1.4, 'cajas': [((0, 0, -0.03), (2.4, 2.4, 0.30), 2.0, 60000)]},
    'librero': {'esc': 1.4, 'cajas': [((0, 0, -0.03), (2.4, 3.0, 0.32), 2.0, 60000)]},
    'pizarra': {'esc': 1.4, 'cajas': [((0, 0, -0.03), (PIZ_W, PIZ_H, 0.10), 2.0, 40000)]},
    'pizarrac': {'esc': 1.4, 'cajas': [((0, 0, -0.03), (PIZ_W, PIZ_H, 0.10), 2.0, 40000)]},
    'calculadora': {'esc': 1.1, 'cajas': [((-0.52, -0.02, -0.78), (0.52, 0.68, 0.68), 1.2, 40000)]},
    'pila': {'esc': 0.9, 'cajas': [((-0.29, -0.02, -0.33), (0.29, 0.64, 0.33), 0.7, 30000)]},
    'flexo': {'esc': 1.0, 'cajas': [((-0.20, -0.02, -0.16), (0.36, 0.72, 0.16), 0.8, 14000)]},
    'muroliso': {'esc': 1.4, 'cajas': [((0, 0, -0.03), (2.4, 3.2, 0.12), 2.0, 30000)]},
    'ventananoche': {'esc': 1.2, 'cajas': [((0, 0, -0.03), (2.4, 1.9, 0.10), 2.0, 40000)]},
    'pupitre': {'esc': 1.0, 'cajas': [((-0.42, -0.02, -0.29), (0.42, 0.82, 0.29), 1.0, 20000)]},
    'ventanac': {'esc': 1.4, 'cajas': [((0, 0, -0.03), (2.4, 3.2, 0.18), 2.0, 40000)]},
    'mesaprensa': {'esc': 1.4, 'cajas': [((-2.14, -0.02, -0.46), (2.14, 0.92, 0.46), 1.9, 60000)]},
    'micros': {'esc': 0.9, 'cajas': [((-0.52, -0.02, -0.24), (0.52, 0.56, 0.18), 0.8, 40000)]},
    'movil': {'esc': 1.2, 'cajas': [((-0.58, -1.28, -0.12), (0.58, 1.28, 0.14), 1.0, 50000)]},
    'movilcerrado': {'esc': 1.1, 'cajas': [((-0.28, -0.01, -0.57), (0.28, 0.23, 0.52), 1.0, 8000)]},
    'cajap': {'esc': 1.1, 'cajas': [((-0.60, -0.02, -0.66), (0.60, 0.60, 0.66), 1.1, 14000)]},
    'corcho': {'esc': 1.2, 'cajas': [((0, 0, -0.03), (COR_W, COR_H, 0.10), 2.0, 40000)]},
    'camarafoto': {'esc': 0.9, 'cajas': [((-0.20, -0.13, -0.08), (0.20, 0.37, 0.32), 0.75, 16000)]},
    'marcoret': {'esc': 1.8, 'cajas': [((-1.30, -1.78, -0.10), (1.30, 1.75, 0.22), 2.2, 16000)]},
    'sombrillaf': {'esc': 1.5, 'cajas': [((-1.04, -0.05, -1.04), (1.04, 2.78, 1.04), 2.0, 26000)]},
}
TEXTURA = {'tina': 380, 'cubeta': 700, 'banqueta': 620, 'farolp': 700, 'calculadora': 760, 'pila': 760, 'flexo': 620, 'pupitre': 520, 'mesaprensa': 340, 'micros': 760, 'movil': 760, 'movilcerrado': 420,
           'cajap': 520, 'camarafoto': 760, 'marcoret': 300, 'sombrillaf': 360}
PLANAS = {
    'murofuji': (((0, 0, -0.03), (FUJ_W, FUJ_H, 0.14)), 0.0022),
    'suelobano': (((0, 0, -0.03), (2.4, 2.4, 0.05)), 0.002),
    'shoji': (((0, 0, -0.03), (3.6, 2.9, 0.12)), 0.002),
    'tatami': (((0, 0, -0.03), (1.8, 1.8, 0.05)), 0.0016),
    'taquillas': (((0, 0, -0.03), (2.4, 2.4, 0.30)), 0.0018),
    'librero': (((0, 0, -0.03), (2.4, 3.0, 0.32)), 0.0018),
    'pizarra': (((0, 0, -0.03), (PIZ_W, PIZ_H, 0.10)), 0.0018),
    'pizarrac': (((0, 0, -0.03), (PIZ_W, PIZ_H, 0.10)), 0.0018),
    'muroliso': (((0, 0, -0.03), (2.4, 3.2, 0.12)), 0.002),
    'ventananoche': (((0, 0, -0.03), (2.4, 1.9, 0.10)), 0.0016),
    'ventanac': (((0, 0, -0.03), (2.4, 3.2, 0.18)), 0.0018),
    'corcho': (((0, 0, -0.03), (COR_W, COR_H, 0.10)), 0.0016),
}
