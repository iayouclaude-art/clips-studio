# Esculturas del vídeo 21 (35 pájaros en un traje), primera parte: la cabina del avión (pared y asiento), el avión por fuera, el traje en su
# maniquí, el callejón, el rulo de primera clase y la peluquería de la abuela. Las usa esculpir.py.
import numpy as np

from barro import F, Pieza, cajar, cap, elip, esf, motas, perfil, poli2, segm2, smax, smin, ss, tira  # noqa: F401
from figuras_billete import _disco, _losa, _palo  # noqa: F401
from figuras_columpio2 import (AMAR, AZUL, BLANCO, CELESTE, CREMA, CREMAT, CUERO, GOMA, HIERRO, LATON, METAL, NARANJA, NEGRO, NOCHE, NOGAL, ORO, PETROL, ROJO, ROSA, TEAL, VENTL,  # noqa: F401
                               VERDE, VERDECL, _bolos, _letras, _perno, azar, losetas, rect, repetible, texto)
from figuras_columpio2 import COLOR as _COLOR

(AVB, AVG, AVA, TAPV, TAPV2, RULR, RULR2, RULH, SECG, SECG2, CROM, MARR, HOJN, HOJR, HOJY, TRONC, LADR, LADR2, MORT, CUAD1, CUAD2, CUAD3, AVIO, PIEDC, PIEDC2, BILLV, CRISN, LUZC) = range(72, 100)
COLOR = {
    **_COLOR,
    AVB: ('#8c94a0', '#dfe4ec', '#ffffff', '#ffffff'), AVG: ('#3c4450', '#8490a0', '#b4c0cc', '#e8eef4'), AVA: ('#0a2c50', '#17609c', '#3c9cd8', '#b4e4ff'),
    TAPV: ('#06303c', '#0e6c7c', '#1fa8b0', '#9cf0e8'), TAPV2: ('#04222c', '#0a4c5c', '#167c88', '#6cc8c8'),
    RULR: ('#8c1c54', '#f0509c', '#ff84bc', '#ffd8ec'), RULR2: ('#a8487c', '#ff9ccc', '#ffc8e4', '#ffffff'), RULH: ('#30081c', '#601838', '#8c2c58', '#c86c98'),
    SECG: ('#0c5448', '#2cb498', '#6ce4c8', '#d8fff4'), SECG2: ('#083c34', '#1c8470', '#44bca0', '#a8f0dc'), CROM: ('#3c4450', '#98a4b4', '#dce4ec', '#ffffff'),
    MARR: ('#500814', '#b01828', '#e84048', '#ffb0a8'), HOJN: ('#7c2404', '#e06410', '#ff9c2c', '#ffe08c'), HOJR: ('#640c0c', '#c42c1c', '#f05c38', '#ffb890'), HOJY: ('#8c5c04', '#f0b01c', '#ffdc54', '#fff8b8'),
    TRONC: ('#2c1810', '#64402c', '#94684c', '#d0a888'), LADR: ('#4c1410', '#9c3c2c', '#c8604a', '#f0a890'), LADR2: ('#3c100c', '#802c20', '#a84838', '#dc8c78'), MORT: ('#4c4450', '#8c8494', '#b8b0c0', '#e4dcec'),
    CUAD1: ('#7c4c0c', '#e0a030', '#f8c860', '#ffeeb0'), CUAD2: ('#4c2008', '#a4501c', '#cc7434', '#f0b078'), CUAD3: ('#a89468', '#f4e4bc', '#fff8dc', '#ffffff'),
    AVIO: ('#8c2c04', '#f0641c', '#ff9440', '#ffd8a8'), PIEDC: ('#383848', '#6c7088', '#989cb4', '#d0d4e4'), PIEDC2: ('#2c2c3c', '#585c74', '#8084a0', '#bcc0d8'), BILLV: ('#0c4420', '#2c9050', '#70cc88', '#d8ffe0'),
    CRISN: ('#04101c', '#0c2c44', '#1c5878', '#8cdcf4'), LUZC: ('#c89010', '#ffe060', '#fff8c0', '#ffffff'),
}
HORMZ = PIEDC
ARRIBA, VETEADO, BARNIZ = {}, {}, {}
BOLD = 'Cabin-Bold'


def _tinta(P, cond, de, a):
    """cambia el color de una zona que ya está puesta"""
    P.m = np.where((P.m == de) & cond, a, P.m).astype(np.int8)


def _gira(p, c, eje, g):
    """coordenadas de p giradas g radianes alrededor de c (eje 0 x, 1 y, 2 z)"""
    q = [p[0] - c[0], p[1] - c[1], p[2] - c[2]]
    a, b = [(1, 2), (2, 0), (0, 1)][eje]
    k, s = np.cos(g), np.sin(g)
    r = list(q)
    r[a], r[b] = q[a] * k + q[b] * s, q[b] * k - q[a] * s
    return r


# ---------------------------------------------------------------- el avión por dentro
def _zcab(y):
    """la pared de la cabina, que se cierra hacia arriba"""
    return 0.46 * ss(1.28, 2.60, y) ** 1.25


@repetible(1.6)
def paredv(p):
    """pared de la cabina, módulo de 1.6 x 2.4 m: dos ventanillas ovaladas con su persiana, zócalo, rejilla, luces de lectura y maletero; mira a +z"""
    x, y, z = p
    P = Pieza(x.shape)
    u = x - 0.8
    L = np.abs(u) - 0.806
    w = z - _zcab(y)
    P.mas(np.maximum(np.maximum(np.abs(y - 1.20) - 1.20, (np.abs(w + 0.045) - 0.045) * 0.92), L), AVB)
    # zócalo tapizado con molduras y rejilla del aire
    P.mas(np.maximum(np.maximum(np.abs(y - 0.34) - 0.25, np.abs(w - 0.010) - 0.022), L), AVA, 0.004)
    for yy in (0.610, 0.075):
        P.mas(np.maximum(np.hypot(y - yy, w - 0.014) - 0.030, L), AVG, 0.004)
    q = np.abs(((u / 0.050 + 0.5) % 1) - 0.5) * 0.050
    P.mas(np.maximum(np.maximum(q - 0.013, np.abs(y - 0.22) - 0.070), np.maximum(np.abs(u) - 0.60, np.abs(w - 0.036) - 0.010)) * 0.9, AVG, 0.002)
    P.mas(np.maximum(np.hypot(y - 0.80, w - 0.004) - 0.013, L), AVA, 0.003)
    for k, cx in enumerate((-0.4, 0.4)):
        v = rect(u, y, cx, 1.17, 0.35, 0.50, 0.165)
        # embudo del marco, labio y agujero
        P.mas(np.maximum(np.abs(v - 0.050) - 0.056, np.abs(w - 0.012) - 0.030), AVB, 0.022)
        P.mas(np.hypot(v - 0.098, w - 0.030) - 0.012, AVG, 0.004)
        P.mas(np.hypot(v - 0.012, w - 0.040) - 0.014, AVG, 0.004)
        P.menos(np.maximum(v + 0.012, np.abs(w) - 0.30), 0.010)
        b = 1.305 if k == 0 else 1.215
        P.mas(np.maximum(np.maximum(v - 0.010, b - y), np.abs(w + 0.014 - 0.004 * np.cos(y * 170)) - 0.010) * 0.8, CREMA, 0.003)
        P.mas(cajar((u, y, w), (cx, b + 0.020, 0.004), (0.062, 0.014, 0.016), 0.012), AVG, 0.003)
    # junquillo de la junta y tornillitos
    P.mas(np.maximum(np.hypot(np.abs(u) - 0.8, w - 0.002) - 0.018, np.abs(y - 1.10) - 0.50), AVG, 0.004)
    # número de fila entre ventanillas
    P.mas(cajar((u, y, w), (0.0, 1.46, 0.010), (0.105, 0.056, 0.016), 0.014), AVA, 0.004)
    P.mas(np.maximum(texto(u, y, '12 A', 0.0, 1.46, 0.056, BOLD), np.abs(w - 0.028) - 0.008), AVB, 0.001)
    # repisa de luces y salidas de aire, debajo del maletero
    d = poli2(z, y, [(0.02, 1.68), (0.56, 1.66), (0.58, 1.73), (0.02, 1.75)]) - 0.018
    P.mas(np.maximum(d, L), AVG, 0.006)
    for cx in (-0.60, -0.20, 0.20, 0.60):
        P.mas(np.maximum(np.hypot(u - cx, z - 0.30) - 0.052, np.abs(y - 1.652) - 0.018), AVB, 0.004)
        P.mas(np.maximum(np.hypot(u - cx, z - 0.30) - 0.034, np.abs(y - 1.640) - 0.018), LUZC, 0.003)
        P.mas(np.maximum(np.hypot(u - cx - 0.10, z - 0.36) - 0.026, np.abs(y - 1.648) - 0.020), AVG, 0.004)
        P.mas(np.maximum(np.hypot(u - cx - 0.10, z - 0.36) - 0.014, np.abs(y - 1.640) - 0.022), NEGRO, 0.003)
    # maletero panzudo con su puerta y su tirador
    d = poli2(z, y, [(0.06, 1.78), (0.57, 1.76), (0.66, 1.87), (0.645, 2.05), (0.50, 2.20), (0.06, 2.24)]) - 0.035
    P.mas(np.maximum(d, L), AVB, 0.004)
    P.menos(np.maximum(np.abs(np.abs(u) - 0.770) - 0.007, -(d + 0.020)), 0.004)
    P.menos(np.maximum(np.maximum(np.abs(y - 1.800) - 0.006, -(d + 0.018)), np.maximum(np.abs(u) - 0.770, 0.40 - z)), 0.004)
    P.mas(cajar(p, (0.8, 1.905, 0.695), (0.105, 0.030, 0.020), 0.016), AVG, 0.006)
    P.mas(cajar(p, (0.8, 1.897, 0.718), (0.070, 0.013, 0.010), 0.008), NEGRO, 0.002)
    P.mas(np.maximum(np.hypot(y - 2.265, z - 0.44) - 0.034, L), LUZC, 0.004)
    return P


def asientov(p):
    """asiento doble de avión: orejeras, funda del reposacabezas, brazos y cinturones con hebilla; 1.24 x 1.34 m, mira a +z"""
    x, y, z = p
    P = Pieza(x.shape)
    for s in (-1, 1):
        P.mas(cap(p, (s * 0.42, 0.03, -0.18), (s * 0.36, 0.30, -0.06), 0.028), CROM, 0.01)
        P.mas(cap(p, (s * 0.42, 0.03, 0.22), (s * 0.36, 0.30, 0.08), 0.028), CROM, 0.01)
        P.mas(cajar(p, (s * 0.42, 0.020, 0.02), (0.045, 0.022, 0.30), 0.018), AVG, 0.01)
    P.mas(cajar(p, (0, 0.285, -0.02), (0.60, 0.045, 0.29), 0.035), AVG, 0.02)
    for s in (-1, 1):
        cx = s * 0.29
        ax = np.abs(x - cx)
        P.mas(cajar(p, (cx, 0.405, 0.05), (0.262, 0.090, 0.29), 0.075), TAPV, 0.01)
        P.mas(np.hypot(np.maximum(np.abs(ax - 0.165) - 0.006, 0), np.maximum(np.abs(y - 0.494) - 0.004, 0)) + np.maximum(np.abs(z - 0.05) - 0.24, 0) - 0.012, TAPV2, 0.006)
        g = 0.16
        q = [x - cx, (y - 0.42) * np.cos(g) - (z + 0.22) * np.sin(g), (z + 0.22) * np.cos(g) + (y - 0.42) * np.sin(g)]
        P.mas(cajar(q, (0, 0.42, -0.035), (0.258, 0.46, 0.066), 0.062), TAPV, 0.02)
        P.mas(elip(q, (0, 0.20, 0.028), (0.18, 0.14, 0.050)), TAPV, 0.03)
        # reposacabezas con alas, ribete naranja y funda con su avioncito
        P.mas(cajar(q, (0, 0.76, 0.022), (0.205, 0.120, 0.050), 0.045), TAPV2, 0.012)
        for t in (-1, 1):
            P.mas(cap(q, (t * 0.200, 0.68, 0.055), (t * 0.205, 0.84, 0.090), 0.040, 0.044), TAPV2, 0.02)
            P.mas(cap(q, (t * 0.130, 0.05, 0.036), (t * 0.150, 0.58, 0.036), 0.011), AVIO, 0.004)
        P.mas(np.maximum(cajar(q, (0, 0.80, 0.020), (0.160, 0.110, 0.066), 0.048), 0.700 + 0.012 * np.cos(q[0] * 80) - q[1]) * 0.9, AVB, 0.006)
        a = poli2(q[0], q[1], [(-0.075, 0.775), (-0.010, 0.800), (0.020, 0.850), (0.036, 0.848), (0.028, 0.802), (0.070, 0.806), (0.086, 0.830), (0.098, 0.828), (0.090, 0.786), (0.028, 0.780), (-0.010, 0.735), (-0.028, 0.737), (-0.006, 0.778)])
        P.mas(np.maximum(a, np.abs(q[2] - 0.086) - 0.008), AVIO, 0.002)
        # cinturón abrochado con su hebilla
        P.mas(np.maximum(np.maximum(np.abs(z - 0.10 - 0.05 * np.cos(ax * 6)) - 0.026, np.abs(y - 0.512 - 0.030 * np.cos(ax * 5.4)) - 0.010), ax - 0.255) * 0.8, NOCHE, 0.004)
        P.mas(cajar(p, (cx, 0.556, 0.150), (0.052, 0.014, 0.036), 0.010), CROM, 0.003)
        P.mas(cajar(p, (cx, 0.572, 0.150), (0.030, 0.008, 0.020), 0.006), AVIO, 0.002)
    for cx in (-0.590, 0.0, 0.590):
        P.mas(cajar(p, (cx, 0.665, 0.02), (0.036, 0.026, 0.26), 0.024), NOCHE, 0.01)
        P.mas(cajar(p, (cx, 0.52, -0.06), (0.026, 0.14, 0.17), 0.020), AVG, 0.02)
        P.mas(np.maximum(np.hypot(np.abs(x - cx) - 0.034, np.hypot(y - 0.665, z - 0.20) * 0.6) - 0.010, 0 * x - 1), CROM, 0.002)
    return P


def avionr(p):
    """avión de pasajeros regordete, 5.4 m de largo (morro hacia +x): ventanillas, puerta, alas en flecha con motores y cola naranja"""
    x, y, z = p
    P = Pieza(x.shape)
    yy = y - 1.05
    R = perfil(x, [-2.75, -2.2, -1.5, -0.6, 1.2, 1.9, 2.35, 2.62, 2.72], [0.10, 0.27, 0.46, 0.56, 0.56, 0.52, 0.40, 0.22, 0.06])
    sube = 0.22 * ss(-1.0, -2.75, x)
    r = np.hypot(yy - sube, z)
    d = np.maximum((r - R) * 0.86, np.maximum(x - 2.72, -2.75 - x))
    P.mas(d, AVB)
    _tinta(P, yy - sube < -0.20, AVB, AVG)
    _tinta(P, np.abs(yy - sube + 0.145) < 0.055, AVB, AVIO)
    _tinta(P, (np.abs(yy - sube + 0.145) < 0.055), AVG, AVIO)
    # ventanillas y puertas
    cx = np.round((x - 0.13) / 0.26) * 0.26 + 0.13
    v = rect(x, yy, np.clip(cx, -1.43, 1.43), 0.115, 0.125, 0.170, 0.058)
    P.mas(np.maximum(v - 0.020, np.abs(d) - 0.012), AVG, 0.003)
    P.mas(np.maximum(v, np.abs(d) - 0.020), CRISN, 0.003)
    for c in (1.78, -1.78):
        v = rect(x, yy, c, 0.060 + (0.05 if c < 0 else 0), 0.22, 0.44, 0.06)
        P.mas(np.maximum(np.abs(v) - 0.012, np.abs(d) - 0.012), AVG, 0.003)
    # parabrisas
    for s in (-1, 1):
        e = np.arctan2(z * s, yy - 0.02)
        P.mas(np.maximum(np.maximum(np.abs(x - 2.28) - 0.150, np.maximum(0.10 - e, e - 1.22)), np.abs(d) - 0.018) * 0.7, CRISN, 0.006)
    # alas en flecha, con su punta doblada, y motores
    az = np.abs(z)
    t = np.clip((az - 0.40) / 2.1, 0, 1)
    x0, cu = 0.62 - 1.30 * t, 0.62 - 0.36 * t
    al = np.maximum(np.hypot(np.maximum(np.abs(x - x0 + cu * 0.5) - cu * 0.5, 0), np.maximum(np.abs(yy + 0.17 - 0.20 * t) - 0.012, 0)) - (0.050 - 0.026 * t), np.maximum(az - 2.50, 0.30 - az))
    P.mas(al * 0.85, AVB, 0.05)
    P.mas(np.maximum(np.maximum(np.abs(x - x0 + cu * 0.5) - cu * 0.42, np.abs(az - 2.50) - 0.022), np.abs(yy - 0.13) - 0.13) * 0.8, AVIO, 0.02)
    for s in (-1, 1):
        q = [x - 0.52, yy + 0.36, z - s * 1.12]
        a = np.hypot(q[1], q[2])
        P.mas(np.maximum(a - perfil(q[0], [-0.42, -0.2, 0.1, 0.32], [0.10, 0.165, 0.19, 0.17]), np.abs(q[0] + 0.05) - 0.37) * 0.8, AVIO, 0.015)
        P.menos(np.maximum(a - 0.135, np.abs(q[0] - 0.36) - 0.14), 0.01, NEGRO)
        P.mas(np.maximum(np.hypot(a - 0.160, q[0] - 0.32) - 0.022, 0 * x - 1), CROM, 0.004)
        th = np.arctan2(q[1], q[2])
        P.mas(np.maximum(np.maximum(a - 0.128, np.abs(np.cos(th * 5)) * 0.10 - 0.052), np.abs(q[0] - 0.235) - 0.010) * 0.6, AVG, 0.002)
        P.mas(esf(q, (0.25, 0, 0), 0.045), AVIO, 0.01)
        P.mas(cajar(p, (0.36, 0.86, s * 1.12), (0.20, 0.085, 0.022), 0.02), AVG, 0.03)
    # cola
    P.mas(np.maximum(_losa(x, yy, z, [(-1.72, 0.42), (-2.28, 1.42), (-2.66, 1.42), (-2.60, 0.30)], 0.034, 0.030), 0 * x - 1), AVIO, 0.03)
    P.mas(_losa(x, yy, z, [(-1.95, 0.72), (-2.12, 1.02), (-2.62, 1.02), (-2.61, 0.72)], 0.040, 0.010), AVB, 0.004)
    t = np.clip((az - 0.10) / 0.85, 0, 1)
    x0, cu = -2.05 - 0.36 * t, 0.42 - 0.18 * t
    P.mas(np.maximum(np.hypot(np.maximum(np.abs(x - x0 + cu * 0.5) - cu * 0.5, 0), np.maximum(np.abs(yy - 0.34) - 0.008, 0)) - 0.026, az - 0.98) * 0.85, AVB, 0.03)
    return P


# ---------------------------------------------------------------- el trato
def _cuadros(P, u, v, de, paso=0.105):
    """tela de cuadros: rayas anchas marrones y finas crema en los dos sentidos"""
    a, b = np.abs(((u / paso) % 1) - 0.5) * paso, np.abs(((v / paso) % 1) - 0.5) * paso
    _tinta(P, (a < paso * 0.155) | (b < paso * 0.155), de, CUAD2)
    a, b = np.abs(((u / paso + 0.5) % 1) - 0.5) * paso, np.abs(((v / paso + 0.5) % 1) - 0.5) * paso
    _tinta(P, (a < paso * 0.055) | (b < paso * 0.055), de, CUAD3)


def maniquir(p):
    """el traje de los 35 pájaros en su maniquí de sastre: cuadros, solapas, pajarita, cuatro bolsillos con tapeta y una etiqueta; 0.98 x 1.62 m, mira a +z"""
    x, y, z = p
    P = Pieza(x.shape)
    ax = np.abs(x)
    # trípode de madera con ruedas
    for k in range(3):
        a = np.pi / 2 + k * 2 * np.pi / 3
        P.mas(tira(p, [(0, 0.20, 0), (0.17 * np.cos(a), 0.15, 0.17 * np.sin(a)), (0.29 * np.cos(a), 0.055, 0.29 * np.sin(a))], [0.034, 0.030, 0.026], 0.02), NOGAL, 0.02)
        P.mas(esf(p, (0.30 * np.cos(a), 0.034, 0.30 * np.sin(a)), 0.034), LATON, 0.004)
    P.mas(cap(p, (0, 0.18, 0), (0, 0.72, 0), 0.030), NOGAL, 0.01)
    for yy, r in ((0.30, 0.046), (0.40, 0.040), (0.62, 0.044)):
        P.mas(_disco(p, yy, 0.018, r, 0.012), LATON, 0.004)
    # cuerpo de chaqueta: ancho arriba, panza y faldón abierto
    ys = [0.58, 0.66, 0.80, 0.98, 1.16, 1.30, 1.39, 1.45]
    A = perfil(y, ys, [0.300, 0.306, 0.300, 0.285, 0.300, 0.290, 0.200, 0.080])
    B = perfil(y, ys, [0.200, 0.215, 0.222, 0.205, 0.195, 0.170, 0.120, 0.075])
    e = np.hypot(x / A, z / B)
    cu = (e - 1) * np.minimum(A, B)
    cu = np.maximum(cu, np.maximum(0.585 + 0.055 * (ax / 0.3) ** 2 * (z > 0) - y, y - 1.46)) * 0.86
    cu = smax(cu, -np.maximum(np.maximum(np.abs(x) - 0.004 - 0.12 * np.clip(0.80 - y, 0, 1), y - 0.84), -z), 0.02)
    P.mas(cu, CUAD1)
    th = np.arctan2(x, z) * 0.27
    _cuadros(P, th, y, CUAD1)
    # hombreras y mangas vacías dobladas hacia los bolsillos
    for s in (-1, 1):
        q = [x * s, y, z]
        P.mas(tira(q, [(0.285, 1.30, 0.0), (0.385, 1.12, 0.015), (0.420, 0.92, 0.050), (0.400, 0.74, 0.105)], [0.092, 0.082, 0.074, 0.070], 0.05), CUAD3 if False else CUAD1, 0.012)
        P.mas(np.maximum(cap(q, (0.402, 0.765, 0.100), (0.396, 0.700, 0.120), 0.082, 0.080), 0 * x - 1), CUAD2, 0.006)
        P.menos(cap(q, (0.396, 0.690, 0.123), (0.392, 0.60, 0.15), 0.060), 0.006, NOCHE)
        for k in range(3):
            P.mas(esf(q, (0.452, 0.790 - 0.034 * k, 0.150), 0.013), LATON, 0.002)
        a = np.abs((((y + 0.25 * q[0]) / 0.105) % 1) - 0.5) * 0.105
        _tinta(P, (q[0] > 0.315) & (y > 0.80) & (a < 0.018), CUAD1, CUAD2)
        _tinta(P, (q[0] > 0.315) & (np.abs(z - 0.04) < 0.010), CUAD1, CUAD3)
    # camisa, solapas, botones y pajarita
    fr = np.abs(cu) - 0.016
    P.mas(np.maximum(np.maximum(poli2(x, y, [(-0.115, 1.45), (0.115, 1.45), (0.0, 1.06)]), fr), -z), BLANCO, 0.003)
    for s in (-1, 1):
        L = poli2(x * s, y, [(0.075, 1.45), (0.165, 1.41), (0.215, 1.30), (0.150, 1.27), (0.170, 1.215), (0.004, 1.02), (0.012, 1.10)])
        P.mas(np.maximum(np.maximum(L, np.abs(cu - 0.012) - 0.020), -z), CUAD2, 0.006)
    for yy in (0.985, 0.875):
        P.mas(np.maximum(np.hypot(x - 0.028, y - yy) - 0.022, np.abs(z - perfil(y, ys, [0.200, 0.215, 0.222, 0.205, 0.195, 0.170, 0.120, 0.075])) - 0.022), LATON, 0.003)
    for s in (-1, 1):
        P.mas(elip(p, (s * 0.062, 1.405, 0.150), (0.060, 0.046, 0.030)), MARR, 0.006)
    P.mas(esf(p, (0, 1.405, 0.158), 0.030), MARR, 0.004)
    # bolsillos: dos grandes abajo y dos de pecho, con la boca abierta y la tapeta por debajo
    for cx, cy, w, h in ((-0.165, 0.735, 0.085, 0.085), (0.165, 0.735, 0.085, 0.085), (-0.180, 1.085, 0.062, 0.062), (0.180, 1.085, 0.062, 0.062)):
        v = rect(x, y, cx, cy, 2 * w, 2 * h, 0.024)
        P.mas(np.maximum(np.maximum(v, np.abs(cu - 0.018) - 0.024), -z), CUAD1, 0.008)
        P.mas(np.maximum(np.maximum(np.maximum(np.abs(v + 0.010) - 0.0035, np.abs(cu - 0.040) - 0.006), cy + h * 0.5 - y - 9), -z), CUAD3, 0.002)
        P.menos(np.maximum(np.maximum(np.abs(y - cy - h * 0.86) - 0.018, np.abs(x - cx) - w * 0.86), np.maximum(np.abs(cu - 0.020) - 0.030, -z)), 0.006, NOCHE)
        P.mas(np.maximum(np.maximum(rect(x, y, cx, cy + h * 0.62, 2.2 * w, 0.028, 0.012), np.abs(cu - 0.040) - 0.014), -z), CUAD2, 0.004)
    # cuello de madera con su remate
    P.mas(_disco(p, 1.475, 0.030, 0.082, 0.016), NOGAL, 0.004)
    P.mas(cap(p, (0, 1.49, 0), (0, 1.54, 0), 0.026, 0.020), LATON, 0.01)
    P.mas(esf(p, (0, 1.575, 0), 0.040), LATON, 0.006)
    return P


@repetible(3.2)
def callejr(p):
    """pared de callejón, módulo de 3.2 x 4.2 m: ladrillo, ventana encendida con persiana y macetas, puerta de hierro con farolillo, bajante y cables; mira a +z"""
    x, y, z = p
    P = Pieza(x.shape)
    u = x - 1.6
    L = np.abs(u) - 1.606
    b, r = losetas(x, y, 0.27, 0.105)
    P.mas(np.maximum(np.maximum(np.abs(y - 2.1) - 2.1, np.abs(z + 0.07) - 0.07 - 0.016 * ss(0.002, 0.014, b) - 0.010 * r), L) * 0.85, LADR)
    _tinta(P, r > 0.58, LADR, LADR2)
    _tinta(P, b < 0.0055, LADR, MORT)
    _tinta(P, b < 0.0055, LADR2, MORT)
    P.mas(np.maximum(np.maximum(np.abs(y - 0.17) - 0.17, np.abs(z - 0.015) - 0.045), L), PIEDC, 0.01)
    P.mas(np.maximum(np.maximum(np.abs(y - 4.10) - 0.10, np.abs(z - 0.05) - 0.10), L), PIEDC, 0.02)
    # puerta de hierro remachada
    v = rect(u, y, -0.78, 1.06, 0.98, 2.00, 0.05)
    P.mas(np.maximum(np.abs(v - 0.04) - 0.055, np.abs(z - 0.02) - 0.050), PIEDC, 0.01)
    P.mas(np.maximum(v, np.abs(z - 0.005) - 0.030), SECG2, 0.004)
    for cy in (0.62, 1.52):
        w = rect(u, y, -0.78, cy, 0.70, 0.66, 0.04)
        P.mas(np.maximum(np.abs(w) - 0.016, np.abs(z - 0.040) - 0.014), SECG, 0.004)
    for i in range(4):
        for s in (-1, 1):
            P.mas(esf(p, (0.82 + s * 0.435, 0.28 + 0.52 * i, 0.040), 0.018), CROM, 0.002)
    P.mas(tira(p, [(1.14, 1.12, 0.03), (1.14, 1.12, 0.10), (1.00, 1.12, 0.11)], [0.022, 0.022, 0.018]), LATON, 0.004)
    P.mas(np.maximum(rect(u, y, -0.78, 1.62, 0.34, 0.12, 0.03), np.abs(z - 0.045) - 0.012), NEGRO, 0.002)
    # farolillo de pared sobre la puerta
    P.mas(tira(p, [(0.82, 2.46, 0.0), (0.82, 2.56, 0.14), (0.82, 2.50, 0.26)], [0.026, 0.020, 0.018], 0.02), HIERRO, 0.01)
    P.mas(np.maximum(np.hypot(x - 0.82, z - 0.26) - perfil(y, [2.34, 2.48, 2.50], [0.155, 0.045, 0.03]), np.abs(y - 2.42) - 0.075) * 0.7, HIERRO, 0.006)
    P.mas(esf(p, (0.82, 2.33, 0.26), 0.070), LUZC, 0.004)
    # ventana encendida con visillo, persiana torcida y jardinera
    v = rect(u, y, 0.78, 2.52, 0.92, 1.08, 0.03)
    P.mas(np.maximum(np.abs(v - 0.045) - 0.050, np.abs(z - 0.02) - 0.055), PIEDC, 0.012)
    P.mas(np.maximum(v, np.abs(z - 0.015) - 0.020), LUZC, 0.003)  # el cristal, por delante del ladrillo
    P.mas(np.maximum(np.maximum(v, np.minimum(np.abs(u - 0.78) - 0.020, np.abs(y - 2.52) - 0.020)), np.abs(z - 0.030) - 0.022), AVB, 0.004)
    pl = 0.012 * np.cos(y * 110)
    P.mas(np.maximum(np.maximum(v, 2.76 + 0.10 * (u - 0.78) - y), np.abs(z - 0.052 - pl) - 0.012) * 0.7, SECG, 0.003)
    P.mas(cajar(p, (2.38, 1.88, 0.13), (0.50, 0.075, 0.11), 0.02), MARR, 0.006)
    for i in range(7):
        cx = 1.96 + 0.14 * i
        P.mas(motas(p, np.array([[cx + 0.05 * np.cos(k * 2.4), 1.99 + 0.045 * k, 0.13 + 0.05 * np.sin(k * 2.4)] for k in range(4)], F), np.array([0.062] * 4, F), 0.03), VERDE, 0.01)
        P.mas(esf(p, (cx, 2.13 + 0.03 * (i % 2), 0.20), 0.034), ROSA if i % 2 else AMAR, 0.003)
    # bajante, cajetín de la luz, tubo y cartel arrancado
    P.mas(np.maximum(np.hypot(x - 1.66, z - 0.085) - 0.060, np.abs(y - 2.1) - 2.1), SECG2, 0.006)
    for yy in (0.62, 1.86, 3.10):
        P.mas(np.maximum(np.hypot(x - 1.66, z - 0.085) - 0.074, np.abs(y - yy) - 0.035), HIERRO, 0.004)
    P.mas(cajar(p, (2.62, 1.05, 0.06), (0.17, 0.24, 0.075), 0.02), AVG, 0.006)
    P.mas(tira(p, [(2.62, 1.28, 0.05), (2.62, 1.62, 0.03), (3.02, 1.66, 0.03), (3.02, 4.1, 0.03)], [0.018] * 4), NEGRO, 0.004)
    P.mas(_losa(x - 2.62, y - 1.09, z - 0.142, [(-0.02, 0.09), (0.05, 0.09), (0.01, 0.01), (0.06, 0.01), (-0.04, -0.12), (-0.01, -0.03), (-0.06, -0.03)], 0.008, 0.003), AMAR, 0.001)
    # el cartel va por delante del ladrillo (que llega a 2,6 cm) y las letras siguen su misma onda
    zc = z - 0.044 - 0.008 * np.sin(x * 9)
    P.mas(np.maximum(np.maximum(rect(x, y, 2.10, 1.06, 0.48, 0.62, 0.01), 0.80 + 0.05 * np.sin(x * 40) - y), np.abs(zc) - 0.012) * 0.8, CREMA, 0.002)
    P.mas(np.maximum(texto(x, y, 'LOST', 2.10, 1.275, 0.092, BOLD), np.abs(zc - 0.014) - 0.008), MARR, 0.001)
    P.mas(np.maximum(texto(x, y, 'FINCH', 2.10, 1.155, 0.092, BOLD), np.abs(zc - 0.014) - 0.008), MARR, 0.001)
    P.mas(elip(p, (2.08, 0.985, 0.052), (0.085, 0.060, 0.022)), AVIO, 0.004)
    P.mas(esf(p, (2.16, 1.035, 0.056), 0.036), AVIO, 0.004)
    P.mas(cap(p, (2.19, 1.035, 0.058), (2.225, 1.028, 0.058), 0.014, 0.003), AMAR, 0.002)
    P.mas(esf(p, (2.168, 1.045, 0.090), 0.008), NEGRO, 0.001)
    P.mas(esf(p, (2.10, 1.362, 0.060), 0.016), AMAR, 0.001)
    # cornisa intermedia de ladrillo de canto
    P.mas(np.maximum(np.maximum(np.abs(y - 3.32) - 0.055, np.abs(z - 0.025) - 0.045), L), LADR2, 0.01)
    return P


# ---------------------------------------------------------------- el rulo de primera clase y la abuela
def rulog(p):
    """rulo gigante abierto por delante, con su camita, almohada, lámpara y cuadro dentro; 1.85 x 1.28 m, mira a +z"""
    x, y, z = p
    P = Pieza(x.shape)
    yy = y - 0.68
    r = np.hypot(yy, z)
    a = np.arctan2(z, -yy)  # 0 abajo, + hacia delante, pi arriba
    abre = np.maximum(0.62 - a, a - 2.42) * np.maximum(r, 0.2)
    Lx = np.abs(x) - 0.82
    ca = np.maximum(np.abs(r - 0.545) - 0.024, Lx)
    px, pa = 0.1366, 2 * np.pi / 26
    fila = np.floor(x / px)
    hx = (((x / px) % 1) - 0.5) * px
    ha = ((((a + (fila % 2) * pa / 2) / pa) % 1) - 0.5) * pa * 0.545
    ca = smax(ca, -np.maximum(np.maximum(np.hypot(hx, ha) - 0.036, np.abs(r - 0.545) - 0.09), Lx + 0.06), 0.008)
    ca = smax(ca, -abre, 0.010)
    P.mas(ca * 0.86, RULR)
    # púas entre agujero y agujero
    sx = ((((x + px / 2) / px) % 1) - 0.5) * px
    f2 = np.floor((x + px / 2) / px)
    sa = ((((a + (f2 % 2) * pa / 2) / pa) % 1) - 0.5) * pa * 0.60
    pu = np.maximum(np.maximum(np.hypot(sx, sa) - 0.017 * np.clip(1.12 - (r - 0.565) / 0.075, 0, 1.2), np.abs(r - 0.600) - 0.040), Lx + 0.04)
    P.mas(np.maximum(pu, -abre + 0.03) * 0.55, RULR2, 0.004)
    # aros enteros en las dos bocas y ribete del corte
    for s in (-1, 1):
        P.mas(np.hypot(np.maximum(np.abs(r - 0.545) - 0.012, 0), np.maximum(np.abs(x - s * 0.835) - 0.030, 0)) - 0.034, RULR2, 0.008)
    for an in (0.62, 2.42):
        c = (0.68 - 0.545 * np.cos(an), 0.545 * np.sin(an))
        P.mas(cap(p, (-0.82, c[0], c[1]), (0.82, c[0], c[1]), 0.036), RULR2, 0.010)
    # suelo de tarima, alfombra y camita
    den = np.maximum(r - 0.520, Lx)
    P.mas(np.maximum(den, y - 0.330) + 0.004 * ss(0.010, 0.0, np.abs(((z / 0.105) % 1) - 0.5) * 0.105), NOGAL, 0.004)
    P.mas(np.maximum(_disco(p, 0.336, 0.012, 0.30, 0.010, -0.42, 0.10), den), AVA, 0.003)
    P.mas(np.maximum(np.abs(np.hypot(x + 0.42, z - 0.10) - 0.24) - 0.012, np.abs(y - 0.346) - 0.008), LUZC, 0.002)
    P.mas(cajar(p, (0.28, 0.395, -0.08), (0.46, 0.055, 0.25), 0.03), NOGAL, 0.006)
    P.mas(cajar(p, (0.28, 0.475, -0.08), (0.44, 0.060, 0.235), 0.045), BLANCO, 0.006)
    P.mas(elip(p, (0.60, 0.555, -0.08), (0.125, 0.062, 0.180)) + 0.004 * np.sin(z * 60), RULR2, 0.012)
    ma = cajar(p, (0.10, 0.500, -0.08), (0.285, 0.058, 0.258), 0.045) - 0.008 * np.sin(x * 34 + 5 * z) * np.sin(z * 26)
    P.mas(ma * 0.85, AVA, 0.008)
    _tinta(P, np.abs((((x + 0.05) / 0.115) % 1) - 0.5) < 0.16, AVA, AVB)
    P.mas(cajar(p, (0.385, 0.560, -0.08), (0.030, 0.016, 0.255), 0.014), BLANCO, 0.008)
    # cabecero con corazón, mesilla con lámpara, cuadro y ventanita redonda
    P.mas(np.maximum(np.maximum(np.hypot(y - 0.56, z + 0.08) - 0.265, 0.30 - y), np.abs(x - 0.765) - 0.026), MARR, 0.012)
    P.mas(np.maximum(np.minimum(np.minimum(np.hypot(y - 0.695, z + 0.115) - 0.042, np.hypot(y - 0.695, z + 0.045) - 0.042), np.abs(z + 0.08) + np.abs(y - 0.675) - 0.074), np.abs(x - 0.738) - 0.012), LUZC, 0.004)
    P.mas(_disco(p, 0.40, 0.070, 0.085, 0.015, -0.33, -0.27), NOGAL, 0.006)
    P.mas(cap(p, (-0.33, 0.46, -0.27), (-0.33, 0.62, -0.27), 0.016, 0.012), LATON, 0.006)
    P.mas(np.maximum(np.hypot(x + 0.33, z + 0.27) - perfil(y, [0.58, 0.72], [0.105, 0.055]), np.abs(y - 0.65) - 0.070) * 0.8, LUZC, 0.004)
    P.mas(np.maximum(np.abs(rect(x, y, 0.16, 0.88, 0.25, 0.20, 0.02)) - 0.020, np.abs(z + 0.460) - 0.030), LATON, 0.004)
    P.mas(np.maximum(rect(x, y, 0.16, 0.88, 0.25, 0.20, 0.02), np.abs(z + 0.470) - 0.020), CELESTE, 0.002)
    P.mas(elip(p, (0.15, 0.862, -0.448), (0.062, 0.046, 0.014)), AVIO, 0.004)
    P.mas(esf(p, (0.198, 0.905, -0.448), 0.026), AVIO, 0.003)
    # caballetes de madera donde se apoya
    for s in (-1, 1):
        P.mas(np.maximum(cajar(p, (s * 0.52, 0.13, 0.0), (0.060, 0.130, 0.44), 0.03), 0.585 - r), NOGAL, 0.006)
    P.mas(cajar(p, (0, 0.045, 0.30), (0.56, 0.035, 0.035), 0.015), NOGAL, 0.01)
    # letrerito de primera clase sobre el corte
    q = [x, y - 1.255, z - 0.18]
    P.mas(cajar(q, (0, 0.05, 0), (0.30, 0.085, 0.030), 0.03), NOCHE, 0.006)
    P.mas(np.maximum(np.abs(rect(q[0], q[1], 0, 0.05, 0.56, 0.13, 0.03)) - 0.006, np.abs(q[2] - 0.032) - 0.008), LATON, 0.002)
    P.mas(np.maximum(texto(q[0], q[1], 'FIRST CLASS', 0, 0.05, 0.062, BOLD), np.abs(q[2] - 0.036) - 0.010), LUZC, 0.001)
    return P


def secadorg(p):
    """sillón de peluquería con el brazo del secador (el casco va aparte: cascog); 0.86 x 1.95 m, mira a +z"""
    x, y, z = p
    P = Pieza(x.shape)
    ax = [np.abs(x), y, z]
    P.mas(_disco(p, 0.035, 0.035, 0.30, 0.02), CROM, 0.004)
    P.mas(_disco(p, 0.085, 0.022, 0.22, 0.02), CROM, 0.01)
    P.mas(cap(p, (0, 0.08, 0), (0, 0.36, 0), 0.055), CROM, 0.01)
    P.mas(cajar(p, (0, 0.455, 0.02), (0.29, 0.075, 0.28), 0.06), RULR, 0.01)
    P.mas(cajar(p, (0, 0.385, 0.02), (0.30, 0.020, 0.29), 0.015), CROM, 0.004)
    g = 0.10
    q = [x, (y - 0.50) * np.cos(g) - (z + 0.26) * np.sin(g), (z + 0.26) * np.cos(g) + (y - 0.50) * np.sin(g)]
    re = cajar(q, (0, 0.34, -0.02), (0.29, 0.36, 0.070), 0.06)
    bx, by = (((q[0] / 0.19) + 0.5) % 1 - 0.5) * 0.19, ((q[1] / 0.19) % 1 - 0.5) * 0.19
    hoyo = np.hypot(bx, by)
    P.mas(re + 0.020 * np.exp(-(hoyo / 0.030) ** 2) * (q[2] > 0), RULR, 0.01)
    P.mas(np.maximum(np.hypot(hoyo, q[2] - 0.036) - 0.016, np.maximum(np.abs(q[0]) - 0.24, np.abs(q[1] - 0.34) - 0.30)), RULR2, 0.002)
    P.mas(np.hypot(np.maximum(np.abs(rect(q[0], q[1], 0, 0.34, 0.56, 0.70, 0.08)) - 0.002, 0), np.abs(q[2] - 0.045)) - 0.014, RULR2, 0.004)
    P.mas(tira(ax, [(0.33, 0.40, -0.18), (0.36, 0.66, -0.20), (0.36, 0.70, 0.16), (0.33, 0.42, 0.20)], [0.024] * 4), CROM, 0.006)
    P.mas(cap(ax, (0.36, 0.715, -0.16), (0.36, 0.735, 0.16), 0.042), RULR, 0.01)
    P.mas(tira(p, [(0, 0.38, 0.22), (0, 0.16, 0.36), (0, 0.13, 0.42)], [0.026] * 3), CROM, 0.01)
    P.mas(cajar(p, (0, 0.135, 0.46), (0.19, 0.022, 0.085), 0.02), NEGRO, 0.004)
    # poste y brazo del secador, con su mando y su cable
    P.mas(tira(p, [(0.0, 0.40, -0.36), (0.0, 1.86, -0.46), (0.0, 1.98, -0.36), (0.0, 1.98, -0.06)], [0.040, 0.036, 0.034, 0.030], 0.05), CROM, 0.02)
    P.mas(cajar(p, (0, 1.30, -0.40), (0.085, 0.120, 0.055), 0.03), SECG, 0.008)
    P.mas(np.maximum(np.hypot(x, y - 1.33) - 0.048, np.abs(z + 0.335) - 0.020), AVB, 0.003)
    P.mas(cap(p, (0, 1.33, -0.31), (0.026, 1.356, -0.31), 0.009), MARR, 0.002)
    P.mas(esf(p, (0, 1.225, -0.340), 0.018), MARR, 0.002)
    P.mas(tira(p, [(0.06, 1.18, -0.42), (0.16, 0.70, -0.46), (0.10, 0.22, -0.44), (0.34, 0.02, -0.42)], [0.014] * 4, 0.05), NEGRO, 0.004)
    return P


def cascog(p):
    """casco del secador: campana de dos tonos con rejillas y piloto; la boca queda en y = 0"""
    x, y, z = p
    P = Pieza(x.shape)
    e = np.sqrt((x / 0.335) ** 2 + (y / 0.400) ** 2 + (z / 0.345) ** 2)
    d = np.maximum(np.maximum((e - 1) * 0.335, -(e - 0.91) * 0.335), -y) * 0.9
    P.mas(d, SECG)
    _tinta(P, y > 0.285, SECG, SECG2)
    P.mas(np.hypot(np.hypot(x / 0.335, z / 0.345) * 0.34 - 0.325, y - 0.004) - 0.028, CROM, 0.006)
    P.mas(np.hypot(np.abs(e - 1) * 0.335, y - 0.285) - 0.014, CROM, 0.004)
    th = np.arctan2(x, z)
    for k in range(5):
        P.menos(np.maximum(np.maximum(np.abs(y - 0.105 - 0.030 * k) - 0.008, np.abs(e - 1) * 0.335 - 0.030), 0.30 - np.abs(th) + 9 * (np.abs(th) > 1.25)), 0.003, NEGRO)
    P.mas(esf(p, (0, 0.215, 0.292), 0.026), MARR, 0.004)
    P.mas(cap(p, (0, 0.38, 0), (0, 0.47, 0), 0.060, 0.045), CROM, 0.01)
    return P


def tocadorg(p):
    """tocador de la abuela: espejo redondo con bombillas, cajones, frascos, cepillo y el perchero de los rulos… medio vacío; 1.5 x 1.98 m, mira a +z"""
    x, y, z = p
    P = Pieza(x.shape)
    ax = [np.abs(x), y, z]
    for zz in (-0.17, 0.19):
        P.mas(tira(ax, [(0.64, 0.62, zz), (0.69, 0.40, zz * 1.10), (0.60, 0.16, zz), (0.66, 0.03, zz * 1.16)], [0.050, 0.044, 0.030, 0.036], 0.05), AVB, 0.02)
    P.mas(cajar(p, (0, 0.68, 0.0), (0.70, 0.120, 0.24), 0.03), AVB, 0.01)
    P.mas(cajar(p, (0, 0.815, 0.0), (0.75, 0.026, 0.28), 0.024), RULR2, 0.006)
    for cx in (-0.46, 0.0, 0.46):
        v = rect(x, y, cx, 0.68, 0.40, 0.165, 0.03)
        P.mas(np.maximum(v, np.abs(z - 0.245) - 0.016), RULR2, 0.004)
        P.mas(np.maximum(np.abs(v + 0.022) - 0.006, np.abs(z - 0.262) - 0.006), LATON, 0.002)
        P.mas(esf(p, (cx, 0.68, 0.282), 0.024), LATON, 0.004)
    # espejo con aro y bombillas
    m = np.hypot(x + 0.10, y - 1.40)
    P.mas(np.maximum(m - 0.470, np.abs(z + 0.17) - 0.028), AVB, 0.006)
    P.mas(np.hypot(m - 0.462, z + 0.145) - 0.040, LATON, 0.006)
    P.mas(np.maximum(m - 0.415, np.abs(z + 0.140) - 0.010), CELESTE, 0.003)
    P.mas(np.maximum(np.maximum(m - 0.395, np.abs((x + 0.10) * 0.8 + (y - 1.40) * 0.6 - 0.10) - 0.045), np.abs(z + 0.130) - 0.004), BLANCO, 0.001)
    for k in range(12):
        an = k * np.pi / 6 + 0.26
        P.mas(esf(p, (-0.10 + 0.462 * np.cos(an), 1.40 + 0.462 * np.sin(an), -0.095), 0.036), LUZC, 0.004)
    P.mas(cajar(p, (-0.10, 0.90, -0.17), (0.15, 0.075, 0.045), 0.03), LATON, 0.02)
    # perchero de rulos: doce clavijas y solo tres puestos
    q = [x - 0.52, y, z - 0.02]
    P.mas(cajar(q, (0, 0.862, 0), (0.185, 0.022, 0.11), 0.015), NOGAL, 0.004)
    P.mas(cajar(q, (0, 1.09, -0.055), (0.170, 0.215, 0.016), 0.012), NOGAL, 0.006)
    for i in range(3):
        for j in range(4):
            c = (-0.108 + 0.108 * i, 0.945 + 0.100 * j)
            w = np.hypot(q[0] - c[0], y - c[1])
            P.mas(np.maximum(w - 0.012, np.abs(q[2] - 0.005) - 0.055), LATON, 0.003)
            if (i, j) in ((0, 0), (2, 1), (1, 3)):
                P.mas(np.maximum(np.maximum(w - 0.044, 0.026 - w), np.abs(q[2] - 0.022) - 0.060), RULR, 0.004)
                P.mas(np.hypot(w - 0.038, q[2] - 0.080) - 0.012, RULR2, 0.003)
    # frascos, pulverizador, cepillo y laca
    P.mas(_disco(p, 0.905, 0.065, 0.055, 0.02, -0.60, 0.06), AVA, 0.006)
    P.mas(esf(p, (-0.60, 1.005, 0.06), 0.036), LATON, 0.006)
    P.mas(cap(p, (-0.44, 0.86, 0.10), (-0.44, 0.985, 0.10), 0.046, 0.030), SECG, 0.006)
    P.mas(tira(p, [(-0.44, 1.02, 0.10), (-0.44, 1.05, 0.10), (-0.37, 1.055, 0.13)], [0.020, 0.024, 0.014]), AVB, 0.006)
    P.mas(elip(p, (0.12, 0.862, 0.14), (0.110, 0.026, 0.044)), MARR, 0.004)
    P.mas(cap(p, (0.02, 0.858, 0.14), (-0.13, 0.856, 0.155), 0.020, 0.015), MARR, 0.01)
    return P


FIG = {'paredv': paredv, 'asientov': asientov, 'avionr': avionr, 'maniquir': maniquir, 'callejr': callejr, 'rulog': rulog, 'secadorg': secadorg, 'cascog': cascog, 'tocadorg': tocadorg}
PARTES = {
    'paredv': {'esc': 0.9, 'cajas': [((-0.03, -0.02, -0.10), (1.63, 2.42, 0.78), 1.1, 64000)]},
    'asientov': {'esc': 1.0, 'cajas': [((-0.68, -0.02, -0.62), (0.68, 1.46, 0.46), 0.9, 60000)]},
    'avionr': {'esc': 2.2, 'cajas': [((-2.90, 0.40, -2.62), (2.85, 2.72, 2.62), 2.0, 90000)]},
    'maniquir': {'esc': 0.9, 'cajas': [((-0.56, -0.02, -0.40), (0.56, 1.66, 0.42), 0.8, 80000)]},
    'callejr': {'esc': 1.9, 'cajas': [((-0.03, -0.02, -0.12), (3.23, 4.24, 0.46), 1.6, 100000)]},
    'rulog': {'esc': 1.0, 'cajas': [((-0.96, -0.02, -0.72), (0.96, 1.42, 0.72), 0.9, 110000)]},
    'secadorg': {'esc': 1.1, 'cajas': [((-0.48, -0.02, -0.58), (0.48, 2.06, 0.60), 1.0, 60000)]},
    'cascog': {'esc': 0.6, 'cajas': [((-0.40, -0.05, -0.42), (0.40, 0.55, 0.42), 0.6, 30000)]},
    'tocadorg': {'esc': 1.0, 'cajas': [((-0.82, -0.02, -0.32), (0.82, 1.94, 0.36), 0.9, 80000)]},
}
TEXTURA = {'paredv': 640, 'asientov': 760, 'avionr': 260, 'maniquir': 900, 'callejr': 420, 'rulog': 760, 'secadorg': 640, 'cascog': 1000, 'tocadorg': 700}
PLANAS = {}
