# Lo que comparten las partituras (desde el vídeo del columpio, 27-12-2026): los tiempos sacados de la voz y las manos de cada instrumento.
#   from banda_notas import *      (trae también todo lo de banda_comun)
# Sale tal cual de banda_roca.py. Los tiempos van en CUADROS (`di`, `fin`, `E`) y `F(cuadro)` los pasa a segundos.
import re

from banda_comun import *  # noqa: F401,F403

F = lambda f: f / FPS  # noqa: E731  segundo de un cuadro
_lim = lambda w: re.sub('[^a-z0-9]', '', w.lower())  # noqa: E731


def _la(w, n):
    return [p for p in PAL if _lim(p['w']) == w][n]


di = lambda w, n=0: _la(w, n)['a']  # noqa: E731  cuadro en que empieza la palabra
fin = lambda w, n=0: _la(w, n)['b']  # noqa: E731
E = {k: int(round(v * FPS)) for k, v in T.items()}  # principio de cada toma

MESA.update(celesta=(-7.0, 0.2, 0.45), arpa=(-6.0, -0.3, 0.45), violin=(-1.0, -0.3, 0.3), acordeon=(-1.0, -0.12, 0.2))
CAPA_GOLPE.update(platillo_crece_medio='platos', carraca='metal')


def pizz(c, t, m, f=.65, d=.3, capa='pizz'):
    c.pon(('bajos' if m < 43 else 'chelos' if m < 55 else 'violas' if m < 64 else 'violines') + '_pizz', t, m, d, f, capa='pizzbajo' if m < 50 and capa == 'pizz' else capa)


def bajo(c, t, m, d, f=.75, corto=True, tr=True):
    """el bajo de la orquesta: tuba, contrabajos, chelos y trombón, todos a una"""
    m2 = m if m >= 34 else m + 12
    if corto:
        c.pon('tuba_stac', t, m2, d, f, capa='tubas')
        if tr:
            c.pon('trombon_stac', t, m + 12, d, f * .56, capa='trombones')
    else:
        c.pon('tuba', t, m2, d, f, capa='tubas', suelta=.14, legato=True)
        if tr:
            c.pon('trombon', t, m + 12, d, f * .85, capa='trombones', suelta=.14, legato=True)
    c.arco('bajos', t, m, d, f)
    c.arco('chelos', t, m + 12, d, f)


def largo(c, sec, t, m, d, f=.5, g=.8, capa=None):
    """nota tenida y suave (sin ataque de arco corto)"""
    c.pon({'violines2': 'violines'}.get(sec, sec), t, m, d, f, g, capa or sec, suelta=.18, legato=True)


def madera(c, inst, t, m, d, f=.6, capa=None):
    """viento: corto si dura poco, tenido si dura más"""
    if inst == 'flautin':
        c.pon('flautin_stac', t, m, d, f, capa='flautin')
    elif d <= .3 and inst != 'oboe':
        c.pon(inst + '_stac', t, m, d, f, capa=capa or inst)
    elif inst == 'fagot':  # del fagot solo hay notas cortas grabadas: la larga la sostiene el chelo
        c.pon('fagot_stac', t, m, .3, f, capa='fagot')
        c.pon('chelos', t, m, d, f * .5, .7, 'chelos', suelta=.14, legato=True)
    else:
        c.pon(inst, t, m, d, f, capa=capa or inst, suelta=.12, legato=True)


def acordeon(c, t, notas, d, f=.6):
    for m in notas:
        c.toca('acordeon', 21, t, d, m, f)


def lamento(c, t, d, f=.75, a=56, b=54):
    """«gua, guaaa»: trombón y fagot que se caen, para los chistes"""
    c.pon('trombon', t, a, d * .45, f * .6, capa='trombones', suelta=.08)
    c.pon('trombon', t + d * .45, b, d * .75, f * .6, capa='trombones', suelta=.2)
    c.pon('fagot_stac', t, a - 12, d * .4, f * .6, capa='fagot')
    c.pon('fagot_stac', t + d * .45, b - 12, d * .5, f * .6, capa='fagot')


def chispas(c, t, notas, paso, f=.55, d=.9):
    """arpegio de campanillas (glock grabado y celesta detrás)"""
    for k, m in enumerate(notas):
        if 79 <= m <= 108:
            c.pon('glock', t + k * paso, m, d, f)
        c.toca('celesta', 8, t + k * paso, d, m, f)


def escala(c, t0, t1, notas, quien=('violines', 'violas'), f0=.5, f1=.85):
    """carrerilla de cuerda saltada, de t0 a t1 (la última nota no llega al golpe que viene)"""
    for k, m in enumerate(notas):
        u, w = t0 + (t1 - t0) * k / len(notas), f0 + (f1 - f0) * k / len(notas)
        if 'violines' in quien:
            c.pon('violines_spic', u, m, .07, w, .9, 'violines', suelta=.05)
        if 'violas' in quien:
            c.pon('violas_spic', u, m - 12, .07, w * .95, .8, 'violas', suelta=.05)
        if 'flauta' in quien:
            madera(c, 'flauta', u, m + 12 if m < 84 else m, .06, w * .7)
        if 'clarinete' in quien:
            madera(c, 'clarinete', u, m, .07, w * .8)
        if 'fagot' in quien:
            madera(c, 'fagot', u, m - 24, .07, w)


def compases(t0, t1, ideal=1.05, menos=1, partes=6):
    """cuántos compases caben entre dos momentos, y lo que dura cada corchea (6 por compás, en 6/8 y en 3/4)"""
    n = max(menos, int(round((t1 - t0) / ideal)))
    return n, (t1 - t0) / n / partes
