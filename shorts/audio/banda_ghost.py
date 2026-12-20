# Banda sonora de "How Fake Tanks Fooled an Army" (paso 8 de la skill, opción A: todo sintetizado y original).
# Música original: marcha militar de los años 40 en si bemol mayor a 120 bpm (tuba en 1 y 3, acordes de trompas en 2 y
# 4, caja militar, trompeta con la melodía y glockenspiel); de noche, pizzicato que camina a escondidas en sol menor.
# Sigue la historia:
#   gancho (redoble y marcha; golpe en «balloons») | «Inflatable» (tres notas que suben) | «France, 1944» (golpe) |
#   «Their job?» de noche (pizzicato a escondidas) | «Rubber tanks POPPED» (marcha con glockenspiel, una nota por tanque)
#   | «blasted» (golpe) | la radio (a escondidas) | los ciclistas (marcha ligera; redoble de «lift» a «hands» y golpe) |
#   «Luckily… very strong» (fanfarria) | «Unluckily…» (silencio hasta «fake», golpe y trombón burlón tras «Rhine») |
#   el truco de magia (vibráfono, destellos en «magic» y «wave», «ta-chán» en «other») | remate (marcha completa y
#   acorde final en «years»).
# Efectos: whooshes de cortes, zooms e insertos; papel y sellos; compresor y aire del tanque que se infla; «bloop» de
# cada tanque que aparece; motores y orugas por la bocina; estática y morse; timbres de bicicleta; goma que cruje.
# Ambiente: frente de día (brisa, pájaros, campamento lejano), frente de noche (grillos), el Rin (agua y grillos),
# salón (silencio de sala).
# Mezcla como banda_trenes.py: voz al frente, música y efectos debajo (la música queda 5 dB y los efectos 4 dB bajo
# la voz mientras se habla); master -14 LUFS, pico <= -1 dBTP.
# Uso: python banda_ghost.py <carpeta del video> <salida.wav>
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
R = rng(1944)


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
# Marcha original en si bemol mayor a 120 bpm: tuba en 1 y 3, acordes de trompas en 2 y 4, caja militar, trompeta
# con la melodía y glockenspiel; para las escenas de noche, pizzicato que camina a escondidas en sol menor.
BPM = 120
Q = 60 / BPM
BAR = 4 * Q
TUBA = [(34, 41), (41, 36), (39, 34), (34, 41)]
ACORDES = [(62, 65, 70), (60, 65, 69), (63, 67, 70), (62, 65, 70)]
# melodía original (4 compases): (compás, tiempo, negras, midi)
MEL = [(0, 0, 1, 77), (0, 1, 0.5, 74), (0, 1.5, 0.5, 77), (0, 2, 2, 82),
       (1, 0, 1, 81), (1, 1, 1, 79), (1, 2, 2, 77),
       (2, 0, 1, 75), (2, 1, 0.5, 79), (2, 1.5, 0.5, 75), (2, 2, 2, 72),
       (3, 0, 1, 74), (3, 1, 1, 77), (3, 2, 2, 70)]
# pizzicato a escondidas (sol menor): corcheas con silencios
SIGILO = [(43, None, 50, None, 46, 50, 43, None), (41, None, 48, None, 45, 48, 41, None),
          (39, None, 46, None, 43, 46, 39, None), (38, None, 45, 43, 42, None, 38, None)]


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


def caja(t, vel=0.5):
    M.add('caja', I.snare(vel, r_()), t, 0.15)


def redoble(t0, t1, v0, v1):
    for t, v in I.snare_roll(t0, t1, v0, v1, r_(), rate=26):
        M.add('caja', I.snare(v, r_(), dur=0.18, buzz=True), t, 0.15)


def marcha(t0, t1, vel=1.0, capas=('tuba', 'acordes', 'caja', 'trompeta'), desde=0):
    k = desde
    t = t0
    while t < t1 - 0.05:
        b = k % 4
        for i, m in enumerate(TUBA[b]):
            tb = t + i * 2 * Q
            if 'tuba' in capas and tb < t1:
                M.add('tuba', I.brass(F(m), Q * 0.8, 0.7 * vel, r_(), 'tuba'), tb, -0.1)
        if 'acordes' in capas:
            for beat in (1, 3):
                ta = t + beat * Q
                if ta < t1:
                    for j, m in enumerate(ACORDES[b]):
                        M.add('acordes', I.brass(F(m), Q * 0.45, 0.35 * vel, r_(), 'soft'), ta + j * 0.004, -0.3 + 0.3 * j)
        if 'caja' in capas:
            for dt, v in ((0, 0.55), (Q * 1.5, 0.3), (Q * 1.75, 0.35), (Q * 2, 0.45), (Q * 3, 0.4), (Q * 3.5, 0.3)):
                if t + dt < t1:
                    caja(t + dt, v * vel)
        if 'trompeta' in capas or 'glock' in capas:
            for (c, beat, d, m) in MEL:
                tn = t + beat * Q
                if c == b and tn < t1:
                    if 'trompeta' in capas:
                        M.add('trompeta', I.brass(F(m), min(d * Q * 0.9, t1 - tn), 0.5 * vel, r_(), 'horn'), tn, 0.1)
                    if 'glock' in capas:
                        M.add('glock', I.glock(F(m + 12), 0.35 * vel, r_(), dur=1.0), tn, 0.25)
        k += 1
        t += BAR
    return t


def sigilo(t0, t1, vel=1.0, desde=0):
    """pizzicato que camina de puntillas y escobillas"""
    k = desde
    t = t0
    while t < t1 - 0.05:
        for i, m in enumerate(SIGILO[k % 4]):
            te = t + i * Q / 2
            if m is None or te >= t1:
                continue
            M.add('pizz', I.pluck(F(m), (0.7 if i % 2 == 0 else 0.5) * vel, r_(), dur=0.35, bright=0.35), te, -0.15)
        for beat in (1, 3):
            if t + beat * Q < t1:
                M.add('escobillas', I.brush(0.3 * vel, r_()), t + beat * Q, 0.25)
        k += 1
        t += BAR


def golpe(t, m=(34, 41), vel=0.8):
    for i, n in enumerate(m):
        M.add('stab', I.brass(F(n + 12), 0.5, vel - 0.1 * i, r_(), 'stab', fall=-2), t + i * 0.004, -0.1 + 0.2 * i)
    M.add('tim', I.timpani(F(46), vel + 0.1, r_()), t, 0.0)
    M.add('tim', I.cymbal(0.4 * vel, r_(), dur=1.4), t + 0.005, 0.1)


def wahwah(t, vel=0.45):
    """trombón burlón que cae: «ups»"""
    for k, m in enumerate((53, 52, 51, 50)):
        M.add('acordes', I.brass(F(m), 0.32 if k < 3 else 0.9, vel, r_(), 'soft', fall=-3 if k == 3 else 0), t + k * 0.34, 0.1)


def fanfarria(t, vel=0.6):
    """«ta-chán» de trompetas: tresillo y nota larga"""
    for k, (m, d) in enumerate(((70, 0.09), (70, 0.09), (70, 0.09), (77, 0.7))):
        for j, iv in enumerate((0, 4, 7)):
            M.add('trompeta', I.brass(F(m + iv), d, vel, r_(), 'stab'), t + k * 0.11 + j * 0.003, -0.25 + 0.25 * j)


def destello(t, vel=0.5, sube=True):
    """brillo de magia: arpegio rápido de vibráfono y glockenspiel"""
    notas = (82, 86, 89, 94, 98) if sube else (98, 94, 89, 86, 82)
    for k, m in enumerate(notas):
        M.add('glock', I.glock(F(m), vel * (0.6 + 0.1 * k), r_(), dur=1.4), t + k * 0.05, -0.3 + 0.15 * k)
        M.add('vibes', I.vibes(F(m - 12), vel * 0.6, r_(), dur=1.6), t + k * 0.05, 0.3 - 0.15 * k)


T_BALLOONS = palabra('balloons')
T_INFLAT = palabra('inflatable')
T_FRANCE = palabra('france')
T_GHOST = palabra('ghost')
T_THEIR = palabra('their')
T_FAKE1 = palabra('fake')
T_THERE = palabra('there', T_FAKE1)
T_RUBBER = palabra('rubber')
T_SPEAKERS = palabra('speakers')
T_BLASTED = palabra('blasted')
T_MILES = palabra('miles')
T_EVEN = palabra('even')
T_FAKE2 = palabra('fake', T_EVEN)
T_THEN = palabra('then')
T_LIFT = palabra('lift')
T_HANDS = palabra('hands')
T_LUCK = palabra('luckily')
T_SHRUG = palabra('shrugged')
T_STRONG = palabra('strong')
T_UNLUCK = palabra('unluckily')
T_FAKE3 = palabra('fake', T_UNLUCK)
T_RHINE = palabra('rhine')
T_HERES = palabra("here's")
T_MAGIC = palabra('magic')
T_WAVE = palabra('wave')
T_OTHER = palabra('other')
T_THOSE = palabra('those')
T_SAVED = palabra('saved')
T_SECRET = palabra('secret')
T_YEARS = palabra('years')
T_INFLA = (4.0, 5.5)
T_POP = (13.05, 13.4, 13.62, 13.82, 14.05)

# gancho: redoble y marcha desde el primer cuadro; golpe en «balloons»
redoble(0.0, 0.45, 0.15, 0.6)
fin = marcha(0.45, T_THEIR - 0.15, vel=0.9)
golpe(T_BALLOONS - 0.02, (34, 41), 0.85)
# «Inflatable tanks»: tres notas de glockenspiel que suben mientras se infla
for k, m in enumerate((82, 86, 89)):
    M.add('glock', I.glock(F(m), 0.4, r_(), dur=1.2), T_INFLA[0] + 0.15 + k * 0.45, 0.2)
golpe(T_FRANCE - 0.02, (34, 41), 0.6)
# de noche: «Their job? Fake an army that wasn't there.» a escondidas
sigilo(T_THEIR - 0.1, T_RUBBER - 0.05, 0.9)
M.add('pad', I.pad([F(43), F(50)], T_RUBBER - T_THEIR, 0.2, r_(), att=0.2, rel=0.3, warm=500), T_THEIR - 0.1)
# «Rubber tanks POPPED up overnight!»: la marcha vuelve con glockenspiel; una nota por tanque que aparece
marcha(T_RUBBER - 0.05, T_EVEN - 0.1, vel=0.8, capas=('tuba', 'acordes', 'caja', 'glock'), desde=1)
for k, t in enumerate(T_POP):
    M.add('glock', I.glock(F((82, 84, 86, 87, 89)[k]), 0.45, r_(), dur=0.8), t, -0.2 + 0.1 * k)
golpe(T_BLASTED - 0.02, (34, 41), 0.85)
# la radio de noche: a escondidas otra vez
sigilo(T_EVEN - 0.1, T_THEN - 0.05, 0.8, desde=2)
# los ciclistas: marcha ligera; redoble que crece de «lift» a «hands» y golpe
marcha(T_THEN - 0.05, T_LIFT, vel=0.7, capas=('tuba', 'acordes', 'glock'))
M.add('pad', I.pad([F(46), F(53), F(58)], T_HANDS - T_LIFT, 0.22, r_(), att=0.8, rel=0.2, warm=800), T_LIFT)
redoble(T_LIFT, T_HANDS - 0.04, 0.15, 0.8)
golpe(T_HANDS - 0.02, (34, 41), 0.9)
# «Luckily… Americans are very strong.»: tuba que presume y fanfarria en «strong»
marcha(T_LUCK - 0.05, T_UNLUCK - 0.1, vel=0.75, capas=('tuba', 'acordes', 'caja'))
for k, m in enumerate((46, 44, 41)):
    M.add('pizz', I.pluck(F(m + 12), 0.5, r_(), dur=0.3, bright=0.5), T_SHRUG + 0.05 + k * 0.12, 0.2)
fanfarria(T_STRONG - 0.05, 0.55)
# «Unluckily…»: silencio hasta «fake», golpe y trombón burlón después de «Rhine»
golpe(T_FAKE3 - 0.02, (33, 40), 0.85)
M.add('pad', I.pad([F(43), F(46), F(50)], T_HERES - T_FAKE3, 0.2, r_(), att=0.1, rel=0.3, warm=500), T_FAKE3)
wahwah(T_RHINE + 0.25, 0.42)
# el truco de magia: vibráfono misterioso, destellos en «magic» y «wave», «ta-chán» en «other»
M.add('pad', I.pad([F(58), F(62), F(65)], T_OTHER - T_HERES, 0.2, r_(), att=0.4, rel=0.4, warm=900,
                   trem=lambda t: 1 + 0.15 * np.sin(2 * np.pi * 4.5 * t)), T_HERES)
for k, m in enumerate((70, 74, 77, 81, 77, 74, 70, 74, 77, 81, 84, 81)):
    tv = T_HERES + 0.1 + k * Q / 2
    if tv < T_OTHER - 0.1:
        M.add('vibes', I.vibes(F(m), 0.35, r_(), dur=1.0), tv, -0.2 + 0.4 * (k % 2))
destello(T_MAGIC - 0.03, 0.5)
destello(T_WAVE - 0.03, 0.45, sube=False)
fanfarria(T_OTHER - 0.05, 0.6)
# remate: la marcha completa y cálida; acorde final en «years»
marcha(T_THOSE - 0.1, T_YEARS, vel=0.85, capas=('tuba', 'acordes', 'caja', 'trompeta', 'glock'))
M.add('pad', I.pad([F(46), F(53), F(58), F(62)], DUR - T_THOSE, 0.22, r_(), att=0.6, rel=0.2, warm=900), T_THOSE)
for j, m in enumerate((58, 62, 65, 70)):
    M.add('trompeta', I.brass(F(m), DUR - T_YEARS, 0.45, r_(), 'horn'), T_YEARS - 0.02 + j * 0.004, -0.3 + 0.2 * j)
M.add('tim', I.timpani(F(46), 0.7, r_()), T_YEARS - 0.02, 0.0)
M.add('tim', I.cymbal(0.4, r_(), dur=1.4), T_YEARS - 0.01, 0.1)


def mezcla_musica():
    sala = make_ir(1.4, 7, hf=0.6)
    envio = {'tuba': 0.12, 'pizz': 0.2, 'trompeta': 0.3, 'acordes': 0.25, 'caja': 0.18, 'glock': 0.45, 'stab': 0.2,
             'tim': 0.15, 'pad': 0.3, 'vibes': 0.4, 'escobillas': 0.15, 'pifano': 0.35}
    nivel = {'tuba': 0.55, 'pizz': 0.5, 'trompeta': 0.42, 'acordes': 0.3, 'caja': 0.32, 'glock': 0.45, 'stab': 0.4,
             'tim': 0.5, 'pad': 0.42, 'vibes': 0.45, 'escobillas': 0.35, 'pifano': 0.38}
    seco = np.zeros((2, N))
    hum = np.zeros((2, N))
    for k, x in M.capas.items():
        seco += x * nivel[k]
        hum += x * nivel[k] * envio[k]
    seco += convolve_st(hum, sala)[:, :N] * 0.6
    out = seco
    # silencio de «Unluckily…» a «fake»
    for t_a, t_b in ((T_UNLUCK - 0.05, T_FAKE3 - 0.03),):
        a, b = ns(t_a), ns(t_b)
        if b <= a:
            continue
        cola = out[:, a - ns(0.05):a].copy()
        out[:, a:b] = 0.0
        out[:, a - ns(0.05):a] = cola * np.linspace(1, 0, ns(0.05))[None, :]
    return out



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


def inflado(t0, t1, g=0.5):
    """aire del compresor que entra en la goma: soplido que sube de tono, con el motor que traquetea debajo"""
    d = t1 - t0
    n = ns(d)
    r = r_()
    tt_ = np.arange(n) / SR
    u = tt_ / d
    aire = np.zeros(n)
    for k in range(6):
        a, b = k * n // 6, (k + 1) * n // 6
        aire[a:b] = bp(r.standard_normal(b - a), 1200 + 2200 * k / 6, 5000 + 2500 * k / 6, 1)
    aire *= (0.3 + 0.7 * u) * (1 - np.exp(-tt_ / 0.05))
    motor = np.sin(2 * np.pi * 48 * tt_) * (0.6 + 0.4 * np.sign(np.sin(2 * np.pi * 9 * tt_)))
    motor = lp(motor + 0.3 * r.standard_normal(n), 400, 2) * 0.5
    sfx(fades(aire * 0.6 + motor, 0.05, 0.15), t0, -0.25, g)
    # la goma que se estira: chirrido que sube
    sfx(fades(bp(G.creak(min(d, 1.2), r_(), rate0=160, rate1=320), 400, 4000), 0.05, 0.2), t0 + d * 0.4, 0.2, g * 0.6)


def pop_goma(t, g=0.6, k=0):
    """un tanque de goma que se infla de golpe: «bloop» grave que sube, golpe de aire y rebote"""
    r = r_()
    n = ns(0.45)
    tt_ = np.arange(n) / SR
    f = 110 + 260 * (1 - np.exp(-tt_ / 0.05))
    bl = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt_ / 0.12)
    aire = bp(r.standard_normal(n), 300, 3000, 1) * np.exp(-tt_ / 0.025) * 0.7
    sfx(fades(bl + aire, 0.001, 0.08), t - 0.01, -0.4 + 0.2 * k, g)
    sfx(G.push_thump(r_()), t + 0.02, -0.4 + 0.2 * k, g * 0.6)


def tanque_por_altavoz(t0, t1, g=0.5):
    """motores y cadenas de tanque grabados, sonando por la bocina: graves de motor, chirrido y clanc de las orugas"""
    d = t1 - t0
    n = ns(d)
    r = r_()
    tt_ = np.arange(n) / SR
    f0 = 34 + 4 * np.sin(2 * np.pi * 0.4 * tt_)
    ph = np.cumsum(f0) / SR * 2 * np.pi
    motor = sum(np.sin(k * ph + r.uniform(0, 6)) / k ** 0.7 for k in range(1, 18))
    motor *= 1 + 0.35 * np.sin(2 * np.pi * 11 * tt_)
    clanc = np.zeros(n)
    for k in range(int(d * 7)):
        i = ns(k / 7 + r.uniform(0, 0.02))
        m = min(ns(0.05), n - i)
        if m > 0:
            clanc[i:i + m] += bp(r.standard_normal(m), 1500, 6000, 1) * np.exp(-np.arange(m) / SR / 0.01)
    chirr = bp(G.creak(d, r_(), rate0=700, rate1=900), 1800, 6000) * 0.3
    y = motor * 0.25 + clanc * 0.6 + chirr
    # la bocina: banda de 150 a 3500 Hz, un poco saturada
    y = np.tanh(bp(y, 150, 3500, 2) * 2.0) * 0.6
    sfx(fades(y, 0.08, 0.3), t0, -0.3, g)


def radio_estatica(t0, t1, g=0.4):
    d = t1 - t0
    n = ns(d)
    r = r_()
    tt_ = np.arange(n) / SR
    est = bp(r.standard_normal(n), 1500, 7000, 1) * (0.25 + 0.2 * (np.abs(lp(r.standard_normal(n), 6)) > 0.8))
    cr = np.zeros(n)
    for k in range(int(d * 30)):
        i = int(r.uniform(0, n - ns(0.004)))
        cr[i:i + ns(0.003)] += r.uniform(-1, 1)
    sfx(fades(est + cr * 0.4, 0.03, 0.08), t0, 0.25, g)
    # morse: pitidos de 700 Hz (punto y raya)
    t = t0 + 0.15
    for s in '-.-..--.':
        dd = 0.06 if s == '.' else 0.18
        x = np.sin(2 * np.pi * 700 * np.arange(ns(dd)) / SR) * 0.35
        sfx(fades(x, 0.004, 0.004), t, 0.3, g)
        t += dd + 0.06
        if t > t1 - 0.2:
            break


def timbre_bici(t, g=0.4, p=-0.3):
    """timbre de bicicleta: campanita metálica golpeada dos veces muy rápido («ring-ring»)"""
    for k in range(2):
        r = r_()
        n = ns(0.6)
        tt_ = np.arange(n) / SR
        y = sum(a * np.sin(2 * np.pi * f * tt_ + r.uniform(0, 6)) * np.exp(-tt_ / d)
                for f, a, d in ((2730, 1.0, 0.3), (2795, 0.8, 0.28), (5480, 0.4, 0.12), (8100, 0.2, 0.06)))
        y = y * (1 + 0.4 * np.sin(2 * np.pi * 26 * tt_))
        sfx(fades(y * 0.4, 0.001, 0.1), t + k * 0.14, p, g)


def chirrido_goma(t, g=0.35, p=0.2):
    sfx(fades(bp(G.creak(0.35, r_(), rate0=260, rate1=420), 500, 5000), 0.01, 0.1), t, p, g)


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

# «balloons»: goma que chirría
chirrido_goma(T_BALLOONS + 0.2, 0.35)
# el tanque que se infla (T_INFLA) con el compresor
inflado(T_INFLA[0] - 0.1, T_INFLA[1] + 0.25, 0.55)
# los tanques que aparecen de golpe
for k, t in enumerate(T_POP):
    pop_goma(t, 0.6, k)
# el altavoz: motores y orugas de tanque desde «blasted» hasta que entra la radio
tanque_por_altavoz(T_BLASTED - 0.05, TOMAS['t7']['a'] / FPS + 0.1, 0.55)
# la radio: estática y morse
radio_estatica(TOMAS['t7']['a'] / FPS + 0.05, TOMAS['t8']['a'] / FPS - 0.05, 0.4)
# los ciclistas: timbre al entrar; la goma que cruje cuando la levantan
timbre_bici(TOMAS['t8']['a'] / FPS + 0.35, 0.4, -0.35)
chirrido_goma(T_LIFT + 0.1, 0.35)
chirrido_goma(T_HANDS + 0.25, 0.3, -0.2)
# «shrugged»: el ciclista toca el timbre, confundido
timbre_bici(T_SHRUG + 0.6, 0.25, -0.4)
# el mago: «puf» de humo en «wave» y aplauso corto del niño en «other»
whoosh(T_WAVE + 0.15, 0.6)
sfx(G.applause(1.2, r_(), people=4), T_OTHER + 0.25, 0.2, 0.35)


def cama(t0, t1, kind):
    d = t1 - t0
    n = ns(d)
    r = r_()
    y = st(lp(colored(n, r, 1.0), 300)) * 0.1
    if kind == 'frente_dia':
        y += st(G.breeze(d, r_(), level=0.6)) * 0.3
        y += st(G.bird_chirps(d, r_(), density=0.35)) * 0.25
        # campamento lejano: voces sueltas
        y += st(lp(G.babble(d, r_(), base=120, scale=1.0, active=0.3), 1500)) * 0.05
    if kind == 'frente_noche':
        y += st(G.crickets(d, r_(), voices=3)) * 0.3
        y += st(G.breeze(d, r_(), level=0.3)) * 0.2
    if kind == 'rin':
        y += st(G.water_bed(d, r_(), close=0.6, slosh_rate=0.5)) * 0.45
        y += st(G.crickets(d, r_(), voices=2)) * 0.2
    if kind == 'salon':
        y += st(lp(colored(n, r_(), 1.0), 500)) * 0.08
    edge = ns(0.25)
    env = np.ones(n)
    env[:edge] = np.linspace(0, 1, edge)
    env[-edge:] = np.linspace(1, 0, edge)
    place(AMB, y * env[None, :], t0)


def amb_de(t):
    if t['lugar'] == 'frente':
        return 'frente_noche' if t['hora'] == 'noche' else 'frente_dia'
    return t['lugar']


AMBIENTE = {t['id']: amb_de(t) for t in P['tomas']}
grupos = []
for t in P['tomas']:
    k = AMBIENTE.get(t['id'], 'salon')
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
mus *= dbg(Lv - 6.5 - integrated(mus))  # más presente: la voz emocionada pide música con energía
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
print(f'balloons {T_BALLOONS:.2f} | blasted {T_BLASTED:.2f} | hands {T_HANDS:.2f} | fake {T_FAKE3:.2f} | other {T_OTHER:.2f} | years {T_YEARS:.2f}')
