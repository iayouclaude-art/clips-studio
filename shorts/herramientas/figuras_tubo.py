# Esculturas del metro de Londres (vídeo 13, Mozart de guardia): túnel, tren, vestíbulo, calle, despacho, escalera mecánica,
# salón de Viena y fiesta. Las usa esculpir.py. Las tallas planas (PLANAS) salen en una imagen vista de frente; en la escena
# se pegan a una lámina, recta o curva (el túnel y el costado del tren).
import os

import numpy as np

from barro import F, Pieza, cajar, cap, elip, esf, motas, perfil, poli2, segm2, smax, smin, ss, tira
from figuras_wei import Relieve

(CREMA, CREMA2, CREMA3, VERDE, VERDE2, GRANATE, LADR, LADR2, LADR3, JUNTA, BRONCE, ROBLE, ROBLE2, ROJO, AZUL, BLANCO, METAL, NEGRO, VIDRIO, LUZ, GOMA, AMAR, HORM, HORM2, NARANJA, HOJA, ORO, ROSA, TELA, TELA2, YESO, YESO2,
 NOCHE, CORTEZA, CELESTE, MORADO, PIZARRA, QUESO, VERDECL, CRISTAL) = range(40)
# cada material: hueco, sombra, medio, luz
COLOR = {
    CREMA: ('#7a6a54', '#cbbb9c', '#f1e7cf', '#fffdf4'), CREMA2: ('#74644e', '#c0ae8c', '#e6dabc', '#fdf8ea'), CREMA3: ('#7a6a54', '#d2c4a8', '#f8f0dc', '#ffffff'),
    VERDE: ('#08241e', '#125040', '#1f7e5e', '#7cdcae'), VERDE2: ('#082a26', '#18604e', '#2c906e', '#90e6bc'), GRANATE: ('#30060c', '#761820', '#b43430', '#f28c70'),
    LADR: ('#4a1e16', '#8c3e2a', '#c2684a', '#eca47c'), LADR2: ('#46201a', '#7c3828', '#ae5a42', '#dc9474'), LADR3: ('#50281c', '#9c5236', '#d08258', '#f4b88c'), JUNTA: ('#4c4240', '#8c8078', '#c0b4a6', '#e6dccc'),
    BRONCE: ('#2a1408', '#74401a', '#c28434', '#fcd888'), ROBLE: ('#2c160e', '#6c4022', '#ac743e', '#e6b476'), ROBLE2: ('#28140e', '#5e361e', '#986234', '#d6a064'),
    ROJO: ('#46060c', '#a21420', '#e42e2e', '#ff9484'), AZUL: ('#0a1236', '#1c2c80', '#2e4cc0', '#92b0f6'), BLANCO: ('#8488a0', '#c4c6d6', '#f2f2f4', '#ffffff'),
    METAL: ('#20242e', '#5a6272', '#a0aab8', '#eaf0f6'), NEGRO: ('#08080e', '#181820', '#2e2e38', '#62626e'), VIDRIO: ('#141c30', '#28405e', '#4c7898', '#b8e4f0'),
    LUZ: ('#ffcf70', '#ffe29a', '#fff4cc', '#fffef4'), GOMA: ('#0c0c12', '#20202a', '#3a3a46', '#6c6c7c'), AMAR: ('#74480c', '#cc8c14', '#fcc62c', '#fff2a4'),
    HORM: ('#4c4a50', '#8e8a8a', '#c2bcb2', '#eee8dc'), HORM2: ('#48464c', '#827e80', '#b2aca4', '#e2dcd0'), NARANJA: ('#702008', '#cc4c14', '#fc8428', '#ffc684'),
    HOJA: ('#123a24', '#2a6a34', '#5ca044', '#c0e070'), ORO: ('#4a2410', '#a8681e', '#ecb644', '#fff0ae'), ROSA: ('#7c1c48', '#c84080', '#fc7cb0', '#ffd0e0'),
    TELA: ('#4a0c16', '#8c1c2a', '#cc3a40', '#f88c7c'), TELA2: ('#0e2440', '#1e4a78', '#3a7cb0', '#94ccee'), YESO: ('#827c84', '#c6c0c0', '#f4efe6', '#ffffff'), YESO2: ('#6c7a8c', '#a4b6c4', '#d8e6ec', '#ffffff'),
    NOCHE: ('#080c1e', '#121c3c', '#20305c', '#5c78b0'), CORTEZA: ('#2a1a18', '#5c4034', '#927058', '#ccac88'), CELESTE: ('#1c4c70', '#3c8cb8', '#7cccec', '#dcf6ff'), MORADO: ('#28104a', '#54288c', '#8a50cc', '#d0a4f8'),
    PIZARRA: ('#1c222c', '#3c4656', '#647082', '#a4b2c0'), QUESO: ('#a05010', '#e09428', '#ffc850', '#fff0a8'), VERDECL: ('#1e5c1c', '#3e9c34', '#78d850', '#dcfc9c'), CRISTAL: ('#50688c', '#94b4d4', '#dceef8', '#ffffff'),
}
ARRIBA = {'platano': 0.2, 'bus': 0.12}


# ------------------------------------------------------------------------------------------------ ayudas
def azar(a, b=0.0, s=0.0):
    q = np.sin(a * 127.1 + b * 311.7 + s * 74.7) * 43758.5453
    return q - np.floor(q)


_ANCHO = [None]  # ancho del tramo de pared que se repite: las piezas se ajustan para que quepan enteras y casen al repetirse


def repetible(ancho):
    """la figura es un tramo de pared que se pone uno al lado de otro: que no se note la junta (salían ladrillos de dos colores)"""
    def deco(fn):
        def f(p):
            _ANCHO[0] = ancho
            try:
                return fn(p)
            finally:
                _ANCHO[0] = None
        f.__name__, f.__doc__ = fn.__name__, fn.__doc__
        return f
    return deco


def losetas(u, v, w, h, des=0.5):
    """azulejos o ladrillos: distancia de cada punto al borde de su pieza y un número al azar por pieza"""
    n = max(1, round(_ANCHO[0] / w)) if _ANCHO[0] else 0
    if n:
        w = _ANCHO[0] / n
    fila = np.floor(v / h)
    uu = u / w + (fila % 2) * des
    c = np.floor(uu)
    return np.minimum((0.5 - np.abs(uu - c - 0.5)) * w, (0.5 - np.abs(v / h - fila - 0.5)) * h), azar(c % n if n else c, fila)


_TXT = {}


def texto(u, v, txt, cx, cy, alto, fuente='Cabin-Bold'):
    """distancia con signo a unas letras puestas en el plano, centradas; alto = altura de la caja de las letras"""
    from scipy.ndimage import distance_transform_edt as edt, map_coordinates

    k = (txt, fuente)
    if k not in _TXT:
        from PIL import Image, ImageDraw, ImageFont

        f = ImageFont.truetype(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'fuentes', fuente + '.ttf'), 150)
        x0, y0, x1, y1 = f.getbbox(txt)
        m = 40
        im = Image.new('L', (x1 - x0 + 2 * m, y1 - y0 + 2 * m), 0)
        ImageDraw.Draw(im).text((m - x0, m - y0), txt, font=f, fill=255)
        a = np.asarray(im) > 127
        _TXT[k] = ((edt(~a) - edt(a)).astype(F), y1 - y0)
    D, hp = _TXT[k]
    s = alto / hp
    X, Y = (u - cx) / s + D.shape[1] / 2, (cy - v) / s + D.shape[0] / 2
    fuera = np.maximum(np.maximum(-X, X - D.shape[1]), np.maximum(-Y, Y - D.shape[0]))
    d = map_coordinates(D, [np.clip(Y, 0, D.shape[0] - 1).ravel(), np.clip(X, 0, D.shape[1] - 1).ravel()], order=1, mode='nearest').reshape(u.shape)
    return ((d + np.maximum(fuera, 0)) * s).astype(F)


def talla(R, z, d2, fondo=0.03, k=0.75):
    """la tabla tallada como pieza: por delante el relieve, por los lados el contorno d2"""
    P = Pieza(z.shape)
    P.d = np.maximum(np.maximum(d2, (z - R.h) * k), -z - fondo).astype(F)
    P.m = R.m
    return P


def rect(u, v, cx, cy, w, h, r=0.0):
    """rectángulo de esquinas redondas: distancia con signo"""
    a, b = np.abs(u - cx) - (w / 2 - r), np.abs(v - cy) - (h / 2 - r)
    return np.hypot(np.maximum(a, 0), np.maximum(b, 0)) + np.minimum(np.maximum(a, b), 0) - r


def tres(m, r, a, b, c):
    """reparte tres tonos del mismo material por piezas"""
    return np.where(r < 0.55, a, np.where(r < 0.8, b, c)).astype(np.int8)


def azulejo(R, u, v, dentro, w=0.15, h=0.075, junta=0.004, alto=0.012, tonos=(CREMA, CREMA2, CREMA3), base=0.0, des=0.5):
    """zona de azulejos esmaltados dentro de `dentro` (distancia negativa)"""
    d, r = losetas(u, v, w, h, des)
    lat = np.sqrt(ss(0, 0.016, d - junta))
    q = base + alto * lat * (0.92 + 0.16 * azar(np.floor(r * 997)))
    z = dentro < 0
    R.h = np.where(z, q, R.h).astype(F)
    R.m = np.where(z, np.where(d > junta, tres(None, r, *tonos), JUNTA), R.m).astype(np.int8)
    return d, r


def ladrillo(R, u, v, dentro, base=0.0):
    d, r = losetas(u, v, 0.225, 0.075)
    k = 2 * np.pi / _ANCHO[0] * round(91 * _ANCHO[0] / 2 / np.pi) if _ANCHO[0] else 91
    q = base + 0.016 * np.sqrt(ss(0, 0.012, d - 0.005)) + 0.003 * np.sin(u * k + r * 40) * np.sin(v * 113 + r * 20)
    z = dentro < 0
    R.h = np.where(z, q, R.h).astype(F)
    R.m = np.where(z, np.where(d > 0.005, tres(None, r, LADR, LADR2, LADR3), JUNTA), R.m).astype(np.int8)


def rombos(u, v, w, h, cy):
    """fila de rombos centrada en cy"""
    x = (u / w) % 1 - 0.5
    return (np.abs(x) * 2 + np.abs(v - cy) / (h / 2) - 0.86) * min(w, h) * 0.35


# ------------------------------------------------------------------------------------------------ el túnel del andén
TUN_R, TUN_Y, TUN_B = 3.9, 1.55, 1.1  # radio, altura del centro sobre el andén, cuánto baja del andén por el lado de la vía
TUN_A0 = -np.arcsin(TUN_Y / TUN_R)
TUN_A1 = np.pi + np.arcsin((TUN_Y + TUN_B) / TUN_R)
TUN_L = (TUN_A1 - TUN_A0) * TUN_R  # 16.76 m de pared a pared por el techo
TUN_M = 2.4  # largo de cada tramo


def dovela(p):
    """un tramo del forro: x = arco desde el andén, y = a lo largo del túnel"""
    x, y, z = p
    R = Relieve(x.shape, YESO)
    s2 = (np.pi - TUN_A0 - TUN_A0) * TUN_R  # donde el andén tocaría la otra pared
    v = np.where(x < s2 / 2, x, s2 - x)  # altura por la pared, igual a los dos lados
    pared = v - 2.4
    # techo: placas de escayola con juntas y manchas
    dt = np.minimum(np.abs((y / 1.2) % 1 - 0.5) * 1.2, np.abs(((v - 2.4) / 1.33) % 1 - 0.5) * 1.33)
    dt = 0.6 - np.maximum(np.abs((y / 1.2) % 1 - 0.5) * 1.2, 0)
    dj = np.minimum((0.5 - np.abs((y / 1.2) % 1 - 0.5)) * 1.2, (0.5 - np.abs(((v - 2.4) / 1.33) % 1 - 0.5)) * 1.33)
    R.h = np.where(pared > 0, 0.012 * np.sqrt(ss(0, 0.03, dj - 0.006)) + 0.002 * np.sin(x * 7 + 2 * np.sin(y * 5)), R.h).astype(F)
    R.m = np.where((pared > 0) & (azar(np.floor(y / 1.2), np.floor((v - 2.4) / 1.33)) > 0.6), CREMA3, R.m).astype(np.int8)
    for a, b in ((0.10, 0.10), (0.10, 1.10), (1.23, 0.10), (1.23, 1.10)):  # tornillos de las placas
        R.capa(np.where(pared > 0.05, np.hypot(((v - 2.4) % 1.33) - a, (y % 1.2) - b) - 0.022, 9.0), 0.026, BRONCE, 0.016)
    azulejo(R, y, v, pared)
    # aros de azulejo de color que cruzan toda la bóveda
    for c, w in ((0.10, 0.15), (0.70, 0.15)):
        azulejo(R, v, y - c + w / 2, np.abs(y - c) - w / 2, 0.15, 0.075, tonos=(VERDE, VERDE2, VERDE), base=0.006)
    q = np.abs(y - 0.40) - 0.225
    azulejo(R, v, y - 0.175, q, 0.15, 0.075, tonos=(CREMA3, CREMA, CREMA2), base=0.004)
    R.capa(np.maximum(rombos(v, y, 0.45, 0.34, 0.40), q), 0.024, GRANATE, 0.012)
    R.capa(np.maximum(rombos(v, y, 0.45, 0.15, 0.40), q), 0.032, AMAR, 0.012)
    # zócalo, dos franjas de color y cornisa
    lis = np.abs(y - 0.40) - 0.38
    for v0, v1, t in ((0.0, 0.15, (NEGRO, NEGRO, GOMA)), (0.15, 0.225, (VERDE, VERDE2, VERDE)), (1.125, 1.2, (VERDE, VERDE2, VERDE)), (1.35, 1.425, (VERDE, VERDE2, VERDE)), (2.1, 2.25, (VERDE, VERDE2, VERDE))):
        azulejo(R, y, v, np.maximum(np.maximum(v0 - v, v - v1), -lis), tonos=t, base=0.004)
    q = np.maximum(np.maximum(1.2 - v, v - 1.35), -lis)
    azulejo(R, y, v, q, tonos=(GRANATE, GRANATE, GRANATE))
    R.capa(np.maximum(rombos(y, v, 0.30, 0.15, 1.275), q), 0.022, AMAR, 0.01)
    R.capa(np.abs(v - 2.36) - 0.055, 0.075, BRONCE, 0.05)
    R.capa(np.abs(v - 0.03) - 0.03, 0.05, NEGRO, 0.04)
    # cables a los dos lados del techo, con sus grapas
    for c, r in ((2.62, 0.028), (2.71, 0.028), (2.80, 0.036)):
        R.capa(np.abs(v - c) - r, 0.06, GOMA if r < 0.03 else METAL, r)
    R.capa(np.maximum(np.abs(v - 2.71) - 0.17, np.abs((y % 1.2) - 0.95) - 0.035), 0.078, METAL, 0.02)
    # por debajo del andén, hormigón con hollín
    b = x > s2
    R.h = np.where(b, 0.01 * np.sin(x * 11) * np.sin(y * 9 + x), R.h).astype(F)
    R.m = np.where(b, np.where(x > s2 + 0.35, GOMA, PIZARRA), R.m).astype(np.int8)
    return talla(R, z, 0.0 * x - 1)


def andenlosa(p):
    """suelo del andén: x = desde el borde hacia la pared (0 a 3.6), y = a lo largo"""
    x, y, z = p
    R = Relieve(x.shape, HORM)
    d, r = losetas(y, x - 1.08, 0.6, 0.6, 0.5)
    R.h = (0.012 * np.sqrt(ss(0, 0.014, d - 0.005)) + 0.0008 * np.sin(x * 33 + r * 9 + 2 * np.sin(y * 19)) * np.sin(y * 41)).astype(F)
    R.m = np.where(d < 0.005, PIZARRA, tres(None, r, HORM, HORM2, HORM)).astype(np.int8)
    b = x < 1.08
    R.h = np.where(b, 0.004, R.h).astype(F)
    R.m = np.where(b, HORM2, R.m).astype(np.int8)
    R.capa(np.maximum(x - 0.13, np.abs((y % 0.8) - 0.4) - 0.395), 0.03, BLANCO, 0.02)
    R.capa(np.abs(x - 0.31) - 0.075, 0.012, AMAR, 0.006)
    # botones de la franja táctil
    q = np.maximum(np.abs(x - 0.72) - 0.29, np.abs((y % 0.4) - 0.2) - 0.195)
    R.capa(q, 0.012, AMAR, 0.01)
    u, w = (x - 0.72) / 0.066 + 0.5, y / 0.066676
    R.capa(np.maximum(np.hypot((u % 1 - 0.5) * 0.066, (w % 1 - 0.5) * 0.066676) - 0.020, q + 0.012), 0.03, AMAR, 0.016)
    for k in range(3):  # chicles y grietas
        R.capa(np.hypot(x - 1.6 - 0.7 * k, y - 0.5 - 0.62 * k) - 0.022, 0.012, PIZARRA, 0.02)
    return talla(R, z, 0.0 * x - 1)


# ------------------------------------------------------------------------------------------------ el tren
VAG_M, VAG_H = 5.6, 3.75  # largo del tramo y arco del costado (de los bajos al centro del techo)


def _vagon(p, abierta):
    """costado del tren: x = a lo largo, y = arco desde los bajos (0) por el costado hasta el techo"""
    x, y, z = p
    R = Relieve(x.shape, BLANCO)
    cx = VAG_M / 2
    # techo, cinta azul de abajo y bajos
    R.capa(3.05 - y, 0.012, METAL, 0.01)
    for k in range(4):
        R.capa(np.abs(y - 3.15 - 0.16 * k) - 0.03, 0.035, METAL, 0.02)
    R.capa(np.maximum(np.abs(y - 0.72) - 0.27, 0 * x - 1), 0.016, AZUL, 0.012)
    R.capa(np.abs(y - 1.03) - 0.022, 0.03, METAL, 0.015)
    R.capa(np.abs(y - 0.43) - 0.025, 0.03, METAL, 0.015)
    R.m = np.where(y < 0.40, NEGRO, R.m).astype(np.int8)
    R.h = np.where(y < 0.40, 0.0, R.h).astype(F)
    for k in range(5):
        c = 0.62 + 1.1 * k
        R.capa(rect(x, y, c, 0.19, 0.8, 0.26, 0.03), 0.05, GOMA, 0.02)
        R.capa(rect(x, y, c - 0.2, 0.19, 0.22, 0.16, 0.02), 0.075, METAL, 0.02)
    R.capa(np.maximum(np.abs((x % 0.35) - 0.175) - 0.014, np.abs(y - 1.09) - 0.014), 0.02, METAL, 0.012)

    def ventana(c, w, y0, y1, luz=LUZ):
        q = rect(x, y, c, (y0 + y1) / 2, w, y1 - y0, 0.10)
        R.capa(q - 0.055, 0.035, GOMA, 0.02)
        R.capa(np.abs(q - 0.022) - 0.022, 0.05, METAL, 0.016)
        R.h = np.where(q < 0, 0.004, R.h).astype(F)
        R.m = np.where(q < 0, luz, R.m).astype(np.int8)
        # lo que se ve dentro: respaldos con su tela, barras y asideros
        R.h = np.where(np.maximum(q + 0.01, y - y0 - 0.32) < 0, 0.008, R.h).astype(F)
        mo = np.where((np.floor((x + y) / 0.07) + np.floor((x - y) / 0.07)) % 2 > 0, TELA, TELA2)
        R.m = np.where(np.maximum(q + 0.01, y - y0 - 0.32) < 0, mo, R.m).astype(np.int8)
        R.capa(np.maximum(np.abs((x % 0.42) - 0.21) - 0.018, q + 0.02), 0.014, AMAR, 0.01)
        R.capa(np.maximum(np.abs(y - y1 + 0.13) - 0.016, q + 0.02), 0.014, AMAR, 0.01)
        R.capa(np.maximum(np.abs(q + 0.10) - 0.0 * x - 0.004, segm2(x, y, (c - w * 0.30, y0), (c - w * 0.05, y1)) - 0.05), 0.010, CRISTAL, 0.006)

    for c in (0.72, VAG_M - 0.72):
        ventana(c, 1.02, 1.35, 2.25)
        q = rect(x, y, c, 2.62, 0.95, 0.22, 0.04)  # rejilla de ventilación
        R.capa(q, 0.02, METAL, 0.015)
        R.capa(np.maximum(np.abs((y % 0.05) - 0.025) - 0.012, q + 0.02), 0.032, GOMA, 0.01)
    # puertas dobles rojas, que suben por la curva del techo
    if not abierta:
        for s in (-1, 1):
            q = rect(x, y, cx + s * 0.41, 1.66, 0.79, 2.44, 0.05)
            R.capa(q - 0.03, 0.02, GOMA, 0.015)
            R.capa(q, 0.045, ROJO, 0.03)
            ventana(cx + s * 0.41, 0.46, 1.32, 2.42)
            R.capa(rect(x, y, cx + s * 0.41, 0.86, 0.5, 0.5, 0.05), 0.052, ROJO, 0.03)
            R.capa(rect(x, y, cx + s * 0.13, 1.18, 0.05, 0.24, 0.02), 0.075, METAL, 0.02)
        R.capa(np.maximum(np.abs(x - cx) - 0.022, np.abs(y - 1.66) - 1.22), 0.06, GOMA, 0.02)
        R.capa(rect(x, y, cx + 1.02, 1.42, 0.13, 0.24, 0.04), 0.03, METAL, 0.02)  # botón de abrir
        R.capa(np.hypot(x - cx - 1.02, y - 1.46) - 0.04, 0.05, VERDECL, 0.03)
        R.capa(np.hypot(x - cx - 1.02, y - 1.36) - 0.03, 0.05, ROJO, 0.02)
    # rondel pequeño y número del coche
    for c in (1.42,):
        R.capa(np.abs(np.hypot(x - c, y - 1.72) - 0.10) - 0.028, 0.02, ROJO, 0.01)
        R.capa(rect(x, y, c, 1.72, 0.32, 0.062), 0.026, AZUL, 0.01)
    R.capa(texto(x, y, '91 201', VAG_M - 1.62, 1.72, 0.085), 0.016, AZUL, 0.006)
    return talla(R, z, 0.0 * x - 1)


def vagon(p):
    return _vagon(p, False)


def vagonab(p):
    return _vagon(p, True)


def puertatren(p):
    """una hoja de la puerta corredera (para las puertas abiertas): 0.8 x 2.44"""
    x, y, z = p
    R = Relieve(x.shape, ROJO)
    q = rect(x, y, 0, 1.22, 0.80, 2.44, 0.05)
    R.capa(q, 0.035, ROJO, 0.03)
    w = rect(x, y, 0, 1.42, 0.46, 1.06, 0.10)
    R.capa(w - 0.05, 0.045, GOMA, 0.02)
    R.h = np.where(w < 0, 0.01, R.h).astype(F)
    R.m = np.where(w < 0, LUZ, R.m).astype(np.int8)
    R.capa(np.maximum(segm2(x, y, (-0.14, 0.9), (0.02, 1.95)) - 0.05, w + 0.03), 0.016, CRISTAL, 0.006)
    R.capa(rect(x, y, 0, 0.42, 0.5, 0.5, 0.05), 0.045, ROJO, 0.03)
    return talla(R, z, q)


def interior(p):
    """el fondo del vagón que se ve por la puerta abierta: asientos de tela, ventanas negras, barras y anuncios"""
    x, y, z = p
    R = Relieve(x.shape, YESO2)
    R.capa(np.abs(y - 0.06) - 0.06, 0.06, METAL, 0.04)
    for k in range(6):  # asientos
        c = 0.3 + 0.6 * k
        q = rect(x, y, c, 0.46, 0.56, 0.24, 0.06)
        mo = (np.floor((x + y) / 0.055) + np.floor((x - y) / 0.055)) % 3
        R.capa(q, 0.34, TELA2, 0.05)
        R.m = np.where((q < -0.02) & (mo > 1), TELA, np.where((q < -0.02) & (mo > 0) & (azar(np.floor((x + y) / 0.055), np.floor((x - y) / 0.055)) > 0.7), AMAR, R.m)).astype(np.int8)
        q = rect(x, y, c, 0.84, 0.54, 0.46, 0.07)
        R.capa(q, 0.16, TELA2, 0.05)
        R.m = np.where((q < -0.02) & (mo > 1), TELA, np.where((q < -0.02) & (mo > 0) & (azar(np.floor((x + y) / 0.055), np.floor((x - y) / 0.055)) > 0.7), AMAR, R.m)).astype(np.int8)
        R.capa(np.maximum(np.abs(x - c - 0.30) - 0.022, np.abs(y - 0.62) - 0.16), 0.36, METAL, 0.02)
    for c in (0.9, 2.7):
        q = rect(x, y, c, 1.52, 1.5, 0.72, 0.10)
        R.capa(np.abs(q) - 0.03, 0.05, METAL, 0.02)
        R.m = np.where(q < -0.03, NOCHE, R.m).astype(np.int8)
        R.capa(np.maximum(segm2(x, y, (c - 0.45, 1.16), (c - 0.1, 1.88)) - 0.06, q + 0.05), 0.012, VIDRIO, 0.006)
    for k, m in enumerate((AMAR, CELESTE, ROSA, VERDECL, NARANJA, CREMA3)):  # tira de anuncios
        R.capa(rect(x, y, 0.32 + 0.59 * k, 2.10, 0.54, 0.24, 0.02), 0.03, m, 0.012)
        R.capa(rect(x, y, 0.25 + 0.59 * k, 2.10, 0.26, 0.05), 0.036, (GRANATE, BLANCO, BLANCO, AZUL, BLANCO, VERDE)[k], 0.008)
    R.capa(np.abs(y - 2.36) - 0.05, 0.08, LUZ, 0.04)
    for c in (0.6, 1.8, 3.0):
        R.capa(np.abs(x - c) - 0.028, 0.45, AMAR, 0.026)
    R.capa(np.maximum(np.abs(y - 1.98) - 0.026, 0 * x - 1), 0.44, AMAR, 0.024)
    return talla(R, z, 0.0 * x - 1)


def frontal(p):
    """frente del tren: 2.6 de ancho, 2.75 de alto (y desde los bajos)"""
    x, y, z = p
    P = Pieza(x.shape)
    ax = np.abs(x)
    con = smax(np.hypot(x, np.maximum(y - 1.45, 0)) - 1.28, ax - 1.27 + 0.05 * ss(0.8, 0.0, y), 0.10)
    con = np.maximum(con, 0.02 - y)
    lomo = 0.30 - 0.16 * (x / 1.28) ** 2 - 0.10 * ss(1.5, 2.7, y)
    P.mas(np.maximum(con, np.maximum(z - lomo, -z - 0.25)) * 0.8, ROJO)
    R = Relieve(x.shape, ROJO)
    R.capa(0.55 - y, 0.0, ROJO)
    R.capa(np.maximum(np.abs(y - 0.34) - 0.20, con + 0.03), 0.02, AZUL, 0.015)
    for s in (-1, 1):  # parabrisas
        q = rect(x, y, s * 0.72, 1.70, 0.66, 0.78, 0.14)
        R.capa(q - 0.06, 0.03, GOMA, 0.03)
        R.m = np.where(q < 0, VIDRIO, R.m).astype(np.int8)
        R.h = np.where(q < 0, 0.012, R.h).astype(F)
        R.capa(np.maximum(segm2(x, y, (s * 0.72 - 0.2, 1.3), (s * 0.72 + 0.05, 2.1)) - 0.06, q + 0.04), 0.018, CRISTAL, 0.008)
        R.capa(segm2(x, y, (s * 0.5, 1.28), (s * 0.78, 1.66)) - 0.012, 0.05, NEGRO, 0.01)
        R.capa(rect(x, y, s * 0.86, 0.72, 0.42, 0.24, 0.08), 0.05, NEGRO, 0.04)
        for d in (-0.10, 0.10):
            R.capa(np.hypot(x - s * 0.86 - d, y - 0.72) - 0.075, 0.08, LUZ, 0.05)
        R.capa(np.hypot(x - s * 0.86, y - 0.98) - 0.05, 0.05, GRANATE, 0.04)
    q = rect(x, y, 0, 1.22, 0.58, 1.9, 0.06)  # puerta de paso
    R.capa(np.abs(q) - 0.022, 0.05, GOMA, 0.02)
    w = rect(x, y, 0, 1.70, 0.36, 0.70, 0.08)
    R.capa(w - 0.05, 0.03, GOMA, 0.02)
    R.m = np.where(w < 0, VIDRIO, R.m).astype(np.int8)
    R.capa(rect(x, y, 0, 2.34, 0.86, 0.24, 0.04) - 0.03, 0.04, NEGRO, 0.02)
    R.capa(texto(x, y, 'ALL STATIONS', 0, 2.34, 0.10), 0.052, AMAR, 0.008)
    R.capa(np.maximum(np.hypot(x, y - 0.12) - 0.14, 0 * x - 1), 0.16, METAL, 0.06)
    dentro = (z > 0.02) & (con < -0.01)
    P.d = np.where(dentro, np.maximum(con, z - lomo - R.h) * 0.75, P.d).astype(F)
    P.m = np.where(dentro, R.m, P.m).astype(np.int8)
    return P


# ------------------------------------------------------------------------------------------------ cosas del andén
def _rondel(p, txt, alto):
    """rótulo redondo esmaltado en su tablero blanco con marco de bronce"""
    x, y, z = p
    R = Relieve(x.shape, BLANCO)
    q = rect(x, y, 0, 0, 1.86, 1.42, 0.10)
    R.capa(q, 0.03, BLANCO, 0.02)
    R.capa(np.abs(q + 0.035) - 0.035, 0.065, BRONCE, 0.03)
    r = np.hypot(x, y)
    R.capa(np.abs(r - 0.45) - 0.105, 0.055, ROJO, 0.022)
    R.capa(rect(x, y, 0, 0, 1.52, 0.29, 0.012), 0.08, AZUL, 0.022)
    R.capa(texto(x, y, txt, 0, 0, alto), 0.092, BLANCO, 0.008)
    for sx in (-1, 1):
        for sy in (-1, 1):
            R.capa(np.hypot(x - sx * 0.84, y - sy * 0.62) - 0.022, 0.08, ORO, 0.016)
    return talla(R, z, q)


def rondelu(p):
    return _rondel(p, 'UNDERGROUND', 0.135)


def rondelelm(p):
    return _rondel(p, 'ELM PARK', 0.165)


def rondelnext(p):
    return _rondel(p, 'NEXT STATION', 0.135)


def bancotubo(p):
    """banco del andén: tablones de roble y patas de hierro con volutas"""
    x, y, z = p
    P = Pieza(x.shape)
    ax = np.abs(x)
    veta = 0.006 * ss(0.3, 0, np.abs(np.sin(z * 60 + 1.4 * np.sin(x * 3.1) + y * 50)))
    for zz in (-0.12, 0.03, 0.18):
        P.mas(cajar(p, (0, 0.45, zz), (0.98, 0.028, 0.066), 0.016) + veta, ROBLE)
    for yy, zz in ((0.66, -0.25), (0.83, -0.285)):
        P.mas(cajar(p, (0, yy, zz), (0.98, 0.072, 0.024), 0.016) + veta, ROBLE)
    P.mas(cajar(p, (0, 0.98, -0.315), (1.02, 0.05, 0.03), 0.02), ROBLE2)
    q = (ax - 0.80, y, z)
    for a, b in (((0, 0.42, 0.20), (0, 0.02, 0.27)), ((0, 0.42, -0.16), (0, 0.02, -0.30)), ((0, 0.42, -0.18), (0, 1.0, -0.34)), ((0, 0.40, -0.2), (0, 0.40, 0.24))):
        P.mas(cap(q, a, b, 0.034), VERDE, 0.02)
    P.mas(tira(q, [(0, 0.44, 0.20), (0, 0.62, 0.23), (0, 0.67, 0.12), (0, 0.66, -0.22)], [0.03, 0.03, 0.034, 0.03], 0.01), VERDE, 0.015)
    for cy, cz, r in ((0.24, 0.13, 0.085), (0.24, -0.13, 0.085), (0.55, 0.05, 0.07)):  # volutas
        P.mas(np.maximum(np.abs(np.hypot(y - cy, z - cz) - r) - 0.017, np.abs(ax - 0.80) - 0.02), VERDE, 0.012)
    for zz in (0.27, -0.30):
        P.mas(elip(q, (0, 0.02, zz), (0.055, 0.03, 0.07)), VERDE, 0.01)
    for zz in (-0.12, 0.03, 0.18):
        P.mas(esf((ax, y, z), (0.80, 0.478, zz), 0.016), BRONCE)
    return P


def lampara(p):
    """lámpara de techo de bronce: florón, tubo y corona que agarra el globo (el globo va aparte, encendido). Cuelga de y = 0"""
    x, y, z = p
    P = Pieza(x.shape)
    ro, th = np.hypot(x, z), np.arctan2(z, x)
    P.mas(np.maximum(ro - perfil(-y, [0, 0.03, 0.07, 0.12], [0.15, 0.15, 0.09, 0.03]) + 0.004 * np.cos(th * 16), np.abs(y + 0.06) - 0.06), BRONCE)
    P.mas(np.maximum(ro - 0.020, np.abs(y + 0.32) - 0.26), BRONCE, 0.012)
    P.mas(np.hypot(ro - 0.022, y + 0.30) - 0.016, ORO, 0.004)
    P.mas(np.maximum(ro - perfil(-y, [0.50, 0.56, 0.62, 0.70], [0.03, 0.075, 0.13, 0.155]) + 0.007 * np.abs(np.cos(th * 9)), np.abs(y + 0.60) - 0.10), BRONCE, 0.012)
    P.mas(np.hypot(ro - 0.152, y + 0.70) - 0.017, ORO, 0.004)
    return P


def marco(p):
    """marco de cartel: 1.0 x 1.5 por dentro"""
    x, y, z = p
    P = Pieza(x.shape)
    d = np.maximum(np.abs(x) - 0.5, np.abs(y) - 0.75)
    P.mas(smax(np.maximum(d - 0.10, -d), np.abs(z - 0.02) - 0.045 + 0.022 * np.abs(d - 0.05) / 0.05, 0.012), BRONCE)
    P.mas(np.maximum(np.abs(d - 0.012) - 0.012, np.abs(z - 0.045) - 0.018), ORO, 0.004)
    P.mas(np.maximum(d - 0.02, np.abs(z + 0.012) - 0.012), NEGRO)
    for sx in (-1, 1):
        for sy in (-1, 1):
            c = (sx * 0.55, sy * 0.80, 0.055)
            P.mas(elip(p, c, (0.058, 0.058, 0.028)), ORO, 0.008)
            P.mas(esf(p, (c[0], c[1], 0.08), 0.02), BRONCE)
    return P


def papelera(p):
    x, y, z = p
    P = Pieza(x.shape)
    ro, th = np.hypot(x, z), np.arctan2(z, x)
    lis = np.abs(np.sin(th * 13))
    P.mas(np.maximum(ro - perfil(y, [0, 0.05, 0.4, 0.78, 0.86], [0.24, 0.22, 0.24, 0.26, 0.29]) + 0.022 * ss(0.5, 0.0, lis), np.abs(y - 0.43) - 0.43), VERDE)
    P.mas(np.hypot(ro - 0.27, y - 0.86) - 0.032, BRONCE, 0.01)
    P.mas(np.hypot(ro - 0.245, y - 0.05) - 0.028, BRONCE, 0.01)
    P.menos(np.maximum(ro - 0.215, 0.60 - y), 0.01, NEGRO)
    r = np.random.default_rng(5)
    for k, m in enumerate((BLANCO, ROJO, AMAR, CELESTE, BLANCO, CREMA2, NARANJA)):
        a = k * 0.9
        P.mas(elip(p, (0.13 * np.cos(a) * (k > 0), 0.80 + 0.06 * r.uniform(), 0.13 * np.sin(a) * (k > 0)), (0.085, 0.07, 0.075)) + 0.012 * np.sin(x * 60) * np.sin(z * 55 + y * 40), m, 0.004)
    return P


# ------------------------------------------------------------------------------------------------ el vestíbulo
def _dado(R, x, y):
    """parte baja de la pared: rodapié, azulejo crema y franja verde con listón de bronce"""
    azulejo(R, x, y, y - 1.5)
    for a, b, t in ((0.0, 0.225, (NEGRO, GOMA, NEGRO)), (0.225, 0.30, (VERDE, VERDE2, VERDE)), (1.2, 1.275, (VERDE, VERDE2, VERDE)), (1.425, 1.5, (VERDE, VERDE2, VERDE))):
        azulejo(R, x, y, np.maximum(a - y, y - b), tonos=t, base=0.004)
    q = np.maximum(1.275 - y, y - 1.425)
    azulejo(R, x, y, q, tonos=(CREMA3, CREMA3, CREMA))
    R.capa(np.maximum(rombos(x, y, 0.30, 0.15, 1.35), q), 0.024, GRANATE, 0.01)
    R.capa(np.abs(y - 1.545) - 0.045, 0.07, BRONCE, 0.04)


@repetible(2.4)
def murohall(p):
    x, y, z = p
    R = Relieve(x.shape, LADR)
    ladrillo(R, x, y, 1.5 - y)
    _dado(R, x, y)
    # hilada de ladrillos de pie y cornisa de hormigón
    d, r = losetas(x, y - 3.45, 0.075, 0.225, 0.0)
    q = np.abs(y - 3.5625) - 0.1125
    R.h = np.where(q < 0, 0.01 + 0.022 * np.sqrt(ss(0, 0.012, d - 0.005)), R.h).astype(F)
    R.m = np.where(q < 0, np.where(d > 0.005, tres(None, r, LADR2, LADR, LADR2), JUNTA), R.m).astype(np.int8)
    R.capa(3.68 - y, 0.05, YESO, 0.03)
    for c in (3.80, 3.90, 4.0):
        R.capa(np.abs(y - c) - 0.03, 0.09, YESO, 0.028)
    return talla(R, z, 0.0 * x - 1)


@repetible(2.4)
def ventanal(p):
    """el mismo muro con un ventanal de hierro: 2.4 de ancho"""
    x, y, z = p
    R = Relieve(x.shape, LADR)
    ladrillo(R, x, y, 1.5 - y)
    _dado(R, x, y)
    d, r = losetas(x, y - 3.45, 0.075, 0.225, 0.0)
    q = np.abs(y - 3.5625) - 0.1125
    R.h = np.where(q < 0, 0.01 + 0.022 * np.sqrt(ss(0, 0.012, d - 0.005)), R.h).astype(F)
    R.m = np.where(q < 0, np.where(d > 0.005, tres(None, r, LADR2, LADR, LADR2), JUNTA), R.m).astype(np.int8)
    R.capa(3.68 - y, 0.05, YESO, 0.03)
    for c in (3.80, 3.90, 4.0):
        R.capa(np.abs(y - c) - 0.03, 0.09, YESO, 0.028)
    w = rect(x, y, 1.2, 2.58, 1.7, 1.62)
    R.capa(w - 0.10, 0.055, YESO, 0.02)
    R.m = np.where(w < 0, CELESTE, R.m).astype(np.int8)
    R.h = np.where(w < 0, 0.0, R.h).astype(F)
    # lo que se ve por el cristal, de día (la estación solo sale de día): nubes, árboles y las casas de enfrente
    nube = lambda cx, cy, k: np.minimum(np.minimum(np.hypot(x - cx, y - cy) - 0.13 * k, np.hypot(x - cx + 0.17 * k, y - cy + 0.03 * k) - 0.09 * k), np.minimum(np.hypot(x - cx - 0.18 * k, y - cy + 0.02 * k) - 0.10 * k, rect(x, y, cx, cy - 0.08 * k, 0.40 * k, 0.09 * k, 0.04 * k)))  # noqa: E731
    R.capa(np.maximum(np.minimum(nube(1.55, 3.08, 1.05), nube(0.72, 2.86, 0.8)), w + 0.01), 0.004, BLANCO, 0.006)
    for cx, cy, r in ((0.52, 2.12, 0.22), (1.42, 2.16, 0.24), (1.86, 2.08, 0.20)):
        R.capa(np.maximum(np.hypot(x - cx, y - cy) - r, w + 0.01), 0.004, HOJA, 0.02)
    u = ((x - 0.35) / 0.425) % 1 - 0.5
    casa = np.floor((x - 0.35) / 0.425)
    alero = 2.06 + 0.07 * (casa % 2)
    R.capa(np.maximum(np.maximum(np.abs(u * 0.425 + 0.11) - 0.03, y - alero - 0.24), w + 0.01), 0.005, LADR2, 0.004)
    R.capa(np.maximum(np.maximum((y - alero) - 0.20 * (1 - 2 * np.abs(u)), w + 0.01), 0 * x - 1), 0.007, PIZARRA, 0.004)
    R.capa(np.maximum(np.maximum(y - alero, np.abs(u) * 0.425 - 0.200), w + 0.01), 0.009, LADR, 0.004)
    R.m = np.where((w < -0.01) & (y < alero - 0.004) & (np.abs(u) * 0.425 < 0.198) & (casa % 2 > 0), CREMA2, R.m).astype(np.int8)
    for du in (-0.085, 0.085):
        R.capa(np.maximum(rect(u * 0.425, y - alero, du, -0.13, 0.085, 0.12), w + 0.01), 0.012, BLANCO, 0.003)
        R.capa(np.maximum(rect(u * 0.425, y - alero, du, -0.13, 0.055, 0.09), w + 0.01), 0.013, AZUL, 0.002)
    for k in range(5):
        R.capa(np.maximum(np.abs(x - 0.35 - 0.425 * k) - 0.026, w - 0.02), 0.05, VERDE, 0.018)
    for k in range(5):
        R.capa(np.maximum(np.abs(y - 1.77 - 0.405 * k) - 0.026, w - 0.02), 0.055, VERDE, 0.018)
    R.capa(rect(x, y, 1.2, 1.72, 2.0, 0.10, 0.02), 0.10, YESO, 0.03)
    return talla(R, z, 0.0 * x - 1)


def suelohall(p):
    """suelo de terrazo con listones de latón: cuadros de 1.2 con estrella"""
    x, y, z = p
    R = Relieve(x.shape, CREMA)
    u, v = (x % 1.2) - 0.6, (y % 1.2) - 0.6
    au, av = np.abs(u), np.abs(v)
    par = (np.floor(x / 1.2) + np.floor(y / 1.2)) % 2 > 0
    R.h = (0.004 * np.ones_like(x)).astype(F)
    ro = np.hypot(u, v)
    # rosa de los vientos de ocho puntas, con media punta clara y media oscura
    pts = [((0.46, 0.13, 0.27, 0.13)[k % 4] * np.cos(k * np.pi / 8), (0.46, 0.13, 0.27, 0.13)[k % 4] * np.sin(k * np.pi / 8)) for k in range(16)]
    est = poli2(u, v, pts)
    media = np.floor(np.arctan2(v, u) / (np.pi / 8) + 16) % 2 > 0
    R.m = np.where(par, CREMA2, CREMA).astype(np.int8)
    R.capa(np.where(par, est, 9.0), 0.007, VERDE, 0.004)
    R.m = np.where(par & (est < -0.004) & media, VERDE2, R.m).astype(np.int8)
    R.capa(np.where(par, np.abs(est) - 0.006, 9.0), 0.011, BRONCE, 0.005)
    R.capa(np.where(par, np.abs(ro - 0.355) - 0.012, 9.0), 0.0065, GRANATE, 0.004)
    R.capa(np.where(~par, np.abs(au + av - 0.42) - 0.05, 9.0), 0.007, GRANATE, 0.004)
    R.capa(np.where(~par, np.abs(np.abs(au + av - 0.42) - 0.05) - 0.006, 9.0), 0.011, BRONCE, 0.005)
    R.capa(np.where(~par, ro - 0.10, 9.0), 0.007, VERDE, 0.004)
    R.capa(0.6 - np.maximum(au, av) - 0.045, 0.007, VERDE, 0.004)
    R.capa(np.abs(np.maximum(au, av) - 0.552) - 0.006, 0.012, BRONCE, 0.005)
    # chinas del terrazo
    c = azar(np.floor(x / 0.017), np.floor(y / 0.017))
    q = np.hypot((x % 0.017) - 0.0085, (y % 0.017) - 0.0085) - 0.0065
    R.m = np.where((q < 0) & (c > 0.90) & (R.m != BRONCE), np.where(c > 0.96, HORM2, CREMA3), R.m).astype(np.int8)
    return talla(R, z, 0.0 * x - 1)


def caseta(p):
    """taquilla de roble y bronce, de ocho lados, con las ventanas abiertas (radio 1.05, alto 2.75)"""
    x, y, z = p
    P = Pieza(x.shape)
    th = np.arctan2(x, z)
    k = np.round(th / (np.pi / 4))
    a = k * np.pi / 4
    n = x * np.sin(a) + z * np.cos(a)  # hacia fuera de cada cara
    t = x * np.cos(a) - z * np.sin(a)  # a lo largo de la cara
    L = 1.05 * np.tan(np.pi / 8)
    at = np.abs(t)
    veta = 0.004 * ss(0.3, 0, np.abs(np.sin(t * 55 + 1.6 * np.sin(y * 4.1))))
    # zócalo y tableros con su moldura
    P.mas(np.maximum(np.abs(n - 1.0) - 0.05, np.abs(y - 0.55) - 0.55) + veta, ROBLE)
    P.mas(smax(np.abs(n - 1.03) - 0.055, np.abs(y - 0.08) - 0.08, 0.01), BRONCE, 0.006)
    q = np.maximum(at - 0.30, np.abs(y - 0.60) - 0.33)
    P.mas(np.maximum(np.abs(q) - 0.022, np.abs(n - 1.055) - 0.026), ROBLE2, 0.008)
    P.mas(np.maximum(q + 0.09, np.abs(n - 1.052) - 0.020 + 0.012 * ss(-0.05, 0, q + 0.09)), ROBLE, 0.006)
    P.mas(np.maximum(np.abs(np.hypot(t, y - 0.60) - 0.10) - 0.013, np.abs(n - 1.07) - 0.016), BRONCE, 0.004)
    # mostrador de latón y pilares de las esquinas
    P.mas(smax(np.abs(n - 1.03) - 0.13, np.abs(y - 1.12) - 0.035, 0.012), BRONCE, 0.006)
    P.mas(np.maximum(np.hypot(n - 1.0, at - L) - 0.055, np.abs(y - 1.35) - 1.35), ROBLE2, 0.01)
    P.mas(np.maximum(np.hypot(n - 1.04, at - L) - 0.030, np.abs(y - 1.65) - 0.52), BRONCE, 0.006)
    # dintel, cornisa y tejadillo escalonado
    P.mas(np.maximum(np.abs(n - 1.0) - 0.05, np.abs(y - 2.26) - 0.14) + veta, ROBLE)
    P.mas(np.maximum(np.maximum(at - 0.30, np.abs(y - 2.26) - 0.09), np.abs(n - 1.055) - 0.016), VERDE, 0.004)
    P.mas(np.maximum(np.maximum(texto(t, y, 'TICKETS', 0, 2.26, 0.105), np.abs(n - 1.068) - 0.018), 0.6 - n), ORO, 0.002)
    for yy, r, h in ((2.44, 1.17, 0.045), (2.53, 1.08, 0.05), (2.62, 0.90, 0.05), (2.71, 0.66, 0.05)):
        P.mas(smax(n - r, np.abs(y - yy) - h, 0.02), BRONCE if yy < 2.5 else ROBLE, 0.006)
    P.mas(np.maximum(np.abs(at % 0.12 - 0.06) - 0.032, np.maximum(np.abs(n - 1.12) - 0.05, np.abs(y - 2.395) - 0.025)), BRONCE, 0.004)
    # dentro: suelo, mesa con máquina de billetes y rollos
    P.mas(np.maximum(n - 0.96, np.abs(y - 0.03) - 0.03), ROBLE2)
    return P


def torno(p):
    """mueble de la barrera de billetes: 0.32 de ancho, 1.02 de alto, 1.5 de fondo"""
    x, y, z = p
    P = Pieza(x.shape)
    c = smax(cajar(p, (0, 0.52, 0), (0.16, 0.50, 0.75), 0.05), np.hypot(np.maximum(y - 0.78, 0), np.maximum(np.abs(z) - 0.55, 0)) - 0.24, 0.02)
    P.mas(c, METAL)
    P.mas(cajar(p, (0, 0.05, 0), (0.175, 0.05, 0.765), 0.02), NEGRO, 0.006)
    P.mas(np.maximum(np.abs(np.abs(x) - 0.162) - 0.008, np.maximum(np.abs(z) - 0.62, np.abs(y - 0.45) - 0.27)), HORM, 0.004)
    for zz in (-0.40, 0.0, 0.40):
        P.mas(np.maximum(np.abs(np.abs(x) - 0.17) - 0.008, np.maximum(np.abs(z - zz) - 0.016, np.abs(y - 0.45) - 0.27)), METAL, 0.004)
    # tapa negra con lector amarillo, ranura y flecha verde (en los dos extremos)
    q = (np.abs(x), y, np.abs(z))
    P.mas(cajar(p, (0, 0.995, 0), (0.125, 0.03, 0.56), 0.02), NEGRO, 0.006)
    P.mas(np.maximum(np.hypot(x, np.abs(z) - 0.42) - 0.095, np.abs(y - 1.03) - 0.018), AMAR, 0.006)
    P.mas(np.maximum(np.abs(np.hypot(x, np.abs(z) - 0.42) - 0.052) - 0.010, np.abs(y - 1.044) - 0.012), AZUL, 0.003)
    P.mas(cajar(q, (0, 1.025, 0.18), (0.055, 0.012, 0.022), 0.006), METAL, 0.004)
    f = np.abs(z) - 0.75
    P.mas(np.maximum(np.maximum(np.abs(x) - 0.115, np.abs(y - 0.62) - 0.115), np.abs(f) - 0.020), NEGRO, 0.006)
    fl = np.minimum(segm2(x, y, (0, 0.545), (0, 0.69)), np.minimum(segm2(x, y, (0, 0.70), (-0.055, 0.635)), segm2(x, y, (0, 0.70), (0.055, 0.635)))) - 0.018
    P.mas(np.maximum(fl, np.abs(f - 0.02) - 0.012), VERDECL, 0.003)
    return P


def pala(p):
    """hoja de la barrera, roja y acolchada: sale hacia +x"""
    x, y, z = p
    P = Pieza(x.shape)
    q = rect(x, y, 0.16, 0.62, 0.34, 0.62, 0.12)
    P.mas(smax(q, np.abs(z) - 0.030, 0.025), ROJO)
    P.mas(smax(np.abs(q + 0.04) - 0.016, np.abs(z) - 0.038, 0.01), GRANATE, 0.006)
    return P


def maquina(p):
    """máquina de billetes: 1.1 de ancho, 2.05 de alto, 0.5 de fondo"""
    x, y, z = p
    P = Pieza(x.shape)
    P.mas(cajar(p, (0, 1.02, -0.05), (0.55, 1.02, 0.25), 0.04), METAL)
    P.mas(cajar(p, (0, 0.06, -0.04), (0.575, 0.06, 0.27), 0.02), NEGRO, 0.006)
    P.mas(cajar(p, (0, 1.86, 0.0), (0.565, 0.17, 0.25), 0.03), AZUL, 0.006)
    f = z - 0.25
    P.mas(np.maximum(texto(x, y, 'TICKETS', 0, 1.86, 0.17), np.abs(f) - 0.018), BLANCO, 0.003)
    P.mas(np.maximum(rect(x, y, 0, 0.98, 0.98, 1.36, 0.03), np.abs(f + 0.045) - 0.018), HORM, 0.004)
    q = rect(x, y, -0.13, 1.32, 0.56, 0.42, 0.03)  # pantalla
    P.mas(np.maximum(np.abs(q - 0.02) - 0.028, np.abs(f + 0.02) - 0.03), NEGRO, 0.006)
    P.mas(np.maximum(q, np.abs(f + 0.035) - 0.014), VIDRIO, 0.002)
    P.mas(np.maximum(np.maximum(np.abs(y - 1.42) - 0.035, q + 0.05), np.abs(f + 0.025) - 0.010), AMAR, 0.002)
    for k in range(3):
        P.mas(np.maximum(rect(x, y, -0.32 + 0.19 * k, 1.24, 0.14, 0.13, 0.02), np.abs(f + 0.025) - 0.011), (CELESTE, VERDECL, ROJO)[k], 0.002)
    for i in range(4):  # botones
        for j in range(3):
            m = (AMAR, CELESTE, BLANCO, VERDECL)[(i + 2 * j) % 4]
            P.mas(cajar((x - 0.27 - 0.085 * j, y - 1.46 + 0.10 * i, f + 0.02), (0, 0, 0), (0.031, 0.036, 0.028), 0.012), m, 0.003)
    P.mas(np.maximum(rect(x, y, 0.30, 0.92, 0.26, 0.20, 0.02), np.abs(f + 0.02) - 0.022), NEGRO, 0.004)  # monedas
    P.mas(np.maximum(rect(x, y, 0.30, 0.94, 0.12, 0.022, 0.01), np.abs(f) - 0.012), METAL, 0.002)
    P.mas(np.maximum(rect(x, y, -0.18, 0.92, 0.46, 0.13, 0.02), np.abs(f + 0.02) - 0.022), ROJO, 0.004)
    P.mas(np.maximum(rect(x, y, -0.18, 0.92, 0.34, 0.03, 0.01), np.abs(f) - 0.012), NEGRO, 0.002)
    P.mas(cajar((x + 0.18, y - 0.90, f), (0, 0, 0.05), (0.05, 0.006, 0.07), 0.003), CREMA3, 0.002)  # un billete asomando
    q = rect(x, y, 0, 0.55, 0.62, 0.26, 0.05)  # cajetín
    P.mas(np.maximum(np.abs(q) - 0.024, np.abs(f) - 0.045), METAL, 0.006)
    P.menos(np.maximum(q, np.abs(f + 0.02) - 0.06), 0.006, NEGRO)
    P.mas(np.maximum(np.abs(np.abs(x) - 0.565) - 0.014, np.maximum(np.abs(y - 0.95) - 0.72, np.abs(z) - 0.16)), ROJO, 0.004)
    return P


def altavoz(p):
    """altavoz de bocina de megafonía, mirando a +z, con su garganta, motor y soporte"""
    x, y, z = p
    P = Pieza(x.shape)
    ro = np.hypot(x, y)
    s = z
    boca = perfil(s, [-0.02, 0.12, 0.24, 0.34, 0.40], [0.055, 0.085, 0.15, 0.25, 0.335])
    P.mas(np.maximum(np.abs(ro - boca) - 0.014, np.abs(s - 0.19) - 0.21) * 0.8, HORM, 0.004)
    P.mas(np.hypot(ro - 0.335, s - 0.40) - 0.026, METAL, 0.012)
    for r in (0.24, 0.29):
        P.mas(np.hypot(ro - r, s - np.interp(r, [0.15, 0.25, 0.335], [0.24, 0.34, 0.40]) - 0.012) - 0.009, METAL, 0.004)
    P.mas(np.maximum(ro - 0.10, np.abs(s - 0.10) - 0.004), NEGRO)
    bala = elip(p, (0, 0, 0.18), (0.075, 0.075, 0.13))  # el cono de dentro
    P.mas(bala, METAL, 0.01)
    P.mas(np.maximum(ro - 0.115 + 0.008 * np.abs(np.sin(np.arctan2(y, x) * 9)), np.abs(s + 0.11) - 0.11), METAL, 0.02)
    P.mas(np.maximum(ro - 0.085, np.abs(s + 0.235) - 0.03), NEGRO, 0.01)
    # horquilla y placa de la pared
    ax = np.abs(x)
    P.mas(tira((ax, y, z), [(0.135, 0, 0.0), (0.135, -0.05, -0.12), (0.10, -0.12, -0.24), (0, -0.14, -0.30)], [0.024, 0.024, 0.024, 0.03]), VERDE, 0.01)
    P.mas(esf((ax, y, z), (0.14, 0, 0.0), 0.034), BRONCE, 0.004)
    P.mas(cap(p, (0, -0.14, -0.30), (0, -0.14, -0.44), 0.035), VERDE, 0.01)
    P.mas(cajar(p, (0, -0.14, -0.46), (0.10, 0.12, 0.022), 0.02), VERDE, 0.006)
    return P


def relojest(p):
    """reloj de estación de bronce, dos caras; cuelga de y = 0.62"""
    x, y, z = p
    P = Pieza(x.shape)
    ro, a = np.hypot(x, y), np.arctan2(x, y)
    az = np.abs(z)
    P.mas(smax(ro - 0.36, az - 0.10, 0.03), VERDE)
    P.mas(np.hypot(ro - 0.345, az - 0.10) - 0.030, BRONCE, 0.008)
    P.mas(np.maximum(ro - 0.315, np.abs(az - 0.10) - 0.012), BLANCO)
    for k in range(12):
        b = k * np.pi / 6
        u, v = x * np.cos(b) - y * np.sin(b), x * np.sin(b) + y * np.cos(b)
        P.mas(np.maximum(rect(u, v, 0, 0.255, 0.028 if k % 3 else 0.045, 0.075), np.abs(az - 0.114) - 0.008), NEGRO, 0.001)
    for b, l, w in ((0.62, 0.15, 0.030), (-0.9, 0.225, 0.022)):
        P.mas(np.maximum(segm2(x, y, (-0.03 * np.sin(b), -0.03 * np.cos(b)), (l * np.sin(b), l * np.cos(b))) - w * 0.62, np.abs(az - 0.128) - 0.008), NEGRO, 0.001)
    P.mas(np.maximum(ro - 0.03, az - 0.145), ORO, 0.004)
    P.mas(cap(p, (0, 0.36, 0), (0, 0.62, 0), 0.030), VERDE, 0.02)
    P.mas(elip(p, (0, 0.40, 0), (0.10, 0.05, 0.08)), BRONCE, 0.01)
    P.mas(np.maximum(np.hypot(x, z) - 0.11, np.abs(y - 0.61) - 0.018), BRONCE, 0.01)
    P.mas(elip(p, (0, -0.40, 0), (0.05, 0.07, 0.05)), BRONCE, 0.012)
    return P


def tambor(p):
    """pilar de azulejos con remates de bronce: radio 0.55, alto 3 (baja y sube en la escena de las cifras)"""
    x, y, z = p
    P = Pieza(x.shape)
    ro, th = np.hypot(x, z), np.arctan2(x, z)
    R = Relieve(x.shape, CREMA)
    u = th / (2 * np.pi) * 3.6
    azulejo(R, u, y, 0.0 * x - 1)
    for a in (0.15, 0.9, 1.65, 2.4):
        azulejo(R, u, y, np.abs(y - a - 0.075) - 0.075, tonos=(VERDE, VERDE2, VERDE), base=0.004)
    P.d = np.maximum((ro - 0.535 - R.h) * 0.8, np.abs(y - 1.46) - 1.46).astype(F)
    P.m = R.m
    for yy, r in ((0.05, 0.60), (2.90, 0.60)):
        P.mas(smax(ro - r, np.abs(y - yy) - 0.06, 0.02), BRONCE, 0.006)
    P.mas(np.hypot(ro - 0.56, y - 2.80) - 0.035, BRONCE, 0.01)
    P.mas(np.maximum(ro - 0.57, np.abs(y - 2.965) - 0.018), GRANATE, 0.004)
    return P


def _medalla(p, dibujo):
    """medallón esmaltado con un dibujo en relieve (radio 0.42)"""
    x, y, z = p
    R = Relieve(x.shape, BLANCO)
    r = np.hypot(x, y)
    R.capa(r - 0.42, 0.045, ROJO, 0.03)
    R.capa(r - 0.335, 0.055, BLANCO, 0.012)
    R.linea(r - 0.40, 0.018, 0.075, BRONCE)
    dibujo(R, x, y)
    return talla(R, z, r - 0.42)


def medbolso(p):
    def d(R, x, y):  # un bolso con una mano negra que lo agarra
        c = poli2(x, y, [(-0.19, -0.19), (0.19, -0.19), (0.155, 0.055), (-0.155, 0.055)]) - 0.03
        R.linea(np.hypot(x, (y - 0.06) * 0.85) - 0.115, 0.020, 0.075, GRANATE)
        R.capa(c, 0.09, NARANJA, 0.03)
        R.capa(np.maximum(c + 0.004, 0.0 - y + 0.0) * 1.0, 0.10, GRANATE, 0.02)
        R.capa(rect(x, y, 0, -0.005, 0.07, 0.07, 0.02), 0.12, ORO, 0.02)
    return _medalla(p, d)


def medpuno(p):
    def d(R, x, y):  # un puño cerrado, de frente, con rayas de golpe
        R.capa(rect(x, y, 0.0, -0.205, 0.21, 0.12, 0.03), 0.07, AZUL, 0.02)
        R.capa(rect(x, y, 0.0, -0.145, 0.235, 0.045, 0.015), 0.085, BLANCO, 0.012)
        R.capa(rect(x, y, 0.0, -0.02, 0.33, 0.235, 0.085), 0.08, QUESO, 0.04)
        for k in range(4):
            R.capa(rect(x, y, -0.123 + 0.082 * k, 0.035, 0.079, 0.15, 0.038), 0.115, QUESO, 0.034)
        R.capa(segm2(x, y, (-0.150, -0.065), (0.055, -0.052)) - 0.042, 0.145, QUESO, 0.036)
        for a in (-1.25, -0.75, -0.25, 0.25, 0.75, 1.25):
            u, v = np.sin(a), np.cos(a)
            R.capa(segm2(x, y, (0.215 * u, 0.0 + 0.19 * v), (0.285 * u, 0.0 + 0.275 * v)) - 0.015, 0.08, ROJO, 0.012)
    return _medalla(p, d)


def medspray(p):
    def d(R, x, y):  # un bote de pintura que rocía una nube
        c, s = np.cos(0.24), np.sin(0.24)
        u, v = (x + 0.105) * c - (y + 0.035) * s, (x + 0.105) * s + (y + 0.035) * c
        for dx, dy, r in ((0.10, 0.165, 0.030), (0.155, 0.185, 0.045), (0.215, 0.20, 0.055), (0.20, 0.115, 0.050), (0.255, 0.145, 0.045), (0.15, 0.12, 0.030)):
            R.capa(np.hypot(x - dx, y - dy) - r, 0.075, MORADO, 0.03)
        for dx, dy, r in ((0.24, 0.02, 0.018), (0.28, 0.06, 0.014), (0.19, 0.03, 0.014), (0.12, 0.05, 0.012)):
            R.capa(np.hypot(x - dx, y - dy) - r, 0.07, MORADO, 0.012)
        R.capa(rect(u, v, 0, -0.075, 0.205, 0.31, 0.03), 0.105, MORADO, 0.035)
        R.capa(rect(u, v, 0, -0.085, 0.205, 0.13), 0.112, AMAR, 0.02)
        R.capa(np.maximum(np.hypot(u, v + 0.085) - 0.045, 0 * u - 1), 0.122, ROJO, 0.015)
        R.capa(rect(u, v, 0, 0.105, 0.15, 0.055, 0.022), 0.095, METAL, 0.02)
        R.capa(rect(u, v, 0, 0.158, 0.075, 0.07, 0.018), 0.11, BLANCO, 0.018)
    return _medalla(p, d)


FIG = {f.__name__: f for f in (dovela, andenlosa, vagon, vagonab, puertatren, interior, frontal, rondelu, rondelelm, rondelnext, bancotubo, lampara, marco, papelera,
                               murohall, ventanal, suelohall, caseta, torno, pala, maquina, altavoz, relojest, tambor, medbolso, medpuno, medspray)}
# caja, celda relativa y triángulos. 'esc' = escala de los detalles pintados
PARTES = {
    'dovela': {'esc': 1.4, 'cajas': [((0, 0, -0.03), (TUN_L, TUN_M, 0.12), 3.0, 60000)]},
    'andenlosa': {'esc': 1.2, 'cajas': [((0, 0, -0.03), (3.6, 2.4, 0.05), 2.0, 40000)]},
    'vagon': {'esc': 1.4, 'cajas': [((0, 0, -0.03), (VAG_M, VAG_H, 0.12), 2.0, 60000)]},
    'vagonab': {'esc': 1.4, 'cajas': [((0, 0, -0.03), (VAG_M, VAG_H, 0.12), 2.0, 60000)]},
    'puertatren': {'esc': 1.2, 'cajas': [((-0.42, -0.02, -0.03), (0.42, 2.46, 0.08), 1.5, 12000)]},
    'interior': {'esc': 1.6, 'cajas': [((0, 0, -0.03), (3.6, 2.5, 0.5), 2.0, 40000)]},
    'frontal': {'esc': 1.6, 'cajas': [((-1.32, -0.02, -0.27), (1.32, 2.78, 0.5), 1.8, 45000)]},
    'rondelu': {'esc': 1.2, 'cajas': [((-0.95, -0.73, -0.03), (0.95, 0.73, 0.12), 1.5, 14000)]},
    'rondelelm': {'esc': 1.2, 'cajas': [((-0.95, -0.73, -0.03), (0.95, 0.73, 0.12), 1.5, 14000)]},
    'rondelnext': {'esc': 1.2, 'cajas': [((-0.95, -0.73, -0.03), (0.95, 0.73, 0.12), 1.5, 14000)]},
    'bancotubo': {'esc': 1.3, 'cajas': [((-1.06, -0.03, -0.42), (1.06, 1.06, 0.38), 1.3, 26000)]},
    'lampara': {'esc': 0.9, 'cajas': [((-0.2, -0.74, -0.2), (0.2, 0.02, 0.2), 0.8, 9000)]},
    'marco': {'esc': 1.1, 'cajas': [((-0.64, -0.89, -0.04), (0.64, 0.89, 0.12), 1.2, 12000)]},
    'papelera': {'esc': 1.1, 'cajas': [((-0.34, -0.02, -0.34), (0.34, 0.98, 0.34), 1.0, 14000)]},
    'murohall': {'esc': 1.4, 'cajas': [((0, 0, -0.03), (2.4, 4.2, 0.14), 2.0, 60000)]},
    'ventanal': {'esc': 1.4, 'cajas': [((0, 0, -0.03), (2.4, 4.2, 0.14), 2.0, 60000)]},
    'suelohall': {'esc': 1.4, 'cajas': [((0, 0, -0.03), (2.4, 2.4, 0.05), 2.0, 60000)]},
    'caseta': {'esc': 1.7, 'cajas': [((-1.3, -0.02, -1.3), (1.3, 2.8, 1.3), 1.9, 80000)]},
    'torno': {'esc': 1.3, 'cajas': [((-0.21, -0.02, -0.82), (0.21, 1.1, 0.82), 1.2, 18000)]},
    'pala': {'esc': 1.0, 'cajas': [((-0.05, 0.26, -0.06), (0.36, 0.98, 0.06), 1.0, 3000)]},
    'maquina': {'esc': 1.4, 'cajas': [((-0.62, -0.02, -0.34), (0.62, 2.08, 0.36), 1.3, 40000)]},
    'altavoz': {'esc': 1.0, 'cajas': [((-0.38, -0.38, -0.5), (0.38, 0.38, 0.45), 1.0, 22000)]},
    'relojest': {'esc': 1.0, 'cajas': [((-0.4, -0.5, -0.17), (0.4, 0.66, 0.17), 1.0, 20000)]},
    'tambor': {'esc': 1.4, 'cajas': [((-0.64, -0.02, -0.64), (0.64, 3.0, 0.64), 1.7, 26000)]},
    'medbolso': {'esc': 0.9, 'cajas': [((-0.44, -0.44, -0.03), (0.44, 0.44, 0.15), 1.0, 12000)]},
    'medpuno': {'esc': 0.9, 'cajas': [((-0.44, -0.44, -0.03), (0.44, 0.44, 0.15), 1.0, 12000)]},
    'medspray': {'esc': 0.9, 'cajas': [((-0.44, -0.44, -0.03), (0.44, 0.44, 0.15), 1.0, 12000)]},
}
# puntos por metro de las que llevan el color y el relieve en imagen
TEXTURA = {'frontal': 420, 'rondelu': 620, 'rondelelm': 620, 'rondelnext': 620, 'bancotubo': 420, 'lampara': 420, 'marco': 380, 'papelera': 420, 'caseta': 420, 'torno': 480, 'pala': 420, 'maquina': 560, 'altavoz': 640, 'relojest': 620,
           'tambor': 300, 'medbolso': 700, 'medpuno': 700, 'medspray': 700, 'puertatren': 420}
# tallas planas: caja y tamaño del punto
PLANAS = {
    'dovela': (((0, 0, -0.03), (TUN_L, TUN_M, 0.12)), 0.0025),
    'andenlosa': (((0, 0, -0.03), (3.6, 2.4, 0.05)), 0.002),
    'vagon': (((0, 0, -0.03), (VAG_M, VAG_H, 0.12)), 0.0022),
    'vagonab': (((0, 0, -0.03), (VAG_M, VAG_H, 0.12)), 0.0022),
    'interior': (((0, 0, -0.03), (3.6, 2.5, 0.5)), 0.0025),
    'murohall': (((0, 0, -0.03), (2.4, 4.2, 0.14)), 0.002),
    'ventanal': (((0, 0, -0.03), (2.4, 4.2, 0.14)), 0.002),
    'suelohall': (((0, 0, -0.03), (2.4, 2.4, 0.05)), 0.0018),
}
