# Banda sonora de "The Cart That Always Points South" (paso 8 de la skill, opción A: todo sintetizado y original).
# Como pide el usuario, con el papel que tiene la música en la referencia: ritmo constante y juguetón de fondo desde el
# primer cuadro, que se corta en seco en los chistes y vuelve con golpe. Color chino: escala pentatónica de la menor
# (la do re mi sol), cítara pulsada (guzheng), flauta de bambú, gong y caja china. 128 bpm.
#   gancho (gong, ritmo completo, subida y golpe en «south!») | «no magnet» (solo pizzicato) | China (flauta) |
#   la corte (a escondidas; golpe en «never», trombón burlón en «name») | «stop talking» (silencio), redoble y golpe en
#   «test» | el emperador (timbales y trompas) | «it works!» (fanfarria y ritmo entero) | cada «South» suena igual
#   (campanita y golpe) | «Wait, how?» (se para el disco) | la explicación (cajita y ritmo suave) | remate con el tema.
# Efectos: ruedas de madera que ruedan, traqueteo de engranajes, pasos que corren, whooshes de cámara, papel y sello.
# Ambiente: patio con pájaros y brisa, salón con eco, noche con grillos, jardín con agua, taller con fuego.
# Mezcla como banda_onoda.py: voz al frente, música 5 dB y efectos 4 dB bajo la voz mientras se habla; -14 LUFS.
# Uso: python banda_carro.py <carpeta del video> <salida.wav>
import json
import os
import sys

import numpy as np
from scipy import ndimage, signal

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from dsp import (SR, ns, rng, pan, place, fades, dbg, st, lp, hp, bp, colored, make_ir, convolve_st,  # noqa: E402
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
R = rng(235)


def r_():
    return rng(int(R.integers(1 << 30)))


def limpia(w):
    return w.lower().strip('.,?!…:"\'')


def palabra(w, desde=0.0):
    for p in PAL:
        if p['t0'] >= desde and limpia(p['w']).startswith(w):
            return p['t0']
    raise KeyError(w)


# ============================================================ música
BPM = 128
Q = 60 / BPM
BAR = 4 * Q
# acordes por compás (la m · do · re sus · mi m): bajo y notas del punteo
BAJO = [(45, 45, 52, 45), (48, 48, 55, 48), (50, 50, 57, 50), (52, 52, 47, 43)]
ZITHER = [(69, None, 72, 69, 76, None, 74, 72), (72, None, 76, 72, 79, None, 76, 74),
          (74, None, 76, 74, 81, None, 79, 76), (76, 74, 72, None, 71, 72, 74, 76)]
MEL = [(0, 0, 1, 81), (0, 1, 0.5, 79), (0, 1.5, 0.5, 76), (0, 2, 2, 79), (1, 0, 1, 76), (1, 1, 0.5, 74), (1, 1.5, 0.5, 72),
       (1, 2, 2, 74), (2, 0, 1, 76), (2, 1, 1, 79), (2, 2, 1, 81), (2, 3, 1, 84), (3, 0, 1.5, 83), (3, 1.5, 0.5, 79), (3, 2, 2, 76)]
SIGILO = [(45, None, 48, None, 52, None, 50, 48), (45, None, 43, None, 40, None, 43, None),
          (45, None, 48, None, 52, 54, 55, None), (52, None, 50, None, 48, None, 47, None)]
CAJITA = [(0, 81), (0.5, 84), (1, 88), (2, 86), (2.5, 84), (3, 79), (4, 81), (4.5, 86), (5, 91), (6, 88), (7, 84)]


class Pista:
    def __init__(self):
        self.capas = {}

    def capa(self, nombre):
        if nombre not in self.capas:
            self.capas[nombre] = np.zeros((2, N))
        return self.capas[nombre]

    def add(self, nombre, x, t, p=0.0, g=1.0):
        if t >= DUR or t < 0:
            return
        place(self.capa(nombre), pan(x, p) if np.ndim(x) == 1 else x, t, g)


M = Pista()


def bombo(t, v=0.8):
    n = ns(0.32)
    tt_ = np.arange(n) / SR
    f = 48 + 95 * np.exp(-tt_ / 0.028)
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt_ / 0.12)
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


def cajachina(t, f=900, v=0.5):
    n = ns(0.12)
    tt_ = np.arange(n) / SR
    y = (np.sin(2 * np.pi * f * tt_) + 0.5 * np.sin(2 * np.pi * f * 2.43 * tt_)) * np.exp(-tt_ / 0.022)
    M.add('cajachina', fades(y * v, 0.0005, 0.02), t, 0.35)


def gong(t, v=0.7, d=2.6):
    n = ns(d)
    r = r_()
    tt_ = np.arange(n) / SR
    y = np.zeros(n)
    for k, (m, a) in enumerate(((1, 1), (1.48, 0.7), (2.05, 0.6), (2.71, 0.5), (3.4, 0.4), (4.2, 0.3), (5.6, 0.2))):
        y += a * np.sin(2 * np.pi * 98 * m * (1 - 0.012 * np.exp(-tt_ / 0.3)) * tt_ + r.uniform(0, 6)) * np.exp(-tt_ / (1.0 / (1 + 0.3 * k))) * (1 - 0.7 * np.exp(-tt_ / (0.02 + 0.03 * k)))
    y += bp(r.standard_normal(n), 600, 4500, 1) * 0.25 * np.exp(-tt_ / 0.35)
    M.add('gong', fades(y * v * 0.5, 0.001, 0.4), t, -0.1)


def guzheng(m, t, v=0.6, d=0.9):
    """nota de cítara con su pequeño adorno de subida"""
    M.add('zither', I.pluck(F(m), v, r_(), dur=d, bright=0.85, pos=0.09), t, -0.22)


def rasgueo(t, sube=True, v=0.5, paso=0.028):
    ns_ = [57, 60, 62, 64, 67, 69, 72, 74, 76, 79, 81, 84]
    for k, m in enumerate(ns_ if sube else ns_[::-1]):
        guzheng(m, t + k * paso, v * (0.6 + 0.04 * k), 0.8)


def ritmo(t0, t1, vel=1.0, capas=('bombo', 'palmas', 'charles', 'bajo', 'zither', 'cajachina'), desde=0, flauta=False):
    k, t = desde, t0
    while t < t1 - 0.03:
        c = k % 4
        for i in range(8):
            te = t + i * Q / 2
            if te >= t1 - 0.02:
                break
            if 'bombo' in capas and i in (0, 3, 4):
                bombo(te, (0.85 if i != 3 else 0.5) * vel)
            if 'palmas' in capas and i in (2, 6):
                palmas(te, 0.6 * vel)
            if 'charles' in capas:
                charles(te, (0.18 if i % 2 == 0 else 0.32) * vel, abierto=i == 7)
            if 'cajachina' in capas and i in (1, 4, 5):
                cajachina(te, 1050 if i == 5 else 820, 0.35 * vel)
            if 'bajo' in capas and i % 2 == 0:
                m = BAJO[c][i // 2]
                M.add('bajo', I.pluck(F(m - 12), 0.9 * vel, r_(), dur=0.42, bright=0.25), te, 0.0)
                M.add('bajo', I.pluck(F(m), 0.45 * vel, r_(), dur=0.3, bright=0.4), te, 0.0)
            z = ZITHER[c][i]
            if 'zither' in capas and z:
                guzheng(z, te, (0.62 if i in (0, 4) else 0.46) * vel, 0.7)
        if flauta:
            for (cc, beat, d, m) in MEL:
                tn = t + beat * Q
                if cc == c and tn < t1 - 0.05:
                    M.add('flauta', I.fife(F(m - 12), min(d * Q * 0.92, t1 - tn), 0.5 * vel, r_()), tn, 0.2)
        k += 1
        t += BAR


def sigilo(t0, t1, vel=1.0, desde=0):
    k, t = desde, t0
    while t < t1 - 0.03:
        for i, m in enumerate(SIGILO[k % 4]):
            te = t + i * Q / 2
            if te >= t1 - 0.02:
                break
            if m is not None:
                M.add('pizz', I.pluck(F(m), (0.75 if i % 2 == 0 else 0.55) * vel, r_(), dur=0.32, bright=0.35), te, -0.12)
                M.add('pizz', I.pluck(F(m - 12), 0.5 * vel, r_(), dur=0.3, bright=0.2), te, 0.05)
            if i in (2, 6):
                M.add('escobillas', I.brush(0.4 * vel, r_()), te, 0.25)
            if i in (3, 7):
                cajachina(te, 980 if i == 3 else 760, 0.32 * vel)
            if i in (0, 4):
                bombo(te, 0.35 * vel)
        k += 1
        t += BAR


def cajita(t0, t1, vel=1.0):
    t = t0
    while t < t1 - 0.03:
        for b, m in CAJITA:
            tn = t + b * Q
            if tn < t1 - 0.05:
                M.add('cajita', I.musicbox(F(m), 0.45 * vel, r_(), dur=1.1), tn, 0.22)
        t += 8 * Q


def redoble(t0, t1, v0, v1):
    for t, v in I.snare_roll(t0, t1, v0, v1, r_(), rate=26):
        M.add('caja', I.snare(v, r_(), dur=0.18, buzz=True), t, 0.12)


def golpe(t, vel=0.85, grave=45):
    for i, n in enumerate((grave, grave + 7, grave + 12)):
        M.add('stab', I.brass(F(n + 12), 0.4, vel - 0.12 * i, r_(), 'stab', fall=-2), t + i * 0.004, -0.2 + 0.2 * i)
    M.add('tim', I.timpani(F(grave - 12), vel, r_(), dur=1.1), t)
    M.add('plato', I.cymbal(0.42 * vel, r_(), dur=1.3), t + 0.004, 0.1)
    bombo(t, vel)


def wahwah(t, vel=0.45):
    for k, m in enumerate((52, 51, 50, 49)):
        M.add('trombon', I.brass(F(m), 0.2 if k < 3 else 0.6, vel, r_(), 'soft', fall=-3 if k == 3 else 0), t + k * 0.2, 0.1)


def fanfarria(t, vel=0.6):
    for k, (m, d) in enumerate(((69, 0.08), (69, 0.08), (76, 0.5))):
        for j, iv in enumerate((0, 3, 7)):
            M.add('trompeta', I.brass(F(m + iv), d, vel, r_(), 'stab'), t + k * 0.1 + j * 0.003, -0.25 + 0.25 * j)


def sur(t, v=0.7, grande=False):
    """la firma de la estatua: siempre las mismas dos campanitas y un golpe cuando señala al sur"""
    for k, m in enumerate((88, 93)):
        M.add('glock', I.glock(F(m), v, r_(), dur=1.3), t + k * 0.07, 0.25)
    if grande:
        golpe(t, 0.9)
    else:
        bombo(t, 0.9)
        M.add('stab', I.brass(F(57), 0.18, 0.6, r_(), 'stab'), t, 0.0)
        M.add('stab', I.brass(F(64), 0.18, 0.5, r_(), 'stab'), t, 0.1)


def subida(t0, t1, v=0.4):
    n = ns(t1 - t0)
    u = np.arange(n) / n
    r = r_()
    y = bp(r.standard_normal(n), 900, 7000, 1) * u ** 2.2
    f = 220 * 2 ** (2 * u)
    y = y * 0.5 + 0.35 * np.sin(2 * np.pi * np.cumsum(f) / SR) * u ** 2
    M.add('subida', fades(y * v, 0.01, 0.01), t0)


def frena(t, v=0.5):
    """el disco que se para: nota que cae en picado"""
    n = ns(0.42)
    u = np.arange(n) / n
    f = 420 * (1 - u) ** 1.6 + 30
    y = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * 0.3 + np.sin(2 * np.pi * np.cumsum(f * 1.5) / SR) * 0.4
    y += bp(r_().standard_normal(n), 500, 3000, 1) * 0.3 * (1 - u)
    M.add('frena', fades(lp(y, 2600) * (1 - u) ** 0.5 * v, 0.003, 0.05), t)


T = {t['id']: t['a'] / FPS for t in P['tomas']}
FIN = {t['id']: t['b'] / FPS for t in P['tomas']}
W_SOUTH = palabra('south')
W_MAGNET = palabra('magnet')
W_NEVER = palabra('never')
W_JUN = palabra('jun')
W_FUN = palabra('fun')
W_NAME = palabra('name', W_FUN)  # ojo: «named» también empieza por «name»
W_STOP = palabra('stop')
W_TEST = palabra('test')
W_BUILD = palabra('build')
W_WORKS = palabra('works')
W_S1 = palabra('south', palabra('left'))
W_S2 = palabra('south', palabra('right'))
W_FULL = palabra('full')
W_S3 = palabra('south', W_FULL)
W_WAIT = palabra('wait')
W_HOW = palabra('how')
W_YOU = palabra('you', W_HOW)
W_RUN = palabra('run')
W_BACK = palabra('back', W_RUN)
W_IDEA = palabra('idea')
W_FIRST = palabra('first')

# gancho: gong y ritmo entero desde el primer cuadro; subida y golpe en «south!»
gong(0.0, 0.55)
rasgueo(0.0, True, 0.5)
ritmo(0.0, W_SOUTH - 0.02, 1.0)
subida(W_SOUTH - 1.1, W_SOUTH - 0.03, 0.4)
sur(W_SOUTH, 0.8, grande=True)
# «And there's no magnet inside»: el ritmo se quita y queda el pizzicato burlón
sigilo(T['t2'] + 0.05, T['t3'] - 0.1, 0.95)
sur(W_MAGNET + 0.02, 0.35)
# China: gong, rasgueo y la flauta con el tema
gong(T['t3'], 0.6)
rasgueo(T['t3'], True, 0.55)
ritmo(T['t3'] + 0.05, T['t4'] - 0.05, 0.85, flauta=True)
# la corte: a escondidas; golpe seco en «never»
sigilo(T['t4'], W_NEVER - 0.05, 1.0)
golpe(W_NEVER - 0.02, 0.7, 44)
sigilo(W_NEVER + 0.5, T['t5'] - 0.03, 0.8, desde=1)
# «An inventor named Ma Jun says it did»: el tema, ligero
ritmo(T['t5'], T['t6'] - 0.05, 0.75, capas=('bajo', 'zither', 'charles', 'cajachina'))
rasgueo(W_JUN - 0.1, True, 0.4, 0.02)
# «They laugh at him…»: burla con ritmo; trombón en «name!»
ritmo(T['t6'], W_NAME - 0.03, 0.85, capas=('bombo', 'palmas', 'bajo', 'cajachina'), desde=2)
wahwah(W_NAME + 0.02, 0.5)
# «So Ma Jun says: stop talking» y silencio; redoble y golpe en «test it»
sigilo(T['t7'], W_STOP - 0.12, 0.8)
frena(W_STOP - 0.12, 0.45)
redoble(palabra("let's") - 0.02, W_TEST - 0.03, 0.12, 0.8)
golpe(W_TEST - 0.02, 0.95)
# el emperador: timbales y trompas; golpe en «build»
gong(T['t8'], 0.5)
for k, m in enumerate((45, 45, 52, 45, 48, 45)):
    M.add('tim', I.timpani(F(m - 12), 0.7, r_(), dur=0.6), T['t8'] + k * Q * 0.75)
for j, m in enumerate((57, 64, 69)):
    M.add('trompa', I.brass(F(m), 1.0, 0.42, r_(), 'horn'), T['t8'] + 0.05 + j * 0.004, -0.2 + 0.2 * j)
redoble(palabra('orders'), W_BUILD - 0.03, 0.1, 0.6)
golpe(W_BUILD - 0.02, 0.85, 43)
# «And it works!»: fanfarria y ritmo entero; cada «South» con la misma firma
fanfarria(W_WORKS - 0.03, 0.6)
ritmo(W_WORKS, W_WAIT - 0.1, 1.05, desde=0)
sur(W_S1, 0.8)
sur(W_S2, 0.8)
subida(W_FULL, W_S3 - 0.03, 0.45)
sur(W_S3, 0.95, grande=True)
# «Wait, how?»: el disco se para
frena(W_WAIT - 0.1, 0.6)
for k, m in enumerate((64, 63)):
    M.add('pizz', I.pluck(F(m), 0.8, r_(), dur=0.5, bright=0.4), W_HOW + 0.12 + k * 0.2, 0.0)
# la explicación: cajita de música curiosa con ritmo suave; en «run!» el ritmo entero
M.add('pad', I.pad([F(45), F(52), F(60)], T['t15'] - W_YOU, 0.2, r_(), att=0.4, rel=0.3, warm=700), W_YOU - 0.05)
cajita(W_YOU - 0.05, T['t15'] - 0.1, 0.9)
ritmo(W_YOU - 0.05, T['t15'] - 0.05, 0.6, capas=('bombo', 'charles', 'bajo', 'cajachina'))
ritmo(T['t15'], T['t16'] - 0.05, 0.9, desde=2, capas=('bombo', 'palmas', 'charles', 'bajo', 'zither'))
subida(W_RUN - 0.9, W_RUN - 0.03, 0.35)
golpe(W_RUN - 0.02, 0.75)
M.add('pad', I.pad([F(45), F(52), F(57)], T['t17'] - T['t16'], 0.22, r_(), att=0.3, rel=0.3, warm=600), T['t16'])
sigilo(T['t16'], W_BACK - 0.03, 0.95)
sur(W_BACK, 0.7)
# remate: el tema con flauta; corte en seco en «no idea», y la firma del sur en la última palabra
ritmo(T['t17'], W_IDEA - 0.05, 0.9, flauta=True)
frena(W_IDEA - 0.05, 0.4)
sigilo(W_IDEA + 0.5, T['t18'] - 0.05, 0.8, desde=1)
ritmo(T['t18'], W_FIRST - 0.03, 0.85, desde=2)
subida(W_FIRST - 0.7, W_FIRST - 0.02, 0.3)
sur(W_FIRST, 0.95, grande=True)


def mezcla_musica():
    sala = make_ir(1.2, 7, hf=0.6)
    envio = {'zither': 0.25, 'flauta': 0.4, 'gong': 0.3, 'pizz': 0.18, 'escobillas': 0.15, 'cajita': 0.4, 'glock': 0.45, 'stab': 0.2,
             'tim': 0.2, 'plato': 0.15, 'pad': 0.3, 'trombon': 0.2, 'trompeta': 0.3, 'trompa': 0.35, 'caja': 0.15, 'palmas': 0.18, 'cajachina': 0.2}
    nivel = {'bombo': 0.62, 'palmas': 0.42, 'charles': 0.3, 'cajachina': 0.32, 'bajo': 0.6, 'zither': 0.55, 'flauta': 0.42, 'gong': 0.5,
             'pizz': 0.6, 'escobillas': 0.35, 'cajita': 0.45, 'glock': 0.42, 'stab': 0.42, 'tim': 0.5, 'plato': 0.45, 'pad': 0.4,
             'trombon': 0.42, 'trompeta': 0.42, 'trompa': 0.4, 'caja': 0.34, 'subida': 0.4, 'frena': 0.4}
    seco = np.zeros((2, N))
    hum = np.zeros((2, N))
    for k, x in M.capas.items():
        seco += x * nivel[k]
        hum += x * nivel[k] * envio.get(k, 0.05)
    out = seco + convolve_st(hum, sala)[:, :N] * 0.55
    # silencios de los chistes: «stop talking,» y «Wait, how?»
    for t_a, t_b in ((W_STOP + 0.32, palabra("let's") - 0.04), (W_WAIT + 0.33, W_HOW + 0.1)):
        a, b = ns(t_a), ns(t_b)
        if b <= a:
            continue
        cola = out[:, a - ns(0.05):a].copy()
        out[:, a:b] = 0.0
        out[:, a - ns(0.05):a] = cola * np.linspace(1, 0, ns(0.05))[None, :]
    # pegamento de mezcla: saturación suave (el ritmo queda compacto debajo de la voz)
    pk = np.percentile(np.abs(out), 99.7) + 1e-9
    out = np.tanh(out / pk * 0.9) * pk
    # brillo: en el altavoz del móvil los graves no se oyen; lo que lleva el ritmo es la cítara, las palmas y el charles
    return out + hp(out, 2200) * 1.4


# ============================================================ efectos
S = np.zeros((2, N))
AMB = np.zeros((2, N))


def sfx(x, t, p=0.0, g=1.0):
    if 0 <= t < DUR:
        place(S, pan(x, p) if np.ndim(x) == 1 else x, t, g)


def impacto(t, g=1.0):
    r = r_()
    n = ns(0.9)
    tt_ = np.arange(n) / SR
    thump = lp(r.standard_normal(n), 180, 2) * np.exp(-tt_ / 0.09) * 1.4
    boom = np.sin(2 * np.pi * 52 * tt_ * (1 - 0.15 * tt_)) * np.exp(-tt_ / 0.25)
    crack = bp(r.standard_normal(n), 800, 5000, 1) * np.exp(-tt_ / 0.012) * 0.5
    sfx(fades(thump + boom + crack, 0.0005, 0.1), t - 0.01, 0.0, g)


def whoosh(t_pico, g=1.0, lento=False):
    d = 0.9 if lento else 0.55
    pk = 0.55 if lento else 0.3
    x = G.whoosh(d, r_(), peak=pk, f_lo=250 if lento else 400, f_hi=1500 if lento else 2600, tail=0.22)
    sfx(np.stack([x, np.roll(x, 90)]), t_pico - pk, 0.0, g)


def rueda(t0, t1, g=0.5, vel=1.0):
    """ruedas de madera sobre losas: rumor grave, golpecitos de las juntas y un chirrido del eje"""
    d = t1 - t0
    if d <= 0.1:
        return
    n = ns(d)
    r = r_()
    y = bp(colored(n, r, 1.0), 60, 420, 1) * 1.3
    t = 0.0
    while t < d - 0.06:
        i = ns(t)
        m = min(ns(0.05), n - i)
        y[i:i + m] += bp(r.standard_normal(m), 180, 1800, 1) * np.exp(-np.arange(m) / SR / 0.012) * r.uniform(0.7, 1.3)
        t += (0.075 + 0.02 * r.uniform()) / vel
    y += G.creak(d, r_(), rate0=70 * vel, rate1=120 * vel)[:n] * 0.35 if d > 0.3 else 0
    sfx(fades(y, 0.05, 0.12), t0, 0.0, g)


def engranajes(t0, t1, g=0.4, ritmo_=11.0):
    """dientes de madera que engranan: clac-clac regular"""
    t = t0
    k = 0
    while t < t1:
        sfx(G.clink(r_(), f0=520 + 130 * (k % 2), dur=0.05, bright=0.35), t, -0.15 + 0.3 * (k % 2), g)
        sfx(G.push_thump(r_()), t, 0.0, g * 0.22)
        t += 1 / ritmo_
        k += 1


def pasos(t0, t1, g=0.35, cad=7.0):
    t = t0
    k = 0
    while t < t1:
        sfx(G.stroll_step(r_(), scuff=0.4), t, 0.3 * (-1) ** k, g)
        t += 1 / cad
        k += 1


for t in P['tomas']:
    if t.get('entrada') in ('destello', 'corte'):
        whoosh(t['a'] / FPS, 0.9)
    elif t.get('entrada', 'fundido') == 'fundido' and t['a'] > 0:
        whoosh(t['a'] / FPS + 0.05, 0.5, lento=True)
    for z in t.get('zooms', []):
        whoosh(z['f'] / FPS + (0.1 if z.get('foco') else 0.18), 0.8 if z.get('foco') else 0.7)
    for l in t.get('lineas', []):
        whoosh(l['f'] / FPS + 0.06, 0.6)
        impacto(l['f'] / FPS + 0.03, 0.35)
    for gf in t.get('golpes', []):
        impacto(gf / FPS + 0.02, 0.5)
    if t.get('cifra'):
        impacto(t['cifra']['f'] / FPS + 0.03, 0.7)
    for ins in t.get('insertos', []):
        t0 = ins['a'] / FPS
        whoosh(t0 + 0.12, 0.75)
        if ins['tipo'] in ('papel', 'mapa', 'periodico', 'telegrama'):
            sfx(bp(G.rattle(0.35, r_(), density=30), 900, 7000), t0 + 0.02, 0.15, 0.3)
        for p_ in ins['pasos']:
            tp = p_['f'] / FPS
            if p_.get('sello'):
                sfx(G.hammer_hit(r_(), big=0.9), tp + 3 / FPS, 0.0, 0.5)
                impacto(tp + 3 / FPS, 0.45)
            elif p_.get('texto') and p_['f'] > ins['a'] + 3:
                whoosh(tp + 0.08, 0.35)

# el carro: gira en el gancho, funciona, izquierda, derecha, vuelta entera y en curva de noche
rueda(0.0, FIN['t1'], 0.5, 1.6)
pasos(0.0, FIN['t1'], 0.4, 8.0)
engranajes(T['t2'], FIN['t2'], 0.4)
rueda(W_WORKS - 0.35, W_WORKS + 0.5, 0.45)
rueda(577 / FPS, 597 / FPS, 0.6, 1.4)
rueda(611 / FPS, 631 / FPS, 0.6, 1.4)
rueda(640 / FPS, 680 / FPS, 0.6, 1.8)
rueda(722 / FPS, 800 / FPS, 0.45, 1.1)
# de la mano: cada vez más deprisa hasta «run!»
pasos(T['t15'] + 0.2, W_RUN - 0.4, 0.25, 5.0)
pasos(W_RUN - 0.4, FIN['t15'], 0.45, 9.5)
engranajes(T['t16'], W_BACK, 0.45, 9.0)
rueda(899 / FPS, 930 / FPS, 0.35)
# la estatua que se gira a mano: chirrido de madera y clac en su sitio
sfx(G.creak(0.45, r_(), rate0=90, rate1=170), 1082 / FPS, 0.1, 0.55)
sfx(G.hammer_hit(r_(), big=0.6), 1096 / FPS, 0.1, 0.35)
sfx(G.push_thump(r_()), 1096 / FPS, 0.1, 0.6)


def cama(t0, t1, kind):
    d = t1 - t0
    n = ns(d)
    r = r_()
    y = st(lp(colored(n, r, 1.0), 300)) * 0.1
    if kind in ('patio', 'campo', 'jardin'):
        y += st(G.breeze(d, r_(), level=0.45)) * 0.25
        y += st(G.bird_chirps(d, r_(), density=0.45)) * 0.28
        if kind != 'patio':
            y += st(G.bird_chirps(d, r_(), density=0.3, kind='blackbird')) * 0.25
        if kind == 'jardin':
            y += st(G.water_bed(d, r_(), close=0.4)) * 0.15
    if kind == 'noche':
        y += st(G.crickets(d, r_(), voices=4)) * 0.32
        y += st(G.breeze(d, r_(), level=0.25)) * 0.12
    if kind == 'corte':
        y += st(bp(colored(n, r_(), 1.0), 150, 900, 1)) * 0.12
        y += st(G.babble(d, r_(), 150, 1.0, rate=4.0, active=0.5)) * 0.06
    if kind == 'taller':
        y += st(lp(colored(n, r_(), 1.0), 260)) * 0.2
    edge = ns(0.25)
    env = np.ones(n)
    env[:edge] = np.linspace(0, 1, edge)
    env[-edge:] = np.linspace(1, 0, edge)
    place(AMB, y * env[None, :], t0)


def amb_de(t):
    if t['lugar'] != 'patio':
        return t['lugar']
    if t['hora'] == 'noche':
        return 'noche'
    return {9: 'jardin', 10: 'campo'}.get(t['variante'], 'patio')


AMBIENTE = {t['id']: amb_de(t) for t in P['tomas']}
grupos = []
for t in P['tomas']:
    k = AMBIENTE.get(t['id'], 'patio')
    if grupos and grupos[-1][2] == k and abs(grupos[-1][1] - t['a'] / FPS) < 0.02:
        grupos[-1][1] = t['b'] / FPS
    else:
        grupos.append([t['a'] / FPS, t['b'] / FPS, k])
for a, b, k in grupos:
    cama(a, b, k)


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
ka, kr = 1 - np.exp(-1 / (0.07 * ctrl)), 1 - np.exp(-1 / (0.45 * ctrl))
for i in range(nc):
    e += (va[i] - e) * (ka if va[i] > e else kr)
    env[i] = e
duck = dbg(np.interp(np.arange(N) / SR, np.arange(nc) / ctrl, -3.0 * env))
mus = mus * duck[None, :]
mus *= dbg(Lv - 3.5 - integrated(mus))  # más presente: la voz emocionada pide música con energía
amb = AMB * dbg(Lv - 20.0 - integrated(AMB))
efx = S * dbg(Lv - 10.0 - integrated(S))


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
mix[:, -ns(0.15):] *= np.linspace(1, 0, ns(0.15))[None, :]
write_wav(OUT, mix, 24)
base = os.path.splitext(OUT)[0]
for nombre, s in (('voz', VOZ), ('musica', mus), ('efectos', efx)):
    write_wav(f'{base}_{nombre}.wav', s * dbg(gan), 24)
print(f'voz {integrated(VOZ):.1f} | música {integrated(mus):.1f} | efectos {integrated(S * dbg(Lv - 10.0 - integrated(S))):.1f} | '
      f'ambiente {integrated(amb):.1f} LUFS (antes del master)')
print(f'mezcla {integrated(mix):.2f} LUFS, pico real {true_peak(mix):.2f} dBTP, {N / SR:.3f} s')
