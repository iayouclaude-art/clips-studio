# Esculturas del reino de Wei (vídeo 12): palacio, salón, carro, taller y jardín. Las usa esculpir.py.
import numpy as np

from barro import F, Pieza, cajar, cap, elip, esf, espiral, flores, motas, perfil, poli2, segm2, smax, ss, tira

ORO, LACA, JADE, PIEDRA, MADERA, COBRE, HIERRO, PAPEL, FLOR, TRONCO, AZUL, FUEGO1, FUEGO2, FUEGO3, NUBE, SOL, PAN, OSC, BRONCE, TEJA, PETALO, HOJAV = range(22)
# cada material: hueco, sombra, medio, luz
COLOR = {
    ORO: ('#4a2010', '#a8641c', '#eab040', '#ffe9a0'), LACA: ('#3c0a10', '#8a1c1c', '#c8322a', '#f47a58'), JADE: ('#0e3230', '#1f6a5e', '#3fa68c', '#a8ecd0'),
    PIEDRA: ('#5a4e54', '#a49890', '#e2d8c8', '#fffaf0'), MADERA: ('#2e1610', '#6a3a20', '#ac6a38', '#e8ac68'), COBRE: ('#3c140c', '#8e401c', '#dc7c34', '#ffc484'),
    HIERRO: ('#161218', '#342c36', '#5c525e', '#a89cae'), PAPEL: ('#8a6a3c', '#d8b878', '#fbe6b4', '#fff8e0'), FLOR: ('#9c3c66', '#e07aa2', '#ffb0ca', '#ffeaf0'),
    TRONCO: ('#24141c', '#4c2c2c', '#7c4c3c', '#b8805c'), AZUL: ('#0c2444', '#1c4c7c', '#3484b4', '#94d8ec'), FUEGO1: ('#ffb030', '#ffd050', '#fff090', '#fffce0'),
    FUEGO2: ('#e05010', '#ff8420', '#ffa838', '#ffd878'), FUEGO3: ('#a02010', '#d83c18', '#ff6828', '#ff9c50'), NUBE: ('#8c8478', '#d4c8b4', '#fdf6e6', '#ffffff'),
    SOL: ('#6a1410', '#b4281c', '#ec4a30', '#ff9c70'), PAN: ('#8a5418', '#cc9030', '#f2c250', '#ffe898'), OSC: ('#120a10', '#22141c', '#34202a', '#4c303a'),
    BRONCE: ('#10302c', '#28604e', '#4e967a', '#b8dcb0'), TEJA: ('#0c3038', '#1c6068', '#36989a', '#a0e4d8'), HOJAV: ('#0e3a2c', '#1f6a40', '#46a052', '#a8dc78'),
    PETALO: ('#e088a8', '#ffb8cc', '#ffe0ea', '#ffffff'),
}
ARRIBA = {'cerezo': 0.2, 'escalera': 0.05, 'linterna': 0.14}


class Relieve:
    """dibujo tallado en una tabla: capas con altura y color, cada una con el canto redondeado"""

    def __init__(s, forma, m):
        s.h = np.zeros(forma, F)
        s.m = np.full(forma, m, np.int8)

    def capa(s, d, alto, m, canto=0.014):
        """d = distancia en el plano (negativa dentro)"""
        q = alto * np.sqrt(ss(0, canto, -d))
        s.m = np.where((d < 0) & (q >= s.h * 0.999), m, s.m).astype(np.int8)
        s.h = np.where(d < 0, np.maximum(s.h, q), s.h).astype(F)

    def linea(s, d, ancho, alto, m):
        s.capa(np.abs(d) - ancho, alto, m, ancho)


def petalos(P, ro, th, y, y0, y1, r0, bal, n, fase, m):
    u = (th / (2 * np.pi) * n + fase) % 1 - 0.5
    t = np.clip((y - y0) / (y1 - y0), 0, 1)
    borde = np.sqrt(np.clip(1 - np.abs(2 * u) ** 2.2, 0, 1))
    r = r0 + bal * np.sin(np.pi * np.clip(0.15 + t * 0.85, 0, 1)) * (0.4 + 0.6 * borde)
    P.mas(np.maximum(np.maximum(ro - r, y - y0 - (y1 - y0) * (0.35 + 0.65 * borde)), y0 - y) * 0.8, m)


def giro_nube(x, y, cx, cy, r, s=1.0):
    """voluta de nube: devuelve (disco, surco en espiral)"""
    q = np.hypot(x - cx, y - cy)
    a = np.arctan2(y - cy, (x - cx) * s) / (2 * np.pi)
    v = np.abs(((q / (r * 0.42) - a) % 1) - 0.5) * 2
    return q - r, (0.82 - v) * r * 0.21


def cabezad(P, t, n, b, k, m=ORO):
    """cabeza de dragón: t hacia delante, n hacia arriba, b a un lado; k = tamaño"""
    q = (t / k, n / k, np.abs(b) / k)
    d = lambda v: v * k  # noqa: E731
    P.mas(d(elip(q, (0, 0, 0), (0.14, 0.105, 0.105))), m, 0.02 * k)
    P.mas(d(elip(q, (0.17, 0.0, 0), (0.14, 0.066, 0.08))), m, 0.04 * k)
    P.mas(d(elip(q, (0.15, -0.098, 0), (0.14, 0.03, 0.058))), m, 0.015 * k)
    P.menos(d(elip(q, (0.23, -0.062, 0), (0.15, 0.02, 0.10))), 0.006 * k, SOL)
    P.mas(d(esf(q, (0.285, 0.035, 0.036), 0.036)), m, 0.02 * k)
    P.mas(d(cap(q, (0.25, -0.03, 0.055), (0.245, -0.085, 0.052), 0.014, 0.004)), NUBE)
    P.mas(d(cap(q, (0.02, 0.09, 0.05), (0.13, 0.088, 0.088), 0.03, 0.018)), m, 0.015 * k)
    P.mas(d(esf(q, (0.088, 0.052, 0.082), 0.034)), NUBE)
    P.mas(d(esf(q, (0.108, 0.054, 0.104), 0.019)), OSC)
    P.mas(d(tira(q, [(-0.03, 0.09, 0.05), (-0.13, 0.18, 0.08), (-0.27, 0.20, 0.10), (-0.33, 0.27, 0.12)], [0.03, 0.024, 0.017, 0.006])), PAN, 0.01 * k)
    P.mas(d(cap(q, (-0.13, 0.18, 0.08), (-0.17, 0.28, 0.10), 0.018, 0.005)), PAN, 0.01 * k)
    for (n0, b0, n1, b1, f) in ((0.07, 0.03, 0.10, 0.02, 0.30), (0.02, 0.09, 0.05, 0.17, 0.30), (-0.05, 0.09, -0.07, 0.18, 0.27), (-0.10, 0.04, -0.17, 0.09, 0.22)):
        P.mas(d(tira(q, [(-0.05, n0, b0), (-0.17, (n0 + n1) / 2 + 0.01, (b0 + b1) / 2 + 0.03), (-f, n1, b1)], [0.05, 0.036, 0.005])), JADE, 0.01 * k)
    P.mas(d(tira(q, [(0.26, 0.0, 0.06), (0.33, 0.03, 0.15), (0.24, 0.10, 0.24), (0.12, 0.08, 0.30)], [0.017, 0.013, 0.010, 0.004])), PAN, 0.008 * k)
    P.mas(d(tira(q, [(0.20, -0.115, 0.02), (0.17, -0.18, 0.03), (0.10, -0.23, 0.02)], [0.024, 0.017, 0.004])), JADE, 0.008 * k)


def escamas(s, psi, paso=0.055, n=9):
    """escamas a tresbolillo: s a lo largo, psi alrededor (rad)"""
    f = np.floor(s / paso)
    u = (psi / (2 * np.pi) * n + 0.5 * (f % 2)) % 1 - 0.5
    v = s / paso - f
    return np.clip(1 - np.hypot(u * 1.7, v * 0.9), 0, 1)


# ---------------------------------------------------------------- salón: columna con dragón, biombo, brasero, llama
def columna(p):
    x, y, z = p
    ro, th = np.hypot(x, z), np.arctan2(z, x)
    P = Pieza(x.shape)
    fon = np.clip(espiral(th / (2 * np.pi) * 7 * 0.32, y, 0.32), 0, 0.1)
    P.mas(np.maximum(ro - 0.335 - 0.008 * ss(0.03, 0.012, fon), np.abs(y - 3.1) - 3.1), LACA)
    P.mas(np.maximum(ro - perfil(y, [0, 0.07, 0.10, 0.2, 0.34], [0.55, 0.55, 0.50, 0.46, 0.36]), np.abs(y - 0.17) - 0.17), PIEDRA)
    petalos(P, ro, th, y, 0.09, 0.30, 0.46, 0.05, 14, 0, PIEDRA)
    petalos(P, ro, th, y, 0.20, 0.42, 0.39, 0.045, 14, 0.5, ORO)
    for (a, b) in ((0.44, 0.66), (5.42, 5.86)):
        c = (a + b) / 2
        nub = espiral(th / (2 * np.pi) * 11 * 0.21, y - a, 0.21)
        P.mas(np.maximum(ro - 0.352, np.abs(y - c) - (b - a) / 2), JADE)
        P.mas(np.maximum(np.maximum(ro - 0.372, np.abs(y - c) - (b - a) / 2), nub - 0.018), ORO, 0.005)
        for yy in (a, b):
            P.mas(np.hypot(ro - 0.355, y - yy) - 0.026, ORO, 0.005)
    # el dragón de oro que sube dando vueltas
    R, y0, giros = 0.415, 1.05, 2.55
    b = 3.75 / (giros * 2 * np.pi)
    fin = giros * 2 * np.pi
    a0 = np.pi / 2 + 0.75 - fin  # la cabeza acaba mirando a la sala
    n = np.round(((y - y0) / b - (th - a0)) / (2 * np.pi))
    f = th - a0 + 2 * np.pi * n
    f = f + (y - y0 - b * f) * b / (R * R + b * b)
    f = np.clip(f, 0, fin)
    L = np.hypot(R, b)
    er = (np.cos(f + a0), np.sin(f + a0))
    dx, dy, dz = x - R * er[0], y - y0 - b * f, z - R * er[1]
    u = dx * er[0] + dz * er[1]
    w = (dx * er[1] * b - dz * er[0] * b + dy * R) / L
    d = np.sqrt(dx * dx + dy * dy + dz * dz)
    psi = np.arctan2(w, u)
    s = f * L
    gr = 0.028 + 0.082 * ss(0, 5.5, f) - 0.022 * ss(fin - 2.2, fin, f)
    cresta = 0.055 * np.abs(np.sin(s / 0.075 * np.pi / 2)) ** 0.7 * np.exp(-((psi - 0.75) / 0.20) ** 2)
    P.mas((d - gr - 0.013 * escamas(s, psi)) * 0.8, ORO)
    P.mas(np.maximum(d - gr - cresta - 0.004, 0.03 - cresta) * 0.6, JADE)
    pt = lambda g, r, dyy: (r * np.cos(g + a0), y0 + b * g + dyy, r * np.sin(g + a0))  # noqa: E731
    for g, sy in ((3.9, 1), (6.4, -1), (10.6, 1), (13.0, -1)):
        k, pie = pt(g + 0.30, 0.47, 0.20 * sy), pt(g + 0.72, 0.43, 0.25 * sy)
        P.mas(tira(p, [pt(g, 0.44, 0), k, pie], [0.07, 0.05, 0.035], 0.02), ORO, 0.03)
        for j in (-1, 0, 1):
            P.mas(tira(p, [pie, pt(g + 0.92, 0.46, (0.25 + 0.075 * j) * sy + 0.03 * j), pt(g + 1.02, 0.40, (0.24 + 0.10 * j) * sy + 0.04 * j)], [0.026, 0.02, 0.005]), ORO, 0.01)
    c = pt(fin, R, 0)
    T = np.array([-np.sin(fin + a0) * 0.80, 0.18, np.cos(fin + a0) * 0.80]) + np.array([np.cos(fin + a0), 0, np.sin(fin + a0)]) * 0.62
    T /= np.linalg.norm(T)
    N = np.array([0, 1, 0]) - T * T[1]
    N /= np.linalg.norm(N)
    B = np.cross(T, N)
    o = np.array(c) + T * 0.12
    P.mas(cap(p, pt(fin - 0.25, R, 0), o, 0.088, 0.095), ORO, 0.03)
    v = (x - o[0], y - o[1], z - o[2])
    pr = lambda e: (v[0] * e[0] + v[1] * e[1] + v[2] * e[2]).astype(F)  # noqa: E731
    cabezad(P, pr(T), pr(N), pr(B), 1.55)
    return P


def _nubes2(R, U, v, L, alto, m, m2=None):
    for cx, cy, r, s in L:
        d, sur = giro_nube(U, v, cx, cy, r, s)
        R.capa(d, alto, m)
        R.capa(np.maximum(d + r * 0.10, sur), alto + 0.012, m2 if m2 is not None else m, 0.008)


def biombo(p):
    x, y, z = p
    P = Pieza(x.shape)
    for k in range(5):
        g = (1 if k % 2 else -1) * 0.2
        cx, cz = (k - 2) * 1.2, (0.16 if k % 2 else 0.0)
        c, s = np.cos(g), np.sin(g)
        u = c * (x - cx) - s * (z - cz)
        w = s * (x - cx) + c * (z - cz)
        fuera = np.maximum(np.maximum(np.abs(u) - 0.62, np.abs(y - 1.77) - 1.75), np.abs(w) - 0.16)
        if float(fuera.min()) > 0.3:
            P.mas(fuera, LACA)
            continue
        U, v = u + (k - 2) * 1.24, y
        R = Relieve(x.shape, PAN)
        # pan de oro en cuadros
        gu, gv = np.abs((U / 0.31) % 1 - 0.5), np.abs((v / 0.31) % 1 - 0.5)
        R.h += 0.006 * ss(0.5, 0.485, np.maximum(gu, gv))
        # sol y grullas
        R.capa(np.hypot(U - 1.55, v - 2.72) - 0.33, 0.03, SOL, 0.05)
        R.linea(np.hypot(U - 1.55, v - 2.72) - 0.37, 0.012, 0.03, ORO)
        for (gx, gy, e) in ((-1.75, 2.85, 1.0), (-1.05, 2.45, 0.75), (2.45, 2.2, 0.7)):
            X, Y = (U - gx) / e, (v - gy) / e
            ala = np.minimum(np.minimum(segm2(X, Y, (0, 0.02), (-0.2, 0.17)), segm2(X, Y, (-0.2, 0.17), (-0.42, 0.13))) - 0.055,
                             np.minimum(segm2(X, Y, (0.02, 0.02), (0.16, 0.2)), segm2(X, Y, (0.16, 0.2), (0.34, 0.24))) - 0.055)
            R.capa(ala * e, 0.026, NUBE)
            R.capa(np.maximum(ala, np.minimum(np.abs(X + 0.42), np.abs(X - 0.34)) - 0.10) * e, 0.03, OSC)
            R.capa((np.hypot(X / 1.9, Y + 0.0) - 0.055) * e, 0.036, NUBE, 0.03)
            R.capa((np.minimum(segm2(X, Y, (0.08, 0.0), (0.27, 0.05)), segm2(X, Y, (0.27, 0.05), (0.36, 0.02))) - 0.018) * e, 0.036, NUBE)
            R.capa((np.hypot(X - 0.27, Y - 0.07) - 0.022) * e, 0.042, SOL)
            R.capa((segm2(X, Y, (-0.1, -0.01), (-0.34, -0.05)) - 0.012) * e, 0.03, OSC)
        # montañas en tres filas, con filo de oro y vetas
        for m, (base, amp, f, ph, mat) in enumerate(((1.75, 0.62, 1.35, 0.4, AZUL), (1.30, 0.62, 1.75, 2.1, JADE), (0.95, 0.42, 2.3, 0.9, JADE))):
            hm = base + amp * (1 - np.abs(np.sin(U * f + ph)) ** 0.8) * (0.75 + 0.25 * np.sin(U * 0.9 + m * 2)) + 0.05 * np.abs(np.sin(U * 9 + m))
            d = (v - hm) * 0.6
            R.capa(d, 0.018 + 0.016 * m, mat, 0.03)
            veta = np.abs(np.sin((hm - v) * 13 + 2.2 * np.sin(U * f * 2 + ph)))
            R.capa(np.maximum(d + 0.05, veta - 0.10) * 0.1, 0.026 + 0.016 * m, mat, 0.006)
            R.linea(d, 0.013, 0.030 + 0.016 * m, ORO)
        # pinos en las laderas
        for (tx, ty, e) in ((-2.35, 1.35, 1.0), (-0.75, 1.42, 0.8), (0.95, 1.3, 0.9), (2.5, 1.4, 1.0)):
            X, Y = (U - tx) / e, (v - ty) / e
            R.capa((np.minimum(segm2(X, Y, (0, -0.3), (0.06, 0.1)), segm2(X, Y, (0.06, 0.1), (-0.04, 0.45))) - 0.028) * e, 0.062, TRONCO)
            for (ax, ay, ar) in ((-0.18, 0.12, 0.2), (0.22, 0.24, 0.2), (-0.12, 0.42, 0.18), (0.05, 0.58, 0.15)):
                ab = np.hypot((X - ax), (Y - ay) * 2.1) - ar - 0.018 * np.sin(np.arctan2(Y - ay, X - ax) * 9)
                R.capa(ab * e * 0.6, 0.075, JADE, 0.03)
                R.capa(np.maximum(ab + 0.03, np.abs(((np.arctan2((Y - ay) * 2.1 + 0.2, X - ax) * 5) % 1) - 0.5) - 0.16) * 0.1 * e, 0.084, BRONCE, 0.005)
        # mar de nubes y olas
        _nubes2(R, U, v, [(i * 0.62 - 3.0 + 0.2 * (i % 2), 1.0 + 0.10 * np.sin(i * 2.3), 0.15 + 0.04 * (i % 3), 1 if i % 2 else -1) for i in range(11)], 0.066, NUBE, ORO)
        _nubes2(R, U, v, [(i * 0.62 - 2.75, 0.86 + 0.06 * np.cos(i * 1.7), 0.17 + 0.03 * (i % 2), -1 if i % 2 else 1) for i in range(11)], 0.078, NUBE, ORO)
        R.capa(v - 0.74, 0.07, AZUL, 0.02)
        for fila in range(4):
            yy = 0.70 - fila * 0.15
            q = np.hypot((U / 0.36 + 0.5 * (fila % 2)) % 1 * 0.36 - 0.18, v - yy + 0.12)
            R.capa(np.maximum(q - 0.18, v - 0.78), 0.074 + 0.008 * fila, AZUL, 0.01)
            for r in (0.165, 0.118, 0.07):
                R.capa(np.maximum(np.abs(q - r) - 0.011, v - 0.78), 0.084 + 0.008 * fila, NUBE, 0.006)
        # marco de laca con filete de oro y esquinas
        m2 = np.maximum(np.abs(u) - 0.62, np.abs(y - 1.77) - 1.75)
        R.capa(-(m2 + 0.085), 0.115, LACA, 0.02)
        R.linea(m2 + 0.095, 0.014, 0.125, ORO)
        R.linea(m2 + 0.03, 0.010, 0.125, ORO)
        esq = np.hypot(np.abs(u) - 0.53, np.abs(y - 1.77) - 1.66)
        R.capa(np.maximum(esq - 0.13, m2), 0.13, ORO, 0.02)
        d = np.maximum(np.maximum(m2, (w - 0.03 - R.h) * 0.7), -w - 0.05)
        P.m = np.where(d < P.d, R.m, P.m).astype(np.int8)
        P.d = np.minimum(P.d, d).astype(F)
        for ys in (0.5, 1.75, 3.0):
            P.mas(np.maximum(np.hypot(u - 0.625, w - 0.03) - 0.035, np.abs(y - ys) - 0.10), ORO)
    return P


def brasero(p):
    x, y, z = p
    ro, th = np.hypot(x, z), np.arctan2(z, x)
    P = Pieza(x.shape)
    P.mas(np.maximum(ro - perfil(y, [0, 0.05, 0.08, 0.16, 0.24, 0.34], [0.33, 0.33, 0.27, 0.17, 0.085, 0.06]), np.abs(y - 0.17) - 0.17), BRONCE)
    petalos(P, ro, th, y, 0.05, 0.19, 0.22, 0.05, 10, 0, ORO)
    P.mas(np.maximum(ro - 0.05, np.abs(y - 0.6) - 0.45), BRONCE)
    # serpiente enroscada en el pie
    b = 0.115 / (2 * np.pi) * 1.6
    n = np.round(((y - 0.32) / b - th) / (2 * np.pi))
    f = np.clip(th + 2 * np.pi * n, 0, 15.5)
    q = np.sqrt((x - 0.075 * np.cos(f)) ** 2 + (y - 0.32 - b * f) ** 2 + (z - 0.075 * np.sin(f)) ** 2)
    P.mas(q - 0.034, ORO, 0.006)
    for yy, r in ((0.36, 0.085), (0.90, 0.09), (0.98, 0.075)):
        P.mas(np.hypot(ro - r * 0.7, y - yy) - 0.035, ORO, 0.01)
    taz = perfil(y, [0.95, 1.02, 1.12, 1.24, 1.32], [0.07, 0.19, 0.30, 0.355, 0.40])
    P.mas(smax(np.maximum(ro - taz, np.abs(y - 1.135) - 0.185), -(np.maximum(ro - taz + 0.05, 1.10 - y)), 0.01) * 0.8, BRONCE)
    petalos(P, ro, th, y, 0.99, 1.20, 0.27, 0.05, 12, 0, ORO)
    nub = espiral(th / (2 * np.pi) * 14 * 0.16, y - 1.18, 0.16)
    P.mas(np.maximum(np.maximum(np.abs(ro - taz) - 0.014, np.abs(y - 1.26) - 0.055), nub - 0.013), ORO, 0.004)
    P.mas(np.hypot(ro - 0.40, y - 1.32) - 0.026, ORO, 0.006)
    for k in range(9):
        a = k * 2.4
        P.mas(elip(p, (0.2 * np.cos(a) * (k % 3) / 2, 1.27, 0.2 * np.sin(a) * (k % 3) / 2), (0.09, 0.06, 0.08)), OSC if k % 3 else FUEGO3, 0.01)
    return P


def llama(p):
    x, y, z = p
    P = Pieza(x.shape)
    L = [(0, 0, 0.74, 0.115, 0.03), (0.10, 0.05, 0.50, 0.085, 0.08), (-0.11, 0.03, 0.56, 0.085, -0.07), (0.02, -0.11, 0.46, 0.08, 0.05), (-0.02, 0.12, 0.44, 0.08, -0.05), (0.17, -0.05, 0.30, 0.06, 0.09), (-0.18, -0.05, 0.34, 0.06, -0.09)]
    for (cx, cz, h, r, cu) in L:
        pts = [(cx * 0.8, 0.02, cz * 0.8), (cx + cu * 0.5, h * 0.3, cz), (cx - cu * 0.5, h * 0.62, cz), (cx + cu, h, cz)]
        P.mas(tira(p, pts, [r * 0.85, r * 1.12, r * 0.6, 0.006], 0.05), FUEGO2, 0.05)
    P.d = (P.d + 0.008 * np.sin(np.arctan2(z, x) * 5 + y * 14)).astype(F)
    q = np.hypot(x, z)
    P.m = np.where(y + 0.9 * q < 0.27, FUEGO1, np.where(y + 0.5 * q < 0.44, FUEGO2, FUEGO3)).astype(np.int8)
    return P


# ---------------------------------------------------------------- palacio: pilar, ménsula, puerta, escalera, barandilla, farol, pebetero, dragón del tejado
def pilar(p):
    x, y, z = p
    ro, th = np.hypot(x, z), np.arctan2(z, x)
    P = Pieza(x.shape)
    P.mas(np.maximum(ro - perfil(y, [0, 2, 5.1], [0.275, 0.285, 0.26]), np.abs(y - 2.55) - 2.55), LACA)
    P.mas(np.maximum(ro - perfil(y, [0, 0.08, 0.11, 0.22, 0.32], [0.46, 0.46, 0.42, 0.38, 0.30]), np.abs(y - 0.16) - 0.16), PIEDRA)
    petalos(P, ro, th, y, 0.09, 0.30, 0.38, 0.045, 12, 0, PIEDRA)
    for (a, b, m) in ((0.36, 0.56, ORO), (4.0, 4.5, AZUL)):
        c = (a + b) / 2
        nub = espiral(th / (2 * np.pi) * 7 * 0.25, y - a, 0.25)
        P.mas(np.maximum(ro - 0.292, np.abs(y - c) - (b - a) / 2), m if m != ORO else LACA)
        P.mas(np.maximum(np.maximum(ro - 0.312, np.abs(y - c) - (b - a) / 2 + 0.02), nub - 0.020), ORO, 0.005)
        for yy in (a, b):
            P.mas(np.hypot(ro - 0.29, y - yy) - 0.028, ORO, 0.005)
    u = (th / (2 * np.pi) * 8) % 1 - 0.5
    P.mas(np.maximum(ro - 0.30, np.maximum(y - 4.0, 3.72 + 0.26 * np.abs(2 * u) - y)), JADE)
    P.mas(np.maximum(ro - 0.308, np.abs(3.72 + 0.26 * np.abs(2 * u) - y) - 0.022), ORO, 0.003)
    return P


def mensula(p):
    x, y, z = p
    P = Pieza(x.shape)
    ax = np.abs(x)
    blo = lambda c, b, m: P.mas(np.maximum(cajar((ax if c[0] else x, y, z), c, b, 0.012), (np.abs((ax if c[0] else x) - c[0]) - b[0] + 0.5 * np.clip(c[1] - y, 0, 1)) * 0.8), m)  # noqa: E731
    blo((0, 0.07, 0), (0.17, 0.07, 0.17), JADE)
    for (yy, w, dz) in ((0.18, 0.40, 0.0), (0.33, 0.62, 0.0), (0.33, 0.40, 0.24), (0.47, 0.60, 0.26)):
        sube = 0.10 * np.clip((ax - w + 0.16) / 0.16, 0, 1) ** 2
        P.mas(np.maximum(np.abs(y - yy - sube * 0.3) - 0.05 + sube * 0.2, np.maximum(ax - w, np.abs(z - dz) - 0.055)), AZUL)
        P.mas(np.maximum(np.abs(np.abs(y - yy) - 0.036) - 0.009, np.maximum(ax - w + 0.02, np.abs(z - dz) - 0.063)), ORO)
        blo((w - 0.09, yy + 0.085, dz), (0.085, 0.035, 0.085), JADE)
        blo((0, yy + 0.085, dz), (0.085, 0.035, 0.085), JADE)
    for (yy, l) in ((0.25, 0.42), (0.40, 0.60)):
        P.mas(np.maximum(cajar(p, (0, yy, l / 2), (0.055, 0.055, l / 2 + 0.05), 0.01), 0), AZUL)
        P.mas(tira(p, [(0, yy, l), (0, yy - 0.03, l + 0.10), (0, yy + 0.05, l + 0.17)], [0.05, 0.042, 0.015]), ORO, 0.01)
    return P


def puerta(p):
    x, y, z = p
    R = Relieve(x.shape, LACA)
    ax = np.abs(x)
    R.capa(np.maximum(ax - 1.2, np.abs(y - 2.5) - 2.5), 0.05, LACA)
    u = ax - 0.585  # cada hoja
    au = np.abs(u)

    def hueco(b, c, h, m):
        d = np.maximum(au - b, np.abs(y - c) - h)
        R.h = np.where(d < 0, 0.012 + 0.03 * ss(-0.02, 0, d), R.h).astype(F)
        R.m = np.where(d < 0, m, R.m).astype(np.int8)
        return d

    for (c, h, paso) in ((2.98, 1.02, 0.225), (4.48, 0.28, 0.225)):
        d = hueco(0.47, c, h, PAPEL)
        s1, s2 = (u + y) / (paso * 1.414), (u - y) / (paso * 1.414)
        l1, l2 = np.abs(s1 % 1 - 0.5) * paso, np.abs(s2 % 1 - 0.5) * paso
        R.capa(np.maximum(np.minimum(l1, l2) - 0.017, d), 0.045, LACA, 0.008)
        R.capa(np.maximum(np.hypot(l1, l2) - 0.040, d), 0.060, ORO, 0.02)
        R.linea(d + 0.004, 0.018, 0.070, ORO)
    d = hueco(0.47, 1.70, 0.13, JADE)
    R.capa(np.maximum(espiral(u + 0.11, y - 1.59, 0.22) - 0.018, d), 0.045, ORO, 0.008)
    R.linea(d + 0.004, 0.015, 0.065, ORO)
    d = hueco(0.47, 0.85, 0.58, LACA)
    R.linea(d + 0.004, 0.018, 0.070, ORO)
    R.linea(d + 0.07, 0.009, 0.045, ORO)
    r = np.hypot(u, y - 0.85)
    a = np.arctan2(y - 0.85, u)
    R.capa(np.abs(r - 0.31) - 0.022, 0.065, ORO)
    R.capa(np.maximum(r - 0.27, 0.35 - np.abs(((r / 0.17 + a / (2 * np.pi) * 3) % 1) - 0.5) * 1.6) * 0.1, 0.06, ORO, 0.008)
    R.capa(r - 0.075, 0.08, JADE, 0.05)
    for sy in (-1, 1):
        dd, sur = giro_nube(au, y, 0.35, 0.85 + sy * 0.46, 0.085, sy)
        R.capa(np.maximum(dd, sur), 0.055, ORO, 0.01)
    # herrajes y aldabas
    for yy in (0.35, 1.45, 2.05, 3.85):
        R.capa(np.maximum(np.abs(ax - 0.055) - 0.05, np.abs(y - yy) - 0.075), 0.075, ORO)
    R.capa(np.hypot(ax - 0.062, y - 1.95 + 0.27) - 0.05, 0.10, ORO, 0.04)
    R.linea(np.hypot(ax - 0.062, y - 1.60) - 0.06, 0.012, 0.085, ORO)
    R.h = np.where(ax < 0.006, 0.0, R.h).astype(F)
    P = Pieza(x.shape)
    P.d = np.maximum(np.maximum(np.maximum(ax - 1.2, np.abs(y - 2.5) - 2.5), (z - R.h) * 0.7), -z - 0.03).astype(F)
    P.m = R.m
    return P


def puertal(p):
    """la misma puerta con menos triángulos, para paredes lejanas"""
    return puerta(p)


def ventana(p):
    """ventana redonda de celosía para la tapia del jardín"""
    x, y, z = p
    r, a = np.hypot(x, y), np.arctan2(y, x)
    R = Relieve(x.shape, PAPEL)
    s1, s2 = (x + y) / 0.28, (x - y) / 0.28
    l1, l2 = np.abs(s1 % 1 - 0.5) * 0.2, np.abs(s2 % 1 - 0.5) * 0.2
    R.capa(np.maximum(np.minimum(l1, l2) - 0.017, r - 0.56), 0.05, LACA, 0.008)
    R.capa(np.maximum(np.hypot(l1, l2) - 0.036, r - 0.54), 0.062, ORO, 0.02)
    R.capa(np.abs(r - 0.22) - 0.02, 0.06, LACA, 0.01)
    R.capa(np.abs(r - 0.63) - 0.08, 0.11, LACA, 0.03)
    R.capa(np.abs(r - 0.565) - 0.016, 0.12, ORO, 0.012)
    R.capa(np.abs(r - 0.695) - 0.014, 0.12, ORO, 0.012)
    P = Pieza(x.shape)
    P.d = np.maximum(np.maximum(r - 0.71, (z - R.h) * 0.7), -z - 0.02).astype(F)
    P.m = R.m
    return P


def aro(p):
    """marco de piedra tallada de la puerta redonda del jardín (radio 1.5)"""
    x, y, z = p
    r, a = np.hypot(x, y), np.arctan2(y, x)
    P = Pieza(x.shape)
    P.mas(smax(np.abs(r - 1.56) - 0.13, np.abs(z) - 0.13, 0.02), PIEDRA)
    for q in (1.45, 1.67):
        P.mas(np.hypot(r - q, np.abs(z) - 0.12) - 0.032, PIEDRA, 0.006)
    n = 34
    nub = espiral(a / (2 * np.pi) * n * 0.288, r - 1.417, 0.288)
    P.mas(np.maximum(np.maximum(np.abs(r - 1.56) - 0.09, np.abs(z) - 0.152), nub - 0.022), PIEDRA, 0.006)
    return P


def escalera(p):
    x, y, z = p
    ax = np.abs(x)
    P = Pieza(x.shape)
    for k in range(5):
        h = 1.1 - 0.22 * k
        P.mas(cajar(p, (0, h / 2 - 0.1, 0.2 + 0.4 * k), (2.16, h / 2 + 0.1, 0.225), 0.02), PIEDRA)
        P.mas(cajar(p, (0, h - 0.035, 0.215 + 0.4 * k), (2.17, 0.035, 0.235), 0.02), PIEDRA)
    # pretiles inclinados con nubes y tambor de piedra al final
    linea = 1.34 - 0.56 * z
    P.mas(np.maximum(np.maximum(np.abs(ax - 2.28) - 0.15, (y - linea) * 0.87), np.maximum(z - 1.95, -z)), PIEDRA)
    P.mas(np.maximum(np.maximum(np.abs(ax - 2.28) - 0.19, np.abs(y - linea) * 0.87 - 0.05), np.maximum(z - 1.98, -z)), PIEDRA, 0.01)
    nub = espiral(z + 0.1, y - linea + 0.48, 0.34)
    P.mas(np.maximum(np.maximum(np.abs(ax - 2.28) - 0.172, (y - linea + 0.09) * 0.87), np.maximum(np.maximum(nub - 0.026, z - 1.8), linea - 0.46 - y)), PIEDRA, 0.006)
    r = np.hypot(y - 0.36, z - 2.02)
    P.mas(smax(r - 0.36, np.abs(ax - 2.28) - 0.16, 0.03), PIEDRA)
    P.mas(np.maximum(np.abs(r - 0.28) - 0.02, np.abs(ax - 2.28) - 0.18), PIEDRA, 0.005)
    a = np.arctan2(y - 0.36, z - 2.02)
    P.mas(np.maximum(np.maximum(r - 0.2, np.abs(ax - 2.28) - 0.18), 0.05 - 0.09 * np.abs(np.cos(a * 4))), PIEDRA, 0.006)
    # losa central, al ras del canto de los escalones, con el dragón tallado entre nubes. Todo va pegado a la piedra: lo
    # fino que se separa del fondo (cuernos, bigotes) se lo come el contorno negro y parece un garabato (22-12-2026)
    c, s = np.cos(np.arctan(0.55)), np.sin(np.arctan(0.55))
    w = z * c - (y - 1.325) * s - 0.45  # cuesta abajo
    n = (y - 1.325) * c + z * s  # hacia fuera de la losa
    R = Relieve(x.shape, PIEDRA)
    d2 = np.maximum(ax - 0.74, np.abs(w - 1.17) - 1.17)
    R.capa(d2, 0.03, PIEDRA)
    R.capa(np.maximum(d2 + 0.09, espiral(x + 0.17, w, 0.33) - 0.026), 0.052, PIEDRA, 0.012)
    R.capa(-(d2 + 0.085), 0.085, PIEDRA, 0.02)
    P.mas(np.maximum(np.maximum(d2, (n - R.h) * 0.7), -n - 0.5), PIEDRA)
    W0 = 1.86  # donde está la cabeza

    def X(q):
        g = 1 - 0.9 * ss(1.15, 1.6, q)  # llega recto a la cabeza
        return 0.36 * g * np.sin(q * 5.2 + 0.4) + 0.05 * (1 - g)

    dX = lambda q: (X(q + 0.01) - X(q - 0.01)) / 0.02  # noqa: E731
    q = np.clip(w, 0.25, 1.75)
    for _ in range(5):
        m = dX(q)
        q = np.clip(q + ((x - X(q)) * m + (w - q)) / (1 + m * m) * 0.7, 0.25, 1.75)
    m = dX(q)
    lado = ((x - X(q)) - (w - q) * m) / np.sqrt(1 + m * m)
    d = np.sqrt((x - X(q)) ** 2 + (w - q) ** 2 + (n - 0.06) ** 2)
    gr = 0.035 + 0.075 * ss(0.25, 0.8, q) - 0.01 * ss(1.5, 1.75, q)
    P.mas((d - gr - 0.014 * escamas(q * 1.7, np.arctan2(lado, n - 0.06), 0.075, 9)) * 0.8, PIEDRA, 0.006)
    g = (x, w, n)
    cx = float(X(np.float32(0.25)))
    for (a, b) in ((0.10, -0.09), (0.16, 0.0), (0.02, -0.14)):  # la borla de la cola
        P.mas(cap(g, (cx, 0.26, 0.05), (cx + a, 0.26 + b, 0.05), 0.034, 0.012), PIEDRA, 0.012)
    for (pts, dedos) in (([(0.0, 0.56), (0.24, 0.60), (0.36, 0.76)], ((0.10, 0.0), (0.08, 0.09), (-0.01, 0.12), (-0.09, 0.07))),
                         ([(-0.22, 1.0), (-0.42, 0.99), (-0.51, 1.13)], ((-0.09, 0.02), (-0.06, 0.10), (0.02, 0.12), (0.09, 0.07)))):
        P.mas(tira(g, [(a, b, 0.06) for a, b in pts], [0.065, 0.05, 0.042], 0.02), PIEDRA, 0.02)
        for a, b in dedos:
            P.mas(cap(g, (*pts[-1], 0.06), (pts[-1][0] + a, pts[-1][1] + b, 0.055), 0.03, 0.014), PIEDRA, 0.008)
    g = (np.abs(x - 0.05).astype(F), (w - W0).astype(F), n)
    P.mas(elip(g, (0, 0, 0.09), (0.17, 0.19, 0.13)), PIEDRA, 0.02)
    P.mas(elip(g, (0, 0.19, 0.08), (0.125, 0.18, 0.095)), PIEDRA, 0.04)
    P.mas(esf(g, (0.058, 0.325, 0.115), 0.05), PIEDRA, 0.025)
    P.menos(esf(g, (0.062, 0.355, 0.155), 0.022), 0.008)
    P.menos(cap(g, (0.05, 0.38, 0.05), (0.15, 0.10, 0.06), 0.013), 0.006)
    P.mas(cap(g, (0.045, 0.075, 0.195), (0.165, -0.01, 0.185), 0.044, 0.03), PIEDRA, 0.015)
    P.mas(esf(g, (0.1, 0.115, 0.165), 0.056), PIEDRA, 0.004)
    P.menos(esf(g, (0.112, 0.158, 0.197), 0.026), 0.005)
    P.mas(tira(g, [(0.07, -0.08, 0.16), (0.14, -0.26, 0.12), (0.19, -0.42, 0.085), (0.30, -0.55, 0.07)], [0.058, 0.052, 0.044, 0.026], 0.02), PIEDRA, 0.015)
    P.mas(cap(g, (0.165, -0.34, 0.1), (0.33, -0.36, 0.07), 0.038, 0.024), PIEDRA, 0.015)
    for (pts, rs) in (([(0.14, -0.02, 0.09), (0.28, -0.10, 0.07), (0.41, -0.21, 0.055)], [0.062, 0.046, 0.016]),
                      ([(0.15, 0.06, 0.08), (0.31, 0.04, 0.065), (0.45, -0.05, 0.05)], [0.056, 0.042, 0.016]),
                      ([(0.14, 0.13, 0.07), (0.27, 0.15, 0.06), (0.36, 0.10, 0.05)], [0.046, 0.034, 0.016]),
                      ([(0.11, 0.30, 0.08), (0.24, 0.33, 0.07), (0.39, 0.25, 0.065), (0.49, 0.09, 0.06), (0.59, 0.05, 0.055)], [0.03, 0.028, 0.026, 0.022, 0.014])):
        P.mas(tira(g, pts, rs, 0.012), PIEDRA, 0.01)
    return P


def baranda(p):
    x, y, z = p
    P = Pieza(x.shape)
    ax = np.abs(x)
    q = (ax, y, z)  # poste en cada extremo a medias: se juntan con los vecinos
    P.mas(cajar(q, (0.65, 0.42, 0), (0.105, 0.42, 0.105), 0.02), PIEDRA)
    for yy in (0.10, 0.78, 0.86):
        P.mas(cajar(q, (0.65, yy, 0), (0.125, 0.022, 0.125), 0.015), PIEDRA, 0.005)
    ro, th = np.hypot(ax - 0.65, z), np.arctan2(z, ax - 0.65)
    P.mas(np.maximum(ro - perfil(y, [0.86, 0.90, 0.98, 1.08, 1.18, 1.26], [0.07, 0.085, 0.13, 0.135, 0.085, 0.01]), np.abs(y - 1.06) - 0.20) * 0.8, PIEDRA)
    petalos(P, ro, th, y, 0.90, 1.07, 0.115, 0.03, 8, 0, PIEDRA)
    P.mas(cajar(p, (0, 0.72, 0), (0.6, 0.055, 0.075), 0.045), PIEDRA, 0.01)
    P.mas(cajar(p, (0, 0.05, 0), (0.6, 0.05, 0.10), 0.015), PIEDRA)
    R = Relieve(x.shape, PIEDRA)
    d2 = np.maximum(ax - 0.52, np.abs(y - 0.28) - 0.18)
    R.capa(np.maximum(d2 + 0.05, espiral(x + 0.15, y - 0.13, 0.30) - 0.022), 0.03, PIEDRA, 0.01)
    R.linea(d2 + 0.02, 0.014, 0.03, PIEDRA)
    P.mas(np.maximum(np.maximum(ax - 0.6, np.abs(y - 0.28) - 0.19), (np.abs(z) - 0.035 - R.h) * 0.7), PIEDRA)
    ru = np.hypot(ax - 0.27, z)
    P.mas(np.maximum(ru - perfil(y, [0.46, 0.50, 0.57, 0.63, 0.68], [0.05, 0.075, 0.09, 0.05, 0.09]), np.abs(y - 0.57) - 0.11) * 0.8, PIEDRA)
    return P


def _farol(p, luz):
    x, y, z = p
    ro, th = np.hypot(x, z), np.arctan2(z, x)
    P = Pieza(x.shape)
    gajo = np.abs(np.cos(th * 7))
    e = elip(p, (0, 0, 0), (0.30, 0.235, 0.30))
    P.mas(e + 0.020 * (1 - gajo) ** 3, FUEGO2 if luz else SOL)
    if luz:
        P.m = np.where((np.abs(y) < 0.13) & (gajo > 0.25), FUEGO1, P.m).astype(np.int8)
    P.m = np.where(gajo < 0.16, FUEGO3 if luz else LACA, P.m).astype(np.int8)
    P.mas(np.maximum(e - 0.010, np.abs(y) - 0.030), ORO)
    for s in (-1, 1):
        ys = y * s
        P.mas(np.maximum(ro - perfil(ys, [0.18, 0.21, 0.25, 0.29], [0.17, 0.16, 0.125, 0.11]), np.abs(ys - 0.235) - 0.055), ORO)
        P.mas(np.hypot(ro - 0.165, ys - 0.19) - 0.017, ORO, 0.004)
        petalos(P, ro, th, 0.5 - ys, 0.30, 0.42, 0.13, 0.04, 9, 0, ORO)
    P.mas(cap(p, (0, 0.29, 0), (0, 0.62, 0), 0.010), HIERRO)
    P.mas(np.hypot(np.hypot(x, y - 0.33) - 0.035, z) - 0.012, ORO)
    P.mas(cap(p, (0, -0.29, 0), (0, -0.36, 0), 0.014), ORO)
    P.mas(esf(p, (0, -0.37, 0), 0.036), JADE)
    fl = perfil(-y, [0.40, 0.43, 0.50, 0.68], [0.02, 0.040, 0.046, 0.062])
    P.mas(np.maximum(ro - fl - 0.006 * np.cos(th * 11), np.abs(y + 0.54) - 0.14), ORO)
    return P


def farol(p):
    return _farol(p, False)


def farolluz(p):
    return _farol(p, True)


def ding(p):
    x, y, z = p
    ro, th = np.hypot(x, z), np.arctan2(z, x)
    P = Pieza(x.shape)
    taz = perfil(y, [0.48, 0.55, 0.70, 0.90, 1.05, 1.14], [0.22, 0.38, 0.52, 0.55, 0.51, 0.54])
    P.mas(smax(np.maximum(ro - taz, np.abs(y - 0.81) - 0.33), -np.maximum(ro - taz + 0.06, 0.85 - y), 0.01) * 0.8, BRONCE)
    P.mas(np.hypot(ro - 0.55, y - 1.14) - 0.042, BRONCE, 0.01)
    nub = espiral(th / (2 * np.pi) * 13 * 0.24, y - 0.80, 0.24)
    P.mas(np.maximum(np.maximum(np.abs(ro - taz) - 0.022, np.abs(y - 0.92) - 0.10), nub - 0.019) * 0.8, ORO, 0.005)
    for yy in (0.80, 1.04):
        P.mas(np.hypot(ro - perfil(np.array([yy]), [0.70, 0.90, 1.05], [0.52, 0.55, 0.51])[0], y - yy) - 0.018, ORO, 0.005)
    petalos(P, ro, th, 1.32 - y, 0.55, 0.80, 0.44, 0.06, 12, 0, BRONCE)
    for k in range(3):
        a = np.pi / 2 + k * 2 * np.pi / 3
        ca, sa = np.cos(a), np.sin(a)
        P.mas(tira(p, [(0.36 * ca, 0.66, 0.36 * sa), (0.50 * ca, 0.48, 0.50 * sa), (0.41 * ca, 0.22, 0.41 * sa), (0.47 * ca, 0.04, 0.47 * sa)], [0.13, 0.115, 0.06, 0.075], 0.03), BRONCE, 0.03)
        P.mas(elip(p, (0.49 * ca, 0.03, 0.49 * sa), (0.12, 0.05, 0.12)), BRONCE, 0.02)
        # cara de león en cada pata
        for s in (-1, 1):
            P.mas(esf(p, (0.60 * ca - s * 0.055 * sa, 0.55, 0.60 * sa + s * 0.055 * ca), 0.028), ORO, 0.004)
            P.mas(esf(p, (0.53 * ca - s * 0.12 * sa, 0.60, 0.53 * sa + s * 0.12 * ca), 0.04), BRONCE, 0.02)
        P.mas(esf(p, (0.615 * ca, 0.49, 0.615 * sa), 0.036), BRONCE, 0.02)
    ax = np.abs(x)
    asa = np.maximum(np.maximum(np.abs(np.maximum(np.abs(z) - 0.10, np.abs(y - 1.31) - 0.12)) - 0.032, 1.10 - y), np.abs(ax - 0.53) - 0.032)
    P.mas(asa, BRONCE, 0.012)
    for k in range(3):
        P.mas(cap(p, (0.12 * (k - 1), 0.9, 0.05 * (k % 2)), (0.12 * (k - 1), 1.45 - 0.06 * (k % 2), 0.05 * (k % 2)), 0.016), SOL)
        P.mas(esf(p, (0.12 * (k - 1), 1.45 - 0.06 * (k % 2), 0.05 * (k % 2)), 0.024), FUEGO1)
    return P


def chiwen(p):
    """dragón del extremo del tejado: muerde la cumbrera (hacia -x) y enrosca la cola"""
    x, y, z = p
    P = Pieza(x.shape)
    P.mas(cajar(p, (0, 0.06, 0), (0.42, 0.07, 0.19), 0.02), TEJA)
    pts = [(0.02, 0.28, 0), (0.24, 0.42, 0), (0.33, 0.70, 0), (0.20, 0.97, 0), (-0.03, 1.08, 0), (-0.17, 0.95, 0), (-0.09, 0.82, 0)]
    rs = [0.20, 0.19, 0.16, 0.125, 0.095, 0.07, 0.03]
    P.mas(tira(p, pts, rs, 0.05), TEJA)
    P.d = (P.d - 0.013 * escamas(y * 1.1 + x * 0.5, np.arctan2(z, x - 0.12) * 2, 0.085, 10)).astype(F)
    for k in range(6):
        t = k / 5
        a = -0.5 + 2.6 * t
        c = (0.13 + 0.32 * np.cos(a), 0.70 + 0.40 * np.sin(a))
        P.mas(tira(p, [(c[0], c[1], 0), (c[0] + 0.13 * np.cos(a + 0.4), c[1] + 0.13 * np.sin(a + 0.4), 0)], [0.055, 0.012]), ORO, 0.02)
    H = Pieza(x.shape)
    cabezad(H, (-x - 0.10).astype(F), (y - 0.30).astype(F), z, 1.6, ORO)
    P.mas(H.d, ORO, 0.0)
    dentro = H.d <= P.d + 1e-6
    P.m = np.where(dentro, H.m, P.m).astype(np.int8)
    return P


# ---------------------------------------------------------------- el carro: caja, rueda y engranajes
def _carro(p, abierto):
    x, y, z = p
    P = Pieza(x.shape)
    ax, az = np.abs(x), np.abs(z)
    W, L = 0.62, 0.72
    lx = ax - W > az - L  # cara lateral
    u, hw = np.where(lx, z, x), np.where(lx, L, W)
    v = y - 0.85
    R = Relieve(x.shape, LACA)
    d2 = np.maximum(np.abs(u) - hw, np.abs(v) - 0.41)
    R.linea(d2 + 0.105, 0.012, 0.028, ORO)
    r = np.hypot(u, v)
    a = np.arctan2(v, u)
    R.capa(np.abs(r - 0.235) - 0.018, 0.035, ORO)
    R.capa(np.abs(r - 0.235) - 0.045 + 0.016 * np.abs(np.cos(a * 9)), 0.016, ORO)
    R.capa(np.maximum(r - 0.20, 0.33 - np.abs(((r / 0.125 + a / (2 * np.pi) * 3) % 1) - 0.5) * 1.6) * 0.1, 0.036, ORO, 0.006)
    R.capa(r - 0.055, 0.05, JADE, 0.04)
    for (cx, cy, rr, s) in ((0.40, 0.09, 0.085, 1), (0.36, -0.14, 0.07, -1), (0.52, -0.05, 0.055, 1)):
        dd, sur = giro_nube(np.abs(u), v, cx, cy, rr, s)
        R.capa(np.maximum(np.maximum(dd, sur), d2 + 0.13), 0.030, ORO, 0.008)
    esq = np.maximum(np.abs(np.hypot(np.abs(u) - hw + 0.11, np.abs(v) - 0.30) - 0.09) - 0.012, d2 + 0.10)
    R.capa(esq, 0.028, ORO)
    nuc = np.maximum(np.maximum((ax - W + 0.03 - R.h) * 0.8, (az - L + 0.03 - R.h) * 0.8), np.abs(v) - 0.41)
    P.mas(nuc, 0)
    P.m = R.m.copy()
    # esquinas de oro torneadas
    for yy in (0.52, 0.85, 1.18):
        P.mas(cajar((ax, y, az), (W - 0.02, yy, L - 0.02), (0.062, 0.035, 0.062), 0.015), ORO)
    P.mas(cajar((ax, y, az), (W - 0.02, 0.85, L - 0.02), (0.045, 0.40, 0.045), 0.02), ORO)
    # pie: moldura y pétalos de loto; arriba, cornisa con grecas
    t = np.abs((u / 0.115) % 1 - 0.5) * 2
    bajo = np.maximum(ax - W - 0.03, az - L - 0.03)
    P.mas(np.maximum(bajo, np.abs(y - 0.45) - 0.035), LACA)
    P.mas(np.maximum(np.maximum(bajo - 0.006, 0.47 - y), y - 0.49 - 0.065 * np.sqrt(np.clip(1 - t ** 2.4, 0, 1))), ORO)
    cor = np.maximum(ax - W - 0.07, az - L - 0.07)
    P.mas(smax(cor, np.abs(y - 1.27) - 0.05, 0.015), ORO)
    g = (u / 0.10) % 1
    greca = np.minimum(np.abs(g - 0.5) - 0.32, 0)
    P.mas(np.maximum(np.maximum(cor - 0.010, np.abs(y - 1.27) - 0.026), np.where((g > 0.14) & (g < 0.86), greca, 0.02)), LACA)
    P.mas(np.maximum(cor + 0.05, np.abs(y - 1.225) - 0.03), JADE)
    # la tapa: laca roja con nubes de oro alrededor
    P.mas(np.maximum(cor + 0.03, np.abs(y - 1.31) - 0.02), LACA)
    P.mas(np.maximum(np.abs(cor + 0.09) - 0.012, np.abs(y - 1.325) - 0.015), ORO, 0.003)
    ro, th = np.hypot(x, z), np.arctan2(z, x)
    P.mas(np.maximum(np.abs(ro - 0.40) - 0.014, np.abs(y - 1.325) - 0.015), ORO, 0.003)
    P.mas(np.maximum(np.maximum(np.abs(ro - 0.31) - 0.065, np.abs(y - 1.325) - 0.014), espiral(th / (2 * np.pi) * 11 * 0.17, ro - 0.225, 0.17) - 0.013), ORO, 0.003)
    # varas curvas con cabeza de nube y travesaño
    q = (ax, y, z)
    P.mas(tira(q, [(0.42, 0.52, 0.55), (0.42, 0.49, 1.05), (0.42, 0.52, 1.45), (0.42, 0.62, 1.68)], [0.045, 0.042, 0.038, 0.032], 0.02), MADERA)
    for zz, yy in ((0.80, 0.503), (1.10, 0.493), (1.42, 0.517)):
        P.mas(np.maximum(np.hypot(ax - 0.42, y - yy) - 0.052, np.abs(z - zz) - 0.028), ORO, 0.004)
    P.mas(tira(q, [(0.42, 0.60, 1.64), (0.42, 0.70, 1.72), (0.42, 0.78, 1.70), (0.42, 0.785, 1.63), (0.42, 0.73, 1.62)], [0.042, 0.042, 0.036, 0.028, 0.018], 0.01), ORO, 0.006)
    P.mas(cap(p, (-0.42, 0.545, 1.50), (0.42, 0.545, 1.50), 0.034), MADERA)
    P.mas(np.maximum(np.hypot(y - 0.545, z - 1.50) - 0.044, np.abs(ax - 0.33) - 0.022), ORO, 0.004)
    # eje de las ruedas y ménsulas
    P.mas(cap(p, (-0.95, 0.78, 0), (0.95, 0.78, 0), 0.05), MADERA)
    if abierto:
        # (solo hasta la boca de la caja: sin tope por delante se comía también el travesaño y las puntas de las varas)
        hue = np.maximum(np.maximum(ax - 0.53, np.maximum(y - 1.215, 0.53 - y)), np.maximum(-0.34 - z, z - 0.80))
        P.menos(hue, 0.01, MADERA)
        # tablas del fondo y eje de la estatua dentro
        P.mas(np.maximum(np.maximum(ax - 0.53, np.abs(y - 0.87) - 0.35), np.abs(z + 0.33) - 0.012 - 0.008 * ss(0.04, 0.09, np.abs((x / 0.21) % 1 - 0.5) * 0.21)), MADERA)
        P.mas(cap(p, (0, 0.55, 0.2), (0, 1.25, 0.2), 0.035), ORO)
        P.mas(np.maximum(np.hypot(x, z - 0.2) - 0.09, np.abs(y - 0.56) - 0.03), ORO)
        for s in (-1, 1):
            P.mas(cap(p, (s * 0.3, 0.76, -0.30), (s * 0.3, 0.76, 0.40), 0.030), HIERRO)
        m2 = np.maximum(ax - 0.53, np.abs(y - 0.872) - 0.343)
        P.mas(np.maximum(np.abs(m2) - 0.02, np.abs(z - 0.70) - 0.045), ORO)
    return P


def carro(p):
    return _carro(p, False)


def carroab(p):
    return _carro(p, True)


def rueda(p):
    x, y, z = p
    ro, th = np.hypot(y, z), np.arctan2(z, y)
    ax = np.abs(x)
    P = Pieza(x.shape)
    P.mas(smax(np.abs(ro - 0.69) - 0.065, ax - 0.055, 0.02), LACA)
    P.mas(smax(np.abs(ro - 0.765) - 0.018, ax - 0.062, 0.008), HIERRO)
    for r in (0.632, 0.745):
        P.mas(np.hypot(ro - r, ax - 0.05) - 0.014, ORO)
    n = 24
    u = ((th / (2 * np.pi) * n) % 1 - 0.5) / n * 2 * np.pi
    P.mas(np.sqrt((ro * np.sin(u)) ** 2 + (ro * np.cos(u) - 0.69) ** 2 + ((ax - 0.05) * 1.6) ** 2) - 0.026, ORO)
    # ocho radios gordos y lisos: con doce torneados, de canto parecían raíces (la tinta llenaba los huecos)
    n = 8
    u = ((th / (2 * np.pi) * n) % 1 - 0.5) / n * 2 * np.pi
    lat, lar = ro * np.sin(u), ro * np.cos(u)
    g = perfil(lar, [0.10, 0.20, 0.27, 0.45, 0.58, 0.64], [0.050, 0.043, 0.041, 0.037, 0.041, 0.052])
    P.mas(np.maximum(np.hypot(lat, x) - g, np.maximum(0.10 - lar, lar - 0.64)), MADERA)
    for lr in (0.235, 0.585):
        P.mas(np.maximum(np.hypot(lat, x) - g - 0.009, np.abs(lar - lr) - 0.020), ORO)
    cu = perfil(ax, [0, 0.06, 0.10, 0.15, 0.18, 0.21], [0.155, 0.15, 0.115, 0.10, 0.075, 0.03])
    P.mas(np.maximum(ro - cu, ax - 0.21) * 0.8, LACA)
    k = np.abs(np.cos(th * 5))
    P.mas(np.maximum(ro - cu - 0.013, np.abs(ax - 0.098) - 0.032 * k) * 0.7, ORO)
    P.mas(np.hypot(ro - 0.105, ax - 0.145) - 0.016, ORO)
    P.mas(np.sqrt(ro ** 2 + (ax - 0.20) ** 2) - 0.055, ORO)
    return P


def _eng(p, n, m, radios):
    """rueda dentada de radio 1 y grueso 0.28, eje z"""
    x, y, z = p
    ro, th = np.hypot(x, y), np.arctan2(y, x)
    az = np.abs(z)
    P = Pieza(x.shape)
    f = np.abs((th / (2 * np.pi) * n) % 1 - 0.5) * 2  # 1 en el diente
    ext = 0.85 + 0.15 * ss(0.36, 0.60, f)
    gri = 0.010 * np.sin(x * 34 + 2 * np.sin(y * 7)) if m == MADERA else 0.0
    aro = smax(np.maximum((ro - ext) * 0.7, 0.62 - ro), az - 0.13 + gri, 0.03)
    P.mas(aro, m)
    P.mas(np.hypot(ro - 0.735, az - 0.125) - 0.022, ORO if m != ORO else PAN, 0.006)
    u = ((th / (2 * np.pi) * radios) % 1 - 0.5) / radios * 2 * np.pi
    lat, lar = np.abs(ro * np.sin(u)), ro * np.cos(u)
    gr = 0.075 + 0.05 * ss(0.45, 0.68, lar) + 0.04 * ss(0.40, 0.2, lar)
    P.mas(smax(np.maximum(lat - gr, np.maximum(lar - 0.68, 0.1 - lar)), az - 0.085, 0.03), m, 0.02)
    P.mas(smax(ro - 0.27, az - 0.15, 0.03), m, 0.02)
    P.mas(smax(ro - 0.15, az - 0.23, 0.03), ORO if m != ORO else COBRE)
    P.mas(np.hypot(ro - 0.21, az - 0.15) - 0.024, HIERRO)
    v = ((th / (2 * np.pi) * radios) % 1 - 0.5) / radios * 2 * np.pi
    P.mas(np.sqrt((ro * np.sin(v)) ** 2 + (ro * np.cos(v) - 0.735) ** 2 + (az - 0.13) ** 2) - 0.045, HIERRO)
    return P


def engO22(p):
    return _eng(p, 22, ORO, 6)


def engC14(p):
    return _eng(p, 14, COBRE, 5)


def engM20(p):
    return _eng(p, 20, MADERA, 6)


def engM16(p):
    return _eng(p, 16, MADERA, 5)


def engM11(p):
    return _eng(p, 11, MADERA, 4)


# ---------------------------------------------------------------- jardín, camino y taller
def _copasc():
    r = np.random.default_rng(5)
    C, Rr, fC, fR = [], [], [], []
    for (cx, cy, cz, a) in COPASC:
        for j in range(int(20 * a * a) + 9):
            t, q = r.uniform(0, 2 * np.pi), np.sqrt(r.uniform(0, 1))
            h = 0.62 * a * np.sqrt(max(0, 1 - q * q))
            C.append((cx + a * q * np.cos(t), cy + h * r.uniform(-0.5, 1.0), cz + 0.9 * a * q * np.sin(t)))
            Rr.append(r.uniform(0.20, 0.32) * (0.7 + 0.3 * a))
    C, Rr = np.array(C, F), np.array(Rr, F)
    fN = []
    for j in range(9000):  # las flores: por fuera de la copa y sin pisarse apenas
        i = r.integers(len(C))
        v = r.normal(size=3)
        v /= np.linalg.norm(v)
        q, a = C[i] + v * Rr[i] * 1.03, r.uniform(0.055, 0.095)
        if (np.linalg.norm(C - q, axis=1) - Rr).min() > -0.02 and (not fC or (np.linalg.norm(np.array(fC) - q, axis=1) - 0.95 * (np.array(fR) + a)).min() > 0):
            fC.append(q)
            fR.append(a)
            fN.append(v)
    return C, Rr, np.array(fC, F), np.array(fR, F), np.array(fN, F), r.uniform(0, 6.28, len(fC)).astype(F)


COPASC = [(-1.05, 2.45, 0.2, 0.95), (1.15, 2.6, 0.1, 1.0), (0.05, 3.35, -0.1, 1.15), (-0.75, 3.2, -0.6, 0.8), (0.9, 3.45, 0.4, 0.75), (0.1, 2.55, 0.85, 0.8), (0.3, 2.5, -0.95, 0.8), (0.0, 4.1, 0.1, 0.7)]
CZ_C, CZ_R, CZ_FC, CZ_FR, CZ_FN, CZ_FG = _copasc()


def cerezo(p):
    x, y, z = p
    P = Pieza(x.shape)
    t = tira(p, [(0, -0.1, 0), (-0.14, 0.6, 0.05), (0.08, 1.25, 0.02), (0.0, 1.8, 0)], [0.27, 0.20, 0.175, 0.15], 0.08)
    a = np.arctan2(z, x)
    P.mas(t - 0.022 * np.abs(np.sin(y * 9 + 1.3 * np.sin(a * 2))) ** 0.6, TRONCO)
    for k in range(5):
        b = k * 1.256
        P.mas(cap(p, (0.1 * np.cos(b), 0.2, 0.1 * np.sin(b)), (0.48 * np.cos(b), -0.05, 0.48 * np.sin(b)), 0.12, 0.04), TRONCO, 0.08)
    for (cx, cy, cz, r) in COPASC:
        P.mas(tira(p, [(0.02, 1.55, 0), (cx * 0.5, (1.6 + cy) / 2 - 0.05, cz * 0.4), (cx, cy, cz)], [0.12, 0.08, 0.035], 0.03), TRONCO, 0.05)
    fino = 0.022 * np.sin(x * 27 + 2 * np.sin(z * 15)) * np.sin(y * 31 + z * 9) * np.sin(z * 26 + x * 7)
    P.mas(motas(p, CZ_C, CZ_R, 0.05) + fino, FLOR)
    d, u = flores(p, CZ_FC, CZ_FN, CZ_FR, CZ_FG)
    P.mas(d, PETALO)
    P.mas(np.maximum(d, u - 0.30) - 0.004, FLOR)
    P.mas(np.maximum(d, u - 0.15) - 0.008, ORO)
    return P


def loto(p):
    """hojas de loto y una flor sobre el agua"""
    x, y, z = p
    P = Pieza(x.shape)
    for (cx, cz, r, g) in ((0, 0, 0.42, 0.5), (0.62, 0.30, 0.30, 2.2), (-0.42, 0.52, 0.26, 4.0), (0.30, -0.52, 0.24, 5.3)):
        ro, a = np.hypot(x - cx, z - cz), np.arctan2(z - cz, x - cx)
        cor = np.abs((a - g + np.pi) % (2 * np.pi) - np.pi)
        nerv = ss(0.10, 0.02, np.abs(np.sin(a * 6)) * ro / r)
        alt = 0.02 + 0.05 * (ro / r) ** 4 + 0.012 * nerv
        P.mas(np.maximum(np.maximum(ro - r * (1 + 0.03 * np.sin(a * 9)), np.abs(y - alt) - 0.014), 0.05 * r / 0.4 - ro * np.sin(np.minimum(cor, 1.5))) * 0.7, HOJAV)
    ro, a = np.hypot(x - 0.12, z - 0.08), np.arctan2(z - 0.08, x - 0.12)
    petalos(P, ro, a, y, 0.03, 0.17, 0.17, 0.05, 9, 0, FLOR)
    petalos(P, ro, a, y, 0.05, 0.25, 0.115, 0.05, 8, 0.5, PETALO)
    petalos(P, ro, a, y, 0.06, 0.29, 0.06, 0.045, 6, 0.2, FLOR)
    P.mas(np.maximum(ro - 0.05, np.abs(y - 0.14) - 0.12), ORO)
    return P


def linterna(p):
    x, y, z = p
    ro, th = np.hypot(x, z), np.arctan2(z, x)
    hx = np.maximum(np.maximum(np.abs(x), np.abs(x * 0.5 + z * 0.866)), np.abs(x * 0.5 - z * 0.866))
    P = Pieza(x.shape)
    P.mas(smax(hx - 0.30, np.abs(y - 0.06) - 0.06, 0.02), PIEDRA)
    petalos(P, ro, th, y, 0.11, 0.25, 0.20, 0.06, 8, 0, PIEDRA)
    P.mas(np.maximum(ro - perfil(y, [0.12, 0.25, 0.5, 0.75, 0.88], [0.17, 0.115, 0.095, 0.115, 0.17]), np.abs(y - 0.5) - 0.38), PIEDRA)
    P.mas(np.hypot(ro - 0.10, y - 0.5) - 0.035, PIEDRA, 0.01)
    petalos(P, ro, th, 1.7 - y, 0.76, 0.90, 0.20, 0.06, 8, 0, PIEDRA)
    P.mas(smax(hx - 0.27, np.abs(y - 0.93) - 0.035, 0.015), PIEDRA)
    P.mas(smax(hx - 0.215, np.abs(y - 1.13) - 0.17, 0.015), PIEDRA)
    u = (th / (2 * np.pi) * 6) % 1 - 0.5
    ven = np.maximum(np.maximum(np.abs(u) * 2 * np.pi / 6 * 0.2 - 0.065, np.abs(y - 1.13) - 0.105), 0.165 - hx)
    P.menos(ven, 0.008, FUEGO1)
    alero = 0.40 + 0.05 * np.abs(2 * u) ** 3
    q = np.clip((y - 1.30) / 0.30, 0, 1)
    te = np.maximum(hx - alero * (1 - q) ** 1.6 - 0.05, np.abs(y - 1.46 - 0.07 * (np.abs(2 * u) ** 3) * (1 - q)) - 0.16)
    P.mas(te * 0.7, PIEDRA)
    P.mas(np.maximum(ro - perfil(y, [1.58, 1.64, 1.72, 1.82, 1.90], [0.06, 0.10, 0.105, 0.05, 0.004]), np.abs(y - 1.74) - 0.16) * 0.8, PIEDRA)
    return P


def flecha(p):
    """tablón de madera en punta de flecha: x de -0.15 a 1.66"""
    x, y, z = p
    P = Pieza(x.shape)
    S = [(-0.15, -0.21), (-0.10, -0.23), (1.33, -0.22), (1.66, 0.0), (1.33, 0.22), (-0.12, 0.23), (-0.16, 0.12), (-0.11, 0.05), (-0.17, -0.06), (-0.12, -0.12)]
    d = poli2(x, y, S)
    veta = np.abs(np.sin(y * 42 + 2.2 * np.sin(x * 3.1) + 1.2 * np.sin(x * 9 + y * 20)))
    nudo = np.hypot((x - 0.95) * 0.7, y + 0.10)
    veta = np.where(nudo < 0.09, np.abs(np.sin(nudo * 130)), veta)
    P.mas(smax(d, np.abs(z) - 0.05 + 0.010 * ss(0.30, 0.0, veta), 0.014), MADERA)
    P.menos(np.maximum(segm2(x, y, (-0.18, -0.02), (0.10, -0.035)) - 0.008, 0.0 * z - 1), 0.004)
    for yy in (-0.12, 0.12):
        P.mas(np.sqrt((x) ** 2 + (y - yy) ** 2 + (np.abs(z) - 0.048) ** 2) - 0.024, HIERRO)
    return P


def postem(p):
    x, y, z = p
    ro, th = np.hypot(x, z), np.arctan2(z, x)
    P = Pieza(x.shape)
    g = np.abs(np.sin(th * 5 + 1.5 * np.sin(y * 2.1) + 0.4 * np.sin(y * 9)))
    P.mas(np.maximum(ro - 0.082 - 0.012 * np.sin(y * 1.7) + 0.012 * ss(0.3, 0, g), np.maximum(-y, y - 4.12 - 0.05 * np.sin(x * 30))), MADERA)
    for yy in (0.95, 0.99, 1.03, 1.07):
        P.mas(np.hypot(ro - 0.092, y - yy - 0.01 * np.sin(th)) - 0.021, PAPEL)
    for k in range(7):
        a = k * 0.9
        P.mas(elip(p, (0.17 * np.cos(a), 0.03, 0.17 * np.sin(a)), (0.10, 0.075, 0.09)), PIEDRA)
    return P


def banco(p):
    """banco de carpintero con herramientas, planos y virutas"""
    x, y, z = p
    P = Pieza(x.shape)
    ax, az = np.abs(x), np.abs(z)
    v = np.abs(np.sin(z * 34 + 1.6 * np.sin(x * 2.3)))
    jun = ss(0.012, 0.0, np.abs((z / 0.30 + 0.5) % 1 - 0.5) * 0.30)
    P.mas(cajar(p, (0, 0.90, 0), (1.32, 0.055, 0.46), 0.015) + 0.007 * ss(0.3, 0, v) + 0.02 * jun, MADERA)
    P.mas(cajar(p, (0, 0.80, 0), (1.18, 0.06, 0.38), 0.01), MADERA)
    q = (ax, y, az)
    P.mas(tira(q, [(1.05, 0.80, 0.30), (1.16, 0.0, 0.36)], [0.07, 0.06]), MADERA)
    P.mas(cajar(q, (0, 0.28, 0.33), (1.12, 0.045, 0.035), 0.01), MADERA)
    P.mas(cajar(p, (0, 0.31, 0), (1.05, 0.02, 0.33), 0.008), MADERA)
    # mazo, sierra, cepillo y formones
    P.mas(cap(p, (-0.95, 0.99, 0.22), (-0.55, 0.99, 0.30), 0.024), PAPEL)
    P.mas(cajar((x + 0.95, y, z - 0.2), (0, 1.02, 0), (0.07, 0.07, 0.12), 0.02), MADERA)
    P.mas(np.maximum(cajar((x, y, z), (0.25, 0.965, 0.30), (0.33, 0.006, 0.05 ), 0.003), 0.262 + 0.02 * np.abs(((x / 0.04) % 1) - 0.5) - z), HIERRO)
    P.mas(cajar(p, (-0.13, 0.975, 0.30), (0.07, 0.025, 0.065), 0.02), MADERA)
    P.mas(cajar(p, (0.85, 1.0, 0.15), (0.20, 0.05, 0.055), 0.015), COBRE)
    P.mas(tira(p, [(0.98, 1.03, 0.15), (1.02, 1.12, 0.15)], [0.025, 0.03]), MADERA)
    P.mas(cajar(p, (0.82, 1.07, 0.15), (0.012, 0.05, 0.035), 0.004), HIERRO)
    # planos enrollados y uno abierto
    for (cx, cy, cz, a) in ((0.15, 1.01, -0.18, 0.10), (0.18, 1.01, -0.31, -0.06), (0.16, 1.12, -0.25, 0.02)):
        A, B = (cx - 0.42, cy, cz - a * 0.42), (cx + 0.42, cy, cz + a * 0.42)
        P.mas(cap(p, A, B, 0.058), PAPEL)
        P.mas(cap(p, (cx - 0.03, cy, cz - a * 0.03), (cx + 0.03, cy, cz + a * 0.03), 0.064), SOL)
    P.mas(cajar(p, (-0.62, 0.962, -0.12), (0.34, 0.006, 0.24), 0.003), PAPEL)
    r = np.hypot(x + 0.66, z + 0.12)
    P.mas(np.maximum(np.minimum(np.abs(r - 0.15), np.abs(r - 0.07)) - 0.008, np.abs(y - 0.968) - 0.006), AZUL)
    # modelo pequeño: una rueda dentada de pie
    X, Y = x - 0.62, y - 1.13
    ro, th = np.hypot(X, Y), np.arctan2(Y, X)
    P.mas(np.maximum(np.maximum(ro - 0.135 - 0.025 * ss(-0.2, 0.2, np.sin(th * 11)), 0.075 - ro), np.abs(z + 0.22) - 0.025), ORO)
    P.mas(np.maximum(np.minimum(np.abs(X), np.abs(Y)) - 0.016, np.maximum(ro - 0.1, np.abs(z + 0.22) - 0.018)), ORO)
    # cajón de abajo con maderas y virutas
    for k in range(5):
        P.mas(cap(p, (-0.8 + 0.12 * k, 0.38 + 0.03 * (k % 2), -0.25), (-0.75 + 0.12 * k, 0.38 + 0.03 * (k % 2), 0.32), 0.045), MADERA)
    P.mas(cajar(p, (0.45, 0.45, 0.05), (0.32, 0.12, 0.22), 0.01), MADERA)
    P.mas(np.maximum(np.abs(np.maximum(np.abs(x - 0.45) - 0.27, np.abs(y - 0.45) - 0.07)) - 0.01, np.abs(z - 0.27) - 0.012), HIERRO)
    for k in range(9):
        cx, cz = -0.9 + 0.23 * k, 0.40 + 0.05 * np.sin(k * 2.1)
        P.mas(np.maximum(np.hypot(np.hypot(x - cx, y - 0.985) - 0.026, 0) - 0.006, np.abs(z - cz) - 0.025), PAPEL)
    return P


def estante(p):
    """estantería con vasijas, rollos y piezas"""
    x, y, z = p
    P = Pieza(x.shape)
    ax = np.abs(x)
    P.mas(cajar((ax, y, np.abs(z)), (0.62, 1.05, 0.22), (0.045, 1.05, 0.035), 0.01), MADERA)
    for yy in (0.12, 0.72, 1.32, 1.95):
        P.mas(cajar(p, (0, yy, 0), (0.68, 0.032, 0.27), 0.01) + 0.006 * ss(0.3, 0, np.abs(np.sin(z * 40 + np.sin(x * 3)))), MADERA)
    P.mas(np.maximum(np.maximum(ax - 0.62, np.abs(y - 1.0) - 0.92), np.abs(z + 0.24) - 0.01), MADERA)
    for (cx, cy, h, r, m) in ((-0.42, 0.15, 0.36, 0.13, JADE), (-0.10, 0.15, 0.28, 0.115, SOL), (0.40, 1.35, 0.40, 0.12, AZUL), (0.12, 1.35, 0.26, 0.09, NUBE)):
        ro = np.hypot(x - cx, z - 0.02)
        P.mas(np.maximum(ro - r * perfil((y - cy) / h, [0, 0.15, 0.5, 0.75, 0.88, 1.0], [0.55, 0.8, 1.0, 0.62, 0.42, 0.58]), np.maximum(cy - y, y - cy - h)) * 0.8, m)
        P.mas(np.hypot(ro - r * 0.86, y - cy - h * 0.3) - 0.010, ORO)
    for k in range(9):
        cx, cy = 0.18 + 0.115 * (k % 4) + (0.055 if k > 3 else 0) - (0.0 if k < 7 else 0.0), 0.205 + 0.10 * (k // 4)
        if cx < 0.58:
            P.mas(np.maximum(np.hypot(x - cx, y - cy) - 0.05, np.abs(z - 0.02) - 0.23), PAPEL)
            P.mas(np.maximum(np.abs(np.hypot(x - cx, y - cy) - 0.025) - 0.006, np.abs(z - 0.02) - 0.236), MADERA)
    for (cx, cy, r, m) in ((-0.32, 0.98, 0.21, ORO), (0.12, 0.93, 0.16, COBRE), (0.44, 0.90, 0.13, ORO), (-0.40, 1.55, 0.18, COBRE)):
        ro, th = np.hypot(x - cx, y - cy), np.arctan2(y - cy, x - cx)
        P.mas(np.maximum(np.maximum(ro - r * (0.88 + 0.12 * ss(-0.25, 0.25, np.sin(th * 12))), r * 0.55 - ro), np.abs(z - 0.05) - 0.035), m)
        P.mas(np.maximum(np.minimum(np.abs(x - cx), np.abs(y - cy)) - r * 0.12, np.maximum(ro - r * 0.7, np.abs(z - 0.05) - 0.025)), m)
    for k in range(4):
        P.mas(cajar(p, (-0.13 + 0.03 * k, 1.36 + 0.035 * k, 0.0), (0.0 + 0.10, 0.016, 0.17), 0.006), (SOL, AZUL, PAPEL, JADE)[k])
    return P


FIG = {f.__name__: f for f in (columna, biombo, brasero, llama, pilar, mensula, puerta, puertal, ventana, aro, escalera, baranda, farol, farolluz, ding, chiwen, carro, carroab, rueda, engO22, engC14, engM20, engM16, engM11, cerezo, loto, linterna, flecha, postem, banco, estante)}
# caja, celda relativa y triángulos. 'esc' = escala de los detalles pintados
PARTES = {
    'columna': {'esc': 1.8, 'cajas': [((-0.95, -0.01, -0.95), (0.95, 6.22, 1.25), 2.0, 60000)]},
    'biombo': {'esc': 2.0, 'cajas': [((-3.15, -0.01, -0.3), (3.15, 3.56, 0.52), 1.9, 95000)]},
    'brasero': {'esc': 1.2, 'cajas': [((-0.46, -0.01, -0.46), (0.46, 1.38, 0.46), 1.0, 16000)]},
    'llama': {'esc': 0.8, 'cajas': [((-0.36, -0.12, -0.3), (0.36, 0.8, 0.3), 1.2, 2500)]},
    'pilar': {'esc': 1.8, 'cajas': [((-0.5, -0.01, -0.5), (0.5, 5.11, 0.5), 2.0, 12000)]},
    'mensula': {'esc': 1.2, 'cajas': [((-0.66, -0.01, -0.2), (0.66, 0.62, 0.82), 1.4, 7000)]},
    'puerta': {'esc': 2.0, 'cajas': [((-1.21, -0.01, -0.05), (1.21, 5.01, 0.13), 1.8, 44000)]},
    'puertal': {'esc': 2.0, 'cajas': [((-1.21, -0.01, -0.05), (1.21, 5.01, 0.13), 2.2, 20000)]},
    'ventana': {'esc': 1.2, 'cajas': [((-0.73, -0.73, -0.04), (0.73, 0.73, 0.15), 1.1, 9000)]},
    'aro': {'esc': 1.8, 'cajas': [((-1.74, -1.74, -0.18), (1.74, 1.74, 0.18), 1.9, 20000)]},
    'escalera': {'esc': 2.6, 'cajas': [((-2.52, -0.01, -0.02), (2.52, 1.55, 2.6), 2.0, 90000)]},
    'baranda': {'esc': 1.4, 'cajas': [((-0.79, -0.01, -0.16), (0.79, 1.28, 0.16), 1.4, 9000)]},
    'farol': {'esc': 0.8, 'cajas': [((-0.35, -0.70, -0.35), (0.35, 0.64, 0.35), 0.9, 10000)]},
    'farolluz': {'esc': 0.8, 'cajas': [((-0.35, -0.70, -0.35), (0.35, 0.64, 0.35), 0.9, 10000)]},
    'ding': {'esc': 1.4, 'cajas': [((-0.72, -0.03, -0.72), (0.72, 1.5, 0.72), 1.4, 22000)]},
    'chiwen': {'esc': 1.4, 'cajas': [((-0.85, -0.02, -0.55), (0.62, 1.25, 0.55), 1.4, 16000)]},
    'carro': {'esc': 1.5, 'cajas': [((-1.02, 0.39, -0.82), (1.02, 1.36, 1.8), 1.15, 75000)]},
    'carroab': {'esc': 1.5, 'cajas': [((-1.02, 0.39, -0.82), (1.02, 1.36, 1.8), 1.15, 80000)]},
    'rueda': {'esc': 1.3, 'cajas': [((-0.27, -0.8, -0.8), (0.27, 0.8, 0.8), 1.0, 40000)]},
    'engO22': {'esc': 2.2, 'cajas': [((-1.03, -1.03, -0.27), (1.03, 1.03, 0.27), 2.0, 12000)]},
    'engC14': {'esc': 2.2, 'cajas': [((-1.03, -1.03, -0.27), (1.03, 1.03, 0.27), 2.0, 10000)]},
    'engM20': {'esc': 2.2, 'cajas': [((-1.03, -1.03, -0.27), (1.03, 1.03, 0.27), 2.2, 10000)]},
    'engM16': {'esc': 2.2, 'cajas': [((-1.03, -1.03, -0.27), (1.03, 1.03, 0.27), 2.2, 9000)]},
    'engM11': {'esc': 2.2, 'cajas': [((-1.03, -1.03, -0.27), (1.03, 1.03, 0.27), 2.2, 8000)]},
    'cerezo': {'esc': 4.5, 'cajas': [((-2.5, -0.15, -2.2), (2.6, 5.1, 2.2), 5.0, 34000)]},
    'loto': {'esc': 1.2, 'cajas': [((-0.72, -0.02, -0.80), (0.96, 0.34, 0.82), 1.2, 7000)]},
    'linterna': {'esc': 1.5, 'cajas': [((-0.52, -0.01, -0.52), (0.52, 1.92, 0.52), 1.4, 10000)]},
    'flecha': {'esc': 1.3, 'cajas': [((-0.22, -0.26, -0.09), (1.7, 0.26, 0.09), 1.0, 9000)]},
    'postem': {'esc': 1.5, 'cajas': [((-0.29, -0.01, -0.29), (0.29, 4.2, 0.29), 1.6, 9000)]},
    'banco': {'esc': 1.6, 'cajas': [((-1.4, -0.01, -0.52), (1.4, 1.32, 0.52), 1.5, 34000)]},
    'estante': {'esc': 1.6, 'cajas': [((-0.72, -0.01, -0.3), (0.72, 2.0, 0.32), 1.5, 26000)]},
}
