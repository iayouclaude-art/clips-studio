# Esculturas propias para los escenarios (estatuas, leones de piedra…). Cada figura es una función de distancia hecha
# con formas redondeadas que se funden entre sí, como si fuera barro: se saca una malla, se simplifica y se pinta cada
# vértice (huecos oscuros, aristas claras, dibujos grabados). Sale un .glb en public/esculturas/, que sí va en git.
# Lo pidió el usuario el 21-12-2026: «hazla con la calidad de los vídeos de Ricks Clips, como el del dragón».
# Uso: /opt/voz/venv/bin/python herramientas/esculpir.py estatua|leon [--h 0.006] [--ver salida.png] [--sin-glb]
#      … esculpir.py <talla plana> --hornear [--px 0.0025] [--sal salida.jpg]   (solo la imagen de frente)
#   --h    tamaño de celda en metros (más pequeño = más detalle)   --ver  vista previa desde varios lados
# Necesita: numpy scipy scikit-image fast-simplification (y opencv para --ver)
import json
import struct
import sys
from multiprocessing import Pool

import numpy as np

from barro import F, Pieza, cajar, cap, elip, esf, espiral, motas, perfil, poli2, segm2, smax, smin, ss, tira  # noqa: F401
import figuras_londres as londres
import figuras_selva as selva
import figuras_selva2 as selva2
import figuras_silla as silla
import figuras_roca as roca24
import figuras_roca2 as roca25
import figuras_columpio as col1
import figuras_columpio2 as col2
import figuras_billete as bill
import figuras_palomas as palo
import figuras_palomas2 as palo2
import figuras_rulos as rul
import figuras_rulos2 as rul2
import figuras_sumo as sumo
import figuras_sumo2 as sumo2
import figuras_sumo3 as sumo3
import figuras_sumo4 as sumo4
import figuras_tubo as tubo
import figuras_wei as wei

# ---------------------------------------------------------------- la estatua que señala al sur (mira y señala a +x)
ORO, LACA, JADE, PELO, OJO, PUPILA, HUECO = 0, 1, 2, 3, 4, 5, 6
RY = [0.13, 0.2, 0.34, 0.5, 0.64, 0.75]
RR = [0.312, 0.292, 0.24, 0.2, 0.176, 0.163]


def estatua(p):
    x, y, z = p
    P = Pieza(x.shape)
    # --- pedestal: flor de loto con dos vueltas de pétalos
    ro = np.hypot(x, z)
    th = np.arctan2(z, x)
    P.mas(np.maximum(np.maximum(ro - 0.335 - 0.012 * ss(0.05, 0.0, y), y - 0.05), -y), JADE)
    for (y0, y1, r0, bal, n, fase) in ((0.035, 0.105, 0.345, 0.03, 16, 0.0), (0.085, 0.15, 0.318, 0.026, 16, 0.5)):
        u = (th / (2 * np.pi) * n + fase) % 1 - 0.5
        t = np.clip((y - y0) / (y1 - y0), 0, 1)
        borde = np.sqrt(np.clip(1 - (2 * np.abs(u)) ** 2.2, 0, 1))
        R = r0 - 0.03 + bal * np.abs(np.sin(np.pi * t)) ** 0.6 * (0.55 + 0.45 * borde)
        P.mas(np.maximum(np.maximum(ro - R, y - (y0 + (y1 - y0) * (0.62 + 0.38 * borde))), y0 - y) * 0.8, ORO, 0.004)
    # --- túnica: vuelo con pliegues que se abren hacia abajo
    e = np.hypot(x / 0.95, z)
    te = np.arctan2(z, x / 0.95)
    abajo = ss(0.74, 0.16, y)
    giro = te + 0.18 * np.sin(3 * te + 1.0) + 0.35 * (0.74 - y) * np.sin(te * 2 + 0.6)
    pl = np.abs(np.cos(giro * 6.5)) ** 0.75
    pl2 = np.abs(np.cos(giro * 13 + 0.9)) ** 0.8
    R = perfil(y, RY, RR) + abajo * (0.036 * (pl - 0.62) + 0.009 * (pl2 - 0.6))
    R = R + 0.012 * ss(0.2, 0.15, y) * np.sin(te * 5 + 0.7)
    hem = ss(0.205, 0.195, y)
    R = R + 0.007 * hem
    # nubes grabadas en la tela
    nub = espiral(te * 0.26, y - 0.225, 0.1361)
    grab = ss(0.0115, 0.006, nub) * ss(0.215, 0.235, y) * ss(0.7, 0.66, y)
    R = R - 0.0055 * grab
    # greca del borde de abajo
    g = (te * 0.31 / 0.06) % 1
    gy = (y - 0.13) / 0.065
    greca = (np.minimum(np.abs(gy - 0.2), np.abs(gy - 0.82)) < 0.07) | ((np.abs(g - 0.5) < 0.09) & (gy > 0.2) & (gy < 0.82)) | ((np.abs(gy - 0.52) < 0.08) & (g > 0.5) & (g < 0.88))
    R = R - 0.004 * hem * greca
    d = np.maximum((e - R) * 0.82, np.maximum(0.128 - y, y - 0.78))
    P.mas(d, ORO)
    P.m = np.where((d <= P.d + 1e-6) & (hem > 0.5), JADE, P.m).astype(np.int8)
    # hueco oscuro bajo la túnica
    # --- torso
    et = np.hypot(x / 0.93, z / 1.12)
    Rt = perfil(y, [0.7, 0.8, 0.92, 1.02, 1.09, 1.14, 1.2], [0.15, 0.158, 0.176, 0.17, 0.125, 0.085, 0.078])
    frente = ss(0.0, 0.05, x)
    # solapas cruzadas y pliegues del pecho
    a1 = segm2(z, y, (-0.12, 1.13), (0.085, 0.79))
    a2 = segm2(z, y, (0.12, 1.13), (0.012, 0.93))
    plp = np.abs(np.cos((z + 0.55 * (y - 0.8)) * 62)) ** 0.8
    Rt = Rt + frente * (0.006 * (plp - 0.6) * ss(1.04, 0.95, y))
    d = np.maximum((et - Rt) * 0.85, np.maximum(0.7 - y, y - 1.2))
    P.mas(d, ORO, 0.015)
    sol = np.maximum(np.maximum((et - Rt - 0.013) * 0.85, np.minimum(a1, np.maximum(a2, 0.93 - y)) - 0.024), -x)
    sol = np.maximum(sol, np.maximum(0.76 - y, y - 1.15))
    P.mas(sol, JADE, 0.003)
    # --- fajín de laca, hebilla y cintas con el nudo
    ef = np.hypot(x / 0.95, z)
    P.mas(np.maximum(np.abs(ef - 0.165) - 0.017, np.abs(y - 0.755) - 0.043 + 0.003 * np.cos(te * 40)), LACA, 0.004)
    for yy in (0.712, 0.798):
        P.mas(np.hypot(ef - 0.182, y - yy) - 0.0075, ORO, 0.002)
    P.mas(cap(p, (0.17, 0.755, 0), (0.19, 0.755, 0), 0.037, 0.032), JADE, 0.004)
    P.mas(np.hypot(np.hypot(y - 0.755, z) - 0.036, x - 0.186) - 0.008, ORO, 0.002)
    for s in (-1, 1):
        zc = s * (0.026 + 0.02 * ss(0.7, 0.35, y)) + 0.007 * np.sin(y * 26 + s)
        Rb = perfil(y, RY, RR) + abajo * 0.02 + 0.012
        q = np.maximum(np.maximum(e - Rb - 0.0085, Rb - 0.06 - e), np.maximum(np.abs(z - zc) - 0.0195, np.maximum(0.33 + 0.03 * s - y, y - 0.73)))
        P.mas(np.maximum(q, -x) * 0.85, LACA, 0.003)
    # colgante de jade a un lado
    P.mas(np.hypot(np.hypot(y - 0.56, x - 0.10) - 0.03, z - 0.21) - 0.011, JADE, 0.003)
    P.mas(cap(p, (0.09, 0.71, 0.155), (0.1, 0.59, 0.206), 0.006), LACA)
    P.mas(cap(p, (0.1, 0.53, 0.218), (0.1, 0.44, 0.235), 0.011, 0.017), LACA, 0.004)
    # --- brazo derecho (el que señala, hacia +x): hombro, manga ancha colgando y mano
    H, C, W = (0.0, 1.035, 0.145), (0.24, 1.03, 0.165), (0.455, 1.075, 0.125)
    zb = np.interp(np.clip(x, 0, 0.5), [0, 0.24, 0.5], [0.15, 0.17, 0.125]).astype(F)
    manga = [(0.02, 1.0), (0.24, 1.0), (0.485, 1.12), (0.515, 0.99), (0.492, 0.76), (0.468, 0.655), (0.43, 0.6), (0.375, 0.585), (0.315, 0.615), (0.235, 0.715), (0.15, 0.835), (0.09, 0.91)]
    q2 = poli2(x, y, manga)
    fa = np.arctan2(y - 1.1, x - 0.12)
    fr = np.hypot(x - 0.12, y - 1.1)
    plm = np.abs(np.cos(fa * 9.5 + fr * 5)) ** 0.7
    cuelga = ss(1.02, 0.72, y)
    zc = zb + 0.016 * np.sin(x * 21 + 0.7) * cuelga
    gr = 0.04 + 0.022 * cuelga + 0.013 * (plm - 0.6) * cuelga
    nub = espiral(x + 0.005, y + 0.02, 0.125)
    gr = gr - 0.0055 * ss(0.0115, 0.006, nub) * ss(-0.035, -0.05, q2) * cuelga
    ma = smax((q2 - 0.012), np.abs(z - zc) - gr, 0.022) * 0.85
    brazo = tira(p, [H, C, W], [0.083, 0.078, 0.07], 0.03)
    brazo = smin(brazo, ma, 0.035)
    # boca de la manga: hueca
    borde_u = np.minimum(segm2(x, y, (0.505, 1.09), (0.505, 0.96)), np.minimum(segm2(x, y, (0.512, 0.96), (0.488, 0.76)), np.minimum(segm2(x, y, (0.488, 0.76), (0.462, 0.655)), segm2(x, y, (0.462, 0.655), (0.425, 0.605)))))
    boca = np.maximum(np.maximum(q2 + 0.012, np.abs(z - zc) - (gr - 0.02)), 0.40 - x)
    P.mas(brazo, ORO, 0.02)
    ribete = np.maximum(np.maximum(np.maximum(borde_u - 0.03, q2 - 0.018), np.abs(z - zc) - gr - 0.007), 0.40 - x) * 0.85
    P.mas(ribete, JADE, 0.003)
    P.menos(boca, 0.006, HUECO)
    # antebrazo y mano: grande, para que se lea hacia dónde señala
    zm = 0.12
    # (21-12-2026: mano 1,28 veces mayor y dedo el doble de gordo; de lejos la tinta se lo comía y parecía un palito negro)
    P.mas(cap(p, (0.36, 1.06, 0.14), (0.56, 1.075, zm), 0.038, 0.037), ORO)
    km = 1.28
    p0, x0, y0, z0 = p, x, y, z
    x, y, z = p = ((x - 0.55) / km + 0.55, (y - 1.078) / km + 1.078, (z - zm) / km + zm)
    M = Pieza(x.shape)
    P, P0 = M, P
    P.mas(elip(p, (0.605, 1.08, zm), (0.062, 0.052, 0.036)), ORO, 0.02)
    P.mas(tira(p, [(0.635, 1.106, zm), (0.71, 1.114, zm), (0.792, 1.113, zm)], [0.030, 0.0285, 0.0255], 0.006), ORO, 0.012)
    for i, yy in enumerate((1.077, 1.051, 1.028)):
        l = 0.67 - 0.007 * i
        P.mas(tira(p, [(0.62, yy, zm + 0.004), (l, yy + 0.002, zm + 0.004), (l - 0.012, yy - 0.003, zm - 0.026), (l - 0.045, yy - 0.002, zm - 0.03)], [0.02, 0.0185, 0.0165, 0.015], 0.004), ORO, 0.003)
    P.mas(tira(p, [(0.585, 1.115, zm + 0.012), (0.635, 1.128, zm + 0.034), (0.675, 1.112, zm + 0.042)], [0.021, 0.019, 0.0165], 0.006), ORO, 0.007)
    P = P0
    P.mas(M.d * km, M.m, 0.01)
    p, x, y, z = p0, x0, y0, z0
    P.mas(np.hypot(np.sqrt((y - 1.075) ** 2 + (z - zm) ** 2) - 0.039, x - 0.545) - 0.008, JADE, 0.003)
    # --- brazo izquierdo: recogido, con un rollo de bambú
    P.mas(tira(p, [(0.0, 1.035, -0.145), (0.06, 0.86, -0.2), (0.19, 0.86, -0.08)], [0.082, 0.075, 0.062], 0.03), ORO, 0.02)
    man2 = [(0.0, 0.92), (0.19, 0.91), (0.2, 0.80), (0.12, 0.6), (0.02, 0.62), (-0.02, 0.78)]
    q3 = poli2(x, y, man2)
    zc2 = -0.205 + 0.55 * np.clip(x, 0, 0.2) + 0.012 * np.sin(x * 25)
    plm2 = np.abs(np.cos((x * 0.9 + (y - 0.6) * 0.35) * 50)) ** 0.7
    P.mas(smax(q3 - 0.01, np.abs(z - zc2) - 0.034 - 0.012 * (plm2 - 0.6), 0.02) * 0.8, ORO, 0.03)
    P.mas(elip(p, (0.225, 0.868, -0.055), (0.042, 0.04, 0.036)), ORO, 0.01)
    rollo = cap(p, (0.238, 0.79, -0.05), (0.21, 1.0, -0.075), 0.026)
    P.mas(rollo + 0.0025 * np.cos(np.arctan2(z + 0.06, x - 0.225) * 9), JADE, 0.002)
    # --- lazo del fajín por detrás: dos lazadas y dos caídas pegadas a la tela
    for s in (-1, 1):
        zc3 = s * (0.03 + 0.055 * ss(0.72, 0.3, y)) + 0.012 * np.sin(y * 19 + s)
        Rb = perfil(y, RY, RR) + abajo * 0.022 + 0.014 + 0.012 * np.sin(y * 17)
        # macizas hasta la tela: si vuelan un poco, de perfil la tinta las deja en una raya negra
        q = np.maximum(np.maximum(e - Rb - 0.0095, Rb - 0.07 - e), np.maximum(np.abs(z - zc3) - 0.03, np.maximum(0.27 + 0.05 * (s > 0) - y, y - 0.74)))
        P.mas(np.maximum(q, x) * 0.8, LACA, 0.004)
        lz = np.hypot((y - 0.775 + 0.25 * (np.abs(z) - 0.06)) / 0.038, (z - s * 0.066) / 0.058)
        P.mas(np.maximum(np.abs(lz - 0.78) * 0.045 - 0.0135, np.abs(x + 0.192 - 0.10 * np.abs(z)) - 0.022) * 0.8, LACA, 0.006)
    P.mas(elip(p, (-0.196, 0.762, 0), (0.024, 0.032, 0.026)), LACA, 0.006)
    # --- cuello y cabeza
    P.mas(cap(p, (0, 1.08, 0), (0.01, 1.2, 0), 0.08), ORO, 0.015)
    # cabeza un poco grande, de caricatura: se ve la cara también en el móvil
    k, c = 1.17, (0.0, 1.15, 0.0)
    H = Pieza(x.shape)
    cabeza(H, tuple((p[i] - c[i]) / k + c[i] for i in range(3)))
    P.mas(H.d * k, H.m, 0.004)
    return P


def cabeza(P, p):
    x, y, z = p
    az = np.abs(z)
    q = (x, y, az)
    Y = 1.30
    c = elip(p, (0.005, Y + 0.012, 0), (0.158, 0.168, 0.152))
    c = smin(c, elip(p, (0.052, Y - 0.082, 0), (0.105, 0.088, 0.106)), 0.05)
    c = smin(c, esf(q, (0.098, Y - 0.032, 0.066), 0.049), 0.03)  # pómulos
    c = smin(c, esf(p, (0.134, Y - 0.118, 0), 0.03), 0.03)  # barbilla
    # cuencas de los ojos
    c = smax(c, -elip(q, (0.168, Y + 0.016, 0.061), (0.026, 0.025, 0.04)), 0.02)
    # cejas marcadas y entrecejo
    c = smin(c, tira(q, [(0.158, Y + 0.036, 0.016), (0.150, Y + 0.062, 0.058), (0.106, Y + 0.052, 0.108)], [0.0125, 0.0145, 0.008], 0.008), 0.014)
    # nariz
    c = smin(c, tira(p, [(0.156, Y + 0.03, 0), (0.176, Y - 0.012, 0), (0.189, Y - 0.042, 0)], [0.013, 0.017, 0.0225], 0.01), 0.014)
    c = smin(c, esf(q, (0.166, Y - 0.05, 0.022), 0.0165), 0.009)
    c = smax(c, -esf(q, (0.181, Y - 0.066, 0.0125), 0.0065), 0.004)
    P.mas(c, ORO, 0.01)
    # orejas con el lóbulo largo
    o = elip(q, (-0.012, Y - 0.005, 0.156), (0.034, 0.05, 0.017))
    o = smax(o, -elip(q, (0.0, Y - 0.002, 0.172), (0.018, 0.031, 0.013)), 0.006)
    o = smin(o, elip(q, (-0.004, Y - 0.066, 0.154), (0.017, 0.03, 0.0125)), 0.012)
    P.mas(o, ORO, 0.008)
    # ojos rasgados con párpados
    P.mas(elip(q, (0.1335, Y + 0.014, 0.0575), (0.0265, 0.0215, 0.034)), OJO, 0.001)
    arr = [(0.158, Y + 0.016, 0.022), (0.1655, Y + 0.033, 0.05), (0.149, Y + 0.031, 0.079), (0.124, Y + 0.018, 0.098)]
    P.mas(tira(q, arr, [0.0055, 0.0085, 0.008, 0.005], 0.003), ORO, 0.003)
    aba = [(0.158, Y + 0.012, 0.022), (0.158, Y - 0.005, 0.05), (0.145, Y - 0.002, 0.079), (0.124, Y + 0.016, 0.098)]
    P.mas(tira(q, aba, [0.005, 0.0065, 0.006, 0.0045], 0.003), ORO, 0.003)
    # boca con media sonrisa
    P.menos(tira(q, [(0.17, Y - 0.092, 0.0), (0.164, Y - 0.09, 0.022), (0.146, Y - 0.079, 0.043)], [0.0075, 0.007, 0.0045]), 0.005, HUECO)
    P.mas(elip(p, (0.158, Y - 0.106, 0), (0.015, 0.0085, 0.026)), ORO, 0.007)
    # pelo peinado hacia atrás, con mechones
    linea = Y + 0.105 - 0.62 * np.clip(0.075 - x, 0, 0.35) - 0.10 * ss(0.08, 0.145, az) * ss(0.12, 0.02, x)
    mech = np.abs(np.cos(np.arctan2(z, y - Y + 0.35) * 46)) ** 0.7
    h = elip(p, (-0.006, Y + 0.018, 0), (0.168, 0.176, 0.162)) + 0.0055 * (1 - mech)
    h = np.maximum(h, linea - y)
    P.mas(np.maximum(h, Y - 0.105 - y), PELO, 0.003)
    # bigote y barba en punta con surcos
    big = tira(q, [(0.183, Y - 0.066, 0.007), (0.168, Y - 0.079, 0.036), (0.143, Y - 0.112, 0.068), (0.137, Y - 0.17, 0.08), (0.146, Y - 0.212, 0.076)], [0.0105, 0.0135, 0.0115, 0.0085, 0.003], 0.008)
    P.mas(big, PELO, 0.003)
    t = np.clip((Y - 0.112 - y) / 0.29, 0, 1)
    bx = 0.142 + 0.052 * t - 0.03 * t * t
    an = (0.05 * (1 - t) ** 0.75 + 0.004) * (1 + 0.25 * np.sin(np.pi * np.minimum(t * 1.6, 1)))
    gz = an * 0.62 + 0.003
    surco = np.abs(np.cos((z / (an + 1e-3)) * 5.2 + np.sin(y * 34) * 0.35)) ** 0.7
    b = (np.hypot((x - bx) / gz, z / an) - 1) * gz + 0.005 * (1 - surco)
    b = np.maximum(b, np.maximum(y - (Y - 0.108), (Y - 0.405) - y))
    P.mas(b * 0.8, PELO, 0.006)
    # moño, corona de pétalos y pasador
    P.mas(elip(p, (-0.012, Y + 0.225, 0), (0.05, 0.062, 0.05)), PELO, 0.012)
    r = np.hypot(x + 0.012, z)
    t2 = np.arctan2(z, x + 0.012)
    pet = np.abs(((t2 / (2 * np.pi) * 7) % 1) - 0.5) * 2
    alto = Y + 0.262 - 0.04 * pet ** 1.6 + 0.022 * ss(0.0, 1.0, x / 0.08)
    Rc = 0.068 + 0.02 * ss(Y + 0.17, Y + 0.26, y) - 0.006 * pet
    P.mas(np.maximum(np.maximum(np.abs(r - Rc) - 0.0085, y - alto), Y + 0.155 - y) * 0.8, ORO, 0.002)
    for yy, rr, m in ((Y + 0.163, 0.074, JADE), (Y + 0.182, 0.071, ORO)):
        P.mas(np.hypot(r - rr, y - yy) - 0.0115, m, 0.002)
    P.mas(esf(p, (0.068, Y + 0.212, 0), 0.0165), LACA, 0.002)
    # (corto y gordo: el largo y fino se lo comía la tinta y quedaban dos rayajos negros a los lados)
    P.mas(cap(p, (-0.012, Y + 0.212, -0.11), (-0.012, Y + 0.212, 0.11), 0.015), ORO)
    P.mas(esf(q, (-0.012, Y + 0.212, 0.119), 0.026), JADE, 0.003)
    # pupilas (al final: solo cambian el color)
    pu = np.hypot(y - (Y + 0.014), (az - 0.055) * 0.9)
    P.m = np.where((P.m == OJO) & (pu < 0.0125), PUPILA, P.m).astype(np.int8)


# ---------------------------------------------------------------- león guardián (mira a +z, 0 = suelo, bola bajo la pata +x)
PIEDRA, BASE, BOCA = 0, 1, 2


def rizos():
    """centros de los rizos de la melena, alrededor de la cabeza y el cuello"""
    c = np.array([0, 2.27, 0.16])
    r = np.array([0.47, 0.45, 0.42])
    L = []
    for fila, (el, n) in enumerate([(78, 5), (52, 9), (27, 12), (2, 14), (-23, 14), (-47, 13)]):
        for i in range(n):
            a = (i + 0.5 * (fila % 2)) / n * 2 * np.pi
            e = np.radians(el)
            v = np.array([np.cos(e) * np.sin(a), np.sin(e), np.cos(e) * np.cos(a)])
            if v[2] > 0.56 or (v[2] > 0.3 and v[1] > 0.75 and abs(v[0]) < 0.3):
                continue  # la cara queda libre
            q = c + v * r
            if el < -10:
                q[1] -= 0.05
            L.append((q, v))
    return L


RIZOS = rizos()


def leon(p):
    x, y, z = p
    ax = np.abs(x)
    q = (ax, y, z)
    P = Pieza(x.shape)
    # --- pedestal con molduras, pétalos y un medallón en cada cara
    P.mas(cajar(p, (0, 0.07, 0), (0.72, 0.09, 0.86), 0.02), BASE)
    P.mas(cajar(p, (0, 0.45, 0), (0.58, 0.36, 0.72), 0.015), BASE)
    P.mas(cajar(p, (0, 0.85, 0), (0.70, 0.065, 0.84), 0.025), BASE)
    for (yc, s) in ((0.21, 1), (0.74, -1)):
        lado = np.where(ax / 0.6 > np.abs(z) / 0.74, z, x)
        u = np.abs((lado / 0.145) % 1 - 0.5) * 2
        alt = 0.055 * np.sqrt(np.clip(1 - u ** 2.4, 0, 1))
        P.mas(np.maximum(cajar(p, (0, yc, 0), (0.625, 0.07, 0.765), 0.02), (y - yc) * s - alt + 0.0), BASE, 0.006)
    for cx, dd, uu in ((None, z - 0.72, x), (1, ax - 0.58, z)):
        rr = np.hypot(uu, y - 0.475)
        aa = np.arctan2(y - 0.475, uu)
        med = np.minimum(np.abs(rr - 0.155) - 0.014, rr - 0.055 - 0.055 * np.abs(np.cos(aa * 4)))
        P.mas(np.maximum(med, np.abs(dd) - 0.022), BASE, 0.006)
    # --- cuerpo sentado
    b = elip(p, (0, 1.27, -0.34), (0.42, 0.40, 0.44))
    b = smin(b, cap(p, (0, 1.35, -0.28), (0, 1.88, 0.08), 0.37, 0.34), 0.12)
    b = smin(b, elip(p, (0, 1.63, 0.2), (0.34, 0.42, 0.28)), 0.08)
    b = smin(b, elip(q, (0.31, 1.24, -0.14), (0.185, 0.33, 0.37)), 0.05)
    # costillas y músculo: surcos suaves
    b = b + 0.008 * np.cos((z * 0.8 + y * 0.5) * 38) * ss(0.24, 0.34, ax) * ss(1.45, 1.6, y) * ss(0.15, 0.0, z)
    P.mas(b, PIEDRA)
    dedo = lambda c, w: 0.016 * (1 - np.abs(np.cos((ax - c) / w * np.pi * 1.5)) ** 0.6)  # noqa: E731
    P.mas(elip(q, (0.34, 1.0, 0.2), (0.155, 0.115, 0.25)) + dedo(0.34, 0.155) * ss(0.26, 0.36, z), PIEDRA, 0.03)
    # patas de delante: una en el suelo y la otra sobre la bola
    P.mas(tira(p, [(-0.23, 1.68, 0.28), (-0.24, 1.32, 0.43), (-0.23, 1.02, 0.45)], [0.15, 0.13, 0.118], 0.05), PIEDRA, 0.05)
    P.mas(elip(p, (-0.23, 1.0, 0.54), (0.165, 0.115, 0.21)) + dedo(0.23, 0.165) * ss(0.58, 0.68, z), PIEDRA, 0.03)
    P.mas(tira(p, [(0.23, 1.68, 0.28), (0.27, 1.45, 0.46), (0.27, 1.27, 0.52)], [0.15, 0.13, 0.115], 0.05), PIEDRA, 0.05)
    P.mas(elip(p, (0.27, 1.25, 0.6), (0.155, 0.09, 0.18)) + dedo(0.27, 0.155) * ss(0.64, 0.72, z), PIEDRA, 0.03)
    bc = (0.27, 1.05, 0.56)
    bola = esf(p, bc, 0.165)
    u, v, w = (x - bc[0]) / 0.165, (y - bc[1]) / 0.165, (z - bc[2]) / 0.165
    red = np.minimum(np.abs(np.sin((u + v) * 7)), np.abs(np.sin((w - v + u * 0.3) * 7)))
    P.mas(bola + 0.011 * ss(0.35, 0.05, red), PIEDRA, 0.008)
    # collar con cascabel y borla
    cy = 1.79 - 0.30 * (z - 0.1)
    rc = np.hypot(x / 0.40, (z - 0.12) / 0.40)
    P.mas(np.maximum(np.abs(rc - 1) * 0.40 - 0.045, np.abs(y - cy) - 0.045), BASE, 0.012)
    P.mas(esf(p, (0, 1.60, 0.53), 0.085), BASE, 0.01)
    P.menos(np.maximum(np.abs(y - 1.585) - 0.009, 0.5 - z), 0.004)
    for s in (-1, 1):
        P.mas(cap(p, (s * 0.17, 1.64, 0.47), (s * 0.18, 1.44, 0.50), 0.03, 0.05) + 0.006 * np.cos(np.arctan2(z - 0.49, x - s * 0.17) * 8), BASE, 0.01)
    # --- melena: rizos de caracol
    cen = np.array([c for c, _ in RIZOS], F)
    nor = np.array([n for _, n in RIZOS], F)
    P.mas(elip(p, (0, 2.24, 0.12), (0.43, 0.43, 0.40)), PIEDRA, 0.05)
    P.mas(cap(p, (0, 1.95, 0.0), (0, 2.2, 0.08), 0.39), PIEDRA, 0.05)
    cerca = (y > 1.55) & (z < 0.65)
    if cerca.any():
        from scipy.spatial import cKDTree

        pts = np.stack([x[cerca], y[cerca], z[cerca]], 1)
        _, i2 = cKDTree(cen).query(pts, k=2)
        mejor = None
        for col in range(2):
            i = i2[:, col]
            dv = pts - cen[i]
            n = nor[i]
            h = (dv * n).sum(1)
            pl = dv - h[:, None] * n
            up = np.array([0, 1, 0], F) - n * n[:, 1:2]
            up /= np.linalg.norm(up, axis=1, keepdims=True) + 1e-6
            lad = np.cross(up, n)
            a, bb = (pl * lad).sum(1), (pl * up).sum(1)
            a = a * np.where(n[:, 0] < 0, -1, 1)
            rho = np.hypot(a, bb)
            ang = np.arctan2(bb, a) / (2 * np.pi)
            ra = 0.128
            esp = np.abs(((rho / 0.052 - ang) % 1) - 0.5) * 2
            dd = np.sqrt(rho ** 2 + (h * 1.25) ** 2) - ra + 0.02 * ss(0.55, 1.0, esp) * ss(0.02, 0.04, rho)
            mejor = dd if mejor is None else np.minimum(mejor, dd)
        full = np.full(x.shape, 9.0, F)
        full[cerca] = mejor * 0.8
        P.mas(full, PIEDRA, 0.012)
    # --- cara
    c = elip(p, (0, 2.27, 0.33), (0.335, 0.31, 0.30))
    c = smin(c, cajar(p, (0, 2.155, 0.62), (0.225, 0.085, 0.15), 0.075), 0.06)
    c = smin(c, esf(q, (0.13, 2.14, 0.70), 0.095), 0.03)
    P.mas(c, PIEDRA, 0.02)
    P.mas(cajar(p, (0, 1.955, 0.57), (0.185, 0.06, 0.16), 0.055), PIEDRA, 0.03)
    P.menos(elip(p, (0, 2.043, 0.66), (0.185, 0.052, 0.24)), 0.015, BOCA)
    P.mas(elip(p, (0, 2.02, 0.62), (0.10, 0.022, 0.16)), BASE, 0.004)
    for s in (0.125,):
        P.mas(cap(q, (s, 2.085, 0.745), (s * 0.98, 2.018, 0.75), 0.030, 0.016), BASE)
        P.mas(cap(q, (s * 0.8, 1.995, 0.70), (s * 0.8, 2.05, 0.705), 0.024, 0.014), BASE)
    # fila de dientes de una pieza, con surcos: los huecos entre dientes sueltos se los comía la tinta
    P.mas(cajar(p, (0, 2.088, 0.744), (0.112, 0.030, 0.022), 0.010) + 0.004 * (np.abs(np.cos(x / 0.045 * np.pi / 2)) < 0.16), BASE)
    # nariz ancha
    P.mas(smin(elip(p, (0, 2.265, 0.755), (0.085, 0.062, 0.07)), esf(q, (0.082, 2.245, 0.735), 0.05), 0.03), PIEDRA, 0.02)
    P.menos(esf(q, (0.055, 2.228, 0.80), 0.022), 0.01, BOCA)
    P.mas(cap(p, (0, 2.29, 0.7), (0, 2.42, 0.6), 0.062, 0.05), PIEDRA, 0.04)
    # ojos saltones con párpado y cejas de voluta
    P.mas(esf(q, (0.158, 2.375, 0.585), 0.082), BASE, 0.004)
    P.menos(esf(q, (0.166, 2.375, 0.676), 0.026), 0.006, BOCA)
    P.mas(np.hypot(np.hypot(ax - 0.158, y - 2.375) - 0.085, z - 0.595) - 0.02, PIEDRA, 0.012)
    P.mas(tira(q, [(0.045, 2.43, 0.655), (0.13, 2.505, 0.62), (0.235, 2.49, 0.545), (0.275, 2.425, 0.50)], [0.032, 0.045, 0.045, 0.028], 0.02), PIEDRA, 0.02)
    P.mas(esf(q, (0.275, 2.455, 0.49), 0.05), PIEDRA, 0.02)
    # barba de tres mechones y orejas
    for bx in (0.0, 0.10):
        P.mas(tira(q, [(bx, 1.93, 0.66), (bx * 1.1, 1.84, 0.67), (bx * 1.15, 1.785, 0.71)], [0.055, 0.05, 0.036], 0.01), PIEDRA, 0.012)
    o = elip(q, (0.375, 2.52, 0.22), (0.085, 0.13, 0.05))
    P.mas(smax(o, -elip(q, (0.38, 2.52, 0.268), (0.045, 0.085, 0.035)), 0.012), PIEDRA, 0.02)
    # cola de llama por detrás
    for (s, a) in ((0, 1.0), (0.17, 0.82)):
        P.mas(tira(q, [(s * 0.4, 1.2, -0.72), (s, 1.45, -0.8), (s * 1.35, 1.45 + 0.40 * a, -0.74)], [0.10, 0.135, 0.06], 0.03), PIEDRA, 0.03)
    return P


# ---------------------------------------------------------------- el trono del emperador (mira a +z)
TORO, TLACA, TSEDA, TJADE = 0, 1, 2, 3


def trono(p):
    x, y, z = p
    ax = np.abs(x)
    q = (ax, y, z)
    P = Pieza(x.shape)
    # peana con moldura y pétalos
    P.mas(cajar(p, (0, 0.05, 0), (1.16, 0.06, 0.70), 0.02), TORO)
    P.mas(cajar(p, (0, 0.15, 0), (1.06, 0.06, 0.60), 0.02), TLACA)
    lado = np.where(ax / 1.1 > np.abs(z) / 0.64, z, x)
    u = np.abs((lado / 0.13) % 1 - 0.5) * 2
    P.mas(np.maximum(cajar(p, (0, 0.13, 0), (1.10, 0.07, 0.64), 0.02), y - 0.10 - 0.075 * np.sqrt(np.clip(1 - u ** 2.4, 0, 1))), TORO, 0.006)
    # patas curvas con pie de nube
    for zz in (0.50, -0.48):
        P.mas(tira(q, [(0.90, 0.62, zz), (1.03, 0.48, zz * 1.1), (0.99, 0.32, zz * 1.06), (0.93, 0.22, zz * 1.02)], [0.12, 0.115, 0.08, 0.075], 0.03), TORO, 0.02)
        P.mas(elip(q, (0.96, 0.22, zz * 1.08), (0.13, 0.06, 0.12)), TORO, 0.02)
        P.mas(np.hypot(np.hypot(ax - 1.03, y - 0.27) - 0.052, z - zz * 1.12) - 0.026, TORO, 0.01)
    # faldón festoneado con nubes talladas
    fal = np.maximum(cajar(p, (0, 0.52, 0), (0.98, 0.12, 0.56), 0.02), 0.40 + 0.07 * np.abs(np.cos(lado * 6.1)) ** 0.7 - y)
    P.mas(fal, TLACA)
    nub = espiral(lado + 0.11, y - 0.40, 0.22)
    P.mas(np.maximum(cajar(p, (0, 0.53, 0), (1.005, 0.10, 0.585), 0.02), np.maximum(nub - 0.013, 0.43 - y)), TORO, 0.006)
    # asiento, cojín de seda con pespuntes y cordón de oro
    P.mas(cajar(p, (0, 0.655, 0), (1.07, 0.05, 0.62), 0.03), TORO, 0.008)
    acol = 0.022 * (np.abs(np.cos((x + z) * 9.5)) ** 0.5 * np.abs(np.cos((x - z) * 9.5)) ** 0.5)
    P.mas(cajar(p, (0, 0.765, 0.03), (0.86, 0.085, 0.50), 0.075) + 0.018 - acol * ss(0.75, 0.82, y), TSEDA)
    cord = np.hypot(np.abs(cajar(p, (0, 0.765, 0.03), (0.87, 5, 0.51), 0.075)), y - 0.765) - 0.017
    P.mas(cord, TORO, 0.004)
    # respaldo en montaña, con marco, disco del sol y nubes en relieve
    silueta = [(-0.94, 0.66), (0.94, 0.66), (0.97, 1.36), (0.90, 1.58), (0.72, 1.64), (0.66, 1.86), (0.46, 1.96), (0.36, 2.16), (0.14, 2.26), (0.0, 2.29),
               (-0.14, 2.26), (-0.36, 2.16), (-0.46, 1.96), (-0.66, 1.86), (-0.72, 1.64), (-0.90, 1.58), (-0.97, 1.36)]
    s2 = poli2(x, y, silueta) - 0.02
    zr = z + 0.50 + 0.05 * (y - 0.7)  # un poco reclinado
    P.mas(np.maximum(s2, np.abs(zr) - 0.05), TLACA)
    P.mas(smax(np.maximum(s2, -(s2 + 0.085)), np.abs(zr) - 0.088, 0.02), TORO, 0.004)
    P.mas(np.maximum(np.abs(s2 + 0.125) - 0.012, np.abs(zr) - 0.066), TORO, 0.004)
    r = np.hypot(x, y - 1.46)
    a = np.arctan2(y - 1.46, x)
    rayos = np.maximum(np.abs(r - 0.42) - 0.085 * np.abs(np.cos(a * 8)) ** 0.6, 0.0) - 0.004
    P.mas(np.maximum(rayos, np.abs(zr) - 0.072), TORO, 0.006)
    P.mas(smax(r - 0.315, np.abs(zr) - 0.10, 0.03), TORO, 0.004)
    # remolino de tres brazos en el disco
    esp = np.abs((((r / 0.20) + a / (2 * np.pi) * 3) % 1) - 0.5) * 2
    P.menos(np.maximum(np.maximum(0.024 - esp * 0.05, r - 0.275), 0.088 - np.abs(zr)), 0.008)
    P.mas(np.hypot(x, np.hypot(y - 1.46, (np.abs(zr) - 0.09) * 1.6)) - 0.075, TJADE, 0.004)
    nub = espiral(x + 0.12, y - 0.66, 0.24)
    marco = np.maximum(s2 + 0.15, 0.55 - r)
    P.mas(np.maximum(np.maximum(nub - 0.017, marco), np.abs(zr) - 0.07), TORO, 0.008)
    # cresta: perla en llamas y volutas a los lados
    P.mas(esf(p, (0, 2.45, -0.58), 0.115), TJADE)
    for (dx, h, g) in ((0.0, 0.33, 0.055), (0.10, 0.27, 0.05), (0.19, 0.17, 0.045)):
        P.mas(tira(q, [(dx * 0.7, 2.30, -0.585), (dx + 0.075, 2.42, -0.60), (dx * 1.1 + 0.02, 2.36 + h, -0.60)], [g, g * 0.95, 0.008], 0.02), TORO, 0.012)
    for (cx, cy, rr) in ((0.43, 2.13, 0.105), (0.77, 1.79, 0.10), (1.0, 1.50, 0.085)):
        rv = np.hypot(ax - cx, y - cy)
        av = np.arctan2(y - cy, ax - cx) / (2 * np.pi)
        surco = np.abs(((rv / 0.062 - av) % 1) - 0.5) * 2
        P.mas(smax(rv - rr, np.abs(zr) - 0.095 + 0.022 * ss(0.5, 1.0, surco), 0.02), TORO, 0.02)
    # montantes, brazos con voluta grande y panel calado
    P.mas(cap(q, (1.0, 0.68, -0.51), (1.0, 1.40, -0.55), 0.07), TORO, 0.02)
    P.mas(tira(q, [(1.0, 1.20, -0.52), (1.02, 1.23, -0.1), (1.02, 1.17, 0.30), (1.02, 1.10, 0.44)], [0.07, 0.072, 0.078, 0.08], 0.03), TORO, 0.02)
    P.mas(cap(q, (1.0, 0.68, 0.44), (1.02, 1.06, 0.46), 0.058), TORO, 0.02)
    for yy in (0.80, 0.93):
        P.mas(np.hypot(np.hypot(ax - 1.01, z - 0.45) - 0.062, y - yy) - 0.018, TJADE, 0.004)
    rv = np.hypot(y - 1.09, z - 0.54)
    av = np.arctan2(y - 1.09, -(z - 0.54)) / (2 * np.pi)
    surco = np.abs(((rv / 0.085 - av) % 1) - 0.5) * 2
    P.mas(smax(rv - 0.175, np.abs(ax - 1.02) - 0.095 + 0.028 * ss(0.5, 1.0, surco), 0.03), TORO, 0.02)
    P.mas(esf(q, (1.11, 1.09, 0.54), 0.035), TJADE, 0.004)
    pan = np.maximum(np.maximum(np.abs(ax - 1.0) - 0.024, np.abs(z + 0.03) - 0.46), np.abs(y - 0.92) - 0.24)
    nubp = espiral(z + 0.05, y - 0.70, 0.22)
    P.mas(np.maximum(pan, 0.0 * z - 1), TLACA)
    P.mas(np.maximum(np.maximum(np.abs(ax - 1.0) - 0.042, np.maximum(np.abs(z + 0.03) - 0.44, np.abs(y - 0.92) - 0.22)), nubp - 0.015), TORO, 0.006)
    return P


# ---------------------------------------------------------------- paisaje: pino chino, pico de roca, terraza, roca y mata
HOJA, TRONCO, PIEDRAP, AGUA, TIERRAP, ARROZ, FLOR = 0, 1, 2, 3, 4, 5, 6


def _copas():
    r = np.random.default_rng(7)
    C, Rr = [], []
    for (cx, cy, cz, a) in COPAS:
        n = int(26 * a * a) + 10
        for j in range(n):
            t = r.uniform(0, 2 * np.pi)
            q = np.sqrt(r.uniform(0, 1))
            h = 0.30 * a * np.sqrt(max(0, 1 - q * q))
            C.append((cx + a * q * np.cos(t), cy + h * r.uniform(0.35, 1.0), cz + 0.85 * a * q * np.sin(t)))
            Rr.append(r.uniform(0.17, 0.27) * (0.75 + 0.25 * a))
    return np.array(C, F), np.array(Rr, F)


COPAS = [(-1.25, 2.35, 0.25, 0.95), (1.45, 2.75, 0.1, 1.05), (-0.95, 3.45, -0.35, 0.85), (1.05, 3.85, 0.35, 0.8), (0.25, 4.75, 0.0, 0.95), (-0.25, 4.15, 0.55, 0.65), (0.55, 3.2, -0.95, 0.75)]
COPAS_C, COPAS_R = _copas()


def pino(p):
    x, y, z = p
    P = Pieza(x.shape)
    tr = [(0, -0.1, 0), (0.22, 0.8, 0.04), (0.02, 1.7, 0.10), (0.34, 2.7, 0.0), (0.12, 3.6, -0.05), (0.26, 4.6, 0.0)]
    t = tira(p, tr, [0.34, 0.25, 0.215, 0.17, 0.12, 0.06], 0.10)
    a = np.arctan2(z, x - 0.1)
    cort = np.abs(np.sin(y * 7.5 + 1.8 * np.sin(a * 3))) ** 0.5 * np.abs(np.sin(a * 5 + np.sin(y * 3))) ** 0.5
    P.mas(t - 0.035 * cort + 0.02, TRONCO)
    for k in range(5):
        b = k * 1.256 + 0.3
        P.mas(cap(p, (0.12 * np.cos(b), 0.25, 0.12 * np.sin(b)), (0.62 * np.cos(b), -0.06, 0.62 * np.sin(b)), 0.15, 0.05), TRONCO, 0.10)
    for (cx, cy, cz, r), (ty, tx) in zip(COPAS, ((1.75, 0.03), (2.2, 0.2), (2.8, 0.32), (3.2, 0.22), (4.3, 0.2), (3.6, 0.12), (2.6, 0.32))):
        P.mas(tira(p, [(tx, ty, 0), ((tx + cx) / 2, (ty + cy) / 2 - 0.05, cz * 0.45), (cx, cy + 0.02, cz)], [0.11, 0.085, 0.045], 0.03), TRONCO, 0.06)
    # agujas: rugosidad fina en ramilletes
    fino = 0.030 * np.sin(x * 31 + 2 * np.sin(z * 17)) * np.sin(y * 37 + z * 11) * np.sin(z * 29 + x * 7)
    P.mas(motas(p, COPAS_C, COPAS_R, 0.05) + fino, HOJA)
    return P


def _tufos():
    r = np.random.default_rng(3)
    C, Rr = [], []
    for y0, n in ((9.6, 16), (8.3, 10), (6.4, 12), (4.3, 14), (2.0, 20), (0.5, 26)):
        for j in range(n):
            t = r.uniform(0, 2 * np.pi)
            q = _rpico(np.array([t]), np.array([y0]))[0] * (r.uniform(0.2, 0.9) if y0 > 9 else r.uniform(0.93, 1.05))
            C.append((q * np.cos(t), y0 + r.uniform(-0.35, 0.35), q * np.sin(t)))
            Rr.append(r.uniform(0.28, 0.55))
    return np.array(C, F), np.array(Rr, F)


def _rpico(a, y):
    R = perfil(y, [0, 1.2, 3.2, 5.5, 7.6, 9.0, 9.8, 10.3], [3.5, 2.9, 2.45, 2.1, 1.7, 1.25, 0.75, 0.05])
    R = R * (1 + 0.15 * np.sin(2 * a + 0.6 + 0.12 * y) + 0.10 * np.sin(5 * a + 1.5 * np.sin(y * 0.5)) + 0.05 * np.abs(np.sin(9 * a + y * 0.3)))
    rep = (y * 0.52 + 0.25 * np.sin(2 * a)) % 1  # repisas
    return R * (1 + 0.10 * (1 - rep) - 0.05)


TUF_C, TUF_R = _tufos()


def pico(p):
    x, y, z = p
    P = Pieza(x.shape)
    a = np.arctan2(z, x)
    P.mas(np.maximum((np.hypot(x, z) - _rpico(a, y)) * 0.7, y - 10.3), PIEDRAP)
    P.mas(motas(p, TUF_C, TUF_R, 0.12, 3) + 0.05 * np.sin(x * 9) * np.sin(y * 11) * np.sin(z * 10), HOJA)
    return P


def _alt(x, z):
    a = np.arctan2(z, x)
    r = np.hypot(x, z)
    k = 1 + 0.16 * np.sin(2 * a + 0.5) + 0.08 * np.sin(3 * a + 2.0) + 0.04 * np.sin(7 * a)
    return 7.6 * np.exp(-(r / (5.4 * k)) ** 2) - 0.25


def terraza(p):
    x, y, z = p
    P = Pieza(x.shape)
    s = 0.85
    h = _alt(x, z) / s
    n = np.floor(h)
    f = h - n
    borde = ss(0.80, 0.86, f) * ss(1.0, 0.95, f)
    alto = s * (n - 1 + ss(0.0, 0.17, f)) + 0.10 * borde + 0.012 * np.cos(f * 62) * ss(0.2, 0.25, f) * ss(0.8, 0.75, f)
    alto = np.where(n < 0, -0.4, alto)
    P.mas((y - alto) * 0.35, ARROZ)
    agua = (np.sin(n * 2.4 + 1.5 * np.floor((np.arctan2(z, x) + np.pi) / (2 * np.pi) * 5 + n * 0.37)) > 0.25)
    m = np.where(f < 0.17, TIERRAP, np.where(f > 0.8, HOJA, np.where(agua, AGUA, ARROZ)))
    P.m = m.astype(np.int8)
    return P


def roca(p):
    x, y, z = p
    P = Pieza(x.shape)
    d = elip(p, (0, 0.42, 0), (0.85, 0.62, 0.68))
    for n, c in (((0.8, 0.5, 0.3), 0.62), ((-0.7, 0.6, 0.4), 0.60), ((0.1, 0.9, -0.4), 0.52), ((-0.5, 0.2, -0.85), 0.55), ((0.35, 0.25, 0.9), 0.56), ((-0.95, 0.1, -0.1), 0.72)):
        v = np.array(n) / np.linalg.norm(n)
        d = smax(d, x * v[0] + (y - 0.42) * v[1] + z * v[2] - c, 0.07)
    g = np.abs(np.sin(x * 5 + 2 * np.sin(y * 4 + z * 3)))
    P.mas(d + 0.03 * ss(0.12, 0.0, g), PIEDRAP)
    P.m = np.where(y > 0.80 + 0.10 * np.sin(x * 6) * np.sin(z * 7), HOJA, P.m).astype(np.int8)
    return P


def _hojas():
    r = np.random.default_rng(11)
    L = []
    for j in range(26):
        t = r.uniform(0, 2 * np.pi)
        h, o = r.uniform(0.35, 0.8), r.uniform(0.12, 0.5)
        b = r.uniform(0, 0.12)
        L.append(((b * np.cos(t), 0, b * np.sin(t)), ((b + o * 0.35) * np.cos(t), h * 0.7, (b + o * 0.35) * np.sin(t)), ((b + o) * np.cos(t), h, (b + o) * np.sin(t))))
    return L


HOJAS = _hojas()


def mata(p):
    P = Pieza(p[0].shape)
    for a, b, c in HOJAS:
        P.mas(tira(p, [a, b, c], [0.030, 0.026, 0.006], 0.01), HOJA, 0.004)
    for j in (2, 9, 17, 23):
        c = HOJAS[j][2]
        P.mas(elip(p, (c[0], c[1] + 0.02, c[2]), (0.062, 0.045, 0.062)), FLOR, 0.004)
    return P


# ---------------------------------------------------------------- pintura
def hexl(h):
    c = np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)]) / 255
    return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)


# cada material: hueco, sombra, medio, luz (de lo más hundido a la arista)
PINTA = {
    'estatua': {
        ORO: ('#4a2010', '#a8641c', '#eab040', '#ffe9a0'), LACA: ('#4a0c10', '#8e1f1c', '#cf3a2c', '#ff8a66'),
        JADE: ('#0e3230', '#1f6a5e', '#3fa68c', '#a8ecd0'), PELO: ('#2a1210', '#5c2f1a', '#8a4f24', '#d09048'),
        OJO: ('#8a5a20', '#e8d0a0', '#fff4d8', '#ffffff'), PUPILA: ('#1c0c0c',) * 4, HUECO: ('#1e0a0c', '#34120e', '#4a1c12', '#5c2616')},
    'leon': {
        PIEDRA: ('#4c4148', '#9a8c88', '#ded4c4', '#fffaf0'), BASE: ('#463c44', '#8e8280', '#cdc2b2', '#f6efe2'),
        BOCA: ('#2e2028', '#3c2a30', '#50383c', '#6a4c4c')},
    'trono': {
        TORO: ('#4a2010', '#a8641c', '#eab040', '#ffe9a0'), TLACA: ('#3c0a10', '#7c1a1c', '#b82c28', '#e86a50'),
        TSEDA: ('#5a0f1c', '#a01c2c', '#dc3a3c', '#ff9a84'), TJADE: ('#0e3230', '#1f6a5e', '#3fa68c', '#a8ecd0')},
}
_verde = ('#143a30', '#22664a', '#4c9c50', '#b4d862')
PINTA['pino'] = {HOJA: _verde, TRONCO: ('#2c1820', '#5a3428', '#8e5a3a', '#c89060')}
PINTA['pico'] = {HOJA: ('#2a5a52', '#3f7f62', '#6aa866', '#b8d880'), PIEDRAP: ('#4c6470', '#76929a', '#a8c0bc', '#e4eee0')}
PINTA['terraza'] = {HOJA: ('#3c7a3c', '#6aa844', '#a4d058', '#dcf08a'), TIERRAP: ('#4c2c20', '#7a4a2c', '#a87244', '#d0a068'),
                    ARROZ: ('#2f7038', '#569a3c', '#8cc648', '#c8e870'), AGUA: ('#5aa0b0', '#7cc4cc', '#a8e0e0', '#e0faf4')}
PINTA['roca'] = {PIEDRAP: ('#40363e', '#7a6e74', '#b4a8a4', '#ece2d6'), HOJA: ('#22503a', '#3f7f44', '#78b04c', '#bcdc74')}
PINTA['mata'] = {HOJA: ('#1f5a34', '#3a8a3c', '#74bc48', '#c4e870'), FLOR: ('#b03a5a', '#e0607c', '#ff9cb0', '#ffe4e0')}
# cuánto aclara lo que mira arriba (copas y rocas del campo, más que las figuras)
ARRIBA = {'pino': 0.24, 'pico': 0.16, 'terraza': 0.0, 'roca': 0.16, 'mata': 0.12}
BARNIZ = {}  # brillos de cristal sobre una pieza plana ya horneada: función (x, y) en metros -> cuánto blanco (0 a 1)
VETEADO = {}  # cuánto varía el color de un sitio a otro (0,045 si no se dice): menos en chapa pintada o plástico


def ruido(p, k):
    return (np.sin(p[0] * k + 1.3 * np.sin(p[1] * k * 0.7)) + np.sin(p[1] * k * 1.3 + 2.1 * np.sin(p[2] * k * 0.6)) + np.sin(p[2] * k * 1.1 + p[0] * k * 0.5)) / 3


def trozo(a):
    fn, xs, ys, zs = a
    p = np.meshgrid(xs, ys, zs, indexing='ij')
    return FIG[fn](tuple(v.astype(F) for v in p)).d


def campo(fn, pts):
    n = 60000
    d, m = [], []
    for i in range(0, max(1, len(pts)), n):
        q = pts[i:i + n]
        P = FIG[fn]((q[:, 0].astype(F), q[:, 1].astype(F), q[:, 2].astype(F)))
        d.append(P.d)
        m.append(P.m)
    return np.concatenate(d), np.concatenate(m)


def _tarea(a):
    fn, pts = a
    return campo(fn, pts)


def campo_par(pool, fn, pts):
    if pool is None:
        return campo(fn, pts)
    r = pool.map(_tarea, [(fn, q) for q in np.array_split(pts, 16)])
    return np.concatenate([a for a, _ in r]), np.concatenate([b for _, b in r])


def malla(pool, fn, lo, hi, h):
    from skimage.measure import marching_cubes

    ax = [np.arange(lo[i], hi[i] + h, h) for i in range(3)]
    V = np.concatenate(pool.map(trozo, [(fn, c, ax[1], ax[2]) for c in np.array_split(ax[0], 16)]), 0)
    v, f, _, _ = marching_cubes(V, 0.0, spacing=(h, h, h))
    return v + np.array(lo), f


def pintar(pool, fn, v, esc):
    e = 0.0022 * esc
    g = np.stack([campo_par(pool, fn, v + np.eye(3)[i] * e)[0] - campo_par(pool, fn, v - np.eye(3)[i] * e)[0] for i in range(3)], 1)
    n = g / (np.linalg.norm(g, axis=1, keepdims=True) + 1e-9)
    # para la luz, la forma grande manda y el detalle fino solo asoma: lo fino va pintado, como a mano
    E = 0.016 * esc
    G = np.stack([campo_par(pool, fn, v + np.eye(3)[i] * E)[0] - campo_par(pool, fn, v - np.eye(3)[i] * E)[0] for i in range(3)], 1)
    G /= np.linalg.norm(G, axis=1, keepdims=True) + 1e-9
    luz = 0.42 * n + 0.58 * np.where((n * G).sum(1, keepdims=True) > 0.1, G, n)
    luz /= np.linalg.norm(luz, axis=1, keepdims=True) + 1e-9
    d0, m = campo_par(pool, fn, v - n * 0.001 * esc)
    # luz que llega a cada punto (huecos) y si es arista
    oc = np.zeros(len(v))
    for dist, w in ((0.012, 0.30), (0.03, 0.30), (0.07, 0.25), (0.15, 0.15)):
        d, _ = campo_par(pool, fn, v + n * dist * esc)
        oc += w * np.clip(1 - d / (dist * esc), 0, 1)
    dn, _ = campo_par(pool, fn, v - n * 0.012 * esc)
    ar = np.clip((dn / (0.012 * esc) + 1) * 1.6, 0, 1)  # metiéndose 12 mm sigue cerca de fuera: es una arista
    q = (v[:, 0], v[:, 1], v[:, 2])
    t = 0.74 - 0.92 * oc + 0.32 * ar + VETEADO.get(fn, 0.045) * ruido(q, 23 / esc) + ARRIBA.get(fn, 0.10) * n[:, 1]
    t = np.clip(t, 0, 1)
    col = np.zeros((len(v), 3))
    for k, cs in PINTA[fn].items():
        C = np.array([hexl(c) for c in cs])
        i = np.stack([np.interp(t, [0.08, 0.36, 0.68, 1.0], C[:, j]) for j in range(3)], 1)
        col[m == k] = i[m == k]
    return luz, col


def _pinta(a):
    return pintar(None, *a)


def pintar_par(pool, fn, v, esc):
    """pintar, por trozos y en todos los procesos: para millones de puntos"""
    r = pool.map(_pinta, [(fn, q, esc) for q in np.array_split(v, max(1, len(v) // 40000))], chunksize=1)
    return np.concatenate([a for a, _ in r]), np.concatenate([b for _, b in r])


def a_srgb(im):
    return np.where(im <= 0.0031308, im * 12.92, 1.055 * np.maximum(im, 1e-6) ** (1 / 2.4) - 0.055)


def texturar(pool, fn, esc, partes, den):
    """el color y el relieve en dos imágenes a la medida de la malla: se desdobla la malla (xatlas) y cada punto de la imagen
    se lleva a la superficie de verdad y se pinta allí. Así el dibujo sale nítido con los mismos triángulos.
    den: puntos por metro. Devuelve las partes con coordenadas de imagen en vez de color, y las dos imágenes."""
    import xatlas
    from scipy.ndimage import distance_transform_edt

    def pobre(at):
        """parte de la superficie que se queda con menos de 0,55 de los puntos pedidos: ahí el dibujo sale pixelado"""
        mal = todo = 0.0
        for k, (v, _, _, _) in enumerate(partes):
            vm, ix, uv = at.get_mesh(k)
            T, V = uv[ix] * [at.width, at.height], v[vm][ix]
            s = np.linalg.norm(np.cross(V[:, 1] - V[:, 0], V[:, 2] - V[:, 0]), axis=1) / 2
            e, g = T[:, 1] - T[:, 0], T[:, 2] - T[:, 0]
            mal += s[np.sqrt(np.abs(e[:, 0] * g[:, 1] - e[:, 1] * g[:, 0]) / 2 / np.maximum(s, 1e-12)) < 0.55 * den].sum()
            todo += s.sum()
        return mal / todo

    # un trozo muy grande y deformado se guarda encogido y sale pixelado (las ventanas de abajo del autobús, 22-12-2026):
    # si pasa, se desdobla otra vez en trozos más planos
    for coste in (2.0, 1.0, 0.5):
        at = xatlas.Atlas()
        for v, n, _, f in partes:
            at.add_mesh(v.astype(np.float32), f.astype(np.uint32), n.astype(np.float32))
        po = xatlas.PackOptions()
        po.texels_per_unit = den
        po.padding = 4
        po.bilinear = True
        co = xatlas.ChartOptions()
        co.max_cost = coste
        at.generate(co, po, False)
        q = pobre(at)
        print(f'{fn}: {q * 100:.2f} % de la superficie con poca imagen (coste {coste})', flush=True)
        if q < 0.004:
            break
    W, H = at.width, at.height
    P, N, hay = np.zeros((H, W, 3)), np.zeros((H, W, 3)), np.zeros((H, W), bool)
    sal = []
    for k, (v, n, _, _) in enumerate(partes):
        vm, ix, uv = at.get_mesh(k)
        sal.append((v[vm], n[vm], np.stack([uv[:, 0], 1 - uv[:, 1]], 1), ix))
        T = uv[ix] * np.array([W, H])
        lo = np.floor(T.min(1) - 0.5).astype(int)
        s = (np.ceil(T.max(1) - 0.5).astype(int) - lo).max(1) + 1
        V, Q = v[vm][ix], n[vm][ix]
        ant = 0
        for t in (4, 8, 16, 32, 64, 128, 256, 512, 1024, 2048, 4096):
            q = np.flatnonzero((s > ant) & (s <= t))
            ant = t
            for b in np.array_split(q, max(1, q.size * t * t // 3000000)) if q.size else ():
                gx = lo[b, 0][:, None, None] + np.arange(t)[None, None, :]
                gy = lo[b, 1][:, None, None] + np.arange(t)[None, :, None]
                A, B, C = (T[b, j][:, None, None, :] for j in range(3))
                x, y = gx + 0.5 - A[..., 0], gy + 0.5 - A[..., 1]
                e1, e2 = B - A, C - A
                det = e1[..., 0] * e2[..., 1] - e1[..., 1] * e2[..., 0]
                det = np.where(np.abs(det) < 1e-12, 1e-12, det)
                l1 = (x * e2[..., 1] - y * e2[..., 0]) / det
                l2 = (e1[..., 0] * y - e1[..., 1] * x) / det
                l0 = 1 - l1 - l2
                g = (l0 > -0.02) & (l1 > -0.02) & (l2 > -0.02) & (gx >= 0) & (gx < W) & (gy >= 0) & (gy < H)
                i, r, c = np.nonzero(g)
                l = np.stack([l0[i, r, c], l1[i, r, c], l2[i, r, c]], 1)[..., None]
                X, Y = (gx + 0 * gy)[i, r, c], (gy + 0 * gx)[i, r, c]
                P[Y, X] = (V[b[i]] * l).sum(1)
                N[Y, X] = (Q[b[i]] * l).sum(1)
                hay[Y, X] = True
    p, n = P[hay], N[hay]
    n /= np.linalg.norm(n, axis=1, keepdims=True) + 1e-9
    for _ in range(3):  # de la malla reducida a la superficie de verdad
        d, _ = campo_par(pool, fn, p)
        p = p - n * np.clip(d, -0.01 * esc, 0.01 * esc)[:, None]
    luz, col = pintar_par(pool, fn, p, esc)
    i = distance_transform_edt(~hay, return_distances=False, return_indices=True)  # el margen, del color más cercano
    ims = []
    for q in (a_srgb(np.clip(col, 0, 1)), luz * 0.5 + 0.5):
        im = np.zeros((H, W, 3), np.float32)
        im[hay] = q
        ims.append(im[i[0], i[1]])
    print(f'{fn}: imagen de {W} x {H}, {at.chart_count} trozos, {hay.mean() * 100:.0f} % ocupado', flush=True)
    return sal, ims


# puntos por metro de las esculturas que llevan el dibujo en imagen
TEXTURA = {'carro': 640, 'carroab': 640, 'rueda': 700, 'estatua': 800, 'trono': 420, 'pilar': 260, 'mensula': 260, 'columna': 260, 'farol': 420, 'farolluz': 420, 'cerezo': 190,
           'engO22': 420, 'engC14': 420, 'engM20': 240, 'engM16': 240, 'engM11': 240, 'flecha': 420, 'postem': 260, 'leon': 280, 'escalera': 260, 'baranda': 240,
           'aro': 220, 'chiwen': 260, 'ding': 240, 'brasero': 300, 'banco': 240, 'estante': 240, 'linterna': 240}


def hornear(pool, fn, esc, caja, px):
    """el color de la cara de delante, punto a punto, en una imagen: para tallas planas (puertas, biombo, celosías), donde
    pintar por vértices no da para tanto detalle. Los huecos ya van oscuros y los cantos de arriba a la izquierda, claros."""
    from scipy.ndimage import distance_transform_edt

    (x0, y0, z0), (x1, y1, z1) = caja
    w, h = round((x1 - x0) / px), round((y1 - y0) / px)

    def baja(w, h, zs):
        """de delante atrás hasta tocar la pieza: último sitio fuera y primero dentro de cada punto. Por columnas, que las
        figuras hechas de paneles solo calculan los que caen cerca"""
        gx, gy = np.meshgrid(x0 + (np.arange(w) + 0.5) / w * (x1 - x0), y1 - (np.arange(h) + 0.5) / h * (y1 - y0), indexing='ij')
        gx, gy = gx.ravel(), gy.ravel()
        fuera, dentro = np.full(gx.size, z1), np.full(gx.size, np.nan)
        q = np.arange(gx.size)
        for dz in zs:
            z = dz[q] if dz.ndim else np.full(q.size, dz)
            d, _ = campo_par(pool, fn, np.stack([gx[q], gy[q], z], 1))
            dentro[q[d < 0]] = z[d < 0]
            fuera[q[d >= 0]] = z[d >= 0]
            q = q[d >= 0]
            if not q.size:
                break
        return gx, gy, fuera, dentro

    # primero a saltos, para saber por dónde anda la superficie, y luego fino solo ahí
    from scipy.ndimage import maximum_filter, minimum_filter

    k = 8
    wb, hb = -(-w // k), -(-h // k)
    _, _, _, zb = baja(wb, hb, [np.float64(z) for z in np.linspace(z1, z0, 60)[1:]])
    zb = np.where(np.isfinite(zb), zb, z0).reshape(wb, hb)
    ii, jj = np.meshgrid(np.arange(w) * wb // w, np.arange(h) * hb // h, indexing='ij')
    alto = (maximum_filter(zb, 3) + 0.03)[ii, jj].ravel()
    bajo = (minimum_filter(zb, 3) - 0.02)[ii, jj].ravel()
    gx, gy, fuera, dentro = baja(w, h, [alto + (bajo - alto) * u for u in np.linspace(0, 1, 11)])
    ok = np.flatnonzero(np.isfinite(dentro))
    a, b = fuera[ok], dentro[ok]
    for _ in range(6):  # …y afinar
        m = (a + b) / 2
        d, _ = campo_par(pool, fn, np.stack([gx[ok], gy[ok], m], 1))
        a, b = np.where(d >= 0, m, a), np.where(d < 0, m, b)
    n, c = pintar_par(pool, fn, np.stack([gx[ok], gy[ok], (a + b) / 2], 1), esc)
    L = np.array([-0.52, 0.62, 0.59])
    c = np.clip(c * np.clip(1 + 0.95 * (n @ L - L[2]), 0.62, 1.4)[:, None], 0, 1)
    im = np.zeros((w * h, 3))
    im[ok] = c
    im = im.reshape(w, h, 3)
    hay = np.zeros(w * h, bool)
    hay[ok] = True
    if not hay.all():  # fuera de la silueta, el color más cercano: si no, se ve un filo negro
        i = distance_transform_edt(~hay.reshape(w, h), return_distances=False, return_indices=True)
        im = im[i[0], i[1]]
    return a_srgb(im.transpose(1, 0, 2))


# caja y tamaño del punto de las piezas planas
PLANAS = {
    'puerta': (((-1.2, 0.0, -0.05), (1.2, 5.0, 0.13)), 0.00235),
    'biombo': (((-3.06, 0.0, -0.3), (3.06, 3.54, 0.52)), 0.003),
    'ventana': (((-0.715, -0.715, -0.04), (0.715, 0.715, 0.15)), 0.0014),
}


def glb(ruta, partes):
    """partes: lista de (vértices, normales, colores, caras); con dos columnas en vez de tres colores, son las coordenadas
    de la imagen. Color y normales en 16 y 8 bits para que pese poco."""
    buf = b''
    vistas, acc, prim = [], [], []

    def pon(a, objetivo):
        nonlocal buf
        while len(buf) % 4:
            buf += b'\0'
        vistas.append({'buffer': 0, 'byteOffset': len(buf), 'byteLength': a.nbytes, 'target': objetivo})
        buf += a.tobytes()
        return len(vistas) - 1

    for v, n, c, f in partes:
        i0 = len(acc)
        v = v.astype('<f4')
        uv = c.shape[1] == 2
        c4 = np.round(np.clip(c, 0, 1) * 65535).astype('<u2')
        if not uv:
            c4 = np.concatenate([c4, np.full((len(c), 1), 65535, '<u2')], 1)
        n1 = np.concatenate([np.round(np.clip(n, -1, 1) * 127).astype('i1'), np.zeros((len(n), 1), 'i1')], 1)
        acc.append({'bufferView': pon(v, 34962), 'componentType': 5126, 'count': len(v), 'type': 'VEC3', 'min': v.min(0).tolist(), 'max': v.max(0).tolist()})
        vn = pon(n1, 34962)
        vistas[vn]['byteStride'] = 4
        acc.append({'bufferView': vn, 'componentType': 5120, 'normalized': True, 'count': len(n), 'type': 'VEC3'})
        acc.append({'bufferView': pon(c4, 34962), 'componentType': 5123, 'normalized': True, 'count': len(c), 'type': 'VEC2' if uv else 'VEC4'})
        t = ('<u2', 5123) if len(v) < 65536 else ('<u4', 5125)
        acc.append({'bufferView': pon(f.astype(t[0]).ravel(), 34963), 'componentType': t[1], 'count': f.size, 'type': 'SCALAR'})
        prim.append({'attributes': {'POSITION': i0, 'NORMAL': i0 + 1, 'TEXCOORD_0' if uv else 'COLOR_0': i0 + 2}, 'indices': i0 + 3})
    while len(buf) % 4:
        buf += b'\0'
    j = {'asset': {'version': '2.0', 'generator': 'esculpir.py'}, 'extensionsUsed': ['KHR_mesh_quantization'], 'extensionsRequired': ['KHR_mesh_quantization'],
         'scene': 0, 'scenes': [{'nodes': [0]}], 'nodes': [{'mesh': 0}], 'meshes': [{'primitives': prim}], 'buffers': [{'byteLength': len(buf)}],
         'bufferViews': vistas, 'accessors': acc}
    s = json.dumps(j, separators=(',', ':')).encode()
    s += b' ' * (-len(s) % 4)
    open(ruta, 'wb').write(struct.pack('<III', 0x46546C67, 2, 28 + len(s) + len(buf)) + struct.pack('<II', len(s), 0x4E4F534A) + s + struct.pack('<II', len(buf), 0x004E4942) + buf)


def ver(ruta, partes, giros, alto=760):
    """vista previa: cada triángulo se rellena entero (z-buffer), con luz de lado y el color de los vértices. Cada vista es
    (giro, (desde qué altura, hasta cuál)) o (giro, None), que encuadra la figura entera"""
    import cv2

    tiras = []
    todo = np.concatenate([v for v, _, _, _ in partes])
    lo3, hi3 = todo.min(0), todo.max(0)
    for gi, alt in giros:
        c, s = np.cos(gi), np.sin(gi)
        R = np.array([[c, 0, s], [0, 1, 0], [-s, 0, c]])
        # un poco desde arriba, para ver los planos de encima
        b = 0.16 if alt is None else 0.0
        R = np.array([[1, 0, 0], [0, np.cos(b), -np.sin(b)], [0, np.sin(b), np.cos(b)]]) @ R
        if alt is None:
            q = np.array([[x, y, z] for x in (lo3[0], hi3[0]) for y in (lo3[1], hi3[1]) for z in (lo3[2], hi3[2])]) @ R.T
            cx, lo, hi = q[:, 0].mean(), q[:, 1].min(), q[:, 1].max()
            k = alto * 0.96 / max(hi - lo, 0.05)
            w = min(int((np.ptp(q[:, 0])) * k * 1.04) + 8, alto * 2)
            k = min(k, (w - 8) / np.ptp(q[:, 0]))
            lo = (lo + hi) / 2 - alto / 2 / k
        else:
            (lo, hi), cx = alt, 0.0
            k, w = alto / (hi - lo), int(alto * 0.72)
        im = np.full((alto, w, 3), 0.42)
        zb = np.full((alto, w), -99.0)
        L = np.array([-0.45, 0.62, 0.64])
        for v, n, col, f in partes:
            q, m = v @ R.T, n @ R.T
            nd = np.clip(m @ L, 0, 1)
            lu = 0.42 + 0.95 * ss(0, 0.25, nd) * (0.55 + 0.45 * nd)
            sh = np.clip(col * lu[:, None] + 0.25 * (np.clip(m @ (L + [0, 0, 1]) / 1.75, 0, 1) ** 28)[:, None], 0, 1)
            T = np.stack([w / 2 + (q[:, 0] - cx) * k, alto - (q[:, 1] - lo) * k, q[:, 2]], 1)[f]
            C = sh[f]
            a = np.ceil(T[..., :2].max(1) - T[..., :2].min(1)).max(1).astype(int) + 1
            ant = 0
            for t in (2, 4, 8, 16, 32, 64, 128, 256, 1024):
                g = np.flatnonzero((a > ant) & (a <= t))
                ant = t
                if not g.size:
                    continue
                u, r = np.meshgrid(np.arange(t + 1) / t, np.arange(t + 1) / t)
                o = u + r <= 1.0001
                u, r = u[o], r[o]
                B = np.stack([1 - u - r, u, r], 1)
                for gg in np.array_split(g, max(1, g.size * len(B) // 2000000)):
                    P3, CC = np.einsum('bj,tjk->tbk', B, T[gg]).reshape(-1, 3), np.einsum('bj,tjk->tbk', B, C[gg]).reshape(-1, 3)
                    x, y = np.round(P3[:, 0]).astype(int), np.round(P3[:, 1]).astype(int)
                    o = (x >= 0) & (x < w) & (y >= 0) & (y < alto)
                    x, y, z, cv = x[o], y[o], P3[o, 2], CC[o]
                    i = np.argsort(z)
                    x, y, z, cv = x[i], y[i], z[i], cv[i]
                    h = z >= zb[y, x] - 1e-4
                    zb[y[h], x[h]] = z[h]
                    im[y[h], x[h]] = cv[h]
        im = np.where(im <= 0.0031308, im * 12.92, 1.055 * np.clip(im, 0, 1) ** (1 / 2.4) - 0.055)
        tiras.append((np.clip(im, 0, 1) * 255).astype(np.uint8)[..., ::-1])
    cv2.imwrite(ruta, np.hstack(tiras))


FIG = {'estatua': estatua, 'leon': leon, 'trono': trono, 'pino': pino, 'pico': pico, 'terraza': terraza, 'roca': roca, 'mata': mata, **wei.FIG, **tubo.FIG, **londres.FIG, **sumo.FIG, **sumo2.FIG, **sumo3.FIG, **sumo4.FIG, **selva.FIG, **selva2.FIG, **silla.FIG, **roca24.FIG, **roca25.FIG, **col1.FIG, **col2.FIG, **bill.FIG, **palo.FIG, **palo2.FIG, **rul.FIG, **rul2.FIG}
# trozos de cada figura: caja y celda relativa (la cabeza de la estatua va más fina) y triángulos que se guardan
PARTES = {
    'estatua': {'esc': 1.0, 'cajas': [((-0.36, -0.01, -0.36), (0.92, 1.145, 0.36), 1.0, 90000), ((-0.24, 1.145, -0.24), (0.92, 1.72, 0.24), 0.68, 60000)]},
    'leon': {'esc': 2.0, 'cajas': [((-0.76, -0.03, -1.02), (0.76, 2.92, 0.94), 1.7, 80000)]},
    'trono': {'esc': 1.8, 'cajas': [((-1.3, -0.03, -0.85), (1.3, 2.85, 0.82), 1.7, 110000)]},
    'pino': {'esc': 6.0, 'cajas': [((-2.7, -0.2, -2.1), (2.9, 5.6, 1.7), 6.0, 26000)]},
    'pico': {'esc': 16.0, 'cajas': [((-4.6, 0.0, -4.6), (4.6, 10.8, 4.6), 14.0, 16000)]},
    'terraza': {'esc': 10.0, 'cajas': [((-12.5, -0.3, -12.5), (12.5, 7.8, 12.5), 20.0, 42000)]},
    'roca': {'esc': 3.0, 'cajas': [((-1.0, -0.1, -0.85), (1.0, 1.2, 0.85), 3.5, 5000)]},
    'mata': {'esc': 2.0, 'cajas': [((-0.75, -0.05, -0.75), (0.75, 0.95, 0.75), 2.2, 5000)]},
}

for _m in (wei, tubo, londres, sumo, sumo2, sumo3, sumo4, selva, selva2, silla, roca24, roca25, col1, col2, bill, palo, palo2, rul, rul2):
    PARTES.update(_m.PARTES)
    for _f in _m.FIG:
        PINTA[_f] = {k: tuple(v) for k, v in _m.COLOR.items()}
    ARRIBA.update(_m.ARRIBA)
    VETEADO.update(getattr(_m, 'VETEADO', {}))
    BARNIZ.update(getattr(_m, 'BARNIZ', {}))
for _m in (tubo, londres, sumo, sumo2, sumo3, sumo4, selva, selva2, silla, roca24, roca25, col1, col2, bill, palo, palo2, rul, rul2):
    TEXTURA.update(_m.TEXTURA)
    PLANAS.update(_m.PLANAS)

if __name__ == '__main__':
    import os
    import time

    import fast_simplification

    fn = sys.argv[1]
    arg = lambda k, d: sys.argv[sys.argv.index(k) + 1] if k in sys.argv else d  # noqa: E731
    h0 = float(arg('--h', '0.006'))
    t0 = time.time()
    esc = PARTES[fn]['esc']
    partes = []
    if '--hornear' in sys.argv:  # solo la imagen de la cara de delante (piezas de PLANAS)
        from PIL import Image

        caja, px = PLANAS[fn]
        px = float(arg('--px', px))
        with Pool(4) as pool:
            im = hornear(pool, fn, esc, caja, px)
        if fn in BARNIZ:
            (x0, y0, _), (x1, y1, _) = caja
            gx, gy = np.meshgrid(x0 + (np.arange(im.shape[1]) + 0.5) / im.shape[1] * (x1 - x0), y1 - (np.arange(im.shape[0]) + 0.5) / im.shape[0] * (y1 - y0))
            a = np.clip(BARNIZ[fn](gx, gy), 0, 1)[..., None]
            im = im * (1 - a) + np.array([1.0, 0.99, 0.96]) * a
        r = arg('--sal', os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public', 'esculturas', fn + '.jpg'))
        Image.fromarray(np.round(np.clip(im, 0, 1) * 255).astype(np.uint8)).save(r, quality=93, subsampling=0)
        print(r, im.shape[1], 'x', im.shape[0], os.path.getsize(r) // 1024, 'KB', f'{time.time() - t0:.0f} s')
        sys.exit()
    with Pool(4) as pool:
        for lo, hi, k, tri in PARTES[fn]['cajas']:
            v, f = malla(pool, fn, lo, hi, h0 * k)
            nt = len(f)
            if nt > tri:
                v, f = fast_simplification.simplify(v.astype(F), f.astype(np.int32), target_reduction=1 - tri / nt)
            n, c = pintar(pool, fn, v.astype(np.float64), esc)
            partes.append((v, n, c, f))
            print(f'{fn}: {nt} -> {len(f)} triángulos, {time.time() - t0:.0f} s', flush=True)
    if '--ver' in sys.argv:
        vistas = [(-0.6, None), (0.75, None), (2.4, None)] if '--vuelta' in sys.argv else [(-0.55, None), (0.35, None)]
        ver(arg('--ver', ''), partes, vistas)
        print(f'vista previa {time.time() - t0:.0f} s')
    if '--sin-glb' not in sys.argv:
        d = arg('--dir', os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public', 'esculturas'))
        os.makedirs(d, exist_ok=True)
        if fn in TEXTURA:
            from PIL import Image

            with Pool(4) as pool:
                partes, ims = texturar(pool, fn, esc, partes, TEXTURA[fn])
            for im, s in zip(ims, ('', '_n')):
                Image.fromarray(np.round(np.clip(im, 0, 1) * 255).astype(np.uint8)).save(os.path.join(d, f'{fn}{s}.jpg'), quality=92, subsampling=0)
            print(f'imágenes {time.time() - t0:.0f} s')
        r = os.path.join(d, fn + '.glb')
        glb(r, partes)
        print(r, os.path.getsize(r) // 1024, 'KB')
