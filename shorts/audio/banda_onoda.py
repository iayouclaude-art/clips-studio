# Banda sonora de "The Soldier Who Fought for 29 Years After the War" (paso 8 de la skill, opción A: todo
# sintetizado y original).
# Música original en la menor con escala japonesa (la, si, do, mi, fa) a 100 bpm: ostinato de cuerda pulsada tipo koto,
# tambor grave tipo taiko en 1 y 3, flauta de bambú con la melodía y caja militar cuando habla de órdenes; de noche,
# pizzicato a escondidas. Sigue la historia:
#   gancho (taiko y koto; golpe en «1974») | «Everyone told him…» (el koto se planta: notas tercas) | «In 1944» (golpe)
#   y la flauta con la melodía; redoble de «orders» a «surrender» y golpe | «leaflets» (avión; destello en «over») |
#   «studied…» (suspenso) y golpe en «fake» | de noche: periódicos y cartas (a escondidas), golpe chico en «Fake too» |
#   el viajero (cajita de música saltarina; una nota por cosa que busca) | «Luckily… first» («ta-chán») |
#   «Unluckily…» (silencio hasta «refused», golpe) | la librería (cajita de música; caja registradora en «selling») |
#   el vuelo y la orden (avión; redoble de «order» a «stop» y golpe) | remate (tema completo y cálido, golpe en «29»,
#   acorde final en «perfectly»).
# Efectos: whooshes de cortes, zooms e insertos; papel y sellos; avión de hélice que pasa; octavillas que revolotean;
# fuego que crepita; el fusil que se entrega (madera y metal); páginas y caja registradora en la librería.
# Ambiente: selva de día (pájaros tropicales, chicharras, brisa), selva de noche (grillos, ranas, fuego), librería
# (silencio de tienda).
# Mezcla como banda_ghost.py: voz al frente, música 5 dB y efectos 4 dB bajo la voz mientras se habla; master
# -14 LUFS, pico <= -1 dBTP.
# Uso: python banda_onoda.py <carpeta del video> <salida.wav>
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
R = rng(1974)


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
BPM = 100
Q = 60 / BPM
BAR = 4 * Q
# ostinato de koto (corcheas) sobre la menor japonesa; cada compás cambia un poco
KOTO = [(57, 64, 65, 64, 57, 59, 60, 59), (57, 64, 65, 69, 65, 64, 60, 59),
        (53, 60, 64, 65, 64, 60, 57, 60), (52, 59, 60, 64, 59, 57, 56, 52)]
BAJO = [45, 45, 41, 40]
# melodía de flauta (4 compases): (compás, tiempo, negras, midi)
MEL = [(0, 0, 1.5, 76), (0, 1.5, 0.5, 77), (0, 2, 1, 76), (0, 3, 1, 72),
       (1, 0, 1, 71), (1, 1, 1, 72), (1, 2, 2, 69),
       (2, 0, 1, 72), (2, 1, 1, 76), (2, 2, 1, 77), (2, 3, 1, 81),
       (3, 0, 1.5, 80), (3, 1.5, 0.5, 76), (3, 2, 2, 76)]
SIGILO = [(45, None, 52, None, 48, 52, 45, None), (41, None, 48, None, 45, 48, 41, None),
          (40, None, 47, None, 44, 47, 40, None), (45, None, 52, 48, 47, None, 45, None)]
# cajita de música saltarina para el viajero y la librería (do mayor, para que suene a otra época)
SALTA = [(0, 0.5, 84), (0.5, 0.5, 88), (1, 0.5, 91), (1.5, 0.5, 88), (2, 1, 86), (3, 1, 83),
         (4, 0.5, 84), (4.5, 0.5, 86), (5, 0.5, 88), (5.5, 0.5, 91), (6, 2, 96)]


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


def taiko(t, vel=0.7, m=33):
    M.add('taiko', I.timpani(F(m), vel, r_(), dur=1.0), t, -0.05)


def caja(t, vel=0.5):
    M.add('caja', I.snare(vel, r_()), t, 0.15)


def redoble(t0, t1, v0, v1):
    for t, v in I.snare_roll(t0, t1, v0, v1, r_(), rate=24):
        M.add('caja', I.snare(v, r_(), dur=0.18, buzz=True), t, 0.15)


def koto(t0, t1, vel=1.0, capas=('koto', 'taiko', 'bajo'), desde=0, flauta=False):
    k = desde
    t = t0
    while t < t1 - 0.05:
        b = k % 4
        if 'koto' in capas:
            for i, m in enumerate(KOTO[b]):
                te = t + i * Q / 2
                if te < t1:
                    M.add('koto', I.pluck(F(m + 12), (0.6 if i % 4 == 0 else 0.42) * vel, r_(), dur=0.7, bright=0.75,
                                          pos=0.1), te, -0.25 + 0.06 * i)
        if 'taiko' in capas:
            for dt, v in ((0, 0.75), (2 * Q, 0.55), (3.5 * Q, 0.35)):
                if t + dt < t1:
                    taiko(t + dt, v * vel)
        if 'bajo' in capas:
            M.add('bajo', I.pluck(F(BAJO[b]), 0.6 * vel, r_(), dur=min(BAR, t1 - t), bright=0.2), t, 0.0)
        if 'caja' in capas:
            for dt, v in ((Q, 0.35), (3 * Q, 0.4), (3.5 * Q, 0.25)):
                if t + dt < t1:
                    caja(t + dt, v * vel)
        if flauta:
            for (c, beat, d, m) in MEL:
                tn = t + beat * Q
                if c == b and tn < t1:
                    M.add('flauta', I.fife(F(m - 12), min(d * Q * 0.95, t1 - tn), 0.5 * vel, r_()), tn, 0.15)
        k += 1
        t += BAR
    return t


def sigilo(t0, t1, vel=1.0, desde=0):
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


def salta(t0, t1, vel=1.0, q=0.27):
    """cajita de música que salta (corcheas rápidas)"""
    t = t0
    while t < t1 - 0.05:
        for (b, d, m) in SALTA:
            tn = t + b * q
            if tn < t1:
                M.add('cajita', I.musicbox(F(m), 0.45 * vel, r_(), dur=1.0), tn, 0.2)
        for b in range(0, 8, 2):
            if t + b * q < t1:
                M.add('pizz', I.pluck(F((48, 55, 52, 55)[b // 2]), 0.5 * vel, r_(), dur=0.3, bright=0.4), t + b * q, -0.2)
        t += 8 * q


def golpe(t, m=(45, 52), vel=0.8):
    for i, n in enumerate(m):
        M.add('stab', I.brass(F(n + 12), 0.5, vel - 0.1 * i, r_(), 'stab', fall=-2), t + i * 0.004, -0.1 + 0.2 * i)
    taiko(t, vel + 0.1, 33)
    M.add('tim', I.cymbal(0.4 * vel, r_(), dur=1.4), t + 0.005, 0.1)


def wahwah(t, vel=0.45):
    for k, m in enumerate((52, 51, 50, 49)):
        M.add('acordes', I.brass(F(m), 0.3 if k < 3 else 0.85, vel, r_(), 'soft', fall=-3 if k == 3 else 0), t + k * 0.32, 0.1)


def fanfarria(t, vel=0.6):
    for k, (m, d) in enumerate(((69, 0.09), (69, 0.09), (69, 0.09), (76, 0.7))):
        for j, iv in enumerate((0, 3, 7)):
            M.add('trompeta', I.brass(F(m + iv), d, vel, r_(), 'stab'), t + k * 0.11 + j * 0.003, -0.25 + 0.25 * j)


def destello(t, vel=0.5, sube=True):
    notas = (81, 84, 88, 93, 96) if sube else (96, 93, 88, 84, 81)
    for k, m in enumerate(notas):
        M.add('glock', I.glock(F(m), vel * (0.6 + 0.1 * k), r_(), dur=1.4), t + k * 0.05, -0.3 + 0.15 * k)


T_1974 = palabra('1974')
T_EVERY = palabra('everyone')
T_IN44 = palabra('in', 6.0)
T_1944 = palabra('1944')
T_ORDERS = palabra('orders')
T_SURR = palabra('surrender')
T_IN45 = palabra('in', T_SURR)
T_PLANES = palabra('planes')
T_OVER = palabra('over', T_PLANES)
T_ONODA2 = palabra('onoda', T_OVER)
T_STUDIED = palabra('studied')
T_FAKE1 = palabra('fake')
T_THEN = palabra('then', T_FAKE1)
T_FAKE2 = palabra('fake', T_THEN)
T_DECADES = palabra('decades')
T_ONODA3 = palabra('onoda', T_DECADES)
T_PANDA = palabra('panda')
T_SNOW = palabra('snowman')
T_LUCK = palabra('luckily')
T_FIRST = palabra('first')
T_UNLUCK = palabra('unluckily')
T_REFUSED = palabra('refused')
T_ONLY = palabra('only')
T_STOP1 = palabra('stop', T_ONLY)
T_HERES = palabra("here's")
T_SELLING = palabra('selling')
T_BOOKS = palabra('books')
T_SO = palabra('so', T_BOOKS)
T_FLEW = palabra('flew')
T_ORDER = palabra('order', T_FLEW)
T_STOP2 = palabra('stop', T_ORDER)
T_ONODA9 = palabra('onoda', T_STOP2)
T_RIFLE = palabra('rifle')
T_29 = palabra('29')
T_WORKED = palabra('worked')
T_PERF = palabra('perfectly')

# gancho: taiko y koto desde el primer cuadro; golpe en «1974»
taiko(0.0, 0.8)
koto(0.0, T_EVERY - 0.1, vel=0.9)
golpe(T_1974 - 0.02, (45, 52), 0.85)
# «Everyone told him. He just didn't believe them.»: el koto se planta, notas tercas
koto(T_EVERY - 0.1, T_IN44 - 0.05, vel=0.75, capas=('koto', 'bajo'), desde=1)
for k in range(3):
    M.add('stab', I.brass(F(45 + 12), 0.25, 0.45, r_(), 'stab'), palabra('believe') + k * 0.2, 0.0)
# «In 1944…»: golpe y flauta con la melodía; redoble de «orders» a «surrender» y golpe
golpe(T_1944 - 0.02, (45, 52), 0.7)
koto(T_IN44 - 0.05, T_ORDERS - 0.05, vel=0.85, flauta=True)
redoble(T_ORDERS, T_SURR - 0.04, 0.15, 0.8)
golpe(T_SURR - 0.02, (45, 52), 0.9)
# «In 1945, planes dropped leaflets: the war is over!»: koto ligero y destello en «over»
koto(T_IN45 - 0.05, T_ONODA2 - 0.1, vel=0.7, capas=('koto', 'bajo'), desde=2)
destello(T_OVER - 0.03, 0.5)
# «Onoda studied them…»: suspenso (pad y pizzicato lento); golpe en «fake» y trombón burlón
M.add('pad', I.pad([F(45), F(52), F(53)], T_FAKE1 - T_ONODA2, 0.22, r_(), att=0.3, rel=0.2, warm=600), T_ONODA2 - 0.1)
for k, m in enumerate((57, 60, 59, 57)):
    M.add('pizz', I.pluck(F(m), 0.45, r_(), dur=0.4, bright=0.3), T_ONODA2 + 0.1 + k * 0.55, 0.0)
golpe(T_FAKE1 - 0.02, (44, 51), 0.85)
wahwah(T_FAKE1 + 0.45, 0.4)
# de noche: periódicos, cartas y fotos, a escondidas; golpe chico en «Fake too»
sigilo(T_THEN - 0.1, T_FAKE2 - 0.05, 0.85)
M.add('pad', I.pad([F(45), F(52)], T_DECADES - T_THEN, 0.2, r_(), att=0.2, rel=0.3, warm=500), T_THEN - 0.1)
golpe(T_FAKE2 - 0.02, (44, 51), 0.6)
# «Decades later, a traveler…»: cajita de música saltarina; una nota por cosa que busca
salta(T_DECADES - 0.05, T_LUCK - 0.1, 0.9)
for t_, m in ((T_ONODA3, 88), (T_PANDA, 91), (T_SNOW, 96)):
    M.add('glock', I.glock(F(m), 0.55, r_(), dur=1.2), t_ - 0.02, 0.2)
# «Luckily, he found Onoda first.»: koto alegre y «ta-chán» en «first»
koto(T_LUCK - 0.05, T_UNLUCK - 0.1, vel=0.75, capas=('koto', 'taiko'), desde=0)
fanfarria(T_FIRST - 0.05, 0.55)
# «Unluckily…»: silencio hasta «refused», golpe; de noche, pad grave y pizzicato a escondidas
golpe(T_REFUSED - 0.02, (44, 51), 0.85)
M.add('pad', I.pad([F(40), F(47), F(52)], T_HERES - T_REFUSED, 0.22, r_(), att=0.1, rel=0.3, warm=500), T_REFUSED)
sigilo(T_ONLY - 0.05, T_HERES - 0.1, 0.75, desde=1)
taiko(T_STOP1, 0.6)
# la librería: cajita de música tranquila; caja registradora en «selling»
salta(T_HERES - 0.05, T_SO - 0.1, 0.7, q=0.3)
destello(T_BOOKS - 0.03, 0.4, sube=False)
# el vuelo y la orden: koto con caja militar; redoble de «order» a «stop» y golpe
koto(T_SO - 0.05, T_ORDER - 0.05, vel=0.8, capas=('koto', 'taiko', 'bajo', 'caja'), desde=2)
redoble(T_ORDER, T_STOP2 - 0.04, 0.15, 0.85)
golpe(T_STOP2 - 0.02, (45, 52), 0.9)
M.add('pad', I.pad([F(45), F(52), F(57)], T_ONODA9 - T_STOP2, 0.2, r_(), att=0.2, rel=0.3, warm=600), T_STOP2)
# remate: el tema completo y cálido; golpe en «29» y acorde final en «perfectly»
koto(T_ONODA9 - 0.1, T_PERF, vel=0.85, flauta=True)
M.add('pad', I.pad([F(45), F(52), F(57), F(60)], DUR - T_ONODA9, 0.22, r_(), att=0.6, rel=0.2, warm=900), T_ONODA9)
golpe(T_29 - 0.02, (45, 52), 0.8)
for j, m in enumerate((57, 60, 64, 69)):
    M.add('trompeta', I.brass(F(m), DUR - T_PERF, 0.42, r_(), 'horn'), T_PERF - 0.02 + j * 0.004, -0.3 + 0.2 * j)
taiko(T_PERF - 0.02, 0.8)
M.add('tim', I.cymbal(0.4, r_(), dur=1.4), T_PERF - 0.01, 0.1)
M.add('glock', I.glock(F(93), 0.5, r_(), dur=1.4), T_PERF + 0.35, 0.3)


def mezcla_musica():
    sala = make_ir(1.4, 7, hf=0.6)
    envio = {'koto': 0.25, 'taiko': 0.2, 'bajo': 0.1, 'flauta': 0.4, 'caja': 0.18, 'pizz': 0.2, 'escobillas': 0.15,
             'cajita': 0.4, 'glock': 0.45, 'stab': 0.2, 'tim': 0.15, 'pad': 0.3, 'acordes': 0.25, 'trompeta': 0.3}
    nivel = {'koto': 0.45, 'taiko': 0.6, 'bajo': 0.45, 'flauta': 0.45, 'caja': 0.32, 'pizz': 0.5, 'escobillas': 0.35,
             'cajita': 0.45, 'glock': 0.45, 'stab': 0.4, 'tim': 0.5, 'pad': 0.42, 'acordes': 0.3, 'trompeta': 0.42}
    seco = np.zeros((2, N))
    hum = np.zeros((2, N))
    for k, x in M.capas.items():
        seco += x * nivel[k]
        hum += x * nivel[k] * envio[k]
    seco += convolve_st(hum, sala)[:, :N] * 0.6
    out = seco
    # silencio de «Unluckily…» a «refused»
    for t_a, t_b in ((T_UNLUCK - 0.05, T_REFUSED - 0.03),):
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


def avion(t0, t1, g=0.5, p0=-0.8, p1=0.8):
    """avión de hélice que pasa: motor de pistones (armónicos de ~95 Hz), latido de la hélice, efecto Doppler"""
    d = t1 - t0
    n = ns(d)
    r = r_()
    tt_ = np.arange(n) / SR
    u = tt_ / d
    f0 = 95 * (1.04 - 0.08 / (1 + np.exp(-(u - 0.5) * 10)))
    ph = np.cumsum(f0) / SR * 2 * np.pi
    motor = sum(np.sin(k * ph + r.uniform(0, 6)) / k ** 0.8 for k in range(1, 14))
    motor *= 1 + 0.45 * np.sin(np.cumsum(f0 * 0.27) / SR * 2 * np.pi)
    motor = lp(motor + 0.4 * lp(r.standard_normal(n), 900), 1800, 2)
    env = np.exp(-((u - 0.5) / 0.32) ** 2)
    y = motor * env
    L = y * np.clip(0.5 - 0.5 * (p0 + (p1 - p0) * u), 0, 1) ** 0.5
    Rr = y * np.clip(0.5 + 0.5 * (p0 + (p1 - p0) * u), 0, 1) ** 0.5
    sfx(fades(np.stack([L, Rr]) * 0.35, 0.1, 0.3), t0, 0.0, g)


def octavillas(t0, t1, g=0.3):
    """papeles que revolotean: aleteos sueltos de papel"""
    r = r_()
    t = t0
    while t < t1:
        sfx(bp(G.rattle(0.18, r_(), density=40), 1500, 8000), t, r.uniform(-0.6, 0.6), g * r.uniform(0.5, 1))
        t += r.uniform(0.12, 0.35)


def fuego(t0, t1, g=0.5, p=0.35):
    """fuego que crepita: rumor grave y chasquidos sueltos"""
    d = t1 - t0
    n = ns(d)
    r = r_()
    y = lp(colored(n, r, 1.0), 300) * 0.35
    t = 0.05
    while t < d - 0.05:
        m = ns(0.03)
        i = ns(t)
        c = bp(r.standard_normal(m), 900, 4500, 1) * np.exp(-np.arange(m) / SR / 0.006) * r.uniform(0.3, 1.2)
        y[i:i + m] += c[:max(0, min(m, n - i))]
        t += r.exponential(0.09)
    sfx(fades(y, 0.25, 0.25), t0, p, g)


def fusil(t, g=0.6):
    """el fusil que se entrega: madera que toca la palma, la correa y el clic metálico del cerrojo"""
    sfx(G.push_thump(r_()), t, 0.15, g * 0.7)
    for k in range(2):
        sfx(G.clink(r_(), f0=2600 + 700 * k, dur=0.1, bright=0.8), t + 0.06 + k * 0.05, 0.2, g * 0.5)
    sfx(bp(G.rattle(0.2, r_(), density=25), 500, 4000), t + 0.03, 0.1, g * 0.3)


def caja_registradora(t, g=0.5):
    """«clin»: timbre de caja registradora y el cajón que sale"""
    for k, f in enumerate((2093.0, 2637.0)):
        sfx(I.triangle(0.5, r_(), dur=1.0, f=f), t + 0.15 + k * 0.01, 0.3, g * 0.5)
    r = r_()
    n = ns(0.25)
    cajon = bp(r.standard_normal(n), 300, 3000, 1) * np.linspace(1, 0.3, n)
    sfx(fades(cajon * 0.5, 0.01, 0.08), t, 0.3, g)
    sfx(G.push_thump(r_()), t + 0.25, 0.3, g * 0.6)


def paginas(t, g=0.3):
    for k in range(3):
        sfx(bp(G.rattle(0.15, r_(), density=35), 1200, 7000), t + k * 0.16, -0.3, g)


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

# los aviones de 1945 que sueltan las octavillas, y el que trae al librero
avion(T_IN45 - 0.4, T_ONODA2 + 0.3, 0.55)
octavillas(palabra('leaflets') - 0.1, TOMAS['t5']['b'] / FPS - 0.2, 0.28)
avion(T_SO - 0.3, T_ORDER + 0.3, 0.45, 0.8, -0.8)
# el fuego del escondite y del campamento
for tid in ('t1', 't6', 't7', 't8', 't9'):
    tm = TOMAS[tid]
    fuego(tm['a'] / FPS, tm['b'] / FPS, 0.45 if tm['hora'] == 'noche' else 0.3)
# la librería: páginas y caja registradora en «selling»
paginas(TOMAS['t10']['a'] / FPS + 0.3, 0.25)
caja_registradora(T_SELLING - 0.05, 0.5)
# el fusil que se entrega
fusil(T_RIFLE + 0.05, 0.6)
# el fusil que «aún funcionaba perfectamente»: el cerrojo hace clic en «worked»
sfx(G.clink(r_(), f0=3200, dur=0.12, bright=1.0), T_WORKED + 0.1, 0.25, 0.4)
sfx(G.clink(r_(), f0=2400, dur=0.12, bright=1.0), T_WORKED + 0.22, 0.25, 0.4)


def chicharras(d, r):
    n = ns(d)
    tt_ = np.arange(n) / SR
    y = np.zeros(n)
    for k in range(2):
        f = 4200 + 900 * k
        buzz = bp(r.standard_normal(n), f - 600, f + 600, 2)
        am = 0.5 + 0.5 * np.sin(2 * np.pi * (32 + 6 * k) * tt_)
        hinch = 0.4 + 0.6 * (0.5 + 0.5 * np.sin(2 * np.pi * (0.13 + 0.05 * k) * tt_ + r.uniform(0, 6)))
        y += buzz * am * hinch
    return y * 0.4


def ranas(d, r):
    n = ns(d)
    y = np.zeros(n)
    t = r.uniform(0.1, 0.6)
    while t < d - 0.3:
        m = ns(0.12)
        i = ns(t)
        tt_ = np.arange(m) / SR
        f = r.uniform(350, 520)
        cro = np.sin(2 * np.pi * f * tt_) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 40 * tt_))) * np.exp(-tt_ / 0.05)
        y[i:i + m] += lp(cro, 1500) * r.uniform(0.3, 0.8)
        t += r.uniform(0.4, 1.4)
    return y


def cama(t0, t1, kind):
    d = t1 - t0
    n = ns(d)
    r = r_()
    y = st(lp(colored(n, r, 1.0), 300)) * 0.1
    if kind == 'selva_dia':
        y += st(G.breeze(d, r_(), level=0.5)) * 0.25
        y += st(G.bird_chirps(d, r_(), density=0.5)) * 0.25
        y += st(G.bird_chirps(d, r_(), density=0.25, kind='blackbird')) * 0.2
        y += st(chicharras(d, r_())) * 0.12
    if kind == 'selva_noche':
        y += st(G.crickets(d, r_(), voices=4)) * 0.3
        y += st(ranas(d, r_())) * 0.2
        y += st(G.breeze(d, r_(), level=0.25)) * 0.15
    if kind == 'libreria':
        y += st(lp(colored(n, r_(), 1.0), 500)) * 0.08
    edge = ns(0.25)
    env = np.ones(n)
    env[:edge] = np.linspace(0, 1, edge)
    env[-edge:] = np.linspace(1, 0, edge)
    place(AMB, y * env[None, :], t0)


def amb_de(t):
    if t['lugar'] == 'selva':
        return 'selva_noche' if t['hora'] == 'noche' else 'selva_dia'
    return t['lugar']


AMBIENTE = {t['id']: amb_de(t) for t in P['tomas']}
grupos = []
for t in P['tomas']:
    k = AMBIENTE.get(t['id'], 'libreria')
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
mus *= dbg(Lv - 5.0 - integrated(mus))  # más presente: la voz emocionada pide música con energía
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
print(f'1974 {T_1974:.2f} | 1944 {T_1944:.2f} | fake {T_FAKE1:.2f} | refused {T_REFUSED:.2f} | stop {T_STOP2:.2f} | 29 {T_29:.2f} | perfectly {T_PERF:.2f}')
