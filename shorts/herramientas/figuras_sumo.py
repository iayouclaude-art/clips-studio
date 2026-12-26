# Esculturas del vídeo 14 (los tramposos del sumo): el estadio (ring de barro, tejado colgante, borlas, tablero de victorias),
# la calle del torneo, el baño, el despacho de los economistas, el pasillo, el aula, la rueda de prensa y la comisaría.
# Las usa esculpir.py; materiales y ayudas, en figuras_tubo.py.
import numpy as np

from barro import F, Pieza, cajar, cap, elip, esf, motas, perfil, poli2, segm2, smax, smin, ss, tira  # noqa: F401
from figuras_tubo import (AMAR, AZUL, BLANCO, BRONCE, CELESTE, CREMA, CREMA2, CREMA3, CRISTAL, GOMA, GRANATE, HOJA, HORM, HORM2, JUNTA, LUZ, METAL, MORADO, NARANJA, NEGRO, NOCHE,  # noqa: F401
                          ORO, PIZARRA, ROBLE, ROBLE2, ROJO, ROSA, TELA, TELA2, VERDE, VERDE2, VERDECL, VIDRIO, YESO, YESO2, azar, losetas, rect, talla, texto)
from figuras_tubo import COLOR as _COLOR
from figuras_wei import Relieve

(BARRO, BARRO2, PAJA, PAJA2, CIPRES, CIPRES2, CORTEZAT, SEDA, SEDA2, TATAMI, TATAMI2, PAPELJ, COBREV, COBREV2, NIEVE, FUJI, MAR, MAR2, CIELO, CIELO2, CARTON, CARTON2, CORCHO, TIZA, PIZV, HILO, TOFU,
 TECLA, PERLA, AGUAT, MURO, MURO2, VERDEO) = range(40, 73)
COLOR = {
    **_COLOR,
    BARRO: ('#5c3420', '#a4683c', '#d69c62', '#f6d09a'), BARRO2: ('#643c26', '#b27a4a', '#e4b47c', '#fce2b4'), PAJA: ('#5c3c14', '#b0842c', '#e8c264', '#fff0b4'),
    PAJA2: ('#543410', '#9c7024', '#d2a848', '#f8dc90'), CIPRES: ('#6a3a1c', '#b87a42', '#e8b878', '#fde4b4'), CIPRES2: ('#5e3218', '#a46a36', '#d6a266', '#f6d29c'),
    CORTEZAT: ('#24141a', '#4c2e2c', '#7c5040', '#b8845c'), SEDA: ('#1c0c40', '#40208a', '#6c3ccc', '#b494fc'), SEDA2: ('#180a36', '#361a74', '#5a30ae', '#a07ee8'),
    TATAMI: ('#5a5a28', '#98984c', '#ccc87c', '#f0ecb4'), TATAMI2: ('#50502a', '#8a8c46', '#beba70', '#e6e2a6'), PAPELJ: ('#e8b86c', '#ffdc9c', '#fff2cc', '#fffcec'),
    COBREV: ('#0c3c40', '#1c7470', '#3cb09c', '#a4ecd0'), COBREV2: ('#0a343a', '#186460', '#30988a', '#8cdcc0'), NIEVE: ('#8ca4d0', '#c4d4f0', '#f4f8ff', '#ffffff'),
    FUJI: ('#1c3470', '#34589c', '#5484c8', '#9cc0ec'), MAR: ('#0c3c70', '#1c64a4', '#3890cc', '#8ccef0'), MAR2: ('#10487c', '#2474b4', '#4ca4dc', '#a8def8'),
    CIELO: ('#3c8ccc', '#64b0e4', '#94d0f4', '#d0eefc'), CIELO2: ('#f0a070', '#f8bc84', '#fcd8a4', '#fff0d0'), CARTON: ('#5c381c', '#a4703c', '#d2a066', '#f0ca98'),
    CARTON2: ('#50301a', '#906032', '#c08e56', '#e2b984'), CORCHO: ('#5a3418', '#a06a38', '#cc9860', '#eac492'), TIZA: ('#c8d4cc', '#e4ece4', '#fafcf8', '#ffffff'),
    PIZV: ('#0c2c24', '#1a4c3c', '#2c6c54', '#5c9c80'), HILO: ('#6c0c14', '#c01c24', '#f0343c', '#ff9c90'), TOFU: ('#9c8c74', '#d8ccb4', '#f8f0dc', '#ffffff'),
    TECLA: ('#70747c', '#b4b8c0', '#e8eaee', '#ffffff'), PERLA: ('#4c4060', '#9c8cb8', '#d8cce8', '#ffffff'), AGUAT: ('#2c7c9c', '#54b0c8', '#94dcec', '#e0fafc'),
    MURO: ('#4c5474', '#7c88ac', '#acb8d4', '#dce6f8'), MURO2: ('#444c6a', '#707c9e', '#9cacc8', '#ccd8ee'), VERDEO: ('#1c3420', '#3c6438', '#6c9c54', '#b0d47c'),
}
ARRIBA = {'dohyo': 0.05, 'tejado': 0.12, 'kokugi': 0.12}
VETEADO = {'calculadora': 0.015, 'movil': 0.010, 'moneda': 0.02}
JP = 'YujiBoku'


def paca(P, u, v, w, largo, r, m1=PAJA, m2=PAJA2, k=0.02, vueltas=0.16):
    """paca de paja medio enterrada, tumbada a lo largo de u: con sus cuerdas y el surco de las pajas"""
    q = np.abs(u) - largo / 2 + r * 0.5
    at = np.abs((u / vueltas) % 1 - 0.5) * vueltas
    rr = r * (1 - 0.10 * ss(0.022, 0.0, at)) + 0.004 * np.sin(np.arctan2(v, w) * 16 + u * 9)
    d = np.hypot(np.hypot(v, w), np.maximum(q, 0)) - rr
    P.mas(d, m1, k)
    P.m = np.where((at < 0.016) & (np.abs(d) < 0.03) & (P.m == m1), m2, P.m).astype(np.int8)


R_RING = 2.275


def dohyo(p):
    """el ring: tronco de barro de 6.7 m de lado y 0.56 de alto, con el círculo de pacas, las dos rayas y los escalones"""
    x, y, z = p
    P = Pieza(x.shape)
    ax, az = np.abs(x), np.abs(z)
    a, b = np.maximum(ax, az), np.minimum(ax, az)
    H = 0.56
    lado = 3.35 + 0.42 * (1 - np.clip(y / H, 0, 1)) ** 1.2
    P.mas(smax((a - lado) * 0.82, y - H, 0.06), BARRO)
    ro, th = np.hypot(x, z), np.arctan2(z, x)
    # arena peinada alrededor del círculo (ahí se ve la huella de quien pisa fuera)
    arena = np.abs(ro - R_RING - 0.33) - 0.16
    P.m = np.where((arena < 0) & (y > H - 0.03), BARRO2, P.m).astype(np.int8)
    P.d = (P.d + 0.004 * np.where(y > H - 0.05, np.where(arena < 0, np.sin(ro * 190), 0.6 * np.sin(ro * 23 + 1.5 * np.sin(th * 5)) * ss(0.2, 1.2, ro)), 0)).astype(F)
    # golpes de pala en los lados
    P.d = (P.d + 0.004 * (np.sin(b * 13 + 3 * np.sin(y * 7 + b)) * np.sin(y * 31 + 5 * np.sin(b * 3.1))) * np.where(y < H - 0.05, 1, 0)).astype(F)
    for zz in (-0.35, 0.35):  # rayas de salida
        q = rect(x, z, 0, zz, 0.9, 0.065, 0.01)
        P.mas(np.maximum(q, np.abs(y - H) - 0.007), BLANCO)
    # veinte pacas en círculo; las cuatro de los puntos cardinales, una paca más afuera
    n = 20
    k = np.round(th / (2 * np.pi) * n)
    t0 = k * 2 * np.pi / n
    fuera = np.where(k % 5 == 0, 0.17, 0.0)
    u = (th - t0) * (R_RING + fuera)
    paca(P, u, ro - R_RING - fuera, y - H - 0.01, 2 * np.pi * R_RING / n - 0.01, 0.075)
    # pacas del borde del cuadrado, siete por lado, y las esquinas
    m = np.round(b * np.sign(np.where(ax > az, z, x)) / 0.90)
    paca(P, np.where(ax > az, z, x) - m * 0.90, a - 3.22, y - H - 0.005, 0.88, 0.07)
    for i, yy, rr in ((0, 0.13, 3.72), (1, 0.33, 3.56)):  # escalones de cada lado
        paca(P, np.where(ax > az, z, x), a - rr, y - yy, 0.95 - 0.1 * i, 0.085)
    return P


def tejado(p):
    """tejado de santuario que cuelga sobre el ring: 7.2 x 6.6 x 3.7 m. La cortina morada va de y = 0 a 0.75"""
    x, y, z = p
    P = Pieza(x.shape)
    ax, az = np.abs(x), np.abs(z)
    # faldones a dos aguas (la cumbrera va a lo largo de x), algo cóncavos, con las tablillas de corteza en capas
    def alto(q):
        return 3.12 - 1.98 * (q / 3.55) ** 0.86
    yy = alto(az)
    capa_ = np.floor(az / 0.26)
    esc = 0.030 * (az / 0.26 - capa_)
    lama = azar(np.floor(x / 0.17 + 0.5 * (capa_ % 2)), capa_)
    d = np.maximum(np.abs(y - yy + 0.10) - 0.115 - esc - 0.012 * lama, np.maximum(ax - 3.55 + 0.12 * (y - 1.1), az - 3.42))
    P.mas(d * 0.72, CORTEZAT)
    junta = np.abs((x / 0.17 + 0.5 * (capa_ % 2)) % 1 - 0.5) > 0.47
    P.d = np.where(junta & (y > yy), P.d + 0.008, P.d).astype(F)
    # canto de los aleros: tres listones claros y chapa dorada
    for g, h, m in ((3.47, 0.055, CIPRES), (3.40, 0.05, ROJO)):
        P.mas(np.maximum(np.abs(az - g) - 0.045, np.maximum(np.abs(y - alto(3.44) + (0.06 if m == CIPRES else 0.20)) - h, ax - 3.42)), m, 0.004)
    # hastiales: tabla en V, triángulo de madera, sol dorado
    q = np.abs(y - yy + 0.13) - 0.10
    P.mas(np.maximum(np.maximum(q * 0.72, np.abs(ax - 3.50) - 0.06), az - 3.42), ORO, 0.006)
    tri = np.maximum((y - yy + 0.20) * 0.72, 1.02 - y)
    P.mas(np.maximum(tri, np.abs(ax - 3.12) - 0.05), CIPRES)
    for c in np.arange(-2.4, 2.41, 0.40):  # montantes
        P.mas(np.maximum(np.maximum(tri, np.abs(z - c) - 0.035), np.abs(ax - 3.14) - 0.08), CIPRES2, 0.006)
    P.mas(np.maximum(np.hypot(z, y - 2.05) - 0.30, np.abs(ax - 3.14) - 0.12), ORO, 0.01)
    th = np.arctan2(y - 2.05, z)
    P.menos(np.maximum(np.maximum(np.abs(np.hypot(z, y - 2.05) - 0.19) - 0.055, np.abs(np.sin(th * 4)) - 0.35), 3.22 - ax), 0.006, ROJO)
    # cumbrera con cinco troncos atravesados y aspas en las puntas
    P.mas(cajar(p, (0, 3.13, 0), (3.62, 0.13, 0.17), 0.03), CIPRES, 0.01)
    P.mas(cajar(p, (0, 3.27, 0), (3.72, 0.035, 0.22), 0.01), CIPRES2, 0.006)
    u = np.clip(np.round(x / 1.05), -2, 2)
    P.mas(np.maximum(np.hypot(x - u * 1.05, y - 3.40) - 0.115 - 0.03 * np.cos(np.clip(z / 0.62, -1, 1) * np.pi / 2), az - 0.62), CIPRES, 0.006)
    P.mas(np.maximum(np.hypot(x - u * 1.05, y - 3.40) - 0.135, np.abs(az - 0.60) - 0.035), ORO, 0.004)
    for s in (-1, 1):  # chigi
        a, b = np.array([0.95 * s, 2.35]), np.array([-0.62 * s, 3.98])
        e = (b - a) / np.linalg.norm(b - a)
        w = (z - a[0]) * e[0] + (y - a[1]) * e[1]
        v = -(z - a[0]) * e[1] + (y - a[1]) * e[0]
        lar = float(np.linalg.norm(b - a))
        P.mas(np.maximum(np.maximum(np.abs(v) - 0.095, np.abs(w - lar / 2) - lar / 2), np.abs(ax - 3.36 - 0.07 * s) - 0.045), CIPRES, 0.004)
        P.mas(np.maximum(np.maximum(np.abs(v) - 0.11, np.abs(w - lar + 0.09) - 0.10), np.abs(ax - 3.36 - 0.07 * s) - 0.06), ORO, 0.004)
        P.menos(np.maximum(np.maximum(np.abs(v) - 0.035, np.abs(w - lar + 0.42) - 0.12), np.abs(ax - 3.4) - 0.3), 0.004)
    # vigas de abajo, con herrajes dorados en las esquinas
    marco = np.maximum(np.abs(np.maximum(ax / 3.05, az / 2.95) - 1) * 3.0 - 0.10, np.abs(y - 0.90) - 0.14)
    P.mas(marco, CIPRES)
    P.mas(np.maximum(np.maximum(marco - 0.012, 2.55 - ax), 2.45 - az), ORO, 0.004)
    for c in (-1.5, 0.0, 1.5):
        P.mas(np.maximum(np.maximum(marco - 0.010, np.minimum(np.abs(x - c), np.abs(z - c)) - 0.09), 0), ORO, 0.004)
    P.mas(np.maximum(np.maximum(ax - 2.95, az - 2.85), np.abs(y - 1.02) - 0.03), CIPRES2)  # techo por dentro
    # cortina morada con pliegues, borde dorado y flores
    b = np.maximum(ax / 3.02, az / 2.92)
    s = np.where(ax / 3.02 > az / 2.92, z, x)
    onda = 0.018 * np.sin(s * 11) + 0.010 * np.sin(s * 27 + 1)
    alza = 0.20 * np.abs(np.cos(s * np.pi / 2.9)) ** 5 * ss(0.8, 0.1, y)  # recogida en el centro de cada lado
    tela = np.maximum(np.maximum(np.abs((b - 1) * 2.97 - onda) - 0.032, y - 0.80), 0.02 + alza - y)
    P.mas(tela * 0.8, SEDA)
    P.m = np.where((np.abs(tela) < 0.02) & (y < 0.11 + alza) & (P.m == SEDA), ORO, P.m).astype(np.int8)
    c = (np.floor(s / 1.45) + 0.5) * 1.45
    r, t = np.hypot(s - c, y - 0.46), np.arctan2(y - 0.46, s - c)
    flor = r - 0.20 * (0.62 + 0.38 * np.abs(np.cos(t * 2.5)) ** 0.6)
    P.m = np.where((np.abs(tela) < 0.02) & (P.m == SEDA) & (flor < 0), np.where(r < 0.045, ORO, BLANCO), P.m).astype(np.int8)
    return P


def borla(p):
    """borla gigante de seda (2.3 m), blanca: en la escena se tiñe de verde, rojo, blanco o negro"""
    x, y, z = p
    P = Pieza(x.shape)
    ro, th = np.hypot(x, z), np.arctan2(z, x)
    P.mas(np.maximum(ro - 0.022, np.abs(y + 0.10) - 0.14), BLANCO)
    P.mas(elip(p, (0, -0.30, 0), (0.17, 0.13, 0.17)) + 0.008 * np.sin(th * 9 + y * 26), BLANCO, 0.02)
    P.mas(np.hypot(ro - 0.10, y + 0.43) - 0.035, BLANCO, 0.01)
    P.mas(np.hypot(ro - 0.115, y + 0.49) - 0.030, BLANCO, 0.01)
    w = perfil(-y, [0.46, 0.60, 1.0, 1.7, 2.22, 2.30], [0.10, 0.15, 0.185, 0.215, 0.235, 0.20])
    hebra = np.abs(np.sin(th * 17 + 0.5 * np.sin(y * 3)))
    P.mas(np.maximum(ro - w + 0.022 * (1 - hebra), np.abs(y + 1.38) - 0.92 + 0.05 * azar(np.floor(th * 17 / np.pi), 3.0)) * 0.8, BLANCO, 0.01)
    return P


def cestasal(p):
    """cesta de bambú con su montaña de sal"""
    x, y, z = p
    P = Pieza(x.shape)
    ro, th = np.hypot(x, z), np.arctan2(z, x)
    w = perfil(y, [0, 0.05, 0.24, 0.32], [0.17, 0.20, 0.27, 0.285])
    tr = 0.007 * np.sin(th * 24) * np.where(np.floor(y / 0.032) % 2 > 0, 1, -1)
    P.mas(np.maximum(np.abs(ro - w - tr) - 0.016, np.abs(y - 0.155) - 0.155) * 0.8, PAJA)
    P.mas(np.maximum(ro - w + 0.01, np.abs(y - 0.02) - 0.02), PAJA2)
    P.mas(np.hypot(ro - 0.287, y - 0.31) - 0.024 - 0.005 * np.sin(th * 30 + 9 * np.arctan2(y - 0.31, ro - 0.287)), PAJA2, 0.004)
    sal = y - 0.27 - 0.20 * np.clip(1 - ro / 0.27, 0, 1) ** 0.8 + 0.010 * np.sin(x * 60) * np.sin(z * 53 + 1)
    P.mas(np.maximum(np.maximum(sal * 0.7, ro - 0.262), 0.22 - y), BLANCO, 0.006)
    return P


def cubo(p):
    """cubo del agua de la fuerza, con su cazo de bambú y el papel doblado"""
    x, y, z = p
    P = Pieza(x.shape)
    ro, th = np.hypot(x, z), np.arctan2(z, x)
    w = 0.23 + 0.035 * y / 0.42
    duela = 0.005 * ss(0.44, 0.5, np.abs((th / (2 * np.pi) * 18) % 1 - 0.5))
    P.mas(np.maximum(np.abs(ro - w + 0.012 + duela) - 0.018, np.abs(y - 0.21) - 0.21), CIPRES)
    P.mas(np.maximum(ro - w + 0.02, np.abs(y - 0.03) - 0.025), CIPRES2)
    for yy in (0.10, 0.32):
        P.mas(np.maximum(np.abs(ro - 0.23 - 0.035 * yy / 0.42 - 0.012) - 0.010, np.abs(y - yy) - 0.022), COBREV, 0.004)
    P.mas(np.maximum(ro - w + 0.03, np.abs(y - 0.33) - 0.02), AGUAT)
    for s in (-1, 1):
        P.mas(cajar(p, (s * 0.255, 0.50, 0), (0.018, 0.12, 0.045), 0.008), CIPRES, 0.004)
    P.mas(cap(p, (-0.29, 0.585, 0), (0.29, 0.585, 0), 0.022), CIPRES2, 0.004)
    P.mas(np.maximum(np.abs(np.hypot(x - 0.03, z - 0.10) - 0.062) - 0.008, np.abs(y - 0.45) - 0.045), CIPRES, 0.002)
    P.mas(np.maximum(np.hypot(x - 0.03, z - 0.10) - 0.062, np.abs(y - 0.41) - 0.008), CIPRES2)
    P.mas(cap(p, (0.08, 0.455, 0.12), (0.47, 0.50, 0.30), 0.011), CIPRES2, 0.004)
    return P


def cojin(p):
    """cojín morado de los asientos (el que se lanza al ring)"""
    x, y, z = p
    P = Pieza(x.shape)
    ax, az = np.abs(x), np.abs(z)
    h = 0.055 * (1 - (np.maximum(ax, az) / 0.33) ** 4) + 0.016 - 0.028 * np.exp(-(x * x + z * z) / 0.004)
    borde = np.maximum(ax, az) - 0.30 - 0.02 * (ax * az) / 0.09
    P.mas(smax((np.abs(y - 0.065) - h) * 0.8, borde * 0.8, 0.02), SEDA)
    P.mas(np.hypot(np.maximum(borde + 0.004, -0.0), y - 0.065) - 0.011, ORO, 0.003)
    P.mas(esf(p, (0, 0.105, 0), 0.018), ORO, 0.006)
    for a, b in ((1, 1), (1, -1), (-1, 1), (-1, -1)):
        P.mas(cap(p, (0.31 * a, 0.065, 0.31 * b), (0.355 * a, 0.045, 0.355 * b), 0.012, 0.022), ORO, 0.004)
    return P


# ------------------------------------------------------------------------------------------------ tablero, ficha y moneda
TAB_X, TAB_Y, TAB_P = (-2, -1, 0, 1, 2), (1.36, 0.92, 0.48), 0.44  # huecos del tablero: 5 columnas x 3 filas


def tablero(p):
    """tablero de victorias: 2.7 x 3.1 m, quince huecos redondos, tejadillo y un medallón arriba para la cara del luchador"""
    x, y, z = p
    P = Pieza(x.shape)
    ax = np.abs(x)
    P.mas(cajar(p, (0, 0.94, -0.05), (1.20, 0.80, 0.05), 0.015), ROBLE)
    v = 0.004 * np.sin(y * 42 + 2.6 * np.sin(x * 3.1) + 1.2 * np.sin(x * 7 + y * 3))
    P.d = (P.d + np.where(z > 0, v, 0)).astype(F)
    m = np.maximum(np.abs(rect(x, y, 0, 0.94, 2.40, 1.60, 0.02)) - 0.07, np.abs(z - 0.02) - 0.09)
    P.mas(m, ROJO, 0.006)
    P.mas(np.maximum(np.abs(rect(x, y, 0, 0.94, 2.26, 1.46, 0.02)) - 0.012, np.abs(z - 0.09) - 0.03), ORO, 0.004)
    for a, b in ((1, 1), (1, -1), (-1, 1), (-1, -1)):
        P.mas(np.maximum(rect(x, y, 1.20 * a, 0.94 + 0.80 * b, 0.26, 0.26, 0.05), np.abs(z - 0.02) - 0.105), ORO, 0.004)
    u = np.clip(np.round(x / TAB_P), -2, 2)
    w = np.clip(np.round((y - 0.92) / TAB_P), -1, 1)
    r = np.hypot(x - u * TAB_P, y - 0.92 - w * TAB_P)
    P.mas(np.maximum(np.abs(r - 0.190) - 0.018, np.abs(z - 0.01) - 0.045), ORO, 0.006)
    P.menos(np.maximum(r - 0.176, -z - 0.02), 0.004, NOCHE)
    # patas y medallón
    for s in (-1, 1):
        P.mas(cajar(p, (s * 1.02, 0.02, -0.10), (0.06, 0.62, 0.05), 0.01), ROBLE2)
        P.mas(cajar(p, (s * 1.02, -0.58, -0.06), (0.10, 0.05, 0.26), 0.02), ROBLE2, 0.01)
    # tejadillo curvo a los lados del medallón
    yy = 1.96 - 0.10 * (ax / 1.5) ** 2 + 0.16 * ss(1.0, 1.62, ax)
    P.mas(np.maximum(np.maximum(np.abs(y - yy - 0.05 + 0.14 * np.abs(z)) - 0.055, ax - 1.58), np.abs(z) - 0.30) * 0.85, COBREV, 0.01)
    P.d = np.where(P.m == COBREV, P.d + 0.010 * np.abs(np.sin(x * 26)) - 0.005, P.d).astype(F)
    P.mas(np.maximum(np.maximum(np.abs(y - yy - 0.12) - 0.035, ax - 1.60), np.abs(z) - 0.05) * 0.9, ORO, 0.008)
    for s in (-1, 1):
        P.mas(tira(p, [(s * 1.56, 2.06, 0), (s * 1.70, 2.14, 0), (s * 1.74, 2.28, 0)], [0.05, 0.045, 0.02], 0.02), ORO, 0.01)
    # el medallón va por delante del tejadillo: detrás quedaba partido por la mitad
    q, th = np.hypot(x, y - 2.28), np.arctan2(y - 2.28, x)
    P.mas(np.maximum(q - 0.50, np.abs(z - 0.29) - 0.06), ORO, 0.01)
    P.menos(np.maximum(q - 0.42, 0.315 - z), 0.006, CREMA3)
    P.mas(np.maximum(np.abs(q - 0.46) - 0.024, np.abs(z - 0.355) - 0.012) + 0.010 * np.abs(np.sin(th * 12)), ORO, 0.004)
    P.mas(cajar(p, (0, 2.05, 0.12), (0.10, 0.36, 0.14), 0.01), ROBLE2, 0.01)
    return P


def ficha(p):
    """ficha de victoria: blanca por delante y negra por detrás, con canto dorado (al girar cambia el resultado)"""
    x, y, z = p
    P = Pieza(x.shape)
    r = np.hypot(x, y)
    bombo = 0.030 - 0.012 * (r / 0.165) ** 4
    P.mas(np.maximum(r - 0.165, np.abs(z) - bombo) * 0.9, BLANCO)
    P.m = np.where((P.m == BLANCO) & (z < 0), NEGRO, P.m).astype(np.int8)
    P.mas(np.hypot(r - 0.163, z) - 0.014, ORO, 0.003)
    return P


def _cara_moneda(x, y, z, cejas):
    """busto de luchador en relieve: distancia de sus volúmenes, para fundir en la moneda"""
    p = (x, y, z)
    d = elip(p, (0, 0.03, 0.02), (0.205, 0.215, 0.085))
    d = smin(d, elip(p, (0, -0.10, 0.02), (0.235, 0.150, 0.085)), 0.05)  # papada
    d = smin(d, elip(p, (0, -0.34, 0.01), (0.36, 0.165, 0.07)), 0.03)  # hombros
    for s in (-1, 1):
        d = smin(d, elip(p, (s * 0.225, 0.00, 0.03), (0.040, 0.060, 0.035)), 0.01)
    pelo = np.maximum(elip(p, (0, 0.07, 0.02), (0.222, 0.225, 0.10)), 0.135 - y + 0.18 * np.abs(x) ** 1.2)
    d = np.minimum(d, pelo)
    d = np.minimum(d, elip(p, (0, 0.285, 0.05), (0.085, 0.050, 0.05)))  # moño
    d = np.minimum(d, elip(p, (0, 0.255, 0.05), (0.035, 0.030, 0.06)))
    for s in (-1, 1):
        d = np.minimum(smax(d, -elip(p, (s * 0.082, 0.030, 0.112), (0.044, 0.052, 0.045)), 0.008), elip(p, (s * 0.082, 0.026, 0.088), (0.026, 0.034, 0.024)))
        c = segm2(x, y, (s * 0.045, 0.098 - (0.018 if cejas else -0.012)), (s * 0.128, 0.120)) - (0.017 if cejas else 0.010)
        d = np.minimum(d, np.maximum(c, np.abs(z - 0.095) - 0.028))
    d = np.minimum(d, elip(p, (0, -0.02, 0.10), (0.030, 0.026, 0.03)))
    y0 = -0.105 + (0.9 if cejas else -0.9) * x * x * 2.2
    d = np.maximum(d, -np.maximum(np.maximum(np.abs(y - y0) - 0.011, np.abs(x) - 0.075), 0.03 - z))
    return d


def moneda(p):
    """moneda de oro: en la cara, el luchador de las siete victorias; en la cruz, el de las ocho"""
    x, y, z = p
    P = Pieza(x.shape)
    r, th = np.hypot(x, y), np.arctan2(y, x)
    P.mas(np.maximum(r - 0.60 + 0.006 * np.abs(np.sin(th * 60)), np.abs(z) - 0.055), ORO)
    P.menos(np.maximum(r - 0.535, 0.038 - np.abs(z)), 0.008)
    P.mas(np.maximum(np.abs(r - 0.508) - 0.012, np.abs(z) - 0.052) + 0.012 * np.abs(np.sin(th * 24)), ORO, 0.004)
    for s, c, n in ((1, True, '7'), (-1, False, '8')):
        X, Z = x * s, z * s
        d = np.maximum(_cara_moneda(X, y, Z - 0.036, c), np.hypot(x, y) - 0.485)
        P.mas(np.where(Z > 0, d, 9.0), ORO, 0.006)
        for q in (-1, 1):
            P.mas(np.where(Z > 0, np.maximum(texto(X, y, n, q * 0.36, 0.17, 0.17), Z - 0.060), 9.0), ORO, 0.004)
    return P


def _tronco(P, p, a, b, r, m=CIPRES):
    d = cap(p, a, b, r)
    P.mas(d, m, 0.01)


def torre(p):
    """torre del tambor: 11 m de postes atados con cuerda, plataforma, tejadillo, tambor y las dos varas con sus tiras"""
    x, y, z = p
    P = Pieza(x.shape)
    ax, az = np.abs(x), np.abs(z)
    q = (ax, y, az)
    f = lambda h: 1.45 - 0.055 * h  # noqa: E731
    P.mas(cap(q, (f(0), -0.05, f(0)), (f(9.6), 9.6, f(9.6)), 0.10, 0.075), CIPRES)
    for h in (1.5, 3.0, 4.5, 6.0):  # largueros y aspas
        P.mas(cap(q, (-1, h, f(h)), (f(h) + 0.28, h, f(h)), 0.06), CIPRES2)
        P.mas(cap(q, (f(h), h + 0.08, -1), (f(h), h + 0.08, f(h) + 0.28), 0.06), CIPRES2)
        P.mas(np.maximum(np.hypot(np.hypot(ax - f(h), az - f(h)) - 0.10, (y - h - 0.03) * 0.9) - 0.05, np.abs(y - h) - 0.13) + 0.010 * np.sin(y * 90), PAJA, 0.01)
    for i, h in enumerate((0.0, 1.5, 3.0, 4.5)):
        s = 1 if i % 2 else -1
        for e in (-1, 1):
            P.mas(cap(p, (-s * f(h), h, e * f(h)), (s * f(h + 1.5), h + 1.5, e * f(h + 1.5)), 0.05), CIPRES)
            P.mas(cap(p, (e * f(h), h, -s * f(h)), (e * f(h + 1.5), h + 1.5, s * f(h + 1.5)), 0.05), CIPRES)
    # plataforma con barandilla y tela a rayas
    P.mas(cajar(p, (0, 7.0, 0), (1.55, 0.09, 1.55), 0.02), CIPRES2)
    b = np.maximum(ax, az)
    s = np.where(ax > az, z, x)
    tela = np.maximum(np.abs(b - 1.50 - 0.02 * np.sin(s * 13)) - 0.02, np.abs(y - 7.62) - 0.42)
    P.mas(tela, BLANCO)
    P.m = np.where((np.abs(tela) < 0.03) & (np.floor(s / 0.30) % 2 > 0) & (P.m == BLANCO), SEDA, P.m).astype(np.int8)
    P.mas(np.maximum(np.abs(b - 1.50) - 0.05, np.abs(y - 8.06) - 0.05), CIPRES, 0.01)
    P.mas(np.maximum(np.maximum(ax - 1.2, np.abs(az - 1.53)), np.abs(y - 7.24) - 0.05), CIPRES)
    # tambor grande
    e = (x, y - 8.18, z)
    w = perfil(z, [-0.46, -0.25, 0, 0.25, 0.46], [0.36, 0.45, 0.48, 0.45, 0.36])
    rt, tt = np.hypot(x, e[1]), np.arctan2(e[1], x)
    P.mas(np.maximum(rt - w, az - 0.46) * 0.9, ROJO)
    P.mas(np.maximum(rt - 0.34, az - 0.475), CREMA3)
    P.mas(np.maximum(np.hypot((rt - 0.375) * 1.0, az - 0.42) - 0.022, np.abs(np.sin(tt * 14)) - 0.7), ORO, 0.004)
    P.mas(np.maximum(cap((ax, y, az), (0.42, 7.1, 0.2), (0.30, 7.9, 0.2), 0.05), 0), CIPRES)
    # tejadillo
    yt = 10.55 - 0.62 * (b / 1.95) ** 0.9
    P.mas(np.maximum(np.abs(y - yt + 0.06) - 0.07 - 0.02 * ((b / 0.24) % 1), b - 1.95) * 0.8, COBREV)
    P.mas(np.maximum(np.abs(b - 1.93) - 0.05, np.abs(y - 9.90) - 0.06), ORO, 0.01)
    P.mas(elip(p, (0, 10.70, 0), (0.16, 0.22, 0.16)), ORO, 0.03)
    P.mas(cap(q, (f(9.4), 9.6, f(9.4)), (f(9.4) + 0.06, 9.96, f(9.4) + 0.06), 0.07), CIPRES)
    return P


def kokugi(p):
    """el estadio visto desde la calle: 40 x 17 m, muros claros, escalinata y el gran tejado verde con su remate dorado"""
    x, y, z = p
    P = Pieza(x.shape)
    ax, az = np.abs(x), np.abs(z)
    P.mas(cajar(p, (0, 3.4, 0), (17.2, 3.5, 11.2), 0.1), YESO)
    P.mas(cajar(p, (0, 0.3, 0), (18.0, 0.32, 12.0), 0.05), HORM)
    # planta baja: columnas granates y puertas encendidas
    u = (x / 2.4) % 1 - 0.5
    P.menos(np.maximum(np.maximum(np.abs(u) * 2.4 - 0.86, np.abs(y - 2.05) - 1.45), np.maximum(10.4 - z, ax - 16.4)), 0.05, LUZ)
    P.mas(np.maximum(np.maximum((0.5 - np.abs(u)) * 2.4 - 0.20, np.abs(z - 11.35) - 0.20), np.maximum(np.abs(y - 2.0) - 1.7, ax - 17.0)), ROJO, 0.02)
    P.mas(np.maximum(np.maximum(np.minimum(np.abs(u) * 2.4 - 0.04, np.abs(y - 2.5) - 0.05), np.abs(z - 10.55) - 0.08), np.maximum(np.abs(y - 2.05) - 1.45, ax - 16.4)), ROBLE2)
    # galería de arriba con ventanas
    P.menos(np.maximum(np.maximum(np.abs(u) * 2.4 - 0.95, np.abs(y - 5.45) - 0.62), np.maximum(10.9 - z, ax - 16.4)), 0.04, VIDRIO)
    P.mas(np.maximum(np.maximum(np.abs(y - 4.15) - 0.16, np.abs(z - 11.3) - 0.35), ax - 17.6), CREMA2, 0.02)
    P.mas(np.maximum(np.maximum(np.abs(y - 6.75) - 0.20, np.abs(z - 11.3) - 0.55), ax - 17.9), CREMA2, 0.02)
    # tejado de pabellón: sube con curva hasta una terraza y un segundo tejadillo
    b = np.maximum(ax / 20.2, az / 13.8)
    yy = 6.6 + 6.6 * (1 - np.clip((b - 0.26) / 0.74, 0, 1)) ** 1.35 + 0.9 * ss(0.86, 1.02, np.minimum(ax / 20.2, az / 13.8) * b)
    s = np.where(ax / 20.2 > az / 13.8, z, x)
    P.mas(np.maximum(np.maximum((y - yy) * 0.62, 6.5 + 0.25 * b - y), (b - 1) * 13.0), COBREV)
    P.d = np.where((P.m == COBREV) & (np.abs(P.d) < 0.3), P.d + 0.07 * np.abs(np.sin(s * 3.4)) - 0.035, P.d).astype(F)
    P.mas(np.maximum(np.abs(b - 0.985) * 13.8 - 0.22, np.abs(y - 6.95 - 0.9 * ss(0.86, 1.02, np.minimum(ax / 20.2, az / 13.8) * b)) - 0.20) * 0.8, ORO, 0.05)
    diag = np.abs(ax / 20.2 - az / 13.8) * 11.0
    P.mas(np.maximum(np.maximum(diag - 0.22, (np.abs(y - yy - 0.12) - 0.22) * 0.62), 0.28 - b), COBREV2, 0.05)
    P.mas(cajar(p, (0, 13.4, 0), (5.0, 0.75, 3.4), 0.05), YESO)
    P.mas(np.maximum(np.maximum((0.5 - np.abs((x / 1.4) % 1 - 0.5)) * 1.4 - 0.10, az - 3.5), np.maximum(np.abs(y - 13.4) - 0.7, ax - 5.0)), ROJO, 0.02)
    b2 = np.maximum(ax / 6.4, az / 4.7)
    y2 = 14.0 + 2.1 * (1 - np.clip(b2, 0, 1)) ** 1.2
    P.mas(np.maximum(np.maximum((y - y2) * 0.7, 13.95 - y), (b2 - 1) * 5), COBREV2, 0.02)
    P.mas(np.maximum(np.abs(b2 - 0.98) * 5 - 0.12, np.abs(y - 14.05) - 0.12), ORO, 0.03)
    P.mas(tira(p, [(0, 16.0, 0), (0, 16.5, 0), (0, 17.3, 0)], [0.42, 0.34, 0.05], 0.2), ORO, 0.1)
    # escalinata y marquesina de la entrada
    for i in range(5):
        P.mas(cajar(p, (0, 0.10 + 0.13 * i, 14.2 - 0.42 * i), (6.4 - 0.1 * i, 0.10, 1.9), 0.03), HORM2)
    P.mas(np.maximum(np.maximum(np.abs(y - 5.0 + 0.09 * ax) - 0.20, ax - 6.6), np.abs(z - 13.2) - 2.2) * 0.8, COBREV)
    P.mas(np.maximum(np.maximum(np.abs(y - 4.86 + 0.09 * ax) - 0.16, ax - 6.7), np.abs(z - 15.35) - 0.12), ORO, 0.03)
    for s in (-1, 1):
        for c in (2.2, 5.4):
            P.mas(np.maximum(np.hypot(x - s * c, z - 14.8) - 0.22, np.abs(y - 2.5) - 2.2), ROJO, 0.03)
    P.mas(np.maximum(rect(x, y, 0, 5.55, 4.6, 1.15, 0.05), np.abs(z - 15.2) - 0.14), ROBLE, 0.02)
    P.mas(np.maximum(np.abs(rect(x, y, 0, 5.55, 4.6, 1.15, 0.05)) - 0.06, np.abs(z - 15.25) - 0.16), ORO, 0.02)
    P.mas(np.maximum(texto(x, y, '大相撲', 0, 5.55, 0.78, JP), np.abs(z - 15.36) - 0.06), ORO, 0.01)
    return P


FIG = {f.__name__: f for f in (dohyo, tejado, borla, cestasal, cubo, cojin, tablero, ficha, moneda, torre, kokugi)}
PARTES = {
    'dohyo': {'esc': 1.6, 'cajas': [((-3.95, -0.02, -3.95), (3.95, 0.47, 3.95), 3.6, 24000), ((-3.62, 0.47, -3.62), (3.62, 0.70, 3.62), 2.0, 90000)]},
    'tejado': {'esc': 2.4, 'cajas': [((-3.75, -0.02, -3.6), (3.75, 4.06, 3.6), 4.2, 120000)]},
    'borla': {'esc': 1.6, 'cajas': [((-0.27, -2.34, -0.27), (0.27, 0.06, 0.27), 1.5, 14000)]},
    'cestasal': {'esc': 1.1, 'cajas': [((-0.33, -0.02, -0.33), (0.33, 0.50, 0.33), 1.0, 16000)]},
    'cubo': {'esc': 1.1, 'cajas': [((-0.34, -0.02, -0.30), (0.50, 0.65, 0.34), 1.0, 20000)]},
    'cojin': {'esc': 1.0, 'cajas': [((-0.39, -0.01, -0.39), (0.39, 0.14, 0.39), 1.0, 4000)]},
    'tablero': {'esc': 1.6, 'cajas': [((-1.80, -0.66, -0.36), (1.80, 2.82, 0.42), 2.0, 60000)]},
    'ficha': {'esc': 1.0, 'cajas': [((-0.19, -0.19, -0.05), (0.19, 0.19, 0.05), 0.7, 4000)]},
    'moneda': {'esc': 1.0, 'cajas': [((-0.62, -0.62, -0.17), (0.62, 0.62, 0.17), 0.9, 50000)]},
    'torre': {'esc': 3.0, 'cajas': [((-2.05, -0.10, -2.05), (2.05, 10.98, 2.05), 5.0, 70000)]},
    'kokugi': {'esc': 9.0, 'cajas': [((-20.6, -0.05, -14.2), (20.6, 17.5, 16.4), 22.0, 80000)]},
}
TEXTURA = {'dohyo': 260, 'tejado': 210, 'borla': 320, 'cestasal': 700, 'cubo': 620, 'cojin': 420, 'tablero': 480, 'ficha': 900, 'moneda': 1100, 'torre': 130, 'kokugi': 36}
PLANAS = {}
