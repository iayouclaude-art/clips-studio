# Más esculturas del vídeo de la roca de Treen: la escalera de tablones y la caja del dinero del puesto, el candado gigante, la
# cubierta del barco (tablazón, borda, timón, cañón y palo con sus cabos), el despacho del almirante (pared de madera, mesa, barco de
# mesa y globo) y el pub (pared encalada con vigas, barra, chimenea y jarra). Las usa esculpir.py.
import numpy as np

from barro import F, Pieza, cajar, cap, elip, esf, motas, perfil, poli2, segm2, smax, smin, ss, tira  # noqa: F401
from figuras_roca import (ARENA, CAL, CAL2, COLOR, FELD, GRAN, GRAN2, GRAN3, HIERBA, HIERBA2, LIQN, MADM, MADM2, MICA, SOGA, SOGA2, TIERRA, TIERRA2, TURQ,  # noqa: F401
                          _bloque, _granito, _mamposteria, _polea, _soga)
from figuras_selva import en_caja, ruido3  # noqa: F401
from figuras_silla import CUERO, HIERRO, LATON, NOGAL, NOGAL2  # noqa: F401
from figuras_tubo import (AMAR, AZUL, BLANCO, CREMA, CREMA2, CREMA3, HOJA, JUNTA, LUZ, METAL, NARANJA, NEGRO, NOCHE, ORO, ROBLE, ROBLE2, ROJO, ROSA, VERDE,  # noqa: F401
                          VERDECL, VIDRIO, azar, losetas, rect, repetible, talla, texto)
from figuras_wei import Relieve

ARRIBA, VETEADO, BARNIZ = {}, {}, {}
TAU = 2 * np.pi


def _gira(p, c, a, eje='z'):
    """el punto visto desde una pieza puesta en c y girada `a`"""
    x, y, z = p[0] - c[0], p[1] - c[1], p[2] - c[2]
    k, s = np.cos(a), np.sin(a)
    if eje == 'z':
        return x * k + y * s, -x * s + y * k, z
    if eje == 'y':
        return x * k - z * s, y, x * s + z * k
    return x, y * k + z * s, -y * s + z * k


def _tabla(P, p, c, b, m, r=0.014, s=0.0, veta=1.0):
    """tablón con los cantos comidos y la veta marcada"""
    x, y, z = p[0] - c[0], p[1] - c[1], p[2] - c[2]
    L = int(np.argmax(b))
    u = (x, y, z)[L]
    v = (y, z, x)[L] if L != 1 else (x, z, y)[0]
    d = cajar(p, c, b, r) + 0.004 * veta * np.sin(v * 95 + 2.4 * np.sin(u * 3.1 + s) + s * 5)
    P.mas(d * 0.95, m, 0.003)


# ---------------------------------------------------------------- el puesto y la subida
def peldanor(p):
    """escalera de tablones que sube a la peña: nueve peldaños, 2.6 m de alto en 4.0 de largo (hacia +x), 1.3 de fondo; detrás, postes con cuerda"""
    x, y, z = p
    P = Pieza(x.shape)
    n, hu, ch = 9, 4.0 / 9, 2.6 / 9
    for s in (-1, 1):
        P.mas(tira(p, [(-0.12, -0.10, s * 0.52), (4.05, 2.46, s * 0.52)], [0.105, 0.095]) + 0.010 * np.sin(np.arctan2(z - s * 0.52, y - 0.61 * x) * 7 + x * 3), MADM2)
        for xx in (1.5, 2.75, 3.85):
            P.mas(cap(p, (xx, -0.05, s * 0.50), (xx, 0.61 * xx, s * 0.50), 0.080, 0.072), MADM, 0.01)
    P.mas(tira(p, [(1.5, 0.12, 0.52), (2.75, 1.40, 0.52)], [0.055, 0.055]), MADM)
    P.mas(tira(p, [(2.75, 0.15, 0.52), (3.85, 1.95, 0.52)], [0.055, 0.055]), MADM)
    for i in range(n):
        c = ((i + 0.5) * hu, (i + 1) * ch - 0.045, 0.02 * np.sin(i * 2.3))
        _tabla(P, p, c, (hu * 0.60, 0.042, 0.66), (ROBLE, MADM, ROBLE2)[i % 3], 0.016, i)
        for s in (-1, 1):
            P.mas(np.maximum(np.hypot(x - c[0], z - s * 0.50) - 0.022, np.abs(y - c[1] - 0.046) - 0.012), HIERRO)
    pos = [(0.10, 0.10), (1.40, 0.98), (2.70, 1.84), (3.90, 2.55)]
    for a, b in pos:
        P.mas(cap(p, (a, b - 0.35, -0.60), (a + 0.02, b + 1.00, -0.60), 0.060, 0.050), MADM2, 0.01)
        P.mas(elip(p, (a + 0.02, b + 1.03, -0.60), (0.072, 0.050, 0.072)), MADM, 0.01)
        for k in range(3):
            P.mas(np.hypot(np.hypot(x - a - 0.018, z + 0.60) - 0.062, y - b - 0.86 - 0.036 * k) - 0.020, SOGA2)
    for (a, b), (c, d) in zip(pos[:-1], pos[1:]):
        q = [(a + (c - a) * t, b + 0.88 + (d - b) * t - 0.20 * 4 * t * (1 - t), -0.60) for t in np.linspace(0, 1, 7)]
        _soga(P, p, q, 0.034)
    return P


def cofrer(p):
    """la caja del dinero: madera con flejes de hierro y la tapa abierta hacia atrás; 0.62 x 0.36 x 0.42 m, hueca"""
    x, y, z = p
    P = Pieza(x.shape)
    cu = cajar(p, (0, 0.16, 0), (0.30, 0.16, 0.20), 0.03)
    P.mas(cu + 0.004 * np.sin(y * 60 + 2 * np.sin(x * 9)), ROBLE2)
    P.menos(cajar(p, (0, 0.24, 0), (0.262, 0.20, 0.162), 0.02), 0.006, NOGAL2)
    t = _gira(p, (0, 0.33, -0.20), -1.95, 'x')
    tapa = np.maximum(np.maximum(np.hypot(t[1] + 0.02, t[2] - 0.20) - 0.205, np.abs(t[0]) - 0.30), -t[1])
    P.mas(tapa + 0.004 * np.sin(t[2] * 60 + 2 * np.sin(x * 9)), ROBLE2, 0.004)
    P.menos(np.maximum(np.maximum(np.hypot(t[1] + 0.03, t[2] - 0.20) - 0.172, np.abs(t[0]) - 0.265), -t[1] - 0.05), 0.006, ROJO)
    for s in (-1, 0, 1):
        a = np.abs(x - s * 0.225) - 0.030
        P.mas(np.maximum(np.maximum(cu - 0.012, a), 0.03 - cu * 0 - np.maximum(np.abs(z) - 0.17, 0.03 - y) - 0.012), HIERRO, 0.004)
        P.mas(np.maximum(np.maximum(tapa - 0.012, a), 0.182 - np.hypot(t[1] + 0.02, t[2] - 0.20)), HIERRO, 0.004)
    P.mas(cajar(p, (0, 0.20, 0.205), (0.055, 0.070, 0.016), 0.01), LATON, 0.004)
    P.menos(np.minimum(np.hypot(x, y - 0.215) - 0.014, np.maximum(np.abs(x) - 0.007, np.abs(y - 0.19) - 0.026)) - (z < 0.19) * 0.0, 0.003, NEGRO)
    for sx in (-1, 1):
        P.mas(np.hypot(np.hypot(y - 0.17, z) - 0.055, x - sx * 0.325) - 0.012, HIERRO)
    return P


def candador(p):
    """el candado gigante de hierro y latón: cuerpo de 0.66 x 0.62 x 0.24 m con remaches, escudo y ojo de llave; el aro va aparte"""
    x, y, z = p
    P = Pieza(x.shape)
    f = np.maximum(poli2(x, y, [(-0.27, 0.62), (0.27, 0.62), (0.33, 0.50), (0.33, 0.20), (0.20, 0.0), (-0.20, 0.0), (-0.33, 0.20), (-0.33, 0.50)]), np.abs(z) - 0.115)
    P.mas(smax(f, np.abs(z) + 0.35 * np.maximum(poli2(x, y, [(-0.27, 0.62), (0.27, 0.62), (0.33, 0.50), (0.33, 0.20), (0.20, 0.0), (-0.20, 0.0), (-0.33, 0.20), (-0.33, 0.50)]) + 0.05, 0) - 0.12, 0.02), HIERRO)
    borde = poli2(x, y, [(-0.27, 0.62), (0.27, 0.62), (0.33, 0.50), (0.33, 0.20), (0.20, 0.0), (-0.20, 0.0), (-0.33, 0.20), (-0.33, 0.50)])
    P.mas(np.maximum(np.abs(borde + 0.035) - 0.024, np.abs(z) - 0.135), LATON, 0.008)
    for k in range(8):
        cx, cy = [(-0.235, 0.565), (0.235, 0.565), (0.292, 0.46), (0.292, 0.235), (0.175, 0.045), (-0.175, 0.045), (-0.292, 0.235), (-0.292, 0.46)][k]
        P.mas(elip(p, (cx, cy, 0.135), (0.026, 0.026, 0.020)), LATON, 0.003)
    es = np.maximum(np.minimum(np.hypot(x, y - 0.35) - 0.125, np.hypot(x * 1.25, y - 0.20) - 0.095), np.abs(z - 0.115) - 0.034)
    P.mas(es, LATON, 0.012)
    P.menos(np.maximum(np.minimum(np.hypot(x, y - 0.36) - 0.042, np.maximum(np.abs(x) - 0.018 - 0.10 * np.maximum(0.33 - y, 0) * 0.5, np.abs(y - 0.265) - 0.085)), 0.08 - z), 0.006, NEGRO)
    for s in (-1, 1):
        P.mas(np.maximum(np.hypot(x - s * 0.17, z) - 0.072, np.abs(y - 0.625) - 0.030), LATON, 0.010)
        P.menos(np.maximum(np.hypot(x - s * 0.17, z) - 0.048, 0.60 - y), 0.004, NEGRO)
    return P


def arcor(p):
    """el aro del candado: arco de hierro de 0.34 m entre patas; la punta de abajo en y = 0"""
    x, y, z = p
    P = Pieza(x.shape)
    q = [(-0.17, 0.0, 0), (-0.17, 0.34, 0)] + [(-0.17 * np.cos(a), 0.34 + 0.17 * np.sin(a), 0) for a in np.linspace(0, np.pi, 13)[1:]] + [(0.17, 0.0, 0)]
    P.mas(tira(p, q, [0.043] * len(q)), HIERRO)
    P.menos(np.maximum(np.abs(x - 0.20) - 0.016, np.abs(y - 0.07) - 0.022), 0.004, NEGRO)
    return P


# ---------------------------------------------------------------- el barco
@repetible(3.0)
def cubiertar(p):
    """tablazón de cubierta: tablas largas de roble claro con su calafateo negro y sus clavos de madera; 3 x 3 m, se repite; las tablas van a lo largo de y"""
    x, y, z = p
    R = Relieve(x.shape, ROBLE)
    w = 3.0 / 14
    i = np.floor(x / w)
    r = azar(i, 0 * i, 3.0)
    j = np.floor((y + 3.0 * r) / 1.5)
    r2 = azar(i, np.mod(j, 2), 5.0)
    dx = np.abs(x / w - i - 0.5) * w
    dy = np.abs((y + 3.0 * r) / 1.5 - j - 0.5) * 1.5
    d = np.minimum(w / 2 - dx, 0.75 - dy)
    ve = np.sin((x - i * w) * 160 + 3.0 * np.sin(y * TAU / 3 * 2 + r2 * 9) + r2 * 20)
    R.h = (0.030 * ss(0.004, 0.016, d) + 0.0022 * ve + 0.004 * r2).astype(F)
    R.m = np.where(d < 0.007, NEGRO, np.where(r2 < 0.55, ARENA, np.where(r2 < 0.85, SOGA, ROBLE))).astype(np.int8)
    R.m = np.where((d > 0.007) & (ve > 0.90), ROBLE, R.m).astype(np.int8)
    for sx in (-1, 1):
        cl = np.hypot((x / w - i - 0.5) * w - sx * 0.052, 0.75 - dy - 0.060) - 0.011
        R.capa(cl, 0.040, NOGAL, 0.008)
    return talla(R, z, 0.0 * x - 1)


def bordar(p):
    """un tramo de borda por dentro: tablas pintadas, tapa de roble, cabillas de latón con sus cabos enrollados y una argolla; 3.2 x 1.25 m, se repite a lo largo de x"""
    x, y, z = p
    P = Pieza(x.shape)
    P.mas(np.maximum(np.abs(y - 0.58) - 0.60, np.abs(z + 0.03) - 0.05), CREMA3)
    for k in range(5):
        yy = 0.10 + 0.235 * k
        P.mas(np.maximum(np.abs(y - yy) - 0.105, np.abs(z - 0.025) - 0.022) + 0.004 * np.sin(y * 70 + 2 * np.sin(x * 3 + k)), CREMA3 if k != 0 else ROJO, 0.004)
    for xx in (0.0, 1.6, 3.2):  # barraganetes
        P.mas(cajar(p, (xx, 0.60, 0.07), (0.085, 0.62, 0.065), 0.02), AZUL, 0.006)
        P.mas(cajar(p, (xx, 1.05, 0.085), (0.105, 0.030, 0.080), 0.012), ORO, 0.004)
    P.mas(cajar((x * 0 , y, z), (0, 1.25, 0.03), (1, 0.052, 0.20), 0.030) + 0.004 * np.sin(z * 80 + 2 * np.sin(x * 2.4)), ROBLE, 0.004)
    P.mas(cajar((x * 0, y, z), (0, 1.12, 0.10), (1, 0.030, 0.10), 0.014), ROBLE2, 0.004)
    for j, xx in enumerate((0.45, 0.80, 1.15, 2.05, 2.40, 2.75)):
        c = xx
        P.mas(np.maximum(np.hypot(x - c, z - 0.155) - np.where(y > 1.14, 0.024 + 0.10 * np.maximum(y - 1.25, 0), 0.019), np.maximum(0.93 - y, y - 1.40)), LATON, 0.004)
        P.mas(elip(p, (c, 1.40, 0.155), (0.038, 0.030, 0.038)), LATON, 0.006)
        # el cabo: vueltas colgando de la cabilla
        for k in range(4):
            a = 0.085 + 0.018 * k
            q = np.abs(np.hypot((x - c - 0.012 * (k - 1.5)) / a, (y - 0.80 + 0.03 * k) / 0.30) - 1) * a * 0.82
            P.mas(np.hypot(q, z - 0.165 - 0.016 * k) - 0.021, SOGA if (j + k) % 2 else SOGA2)
        P.mas(np.hypot(np.hypot((x - c), (z - 0.17) * 0.9) - 0.055, y - 1.03) - 0.024, SOGA)
    P.mas(np.hypot(np.hypot(x - 1.6, y - 0.42) - 0.075, z - 0.155) - 0.016, HIERRO)
    P.mas(elip(p, (1.6, 0.50, 0.14), (0.040, 0.040, 0.030)), HIERRO, 0.006)
    return P


def timonr(p):
    """la rueda del timón: dos aros de caoba con ocho cabillas torneadas, cubo de latón y su pedestal; 1.75 m de alto, rueda de 1.3 m centrada en y = 1.05"""
    x, y, z = p
    P = Pieza(x.shape)
    v = y - 1.05
    ro, th = np.hypot(x, v), np.arctan2(v, x)
    P.mas(np.maximum(np.abs(ro - 0.44) - 0.055, np.abs(z - 0.12) - 0.038) + 0.004 * np.sin(th * 40), MADM, 0.006)
    P.mas(np.maximum(np.abs(np.abs(ro - 0.44) - 0.048) - 0.010, np.abs(z - 0.12) - 0.046), LATON, 0.003)
    k = np.round(th / (TAU / 8))
    a = th - k * TAU / 8
    u, w = ro * np.cos(a), ro * np.sin(a)
    rr = perfil(u, [0.05, 0.12, 0.20, 0.28, 0.38, 0.50, 0.54, 0.60, 0.66, 0.70], [0.045, 0.030, 0.042, 0.028, 0.034, 0.034, 0.024, 0.036, 0.034, 0.020])
    P.mas(np.maximum(np.hypot(w, z - 0.12) - rr, np.maximum(u - 0.71, 0.04 - u)) * 0.85, MADM2, 0.004)
    P.mas(np.maximum(ro - 0.105, np.abs(z - 0.13) - 0.075), LATON, 0.01)
    P.mas(elip(p, (0, 1.05, 0.21), (0.060, 0.060, 0.035)), LATON, 0.008)
    for j in range(8):
        aa = (j + 0.5) * TAU / 8
        P.mas(elip(p, (0.44 * np.cos(aa), 1.05 + 0.44 * np.sin(aa), 0.162), (0.018, 0.018, 0.012)), LATON, 0.002)
    P.mas(cap(p, (0, 1.05, -0.30), (0, 1.05, 0.10), 0.055), HIERRO)
    for zz in (-0.26,):
        P.mas(np.maximum(poli2(x, y, [(-0.26, 0.0), (0.26, 0.0), (0.15, 0.35), (0.13, 1.12), (-0.13, 1.12), (-0.15, 0.35)]), np.abs(z - zz) - 0.09), MADM2, 0.01)
        P.mas(np.maximum(np.abs(poli2(x, y, [(-0.26, 0.0), (0.26, 0.0), (0.15, 0.35), (0.13, 1.12), (-0.13, 1.12), (-0.15, 0.35)]) + 0.045) - 0.012, np.abs(z - zz) - 0.105), ORO, 0.004)
        P.mas(cajar(p, (0, 0.04, zz), (0.34, 0.05, 0.17), 0.02), MADM, 0.01)
        P.mas(np.maximum(np.hypot(x, y - 1.16) - 0.13, np.abs(z - zz) - 0.10), MADM2, 0.02)
    return P


def canonr(p):
    """cañón de barco en su cureña roja con ruedas, apuntando a +x: 1.9 m de largo"""
    x, y, z = p
    P = Pieza(x.shape)
    ro = np.hypot(y - 0.62, z)
    rr = perfil(x, [-0.80, -0.74, -0.62, -0.60, -0.10, -0.08, 0.40, 0.42, 0.92, 0.98, 1.06, 1.10], [0.10, 0.205, 0.215, 0.195, 0.185, 0.170, 0.150, 0.138, 0.118, 0.150, 0.150, 0.120])
    P.mas(np.maximum(ro - rr, np.maximum(-0.80 - x, x - 1.10)) * 0.85, HIERRO)
    P.mas(elip(p, (-0.90, 0.62, 0), (0.075, 0.075, 0.075)), HIERRO, 0.03)
    P.menos(np.maximum(ro - 0.068, 0.75 - x), 0.005, NEGRO)
    for xx in (-0.60, -0.08, 0.42, 1.02):
        P.mas(np.hypot(ro - float(perfil(np.array([xx]), [-0.80, 0.42, 1.10], [0.205, 0.150, 0.150])[0]) - 0.004, x - xx) - 0.018, LATON, 0.004)
    for s in (-1, 1):
        esc = poli2(x, y, [(-0.78, 0.16), (0.62, 0.16), (0.62, 0.58), (0.30, 0.60), (0.24, 0.50), (-0.06, 0.48), (-0.10, 0.40), (-0.40, 0.38), (-0.44, 0.30), (-0.78, 0.28)])
        P.mas(np.maximum(esc, np.abs(z - s * 0.235) - 0.050) + 0.003 * np.sin(y * 60 + 2 * np.sin(x * 5)), ROJO, 0.006)
        P.mas(np.maximum(np.hypot(x - 0.12, y - 0.58) - 0.055, np.abs(z - s * 0.24) - 0.085), HIERRO, 0.006)
        for xx, r in ((-0.52, 0.135), (0.42, 0.155)):
            q = np.hypot(x - xx, y - r)
            P.mas(np.maximum(q - r, np.abs(z - s * 0.345) - 0.055), MADM, 0.008)
            P.mas(np.maximum(np.abs(q - r + 0.02) - 0.016, np.abs(z - s * 0.345) - 0.064), HIERRO, 0.004)
            P.mas(np.maximum(q - 0.038, np.abs(z - s * 0.36) - 0.070), HIERRO, 0.004)
    for xx, r in ((-0.52, 0.135), (0.42, 0.155)):
        P.mas(cajar(p, (xx, r + 0.03, 0), (0.075, 0.055, 0.30), 0.02), MADM2, 0.006)
    _soga(P, p, [(-0.90, 0.60, 0.10), (-0.55, 0.40, 0.36), (0.10, 0.34, 0.42), (0.62, 0.44, 0.40)], 0.030)
    return P


def mastilr(p):
    """el pie del palo mayor: 5.2 m de madera con zunchos, aros, el cabillero con cabos enrollados y drizas que suben"""
    x, y, z = p
    P = Pieza(x.shape)
    th = np.arctan2(z, x)
    ro = np.hypot(x, z)
    P.mas((ro - (0.25 - 0.010 * y) + 0.006 * np.sin(th * 9 + np.sin(y * 1.7))) * 0.9, ROBLE)
    P.d = np.maximum(P.d, np.maximum(-0.02 - y, y - 5.2)).astype(F)
    for yy in (0.10, 1.75, 2.70, 3.75, 4.80):
        P.mas(np.maximum(ro - 0.285 + 0.010 * yy, np.abs(y - yy) - 0.050), HIERRO, 0.006)
    for k in range(9):
        P.mas(np.hypot(ro - 0.265 + 0.010 * 2.2, y - 2.05 - 0.052 * k) - 0.030, SOGA if k % 2 else SOGA2)
    # cabillero alrededor del palo
    for s in (-1, 1):
        P.mas(cajar(p, (s * 0.55, 0.50, 0.42), (0.060, 0.52, 0.060), 0.016), MADM, 0.006)
        P.mas(elip(p, (s * 0.55, 1.05, 0.42), (0.080, 0.055, 0.080)), LATON, 0.008)
    P.mas(cajar(p, (0, 0.90, 0.42), (0.68, 0.050, 0.085), 0.02), MADM2, 0.006)
    for j, xx in enumerate((-0.36, -0.12, 0.12, 0.36)):
        P.mas(np.maximum(np.hypot(x - xx, z - 0.42) - 0.022, np.abs(y - 0.92) - 0.20), LATON, 0.004)
        P.mas(elip(p, (xx, 1.13, 0.42), (0.034, 0.028, 0.034)), LATON, 0.006)
        for k in range(3):
            a = 0.078 + 0.018 * k
            q = np.abs(np.hypot((x - xx - 0.010 * (k - 1)) / a, (y - 0.60 + 0.03 * k) / 0.27) - 1) * a * 0.82
            P.mas(np.hypot(q, z - 0.52 - 0.018 * k) - 0.021, SOGA if (j + k) % 2 else SOGA2)
        _soga(P, p, [(xx, 1.02, 0.45), (xx * 0.6, 3.2, 0.33), (xx * 0.5, 5.15, 0.27)], 0.020, SOGA if j % 2 else SOGA2)
    return P


# ---------------------------------------------------------------- el despacho del almirante
@repetible(3.2)
def muroalm(p):
    """pared de caoba del Almirantazgo: zócalo, panel con un ancla dorada enredada en su cabo, pilastras y cornisa; 3.2 x 4.6 m, se repite"""
    x, y, z = p
    R = Relieve(x.shape, NOGAL)
    ve = np.sin(y * 3 + 40 * np.sin(x * TAU / 3.2 * 3) + 3 * np.sin(y * 9)) * 0.004
    R.h = (0.02 + ve).astype(F)
    R.m = np.where(ve > 0.0032, NOGAL2, NOGAL).astype(np.int8)
    R.capa(np.abs(y - 0.12) - 0.14, 0.13, NOGAL2, 0.03)
    for k in (0, 1):
        q = rect(x, y, 0.80 + 1.6 * k, 0.72, 1.16, 0.74, 0.02)
        R.capa(np.abs(q) - 0.045, 0.085, MADM, 0.03)
        R.capa(np.abs(q + 0.085) - 0.012, 0.070, ORO, 0.01)
    R.capa(np.abs(y - 1.26) - 0.055, 0.15, MADM, 0.04)
    R.capa(np.abs(y - 1.345) - 0.022, 0.125, ORO, 0.016)
    q = rect(x, y, 1.6, 2.68, 2.28, 2.10, 0.03)
    R.h, R.m = np.where(q < 0, 0.014, R.h).astype(F), np.where(q < 0, np.where(np.abs(np.mod((x + y) / 0.24, 1) - 0.5) + np.abs(np.mod((x - y) / 0.24, 1) - 0.5) < 0.30, AZUL, NOCHE), R.m).astype(np.int8)
    R.capa(np.abs(q) - 0.060, 0.120, MADM, 0.04)
    R.capa(np.abs(q + 0.085) - 0.016, 0.095, ORO, 0.014)
    # el ancla con su cabo
    u, v = x - 1.6, y - 2.62
    an = np.minimum(np.minimum(np.maximum(np.abs(u) - 0.055, np.abs(v) - 0.62), np.maximum(np.abs(u) - 0.27, np.abs(v - 0.42) - 0.045)), np.abs(np.hypot(u, v - 0.74) - 0.10) - 0.030)
    ar = np.maximum(np.abs(np.hypot(u, v + 0.10) - 0.50) - 0.060 * ss(-0.05, 0.4, -v - 0.02) - 0.012, v + 0.22)
    pu = np.minimum(poli2(np.abs(u), v, [(0.34, -0.20), (0.60, -0.26), (0.53, 0.02)]), poli2(np.abs(u), v, [(0.0, -0.74), (0.10, -0.62), (0.0, -0.50)]))
    R.capa(np.minimum(np.minimum(an, ar), pu), 0.150, ORO, 0.05)
    s = 0.30 * np.sin(v * 5.2 + 0.7) * ss(0.9, 0.5, np.abs(v))
    cb = np.maximum(np.abs(u - s) - 0.032, np.abs(v) - 0.80)
    R.capa(cb, np.where(np.cos(v * 5.2 + 0.7) > 0, 0.175, 0.090), CREMA2, 0.03)
    R.m = np.where((cb < 0) & (R.m == CREMA2) & (np.sin((u - s) * 60 + v * 70) > 0.35), SOGA, R.m).astype(np.int8)
    for sx in (0.0, 3.2):  # pilastras
        R.capa(rect(x, y, sx, 2.66, 0.44, 2.72, 0.02), 0.130, MADM, 0.03)
        for k in range(-1, 2):
            R.capa(rect(x, y, sx + k * 0.115, 2.60, 0.055, 2.30, 0.02), 0.150, MADM2, 0.024)
        R.capa(rect(x, y, sx, 3.93, 0.56, 0.24, 0.03), 0.185, ORO, 0.05)
        R.capa(rect(x, y, sx, 1.46, 0.54, 0.14, 0.02), 0.165, ORO, 0.04)
    R.capa(np.abs(y - 4.16) - 0.085, 0.19, MADM, 0.05)
    R.capa(np.abs(y - 4.34) - 0.075, 0.235, ORO, 0.05)
    R.capa(np.maximum(np.abs(np.mod(x / 0.16, 1) - 0.5) * 0.16 - 0.045, np.abs(y - 4.17) - 0.045), 0.225, ORO, 0.02)
    R.capa(np.abs(y - 4.52) - 0.09, 0.27, MADM2, 0.06)
    return talla(R, z, 0.0 * x - 1)


def mesaalm(p):
    """la mesa del almirante: caoba con anclas doradas talladas, tapete verde, papeles, tintero con pluma, campanilla y mapa enrollado; 2.4 x 1.0 x 0.86 m"""
    x, y, z = p
    P = Pieza(x.shape)
    for s in (-1, 1):
        P.mas(cajar(p, (s * 0.82, 0.42, 0), (0.34, 0.38, 0.40), 0.02), NOGAL, 0.004)
        P.mas(np.maximum(np.abs(rect(x, y, s * 0.82, 0.43, 0.52, 0.56, 0.02)) - 0.020, np.abs(z - 0.41) - 0.022), ORO, 0.004)
        u, v = (x - s * 0.82) / 0.30, (y - 0.43) / 0.30
        an = np.minimum(np.minimum(np.maximum(np.abs(u) - 0.07, np.abs(v) - 0.62), np.maximum(np.abs(u) - 0.27, np.abs(v - 0.40) - 0.06)), np.abs(np.hypot(u, v - 0.72) - 0.12) - 0.045)
        ar = np.maximum(np.abs(np.hypot(u, v + 0.10) - 0.50) - 0.075, v + 0.20)
        P.mas(np.maximum(np.minimum(np.minimum(an, ar), poli2(np.abs(u), v, [(0.32, -0.20), (0.64, -0.26), (0.54, 0.05)])) * 0.30, np.abs(z - 0.415) - 0.026), ORO, 0.004)
        for zz in (-0.36, 0.36):
            P.mas(elip(p, (s * 1.08, 0.05, zz), (0.075, 0.060, 0.075)), LATON, 0.01)
            P.mas(elip(p, (s * 0.56, 0.05, zz), (0.075, 0.060, 0.075)), LATON, 0.01)
    P.mas(cajar(p, (0, 0.62, -0.28), (0.55, 0.18, 0.025), 0.01), NOGAL2, 0.004)
    P.mas(cajar(p, (0, 0.72, 0.0), (0.50, 0.075, 0.38), 0.012), NOGAL, 0.004)
    P.mas(np.maximum(np.hypot(x, y - 0.72) - 0.026, np.abs(z - 0.40) - 0.030), LATON, 0.004)
    P.mas(cajar(p, (0, 0.835, 0), (1.22, 0.035, 0.52), 0.022), MADM, 0.004)
    P.mas(cajar(p, (0, 0.858, 0), (1.08, 0.020, 0.40), 0.010), VERDE, 0.004)
    P.mas(np.maximum(np.abs(rect(x, z, 0, 0, 2.18, 0.82, 0.03)) - 0.012, np.abs(y - 0.866) - 0.018), ORO, 0.003)
    for (cx, cz, a) in ((-0.15, 0.10, 0.16), (-0.05, 0.12, -0.12), (0.42, 0.18, 0.35)):
        q = _gira(p, (cx, 0.0, cz), a, 'y')
        P.mas(cajar(q, (0, 0.886, 0), (0.15, 0.007, 0.20), 0.004), CREMA3)
        P.m = np.where((P.m == CREMA3) & (np.abs(np.mod(q[2] / 0.045, 1) - 0.5) < 0.14) & (np.abs(q[0]) < 0.11) & (np.abs(q[2]) < 0.16) & (y > 0.880), NOCHE, P.m).astype(np.int8)
    P.mas(np.maximum(np.hypot(x - 0.02, z + 0.24) - 0.075, np.abs(y - 0.92) - 0.050), VIDRIO, 0.01)
    P.mas(np.maximum(np.hypot(x - 0.02, z + 0.24) - 0.050, np.abs(y - 0.975) - 0.020), LATON, 0.006)
    q = [(0.02, 0.97, -0.24), (0.07, 1.14, -0.25), (0.17, 1.32, -0.27)]
    P.mas(np.maximum(tira(p, q, [0.012, 0.045, 0.012], 0.02), np.abs(z + 0.24 + 0.10 * (y - 0.97)) - 0.012), BLANCO)
    P.mas(tira(p, q, [0.010, 0.009, 0.006]), CREMA2)
    P.mas(np.maximum(np.hypot(x - 0.74, z - 0.12) - perfil(y, [0.87, 0.90, 0.95, 1.00, 1.02], [0.090, 0.080, 0.058, 0.050, 0.020]), np.maximum(0.87 - y, y - 1.02)), LATON, 0.004)
    P.mas(cap(p, (0.74, 1.02, 0.12), (0.74, 1.12, 0.12), 0.020, 0.026), NOGAL2, 0.008)
    q = _gira(p, (-0.74, 0.925, -0.02), 0.5, 'y')
    P.mas(np.maximum(np.hypot(q[1], q[2]) - 0.052 + 0.010 * np.sin(np.arctan2(q[1], q[2]) * 1.0 + np.hypot(q[1], q[2]) * 160), np.abs(q[0]) - 0.34), CREMA2)
    P.mas(np.maximum(np.abs(np.hypot(q[1], q[2]) - 0.055) - 0.010, np.abs(q[0]) - 0.030), ROJO, 0.004)
    return P


def barquitor(p):
    """maqueta de un cúter de la armada en su peana: casco negro y amarillo, una vela mayor y dos foques hinchados, cabos y banderín; 1.0 x 1.25 m"""
    x, y, z = p
    P = Pieza(x.shape)
    P.mas(cajar(p, (0, 0.035, 0), (0.34, 0.035, 0.13), 0.014), NOGAL, 0.004)
    P.mas(np.maximum(np.abs(rect(x, z, 0, 0, 0.64, 0.22, 0.02)) - 0.010, np.abs(y - 0.066) - 0.012), ORO, 0.003)
    for s in (-1, 1):
        P.mas(cap(p, (s * 0.16, 0.05, 0), (s * 0.16, 0.20, 0), 0.026, 0.018), LATON, 0.01)
    # casco: más ancho en medio, proa a +x
    t = np.clip((x + 0.44) / 0.90, 0, 1)
    man = 0.125 * np.sqrt(np.maximum(1 - (2 * t - 0.92) ** 2, 0.0004)) * ss(-0.02, 0.16, 1.02 - t)
    yb = 0.375 + 0.055 * (2 * t - 0.85) ** 2
    prof = np.clip((yb - y) / 0.20, 0, 1)
    casco = np.maximum(np.maximum((np.abs(z) - man * np.sqrt(np.maximum(1 - prof ** 2.2, 0.0004))) * 0.75, np.maximum(y - yb, yb - 0.195 - y)), np.maximum(-0.45 - x, x - 0.47))
    P.mas(casco, NEGRO)
    P.m = np.where((P.m == NEGRO) & (np.abs(y - yb + 0.055) < 0.018), AMAR, P.m).astype(np.int8)
    P.m = np.where((P.m == NEGRO) & (y < 0.255), ROJO, P.m).astype(np.int8)
    P.m = np.where((P.m == AMAR) & (np.abs(np.mod(x / 0.105, 1) - 0.5) < 0.17), NOCHE, P.m).astype(np.int8)
    P.mas(np.maximum(casco - 0.004, np.abs(y - yb) - 0.010), ROBLE2)
    P.menos(np.maximum(casco + 0.016, yb - 0.030 - y), 0.003, CREMA2)
    P.mas(cap(p, (0.02, 0.35, 0), (0.0, 1.18, 0), 0.017, 0.010), ROBLE2)
    P.mas(cap(p, (0.38, 0.44, 0), (0.70, 0.545, 0), 0.014, 0.008), ROBLE2)
    P.mas(cap(p, (0.0, 0.47, 0), (-0.52, 0.475, 0), 0.010, 0.008), ROBLE2)
    P.mas(cap(p, (0.0, 0.86, 0), (-0.36, 1.06, 0), 0.009, 0.007), ROBLE2)

    def vela(L, bom, m=CREMA3):
        cx, cy = np.mean([q[0] for q in L]), np.mean([q[1] for q in L])
        d = poli2(x, y, L)
        zz = bom * np.clip(-d / 0.11, 0, 1) ** 0.6 + 0 * cx * cy
        P.mas(np.maximum(d, np.abs(z - zz) - 0.007) * 0.8, m, 0.002)
        P.m = np.where((P.m == m) & (d < 0) & (np.abs(np.mod((x * 0.96 + y * 0.10) / 0.085, 1) - 0.5) < 0.05), CREMA2, P.m).astype(np.int8)

    vela([(-0.015, 0.50), (-0.50, 0.50), (-0.345, 1.045), (-0.015, 0.855)], 0.085)
    vela([(0.055, 0.50), (0.42, 0.485), (0.03, 0.98)], 0.060)
    vela([(0.46, 0.50), (0.665, 0.555), (0.06, 1.10)], 0.050)
    for a, b in (((0.0, 1.14, 0), (0.70, 0.545, 0)), ((0.0, 1.14, 0), (-0.46, 0.45, 0)), ((0.0, 1.05, 0), (0.05, 0.40, 0.11)), ((0.0, 1.05, 0), (-0.06, 0.40, 0.11)), ((0.0, 1.05, 0), (0.05, 0.40, -0.11)), ((0.0, 1.05, 0), (-0.06, 0.40, -0.11))):
        P.mas(cap(p, a, b, 0.0055), SOGA2)
    fl = poli2(x, y, [(0.0, 1.17), (-0.20, 1.205 - 0.0), (0.0, 1.245)])
    P.mas(np.maximum(fl, np.abs(z - 0.014 * np.sin(x * 40)) - 0.006) * 0.8, ROJO)
    P.mas(cap(p, (0, 1.16, 0), (0, 1.26, 0), 0.007), LATON)
    return P


CONTINENTES = [
    [(-17, 21), (-10, 34), (10, 37), (32, 31), (43, 12), (51, 11), (40, -5), (40, -16), (33, -28), (19, -35), (12, -17), (9, 4), (-8, 4)],  # África
    [(-9, 37), (-9, 43), (-2, 44), (-4, 48), (8, 54), (9, 57), (6, 62), (22, 71), (60, 69), (100, 77), (140, 73), (178, 68), (160, 60), (142, 54), (130, 42), (122, 31), (108, 20), (104, 2), (98, 16), (80, 8), (72, 21),
     (57, 25), (58, 20), (45, 13), (35, 30), (36, 37), (27, 37), (24, 38), (14, 41), (3, 42)],  # Europa y Asia
    [(-6, 50), (-3, 53), (-6, 57), (-3, 59), (1, 53), (1, 51)],  # Gran Bretaña
    [(-168, 66), (-140, 70), (-95, 72), (-80, 64), (-64, 60), (-55, 52), (-70, 43), (-81, 31), (-81, 25), (-90, 30), (-97, 26), (-95, 18), (-83, 10), (-100, 17), (-112, 26), (-124, 40), (-135, 58), (-160, 57)],  # Norteamérica
    [(-79, 9), (-60, 9), (-50, 0), (-35, -7), (-40, -22), (-57, -37), (-66, -52), (-74, -50), (-71, -18), (-81, -5)],  # Sudamérica
    [(114, -22), (130, -12), (142, -11), (153, -27), (147, -39), (131, -32), (115, -34)],  # Australia
    [(-50, 60), (-25, 70), (-20, 80), (-60, 80), (-55, 68)],  # Groenlandia
    [(-180, -70), (180, -70), (180, -90), (-180, -90)],  # Antártida
]


def globor(p):
    """globo terráqueo en su pie de caoba con meridiano de latón; 1.25 m"""
    x, y, z = p
    P = Pieza(x.shape)
    c = (0, 0.92, 0)
    P.mas(esf(p, c, 0.285), AZUL)
    a = 0.40
    gx, gy = x * np.cos(a) + (y - 0.92) * np.sin(a), -x * np.sin(a) + (y - 0.92) * np.cos(a)
    lon, lat = np.degrees(np.arctan2(gx, z)) + 2, np.degrees(np.arctan2(gy, np.hypot(gx, z)))
    tie = np.full(x.shape, 90.0, F)
    for L in CONTINENTES:
        for d in (-360, 0, 360):
            tie = np.minimum(tie, poli2(lon + d, lat, L))
    tie = tie + 1.2 * np.sin(lon * 0.55 + 2 * np.sin(lat * 0.4)) * np.sin(lat * 0.6)
    P.m = np.where((P.m == AZUL) & (tie < 0), np.where((np.abs(lat - 22) < 9) & (np.abs(lon - 15) < 45), AMAR, np.where(np.abs(lat) > 68, BLANCO, VERDECL)), P.m).astype(np.int8)
    P.d = np.where(P.d < 0.05, P.d - 0.007 * ss(1.0, -1.5, tie), P.d).astype(F)
    u, v = x * np.cos(a) + (y - 0.92) * np.sin(a), -x * np.sin(a) + (y - 0.92) * np.cos(a)
    P.mas(np.hypot(np.hypot(u, v) - 0.335, z) - 0.020, LATON)
    P.mas(cap(p, (-0.36 * np.sin(a), 0.92 + 0.36 * np.cos(a), 0), (0.36 * np.sin(a), 0.92 - 0.36 * np.cos(a), 0), 0.014), LATON)
    P.mas(np.maximum(np.abs(np.hypot(x, z) - 0.385) - 0.045, np.abs(y - 0.92) - 0.018), MADM, 0.006)
    for k in range(4):
        b = k * TAU / 4 + 0.78
        q = [(0.38 * np.cos(b), 0.91, 0.38 * np.sin(b)), (0.25 * np.cos(b), 0.52, 0.25 * np.sin(b)), (0.10 * np.cos(b), 0.40, 0.10 * np.sin(b))]
        P.mas(tira(p, q, [0.026, 0.024, 0.030], 0.02), MADM2)
    P.mas(np.maximum(np.hypot(x, z) - perfil(y, [0.06, 0.14, 0.22, 0.30, 0.38, 0.44], [0.11, 0.075, 0.045, 0.075, 0.060, 0.090]), np.maximum(0.05 - y, y - 0.45)), MADM, 0.01)
    for k in range(3):
        b = k * TAU / 3 + 0.5
        P.mas(tira(p, [(0, 0.12, 0), (0.20 * np.cos(b), 0.10, 0.20 * np.sin(b)), (0.30 * np.cos(b), 0.03, 0.30 * np.sin(b))], [0.055, 0.042, 0.034], 0.03), MADM2, 0.01)
    return P


# ---------------------------------------------------------------- el pub
@repetible(4.0)
def muropub(p):
    """pared del pub: zócalo de tablas verdes, piedra encalada, vigas negras y una repisa con platos y jarras; 4 x 3 m, se repite"""
    x, y, z = p
    R = Relieve(x.shape, CAL)
    b, idc = _mamposteria(R, x, y, 4.0, 3.0, 9, 9, 5.0, (CAL, CAL2, CAL), 0.0, 0.050)
    R.m = np.where(b < 0.010, CAL2, R.m).astype(np.int8)
    q = np.maximum(y - 1.06, 0.0 * x - 1)
    w = 4.0 / 20
    i = np.floor(x / w)
    dx = np.abs(x / w - i - 0.5) * w
    R.h = np.where(y < 1.06, 0.075 - 0.022 * ss(w / 2 - 0.014, w / 2, dx) + 0.002 * np.sin(x * 90 + 2 * np.sin(y * 5)), R.h).astype(F)
    R.m = np.where(q < 0, np.where(dx > w / 2 - 0.008, NEGRO, VERDE), R.m).astype(np.int8)
    R.capa(np.abs(y - 1.08) - 0.055, 0.125, MADM, 0.03)
    R.capa(np.abs(y - 0.07) - 0.09, 0.115, MADM2, 0.03)
    R.capa(np.abs(y - 2.88) - 0.14, 0.170, MADM2, 0.05)
    for sx in (0.0, 4.0):
        R.capa(np.maximum(np.abs(x - sx - 0.012 * np.sin(y * 4)) - 0.115, 1.10 - y), 0.150, MADM2, 0.04)
    R.capa(np.maximum(np.abs(x - 2.0) - 1.30, np.abs(y - 2.10) - 0.030), 0.190, ROBLE2, 0.03)
    for s in (-1, 1):
        R.capa(poli2(x, y, [(2.0 + s * 1.0 - 0.035, 2.08), (2.0 + s * 1.0 + 0.035, 2.08), (2.0 + s * 1.0 + 0.02, 1.88), (2.0 + s * 1.0 - 0.02, 1.88)]), 0.150, ROBLE2, 0.02)
    for k, (cx, m, m2) in enumerate(((1.02, AZUL, BLANCO), (1.72, BLANCO, AZUL), (2.42, ROJO, CREMA3))):
        d = np.hypot(x - cx, y - 2.36)
        R.capa(d - 0.215, 0.120, m, 0.05)
        R.capa(d - 0.150, 0.128, m2, 0.03)
        R.capa(np.maximum(np.hypot(x - cx, y - 2.36) - 0.075, 0), 0.0, m, 0.01)
        f = np.hypot(np.mod(np.arctan2(y - 2.36, x - cx) / (TAU / 6), 1) * 0.11 - 0.055, d - 0.095) - 0.028
        R.capa(f, 0.140, m, 0.02)
        R.capa(d - 0.032, 0.142, AMAR, 0.02)
    for cx, m in ((1.37, LATON), (2.07, CREMA2), (2.80, LATON), (3.05, CREMA2)):
        R.capa(rect(x, y, cx, 2.235, 0.150, 0.210, 0.02), 0.180, m, 0.05)
        R.capa(np.abs(np.hypot((x - cx - 0.085) * 1.1, y - 2.235) - 0.055) - 0.015, 0.170, m, 0.02)
    return talla(R, z, 0.0 * x - 1)


def barrar(p):
    """la barra del pub: tablas con molduras, tapa encerada, reposapiés de latón, tres tiradores de cerveza y dos jarras con espuma; 2.8 x 1.75 m"""
    x, y, z = p
    P = Pieza(x.shape)
    P.mas(cajar(p, (0, 0.52, 0), (1.32, 0.50, 0.24), 0.02), MADM)
    for k in range(4):
        cx = -0.975 + 0.65 * k
        P.mas(np.maximum(np.abs(rect(x, y, cx, 0.56, 0.52, 0.68, 0.03)) - 0.028, np.abs(z - 0.245) - 0.022), MADM2, 0.006)
        P.mas(np.maximum(np.abs(rect(x, y, cx, 0.56, 0.36, 0.52, 0.03)) - 0.010, np.abs(z - 0.245) - 0.014), ORO, 0.003)
        r = np.hypot(x - cx, y - 0.56)
        P.mas(np.maximum(r - 0.085 - 0.016 * np.cos(8 * np.arctan2(y - 0.56, x - cx)), np.abs(z - 0.24) - 0.022), LATON, 0.006)
    P.mas(cajar(p, (0, 0.07, 0.01), (1.36, 0.075, 0.27), 0.02), MADM2, 0.006)
    P.mas(cajar(p, (0, 1.075, 0.04), (1.42, 0.050, 0.36), 0.030) + 0.003 * np.sin(z * 90 + 2 * np.sin(x * 3)), ROBLE, 0.006)
    P.mas(cap(p, (-1.30, 0.20, 0.42), (1.30, 0.20, 0.42), 0.026), LATON)
    for s in (-1.1, 0, 1.1):
        P.mas(tira(p, [(s, 0.20, 0.42), (s, 0.20, 0.25)], [0.018, 0.018]), LATON, 0.01)
    for j, cx in enumerate((-0.42, -0.08, 0.26)):  # tiradores
        P.mas(cajar(p, (cx, 1.16, -0.02), (0.075, 0.050, 0.075), 0.02), LATON, 0.01)
        P.mas(cap(p, (cx, 1.18, -0.02), (cx + 0.01, 1.36, -0.03), 0.020, 0.016), LATON, 0.01)
        rr = perfil(y, [1.34, 1.38, 1.46, 1.58, 1.66, 1.70, 1.74], [0.022, 0.034, 0.028, 0.042, 0.034, 0.040, 0.018])
        P.mas(np.maximum(np.hypot(x - cx - 0.01, z + 0.03) - rr, np.maximum(1.34 - y, y - 1.74)), (BLANCO, ROJO, BLANCO)[j], 0.004)
        for yy in (1.42, 1.64):
            P.mas(np.hypot(np.hypot(x - cx - 0.01, z + 0.03) - 0.036, y - yy) - 0.008, LATON)
        P.mas(tira(p, [(cx, 1.19, 0.05), (cx, 1.20, 0.13), (cx, 1.13, 0.15)], [0.016, 0.016, 0.014], 0.01), LATON)
    for cx, cz in ((0.72, 0.12), (0.98, -0.02)):
        ro = np.hypot(x - cx, z - cz)
        P.mas(np.maximum(ro - 0.080 + 0.006 * np.abs(np.sin(np.arctan2(z - cz, x - cx) * 5)), np.abs(y - 1.225) - 0.105), AMAR, 0.004)
        P.mas(np.maximum(np.abs(np.hypot(x - cx - 0.095, y - 1.225) - 0.052) - 0.015, np.abs(z - cz) - 0.015), AMAR, 0.004)
        for k in range(6):
            a = k * 1.047
            P.mas(elip(p, (cx + 0.045 * np.cos(a), 1.335 + 0.010 * (k % 2), cz + 0.045 * np.sin(a)), (0.045, 0.034, 0.045)), BLANCO, 0.014)
        P.mas(elip(p, (cx, 1.355, cz), (0.055, 0.040, 0.055)), BLANCO, 0.014)
    return P


def chimeneap(p):
    """chimenea de granito del pub con leños ardiendo, dintel de una pieza y, encima, una roca de Treen de juguete y dos candeleros; 2.2 x 2.3 m"""
    x, y, z = p
    P = Pieza(x.shape)
    s0 = 0
    for s in (-1, 1):
        for j in range(4):
            hh = 0.40
            c = (s * (0.84 + 0.03 * np.sin(j * 2.1)), 0.20 + hh * j, 0.0)
            P.mas(cajar(p, c, (0.235, hh / 2 - 0.006, 0.30), 0.05) + 0.010 * ruido3(p, 7.0, j + s), GRAN if (j + s) % 2 else GRAN2, 0.006)
            s0 += 1
    P.mas(cajar(p, (0, 1.80, 0.02), (1.13, 0.20, 0.34), 0.06) + 0.014 * ruido3(p, 5.0, 3.0), GRAN)
    P.mas(cajar(p, (0, 2.06, 0.04), (1.22, 0.050, 0.40), 0.02) + 0.003 * np.sin(z * 80 + 2 * np.sin(x * 3)), MADM, 0.006)
    P.mas(np.maximum(np.abs(x) - 0.66, np.maximum(np.abs(y - 0.82) - 0.84, np.abs(z + 0.27) - 0.03)), NEGRO)
    P.mas(cajar(p, (0, 0.03, 0.12), (1.20, 0.045, 0.50), 0.02), GRAN2, 0.006)
    _granito(P, p, 40.0, 5.0, 0.0)
    # morillos, leños y brasas
    for s in (-1, 1):
        P.mas(tira(p, [(s * 0.36, 0.08, 0.20), (s * 0.36, 0.40, 0.22)], [0.022, 0.022]), HIERRO)
        P.mas(esf(p, (s * 0.36, 0.44, 0.22), 0.040), LATON)
        P.mas(cap(p, (s * 0.36, 0.14, 0.20), (s * 0.36, 0.14, -0.16), 0.018), HIERRO)
    for a, b, r in (((-0.46, 0.22, 0.06), (0.44, 0.20, 0.10), 0.075), ((-0.40, 0.24, -0.08), (0.46, 0.25, -0.06), 0.080), ((-0.30, 0.37, 0.03), (0.34, 0.35, -0.01), 0.070)):
        P.mas(cap(p, a, b, r) + 0.008 * np.sin(np.arctan2(z - a[2], y - a[1]) * 6 + x * 5), MADM2)
        P.mas(np.maximum(cap(p, a, b, r - 0.012), np.minimum(np.abs(x - a[0] + r * 0.9), np.abs(x - b[0] - r * 0.9)) - 0.022), CREMA2)
    P.mas(elip(p, (0, 0.09, 0.0), (0.50, 0.060, 0.20)) + 0.016 * ruido3(p, 16, 2.0), NARANJA, 0.01)
    # encima de la repisa: la roca de juguete y dos candeleros
    P.mas(elip(p, (0, 2.255, 0.06), (0.190, 0.085, 0.120)) + 0.010 * ruido3(p, 12, 1.0), GRAN3, 0.004)
    P.mas(elip(p, (0, 2.325, 0.06), (0.140, 0.060, 0.095)) + 0.008 * ruido3(p, 12, 4.0), GRAN, 0.004)
    P.mas(cajar(p, (0, 2.140, 0.06), (0.200, 0.030, 0.120), 0.014), GRAN2, 0.004)
    for s in (-1, 1):
        cx = s * 0.72
        P.mas(np.maximum(np.hypot(x - cx, z - 0.06) - perfil(y, [2.11, 2.13, 2.17, 2.24, 2.30, 2.32], [0.080, 0.070, 0.022, 0.026, 0.022, 0.048]), np.maximum(2.11 - y, y - 2.325)), LATON, 0.004)
        P.mas(cap(p, (cx, 2.33, 0.06), (cx, 2.50, 0.06), 0.022, 0.020), CREMA3, 0.004)
        P.mas(elip(p, (cx, 2.565, 0.06), (0.018, 0.045, 0.018)), AMAR, 0.008)
    return P


# ---------------------------------------------------------------- la maniobra, por piezas (cada una se coloca y se mueve en la escena)
def palor(p):
    """tronco largo y recto para las grúas: 12 m a lo largo de y, con cercos de hierro, nudos y la corteza rascada"""
    x, y, z = p
    P = Pieza(x.shape)
    an = np.arctan2(z, x)
    r = 0.215 - 0.085 * ss(0, 12, y) + 0.010 * np.sin(4 * an + 1.3 * np.sin(y * 1.7)) + 0.006 * np.sin(9 * an + 2 * np.sin(y * 2.9)) + 0.010 * np.sin(y * 2.1) * np.sin(an + y)
    P.mas(np.maximum((np.hypot(x, z) - r) * 0.85, np.abs(y - 6) - 6), MADM, 0.02)
    P.m = np.where((np.sin(3 * an + 2.2 * np.sin(y * 1.1)) > 0.55), MADM2, P.m).astype(np.int8)
    for k, (yy, a) in enumerate(((1.3, 0.4), (2.9, 2.2), (4.4, 4.0), (6.1, 1.1), (7.7, 5.2), (9.3, 2.9), (10.6, 0.2))):  # nudos
        rr = 0.215 - 0.085 * ss(0, 12, yy)
        P.mas(elip(p, (rr * np.cos(a), yy, rr * np.sin(a)), (0.055, 0.075, 0.055)), MADM2, 0.03)
        P.menos(esf(p, ((rr + 0.045) * np.cos(a), yy, (rr + 0.045) * np.sin(a)), 0.028), 0.01, NOGAL2)
    for yy in (0.45, 0.62, 3.6, 7.2, 10.1):
        rr = 0.215 - 0.085 * ss(0, 12, yy)
        P.mas(np.maximum(np.hypot(x, z) - rr - 0.030, np.abs(y - yy) - 0.055), HIERRO, 0.004)
        P.mas(cajar(p, (0, yy, rr + 0.035), (0.045, 0.040, 0.030), 0.01), HIERRO, 0.004)
    P.mas(cajar(p, (0, 0.05, 0), (0.42, 0.08, 0.34), 0.03) + 0.006 * np.sin(x * 40 + 2 * np.sin(z * 9)), MADM2, 0.02)
    return P


def lazor(p):
    """la atadura del cruce de dos troncos: vueltas de soga en cruz, con los cabos sueltos"""
    x, y, z = p
    P = Pieza(x.shape)
    ro, a = np.hypot(x, z), np.arctan2(z, x)
    for k in range(8):
        yy = -0.27 + 0.077 * k
        P.mas(np.hypot(ro - 0.33 - 0.03 * np.cos(2 * a), y - yy - 0.06 * np.sin(2 * a + k)) - 0.044 - 0.005 * np.sin(a * 22 + y * 60), SOGA if k % 2 else SOGA2)
    for s in (-1, 1):
        for k in range(3):
            w = z * 0.75 + s * y * 0.66
            u = y * 0.75 - s * z * 0.66
            P.mas(np.hypot(np.hypot(x, u) - 0.385 - 0.012 * k, w - 0.075 * (k - 1)) - 0.040 - 0.004 * np.sin(np.arctan2(u, x) * 24), SOGA2 if k % 2 else SOGA)
    _soga(P, p, [(0.33, -0.18, 0.10), (0.40, -0.55, 0.12), (0.34, -0.86, 0.10)], 0.040)
    _soga(P, p, [(-0.30, -0.20, 0.16), (-0.36, -0.48, 0.20)], 0.040, SOGA2)
    P.mas(esf(p, (0.34, -0.90, 0.10), 0.062) + 0.010 * np.sin(a * 9), SOGA, 0.01)
    return P


def motonr(p):
    """motón de abajo: caja de madera con tres roldanas, herrajes y gancho grande; el gancho agarra en (0, 0, 0) y mide 1.35 m"""
    x, y, z = p
    P = Pieza(x.shape)
    c = 0.92
    q = np.maximum(elip(p, (0, c, 0), (0.36, 0.42, 0.60)), np.abs(z) - 0.25)
    P.mas(q + 0.0022 * np.sin(y * 74 + 3 * np.sin(x * 7)), MADM, 0.01)
    for zz in (-0.135, 0.0, 0.135):
        P.menos(np.maximum(np.abs(z - zz) - 0.042, elip(p, (0, c, 0), (0.60, 0.36, 0.60))), 0.008, NOGAL2)
        P.mas(np.maximum(np.hypot(x, y - c) - 0.285 - 0.02 * ss(0.012, 0.03, np.abs(z - zz)), np.abs(z - zz) - 0.034), LATON)
    P.mas(np.maximum(np.hypot(x, y - c) - 0.060, np.abs(z) - 0.300), HIERRO)
    for s in (-1, 1):
        P.mas(cajar(p, (0, c - 0.03, s * 0.262), (0.055, 0.46, 0.016), 0.008), HIERRO, 0.004)
        P.mas(esf(p, (0, c, s * 0.300), 0.072), HIERRO, 0.01)
    P.mas(cajar(p, (0, c - 0.49, 0), (0.060, 0.028, 0.270), 0.010), HIERRO, 0.01)
    g = [(0, 0.46, 0), (0, 0.30, 0), (0.17, 0.17, 0), (0.20, 0.0, 0), (0.12, -0.15, 0), (-0.04, -0.19, 0), (-0.17, -0.10, 0), (-0.21, 0.06, 0)]
    P.mas(tira(p, g, [0.058, 0.060, 0.068, 0.078, 0.080, 0.072, 0.056, 0.030], 0.03), HIERRO)
    P.mas(np.hypot(np.hypot(x, z) - 0.075, y - 0.36) - 0.030, HIERRO, 0.004)
    return P


def motonrr(p):
    """motón de arriba, colgado del cruce por una estrenca de cuerda: la caja, en (0, 0, 0)"""
    x, y, z = p
    P = Pieza(x.shape)
    q = np.maximum(elip(p, (0, 0, 0), (0.34, 0.40, 0.60)), np.abs(z) - 0.25)
    P.mas(q + 0.0022 * np.sin(y * 74 + 3 * np.sin(x * 7)), MADM, 0.01)
    for zz in (-0.135, 0.0, 0.135):
        P.menos(np.maximum(np.abs(z - zz) - 0.042, elip(p, (0, 0, 0), (0.60, 0.34, 0.60))), 0.008, NOGAL2)
        P.mas(np.maximum(np.hypot(x, y) - 0.270 - 0.02 * ss(0.012, 0.03, np.abs(z - zz)), np.abs(z - zz) - 0.034), LATON)
    P.mas(np.maximum(np.hypot(x, y) - 0.055, np.abs(z) - 0.300), HIERRO)
    for s in (-1, 1):
        P.mas(cajar(p, (0, 0.03, s * 0.262), (0.050, 0.42, 0.016), 0.008), HIERRO, 0.004)
    _soga(P, p, [(0.0, 0.40, 0.20), (0.02, 0.62, 0.10), (0.0, 0.86, 0.0)], 0.048)
    _soga(P, p, [(0.0, 0.40, -0.20), (-0.02, 0.62, -0.10), (0.0, 0.86, 0.0)], 0.048, SOGA2)
    return P


def palancar(p):
    """barra de hierro de los marineros: 2.8 m a lo largo de x, con la punta aplastada y torcida (en x = 0)"""
    x, y, z = p
    P = Pieza(x.shape)
    fl = ss(0.42, 0.06, x)
    yc = 0.075 * ss(0.34, 0.0, x) ** 2
    d = np.maximum(np.hypot((y - yc) * (1 + 1.3 * fl), z * (1 - 0.42 * fl)) - 0.040, np.abs(x - 1.4) - 1.4)
    P.mas(d * 0.75, HIERRO)
    P.mas(np.maximum(np.hypot(y, z) - 0.052, np.abs(x - 2.74) - 0.05), HIERRO, 0.02)
    for k in range(5):  # empuñadura de cuerda
        P.mas(np.hypot(np.hypot(y, z) - 0.050, x - 2.20 - 0.052 * k) - 0.026, SOGA if k % 2 else SOGA2)
    return P


def plumar(p):
    """pluma de ganso para escribir: la punta en el origen, 1 m de alto, con las barbas abiertas en dos sitios"""
    x, y, z = p
    P = Pieza(x.shape)
    xc = 0.16 * y ** 2
    P.mas(np.maximum(np.hypot(x - xc, z) - 0.013 - 0.004 * (1 - y), np.abs(y - 0.5) - 0.48), CREMA)
    P.mas(cap(p, (0, 0.0, 0), (0.004, 0.10, 0), 0.004, 0.018), NOCHE)
    an = 0.135 * ss(0.24, 0.42, y) * np.maximum(1 - ss(0.66, 1.02, y), 0) ** 0.7
    corte = 0.030 * np.maximum(0, 1 - np.abs(y - 0.55) / 0.030) + 0.040 * np.maximum(0, 1 - np.abs(y - 0.78) / 0.026)
    u = x - xc
    ho = np.where(u > 0, u / 1.0, -u / 0.62)
    P.mas(np.maximum(np.maximum(ho - an + corte + 0.006 * np.sin(y * 90 - ho * 60), np.abs(z + 0.10 * u * u) - 0.010 - 0.004 * np.sin(y * 70 - ho * 90)), np.maximum(0.24 - y, y - 1.0)) * 0.6, BLANCO, 0.004)
    return P


def coronar(p):
    """moneda de oro con una corona en relieve por las dos caras: 1 m de diámetro (se encoge en la escena)"""
    x, y, z = p
    P = Pieza(x.shape)
    r, a = np.hypot(x, y), np.arctan2(y, x)
    w = np.abs(z)
    P.mas(np.maximum(r - 0.5 - 0.004 * np.cos(a * 90), w - 0.050), ORO)
    P.mas(np.maximum(np.abs(r - 0.465) - 0.030, w - 0.070), ORO, 0.012)
    b = (a / TAU * 44) % 1 - 0.5  # cuentas del borde
    P.mas(np.hypot(np.hypot((r - 0.405), b * TAU * 0.405 / 44), w - 0.050) - 0.017, ORO, 0.006)
    # la corona: banda, cinco puntas con bolas y arcos
    P.mas(np.maximum(cajar((x, y + 0.15, 0 * z), (0, 0, 0), (0.215, 0.050, 1), 0.012), w - 0.078), ORO, 0.012)
    for k in range(5):
        cx = -0.19 + 0.095 * k
        h = 0.13 + 0.05 * (k % 2 == 0) + 0.03 * (k == 2)
        P.mas(np.maximum(np.maximum(np.abs(x - cx * (1 + 0.25 * (y + 0.1) / 0.2)) - 0.052 * (1 - (y + 0.10) / h), -0.11 - y), w - 0.074), ORO, 0.010)
        P.mas(np.hypot(np.hypot(x - cx * (1 + 0.25 * h / 0.2), y - h + 0.085), w - 0.058) - 0.030, ORO, 0.008)
    for k in range(4):
        P.mas(np.hypot(np.hypot(x + 0.15 - 0.10 * k, y + 0.15), w - 0.076) - 0.020, ROJO if k % 2 else AZUL, 0.002)
    return P


# ---------------------------------------------------------------- el cabo de la costa: pared de granito con hierba encima que baja hacia la punta
def _alto_cabo(x):
    return 4.7 - 0.052 * np.maximum(0, x + 4.0) ** 1.55


def _cabo():
    r = np.random.default_rng(23)
    L = []
    for j, (cz, dz) in enumerate(((0.70, -0.35), (0.10, 0.0), (-0.80, 0.30))):
        x = -9.0
        while x < 8.6:
            w = r.uniform(0.55, 1.75)
            cx = x + w / 2
            H = float(_alto_cabo(cx)) * (1.0 if j else r.uniform(0.35, 0.92)) + r.uniform(-0.45, 0.20) + dz
            sale = r.uniform(-0.38, 0.42)
            y = -0.5
            while y < H:
                a = r.uniform(0.9, 2.6)
                if H - y - a < 0.5:
                    a = H - y + 0.1
                k = 1.0 - 0.16 * max(0.0, y / max(H, 0.5))
                L.append((cx + r.uniform(-0.06, 0.06), y + a / 2, cz + sale - 0.30 * max(y, 0) / 4.7 + r.uniform(-0.10, 0.10), w * 0.57 * k, a / 2 + 0.06, 0.80 * r.uniform(0.85, 1.1), r.uniform(0, 6), y + a >= H - 0.02))
                y += a
            x += w * 0.92
    # agujas sueltas en la punta y escollos al pie
    for cx, cz, h, w in ((8.9, 0.1, 1.7, 0.85), (9.7, 0.3, 0.8, 0.75), (-6.4, 1.9, 0.5, 1.0), (-1.2, 2.1, 0.45, 0.9), (3.4, 2.0, 0.6, 1.0), (6.6, 1.8, 0.4, 0.8)):
        y = -0.5
        while y < h:
            a = r.uniform(0.6, 1.1)
            L.append((cx, y + a / 2, cz, w * 0.52, a / 2 + 0.05, w * 0.5, r.uniform(0, 6), False))
            y += a
    return L


_CABO = _cabo()


def cabor(p):
    """cabo de Cornualles visto de lado: pared de bloques de granito con juntas, prado encima, escollos y espuma al pie; 19 x 5.6 m (se agranda en la escena)"""
    x, y, z = p
    P = Pieza(x.shape)
    for i, (cx, cy, cz, bx, by, bz, s, _t) in enumerate(_CABO):
        P.mas(_bloque(p, (cx, cy, cz), (bx, by, bz), 0.24, s, 0.10), (GRAN, GRAN, GRAN2, GRAN3)[i % 4], 0.10)
    P.d = (P.d + 0.10 * ruido3(p, 1.1) + 0.04 * ruido3(p, 2.7, 1.0)).astype(F)
    _granito(P, p, 13.0, 1.0, 0.62, 0.0)
    P.m = np.where(y < 0.42 + 0.10 * np.sin(x * 2.3) * np.sin(z * 2.9), MICA, P.m).astype(np.int8)  # la marca de la marea
    # el prado: un manto que cuelga un poco por delante, con matas
    H = _alto_cabo(x)
    borde = 0.55 + 0.30 * np.sin(x * 1.3 + 0.6) * np.sin(x * 0.57)
    man = smax(np.abs(y - (H + 0.10 - 0.16 * ss(borde - 0.5, borde + 0.35, z) * (z - borde + 0.5) + 0.06 * ruido3(p, 1.4, 2.0))) - 0.24, z - borde - 0.22 - 0.10 * np.sin(x * 4.1), 0.16)
    man = smax(smax(man, -z - 1.55, 0.2), np.abs(x + 1.9) - 7.4, 0.3)
    P.mas(man.astype(F) * 0.8, HIERBA2, 0.05)
    P.m = np.where((P.m == HIERBA2) & (ruido3(p, 1.2, 4.0) < -0.12), HIERBA, P.m).astype(np.int8)
    r = np.random.default_rng(4)
    M = np.stack([r.uniform(-8.6, 4.6, 46), np.zeros(46), r.uniform(-1.0, 0.55, 46)], 1)
    M[:, 1] = _alto_cabo(M[:, 0]) + 0.34
    P.mas(motas(p, M.astype(F), r.uniform(0.10, 0.24, 46).astype(F), 0.06, 3, 1.0), HIERBA, 0.04)
    # repisas verdes en la pared
    rep = np.zeros(x.shape, bool)
    for cx, cy, cz, bx, by, bz, s, _t in _CABO:
        rep |= (y > cy + by - 0.10) & (y < cy + by + 0.06) & (np.abs(x - cx) < bx) & (np.abs(z - cz) < bz + 0.1)
    P.m = np.where(rep & (y > 0.9) & (ruido3(p, 0.8, 3.0) > 0.05) & ((P.m == GRAN) | (P.m == GRAN2) | (P.m == GRAN3)), HIERBA, P.m).astype(np.int8)
    # espuma alrededor
    es = smax(np.abs(y + 0.02) - 0.075, P.d - 0.30 - 0.16 * ruido3(p, 1.6, 5.0), 0.05)
    P.mas(es.astype(F), BLANCO, 0.0)
    return P


# ---------------------------------------------------------------- una oveja
_ro = np.random.default_rng(12)
_ou = _ro.normal(size=(74, 3))
_ou /= np.linalg.norm(_ou, axis=1)[:, None]
_LANA = np.concatenate([_ou * np.array([0.40, 0.27, 0.27]) + np.array([0, 0.56, 0]), _ro.uniform(0.085, 0.125, (74, 1))], axis=1).astype(F)


def ovejar(p):
    """oveja de caricatura mirando a +x: lana de rizos, cara y patas negras; 1.1 x 0.95 m"""
    x, y, z = p
    P = Pieza(x.shape)
    for a in (-1, 1):
        for b in (-0.24, 0.24):
            P.mas(cap(p, (b, 0.42, a * 0.13), (b + 0.01, 0.03, a * 0.14), 0.045, 0.04), NEGRO, 0.0)
    P.mas(smin(elip(p, (0, 0.56, 0), (0.40, 0.27, 0.27)), motas(p, _LANA[:, :3], _LANA[:, 3], 0.03, 3, 1.0), 0.03), CREMA3, 0.0)
    P.mas(elip(p, (0.47, 0.76, 0), (0.17, 0.125, 0.12)), NEGRO, 0.0)
    for a in (-1, 1):
        P.mas(elip(p, (0.38, 0.82, a * 0.15), (0.045, 0.035, 0.10)), NEGRO, 0.02)
        P.mas(esf(p, (0.55, 0.81, a * 0.082), 0.036), BLANCO, 0.0)
        P.mas(esf(p, (0.578, 0.815, a * 0.094), 0.017), NEGRO, 0.0)
    P.mas(motas(p, np.array([[0.38, 0.90, 0.0], [0.34, 0.88, 0.07], [0.34, 0.88, -0.07]], F), np.array([0.08, 0.07, 0.07], F), 0.03, 3, 1.0), CREMA3, 0.0)
    P.mas(esf(p, (-0.45, 0.62, 0), 0.075), CREMA3, 0.02)
    return P


# ---------------------------------------------------------------- la gaviota que se ríe
def gaviotar(p):
    """gaviota de pie, riéndose con el pico abierto, mirando a +x; 0.62 de largo x 0.52 de alto"""
    x, y, z = p
    P = Pieza(x.shape)
    # patas y pies palmeados
    for a in (-1, 1):
        P.mas(cap(p, (0.0, 0.20, a * 0.045), (0.012, 0.018, a * 0.055), 0.013, 0.012), NARANJA, 0.0)
        P.mas(smax(elip(p, (0.040, 0.012, a * 0.058), (0.060, 0.016, 0.042)), -y - 0.002, 0.004), NARANJA, 0.004)
    # cuerpo de huevo, pecho hinchado y cola
    P.mas(smin(elip(p, (-0.01, 0.265, 0), (0.185, 0.112, 0.108)), elip(p, (0.095, 0.290, 0), (0.105, 0.108, 0.098)), 0.05), BLANCO, 0.0)
    P.mas(smax(elip(p, (-0.235, 0.285, 0), (0.115, 0.028, 0.062)), -x - 0.335, 0.01), BLANCO, 0.03)
    # cuello y cabeza
    P.mas(cap(p, (0.125, 0.315, 0), (0.155, 0.430, 0), 0.075, 0.060), BLANCO, 0.045)
    P.mas(elip(p, (0.172, 0.462, 0), (0.078, 0.068, 0.066)), BLANCO, 0.02)
    # alas plegadas: gris azulado, con las plumas marcadas y las puntas negras cruzadas detrás
    for a in (-1, 1):
        q = _gira(p, (-0.045, 0.300, a * 0.092), 0.10)
        w = elip(q, (0, 0, 0), (0.200, 0.080, 0.036)) + 0.006 * np.abs(np.sin(q[0] * 34 + 9 * q[1])) * (q[0] < 0.08)
        P.mas(w, METAL, 0.004)
        for i in range(3):
            P.mas(cap(p, (-0.170, 0.300 - 0.016 * i, a * (0.080 - 0.006 * i)), (-0.345 + 0.030 * i, 0.302 - 0.026 * i, a * 0.026), 0.024, 0.008), NEGRO, 0.004)
    # pico abierto de par en par: arriba con gancho, abajo caído; dentro, rojo
    P.mas(tira(p, [(0.225, 0.476, 0), (0.300, 0.505, 0), (0.352, 0.508, 0)], [0.026, 0.021, 0.011]), AMAR, 0.004)
    P.mas(cap(p, (0.350, 0.508, 0), (0.362, 0.488, 0), 0.010, 0.006), AMAR, 0.006)
    P.mas(tira(p, [(0.220, 0.440, 0), (0.280, 0.400, 0), (0.325, 0.376, 0)], [0.024, 0.018, 0.009]), AMAR, 0.004)
    P.mas(esf(p, (0.292, 0.390, 0), 0.0165), ROJO, 0.002)
    P.mas(cap(p, (0.225, 0.458, 0), (0.262, 0.450, 0), 0.026, 0.012), ROJO, 0.0)
    # ojos con párpado de risa
    for a in (-1, 1):
        P.mas(esf(p, (0.196, 0.482, a * 0.046), 0.0300), AMAR, 0.0)
        P.mas(esf(p, (0.205, 0.485, a * 0.062), 0.0205), NEGRO, 0.0)
    return P


# ---------------------------------------------------------------- el mortero de la broma: «or you fire him!»
def morteror(p):
    """cañón gordo de caricatura apuntando al cielo sobre su cureña roja con cuatro ruedas; 1.9 de ancho x 1.72 de alto; la boca (y = 1.72) es un disco negro"""
    x, y, z = p
    P = Pieza(x.shape)
    r = np.hypot(x, z)
    # el tubo: panza abajo, cuello y labio arriba, con sus aros
    P.mas(_tubo_mortero(r, y), NOCHE, 0.0)
    for yy, rr, g in ((0.62, 0.660, 0.045), (1.06, 0.622, 0.038), (1.44, 0.588, 0.038)):
        P.mas(np.hypot(r - rr, y - yy) - g, ORO, 0.0)
    P.mas(np.hypot(r - 0.655, y - 1.655) - 0.080, ORO, 0.0)
    # la boca, honda y negra
    P.menos(np.maximum(r - 0.520, 1.655 - y), 0.02, NEGRO)
    # muñones y ancla dorada en el frente
    for a in (-1, 1):
        P.mas(np.maximum(np.hypot(y - 0.72, z) - 0.115, np.abs(x - a * 0.72) - 0.17), HIERRO, 0.01)
        P.mas(np.hypot(np.hypot(y - 0.72, z) - 0.115, x - a * 0.86) - 0.022, ORO, 0.0)
    q = (x, y - 1.24, z - 0.605)
    an = np.minimum(np.minimum(cap(q, (0, 0.11, 0), (0, -0.10, 0.01), 0.018, 0.018), cap(q, (-0.055, 0.075, 0), (0.055, 0.075, 0), 0.015, 0.015)), np.hypot(np.hypot(q[0], q[1] - 0.135) - 0.026, q[2]) - 0.011)
    an = np.minimum(an, tira(q, [(-0.095, -0.045, 0.0), (-0.06, -0.095, 0.005), (0.0, -0.112, 0.012), (0.06, -0.095, 0.005), (0.095, -0.045, 0.0)], [0.012, 0.016, 0.019, 0.016, 0.012]))
    P.mas(an, ORO, 0.006)
    # la cureña: dos gualderas rojas escalonadas con filo dorado y ruedas
    for a in (-1, 1):
        g = np.minimum(cajar(p, (a * 0.80, 0.42, 0.0), (0.085, 0.24, 0.62), 0.03), cajar(p, (a * 0.80, 0.62, -0.05), (0.085, 0.20, 0.36), 0.03))
        P.mas(g, ROJO, 0.0)
        P.mas(cajar(p, (a * 0.80, 0.655, 0.46), (0.095, 0.022, 0.16), 0.01), ORO, 0.0)
        P.mas(cajar(p, (a * 0.80, 0.825, -0.05), (0.095, 0.022, 0.37), 0.01), ORO, 0.0)
        for b in (-0.42, 0.42):
            ru = np.hypot(y - 0.20, z - b)
            P.mas(smax(ru - 0.200, np.abs(x - a * 0.955) - 0.062, 0.02), ROBLE, 0.0)
            P.mas(np.maximum(np.abs(ru - 0.196) - 0.016, np.abs(x - a * 0.955) - 0.068), HIERRO, 0.0)
            P.mas(elip(p, (a * 1.01, 0.20, b), (0.045, 0.062, 0.062)), ORO, 0.0)
    P.mas(cajar(p, (0, 0.28, 0.42), (0.78, 0.05, 0.05), 0.02), MADM, 0.0)
    P.mas(cajar(p, (0, 0.28, -0.42), (0.78, 0.05, 0.05), 0.02), MADM, 0.0)
    # el oído, por donde entra la mecha
    P.mas(np.hypot(np.hypot(x - 0.42, z - 0.42) - 0.055, y - 0.60) - 0.022, ORO, 0.0)
    return P


def _tubo_mortero(r, y):
    pts = [(0.30, 0.0), (0.32, 0.36), (0.46, 0.58), (0.70, 0.655), (1.02, 0.620), (1.36, 0.572), (1.52, 0.582), (1.60, 0.660), (1.72, 0.690)]
    ys, rs = np.array([a for a, _ in pts]), np.array([b for _, b in pts])
    R = np.interp(y, ys, rs)
    return smax((r - R) * 0.86, np.maximum(0.30 - y, y - 1.72), 0.03)


FIG = {'morteror': morteror, 'gaviotar': gaviotar, 'cabor': cabor, 'ovejar': ovejar, 'coronar': coronar, 'palor': palor, 'lazor': lazor, 'motonr': motonr, 'motonrr': motonrr, 'palancar': palancar, 'plumar': plumar,
       'peldanor': peldanor, 'cofrer': cofrer, 'candador': candador, 'arcor': arcor, 'cubiertar': cubiertar, 'bordar': bordar, 'timonr': timonr, 'canonr': canonr, 'mastilr': mastilr,
       'muroalm': muroalm, 'mesaalm': mesaalm, 'barquitor': barquitor, 'globor': globor, 'muropub': muropub, 'barrar': barrar, 'chimeneap': chimeneap}
PARTES = {
    'morteror': {'esc': 1.6, 'cajas': [((-1.12, -0.02, -0.80), (1.12, 1.84, 0.86), 1.8, 16000)]},
    'gaviotar': {'esc': 0.45, 'cajas': [((-0.40, -0.01, -0.17), (0.40, 0.57, 0.17), 0.6, 9000)]},
    'cabor': {'esc': 9.0, 'cajas': [((-9.9, -0.5, -2.2), (10.4, 6.0, 2.8), 9.0, 46000)]},
    'ovejar': {'esc': 0.9, 'cajas': [((-0.62, -0.02, -0.42), (0.72, 1.06, 0.42), 1.1, 1100)]},
    'coronar': {'esc': 1.0, 'cajas': [((-0.52, -0.52, -0.10), (0.52, 0.52, 0.10), 1.1, 5000)]},
    'palor': {'esc': 3.0, 'cajas': [((-0.46, -0.06, -0.40), (0.46, 12.04, 0.40), 2.2, 26000)]},
    'lazor': {'esc': 1.2, 'cajas': [((-0.52, -1.02, -0.52), (0.52, 0.52, 0.52), 1.2, 20000)]},
    'motonr': {'esc': 1.2, 'cajas': [((-0.44, -0.32, -0.42), (0.44, 1.42, 0.42), 1.2, 30000)]},
    'motonrr': {'esc': 1.2, 'cajas': [((-0.42, -0.50, -0.42), (0.42, 0.98, 0.42), 1.2, 26000)]},
    'palancar': {'esc': 1.0, 'cajas': [((-0.04, -0.12, -0.12), (2.86, 0.16, 0.12), 0.8, 8000)]},
    'plumar': {'esc': 0.6, 'cajas': [((-0.14, -0.02, -0.06), (0.36, 1.04, 0.06), 0.5, 14000)]},
    'peldanor': {'esc': 1.7, 'cajas': [((-0.35, -0.12, -0.80), (4.35, 3.70, 0.78), 2.0, 60000)]},
    'cofrer': {'esc': 0.6, 'cajas': [((-0.36, -0.01, -0.46), (0.36, 0.72, 0.26), 0.5, 20000)]},
    'candador': {'esc': 0.7, 'cajas': [((-0.38, -0.02, -0.16), (0.38, 0.70, 0.18), 0.5, 20000)]},
    'arcor': {'esc': 0.6, 'cajas': [((-0.24, -0.06, -0.07), (0.24, 0.58, 0.07), 0.5, 5000)]},
    'cubiertar': {'esc': 1.6, 'cajas': [((0, 0, -0.03), (3.0, 3.0, 0.07), 4.0, 2000)]},
    'bordar': {'esc': 1.4, 'cajas': [((0, -0.03, -0.12), (3.2, 1.46, 0.30), 1.4, 60000)]},
    'timonr': {'esc': 1.0, 'cajas': [((-0.75, -0.02, -0.48), (0.75, 1.80, 0.28), 0.9, 40000)]},
    'canonr': {'esc': 1.0, 'cajas': [((-1.02, -0.02, -0.48), (1.16, 0.86, 0.48), 0.9, 40000)]},
    'mastilr': {'esc': 1.4, 'cajas': [((-0.72, -0.03, -0.32), (0.72, 5.22, 0.66), 1.6, 50000)]},
    'muroalm': {'esc': 1.8, 'cajas': [((0, 0, -0.03), (3.2, 4.62, 0.32), 4.0, 9000)]},
    'mesaalm': {'esc': 1.2, 'cajas': [((-1.26, -0.02, -0.56), (1.26, 1.38, 0.56), 1.0, 60000)]},
    'barquitor': {'esc': 0.7, 'cajas': [((-0.58, -0.01, -0.18), (0.74, 1.29, 0.18), 0.6, 50000)]},
    'globor': {'esc': 0.8, 'cajas': [((-0.46, -0.01, -0.46), (0.46, 1.33, 0.46), 0.8, 24000)]},
    'muropub': {'esc': 1.8, 'cajas': [((0, 0, -0.03), (4.0, 3.04, 0.22), 4.0, 9000)]},
    'barrar': {'esc': 1.2, 'cajas': [((-1.46, -0.02, -0.36), (1.46, 1.78, 0.50), 1.0, 60000)]},
    'chimeneap': {'esc': 1.4, 'cajas': [((-1.30, -0.03, -0.36), (1.30, 2.64, 0.66), 1.4, 60000)]},
}
TEXTURA = {'morteror': 300, 'gaviotar': 620, 'cabor': 62, 'ovejar': 240, 'coronar': 260, 'palor': 130, 'lazor': 520, 'motonr': 520, 'motonrr': 520, 'palancar': 300, 'plumar': 900, 'peldanor': 300, 'cofrer': 700, 'candador': 700, 'arcor': 500, 'bordar': 420, 'timonr': 520, 'canonr': 480, 'mastilr': 300, 'mesaalm': 440, 'barquitor': 900, 'globor': 600, 'barrar': 420, 'chimeneap': 400}
PLANAS = {
    'cubiertar': (((0, 0, -0.03), (3.0, 3.0, 0.07)), 0.0030),
    'muroalm': (((0, 0, -0.03), (3.2, 4.62, 0.32)), 0.0032),
    'muropub': (((0, 0, -0.03), (4.0, 3.04, 0.22)), 0.0034),
}
