# Esculturas del vídeo de la roca de Treen (Cornualles, 1824): la roca que se mueve con un dedo y nadie puede tirar, la
# plataforma de granito donde se apoya, el farallón del fondo, la grúa de troncos, el cabrestante, las casas de piedra, el
# puesto de recuerdos y el cartel. Las usa esculpir.py.
import numpy as np

from barro import F, Pieza, cajar, cap, elip, esf, motas, perfil, poli2, segm2, smax, smin, ss, tira  # noqa: F401
from figuras_selva import en_caja, ruido3
from figuras_silla import COLOR as _CS
from figuras_silla import CUERO, HIERRO, LATON, NOGAL, NOGAL2
from figuras_tubo import (AMAR, AZUL, BLANCO, CREMA, CREMA2, CREMA3, HOJA, JUNTA, LUZ, NARANJA, NEGRO, NOCHE, ORO, PIZARRA, ROBLE, ROBLE2, ROJO, ROSA, VERDE,  # noqa: F401
                          VERDECL, VIDRIO, YESO, azar, losetas, rect, repetible, talla, texto)
from figuras_wei import Relieve

(GRAN, GRAN2, GRAN3, MICA, FELD, LIQN, LIQV, HIERBA, HIERBA2, ARMER, SOGA, SOGA2, MADM, MADM2, CAL, CAL2, GRIETA, TURQ, ESPU, TIERRA, TIERRA2, ARENA) = range(60, 82)
COLOR = {
    **_CS,
    GRAN: ('#3e3a48', '#86808c', '#c4bcbc', '#f6ecdc'), GRAN2: ('#383444', '#767080', '#aea6aa', '#e6dccf'), GRAN3: ('#4a3c44', '#987f80', '#d6bcae', '#fce8d2'),
    MICA: ('#1e1c28', '#3c3848', '#5e5868', '#9890a0'), FELD: ('#8c7c7c', '#ccbcb0', '#f8ecd8', '#ffffff'), LIQN: ('#7c3a08', '#cc7c14', '#fcb42c', '#ffe88c'),
    LIQV: ('#4c5a30', '#8ca05c', '#c8d88c', '#f4fac8'), HIERBA: ('#143c1c', '#2e7430', '#62b040', '#c4ec70'), HIERBA2: ('#1c4a1c', '#4c8c2c', '#94c840', '#e8f890'),
    ARMER: ('#7c1c50', '#cc4488', '#fc84b8', '#ffd4e8'), SOGA: ('#4c3014', '#a07434', '#dcb466', '#fff0b8'), SOGA2: ('#40280f', '#8c6228', '#c89c50', '#f4dc9c'),
    MADM: ('#24140e', '#5c3a22', '#986840', '#dcaa74'), MADM2: ('#20120c', '#4e301c', '#805432', '#c4905c'), CAL: ('#7c7884', '#c4bebe', '#f6f0e2', '#ffffff'),
    CAL2: ('#747080', '#b4aeb2', '#e6dfd4', '#fdf8ee'), GRIETA: ('#16121c', '#2c2634', '#484050', '#7a7080'), TURQ: ('#084c5c', '#128ca0', '#34ccd0', '#c0fcf0'),
    ESPU: ('#7cb8c4', '#b4e4e4', '#ecfcf8', '#ffffff'),
    TIERRA: ('#5c3a28', '#a87850', '#d8a874', '#f8d8a4'), TIERRA2: ('#4c2e22', '#8c603e', '#bc8a5c', '#e4bc8c'), ARENA: ('#7c5a3c', '#c89c68', '#f0cc94', '#fff0c8'),
}
ARRIBA = {'roque': 0.16, 'plataforma': 0.20, 'farallon': 0.16}
VETEADO = {'roque': 0.07, 'plataforma': 0.07, 'farallon': 0.06}
BARNIZ = {}


# ---------------------------------------------------------------- granito
def _granito(P, p, k=46.0, s=0.0, liq=0.5, sube=None):
    """el granito pintado: motas de mica y feldespato, manchas grandes de otro tono y líquenes naranjas y verdes arriba"""
    x, y, z = p
    es = (P.m == GRAN) | (P.m == GRAN2)
    g = ruido3(p, 1.9, s)
    P.m = np.where(es & (g > 0.42), GRAN3, np.where(es & (g < -0.48), GRAN2, P.m)).astype(np.int8)
    a = np.sin(x * k + 2.2 * np.sin(z * k * 0.61 + s)) * np.sin(y * k * 1.07 + 1.9 * np.sin(x * k * 0.53)) * np.sin(z * k * 0.93 + 1.7 * np.sin(y * k * 0.71 + s))
    b = np.sin(x * k * 0.71 + 1.3 + 2.0 * np.sin(y * k * 0.47)) * np.sin(y * k * 0.83 + 0.4 + 1.8 * np.sin(z * k * 0.59 + s)) * np.sin(z * k * 0.67 + 2.1)
    P.m = np.where(es & (a > 0.66), MICA, np.where(es & (b > 0.62), FELD, P.m)).astype(np.int8)
    if liq > 0:
        h = 0.0 if sube is None else sube
        n = ruido3((x + 4.0, y * 1.2, z - 2.0), 3.1, s + 2.0) + 0.30 * ruido3(p, 11.0, s) + h
        P.m = np.where(es & (n > 1.02 - liq * 0.55), LIQN, P.m).astype(np.int8)
        n = ruido3((x - 7.0, y * 1.1, z + 5.0), 2.6, s + 4.0) + 0.34 * ruido3(p, 9.0, s + 1) + h
        P.m = np.where(es & (n > 1.00 - liq * 0.55), LIQV, P.m).astype(np.int8)


def _bloque(p, c, b, r, s=0.0, panza=0.10):
    """bloque de granito gastado por el viento: caja muy redonda, algo abombada y torcida"""
    x, y, z = p[0] - c[0], p[1] - c[1], p[2] - c[2]
    x = x + 0.05 * np.sin(y * 2.3 + s) + 0.04 * np.sin(z * 1.9 + s * 2)
    z = z + 0.05 * np.sin(x * 1.7 + s * 3)
    f = 1 + panza * (1 - np.minimum((y / b[1]) ** 2, 1.6))  # con tope: lejos del bloque se hacía cero y salían números infinitos
    return cajar((x / f, y, z / f), (0, 0, 0), b, r) * 0.92


def _caras(d, p, c, L, k=0.10):
    """le quita esquinas con planos: aristas anchas de piedra partida"""
    x, y, z = p[0] - c[0], p[1] - c[1], p[2] - c[2]
    for n, q in L:
        v = np.array(n, float) / np.linalg.norm(n)
        d = smax(d, x * v[0] + y * v[1] + z * v[2] - q, k)
    return d


def roque(p):
    """la roca que se mueve: tres lajas de granito casi fundidas, con la panza redonda, que solo toca en un punto (0, 0, 0)"""
    x, y, z = p
    P = Pieza(x.shape)
    q = (x + 0.09 * np.sin(y * 1.8 + 0.6), y, z + 0.07 * np.sin(x * 1.5 + 1.0))
    d = _bloque(q, (0.12, 0.74, 0.0), (1.62, 0.70, 1.28), 0.50, 0.3)
    d = smin(d, _bloque(q, (-0.06, 1.72, 0.04), (2.10, 0.58, 1.62), 0.42, 1.7, 0.06), 0.07)
    d = smin(d, _bloque(q, (0.20, 2.62, -0.05), (1.72, 0.50, 1.36), 0.40, 3.1, 0.08), 0.07)
    d = _caras(d, p, (0, 1.6, 0), [((-0.9, 0.75, 0.35), 1.98), ((0.95, 0.55, 0.45), 2.02), ((0.35, 0.35, 0.95), 1.70), ((-0.75, -0.25, 0.75), 2.02), ((0.9, -0.35, 0.4), 2.02), ((-0.5, 0.5, -0.9), 1.78)], 0.12)
    # por debajo, redonda como un huevo: se balancea sobre la punta
    d = smax(d, (0.24 * (x / 1.35) ** 2 + 0.30 * (z / 1.1) ** 2 - y) * 0.86, 0.16)
    # grieta en zigzag y golpes de tormenta
    g = np.abs(x - 0.72 - 0.16 * np.abs(((y * 1.55) % 1) * 2 - 1) - 0.06 * np.sin(y * 5)) + 0.05 * ss(2.2, 2.6, y) + 0.05 * ss(1.35, 0.9, y)
    d = d + 0.055 * ss(0.050, 0.0, g) * (z > 0)
    d = d + 0.022 * ruido3(p, 3.7) + 0.010 * ruido3(p, 9.5, 1.0)
    P.mas(d, GRAN)
    P.m = np.where((g < 0.030) & (z > 0) & (y > 1.0) & (y < 2.4), GRIETA, P.m).astype(np.int8)
    P.m = np.where(((np.abs(y - 1.24 - 0.02 * np.sin(x * 6)) < 0.030) | (np.abs(y - 2.22 - 0.02 * np.sin(x * 5 + 1)) < 0.028)) & (P.m == GRAN), GRIETA, P.m).astype(np.int8)
    _granito(P, p, 44.0, 0.4, 0.62, 0.50 * ss(0.6, 3.0, y) - 0.25)
    return P


# ---------------------------------------------------------------- la plataforma
_LOSAS = [(-3.30, 0.10, 1.36, 2.46, 0.05, 0.3), (-0.55, -0.02, 1.42, 2.72, -0.03, 1.9), (2.50, 0.10, 1.52, 2.50, 0.06, 4.1)]  # centro x, z, medio lado x, z, giro y semilla
# por debajo, bloques de alturas distintas como los apila la naturaleza: x, y, z, medio x, y, z, giro
_PENAS = [
    (-3.35, -1.86, 0.42, 1.44, 0.80, 2.52, -0.06), (-0.95, -1.50, 0.10, 1.10, 0.46, 2.62, 0.05), (1.16, -2.02, 0.44, 1.12, 0.96, 2.50, -0.05), (3.22, -1.42, 0.22, 1.16, 0.38, 2.64, 0.07),
    (-3.60, -3.10, 0.24, 1.36, 0.50, 2.90, 0.08), (-1.10, -2.92, 0.62, 1.24, 1.02, 2.54, -0.05), (1.10, -3.44, 0.22, 1.18, 0.52, 2.90, 0.06), (3.20, -2.48, 0.54, 1.20, 0.74, 2.60, -0.08),
    (-3.45, -4.62, 0.66, 1.62, 1.08, 2.80, -0.07), (-0.80, -4.80, 0.50, 1.32, 0.94, 3.10, 0.05), (1.45, -4.92, 0.86, 1.36, 1.02, 2.80, -0.06), (3.45, -4.30, 0.44, 1.18, 1.14, 2.90, 0.09),
    (4.70, -2.05, 1.30, 0.86, 0.72, 0.98, 0.5), (-4.95, -2.55, 1.10, 0.74, 0.62, 0.92, -0.4), (4.75, -4.60, 1.60, 1.04, 0.96, 1.20, 0.3), (-4.95, -4.70, 1.70, 0.96, 0.86, 1.10, -0.5),
]


def _girado(p, cx, cz, a):
    """el punto visto desde un bloque puesto en (cx, cz) y girado `a`"""
    u, w = p[0] - cx, p[2] - cz
    return u * np.cos(a) - w * np.sin(a) + cx, p[1], u * np.sin(a) + w * np.cos(a) + cz


def _verde_risco():
    r = np.random.default_rng(12)
    M, A = [], []
    for xx in (-1.98, 0.92):  # hierba en las juntas de las losas
        for zz in np.linspace(-2.3, 2.5, 15):
            M.append((xx + r.uniform(-0.05, 0.05), 0.015 + r.uniform(-0.01, 0.02), zz + r.uniform(-0.1, 0.1), r.uniform(0.045, 0.085)))
    for k in range(34):  # cojines de armeria en el borde de delante y en las repisas
        i = r.integers(0, 3)
        xx = r.uniform(-4.4, 3.9)
        y0 = (0.0, -1.06, -1.08)[i]
        M.append((xx, y0 - 0.02, 2.46 + 0.12 * i + r.uniform(-0.08, 0.12), r.uniform(0.10, 0.19)))
        for j in range(r.integers(3, 7)):
            A.append((xx + r.uniform(-0.16, 0.16), y0 + r.uniform(0.10, 0.24), 2.50 + 0.12 * i + r.uniform(-0.10, 0.16), r.uniform(0.032, 0.048)))
    return np.array(M, F), np.array(A, F)


_MATAS_R, _FLORES_R = _verde_risco()


def plataforma(p):
    """la peña de arriba, plana y con juntas: aquí se apoya la roca y se sube la gente. Lo de arriba queda en y = 0"""
    x, y, z = p
    P = Pieza(x.shape)
    for cx, cz, bx, bz, g, s in _LOSAS:
        P.mas(_bloque(_girado(p, cx, cz, g), (cx, -0.54, cz), (bx, 0.54, bz), 0.20, s, 0.03), GRAN, 0.02)
    for i, (cx, cy, cz, bx, by, bz, g) in enumerate(_PENAS):
        P.mas(_bloque(_girado(p, cx, cz, g), (cx, cy, cz), (bx, by + 0.03, bz), 0.24 + 0.05 * (i % 3), i * 2.3, 0.05), GRAN if i % 3 else GRAN2, 0.03)
    liso = ss(-0.30, -0.10, y)  # arriba, casi liso: que los pies no floten
    P.d = (P.d + (0.030 * ruido3(p, 2.6) + 0.012 * ruido3(p, 8.0, 1.0)) * (1 - 0.86 * liso)).astype(F)
    # la cazoleta donde encaja la roca
    P.menos(elip(p, (0.0, 0.10, 0.0), (0.42, 0.13, 0.36)), 0.05, GRAN2)
    _granito(P, p, 44.0, 2.4, 0.55, 0.10 * ss(-3.0, 0.0, y))
    P.m = np.where((np.abs(P.d) < 0.05) & (P.d > -0.02) & (ruido3(p, 5.2, 3.0) > 0.92) & (y > -0.08), HIERBA2, P.m).astype(np.int8)
    ma = motas(p, _MATAS_R[:, :3], _MATAS_R[:, 3], 0.04, 4, 1.0) + 0.018 * np.sin(x * 34) * np.sin(z * 31) * np.sin(y * 40)
    P.mas(ma, HIERBA, 0.01)
    P.m = np.where((P.m == HIERBA) & (np.sin(x * 23 + 2 * np.sin(z * 17)) > 0.3), HIERBA2, P.m).astype(np.int8)
    P.mas(motas(p, _FLORES_R[:, :3], _FLORES_R[:, 3], 0.008, 2, 1.0), ARMER, 0.004)
    return P


# ---------------------------------------------------------------- el farallón del fondo: torres de granito que salen del mar
def _torres():
    r = np.random.default_rng(5)
    L = []
    for cx, cz, h, w in ((-4.6, 0.3, 3.6, 1.7), (-2.4, -0.4, 6.4, 1.9), (0.1, 0.2, 8.6, 2.2), (2.7, -0.2, 7.0, 2.0), (4.9, 0.4, 4.4, 1.8), (6.6, 0.2, 2.4, 1.5), (-6.4, 0.2, 2.0, 1.5)):
        y, k = -0.4, 1.0
        while y < h:
            a = r.uniform(0.62, 0.95)
            L.append((cx + r.uniform(-0.14, 0.14), y + a / 2, cz + r.uniform(-0.12, 0.12), w * k * r.uniform(0.46, 0.56), a / 2 + 0.05, w * k * r.uniform(0.42, 0.54), r.uniform(0, 6)))
            y += a
            k = max(0.38, 1.0 - 0.62 * (y / h) ** 1.5 + r.uniform(-0.05, 0.05))
    return L


_TORRES = _torres()


def farallon(p):
    x, y, z = p
    P = Pieza(x.shape)
    rep = np.zeros(x.shape, bool)  # las repisas: solo ahí agarra la hierba
    for i, (cx, cy, cz, bx, by, bz, s) in enumerate(_TORRES):
        d = _bloque(p, (cx, cy, cz), (bx, by, bz), 0.16, s, 0.06)
        P.mas(d, GRAN if i % 3 else GRAN2, 0.05)
        rep |= (y > cy + by - 0.09 - 0.05 * np.sin(x * 9 + s) * np.sin(z * 8)) & (np.abs(d) < 0.16)
    P.d = (P.d + 0.06 * ruido3(p, 1.7) + 0.02 * ruido3(p, 5.0, 1.0)).astype(F)
    _granito(P, p, 17.0, 1.0, 0.60, 0.0)
    n = ruido3(p, 0.9, 3.0)
    P.m = np.where((y < 0.55 + 0.12 * np.sin(x * 2.3) * np.sin(z * 2.9)), MICA, P.m).astype(np.int8)  # la marca de la marea
    P.m = np.where(rep & (n > -0.25) & (y > 1.0) & ((P.m == GRAN) | (P.m == GRAN2) | (P.m == GRAN3)), np.where(n > 0.25, HIERBA2, HIERBA), P.m).astype(np.int8)
    return P


# ---------------------------------------------------------------- lo verde del acantilado
_rt = np.random.default_rng(31)
_u = _rt.normal(size=(150, 3))
_u /= np.linalg.norm(_u, axis=1)[:, None]
_u[:, 1] = np.abs(_u[:, 1])
_TOJO = np.concatenate([_u * np.array([0.62, 0.46, 0.54]) * _rt.uniform(0.86, 1.04, (150, 1)) + np.array([0, 0.10, 0]), _rt.uniform(0.032, 0.056, (150, 1))], axis=1).astype(F)


def tojo(p):
    """mata de tojo: bola de pinchos verdes cuajada de flores amarillas; mide 1.3 x 0.65 m"""
    x, y, z = p
    P = Pieza(x.shape)
    d = smin(elip(p, (0, 0.10, 0), (0.60, 0.46, 0.52)), smin(elip(p, (-0.34, 0.04, 0.12), (0.34, 0.30, 0.32)), elip(p, (0.36, 0.05, -0.05), (0.36, 0.34, 0.36)), 0.08), 0.10)
    pin = np.sin(x * 47 + 2 * np.sin(z * 21)) * np.sin(y * 43 + 2 * np.sin(x * 19)) * np.sin(z * 45 + 2 * np.sin(y * 23))
    P.mas(d + 0.030 * pin + 0.030 * ruido3(p, 7.0), HIERBA)
    P.m = np.where(pin < -0.12, HIERBA2, P.m).astype(np.int8)
    P.mas(motas(p, _TOJO[:, :3], _TOJO[:, 3], 0.012, 3, 1.0), AMAR, 0.004)
    P.d = np.maximum(P.d, -y).astype(F)
    return P


@repetible(3.0)
def cespedr(p):
    """hierba corta del acantilado, con mechones, armerias rosas, margaritas y piedrecitas: 3 x 3 m, se repite por los dos lados"""
    x, y, z = p
    q = 2 * np.pi / 3
    R = Relieve(x.shape, HIERBA2)
    on = np.sin(x * q * 3 + 1.3 * np.sin(y * q * 2)) * np.sin(y * q * 3 + 1.1 * np.sin(x * q * 2 + 1))
    R.h = (0.030 + 0.020 * on).astype(F)
    R.m = np.where(on < -0.28, HIERBA, R.m).astype(np.int8)
    r = np.random.default_rng(8)

    def cerca(cx, cy):  # distancia con el dibujo cerrado sobre sí mismo
        dx, dy = np.abs(x - cx), np.abs(y - cy)
        return np.minimum(dx, 3 - dx), np.minimum(dy, 3 - dy)

    for k in range(120):  # mechones de tres briznas
        cx, cy, a, t = r.uniform(0, 3), r.uniform(0, 3), r.uniform(-0.5, 0.5), r.uniform(0.07, 0.12)
        for g in (-0.55, 0.0, 0.55):
            px, py = (x - cx + 1.5) % 3 - 1.5, (y - cy + 1.5) % 3 - 1.5
            u, w = px * np.cos(a + g) + py * np.sin(a + g), -px * np.sin(a + g) + py * np.cos(a + g)
            R.capa(np.maximum(np.abs(u) - 0.013 * (1 - w / t), np.maximum(-w, w - t)), 0.080, HIERBA if k % 3 else HIERBA2, 0.02)
    for k in range(26):  # armerias y margaritas
        cx, cy = r.uniform(0, 3), r.uniform(0, 3)
        dx, dy = cerca(cx, cy)
        rr = np.hypot(dx, dy)
        if k % 3:
            R.capa(rr - 0.036 - 0.006 * np.cos(7 * np.arctan2(y - cy, x - cx)), 0.105, ARMER, 0.03)
        else:
            R.capa(rr - 0.034 - 0.010 * np.cos(8 * np.arctan2(y - cy, x - cx)), 0.095, BLANCO, 0.02)
            R.capa(rr - 0.013, 0.110, AMAR, 0.014)
    for k in range(12):  # piedrecitas
        dx, dy = cerca(r.uniform(0, 3), r.uniform(0, 3))
        R.capa(np.hypot(dx, dy * 1.3) - r.uniform(0.028, 0.055), 0.090, GRAN if k % 2 else GRAN3, 0.05)
    return talla(R, z, 0.0 * x - 1)


# ---------------------------------------------------------------- la grúa de troncos y el cabrestante
def _soga(P, p, pts, r, m=SOGA, vueltas=9.0):
    """cuerda de cabos torcidos entre dos o más puntos"""
    x, y, z = p
    for a, b in zip(pts[:-1], pts[1:]):
        a, b = np.array(a, F), np.array(b, F)
        L = float(np.linalg.norm(b - a))
        t = (b - a) / L
        n = np.cross(t, (0.0, 1.0, 0.0) if abs(t[1]) < 0.9 else (1.0, 0.0, 0.0))
        n /= np.linalg.norm(n)
        c = np.cross(t, n)
        w = (x - a[0], y - a[1], z - a[2])
        s = w[0] * t[0] + w[1] * t[1] + w[2] * t[2]
        u, v = w[0] * n[0] + w[1] * n[1] + w[2] * n[2], w[0] * c[0] + w[1] * c[1] + w[2] * c[2]
        ro, th = np.hypot(u, v), np.arctan2(v, u)
        d = ro - r * (0.90 + 0.14 * np.abs(np.cos(1.5 * th - s * vueltas / r * 0.16)))
        P.mas(np.maximum(d * 0.8, np.abs(s - L / 2) - L / 2 - r * 0.4), m)


def _polea(P, p, c, k=1.0):
    """motón de madera con su roldana y su herraje"""
    x, y, z = (p[0] - c[0]) / k, (p[1] - c[1]) / k, (p[2] - c[2]) / k
    q = (x, y, z)
    P.mas(np.maximum(elip(q, (0, 0, 0), (0.17, 0.23, 0.30)), np.abs(z) - 0.115) * k, MADM, 0.01 * k)
    P.menos(np.maximum(np.abs(z) - 0.040, elip(q, (0, 0, 0), (0.30, 0.19, 0.30))) * k, 0.006, NOGAL2)
    P.mas(np.maximum(np.hypot(x, y) - 0.13 - 0.02 * ss(0.012, 0.03, np.abs(z)), np.abs(z) - 0.034) * k, LATON)
    P.mas(np.maximum(np.hypot(x, y) - 0.034, np.abs(z) - 0.135) * k, HIERRO)
    for s in (-1, 1):
        P.mas(cajar(q, (0, 0.03, s * 0.120), (0.030, 0.25, 0.012), 0.006) * k, HIERRO, 0.004)


def gruam(p):
    """dos troncos cruzados y atados arriba, con otro de puntal; del cruce cuelga el aparejo. Mide 7 m; el gancho queda en (0, 2.9, 0.62)"""
    x, y, z = p
    P = Pieza(x.shape)
    cr = (0.0, 6.45, 0.0)
    for s in (-1, 1):
        pts = [(s * 2.05, 0.0, 0.10), (s * 1.0, 3.3, 0.06), (0, 6.45, 0.02 * s), (-s * 0.30, 7.25, -0.02)]
        P.mas(tira(p, pts, [0.165, 0.150, 0.130, 0.115]) + 0.010 * np.sin(12 * np.arctan2(z, x - s * 2.05 * (1 - y / 6.45)) + 2 * np.sin(y * 3)), MADM if s > 0 else MADM2)
        for yy in (0.62, 2.1, 4.0):  # cercos de hierro
            t = yy / 6.45
            c = (s * 2.05 * (1 - t) - s * 0.02, yy, 0.09 * (1 - t))
            P.mas(np.maximum(np.hypot(x - c[0] + (y - yy) * s * 0.32, z - c[2]) - 0.190, np.abs(y - yy) - 0.05), HIERRO, 0.004)
        P.mas(cajar(p, (s * 2.05, 0.05, 0.10), (0.42, 0.09, 0.34), 0.03), MADM2, 0.01)
    P.mas(tira(p, [(0, 0.0, -2.9), (0, 3.4, -1.5), (0, 6.5, -0.12)], [0.15, 0.135, 0.115]), MADM2)
    P.mas(cajar(p, (0, 0.05, -2.9), (0.36, 0.09, 0.40), 0.03), MADM, 0.01)
    P.mas(tira(p, [(-1.42, 2.05, 0.10), (1.42, 2.05, 0.10)], [0.085, 0.085]), MADM)
    for k in range(7):  # la atadura del cruce
        yy = 6.24 + 0.066 * k
        P.mas(np.hypot(np.hypot(x * (1.0 if k % 2 else 0.92), (z + 0.02) * 1.05) - 0.215, y - yy - 0.05 * np.sin(3 * np.arctan2(z, x) + k)) - 0.036, SOGA if k % 2 else SOGA2)
    # el aparejo: motón arriba, otro abajo con gancho y tres cuerdas entre los dos
    _soga(P, p, [(0, 6.30, 0.18), (0, 5.72, 0.62)], 0.035)
    _polea(P, p, (0, 5.52, 0.62), 1.15)
    _polea(P, p, (0, 3.55, 0.62), 1.15)
    for dx in (-0.135, 0.0, 0.135):
        _soga(P, p, [(dx, 5.48, 0.62), (dx * 0.96, 3.60, 0.62)], 0.026, SOGA2 if dx == 0 else SOGA)
    _soga(P, p, [(0.15, 5.52, 0.62), (1.30, 2.60, 0.56), (1.86, 0.55, 0.42)], 0.030)
    g = [(0, 3.28, 0.62), (0, 3.10, 0.62), (0.13, 3.00, 0.62), (0.15, 2.86, 0.62), (0.03, 2.76, 0.62), (-0.10, 2.82, 0.62), (-0.13, 2.93, 0.62)]
    P.mas(tira(p, g, [0.040, 0.044, 0.050, 0.052, 0.050, 0.042, 0.022], 0.02), HIERRO)
    return P


def cabrestante(p):
    """el tambor que gira, con seis barras para empujar; la base va aparte. Las barras quedan a 1.05 m del suelo"""
    x, y, z = p
    P = Pieza(x.shape)
    ro, a = np.hypot(x, z), np.arctan2(z, x)
    r = perfil(y, [0.18, 0.26, 0.42, 0.66, 0.84, 0.90, 1.20, 1.26, 1.34], [0.40, 0.33, 0.24, 0.24, 0.33, 0.40, 0.40, 0.33, 0.20])
    cost = 0.016 * np.abs(np.cos(a * 6)) * ss(0.88, 0.80, y)
    P.mas(np.maximum((ro - r - cost) * 0.8, np.abs(y - 0.76) - 0.58), MADM, 0.01)
    for yy, rr in ((0.20, 0.41), (0.93, 0.415), (1.17, 0.415)):
        P.mas(np.maximum(np.abs(ro - rr) - 0.016, np.abs(y - yy) - 0.030), HIERRO, 0.004)
    for k in range(5):  # vueltas de cuerda en la cintura
        P.mas(np.hypot(ro - 0.275, y - 0.42 - 0.062 * k - 0.010 * a / np.pi) - 0.036, SOGA if k % 2 else SOGA2)
    for k in range(6):
        b = 2 * np.pi * k / 6
        u, w = x * np.cos(b) + z * np.sin(b), -x * np.sin(b) + z * np.cos(b)
        P.mas(tira((u, y, w), [(0.20, 1.05, 0), (1.00, 1.05, 0), (1.86, 1.05, 0)], [0.050, 0.046, 0.038]), ROBLE)
        P.mas(np.maximum(np.maximum(np.abs(w), np.abs(y - 1.05)) - 0.085, np.abs(u - 0.405) - 0.018), HIERRO, 0.004)
        P.mas(np.maximum(np.hypot(w, y - 1.05) - 0.048, np.abs(u - 1.80) - 0.06), HIERRO, 0.004)
    P.mas(elip(p, (0, 1.34, 0), (0.21, 0.10, 0.21)), HIERRO, 0.01)
    return P


def bancada(p):
    """la base del cabrestante: vigas cruzadas clavadas con estacas de hierro"""
    x, y, z = p
    P = Pieza(x.shape)
    for s in (-1, 1):
        P.mas(cajar(p, (s * 0.36, 0.075, 0), (0.085, 0.075, 1.02), 0.02), MADM2, 0.004)
        P.mas(cajar(p, (0, 0.165, s * 0.42), (0.86, 0.060, 0.085), 0.02), MADM, 0.004)
        for t in (-1, 1):
            P.mas(np.maximum(np.hypot(x - s * 0.36, z - t * 0.42) - 0.030, np.abs(y - 0.23) - 0.03), HIERRO, 0.002)
            P.mas(tira(p, [(s * 0.36, 0.0, t * 0.90), (s * 0.40, 0.42, t * 1.00)], [0.026, 0.032]), HIERRO)
            P.mas(esf(p, (s * 0.40, 0.43, t * 1.00), 0.052), HIERRO, 0.01)
    return P


# ---------------------------------------------------------------- el pueblo
def _mamposteria(R, x, y, ancho, alto, nx, ny, s=0.0, tonos=(GRAN, GRAN2, GRAN3), junta=0.018, hondo=0.055):
    """muro de piedra: cada sillar con su forma y su tono; casa consigo mismo al repetirse de lado"""
    f1, f2, idc = np.full(x.shape, 9.0, F), np.full(x.shape, 9.0, F), np.zeros(x.shape, F)
    for i in range(-1, nx + 1):
        for j in range(-1, ny + 1):
            im = i % nx
            cx = (i + 0.5 + 0.5 * (j % 2) + 0.30 * (float(azar(im, j, 1 + s)) - 0.5)) * ancho / nx
            cy = (j + 0.5 + 0.30 * (float(azar(im, j, 2 + s)) - 0.5)) * alto / ny
            d = np.maximum(np.abs(x - cx) * 0.92 * ny / nx * ancho / alto, np.abs(y - cy)) * 0.75 + 0.25 * np.hypot((x - cx) * ny / nx * ancho / alto, y - cy)
            m = d < f1
            f2 = np.where(m, f1, np.minimum(f2, d))
            idc = np.where(m, float(azar(im, j, 7 + s)), idc)
            f1 = np.where(m, d, f1)
    b = f2 - f1
    R.h = (hondo * ss(0.0, 0.055, b) + 0.022 * idc).astype(F)
    a, t, c = tonos
    R.m = np.where(b < junta, JUNTA, np.where(idc < 0.45, a, np.where(idc < 0.75, t, c))).astype(np.int8)
    return b, idc


def _ventanuco(R, x, y, cx, cy, w, h, enc, cort=ROJO):
    """ventana de cuatro cristales con contraventana, alféizar y tiesto de geranios"""
    R.capa(rect(x, y, cx, cy, w + 0.26, h + 0.26, 0.03), 0.105, GRAN3, 0.03)
    q = rect(x, y, cx, cy, w, h, 0.0)
    R.h, R.m = np.where(q < 0, 0.02, R.h).astype(F), np.where(q < 0, LUZ if enc else NOCHE, R.m).astype(np.int8)
    for s in (-1, 1):
        R.capa(np.maximum(q, np.abs(x - cx - s * (w / 2 - 0.09 + 0.02 * np.sin(y * 9))) - 0.075), 0.045, cort, 0.03)
    R.capa(np.maximum(np.abs(q) - 0.030, q - 0.03), 0.085, BLANCO, 0.014)
    R.capa(np.maximum(np.minimum(np.abs(x - cx), np.abs(y - cy)) - 0.016, q), 0.075, BLANCO, 0.012)
    R.capa(rect(x, y, cx, cy - h / 2 - 0.10, w + 0.34, 0.09, 0.02), 0.17, GRAN, 0.03)
    R.capa(rect(x, y, cx, cy - h / 2 + 0.02, w * 0.82, 0.15, 0.02), 0.19, NARANJA, 0.03)
    for k in range(5):
        gx = cx + (k - 2) * w * 0.17
        R.capa(np.hypot(x - gx, y - cy + h / 2 - 0.13 - 0.03 * (k % 2)) - 0.075, 0.195, HOJA, 0.05)
    for k in range(6):
        gx = cx + (k - 2.5) * w * 0.15
        R.capa(np.hypot(x - gx, y - cy + h / 2 - 0.17 - 0.05 * ((k * 2) % 3) / 2) - 0.038, 0.225, ROJO if k % 2 else ROSA, 0.03)


@repetible(8.0)
def casasg(p):
    """hilera de tres casas de granito de Cornualles con tejado de pizarra: 8 x 5.6 m; se repite de lado"""
    x, y, z = p
    R = Relieve(x.shape, GRAN)
    _mamposteria(R, x, y, 8.0, 4.0, 15, 11, 0.0)
    for x0, w, enc in ((0.0, 2.7, 1), (2.7, 2.6, 0), (5.3, 2.7, 1)):
        i = int(x0 > 1) + int(x0 > 4)
        if i == 1:  # la del medio, encalada
            q = np.maximum(np.maximum(x0 - x, x - x0 - w), y - 3.98)
            R.capa(q, 0.085 + 0.008 * np.sin(x * 7 + 2 * np.sin(y * 5)), CAL, 0.03)
            R.capa(np.maximum(q, y - 0.42 - 0.03 * np.sin(x * 5)), 0.095, CAL2, 0.03)
        cx = x0 + (0.72, 1.86, 0.74)[i]
        # puerta partida, con dintel de una pieza
        R.capa(rect(x, y, cx, 1.18, 1.26, 2.52, 0.04), 0.120, GRAN3, 0.04)
        q = rect(x, y, cx, 1.08, 0.90, 2.12, 0.02)
        c = (AZUL, ROJO, VERDE)[i]
        R.h, R.m = np.where(q < 0, 0.03, R.h).astype(F), np.where(q < 0, NOGAL2, R.m).astype(np.int8)
        for yy, hh in ((0.58, 1.06), (1.63, 0.98)):
            R.capa(rect(x, y, cx, yy, 0.86, hh, 0.02), 0.085, c, 0.02)
            for k in range(-2, 3):
                R.capa(np.maximum(np.abs(x - cx - k * 0.17) - 0.008, rect(x, y, cx, yy, 0.80, hh - 0.08, 0.0)), 0.060, NEGRO, 0.006)
            for t in (-1, 1):
                R.capa(rect(x, y, cx - 0.14, yy + t * (hh / 2 - 0.15), 0.52, 0.055, 0.02), 0.105, HIERRO, 0.016)
        R.capa(np.hypot(x - cx - 0.30, y - 1.02) - 0.045, 0.14, LATON, 0.03)
        _ventanuco(R, x, y, x0 + (1.98, 0.70, 1.98)[i], 1.42, 0.80, 0.92, enc, (ROJO, AMAR, AZUL)[i])
        for k in (0, 1):
            _ventanuco(R, x, y, x0 + (0.72, 1.92)[k], 3.18, 0.66, 0.74, (enc + k) % 2, (AMAR, ROJO, AMAR)[i])
    # alero y tejado de pizarra
    d, r = losetas(x, y - 4.02, 0.30, 0.20)
    f = (y - 4.02) / 0.20
    t = y > 4.02
    R.h = np.where(t, 0.10 + 0.05 * (1 - (f - np.floor(f))) * ss(0, 0.012, d - 0.003), R.h).astype(F)
    R.m = np.where(t, np.where(d < 0.005, NEGRO, np.where(r < 0.5, PIZARRA, np.where(r < 0.8, VIDRIO, GRAN2))), R.m).astype(np.int8)
    li = np.sin(x * 2 * np.pi / 8 * 5 + 2 * np.sin(y * 3)) * np.sin(y * 5 + np.sin(x * 2 * np.pi / 8 * 3))
    R.m = np.where(t & (li > 0.72) & (d > 0.006), LIQN, R.m).astype(np.int8)
    R.capa(np.abs(y - 4.04) - 0.06, 0.20, MADM2, 0.04)
    R.capa(np.abs(y - 5.50) - 0.07, 0.19, GRAN3, 0.05)
    return talla(R, z, 0.0 * x - 1)


@repetible(3.0)
def empedrado(p):
    """calle de cantos rodados con dos rodadas más lisas: 3 x 3 m, se repite"""
    x, y, z = p
    R = Relieve(x.shape, GRAN2)
    b, idc = _mamposteria(R, x, y, 3.0, 3.0, 15, 15, 3.0, (GRAN2, GRAN, GRAN3), 0.012, 0.040)
    R.m = np.where((b < 0.020) & (np.sin(x * 2 * np.pi / 3 * 4 + 2 * np.sin(y * 2 * np.pi / 3 * 3)) > 0.45), HIERBA, R.m).astype(np.int8)
    return talla(R, z, 0.0 * x - 1)


def puestor(p):
    """puesto de recuerdos: toldo de rayas, mostrador de tablas con rocas de juguete, postales y tazas, y letrero"""
    x, y, z = p
    P = Pieza(x.shape)
    for s in (-1, 1):
        for zz, h in ((0.46, 2.22), (-0.46, 2.50)):
            P.mas(cajar(p, (s * 1.18, h / 2, zz), (0.045, h / 2, 0.045), 0.012), ROBLE2, 0.004)
    # mostrador de tablas
    d = cajar(p, (0, 0.46, 0.42), (1.16, 0.44, 0.045), 0.012)
    P.mas(d, ROBLE)
    k = np.abs(((x / 0.29) % 1) - 0.5)
    P.menos(np.maximum(d - 0.006, np.maximum(0.462 - k, 0.44 - z) * 0.29), 0.003, NOGAL2)
    for s in (-1, 1):
        P.mas(cajar(p, (s * 1.13, 0.46, 0.0), (0.040, 0.44, 0.44), 0.012), ROBLE2, 0.004)
    P.mas(cajar(p, (0, 0.93, 0.04), (1.28, 0.035, 0.54), 0.014), ROBLE2, 0.004)
    P.mas(cajar(p, (0, 1.36, -0.40), (1.16, 0.022, 0.12), 0.008), ROBLE2, 0.004)
    # el toldo de rayas con faldón de ondas
    yt = 2.52 - 0.30 * (z + 0.52)
    o = 0.030 * np.abs(np.sin(x * np.pi / 0.32))
    tol = np.maximum(np.maximum(np.abs(x) - 1.40, np.abs(z - 0.10) - 0.68), np.abs(y - yt - 0.02 * np.cos(x * 2 * np.pi / 0.32)) * 0.95 - 0.018)
    P.mas(tol, BLANCO, 0.004)
    fal = np.maximum(np.maximum(np.abs(x) - 1.40, np.abs(z - 0.79) - 0.016), np.maximum(y - 2.14, 1.93 - o - y))
    P.mas(fal, BLANCO, 0.004)
    P.m = np.where((np.floor(x / 0.32 + 0.5) % 2 == 0) & (P.m == BLANCO) & (y > 1.85), ROJO, P.m).astype(np.int8)
    # rocas de juguete, tazas y postales
    for j, (cx, cz, r) in enumerate(((-0.92, 0.12, 0.13), (-0.56, 0.22, 0.10), (-0.22, 0.05, 0.12), (0.12, 0.24, 0.09))):
        P.mas(elip(p, (cx, 0.968 + r * 0.92, cz), (r * 1.25, r * 0.82, r)) + 0.010 * ruido3(p, 22, j), GRAN if j % 2 else GRAN3, 0.004)
        P.mas(cajar(p, (cx, 0.985, cz), (r * 1.0, 0.020, r * 0.8), 0.006), NOGAL, 0.004)
    for cx, cz, m in ((0.44, 0.10, AZUL), (0.66, 0.24, ROJO), (0.90, 0.08, AMAR)):
        ro = np.hypot(x - cx, z - cz)
        P.mas(np.maximum(np.abs(ro - 0.058) - 0.009, np.abs(y - 1.035) - 0.068), m, 0.002)
        P.mas(np.maximum(ro - 0.058, np.abs(y - 0.975) - 0.008), m)
        P.mas(np.maximum(np.abs(np.hypot(x - cx - 0.070, y - 1.035) - 0.034) - 0.010, np.abs(z - cz) - 0.010), m, 0.002)
    for j in range(5):
        cx = -0.92 + 0.46 * j
        P.mas(cajar((x, y - 1.50, z + 0.36 + 0.22 * (y - 1.50)), (cx, 0, 0), (0.15, 0.105, 0.008), 0.004), CREMA3)
        P.m = np.where((np.abs(x - cx) < 0.12) & (y < 1.49) & (y > 1.42) & (z > -0.40) & (P.m == CREMA3), TURQ, P.m).astype(np.int8)
        P.m = np.where((np.hypot((x - cx) * 0.75, y - 1.515) < 0.045) & (z > -0.40) & (P.m == CREMA3), GRAN2, P.m).astype(np.int8)
    # letrero
    c = (0, 2.30, 0.84)
    P.mas(cajar(p, c, (0.98, 0.17, 0.022), 0.02), CREMA, 0.004)
    P.mas(np.maximum(np.abs(rect(x, y, 0, 2.30, 1.96, 0.34, 0.03) + 0.018) - 0.018, np.abs(z - 0.84) - 0.036), ROJO, 0.003)
    t = texto(x, y, 'MOVE THE ROCK!', 0, 2.30, 0.150)
    P.mas(np.maximum(t, np.abs(z - 0.862) - 0.012), NOCHE)
    return P


_MECH = [(np.random.default_rng(17).uniform(-0.10, 0.10, 2), a, h, r) for a, h, r in zip(np.random.default_rng(18).uniform(0, 6.28, 15), np.random.default_rng(19).uniform(0.17, 0.36, 15), np.random.default_rng(20).uniform(0.05, 0.17, 15))]


def mechonr(p):
    """mechón de hierba del acantilado: quince briznas que se abren; 0.35 m de alto"""
    P = Pieza(p[0].shape)
    for k, (c, a, h, r) in enumerate(_MECH):
        u = np.array([np.cos(a), 0, np.sin(a)])
        q = [(c[0], -0.02, c[1]), tuple(np.array([c[0], h * 0.62, c[1]]) + u * r * 0.35), tuple(np.array([c[0], h, c[1]]) + u * r)]
        P.mas(tira(p, q, [0.017, 0.013, 0.003], 0.01), HIERBA if k % 3 == 0 else HIERBA2, 0.004)
    return P


def _tallo_flor(P, p, x0, z0, h, a, m, tipo, s):
    """una armeria (bola rosa) o una margarita, en su tallo"""
    c = (x0 + 0.05 * np.cos(a), h, z0 + 0.05 * np.sin(a))
    P.mas(tira(p, [(x0, -0.02, z0), (x0 + 0.01, h * 0.55, z0), c], [0.008, 0.007, 0.007], 0.01), HIERBA2)
    if tipo:
        P.mas(elip(p, c, (0.046, 0.036, 0.046)) + 0.008 * np.sin(np.arctan2(p[2] - c[2], p[0] - c[0]) * 7 + s) * np.sin(p[1] * 150), m, 0.004)
    else:
        q = np.hypot(p[0] - c[0], p[2] - c[2])
        an = np.arctan2(p[2] - c[2], p[0] - c[0])
        P.mas(np.maximum(q - 0.050 + 0.014 * np.abs(np.sin(an * 4 + s)), np.abs(p[1] - c[1]) - 0.008), BLANCO, 0.003)
        P.mas(elip(p, (c[0], c[1] + 0.006, c[2]), (0.018, 0.014, 0.018)), AMAR, 0.002)


def florecr(p):
    """mata de armerias rosas y margaritas entre la hierba; 0.45 m de ancho"""
    P = Pieza(p[0].shape)
    r = np.random.default_rng(23)
    P.mas(elip(p, (0, -0.01, 0), (0.15, 0.075, 0.14)) + 0.016 * np.sin(p[0] * 60) * np.sin(p[2] * 60 + 1), HIERBA2)
    for k in range(9):
        a = k * 2.399
        q = 0.05 + 0.15 * np.sqrt((k + 0.4) / 9)
        _tallo_flor(P, p, q * 0.6 * np.cos(a), q * 0.6 * np.sin(a), r.uniform(0.12, 0.26), a, ARMER, k % 3 != 0, k)
    for k in range(8):
        a = k * 0.785 + 0.3
        u = (np.cos(a), np.sin(a))
        P.mas(tira(p, [(0.05 * u[0], 0, 0.05 * u[1]), (0.13 * u[0], 0.12, 0.13 * u[1]), (0.22 * u[0], 0.10, 0.22 * u[1])], [0.014, 0.012, 0.003], 0.01), HIERBA)
    return P


def penar(p):
    """peñasco suelto de granito, medio hundido en la hierba, con líquenes y musgo; 1.5 m de ancho"""
    x, y, z = p
    P = Pieza(x.shape)
    P.mas(_bloque(p, (0, 0.18, 0), (0.62, 0.40, 0.48), 0.16, 3.0), GRAN)
    P.mas(_bloque(p, (0.42, 0.06, 0.18), (0.34, 0.24, 0.30), 0.12, 4.0), GRAN2, 0.03)
    P.mas(_bloque(p, (-0.50, 0.02, 0.14), (0.26, 0.20, 0.26), 0.10, 5.0), GRAN, 0.03)
    _granito(P, p, 40.0, 1.0, 0.6)
    return P


@repetible(3.0)
def sendero(p):
    """camino de tierra pisada con piedrecitas y huellas, y la hierba comiéndose los bordes: 3 m de largo (se repite) x 2.4 de ancho"""
    x, y, z = p
    q = 2 * np.pi / 3
    R = Relieve(x.shape, TIERRA)
    on = np.sin(x * q * 2 + 0.9 * np.sin(y * 3.1)) * np.sin(y * 4.4 + 0.8 * np.sin(x * q + 1))
    R.h = (0.020 + 0.008 * on + 0.0025 * np.sin(x * q * 7 + 1.5 * np.sin(y * 9)) * np.sin(y * 17)).astype(F)
    R.m = np.where(on > 0.62, ARENA, np.where(on < -0.66, TIERRA2, TIERRA)).astype(np.int8)
    r = np.random.default_rng(31)

    def lejos(cx, cy):
        dx = (x - cx + 1.5) % 3 - 1.5
        return dx, y - cy

    for k in range(16):  # huellas de zapato: suela y tacón, de dos en dos
        cx, cy, a = (k * 0.375 + r.uniform(-0.05, 0.05)) % 3, 0.86 + 0.62 * (k % 2) + r.uniform(-0.12, 0.12), r.uniform(-0.25, 0.25) + (3.14 if k % 5 == 0 else 0)
        dx, dy = lejos(cx, cy)
        u, w = dx * np.cos(a) + dy * np.sin(a), -dx * np.sin(a) + dy * np.cos(a)
        su = np.minimum(np.hypot(u / 1.7, w) - 0.052, np.hypot(u + 0.135, w) - 0.036)
        R.h = (R.h - 0.012 * ss(0, 0.014, -su)).astype(F)
        R.m = np.where(su < 0, TIERRA2, R.m).astype(np.int8)
    for k in range(64):  # piedrecitas
        cx, cy, t = r.uniform(0, 3), r.uniform(0.40, 2.0), r.uniform(0.014, 0.048)
        dx, dy = lejos(cx, cy)
        R.capa(np.hypot(dx, dy * 1.3) - t, 0.026 + 0.5 * t, (GRAN, GRAN3, GRAN2)[k % 3], 0.02)
    for k in range(18):  # matitas de hierba en medio
        cx, cy = r.uniform(0, 3), r.uniform(0.5, 1.9)
        dx, dy = lejos(cx, cy)
        an = np.arctan2(dy, dx)
        R.capa(np.hypot(dx, dy) - 0.045 - 0.022 * np.sin(an * 5 + k), 0.044, HIERBA2 if k % 2 else HIERBA, 0.03)
    # la hierba de los dos bordes, con su dibujo de siempre
    b = 0.36 + 0.10 * np.sin(x * q * 2 + 0.6) + 0.05 * np.sin(x * q * 5 + 2) + 0.022 * np.sin(x * q * 23) * np.sin(x * q * 9 + 1)
    b2 = 0.36 + 0.10 * np.sin(x * q * 2 + 2.9) + 0.05 * np.sin(x * q * 4 + 1) + 0.022 * np.sin(x * q * 21 + 1) * np.sin(x * q * 10)
    d = np.minimum(y - b, 2.4 - b2 - y)
    on2 = np.sin(x * q * 3 + 1.3 * np.sin(y * q * 2)) * np.sin(y * q * 3 + 1.1 * np.sin(x * q * 2 + 1))
    R.h = np.where(d < 0, 0.036 + 0.020 * on2 + 0.028 * ss(0, 0.05, -d), R.h).astype(F)
    R.m = np.where(d < 0, np.where(on2 < -0.28, HIERBA, HIERBA2), R.m).astype(np.int8)
    return talla(R, z, 0.0 * x - 1)


def _cartel(p, letras, s=0.0):
    """cartel de tablas gastadas en su poste, sujeto con piedras; mide 1.24 x 1.76 m. `letras` = (texto, altura, tamaño)"""
    x, y, z = p
    P = Pieza(x.shape)
    P.mas(tira(p, [(0.02, 0.0, -0.05), (0, 1.75, -0.05)], [0.062, 0.050]) + 0.006 * np.sin(9 * np.arctan2(z + 0.05, x) + 3 * np.sin(y * 4)), MADM)
    r = 0.05 * (x / 0.62)
    X, Y = x + r * (y - 1.30), y - 0.03 * x
    borde = 0.010 * np.sin(Y * 31 + s) + 0.006 * np.sin(Y * 67 + 1 + s)
    for j, yy in enumerate((1.60, 1.32, 1.04)):
        P.mas(cajar((X + borde * (1 if j % 2 else -1), Y, z), (0, yy, 0.02), (0.60 - 0.02 * j, 0.132, 0.026), 0.012), CREMA2 if j != 1 else CREMA, 0.003)
    P.d = (P.d + 0.004 * np.sin(Y * 46 + 3 * np.sin(X * 5)) * (z > 0.03)).astype(F)
    for xx in (-0.50, 0.50):
        for yy in (1.60, 1.32, 1.04):
            P.mas(esf((X, Y, z), (xx, yy, 0.044), 0.022), HIERRO, 0.004)
    for t, yy, h in letras:  # rojas y con su sombra pintada en oscuro, para que se lean de lejos
        T = texto(X, Y, t, 0, yy, h)
        P.mas(np.maximum(T - 0.016, np.abs(z - 0.046) - 0.008), NEGRO)
        P.mas(np.maximum(T, np.abs(z - 0.054) - 0.010), ROJO)
    P.mas(motas(p, np.array([(-0.16, 0.03, 0.02), (0.10, 0.02, 0.08), (0.18, 0.04, -0.10), (-0.05, 0.02, -0.16)], F), np.array([0.12, 0.14, 0.11, 0.12], F), 0.05, 4, 1.0) + 0.010 * ruido3(p, 24), GRAN2, 0.02)
    return P


def cartelr(p):
    """cartel de madera clavado en la peña: DO NOT PUSH"""
    return _cartel(p, (('DO NOT', 1.555, 0.185), ('PUSH', 1.165, 0.300)))


def cartelt(p):
    """el cartel del gancho: 80 TONS"""
    return _cartel(p, (('80', 1.500, 0.330), ('TONS', 1.120, 0.245)), 2.0)


def tapal(p):
    """la tapa del libro viejo gigante: cuero rojo con cantoneras, nervios en el lomo, la roca grabada en oro y título; 1.6 x 2.2 m"""
    x, y, z = p
    R = Relieve(x.shape, ROJO)
    R.h = (0.030 + 0.0030 * np.sin(x * 46 + 3 * np.sin(y * 13)) * np.sin(y * 52 + 2.4 * np.sin(x * 17))).astype(F)
    # el lomo y su bisagra
    R.capa(x - 0.17, 0.052, CUERO, 0.05)
    R.h = np.where(np.abs(x - 0.215) < 0.030, 0.012 + 0.6 * np.abs(x - 0.215), R.h).astype(F)
    for yy in (0.30, 0.78, 1.42, 1.90):
        R.capa(np.maximum(x - 0.175, np.abs(y - yy) - 0.030), 0.078, CUERO, 0.022)
        R.capa(np.maximum(x - 0.170, np.abs(np.abs(y - yy) - 0.052) - 0.007), 0.060, ORO, 0.006)
    # doble marco de oro
    for m, a in ((0.10, 0.013), (0.145, 0.006)):
        R.linea(rect(x, y, 0.92, 1.10, 1.30 - 2 * (m - 0.05), 2.10 - 2 * (m - 0.05), 0.04), a, 0.046, ORO)
    # cantoneras de latón con su clavo
    for cx, cy, sx, sy in ((1.60, 0.0, -1, 1), (1.60, 2.20, -1, -1)):
        u, v = (x - cx) * sx, (y - cy) * sy
        q = np.maximum(np.maximum(-u, -v), u + v - 0.34 + 0.03 * np.cos((u - v) * 26))
        R.capa(q, 0.062, LATON, 0.02)
        R.capa(np.hypot(u - 0.10, v - 0.10) - 0.030, 0.082, ORO, 0.028)
    # el grabado: la roca en equilibrio sobre su peña, con rayos
    cx, cy = 0.92, 0.86
    r, an = np.hypot(x - cx, y - cy), np.arctan2(y - cy, x - cx)
    R.linea(np.hypot((x - cx) / 0.44, (y - cy) / 0.50) * 0.47 - 0.47, 0.012, 0.050, ORO)
    R.capa(np.maximum(np.maximum(np.abs(np.sin(an * 11)) * r * 0.10 - 0.010, 0.27 - r), np.maximum(r - 0.40, cy + 0.02 - y)), 0.046, ORO, 0.008)
    roca = np.hypot((x - cx - 0.01) / 0.255, (y - cy - 0.055 - 0.05 * (x - cx)) / 0.125)
    roca = (roca - 1 - 0.07 * np.sin(5 * np.arctan2((y - cy - 0.055) * 2, x - cx) + 1.1)) * 0.125
    R.capa(roca, 0.066, ORO, 0.05)
    pena = np.maximum(np.abs(x - cx - 0.02 * np.sin(y * 30)) - 0.085 - 0.62 * np.maximum(cy - 0.075 - y, 0), np.maximum(y - cy + 0.078, cy - 0.30 - y))
    R.capa(pena, 0.056, ORO, 0.03)
    for k in range(3):
        R.capa(np.maximum(np.abs(x - cx - 0.03 + 0.10 * (k - 1) - 0.12 * (y - cy + 0.2)) - 0.006, pena + 0.012), 0.030, CUERO, 0.006)
    # el título
    for t, yy, h in (('CORNISH', 1.79, 0.150), ('WONDERS', 1.585, 0.150)):
        R.capa(texto(x, y, t, 0.92, yy, h), 0.056, ORO, 0.008)
    borde = rect(x, y, 0.80, 1.10, 1.60, 2.20, 0.03)
    return talla(R, z, borde, 0.02)


FIG = {'roque': roque, 'plataforma': plataforma, 'farallon': farallon, 'gruam': gruam, 'cabrestante': cabrestante, 'bancada': bancada, 'casasg': casasg, 'empedrado': empedrado,
       'puestor': puestor, 'cartelr': cartelr, 'cartelt': cartelt, 'tapal': tapal, 'tojo': tojo, 'cespedr': cespedr,
       'mechonr': mechonr, 'florecr': florecr, 'penar': penar, 'sendero': sendero}
PARTES = {
    'roque': {'esc': 3.0, 'cajas': [((-2.45, -0.03, -1.95), (2.45, 3.30, 1.95), 3.0, 60000)]},
    'plataforma': {'esc': 4.0, 'cajas': [((-6.2, -5.3, -3.4), (6.1, 0.34, 4.2), 4.8, 90000)]},
    'farallon': {'esc': 10.0, 'cajas': [((-7.8, -0.5, -1.8), (7.8, 9.8, 1.8), 9.0, 30000)]},
    'gruam': {'esc': 2.5, 'cajas': [((-2.55, -0.06, -3.4), (2.55, 7.45, 0.95), 3.2, 60000)]},
    'cabrestante': {'esc': 1.6, 'cajas': [((-1.95, 0.16, -1.95), (1.95, 1.48, 1.95), 1.8, 46000)]},
    'bancada': {'esc': 1.5, 'cajas': [((-0.92, -0.01, -1.12), (0.92, 0.52, 1.12), 1.4, 14000)]},
    'casasg': {'esc': 2.0, 'cajas': [((0, 0, -0.03), (8.0, 5.6, 0.30), 4.0, 9000)]},
    'empedrado': {'esc': 1.6, 'cajas': [((0, 0, -0.03), (3.0, 3.0, 0.08), 4.0, 2000)]},
    'puestor': {'esc': 1.4, 'cajas': [((-1.46, -0.01, -0.62), (1.46, 2.72, 0.92), 1.3, 60000)]},
    'cartelr': {'esc': 1.1, 'cajas': [((-0.72, -0.03, -0.32), (0.72, 1.86, 0.26), 0.9, 34000)]},
    'cartelt': {'esc': 1.1, 'cajas': [((-0.72, -0.03, -0.32), (0.72, 1.86, 0.26), 0.9, 34000)]},
    'tapal': {'esc': 1.4, 'cajas': [((-0.02, -0.02, -0.03), (1.62, 2.22, 0.11), 0.9, 26000)]},
    'tojo': {'esc': 1.0, 'cajas': [((-0.80, -0.01, -0.68), (0.82, 0.68, 0.66), 1.6, 9000)]},
    'mechonr': {'esc': 0.6, 'cajas': [((-0.32, -0.03, -0.32), (0.32, 0.40, 0.32), 0.6, 1500)]},
    'florecr': {'esc': 0.6, 'cajas': [((-0.30, -0.03, -0.30), (0.30, 0.34, 0.30), 0.6, 5000)]},
    'penar': {'esc': 1.0, 'cajas': [((-0.95, -0.25, -0.75), (0.95, 0.75, 0.75), 1.2, 16000)]},
    'sendero': {'esc': 1.6, 'cajas': [((0, 0, -0.03), (3.0, 2.4, 0.16), 4.0, 2000)]},
    'cespedr': {'esc': 1.6, 'cajas': [((0, 0, -0.03), (3.0, 3.0, 0.14), 4.0, 2000)]},
}
TEXTURA = {'roque': 210, 'plataforma': 150, 'farallon': 60, 'gruam': 220, 'cabrestante': 320, 'bancada': 260, 'puestor': 420, 'cartelr': 560, 'cartelt': 560, 'tapal': 620, 'penar': 300}
PLANAS = {
    'casasg': (((0, 0, -0.03), (8.0, 5.6, 0.30)), 0.0042),
    'empedrado': (((0, 0, -0.03), (3.0, 3.0, 0.08)), 0.0030),
    'cespedr': (((0, 0, -0.03), (3.0, 3.0, 0.14)), 0.0030),
    'sendero': (((0, 0, -0.03), (3.0, 2.4, 0.16)), 0.0030),
}
