# Esculturas del vídeo 16 (la silla trampa del rey de Dinamarca): la silla con sus brazos de hierro, el mecanismo por dentro
# (depósito, tubos, fuelle y bocina), el palacio (tapices, ventanales, suelo de mármol, leones de plata, trono de cuernos de
# narval), el castillo por fuera, la gruta del vino de Austria y los tres trastos de la comparación. Las usa esculpir.py.
import numpy as np

from barro import F, Pieza, cajar, cap, elip, esf, motas, perfil, poli2, segm2, smax, smin, ss, tira  # noqa: F401
from figuras_tubo import (AMAR, AZUL, BLANCO, BRONCE, CELESTE, CREMA, CREMA2, CREMA3, CRISTAL, GOMA, GRANATE, HOJA, HORM, HORM2, JUNTA, LUZ, METAL, MORADO, NARANJA, NEGRO, NOCHE,  # noqa: F401
                          ORO, PIZARRA, QUESO, ROBLE, ROBLE2, ROJO, ROSA, TELA, TELA2, VERDE, VERDE2, VERDECL, VIDRIO, YESO, YESO2, azar, losetas, rect, repetible, talla, texto)
from figuras_tubo import COLOR as _COLOR
from figuras_wei import Relieve

(TERC, TERC2, NOGAL, NOGAL2, HIERRO, LATON, CUERO, CUERO2, COBRE, AGUA, PLATA, PLATA2, MARFIL, MARMB, MARMB2, MARMN, MARMN2, ESMALTE, ARMINO, LADD, LADD2, COBREV, ARENISCA, CERA, VINO, ROCAG, PETROL) = range(100, 127)
CIELOT, ROSAP, MUSGO, MUSGO2 = 90, 91, 92, 93
COLOR = {
    **_COLOR,
    TERC: ('#2c0410', '#7a0c22', '#c01e38', '#f4788a'), TERC2: ('#5a2208', '#b8741c', '#f0bc4c', '#fff0b0'), NOGAL: ('#1e0e0a', '#4e2a18', '#875030', '#cc9464'), NOGAL2: ('#1a0c0a', '#422214', '#724226', '#b47e54'),
    HIERRO: ('#14141c', '#363844', '#666c7c', '#c8d0de'), LATON: ('#4a2a08', '#a87418', '#ecc048', '#fff6bc'), CUERO: ('#2a120a', '#6e3418', '#ac6234', '#e4a472'), CUERO2: ('#20100c', '#542414', '#88482a', '#c07c54'),
    COBRE: ('#3c140c', '#94401c', '#e07c3c', '#ffcc94'), AGUA: ('#0c4c70', '#1c8cb4', '#44c8e4', '#d0faff'), PLATA: ('#343c4c', '#7c889c', '#c2ccdc', '#ffffff'), PLATA2: ('#28303e', '#667288', '#a6b2c6', '#f0f6fc'),
    MARFIL: ('#7c6440', '#d0b684', '#f8ecc8', '#fffdf0'), MARMB: ('#8c8894', '#cccad2', '#f4f2f0', '#ffffff'), MARMB2: ('#848290', '#c0bec8', '#e6e4e6', '#ffffff'), MARMN: ('#0e0e18', '#22222e', '#3a3a4a', '#767688'),
    MARMN2: ('#12121c', '#2a2a38', '#464658', '#84849a'), ESMALTE: ('#0a1448', '#1a2c94', '#3050d8', '#a4bcff'), ARMINO: ('#94909c', '#d4d0d8', '#fcf8f4', '#ffffff'), LADD: ('#4c140e', '#8e2e1e', '#c65238', '#f49c78'),
    LADD2: ('#441410', '#7c281c', '#b04630', '#e08a68'), COBREV: ('#0c3c3c', '#1e7a6c', '#46b898', '#b4f4d4'), ARENISCA: ('#6c5638', '#b89a68', '#ecd4a0', '#fff6da'), CERA: ('#a08c68', '#e0d0a8', '#fcf4dc', '#ffffff'),
    PETROL: ('#04161e', '#0c3646', '#1a6074', '#74bcc8'), MUSGO: ('#0a2018', '#1a4836', '#2c7052', '#7cc49c'), MUSGO2: ('#0c2a1e', '#225a42', '#3a8864', '#94d4ac'), CIELOT: ('#5c8ca4', '#94bccc', '#c8e0e0', '#f4fcf8'), ROSAP: ('#9c5c4c', '#dc9c84', '#fcd0b8', '#fff0e4'),
    VINO: ('#24040c', '#5c0c1e', '#981c34', '#e4647c'), ROCAG: ('#241c24', '#54464c', '#8c7a78', '#ccb8a8'),
}
ARRIBA = {'peana': -0.12, 'peanam': -0.12, 'castillod': 0.04}
VETEADO = {}
BARNIZ = {}


def _saloma(P, p, cx, cz, y0, y1, r, vueltas, m, k=0.0, fase=0.0):
    """columna salomónica: retorcida como una cuerda (muy de 1670)"""
    x, y, z = p
    a = 2 * np.pi * vueltas * (y - y0) / (y1 - y0) + fase
    d = np.hypot(x - cx - 0.34 * r * np.cos(a), z - cz - 0.34 * r * np.sin(a)) - 0.80 * r
    P.mas(np.maximum(d * 0.78, np.abs(y - (y0 + y1) / 2) - (y1 - y0) / 2), m, k)


def _taco(P, p, c, h, m=ORO):
    """dado con rosetas entre dos trozos de columna"""
    P.mas(cajar(p, c, (h, h, h), 0.012), m, 0.004)
    for e in (0, 2):
        o = [q for q in (0, 1, 2) if q != e]
        r = np.hypot(p[o[0]] - c[o[0]], p[o[1]] - c[o[1]])
        a = np.arctan2(p[o[1]] - c[o[1]], p[o[0]] - c[o[0]])
        P.mas(np.maximum(r - h * (0.52 + 0.16 * np.abs(np.cos(a * 3))), np.abs(np.abs(p[e] - c[e]) - h) - 0.010), m, 0.004)


def _leoncab(P, p, c, k, m=ORO):
    """cabeza de león dorada mirando hacia +z, con la boca abierta (de ella cuelga el brazo de hierro)"""
    q = tuple((p[i] - c[i]) / k for i in range(3))
    qa = (np.abs(q[0]), q[1], q[2])
    d = lambda v: v * k  # noqa: E731
    for i in range(13):  # melena en dos vueltas
        a = 2 * np.pi * i / 13 + 0.12
        P.mas(d(elip(q, (0.92 * np.cos(a), 0.05 + 0.92 * np.sin(a), -0.20), (0.30, 0.30, 0.34))), m, 0.05 * k)
        a += np.pi / 13
        P.mas(d(elip(q, (0.62 * np.cos(a), 0.05 + 0.62 * np.sin(a), 0.10), (0.26, 0.26, 0.30))), m, 0.05 * k)
    P.mas(d(elip(q, (0, 0.10, 0.12), (0.66, 0.62, 0.62))), m, 0.05 * k)
    P.mas(d(elip(qa, (0.23, -0.26, 0.66), (0.29, 0.22, 0.26))), m, 0.06 * k)
    P.mas(d(tira(q, [(0, 0.34, 0.60), (0, 0.10, 0.76), (0, -0.04, 0.86)], [0.17, 0.15, 0.13])), m, 0.06 * k)
    P.mas(d(elip(q, (0, -0.05, 0.95), (0.19, 0.12, 0.11))), NEGRO, 0.03 * k)
    P.mas(d(tira(qa, [(0.16, 0.34, 0.70), (0.38, 0.46, 0.56), (0.58, 0.36, 0.36)], [0.10, 0.11, 0.06])), m, 0.04 * k)
    P.mas(d(esf(qa, (0.31, 0.20, 0.60), 0.150)), BLANCO, 0.0)
    P.mas(d(esf(qa, (0.285, 0.19, 0.690), 0.082)), NEGRO, 0.0)
    P.mas(d(elip(qa, (0.68, 0.70, -0.02), (0.20, 0.22, 0.14))), m, 0.05 * k)
    P.mas(d(elip(q, (0, -0.78, 0.40), (0.34, 0.17, 0.34))), m, 0.05 * k)
    P.menos(d(elip(q, (0, -0.54, 0.62), (0.33, 0.13, 0.42))), 0.03 * k, ROJO)
    P.mas(d(cap(qa, (0.20, -0.42, 0.80), (0.20, -0.60, 0.82), 0.055, 0.012)), BLANCO, 0.0)
    P.mas(d(cap(qa, (0.17, -0.70, 0.66), (0.17, -0.55, 0.68), 0.05, 0.012)), BLANCO, 0.0)


def _corona(P, p, c, r, m=ORO):
    """corona real cerrada: aro con piedras, florones, arcos con perlas, orbe y cruz"""
    x, y, z = p[0] - c[0], p[1] - c[1], p[2] - c[2]
    q = (x, y, z)
    ro, th = np.hypot(x, z), np.arctan2(z, x)
    P.mas(elip(q, (0, 0.46 * r, 0), (0.80 * r, 0.62 * r, 0.80 * r)), TERC)
    P.mas(np.maximum(np.abs(ro - r) - 0.10 * r, np.abs(y - 0.13 * r) - 0.17 * r) * 0.9, m, 0.004)
    for yy in (-0.04, 0.30):
        P.mas(np.hypot(ro - r, y - yy * r) - 0.075 * r, m, 0.004)
    n = 8
    u = ((th / (2 * np.pi) * n + 0.25) % 1 - 0.5) * 2 * np.pi * r / n
    g = np.floor(th / (2 * np.pi) * n + 0.25).astype(int) % 2
    j = np.sqrt((u / 0.8) ** 2 + (y - 0.13 * r) ** 2 + (ro - 1.09 * r) ** 2) - 0.095 * r
    P.mas(j, ESMALTE, 0.0)
    P.m = np.where((P.m == ESMALTE) & (j < 0.02 * r) & (g == 0), ROJO, P.m).astype(np.int8)
    # florones: tres bolas y una punta
    for du, dy, rr in ((0, 0.52, 0.10), (-0.12, 0.42, 0.075), (0.12, 0.42, 0.075), (0, 0.64, 0.055)):
        P.mas(np.sqrt((u - du * r) ** 2 + (y - dy * r) ** 2 + (ro - r) ** 2) - rr * r, m, 0.03 * r)
    # cuatro arcos que se juntan arriba, con perlas
    for a0 in (np.pi / 8, 5 * np.pi / 8):
        t = x * np.cos(a0) + z * np.sin(a0)
        w = -x * np.sin(a0) + z * np.cos(a0)
        e = np.hypot(t / (1.02 * r), (y - 0.30 * r) / (0.98 * r))
        arco = np.maximum(np.hypot((e - 1) * r * 0.9, w) - 0.060 * r, 0.30 * r - y)
        P.mas(arco, m, 0.004)
        b = np.arctan2(y - 0.30 * r, t)
        bb = (np.round(b / 0.262)) * 0.262
        P.mas(np.maximum(np.sqrt((t - 1.10 * r * np.cos(bb)) ** 2 + (y - 0.30 * r - 1.06 * r * np.sin(bb)) ** 2 + w ** 2) - 0.062 * r, 0.40 * r - y), BLANCO, 0.0)
    P.mas(esf(q, (0, 1.40 * r, 0), 0.16 * r), m, 0.004)
    P.mas(np.hypot(np.hypot(x, z) - 0.155 * r, y - 1.40 * r) - 0.030 * r, ESMALTE)
    P.mas(np.minimum(cajar(q, (0, 1.72 * r, 0), (0.045 * r, 0.19 * r, 0.04 * r), 0.01 * r), cajar(q, (0, 1.75 * r, 0), (0.13 * r, 0.045 * r, 0.04 * r), 0.01 * r)), m, 0.004)


def _volutac(P, u, v, w, cx, cy, r, s, g, m=ORO, vueltas=2.0):
    """voluta en espiral de canto redondo en el plano (u, v); w = profundidad; s = sentido"""
    a = np.arctan2(v - cy, (u - cx) * s) / (2 * np.pi)
    q = np.hypot(u - cx, v - cy)
    paso = r / vueltas
    t = np.clip(np.round(q / paso - a) + a, 0.12, vueltas - 0.02)
    gg = g * (0.45 + 0.55 * t / vueltas)
    P.mas((np.hypot(q - paso * t, w * 0.8) - gg) * 0.85, m, 0.006)
    P.mas(np.sqrt((u - cx) ** 2 + (v - cy) ** 2 + (0.7 * w) ** 2) - 1.15 * g, m, 0.008)


def damasco(u, v, w, h):
    """dibujo de brocado: granadas entre cintas en ojiva, a tresbolillo; negativo dentro del dibujo"""
    fila = np.floor(v / h)
    a = (u / w + 0.5 * (fila % 2)) % 1 - 0.5
    b = (v / h) % 1 - 0.5
    x, y = np.abs(a) * w, b * h
    d = np.hypot(x / 0.20, (y + 0.02 * h) / 0.26 * (w / h)) * 0.20 - 0.20 * w  # la granada
    d = np.maximum(d, -(np.hypot(x / 0.11, (y + 0.02 * h) / 0.16 * (w / h)) * 0.11 - 0.11 * w))
    d = np.minimum(d, np.hypot(x, y + 0.02 * h) - 0.052 * w)
    for (x0, y0, x1, y1, g) in ((0.0, 0.22, 0.0, 0.42, 0.030), (0.03, 0.26, 0.15, 0.40, 0.026), (0.06, -0.28, 0.22, -0.16, 0.030), (0.0, -0.26, 0.0, -0.46, 0.022), (0.20, -0.10, 0.27, 0.10, 0.026)):
        d = np.minimum(d, segm2(x / w, y / h, (x0, y0), (x1, y1)) * w - g * w)
    oj = np.abs(x / w - 0.5 * np.cos(np.pi * b) ** 2) * 0.62  # la cinta en ojiva
    return np.minimum(d, oj * w - 0.022 * w)


# ------------------------------------------------------------------------------------------------ la silla
AX, ZF, ZB = 0.56, 0.42, -0.40


def sillat(p):
    """la silla trampa: 1.4 x 2.7 m; terciopelo rojo, oro, columnas retorcidas, leones en los brazos, C5 y corona"""
    x, y, z = p
    ax = np.abs(x)
    q = (ax, y, z)
    P = Pieza(x.shape)
    # patas: pie de bola, columna retorcida y dado; travesaños con copa en el cruce
    for zz in (ZF, ZB):
        P.mas(elip(q, (AX, 0.055, zz), (0.078, 0.060, 0.078)), ORO)
        P.mas(np.maximum(np.hypot(ax - AX, z - zz) - 0.050, np.abs(y - 0.115) - 0.020), ORO, 0.01)
        _taco(P, q, (AX, 0.175, zz), 0.052)
        _saloma(P, q, AX, zz, 0.22, 0.455, 0.056, 1.6, ORO, 0.01)
    P.mas(cap(q, (AX, 0.175, ZB), (AX, 0.175, ZF), 0.027), ORO, 0.012)
    P.mas(cap(q, (0, 0.175, 0.0), (AX, 0.175, 0.0), 0.027), ORO, 0.012)
    P.mas(elip(p, (0, 0.215, 0), (0.070, 0.060, 0.070)), ORO, 0.02)
    P.mas(elip(p, (0, 0.300, 0), (0.030, 0.050, 0.030)), ORO, 0.02)
    for s in (0.20, 0.42):
        P.mas(elip(q, (s, 0.175, 0), (0.030, 0.042, 0.042)), ORO, 0.01)
        P.mas(elip(q, (AX, 0.175, s - 0.10), (0.042, 0.042, 0.030)), ORO, 0.01)
    # faldón del asiento: moldura con hojas de acanto y fleco de oro con borlas
    lado = np.where(ax / 0.58 > np.abs(z) / 0.44, z, x)
    P.mas(cajar(p, (0, 0.515, 0.01), (0.585, 0.058, 0.445), 0.014), ORO, 0.004)
    o = np.abs((lado / 0.105) % 1 - 0.5) * 2
    P.mas(np.maximum(cajar(p, (0, 0.512, 0.01), (0.600, 0.040, 0.460), 0.02), 0.030 * (o ** 1.6) - (0.040 - np.abs(y - 0.512))) * 0.8, ORO, 0.006)
    for yy in (0.463, 0.566):
        P.mas(np.hypot(np.maximum(np.abs(np.maximum(ax - 0.585, np.abs(z - 0.01) - 0.445)), 0), y - yy) - 0.014, ORO, 0.004)
    fr = np.abs((lado / 0.017) % 1 - 0.5) * 2
    fal = np.abs(cajar(p, (0, 0.41, 0.01), (0.572, 9, 0.432), 0.01)) - 0.011 + 0.005 * fr
    P.mas(np.maximum(fal, np.maximum(y - 0.47, 0.365 + 0.022 * np.abs(np.sin(lado * 15.0)) - y)) * 0.8, TERC2)
    # cojín de terciopelo con botones, cordón y borlas en las esquinas
    bot = (np.abs(np.cos((x + z) * 11.5)) ** 0.5) * (np.abs(np.cos((x - z) * 11.5)) ** 0.5)
    P.mas(cajar(p, (0, 0.622, 0.015), (0.530, 0.062, 0.440), 0.058) + 0.012 - 0.018 * bot * ss(0.62, 0.68, y), TERC)
    P.mas(np.hypot(np.abs(cajar(p, (0, 0.622, 0.015), (0.538, 5, 0.448), 0.058)), y - 0.618) - 0.014 - 0.003 * np.sin(lado * 190), TERC2, 0.003)
    P.mas(esf(q, (0.525, 0.618, 0.455), 0.030), TERC2, 0.006)
    P.mas(np.maximum(np.hypot(ax - 0.535, z - 0.475) - 0.012 - 0.022 * ss(0.60, 0.50, y), np.abs(y - 0.548) - 0.052), TERC2, 0.004)
    # brazos: soporte retorcido, brazo con almohadilla, y león con la boca abierta
    _taco(P, q, (AX, 0.625, 0.33), 0.050)
    _saloma(P, q, AX, 0.33, 0.67, 0.89, 0.048, 1.5, ORO, 0.01)
    P.mas(tira(q, [(AX, 1.060, -0.40), (AX + 0.01, 1.050, -0.15), (AX, 0.985, 0.18), (AX, 0.945, 0.40)], [0.052, 0.056, 0.058, 0.060], 0.02), ORO, 0.012)
    P.mas(smax(tira(q, [(AX, 1.098, -0.30), (AX + 0.01, 1.090, -0.12), (AX, 1.026, 0.18)], [0.050, 0.060, 0.050], 0.02), 1.06 - 0.10 * ss(-0.2, 0.3, z) - y, 0.01), TERC, 0.003)
    for zz in np.linspace(-0.30, 0.18, 9):
        P.mas(esf(q, (AX + 0.058, 1.072 - 0.10 * float(ss(-0.2, 0.35, np.float32(zz))), zz), 0.0105), LATON)
    _leoncab(P, q, (AX, 0.955, 0.50), 0.115)
    # montantes de atrás retorcidos con remate de piña
    _taco(P, q, (0.535, 0.62, -0.42), 0.056)
    _saloma(P, q, 0.535, -0.42, 0.67, 1.01, 0.052, 2.2, ORO, 0.01)
    _taco(P, q, (0.535, 1.06, -0.42), 0.056)
    _saloma(P, q, 0.535, -0.42, 1.11, 1.90, 0.052, 5.0, ORO, 0.01)
    _taco(P, q, (0.535, 1.95, -0.42), 0.056)
    P.mas(np.hypot(np.hypot(ax - 0.535, z + 0.42) - 0.030, y - 2.022) - 0.018, ORO, 0.01)
    rp = np.hypot(ax - 0.535, z + 0.42)
    P.mas(elip(q, (0.535, 2.110, -0.42), (0.056, 0.082, 0.056)) - 0.005 * np.abs(np.sin(y * 70 + np.arctan2(z + 0.42, ax - 0.535) * 4)) * ss(0.0, 0.03, rp), ORO, 0.008)
    P.mas(cap(q, (0.535, 2.18, -0.42), (0.535, 2.235, -0.42), 0.018, 0.005), ORO, 0.008)
    # respaldo: marco tallado, terciopelo abombado con brocado y tachuelas
    zr = z + 0.42 + 0.015 * (y - 0.7)
    s2 = rect(x, y, 0, 1.330, 0.965, 1.20, 0.03)
    P.mas(np.maximum(s2, np.abs(zr) - 0.042), NOGAL)
    ho = np.abs(((np.where(np.abs(x) / 0.965 > np.abs(y - 1.33) / 1.20, y, x)) / 0.082) % 1 - 0.5) * 2
    P.mas(smax(np.maximum(s2, -(s2 + 0.082)), np.abs(zr) - 0.066 - 0.012 * (1 - ho ** 2), 0.012) * 0.85, ORO, 0.004)
    P.mas(np.hypot(s2 + 0.086, zr - 0.052) - 0.014, ORO, 0.004)
    ab = 0.050 * np.sqrt(np.clip(1 - (x / 0.42) ** 4, 0, 1)) * np.sqrt(np.clip(1 - ((y - 1.33) / 0.54) ** 6, 0, 1))
    P.mas(np.maximum(s2 + 0.092, np.abs(zr) - 0.044 - ab) * 0.8, TERC, 0.002)
    ta = s2 + 0.118
    per = np.where(np.abs(x) / 0.965 > np.abs(y - 1.33) / 1.20, y, x)
    P.mas(np.sqrt(ta ** 2 + (((per / 0.050) % 1 - 0.5) * 0.050) ** 2 + (zr - 0.066) ** 2) - 0.0135, LATON)
    P.m = np.where((P.m == TERC) & (zr > 0.03) & (s2 < -0.14) & (damasco(x, y - 0.78, 0.40, 0.42) < 0), TERC2, P.m).astype(np.int8)
    # copete: volutas de acanto, medallón de esmalte con la cifra del rey (una C con un 5 dentro) y la corona
    w = zr - 0.02
    for cx, cy, r, s, g in ((0.255, 2.075, 0.135, 1, 0.034), (0.425, 1.995, 0.085, 1, 0.025)):
        _volutac(P, ax, y, w, cx, cy, r, s, g)
    P.mas(tira(q, [(0.40, 1.95, -0.44), (0.30, 1.955, -0.44), (0.16, 1.985, -0.44), (0.05, 1.96, -0.44)], [0.034, 0.045, 0.045, 0.045], 0.02), ORO, 0.02)
    for (x0, y0, x1, y1, x2, y2, g) in ((0.16, 2.02, 0.24, 2.21, 0.36, 2.255, 0.036), (0.33, 2.02, 0.42, 2.12, 0.50, 2.115, 0.028), (0.12, 2.10, 0.16, 2.27, 0.24, 2.345, 0.032)):
        P.mas(tira(q, [(x0, y0, -0.44), (x1, y1, -0.42), (x2, y2, -0.41)], [g, g, 0.008], 0.02) + 0.006 * np.abs(np.sin((ax * 0.8 + y) * 60)), ORO, 0.012)
    c = np.hypot(x / 0.150, (y - 2.145) / 0.172)
    P.mas(np.maximum((c - 1.16) * 0.15, np.abs(w - 0.03) - 0.052), ORO, 0.008)
    P.mas(smax((c - 0.98) * 0.15, np.abs(w - 0.05) - 0.040 - 0.018 * np.sqrt(np.clip(1 - c * c, 0, 1)), 0.01), ESMALTE, 0.0)
    an = ((np.arctan2((y - 2.145) / 0.172, x / 0.150) / (2 * np.pi) * 30) % 1 - 0.5) * 2 * np.pi * 0.173 / 30
    P.mas(np.sqrt(an ** 2 + ((c - 1.07) * 0.158) ** 2 + (w - 0.085) ** 2) - 0.0125, BLANCO)
    u, v = x + 0.004, y - 2.145
    rr, aa = np.hypot(u, v), np.arctan2(v, u)
    ce = np.maximum(np.abs(rr - 0.094) - 0.0165 * (0.75 + 0.35 * np.abs(np.sin(aa / 2))), np.where(np.abs(aa) < 0.62, 0.02, -1.0))
    ce = np.minimum(ce, np.hypot(u - 0.094 * np.cos(0.66), np.abs(v) - 0.094 * np.sin(0.66)) - 0.024)
    ci = np.minimum(ce, texto(x, y, '5', 0.012, 2.145, 0.112))
    P.mas(np.maximum(ci, np.abs(w - 0.105) - 0.020) * 0.9, ORO)
    _corona(P, p, (0, 2.345, -0.405), 0.150)
    # el depósito de agua, disimulado en una caja de nogal detrás del respaldo
    P.mas(cajar(p, (0, 1.40, -0.545), (0.405, 0.480, 0.085), 0.02), NOGAL2, 0.004)
    for yy in (1.02, 1.40, 1.78):
        P.mas(np.maximum(np.abs(cajar(p, (0, yy, -0.545), (0.408, 5, 0.088), 0.02)) - 0.010, np.abs(y - yy) - 0.026), LATON, 0.003)
    P.mas(tira(p, [(0.22, 1.90, -0.56), (0.22, 1.945, -0.56)], [0.030, 0.030]), LATON, 0.006)
    P.mas(np.hypot(np.hypot(x - 0.22, z + 0.56) - 0.040, y - 1.955) - 0.013, LATON, 0.004)
    return P


# ------------------------------------------------------------------------------------------------ el brazo de hierro y el candado
def cepo(p):
    """brazo de hierro del lado derecho de la pantalla, cerrado: la bisagra en el origen y la punta en x = -0.54"""
    from scipy.interpolate import PchipInterpolator

    x, y, z = p
    P = Pieza(x.shape)
    # la argolla que muerde el león y su pasador
    P.mas(np.hypot(np.hypot(x, y) - 0.052, z) - 0.020, HIERRO)
    P.mas(cap(p, (0, 0, -0.045), (0, 0, 0.045), 0.024), LATON, 0.004)
    # hierro cuadrado forjado y retorcido, que se comba hacia delante
    X = [-0.60, -0.54, -0.42, -0.28, -0.16, -0.06, 0.0]
    yc = PchipInterpolator(X, [-0.012, 0.0, 0.040, 0.058, 0.040, 0.006, 0.0])(np.clip(x, -0.60, 0)).astype(F)
    zc = PchipInterpolator(X, [0.070, 0.070, 0.068, 0.054, 0.030, 0.006, 0.0])(np.clip(x, -0.60, 0)).astype(F)
    u, v = y - yc, z - zc
    a = np.arctan2(u, v) + x * 26 * ss(-0.115, -0.15, x) * ss(-0.44, -0.40, x)
    r = np.hypot(u, v)
    cuad = r * np.maximum(np.abs(np.cos(a)), np.abs(np.sin(a))) - 0.0255  # cuadrado de cantos vivos
    d = smax(cuad, r - 0.0315, 0.006)
    P.mas(np.maximum(d, np.abs(x + 0.29) - 0.25) * 0.72, HIERRO, 0.006)
    for c, w, g in ((-0.105, 0.016, 0.043), (-0.118, 0.008, 0.049), (-0.27, 0.012, 0.045), (-0.286, 0.008, 0.050), (-0.302, 0.012, 0.045), (-0.425, 0.008, 0.049), (-0.438, 0.016, 0.043)):
        P.mas(np.hypot(np.maximum(np.abs(x - c) - w * 0.4, 0), np.maximum(r - g + w * 0.6, 0)) - w * 0.6, LATON, 0.003)
    P.mas(np.sqrt(((x + 0.500) / 1.05) ** 2 + u ** 2 + v ** 2) - 0.047, HIERRO, 0.006)
    P.mas(np.maximum(r - 0.020, np.abs(x + 0.55) - 0.035), LATON, 0.004)
    return P


def candado(p):
    """caja de la cerradura que se cierra sobre la barriga: 0.24 m, con su ojo de llave y dos leoncitos"""
    x, y, z = p
    P = Pieza(x.shape)
    ax = np.abs(x)
    s = rect(x, y, 0, 0, 0.225, 0.235, 0.045)
    P.mas(np.maximum(s, np.abs(z) - 0.044), LATON)
    P.mas(smax(np.maximum(s - 0.004, -(s + 0.028)), np.abs(z) - 0.054, 0.008), ORO, 0.003)
    P.mas(np.maximum(np.hypot(x, y - 0.018) - 0.052, np.abs(z - 0.042) - 0.016), HIERRO, 0.003)
    P.mas(np.hypot(np.hypot(x, y - 0.018) - 0.052, z - 0.056) - 0.008, ORO, 0.002)
    ojo = np.minimum(np.hypot(x, y - 0.034) - 0.018, np.maximum(ax - 0.009 - 0.10 * np.clip(0.034 - y, 0, 0.06), np.abs(y - 0.004) - 0.032))
    P.menos(np.maximum(ojo, 0.030 - z), 0.002, NEGRO)
    for sx in (-1, 1):
        for sy in (-1, 1):
            P.mas(esf(p, (sx * 0.082, sy * 0.086, 0.050), 0.014), ORO, 0.002)
        P.mas(np.maximum(np.hypot(y, z) - 0.036, np.abs(x - sx * 0.120) - 0.018), HIERRO, 0.004)
    P.mas(tira(p, [(-0.055, 0.112, 0), (-0.045, 0.155, 0), (0, 0.172, 0), (0.045, 0.155, 0), (0.055, 0.112, 0)], [0.017] * 5, 0.01), HIERRO, 0.004)
    return P


def _curva(pts, rs, n=7):
    """los mismos puntos unidos por una curva suave (Catmull-Rom), con su grosor"""
    A = np.array([(*a, r) for a, r in zip(pts, rs)])
    A = np.vstack([2 * A[0] - A[1], A, 2 * A[-1] - A[-2]])
    L = []
    for i in range(1, len(A) - 2):
        for t in np.arange(n) / n:
            L.append(0.5 * (2 * A[i] + (A[i + 1] - A[i - 1]) * t + (2 * A[i - 1] - 5 * A[i] + 4 * A[i + 1] - A[i + 2]) * t ** 2 + (3 * A[i] - A[i - 1] - 3 * A[i + 1] + A[i + 2]) * t ** 3))
    L.append(A[-2])
    L = np.array(L)
    return [tuple(v[:3]) for v in L], [float(v[3]) for v in L]


# ------------------------------------------------------------------------------------------------ el mecanismo por dentro
def deposito(p):
    """depósito de agua de cobre que va detrás del respaldo: 0.80 x 0.95 m, con mirilla de cristal, zunchos y grifo"""
    x, y, z = p
    P = Pieza(x.shape)
    ax = np.abs(x)
    s = rect(x, y, 0, 0.475, 0.76, 0.86, 0.16)
    P.mas(smax(s, np.abs(z) - 0.105, 0.05), COBRE)
    for yy in (0.13, 0.82):
        b = np.maximum(np.maximum(np.abs(y - yy) - 0.032, np.maximum(s - 0.012, np.abs(z) - 0.118)), -9)
        P.mas(smax(b, np.maximum(s - 0.014, np.abs(z) - 0.119), 0.01), LATON, 0.004)
        for k in range(7):
            P.mas(esf(p, (-0.30 + 0.10 * k, yy, 0.121), 0.013), ORO)
    # mirilla: marco de latón con pernos, cristal y el agua con su ola y sus burbujas
    m = rect(x, y, 0, 0.475, 0.50, 0.50, 0.12)
    P.menos(np.maximum(m, 0.075 - z), 0.004, VIDRIO)
    P.mas(np.hypot(m, z - 0.108) - 0.026, LATON, 0.004)
    a = np.arctan2(y - 0.475, x)
    for k in range(12):
        t = 2 * np.pi * (k + 0.5) / 12
        rr = 1.0 / max(abs(np.cos(t)), abs(np.sin(t))) * 0.275
        rr = min(rr, 0.335)
        P.mas(esf(p, (rr * np.cos(t), 0.475 + rr * np.sin(t), 0.112), 0.015), ORO, 0.002)
    ola = 0.600 + 0.018 * np.sin(x * 21) + 0.009 * np.sin(x * 47 + 1)
    P.mas(np.maximum(np.maximum(m + 0.012, y - ola), np.abs(z - 0.07) - 0.022), AGUA)
    P.mas(np.maximum(np.maximum(m + 0.012, np.abs(y - ola) - 0.009), np.abs(z - 0.078) - 0.022), BLANCO)
    for bx, by, br in ((-0.14, 0.36, 0.022), (-0.09, 0.45, 0.014), (0.05, 0.33, 0.018), (0.13, 0.47, 0.024), (0.10, 0.38, 0.012), (-0.03, 0.52, 0.016), (-0.17, 0.51, 0.012)):
        P.mas(np.hypot(np.hypot(x - bx, y - by) - br, z - 0.094) - 0.0045, BLANCO)
    # boca de llenado con tapón y salidas de abajo
    P.mas(np.maximum(np.hypot(x - 0.16, z) - 0.050, np.abs(y - 0.935) - 0.040), LATON, 0.006)
    P.mas(np.maximum(np.hypot(x - 0.16, z) - 0.062 - 0.004 * np.cos(np.arctan2(z, x - 0.16) * 14), np.abs(y - 0.985) - 0.022), LATON, 0.004)
    for sx in (0.27, 0.10):
        P.mas(np.maximum(np.hypot(ax - sx, z) - 0.036, np.abs(y - 0.02) - 0.045), COBRE, 0.008)
        P.mas(np.maximum(np.hypot(ax - sx, z) - 0.048, np.abs(y + 0.018) - 0.012), LATON, 0.003)
    return P


def _brida(P, p, c, eje, r, m=LATON):
    """aro de unión de un tubo"""
    o = [k for k in (0, 1, 2) if k != eje]
    P.mas(np.maximum(np.hypot(p[o[0]] - c[o[0]], p[o[1]] - c[o[1]]) - r, np.abs(p[eje] - c[eje]) - 0.013), m, 0.003)


def tuberia(p):
    """tubos del lado derecho de la pantalla: uno va por dentro del brazo hasta la mano y otro por debajo del asiento"""
    x, y, z = p
    P = Pieza(x.shape)
    pts, rs = _curva([(0.27, 0.955, -0.545), (0.30, 0.900, -0.545), (0.42, 0.885, -0.54), (0.53, 0.915, -0.50), (0.56, 0.945, -0.38), (0.56, 0.950, -0.10), (0.56, 0.915, 0.14), (0.555, 0.885, 0.26), (0.50, 0.870, 0.315), (0.435, 0.835, 0.32)], [0.030] * 10)
    P.mas(tira(p, pts, rs), COBRE)
    P.mas(cap(p, (0.455, 0.846, 0.32), (0.392, 0.800, 0.322), 0.032, 0.046), LATON, 0.006)
    P.menos(cap(p, (0.40, 0.806, 0.322), (0.37, 0.785, 0.322), 0.030), 0.004, NOCHE)
    _brida(P, p, (0.56, 0.950, -0.25), 2, 0.046)
    _brida(P, p, (0.56, 0.934, 0.02), 2, 0.046)
    # llave de mariposa
    P.mas(cajar(p, (0.56, 0.955, -0.12), (0.040, 0.040, 0.048), 0.012), LATON, 0.004)
    P.mas(cap(p, (0.60, 0.955, -0.12), (0.655, 0.955, -0.12), 0.013), LATON, 0.004)
    for s in (-1, 1):
        P.mas(elip(p, (0.668, 0.955 + s * 0.032, -0.12), (0.012, 0.034, 0.026)), ROJO, 0.004)
    pts, rs = _curva([(0.10, 0.955, -0.545), (0.10, 0.80, -0.548), (0.10, 0.52, -0.55), (0.105, 0.405, -0.535), (0.12, 0.375, -0.43), (0.20, 0.372, -0.20), (0.34, 0.372, 0.05), (0.36, 0.372, 0.28), (0.36, 0.366, 0.42)], [0.030] * 9)
    P.mas(tira(p, pts, rs), COBRE)
    P.mas(cap(p, (0.36, 0.366, 0.42), (0.36, 0.350, 0.480), 0.032, 0.046), LATON, 0.006)
    P.menos(cap(p, (0.36, 0.351, 0.476), (0.36, 0.342, 0.51), 0.030), 0.004, NOCHE)
    _brida(P, p, (0.10, 0.80, -0.548), 1, 0.046)
    _brida(P, p, (0.10, 0.52, -0.55), 1, 0.046)
    _brida(P, p, (0.355, 0.372, 0.20), 2, 0.046)
    return P


def fuelle(p):
    """fuelle de cuero de cinco pliegues entre dos tablas claveteadas: 0.84 x 0.36 x 0.62 m"""
    x, y, z = p
    P = Pieza(x.shape)
    u = np.clip((y - 0.035) / 0.29, 0, 1)
    pl = np.abs(np.cos(np.pi * 5 * u)) ** 0.8  # 1 en los extremos y en cada valle
    q = cajar(p, (0, 0.18, 0), (0.400, 9, 0.290), 0.07) + 0.062 * pl
    P.mas(np.maximum(q, np.abs(y - 0.18) - 0.15) * 0.62, CUERO)
    P.m = np.where((P.m == CUERO) & (np.abs((5 * u + 0.5) % 1 - 0.5) < 0.09), CUERO2, P.m).astype(np.int8)
    # costura de cada pliegue
    lado = np.where(np.abs(x) / 0.40 > np.abs(z) / 0.29, z, x)
    for k in range(5):
        yy = 0.035 + 0.29 * (k + 0.5) / 5
        P.mas(np.hypot(np.abs(cajar(p, (0, yy, 0), (0.400, 9, 0.290), 0.07)), y - yy) - np.where(np.abs((lado / 0.030) % 1 - 0.5) < 0.30, 0.008, 0.001), CREMA)
    for yy in (0.022, 0.338):
        P.mas(cajar(p, (0, yy, 0), (0.425, 0.024, 0.315), 0.014), NOGAL, 0.0)
        P.mas(np.sqrt((((lado / 0.052) % 1 - 0.5) * 0.052) ** 2 + np.minimum(np.abs(cajar(p, (0, yy, 0), (0.425, 9, 0.315), 0.014)), 1) ** 2 + (y - yy) ** 2) - 0.012, LATON)
    # boquilla de delante, donde se enchufa la bocina
    P.mas(np.maximum(np.hypot(x, y - 0.10) - 0.060, np.abs(z - 0.33) - 0.045), LATON, 0.006)
    P.mas(np.hypot(np.hypot(x, y - 0.10) - 0.060, z - 0.372) - 0.013, LATON, 0.003)
    return P


def bocina(p):
    """bocina de latón que asoma por debajo del asiento: la boca mira a +z"""
    x, y, z = p
    P = Pieza(x.shape)
    r, th = np.hypot(x, y), np.arctan2(y, x)
    R = perfil(z, [0.0, 0.06, 0.13, 0.19, 0.235, 0.262, 0.272], [0.030, 0.034, 0.046, 0.066, 0.098, 0.134, 0.150])
    P.mas(np.maximum(np.abs(r - R) * 0.70 - 0.008, np.abs(z - 0.136) - 0.136), LATON)
    P.mas(np.hypot(r - 0.150, z - 0.270) - 0.014, ORO, 0.004)
    P.mas(np.maximum(r - 0.030, np.abs(z - 0.045) - 0.03), NOCHE)
    for zz in (0.012, 0.115):
        P.mas(np.hypot(r - perfil(np.full_like(z, zz), [0.0, 0.06, 0.13], [0.030, 0.034, 0.046]) - 0.004, z - zz) - 0.011, ORO, 0.003)
    return P


def _placa(txt, w, alto=0.150):
    """cartela esmaltada con marco de oro y letras en relieve, para nombrar cada pieza"""
    def f(p):
        x, y, z = p
        P = Pieza(x.shape)
        ax, ay = np.abs(x), np.abs(y)
        s = rect(x, y, 0, 0, w, 0.270, 0.050)
        P.mas(np.maximum(s, np.abs(z) - 0.022), ESMALTE)
        P.mas(np.hypot(s + 0.004, z - 0.010) - 0.026, ORO, 0.004)
        P.mas(np.hypot(s + 0.044, z - 0.022) - 0.005, ORO)
        for sx in (-1, 1):
            P.mas(np.hypot(np.hypot(x - sx * (w / 2 + 0.030), y) - 0.040, z) - 0.015, ORO, 0.012)
            P.mas(esf(p, (sx * (w / 2 + 0.030), 0, 0.010), 0.022), ROJO, 0.002)
        for sy in (-1, 1):
            P.mas(elip(p, (0, sy * 0.150, 0.004), (0.070, 0.026, 0.024)), ORO, 0.016)
        P.mas(np.maximum(texto(x, y, txt, 0, 0, alto), np.abs(z - 0.030) - 0.020) * 0.9, BLANCO)
        return P
    return f


placaw, placap, placaf = _placa('WATER', 0.86), _placa('PIPES', 0.78), _placa('FART', 0.68)


# ------------------------------------------------------------------------------------------------ cojín de pedos, esposas y pistola de agua
def cojinp(p):
    """cojín de pedos de goma rosa, hinchado, con su boquilla: 1.0 m"""
    x, y, z = p
    P = Pieza(x.shape)
    r, th = np.hypot(x, y), np.arctan2(y, x)
    R = 0.43
    g = 0.150 * np.sqrt(np.clip(1 - (r / (R - 0.018)) ** 2.4, 0, 1)) + 0.010
    arr = 0.010 * np.abs(np.sin(th * 13)) * ss(0.24, 0.42, r)  # la goma se frunce hacia el borde
    P.mas(np.maximum(np.abs(z) - g + arr, r - R) * 0.62, ROSA)
    P.mas(np.maximum(np.abs(r - R + 0.006) - 0.020, np.abs(z) - 0.011), ROSA, 0.008)
    # cuello y boquilla abocinada
    c = np.hypot((x) / (0.082 + 0.050 * ss(0.56, 0.70, y) + 0.05 * ss(0.50, 0.40, y)), z / (0.050 + 0.018 * ss(0.56, 0.68, y))) - 1
    P.mas(np.maximum(c * 0.055, np.abs(y - 0.55) - 0.145) * 0.8, ROSA, 0.03)
    P.menos(np.maximum((np.hypot(x / 0.100, z / 0.040) - 1) * 0.04, 0.64 - y), 0.006, GRANATE)
    # letras blancas en relieve y rayitas de «pfff»
    q = np.abs(z) - g + arr
    for t, yy, h in (('WHOOPEE', 0.064, 0.088), ('CUSHION', -0.066, 0.080)):
        P.mas(np.maximum(np.maximum(texto(x, y, t, 0, yy, h), np.abs(q) - 0.014) * 0.7, -z), BLANCO)
    P.mas(np.maximum(np.maximum(np.abs(np.hypot(x, y) - 0.340) - 0.008, np.abs(q) - 0.010) * 0.7, -z), BLANCO)
    for k in range(5):
        a = -np.pi / 2 + (k - 2) * 0.24
        P.mas(np.maximum(np.maximum(segm2(x, y, (0.235 * np.cos(a), 0.235 * np.sin(a)), (0.300 * np.cos(a), 0.300 * np.sin(a))) - 0.010, np.abs(q) - 0.012) * 0.7, -z), AMAR)
    return P


def esposas(p):
    """esposas de acero: dos grilletes con su cerradura y tres eslabones; 1.3 m de punta a punta"""
    x, y, z = p
    P = Pieza(x.shape)
    ax = np.abs(x)
    q = (ax, y, z)
    cx, cy = 0.40, 0.0
    u, v = ax - cx, y - cy
    r, a = np.hypot(u, v), np.arctan2(v, u)
    dien = 0.010 * np.abs(((a * 24 / np.pi) % 1) - 0.5) * ss(0.4, 0.7, np.abs(a - 0.6))
    P.mas(np.maximum(np.abs(r - 0.215) - 0.026 + dien * (r > 0.215), np.abs(z) - 0.022) * 0.9, PLATA)
    P.mas(np.maximum(np.abs(r - 0.222) - 0.034, np.maximum(np.abs(np.abs(z) - 0.036) - 0.012, u - 0.075)) * 0.9, PLATA2, 0.004)
    # caja de la cerradura, hacia la cadena
    P.mas(cajar(q, (0.165, 0, 0), (0.078, 0.120, 0.052), 0.028), PLATA, 0.010)
    P.menos(np.maximum(np.minimum(np.hypot(ax - 0.165, y - 0.020) - 0.018, np.maximum(np.abs(ax - 0.165) - 0.008, np.abs(y + 0.010) - 0.032)), 0.036 - z), 0.002, NEGRO)
    P.mas(esf(q, (0.60, 0.05, 0.030), 0.024), PLATA2, 0.003)
    for sy in (-1, 1):
        P.mas(esf(q, (0.215, sy * 0.080, 0.050), 0.013), PLATA2, 0.002)
    # eslabones
    def eslabon(cx, plano):
        w = (y, z) if plano else (z, y)
        l = np.maximum(np.abs(x - cx) - 0.034, 0)
        return np.hypot(np.hypot(l, w[0]) - 0.034, w[1]) - 0.0125
    for c, k in ((0.0, True), (-0.062, False), (0.062, False)):
        P.mas(eslabon(c, k), PLATA)
    return P


def pistola(p):
    """pistola de agua de plástico, verde y naranja, con el depósito azul encima: 1.15 m, apunta a -x"""
    x, y, z = p
    P = Pieza(x.shape)
    az = np.abs(z)
    cuerpo = [(-0.42, 0.10), (-0.40, 0.21), (0.20, 0.235), (0.38, 0.215), (0.42, 0.10), (0.36, 0.045), (0.43, -0.32), (0.40, -0.37), (0.20, -0.37), (0.165, -0.335), (0.14, -0.04), (0.00, -0.025), (-0.06, 0.035), (-0.40, 0.035)]
    s = poli2(x, y, cuerpo) - 0.016
    P.mas(smax(s, az - 0.082, 0.035), VERDECL)
    P.mas(np.maximum(np.maximum(np.abs(s + 0.045) - 0.007, az - 0.092), -0.0 * z - 1), VERDE2, 0.003)
    # cañón y boquilla naranja
    ro = np.hypot(y - 0.125, z)
    P.mas(np.maximum(ro - 0.058, np.abs(x + 0.47) - 0.10), VERDECL, 0.012)
    for xx in (-0.44, -0.50):
        P.mas(np.hypot(ro - 0.058, x - xx) - 0.014, NARANJA, 0.003)
    P.mas(np.maximum(ro - perfil(-x, [0.54, 0.58, 0.64, 0.66], [0.070, 0.074, 0.044, 0.042]), np.abs(x + 0.60) - 0.062) * 0.8, NARANJA, 0.004)
    P.menos(np.maximum(ro - 0.018, x + 0.63), 0.003, NEGRO)
    # gatillo con su guarda
    P.mas(np.maximum(np.abs(np.hypot((x - 0.045) / 1.15, y + 0.060) - 0.095) - 0.015, np.maximum(az - 0.034, y + 0.0 - 0.0)), NARANJA, 0.006)
    P.mas(np.maximum(tira(p, [(0.090, -0.01, 0), (0.055, -0.07, 0), (0.075, -0.115, 0)], [0.026, 0.022, 0.014], 0.01), az - 0.026), NARANJA, 0.004)
    # depósito transparente con el agua dentro y su tapón
    t = elip(p, (0.02, 0.355, 0), (0.235, 0.140, 0.125))
    P.mas(t, CRISTAL)
    P.m = np.where((P.m == CRISTAL) & (y < 0.385 + 0.010 * np.sin(x * 34)), AGUA, P.m).astype(np.int8)
    P.mas(np.maximum(t - 0.006, np.abs(y - 0.386 - 0.010 * np.sin(x * 34)) - 0.007), BLANCO)
    P.mas(np.maximum(np.hypot(x - 0.02, z) - 0.090, np.abs(y - 0.245) - 0.035), NARANJA, 0.008)
    P.mas(np.maximum(np.hypot(x - 0.02, z) - 0.055 - 0.004 * np.cos(np.arctan2(z, x - 0.02) * 12), np.abs(y - 0.505) - 0.034), NARANJA, 0.006)
    # rayas de la culata, estrella y mirilla
    for k in range(5):
        P.mas(np.maximum(np.abs(y + 0.11 + 0.05 * k + 0.16 * (x - 0.28)) - 0.011, np.maximum(np.abs(x - 0.285 + 0.12 * (y + 0.2)) - 0.075, np.abs(az - 0.084) - 0.012)), VERDE2, 0.003)
    a = np.arctan2(y - 0.13, x + 0.12)
    st = np.hypot(x + 0.12, y - 0.13) * (1 + 0.42 * np.cos(5 * a - np.pi / 2 * 5)) - 0.070
    P.mas(np.maximum(st * 0.6, np.abs(az - 0.086) - 0.012), AMAR, 0.0)
    P.mas(cajar(p, (0.33, 0.262, 0), (0.035, 0.032, 0.018), 0.008), NARANJA, 0.006)
    return P


# ------------------------------------------------------------------------------------------------ el salón del palacio
SAL_W, SAL_H = 3.2, 6.2


def _bajosalon(R, x, y, z=None):
    """lo que comparten la pared del tapiz y la del ventanal: zócalo de madera pintada, pilastras y friso de estuco"""
    c = SAL_W / 2
    ax = np.abs(x - c)
    b = SAL_W / 2 - ax  # distancia a la junta con el módulo de al lado
    R.capa(y - 1.16, 0.028, PETROL, 0.012)
    R.capa(y - 0.17, 0.075, MARMN, 0.02)
    R.m = np.where((y < 0.17) & (np.abs(np.sin(x * 9 + 2.4 * np.sin(y * 14 + x * 3))) < 0.05), MARMB, R.m).astype(np.int8)
    for yy, h, g in ((0.195, 0.024, 0.085), (1.125, 0.022, 0.075), (1.175, 0.032, 0.105)):
        R.capa(np.abs(y - yy) - h, g, ORO, 0.02)
    # tres cuarterones con su cenefa y una flor de lis de oro
    for k in (-1, 0, 1):
        q = rect(x, y, c + k * 0.86, 0.665, 0.74, 0.70, 0.03)
        R.capa(q, 0.045, PETROL, 0.02)
        R.capa(np.abs(q + 0.018) - 0.018, 0.066, ORO, 0.014)
        R.capa(np.abs(q + 0.085) - 0.007, 0.056, ORO, 0.006)
        u, v = np.abs(x - c - k * 0.86), y - 0.665
        f = np.minimum(np.hypot(u / 0.060, (v - 0.02) / 0.170) - 1, 9) * 0.060
        f = np.minimum(f, np.abs(np.hypot(u - 0.095, v - 0.005) - 0.070) - 0.020 + np.where(v < -0.02, 0.3, 0))
        f = np.minimum(f, rect(u, v, 0, -0.055, 0.22, 0.036, 0.01))
        f = np.minimum(f, segm2(u, v, (0.0, -0.06), (0.075, -0.165)) - 0.018)
        R.capa(f, 0.075, ORO, 0.016)
    # pilastras acanaladas con capitel de hojas
    pil = 0.21 - b
    R.capa(np.maximum(-pil * 0 + (b - 0.21), np.maximum(1.20 - y, y - 5.10)), 0.085, YESO, 0.02)
    for d in (0.045, 0.105, 0.165):
        R.h = np.where(np.maximum(np.abs(b - d) - 0.017, np.maximum(1.46 - y, y - 4.60)) < 0, 0.052, R.h).astype(F)
        R.m = np.where(np.maximum(np.abs(b - d) - 0.010, np.maximum(1.50 - y, y - 4.56)) < 0, ORO, R.m).astype(np.int8)
    for yy, h, g in ((1.27, 0.060, 0.125), (1.38, 0.028, 0.110), (4.66, 0.026, 0.110), (5.06, 0.050, 0.150)):
        R.capa(np.maximum(b - 0.235, np.abs(y - yy) - h), g, ORO, 0.02)
    cap_ = np.maximum(b - 0.23 - 0.05 * ss(4.7, 5.0, y), np.abs(y - 4.85) - 0.165)
    R.capa(cap_, 0.13, ORO, 0.03)
    hj = np.abs(((b + 0.0) / 0.085) % 1 - 0.5) * 2
    R.h = np.where(cap_ < 0, R.h - 0.040 * ss(0.35, 1.0, hj) - 0.03 * ss(0.10, 0.0, np.abs(y - 4.85 - 0.04 * np.cos(b * 74))), R.h).astype(F)
    # friso con guirnaldas de fruta y cabezas de angelote, dentellones y cornisa
    R.capa(5.12 - y, 0.070, YESO, 0.02)
    R.capa(np.maximum(5.17 - y, y - 5.72), 0.078, PETROL, 0.01)
    for k in (-1, 0, 1, 2):
        gx = c + (k - 0.5) * 0.80
        cu = np.abs(x - gx)
        g = np.abs(y - 5.34 - 0.62 * (x - gx) ** 2) - 0.060 * (1 - 0.5 * (cu / 0.4) ** 2)
        g = np.maximum(g, cu - 0.375)
        R.capa(g, 0.140, HOJA, 0.03)
        for j, (dx, m, r) in enumerate(((-0.27, ROJO, 0.036), (-0.17, AMAR, 0.042), (-0.06, ROJO, 0.044), (0.05, NARANJA, 0.046), (0.16, ROJO, 0.040), (0.27, AMAR, 0.036))):
            R.capa(np.hypot(x - gx - dx, y - 5.345 - 0.62 * dx * dx) - r, 0.175, m, 0.03)
        nx = gx - 0.40
        R.capa(np.hypot(x - nx, y - 5.480) - 0.082, 0.165, ORO, 0.05)
        R.capa(np.hypot(x - nx, y - 5.480) - 0.040, 0.185, ESMALTE, 0.03)
        for sx in (-1, 1):
            R.capa(np.maximum(np.abs(x - nx - sx * 0.030 - sx * 0.10 * (5.42 - y)) - 0.024, np.abs(y - 5.325) - 0.090), 0.120, TERC, 0.014)
    for yy, h, g, m in ((5.150, 0.030, 0.130, ORO), (5.745, 0.028, 0.150, ORO), (5.940, 0.060, 0.215, YESO), (6.030, 0.030, 0.255, ORO), (6.130, 0.070, 0.290, YESO)):
        R.capa(np.abs(y - yy) - h, g, m, 0.02)
    dn = SAL_W / 20
    R.capa(np.maximum(np.abs((x % dn) - dn / 2) - 0.050, np.abs(y - 5.830) - 0.045), 0.185, YESO, 0.014)


def _barco(R, x, y, cx, cy, k, s=1, b=0.06):
    """barco de guerra tejido, con velas hinchadas y banderas danesas; b = altura del fondo sobre el que va"""
    u, v = (x - cx) * s / k, (y - cy) / k
    for mx, h in ((-0.24, 0.72), (0.05, 0.92), (0.30, 0.66)):
        R.capa(rect(u, v, mx, 0.04 + h / 2, 0.026, h, 0.0) * k, b + 0.004, ROBLE2, 0.004)
        for a0, a1, w in ((0.08, 0.46, 0.225), (0.50, 0.82, 0.170)):
            y0, y1 = 0.04 + h * a0, 0.04 + h * a1
            f = np.clip((v - y0) / (y1 - y0), 0, 1)
            an = w * (1 - 0.20 * f) * (0.86 + 0.14 * np.sin(np.pi * f))
            pan = u - mx - 0.030 * np.sin(np.pi * f)
            q = np.maximum(np.abs(pan) - an * 0.62, np.maximum(y0 - v, v - y1))
            R.capa(q * k, b + 0.016, BLANCO, 0.012)
            R.m = np.where((q < 0) & (np.abs((pan / an * 2.2) % 1 - 0.5) < 0.16), CREMA2, R.m).astype(np.int8)
            R.capa(np.maximum(np.abs(v - y1) - 0.010, np.abs(pan) - an * 0.66) * k, b + 0.020, ROBLE2, 0.004)
        q = np.maximum(np.abs(v - 0.06 - h - 0.012 * np.sin(u * 22)) - 0.046, np.maximum(mx - u, u - mx - 0.21))
        R.capa(q * k, b + 0.014, ROJO, 0.004)
        R.capa(np.maximum(np.minimum(np.abs(v - 0.06 - h - 0.012 * np.sin(u * 22)) - 0.011, np.abs(u - mx - 0.068) - 0.012), q) * k, b + 0.017, BLANCO, 0.003)
    R.capa(poli2(u, v, [(-0.50, 0.12), (-0.40, -0.12), (0.38, -0.12), (0.58, 0.24), (0.40, 0.19), (0.34, 0.05), (-0.34, 0.05), (-0.40, 0.21)]) * k, b + 0.022, ROBLE, 0.010)
    for q0 in (0.045, -0.085):
        R.capa(np.where((u > -0.42) & (u < 0.44), np.abs(v - q0) - 0.012, 9) * k, b + 0.026, ORO, 0.004)
    for i in range(6):
        R.capa(rect(u, v, -0.31 + 0.118 * i, -0.022, 0.056, 0.048, 0.008) * k, b + 0.027, ORO, 0.004)
        R.capa(rect(u, v, -0.31 + 0.118 * i, -0.022, 0.036, 0.030, 0.006) * k, b + 0.029, NEGRO, 0.003)
    # espuma en la proa
    for e, r in ((-0.42, 0.06), (-0.30, 0.05), (-0.16, 0.055), (0.0, 0.05), (0.15, 0.055), (0.30, 0.06), (0.42, 0.07)):
        R.capa((np.hypot(u - e, (v + 0.135) * 1.3) - r) * k, b + 0.032, BLANCO, 0.010)


def murotapiz(p):
    """pared del salón con un tapiz enorme (barcos daneses): 3.2 x 6.2 m"""
    x, y, z = p
    R = Relieve(x.shape, PETROL)
    c = SAL_W / 2
    # brocado de la pared, tono sobre tono
    R.h = (0.004 * ss(0.004, -0.004, damasco(x, y, 0.32, 0.40))).astype(F)
    _bajosalon(R, x, y)
    s = rect(x, y, c, 3.18, 2.52, 3.52, 0.01)
    R.capa(s - 0.055, 0.075, ORO, 0.02)
    R.capa(s, 0.060, TERC, 0.006)
    ins = rect(x, y, c, 3.18, 1.96, 2.96, 0.01)
    # cenefa: guirnalda de hojas y fruta, con cuatro esquinas de oro
    per = np.where(np.abs(x - c) / 2.52 > np.abs(y - 3.18) / 3.52, y - 3.18, x - c)
    med = np.abs(rect(x, y, c, 3.18, 2.24, 3.24, 0.01) + 0.0 - 0.030 * np.sin(per * 15.7))
    cen = np.maximum(med - 0.020, np.maximum(s + 0.03, -(ins - 0.02)))
    R.capa(cen, 0.075, HOJA, 0.01)
    t = (per / 0.20) % 1 - 0.5
    k = np.floor(per / 0.20).astype(int)
    fr = np.hypot(t * 0.20, rect(x, y, c, 3.18, 2.24, 3.24, 0.01) - 0.060 * np.where(k % 2 == 0, 1, -1)) - 0.043
    fr = np.maximum(fr, np.maximum(s + 0.02, -(ins - 0.012)))
    for j, m in enumerate((AMAR, ROSA, CELESTE)):
        R.capa(np.where(k % 3 == j, fr, 9), 0.085, m, 0.02)
    for sx in (-1, 1):
        for sy in (-1, 1):
            R.capa(np.maximum(np.hypot(x - c - sx * 1.12, y - 3.18 - sy * 1.62) - 0.120, -9), 0.095, ORO, 0.03)
            R.capa(np.hypot(x - c - sx * 1.12, y - 3.18 - sy * 1.62) - 0.055, 0.110, ESMALTE, 0.02)
    R.capa(np.abs(ins) - 0.022, 0.085, ORO, 0.012)
    # la escena: cielo por franjas onduladas, sol con rayos, un castillo, dos barcos y el mar con sus olas
    dentro = ins < -0.02
    R.h = np.where(dentro, 0.052, R.h).astype(F)
    R.m = np.where(dentro, CIELOT, R.m).astype(np.int8)
    for k, (yy, m) in enumerate(((4.10, CREMA2), (3.86, AMAR), (3.62, QUESO), (3.40, NARANJA))):
        R.m = np.where(dentro & (y < yy + 0.040 * np.sin(x * 7 + 2 * k) + 0.020 * np.sin(x * 17 + k)), m, R.m).astype(np.int8)
    sr, sa = np.hypot(x - 1.52, y - 4.02), np.arctan2(y - 4.02, x - 1.52)
    R.capa(np.maximum(sr - 0.20 - 0.13 * np.abs(np.cos(sa * 8)) ** 2, ins + 0.02), 0.060, AMAR, 0.01)
    R.capa(np.maximum(sr - 0.165, ins + 0.02), 0.068, ORO, 0.03)
    for (nx, ny, nr) in ((0.82, 4.32, 0.14), (0.98, 4.38, 0.18), (1.16, 4.32, 0.13), (1.90, 4.36, 0.13), (2.06, 4.42, 0.17), (2.24, 4.38, 0.15), (2.38, 4.32, 0.11), (0.78, 3.80, 0.10), (0.92, 3.84, 0.13), (1.06, 3.79, 0.09)):
        R.capa(np.maximum(np.hypot(x - nx, (y - ny) * 1.25) - nr, ins + 0.02), 0.066, BLANCO, 0.04)
    cas = np.minimum(rect(x, y, 2.18, 3.36, 0.56, 0.50), np.minimum(rect(x, y, 1.96, 3.54, 0.15, 0.66), np.minimum(rect(x, y, 2.20, 3.62, 0.17, 0.84), rect(x, y, 2.42, 3.50, 0.14, 0.60))))
    R.capa(np.maximum(cas, ins + 0.02), 0.074, LADD, 0.008)
    for tx, ty, th_ in ((1.96, 3.86, 0.26), (2.20, 4.03, 0.34), (2.42, 3.79, 0.24)):
        R.capa(np.maximum(np.abs(x - tx) - 0.115 * (1 - np.clip((y - ty) / th_, 0, 1)) ** 0.9, np.maximum(ty - y, y - ty - th_)), 0.080, COBREV, 0.010)
        R.capa(np.maximum(np.hypot(x - tx, y - ty - th_) - 0.022, ins + 0.02), 0.084, ORO, 0.008)
        R.capa(np.maximum(rect(x, y, tx, ty - 0.10, 0.045, 0.085, 0.02), ins + 0.02), 0.080, AMAR, 0.004)
    for wx in (2.06, 2.30):
        R.capa(np.maximum(rect(x, y, wx, 3.44, 0.045, 0.085, 0.01), ins + 0.02), 0.080, AMAR, 0.004)
    mar = y - 3.24 - 0.020 * np.sin(x * 16)
    R.m = np.where(dentro & (mar < 0), TELA2, R.m).astype(np.int8)
    R.h = np.where(dentro & (mar < 0), 0.086, R.h).astype(F)
    for j in range(9):
        yy = 3.14 - 0.160 * j
        f = 12 - 0.7 * j
        o = y - yy - 0.034 * np.abs(np.sin(x * f + j * 1.7))
        R.m = np.where(dentro & (np.abs(o + 0.045) < 0.040) & (mar < 0) & (j % 2 == 0), AZUL, R.m).astype(np.int8)
        R.capa(np.maximum(np.abs(o) - 0.012, ins + 0.03), 0.092, CELESTE if j % 2 else BLANCO, 0.006)
    R0h, R0m = R.h.copy(), R.m.copy()
    _barco(R, x, y, 1.12, 2.92, 0.92, 1, 0.095)
    _barco(R, x, y, 2.04, 2.36, 0.88, -1, 0.095)
    R.h, R.m = np.where(dentro, R.h, R0h).astype(F), np.where(dentro, R.m, R0m).astype(np.int8)
    # la trama del tejido y la barra de la que cuelga
    R.h = np.where(s < 0, R.h + 0.0024 * np.sin(x * 420) + 0.004 * np.sin(x * 9 + 0.4 * np.sin(y * 2)), R.h).astype(F)
    R.capa(rect(x, y, c, 5.005, 2.72, 0.055, 0.02), 0.115, ORO, 0.02)
    for sx in (-1, 1):
        R.capa(np.hypot(x - c - sx * 1.36, y - 5.005) - 0.055, 0.130, ORO, 0.03)
    return talla(R, z, 0.0 * x - 1)


def ventanalr(p):
    """pared del salón con un ventanal de cristales emplomados al anochecer y cortinas de terciopelo: 3.2 x 6.2 m"""
    x, y, z = p
    R = Relieve(x.shape, PETROL)
    c = SAL_W / 2
    ax = np.abs(x - c)
    R.h = (0.004 * ss(0.004, -0.004, damasco(x, y, 0.32, 0.40))).astype(F)
    _bajosalon(R, x, y)
    v = rect(x, y, c, 3.14, 2.02, 3.62, 0.0)
    R.capa(v - 0.105, 0.080, ARENISCA, 0.02)
    R.capa(np.abs(v - 0.085) - 0.018, 0.105, ORO, 0.012)
    # el cielo del anochecer por tramos y los tejados de la ciudad a lo lejos
    yn = y + 0.045 * np.sin(x * 5.2 + 1.0) + 0.050 * np.abs(np.sin(x * 7.3 + 0.4))
    m = np.where(yn > 4.40, NOCHE, np.where(yn > 3.80, AZUL, np.where(yn > 3.26, MORADO, np.where(yn > 2.84, ROSA, np.where(yn > 2.46, NARANJA, QUESO)))))
    mm = np.where(v < 0, m, R.m)
    R.m, R.h = mm.astype(np.int8), np.where(v < 0, 0.006, R.h).astype(F)
    tej = 2.02 + 0.12 * np.abs(((x * 2.6) % 1) - 0.5) * 2 + 0.10 * np.floor(azar(np.floor(x * 2.6), 3) * 3)
    R.m = np.where((v < 0) & (y < tej), NOCHE, R.m).astype(np.int8)
    for tx, w, h in ((1.05, 0.10, 2.95), (1.92, 0.085, 2.66), (2.30, 0.065, 2.84)):
        R.m = np.where((v < 0) & (np.abs(x - tx) < w * np.clip((h - y) / 0.75, 0, 1) + 0.006) & (y < h), NOCHE, R.m).astype(np.int8)
    lu = (np.abs((x * 9.0) % 1 - 0.5) < 0.16) & (np.abs((y * 11.0) % 1 - 0.5) < 0.22) & (y < tej - 0.06) & (azar(np.floor(x * 9.0), np.floor(y * 11.0)) > 0.52)
    R.m = np.where((v < 0) & lu, LUZ, R.m).astype(np.int8)
    for i in range(14):
        R.capa(np.maximum(np.hypot(x - 0.72 - 1.76 * float(azar(i, 1)), y - 3.9 - 0.95 * float(azar(i, 2))) - 0.010 - 0.006 * float(azar(i, 5)), v), 0.010, BLANCO, 0.004)
    # emplomado, bastidores y cruceta de piedra
    pl = np.minimum((0.5 - np.abs(((x - c) / 0.168) % 1 - 0.5)) * 0.168, (0.5 - np.abs(((y - 3.14) / 0.201) % 1 - 0.5)) * 0.201)
    R.capa(np.maximum(pl - 0.0075, v), 0.022, METAL, 0.005)
    for cx in (-0.505, 0.505):
        for cy in (-1.20, 0.0, 1.20):
            R.capa(np.maximum(np.abs(rect(x, y, c + cx, 3.14 + cy, 0.93, 1.13, 0.0)) - 0.022, v), 0.046, NOGAL, 0.01)
    R.capa(np.maximum(np.minimum(ax - 0.052, np.abs(np.abs(y - 3.14) - 0.60) - 0.046), v), 0.086, ARENISCA, 0.016)
    R.capa(np.abs(v) - 0.030, 0.092, ARENISCA, 0.016)
    # cortinas recogidas a los lados y galería con festones
    for sx in (-1, 1):
        d = sx * (x - c)
        t = np.clip((y - 1.22) / 3.70, 0, 1)
        talle = 0.26 * np.exp(-((y - 2.55) / 0.34) ** 2)
        den = 0.62 + 0.10 * np.sin(np.pi * t) + talle - 0.34 * ss(2.8, 4.9, y)
        fue = 1.30 - 0.05 * ss(2.4, 1.3, y) - 0.02
        q = np.maximum(np.maximum(den - d, d - fue), np.maximum(1.215 - y, y - 4.92))
        R.capa(q, 0.150, TERC, 0.05)
        u = (d - den) / np.maximum(fue - den, 0.05)
        R.h = np.where(q < 0, R.h - 0.040 * (0.5 + 0.5 * np.cos(u * 2 * np.pi * 4.5)), R.h).astype(F)
        R.capa(np.maximum(np.maximum(np.abs(d - den - 0.022) - 0.022, d - fue), np.maximum(1.215 - y, y - 4.92)), 0.158, TERC2, 0.01)
        R.capa(np.maximum(np.maximum(den - d, d - fue), np.abs(y - 1.245) - 0.034), 0.160, TERC2, 0.01)
        R.capa(np.maximum(np.maximum(den - 0.02 - d, d - fue - 0.01), np.abs(y - 2.55 + 0.10 * (d - 1.0)) - 0.034), 0.175, ORO, 0.016)
        R.capa(np.maximum(np.abs(d - 1.225 + 0.02 * np.sin(y * 40)) - 0.030 * (0.5 + np.clip(2.50 - y, 0, 0.30) * 2.6), np.maximum(2.10 - y, y - 2.52)), 0.185, ORO, 0.014)
    g = np.maximum(np.abs(x - c) - 1.34, np.maximum(4.70 + 0.10 * (1 - np.abs(np.sin((x - c) * np.pi / 0.67 + np.pi / 2)) ** 0.6) - y, y - 5.02))
    R.capa(g, 0.195, TERC, 0.03)
    fe = (((x - c) / 0.67 + 0.0) % 1) - 0.5
    R.h = np.where(g < 0, R.h - 0.020 * (0.5 + 0.5 * np.cos((y - 5.0 - 0.9 * fe * fe) * 78)), R.h).astype(F)
    borde = 4.70 + 0.10 * (1 - np.abs(np.sin((x - c) * np.pi / 0.67 + np.pi / 2)) ** 0.6)
    R.capa(np.maximum(np.abs(x - c) - 1.34, np.abs(y - borde - 0.010) - 0.030), 0.200, TERC2, 0.01)
    R.capa(rect(x, y, c, 5.045, 2.78, 0.075, 0.02), 0.215, ORO, 0.02)
    return talla(R, z, 0.0 * x - 1)


@repetible(2.4)
def marmolr(p):
    """suelo de mármol blanco y negro en damero, con vetas y juntas: 2.4 x 2.4 m, se repite"""
    x, y, z = p
    R = Relieve(x.shape, MARMB)
    L = 0.60
    i, j = np.floor(x / L).astype(int), np.floor(y / L).astype(int)
    r = azar(i % 4, j % 4)
    neg = (i + j) % 2 == 0
    R.m = np.where(neg, np.where(r < 0.5, MARMN, MARMN2), np.where(r < 0.5, MARMB, MARMB2)).astype(np.int8)
    k = 2 * np.pi / 2.4
    ve = np.sin(k * 2 * x + 2.2 * np.sin(k * 3 * y + 1.1) + 1.4 * np.sin(k * 5 * x + k * 4 * y) + r * 9)
    ve2 = np.sin(k * 4 * y + 2.0 * np.sin(k * 2 * x + 0.7) + 1.1 * np.sin(k * 7 * x - k * 3 * y) + r * 14)
    f = np.minimum(np.abs(ve), np.abs(ve2) * 1.5)
    R.m = np.where(neg & (f < 0.045), MARMN2, np.where(~neg & (f < 0.055), MARMB2, R.m)).astype(np.int8)
    b = np.minimum((0.5 - np.abs((x / L) % 1 - 0.5)), (0.5 - np.abs((y / L) % 1 - 0.5))) * L
    R.h = (0.012 * ss(0.0, 0.012, b)).astype(F)
    R.m = np.where(b < 0.004, JUNTA, R.m).astype(np.int8)
    # taquito de latón en los cruces
    e = np.maximum(np.abs(((x / L + 0.5) % 1 - 0.5) * L), np.abs(((y / L + 0.5) % 1 - 0.5) * L))
    e = np.abs(((x / L + 0.5) % 1 - 0.5) * L) + np.abs(((y / L + 0.5) % 1 - 0.5) * L)
    R.capa(e - 0.052, 0.013, LATON, 0.004)
    return talla(R, z, 0.0 * x - 1)


@repetible(3.2)
def techor(p):
    """techo de estuco: casetón con medallón pintado, molduras de oro y rosetas: 3.2 x 3.2 m, se repite"""
    x, y, z = p
    R = Relieve(x.shape, YESO)
    c = 1.6
    u, v = np.abs(x - c), np.abs(y - c)
    r, a = np.hypot(x - c, y - c), np.arctan2(y - c, x - c)
    b = np.minimum(1.6 - u, 1.6 - v)
    R.capa(b - 0.16, 0.140, YESO, 0.03)
    R.capa(np.abs(b - 0.185) - 0.024, 0.160, ORO, 0.016)
    R.capa(np.abs(b - 0.06) - 0.012, 0.155, ORO, 0.01)
    R.m = np.where((b > 0.21) & (r > 1.10), PETROL, R.m).astype(np.int8)
    R.capa(np.abs(r - 1.10) - 0.075, 0.150, YESO, 0.03)
    n = 28
    t = ((a / (2 * np.pi) * n) % 1 - 0.5) * 2 * np.pi * 1.10 / n
    R.capa(np.hypot(t, (r - 1.10) * 0.8) - 0.052, 0.180, HOJA, 0.03)
    R.capa(np.hypot(t, r - 1.10) - 0.024, 0.200, ROJO, 0.02)
    for q in (0.995, 1.205):
        R.capa(np.abs(r - q) - 0.020, 0.170, ORO, 0.012)
    # el medallón: cielo con nubes y un sol barroco que se ríe
    R.m = np.where(r < 0.975, np.where(r > 0.86 + 0.03 * np.sin(a * 9), AZUL, CELESTE), R.m).astype(np.int8)
    for k in range(9):
        an = 2 * np.pi * k / 9 + 0.35 * float(azar(k, 1))
        for d, q in ((-0.17, 0.11), (0.0, 0.15), (0.17, 0.12)):
            R.capa(np.maximum(np.hypot(x - c - 0.80 * np.cos(an + d), y - c - 0.80 * np.sin(an + d)) - q, r - 0.965), 0.050, BLANCO, 0.05)
    # rayos: uno recto y uno de llama, alternos
    n = 16
    w = (a / (2 * np.pi) * n) % 1 - 0.5
    pa = np.floor(a / (2 * np.pi) * n).astype(int) % 2 == 0
    onda = np.where(pa, 0.0, 0.10 * np.sin(r * 26))
    f = np.clip((r - 0.34) / np.where(pa, 0.40, 0.34), 0, 1)
    ray = np.maximum((np.abs(w + onda) - 0.40 * (1 - f) ** 0.8) * r * 2 * np.pi / n, 0.30 - r)
    R.capa(np.where(pa, ray, 9), 0.078, ORO, 0.03)
    R.capa(np.where(pa, 9, ray), 0.074, NARANJA, 0.03)
    R.capa(r - 0.375, 0.100, ORO, 0.05)
    R.capa(r - 0.330, 0.118, AMAR, 0.06)
    X, Y = x - c, y - c
    for sx in (-1, 1):
        R.capa(np.maximum(np.abs(np.hypot(X - sx * 0.125, Y - 0.045) - 0.062) - 0.018, 0.045 - Y), 0.140, NOGAL, 0.010)
        R.capa(np.maximum(np.abs(np.hypot(X - sx * 0.130, Y - 0.085) - 0.085) - 0.011, 0.135 - Y), 0.134, NARANJA, 0.010)
        R.capa(np.hypot(X - sx * 0.215, Y + 0.060) - 0.052, 0.134, NARANJA, 0.04)
    R.capa(np.hypot(X / 0.8, Y + 0.030) - 0.034, 0.146, ORO, 0.03)
    bo = np.maximum(np.hypot(X, Y + 0.085) - 0.165, Y + 0.085)
    R.capa(bo, 0.136, GRANATE, 0.006)
    R.capa(np.maximum(bo + 0.012, -0.135 - Y), 0.142, BLANCO, 0.006)
    R.capa(np.maximum(bo + 0.014, np.hypot(X, Y + 0.265) - 0.090), 0.142, ROJO, 0.012)
    # florones de las esquinas
    R.capa(np.hypot(1.6 - u, 1.6 - v) - 0.215, 0.185, ORO, 0.05)
    an = np.arctan2(1.6 - v, 1.6 - u)
    ro = np.hypot(1.6 - u, 1.6 - v)
    R.h = np.where(ro < 0.215, R.h - 0.035 * np.abs(np.sin(an * 4)) * ss(0.05, 0.14, ro), R.h).astype(F)
    R.capa(ro - 0.055, 0.215, ESMALTE, 0.03)
    e = np.hypot(1.18 - u, 1.18 - v)
    R.capa(np.where((u > 0.9) & (v > 0.9), e - 0.150, 9), 0.090, ORO, 0.04)
    R.capa(np.where((u > 0.9) & (v > 0.9), e - 0.060, 9), 0.115, TERC, 0.03)
    return talla(R, z, 0.0 * x - 1)


# ------------------------------------------------------------------------------------------------ muebles del salón
def leonplata(p):
    """león de plata sentado de guardia, con una zarpa sobre una bola de oro: 1.35 m (Rosenborg tiene tres)"""
    x, y, z = p
    P = Pieza(x.shape)
    q = (np.abs(x), y, z)
    # peana de mármol con moldura
    P.mas(cajar(p, (0, 0.075, 0.02), (0.36, 0.070, 0.50), 0.02), MARMN)
    P.mas(cajar(p, (0, 0.145, 0.02), (0.385, 0.018, 0.525), 0.012), ORO, 0.004)
    # cuerpo sentado, ancas y rabo
    P.mas(tira(p, [(0, 0.34, -0.26), (0, 0.52, -0.16), (0, 0.80, 0.04), (0, 0.98, 0.12)], [0.225, 0.215, 0.200, 0.180], 0.05), PLATA)
    P.mas(elip(q, (0.17, 0.32, -0.16), (0.140, 0.190, 0.235)), PLATA, 0.05)
    P.mas(tira(q, [(0.20, 0.215, -0.06), (0.215, 0.195, 0.16)], [0.065, 0.062], 0.03), PLATA, 0.03)
    for k in (-1, 0, 1):
        P.mas(esf(q, (0.215 + 0.040 * k, 0.190, 0.225), 0.036), PLATA, 0.015)
        P.mas(esf(q, (0.215 + 0.040 * k, 0.182, 0.262), 0.012), ORO, 0.004)
    P.mas(tira(p, [(0.05, 0.24, -0.42), (0.26, 0.24, -0.44), (0.40, 0.34, -0.34), (0.38, 0.52, -0.30), (0.30, 0.56, -0.34)], [0.040, 0.038, 0.034, 0.030, 0.028], 0.02), PLATA, 0.03)
    P.mas(elip(p, (0.27, 0.60, -0.35), (0.070, 0.095, 0.065)), PLATA2, 0.03)
    # patas de delante: una firme y otra sobre la bola
    P.mas(tira(p, [(-0.13, 0.74, 0.14), (-0.145, 0.46, 0.22), (-0.145, 0.22, 0.25)], [0.092, 0.066, 0.062], 0.03), PLATA, 0.04)
    P.mas(tira(p, [(0.13, 0.76, 0.14), (0.155, 0.60, 0.28), (0.155, 0.475, 0.33)], [0.092, 0.066, 0.060], 0.03), PLATA, 0.04)
    for k in (-1, 0, 1):
        P.mas(esf(p, (-0.145 + 0.042 * k, 0.190, 0.310), 0.038), PLATA, 0.015)
        P.mas(esf(p, (-0.145 + 0.042 * k, 0.182, 0.348), 0.012), ORO, 0.004)
        P.mas(esf(p, (0.155 + 0.040 * k, 0.468, 0.392), 0.036), PLATA, 0.015)
    P.mas(esf(p, (0.155, 0.300, 0.34), 0.142), ORO)
    P.mas(np.hypot(np.hypot(x - 0.155, z - 0.34) - 0.142, y - 0.300) - 0.012, ESMALTE)
    # melena por el pecho, a mechones, y cabeza
    for fila, (yy, zz, n, rr) in enumerate(((0.60, 0.26, 3, 0.095), (0.72, 0.27, 5, 0.100), (0.85, 0.25, 5, 0.105))):
        for k in range(n):
            u = (k - (n - 1) / 2) * 0.105
            P.mas(elip(p, (u, yy, zz - 0.9 * u * u), (0.062, rr, 0.062)), PLATA2 if (k + fila) % 2 else PLATA, 0.018)
    _leoncab(P, p, (0, 1.105, 0.20), 0.250, PLATA)
    P.mas(elip(p, (0, 0.735, 0.350), (0.070, 0.078, 0.028)), ORO, 0.004)
    P.mas(elip(p, (0, 0.735, 0.372), (0.044, 0.050, 0.018)), ESMALTE, 0.002)
    _corona(P, p, (0, 1.365, 0.14), 0.115)
    return P


def candelabro(p):
    """candelabro de pie de oro, con cinco velas encendidas a medio derretir: 2.15 m"""
    x, y, z = p
    P = Pieza(x.shape)
    r, th = np.hypot(x, z), np.arctan2(z, x)
    for k in range(3):  # tres garras de león
        a = 2 * np.pi * k / 3 + np.pi / 2
        c, s_ = np.cos(a), np.sin(a)
        P.mas(tira(p, [(0.03 * c, 0.24, 0.03 * s_), (0.13 * c, 0.20, 0.13 * s_), (0.22 * c, 0.10, 0.22 * s_), (0.27 * c, 0.045, 0.27 * s_)], [0.045, 0.042, 0.034, 0.042], 0.02), ORO, 0.02)
        for j in (-1, 0, 1):
            P.mas(esf(p, (0.30 * c - 0.030 * j * s_, 0.030, 0.30 * s_ + 0.030 * j * c), 0.024), ORO, 0.01)
    R = perfil(y, [0.18, 0.24, 0.29, 0.33, 0.42, 0.52, 0.60, 0.68, 0.90, 1.16, 1.24, 1.30, 1.36, 1.46, 1.54, 1.60], [0.060, 0.095, 0.050, 0.075, 0.105, 0.080, 0.036, 0.060, 0.044, 0.036, 0.075, 0.040, 0.070, 0.090, 0.045, 0.060])
    P.mas(np.maximum(np.abs(y - 0.89) - 0.71, r - R - 0.006 * np.cos(th * 8) * ss(0.05, 0.08, R)) * 0.8, ORO, 0.02)
    velas = [(0.0, 1.635, 0.0, 0.32)]
    for k in range(4):
        a = np.pi / 2 * k + np.pi / 4
        c, s_ = np.cos(a), np.sin(a)
        P.mas(tira(p, [(0.03 * c, 1.42, 0.03 * s_), (0.15 * c, 1.32, 0.15 * s_), (0.29 * c, 1.36, 0.29 * s_), (0.335 * c, 1.48, 0.335 * s_), (0.335 * c, 1.56, 0.335 * s_)], [0.026, 0.024, 0.022, 0.020, 0.022], 0.01), ORO, 0.012)
        P.mas(tira(p, [(0.10 * c, 1.345, 0.10 * s_), (0.17 * c, 1.43, 0.17 * s_), (0.235 * c, 1.43, 0.235 * s_)], [0.017, 0.015, 0.020], 0.01), ORO, 0.01)
        velas.append((0.335 * c, 1.60, 0.335 * s_, 0.22 + 0.05 * (k % 2)))
    for i, (cx, cy, cz, h) in enumerate(velas):
        rr = np.hypot(x - cx, z - cz)
        P.mas(np.maximum(rr - perfil(y, [cy - 0.05, cy - 0.01, cy + 0.02], [0.028, 0.062, 0.074]), np.abs(y - cy + 0.015) - 0.035), ORO, 0.01)
        P.mas(np.maximum(rr - 0.034 - 0.006 * np.sin(np.arctan2(z - cz, x - cx) * 3 + i) * ss(0, h, y - cy), np.abs(y - cy - h / 2) - h / 2), CERA, 0.008)
        for j in range(4):
            a = 1.6 * j + i
            P.mas(cap(p, (cx + 0.036 * np.cos(a), cy + h - 0.012, cz + 0.036 * np.sin(a)), (cx + 0.038 * np.cos(a), cy + h - 0.05 - 0.06 * float(azar(i, j)), cz + 0.038 * np.sin(a)), 0.009, 0.013), CERA, 0.008)
        P.mas(cap(p, (cx, cy + h, cz), (cx, cy + h + 0.030, cz), 0.006), NEGRO, 0.002)
    return P


def flama(p):
    """llama de vela: 0.16 m"""
    x, y, z = p
    P = Pieza(x.shape)
    P.mas(tira(p, [(0, 0.030, 0), (0.006, 0.070, 0), (-0.004, 0.115, 0), (0.004, 0.155, 0)], [0.026, 0.030, 0.017, 0.003], 0.01), NARANJA)
    P.mas(tira(p, [(0, 0.030, 0.010), (0.003, 0.062, 0.012), (0, 0.095, 0.010)], [0.021, 0.024, 0.006], 0.01), LUZ)
    return P


def peana(p):
    """tarima redonda para la silla: dos escalones de mármol y oro con alfombra roja; 3.6 m de ancho, 0.24 m de alto"""
    x, y, z = p
    P = Pieza(x.shape)
    r, th = np.hypot(x, z), np.arctan2(z, x)
    for R, y0, y1 in ((1.80, 0.0, 0.12), (1.45, 0.10, 0.24)):
        n = int(R * 14)
        t = ((th / (2 * np.pi) * n) % 1 - 0.5) * 2 * np.pi * R / n
        P.mas(np.maximum(r - R + 0.02, np.abs(y - (y0 + y1) / 2) - (y1 - y0) / 2) , MARMB)
        P.mas(np.hypot(r - R + 0.012, y - y1 + 0.016) - 0.020, ORO, 0.004)
        P.mas(np.hypot(r - R + 0.012, y - y0 - 0.014) - 0.016, ORO, 0.004)
        P.mas(np.sqrt((t / 1.5) ** 2 + ((y - (y0 + y1) / 2 - 0.004) / 0.8) ** 2 + (r - R + 0.02) ** 2) - 0.027, ORO, 0.004)
    P.mas(np.maximum(r - 1.34, np.abs(y - 0.243) - 0.010), TERC)
    P.mas(np.hypot(np.maximum(np.abs(r - 1.27) - 0.030, 0), y - 0.250) - 0.0065, TERC2)
    P.mas(np.hypot(np.maximum(np.abs(r - 1.18) - 0.004, 0), y - 0.250) - 0.006, TERC2)
    f = np.abs((th * 1.34 / 0.022) % 1 - 0.5) * 2
    P.mas(np.maximum(np.abs(r - 1.365) - 0.028, np.abs(y - 0.243) - 0.006 + 0.004 * f), TERC2)
    return P


def tronon(p):
    """trono de cuernos de narval: columnas blancas en espiral, cojines rojos, figuras de oro y dosel con corona; 1.9 x 3.5 m"""
    x, y, z = p
    P = Pieza(x.shape)
    ax = np.abs(x)
    q = (ax, y, z)

    def cuerno(P, a, b, ra, rb, k=0.0):
        a, b = np.array(a, float), np.array(b, float)
        L = np.linalg.norm(b - a)
        u = (b - a) / L
        o = np.cross(u, (0.0, 0.0, 1.0) if abs(u[2]) < 0.9 else (1.0, 0.0, 0.0))
        o /= np.linalg.norm(o)
        w = np.cross(u, o)
        v = [q[i] - a[i] for i in range(3)]
        t = v[0] * u[0] + v[1] * u[1] + v[2] * u[2]
        e, f = v[0] * o[0] + v[1] * o[1] + v[2] * o[2], v[0] * w[0] + v[1] * w[1] + v[2] * w[2]
        r = ra + (rb - ra) * np.clip(t / L, 0, 1)
        d = np.hypot(e, f) - r + 0.16 * r * np.cos(np.arctan2(f, e) - t * 34)
        P.mas(np.maximum(d * 0.8, np.maximum(-t, t - L)), MARFIL, k)

    P.mas(cajar(p, (0, 0.10, 0.05), (0.86, 0.10, 0.60), 0.02), MARMN)
    P.mas(cajar(p, (0, 0.205, 0.05), (0.89, 0.022, 0.63), 0.014), ORO, 0.004)
    for zz in (0.50, -0.40):
        cuerno(P, (0.70, 0.22, zz), (0.70, 0.62, zz), 0.062, 0.056)
        P.mas(esf(q, (0.70, 0.265, zz), 0.080), ORO, 0.01)
    P.mas(cajar(p, (0, 0.62, 0.04), (0.74, 0.060, 0.54), 0.02), ORO)
    P.mas(cajar(p, (0, 0.735, 0.05), (0.64, 0.075, 0.50), 0.07), TERC)
    for zz in (0.47,):
        P.mas(esf(q, (0.63, 0.735, zz), 0.040), TERC2, 0.006)
    # brazos con leoncitos de oro
    cuerno(P, (0.72, 1.12, -0.42), (0.72, 1.08, 0.40), 0.064, 0.060)
    cuerno(P, (0.72, 0.66, 0.42), (0.72, 1.06, 0.42), 0.056, 0.052)
    _leoncab(P, q, (0.72, 1.10, 0.50), 0.125, ORO)
    # respaldo de terciopelo entre cuernos en abanico
    P.mas(cajar(p, (0, 1.42, -0.42), (0.56, 0.66, 0.055), 0.05), TERC)
    P.mas(np.maximum(damasco(x, y, 0.40, 0.46), np.maximum(cajar(p, (0, 1.42, -0.36), (0.50, 0.60, 0.012), 0.004), -9)) * 0.7, TERC2, 0.002)
    P.mas(np.hypot(np.abs(cajar(p, (0, 1.42, 0), (0.56, 0.66, 9), 0.05)), z + 0.375) - 0.022, ORO)
    cuerno(P, (0.66, 0.66, -0.44), (0.70, 2.95, -0.44), 0.078, 0.060)
    for k, (tx, ty) in enumerate(((0.16, 2.72), (0.33, 2.66), (0.50, 2.52))):
        cuerno(P, (tx * 0.80, 2.06, -0.45), (tx, ty, -0.45), 0.046, 0.022)
        P.mas(esf(q, (tx, ty + 0.03, -0.45), 0.040), ORO, 0.006)
    cuerno(P, (0.0, 2.06, -0.45), (0.0, 2.62, -0.45), 0.052, 0.030)
    P.mas(cajar(p, (0, 2.09, -0.44), (0.62, 0.045, 0.075), 0.014), ORO, 0.006)
    # escudo en lo alto del respaldo
    P.mas(elip(p, (0, 2.24, -0.36), (0.170, 0.190, 0.050)), ESMALTE)
    P.mas(np.hypot((np.hypot(x / 0.170, (y - 2.24) / 0.190) - 1) * 0.18, z + 0.335) - 0.024, ORO, 0.004)
    P.mas(np.maximum(texto(x, y, 'C5', 0, 2.24, 0.160), np.abs(z + 0.315) - 0.022) * 0.9, ORO)
    # dosel: cornisa, faldones con borlas y corona
    P.mas(cajar(p, (0, 3.02, -0.10), (0.92, 0.055, 0.56), 0.016), ORO)
    P.mas(cajar(p, (0, 3.10, -0.10), (0.97, 0.030, 0.61), 0.014), ORO, 0.004)
    lado = np.where(ax / 0.92 > np.abs(z + 0.10) / 0.56, z, x)
    fe = np.abs(np.sin(lado * np.pi / 0.307))
    d = np.abs(cajar(p, (0, 0, -0.10), (0.89, 9, 0.53), 0.01)) - 0.016
    P.mas(np.maximum(d, np.maximum(y - 2.99, 2.86 - 0.14 * fe ** 0.6 - y)) * 0.8, TERC)
    P.mas(np.hypot(np.abs(cajar(p, (0, 0, -0.10), (0.89, 9, 0.53), 0.01)), y - 2.86 + 0.14 * fe ** 0.6) * 0.8 - 0.017, TERC2, 0.004)
    for k in range(7):
        P.mas(cap(q, (0.307 * k if k < 3 else 0.89, 2.855, 0.44 if k < 3 else 0.44 - 0.307 * (k - 3)), (0.307 * k if k < 3 else 0.89, 2.790, 0.44 if k < 3 else 0.44 - 0.307 * (k - 3)), 0.012, 0.030), TERC2, 0.004)
    _corona(P, p, (0, 3.20, -0.10), 0.200)
    for zz in (0.42,):
        P.mas(elip(q, (0.86, 3.22, zz), (0.055, 0.100, 0.055)), ORO, 0.01)
        P.mas(esf(q, (0.86, 3.34, zz), 0.042), ORO, 0.01)
    return P


# ------------------------------------------------------------------------------------------------ el castillo por fuera (1 unidad = 10 m)
def _ventc(P, x, y, dz, cx, cy, w, h, enc=True):
    """ventana del castillo: marco de arenisca, cristal encendido o apagado y parteluz; dz = distancia a la fachada"""
    s = rect(x, y, cx, cy, w, h, 0.0)
    P.mas(np.maximum(s - 0.014, np.abs(dz) - 0.016), ARENISCA)
    P.mas(np.maximum(rect(x, y, cx, cy + h / 2 + 0.024, w + 0.048, 0.016, 0.0), np.abs(dz) - 0.024), ARENISCA)
    P.mas(np.maximum(s, np.abs(dz) - 0.0175), AMAR if enc else NOCHE)
    P.mas(np.maximum(np.maximum(np.minimum(np.abs(x - cx) - 0.0045, np.abs(y - cy - h * 0.12) - 0.0045), s), np.abs(dz) - 0.022), ARENISCA)


def _aguja(P, p, cx, cz, y0, r, k=1.0):
    """remate danés de cobre verde: cornisa, bulbo, linterna abierta, otro bulbo y aguja con bola y veleta de oro"""
    x, y, z = p
    u, w, v = x - cx, z - cz, (y - y0) / k
    ro, th = np.hypot(u, w), np.arctan2(w, u)
    oc = ro * np.cos(((th + np.pi / 8) % (np.pi / 4)) - np.pi / 8)  # planta octogonal
    R = perfil(v, [0.0, 0.05, 0.12, 0.22, 0.33, 0.40, 0.43], [1.16, 1.22, 1.12, 0.94, 0.60, 0.46, 0.50]) * r
    P.mas(np.maximum(oc - R, np.maximum(-v, v - 0.43) * k) * 0.8, COBREV)
    P.mas(np.maximum(np.abs(((th / (np.pi / 4)) + 0.5) % 1 - 0.5) * ro * np.pi / 4 - 0.008, np.maximum(oc - R - 0.010, np.maximum(-v, v - 0.43) * k)) * 0.8, COBREV, 0.004)
    # linterna con arcos encendidos
    P.mas(np.maximum(oc - 0.40 * r, np.maximum(0.42 - v, v - 0.70) * k) * 0.9, AMAR)
    for i in range(8):
        a = np.pi / 4 * i + np.pi / 8
        P.mas(cap(p, (cx + 0.43 * r * np.cos(a), y0 + 0.43 * k, cz + 0.43 * r * np.sin(a)), (cx + 0.43 * r * np.cos(a), y0 + 0.69 * k, cz + 0.43 * r * np.sin(a)), 0.075 * r), COBREV)
    R = perfil(v, [0.68, 0.72, 0.80, 0.90, 0.98, 1.10, 1.70], [0.56, 0.60, 0.56, 0.40, 0.22, 0.15, 0.035]) * r
    P.mas(np.maximum(oc - R, np.maximum(0.68 - v, v - 1.70) * k) * 0.8, COBREV, 0.004)
    for vv, rr in ((1.12, 0.21), (1.42, 0.13), (1.72, 0.11)):
        P.mas(esf(p, (cx, y0 + vv * k, cz), rr * r), ORO, 0.004)
    P.mas(cap(p, (cx, y0 + 1.72 * k, cz), (cx, y0 + 1.95 * k, cz), 0.008), ORO)
    P.mas(np.maximum(poli2(x, y, [(cx + 0.006, y0 + 1.93 * k), (cx + 0.17, y0 + 1.90 * k), (cx + 0.12, y0 + 1.85 * k), (cx + 0.17, y0 + 1.80 * k), (cx + 0.006, y0 + 1.78 * k)]), np.abs(w) - 0.010), ROJO)


def _hastialc(P, p, cx, zf, y0, w):
    """hastial danés: escalones con volutas de arenisca, tres pisos de ventanas, frontoncillo y obeliscos"""
    x, y, z = p
    u = np.abs(x - cx)
    v = y - y0
    h = w * 1.30
    esc = np.minimum(np.maximum(u - w * 0.50, np.abs(v - 0.17 * h) - 0.17 * h), np.minimum(np.maximum(u - w * 0.36, np.abs(v - 0.46 * h) - 0.16 * h), np.maximum(u - w * 0.21, np.abs(v - 0.74 * h) - 0.16 * h)))
    P.mas(np.maximum(esc, np.abs(z - zf) - 0.050), LADD)
    dz = z - zf - 0.050
    for vv, ww in ((0.0, 0.53), (0.335, 0.54), (0.62, 0.40), (0.90, 0.25)):
        P.mas(np.maximum(u - w * ww, np.maximum(np.abs(v - vv * h) - 0.018, np.abs(z - zf) - 0.070)), ARENISCA)
    for vv, ww in ((0.42, 0.42), (0.70, 0.27)):  # volutas de los escalones
        P.mas(np.maximum(np.abs(np.hypot(u - w * ww, v - vv * h) - 0.045 * w / 0.62) - 0.014, np.abs(z - zf) - 0.062), ARENISCA)
        P.mas(np.maximum(np.hypot(u - w * ww, v - vv * h) - 0.018, np.abs(z - zf) - 0.066), ARENISCA)
    P.mas(np.maximum(np.hypot(u, v - 0.92 * h) - w * 0.17, np.maximum(0.90 * h - v, np.abs(z - zf) - 0.062)), ARENISCA)
    for uu, vv in ((0.48, 0.34), (0.35, 0.63), (0.0, 1.08)):
        P.mas(cap((u, y, z), (w * uu, y0 + vv * h, zf), (w * uu, y0 + vv * h + 0.17, zf), 0.026, 0.004), ARENISCA)
        P.mas(esf((u, y, z), (w * uu, y0 + vv * h + 0.030, zf), 0.034), ARENISCA)
    for k, (vv, xs) in enumerate(((0.165, (-0.27, 0.0, 0.27)), (0.475, (-0.15, 0.15)), (0.765, (0.0,)))):
        for a in xs:
            _ventc(P, x, y, dz, cx + a * w, y0 + vv * h, 0.13 * w, 0.17 * h, (k + int(a * 10)) % 3 != 1)


def castillod(p):
    """castillo danés de ladrillo rojo con bandas de arenisca, tres torres y agujas de cobre verde: 4.6 x 4.9 (= 46 x 49 m)"""
    x, y, z = p
    P = Pieza(x.shape)
    ax = np.abs(x)
    ZF_ = 0.46
    # cuerpo principal con zócalo, bandas y cornisa
    P.mas(cajar(p, (0, 0.80, 0), (1.72, 0.80, ZF_), 0.0), LADD)
    P.mas(cajar(p, (0, 0.08, 0), (1.76, 0.09, ZF_ + 0.04), 0.01), ROCAG)
    for yy, g in ((0.56, 0.014), (1.06, 0.014), (1.55, 0.034), (1.60, 0.054)):
        P.mas(cajar(p, (0, yy, 0), (1.72 + g, 0.016, ZF_ + g), 0.004), ARENISCA)
    # tejado de cobre a dos aguas, con costillas y buhardas
    te = np.maximum((np.abs(z) * 0.90 + (y - 1.60) * 0.52) - ZF_ * 0.90, np.maximum(ax - 1.72, 1.60 - y))
    P.mas(te * 0.95, COBREV)
    P.mas(np.maximum(te - 0.012, np.abs((x / 0.115) % 1 - 0.5) * 0.115 - 0.008) * 0.9, COBREV)
    P.mas(cap(p, (-1.72, 2.395, 0), (1.72, 2.395, 0), 0.026), ORO)
    for bx in (-1.28, -0.78, 0.78, 1.28):
        pass
    dz = z - ZF_
    for j, yy in enumerate((0.33, 0.81, 1.31)):
        for k in range(12):
            wx = -1.52 + 3.04 * k / 11
            if abs(wx) < 0.36:
                continue
            _ventc(P, x, y, dz, wx, yy, 0.125, 0.250 if j else 0.220, (k * 5 + j * 3) % 7 not in (1, 4))
    for cx in (-1.00, 1.00):
        _hastialc(P, p, cx, ZF_, 1.60, 0.86)
    # torre central, delante del cuerpo
    P.mas(cajar(p, (0, 1.48, 0.50), (0.34, 1.48, 0.30), 0.0), LADD)
    for sx in (-1, 1):  # cadenas de sillares en las esquinas
        for k in range(20):
            g = 0.055 if k % 2 else 0.085
            P.mas(cajar(p, (sx * (0.345 - g / 2), 0.16 + 0.145 * k, 0.80 - 0.04), (g / 2 + 0.004, 0.056, 0.048), 0.004), ARENISCA)
    for yy, g in ((0.56, 0.018), (1.06, 0.018), (1.60, 0.030), (2.12, 0.022), (2.86, 0.050), (2.94, 0.080)):
        P.mas(cajar(p, (0, yy, 0.50), (0.34 + g, 0.020, 0.30 + g), 0.004), ARENISCA)
    dt = z - 0.80
    for yy in (0.82, 1.33, 1.85):
        for sx in (-1, 1):
            _ventc(P, x, y, dt, sx * 0.125, yy, 0.130, 0.290, yy != 1.33 or sx > 0)
    # reloj de esmalte
    r = np.hypot(x, y - 2.48)
    P.mas(np.maximum(r - 0.255, np.abs(dt) - 0.030), ORO)
    P.mas(np.maximum(r - 0.215, np.abs(dt) - 0.036), ESMALTE)
    a = np.arctan2(y - 2.48, x)
    P.mas(np.maximum(np.maximum(np.abs(r - 0.175) - 0.028, np.abs(((a / (np.pi / 6)) + 0.5) % 1 - 0.5) * np.pi / 6 * r - 0.011), np.abs(dt) - 0.044), ORO)
    P.mas(np.maximum(np.minimum(segm2(x, y, (0, 2.48), (0.0, 2.63)) - 0.012, segm2(x, y, (0, 2.48), (0.095, 2.52)) - 0.014), np.abs(dt) - 0.050), ORO)
    # portada: arco, columnas, frontón y escudo de oro
    P.mas(np.maximum(rect(x, y, 0, 0.27, 0.46, 0.54, 0.0), np.abs(dt) - 0.040), ARENISCA)
    arco = np.minimum(rect(x, y, 0, 0.14, 0.24, 0.28, 0.0), np.hypot(x, y - 0.28) - 0.12)
    P.mas(np.maximum(arco - 0.025, np.abs(dt) - 0.050), ORO)
    P.mas(np.maximum(arco, np.abs(dt) - 0.054), NOGAL)
    P.mas(np.maximum(np.maximum(arco, np.minimum(np.abs(x) - 0.004, np.minimum(np.abs(np.abs(x) - 0.060) - 0.003, np.abs(np.abs(y - 0.20) - 0.09) - 0.004))), np.abs(dt) - 0.060), NEGRO)
    P.mas(cap((ax, y, z), (0.19, 0.03, 0.855), (0.19, 0.46, 0.855), 0.026, 0.022), ARENISCA)
    P.mas(np.maximum(poli2(x, y, [(-0.27, 0.54), (0.27, 0.54), (0.0, 0.70)]), np.abs(dt) - 0.075), ARENISCA)
    P.mas(elip(p, (0, 0.625, 0.885), (0.065, 0.075, 0.03)), ORO)
    _aguja(P, p, 0, 0.50, 2.96, 0.36, 1.0)
    # torres de los lados
    for sx in (-1, 1):
        q = (x * sx, y, z)
        P.mas(cajar(q, (1.86, 1.12, 0.22), (0.27, 1.12, 0.27), 0.0), LADD)
        P.mas(cajar(q, (1.86, 0.08, 0.22), (0.30, 0.09, 0.30), 0.01), ROCAG)
        for yy, g in ((0.56, 0.016), (1.06, 0.016), (1.60, 0.022), (2.16, 0.040), (2.23, 0.066)):
            P.mas(cajar(q, (1.86, yy, 0.22), (0.27 + g, 0.018, 0.27 + g), 0.004), ARENISCA)
        for k in range(15):
            g = 0.045 if k % 2 else 0.072
            for s2 in (-1, 1):
                P.mas(cajar(q, (1.86 + s2 * (0.274 - g / 2), 0.16 + 0.145 * k, 0.49 - 0.03), (g / 2 + 0.004, 0.054, 0.036), 0.004), ARENISCA)
        for j, yy in enumerate((0.33, 0.81, 1.31, 1.88)):
            _ventc(P, x, y, z - 0.49, sx * 1.86, yy, 0.150, 0.270, (j + (sx > 0)) % 2 == 0)
        _aguja(P, p, sx * 1.86, 0.22, 2.24, 0.29, 0.84)
    # escalinata
    for k in range(4):
        P.mas(cajar(p, (0, 0.020 + 0.022 * k, 0.98 - 0.045 * k), (0.40 - 0.035 * k, 0.014, 0.16), 0.004), ARENISCA)
    return P


def pretil(p):
    """pretil del puente del foso: balaustres de arenisca, pasamanos y pilar con bola; módulo de 3 x 1.5 m, a lo largo de x"""
    x, y, z = p
    P = Pieza(x.shape)
    P.mas(cajar(p, (1.5, 0.11, 0), (1.5, 0.11, 0.17), 0.02), ARENISCA)
    P.mas(cajar(p, (1.5, 0.99, 0), (1.5, 0.075, 0.19), 0.03), ARENISCA)
    P.mas(cajar(p, (1.5, 0.900, 0), (1.5, 0.028, 0.14), 0.01), ARENISCA)
    for k in range(8):
        cx = 0.42 + 0.31 * k
        r = np.hypot(x - cx, z)
        R = perfil(y, [0.20, 0.25, 0.30, 0.42, 0.56, 0.70, 0.76, 0.80, 0.88], [0.095, 0.095, 0.050, 0.100, 0.085, 0.048, 0.075, 0.050, 0.090])
        P.mas(np.maximum(r - R, np.abs(y - 0.545) - 0.35) * 0.8, ARENISCA)
    P.mas(cajar(p, (0.0, 0.60, 0), (0.20, 0.60, 0.22), 0.02), ARENISCA)
    P.mas(cajar(p, (0.0, 1.20, 0), (0.25, 0.045, 0.27), 0.02), ARENISCA, 0.004)
    P.mas(np.maximum(rect(x, y, 0, 0.60, 0.24, 0.62, 0.02), np.abs(np.abs(z) - 0.215) - 0.018), ROCAG)
    P.mas(esf(p, (0, 1.42, 0), 0.170), ORO, 0.0)
    P.mas(np.maximum(np.hypot(x, z) - 0.090, np.abs(y - 1.265) - 0.03), ORO, 0.01)
    return P


def topiario(p):
    """arbusto recortado en tres bolas sobre una maceta de piedra: 2.6 m"""
    x, y, z = p
    P = Pieza(x.shape)
    r, th = np.hypot(x, z), np.arctan2(z, x)
    P.mas(np.maximum(r - perfil(y, [0.0, 0.05, 0.10, 0.42, 0.50, 0.56], [0.26, 0.27, 0.22, 0.34, 0.40, 0.38]), np.abs(y - 0.28) - 0.28) * 0.8, ARENISCA)
    P.mas(np.sqrt((((th / (np.pi / 5)) % 1 - 0.5) * np.pi / 5 * 0.36) ** 2 + (y - 0.36) ** 2 + (r - 0.32) ** 2) - 0.050, ARENISCA, 0.02)
    P.mas(np.maximum(r - 0.050, np.abs(y - 1.3) - 0.85), ROBLE, 0.02)
    rng = np.random.default_rng(3)
    for cy, R in ((1.02, 0.46), (1.75, 0.35), (2.30, 0.24)):
        e = esf(p, (0, cy, 0), R)
        n = int(820 * R * R + 90)
        i = np.arange(n) + 0.5
        fi, la = np.arccos(1 - 2 * i / n), np.pi * (1 + 5 ** 0.5) * i
        d = np.full(x.shape, 9.0, F)
        cerca = np.abs(e) < 0.09
        q = [v[cerca] for v in p]
        dd = np.full(q[0].shape, 9.0, F)
        for a, b in zip(fi, la):
            c = (R * np.sin(a) * np.cos(b), cy + R * np.cos(a), R * np.sin(a) * np.sin(b))
            dd = np.minimum(dd, np.sqrt((q[0] - c[0]) ** 2 + (q[1] - c[1]) ** 2 + (q[2] - c[2]) ** 2) - 0.047)
        d[cerca] = dd
        P.mas(np.minimum(e + 0.02, d), HOJA, 0.0)
        P.m = np.where((P.m == HOJA) & (e < 0.012), VERDE, P.m).astype(np.int8)
    return P


# ------------------------------------------------------------------------------------------------ la gruta del vino (Ambras, Austria)
def sillah(p):
    """silla de hierro con cadenas y argollas de la gruta de Baco: 1.2 x 1.9 m"""
    x, y, z = p
    P = Pieza(x.shape)
    ax = np.abs(x)
    q = (ax, y, z)
    for zz, h in ((0.36, 0.92), (-0.34, 1.72)):
        P.mas(np.maximum(cajar(q, (0.46, h / 2, zz), (0.038, h / 2, 0.038), 0.006), -9), HIERRO)
        P.mas(cajar(q, (0.46, 0.035, zz), (0.062, 0.035, 0.062), 0.012), HIERRO, 0.004)
    P.mas(esf(q, (0.46, 1.78, -0.34), 0.068), HIERRO, 0.01)
    P.mas(cajar(p, (0, 0.52, 0.01), (0.50, 0.040, 0.42), 0.012), HIERRO)
    P.mas(cajar(p, (0, 0.585, 0.01), (0.46, 0.032, 0.38), 0.02), NOGAL)
    for k in range(4):
        P.menos(np.maximum(np.abs(x + 0.345 - 0.23 * k) - 0.006, 0.605 - y), 0.004)
    # respaldo: tablas, flejes con clavos y cara de Baco riéndose
    P.mas(cajar(p, (0, 1.14, -0.345), (0.43, 0.46, 0.030), 0.012), NOGAL)
    for yy in (0.78, 1.52):
        P.mas(cajar(p, (0, yy, -0.325), (0.47, 0.045, 0.045), 0.01), HIERRO)
        for k in range(6):
            P.mas(esf(p, (-0.40 + 0.16 * k, yy, -0.278), 0.021), PLATA2)
    r = np.hypot(x, (y - 1.15) * 0.95)
    P.mas(elip(p, (0, 1.14, -0.30), (0.185, 0.215, 0.075)), LATON)
    for k in range(9):
        a = np.pi * (k / 8)
        gx, gy = 0.205 * np.cos(a), 1.215 + 0.175 * np.sin(a)
        if k % 2:
            for dx, dy in ((0, 0), (-0.030, 0.018), (0.030, 0.018), (0, 0.040)):
                P.mas(esf(p, (gx + dx, gy + dy, -0.262), 0.026), MORADO, 0.003)
        else:
            P.mas(elip(p, (gx, gy, -0.272), (0.062, 0.050, 0.030)), HOJA, 0.004)
    # ojos cerrados de risa, nariz, mofletes, barba de rizos y la boca abierta
    P.mas(np.hypot(np.where(y > 1.165, np.hypot(ax - 0.075, y - 1.165) - 0.034, 9), z + 0.222) - 0.011, NOGAL2)
    P.mas(elip(p, (0, 1.120, -0.212), (0.036, 0.046, 0.034)), LATON, 0.012)
    P.mas(elip(q, (0.105, 1.095, -0.232), (0.050, 0.042, 0.034)), LATON, 0.012)
    for k in range(7):
        a = np.pi + np.pi * (k + 0.5) / 7
        P.mas(esf(p, (0.150 * np.cos(a), 1.065 + 0.165 * np.sin(a), -0.252), 0.042), LATON, 0.008)
    P.menos(np.maximum(elip(p, (0, 1.060, -0.225), (0.080, 0.075, 0.07)), y - 1.062), 0.006, GRANATE)
    P.mas(np.maximum(np.maximum(np.hypot(x, y - 1.060) - 0.072, np.abs(y - 1.052) - 0.012), np.abs(z + 0.250) - 0.012), BLANCO)
    # brazos y argolla abierta de cada lado
    P.mas(cajar(q, (0.46, 0.93, 0.0), (0.060, 0.035, 0.42), 0.014), NOGAL)
    P.mas(cajar(q, (0.46, 0.97, 0.20), (0.075, 0.012, 0.05), 0.006), HIERRO)
    P.mas(np.maximum(np.abs(np.hypot(ax - 0.46, y - 1.00) - 0.095) - 0.014, np.abs(z - 0.20) - 0.040), HIERRO, 0.004)
    # cadenas que cruzan por delante
    for k in range(9):
        t = (k + 0.5) / 9
        cx, cy, cz = 0.44 * (1 - 2 * t), 0.76 - 0.10 * np.sin(np.pi * t), 0.40 + 0.05 * np.sin(np.pi * t)
        a, b = (x - cx) / 1.0, (y - cy) if k % 2 else (z - cz)
        w = (z - cz) if k % 2 else (y - cy)
        P.mas(np.hypot(np.hypot(np.maximum(np.abs(a) - 0.030, 0), b) - 0.034, w) - 0.0145, PLATA2)
    return P


def copon(p):
    """copa gigante de cristal con vino tinto, pie de oro y racimo: 1.05 m"""
    x, y, z = p
    P = Pieza(x.shape)
    r, th = np.hypot(x, z), np.arctan2(z, x)
    P.mas(np.maximum(r - perfil(y, [0.0, 0.03, 0.06, 0.12], [0.200, 0.205, 0.150, 0.045]), np.abs(y - 0.06) - 0.06) * 0.8, ORO)
    P.mas(np.maximum(r - perfil(y, [0.10, 0.16, 0.20, 0.25, 0.30, 0.36, 0.42], [0.045, 0.035, 0.075, 0.040, 0.065, 0.040, 0.080]), np.abs(y - 0.26) - 0.16) * 0.8, ORO, 0.01)
    ys, rs = [0.40, 0.46, 0.56, 0.70, 0.86, 1.05], [0.060, 0.170, 0.245, 0.270, 0.262, 0.248]
    R = perfil(y, ys, rs)
    P.mas(np.maximum(r - R, np.maximum(0.40 - y, y - 0.94)) * 0.8, VINO, 0.004)
    P.mas(np.maximum(np.abs(r - R + 0.004) - 0.012, np.maximum(0.93 - y, y - 1.05)) * 0.9, CIELOT)
    P.mas(np.hypot(r - 0.246, y - 1.05) - 0.018, BLANCO, 0.004)
    P.mas(np.maximum(np.abs(((th / (np.pi / 4)) % 1) - 0.5) * np.pi / 4 * r - 0.010, np.maximum(np.abs(r - R) - 0.012, np.abs(y - 0.55) - 0.12)), ORO, 0.004)
    P.mas(np.maximum(np.abs(r - R) - 0.016, np.abs(y - 0.700) - 0.016), ORO, 0.004)
    # brillos blancos del cristal
    for a0, y0, y1 in ((1.05, 0.74, 0.90), (1.32, 0.80, 0.88)):
        c = perfil(np.array([y0, y1], F), ys, rs)
        P.mas(cap(p, (c[0] * np.cos(a0), y0, c[0] * np.sin(a0)), (c[1] * np.cos(a0), y1, c[1] * np.sin(a0)), 0.017), BLANCO)
    for i, (a, b) in enumerate(((0, 0), (-0.042, 0.03), (0.042, 0.03), (0, 0.055), (-0.03, -0.035), (0.03, -0.035), (0, -0.07))):
        P.mas(esf(p, (a, 0.585 + b, 0.262), 0.034), MORADO, 0.004)
    P.mas(elip(p, (0.035, 0.675, 0.275), (0.045, 0.022, 0.016)), VERDE, 0.004)
    return P


def barrilv(p):
    """barrica de vino tumbada, con aros de hierro, tapa y grifo de latón que mira a +z: 1.3 m de ancho"""
    x, y, z = p
    P = Pieza(x.shape)
    r, th = np.hypot(x, y), np.arctan2(y, x)
    R = 0.62 - 0.12 * (z / 0.80) ** 2
    n = 22
    g = np.abs(((th / (2 * np.pi)) * n) % 1 - 0.5) * 2 * np.pi * r / n * 2
    P.mas(np.maximum(r - R + 0.010 * ss(0.10, 0.0, 0.5 * 2 * np.pi * 0.6 / n * 2 - g) * 0 + 0.008 * ss(0.985, 1.0, g / (2 * np.pi * r / n + 1e-6)), np.abs(z) - 0.80), NOGAL)
    P.menos(np.maximum(r - 0.455, 0.735 - np.abs(z)), 0.006, NOGAL2)
    dl = np.abs((x / 0.15) % 1 - 0.5) * 0.15
    P.menos(np.maximum(np.maximum(0.066 - dl, r - 0.45), 0.724 - np.abs(z)), 0.004)
    for zz in (-0.72, -0.52, -0.24, 0.24, 0.52, 0.72):
        P.mas(np.maximum(np.abs(r - R - 0.004) - 0.014, np.abs(z - zz) - 0.036), HIERRO, 0.003)
        for a in (0.4, 2.0, 3.7, 5.2):
            rr = 0.62 - 0.12 * (zz / 0.80) ** 2 + 0.018
            P.mas(esf(p, (rr * np.cos(a), rr * np.sin(a), zz), 0.018), PLATA2)
    # travesaño de la tapa, letra y grifo
    P.mas(cajar(p, (0, 0.10, 0.752), (0.425, 0.062, 0.022), 0.01), NOGAL, 0.004)
    P.mas(cap(p, (0, -0.27, 0.70), (0, -0.27, 0.90), 0.036, 0.032), LATON)
    P.mas(cap(p, (0, -0.27, 0.885), (0, -0.36, 0.895), 0.030, 0.034), LATON, 0.01)
    P.mas(cap(p, (0, -0.26, 0.82), (0, -0.17, 0.82), 0.016), LATON, 0.006)
    P.mas(cap(p, (-0.060, -0.165, 0.82), (0.060, -0.165, 0.82), 0.020), ROJO, 0.004)
    # calzos
    for zz in (-0.45, 0.45):
        P.mas(np.maximum(np.maximum(np.maximum(np.abs(x) - 0.52, np.abs(z - zz) - 0.07), np.abs(y + 0.60) - 0.12), 0.63 - np.hypot(x, y)), ROBLE)
    return P


@repetible(4.0)
def murogruta(p):
    """pared de la bodega: roca irregular con sillares gastados, nichos con botellas y musgo; 4 x 4 m, se repite de lado"""
    x, y, z = p
    R = Relieve(x.shape, ROCAG)
    k = 2 * np.pi / 4.0
    # piedras irregulares: celdas de Voronoi
    f1, f2, idc = np.full(x.shape, 9.0, F), np.full(x.shape, 9.0, F), np.zeros(x.shape, F)
    nx, ny = 8, 9
    for i in range(-1, nx + 1):
        for j in range(-1, ny + 1):
            im = i % nx
            cx = (i + 0.5 + 0.5 * (j % 2) + 0.34 * (float(azar(im, j, 1)) - 0.5)) * 4.0 / nx
            cy = (j + 0.5 + 0.40 * (float(azar(im, j, 2)) - 0.5)) * 4.0 / ny
            d = np.hypot((x - cx) * 0.82, (y - cy) * 1.10)
            m = d < f1
            f2 = np.where(m, f1, np.minimum(f2, d))
            idc = np.where(m, float(azar(im, j, 7)), idc)
            f1 = np.where(m, d, f1)
    b = f2 - f1
    R.h = (0.105 * ss(0.0, 0.10, b) + 0.05 * idc + 0.010 * np.sin(k * 9 * x + 3 * np.sin(k * 5 * y)) * np.sin(k * 7 * y)).astype(F)
    R.m = np.where(b < 0.020, JUNTA, np.where(idc < 0.52, ROCAG, np.where(idc < 0.86, HORM2, ARENISCA))).astype(np.int8)
    mus = 0.5 + 0.5 * np.sin(k * 3 * x + 2.0 * np.sin(k * 2 * y + 1)) * np.sin(k * 4 * y + 1.5 * np.sin(k * 5 * x))
    R.m = np.where((mus > 0.66) & (b < 0.055), VERDE, R.m).astype(np.int8)
    # nichos con botellas y con una vela
    for cx, cy, w, h in ((1.0, 1.95, 0.92, 0.86), (3.0, 1.95, 0.92, 0.86)):
        s = np.minimum(rect(x, y, cx, cy, w, h, 0.0), np.maximum(np.hypot(x - cx, y - cy - h / 2) - w / 2, cy + h / 2 - y))
        R.capa(s - 0.15, 0.180, ARENISCA, 0.03)
        a = np.arctan2(y - cy - h / 2, x - cx)
        ju = np.where(y > cy + h / 2, np.abs(((a / (np.pi / 7)) % 1) - 0.5) > 0.46, np.abs(((y / 0.21) % 1) - 0.5) > 0.46)
        R.h = np.where((s < 0.15) & ju, R.h - 0.03, R.h).astype(F)
        R.m = np.where((s < 0.15) & (s > 0) & ju, JUNTA, R.m).astype(np.int8)
        R.h, R.m = np.where(s < 0, 0.01, R.h).astype(F), np.where(s < 0, NOGAL2, R.m).astype(np.int8)
        for j in range(5):
            for i in range(4):
                bx, by = cx - 0.33 + 0.22 * i + 0.11 * (j % 2) - 0.055, cy - 0.31 + 0.205 * j
                if abs(bx - cx) > w / 2 - 0.09:
                    continue
                R.capa(np.hypot(x - bx, y - by) - 0.098, 0.095, VERDE2 if (i + j) % 3 else GRANATE, 0.05)
                R.capa(np.hypot(x - bx, y - by) - 0.044, 0.120, CREMA2, 0.02)
                R.capa(np.hypot(x - bx, y - by) - 0.024, 0.135, ROBLE, 0.01)
        R.capa(rect(x, y, cx, cy - h / 2 - 0.02, w + 0.36, 0.10, 0.02), 0.215, ARENISCA, 0.03)
    return talla(R, z, 0.0 * x - 1)


@repetible(2.4)
def sueloc(p):
    """suelo de losas de piedra gastada de la bodega: 2.4 x 2.4 m, se repite"""
    x, y, z = p
    R = Relieve(x.shape, ROCAG)
    fil = np.floor(y / 0.40).astype(int)
    an = 0.60
    i = np.floor((x + 0.30 * (fil % 2)) / an).astype(int)
    r = azar(i % 4, fil % 6)
    u = (0.5 - np.abs(((x + 0.30 * (fil % 2)) / an) % 1 - 0.5)) * an
    v = (0.5 - np.abs((y / 0.40) % 1 - 0.5)) * 0.40
    b = smin(u, v, 0.05)
    k = 2 * np.pi / 2.4
    R.h = (0.030 * ss(0.0, 0.05, b) + 0.010 * r + 0.004 * np.sin(k * 5 * x + 2 * np.sin(k * 3 * y)) * np.sin(k * 6 * y)).astype(F)
    R.m = np.where(b < 0.010, JUNTA, np.where(r < 0.4, ROCAG, np.where(r < 0.75, HORM2, HORM))).astype(np.int8)
    return talla(R, z, 0.0 * x - 1)


# ------------------------------------------------------------------------------------------------ el museo de hoy
MUS_W, MUS_H = 3.2, 5.0


@repetible(3.2)
def muromus(p):
    """pared de galería de museo: damasco verde, zócalo de madera, moldura y cornisa; 3.2 x 5 m, se repite"""
    x, y, z = p
    R = Relieve(x.shape, MUSGO)
    d = damasco(x, y, 0.40, 0.50)
    R.m = np.where(d < 0, MUSGO2, R.m).astype(np.int8)
    R.h = (0.006 * ss(0.004, -0.004, d)).astype(F)
    R.capa(y - 1.02, 0.030, NOGAL, 0.012)
    R.capa(y - 0.20, 0.060, NOGAL2, 0.02)
    for yy, h, g in ((0.225, 0.024, 0.075), (0.99, 0.030, 0.080), (1.045, 0.024, 0.100)):
        R.capa(np.abs(y - yy) - h, g, NOGAL, 0.016)
    q = rect((x % 1.6), y, 0.8, 0.60, 1.36, 0.58, 0.02)
    R.capa(np.abs(q) - 0.030, 0.058, NOGAL, 0.018)
    R.capa(np.abs(q + 0.055) - 0.008, 0.046, ORO, 0.006)
    R.capa(q + 0.10, 0.048, NOGAL, 0.03)
    for yy, h, g, m in ((4.40, 0.016, 0.060, ORO), (4.50, 0.060, 0.120, YESO), (4.62, 0.030, 0.170, ORO), (4.78, 0.110, 0.200, YESO), (4.95, 0.060, 0.260, YESO)):
        R.capa(np.abs(y - yy) - h, g, m, 0.02)
    t = (x % 0.16) - 0.08
    R.capa(np.maximum(np.hypot(t, (y - 4.78) * 0.8) - 0.056, np.abs(y - 4.78) - 0.08), 0.240, ORO, 0.03)
    return talla(R, z, 0.0 * x - 1)


@repetible(2.4)
def tarimam(p):
    """parqué de espiga del museo, de roble encerado: 2.4 x 2.4 m, se repite"""
    x, y, z = p
    R = Relieve(x.shape, ROBLE)
    W, L = 0.15, 0.60  # espiga recta: columnas de 0.6 m con las tablas a 45 grados
    col = np.floor(x / L).astype(int)
    s = np.where(col % 2 == 0, 1.0, -1.0)
    v = y + s * ((x % L) - L / 2)
    k = np.floor(v / (W * 2 ** 0.5)).astype(int)
    b = np.minimum((0.5 - np.abs((v / (W * 2 ** 0.5)) % 1 - 0.5)) * W, (0.5 - np.abs((x / L) % 1 - 0.5)) * L)
    n = int(round(2.4 / (W * 2 ** 0.5)))
    r = azar(col % 4, k % n)
    R.m = np.where(r < 0.36, ROBLE, np.where(r < 0.72, ROBLE2, NOGAL)).astype(np.int8)
    R.h = (0.010 * ss(0.0, 0.008, b) + 0.0014 * np.sin((x * s - y) * 90 + 3 * np.sin(v * 12 + r * 9))).astype(F)
    R.m = np.where(b < 0.003, NOGAL2, R.m).astype(np.int8)
    return talla(R, z, 0.0 * x - 1)


def marcor(p):
    """marco dorado de retrato, con hojas, conchas y cartela; hueco de 1.10 x 1.40 m, centrado en el origen"""
    x, y, z = p
    P = Pieza(x.shape)
    ax, ay = np.abs(x), np.abs(y)
    s = rect(x, y, 0, 0, 1.10, 1.40, 0.02)
    P.mas(np.maximum(np.abs(s - 0.125) - 0.125, np.abs(z - 0.020) - 0.045 - 0.030 * np.sin(np.pi * np.clip(s / 0.25, 0, 1))) * 0.8, ORO)
    P.mas(np.hypot(s - 0.012, z - 0.066) - 0.018, ORO, 0.004)
    P.mas(np.hypot(s - 0.235, z - 0.055) - 0.024, ORO, 0.004)
    lado = np.where(ax - 0.55 > ay - 0.70, y, x)
    o = (lado / 0.105) % 1 - 0.5
    P.mas(np.sqrt((o * 0.105 / 1.0) ** 2 + ((s - 0.120) / 1.5) ** 2 + (z - 0.085) ** 2) - 0.045, ORO, 0.008)
    for sx, sy in ((1, 1),):
        for r, d in ((0.150, 0.0), (0.095, 0.03)):
            P.mas(np.sqrt((ax - 0.675) ** 2 + (ay - 0.825) ** 2 + ((z - 0.055 - d) * 1.6) ** 2) - r, ORO, 0.02)
        for k in range(5):
            a = np.pi / 4 + (k - 2) * 0.42
            P.mas(cap((ax, ay, z), (0.675, 0.825, 0.12), (0.675 + 0.185 * np.cos(a), 0.825 + 0.185 * np.sin(a), 0.07), 0.034, 0.042), ORO, 0.014)
    # concha y corona arriba, cartela abajo
    for k in range(7):
        a = np.pi / 2 + (k - 3) * 0.36
        P.mas(cap(p, (0, 0.80, 0.09), (0.215 * np.cos(a), 0.80 + 0.235 * np.sin(a), 0.07), 0.026, 0.046), ORO, 0.012)
    P.mas(esf(p, (0, 0.80, 0.115), 0.062), ROJO, 0.004)
    P.mas(cajar(p, (0, -0.825, 0.095), (0.255, 0.060, 0.022), 0.018), LATON, 0.006)
    P.mas(np.maximum(np.minimum(np.abs(y + 0.812) - 0.007, np.abs(y + 0.842) - 0.006), np.maximum(ax - 0.19, np.abs(z - 0.118) - 0.006)), NOGAL2)
    return P


def poste(p):
    """poste dorado de cordón de museo: 1.05 m, con las dos argollas en x"""
    x, y, z = p
    P = Pieza(x.shape)
    r = np.hypot(x, z)
    P.mas(np.maximum(r - perfil(y, [0.0, 0.03, 0.06, 0.10, 0.14], [0.185, 0.190, 0.150, 0.070, 0.034]), np.abs(y - 0.07) - 0.07) * 0.8, LATON)
    P.mas(cap(p, (0, 0.10, 0), (0, 0.90, 0), 0.030), LATON, 0.01)
    P.mas(np.maximum(r - perfil(y, [0.84, 0.87, 0.90, 0.94, 0.96], [0.034, 0.058, 0.062, 0.050, 0.030]), np.abs(y - 0.90) - 0.06) * 0.8, LATON, 0.004)
    P.mas(esf(p, (0, 0.995, 0), 0.058), LATON, 0.006)
    P.mas(np.hypot(np.hypot(np.abs(x) - 0.075, y - 0.865) - 0.028, z) - 0.010, LATON, 0.002)
    return P


def noseas(p):
    """cartel de museo de pie, esmaltado en rojo: DO NOT SIT con una silla tachada; 0.86 x 1.55 m"""
    x, y, z = p
    P = Pieza(x.shape)
    ax = np.abs(x)
    P.mas(np.maximum(np.hypot(x, z) - perfil(y, [0.0, 0.025, 0.05, 0.09], [0.200, 0.205, 0.150, 0.034]), np.abs(y - 0.045) - 0.045) * 0.8, LATON)
    P.mas(cap(p, (0, 0.08, 0), (0, 0.70, 0), 0.028), LATON, 0.01)
    s = rect(x, y, 0, 1.10, 0.80, 0.82, 0.06)
    P.mas(np.maximum(s, np.abs(z) - 0.026), CREMA, 0.004)
    P.mas(np.hypot(s + 0.004, z - 0.010) - 0.028, LATON, 0.004)
    # señal: círculo rojo con la silla dentro
    r = np.hypot(x, y - 1.245)
    si = np.minimum(np.minimum(rect(x, y, -0.062, 1.285, 0.034, 0.20, 0.008), rect(x, y, 0.005, 1.215, 0.165, 0.036, 0.008)), np.minimum(rect(x, y, -0.060, 1.145, 0.030, 0.12, 0.006), rect(x, y, 0.070, 1.145, 0.030, 0.12, 0.006)))
    P.mas(np.maximum(si, np.abs(z - 0.030) - 0.012), NEGRO)
    P.mas(np.maximum(np.minimum(np.abs(r - 0.185) - 0.024, np.maximum(np.abs((x + y - 1.245) * 0.7071) - 0.020, r - 0.185)), np.abs(z - 0.034) - 0.018), ROJO)
    P.mas(np.maximum(np.minimum(texto(x, y, 'DO NOT', 0, 0.930, 0.115), texto(x, y, 'SIT!', 0, 0.785, 0.125)), np.abs(z - 0.032) - 0.016) * 0.9, NOCHE)
    return P


def peanam(p):
    """pedestal de museo: tarima cuadrada blanca con canto de roble y cartela; 2.0 x 0.22 x 1.7 m"""
    x, y, z = p
    P = Pieza(x.shape)
    P.mas(cajar(p, (0, 0.10, 0), (1.00, 0.10, 0.85), 0.02), YESO)
    P.mas(cajar(p, (0, 0.035, 0), (1.03, 0.036, 0.88), 0.012), NOGAL, 0.004)
    P.mas(cajar(p, (0, 0.205, 0), (1.03, 0.020, 0.88), 0.012), NOGAL, 0.004)
    P.mas(cajar(p, (0, 0.226, 0), (0.94, 0.008, 0.79), 0.006), TERC)
    P.mas(cajar(p, (0, 0.120, 0.872), (0.52, 0.074, 0.020), 0.010), LATON, 0.002)
    P.mas(cajar(p, (0, 0.120, 0.880), (0.50, 0.056, 0.020), 0.008), ESMALTE)
    P.mas(np.maximum(texto(x, y, 'THE TRAP CHAIR', 0, 0.120, 0.078), np.abs(z - 0.900) - 0.010) * 0.9, BLANCO)
    return P


def lupa(p):
    """lupa gigante de latón con mango de madera: 1.0 m; el cristal lo pone la escena"""
    x, y, z = p
    P = Pieza(x.shape)
    r = np.hypot(x, y - 0.62)
    P.mas(np.hypot(r - 0.300, z * 0.8) - 0.036, LATON)
    P.mas(np.hypot(r - 0.268, z) - 0.014, ORO, 0.004)
    P.mas(cap(p, (0, 0.30, 0), (0, 0.22, 0), 0.040, 0.050), LATON, 0.01)
    P.mas(np.maximum(np.hypot(x, z) - perfil(y, [-0.24, -0.20, -0.05, 0.10, 0.22], [0.040, 0.062, 0.054, 0.062, 0.044]), np.abs(y + 0.01) - 0.23) * 0.8, NOGAL, 0.004)
    P.mas(esf(p, (0, -0.25, 0), 0.052), LATON, 0.006)
    return P


FIG = {'sillat': sillat, 'cepo': cepo, 'candado': candado, 'deposito': deposito, 'tuberia': tuberia, 'fuelle': fuelle, 'bocina': bocina, 'placaw': placaw, 'placap': placap, 'placaf': placaf, 'cojinp': cojinp, 'esposas': esposas, 'pistola': pistola,
       'murotapiz': murotapiz, 'ventanalr': ventanalr, 'marmolr': marmolr, 'techor': techor,
       'leonplata': leonplata, 'candelabro': candelabro, 'flama': flama, 'peana': peana, 'tronon': tronon, 'castillod': castillod, 'pretil': pretil, 'topiario': topiario,
       'sillah': sillah, 'copon': copon, 'barrilv': barrilv, 'murogruta': murogruta, 'sueloc': sueloc,
       'muromus': muromus, 'tarimam': tarimam, 'marcor': marcor, 'poste': poste, 'noseas': noseas, 'peanam': peanam, 'lupa': lupa}
PARTES = {
    'sillat': {'esc': 1.4, 'cajas': [((-0.74, -0.02, -0.68), (0.74, 1.24, 0.68), 1.35, 120000), ((-0.74, 1.24, -0.68), (0.74, 2.72, -0.16), 1.35, 90000)]},
    'cepo': {'esc': 0.8, 'cajas': [((-0.61, -0.10, -0.08), (0.10, 0.14, 0.14), 0.52, 22000)]},
    'candado': {'esc': 0.8, 'cajas': [((-0.17, -0.15, -0.08), (0.17, 0.21, 0.08), 0.5, 18000)]},
    'deposito': {'esc': 1.0, 'cajas': [((-0.44, -0.06, -0.15), (0.44, 1.05, 0.18), 0.9, 36000)]},
    'tuberia': {'esc': 1.0, 'cajas': [((0.02, 0.28, -0.63), (0.72, 1.06, 0.56), 0.9, 26000)]},
    'fuelle': {'esc': 1.0, 'cajas': [((-0.47, -0.02, -0.36), (0.47, 0.38, 0.42), 0.9, 40000)]},
    'bocina': {'esc': 0.8, 'cajas': [((-0.19, -0.19, -0.02), (0.19, 0.19, 0.30), 0.7, 12000)]},
    'placaw': {'esc': 0.9, 'cajas': [((-0.53, -0.20, -0.05), (0.53, 0.20, 0.07), 0.7, 20000)]},
    'placap': {'esc': 0.9, 'cajas': [((-0.49, -0.20, -0.05), (0.49, 0.20, 0.07), 0.7, 20000)]},
    'placaf': {'esc': 0.9, 'cajas': [((-0.44, -0.20, -0.05), (0.44, 0.20, 0.07), 0.7, 20000)]},
    'cojinp': {'esc': 1.0, 'cajas': [((-0.48, -0.48, -0.20), (0.48, 0.73, 0.20), 0.85, 30000)]},
    'esposas': {'esc': 1.0, 'cajas': [((-0.68, -0.28, -0.09), (0.68, 0.28, 0.09), 0.75, 34000)]},
    'pistola': {'esc': 1.0, 'cajas': [((-0.70, -0.42, -0.15), (0.48, 0.57, 0.15), 0.85, 34000)]},
    'murotapiz': {'esc': 2.0, 'cajas': [((0, 0, -0.03), (3.2, 6.2, 0.34), 4.0, 9000)]},
    'ventanalr': {'esc': 2.0, 'cajas': [((0, 0, -0.03), (3.2, 6.2, 0.34), 4.0, 9000)]},
    'marmolr': {'esc': 1.6, 'cajas': [((0, 0, -0.03), (2.4, 2.4, 0.05), 4.0, 2000)]},
    'techor': {'esc': 2.0, 'cajas': [((0, 0, -0.03), (3.2, 3.2, 0.26), 4.0, 6000)]},
    'leonplata': {'esc': 1.2, 'cajas': [((-0.50, 0, -0.60), (0.55, 0.80, 0.60), 1.0, 26000), ((-0.50, 0.80, -0.60), (0.55, 1.66, 0.62), 0.8, 40000)]},
    'candelabro': {'esc': 1.0, 'cajas': [((-0.42, 0, -0.42), (0.42, 1.25, 0.42), 1.0, 16000), ((-0.46, 1.25, -0.46), (0.46, 2.08, 0.46), 0.9, 26000)]},
    'flama': {'esc': 0.4, 'cajas': [((-0.05, -0.01, -0.05), (0.05, 0.17, 0.05), 0.4, 1500)]},
    'peana': {'esc': 1.8, 'cajas': [((-1.86, -0.01, -1.86), (1.86, 0.29, 1.86), 1.7, 40000)]},
    'tronon': {'esc': 1.5, 'cajas': [((-1.02, 0, -0.76), (1.02, 1.30, 0.78), 1.2, 40000), ((-1.02, 1.30, -0.76), (1.02, 3.66, 0.62), 1.2, 60000)]},
    'castillod': {'esc': 2.4, 'cajas': [((-2.26, 0, -0.60), (2.26, 1.62, 1.18), 1.35, 90000), ((-2.26, 1.62, -0.60), (2.26, 3.00, 0.95), 1.35, 70000), ((-2.26, 3.00, -0.32), (2.26, 5.02, 1.06), 1.35, 40000)]},
    'pretil': {'esc': 1.5, 'cajas': [((-0.28, -0.01, -0.30), (3.0, 1.62, 0.30), 1.4, 14000)]},
    'topiario': {'esc': 1.5, 'cajas': [((-0.56, 0, -0.56), (0.56, 2.60, 0.56), 1.6, 26000)]},
    'sillah': {'esc': 1.2, 'cajas': [((-0.62, 0, -0.44), (0.62, 1.88, 0.52), 1.0, 46000)]},
    'copon': {'esc': 0.9, 'cajas': [((-0.30, 0, -0.30), (0.30, 1.08, 0.32), 0.8, 20000)]},
    'barrilv': {'esc': 1.4, 'cajas': [((-0.68, -0.74, -0.84), (0.68, 0.68, 0.94), 1.2, 22000)]},
    'murogruta': {'esc': 2.0, 'cajas': [((0, 0, -0.03), (4.0, 4.0, 0.28), 4.0, 6000)]},
    'sueloc': {'esc': 1.6, 'cajas': [((0, 0, -0.03), (2.4, 2.4, 0.07), 4.0, 2000)]},
    'muromus': {'esc': 2.0, 'cajas': [((0, 0, -0.03), (3.2, 5.0, 0.30), 4.0, 6000)]},
    'tarimam': {'esc': 1.6, 'cajas': [((0, 0, -0.03), (2.4, 2.4, 0.05), 4.0, 2000)]},
    'marcor': {'esc': 1.4, 'cajas': [((-0.95, -1.12, -0.06), (0.95, 1.16, 0.22), 1.1, 46000)]},
    'poste': {'esc': 0.9, 'cajas': [((-0.20, 0, -0.20), (0.20, 1.07, 0.20), 0.8, 12000)]},
    'noseas': {'esc': 1.0, 'cajas': [((-0.47, 0, -0.22), (0.47, 1.56, 0.22), 0.8, 30000)]},
    'peanam': {'esc': 1.5, 'cajas': [((-1.06, -0.01, -0.91), (1.06, 0.26, 0.92), 1.3, 14000)]},
    'lupa': {'esc': 0.9, 'cajas': [((-0.36, -0.32, -0.08), (0.36, 0.98, 0.08), 0.8, 16000)]},
}
TEXTURA = {'sillat': 460, 'cepo': 700, 'candado': 900, 'deposito': 620, 'tuberia': 420, 'fuelle': 560, 'bocina': 520, 'placaw': 620, 'placap': 620, 'placaf': 620, 'cojinp': 620, 'esposas': 560, 'pistola': 560,
           'leonplata': 460, 'candelabro': 420, 'peana': 300, 'tronon': 330, 'castillod': 520, 'pretil': 260, 'sillah': 420, 'copon': 520, 'barrilv': 360, 'marcor': 420, 'poste': 460, 'noseas': 620, 'peanam': 420, 'lupa': 460}
PLANAS = {
    'murotapiz': (((0, 0, -0.03), (3.2, 6.2, 0.34)), 0.0028),
    'ventanalr': (((0, 0, -0.03), (3.2, 6.2, 0.34)), 0.0028),
    'marmolr': (((0, 0, -0.03), (2.4, 2.4, 0.05)), 0.0022),
    'techor': (((0, 0, -0.03), (3.2, 3.2, 0.26)), 0.0030),
    'murogruta': (((0, 0, -0.03), (4.0, 4.0, 0.28)), 0.0034),
    'sueloc': (((0, 0, -0.03), (2.4, 2.4, 0.07)), 0.0030),
    'muromus': (((0, 0, -0.03), (3.2, 5.0, 0.30)), 0.0032),
    'tarimam': (((0, 0, -0.03), (2.4, 2.4, 0.05)), 0.0026),
}
