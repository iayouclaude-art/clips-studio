# Banda sonora de «The 80-Ton Rock Your Grandma Can Move», con instrumentos GRABADOS y sonidos reales (CC0).
#   /opt/voz/venv/bin/python audio/banda_roca.py src/videos/roca out/roca/mezcla.wav
# Todo sale de una jiga marinera propia en re mayor que se balancea como la roca: un compás en la tónica, otro en la dominante, y la
# melodía sube y baja con ella (larga-corta, larga-corta). El chiste: cuando la roca cae, la jiga se queda sin su vaivén y pasa a menor;
# cuando la vuelven a encajar, vuelve la melodía entera, un pelín más torcida. Al final la abuela la silba y empuja otra vez.
# Los tiempos salen de las palabras de la voz, igual que las tomas (tiempos.ts): si cambia la voz, todo se recoloca solo.
import re

from banda_comun import *  # noqa: F401,F403

F = lambda f: f / FPS  # noqa: E731  segundo de un cuadro
_lim = lambda w: re.sub('[^a-z0-9]', '', w.lower())  # noqa: E731


def _la(w, n):
    return [p for p in PAL if _lim(p['w']) == w][n]


di = lambda w, n=0: _la(w, n)['a']  # noqa: E731  cuadro en que empieza la palabra
fin = lambda w, n=0: _la(w, n)['b']  # noqa: E731
E = {k: int(round(v * FPS)) for k, v in T.items()}  # principio de cada toma (S01a, S01b…)
# los mismos golpes que en tiempos.ts
EMPUJA1, TORO, LIBRO, ABRE = di('your') + 6, di('can', 1) + 2, di('least') + 4, di('famous') - 2
CIERRA, TIRA = di('took') + 3, di('personally') + 4
CLANC = [di('some') + 3, di('iron') + 2, di('bars') + 1]
HEAVE = di('heave') + 1
CAIDA = [HEAVE + 19, HEAVE + 23, HEAVE + 28]  # pega en el borde, se estrella abajo, rebota
CARTA = [di('village') - 4, di('navy', 1) + 6]
FUEGO = di('fire') + 1
GRUAS = [di('giant'), di('cranes'), di('chains')]
SUBE = [di('up') - 2, fin('goes') + 4]
CANDADO, CUENTA = di('padlock'), di('bill') + 5
ABUELA, EMPUJA2 = di('bring') - 2, fin('grandma', 1) + 4

RESONANCIA.update(treen=0.06, barco=0.07, callepueblo=0.14, almirantazgo=0.26, pubtreen=0.2)
MESA.update(celesta=(-7.0, 0.2, 0.45), arpa=(-6.0, -0.3, 0.45), violin=(-1.0, -0.3, 0.3), bodhran=(-4.0, 0.05, 0.16), acordeon=(-1.0, -0.12, 0.2))
CAPA_GOLPE.update(platillo_crece_medio='platos', carraca='metal')

ACO = {'D': (38, (62, 66, 69)), 'D/F#': (42, (62, 66, 69)), 'G': (43, (59, 62, 67)), 'A': (45, (61, 64, 69)), 'A7': (45, (61, 64, 67)), 'Bm': (47, (59, 62, 66)),
       'Em': (40, (59, 64, 67)), 'Dm': (38, (62, 65, 69)), 'Gm': (43, (58, 62, 67)), 'Bb': (46, (58, 62, 65)), 'F': (41, (60, 65, 69)), 'C': (36, (60, 64, 67)),
       'Adim': (45, (60, 63, 66))}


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
    elif inst == 'fagot':  # del fagot solo hay notas cortas grabadas: la larga la sostiene el clarinete grave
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
        if 'fagot' in quien:
            madera(c, 'fagot', u, m - 24, .07, w)


def compases(t0, t1, ideal=1.05, menos=1):
    """cuántos compases de 6/8 caben entre dos momentos, y lo que dura cada corchea"""
    n = max(menos, int(round((t1 - t0) / ideal)))
    return n, (t1 - t0) / n / 6


# ================================================================================================ la partitura
# la jiga: (compás, corchea, cuántas dura, nota). Se balancea: larga-corta, larga-corta; un compás en la tónica y otro en la dominante
JIGA = [(0, 0, 2, 74), (0, 2, 1, 78), (0, 3, 2, 81), (0, 5, 1, 78),
        (1, 0, 2, 76), (1, 2, 1, 79), (1, 3, 2, 73), (1, 5, 1, 76),
        (2, 0, 1, 78), (2, 1, 1, 81), (2, 2, 1, 78), (2, 3, 1, 74), (2, 4, 1, 76), (2, 5, 1, 78),
        (3, 0, 3, 76), (3, 3, 2, 69), (3, 5, 1, 73),
        (4, 0, 2, 74), (4, 2, 1, 78), (4, 3, 2, 81), (4, 5, 1, 86),
        (5, 0, 2, 83), (5, 2, 1, 79), (5, 3, 2, 74), (5, 5, 1, 79),
        (6, 0, 1, 81), (6, 1, 1, 79), (6, 2, 1, 78), (6, 3, 2, 76), (6, 5, 1, 73),
        (7, 0, 3, 74), (7, 3, 2, 74)]
ARMO = [('D', 'D'), ('A7', 'A7'), ('D', 'G'), ('A', 'A7'), ('D', 'D/F#'), ('G', 'G'), ('A7', 'A7'), ('D', 'D')]
MENOR = {78: 77, 83: 82, 90: 89, 66: 65, 71: 70, 73: 73, 85: 85}  # fa y si bemoles; el do# se queda, que es el que tira


def jiga(c, t, q, orden, mel=('violin', 'flauta', 'acordeon'), f=.7, acomp=('bajo', 'acordeon', 'pandereta', 'bombo'), menor=False, sube=0, hasta=None):
    """los compases `orden` de la jiga desde el segundo t, a q segundos por corchea"""
    for k, b in enumerate(orden):
        u0 = t + k * 6 * q
        for bb, x, d, m in JIGA:
            if bb != b:
                continue
            u, w = u0 + x * q, f * (1.0 if x in (0, 3) else .84)
            if hasta and u > hasta:
                break
            m = (MENOR.get(m, m) if menor else m) + sube
            L = d * q
            if 'violin' in mel:
                c.pon('violines_spic', u, m, max(.1, min(L, .2)), w, .9, 'violin', suelta=.1)
                if L > .28:
                    c.pon('violines', u + .01, m, L * .92, w, .8, 'violin', suelta=.12, legato=True)
                if x == 0 and d >= 2:  # mordente de violinista de pueblo
                    c.pon('violines_spic', u - .06, m + 2, .05, w * .7, .6, 'violin', suelta=.04)
            if 'cuerda' in mel:
                c.unisono(u, m, L * .92, w, con=('violines', 'violines2'))
            if 'flauta' in mel:
                madera(c, 'flauta', u, m + 12 if m < 76 else m, L * .85, w * .7)
            if 'flautin' in mel:
                madera(c, 'flautin', u, m + 12 if m < 86 else m, min(L, .2), w * .7)
            if 'clarinete' in mel:
                madera(c, 'clarinete', u, m - 12, L * .9, w * .75)
            if 'fagot' in mel:
                madera(c, 'fagot', u, m - 24, min(.28, L * .9), w * .85)
            if 'acordeon' in mel:
                acordeon(c, u, (m, m - 12), L * .92, w * .95)
            if 'trompeta' in mel:
                c.pon('trompeta_stac' if L < .35 else 'trompeta', u, m - 12 if m > 81 else m, L * .9, w * .72, capa='trompetas', suelta=.12)
            if 'trompa' in mel:
                c.pon('trompa' if L > .3 else 'trompa_stac', u, m - 12, L * .92, w * .7, capa='trompas', suelta=.14)
            if 'glock' in mel and m >= 79 - 12:
                c.pon('glock', u, m + 12 if m < 84 else m, .5, w * .5)
            if 'pizz' in mel:
                pizz(c, u, m - 12, w * .9)
        for h in (0, 1):  # dos mitades por compás: chin-pon
            u = u0 + h * 3 * q
            if hasta and u > hasta:
                break
            a = ARMO[b][h]
            if menor:
                a = {'D': 'Dm', 'D/F#': 'Dm', 'G': 'Gm', 'A': 'A7'}.get(a, a)
            bm, ac = ACO[a]
            raiz = bm if h == 0 else (bm + 7 if bm < 42 else bm - 5)
            if 'bajo' in acomp:
                c.pon('tuba_stac', u, raiz if raiz >= 34 else raiz + 12, 1.6 * q, f * .8, capa='tubas')
                c.arco('bajos', u, raiz, min(.24, 1.5 * q), f * .75)
                pizz(c, u, raiz + 12 if raiz < 41 else raiz, f * .7)
            if 'pizz' in acomp:
                pizz(c, u, raiz + 12 if raiz < 41 else raiz, f * .85)
                for m in ac[1:]:
                    pizz(c, u + 2 * q, m, f * .5)
            if 'acordeon' in acomp:
                for x in (1, 2):
                    acordeon(c, u + x * q, ac, .6 * q, f * (.48 if x == 1 else .6))
            if 'cuerda' in acomp:
                for m in ac:
                    c.arco('violas', u + 2 * q, m, .12, f * .55)
            if 'pandereta' in acomp:
                for x, w in ((0, .55), (1, .22), (2, .4)):
                    c.golpe('pandereta', u + x * q, f * w)
            if 'bombo' in acomp:
                c.golpe('bombo', u, f * (.8 if h == 0 else .55))
                c.golpe('conga', u + 2 * q, f * .4)
            if 'caja' in acomp:
                for x, w in ((0, .5), (2, .3), (1, .16)):
                    c.golpe('caja', u + x * q, f * w)


# ---- A · «This rock weighs eighty tons…»: la roca es enorme. Cuatro losas de metal grave que bajan, una por palabra
t, z = 0.0, F(E['S01b'])
c = Pieza('A ochenta toneladas', t, z, cola=1.0)
for k, (w, m) in enumerate((('rock', 38), ('weighs', 36), ('eighty', 34), ('tons', 33))):
    u = F(di(w)) if k else F(di('this'))
    d = (F(di(('weighs', 'eighty', 'tons')[k])) - u) if k < 3 else z - u
    bajo(c, u, m, d * .9, .78 + .05 * k, corto=False)
    for x in ((50, 57, 62, 65), (48, 55, 60, 64), (46, 53, 58, 62), (45, 57, 61, 64))[k]:
        c.pon('trompa', u, x, d * .9, .6 + .05 * k, .9, 'trompas', suelta=.14, legato=True)
        c.arco('violas' if x < 62 else 'violines2', u, x + 12 if x < 52 else x, d * .85, .5 + .05 * k)
    c.golpe('bombo', u, .62 + .09 * k)
    c.toca('timbales', 47, u, .6, (38, 43, 41, 45)[k], .7 + .06 * k)
c.golpe('gong', F(di('eighty')), .35)
c.redoble(F(di('tons')), z - .03, 45, .3, .75)
c.aj.update(platos=-6)
c.lista(1.5)

# ---- B · «…and your grandma can move it with one hand!»: y de pronto, la jiga con un silbato. La roca se balancea con ella
t, z = F(E['S01b']), F(E['S02'])
n, q = compases(t + .12, z, 1.2, 2)
c = Pieza('B una mano', t, z, cola=.5, antes=.05)
jiga(c, t + .12, q, [0, 1, 6, 7][:n] if n != 2 else [0, 1], mel=('flautin', 'flauta', 'pizz'), f=.62, acomp=('pizz', 'pandereta'))
c.golpe('triangulo', F(EMPUJA1), .5)
chispas(c, F(di('one')), (86, 90, 93), .06, .6)
c.lista(-.5)

# ---- C · «But nothing on Earth can knock it over!»: el toro viene al galope… y la roca ni se entera
t, u1, z = F(E['S02']), F(TORO), F(E['S03'])
c = Pieza('C el toro', t, z, cola=.7, antes=.05)
q = .125
k, u = 0, t
while u < u1 - .04:  # galope: tres corcheas y silencio, cada vez más arriba
    w = .5 + .45 * (u - t) / (u1 - t)
    if k % 4 != 3:
        m = 50 + (k // 4) * 1 + (0, 0, 7)[k % 4]
        c.pon('violas_spic', u, m + 12, .08, w, .9, 'violas', suelta=.05)
        c.pon('chelos_spic', u, m, .08, w, .9, 'chelos', suelta=.05)
        c.pon('trompa_stac', u, m + 7, .09, w * .6, .8, 'trompas')
        if k % 4 == 0:
            c.golpe('tambor_grave', u, w * .9)
            bajo(c, u, 38 + k // 4, .12, w)
    u += q
    k += 1
for f, m in ((di('nothing'), 69), (di('earth'), 74), (di('can', 1) - 5, 77)):
    c.pon('trompeta', F(f), m, .3, .72, capa='trompetas', suelta=.12)
    c.pon('trompeta', F(f), m - 5, .3, .55, .8, 'trompetas', suelta=.12)
c.redoble(t + .3, u1 - .03, 38, .08, .8)
c.acorde(u1, (32, 44, 50, 53, 59, 62, 68, 74, 80), .22, .95, timbal=44, plato=.6)
bajo(c, u1, 32, .22, .95)
c.golpe('cencerro', u1, .7)
c.golpe('yunque', u1 + .02, .45)
for k, m in enumerate((93, 90, 94, 91, 93, 90)):  # estrellitas alrededor de la cabeza
    c.pon('glock', u1 + .22 + k * .09, m, .3, .42 - .04 * k)
lamento(c, F(di('over')) - .02, .62, .9, 50, 45)
c.golpe('bombo', F(di('over')) + .42, .7)  # patas arriba
c.aj.update(platos=-3, metal=-2)
c.lista(1.5)

# ---- D · «At least, that's what a famous old book said»: cae el libro y se abre. Arpa, y la melodía despacio, como de cuento
t, z = F(E['S03']), F(E['S04'])
c = Pieza('D el libro', t, z, cola=.8, antes=.05)
c.golpe('bombo', F(LIBRO), .6)
for m in (38, 50, 57):
    c.arco('bajos' if m < 41 else 'chelos', F(LIBRO), m, .3, .6)
gl = (62, 66, 69, 74, 78, 81, 86, 90)
for k, m in enumerate(gl):  # las páginas
    c.toca('arpa', 46, F(ABRE) - .02 + k * .042, 1.0, m, .5 + .03 * k)
chispas(c, F(ABRE) + .3, (86, 90, 93, 98), .07, .5)
u, d = F(di('famous')), (z - F(di('famous'))) / 5
for k, (m, L) in enumerate(((74, 1), (78, 1), (81, 1), (79, .9), (76, 1))):
    madera(c, 'clarinete', u + k * d, m, L * d, .55)
    largo(c, 'violines', u + k * d, m, L * d, .4)
for k, (m, ac) in enumerate(((50, (57, 62, 66)), (45, (55, 61, 64)))):
    for x in (m, *ac):
        largo(c, 'chelos' if x < 56 else 'violas', u + k * 3 * d, x, (3 if k == 0 else 2) * d * .95, .42)
c.lista(-1.5)

# ---- E · «Tourists came from everywhere to push it, and the villagers lived off them!»: la jiga entera, con el pueblo bailando
t, z = F(E['S04']), F(E['S06'])
n, q = compases(t, z, 1.03, 3)
orden = {3: [0, 1, 7], 4: [0, 1, 6, 7], 5: [0, 1, 2, 3, 7], 6: [0, 1, 2, 3, 6, 7]}.get(n, list(range(n)))
c = Pieza('E los turistas', t, z, cola=.8, antes=.05)
jiga(c, t, q, orden, mel=('violin', 'acordeon', 'flauta'), f=.74, acomp=('bajo', 'acordeon', 'pandereta', 'bombo'))
u5 = F(E['S05'])
for k, b in enumerate(orden):  # al llegar el dinero, se suman las trompetas y las campanillas
    if t + k * 6 * q >= u5 - .4:
        jiga(c, t + k * 6 * q, q, [b], mel=('trompeta', 'flautin'), f=.6, acomp=())
c.golpe('platillo_palo', t, .4)
c.golpe('triangulo', u5, .5)
c.lista(1.5)

# ---- F · «Then a navy officer read that book…»: pasodoble de barco, con caja y trompetas muy tiesas
t, z = F(E['S06']), F(E['S06b'])
c = Pieza('F el barco', t, z, cola=.5, antes=.05)
u1 = F(fin('book', 1))
q = (u1 - t) / 8  # ocho partes de un compás y medio
MEL = [(0, .7, 74), (.75, .22, 73), (1, .7, 74), (1.75, .22, 78), (2, .7, 81), (2.75, .22, 79), (3, .7, 78), (3.75, .22, 76),
       (4, .7, 79), (4.75, .22, 78), (5, .7, 76), (5.75, .22, 74), (6, .9, 73), (7, .9, 69)]
for b, d, m in MEL:
    c.pon('trompeta_stac' if d * q < .3 else 'trompeta', t + b * q, m, d * q, .66, capa='trompetas', suelta=.1)
    madera(c, 'flautin', t + b * q, m + 12, min(.2, d * q), .55)
    c.unisono(t + b * q, m, d * q, .62, con=('violines', 'violines2'))
for b, a in enumerate(('D', 'D', 'D', 'Bm', 'G', 'Em', 'A7', 'A7')):
    bm, ac = ACO[a]
    c.pon('tuba_stac', t + b * q, bm, .5 * q, .7, capa='tubas')
    c.arco('bajos', t + b * q, bm, .16, .6)
    for m in ac:
        c.arco('violas', t + (b + .5) * q, m, .12, .45)
for b in range(8):
    for x, w in ((0, .5), (.5, .24), (.75, .34)):
        c.golpe('caja', t + (b + x) * q, w)
c.golpe('platillo_palo', t, .35)
# «…» levanta la vista del libro
for k, m in enumerate((45, 46, 45)):
    pizz(c, u1 + .02 + k * .13, m, .55)
c.lista(.5)

# ---- G · «…and took it personally.»: se le sube la sangre a la cabeza; cierra el libro de un golpe y lo tira por la borda
t, u1, u2, z = F(E['S06b']), F(CIERRA), F(TIRA), F(E['S07'])
c = Pieza('G lo toma como algo personal', t, z, cola=.6, antes=.05)
c.tremolo(t, u1 - .02, (50, 56, 59, 65), .3, .95)
c.acorde(u1, (33, 45, 51, 57, 60, 63, 69, 75), .2, .92, timbal=45, plato=.5)
bajo(c, u1, 33, .2, .9)
escala(c, u1 + .17, u2 - .02, (62, 63, 64, 65, 66, 67, 68, 69), ('violines', 'violas', 'fagot'), .6, .95)
c.acorde(u2, (34, 46, 53, 58, 62, 65, 70, 77), .18, .9, timbal=46, plato=.4)
escala(c, u2 + .1, z, (77, 79, 81, 82, 84, 86, 88, 89), ('violines', 'flauta'), .75, .4)  # el libro volando
c.aj.update(platos=-3)
c.lista(1.0)

# ---- H · «He grabbed his crew, some iron bars, and…»: marcha de tripulación en menor; cada barra que entra es un yunque
t, z = F(E['S07']), F(E['S08'])
c = Pieza('H la tripulación', t, z, cola=.5, antes=.05)
P1 = [F(di('he')), F(di('grabbed')), F(di('crew'))]
for u, m in zip(P1, (38, 41, 45)):
    bajo(c, u, m, .22, .8)
    c.golpe('bombo', u, .6)
    c.pon('trompa_stac', u, m + 24, .2, .6, .9, 'trompas')
q = (F(CLANC[0]) - t) / 8
for k in range(8):  # pasos
    c.arco('violas', t + k * q, (62, 65, 62, 65, 64, 67, 64, 67)[k], .12, .55)
    c.arco('violines2', t + k * q, (69, 74, 69, 74, 69, 76, 69, 76)[k], .12, .5)
    c.golpe('caja', t + k * q, .36 if k % 2 == 0 else .22)
for k, f in enumerate(CLANC):
    u = F(f)
    c.golpe('yunque', u, .66 + .1 * k)
    bajo(c, u, (45, 46, 48)[k], .16, .75 + .07 * k)
    for m in ((57, 61, 64), (58, 62, 65), (60, 63, 68))[k]:
        c.pon('trompeta_stac', u, m + 12, .16, .6 + .08 * k, .8, 'trompetas')
        c.arco('violines', u, m + 12, .14, .7)
u = F(di('and', 2)) if len([1 for p in PAL if _lim(p['w']) == 'and']) > 2 else F(CLANC[2]) + .3
c.redoble(F(CLANC[2]) + .12, z, 45, .15, .6)
c.tremolo(F(CLANC[2]) + .12, z, (49, 57, 64), .2, .55)
c.aj.update(metal=1)
c.lista(1.0)

# ---- I · «one, two, heave!»: a la una, a las dos… y la roca se va
t, z = F(E['S08']), F(E['S09'])
c = Pieza('I a la de tres', t, z, cola=.5, antes=.05)
for f, ms, w in ((di('one', 1), (45, 57, 61), .6), (di('two'), (46, 58, 63), .75)):
    u = F(f)
    for m in ms:
        pizz(c, u, m, w)
        c.arco('violas' if m < 60 else 'violines2', u, m + 12 if m < 56 else m, .14, w * .8)
    c.golpe('caja', u, w * .8)
    c.golpe('bombo', u, w * .7)
    c.pon('fagot_stac', u, ms[0], .16, w, capa='fagot')
u0, u1 = F(di('two')) + .2, F(HEAVE)
c.tremolo(F(di('one', 1)) + .18, u1 - .06, (45, 57, 60, 66), .15, 1.0)
c.redoble(u0 - .1, u1 - .06, 45, .2, .95)
c.acorde(u1 + .1, (33, 45, 52, 57, 61, 64, 69, 73, 76, 81), .26, .95, timbal=45, plato=.35)
bajo(c, u1 + .1, 33, .26, .95)  # (con la vocal, para que la «h» se oiga)
# …se va, se va, se va: todo el mundo resbala hacia abajo
u2 = F(CAIDA[1])
baja = list(range(81, 81 - 26, -2))
u3 = F(fin('heave')) + .01  # (cuando acaba la palabra)
for k, m in enumerate(baja):
    u = u3 + (u2 - u3 - .02) * (k / len(baja)) ** .8
    c.pon('violines_spic' if m >= 56 else 'violas_spic', u, m, .05, .5 + .4 * k / len(baja), .9, 'violines' if m >= 56 else 'violas', suelta=.04)
    if m - 12 >= 48:
        c.pon('violas_spic', u, m - 12, .05, .5 + .4 * k / len(baja), .8, 'violas', suelta=.04)
    if k % 3 == 0:
        c.pon('trombon_stac', u, max(40, m - 24), .07, .5, .8, 'trombones')
c.lista(1.5)

# ---- J · «Oops.»: el porrazo, silencio… y un fagot que no sabe dónde meterse
t, z = F(CAIDA[0]), F(E['S10'])
c = Pieza('J ups', t, z, cola=.6, antes=.05)
c.acorde(F(CAIDA[1]), (26 + 12, 38, 50, 53, 56, 62), .3, .98, timbal=38, plato=.75)
bajo(c, F(CAIDA[1]), 38, .4, .98)
c.golpe('bombo', F(CAIDA[0]), .8)
c.golpe('gong', F(CAIDA[1]), .5)
c.golpe('bombo', F(CAIDA[2]), .6)
u = F(fin('oops')) + .08
for k, (m, d) in enumerate(((50, .12), (45, .34))):
    c.pon('fagot_stac', u + k * .2, m, d, .62, capa='fagot')
    pizz(c, u + k * .2, m - 0, .4)
c.golpe('triangulo', u + .44, .32)
c.aj.update(platos=-4)
c.lista(.5)

# ---- K · «The rock was down! No rock, no tourists, no money!»: la jiga en menor, y tres escalones hacia abajo
t, z = F(E['S10']), F(E['S11a'])
c = Pieza('K está en el suelo', t, z, cola=.4, antes=.05)
q = (z - t) / 6
for k, (m, a) in enumerate(((74, 38), (77, None), (81, 45), (80, None), (77, 41), (74, None))):
    c.unisono(t + k * q, m, q * .9, .66, con=('violines', 'violines2', 'violas'))
    madera(c, 'clarinete', t + k * q, m - 12, q * .85, .5)
    if a:
        bajo(c, t + k * q, a, q * .8, .7)
c.golpe('bombo', t, .6)
c.lista(.5)

t, z = F(E['S11a']), F(E['S12'])
c = Pieza('L tres noes', t, z, cola=.6, antes=.05)
for k, (f0, f1, ac, b) in enumerate(((di('no'), E['S11b'], (62, 65, 69, 74), 38), (di('no', 1), E['S11c'], (60, 64, 67, 72), 36), (di('no', 2), E['S12'], (58, 61, 64, 70), 34))):
    u, d = F(f0), F(f1) - F(f0)
    c.golpe('bombo', u, .55)
    bajo(c, u, b, .2, .7)
    for m in ac:
        pizz(c, u, m, .6)
        c.arco('violas' if m < 62 else 'violines', u, m, .16, .55)
    # «guaaa»: medio tono hacia abajo en la palabra que pesa
    c.pon('trombon', u + .3 * d, ac[1] - 12, .28 * d, .5, capa='trombones', suelta=.06)
    c.pon('trombon', u + .56 * d, ac[1] - 13, .4 * d, .5, capa='trombones', suelta=.14)
    madera(c, 'clarinete', u + .3 * d, ac[2], .26 * d, .5)
    madera(c, 'clarinete', u + .56 * d, ac[2] - 1, .4 * d, .5)
c.lista(.0)

# ---- M · «The furious village wrote to the navy»: marcha de enfado en menor, y la pluma rascando las letras
t, z = F(E['S12']), F(E['S13'])
c = Pieza('M la carta', t, z, cola=.5, antes=.05)
n, q = compases(t, z, 1.05, 2)
jiga(c, t, q, [0, 1, 6][:n] if n < 4 else [0, 1, 2, 6], mel=('cuerda', 'fagot', 'trompa'), f=.76, acomp=('cuerda', 'caja'), menor=True)
for k in range(2 * n):
    u = t + k * 3 * q
    bajo(c, u, (38, 45, 33, 40, 38, 33, 38, 45)[k % 8], min(.2, 1.4 * q), .78)
    c.golpe('bombo', u, .6)
a, b = F(CARTA[0]), F(CARTA[1])
k = 0
while a + k * q / 2 < b:  # la pluma: semicorcheas de xilófono
    c.pon('xilo', a + k * q / 2, (74, 77, 81, 77, 73, 76, 79, 76)[k % 8] + (12 if k % 16 > 7 else 0), .08, .34 + .08 * (k % 4 == 0))
    k += 1
c.lista(1.0)

# ---- N · «he puts it back…»: el almirante no levanta la voz. No le hace falta
t, z = F(E['S13']), F(E['S13b'])
c = Pieza('N el almirante', t, z, cola=.5, antes=.05)
for k, w in enumerate(('he', 'puts', 'it', 'back')):
    u = F([p['a'] for p in PAL if _lim(p['w']) == w and p['a'] >= E['S13'] - 4][0])
    m = (45, 43, 41, 38)[k]
    d = .2 if k < 3 else max(.3, z - u - .06)
    bajo(c, u, m, d, .72, corto=k < 3)
    for x in ((57, 60, 64), (55, 58, 62), (53, 57, 60), (50, 53, 57))[k]:
        c.pon('trompa' if k == 3 else 'trompa_stac', u, x, d, .6, .9, 'trompas', suelta=.14)
        c.arco('violas' if x > 47 else 'chelos', u, x, min(d, .24) if k < 3 else d, .5)
    c.toca('timbales', 47, u, .5, (45, 43, 41, 38)[k], .6)
c.redoble(F([p['a'] for p in PAL if _lim(p['w']) == 'back' and p['a'] >= E['S13'] - 4][0]) + .25, z, 38, .15, .4)
c.lista(.5)

# ---- O · «…or you fire him!»: arde la mecha… ¡bum!
t, u1, z = F(E['S13b']), F(FUEGO), F(E['S14'])
c = Pieza('O el cañón', t, z, cola=.9, antes=.05)
c.tremolo(t, u1 - .02, (57, 63, 66, 72, 78), .35, 1.0)
c.redoble(t, u1 - .02, 45, .3, 1.0)
nn = max(4, int((u1 - t) / .06))
for k in range(nn):
    c.golpe('caja', t + (u1 - t) * k / nn, .22 + .4 * k / nn)
escala(c, t + .04, u1 - .02, (69, 70, 71, 72, 73, 74, 75, 76), ('violines', 'flauta'), .5, .9)
c.acorde(u1, (26 + 12, 38, 45, 50, 57, 62, 66, 69, 74, 81), .4, .98, timbal=38, plato=.8)
bajo(c, u1, 38, .5, .98)
c.golpe('bombo', u1 + .01, .95)
subs = (74, 78, 81, 86, 90, 93, 98)  # el oficial, volando, se hace pequeño en el cielo
for k, m in enumerate(subs):  # flauta ligada (en picado corto sonaba a videojuego)
    c.toca('flauta', 73, u1 + .1 + k * .06, m, .13, .5 - .045 * k)
    c.toca('violines', 48, u1 + .1 + k * .06, m - 12, .12, .3 - .03 * k)
c.pon('glock', u1 + .1 + len(subs) * .06 + .03, 98, .8, .34)
c.aj.update(platos=-2)
c.lista(1.5)

# ---- P · «So how do you lift an eighty-ton rock?»: a pensar. Pizzicato de puntillas y una pregunta que se queda en el aire
t, z = F(E['S14']), F(E['S15'])
c = Pieza('P y ahora qué', t, z, cola=.5, antes=.05)
n = 12
q = (z - t) / n
for k, m in enumerate((50, 57, 53, 57, 49, 57, 52, 57, 48, 57, 51, 57)):
    pizz(c, t + k * q, m, .62 if k % 2 == 0 else .45)
    if k % 2 == 0:
        c.golpe('claves', t + k * q, .3)
for k, m in ((1, 65), (2, 69), (3, 68), (5, 64), (6, 67), (7, 66), (9, 63), (10, 66), (11, 71)):
    madera(c, 'clarinete', t + k * q, m, q * (.55 if k != 11 else .95), .56)
    if k >= 9:
        madera(c, 'fagot', t + k * q, m - 12, q * .5, .5)
c.golpe('triangulo', t + 11 * q, .35)
c.lista(-1.0)

# ---- Q · «With giant cranes, chains, and sixty men!»: cada cosa, más grande que la anterior; saloma de trabajo con yunques
t, z = F(E['S15']), F(E['S16'])
c = Pieza('Q las grúas', t, z, cola=.6, antes=.05)
GOL = [(GRUAS[0], (38, 50, 57, 62, 66, 69), .7), (GRUAS[1], (40, 52, 59, 64, 67, 71), .78), (GRUAS[2], (42, 54, 62, 66, 69, 74), .85),
       (di('sixty'), (43, 55, 62, 67, 71, 74), .9), (di('men'), (45, 57, 61, 64, 69, 73, 76), .95)]
for k, (f, ac, w) in enumerate(GOL):
    u = F(f)
    sig = F(GOL[k + 1][0]) if k < 4 else z
    c.acorde(u, ac, min(.24, .8 * (sig - u)), w, timbal=ac[0], plato=.25 + .06 * k)
    bajo(c, u, ac[0], min(.24, .8 * (sig - u)), w)
    c.golpe('yunque', u + .01, .4 + .06 * k)
    if sig - u > .36:  # ¡oh!, ¡iza!
        v = u + (sig - u) * .5
        c.golpe('bombo', v, .5)
        bajo(c, v, ac[0], .12, w * .6, tr=False)
u = F(di('men')) + .1
c.redoble(u, z, 45, .2, .55)
c.aj.update(platos=-4, metal=-2)
c.lista(1.5)

# ---- R · «Thousands of people came to watch him sweat!»: feria, la jiga con todo… y al sudor se queda solo un violín temblando
t, u1, z = F(E['S16']), F(di('sweat')), F(E['S17'])
n, q = compases(t, u1 + .06, .95, 2)
c = Pieza('R la feria', t, z, cola=.4, antes=.05)
jiga(c, t, q, {2: [4, 5], 3: [4, 5, 6]}.get(n, list(range(n))), mel=('acordeon', 'flauta', 'violin', 'trompeta', 'glock'), f=.76, acomp=('bajo', 'acordeon', 'pandereta', 'bombo', 'caja'), hasta=u1)
c.golpe('plato', t, .45)
c.tremolo(u1 + .02, z, (73, 79), .55, .3)
for k, m in enumerate((90, 87)):  # dos gotas de sudor
    c.pon('glock', u1 + .22 + .2 * k, m, .3, .45)
c.aj.update(platos=-3)
c.lista(1.5)

# ---- S · «And… up it goes!»: sube, sube, sube… y encaja
t, u1, z = F(E['S17']), F(SUBE[1]), F(E['S18a'])
c = Pieza('S arriba', t, z, cola=.7, antes=.05)
c.tremolo(t, u1 - .02, (45, 57, 61, 64, 69, 73), .2, 1.0)
c.redoble(t, u1 - .02, 45, .06, .95)
esc = (57, 59, 61, 62, 64, 66, 67, 69, 71, 73, 74, 76, 78, 79, 81, 83, 85)
for k, m in enumerate(esc):
    u, w = t + .05 + (u1 - t - .07) * k / len(esc), .45 + .5 * k / len(esc)
    c.unisono(u, m + 0, .1, w, con=('violines', 'violines2') if m >= 67 else ('violines',))
    madera(c, 'clarinete', u, m, .08, w * .7)
    if k % 2 == 0:
        c.pon('trompa_stac', u, m - 12 if m - 12 >= 45 else m, .1, w * .7, .9, 'trompas')
    if k % 4 == 0:
        c.golpe('bombo', u, w * .7)
        bajo(c, u, 33 + k // 4, .12, w * .8)
c.acorde(u1, (38, 50, 57, 62, 66, 69, 74, 78, 81, 86), .36, .97, timbal=38, plato=.45)
bajo(c, u1, 38, .5, .95)
chispas(c, u1 + .1, (86, 90, 93, 98), .06, .55)
c.aj.update(platos=-6)
c.lista(2.0)

# ---- T · «Does it still rock? A little.»: nadie respira. Tic, tac… y sí: un poquito
t, u1, z = F(E['S18a']), F(di('a', 2)), F(E['S19'])
c = Pieza('T un poquito', t, z, cola=.5, antes=.05)
n = 6
q = (F(E['S18b']) - t) / n
for k in range(n):
    c.golpe('claves', t + k * q, .42 if k % 2 == 0 else .3)
    pizz(c, t + k * q, (50, 45, 50, 45, 50, 46)[k], .5)
largo(c, 'violines', t, 81, F(E['S18b']) - t, .28, .7)
u2, d2 = F(di('little')), (z - F(di('little'))) / 4
for k, m in enumerate((74, 78, 81, 78)):  # el primer compás de la jiga, bajito y con un dedo
    madera(c, 'flauta', u2 + k * d2, m, d2 * .8, .5)
    pizz(c, u2 + k * d2, (50, 57, 54, 57)[k], .5)
    c.pon('glock', u2 + k * d2, m + 12, .4, .4)
c.golpe('triangulo', u2, .4)
c.lista(-1.5)

# ---- U · «And just in case, they locked it up with a chain and a padlock!»: de puntillas en menor, y el candado cierra el compás
t, u1, z = F(E['S19']), F(CANDADO), F(E['S20'])
c = Pieza('U el candado', t, z, cola=.5, antes=.05)
n = max(8, 2 * int(round((u1 - t) / .4)))
q = (u1 - t) / n
MEL = (50, 57, 53, 57, 50, 58, 53, 58, 49, 57, 52, 57, 49, 55, 52, 57)
for k in range(n):
    m = MEL[k % 16]
    pizz(c, t + k * q, m, .64 if k % 2 == 0 else .48)
    madera(c, 'fagot', t + k * q, m if k % 2 == 0 else m - 0, .1, .5 if k % 2 == 0 else .36)
    if k % 4 == 0:
        c.golpe('conga', t + k * q, .35)
    if k % 4 == 2:
        c.golpe('claves', t + k * q, .26)
for k, m in enumerate((69, 74, 77, 76, 74, 73)):
    madera(c, 'clarinete', t + (n / 8 * k + 2) * q, m, q * .9 if k < 5 else q * 1.6, .5)
a = F(di('chain'))
escala(c, a, u1 - .03, (57, 60, 63, 66, 69, 72, 75, 78), ('violines', 'violas'), .4, .85)
c.redoble(a, u1 - .03, 45, .06, .6)
c.acorde(u1, (33, 45, 52, 57, 61, 64, 69, 73), .2, .85, timbal=45, plato=.3)
bajo(c, u1, 33, .2, .85)
c.golpe('yunque', u1, .75)
c.golpe('freno', u1 + .12, .45)
c.aj.update(platos=-4)
c.lista(.0)

# ---- V · «His bill still hangs in the village pub!»: la jiga en el bar, con acordeón y violín; la cuenta cae rodando por el arpa
t, z = F(E['S20']), F(E['S21'])
n, q = compases(t, z, 1.2, 2)
c = Pieza('V el pub', t, z, cola=.8, antes=.05)
jiga(c, t, q, {2: [0, 7], 3: [0, 1, 7]}.get(n, [0, 1, 6, 7]), mel=('acordeon', 'violin'), f=.64, acomp=('acordeon', 'pizz', 'pandereta'))
u0 = F(CUENTA)
for k, m in enumerate(range(98, 98 - 26, -2)):
    c.toca('arpa', 46, u0 + k * .055, .5, m if m % 12 in (1, 2, 4, 6, 7, 9, 11) else m - 1, .5)
    c.pon('xilo', u0 + k * .055, min(96, m if m % 12 in (1, 2, 4, 6, 7, 9, 11) else m - 1), .08, .3)
c.golpe('triangulo', t, .4)
c.lista(-.5)

# ---- W · «And you can still visit the rock today.»: la jiga de paseo, con flauta y pizzicato
t, z = F(E['S21']), F(E['S22'])
n, q = compases(t, z, .95, 2)
c = Pieza('W hoy', t, z, cola=.5, antes=.05)
jiga(c, t, q, {2: [4, 5], 3: [4, 5, 6]}.get(n, list(range(n))), mel=('flauta', 'glock', 'clarinete'), f=.62, acomp=('pizz', 'pandereta'))
for m in (57, 62, 66):
    largo(c, 'violas', t, m, (z - t) * .95, .36)
c.lista(-.5)

# ---- X · «Just… don't bring grandma!»: puntillas, la abuela silba el principio de la jiga y empuja. La última nota lleva al primer cuadro
t, u1, z = F(E['S22']), F(EMPUJA2), DUR - .02
c = Pieza('X la abuela', t, z, cola=.05, antes=.05)
for f, m in ((di('just', 1), 50), (di('dont'), 49), (di('bring'), 48), (di('grandma', 1), 45)):
    pizz(c, F(f), m, .7)
    pizz(c, F(f), m + 12, .5)
    c.pon('fagot_stac', F(f), m, .14, .6, capa='fagot')
    c.golpe('claves', F(f), .3)
q = (z - .36 - u1) / 6
for x, d, m in ((0, 2, 74), (2, 1, 78), (3, 2, 81), (5, 1, 78)):  # la abuela silba
    madera(c, 'flautin', u1 + x * q, m + 12, min(.2, d * q * .8), .66)
    madera(c, 'flauta', u1 + x * q, m, d * q * .85, .5)
    c.pon('glock', u1 + x * q, m + 12, .3, .34)
for x, m in ((0, 50), (3, 57)):
    pizz(c, u1 + x * q, m, .6)
c.tremolo(u1, z - .34, (57, 61, 64), .12, .6)
c.redoble(u1 + .2, z - .02, 45, .05, .85)
for k, m in enumerate((69, 71, 73)):  # la-si-do#… y el re es el primer golpe del vídeo
    u = z - .345 + k * .115
    c.unisono(u, m, .09, .72 + .07 * k, con=('violines', 'violines2'))
    madera(c, 'flauta', u, m + 12, .08, .6)
    pizz(c, u, (45, 47, 49)[k], .7)
    c.toca('timbales', 47, u, .1, 45, .45 + .12 * k)
c.lista(.5)

toca()

# ================================================================================================ efectos (grabaciones reales, CC0)
R_ = R.normal


def pies(f0, f1, cad, nivel, p0, p1, clase='zapato'):
    pasos(F(f0), F(f1), cad, nivel, p0, p1, clase)


def cruje(f, nivel=-13, pan=0.0, tono=-9, dura=.9):
    """la roca que se balancea: madera y piedra que rozan, muy grave"""
    efecto('madera_cruje', F(f), nivel, pan, tono, dura=dura, sale=.3, agudos=1800)
    efecto('piedra_2', F(f) + .1, nivel - 4, pan, -5, dura=.8, sale=.4, agudos=1500)


def gaviota(t, cual=1, nivel=-20, pan=0.0, tono=0.0, dura=None):
    efecto(f'gaviota_{cual}', t, nivel, pan, tono, dura=dura, sale=.25)


# el forzudo tira de la roca; el cartel cae y se clava en «eighty»
efecto('esfuerzo_hombre', F(di('rock')), -12, -.3, -2)
efecto('silbido_aire', F(di('eighty')) - .2, -15, .2, -4, graves=130)
efecto('piedra_1', F(di('eighty') + 1), -4, .15, -5)
efecto('mazo_1', F(di('eighty') + 1), -9, .15, -5, dura=.6, sale=.3, agudos=2200)
efecto('madera_cruje', F(di('eighty') + 1) + .1, -13, .15, 2, dura=.3, sale=.15)
efecto('esfuerzo_hombre', F(di('tons')), -11, -.3, 0)
gaviota(F(di('tons')) + .25, 1, -21, -.5)
# la abuela, con una mano: la roca cruje y se lleva al forzudo por el aire
efecto('silbido_suave', F(E['S01b']) - .04, -16, .3)
cruje(EMPUJA1, -9, .1)
efecto('campanillas', F(di('one')), -17, .3, 3, dura=.7, sale=.4)
efecto('silbido_largo', F(E['S01c']) + .05, -14, -.3, 5, dura=.75, sale=.3)
efecto('sorpresa_hombre', F(E['S01c']) + .12, -10, -.3, 1)
cruje(E['S01c'] + 2, -11, -.1, -7)
# el toro: bufa, galopa, salta la escalera… y se estampa
ini, toro = F(E['S02']), F(TORO)
salta, cae = ini + (toro - ini) * .3, ini + (toro - ini) * .76
efecto('bufido_1', ini + .02, -7, -.2, -6)
efecto('galope', ini + .03, -7, -.15, -1, desde=1.2, dura=max(.2, salta - ini), sale=.06)
efecto('silbido_aire', salta - .02, -12, 0, -6, graves=110)
efecto('cuerpo_cae', cae, -8, .1, -6)
efecto('galope', cae + .02, -7, .1, 0, desde=1.9, dura=max(.15, toro - cae - .02), sale=.05)
efecto('choque_cuerpos', toro - .01, -5.5, .1, -4)
efecto('piedra_1', toro, -4, .1, -7)
efecto('golpe_metal', toro + .01, -12, .1, 3, dura=.5, sale=.3)
cruje(TORO + 5, -11, .2)
efecto('campanillas', toro + .25, -16, -.1, 6, dura=.9, sale=.5)
efecto('bufido_1', toro + .5, -12, -.2, -9)
efecto('cuerpo_cae2', F(di('over')) + .42, -6, -.2, -7)
# el libro cae, se abre y sale el sabio
efecto('silbido_aire', F(LIBRO) - .3, -12, 0, -5, graves=120)
efecto('portazo_grave', F(LIBRO), -4, 0, -5)
efecto('mazo_1', F(LIBRO), -8, 0, -7, dura=.7, sale=.35, agudos=1600)
efecto('papel_abre', F(ABRE), -9, 0, -3)
efecto('papel_pasa', F(ABRE) + .22, -11, .2, -2)
efecto('plop_1', F(ABRE + 12), -13, 0, 2)
efecto('campanillas', F(di('said')), -19, .1, dura=.8, sale=.5)
# los turistas: gente, risas, la roca que va y viene, y las monedas
t = F(E['S04'])
efecto('viva_grupo', t, -17, -.2, dura=2.6, sale=.9)
efecto('risas_tres', t + .15, -15, .35, dura=2.0, sale=.7)
for k in range(3):
    cruje(E['S04'] + 10 + 26 * k, -14, -.2)
efecto('ninos_risa', F(di('everywhere')) + .1, -18, .3, dura=1.8, sale=.7)
gaviota(F(di('push')) - .1, 1, -20, .5, -1)
efecto('monedas_muchas', F(E['S05']) + .02, -10, 0, dura=1.35, sale=.5)
efecto('monedas_pocas', F(di('lived')) + .05, -10, .25, 2)
efecto('monedas_pocas', F(di('off')) + .1, -11, -.25, 0)
# el barco: olas, cuerdas y gaviotas; las hojas del libro
t = F(E['S06'])
efecto('silbido_largo', t - .1, -17, 0, -3, dura=.7, sale=.3)
efecto('gaviotas', t + .1, -20, .3, dura=2.4, sale=.9)
efecto('cuerda_cruje', t + .25, -16, -.4, -2, dura=1.2, sale=.4)
efecto('agua_2', t + .4, -19, .4, -5, dura=.8, sale=.4)
efecto('papel_pasa', F(di('read')) + .02, -12, 0)
efecto('sorpresa_hombre2', F(di('book', 1)) + .22, -14, 0, -4)
efecto('madera_cruje', F(E['S06b']) - .1, -17, .4, -4, dura=.6, sale=.3)
# «personally»: portazo de libro, humo por las orejas, y al agua
efecto('portazo', F(CIERRA) - .01, -3, 0, -2)
efecto('portazo_grave', F(CIERRA), -7, 0, 0)
efecto('vapor', F(CIERRA) + .16, -10, -.35)
efecto('vapor', F(CIERRA) + .30, -10, .35, 2)
efecto('esfuerzo_hombre', F(TIRA) - .04, -9, 0, -1)
efecto('silbido_aire2', F(TIRA), -9, -.3, 1)
efecto('vapor', F(TIRA) + .2, -13, .3, 3)
efecto('agua_1', F(E['S07']) - .02, -13, -.5, 2, dura=.9, sale=.5)
# la tripulación, marcando el paso, y las tres barras
pies(E['S07'] + 2, CLANC[0] - 3, 4.4, -13, -.4, .1, 'bota')
pies(E['S07'] + 4, CLANC[0] - 3, 4.4, -15, -.6, -.1, 'bota')
for k, f in enumerate(CLANC):
    efecto('barra_1', F(f) - .005, -5 + k, (-.2, .05, .25)[k], (0, 2, 4)[k])
    efecto('barra_2', F(f), -9 + k, (-.2, .05, .25)[k], (-2, 0, 2)[k])
    efecto('piedra_3', F(f), -11, (-.2, .05, .25)[k], -2, dura=.4, sale=.2)
# a la una, a las dos… ¡heave!
for k, f in enumerate((di('one', 1), di('two'))):
    cruje(f, -10 + k, 0, -8 + k, .5)
    efecto('esfuerzo_hombre', F(f) + .02, -12, (-.3, .3)[k], (-3, 2)[k])
    efecto('piedra_2', F(f) + .3, -11, 0, -6, dura=.5, sale=.25)
# (el grito es de la voz: los demás empujan por debajo y la roca echa a rodar cuando acaba la palabra)
efecto('esfuerzo_hombre', F(fin('heave')) - .02, -8, .3, 1)
efecto('piedra_3', F(HEAVE) + .13, -9, 0, -8, dura=.35, sale=.2)
efecto('roca_rueda', F(fin('heave')) - .02, -8, .1, -3, desde=.1, dura=max(.35, F(CAIDA[1] - fin('heave')) + .1), sale=.15)
efecto('gritos_grupo', F(fin('heave')) + .02, -13, -.2, dura=.6, sale=.2)
efecto('piedra_1', F(CAIDA[0]), -5, .2, -7)
efecto('roca_choque', F(CAIDA[1]) - .01, -1, .2, -4)
efecto('canonazo', F(CAIDA[1]), -4, .2, -7, dura=1.4, sale=.8, agudos=1500)
efecto('roca_rueda', F(CAIDA[1]) + .12, -8, .25, 0, desde=.7, dura=1.7, sale=1.0)
efecto('piedra_2', F(CAIDA[2]), -7, .25, -4)
efecto('piedra_3', F(CAIDA[2]) + .35, -14, .4, 3)
gaviota(F(fin('oops')) + .16, 'rie', -14, -.3, 0, .9)
# en el suelo: el polvo se posa; sin roca, sin turistas, sin dinero
efecto('oh_hombre', F(di('down')), -14, .2, -2)
efecto('viento_ausente', F(E['S11a']), -18, 0) if 'viento_ausente' in IFX else None
for k in range(3):
    efecto('piedra_3', F(di('no', k)) + .02, -16, (-.3, 0, .3)[k], 5, dura=.25, sale=.12)
pies(E['S11b'] + 3, E['S11c'] - 2, 3.4, -15, .1, .7, 'zapato')
efecto('suspiro_hombre', F(di('tourists', 1)) + .15, -14, .3)
efecto('moneda_cae', F(di('money')) + .1, -9, 0, 1)
efecto('suspiro_hombre', F(fin('money')) - .02, -13, -.1, 3, dura=.4, sale=.15)
# la carta: la plaza protesta y la pluma rasca
t, a, b = F(E['S12']), F(CARTA[0]), F(CARTA[1])
efecto('gritos_grupo', t, -15, -.3, dura=1.5, sale=.5)
efecto('murmullo_salon', t, -18, .3, 1, dura=F(E['S13']) - t, sale=.4)
efecto('papel_abre', t + .02, -11, 0)
efecto('lapiz_escribe', a, -8, 0, -2, dura=b - a, sale=.1)
efecto('mazo_1', b + .06, -11, 0, -3, dura=.4, sale=.2, agudos=2000)  # el signo de admiración
# el almirante
efecto('portazo_grave', F(E['S13']) + .02, -8, .2, 1)
efecto('mazo_1', F(di('back')), -8, .1, 0, dura=.5, sale=.25)  # puñetazo en la mesa
efecto('sorpresa_hombre2', F(di('back')) + .15, -15, -.4, 3)
# el cañón
t, fu = F(E['S13b']), F(FUEGO)
efecto('mecha', t - .03, -6, .1, 0, dura=max(.2, fu - t + .03), sale=.03)
efecto('sorpresa_hombre', t + .1, -13, -.3, 3)
efecto('canonazo', fu - .012, 1.0, 0, 0)
efecto('mazo_1', fu, -5, 0, -8, dura=.7, sale=.4, agudos=1200)
efecto('silbido_largo', fu + .1, -9, -.3, 7, dura=.8, sale=.4)
efecto('grito_hombre', fu + .08, -12, -.4, 2, dura=.55, sale=.3)
# ¿cómo se sube?: se rasca la cabeza, la empuja con un dedo, y nada
t = F(E['S14'])
pies(E['S14'] + 3, E['S14'] + 26, 2.6, -16, -.5, 0, 'bota')
efecto('piedra_3', F(di('lift')), -14, .2, 2, dura=.35, sale=.15)
efecto('esfuerzo_hombre', F(di('eightyton')) - .02, -13, 0, 1)
gaviota(F(di('rock', 4) if len([1 for p in PAL if _lim(p['w']) == 'rock']) > 4 else di('rock', 3)) + .1, 1, -18, .5, 1)
# grúas, cadenas y sesenta hombres
for k, f in enumerate(GRUAS[:2]):
    efecto('mazo_1', F(f), -4, (-.3, .3)[k], -6, dura=.7, sale=.35, agudos=2200)
    efecto('cuerpo_cae', F(f), -7, (-.3, .3)[k], -7)
    efecto('madera_cruje', F(f) + .06, -10, (-.3, .3)[k], -4, dura=.45, sale=.2)
    efecto('cuerda_cruje', F(f) + .1, -13, (-.3, .3)[k], -3, dura=.5, sale=.2)
efecto('cadena_cae', F(GRUAS[2]) - .05, -5, 0, -2)
efecto('cadenas', F(GRUAS[2]), -8, .2, -4, dura=.8, sale=.3)
efecto('cadena_golpe', F(GRUAS[2]) + .24, -7, -.2, -4)
for k in range(2):  # ¡oh, iza!
    u = F((di('sixty'), di('men'))[k])
    efecto('esfuerzo_hombre', u, -8, -.3, -3 + k)
    efecto('esfuerzo_hombre', u + .03, -9, .3, 1 + k)
    efecto('oh_hombre', u + .02, -11, 0, -5 + k)
    efecto('trinquete', u + .05, -11, 0, -4, dura=.4, sale=.1)
# la feria mira; y una gota de sudor
t = F(E['S16'])
efecto('estadio_viva', t, -13, 0, dura=2.3, sale=1.0)
efecto('viva_grupo', t + .3, -15, .4, dura=2.0, sale=.8)
efecto('ninos', t + .8, -20, -.4, dura=1.4, sale=.6)
efecto('gota_1', F(di('sweat')) + .22, -8, 0)
efecto('gota_2', F(di('sweat')) + .42, -10, .1, 3)
efecto('suspiro_hombre', F(fin('sweat')) - .08, -13, 0, 1, dura=.35, sale=.12)
# …y sube: trinquetes, cadenas tirantes, cuerdas que crujen; encaja de un golpe
a, b = F(E['S17']), F(SUBE[1])
u, k = a + .05, 0
while u < b - .5:
    efecto('trinquete', u, -12 - R_(0, .8), (-.4, .4)[k % 2], -5 + 1.1 * k, dura=.36, sale=.06)
    efecto('cadena_golpe', u + .12, -14, (.3, -.3)[k % 2], -6 + k)
    u += .33
    k += 1
efecto('cuerda_cruje', a + .1, -9, 0, -5, dura=max(.6, b - a - .3), sale=.3)
efecto('madera_cruje', F(SUBE[0]), -10, -.3, -8, sale=.3)
efecto('oooh_publico', F(SUBE[0]), -17, 0, dura=max(.5, b - F(SUBE[0]) - .05), sale=.2)
efecto('piedra_1', b - .005, -1, 0, -8)
efecto('canonazo', b, -6, 0, -8, dura=1.0, sale=.6, agudos=1100)
efecto('cuerpo_cae', b + .01, -5, 0, -8)
efecto('estadio_viva', b + .02, -11, 0, desde=.3, dura=.5, sale=.36)  # un «¡bieeen!» corto: la pregunta lo corta
# ¿se mueve?: silencio, un crujido chiquitín
gaviota(F(di('still')) + .1, 1, -20, .4, 2)
cruje(di('a', 2), -8, 0, -2, .5)
efecto('campanillas', F(di('little')) + .05, -18, .2, 5, dura=.7, sale=.4)
efecto('viva_grupo', F(di('little')) + .15, -21, 0, dura=.9, sale=.5)
# la cadena y el candado
t = F(E['S19'])
pies(E['S19'] + 4, di('chain') - 6, 2.2, -16, -.3, .2, 'bota')
efecto('silbido_suave', t + .02, -17, -.2)
efecto('cadenas', F(di('locked')) - .05, -9, .1, -3, dura=1.4, sale=.5)
efecto('cadena_cae', F(di('chain')) - .02, -5, 0, -1)
efecto('cadena_golpe', F(di('chain')) + .28, -8, -.2, 0)
# el candado se cierra justo antes de su palabra: así se oyen los dos
efecto('candado', F(CANDADO) - .11, -4, 0, -4)
efecto('hierro_1', F(CANDADO) - .09, -10, 0, 0, dura=.4, sale=.25)
efecto('mazo_1', F(CANDADO) - .09, -13, 0, -2, dura=.4, sale=.25, agudos=1500)
# el pub: la cuenta cae rodando hasta el suelo
t = F(E['S20'])
efecto('copas', t + .1, -13, .4)
efecto('papel_abre', F(CUENTA) - .02, -7, 0, 0, dura=.6, sale=.3)
for k, u in enumerate((.22, .40, .86, 1.04, 1.22)):  # con un hueco para «in the»
    efecto('papel_pasa', F(CUENTA) + u, -14 - k, (-.1, .1)[k % 2], -k, dura=.2, sale=.1)
efecto('sorpresa_grupo', F(CUENTA) + .85, -15, 0, dura=.6, sale=.25)
efecto('risa_hombre', F(di('pub')), -15, -.4, -2, dura=1.0, sale=.35)
efecto('copas2' if 'copas2' in IFX else 'copas', F(di('pub')) + .2, -14, -.3, 1)
# hoy
t = F(E['S21'])
efecto('silbido_largo', t - .1, -18, 0, -1, dura=.7, sale=.3)
efecto('gaviotas', t + .05, -20, -.3, 0, desde=2.2, dura=1.9, sale=.8)
efecto('camara_1', F(di('visit')) + .1, -13, .4)
efecto('ninos_risa', F(di('today')) - .1, -20, .3, dura=.8, sale=.4)
# la abuela: pasitos, el guarda no quiere mirar, y la roca otra vez
pies(E['S22'] + 6, ABUELA + 6, 3.0, -15, -.7, -.35, 'zapatilla')
efecto('plop_2', F(ABUELA), -13, -.4, 2)
efecto('sorpresa_hombre', F(di('grandma', 1)) + .1, -9, .3, 1)
cruje(EMPUJA2, -5, 0, -9)
efecto('cadenas', F(EMPUJA2) + .1, -10, 0, -2, dura=.8, sale=.35)
cruje(EMPUJA2 + 20, -7, 0, -7)
efecto('silbato', F(EMPUJA2) + .5, -9, .35, 0) if 'silbato' in IFX else None
gaviota(DUR - .75, 'rie', -13, -.3, 1, .7)

# ---- el sonido de cada sitio, muy bajo
CAMA = {'treen': ('mar', -2), 'barco': ('mar', 0), 'callepueblo': ('viva_grupo', -14), 'almirantazgo': ('murmullo_salon', -16), 'pubtreen': ('taberna', -1)}
ambiente(CAMA)
mezclar(8.0)
