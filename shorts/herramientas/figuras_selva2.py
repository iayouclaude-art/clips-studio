# Más esculturas del vídeo del árbol de la selva: helicóptero, sensor, teléfono rojo, mesa de guerra, maletín y chancla,
# caja de adornos, canoa, fachada del pueblo, agencia de publicidad…
import numpy as np

from barro import F, Pieza, cajar, cap, elip, esf, perfil, poli2, segm2, smax, smin, ss, tira
from figuras_selva import COLOR as CS
from figuras_selva import FAM, FRO, HJ, HJ2, HJ3, HJ4, HONGO, MUSGO, TALLO, TIE, azar, corazon, en_caja, hoja, curva, ruido3
from figuras_tubo import AMAR, AZUL, BLANCO, BRONCE, CELESTE, CREMA, CREMA2, GOMA, HORM, HORM2, JUNTA, LUZ, METAL, MORADO, NARANJA, NEGRO, NOCHE, ORO, PIZARRA, ROBLE, ROBLE2, ROJO, ROSA, VERDE, VERDECL, VIDRIO, YESO, YESO2
from figuras_tubo import rect, talla, texto
from figuras_wei import Relieve

(OLV, OLV2, OLV3, KAKI, RUBI, ESPUMA, TEJA, TEJA2, TEJA3, TURQ, PINO, PINO2, AGUAM, PAPEL, CUERDA, FUCSIA, MENTA, SOMBRA) = range(80, 98)
COLOR = {
    **CS,
    OLV: ('#10180f', '#2c3a22', '#4e6236', '#a0b278'), OLV2: ('#18200f', '#3e4a26', '#6a7a40', '#bccb8c'), OLV3: ('#0c1210', '#1e2a22', '#364638', '#7c907a'),
    KAKI: ('#3a2f1a', '#7a6a42', '#b2a06a', '#e8dcae'), RUBI: ('#3c0408', '#a00c14', '#f4241c', '#ffb49a'), ESPUMA: ('#0e0f16', '#20222e', '#363a4a', '#5e6478'),
    TEJA: ('#4c1a10', '#983c20', '#d0683a', '#f8ac78'), TEJA2: ('#46180f', '#86341e', '#ba5630', '#ec9864'), TEJA3: ('#521f12', '#a84a28', '#e07c48', '#ffc08c'),
    TURQ: ('#083c44', '#12808a', '#22c0c0', '#b0f6ec'), PINO: ('#4a2e18', '#94663a', '#cc9c60', '#f6d8a0'), PINO2: ('#422814', '#84562e', '#b88650', '#e8c68c'),
    AGUAM: ('#0e3a5c', '#1c6c98', '#3cA4c8', '#b4ecf6'), PAPEL: ('#a08c68', '#e0cfa8', '#fbf3dc', '#ffffff'), CUERDA: ('#4a3418', '#94743c', '#cca864', '#f4deaa'),
    FUCSIA: ('#5c0838', '#c0186c', '#fc3c98', '#ffb4d8'), MENTA: ('#1c5a50', '#48a890', '#8ce4c4', '#e4fff4'), SOMBRA: ('#0a0c14', '#121520', '#1c2030', '#2c3246'),
}


def redonda(p, c, h, r):
    """caja con todas las aristas redondeadas"""
    q = [np.maximum(np.abs(p[i] - c[i]) - h[i] + r, 0) for i in range(3)]
    dentro = np.maximum(np.maximum(np.abs(p[0] - c[0]) - h[0], np.abs(p[1] - c[1]) - h[1]), np.abs(p[2] - c[2]) - h[2])
    return np.where(dentro < -r, dentro, np.sqrt(q[0] ** 2 + q[1] ** 2 + q[2] ** 2) - r)


def veta(u, v, k=1.0):
    return 0.0035 * np.sin(v * 46 * k + 2.4 * np.sin(u * 2.9) + 1.3 * np.sin(u * 6.7 + v * 3))


# ---------------------------------------------------------------- el helicóptero (morro hacia +z), 13 m de punta a cola
def helico(p):
    x, y, z = p
    P = Pieza(x.shape)
    ax = np.abs(x)
    q = (ax, y, z)
    # fuselaje: cabina, morro, cubierta de motores y cola
    d = redonda(p, (0, 1.72, 0.45), (1.14, 0.88, 2.45), 0.42)
    d = smin(d, elip(p, (0, 1.52, 2.95), (0.98, 0.70, 1.50)), 0.30)
    d = smin(d, elip(p, (0, 2.05, 2.35), (0.98, 0.80, 0.95)), 0.25)
    d = smin(d, redonda(p, (0, 2.78, -0.35), (0.80, 0.34, 1.75), 0.26), 0.14)
    d = smin(d, cap(p, (0, 2.0, -1.7), (0, 2.42, -7.7), 0.72, 0.23), 0.30)
    # la puerta de carga abierta a los dos lados
    hueco = redonda(q, (1.0, 1.80, 0.05), (0.62, 0.66, 1.05), 0.12)
    e = smax(d, -hueco, 0.03)
    P.mas(e, OLV)
    P.m = np.where((P.m == OLV) & (hueco < 0.035) & (ax < 0.98), SOMBRA, P.m).astype(np.int8)
    P.mas(np.maximum(np.abs(hueco) - 0.035, np.abs(d) - 0.035), OLV2, 0.008)
    # manchas de camuflaje muy suaves
    n = ruido3(p, 1.15, 0.6)
    P.m = np.where((P.m == OLV) & (n > 0.30), OLV2, np.where((P.m == OLV) & (n < -0.42), OLV3, P.m)).astype(np.int8)
    # cristales de la cabina con sus marcos
    cr = np.maximum(np.maximum(1.80 - y + 0.10 * (z - 2.4), y - 2.62), np.maximum(1.95 - z, z - 4.3))
    marco = np.minimum(np.minimum(np.abs(x) - 0.045, np.abs(ax - 0.80 + 0.10 * (y - 2)) - 0.04), np.abs(z - 2.22 - 0.05 * y) - 0.05)
    P.m = np.where((np.abs(d) < 0.05) & (cr < 0) & (marco > 0), VIDRIO, P.m).astype(np.int8)
    P.mas(np.maximum(np.maximum(np.minimum(np.abs(cr), np.maximum(marco, cr)) - 0.012, cr - 0.03), np.abs(d) - 0.028), OLV3, 0.004)
    v2 = np.maximum(rect(z, y, 1.42, 2.0, 0.55, 0.52, 0.10), 0.9 - ax)
    P.m = np.where((np.abs(d) < 0.05) & (v2 < 0), VIDRIO, P.m).astype(np.int8)
    P.mas(np.maximum(np.abs(v2) - 0.024, np.abs(d) - 0.028), OLV3, 0.004)
    # juntas de chapa y remaches
    for zz in (-1.35, -2.6, -4.1, -5.6):
        P.menos(np.maximum(np.abs(z - zz) - 0.012, np.abs(d) - 0.02), 0.006)
    # motores a los lados del mástil
    m = cap(q, (0.80, 2.80, 0.55), (0.88, 2.80, -1.55), 0.33, 0.30)
    P.mas(m, OLV2, 0.08)
    P.mas(np.maximum(np.abs(np.hypot(ax - 0.80, y - 2.80) - 0.25) - 0.05, np.abs(z - 0.86) - 0.10), OLV3, 0.02)
    P.menos(np.maximum(np.hypot(ax - 0.80, y - 2.80) - 0.20, 0.55 - z), 0.02, NEGRO)
    P.mas(np.maximum(np.abs(np.hypot(ax - 0.92, y - 2.82) - 0.22) - 0.04, np.abs(z + 1.92) - 0.24), PIZARRA, 0.02)
    P.menos(np.maximum(np.hypot(ax - 0.92, y - 2.82) - 0.18, z + 1.75), 0.01, NEGRO)
    # mástil y cabeza del rotor (las palas van aparte)
    P.mas(np.maximum(np.hypot(x, z - 0.25) - perfil(y, [2.9, 3.1, 3.35, 3.7], [0.42, 0.26, 0.15, 0.13]), np.abs(y - 3.3) - 0.42), OLV3, 0.03)
    P.mas(np.maximum(np.hypot(x, z - 0.25) - 0.34, np.abs(y - 3.72) - 0.08), PIZARRA, 0.02)
    # deriva, estabilizador y rotor de cola
    der = poli2(z, y, [(-6.7, 2.45), (-7.75, 4.35), (-8.45, 4.35), (-8.05, 2.2), (-7.4, 2.1)])
    P.mas(smax(der, ax - 0.085, 0.05), OLV, 0.10)
    P.mas(redonda(p, (0, 2.32, -7.95), (1.75, 0.055, 0.40), 0.05), OLV2, 0.04)
    P.mas(cap(p, (0.05, 4.1, -8.1), (0.30, 4.1, -8.1), 0.10), PIZARRA, 0.03)
    # tren: patas y ruedas
    P.mas(tira(q, [(0.95, 1.30, 2.05), (1.28, 0.95, 1.95), (1.30, 0.42, 1.85)], [0.13, 0.10, 0.08], 0.04), OLV3, 0.05)
    P.mas(tira(q, [(1.05, 1.05, 0.95), (1.28, 0.72, 1.90)], [0.06, 0.06]), OLV3, 0.03)
    for (cx, cy, cz, r, w, sy) in ((1.38, 0.38, 1.85, 0.36, 0.13, q), (0.0, 0.42, -6.3, 0.25, 0.09, p)):
        rr = np.hypot(y - cy, z - cz)
        P.mas(np.hypot(np.maximum(np.abs(rr - r * 0.62) - r * 0.2, 0), np.maximum(np.abs(sy[0] - cx) - w * 0.55, 0)) - r * 0.18, GOMA)
        P.mas(np.maximum(rr - r * 0.50, np.abs(sy[0] - cx) - w * 0.95), PIZARRA, 0.01)
    P.mas(tira(p, [(0, 2.1, -6.0), (0, 0.42, -6.3)], [0.10, 0.06]), OLV3, 0.05)
    # suelo y banco de la bodega, asa y escalón
    P.mas(cajar(p, (0, 1.16, 0.05), (1.10, 0.05, 1.0), 0.02), PIZARRA, 0.01)
    P.mas(cajar(p, (0, 1.42, 0.05), (0.30, 0.22, 0.9), 0.05), ROJO, 0.02)
    P.mas(tira(q, [(1.16, 1.05, 0.95), (1.34, 0.86, 0.90), (1.34, 0.86, -0.70), (1.16, 1.05, -0.75)], [0.035] * 4), PIZARRA, 0.01)
    # brazo de la grúa de las cuerdas, encima de la puerta
    P.mas(cap(q, (0.95, 2.62, 0.15), (1.55, 2.66, 0.15), 0.055), METAL, 0.03)
    P.mas(esf(q, (1.55, 2.66, 0.15), 0.085), METAL, 0.01)
    # nariz roja (es Navidad) y luces
    P.mas(esf(p, (0, 1.50, 4.50), 0.24), RUBI, 0.004)
    P.mas(esf(q, (1.08, 1.10, 2.35), 0.075), LUZ, 0.01)
    return P


def aspas(p):
    """las cuatro palas del rotor grande, 12 m de punta a punta"""
    x, y, z = p
    P = Pieza(x.shape)
    P.mas(np.maximum(np.hypot(x, z) - 0.30, np.abs(y) - 0.07), PIZARRA)
    for a in (0, np.pi / 2):
        u, v = x * np.cos(a) + z * np.sin(a), -x * np.sin(a) + z * np.cos(a)
        cae = -0.0045 * u * u + 0.10
        P.mas(np.maximum(np.maximum(np.abs(v) - 0.215, np.abs(y - cae + 0.10 * v * np.sign(u)) - 0.032), np.abs(u) - 6.0) * 0.9, OLV3, 0.02)
        P.m = np.where((np.abs(u) > 5.45) & (np.abs(v) < 0.24) & (np.abs(u) < 5.8), AMAR, P.m).astype(np.int8)
        P.mas(cap((u, y, v), (-0.9, 0.03, 0), (0.9, 0.03, 0), 0.085), METAL, 0.03)
    return P


# ---------------------------------------------------------------- el sensor de movimiento (pieza protagonista)
def sensor(p):
    x, y, z = p
    P = Pieza(x.shape)
    P.mas(redonda(p, (0, 0, 0), (0.235, 0.30, 0.095), 0.045), OLV2)
    n = np.sin(x * 17 + 2 * np.sin(y * 11)) + np.sin(y * 15 + 2 * np.sin(x * 9 + 1))
    P.m = np.where(n > 0.7, OLV, np.where(n < -0.9, KAKI, P.m)).astype(np.int8)
    P.menos(np.maximum(np.abs(rect(x, y, 0, 0, 0.42, 0.55, 0.05)) - 0.006, 0.075 - z), 0.004)
    # ojo: aro de goma, aro de metal y lente de panal
    r = np.hypot(x, y - 0.075)
    P.mas(np.maximum(np.abs(r - 0.150) - 0.022, np.abs(z - 0.105) - 0.030), GOMA, 0.008)
    P.mas(np.hypot(r - 0.128, z - 0.128) - 0.013, METAL, 0.003)
    len_ = elip(p, (0, 0.075, 0.095), (0.122, 0.122, 0.085))
    h = 0.044
    a1, a2, a3 = x / h, x * 0.5 / h + (y - 0.075) * 0.866 / h, -x * 0.5 / h + (y - 0.075) * 0.866 / h
    cel = np.minimum(np.minimum(np.abs(np.sin(a1 * np.pi)), np.abs(np.sin(a2 * np.pi))), np.abs(np.sin(a3 * np.pi)))
    P.mas(np.maximum(len_ - 0.004 * ss(0.05, 0.4, cel), 0.095 - z), RUBI)
    # visera, luz verde, rejilla, tornillos y placa con el nombre
    P.mas(np.maximum(np.maximum(np.abs(r - 0.172) - 0.010, 0.10 - y), np.abs(z - 0.135) - 0.075), OLV3, 0.006)
    P.mas(esf(p, (0.165, -0.115, 0.095), 0.022), VERDECL)
    P.mas(np.hypot(np.hypot(x - 0.165, y + 0.115) - 0.025, z - 0.097) - 0.007, METAL, 0.002)
    P.mas(np.maximum(rect(x, y, -0.02, -0.195, 0.34, 0.095, 0.01), np.abs(z - 0.098) - 0.007), CREMA, 0.002)
    P.mas(np.maximum(texto(x, y, 'MOTION SENSOR', -0.02, -0.195, 0.031), np.abs(z - 0.105) - 0.005), NEGRO)
    for (cx, cy) in ((-0.195, 0.255), (0.195, 0.255), (-0.195, -0.262), (0.195, -0.262)):
        P.mas(elip(p, (cx, cy, 0.092), (0.018, 0.018, 0.011)), METAL, 0.002)
        P.menos(np.maximum(np.abs((x - cx) + (y - cy)) * 0.7 - 0.003, np.maximum(np.hypot(x - cx, y - cy) - 0.016, 0.097 - z)), 0.001, NEGRO)
    for k in range(4):
        P.menos(np.maximum(rect(x, y, -0.13, -0.095 - 0.017 * k, 0.09, 0.007, 0.003), 0.08 - z), 0.002, NEGRO)
    # antena, correas y cable de colores
    P.mas(tira(p, [(-0.17, 0.28, 0.0), (-0.17, 0.40, 0.0), (-0.21, 0.66, 0.01)], [0.020, 0.012, 0.007]), GOMA, 0.01)
    P.mas(esf(p, (-0.21, 0.665, 0.01), 0.018), RUBI)
    for yy in (0.17, -0.14):
        P.mas(cajar(p, (0, yy, -0.055), (0.62, 0.030, 0.012), 0.008), KAKI)
        P.mas(np.maximum(np.abs(rect(np.abs(x), y, 0.31, yy, 0.085, 0.085, 0.01)) - 0.010, np.abs(z + 0.045) - 0.016), METAL, 0.003)
    for k, m in enumerate((ROJO, AMAR, AZUL)):
        P.mas(tira(p, [(0.05 + 0.05 * k, -0.29, 0.02), (0.06 + 0.06 * k, -0.40 - 0.02 * k, 0.05), (0.13 + 0.09 * k, -0.50, 0.02), (0.18 + 0.12 * k, -0.72, -0.02)], [0.014] * 4, 0.01), m, 0.004)
    return P


# ---------------------------------------------------------------- el teléfono rojo del general
def telrojo(p):
    x, y, z = p
    P = Pieza(x.shape)
    ax = np.abs(x)
    h = perfil(z, [-0.16, -0.10, 0.04, 0.17, 0.19], [0.165, 0.175, 0.125, 0.045, 0.03])
    an = perfil(z, [-0.17, 0.0, 0.18], [0.125, 0.150, 0.165])
    d = smax(smax(ax - an, y - h, 0.035), np.maximum(-y, np.abs(z - 0.01) - 0.185), 0.03)
    P.mas(d, ROJO)
    P.mas(np.maximum(d - 0.012, y - 0.018), NEGRO, 0.004)
    # disco: plano inclinado
    c, s = np.cos(0.68), np.sin(0.68)
    yy, zz = y - 0.105, z - 0.085
    v, w = yy * c - zz * s, yy * s + zz * c
    r, a = np.hypot(x, v), np.arctan2(v, x)
    P.mas(np.maximum(r - 0.092, np.abs(w - 0.006) - 0.020), CREMA, 0.006)
    P.mas(np.hypot(r - 0.092, w - 0.022) - 0.008, METAL, 0.002)
    P.mas(np.maximum(r - 0.086, np.abs(w - 0.030) - 0.008), METAL, 0.003)
    for k in range(10):
        b = 0.55 + k * 0.52
        P.menos(np.maximum(np.hypot(x - 0.060 * np.cos(b), v - 0.060 * np.sin(b)) - 0.0145, 0.024 - w), 0.002, CREMA)
        P.mas(np.maximum(texto(x, v, str((k + 1) % 10), 0.060 * np.cos(b), 0.060 * np.sin(b), 0.013), np.abs(w - 0.026) - 0.003), NEGRO)
    P.mas(np.maximum(r - 0.030, np.abs(w - 0.036) - 0.008), ROJO, 0.004)
    P.mas(tira((x, v, w), [(0.055, -0.066, 0.036), (0.070, -0.082, 0.046)], [0.007, 0.005]), METAL, 0.002)
    # horquilla
    P.mas(cajar(p, (0, 0.178, -0.085), (0.078, 0.022, 0.050), 0.015), ROJO, 0.015)
    for s2 in (-1, 1):
        P.mas(tira(p, [(s2 * 0.082, 0.17, -0.125), (s2 * 0.094, 0.225, -0.128), (s2 * 0.082, 0.235, -0.128)], [0.016, 0.013, 0.010], 0.01), METAL, 0.006)
        P.mas(tira(p, [(s2 * 0.082, 0.17, -0.045), (s2 * 0.094, 0.225, -0.040), (s2 * 0.082, 0.235, -0.040)], [0.016, 0.013, 0.010], 0.01), METAL, 0.006)
    # luz de alarma encima del cuerpo, a un lado
    P.mas(np.maximum(np.hypot(ax - 0.118, z + 0.085) - 0.022, np.abs(y - 0.175) - 0.012), METAL, 0.004)
    return P


def auricular(p):
    """el auricular suelto, a lo largo de x"""
    x, y, z = p
    P = Pieza(x.shape)
    ax = np.abs(x)
    P.mas(tira((ax, y, z), [(0, 0.052, 0), (0.07, 0.045, 0), (0.125, 0.012, 0)], [0.026, 0.026, 0.030], 0.02), ROJO)
    P.mas(np.maximum(np.hypot(ax - 0.130, z) - perfil(y, [-0.045, -0.02, 0.02, 0.035], [0.050, 0.052, 0.040, 0.020]), np.abs(y + 0.005) - 0.040), ROJO, 0.012)
    P.mas(np.maximum(np.hypot(ax - 0.130, z) - 0.040, np.abs(y + 0.044) - 0.005), NEGRO, 0.003)
    P.mas(np.hypot(np.hypot(ax - 0.130, z) - 0.050, y + 0.030) - 0.006, METAL, 0.002)
    return P


# ---------------------------------------------------------------- la sala del general
def mesaguerra(p):
    """mesa con la selva en miniatura: 3.0 x 1.7, tablero a 0.92"""
    x, y, z = p
    P = Pieza(x.shape)
    ax, az = np.abs(x), np.abs(z)
    b = np.maximum(ax - 1.5, az - 0.85)
    P.mas(np.maximum(b, np.abs(y - 0.80) - 0.10) + veta(x, z), ROBLE2)
    P.mas(smax(np.maximum(b, -(b + 0.11)), np.abs(y - 0.95) - 0.075, 0.012) + veta(x, z), ROBLE, 0.006)
    P.mas(np.maximum(np.abs(b + 0.055) - 0.008, np.abs(y - 1.027) - 0.006), ORO, 0.002)
    for (cx, cz) in ((1.33, 0.68),):
        P.mas(cajar((ax, y, az), (cx, 0.36, cz), (0.085, 0.37, 0.085), 0.02) + veta(y, x), ROBLE)
        P.mas(cajar((ax, y, az), (cx, 0.05, cz), (0.11, 0.05, 0.11), 0.02), ROBLE2, 0.006)
    P.mas(cajar((ax, y, az), (0, 0.22, 0.68), (1.3, 0.035, 0.03), 0.01), ROBLE2, 0.006)
    # relieve: lomas, río que serpentea
    dentro = b + 0.11
    rio = np.abs(z - 0.28 * np.sin(x * 2.3 + 0.5) - 0.10 * np.sin(x * 5.1)) - 0.075 - 0.02 * np.sin(x * 3)
    h = 0.055 + 0.075 * (1 + np.sin(x * 2.7 + 1.1) * np.cos(z * 3.6)) * ss(0.02, 0.38, rio) + 0.012 * np.sin(x * 13) * np.sin(z * 14)
    P.mas(np.maximum(np.maximum((y - 0.90 - h) * 0.7, dentro), 0.86 - y), HJ2)
    P.m = np.where((P.m == HJ2) & (rio < 0.03), CREMA2, np.where((P.m == HJ2) & (np.sin(x * 9 + 2 * np.sin(z * 7)) > 0.5), HJ4, P.m)).astype(np.int8)
    P.mas(np.maximum(np.maximum(np.maximum((y - 0.945 - 0.004 * np.sin(x * 30 + z * 8)) * 0.8, rio), dentro), 0.87 - y), AGUAM)
    # arbolitos, casita, banderines rojos con interrogante, dos helicópteros de juguete
    r = np.random.default_rng(3)
    k = 0
    while k < 58:
        cx, cz = r.uniform(-1.3, 1.3), r.uniform(-0.66, 0.66)
        q = abs(cz - 0.28 * np.sin(cx * 2.3 + 0.5) - 0.10 * np.sin(cx * 5.1))
        if q < 0.17:
            continue
        hh = 0.955 + 0.075 * (1 + np.sin(cx * 2.7 + 1.1) * np.cos(cz * 3.6))
        s = r.uniform(0.045, 0.075)

        def f(t, cx=cx, cz=cz, hh=hh, s=s, m=(HJ, HJ3, HJ)[k % 3]):
            tr = np.maximum(np.hypot(t[0] - cx, t[2] - cz) - 0.010, np.abs(t[1] - hh - 0.02) - 0.05)
            co = esf(t, (cx, hh + 0.055 + s * 0.6, cz), s) + 0.010 * np.sin(t[0] * 90) * np.sin(t[1] * 95) * np.sin(t[2] * 88)
            return np.minimum(tr, co), np.where(co < tr, m, ROBLE2)
        en_caja(P, p, (cx - 0.12, hh - 0.06, cz - 0.12), (cx + 0.12, hh + 0.26, cz + 0.12), f)
        k += 1
    for (cx, cz) in ((-0.95, 0.42), (0.15, -0.45), (1.02, 0.48), (-0.35, -0.10), (0.75, -0.30)):
        hh = 0.955 + 0.075 * (1 + np.sin(cx * 2.7 + 1.1) * np.cos(cz * 3.6))
        P.mas(cap(p, (cx, hh - 0.03, cz), (cx, hh + 0.27, cz), 0.007), METAL)
        P.mas(np.maximum(poli2(x, y, [(cx, hh + 0.27), (cx + 0.145, hh + 0.215), (cx, hh + 0.16)]), np.abs(z - cz - 0.012 * np.sin((x - cx) * 40)) - 0.007), ROJO, 0.002)
    for (cx, cz, a) in ((-0.62, 0.52, 0.5), (0.45, 0.40, 0.9)):
        u, v = (x - cx) * np.cos(a) + (z - cz) * np.sin(a), -(x - cx) * np.sin(a) + (z - cz) * np.cos(a)
        P.mas(elip((u, y, v), (0, 1.20, 0), (0.085, 0.042, 0.042)), OLV2)
        P.mas(cap((u, y, v), (-0.06, 1.205, 0), (-0.19, 1.215, 0), 0.016, 0.009), OLV2, 0.01)
        P.mas(np.maximum(np.minimum(np.abs(u - v), np.abs(u + v)) * 0.7 - 0.010, np.maximum(np.hypot(u, v) - 0.14, np.abs(y - 1.255) - 0.006)), NEGRO)
        P.mas(cap((u, y, v), (0, 1.05, 0), (0, 1.25, 0), 0.007), METAL)
    return P


def atril(p):
    """caballete de madera con su tablero: el papel (1.10 x 0.86, centro a y 1.42) lo pone la escena"""
    x, y, z = p
    P = Pieza(x.shape)
    ax = np.abs(x)
    q = (ax, y, z)
    P.mas(cap(q, (0.16, 2.12, -0.05), (0.50, 0.0, 0.26), 0.034) + veta(y, x), ROBLE)
    P.mas(cap(p, (0, 2.10, -0.08), (0, 0.0, -0.62), 0.032), ROBLE2)
    P.mas(cajar(p, (0, 0.62, 0.16), (0.42, 0.026, 0.018), 0.008), ROBLE2, 0.004)
    zz = z - 0.105 + 0.125 * (y - 1.42)  # el tablero va recostado
    P.mas(np.maximum(rect(x, y, 0, 1.42, 1.24, 1.02, 0.02), np.abs(zz) - 0.022) + veta(x, y), ROBLE2, 0.004)
    P.mas(np.maximum(np.abs(rect(x, y, 0, 1.42, 1.22, 1.00, 0.02)) - 0.028, np.abs(zz - 0.016) - 0.026), ROBLE, 0.006)
    P.mas(cajar((x, y, zz), (0, 0.895, 0.055), (0.64, 0.024, 0.055), 0.012), ROBLE, 0.006)
    for s in (-0.38, 0.0, 0.38):  # pinzas
        P.mas(cajar((x, y, zz), (s, 1.925, 0.022), (0.055, 0.030, 0.026), 0.010), METAL, 0.004)
        P.mas(np.hypot(np.hypot(x - s, y - 1.955) - 0.022, zz - 0.02) - 0.007, METAL, 0.002)
    for k, m in enumerate((ROJO, AZUL, NEGRO)):  # rotuladores en la repisa
        P.mas(cap((x, y, zz), (0.22 + 0.13 * k, 0.935, 0.07), (0.32 + 0.13 * k, 0.935, 0.07), 0.013), m)
    P.mas(esf(p, (0, 2.14, -0.05), 0.045), BRONCE, 0.01)
    return P


def muroguerra(p):
    """pared de la sala de mando: chapa verde con nervios, tubos y remaches (2.4 x 3.6 m, se repite)"""
    x, y, z = p
    R = Relieve(x.shape, OLV2)
    R.h = (0.010 + 0.0016 * np.sin(x * 2 * np.pi / 2.4 * 7 + 2 * np.sin(y * 5)) * np.sin(y * 17)).astype(F)
    R.capa(np.abs(y - 0.55) - 0.55, 0.030, OLV, 0.01)
    for k in range(4):  # zócalo de planchas
        q = rect(x, y, 0.3 + 0.6 * k, 0.56, 0.52, 0.90, 0.03)
        R.capa(q, 0.050, OLV, 0.02)
        R.capa(np.abs(rect(x, y, 0.3 + 0.6 * k, 0.56, 0.36, 0.70, 0.03)) - 0.010, 0.062, OLV2, 0.01)
        for sx in (-0.22, 0.22):
            for sy in (0.17, 0.56, 0.95):
                R.capa(np.hypot(x - 0.3 - 0.6 * k - sx, y - sy) - 0.016, 0.066, METAL, 0.014)
    R.capa(np.abs(y - 1.13) - 0.045, 0.085, PIZARRA, 0.03)
    # franja de aviso, amarilla y negra
    R.capa(np.abs(y - 1.27) - 0.055, 0.045, AMAR, 0.008)
    R.capa(np.maximum(np.abs(y - 1.27) - 0.055, np.abs(((x + y) / 0.2) % 1 - 0.5) * 0.14 - 0.035), 0.046, NEGRO, 0.004)
    # nervios y tubos
    R.capa(np.abs(x - 0.12) - 0.09, 0.13, OLV, 0.04)
    R.capa(np.abs(np.abs(x - 0.12) - 0.075) - 0.010, 0.14, OLV3, 0.01)
    for k in range(9):
        for s in (-0.045, 0.045):
            R.capa(np.hypot(x - 0.12 - s, y - 1.5 - 0.23 * k) - 0.014, 0.15, METAL, 0.012)
    for yy, r, m in ((2.98, 0.055, METAL), (3.12, 0.040, ROJO), (3.23, 0.035, AMAR)):
        q = np.abs(y - yy)
        R.capa(q - r, 0.10 + r, m, r)
        R.capa(np.maximum(q - r - 0.018, np.abs(((x + 0.3) % 1.2) - 0.6) - 0.05), 0.12 + r, PIZARRA, 0.02)
    R.capa(3.36 - y, 0.12, OLV3, 0.03)
    return talla(R, z, rect(x, y, 1.2, 1.8, 2.4, 3.6))


def mapamural(p):
    """mapa grande de la selva con chinchetas, hilos y notas: 3.4 x 2.2 m"""
    x, y, z = p
    R = Relieve(x.shape, CREMA2)
    b = rect(x, y, 1.7, 1.1, 3.4, 2.2, 0.02)
    # curvas de nivel
    h = np.sin(x * 1.9 + 0.8) * np.cos(y * 2.3 - 0.4) + 0.55 * np.sin(x * 4.1 + y * 1.7) + 0.35 * np.cos(y * 5.2 - x * 1.3)
    c = h * 3.2
    n = np.floor(c)
    R.h = (0.010 + 0.0045 * (n + 6)).astype(F)
    R.m = np.where(n < -2, HJ3, np.where(n < 0, HJ, np.where(n < 2, HJ2, np.where(n < 4, HJ4, CREMA2)))).astype(np.int8)
    f = c - n
    R.m = np.where((f < 0.07) & (n > -4), TALLO, R.m).astype(np.int8)
    rio = np.abs(y - 1.05 - 0.34 * np.sin(x * 1.7 + 0.4) - 0.12 * np.sin(x * 4.7)) - 0.045
    rio = np.minimum(rio, np.maximum(np.abs(x - 2.1 - 0.22 * np.sin(y * 3.1) - 0.08 * np.sin(y * 7)) - 0.030, y - 1.05))
    R.m = np.where(rio < 0.012, CREMA, R.m).astype(np.int8)
    R.m = np.where(rio < 0, AGUAM, R.m).astype(np.int8)
    R.h = np.where(rio < 0, 0.008, R.h).astype(F)
    for k in range(1, 6):  # cuadrícula y dobleces
        R.h = np.where(np.abs(x - 0.567 * k) < 0.004, R.h - 0.003, R.h).astype(F)
    for (cx, cy, rr) in ((0.85, 1.45, 0.24), (2.65, 1.55, 0.28), (1.75, 0.55, 0.22), (2.95, 0.50, 0.18)):  # rodeado con rotulador rojo
        a = np.arctan2(y - cy, x - cx)
        R.capa(np.abs(np.hypot(x - cx, (y - cy) * 1.1) - rr - 0.012 * np.sin(a * 2 + cx)) - 0.014, 0.055, ROJO, 0.01)
        R.capa(texto(x, y, '?', cx, cy, rr * 1.05), 0.056, ROJO, 0.01)
    for (cx, cy, g, m) in ((0.42, 0.52, 0.10, AMAR), (1.62, 1.72, -0.12, ROSA), (2.30, 0.95, 0.08, CELESTE), (3.08, 1.12, -0.07, AMAR)):
        u, v = (x - cx) * np.cos(g) + (y - cy) * np.sin(g), -(x - cx) * np.sin(g) + (y - cy) * np.cos(g)
        R.capa(rect(u, v, 0, 0, 0.27, 0.25), 0.060, m, 0.006)
        for k in range(4):
            R.capa(np.maximum(np.abs(v - 0.055 + 0.036 * k + 0.004 * np.sin(u * 70)) - 0.006, np.abs(u + 0.012 * k) - 0.095 + 0.012 * k), 0.0605, NEGRO, 0.002)
        R.capa(np.hypot(u, v - 0.105) - 0.020, 0.085, ROJO, 0.018)
    L = [(0.85, 1.45), (1.62, 1.72), (2.65, 1.55), (2.95, 0.50), (1.75, 0.55), (0.85, 1.45)]
    for a, b2 in zip(L[:-1], L[1:]):
        R.capa(segm2(x, y, a, b2) - 0.006, 0.070, ROJO, 0.006)
    for (cx, cy) in L[:-1]:
        R.capa(np.hypot(x - cx, y - cy) - 0.026, 0.095, ROJO, 0.022)
    R.capa(np.abs(b + 0.045) - 0.045, 0.075, ROBLE, 0.02)
    return talla(R, z, b)


# ---------------------------------------------------------------- el maletín secreto y el arma definitiva
def maletin(p):
    x, y, z = p
    P = Pieza(x.shape)
    ax, az = np.abs(x), np.abs(z)
    P.mas(redonda(p, (0, 0.13, 0), (0.66, 0.13, 0.42), 0.04), PIZARRA)
    for xx in (0.36, 0.60):
        P.mas(np.maximum(np.abs(redonda(p, (0, 0.13, 0), (0.66, 0.13, 0.42), 0.04)) - 0.012, np.abs(ax - xx) - 0.024), METAL, 0.004)
    P.menos(redonda(p, (0, 0.26, 0), (0.60, 0.20, 0.36), 0.03), 0.006, ESPUMA)
    onda = 0.020 * np.abs(np.sin(x * 24)) * np.abs(np.sin(z * 24))
    hueco = _suela(x / 0.98, z / 0.98) - 0.012  # la forma de la chancla, a la medida, en la espuma
    P.mas(np.maximum(np.maximum(rect(x, z, 0, 0, 1.20, 0.72, 0.03), y - 0.17 - onda), -np.maximum(hueco, 0.095 - y)), ESPUMA)
    P.mas(np.maximum(np.maximum(rect(x, z, 0, 0, 1.24, 0.76, 0.04), -rect(x, z, 0, 0, 1.18, 0.70, 0.03)), np.abs(y - 0.255) - 0.014), METAL, 0.004)
    P.mas(tira(p, [(-0.15, 0.175, 0.42), (-0.13, 0.175, 0.50), (0.13, 0.175, 0.50), (0.15, 0.175, 0.42)], [0.018, 0.022, 0.022, 0.018], 0.01), GOMA, 0.01)
    for s in (-0.42, 0.42):
        P.mas(cajar(p, (s, 0.21, 0.435), (0.055, 0.050, 0.016), 0.008), ORO, 0.004)
    P.mas(np.maximum(texto(x, y, 'TOP SECRET', 0, 0.062, 0.062), np.abs(z - 0.420) - 0.006), AMAR)
    for (sx, sz) in ((1, 1),):
        P.mas(esf((ax, y, az), (0.63, 0.03, 0.39), 0.055), GOMA, 0.01)
        P.mas(esf((ax, y, az), (0.63, 0.24, 0.39), 0.050), GOMA, 0.01)
    return P


def tapam(p):
    """la tapa, con la bisagra en el origen: abierta queda de pie (de y=0 a 0.84)"""
    x, y, z = p
    P = Pieza(x.shape)
    P.mas(redonda(p, (0, 0.42, -0.05), (0.66, 0.42, 0.065), 0.04), PIZARRA)
    for xx in (0.0, 0.33, 0.60):
        P.mas(np.maximum(np.abs(redonda(p, (0, 0.42, -0.05), (0.66, 0.42, 0.065), 0.04)) - 0.012, np.abs(np.abs(x) - xx) - 0.024), METAL, 0.004)
    onda = 0.028 * np.abs(np.sin(x * 22)) * np.abs(np.sin(y * 22))
    P.mas(np.maximum(rect(x, y, 0, 0.42, 1.18, 0.70, 0.03), np.abs(z - 0.012) - 0.012 - onda), ESPUMA)
    P.mas(np.maximum(np.abs(rect(x, y, 0, 0.42, 1.22, 0.74, 0.04)) - 0.016, np.abs(z - 0.02) - 0.018), METAL, 0.004)
    return P


def _suela(u, v):
    """silueta de la suela a lo largo de u (talón en -0.42, punta en 0.42)"""
    w = perfil(u, [-0.44, -0.36, -0.22, 0.0, 0.18, 0.32, 0.43], [0.04, 0.115, 0.125, 0.115, 0.165, 0.150, 0.03])
    c = 0.02 * np.sin((u + 0.4) * 3)
    return np.maximum((np.abs(v - c) - w) * 0.8, np.abs(u) - 0.43)


def chancla(p):
    x, y, z = p
    P = Pieza(x.shape)
    s = _suela(x, z)
    cy = 0.030 * ss(0.1, 0.45, x) + 0.02 * ss(-0.1, -0.4, x)
    P.mas(smax(s, np.abs(y - 0.035 - cy) - 0.032, 0.014), FUCSIA)
    P.mas(np.maximum(np.abs(s) - 0.008, np.abs(y - 0.035 - cy) - 0.012), BLANCO, 0.004)
    ray = 0.004 * (np.abs(np.sin(x * 55 + z * 55)) + np.abs(np.sin(x * 55 - z * 55)))
    P.mas(smax(s + 0.022, np.abs(y - 0.070 - cy) - 0.008 - ray, 0.006), TURQ, 0.002)
    t = tira(p, [(0.235, 0.075, 0.0), (0.225, 0.145, 0.005), (0.06, 0.175, 0.09), (-0.10, 0.075, 0.125)], [0.018, 0.026, 0.034, 0.030], 0.03)
    t = np.minimum(t, tira(p, [(0.235, 0.075, 0.0), (0.225, 0.145, -0.005), (0.06, 0.175, -0.075), (-0.10, 0.075, -0.108)], [0.018, 0.026, 0.034, 0.030], 0.03))
    P.mas(t, AMAR, 0.008)
    for k in range(6):
        a = k * 1.0472
        P.mas(elip(p, (0.215 + 0.052 * np.cos(a), 0.180 + 0.010, 0.052 * np.sin(a)), (0.042, 0.018, 0.042)), BLANCO, 0.004)
    P.mas(esf(p, (0.215, 0.200, 0), 0.028), NARANJA, 0.002)
    return P


# ---------------------------------------------------------------- caja de adornos y canoa
def cajon(p):
    """cajón militar de madera, abierto y lleno de adornos: 1.3 x 0.72 x 0.8"""
    x, y, z = p
    P = Pieza(x.shape)
    ax, az = np.abs(x), np.abs(z)
    ta = np.abs(((y / 0.24) % 1) - 0.5) * 2
    b = np.maximum(np.maximum(ax - 0.65, az - 0.40), np.abs(y - 0.36) - 0.36)
    P.mas(np.maximum(b + 0.006 * ss(0.90, 1.0, ta), -np.maximum(np.maximum(ax - 0.61, az - 0.36), 0.05 - y)) + veta(x + z, y), PINO)
    P.mas(cajar((ax, y, az), (0.60, 0.36, 0.405), (0.055, 0.36, 0.022), 0.006) + veta(y, x), PINO2, 0.004)
    P.mas(cajar((ax, y, az), (0.655, 0.36, 0.35), (0.022, 0.36, 0.055), 0.006) + veta(y, z), PINO2, 0.004)
    for sx in (-0.60, 0.60):
        for yy in (0.10, 0.36, 0.62):
            P.mas(elip(p, (sx, yy, 0.428), (0.017, 0.017, 0.010)), METAL, 0.002)
    P.mas(np.maximum(texto(x, y, 'FRAGILE!', 0, 0.37, 0.150), np.abs(z - 0.402) - 0.006), ROJO)
    P.mas(tira((ax, y, z), [(0.67, 0.50, -0.14), (0.74, 0.40, -0.08), (0.74, 0.40, 0.08), (0.67, 0.50, 0.14)], [0.022] * 4, 0.01), CUERDA, 0.006)
    r = np.random.default_rng(5)
    m = (ROJO, ORO, AZUL, FUCSIA, TURQ, VERDECL, NARANJA)
    for k in range(34):
        cx, cz, s = r.uniform(-0.50, 0.50), r.uniform(-0.26, 0.26), r.uniform(0.085, 0.13)
        cy = 0.60 + 0.14 * np.exp(-(cx / 0.4) ** 2) + r.uniform(-0.05, 0.05)
        P.mas(esf(p, (cx, cy, cz), s), m[k % 7])
        P.mas(np.maximum(np.hypot(x - cx, z - cz) - 0.024, np.abs(y - cy - s) - 0.018), METAL, 0.002)
        if k % 3 == 0:
            P.mas(np.maximum(np.abs(esf(p, (cx, cy, cz), s)) - 0.007, np.abs(y - cy + 0.012 * np.abs(((np.arctan2(z - cz, x - cx) * 2.5) % 1) - 0.5) * 4) - 0.014), BLANCO, 0.002)
    P.mas(np.maximum(np.maximum(ax - 0.61, az - 0.36), np.abs(y - 0.30) - 0.26), HJ3)
    return P


def tapacajon(p):
    x, y, z = p
    P = Pieza(x.shape)
    ta = np.abs(((z / 0.27 + 0.5) % 1) - 0.5) * 2
    P.mas(cajar(p, (0, 0, 0), (0.67, 0.022, 0.42), 0.008) + 0.006 * ss(0.90, 1.0, ta) + veta(x, z), PINO)
    for s in (-0.46, 0.46):
        P.mas(cajar(p, (s, 0.032, 0), (0.055, 0.018, 0.40), 0.006) + veta(z, x), PINO2, 0.004)
    return P


def canoa(p):
    """canoa de tronco: 3.8 de largo, a lo largo de x"""
    x, y, z = p
    P = Pieza(x.shape)
    t = np.clip(np.abs(x) / 1.9, 0, 1)
    w = 0.44 * (1 - t ** 2.6) ** 0.8 + 0.01
    b = 0.05 + 0.34 * t ** 3.2
    al = 0.46 + 0.16 * t ** 2.5
    s = np.clip((y - b) / (al - b), 0, 1.2)
    f = np.abs(z) - w * np.sqrt(np.clip(s, 0, 1)) ** 0.8
    d = np.maximum(np.maximum(f * 0.75, b - y), np.maximum(y - al, np.abs(x) - 1.9))
    P.mas(d + 1.6 * veta(x, y * 1.4 + z), ROBLE)
    P.menos(np.maximum(np.maximum((f + 0.045) * 0.75, b + 0.07 - y), np.abs(x) - 1.72), 0.015, ROBLE2)
    P.mas(np.maximum(np.abs(f + 0.02) - 0.034, np.abs(y - al) - 0.018), ROBLE2, 0.008)
    P.m = np.where((np.abs(y - al + 0.10) < 0.022) & (f > -0.02), AMAR, np.where((np.abs(y - al + 0.15) < 0.018) & (f > -0.02), ROJO, P.m)).astype(np.int8)
    for xx in (-0.85, 0.0, 0.85):
        P.mas(np.maximum(cajar(p, (xx, 0.36, 0), (0.10, 0.018, 0.5), 0.008), f + 0.02), ROBLE, 0.006)
    return P


# ---------------------------------------------------------------- la casa del pueblo
def fachada(p):
    """casa de pueblo colombiana: cal, zócalo de colores con flores en relieve, puerta abierta, ventana con macetas y alero de teja.
    6.0 x 3.9; el hueco de la puerta va de x -0.62 a 0.62 y hasta y 2.25"""
    x, y, z = p
    P = Pieza(x.shape)
    muro = np.maximum(np.maximum(np.abs(x) - 3.0, np.abs(y - 1.6) - 1.62), np.abs(z + 0.13) - 0.13)
    P.mas(muro + 0.006 * ruido3(p, 7), YESO)
    pu = np.maximum(np.abs(x) - 0.62, y - 2.25)
    P.menos(np.maximum(pu, np.abs(z + 0.13) - 0.3), 0.01)
    ven = rect(x, y, 1.95, 1.72, 0.98, 1.10)
    P.menos(np.maximum(ven, -z - 0.17), 0.006, NOCHE)
    ven2 = rect(x, y, -1.95, 1.72, 0.98, 1.10)
    P.menos(np.maximum(ven2, -z - 0.17), 0.006, NOCHE)
    # zócalo turquesa con cenefa amarilla y flores en relieve
    zo = np.maximum(np.maximum(0.55 * 0 + y - 0.86, -pu - 0.0), np.abs(x) - 3.0)
    zo = np.maximum(zo, 0.66 - np.abs(x))
    P.mas(np.maximum(zo, np.abs(z) - 0.045), TURQ, 0.004)
    P.mas(np.maximum(np.maximum(np.abs(y - 0.88) - 0.05, 0.66 - np.abs(x)), np.maximum(np.abs(z) - 0.065, np.abs(x) - 3.0)), AMAR, 0.006)
    P.mas(np.maximum(np.maximum(np.abs(y - 0.07) - 0.07, 0.66 - np.abs(x)), np.maximum(np.abs(z) - 0.06, np.abs(x) - 3.0)), FUCSIA, 0.006)
    u = ((np.abs(x) - 0.66) % 0.78) - 0.39
    for (cu, cv, r, m) in ((0.0, 0.49, 0.105, FUCSIA),):
        a, ro = np.arctan2(y - cv, u - cu), np.hypot(u - cu, y - cv)
        q = np.maximum(np.maximum(ro - r * (0.62 + 0.38 * np.abs(np.cos(a * 2.5))), np.abs(z - 0.045) - 0.030), np.maximum(0.68 - np.abs(x), np.abs(x) - 2.98))
        P.mas(q * 0.8, m, 0.004)
        P.mas(np.maximum(np.hypot(ro, (z - 0.07) * 1.4) - 0.036, np.maximum(0.68 - np.abs(x), np.abs(x) - 2.98)), AMAR, 0.003)
        for s in (-1, 1):
            P.mas(np.maximum(elip((s * (u - cu) * 0.8 + (y - cv) * 0.6, -s * (u - cu) * 0.6 + (y - cv) * 0.8, z), (0.155, -0.02, 0.045), (0.080, 0.032, 0.026)), np.maximum(0.68 - np.abs(x), np.abs(x) - 2.98)), VERDECL, 0.003)
    # marco de la puerta y de las ventanas, rejas de palos y macetas
    P.mas(np.maximum(np.maximum(np.abs(np.maximum(np.abs(x) - 0.70, y - 2.33)) - 0.085, np.abs(z - 0.01) - 0.075), -y) + veta(y, x), AZUL, 0.006)
    P.mas(cajar(p, (0, 0.02, 0.10), (0.80, 0.045, 0.20), 0.02), HORM, 0.01)
    for (cx, v) in ((1.95, ven), (-1.95, ven2)):
        P.mas(np.maximum(np.abs(v) - 0.070, np.abs(z - 0.01) - 0.070) + veta(y, x), AZUL, 0.006)
        P.mas(np.maximum(np.minimum(np.abs(x - cx) - 0.022, np.abs(y - 1.78) - 0.022), np.maximum(v, np.abs(z + 0.10) - 0.02)), AZUL, 0.004)
        for k in range(-2, 3):
            t = np.abs(((y - 1.2) / 0.24) % 1 - 0.5) * 2
            P.mas(np.maximum(np.hypot(x - cx - 0.19 * k, z - 0.095) - 0.020 - 0.014 * ss(0.5, 1, t), np.abs(y - 1.72) - 0.55), CREMA, 0.004)
        P.mas(cajar(p, (cx, 1.13, 0.13), (0.60, 0.035, 0.13), 0.01), AZUL, 0.006)
        for k in range(3):  # macetas con geranios
            c = cx - 0.36 + 0.36 * k
            P.mas(np.maximum(np.hypot(x - c, z - 0.15) - 0.075 - 0.028 * np.clip((y - 1.16) / 0.15, 0, 1), np.abs(y - 1.235) - 0.075), TEJA, 0.004)
            r = np.random.default_rng(k + int(cx * 10) + 50)
            for j in range(16):
                a, h = r.uniform(0, 6.28), r.uniform(0.02, 0.20)
                q = (c + 0.11 * np.cos(a) * (0.5 + h * 3), 1.33 + h, 0.15 + 0.085 * np.sin(a))
                P.mas(esf(p, q, 0.046), (HJ2, HJ, FRO, FRO, FUCSIA, HJ2)[j % 6], 0.006)
    # alero: vigas y tejas curvas en filas
    t = (z - 0.98) / 1.12  # -1 en la pared, 0 en el borde
    base = 3.02 - 0.62 * np.clip(t, -1.6, 0.2) - 0.0
    P.mas(np.maximum(np.maximum(np.abs(y - base + 0.10) - 0.028, np.abs(z - 0.38) - 0.60), np.abs(x) - 3.05) * 0.85, ROBLE2)
    P.mas(np.maximum(np.maximum(np.abs(((x / 0.5) % 1) - 0.5) * 0.5 - 0.045, np.abs(y - base + 0.185) - 0.065), np.maximum(np.abs(z - 0.36) - 0.56, np.abs(x) - 3.05)) * 0.85, ROBLE, 0.004)
    per = 0.235
    c = np.floor(x / per)
    uu = (x / per - c - 0.5) * per
    fila = np.floor((z + 0.35) / 0.34)
    w = (z + 0.35) / 0.34 - fila
    alt = base + 0.085 * np.sqrt(np.clip(1 - (uu / (per * 0.5)) ** 2, 0, 1)) + 0.035 * w
    te = np.maximum(np.maximum((y - alt) * 0.75, base - 0.075 - y), np.maximum(np.abs(z - 0.38) - 0.66, np.abs(x) - 3.06))
    P.mas(te, TEJA)
    g = azar(c, fila)
    P.m = np.where(P.m == TEJA, np.where((np.abs(uu) > per * 0.43), SOMBRA, np.where(g < 0.35, TEJA2, np.where(g > 0.72, TEJA3, TEJA))), P.m).astype(np.int8)
    P.mas(tira(p, [(-3.05, 3.84, -0.22), (3.05, 3.84, -0.22)], [0.14, 0.14]), TEJA3, 0.02)
    # farol junto a la puerta y helecho colgado al otro lado
    P.mas(tira(p, [(0.98, 2.30, 0.02), (0.98, 2.40, 0.16), (0.98, 2.32, 0.24)], [0.018] * 3), NEGRO, 0.004)
    n = np.maximum(np.abs(x - 0.98), np.abs(z - 0.24))
    P.mas(np.maximum(n - 0.068 - 0.10 * (y - 2.06), np.abs(y - 2.14) - 0.115), LUZ)
    P.mas(np.maximum(np.maximum(np.abs(n - 0.072 - 0.10 * (y - 2.06)) - 0.012, 0.045 - np.minimum(np.abs(x - 0.98), np.abs(z - 0.24))), np.abs(y - 2.14) - 0.12), NEGRO, 0.003)
    P.mas(np.maximum(n - perfil(y, [2.25, 2.30, 2.36], [0.115, 0.07, 0.02]), np.abs(y - 2.30) - 0.055), NEGRO, 0.004)
    P.mas(np.maximum(np.hypot(x + 1.02, z - 0.42) - perfil(y, [2.18, 2.24, 2.34], [0.05, 0.12, 0.14]), np.abs(y - 2.26) - 0.08), CUERDA, 0.004)
    for k in range(3):
        b = k * 2.094
        P.mas(cap(p, (-1.02 + 0.13 * np.cos(b), 2.33, 0.42 + 0.13 * np.sin(b)), (-1.02, 2.92, 0.42), 0.008), CUERDA)
    for j in range(13):
        b = j * 2.399
        w2 = np.array([np.cos(b), 0, np.sin(b)])
        c0 = np.array([-1.02, 2.34, 0.42])
        hoja(P, p, curva(c0, c0 + w2 * 0.17 + np.array([0, 0.24, 0]), c0 + w2 * 0.40 + np.array([0, -0.30, 0]), 8), 0.085, (HJ2, HJ, HJ4)[j % 3], grueso=0.011, cortes=9, hondo=0.85, hueco=0.32, sesgo=0.3, rn=0.012, margen=0.08)
    return P


def hojapuerta(p):
    """hoja de puerta de madera con su corona de Navidad; bisagra en x=0: 0.62 x 2.2"""
    x, y, z = p
    P = Pieza(x.shape)
    P.mas(np.maximum(rect(x, y, 0.31, 1.11, 0.62, 2.2, 0.01), np.abs(z) - 0.030) + veta(y, x), TURQ)
    for (cy, h) in ((1.62, 0.92), (0.55, 0.78)):
        q = rect(x, y, 0.31, cy, 0.42, h, 0.01)
        P.menos(np.maximum(q, 0.018 - np.abs(z)), 0.006, TURQ)
        P.mas(np.maximum(np.abs(q) - 0.014, np.abs(z) - 0.036), AMAR, 0.004)
    P.mas(esf((x, y, np.abs(z)), (0.55, 1.10, 0.055), 0.032), ORO, 0.01)
    ro, a = np.hypot(x - 0.31, y - 1.64), np.arctan2(y - 1.64, x - 0.31)
    P.mas(np.hypot(ro - 0.165, z - 0.055) - 0.050 - 0.012 * np.sin(a * 17) * np.sin(ro * 60), HJ, 0.004)
    for k in range(9):
        b = k * 0.698
        P.mas(esf(p, (0.31 + 0.165 * np.cos(b), 1.64 + 0.165 * np.sin(b), 0.105), 0.024), (ROJO, ORO, FUCSIA)[k % 3], 0.002)
    for s in (-1, 1):
        P.mas(elip(p, (0.31 + s * 0.055, 1.47, 0.110), (0.055, 0.032, 0.020)), ROJO, 0.006)
        P.mas(tira(p, [(0.31, 1.47, 0.11), (0.31 + s * 0.05, 1.37, 0.09)], [0.016, 0.022]), ROJO, 0.006)
    P.mas(esf(p, (0.31, 1.47, 0.12), 0.022), ROJO, 0.004)
    return P


# ---------------------------------------------------------------- la agencia de publicidad
def muroagencia(p):
    """pared de la agencia: rosa con dibujos de los ochenta, notas de colores y el rótulo IDEAS! (4.8 x 3.2 m)"""
    x, y, z = p
    R = Relieve(x.shape, ROSA)
    R.h = (0.010 + 0.0012 * np.sin(x * 9 + np.sin(y * 7)) * np.sin(y * 11)).astype(F)
    # grandes curvas de color
    R.capa(np.hypot(x - 0.3, y - 0.2) - 1.35, 0.018, NARANJA, 0.01)
    R.capa(np.hypot(x - 0.3, y - 0.2) - 1.02, 0.026, AMAR, 0.01)
    R.capa(np.hypot(x - 0.3, y - 0.2) - 0.66, 0.034, TURQ, 0.01)
    R.capa(np.hypot(x - 4.6, y - 3.1) - 1.25, 0.018, MORADO, 0.01)
    R.capa(np.hypot(x - 4.6, y - 3.1) - 0.90, 0.026, TURQ, 0.01)
    R.capa(np.hypot(x - 4.6, y - 3.1) - 0.52, 0.034, AMAR, 0.01)
    for (cx, cy, s, m) in ((3.7, 0.7, 1, TURQ), (1.9, 0.35, 1, MORADO)):  # zigzag
        u = x - cx
        R.capa(np.maximum(np.abs(y - cy - 0.10 * np.abs(((u / 0.3) % 1) - 0.5) * 4) * 0.7 - 0.030, np.abs(u) - 0.55), 0.040, m, 0.01)
    for k in range(26):
        cx, cy = 4.8 * azar(k, 1.0), 3.2 * azar(k, 2.0)
        g = azar(k, 3.0) * 3.1
        u, v = (x - cx) * np.cos(g) + (y - cy) * np.sin(g), -(x - cx) * np.sin(g) + (y - cy) * np.cos(g)
        R.capa(np.maximum(np.abs(u) - 0.075, np.abs(v) - 0.018), 0.030, (BLANCO, AMAR, AZUL, NEGRO)[k % 4], 0.008)
    # rótulo
    R.capa(rect(x, y, 2.35, 2.55, 2.15, 0.78, 0.10), 0.085, NOCHE, 0.02)
    R.capa(np.abs(rect(x, y, 2.35, 2.55, 2.05, 0.68, 0.08)) - 0.014, 0.110, FUCSIA, 0.012)
    R.capa(texto(x, y, 'IDEAS!', 2.35, 2.55, 0.40), 0.150, AMAR, 0.025)
    # notas adhesivas
    for k in range(12):
        cx, cy = 1.55 + 0.33 * (k % 6), 1.70 - 0.34 * (k // 6)
        g = 0.12 * np.sin(k * 2.3)
        u, v = (x - cx) * np.cos(g) + (y - cy) * np.sin(g), -(x - cx) * np.sin(g) + (y - cy) * np.cos(g)
        R.capa(rect(u, v, 0, 0, 0.27, 0.27), 0.055, (AMAR, CELESTE, VERDECL, NARANJA, BLANCO)[k % 5], 0.006)
        t = k % 4
        if t == 0:  # bombilla
            R.capa(np.minimum(np.hypot(u, v - 0.02) - 0.055, rect(u, v, 0, -0.05, 0.05, 0.05)), 0.057, NARANJA, 0.004)
        elif t == 1:  # corazón
            R.capa(np.minimum(np.minimum(np.hypot(u - 0.032, v - 0.02) - 0.04, np.hypot(u + 0.032, v - 0.02) - 0.04), poli2(u, v, [(-0.066, 0.005), (0.066, 0.005), (0, -0.075)])), 0.057, ROJO, 0.004)
        elif t == 2:  # estrella
            a, ro = np.arctan2(v, u), np.hypot(u, v)
            R.capa(ro - 0.045 - 0.030 * np.cos(a * 5 - np.pi / 2), 0.057, MORADO, 0.004)
        else:
            for j in range(4):
                R.capa(np.maximum(np.abs(v - 0.06 + 0.04 * j) - 0.007, np.abs(u) - 0.085 + 0.015 * j), 0.057, NEGRO, 0.003)
    R.capa(y - 0.09, 0.05, BLANCO, 0.02)
    return talla(R, z, rect(x, y, 2.4, 1.6, 4.8, 3.2))


def sillahuevo(p):
    """butaca de bola con pie: abierta hacia +z"""
    x, y, z = p
    P = Pieza(x.shape)
    d = esf(p, (0, 0.98, 0), 0.76)
    corte = -((z - 0.30) * 0.90 + (y - 0.98) * 0.42)
    P.mas(smax(smax(d, -esf(p, (0, 0.98, 0), 0.69), 0.02), -corte, 0.03), BLANCO)
    P.m = np.where((P.m == BLANCO) & (np.hypot(np.hypot(x, y - 0.98), z) < 0.735), FUCSIA, P.m).astype(np.int8)
    P.mas(smax(smax(d + 0.10, -esf(p, (0, 1.16, 0.16), 0.60), 0.05), -corte + 0.06, 0.04) - 0.006 * np.abs(np.sin(x * 16)) * np.abs(np.sin(y * 16)), FUCSIA, 0.02)
    P.mas(elip(p, (0, 0.60, 0.10), (0.46, 0.13, 0.42)), NARANJA, 0.02)
    P.mas(np.maximum(np.hypot(x, z) - perfil(y, [0, 0.03, 0.06, 0.26], [0.42, 0.41, 0.07, 0.06]), np.abs(y - 0.13) - 0.13), METAL, 0.01)
    return P


def estrella(p):
    """la estrella de la punta: cinco picos con aristas, 1.7 de alto"""
    x, y, z = p
    a, r = np.arctan2(x, y), np.hypot(x, y)
    s = (a / (2 * np.pi) * 5) % 1
    t = np.abs(s - np.round(s)) * 2 * np.pi / 5  # 0 en la punta, pi/5 en el valle
    R0, R1 = 0.88, 0.40
    # recta punta-valle
    bx, by = R1 * np.cos(np.pi / 5) - R0, R1 * np.sin(np.pi / 5)
    u, v = r * np.cos(t) - R0, r * np.sin(t)
    n = np.hypot(bx, by)
    lado = (v * (-bx) + u * by) / n * 1.0
    P = Pieza(x.shape)
    P.mas(smax(lado * 0.72 + np.abs(z) * 0.80 - 0.002, lado, 0.02) - 0.02, ORO)
    P.mas(np.maximum(np.hypot(x, z) - 0.10, np.abs(y + 0.62) - 0.24), ORO, 0.03)
    return P


def cartel(p):
    """tablón clavado a los troncos: tres tablas, clavos y marco (1.0 x 1.34; el dibujo, 0.82 x 1.08, lo pone la escena)"""
    x, y, z = p
    P = Pieza(x.shape)
    for k in range(3):
        cx = -0.33 + 0.33 * k
        P.mas(np.maximum(rect(x, y, cx, 0.02 * (k - 1), 0.318, 1.32 - 0.03 * k, 0.01), np.abs(z) - 0.022) + veta(y, x + k), PINO2 if k % 2 else PINO)
    for yy in (0.60, -0.60):
        P.mas(cajar(p, (0, yy, 0.020), (0.52, 0.050, 0.020), 0.008) + veta(x, y), ROBLE, 0.004)
        for sx in (-0.42, 0.42):
            P.mas(elip(p, (sx, yy, 0.043), (0.020, 0.020, 0.012)), METAL, 0.002)
    for (cx, cy, g) in ((-0.47, 0.64, 0.6), (0.48, 0.63, 2.5), (0.49, -0.62, 3.9)):
        for j in range(3):
            b = g + 0.55 * (j - 1)
            c0 = np.array([cx, cy, 0.045])
            u = np.array([-np.cos(b), np.sin(b) if cy > 0 else -np.sin(b), 0.25])
            hoja(P, p, curva(c0, c0 + u * 0.10, c0 + u * 0.21, 6), 0.055, (HJ2, HJ, HJ4)[j], forma=corazon, grueso=0.010, arriba=(0, 0, 1), margen=0.05)
    return P


def rollo(p):
    """carta enrollada con lazo rojo y corazón (va dentro de la bola de luz): 0.5 de largo, a lo largo de x"""
    x, y, z = p
    P = Pieza(x.shape)
    r, a = np.hypot(y, z), np.arctan2(z, y)
    cap_ = np.abs((((r / 0.026) - a / (2 * np.pi)) % 1) - 0.5) * 2
    P.mas(np.maximum(r - 0.092 - 0.006 * np.sin(x * 9), np.abs(x) - 0.25), PAPEL)
    P.menos(np.maximum(np.maximum(0.012 - (1 - cap_) * 0.02, 0.018 - r), np.maximum(0.235 - np.abs(x), r - 0.085)), 0.002)
    P.mas(np.maximum(np.abs(r - 0.096) - 0.007, np.abs(x) - 0.022), ROJO, 0.002)
    for s in (-1, 1):
        P.mas(np.maximum(np.abs(elip(p, (s * 0.058, 0.12, 0.035), (0.052, 0.040, 0.030))) - 0.009, 0.02 - np.abs(x)), ROJO, 0.004)
        P.mas(tira(p, [(0, 0.10, 0.04), (s * 0.045, 0.045, 0.085), (s * 0.062, -0.02, 0.09)], [0.011, 0.014, 0.010]), ROJO, 0.004)
    P.mas(esf(p, (0, 0.108, 0.045), 0.024), ROJO, 0.004)
    return P


def panelnav(p):
    """el gran letrero: tablones oscuros con marco de troncos, guirnalda de hojas, lazos y bolas; 3.7 x 4.2, sobre dos postes.
    Las letras y las bombillas las pone la escena"""
    x, y, z = p
    P = Pieza(x.shape)
    ax = np.abs(x)
    ta = np.abs((((y - 0.9) / 0.42) % 1) - 0.5) * 2
    b = rect(x, y, 0, 3.0, 3.5, 4.0, 0.02)
    P.mas(np.maximum(b + 0.010 * ss(0.92, 1.0, ta), np.abs(z) - 0.05) + 1.4 * veta(x * 0.8, y), NOCHE)
    # marco de troncos con corteza y sus ataduras
    for (a, c, r) in (((-1.98, 1.0, 0.03), (1.98, 1.0, 0.03), 0.125), ((-1.98, 5.0, 0.03), (1.98, 5.0, 0.03), 0.125)):
        d = cap(p, a, c, r)
        P.mas(d + 0.012 * np.abs(np.sin(np.arctan2(y - a[1], z) * 5 + 0.8 * np.sin(x * 5))) ** 0.5, ROBLE)
    d = np.maximum(np.hypot(ax - 1.78, z - 0.03) - 0.135, np.abs(y - 2.55) - 2.68)
    P.mas(d + 0.012 * np.abs(np.sin(np.arctan2(z - 0.03, ax - 1.78) * 5 + 0.8 * np.sin(y * 5))) ** 0.5, ROBLE)
    for yy in (1.0, 5.0):
        for k in range(4):
            q = np.abs((ax - 1.78) + (y - yy) * (1 if yy > 3 else -1) - 0.06 * (k - 1.5)) * 0.7 - 0.017
            P.mas(np.maximum(q, np.maximum(np.maximum(np.abs(ax - 1.78) - 0.16, np.abs(y - yy) - 0.16), np.abs(z - 0.03) - 0.158)), CUERDA, 0.004)
    # guirnalda de hojas por arriba y por los lados, con lazos y bolas
    g = np.random.default_rng(8)
    cam = [(-1.80, 1.35), (-1.84, 2.4), (-1.80, 3.5), (-1.84, 4.5), (-1.72, 5.05), (-0.9, 4.93), (0.0, 5.10), (0.9, 4.93), (1.72, 5.05), (1.84, 4.5), (1.80, 3.5), (1.84, 2.4), (1.80, 1.35)]
    for a, c in zip(cam[:-1], cam[1:]):
        a, c = np.array([*a, 0.17]), np.array([*c, 0.17])
        n = int(np.linalg.norm(c - a) / 0.085)
        P.mas(cap(p, tuple(a), tuple(c), 0.045), HJ3, 0.01)
        for j in range(n):
            o = a + (c - a) * (j / n)
            t = g.uniform(0, 6.28)
            u = np.array([np.cos(t), np.sin(t), 0.45])
            hoja(P, p, curva(o, o + u * 0.10 + np.array([0, 0, 0.05]), o + u * 0.24 + np.array([0, -0.03, 0]), 5), 0.052, (HJ, HJ2, HJ, HJ3)[j % 4], grueso=0.014, arriba=(0, 0, 1), margen=0.05)
    for (cx, cy, s) in ((0.0, 5.12, 1.5), (-1.76, 5.05, 1.0), (1.76, 5.05, 1.0)):
        for e in (-1, 1):
            P.mas(np.maximum(np.abs(elip(p, (cx + e * 0.155 * s, cy + 0.03 * s, 0.30), (0.145 * s, 0.095 * s, 0.075))) - 0.018, -9), ROJO, 0.01)
            P.mas(tira(p, [(cx, cy, 0.31), (cx + e * 0.10 * s, cy - 0.16 * s, 0.33), (cx + e * 0.15 * s, cy - 0.34 * s, 0.30)], [0.03 * s, 0.045 * s, 0.03 * s], 0.01), ROJO, 0.01)
        P.mas(esf(p, (cx, cy, 0.34), 0.062 * s), ROJO, 0.008)
    m = (ROJO, ORO, FUCSIA, TURQ, NARANJA)
    for k, (cx, cy) in enumerate(((-0.9, 4.80), (0.9, 4.80), (-1.84, 3.95), (1.84, 3.95), (-1.84, 2.9), (1.84, 2.9), (-1.82, 1.85), (1.82, 1.85), (-0.45, 5.0), (0.45, 5.0))):
        P.mas(esf(p, (cx, cy, 0.29), 0.105), m[k % 5])
        P.mas(np.maximum(np.hypot(x - cx, z - 0.29) - 0.030, np.abs(y - cy - 0.11) - 0.022), METAL, 0.003)
    return P


FIG = {f.__name__: f for f in (panelnav, helico, aspas, sensor, telrojo, auricular, mesaguerra, atril, muroguerra, mapamural, maletin, tapam, chancla, cajon, tapacajon, canoa, fachada, hojapuerta, muroagencia, sillahuevo, estrella, cartel, rollo)}
PARTES = {
    'panelnav': {'esc': 2.2, 'cajas': [((-2.25, -0.16, -0.20), (2.25, 5.55, 0.52), 2.6, 90000)]},
    'helico': {'esc': 4.0, 'cajas': [((-2.0, -0.05, -9.0), (2.0, 4.5, 4.9), 4.4, 80000)]},
    'aspas': {'esc': 3.0, 'cajas': [((-6.1, -0.35, -6.1), (6.1, 0.25, 6.1), 3.6, 9000)]},
    'sensor': {'esc': 0.62, 'cajas': [((-0.66, -0.76, -0.12), (0.66, 0.72, 0.24), 0.72, 60000)]},
    'telrojo': {'esc': 0.40, 'cajas': [((-0.20, -0.01, -0.20), (0.20, 0.26, 0.22), 0.40, 50000)]},
    'auricular': {'esc': 0.36, 'cajas': [((-0.20, -0.07, -0.07), (0.20, 0.10, 0.07), 0.36, 12000)]},
    'mesaguerra': {'esc': 1.6, 'cajas': [((-1.56, -0.02, -0.91), (1.56, 1.40, 0.91), 1.7, 80000)]},
    'atril': {'esc': 1.2, 'cajas': [((-0.68, -0.05, -0.70), (0.68, 2.22, 0.34), 1.3, 26000)]},
    'muroguerra': {'esc': 1.4, 'cajas': [((0, 0, -0.03), (2.4, 3.6, 0.24), 2.0, 30000)]},
    'mapamural': {'esc': 1.2, 'cajas': [((0, 0, -0.03), (3.4, 2.2, 0.12), 2.0, 30000)]},
    'maletin': {'esc': 0.9, 'cajas': [((-0.72, -0.05, -0.50), (0.72, 0.32, 0.54), 0.95, 50000)]},
    'tapam': {'esc': 0.9, 'cajas': [((-0.72, -0.04, -0.14), (0.72, 0.88, 0.08), 0.95, 26000)]},
    'chancla': {'esc': 0.5, 'cajas': [((-0.46, -0.02, -0.22), (0.46, 0.26, 0.22), 0.55, 40000)]},
    'cajon': {'esc': 1.1, 'cajas': [((-0.80, -0.02, -0.46), (0.80, 1.0, 0.46), 1.15, 50000)]},
    'tapacajon': {'esc': 1.0, 'cajas': [((-0.70, -0.04, -0.45), (0.70, 0.07, 0.45), 1.1, 8000)]},
    'canoa': {'esc': 1.6, 'cajas': [((-1.98, -0.02, -0.55), (1.98, 0.70, 0.55), 1.8, 24000)]},
    'fachada': {'esc': 2.0, 'cajas': [((-3.12, -0.04, -0.40), (3.12, 4.02, 1.12), 2.3, 110000)]},
    'hojapuerta': {'esc': 0.9, 'cajas': [((-0.04, -0.02, -0.10), (0.66, 2.25, 0.16), 1.0, 26000)]},
    'muroagencia': {'esc': 1.2, 'cajas': [((0, 0, -0.03), (4.8, 3.2, 0.2), 2.0, 30000)]},
    'sillahuevo': {'esc': 1.2, 'cajas': [((-0.80, -0.02, -0.80), (0.80, 1.78, 0.66), 1.4, 30000)]},
    'estrella': {'esc': 1.0, 'cajas': [((-0.92, -0.90, -0.36), (0.92, 0.94, 0.36), 1.3, 6000)]},
    'cartel': {'esc': 0.9, 'cajas': [((-0.72, -0.82, -0.05), (0.72, 0.86, 0.14), 1.0, 20000)]},
    'rollo': {'esc': 0.36, 'cajas': [((-0.27, -0.12, -0.12), (0.27, 0.18, 0.13), 0.42, 20000)]},
}
TEXTURA = {'panelnav': 230, 'helico': 150, 'sensor': 1250, 'telrojo': 2000, 'mesaguerra': 330, 'atril': 420, 'maletin': 700, 'tapam': 560, 'chancla': 1300, 'cajon': 560, 'fachada': 230, 'hojapuerta': 560, 'cartel': 420, 'canoa': 280}
PLANAS = {
    'muroguerra': (((0, 0, -0.03), (2.4, 3.6, 0.24)), 0.0026), 'mapamural': (((0, 0, -0.03), (3.4, 2.2, 0.12)), 0.0021), 'muroagencia': (((0, 0, -0.03), (4.8, 3.2, 0.2)), 0.0026),
}
ARRIBA = {'mesaguerra': 0.14, 'canoa': 0.12, 'fachada': 0.10, 'helico': 0.14}
VETEADO = {'sensor': 0.012, 'telrojo': 0.006, 'auricular': 0.006, 'maletin': 0.012, 'chancla': 0.010, 'muroagencia': 0.008, 'sillahuevo': 0.008, 'estrella': 0.01, 'helico': 0.03, 'rollo': 0.02, 'muroguerra': 0.03, 'mapamural': 0.02}
BARNIZ = {}
