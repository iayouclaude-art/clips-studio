# Banda sonora de «The King's Chair Nobody Could Escape», con instrumentos GRABADOS y sonidos reales (CC0).
#   /opt/voz/venv/bin/python audio/banda_silla.py src/videos/silla out/silla/mezcla.wav
# Todo sale de un minueto de corte propio en re mayor (re fa# la | re do#si | la sol fa# | mi…). El chiste es que al minueto le falta siempre la
# última nota: cada vez que va a caer en el re, lo da el pedo de la silla. Al final la carrerilla la-si-do# entra en el primer compás (bucle).
# Los tiempos salen de las palabras de la voz, igual que las tomas (tiempos.ts): si cambia la voz, todo se recoloca solo.
import re

from banda_comun import *  # noqa: F401,F403

F = lambda f: f / FPS  # noqa: E731  segundo de un cuadro
_lim = lambda w: re.sub('[^a-z0-9]', '', w.lower())  # noqa: E731


def _la(w, n):
    return [p for p in PAL if _lim(p['w']) == w][n]


di = lambda w, n=0: _la(w, n)['a']  # noqa: E731  cuadro en que empieza la palabra
fin = lambda w, n=0: _la(w, n)['b']  # noqa: E731
E = {k: int(round(v * FPS)) for k, v in T.items()}  # principio de cada toma (S01, S02a…)
CIERRA = [di('run'), di('grabs') + 3, di('snap') + 1]
ABRE = di('free') + 1
PEDO = [di('farts') + 1, fin('and', 1) + 5, fin('and', 6) + 5, fin('seat', 2) + 9]
AGUA = [di('soaks') - 1, di('running') - 1]
CLAC = fin('seat', 2) + 1
CAE, COGE, BEBE, TIRA = di('drank') - 1, di('giant') + 3, di('glass') + 1, fin('wine') + 2
CADENA = E['S13'] + 9
CARTEL = [di('whoopee'), di('handcuffs'), di('water', 2)]
GOTEA = [di('one', 1) - 4, di('victim') - 2, di('admits') - 2]
RADIO = [di('water', 1), di('pipes'), di('bellows')]

RESONANCIA.update(salonrey=0.26, castillorey=0.2, rayosx=0.24, gruta=0.36, museosilla=0.36)
MESA.update(celesta=(-7.0, 0.2, 0.45), arpa=(-6.0, -0.3, 0.45), vibra=(-9.0, 0.15, 0.5), cajita=(-6.0, 0.1, 0.5), clave=(-5.0, 0.22, 0.26))
CAPA_GOLPE.update(platillo_crece_medio='platos')

ACO = {'D': (38, (62, 66, 69)), 'D/F#': (42, (62, 66, 69)), 'G': (43, (59, 62, 67)), 'A': (45, (61, 64, 69)), 'A7': (45, (61, 64, 67)), 'Bm': (47, (59, 62, 66)),
       'Dm': (38, (62, 65, 69)), 'Gm': (43, (58, 62, 67)), 'Adim': (45, (60, 63, 66)), 'F': (41, (60, 65, 69)), 'C7': (36, (58, 64, 67)), 'Bb': (46, (58, 62, 65))}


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
    if d <= .3 and inst != 'oboe':
        c.pon(inst + '_stac', t, m, d, f, capa=capa or inst)
    else:
        c.pon(inst, t, m, d, f, capa=capa or inst, suelta=.12, legato=True)


def clave(c, t, m, d, f=.6):
    c.toca('clave', 6, t, d, m, f)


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


def trino(c, t0, t1, m, sube=1, f0=.35, f1=.85, quien=('violines', 'oboe', 'clave')):
    """trino que crece y se corta de golpe: pide a gritos la nota siguiente (que la pone la silla)"""
    n = max(4, int(round((t1 - t0) / .062)))
    for k in range(n):
        u = t0 + (t1 - t0) * k / n
        x, w = m + (sube if k % 2 else 0), f0 + (f1 - f0) * k / n
        if 'violines' in quien:
            c.pon('violines_spic', u, x, .08, w, .9, 'violines', suelta=.05)
            c.pon('violas_spic', u, x - 12, .08, w * .9, .8, 'violas', suelta=.05)
        if 'oboe' in quien:
            c.pon('clarinete_stac', u, x, .07, w * .9, capa='clarinete')
        if 'clave' in quien:
            clave(c, u, x, .07, w)


# ================================================================================================ la partitura
# (tiempo, duración, nota): el minueto entero, ocho compases de tres
TEMA = [(0, .9, 74), (1, .9, 78), (2, .9, 81), (3, 1.8, 86), (5, .45, 85), (5.5, .45, 83), (6, .9, 81), (7, .9, 79), (8, .9, 78), (9, 1.8, 76), (11, .9, 69),
        (12, .9, 74), (13, .9, 78), (14, .9, 81), (15, 1.8, 83), (17, .45, 81), (17.5, .45, 79), (18, .9, 78), (19, .9, 76), (20, .9, 73), (21, 2.6, 74)]
ARMO = ['D', 'D/F#', 'D', 'A', 'D', 'G', 'A7', 'D']


def minue(c, t, q, b0, nb, mel=('cuerda', 'flauta', 'clave'), f=.72, acomp=('bajo', 'clave', 'cuerda'), timbal=False, hasta=None):
    """compases b0…b0+nb−1 del minueto desde el segundo t, a q segundos por tiempo"""
    for b, d, m in TEMA:
        if not (b0 * 3 <= b < (b0 + nb) * 3) or (hasta and t + (b - b0 * 3) * q > hasta):
            continue
        u, w = t + (b - b0 * 3) * q, f * (1.0 if b % 3 == 0 else .9)
        if 'cuerda' in mel:
            c.unisono(u, m, d * q, w, con=('violines', 'violines2'))
        if 'flauta' in mel:
            madera(c, 'flauta', u, m, d * q, w * .8)
        if 'oboe' in mel:
            madera(c, 'clarinete', u, m - 12, d * q, w * .8)
        if 'clave' in mel:
            clave(c, u, m, d * q, w)
            if d > .8:
                clave(c, u - .055, m + 2 if (m + 2) % 12 in (1, 2, 4, 6, 7, 9, 11) else m + 1, .05, w * .75)  # mordente de clavecín
        if 'trompeta' in mel:
            c.pon('trompeta_stac' if d * q < .35 else 'trompeta', u, m - 12 if m > 79 else m, d * q, w * .72, capa='trompetas', suelta=.12)
        if 'trompa' in mel:
            c.pon('trompa', u, m - 12, d * q, w * .75, capa='trompas', suelta=.14, legato=True)
    for k in range(nb):
        bm, ac = ACO[ARMO[b0 + k]]
        u = t + k * 3 * q
        if hasta and u > hasta:
            break
        if 'bajo' in acomp:
            c.arco('chelos', u, bm + 12 if bm < 41 else bm, .8 * q, f * .85)
            c.arco('bajos', u, bm, .8 * q, f * .8)
            pizz(c, u + 2 * q, bm + 7 if bm < 44 else bm - 5, f * .6)
        for j in (1, 2):
            for m in ac:
                if 'cuerda' in acomp:
                    c.arco('violas', u + j * q, m, .16, f * .6)
        if 'clave' in acomp:
            for j, m in enumerate((bm + 12 if bm < 41 else bm, ac[0], ac[1], ac[2], ac[1], ac[0])):
                clave(c, u + j * q / 2, m, .45 * q, f * (.7 if j else .85))
        if timbal:
            c.toca('timbales', 47, u, .5, 38 if bm not in (45,) else 45, f * .9)
            c.toca('timbales', 47, u + 2.5 * q, .3, 45, f * .5)


# ---- A · gancho: dos compases del minueto, con trompetas y timbal, hasta «run!»
q = F(CIERRA[0]) / 6
c = Pieza('A el trono', 0.0, F(CIERRA[0]))
minue(c, 0.0, q, 0, 2, mel=('cuerda', 'flauta', 'clave', 'trompeta'), f=.78, timbal=True)
c.golpe('triangulo', 0.0, .4)
c.golpe('platillo_palo', 0.0, .35)
for m in (57, 62, 66):
    c.pon('trompa', 0.0, m, 2.6 * q, .5, capa='trompas', suelta=.14, legato=True)
    c.pon('trompa', 3 * q, m, 2.4 * q, .5, capa='trompas', suelta=.14, legato=True)
c.redoble(4 * q, F(CIERRA[0]) - .02, 45, .1, .75)
c.aj.update(platos=-3)
c.lista(1.5)

# ---- B · «run!… it grabs you»: dos zarpazos de la orquesta y la cuerda que sale corriendo
t = F(CIERRA[0])
c = Pieza('B corre', t, F(E['S02b']), cola=.9, antes=.05)
c.acorde(t, (32, 44, 50, 53, 59, 62, 65, 68, 74, 77), .24, .92, timbal=44, plato=.55)
bajo(c, t, 32, .24, .9)
a, b = t + .16, F(CIERRA[1]) - .03
esc = (62, 64, 65, 67, 68, 70, 71, 73, 74, 76, 77, 79)
for k, m in enumerate(esc):
    u = a + (b - a) * k / len(esc)
    c.pon('violines_spic', u, m, .06, .5 + .03 * k, .9, 'violines', suelta=.05)
    c.pon('violas_spic', u, m - 12, .06, .5 + .03 * k, .8, 'violas', suelta=.05)
    if k % 2 == 0:
        c.pon('fagot_stac', u, m - 24, .07, .6, capa='fagot')
u = F(CIERRA[1])
c.acorde(u, (33, 45, 51, 54, 60, 63, 66, 69, 75, 78), .24, .95, timbal=45, plato=.6)
bajo(c, u, 33, .24, .95)
c.golpe('yunque', u, .55)
c.aj.update(platos=-2, metal=-2)
c.lista(1.5)

# ---- C · «it soaks your pants»: cascada de arpa, clavecín y flauta
t = F(E['S02b'])
c = Pieza('C chorro', t, F(E['S02c']), cola=.9, antes=.05)
u0 = F(AGUA[0])
n = 16
for k, m in enumerate((93, 90, 87, 84, 81, 78, 75, 72, 90, 87, 84, 81, 78, 75, 72, 69)):
    u = u0 + (F(E['S02c']) - .04 - u0) * k / n
    c.toca('arpa', 46, u, .7, m - 7, .8)
    clave(c, u, m - 12, .12, .6)
    madera(c, 'flauta', u, m, .07, .55)
    if k % 2 == 0:
        c.pon('violines_spic', u, m - 5, .07, .6, .9, 'violines', suelta=.05)
c.tremolo(t, F(E['S02c']) - .02, (57, 60, 63, 66), .4, .7)
bajo(c, u0, 38, .2, .8)
c.pon('trombon', u0, 57, .32, .55, capa='trombones', suelta=.1)
c.pon('trombon', u0 + .4, 54, .4, .55, capa='trombones', suelta=.16)
c.lista(.5)

# ---- D · «and then… it farts!»: todos aguantan la respiración; el silencio es para el pedo
t = F(E['S02c'])
SOLO = F(PEDO[0]) - .1
c = Pieza('D y entonces', t, F(E['S03']), cola=.5, antes=.05)
c.tremolo(t, SOLO, (57, 61, 64, 67, 73), .16, .85)
c.redoble(t + .2, SOLO, 45, .06, .75)
for k, m in enumerate((57, 58, 59, 60, 61)):
    pizz(c, t + (SOLO - t) * k / 5, m, .5 + .07 * k)
    c.pon('fagot_stac', t + (SOLO - t) * k / 5, m - 12, .09, .5, capa='fagot')
c.golpe('triangulo', F(PEDO[0]) + .36, .45)
c.lista(-.5)

# ---- E · el castillo del rey de Dinamarca: entrada real con notas de puntillo, trompetas, timbales y tambor
t = F(E['S03'])
q = (F(E['S04a']) - t) / 8
c = Pieza('E el castillo', t, F(E['S04a']), cola=.9, antes=.05)
MEL = [(0, .7, 74), (.75, .22, 74), (1, .7, 78), (1.75, .22, 78), (2, 1.4, 81), (3.5, .22, 79), (3.75, .22, 78), (4, .7, 76), (4.75, .22, 76), (5, .7, 79), (5.75, .22, 79), (6, .45, 78), (6.5, .45, 76), (7, .9, 74)]
for b, d, m in MEL:
    c.pon('trompeta_stac' if d * q < .3 else 'trompeta', t + b * q, m, d * q, .74, capa='trompetas', suelta=.12)
    c.pon('trompeta_stac' if d * q < .3 else 'trompeta', t + b * q, m - (3 if (m - 3) % 12 in (1, 2, 4, 6, 7, 9, 11) else 4), d * q, .6, .8, capa='trompetas', suelta=.12)
    c.unisono(t + b * q, m + 12 if m < 79 else m, d * q, .7, con=('violines', 'violines2'))
    c.pon('trompa', t + b * q, m - 12, d * q, .6, capa='trompas', suelta=.12)
for b, a in ((0, 'D'), (1, 'D/F#'), (2, 'D'), (3, 'Bm'), (4, 'A'), (5, 'G'), (6, 'A7'), (7, 'D')):
    bm, ac = ACO[a]
    bajo(c, t + b * q, bm, .55 * q, .72)
    for m in ac:
        c.arco('violas', t + (b + .5) * q, m, .14, .5)
        clave(c, t + b * q, m, .5 * q, .55)
        clave(c, t + (b + .5) * q, m, .4 * q, .42)
c.ritmo(t, q, {'caja': [(0, .5), (.75, .3), (1, .45), (1.75, .3), (2, .5), (2.5, .28), (2.75, .3), (3, .45), (3.5, .28), (3.75, .32)]}, 8)
for b, m in ((0, 38), (.75, 38), (1, 38), (2, 45), (2.75, 45), (3, 38), (4, 45), (4.75, 45), (5, 43), (6, 45), (6.5, 45), (7, 38)):
    c.toca('timbales', 47, t + b * q, .5, m, .7)
c.golpe('plato', t, .5)
c.golpe('platillo_palo', t + 4 * q, .3)
c.aj.update(platos=-3, trompetas=1.5)
c.lista(1.5)

# ---- F · «He smiles.»: una sonrisa que no es de fiar (clavecín y clarinete en menor)
t = F(E['S04a'])
c = Pieza('F sonríe', t, F(E['S04b']), cola=.5, antes=.05)
d = F(E['S04b']) - t
for k, m in enumerate((69, 70, 69, 68, 69, 74)):
    u = t + d * k / 7.5
    madera(c, 'clarinete', u, m - 12, .1 if k < 5 else .3, .6)
    clave(c, u, m, .1, .6)
for m in (50, 53, 57, 60):
    largo(c, 'chelos' if m < 55 else 'violas', t, m, d * .95, .4)
chispas(c, F(di('smiles')) + .1, (89, 93), .06, .6)
c.lista(-2.0)

# ---- G · «Please, have a seat!»: reverencia de clavecín y flauta, que se queda en la dominante
t = F(E['S04b'])
q = (F(E['S05']) - t) / 6
c = Pieza('G siéntese', t, F(E['S05']), cola=.6, antes=.05)
minue(c, t, q, 2, 2, mel=('flauta', 'clave', 'cuerda'), f=.62, acomp=('clave', 'cuerda'))
bajo(c, t + 3 * q, 45, 2 * q, .5, corto=False, tr=False)
c.golpe('triangulo', t + 3 * q, .5)
c.lista(-1.0)

# ---- H · «You sit down, and…»: fa# – mi – do# con trino… y el re lo da la silla
t = F(E['S05'])
c = Pieza('H se sienta', t, F(E['S06']), cola=.4, antes=.05)
for f, m, b in ((di('you', 3), 78, 38), (di('sit'), 76, 45), (di('down'), 73, 45)):
    c.unisono(F(f), m, .2, .66, con=('violines', 'violines2'))
    madera(c, 'flauta', F(f), m, .18, .5)
    pizz(c, F(f), b, .7)
    clave(c, F(f), m, .2, .6)
trino(c, F(di('down')) + .18, F(PEDO[1]) - .12, 73)
c.redoble(F(di('down')) + .2, F(PEDO[1]) - .12, 45, .05, .7)
c.lista(.5)

# ---- I · «Everybody heard that!»: la corte entera se queda helada; la peluca vuela con el flautín
t = F(E['S06'])
c = Pieza('I lo han oído', t, F(E['S07']), cola=.7, antes=.05)
c.acorde(t + .06, (39, 51, 57, 60, 63, 66, 69, 75, 78), .2, .8, timbal=39, plato=.3)
c.tremolo(t + .2, F(E['S07']) - .05, (63, 66, 69, 72, 78), .6, .25)
u0 = F(E['S06'] + 9)
for k, m in enumerate((74, 78, 81, 84, 87, 90, 93, 90, 86, 81)):
    madera(c, 'flautin', u0 + .045 * k, max(74, m), .05, .6)
lamento(c, F(di('that')) - .02, .5, .85, 57, 54)
c.aj.update(platos=-4)
c.lista(0.0)

# ---- J · «You try to get up…»: tres tirones, cada uno más alto; los hierros se cierran con el yunque
t = F(E['S07'])
c = Pieza('J atrapado', t, F(E['S08']), cola=1.0, antes=.05)
for f, m in ((di('try'), 50), (di('get'), 53), (di('up'), 57)):
    for j, x in enumerate((m, m + 4, m + 7)):
        c.pon('fagot_stac', F(f) + .06 * j, x - 12, .08, .7, capa='fagot')
        pizz(c, F(f) + .06 * j, x, .7)
        c.pon('violas_spic', F(f) + .06 * j, x + 12, .08, .55, .9, 'violas', suelta=.05)
    c.golpe('caja', F(f), .3)
a, b = F(di('but')), F(CIERRA[2]) - .04
c.tremolo(a, b, (50, 56, 62, 65, 71), .2, .95)
c.redoble(a, b, 38, .08, .85)
for k, m in enumerate((38, 39, 40, 41, 42, 43)):
    c.arco('bajos', a + (b - a) * k / 6, m, .1, .55 + .06 * k)
    c.arco('chelos', a + (b - a) * k / 6, m + 12, .1, .55 + .06 * k)
u = F(CIERRA[2])
c.acorde(u, (32, 44, 50, 53, 56, 62, 65, 68, 74, 80), .3, .95, timbal=44, plato=.65)
bajo(c, u, 32, .3, .95)
c.golpe('yunque', u, .7)
c.golpe('yunque', u + .13, .45)
c.aj.update(platos=-2, metal=-1)
c.lista(1.0)

# ---- K · «Then you hear running water…»: gotas de celesta, y el agua que baja en escalas
t = F(E['S08'])
c = Pieza('K agua', t, F(E['S09a']), cola=.8, antes=.05)
for k, m in enumerate((81, 80, 77, 74)):
    c.toca('celesta', 8, t + .08 + k * .2, .5, m, .62)
    pizz(c, t + .08 + k * .2, m - 24, .42)
u0, u1 = F(AGUA[1]), F(E['S09a']) - .02
q = (u1 - u0) / 8
for b in range(8):
    bm, ac = ACO[('Dm', 'Dm', 'Gm', 'Gm', 'A7', 'A7', 'Dm', 'A7')[b]]
    pizz(c, u0 + b * q, bm, .7)
    c.arco('chelos', u0 + b * q, bm + 12 if bm < 41 else bm, .5 * q, .5)
    esc = [ac[2] + 24, ac[1] + 24, ac[0] + 24, ac[2] + 12, ac[1] + 12, ac[0] + 12]
    for j, m in enumerate(esc):
        u = u0 + (b + j / 6) * q
        c.toca('arpa', 46, u, .5, m, .72 - .03 * j)
        clave(c, u, m - 12, .08, .5)
        if b >= 3:
            madera(c, 'flauta', u, max(72, m), .05, .42 + .02 * b)
    for m in ac:
        largo(c, 'violas', u0 + b * q, m, q * .96, .4, .7)
for f, m in ((di('running', 1), 74), (di('down', 1), 69), (di('legs'), 62)):  # el lamento de los pantalones
    c.pon('oboe', F(f), m + 5, .28, .55, capa='oboe', suelta=.14)
    c.pon('fagot_stac', F(f), m - 17, .16, .6, capa='fagot')
c.redoble(u1 - .5, u1, 45, .06, .7)
c.lista(-1.0)

# ---- L · la corte se parte de risa: el minueto con todos, los trombones se ríen y el rey cierra el compás
t = F(E['S09a'])
REY = next(F(p['a']) for p in PAL if _lim(p['w']) == 'king' and F(p['a']) > t)
q = (REY - t) / 9
c = Pieza('L se ríen', t, F(E['S10']), cola=.9, antes=.05)
minue(c, t, q, 4, 3, mel=('cuerda', 'flauta', 'clave', 'trompeta'), f=.8, timbal=True)
for k in range(3):
    for j in (1, 1.5, 2):
        c.pon('trombon_stac', t + (3 * k + j) * q, (57, 55, 57)[k], .1, .6, capa='trombones')
        c.pon('fagot_stac', t + (3 * k + j) * q, (45, 43, 45)[k], .1, .6, capa='fagot')
    c.golpe('pandereta', t + 3 * k * q, .5)
    c.golpe('pandereta', t + (3 * k + 1) * q, .3)
    c.golpe('pandereta', t + (3 * k + 2) * q, .3)
c.golpe('plato', t, .5)
c.redoble(t + 7 * q, REY - .02, 45, .1, .8)
c.acorde(REY, (26 + 12, 50, 54, 57, 62, 66, 69, 74, 78, 81, 86), .3, .92, timbal=38, plato=.55)
bajo(c, REY, 38, .28, .9)
c.aj.update(platos=-3)
c.lista(1.5)

# ---- M · radiografía: tictac de pizzicatos y vibráfono; cada pieza que aparece suena un escalón más alta
t = F(E['S10'])
z = F(E['S12'])
n = int(round((z - t) / .36))
q = (z - t) / n
c = Pieza('M radiografía', t, z, cola=1.0, antes=.05)
PASEO = [38, 45, 41, 45, 37, 45, 40, 45, 38, 45, 41, 45, 43, 46, 45, 49]
for k in range(n):
    pizz(c, t + k * q, PASEO[k % 16], .66)
    pizz(c, t + (k + .5) * q, PASEO[k % 16] + 12, .38)
    if k % 2:
        for m in (62, 65, 69) if PASEO[k % 16 - 1] in (38, 41) else (61, 64, 67):
            c.arco('violas', t + k * q, m, .1, .38)
    c.toca('vibra', 11, t + (k + .25) * q, .8, (74, 81, 77, 86, 73, 79, 76, 85)[k % 8], .5)
    c.golpe('claves', t + (k + .5) * q, .24)
for k, (b, m) in enumerate(((0, 74), (.5, 75), (1, 74), (2, 77), (2.5, 76), (3, 74))):
    madera(c, 'clarinete', t + b * q, m - 12, .16, .5)
for k, f in enumerate(RADIO + [di('seat', 1)]):
    r = 2 * k
    chispas(c, F(f), tuple(x + r for x in (74, 78, 81, 86)), .045, .6)
    for m in (50 + r, 57 + r, 62 + r, 66 + r):
        c.arco('chelos' if m < 55 else 'violas' if m < 62 else 'violines2', F(f), m, .16, .62)
    c.pon('trompa_stac', F(f), 62 + r, .14, .5, capa='trompas')
c.golpe('triangulo', t, .5)
c.lista(-2.0)

# ---- N · «Basically…»: tres carteles, tres «tachán», el último ya en la puerta de Austria
t = F(E['S12'])
c = Pieza('N en resumen', t, F(E['S13']), cola=.7, antes=.05)
for k, m in enumerate((50, 54, 57, 62)):
    pizz(c, t + .06 + k * (F(CARTEL[0]) - t - .1) / 4, m, .55)
for (f, bm, ac) in ((CARTEL[0], 43, (59, 62, 67, 71, 74)), (CARTEL[1], 45, (61, 64, 69, 73, 76)), (CARTEL[2], 47, (62, 66, 71, 74, 78))):
    for j, x in enumerate((-.15, -.075)):
        c.pon('trompeta_stac', F(f) + x, ac[3], .06, .55 + .1 * j, capa='trompetas')
        c.golpe('caja', F(f) + x, .4)
    c.acorde(F(f), (bm,) + ac, .2, .78, timbal=bm)
    bajo(c, F(f), bm, .18, .75)
    chispas(c, F(f), (ac[3] + 12, ac[4] + 12), .05, .6)
u = F(di('gun'))
c.acorde(u, (36, 48, 52, 58, 64, 67, 70, 76), .26, .85, timbal=48, plato=.35)
bajo(c, u, 36, .24, .85)
c.lista(0.5)

# ---- O · Austria: canción de taberna a tres, con acordeón, tuba y clarinete; el copón cae y se calla todo
t = F(E['S13'])
z = F(CAE)
nb = max(2, int(round((z - t) / 1.0)))
q = (z - t) / (3 * nb)
c = Pieza('O la taberna', t, z, cola=.35, antes=.05)
VALS = [(0, .9, 77), (1, .9, 81), (2, .9, 84), (3, 1.4, 86), (4.5, .45, 84), (5, .9, 82), (6, .9, 81), (7, .45, 82), (7.5, .45, 81), (8, .9, 79), (9, 1.8, 82), (11, .9, 79)]
for b, d, m in VALS:
    if b < 3 * nb:
        madera(c, 'clarinete', t + b * q, m - 12, d * q, .75)
        c.toca('acordeon', 21, t + b * q, d * q, m, .7)
        c.unisono(t + b * q, m, d * q, .55, con=('violines',))
for k in range(nb):
    bm, ac = ACO[('F', 'Bb', 'C7', 'C7')[k % 4]]
    bajo(c, t + 3 * k * q, bm, .5 * q, .8)
    for j in (1, 2):
        for m in ac:
            c.toca('acordeon', 21, t + (3 * k + j) * q, .3 * q, m, .55)
            c.arco('violas', t + (3 * k + j) * q, m, .1, .45)
        c.pon('trompa_stac', t + (3 * k + j) * q, ac[1], .1, .5, capa='trompas')
        c.golpe('pandereta', t + (3 * k + j) * q, .4)
    c.golpe('bombo', t + 3 * k * q, .5)
c.aj.update(acordeon=-1)
c.lista(1.0)

# ---- P · el copón: golpe, redoble de circo, cuatro tragos que suben y las estrellas del mareo
t = F(CAE)
c = Pieza('P el copón', t, F(E['S14a']), cola=.8, antes=.05)
bajo(c, t, 29 + 12, .5, .95, corto=False)
c.acorde(t, (41, 48, 53, 60, 65, 69), .4, .8, timbal=41, plato=.35)
c.tremolo(t + .3, F(BEBE) - .02, (60, 64, 67, 70, 76), .15, .8)
c.redoble(t + .3, F(BEBE) - .02, 48, .1, .8)
nt = 4
for k in range(nt):
    u = F(BEBE) + (F(TIRA) - F(BEBE)) * k / nt
    for inst, m in (('fagot', 41 + 2 * k), ('clarinete', 65 + 2 * k)):
        c.pon(inst + '_stac', u, m, .1, .75, capa=inst)
        c.pon(inst + '_stac', u + .09, m + 1, .08, .6, capa=inst)
    bajo(c, u, 41 + 2 * k, .1, .7, tr=False)
    c.golpe('caja', u, .35 + .1 * k)
u = F(TIRA)
c.acorde(u, (41, 53, 57, 60, 65, 69, 72, 77, 81), .28, .9, timbal=41, plato=.5)
for k, m in enumerate((93, 91, 92, 90, 91, 88, 89, 86)):
    c.toca('celesta', 8, u + .1 + .055 * k, .3, m, .6)
    madera(c, 'clarinete', u + .1 + .055 * k, m - 12, .05, .45)
c.aj.update(platos=-3)
c.lista(0.0)

# ---- Q · «Finally, the king sets you free.»: trompas y cuerda, y un destello al abrirse los hierros
t = F(E['S14a'])
lib = F(ABRE)
q = (lib - t) / 3
c = Pieza('Q libre', t, F(E['S14b']), cola=.8, antes=.05)
for b, m in enumerate((74, 78, 81)):
    c.unisono(t + b * q, m, q * .95, .6, con=('violines', 'violines2'))
    c.pon('trompa', t + b * q, m - 12, q * .95, .55, capa='trompas', suelta=.16, legato=True)
for m in (50, 57, 62, 66):
    largo(c, 'chelos' if m < 55 else 'violas' if m < 62 else 'violines2', t, m, lib - t, .45)
c.redoble(t + 1.5 * q, lib - .02, 45, .05, .5)
c.acorde(lib, (38, 50, 57, 62, 66, 69, 74, 78, 86), .28, .7, timbal=38)
chispas(c, lib, (86, 90, 93, 98), .045, .65)
for k, m in enumerate((62, 66, 69, 74, 78, 81, 86)):
    c.toca('arpa', 46, lib + .03 * k, .8, m, .6)
c.golpe('triangulo', lib, .6)
c.lista(-1.0)

# ---- R · la dignidad: el final del minueto, solemne, con trompeta y trompas; el do# se queda en el aire… y otra vez la silla
t = F(E['S14b'])
z = F(di('and', 6))
q = (z - t) / 8
c = Pieza('R dignidad', t, F(E['S15']), cola=.4, antes=.05)
minue(c, t, q, 4, 3, mel=('cuerda', 'trompa', 'trompeta'), f=.68, acomp=('bajo', 'cuerda'), timbal=True, hasta=z - .1)
for k, (m1, m2, m3) in enumerate(((57, 62, 66), (59, 62, 67))):
    for m in (m1, m2, m3):
        largo(c, 'violas' if m < 62 else 'violines2', t + 3 * k * q, m, 2.9 * q, .45)
trino(c, z - .02, F(PEDO[2]) - .1, 73, f0=.5, f1=.95)
c.redoble(z - .4, F(PEDO[2]) - .1, 45, .1, .8)
c.lista(0.5)

# ---- S · «Yep. It farts twice!»: tres notas de tuba y fagot, y un botón seco
t = F(E['S15'])
c = Pieza('S dos veces', t, F(E['S16']), cola=.6, antes=.05)
largo(c, 'chelos', F(di('yep')), 38, F(di('farts', 1)) - F(di('yep')) + .05, .42)  # sin este hilo de chelo, «Yep.» se queda en un hueco sin música
for f, m in ((di('yep'), 38), (di('farts', 1), 45), (di('twice'), 45)):
    bajo(c, F(f), m, .13, .8)
    c.pon('fagot_stac', F(f), m, .12, .7, capa='fagot')
    pizz(c, F(f), m + 12, .6)
u = min(F(di('twice')) + .32, F(E['S16']) - .14)
c.acorde(u, (38, 50, 57, 62, 66, 74), .12, .8, timbal=38, plato=.25)
c.lista(-0.5)

# ---- T · el museo: de puntillas, en menor; los retratos silban para disimular
t = F(E['S16'])
z = F(E['S17'])
n = max(8, int(round((z - t) / .36)))
q = (z - t) / n
c = Pieza('T nadie confiesa', t, z, cola=.9, antes=.05)
BAJ = [38, 45, 41, 45, 43, 50, 45, 49, 38, 45, 41, 45]
for k in range(n):
    pizz(c, t + k * q, BAJ[k % 12], .66)
    c.pon('fagot_stac', t + k * q, BAJ[k % 12], .12, .46, capa='fagot')
    pizz(c, t + (k + .5) * q, (62, 65, 62, 64, 62, 67, 61, 64)[k % 8], .36)
MENOR = [(0, .45, 74), (1, .45, 77), (2, .45, 81), (3, .9, 86), (4.5, .3, 85), (5, .3, 82), (6, .45, 81), (7, .45, 79), (8, .45, 77), (9, .9, 76), (10.5, .3, 73), (11, .3, 76)]
for b, d, m in MENOR:
    if b < n:
        madera(c, 'clarinete', t + b * q, m - 12, d * q, .6)
        clave(c, t + b * q, m, d * q, .42)
for k, f in enumerate(GOTEA):
    for j, m in enumerate((86, 89, 85)):
        madera(c, 'flauta', F(f) - .02 + .09 * j, m - k, .08, .5)
    c.toca('celesta', 8, F(f) + .27, .6, 74 + 2 * k, .6)
c.golpe('triangulo', t, .4)
c.lista(-2.0)

# ---- U · «The real chair is still in a Danish castle.»: el minueto otra vez, pequeño y con brillo
t = F(E['S17'])
z = F(E['S17b'])
q = (z - t) / 6
c = Pieza('U la de verdad', t, z, cola=.8, antes=.05)
minue(c, t, q, 0, 2, mel=('cuerda', 'clave', 'flauta'), f=.64)
for k in (0, 1):
    for m in (57, 62, 66):
        c.pon('trompa', t + 3 * k * q, m, 2.8 * q, .42, capa='trompas', suelta=.14, legato=True)
chispas(c, t + .02, (86, 90, 93), .05, .6)
c.golpe('triangulo', t, .55)
c.lista(-1.0)

# ---- V · «Go ahead… have a seat!»: fa# – mi – do# con trino, los hierros, y el re lo da la silla. La carrerilla entra en el primer cuadro
t = F(E['S17b'])
c = Pieza('V siéntate', t, DUR - .02, cola=.05, antes=.05)
for f, m, b in ((di('go', 1), 78, 38), (di('ahead'), 76, 45)):
    c.unisono(F(f), m, .24, .62, con=('violines', 'violines2'))
    madera(c, 'flauta', F(f), m, .2, .5)
    clave(c, F(f), m, .24, .6)
    pizz(c, F(f), b, .66)
trino(c, F(di('ahead')) + .3, F(CLAC) - .03, 73, f0=.25, f1=.95)
c.redoble(F(di('have', 1)), F(CLAC) - .03, 45, .06, .85)
c.acorde(F(CLAC), (33, 45, 51, 57, 60, 63, 69, 75), .14, .85, timbal=45, plato=.35)
c.golpe('yunque', F(CLAC), .5)
u0 = DUR - .385
for k, m in enumerate((69, 71, 73)):
    u = u0 + k * .1284
    c.unisono(u, m + 12, .1, .7 + .06 * k, con=('violines', 'violines2'))
    madera(c, 'flauta', u, m + 12, .09, .6)
    clave(c, u, m, .1, .7)
    pizz(c, u, (45, 47, 49)[k], .7)
    c.toca('timbales', 47, u, .12, 45, .4 + .12 * k)
c.aj.update(platos=-3, metal=-3)
c.lista(1.0)

toca()

# ================================================================================================ efectos (grabaciones reales, CC0)
R_ = R.normal


def clac(f, n_='hierro_1', nivel=-5.0, pan=0.0):
    """los hierros: portazo de hierro, trinquete y candado"""
    efecto(n_, F(f) - .012, nivel, pan, 1.5, dura=.62, sale=.3)
    efecto('candado', F(f) + (.08 if f == CIERRA[0] else .18), nivel - 5, pan, -3)  # cuando el candado sale en la imagen
    efecto('cadena_cae', F(f) + .03, nivel - 7, pan, -5)


def pies(f0, f1, cad, nivel, p0, p1, clase='zapato'):
    pasos(F(f0), F(f1), cad, nivel, p0, p1, clase)


# el gancho
efecto('campanillas', 0.0, -19, .2, dura=1.3, sale=.7)
efecto('silbido_suave', F(6), -20, .3)
clac(CIERRA[0], 'hierro_1', -5)
efecto('silbido_aire', F(E['S02a']) - .12, -15, -.2, graves=130)
clac(CIERRA[1], 'hierro_2', -5)
efecto('sorpresa_hombre', F(CIERRA[1]) + .1, -11, 0, dura=.36, sale=.1)
efecto('silbido_aire2', F(E['S02b']) - .1, -17, .2)
efecto('chorro', F(AGUA[0]), -9, 0, 1, dura=(E['S02c'] - AGUA[0]) / FPS + .7, sale=.6)
efecto('agua_1', F(AGUA[0]) + .12, -13, .2, 1, dura=.9, sale=.4)
efecto('ay_hombre', F(AGUA[0]) + .1, -14, 0, 1, dura=.5, sale=.14)
efecto('gota_1', F(E['S02c']) + .32, -17, -.2)
efecto('gota_2', F(E['S02c']) + .62, -17, .2)
efecto('pedo_1', F(PEDO[0]), -2.5, 0)
efecto('sorpresa_mujer', F(PEDO[0]) + .2, -18, .4, dura=.45, sale=.15)

# el castillo
efecto('silbido_largo', F(E['S03']) - .12, -17, 0, -2, dura=.8, sale=.35)
efecto('viva_grupo', F(E['S03']) + .3, -24, 0, dura=1.8, sale=.8)
pies(E['S03'] + 8, E['S04a'] - 26, 2.6, -18, -.4, .1)
efecto('silbido_suave', F(di('invites')) - .05, -18, .3)
# la sonrisa y la invitación
efecto('campanillas', F(di('smiles')) + .1, -15, .3, 4, dura=.7, sale=.4)
efecto('silbido_suave', F(di('please')), -18, .2, 2)
efecto('campanillas', F(di('seat')), -19, -.1, dura=.8, sale=.5)
# se sienta… y suena
efecto('paso_zapato_2', F(di('you', 3)) + .03, -16, -.1)
efecto('cojin_1', F(di('down')) - .06, -11, 0)
efecto('pedo_2', F(PEDO[1]), -1.5, 0)
efecto('grito_sorpresa_publico', F(E['S06']) + .05, -11, 0, dura=1.0, sale=.4)
efecto('plop_2', F(E['S06'] + 9), -12, -.4, 2)
efecto('silbido_aire', F(E['S06'] + 10), -15, -.4, 3, graves=150)
efecto('cojin_2', F(E['S06'] + 31), -20, .1, 3)
# intenta levantarse
for k, w in enumerate((('try', 0), ('get', 0), ('up', 0))):
    efecto('esfuerzo_hombre', F(di(*w)), -13 + k, 0, (-1, 0, 2)[k], dura=.4, sale=.12)
    efecto(f'cojin_{1 + k % 2}', F(di(*w)) + .05, -18, 0, k)
clac(CIERRA[2], 'hierro_1', -6)
efecto('sorpresa_hombre2', F(CIERRA[2]) + .16, -12, 0, dura=.4, sale=.12)
# el agua
for k, x in enumerate((.1, .42, .68)):
    efecto(f'gota_{1 + k}', F(E['S08']) + x, -11, (-.2, .25, 0)[k])
ag = F(AGUA[1])
efecto('chorro', ag, -13, .1, 1.5, dura=min(4.4, F(E['S09b']) - ag + .3), sale=.9)
efecto('agua_cae', ag + .05, -11, -.15, 0, dura=min(4.5, F(E['S09b']) - ag + .2), sale=.9)
efecto('agua_2', ag + .1, -13, .2, dura=.8, sale=.3)
efecto('oh_hombre', F(di('its')), -15, 0, 2, dura=.36, sale=.1)
# toda la corte se ríe
t = F(E['S09a'])
efecto('risa_publico', t, -9, 0, dura=2.1, sale=.7)
efecto('risas_tres', t + .25, -13, -.35, dura=2.5, sale=.8)
efecto('risa_mujeres', t + .7, -15, .4, dura=1.7, sale=.5)
efecto('risa_malvada', F(E['S09b']) - .1, -13, .3, -1, dura=1.5, sale=.5)
efecto('risa_hombre', F(di('laugh')), -15, -.2, 2, dura=.9, sale=.3)
# la radiografía
efecto('silbido_largo', F(E['S10']) - .1, -16, 0, 0, dura=.7, sale=.3)
efecto('escaner', F(E['S10']) + .1, -13, 0, dura=1.2, sale=.35)
efecto('cuerda_reloj', F(E['S10']) + .5, -20, .2, dura=1.5, sale=.3)
efecto('escaner', F(E['S11']), -19, .3, -4, dura=1.1, sale=.4)
efecto('burbujas', F(RADIO[0]), -11, 0, dura=.68, sale=.2)
efecto('desague', F(RADIO[0]) + .35, -14, -.2, dura=.8, sale=.2)
efecto('golpe_metal', F(RADIO[1]) - .01, -17, .3, 6, dura=.3, sale=.2)
efecto('agua_cae', F(RADIO[1]), -14, .3, 3, dura=.85, sale=.4)
efecto('aire_puertas', F(RADIO[2]), -14, 0, 3, dura=.5, sale=.25)
efecto('cojin_1', F(RADIO[2]) + .42, -14, 0, -2)
efecto('clic_2', F(di('seat', 1)), -14, 0)
# los tres carteles
for k, f in enumerate(CARTEL):
    efecto(f'plop_{1 + k}', F(f) - .02, -11, (-.3, .3, 0)[k], k)
efecto('pedo_chico', F(CARTEL[0]) + .12, -7, -.3)
efecto('grilletes', F(CARTEL[1]) + .1, -8, .3)
efecto('grilletes', F(CARTEL[1]) + .42, -12, .3, 2)
efecto('chorro', F(di('gun')) - .03, -12, 0, 6, dura=.22, sale=.08)
efecto('chorro', F(di('gun')) + .24, -13, 0, 7, dura=.2, sale=.08)
# Austria: las cadenas, el copón y los tragos
efecto('silbido_aire', F(E['S13']) - .1, -16, .2, graves=130)
efecto('cadenas', F(CADENA) - .05, -9, 0, -14, dura=1.5, sale=.6)
efecto('cadena_golpe', F(CADENA) + .06, -8, -.3, -13)
efecto('cadena_golpe', F(CADENA) + .17, -8, .3, -11)
efecto('candado', F(CADENA) + .3, -9, 0, -5)
efecto('sorpresa_hombre', F(CADENA) + .12, -13, 0, -2, dura=.4, sale=.1)
efecto('risa_hombre', F(di('wouldnt')), -16, .4, -4, dura=1.0, sale=.35)
efecto('copa_golpe', F(CAE) + .03, -5, 0, -4, sale=.1)
efecto('mazo_1', F(CAE) + .03, -12, 0, -4, dura=.5, sale=.25, agudos=1800)
efecto('agua_2', F(CAE) + .08, -13, 0, -3, dura=.7, sale=.3)
for k in range(4):
    efecto(f'trago_{(1, 2, 4, 3)[k]}', F(BEBE) + (F(TIRA) - F(BEBE)) * k / 4 - .05, -7, 0, -k * .7)
efecto('silbido_aire2', F(TIRA), -15, -.3, -3)
efecto('copa_golpe', F(TIRA) + .3, -14, -.6, 0)
efecto('campanillas', F(TIRA) + .12, -15, 0, 5, dura=.9, sale=.5)
# libre
efecto('llaves', F(E['S14a']) + .1, -12, .3, dura=.7, sale=.2)
efecto('grilletes', F(ABRE) - .12, -10, 0, -2)
efecto('hierro_2', F(ABRE), -13, 0, 4, dura=.4, sale=.25)
efecto('suspiro_hombre', F(ABRE) + .15, -15, -.1, dura=.7, sale=.25)
# de pie, chorreando y muy digno
efecto('cojin_2', F(di('stand')), -16, 0)
for k in range(5):
    efecto(f'gota_{1 + k % 3}', F(di('stand') + 9 + 13 * k), -15 + R_(0, 1), -.15 + .07 * k, R_(0, 1))
efecto('pedo_3', F(PEDO[2]), -1.5, 0)
efecto('grito_sorpresa_publico2', F(PEDO[2]) + .3, -17, 0, dura=.9, sale=.4)
efecto('plop_4', F(di('twice')), -13, .3, 2)
efecto('risa_malvada', F(E['S15']) + .1, -17, .4, 0, desde=.2, dura=1.2, sale=.45)
# el museo: tacones, gotas y retratos que disimulan
pies(E['S16'] + 2, E['S16'] + 30, 2.7, -14, .5, 0)
for k, f in enumerate(GOTEA):
    efecto(f'gota_{1 + k}', F(f) + .02, -10, (-.4, 0, .4)[k])
    efecto(f'gota_{1 + (k + 1) % 3}', F(f) + .26, -13, (-.4, 0, .4)[k], 2)
    efecto('agua_cae', F(f) + .42, -21, (-.4, 0, .4)[k], 4, dura=.8, sale=.4)
efecto('silbido_suave', F(E['S16b']) if 'S16b' in E else F(di('historians')), -18, -.2)
# la silla de verdad
efecto('campanillas', F(E['S17']) + .02, -15, 0, dura=1.2, sale=.7)
pies(E['S17'] + 6, E['S17'] + 40, 2.8, -15, .7, .3, 'zapatilla')
efecto('cojin_1', F(E['S17b']) + .02, -12, 0)
clac(CLAC, 'hierro_1', -4)
efecto('sorpresa_mujer', F(CLAC) + .1, -13, 0, dura=.32, sale=.08)
efecto('pedo_4', F(PEDO[3]), -1.0, 0, sale=.1)
efecto('golpe_metal', F(PEDO[3] + 11), -15, -.5, 5, dura=.35, sale=.2)
pies(PEDO[3] + 5, PEDO[3] + 20, 3.2, -18, .8, .4, 'bota')

# ---- el sonido de cada sitio, muy bajo
CAMA = {'salonrey': ('murmullo_salon', -4), 'castillorey': ('rio_suave', -5), 'gruta': ('murmullo_salon', -10), 'museosilla': ('murmullo_salon', -13)}
ambiente(CAMA)
mezclar(8.0)
