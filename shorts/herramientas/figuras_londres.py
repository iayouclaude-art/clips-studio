# Más esculturas del vídeo 13 (Mozart de guardia): la calle de la estación, el despacho del jefe, la escalera mecánica, el
# salón de Viena y la fiesta del padre. Las usa esculpir.py; materiales y ayudas, en figuras_tubo.py.
import numpy as np

import figuras_wei as wei
from barro import F, Pieza, cajar, cap, elip, esf, motas, perfil, poli2, segm2, smax, smin, ss, tira
from figuras_tubo import (AMAR, AZUL, BLANCO, BRONCE, CELESTE, COLOR, CORTEZA, CREMA, CREMA2, CREMA3, CRISTAL, GOMA, GRANATE, HOJA, HORM, HORM2, JUNTA, LADR, LADR2, LADR3, LUZ, METAL, MORADO,  # noqa: F401
                          NARANJA, NEGRO, NOCHE, ORO, PIZARRA, QUESO, ROBLE, ROBLE2, ROJO, ROSA, TELA, TELA2, VERDE, VERDE2, VERDECL, VIDRIO, YESO, YESO2, azar, azulejo, ladrillo, losetas, rect, rombos, talla, texto, tres)
from figuras_wei import Relieve

ARRIBA = {'platano': 0.2, 'bus': 0.12}
BARNIZ = {}  # brillos transparentes que se pintan encima de una pieza plana ya horneada: función (x, y) -> cuánto blanco
VETEADO = {'bus': 0.010}  # la chapa va lisa: con el pintado «a mano» normal (0,045) la trasera al sol parecía manchada


def placa(P, d2, z, z0, g, m, k=0.004):
    """chapa pegada a una cara: dibujo d2 en el plano, desde z0 hacia fuera con grueso g"""
    P.mas(np.maximum(d2, np.abs(z - z0) - g), m, k)


# ------------------------------------------------------------------------------------------------ la calle
def _escaparate(R, x, y, cx, w, y0, y1, cosas, dulces=False):
    """escaparate encendido con su marco, estantes y género"""
    q = rect(x, y, cx, (y0 + y1) / 2, w, y1 - y0, 0.03)
    R.capa(q - 0.07, 0.05, VERDE, 0.02)
    R.h = np.where(q < 0, 0.004, R.h).astype(F)
    R.m = np.where(q < 0, LUZ, R.m).astype(np.int8)
    n = 3
    alt = (y1 - y0 - 0.12) / n
    for f in range(n):
        yb = y0 + 0.05 + alt * f
        R.capa(np.maximum(np.abs(y - yb) - 0.018, q + 0.01), 0.03, ROBLE, 0.012)
        k = np.floor((x - cx + w / 2) / 0.15)
        u = (x - cx + w / 2) - k * 0.15 - 0.075
        r1, r2 = azar(k, f + 3.1 * cx), azar(k, f + 9.7)
        h = alt * (0.42 + 0.34 * r2)
        caja = rect(u, y, 0, yb + 0.02 + h / 2, 0.115, h, 0.015)
        bote = np.where(y < yb + 0.02 + h * 0.62, rect(u, y, 0, yb + 0.02 + h * 0.31, 0.085, h * 0.62, 0.02), rect(u, y, 0, yb + 0.02 + h * 0.8, 0.04, h * 0.42, 0.012))
        if dulces:  # magdalenas y tazas de té
            h = np.where(r1 > 0.45, 0.17, 0.13)
            base = np.maximum(np.maximum(np.abs(u) - 0.036 - 0.14 * (y - yb - 0.02), yb + 0.02 - y), y - yb - 0.085)
            caja = np.minimum(base, np.maximum(np.hypot(u, y - yb - 0.095) - 0.058, yb + 0.08 - y))
            caja = np.minimum(caja, np.hypot(u, y - yb - 0.165) - 0.016)
            bote = np.minimum(np.maximum(np.maximum(np.abs(u + 0.01) - 0.045, yb + 0.02 - y), y - yb - 0.11), np.abs(np.hypot(u - 0.045, y - yb - 0.07) - 0.020) - 0.007)
        dib = np.maximum(np.where(r1 > 0.45, caja, bote) if dulces else np.where(r1 > 0.5, caja, bote), q + 0.02)
        z = dib < 0
        R.h = np.where(z, 0.03 * np.sqrt(ss(0, 0.02, -dib)), R.h).astype(F)
        R.m = np.where(z, np.array(cosas)[(np.floor(r1 * 97).astype(int)) % len(cosas)], R.m).astype(np.int8)
        et = np.maximum(rect(u, y, 0, yb + 0.02 + h * 0.34, 0.09, h * 0.2), dib + 0.012)
        if dulces:
            et = np.maximum(np.where(r1 > 0.45, y - yb - 0.085, np.abs(y - yb - 0.07) - 0.010), dib + 0.004)
        R.m = np.where(et < 0, np.where(r2 > 0.5, BRONCE if dulces else BLANCO, AMAR), R.m).astype(np.int8)
    R.capa(np.maximum(segm2(x, y, (cx - w * 0.28, y0), (cx - w * 0.05, y1)) - 0.05, q + 0.02), 0.032, CRISTAL, 0.004)


def _guillotina(R, x, y, cx, cy, w, h, luz):
    """ventana londinense de guillotina, con alféizar y dintel de piedra"""
    q = rect(x, y, cx, cy, w, h)
    R.capa(rect(x, y, cx, cy + h / 2 + 0.13, w + 0.36, 0.2, 0.01), 0.05, YESO, 0.015)
    R.capa(poli2(x, y, [(cx - 0.08, cy + h / 2 + 0.03), (cx + 0.08, cy + h / 2 + 0.03), (cx + 0.12, cy + h / 2 + 0.27), (cx - 0.12, cy + h / 2 + 0.27)]), 0.075, YESO, 0.015)
    R.capa(rect(x, y, cx, cy - h / 2 - 0.07, w + 0.24, 0.1, 0.01), 0.09, YESO, 0.02)
    R.capa(q - 0.06, 0.045, BLANCO, 0.015)
    R.h = np.where(q < 0, 0.0, R.h).astype(F)
    R.m = np.where(q < 0, LUZ if luz else NOCHE, R.m).astype(np.int8)
    if luz:  # cortinas recogidas
        for s in (-1, 1):
            d = (s * (x - cx)) - w * (0.16 + 0.26 * np.abs(y - cy + 0.1) / (h / 2))
            R.capa(np.maximum(-d, q + 0.01), 0.018, TELA if luz > 1 else TELA2, 0.02)
            R.h = np.where(np.maximum(-d, q + 0.01) < 0, R.h + 0.006 * np.sin((x - cx) * 95), R.h).astype(F)
    else:
        R.capa(np.maximum(segm2(x, y, (cx - w * 0.3, cy - h / 2), (cx + w * 0.1, cy + h / 2)) - 0.05, q + 0.02), 0.01, VIDRIO, 0.004)
    R.capa(np.maximum(np.abs(y - cy) - 0.028, q), 0.05, BLANCO, 0.015)
    for d in (np.abs(x - cx) - 0.014, np.abs(y - cy - h / 4) - 0.012, np.abs(y - cy + h / 4) - 0.012):
        R.capa(np.maximum(d, q), 0.035, BLANCO, 0.01)


EST_W, EST_H = 4.8, 5.8  # media anchura y altura de la fachada de la estación


def estacion(p):
    """fachada de la estación de ladrillo (9.6 x 5.8 m). El hueco de la puerta (|x| < 1.5, y < 2.75) queda negro: en la
    escena se recorta y se ve el vestíbulo de verdad"""
    x, y, z = p
    ax = np.abs(x)
    R = Relieve(x.shape, LADR)
    ladrillo(R, x, y, 0 * x - 1)
    R.capa(y - 0.42, 0.05, HORM, 0.02)  # zócalo de piedra
    R.capa(np.abs(y - 0.45) - 0.035, 0.065, HORM2, 0.02)
    # cuerpo central más alto, con pilastras de ladrillo y franjas de piedra
    for c in (1.72, 2.02):
        q = np.abs(ax - c) - 0.10
        R.capa(q, 0.075, LADR2, 0.02)
        d, r = losetas(ax - c + 0.10, y, 0.2, 0.075, 0.5)
        z1 = (q < -0.004) & (y > 0.5)
        R.h = np.where(z1, 0.065 + 0.012 * np.sqrt(ss(0, 0.012, d - 0.005)), R.h).astype(F)
        R.m = np.where(z1, np.where(d > 0.005, tres(None, r, LADR2, LADR3, LADR2), JUNTA), R.m).astype(np.int8)
    for yy in (0.9, 1.4, 1.9, 2.4):
        R.capa(np.maximum(np.abs(ax - 1.87) - 0.26, np.abs(y - yy) - 0.035), 0.085, YESO, 0.02)
    # rótulo corrido azul
    R.capa(np.maximum(ax - 2.35, np.abs(y - 3.12) - 0.30), 0.09, BLANCO, 0.02)
    R.capa(np.maximum(ax - 2.28, np.abs(y - 3.12) - 0.24), 0.10, AZUL, 0.015)
    R.capa(texto(x, y, 'ELM PARK STATION', 0, 3.12, 0.235), 0.118, BLANCO, 0.012)
    # cornisas y remate escalonado
    for yy, h, g in ((3.56, 0.05, 0.10), (5.12, 0.07, 0.10), (5.28, 0.05, 0.13)):
        R.capa(np.abs(y - yy) - h, g, YESO, 0.03)
    d, r = losetas(x, y - 3.66, 0.075, 0.225, 0.0)
    q = np.abs(y - 3.7725) - 0.1125
    R.h = np.where(q < 0, 0.01 + 0.03 * np.sqrt(ss(0, 0.012, d - 0.005)), R.h).astype(F)
    R.m = np.where(q < 0, np.where(d > 0.005, tres(None, r, LADR2, LADR3, LADR2), JUNTA), R.m).astype(np.int8)
    for c in (0.0, 0.62, 1.24, 2.54, 3.16, 3.78, 4.40):  # piedras del remate, repartidas entre las pilastras (ninguna cortada)
        R.capa(rect(ax, y, c, 5.52, 0.40, 0.30, 0.02), 0.06, YESO, 0.03)
        R.capa(np.maximum(np.abs(ax - c) - 0.06, np.abs(y - 5.52) - 0.09), 0.085, YESO, 0.03)
    R.capa(rect(ax, y, 1.87, 5.53, 0.56, 0.30, 0.02), 0.115, YESO, 0.02)  # capitel de cada pareja de pilastras
    R.capa(np.abs(rect(ax, y, 1.87, 5.53, 0.44, 0.18, 0.02)) - 0.012, 0.128, YESO, 0.012)
    # panel central para el rondel y ventanas de los lados
    R.capa(rect(x, y, 0, 4.42, 2.5, 1.05, 0.03), 0.04, YESO, 0.03)
    R.capa(np.abs(rect(x, y, 0, 4.42, 2.36, 0.92, 0.03)) - 0.02, 0.06, BRONCE, 0.015)
    for c, l in ((-4.05, 2), (-2.85, 0), (2.85, 1), (4.05, 2)):
        _guillotina(R, x, y, c, 4.42, 0.78, 1.0, l)
    # tiendas a los lados
    for s, t, cos in ((-1, 'NEWS', (ROJO, CELESTE, ROSA, AMAR, VERDECL, AZUL, NARANJA, MORADO)), (1, 'TEA ROOM', (ROSA, CELESTE, QUESO, ROJO, VERDECL, MORADO, CREMA3, NARANJA))):
        c = s * 3.42
        zona = np.maximum(np.abs(x - c) - 1.22, y - 2.62)
        R.capa(np.maximum(zona, 0.02 - y), 0.05, VERDE if s < 0 else GRANATE, 0.02)
        _escaparate(R, x, y, c - 0.38, 1.40, 0.72, 2.45, cos, s > 0)
        for k in range(3):  # tableros bajo el escaparate
            R.capa(rect(x, y, c - 0.85 + 0.47 * k, 0.38, 0.40, 0.42, 0.02), 0.075, VERDE2 if s < 0 else ROJO, 0.02)
        q = rect(x, y, c + 0.82, 1.24, 0.66, 2.36, 0.02)  # puerta
        R.capa(q, 0.07, VERDE2 if s < 0 else ROJO, 0.02)
        v = rect(x, y, c + 0.82, 1.62, 0.46, 1.2, 0.03)
        R.capa(np.abs(v) - 0.02, 0.09, BRONCE, 0.012)
        R.m = np.where(v < -0.01, LUZ, R.m).astype(np.int8)
        R.capa(np.maximum(segm2(x, y, (c + 0.68, 1.1), (c + 0.86, 2.2)) - 0.045, v + 0.03), 0.08, CRISTAL, 0.004)
        R.capa(rect(x, y, c + 0.82, 1.78, 0.32, 0.17, 0.02), 0.095, ROJO if s < 0 else VERDE, 0.01)
        R.capa(texto(x, y, 'OPEN', c + 0.82, 1.78, 0.085), 0.105, BLANCO, 0.006)
        R.capa(np.hypot(x - c - 0.57, y - 1.05) - 0.035, 0.12, ORO, 0.03)
        R.capa(rect(x, y, c + 0.82, 0.32, 0.46, 0.38, 0.02), 0.085, VERDE if s < 0 else GRANATE, 0.02)
        R.capa(rect(x, y, c, 2.86, 2.36, 0.36, 0.03), 0.09, NEGRO if s < 0 else CREMA3, 0.02)
        R.capa(texto(x, y, t, c, 2.86, 0.21), 0.108, AMAR if s < 0 else GRANATE, 0.01)
    # hueco de la entrada
    h = np.maximum(ax - 1.5, y - 2.75)
    R.capa(h - 0.10, 0.10, YESO, 0.02)
    R.m = np.where(h < 0, NEGRO, R.m).astype(np.int8)
    R.h = np.where(h < 0, 0.0, R.h).astype(F)
    return talla(R, z, 0.0 * x - 1)


def casas(p):
    """hilera de casas adosadas de Londres: 7.2 x 8.4 m, con mirador, puertas de colores y tejado"""
    x, y, z = p
    R = Relieve(x.shape, LADR3)
    ladrillo(R, x, y, y - 6.55)
    k = np.floor(x / 2.4)
    u = x - k * 2.4
    R.capa(np.maximum(y - 0.55, 0 * x - 1), 0.04, YESO, 0.02)
    for c in range(3):
        x0 = 2.4 * c
        cx = x0 + 0.92
        # mirador blanco de la planta baja
        R.capa(rect(x, y, cx, 1.62, 1.36, 2.3, 0.03), 0.10, YESO, 0.03)
        R.capa(np.maximum(np.abs(x - cx) - 0.76, np.abs(y - 2.86) - 0.09), 0.14, YESO, 0.03)
        for d in (-0.44, 0.0, 0.44):
            q = rect(x, y, cx + d, 1.78, 0.34 if d else 0.40, 1.5, 0.02)
            R.m = np.where(q < 0, (LUZ if (c + (d > 0)) % 2 == 0 else NOCHE), R.m).astype(np.int8)
            R.h = np.where(q < 0, 0.05, R.h).astype(F)
            R.capa(np.maximum(np.abs(y - 1.88) - 0.022, q), 0.09, BLANCO, 0.012)
            R.capa(np.maximum(np.abs(x - cx - d) - 0.01, q), 0.08, BLANCO, 0.01)
        _guillotina(R, x, y, cx, 4.25, 0.92, 1.35, (2, 0, 1)[c])
        # puerta con su columna, ventanuco y número
        px, m = x0 + 1.98, (ROJO, AZUL, AMAR)[c]
        R.capa(rect(x, y, px, 1.40, 0.76, 2.3, 0.03), 0.07, YESO, 0.02)
        q = rect(x, y, px, 1.22, 0.56, 1.86, 0.01)
        R.capa(q, 0.085, m, 0.012)
        for dy in (-0.45, 0.25):
            for dx in (-0.13, 0.13):
                R.capa(rect(x, y, px + dx, 1.22 + dy, 0.19, 0.5 if dy > 0 else 0.42, 0.01), 0.10, m, 0.015)
        R.capa(np.hypot(x - px, y - 1.18) - 0.04, 0.125, ORO, 0.03)
        R.capa(np.maximum(np.hypot(x - px, y - 2.24) - 0.28, 2.24 - y), 0.075, LUZ, 0.01)
        for a in (0.6, 1.2, 1.94, 2.54):
            R.capa(np.maximum(segm2(x, y, (px, 2.24), (px + 0.28 * np.cos(a), 2.24 + 0.28 * np.sin(a))) - 0.012, np.hypot(x - px, y - 2.24) - 0.28), 0.095, YESO, 0.01)
        _guillotina(R, x, y, px, 4.25, 0.56, 1.35, (0, 1, 2)[c])
        R.capa(np.abs(x - x0 - 0.05) - 0.05, 0.09, NEGRO, 0.04)  # bajante
    for yy, h, g in ((3.28, 0.05, 0.06), (5.55, 0.06, 0.09), (6.42, 0.08, 0.13)):
        R.capa(np.abs(y - yy) - h, g, YESO, 0.03)
    for i in range(24):
        R.capa(rect(x, y, 0.15 + 0.3 * i, 6.24, 0.13, 0.18, 0.02), 0.11, YESO, 0.03)
    # tejado de pizarra
    d, r = losetas(x, y - 6.5, 0.24, 0.17)
    f = (y - 6.5) / 0.17
    t = 6.5 - y
    R.h = np.where(t < 0, 0.05 + 0.03 * (1 - (f - np.floor(f))) * ss(0, 0.012, d - 0.003), R.h).astype(F)
    R.m = np.where(t < 0, np.where(d < 0.004, NEGRO, tres(None, r, PIZARRA, PIZARRA, VIDRIO)), R.m).astype(np.int8)
    R.capa(np.abs(y - 8.34) - 0.06, 0.12, LADR2, 0.05)
    return talla(R, z, 0.0 * x - 1)


def chimenea(p):
    x, y, z = p
    P = Pieza(x.shape)
    R = Relieve(x.shape, LADR)
    n = np.maximum(np.abs(x) - 0.48, np.abs(z) - 0.26)
    t = np.where(np.abs(x) - 0.48 > np.abs(z) - 0.26, z, x)
    ladrillo(R, t + 3, y + 3, 0 * x - 1)
    P.d = np.maximum((n - R.h) * 0.8, np.abs(y - 0.65) - 0.65).astype(F)
    P.m = R.m
    for yy, g in ((1.12, 0.05), (1.24, 0.09)):
        P.mas(cajar(p, (0, yy, 0), (0.48 + g, 0.055, 0.26 + g), 0.02), YESO, 0.006)
    for k in range(4):
        q = np.hypot(x + 0.36 - 0.24 * k, z)
        P.mas(np.maximum(q - perfil(y, [1.28, 1.36, 1.6, 1.68, 1.74], [0.10, 0.078, 0.07, 0.095, 0.085]), np.abs(y - 1.51) - 0.23), NARANJA, 0.006)
        P.menos(np.maximum(q - 0.05, 1.6 - y), 0.004, NEGRO)
    return P


def marquesina(p):
    """visera de la entrada: losa blanca redondeada con canto azul, luces redondas por debajo y tirantes"""
    x, y, z = p
    P = Pieza(x.shape)
    ax = np.abs(x)
    f = smax(np.maximum(ax - 2.3, -z - 0.05), z - 1.75, 0.35)
    P.mas(smax(f, np.abs(y - 0.02) - 0.16, 0.03), YESO)
    P.mas(np.maximum(np.maximum(np.abs(f) - 0.02, np.abs(y - 0.02) - 0.085), 0.05 - z), AZUL, 0.004)
    P.mas(np.maximum(np.maximum(np.abs(f) - 0.03, np.abs(np.abs(y - 0.02) - 0.105) - 0.014), 0.05 - z), ORO, 0.003)
    for i in range(5):
        for j in range(2):
            q = np.hypot(x - 0.85 * (i - 2), z - 0.5 - 0.75 * j)
            # empotradas: si sobresalen, de lejos la tinta las convierte en anillas negras colgando
            P.mas(np.maximum(np.abs(q - 0.17) - 0.028, np.abs(y + 0.125) - 0.022), BRONCE, 0.004)
            P.mas(np.maximum(q - 0.155, np.abs(y + 0.128) - 0.018), LUZ, 0.002)
    for s in (-1, 1):
        P.mas(cap(p, (s * 2.14, 0.16, 1.3), (s * 2.14, 0.95, 0.0), 0.028), VERDE, 0.01)
        P.mas(esf(p, (s * 2.14, 0.2, 1.28), 0.06), BRONCE, 0.01)
    return P


def toldo(p):
    """toldo a rayas con volante de ondas: 2.4 de ancho, 0.95 de vuelo. Cuelga de y = 0 en la pared (z = 0)"""
    x, y, z = p
    P = Pieza(x.shape)
    ax = np.abs(x)
    raya = np.floor(x / 0.2 + 100) % 2 > 0
    onda = np.abs(np.sin((x / 0.2) * np.pi))
    y0 = -0.62 * np.clip(z / 0.95, 0, 1) - 0.02 * np.cos(x * 2 * np.pi / 0.2)
    lona = np.maximum(np.maximum(np.abs(y - y0) * 0.8 - 0.022, ax - 1.2), np.maximum(z - 0.95, -z))
    vol = np.maximum(np.maximum(np.abs(z - 0.95) - 0.02, ax - 1.2), np.maximum(y + 0.58, -0.80 - 0.05 * onda - y))
    P.mas(lona, ROJO)
    P.mas(vol, ROJO, 0.01)
    lado = np.maximum(np.abs(ax - 1.19) - 0.016, np.maximum(y - y0, np.maximum(-0.75 - y, np.maximum(-0.64 - y + 0.0 * z, np.abs(z - 0.475) - 0.475))))
    P.mas(lado, BLANCO)
    P.m = np.where((P.m == ROJO) & raya, BLANCO, P.m).astype(np.int8)
    P.mas(cap(p, (-1.2, -0.61, 0.94), (1.2, -0.61, 0.94), 0.022), METAL, 0.004)
    P.mas(cajar(p, (0, 0.02, 0.05), (1.24, 0.06, 0.07), 0.03), VERDE, 0.006)
    return P


def bus(p):
    """autobús rojo de dos pisos, de 8.4 m; el morro mira a +x"""
    x, y, z = p
    P = Pieza(x.shape)
    az = np.abs(z)
    base = smax(cajar(p, (0, 2.32, 0), (4.2, 1.92, 1.2), 0.30), 0.40 - y, 0.02)
    P.mas(base, ROJO)
    f = az - 1.2  # caras largas
    placa(P, np.maximum(np.abs(y - 2.42) - 0.16, np.abs(x) - 4.05), f, 0.0, 0.018, CREMA3)
    placa(P, np.maximum(np.abs(y - 0.86) - 0.02, np.abs(x) - 4.0), f, 0.0, 0.022, AMAR)
    placa(P, np.maximum(np.abs(y - 3.98) - 0.025, np.abs(x) - 3.9), f, -0.03, 0.035, CREMA3)
    # anuncio entre los dos pisos
    placa(P, rect(x * np.sign(z + 1e-9), y, -0.5, 2.42, 3.7, 0.40, 0.03), f, 0.005, 0.02, AMAR)
    placa(P, texto(x * np.sign(z + 1e-9), y, 'TEA. NOW.', -0.5 * 1.0, 2.42, 0.24), f, 0.016, 0.018, AZUL, 0.001)
    # ventanas de los dos pisos
    for yy, h, xs in ((1.72, 0.80, (-3.35, -2.20, -1.05, 0.10, 1.25)), (3.28, 0.74, (-3.35, -2.20, -1.05, 0.10, 1.25, 2.40, 3.45))):
        for c in xs:
            w = 0.98 if c < 3 else 0.80
            q = rect(x, y, c, yy, w, h, 0.10)
            placa(P, np.abs(q) - 0.035, f, 0.006, 0.02, NEGRO)
            placa(P, q, f, -0.004, 0.012, LUZ, 0.001)
            placa(P, np.maximum(np.abs(y - yy - h * 0.16) - 0.014, q), f, 0.004, 0.014, METAL, 0.001)
            # pasajeros a contraluz, cada uno con lo suyo: gorra, moño, bombín o el periódico abierto; y el reflejo del cristal
            k = round(c * 7.3 + yy * 3.1)
            if (c * 7.3) % 1 > 0.25:
                u, w2 = x - c + 0.14, y - yy + 0.10
                g = np.minimum(np.hypot(u, w2 * 0.95) - 0.13, rect(x, y, c - 0.14, yy - 0.42, 0.36, 0.42, 0.12))
                t = k % 4
                if t == 0:
                    g = np.minimum(g, np.minimum(np.maximum(np.hypot(u, w2 - 0.04) - 0.145, 0.05 - w2), np.maximum(np.abs(w2 - 0.06) - 0.016, np.abs(u - 0.10) - 0.13)))
                elif t == 1:
                    g = np.minimum(g, np.hypot(u + 0.09, w2 - 0.14) - 0.065)
                elif t == 2:
                    g = np.minimum(g, np.minimum(np.maximum(np.hypot(u, w2 - 0.06) - 0.125, 0.07 - w2), np.maximum(np.abs(w2 - 0.08) - 0.016, np.abs(u) - 0.19)))
                placa(P, np.maximum(g, q + 0.03), f, 0.002, 0.012, PIZARRA, 0.001)
                if t == 3:
                    placa(P, np.maximum(rect(x, y, c + 0.16, yy - 0.20, 0.40, 0.30, 0.02), q + 0.03), f, 0.005, 0.012, CREMA3, 0.001)
                    for m in range(3):
                        placa(P, np.maximum(rect(x, y, c + 0.16, yy - 0.12 - 0.07 * m, 0.30, 0.016, 0.004), q + 0.03), f, 0.009, 0.01, PIZARRA, 0.0005)
            for d, g2 in ((0.0, 0.030), (0.11, 0.012)):
                placa(P, np.maximum(np.abs((x - c - d - 0.20) * 0.82 + (y - yy) * 0.57 * -1.0) - g2, q + 0.05), f, 0.006, 0.010, BLANCO, 0.0008)
    q = rect(x, y, 2.45, 1.45, 0.92, 1.72, 0.06)  # puerta de delante
    placa(P, np.abs(q) - 0.03, f, 0.006, 0.02, NEGRO)
    placa(P, rect(np.abs(x - 2.45), y, 0.22, 1.52, 0.34, 1.46, 0.05), f, -0.002, 0.012, LUZ, 0.001)
    placa(P, rect(x, y, 3.72, 1.62, 0.56, 0.9, 0.10), f, -0.002, 0.014, VIDRIO, 0.001)
    # morro
    t = x - 4.2
    placa(P, rect(z, y, 0, 1.72, 1.96, 1.02, 0.14), t, -0.03, 0.045, NEGRO)
    for s in (-1, 1):
        placa(P, rect(z, y, s * 0.47, 1.72, 0.86, 0.90, 0.10), t, -0.01, 0.034, VIDRIO, 0.001)
        placa(P, np.maximum(segm2(z, y, (s * 0.47 - 0.2, 1.3), (s * 0.47 + 0.1, 2.15)) - 0.06, rect(z, y, s * 0.47, 1.72, 0.80, 0.84, 0.10)), t, 0.004, 0.026, CRISTAL, 0.001)
        placa(P, np.hypot(z - s * 0.80, y - 0.80) - 0.15, t, 0.0, 0.05, METAL)
        placa(P, np.hypot(z - s * 0.80, y - 0.80) - 0.115, t, 0.03, 0.04, LUZ, 0.002)
        placa(P, np.hypot(z - s * 0.50, y - 0.78) - 0.07, t, 0.0, 0.05, AMAR)
        P.mas(cap(p, (4.05, 1.95, s * 1.18), (4.32, 1.85, s * 1.42), 0.025), NEGRO)
        P.mas(cajar(p, (4.32, 1.72, s * 1.44), (0.04, 0.17, 0.09), 0.03), NEGRO)
        placa(P, rect(z, y, s * 0.52, 3.28, 0.90, 0.72, 0.10), t, -0.008, 0.03, NEGRO)
        placa(P, rect(z, y, s * 0.52, 3.28, 0.80, 0.62, 0.08), t, 0.0, 0.03, LUZ, 0.001)
    placa(P, rect(z, y, 0, 2.52, 1.5, 0.36, 0.05), t, 0.0, 0.03, NEGRO)
    placa(P, texto(-z, y, '25 ELM PARK', 0, 2.52, 0.17), t, 0.02, 0.022, AMAR, 0.001)
    for k in range(5):  # rejilla del radiador
        placa(P, rect(z, y, 0, 0.66 + 0.09 * k, 0.62, 0.045, 0.02), t, 0.0, 0.035, METAL)
    P.mas(cajar(p, (4.18, 0.50, 0), (0.10, 0.09, 1.12), 0.05), NEGRO, 0.02)
    placa(P, rect(z, y, 0, 0.50, 0.55, 0.12, 0.01), t, 0.09, 0.012, AMAR)
    # la trasera, que se ve de lleno cuando el autobús se va: dos ventanas con gente, el cartel de la línea, luces, matrícula y parachoques
    a = -x - 4.2
    for yy, h, gente in ((3.28, 0.76, ((-0.46, 1), (0.40, 0))), (1.74, 0.80, ((-0.30, 2), (0.46, 1)))):
        q = rect(z, y, 0, yy, 1.70, h, 0.12)
        placa(P, np.abs(q) - 0.038, a, 0.008, 0.022, NEGRO)
        placa(P, q, a, -0.004, 0.012, LUZ, 0.001)
        for c, t in gente:
            u, w2 = z - c, y - yy + 0.10
            g = np.minimum(np.hypot(u, w2 * 0.95) - 0.14, rect(z, y, c, yy - 0.42, 0.42, 0.42, 0.12))
            if t == 0:  # gorra
                g = np.minimum(g, np.maximum(np.hypot(u, w2 - 0.04) - 0.16, 0.04 - w2))
            elif t == 1:  # moño
                g = np.minimum(g, np.hypot(u, w2 - 0.17) - 0.07)
            else:  # bombín
                g = np.minimum(g, np.minimum(np.maximum(np.hypot(u, w2 - 0.06) - 0.135, 0.07 - w2), np.maximum(np.abs(w2 - 0.08) - 0.016, np.abs(u) - 0.20)))
            placa(P, np.maximum(g, q + 0.03), a, 0.002, 0.012, PIZARRA, 0.001)
        for c, d, g2 in ((-0.60, 0.0, 0.030), (-0.60, 0.11, 0.012), (0.26, 0.0, 0.030), (0.26, 0.11, 0.012)):
            placa(P, np.maximum(np.abs((z - c - d) * 0.82 - (y - yy) * 0.57) - g2, q + 0.05), a, 0.006, 0.010, BLANCO, 0.0008)
        placa(P, np.maximum(np.abs(z) - 0.030, q), a, 0.008, 0.018, NEGRO, 0.001)
    placa(P, rect(z, y, 0, 2.52, 1.34, 0.36, 0.05), a, 0.0, 0.03, NEGRO)
    placa(P, texto(z, y, '25 ELM PARK', 0, 2.52, 0.155), a, 0.02, 0.022, AMAR, 0.001)
    placa(P, rect(z, y, 0, 0.96, 0.92, 0.23, 0.03), a, 0.0, 0.022, NEGRO)
    placa(P, rect(z, y, 0, 0.96, 0.87, 0.18, 0.02), a, 0.01, 0.022, AMAR, 0.001)
    placa(P, texto(z, y, 'K525 MOZ', 0, 0.96, 0.115), a, 0.02, 0.02, NEGRO, 0.001)  # K. 525: la Pequeña serenata nocturna
    for s in (-1, 1):
        placa(P, rect(z, y, s * 0.80, 0.96, 0.20, 0.60, 0.06), a, 0.0, 0.03, NEGRO)
        for k, m in enumerate((NARANJA, ROJO, BLANCO)):
            placa(P, np.hypot(z - s * 0.80, y - 1.14 + 0.18 * k) - 0.074, a, 0.02, 0.026, m, 0.002)
    P.mas(cajar(p, (-4.18, 0.50, 0), (0.10, 0.09, 1.12), 0.05), NEGRO, 0.02)
    # ruedas y sus arcos
    for c in (-2.55, 3.18):
        r = np.hypot(x - c, y - 0.50)
        P.menos(np.maximum(r - 0.62, 0.86 - az), 0.01, NEGRO)
        P.mas(np.maximum(np.maximum(np.abs(r - 0.64) - 0.035, 0.42 - y), np.abs(f) - 0.03), NEGRO, 0.006)
        P.mas(smax(r - 0.50, np.abs(az - 1.02) - 0.15, 0.04), GOMA)
        P.mas(np.maximum(r - 0.30, np.abs(az - 1.03) - 0.155), METAL, 0.01)
        P.menos(np.maximum(np.abs(r - 0.21) - 0.045, 1.155 - az), 0.01)
        a = np.arctan2(y - 0.5, x - c)
        P.mas(np.maximum(np.hypot(r - 0.21, 0) * 0 + np.abs(np.sin(a * 4)) * r - 0.03, np.maximum(np.abs(r - 0.2) - 0.05, np.abs(az - 1.05) - 0.145)), METAL, 0.004)
        P.mas(np.maximum(r - 0.09, np.abs(az - 1.05) - 0.17), ROJO, 0.01)
    P.mas(cajar(p, (0, 0.42, 0), (3.9, 0.09, 1.0), 0.03), NEGRO, 0.02)
    return P


def cabina(p):
    """cabina roja de teléfonos: 0.92 x 2.55"""
    x, y, z = p
    P = Pieza(x.shape)
    ax, az = np.abs(x), np.abs(z)
    n, t = np.maximum(ax, az), np.where(ax > az, z, x)
    at = np.abs(t)
    P.mas(np.maximum(n - 0.415, np.abs(y - 1.16) - 1.10), LUZ)
    P.mas(smax(n - 0.49, np.abs(y - 0.08) - 0.08, 0.02), ROJO, 0.006)
    P.mas(np.maximum(np.abs(n - 0.41) - 0.05, np.maximum(np.abs(y - 0.25) - 0.13, at - 0.44)), ROJO, 0.006)
    P.mas(np.maximum(np.maximum(ax, az) - 0.46, np.maximum(0.335 - np.minimum(ax, az), np.abs(y - 1.15) - 1.10)), ROJO, 0.01)  # postes
    hoja = np.maximum(at - 0.345, np.abs(y - 1.15) - 0.80)
    for c in (-0.165, 0.165):
        P.mas(np.maximum(np.maximum(np.abs(t - c) - 0.013, hoja), np.abs(n - 0.425) - 0.02), ROJO, 0.004)
    for k in range(7):
        P.mas(np.maximum(np.maximum(np.abs(y - 0.38 - 0.262 * k) - 0.015, hoja - 0.02), np.abs(n - 0.425) - 0.022), ROJO, 0.004)
    P.mas(np.maximum(np.abs(at - 0.345) - 0.026, np.maximum(np.abs(n - 0.43) - 0.03, np.abs(y - 1.15) - 0.86)), ROJO, 0.006)
    # friso con el rótulo, frontón y cúpula
    P.mas(smax(n - 0.475, np.abs(y - 2.10) - 0.13, 0.015), ROJO, 0.008)
    P.mas(np.maximum(rect(t, y, 0, 2.10, 0.70, 0.145, 0.02), np.abs(n - 0.478) - 0.012), LUZ, 0.002)
    P.mas(np.maximum(texto(t * np.where(ax > az, -np.sign(x), np.sign(z)), y, 'TELEPHONE', 0, 2.10, 0.075), np.abs(n - 0.488) - 0.014), NEGRO, 0.001)
    P.mas(smax(n - 0.50, np.abs(y - 2.235) - 0.022, 0.012), ROJO, 0.006)
    arco = np.maximum(np.hypot(t, y - 1.90) - 0.56, 2.24 - y)
    P.mas(np.maximum(arco, n - 0.465), ROJO, 0.01)
    P.mas(np.maximum(np.abs(np.hypot(t, y - 1.90) - 0.53) - 0.016, np.maximum(np.abs(n - 0.47) - 0.014, 2.25 - y)), ORO, 0.003)
    P.mas(np.maximum(elip(p, (0, 2.36, 0), (0.47, 0.20, 0.47)), 2.3 - y), ROJO, 0.02)
    # corona sencilla en cada frontón
    P.mas(np.maximum(np.hypot(t, (y - 2.345) * 1.1) - 0.045, np.abs(n - 0.47) - 0.022), ORO, 0.004)
    # teléfono dentro
    P.mas(cajar(p, (0, 1.3, -0.30), (0.16, 0.24, 0.08), 0.02), NEGRO)
    P.mas(cap(p, (-0.10, 1.22, -0.2), (-0.10, 1.42, -0.2), 0.035), NEGRO)
    return P


def buzon(p):
    x, y, z = p
    P = Pieza(x.shape)
    ro, th = np.hypot(x, z), np.arctan2(x, z)
    P.mas(np.maximum(ro - 0.29, np.abs(y - 0.11) - 0.11), NEGRO)
    P.mas(np.maximum(ro - 0.255, np.abs(y - 0.75) - 0.60), ROJO, 0.01)
    P.mas(np.hypot(ro - 0.262, y - 0.24) - 0.022, ROJO, 0.01)
    P.mas(smax(ro - perfil(y, [1.33, 1.38, 1.42, 1.5, 1.56, 1.6], [0.27, 0.33, 0.33, 0.28, 0.15, 0.02]), np.abs(y - 1.46) - 0.13, 0.01), ROJO, 0.008)
    P.mas(np.hypot(ro - 0.325, y - 1.40) - 0.016 + 0.008 * np.cos(th * 26), GRANATE, 0.004)
    u, f = th * 0.255, ro - 0.255
    d = np.where(z > 0, 0.0, 9.0)
    P.mas(np.maximum(rect(u, y, 0, 1.16, 0.30, 0.09, 0.02) + d, np.abs(f - 0.01) - 0.03), GRANATE, 0.006)
    P.mas(np.maximum(rect(u, y, 0, 1.16, 0.23, 0.032, 0.01) + d, np.abs(f - 0.03) - 0.016), NEGRO, 0.002)
    P.mas(np.maximum(rect(u, y, 0, 0.88, 0.19, 0.26, 0.015) + d, np.abs(f - 0.005) - 0.018), BLANCO, 0.003)
    for k in range(4):
        P.mas(np.maximum(rect(u, y, 0, 0.95 - 0.045 * k, 0.13, 0.014) + d, np.abs(f - 0.016) - 0.012), NEGRO, 0.001)
    P.mas(np.maximum(np.abs(rect(u, y, 0, 0.74, 0.34, 0.80, 0.03)) + d - 0.006, np.abs(f) - 0.012), GRANATE, 0.004)
    return P


def farolalon(p):
    """farola negra de hierro con farol de cristal: 4.1 m"""
    x, y, z = p
    P = Pieza(x.shape)
    ro, th = np.hypot(x, z), np.arctan2(z, x)
    P.mas(np.maximum(ro - perfil(y, [0, 0.1, 0.16, 0.5, 0.85, 0.95, 1.05], [0.21, 0.21, 0.15, 0.13, 0.085, 0.12, 0.06]) + 0.010 * np.abs(np.sin(th * 6)) * ss(0.95, 0.7, y), np.abs(y - 0.55) - 0.55), VERDE)
    P.mas(np.maximum(ro - perfil(y, [0.9, 1.4, 3.0, 3.1], [0.06, 0.05, 0.042, 0.05]), np.abs(y - 2.0) - 1.12), VERDE, 0.015)
    for yy, r in ((0.97, 0.10), (1.5, 0.062), (2.75, 0.065), (3.02, 0.075)):
        P.mas(np.hypot(ro - r * 0.7, y - yy) - r * 0.42, BRONCE, 0.008)
    P.mas(cap(p, (-0.30, 2.86, 0), (0.30, 2.86, 0), 0.020), VERDE, 0.01)
    for s in (-1, 1):
        P.mas(esf(p, (s * 0.31, 2.86, 0), 0.036), BRONCE, 0.004)
        P.mas(np.maximum(np.abs(np.hypot(x - s * 0.13, y - 2.74) - 0.085) - 0.013, np.abs(z) - 0.013), VERDE, 0.006)
    # farol: pirámide de cuatro cristales, más ancha arriba
    n = np.maximum(np.abs(x), np.abs(z))
    w = 0.115 + 0.115 * np.clip((y - 3.16) / 0.50, 0, 1)
    P.mas(np.maximum(n - w, np.abs(y - 3.41) - 0.25) * 0.9, LUZ)
    P.mas(np.maximum(np.maximum(np.abs(n - w) - 0.018, w - 0.03 - np.minimum(np.abs(x), np.abs(z))), np.abs(y - 3.41) - 0.26), VERDE, 0.004)
    for yy, r in ((3.14, 0.135), (3.67, 0.255)):
        P.mas(smax(n - r, np.abs(y - yy) - 0.024, 0.01), VERDE, 0.006)
    P.mas(np.maximum(n - perfil(y, [3.68, 3.74, 3.88, 3.93], [0.25, 0.20, 0.10, 0.07]), np.abs(y - 3.80) - 0.13), VERDE, 0.006)
    P.mas(np.maximum(n - 0.075, np.abs(y - 3.96) - 0.035), BRONCE, 0.006)
    P.mas(tira(p, [(0, 3.98, 0), (0, 4.06, 0), (0, 4.14, 0)], [0.03, 0.045, 0.012]), BRONCE, 0.008)
    return P


def platano(p):
    """plátano de sombra londinense, en otoño (la misma copa de hojas de cinco puntas que el cerezo del vídeo 12)"""
    x, y, z = p
    P = wei.cerezo(p)
    m = np.full(P.m.shape, HOJA, np.int8)
    m = np.where(P.m == wei.TRONCO, np.where(np.sin(y * 7 + 2 * np.sin(x * 9)) * np.sin(np.arctan2(z, x) * 3 + y * 4) > 0.35, CREMA2, CORTEZA), m)
    c = azar(np.floor(x * 2.1), np.floor(z * 2.1), np.floor(y * 2.1))
    m = np.where(P.m == wei.PETALO, np.where(c < 0.5, AMAR, np.where(c < 0.8, NARANJA, VERDECL)), m)
    m = np.where(P.m == wei.ORO, QUESO, m)
    P.m = m.astype(np.int8)
    return P


def acera(p):
    """losas de acera londinense, 2.4 x 2.4"""
    x, y, z = p
    R = Relieve(x.shape, HORM)
    d, r = losetas(x, y, 0.8, 0.6)
    R.h = (0.016 * np.sqrt(ss(0, 0.02, d - 0.008)) + 0.0009 * np.sin(x * 31 + r * 9 + 2 * np.sin(y * 17)) * np.sin(y * 37 + r * 5)).astype(F)
    R.m = np.where(d < 0.008, PIZARRA, tres(None, r, HORM, HORM2, YESO)).astype(np.int8)
    for k, (cx, cy) in enumerate(((0.5, 0.4), (1.7, 1.3), (1.1, 2.0))):  # grietas y chicles
        R.h = np.where(segm2(x, y, (cx, cy), (cx + 0.18, cy + 0.12 * (-1) ** k)) + 0.012 * np.sin(x * 60) < 0.006, 0.004, R.h).astype(F)
        R.capa(np.hypot(x - cx - 0.3, y - cy + 0.1) - 0.02, 0.018, PIZARRA, 0.02)
    return talla(R, z, 0.0 * x - 1)


def asfalto(p):
    """calzada: 3.6 x 3.6, con línea discontinua, doble raya amarilla y alcantarilla (x = desde el bordillo)"""
    x, y, z = p
    R = Relieve(x.shape, PIZARRA)
    c1, c2 = np.floor(x / 0.024), np.floor(y / 0.024)
    g = azar(c1, c2)
    chi = np.hypot((x / 0.024 - c1 - 0.5), (y / 0.024 - c2 - 0.5)) - 0.40
    R.h = (0.004 + 0.003 * g * (chi < 0) + 0.003 * np.sin(x * 3.1 + 2 * np.sin(y * 1.745)) * np.sin(y * 2 * np.pi / 3.6)).astype(F)
    R.m = np.where((chi < 0) & (g > 0.955), HORM2, PIZARRA).astype(np.int8)
    # grietas selladas con brea, finas y sueltas
    for x0, y0, a, l in ((0.95, 0.75, 1.1, 0.8), (2.65, 2.55, -0.7, 0.95), (2.35, 1.05, 0.35, 0.6)):
        u = (x - x0) * np.cos(a) + (y - y0) * np.sin(a)
        v = -(x - x0) * np.sin(a) + (y - y0) * np.cos(a) + 0.05 * np.sin(u * 9) + 0.02 * np.sin(u * 23)
        R.m = np.where(np.maximum(np.abs(v) - 0.013, np.abs(u) - l / 2) < 0, NEGRO, R.m).astype(np.int8)
    for c in (0.24, 0.40):
        R.capa(np.abs(x - c) - 0.05, 0.014, AMAR, 0.006)
    R.capa(np.maximum(np.abs(x - 3.45) - 0.07, np.abs((y % 1.8) - 0.9) - 0.5), 0.014, BLANCO, 0.006)
    r = np.hypot(x - 1.6, y - 1.8)
    R.capa(r - 0.36, 0.016, METAL, 0.02)
    R.capa(np.abs(r - 0.32) - 0.015, 0.026, METAL, 0.01)
    q = np.maximum(np.maximum(np.abs(((x + y) / 0.09) % 1 - 0.5), np.abs(((x - y) / 0.09) % 1 - 0.5)) * 0.09 - 0.028, r - 0.29)
    R.capa(q, 0.026, METAL, 0.01)
    return talla(R, z, 0.0 * x - 1)


# ------------------------------------------------------------------------------------------------ el despacho del jefe
def murodesp(p):
    """pared del despacho: tableros de roble abajo, pintura verde claro arriba y listón para colgar cuadros. 2.4 x 3.4"""
    x, y, z = p
    R = Relieve(x.shape, YESO2)
    R.h = (0.002 * np.sin(x * 9 + np.sin(y * 7)) * np.sin(y * 11)).astype(F)
    # papel pintado a rayas finas con rombos
    u = (x % 0.3) - 0.15
    R.capa(np.maximum(np.abs(np.abs(u) - 0.13) - 0.006, 1.2 - y), 0.004, CELESTE, 0.004)
    v = ((y - 1.2) % 0.3) - 0.15
    R.capa(np.maximum(np.abs(u) + np.abs(v) - 0.045, 1.22 - y), 0.006, CREMA3, 0.004)
    veta = 0.003 * ss(0.3, 0, np.abs(np.sin(x * 70 + 1.8 * np.sin(y * 5))))
    b = y - 1.16
    R.h = np.where(b < 0, veta, R.h).astype(F)
    R.m = np.where(b < 0, ROBLE, R.m).astype(np.int8)
    for k in range(4):
        q = rect(x, y, 0.3 + 0.6 * k, 0.66, 0.46, 0.72, 0.01)
        R.capa(np.abs(q) - 0.022, 0.03, ROBLE2, 0.018)
        R.capa(q + 0.07, 0.022, ROBLE, 0.03)
    R.capa(y - 0.17, 0.03, ROBLE2, 0.02)
    R.capa(np.abs(y - 0.185) - 0.018, 0.045, BRONCE, 0.016)
    R.capa(np.abs(y - 1.17) - 0.05, 0.05, ROBLE2, 0.03)
    R.capa(np.abs(y - 2.72) - 0.035, 0.035, ROBLE2, 0.025)
    R.capa(2.96 - y, 0.03, YESO, 0.02)
    for c in (3.02, 3.14, 3.27):
        R.capa(np.abs(y - c) - 0.04, 0.06, YESO, 0.03)
    return talla(R, z, 0.0 * x - 1)


def murollaves(p):
    """la misma pared con el cajetín de las llaves y el esquema de la línea"""
    x, y, z = p
    P = murodesp(p)
    R = Relieve(x.shape, YESO2)
    q = rect(x, y, 0.62, 2.0, 0.92, 0.98, 0.02)
    R.capa(q, 0.07, ROBLE2, 0.02)
    R.capa(q + 0.06, 0.03, VERDE, 0.01)
    R.h = np.where(q + 0.06 < 0, 0.03, R.h).astype(F)
    for i in range(5):
        for j in range(3):
            cx, cy = 0.62 + 0.155 * (i - 2), 2.30 - 0.29 * j
            r = azar(i, j)
            R.capa(np.hypot(x - cx, y - cy) - 0.014, 0.06, ORO, 0.012)
            if r > 0.18:
                m = (ORO, METAL, BRONCE)[int(r * 97) % 3]
                R.capa(np.abs(np.hypot(x - cx, y - cy + 0.045) - 0.032) - 0.010, 0.05, m, 0.008)
                R.capa(segm2(x, y, (cx, cy - 0.08), (cx, cy - 0.17)) - 0.009, 0.05, m, 0.008)
                for dd in (0.135, 0.162):
                    R.capa(rect(x, y, cx + 0.016, cy - dd, 0.03, 0.014), 0.05, m, 0.006)
    q = rect(x, y, 1.76, 2.0, 1.02, 0.72, 0.02)
    R.capa(q, 0.045, BRONCE, 0.02)
    R.capa(q + 0.045, 0.055, CREMA3, 0.008)
    pts = [(1.34, 1.84), (1.56, 1.84), (1.70, 1.98), (1.94, 1.98), (2.05, 2.09), (2.18, 2.09)]
    for a, b in zip(pts[:-1], pts[1:]):
        R.capa(segm2(x, y, a, b) - 0.020, 0.066, VERDE, 0.008)
    for a, b in (((1.45, 2.22), (1.62, 2.05)), ((1.62, 2.05), (1.62, 1.78)), ((1.86, 2.24), (1.86, 1.76))):
        R.capa(segm2(x, y, a, b) - 0.018, 0.064, ROJO if a[0] < 1.7 else AZUL, 0.008)
    for c in ((1.34, 1.84), (1.50, 1.84), (1.86, 1.98), (2.05, 2.09), (2.18, 2.09), (1.45, 2.22), (1.62, 1.78), (1.86, 2.24), (1.86, 1.76)):
        R.capa(np.hypot(x - c[0], y - c[1]) - 0.032, 0.075, NEGRO, 0.012)
        R.capa(np.hypot(x - c[0], y - c[1]) - 0.018, 0.082, BLANCO, 0.008)
    g = np.maximum(rect(x, y, 0.62, 2.0, 0.92, 0.98, 0.02), 0 * x - 1)
    g = np.minimum(g, q)
    P.mas(np.maximum(np.maximum(g, (z - R.h) * 0.75), -z - 0.02), ROBLE)
    dentro = (g < 0) & (z > 0.012)
    P.m = np.where(dentro, R.m, P.m).astype(np.int8)
    return P


def mesaof(p):
    """escritorio del jefe con todo encima: papeles, taza, teléfono rojo, lámpara de banquero y placa"""
    x, y, z = p
    P = Pieza(x.shape)
    ax = np.abs(x)
    veta = 0.003 * ss(0.3, 0, np.abs(np.sin(z * 60 + 1.6 * np.sin(x * 4))))
    P.mas(cajar(p, (0, 0.80, 0), (1.0, 0.035, 0.46), 0.02) + veta, ROBLE)
    P.mas(cajar(p, (0, 0.755, 0), (0.96, 0.02, 0.43), 0.012), ROBLE2, 0.006)
    P.mas(cajar(p, (0, 0.838, 0.04), (0.55, 0.006, 0.31), 0.004), VERDE, 0.002)
    P.mas(np.maximum(np.abs(rect(x, z, 0, 0.04, 1.06, 0.58, 0.01)) - 0.006, np.abs(y - 0.845) - 0.004), ORO, 0.001)
    q = (ax, y, z)
    P.mas(cajar(q, (0.70, 0.39, 0), (0.25, 0.36, 0.40), 0.012) + veta, ROBLE, 0.004)
    P.mas(cajar(q, (0.70, 0.04, 0), (0.265, 0.04, 0.415), 0.012), ROBLE2, 0.006)
    P.mas(cajar(p, (0, 0.44, -0.36), (0.5, 0.30, 0.02), 0.01) + veta, ROBLE)
    for k in range(3):
        cy = 0.62 - 0.22 * k
        placa(P, rect(ax, y, 0.70, cy, 0.40, 0.18, 0.012), z, 0.40, 0.018, ROBLE2, 0.006)
        P.mas(tira(q, [(0.63, cy + 0.01, 0.42), (0.65, cy - 0.02, 0.45), (0.75, cy - 0.02, 0.45), (0.77, cy + 0.01, 0.42)], [0.011] * 4), ORO, 0.004)
        placa(P, np.hypot(ax - 0.70, y - cy - 0.045) - 0.018, z, 0.415, 0.010, ORO, 0.002)
    # papeles, taza de té, placa
    for k, (cx, cz, g, m) in enumerate(((-0.28, 0.10, 0.2, CREMA3), (-0.24, 0.08, -0.12, BLANCO), (0.20, 0.16, 0.35, CREMA3))):
        c, s = np.cos(g), np.sin(g)
        u, v = (x - cx) * c - (z - cz) * s, (x - cx) * s + (z - cz) * c
        P.mas(np.maximum(rect(u, v, 0, 0, 0.21, 0.29), np.abs(y - 0.851 - 0.006 * k) - 0.0035), m, 0.001)
        for j in range(5):
            P.mas(np.maximum(rect(u, v, 0, -0.09 + 0.04 * j, 0.15, 0.010), np.abs(y - 0.855 - 0.006 * k) - 0.0025), AZUL if k < 2 else NEGRO, 0.0)
    t = (x - 0.46, y, z - 0.22)
    ro = np.hypot(t[0], t[2])
    P.mas(np.maximum(ro - perfil(y, [0.84, 0.855, 0.87], [0.09, 0.10, 0.10]), np.abs(y - 0.852) - 0.012), BLANCO, 0.003)
    P.mas(np.maximum(ro - 0.055, np.abs(y - 0.915) - 0.062), ROJO, 0.006)
    P.mas(np.maximum(ro - 0.047, 0.90 - y), CORTEZA) if False else None
    P.menos(np.maximum(ro - 0.046, 0.955 - y), 0.003, CORTEZA)
    P.mas(np.maximum(np.abs(np.hypot(t[0] - 0.06, y - 0.915) - 0.033) - 0.010, np.abs(t[2]) - 0.011), ROJO, 0.004)
    P.mas(poli2(z - 0.40, y - 0.84, [(-0.04, 0), (0.05, 0), (0.0, 0.10)]) * 0 + smax(np.maximum(poli2(z - 0.36, y - 0.84, [(-0.045, 0), (0.05, 0), (0.0, 0.10)]), np.abs(x) - 0.27), -9.0 + 0 * x, 0.01), BRONCE, 0.003)
    # teléfono rojo
    t = (x + 0.68, y - 0.84, z - 0.08)
    P.mas(smax(cajar(t, (0, 0.05, 0), (0.125, 0.055, 0.115), 0.03), t[1] - 0.09 + 0.35 * (t[2] - 0.0), 0.02), ROJO)
    P.mas(tira(t, [(-0.14, 0.125, -0.05), (-0.10, 0.155, -0.05), (0.10, 0.155, -0.05), (0.14, 0.125, -0.05)], [0.040, 0.024, 0.024, 0.040], 0.01), ROJO, 0.004)
    g = np.hypot(t[0], (t[2] - 0.045) * 1.05)
    P.mas(np.maximum(np.abs(g - 0.045) - 0.020, np.abs(t[1] - 0.085 + 0.35 * t[2]) - 0.012), BLANCO, 0.003)
    # lámpara de banquero
    t = (x - 0.72, y - 0.84, z + 0.14)
    ro = np.hypot(t[0], t[2])
    P.mas(np.maximum(ro - perfil(t[1], [0, 0.02, 0.05], [0.11, 0.10, 0.03]), np.abs(t[1] - 0.025) - 0.025), ORO)
    P.mas(cap(t, (0, 0.03, 0), (0, 0.34, 0), 0.013), ORO, 0.01)
    P.mas(np.maximum(np.hypot(t[2] - 0.03, t[1] - 0.33) - 0.085, np.maximum(np.abs(t[0]) - 0.20, 0.33 - t[1])), VERDE, 0.004)
    P.mas(np.maximum(np.hypot(t[2] - 0.03, t[1] - 0.33) - 0.060, np.maximum(np.abs(t[0]) - 0.18, np.abs(t[1] - 0.325) - 0.012)), LUZ, 0.001)
    P.mas(np.maximum(np.abs(np.hypot(t[2] - 0.03, t[1] - 0.33) - 0.078) - 0.012, np.maximum(np.abs(np.abs(t[0]) - 0.20) - 0.010, 0.325 - t[1])), ORO, 0.003)
    return P


def equipo(p):
    """equipo de música: amplificador con agujas y lector de discos con la bandeja fuera. 0.95 x 0.62"""
    x, y, z = p
    P = Pieza(x.shape)
    P.mas(cajar(p, (0, 0.17, 0), (0.475, 0.155, 0.24), 0.02), METAL)
    P.mas(cajar(p, (0, 0.46, 0), (0.475, 0.115, 0.24), 0.02), NEGRO, 0.004)
    for s in (-1, 1):
        P.mas(cajar(p, (s * 0.48, 0.17, 0), (0.022, 0.165, 0.25), 0.01), ROBLE, 0.004)
        for zz in (-0.15, 0.15):
            P.mas(cajar(p, (s * 0.36, 0.0, zz), (0.045, 0.022, 0.045), 0.01), NEGRO, 0.004)
    f = z - 0.24
    for s in (0, 1):  # vúmetros
        cx = -0.31 + 0.23 * s
        placa(P, rect(x, y, cx, 0.22, 0.21, 0.15, 0.02), f, 0.0, 0.016, NEGRO)
        placa(P, rect(x, y, cx, 0.22, 0.17, 0.11, 0.01), f, 0.008, 0.012, LUZ, 0.001)
        for a in np.linspace(-0.7, 0.7, 7):
            placa(P, segm2(x, y, (cx + 0.09 * np.sin(a), 0.165 + 0.09 * np.cos(a)), (cx + 0.105 * np.sin(a), 0.165 + 0.105 * np.cos(a))) - 0.0035, f, 0.018, 0.006, ROJO if a > 0.4 else NEGRO, 0.0)
        a = 0.35 - 0.2 * s
        placa(P, segm2(x, y, (cx, 0.172), (cx + 0.085 * np.sin(a), 0.172 + 0.085 * np.cos(a))) - 0.004, f, 0.022, 0.006, ROJO, 0.0)
    r = np.hypot(x - 0.27, y - 0.17)  # mando grande
    placa(P, r - 0.105, f, 0.0, 0.02, NEGRO)
    P.mas(np.maximum(r - 0.082 + 0.004 * np.cos(np.arctan2(y - 0.17, x - 0.27) * 24), np.abs(f - 0.035) - 0.045), METAL, 0.004)
    placa(P, segm2(x, y, (0.27, 0.19), (0.27, 0.24)) - 0.008, f, 0.082, 0.006, ROJO, 0.001)
    for k in range(6):
        P.mas(np.maximum(np.hypot(x + 0.38 - 0.075 * k, y - 0.085) - 0.022, np.abs(f - 0.015) - 0.025), (NEGRO, NEGRO, NEGRO, ROJO, NEGRO, NEGRO)[k], 0.003)
    # lector: bandeja con el disco, pantalla y botones
    P.mas(cajar(p, (-0.10, 0.455, 0.36), (0.19, 0.014, 0.17), 0.008), GOMA)
    q = np.hypot(x + 0.10, z - 0.38)
    an = np.arctan2(z - 0.38, x + 0.10)
    disc = np.maximum(np.maximum(q - 0.135, 0.022 - q), np.abs(y - 0.474) - 0.006)
    P.mas(disc, CRISTAL)
    ar = np.sin(an * 2 + 0.6)
    P.m = np.where((disc < 0.003) & (P.m == CRISTAL) & (q > 0.045) & (ar > 0.72), np.where(ar > 0.93, AMAR, np.where(ar > 0.83, ROSA, CELESTE)), P.m).astype(np.int8)
    placa(P, rect(x, y, -0.10, 0.455, 0.40, 0.055, 0.01), f, 0.0, 0.010, METAL)
    placa(P, rect(x, y, -0.10, 0.53, 0.36, 0.055, 0.008), f, 0.0, 0.012, VIDRIO)
    placa(P, texto(x, y, 'MOZART', -0.10, 0.53, 0.034), f, 0.010, 0.006, VERDECL, 0.0)
    placa(P, rect(x, y, 0.28, 0.46, 0.17, 0.13, 0.02), f, 0.01, 0.03, VERDECL, 0.004)
    placa(P, poli2(x, y, [(0.25, 0.42), (0.25, 0.50), (0.325, 0.46)]) - 0.006, f, 0.035, 0.012, BLANCO, 0.001)
    for k in range(3):
        placa(P, rect(x, y, 0.415, 0.41 + 0.05 * k, 0.05, 0.034, 0.008), f, 0.005, 0.02, METAL, 0.002)
    return P


def altavozg(p):
    """caja de altavoz de madera, 0.95 x 1.75 x 0.62: de aquí sale Mozart"""
    x, y, z = p
    P = Pieza(x.shape)
    veta = 0.003 * ss(0.3, 0, np.abs(np.sin(x * 55 + 1.6 * np.sin(y * 4.1) + z * 40)))
    P.mas(cajar(p, (0, 0.89, 0), (0.475, 0.86, 0.31), 0.03) + veta, ROBLE)
    f = z - 0.31
    placa(P, np.abs(rect(x, y, 0, 0.89, 0.86, 1.63, 0.03)) - 0.022, f, 0.0, 0.022, ROBLE2, 0.006)
    placa(P, rect(x, y, 0, 0.89, 0.82, 1.59, 0.03), f, -0.008, 0.010, GOMA, 0.002)
    for cy, r in ((0.60, 0.33), (1.21, 0.185), (1.52, 0.085)):
        q = np.hypot(x, y - cy)
        P.menos(np.maximum(q - r * 0.86, -f - 0.10), 0.006, NEGRO)
        P.mas(np.maximum(np.abs(q - r * 0.94) - r * 0.09, np.abs(f) - 0.024), METAL, 0.006)
        P.mas(np.maximum(np.abs(q - r * 0.78) - r * 0.10, np.abs(f - 0.012 + ((q - r * 0.78) / (r * 0.10)) ** 2 * 0.02) - 0.018), NEGRO, 0.004)
        cono = np.maximum(np.abs(f + 0.02 + 0.09 * (1 - np.clip(q / (r * 0.7), 0, 1))) - 0.012, q - r * 0.72)
        P.mas(cono + 0.003 * np.cos(q * 180), CREMA2 if r > 0.1 else ORO, 0.002)
        P.mas(elip((x, y - cy, f + 0.075), (0, 0, 0), (r * 0.27, r * 0.27, r * 0.24)), NEGRO if r > 0.1 else ORO, 0.004)
        for k in range(6):
            a = k * np.pi / 3 + 0.3
            P.mas(np.maximum(np.hypot(x - r * 0.95 * np.cos(a), y - cy - r * 0.95 * np.sin(a)) - 0.013, np.abs(f - 0.024) - 0.010), ORO, 0.001)
    ax, ay = np.abs(x), np.abs(y - 0.89)
    P.mas(np.maximum(smax(cajar(p, (0, 0.89, 0), (0.488, 0.873, 0.323), 0.03), 1.21 - ax - ay, 0.004), -9.0), BRONCE, 0.004)
    placa(P, rect(x, y, 0, 0.165, 0.26, 0.05, 0.01), f, 0.006, 0.010, ORO, 0.001)
    for s in (-1, 1):
        P.mas(cajar(p, (s * 0.36, 0.015, 0), (0.05, 0.03, 0.22), 0.01), NEGRO, 0.004)
    return P


def monitores(p):
    """seis televisores de vigilancia en su estantería: 2.5 x 1.55 x 0.5"""
    x, y, z = p
    P = Pieza(x.shape)
    P.mas(cajar(p, (0, 0.78, -0.10), (1.25, 0.78, 0.14), 0.02), VERDE)
    for yy in (0.03, 0.78, 1.53):
        P.mas(cajar(p, (0, yy, 0), (1.27, 0.03, 0.26), 0.012), METAL, 0.004)
    f = z - 0.24
    for i in range(3):
        for j in range(2):
            cx, cy = 0.83 * (i - 1), 0.42 + 0.75 * j
            u, v = x - cx, y - cy
            P.mas(cajar((u, v, z), (0, 0, 0.0), (0.385, 0.33, 0.24), 0.05), HORM if (i + j) % 2 else NEGRO, 0.003)
            q = rect(u, v, -0.05, 0.02, 0.56, 0.46, 0.08)
            placa(P, np.abs(q - 0.02) - 0.022, f, 0.0, 0.022, NEGRO, 0.006)
            pan = np.maximum(q, np.abs(f - 0.004 + 0.25 * (u + 0.05) ** 2 + 0.25 * v ** 2) - 0.012)
            P.mas(pan, CELESTE, 0.002)
            s, t = u + 0.05, v - 0.02
            # lo que se ve en cada pantalla: suelo, tornos y siluetas de la banda haciendo de las suyas
            e = np.full(x.shape, CELESTE)
            e = np.where(t < -0.09, VIDRIO, e)
            k = i + 3 * j
            sil = lambda a, b, r: np.minimum(np.hypot(s - a, t - b - 2.3 * r) - r, rect(s, t, a, b, 2.1 * r, 3.0 * r, r * 0.7))  # noqa: E731
            if k == 0:
                e = np.where(np.abs((s % 0.13) - 0.065) - 0.022 + 9 * (t > -0.02) + 9 * (t < -0.17) < 0, METAL, e)
                e = np.where(sil(0.02, 0.05, 0.055) < 0, GRANATE, e)
                e = np.where(poli2(s, t, [(-0.03, 0.225), (0.07, 0.225), (0.08, 0.275), (0.045, 0.245), (0.02, 0.285), (-0.005, 0.245), (-0.04, 0.275)]) < 0, AMAR, e)
            elif k == 1:
                e = np.where(sil(-0.12, -0.03, 0.045) < 0, MORADO, e)
                e = np.where(np.minimum(np.hypot(s - 0.06, t - 0.08) - 0.05, np.hypot(s - 0.13, t - 0.03) - 0.06) < 0, ROSA, e)
                e = np.where(segm2(s, t, (-0.10, -0.01), (0.0, 0.05)) - 0.014 < 0, MORADO, e)
            elif k == 2:
                e = np.where(sil(-0.10, -0.03, 0.05) < 0, NARANJA, e)
                e = np.where(sil(0.11, -0.05, 0.042) < 0, BLANCO, e)
                e = np.where(rect(s, t, 0.005, -0.06, 0.09, 0.07, 0.01) < 0, ROJO, e)
            elif k == 3:
                e = np.where(rect(s, t, 0.09, 0.0, 0.17, 0.34, 0.01) < 0, AZUL, e)
                e = np.where(sil(-0.09, -0.03, 0.05) < 0, NEGRO, e)
                for a in np.linspace(0, 5.5, 7):
                    e = np.where(segm2(s, t, (0.04, 0.05), (0.04 + 0.10 * np.cos(a), 0.05 + 0.10 * np.sin(a))) - 0.008 < 0, AMAR, e)
            elif k == 4:  # nieve
                e = np.where(azar(np.floor(s / 0.016), np.floor(t / 0.016)) > 0.5, BLANCO, PIZARRA)
            else:
                e = np.where(np.minimum(sil(-0.13, -0.05, 0.04), np.minimum(sil(0.0, -0.03, 0.05), sil(0.13, -0.05, 0.04))) < 0, NEGRO, e)
                e = np.where(np.hypot(s, t - 0.17) - 0.03 < 0, ROJO, e)
            e = np.where(np.maximum(segm2(s, t, (0.13, 0.05), (0.22, 0.19)) - 0.02, q + 0.03) < 0, BLANCO, e)
            P.m = np.where((pan < 0.004) & (q < -0.002) & (P.m == CELESTE), e, P.m).astype(np.int8)
            for n in range(2):
                P.mas(np.maximum(np.hypot(u - 0.325, v - 0.18 + 0.12 * n) - 0.032, np.abs(f - 0.01) - 0.03), METAL, 0.003)
            placa(P, np.hypot(u - 0.325, v + 0.09) - 0.018, f, 0.01, 0.014, ROJO if k % 2 else VERDECL, 0.002)
            for n in range(4):
                placa(P, rect(u, v, 0.325, -0.16 - 0.03 * n, 0.07, 0.012), f, 0.004, 0.010, NEGRO, 0.001)
    return P


def archivador(p):
    x, y, z = p
    P = Pieza(x.shape)
    P.mas(cajar(p, (0, 0.70, 0), (0.27, 0.70, 0.33), 0.02), VERDE)
    for k in range(4):
        cy = 0.20 + 0.335 * k
        placa(P, rect(x, y, 0, cy, 0.47, 0.30, 0.015), z, 0.33, 0.018, VERDE2, 0.006)
        placa(P, rect(x, y, 0, cy + 0.06, 0.17, 0.075, 0.01), z, 0.345, 0.012, ORO, 0.003)
        placa(P, rect(x, y, 0, cy + 0.06, 0.14, 0.05, 0.004), z, 0.352, 0.010, CREMA3, 0.001)
        P.mas(tira(p, [(-0.07, cy - 0.05, 0.345), (-0.05, cy - 0.07, 0.38), (0.05, cy - 0.07, 0.38), (0.07, cy - 0.05, 0.345)], [0.013] * 4), ORO, 0.004)
    # una planta en su maceta
    ro, th = np.hypot(x, z), np.arctan2(z, x)
    P.mas(np.maximum(ro - perfil(y, [1.40, 1.44, 1.60, 1.64], [0.10, 0.105, 0.14, 0.155]), np.abs(y - 1.52) - 0.12), NARANJA)
    r = np.random.default_rng(3)
    for k in range(17):
        a, l, e = r.uniform(0, 6.3), r.uniform(0.20, 0.36), r.uniform(0.35, 1.2)
        d = np.array([np.cos(a) * np.cos(e), np.sin(e), np.sin(a) * np.cos(e)])
        c = np.array([0, 1.60, 0]) + d * l
        q = np.stack([x - c[0], y - c[1], z - c[2]], -1)
        t = q @ d
        nn = q - t[..., None] * d
        P.mas((np.sqrt((t / 0.13) ** 2 + (np.linalg.norm(nn, axis=-1) / 0.045) ** 2) - 1) * 0.045, HOJA if k % 3 else VERDECL, 0.006)
        P.mas(cap(p, (0, 1.58, 0), tuple(c - d * 0.08), 0.010), HOJA, 0.004)
    return P


# ------------------------------------------------------------------------------------------------ la escalera mecánica
def peldano(p):
    """un peldaño de 1.1 de ancho: huella acanalada con borde amarillo y tabica curva. y = 0 es la huella"""
    x, y, z = p
    P = Pieza(x.shape)
    ax = np.abs(x)
    can = np.abs(((x / 0.036) % 1) - 0.5) * 2
    P.mas(np.maximum(np.maximum(ax - 0.54, np.abs(z - 0.0) - 0.205), np.abs(y + 0.03) - 0.030 + 0.012 * ss(0.45, 0.6, can)) * 0.85, METAL)
    P.mas(np.maximum(np.maximum(ax - 0.54, np.abs(z - 0.19) - 0.022), np.abs(y + 0.028) - 0.034), AMAR, 0.002)
    P.mas(np.maximum(np.abs(ax - 0.525) - 0.020, np.maximum(np.abs(z) - 0.205, np.abs(y + 0.028) - 0.034)), AMAR, 0.002)
    P.mas(np.maximum(np.maximum(ax - 0.54, np.abs(y + 0.15) - 0.13), np.abs(z - 0.185 + 0.05 * ss(-0.05, -0.28, y)) - 0.018 + 0.010 * ss(0.45, 0.6, can)) * 0.85, METAL, 0.004)
    return P


BAL_L = 1.6


def balaustra(p):
    """tramo de balaustrada entre dos escaleras (a lo largo de z, 1.6 m): paneles de bronce, remates y pasamanos de goma"""
    x, y, z = p
    P = Pieza(x.shape)
    ax = np.abs(x)
    P.mas(np.maximum(ax - 0.30, np.maximum(np.abs(y - 0.30) - 0.42, np.abs(z - BAL_L / 2) - BAL_L / 2)), ROBLE)
    q = rect(z, y, BAL_L / 2, 0.38, BAL_L - 0.14, 0.50, 0.03)
    P.mas(np.maximum(np.abs(q) - 0.024, np.abs(ax - 0.30) - 0.024), BRONCE, 0.006)
    P.mas(np.maximum(q + 0.09, np.abs(ax - 0.30) - 0.014), ROBLE2, 0.006)
    P.mas(np.maximum(np.abs(np.hypot(z - BAL_L / 2, y - 0.38) - 0.12) - 0.012, np.abs(ax - 0.315) - 0.014), BRONCE, 0.004)
    P.mas(np.maximum(np.abs(z - BAL_L / 2) + np.abs(y - 0.38) - 0.09, np.abs(ax - 0.312) - 0.014), VERDE, 0.004)
    P.mas(smax(ax - 0.345, np.abs(y - 0.74) - 0.035, 0.02), BRONCE, 0.006)
    P.mas(smax(ax - 0.20, np.abs(y - 0.79) - 0.03, 0.02), ORO, 0.006)
    P.mas(np.hypot(np.maximum(np.abs(ax - 0.265) - 0.02, 0), y - 0.82) - 0.034, GOMA, 0.004)
    P.mas(np.maximum(np.abs(ax - 0.31) - 0.03, np.abs(y - 0.03) - 0.05), METAL, 0.006)
    return P


def luzesc(p):
    """antorcha de bronce de la escalera: columna estriada y copa de cristal (la luz va aparte)"""
    x, y, z = p
    P = Pieza(x.shape)
    ro, th = np.hypot(x, z), np.arctan2(z, x)
    P.mas(np.maximum(ro - perfil(y, [0, 0.05, 0.10, 0.18, 0.24], [0.15, 0.15, 0.10, 0.075, 0.055]), np.abs(y - 0.12) - 0.12), BRONCE)
    P.mas(np.maximum(ro - perfil(y, [0.2, 0.9, 1.3], [0.052, 0.04, 0.045]) + 0.006 * np.abs(np.cos(th * 5)), np.abs(y - 0.76) - 0.56), BRONCE, 0.012)
    for yy, r in ((0.24, 0.06), (0.78, 0.045), (1.30, 0.055)):
        P.mas(np.hypot(ro - r * 0.7, y - yy) - r * 0.45, ORO, 0.006)
    copa = perfil(y, [1.32, 1.36, 1.46, 1.58, 1.64], [0.05, 0.10, 0.20, 0.265, 0.30])
    P.mas(np.maximum(np.abs(ro - copa) - 0.014 + 0.006 * np.abs(np.cos(th * 10)), np.abs(y - 1.48) - 0.16) * 0.8, ORO, 0.006)
    P.mas(np.maximum(ro - copa + 0.02, np.abs(y - 1.58) - 0.05) * 0.8, LUZ, 0.003)
    P.mas(np.hypot(ro - 0.30, y - 1.64) - 0.018, BRONCE, 0.004)
    return P


ESC_R, ESC_A = 3.7, np.pi * 1.10  # radio del tubo de la escalera y cuánto abraza
ESC_L = ESC_R * ESC_A


def dovesc(p):
    """forro del túnel de la escalera: x = arco (12.79 m), y = a lo largo (2.0 m). Costillas de bronce, paneles y listones"""
    x, y, z = p
    R = Relieve(x.shape, CREMA3)
    L = ESC_L
    s = np.abs(x - L / 2)  # distancia al centro del techo
    dj = (0.5 - np.abs((s / 1.07) % 1 - 0.5)) * 1.07
    R.h = (0.02 * np.sqrt(ss(0, 0.05, np.minimum(dj - 0.01, 9)))).astype(F)
    R.m = np.where(azar(np.floor(s / 1.07), 0 * s) > 0.5, CREMA, CREMA3).astype(np.int8)
    for a, b in ((0.42, 0.10), (0.42, 0.97), (1.78, 0.10), (1.78, 0.97)):
        R.capa(np.hypot((s % 1.07) - b, y - a) - 0.026, 0.035, BRONCE, 0.018)
    d = np.minimum(y, 2.0 - y)  # costilla en la junta entre tramos
    R.capa(d - 0.20, 0.05, VERDE, 0.03)
    R.capa(np.abs(d - 0.20) - 0.022, 0.075, BRONCE, 0.02)
    R.capa(d - 0.07, 0.085, BRONCE, 0.03)
    q = np.abs((x % 0.32) - 0.16)
    R.capa(np.maximum(q + np.abs(d - 0.135) * 1.3 - 0.045, 0 * x - 1), 0.07, AMAR, 0.015)
    R.capa(s - 0.20, 0.06, METAL, 0.03)  # luz del techo
    R.capa(np.maximum(s - 0.13, 0.30 - d), 0.075, LUZ, 0.02)
    # por abajo, azulejos verdes hasta la balaustrada
    b = x < 1.9
    c = x > L - 1.9
    azulejo(R, y, np.where(c, L - x, x), np.where(b | c, -1.0, 1.0), tonos=(VERDE, VERDE2, VERDE))
    R.capa(np.abs(np.minimum(x, L - x) - 1.92) - 0.05, 0.075, BRONCE, 0.03)
    return talla(R, z, 0.0 * x - 1)


# ------------------------------------------------------------------------------------------------ el salón de Viena
def _rocalla(R, x, y, cx, cy, k, sx=1, sy=1, alto=0.05, m=ORO):
    """voluta dorada: espiral que engorda hacia fuera, con hojas que siguen la vuelta y un tallo que se estira hacia -x"""
    u, v = (x - cx) * sx / k, (y - cy) * sy / k
    r, a = np.hypot(u, v), np.arctan2(v, u) / (2 * np.pi)
    # espiral r = 0.045 + 0.105 t (t en vueltas, hasta 2.1)
    t = np.clip(np.round((r - 0.045) / 0.105 - a) + a, 0, None)
    t = np.where(t > 2.05, t - 1, t)
    R.capa(np.maximum((np.abs(r - 0.045 - 0.105 * t) - 0.016 - 0.012 * t), t - 2.05 + 0 * r) * k, alto, m, 0.03 * k)
    R.capa((r - 0.048) * k, alto * 1.2, m, 0.03 * k)
    for t0, l in ((0.95, 0.15), (1.22, 0.20), (1.50, 0.24), (1.78, 0.26)):  # hojas
        b = 2 * np.pi * t0
        ro = 0.045 + 0.105 * t0
        dx, dy = -np.sin(b) * 0.92 + np.cos(b) * 0.40, np.cos(b) * 0.92 + np.sin(b) * 0.40
        p, q = (u - ro * np.cos(b)) * dx + (v - ro * np.sin(b)) * dy, -(u - ro * np.cos(b)) * dy + (v - ro * np.sin(b)) * dx
        q = q - 0.9 * p * p
        w = 0.062 * np.sqrt(np.clip(1 - ((p - 0.40 * l) / (0.62 * l)) ** 2, 0, 1))
        R.capa(np.where(np.abs(p - 0.40 * l) < 0.62 * l, np.abs(q) - w, 1.0) * k, alto * 0.85, m, 0.03 * k)
    # tallo ondulado que sale de la voluta
    pts = [(0.25, 0.08), (0.10, 0.30), (-0.14, 0.36), (-0.36, 0.26), (-0.58, 0.30)]
    for n, (p0, p1) in enumerate(zip(pts[:-1], pts[1:])):
        R.capa((segm2(u, v, p0, p1) - 0.034 + 0.005 * n) * k, alto * 0.9, m, 0.03 * k)
    R.capa((np.hypot((u + 0.62) / 0.085, (v - 0.31) / 0.05) - 1) * 0.05 * k, alto, m, 0.03 * k)


VIE_W, VIE_H = 3.2, 6.0


def _cristal(x, y):
    """brillo del espejo del salón: dos franjas en diagonal, de borde a borde y casi transparentes (tallado en relieve
    parecían dos palos blancos apoyados en la pared, 22-12-2026)"""
    c = VIE_W / 2
    ax = np.abs(x - c)
    esp = np.where(y > 3.55, np.hypot(ax, y - 3.55) - 0.82, np.maximum(ax - 0.82, 1.25 - y))
    t = (x - c) * 0.866 - (y - 2.75) * 0.5
    franja = lambda a, b: ss(-0.004, 0.004, t - a) * ss(-0.004, 0.004, b - t)  # noqa: E731
    return (0.34 * franja(-0.44, -0.04) + 0.24 * franja(0.05, 0.15)) * (0.35 + 0.65 * ss(1.3, 4.1, y)) * ss(-0.016, -0.024, esp)


def muroviena(p):
    """panel del salón: 3.2 x 6.0 m; marfil y oro, espejo con arco, candelabros y pilastras"""
    x, y, z = p
    R = Relieve(x.shape, YESO)
    c = VIE_W / 2
    ax = np.abs(x - c)
    R.h = (0.002 * np.sin(x * 5) * np.sin(y * 4)).astype(F)
    # zócalo
    R.capa(y - 0.95, 0.03, YESO, 0.02)
    R.capa(y - 0.14, 0.06, YESO, 0.03)
    for yy, h, g in ((0.98, 0.05, 0.08), (0.17, 0.022, 0.075)):
        R.capa(np.abs(y - yy) - h, g, ORO if h < 0.03 else YESO, 0.03)
    q = np.maximum(ax - 0.95, np.abs(y - 0.55) - 0.28)
    R.capa(np.abs(q) - 0.024, 0.06, ORO, 0.02)
    _rocalla(R, x, y, c - 0.30, 0.47, 0.62, -1, 1)
    _rocalla(R, x, y, c + 0.30, 0.47, 0.62, 1, 1)
    R.capa(np.abs(x - c) + np.abs(y - 0.55) * 0.7 - 0.09, 0.07, ORO, 0.03)
    # pilastras de los lados con capitel dorado
    pil = 1.6 - ax - 0.26
    R.capa(np.maximum(pil, np.maximum(1.04 - y, y - 4.92)), 0.07, CREMA3, 0.03)
    for d in (0.08, 0.13, 0.18, 0.23):
        R.h = np.where(np.maximum(np.abs(1.6 - ax - d) - 0.012, np.maximum(1.25 - y, y - 4.45)) < 0, 0.045, R.h).astype(F)
    cap_ = np.maximum(1.6 - ax - 0.30, np.abs(y - 4.72) - 0.20)
    R.capa(cap_, 0.10, ORO, 0.04)
    R.h = np.where(cap_ < 0, R.h - 0.03 * np.abs(np.sin((x - c) * 38 + y * 0)) * ss(4.9, 4.55, y), R.h).astype(F)
    R.capa(np.maximum(1.6 - ax - 0.33, np.abs(y - 4.95) - 0.04), 0.13, ORO, 0.03)
    R.capa(np.maximum(1.6 - ax - 0.31, np.abs(y - 1.12) - 0.07), 0.10, ORO, 0.03)
    # espejo con arco de medio punto
    esp = np.where(y > 3.55, np.hypot(ax, y - 3.55) - 0.82, np.maximum(ax - 0.82, 1.25 - y))
    R.capa(esp - 0.15, 0.07, ORO, 0.03)
    R.capa(np.abs(esp - 0.075) - 0.030, 0.05, YESO, 0.02)
    R.capa(np.abs(esp - 0.012) - 0.018, 0.09, ORO, 0.016)
    R.m = np.where(esp < 0, YESO2, R.m).astype(np.int8)
    R.h = np.where(esp < 0, 0.012, R.h).astype(F)
    # el reflejo: suelo de parqué, pared crema, dos cortinas rojas y la lámpara encendida
    R.m = np.where((esp < -0.01) & (y < 3.0 + 0.8 * np.sqrt(np.clip(1 - (ax / 0.9) ** 2, 0, 1))), CREMA3, R.m).astype(np.int8)
    R.m = np.where((esp < -0.01) & (y < 1.86), ROBLE, R.m).astype(np.int8)
    R.capa(np.maximum(np.abs(y - 1.88) - 0.022, esp + 0.01), 0.016, ORO, 0.01)
    for s0 in (-1, 1):
        d = s0 * (x - c)
        cu = np.maximum(np.maximum(0.34 + 0.16 * np.exp(-((y - 2.5) / 0.4) ** 2) - d, d - 0.70), np.maximum(1.84 - y, y - 3.55))
        R.capa(np.maximum(cu, esp + 0.02), 0.02, TELA, 0.02)
        R.h = np.where(np.maximum(cu, esp + 0.02) < 0, R.h + 0.005 * np.sin(d * 70), R.h).astype(F)
    for k in range(9):
        a = (k - 4) * 0.13
        R.capa(np.maximum(segm2(x, y, (c + a, 3.42 + 0.5 * a * a), (c + a * 0.3, 3.24)) - 0.012, esp + 0.03), 0.022, ORO, 0.006)
        R.capa(np.maximum(np.hypot(x - c - a, (y - 3.49 - 0.5 * a * a) * 0.6) - 0.030, esp + 0.03), 0.026, LUZ, 0.01)
    R.capa(np.maximum(np.abs(x - c) - 0.010, np.maximum(3.24 - y, esp + 0.02)), 0.022, ORO, 0.006)
    # copete de rocalla sobre el arco y remates a los lados
    _rocalla(R, x, y, c - 0.33, 4.46, 0.78, -1, 1, 0.10)
    _rocalla(R, x, y, c + 0.33, 4.46, 0.78, 1, 1, 0.10)
    con = np.hypot(x - c, y - 4.40)  # concha
    ab = np.arctan2(x - c, y - 4.40)
    v0 = np.maximum(con - 0.36 * (0.90 + 0.10 * np.abs(np.cos(ab * 5.5))), np.abs(ab) - 1.25)
    R.capa(np.maximum(v0, 4.36 - y), 0.15, ORO, 0.05)
    R.h = np.where(v0 < 0, R.h - 0.05 * (1 - np.abs(np.cos(ab * 5.5))) * ss(0.05, 0.25, con), R.h).astype(F)
    R.capa(np.hypot(x - c, y - 4.42) - 0.075, 0.17, ORO, 0.05)
    for s in (-1, 1):
        # candelabro de pared de tres velas
        bx = c + s * 1.13
        R.capa((np.hypot((x - bx) / 0.085, (y - 2.62) / 0.24) - 1) * 0.085, 0.10, ORO, 0.04)
        for d in (-0.15, 0.0, 0.15):
            R.capa(segm2(x, y, (bx, 2.52), (bx + d, 2.62)) - 0.020, 0.13, ORO, 0.018)
            R.capa(rect(x, y, bx + d, 2.67, 0.085, 0.03, 0.01), 0.15, ORO, 0.012)
            R.capa(rect(x, y, bx + d, 2.77, 0.044, 0.17, 0.01), 0.14, CREMA3, 0.015)
            R.capa((np.hypot((x - bx - d) / 0.022, (y - 2.915) / 0.05) - 1) * 0.022, 0.15, LUZ, 0.015)
    # entablamento: friso con guirnaldas, dentellones y cornisa
    R.capa(np.maximum(5.0 - y, y - 6.0), 0.08, YESO, 0.03)
    for k in range(4):
        gx = 0.4 + 0.8 * k
        g = np.abs(y - 5.36 - 0.55 * (x - gx) ** 2) - 0.040
        R.capa(np.maximum(g, np.abs(x - gx) - 0.37), 0.13, ORO, 0.04)
        R.h = np.where(np.maximum(g, np.abs(x - gx) - 0.37) < 0, R.h - 0.02 * np.abs(np.sin(x * 48)), R.h).astype(F)
        R.capa(np.hypot(x - gx - 0.4, y - 5.44) - 0.062, 0.15, ORO, 0.05)
        R.capa(np.hypot(x - gx - 0.4, y - 5.44) - 0.026, 0.165, TELA, 0.02)
    for yy, h, g, m in ((5.04, 0.035, 0.13, ORO), (5.62, 0.03, 0.14, ORO), (5.82, 0.07, 0.20, YESO), (5.94, 0.05, 0.24, ORO)):
        R.capa(np.abs(y - yy) - h, g, m, 0.04)
    R.capa(np.maximum(np.abs((x % 0.16) - 0.08) - 0.05, np.abs(y - 5.70) - 0.042), 0.17, YESO, 0.02)
    return talla(R, z, 0.0 * x - 1)


def parquet(p):
    """parqué de palacio: cuadro de 1.2 m con marco y trenzado en diagonal"""
    x, y, z = p
    R = Relieve(x.shape, ROBLE)
    u, v = (x % 1.2) - 0.6, (y % 1.2) - 0.6
    veta = lambda a, b: 0.0025 * ss(0.4, 0, np.abs(np.sin(a * 75 + 1.8 * np.sin(b * 8))))  # noqa: E731
    a, b = (u + v) / np.sqrt(2), (u - v) / np.sqrt(2)
    pa, pb = np.floor(a / 0.17), np.floor(b / 0.17)
    fa, fb = (0.5 - np.abs(a / 0.17 - pa - 0.5)) * 0.17, (0.5 - np.abs(b / 0.17 - pb - 0.5)) * 0.17
    par = (pa + pb) % 2 > 0
    # tablillas de dos en dos, cruzadas
    t = np.where(par, np.minimum(np.abs(b / 0.17 - pb - 0.5) * 0.17, fa * 0 + 9), np.minimum(np.abs(a / 0.17 - pa - 0.5) * 0.17, 9))
    d = np.minimum(np.minimum(fa, fb), np.where(t < 0.085, t, 9.0))
    r = azar(pa, pb, np.where(par, b > (pb + 0.5) * 0.17, a > (pa + 0.5) * 0.17))
    R.h = (0.012 * np.sqrt(ss(0, 0.008, d - 0.0025)) + np.where(par, veta(b, a), veta(a, b))).astype(F)
    R.m = np.where(d < 0.0025, CORTEZA, tres(None, r, ROBLE, ROBLE2, BRONCE)).astype(np.int8)
    m = np.maximum(np.abs(u), np.abs(v))
    mar = 0.49 - m
    dm = np.minimum(np.minimum(m - 0.49, 0.6 - m), np.abs(np.abs(u) - np.abs(v)) * 0.7)
    R.h = np.where(mar < 0, 0.014 * np.sqrt(ss(0, 0.01, dm - 0.003)) + np.where(np.abs(u) > np.abs(v), veta(u, v), veta(v, u)), R.h).astype(F)
    R.m = np.where(mar < 0, np.where(dm < 0.003, CORTEZA, ROBLE2), R.m).astype(np.int8)
    return talla(R, z, 0.0 * x - 1)


def _velas(P, p, c, r=0.022, h=0.20):
    x, y, z = p[0] - c[0], p[1] - c[1], p[2] - c[2]
    ro = np.hypot(x, z)
    P.mas(np.maximum(ro - perfil(y, [-0.03, 0.0, 0.03], [0.02, 0.055, 0.075]), np.abs(y) - 0.03), ORO, 0.006)
    P.mas(np.maximum(ro - r, np.abs(y - h / 2) - h / 2), CREMA3, 0.004)
    P.mas(elip((x, y - h - 0.055, z), (0, 0, 0), (0.024, 0.055, 0.024)), LUZ)


def arana(p):
    """lámpara de araña: aro de brazos dorados con velas, bola y lágrimas de cristal. Cuelga de y = 0"""
    x, y, z = p
    P = Pieza(x.shape)
    ro, th = np.hypot(x, z), np.arctan2(z, x)
    P.mas(np.maximum(ro - 0.022, np.abs(y + 0.30) - 0.30), ORO)
    P.mas(np.maximum(ro - perfil(-y, [0.35, 0.45, 0.55, 0.62, 0.80, 0.95, 1.10, 1.2, 1.28], [0.03, 0.12, 0.05, 0.05, 0.14, 0.17, 0.09, 0.12, 0.02]), np.abs(y + 0.82) - 0.46), ORO, 0.01)
    for n, r, y0, f in ((12, 0.86, -0.92, 0.0), (6, 0.48, -0.55, 0.26)):
        a = (th - f) / (2 * np.pi / n)
        k = np.round(a)
        b = k * 2 * np.pi / n + f
        u, w = x * np.cos(b) + z * np.sin(b), -x * np.sin(b) + z * np.cos(b)
        q = (u, y, w)
        P.mas(tira(q, [(0.08, y0 - 0.10, 0), (r * 0.40, y0 - 0.26, 0), (r * 0.78, y0 - 0.22, 0), (r, y0 - 0.05, 0), (r, y0, 0)], [0.026, 0.024, 0.022, 0.020, 0.020], 0.01), ORO, 0.01)
        P.mas(np.maximum(np.abs(np.hypot(u - r * 0.62, y - y0 + 0.13) - 0.075) - 0.014, np.abs(w) - 0.014), ORO, 0.008)
        _velas(P, q, (r, y0 + 0.03, 0), 0.024, 0.17)
        for uu, yy, s in ((r, y0 - 0.13, 1.0), (r * 0.62, y0 - 0.33, 0.9), (r * 0.36, y0 - 0.36, 0.8)):
            P.mas(np.maximum(esf(q, (uu, yy + 0.045 * s, 0), 0.022 * s), -9), CRISTAL)
            P.mas(elip(q, (uu, yy - 0.02 * s, 0), (0.030 * s, 0.055 * s, 0.030 * s)), CRISTAL, 0.004)
        # guirnalda de cuentas entre brazo y brazo
        t = np.abs(a - k)
        yg = y0 - 0.02 - 0.17 * (1 - (2 * t - 1) ** 2 * 0 - (1 - 2 * t) ** 2)
        P.mas(np.hypot(np.hypot(ro - r * (1 - 0.12 * np.sin(np.pi * t)), y - yg), (((th - f) * r / 0.055) % 1 - 0.5) * 0.055) - 0.022, CRISTAL)
    P.mas(esf(p, (0, -1.36, 0), 0.095), CRISTAL)
    P.mas(elip(p, (0, -1.50, 0), (0.03, 0.07, 0.03)), CRISTAL, 0.004)
    return P


def columnav(p):
    """columna de mármol rosado con estrías y capitel corintio dorado: 5 m"""
    x, y, z = p
    P = Pieza(x.shape)
    ro, th = np.hypot(x, z), np.arctan2(z, x)
    n = np.maximum(np.abs(x), np.abs(z))
    P.mas(cajar(p, (0, 0.17, 0), (0.42, 0.17, 0.42), 0.02), YESO)
    P.mas(np.hypot(np.maximum(ro - 0.33, 0), y - 0.41) - 0.07, ORO, 0.01)
    P.mas(np.hypot(np.maximum(ro - 0.29, 0), y - 0.52) - 0.05, ORO, 0.01)
    est = np.abs(np.sin(th * 10))
    m = np.where(np.sin(y * 3.1 + 2.5 * np.sin(th * 2 + y * 1.3)) > 0.86, TELA, ROSA)
    fus = np.maximum(ro - perfil(y, [0.5, 1.8, 4.2], [0.295, 0.29, 0.25]) + 0.030 * ss(0.55, 0.95, est) * 0 + 0.026 * (1 - est) ** 0.8 * 0 + 0.022 * ss(0.5, 0.0, est), np.abs(y - 2.36) - 1.86)
    P.mas(fus, CREMA3)
    P.m = np.where((P.m == CREMA3) & (m == TELA), CREMA2, P.m).astype(np.int8)
    P.mas(np.hypot(ro - 0.255, y - 4.22) - 0.034, ORO, 0.01)
    cam = np.maximum(ro - perfil(y, [4.24, 4.5, 4.72, 4.80], [0.24, 0.25, 0.33, 0.40]), np.abs(y - 4.52) - 0.28)
    P.mas(cam, ORO, 0.01)
    for f, y0, y1, r0, fa in ((8, 4.26, 4.48, 0.27, 0.0), (8, 4.36, 4.66, 0.29, 0.5)):
        u = ((th / (2 * np.pi)) * f + fa) % 1 - 0.5
        t = np.clip((y - y0) / (y1 - y0), 0, 1)
        w = 0.42 * np.sqrt(np.clip(1 - (2 * t - 0.9) ** 2 * 0.8, 0, 1))
        r1 = r0 + 0.02 + 0.09 * t ** 3
        P.mas(np.maximum(np.maximum((np.abs(u) - w) * 0.2, np.abs(ro - r1) - 0.022 + 0.008 * np.abs(np.sin(u * 22))), np.maximum(y0 - y, y - y1)) * 0.85, ORO, 0.008)
    for a in range(4):
        b = np.pi / 4 + a * np.pi / 2
        c = (0.38 * np.cos(b), 4.72, 0.38 * np.sin(b))
        uu, w = x * np.cos(b) + z * np.sin(b), -x * np.sin(b) + z * np.cos(b)
        P.mas(np.maximum(np.abs(np.hypot(uu - 0.38, y - 4.72) - 0.055) - 0.024, np.abs(w) - 0.05), ORO, 0.01)
        P.mas(np.maximum(np.hypot(uu - 0.38, y - 4.72) - 0.024, np.abs(w) - 0.06), ORO, 0.006)
    P.mas(smax(n - 0.44, np.abs(y - 4.88) - 0.05, 0.02), YESO, 0.01)
    P.mas(smax(n - 0.47, np.abs(y - 4.96) - 0.035, 0.015), ORO, 0.006)
    return P


def cortinav(p):
    """cortinón de terciopelo recogido con cordón dorado: 1.3 x 4.6; se dobla en espejo para el otro lado"""
    x, y, z = p
    P = Pieza(x.shape)
    t = np.clip(y / 4.6, 0, 1)
    # ancho: lleno arriba, recogido a 1.7 m y abierto abajo
    rec = np.exp(-((y - 1.75) / 0.55) ** 2)
    w = 1.30 * (1 - 0.62 * rec) * (0.62 + 0.38 * ss(0.25, 0.75, t)) + 0.0
    u = x / np.maximum(w, 0.05)
    pl = np.abs(np.sin(u * np.pi * 5 + 0.4 * np.sin(y * 1.5)))
    f = 0.10 + 0.13 * np.sqrt(pl) * (1 - 0.35 * rec)
    d = np.maximum(np.maximum(-x, x - w), np.maximum(np.abs(z) - f, np.abs(y - 2.32) - 2.30))
    P.mas(d * 0.5, TELA)
    P.mas(np.maximum(np.maximum(-x - 0.01, x - w - 0.012), np.maximum(np.abs(z) - f - 0.016, np.abs(y - 0.13) - 0.10 - 0.02 * np.abs(np.sin(x * 60)))) * 0.5, ORO)
    P.mas(np.maximum(np.maximum(-x - 0.03, x - w - 0.03), np.maximum(np.abs(z) - f - 0.03, np.abs(y - 1.75 - 0.10 * u) - 0.055)) * 0.5 + 0.006 * np.sin((x + y) * 90), ORO, 0.006)
    P.mas(cap(p, (0.42, 1.70, 0.22), (0.44, 1.42, 0.22), 0.028), ORO, 0.01)
    P.mas(np.maximum(np.hypot(x - 0.44, z - 0.22) - perfil(y, [1.05, 1.36, 1.42, 1.47], [0.075, 0.055, 0.065, 0.02]) + 0.008 * np.abs(np.sin(np.arctan2(z - 0.22, x - 0.44) * 8)), np.abs(y - 1.26) - 0.21), ORO, 0.006)
    return P


def sillav(p):
    """silla dorada de concierto con asiento de terciopelo"""
    x, y, z = p
    P = Pieza(x.shape)
    ax = np.abs(x)
    q = (ax, y, z)
    P.mas(tira(q, [(0.20, 0.44, 0.20), (0.225, 0.24, 0.235), (0.20, 0.10, 0.215), (0.23, 0.02, 0.25)], [0.030, 0.024, 0.018, 0.024], 0.01), ORO)
    P.mas(tira(q, [(0.18, 0.44, -0.19), (0.19, 0.2, -0.22), (0.21, 0.02, -0.29)], [0.028, 0.022, 0.022], 0.01), ORO)
    P.mas(smax(rect(x, z, 0, 0.0, 0.50, 0.46, 0.10), np.abs(y - 0.43) - 0.035, 0.015), ORO, 0.015)
    P.mas(elip(p, (0, 0.47, 0.0), (0.225, 0.06, 0.205)), TELA, 0.004)
    # respaldo ovalado
    zz = -0.22 - 0.16 * (y - 0.44)
    r = np.hypot(x / 0.21, (y - 0.80) / 0.25)
    P.mas(np.maximum(np.abs(r - 1) * 0.21 - 0.032, np.abs(z - zz) - 0.028), ORO, 0.01)
    P.mas(np.maximum((r - 1) * 0.21 + 0.02, np.abs(z - zz) - 0.024 - 0.02 * (1 - r)), TELA, 0.002)
    P.mas(cap(q, (0.11, 0.44, -0.215), (0.12, 0.60, -0.25), 0.024), ORO, 0.01)
    P.mas(elip(p, (0, 1.07, -0.32), (0.075, 0.045, 0.03)), ORO, 0.012)
    for s in (-1, 1):
        P.mas(elip(p, (s * 0.075, 1.045, -0.315), (0.045, 0.028, 0.025)), ORO, 0.008)
    return P


# ------------------------------------------------------------------------------------------------ la fiesta
def _papelf(p, marcos):
    x, y, z = p
    R = Relieve(x.shape, TELA2)
    u, v = (x % 0.4) - 0.2, ((y - 0.9) % 0.5) - 0.25
    f = np.floor(x / 0.4) % 2
    v = np.where(f > 0, ((y - 0.65) % 0.5) - 0.25, v)
    r, a = np.hypot(u, v), np.arctan2(v, u)
    R.capa(np.abs(np.abs(u) + np.abs(v) * 0.8 - 0.185) - 0.008, 0.005, CELESTE, 0.005)
    R.capa(r - 0.085 * (0.55 + 0.45 * np.abs(np.cos(a * 2.5))), 0.007, CELESTE, 0.008)
    R.capa(r - 0.028, 0.009, AMAR, 0.008)
    b = y - 0.92
    R.h = np.where(b < 0, 0.0, R.h).astype(F)
    R.m = np.where(b < 0, BLANCO, R.m).astype(np.int8)
    for k in range(4):
        q = rect(x, y, 0.3 + 0.6 * k, 0.52, 0.46, 0.52, 0.01)
        R.capa(np.abs(q) - 0.02, 0.022, BLANCO, 0.016)
        R.capa(q + 0.07, 0.016, BLANCO, 0.03)
    R.capa(y - 0.15, 0.03, BLANCO, 0.02)
    R.capa(np.abs(y - 0.93) - 0.045, 0.045, BLANCO, 0.03)
    R.capa(2.67 - y, 0.025, BLANCO, 0.02)
    for c in (2.72, 2.84, 2.95):
        R.capa(np.abs(y - c) - 0.045, 0.05, BLANCO, 0.03)
    # tres marcos con dibujos de la familia
    for cx, cy, w, h, m, t in ((0.55, 1.92, 0.52, 0.66, ORO, 0), (1.32, 2.12, 0.46, 0.38, ROJO, 1), (1.40, 1.55, 0.36, 0.46, ROBLE, 2), (1.98, 1.90, 0.40, 0.54, AMAR, 0)) if marcos else ():
        q = rect(x, y, cx, cy, w, h, 0.015)
        R.capa(q, 0.045, m, 0.02)
        R.capa(q + 0.045, 0.024, CREMA3, 0.004)
        R.h = np.where(q + 0.045 < 0, 0.024, R.h).astype(F)
        g = q + 0.075
        R.m = np.where(g < 0, (CELESTE, VERDECL, ROSA)[t], R.m).astype(np.int8)
        for d, s in ((-0.07, 1.0), (0.07, 0.8)):
            R.capa(np.maximum(np.hypot(x - cx - d, y - cy - 0.03 * s) - 0.055 * s, g), 0.034, QUESO, 0.012)
            R.capa(np.maximum(np.maximum(np.hypot(x - cx - d, y - cy - 0.045 * s) - 0.062 * s, cy + 0.045 * s - y), g), 0.040, CORTEZA, 0.01)
            R.capa(np.maximum(rect(x, y, cx + d, cy - 0.13 * s, 0.13 * s, 0.17, 0.04), g), 0.032, (ROJO, AZUL)[int(d > 0)], 0.012)
    return talla(R, z, 0.0 * x - 1)


def murofiesta(p):
    """pared del salón de casa: papel con dibujo, friso blanco y fotos de la familia. 2.4 x 3.0"""
    return _papelf(p, True)


def ventanafiesta(p):
    """la misma pared con ventana a la noche y cortinas amarillas"""
    x, y, z = p
    P = _papelf(p, False)
    R = Relieve(x.shape, TELA2)
    q = rect(x, y, 1.2, 1.82, 1.30, 1.30, 0.01)
    R.capa(q - 0.09, 0.06, BLANCO, 0.02)
    R.m = np.where(q < 0, NOCHE, R.m).astype(np.int8)
    R.h = np.where(q < 0, 0.01, R.h).astype(F)
    R.capa(np.maximum(np.hypot(x - 1.52, y - 2.18) - 0.10, q), 0.016, LUZ, 0.006)
    for k in range(14):
        R.capa(np.maximum(np.hypot(x - 0.6 - 1.2 * azar(k), y - 1.7 - 0.7 * azar(k, 3)) - 0.012, q + 0.03), 0.014, LUZ, 0.006)
    t = 1.42 + 0.16 * np.floor(azar(np.floor(x / 0.22)) * 3)
    R.capa(np.maximum(y - t, q + 0.004), 0.018, PIZARRA, 0.004)
    R.capa(np.where(azar(np.floor(x / 0.11), np.floor(y / 0.13)) > 0.5, np.maximum(np.maximum(np.abs((x % 0.11) - 0.055) - 0.02, np.abs((y % 0.13) - 0.065) - 0.03), np.maximum(y - t + 0.05, q + 0.02)), 9.0), 0.022, AMAR, 0.004)
    for d in (np.abs(x - 1.2) - 0.025, np.abs(y - 1.82) - 0.025):
        R.capa(np.maximum(d, q), 0.05, BLANCO, 0.015)
    R.capa(rect(x, y, 1.2, 1.10, 1.6, 0.09, 0.02), 0.13, BLANCO, 0.03)
    todo = q - 0.09
    for s in (-1, 1):  # cortinas recogidas
        d = s * (x - 1.2)
        borde = 0.32 + 0.34 * ss(1.75, 2.4, y) * 0 + 0.40 * np.abs(ss(1.55, 2.5, y) - 0.5) * 0 + 0.30 * (1 - np.exp(-((y - 1.62) / 0.45) ** 2))
        c = np.maximum(np.maximum(0.88 - d - 0.0 * borde, d - 0.90) * 0 + np.maximum(0.86 - borde - d + 0.30, d - 0.86), np.maximum(1.02 - y, y - 2.56))
        R.capa(c, 0.10, AMAR, 0.04)
        R.h = np.where(c < 0, R.h - 0.05 * np.abs(np.sin(d * 34 + 0.6 * np.sin(y * 3))) ** 1.5, R.h).astype(F)
        R.capa(np.maximum(np.abs(y - 1.62) - 0.035, np.maximum(0.62 - d, d - 0.88)), 0.115, NARANJA, 0.02)
        todo = np.minimum(todo, c)
    R.capa(segm2(x, y, (0.18, 2.60), (2.22, 2.60)) - 0.028, 0.13, ORO, 0.026)
    for s in (0.14, 2.26):
        R.capa(np.hypot(x - s, y - 2.60) - 0.05, 0.15, ORO, 0.045)
    todo = np.minimum(np.minimum(todo, segm2(x, y, (0.14, 2.60), (2.26, 2.60)) - 0.05), rect(x, y, 1.2, 1.10, 1.6, 0.09, 0.02))
    P.d = np.where(todo < 0, np.maximum((z - R.h) * 0.75, -z - 0.03), P.d).astype(F)
    P.m = np.where(todo < 0, R.m, P.m).astype(np.int8)
    return P


def tarima(p):
    """suelo de tablas anchas, 2.4 x 2.4"""
    x, y, z = p
    R = Relieve(x.shape, ROBLE)
    d, r = losetas(x, y, 1.2, 0.16)
    n = 0.003 * ss(0.35, 0, np.abs(np.sin(y * 95 + 2.2 * np.sin(x * 5.236 + r * 30) + r * 20)))
    R.h = (0.012 * np.sqrt(ss(0, 0.008, d - 0.003)) + n).astype(F)
    R.m = np.where(d < 0.003, CORTEZA, tres(None, r, ROBLE, ROBLE2, BRONCE)).astype(np.int8)
    return talla(R, z, 0.0 * x - 1)


def alfombraf(p):
    """alfombra redonda de colores, radio 1.5"""
    x, y, z = p
    R = Relieve(x.shape, CREMA3)
    r, a = np.hypot(x, y), np.arctan2(y, x)
    R.h = (0.02 + 0.004 * np.sin(x * 90) * np.sin(y * 90)).astype(F)
    m = np.select([r < 0.30, r < 0.40, r < 0.86, r < 0.96, r < 1.34], [ROJO, AMAR, TELA2, CREMA3, NARANJA], GRANATE)
    pet = (r > 0.44) & (r < 0.44 + 0.38 * np.abs(np.cos(a * 6)) ** 0.7)
    m = np.where(pet, np.where(np.floor(a / (np.pi / 6) + 0.5) % 2 > 0, ROSA, CREMA3), m)
    zig = np.abs(r - 1.15 - 0.09 * (np.abs(((a / (np.pi / 16)) % 2) - 1) * 2 - 1)) < 0.045
    R.m = np.where(zig & (r > 0.97) & (r < 1.33), AMAR, m).astype(np.int8)
    fl = np.maximum(r - 1.5, 1.38 - r)
    R.h = np.where(fl < 0, 0.016 * np.abs(np.sin(a * 90)), R.h).astype(F)
    R.m = np.where(fl < 0, CREMA3, R.m).astype(np.int8)
    return talla(R, z, r - 1.5)


def sofa(p):
    x, y, z = p
    P = Pieza(x.shape)
    ax = np.abs(x)
    q = (ax, y, z)
    P.mas(cajar(p, (0, 0.24, 0), (1.02, 0.12, 0.42), 0.05), ROJO)
    P.mas(smax(cajar(p, (0, 0.62, -0.34), (1.0, 0.36, 0.14), 0.12), y - 0.98 + 0.0 * x, 0.05), ROJO, 0.03)
    P.mas(cajar(q, (1.02, 0.42, 0.02), (0.13, 0.26, 0.44), 0.11), ROJO, 0.015)
    P.mas(cap(q, (1.03, 0.64, -0.36), (1.03, 0.64, 0.40), 0.145), ROJO, 0.02)
    P.mas(np.maximum(np.hypot(ax - 1.03, y - 0.64) - 0.10, np.abs(z - 0.545) - 0.012), GRANATE, 0.004)
    P.mas(np.maximum(np.hypot(ax - 1.03, y - 0.64) - 0.03, np.abs(z - 0.555) - 0.014), ORO, 0.004)
    for c in (-0.45, 0.45):
        P.mas(cajar(p, (c, 0.43, 0.06), (0.44, 0.10, 0.38), 0.07), ROJO, 0.004)
        P.mas(np.maximum(np.abs(rect(x, z, c, 0.06, 0.86, 0.74, 0.07)) - 0.012, np.abs(y - 0.50) - 0.012), GRANATE, 0.004)
        for dx in (-0.22, 0.0, 0.22):
            P.menos(esf(p, (c + dx, 0.74, -0.155), 0.05), 0.05)
            P.mas(esf(p, (c + dx, 0.74, -0.195), 0.022), ORO, 0.004)
    for cx, g, m, m2 in ((-0.72, 0.35, AMAR, NARANJA), (0.74, -0.3, CELESTE, BLANCO)):  # cojines
        c, s = np.cos(g), np.sin(g)
        u, v = (x - cx) * c - (y - 0.72) * s, (x - cx) * s + (y - 0.72) * c
        w = z + 0.10 - 0.35 * (y - 0.72)
        e = smax(np.maximum(np.abs(u), np.abs(v)) - 0.21, np.abs(w) - 0.10 * (1 - (np.maximum(np.abs(u), np.abs(v)) / 0.23) ** 2.5).clip(0.05, 1), 0.02)
        P.mas(e * 0.8, m)
        P.m = np.where((P.m == m) & (e < 0.02) & ((np.floor((u + v) / 0.07) % 2) > 0), m2, P.m).astype(np.int8)
    for zz in (-0.34, 0.34):
        P.mas(np.maximum(np.hypot(ax - 0.95, z - zz) - perfil(y, [0, 0.13], [0.025, 0.045]), np.abs(y - 0.065) - 0.065), ROBLE, 0.004)
    return P


def boombox(p):
    """radiocasete grande con asa: 0.86 x 0.5"""
    x, y, z = p
    P = Pieza(x.shape)
    ax = np.abs(x)
    q = (ax, y, z)
    P.mas(cajar(p, (0, 0.23, 0), (0.43, 0.22, 0.125), 0.05), AMAR)
    P.mas(np.maximum(cajar(p, (0, 0.23, 0), (0.436, 0.226, 0.131), 0.05), np.abs(y - 0.40) - 0.035), GRANATE, 0.003)
    P.mas(tira(q, [(0.33, 0.42, -0.02), (0.33, 0.60, -0.02), (0.0, 0.60, -0.02)], [0.022, 0.026, 0.028], 0.01), NEGRO, 0.004)
    f = z - 0.125
    r = np.hypot(ax - 0.265, y - 0.185)
    P.mas(np.maximum(np.abs(r - 0.145) - 0.016, np.abs(f) - 0.024), METAL, 0.004)
    P.mas(np.maximum(r - 0.135, np.abs(f - 0.004 - 0.02 * ss(0.05, 0.13, r)) - 0.012) + 0.002 * np.cos(r * 330), NEGRO, 0.002)
    P.mas(elip((ax - 0.265, y - 0.185, f), (0, 0, 0.006), (0.045, 0.045, 0.026)), METAL, 0.003)
    placa(P, rect(x, y, 0, 0.17, 0.20, 0.17, 0.015), f, 0.0, 0.018, NEGRO, 0.003)
    placa(P, rect(x, y, 0, 0.18, 0.16, 0.09, 0.01), f, 0.012, 0.010, ROSA, 0.002)
    for s in (-1, 1):
        placa(P, np.abs(np.hypot(x - s * 0.04, y - 0.18) - 0.018) - 0.006, f, 0.02, 0.008, BLANCO, 0.001)
    placa(P, rect(x, y, 0, 0.32, 0.36, 0.055, 0.01), f, 0.0, 0.016, VIDRIO, 0.002)
    placa(P, np.abs(x - 0.05) - 0.006 + 9 * (np.abs(y - 0.32) > 0.022), f, 0.014, 0.008, ROJO, 0.001)
    for k in range(5):
        P.mas(cajar(p, (-0.16 + 0.08 * k, 0.462, 0.04), (0.030, 0.016, 0.03), 0.008), (ROJO, BLANCO, BLANCO, VERDECL, BLANCO)[k], 0.003)
    P.mas(cap(p, (0.36, 0.45, -0.08), (0.52, 0.86, -0.08), 0.008), METAL)
    P.mas(esf(p, (0.52, 0.86, -0.08), 0.018), METAL, 0.003)
    return P


def bolaespejos(p):
    """bola de espejos, radio 0.32; cuelga de y = 0.6"""
    x, y, z = p
    P = Pieza(x.shape)
    r = np.sqrt(x * x + y * y + z * z)
    la = np.arcsin(np.clip(y / np.maximum(r, 1e-6), -1, 1))
    fi = np.floor(la / (np.pi / 18))
    lc = (fi + 0.5) * np.pi / 18
    n = np.maximum(np.round(36 * np.cos(lc)), 3)
    lo = (np.arctan2(z, x) / (2 * np.pi)) * n
    k = np.floor(lo)
    d = np.minimum((0.5 - np.abs(la / (np.pi / 18) - fi - 0.5)) * 0.056, (0.5 - np.abs(lo - k - 0.5)) * 2 * np.pi / n * 0.32 * np.cos(lc))
    q = azar(k, fi)
    P.d = (r - 0.31 - 0.012 * ss(0.002, 0.007, d)).astype(F)
    P.m = np.where(d < 0.003, NEGRO, np.select([q < 0.30, q < 0.55, q < 0.68, q < 0.78, q < 0.88], [CRISTAL, METAL, CELESTE, ROSA, AMAR], MORADO)).astype(np.int8)
    ro = np.hypot(x, z)
    P.mas(np.maximum(ro - 0.07, np.abs(y - 0.33) - 0.035), METAL)
    P.mas(np.maximum(ro - 0.012, np.abs(y - 0.48) - 0.13), METAL)
    return P


def mesafiesta(p):
    """mesa con mantel, tarta, pizza, patatas y vasos: 1.5 x 0.75"""
    x, y, z = p
    P = Pieza(x.shape)
    P.mas(cajar(p, (0, 0.72, 0), (0.78, 0.035, 0.42), 0.02), CREMA3)
    n = rect(x, z, 0, 0, 1.58, 0.86, 0.06)
    on = 0.035 * np.sin(np.arctan2(z * 1.8, x) * 14)
    P.mas(np.maximum(np.abs(n - 0.015 - on * ss(0.72, 0.35, y)) - 0.014, np.abs(y - 0.53) - 0.20 - 0.02 * np.sin(np.arctan2(z * 1.8, x) * 28)) * 0.7, CREMA3, 0.01)
    cu = (np.floor(np.where(np.abs(n) < 0.06, np.where(np.abs(x) > 0.74, z, x), x) / 0.11) + np.floor(np.where(y > 0.735, z, y) / 0.11)) % 2 > 0
    P.m = np.where((P.m == CREMA3) & cu, ROJO, P.m).astype(np.int8)
    for sx in (-1, 1):
        for sz in (-1, 1):
            P.mas(cap(p, (sx * 0.68, 0.0, sz * 0.32), (sx * 0.68, 0.7, sz * 0.32), 0.03), ROBLE)
    # tarta de dos pisos con velas
    t = (x - 0.0, y - 0.755, z + 0.08)
    ro, th = np.hypot(t[0], t[2]), np.arctan2(t[2], t[0])
    P.mas(np.maximum(ro - 0.23, np.abs(t[1] - 0.012) - 0.012), METAL)
    P.mas(smax(ro - 0.19, np.abs(t[1] - 0.09) - 0.07, 0.015), ROSA, 0.004)
    P.mas(smax(ro - 0.198, -(t[1] - 0.115 - 0.022 * np.cos(th * 9)), 0.01) + 9 * (t[1] > 0.175), BLANCO, 0.003)
    P.mas(smax(ro - 0.125, np.abs(t[1] - 0.215) - 0.055, 0.015), ROSA, 0.004)
    P.mas(smax(ro - 0.132, -(t[1] - 0.235 - 0.018 * np.cos(th * 7)), 0.01) + 9 * (t[1] > 0.285), BLANCO, 0.003)
    for k in range(10):
        a = k * 0.628
        P.mas(esf(t, (0.155 * np.cos(a), 0.18, 0.155 * np.sin(a)), 0.020), ROJO, 0.003)
    for k in range(5):
        a = k * 1.257
        c = (0.075 * np.cos(a), 0.0, 0.075 * np.sin(a))
        P.mas(cap(t, (c[0], 0.27, c[2]), (c[0], 0.36, c[2]), 0.009), (CELESTE, AMAR, VERDECL, NARANJA, MORADO)[k])
        P.mas(elip(t, (c[0], 0.385, c[2]), (0.011, 0.022, 0.011)), LUZ)
    # pizza en su caja
    t = (x - 0.50, y - 0.755, z - 0.12)
    ro, th = np.hypot(t[0], t[2]), np.arctan2(t[2], t[0])
    P.mas(cajar(t, (0, 0.012, 0), (0.21, 0.014, 0.21), 0.006), CREMA2)
    P.mas(np.hypot(np.maximum(ro - 0.165, 0), t[1] - 0.035) - 0.020, QUESO, 0.003)
    P.mas(np.hypot(ro - 0.17, t[1] - 0.038) - 0.022, BRONCE, 0.004)
    for a, r in ((0.3, 0.09), (1.5, 0.11), (2.7, 0.08), (3.9, 0.115), (5.2, 0.1), (0, 0)):
        P.mas(np.maximum(np.hypot(t[0] - r * np.cos(a), t[2] - r * np.sin(a)) - 0.030, np.abs(t[1] - 0.056) - 0.007), ROJO, 0.002)
    for a in (0.4, 1.45, 2.5):
        P.menos(np.maximum(np.abs(-t[0] * np.sin(a) + t[2] * np.cos(a)) - 0.004, 0.045 - t[1]), 0.002)
    # cuenco de patatas y vasos de colores
    t = (x + 0.52, y - 0.755, z - 0.10)
    ro = np.hypot(t[0], t[2])
    P.mas(np.maximum(ro - perfil(t[1], [0, 0.02, 0.08, 0.12], [0.08, 0.10, 0.155, 0.175]), np.abs(t[1] - 0.06) - 0.06), AZUL)
    r = np.random.default_rng(9)
    for k in range(20):
        a, d, e = r.uniform(0, 6.3), 0.13 * np.sqrt(r.uniform()), r.uniform(0, 3.1)
        c = (d * np.cos(a), 0.12 + 0.03 * r.uniform(), d * np.sin(a))
        u = (t[0] - c[0]) * np.cos(e) + (t[2] - c[2]) * np.sin(e)
        w = -(t[0] - c[0]) * np.sin(e) + (t[2] - c[2]) * np.cos(e)
        v = t[1] - c[1] - 6 * u * u + 0.5 * w
        P.mas(np.maximum(np.hypot(u, w * 0.8) - 0.045, np.abs(v) - 0.006) * 0.7, QUESO if k % 3 else AMAR, 0.001)
    for cx, cz, m in ((-0.28, 0.24, ROJO), (-0.18, 0.30, CELESTE), (0.24, 0.30, VERDECL), (-0.68, -0.18, MORADO), (0.66, -0.22, NARANJA)):
        rr = np.hypot(x - cx, z - cz)
        P.mas(np.maximum(rr - perfil(y, [0.755, 0.90], [0.036, 0.050]), np.abs(y - 0.828) - 0.073), m)
        P.menos(np.maximum(rr - 0.042, 0.865 - y), 0.002, GRANATE)
        P.mas(np.hypot(rr - 0.050, y - 0.90) - 0.006, BLANCO, 0.001)
    return P


def globos(p):
    """ramo de seis globos con sus cuerdas; el nudo está en y = 0"""
    x, y, z = p
    P = Pieza(x.shape)
    for (cx, cy, cz, r, m) in ((0.0, 1.55, 0.0, 0.25, ROJO), (-0.36, 1.32, 0.08, 0.23, AMAR), (0.38, 1.36, 0.04, 0.24, CELESTE), (0.10, 1.12, 0.28, 0.22, ROSA), (-0.16, 1.82, -0.18, 0.23, VERDECL), (0.28, 1.76, -0.16, 0.22, MORADO)):
        q = np.sqrt((x - cx) ** 2 + ((y - cy) * np.where(y < cy, 0.80, 0.94)) ** 2 + (z - cz) ** 2) - r
        P.mas(q, m)
        P.mas(np.maximum(np.hypot(x - cx, z - cz) - perfil(y - cy + r * 1.25, [-0.05, 0.0, 0.05], [0.035, 0.012, 0.03]), np.abs(y - cy + r * 1.25) - 0.045), m, 0.01)
        P.mas(tira(p, [(cx, cy - r * 1.3, cz), (cx * 0.45, 0.5, cz * 0.45), (0, 0, 0)], [0.012, 0.011, 0.012]), BLANCO)
        br = np.hypot((x - cx + 0.40 * r + 0.25 * (y - cy - 0.42 * r)) / (0.15 * r), (y - cy - 0.42 * r) / (0.27 * r))
        P.m = np.where((np.abs(q) < 0.02) & (z > cz) & (br < 1) & (P.m == m), BLANCO, P.m).astype(np.int8)
    return P


def banderines(p):
    """tira de banderines que cuelga entre dos puntos: 2.4 m, de y = 0 a -0.35"""
    x, y, z = p
    P = Pieza(x.shape)
    yc = -0.22 * (1 - ((x - 1.2) / 1.2) ** 2)
    P.mas(np.hypot(y - yc, z) - 0.012, BLANCO)
    k = np.floor(x / 0.3)
    u = x - k * 0.3 - 0.15
    v = y - yc
    t = np.maximum(np.maximum(np.abs(u) - 0.125 * (1 + v / 0.27), v - 0.005), -0.27 - v)
    d = np.maximum(t * 0.8, np.abs(z - 0.02 * np.sin(u * 14)) - 0.010)
    i = (k % 5).astype(int)
    P.mas(d, ROJO)
    P.m = np.where(P.m == ROJO, np.array([ROJO, AMAR, CELESTE, VERDECL, ROSA])[np.clip(i, 0, 4)], P.m).astype(np.int8)
    lu = np.hypot(u, v + 0.10) - 0.035
    P.m = np.where((np.maximum(lu, d - 0.01) < 0) & (P.m != BLANCO), CREMA3, P.m).astype(np.int8)
    return P


def puertacasa(p):
    """puerta de la calle con montante de cristales y buzón: 1.2 x 2.55"""
    x, y, z = p
    R = Relieve(x.shape, BLANCO)
    R.capa(np.abs(rect(x, y, 0, 1.25, 1.08, 2.46, 0.01)) - 0.06, 0.07, BLANCO, 0.03)
    q = rect(x, y, 0, 1.03, 0.92, 2.02, 0.01)
    R.capa(q, 0.04, VERDE, 0.015)
    for cx in (-0.21, 0.21):
        for cy, h in ((0.42, 0.52), (1.20, 0.62)):
            g = rect(x, y, cx, cy, 0.32, h, 0.01)
            R.capa(np.abs(g) - 0.018, 0.06, VERDE2, 0.014)
            R.capa(g + 0.05, 0.055, VERDE, 0.025)
    v = np.maximum(np.hypot(x, y - 1.66) - 0.34, 1.66 - y)
    R.capa(np.abs(v) - 0.018, 0.065, VERDE2, 0.014)
    R.m = np.where(v < -0.01, NOCHE, R.m).astype(np.int8)
    for a in (0.63, 1.26, 1.89, 2.52):
        R.capa(np.maximum(segm2(x, y, (0, 1.66), (0.34 * np.cos(a), 1.66 + 0.34 * np.sin(a))) - 0.010, v), 0.055, VERDE2, 0.008)
    R.capa(rect(x, y, 0, 0.80, 0.26, 0.075, 0.015), 0.065, ORO, 0.015)
    R.capa(np.hypot(x + 0.37, y - 0.95) - 0.042, 0.11, ORO, 0.035)
    m = rect(x, y, 0, 2.27, 0.92, 0.32, 0.01)
    R.m = np.where(m < 0, NOCHE, R.m).astype(np.int8)
    R.h = np.where(m < 0, 0.01, R.h).astype(F)
    for c in (-0.15, 0.15):
        R.capa(np.maximum(np.abs(x - c) - 0.014, m), 0.045, BLANCO, 0.012)
    R.capa(texto(x, y, '27', 0, 2.27, 0.15), 0.04, ORO, 0.008)
    return talla(R, z, rect(x, y, 0, 1.27, 1.2, 2.54, 0.01))


def lampapie(p):
    """lámpara de pie con pantalla de flecos: 1.7 m"""
    x, y, z = p
    P = Pieza(x.shape)
    ro, th = np.hypot(x, z), np.arctan2(z, x)
    P.mas(np.maximum(ro - perfil(y, [0, 0.03, 0.07], [0.17, 0.165, 0.03]), np.abs(y - 0.035) - 0.035), BRONCE)
    P.mas(np.maximum(ro - 0.016, np.abs(y - 0.70) - 0.68), BRONCE, 0.01)
    for yy in (0.5, 1.0):
        P.mas(elip(p, (0, yy, 0), (0.035, 0.05, 0.035)), ORO, 0.008)
    w = perfil(y, [1.28, 1.36, 1.55, 1.68], [0.27, 0.25, 0.17, 0.10])
    P.mas(np.maximum(np.abs(ro - w) - 0.012 + 0.006 * np.abs(np.sin(th * 8)), np.abs(y - 1.48) - 0.20) * 0.8, LUZ)
    P.mas(np.hypot(ro - 0.27, y - 1.285) - 0.014, NARANJA, 0.003)
    P.mas(np.hypot(ro - 0.10, y - 1.68) - 0.012, NARANJA, 0.003)
    P.mas(np.maximum(np.abs(ro - 0.268) - 0.010 + 0.006 * np.abs(np.sin(th * 34)), np.abs(y - 1.245) - 0.035), NARANJA, 0.002)
    return P


FIG = {f.__name__: f for f in (estacion, casas, chimenea, marquesina, toldo, bus, cabina, buzon, farolalon, platano, acera, asfalto, murodesp, murollaves, mesaof, equipo, altavozg, monitores, archivador,
                               peldano, balaustra, luzesc, dovesc, muroviena, parquet, arana, columnav, cortinav, sillav, murofiesta, ventanafiesta, tarima, alfombraf, sofa, boombox, bolaespejos, mesafiesta,
                               globos, banderines, puertacasa, lampapie)}
PARTES = {
    'estacion': {'esc': 1.8, 'cajas': [((-4.8, 0, -0.03), (4.8, 5.8, 0.16), 3.0, 60000)]},
    'casas': {'esc': 2.0, 'cajas': [((0, 0, -0.03), (7.2, 8.4, 0.18), 3.0, 60000)]},
    'chimenea': {'esc': 2.0, 'cajas': [((-0.62, -0.02, -0.4), (0.62, 1.78, 0.4), 2.0, 14000)]},
    'marquesina': {'esc': 1.6, 'cajas': [((-2.4, -0.2, -0.1), (2.4, 1.05, 1.85), 2.2, 26000)]},
    'toldo': {'esc': 1.5, 'cajas': [((-1.28, -0.9, -0.06), (1.28, 0.1, 1.02), 1.6, 20000)]},
    'bus': {'esc': 2.6, 'cajas': [((-4.35, -0.03, -1.6), (4.48, 4.3, 1.6), 3.6, 90000)]},
    'cabina': {'esc': 1.4, 'cajas': [((-0.54, -0.02, -0.54), (0.54, 2.6, 0.54), 1.6, 40000)]},
    'buzon': {'esc': 1.3, 'cajas': [((-0.36, -0.02, -0.36), (0.36, 1.62, 0.36), 1.3, 16000)]},
    'farolalon': {'esc': 1.4, 'cajas': [((-0.38, -0.02, -0.38), (0.38, 4.18, 0.38), 1.5, 24000)]},
    'platano': {'esc': 4.5, 'cajas': [((-2.5, -0.15, -2.2), (2.6, 5.1, 2.2), 5.0, 34000)]},
    'acera': {'esc': 1.4, 'cajas': [((0, 0, -0.03), (2.4, 2.4, 0.05), 2.0, 30000)]},
    'asfalto': {'esc': 1.4, 'cajas': [((0, 0, -0.03), (3.6, 3.6, 0.05), 2.0, 30000)]},
    'murodesp': {'esc': 1.4, 'cajas': [((0, 0, -0.03), (2.4, 3.4, 0.12), 2.0, 40000)]},
    'murollaves': {'esc': 1.4, 'cajas': [((0, 0, -0.03), (2.4, 3.4, 0.12), 2.0, 40000)]},
    'mesaof': {'esc': 1.2, 'cajas': [((-1.06, -0.02, -0.52), (1.06, 1.32, 0.52), 1.3, 60000)]},
    'equipo': {'esc': 1.0, 'cajas': [((-0.53, -0.04, -0.27), (0.53, 0.60, 0.56), 1.0, 40000)]},
    'altavozg': {'esc': 1.3, 'cajas': [((-0.52, -0.03, -0.36), (0.52, 1.80, 0.40), 1.3, 40000)]},
    'monitores': {'esc': 1.4, 'cajas': [((-1.32, -0.03, -0.30), (1.32, 1.6, 0.32), 1.5, 50000)]},
    'archivador': {'esc': 1.2, 'cajas': [((-0.42, -0.02, -0.42), (0.42, 2.05, 0.42), 1.3, 34000)]},
    'peldano': {'esc': 1.0, 'cajas': [((-0.57, -0.32, -0.24), (0.57, 0.03, 0.24), 0.9, 16000)]},
    'balaustra': {'esc': 1.4, 'cajas': [((-0.38, -0.14, 0.0), (0.38, 0.9, BAL_L), 1.5, 14000)]},
    'luzesc': {'esc': 1.1, 'cajas': [((-0.34, -0.02, -0.34), (0.34, 1.7, 0.34), 1.1, 16000)]},
    'dovesc': {'esc': 1.6, 'cajas': [((0, 0, -0.03), (ESC_L, 2.0, 0.14), 3.0, 60000)]},
    'muroviena': {'esc': 1.6, 'cajas': [((0, 0, -0.03), (VIE_W, VIE_H, 0.28), 2.4, 60000)]},
    'parquet': {'esc': 1.2, 'cajas': [((0, 0, -0.03), (1.2, 1.2, 0.05), 1.5, 20000)]},
    'arana': {'esc': 1.3, 'cajas': [((-1.02, -1.62, -1.02), (1.02, 0.02, 1.02), 1.5, 90000)]},
    'columnav': {'esc': 2.0, 'cajas': [((-0.52, -0.03, -0.52), (0.52, 5.05, 0.52), 2.0, 40000)]},
    'cortinav': {'esc': 2.0, 'cajas': [((-0.06, -0.02, -0.34), (1.40, 4.66, 0.34), 2.0, 30000)]},
    'sillav': {'esc': 1.1, 'cajas': [((-0.32, -0.03, -0.40), (0.32, 1.14, 0.32), 1.1, 22000)]},
    'murofiesta': {'esc': 1.3, 'cajas': [((0, 0, -0.03), (2.4, 3.0, 0.10), 2.0, 40000)]},
    'ventanafiesta': {'esc': 1.3, 'cajas': [((0, 0, -0.03), (2.4, 3.0, 0.20), 2.0, 40000)]},
    'tarima': {'esc': 1.2, 'cajas': [((0, 0, -0.03), (2.4, 2.4, 0.05), 2.0, 30000)]},
    'alfombraf': {'esc': 1.2, 'cajas': [((-1.52, -1.52, -0.03), (1.52, 1.52, 0.05), 2.0, 20000)]},
    'sofa': {'esc': 1.6, 'cajas': [((-1.24, -0.03, -0.56), (1.24, 1.06, 0.60), 1.5, 40000)]},
    'boombox': {'esc': 1.0, 'cajas': [((-0.47, -0.02, -0.17), (0.56, 0.90, 0.20), 0.95, 30000)]},
    'bolaespejos': {'esc': 0.9, 'cajas': [((-0.34, -0.34, -0.34), (0.34, 0.62, 0.34), 0.95, 30000)]},
    'mesafiesta': {'esc': 1.2, 'cajas': [((-0.90, -0.02, -0.54), (0.90, 1.18, 0.54), 1.3, 70000)]},
    'globos': {'esc': 1.4, 'cajas': [((-0.62, -0.02, -0.42), (0.64, 2.12, 0.52), 1.5, 18000)]},
    'banderines': {'esc': 1.0, 'cajas': [((0, -0.52, -0.05), (2.4, 0.03, 0.05), 1.1, 10000)]},
    'puertacasa': {'esc': 1.2, 'cajas': [((-0.62, -0.02, -0.03), (0.62, 2.56, 0.13), 1.5, 26000)]},
    'lampapie': {'esc': 1.1, 'cajas': [((-0.31, -0.02, -0.31), (0.31, 1.72, 0.31), 1.1, 16000)]},
}
TEXTURA = {'chimenea': 240, 'marquesina': 240, 'toldo': 300, 'bus': 300, 'cabina': 380, 'buzon': 420, 'farolalon': 360, 'platano': 190, 'mesaof': 480, 'equipo': 760, 'altavozg': 520, 'monitores': 440, 'archivador': 420,
           'peldano': 420, 'balaustra': 360, 'luzesc': 420, 'arana': 360, 'columnav': 260, 'cortinav': 240, 'sillav': 420, 'sofa': 380, 'boombox': 640, 'bolaespejos': 560, 'mesafiesta': 520, 'globos': 340, 'banderines': 420,
           'puertacasa': 420, 'lampapie': 420}
BARNIZ['muroviena'] = _cristal
PLANAS = {
    'estacion': (((-4.8, 0, -0.03), (4.8, 5.8, 0.18)), 0.0032),
    'casas': (((0, 0, -0.03), (7.2, 8.4, 0.18)), 0.0036),
    'acera': (((0, 0, -0.03), (2.4, 2.4, 0.05)), 0.0022),
    'asfalto': (((0, 0, -0.03), (3.6, 3.6, 0.05)), 0.0028),
    'murodesp': (((0, 0, -0.03), (2.4, 3.4, 0.12)), 0.002),
    'murollaves': (((0, 0, -0.03), (2.4, 3.4, 0.12)), 0.002),
    'dovesc': (((0, 0, -0.03), (ESC_L, 2.0, 0.14)), 0.0028),
    'muroviena': (((0, 0, -0.03), (VIE_W, VIE_H, 0.28)), 0.0022),
    'parquet': (((0, 0, -0.03), (1.2, 1.2, 0.05)), 0.0012),
    'murofiesta': (((0, 0, -0.03), (2.4, 3.0, 0.10)), 0.0018),
    'ventanafiesta': (((0, 0, -0.03), (2.4, 3.0, 0.20)), 0.0018),
    'tarima': (((0, 0, -0.03), (2.4, 2.4, 0.05)), 0.002),
    'alfombraf': (((-1.52, -1.52, -0.03), (1.52, 1.52, 0.05)), 0.002),
}
