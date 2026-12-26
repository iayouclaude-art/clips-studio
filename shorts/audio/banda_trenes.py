# Banda sonora de "Why Japanese Train Drivers Point at Nothing" (paso 8 de la skill, opción A: todo sintetizado y
# original).
# Música original en la escala pentatónica «yo» de re (re mi sol la si) a 112 bpm: koto punteado en corcheas, flauta de
# bambú (soplo y vibrato), bajo y taiko; para Nueva York, contrabajo que camina, escobillas y metales con sordina.
# Sigue la historia:
#   gancho (koto; taiko en «point», golpe en «shout») | «safety trick» (campanilla) | el maquinista que se queda ciego
#   (flauta lenta y pedal grave, silbato de vapor, resoplidos y fogón) | «YELLED» (golpe) | «rule book… pointing»
#   (taiko que crece) | «Signals, speed, clocks» (tres notas de koto) | «empty platforms» (golpe de madera) | 1994 y el
#   −85 % (tema completo, golpe en «85») | «Luckily, New York» (swing) | «Unluckily…» (silencio hasta «ridiculous» y
#   trombón burlón) | la puerta (caja de música; llave en «locking») | ojos, mano y boca (tres notas que suben y acorde
#   en «agree») | remate (tema suave y melodía de andén en «attention»).
# Ambiente por lugar: cabina (zumbido eléctrico y traqueteo de vías), vapor (resoplidos y fogón), andén (gente, megafonía
# lejana y melodía de salida), metro de Nueva York (chirrido, gente y campanilla de puertas), pasillo (silencio y ciudad).
# Mezcla como banda_monalisa.py: voz al frente, música -7 LU y efectos -10 LU bajo la voz, la música queda 5 dB y los
# efectos 4 dB bajo la voz mientras se habla; master -14 LUFS, pico <= -1 dBTP.
# Uso: python banda_trenes.py <carpeta del video> <salida.wav>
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
R = rng(1994)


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
BPM = 112
Q = 60 / BPM
BAR = 4 * Q
# koto en corcheas (8 por compás), dos compases que se alternan; bajo (midi) en los tiempos 1 y 3
KOTO = [(62, 69, 74, 69, 67, 69, 74, 76), (62, 69, 74, 69, 71, 69, 67, 64),
        (59, 67, 71, 67, 64, 67, 71, 74), (57, 64, 69, 64, 67, 69, 71, 69)]
BAJO = [(38, 45), (38, 45), (43, 47), (45, 40)]
# melodía original de la flauta (4 compases): (compás, tiempo, negras, midi)
MEL = [(0, 0, 2, 76), (0, 2, 1, 74), (0, 3, 1, 71), (1, 0, 3, 69), (1, 3, 1, 67),
       (2, 0, 2, 71), (2, 2, 2, 74), (3, 0, 2, 76), (3, 2, 1, 79), (3, 3, 1, 76)]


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


def koto(m, vel=0.5, dur=1.1):
    """cuerda punteada brillante cerca del puente (koto)"""
    return I.pluck(F(m), vel, r_(), dur=dur, bright=0.85, pos=0.09)


def flauta(t, m, d, vel=0.5):
    """flauta de bambú: soplo con vibrato tardío, una octava abajo del pífano"""
    M.add('flauta', I.fife(F(m - 12), d, vel, r_(), rel=0.12), t, 0.2)


def taiko(t, vel=0.7, f=36):
    r = r_()
    n = ns(0.7)
    tt_ = np.arange(n) / SR
    piel = np.sin(2 * np.pi * F(f) * tt_ * (1 - 0.18 * tt_)) * np.exp(-tt_ / 0.22)
    golpe_ = lp(r.standard_normal(n), 400, 2) * np.exp(-tt_ / 0.03) * 0.9
    M.add('taiko', fades((piel + golpe_) * vel, 0.0005, 0.1), t, 0.0)


def tema(t0, t1, capas=('koto', 'bajo'), vel=1.0, desde=0):
    """el tema: koto en corcheas, bajo en 1 y 3, flauta, taiko en 1 y en el «y» del 3"""
    k = desde
    t = t0
    while t < t1 - 0.05:
        b = k % 4
        for i, m in enumerate(KOTO[b]):
            te = t + i * Q / 2
            if te >= t1:
                break
            if 'koto' in capas:
                M.add('koto', koto(m, (0.5 if i % 2 == 0 else 0.36) * vel), te, -0.25 + 0.5 * (i % 2))
        for i, m in enumerate(BAJO[b]):
            tb_ = t + i * 2 * Q
            if 'bajo' in capas and tb_ < t1:
                M.add('bajo', I.pluck(F(m), 0.8 * vel, r_(), dur=0.9, bright=0.3), tb_, -0.1)
        if 'taiko' in capas:
            for dt, v in ((0, 0.7), (2.5 * Q, 0.45), (3 * Q, 0.55)):
                if t + dt < t1:
                    taiko(t + dt, v * vel)
        if 'flauta' in capas:
            for (c, beat, d, m) in MEL:
                tn = t + beat * Q
                if c == b and tn < t1:
                    flauta(tn, m, min(d * Q * 0.95, t1 - tn), 0.5 * vel)
        k += 1
        t += BAR
    return t


def golpe(t, m=(26, 33), vel=0.8):
    for i, n in enumerate(m):
        M.add('stab', I.brass(F(n), 0.6, vel - 0.1 * i, r_(), 'stab', fall=-2), t + i * 0.004, -0.1 + 0.2 * i)
    M.add('tim', I.timpani(F(38), vel + 0.1, r_()), t, 0.0)
    taiko(t, vel * 0.9, 33)


def wahwah(t, vel=0.45):
    """trombón burlón que cae: «ups»"""
    for k, m in enumerate((53, 52, 51, 50)):
        M.add('trompas', I.brass(F(m), 0.32 if k < 3 else 0.9, vel, r_(), 'soft', fall=-3 if k == 3 else 0), t + k * 0.34, 0.1)


def ding(t, m, vel=0.6):
    M.add('cajita', I.glock(F(m), vel, r_(), dur=1.6), t, 0.2)


def swing(t0, t1, vel=0.8):
    """Nueva York: contrabajo que camina en negras, escobillas en 2 y 4 y metales con sordina"""
    q = 60 / 132
    camino = (38, 42, 45, 47, 48, 47, 45, 42, 43, 47, 50, 47, 45, 44, 43, 40)
    k = 0
    t = t0
    while t < t1 - 0.05:
        M.add('bajo', I.pluck(F(camino[k % 16]), 0.85 * vel, r_(), dur=0.5, bright=0.25), t, -0.1)
        M.add('escobillas', I.brush(0.5 * vel if k % 2 else 0.3 * vel, r_(), swish=(k % 2 == 0)), t, 0.25)
        if k % 4 == 1 or k % 4 == 3:
            M.add('escobillas', I.brush(0.25 * vel, r_()), t + q * 0.66, 0.25)
        if k % 8 == 3:
            for i, m in enumerate((62, 66, 69, 72)):
                M.add('trompas', I.brass(F(m), 0.22, 0.32 * vel, r_(), 'soft'), t + q * 0.66 + i * 0.003, -0.3 + 0.2 * i)
        k += 1
        t += q


def melodia_anden(t, vel=0.5, capa='cajita'):
    """melodía de salida de andén (original): seis notas de campanita"""
    for i, (m, d) in enumerate(((74, 0.0), (79, 0.18), (78, 0.36), (74, 0.54), (76, 0.9), (81, 1.08))):
        M.add(capa, I.glock(F(m), vel, r_(), dur=1.2), t + d, 0.15 if i % 2 else -0.15)


T_POINT1 = palabra('point')
T_SHOUT = palabra('shout')
T_TRICK = palabra('trick')
T_REPORT = palabra('reportedly')
T_BLIND = palabra('blind')
T_SCARED = palabra('scared')
T_YELLED = palabra('yelled')
T_SOON = palabra('soon')
T_RULE = palabra('rule')
T_POINTING = palabra('pointing')
T_SIGNALS = palabra('signals')
T_SPEED = palabra('speed')
T_CLOCKS = palabra('clocks')
T_EVEN = palabra('even', T_CLOCKS)
T_POINT2 = palabra('point', T_EVEN)
T_IN = palabra('in', T_POINT2)
T_1994 = palabra('1994')
T_DROPPED = palabra('dropped')
T_85 = palabra('85')
T_LUCK = palabra('luckily')
T_COPIED = palabra('copied')
T_UNLUCK = palabra('unluckily')
T_TOURISTS = palabra('tourists')
T_RIDIC = palabra('ridiculous')
T_HERES = palabra("here's")
T_LOCKING = palabra('locking')
T_FORGET = palabra('forgetting')
T_DID = palabra('did', T_FORGET)
T_POINTING2 = palabra('pointing', T_DID)
T_EYES = palabra('eyes')
T_HAND = palabra('hand')
T_MOUTH = palabra('mouth')
T_AGREE = palabra('agree')
T_SO = palabra('so', T_AGREE)
T_ATTENTION = palabra('attention')

# gancho: koto desde el primer cuadro; taiko en «point», golpe en «shout»
M.add('pad', I.pad([F(50), F(57)], T_REPORT, 0.22, r_(), att=0.05, rel=0.3, warm=600), 0.0)
tema(0.0, T_REPORT - 0.1, capas=('koto', 'bajo'), vel=0.85)
taiko(T_POINT1 - 0.02, 0.8)
golpe(T_SHOUT - 0.02, (26, 33), 0.85)
ding(T_TRICK, 86, 0.55)
# el maquinista que se queda ciego: pedal grave, flauta lenta
M.add('pad', I.pad([F(38), F(45), F(50)], T_SOON - T_REPORT, 0.3, r_(), att=0.4, rel=0.3, warm=450,
                   trem=lambda t: 1 + 0.12 * np.sin(2 * np.pi * 3.5 * t)), T_REPORT)
for k, (m, d) in enumerate(((76, 0.9), (74, 0.5), (71, 1.4))):
    flauta(T_REPORT + 0.2 + sum(x[1] for x in ((76, 0.9), (74, 0.5), (71, 1.4))[:k]), m, d, 0.42)
for k, m in enumerate((59, 64, 62)):
    M.add('koto', koto(m, 0.35, 1.6), T_SCARED + k * 0.45, 0.2)
golpe(T_YELLED - 0.02, (24, 31), 0.85)
# «Soon it was in the rule book… then came the pointing.»: taiko que crece y golpe en «pointing»
tema(T_SOON - 0.1, T_POINTING - 0.05, capas=('koto', 'bajo'), vel=0.7, desde=2)
for k in range(int((T_POINTING - T_RULE) / (Q / 2))):
    taiko(T_RULE + k * Q / 2, 0.25 + 0.4 * k * Q / 2 / (T_POINTING - T_RULE), 40)
golpe(T_POINTING - 0.02, (26, 33), 0.8)
# «Signals, speed, clocks…»: tres notas de koto; «even empty platforms get a point»: golpe de madera
for t, m in ((T_SIGNALS, 74), (T_SPEED, 76), (T_CLOCKS, 79)):
    M.add('koto', koto(m, 0.6, 1.2), t - 0.02, 0.15)
M.add('pad', I.pad([F(55), F(62)], T_IN - T_EVEN, 0.22, r_(), att=0.2, rel=0.3, warm=600), T_EVEN - 0.1)
# 1994: el tema completo con taiko y flauta; golpe en «85»
tema(T_1994 - 0.05, T_LUCK - 0.1, capas=('koto', 'bajo', 'taiko', 'flauta'), vel=0.85)
golpe(T_85 - 0.02, (26, 33), 0.95)
M.add('tim', I.cymbal(0.55, r_(), dur=1.8), T_85 - 0.01, 0.1)
# «Luckily, New York copied it»: swing
swing(T_LUCK - 0.05, T_UNLUCK - 0.1, 0.85)
# «Unluckily…»: silencio hasta «ridiculous», golpe y trombón burlón
golpe(T_RIDIC - 0.02, (24, 31), 0.75)
wahwah(T_RIDIC + 0.55, 0.45)
# la puerta: caja de música con pizzicato; pregunta en «did»
for k, m in enumerate((74, 71, 69, 67, 69, 71)):
    M.add('cajita', I.musicbox(F(m + 12), 0.4, r_(), dur=1.2), T_HERES + 0.1 + k * Q, 0.2)
for k, m in enumerate((38, 43, 45, 40)):
    M.add('bajo', I.pluck(F(m), 0.6, r_(), dur=0.4, bright=0.4), T_HERES + 0.1 + k * 2 * Q, -0.1)
ding(T_DID + 0.15, 81, 0.45)
ding(T_DID + 0.35, 80, 0.4)
# ojos, mano y boca: tres notas que suben; acorde en «agree»
M.add('pad', I.pad([F(50), F(55)], T_SO - T_POINTING2, 0.22, r_(), att=0.3, rel=0.3, warm=700), T_POINTING2)
for t, m in ((T_EYES, 74), (T_HAND, 79), (T_MOUTH, 83)):
    ding(t - 0.02, m, 0.55)
for i, m in enumerate((62, 67, 71, 74)):
    M.add('koto', koto(m, 0.5, 1.6), T_AGREE - 0.04 + i * 0.05, -0.3 + 0.2 * i)
# remate: el tema suave con flauta; melodía de andén y acorde final en «attention»
tema(T_SO - 0.05, DUR, capas=('koto', 'bajo', 'flauta'), vel=0.7)
melodia_anden(T_ATTENTION - 1.1, 0.45)
for i, m in enumerate((50, 57, 62, 66)):
    M.add('trompas', I.brass(F(m), 1.2, 0.35, r_(), 'horn'), T_ATTENTION + i * 0.004, -0.3 + 0.2 * i)


def mezcla_musica():
    sala = make_ir(1.4, 7, hf=0.6)
    envio = {'bajo': 0.15, 'koto': 0.3, 'flauta': 0.35, 'cajita': 0.45, 'stab': 0.2, 'tim': 0.15, 'pad': 0.3,
             'trompas': 0.25, 'taiko': 0.25, 'escobillas': 0.15}
    nivel = {'bajo': 0.55, 'koto': 0.42, 'flauta': 0.42, 'cajita': 0.55, 'stab': 0.4, 'tim': 0.5, 'pad': 0.45,
             'trompas': 0.45, 'taiko': 0.55, 'escobillas': 0.35}
    seco = np.zeros((2, N))
    hum = np.zeros((2, N))
    for k, x in M.capas.items():
        seco += x * nivel[k]
        hum += x * nivel[k] * envio[k]
    seco += convolve_st(hum, sala)[:, :N] * 0.6
    out = seco
    # silencio de «Unluckily…» a «ridiculous»
    for t_a, t_b in ((T_UNLUCK - 0.05, T_RIDIC - 0.03),):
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


def silbato_vapor(t, d=1.1, g=0.4):
    """silbato de vapor: tres tubos (acorde) con mucho soplo"""
    for i, m in enumerate((69, 72, 76)):
        x = I.fife(F(m), d, 0.5, r_(), rel=0.25)
        nz = r_().standard_normal(len(x))
        x = x + bp(nz, F(m) * 0.8, F(m) * 3, 1) * 0.25 * np.clip(np.abs(x) * 3, 0, 1)
        sfx(fades(x, 0.04, 0.2), t + i * 0.01, -0.3 + 0.3 * i, g / 2)


def tecleo(t, n=4, g=0.3):
    """pitidos de pantalla: contador que corre"""
    for k in range(n):
        sfx(fades(np.sin(2 * np.pi * 1760 * np.arange(ns(0.04)) / SR) * 0.3, 0.002, 0.01), t + k * 0.09, 0.2, g)


for t in P['tomas']:
    if t.get('entrada') in ('destello', 'corte'):
        whoosh(t['a'] / FPS, 0.9)
    elif t.get('entrada', 'fundido') == 'fundido' and t['a'] > 0:
        whoosh(t['a'] / FPS + 0.05, 0.5, lento=True)
    if t.get('zoom'):
        whoosh(t['a'] / FPS + 0.4, 0.7)
    for z in t.get('zooms', []):
        # el zoom con foco arranca muy rápido (curva 'salida', ~15 cuadros): el pico del whoosh va a +0.1 s
        whoosh(z['f'] / FPS + (0.1 if z.get('foco') else 0.18), 0.8 if z.get('foco') else 0.7)
    for l in t.get('lineas', []):
        # líneas de velocidad: whoosh corto y golpe seco
        whoosh(l['f'] / FPS + 0.06, 0.6)
        impacto(l['f'] / FPS + 0.03, 0.35)
    if t.get('cifra'):
        impacto(t['cifra']['f'] / FPS + 0.03, 0.7)
    # planos detalle: latigazo de entrada con roce de papel, sello que cae (golpe seco), pitidos de pantalla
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
            elif ins['tipo'] == 'pantalla' and p_['f'] > ins['a'] + 3:
                tecleo(tp + 0.05)
            elif p_.get('texto') and p_['f'] > ins['a'] + 3:
                whoosh(tp + 0.08, 0.35)

# «shout» y «yelled»: golpe
impacto(T_SHOUT - 0.02, 0.6)
impacto(T_YELLED - 0.02, 0.6)
# el maquinista de vapor: silbato al entrar en la cabina de noche
silbato_vapor(TOMAS['t3']['a'] / FPS + 0.1, 1.0, 0.35)
# «empty platforms get a POINT»: golpe de madera
sfx(G.push_thump(r_()), T_POINT2, 0.0, 0.45)
# Nueva York: chirrido del tren al frenar y campanilla de puertas (dos notas)
sfx(bp(G.creak(0.9, r_(), rate0=300, rate1=420), 1500, 7000), TOMAS['t9']['a'] / FPS - 0.2, -0.3, 0.25)
for k, f0 in enumerate((F(76), F(72))):
    sfx(I.glock(f0, 0.6, r_(), dur=1.0), TOMAS['t9']['a'] / FPS + 0.5 + k * 0.32, 0.3, 0.35)
# la puerta: llave que gira y pestillo en «locking»; picaporte que se prueba en «forgetting»
for k in range(3):
    sfx(G.clink(r_(), f0=2200 + 250 * (k % 2), dur=0.1, bright=0.8), T_LOCKING + 0.05 + k * 0.07, 0.2, 0.35)
sfx(G.push_thump(r_()), T_LOCKING + 0.3, 0.2, 0.4)
for k in range(2):
    sfx(G.rattle(0.12, r_(), density=60, heavy=True), T_FORGET + 0.2 + k * 0.17, 0.2, 0.35)


def cama(t0, t1, kind):
    d = t1 - t0
    n = ns(d)
    r = r_()
    tt_ = np.arange(n) / SR
    y = st(lp(colored(n, r, 1.0), 300)) * 0.12
    if kind in ('cabina', 'vapor', 'metro'):
        # rodar del tren: retumbo grave y traqueteo de las juntas de la vía (dos golpes cada 1,1 s)
        y += st(lp(colored(n, r_(), 1.5), 140) * (1 + 0.2 * np.sin(2 * np.pi * 0.7 * tt_))) * 0.5
        tq = np.zeros(n)
        for k in range(int(d / 1.1) + 1):
            for dt in (0.0, 0.13):
                i = ns(k * 1.1 + dt + 0.2)
                m = min(ns(0.08), n - i)
                if m <= 0:
                    continue
                tq[i:i + m] += lp(r.standard_normal(m), 900) * np.exp(-np.arange(m) / SR / 0.012)
        y += st(tq) * 0.5
    if kind == 'cabina':
        y += st(np.sin(2 * np.pi * 100 * tt_) * 0.15 + np.sin(2 * np.pi * 300 * tt_) * 0.04)
    if kind == 'vapor':
        # resoplidos del vapor y fogón que crepita
        ch = np.zeros(n)
        for k in range(int(d / 0.36) + 1):
            i = ns(k * 0.36)
            m = min(ns(0.25), n - i)
            if m <= 0:
                continue
            ch[i:i + m] += bp(r.standard_normal(m), 300, 2500, 1) * np.exp(-np.arange(m) / SR / 0.07) * (1.0 if k % 2 else 0.7)
        y += st(ch) * 0.35
        cr = np.zeros(n)
        for k in range(int(d * 25)):
            i = int(r.uniform(0, n - ns(0.01)))
            m = ns(0.006)
            cr[i:i + m] += hp(r.standard_normal(m), 1500) * r.uniform(0.2, 1.0)
        y += st(lp(cr, 6000)) * 0.25
    if kind in ('anden', 'anden_noche'):
        voces = 5 if kind == 'anden' else 2
        for k in range(voces):
            y += st(G.babble(d, r_(), base=r.uniform(110, 230), scale=r.uniform(0.9, 1.2))) * 0.06
        # megafonía lejana: voz filtrada como un altavoz, sin palabras
        y += st(bp(G.babble(d, r_(), base=160, scale=1.0, rate=3.0, active=0.5), 500, 2500, 2)) * 0.1
        y += st(G.breeze(d, r_(), level=0.5)) * 0.25
    if kind == 'metro':
        for k in range(4):
            y += st(G.babble(d, r_(), base=r.uniform(110, 230), scale=r.uniform(0.9, 1.2))) * 0.06
    if kind == 'portal':
        y += st(lp(colored(n, r_(), 1.0), 500)) * 0.08
    edge = ns(0.25)
    env = np.ones(n)
    env[:edge] = np.linspace(0, 1, edge)
    env[-edge:] = np.linspace(1, 0, edge)
    place(AMB, y * env[None, :], t0)


def amb_de(t):
    if t['lugar'] == 'cabina':
        return 'vapor' if t['hora'] == 'noche' else 'cabina'
    if t['lugar'] == 'anden':
        return 'anden_noche' if t['hora'] == 'noche' else 'anden'
    return t['lugar']


AMBIENTE = {t['id']: amb_de(t) for t in P['tomas']}
grupos = []
for t in P['tomas']:
    k = AMBIENTE.get(t['id'], 'portal')
    if grupos and grupos[-1][2] == k and abs(grupos[-1][1] - t['a'] / FPS) < 0.02:
        grupos[-1][1] = t['b'] / FPS
    else:
        grupos.append([t['a'] / FPS, t['b'] / FPS, k])
for a, b, k in grupos:
    cama(a, b, k)
# melodía de salida en los andenes de día (suave, en el ambiente)
for tid in ('t2', 't10'):
    for i, (m, dd) in enumerate(((74, 0.0), (79, 0.18), (78, 0.36), (74, 0.54), (76, 0.9), (81, 1.08))):
        place(AMB, pan(I.glock(F(m), 0.25, r_(), dur=1.0), 0.4), TOMAS[tid]['a'] / FPS + 0.3 + dd)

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
print(f'shout {T_SHOUT:.2f} | yelled {T_YELLED:.2f} | pointing {T_POINTING:.2f} | 85 {T_85:.2f} | ridiculous {T_RIDIC:.2f} | '
      f'agree {T_AGREE:.2f} | attention {T_ATTENTION:.2f}')
