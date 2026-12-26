# El barro de las esculturas: formas básicas, fundidos y dibujos en relieve (lo usan esculpir.py y figuras_wei.py).
import numpy as np

F = np.float32


# ---------------------------------------------------------------- barro: formas y fundidos (todo sobre arrays)
def smin(a, b, k):
    h = np.clip(0.5 + 0.5 * (b - a) / k, 0, 1)
    return b * (1 - h) + a * h - k * h * (1 - h)


def smax(a, b, k):
    return -smin(-a, -b, k)


def ss(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def esf(p, c, r):
    return np.sqrt((p[0] - c[0]) ** 2 + (p[1] - c[1]) ** 2 + (p[2] - c[2]) ** 2) - r


def elip(p, c, r):
    x, y, z = p[0] - c[0], p[1] - c[1], p[2] - c[2]
    k0 = np.sqrt((x / r[0]) ** 2 + (y / r[1]) ** 2 + (z / r[2]) ** 2)
    k1 = np.sqrt((x / r[0] ** 2) ** 2 + (y / r[1] ** 2) ** 2 + (z / r[2] ** 2) ** 2)
    return k0 * (k0 - 1) / np.maximum(k1, 1e-6)


def cap(p, a, b, ra, rb=None):
    """cápsula de a a b; el radio pasa de ra a rb"""
    rb = ra if rb is None else rb
    a, b = np.array(a, F), np.array(b, F)
    ab = b - a
    t = np.clip(((p[0] - a[0]) * ab[0] + (p[1] - a[1]) * ab[1] + (p[2] - a[2]) * ab[2]) / float(ab @ ab), 0, 1)
    d = np.sqrt((p[0] - a[0] - t * ab[0]) ** 2 + (p[1] - a[1] - t * ab[1]) ** 2 + (p[2] - a[2] - t * ab[2]) ** 2)
    return d - (ra + (rb - ra) * t)


def tira(p, pts, rs, k=0.0):
    d = None
    for i in range(len(pts) - 1):
        q = cap(p, pts[i], pts[i + 1], rs[i], rs[i + 1])
        d = q if d is None else (smin(d, q, k) if k else np.minimum(d, q))
    return d


def cajar(p, c, b, r):
    q = [np.abs(p[i] - c[i]) - (b[i] - r) for i in range(3)]
    return np.sqrt(sum(np.maximum(v, 0) ** 2 for v in q)) + np.minimum(np.maximum(np.maximum(q[0], q[1]), q[2]), 0) - r


def segm2(u, v, a, b):
    dx, dy = b[0] - a[0], b[1] - a[1]
    t = np.clip(((u - a[0]) * dx + (v - a[1]) * dy) / (dx * dx + dy * dy), 0, 1)
    return np.hypot(u - a[0] - t * dx, v - a[1] - t * dy)


def poli2(u, v, P):
    """distancia con signo a un polígono en el plano"""
    d = None
    dentro = np.zeros(u.shape, bool)
    n = len(P)
    for i in range(n):
        a, b = P[i], P[(i + 1) % n]
        q = segm2(u, v, a, b)
        d = q if d is None else np.minimum(d, q)
        cr = ((a[1] > v) != (b[1] > v)) & (u < (b[0] - a[0]) * (v - a[1]) / ((b[1] - a[1]) or 1e-9) + a[0])
        dentro ^= cr
    return np.where(dentro, -d, d)


def perfil(y, ys, rs):
    """radio según la altura, suavizado"""
    from scipy.interpolate import PchipInterpolator

    return PchipInterpolator(ys, rs, extrapolate=True)(np.clip(y, ys[0], ys[-1])).astype(F)


class Pieza:
    """junta formas y recuerda de qué material es cada zona"""

    def __init__(s, forma):
        s.d = np.full(forma, 9.0, F)
        s.m = np.zeros(forma, np.int8)

    def mas(s, d, m, k=0.0):
        s.m = np.where(d < s.d, m, s.m).astype(np.int8)
        s.d = smin(s.d, d, k).astype(F) if k else np.minimum(s.d, d).astype(F)

    def menos(s, d, k=0.01, m=None):
        if m is not None:
            s.m = np.where(-d > s.d - 0.004, m, s.m).astype(np.int8)
        s.d = smax(s.d, -d, k).astype(F)


def espiral(u, v, paso):
    """dibujo de nubes en espiral, repetido a tresbolillo; 0 en la línea"""
    fila = np.floor(v / paso)
    u = u + (fila % 2) * paso * 0.5
    x = (u / paso) % 1 - 0.5
    y = (v / paso) % 1 - 0.5
    r = np.hypot(x, y)
    a = np.arctan2(y, x) / (2 * np.pi)
    vuelta = (r / 0.15 - a) % 1
    d = np.minimum(vuelta, 1 - vuelta) * 0.15 * paso
    return np.where((r < 0.4) & (r > 0.05), d, paso)


def flores(p, cen, nor, rad, giro, grueso=0.02):
    """flores de cinco pétalos posadas en una superficie: centro, hacia dónde miran, radio y giro de cada una. Devuelve la
    distancia a la flor más cercana y lo lejos que cae de su centro (0 en el botón, 1 en la punta)"""
    from scipy.spatial import cKDTree

    pts = np.stack([v.ravel() for v in p], 1)
    _, i = cKDTree(cen).query(pts)
    c, m, r = cen[i], nor[i], rad[i]
    d = pts - c
    h = (d * m).sum(1)
    t = d - h[:, None] * m
    a = np.cross(m, np.where(np.abs(m[:, 1:2]) < 0.9, [[0.0, 1.0, 0.0]], [[1.0, 0.0, 0.0]]))
    a /= np.linalg.norm(a, axis=1, keepdims=True)
    ro = np.linalg.norm(t, axis=1)
    an = np.arctan2((t * np.cross(m, a)).sum(1), (t * a).sum(1)) + giro[i]
    q = np.abs(np.cos(an * 2.5))
    borde = r * (0.45 + 0.55 * q ** 0.55 - 0.09 * ss(0.93, 1.0, q))  # la muesca en la punta de cada pétalo
    lam = np.abs(h - 0.35 * ro * ro / r - 0.3 * grueso) - grueso
    dd = np.maximum((ro - borde) * 0.6, lam)
    return np.where(np.linalg.norm(d, axis=1) > 2.2 * r, np.maximum(dd, np.linalg.norm(d, axis=1) - 1.4 * r), dd).reshape(p[0].shape).astype(F), (ro / r).reshape(p[0].shape).astype(F)


def motas(p, cen, rad, k=0.12, n=4, lejos=0.6):
    """unión blanda de muchas bolas (copas, matas): solo cuentan las n más cercanas"""
    from scipy.spatial import cKDTree

    pts = np.stack([v.ravel() for v in p], 1)
    dist, i = cKDTree(cen).query(pts, k=n, distance_upper_bound=lejos + rad.max())
    i = np.minimum(i, len(cen) - 1)
    d = np.where(np.isfinite(dist), dist, 9.0) - rad[i]
    m = d.min(1)
    s = np.exp(-np.clip((d - m[:, None]) / k, 0, 30)).sum(1)
    return np.minimum(m - k * np.log(s), lejos).reshape(p[0].shape).astype(F)
