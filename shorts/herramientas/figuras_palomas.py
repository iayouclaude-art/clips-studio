# Esculturas del vídeo 20 (las palomas del tren bala): el tren y su vagón por dentro, el palomar de la azotea, el palomar secreto disfrazado de
# arbusto, el camión de las jaulas, el premio, la pancarta, el cronómetro, el horizonte de Shanghái, el estrado del juez y el panel de retrasos.
# Las usa esculpir.py.
import numpy as np

from barro import F, Pieza, cajar, cap, elip, esf, motas, perfil, poli2, segm2, smax, smin, ss, tira  # noqa: F401
from figuras_billete import _disco, _losa, _palo  # noqa: F401
from figuras_columpio2 import (AMAR, AZUL, BLANCO, CELESTE, CREMA, CREMAT, CUERO, GOMA, HIERRO, LATON, METAL, NARANJA, NEGRO, NOCHE, NOGAL, ORO, PETROL, ROJO, ROSA, TEAL, VENTL,  # noqa: F401
                               VERDE, VERDECL, _bolos, _letras, _perno, azar, rect, repetible, texto)
from figuras_columpio2 import COLOR as _COLOR

(TRENB, TRENG, TRENA, TRENR, CRISTN, FAROZ, TELAR, TELAS, PLASB, PLASG, LOFTT, LOFTB, TEJAR, TEJAS, HUECO, PAJAZ, MIMB, MIMB2, CHAPV, CHAPV2, TORRA, TORRB, TORRC, VENTI, PERLA, HOJZ, HOJZ2, BILLV) = range(72, 100)
COLOR = {
    **_COLOR,
    TRENB: ('#98a4b8', '#e8eef6', '#ffffff', '#ffffff'), TRENG: ('#343c4c', '#6c788c', '#a8b4c4', '#e0e8f0'), TRENA: ('#04246c', '#0c50d0', '#3c8cff', '#b4dcff'), TRENR: ('#780818', '#d81c30', '#ff5054', '#ffb8b0'),
    CRISTN: ('#04101c', '#0c2c44', '#1c5878', '#8cdcf4'), FAROZ: ('#c89010', '#ffe060', '#fff8c0', '#ffffff'), TELAR: ('#600c2c', '#b41c50', '#e84078', '#ffb0c8'), TELAS: ('#3c0820', '#7c1038', '#b42854', '#ec88a8'),
    PLASB: ('#8c94a0', '#d4dae2', '#f6f9fc', '#ffffff'), PLASG: ('#3c4450', '#707c8c', '#a4b0c0', '#dce4ec'), LOFTT: ('#083c44', '#10808c', '#2cbcc0', '#a8f4ec'), LOFTB: ('#988c7c', '#ece4d4', '#fffaf0', '#ffffff'),
    TEJAR: ('#641408', '#c03818', '#f06838', '#ffc098'), TEJAS: ('#500c04', '#a02c10', '#d85428', '#f8a880'), HUECO: ('#080408', '#181018', '#2c2028', '#544450'), PAJAZ: ('#8c5c08', '#e0a82c', '#ffd860', '#fff6b8'),
    MIMB: ('#5c3008', '#b8742c', '#e8a850', '#ffdc9c'), MIMB2: ('#44220a', '#94561c', '#c88438', '#f0c078'), CHAPV: ('#08401c', '#148040', '#30b868', '#a4f0bc'), CHAPV2: ('#042c14', '#0c5c2c', '#209048', '#80d8a0'),
    TORRA: ('#0c2c5c', '#2060a8', '#4c9ce0', '#c0e8ff'), TORRB: ('#2c1c5c', '#5c48a8', '#9080dc', '#dcd0ff'), TORRC: ('#5c2c1c', '#b86c4c', '#f0a880', '#ffe0c8'), VENTI: ('#c87c04', '#ffc830', '#ffec90', '#ffffff'),
    PERLA: ('#700848', '#d42080', '#ff60b0', '#ffd0ec'), HOJZ: ('#124c10', '#2c9028', '#64cc48', '#ccfca0'), HOJZ2: ('#0c3c10', '#1c701c', '#48a838', '#a0e480'), BILLV: ('#0c4420', '#2c9050', '#70cc88', '#d8ffe0'),
}
HORMZ = PLASG  # la base de los mástiles, de cemento gris
ARRIBA, VETEADO, BARNIZ = {}, {}, {}
BOLD = 'Cabin-Bold'


# ---------------------------------------------------------------- ayudas
def _tinta(P, cond, de, a):
    """cambia el color de una zona que ya está puesta"""
    P.m = np.where((P.m == de) & cond, a, P.m).astype(np.int8)


def _arco(u, v, cx, y0, w, h):
    """puerta de medio punto: distancia en el plano; y0 = suelo, h = alto total"""
    r = w / 2
    q = np.maximum(np.maximum(np.abs(u - cx) - r, v - (y0 + h - r)), y0 - v)
    return np.minimum(q, np.maximum(np.hypot(u - cx, v - (y0 + h - r)) - r, y0 - v))


def _pichon(P, p, c, k=1.0, s=1, m=PLASG, cuello=TEAL):
    """palomita esculpida: cuerpo, pecho, cabeza, pico y ojo; mira a s·x"""
    q = [(p[0] - c[0]) * s / k, (p[1] - c[1]) / k, (p[2] - c[2]) / k]
    d = lambda v: v * k  # noqa: E731
    P.mas(d(elip(q, (0, 0.15, 0), (0.17, 0.125, 0.115))), m, 0.02 * k)
    P.mas(d(cap(q, (-0.10, 0.13, 0), (-0.30, 0.06, 0), 0.075, 0.030)), m, 0.03 * k)
    P.mas(d(cap(q, (0.10, 0.19, 0), (0.13, 0.31, 0), 0.080, 0.058)), cuello, 0.03 * k)
    P.mas(d(esf(q, (0.14, 0.355, 0), 0.074)), m, 0.02 * k)
    P.mas(d(cap(q, (0.20, 0.345, 0), (0.265, 0.325, 0), 0.026, 0.010)), CREMAT, 0.004 * k)
    for zz in (-1, 1):
        P.mas(d(esf(q, (0.172, 0.375, zz * 0.058), 0.026)), BLANCO, 0.0)
        P.mas(d(esf(q, (0.180, 0.377, zz * 0.076), 0.014)), NEGRO, 0.0)
        P.mas(d(elip(q, (-0.04, 0.17, zz * 0.095), (0.15, 0.075, 0.035))), PLASB, 0.01 * k)


# ---------------------------------------------------------------- el tren bala
_XS = [-9.0, 0.0, 0.8, 1.6, 2.5, 3.5, 4.35, 4.95]
_TOP = [3.62, 3.62, 3.52, 3.10, 2.42, 1.82, 1.34, 0.86]
_ANC = [1.64, 1.64, 1.62, 1.54, 1.38, 1.10, 0.74, 0.34]


def _tubo(x, y, z, morro=True):
    """casco del tren: superelipse que se afila hacia el morro"""
    if morro:
        top, w = perfil(x, _XS, _TOP), perfil(x, _XS, _ANC)
    else:
        top, w = 3.62, 1.64
    h, yc = (top - 0.36) / 2, (top + 0.36) / 2
    q = (np.abs(z / w) ** 3.4 + np.abs((y - yc) / h) ** 3.4) ** (1 / 3.4)
    return (q - 1) * np.minimum(w, h) * (0.62 if morro else 0.80)


def _vestir(P, x, y, z, d, x0, x1, morro):
    """franjas, ventanillas, puerta y faldón"""
    cae = 0.42 * ss(0.4, 4.9, x) if morro else 0.0
    _tinta(P, np.abs(y - 1.36 + cae) < 0.155, TRENB, TRENA)
    _tinta(P, np.abs(y - 1.13 + cae) < 0.045, TRENB, TRENR)
    _tinta(P, y < 0.62 - 0.18 * (ss(3.2, 4.9, x) if morro else 0), TRENB, TRENG)
    paso = 1.25
    k = np.round((x + 0.55) / paso)
    cx = k * paso - 0.55
    ok = (cx > x0 + 0.5) & (cx < x1)
    v = rect(x, y, cx, 2.18, 0.86, 0.72, 0.16)
    P.mas(np.where(ok, np.maximum(v - 0.050, np.abs(d) - 0.012), 9.0), TRENG, 0.004)
    P.mas(np.where(ok, np.maximum(v, np.abs(d) - 0.030), 9.0), CRISTN, 0.004)


def trenbala(p):
    """morro del tren bala, blanco con franja azul y roja, ventanas y una sonrisa en el morro; 9.9 m de largo x 3.28 x 3.7, mira a +x"""
    x, y, z = p
    P = Pieza(x.shape)
    d = smax(_tubo(x, y, z), -(x + 4.95), 0.02)
    P.mas(d, TRENB)
    _vestir(P, x, y, z, d, -4.9, -0.9, True)
    # luna del maquinista: una visera oscura con el pilar en medio y sus limpiaparabrisas
    luna = np.maximum(_losa(x, z, y, [(1.02, -1.02), (1.02, 1.02), (2.72, 0.74), (2.86, 0.0), (2.72, -0.74)], 9.0, 0.10), 1.7 - y)
    P.mas(np.maximum(luna - 0.075, np.abs(d) - 0.016) * 0.8, TRENG, 0.004)
    P.mas(np.maximum(luna, np.abs(d) - 0.040) * 0.8, CRISTN, 0.004)
    P.mas(np.maximum(np.maximum(np.abs(z) - 0.035, np.abs(d) - 0.055), np.maximum(1.05 - x, x - 2.80)) * 0.8, TRENB, 0.004)
    for s in (-1, 1):
        P.mas(np.maximum(segm2(x, z, (2.70, s * 0.12), (1.72, s * 0.62)) - 0.020, np.abs(d) - 0.075) * 0.8, NEGRO, 0.004)
        # faros rasgados
        f = np.maximum(np.hypot((x - 3.55 - 0.9 * (np.abs(z) - 0.98)) / 1.0, (np.abs(z) - 0.98) * 0.0 + (y - 1.36 + 0.30 * (x - 3.55)) / 0.42) - 0.40, 0.45 - s * z)
        P.mas(np.maximum(f - 0.075, np.abs(d) - 0.020) * 0.7, TRENG, 0.004)
        P.mas(np.maximum(f, np.abs(d) - 0.045) * 0.7, FAROZ, 0.004)
    # tapa del enganche, y la sonrisa
    P.mas(np.maximum(np.abs(x - 3.98 - 0.10 * (z / 0.8) ** 2) - 0.014, np.abs(d) - 0.016) * 0.8, TRENG, 0.002)
    P.mas(np.maximum(np.maximum(np.abs(y - 0.74 - 0.34 * (z / 0.60) ** 2) - 0.022, np.abs(z) - 0.46), np.maximum(np.abs(d) - 0.022, 4.2 - x)) * 0.8, TRENG, 0.002)
    # puerta del maquinista, con su tirador
    v = rect(x, y, -0.05, 1.66, 0.80, 1.96, 0.12)
    P.mas(np.maximum(np.abs(v) - 0.014, np.abs(d) - 0.018), TRENG, 0.002)
    P.mas(np.maximum(rect(x, y, -0.05, 2.22, 0.42, 0.52, 0.10), np.abs(d) - 0.028), CRISTN, 0.003)
    P.mas(np.maximum(rect(x, y, 0.22, 1.62, 0.05, 0.26, 0.02), np.abs(d) - 0.040), PLASG, 0.003)
    # techo: carenado y nervios; ruedas y bajos
    P.mas(elip(p, (-2.3, 3.60, 0), (1.35, 0.30, 0.62)) * 0.8, TRENB, 0.10)
    P.mas(cajar(p, (-0.6, 0.30, 0), (4.15, 0.16, 1.30), 0.05), NEGRO, 0.03)
    for cx in (-3.9, -2.7, 1.1, 2.2):
        for s in (-1, 1):
            q = np.hypot(x - cx, y - 0.37)
            P.mas(np.maximum(q - 0.365, np.abs(z - s * 1.12) - 0.09), HIERRO, 0.01)
            P.mas(np.maximum(q - 0.16, np.abs(z - s * 1.17) - 0.09), METAL, 0.01)
    return P


@repetible(5.0)
def vagonz(p):
    """tramo de vagón del tren bala, de 5 m, para poner uno detrás de otro"""
    x, y, z = p
    P = Pieza(x.shape)
    d = np.maximum(_tubo(x, y, z, False), np.abs(x - 2.5) - 2.5)
    P.mas(d, TRENB)
    _tinta(P, np.abs(y - 1.36) < 0.155, TRENB, TRENA)
    _tinta(P, np.abs(y - 1.13) < 0.045, TRENB, TRENR)
    _tinta(P, y < 0.62, TRENB, TRENG)
    cx = np.round((x - 0.625) / 1.25) * 1.25 + 0.625
    v = rect(x, y, cx, 2.18, 0.86, 0.72, 0.16)
    P.mas(np.maximum(v - 0.050, np.abs(d) - 0.012), TRENG, 0.004)
    P.mas(np.maximum(v, np.abs(d) - 0.030), CRISTN, 0.004)
    P.mas(np.maximum(np.maximum(np.abs(np.abs(x - 2.5) - 2.5) - 0.020, np.abs(d) - 0.020), 0.0 - y), TRENG, 0.004)
    P.mas(np.maximum(cajar(p, (2.5, 0.28, 0), (2.5, 0.16, 1.30), 0.0), np.abs(x - 2.5) - 2.5), NEGRO, 0.02)
    for c in (0.9, 4.1):
        for s in (-1, 1):
            q = np.hypot(x - c, y - 0.37)
            P.mas(np.maximum(q - 0.365, np.abs(z - s * 1.12) - 0.09), HIERRO, 0.01)
            P.mas(np.maximum(q - 0.16, np.abs(z - s * 1.17) - 0.09), METAL, 0.01)
    return P


def asientoz(p):
    """asiento doble del tren: orejeras, funda blanca en el reposacabezas, ribete y brazos; 1.24 x 1.32 m, mira a +z"""
    x, y, z = p
    P = Pieza(x.shape)
    P.mas(cajar(p, (0, 0.09, -0.05), (0.42, 0.09, 0.20), 0.05), PLASG, 0.02)
    P.mas(cajar(p, (0, 0.24, -0.02), (0.60, 0.06, 0.30), 0.04), PLASG, 0.02)
    for s in (-1, 1):
        cx = s * 0.29
        ax = np.abs(x - cx)
        # asiento abombado, con el frente caído
        P.mas(cajar(p, (cx, 0.395, 0.05), (0.262, 0.095, 0.29), 0.075), TELAR, 0.01)
        P.mas(np.hypot(np.maximum(np.abs(ax - 0.175) - 0.006, 0), np.maximum(np.abs(y - 0.488) - 0.004, 0)) + np.maximum(np.abs(z - 0.05) - 0.24, 0) - 0.012, TELAS, 0.006)
        # respaldo echado hacia atrás, con riñonera y orejeras
        g = 0.17
        q = [x - cx, (y - 0.42) * np.cos(g) - (z + 0.22) * np.sin(g), (z + 0.22) * np.cos(g) + (y - 0.42) * np.sin(g)]
        P.mas(cajar(q, (0, 0.40, -0.035), (0.262, 0.44, 0.070), 0.065), TELAR, 0.02)
        P.mas(elip(q, (0, 0.20, 0.030), (0.18, 0.14, 0.050)), TELAR, 0.03)
        for t in (-1, 1):
            P.mas(cap(q, (t * 0.232, 0.44, 0.050), (t * 0.240, 0.76, 0.095), 0.040, 0.050), TELAR, 0.03)
            P.mas(cap(q, (t * 0.150, 0.06, 0.040), (t * 0.150, 0.52, 0.040), 0.011), TELAS, 0.004)
        # funda del reposacabezas, con ondas abajo
        P.mas(np.maximum(cajar(q, (0, 0.72, -0.030), (0.200, 0.135, 0.088), 0.055), 0.610 + 0.016 * np.cos(q[0] * 62) - q[1]) * 0.9, PLASB, 0.006)
        P.mas(np.maximum(np.maximum(np.abs(q[1] - 0.655) - 0.012, np.abs(q[0]) - 0.17), np.abs(q[2] - 0.058) - 0.010), TRENA, 0.003)
    for cx in (-0.585, 0.0, 0.585):
        P.mas(cajar(p, (cx, 0.655, 0.03), (0.040, 0.030, 0.25), 0.028), PLASG, 0.01)
        P.mas(cap(p, (cx, 0.62, -0.14), (cx, 0.32, -0.12), 0.030), PLASG, 0.02)
        P.mas(cap(p, (cx, 0.62, 0.20), (cx, 0.32, 0.16), 0.024), PLASG, 0.02)
    P.mas(cap(p, (-0.46, 0.10, 0.36), (0.46, 0.10, 0.36), 0.026), METAL, 0.01)
    return P


@repetible(1.6)
def paredz(p):
    """pared del vagón, 1.6 m de módulo x 2.7: ventana (agujero) con marco, persiana a medio bajar, repisa, perchero y portaequipajes"""
    x, y, z = p
    P = Pieza(x.shape)
    u = x - 0.8
    P.mas(np.maximum(np.maximum(np.abs(y - 1.35) - 1.35, np.abs(z + 0.04) - 0.04), np.abs(u) - 0.806), PLASB)
    # panel de abajo tapizado, con su moldura y su rejilla de la calefacción
    P.mas(np.maximum(np.maximum(np.abs(y - 0.36) - 0.27, np.abs(z - 0.010) - 0.022), np.abs(u) - 0.806), TRENA, 0.004)
    for yy in (0.655, 0.085):
        P.mas(np.maximum(np.hypot(y - yy, z - 0.015) - 0.032, np.abs(u) - 0.806), PLASG, 0.004)
    q = np.abs(((u / 0.052 + 0.5) % 1) - 0.5) * 0.052
    P.mas(np.maximum(np.maximum(q - 0.014, np.abs(y - 0.24) - 0.085), np.maximum(np.abs(u) - 0.55, np.abs(z - 0.036) - 0.010)) * 0.9, PLASG, 0.002)
    # marco y agujero de la ventana
    v = rect(u, y, 0, 1.36, 1.24, 0.92, 0.19)
    P.mas(np.maximum(np.abs(v - 0.035) - 0.060, np.abs(z - 0.010) - 0.045) * 0.95, PLASG, 0.012)
    P.mas(np.hypot(v - 0.035, z - 0.058) - 0.016, PLASB, 0.004)
    P.menos(np.maximum(v + 0.022, np.abs(z) - 0.30), 0.012)
    # persiana recogida arriba, con su tirador
    pl = 0.010 * np.cos(y * 150)
    P.mas(np.maximum(np.maximum(v - 0.016, 1.60 - y), np.abs(z - 0.006 - pl) - 0.010) * 0.7, CREMA, 0.003)
    P.mas(np.maximum(np.hypot(y - 1.60, z - 0.012) - 0.020, np.abs(u) - 0.585), PLASG, 0.003)
    P.mas(cap(p, (0.8, 1.60, 0.030), (0.8, 1.560, 0.030), 0.0075), PLASG, 0.002)
    P.mas(np.hypot(np.hypot(u, y - 1.520) - 0.036, z - 0.030) - 0.0115, LATON, 0.002)
    # junquillo que tapa la junta con el módulo de al lado
    P.mas(np.maximum(np.hypot(np.abs(u) - 0.8, z + 0.004) - 0.020, np.abs(y - 1.315) - 0.655), PLASG, 0.004)
    # repisa bajo la ventana
    P.mas(cajar(p, (0.8, 0.835, 0.06), (0.60, 0.018, 0.075), 0.014), PLASG, 0.006)
    # número de asiento y percha
    P.mas(cajar(p, (0.12, 1.92, 0.012), (0.075, 0.048, 0.016), 0.012), TRENA, 0.003)
    P.mas(np.maximum(texto(x, y, '7A', 0.12, 1.92, 0.052, BOLD), np.abs(z - 0.030) - 0.008), PLASB, 0.001)
    P.mas(tira(p, [(1.49, 1.60, 0.0), (1.49, 1.57, 0.050), (1.49, 1.60, 0.075)], [0.012, 0.012, 0.015]), METAL, 0.006)
    # portaequipajes: escuadras, balda de cristal con canto de metal y una luz larga debajo
    P.mas(np.maximum(cajar(p, (0.8, 2.14, 0.22), (0.9, 0.012, 0.22), 0.008), np.abs(u) - 0.806), CELESTE, 0.004)
    P.mas(np.maximum(np.hypot(y - 2.15, z - 0.445) - 0.024, np.abs(u) - 0.806), METAL, 0.004)
    P.mas(np.maximum(np.hypot(y - 2.085, z - 0.055) - 0.032, np.abs(u) - 0.806), VENTI, 0.003)
    P.mas(np.maximum(_losa(z, y, u, [(0.0, 1.98), (0.03, 1.98), (0.43, 2.12), (0.43, 2.16), (0.0, 2.16)], 0.024, 0.008), -9.0), PLASG, 0.004)
    P.mas(np.maximum(np.hypot(y - 2.62, z - 0.03) - 0.055, np.abs(u) - 0.806), PLASG, 0.02)
    return P


# ---------------------------------------------------------------- los palomares
def palomarz(p):
    """palomar de azotea: casita de tablas turquesa sobre patas, tejado de tejas, cuatro puertas en arco con su número y una veleta de paloma; 3.1 x 3.9 m, mira a +z"""
    x, y, z = p
    P = Pieza(x.shape)
    ax = np.abs(x)
    # patas con jabalcones
    for sx in (-1, 1):
        for sz in (-1, 1):
            P.mas(cajar(p, (sx * 1.12, 0.32, sz * 0.52), (0.065, 0.32, 0.065), 0.02), NOGAL, 0.004)
        P.mas(_palo(p, (sx * 1.12, 0.22, 0.52), (sx * 0.72, 0.62, 0.52), 0.036), NOGAL, 0.004)
    P.mas(cajar(p, (0, 0.665, 0), (1.32, 0.050, 0.72), 0.02), NOGAL, 0.01)
    # caja de tablas
    q = np.abs(((x / 0.176 + 0.5) % 1) - 0.5) * 0.176
    caja = cajar(p, (0, 1.42, 0), (1.22, 0.75, 0.60), 0.02) + 0.010 * (1 - ss(0.0, 0.012, 0.088 - q))
    P.mas(caja, LOFTT, 0.004)
    for sx in (-1, 1):
        for sz in (-1, 1):
            P.mas(cajar(p, (sx * 1.21, 1.42, sz * 0.59), (0.060, 0.75, 0.050), 0.014), LOFTB, 0.004)
    # las cuatro puertas en arco, con marco blanco, hueco negro, paja y número
    for j in range(4):
        cx = -0.84 + 0.56 * j
        a = _arco(x, y, cx, 0.98, 0.36, 0.50)
        P.mas(np.maximum(a - 0.055, np.abs(z - 0.625) - 0.035) * 0.95, LOFTB, 0.006)
        P.menos(np.maximum(a, np.abs(z - 0.55) - 0.20), 0.008, HUECO)
        P.mas(elip(p, (cx, 0.985, 0.55), (0.165, 0.055, 0.11)) + 0.008 * np.sin(x * 90 + 30 * y), PAJAZ, 0.006)
        P.mas(np.maximum(np.hypot(x - cx, y - 1.665) - 0.098, np.abs(z - 0.630) - 0.022), ORO, 0.006)
        P.mas(np.maximum(texto(x, y, str(j + 1), cx, 1.665, 0.105, BOLD), np.abs(z - 0.655) - 0.012), NOCHE, 0.002)
    # tabla de aterrizaje con sus ménsulas
    P.mas(cajar(p, (0, 0.915, 0.84), (1.16, 0.028, 0.24), 0.016), MIMB, 0.004)
    P.mas(np.maximum(np.abs(((x / 0.29 + 0.5) % 1) - 0.5) * 0.29 - 0.006, np.maximum(np.maximum(np.abs(y - 0.944) - 0.010, np.abs(z - 0.84) - 0.24), ax - 1.16)), MIMB2, 0.002)
    for sx in (-0.95, 0.0, 0.95):
        P.mas(_palo(p, (sx, 0.90, 1.00), (sx, 0.70, 0.66), 0.030), NOGAL, 0.004)
    # letrero
    P.mas(cajar(p, (0, 1.94, 0.655), (0.98, 0.135, 0.035), 0.03), NOGAL, 0.006)
    P.mas(cajar(p, (0, 1.94, 0.675), (0.945, 0.100, 0.026), 0.02), CREMA, 0.004)
    P.mas(np.maximum(texto(x, y, 'HOME SWEET HOME', 0, 1.94, 0.115, BOLD), np.abs(z - 0.702) - 0.013), ROJO, 0.002)
    # tejado a dos aguas con tejas en hileras
    for s in (-1, 1):
        a = np.arctan2(0.74, 0.98)
        u = s * z * np.cos(a) - (y - 2.98) * np.sin(a)
        v = s * z * np.sin(a) + (y - 2.98) * np.cos(a)
        paso = 0.155
        f = np.floor(u / paso)
        t = u / paso - f
        c = np.abs((((x + 0.5 * paso * (f % 2)) / paso) % 1) - 0.5) * 2
        t_ = (np.maximum(np.maximum(np.abs(v - 0.030 * t - 0.014 * (1 - c * c)) - 0.045, np.abs(u - 0.615) - 0.625), ax - 1.46)) * 0.70
        P.mas(t_, TEJAR, 0.004)
        _tinta(P, (np.abs(t_) < 0.02) & (azar(f, np.floor((x + 0.5 * paso * (f % 2)) / paso), s) > 0.66), TEJAR, TEJAS)
        # tabla del borde, con ondas
        P.mas(np.maximum(np.maximum(np.abs(v + 0.075 + 0.020 * np.cos(u * 38)) - 0.060, np.abs(u - 0.60) - 0.62), np.abs(ax - 1.45) - 0.026) * 0.8, LOFTB, 0.004)
    P.mas(np.maximum(np.abs(z) * 0.80 + (y - 2.98) * 0.98 - 0.02, np.maximum(2.12 - y, ax - 1.20)) * 0.75, LOFTT, 0.01)
    P.mas(np.maximum(np.hypot(z, y - 3.00) - 0.075, ax - 1.48), TEJAS, 0.01)
    _bolos(P, p, -1.40, 1.40, 3.06, 0.0, 0.040, 11, TEJAR, 0.01)
    # ventana redonda del desván, por los dos lados
    for s in (-1, 1):
        w = np.hypot(y - 2.45, z)
        P.mas(np.maximum(np.abs(w - 0.18) - 0.035, np.abs(x - s * 1.215) - 0.035), LOFTB, 0.006)
        P.mas(np.maximum(w - 0.16, np.abs(x - s * 1.205) - 0.020), VENTI, 0.004)
    # veleta: paloma dorada con flecha
    P.mas(cap(p, (0, 3.0, 0), (0, 3.62, 0), 0.022), METAL, 0.01)
    P.mas(cap(p, (-0.36, 3.42, 0), (0.36, 3.42, 0), 0.016), ORO, 0.01)
    P.mas(np.maximum(poli2(x, y, [(0.34, 3.34), (0.52, 3.42), (0.34, 3.50)]), np.abs(z) - 0.020), ORO, 0.006)
    P.mas(np.maximum(poli2(x, y, [(-0.36, 3.42), (-0.50, 3.34), (-0.44, 3.42), (-0.50, 3.50)]), np.abs(z) - 0.020), ORO, 0.006)
    _pichon(P, p, (0, 3.60, 0), 0.92, 1, ORO, ORO)
    return P


def arbustoz(p):
    """el palomar secreto: un arbusto con cuatro huecos redondos, mal disimulado, y un cartel que dice que no es un palomar; 2.9 x 2.5 m, mira a +z"""
    x, y, z = p
    P = Pieza(x.shape)
    n = 150
    j = np.arange(n)
    t, a = np.arccos(1 - 1.02 * (j + 0.5) / n), j * 2.39996
    c = np.stack([1.22 * np.sin(t) * np.cos(a), 0.42 + 1.62 * np.cos(t), 0.74 * np.sin(t) * np.sin(a)], 1).astype(F)
    P.mas(elip(p, (0, 0.42, 0), (1.17, 1.55, 0.70)), HOJZ2)
    hoj = 0.030 * np.sin(x * 23 + 4 * np.sin(y * 9)) * np.sin(y * 25 + 3 * np.sin(z * 11)) * np.sin(z * 24 + x * 6)
    P.mas((motas(p, c, (0.20 + 0.08 * azar(j, 3.0)).astype(F), 0.05) + hoj) * 0.8, HOJZ, 0.03)
    _tinta(P, azar(np.floor(x / 0.21), np.floor(y / 0.19), np.floor(z / 0.21)) > 0.62, HOJZ, HOJZ2)
    # florecitas de plástico, demasiado perfectas
    for k in range(9):
        an, h = -2.6 + 0.62 * k, 0.55 + 1.15 * azar(k, 2.0)
        r = np.sqrt(max(0.05, 1 - ((h - 0.42) / 1.62) ** 2))
        cx, cz = 1.28 * r * np.cos(an) * 0.98, 0.86 * r * np.abs(np.sin(an)) + 0.02
        for e in range(5):
            b = e / 5 * 2 * np.pi
            P.mas(elip(p, (cx + 0.072 * np.cos(b), h + 0.072 * np.sin(b), cz), (0.052, 0.052, 0.035)), ROSA if k % 2 else BLANCO, 0.004)
        P.mas(esf(p, (cx, h, cz + 0.02), 0.042), AMAR, 0.003)
    # cuatro huecos con aro de madera, paja y percha
    for k, (cx, cy) in enumerate(((-0.62, 0.62), (0.02, 0.58), (0.66, 0.62), (0.02, 1.30))):
        w = np.hypot(x - cx, y - cy)
        zf = 0.80 if k < 3 else 0.72
        P.mas(np.maximum(w - 0.262, np.abs(z - zf + 0.12) - 0.14), MIMB, 0.012)
        P.menos(np.maximum(w - 0.190, np.abs(z - zf) - 0.22), 0.010, HUECO)
        P.mas(elip(p, (cx, cy - 0.17, zf - 0.02), (0.15, 0.050, 0.10)) + 0.008 * np.sin(x * 90 + 30 * y), PAJAZ, 0.006)
        P.mas(cap(p, (cx, cy - 0.235, zf - 0.05), (cx, cy - 0.235, zf + 0.15), 0.022), MIMB2, 0.006)
    # cartel clavado en una estaca
    P.mas(_palo(p, (1.12, 0.0, 1.00), (1.12, 1.22, 1.00), 0.036), NOGAL, 0.004)
    q = [x - 1.12, y - 1.18, z - 1.06]
    g = 0.09
    q = [q[0] * np.cos(g) + q[1] * np.sin(g), q[1] * np.cos(g) - q[0] * np.sin(g), q[2]]
    P.mas(cajar(q, (0, 0, 0), (0.44, 0.27, 0.030), 0.02), NOGAL, 0.006)
    P.mas(cajar(q, (0, 0, 0.020), (0.405, 0.235, 0.026), 0.015), CREMA, 0.004)
    for tx, cy, al in (('NOT A', 0.125, 0.110), ('PIGEON', -0.010, 0.110), ('HOUSE', -0.145, 0.110)):
        P.mas(np.maximum(texto(q[0], q[1], tx, 0, cy, al, BOLD), np.abs(q[2] - 0.048) - 0.013), ROJO, 0.002)
    return P


# ---------------------------------------------------------------- el camión de las jaulas
_JX, _JY = [-1.72 + 0.86 * k for k in range(5)], [1.20 + 0.70 * k for k in range(3)]


def camionz(p):
    """camión con la caja hecha de jaulas abiertas (paja y palomas asomadas); las rejas van aparte (rejaz); 6.3 x 3.5 x 1.9 m, la cabina mira a +x"""
    x, y, z = p
    P = Pieza(x.shape)
    az = np.abs(z)
    # bastidor
    P.mas(cajar(p, (0.05, 0.62, 0), (2.95, 0.10, 0.62), 0.03), HIERRO, 0.01)
    # caja: marco de mimbre y madera, con 15 huecos por cada lado
    caja = cajar(p, (0, 1.92, 0), (2.22, 1.13, 0.86), 0.03)
    P.mas(caja, MIMB)
    q = np.abs(((y / 0.115 + 0.5) % 1) - 0.5) * 0.115
    _tinta(P, q < 0.010, MIMB, MIMB2)
    for iy, cy in enumerate(_JY):
        for ix, cx in enumerate(_JX):
            v = rect(x, y, cx, cy, 0.74, 0.585, 0.05)
            P.menos(np.maximum(v, np.abs(az - 0.80) - 0.42), 0.010, HUECO)
            P.mas(np.maximum(np.maximum(v, y - cy + 0.215 - 0.018 * np.sin(x * 60 + 9 * ix)), np.abs(az - 0.62) - 0.20) * 0.8, PAJAZ, 0.006)
            r = azar(ix, iy)
            if (ix * 2 + iy) % 3:
                _pichon(P, p, (cx + 0.06 * (r - 0.5), cy - 0.235, 0.62), 1.06, 1 if r > 0.45 else -1, (PLASG, PLASB, MIMB)[(ix + iy) % 3], (TEAL, PERLA, TORRB)[(ix + 2 * iy) % 3])
    for yy in (0.80, 3.05):
        P.mas(cajar(p, (0, yy, 0), (2.27, 0.055, 0.91), 0.02), CHAPV, 0.006)
    for sx in (-1, 1):
        for sz in (-1, 1):
            P.mas(cajar(p, (sx * 2.22, 1.92, sz * 0.86), (0.055, 1.14, 0.055), 0.02), CHAPV, 0.006)
    P.mas(cajar(p, (0, 3.18, 0), (2.10, 0.075, 0.70), 0.06), CREMAT, 0.02)
    # cabina chata y redonda
    k = np.clip((y - 1.60) / 0.95, 0, 1)
    cab = np.maximum(np.maximum(np.abs(x - 2.78 + 0.05 * k) - 0.46 + 0.07 * k, az - 0.84 + 0.08 * k), np.abs(y - 1.62) - 0.96)
    P.mas(smax(cab, np.sqrt((np.maximum(y - 2.10, 0)) ** 2 + np.maximum(np.abs(x - 2.75) - 0.16, 0) ** 2) - 0.46, 0.08) * 0.85, CHAPV, 0.03)
    _tinta(P, (np.abs(y - 1.42) < 0.10) & (x > 2.28), CHAPV, CREMAT)
    P.mas(np.maximum(rect(z, y, 0, 2.05, 1.26, 0.60, 0.12), np.abs(x - 3.225 + 0.12 * k) - 0.034) * 0.9, CRISTN, 0.01)
    for s in (-1, 1):  # limpiaparabrisas
        P.mas(cap(p, (3.272, 1.76, s * 0.42), (3.235, 2.16, s * 0.12), 0.014), NEGRO, 0.004)
    P.mas(np.maximum(rect(x, y, 2.80, 2.05, 0.50, 0.56, 0.10), np.abs(az - 0.84 + 0.08 * k) - 0.030) * 0.9, CRISTN, 0.01)
    P.mas(np.maximum(np.abs(rect(x, y, 2.78, 1.62, 0.72, 1.56, 0.08)) - 0.010, np.abs(az - 0.84 + 0.08 * k) - 0.012), CHAPV2, 0.002)
    for s in (-1, 1):
        P.mas(elip(p, (3.25, 1.10, s * 0.58), (0.06, 0.13, 0.13)), FAROZ, 0.01)
        P.mas(np.hypot(np.hypot(y - 1.10, z - s * 0.58) - 0.135, x - 3.23) - 0.026, METAL, 0.004)
        P.mas(cap(p, (3.05, 1.95, s * 0.80), (3.10, 2.05, s * 1.02), 0.020), NEGRO, 0.006)
        P.mas(cajar(p, (3.10, 2.10, s * 1.05), (0.035, 0.15, 0.085), 0.03), NEGRO, 0.006)
    for j in range(7):
        P.mas(cap(p, (3.245, 1.02 + 0.062 * j, -0.34), (3.245, 1.02 + 0.062 * j, 0.34), 0.017), METAL, 0.004)
    P.mas(cajar(p, (3.27, 0.70, 0), (0.09, 0.11, 0.88), 0.05), METAL, 0.01)
    # ruedas
    for cx in (-1.55, 2.55):
        for s in (-1, 1):
            q = np.hypot(x - cx, y - 0.46)
            P.mas(np.maximum(q - 0.455, np.abs(z - s * 0.76) - 0.16) + 0.012 * (np.abs(np.sin(np.arctan2(y - 0.46, x - cx) * 14)) < 0.35) * (q > 0.42), GOMA, 0.03)
            P.mas(np.maximum(q - 0.25, np.abs(z - s * 0.80) - 0.135), CREMAT, 0.01)
            P.mas(np.maximum(q - 0.09, np.abs(z - s * 0.80) - 0.165), METAL, 0.01)
    return P


def rejaz(p):
    """las rejas de las quince jaulas de un lado, en una sola pieza que se levanta de golpe; 4.4 x 2.1 m, bisagra arriba (y = 0)"""
    x, y, z = p
    P = Pieza(x.shape)
    y = y + 3.02
    p = (x, y, z)
    b = np.hypot((((x / 0.107 + 0.5) % 1) - 0.5) * 0.107, z) - 0.013
    P.mas(np.maximum(b, np.maximum(np.abs(x) - 2.12, np.abs(y - 1.90) - 1.03)), METAL)
    for yy in (0.88, 1.55, 2.25, 2.95):
        P.mas(cap(p, (-2.15, yy, 0.0), (2.15, yy, 0.0), 0.028), LATON, 0.004)
    for cx in (-2.15, -1.29, -0.43, 0.43, 1.29, 2.15):
        P.mas(cap(p, (cx, 0.88, 0), (cx, 2.95, 0), 0.028), LATON, 0.004)
    return P


# ---------------------------------------------------------------- el premio y la carrera
def _fajo(P, p, c, giro, k=1.0, s=1.0):
    """fajo de billetes con su faja"""
    a, b = np.cos(giro), np.sin(giro)
    u, v, w = p[0] - c[0], p[1] - c[1], p[2] - c[2]
    q = [(u * a + w * b) / k, v / k, (w * a - u * b) / k]
    d = cajar(q, (0, 0.045, 0), (0.17, 0.045, 0.078), 0.006) + 0.0022 * (np.sin(q[1] * 420) * (np.abs(q[2]) > 0.070))
    P.mas(d * k * 0.9, BILLV, 0.002)
    P.mas(cajar(q, (0, 0.045, 0), (0.030, 0.049, 0.082), 0.004) * k, CREMAT, 0.001)
    P.mas(np.maximum(np.hypot(q[0] - 0.095, q[2]) - 0.034, np.abs(q[1] - 0.090) - 0.006) * k, VERDECL, 0.001)


def montonz(p):
    """montaña de fajos de billetes y monedas de oro; 1.9 x 1.25 m"""
    x, y, z = p
    P = Pieza(x.shape)
    r = np.hypot(x, z)
    # la falda es de monedas: tejas redondas solapadas por filas, no un cono liso
    alt = 0.98 * (1 - ss(0.0, 0.92, r))
    fila = np.floor(r / 0.085)
    paso = 0.115 / np.maximum(r, 0.05)
    th = np.arctan2(z, x) + 0.5 * paso * (fila % 2)
    u = (np.mod(th / paso + 0.5, 1.0) - 0.5) * 0.115
    w = r - (fila + 0.5) * 0.085
    disco = np.hypot(u, w)
    P.mas(np.maximum((y - alt - 0.016 * (disco < 0.050) - 0.010 * ((disco > 0.038) & (disco < 0.050)) - 0.10 * w) * 0.55, np.maximum(-y, (r - 0.94 - 0.012 * np.sin(th * 38)) * 0.8)), ORO)
    n = 0
    for h, m, rr in ((0.00, 15, 0.80), (0.12, 13, 0.70), (0.25, 12, 0.60), (0.38, 10, 0.50), (0.51, 8, 0.40), (0.64, 7, 0.30), (0.77, 5, 0.20), (0.90, 2, 0.07)):
        for j in range(m):
            a = j / m * 2 * np.pi + h * 7
            _fajo(P, p, (rr * np.cos(a), h + 0.03 * azar(n, 1.0), rr * np.sin(a)), a + np.pi / 2 + 0.9 * (azar(n, 2.0) - 0.5), 1.08)
            n += 1
    for j in range(46):
        a, q = j * 2.39996, 0.90 * np.sqrt(azar(j, 3.0))
        h = 0.98 * (1 - ss(0.0, 0.92, np.float32(q))) + 0.05
        i, t = azar(j, 4.0) * 1.1 - 0.55, azar(j, 5.0) * 1.1 - 0.55
        u, v, w = x - q * np.cos(a), y - h, z - q * np.sin(a)
        v2 = v + i * u + t * w
        k = 1 / np.sqrt(1 + i * i + t * t)
        rad = np.sqrt(np.maximum(u * u + v * v + w * w - (v2 * k) ** 2, 0))
        P.mas(np.maximum(rad - 0.072, np.abs(v2 * k) - 0.012), LATON, 0.002)
        P.mas(np.maximum(np.abs(rad - 0.060) - 0.008, np.abs(v2 * k) - 0.017), ORO, 0.001)
    return P


def copaz(p):
    """copa del ganador, con dos asas y una paloma dorada encima; 0.62 x 1.12 m"""
    x, y, z = p
    P = Pieza(x.shape)
    r = np.hypot(x, z)
    P.mas(cajar(p, (0, 0.09, 0), (0.19, 0.09, 0.19), 0.02), NOGAL, 0.004)
    P.mas(cajar(p, (0, 0.09, 0.185), (0.13, 0.050, 0.012), 0.01), ORO, 0.003)
    P.mas(np.maximum(texto(x, y, '1st', 0, 0.09, 0.070, BOLD), np.abs(z - 0.200) - 0.008), NOCHE, 0.001)
    rr = perfil(y, [0.17, 0.21, 0.26, 0.34, 0.40, 0.46, 0.58, 0.74, 0.80], [0.150, 0.140, 0.060, 0.045, 0.075, 0.150, 0.215, 0.245, 0.262])
    P.mas(np.maximum(np.maximum(r - rr + 0.007 * np.maximum(0, np.cos(np.arctan2(z, x) * 12)) * ss(0.44, 0.5, y) * (1 - ss(0.60, 0.68, y)), np.abs(y - 0.49) - 0.32) * 0.75, -np.maximum(r - rr + 0.028, 0.62 - y)), ORO, 0.006)
    P.mas(np.hypot(r - 0.258, y - 0.805) - 0.020, LATON, 0.004)
    P.mas(np.hypot(r - 0.068, y - 0.40) - 0.024, LATON, 0.006)
    for s in (-1, 1):
        P.mas(tira(p, [(s * 0.235, 0.74, 0), (s * 0.36, 0.76, 0), (s * 0.38, 0.62, 0), (s * 0.29, 0.51, 0), (s * 0.17, 0.48, 0)], [0.020, 0.026, 0.026, 0.024, 0.018], 0.03), ORO, 0.01)
    P.mas(np.maximum(r - 0.235, np.abs(y - 0.775) - 0.012), LATON, 0.004)
    P.mas(_disco(p, 0.80, 0.020, 0.09, 0.015), ORO, 0.01)
    _pichon(P, p, (0, 0.795, 0), 0.82, 1, ORO, LATON)
    return P


def cronoz(p):
    """cronómetro gigante de la carrera, en su pie; 1.10 x 1.75 m, mira a +z (las agujas van aparte)"""
    x, y, z = p
    P = Pieza(x.shape)
    u, v = x, y - 1.02
    r, a = np.hypot(u, v), np.arctan2(u, v)
    P.mas(cajar(p, (0, 0.05, 0), (0.36, 0.05, 0.22), 0.03), NOGAL, 0.004)
    P.mas(cajar(p, (0, 0.28, 0), (0.10, 0.22, 0.08), 0.03), NOGAL, 0.02)
    P.mas(np.hypot(np.maximum(r - 0.47, 0), np.maximum(np.abs(z) - 0.075, 0)) - 0.045, ORO, 0.01)
    P.mas(np.maximum(r - 0.435, np.abs(z - 0.118) - 0.012), CREMAT, 0.003)
    P.mas(np.hypot(r - 0.462, z - 0.118) - 0.030, LATON, 0.004)
    k = np.abs(((a / (2 * np.pi) * 60 + 0.5) % 1) - 0.5) * 2 * np.pi * r / 60
    P.mas(np.maximum(np.maximum(k - 0.005, np.abs(r - 0.395) - 0.018), np.abs(z - 0.132) - 0.008), NOCHE, 0.001)
    k = np.abs(((a / (2 * np.pi) * 12 + 0.5) % 1) - 0.5) * 2 * np.pi * r / 12
    P.mas(np.maximum(np.maximum(k - 0.013, np.abs(r - 0.375) - 0.040), np.abs(z - 0.133) - 0.010), ROJO, 0.001)
    for t, an in (('60', 0.0), ('15', np.pi / 2), ('30', np.pi), ('45', -np.pi / 2)):
        P.mas(np.maximum(texto(u, v, t, 0.265 * np.sin(an), 0.265 * np.cos(an), 0.095, BOLD), np.abs(z - 0.133) - 0.010), NOCHE, 0.001)
    P.mas(cap(p, (0, 1.52, 0), (0, 1.62, 0), 0.052), ORO, 0.01)
    P.mas(_disco((x, y, z), 1.665, 0.040, 0.105, 0.02), LATON, 0.006)
    for s in (-1, 1):
        q = [x * np.cos(s * 0.62) - v * np.sin(s * 0.62), v * np.cos(0.62) + x * np.sin(s * 0.62) * 1.0, z]
        P.mas(cajar(q, (0, 0.575, 0), (0.045, 0.045, 0.045), 0.02), LATON, 0.01)
    return P


def pancz(p):
    """pancarta de la carrera entre dos mástiles, con banderines; 5.2 x 3.5 m, mira a +z"""
    x, y, z = p
    P = Pieza(x.shape)
    for s in (-1, 1):
        P.mas(cap(p, (s * 2.40, 0, 0), (s * 2.40, 3.35, 0), 0.050), LOFTB, 0.01)
        q = np.abs(((y / 0.42 + 0.35 * np.arctan2(z, (x - s * 2.40)) / np.pi) % 1) - 0.5)
        _tinta(P, (np.abs(x - s * 2.40) < 0.09) & (q < 0.25), LOFTB, ROJO)
        P.mas(esf(p, (s * 2.40, 3.42, 0), 0.085), ORO, 0.01)
        P.mas(cajar(p, (s * 2.40, 0.06, 0), (0.22, 0.06, 0.22), 0.03), HORMZ, 0.01)
    on = 0.050 * np.sin(x * 2.1 + 0.6) + 0.020 * np.sin(x * 5.3 + y * 2)
    cae = 0.10 * (1 - (x / 2.3) ** 2)
    v = rect(x, y + cae, 0, 2.72, 4.50, 0.86, 0.04)
    P.mas(np.maximum(v, np.abs(z - on) - 0.020) * 0.85, TRENA, 0.004)
    P.mas(np.maximum(np.maximum(v, -(v + 0.055)), np.abs(z - on) - 0.030) * 0.85, AMAR, 0.003)
    P.mas(np.maximum(texto(x, y + cae, 'PIGEON RACE', 0, 2.72, 0.44, BOLD), np.abs(z - on - 0.026) - 0.016) * 0.85, BLANCO, 0.002)
    # banderines debajo
    for j in range(13):
        cx = -2.10 + 0.35 * j
        yy = 2.05 - 0.26 * (1 - (cx / 2.3) ** 2)
        P.mas(np.maximum(poli2(x, y, [(cx - 0.13, yy), (cx + 0.13, yy), (cx, yy - 0.27)]), np.abs(z - 0.02 * np.sin(j * 1.7)) - 0.014) * 0.9, (ROJO, AMAR, VERDECL, PERLA, CELESTE)[j % 5], 0.003)
    P.mas(tira(p, [(2.30 * np.cos(t), 2.05 - 0.26 * np.sin(t) ** 2, 0) for t in np.linspace(0, np.pi, 14)], [0.012] * 14), CREMAT, 0.004)
    return P


def ventiz(p):
    """ventilador pequeño de mesa, mira a +x; 0.36 x 0.52 m (las aspas van aparte: aspasz)"""
    x, y, z = p
    P = Pieza(x.shape)
    P.mas(elip(p, (0, 0.02, 0), (0.15, 0.045, 0.15)), TELAR, 0.01)
    P.mas(cap(p, (0, 0.03, 0), (0, 0.20, 0), 0.024), PLASB, 0.02)
    P.mas(elip(p, (-0.05, 0.33, 0), (0.085, 0.062, 0.062)), TELAR, 0.02)
    r = np.hypot(y - 0.33, z)
    a = np.arctan2(z, y - 0.33)
    for xx in (0.015, 0.095):
        P.mas(np.hypot(r - 0.170, x - xx) - 0.0095, PLASB, 0.003)
    k = np.abs(((a / (2 * np.pi) * 22 + 0.5) % 1) - 0.5) * 2 * np.pi * r / 22
    arco = x - 0.115 + 0.35 * r * r
    P.mas(np.maximum(np.hypot(k, arco) - 0.0045, r - 0.172), PLASB, 0.002)
    P.mas(np.hypot(r - 0.095, x - 0.112) - 0.0050, PLASB, 0.002)
    P.mas(np.maximum(r - 0.034, np.abs(x - 0.114) - 0.010), TELAR, 0.004)
    return P


# ---------------------------------------------------------------- la ciudad
def torresz(p):
    """grupo de rascacielos de dibujo con ventanas encendidas; maqueta de 6 x 5.4 x 1.8 m (se agranda), mira a +z"""
    x, y, z = p
    P = Pieza(x.shape)
    T = [(-2.55, 0.42, 2.6, TORRC, 0), (-1.75, 0.40, 4.2, TORRA, 1), (-0.90, 0.40, 3.1, TORRB, 2), (-0.05, 0.44, 5.0, TORRA, 3), (0.90, 0.42, 3.6, TORRC, 1), (1.72, 0.36, 4.4, TORRB, 4), (2.50, 0.42, 2.9, TORRA, 2)]
    for k, (cx, w, h, m, tipo) in enumerate(T):
        cz = -0.30 + 0.45 * (k % 2)
        t = np.clip(y / h, 0, 1)
        ww = w * (1 - (0.0, 0.10, 0.0, 0.34, 0.22)[tipo] * t)
        giro = 0.55 * t if tipo == 3 else 0.0
        u, v = (x - cx) * np.cos(giro) + (z - cz) * np.sin(giro), (z - cz) * np.cos(giro) - (x - cx) * np.sin(giro)
        d = np.maximum(np.hypot(np.maximum(np.abs(u) - ww + 0.05, 0), np.maximum(np.abs(v) - ww * 0.9 + 0.05, 0)) - 0.05, np.maximum(y - h, -y))
        P.mas(d * 0.85, m, 0.004)
        # ventanas encendidas, unas sí y otras no
        pi, pj = 0.150, 0.170
        for q1, q2, lado in ((u, v, 0), (v, u, 1)):
            i, j = np.floor(q1 / pi + 0.5), np.floor(y / pj)
            e = np.maximum(np.abs(q1 - i * pi) - 0.045, np.abs(y - (j + 0.5) * pj) - 0.055)
            on = (azar(i + 7 * k, j, lado) > 0.42) & (np.abs(i * pi) < ww - 0.08) & (y < h - 0.10)
            P.mas(np.where(on, np.maximum(e, np.abs(np.abs(q2) - ww * (0.9 if lado == 0 else 1.0)) - 0.012) * 0.8, 9.0), VENTI, 0.002)
        P.mas(cajar(p, (cx, h + 0.02, cz), (ww_top(w, tipo) + 0.03, 0.035, (ww_top(w, tipo) + 0.03) * 0.92), 0.02), LOFTB, 0.004)
        if tipo in (1, 3):
            P.mas(cap(p, (cx, h, cz), (cx, h + 0.42, cz), 0.028, 0.008), METAL, 0.01)
            P.mas(esf(p, (cx, h + 0.44, cz), 0.030), ROJO, 0.003)
        elif tipo == 4:
            P.mas(np.maximum(cajar(p, (cx, h + 0.30, cz), (0.24, 0.30, 0.10), 0.02), -cajar(p, (cx, h + 0.36, cz), (0.14, 0.14, 0.3), 0.02)), m, 0.01)
        elif tipo == 2:
            P.mas(np.maximum(np.hypot(x - cx, z - cz) - 0.24 * np.clip(1 - (y - h) / 0.55, 0, 1), np.abs(y - h - 0.27) - 0.27) * 0.8, TEJAR, 0.006)
    return P


def ww_top(w, tipo):
    """medio ancho de la azotea de cada tipo de torre"""
    return w * (1 - (0.0, 0.10, 0.0, 0.34, 0.22)[tipo])


def perlaz(p):
    """torre de televisión con bolas rosas, de dibujo; maqueta de 1.7 x 6.2 m (se agranda)"""
    x, y, z = p
    P = Pieza(x.shape)
    for j in range(3):
        a = j / 3 * 2 * np.pi + 0.5
        P.mas(cap(p, (0.62 * np.cos(a), 0, 0.62 * np.sin(a)), (0.10 * np.cos(a), 1.35, 0.10 * np.sin(a)), 0.060), LOFTB, 0.01)
        P.mas(cap(p, (0.17 * np.cos(a), 0, 0.17 * np.sin(a)), (0.17 * np.cos(a), 3.85, 0.17 * np.sin(a)), 0.078), LOFTB, 0.006)
    for cy, r in ((1.32, 0.46), (3.80, 0.33), (4.62, 0.17)):
        P.mas(esf(p, (0, cy, 0), r), PERLA, 0.02)
        for dy in (-0.30, 0.0, 0.30):
            rr = r * np.sqrt(1 - dy * dy)
            P.mas(np.hypot(np.hypot(x, z) - rr, y - cy - dy * r) - 0.018, VENTI, 0.003)
    for j in range(5):
        P.mas(np.maximum(np.hypot(x, z) - 0.275, np.abs(y - 2.05 - 0.36 * j) - 0.045), PERLA, 0.006)
    P.mas(cap(p, (0, 3.9, 0), (0, 5.25, 0), 0.060, 0.040), LOFTB, 0.02)
    P.mas(cap(p, (0, 5.2, 0), (0, 6.05, 0), 0.026, 0.008), ROJO, 0.01)
    P.mas(_disco(p, 0.05, 0.05, 0.80, 0.03), LOFTB, 0.02)
    return P


def tanquez(p):
    """depósito de agua de azotea, de duelas, con sombrero de cinc y escalerilla; 1.7 x 3.5 m"""
    x, y, z = p
    P = Pieza(x.shape)
    r, a = np.hypot(x, z), np.arctan2(z, x)
    for sx in (-1, 1):
        for sz in (-1, 1):
            P.mas(_palo(p, (sx * 0.56, 0, sz * 0.56), (sx * 0.50, 1.22, sz * 0.50), 0.045), HIERRO, 0.004)
        P.mas(_palo(p, (sx * 0.55, 0.12, 0.55), (-sx * 0.51, 1.10, 0.51), 0.022), HIERRO, 0.004)
    P.mas(cajar(p, (0, 1.24, 0), (0.72, 0.045, 0.72), 0.01), NOGAL, 0.004)
    k = np.abs(((a / (2 * np.pi) * 24 + 0.5) % 1) - 0.5) * 2 * np.pi * r / 24
    P.mas(np.maximum(r - 0.70 + 0.012 * (1 - ss(0, 0.012, 2 * np.pi * r / 48 - k)), np.abs(y - 1.92) - 0.65) * 0.9, MIMB2, 0.004)
    for yy in (1.40, 1.72, 2.08, 2.44):
        P.mas(np.maximum(np.abs(r - 0.712) - 0.014, np.abs(y - yy) - 0.026), HIERRO, 0.003)
    P.mas(np.maximum(r - 0.80 * np.clip((3.22 - y) / 0.66, 0, 1), np.maximum(2.56 - y, y - 3.24)) * 0.62 - 0.012 * np.maximum(0, np.cos(a * 16)) ** 6, PLASG, 0.01)
    P.mas(esf(p, (0, 3.24, 0), 0.075), LATON, 0.02)
    for s in (-1, 1):
        P.mas(cap(p, (s * 0.15, 0.0, 0.80), (s * 0.15, 2.62, 0.78), 0.020), METAL, 0.004)
    q = np.round(y / 0.24) * 0.24
    P.mas(np.maximum(np.hypot(y - q, z - 0.79) - 0.015, np.maximum(np.abs(x) - 0.15, np.abs(y - 1.32) - 1.26)), METAL, 0.003)
    P.mas(tira(p, [(0.45, 1.25, 0.45), (0.45, 0.62, 0.45), (0.95, 0.62, 0.45), (0.95, 0.0, 0.45)], [0.045] * 4), PLASG, 0.01)
    return P


# ---------------------------------------------------------------- el juicio y el retraso
def estradoz(p):
    """estrado del juez: madera con molduras, una balanza dorada en relieve y el mazo encima; 3.4 x 1.9 m, mira a +z"""
    x, y, z = p
    P = Pieza(x.shape)
    ax = np.abs(x)
    P.mas(cajar(p, (0, 0.12, 0.10), (1.72, 0.12, 0.62), 0.02), NOGAL, 0.006)
    P.mas(cajar(p, (0, 0.92, 0), (1.55, 0.72, 0.42), 0.03), MIMB2, 0.006)
    P.mas(cajar(p, (0, 1.68, 0.02), (1.68, 0.060, 0.52), 0.03), NOGAL, 0.01)
    P.mas(cajar(p, (0, 1.58, 0.02), (1.60, 0.045, 0.47), 0.02), MIMB, 0.01)
    for cx in (-1.06, 1.06):
        v = rect(x, y, cx, 0.92, 0.72, 1.02, 0.03)
        P.mas(np.maximum(np.abs(v) - 0.026, np.abs(z - 0.43) - 0.030), MIMB, 0.010)
        P.mas(np.maximum(v + 0.11, np.abs(z - 0.425) - 0.028), NOGAL, 0.012)
    for sx in (-1, 1):
        for cx in (0.60, 1.52):
            q = np.hypot(x - sx * cx, z - 0.44)
            P.mas(np.maximum(q - 0.068 + 0.008 * np.maximum(0, np.cos(np.arctan2(z - 0.44, x - sx * cx) * 8)), np.abs(y - 0.90) - 0.60), MIMB, 0.006)
            for yy in (0.30, 1.50):
                P.mas(np.maximum(q - 0.095, np.abs(y - yy) - 0.045), ORO, 0.010)
    # medallón con la balanza
    r = np.hypot(x, y - 0.92)
    P.mas(np.maximum(r - 0.47, np.abs(z - 0.43) - 0.030), TRENA, 0.010)
    P.mas(np.hypot(r - 0.47, z - 0.455) - 0.036, ORO, 0.006)
    e = lambda d, g=0.030: np.maximum(d, np.abs(z - 0.470) - g) * 0.9  # noqa: E731
    P.mas(e(segm2(x, y, (0, 0.62), (0, 1.22)) - 0.022), ORO, 0.004)
    P.mas(e(segm2(ax, y, (0, 1.17), (0.27, 1.13)) - 0.018), ORO, 0.004)
    P.mas(e(np.maximum(np.abs(x) - 0.16, np.abs(y - 0.615) - 0.028)), ORO, 0.006)
    P.mas(esf(p, (0, 1.245, 0.47), 0.042), ORO, 0.004)
    P.mas(e(np.minimum(segm2(ax, y, (0.27, 1.13), (0.18, 0.88)), segm2(ax, y, (0.27, 1.13), (0.36, 0.88))) - 0.008), ORO, 0.002)
    P.mas(e(np.maximum(np.hypot(ax - 0.27, (y - 0.90) * 1.2) - 0.115, y - 0.90)), ORO, 0.004)
    # taco del mazo
    P.mas(_disco((x, y, z), 1.765, 0.030, 0.150, 0.012, 0.95, 0.12), MIMB, 0.004)
    return P


def mazoz(p):
    """mazo del juez: cabeza en el origen, mango hacia -x; 0.95 m"""
    x, y, z = p
    P = Pieza(x.shape)
    r = np.hypot(x, z)
    rr = perfil(np.abs(y), [0.0, 0.05, 0.075, 0.13, 0.16, 0.20], [0.105, 0.105, 0.122, 0.122, 0.112, 0.090])
    P.mas(np.maximum(r - rr, np.abs(y) - 0.20) * 0.9, MIMB2, 0.004)
    for s in (-1, 1):
        P.mas(np.maximum(np.abs(r - 0.122) - 0.012, np.abs(y - s * 0.10) - 0.018), ORO, 0.003)
    P.mas(cap(p, (-0.05, 0, 0), (-0.70, 0, 0), 0.030, 0.042), MIMB, 0.01)
    P.mas(elip(p, (-0.74, 0, 0), (0.075, 0.052, 0.052)), MIMB, 0.01)
    return P


def panelz(p):
    """panel de salidas con todos los trenes DELAYED y una telaraña en la esquina; 3.4 x 1.75 m, mira a +z"""
    x, y, z = p
    P = Pieza(x.shape)
    for s in (-1, 1):
        P.mas(cap(p, (s * 1.15, 1.68, 0), (s * 1.15, 2.30, 0), 0.035), METAL, 0.01)
    P.mas(cajar(p, (0, 0.86, 0), (1.70, 0.86, 0.11), 0.05), PLASG, 0.006)
    P.mas(cajar(p, (0, 0.72, 0.085), (1.60, 0.62, 0.040), 0.02), NOCHE, 0.004)
    P.mas(cajar(p, (0, 1.525, 0.085), (1.60, 0.125, 0.045), 0.02), TRENA, 0.004)
    P.mas(np.maximum(texto(x, y, 'DEPARTURES', 0, 1.525, 0.150, BOLD), np.abs(z - 0.135) - 0.014), BLANCO, 0.002)
    for j, (h, n) in enumerate((('9:05', 'G 7'), ('9:20', 'G 12'), ('9:45', 'G 31'), ('10:10', 'G 44'))):
        yy = 1.18 - 0.305 * j
        P.mas(np.maximum(rect(x, y, 0, yy, 3.08, 0.235, 0.03), np.abs(z - 0.122) - 0.008), CRISTN, 0.003)
        P.mas(np.maximum(texto(x, y, h, -1.18, yy, 0.130, BOLD), np.abs(z - 0.136) - 0.012), AMAR, 0.001)
        P.mas(np.maximum(texto(x, y, n, -0.52, yy, 0.130, BOLD), np.abs(z - 0.136) - 0.012), BLANCO, 0.001)
        P.mas(np.maximum(texto(x, y, 'DELAYED', 0.78, yy, 0.150, BOLD), np.abs(z - 0.136) - 0.014), TRENR, 0.001)
    # telaraña
    u, v = 1.72 - x, 1.74 - y
    r, a = np.hypot(u, v), np.arctan2(v, u)
    k = np.abs(((a / (np.pi / 2) * 5 + 0.5) % 1) - 0.5) * (np.pi / 2) * r / 5
    q = r * (1 + 0.10 * np.cos(a / (np.pi / 2) * 5 * 2 * np.pi))
    w = np.minimum(k, np.abs(((q / 0.13 + 0.5) % 1) - 0.5) * 0.13)
    P.mas(np.maximum(np.maximum(np.hypot(w, z - 0.160) - 0.0075, r - 0.62), np.maximum(-u, -v)), LOFTB, 0.002)
    return P


def caracolz(p):
    """caracol con dorsal, a punto de adelantar al tren; 1.0 x 0.78 m, mira a +x"""
    x, y, z = p
    P = Pieza(x.shape)
    P.mas(tira(p, [(-0.46, 0.035, 0), (-0.20, 0.075, 0), (0.12, 0.090, 0), (0.30, 0.16, 0), (0.37, 0.33, 0)], [0.030, 0.085, 0.100, 0.095, 0.080], 0.05), CREMA, 0.0)
    P.mas(elip(p, (0.40, 0.385, 0), (0.105, 0.090, 0.095)), CREMA, 0.03)
    for s in (-1, 1):
        P.mas(cap(p, (0.42, 0.44, s * 0.045), (0.47, 0.60, s * 0.075), 0.020, 0.016), CREMA, 0.01)
        P.mas(esf(p, (0.475, 0.625, s * 0.078), 0.046), BLANCO, 0.003)
        P.mas(esf(p, (0.510, 0.632, s * 0.084), 0.022), NEGRO, 0.0)
    # concha en espiral
    u, v = x + 0.08, y - 0.38
    r, a = np.hypot(u, v), np.arctan2(v, u) / (2 * np.pi)
    paso = 0.115
    t = np.clip(np.round(r / paso - a) + a, 0.2, 2.72)
    g = 0.022 + 0.044 * t / 2.72 * 1.35
    P.mas((np.hypot(r - paso * t, z * (0.52 - 0.05 * t)) - g * 0.95) * 0.75, TEJAR, 0.018)
    _tinta(P, np.sin(a * 2 * np.pi * 9 + t * 5) > 0.55, TEJAR, PAJAZ)
    P.mas(np.maximum(np.hypot(u, v + 0.02) - 0.120, np.abs(np.abs(z) - 0.150) - 0.016), BLANCO, 0.006)
    P.mas(np.maximum(texto(x, y, '1', -0.08, 0.36, 0.150, BOLD), np.abs(z - 0.168) - 0.010), NOCHE, 0.001)
    return P


FIG = {'trenbala': trenbala, 'vagonz': vagonz, 'asientoz': asientoz, 'paredz': paredz, 'palomarz': palomarz, 'arbustoz': arbustoz, 'camionz': camionz, 'rejaz': rejaz, 'montonz': montonz, 'copaz': copaz,
       'cronoz': cronoz, 'pancz': pancz, 'ventiz': ventiz, 'torresz': torresz, 'perlaz': perlaz, 'tanquez': tanquez, 'estradoz': estradoz, 'mazoz': mazoz, 'panelz': panelz, 'caracolz': caracolz}
# (malla) esc = paso de la rejilla al esculpir; cajas = trozos con su paso de textura y sus triángulos
PARTES = {
    'trenbala': {'esc': 3.2, 'cajas': [((-5.0, -0.02, -1.75), (5.05, 4.0, 1.75), 3.2, 90000)]},
    'vagonz': {'esc': 3.2, 'cajas': [((0.0, -0.02, -1.75), (5.0, 3.72, 1.75), 3.4, 40000)]},
    'asientoz': {'esc': 1.0, 'cajas': [((-0.68, -0.02, -0.62), (0.68, 1.42, 0.46), 0.9, 60000)]},
    'paredz': {'esc': 0.92, 'cajas': [((-0.03, -0.02, -0.10), (1.63, 2.72, 0.50), 1.1, 64000)]},
    'palomarz': {'esc': 1.9, 'cajas': [((-1.60, -0.02, -1.05), (1.60, 4.05, 1.15), 1.8, 90000)]},
    'arbustoz': {'esc': 1.6, 'cajas': [((-1.55, -0.02, -1.02), (1.62, 2.38, 1.16), 1.6, 90000)]},
    'camionz': {'esc': 2.4, 'cajas': [((-2.98, -0.02, -1.16), (3.42, 3.32, 1.16), 2.2, 120000)]},
    'rejaz': {'esc': 1.6, 'cajas': [((-2.22, -2.20, -0.06), (2.22, 0.0, 0.06), 1.6, 50000)]},
    'montonz': {'esc': 1.1, 'cajas': [((-1.10, -0.02, -1.10), (1.10, 1.22, 1.10), 1.1, 90000)]},
    'copaz': {'esc': 0.6, 'cajas': [((-0.44, -0.01, -0.30), (0.44, 1.18, 0.30), 0.6, 40000)]},
    'cronoz': {'esc': 0.9, 'cajas': [((-0.56, -0.01, -0.26), (0.56, 1.76, 0.26), 0.8, 40000)]},
    'pancz': {'esc': 2.0, 'cajas': [((-2.68, -0.01, -0.26), (2.68, 3.54, 0.26), 1.6, 60000)]},
    'ventiz': {'esc': 0.36, 'cajas': [((-0.17, -0.03, -0.20), (0.20, 0.53, 0.20), 0.36, 40000)]},
    'torresz': {'esc': 2.4, 'cajas': [((-3.10, -0.01, -0.85), (3.10, 5.52, 0.75), 2.4, 60000)]},
    'perlaz': {'esc': 1.7, 'cajas': [((-0.86, -0.01, -0.86), (0.86, 6.10, 0.86), 1.7, 30000)]},
    'tanquez': {'esc': 1.6, 'cajas': [((-0.90, -0.01, -0.90), (1.05, 3.36, 0.90), 1.5, 50000)]},
    'estradoz': {'esc': 1.6, 'cajas': [((-1.78, -0.01, -0.56), (1.78, 1.84, 0.76), 1.4, 60000)]},
    'mazoz': {'esc': 0.5, 'cajas': [((-0.84, -0.23, -0.15), (0.15, 0.23, 0.15), 0.5, 14000)]},
    'panelz': {'esc': 1.4, 'cajas': [((-1.76, -0.02, -0.14), (1.76, 2.32, 0.20), 1.2, 50000)]},
    'caracolz': {'esc': 0.6, 'cajas': [((-0.52, -0.01, -0.22), (0.56, 0.72, 0.22), 0.6, 24000)]},
}
TEXTURA = {'trenbala': 260, 'vagonz': 260, 'asientoz': 760, 'paredz': 640, 'palomarz': 420, 'arbustoz': 420, 'camionz': 330, 'rejaz': 420, 'montonz': 640, 'copaz': 1000, 'cronoz': 900, 'pancz': 400, 'ventiz': 1700,
           'torresz': 300, 'perlaz': 340, 'tanquez': 420, 'estradoz': 480, 'mazoz': 900, 'panelz': 560, 'caracolz': 1000}
PLANAS = {}
