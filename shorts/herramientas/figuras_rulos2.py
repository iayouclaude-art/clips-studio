# Esculturas del vídeo 21 (35 pájaros en un traje), segunda parte: el Gran Premio de canto (arco de salida, jaula de carreras, contador de
# trinos, mesa de los jueces, arce de otoño, hojas y el nido del campeón), el aeropuerto (columna, arco detector, mesa de la aduana,
# mostrador, carrito), la balanza y la celda del jefe. Las usa esculpir.py.
import numpy as np

from barro import F, Pieza, cajar, cap, elip, esf, motas, perfil, poli2, segm2, smax, smin, ss, tira  # noqa: F401
from figuras_rulos import (AMAR, AVA, AVB, AVG, AVIO, AZUL, BILLV, BLANCO, BOLD, CELESTE, CREMA, CRISN, CROM, CUERO, HIERRO, HOJN, HOJR, HOJY, LADR, LADR2, LATON, LUZC, MARR,  # noqa: F401
                           METAL, MORT, NEGRO, NOCHE, NOGAL, ORO, PIEDC, PIEDC2, RULR, RULR2, SECG, SECG2, TAPV, TRONC, VERDE, _disco, _gira, _losa, _palo, _tinta, azar, losetas, rect, repetible, texto)
from figuras_rulos import ARRIBA, BARNIZ, COLOR, HORMZ, VETEADO  # noqa: F401


def _damero(P, u, v, de, paso, a=NEGRO, b=AVB):
    """bandera de cuadros en la zona que ya está puesta"""
    c = (np.floor(u / paso) + np.floor(v / paso)) % 2 < 1
    _tinta(P, c, de, a)
    _tinta(P, ~c, de, b)


# ---------------------------------------------------------------- el Gran Premio
def arcogp(p):
    """arco de salida: dos torres a cuadros, viga con GRAND PRIX, cinco luces rojas y banderines; 5.1 x 3.95 m, hueco de 3.7 m, mira a +z"""
    x, y, z = p
    P = Pieza(x.shape)
    ax = np.abs(x)
    q = [ax, y, z]
    # torres con su zapata y sacos
    P.mas(cajar(q, (2.16, 0.10, 0), (0.36, 0.10, 0.36), 0.04), PIEDC, 0.01)
    P.mas(cajar(q, (2.16, 1.62, 0), (0.200, 1.55, 0.200), 0.03), METAL, 0.01)
    _damero(P, x + 0.04, y, METAL, 0.200)
    for yy in (0.24, 1.42, 2.60):
        P.mas(cajar(q, (2.16, yy, 0), (0.232, 0.050, 0.232), 0.02), MARR, 0.006)
    # viga: cajón rojo de cantos redondos con sus dos franjas a cuadros
    P.mas(cajar(p, (0, 3.05, 0), (2.52, 0.42, 0.17), 0.12), MARR, 0.01)
    for yy in (2.655, 3.445):
        P.mas(cajar(p, (0, yy, 0), (2.50, 0.075, 0.200), 0.02), CROM, 0.006)
    _damero(P, x, y - 0.055, CROM, 0.075)
    P.mas(np.maximum(np.abs(rect(x, y, 0, 3.05, 4.80, 0.60, 0.10)) - 0.016, np.abs(z - 0.172) - 0.016), LATON, 0.004)
    t = texto(x, y, 'GRAND PRIX', 0, 3.05, 0.40, BOLD)
    P.mas(np.maximum(t - 0.030, np.abs(z - 0.185) - 0.022) * 0.9, NOCHE, 0.004)
    P.mas(np.maximum(t, np.abs(z - 0.205) - 0.034) * 0.9, LUZC, 0.003)
    # semáforo de salida
    P.mas(cajar(p, (0, 2.40, 0.06), (0.80, 0.150, 0.10), 0.05), NEGRO, 0.006)
    for s in (-1, 1):
        P.mas(cap(p, (s * 0.60, 2.52, 0.04), (s * 0.60, 2.64, 0.04), 0.030), CROM, 0.006)
    for k in range(5):
        c = (k - 2) * 0.300
        P.mas(np.maximum(np.abs(np.hypot(x - c, y - 2.40) - 0.112) - 0.014, np.abs(z - 0.19) - 0.05), AVG, 0.004)
        P.mas(elip(p, (c, 2.40, 0.165), (0.100, 0.100, 0.040)), MARR, 0.003)
    # banderines y copa alada arriba
    for k in range(7):
        c = (k - 3) * 0.72
        if k == 3:
            continue
        P.mas(cap(p, (c, 3.46, 0), (c, 3.90, 0), 0.016), CROM, 0.004)
        w = 0.010 + 0.0 * x
        P.mas(np.maximum(poli2(x, y, [(c, 3.88), (c + 0.30, 3.79), (c, 3.69)]), np.abs(z - 0.03 * np.sin((x - c) * 16)) - w) * 0.8, (AVIO, AVA, SECG, RULR)[k % 4], 0.003)
    r = np.hypot(x, z)
    P.mas(np.maximum(r - perfil(y, [3.46, 3.52, 3.56, 3.62, 3.70, 3.86, 3.94], [0.15, 0.14, 0.05, 0.05, 0.13, 0.17, 0.19]), np.abs(y - 3.70) - 0.24) * 0.8, ORO, 0.006)
    for k in range(3):
        P.mas(elip(_gira(q, (0.30, 3.74 + 0.07 * k, 0), 2, 0.45), (0, 0, 0), (0.18 - 0.03 * k, 0.034, 0.022)), ORO, 0.008)
    return P


def jaulap(p):
    """jaula de carreras: pie de madera torneada, bandeja, barrotes dorados, percha y funda roja recogida en la cúpula; 0.78 x 1.92 m"""
    x, y, z = p
    P = Pieza(x.shape)
    r = np.hypot(x, z)
    th = np.arctan2(z, x)
    P.mas(np.maximum(r - perfil(y, [0.0, 0.04, 0.09, 0.14, 0.24, 0.32, 0.44, 0.60, 0.72, 0.79, 0.84], [0.25, 0.25, 0.20, 0.075, 0.060, 0.092, 0.050, 0.044, 0.060, 0.10, 0.17]), np.maximum(y - 0.84, -y)) * 0.8, NOGAL, 0.004)
    for yy in (0.115, 0.32, 0.72):
        P.mas(np.hypot(r - {0.115: 0.12, 0.32: 0.094, 0.72: 0.062}[yy], y - yy) - 0.014, LATON, 0.004)
    # bandeja con reborde y número
    P.mas(np.maximum(r - 0.352, np.abs(y - 0.862) - 0.026), NOGAL, 0.006)
    P.mas(np.hypot(r - 0.350, y - 0.892) - 0.022, ORO, 0.006)
    # barrotes hasta el hombro y luego la cúpula
    n = 18
    sec = 2 * np.pi / n
    dt = ((th / sec + 0.5) % 1 - 0.5) * sec
    Rb = np.where(y < 1.42, 0.335, 0.335 * np.sqrt(np.clip(1 - ((y - 1.42) / 0.30) ** 2, 0, 1)))
    ba = np.hypot(np.sin(dt) * r, np.hypot(np.minimum(y - 0.88, 0), np.where(y < 1.42, r - 0.335, np.hypot(r / 0.335, (y - 1.42) / 0.30) * 0.30 - 0.30)))
    P.mas(np.maximum(ba - 0.0088, y - 1.74) * 0.85, ORO, 0.004)
    for yy, m in ((1.10, 0.009), (1.42, 0.013)):
        P.mas(np.hypot(r - 0.335, y - yy) - m, ORO, 0.003)
    # percha, comedero y bebedero
    P.mas(cap(p, (-0.33, 1.000, 0), (0.33, 1.000, 0), 0.017), NOGAL, 0.004)
    P.mas(cajar(p, (0.265, 1.02, 0.10), (0.050, 0.040, 0.050), 0.02), AVA, 0.004)
    # funda de terciopelo recogida en lo alto, con flecos y borla
    e = np.hypot(r / 0.365, (y - 1.42) / 0.335)
    fo = np.maximum(np.maximum((e - 1) * 0.335 - 0.012 * np.cos(th * 9), -(e - 0.93) * 0.335), 1.545 + 0.030 * np.cos(th * 6) - y) * 0.8
    P.mas(fo, MARR, 0.004)
    P.mas(np.maximum(np.abs(y - 1.545 - 0.030 * np.cos(th * 6)) - 0.013, np.abs(e - 0.985) * 0.335 - 0.026) * 0.7, LATON, 0.004)
    P.mas(esf(p, (0, 1.775, 0), 0.040), ORO, 0.01)
    P.mas(np.hypot(np.hypot(x, y - 1.865) - 0.050, z) - 0.013, ORO, 0.004)
    return P


def contadorg(p):
    """contador de trinos de mano, en su peana: caja cromada, ventanilla negra (los números van aparte), pulsador y anilla; 0.74 x 0.80 m, mira a +z"""
    x, y, z = p
    P = Pieza(x.shape)
    P.mas(cajar(p, (0, 0.035, 0), (0.24, 0.035, 0.13), 0.02), NOGAL, 0.006)
    c = np.hypot(x, y - 0.36)
    P.mas(np.maximum(cajar(p, (0, 0.10, 0), (0.10, 0.08, 0.07), 0.02), 0 * x - 1), CROM, 0.02)
    P.mas(np.hypot(np.maximum(c - 0.250, 0), np.maximum(np.abs(z) - 0.055, 0)) - 0.045, CROM, 0.02)
    P.mas(np.hypot(c - 0.262, z - 0.085) - 0.018, AVIO, 0.004)
    P.mas(np.hypot(c - 0.262, z + 0.085) - 0.018, AVIO, 0.004)
    v = rect(x, y, 0, 0.375, 0.36, 0.185, 0.03)
    P.mas(np.maximum(np.abs(v - 0.010) - 0.018, np.abs(z - 0.108) - 0.018), LATON, 0.004)
    P.mas(np.maximum(v, np.abs(z - 0.098) - 0.008), NEGRO, 0.002)
    P.mas(np.maximum(texto(x, y, 'CHIRPS', 0, 0.215, 0.062, BOLD), np.abs(z - 0.102) - 0.010), MARR, 0.001)
    # pulsador, ruedecita de puesta a cero y anilla
    P.mas(cap(p, (0, 0.62, 0), (0, 0.695, 0), 0.040), CROM, 0.008)
    P.mas(np.hypot(np.maximum(np.hypot(x, z) - 0.062, 0), np.maximum(np.abs(y - 0.728) - 0.010, 0)) - 0.020, MARR, 0.004)
    w = np.hypot(y - 0.37, z)
    an = np.arctan2(y - 0.37, z)
    P.mas(np.maximum(w - 0.062 - 0.006 * np.cos(an * 14), np.abs(x - 0.335) - 0.030), LATON, 0.004)
    P.mas(cap(p, (0.26, 0.37, 0), (0.33, 0.37, 0), 0.026), CROM, 0.006)
    P.mas(np.hypot(np.hypot(x + 0.345, y - 0.37) - 0.062, z) - 0.016, CROM, 0.006)
    return P


def mesaj(p):
    """mesa de los jueces con su mantel morado de pliegues, fleco dorado y cartel; 2.5 x 0.84 m, mira a +z"""
    x, y, z = p
    P = Pieza(x.shape)
    P.mas(cajar(p, (0, 0.775, 0), (1.22, 0.030, 0.36), 0.025), AVA, 0.006)
    # caída del mantel con ondas que se abren abajo
    s = np.where(np.abs(x) > 1.10, z * 1.0, x)
    on = (0.016 + 0.030 * ss(0.75, 0.05, y)) * np.cos(s * 15)
    b = [np.abs(x) - (1.20 + 0.03 * ss(0.75, 0.05, y)), np.abs(z) - (0.34 + 0.03 * ss(0.75, 0.05, y))]
    d = np.hypot(np.maximum(b[0], 0), np.maximum(b[1], 0)) + np.minimum(np.maximum(b[0], b[1]), 0)
    P.mas(np.maximum(np.maximum(d - on, y - 0.79), 0.02 - y) * 0.75, AVA, 0.01)
    for yy, m in ((0.085, 0.024), (0.70, 0.016)):
        P.mas(np.maximum(np.abs(d - on) - 0.014, np.abs(y - yy) - m) * 0.75, LATON, 0.004)
    P.mas(cajar(p, (0, 0.40, 0.415), (0.62, 0.170, 0.028), 0.03), CREMA, 0.006)
    P.mas(np.maximum(np.abs(rect(x, y, 0, 0.40, 1.16, 0.26, 0.03)) - 0.008, np.abs(z - 0.444) - 0.010), LATON, 0.002)
    P.mas(np.maximum(texto(x, y, 'JUDGES', 0, 0.40, 0.165, BOLD), np.abs(z - 0.448) - 0.016), MARR, 0.002)
    return P


def _arces(p, cen, nor, rad, giro, grueso=0.013):
    """hojas de arce posadas en una superficie (misma idea que las flores del cerezo): devuelve la distancia a la más cercana, su número
    y si el punto cae en un nervio"""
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
    borde = r * (0.40 + 0.60 * q ** 1.7 + 0.045 * np.cos(an * 20))  # cinco puntas con sus dientes
    lam = np.abs(h + 0.30 * ro * ro / r - 0.010 * np.cos(an * 5)) - grueso  # se dobla hacia la copa, con las puntas caídas
    dd = np.maximum((ro - borde) * 0.55, lam)
    w = np.linalg.norm(d, axis=1)
    dd = np.where(w > 2.0 * r, np.maximum(dd, w - 1.3 * r), dd)
    nervio = (ro * np.sqrt(np.maximum(0.0, 1 - q * q)) < 0.010) & (ro < 0.80 * r)
    f = p[0].shape
    return dd.reshape(f).astype(F), i.reshape(f), nervio.reshape(f)


#: bolas de la copa: una nube de arce, no una pelota
ARCE = [(-0.95, 2.50, 0.15, 0.70), (0.98, 2.58, 0.10, 0.72), (0.02, 3.25, 0.0, 0.98), (-0.68, 3.35, -0.30, 0.68), (0.72, 3.42, 0.22, 0.66), (0.08, 2.48, 0.74, 0.66),
        (0.18, 2.46, -0.74, 0.66), (0.0, 3.92, 0.02, 0.60), (-0.55, 2.95, 0.66, 0.60), (0.60, 2.92, 0.70, 0.56)]


def _siembra(semilla, paso, r0, r1, fuera, caida):
    """centros, radios, hacia dónde miran y giro de las hojas que cubren la copa, sin amontonarse"""
    g = np.random.default_rng(semilla)
    C, R = np.array([c[:3] for c in ARCE], F), np.array([c[3] for c in ARCE], F)
    c, r, n = [], [], []
    for _ in range(9000):
        i = g.choice(len(R), p=R ** 2 / (R ** 2).sum())
        v = g.normal(size=3)
        v /= np.linalg.norm(v)
        q, a = C[i] + v * (R[i] + fuera), g.uniform(r0, r1)
        if (np.linalg.norm(C - q, axis=1) - R).min() < fuera - 0.05:
            continue
        if c and (np.linalg.norm(np.array(c) - q, axis=1) - paso * (np.array(r) + a)).min() < 0:
            continue
        m = v + g.normal(size=3) * 0.28 + np.array([0, caida, 0])
        c.append(q)
        r.append(a)
        n.append(m / np.linalg.norm(m))
    return np.array(c, F), np.array(n, F), np.array(r, F), g.uniform(0, 6.28, len(c)).astype(F)


HOJAS1 = _siembra(21, 0.66, 0.17, 0.235, 0.010, -0.25)
HOJAS2 = _siembra(22, 0.80, 0.15, 0.215, 0.055, 0.10)


def _reparte(P, d, i, nervio, colores, sem):
    """cada hoja, de su color, con el nervio más claro"""
    u = azar(i.astype(np.float64), sem)
    for k, m in enumerate(colores):
        P.mas(np.where((u * len(colores)).astype(int) == k, d, 9.0), m)
    for a, b in ((HOJR, HOJN), (HOJN, HOJY)):
        _tinta(P, nervio & (d < P.d + 0.002), a, b)


def arbolo(p):
    """arce de otoño: tronco con raíces y ramas y copa de bolas cubiertas de hojas de arce naranjas, rojas y amarillas; 3.4 x 4.5 m"""
    x, y, z = p
    P = Pieza(x.shape)
    r = np.hypot(x - 0.06 * np.sin(y * 2.2), z)
    th = np.arctan2(z, x)
    P.mas(np.maximum(r - perfil(y, [0.0, 0.12, 0.35, 0.9, 1.7, 2.4], [0.40, 0.27, 0.185, 0.150, 0.130, 0.10]) - 0.014 * np.cos(th * 7 + y * 3) - 0.060 * ss(0.32, 0.0, y) * np.cos(th * 5), np.maximum(y - 2.5, -y)) * 0.7, TRONC)
    for a, h, l in ((0.3, 1.45, 1.0), (2.2, 1.65, 0.9), (3.6, 1.35, 1.0), (5.1, 1.75, 0.9)):
        P.mas(tira(p, [(0.02, h, 0), (0.45 * l * np.cos(a), h + 0.45, 0.45 * l * np.sin(a)), (0.95 * l * np.cos(a), h + 1.15, 0.95 * l * np.sin(a))], [0.090, 0.060, 0.030], 0.05), TRONC, 0.06)
    P.mas(motas(p, np.array([c[:3] for c in ARCE], F), np.array([c[3] - 0.03 for c in ARCE], F), 0.05) + 0.016 * np.sin(x * 19 + 3 * np.sin(z * 9)) * np.sin(y * 21 + z * 7), HOJR, 0.03)
    for H, col, sem in ((HOJAS1, (HOJR, HOJN, HOJR, HOJN, HOJY), 3.0), (HOJAS2, (HOJN, HOJY, HOJR, HOJN, HOJY), 7.0)):
        d, i, nervio = _arces(p, H[0], H[1], H[2], H[3])
        _reparte(P, d, i, nervio, col, sem)
    return P


def _suelta(n, semilla, alto):
    """hojas caídas: casi planas, unas sobre otras, más altas en el centro del corro"""
    g = np.random.default_rng(semilla)
    j = np.arange(n)
    a, q = j * 2.39996 + g.uniform(-0.25, 0.25, n), np.sqrt((j + 0.6) / n) * 0.95
    c = np.stack([q * np.cos(a), 0.010 + alto * ss(1.0, 0.1, q) + g.uniform(0, 0.016, n), 0.80 * q * np.sin(a)], 1).astype(F)
    m = np.stack([g.normal(0, 0.24, n), np.ones(n), g.normal(0, 0.24, n)], 1)
    return c, (m / np.linalg.norm(m, axis=1, keepdims=True)).astype(F), g.uniform(0.075, 0.115, n).astype(F), g.uniform(0, 6.28, n).astype(F)


def hojasr(p):
    """corro de hojas de arce caídas, unas encima de otras; 2 m de ancho"""
    x, y, z = p
    P = Pieza(x.shape)
    r = np.hypot(x / 1.0, z / 0.8)
    al = 0.060 * ss(0.92, 0.10, r + 0.09 * np.sin(np.arctan2(z, x) * 7)) + 0.010 * np.sin(x * 26 + 3 * np.sin(z * 17)) * np.sin(z * 29 + x * 5)
    P.mas(np.maximum(np.maximum(y - al, -y - 0.01), r - 0.92) * 0.6, HOJR)
    for n, sem, alto, col in ((150, 5, 0.060, (HOJR, HOJN, HOJY)), (110, 6, 0.082, (HOJN, HOJY, HOJR, HOJN))):
        H = _suelta(n, sem, alto)
        d, i, nervio = _arces(p, H[0], H[1], H[2], H[3], 0.0065)
        _reparte(P, d, i, nervio, col, sem)
    return P


def nidod(p):
    """el nido del campeón: columna de mármol con guirnalda de oro, nido de billetes enrollados y cojín de terciopelo; 0.92 x 1.22 m"""
    x, y, z = p
    P = Pieza(x.shape)
    r = np.hypot(x, z)
    th = np.arctan2(z, x)
    for yy, h, R in ((0.045, 0.045, 0.40), (0.125, 0.040, 0.33), (0.885, 0.035, 0.31), (0.945, 0.030, 0.36)):
        P.mas(_disco(p, yy, h, R, 0.018), AVB, 0.008)
    P.mas(np.maximum(r - 0.250 + 0.016 * np.abs(np.cos(th * 9)) ** 0.6, np.abs(y - 0.51) - 0.38) * 0.8, AVB, 0.01)
    gy = 0.62 - 0.075 * np.abs(np.sin(th * 2)) ** 0.8
    P.mas(np.hypot(r - 0.262, y - gy) - 0.026 - 0.007 * np.cos(th * 40), ORO, 0.006)
    for k in range(4):
        a = k * np.pi / 2
        P.mas(esf(p, (0.268 * np.cos(a), 0.625, 0.268 * np.sin(a)), 0.050), ORO, 0.006)
    # billetes enrollados y trenzados en corona
    for k in range(3):
        an = th * 1.0 + k * 2.09
        P.mas((np.hypot(r - 0.335 - 0.034 * np.cos(an * 7), y - 1.075 - 0.044 * np.sin(an * 7)) - 0.040) * 0.75, BILLV, 0.004)
    for i in range(22):
        a = i / 22 * 2 * np.pi
        e = 0.6 * (azar(i, 1.0) - 0.3)
        g = _gira(_gira(p, (0.395 * np.cos(a), 1.055 + 0.075 * azar(i, 5.0), 0.395 * np.sin(a)), 1, a + 1.3 + 0.5 * azar(i, 3.0)), (0, 0, 0), 2, e)
        P.mas(cajar(g, (0, 0, 0), (0.085, 0.036, 0.007), 0.004), BILLV, 0.002)
        P.mas(np.maximum(np.hypot(g[0], g[1]) - 0.019, np.abs(g[2]) - 0.0095), LUZC, 0.001)
    P.mas(elip(p, (0, 1.035, 0), (0.305, 0.085, 0.305)), MARR, 0.01)
    P.mas(np.hypot(r - 0.298, y - 1.045) - 0.014, LATON, 0.004)
    return P


# ---------------------------------------------------------------- el aeropuerto
def pilart(p):
    """columna de la terminal: tronco blanco que se abre en cuatro ramas, aro de luz y banco redondo con plantas; 3.4 x 5.2 m"""
    x, y, z = p
    P = Pieza(x.shape)
    r = np.hypot(x, z)
    q = [np.abs(x), y, np.abs(z)]
    P.mas(np.maximum(r - perfil(y, [0.0, 0.5, 2.2, 3.0], [0.24, 0.19, 0.15, 0.18]), np.maximum(y - 3.0, -y)), AVB)
    P.mas(tira(q, [(0.0, 2.75, 0.0), (0.42, 3.62, 0.42), (1.20, 4.62, 1.20), (1.62, 5.16, 1.62)], [0.17, 0.125, 0.085, 0.070], 0.12), AVB, 0.10)
    P.mas(np.hypot(r - 0.33, y - 2.55) - 0.048, LUZC, 0.004)
    P.mas(np.minimum(cap(q, (0.14, 2.55, 0.0), (0.33, 2.55, 0.0), 0.016), cap(q, (0.0, 2.55, 0.14), (0.0, 2.55, 0.33), 0.016)), CROM, 0.006)
    # jardinera con plantas y banco corrido
    P.mas(np.maximum(np.abs(r - 0.50) - 0.040, np.abs(y - 0.30) - 0.30), CROM, 0.01)
    j = np.arange(46)
    c = np.stack([0.36 * np.cos(j * 2.4), 0.62 + 0.10 * azar(j, 1.0), 0.36 * np.sin(j * 2.4)], 1).astype(F)
    P.mas((motas(p, c, (0.095 + 0.05 * azar(j, 2.0)).astype(F), 0.03) + 0.012 * np.sin(x * 50) * np.sin(y * 47) * np.sin(z * 52)) * 0.85, VERDE, 0.01)
    P.mas(np.hypot(np.maximum(np.abs(r - 0.76) - 0.16, 0), np.maximum(np.abs(y - 0.435) - 0.020, 0)) - 0.030, AVIO, 0.006)
    th = np.arctan2(z, x)
    dt = ((th / (np.pi / 4) + 0.5) % 1 - 0.5) * np.pi / 4
    P.mas(np.maximum(np.abs(np.sin(dt) * r) - 0.022, np.maximum(np.abs(r - 0.74) - 0.10, np.abs(y - 0.20) - 0.21)), CROM, 0.01)
    # rótulo colgado de la columna: puertas de embarque
    P.mas(cajar(p, (0, 2.02, 0.21), (0.36, 0.150, 0.040), 0.03), AVA, 0.01)
    P.mas(np.maximum(texto(x, y, 'GATES 1-35', 0, 2.055, 0.082, BOLD), np.abs(z - 0.252) - 0.010), AVB, 0.001)
    P.mas(np.maximum(_losa(x, y - 1.945, z - 0.252, [(-0.10, 0.012), (0.03, 0.012), (0.03, 0.034), (0.10, 0.0), (0.03, -0.034), (0.03, -0.012), (-0.10, -0.012)], 0.010, 0.002), 0 * x - 1), LUZC, 0.001)
    return P


def arcodet(p):
    """arco detector de la aduana: dos torres con pilotos, dintel con CUSTOMS y alfombrilla con huellas; 1.7 x 2.62 m, mira a +z"""
    x, y, z = p
    P = Pieza(x.shape)
    q = [np.abs(x), y, z]
    P.mas(cajar(q, (0.66, 1.08, 0), (0.125, 1.08, 0.30), 0.05), AVG, 0.01)
    P.mas(cajar(q, (0.66, 1.12, 0), (0.135, 0.84, 0.215), 0.03), AVB, 0.01)
    for i in range(6):
        P.mas(cajar(q, (0.66, 0.46 + 0.26 * i, 0.302), (0.052, 0.085, 0.012), 0.012), SECG if i % 2 else LUZC, 0.003)
    P.mas(cajar(p, (0, 2.33, 0), (0.84, 0.215, 0.32), 0.07), AVA, 0.02)
    P.mas(np.maximum(np.abs(rect(x, y, 0, 2.33, 1.54, 0.30, 0.06)) - 0.010, np.abs(z - 0.322) - 0.012), LUZC, 0.003)
    P.mas(np.maximum(texto(x, y, 'CUSTOMS', 0, 2.33, 0.185, BOLD), np.abs(z - 0.326) - 0.020), AVB, 0.002)
    for s in (-1, 1):
        P.mas(np.maximum(np.hypot(x - s * 0.55, z) - 0.075, np.abs(y - 2.565) - 0.025), CROM, 0.004)
        P.mas(elip(p, (s * 0.55, 2.59, 0), (0.066, 0.078, 0.066)), MARR, 0.004)
    P.mas(cajar(p, (0, 0.012, 0.30), (0.50, 0.016, 0.56), 0.012), NOCHE, 0.004)
    for s in (-1, 1):
        P.mas(np.minimum(elip(p, (s * 0.12, 0.028, 0.40), (0.052, 0.008, 0.090)), elip(p, (s * 0.12, 0.028, 0.255), (0.040, 0.008, 0.045))), AMAR, 0.002)
    return P


def mesaad(p):
    """mesa de inspección de acero: patas con ruedas, balda con bandejas, flexo, sello, lupa y caja de guantes; 2.0 x 1.62 m, mira a +z"""
    x, y, z = p
    P = Pieza(x.shape)
    q = [np.abs(x), y, z]
    P.mas(cajar(p, (0, 0.815, 0), (0.98, 0.030, 0.42), 0.02), CROM, 0.004)
    P.mas(np.hypot(np.maximum(np.abs(rect(x, z, 0, 0, 1.94, 0.82, 0.05)) - 0.004, 0), np.maximum(np.abs(y - 0.852) - 0.008, 0)) - 0.012, METAL, 0.004)
    for zz in (-0.34, 0.34):
        P.mas(cap(q, (0.90, 0.10, zz), (0.90, 0.80, zz), 0.032), METAL, 0.006)
        P.mas(np.maximum(np.hypot(y - 0.052, z - zz) - 0.050, np.abs(q[0] - 0.90) - 0.020), NEGRO, 0.004)
        P.mas(cap(p, (-0.90, 0.30, zz), (0.90, 0.30, zz), 0.022), METAL, 0.006)
    P.mas(cajar(p, (0, 0.305, 0), (0.88, 0.014, 0.34), 0.010), METAL, 0.004)
    for cx, m in ((-0.55, AVA), (0.0, AVIO), (0.55, SECG)):
        d = cajar(p, (cx, 0.395, 0.02), (0.235, 0.078, 0.27), 0.03)
        P.mas(np.maximum(d, -cajar(p, (cx, 0.440, 0.02), (0.205, 0.090, 0.24), 0.02)), m, 0.004)
    # frente con rótulo
    P.mas(cajar(p, (0, 0.665, 0.415), (0.62, 0.090, 0.016), 0.015), AVA, 0.004)
    P.mas(np.maximum(texto(x, y, 'OPEN YOUR JACKET', 0, 0.665, 0.082, BOLD), np.abs(z - 0.432) - 0.010), LUZC, 0.001)
    # flexo
    P.mas(_disco(p, 0.872, 0.026, 0.110, 0.015, 0.74, -0.18), MARR, 0.004)
    P.mas(tira(p, [(0.74, 0.88, -0.18), (0.86, 1.22, -0.22), (0.58, 1.52, -0.14)], [0.018, 0.018, 0.018], 0.0), CROM, 0.004)
    P.mas(esf(p, (0.86, 1.22, -0.22), 0.034), MARR, 0.004)
    g = _gira(p, (0.50, 1.48, -0.08), 2, 0.55)
    P.mas(np.maximum(np.hypot(g[0], g[2]) - perfil(g[1], [-0.11, 0.05, 0.10], [0.160, 0.070, 0.04]), np.abs(g[1]) - 0.105) * 0.75, MARR, 0.006)
    P.mas(esf(g, (0, -0.095, 0), 0.070), LUZC, 0.004)
    # sello, almohadilla, lupa y guantes
    P.mas(cajar(p, (-0.76, 0.872, 0.16), (0.070, 0.028, 0.050), 0.012), NOGAL, 0.004)
    P.mas(tira(p, [(-0.76, 0.89, 0.16), (-0.76, 0.96, 0.16), (-0.76, 1.01, 0.16)], [0.022, 0.017, 0.034]), NOGAL, 0.01)
    P.mas(cajar(p, (-0.56, 0.862, 0.20), (0.085, 0.018, 0.055), 0.010), MARR, 0.004)
    P.mas(cajar(p, (-0.70, 0.915, -0.18), (0.150, 0.075, 0.095), 0.02), AVB, 0.004)
    P.mas(elip(p, (-0.70, 1.02, -0.18), (0.065, 0.060, 0.040)), AVA, 0.01)
    return P


def mostradora(p):
    """mostrador de facturación: frente curvo, báscula con cinta y pantalla con NEW YORK; 2.3 x 2.75 m, mira a +z"""
    x, y, z = p
    P = Pieza(x.shape)
    P.mas(cajar(p, (0.42, 0.52, 0), (0.70, 0.52, 0.30), 0.05), AVB, 0.01)
    P.mas(cajar(p, (0.42, 1.06, 0.03), (0.76, 0.032, 0.36), 0.03), AVA, 0.006)
    for k in range(5):
        P.mas(cajar(p, (0.42, 0.20 + 0.16 * k, 0.300), (0.62, 0.020, 0.014), 0.012), AVIO if k == 4 else AVG, 0.004)
    # báscula y cinta
    P.mas(cajar(p, (-0.70, 0.17, 0.06), (0.40, 0.17, 0.38), 0.04), AVG, 0.01)
    P.mas(cajar(p, (-0.70, 0.355, 0.06), (0.36, 0.026, 0.36), 0.02), NEGRO, 0.004)
    for k in range(6):
        P.mas(cap(p, (-1.04, 0.378, -0.24 + 0.12 * k), (-0.36, 0.378, -0.24 + 0.12 * k), 0.016), METAL, 0.003)
    P.mas(cajar(p, (-0.70, 0.17, 0.445), (0.13, 0.060, 0.012), 0.01), NEGRO, 0.003)
    P.mas(np.maximum(texto(x, y, '35 kg', -0.70, 0.17, 0.058, BOLD), np.abs(z - 0.458) - 0.007), LUZC, 0.001)
    # pantalla sobre dos postes
    for cx in (-0.78, 0.86):
        P.mas(cap(p, (cx, 0.3, -0.24), (cx, 2.16, -0.24), 0.036), CROM, 0.006)
    P.mas(cajar(p, (0.04, 2.40, -0.20), (1.12, 0.31, 0.070), 0.05), NOCHE, 0.008)
    P.mas(np.maximum(np.abs(rect(x, y, 0.04, 2.40, 2.12, 0.51, 0.04)) - 0.012, np.abs(z + 0.128) - 0.012), AVIO, 0.004)
    P.mas(np.maximum(texto(x, y, 'NEW YORK', 0.04, 2.46, 0.205, BOLD), np.abs(z + 0.126) - 0.018), LUZC, 0.002)
    P.mas(np.maximum(texto(x, y, 'NO SINGING ON BOARD', 0.04, 2.235, 0.078, BOLD), np.abs(z + 0.126) - 0.014), CELESTE, 0.001)
    # ordenador y teléfono
    P.mas(cajar(p, (0.66, 1.26, -0.10), (0.19, 0.130, 0.024), 0.02), NEGRO, 0.006)
    P.mas(cap(p, (0.66, 1.08, -0.10), (0.66, 1.16, -0.10), 0.030), AVG, 0.01)
    P.mas(cajar(p, (0.12, 1.125, 0.06), (0.10, 0.035, 0.075), 0.02), MARR, 0.006)
    P.mas(cap(p, (0.02, 1.185, 0.06), (0.22, 1.185, 0.06), 0.026), MARR, 0.01)
    return P


def carritom(p):
    """carrito de equipaje con cuatro maletas y una sombrerera; 1.25 x 1.55 m, mira a +z"""
    x, y, z = p
    P = Pieza(x.shape)
    P.mas(cajar(p, (0.04, 0.17, 0), (0.56, 0.026, 0.30), 0.02), CROM, 0.006)
    for cx in (-0.42, 0.50):
        for s in (-1, 1):
            P.mas(np.maximum(np.hypot(x - cx, y - 0.075) - 0.074, np.abs(z - s * 0.24) - 0.026), NEGRO, 0.004)
            P.mas(np.maximum(np.hypot(x - cx, y - 0.075) - 0.030, np.abs(z - s * 0.24) - 0.032), CROM, 0.004)
    for s in (-1, 1):
        P.mas(tira(p, [(-0.52, 0.18, s * 0.26), (-0.56, 0.96, s * 0.26)], [0.022, 0.022]), CROM, 0.006)
    P.mas(cap(p, (-0.56, 0.98, -0.28), (-0.56, 0.98, 0.28), 0.032), AVIO, 0.006)

    def maleta(c, b, m, cinta):
        d = cajar(p, c, b, 0.045)
        P.mas(d, m, 0.004)
        for s in (-1, 1):
            P.mas(np.maximum(np.abs(d) - 0.012, np.abs(x - c[0] - s * b[0] * 0.55) - 0.024), cinta, 0.003)
            P.mas(cajar(p, (c[0] + s * b[0] * 0.55, c[1] + b[1] * 0.45, c[2] + b[2] + 0.010), (0.030, 0.034, 0.010), 0.006), LATON, 0.002)
        P.mas(tira(p, [(c[0] - 0.07, c[1] + b[1], c[2]), (c[0] - 0.06, c[1] + b[1] + 0.05, c[2]), (c[0] + 0.06, c[1] + b[1] + 0.05, c[2]), (c[0] + 0.07, c[1] + b[1], c[2])], [0.014] * 4), NEGRO, 0.004)
        for s in (-1, 1):
            for t in (-1, 1):
                P.mas(elip(p, (c[0] + s * (b[0] - 0.02), c[1] + t * (b[1] - 0.02), c[2] + b[2] - 0.02), (0.050, 0.050, 0.036)), cinta, 0.004)

    maleta((0.06, 0.40, 0.0), (0.46, 0.190, 0.24), MARR, CUERO)
    maleta((-0.10, 0.755, 0.0), (0.33, 0.150, 0.21), AVA, NOCHE)
    maleta((0.05, 1.035, 0.0), (0.27, 0.115, 0.19), LUZC, CUERO)
    q = [x - 0.38, y - 0.70, z]
    P.mas(np.maximum(np.hypot(q[0], q[2]) - 0.15, np.abs(q[1]) - 0.095), RULR, 0.006)
    P.mas(np.maximum(np.hypot(q[0], q[2]) - 0.162, np.abs(q[1] - 0.080) - 0.034), RULR2, 0.004)
    # pegatinas de viaje
    P.mas(np.maximum(np.hypot(x - 0.12, y - 0.42) - 0.085, np.abs(z - 0.244) - 0.008), AVA, 0.001)
    P.mas(np.maximum(texto(x, y, 'NYC', 0.12, 0.42, 0.055, BOLD), np.abs(z - 0.252) - 0.007), AVB, 0.001)
    P.mas(np.maximum(rect(x, y, -0.13, 0.36, 0.13, 0.10, 0.01), np.abs(z - 0.244) - 0.008), SECG, 0.001)
    return P


# ---------------------------------------------------------------- la balanza del dinero
def balanzab(p):
    """pie de la balanza: basa de escalones, columna acanalada y remate donde bascula el brazo (y = 2.15); 1.0 x 2.42 m"""
    x, y, z = p
    P = Pieza(x.shape)
    r = np.hypot(x, z)
    th = np.arctan2(z, x)
    for yy, h, R, m in ((0.05, 0.05, 0.50, NOGAL), (0.135, 0.040, 0.42, NOGAL), (0.205, 0.035, 0.32, ORO)):
        P.mas(_disco(p, yy, h, R, 0.02), m, 0.006)
    P.mas(np.maximum(r - perfil(y, [0.22, 0.30, 0.38, 0.48, 1.50, 1.62, 1.74, 1.84], [0.24, 0.13, 0.150, 0.092, 0.074, 0.120, 0.085, 0.100]) + 0.010 * np.abs(np.cos(th * 6)) ** 0.7 * (y > 0.5) * (y < 1.5), np.maximum(y - 1.84, 0.2 - y)) * 0.8, ORO, 0.006)
    for s in (-1, 1):
        P.mas(cap(p, (0, 1.80, s * 0.075), (0, 2.16, s * 0.075), 0.036, 0.030), ORO, 0.01)
        P.mas(np.maximum(np.hypot(x, y - 2.15) - 0.075, np.abs(z - s * 0.085) - 0.022), LATON, 0.006)
    P.mas(cap(p, (0, 2.15, -0.13), (0, 2.15, 0.13), 0.026), CROM, 0.004)
    P.mas(cap(p, (0, 2.24, 0), (0, 2.30, 0), 0.050, 0.030), ORO, 0.02)
    P.mas(np.maximum(cajar(p, (0, 2.22, 0), (0.036, 0.030, 0.105), 0.02), 0 * x - 1), ORO, 0.01)
    P.mas(esf(p, (0, 2.36, 0), 0.058), ORO, 0.01)
    # placa
    P.mas(np.maximum(np.maximum(rect(x, y, 0, 0.135, 0.34, 0.070, 0.02), np.abs(z - 0.425) - 0.014), 0 * x - 1), LATON, 0.003)
    return P


def brazob(p):
    """brazo de la balanza, con el eje en el origen y los ganchos en x = ±1.18, y = -0.10"""
    x, y, z = p
    P = Pieza(x.shape)
    ax = np.abs(x)
    q = [ax, y, z]
    P.mas(tira(q, [(0.0, 0.0, 0), (0.40, 0.075, 0), (0.80, 0.050, 0), (1.14, -0.030, 0)], [0.062, 0.046, 0.036, 0.030], 0.05), ORO, 0.01)
    P.mas(np.maximum(np.hypot(x, y) - 0.105, np.abs(z) - 0.034), ORO, 0.01)
    P.mas(np.maximum(np.abs(np.hypot(x, y) - 0.075) - 0.012, np.abs(z) - 0.044), LATON, 0.003)
    P.mas(np.abs(np.hypot(np.hypot(ax - 0.46, y + 0.045) - 0.080, z)) - 0.020, ORO, 0.01)
    P.mas(np.abs(np.hypot(np.hypot(ax - 0.70, y + 0.030) - 0.050, z)) - 0.016, ORO, 0.01)
    P.mas(esf(q, (1.17, -0.035, 0), 0.046), LATON, 0.006)
    P.mas(np.hypot(np.hypot(ax - 1.18, y + 0.105) - 0.032, z) - 0.011, CROM, 0.004)
    P.mas(cap(p, (0, 0.05, 0), (0, 0.30, 0), 0.016, 0.008), MARR, 0.01)
    return P


def platob(p):
    """platillo con sus tres cadenas; el gancho queda en el origen y el plato a y = -0.98; 0.98 m de ancho"""
    x, y, z = p
    P = Pieza(x.shape)
    r = np.hypot(x, z)
    P.mas(np.maximum(np.maximum(np.abs(np.hypot(r / 0.47, (y + 0.92) / 0.13) - 1) * 0.13 - 0.016, y + 0.925), -9.0) * 0.7, ORO, 0.004)
    P.mas(np.hypot(r - 0.472, y + 0.925) - 0.024, LATON, 0.006)
    P.mas(np.hypot(np.hypot(x, y + 0.02) - 0.030, z) - 0.010, CROM, 0.004)
    P.mas(esf(p, (0, -0.075, 0), 0.034), ORO, 0.006)
    for k in range(3):
        a = np.pi / 2 + k * 2 * np.pi / 3
        A, B = np.array((0.0, -0.085, 0.0)), np.array((0.455 * np.cos(a), -0.915, 0.455 * np.sin(a)))
        n = 13
        for i in range(n):
            c = A + (B - A) * (i + 0.5) / n
            P.mas(elip(p, c, (0.017, 0.037, 0.017)), ORO if i % 2 else LATON, 0.002)
    return P


# ---------------------------------------------------------------- la celda del jefe
@repetible(3.2)
def murocel(p):
    """pared de celda, módulo de 3.2 x 3.1 m: sillares, ventana con barrotes, rayas de contar los días y camastro colgado de cadenas; mira a +z"""
    x, y, z = p
    P = Pieza(x.shape)
    u = x - 1.6
    L = np.abs(u) - 1.606
    b, r = losetas(x, y, 0.64, 0.31)
    P.mas(np.maximum(np.maximum(np.abs(y - 1.55) - 1.55, np.abs(z + 0.09) - 0.09 - 0.030 * ss(0.003, 0.030, b) - 0.014 * r - 0.006 * np.sin(x * 31 + 5 * r) * np.sin(y * 27)), L) * 0.85, PIEDC)
    _tinta(P, r > 0.62, PIEDC, PIEDC2)
    # ventana alta con alféizar y cuatro barrotes
    v = rect(u, y, 0.72, 2.28, 0.86, 0.62, 0.05)
    P.mas(np.maximum(np.abs(v - 0.055) - 0.060, np.abs(z - 0.02) - 0.060), PIEDC2, 0.012)
    P.menos(np.maximum(v, np.abs(z) - 0.30), 0.012)
    for k in range(4):
        P.mas(np.maximum(np.hypot(u - 0.72 + 0.27 - 0.18 * k, z + 0.03) - 0.026, np.abs(y - 2.28) - 0.36), HIERRO, 0.004)
    # rayas de contar los días, de cinco en cinco
    for g in range(6):
        cx, cy = -1.18 + 0.36 * (g % 3), 2.42 - 0.40 * (g // 3)
        d = np.min([segm2(u, y, (cx + 0.055 * i, cy - 0.12), (cx + 0.055 * i + 0.012 * (i % 2), cy + 0.12)) for i in range(4)] + [segm2(u, y, (cx - 0.045, cy - 0.09), (cx + 0.21, cy + 0.09))], axis=0)
        P.menos(np.maximum(d - 0.011, np.abs(z - 0.02) - 0.050), 0.006, AVB)
    # camastro con colchón a rayas, almohada y manta
    P.mas(cajar(p, (0.95, 0.62, 0.34), (0.82, 0.030, 0.33), 0.02), HIERRO, 0.006)
    P.mas(cajar(p, (0.95, 0.705, 0.34), (0.79, 0.062, 0.305), 0.05), AVB, 0.004)
    _tinta(P, (np.abs(((x / 0.13) % 1) - 0.5) < 0.17) & (y > 0.60) & (y < 0.80) & (z > 0.03), AVB, AVA)
    P.mas(elip(p, (0.33, 0.80, 0.33), (0.15, 0.070, 0.22)), AVB, 0.01)
    P.mas((cajar(p, (1.32, 0.745, 0.35), (0.42, 0.048, 0.335), 0.04) - 0.008 * np.sin(x * 26 + 4 * z) * np.sin(z * 23)) * 0.85, MARR, 0.008)
    for cx in (0.20, 1.70):
        for i in range(12):
            t = (i + 0.5) / 12
            P.mas(elip(p, (cx, 0.64 + 0.88 * t, 0.62 * (1 - t) + 0.02), (0.018, 0.044, 0.026)), HIERRO, 0.003)
    P.mas(np.maximum(np.maximum(np.abs(y - 0.10) - 0.10, np.abs(z - 0.03) - 0.05), L), PIEDC2, 0.02)
    return P


def rejac(p):
    """reja de la celda con su puerta y cerradura; 3.3 x 3.0 m, los barrotes en z = 0"""
    x, y, z = p
    P = Pieza(x.shape)
    n = np.clip(np.round(x / 0.206), -8, 8)
    P.mas(np.maximum(np.hypot(x - 0.206 * n, z) - 0.030, np.abs(y - 1.5) - 1.5), HIERRO)
    for yy in (0.10, 0.98, 2.62, 2.94):
        P.mas(cajar(p, (0, yy, 0), (1.68, 0.040, 0.034), 0.012), HIERRO, 0.006)
        for k in range(-8, 9, 2):
            P.mas(esf(p, (0.206 * k, yy, 0.036), 0.020), CROM, 0.003)
    for cx in (-0.62, 0.62):
        P.mas(cajar(p, (cx, 1.5, 0), (0.044, 1.5, 0.046), 0.012), HIERRO, 0.004)
    P.mas(cajar(p, (0.47, 1.20, 0.03), (0.125, 0.150, 0.055), 0.02), CROM, 0.006)
    P.mas(np.maximum(np.minimum(np.hypot(x - 0.47, y - 1.235) - 0.026, np.maximum(np.abs(x - 0.47) - 0.011, np.abs(y - 1.185) - 0.050)), np.abs(z - 0.085) - 0.010), NEGRO, 0.001)
    P.mas(cap(p, (0.40, 1.10, 0.085), (0.54, 1.10, 0.085), 0.013), LATON, 0.004)
    return P


def calendr(p):
    """calendario de taco para colgar: tabla, cabecera roja con anillas y taco de hojas (el número va aparte); 0.74 x 0.98 m, mira a +z"""
    x, y, z = p
    P = Pieza(x.shape)
    P.mas(cajar(p, (0, 0.49, 0), (0.36, 0.47, 0.022), 0.03), NOGAL, 0.006)
    for k in range(5):
        P.mas(cajar(p, (0.004 * k, 0.375 - 0.004 * k, 0.030 + 0.010 * k), (0.305, 0.295, 0.0045), 0.004), AVB if k % 2 else CREMA, 0.0)
    P.mas(cajar(p, (0, 0.775, 0.046), (0.325, 0.110, 0.042), 0.02), MARR, 0.004)
    P.mas(np.maximum(texto(x, y, 'DAY', 0, 0.768, 0.105, BOLD), np.abs(z - 0.090) - 0.012), AVB, 0.001)
    for s in (-1, 1):
        P.mas(np.hypot(np.hypot(y - 0.885, z - 0.045) - 0.050, x - s * 0.18) - 0.014, CROM, 0.003)
    P.mas(tira(p, [(-0.12, 0.93, -0.005), (0.0, 1.03, -0.005), (0.12, 0.93, -0.005)], [0.007] * 3), HIERRO, 0.002)
    return P


def fajor(p):
    """un fajo gordo de billetes con su faja, de pie sobre el canto largo; 0.36 x 0.17 m, mira a +z"""
    x, y, z = p
    P = Pieza(x.shape)
    ra = 0.0022 * np.cos(z * 420)
    P.mas(cajar(p, (0, 0.085, 0), (0.180 + ra, 0.082 + ra, 0.070), 0.008), BILLV, 0.002)
    P.mas(cajar(p, (0, 0.085, 0), (0.050, 0.088, 0.077), 0.008), LUZC, 0.002)
    P.mas(np.maximum(texto(x, y, '$', 0, 0.085, 0.085, BOLD), np.abs(z - 0.079) - 0.006), VERDE, 0.001)
    for s in (-1, 1):
        P.mas(np.maximum(np.abs(np.hypot((x - s * 0.115) / 0.042, (y - 0.085) / 0.052) - 1) * 0.045 - 0.006, np.abs(z - 0.071) - 0.005), LUZC, 0.001)
    return P


FIG = {'arcogp': arcogp, 'jaulap': jaulap, 'contadorg': contadorg, 'mesaj': mesaj, 'arbolo': arbolo, 'hojasr': hojasr, 'nidod': nidod, 'pilart': pilart, 'arcodet': arcodet, 'mesaad': mesaad,
       'mostradora': mostradora, 'carritom': carritom, 'balanzab': balanzab, 'brazob': brazob, 'platob': platob, 'murocel': murocel, 'rejac': rejac, 'calendr': calendr, 'fajor': fajor}
PARTES = {
    'arcogp': {'esc': 2.4, 'cajas': [((-2.62, -0.02, -0.42), (2.62, 4.00, 0.42), 2.0, 90000)]},
    'jaulap': {'esc': 0.7, 'cajas': [((-0.42, -0.02, -0.42), (0.42, 1.96, 0.42), 0.8, 90000)]},
    'contadorg': {'esc': 0.6, 'cajas': [((-0.46, -0.01, -0.18), (0.42, 0.79, 0.18), 0.6, 36000)]},
    'mesaj': {'esc': 1.3, 'cajas': [((-1.34, -0.01, -0.46), (1.34, 0.85, 0.50), 1.2, 50000)]},
    'arbolo': {'esc': 2.0, 'cajas': [((-1.80, -0.02, -1.72), (1.80, 4.55, 1.72), 2.0, 90000)]},
    'hojasr': {'esc': 1.0, 'cajas': [((-1.08, -0.02, -0.90), (1.08, 0.24, 0.90), 1.0, 50000)]},
    'nidod': {'esc': 0.8, 'cajas': [((-0.52, -0.01, -0.52), (0.52, 1.24, 0.52), 0.8, 80000)]},
    'pilart': {'esc': 2.0, 'cajas': [((-1.74, -0.02, -1.74), (1.74, 5.20, 1.74), 1.9, 80000)]},
    'arcodet': {'esc': 1.4, 'cajas': [((-0.92, -0.02, -0.40), (0.92, 2.70, 0.90), 1.2, 50000)]},
    'mesaad': {'esc': 1.1, 'cajas': [((-1.04, -0.02, -0.48), (1.04, 1.64, 0.48), 1.0, 70000)]},
    'mostradora': {'esc': 1.4, 'cajas': [((-1.16, -0.02, -0.42), (1.22, 2.74, 0.50), 1.2, 60000)]},
    'carritom': {'esc': 1.0, 'cajas': [((-0.64, -0.02, -0.36), (0.66, 1.26, 0.36), 0.9, 70000)]},
    'balanzab': {'esc': 1.1, 'cajas': [((-0.54, -0.02, -0.54), (0.54, 2.44, 0.54), 1.1, 50000)]},
    'brazob': {'esc': 0.9, 'cajas': [((-1.26, -0.18, -0.12), (1.26, 0.34, 0.12), 0.9, 40000)]},
    'platob': {'esc': 0.7, 'cajas': [((-0.52, -1.08, -0.52), (0.52, 0.04, 0.52), 0.8, 60000)]},
    'murocel': {'esc': 1.6, 'cajas': [((-0.03, -0.02, -0.14), (3.23, 3.12, 0.74), 1.4, 100000)]},
    'rejac': {'esc': 1.4, 'cajas': [((-1.72, -0.02, -0.08), (1.72, 3.04, 0.13), 1.3, 60000)]},
    'calendr': {'esc': 0.6, 'cajas': [((-0.42, -0.02, -0.05), (0.42, 1.06, 0.15), 0.6, 30000)]},
    'fajor': {'esc': 0.3, 'cajas': [((-0.21, -0.02, -0.10), (0.21, 0.20, 0.10), 0.3, 24000)]},
}
TEXTURA = {'arcogp': 330, 'jaulap': 900, 'contadorg': 1200, 'mesaj': 560, 'arbolo': 360, 'hojasr': 700, 'nidod': 900, 'pilart': 330, 'arcodet': 560, 'mesaad': 700, 'mostradora': 560, 'carritom': 760,
           'balanzab': 640, 'brazob': 760, 'platob': 900, 'murocel': 440, 'rejac': 440, 'calendr': 1200, 'fajor': 2200}
PLANAS = {}
