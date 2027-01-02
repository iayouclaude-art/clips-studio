# Esculturas del vídeo 18 (el columpio que no se mueve, 1893): la sala de estar que gira alrededor del columpio (papel pintado,
# techo, góndola, piano, cochecito, mesa, reloj, caja fuerte, butaca, alce, lámpara), todo con sus pletinas y tornillos, y la
# rueda de madera que la hace girar por fuera. Las usa esculpir.py. El paseo, los trenes y la feria están en figuras_columpio2.py.
import numpy as np

from barro import F, Pieza, cajar, cap, elip, esf, motas, perfil, poli2, segm2, smax, smin, ss, tira  # noqa: F401
from figuras_silla import (AMAR, AZUL, BLANCO, BRONCE, CELESTE, COBRE, CREMA, CREMA2, CREMA3, CRISTAL, CUERO, CUERO2, GOMA, GRANATE, HIERRO, HOJA, JUNTA, LATON, LUZ, MARFIL, METAL, MORADO, NARANJA, NEGRO, NOCHE,  # noqa: F401
                           NOGAL, NOGAL2, ORO, PETROL, ROBLE, ROBLE2, ROJO, ROSA, TELA, TERC, TERC2, VERDE, VERDE2, VERDECL, VIDRIO, YESO, YESO2, azar, losetas, rect, repetible, talla, texto)
from figuras_silla import COLOR as _COLOR
from figuras_wei import Relieve

(TEAL, TEAL2, TEAL3, BURD, BURD2, PELUCHE, PELUCHE2, PIEL1, PIEL2, CUERNO, OJO, LENGUA, MADW, MADW2, MADW3, MENTA, CORAL, CREMAT) = range(40, 58)
COLOR = {
    **_COLOR,
    # el papel pintado: verde azulado con el dibujo un tono más claro y oro
    TEAL: ('#062a30', '#0f5058', '#1d7a80', '#6cc8c4'), TEAL2: ('#083238', '#14626a', '#2a969a', '#8ce0d8'), TEAL3: ('#052228', '#0c444c', '#186a70', '#58b4b2'),
    BURD: ('#2c0410', '#7c1024', '#c4203c', '#ff8c8c'), BURD2: ('#240310', '#640c20', '#a01a34', '#e8707c'),
    PELUCHE: ('#5a3414', '#a86c2c', '#e4a850', '#ffe0a0'), PELUCHE2: ('#7c5428', '#cc9c58', '#fcd898', '#fff6d8'),
    PIEL1: ('#2a1810', '#5c3a24', '#8c6040', '#c89c70'), PIEL2: ('#3c2416', '#7c5434', '#b48858', '#e8c494'), CUERNO: ('#6c4c28', '#b89458', '#ecd09c', '#fff4d8'),
    OJO: ('#04040a', '#0c0c14', '#1c1c28', '#e8f0ff'), LENGUA: ('#8c2434', '#d04c60', '#ff8898', '#ffd0d4'),
    # la madera de la rueda, vista de lejos y de cerca
    MADW: ('#2c160c', '#74441e', '#b87c40', '#f0c084'), MADW2: ('#281409', '#643a1a', '#a06a34', '#dcaa6e'), MADW3: ('#30190e', '#845024', '#cc8f4e', '#fcd49a'),
    MENTA: ('#1c5c50', '#4ca890', '#98e4c8', '#e4fff4'), CORAL: ('#7c241c', '#d05840', '#ff8c68', '#ffd4b8'), CREMAT: ('#8a7450', '#d8c090', '#fcecc4', '#fffcec'),
}
ARRIBA = {'alce': 0.1}
VETEADO = {}
BARNIZ = {}


# ---------------------------------------------------------------- ayudas
def _perno(P, p, c, r=0.030, eje=1, m=LATON):
    """tornillo gordo de cabeza hexagonal con su arandela; `eje` = hacia dónde mira (0 x, 1 y, 2 z; negativo: al revés)"""
    e, s = abs(eje) if eje != 'x-' else 0, -1 if isinstance(eje, str) else 1
    o = [q for q in (0, 1, 2) if q != e]
    u, v, w = p[o[0]] - c[o[0]], p[o[1]] - c[o[1]], (p[e] - c[e]) * s
    q = np.hypot(u, v)
    a = np.arctan2(v, u)
    P.mas(np.maximum(q - r * 1.45, np.abs(w) - r * 0.28), HIERRO, 0.004)
    hexa = q * np.cos((a + np.pi / 6) % (np.pi / 3) - np.pi / 6) - r
    P.mas(np.maximum(hexa, np.abs(w - r * 0.62) - r * 0.60), m, 0.004)


def _escuadra(P, p, x0, z0, s=1, eje='x', l=0.17, a=0.050, y0=0.0):
    """escuadra de hierro que sujeta un mueble al suelo: una hoja sube por él y la otra se atornilla al suelo"""
    x, y, z = p
    u, w = (x - x0, z - z0) if eje == 'x' else (z - z0, x - x0)
    u = u * s
    P.mas(np.maximum(np.maximum(np.abs(u - l / 2) - l / 2, np.abs(w) - a), np.abs(y - y0 - 0.012) - 0.012), HIERRO, 0.004)
    P.mas(np.maximum(np.maximum(np.abs(u + 0.008) - 0.012, np.abs(w) - a), np.abs(y - y0 - l * 0.55) - l * 0.55), HIERRO, 0.006)
    c = (x0 + s * l * 0.62, y0 + 0.030, z0) if eje == 'x' else (x0, y0 + 0.030, z0 + s * l * 0.62)
    _perno(P, p, c, 0.028)
    q = np.hypot(w, y - y0 - l * 0.74)
    P.mas(np.maximum(q - 0.026, np.abs(u - 0.012) - 0.020), LATON, 0.004)


def _bolos(P, p, x0, x1, y, z, r, n, m, k=0.004, eje=0):
    """hilera de bolitas (tachuelas, flecos)"""
    q = list(p)
    u = p[eje]
    paso = (x1 - x0) / max(1, n - 1)
    i = np.clip(np.round((u - x0) / paso), 0, n - 1)
    q[eje] = u - (x0 + i * paso)
    c = [0, y, z] if eje == 0 else [y, z, 0] if eje == 2 else [y, 0, z]
    P.mas(esf(q, c, r), m, k)


def _voluta(x, y, cx, cy, r, s=1.0, g=0.18):
    """voluta plana (distancia en el plano)"""
    q = np.hypot(x - cx, y - cy)
    a = np.arctan2(y - cy, (x - cx) * s) / (2 * np.pi)
    v = np.abs(((q / (r * 0.46) - a) % 1) - 0.5)
    return np.maximum(q - r, (v - (0.5 - g * 1.4)) * r * 0.46)


# ---------------------------------------------------------------- la sala
@repetible(2.5)
def empapelado(p):
    """pared de la sala: zócalo de nogal con cuarterones, papel verde azulado con ramos de oro, y cornisa; 2.5 x 5.0 m (se repite)"""
    x, y, z = p
    R = Relieve(x.shape, TEAL)
    q = 2 * np.pi / 2.5
    R.h = (0.012 + 0.0012 * np.sin(x * q * 60) + 0.0008 * np.sin(y * 170)).astype(F)
    # el dibujo: ramos al tresbolillo cada 0.625 x 0.80 m
    w, h = 0.625, 0.80
    fila = np.floor((y - 0.1) / h)
    u = ((x / w + 0.5 * (fila % 2)) % 1 - 0.5) * w
    v = ((y - 0.1) / h - fila - 0.5) * h
    # rombo de hojas que enlaza los ramos
    for s in (-1, 1):
        for t in (-1, 1):
            a = np.abs(u) * 1.0
            R.capa(np.abs(np.abs(u) / (w / 2) + np.abs(v) / (h / 2) - 1 + 0.05 * np.sin((np.abs(u) - np.abs(v)) * 40)) * 0.24 - 0.012, 0.022, TEAL2, 0.010)
            break
        break
    au = np.abs(u)
    for yy, r0, l in ((-0.13, 0.055, 0.12), (0.0, 0.065, 0.15), (0.12, 0.05, 0.11)):  # hojas a los lados
        cx, cy = 0.085, yy
        d = np.hypot((au - cx) * 0.62 + (v - cy) * 0.30, ((v - cy) - (au - cx) * 0.62) * 1.5) - r0
        R.capa(d, 0.030, TEAL2, 0.030)
        R.capa(np.maximum(np.abs((v - cy) - (au - cx) * 0.62) - 0.004, d + 0.012), 0.036, ORO, 0.004)
    r, an = np.hypot(u, v - 0.03), np.arctan2(v - 0.03, u)
    R.capa(r - 0.066 - 0.018 * np.cos(an * 6), 0.042, ORO, 0.030)
    R.capa(r - 0.034, 0.052, BURD, 0.022)
    R.capa(np.maximum(np.abs(u) - 0.007, np.abs(v + 0.17) - 0.10), 0.032, ORO, 0.007)
    R.capa(np.hypot(u, v - 0.235) - 0.026, 0.040, ORO, 0.020)
    # cornisa y friso
    R.capa(4.50 - y, 0.05, CREMAT, 0.03)
    for y0, g, al, m in ((4.52, 0.030, 0.085, ORO), (4.93, 0.075, 0.17, CREMAT), (4.80, 0.035, 0.12, ORO)):
        R.capa(np.abs(y - y0) - g, al, m, 0.03)
    un = ((x / 0.3125) % 1 - 0.5) * 0.3125
    R.capa(np.maximum(np.hypot(un, (y - 4.72) * 1.0) - 0.13, 4.60 - y), 0.075, BURD, 0.03)
    R.capa(np.maximum(np.abs(np.hypot(un, y - 4.72) - 0.128) - 0.012, 4.60 - y), 0.092, ORO, 0.012)
    R.capa(np.hypot(un, y - 4.665) - 0.030, 0.10, ORO, 0.026)
    # riel de cuadros
    R.capa(np.abs(y - 3.96) - 0.030, 0.060, NOGAL, 0.024)
    # zócalo de nogal
    R.capa(y - 1.02, 0.040, NOGAL, 0.02)
    for y0, g, al, m in ((1.05, 0.045, 0.105, NOGAL2), (0.985, 0.018, 0.075, ORO), (0.10, 0.10, 0.085, NOGAL2), (0.215, 0.014, 0.10, ORO)):
        R.capa(np.abs(y - y0) - g, al, m, 0.022)
    ux = ((x / 0.625) % 1 - 0.5) * 0.625
    c = rect(ux, y, 0, 0.60, 0.50, 0.62, 0.03)
    R.linea(c, 0.022, 0.078, NOGAL2)
    R.linea(c + 0.036, 0.008, 0.060, ORO)
    R.capa(c + 0.075, 0.066, NOGAL, 0.05)
    R.capa(np.maximum(np.abs(ux) / 0.10 + np.abs(y - 0.60) / 0.15 - 1, 0 * x - 1) * 0.07, 0.084, ORO, 0.03)
    return talla(R, z, 0.0 * x - 1)


def techoc(p):
    """el techo de la sala: escayola crema con rosetón, guirnaldas y marco de oro; 5 x 5 m (x, y de -2.5 a 2.5)"""
    x, y, z = p
    R = Relieve(x.shape, CREMAT)
    ax, ay = np.abs(x), np.abs(y)
    m = np.maximum(ax, ay)
    R.h = (0.010 + 0.0010 * np.sin(x * 60 + 2 * np.sin(y * 21)) * np.sin(y * 57)).astype(F)
    for d0, g, al, mm in ((2.44, 0.06, 0.12, CREMAT), (2.30, 0.040, 0.09, ORO), (1.86, 0.030, 0.07, ORO)):
        R.capa(np.abs(m - d0) - g, al, mm, 0.03)
    # banda azul entre los marcos con ovas de oro
    ban = np.abs(m - 2.08) - 0.165
    R.h, R.m = np.where(ban < 0, 0.022, R.h).astype(F), np.where(ban < 0, TEAL, R.m).astype(np.int8)
    t = np.where(ax > ay, y, x)
    ut = ((t / 0.3466 + 0.5) % 1 - 0.5) * 0.3466
    ell = np.hypot(ut / 1.25, m - 2.08)
    R.capa(np.maximum(ell - 0.080, np.minimum(ax, ay) - 1.90), 0.060, ORO, 0.05)
    R.capa(np.maximum(ell - 0.045, np.minimum(ax, ay) - 1.90), 0.078, BURD, 0.03)
    esq = np.maximum(np.abs(ax - 2.08), np.abs(ay - 2.08)) - 0.19
    R.capa(esq, 0.055, BURD, 0.02)
    re, ae = np.hypot(ax - 2.08, ay - 2.08), np.arctan2(ay - 2.08, ax - 2.08)
    R.capa(re - 0.135 - 0.028 * np.cos(ae * 8), 0.095, ORO, 0.06)
    R.capa(re - 0.05, 0.12, CREMAT, 0.04)
    # rosetón
    r, a = np.hypot(x, y), np.arctan2(y, x)
    R.capa(np.abs(r - 1.28) - 0.045, 0.095, ORO, 0.04)
    R.capa(np.abs(r - 1.12) - 0.085, 0.030, TEAL, 0.012)
    n = 24
    ua = ((a / (2 * np.pi) * n) % 1 - 0.5) * 2 * np.pi / n * 1.12
    R.capa(np.hypot(ua, r - 1.12) - 0.050, 0.075, ORO, 0.04)
    for k, (n, r0, r1, m1) in enumerate(((16, 0.30, 0.98, CREMAT), (16, 0.24, 0.74, ORO), (12, 0.14, 0.46, CREMAT))):  # hojas de acanto en tres vueltas
        fa = (a / (2 * np.pi) * n + 0.5 * k) % 1 - 0.5
        an = np.abs(fa) * 2 * np.pi / n * np.maximum(r, 0.05)
        tt = np.clip((r - r0) / (r1 - r0), 0, 1)
        hw = 0.115 * (1 - 0.18 * k) * np.sin(np.pi * np.clip(0.18 + 0.80 * tt, 0, 1)) ** 0.8 * (1 + 0.10 * np.cos(tt * 28))
        d = np.maximum(an - hw, np.maximum(r0 - r, r - r1))
        R.capa(d, 0.055 + 0.030 * k, m1, 0.05)
        R.capa(np.maximum(an - 0.006, d + 0.02), 0.062 + 0.030 * k, ORO if m1 == CREMAT else CREMAT, 0.006)
    R.capa(r - 0.17, 0.16, ORO, 0.12)
    # guirnaldas en las esquinas del plafón
    for g in range(3):
        cx, cy = 1.56 - 0.26 * g * (g < 2) - 0.0, 1.56 - 0.26 * (g == 2) - 0.0
        rr, aa = np.hypot(ax - cx, ay - cy), np.arctan2(ay - cy, ax - cx)
        R.capa(rr - 0.085 - 0.022 * np.cos(aa * 5 + g), 0.070, (CORAL, ORO, ORO)[g], 0.05)
        R.capa(rr - 0.030, 0.085, CREMAT, 0.025)
    for s, (cx, cy) in enumerate(((1.60, 1.12), (1.12, 1.60))):
        R.capa(np.hypot((ax - cx) * (1.8 if s == 0 else 0.8), (ay - cy) * (0.8 if s == 0 else 1.8)) - 0.075, 0.050, MENTA, 0.04)
    return talla(R, z, 0.0 * x - 1)


def alfombrac(p):
    """alfombra persa de la sala: campo granate con medallón, cenefa crema y azul y flecos; 3.6 x 3.0 m"""
    x, y, z = p
    R = Relieve(x.shape, BURD)
    ax, ay = np.abs(x), np.abs(y)
    R.h = (0.022 + 0.0022 * np.sin(x * 210) * np.sin(y * 210)).astype(F)
    b = np.minimum(1.70 - ax, 1.50 - ay)  # distancia al borde
    for d0, d1, m in ((0.0, 0.05, NOCHE), (0.05, 0.09, ORO), (0.09, 0.36, CREMA), (0.36, 0.41, ORO), (0.41, 0.47, TEAL)):
        R.m = np.where((b >= d0) & (b < d1), m, R.m).astype(np.int8)
    # flores de la cenefa
    t = np.where((1.70 - ax) < (1.50 - ay), y, x)
    ut = ((t / 0.30 + 0.5) % 1 - 0.5) * 0.30
    vv = b - 0.225
    r, a = np.hypot(ut, vv), np.arctan2(vv, ut)
    fl = (b > 0.09) & (b < 0.36)
    R.m = np.where(fl & (r < 0.066 + 0.022 * np.cos(a * 5)), BURD, R.m).astype(np.int8)
    R.m = np.where(fl & (r < 0.026), ORO, R.m).astype(np.int8)
    R.m = np.where(fl & (np.hypot((np.abs(ut) - 0.115) * 1.6, vv) < 0.045), TEAL2, R.m).astype(np.int8)
    # medallón y esquinas
    r, a = np.hypot(x / 1.25, y), np.arctan2(y, x / 1.25)
    for r0, m in ((0.86, ORO), (0.82, NOCHE), (0.66, ORO), (0.62, TEAL), (0.40, CREMA), (0.36, BURD), (0.17, ORO), (0.12, CREMA)):
        R.m = np.where(r < r0 * (1 + 0.10 * np.cos(a * (8 if r0 > 0.45 else 12)) * (r0 > 0.3)), m, R.m).astype(np.int8)
    ua = ((a / (2 * np.pi) * 16) % 1 - 0.5) * 2 * np.pi / 16 * 0.74
    R.m = np.where((np.hypot(ua, r - 0.745) < 0.045) & (r < 0.80) & (r > 0.68), CORAL, R.m).astype(np.int8)
    ua = ((a / (2 * np.pi) * 8) % 1 - 0.5) * 2 * np.pi / 8 * 0.52
    R.m = np.where(np.hypot(ua * 0.8, r - 0.515) < 0.070, CREMA, R.m).astype(np.int8)
    R.m = np.where(np.hypot(ua * 0.8, r - 0.515) < 0.034, CORAL, R.m).astype(np.int8)
    ce = np.hypot(ax - 1.23, ay - 1.03)
    R.m = np.where((ce < 0.36) & (b > 0.47), TEAL, np.where((ce < 0.40) & (b > 0.47), ORO, R.m)).astype(np.int8)
    R.m = np.where((np.hypot(ax - 1.10, ay - 0.90) < 0.085) & (b > 0.47), CREMA, R.m).astype(np.int8)
    sue = (b > 0.47) & (R.m == BURD) & (np.hypot(((x / 0.24) % 1 - 0.5) * 0.24, ((y / 0.24) % 1 - 0.5) * 0.24) < 0.022)
    R.m = np.where(sue, ORO, R.m).astype(np.int8)
    # flecos a los lados
    fq = ax > 1.70
    R.h = np.where(fq, 0.012 + 0.006 * np.cos(y * 2 * np.pi / 0.035), R.h).astype(F)
    R.m = np.where(fq, CREMA, R.m).astype(np.int8)
    borde = np.maximum(ax - 1.79 + 0.02 * np.cos(y * 2 * np.pi / 0.07), ay - 1.50)
    return talla(R, z, borde, 0.012)


def gondolac(p):
    """la góndola: dos bancos de respaldo alto enfrentados, tapizados en terciopelo, con cisnes de oro en las puntas, el suelo de tablas y las
    cuatro barras que suben al eje. El eje está en (0, 0, 0); el suelo, a 1.95 por debajo"""
    x, y, z = p
    P = Pieza(x.shape)
    ax, az = np.abs(x), np.abs(z)
    yf = -1.95
    # suelo en forma de barca: tablas de roble con canto rojo y moldura de oro
    borde = np.maximum(ax - 1.22, az - 0.60)
    sube = 0.10 * ss(0.85, 1.32, ax)
    P.mas(np.maximum(np.maximum(ax - 1.28, az - 0.62), np.abs(y - yf - sube) - 0.045), BURD, 0.006)
    tab = np.maximum(np.maximum(ax - 1.24, az - 0.58), np.abs(y - yf - sube - 0.045) - 0.012)
    P.mas(tab, ROBLE)
    k = np.abs(((x / 0.17) % 1) - 0.5)
    P.menos(np.maximum(tab - 0.010, (0.47 - k) * 0.17), 0.003, NOGAL2)
    P.mas(np.maximum(np.maximum(np.abs(np.maximum((ax - 1.28) * 1.0, az - 0.62)) - 0.022, np.abs(y - yf - sube) - 0.028), 0 * x - 1), ORO, 0.010)
    _ = borde
    # panza de barca debajo, con costillas de oro
    pz = np.maximum(np.hypot(x / 1.24, (y - yf + 0.02) / 0.24, dtype=F) - 1, az / 0.58 - 1) * 0.20
    P.mas(np.maximum(pz, y - yf), BURD2, 0.02)
    for xx in (0.0, 0.42, 0.84):
        yb = -0.24 * np.sqrt(max(0.0, 1 - (xx / 1.24) ** 2)) - 0.02
        P.mas(np.maximum(np.maximum(np.abs(ax - xx) - 0.026, np.abs(pz) - 0.022), y - yf), ORO, 0.008)
        _ = yb
    # bancos: asiento de botones y respaldo que se curva hacia fuera
    for s in (-1, 1):
        u = s * x  # 0 en el centro, crece hacia la punta
        P.mas(cajar((u, y, z), (0.93, yf + 0.235, 0), (0.26, 0.19, 0.555), 0.03), NOGAL, 0.006)
        P.mas(np.maximum(np.maximum(np.abs(rect(z, y, 0, yf + 0.235, 0.80, 0.20, 0.03)) - 0.012, np.abs(u - 0.67) - 0.014), 0 * x - 1), ORO, 0.006)
        bo = 0.012 * np.cos(z * 2 * np.pi / 0.27) * np.cos((u - 0.93) * 2 * np.pi / 0.26)
        P.mas(cajar((u, y - bo, z), (0.90, yf + 0.455, 0), (0.29, 0.060, 0.56), 0.055), BURD, 0.008)
        q = u - 1.17 - 0.16 * ss(yf + 0.45, yf + 1.35, y) ** 1.4
        alto = yf + 1.30 + 0.12 * np.cos(np.clip(z / 0.60, -1, 1) * np.pi / 2)
        d = np.maximum(np.maximum(np.abs(q) - 0.045, az - 0.575), np.maximum(y - alto, yf + 0.40 - y))
        P.mas(d, NOGAL, 0.012)
        a, b = z / 0.23, (y - yf) / 0.23
        cap2 = 0.020 * np.abs(np.sin(np.pi * (a + b) / 1.0) * np.sin(np.pi * (a - b) / 1.0)) ** 0.5
        d2 = np.maximum(np.maximum(np.abs(q + 0.060) - 0.028 - cap2, az - 0.505), np.maximum(y - alto + 0.075, yf + 0.52 - y))
        P.mas(d2, BURD, 0.006)
        # canto de oro del respaldo, rematado en voluta
        ca = np.maximum(np.maximum(az - 0.575, y - alto), yf + 0.42 - y)
        P.mas(np.hypot(np.maximum(np.abs(ca) - 0.0, 0), np.maximum(np.abs(q) - 0.045, 0)) - 0.026, ORO, 0.010)
        P.mas(esf((u, y, z), (1.335, yf + 1.50, 0), 0.075), ORO, 0.02)
        for i in range(-2, 3):  # concha en lo alto
            P.mas(cap((u, y, z), (1.325, yf + 1.36, 0), (1.345, yf + 1.50 - 0.022 * i * i, 0.075 * i), 0.030, 0.034), ORO, 0.010)
        # brazos con voluta a los dos lados
        for t in (-1, 1):
            P.mas(tira((u, y, z), [(1.15, yf + 0.86, t * 0.585), (0.86, yf + 0.90, t * 0.60), (0.64, yf + 0.83, t * 0.60)], [0.036, 0.034, 0.040], 0.02), ORO, 0.010)
            P.mas(cap((u, y, z), (0.66, yf + 0.44, t * 0.585), (0.645, yf + 0.82, t * 0.60), 0.026, 0.030), ORO, 0.012)
            P.mas(np.maximum(np.abs(np.hypot(u - 0.63, y - yf - 0.80) - 0.052) - 0.020, np.abs(z - t * 0.60) - 0.034), ORO, 0.008)
        # el cisne de la proa: cuello en S y cabeza, por fuera del respaldo
        cu = [(1.24, yf + 0.06, 0), (1.44, yf + 0.18, 0), (1.52, yf + 0.40, 0), (1.44, yf + 0.60, 0), (1.45, yf + 0.78, 0)]
        P.mas(tira((u, y, z), cu, [0.095, 0.085, 0.066, 0.054, 0.052], 0.03), CREMAT, 0.03)
        P.mas(elip((u, y, z), (1.485, yf + 0.82, 0), (0.082, 0.062, 0.058)), CREMAT, 0.02)
        P.mas(cap((u, y, z), (1.54, yf + 0.81, 0), (1.635, yf + 0.765, 0), 0.030, 0.014), NARANJA, 0.008)
        for t in (-1, 1):
            P.mas(esf((u, y, z), (1.51, yf + 0.845, t * 0.050), 0.015), OJO, 0.002)
            for j in range(4):  # ala pegada al costado
                P.mas(elip((u, y - 0.10 * (u - 1.2), z), (1.28 - 0.085 * j, yf + 0.13 + 0.035 * j, t * (0.30 + 0.09 * j)), (0.15, 0.045, 0.085)), CREMAT, 0.012)
    # las cuatro barras retorcidas de latón y el travesaño de arriba
    for t in (-1, 1):
        for s in (-1, 1):
            a, b = (s * 1.02, yf + 0.03, t * 0.655), (s * 0.10, -0.03, t * 0.655)
            d = cap(p, a, b, 0.024)
            tt = (y - a[1]) / (b[1] - a[1])
            P.mas(d + 0.0045 * np.sin(tt * 118 + 1.0 * np.arctan2(z - t * 0.655, x - (a[0] + (b[0] - a[0]) * tt))), LATON, 0.004)
            for f in (0.30, 0.66):
                c = tuple(a[i] + (b[i] - a[i]) * f for i in range(3))
                P.mas(esf(p, c, 0.044), ORO, 0.012)
            P.mas(esf(p, a, 0.058), ORO, 0.014)
        P.mas(np.maximum(np.hypot(x, y) - 0.15, np.abs(z - t * 0.655) - 0.045), LATON, 0.012)
        P.mas(np.maximum(np.abs(np.hypot(x, y) - 0.115) - 0.014, np.abs(np.abs(z - t * 0.655) - 0.045) - 0.010), ORO, 0.006)
    P.mas(np.maximum(np.hypot(x, y) - 0.052, az - 0.66), HIERRO, 0.01)
    return P


def cuboc(p):
    """el sol de oro que tapa la punta del eje, con cara (el centro de todos los giros); 0.62 m, mira a +z"""
    x, y, z = p
    P = Pieza(x.shape)
    r, a = np.hypot(x, y), np.arctan2(y, x)
    n = 16
    fa = (a / (2 * np.pi) * n) % 1 - 0.5
    lar = np.where(np.floor(a / (2 * np.pi) * n) % 2 == 0, 0.31, 0.255)
    tt = np.clip((r - 0.12) / (lar - 0.12), 0, 1)
    an = np.abs(fa + 0.10 * np.sin(tt * 5) * (lar < 0.3)) * 2 * np.pi / n * r
    P.mas(np.maximum(np.maximum(an - 0.040 * (1 - tt) ** 0.8, r - lar), np.abs(z - 0.02) - 0.020 * (1.2 - tt)) * 0.8, NARANJA, 0.006)
    P.m = np.where((lar > 0.3) & (P.m == NARANJA), ORO, P.m).astype(np.int8)
    P.mas(elip(p, (0, 0, 0.03), (0.165, 0.165, 0.085)), ORO, 0.012)
    P.mas(np.maximum(np.abs(r - 0.165) - 0.016, np.abs(z - 0.03) - 0.030), LATON, 0.008)
    for s in (-1, 1):
        P.mas(elip(p, (s * 0.058, 0.032, 0.108), (0.026, 0.032, 0.020)), CREMAT, 0.004)
        P.mas(esf(p, (s * 0.052, 0.028, 0.124), 0.014), OJO, 0.002)
        P.mas(tira(p, [(s * 0.024, 0.092, 0.104), (s * 0.058, 0.104, 0.098), (s * 0.094, 0.082, 0.088)], [0.010, 0.012, 0.007], 0.006), NARANJA, 0.004)
        P.mas(elip(p, (s * 0.090, -0.020, 0.094), (0.030, 0.024, 0.018)), CORAL, 0.010)
    P.mas(elip(p, (0, -0.002, 0.120), (0.020, 0.026, 0.024)), ORO, 0.010)
    boca = np.maximum(np.hypot(x / 1.25, y + 0.045) - 0.054, y + 0.040)
    P.menos(np.maximum(boca, 0.070 - z), 0.004, GRANATE)
    P.mas(np.maximum(np.maximum(np.abs(boca) - 0.007, y + 0.036), np.abs(z - 0.096 + 1.4 * (r * r)) - 0.014), NARANJA, 0.004)
    return P


def pianov(p):
    """piano de pared victoriano con teclas, partitura, candelabros y cuatro escuadras que lo atornillan al suelo; 1.56 x 1.42 x 0.72 m"""
    x, y, z = p
    P = Pieza(x.shape)
    ax = np.abs(x)
    P.mas(cajar(p, (0, 0.70, -0.14), (0.74, 0.60, 0.17), 0.025), NOGAL, 0.004)
    P.mas(cajar(p, (0, 1.325, -0.13), (0.79, 0.032, 0.215), 0.02), NOGAL2, 0.006)
    P.mas(cajar(p, (0, 0.065, -0.10), (0.78, 0.065, 0.24), 0.02), NOGAL2, 0.006)
    # paneles: el de arriba, con celosía de oro y tela granate; el de abajo, liso con moldura
    for cy, w, h, m in ((1.055, 1.20, 0.36, BURD), (0.36, 1.24, 0.36, NOGAL2)):
        d = rect(x, y, 0, cy, w, h, 0.03)
        P.mas(np.maximum(np.abs(d) - 0.018, np.abs(z - 0.035) - 0.020), ORO, 0.006)
        P.mas(np.maximum(d + 0.014, np.abs(z - 0.022) - 0.016), m)
    d = rect(x, y, 0, 1.055, 1.18, 0.34, 0.02)
    cel = np.minimum(np.abs(((x + y) / 0.085) % 1 - 0.5), np.abs(((x - y) / 0.085) % 1 - 0.5)) * 0.06
    P.mas(np.maximum(np.maximum(cel - 0.0045, d), np.abs(z - 0.042) - 0.010), ORO)
    v = np.minimum(_voluta(ax, y, 0.16, 0.36, 0.105, 1), _voluta(ax, y, 0.36, 0.34, 0.075, -1))
    P.mas(np.maximum(v, np.abs(z - 0.040) - 0.014), ORO, 0.004)
    # teclado
    P.mas(cajar(p, (0, 0.735, 0.20), (0.765, 0.040, 0.20), 0.015), NOGAL2, 0.006)
    P.mas(np.maximum(np.abs(cajar(p, (0, 0.735, 0.20), (0.765, 0.040, 0.20), 0.015)) - 0.006, np.abs(y - 0.735) - 0.010), ORO)
    kt = cajar(p, (0, 0.787, 0.235), (0.62, 0.020, 0.135), 0.006)
    P.mas(kt, CREMA3)
    n = 30
    f = (x / 0.62 + 1) * n / 2
    P.menos(np.maximum(kt - 0.008, (0.45 - np.abs(f % 1 - 0.5)) * 0.041), 0.002, NEGRO)
    i = np.round(f)
    neg = np.isin(i.astype(int) % 7, (1, 2, 4, 5, 6)) & (i > 0) & (i < n)
    P.mas(np.where(neg, cajar((((f - i) * 0.0413), y, z), (0, 0.818, 0.180), (0.0125, 0.020, 0.080), 0.005), 9.0), NEGRO)
    for s in (-1, 1):
        P.mas(cajar(p, (s * 0.69, 0.80, 0.215), (0.062, 0.050, 0.175), 0.03), NOGAL, 0.008)
        # patas torneadas
        ro = np.hypot(ax - 0.665, z - 0.335)
        pf = perfil(y, [0.10, 0.14, 0.20, 0.30, 0.42, 0.52, 0.60, 0.66, 0.70], [0.070, 0.070, 0.040, 0.050, 0.075, 0.060, 0.036, 0.058, 0.062])
        P.mas(np.maximum((ro - pf) * 0.8, np.maximum(0.09 - y, y - 0.70)), NOGAL, 0.006)
        P.mas(cajar((ax, y, z), (0.665, 0.055, 0.20), (0.072, 0.055, 0.215), 0.025), NOGAL2, 0.01)
        # candelabro de latón con su vela de cristal
        c = (s * 0.60, 1.07, 0.05)
        P.mas(tira(p, [c, (s * 0.60, 1.03, 0.16), (s * 0.60, 1.10, 0.20)], [0.018, 0.016, 0.018], 0.01), LATON, 0.006)
        P.mas(elip(p, (s * 0.60, 1.115, 0.20), (0.046, 0.014, 0.046)), LATON, 0.004)
        P.mas(cap(p, (s * 0.60, 1.12, 0.20), (s * 0.60, 1.20, 0.20), 0.020), CREMA3, 0.002)
        P.mas(elip(p, (s * 0.60, 1.262, 0.20), (0.036, 0.054, 0.036)), LUZ, 0.002)
    # atril con partitura abierta
    Y = y - 0.985
    zz = z - 0.075 + 0.16 * Y
    P.mas(np.maximum(np.maximum(ax - 0.27, np.abs(Y) - 0.150), np.abs(zz) - 0.010 - 0.012 * np.exp(-((ax - 0.13) / 0.08) ** 2)), CREMA3)
    P.m = np.where((np.abs((Y / 0.050) % 1 - 0.5) < 0.09) & (ax < 0.24) & (ax > 0.025) & (P.m == CREMA3) & (z > 0.06) & (np.abs(Y) < 0.125), NEGRO, P.m).astype(np.int8)
    nx, ny = np.floor(x / 0.040), np.floor(Y / 0.050)
    q = np.hypot(x - (nx + 0.5) * 0.040, (Y - (ny + 0.2 + 0.6 * azar(nx, ny)) * 0.050) * 1.2)
    P.m = np.where((q < 0.0105) & (azar(nx, ny, 3) < 0.72) & (ax < 0.23) & (ax > 0.04) & (P.m == CREMA3) & (z > 0.06) & (np.abs(Y) < 0.12), NEGRO, P.m).astype(np.int8)
    P.mas(cajar(p, (0, 0.835, 0.115), (0.29, 0.012, 0.030), 0.008), ORO, 0.004)
    # busto y metrónomo arriba, cada uno con su tornillo
    P.mas(np.maximum(np.abs(x - 0.42) - 0.085 + 0.20 * (y - 1.355), np.maximum(np.abs(z + 0.12) - 0.070 + 0.16 * (y - 1.355), np.abs(y - 1.46) - 0.105)) * 0.9, ROBLE, 0.006)
    P.mas(tira(p, [(0.42, 1.39, -0.045), (0.47, 1.60, -0.06)], [0.008, 0.007]), LATON)
    P.mas(esf(p, (0.46, 1.555, -0.055), 0.018), ORO, 0.003)
    P.mas(elip(p, (-0.40, 1.375, -0.12), (0.085, 0.020, 0.075)), CREMA3, 0.004)
    P.mas(cap(p, (-0.40, 1.38, -0.12), (-0.40, 1.44, -0.12), 0.036, 0.030), CREMA3, 0.012)
    P.mas(elip(p, (-0.40, 1.455, -0.12), (0.090, 0.050, 0.060)), CREMA3, 0.02)
    P.mas(elip(p, (-0.40, 1.560, -0.110), (0.058, 0.074, 0.062)), CREMA3, 0.012)
    P.mas(motas(p, np.array([(-0.40 + 0.066 * np.cos(t), 1.595 + 0.030 * np.sin(2 * t), -0.125 + 0.050 * np.sin(t)) for t in np.linspace(0, 6.28, 9)[:-1]] + [(-0.40, 1.635, -0.12)], F), np.full(9, 0.030, F), 0.012, 4, 0.5), CREMA3, 0.008)
    P.mas(esf(p, (-0.40, 1.553, -0.045), 0.015), CREMA3, 0.008)
    # escuadras y tornillos
    for s in (-1, 1):
        _escuadra(P, p, s * 0.78, 0.02, s, 'x', 0.20, 0.060)
        _escuadra(P, p, s * 0.42, 0.145, 1, 'z', 0.20, 0.055)
    for s in (-1, 1):
        P.mas(cajar(p, (s * 0.755, 1.24, -0.14), (0.016, 0.020, 0.20), 0.004), HIERRO, 0.003)
    return P


def cocheb(p):
    """cochecito de bebé victoriano: capota granate con volantes, cesto de mimbre, ruedas de radios, un osito con cinturón y las ruedas
    atornilladas al suelo con abrazaderas; 1.25 x 1.25 x 0.62 m, la capota a la izquierda"""
    x, y, z = p
    P = Pieza(x.shape)
    az = np.abs(z)
    # cesto en forma de barca
    yc = 0.70
    fondo = np.hypot((x - 0.05) / 0.50, (y - yc - 0.12) / 0.34)
    d = np.maximum(np.maximum((fondo - 1) * 0.30, az - 0.245 + 0.10 * np.clip(yc + 0.12 - y, 0, 1)), y - yc - 0.10)
    tr = 0.006 * np.sin((x + (np.floor(y / 0.035) % 2) * 0.035) * 2 * np.pi / 0.07) * np.sin(y * 2 * np.pi / 0.070)
    P.mas(d - tr, CREMAT, 0.004)
    P.menos(np.maximum(np.maximum((np.hypot((x - 0.05) / 0.455, (y - yc - 0.12) / 0.29) - 1) * 0.27, az - 0.205), 0 * x - 1), 0.006, BURD2)
    bo = np.maximum(np.abs(x - 0.05) - 0.495, az - 0.245)
    P.mas(np.hypot(bo, y - yc - 0.10) - 0.024, ORO, 0.006)
    # colchón y manta
    P.mas(np.maximum(elip(p, (0.10, yc + 0.045, 0), (0.42, 0.085, 0.205)), az - 0.21), CELESTE, 0.01)
    P.m = np.where((P.m == CELESTE) & ((np.floor(x / 0.085) + np.floor(z / 0.085)) % 2 == 0), CREMA3, P.m).astype(np.int8)
    # capota de gajos
    cx, cy = -0.16, yc + 0.10
    a = np.arctan2(y - cy, x - cx)
    r = np.sqrt((x - cx) ** 2 + (y - cy) ** 2)
    zz = np.sqrt((r / 0.44) ** 2 + (z / 0.30) ** 4)
    gajo = 0.018 * np.abs(np.sin((a - 1.05) * 180 / np.pi / 34 * np.pi)) ** 0.6
    cap2 = np.maximum((zz - 1) * 0.36 - gajo, -(zz - 0.90) * 0.36)
    cap2 = np.maximum(cap2, np.maximum(cy - 0.02 - y - 0.0 * x, (np.cos(1.05) * (y - cy) * -1 + np.sin(1.05) * (x - cx)) * 1.0 - 0.0))
    P.mas(cap2, BURD, 0.004)
    for k in range(4):  # varillas y borlas
        an = 1.05 + k * 34 * np.pi / 180
        n = (np.cos(an), np.sin(an))
        d = np.maximum(np.abs(-(x - cx) * n[1] + (y - cy) * n[0]) - 0.010, np.maximum(np.abs((zz - 1.02) * 0.36) - 0.014, -((x - cx) * n[0] + (y - cy) * n[1])))
        P.mas(np.maximum(d, cy - y), ORO, 0.003)
    for t in np.linspace(-1, 1, 9):  # volante de encaje en la boca de la capota
        q = 0.44 * np.sqrt(max(0.0, 1 - (abs(t) ** 4)))
        P.mas(esf(p, (cx + (q + 0.012) * np.cos(1.02), cy + (q + 0.012) * np.sin(1.02), t * 0.30), 0.040), CREMA3, 0.012)
    P.mas(np.maximum(np.hypot(x - cx, y - cy) - 0.032, np.abs(az - 0.285) - 0.020), ORO, 0.004)
    # el osito, sentado y con cinturón
    ox, oy = 0.24, yc + 0.20
    P.mas(elip(p, (ox, oy, 0), (0.105, 0.125, 0.095)), PELUCHE, 0.02)
    P.mas(elip(p, (ox + 0.035, oy + 0.0, 0), (0.090, 0.090, 0.070)), PELUCHE2, 0.008)
    P.mas(esf(p, (ox + 0.012, oy + 0.205, 0), 0.108), PELUCHE, 0.02)
    P.mas(elip(p, (ox + 0.095, oy + 0.180, 0), (0.050, 0.042, 0.052)), PELUCHE2, 0.012)
    P.mas(elip(p, (ox + 0.143, oy + 0.196, 0), (0.016, 0.014, 0.020)), OJO, 0.003)
    for t in (-1, 1):
        P.mas(np.maximum(np.hypot(x - ox + 0.010, y - oy - 0.292) - 0.045, np.abs(z - t * 0.075) - 0.024), PELUCHE, 0.014)
        P.mas(esf(p, (ox + 0.103, oy + 0.232, t * 0.042), 0.0155), OJO, 0.002)
        P.mas(cap(p, (ox + 0.02, oy + 0.070, t * 0.095), (ox + 0.125, oy + 0.010, t * 0.135), 0.040, 0.036), PELUCHE, 0.014)
        P.mas(cap(p, (ox + 0.05, oy - 0.085, t * 0.060), (ox + 0.190, oy - 0.055, t * 0.090), 0.044, 0.044), PELUCHE, 0.014)
        P.mas(np.maximum(np.hypot(y - oy + 0.050, z - t * 0.092) - 0.034, np.abs(x - ox - 0.232) - 0.010), PELUCHE2, 0.004)
    cin = np.abs(y - oy - 0.005 - 0.25 * (np.abs(z) - 0.05)) - 0.020
    P.mas(np.maximum(cin, np.abs(elip(p, (ox, oy, 0), (0.115, 0.135, 0.108))) - 0.010), CUERO, 0.003)
    P.mas(np.maximum(np.abs(rect(z, y, 0, oy, 0.075, 0.062, 0.01)) - 0.010, np.abs(x - ox - 0.125) - 0.012), LATON, 0.002)
    # ballestas y ruedas
    for t in (-1, 1):
        P.mas(tira(p, [(-0.42, yc - 0.06, t * 0.19), (-0.30, 0.45, t * 0.21), (0.02, 0.36, t * 0.215), (0.36, 0.42, t * 0.21), (0.50, yc - 0.06, t * 0.19)], [0.016, 0.018, 0.020, 0.018, 0.016], 0.02), HIERRO, 0.006)
        for cx2, R in ((-0.30, 0.300), (0.36, 0.235)):
            q = np.hypot(x - cx2, y - R)
            an = np.arctan2(y - R, x - cx2)
            zz2 = z - t * 0.265
            P.mas(np.hypot(q - R + 0.016, zz2 * 0.8) - 0.018, NEGRO, 0.004)
            P.mas(np.hypot(q - R + 0.044, zz2 * 0.8) - 0.015, ORO, 0.004)
            nr = 12
            fa = ((an / (2 * np.pi) * nr) % 1 - 0.5) * 2 * np.pi / nr * q
            P.mas(np.maximum(np.hypot(fa, zz2) - 0.0095, q - R + 0.04), ORO, 0.004)
            P.mas(np.maximum(q - 0.040, np.abs(zz2) - 0.030), LATON, 0.006)
            P.mas(np.maximum(np.maximum(np.abs(q - R + 0.020) - 0.034, np.abs(zz2) - 0.040), np.abs(np.abs(x - cx2) - 0.0) - 0.034 - 0.0) + (y > 0.12) * 9.0, HIERRO, 0.003)  # abrazadera
            P.mas(cajar(p, (cx2, 0.012, t * 0.265), (0.115, 0.012, 0.050), 0.004), HIERRO, 0.004)
            for s in (-1, 1):
                _perno(P, p, (cx2 + s * 0.080, 0.030, t * 0.265), 0.022)
    for cx2, R in ((-0.30, 0.300), (0.36, 0.235)):
        P.mas(np.maximum(np.hypot(x - cx2, y - R) - 0.017, az - 0.27), HIERRO, 0.004)
        P.mas(cap(p, (cx2, R, 0.20), (cx2 + 0.02, 0.44, 0.205), 0.014), HIERRO, 0.004)
    # manillar
    for t in (-1, 1):
        P.mas(tira(p, [(0.48, yc + 0.04, t * 0.22), (0.66, yc + 0.22, t * 0.22), (0.76, yc + 0.27, t * 0.22)], [0.015, 0.015, 0.016], 0.02), HIERRO, 0.006)
    P.mas(np.maximum(np.hypot(x - 0.765, y - yc - 0.275) - 0.027, az - 0.255), ROBLE, 0.006)
    return P


def mesav(p):
    """velador redondo con tapete de encaje, quinqué de cristal rosa, tetera y tazas con cuerdas y tornillos; 0.98 m de ancho, 1.36 de alto"""
    x, y, z = p
    P = Pieza(x.shape)
    r, a = np.hypot(x, z), np.arctan2(z, x)
    P.mas(np.maximum(r - 0.46, np.abs(y - 0.735) - 0.022), NOGAL, 0.006)
    P.mas(np.hypot(np.maximum(r - 0.455, 0) + 0 * r, y - 0.735) - 0.024 + (r < 0.44) * 0.5, ORO, 0.004)
    # tapete: cae en ondas con puntilla
    on = 0.022 * np.cos(a * 14)
    cae = np.maximum(np.maximum(np.abs(r - 0.482 - on - 0.10 * (0.76 - y)) - 0.012, y - 0.772), 0.545 + 0.028 * np.abs(np.sin(a * 21)) - y)
    P.mas(cae, CREMA3, 0.004)
    P.mas(np.maximum(r - 0.485 - on, np.abs(y - 0.768) - 0.012), CREMA3, 0.008)
    P.m = np.where((P.m == CREMA3) & (np.abs(y - 0.600) < 0.012) & (r > 0.44), BURD, P.m).astype(np.int8)
    P.m = np.where((P.m == CREMA3) & (np.abs(r - 0.40) < 0.012) & (y > 0.76), BURD, P.m).astype(np.int8)
    # pie torneado con cuatro garras
    pf = perfil(y, [0.12, 0.17, 0.24, 0.34, 0.44, 0.52, 0.60, 0.70], [0.115, 0.100, 0.050, 0.082, 0.105, 0.060, 0.050, 0.120])
    P.mas(np.maximum((r - pf) * 0.8, np.maximum(0.11 - y, y - 0.72)), NOGAL, 0.006)
    P.mas(np.maximum(np.abs(r - 0.108) - 0.014, np.abs(y - 0.44) - 0.018), ORO, 0.006)
    for k in range(4):
        t = np.pi / 4 + k * np.pi / 2
        c, s = np.cos(t), np.sin(t)
        P.mas(tira(p, [(0.05 * c, 0.24, 0.05 * s), (0.20 * c, 0.17, 0.20 * s), (0.32 * c, 0.055, 0.32 * s)], [0.050, 0.044, 0.048], 0.03), NOGAL2, 0.02)
        P.mas(elip(p, (0.335 * c, 0.042, 0.335 * s), (0.060, 0.040, 0.060)), ORO, 0.012)
        P.mas(cajar(p, (0.43 * c, 0.012, 0.43 * s), (0.090, 0.012, 0.090), 0.004), HIERRO, 0.004)
        _perno(P, p, (0.465 * c, 0.030, 0.465 * s), 0.030)
    # quinqué
    q = np.hypot(x + 0.02, z + 0.08)
    pf = perfil(y, [0.775, 0.80, 0.84, 0.90, 0.96, 1.00], [0.092, 0.088, 0.034, 0.078, 0.070, 0.036])
    P.mas(np.maximum((q - pf) * 0.8, np.maximum(0.775 - y, y - 1.00)), LATON, 0.004)
    an = np.arctan2(z + 0.08, x + 0.02)
    P.mas(elip((x + 0.02, y, z + 0.08), (0, 1.095, 0), (0.135, 0.105, 0.135)) - 0.007 * np.cos(an * 12), LUZ, 0.004)
    P.mas(np.maximum(np.abs(q - 0.050) - 0.010, np.abs(y - 1.255) - 0.075), CRISTAL, 0.004)
    P.mas(np.maximum(np.abs(q - 0.055 - 0.35 * np.maximum(y - 1.19, 0) * 0 - 0.012 * np.cos(an * 9)) - 0.012, np.abs(y - 1.192) - 0.014), CORAL, 0.004)
    # tetera y dos tazas
    tx, tz = 0.235, 0.06
    P.mas(elip(p, (tx, 0.862, tz), (0.095, 0.082, 0.095)), BLANCO, 0.006)
    P.mas(np.maximum(np.hypot(x - tx, z - tz) - 0.050, np.abs(y - 0.945) - 0.010), ORO, 0.004)
    P.mas(esf(p, (tx, 0.968, tz), 0.020), ORO, 0.004)
    P.mas(tira(p, [(tx + 0.07, 0.850, tz + 0.02), (tx + 0.125, 0.885, tz + 0.03), (tx + 0.150, 0.940, tz + 0.036)], [0.024, 0.018, 0.013], 0.01), BLANCO, 0.006)
    P.mas(np.maximum(np.abs(np.hypot(x - tx + 0.105, y - 0.868) - 0.046) - 0.011, np.abs(z - tz) - 0.013), BLANCO, 0.004)
    an = np.arctan2(z - tz, x - tx)
    P.m = np.where((P.m == BLANCO) & (np.abs(y - 0.862 - 0.012 * np.cos(an * 6)) < 0.020) & (np.hypot(x - tx, z - tz) > 0.085), CELESTE, P.m).astype(np.int8)
    for cx, cz in ((-0.26, 0.16), (0.03, 0.27)):
        q = np.hypot(x - cx, z - cz)
        P.mas(np.maximum(q - 0.085, np.abs(y - 0.786) - 0.008), BLANCO, 0.004)
        P.mas(np.maximum(np.abs(q - 0.050 - 0.10 * (y - 0.84)) - 0.010, np.abs(y - 0.832) - 0.040), BLANCO, 0.004)
        P.mas(np.maximum(q - 0.050, np.abs(y - 0.845) - 0.008), CUERO, 0.002)
        P.mas(np.maximum(np.abs(np.hypot(x - cx - 0.065, y - 0.834) - 0.024) - 0.008, np.abs(z - cz) - 0.009), BLANCO, 0.003)
        P.m = np.where((P.m == BLANCO) & (np.abs(y - 0.862) < 0.010) & (q < 0.075), ROJO, P.m).astype(np.int8)
        # la tira de hierro que las sujeta
        P.mas(np.maximum(np.maximum(np.abs(np.abs(x - cx) - 0.098) - 0.024, np.abs(z - cz) - 0.022), np.abs(y - 0.790) - 0.010), HIERRO, 0.003)
        for s in (-1, 1):
            _perno(P, p, (cx + s * 0.105, 0.802, cz), 0.013)
    return P


def relojc(p):
    """reloj de caja alta con péndulo y sol, atornillado a la pared y al suelo; 0.66 x 2.42 x 0.42 m"""
    x, y, z = p
    P = Pieza(x.shape)
    ax = np.abs(x)
    P.mas(cajar(p, (0, 0.24, 0), (0.29, 0.24, 0.185), 0.02), NOGAL, 0.004)
    P.mas(cajar(p, (0, 0.95, -0.01), (0.215, 0.50, 0.150), 0.02), NOGAL, 0.02)
    P.mas(cajar(p, (0, 1.83, 0), (0.285, 0.33, 0.185), 0.02), NOGAL, 0.004)
    for yy, w in ((0.045, 0.325), (0.485, 0.310), (1.485, 0.315), (2.165, 0.330)):
        P.mas(cajar(p, (0, yy, 0), (w, 0.030, 0.205), 0.018), NOGAL2, 0.006)
    # frontón partido con bola
    f = np.maximum(np.abs(np.hypot(ax - 0.30, (y - 2.175) * 1.05) - 0.215) - 0.045, np.maximum(2.18 - y, ax - 0.315))
    P.mas(np.maximum(np.maximum(np.hypot(ax - 0.33, y - 2.18) - 0.25, 0.085 - ax + 0.0 * y) * 0.9, np.maximum(np.maximum(2.17 - y, ax - 0.31), np.abs(z - 0.06) - 0.11)), NOGAL, 0.006)
    _ = f
    P.mas(np.maximum(np.maximum(np.abs(np.hypot(ax - 0.33, y - 2.18) - 0.25) - 0.020, 0.075 - ax), np.maximum(np.maximum(2.17 - y, ax - 0.32), np.abs(z - 0.06) - 0.13)), ORO, 0.005)
    P.mas(cap(p, (0, 2.18, 0.07), (0, 2.29, 0.07), 0.030, 0.022), ORO, 0.008)
    P.mas(esf(p, (0, 2.345, 0.07), 0.058), ORO, 0.010)
    # esfera
    r, a = np.hypot(x, y - 1.83), np.arctan2(y - 1.83, x)
    P.mas(np.maximum(np.abs(r - 0.232) - 0.024, np.abs(z - 0.190) - 0.030), ORO, 0.006)
    P.mas(np.maximum(r - 0.225, np.abs(z - 0.180) - 0.020), CREMA3)
    fa = ((a / (2 * np.pi) * 12) % 1)
    fa = np.minimum(fa, 1 - fa) * 2 * np.pi / 12 * r
    P.mas(np.maximum(np.maximum(fa - 0.0115, np.abs(r - 0.180) - 0.026), np.abs(z - 0.200) - 0.008), NEGRO)
    P.mas(np.maximum(np.abs(r - 0.105) - 0.005, np.abs(z - 0.200) - 0.006), ORO)
    for an, l, g in ((np.pi * 0.62, 0.165, 0.013), (np.pi * 0.20, 0.115, 0.017)):
        P.mas(tira(p, [(0, 1.83, 0.214), (l * np.cos(an), 1.83 + l * np.sin(an), 0.214)], [g, 0.006]), NEGRO, 0.004)
    P.mas(esf(p, (0, 1.83, 0.214), 0.026), ORO, 0.004)
    for s in (-1, 1):
        for t in (-1, 1):
            q, b = np.hypot(x - s * 0.235, y - 1.83 - t * 0.265), np.arctan2(y - 1.83 - t * 0.265, x - s * 0.235)
            P.mas(np.maximum(q - 0.038 - 0.010 * np.cos(b * 5), np.abs(z - 0.186) - 0.016), ORO, 0.006)
        ro = np.hypot(ax - 0.255, z - 0.185)
        P.mas(np.maximum(ro - 0.024 - 0.006 * np.sin(y * 60 + np.arctan2(z - 0.185, ax - 0.255)), np.abs(y - 1.83) - 0.29), ORO, 0.004)
    # la puerta con el péndulo detrás del cristal
    d = rect(x, y, 0, 0.96, 0.30, 0.84, 0.05)
    P.menos(np.maximum(d, 0.090 - z), 0.006, NOCHE)
    P.mas(np.maximum(np.abs(d) - 0.018, np.abs(z - 0.142) - 0.016), ORO, 0.005)
    P.mas(tira(p, [(0, 1.36, 0.118), (0.035, 0.80, 0.118)], [0.011, 0.011]), LATON)
    P.mas(elip(p, (0.037, 0.755, 0.120), (0.085, 0.085, 0.026)), ORO, 0.004)
    P.mas(elip(p, (0.037, 0.755, 0.140), (0.045, 0.045, 0.014)), LATON, 0.004)
    for s in (-1, 1):
        P.mas(np.maximum(np.hypot(x - s * 0.095, z - 0.112) - 0.026, np.abs(y - 1.14 + 0.09 * s) - 0.090), LATON, 0.004)
        P.mas(np.maximum(np.hypot(x - s * 0.095, z - 0.112) - 0.004, np.maximum(1.10 - y, y - 1.37)), HIERRO)
    d = rect(x, y, 0, 0.265, 0.40, 0.28, 0.02)
    P.mas(np.maximum(np.abs(d) - 0.012, np.abs(z - 0.186) - 0.012), ORO, 0.004)
    P.mas(np.maximum(np.abs(x) / 0.15 + np.abs(y - 0.265) / 0.10 - 1, 0) * 0.08 + np.maximum(np.abs(z - 0.186) - 0.014, -0.02) + (np.abs(x) / 0.15 + np.abs(y - 0.265) / 0.10 > 1) * 0.02, NOGAL2, 0.004)
    for s in (-1, 1):
        _escuadra(P, p, s * 0.325, 0.06, s, 'x', 0.17, 0.055)
    return P


def cajaf(p):
    """caja fuerte de hierro verde con filetes de oro, rueda y volante, sobre patas atornilladas; 0.80 x 1.06 x 0.62 m"""
    x, y, z = p
    P = Pieza(x.shape)
    ax = np.abs(x)
    P.mas(cajar(p, (0, 0.56, 0), (0.36, 0.44, 0.27), 0.03), VERDE, 0.004)
    for yy in (0.115, 1.010):
        P.mas(cajar(p, (0, yy, 0), (0.385, 0.030, 0.295), 0.012), HIERRO, 0.006)
    for h, m, g in ((0.0, ORO, 0.007), (0.030, ORO, 0.004)):
        d = rect(x, y, 0, 0.56, 0.58 - 2 * h, 0.72 - 2 * h, 0.05)
        P.mas(np.maximum(np.abs(d) - g, np.abs(z - 0.272) - 0.010), m)
    pu = rect(x, y, 0, 0.56, 0.64, 0.79, 0.04)
    P.menos(np.maximum(np.abs(pu) - 0.006, 0.255 - z), 0.002, NEGRO)
    for t in (-1, 1):  # bisagras
        P.mas(np.maximum(np.hypot(x + 0.335, z - 0.285) - 0.026, np.abs(y - 0.56 - t * 0.24) - 0.070), LATON, 0.006)
        P.mas(esf(p, (-0.335, 0.56 + t * 0.335, 0.285), 0.024), LATON, 0.006)
    # disco de la combinación y volante de cinco brazos
    r, a = np.hypot(x - 0.02, y - 0.74), np.arctan2(y - 0.74, x - 0.02)
    P.mas(np.maximum(r - 0.085, np.abs(z - 0.285) - 0.020), HIERRO, 0.006)
    P.mas(np.maximum(np.abs(r - 0.085) - 0.010, np.abs(z - 0.290) - 0.022), LATON, 0.004)
    fa = ((a / (2 * np.pi) * 20) % 1 - 0.5) * 2 * np.pi / 20 * r
    P.mas(np.maximum(np.maximum(np.abs(fa) - 0.0035, np.abs(r - 0.062) - 0.010), np.abs(z - 0.306) - 0.004), CREMA3)
    P.mas(np.maximum(r - 0.034, np.abs(z - 0.315) - 0.022), LATON, 0.006)
    r, a = np.hypot(x - 0.02, y - 0.47), np.arctan2(y - 0.47, x - 0.02)
    P.mas(np.maximum(r - 0.034, np.abs(z - 0.31) - 0.045), LATON, 0.008)
    for k in range(5):
        t = np.pi / 2 + k * 2 * np.pi / 5
        c = (0.02 + 0.135 * np.cos(t), 0.47 + 0.135 * np.sin(t), 0.335)
        P.mas(cap(p, (0.02, 0.47, 0.335), c, 0.013), LATON, 0.006)
        P.mas(esf(p, c, 0.027), LATON, 0.008)
    # ramo pintado, un gato de escayola encima y las patas con sus tornillos
    for s in (-1, 1):
        P.mas(np.maximum(_voluta(ax, y, 0.115, 0.265, 0.060, 1), np.abs(z - 0.272) - 0.008), ORO)
        for t in (-1, 1):
            P.mas(cap(p, (s * 0.31, 0.085, t * 0.215), (s * 0.34, 0.03, t * 0.235), 0.050, 0.036), HIERRO, 0.012)
            P.mas(cajar(p, (s * 0.385, 0.012, t * 0.235), (0.085, 0.012, 0.060), 0.004), HIERRO, 0.004)
            _perno(P, p, (s * 0.420, 0.030, t * 0.235), 0.028)
    return P


def butacav(p):
    """butaca de orejas de terciopelo con botones, faldón de flecos, tapete de ganchillo y patas atornilladas; 0.98 x 1.24 x 0.92 m"""
    x, y, z = p
    P = Pieza(x.shape)
    ax = np.abs(x)
    P.mas(cajar(p, (0, 0.30, 0.04), (0.37, 0.12, 0.35), 0.05), VERDE, 0.02)
    P.mas(cajar((x, y - 0.012 * np.cos(x * 8) * np.cos((z - 0.08) * 7), z), (0, 0.475, 0.10), (0.285, 0.085, 0.33), 0.075), VERDECL, 0.012)
    P.m = np.where(P.m == VERDECL, VERDE2, P.m).astype(np.int8)
    zz = z + 0.27 + 0.22 * (y - 0.45)
    a, b = x / 0.20, (y - 0.08) / 0.20
    bot = 0.030 * np.abs(np.sin(np.pi * (a + b) / 2 * 1.0) * np.sin(np.pi * (a - b) / 2 * 1.0)) ** 0.45
    alto = 1.16 + 0.07 * np.cos(np.clip(x / 0.42, -1, 1) * np.pi / 2)
    d = np.maximum(np.maximum(np.abs(zz) - 0.085 - bot * (zz > 0), ax - 0.375), np.maximum(y - alto, 0.30 - y))
    P.mas(d, VERDE, 0.030)
    ia, ib = np.round((a + b) / 2), np.round((a - b) / 2)
    q = np.hypot(x - (ia + ib) * 0.20, y - 0.08 - (ia - ib) * 0.20)
    P.mas(np.maximum(np.maximum(np.hypot(q, (zz - 0.085)) - 0.022, np.maximum(ax - 0.34, 0.58 - y)), y - 1.12), ORO, 0.004)
    for s in (-1, 1):
        u = s * x
        P.mas(elip((u, y, z), (0.365, 0.90, -0.17), (0.075, 0.24, 0.20)), VERDE, 0.04)
        P.mas(cajar((u, y, z), (0.395, 0.47, 0.06), (0.070, 0.16, 0.32), 0.06), VERDE, 0.03)
        P.mas(np.maximum(np.hypot(u - 0.405, y - 0.650) - 0.092, np.abs(z - 0.06) - 0.335), VERDE, 0.03)
        P.mas(np.maximum(np.abs(np.hypot(u - 0.405, y - 0.650) - 0.074) - 0.012, np.abs(z - 0.395) - 0.014), ORO, 0.004)
        P.mas(np.maximum(np.hypot(u - 0.405, y - 0.650) - 0.026, np.abs(z - 0.400) - 0.016), ORO, 0.006)
        for zp in (0.33, -0.27):
            P.mas(tira((u, y, z), [(0.33, 0.20, zp), (0.355, 0.10, zp + 0.02), (0.35, 0.03, zp + 0.01)], [0.046, 0.030, 0.038], 0.02), NOGAL, 0.012)
            P.mas(cajar((u, y, z), (0.415, 0.012, zp), (0.090, 0.012, 0.058), 0.004), HIERRO, 0.004)
            _perno(P, (u, y, z), (0.450, 0.030, zp), 0.028)
    # flecos dorados
    fl = np.maximum(np.maximum(np.abs(cajar((x, 0 * y, z), (0, 0, 0.04), (0.385, 1, 0.365), 0.05)) - 0.014, y - 0.215), 0.125 + 0.010 * np.sin((x + z) * 180) - y)
    P.mas(fl + 0.004 * np.sin((x + z) * 2 * np.pi / 0.028), ORO, 0.004)
    P.mas(np.maximum(np.abs(cajar((x, 0 * y, z), (0, 0, 0.04), (0.388, 1, 0.368), 0.05)) - 0.018, np.abs(y - 0.222) - 0.014), ORO, 0.004)
    # tapete de ganchillo en el respaldo
    r = np.hypot(x, (y - 1.03) * 1.05)
    an = np.arctan2(y - 1.03, x)
    P.mas(np.maximum(np.maximum(r - 0.165 - 0.014 * np.cos(an * 12), np.abs(zz - 0.100) - 0.014), y - alto + 0.02), CREMA3, 0.006)
    P.m = np.where((P.m == CREMA3) & (np.abs(np.cos(an * 6)) * r < 0.020) & (r > 0.05), VERDE, P.m).astype(np.int8)
    return P


def alce(p):
    """cabeza de alce de trofeo, con cara de susto, en su escudo de madera con cuatro tornillos; 1.35 m de cuernos, mira a +z"""
    x, y, z = p
    P = Pieza(x.shape)
    ax = np.abs(x)
    q = (ax, y, z)
    # escudo
    e = np.maximum(np.maximum(ax - 0.27, y - 0.30), (np.hypot(x, (y + 0.02) * 0.80) - 0.32))
    P.mas(np.maximum(e, np.abs(z - 0.02) - 0.028), NOGAL, 0.010)
    P.mas(np.maximum(np.abs(e + 0.022) - 0.010, np.abs(z - 0.046) - 0.010), ORO, 0.004)
    for sx, sy in ((0.19, 0.225), (0.165, -0.215)):
        c = (sx, sy, 0.050)
        P.mas(np.maximum(np.hypot(ax - c[0], y - c[1]) - 0.026, np.abs(z - 0.055) - 0.016), LATON, 0.004)
        P.menos(np.maximum(np.abs((ax - c[0]) + (y - c[1])) - 0.004, np.maximum(np.hypot(ax - c[0], y - c[1]) - 0.018, 0.062 - z)), 0.001, NEGRO)
    # cuello, cabeza y morro
    P.mas(tira(p, [(0, -0.06, 0.06), (0, 0.0, 0.22), (0, 0.05, 0.34)], [0.20, 0.165, 0.150], 0.03), PIEL1, 0.02)
    P.mas(elip(p, (0, 0.060, 0.40), (0.140, 0.150, 0.155)), PIEL1, 0.03)
    P.mas(tira(p, [(0, 0.03, 0.46), (0, -0.075, 0.58), (0, -0.130, 0.655)], [0.110, 0.108, 0.122], 0.03), PIEL2, 0.03)
    P.mas(elip(q, (0.058, -0.125, 0.755), (0.024, 0.030, 0.020)), OJO, 0.006)
    P.menos(np.maximum(elip(p, (0, -0.225, 0.705), (0.085, 0.030, 0.080)), 0 * x - 1), 0.010, GRANATE)
    P.mas(elip(p, (0.030, -0.262, 0.735), (0.036, 0.052, 0.028)), LENGUA, 0.006)
    P.mas(tira(p, [(0, -0.12, 0.30), (0.01, -0.27, 0.31), (0, -0.36, 0.30)], [0.055, 0.045, 0.014], 0.02), PIEL1, 0.03)  # la barba
    # ojos saltones, uno mirando a cada lado
    P.mas(elip(q, (0.088, 0.130, 0.480), (0.062, 0.070, 0.055)), CREMA3, 0.006)
    P.mas(esf(p, (0.100, 0.150, 0.528), 0.024), OJO, 0.003)
    P.mas(esf(p, (-0.070, 0.110, 0.532), 0.024), OJO, 0.003)
    P.mas(tira(q, [(0.045, 0.215, 0.475), (0.100, 0.228, 0.465), (0.150, 0.195, 0.435)], [0.020, 0.024, 0.016], 0.01), PIEL1, 0.008)
    # orejas
    P.mas(tira(q, [(0.130, 0.115, 0.36), (0.215, 0.125, 0.355), (0.290, 0.090, 0.35)], [0.036, 0.052, 0.014], 0.03), PIEL2, 0.012)
    # cuernos de pala: una mano abierta con seis puntas
    P.mas(tira(q, [(0.070, 0.185, 0.36), (0.170, 0.245, 0.33), (0.300, 0.290, 0.31)], [0.042, 0.040, 0.044], 0.02), CUERNO, 0.02)
    pal = np.hypot((ax - 0.42) * 0.82 - 0.16 * (y - 0.42), (y - 0.40) * 0.98) - 0.165
    P.mas(np.maximum(pal, np.abs(z - 0.31 - 0.45 * (np.hypot(ax - 0.42, y - 0.40)) ** 2) - 0.030), CUERNO, 0.03)
    for k, (tx, ty) in enumerate(((0.700, 0.300), (0.690, 0.460), (0.620, 0.600), (0.505, 0.665), (0.385, 0.655), (0.290, 0.580))):
        d0 = (0.42 + 0.55 * (tx - 0.42), 0.40 + 0.55 * (ty - 0.40), 0.330)
        P.mas(tira(q, [d0, (tx, ty, 0.375)], [0.044, 0.012], 0.0), CUERNO, 0.022)
    return P


def lamparac(p):
    """lámpara de gas de latón con cinco tulipas, de barra rígida (no de cadena): cuelga del techo (y = 0) hasta -1.02; 1.1 m de ancho"""
    x, y, z = p
    P = Pieza(x.shape)
    r, a = np.hypot(x, z), np.arctan2(z, x)
    P.mas(np.maximum((r - perfil(y, [-0.16, -0.10, -0.03, 0.02], [0.030, 0.070, 0.165, 0.180])) * 0.7, np.maximum(-0.16 - y, y - 0.0)), LATON, 0.004)
    for k in range(4):
        t = k * np.pi / 2 + 0.6
        _perno(P, (x, -y, z), (0.135 * np.cos(t), 0.028, 0.135 * np.sin(t)), 0.020)
    P.mas(np.maximum(r - 0.024 - 0.004 * np.sin(y * 70 + a), np.maximum(-0.80 - y, y + 0.10)), LATON, 0.006)
    pf = perfil(y, [-1.00, -0.96, -0.90, -0.82, -0.74, -0.68, -0.62], [0.010, 0.045, 0.075, 0.115, 0.080, 0.040, 0.030])
    P.mas(np.maximum((r - pf) * 0.7, np.maximum(-1.00 - y, y + 0.62)), LATON, 0.006)
    P.mas(esf(p, (0, -1.02, 0), 0.034), ORO, 0.01)
    for k in range(5):
        t = np.pi / 2 + k * 2 * np.pi / 5
        c, s = np.cos(t), np.sin(t)
        L = [(0.08 * c, -0.80, 0.08 * s), (0.22 * c, -0.92, 0.22 * s), (0.36 * c, -0.90, 0.36 * s), (0.43 * c, -0.78, 0.43 * s), (0.43 * c, -0.70, 0.43 * s)]
        P.mas(tira(p, L, [0.022, 0.019, 0.018, 0.018, 0.020], 0.02), LATON, 0.01)
        P.mas(tira(p, [(0.14 * c, -0.66, 0.14 * s), (0.25 * c, -0.70, 0.25 * s), (0.28 * c, -0.80, 0.28 * s)], [0.012, 0.011, 0.010], 0.02), ORO, 0.01)
        q = np.hypot(x - 0.43 * c, z - 0.43 * s)
        an = np.arctan2(z - 0.43 * s, x - 0.43 * c)
        P.mas(elip(p, (0.43 * c, -0.70, 0.43 * s), (0.055, 0.016, 0.055)), ORO, 0.004)
        rp = perfil(y, [-0.69, -0.64, -0.56, -0.50, -0.47], [0.040, 0.085, 0.092, 0.078, 0.104])
        P.mas(np.maximum((q - rp - 0.006 * np.cos(an * 8)) * 0.7, np.maximum(-0.69 - y, y + 0.47)), LUZ, 0.004)
        P.mas(np.maximum(np.abs(q - 0.102 - 0.007 * np.cos(an * 8)) - 0.010, np.abs(y + 0.474) - 0.012), CORAL, 0.003)
    return P


def macetac(p):
    """helecho en jarrón pintado sobre una columnita, todo sujeto con escuadras; 1.05 m de ancho y 1.75 de alto"""
    x, y, z = p
    P = Pieza(x.shape)
    r, a = np.hypot(x, z), np.arctan2(z, x)
    pf = perfil(y, [0.0, 0.05, 0.10, 0.16, 0.30, 0.55, 0.66, 0.72, 0.78], [0.200, 0.200, 0.150, 0.092, 0.110, 0.092, 0.110, 0.175, 0.190])
    P.mas(np.maximum((r - pf) * 0.8, np.maximum(-y, y - 0.78)), CREMAT, 0.004)
    P.mas(np.maximum(np.abs(r - pf) - 0.014, np.minimum(np.abs(y - 0.13), np.abs(y - 0.665)) - 0.014), ORO, 0.004)
    est = np.abs(((a / (2 * np.pi) * 10) % 1) - 0.5) * 2 * np.pi / 10 * 0.1
    P.menos(np.maximum(np.maximum(0.020 - 0 * est - (0.031 - est), np.abs(y - 0.41) - 0.20), 0.085 - r), 0.006, CREMA2)
    pf = perfil(y, [0.78, 0.82, 0.90, 1.02, 1.10, 1.16], [0.115, 0.130, 0.195, 0.205, 0.150, 0.190])
    P.mas(np.maximum((r - pf) * 0.8, np.maximum(0.78 - y, y - 1.16)), TEAL2, 0.004)
    ua = ((a / (2 * np.pi) * 6) % 1 - 0.5) * 2 * np.pi / 6 * 0.2
    fl = np.hypot(ua, y - 0.955)
    P.m = np.where((P.m == TEAL2) & (fl < 0.055 + 0.016 * np.cos(np.arctan2(y - 0.955, ua) * 5)), CORAL, P.m).astype(np.int8)
    P.m = np.where((P.m == CORAL) & (fl < 0.020), ORO, P.m).astype(np.int8)
    P.mas(np.hypot(r - 0.187, y - 1.155) - 0.020, ORO, 0.004)
    P.mas(np.maximum(r - 0.17, np.abs(y - 1.13) - 0.02), CUERO2)
    g = np.random.default_rng(5)
    for k in range(15):  # frondas arqueadas
        t = k * 2.399 + 0.2
        l = g.uniform(0.34, 0.52)
        alto = g.uniform(1.42, 1.72) if k > 5 else g.uniform(1.30, 1.46)
        c, s = np.cos(t), np.sin(t)
        L = [(0.04 * c, 1.12, 0.04 * s), (0.45 * l * c, alto, 0.45 * l * s), (0.80 * l * c, alto - 0.04, 0.80 * l * s), (l * c, alto - 0.24, l * s)]
        w = np.array([(x - 0) * c + (z - 0) * s, -(x) * s + z * c])
        d = None
        for i in range(3):
            q0, q1 = L[i], L[i + 1]
            u0, u1 = np.hypot(q0[0], q0[2]), np.hypot(q1[0], q1[2])
            seg = np.clip((w[0] - u0) / max(1e-6, u1 - u0), 0, 1)
            yy = q0[1] + (q1[1] - q0[1]) * seg
            anc = 0.030 + 0.050 * np.sin(np.pi * np.clip((w[0]) / l, 0, 1)) * (0.62 + 0.38 * np.abs(np.sin(w[0] * 95)))
            dd = np.maximum(np.maximum(np.abs(w[1]) - anc, np.abs(y - yy - 0.10 * np.abs(w[1])) - 0.014), np.maximum(u0 - w[0], w[0] - u1)) * 0.7
            d = dd if d is None else np.minimum(d, dd)
        P.mas(d, HOJA if k % 3 else VERDECL, 0.004)
    for s in (-1, 1):
        _escuadra(P, p, s * 0.195, 0.0, s, 'x', 0.16, 0.050)
    return P


def ventanac2(p):
    """ventana de la sala con cortinas de terciopelo recogidas y, detrás, un paisaje PINTADO (con su tachuela); 1.9 x 3.0 m"""
    x, y, z = p
    R = Relieve(x.shape, NOGAL2)
    ax = np.abs(x)
    R.capa(rect(x, y, 0, 1.48, 1.42, 2.36, 0.03), 0.075, CREMAT, 0.03)
    d = rect(x, y, 0, 1.46, 1.16, 2.06, 0.0)
    v = d < 0
    # paisaje: cielo, sol, colinas y una vaca de cartón
    R.h = np.where(v, 0.012, R.h).astype(F)
    R.m = np.where(v, CELESTE, R.m).astype(np.int8)
    R.capa(np.maximum(np.hypot(x - 0.26, y - 2.05) - 0.16, d), 0.026, AMAR, 0.03)
    for cx, cy, k in ((-0.30, 2.18, 1.0), (0.05, 1.86, 0.7)):
        R.capa(np.maximum(np.minimum(np.minimum(np.hypot(x - cx, y - cy) - 0.12 * k, np.hypot(x - cx - 0.13 * k, y - cy + 0.02) - 0.09 * k), np.hypot(x - cx + 0.13 * k, y - cy + 0.025) - 0.085 * k), d), 0.030, BLANCO, 0.05)
    for j, (h, m) in enumerate(((1.42, MENTA), (1.18, VERDECL), (0.92, HOJA))):
        R.capa(np.maximum(y - h - 0.10 * np.sin(x * (3.4 - j * 0.6) + j * 2.1), d), 0.022 + 0.008 * j, m, 0.02)
    R.capa(np.maximum(np.abs(np.maximum(np.abs(ax - 0.0) - 0.018, 0 * x - 1)), d) + 9.0, 0.05, BLANCO)
    for q in (np.abs(x) - 0.022, np.abs(y - 1.62) - 0.022):
        R.capa(np.maximum(q, d), 0.055, BLANCO, 0.018)
    R.capa(np.maximum(np.abs(d) - 0.035, 0 * x - 1), 0.095, BLANCO, 0.022)
    R.capa(rect(x, y, 0, 0.36, 1.56, 0.11, 0.02), 0.17, CREMAT, 0.03)
    # cortinas recogidas a los lados
    ancho = 0.80 - 0.42 * ss(2.5, 1.35, y) + 0.24 * ss(1.35, 0.45, y)
    pl = np.cos((ax - 0.86) * (52 + 26 * ss(2.4, 1.35, y))) * 0.5 + 0.5
    cor = np.maximum(np.maximum(0.90 - ancho - ax, ax - 0.92), np.maximum(0.16 - y, y - 2.72))
    R.h = np.where(cor < 0, 0.115 + 0.055 * pl, R.h).astype(F)
    R.m = np.where(cor < 0, BURD, R.m).astype(np.int8)
    R.capa(np.maximum(np.abs(y - 1.35 + 0.22 * (0.9 - ax)) - 0.035, np.maximum(0.44 - ax, ax - 0.93)), 0.205, ORO, 0.03)
    R.capa(np.hypot(ax - 0.50, (y - 1.18) * 0.62) - 0.050, 0.21, ORO, 0.04)
    R.capa(np.maximum(cor, np.abs(y - 0.215) - 0.030), 0.19, ORO, 0.02)
    # galería con ondas y barra
    on = 0.10 * np.abs(np.sin(x * np.pi / 0.38))
    R.capa(np.maximum(ax - 0.94, np.maximum(y - 2.84, 2.40 - on * 1.2 - y)), 0.225 + 0.0 * x, BURD, 0.03)
    R.capa(np.maximum(ax - 0.94, np.abs(y - 2.40 + on * 1.2) - 0.022), 0.245, ORO, 0.018)
    R.capa(np.maximum(ax - 0.94, np.abs(y - 2.86) - 0.055), 0.27, ORO, 0.05)
    r, a = np.hypot(x, y - 2.86), np.arctan2(y - 2.86, x)
    R.capa(np.maximum(r - 0.15 - 0.016 * np.cos(a * 10), 0 * x - 1), 0.31, ORO, 0.08)
    borde = np.minimum(rect(x, y, 0, 1.48, 1.92, 2.92, 0.02), r - 0.17)
    return talla(R, z, borde, 0.02)


# ---------------------------------------------------------------- la rueda de fuera
RR = 3.86  # radio de la llanta por el centro


def aroc(p):
    """gajo de 45 grados de la llanta: madera laminada, pletinas con tornillos y una empuñadura de timón; x = de -1.5 a 1.5, el centro de
    la rueda queda en (0, 0, 0) y el gajo, arriba (y = 3.86)"""
    x, y, z = p
    P = Pieza(x.shape)
    r, a = np.hypot(x, y), np.arctan2(x, y)
    A = np.pi / 8
    dentro = (np.abs(a) - A) * r
    ll = np.hypot(np.maximum(np.abs(r - RR) - 0.17, 0), np.maximum(np.abs(z) - 0.115, 0)) + np.minimum(np.maximum(np.abs(r - RR) - 0.17, np.abs(z) - 0.115), 0) - 0.02
    P.mas(np.maximum(ll, dentro - 0.002), MADW)
    # láminas: tres maderas, con las juntas a distinta altura
    lam = np.floor((r - RR + 0.19) / 0.127)
    j = np.abs(((r - RR + 0.19) / 0.127) % 1 - 0.5)
    P.menos(np.maximum(np.maximum(ll - 0.010, (0.46 - j) * 0.127), -(ll + 0.012)), 0.003, NOGAL2)
    corte = np.abs(((a / (2 * A) + 0.5 + lam * 0.37) * 2) % 1 - 0.5) * A * r
    P.menos(np.maximum(np.maximum(ll - 0.010, corte - 0.005), -(ll + 0.012)), 0.002, NOGAL2)
    P.m = np.where(P.m == MADW, np.where(azar(lam, np.floor((a / (2 * A) + 0.5 + lam * 0.37) * 2)) < 0.4, MADW2, np.where(azar(lam, np.floor((a / (2 * A) + 0.5 + lam * 0.37) * 2)) < 0.7, MADW, MADW3)), P.m).astype(np.int8)
    P.d = (P.d + 0.0022 * np.sin(r * 210 + 3 * np.sin(a * 23)) * (np.abs(z) > 0.1)).astype(F)
    # filete rojo y oro en la cara
    P.mas(np.maximum(np.maximum(np.abs(r - RR) - 0.040, dentro), np.abs(np.abs(z) - 0.135) - 0.010), BURD, 0.003)
    P.mas(np.maximum(np.maximum(np.abs(np.abs(r - RR) - 0.050) - 0.009, dentro), np.abs(np.abs(z) - 0.135) - 0.014), ORO, 0.003)
    # pletinas de hierro que abrazan la llanta
    for t in (-A, 0.0, A):
        u, v = (a - t) * r, r - RR
        ple = np.maximum(np.abs(u) - 0.075, np.maximum(np.abs(np.maximum(np.abs(v) - 0.200, np.abs(z) - 0.145)) - 0.014, 0 * x - 1))
        P.mas(np.maximum(ple, dentro), HIERRO, 0.004)
        for q in (-0.10, 0.10):
            for s in (-1, 1):
                e = np.sqrt(u * u + (v - q) ** 2 + (np.abs(z) - 0.160) ** 2) - 0.034
                P.mas(np.maximum(e, dentro) + (s < 0) * 9.0, LATON, 0.004)
    # la empuñadura
    P.mas(np.maximum((np.hypot(x, z) - perfil(y, [4.03, 4.08, 4.14, 4.24, 4.36, 4.46, 4.52], [0.078, 0.078, 0.050, 0.074, 0.088, 0.074, 0.030])) * 0.8, np.maximum(4.02 - y, y - 4.53)), MARFIL, 0.006)
    P.mas(np.maximum(np.abs(np.hypot(x, z) - 0.072) - 0.016, np.abs(y - 4.10) - 0.020), LATON, 0.004)
    return P


@repetible(2.5)
def costadoc(p):
    """la caja por fuera: tablas en vertical, bastidor, aspa y pletinas de hierro; 2.5 x 2.5 m (se repite)"""
    x, y, z = p
    R = Relieve(x.shape, MADW)
    d, r = losetas(y, x, 9.0, 2.5 / 12, 0.0)
    R.h = (0.030 * np.sqrt(ss(0, 0.014, d - 0.004)) + 0.0025 * np.sin(x * 2 * np.pi / 2.5 * 90 + 2.2 * np.sin(y * 4.1 + r * 9)) + 0.002).astype(F)
    R.m = np.where(d < 0.004, NOGAL2, np.where(r < 0.35, MADW2, np.where(r < 0.7, MADW, MADW3))).astype(np.int8)
    u = (x + 1.25) % 2.5 - 1.25  # el bastidor cae en la junta
    v = y
    # aspa
    for s in (-1, 1):
        q = np.abs((x - 1.25) * 0.7071 + s * (y - 1.25) * 0.7071) - 0.085
        R.capa(np.maximum(q, np.maximum(np.abs(y - 1.25) - 1.17, 0.07 - np.abs(u))), 0.085 + 0.02 * (s > 0), MADW3, 0.02)
        R.capa(np.maximum(np.abs(q + 0.085) - 0.004, np.maximum(np.abs(y - 1.25) - 1.17, 0.07 - np.abs(u))), 0.080, NOGAL2, 0.004)
    R.capa(np.abs(u) - 0.095, 0.125, MADW2, 0.02)
    for yy in (0.09, 2.41):
        R.capa(np.abs(v - yy) - 0.095, 0.135, MADW2, 0.02)
    # cantoneras y tornillos
    for yy in (0.09, 2.41):
        t = np.maximum(np.maximum(np.abs(u) - 0.24, np.abs(v - yy) - 0.075), 0 * x - 1)
        R.capa(t, 0.150, HIERRO, 0.012)
        for k in (-0.17, -0.0, 0.17):
            R.capa(np.hypot(u - k, v - yy) - 0.034, 0.185, LATON, 0.03)
    R.capa(rect(x, y, 1.25, 1.25, 0.34, 0.34, 0.04), 0.135, HIERRO, 0.012)
    for a, b in ((-1, -1), (1, -1), (-1, 1), (1, 1)):
        R.capa(np.hypot(x - 1.25 - 0.105 * a, y - 1.25 - 0.105 * b) - 0.030, 0.165, LATON, 0.028)
    return talla(R, z, 0.0 * x - 1)


def caballetec(p):
    """el caballete que sostiene el eje: dos patas en A, travesaño, tornapuntas y el cojinete de hierro; el eje queda en (0, 4.1, 0)"""
    x, y, z = p
    P = Pieza(x.shape)
    ax = np.abs(x)
    q = (ax, y, z)

    def viga(a, b, w, t, m):
        a, b = np.array(a, F), np.array(b, F)
        l = float(np.linalg.norm(b - a))
        u = (b - a) / l
        n = np.array([-u[1], u[0], 0.0])
        s = (q[0] - a[0]) * u[0] + (q[1] - a[1]) * u[1] + (q[2] - a[2]) * u[2]
        v = (q[0] - a[0]) * n[0] + (q[1] - a[1]) * n[1]
        g = z - a[2]
        d = cajar((s, v, g), (l / 2, 0, 0), (l / 2, w, t), 0.02)
        P.mas(d + 0.004 * np.sin(v * 95 + 2.2 * np.sin(s * 5)) * (np.abs(g) > t * 0.7), m, 0.004)

    viga((1.75, 0.0, 0), (0.14, 4.05, 0), 0.125, 0.115, MADW)
    viga((0.0, 1.35, 0.13), (1.42, 1.35, 0.13), 0.095, 0.060, MADW3)
    viga((0.0, 2.75, 0.13), (0.86, 2.75, 0.13), 0.085, 0.060, MADW3)
    viga((0.05, 1.40, -0.12), (1.0, 2.70, -0.12), 0.070, 0.055, MADW2)
    P.mas(cajar(p, (0, 0.06, 0), (2.05, 0.085, 0.20), 0.02), MADW2, 0.006)
    # cojinete
    r = np.hypot(x, y - 4.10)
    P.mas(cajar(p, (0, 3.98, 0), (0.30, 0.16, 0.17), 0.03), HIERRO, 0.01)
    P.mas(np.maximum(r - 0.235, np.abs(z) - 0.155), HIERRO, 0.02)
    P.mas(np.maximum(np.abs(r - 0.150) - 0.030, np.abs(np.abs(z) - 0.160) - 0.016), LATON, 0.006)
    P.mas(np.maximum(r - 0.085, np.abs(z) - 0.230), HIERRO, 0.006)
    for s in (-1, 1):
        _perno(P, p, (s * 0.235, 4.155, 0.0), 0.040)
        _perno(P, p, (s * 1.88, 0.165, 0.0), 0.046)
    for yy, xx in ((1.35, 1.215), (2.75, 0.655)):
        P.mas(np.maximum(np.hypot(ax - xx, y - yy) - 0.060, np.abs(z - 0.20) - 0.022), HIERRO, 0.004)
        P.mas(np.maximum(np.hypot(ax - xx, y - yy) - 0.034, np.abs(z - 0.215) - 0.030), LATON, 0.004)
    return P


FIG = {'empapelado': empapelado, 'techoc': techoc, 'alfombrac': alfombrac, 'gondolac': gondolac, 'cuboc': cuboc, 'pianov': pianov, 'cocheb': cocheb, 'mesav': mesav, 'relojc': relojc, 'cajaf': cajaf,
       'butacav': butacav, 'alce': alce, 'lamparac': lamparac, 'macetac': macetac, 'ventanac2': ventanac2, 'aroc': aroc, 'costadoc': costadoc, 'caballetec': caballetec}
PARTES = {
    'empapelado': {'esc': 2.0, 'cajas': [((0, 0, -0.03), (2.5, 5.0, 0.22), 4.0, 6000)]},
    'techoc': {'esc': 2.0, 'cajas': [((-2.5, -2.5, -0.03), (2.5, 2.5, 0.20), 4.0, 6000)]},
    'alfombrac': {'esc': 1.6, 'cajas': [((-1.82, -1.52, -0.02), (1.82, 1.52, 0.05), 3.0, 6000)]},
    'gondolac': {'esc': 1.6, 'cajas': [((-1.72, -2.26, -0.74), (1.72, 0.20, 0.74), 1.35, 110000)]},
    'cuboc': {'esc': 0.7, 'cajas': [((-0.33, -0.33, -0.02), (0.33, 0.33, 0.17), 0.55, 26000)]},
    'pianov': {'esc': 1.3, 'cajas': [((-1.02, -0.01, -0.34), (1.02, 1.70, 0.46), 0.95, 90000)]},
    'cocheb': {'esc': 1.1, 'cajas': [((-0.70, -0.01, -0.36), (0.84, 1.30, 0.36), 0.80, 80000)]},
    'mesav': {'esc': 1.1, 'cajas': [((-0.62, -0.01, -0.62), (0.62, 1.36, 0.62), 0.90, 70000)]},
    'relojc': {'esc': 1.2, 'cajas': [((-0.52, -0.01, -0.22), (0.52, 2.44, 0.26), 0.95, 60000)]},
    'cajaf': {'esc': 1.1, 'cajas': [((-0.50, -0.01, -0.32), (0.50, 1.06, 0.38), 0.90, 40000)]},
    'butacav': {'esc': 1.2, 'cajas': [((-0.54, -0.01, -0.62), (0.54, 1.28, 0.46), 0.95, 56000)]},
    'alce': {'esc': 1.0, 'cajas': [((-0.76, -0.40, -0.02), (0.76, 0.72, 0.80), 0.90, 50000)]},
    'lamparac': {'esc': 1.0, 'cajas': [((-0.58, -1.07, -0.58), (0.58, 0.01, 0.58), 0.85, 50000)]},
    'macetac': {'esc': 1.1, 'cajas': [((-0.58, -0.01, -0.58), (0.58, 1.80, 0.58), 0.95, 52000)]},
    'ventanac2': {'esc': 1.4, 'cajas': [((-1.0, -0.02, -0.03), (1.0, 3.06, 0.34), 1.6, 40000)]},
    'aroc': {'esc': 2.0, 'cajas': [((-1.56, 3.30, -0.22), (1.56, 4.56, 0.22), 1.5, 40000)]},
    'costadoc': {'esc': 2.0, 'cajas': [((0, 0, -0.03), (2.5, 2.5, 0.24), 4.0, 5000)]},
    'caballetec': {'esc': 2.0, 'cajas': [((-2.12, -0.04, -0.24), (2.12, 4.40, 0.26), 2.2, 40000)]},
}
TEXTURA = {'gondolac': 420, 'cuboc': 1100, 'pianov': 480, 'cocheb': 640, 'mesav': 620, 'relojc': 460, 'cajaf': 560, 'butacav': 480, 'alce': 520, 'lamparac': 420, 'macetac': 400, 'ventanac2': 420, 'aroc': 360, 'caballetec': 200}
PLANAS = {
    'empapelado': (((0, 0, -0.03), (2.5, 5.0, 0.22)), 0.0032),
    'techoc': (((-2.5, -2.5, -0.03), (2.5, 2.5, 0.20)), 0.0036),
    'alfombrac': (((-1.82, -1.52, -0.02), (1.82, 1.52, 0.05)), 0.0026),
    'costadoc': (((0, 0, -0.03), (2.5, 2.5, 0.24)), 0.0032),
}
