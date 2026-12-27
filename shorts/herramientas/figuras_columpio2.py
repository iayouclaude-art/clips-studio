# Esculturas del vídeo 18 (el columpio que no se mueve), segunda parte: el paseo marítimo de Atlantic City (pabellón, barandilla, tiendas,
# noria), los dos trenes (el de al lado y el nuestro por dentro) y la Oktoberfest de hoy (la casa del columpio de la bruja, la carpa,
# la jarra gigante y la mesa). Las usa esculpir.py.
import numpy as np

from barro import F, Pieza, cajar, cap, elip, esf, motas, perfil, poli2, segm2, smax, smin, ss, tira  # noqa: F401
from figuras_columpio import (AMAR, AZUL, BLANCO, BRONCE, BURD, BURD2, CELESTE, COBRE, CORAL, CREMA, CREMA2, CREMA3, CREMAT, CUERO, CUERO2, GOMA, GRANATE, HIERRO, HOJA, LATON, LENGUA,  # noqa: F401
                              MADW, MADW2, MADW3, MARFIL, MENTA, METAL, MORADO, NARANJA, NEGRO, NOCHE, NOGAL, NOGAL2, OJO, ORO, PETROL, ROBLE, ROBLE2, ROJO, ROSA, TEAL, TEAL2, TEAL3, VERDE, VERDE2, VERDECL, YESO, _bolos, _perno,
                              azar, losetas, rect, repetible, talla, texto)
from figuras_columpio import COLOR as _COLOR
from figuras_wei import Relieve

(TABLA, TABLA2, TABLA3, CASAM, CASAM2, TEJAM, PIELB, PELOB, AZULB, CERVEZA, ESPUMA, VENTL, TRENB, TRENB2, TRENC, TRENN, ASIENT, ASIENT2, PLAST, PLAST2, TURQP) = range(58, 79)
COLOR = {
    **_COLOR,
    # tablas pintadas del pabellón
    TABLA: ('#8c6a48', '#d8b888', '#fff0cc', '#fffdf2'), TABLA2: ('#846040', '#ccaa78', '#f6e2ba', '#fff8e4'), TABLA3: ('#7a5838', '#c09c6c', '#ecd4a8', '#fff4d8'),
    # la casa de la bruja: morado, tejas y su piel verde
    CASAM: ('#180a30', '#3c1e68', '#6c3ca8', '#b48ce8'), CASAM2: ('#140828', '#321858', '#5a3092', '#a078d8'), TEJAM: ('#0c0a28', '#242058', '#44408c', '#9490dc'),
    PIELB: ('#1c4414', '#4c8c28', '#8cd04c', '#dcff9c'), PELOB: ('#4c1408', '#a83c10', '#f07c28', '#ffd08c'), AZULB: ('#0c3478', '#1c68c8', '#4ca4f8', '#c4e8ff'),
    CERVEZA: ('#8c4408', '#d88414', '#ffb82c', '#ffeca0'), ESPUMA: ('#b8a884', '#ecdcb8', '#fffaec', '#ffffff'), VENTL: ('#c87c10', '#ffc034', '#ffe67c', '#fffbe0'),
    # los trenes
    TRENB: ('#7c8494', '#c4ccd8', '#f4f8fc', '#ffffff'), TRENB2: ('#0c5058', '#148c94', '#34ccc8', '#c4fff4'), TRENC: ('#a83408', '#f06c14', '#ff9c3c', '#ffe0a8'), TRENN: ('#14182c', '#2a3150', '#4a547c', '#a4b0d8'),
    ASIENT: ('#101c54', '#20389c', '#4068e0', '#b0c8ff'), ASIENT2: ('#0c1644', '#1a2e84', '#3454c4', '#94b0f4'), PLAST: ('#746c64', '#b8b0a4', '#ece4d8', '#ffffff'), PLAST2: ('#5c5650', '#9c948a', '#d0c8bc', '#fcf4e8'),
    TURQP: ('#084850', '#0f8c90', '#38c8c0', '#c8fff4'),
}
ARRIBA = {}
VETEADO = {}
BARNIZ = {}
RYE, PIRATA = 'Rye-Regular', 'PirataOne-Regular'


# ---------------------------------------------------------------- ayudas
def _bombillas(P, p, pts, r=0.062, m=AMAR):
    """bombillas con su casquillo, de cara a +z"""
    from scipy.spatial import cKDTree

    pts = np.asarray(pts, F)
    q = np.stack([v.ravel() for v in p], 1)
    _, i = cKDTree(pts).query(q)
    d = (q - pts[i])
    e = (np.linalg.norm(d, axis=1) - r).reshape(p[0].shape).astype(F)
    c = np.maximum(np.hypot(d[:, 0], d[:, 1]) - r * 1.35, np.abs(d[:, 2] + r * 0.9) - r * 0.45).reshape(p[0].shape).astype(F)
    P.mas(c, LATON, 0.004)
    P.mas(e, m, 0.006)


def _letras(P, x, y, z, txt, cx, cy, alto, z0, gr, m, borde=None, mb=NOCHE, fuente=RYE):
    """letras gruesas en relieve con su canto de otro color por detrás"""
    t = texto(x, y, txt, cx, cy, alto, fuente)
    if borde:
        P.mas(np.maximum(t - borde, np.abs(z - z0 - gr * 0.35) - gr * 0.35) * 0.9, mb, 0.004)
    P.mas(np.maximum(t, np.abs(z - z0 - gr / 2) - gr / 2) * 0.9, m, 0.003)


def _camino(pts, paso):
    """puntos cada `paso` a lo largo de una línea quebrada"""
    pts = np.asarray(pts, float)
    l = np.r_[0, np.cumsum(np.linalg.norm(np.diff(pts, axis=0), axis=1))]
    n = max(2, int(round(l[-1] / paso)) + 1)
    s = np.linspace(0, l[-1], n)
    return np.stack([np.interp(s, l, pts[:, k]) for k in range(pts.shape[1])], 1)


# ---------------------------------------------------------------- el paseo
def pabellonc(p):
    """el pabellón del columpio: arco de herradura con cortinas, columnas de caramelo, letrero de bombillas y dos torres de cebolla; 8.6 x 8.3 m, el
    hueco de la puerta mide 2.5 m"""
    x, y, z = p
    P = Pieza(x.shape)
    ax = np.abs(x)
    hueco = np.minimum(np.maximum(ax - 1.22, y - 2.70), np.hypot(x, y - 2.70) - 1.42)
    # pared de tablas solapadas
    fila = np.floor(y / 0.26)
    sol = 0.030 * (1 - (y / 0.26) % 1)
    pared = np.maximum(np.maximum(ax - 3.95, np.abs(y - 2.6) - 2.6), np.abs(z) - 0.10 - sol)
    P.mas(np.maximum(pared, -hueco), TABLA)
    P.m = np.where(P.m == TABLA, np.where(azar(fila, 3.0) < 0.35, TABLA2, np.where(azar(fila, 3.0) < 0.6, TABLA3, TABLA)), P.m).astype(np.int8)
    # zócalo, cornisa con dentículos y friso rojo
    P.mas(np.maximum(cajar(p, (0, 0.22, 0.05), (4.02, 0.22, 0.17), 0.02), -(hueco - 0.16)), TEAL2, 0.006)
    P.mas(cajar(p, (0, 5.20, 0.10), (4.18, 0.11, 0.30), 0.03), ORO, 0.01)
    P.mas(cajar(p, (0, 5.00, 0.08), (4.05, 0.11, 0.22), 0.02), ROJO, 0.01)
    k = (x + 4.2) % 0.34 - 0.17
    P.mas(np.maximum(cajar((k, y, z), (0, 5.02, 0.30), (0.062, 0.075, 0.07), 0.014), ax - 4.02), CREMAT, 0.004)
    # marco del arco con dovelas de dos colores
    r, a = np.hypot(x, y - 2.70), np.arctan2(y - 2.70, x)
    marco = np.maximum(np.maximum(hueco - 0.30, -hueco), np.abs(z - 0.10) - 0.17)
    P.mas(marco, ROJO, 0.01)
    dov = np.where(y > 2.70 - 0.72, np.floor((a + np.pi) / (np.pi / 11)), np.floor(y / 0.42) + 40)
    P.m = np.where((P.m == ROJO) & (np.abs(hueco - 0.15) < 0.16) & (y < 4.45) & (dov % 2 == 0), CREMAT, P.m).astype(np.int8)
    for q in (0.0, 0.30):
        P.mas(np.maximum(np.maximum(np.abs(hueco - q) - 0.040, np.abs(z - 0.13) - 0.19), -y), ORO, 0.008)
    # cortinas a los lados del hueco, por detrás
    an = 0.42 + 0.30 * ss(1.1, 0.1, y) + 0.55 * ss(1.35, 3.2, y)
    pl = 0.05 * np.cos(ax * 34 + 0.6 * np.sin(y * 2))
    P.mas(np.maximum(np.maximum(1.30 - an - ax, ax - 1.50), np.maximum(np.abs(z + 0.20 - pl) - 0.050, np.maximum(-y, y - 4.10))) * 0.8, BURD, 0.004)
    P.mas(np.maximum(np.maximum(np.abs(y - 1.22 - 0.25 * (1.3 - ax)) - 0.050, np.maximum(0.80 - ax, ax - 1.36)), np.abs(z + 0.16) - 0.10), ORO, 0.008)
    on = 0.16 * np.abs(np.sin(x * np.pi / 0.52))
    P.mas(np.maximum(np.maximum(np.hypot(x, y - 2.70) - 1.50, 3.62 - on - y), np.abs(z + 0.12 - 0.03 * np.cos(x * 24)) - 0.045), BURD, 0.004)
    P.mas(np.maximum(np.maximum(np.hypot(x, y - 2.70) - 1.46, np.abs(y - 3.62 + on) - 0.035), np.abs(z + 0.10) - 0.07), ORO, 0.004)
    # columnas de caramelo
    for cx in (1.92, 3.62):
        ro, an_ = np.hypot(ax - cx, z - 0.36), np.arctan2(z - 0.36, (ax - cx))
        c = np.maximum(ro - perfil(y, [0, 0.10, 0.34, 0.42, 0.52, 4.20, 4.34, 4.46, 4.60, 4.92], [0.30, 0.31, 0.27, 0.20, 0.185, 0.175, 0.20, 0.19, 0.26, 0.31]), np.maximum(-y, y - 4.92)) * 0.85
        P.mas(c, BLANCO, 0.01)
        raya = ((an_ / (2 * np.pi) + y / 0.86) % 1) < 0.5
        P.m = np.where((c < 0.03) & (P.m == BLANCO), np.where((y < 0.42) | (y > 4.30), ORO, np.where(raya, ROJO, BLANCO)), P.m).astype(np.int8)
    # el letrero: tablero azul de noche con el borde de arriba curvo, filete de oro y bombillas
    arriba = 7.02 + 0.52 * np.cos(np.clip(x / 3.72, -1, 1) * np.pi / 2)
    tab = np.maximum(np.maximum(ax - 3.72, 5.36 - y), (y - arriba) * 0.93)
    P.mas(np.maximum(tab, np.abs(z - 0.42) - 0.09), PETROL, 0.01)
    P.mas(np.maximum(np.abs(tab + 0.09) - 0.085, np.abs(z - 0.44) - 0.13), ROJO, 0.01)
    for q in (0.0, 0.185):
        P.mas(np.maximum(np.abs(tab + q) - 0.024, np.abs(z - 0.46) - 0.15), ORO, 0.006)
    xs = np.linspace(-3.63, 3.63, 60)
    bor = [(-3.63, 5.45)] + [(q, 6.93 + 0.52 * np.cos(q / 3.72 * np.pi / 2)) for q in xs] + [(3.63, 5.45)]
    b1, b2 = _camino(bor, 0.40), _camino([(-3.63, 5.45), (3.63, 5.45)], 0.40)[1:-1]
    _bombillas(P, p, [(u, v, 0.62) for u, v in np.r_[b1, b2]], 0.068)
    _letras(P, x / 1.34, y, z, 'HAUNTED', 0, 6.82, 0.68, 0.50, 0.11, CREMAT, 0.045, ROJO)
    _letras(P, x / 1.34, y, z, 'SWING', 0, 6.00, 0.78, 0.50, 0.13, AMAR, 0.050, ROJO)
    # estrellas y una luna a los lados de SWING
    for s in (-1, 1):
        u, v = x - s * 2.98, y - 6.00
        q, t = np.hypot(u, v), np.arctan2(u, v)
        est = q * np.cos((t + np.pi / 5) % (2 * np.pi / 5) - np.pi / 5) / 0.30 - 1 + 0.42 * np.abs(np.cos(t * 2.5)) * 0
        punta = q - 0.30 * (0.62 + 0.38 * np.cos(t * 5))
        P.mas(np.maximum(punta * 0.7, np.abs(z - 0.54) - 0.05) + 0 * est, ORO, 0.006)
    # abanico de rayos de sol arriba (el sol de oro lo pone la escena)
    r2, a2 = np.hypot(x, y - 7.30), np.arctan2(y - 7.30, x)
    ab = np.maximum(np.maximum(r2 - 1.02 - 0.05 * np.cos(a2 * 26), 7.30 - y), np.abs(z - 0.20) - 0.09)
    P.mas(ab, ROJO, 0.01)
    P.m = np.where((P.m == ROJO) & (y > 7.30) & (r2 < 1.1) & (np.floor(a2 / (np.pi / 13)) % 2 == 0) & (z < 0.31), AMAR, P.m).astype(np.int8)
    P.mas(np.maximum(np.maximum(np.abs(r2 - 1.02) - 0.05, 7.28 - y), np.abs(z - 0.22) - 0.13), ORO, 0.01)
    # torres con cúpula de cebolla a rayas
    u = ax - 3.62
    ro, an_ = np.hypot(u, z - 0.12), np.arctan2(z - 0.12, u)
    P.mas(np.maximum(ro - 0.50, np.abs(y - 5.75) - 0.55), TABLA2, 0.01)
    P.mas(np.maximum(np.maximum(np.minimum(np.abs(u) - 0.16, 9.0), np.maximum(5.50 - y, np.minimum(y - 5.95, np.hypot(u, y - 5.95) - 0.16))), np.abs(z - 0.62) - 0.06), NOCHE, 0.004)
    P.mas(np.maximum(ro - 0.62, np.abs(y - 6.32) - 0.055), ORO, 0.01)
    P.mas(np.maximum(ro - 0.56, np.abs(y - 5.32) - 0.06), ORO, 0.01)
    ceb = np.maximum(ro - perfil(y, [6.34, 6.48, 6.72, 6.98, 7.22, 7.44, 7.66, 7.86], [0.44, 0.58, 0.68, 0.64, 0.46, 0.26, 0.12, 0.05]), np.maximum(6.34 - y, y - 7.86)) * 0.75
    gaj = np.cos(an_ * 7)
    P.mas(ceb - 0.018 * np.abs(gaj), TURQP, 0.006)
    P.m = np.where((P.m == TURQP) & (np.floor(an_ / (2 * np.pi / 14) + 100.5) % 2 == 0), BLANCO, P.m).astype(np.int8)
    P.mas(esf((u, y, z - 0.12), (0, 7.90, 0), 0.10), ORO, 0.02)
    P.mas(cap((u, y, z - 0.12), (0, 7.90, 0), (0, 8.24, 0), 0.030), ORO, 0.01)
    # carteles entre las columnas: el columpio boca abajo con su flecha, y «agárrese el sombrero»
    for s in (-1, 1):
        u, v = x - s * 2.77, y
        P.mas(np.maximum(rect(u, v, 0, 2.55, 1.18, 2.10, 0.04), np.abs(z - 0.16) - 0.035), CREMAT, 0.004)
        P.mas(np.maximum(np.abs(rect(u, v, 0, 2.55, 1.18, 2.10, 0.04) + 0.03) - 0.035, np.abs(z - 0.17) - 0.055), BURD if s < 0 else TEAL2, 0.006)
        zc = 0.195
        fl = np.maximum(np.abs(np.hypot(u, v - 2.62) - 0.38) - 0.040, -(np.abs(np.arctan2(v - 2.62, u) + np.pi / 2) - 0.42))
        P.mas(np.maximum(fl, np.abs(z - zc) - 0.018), ROJO, 0.003)
        P.mas(np.maximum(poli2(u, v, [(0.06, 2.16), (0.26, 2.42), (0.30, 2.10)]), np.abs(z - zc) - 0.022), ROJO, 0.003)
        if s < 0:  # monigote boca abajo sentado en su columpio
            P.mas(np.maximum(np.hypot(u, v - 2.50) - 0.095, np.abs(z - zc) - 0.022), NARANJA, 0.003)
            P.mas(np.maximum(segm2(u, v, (0, 2.60), (0, 2.78)) - 0.045, np.abs(z - zc) - 0.02), AZUL, 0.003)
            P.mas(np.maximum(rect(u, v, 0, 2.81, 0.40, 0.05, 0.01), np.abs(z - zc) - 0.024), NOGAL, 0.003)
            P.mas(np.maximum(np.maximum(rect(u, v, 0, 2.40, 0.22, 0.035, 0.0), 0 * u - 1), np.abs(z - zc) - 0.026), NEGRO, 0.003)
            P.mas(np.maximum(rect(u, v, 0, 2.355, 0.13, 0.09, 0.01), np.abs(z - zc) - 0.024), NEGRO, 0.003)
            for q in (-1, 1):
                P.mas(np.maximum(segm2(u, v, (q * 0.17, 2.81), (0, 2.62 + 0.28)) - 0.010, np.abs(z - zc) - 0.014), NOGAL, 0.002)
            _letras(P, u, v, z, 'UPSIDE', 0, 3.38, 0.15, 0.185, 0.03, ROJO)
            _letras(P, u, v, z, 'DOWN!', 0, 1.78, 0.17, 0.185, 0.03, ROJO)
        else:  # el sombrero
            P.mas(np.maximum(np.maximum(np.hypot(u / 1.0, (v - 2.55) / 0.30) * 0.30 - 0.085, 0 * u - 1), np.abs(z - zc) - 0.020), AMAR, 0.003)
            P.mas(np.maximum(rect(u, v, 0, 2.67, 0.30, 0.20, 0.03), np.abs(z - zc) - 0.024), AMAR, 0.003)
            P.mas(np.maximum(rect(u, v, 0, 2.61, 0.31, 0.06, 0.0), np.abs(z - zc) - 0.028), ROJO, 0.003)
            _letras(P, u, v, z, 'HOLD YOUR', 0, 3.38, 0.125, 0.185, 0.03, TEAL2)
            _letras(P, u, v, z, 'HAT!', 0, 1.78, 0.19, 0.185, 0.03, ROJO)
    return P


def barandac(p):
    """tramo de barandilla blanca del paseo, con aspas y bolas; 2.4 m (se repite), 1.12 de alto"""
    x, y, z = p
    P = Pieza(x.shape)
    u = (x + 1.2) % 2.4 - 1.2  # el poste cae en la junta
    q = np.abs(np.abs(x) - 1.2)
    P.mas(cajar((q, y, z), (0, 0.50, 0), (0.075, 0.50, 0.075), 0.015), BLANCO, 0.004)
    P.mas(cajar((q, y, z), (0, 0.07, 0), (0.10, 0.07, 0.10), 0.015), CREMAT, 0.006)
    P.mas(cajar((q, y, z), (0, 1.00, 0), (0.105, 0.025, 0.105), 0.01), BLANCO, 0.006)
    P.mas(esf((q, y, z), (0, 1.075, 0), 0.075), BLANCO, 0.012)
    P.mas(cajar(p, (0, 0.92, 0), (1.2, 0.040, 0.075), 0.02), BLANCO, 0.006)
    P.mas(cajar(p, (0, 0.17, 0), (1.2, 0.032, 0.040), 0.012), BLANCO, 0.006)
    for c in (-0.6, 0.6):
        v = x - c
        P.mas(cajar((v, y, z), (0, 0.55, 0), (0.035, 0.37, 0.035), 0.01) if c == 9 else cajar((v, y, z), (0.6 * np.sign(-c), 0.54, 0), (0.034, 0.37, 0.034), 0.01), BLANCO, 0.004)
        for s in (-1, 1):
            d = segm2(v, y, (-0.55, 0.54 - s * 0.36), (0.55, 0.54 + s * 0.36)) - 0.030
            P.mas(np.maximum(d, np.abs(z - 0.012 * s) - 0.026), BLANCO, 0.004)
        P.mas(np.maximum(np.hypot(v, y - 0.54) - 0.085, np.abs(z) - 0.045), CELESTE, 0.006)
        P.mas(np.maximum(np.hypot(v, y - 0.54) - 0.040, np.abs(z) - 0.058), BLANCO, 0.006)
    return P


@repetible(7.2)
def tiendasc(p):
    """dos tiendas del paseo: caramelos y helados, con escaparates, balcón y tejado de tejuelas; 7.2 x 5.4 m (se repite)"""
    x, y, z = p
    R = Relieve(x.shape, TABLA)
    c = np.floor(x / 3.6)
    u = x - 3.6 * c - 1.8
    par = c.astype(int) % 2 == 0
    col = np.where(par, MENTA, CORAL)
    # tablas
    f = (y / 0.20) % 1
    R.h = (0.045 * (1 - f) ** 0.8 * (f > 0.06)).astype(F)
    R.m = np.where(f < 0.06, NOGAL2, np.where(par, MENTA, CORAL)).astype(np.int8)
    # pilastras
    for s in (-1, 1):
        R.capa(np.maximum(np.abs(u - s * 1.68) - 0.12, y - 4.3), 0.13, CREMAT, 0.02)
    # escaparate
    e = rect(u, y, 0.38, 1.38, 1.95, 1.62, 0.04)
    R.capa(e - 0.13, 0.12, CREMAT, 0.03)
    R.h = np.where(e < 0, 0.02, R.h).astype(F)
    R.m = np.where(e < 0, np.where(y > 1.7, NOCHE, PETROL), R.m).astype(np.int8)
    R.capa(np.maximum(e, 0.86 - y), 0.05, NOGAL, 0.01)
    # tarros de caramelos, o cucuruchos gigantes
    for j in range(5):
        cx = -0.40 + 0.40 * j
        m = [ROJO, AMAR, VERDECL, ROSA, CELESTE][j]
        t = np.where(par, np.maximum(rect(u, y, cx, 1.06, 0.27, 0.40, 0.07), -9), 9.0)
        R.capa(np.where(par, t, 9.0), 0.085, m, 0.05)
        R.capa(np.where(par, rect(u, y, cx, 1.30, 0.20, 0.06, 0.02), 9.0), 0.095, ORO, 0.02)
        bol = np.minimum(np.hypot(u - cx, y - 1.42) - 0.15, np.hypot(u - cx, y - 1.60) - 0.12)
        R.capa(np.where(par, 9.0, poli2(u, y, [(cx - 0.13, 1.38), (cx + 0.13, 1.38), (cx, 0.90)])), 0.075, ORO, 0.03)
        R.capa(np.where(par, 9.0, bol), 0.095, [ROSA, CREMAT, MENTA, CREMAT, ROSA][j], 0.06)
    # baldas de arriba con piruletas
    R.capa(np.where(par, np.maximum(np.abs(y - 1.55) - 0.025, np.abs(u - 0.38) - 0.95), 9.0), 0.07, NOGAL, 0.01)
    for j in range(5):
        cx = -0.40 + 0.40 * j
        q = np.hypot(u - cx, y - 1.86)
        an = np.arctan2(y - 1.86, u - cx)
        R.capa(np.where(par, np.maximum(np.abs(u - cx) - 0.016, np.abs(y - 1.66) - 0.10), 9.0), 0.06, BLANCO, 0.01)
        R.capa(np.where(par, q - 0.135, 9.0), 0.085, ROJO, 0.05)
        R.m = np.where(par & (q < 0.13) & (((an / (2 * np.pi) * 5 + q * 6) % 1) < 0.5), BLANCO, R.m).astype(np.int8)
    # puerta
    pu = rect(u, y, -1.18, 1.05, 0.72, 2.14, 0.03)
    R.capa(pu - 0.10, 0.11, CREMAT, 0.03)
    R.capa(pu, 0.075, TEAL2, 0.02)
    R.capa(rect(u, y, -1.18, 1.52, 0.46, 0.80, 0.03), 0.10, ORO, 0.02)
    R.h = np.where(rect(u, y, -1.18, 1.52, 0.38, 0.72, 0.02) < 0, 0.05, R.h).astype(F)
    R.m = np.where(rect(u, y, -1.18, 1.52, 0.38, 0.72, 0.02) < 0, AMAR, R.m).astype(np.int8)
    R.capa(np.hypot(u + 0.92, y - 1.0) - 0.05, 0.14, LATON, 0.05)
    # faldón del toldo (el toldo de bulto lo pone la escena) y rótulo
    R.capa(np.maximum(np.abs(u) - 1.62, np.abs(y - 3.06) - 0.36), 0.12, np.where(True, NOCHE, NOCHE), 0.03)
    R.capa(np.abs(np.maximum(np.abs(u) - 1.62, np.abs(y - 3.06) - 0.36) + 0.05) - 0.026, 0.15, ORO, 0.02)
    for cc, tx, an_ in ((0, 'TAFFY', 0.40), (1, 'ICE CREAM', 0.36)):
        t = texto(x, y, tx, 1.8 + 3.6 * cc, 3.06, an_, RYE)
        R.capa(t - 0.030, 0.155, ROJO, 0.01)
        R.capa(t, 0.185, CREMAT, 0.015)
    # ventanas de arriba con contraventanas
    for s in (-1, 1):
        w = np.maximum(np.maximum(np.abs(u - s * 0.80) - 0.30, 3.60 - y), np.minimum(y - 4.0, 9.0))
        w = np.maximum(np.abs(u - s * 0.80) - 0.30, np.abs(y - 3.92) - 0.30)
        R.capa(w - 0.08, 0.10, CREMAT, 0.02)
        R.capa(w, 0.11, AMAR, 0.01)
        R.h = np.where(w < 0, 0.05, R.h).astype(F)
        R.m = np.where(w < 0, AMAR, R.m).astype(np.int8)
        R.capa(np.maximum(np.minimum(np.abs(u - s * 0.80) - 0.022, np.abs(y - 3.92) - 0.022), w), 0.09, CREMAT, 0.01)
        for t in (-1, 1):
            cv = np.maximum(np.abs(u - s * 0.80 - t * 0.47) - 0.115, np.abs(y - 3.92) - 0.33)
            R.capa(cv, 0.10 + 0.022 * (np.sin(y * 75) > 0), TEAL2, 0.012)
    # alero y tejado de tejuelas
    te = y - 4.42
    fi = np.floor(te / 0.22)
    uu = x / 0.30 + (fi % 2) * 0.5
    ft = (te / 0.22) % 1
    es = 0.5 - np.abs((uu % 1) - 0.5)
    red = np.maximum(np.abs((uu % 1) - 0.5) * 0.30 / 0.15 - 1, 0)
    R.h = np.where(te > 0, 0.10 + 0.11 * (1 - ft) * np.sqrt(np.clip(es * 6, 0, 1)) + 0 * red, R.h).astype(F)
    R.m = np.where(te > 0, np.where(azar(np.floor(uu) % 24, fi) < 0.35, BURD, np.where(azar(np.floor(uu) % 24, fi) < 0.7, BURD2, LADR)), R.m).astype(np.int8)
    R.m = np.where((te > 0) & (es < 0.05), NOGAL2, R.m).astype(np.int8)
    R.capa(np.abs(y - 4.40) - 0.085, 0.28, CREMAT, 0.05)
    k = (x + 0.0) % 0.40 - 0.20
    R.capa(np.maximum(np.abs(k) - 0.05, np.abs(y - 4.26) - 0.07), 0.22, CREMAT, 0.02)
    del col
    return talla(R, z, 0.0 * x - 1)


LADR = CORAL


def noriac(p):
    """la rueda de la noria (sin las barquillas): dos aros gruesos, ocho radios dobles, estrella y bombillas; radio 4.6 m, eje en z"""
    x, y, z = p
    P = Pieza(x.shape)
    r, a = np.hypot(x, y), np.arctan2(y, x)
    n = 10
    w = 2 * np.pi / n
    f = (a + w / 2) % w - w / 2
    u, v = r * np.cos(f), r * np.sin(f)
    az = np.abs(z)
    P.mas(np.maximum(np.abs(r - 4.45) - 0.125, np.abs(az - 0.42) - 0.100), ROJO, 0.01)
    P.mas(np.maximum(np.abs(r - 3.05) - 0.095, np.abs(az - 0.42) - 0.080), AMAR, 0.01)
    # radios: por delante y por detrás
    P.mas(np.maximum(np.maximum(np.abs(v) - 0.105, np.abs(az - 0.42) - 0.075), np.maximum(u - 4.45, 0.2 - u)), BLANCO, 0.01)
    # tornapuntas en zigzag entre los aros
    zz = np.abs(np.abs(f) * 3.7 - (0.0 + (r - 3.05) / 1.40 * w / 2 * 3.7)) - 0.090
    P.mas(np.maximum(np.maximum(zz, np.abs(az - 0.42) - 0.060), np.maximum(3.05 - r, r - 4.45)), TURQP, 0.006)
    # traviesas de lado a lado, donde cuelgan las barquillas
    P.mas(np.maximum(np.hypot(u - 4.45, v) - 0.10, az - 0.56), ORO, 0.01)
    P.mas(np.maximum(np.hypot(u - 3.05, v) - 0.055, az - 0.46), ORO, 0.01)
    # estrella del centro y buje
    est = r - 1.10 * (0.60 + 0.40 * np.cos(a * n / 2 * 2))
    P.mas(np.maximum(est * 0.7, np.abs(az - 0.50) - 0.05), AMAR, 0.01)
    P.mas(np.maximum(r - 0.42, np.abs(az - 0.55) - 0.07), ROJO, 0.02)
    P.mas(np.maximum(r - 0.24, az - 0.72), ORO, 0.02)
    # bombillas en el aro de fuera
    m = 40
    g = 2 * np.pi / m
    fb = (a + g / 2) % g - g / 2
    P.mas(np.sqrt((r * np.cos(fb) - 4.45) ** 2 + (r * np.sin(fb)) ** 2 + (z - 0.56) ** 2) - 0.095, AMAR, 0.008)
    m = 24
    g = 2 * np.pi / m
    fb = (a + g / 2) % g - g / 2
    P.mas(np.sqrt((r * np.cos(fb) - 3.05) ** 2 + (r * np.sin(fb)) ** 2 + (z - 0.53) ** 2) - 0.075, BLANCO, 0.008)
    return P


def cestac(p):
    """barquilla de la noria: cuba redonda a rayas con su sombrilla; cuelga del punto (0, 0, 0), 1.5 m de alto"""
    x, y, z = p
    P = Pieza(x.shape)
    r, a = np.hypot(x, z), np.arctan2(z, x)
    cu = np.maximum(np.abs(r - perfil(y, [-1.55, -1.48, -1.30, -1.02, -0.92], [0.34, 0.46, 0.55, 0.60, 0.62])) - 0.035, np.maximum(-1.50 - y, y + 0.92)) * 0.8
    P.mas(cu, AMAR)
    P.mas(np.maximum(r - 0.46, np.abs(y + 1.48) - 0.035), AMAR, 0.01)
    P.m = np.where((np.floor(a / (2 * np.pi / 12) + 60.5) % 2 == 0), ROJO, P.m).astype(np.int8)
    P.mas(np.hypot(np.hypot(x, z) - 0.62, y + 0.92) - 0.050, ORO, 0.01)
    P.mas(np.hypot(np.hypot(x, z) - 0.50, y + 1.42) - 0.035, ORO, 0.01)
    P.mas(np.maximum(r - 0.030, np.abs(y + 0.75) - 0.75), ORO, 0.01)
    # sombrilla de gajos
    f = np.abs(((a / (2 * np.pi) * 12) % 1) - 0.5)
    so = np.maximum(np.abs(y + 0.10 + 0.42 * (r / 0.78) ** 2 * 0.75) - 0.028, r - 0.78 - 0.035 * np.cos(f * 2 * np.pi)) * 0.8
    P.mas(so, BLANCO, 0.006)
    P.m = np.where((P.m == BLANCO) & (np.floor(a / (2 * np.pi / 12) + 60.5) % 2 == 0), ROJO, P.m).astype(np.int8)
    P.mas(esf(p, (0, 0, 0), 0.075), ORO, 0.01)
    return P


# ---------------------------------------------------------------- los trenes
@repetible(6.0)
def trenbc(p):
    """el tren de al lado por fuera: chapa blanca, franja y ventanas (huecos) de esquinas redondas; 6.0 x 3.3 m, dos ventanas"""
    x, y, z = p
    R = Relieve(x.shape, TRENB)
    R.h = (0.060 + 0 * x).astype(F)
    u = (x % 3.0) - 1.5
    v = rect(u, y, 0, 1.88, 2.22, 1.06, 0.20)
    # panza y techo que se curvan hacia dentro
    # franjas
    R.m = np.where((y > 0.92) & (y < 1.12), TRENC, R.m).astype(np.int8)
    R.m = np.where(y < 0.92, TRENB2, R.m).astype(np.int8)
    R.m = np.where(y > 2.92, TRENN, R.m).astype(np.int8)
    onda = 0.16 * np.sin(x * 2 * np.pi / 6.0)
    R.m = np.where((np.abs(y - 0.60 - onda) < 0.055), BLANCO, R.m).astype(np.int8)
    # banda oscura de las ventanas
    R.capa(np.abs(y - 1.88) - 0.66, 0.075, TRENN, 0.02)
    R.capa(v - 0.055, 0.115, GOMA, 0.02)
    R.capa(v - 0.030, 0.125, METAL, 0.012)
    # juntas de chapa, remaches y faldón con rejillas
    j = np.abs(((x + 0.0) % 3.0) - 0.0)
    j = np.minimum(j, 3.0 - j)
    R.h = np.where((j < 0.008) & (y < 1.2), 0.04, R.h).astype(F)
    R.m = np.where((j < 0.008) & (y < 1.2), NEGRO, R.m).astype(np.int8)
    for yy in (0.86, 0.30):
        q = np.hypot(((x + 0.075) % 0.15) - 0.075, y - yy)
        R.capa(q - 0.016, 0.085, METAL, 0.016)
    R.capa(np.abs(y - 0.12) - 0.10, 0.10, TRENN, 0.02)
    g = rect(u, y, -0.6, 0.12, 0.8, 0.12, 0.02)
    R.m = np.where((g < 0) & (np.sin(x * 120) > 0), NEGRO, R.m).astype(np.int8)
    R.capa(np.abs(y - 2.93) - 0.035, 0.13, TRENC, 0.03)
    R.capa(np.abs(y - 3.24) - 0.05, 0.10, METAL, 0.03)
    P = talla(R, z, 0.0 * x - 1, 0.05)
    P.menos(v, 0.01)
    return P


def trenic(p):
    """fondo del vagón de al lado, visto por sus ventanas: asientos de dos en dos, portaequipajes con maletas y ventanillas; 3.0 x 2.4 m (se repite)"""
    x, y, z = p
    R = Relieve(x.shape, PLAST)
    u = x - 1.5
    R.capa(rect(u, y, 0, 1.42, 1.9, 0.86, 0.14), 0.05, PLAST2, 0.02)
    R.m = np.where(rect(u, y, 0, 1.42, 1.78, 0.74, 0.12) < 0, CELESTE, R.m).astype(np.int8)
    R.m = np.where((rect(u, y, 0, 1.42, 1.78, 0.74, 0.12) < 0) & (y < 1.30 + 0.08 * np.sin(x * 5)), VERDECL, R.m).astype(np.int8)
    for cx in (-1.5, -0.5, 0.5, 1.5):
        a = rect(u, y, cx, 0.62, 0.86, 1.10, 0.16)
        R.capa(a, 0.20, ASIENT, 0.08)
        R.capa(rect(u, y, cx, 1.02, 0.60, 0.26, 0.10), 0.27, CREMAT, 0.06)
        for k in (-1, 1):
            R.capa(np.abs(rect(u, y, cx, 0.50, 0.60, 0.70, 0.10)) - 0.010, 0.215, ASIENT2, 0.01)
    R.capa(np.abs(y - 2.02) - 0.035, 0.22, METAL, 0.03)
    for cx, w, h, m in ((-1.05, 0.62, 0.30, BURD), (-0.30, 0.46, 0.24, AMAR), (0.42, 0.66, 0.32, TEAL2), (1.12, 0.44, 0.26, CUERO)):
        R.capa(rect(u, y, cx, 2.06 + h / 2, w, h, 0.05), 0.18, m, 0.05)
        R.capa(np.abs(np.hypot(u - cx, y - 2.06 - h) - 0.05) - 0.012, 0.16, NEGRO, 0.01)
    return talla(R, z, 0.0 * x - 1)


def trenac(p):
    """nuestro vagón por dentro: pared con un ventanal (hueco) de esquinas redondas, persiana, mesita, enchufe, martillo de emergencia y perchas; 4.2 x 2.6 m"""
    x, y, z = p
    R = Relieve(x.shape, PLAST)
    R.h = (0.05 + 0 * x).astype(F)
    ax = np.abs(x)
    v = rect(x, y, 0, 1.46, 2.30, 1.10, 0.20)
    R.m = np.where(y < 0.62, PLAST2, R.m).astype(np.int8)
    for yy in (0.10, 0.20, 0.30, 0.40, 0.50):
        R.capa(np.abs(y - yy) - 0.028, 0.075, PLAST2, 0.026)
    R.capa(np.abs(y - 0.64) - 0.045, 0.12, TRENC, 0.04)
    for s in (-1, 1):
        q = np.abs(x - s * 1.52)
        R.h = np.where((q < 0.010) & (y > 0.68), 0.03, R.h).astype(F)
        R.m = np.where((q < 0.010) & (y > 0.68), GOMA, R.m).astype(np.int8)
    # marco del ventanal
    R.capa(v - 0.17, 0.11, PLAST2, 0.05)
    R.capa(v - 0.075, 0.14, TRENN, 0.03)
    R.capa(v - 0.035, 0.15, METAL, 0.012)
    # persiana recogida arriba
    pe = np.maximum(ax - 1.10, np.abs(y - 1.93) - 0.075)
    R.capa(pe, 0.19 + 0.012 * np.sin(y * 150), CREMAT, 0.03)
    R.capa(np.maximum(ax - 1.12, np.abs(y - 1.855) - 0.018), 0.205, METAL, 0.016)
    R.capa(np.hypot(x, y - 1.80) - 0.045, 0.20, TRENC, 0.03)
    # luz larga en el techo, rejilla del aire y perchas
    R.capa(np.maximum(ax - 2.1, np.abs(y - 2.50) - 0.06), 0.14, LUZB, 0.04)
    R.capa(np.maximum(ax - 2.1, np.abs(y - 2.36) - 0.028), 0.12, METAL, 0.02)
    for s in (-1, 1):
        cx = s * 1.80
        if s > 0:  # martillo rojo en su caja
            R.capa(rect(x, y, cx, 1.55, 0.30, 0.44, 0.04), 0.09, ROJO, 0.02)
            R.capa(rect(x, y, cx, 1.55, 0.24, 0.38, 0.03), 0.075, BLANCO, 0.01)
            R.capa(np.minimum(rect(x, y, cx, 1.52, 0.045, 0.28, 0.02), rect(x, y, cx, 1.65, 0.19, 0.07, 0.03)), 0.13, ROJO, 0.02)
        else:  # percha con su botón
            R.capa(np.hypot(x - cx, y - 1.72) - 0.055, 0.12, METAL, 0.03)
            R.capa(np.maximum(np.abs(np.hypot(x - cx, y - 1.62) - 0.05) - 0.016, y - 1.66), 0.16, METAL, 0.015)
    P = talla(R, z, 0.0 * x - 1, 0.05)
    P.menos(v, 0.02)
    # la mesita con su borde, de bulto
    P.mas(cajar(p, (0, 0.80, 0.30), (0.62, 0.028, 0.24), 0.025), CREMAT, 0.01)
    P.mas(np.maximum(np.abs(rect(x, z, 0, 0.30, 1.24, 0.48, 0.05)) - 0.018, np.abs(y - 0.815) - 0.028), METAL, 0.006)
    P.mas(cap(p, (0, 0.42, 0.06), (0, 0.78, 0.30), 0.032), METAL, 0.01)
    return P


LUZB = BLANCO


def asientoc(p):
    """butaca de tren de perfil: mira a +x; respaldo alto con orejeras, reposacabezas blanco, reposabrazos y pata; 0.75 x 1.55 m"""
    x, y, z = p
    P = Pieza(x.shape)
    # respaldo (inclinado) y asiento
    t = 0.16 * (y - 0.45)
    res = cajar((x + 0.24 + t, y, z), (0, 0.98, 0), (0.095, 0.56, 0.30), 0.085)
    P.mas(res, ASIENT, 0.01)
    P.mas(cajar((x + 0.18 + t, y, z), (0, 0.80, 0), (0.075, 0.30, 0.22), 0.07), ASIENT2, 0.03)
    for s in (-1, 1):
        P.mas(cajar((x + 0.16 + t, y, z), (0, 1.28, s * 0.27), (0.12, 0.20, 0.055), 0.05), ASIENT, 0.03)
    P.mas(cajar((x + 0.20 + t, y, z), (0, 1.33, 0), (0.105, 0.115, 0.215), 0.055), CREMAT, 0.012)
    P.mas(cajar(p, (0.10, 0.43, 0), (0.34, 0.095, 0.29), 0.08), ASIENT, 0.03)
    P.mas(cajar(p, (0.16, 0.50, 0), (0.24, 0.050, 0.23), 0.045), ASIENT2, 0.03)
    # ribetes naranjas
    P.mas(np.maximum(np.abs(res) - 0.010, np.abs(np.abs(z) - 0.285) - 0.020), TRENC, 0.004)
    # reposabrazos, faldón y pata
    for s in (-1, 1):
        P.mas(tira(p, [(-0.24, 0.72, s * 0.35), (0.06, 0.735, s * 0.35), (0.30, 0.72, s * 0.35)], [0.042, 0.046, 0.040], 0.02), GOMA, 0.01)
        P.mas(tira(p, [(0.24, 0.70, s * 0.35), (0.26, 0.54, s * 0.34), (0.20, 0.40, s * 0.32)], [0.030, 0.030, 0.030], 0.02), METAL, 0.01)
        P.mas(cajar(p, (0.02, 0.34, s * 0.30), (0.30, 0.10, 0.030), 0.03), TRENN, 0.01)
    P.mas(cajar(p, (0.04, 0.18, 0), (0.10, 0.17, 0.16), 0.03), METAL, 0.02)
    P.mas(cajar(p, (0.04, 0.022, 0), (0.26, 0.022, 0.24), 0.02), METAL, 0.02)
    return P


@repetible(7.2)
def andenc(p):
    """pared de la estación de hoy: azulejo claro, banda de color, carteles de viajes y columnas; 7.2 x 4.4 m (se repite)"""
    x, y, z = p
    R = Relieve(x.shape, CREMA)
    d, r = losetas(x, y, 0.40, 0.20, 0.5)
    R.h = (0.020 * np.sqrt(ss(0, 0.022, d - 0.005))).astype(F)
    R.m = np.where(d < 0.005, PLAST2, np.where(r < 0.3, CREMA2, np.where(r < 0.6, CREMA3, CREMA))).astype(np.int8)
    b = np.abs(y - 3.12) - 0.20
    R.m = np.where((b < 0) & (d > 0.005), TRENB2, R.m).astype(np.int8)
    b = np.abs(y - 0.30) - 0.30
    R.m = np.where((b < 0) & (d > 0.005), TRENB2, R.m).astype(np.int8)
    for cx in (0.0, 3.6, 7.2):
        R.capa(np.abs(x - cx) - 0.26, 0.16, PLAST, 0.05)
        R.capa(np.maximum(np.abs(x - cx) - 0.32, np.abs(y - 0.22) - 0.22), 0.20, TRENN, 0.04)
        R.capa(np.maximum(np.abs(x - cx) - 0.32, np.abs(y - 3.12) - 0.12), 0.20, TRENC, 0.04)
    # carteles: playa y montaña
    for cx, j in ((1.8, 0), (5.4, 1)):
        q = rect(x, y, cx, 1.78, 2.30, 1.62, 0.03)
        R.capa(q - 0.07, 0.10, TRENN, 0.02)
        R.capa(q, 0.11, CELESTE, 0.01)
        u = x - cx
        if j == 0:
            R.capa(np.maximum(np.hypot(u - 0.62, y - 2.18) - 0.24, q), 0.125, AMAR, 0.02)
            R.capa(np.maximum(y - 1.62 - 0.03 * np.sin(u * 16), q), 0.125, AZUL, 0.01)
            R.capa(np.maximum(y - 1.32 - 0.07 * np.sin(u * 3 + 1), q), 0.135, AMAR, 0.01)
            R.capa(np.maximum(segm2(u, y, (-0.62, 1.20), (-0.44, 1.98)) - 0.045, q), 0.15, NOGAL, 0.03)
            for g in (-2.4, -1.5, -0.6, 0.3, 1.2, 2.2):
                R.capa(np.maximum(segm2(u, y, (-0.44, 1.98), (-0.44 + 0.46 * np.sin(g), 1.98 + 0.26 * np.cos(g) - 0.10)) - 0.050, q), 0.16, HOJA, 0.03)
            R.capa(texto(x, y, 'BEACH', cx + 0.30, 2.42, 0.17), 0.17, ROJO, 0.01)
        else:
            R.capa(np.maximum(np.maximum((y - 2.36) + 0.92 * np.abs(u + 0.36), 0 * u - 1), q), 0.125, MORADO, 0.02)
            R.capa(np.maximum(np.maximum((y - 2.36) + 0.92 * np.abs(u + 0.36), 2.02 + 0.06 * np.sin(u * 22) - y), q), 0.135, BLANCO, 0.02)
            R.capa(np.maximum(np.maximum((y - 2.10) + 0.80 * np.abs(u - 0.52), 0 * u - 1), q), 0.135, AZUL, 0.02)
            R.capa(np.maximum(np.maximum((y - 2.10) + 0.80 * np.abs(u - 0.52), 1.88 + 0.05 * np.sin(u * 24) - y), q), 0.145, BLANCO, 0.02)
            R.capa(np.maximum(y - 1.34 - 0.10 * np.sin(u * 2.4), q), 0.15, VERDECL, 0.02)
            R.capa(texto(x, y, 'ALPS', cx, 1.17, 0.17), 0.18, BLANCO, 0.01)
    R.capa(np.abs(y - 3.46) - 0.10, 0.14, PLAST, 0.04)
    return talla(R, z, 0.0 * x - 1)


# ---------------------------------------------------------------- la Oktoberfest
def brujac(p):
    """la casa del columpio de la bruja: torcida, morada, con ventanas encendidas, puerta de arco y la bruja columpiándose en lo alto; 8.4 x 8.6 m"""
    x, y, z = p
    P = Pieza(x.shape)
    ax = np.abs(x)
    X = x + 0.10 * np.sin(y * 0.9)  # todo un poco torcido
    hueco = np.minimum(np.maximum(ax - 1.15, y - 2.25), np.hypot(x, (y - 2.25) * 0.86) - 1.15)
    fila = np.floor(y / 0.30)
    casa = np.maximum(np.abs(X) - 3.55, np.abs(y - 2.35) - 2.35)
    # tablones verticales torcidos
    tb = X / 0.42 + 0.08 * np.sin(y * 1.7)
    ft = np.abs((tb % 1) - 0.5)
    P.mas(np.maximum(np.maximum(casa, -hueco), np.abs(z) - 0.10 - 0.030 * np.sqrt(np.clip((0.5 - ft) * 7, 0, 1))), CASAM)
    P.m = np.where((P.m == CASAM) & (azar(np.floor(tb), 1.0) < 0.45), CASAM2, P.m).astype(np.int8)
    P.m = np.where((P.m >= CASAM) & (P.m <= CASAM2) & (ft > 0.475), NEGRO, P.m).astype(np.int8)
    # tejado picudo de tejas con el alero ondulado
    pico = np.maximum((y - 8.05) * 0.60 + np.abs(X) * 0.80, 4.55 - y)
    P.mas(np.maximum(pico, np.abs(z - 0.02) - 0.12), CASAM2, 0.01)
    bor = np.abs((y - 8.05) * 0.60 + np.abs(X) * 0.80 + 0.02) - 0.21
    fr = np.abs(((np.abs(X) * 0.6 + (8.05 - y) * 0.8) / 0.34) % 1 - 0.5)
    P.mas(np.maximum(np.maximum(bor, 4.18 - y), np.abs(z - 0.16) - 0.34) - 0.03 * np.sqrt(np.clip((0.5 - fr) * 5, 0, 1)), TEJAM, 0.01)
    P.m = np.where((P.m == TEJAM) & (fr > 0.46), NEGRO, P.m).astype(np.int8)
    # puerta: arco de piedras y luz verde dentro (la pone la escena)
    r, a = np.hypot(x, (y - 2.25) * 0.86), np.arctan2(y - 2.25, x)
    pi = np.where(y > 2.25, np.floor((a + 0.02) / (np.pi / 9)), np.floor(y / 0.38) + 30)
    pf = np.where(y > 2.25, np.abs((((a + 0.02) / (np.pi / 9)) % 1) - 0.5) * 0.9, np.abs((y / 0.38) % 1 - 0.5) * 0.9)
    P.mas(np.maximum(np.maximum(np.maximum(hueco - 0.34, -hueco), np.abs(z - 0.08) - 0.20), -y) - 0.03 * np.sqrt(np.clip((0.45 - pf) * 6, 0, 1)), PLAST2, 0.01)
    P.m = np.where((P.m == PLAST2) & (azar(pi, 5.0) < 0.4), TRENN, P.m).astype(np.int8)
    # ventanas encendidas y torcidas, con su cruceta
    for s in (-1, 1):
        u, v = x - s * 2.42, y - 2.10
        u, v = u * 0.995 - s * 0.10 * v, v * 0.995 + s * 0.10 * u
        w = np.maximum(np.abs(u) - 0.42, np.abs(v) - 0.58)
        w = np.minimum(w, np.hypot(u, v - 0.58) - 0.42)
        P.mas(np.maximum(w - 0.12, np.abs(z - 0.12) - 0.12), NOGAL2, 0.01)
        P.mas(np.maximum(w, np.abs(z - 0.14) - 0.12), VENTL)
        P.mas(np.maximum(np.maximum(np.minimum(np.abs(u) - 0.040, np.abs(v - 0.10) - 0.040), w), np.abs(z - 0.16) - 0.13), NOGAL2, 0.004)
        for t in (-1, 1):  # contraventanas colgando de un gozne
            uu, vv = u - s * t * 0.0 - t * 0.74, v
            g = 0.14 * t * (1 if t == s else -0.3)
            uu, vv = uu * np.cos(g) - vv * np.sin(g), uu * np.sin(g) + vv * np.cos(g)
            P.mas(np.maximum(np.maximum(np.abs(uu) - 0.19, np.abs(vv - 0.02) - 0.62), np.abs(z - 0.20) - 0.05), PIELB, 0.006)
            P.mas(np.maximum(np.hypot(uu, vv - 0.18) - 0.085, np.abs(z - 0.22) - 0.06), CASAM2, 0.004)
    # letrero: tablón torcido con bombillas
    X2, Y2 = x * 0.9994 + 0.034 * (y - 4.05), y - 0.034 * x
    le = rect(X2, Y2, 0, 4.05, 6.9, 1.62, 0.16) - 0.05 * np.sin(x * 3.1) * 0.6
    P.mas(np.maximum(le, np.abs(z - 0.46) - 0.08), MADW2, 0.01)
    P.mas(np.maximum(np.abs(le + 0.07) - 0.075, np.abs(z - 0.50) - 0.11), PIELB, 0.01)
    _bombillas(P, p, [(q[0], q[1] + 0.034 * q[0], 0.64) for q in _camino([(-3.34, 3.32), (3.34, 3.32), (3.34, 4.78), (-3.34, 4.78), (-3.34, 3.36)], 0.42)[:-1]], 0.070)
    _letras(P, X2, Y2, z, "WITCH'S SWING", 0, 4.04, 1.00, 0.53, 0.11, AMAR, 0.060, BURD2, PIRATA)
    # la bruja en su columpio: cuelga de una viga que sale del tejado
    zc = 0.62
    P.mas(cajar(p, (0, 7.72, 0.42), (0.10, 0.10, 0.52), 0.02), MADW2, 0.01)
    for s in (-1, 1):
        P.mas(cap(p, (s * 0.07, 7.64, zc + 0.12), (s * 0.62, 5.62, zc + 0.04), 0.036), ORO, 0.006)
    P.mas(cajar(p, (0, 5.58, zc + 0.04), (0.80, 0.055, 0.24), 0.03), MADW3, 0.01)
    # cuerpo, falda, piernas a rayas
    P.mas(elip(p, (0, 6.02, zc), (0.40, 0.46, 0.26)), NEGRO, 0.02)
    P.mas(smax(elip(p, (0, 5.62, zc + 0.10), (0.66, 0.30, 0.34)), 5.50 - y, 0.05), NEGRO, 0.06)
    for s in (-1, 1):
        q = [(s * 0.20, 5.60, zc + 0.38), (s * 0.26, 5.30, zc + 0.46), (s * 0.30, 5.02, zc + 0.42)]
        P.mas(tira(p, q, [0.085, 0.080, 0.072], 0.03), BLANCO, 0.01)
        P.m = np.where((P.m == BLANCO) & (np.abs(ax - 0.26) < 0.15) & (y < 5.6) & (y > 4.95) & (z > zc + 0.2) & (np.floor(y / 0.095) % 2 == 0), ROJO, P.m).astype(np.int8)
        P.mas(tira(p, [(s * 0.30, 4.96, zc + 0.42), (s * 0.36, 4.92, zc + 0.56), (s * 0.44, 5.03, zc + 0.68)], [0.095, 0.085, 0.030], 0.03), NEGRO, 0.02)
        P.mas(np.maximum(np.abs(np.hypot(x - s * 0.33, y - 4.98) - 0.040) - 0.014, np.abs(z - zc - 0.56) - 0.03), ORO, 0.004)
        # brazos agarrados a las cuerdas
        P.mas(tira(p, [(s * 0.30, 6.20, zc), (s * 0.56, 6.16, zc + 0.16), (s * 0.47, 6.44, zc + 0.10)], [0.105, 0.085, 0.070], 0.04), NEGRO, 0.02)
        P.mas(esf(p, (s * 0.445, 6.50, zc + 0.10), 0.085), PIELB, 0.01)
    # cabeza: barbilla y nariz largas, ojos locos, sonrisa y sombrero de pico
    P.mas(elip(p, (0, 6.66, zc + 0.10), (0.30, 0.32, 0.27)), PIELB, 0.03)
    P.mas(tira(p, [(0, 6.42, zc + 0.20), (0.02, 6.34, zc + 0.32), (0.03, 6.36, zc + 0.42)], [0.11, 0.075, 0.035], 0.05), PIELB, 0.05)
    P.mas(tira(p, [(0, 6.70, zc + 0.32), (0.01, 6.64, zc + 0.52), (0.015, 6.54, zc + 0.60)], [0.075, 0.060, 0.030], 0.03), PIELB, 0.02)
    P.mas(esf(p, (0.05, 6.64, zc + 0.54), 0.024), CASAM2, 0.004)
    for s in (-1, 1):
        P.mas(elip(p, (s * 0.115, 6.77, zc + 0.335), (0.080, 0.090, 0.055)), BLANCO, 0.004)
        P.mas(esf(p, (s * 0.100, 6.765, zc + 0.385), 0.030), NEGRO)
        P.mas(tira(p, [(s * 0.03, 6.84, zc + 0.37), (s * 0.12, 6.90, zc + 0.36), (s * 0.22, 6.90, zc + 0.30)], [0.022, 0.028, 0.016], 0.01), PELOB, 0.004)
        # melena naranja a los lados
        for j, (dx, dy) in enumerate(((0.34, 0.02), (0.42, -0.16), (0.50, -0.36))):
            P.mas(tira(p, [(s * 0.26, 6.86 - 0.05 * j, zc + 0.02), (s * dx, 6.66 + dy, zc + 0.02), (s * (dx + 0.10), 6.52 + dy, zc + 0.10)], [0.080, 0.075, 0.030], 0.03), PELOB, 0.02)
    P.mas(np.maximum(np.maximum(np.abs(np.hypot(x, (y - 6.60) * 1.25) - 0.16) - 0.022, y - 6.545), np.abs(z - zc - 0.33) - 0.09), NEGRO, 0.004)
    P.mas(cajar(p, (0.05, 6.475, zc + 0.36), (0.026, 0.030, 0.03), 0.008), CREMAT, 0.004)
    al = np.maximum(np.hypot(x, (z - zc - 0.04) * 1.15) - 0.56, np.abs(y - 6.94 - 0.05 * np.sin(np.arctan2(z - zc, x) * 3)) - 0.030)
    P.mas(al * 0.9, NEGRO, 0.01)
    P.mas(tira(p, [(0, 6.96, zc), (0.02, 7.16, zc), (-0.05, 7.36, zc + 0.04), (-0.22, 7.52, zc + 0.10)], [0.29, 0.185, 0.095, 0.025], 0.04), NEGRO, 0.01)
    P.mas(np.maximum(np.abs(np.hypot(x, z - zc) - 0.275) - 0.030, np.abs(y - 7.02) - 0.050), CASAM, 0.006)
    P.mas(np.maximum(np.abs(rect(x, y, 0, 7.02, 0.15, 0.13, 0.01)) - 0.018, np.abs(z - zc - 0.30) - 0.03), ORO, 0.004)
    # farolillos-calabaza en el alero, murciélagos y chimenea torcida
    for s in (-1, 1):
        c = (s * 3.05, 4.40, 0.52)
        q = np.arctan2(z - c[2], x - c[0])
        P.mas(elip(p, (c[0], c[1] - 0.42, c[2]), (0.27, 0.22, 0.24)) - 0.020 * np.abs(np.cos(q * 5)), NARANJA, 0.01)
        P.mas(cap(p, (c[0], c[1] - 0.22, c[2]), (c[0], c[1] + 0.02, c[2]), 0.028), VERDE2, 0.01)
        for t in (-1, 1):
            P.mas(np.maximum(poli2(x - c[0] - t * 0.095, y - c[1] + 0.39, [(-0.055, -0.03), (0.055, -0.03), (0, 0.055)]), np.abs(z - c[2] - 0.23) - 0.05), AMAR, 0.002)
        P.mas(np.maximum(np.maximum(np.hypot(x - c[0], y - c[1] + 0.44) - 0.12, y - c[1] + 0.46), np.abs(z - c[2] - 0.21) - 0.05), AMAR, 0.002)
    P.mas(cajar((x - 0.12 * (y - 6.6), y, z), (2.02, 6.55, 0.0), (0.26, 0.85, 0.24), 0.03), BURD2, 0.01)
    P.mas(cajar((x - 0.12 * (y - 6.6), y, z), (2.02, 7.42, 0.0), (0.33, 0.09, 0.30), 0.03), PLAST2, 0.01)
    del fila
    return P


def carpac(p):
    """frente de la carpa de la cerveza: rombos azules y blancos, faldón de ondas, guirnaldas, letrero y entrada abierta; 9.0 x 6.4 m"""
    x, y, z = p
    P = Pieza(x.shape)
    ax = np.abs(x)
    hueco = np.minimum(np.maximum(ax - 1.75, y - 2.3), np.hypot(x / 1.75, (y - 2.3) / 0.75) * 0.75 - 0.75)
    techo = 5.95 - 0.52 * ax - 0.0 * x
    lona = np.maximum(np.maximum(ax - 4.30, -y), (y - techo) * 0.88)
    pl = 0.035 * np.cos(x * 2 * np.pi / 0.86)
    P.mas(np.maximum(np.maximum(lona, -hueco), np.abs(z - pl) - 0.06), BLANCO)
    a, b = (x * 0.62 + (y - 0.2) * 0.40) / 0.43, (x * 0.62 - (y - 0.2) * 0.40) / 0.43
    romb = (np.floor(a) + np.floor(b)) % 2 == 0
    P.m = np.where((P.m == BLANCO) & romb, AZULB, P.m).astype(np.int8)
    # alero con faldón de ondas a rayas
    fa = (y - techo) * 0.88
    on = 0.13 * np.abs(np.sin(ax * np.pi / 0.46))
    P.mas(np.maximum(np.maximum(np.maximum(fa - 0.10, -fa - 0.36 + on), ax - 4.46), np.abs(z - 0.20) - 0.20), BLANCO, 0.01)
    P.m = np.where((z > 0.05) & (np.abs(fa + 0.12) < 0.30) & (np.floor(ax / 0.46) % 2 == 0) & (P.m == BLANCO), AZULB, P.m).astype(np.int8)
    P.mas(np.maximum(np.maximum(np.abs(fa - 0.08) - 0.06, ax - 4.50), np.abs(z - 0.20) - 0.25), ORO, 0.01)
    # marco de la entrada con guirnalda de abeto y lazos
    n = _camino([(-1.92, 0.1), (-1.92, 2.35)] + [(1.92 * np.cos(t), 2.35 + 0.92 * np.sin(t)) for t in np.linspace(np.pi, 0, 24)] + [(1.92, 2.35), (1.92, 0.1)], 0.17)
    rng = np.random.default_rng(3)
    c = np.c_[n + rng.normal(0, 0.030, n.shape), 0.14 + rng.normal(0, 0.03, len(n))]
    P.mas(motas(p, c.astype(F), np.full(len(c), 0.135, F), 0.06), HOJA, 0.02)
    P.d = (P.d + np.where(P.m == HOJA, 0.018 * np.sin(x * 46 + 2 * np.sin(y * 31)) * np.sin(y * 52 + z * 30), 0)).astype(F)
    for i, q in enumerate(n[::7]):
        P.mas(esf(p, (q[0], q[1], 0.27), 0.070), [ROJO, AMAR, AZULB][i % 3], 0.006)
    # letrero y jarras cruzadas
    P.mas(np.maximum(rect(x, y, 0, 4.02, 3.30, 0.92, 0.20), np.abs(z - 0.36) - 0.07), MADW2, 0.01)
    P.mas(np.maximum(np.abs(rect(x, y, 0, 4.02, 3.30, 0.92, 0.20) + 0.05) - 0.050, np.abs(z - 0.39) - 0.10), ORO, 0.008)
    _letras(P, x, y, z, 'BEER HALL', 0, 4.02, 0.66, 0.42, 0.08, CREMAT, 0.045, BURD2, PIRATA)
    # postes con bola
    for cx in (4.30,):
        P.mas(np.maximum(np.hypot(ax - cx, z - 0.10) - 0.11, np.abs(y - 1.95) - 1.95), AZULB, 0.01)
        P.m = np.where((np.hypot(ax - cx, z - 0.10) < 0.14) & (np.floor((y + np.arctan2(z - 0.1, ax - cx) * 0.08) / 0.30) % 2 == 0) & (P.m == AZULB), BLANCO, P.m).astype(np.int8)
        P.mas(esf((ax, y, z), (cx, 4.02, 0.10), 0.19), ORO, 0.01)
    P.mas(cap(p, (0, 5.9, 0.05), (0, 6.5, 0.05), 0.045), ORO, 0.01)
    P.mas(esf(p, (0, 6.52, 0.05), 0.10), ORO, 0.01)
    return P


def jarrag(p):
    """jarra de cerveza gigante de cristal con gajos, asa y mucha espuma que rebosa; 1.0 m de alto (la escena la agranda)"""
    x, y, z = p
    P = Pieza(x.shape)
    r, a = np.hypot(x, z), np.arctan2(z, x)
    n = 9
    f = np.cos(a * n)
    rad = perfil(y, [0, 0.03, 0.08, 0.14, 0.55, 0.76], [0.30, 0.325, 0.315, 0.30, 0.305, 0.32])
    # gajos hundidos en el cristal
    hu = 0.022 * ss(0.12, 0.20, y) * ss(0.68, 0.60, y) * np.clip(f * 1.4, 0, 1)
    P.mas(np.maximum(r - rad + hu, np.maximum(-y, y - 0.77)) * 0.85, CERVEZA)
    P.m = np.where((P.m == CERVEZA) & ((y < 0.075) | (y > 0.72)), CELESTE, P.m).astype(np.int8)
    P.m = np.where((P.m == CERVEZA) & (np.abs(f) < 0.18), AMAR, P.m).astype(np.int8)
    P.mas(np.hypot(r - 0.318, y - 0.755) - 0.022, CELESTE, 0.006)
    # burbujas
    for j in range(16):
        an, h = azar(j, 2.0) * 2 * np.pi, 0.16 + 0.5 * azar(j, 5.0)
        P.mas(esf(p, (0.292 * np.cos(an), h, 0.292 * np.sin(an)), 0.012 + 0.010 * azar(j, 9.0)), ESPUMA, 0.003)
    # asa
    P.mas(tira(p, [(0.29, 0.62, 0), (0.44, 0.64, 0), (0.52, 0.52, 0), (0.53, 0.34, 0), (0.46, 0.20, 0), (0.30, 0.17, 0)], [0.042, 0.042, 0.046, 0.046, 0.042, 0.042], 0.03), CELESTE, 0.02)
    # espuma
    cs, rs = [], []
    for j in range(15):
        an = j / 15 * 2 * np.pi
        cs.append((0.255 * np.cos(an), 0.80 + 0.03 * azar(j, 1.0), 0.255 * np.sin(an)))
        rs.append(0.085 + 0.030 * azar(j, 3.0))
    for j in range(8):
        an = j / 8 * 2 * np.pi + 0.3
        cs.append((0.13 * np.cos(an), 0.88 + 0.03 * azar(j, 7.0), 0.13 * np.sin(an)))
        rs.append(0.105)
    cs.append((0, 0.93, 0))
    rs.append(0.11)
    for an, l in ((0.9, 0.16), (1.35, 0.30), (2.0, 0.20), (3.6, 0.26), (4.6, 0.16), (5.3, 0.30)):
        for q in np.linspace(0, 1, 5):
            cs.append(((0.315 + 0.01 * q) * np.cos(an), 0.78 - l * q, (0.315 + 0.01 * q) * np.sin(an)))
            rs.append(0.052 - 0.012 * q + 0.012 * (q == 1))
    P.mas(motas(p, np.array(cs, F), np.array(rs, F), 0.035), ESPUMA, 0.006)
    return P


def mesac(p):
    """mesa larga de cervecería con sus dos bancos, jarras, lazos de pan y mantel de rombos; 2.5 m x 0.80 de alto"""
    x, y, z = p
    P = Pieza(x.shape)
    ax, az = np.abs(x), np.abs(z)
    P.mas(cajar(p, (0, 0.765, 0), (1.25, 0.035, 0.36), 0.015), MADW3, 0.004)
    # mantel
    on = 0.05 * np.abs(np.sin(x * np.pi / 0.25))
    P.mas(np.maximum(np.maximum(ax - 1.10, az - 0.385), np.maximum(y - 0.815, 0.795 - y)), BLANCO, 0.003)
    P.mas(np.maximum(np.maximum(ax - 1.10, np.abs(az - 0.378) - 0.014), np.maximum(y - 0.812, 0.60 - on - y)), BLANCO, 0.003)
    a, b = np.where(az > 0.36, (x * 0.62 + y * 0.42), (x * 0.62 + z * 0.42)) / 0.115, np.where(az > 0.36, (x * 0.62 - y * 0.42), (x * 0.62 - z * 0.42)) / 0.115
    P.m = np.where((P.m == BLANCO) & ((np.floor(a) + np.floor(b)) % 2 == 0), AZULB, P.m).astype(np.int8)
    for s in (-1, 1):
        for q in (-1, 1):
            P.mas(cap(p, (s * 0.95, 0.74, 0), (s * 1.02, 0.02, q * 0.30), 0.036), MADW2, 0.01)
            P.mas(cap(p, (s * 0.95, 0.42, q * 0.62), (s * 1.02, 0.02, q * 0.74), 0.030), MADW2, 0.01)
            P.mas(cap(p, (s * 0.95, 0.42, q * 0.62), (s * 1.02, 0.02, q * 0.50), 0.030), MADW2, 0.01)
            P.mas(cajar(p, (0, 0.445, q * 0.62), (1.25, 0.028, 0.13), 0.012), NARANJA, 0.004)
    # jarras y lazos
    for j, (cx, cz) in enumerate(((-0.86, 0.10), (-0.36, -0.12), (0.22, 0.12), (0.80, -0.08))):
        r, t = np.hypot(x - cx, z - cz), np.arctan2(z - cz, x - cx)
        P.mas(np.maximum(r - 0.075 + 0.006 * np.cos(t * 7), np.abs(y - 0.91) - 0.095) * 0.9, CERVEZA, 0.002)
        P.mas(np.hypot(r - 0.074, y - 0.822) - 0.012, CELESTE, 0.003)
        P.mas(np.maximum(np.abs(np.hypot(x - cx - 0.105, y - 0.915) - 0.050) - 0.014, np.abs(z - cz) - 0.014), CELESTE, 0.004)
        for k in range(6):
            P.mas(esf(p, (cx + 0.055 * np.cos(k * 1.047), 1.015, cz + 0.055 * np.sin(k * 1.047)), 0.040), ESPUMA, 0.010)
        P.mas(esf(p, (cx, 1.035, cz), 0.050), ESPUMA, 0.010)
    for cx, cz in ((-0.60, 0.16), (0.52, 0.02)):
        u, v = x - cx, z - cz
        l = np.minimum(np.abs(np.hypot(np.abs(u) - 0.052, v + 0.012) - 0.050) - 0.018, np.minimum(segm2(np.abs(u), v, (0.0, 0.10), (0.085, -0.02)) - 0.018, np.abs(np.hypot(u, v - 0.02) - 0.085) - 0.018 + 9 * (v < 0.02)))
        P.mas(np.hypot(np.maximum(l + 0.018, 0), y - 0.832) - 0.020, CUERO, 0.003)
    return P


FIG = {'pabellonc': pabellonc, 'barandac': barandac, 'tiendasc': tiendasc, 'noriac': noriac, 'cestac': cestac, 'trenbc': trenbc, 'trenic': trenic, 'trenac': trenac, 'asientoc': asientoc, 'andenc': andenc,
       'brujac': brujac, 'carpac': carpac, 'jarrag': jarrag, 'mesac': mesac}
# (malla) esc = paso de la rejilla al esculpir; cajas = trozos con su paso de textura y sus triángulos
PARTES = {
    'pabellonc': {'esc': 3.0, 'cajas': [((-4.45, -0.02, -0.34), (4.45, 8.34, 0.86), 4.2, 150000)]},
    'barandac': {'esc': 1.4, 'cajas': [((-1.32, -0.01, -0.13), (1.32, 1.17, 0.13), 1.6, 16000)]},
    'tiendasc': {'esc': 3.0, 'cajas': [((0, 0, -0.03), (7.2, 5.4, 0.36), 5.0, 9000)]},
    'noriac': {'esc': 3.0, 'cajas': [((-4.72, -4.72, -0.80), (4.72, 4.72, 0.80), 4.5, 90000)]},
    'cestac': {'esc': 1.2, 'cajas': [((-0.84, -1.62, -0.84), (0.84, 0.10, 0.84), 1.2, 14000)]},
    'trenbc': {'esc': 2.4, 'cajas': [((0, 0, -0.06), (6.0, 3.3, 0.20), 3.6, 14000)]},
    'trenic': {'esc': 2.0, 'cajas': [((0, 0, -0.03), (3.0, 2.4, 0.34), 3.6, 6000)]},
    'trenac': {'esc': 1.6, 'cajas': [((-2.1, 0, -0.06), (2.1, 2.6, 0.58), 1.8, 36000)]},
    'asientoc': {'esc': 1.0, 'cajas': [((-0.62, -0.01, -0.42), (0.52, 1.60, 0.42), 0.9, 40000)]},
    'andenc': {'esc': 3.0, 'cajas': [((0, 0, -0.03), (7.2, 4.4, 0.26), 5.0, 8000)]},
    'brujac': {'esc': 3.0, 'cajas': [((-4.4, -0.02, -0.34), (4.4, 8.30, 1.42), 4.0, 150000)]},
    'carpac': {'esc': 3.0, 'cajas': [((-4.80, -0.02, -0.14), (4.80, 6.66, 0.52), 4.4, 80000)]},
    'jarrag': {'esc': 0.9, 'cajas': [((-0.46, -0.01, -0.46), (0.62, 1.08, 0.46), 0.85, 50000)]},
    'mesac': {'esc': 1.4, 'cajas': [((-1.30, -0.01, -0.80), (1.30, 1.12, 0.80), 1.3, 70000)]},
}
TEXTURA = {'pabellonc': 250, 'barandac': 380, 'noriac': 190, 'cestac': 420, 'trenbc': 420, 'trenac': 560, 'asientoc': 620, 'brujac': 250, 'carpac': 240, 'jarrag': 900, 'mesac': 640}
# tallas que se hornean en una imagen (esculpir.py <figura> --hornear): caja y paso
PLANAS = {
    'tiendasc': (((0, 0, -0.03), (7.2, 5.4, 0.36)), 0.0060),
    'trenic': (((0, 0, -0.03), (3.0, 2.4, 0.34)), 0.0040),
    'andenc': (((0, 0, -0.03), (7.2, 4.4, 0.26)), 0.0060),
}
