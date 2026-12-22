# Banda sonora de "Why Gangs Are Scared of Mozart" (paso 8 de la skill, opción A: todo sintetizado aquí, sin grabaciones).
# La música ES la historia: el ritmo es de la banda hasta que contratan a Mozart; desde ahí manda la orquesta.
# Obras citadas, todas de dominio público y tocadas con instrumentos sintetizados propios:
#   Mozart: Pequeña serenata nocturna K. 525 (gancho, «MOZART!», altavoces, cifras y remate), Marcha turca K. 331 (la
#   huida), Sonata K. 545 (el salón de Viena) y Sinfonía 40 K. 550 (la noche). Verdi: «La donna è mobile» (Pavarotti).
#   Westminster: las campanadas de cuatro notas («Elm Park, London»).
#   gancho (serenata + ritmo) | la huida (marcha turca que cae en «him!») | Londres (campanas; el ritmo se oye dentro) |
#   la banda (bajo 808 y palmas; se corta en «smashed!») | el despacho (reloj, redoble) y «MOZART!» (la orquesta) |
#   «no weapons» (pizzicato) | altavoces (la serenata suena pequeña, por megafonía) → en la calle se abre a orquesta
#   entera | cifras (tres carreras que suben) | «Wait, how?» (se para el disco) | Viena (clave) y silencio en «yours!» |
#   la fiesta: música de los chicos → cinta → polka de padre | cuarenta estaciones (serenata con ritmo) | Pavarotti
#   (la entrada de la orquesta y el agudo) | la noche (Sinfonía 40 en pizzicato) | el tren | remate: escala que sube y
#   se queda en la dominante para que el bucle caiga en el primer acorde del vídeo.
# Mezcla como banda_carro.py: voz al frente, música 5 dB y efectos 4 dB bajo la voz mientras se habla; -14 LUFS.
# Uso: python banda_mozart.py <carpeta del video> <salida.wav>
import json
import os
import sys

import numpy as np
from scipy import ndimage, signal

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from dsp import (SR, ns, rng, pan, place, fades, dbg, st, lp, hp, bp, peq, colored, make_ir, convolve_st,  # noqa: E402
                 integrated, true_peak, read_wav, write_wav)
import instruments as I  # noqa: E402
import sfx_gen as G  # noqa: E402

DIR = sys.argv[1]
OUT = sys.argv[2]
P = json.load(open(os.path.join(DIR, 'proyecto.json')))
FPS = P['fps']
DUR = P['total'] / FPS
N = ns(DUR)
TOMAS = {t['id']: t for t in P['tomas']}
PAL = json.load(open(os.path.join(DIR, 'palabras.json')))
F = I.m2f
R = rng(1791)
TAU = 2 * np.pi


def r_():
    return rng(int(R.integers(1 << 30)))


def limpia(w):
    return w.lower().strip('.,?!…:"\'')


def dice(w, n=0, fin=False):
    """segundo en que la voz dice la n-ésima (desde 0) aparición exacta de la palabra (como dice() de londres.ts)"""
    k = 0
    for p in PAL:
        if limpia(p['w']) == w:
            if k == n:
                return p['t1'] if fin else p['t0']
            k += 1
    raise KeyError(f'{w} #{n}')


T = {t['id']: t['a'] / FPS for t in P['tomas']}
FIN = {t['id']: t['b'] / FPS for t in P['tomas']}

# ============================================================ música
BPM = 132
Q = 60 / BPM
BAR = 4 * Q

# (tiempo en negras, duración en negras, nota) — violines, a su altura real
SERENATA = [(0, 1, 79), (1.5, .5, 74), (2, 1, 79), (3.5, .5, 74), (4, .5, 79), (4.5, .5, 74), (5, .5, 79), (5.5, .5, 83), (6, 1.2, 86),
            (8, 1, 84), (9.5, .5, 81), (10, 1, 84), (11.5, .5, 81), (12, .5, 84), (12.5, .5, 81), (13, .5, 78), (13.5, .5, 81), (14, 1.2, 74),
            (16, .5, 79), (17, 1.5, 79), (18.5, .5, 83), (19, .5, 81), (19.5, .5, 79), (20, .5, 79), (20.5, .5, 78), (21, 1.5, 78),
            (22.5, .5, 81), (23, .5, 84), (23.5, .5, 78), (24, .5, 81), (24.5, .5, 79), (25, 1.5, 79), (26.5, .5, 83), (27, .5, 81), (27.5, .5, 79),
            (28, .5, 79), (28.5, .5, 78), (29, 1.5, 78), (30.5, .5, 81), (31, .5, 84), (31.5, .5, 78)]
# los tres escalones de los compases 9 y 10 (sol, si, re): uno por cifra
ESCALON = [[(0, .5, 79), (.5, .5, 79), (1, .25, 79), (1.25, .25, 78), (1.5, .25, 76), (1.75, .25, 78), (2, .7, 79)],
           [(0, .5, 83), (.5, .5, 83), (1, .25, 83), (1.25, .25, 81), (1.5, .25, 79), (1.75, .25, 81), (2, .7, 83)],
           [(0, .5, 86), (.5, .5, 86), (1, .25, 86), (1.25, .25, 84), (1.5, .25, 83), (1.75, .25, 84), (2, .7, 86)]]
ARMONIA = [(0, 8, (55, 59, 62), 43), (8, 16, (54, 57, 60), 38), (16, 20, (55, 59, 62), 43), (20, 24, (54, 57, 60), 43),
           (24, 28, (55, 59, 62), 43), (28, 32, (54, 57, 60), 43)]
# marcha turca (en mi menor): el final de la subida, que cae en la nota larga
TURCA = [(0, .25, 72), (.25, .25, 71), (.5, .25, 70), (.75, .25, 71), (1, .25, 78), (1.25, .25, 76), (1.5, .25, 75), (1.75, .25, 76),
         (2, .25, 78), (2.25, .25, 76), (2.5, .25, 75), (2.75, .25, 76), (3, 1, 79)]
# Sinfonía 40 (sol menor)
SINF40 = [(0, .5, 75), (.5, .5, 74), (1, 1, 74), (2, .5, 75), (2.5, .5, 74), (3, 1, 74), (4, .5, 75), (4.5, .5, 74), (5, 1, 74), (6, 1, 82),
          (8, .5, 82), (8.5, .5, 81), (9, 1, 79), (10, .5, 79), (10.5, .5, 77), (11, 1, 75), (12, .5, 75), (12.5, .5, 74), (13, 1, 72), (14, 1, 72)]
# Sonata K. 545 en sol, con su bajo de Alberti
K545 = [(0, 2, 79), (2, 1, 83), (3, 1, 86), (4, 1.5, 78), (5.5, .25, 79), (5.75, .25, 81), (6, 1, 79), (8, 2, 88), (10, 1, 86), (11, 1, 91), (12, 1, 86), (13, 1, 84), (14, 1, 83)]
ALBERTI = [(55, 62, 59, 62), (55, 62, 59, 62), (57, 62, 60, 62), (55, 62, 59, 62), (55, 64, 60, 64), (55, 62, 59, 62), (54, 62, 57, 62), (55, 62, 59, 62)]
# La donna è mobile (en sol): entrada de la orquesta, en corcheas de 3/8
DONNA = [(0, 1, 71), (1, 1, 71), (2, 1, 71), (3, 1.5, 74), (4.5, .5, 72), (5, 1, 69), (6, 1, 69), (7, 1, 69), (8, 1, 69), (9, 1.5, 72), (10.5, .5, 71), (11, 1, 67)]


class Pista:
    def __init__(self):
        self.capas = {}

    def capa(self, nombre):
        if nombre not in self.capas:
            self.capas[nombre] = np.zeros((2, N))
        return self.capas[nombre]

    def add(self, nombre, x, t, p=0.0, g=1.0):
        if t >= DUR or t < -0.02:
            return
        place(self.capa(nombre), pan(x, p) if np.ndim(x) == 1 else x, t, g)


M = Pista()


# ------------------------------------------------------------ instrumentos
def arco(m, d, v=0.6, voces=5, golpe=True, ancho=0.6, vib=9.0):
    """sección de cuerda frotada: varias sierras desafinadas con vibrato, golpe de arco, roce de la cerda y la caja del
    violín (resonancias de 290, 460 y 2900 Hz)"""
    f = F(m)
    r = r_()
    cola = 0.1
    n = ns(d + cola)
    t = np.arange(n) / SR
    att = 0.012 if golpe else 0.055
    env = np.clip(t / att, 0, 1) ** 0.8
    if golpe:
        env *= 0.58 + 0.42 * np.exp(-t / 0.1)
    env *= np.where(t > d, np.clip((d + cola - t) / cola, 0, 1) ** 1.6, 1)
    K = int(max(3, min(30, 11000 / f)))
    out = np.zeros((2, n))
    corte = 5200 + 3800 * v
    for j in range(voces):
        cents = r.normal(0, 5.5) + vib * np.sin(TAU * r.uniform(5.1, 6.2) * t + r.uniform(0, 6)) * np.clip((t - 0.1) / 0.2, 0, 1)
        ph = TAU * np.cumsum(f * 2 ** (cents / 1200)) / SR + r.uniform(0, TAU)
        y = np.zeros(n)
        for k in range(1, K + 1):
            y += np.sin(k * ph) / k * np.exp(-(k * f / corte) ** 1.3)
        lag = ns(r.uniform(0, 0.011))
        y = np.concatenate([np.zeros(lag), (y * env)[:n - lag]])
        out += pan(y, ancho * (2 * j / max(1, voces - 1) - 1) if voces > 1 else 0.0)
    out /= np.sqrt(voces)
    roce = bp(r.standard_normal(n), 2200, 7500, 1) * (0.035 * env + 0.12 * np.exp(-t / 0.012) * golpe)
    out += st(roce)
    for fr, g, q in ((290, 3, 1.2), (460, 2.5, 1.2), (1150, -2.5, 1.0), (2900, 4.5, 0.9)):
        out = np.stack([peq(out[c], fr, g, q) for c in range(2)])
    return fades(out * v, 0.0008, 0.02) if out.ndim == 1 else out * v


def clave(m, v=0.5, d=0.5):
    """clavecín: dos cuerdas pulsadas muy brillantes (ocho y cuatro pies) y el clic del plectro"""
    r = r_()
    y = I.pluck(F(m), v, r, dur=d, bright=1.0, pos=0.06)
    y2 = I.pluck(F(m + 12), v * 0.45, r, dur=d, bright=1.0, pos=0.08)
    y = y + y2
    y += hp(r.standard_normal(len(y)), 3500) * np.exp(-np.arange(len(y)) / SR / 0.0015) * 0.25 * v
    return hp(y, 160)


def cuerda(t, m, d, v=0.6, octavas=(0, -12), capa='violin', golpe=True):
    for o in octavas:
        M.add(capa if o == 0 else 'viola', arco(m + o, d, v * (1.0 if o == 0 else 0.75), voces=5 if o == 0 else 4, golpe=golpe), t)


def bajoarco(t, m, d, v=0.6):
    M.add('chelo', arco(m, d, v, voces=3, ancho=0.25, vib=5), t)


def bombo(t, v=0.8):
    n = ns(0.32)
    tt_ = np.arange(n) / SR
    f = 48 + 95 * np.exp(-tt_ / 0.028)
    y = np.sin(TAU * np.cumsum(f) / SR) * np.exp(-tt_ / 0.12)
    y += bp(r_().standard_normal(n), 1500, 6000, 1) * np.exp(-tt_ / 0.004) * 0.25
    M.add('bombo', fades(y * v, 0.0005, 0.05), t)


def palmas(t, v=0.6):
    n = ns(0.22)
    tt_ = np.arange(n) / SR
    y = np.zeros(n)
    for d in (0.0, 0.011, 0.022):
        k = ns(d)
        y[k:] += bp(r_().standard_normal(n - k), 900, 4200, 1) * np.exp(-tt_[:n - k] / (0.012 if d < 0.02 else 0.07))
    M.add('palmas', fades(y * v, 0.0005, 0.04), t, 0.1)


def charles(t, v=0.3, abierto=False):
    n = ns(0.2 if abierto else 0.06)
    y = hp(r_().standard_normal(n), 7000) * np.exp(-np.arange(n) / SR / (0.07 if abierto else 0.018))
    M.add('charles', fades(y * v, 0.0005, 0.01), t, -0.25)


def ochocientos(t, m, d, v=0.8, desliza=0):
    """bajo 808: seno que cae al empezar, saturado para que se oiga en el móvil"""
    n = ns(d + 0.06)
    tt_ = np.arange(n) / SR
    f = F(m) * (1 + 1.6 * np.exp(-tt_ / 0.018)) * 2 ** (desliza / 12 * np.clip((tt_ - d * 0.5) / (d * 0.4), 0, 1))
    y = np.sin(TAU * np.cumsum(f) / SR) * np.exp(-tt_ / (0.55 * d + 0.25))
    y = np.tanh(2.6 * y) * 0.75 + 0.2 * np.tanh(6 * y)
    M.add('ocho', fades(lp(y, 2400) * v, 0.001, 0.05), t)


def timbal(t, m, v=0.8, d=1.0):
    M.add('tim', I.timpani(F(m), v, r_(), dur=d), t)


def plato(t, v=0.4, d=1.2):
    M.add('plato', I.cymbal(v, r_(), dur=d), t, 0.1)


def golpe(t, vel=0.85, notas=(43, 55, 59, 62, 67, 71, 74), d=0.4):
    """acorde de toda la orquesta"""
    for i, m in enumerate(notas):
        M.add('violin' if m >= 66 else 'viola' if m >= 55 else 'chelo', arco(m, d, vel * 0.55, voces=4), t + i * 0.002)
    for i, m in enumerate([m for m in notas if 50 <= m <= 70]):
        M.add('trompa', I.brass(F(m), d, (vel - 0.1) * 0.7, r_(), 'horn'), t, -0.25 + 0.2 * i)
    timbal(t, notas[0], vel)
    plato(t + 0.004, 0.4 * vel)
    bombo(t, vel)


def ritmo(t0, t1, vel=1.0, q=Q, capas=('bombo', 'palmas', 'charles')):
    """el pulso moderno debajo de la orquesta"""
    i = 0
    while t0 + i * q / 2 < t1 - 0.03:
        te = t0 + i * q / 2
        k = i % 8
        if 'bombo' in capas and k in (0, 3, 4):
            bombo(te, (0.85 if k != 3 else 0.5) * vel)
        if 'palmas' in capas and k in (2, 6):
            palmas(te, 0.6 * vel)
        if 'charles' in capas:
            charles(te, (0.18 if k % 2 == 0 else 0.32) * vel, abierto=k == 7)
        i += 1


def serenata(t0, b0, b1, t1=None, v=0.7, q=Q, sube=0, con=('violin', 'bajo', 'clave', 'acordes'), capa='violin'):
    """la Pequeña serenata del tiempo b0 al b1 (en negras), empezando en t0; se corta en t1"""
    t1 = t1 if t1 is not None else t0 + (b1 - b0) * q
    for b, d, m in SERENATA:
        if b < b0 - 1e-6 or b >= b1 - 1e-6:
            continue
        t = t0 + (b - b0) * q
        if t >= t1 - 0.03:
            continue
        dd = min(d * q * 0.86, t1 - t)
        if 'violin' in con:
            cuerda(t, m + sube, dd, v, capa=capa)
        if 'clave' in con:
            M.add('clave', clave(m + sube, 0.5 * v, 0.45), t, 0.25)
            M.add('clave', clave(m + sube - 12, 0.4 * v, 0.45), t, -0.2)
        if 'bajo' in con and b < 16:
            bajoarco(t, m + sube - 24, dd, 0.8 * v)
    for a, b, ac, bj in ARMONIA:
        for k in range(int(b - a) * 2):
            bb = a + k / 2
            if bb < b0 - 1e-6 or bb >= b1 - 1e-6:
                continue
            t = t0 + (bb - b0) * q
            if t >= t1 - 0.03:
                continue
            if a >= 16 and 'bajo' in con:
                bajoarco(t, bj + sube, q * 0.36, 0.62 * v)
            if 'acordes' in con and (k % 4 == 0 if a < 16 else True):
                for m in ac:
                    M.add('viola', arco(m + sube, q * (0.8 if a < 16 else 0.3), 0.34 * v, voces=2), t)


def pizz(t, m, v=0.6, p=-0.12, d=0.36):
    M.add('pizz', I.pluck(F(m), v, r_(), dur=d, bright=0.38), t, p)


def pizzicato(notas, t0, t1, q=Q, v=0.6, sube=0, bajo=None):
    for b, d, m in notas:
        t = t0 + b * q
        if t < t1 - 0.03:
            pizz(t, m + sube - 12, v)
            pizz(t, m + sube, v * 0.5, 0.2)
    if bajo:
        k = 0
        while t0 + k * q < t1 - 0.03:
            pizz(t0 + k * q, bajo[k % len(bajo)], v * 0.95, 0.05, 0.4)
            k += 1


def altavoz(notas, t0, t1, q=Q, v=0.5, sube=0):
    """la misma melodía, con arco y por el altavoz que se ve en la toma (capa «megafonia»)"""
    for b, d, m in notas:
        t = t0 + b * q
        if t < t1 - 0.05:
            cuerda(t, m + sube, min(d * q * 0.8, t1 - t - 0.02), v, octavas=(0,), capa='megafonia')


def redoble(t0, t1, v0, v1):
    for t, v in I.snare_roll(t0, t1, v0, v1, r_(), rate=26):
        M.add('caja', I.snare(v, r_(), dur=0.18, buzz=True), t, 0.12)


def tremolo(t0, t1, notas, v0=0.2, v1=0.6):
    """cuerdas que tiemblan y crecen"""
    t = t0
    paso = 0.062
    while t < t1:
        u = (t - t0) / max(1e-6, t1 - t0)
        for m in notas:
            M.add('viola' if m < 66 else 'violin', arco(m, paso * 0.9, v0 + (v1 - v0) * u ** 1.4, voces=2, vib=0), t)
        t += paso


def corrida(t0, t1, desde, hasta, v=0.5, escala=(0, 2, 4, 5, 7, 9, 11), tono=7):
    """escala que sube corriendo (clavecín y violines) y llega justo a t1"""
    ns_ = [m for m in range(desde, hasta + 1) if (m - tono) % 12 in escala]
    paso = (t1 - t0) / len(ns_)
    for k, m in enumerate(ns_):
        M.add('clave', clave(m, v * (0.6 + 0.4 * k / len(ns_)), 0.3), t0 + k * paso, 0.2)
        M.add('violin', arco(m, paso * 0.9, v * (0.5 + 0.5 * k / len(ns_)), voces=3), t0 + k * paso)


def subida(t0, t1, v=0.4):
    n = ns(t1 - t0)
    u = np.arange(n) / n
    r = r_()
    y = bp(r.standard_normal(n), 900, 7000, 1) * u ** 2.2
    f = 220 * 2 ** (2 * u)
    y = y * 0.5 + 0.35 * np.sin(TAU * np.cumsum(f) / SR) * u ** 2
    M.add('subida', fades(y * v, 0.01, 0.01), t0)


def frena(t, v=0.5):
    """el disco que se para: nota que cae en picado"""
    n = ns(0.42)
    u = np.arange(n) / n
    f = 420 * (1 - u) ** 1.6 + 30
    y = np.sign(np.sin(TAU * np.cumsum(f) / SR)) * 0.3 + np.sin(TAU * np.cumsum(f * 1.5) / SR) * 0.4
    y += bp(r_().standard_normal(n), 500, 3000, 1) * 0.3 * (1 - u)
    M.add('frena', fades(lp(y, 2600) * (1 - u) ** 0.5 * v, 0.003, 0.05), t)


def campana(t, m, v=0.6):
    """campana de torre: parciales desafinados con cola larga"""
    n = ns(2.2)
    tt_ = np.arange(n) / SR
    f = F(m)
    y = np.zeros(n)
    for k, a, tau in ((0.5, 0.45, 1.6), (1, 1, 1.1), (1.19, 0.55, 0.8), (1.5, 0.35, 0.6), (2.0, 0.5, 0.7), (2.52, 0.22, 0.4), (3.01, 0.2, 0.35), (4.1, 0.14, 0.2)):
        y += a * np.sin(TAU * f * k * tt_ + k) * np.exp(-tt_ / tau)
    y += hp(r_().standard_normal(n), 2500) * np.exp(-tt_ / 0.003) * 0.25
    M.add('campana', fades(y * v, 0.0008, 0.3), t, -0.15)


def fantasma(t, v=0.5, m=74):
    """Mozart aparece: arpegio de clavecín que sube y un «uuu» de coro con vibrato"""
    for k, iv in enumerate((0, 5, 9, 12, 17, 21)):
        M.add('clave', clave(m - 12 + iv, v * 0.8, 0.5), t + k * 0.03, 0.35 - 0.12 * k)
    n = ns(0.8)
    tt_ = np.arange(n) / SR
    for j, iv in enumerate((0, 5, 9)):
        f0 = F(m - 7 + iv) * 2 ** ((40 * np.sin(TAU * 5.3 * tt_ + j) - 180 * np.exp(-tt_ / 0.12)) / 1200)
        amp = np.clip(tt_ / 0.12, 0, 1) * np.clip((0.8 - tt_) / 0.4, 0, 1)
        y = G.vox(f0, G.vowel_track(n, [(0, 'u'), (0.8, 'o')]), amp, r_(), 1.1, tilt=1.3, breath=0.25, fmax=4200, jitter=0.004)
        M.add('coro', y * 0.12 * v, t, -0.4 + 0.4 * j)


def tenor(t0, notas, v=0.8):
    """tenor de ópera: voz con vibrato ancho, portamento y el brillo de los cantantes (2,9 kHz)
    notas = [(t relativo, duración, nota, vocal)]"""
    d = notas[-1][0] + notas[-1][1]
    n = ns(d + 0.12)
    tt_ = np.arange(n) / SR
    lf = np.zeros(n)
    amp = np.zeros(n)
    vib = np.zeros(n)
    for a, dd, m, _ in notas:
        i, j = ns(a), min(n, ns(a + dd))
        lf[i:] = m
        amp[i:j] = np.clip((tt_[i:j] - a) / 0.035, 0.35, 1) * np.clip((a + dd - tt_[i:j]) / 0.05, 0.3, 1)
        vib[i:j] = np.clip((tt_[i:j] - a - 0.09) / 0.12, 0, 1)
    amp = ndimage.uniform_filter1d(amp, ns(0.02))
    al = np.exp(-1 / (0.022 * SR))
    lf = signal.lfilter([1 - al], [1, -al], lf - lf[0]) + lf[0]
    fase = np.sin(TAU * 5.9 * tt_)
    f0 = F(lf) * 2 ** (75 * vib * fase / 1200)
    forms = G.vowel_track(n, [(max(0.0, a - 0.02), vo) for a, dd, m, vo in notas] + [(d, notas[-1][3])])
    y = G.vox(f0, forms, amp * (1 + 0.12 * vib * fase), r_(), 1.02, tilt=0.72, breath=0.03, fmax=9000, jitter=0.003)
    y = peq(peq(y, 2900, 9, 1.4), 650, 2, 0.8)
    M.add('tenor', fades(y * 0.3 * v, 0.004, 0.04), t0, 0.05)


def rapeo(t0, t1, vel=1.0, q=Q):
    """la base de la banda: 808 a medio tiempo, palmas en el tres, charles con redobles y un silbido de barrio"""
    ochos = [(0, 1.4, 31, 0), (1.5, .8, 31, 0), (2.5, .5, 34, 0), (3, 1, 36, -2), (4, 1.4, 31, 0), (5.5, .5, 29, 0), (6, .9, 30, 0), (7, .9, 31, 3)]
    riff = [(0, .4, 67), (.75, .4, 70), (1.5, .3, 72), (2, .3, 73), (2.5, .8, 72), (4, .4, 67), (4.75, .4, 70), (5.5, .3, 67), (6, .8, 65)]
    b0 = 0
    while t0 + b0 * q < t1 - 0.03:
        for b, d, m, s in ochos:
            t = t0 + (b0 + b) * q
            if t < t1 - 0.05:
                ochocientos(t, m + 12, min(d * q, t1 - t - 0.02), 0.85 * vel, s)
                bombo(t, 0.7 * vel)
        for b, d, m in riff:
            t = t0 + (b0 + b) * q
            if t < t1 - 0.05:
                M.add('trombon', I.brass(F(m - 12), min(d * q * 0.8, t1 - t), 0.5 * vel, r_(), 'stab', fall=-1), t, 0.2)
        for b in (2, 6):
            t = t0 + (b0 + b) * q
            if t < t1 - 0.05:
                palmas(t, 0.95 * vel)
        for k in range(32):
            b = k / 4
            t = t0 + (b0 + b) * q
            if t < t1 - 0.03 and (k % 2 == 0 or k in (13, 29, 30, 31)):
                charles(t, (0.34 if k % 4 == 0 else 0.24) * vel, abierto=k == 22)
        b0 += 8


def fiesta(t0, t1, vel=1.0):
    """la música de los chicos: bombo a negras, bajo a contratiempo y sinte de feria"""
    q = 60 / 128
    acordes = [(57, 60, 64), (53, 57, 60), (60, 64, 67), (55, 59, 62)]
    k = 0
    while t0 + k * q < t1 - 0.03:
        t = t0 + k * q
        bombo(t, 0.9 * vel)
        charles(t + q / 2, 0.45 * vel, abierto=True)
        if k % 2:
            palmas(t, 0.7 * vel)
        ac = acordes[(k // 2) % 4]
        ochocientos(t + q / 2, ac[0] - 12, q * 0.4, 0.55 * vel)
        for i, s in enumerate((0, 1, 2, 1)):
            te = t + i * q / 4
            if te < t1 - 0.03:
                n = ns(0.13)
                tt_ = np.arange(n) / SR
                f = F(ac[s] + 12)
                y = sum(np.sin(TAU * f * h * 1.003 ** (h % 2) * tt_) / h for h in range(1, 9)) * np.exp(-tt_ / 0.05)
                M.add('sinte', fades(y * 0.4 * vel, 0.001, 0.02), te, 0.35 * (-1) ** i)
        k += 1


def polka(t0, t1, vel=1.0):
    """la música de papá: polka de acordeón y tuba, muy contenta y muy pasada de moda"""
    q = 60 / 140
    bajo = [48, 43, 48, 43, 43, 50, 43, 38]
    ac = [(64, 67, 72)] * 4 + [(62, 65, 71)] * 4
    mel = [(0, .5, 79), (.5, .5, 76), (1, .5, 79), (1.5, .5, 84), (2, .75, 83), (2.75, .25, 81), (3, 1, 79),
           (4, .5, 77), (4.5, .5, 74), (5, .5, 77), (5.5, .5, 83), (6, .75, 81), (6.75, .25, 79), (7, 1, 77)]

    def fuelle(m, d, v):
        n = ns(d + 0.05)
        tt_ = np.arange(n) / SR
        env = np.clip(tt_ / 0.02, 0, 1) * np.clip((d + 0.05 - tt_) / 0.05, 0, 1)
        y = np.zeros(n)
        for det in (-9, 0, 11):
            ph = TAU * F(m) * 2 ** (det / 1200) * tt_
            for h in range(1, 14):
                y += np.sin(h * ph + h) / h ** 0.85 * (1.0 if h % 2 else 0.6)
        return peq(y, 1500, 4, 1.0) * env * v * 0.28
    b0 = 0
    while t0 + b0 * q < t1 - 0.03:
        for k in range(8):
            t = t0 + (b0 + k) * q
            if t < t1 - 0.05:
                M.add('tuba', I.brass(F(bajo[k] - 12), q * 0.45, 0.8 * vel, r_(), 'tuba'), t, 0.0)
                bombo(t, 0.45 * vel)
            if t + q / 2 < t1 - 0.05:
                for m in ac[k]:
                    M.add('acordeon', fuelle(m, q * 0.28, 0.5 * vel), t + q / 2, -0.25)
                M.add('caja', I.snare(0.35 * vel, r_(), dur=0.14), t + q / 2, 0.15)
        for b, d, m in mel:
            t = t0 + (b0 + b) * q
            if t < t1 - 0.05:
                M.add('acordeon', fuelle(m, min(d * q * 0.85, t1 - t), 0.95 * vel), t, 0.2)
        b0 += 8


# ------------------------------------------------------------ la partitura, atada a las palabras
W_HIM = dice('him')
W_SMASH = dice('smashed')
W_MOZ = dice('mozart', 0)
W_FMOZ = dice('mozart', 0, True)
W_OUT = dice('out')
W_WAIT, W_HOW = dice('wait'), dice('how')
W_YOURS = dice('yours')
W_HIS = dice('his')
W_HOME = dice('home')
W_PAV, W_FPAV = dice('pavarotti'), dice('pavarotti', 0, True)
W_NEXT = dice('next')
W_WORKS, W_THERE = dice('works'), dice('there', 0)
BAJAN = [dice('down', k) for k in range(3)]
REMATE = [dice('third'), dice('quarter'), dice('more')]

# gancho: la serenata entera con ritmo desde el primer cuadro
timbal(0.0, 43, 0.8)
plato(0.004, 0.35)
ritmo(0.0, T['t2'] - 0.02, 0.95)
serenata(0.0, 0, 8, T['t2'] - 0.01, 0.8)
# la huida: marcha turca que corre y cae justo en «him!»
q_t = (W_HIM - T['t2'] - 0.02) / 3
for b, d, m in TURCA:
    t = T['t2'] + 0.02 + b * q_t
    cuerda(t, m, max(0.07, d * q_t * 0.85), 0.62 + 0.06 * b)
    M.add('flautin', I.fife(F(m + 12), max(0.06, d * q_t * 0.8), 0.35, r_()), t, 0.25)
    M.add('clave', clave(m, 0.35, 0.3), t, -0.25)
for k in range(12):
    t = T['t2'] + 0.02 + k * q_t / 4
    M.add('caja', I.snare(0.25 + 0.03 * k, r_(), dur=0.12), t, 0.1)
    if k % 4 == 0:
        bombo(t, 0.85)
        bajoarco(t, 40 if k < 8 else 47, q_t * 0.4, 0.6)
subida(T['t2'] + 0.1, W_HIM - 0.02, 0.4)
golpe(W_HIM - 0.02, 0.85, (40, 52, 55, 59, 64, 67, 71))
# Londres: las cuatro campanadas; el ritmo de la banda se oye de lejos, dentro de la estación
for k, m in enumerate((71, 69, 67, 62)):
    campana(T['t3'] + 0.02 + k * 0.27, m, 0.62)
rapeo(T['t4'], W_SMASH - 0.62, 1.0)
redoble(W_SMASH - 0.62, W_SMASH - 0.04, 0.15, 0.7)
subida(W_SMASH - 0.62, W_SMASH - 0.03, 0.45)
# el despacho: reloj, trémolo y redoble; «MOZART!» con toda la orquesta y el arranque de la serenata
W_SO = T['t8']
tremolo(W_SO + 0.1, W_MOZ - 0.04, (50, 57, 60, 66), 0.12, 0.5)
redoble(dice('hires') - 0.05, W_MOZ - 0.05, 0.08, 0.55)
corrida(W_MOZ - 0.33, W_MOZ - 0.01, 62, 78, 0.42)
golpe(W_MOZ - 0.01, 0.95, (43, 55, 59, 62, 67, 71, 74, 79), 0.32)
fantasma(W_MOZ + 0.02, 0.5, 79)
q_m = Q * 0.62
for b, d, m in SERENATA[1:9]:
    t = W_MOZ - 0.01 + b * q_m
    if t < T['t9'] - 0.03:
        cuerda(t, m, d * q_m * 0.8, 0.7)
        M.add('clave', clave(m, 0.4, 0.4), t, 0.2)
# «No weapons, no dogs»: pizzicato que se para en cada «no»
W_WEAP, W_DOGS = dice('weapons'), dice('dogs')
for t0, t1, ns_ in ((T['t9'] + 0.02, W_WEAP + 0.22, (67, 62, 67, 62, 67, 71)), (dice('no', 1), W_DOGS + 0.2, (72, 69, 72, 69, 66, 69))):
    paso = (t1 - t0) / len(ns_)
    for k, m in enumerate(ns_):
        pizz(t0 + k * paso, m, 0.75)
        pizz(t0 + k * paso, m - 12, 0.6, 0.1)
pizz(W_DOGS + 0.24, 62, 0.8)
pizz(W_DOGS + 0.24, 50, 0.7)
# los altavoces: la serenata suena pequeña (capa «megafonia») y en la calle se abre a orquesta entera con ritmo
t_v = T['t10'] + 0.02
serenata(t_v, 0, 8, T['t11'], 0.85, con=('violin',), capa='megafonia')
serenata(T['t11'], 8, 16, T['t12'] - 0.02, 0.85)
ritmo(T['t11'], T['t12'] - 0.03, 0.95)
golpe(W_OUT, 0.7, (38, 50, 54, 57, 62, 66, 69), 0.3)
# las cifras: tres carreras, cada una un escalón más alta; la nota larga cae en THIRD, QUARTER y MORE
ACORDES = [(43, 55, 59, 62, 67, 71, 79), (47, 54, 59, 62, 66, 71, 83), (50, 54, 57, 62, 66, 69, 86)]
for k, tid in enumerate(('t12', 't13', 't14')):
    fin = REMATE[k] - 0.02
    ini = max(T[tid] + 0.02, fin - 2 * Q)
    q_c = (fin - ini) / 2
    for b, d, m in ESCALON[k]:
        if b < 2:
            cuerda(ini + b * q_c, m, d * q_c * 0.85, 0.62)
            M.add('clave', clave(m, 0.36, 0.3), ini + b * q_c, 0.2)
    for j in range(4):
        bajoarco(ini + j * q_c / 2, ACORDES[k][0], q_c * 0.35, 0.55)
        bombo(ini + j * q_c / 2, 0.45 + 0.1 * (j % 2))
    golpe(fin, 0.8 + 0.06 * k, ACORDES[k], 0.42)
    M.add('glock', I.glock(F(ACORDES[k][-1]), 0.6, r_(), dur=1.2), fin, 0.25)
    if k < 2:
        ritmo(fin + Q / 2, FIN[tid] - 0.03, 0.7, capas=('charles', 'palmas'))
# «Wait, how?»: el disco se para; luego, un pizzicato curioso
frena(W_WAIT - 0.1, 0.6)
pizz(W_HOW + 0.14, 64, 0.8, d=0.5)
pizz(W_HOW + 0.32, 63, 0.8, d=0.5)
W_THE = dice('music', 0) - 0.12
BANCO = [(0, .5, 67), (.5, .5, 71), (1, .5, 74), (1.5, .5, 73), (2, 1, 74), (3, .5, 71), (3.5, .5, 68), (4, .5, 69), (4.5, .5, 66), (5, 1, 62)]
pizzicato(BANCO, W_THE, T['t16'] - 0.04, v=0.62, bajo=(43, 50, 43, 50))
altavoz(BANCO, W_THE, T['t16'] - 0.04, v=0.5, sube=12)  # el altavoz que tienen encima del banco
# el salón de Viena: la sonata en clavecín con cuerda suave; todo se calla en «yours!»
t_vi = T['t16'] + 0.02
qv = Q * 0.92
for b, d, m in K545:
    t = t_vi + b * qv
    if t < W_YOURS - 0.06:
        M.add('clave', clave(m, 0.62, 0.7), t, 0.12)
        M.add('violin', arco(m, min(d * qv * 0.92, W_YOURS - t - 0.03), 0.42, voces=4, golpe=False), t)
for k in range(64):
    t = t_vi + k * qv / 2
    if t < W_YOURS - 0.06:
        M.add('clave', clave(ALBERTI[(k // 4) % 8][k % 4], 0.42, 0.45), t, -0.22)
        if k % 4 == 0:
            bajoarco(t, ALBERTI[(k // 4) % 8][0] - 12, qv * 1.6, 0.4)
golpe(W_YOURS - 0.02, 0.8, (39, 51, 54, 57, 60, 66, 69), 0.3)
# la fiesta: la música de los chicos; en «HIS» entra la cinta de papá; en «HOME!» se corta
fiesta(T['t17'] + 0.01, W_HIS - 0.16, 0.95)
frena(W_HIS - 0.17, 0.5)
polka(W_HIS + 0.06, W_HOME - 0.03, 0.95)
# cuarenta estaciones: serenata con ritmo, un tono más arriba
golpe(T['t19'] + 0.01, 0.7, (45, 57, 61, 64, 69, 73, 76), 0.25)
serenata(T['t19'] + 0.01, 0, 8, T['t20'] - 0.05, 0.85, q=Q * 0.92, sube=2)
ritmo(T['t19'] + 0.01, T['t20'] - 0.05, 1.0, q=Q * 0.92)
# Pavarotti: la orquesta entra con su aria (chum-pa-pá); el agudo del tenor justo detrás del nombre
t_d = T['t20'] + 0.04
q_d = min(0.2, (W_PAV - 0.06 - t_d) / 9)
for b, d, m in DONNA:
    t = t_d + b * q_d
    if t < W_PAV - 0.06:
        cuerda(t, m, d * q_d * 0.75, 0.55, octavas=(0, 12))
        M.add('trompeta', I.brass(F(m), d * q_d * 0.7, 0.34, r_(), 'stab'), t, 0.2)
for k in range(12):
    t = t_d + k * q_d
    if t < W_PAV - 0.06:
        if k % 3 == 0:
            bajoarco(t, 43 if (k // 3) % 4 in (0, 3) else 38, q_d * 0.8, 0.65)
            M.add('tuba', I.brass(F(31 if (k // 3) % 4 in (0, 3) else 38), q_d * 0.7, 0.55, r_(), 'tuba'), t)
            bombo(t, 0.55)
        else:
            for m in ((59, 62, 67) if (k // 3) % 4 in (0, 3) else (57, 60, 66)):
                pizz(t, m, 0.5)
            M.add('caja', I.snare(0.2, r_(), dur=0.1), t, 0.15)
golpe(W_PAV - 0.01, 0.8, (43, 55, 59, 62, 67, 71, 74), 0.35)
t_ag = W_FPAV - 0.02
d_ag = T['t21'] - t_ag + 0.05
if d_ag > 0.35:
    # «…mo-bi-LEEE!»: sube al si agudo y lo sostiene hasta que cambia la toma
    tenor(t_ag, [(0.0, 0.13, 66, 'o'), (0.13, 0.11, 67, 'i'), (0.24, d_ag - 0.24, 71, 'a')], 1.0)
    for m in (47, 59, 62, 67, 71, 79):
        M.add('viola' if m < 66 else 'violin', arco(m, d_ag - 0.05, 0.5, voces=4), t_ag + 0.24)
    timbal(t_ag + 0.24, 43, 0.6)
else:
    tenor(W_PAV + 0.05, [(0.0, 0.16, 66, 'o'), (0.16, max(0.3, T['t21'] - W_PAV - 0.2), 71, 'a')], 0.8)
# la noche: Sinfonía 40 en pizzicato, a escondidas
pizzicato(SINF40, T['t21'] + 0.05, T['t22'] - 0.05, q=Q * 0.95, v=0.68, bajo=(43, 50, 43, 50, 43, 50, 43, 50, 41, 48, 39, 46))
altavoz(SINF40, T['t21'] + 0.05, T['t22'] - 0.05, q=Q * 0.95, v=0.45)  # Mozart, de guardia en la puerta
k = 0
while T['t21'] + 0.05 + k * Q * 0.95 / 2 < T['t22'] - 0.1:
    M.add('escobillas', I.brush(0.3 if k % 2 else 0.16, r_()), T['t21'] + 0.05 + k * Q * 0.95 / 2, 0.25)
    k += 1
# el tren: el ritmo de la banda vuelve, seguro de sí mismo, hasta «station…»
W_STA = dice('station', 2)
rapeo(T['t22'] + 0.02, W_STA - 0.02, 0.85)
frena(W_STA - 0.02, 0.35)
tremolo(T['t23'] - 0.35, W_WORKS - 0.02, (50, 57, 62), 0.1, 0.45)
# remate: Mozart otra vez; la escala sube y se para en la dominante: el bucle cae en el primer acorde del vídeo
fantasma(dice('who') - 0.05, 0.55, 74)
golpe(W_WORKS - 0.01, 0.75, (38, 50, 54, 57, 62, 66, 69), 0.3)
corrida(W_THERE + 0.02, DUR - 0.005, 62, 86, 0.6)
redoble(W_THERE, DUR - 0.01, 0.2, 0.7)


def mezcla_musica():
    sala = make_ir(1.5, 7, hf=0.55)
    envio = {'violin': 0.3, 'viola': 0.28, 'chelo': 0.16, 'clave': 0.26, 'megafonia': 0.0, 'trompa': 0.35, 'trompeta': 0.3, 'tim': 0.2, 'plato': 0.15,
             'pizz': 0.22, 'coro': 0.5, 'campana': 0.45, 'flautin': 0.35, 'glock': 0.45, 'tenor': 0.42, 'caja': 0.15, 'palmas': 0.16, 'trombon': 0.2,
             'tuba': 0.12, 'acordeon': 0.12, 'sinte': 0.18, 'escobillas': 0.15}
    nivel = {'violin': 0.5, 'viola': 0.42, 'chelo': 0.5, 'clave': 0.5, 'trompa': 0.34, 'trompeta': 0.34, 'tim': 0.5, 'plato': 0.42, 'pizz': 0.72,
             'coro': 0.6, 'campana': 0.42, 'flautin': 0.36, 'glock': 0.42, 'tenor': 0.95, 'caja': 0.36, 'palmas': 0.46, 'trombon': 0.36, 'tuba': 0.42,
             'acordeon': 0.36, 'sinte': 0.4, 'escobillas': 0.4, 'bombo': 0.62, 'charles': 0.32, 'ocho': 0.5, 'subida': 0.4, 'frena': 0.4}
    seco = np.zeros((2, N))
    hum = np.zeros((2, N))
    for k, x in M.capas.items():
        if k == 'megafonia':
            continue
        seco += x * nivel[k]
        hum += x * nivel[k] * envio.get(k, 0.05)
    out = seco + convolve_st(hum, sala)[:, :N] * 0.55
    # megafonía: la misma cuerda por un altavoz pequeño (banda estrecha, algo saturada) y el eco del vestíbulo
    if 'megafonia' in M.capas:
        y = bp(M.capa('megafonia').mean(0), 420, 3600, 2)
        y = np.tanh(y / (np.percentile(np.abs(y[y != 0]), 99) + 1e-9) * 1.6) * 0.32
        eco = make_ir(1.9, 21, hf=0.9, early=[(0.031, 0.6, -0.7), (0.047, 0.55, 0.7), (0.083, 0.4, 0.0)])
        out += st(y) * 0.8 + convolve_st(y, eco)[:, :N] * 0.3
    # silencios de los chistes: «Wait, how?», la sala entera callada tras «yours!» y el corte de «HOME!»
    for t_a, t_b in ((W_WAIT + 0.33, W_HOW + 0.1), (W_YOURS + 0.42, T['t17'] - 0.01), (W_HOME + 0.06, T['t19'] - 0.01)):
        a, b = ns(t_a), ns(t_b)
        if b <= a:
            continue
        c = ns(0.05)
        out[:, a - c:a] *= np.linspace(1, 0, c)[None, :]
        out[:, a:b] = 0.0
    # pegamento de mezcla: saturación suave (la orquesta queda compacta debajo de la voz)
    pk = np.percentile(np.abs(out), 99.7) + 1e-9
    out = np.tanh(out / pk * 0.9) * pk
    # brillo para el altavoz del móvil
    return out + hp(out, 2400) * 0.8


# ============================================================ efectos
S = np.zeros((2, N))
ECO = np.zeros((2, N))
AMB = np.zeros((2, N))
SUBSUELO = ('tubo', 'vestibulo', 'escalera')
EN_ECO = [(t['a'] / FPS, t['b'] / FPS) for t in P['tomas'] if t['lugar'] in SUBSUELO or t['lugar'] == 'viena']


def sfx(x, t, p=0.0, g=1.0):
    if -0.05 <= t < DUR:
        y = pan(x, p) if np.ndim(x) == 1 else x
        place(S, y, t, g)
        if any(a - 0.05 <= t < b for a, b in EN_ECO):
            place(ECO, y, t, g)


def impacto(t, g=1.0):
    r = r_()
    n = ns(0.9)
    tt_ = np.arange(n) / SR
    thump = lp(r.standard_normal(n), 180, 2) * np.exp(-tt_ / 0.09) * 1.4
    boom = np.sin(TAU * 52 * tt_ * (1 - 0.15 * tt_)) * np.exp(-tt_ / 0.25)
    crack = bp(r.standard_normal(n), 800, 5000, 1) * np.exp(-tt_ / 0.012) * 0.5
    sfx(fades(thump + boom + crack, 0.0005, 0.1), t - 0.01, 0.0, g)


def whoosh(t_pico, g=1.0, lento=False, p=0.0):
    d = 0.9 if lento else 0.55
    pk = 0.55 if lento else 0.3
    x = G.whoosh(d, r_(), peak=pk, f_lo=250 if lento else 400, f_hi=1500 if lento else 2600, tail=0.22)
    sfx(np.stack([x, np.roll(x, 90)]), t_pico - pk, 0.0, g)


def pasos(t0, t1, g=0.35, cad=7.0, p0=-0.3, p1=0.3, azar=0.0):
    t = t0
    k = 0
    while t < t1:
        u = (t - t0) / max(1e-6, t1 - t0)
        sfx(G.stroll_step(r_(), scuff=0.4), t, p0 + (p1 - p0) * u + 0.08 * (-1) ** k, g * r_().uniform(0.8, 1.15))
        t += (1 / cad) * (1 + azar * r_().uniform(-1, 1))
        k += 1


def voz_corta(t, segs, tono, base, d, g=0.3, p=0.0, escala=1.0, aire=0.2):
    """interjección humana sin palabras. segs = [(t, vocal)], tono = [(t, factor)]"""
    n = ns(d)
    tt_ = np.arange(n) / SR
    f0 = base * np.interp(tt_, [a for a, _ in tono], [b for _, b in tono])
    amp = np.clip(tt_ / 0.025, 0, 1) * np.clip((d - tt_) / 0.09, 0, 1)
    y = G.vox(f0, G.vowel_track(n, segs), amp, r_(), escala, tilt=1.0, breath=aire)
    sfx(fades(y, 0.002, 0.02) * 0.25, t, p, g)


def eh(t, base=180, g=0.4, p=0.0, escala=1.05):
    voz_corta(t, [(0, 'E'), (0.2, 'ei'), (0.32, 'i')], [(0, 1.35), (0.06, 1.7), (0.32, 1.25)], base, 0.32, g, p, escala)


def susto(t, base=190, g=0.4, p=0.0, d=0.45, escala=1.05):
    """«¡aah!» corto"""
    voz_corta(t, [(0, 'A'), (d, 'a')], [(0, 1.1), (0.08, 1.7), (d * 0.6, 1.6), (d, 1.15)], base, d, g, p, escala, 0.3)


def fastidio(t, base=160, g=0.35, p=0.0, d=0.6, escala=1.0):
    """«ooooh» de decepción: baja"""
    voz_corta(t, [(0, 'a'), (d * 0.35, 'o'), (d, 'U')], [(0, 1.35), (d * 0.3, 1.25), (d, 0.72)], base, d, g, p, escala, 0.22)


def grito_ruido(t, g=0.3):
    """aspiración de asombro de todo un salón"""
    n = ns(0.42)
    u = np.arange(n) / n
    y = bp(r_().standard_normal(n), 900, 5200, 1) * np.sin(np.pi * u ** 1.6) ** 2
    sfx(st(y), t, 0.0, g)


def cristal(t, g=0.5, n=26, d=0.5):
    """cristal que se rompe y cae en trozos"""
    r = r_()
    m = ns(0.12)
    sfx(hp(r.standard_normal(m), 2600) * np.exp(-np.arange(m) / SR / 0.02), t, 0.0, g * 0.9)
    for k in range(n):
        dt = r.uniform(0, 1) ** 1.8 * d
        sfx(G.clink(r_(), f0=r.uniform(2300, 6200), dur=r.uniform(0.05, 0.16), bright=1.0), t + 0.01 + dt, r.uniform(-0.6, 0.6), g * r.uniform(0.15, 0.5) * (1 - 0.5 * dt / d))


def monedas(t, n=22, d=0.9, g=0.4, p=0.0):
    r = r_()
    for k in range(n):
        dt = r.uniform(0, 1) ** 1.3 * d
        sfx(G.clink(r_(), f0=r.uniform(3100, 5400), dur=r.uniform(0.09, 0.22), bright=0.8), t + dt, p + r.uniform(-0.45, 0.45), g * r.uniform(0.25, 0.8))


def mazazo(t, g=0.8):
    sfx(G.hammer_hit(r_(), big=1.6), t, -0.05, g)
    r = r_()
    n = ns(0.6)
    tt_ = np.arange(n) / SR
    chapa = sum(a * np.sin(TAU * f * tt_ + r.uniform(0, 6)) * np.exp(-tt_ / tau) for f, a, tau in
                ((183, 1, 0.16), (311, 0.8, 0.13), (487, 0.7, 0.1), (742, 0.5, 0.08), (1130, 0.4, 0.06), (1690, 0.3, 0.05)))
    sfx(fades(chapa * 0.4 + bp(r.standard_normal(n), 300, 3000, 1) * np.exp(-tt_ / 0.03) * 0.8, 0.0005, 0.05), t, 0.0, g)
    impacto(t, g * 0.6)


def piedra(t, d=0.34, g=0.6):
    """el pilar que se hunde: roce de piedra y tope seco al llegar"""
    n = ns(d)
    r = r_()
    u = np.arange(n) / n
    y = bp(colored(n, r, 0.8), 70, 900, 1) * (0.5 + 0.5 * np.abs(signal.sawtooth(TAU * 34 * u * d))) * np.sin(np.pi * np.clip(u * 1.08, 0, 1)) ** 0.5
    sfx(fades(y * 1.3, 0.004, 0.03), t, 0.0, g)
    sfx(G.push_thump(r_()), t + d - 0.02, 0.0, g * 1.2)
    impacto(t + d - 0.02, g * 0.55)


def puertas(t, g=0.45):
    """puertas de tren: aire, corredera y tope"""
    n = ns(0.5)
    u = np.arange(n) / n
    y = hp(r_().standard_normal(n), 2200) * np.exp(-u * 7) * 0.8 + bp(r_().standard_normal(n), 250, 1200, 1) * np.sin(np.pi * u) * 0.35
    sfx(st(fades(y, 0.003, 0.05)), t, 0.0, g)
    sfx(G.push_thump(r_()), t + 0.42, 0.0, g * 1.1)


def pitidos(t, n=3, f=1480, g=0.16, paso=0.13):
    for k in range(n):
        m = ns(0.07)
        tt_ = np.arange(m) / SR
        sfx(fades(np.sin(TAU * f * tt_) + 0.3 * np.sin(TAU * 2 * f * tt_), 0.004, 0.01), t + k * paso, 0.15, g)


def frenazo(t0, t1, g=0.4):
    """tren que frena: rumor que baja y chirrido de ruedas"""
    d = t1 - t0
    n = ns(d)
    u = np.arange(n) / n
    r = r_()
    y = lp(colored(n, r, 1.4), 170) * (1 - 0.7 * u) * 2.2
    f = 2300 * (1 - 0.32 * u)
    ch = (np.sin(TAU * np.cumsum(f) / SR) + 0.5 * np.sin(TAU * np.cumsum(f * 1.503) / SR)) * np.sin(np.pi * u) ** 2 * 0.12
    y += ch * (1 + 0.5 * np.sin(TAU * 23 * u * d))
    sfx(st(fades(y, 0.03, 0.12)), t0, 0.0, g)


def autobus(t0, d=1.5, g=0.6):
    """autobús que cruza delante de la cámara: motor diésel, aire y paso de lado a lado"""
    n = ns(d)
    tt_ = np.arange(n) / SR
    u = tt_ / d
    cerca = np.exp(-((u - 0.4) / 0.2) ** 2)
    f = 38 * (1.07 - 0.14 / (1 + np.exp(-(u - 0.4) * 22)))
    ph = TAU * np.cumsum(f) / SR
    y = sum(np.sin(k * ph + k) / k ** 0.7 for k in range(1, 16)) * 0.35
    y += bp(colored(n, r_(), 0.7), 120, 2600, 1) * 0.9
    y *= 0.12 + 0.88 * cerca
    p = np.clip((u - 0.4) * 3.2, -0.9, 0.9)
    th = (p + 1) * np.pi / 4
    sfx(np.stack([y * np.cos(th), y * np.sin(th)]) * 1.4, t0, 0.0, g)


def gemido_perro(t, g=0.4):
    """perro que gime y se va: dos silbidos que caen"""
    for k, (dt, d, a, b) in enumerate(((0, 0.17, 1150, 760), (0.21, 0.24, 1230, 640))):
        n = ns(d)
        u = np.arange(n) / n
        f = a * (b / a) ** u * (1 + 0.012 * np.sin(TAU * 21 * u * d))
        ph = TAU * np.cumsum(f) / SR
        y = (np.sin(ph) + 0.35 * np.sin(2 * ph) + 0.12 * np.sin(3 * ph)) * np.sin(np.pi * u ** 0.7) ** 0.8
        sfx(fades(y * 0.4, 0.006, 0.02), t + dt, 0.2 + 0.2 * k, g)


def acople(t, g=0.2):
    """pitido corto de altavoz que se enciende"""
    n = ns(0.34)
    u = np.arange(n) / n
    y = np.sin(TAU * np.cumsum(2450 + 220 * u) / SR) * np.sin(np.pi * np.clip(u * 1.3, 0, 1)) ** 2
    sfx(st(y), t, 0.0, g)
    sfx(G.clink(r_(), f0=900, dur=0.04, bright=0.3), t - 0.03, 0.0, g * 1.5)


def spray(t0, d, g=0.25, p=0.3):
    n = ns(d)
    u = np.arange(n) / n
    y = hp(r_().standard_normal(n), 3200) * np.clip(u * 12, 0, 1) * np.clip((1 - u) * 9, 0, 1) * (1 + 0.25 * np.sin(TAU * 3.1 * u))
    sfx(fades(y, 0.005, 0.02), t0, p, g)


def llaves(t, g=0.25, p=0.1):
    r = r_()
    for k in range(7):
        sfx(G.clink(r_(), f0=r.uniform(2600, 4700), dur=0.06, bright=0.7), t + k * 0.035 + r.uniform(0, 0.02), p, g * r.uniform(0.4, 1))


# lo que pide el plan: cortes, acercamientos, líneas de velocidad y golpes
for t in P['tomas']:
    if t.get('entrada') in ('destello', 'corte') and t['a'] > 0:
        whoosh(t['a'] / FPS, 0.8)
    elif t.get('entrada', 'fundido') == 'fundido' and t['a'] > 0:
        whoosh(t['a'] / FPS + 0.05, 0.5, lento=True)
    for z in t.get('zooms') or []:
        whoosh(z['f'] / FPS + (0.1 if z.get('foco') else 0.18), 0.8 if z.get('foco') else 0.7)
    for l in t.get('lineas') or []:
        whoosh(l['f'] / FPS + 0.06, 0.6)
        impacto(l['f'] / FPS + 0.03, 0.35)
    for gf in t.get('golpes') or []:
        impacto(gf / FPS + 0.02, 0.5)

# gancho y huida
llaves(0.25, 0.22)
susto(T['t2'] + 0.06, 150, 0.36, -0.3)
susto(T['t2'] + 0.24, 210, 0.32, 0.3, 0.5, 1.12)
susto(T['t2'] + 0.5, 290, 0.3, 0.0, 0.4, 1.2)
for j, c in enumerate((8.5, 9.4, 10.3, 7.8)):
    pasos(T['t2'] + 0.02 * j, FIN['t2'] - 0.02, 0.34, c, -0.5 + 0.3 * j, 0.1 - 0.1 * j, 0.06)
# Londres
autobus(dice('elm') - 0.42, 1.5, 0.55)
# la banda se hace con la estación
for j, (b, e) in enumerate(((130, 1.0), (170, 1.05), (260, 1.2))):
    sfx(G.hurrah(r_(), b, e, kid=j == 2) * 0.25, dice('take') + 0.09 * j, -0.4 + 0.4 * j, 0.5)
spray(dice('over') + 0.05, 0.6, 0.2, 0.4)
sfx(G.hammer_hit(r_(), big=0.8), T['t4'] + 0.12, -0.2, 0.35)
t_r = dice('robbed')
whoosh(t_r - 0.02, 0.7)
eh(t_r + 0.05, 235, 0.55, 0.25, 1.15)
monedas(t_r + 0.03, 8, 0.35, 0.25, -0.2)
pasos(T['t5'], FIN['t5'], 0.4, 8.5, 0.4, -0.5)
t_at = dice('attacked')
pasos(T['t6'], FIN['t6'], 0.4, 9.0, -0.4, 0.4)
pasos(T['t6'] + 0.05, FIN['t6'], 0.35, 8.0, -0.5, 0.2)
sfx(G.whoa(r_(), 170, 0.42) * 0.25, t_at - 0.06, 0.1, 0.6)
# los mazazos (los mismos segundos que MAZAZOS de londres.ts)
for k, h in enumerate((W_SMASH - 18.75 / FPS, W_SMASH)):
    mazazo(h, 0.6 + 0.35 * k)
    monedas(h + 0.05, 10 + 26 * k, 0.5 + 0.6 * k, 0.3 + 0.15 * k)
cristal(W_SMASH + 0.01, 0.55, 30, 0.6)
# el despacho: reloj de pared y el fantasma que sale del disco
t = T['t8'] + 0.12
k = 0
while t < W_MOZ - 0.1:
    sfx(G.clink(r_(), f0=1500 if k % 2 else 1150, dur=0.03, bright=0.35), t, 0.3, 0.34)
    t += 0.3
    k += 1
whoosh(W_MOZ - 0.02, 0.9)
sfx(G.whoa(r_(), 150, 0.45) * 0.25, W_MOZ + 0.12, -0.3, 0.45)
# «no dogs»: el perro gime y se marcha
gemido_perro(W_DOGS - 0.05, 0.42)
t = dice('no', 1) + 0.02
while t < FIN['t9'] - 0.05:
    sfx(G.stroll_step(r_(), scuff=0.2), t, 0.3, 0.16)
    t += 0.075
# los altavoces y la banda que se tapa los oídos
acople(T['t10'] + 0.03, 0.13)
for j, (w, b, e) in enumerate(((dice('every'), 125, 1.0), (dice('every') + 0.12, 175, 1.05), (dice('speaker'), 230, 1.12))):
    sfx(G.oof(r_(), 'ugh', b, e) * 0.25, w, -0.4 + 0.4 * j, 0.5)
for j, c in enumerate((3.6, 3.9, 3.3, 4.2)):
    pasos(T['t11'] + 0.07 * j, FIN['t11'] - 0.03, 0.26, c, -0.1 + 0.1 * j, 0.5 - 0.2 * j, 0.05)
sfx(G.oof(r_(), 'ugh', 120, 1.0) * 0.25, W_OUT, 0.0, 0.5)
# las cifras: el pilar baja en «Down» y toca fondo
for k, t in enumerate(BAJAN):
    piedra(t, 0.34, 0.6 + 0.08 * k)
# el banco
sfx(G.creak(0.4, r_(), rate0=70, rate1=130), dice('calm'), -0.2, 0.3)
# el salón: todos dejan de hablar y miran
grito_ruido(W_YOURS - 0.03, 0.4)
sfx(G.clink(r_(), f0=2900, dur=0.3, bright=0.9), W_YOURS + 0.3, 0.3, 0.3)
# la fiesta
for j, (b, e) in enumerate(((270, 1.2), (300, 1.25), (240, 1.15))):
    sfx(G.hurrah(r_(), b, e, kid=True) * 0.25, T['t17'] + 0.04 + 0.1 * j, -0.4 + 0.4 * j, 0.4)
sfx(G.hammer_hit(r_(), big=0.4), W_HIS - 0.1, 0.2, 0.3)
sfx(G.clink(r_(), f0=700, dur=0.05, bright=0.3), W_HIS - 0.04, 0.2, 0.4)
W_PARTY = dice('party')
for j, (b, e) in enumerate(((255, 1.2), (225, 1.15), (290, 1.25))):
    fastidio(W_PARTY + 0.08 + 0.06 * j, b, 0.34, -0.4 + 0.4 * j, 0.62, e)
for j, c in enumerate((4.4, 5.0, 4.7)):
    pasos(T['t18'] + 0.1 * j, W_HOME, 0.28, c, -0.2 + 0.2 * j, 0.6 - 0.4 * j, 0.08)
sfx(G.creak(0.35, r_(), rate0=90, rate1=150), W_HOME - 0.38, 0.3, 0.3)
sfx(G.push_thump(r_()), W_HOME, 0.2, 0.8)
impacto(W_HOME, 0.4)
fastidio(W_HOME + 0.06, 330, 0.3, 0.0, 0.5, 1.28)
# Pavarotti: la banda se tapa los oídos
for j, (b, e) in enumerate(((128, 1.0), (180, 1.08))):
    susto(W_PAV + 0.12 + 0.08 * j, b, 0.3, -0.3 + 0.6 * j, 0.42, e)
# el tren y la banda que baja
t_p = dice('gang', 1) - 0.32
frenazo(T['t22'] - 0.35, T['t22'] + 0.35, 0.4)
pitidos(t_p - 0.02, 3, 1480, 0.12, 0.11)
puertas(t_p + 0.02, 0.5)
for j, c in enumerate((4.2, 3.8, 4.5, 3.6)):
    pasos(t_p + 0.35 + 0.16 * j, FIN['t22'] - 0.02, 0.26, c, -0.5 + 0.1 * j, 0.3 - 0.15 * j, 0.06)
# «who WORKS there»: aparece y se les hiela la sonrisa
whoosh(dice('who') + 0.05, 0.9)
llaves(dice('works') + 0.1, 0.25)
for j, (b, e) in enumerate(((140, 1.0), (185, 1.05), (285, 1.22))):
    susto(dice('works') + 0.05 * j, b, 0.32, -0.4 + 0.4 * j, 0.42, e)


def cama(t0, t1, kind):
    d = t1 - t0
    n = ns(d)
    r = r_()
    tt_ = np.arange(n) / SR
    y = st(lp(colored(n, r, 1.0), 300)) * 0.1
    if kind in ('tubo', 'vestibulo', 'escalera'):
        # el metro por debajo: ventilación grave y un tren lejano
        y += st(lp(colored(n, r_(), 1.5), 130) * (1 + 0.3 * np.sin(TAU * 0.4 * tt_))) * 0.5
        y += st(bp(colored(n, r_(), 0.8), 200, 900, 1)) * 0.07
    if kind == 'escalera':
        tq = np.zeros(n)
        for k in range(int(d / 0.21) + 1):
            i = ns(k * 0.21)
            m = min(ns(0.05), n - i)
            if m > 0:
                tq[i:i + m] += bp(r.standard_normal(m), 250, 1600, 1) * np.exp(-np.arange(m) / SR / 0.01)
        y += st(tq) * 0.25
    if kind == 'calle':
        y += st(bp(colored(n, r_(), 1.0), 80, 700, 1)) * 0.35
        y += st(G.bird_chirps(d, r_(), density=0.35)) * 0.16
        y += st(G.breeze(d, r_(), level=0.4)) * 0.18
    if kind == 'noche':
        y += st(G.breeze(d, r_(), level=0.5)) * 0.3
        y += st(bp(colored(n, r_(), 1.2), 60, 400, 1)) * 0.22
        # sirena muy lejana, dos tonos lentos
        f = np.where((tt_ % 1.3) < 0.65, 640, 480)
        f = ndimage.uniform_filter1d(f.astype(float), ns(0.03))
        y += st(lp(np.sin(TAU * np.cumsum(f) / SR), 900)) * 0.022
    if kind == 'viena':
        fin = W_YOURS - t0
        env = np.clip((fin - tt_) / 0.06, 0, 1)
        for k in range(6):
            y += st(G.babble(d, r_(), r.uniform(110, 240), r.uniform(0.95, 1.2), rate=4.0, active=0.6) * env) * 0.055
        for k in range(5):
            tc = r.uniform(0.05, max(0.1, fin - 0.2))
            c = G.clink(r_(), f0=r.uniform(2600, 3600), dur=0.25, bright=0.8)
            i = ns(tc)
            m = min(len(c), n - i)
            y[:, i:i + m] += c[:m] * 0.2
    if kind == 'fiesta':
        for k in range(5):
            y += st(G.babble(d, r_(), r.uniform(230, 320), r.uniform(1.15, 1.28), rate=4.6, active=0.6)) * 0.05
    if kind == 'despacho':
        y += st(bp(colored(n, r_(), 1.0), 100, 500, 1)) * 0.12
    edge = min(ns(0.2), n // 3)
    env = np.ones(n)
    env[:edge] = np.linspace(0, 1, edge)
    env[-edge:] = np.linspace(1, 0, edge)
    place(AMB, y * env[None, :], t0)


def amb_de(t):
    if t['lugar'] == 'calleelm':
        return 'noche' if t['hora'] == 'noche' else 'calle'
    return t['lugar']


grupos = []
for t in P['tomas']:
    k = amb_de(t)
    if grupos and grupos[-1][2] == k and abs(grupos[-1][1] - t['a'] / FPS) < 0.02:
        grupos[-1][1] = t['b'] / FPS
    else:
        grupos.append([t['a'] / FPS, t['b'] / FPS, k])
for a, b, k in grupos:
    cama(a, b, k)
# eco del túnel, el vestíbulo y el salón para lo que suena dentro
S += convolve_st(ECO, make_ir(1.5, 33, hf=0.8, early=[(0.023, 0.5, -0.6), (0.041, 0.45, 0.6)]))[:, :N] * 0.2


# ============================================================ mezcla
x, sr = read_wav(os.path.join(DIR, 'voz.wav'))
assert sr == SR, sr
v = x[0] if x.shape[0] == 1 else x.mean(0)
voz = np.zeros(N)
voz[:min(N, len(v))] = v[:N]
VOZ = st(voz)
Lv = integrated(VOZ)

mus = mezcla_musica()
ctrl = 1000
nc = int(DUR * ctrl) + 2
va = np.zeros(nc)
for p in PAL:
    va[max(0, int((p['t0'] - 0.08) * ctrl)):int((p['t1'] + 0.12) * ctrl)] = 1
env = np.zeros(nc)
e = 0.0
ka, kr = 1 - np.exp(-1 / (0.07 * ctrl)), 1 - np.exp(-1 / (0.3 * ctrl))
for i in range(nc):
    e += (va[i] - e) * (ka if va[i] > e else kr)
    env[i] = e
duck = dbg(np.interp(np.arange(N) / SR, np.arange(nc) / ctrl, -3.0 * env))
mus = mus * duck[None, :]
mus *= dbg(Lv - 3.0 - integrated(mus))  # la música es la protagonista: un poco más presente que otros días
amb = AMB * dbg(Lv - 20.0 - integrated(AMB))
efx = S * dbg(Lv - 8.0 - integrated(S))


def bajo_voz(x, margen, ventana=0.3):
    """mientras se habla, x queda al menos `margen` dB debajo de la voz (ventanas de 0,3 s, ganancia suavizada)"""
    blq = ns(0.01)
    nb = N // blq
    k = max(1, int(ventana / 0.01))

    def nivel(y):
        e = (y[:, :nb * blq] ** 2).mean(0).reshape(nb, blq).mean(1)
        return 10 * np.log10(ndimage.uniform_filter1d(e, k) + 1e-12)
    lv, lx = nivel(VOZ), nivel(x)
    activa = lv > lv.max() - 30
    g = np.where(activa, np.minimum(0.0, (lv - margen) - lx), 0.0)
    g = ndimage.minimum_filter1d(g, 15)
    g = ndimage.uniform_filter1d(g, 10)
    gn = np.interp(np.arange(N), np.arange(nb) * blq + blq / 2, g)
    return x * dbg(gn)[None, :]


mus = bajo_voz(mus, 5.0)
efx = bajo_voz(efx, 4.0)
efx += amb
mix0 = VOZ + mus + efx
c = dbg(-1.2)


def limitar(x):
    up = np.abs(signal.resample_poly(x, 4, 1, axis=-1)).max(0)
    pk = np.pad(up, (0, max(0, 4 * N - len(up))))[:4 * N].reshape(N, 4).max(1)
    gr = np.minimum(1.0, c / np.maximum(pk, 1e-12))
    gr = ndimage.minimum_filter1d(gr, 2 * ns(0.003) + 1)
    gr = ndimage.uniform_filter1d(gr, 2 * ns(0.003) + 1)
    gr = np.minimum(gr, ndimage.minimum_filter1d(gr, ns(0.08)))
    return x * gr[None, :]


gan = -14.0 - integrated(mix0)
for _ in range(5):
    mix = limitar(mix0 * dbg(gan))
    err = -14.0 - integrated(mix)
    if abs(err) < 0.05:
        break
    gan += err
mix[:, -ns(0.04):] *= np.linspace(1, 0, ns(0.04))[None, :]
write_wav(OUT, mix, 24)
base = os.path.splitext(OUT)[0]
for nombre, s in (('voz', VOZ), ('musica', mus), ('efectos', efx)):
    write_wav(f'{base}_{nombre}.wav', s * dbg(gan), 24)
print(f'voz {integrated(VOZ):.1f} | música {integrated(mus):.1f} | efectos {integrated(S * dbg(Lv - 8.0 - integrated(S))):.1f} | '
      f'ambiente {integrated(amb):.1f} LUFS (antes del master)')
print(f'mezcla {integrated(mix):.2f} LUFS, pico real {true_peak(mix):.2f} dBTP, {N / SR:.3f} s')
