# Esculturas del vídeo 19 (el billete chivato de Róterdam): la hamburguesería (hamburguesa, patatas, refresco, caja registradora, pinza del
# billete, caja naranja que rocía, cartel, mostrador, menú, plancha, freidora, puerta) y la calle (fachada, casas cubo, bici y coche de policía).
# Las usa esculpir.py.
import numpy as np

from barro import F, Pieza, cajar, cap, elip, esf, motas, perfil, poli2, segm2, smax, smin, ss, tira  # noqa: F401
from figuras_columpio2 import (AMAR, AZUL, BLANCO, CELESTE, CREMA, CREMAT, CUERO, GOMA, HIERRO, LATON, METAL, NARANJA, NEGRO, NOCHE, NOGAL, ORO, PETROL, ROJO, ROSA, TEAL, VENTL,  # noqa: F401
                               VERDE, VERDECL, _bombillas, _bolos, _letras, _perno, azar, rect, repetible, talla, texto)
from figuras_columpio2 import COLOR as _COLOR
from figuras_wei import Relieve

(PANB, PANB2, SESAM, LECHU, QUESOB, CARNEB, TOMATB, SALSAB, FRITA, FRITA2, CARTR, CARTB, NARJ, NARJ2, ACERO, ACERO2, NEONA, LEDR, LEDV, PANTC, POLIB, POLIA, POLIN, CUBOY, CUBOG, HORMI, LADRI, LADRI2) = range(72, 100)
COLOR = {
    **_COLOR,
    PANB: ('#6c2c08', '#c8701c', '#f4a840', '#ffe0a0'), PANB2: ('#a87038', '#e8bc78', '#ffe8b8', '#fffbe8'), SESAM: ('#a88450', '#f0d8a0', '#fff6d8', '#ffffff'),
    LECHU: ('#1c5c10', '#48a420', '#88dc3c', '#dcff9c'), QUESOB: ('#b06004', '#f09c0c', '#ffc82c', '#fff0a0'), CARNEB: ('#28100a', '#5c2814', '#8c4424', '#c88458'),
    TOMATB: ('#781008', '#d02c18', '#ff5c3c', '#ffb8a0'), SALSAB: ('#6c0408', '#c41018', '#f43430', '#ffa89c'), FRITA: ('#b06808', '#f0a820', '#ffd850', '#fff6b4'), FRITA2: ('#9c5804', '#d89018', '#f8c03c', '#ffe898'),
    CARTR: ('#700814', '#c81428', '#f0343c', '#ff9c94'), CARTB: ('#a8a094', '#e8e0d0', '#fffaf0', '#ffffff'), NARJ: ('#8c2c00', '#e85c04', '#ff8c1c', '#ffd49c'), NARJ2: ('#742000', '#c04400', '#e87010', '#ffb870'),
    ACERO: ('#4c5464', '#98a4b4', '#dce4ec', '#ffffff'), ACERO2: ('#343a48', '#6c7688', '#a8b4c4', '#e4ecf4'), NEONA: ('#0c50b8', '#1c90ff', '#6cd0ff', '#ecffff'), LEDR: ('#8c0404', '#ff2018', '#ff7060', '#fff0e8'),
    LEDV: ('#048428', '#18e850', '#80ff9c', '#f0fff0'), PANTC: ('#04100c', '#082820', '#104838', '#60e0a8'), POLIB: ('#8890a0', '#d4dce8', '#f8fcff', '#ffffff'), POLIA: ('#041c6c', '#0c3cc4', '#2c6cff', '#b0d0ff'),
    POLIN: ('#a83000', '#ff5c08', '#ff9038', '#ffe0b8'), CUBOY: ('#a86404', '#f0ac14', '#ffd848', '#fff8c0'), CUBOG: ('#2c3040', '#545c74', '#8890ac', '#d0d8ec'), HORMI: ('#585450', '#989088', '#ccc4b8', '#f8f4ec'),
    LADRI: ('#481810', '#8c3c24', '#c06040', '#f0a888'), LADRI2: ('#3c140c', '#78301c', '#a85034', '#dc9070'),
}
# materiales que se llaman de otra manera según la pieza
CUBOA, HORMI2, POLIR, SIRENA, CRISTAL, GRISM, PIEDRG = CUBOY, ACERO2, CARTR, NEONA, PETROL, ACERO2, ACERO2
TULIP, HOJAT, SUELA, TOSTADOB, LADRH, LADRH2, NEONC = ROSA, VERDE, CUERO, PANB2, LADRI, LADRI2, CARTB
ARRIBA = {}
VETEADO = {}
BARNIZ = {}
BOLD = 'Cabin-Bold'


# ---------------------------------------------------------------- ayudas
def _disco(p, y0, medio, radio, borde, dx=0.0, dz=0.0):
    """torta redonda de canto suave: centro a y0, medio alto, radio y redondeo"""
    r = np.hypot(p[0] - dx, p[2] - dz)
    return np.hypot(np.maximum(r - (radio - borde), 0), np.maximum(np.abs(p[1] - y0) - (medio - borde), 0)) - borde


def _palo(p, a, b, h, giro=0.0):
    """listón cuadrado de a a b, de medio grueso h"""
    a, b = np.array(a, float), np.array(b, float)
    w = b - a
    l = np.linalg.norm(w)
    w /= l
    u = np.cross(w, (0.0, 0.0, 1.0) if abs(w[2]) < 0.9 else (1.0, 0.0, 0.0))
    u /= np.linalg.norm(u)
    v = np.cross(w, u)
    u, v = u * np.cos(giro) + v * np.sin(giro), v * np.cos(giro) - u * np.sin(giro)
    q = [p[i] - (a[i] + b[i]) / 2 for i in range(3)]
    e = [sum(q[i] * float(k[i]) for i in range(3)) for k in (w, u, v)]
    d = [np.abs(e[0]) - l / 2 + 0.004, np.abs(e[1]) - h + 0.004, np.abs(e[2]) - h + 0.004]
    return (np.sqrt(sum(np.maximum(k, 0) ** 2 for k in d)) + np.minimum(np.maximum(np.maximum(d[0], d[1]), d[2]), 0) - 0.004).astype(F)


def _losa(u, v, w, pts, medio, r=0.02):
    """polígono (u, v) con grueso ±medio en w y cantos redondeados"""
    d, t = poli2(u, v, pts) + r, np.abs(w) - medio + r
    return np.hypot(np.maximum(d, 0), np.maximum(t, 0)) + np.minimum(np.maximum(d, t), 0) - r


# ---------------------------------------------------------------- la comida
def hamburg(p):
    """hamburguesa gigante con sésamo, lechuga rizada, queso que se derrite, tomate y salsa; 1.0 m de ancho x 0.84 de alto"""
    x, y, z = p
    P = Pieza(x.shape)
    r, a = np.hypot(x, z), np.arctan2(z, x)
    P.mas(_disco(p, 0.105, 0.105, 0.475, 0.075), PANB)
    P.m = np.where((P.m == PANB) & (y > 0.178), PANB2, P.m).astype(np.int8)
    # lechuga rizada
    on = (0.034 * np.sin(a * 9 + 0.4) + 0.016 * np.sin(a * 21 + 1.3)) * ss(0.30, 0.50, r)
    rl = 0.485 + 0.030 * np.sin(a * 7 + 0.6) + 0.018 * np.sin(a * 16)
    P.mas((np.hypot(np.maximum(r - rl, 0), np.maximum(np.abs(y - 0.228 - on) - 0.010, 0)) - 0.014) * 0.62, LECHU, 0.004)
    # carne, con su costra
    P.mas((_disco(p, 0.318, 0.066, 0.468, 0.045) + 0.0045 * np.sin(a * 37 + 5 * np.sin(y * 40)) * np.sin(y * 70 + a * 5)) * 0.85, CARNEB, 0.004)
    # queso: una loncha cuadrada, girada, con las cuatro puntas colgando
    g = 0.42
    u, v = x * np.cos(g) + z * np.sin(g), z * np.cos(g) - x * np.sin(g)
    m = np.maximum(np.abs(u), np.abs(v))
    cae = 0.17 * ss(0.44, 0.58, r) * ss(0.44, 0.60, r)
    P.mas(np.maximum(m - 0.408, np.abs(y - 0.398 + cae) - 0.016 - 0.03 * ss(0.45, 0.5, r)) * 0.55, QUESOB, 0.010)
    # tomate y salsa
    for j in range(5):
        an = j / 5 * 2 * np.pi + 0.5
        P.mas(_disco(p, 0.432 + 0.004 * (j % 2), 0.022, 0.185, 0.018, 0.285 * np.cos(an), 0.285 * np.sin(an)), TOMATB, 0.003)
    cs, rs = [], []
    for j in range(9):
        an, l = j / 9 * 2 * np.pi + 0.35 * azar(j, 2.0), 0.05 + 0.10 * azar(j, 4.0)
        for q in np.linspace(0, 1, 5):
            cs.append(((0.455 + 0.012 * q) * np.cos(an), 0.462 - l * q, (0.455 + 0.012 * q) * np.sin(an)))
            rs.append(0.030 - 0.006 * q + 0.010 * (q == 1))
    P.mas(motas(p, np.array(cs, F), np.array(rs, F), 0.020), SALSAB, 0.006)
    # pan de arriba
    P.mas(smax(elip(p, (0, 0.455, 0), (0.505, 0.375, 0.505)), 0.462 - y, 0.045), PANB, 0.004)
    # sésamo en espiral
    cs, rs = [], []
    n = 58
    for j in range(n):
        t = np.arccos(1 - 0.80 * (j + 0.6) / n)
        an = j * 2.39996 + 0.25 * azar(j, 1.0)
        c = np.array([0.505 * np.sin(t) * np.cos(an), 0.455 + 0.375 * np.cos(t), 0.505 * np.sin(t) * np.sin(an)])
        k = 2 * np.pi * azar(j, 7.0)
        d = np.array([np.cos(k), -0.35 * np.sin(t), np.sin(k)])
        for q in (-1, 0, 1):
            cs.append(c + d * 0.011 * q)
            rs.append(0.0135 if q == 0 else 0.0095)
    P.mas(motas(p, np.array(cs, F), np.array(rs, F), 0.004, 3), SESAM, 0.002)
    return P


def patatas(p):
    """cucurucho de cartón a rayas con patatas fritas; 0.50 x 0.80 m"""
    x, y, z = p
    P = Pieza(x.shape)
    k = 0.60 + 0.40 * np.clip(y / 0.44, 0, 1)
    borde = np.where(z > 0, 0.345 + 1.6 * x * x, 0.47 - 0.4 * x * x)
    q = np.hypot(np.maximum(np.abs(x) - 0.200 * k + 0.05, 0), np.maximum(np.abs(z) - 0.095 * k + 0.05, 0)) - 0.05
    caja = np.maximum(np.maximum(np.abs(q + 0.010) - 0.010, y - borde), -y)
    P.mas(np.minimum(caja, np.maximum(q, np.abs(y - 0.012) - 0.012)) * 0.85, CARTR, 0.004)
    P.m = np.where((P.m == CARTR) & (np.floor(x / k / 0.062 + 0.5) % 2 == 0) & (q > -0.011), CARTB, P.m).astype(np.int8)
    # redondel blanco delante con una hamburguesita en relieve
    c = np.hypot(x, y - 0.185) - 0.095
    P.mas(np.maximum(c, np.abs(z - 0.082) - 0.012) * 0.8, CARTB, 0.004)
    h = np.minimum(np.maximum(np.hypot(x, (y - 0.192) * 1.1) - 0.062, 0.196 - y), np.maximum(np.abs(x) - 0.060, np.abs(y - 0.146) - 0.016))
    P.mas(np.maximum(h, np.abs(z - 0.094) - 0.012) * 0.8, PANB, 0.003)
    P.mas(np.maximum(np.maximum(np.abs(x) - 0.070, np.abs(y - 0.180 - 0.004 * np.sin(x * 160)) - 0.009), np.abs(z - 0.096) - 0.013) * 0.7, LECHU, 0.002)
    for j in range(30):
        x0, z0 = (azar(j, 1.0) - 0.5) * 0.26, (azar(j, 2.0) - 0.5) * 0.10
        l = 0.54 + 0.24 * azar(j, 3.0) - 0.9 * abs(x0) * 0.5
        in_ = x0 * 0.55 + (azar(j, 4.0) - 0.5) * 0.08
        P.mas(_palo(p, (x0 * 0.8, 0.10, z0), (x0 + in_, l, z0 + (azar(j, 5.0) - 0.5) * 0.10), 0.021, azar(j, 6.0)), FRITA if j % 3 else FRITA2, 0.002)
    return P


def refresco(p):
    """vaso de refresco a rayas con tapa y pajita doblada; 0.42 x 0.86 m"""
    x, y, z = p
    P = Pieza(x.shape)
    r, a = np.hypot(x, z), np.arctan2(z, x)
    rad = perfil(y, [0, 0.03, 0.30, 0.52], [0.138, 0.142, 0.170, 0.196])
    P.mas(np.maximum(r - rad, np.maximum(-y, y - 0.52)) * 0.9, CARTB)
    P.m = np.where((P.m == CARTB) & (np.floor(a / (2 * np.pi) * 14) % 2 == 0) & (y > 0.06) & (y < 0.47), CARTR, P.m).astype(np.int8)
    P.mas(_disco(p, 0.530, 0.020, 0.212, 0.012), ACERO, 0.004)
    P.mas(smax(elip(p, (0, 0.545, 0), (0.176, 0.055, 0.176)), 0.540 - y, 0.012), CARTB, 0.006)
    P.mas(np.maximum(np.abs(np.hypot(r - 0.15, y - 0.566)) - 0.010, -9), CARTB, 0.004)
    pj = tira(p, [(0.03, 0.40, 0.0), (0.05, 0.70, 0.0), (0.062, 0.745, 0.0), (0.15, 0.835, 0.0)], [0.021, 0.021, 0.021, 0.021], 0.006)
    P.mas(pj, CARTR, 0.004)
    P.m = np.where((P.m == CARTR) & (pj < 0.004) & (np.floor((y + x * 0.5) / 0.035) % 2 == 0), CARTB, P.m).astype(np.int8)
    # gotas de frío
    for j in range(16):
        an, h = azar(j, 2.0) * 2 * np.pi, 0.10 + 0.34 * azar(j, 5.0)
        q = 0.142 + 0.105 * h
        P.mas(elip(p, (q * np.cos(an), h, q * np.sin(an)), (0.012, 0.018, 0.012)), CELESTE, 0.002)
    return P


# ---------------------------------------------------------------- la caja, la pinza y la caja naranja
def cajareg(p):
    """caja registradora: cuerpo con teclado inclinado, pantalla verde en un poste y hueco del cajón; 0.64 x 0.66 x 0.50 m (el cajón va aparte)"""
    x, y, z = p
    P = Pieza(x.shape)
    ax = np.abs(x)
    P.mas(np.maximum(cajar(p, (0, 0.075, -0.01), (0.32, 0.075, 0.25), 0.02), -np.maximum(np.maximum(ax - 0.285, np.abs(y - 0.075) - 0.052), 0.10 - z)), ACERO2, 0.004)
    # cuerpo de perfil inclinado
    perf = [(-0.25, 0.15), (0.23, 0.15), (0.235, 0.205), (-0.02, 0.345), (-0.06, 0.405), (-0.25, 0.405)]
    P.mas(_losa(z, y, x, perf, 0.315, 0.022), CARTR, 0.004)
    P.mas(np.maximum(_losa(z, y, x, perf, 0.330, 0.02), 0.292 - ax), CARTB, 0.004)
    # teclas en la rampa: u a lo ancho, v rampa arriba
    d = np.array([-0.255, 0.140])
    d /= np.hypot(*d)
    v = (z - 0.235) * d[0] + (y - 0.205) * d[1]
    n = (z - 0.235) * d[1] - (y - 0.205) * d[0]
    for i in range(6):
        for j in range(4):
            cx, cv = -0.215 + 0.086 * i, 0.050 + 0.062 * j
            m = CARTB if i < 3 else [AMAR, VERDECL, NARJ][i - 3] if j < 3 else LEDR
            q = [np.abs(x - cx) - 0.033, np.abs(v - cv) - 0.023, np.abs(n - 0.012) - 0.018]
            P.mas(np.sqrt(sum(np.maximum(w + 0.008, 0) ** 2 for w in q)) + np.minimum(np.maximum(np.maximum(q[0], q[1]), q[2]) + 0.008, 0) - 0.008, m, 0.003)
    # pantalla
    P.mas(cap(p, (0, 0.40, -0.16), (0, 0.50, -0.16), 0.030), ACERO2, 0.006)
    P.mas(cajar(p, (0, 0.565, -0.15), (0.205, 0.088, 0.040), 0.022), ACERO2, 0.008)
    P.mas(cajar(p, (0, 0.565, -0.112), (0.178, 0.062, 0.010), 0.008), PANTC, 0.003)
    t = texto(x, y, '10.00', 0.0, 0.565, 0.076, BOLD)
    P.mas(np.maximum(t, np.abs(z + 0.101) - 0.006) * 0.9, LEDV, 0.001)
    # tique que sale por arriba y pilotos
    P.mas(np.maximum(np.maximum(np.abs(x - 0.20) - 0.045, np.abs(z + 0.20 + 0.30 * (y - 0.42) ** 2 * 4) - 0.005), np.abs(y - 0.45) - 0.060) * 0.8, CARTB, 0.002)
    P.mas(cajar(p, (0.20, 0.408, -0.20), (0.062, 0.012, 0.022), 0.006), ACERO2, 0.004)
    for j in range(3):
        P.mas(esf(p, (-0.20 + 0.05 * j, 0.408, -0.14), 0.013), [LEDR, AMAR, LEDV][j], 0.003)
    return P


def cajonreg(p):
    """el cajón de la caja: frontal con cerradura, compartimentos con billetes de colores y monedas; 0.56 x 0.10 x 0.42 m"""
    x, y, z = p
    P = Pieza(x.shape)
    ax = np.abs(x)
    P.mas(cajar(p, (0, 0.052, 0.205), (0.285, 0.052, 0.012), 0.008), CARTR, 0.003)
    P.mas(cap(p, (-0.06, 0.055, 0.232), (0.06, 0.055, 0.232), 0.011), ACERO, 0.004)
    cuenco = np.maximum(cajar(p, (0, 0.045, 0), (0.275, 0.045, 0.205), 0.008), -cajar(p, (0, 0.075, 0), (0.262, 0.066, 0.192), 0.006))
    P.mas(cuenco, ACERO2, 0.003)
    for k in (-0.132, 0.0, 0.132):
        P.mas(cajar(p, (k, 0.045, 0.02), (0.005, 0.040, 0.17), 0.003), ACERO2, 0.002)
    P.mas(cajar(p, (0, 0.045, 0.075), (0.262, 0.036, 0.005), 0.003), ACERO2, 0.002)
    for j, m in enumerate((VERDECL, ROSA, CELESTE, NARANJA)):
        cx = -0.198 + 0.132 * j
        for q in range(4):
            P.mas(cajar(p, (cx + 0.004 * (azar(j, q) - 0.5), 0.030 + 0.012 * q, -0.055 + 0.006 * azar(q, j)), (0.052, 0.0048, 0.105), 0.003), m, 0.001)
        P.mas(cap(p, (cx - 0.045, 0.082, -0.04), (cx + 0.045, 0.082, -0.04), 0.008), ACERO, 0.003)
        for q in range(9):
            P.mas(_disco(p, 0.030 + 0.008 * (q % 4), 0.004, 0.022, 0.002, cx + 0.075 * (azar(j, q + 20.0) - 0.5), 0.135 + 0.06 * (azar(q, j + 9.0) - 0.5)), ORO if q % 3 else ACERO, 0.001)
    return P


def pinzab(p):
    """la pinza del billete: peana negra con piloto, dos mordazas de acero con su muelle y el cable que va a la alarma; 0.34 x 0.30 m (el billete, aparte)"""
    x, y, z = p
    P = Pieza(x.shape)
    ax = np.abs(x)
    P.mas(cajar(p, (0, 0.024, 0), (0.170, 0.024, 0.085), 0.018), NEGRO, 0.004)
    P.mas(cajar(p, (0, 0.052, 0), (0.150, 0.008, 0.066), 0.006), ACERO2, 0.003)
    for s in (-1, 1):
        # mordazas: chapa curva que se abre por abajo
        zc = s * (0.012 + 0.030 * ss(0.20, 0.06, y))
        P.mas(np.maximum(np.maximum(np.abs(z - zc) - 0.007, ax - 0.120 + 0.02 * ss(0.16, 0.22, y)), np.maximum(0.05 - y, y - 0.215)) * 0.8, ACERO, 0.004)
        P.mas(cap(p, (-0.112, 0.205, s * 0.013), (0.112, 0.205, s * 0.013), 0.012), ACERO, 0.004)
        for q in (-1, 1):
            P.mas(cap(p, (q * 0.075, 0.12, s * 0.030), (q * 0.075, 0.12, s * 0.052), 0.016), LATON, 0.004)
    # muelle
    t = np.clip((x + 0.075) / 0.15, 0, 1)
    P.mas(np.hypot(np.hypot(y - 0.12 - 0.022 * np.cos(t * 2 * np.pi * 7), z - 0.022 * np.sin(t * 2 * np.pi * 7)), np.maximum(ax - 0.075, 0)) * 0.45 - 0.0032, LATON, 0.001)
    # piloto rojo gordo y cable
    P.mas(_disco(p, 0.066, 0.010, 0.022, 0.004, 0.125, 0.045), ACERO, 0.003)
    P.mas(elip(p, (0.125, 0.074, 0.045), (0.017, 0.022, 0.017)), LEDR, 0.002)
    P.mas(tira(p, [(-0.15, 0.03, -0.05), (-0.20, 0.018, -0.10), (-0.17, 0.015, -0.17), (-0.05, 0.014, -0.20)], [0.012, 0.011, 0.011, 0.011], 0.01), NARJ, 0.004)
    return P


def rociador(p):
    """la caja naranja de encima de la puerta: cuencas para los ojos, rejilla que sonríe, piloto y dos boquillas abajo; 0.70 x 0.46 x 0.30 m, de cara a +z"""
    x, y, z = p
    P = Pieza(x.shape)
    ax = np.abs(x)
    P.mas(smax(cajar(p, (0, 0, 0), (0.33, 0.185, 0.135), 0.035), (ax + np.abs(y) * 0.9) - 0.455, 0.02), NARJ, 0.004)
    P.mas(np.abs(cajar(p, (0, 0, 0), (0.338, 0.193, 0.030), 0.035)) - 0.010, NARJ2, 0.006)
    # la cara: cuencas de los ojos (los ojos y los párpados los pone la escena, que los abre y los cierra) y rejilla en forma de sonrisa
    for s in (-1, 1):
        P.mas(np.maximum(np.abs(np.hypot((x - s * 0.128) / 1.06, y - 0.062) - 0.096) - 0.013, np.abs(z - 0.132) - 0.018) * 0.85, NARJ2, 0.006)
    P.mas(np.maximum(np.hypot(np.maximum(ax - 0.150, 0), np.maximum(np.abs(y + 0.098 - 1.1 * x ** 2) - 0.026, 0)) - 0.012, np.abs(z - 0.136) - 0.020) * 0.8, NARJ2, 0.004)
    for j in range(3):
        P.menos(np.maximum(np.maximum(np.abs(y + 0.078 + 0.020 * j - 1.1 * x ** 2) - 0.0062, ax - 0.150 + 0.012 * j), np.abs(z - 0.150) - 0.030), 0.003, NEGRO)
    # piloto
    P.mas(np.hypot(np.hypot(x, y - 0.152) - 0.020, z - 0.135) - 0.006, ACERO, 0.003)
    P.mas(esf(p, (0, 0.152, 0.135), 0.017), LEDR, 0.002)
    # boquillas
    for s in (-1, 1):
        cx = s * 0.17
        r = np.hypot(x - cx, z - 0.045)
        P.mas(np.maximum(r - perfil(y, [-0.275, -0.235, -0.225, -0.17], [0.050, 0.030, 0.042, 0.046]), np.maximum(-0.272 - y, y + 0.16)) * 0.8, ACERO, 0.006)
        P.menos(np.maximum(r - 0.034 - 0.4 * (-0.245 - y), y + 0.245), 0.003, NEGRO)
        P.mas(np.hypot(r - 0.050, y + 0.190) - 0.009, NEGRO, 0.003)
    for s in (-1, 1):
        for q in (-1, 1):
            _perno(P, p, (s * 0.292, q * 0.140, 0.130), 0.018, 2, ACERO)
    # escuadra que la sujeta a la pared
    P.mas(cajar(p, (0, 0.215, -0.09), (0.22, 0.030, 0.045), 0.010), ACERO2, 0.006)
    return P


def cartelmarca(p):
    """el cartel de la puerta: «YOU STEAL, YOU'RE MARKED!» con un ladrón que brilla; 1.0 x 1.36 m"""
    x, y, z = p
    P = Pieza(x.shape)
    P.mas(cajar(p, (0, 0.68, 0), (0.50, 0.68, 0.030), 0.024), NARJ, 0.003)
    P.mas(cajar(p, (0, 0.68, 0.020), (0.455, 0.635, 0.022), 0.020), CARTB, 0.003)
    _letras(P, x, y, z, 'YOU STEAL,', 0, 1.205, 0.112, 0.040, 0.020, NOCHE, None, NOCHE, BOLD)
    # la cabeza del ladrón: gorro, antifaz y cara azul que brilla
    cy = 0.755
    P.mas(np.maximum(np.hypot(x, (y - cy) * 1.04) - 0.205, np.abs(z - 0.052) - 0.018) * 0.9, NOCHE, 0.003)
    P.mas(np.maximum(np.hypot(x, (y - cy) * 1.04) - 0.180, np.abs(z - 0.060) - 0.020) * 0.9, NEONA, 0.003)
    go = np.maximum(np.hypot(x, (y - cy) * 1.0) - 0.215, cy + 0.075 - y)
    P.mas(np.maximum(go, np.abs(z - 0.068) - 0.024) * 0.9, NOCHE, 0.004)
    P.mas(np.maximum(np.maximum(np.abs(x) - 0.215, np.abs(y - cy - 0.080) - 0.026), np.abs(z - 0.074) - 0.026) * 0.9, CARTR, 0.004)
    P.mas(np.maximum(np.maximum(np.hypot(x, (y - cy) * 1.04) - 0.190, np.abs(y - cy - 0.010) - 0.044), np.abs(z - 0.070) - 0.022) * 0.9, NOCHE, 0.003)
    for s in (-1, 1):
        P.mas(np.maximum(np.hypot((x - s * 0.072) * 0.8, y - cy - 0.010) - 0.028, np.abs(z - 0.080) - 0.020) * 0.9, CARTB, 0.002)
        P.mas(np.maximum(np.hypot(x - s * 0.072 - 0.010, y - cy - 0.006) - 0.012, np.abs(z - 0.086) - 0.020) * 0.9, NOCHE, 0.001)
    bo = np.maximum(np.abs(np.hypot(x, y - cy + 0.165) - 0.055) - 0.010, cy - 0.150 - y)
    P.mas(np.maximum(bo, np.abs(z - 0.074) - 0.014) * 0.9, NOCHE, 0.002)
    # rayos alrededor
    for j in range(12):
        an = j / 12 * 2 * np.pi + 0.13
        if np.sin(an) > 0.80:
            continue
        a, b = 0.262, 0.322 if j % 2 else 0.302
        P.mas(np.maximum(segm2(x, y - cy, (a * np.cos(an), a * np.sin(an)), (b * np.cos(an), b * np.sin(an))) - 0.014, np.abs(z - 0.046) - 0.014) * 0.9, NEONA, 0.003)
    _letras(P, x, y, z, "YOU'RE", 0, 0.345, 0.095, 0.040, 0.020, NOCHE, None, NOCHE, BOLD)
    _letras(P, x, y, z, 'MARKED!', 0, 0.175, 0.145, 0.040, 0.026, CARTR, 0.012, NOCHE, BOLD)
    for s in (-1, 1):
        for q in (0.055, 1.305):
            _perno(P, p, (s * 0.440, q, 0.042), 0.018, 2, ACERO)
    return P


# ---------------------------------------------------------------- el local por dentro
def _burguer2d(R, x, y, cx, cy, k, alto):
    """hamburguesa plana en relieve para carteles: k = medio ancho"""
    u, v = (x - cx) / k, (y - cy) / k
    d = lambda q: q * k  # noqa: E731
    R.capa(d(np.maximum(np.abs(u) - 0.92, np.abs(v + 0.62) - 0.16) - 0.06), alto, PANB, 0.05 * k)
    R.capa(d(np.maximum(np.abs(u) - 1.04, np.abs(v + 0.36 + 0.05 * np.sin(u * 14)) - 0.09)), alto * 1.15, LECHU, 0.05 * k)
    R.capa(d(np.maximum(np.abs(u) - 0.94, np.abs(v + 0.18) - 0.11) - 0.03), alto * 1.05, CARNEB, 0.05 * k)
    R.capa(d(np.minimum(np.maximum(np.abs(u) - 0.98, np.abs(v + 0.03) - 0.05), poli2(u, v, [(-0.55, 0.0), (0.05, 0.0), (-0.25, -0.34)]))), alto * 1.25, QUESOB, 0.03 * k)
    R.capa(d(np.maximum(np.hypot(u, (v - 0.06) * 1.12) - 0.98, 0.06 - v)), alto * 1.3, PANB, 0.25 * k)
    for j in range(9):
        a, q = 0.35 + 0.30 * j, 0.50 + 0.22 * (j % 2)
        cu, cv = q * np.cos(a) * 1.15, 0.10 + q * np.abs(np.sin(a)) * 0.85
        R.capa(d(np.hypot((u - cu) * 0.8, (v - cv) * 1.4) - 0.055), alto * 1.42, SESAM, 0.03 * k)


def mostradorh(p):
    """mostrador de la hamburguesería: frente de listones rojos y crema con una hamburguesa en relieve, zócalo y encimera de acero; 3.0 x 1.05 x 0.72 m"""
    x, y, z = p
    P = Pieza(x.shape)
    ax = np.abs(x)
    fr = 0.27 + 0.014 * np.abs(np.cos(x * np.pi / 0.15)) ** 0.5
    P.mas(np.maximum(np.maximum(ax - 1.44, z - fr), np.maximum(0.12 - y, np.maximum(y - 0.97, -0.33 - z))) * 0.8, CARTR, 0.004)
    P.m = np.where((P.m == CARTR) & (np.floor(x / 0.15 + 0.5) % 2 == 0) & (z > 0.2), CARTB, P.m).astype(np.int8)
    P.mas(cajar(p, (0, 0.06, -0.04), (1.40, 0.06, 0.26), 0.01), ACERO2, 0.004)
    # encimera y sus cantos
    P.mas(cajar(p, (0, 1.005, 0), (1.50, 0.040, 0.36), 0.022), CARTB, 0.006)
    P.mas(np.maximum(np.abs(cajar(p, (0, 0.992, 0), (1.505, 0.012, 0.365), 0.01)) - 0.010, np.abs(y - 0.992) - 0.014), ACERO, 0.004)
    P.mas(np.hypot(y - 0.155, z - 0.295) - 0.022 + 9 * (ax > 1.44), ACERO, 0.004)
    P.mas(np.hypot(y - 0.905, z - 0.290) - 0.018 + 9 * (ax > 1.44), ACERO, 0.004)
    # medallón con la hamburguesa
    q = np.hypot(x, y - 0.53)
    P.mas(np.maximum(q - 0.315, np.abs(z - 0.295) - 0.030) * 0.9, ORO, 0.006)
    P.mas(np.maximum(q - 0.275, np.abs(z - 0.305) - 0.034) * 0.9, NOCHE, 0.004)
    u, v = x / 0.205, (y - 0.545) / 0.205
    for d, m, g in ((np.maximum(np.abs(u) - 0.92, np.abs(v + 0.62) - 0.16) - 0.04, PANB, 0.045), (np.maximum(np.abs(u) - 1.04, np.abs(v + 0.36 + 0.05 * np.sin(u * 14)) - 0.09), LECHU, 0.055),
                    (np.maximum(np.abs(u) - 0.94, np.abs(v + 0.17) - 0.12) - 0.02, CARNEB, 0.048), (np.maximum(np.abs(u) - 0.98, np.abs(v + 0.01) - 0.06), QUESOB, 0.056),
                    (np.maximum(np.hypot(u, (v - 0.07) * 1.12) - 0.98, 0.07 - v), PANB, 0.058)):
        P.mas(np.maximum(d * 0.205, np.abs(z - 0.325) - g) * 0.8, m, 0.004)
    for j in range(8):
        a = 0.35 + 0.34 * j
        P.mas(elip(p, (0.205 * 0.62 * np.cos(a) * 1.1, 0.545 + 0.205 * (0.16 + 0.55 * np.sin(a)), 0.383), (0.013, 0.008, 0.007)), SESAM, 0.002)
    return P


def menuh(p):
    """cartel luminoso del menú: tres paneles con hamburguesa, patatas y refresco en relieve; 3.3 x 1.05 m, de cara a +z"""
    x, y, z = p
    R = Relieve(x.shape, ACERO2)
    R.h = (0.02 + 0 * x).astype(F)
    for j in range(3):
        cx = -1.08 + 1.08 * j
        e = rect(x, y, cx, 0.525, 1.00, 0.95, 0.05)
        R.capa(e, 0.075, ACERO, 0.03)
        q = rect(x, y, cx, 0.525, 0.92, 0.87, 0.03)
        R.h, R.m = np.where(q < 0, 0.055, R.h).astype(F), np.where(q < 0, VENTL, R.m).astype(np.int8)
        R.capa(np.maximum(q, 0.79 - y), 0.075, [CARTR, NARJ, POLIA][j], 0.01)
        R.capa(texto(x, y, ['BURGERS', 'FRIES', 'SHAKES'][j], cx, 0.875, 0.105, BOLD), 0.095, CARTB, 0.01)
        # precios de pega: tres rayas
        for i in range(3):
            R.capa(np.maximum(np.abs(x - cx - 0.24) - 0.15 + 0.03 * i, np.abs(y - 0.30 + 0.085 * i) - 0.018), 0.070, NOCHE, 0.008)
    _burguer2d(R, x, y, -1.16, 0.50, 0.215, 0.13)
    # patatas
    cx = -0.13
    for j in range(8):
        a = -0.30 + 0.086 * j
        b0, b1 = (cx - 0.105 + 0.030 * j, 0.34), (cx - 0.105 + 0.030 * j + 0.30 * np.sin(a) * 0.6, 0.66 + 0.05 * (j % 3))
        R.capa(segm2(x, y, b0, b1) - 0.021, 0.115 + 0.012 * (j % 2), FRITA if j % 2 else FRITA2, 0.02)
    R.capa(np.maximum(poli2(x, y, [(cx - 0.12, 0.20), (cx + 0.12, 0.20), (cx + 0.165, 0.50), (cx - 0.165, 0.50)]), y - 0.44 - 1.6 * (x - cx) ** 2), 0.15, CARTR, 0.03)
    R.capa(np.maximum(np.abs(np.abs(x - cx) - 0.055) - 0.020, np.maximum(0.21 - y, y - 0.43 - 1.6 * (x - cx) ** 2)), 0.155, CARTB, 0.01)
    # refresco
    cx = 0.96
    R.capa(poli2(x, y, [(cx - 0.095, 0.20), (cx + 0.095, 0.20), (cx + 0.135, 0.56), (cx - 0.135, 0.56)]), 0.13, CARTB, 0.05)
    R.capa(np.maximum(np.abs(np.abs(x - cx) - 0.052 * (0.8 + 0.5 * (y - 0.20))) - 0.020, np.maximum(0.22 - y, y - 0.54)), 0.14, POLIA, 0.01)
    R.capa(np.maximum(np.abs(x - cx) - 0.155, np.abs(y - 0.580) - 0.026), 0.15, ACERO, 0.02)
    R.capa(np.minimum(segm2(x, y, (cx + 0.02, 0.60), (cx + 0.04, 0.70)), segm2(x, y, (cx + 0.04, 0.70), (cx + 0.12, 0.735))) - 0.016, 0.13, CARTR, 0.012)
    return talla(R, z, np.maximum(np.abs(x) - 1.66, np.abs(y - 0.525) - 0.525))


@repetible(1.2)
def azulejoh(p):
    """pared de azulejos de metro crema con cenefa roja y zócalo de ajedrez; 1.2 x 3.6 m (se repite)"""
    x, y, z = p
    R = Relieve(x.shape, CARTB)
    fila = np.floor(y / 0.10)
    u = ((x / 0.20 + 0.5 * (fila % 2)) % 1 - 0.5) * 0.20
    v = (y / 0.10 - fila - 0.5) * 0.10
    d = np.maximum(np.abs(u) - 0.095, np.abs(v) - 0.045)
    R.h = np.where(d < 0, 0.020 + 0.016 * np.sqrt(np.clip(-d / 0.014, 0, 1)), 0.008).astype(F)
    R.m = np.where(d < 0, CARTB, HORMI).astype(np.int8)
    # cenefa roja a media altura y zócalo de ajedrez
    cen = (y > 1.10) & (y < 1.30)
    R.m = np.where(cen & (d < 0), CARTR, R.m).astype(np.int8)
    w = 0.20
    a, b = np.floor(x / w), np.floor(y / w)
    du, dv = ((x / w) % 1 - 0.5) * w, ((y / w) % 1 - 0.5) * w
    e = np.maximum(np.abs(du), np.abs(dv)) - 0.094
    zo = y < 0.60
    R.h = np.where(zo, np.where(e < 0, 0.022 + 0.018 * np.sqrt(np.clip(-e / 0.014, 0, 1)), 0.008), R.h).astype(F)
    R.m = np.where(zo, np.where(e < 0, np.where((a + b) % 2 == 0, CARTR, CARTB), HORMI), R.m).astype(np.int8)
    R.capa(np.abs(y - 0.63) - 0.030, 0.070, ACERO, 0.024)
    R.capa(np.abs(y - 3.52) - 0.055, 0.085, CARTR, 0.03)
    R.capa(np.abs(y - 3.42) - 0.022, 0.065, ACERO, 0.018)
    return talla(R, z, 0.0 * x - 1)


def cocinah(p):
    """la cocina de detrás: campana de acero, plancha con carnes, freidora con dos cestas y grifos de refresco; 3.0 x 2.5 x 0.7 m"""
    x, y, z = p
    P = Pieza(x.shape)
    ax = np.abs(x)
    # mueble bajo con puertas
    P.mas(cajar(p, (0, 0.46, 0), (1.50, 0.46, 0.33), 0.02), ACERO, 0.004)
    for j in range(5):
        cx = -1.2 + 0.6 * j
        P.mas(cajar(p, (cx, 0.42, 0.33), (0.275, 0.34, 0.014), 0.012), ACERO2, 0.004)
        P.mas(cap(p, (cx - 0.12, 0.70, 0.365), (cx + 0.12, 0.70, 0.365), 0.014), ACERO, 0.004)
    # plancha con carnes que humean
    P.mas(cajar(p, (-0.80, 0.95, 0.02), (0.62, 0.035, 0.28), 0.012), HIERRO, 0.004)
    P.mas(cajar(p, (-0.80, 1.04, -0.27), (0.62, 0.10, 0.012), 0.008), ACERO, 0.004)
    for i in range(4):
        for j in range(2):
            P.mas(_disco(p, 1.000, 0.026, 0.100, 0.020, -1.24 + 0.29 * i, -0.10 + 0.24 * j), CARNEB, 0.003)
            if (i + j) % 2:
                P.mas(np.maximum(np.maximum(np.abs((x + 1.24 - 0.29 * i) * 0.8 + (z + 0.10 - 0.24 * j) * 0.6), np.abs((z + 0.10 - 0.24 * j) * 0.8 - (x + 1.24 - 0.29 * i) * 0.6)) - 0.082, np.abs(y - 1.030) - 0.008), QUESOB, 0.006)
    # freidora: cuba y dos cestas llenas de patatas
    P.mas(cajar(p, (0.30, 1.00, 0.0), (0.36, 0.09, 0.29), 0.02), ACERO2, 0.006)
    for s in (-1, 1):
        cx = 0.30 + s * 0.17
        P.menos(cajar(p, (cx, 1.09, 0.0), (0.135, 0.07, 0.22), 0.02), 0.006, NOCHE)
        P.mas(cap(p, (cx, 1.10, 0.20), (cx, 1.20, 0.46), 0.016), HIERRO, 0.004)
        P.mas(cap(p, (cx, 1.18, 0.41), (cx, 1.215, 0.50), 0.026), CARTR, 0.004)
        for j in range(16):
            x0, z0 = (azar(j, 1.0 + s) - 0.5) * 0.20, (azar(j, 2.0 + s) - 0.5) * 0.34
            P.mas(_palo(p, (cx + x0, 1.04, z0), (cx + x0 + (azar(j, 3.0) - 0.5) * 0.16, 1.15 + 0.05 * azar(j, 4.0), z0 + (azar(j, 5.0) - 0.5) * 0.16), 0.014, azar(j, 6.0)), FRITA if j % 3 else FRITA2, 0.002)
    # grifos de refresco
    P.mas(cajar(p, (1.12, 1.27, -0.06), (0.34, 0.35, 0.22), 0.03), CARTR, 0.006)
    P.mas(cajar(p, (1.12, 1.47, 0.165), (0.30, 0.11, 0.014), 0.012), CARTB, 0.004)
    for j, m in enumerate((NARJ, VERDECL, ROSA, POLIA)):
        cx = 0.90 + 0.147 * j
        P.mas(np.maximum(np.hypot(x - cx, y - 1.47) - 0.052, np.abs(z - 0.18) - 0.014), m, 0.003)
        P.mas(cap(p, (cx, 1.34, 0.19), (cx, 1.24, 0.19), 0.024, 0.016), ACERO, 0.004)
    P.mas(cajar(p, (1.12, 0.945, 0.12), (0.32, 0.018, 0.17), 0.008), ACERO2, 0.004)
    # campana: tronco de pirámide con filo y tres filtros
    k = np.clip((y - 1.95) / 0.45, 0, 1)
    P.mas(np.maximum(np.maximum(np.abs(x + 0.35) - (1.08 - 0.45 * k), np.abs(z + 0.02) - (0.36 - 0.12 * k)), np.maximum(1.95 - y, y - 2.50)) * 0.75, ACERO, 0.006)
    P.mas(cajar(p, (-0.35, 1.92, -0.02), (1.10, 0.045, 0.38), 0.012), ACERO2, 0.004)
    for j in range(5):  # espátulas y cazos colgados
        cx = -1.10 + 0.26 * j
        P.mas(cap(p, (cx, 1.86, 0.34), (cx, 1.58, 0.34), 0.011), ACERO, 0.003)
        P.mas(cajar(p, (cx, 1.50, 0.34), (0.052, 0.075, 0.007), 0.006) if j % 2 == 0 else elip(p, (cx, 1.52, 0.35), (0.055, 0.055, 0.034)), ACERO2 if j % 2 == 0 else ACERO, 0.005)
    return P


def puertah(p):
    """marco de la puerta del local, rojo con filo de acero; hueco de 1.60 x 2.42 m, 1.90 x 2.62 por fuera (las hojas van aparte: hojah)"""
    x, y, z = p
    P = Pieza(x.shape)
    ax = np.abs(x)
    P.mas(np.maximum(cajar(p, (0, 1.31, 0), (0.95, 1.31, 0.085), 0.03), -np.maximum(ax - 0.80, y - 2.42)), CARTR, 0.004)
    P.mas(np.maximum(np.abs(np.maximum(ax - 0.82, y - 2.44)) - 0.022, np.abs(z) - 0.105) * 0.9, ACERO, 0.004)
    return P


def hojah(p):
    """una hoja de la puerta, con la bisagra en x = 0: bastidor de acero, hueco del cristal, barra de latón y chapa de abajo; 0.79 x 2.40 m"""
    x, y, z = p
    P = Pieza(x.shape)
    u = x - 0.395
    hoja = np.maximum(np.abs(u) - 0.385, np.abs(y - 1.21) - 1.19)
    hue = np.hypot(np.maximum(np.abs(u) - 0.24, 0), np.maximum(np.abs(y - 1.36) - 0.80, 0)) - 0.05
    P.mas(np.maximum(np.maximum(hoja, -hue), np.abs(z) - 0.032) * 0.9, ACERO2, 0.004)
    P.mas(np.maximum(np.abs(hue) - 0.014, np.abs(z) - 0.042) * 0.9, NEGRO, 0.002)
    P.mas(cajar(p, (0.395, 0.24, 0), (0.33, 0.17, 0.040), 0.012), ACERO, 0.004)
    for q in (-1, 1):
        P.mas(cap(p, (0.12, 1.05, q * 0.085), (0.67, 1.05, q * 0.085), 0.024), ORO, 0.006)
        for r in (0.15, 0.64):
            P.mas(cap(p, (r, 1.05, q * 0.03), (r, 1.05, q * 0.085), 0.016), ORO, 0.006)
    for h in (0.36, 1.21, 2.06):
        P.mas(cap(p, (0.0, h - 0.06, 0), (0.0, h + 0.06, 0), 0.026), ORO, 0.004)
    return P


# ---------------------------------------------------------------- la calle de Róterdam, de noche
def casacubo(p):
    """casa cubo de Róterdam: cubo amarillo de pie sobre una punta, con ventanas encendidas, encima de un pilar gris; 5.2 x 7.0 m (a escala 1:1 de decorado)"""
    x, y, z = p
    P = Pieza(x.shape)
    # pilar hexagonal con puerta
    r = np.hypot(x, z)
    a = np.arctan2(z, x)
    hx = r * np.cos(((a + np.pi / 6) % (np.pi / 3)) - np.pi / 6)
    P.mas(np.maximum(hx - 0.95, np.maximum(-y, y - 2.55)) * 0.9, HORMI, 0.02)
    P.mas(np.maximum(hx - 1.03, np.abs(y - 0.10) - 0.10) * 0.9, HORMI2, 0.02)
    for yy in (0.85, 1.65):
        P.mas(np.maximum(hx - 0.985, np.abs(y - yy) - 0.03) * 0.9, HORMI2, 0.01)
    P.mas(cajar(p, (0, 0.92, 0.83), (0.36, 0.74, 0.05), 0.02), CUBOG, 0.006)
    P.mas(cajar(p, (0, 0.92, 0.86), (0.29, 0.66, 0.05), 0.02), CARTR, 0.006)
    P.mas(elip(p, (0.20, 0.90, 0.92), (0.035, 0.035, 0.03)), ORO, 0.004)
    # el cubo: tres pares de caras a 54.7° de la vertical
    c = np.array([0.0, 4.35, 0.0])
    s3, s2, s6 = np.sqrt(3.0), np.sqrt(2.0), np.sqrt(6.0)
    X, Y, Z = x - c[0], y - c[1], z - c[2]
    ejes = [(-1 / s2, 1 / s3, 1 / s6), (1 / s2, 1 / s3, 1 / s6), (0.0, 1 / s3, -2 / s6)]
    L = 1.50
    q = [X * e[0] + Y * e[1] + Z * e[2] for e in ejes]
    d = np.maximum(np.maximum(np.abs(q[0]), np.abs(q[1])), np.abs(q[2])) - L
    P.mas(d * 0.95, CUBOA, 0.02)
    # aristas grises y ventanas en cada cara
    for i in range(3):
        u, v, w = q[(i + 1) % 3], q[(i + 2) % 3], q[i]
        for s in (-1, 1):
            cara = np.abs(w - s * L) - 0.055
            for (cu, cv, hu, hv) in ((0.62, 0.62, 0.42, 0.42), (-0.62, 0.55, 0.36, 0.50), (0.55, -0.66, 0.50, 0.34), (-0.66, -0.66, 0.34, 0.34)):
                e = np.maximum(np.abs(u - cu * 1.05) - hu * 0.84, np.abs(v - cv * 1.05) - hv * 0.84)
                P.mas(np.maximum(np.maximum(e - 0.075, -e), cara) * 0.9, CUBOG, 0.006)
                P.mas(np.maximum(np.maximum(e, -np.minimum(np.abs(u - cu * 1.05), np.abs(v - cv * 1.05)) + 0.022), np.abs(w - s * L) - 0.022) * 0.9, VENTL, 0.004)
            P.mas(np.maximum(np.abs(np.maximum(np.abs(u), np.abs(v)) - L + 0.03) - 0.045, cara) * 0.9, CUBOG, 0.01)
    return P


def bicih(p):
    """bici holandesa negra con cesta de mimbre, guardabarros y sillín de cuero, de perfil; 1.85 x 1.15 m"""
    x, y, z = p
    P = Pieza(x.shape)
    ay, bx = 0.345, 0.58
    for cx in (-bx, bx):
        q = np.hypot(x - cx, y - ay)
        P.mas(np.hypot(q - 0.325, z) - 0.024, GOMA, 0.004)
        P.mas(np.hypot(q - 0.298, z) - 0.012, ACERO, 0.004)
        P.mas(np.maximum(q - 0.040, np.abs(z) - 0.05), ACERO2, 0.004)
        an = np.arctan2(y - ay, x - cx)
        rad = np.abs(((an / (np.pi / 7)) % 1) - 0.5) * (np.pi / 7) * np.maximum(q, 0.02)
        P.mas(np.maximum(np.hypot(rad, z) - 0.0100, q - 0.30), ACERO, 0.002)
        # guardabarros
        P.mas(np.maximum(np.maximum(np.abs(q - 0.372) - 0.010, np.abs(z) - 0.030), ay - 0.02 - y), NEGRO, 0.004)
    t = lambda a, b, r, m=NEGRO: P.mas(cap(p, a, b, r), m, 0.006)  # noqa: E731
    eje, sill, dire = (-0.10, 0.30, 0), (-0.26, 0.88, 0), (0.40, 0.92, 0)
    t(eje, sill, 0.022)
    t(eje, dire, 0.024)
    t((-0.17, 0.60, 0), (0.42, 0.80, 0), 0.020)
    t(dire, (bx, ay, 0), 0.020)
    for s in (-1, 1):
        t((-0.12, 0.31, s * 0.03), (-bx, ay, s * 0.045), 0.014)
        t((-0.24, 0.80, s * 0.03), (-bx, ay, s * 0.045), 0.013)
    t(dire, (0.33, 1.08, 0), 0.018)
    for s in (-1, 1):
        t((0.33, 1.08, 0), (0.24, 1.12, s * 0.20), 0.016, ACERO)
        t((0.24, 1.12, s * 0.20), (0.10, 1.10, s * 0.27), 0.022, SUELA)
        t((-0.10, 0.30, s * 0.05), (-0.10 + 0.13 * s, 0.30 - 0.10 * s, s * 0.09), 0.013, ACERO)
        P.mas(cajar(p, (-0.10 + 0.13 * s, 0.30 - 0.10 * s, s * 0.14), (0.055, 0.014, 0.040), 0.01), NEGRO, 0.003)
    P.mas(np.maximum(np.abs(np.hypot(x + 0.10, y - 0.30) - 0.085) - 0.014, np.abs(z - 0.045) - 0.010), ACERO, 0.003)
    # sillín, portabultos, faro
    P.mas(elip(p, (-0.30, 0.935, 0), (0.15, 0.040, 0.085)), SUELA, 0.01)
    P.mas(cajar(p, (-0.62, 0.755, 0), (0.22, 0.012, 0.075), 0.01), NEGRO, 0.004)
    t((-0.80, 0.75, 0.05), (-bx, ay, 0.05), 0.009)
    P.mas(cap(p, (0.47, 0.86, 0), (0.55, 0.86, 0), 0.048, 0.058), ACERO, 0.006)
    P.mas(elip(p, (0.60, 0.86, 0), (0.020, 0.048, 0.048)), VENTL, 0.004)
    # cesta de mimbre delante
    c = (0.60, 1.05, 0)
    e = cajar(p, c, (0.155, 0.115, 0.17), 0.03)
    tr = 0.006 * np.sign(np.sin(y * 130)) * np.sign(np.sin((x + z) * 95))
    P.mas(np.maximum(np.maximum(e + tr, -(e + 0.020)), y - 1.15), TOSTADOB, 0.004)
    P.mas(np.maximum(np.abs(cajar(p, (0.60, 1.155, 0), (0.165, 0.004, 0.18), 0.03)) - 0.012, np.abs(y - 1.155) - 0.016), TOSTADOB, 0.004)
    # tulipanes en la cesta
    for j in range(7):
        bx0, bz0 = 0.60 + (azar(j, 1.0) - 0.5) * 0.20, (azar(j, 2.0) - 0.5) * 0.24
        tx, tz, ty = bx0 + (azar(j, 3.0) - 0.5) * 0.12, bz0 + (azar(j, 4.0) - 0.5) * 0.12, 1.33 + 0.07 * azar(j, 5.0)
        P.mas(cap(p, (bx0, 1.08, bz0), (tx, ty, tz), 0.009), HOJAT, 0.003)
        P.mas(elip(p, (tx, ty + 0.03, tz), (0.036, 0.050, 0.036)), TULIP if j % 3 else CUBOA, 0.004)
    return P


def policianl(p):
    """coche patrulla holandés de dibujo: blanco con franjas en diagonal rojas y azules, puente de luces y POLITIE; 4.0 x 1.62 x 1.76 m, mira a +x"""
    x, y, z = p
    P = Pieza(x.shape)
    az = np.abs(z)
    # carrocería: bajo ancho y cabina con cristales
    y0 = 0.62 + 0.05 * np.cos(x * 0.8)
    bajo = np.maximum(np.maximum(np.abs(x) - 1.96, az - 0.84), np.abs(y - y0) - 0.32)
    bajo = np.maximum(bajo, -(np.minimum(np.hypot(x + 1.22, y - 0.34), np.hypot(x - 1.20, y - 0.34)) - 0.40))
    P.mas(bajo * 0.9, CARTB, 0.05)
    k = np.clip((y - 0.92) / 0.56, 0, 1)
    cab = np.maximum(np.maximum((x - 0.98 + 0.62 * k), -(x + 1.62 - 0.36 * k)), np.maximum(az - 0.80 + 0.14 * k, np.abs(y - 1.18) - 0.30))
    P.mas(cab * 0.8, CARTB, 0.05)
    # cristales
    for cx, hw in ((0.18, 0.40), (-0.78, 0.44)):
        e = np.maximum(np.abs(x - cx + 0.22 * (k - 0.5)) - hw * (1 - 0.18 * k), np.abs(y - 1.19) - 0.185)
        P.mas(np.maximum(e, np.abs(az - 0.80 + 0.14 * k) - 0.022) * 0.8, CRISTAL, 0.006)
    P.mas(np.maximum(np.maximum(np.abs(x - 0.98 + 0.62 * k) - 0.022, az - 0.62), np.abs(y - 1.19) - 0.19) * 0.7, CRISTAL, 0.006)
    P.mas(np.maximum(np.maximum(np.abs(x + 1.62 - 0.36 * k) - 0.022, az - 0.60), np.abs(y - 1.19) - 0.17) * 0.7, CRISTAL, 0.006)
    # franjas en diagonal en los costados
    arco = np.minimum(np.hypot(x + 1.22, y - 0.34), np.hypot(x - 1.20, y - 0.34)) - 0.415
    lado = np.maximum(np.maximum(np.abs(az - 0.846) - 0.012, np.abs(y - 0.715) - 0.135), -arco)
    for j in range(9):
        u = x - 0.62 * (y - 0.70) + 1.68 - 0.42 * j
        P.mas(np.maximum(np.maximum(lado, np.abs(u) - 0.085), np.abs(x) - 1.86) * 0.8, CARTR if j % 2 else POLIA, 0.003)
    # juntas de las puertas, tiradores, retrovisores y matrículas amarillas
    for xx in (0.70, -0.30, -1.08):
        P.mas(np.maximum(np.maximum(np.maximum(np.abs(x - xx) - 0.009, np.abs(az - 0.843) - 0.010), np.abs(y - 0.665) - 0.255), -arco) * 0.9, GRISM, 0.002)
    P.mas(np.maximum(np.maximum(np.abs(y - 0.905) - 0.008, np.abs(az - 0.838) - 0.012), np.abs(x + 0.19) - 0.89) * 0.9, GRISM, 0.002)
    for s in (-1, 1):
        for xx in (-0.14, -0.94):
            P.mas(cajar(p, (xx, 0.875, s * 0.862), (0.075, 0.016, 0.018), 0.010), ACERO2, 0.004)
        P.mas(cap(p, (0.60, 0.99, s * 0.76), (0.58, 1.04, s * 0.90), 0.022), NEGRO, 0.006)
        P.mas(elip(p, (0.58, 1.07, s * 0.94), (0.055, 0.075, 0.095)), CARTB, 0.006)
        P.mas(cajar(p, (s * 2.045, 0.42, 0), (0.014, 0.058, 0.25), 0.012), CUBOA, 0.004)
        for j in range(5):
            P.mas(cajar(p, (s * 2.058, 0.42, -0.17 + 0.085 * j), (0.012, 0.030, 0.022), 0.004), NEGRO, 0.002)
    # letras en la puerta y en el capó
    let = texto(x, y, 'POLITIE', -0.10, 0.455, 0.19, BOLD)
    P.mas(np.maximum(let, np.abs(z - 0.850) - 0.016) * 0.8, POLIA, 0.003)
    P.mas(np.maximum(texto(-x, y, 'POLITIE', 0.10, 0.455, 0.19, BOLD), np.abs(z + 0.850) - 0.016) * 0.8, POLIA, 0.003)
    # ruedas, parachoques, faros, puente de luces
    for cx in (-1.22, 1.20):
        for s in (-1, 1):
            q = np.hypot(x - cx, y - 0.34)
            P.mas(np.maximum(q - 0.335, np.abs(z - s * 0.74) - 0.11), GOMA, 0.03)
            P.mas(np.maximum(q - 0.205, np.abs(z - s * 0.80) - 0.075), ACERO, 0.01)
            P.mas(np.maximum(q - 0.070, np.abs(z - s * 0.80) - 0.095), ACERO2, 0.01)
    for s in (-1, 1):
        P.mas(cajar(p, (s * 1.96, 0.42, 0), (0.085, 0.105, 0.80), 0.05), PIEDRG, 0.01)
        for t in (-1, 1):
            P.mas(elip(p, (s * 1.94, 0.70, t * 0.62), (0.06, 0.085, 0.15)), VENTL if s > 0 else POLIR, 0.008)
    P.mas(cajar(p, (1.98, 0.62, 0), (0.05, 0.06, 0.36), 0.02), GRISM, 0.006)
    P.mas(cajar(p, (-0.32, 1.50, 0), (0.13, 0.03, 0.60), 0.02), NEGRO, 0.006)
    for s in (-1, 1):
        P.mas(cajar(p, (-0.32, 1.575, s * 0.36), (0.115, 0.062, 0.22), 0.045), SIRENA, 0.006)
    P.mas(cajar(p, (-0.32, 1.565, 0), (0.10, 0.050, 0.12), 0.02), CARTB, 0.006)
    return P


def fachadah(p):
    """fachada del local: pilares de ladrillo, escaparate con cristal emplomado, toldo a rayas, rótulo BURGERS y una hamburguesa gigante en el tejado; 6.4 x 5.0 m, hueco para la puerta a la derecha"""
    x, y, z = p
    R = Relieve(x.shape, LADRH)
    fila = np.floor(y / 0.115)
    u = ((x / 0.25 + 0.5 * (fila % 2)) % 1 - 0.5) * 0.25
    v = (y / 0.115 - fila - 0.5) * 0.115
    d = np.maximum(np.abs(u) - 0.114, np.abs(v) - 0.048)
    R.h = np.where(d < 0, 0.11 + 0.010 * azar(np.floor(x / 0.25 + 0.5 * (fila % 2)), fila), 0.09).astype(F)
    R.m = np.where(d < 0, np.where(azar(np.floor(x / 0.25 + 0.5 * (fila % 2)), fila + 9) > 0.7, LADRH2, LADRH), HORMI).astype(np.int8)
    R.capa(np.abs(y - 0.16) - 0.16, 0.17, HORMI2, 0.03)
    # escaparate a la izquierda
    e = rect(x, y, -1.05, 1.66, 3.70, 2.10, 0.05)
    R.capa(e - 0.13, 0.20, CARTR, 0.04)
    R.capa(e - 0.02, 0.17, ACERO, 0.03)
    R.h, R.m = np.where(e < 0, 0.05, R.h).astype(F), np.where(e < 0, VENTL, R.m).astype(np.int8)
    for cx in (-2.28, -1.05, 0.18):
        R.capa(np.maximum(np.abs(x - cx + (1.23 if cx < -2 else 0) * 0) - 0.030, e), 0.13, CARTR, 0.02)
    R.capa(np.maximum(np.abs(y - 2.22) - 0.025, e), 0.13, CARTR, 0.02)
    # siluetas de dentro: dos mesas con su hamburguesa y dos clientes en cada una, centradas en los cristales
    for cx in (-1.665, -0.435):
        for s in (-1, 1):
            busto = np.minimum(np.hypot(x - cx - s * 0.42, y - 1.69) - 0.165, segm2(x, y, (cx + s * 0.47, 0.98), (cx + s * 0.45, 1.40)) - 0.165)
            R.capa(np.maximum(busto, e), 0.064, NARJ, 0.03)
        R.capa(np.maximum(np.maximum(np.abs(x - cx) - 0.30, np.abs(y - 1.16) - 0.035), e), 0.085, CARNEB, 0.02)
        R.capa(np.maximum(np.maximum(np.abs(x - cx) - 0.035, np.abs(y - 0.90) - 0.24), e), 0.078, CARNEB, 0.01)
        _burguer2d(R, x, y, cx, 1.31, 0.15, 0.095)
    # rótulo
    R.capa(rect(x, y, 0, 3.62, 5.9, 0.98, 0.10), 0.26, CARTR, 0.05)
    R.capa(np.abs(rect(x, y, 0, 3.62, 5.62, 0.72, 0.08)) - 0.022, 0.31, ORO, 0.02)
    R.capa(texto(x, y, 'BURGERS', 0.0, 3.62, 0.56, BOLD), 0.36, NEONC, 0.03)
    for s in (-1, 1):
        R.capa(poli2(x - s * 2.35, y - 3.62, [(0.16 * np.cos(a0), 0.16 * np.sin(a0)) for a0 in np.linspace(0, 2 * np.pi, 5, endpoint=False)]), 0.32, ORO, 0.02)
    P = talla(R, z, np.maximum(np.abs(x) - 3.2, np.abs(y - 2.12) - 2.12))
    # hueco de la puerta con su marco
    P.menos(np.maximum(np.abs(x - 2.05) - 0.80, y - 2.42), 0.01)
    P.mas(np.maximum(np.abs(np.maximum(np.abs(x - 2.05) - 0.86, y - 2.48)) - 0.055, np.abs(z - 0.10) - 0.10), CARTR, 0.01)
    # toldo a rayas sobre el escaparate
    yy = 2.98 - 0.62 * (z - 0.10)
    t = np.maximum(np.maximum(np.abs(y - yy) - 0.052, np.abs(x + 1.05) - 2.02), np.abs(z - 0.52) - 0.42)
    P.mas(t * 0.8, CARTR, 0.01)
    fr = np.maximum(np.maximum(np.abs(z - 0.925) - 0.042, np.abs(x + 1.05) - 2.02), np.maximum(2.29 + 0.06 * np.abs(np.sin((x + 1.05) * np.pi / 0.404)) - y, y - 2.49))
    P.mas(fr * 0.8, CARTR, 0.01)
    raya = (np.floor((x + 1.05) / 0.404 + 0.5) % 2 == 0)
    P.m = np.where((P.m == CARTR) & raya & (z > 0.13) & (y < 3.0) & (y > 2.2) & (np.abs(x + 1.05) < 2.05), CARTB, P.m).astype(np.int8)
    # la hamburguesa gigante del tejado
    c = (0.0, 4.95, 0.10)
    X, Y, Z = x - c[0], y - c[1], z - c[2]
    q = np.hypot(X, Z * 1.5)
    P.mas(np.maximum(q - 0.98 + 0.4 * np.clip(-Y - 0.50, 0, 1) ** 2, np.abs(Y + 0.50) - 0.17) * 0.7, PANB, 0.06)
    P.mas(np.maximum(q - 1.10 - 0.04 * np.sin(np.arctan2(Z, X) * 14), np.abs(Y + 0.27 + 0.05 * np.sin(np.arctan2(Z, X) * 11)) - 0.055) * 0.6, LECHU, 0.03)
    P.mas(np.maximum(q - 1.02, np.abs(Y + 0.11) - 0.11) * 0.7, CARNEB, 0.05)
    P.mas(np.maximum(q - 1.05 - 0.10 * np.cos(np.arctan2(Z, X) * 4), np.abs(Y - 0.03) - 0.035) * 0.6, QUESOB, 0.02)
    P.mas(np.maximum(np.sqrt(X ** 2 + (Y - 0.05) ** 2 * 1.9 + (Z * 1.5) ** 2) - 1.02, 0.06 - Y) * 0.7, PANB, 0.05)
    for j in range(26):
        a, b = azar(j, 1.0) * 2 * np.pi, 0.25 + 0.75 * np.sqrt(azar(j, 2.0))
        sx, sz = 0.86 * b * np.cos(a), 0.86 * b * np.sin(a) / 1.5
        sy = 0.05 + np.sqrt(max(0.0, 1.0404 - sx ** 2 - (sz * 1.5) ** 2) / 1.9)
        P.mas(elip(p, (c[0] + sx, c[1] + sy, c[2] + sz), (0.060, 0.030, 0.036)), SESAM, 0.006)
    P.mas(np.maximum(np.maximum(np.abs(x) - 0.62, np.abs(z - 0.08) - 0.10), np.abs(y - 4.25) - 0.10), ACERO2, 0.01)
    return P


@repetible(1.2)
def sueloh(p):
    """suelo de la hamburguesería: ajedrez de baldosas crema y rojas con su junta y algún desgaste; 1.2 x 1.2 m (se repite)"""
    x, y, z = p
    R = Relieve(x.shape, CARTB)
    w = 0.30
    a, b = np.floor(x / w) % 4, np.floor(y / w) % 4
    u, v = ((x / w) % 1 - 0.5) * w, ((y / w) % 1 - 0.5) * w
    q = np.hypot(np.maximum(np.abs(u) - 0.128, 0), np.maximum(np.abs(v) - 0.128, 0)) - 0.014
    R.h = np.where(q < 0, 0.018 + 0.014 * np.sqrt(np.clip(-q / 0.016, 0, 1)), 0.006).astype(F)
    R.m = np.where(q < 0, np.where((a + b) % 2 == 0, CARTR, CREMAT), HORMI).astype(np.int8)
    return talla(R, z, np.full(x.shape, -1.0, F))


def mesah(p):
    """mesa del local con dos bancos rojos acolchados; 1.9 x 1.15 m de alto, los bancos a los lados (x)"""
    x, y, z = p
    P = Pieza(x.shape)
    ax = np.abs(x)
    P.mas(cajar(p, (0, 0.755, 0), (0.42, 0.026, 0.52), 0.018), CARTB, 0.004)
    P.mas(np.maximum(np.maximum(ax - 0.43, np.abs(z) - 0.53), np.abs(y - 0.755) - 0.012), ACERO, 0.006)
    P.mas(cap(p, (0, 0.74, 0), (0, 0.05, 0), 0.040), ACERO, 0.02)
    P.mas(_disco(p, 0.022, 0.022, 0.24, 0.015), ACERO2, 0.02)
    # bancos: asiento y respaldo con canalones cosidos
    q = np.abs(np.mod(z, 0.17) - 0.085) / 0.085
    can = 0.014 * np.sqrt(np.clip(1 - q * q, 0, 1))
    P.mas(cajar(p, (np.where(x > 0, 0.80, -0.80), 0.44, 0), (0.22, 0.070, 0.54), 0.05) - np.where(y > 0.44, can, 0), CARTR, 0.008)
    rx = ax - 0.955 - 0.10 * np.clip(y - 0.5, 0, 1)
    d = np.sqrt(np.maximum(np.abs(rx) - 0.030, 0) ** 2 + np.maximum(np.abs(y - 0.80) - 0.30, 0) ** 2 + np.maximum(np.abs(z) - 0.50, 0) ** 2) - 0.045
    P.mas((d - np.where(rx < 0, can, 0)) * 0.9, CARTR, 0.008)
    P.mas((np.hypot(np.hypot(np.maximum(np.abs(z) - 0.50, 0), rx), y - 1.125) - 0.036) * 0.9, ACERO, 0.006)
    P.mas(cajar(p, (np.where(x > 0, 0.82, -0.82), 0.19, 0), (0.17, 0.19, 0.50), 0.02), ACERO2, 0.006)
    # servilletero y dos botes de salsa
    P.mas(cajar(p, (0.0, 0.845, -0.36), (0.075, 0.068, 0.050), 0.014), ACERO, 0.004)
    P.mas(cajar(p, (0.0, 0.860, -0.36), (0.050, 0.075, 0.030), 0.008), CARTB, 0.002)
    for s, m in ((-0.15, SALSAB), (0.15, AMAR)):
        P.mas(smin(cap(p, (s, 0.81, -0.36), (s, 0.90, -0.36), 0.036), cap(p, (s, 0.92, -0.36), (s, 0.985, -0.36), 0.017, 0.006), 0.03), m, 0.003)
    return P


def banerab(p):
    """bañera antigua con patas de león, grifo de latón y montaña de espuma con dos patitos; 1.8 x 1.2 m, larga en x"""
    x, y, z = p
    P = Pieza(x.shape)
    t = np.clip((y - 0.16) / 0.50, 0, 1)
    a, b = 0.62 + 0.20 * t ** 0.6, 0.27 + 0.13 * t ** 0.6
    q = (np.sqrt((x / a) ** 2 + (z / b) ** 2 + 1e-9) - 1) * np.minimum(a, b)
    q = np.maximum(q, 0.16 + 0.07 * (np.clip(np.abs(x) / 0.5, 0, 1) ** 2) - y)
    P.mas(np.maximum(np.maximum(q, y - 0.68), -np.maximum(q + 0.045, 0.24 - y)) * 0.8, CARTB, 0.01)
    r = (np.sqrt((x / 0.84) ** 2 + (z / 0.42) ** 2 + 1e-9) - 1) * 0.55
    P.mas((np.hypot(r, y - 0.685) - 0.034) * 0.8, CARTB, 0.02)
    P.m = np.where((P.m == CARTB) & (y < 0.52) & (y > 0.14) & (np.abs(y - 0.45) < 0.022), CARTR, P.m).astype(np.int8)
    for sx in (-1, 1):
        for sz in (-1, 1):
            P.mas(tira(p, [(sx * 0.48, 0.24, sz * 0.20), (sx * 0.56, 0.13, sz * 0.27), (sx * 0.55, 0.05, sz * 0.27)], [0.055, 0.040, 0.030], 0.03), LATON, 0.012)
            P.mas(elip(p, (sx * 0.57, 0.030, sz * 0.29), (0.062, 0.032, 0.052)), LATON, 0.02)
    # grifo
    P.mas(tira(p, [(0.90, 0.62, 0), (0.93, 0.98, 0), (0.86, 1.08, 0), (0.74, 1.06, 0), (0.71, 0.97, 0)], [0.026, 0.026, 0.026, 0.026, 0.030], 0.02), LATON, 0.01)
    for s in (-1, 1):
        P.mas(cap(p, (0.93, 0.90, 0), (0.93, 0.90, s * 0.13), 0.018), LATON, 0.01)
        P.mas(esf(p, (0.93, 0.90, s * 0.15), 0.040), CARTB, 0.006)
    # espuma: montaña más alta en los extremos, hueco en medio para el que se baña
    cs, rs = [], []
    for j in range(64):
        u, w = (azar(j, 1.0) - 0.5) * 1.42, (azar(j, 2.0) - 0.5) * 0.60
        if (u / 0.76) ** 2 + (w / 0.36) ** 2 > 1:
            continue
        cs.append((u, 0.70 + 0.16 * min(1.0, abs(u) / 0.5) * azar(j, 3.0) + 0.05 * azar(j, 4.0), w))
        rs.append(0.060 + 0.055 * azar(j, 5.0))
    for j in range(16):
        an = j / 16 * 2 * np.pi
        cs.append((0.70 * np.cos(an), 0.72, 0.32 * np.sin(an)))
        rs.append(0.070 + 0.03 * azar(j, 7.0))
    for u, w, l in ((-0.42, 0.42, 0.22), (0.10, 0.44, 0.14), (0.52, 0.38, 0.30)):
        for k in np.linspace(0, 1, 4):
            cs.append((u, 0.68 - l * k, w + 0.01))
            rs.append(0.055 - 0.015 * k)
    P.mas(motas(p, np.array(cs, F), np.array(rs, F), 0.030), BLANCO, 0.006)
    # patitos de goma
    for u, w, g in ((-0.46, 0.20, 1), (0.42, 0.24, -1)):
        P.mas(elip(p, (u, 0.90, w), (0.085, 0.056, 0.060)), AMAR, 0.004)
        P.mas(esf(p, (u + g * 0.05, 0.985, w), 0.048), AMAR, 0.02)
        P.mas(elip(p, (u + g * 0.108, 0.978, w), (0.030, 0.011, 0.024)), NARANJA, 0.003)
        P.mas(cap(p, (u - g * 0.07, 0.915, w), (u - g * 0.11, 0.95, w), 0.024, 0.008), AMAR, 0.012)
        for s in (-1, 1):
            P.mas(esf(p, (u + g * 0.078, 1.002, w + s * 0.030), 0.010), NEGRO, 0.001)
    return P


def regalob(p):
    """regalo de Navidad: caja con cintas en cruz y un lazo grande; 0.5 x 0.58 m"""
    x, y, z = p
    P = Pieza(x.shape)
    P.mas(cajar(p, (0, 0.17, 0), (0.23, 0.17, 0.23), 0.015), TEAL, 0.004)
    P.mas(cajar(p, (0, 0.345, 0), (0.25, 0.040, 0.25), 0.014), TEAL, 0.006)
    c = np.minimum(np.abs(x), np.abs(z)) - 0.036
    P.mas(np.maximum(cajar(p, (0, 0.17, 0), (0.238, 0.172, 0.238), 0.015), c), AMAR, 0.003)
    P.mas(np.maximum(cajar(p, (0, 0.345, 0), (0.258, 0.048, 0.258), 0.014), c), AMAR, 0.003)
    for s in (-1, 1):
        for q in (0, 1):
            X, Z = (x, z) if q else (z, x)
            u, v = s * X, y - 0.40
            l = np.abs(np.hypot((u - 0.105) / 1.25, (v - 0.055 - 0.35 * u) / 0.75) - 0.066) * 0.75 - 0.010
            P.mas(np.maximum(l, np.abs(Z) - 0.040 - 0.02 * np.clip(u / 0.2, 0, 1)) * 0.9, AMAR, 0.006)
    P.mas(esf(p, (0, 0.415, 0), 0.044), AMAR, 0.012)
    for j in range(26):
        s, u, v = (j % 4), (azar(j, 1.0) - 0.5) * 0.40, 0.05 + 0.24 * azar(j, 2.0)
        if abs(u) < 0.06:
            continue
        c = [(u, v, 0.23), (0.23, v, u), (u, v, -0.23), (-0.23, v, u)][s]
        P.mas(esf(p, c, 0.017), BLANCO, 0.001)
    return P


def marcadorp(p):
    """marcador de la comisaría: «ROBBERS CAUGHT», dos ventanas para las cifras y una orla de bombillas; 2.6 x 1.7 m, de cara a +z"""
    x, y, z = p
    P = Pieza(x.shape)
    ax = np.abs(x)
    P.mas(cajar(p, (0, 0.85, 0), (1.30, 0.85, 0.10), 0.05), POLIA, 0.004)
    m = np.maximum(ax - 1.22, np.abs(y - 0.85) - 0.77)
    P.mas(np.maximum(np.abs(m + 0.055) - 0.050, np.abs(z - 0.10) - 0.032) * 0.9, ORO, 0.01)
    for j in range(15):
        for yy in (0.135, 1.565):
            P.mas(esf(p, (-1.165 + j * 0.1664, yy, 0.145), 0.034), AMAR if j % 2 else BLANCO, 0.002)
    for j in range(1, 9):
        for s in (-1, 1):
            P.mas(esf(p, (s * 1.165, 0.135 + j * 0.1589, 0.145), 0.034), AMAR if j % 2 else BLANCO, 0.002)
    _letras(P, x, y, z, 'ROBBERS', 0.0, 1.335, 0.235, 0.10, 0.05, BLANCO, 0.022, ROJO, BOLD)
    _letras(P, x, y, z, 'CAUGHT', 0.0, 1.050, 0.205, 0.10, 0.05, AMAR, 0.020, ROJO, BOLD)
    for s in (-1, 1):
        q = np.maximum(np.abs(x - s * 0.335) - 0.285, np.abs(y - 0.555) - 0.325)
        P.mas(np.maximum(np.abs(q) - 0.030, np.abs(z - 0.115) - 0.040) * 0.9, ACERO, 0.008)
        P.menos(np.maximum(q + 0.026, 0.055 - z), 0.006, PANTC)
    for s in (-1, 1):
        P.mas(np.maximum(np.abs(np.hypot(x - s * 0.80, (y - 0.555)) - 0.115) - 0.026, np.abs(z - 0.115) - 0.026), LATON, 0.01)
        P.mas(cap(p, (s * 0.80, 0.62, 0.13), (s * 0.80, 0.49, 0.13), 0.020), LATON, 0.01)
    return P


def focouv(p):
    """lámpara de luz morada en su trípode, inclinada hacia abajo; 0.9 x 2.0 m, alumbra hacia +z"""
    x, y, z = p
    P = Pieza(x.shape)
    for an in (0.5, 2.6, 4.71):
        P.mas(cap(p, (0, 0.62, 0), (0.40 * np.cos(an), 0.02, 0.40 * np.sin(an)), 0.020), ACERO2, 0.01)
        P.mas(esf(p, (0.40 * np.cos(an), 0.025, 0.40 * np.sin(an)), 0.034), GOMA, 0.004)
    P.mas(cap(p, (0, 0.55, 0), (0, 1.62, 0), 0.026), ACERO, 0.01)
    P.mas(cap(p, (0, 0.62, 0), (0, 0.70, 0), 0.046), NEGRO, 0.006)
    P.mas(cap(p, (0, 1.10, 0), (0, 1.17, 0), 0.040), NEGRO, 0.006)
    c, s = np.cos(0.32), np.sin(0.32)
    v, w = (y - 1.74) * c + z * s, z * c - (y - 1.74) * s
    q = (x, v, w)
    P.mas(np.maximum(np.maximum(np.abs(np.abs(x) - 0.265) - 0.016, np.abs(z) - 0.030), np.abs(y - 1.68) - 0.10), ACERO2, 0.01)
    P.mas(cap(p, (-0.26, 1.60, 0), (0.26, 1.60, 0), 0.022), ACERO2, 0.01)
    P.mas(cajar(q, (0, 0, -0.02), (0.235, 0.165, 0.105), 0.035), NEGRO, 0.004)
    P.mas(np.maximum(cajar(q, (0, 0, 0.10), (0.275, 0.205, 0.055), 0.02), -cajar(q, (0, 0, 0.15), (0.225, 0.155, 0.075), 0.02)), NOCHE, 0.006)
    P.mas(cajar(q, (0, 0, 0.085), (0.222, 0.152, 0.014), 0.008), VENTL, 0.002)
    for j in range(4):
        P.mas(cap(q, (-0.16 + 0.107 * j, -0.12, 0.10), (-0.16 + 0.107 * j, 0.12, 0.10), 0.017), ROSA, 0.002)
    for j in range(6):
        P.mas(cajar(q, (-0.17 + 0.068 * j, 0, -0.13), (0.012, 0.13, 0.024), 0.008), GRISM, 0.003)
    return P


FIG = {'hamburg': hamburg, 'patatas': patatas, 'refresco': refresco, 'cajareg': cajareg, 'cajonreg': cajonreg, 'pinzab': pinzab, 'rociador': rociador, 'cartelmarca': cartelmarca, 'mostradorh': mostradorh,
       'menuh': menuh, 'azulejoh': azulejoh, 'cocinah': cocinah, 'puertah': puertah, 'hojah': hojah, 'casacubo': casacubo, 'bicih': bicih, 'policianl': policianl, 'fachadah': fachadah,
       'sueloh': sueloh, 'mesah': mesah, 'banerab': banerab, 'regalob': regalob, 'marcadorp': marcadorp, 'focouv': focouv}
# (malla) esc = paso de la rejilla al esculpir; cajas = trozos con su paso de textura y sus triángulos
PARTES = {
    'hamburg': {'esc': 0.85, 'cajas': [((-0.60, -0.03, -0.60), (0.60, 0.88, 0.60), 0.80, 60000)]},
    'patatas': {'esc': 0.45, 'cajas': [((-0.30, -0.01, -0.17), (0.32, 0.82, 0.20), 0.45, 26000)]},
    'refresco': {'esc': 0.50, 'cajas': [((-0.26, -0.01, -0.26), (0.26, 0.90, 0.26), 0.50, 18000)]},
    'cajareg': {'esc': 0.50, 'cajas': [((-0.36, -0.01, -0.29), (0.36, 0.68, 0.27), 0.48, 34000)]},
    'cajonreg': {'esc': 0.42, 'cajas': [((-0.31, -0.02, -0.24), (0.31, 0.13, 0.27), 0.42, 26000)]},
    'pinzab': {'esc': 0.32, 'cajas': [((-0.26, -0.02, -0.24), (0.22, 0.27, 0.14), 0.30, 40000)]},
    'rociador': {'esc': 0.50, 'cajas': [((-0.38, -0.31, -0.18), (0.38, 0.27, 0.22), 0.42, 36000)]},
    'cartelmarca': {'esc': 0.75, 'cajas': [((-0.54, -0.02, -0.06), (0.54, 1.39, 0.14), 0.60, 40000)]},
    'mostradorh': {'esc': 1.7, 'cajas': [((-1.55, -0.01, -0.42), (1.55, 1.08, 0.42), 1.5, 30000)]},
    'menuh': {'esc': 1.6, 'cajas': [((-1.72, -0.03, -0.05), (1.72, 1.09, 0.24), 1.3, 30000)]},
    'azulejoh': {'esc': 1.6, 'cajas': [((0, 0, -0.03), (1.2, 3.6, 0.10), 2.0, 6000)]},
    'cocinah': {'esc': 1.8, 'cajas': [((-1.53, -0.01, -0.42), (1.53, 2.54, 0.56), 1.7, 60000)]},
    'puertah': {'esc': 1.5, 'cajas': [((-1.0, 0.0, -0.16), (1.0, 2.66, 0.16), 1.6, 20000)]},
    'hojah': {'esc': 1.1, 'cajas': [((-0.05, 0.0, -0.13), (0.80, 2.42, 0.13), 1.2, 14000)]},
    'casacubo': {'esc': 3.6, 'cajas': [((-2.75, -0.02, -2.85), (2.75, 7.25, 2.85), 4.0, 26000)]},
    'bicih': {'esc': 1.0, 'cajas': [((-1.0, -0.01, -0.33), (1.0, 1.50, 0.33), 1.1, 60000)]},
    'policianl': {'esc': 1.9, 'cajas': [((-2.10, -0.01, -0.92), (2.10, 1.72, 0.92), 1.9, 80000)]},
    'sueloh': {'esc': 1.6, 'cajas': [((0, 0, -0.03), (1.2, 1.2, 0.06), 2.0, 3000)]},
    'mesah': {'esc': 1.2, 'cajas': [((-1.10, -0.01, -0.60), (1.10, 1.20, 0.60), 1.2, 50000)]},
    'banerab': {'esc': 1.0, 'cajas': [((-0.94, -0.01, -0.52), (1.00, 1.14, 0.56), 1.0, 70000)]},
    'regalob': {'esc': 0.6, 'cajas': [((-0.29, -0.01, -0.29), (0.29, 0.58, 0.29), 0.6, 20000)]},
    'marcadorp': {'esc': 1.4, 'cajas': [((-1.34, -0.03, -0.14), (1.34, 1.73, 0.20), 1.2, 50000)]},
    'focouv': {'esc': 1.0, 'cajas': [((-0.48, -0.02, -0.48), (0.48, 2.02, 0.48), 1.0, 30000)]},
    'fachadah': {'esc': 3.0, 'cajas': [((-3.35, 0.0, -0.82), (3.35, 5.85, 1.05), 3.4, 110000)]},
}
TEXTURA = {'hamburg': 1000, 'patatas': 1100, 'refresco': 1000, 'cajareg': 1300, 'cajonreg': 1300, 'pinzab': 2200, 'rociador': 1400, 'cartelmarca': 1100, 'mostradorh': 480, 'menuh': 520, 'cocinah': 480,
           'puertah': 480, 'hojah': 560, 'casacubo': 200, 'bicih': 620, 'policianl': 420, 'fachadah': 260, 'mesah': 520, 'banerab': 620, 'regalob': 900, 'marcadorp': 620, 'focouv': 640}
# tallas que se hornean en una imagen (esculpir.py <figura> --hornear): caja y paso
PLANAS = {'azulejoh': (((0, 0, -0.03), (1.2, 3.6, 0.10)), 0.0036), 'sueloh': (((0, 0, -0.03), (1.2, 1.2, 0.06)), 0.0030)}
