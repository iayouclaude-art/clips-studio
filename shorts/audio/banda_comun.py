# Lo común de las bandas sonoras (desde el vídeo del sumo, 23-12-2026): partitura con instrumentos GRABADOS, efectos reales, ambiente y mezcla.
#   from banda_comun import *      en audio/banda_<id>.py, que se usa así:
#   /opt/voz/venv/bin/python audio/banda_<id>.py src/videos/<id> out/<id>/mezcla.wav
# Sale tal cual de banda_mozart.py (la primera que no sonó «bug»): pocas piezas largas, cada una con su compás y su cola natural, nada
# de voces de sintetizador ni de cortes a tijera, y la música por debajo de la voz con una bajada suave.
# Orden: 1) piezas (`c = Pieza(...)`, sus notas y `c.lista(dB)`)  2) toca()  3) efecto() y pasos()  4) ambiente(CAMA)  5) mezclar()
import json
import os
import sys

import numpy as np
from scipy import ndimage, signal

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from dsp import SR, ns, dbg, hp, lp, bp, peq, shelf, make_ir, convolve_st, integrated, true_peak, read_wav, write_wav  # noqa: E402
import orquesta as O  # noqa: E402
import soundfile as sf  # noqa: E402

DIR, OUT = sys.argv[1], sys.argv[2]
P = json.load(open(os.path.join(DIR, 'proyecto.json')))
FPS = P['fps']
DUR = P['total'] / FPS
N = ns(DUR)
PAL = json.load(open(os.path.join(DIR, 'palabras.json')))
R = np.random.default_rng(525)
TOMAS = P['tomas']
T = {t['id']: t['a'] / FPS for t in P['tomas']}
FIN = {t['id']: t['b'] / FPS for t in P['tomas']}


def dice(w, n=0, fin=False):
    """segundo en que la voz dice la n-ésima (desde 0) aparición de la palabra"""
    k = 0
    for p in PAL:
        if p['w'].lower().strip('.,?!…:"\'') == w:
            if k == n:
                return p['t1'] if fin else p['t0']
            k += 1
    raise KeyError(f'{w} #{n}')


# ================================================================================================ música
# lo que suena cada sección al lado de las demás (dB), dónde se sienta (−1 izquierda, 1 derecha) y cuánta sala lleva
MESA = {
    'violines': (0.0, -0.35, 0.34), 'violines2': (-1.5, 0.12, 0.34), 'violas': (-4.0, 0.22, 0.32), 'chelos': (-3.0, 0.3, 0.26), 'bajos': (-4.5, 0.12, 0.16),
    'flauta': (-7.0, -0.1, 0.4), 'clarinete': (-5.0, 0.1, 0.36), 'fagot': (-5.0, 0.15, 0.3), 'trompas': (-6.0, -0.3, 0.45), 'trompetas': (-7.0, 0.3, 0.42),
    'timbales': (-5.0, 0.0, 0.34), 'redoble': (-7.0, 0.0, 0.34), 'glock': (-12.0, 0.25, 0.5), 'clave': (-8.0, 0.25, 0.3), 'platos': (-10.0, 0.05, 0.4),
    'pizz': (0.0, -0.2, 0.36), 'pizzbajo': (-1.5, 0.15, 0.24), 'acordeon': (0.0, -0.1, 0.12), 'tuba': (-3.0, 0.1, 0.12), 'campanas': (-3.0, 0.0, 0.6),
    'bombo': (-3.0, 0.0, 0.04), 'palmas': (-8.0, 0.0, 0.14), 'charles': (-15.0, 0.2, 0.08), 'caja': (-9.0, 0.1, 0.18), 'coro': (-6.0, 0.0, 0.5),
    'cantante': (-1.0, 0.0, 0.5), 'trombones': (-5.0, 0.3, 0.34), 'flautin': (-9.0, -0.25, 0.35), 'grancaja': (-3.0, 0.0, 0.26), 'tambor': (-9.0, 0.08, 0.26),
    # de Japón: los tambores grandes delante; las cuerdas pulsadas del banco, siempre por detrás de instrumentos grabados
    'taiko': (-2.0, 0.0, 0.3), 'shamisen': (-9.0, 0.28, 0.3), 'koto': (-8.0, -0.28, 0.4), 'shakuhachi': (-10.0, 0.1, 0.55), 'madera': (-13.0, 0.15, 0.3),
    'tubas': (-4.0, 0.12, 0.22), 'oboe': (-7.0, -0.05, 0.38),
    'metal': (-9.0, 0.22, 0.3), 'pandereta': (-15.0, -0.25, 0.25), 'triangulo': (-16.0, 0.3, 0.4), 'xilo': (-9.0, -0.2, 0.3),
}
# en qué capa de la mesa suena cada golpe de percusión grabada
CAPA_GOLPE = {'bombo': 'grancaja', 'caja': 'tambor', 'caja_redoble': 'tambor', 'plato': 'platos', 'plato_corto': 'platos', 'platillo_crece': 'platos', 'platillo_palo': 'platos',
              'pandereta': 'pandereta', 'pandereta_agita': 'pandereta', 'triangulo': 'triangulo', 'yunque': 'metal', 'freno': 'metal', 'cencerro': 'metal', 'tumba': 'grancaja', 'conga': 'tambor',
              'claves': 'metal', 'gong': 'platos', 'cascabeles': 'pandereta', 'tambor_grave': 'tambor'}
SALA = make_ir(1.7, 11, hf=0.5)
LINEA = []  # (nombre, principio, final, LUFS medidos)
CALLA = os.environ.get('CALLA', '').split(',')  # para probar sin alguna capa: CALLA=clave,pandereta
PIEZAS = []


def nivel95(x):
    """fuerza de una capa: percentil 90 de su energía en ventanas de 100 ms donde suena algo"""
    b = ns(0.1)
    m = x.shape[1] // b
    e = (x[:, :m * b] ** 2).mean(0).reshape(m, b).mean(1)
    e = e[e > e.max() * 1e-3]
    return float(np.sqrt(np.percentile(e, 90)) + 1e-9)


class Pieza:
    """un número de la banda sonora: sus notas, sus instrumentos y su propia mezcla. Su cola suena por encima de la siguiente"""

    def __init__(self, nombre, t0, t1, cola=2.4, antes=0.6):
        self.nombre, self.t0, self.t1 = nombre, t0, t1
        self.a = max(0.0, t0 - antes)
        self.n = min(N, ns(t1 + cola)) - ns(self.a)
        self.capas, self.notas, self.aj = {}, {}, {}

    def capa(self, k):
        if k not in self.capas:
            self.capas[k] = np.zeros((2, self.n))
        return self.capas[k]

    def pon(self, inst, t, m, d, f=0.7, g=1.0, capa=None, **k):
        O.pon(self.capa(capa or inst.split('_')[0]), inst, t - self.a, m, d, min(0.999, max(0.05, f + R.normal(0, 0.03))), g, r=R, **k)

    def toca(self, capa, programa, t, d, m, f=0.7, bank=0, bateria=False):
        if t < self.a + self.n / SR - 0.02:
            self.notas.setdefault((capa, programa, bank, bateria), []).append((t - self.a + (R.normal(0, 0.003) if not bateria else 0.0), d, m, min(1.0, max(0.05, f + R.normal(0, 0.02)))))

    def golpe(self, nombre, t, f=0.7, g=1.0, **k):
        O.golpe(self.capa(CAPA_GOLPE[nombre]), nombre, t - self.a, min(0.999, max(0.05, f + R.normal(0, 0.03))), g, r=R, **k)

    # ---- arco: las notas cortas, saltadas; las largas, con el ataque de una corta y el cuerpo de una sostenida
    def arco(self, sec, t, m, d, f=0.7, g=1.0, capa=None):
        inst = {'violines2': 'violines'}.get(sec, sec)
        capa = capa or sec
        if d <= 0.26:
            self.pon(inst + '_spic', t, m, max(d, 0.12), f, g, capa, suelta=0.14)
        else:
            self.pon(inst + '_spic', t, m, 0.16, f, 0.75 * g, capa, suelta=0.16)
            self.pon(inst, t + 0.01, m, d, f, 0.85 * g, capa, suelta=0.16, legato=True)

    def unisono(self, t, m, d, f=0.75, con=('violines', 'violines2', 'violas', 'chelos', 'bajos')):
        """toda la cuerda con la melodía en octavas, como empieza la serenata (m = la octava de arriba)"""
        for sec, oc, g in (('violines', 0, 0.75), ('violines2', 12, 1.0), ('violas', 12, 0.9), ('chelos', 24, 1.0), ('bajos', 36, 1.0)):
            if sec in con:
                self.arco(sec, t, m - oc, d, f, g)

    def acorde(self, t, notas, d, f=0.8, metal=True, timbal=None, plato=0.0):
        """golpe de orquesta entera que se apaga solo"""
        for m in notas:
            sec = 'bajos' if m < 41 else 'chelos' if m < 55 else 'violas' if m < 62 else 'violines2' if m < 70 else 'violines'
            self.arco(sec, t, m, d, f)
        if metal:
            for m in [x for x in notas if 50 <= x <= 70][:2]:
                self.pon('trompa_stac' if d < 0.4 else 'trompa', t, m, d, f, 0.8, 'trompas', suelta=0.2, **({} if d < 0.4 else dict(legato=True)))
            for m in [x for x in notas if 66 <= x <= 80][:2]:
                self.pon('trompeta_stac' if d < 0.4 else 'trompeta', t, m, d, f, 0.7, 'trompetas', suelta=0.2, **({} if d < 0.4 else dict(legato=True)))
        if timbal:
            self.toca('timbales', 47, t, 0.9, timbal, f)
        if plato:
            self.golpe('plato', t, plato)
            self.golpe('bombo', t, min(0.95, plato + 0.1))

    def tremolo(self, t0, t1, notas, f0=0.25, f1=0.8):
        for m in notas:
            sec = 'chelos' if m < 52 else 'violas' if m < 62 else 'violines'
            d = t1 - t0
            y, oye = O.nota(sec + '_trem', m, d, 0.5, 0.05)
            env = np.interp(np.arange(y.shape[1]) / SR, [0, max(0.05, d)], [f0, f1]) ** 1.5
            b = self.capa({'violines': 'violines', 'violas': 'violas', 'chelos': 'chelos'}[sec])
            i = ns(t0 - self.a)
            c = ns(min(oye, 0.1))
            y = (y * env)[:, c:]
            y[:, :ns(0.05)] *= np.linspace(0, 1, ns(0.05))
            e = min(y.shape[1], b.shape[1] - i)
            b[:, i:i + e] += 0.7 * y[:, :e]

    def redoble(self, t0, t1, m=38, f0=0.15, f1=0.9):
        """redoble de timbal grabado, creciendo"""
        d = t1 - t0
        y, oye = O.nota('timbales_redoble', m, d + 0.2, 0.9, 0.06)
        y = y[:, ns(max(0, oye - 0.02)):]
        env = np.interp(np.arange(y.shape[1]) / SR, [0, d, d + 0.06], [f0, f1, 0.0]) ** 1.6
        b = self.capa('redoble')
        i = ns(t0 - self.a)
        e = min(y.shape[1], b.shape[1] - i)
        b[:, i:i + e] += y[:, :e] * env[:e]

    def ritmo(self, t0, q, patron, n):
        """percusión grabada: patron = {golpe: [(tiempo en negras, fuerza)]} repetido cada 4 negras hasta n negras"""
        for k, L in patron.items():
            for r4 in range(int(np.ceil(n / 4))):
                for x, f in L:
                    if r4 * 4 + x < n - 1e-6:
                        if k == 'palmas':
                            self.toca('palmas', 0, t0 + (r4 * 4 + x) * q, 0.3, 39, f, bateria=True)
                        else:
                            self.golpe(k, t0 + (r4 * 4 + x) * q, f)

    def lista(self, lufs=0.0):
        self.lufs = lufs
        PIEZAS.append(self)

    def mezcla(self, sala=0.9):
        lufs = self.lufs
        seco = np.zeros((2, self.n))
        hum = np.zeros((2, self.n))
        for k, x in self.capas.items():
            if np.abs(x).max() < 1e-6 or k in CALLA:
                continue
            g, p, eco = MESA[k]
            y = x * (dbg(g + self.aj.get(k, 0.0)) * 0.1 / nivel95(x))
            y = y * np.array([[np.cos((p + 1) * np.pi / 4)], [np.sin((p + 1) * np.pi / 4)]]) * np.sqrt(2)
            seco += y
            hum += y * eco
        out = seco + convolve_st(hum, SALA)[:, :self.n] * sala
        a, b = ns(self.t0 - self.a), ns(self.t1 - self.a)
        med = integrated(out[:, a:max(b, a + ns(0.8))])
        out *= dbg(-23.0 + lufs - med)
        f = min(out.shape[1], ns(0.35))
        if self.a + self.n / SR < DUR - 0.01:  # la cola se va apagando, nunca se corta
            out[:, -f:] *= np.linspace(1, 0, f) ** 1.5
        LINEA.append((self.nombre, self.t0, self.t1, med))
        z = np.zeros((2, N))
        i = ns(self.a)
        z[:, i:i + self.n] = out[:, :N - i]
        return z


MUS = np.zeros((2, N))


def toca():
    """toca de una vez todos los instrumentos del banco y mezcla cada pieza con su sala y su cola"""
    ped = [(c, k, L) for c in PIEZAS for k, L in c.notas.items()]
    for (c, (capa, prog, bank, bat), L), y in zip(ped, O.bancos([(L, c.n, k[1], k[2], k[3]) for c, k, L in ped])):
        c.capa(capa)[:] += y
    for c in PIEZAS:
        MUS[:] += c.mezcla()


# ================================================================================================ efectos (grabaciones reales, CC0)
IFX = json.load(open(os.path.join(HERE, 'efectos', 'indice.json')))
S = np.zeros((2, N))
ECO = np.zeros((2, N))
_fx = {}
RESONANCIA = {}  # cuánta sala lleva cada lugar (0,08 si no se dice): RESONANCIA.update(estadio=0.4)


def lugar(t):
    return next((x['lugar'] for x in TOMAS if x['a'] / FPS <= t < x['b'] / FPS), TOMAS[-1]['lugar'])


def doma(x, cresta=11.0):
    """los golpes muy secos traen un pico altísimo que obligaría a bajar toda la mezcla: se redondea hasta `cresta` dB sobre su cuerpo"""
    b = ns(0.05)
    if len(x) < b:
        x = np.pad(x, (0, b - len(x)))
    m = len(x) // b
    cuerpo = np.sqrt((x[:m * b] ** 2).reshape(m, -1).mean(1).max() + 1e-12)
    tope = cuerpo * dbg(cresta)
    g = np.minimum(1.0, tope / np.maximum(np.abs(x), 1e-9))
    w = 2 * ns(0.0012) + 1
    g = ndimage.uniform_filter1d(ndimage.minimum_filter1d(g, w), w)
    return x * g


def efecto(nombre, t, nivel=-9.0, pan=0.0, tono=0.0, desde=0.0, dura=None, agudos=None, graves=None, sale=0.06, eco=None):
    """coloca un efecto real: `nivel` en dB respecto a la voz (de su medio décimo de segundo más fuerte), `tono` en semitonos"""
    if nombre not in _fx:
        x, sr = sf.read(os.path.join(HERE, 'efectos', nombre + '.ogg'))
        assert sr == SR
        _fx[nombre] = x.astype(float)
    x = _fx[nombre][ns(desde):]
    if tono:
        x = O._estira(x[None, :], 2 ** (tono / 12))[0]
    if dura:
        x = x[:ns(dura)]
    x = x.copy()
    if agudos:
        x = lp(x, agudos)
    if graves:
        x = hp(x, graves)
    x = doma(x)
    k = min(len(x), ns(0.004))
    x[:k] *= np.linspace(0, 1, k)
    k = min(len(x), ns(sale))
    x[-k:] *= np.linspace(1, 0, k) ** 1.4
    b = ns(0.05)
    m = max(1, len(x) // b)
    e = np.sqrt((x[:m * b] ** 2).reshape(m, -1).mean(1).max() + 1e-12) if len(x) >= b else np.sqrt((x ** 2).mean() + 1e-12)
    x *= VOZ_RMS * dbg(nivel) / e
    i = ns(t)
    a = max(0, -i)
    z = min(len(x), N - i)
    if z <= a:
        return
    y = x[a:z][None, :] * np.array([[np.cos((pan + 1) * np.pi / 4)], [np.sin((pan + 1) * np.pi / 4)]]) * np.sqrt(2)
    S[:, i + a:i + z] += y
    e2 = eco if eco is not None else RESONANCIA.get(lugar(max(0, t)), 0.08)
    ECO[:, i + a:i + z] += y * e2


x, sr = read_wav(os.path.join(DIR, 'voz.wav'))
assert sr == SR, sr
v = x[0] if x.shape[0] == 1 else x.mean(0)
voz = np.zeros(N)
voz[:min(N, len(v))] = v[:N]
voz, NV = O.nivela_voz(voz, PAL)
for a_, b_, n_, g_, p_ in NV:
    if abs(g_) > 1.5 or p_ > 1:
        print(f'voz {a_:5.2f}-{b_:5.2f} s estaba a {n_} dB: {g_:+.1f} dB y {p_:+.1f} dB de presencia')
voz /= max(1.0, np.abs(voz).max() / 0.98)
VOZ = np.stack([voz, voz])
b_ = ns(0.05)
VOZ_RMS = float(np.sqrt(np.percentile((voz[:N // b_ * b_] ** 2).reshape(-1, b_).mean(1), 90)))


def pasos(t0, t1, cad, nivel=-16, p0=-0.3, p1=0.3, clase='zapatilla', tono=0.0):
    """una persona andando o corriendo: `cad` pasos por segundo, de p0 a p1 (izquierda–derecha); cada paso es una grabación distinta"""
    t = t0
    k = int(R.integers(7))
    while t < t1:
        u = (t - t0) / max(1e-6, t1 - t0)
        efecto(f'paso_{clase}_{1 + k % 7}', t, nivel + R.normal(0, 1.2), p0 + (p1 - p0) * u, tono + R.normal(0, 0.5), agudos=7000)
        t += (1 + R.normal(0, 0.04)) / cad
        k += 1 + int(R.integers(3))


AMB = np.zeros((2, N))


def bucle(y, n, des):
    """n muestras de y desde `des`; si se acaba, vuelve a empezar con un fundido de medio segundo, nunca al revés"""
    c = min(ns(0.5), len(y) // 4)
    r_ = np.linspace(0, 1, c)
    uno = y[:len(y) - c].copy()
    uno[:c] = y[:c] * np.sqrt(r_) + y[len(y) - c:] * np.sqrt(1 - r_)
    return np.take(uno, np.arange(des, des + n), mode='wrap')


def ambiente(cama, clave=lambda t: t['lugar']):
    """el sonido de cada sitio, muy bajo: cama = {lugar: (efecto, dB)}; `clave(toma)` si un lugar suena distinto según la toma"""
    grupos = []
    for t in TOMAS:
        k = clave(t)
        if grupos and grupos[-1][2] == k:
            grupos[-1][1] = t['b'] / FPS
        else:
            grupos.append([t['a'] / FPS, t['b'] / FPS, k])
    for a, b, k in grupos:
        if k not in cama:
            continue
        n_, g_ = cama[k]
        x, _ = sf.read(os.path.join(HERE, 'efectos', n_ + '.ogg'))
        f = ns(0.16)
        i0, i1 = max(0, ns(a) - f), min(N, ns(b) + f)
        L_ = i1 - i0
        y = x[ns(0.35):-ns(0.55)]
        des = int(R.integers(0, max(1, len(y) - L_))) if len(y) > L_ else 0
        y1, y2 = bucle(y, L_, des), bucle(y, L_, des + len(y) // 2)  # dos trozos distintos: uno en el centro y otro abierto a los lados
        y = np.stack([0.8 * y1 + 0.35 * y2, 0.8 * y1 + 0.35 * np.roll(y2, ns(0.013))])
        y = hp(lp(y, 6000), 60)
        y *= 0.03 / (np.sqrt((y ** 2).mean()) + 1e-9) * dbg(g_)
        y[:, :2 * f] *= np.linspace(0, 1, 2 * f)
        y[:, -2 * f:] *= np.linspace(1, 0, 2 * f)
        AMB[:, i0:i1] += y


# ================================================================================================ mezcla
Lv = integrated(VOZ)
ctrl = 200
nc = int(DUR * ctrl) + 2
va = np.zeros(nc)
for p in PAL:
    va[max(0, int((p['t0'] - 0.12) * ctrl)):int((p['t1'] + 0.28) * ctrl)] = 1
va = ndimage.gaussian_filter1d(va, 0.09 * ctrl)
VA = np.interp(np.arange(N) / SR, np.arange(nc) / ctrl, va)  # 1 mientras se habla, con entrada y salida lentas (sin bombeo)
c_ = dbg(-1.3)


def compresor(x, umbral, razon=2.0, ata=0.012, rel=0.18):
    """baja con suavidad los golpes que sobresalen (sin distorsión: la ganancia es una curva lenta)"""
    e = np.sqrt(np.maximum(0.0, ndimage.uniform_filter1d((x ** 2).mean(0), ns(0.02))))[::48]
    db = 20 * np.log10(e + 1e-9)
    ob = np.minimum(0.0, (umbral - db) * (1 - 1 / razon))
    g = np.zeros_like(ob)
    y = 0.0
    ka, kr = 1 - np.exp(-0.001 / ata), 1 - np.exp(-0.001 / rel)
    for i, o in enumerate(ob):
        y += (o - y) * (ka if o < y else kr)
        g[i] = y
    return x * dbg(np.interp(np.arange(x.shape[1]), np.arange(len(g)) * 48, g))[None, :]


BANDA_VOZ = signal.butter(2, [900, 4500], 'bandpass', fs=SR, output='sos')


def aparta(x, baja):
    """hueco para la voz: baja la banda de las consonantes (0,9–4,5 kHz) y deja el resto igual. `baja` en dB: un número (solo
    mientras se habla) o una curva para todo el vídeo"""
    c = baja * VA if np.isscalar(baja) else baja
    return x - signal.sosfiltfilt(BANDA_VOZ, x, axis=-1) * (1 - dbg(-c))[None, :]


def palabras_flojas(mus, efx, meta=7.5, mas=5.0):
    """curva con lo que hay que bajar de más en cada palabra que la música o los efectos aún tapan (voz a menos de `meta` dB)"""
    q = signal.butter(4, [1000, 4000], 'bandpass', fs=SR, output='sos')
    v_, r_ = signal.sosfiltfilt(q, VOZ[0]), signal.sosfiltfilt(q, (mus + efx).mean(0))
    x = np.zeros(nc)
    for p in PAL:
        a, b = ns(p['t0']), min(N, ns(p['t1']))
        d = 10 * np.log10((v_[a:b] ** 2).mean() / ((r_[a:b] ** 2).mean() + 1e-12) + 1e-12)
        i, j = max(0, int((p['t0'] - 0.03) * ctrl)), int((p['t1'] + 0.03) * ctrl)
        x[i:j] = np.maximum(x[i:j], np.clip((meta - d) * 1.2, 0, mas))
    return np.interp(np.arange(N) / SR, np.arange(nc) / ctrl, ndimage.gaussian_filter1d(x, 0.05 * ctrl))


def limitar(x):
    up = np.abs(signal.resample_poly(x, 4, 1, axis=-1)).max(0)
    pk = np.pad(up, (0, max(0, 4 * N - len(up))))[:4 * N].reshape(N, 4).max(1)
    gr = np.minimum(1.0, c_ / np.maximum(pk, 1e-12))
    gr = ndimage.minimum_filter1d(gr, 2 * ns(0.004) + 1)
    gr = ndimage.uniform_filter1d(gr, 2 * ns(0.004) + 1)
    return x * gr[None, :]


def mezclar(musica=8.0):
    """junta voz, música, efectos y ambiente a −14 LUFS; `musica` = dB que va por debajo de la voz"""
    mus = hp(MUS, 32)
    mus = peq(mus, 2400, -2.5, 0.7)  # hueco para las consonantes de la voz
    mus = shelf(mus, 7500, 2.0)
    mus *= dbg(Lv - 7.5 - integrated(mus))
    rms = 20 * np.log10(np.sqrt((mus ** 2).mean()) + 1e-9)
    mus = compresor(mus, rms + 3.5)
    mus = aparta(mus * dbg(-2.5 * VA)[None, :], 5.0)
    mus *= dbg(Lv - musica - integrated(mus))
    amb = AMB * dbg(Lv - 26.0 - integrated(AMB))
    s_ = S + convolve_st(ECO, make_ir(1.4, 33, hf=0.7, early=[(0.023, 0.5, -0.6), (0.041, 0.45, 0.6)]))[:, :N] * 0.5
    efx = aparta(compresor(hp(s_, 45), 20 * np.log10(VOZ_RMS) - 6.0, 2.5), 5.0)
    flojas = palabras_flojas(mus, efx)
    mus, efx = aparta(mus, flojas), aparta(efx, flojas)
    mix0 = VOZ + mus + efx + amb
    gan = -14.0 - integrated(mix0)
    for _ in range(6):
        mix = limitar(mix0 * dbg(gan))
        err = -14.0 - integrated(mix)
        if abs(err) < 0.04:
            break
        gan += err
    mix[:, -ns(0.012):] *= np.linspace(1, 0, ns(0.012))[None, :]
    write_wav(OUT, mix, 24)
    base = os.path.splitext(OUT)[0]
    for nombre, s in (('voz', VOZ), ('musica', mus), ('efectos', efx + amb)):
        write_wav(f'{base}_{nombre}.wav', s * dbg(gan), 24)
    for n_, a, b, m in LINEA:
        i, j = ns(a), ns(min(b, DUR))
        print(f'{n_:20s} {a:6.2f}-{b:6.2f} s  música {integrated(mus[:, i:j]) - Lv:6.1f} dB bajo la voz')
    print(f'voz {Lv:.1f} | música {integrated(mus) - Lv:+.1f} | efectos {integrated(efx) - Lv:+.1f} | ambiente {integrated(amb) - Lv:+.1f} (dB respecto a la voz)')
    print(f'mezcla {integrated(mix):.2f} LUFS, pico real {true_peak(mix):.2f} dBTP, {N / SR:.3f} s')
