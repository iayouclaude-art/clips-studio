# Banda sonora de «Why Gangs Are Scared of Mozart» — versión 2, con instrumentos GRABADOS.
#   /opt/voz/venv/bin/python audio/banda_mozart.py src/videos/mozart out/mozart/mezcla.wav
# La versión 1 usaba violines sintetizados y 16 trozos sueltos cortados de golpe, y al usuario le sonaba «bug». Ahora:
#  · toca una orquesta de verdad (orquesta.py: notas grabadas CC0 + banco libre para clavecín, acordeón, tuba, campanas y ritmo);
#  · son pocas piezas y largas, cada una con su compás, que acaban con su cola natural y encajan en los cortes y las palabras;
#  · los efectos son grabaciones reales (audio/efectos, CC0) y no hay voces de sintetizador;
#  · sin saturación ni silencios a tijera: la música va por debajo de la voz con una bajada suave.
# Melodías de dominio público, arreglos propios: Pequeña serenata nocturna K. 525, Sonata K. 545 y Sinfonía 40 K. 550 (Mozart),
# «La donna è mobile» (Verdi). El ritmo de la banda y la polka del padre son originales.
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
# (tiempo en negras, duración en negras, nota): la serenata, compases 1 y 2, en la octava de arriba
SERENATA = [(0, .9, 79), (1.5, .42, 74), (2, .9, 79), (3.5, .42, 74), (4, .42, 79), (4.5, .42, 74), (5, .42, 79), (5.5, .42, 83), (6, .95, 86)]
# compás de fiesta para la serenata: bombo, caja con palmas y pandereta
BAILE = {'bombo': [(0, .85), (2, .8), (2.5, .5)], 'caja': [(1, .75), (3, .8), (3.75, .35)], 'palmas': [(1, .8), (3, .85)], 'pandereta': [(k / 2, .8 if k % 2 else .4) for k in range(8)]}
# compás de calle para la banda: bombo, tambor de freno de coche y yunque (hierros de verdad)
CALLE = {'bombo': [(0, .9), (1.5, .6), (2.5, .5), (3.5, .7)], 'freno': [(1, .55), (3, .7)], 'yunque': [(3, .3)], 'caja': [(1, .6), (3, .7), (3.75, .3)], 'tumba': [(.5, .4), (1.75, .5), (2.25, .4), (2.75, .6)],
         'platillo_palo': [(k / 2, .45 if k % 2 == 0 else .3) for k in range(8)]}
# el paso de la banda (en sol menor): lo tocan chelos, contrabajos y fagot; vuelve cuando la banda se muda de estación
BANDA = [(0, .4, 43), (1, .3, 43), (1.5, .4, 46), (2.5, .3, 43), (3, .4, 48), (3.5, .4, 49), (4, .4, 50), (5, .3, 49), (5.5, .4, 48), (6.5, .3, 46), (7, .4, 41), (7.5, .4, 42),
         (8, .3, 43), (8.5, .3, 43)]

# ---- A · gancho: la serenata con ritmo desde el primer cuadro; la carrera baja de golpe y cae en el corte a Londres,
#      justo al acabar «him!» (encima de la palabra la tapaba)
HIM = T['t3']
c = Pieza('A serenata', 0.0, HIM + 0.25)
q = HIM / 8
for b, d, m in SERENATA:
    c.unisono(b * q, m, d * q, 0.85)
    c.toca('clave', 6, b * q, d * q, m - 12, 0.7)
    c.toca('clave', 6, b * q, d * q, m, 0.6)
for b in (0, 2, 4, 5):
    c.toca('timbales', 47, b * q, 0.6, 43, 0.8)
c.toca('timbales', 47, 6 * q, 0.8, 38, 0.85)
for k, m in enumerate((86, 84, 83, 81)):  # la escala que corre con ellos
    c.unisono((7 + k / 4) * q, m, 0.25 * q, 0.6 + 0.04 * k, con=('violines2', 'violas'))
    c.toca('clave', 6, (7 + k / 4) * q, 0.2 * q, m - 12, 0.5)
    c.toca('timbales', 47, (7 + k / 4) * q, 0.2, 38, 0.45 + 0.12 * k)
c.acorde(HIM, (31, 43, 55, 59, 62, 67, 71, 74, 79), 0.34, 0.95, timbal=43, plato=0.75)
c.ritmo(0.0, q, BAILE, 8)
c.aj.update(clave=-7, palmas=-3, pandereta=-3)  # con el clavecín (banco sintético) delante, el «oído» lo tomaba por un acordeón
c.lista(1.0)

# ---- B · Elm Park: cuatro campanadas de Londres y el paso de la banda, que crece hasta el mazazo
SMASH = dice('smashed') + 0.02
c = Pieza('B la banda', T['t3'] + 0.03, SMASH + 0.3)
t4 = T['t4']
q = (SMASH - t4) / 9
for k, m in enumerate((71, 69, 67, 62)):
    c.toca('campanas', 14, t4 - (4 - k) * q * 2 / 3, 1.2, m, 0.62)
    c.toca('campanas', 14, t4 - (4 - k) * q * 2 / 3, 1.2, m - 12, 0.5)
c.pon('bajos_pizz', t4 - 4 * q * 2 / 3, 31, 1.0, 0.7, capa='pizzbajo')
for k in range(3):
    c.golpe('caja', t4 - q + (k + 1) * q / 4, 0.25 + 0.12 * k)
for b, d, m in BANDA:
    f = 0.68 + 0.03 * b
    c.arco('chelos', t4 + b * q, m, d * q, f)
    c.arco('bajos', t4 + b * q, m - 12, d * q, f)
    c.pon('fagot_stac', t4 + b * q, m + 12, d * q, f, capa='fagot')
    c.pon('trombon_stac', t4 + b * q, m, d * q, f, capa='trombones')
for b in (0.5, 2, 4.5, 6, 8):  # golpes cortos de violas y violines
    for m in ((55, 58, 62) if b != 6 else (54, 57, 60)):
        c.arco('violas', t4 + b * q, m, 0.16, 0.55 + 0.03 * b)
c.tremolo(t4 + 5 * q, SMASH - 0.02, (74, 79), 0.2, 0.75)
c.redoble(t4 + 7 * q, SMASH - 0.01, 43, 0.15, 0.85)
c.ritmo(t4, q, CALLE, 9)
c.acorde(SMASH, (31, 43, 49, 55, 58, 64, 67, 73, 79), 0.3, 0.98, timbal=43, plato=0.9)
c.aj.update(violines=-3, metal=-3, tambor=-2, trombones=-3)  # los hierros caían encima de «station»
c.lista(0.0)

# ---- C · el despacho: misterio (séptima de dominante, trémolo y redoble) y «MOZART!» con toda la orquesta
MOZ = dice('mozart', 0) + 0.01
c = Pieza('C contratan a...', T['t8'] + 0.08, T['t9'], cola=1.4)
c.tremolo(T['t8'] + 0.08, MOZ - 0.12, (50, 57, 60, 66), 0.3, 0.95)
c.pon('bajos', T['t8'] + 0.1, 38, MOZ - T['t8'] - 0.3, 0.5, 0.8, suelta=0.1)
c.redoble(dice('hires') - 0.1, MOZ - 0.01, 38, 0.12, 0.95)
for k, m in enumerate((74, 76, 78)):
    c.unisono(MOZ - (3 - k) * 0.075, m, 0.075, 0.7 + 0.08 * k, con=('violines', 'violines2', 'violas'))
c.acorde(MOZ, (31, 43, 50, 55, 59, 62, 67, 71, 74, 79, 83), 0.75, 0.95, timbal=43, plato=0.85)
c.toca('timbales', 47, MOZ + 0.28, 0.5, 38, 0.6)
c.toca('timbales', 47, MOZ + 0.42, 0.7, 43, 0.75)
for k, m in enumerate((79, 83, 86, 91, 95, 98)):  # brillo del fantasma
    c.pon('glock', MOZ + 0.05 + 0.06 * k, m, 0.9, 0.6)
c.lista(1.5)

# ---- D · «No weapons, no dogs»: pizzicato con la dominante, que pide volver a la serenata
t9, t10 = T['t9'], T['t10']
q = (t10 - t9) / 3
c = Pieza('D pizzicato', t9, t10, cola=1.0)
for k, m in enumerate((62, 66, 69, 72, 69, 66)):
    c.pon('violines_pizz', t9 + k * q / 2, m, 0.4, 0.75, capa='pizz')
    c.pon('violas_pizz', t9 + k * q / 2, m - 12, 0.4, 0.65, 0.7, capa='pizz')
for k, m in enumerate((38, 45, 38)):
    c.pon('bajos_pizz', t9 + k * q, m, 0.6, 0.8, capa='pizzbajo')
    c.pon('chelos_pizz', t9 + k * q, m + 12, 0.5, 0.7, 0.6, capa='pizzbajo')
c.lista(-1.0)

# ---- E · «Just violins»: dos compases de serenata: el primero, solo violines; el segundo, la orquesta y el ritmo; «out!»
c = Pieza('E solo violines', t10, T['t12'], cola=1.6)
for b, d, m in SERENATA:
    c.unisono(t10 + b * q, m, d * q, 0.8 if b < 4 else 0.88, con=('violines', 'violines2') if b < 4 else ('violines', 'violines2', 'violas', 'chelos', 'bajos'))
    if b >= 4:
        c.toca('clave', 6, t10 + b * q, d * q, m - 12, 0.7)
OUTS = dice('out') - 0.01
q8 = (OUTS - t10) / 8  # el octavo tiempo cae en «out!»
for b in (4, 5):
    c.toca('timbales', 47, t10 + b * q, 0.5, 43, 0.8)
c.toca('timbales', 47, t10 + 6 * q, 0.7, 38, 0.85)
for k in range(4):
    c.toca('timbales', 47, OUTS - (4 - k) * q8 / 4, 0.2, 38, 0.4 + 0.12 * k)
    c.arco('violines', OUTS - (4 - k) * q8 / 4, (81, 83, 81, 83)[k], 0.1, 0.6 + 0.07 * k)
    c.arco('violines2', OUTS - (4 - k) * q8 / 4, (69, 71, 69, 71)[k], 0.1, 0.6 + 0.07 * k)
c.acorde(OUTS, (38, 50, 54, 60, 66, 69, 72, 78, 84), 0.34, 0.92, timbal=38, plato=0.6)
c.ritmo(t10 + 4 * q, q, BAILE, 4)
c.lista(0.5)

# ---- F · las cifras: tres preguntas (cuerda que martillea) y tres caídas (escala que baja y golpe grave con el pedestal)
c = Pieza('F las cifras', T['t12'], T['t15'], cola=1.6)
CAI = [(T['t12'], dice('down', 0), (54, 57, 60), 74, (79, 78, 76, 74, 72, 71), (31, 43, 50, 55, 59, 62, 67), 43),
       (T['t13'], dice('down', 1), (55, 59, 65), 77, (84, 83, 81, 79, 77, 76), (36, 48, 52, 55, 60, 64, 72), 36),
       (T['t14'], dice('down', 2), (55, 57, 61), 79, (86, 85, 83, 81, 79, 78), (38, 50, 54, 57, 62, 66, 74), 38)]
for a, d, ac, alto, esc, fin, tim in CAI:
    paso = (d - a - 0.02) / 6
    for k in range(6):
        t = a + 0.02 + k * paso
        for m in ac[:2]:
            c.arco('violas', t, m, 0.12, 0.5 + 0.06 * k)
        c.arco('violines2', t, ac[2] + 12 if ac[2] < 58 else ac[2], 0.12, 0.5 + 0.06 * k)
        c.arco('chelos', t, ac[0] - 12, 0.12, 0.45 + 0.06 * k)
    c.tremolo(a + 0.02, d - 0.03, (alto,), 0.25, 0.8)
    for k, m in enumerate(esc):
        t = d + k * 0.055
        c.arco('violines', t, m, 0.07, 0.85 - 0.03 * k)
        c.arco('violines2', t, m - 12, 0.07, 0.85 - 0.03 * k)
        c.toca('clave', 6, t, 0.07, m - 12, 0.7)
    c.acorde(d + 0.33, fin, 0.3 if d < CAI[2][1] else 0.14, 0.9, timbal=tim)
MAS = dice('more')
for k, m in enumerate((86, 84, 83, 81, 79, 78)):
    c.arco('violines', MAS + k * 0.05, m, 0.06, 0.85)
    c.arco('violines2', MAS + k * 0.05, m - 12, 0.06, 0.85)
c.acorde(MAS + 0.31, (31, 43, 50, 55, 59, 62, 67, 71, 74, 79), 0.36, 0.98, timbal=43, plato=0.8)
c.lista(0.0)

# ---- G · «Wait, how?»: dos notas de pregunta y un pizzicato de puntillas mientras la banda se enfada en el banco
HOW, THE = dice('how'), dice('the', 3)
c = Pieza('G ¿y cómo?', HOW, T['t16'], cola=1.0)
for t, m in ((HOW + 0.2, 64), (HOW + 0.36, 70)):
    c.pon('violines_pizz', t, m, 0.5, 0.7, capa='pizz')
    c.pon('violas_pizz', t, m - 12, 0.5, 0.6, 0.7, capa='pizz')
q = (T['t16'] - THE) / 3
for b, m in ((0, 64), (.5, 67), (1, 71), (1.5, 70), (2, 71), (2.5, 67)):
    c.pon('violines_pizz', THE + b * q, m, 0.4, 0.7, capa='pizz')
    c.pon('clarinete_stac', THE + b * q, m, 0.18, 0.6, 0.8, capa='clarinete')
for b, m in ((0, 40), (1, 35), (2, 40), (2.5, 42)):
    c.pon('bajos_pizz', THE + b * q, m, 0.5, 0.75, capa='pizzbajo')
c.aj.update(clarinete=-3)
c.lista(-1.5)

# ---- H · el salón de Viena: la sonata al clavecín con cuerda suave; en «yours!» la orquesta se atraganta y todos miran
YOU = dice('yours') + 0.01
t16 = T['t16']
q = (YOU - t16) / 4
c = Pieza('H Viena', t16, YOU + 0.2, cola=1.5)
for b, d, m in ((0, 1.95, 79), (2, .95, 83), (3, .85, 86)):
    c.toca('clave', 6, t16 + b * q, d * q, m, 0.85)
    c.pon('violines', t16 + b * q, m, d * q, 0.45, 0.9, suelta=0.08, legato=True)
for k in range(8):
    c.toca('clave', 6, t16 + k * q / 2, 0.45 * q, (55, 62, 59, 62)[k % 4], 0.6)
c.pon('chelos', t16, 43, 1.9 * q, 0.45, legato=True)
c.pon('chelos', t16 + 2 * q, 47, 1.7 * q, 0.45, legato=True, suelta=0.06)
c.pon('violas', t16, 59, 3.7 * q, 0.4, 0.8, legato=True, suelta=0.06)
c.acorde(YOU, (39, 51, 54, 57, 60, 66, 69, 75), 0.16, 0.95, timbal=39)
c.aj.update(clave=8)
c.lista(0.0)

# ---- I · la música de papá: polka de acordeón, tuba y clarinete, contentísima; acaba en su sitio, con el portazo de «home!»
HOME = dice('home') + 0.01
t17 = T['t17'] + 0.02
q = (HOME - t17) / 10
c = Pieza('I la polka de papá', t17, HOME, cola=1.4)
MEL = [(0, .5, 79), (.5, .5, 76), (1, .5, 79), (1.5, .5, 84), (2, .5, 83), (2.5, .5, 81), (3, .9, 79), (4, .5, 77), (4.5, .5, 74), (5, .5, 77), (5.5, .5, 83), (6, .5, 81), (6.5, .5, 79),
       (7, .9, 76), (8, .5, 74), (8.5, .5, 76), (9, .5, 77), (9.5, .5, 83), (10, .5, 84)]
BAJ = [36, 43, 36, 43, 38, 43, 36, 43, 38, 43]
ACO = [(64, 67, 72)] * 4 + [(62, 65, 71)] * 2 + [(64, 67, 72)] * 2 + [(62, 65, 71)] * 2
for b, d, m in MEL:
    c.pon('clarinete_stac' if d < .8 else 'clarinete', t17 + b * q, m, d * q * 0.85, 0.85, capa='clarinete', **({} if d < .8 else dict(legato=True)))
    c.pon('trompeta_stac', t17 + b * q, m - 12 if m > 81 else m, 0.2, 0.75, capa='trompetas')
    c.pon('flautin_stac', t17 + b * q, m + 12, 0.15, 0.6, capa='flautin')
    c.toca('acordeon', 21, t17 + b * q, d * q * 0.8, m, 0.7, bank=8)
for k in range(10):
    c.pon('tuba_stac', t17 + k * q, BAJ[k], 0.24, 0.9, capa='tuba')
    c.pon('bajos_pizz', t17 + k * q, BAJ[k], 0.4, 0.8, capa='pizzbajo')
    c.golpe('bombo', t17 + k * q, 0.7 if k % 2 == 0 else 0.55)
    c.golpe('caja', t17 + (k + .5) * q, 0.6)
    c.golpe('platillo_palo', t17 + (k + .5) * q, 0.4)
    for m in ACO[k]:
        c.pon('trombon_stac' if m < 66 else 'trompa_stac', t17 + (k + .5) * q, m - 12 if m > 70 else m, 0.12, 0.6, 0.8, capa='trombones')
        c.toca('acordeon', 21, t17 + (k + .5) * q, 0.3 * q, m - 12, 0.6, bank=8)
for m in (60, 64, 67, 72, 76, 84):
    c.pon('clarinete_stac' if m > 70 else 'trombon_stac' if m < 66 else 'trompa_stac', HOME, m, 0.25, 0.9, capa='clarinete' if m > 70 else 'trombones')
    c.toca('acordeon', 21, HOME, 0.3, m, 0.8, bank=8)
c.pon('trompeta_stac', HOME, 72, 0.25, 0.9, capa='trompetas')
c.pon('tuba_stac', HOME, 36, 0.3, 0.95, capa='tuba')
c.golpe('plato_corto', HOME, 0.9)
c.golpe('bombo', HOME, 0.9)
c.aj.update(pizzbajo=-5, clarinete=2, acordeon=-7, trompetas=1, tuba=2, trombones=-1, tambor=0, platos=-3)
c.lista(0.5)

# ---- J · cuarenta estaciones: la serenata otra vez, con todo
t19, t20 = T['t19'], T['t20']
q = (t20 - t19) / 4.5
c = Pieza('J cuarenta Mozarts', t19, t20, cola=1.2)
for b, d, m in ((0, .9, 79), (1.5, .42, 74), (2, .42, 79), (2.5, .42, 74), (3, .42, 79), (3.5, .42, 83), (4, .5, 86)):
    bajo = 12 if b > 3.2 else 0  # con «Mozart» encima, la melodía se va una octava abajo y sin flauta
    c.unisono(t19 + 0.01 + b * q, m - bajo, d * q, 0.72 if bajo else 0.9, con=('violines', 'violas', 'chelos', 'bajos') if not bajo else ('violines', 'chelos', 'bajos'))
    c.toca('clave', 6, t19 + 0.01 + b * q, d * q, m - 12, 0.5 if bajo else 0.7)
    if not bajo:
        c.arco('violines2', t19 + 0.01 + b * q, m - 12, d * q, 0.9)
        c.pon('flauta_stac', t19 + 0.01 + b * q, min(96, m + 12), 0.2, 0.7, capa='flauta')
for b in (0, 2, 3):
    c.toca('timbales', 47, t19 + b * q, 0.5, 43, 0.85)
c.toca('timbales', 47, t19 + 4 * q, 0.6, 38, 0.85)
c.golpe('plato', t19, 0.6)
c.golpe('triangulo', t19 + 0.5 * q, 0.7)
c.ritmo(t19, q, BAILE, 4.4)
c.aj.update(clave=-7, palmas=-3, pandereta=-3)
c.lista(0.5)

# ---- K · Pavarotti: la orquesta le toca su aria y él suelta la nota (una voz de verdad)
PAV = dice('pavarotti')
c = Pieza('K Pavarotti', t20, T['t21'], cola=1.6)
q = (PAV - 0.02 - t20) / 6
for b, d, m in ((0, .9, 71), (1, .9, 71), (2, .9, 71), (3, 1.4, 74), (4.5, .45, 72), (5, .9, 69)):
    c.arco('violines', t20 + b * q, m + 12, d * q, 0.75, 0.7)
    c.arco('violines2', t20 + b * q, m, d * q, 0.8)
    c.pon('trompeta_stac' if d < 1.2 else 'trompeta', t20 + b * q, m, d * q, 0.65, 1.0, 'trompetas', **({} if d < 1.2 else dict(legato=True)))
for k in range(6):
    if k % 3 == 0:
        m = 43 if k == 0 else 38
        c.arco('bajos', t20 + k * q, m - 12 if m - 12 >= 28 else m, 0.22, 0.8)
        c.arco('chelos', t20 + k * q, m, 0.22, 0.8)
        c.toca('timbales', 47, t20 + k * q, 0.4, m, 0.7)
        c.pon('tuba_stac', t20 + k * q, m - 12, 0.22, 0.75, capa='tuba')
    else:
        for m in ((59, 62, 67) if k < 3 else (57, 60, 66)):
            c.pon('violas_pizz', t20 + k * q, m, 0.25, 0.7, 0.8, capa='pizz')
        c.golpe('caja', t20 + k * q, 0.3)
        c.golpe('triangulo', t20 + k * q, 0.5)
AGUDO = PAV + 0.3
c.acorde(PAV + 0.02, (31, 43, 50, 55, 59, 62, 67, 71, 74), 0.4, 0.72, timbal=43)
c.golpe('plato', AGUDO, 0.65)
c.golpe('bombo', AGUDO, 0.8)
c.tremolo(PAV + 0.35, T['t21'] - 0.02, (55, 62, 71), 0.35, 0.7)
c.pon('bajos', PAV + 0.35, 43, T['t21'] - PAV - 0.4, 0.6, legato=True, suelta=0.1)
c.redoble(PAV + 0.5, T['t21'] - 0.03, 43, 0.12, 0.8)
for m in (62, 67, 71, 79):
    c.toca('coro', 52, PAV + 0.35, T['t21'] - PAV - 0.4, m, 0.75)
# la nota la canta un hombre de verdad (grabación CC0), afinada a sol con vibrato de ópera; acaba con el corte, en el eco de la sala
v, _ = sf.read(os.path.join(HERE, 'efectos', 'cantante_sol.ogg'))
v = v[:ns(T['t21'] - AGUDO + 0.02)].copy()
v[-ns(0.09):] *= np.linspace(1, 0, ns(0.09))
v = shelf(peq(hp(v, 140), 2900, 5.0, 1.2), 7000, 2.0) * np.interp(np.arange(len(v)) / SR, [0, 0.35, 1.0], [0.8, 0.9, 1.15])
i = ns(AGUDO - c.a)
c.capa('cantante')[:, i:i + len(v)] += v[None, :]
c.aj.update(cantante=8, violines=-2, coro=-6, redoble=-2)
c.lista(1.0)

# ---- L · la noche: la Sinfonía 40 de puntillas; cuando llega el tren vuelve el paso de la banda
t21, t22, t23 = T['t21'] + 0.02, T['t22'], T['t23']
q = (t22 - t21) / 7
c = Pieza('L Sinfonía 40', t21, t22, cola=1.0)
for b, d, m in ((0, .45, 75), (.5, .45, 74), (1, .8, 74), (2, .45, 75), (2.5, .45, 74), (3, .8, 74), (4, .45, 75), (4.5, .45, 74), (5, .8, 74), (6, .9, 82)):
    c.pon('violines_pizz', t21 + b * q, m, 0.4, 0.75, capa='pizz')
    c.pon('violines_pizz', t21 + b * q, m - 12, 0.4, 0.65, 0.8, capa='pizz')
    c.pon('clarinete_stac', t21 + b * q, m, 0.16, 0.55, capa='clarinete')
for b in range(7):
    c.pon('bajos_pizz', t21 + b * q, (43, 43, 38, 38, 43, 43, 46)[b], 0.45, 0.7, capa='pizzbajo')
    c.pon('violas_pizz', t21 + (b + .5) * q, (55, 58)[b % 2], 0.25, 0.55, 0.45, capa='pizz')
c.aj.update(clarinete=-4)
c.lista(-2.0)
q = (t23 - t22) / 4
c = Pieza('M se mudan', t22, t23, cola=1.0)
for b, d, m in BANDA:
    if b < 4:
        c.arco('chelos', t22 + b * q, m, d * q, 0.8)
        c.arco('bajos', t22 + b * q, m - 12, d * q, 0.8)
        c.pon('fagot_stac', t22 + b * q, m + 12, d * q, 0.75, capa='fagot')
        c.pon('trombon_stac', t22 + b * q, m, d * q, 0.8, capa='trombones')
for b in (0.5, 2):
    for m in (55, 58, 62):
        c.arco('violas', t22 + b * q, m, 0.16, 0.6)
c.ritmo(t22, q, CALLE, 4)
c.aj.update(metal=-3, tambor=-2, trombones=-3)
c.lista(-1.5)

# ---- N · «guess who works there!»: la orquesta aguanta la respiración, susto, y la escala que sube hasta el primer compás del vídeo
WHO, THERE = dice('who'), dice('there', 0)
c = Pieza('N remate', t23, DUR - 0.05, cola=0.1)
c.tremolo(t23 + 0.02, DUR, (50, 57, 60, 66), 0.35, 0.9)
c.pon('bajos', t23 + 0.02, 38, DUR - t23, 0.55, 0.9, legato=True)
c.acorde(WHO + 0.02, (38, 50, 54, 60, 63, 66, 69, 72, 78), 0.16, 0.95, timbal=38, plato=0.5)
c.redoble(THERE - 0.05, DUR + 0.02, 38, 0.15, 0.95)
sube = (62, 64, 66, 67, 69, 71, 72, 74, 76, 78)
p0 = DUR - 0.035 - len(sube) * 0.058
for k, m in enumerate(sube):
    c.unisono(p0 + k * 0.058, m, 0.055, 0.6 + 0.035 * k, con=('violines', 'violines2') if m >= 67 else ('violines',))
    c.arco('violas', p0 + k * 0.058, m - 12, 0.055, 0.6 + 0.035 * k)
c.lista(1.0)

# se tocan todos los instrumentos del banco de una vez y se mezcla cada pieza
PED = [(c, k, L) for c in PIEZAS for k, L in c.notas.items()]
for (c, (capa, prog, bank, bat), L), y in zip(PED, O.bancos([(L, c.n, k[1], k[2], k[3]) for c, k, L in PED])):
    c.capa(capa)[:] += y
for c in PIEZAS:
    MUS += c.mezcla()

# ================================================================================================ efectos (grabaciones reales, CC0)
IFX = json.load(open(os.path.join(HERE, 'efectos', 'indice.json')))
S = np.zeros((2, N))
ECO = np.zeros((2, N))
_fx = {}
SUBSUELO = ('tubo', 'vestibulo', 'escalera')
TOMAS = P['tomas']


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
    e2 = eco if eco is not None else (0.5 if lugar(max(0, t)) in SUBSUELO else 0.3 if lugar(max(0, t)) == 'viena' else 0.08)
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


# gancho y huida
efecto('llaves', 0.42, -20, 0.3, agudos=9000)
efecto('silbido_suave', T['t1'] + 0.86, -15, 0.0)
efecto('sorpresa_hombre', T['t1'] + 1.28, -13, -0.5)
efecto('gritos_grupo', T['t2'] + 0.05, -14, 0.1, dura=1.5, sale=0.5)
for j, (cl, cad) in enumerate((('zapatilla', 4.4), ('bota', 4.0), ('zapato', 4.7))):
    pasos(T['t2'] + 0.03 + 0.07 * j, FIN['t2'] - 0.1, cad, -13, -0.4 + 0.4 * j, -0.6 + 0.6 * j, cl)
# Londres y la banda
efecto('autobus', T['t3'] - 0.2, -11, -0.1, dura=1.9, sale=0.7)
efecto('spray', T['t4'] + 0.06, -15, -0.45, dura=0.3, sale=0.08)
efecto('spray', dice('over') + 0.02, -15, -0.4, desde=0.1, dura=0.6, sale=0.2)
efecto('risa_malvada', T['t4'] + 0.55, -18, 0.2, -2, dura=1.1, sale=0.3)
efecto('silbido_aire', dice('robbed') - 0.12, -12, 0.2, graves=130)
efecto('sorpresa_mujer', dice('robbed') + 0.08, -13, 0.3)
pasos(T['t5'] + 0.08, FIN['t5'] - 0.02, 4.4, -15, 0.0, 0.5)
pasos(T['t6'] + 0.04, FIN['t6'] - 0.02, 4.6, -15, -0.4, 0.2, 'bota')
efecto('grito_hombre', dice('attacked') + 0.02, -15, 0.1, 1, dura=0.55, sale=0.25)
# los mazazos (los mismos segundos que MAZAZOS de londres.ts)
W_SM = dice('smashed')
for k, h in enumerate((W_SM - 17.45 / FPS, W_SM + 1.3 / FPS)):
    efecto('silbido_aire2', h - 0.12, -14 + 3 * k, -0.2)
    queda = (T['t8'] + 0.12 - h) if k else 0.8  # el estruendo se apaga con el corte al despacho, que si no tapa el reloj
    efecto(('mazo_1', 'mazo_2')[k], h, -7 + 2 * k, 0.1, -2, dura=queda, sale=0.3, eco=0.25)
    efecto(('mazo_3', 'golpe_maquina')[k], h, -10 + 3 * k, 0.0, -1, dura=queda, sale=0.3, eco=0.15)
efecto('cristal', W_SM + 0.07, -13, 0.2, dura=0.7, sale=0.4)
MON = T['t8'] + 0.06 - (W_SM + 0.14)  # las monedas ruedan hasta que se corta al despacho
efecto('monedas_muchas', W_SM + 0.14, -11, 0.3, dura=MON, sale=0.25)
efecto('monedas_pocas', W_SM + 0.24, -15, -0.25, dura=MON - 0.1, sale=0.25)
# el despacho: el reloj de pared y el fantasma
efecto('reloj', T['t8'] + 0.08, -13, 0.35, dura=MOZ - T['t8'] - 0.5, sale=0.3)
efecto('silbido_largo', MOZ - 0.42, -12, 0.0, dura=0.9)
efecto('sorpresa_hombre2', MOZ + 0.62, -12, -0.4)
# «no dogs»: el perro gime y se va
efecto('perro_gime', dice('dogs') + 0.12, -9, -0.35)
pasos(T['t10'] - 0.5, T['t10'] - 0.05, 8, -24, -0.3, -0.6, 'zapato', 7)
# los altavoces y la banda que se tapa los oídos y se va
efecto('sorpresa_hombre2', dice('speaker') + 0.16, -14, -0.35, -3)
efecto('sorpresa_hombre', dice('speaker') + 0.34, -15, 0.35, 2)
for j, (cl, c_) in enumerate((('bota', 2.5), ('zapatilla', 2.8), ('zapato', 2.3))):
    pasos(T['t11'] + 0.05 + 0.11 * j, FIN['t11'] - 0.05, c_, -17, -0.1 + 0.1 * j, 0.5 - 0.2 * j, cl)
# las cifras: el pedestal cae silbando y toca fondo; cada uno con su piedra
for k, t in enumerate([dice('down', j) for j in range(3)] + [dice('more')]):
    efecto('silbido_aire2', t - 0.04, -14, 0.0, -5)
    efecto(f'piedra_{1 + k % 3}', t + 0.29, -5, 0.0, -3)
    efecto('portazo_grave', t + 0.29, -10, 0.0, -6, agudos=500)
    if k < 3:
        efecto(('sorpresa_hombre', 'sorpresa_hombre2', 'sorpresa_mujer')[k], t + 0.06, -12, -0.15, (0, -2, 3)[k])
# el salón: charla y copas; en «yours!» se callan todos, y alguien tose
efecto('murmullo_salon', T['t16'] - 0.05, -14, 0.0, desde=1.0, dura=YOU - T['t16'] + 0.08, sale=0.06)
efecto('copas', T['t16'] + 0.3, -18, 0.45, dura=0.9, sale=0.4)
efecto('copas2', T['t16'] + 1.0, -21, -0.5, dura=0.7, sale=0.4)
efecto('grito_sorpresa_publico', YOU + 0.02, -10, 0.0, dura=0.95, sale=0.35, eco=0.4)
# la fiesta
efecto('ninos', T['t17'] - 0.02, -17, 0.2, dura=1.3, sale=0.6)
efecto('ninos_risa', T['t17'] + 1.0, -21, -0.3, dura=2.4, sale=0.8)
for j, (cl, c_) in enumerate((('zapato', 3.6), ('zapatilla', 4.0))):
    pasos(T['t18'] + 0.05 + 0.1 * j, HOME - 0.2, c_, -17, 0.1, 0.8 - 0.2 * j, cl, 1.5)
efecto('portazo', HOME + 0.0, -7, 0.4)
efecto('portazo_grave', HOME + 0.01, -8, 0.4)
efecto('oooh_publico', HOME + 0.1, -12, -0.1, dura=1.0, sale=0.7)
# Pavarotti: se tapan los oídos
efecto('silbido_suave', T['t19'] - 0.1, -14, 0.0)
efecto('sorpresa_hombre', PAV + 0.22, -13, -0.4, -1)
efecto('sorpresa_hombre2', PAV + 0.42, -14, 0.4, 1)
# la noche, el tren y la banda que baja
efecto('tren_llega', T['t22'] - 1.1, -15, -0.4, dura=2.6, sale=1.0)
efecto('aire_puertas', dice('gang', 1) - 0.12, -20, -0.4, dura=0.75, sale=0.35)
for j, (cl, c_) in enumerate((('bota', 2.6), ('zapatilla', 2.9), ('zapato', 2.4))):
    pasos(dice('simply') + 0.12 * j, FIN['t22'] - 0.05, c_, -17, -0.5 + 0.1 * j, 0.3 - 0.15 * j, cl)
# «who works there!»: aparece y se les hiela la sonrisa
efecto('silbido_aire', WHO - 0.13, -11, 0.0, graves=130)
efecto('sorpresa_grupo', WHO + 0.2, -10, 0.0, dura=0.8, sale=0.3)
efecto('sorpresa_hombre', WHO + 0.14, -12, 0.4, -2)
efecto('llaves', THERE + 0.12, -19, 0.1, agudos=9000)

S += convolve_st(ECO, make_ir(1.4, 33, hf=0.7, early=[(0.023, 0.5, -0.6), (0.041, 0.45, 0.6)]))[:, :N] * 0.5
S = hp(S, 45)

# ---- ambiente de cada sitio, muy bajo, con fundidos de un tercio de segundo entre sitios
AMB = np.zeros((2, N))
CAMA = {'tubo': ('metro_ambiente', 0), 'vestibulo': ('metro_ambiente', -2), 'escalera': ('metro_ambiente', 0), 'despacho': ('metro_ambiente', -7), 'viena': ('murmullo_salon', -30),
        'fiesta': ('ninos_risa', -12), 'calle': ('calle', -3), 'noche': ('grillos', -3)}


def bucle(y, n, des):
    """n muestras de y desde `des`; si se acaba, vuelve a empezar con un fundido de medio segundo, nunca al revés"""
    c = min(ns(0.5), len(y) // 4)
    r_ = np.linspace(0, 1, c)
    uno = y[:len(y) - c].copy()
    uno[:c] = y[:c] * np.sqrt(r_) + y[len(y) - c:] * np.sqrt(1 - r_)
    return np.take(uno, np.arange(des, des + n), mode='wrap')


grupos = []
for t in TOMAS:
    k = ('noche' if t['hora'] == 'noche' else 'calle') if t['lugar'] == 'calleelm' else t['lugar']
    if grupos and grupos[-1][2] == k:
        grupos[-1][1] = t['b'] / FPS
    else:
        grupos.append([t['a'] / FPS, t['b'] / FPS, k])
for a, b, k in grupos:
    n_, g_ = CAMA[k]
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


# la voz manda: la música baja 2,5 dB mientras se habla, con entrada y salida lentas (sin bombeo entre palabra y palabra)
ctrl = 200
nc = int(DUR * ctrl) + 2
va = np.zeros(nc)
for p in PAL:
    va[max(0, int((p['t0'] - 0.12) * ctrl)):int((p['t1'] + 0.28) * ctrl)] = 1
va = ndimage.gaussian_filter1d(va, 0.09 * ctrl)
VA = np.interp(np.arange(N) / SR, np.arange(nc) / ctrl, va)
duck = dbg(-2.5 * VA)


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


mus = hp(MUS, 32)
mus = peq(mus, 2400, -2.5, 0.7)  # hueco para las consonantes de la voz
mus = shelf(mus, 7500, 2.0)
mus *= dbg(Lv - 7.5 - integrated(mus))
rms = 20 * np.log10(np.sqrt((mus ** 2).mean()) + 1e-9)
mus = compresor(mus, rms + 3.5)
mus = aparta(mus * duck[None, :], 5.0)
mus *= dbg(Lv - 8.0 - integrated(mus))
amb = AMB * dbg(Lv - 26.0 - integrated(AMB))
efx = aparta(compresor(S, 20 * np.log10(VOZ_RMS) - 6.0, 2.5), 5.0)
flojas = palabras_flojas(mus, efx)
mus, efx = aparta(mus, flojas), aparta(efx, flojas)
mix0 = VOZ + mus + efx + amb
c_ = dbg(-1.3)


def limitar(x):
    up = np.abs(signal.resample_poly(x, 4, 1, axis=-1)).max(0)
    pk = np.pad(up, (0, max(0, 4 * N - len(up))))[:4 * N].reshape(N, 4).max(1)
    gr = np.minimum(1.0, c_ / np.maximum(pk, 1e-12))
    gr = ndimage.minimum_filter1d(gr, 2 * ns(0.004) + 1)
    gr = ndimage.uniform_filter1d(gr, 2 * ns(0.004) + 1)
    return x * gr[None, :]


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
