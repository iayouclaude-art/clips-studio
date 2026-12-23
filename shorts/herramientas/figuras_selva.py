# Esculturas del vídeo del árbol de Navidad de la selva (Colombia): ceibas, helechos, plataneras, palmas, el árbol gigante,
# las mesetas del Chiribiquete… Las hojas se tallan una a una: cada una solo se calcula cerca de donde está.
import numpy as np

from barro import F, Pieza, cap, elip, esf, motas, perfil, smax, smin, ss, tira
from figuras_tubo import COLOR as CT
from figuras_tubo import azar

(HJ, HJ2, HJ3, HJ4, MUSGO, CORT, CORT2, FRO, FAM, FMO, TIE, ROC, ROC2, ESP, HONGO, HONGO2, TALLO, PLAT, PLAT2, SETA) = range(60, 80)
COLOR = {
    **CT,
    HJ: ('#0a3428', '#1a643c', '#389648', '#a4dc6c'), HJ2: ('#1a5428', '#3a9034', '#76c63c', '#daf48a'), HJ3: ('#0a3838', '#186656', '#32967a', '#96e0b4'),
    HJ4: ('#3a5616', '#6a9026', '#aac63e', '#f0f49e'), MUSGO: ('#23401c', '#48742c', '#7cac3a', '#c8e070'), CORT: ('#2c2224', '#604e46', '#988472', '#d8c6aa'),
    CORT2: ('#2a1612', '#623828', '#986242', '#d8a478'), FRO: ('#5a0a18', '#b41c2c', '#f0403a', '#ffa284'), FAM: ('#8a4a08', '#d8921a', '#ffc832', '#fff0a0'),
    FMO: ('#34104a', '#6c2a80', '#a850b8', '#e4a4ec'), TIE: ('#241814', '#4e3426', '#7e563a', '#b88c60'), ROC: ('#4c3a42', '#8e7270', '#caaa96', '#f8e4c8'),
    ROC2: ('#4a2e2c', '#94584a', '#d08a64', '#f8c898'), ESP: ('#7cb4c4', '#acd8dc', '#dcf4f0', '#ffffff'), HONGO: ('#7c2c10', '#cc5c1c', '#f89a3c', '#ffdca0'),
    HONGO2: ('#7a6a54', '#c8b494', '#f0e4c8', '#fffdf0'), TALLO: ('#1e4a1c', '#44802a', '#80b43c', '#d0ec84'), PLAT: ('#4a5a10', '#8ca01c', '#d0d034', '#fcf490'),
    PLAT2: ('#2c0c26', '#5c1c44', '#94345c', '#d87c90'), SETA: ('#4c0c10', '#a01c1c', '#e2402e', '#ff9c78'),
}


# ---------------------------------------------------------------- hojas
def en_caja(P, p, lo, hi, fn, k=0.0):
    """añade a la pieza algo que solo se calcula dentro de una caja: fn(p) -> distancia, material"""
    x, y, z = p
    q = (x > lo[0]) & (x < hi[0]) & (y > lo[1]) & (y < hi[1]) & (z > lo[2]) & (z < hi[2])
    if not q.any():
        return
    d, m = fn((x[q], y[q], z[q]))
    a, b = P.d[q], P.m[q]
    P.m[q] = np.where(d < a, m, b).astype(np.int8)
    P.d[q] = smin(a, d, k).astype(F) if k else np.minimum(a, d).astype(F)


def curva(a, b, c, n=9):
    """puntos de una curva que sale de a, se deja llevar por b y acaba en c"""
    t = np.linspace(0, 1, n)[:, None]
    a, b, c = (np.array(v, float) for v in (a, b, c))
    return (1 - t) ** 2 * a + 2 * t * (1 - t) * b + t ** 2 * c


def lanza(t):
    return np.sin(np.pi * np.clip(t, 0, 1) ** 0.75) ** 0.8


def corazon(t):
    return np.clip(ss(-0.06, 0.16, t) * (1 - np.clip(t, 0, 1) ** 1.9) ** 0.72, 0, 1)


def banana(t):
    return np.clip(ss(0, 0.12, t) * ss(1.02, 0.80, t) ** 0.7, 0, 1)


def pluma(t):
    return np.clip(ss(0.02, 0.22, t) * (1 - np.clip(t, 0, 1) ** 1.6) ** 0.8, 0, 1)


def hoja(P, p, pts, ancho, m, nervio=TALLO, forma=lanza, grueso=0.010, doblez=0.35, cortes=0, hondo=0.6, hueco=0.16, sesgo=0.9, rn=None, arriba=(0, 1, 0), tuerce=0.0, venas=0.0, margen=0.12):
    """hoja a lo largo de una curva. cortes: cuántas rajas por lado (helecho, palma, platanera rota); hondo: hasta dónde entran
    (1 = hasta el nervio); hueco: lo anchas que son; sesgo: lo inclinadas hacia la punta"""
    pts = np.array(pts, float)
    lo, hi = pts.min(0) - ancho - margen, pts.max(0) + ancho + margen
    tan = np.diff(pts, axis=0)
    lar = np.linalg.norm(tan, axis=1)
    tan /= lar[:, None]
    up = np.array(arriba, float)
    lad = np.cross(tan, up)
    lad /= np.linalg.norm(lad, axis=1, keepdims=True) + 1e-9
    if tuerce:
        nn = np.cross(lad, tan)
        lad = lad * np.cos(tuerce) + nn * np.sin(tuerce)
    nor = np.cross(lad, tan)
    ac = np.concatenate([[0], np.cumsum(lar)])
    total = ac[-1]

    def f(q):
        X = np.stack(q, 1).astype(float)
        mej = np.full(len(X), 1e9)
        T, L, N, A = (np.zeros(len(X)) for _ in range(4))
        for i in range(len(tan)):
            r = X - pts[i]
            s = np.clip(r @ tan[i], 0, lar[i])
            e = r - s[:, None] * tan[i]
            d = (e ** 2).sum(1)
            g = d < mej
            mej[g] = d[g]
            T[g] = (ac[i] + s[g]) / total
            L[g] = e[g] @ lad[i]
            N[g] = e[g] @ nor[i]
            A[g] = np.abs(e[g] @ tan[i])
        al = np.abs(L)
        w = ancho * forma(T)
        den = np.maximum(al / max(ancho, 1e-6), 0)
        gr = grueso * (1 - 0.35 * np.clip(al / np.maximum(w, 1e-6), 0, 1))
        sup = N + doblez * al ** 1.25 / max(ancho, 1e-6) ** 0.25
        if venas:
            sup = sup + venas * np.abs(np.sin((T * total - al * sesgo) * np.pi / (0.13 * ancho * 2 + 0.02))) ** 0.5
        d = np.maximum(al - w, np.abs(sup) - gr)
        if cortes:
            u = (T - den * sesgo * ancho / total) * cortes + np.where(L > 0, 0.5, 0)
            fr = np.abs(u - np.floor(u) - 0.5) * 2  # 1 en la raja, 0 en medio de la tira
            tira_ = (fr - (1 - hueco)) * 0.5 * total / cortes
            ini = (1 - hondo) * np.maximum(w, 1e-6)
            d = np.maximum(d, np.where(al > ini, tira_, -1))
        d = np.maximum(d, A - gr)
        mm = np.full(len(X), m)
        ra = rn if rn is not None else grueso * 1.7
        dn = np.sqrt(mej) - ra * (1 - 0.65 * T)
        mm = np.where(dn < d, nervio, mm)
        return np.minimum(d * 0.75, dn), mm

    en_caja(P, p, lo, hi, f, 0.0)


def follaje_de(cen, rad, n, largo, ancho, sem=1, cuelga=0.5, sep=0.55, arriba=-0.35):
    """hojas repartidas por fuera de un montón de bolas: centro, hacia dónde apunta, hacia dónde mira y tamaño de cada una"""
    from scipy.spatial import cKDTree

    r = np.random.default_rng(sem)
    cen, rad = np.array(cen, float), np.array(rad, float)
    pes = rad ** 2 / (rad ** 2).sum()
    C, A, N, L = [], [], [], []
    i = r.choice(len(cen), n * 3, p=pes)
    v = r.normal(size=(n * 3, 3))
    v[:, 1] = np.where(v[:, 1] < arriba, -v[:, 1], v[:, 1])
    v /= np.linalg.norm(v, axis=1, keepdims=True)
    q = cen[i] + v * rad[i][:, None] * 1.02
    t = cKDTree(cen)
    di, ix = t.query(q, k=min(8, len(cen)))
    di, ix = di.reshape(len(q), -1), ix.reshape(len(q), -1)
    fuera = (di - rad[ix]).min(1) > -0.12 * rad[i]
    q, v = q[fuera], v[fuera]
    vis = None
    for k in range(len(q)):  # sin amontonarse
        if vis is not None and k % 64 == 0 and len(C) > 1:
            vis = cKDTree(np.array(C))
        if vis is None and len(C) > 1:
            vis = cKDTree(np.array(C))
        if vis is not None and vis.query(q[k])[0] < sep * ancho * 2:
            continue
        a = r.normal(size=3) + np.array([0, -cuelga * 2.2, 0]) + v[k] * 0.9
        a -= (a @ v[k]) * v[k] * 0.72
        a /= np.linalg.norm(a)
        nn = v[k] - (v[k] @ a) * a
        nn /= np.linalg.norm(nn) + 1e-9
        C.append(q[k] + a * largo * 0.25)
        A.append(a)
        N.append(nn)
        L.append(r.uniform(0.75, 1.2))
        if len(C) >= n:
            break
    return np.array(C), np.array(A), np.array(N), np.array(L), largo, ancho


def follaje(P, p, H, tonos, grueso=0.012, k=4, curvo=0.5, lejos=1.6):
    """la unión de todas esas hojas: solo cuentan las k más cercanas a cada punto"""
    from scipy.spatial import cKDTree

    C, A, N, L, largo, ancho = H
    pts = np.stack([v.ravel() for v in p], 1)
    di, ix = cKDTree(C).query(pts, k=k, distance_upper_bound=largo * lejos)
    B = np.cross(N, A)
    dd = np.full(len(pts), largo * 0.8)
    mm = np.full(len(pts), tonos[0])
    ton = np.array(tonos)[(azar(np.arange(len(C)), 3.0) * len(tonos)).astype(int) % len(tonos)]
    for j in range(k):
        ok = np.isfinite(di[:, j])
        if not ok.any():
            continue
        i = ix[ok, j]
        r = pts[ok] - C[i]
        u = (r * A[i]).sum(1) / (largo * 0.5 * L[i])
        v = (r * B[i]).sum(1)
        w = (r * N[i]).sum(1) + curvo * largo * 0.12 * u ** 2 - 0.18 * np.abs(v)
        an = ancho * L[i] * np.clip(1 - np.abs(u) ** 1.7, 0, 1) ** 0.75 * (1 - 0.22 * u)
        nerv = 0.45 * grueso * (np.abs(v) < 0.10 * ancho)
        d = np.maximum(np.maximum(np.abs(v) - an, np.abs(w) - grueso - nerv), (np.abs(u) - 1) * largo * 0.5) * 0.7
        g = d < dd[ok]
        q = np.flatnonzero(ok)[g]
        dd[q] = d[g]
        mm[q] = ton[i[g]]
    dd = dd.reshape(p[0].shape)
    P.m = np.where(dd < P.d, mm.reshape(p[0].shape), P.m).astype(np.int8)
    P.d = np.minimum(P.d, dd).astype(F)


def giro(a, r, y):
    return (r * np.cos(a), y, r * np.sin(a))


def corteza(x, y, z, a, k=1.0, n=11):
    """grietas a lo largo del tronco y anillos"""
    g = np.abs(np.sin(a * n + 1.4 * np.sin(y * 1.1 / k) + 0.6 * np.sin(y * 3.7 / k))) ** 0.55
    return g * (0.75 + 0.25 * np.abs(np.sin(y * 5.3 / k + 2 * np.sin(a * 3))))


def ruido3(p, k, s=0.0):
    x, y, z = p
    return (np.sin(x * k + 1.7 * np.sin(y * k * 0.7 + s)) + np.sin(y * k * 1.2 + 2.0 * np.sin(z * k * 0.8 + s)) + np.sin(z * k * 0.9 + 1.5 * np.sin(x * k * 0.6))) / 3


# ---------------------------------------------------------------- la ceiba: tronco gigante con raíces como paredes
_ALETAS = [(0.15, 3.2, 4.0), (1.18, 2.5, 3.1), (2.25, 3.35, 4.4), (3.3, 2.7, 3.4), (4.28, 3.3, 3.9), (5.3, 2.7, 3.0)]


def _setas(P, p, L):
    for (x0, y0, z0, r, a) in L:
        def f(q, x0=x0, y0=y0, z0=z0, r=r, a=a):
            u = (q[0] - x0) * np.cos(a) + (q[2] - z0) * np.sin(a)
            v = -(q[0] - x0) * np.sin(a) + (q[2] - z0) * np.cos(a)
            ro = np.hypot(u, v)
            alto = 0.42 * r * np.sqrt(np.clip(1 - (ro / r) ** 2, 0, 1))
            d = np.maximum(np.maximum(ro - r, q[1] - y0 - alto), y0 - 0.05 * r - q[1]) * 0.8
            return d, np.where(q[1] < y0 + 0.02 * r, HONGO2, np.where(np.sin(ro / r * 14) > 0.35, HONGO, FAM))
        en_caja(P, p, (x0 - 1.4 * r, y0 - r, z0 - 1.4 * r), (x0 + 1.4 * r, y0 + 1.3 * r, z0 + 1.4 * r), f)


def _bromelia(P, p, c, r, sem, flor=FRO):
    g = np.random.default_rng(sem)
    for j in range(13):
        a = j * 2.4 + g.uniform(-0.2, 0.2)
        h = 0.95 - 0.055 * j
        o = 0.35 + 0.06 * j
        b = np.array(c, float)
        hoja(P, p, curva(b, b + np.array([0.35 * o * np.cos(a), h * 0.75, 0.35 * o * np.sin(a)]) * r, b + np.array([o * 1.15 * np.cos(a), h * 0.62 + 0.10, o * 1.15 * np.sin(a)]) * r, 7), 0.115 * r, flor if j < 5 else (HJ2 if j % 2 else HJ), forma=lambda t: (1 - np.clip(t, 0, 1) ** 2.2), nervio=flor if j < 5 else TALLO, grueso=0.022 * r, margen=0.1 * r)


def ceiba(p):
    x, y, z = p
    P = Pieza(x.shape)
    cx = 0.22 * np.sin(y * 0.35)
    ro, a = np.hypot(x - cx, z), np.arctan2(z, x - cx)
    R = perfil(y, [-0.3, 0.5, 2, 5, 9, 13.2], [1.25, 1.05, 0.86, 0.74, 0.70, 0.80])
    R = R * (1 + 0.07 * np.sin(3 * a + 0.4 * y) + 0.04 * np.sin(5 * a - 0.3 * y))
    d = (ro - R) * 0.85
    for k, (ak, L, H) in enumerate(_ALETAS):
        u = x * np.cos(ak) + z * np.sin(ak)
        v = -x * np.sin(ak) + z * np.cos(ak)
        v = v - 0.20 * np.sin(u * 1.5 + k) * ss(0.8, 2.6, u)
        t = np.clip(u / L, 0, 1.2)
        alto = H * np.maximum(1 - t, 0) ** 1.65 + 0.16 * (1 - t) + 0.05
        e = 0.11 + 0.10 * np.clip(1 - y / 2.4, 0, 1) + 0.05 * (1 - t)
        q = smax(smax(np.abs(v) - e, (y - alto) * 0.55, 0.16), np.maximum(u - L, -u), 0.10)
        d = smin(d, q, 0.30)
    d = d + 0.045 * (1 - corteza(x, y, z, a, 1.0, 12)) + 0.012 * ruido3(p, 9)
    P.mas(d, CORT)
    n1 = ruido3(p, 1.9) + 0.4 * ruido3(p, 7, 1.0)
    P.m = np.where((n1 > 0.42 + 0.05 * y) | ((y < 0.55) & (n1 > -0.25)), MUSGO, np.where(n1 < -0.62, CORT2, P.m)).astype(np.int8)
    # lianas que suben enroscadas
    for (a0, vu, y0, y1, r, mat) in ((0.7, 0.62, 0.0, 13.2, 0.075, CORT2), (2.9, -0.50, 0.0, 13.2, 0.06, TALLO), (4.6, 0.33, 0.0, 13.2, 0.05, CORT2)):
        t = np.linspace(y0, y1, 26)
        rr = np.interp(t, [0, 0.5, 2, 5, 9, 13.2], [1.9, 1.25, 0.90, 0.78, 0.74, 0.84]) + 0.02
        pts = [(rr[i] * np.cos(a0 + vu * t[i]) + 0.22 * np.sin(t[i] * 0.35), t[i], rr[i] * np.sin(a0 + vu * t[i])) for i in range(len(t))]
        for i in range(len(pts) - 1):
            lo, hi = np.minimum(pts[i], pts[i + 1]) - 0.3, np.maximum(pts[i], pts[i + 1]) + 0.3
            en_caja(P, p, lo, hi, lambda q, i=i: (cap(q, pts[i], pts[i + 1], r) + 0.012 * np.sin(q[1] * 40), np.full(q[0].shape, mat)), 0.03)
        if mat == TALLO:  # la trepadora lleva hojas en corazón
            for i in range(1, len(pts) - 1):
                c = np.array(pts[i])
                s = np.array([c[0], 0, c[2]])
                s /= np.linalg.norm(s)
                for g in (-1, 1):
                    l = np.array([-s[2], 0, s[0]]) * g
                    hoja(P, p, curva(c, c + s * 0.22 + l * 0.10, c + s * 0.20 + l * 0.34 + np.array([0, -0.26, 0]), 6), 0.15, HJ2 if i % 3 else HJ4, forma=corazon, grueso=0.022, arriba=tuple(s), margen=0.12)
    _setas(P, p, [(1.02, 1.25, 0.55, 0.26, 0.5), (0.98, 1.62, 0.66, 0.20, 0.6), (1.06, 0.95, 0.42, 0.20, 0.4), (-0.75, 1.1, 0.86, 0.24, 2.3), (-0.80, 1.45, 0.72, 0.18, 2.4), (-0.62, 0.86, 0.98, 0.17, 2.1)])
    _bromelia(P, p, (0.35, 3.3, 0.72), 0.85, 3)
    _bromelia(P, p, (-0.62, 5.6, 0.42), 0.9, 4, FMO)
    _bromelia(P, p, (0.62, 7.9, 0.42), 0.8, 5)
    return P


# ---------------------------------------------------------------- copas y matorrales de hojas grandes
def _bolas(sem, n, rx, ry, rz, r0, r1, y0=0.0, plano=0.35):
    r = np.random.default_rng(sem)
    C, R = [], []
    for j in range(n):
        t, q = r.uniform(0, 2 * np.pi), np.sqrt(r.uniform(0, 1))
        h = np.sqrt(max(0, 1 - q * q))
        C.append((rx * q * np.cos(t), y0 + ry * h * r.uniform(-plano, 1.0), rz * q * np.sin(t)))
        R.append(r.uniform(r0, r1))
    return np.array(C), np.array(R)


COP_C, COP_R = _bolas(21, 34, 1.75, 0.85, 1.6, 0.42, 0.72)
COP_H = follaje_de(COP_C, COP_R, 760, 0.52, 0.125, 4, 0.55)


def copa(p):
    """un macizo de copa: 4.6 m de ancho; juntando varios se hace un árbol entero"""
    P = Pieza(p[0].shape)
    P.mas(motas(p, COP_C, COP_R * 0.90, 0.10) + 0.05 * ruido3(p, 9), HJ)
    follaje(P, p, COP_H, (HJ, HJ, HJ2, HJ3, HJ, HJ2), 0.028)
    return P


COPL_C, COPL_R = _bolas(8, 26, 1.7, 0.95, 1.7, 0.5, 0.82)


def copalejos(p):
    """la misma copa para verla de lejos y desde arriba: brócoli de hojas"""
    P = Pieza(p[0].shape)
    x, y, z = p
    P.mas(motas(p, COPL_C, COPL_R, 0.06) + 0.10 * np.sin(x * 11 + 2 * np.sin(z * 6)) * np.sin(y * 12 + z * 4) * np.sin(z * 11.5 + x * 3), HJ)
    n = ruido3(p, 2.3)
    P.m = np.where(n > 0.35, HJ2, np.where(n < -0.45, HJ3, HJ)).astype(np.int8)
    return P


MAT_C, MAT_R = _bolas(31, 26, 0.62, 0.62, 0.42, 0.17, 0.30, 0.30, 0.45)
MAT_H = follaje_de(MAT_C, MAT_R, 430, 0.30, 0.085, 6, 0.35)


def matorral(p):
    """arbusto redondo y tupido (donde se esconde la gente): 1.7 de ancho y 1.25 de alto"""
    P = Pieza(p[0].shape)
    P.mas(motas(p, MAT_C, MAT_R * 0.92, 0.05) + 0.02 * ruido3(p, 22), HJ)
    follaje(P, p, MAT_H, (HJ, HJ2, HJ2, HJ, HJ4, HJ3), 0.012)
    for j, (cx, cy, cz) in enumerate(((0.42, 0.78, 0.44), (-0.46, 0.62, 0.46), (0.06, 1.12, 0.28), (-0.22, 0.30, 0.60))):
        for k in range(5):
            a = k * 1.2566 + j
            P.mas(elip(p, (cx + 0.062 * np.cos(a), cy + 0.062 * np.sin(a), cz + 0.02), (0.050, 0.050, 0.022)), FRO if j % 2 else FAM, 0.004)
        P.mas(esf(p, (cx, cy, cz + 0.035), 0.030), FAM if j % 2 else HONGO, 0.002)
    return P


# ---------------------------------------------------------------- plantas del suelo
def helecho(p):
    P = Pieza(p[0].shape)
    r = np.random.default_rng(12)
    for j in range(15):
        a = j * 2.399 + r.uniform(-0.15, 0.15)
        o = r.uniform(0.75, 1.05) * (0.72 if j > 10 else 1)
        h = r.uniform(0.55, 0.85) if j <= 10 else r.uniform(0.95, 1.15)
        u = np.array([np.cos(a), 0, np.sin(a)])
        hoja(P, p, curva(u * 0.04, u * o * 0.42 + np.array([0, h * 1.25, 0]), u * o * 1.05 + np.array([0, h * 0.30, 0]), 12), 0.17, (HJ2, HJ, HJ2, HJ4)[j % 4], forma=pluma, grueso=0.0125, cortes=17, hondo=0.93, hueco=0.34, sesgo=0.35, doblez=0.22, rn=0.017, margen=0.10)
    for j in range(3):  # brotes enroscados
        a = 1.0 + j * 2.1
        c = np.array([0.10 * np.cos(a), 0.34 + 0.09 * j, 0.10 * np.sin(a)])
        P.mas(cap(p, (0, 0, 0), tuple(c), 0.022, 0.017), TALLO, 0.01)
        t = np.linspace(0, 3.6 * np.pi, 22)
        rr = 0.075 * (1 - t / (4.1 * np.pi))
        q = [(c[0] + np.cos(a) * (rr[i] * np.cos(t[i]) - rr[0]), c[1] + rr[i] * np.sin(t[i]), c[2] + np.sin(a) * (rr[i] * np.cos(t[i]) - rr[0])) for i in range(22)]
        P.mas(tira(p, q, list(np.linspace(0.018, 0.010, 22))), HJ4, 0.004)
    return P


def platanera(p):
    x, y, z = p
    P = Pieza(x.shape)
    a = np.arctan2(z, x)
    t = tira(p, [(0, -0.05, 0), (0.05, 0.8, 0), (0.0, 1.75, 0.03)], [0.23, 0.17, 0.12], 0.05)
    P.mas(t - 0.012 * np.abs(np.sin(a * 4 + y * 2.4)) ** 0.5, TALLO)
    P.m = np.where(np.sin(a * 4 + y * 2.4 + 1.0) * np.sin(y * 3.1) > 0.45, CORT2, P.m).astype(np.int8)
    r = np.random.default_rng(3)
    for j in range(9):
        b = j * 2.399 + 0.4
        o = r.uniform(1.15, 1.6) * (0.55 if j > 6 else 1)
        h = r.uniform(1.05, 1.5) if j <= 6 else 2.0
        u = np.array([np.cos(b), 0, np.sin(b)])
        c0 = np.array([0, 1.62 + 0.02 * j, 0]) + u * 0.05
        hoja(P, p, curva(c0, c0 + u * o * 0.45 + np.array([0, h, 0]), c0 + u * o * 1.25 + np.array([0, h * 0.12 - 0.15, 0]), 12), 0.31, (HJ2, HJ, HJ4, HJ2)[j % 4], forma=banana, grueso=0.019, cortes=(9 if j % 3 else 6), hondo=0.55 if j % 2 else 0.8, hueco=0.085, sesgo=0.30, doblez=0.42, rn=0.034, venas=0.002, margen=0.14)
    # el racimo y su flor morada
    P.mas(tira(p, [(0.05, 1.70, 0.05), (0.30, 1.95, 0.22), (0.42, 1.62, 0.32), (0.42, 0.98, 0.33)], [0.045, 0.04, 0.035, 0.03], 0.02), TALLO, 0.02)
    for i in range(5):
        for j in range(8):
            b = j * 0.785 + i * 0.4
            yy = 1.62 - i * 0.115
            c = np.array([0.42, yy, 0.325])
            u = np.array([np.cos(b), 0, np.sin(b)])
            P.mas(tira(p, [tuple(c + u * 0.05), tuple(c + u * 0.145 + np.array([0, 0.015, 0])), tuple(c + u * 0.17 + np.array([0, 0.115, 0]))], [0.022, 0.036, 0.013], 0.01), PLAT, 0.006)
    P.mas(elip(p, (0.42, 0.90, 0.33), (0.085, 0.15, 0.085)) + 0.006 * np.sin(np.arctan2(z - 0.33, x - 0.42) * 4 + y * 12), PLAT2, 0.01)
    return P


def monstera(p):
    P = Pieza(p[0].shape)
    r = np.random.default_rng(9)
    for j in range(12):
        a = j * 2.399 + r.uniform(-0.2, 0.2)
        o = 0.26 + 0.045 * j
        h = 1.28 - 0.082 * j
        u = np.array([np.cos(a), 0, np.sin(a)])
        c = u * o + np.array([0, h, 0])
        P.mas(tira(p, [tuple(u * 0.05), tuple(u * o * 0.55 + np.array([0, h * 0.72, 0])), tuple(c)], [0.026, 0.021, 0.017], 0.02), TALLO, 0.02)
        L = r.uniform(0.50, 0.66)
        hoja(P, p, curva(c - u * 0.07 + np.array([0, 0.015, 0]), c + u * L * 0.55 + np.array([0, 0.10, 0]), c + u * L * 0.95 + np.array([0, -0.30, 0]), 9), 0.33, (HJ, HJ2, HJ, HJ3)[j % 4], forma=corazon, grueso=0.014, cortes=5, hondo=0.62, hueco=0.20, sesgo=0.50, doblez=0.16, rn=0.018, venas=0.0015, margen=0.12)
    return P


def palma(p):
    x, y, z = p
    P = Pieza(x.shape)
    cx = 0.55 * np.sin(np.clip(y, 0, 7) * 0.24)
    ro, a = np.hypot(x - cx, z), np.arctan2(z, x - cx)
    R = perfil(y, [-0.2, 0.15, 0.7, 5.8, 6.3], [0.34, 0.27, 0.185, 0.145, 0.17])
    ani = np.abs(((y / 0.27) % 1) - 0.5) * 2
    P.mas(np.maximum((ro - R - 0.022 * ss(0.55, 1.0, ani)) * 0.8, y - 6.35), CORT)
    P.m = np.where((ruido3(p, 3.1) > 0.45) & (y < 3), MUSGO, P.m).astype(np.int8)
    c = np.array([0.55 * np.sin(6.2 * 0.24), 6.25, 0])
    P.mas(elip(p, tuple(c + [0, 0.25, 0]), (0.17, 0.55, 0.17)), TALLO, 0.05)
    r = np.random.default_rng(5)
    for j in range(17):
        b = j * 2.399
        o = r.uniform(2.1, 2.7) * (0.55 if j > 13 else 1)
        h = r.uniform(0.9, 1.7) if j <= 13 else 2.4
        u = np.array([np.cos(b), 0, np.sin(b)])
        c0 = c + [0, 0.45, 0]
        hoja(P, p, curva(c0, c0 + u * o * 0.45 + np.array([0, h, 0]), c0 + u * o + np.array([0, -h * 0.55 - (0.2 if j < 14 else -1.8), 0]), 13), 0.52, (HJ, HJ2, HJ, HJ3)[j % 4], forma=pluma, grueso=0.030, cortes=19, hondo=0.95, hueco=0.36, sesgo=0.75, doblez=0.42, rn=0.042, margen=0.2)
    for j in range(9):
        b = j * 0.7
        P.mas(esf(p, tuple(c + [0.20 * np.cos(b), -0.03 - 0.12 * (j % 3), 0.20 * np.sin(b)]), 0.095), FRO if j % 2 else HONGO, 0.01)
    return P


def heliconia(p):
    P = Pieza(p[0].shape)
    r = np.random.default_rng(2)
    for j in range(8):
        b = j * 2.399 + 0.5
        u = np.array([np.cos(b), 0, np.sin(b)])
        o, h = r.uniform(0.28, 0.55), r.uniform(1.35, 2.0)
        c0 = u * 0.10 + np.array([0, h * 0.38, 0])
        P.mas(cap(p, tuple(u * 0.05), tuple(c0), 0.032, 0.022), TALLO, 0.02)
        hoja(P, p, curva(c0, c0 + u * o * 0.35 + np.array([0, h * 0.62, 0]), c0 + u * o * 1.5 + np.array([0, h * 0.60, 0]), 10), 0.17, (HJ2, HJ, HJ3)[j % 3], forma=lanza, grueso=0.014, doblez=0.35, rn=0.020, venas=0.0015, margen=0.1)
    for (x0, z0, h, gi) in ((0.24, 0.30, 1.30, 0.3), (-0.32, 0.22, 1.05, 2.6), (0.02, -0.34, 1.5, 4.4)):  # espigas de picos rojos y amarillos
        P.mas(tira(p, [(x0 * 0.4, 0, z0 * 0.4), (x0 * 0.8, h * 0.6, z0 * 0.8), (x0, h + 0.55, z0)], [0.022, 0.020, 0.013]), FRO, 0.01)
        l = np.array([np.cos(gi), 0, np.sin(gi)])
        for k in range(7):
            s = 1 if k % 2 else -1
            c = np.array([x0 * (0.86 + 0.02 * k), h - 0.05 + 0.088 * k, z0 * (0.86 + 0.02 * k)])
            L = 0.25 - 0.022 * k
            P.mas(tira(p, [tuple(c), tuple(c + l * s * L * 0.5 + np.array([0, 0.03, 0])), tuple(c + l * s * L + np.array([0, 0.115, 0]))], [0.030, 0.042, 0.006], 0.01), FRO, 0.008)
            P.mas(tira(p, [tuple(c + l * s * L * 0.42 + np.array([0, 0.065, 0])), tuple(c + l * s * L * 1.0 + np.array([0, 0.132, 0]))], [0.017, 0.007], 0.01), FAM, 0.004)
    return P


def tronco(p):
    """tronco caído, hueco por una punta, con musgo, setas y helechitos: 3.6 de largo"""
    x, y, z = p
    P = Pieza(x.shape)
    cy = 0.34 + 0.03 * np.sin(x * 1.7)
    ro, a = np.hypot(y - cy, z - 0.05 * np.sin(x * 2.1)), np.arctan2(y - cy, z)
    R = 0.36 + 0.03 * np.sin(x * 1.3 + 1) + 0.02 * np.sin(3 * a)
    d = np.maximum((ro - R + 0.032 * (1 - np.abs(np.sin(a * 9 + 1.3 * np.sin(x * 2.2))) ** 0.5)) * 0.85, np.abs(x + 0.05 * np.sin(a * 5)) - 1.75 - 0.05 * np.sin(a * 7))
    P.mas(d, CORT2)
    P.menos(np.maximum(ro - 0.25 - 0.02 * np.sin(a * 5), 1.1 - x), 0.03, TIE)
    P.menos(np.maximum(ro - 0.20 - 0.02 * np.sin(a * 6), x + 1.55), 0.03, TIE)
    n = ruido3(p, 4.2)
    P.m = np.where((P.m == CORT2) & (y > cy + 0.10 + 0.16 * n), MUSGO, P.m).astype(np.int8)
    P.mas(cap(p, (-0.6, 0.55, 0.1), (-0.95, 0.98, 0.32), 0.10, 0.06) - 0.012 * np.abs(np.sin(y * 20)), CORT2, 0.06)
    for (x0, y0, z0, r) in ((0.35, 0.70, 0.16, 0.13), (0.55, 0.70, 0.08, 0.09), (0.18, 0.71, 0.04, 0.075), (-1.25, 0.66, 0.18, 0.11), (-1.42, 0.66, 0.05, 0.07)):  # setas rojas de lunares
        P.mas(cap(p, (x0, y0 - 0.12, z0), (x0, y0 + 0.07, z0), 0.30 * r + 0.008, 0.24 * r + 0.006), HONGO2, 0.01)
        s = np.hypot(np.hypot(x - x0, z - z0), (y - y0 - 0.05) * 1.15)
        P.mas(smax(s - r, y0 + 0.045 - y, 0.012) * 0.9, SETA)
        for k in range(7):
            b, e = k * 2.4, 0.35 + 0.09 * k
            P.mas(esf(p, (x0 + r * np.sin(e) * np.cos(b), y0 + 0.05 + r * np.cos(e) * 0.87, z0 + r * np.sin(e) * np.sin(b)), 0.15 * r), HONGO2, 0.002)
    _setas(P, p, [(0.9, 0.42, 0.37, 0.14, 1.5), (0.72, 0.30, 0.38, 0.11, 1.5), (1.10, 0.30, 0.36, 0.10, 1.5), (-0.3, 0.36, 0.38, 0.12, 1.5)])
    for (x0, s) in ((-0.15, 1), (1.42, 2), (-1.0, 3)):
        g = np.random.default_rng(s)
        for j in range(6):
            b = j * 1.05 + s
            u = np.array([np.cos(b), 0, np.sin(b)])
            c = np.array([x0, 0.66, -0.05])
            hoja(P, p, curva(c, c + u * 0.12 + np.array([0, 0.32, 0]), c + u * 0.36 + np.array([0, g.uniform(0.02, 0.16), 0]), 8), 0.072, HJ2, forma=pluma, grueso=0.009, cortes=9, hondo=0.9, hueco=0.36, sesgo=0.3, rn=0.011, margen=0.06)
    return P


# ---------------------------------------------------------------- el árbol gigante (el de verdad medía 23 m; aquí, 15.6)
def _pisos():
    r = np.random.default_rng(77)
    C, R = [], []
    n = 10
    for t in range(n):
        k = t / (n - 1)
        y = 3.3 + 11.2 * k ** 0.92
        rp = 3.95 * (1 - k) ** 0.86 + 0.18
        rb = 0.80 * (1 - k) + 0.40
        for vu, fr in ((1.0, 1.0), (0.62, 0.55)):
            m = max(1, int(2 * np.pi * rp * vu / (rb * 1.05)))
            for j in range(m):
                a = (j + r.uniform(-0.25, 0.25)) / m * 2 * np.pi + t * 0.7 + vu
                q = rp * vu * r.uniform(0.90, 1.08)
                C.append((q * np.cos(a), y - 0.30 * vu * (1 - k) + (0.45 if vu < 1 else 0) + r.uniform(-0.12, 0.12), q * np.sin(a)))
                R.append(rb * r.uniform(0.85, 1.12) * (1.1 if vu < 1 else 1))
    C.append((0, 14.75, 0))
    R.append(0.42)
    return np.array(C), np.array(R)


NAV_C, NAV_R = _pisos()
NAV_H = follaje_de(NAV_C, NAV_R, 5200, 0.56, 0.115, 8, 0.75, 0.5, -0.8)


def _navcopa(p):
    x, y, z = p
    ro = np.hypot(x, z)
    d = motas(p, NAV_C.astype(F), (NAV_R * 0.93).astype(F), 0.10, 5, 1.2)
    cono = np.maximum((ro - 3.3 * np.clip(1 - (y - 3.0) / 11.8, 0, 1) ** 0.9) * 0.8, np.maximum(3.0 - y, y - 14.6))
    return np.minimum(d, cono)


def arbolnav(p):
    x, y, z = p
    P = Pieza(x.shape)
    a = np.arctan2(z, x)
    ro = np.hypot(x, z)
    R = perfil(y, [-0.3, 0.3, 1.2, 3.5, 8, 14], [0.95, 0.80, 0.62, 0.54, 0.36, 0.10])
    d = (ro - R * (1 + 0.06 * np.sin(3 * a + 0.5 * y))) * 0.85
    for k in range(6):
        ak, L, H = k * 1.047 + 0.35, 1.75 + 0.25 * (k % 3), 1.5 + 0.3 * (k % 2)
        u, v = x * np.cos(ak) + z * np.sin(ak), -x * np.sin(ak) + z * np.cos(ak)
        v = v - 0.12 * np.sin(u * 2.1 + k)
        t = np.clip(u / L, 0, 1.2)
        q = smax(smax(np.abs(v) - 0.09 - 0.05 * (1 - t), (y - H * (1 - t) ** 2 - 0.12 * (1 - t) - 0.04) * 0.6, 0.10), np.maximum(u - L, -u), 0.08)
        d = smin(d, q, 0.20)
    P.mas(d + 0.035 * (1 - corteza(x, y, z, a, 0.8, 9)), CORT2)
    n = ruido3(p, 2.6)
    P.m = np.where((n > 0.40) & (y < 3.0), MUSGO, P.m).astype(np.int8)
    P.mas(_navcopa(p) + 0.07 * ruido3(p, 7.5), HJ3)
    follaje(P, p, NAV_H, (HJ, HJ, HJ3, HJ, HJ2, HJ3), 0.034)
    return P


def luces_arbol(n=1150):
    """dónde va cada bombilla: guirnaldas que bajan en espiral pegadas a las hojas; y dónde cuelgan las bolas grandes"""
    L, B = [], []
    vueltas = 13.0
    for i in range(n):
        s = (i + 0.5) / n
        k = 1 - (1 - s) ** 0.58
        y = 2.75 + 11.9 * k
        a = -vueltas * 2 * np.pi * k
        y += 0.20 * np.sin(a * 5) * (1 - k)  # la guirnalda hace ondas entre rama y rama
        rs = np.linspace(5.2, 0.0, 210)
        d = _navcopa((np.float32(rs * np.cos(a)), np.full(210, y, F), np.float32(rs * np.sin(a))))
        q = np.flatnonzero(d < -0.02)
        r = rs[q[0]] if len(q) else 0.1
        L.append((r + 0.10, a, y))
    # sin saltos hacia dentro entre rama y rama: la guirnalda va tensa
    r = np.array([q[0] for q in L])
    for _ in range(3):
        r = np.maximum(r, (np.roll(r, 1) + np.roll(r, -1)) / 2)
    P = [(round(float(r[i] * np.cos(L[i][1])), 3), round(float(L[i][2]), 3), round(float(r[i] * np.sin(L[i][1])), 3)) for i in range(n)]
    g = np.random.default_rng(4)
    for t in range(9):
        k = (t + 0.35) / 9
        y = 2.9 + 10.6 * k
        m = max(3, int(17 * (1 - k)) + 2)
        for j in range(m):
            a = (j + g.uniform(-0.2, 0.2)) / m * 2 * np.pi + t * 1.3
            rs = np.linspace(5.2, 0.0, 210)
            d = _navcopa((np.float32(rs * np.cos(a)), np.full(210, y, F), np.float32(rs * np.sin(a))))
            q = np.flatnonzero(d < -0.02)
            r0 = rs[q[0]] if len(q) else 0.2
            B.append((round(float((r0 + 0.05) * np.cos(a)), 3), round(float(y), 3), round(float((r0 + 0.05) * np.sin(a)), 3), round(float(0.17 + 0.15 * (1 - k) + g.uniform(-0.02, 0.03)), 3)))
    return P, B


# ---------------------------------------------------------------- mesetas de roca (tepuyes) que salen de la selva
def _borde(a, y, s):
    r = 6.6 * (1 + 0.20 * np.sin(2 * a + s) + 0.10 * np.sin(3 * a + 2 * s) + 0.05 * np.sin(5 * a + s))
    return r * np.interp(y, [0, 1.0, 2.2, 3.0, 5.4, 6.0, 6.3], [1.50, 1.26, 1.08, 1.01, 0.965, 0.975, 0.93])


TEP_C, TEP_R = None, None


def _matas_tepuy():
    r = np.random.default_rng(6)
    C, R = [], []
    for j in range(230):  # arriba
        a, q = r.uniform(0, 2 * np.pi), np.sqrt(r.uniform(0, 1)) * 0.95
        b = _borde(np.array([a]), np.array([6.3]), 0.7)[0]
        C.append((q * b * np.cos(a), 6.12 + r.uniform(-0.05, 0.12), q * b * np.sin(a)))
        R.append(r.uniform(0.28, 0.50))
    for j in range(420):  # falda
        a, y = r.uniform(0, 2 * np.pi), 2.3 * r.uniform(0.0, 1.0) ** 1.2
        q = _borde(np.array([a]), np.array([y]), 0.7)[0]
        C.append((q * np.cos(a), y, q * np.sin(a)))
        R.append(r.uniform(0.40, 0.72))
    return np.array(C, F), np.array(R, F)


TEP_C, TEP_R = _matas_tepuy()


def tepuy(p):
    x, y, z = p
    P = Pieza(x.shape)
    a, ro = np.arctan2(z, x), np.hypot(x, z)
    b = _borde(a, y, 0.7)
    onda = a * 13 + 1.6 * np.sin(a * 4) + 0.5 * np.sin(y * 0.8 + a * 7)
    grieta = np.abs(np.sin(onda)) ** 0.35 * (0.55 + 0.45 * np.abs(np.sin(onda * 0.37 + 0.6)) ** 0.5)
    repisa = ss(0.35, 0.0, np.abs(y - 4.35 - 0.35 * np.sin(a * 3))) + 0.6 * ss(0.2, 0.0, np.abs(y - 3.2 - 0.2 * np.sin(a * 5 + 1)))
    b = b - 0.62 * (1 - grieta) + 0.16 * repisa + 0.05 * ruido3(p, 3.4)
    P.mas(np.maximum((ro - b) * 0.55, y - 6.05 - 0.10 * np.sin(x * 1.1) * np.sin(z * 0.9)), ROC)
    P.m = np.where(np.sin(y * 1.6 + 0.9 * np.sin(a * 5) + 0.7 * np.sin(a * 17)) > 0.30, ROC2, P.m).astype(np.int8)
    for (ac, an) in ((1.55, 0.055), (0.75, 0.032), (2.6, 0.03)):  # cascadas
        q = np.abs((a - ac + np.pi) % (2 * np.pi) - np.pi + 0.012 * np.sin(y * 3)) * ro
        P.mas(np.maximum(np.maximum(q - an * 6, (ro - b - 0.10 - 0.05 * np.sin(q * 26)) * 0.6), np.maximum(y - 6.15, 1.5 - y)), ESP)
    P.mas(motas(p, TEP_C, TEP_R, 0.12, 4, 1.0) + 0.06 * np.sin(x * 8) * np.sin(y * 9) * np.sin(z * 8.5), HJ)
    n = ruido3(p, 1.7)
    P.m = np.where(P.m == HJ, np.where(n > 0.35, HJ2, np.where(n < -0.4, HJ3, HJ)), P.m).astype(np.int8)
    return P


FIG = {'ceiba': ceiba, 'copa': copa, 'copalejos': copalejos, 'matorral': matorral, 'helecho': helecho, 'platanera': platanera, 'monstera': monstera, 'palma': palma, 'heliconia': heliconia,
       'tronco': tronco, 'arbolnav': arbolnav, 'tepuy': tepuy}
# las mismas plantas con menos triángulos, para el fondo (de lejos no se nota y la escena va mucho más ligera)
FIG.update({'ceibal': ceiba, 'copamini': copalejos, 'helechol': helecho, 'plataneral': platanera, 'palmal': palma, 'matorrall': matorral, 'monsteral': monstera})
PARTES = {
    'ceiba': {'esc': 5.0, 'cajas': [((-3.5, -0.15, -3.5), (3.5, 4.4, 3.5), 5.5, 70000), ((-1.7, 4.4, -1.7), (1.7, 13.2, 1.7), 5.5, 52000)]},
    'copa': {'esc': 3.0, 'cajas': [((-2.75, -1.2, -2.6), (2.75, 2.0, 2.6), 4.6, 30000)]},
    'copalejos': {'esc': 5.0, 'cajas': [((-2.7, -1.0, -2.7), (2.7, 2.0, 2.7), 7.0, 5200)]},
    'matorral': {'esc': 1.6, 'cajas': [((-1.05, -0.05, -0.85), (1.05, 1.42, 0.85), 1.9, 26000)]},
    'helecho': {'esc': 1.6, 'cajas': [((-1.35, -0.03, -1.35), (1.35, 1.35, 1.35), 2.0, 30000)]},
    'platanera': {'esc': 2.6, 'cajas': [((-2.15, -0.05, -2.15), (2.15, 3.4, 2.15), 3.0, 26000)]},
    'monstera': {'esc': 1.8, 'cajas': [((-1.55, -0.03, -1.55), (1.55, 1.6, 1.55), 2.2, 24000)]},
    'palma': {'esc': 4.5, 'cajas': [((-2.5, -0.1, -2.9), (3.6, 9.0, 2.9), 4.8, 30000)]},
    'heliconia': {'esc': 2.0, 'cajas': [((-1.1, -0.03, -1.1), (1.1, 2.5, 1.1), 2.3, 20000)]},
    'tronco': {'esc': 2.0, 'cajas': [((-1.95, -0.06, -0.62), (1.95, 1.22, 0.66), 1.9, 44000)]},
    'arbolnav': {'esc': 6.0, 'cajas': [((-5.4, -0.1, -5.4), (5.4, 15.4, 5.4), 7.0, 150000)]},
    'tepuy': {'esc': 14.0, 'cajas': [((-12.8, -0.3, -12.8), (12.8, 7.1, 12.8), 17.0, 42000)]},
}
PARTES.update({
    'ceibal': {'esc': 5.0, 'cajas': [((-3.5, -0.15, -3.5), (3.5, 13.2, 3.5), 9.0, 11000)]},
    'copamini': {'esc': 6.0, 'cajas': [((-2.7, -1.0, -2.7), (2.7, 2.0, 2.7), 11.0, 900)]},
    'helechol': {'esc': 1.6, 'cajas': [((-1.35, -0.03, -1.35), (1.35, 1.35, 1.35), 2.6, 7000)]},
    'plataneral': {'esc': 2.6, 'cajas': [((-2.15, -0.05, -2.15), (2.15, 3.4, 2.15), 3.6, 8000)]},
    'palmal': {'esc': 4.5, 'cajas': [((-2.5, -0.1, -2.9), (3.6, 9.0, 2.9), 5.6, 9000)]},
    'matorrall': {'esc': 1.6, 'cajas': [((-1.05, -0.05, -0.85), (1.05, 1.42, 0.85), 2.4, 6500)]},
    'monsteral': {'esc': 1.8, 'cajas': [((-1.55, -0.03, -1.55), (1.55, 1.6, 1.55), 2.8, 6000)]},
})
TEXTURA = {'ceiba': 150, 'tronco': 300}
PLANAS = {}
ARRIBA = {'copa': 0.24, 'copalejos': 0.26, 'matorral': 0.20, 'helecho': 0.18, 'platanera': 0.18, 'monstera': 0.18, 'palma': 0.20, 'heliconia': 0.16, 'arbolnav': 0.20, 'ceiba': 0.12, 'tronco': 0.16, 'tepuy': 0.12}
for _k, _o in (('ceibal', 'ceiba'), ('copamini', 'copalejos'), ('helechol', 'helecho'), ('plataneral', 'platanera'), ('palmal', 'palma'), ('matorrall', 'matorral'), ('monsteral', 'monstera')):
    ARRIBA[_k] = ARRIBA[_o]
VETEADO = {}
BARNIZ = {}

if __name__ == '__main__':
    import json
    import os

    L, B = luces_arbol()
    r = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'src', 'motor', 'mundos', 'arbolnav.json')
    json.dump({'luces': L, 'bolas': B}, open(r, 'w'), separators=(',', ':'))
    print(len(L), 'luces', len(B), 'bolas', os.path.getsize(r) // 1024, 'KB')
