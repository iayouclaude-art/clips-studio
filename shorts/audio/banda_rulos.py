# Banda sonora de «35 Birds in One Suit», con instrumentos GRABADOS y sonidos reales (CC0).
#   /opt/voz/venv/bin/python audio/banda_rulos.py src/videos/rulos out/rulos/mezcla.wav
# Un solo tema propio, de puntillas y en re menor, hecho con cinco notas que también valen en fa mayor: así el mismo tema es contrabando en
# el avión, jazz en el callejón, caja de música en el hotel de rulos, chachachá en la peluquería, fanfarria en la carrera, marcha de aduana y
# lamento del jefe. Cada dos compases deja un hueco, y en ese hueco contesta siempre un pájaro de verdad.
# Los tiempos salen de las palabras de la voz, como las tomas (tiempos.ts).
from banda_tema import *  # noqa: F401,F403

# los mismos golpes que en tiempos.ts
ASOMA = [2, di('thirtyfive') - 2, di('thirtyfive') + 5, di('birds') - 3, di('birds') + 2, di('inside') + 2]
ESCONDE, MAGO, FAJO, CASCO = di('and') + 1, di('its') - 2, di('three') - 1, di('grandmas') - 4
LUCES = [di('because'), di('park') - 2, di('queens') - 2, di('these') + 2, di('finches')]
SALE, CANTA, JAULAS, JUECES, GANA = di('race') - 1, di('sing') - 2, di('cages') - 2, di('judges') - 2, di('fifty') + 2
CORONA, DIEZMIL, GOTA, PLUMA = di('champion') - 1, di('ten') - 1, di('sweat') - 3, di('sneeze') - 8
ABRE, TOBILLOS, FIANZA, REJA = di('curlers', 1) - 2, di('ankles') - 6, di('twentyfive') - 1, di('trip') - 1
HOJAS, DIA366, PIA = di('year') - 2, di('day') - 1, fin('headphones') + 5

RESONANCIA.update(avion21=0.08, callejon21=0.30, cielo21=0.12, hotel21=0.22, pelu21=0.12, parque21=0.10, terminal21=0.36, aduana21=0.26, dinero21=0.34, celda21=0.40)
MESA.update(marimba=(-5.0, 0.2, 0.3), vibra=(-6.0, 0.2, 0.4), xilo=(-10.0, -0.2, 0.3))

# ================================================================================================ la partitura
# (compás, corchea, cuántas dura, nota), solo con re fa sol la do
TEMA = [(0, 0, .9, 62), (0, 2, .9, 65), (0, 3, .9, 67), (0, 5, 1.8, 69),
        (1, 0, .9, 72), (1, 1, .9, 69), (1, 3, .9, 67), (1, 4, 1.8, 69),
        (2, 0, .9, 74), (2, 2, .9, 72), (2, 3, .9, 69), (2, 5, 1.8, 67), (2, 7, .9, 69),
        (3, 0, .9, 65), (3, 1, .9, 67), (3, 3, .9, 69), (3, 4, 1.8, 62),
        (4, 0, .9, 62), (4, 2, .9, 65), (4, 3, .9, 67), (4, 5, 1.8, 69),
        (5, 0, .9, 72), (5, 1, .9, 69), (5, 3, .9, 72), (5, 4, 1.8, 74),
        (6, 0, 1.8, 77), (6, 2, .9, 74), (6, 3, .9, 72), (6, 5, .9, 69), (6, 6, .9, 67), (6, 7, .9, 69),
        (7, 0, .9, 69), (7, 1, .9, 67), (7, 2, 3.6, 65)]
ACO = {'Dm': (38, (62, 65, 69)), 'Gm': (43, (62, 67, 70)), 'A7': (45, (61, 64, 67)), 'F': (41, (60, 65, 69)), 'Bb': (46, (62, 65, 70)), 'C7': (36, (60, 64, 70))}
MENOR = ['Dm', 'Dm', 'Dm', 'Dm', 'Dm', 'Gm', 'A7', 'Dm', 'Dm', 'Dm', 'F', 'Dm', 'Bb', 'A7', 'Dm', 'Dm']
MAYOR = ['F', 'F', 'F', 'F', 'Bb', 'C7', 'F', 'Bb', 'F', 'F', 'F', 'Bb', 'Bb', 'C7', 'F', 'F']
PIOS = []  # los huecos donde contesta un pájaro: (segundo, fuerza)


def suena(c, t, q, negras, desde=0, armo=MENOR, otro=None, pian=True, **k):
    """el tema; en el hueco de cada dos compases se apunta un pío"""
    def extra(c, u, q, n, bm, ac, f):
        if pian and n % 8 == 7:
            PIOS.append((u + q * .1, f))
        if otro:
            otro(c, u, q, n, bm, ac, f)
    vuela(c, t, q, negras, desde, armo=armo, tema=TEMA, aco=ACO, otro=extra, **k)


def noir(c, u, q, n, bm, ac, f):
    """callejón: bajo que camina, plato a contratiempo y vibráfono en los huecos"""
    alt = sorted({(m - bm) % 12 for m in ac} - {0})
    m = bm + [0, alt[0], alt[-1], alt[0] + 2][n % 4]
    c.pon('bajos_pizz', u, m, .36, f * 1.1, capa='pizzbajo')
    c.golpe('platillo_palo', u, f * .26)
    if n % 2:
        c.golpe('platillo_palo', u + q * 1.34, f * .17)
        for x in ac:
            c.toca('vibra', 11, u, q * .9, x, f * .5)


def chacha(c, u, q, n, bm, ac, f):
    """peluquería: cencerro, congas, pandereta y la marimba a corcheas; en el cuarto tiempo, cha-cha-chá"""
    c.golpe('cencerro', u, f * .30)
    for j in (0, 1):
        c.golpe('pandereta', u + j * q, f * (.20 if j == 0 else .13))
        c.toca('marimba', 12, u + j * q, .22, ac[(n * 2 + j) % 3] + 12, f * .5)
    if n % 4 == 3:
        c.golpe('conga', u, f * .6)
        c.golpe('conga', u + q, f * .7)
    elif n % 4 == 1:
        c.golpe('tumba', u + q, f * .6)


def triunfo(c, t, f=.85, d=.4, plato=.5):
    """golpe de toda la orquesta en fa mayor"""
    c.acorde(t, (41, 53, 60, 65, 69, 72, 77), d, f, timbal=41, plato=plato)
    bajo(c, t, 41, min(d, .3), f)


def susto(c, t, f=.9, d=.22, plato=.4):
    """golpe en re menor con la séptima de sensible: «¡pillado!»"""
    c.acorde(t, (38, 50, 57, 62, 65, 69, 73, 77), d, f, timbal=38, plato=plato)
    bajo(c, t, 38, d, f)


# ---- A · «There are thirty-five birds inside this suit!»: de puntillas pero con prisa; cada pico que asoma, una nota más arriba
t, z = 0.0, F(ESCONDE)
c = Pieza('A el traje que pía', t, z, cola=.25, antes=0)
c.acorde(t, (38, 50, 57, 62, 65, 69), .18, .8, timbal=38, plato=.3)
n, q = cuantos(t, z, .36, 6)
suena(c, t, q, n, 0, mel=('pizz', 'clarinete', 'flauta'), f=.85, acomp=('bajo', 'acordes', 'marcha'), sw=.2, pian=False)
c.tremolo(t + .25, z - .03, (62, 65, 69), .12, .5)
for f, m in zip(ASOMA[1:], (74, 77, 79, 81, 86)):
    c.pon('xilo', F(f), m, .1, .6)
    pizz(c, F(f), m, .7)
c.lista(1.0)

# ---- B · «And no… it's not a magic trick!»: se esconden todos; redoble de mago… y nada
t, u1, z = F(ESCONDE), F(MAGO), F(E['S03'])
c = Pieza('B no es magia', t, z, cola=.4, antes=.03)
c.golpe('plato_corto', t, .35)
pizz(c, t, 50, .8)
pizz(c, t + .16, 45, .6)
c.golpe('caja_redoble', u1, .4)
c.tremolo(u1, F(di('magic')), (64, 67, 73), .12, .5)
chispas(c, F(di('magic')), (77, 81, 84, 89, 93), .04, .6)
c.golpe('triangulo', F(di('magic')), .6)
lamento(c, F(di('trick')) + .04, max(.3, z - F(di('trick')) - .06), .75, 57, 53)
c.lista(-1.5)

# ---- C · «Say a stranger offers you three thousand dollars…»: jazz de callejón
t, u1, z = F(E['S03']), F(FAJO), F(E['S03b'])
c = Pieza('C el callejón', t, z, cola=.4, antes=.05)
n, q = cuantos(t, z, .50, 3)
suena(c, t, q, n, 0, mel=('vibra', 'clarinete'), f=.62, acomp=(), sw=.33, otro=noir)
c.acorde(u1, (45, 55, 61, 64, 70), .14, .34, metal=True)
chispas(c, u1 + .02, (85, 88, 91, 97), .035, .32)
c.lista(-.5)

# ---- D · «…just to wear it on a plane to New York.»: despega
t, z = F(E['S03b']), F(E['S04'])
c = Pieza('D el avión', t, z, cola=.45, antes=.05)
escala(c, t, t + .30, (60, 62, 64, 65, 67, 69, 70, 72), ('violines', 'violas', 'flauta'), .45, .8)
c.golpe('platillo_crece', max(0, t - .02), .35)
n, q = cuantos(t + .30, z, .37, 3)
suena(c, t + .30, q, n, 16, MAYOR, mel=('violin', 'trompeta', 'flauta'), f=.8, acomp=('bajo', 'tubas', 'tren'))
c.lista(.5)

# ---- E · «Every bird rides inside its own hair curler.»: caja de música… y se abren las treinta y cinco habitaciones
t, u1, z = F(E['S04']), F(di('curler')) + 2 / FPS, F(E['S05'])
c = Pieza('E el hotel de rulos', t, z, cola=.5, antes=.05)
n, q = cuantos(t, u1, .40, 3)
suena(c, t, q, n, 0, MAYOR, mel=('celesta', 'glock'), f=.62, acomp=('arpa', 'bajo'))
c.acorde(u1, (41, 53, 60, 65, 69, 72, 77), .45, .7, metal=True, timbal=41, plato=.25)
chispas(c, u1, (77, 81, 84, 86, 89, 93, 96), .045, .65)
c.tremolo(u1, z, (65, 69, 72), .5, .3)
c.lista(-.5)

# ---- F · «Yes… your grandma's hair curlers!»: chachachá de peluquería
t, u1, z = F(E['S05']), F(CASCO), F(E['S06'])
c = Pieza('F la abuela', t, z, cola=.35, antes=.05)
n, q = cuantos(t, z, .40, 4)
suena(c, t, q, n, 0, MAYOR, mel=('marimba', 'flauta'), f=.74, acomp=('bajo',), otro=chacha)
for k in range(9):
    madera(c, 'flauta', u1 + k * .028, 74 + k, .04, .5)
for k in range(3):  # ¡cha-cha-chá!
    c.acorde(F(di('curlers')) + k * .13, (53, 60, 65, 69), .09, .55 + .1 * k, metal=True)
    c.golpe('cencerro', F(di('curlers')) + k * .13, .4)
c.lista(.0)

# ---- G · «Why? Because in a park in Queens, these little finches race!»: cinco luces… ¡fuera!
t, u1, z = F(E['S06']), F(SALE), F(E['S07'])
c = Pieza('G la parrilla', t, z, cola=.30, antes=.05)
for k, m in enumerate((57, 61)):
    pizz(c, F(di('why')) + k * .14, m, .8)
    madera(c, 'clarinete', F(di('why')) + k * .14, m + 12, .1, .6)
n, q = cuantos(F(LUCES[0]), u1, .33, 4)
suena(c, F(LUCES[0]), q, n, 0, mel=('fagot',), f=.62, acomp=('tren', 'tubas'), pian=False)
for k, f in enumerate(LUCES):
    c.pon('trompeta_stac', F(f), 69, .12, .55 + .07 * k, capa='trompetas')
    c.pon('glock', F(f), 93, .4, .55)
c.redoble(F(LUCES[1]), u1 - .02, 38, .08, .9)
triunfo(c, u1, .95, .25, .6)
n, q = cuantos(u1, z, .33, 2)
suena(c, u1, q, n, 0, MAYOR, mel=('trompeta', 'violin'), f=.85, acomp=('bajo', 'tubas', 'tren', 'metal'), pian=False)
c.lista(1.5)

# ---- H · «But nobody flies. They sing!»: se desinfla la fanfarria… y empieza la ópera
t, u1, z = F(E['S07']), F(CANTA), F(E['S08'])
c = Pieza('H nadie vuela', t, z, cola=.45, antes=.04)
for k, m in enumerate((72, 70, 68, 65, 62)):
    c.pon('trompeta_stac', t + .05 + k * .085, m, .07, .55 - .06 * k, capa='trompetas')
    c.pon('trombon_stac', t + .05 + k * .085, m - 12, .07, .55 - .06 * k, capa='trombones')
c.golpe('claves', F(di('flies')), .45)
c.golpe('claves', F(di('flies')) + .30, .35)
n, q = cuantos(u1, z, .42, 2)
c.acorde(u1, (46, 53, 62, 65, 70, 74), .3, .7, timbal=46, plato=.3)
suena(c, u1, q, n, 24, MAYOR, mel=('violin', 'oboe', 'flauta'), f=.82, acomp=('arpa', 'manto', 'bajo'), pian=False)
c.lista(.5)

# ---- I · «Two cages. Two judges. The first bird to chirp fifty times wins!»: presentación de boxeo… y el duelo
t, u1, u2, z = F(E['S08']), F(E['S08b']), F(GANA), F(E['S09'])
c = Pieza('I el duelo', t, z, cola=.4, antes=.05)
for f, ms, w in ((di('two'), (38, 50, 57, 62), .6), (di('cages'), (38, 50, 57, 62, 65), .8), (di('two', 1), (41, 53, 60, 65), .6), (di('judges'), (41, 53, 60, 65, 69), .85)):
    c.acorde(F(f), ms, .15, w, timbal=ms[0])
    bajo(c, F(f), ms[0], .15, w)
c.golpe('caja_redoble', F(fin('judges')), .35)
u, d, k = u1 + .03, .20, 0
while u < u2 - .05:  # un pájaro arriba y otro abajo, cada vez más deprisa
    c.pon('xilo', u, (81, 84)[k % 2] + (3 if u > (u1 + u2) / 2 else 0), .06, .5)
    madera(c, ('flauta', 'clarinete')[k % 2], u, (81, 77)[k % 2], .06, .5)
    c.golpe('claves', u, .25)
    u, d, k = u + d, max(.075, d * .945), k + 1
c.tremolo(u1, u2 - .02, (57, 62, 65), .15, .8)
c.redoble((u1 + u2) / 2, u2 - .02, 38, .1, .8)
triunfo(c, u2, .95, .35, .55)
c.golpe('cencerro', u2, .5)
n, q = cuantos(u2, z, .34, 2)
suena(c, u2, q, n, 0, MAYOR, mel=('trompeta', 'violin', 'flauta'), f=.8, acomp=('bajo', 'tubas', 'marcha'), pian=False)
c.lista(1.0)

# ---- J · «People bet real money… and one champion can sell for more than ten thousand dollars!»: marcha del dinero y fanfarria del rey
t, u0, u1, u2, z = F(E['S09']), F(E['S09b']), F(CORONA), F(DIEZMIL), F(E['S10'])
c = Pieza('J el campeón', t, z, cola=.45, antes=.05)
n, q = cuantos(t, u0, .36, 3)
suena(c, t, q, n, 0, MAYOR, mel=('trombon', 'clarinete', 'xilo'), f=.74, acomp=('bajo', 'tubas', 'marcha'))
for k, m in enumerate((65, 65, 65)):
    c.pon('trompeta_stac', u1 - .36 + k * .12, m, .09, .5 + .08 * k, capa='trompetas')
    c.golpe('caja', u1 - .36 + k * .12, .3 + .06 * k)
triunfo(c, u1, .8, .4, .35)
n, q = cuantos(u1 + .36, u2, .36, 2)
suena(c, u1 + .36, q, n, 8, MAYOR, mel=('trompeta', 'cuerda'), f=.68, acomp=('bajo', 'manto', 'marcha'))
triunfo(c, u2, .92, .3, .5)
for k in range(14):
    c.pon('glock', u2 + .1 + k * .07, (89, 91, 93, 96, 98, 101)[k % 6], .4, .46 - .014 * k)
n, q = cuantos(u2, z, .36, 2)
suena(c, u2, q, n, 24, MAYOR, mel=('trompeta', 'violin', 'glock'), f=.8, acomp=('bajo', 'tubas', 'marcha'), pian=False)
c.lista(.5)

# ---- K · «So you walk through the airport. Slowly.»: de puntillas por el pasillo más largo del mundo
t, u1, z = F(E['S10']), F(E['S10b']), F(E['S11'])
c = Pieza('K de puntillas', t, z, cola=.4, antes=.05)
n, q = cuantos(t, u1, .46, 3)
suena(c, t, q, n, 0, mel=('fagot', 'pizz'), f=.66, acomp=('bajo', 'acordes'), sw=.3)
for k, m in enumerate((57, 56)):
    pizz(c, u1 + .02 + k * .30, m, .7)
    c.pon('xilo', u1 + .02 + k * .30, m + 24, .08, .4)
c.lista(-1.5)

# ---- L · «Don't sweat. Don't sneeze. And please… nobody sing!»: la cuerda aguanta la respiración y el corazón se oye
t, u1, u2, z = F(E['S11']), F(E['S11b']), F(E['S11c']), F(E['S12'])
c = Pieza('L aguanta', t, z, cola=.35, antes=.05)
c.tremolo(t, u2 - .03, (74, 77), .15, .42)
u = t + .05
while u < u2 - .2:
    c.golpe('bombo', u, .42)
    c.golpe('bombo', u + .15, .30)
    u += .52
chispas(c, F(GOTA) + .1, (98, 93, 89), .05, .5)
for k in range(12):  # la pluma: un trino que sube… y se queda a medias
    madera(c, 'flauta', F(PLUMA) + k * .062, (81, 83)[k % 2] + k // 2, .05, .4 + .02 * k)
pizz(c, u2 + .03, 50, .75)
pizz(c, F(di('please')), 57, .55)
pizz(c, F(di('nobody', 1)), 61, .6)
c.tremolo(F(di('nobody', 1)), F(di('sing', 1)), (61, 64, 70), .12, .4)
c.pon('violines_pizz', F(di('sing', 1)) + .55, 86, .2, .5, capa='pizz')
c.lista(-3.0)

# ---- M · «Then an officer asks you to open your jacket.»: el tema, en la tuba y a paso de guardia
t, u1, z = F(E['S12']), F(di('open')), F(ABRE)
c = Pieza('M la aduana', t, z, cola=.15, antes=.05)
n, q = cuantos(t, z, .42, 4)
suena(c, t, q, n, 0, mel=('tuba', 'fagot'), f=.78, acomp=('marcha', 'acordes'), hasta=z - .04)
c.redoble(u1, z - .02, 38, .1, .9)
c.tremolo(u1, z - .02, (57, 61, 64), .15, .75)
c.lista(-.5)

# ---- N · «Curlers! In your jacket… and around your ankles!»: telón arriba: revista con toda la orquesta
t, u1, z = F(ABRE), F(TOBILLOS), F(E['S14'])
c = Pieza('N el telón', t, z, cola=.35, antes=.03)
susto(c, t, 1.0, .35, .7)
c.golpe('bombo', t, .9)
n, q = cuantos(t, u1 - .26, .33, 3)
suena(c, t, q, n, 0, mel=('trompeta', 'violin', 'flautin'), f=.88, acomp=('bajo', 'tubas', 'tren', 'metal'), pian=False, hasta=u1 - .30)
escala(c, u1 - .26, u1 - .01, (86, 84, 81, 79, 77, 74, 72, 69), ('violines', 'violas', 'clarinete'), .5, .85)
susto(c, u1, .9, .2, .45)
n, q = cuantos(u1, z, .33, 2)
suena(c, u1, q, n, 24, mel=('trompeta', 'xilo'), f=.8, acomp=('bajo', 'tubas', 'marcha'), pian=False)
c.lista(2.0)

# ---- O · «They promised you three thousand dollars. Getting out costs a twenty-five thousand dollar bond!»: un sueño… y el porrazo
t, u1, z = F(E['S14']), F(FIANZA), F(E['S15'])
c = Pieza('O la balanza', t, z, cola=.5, antes=.05)
n, q = cuantos(t, u1 - .1, .42, 5)
suena(c, t, q, n, 0, MAYOR, mel=('celesta', 'cuerda'), f=.62, acomp=('arpa', 'bajo'))
c.golpe('platillo_crece', u1 - .55, .4)
c.redoble(u1 - .5, u1 - .02, 38, .1, .8)
susto(c, u1, 1.0, .3, .7)
c.golpe('bombo', u1, .95)
c.golpe('gong', u1 + .02, .3)
for k in range(9):  # el fajo sale volando
    madera(c, 'flautin', u1 + .22 + k * .06, 98 - 2 * k, .05, .5)
    c.pon('xilo', u1 + .22 + k * .06, 86 - 2 * k, .05, .35)
lamento(c, u1 + .85, max(.4, min(.9, z - u1 - .9)), .8, 57, 50)
c.lista(1.0)

# ---- P · «And the boss who paid for the trip? A year in prison… and one day!»: marcha de mandamás, reja… y el calendario
t, u1, u2, u3, z = F(E['S15']), F(REJA), F(HOJAS), F(DIA366), F(E['S16'])
c = Pieza('P el jefe', t, z, cola=.45, antes=.05)
n, q = cuantos(t, u1, .42, 3)
suena(c, t, q, n, 0, mel=('trombon', 'tuba'), f=.74, acomp=('marcha', 'acordes'), hasta=u1 - .03, pian=False)
susto(c, u1, .92, .2, .5)
c.golpe('yunque', u1, .6)
n = max(8, int((u3 - u2 - .1) / .075))
for k in range(n):  # un año, hoja a hoja
    u = u2 + .06 + k * .075
    c.pon('xilo', u, 69 + int(24 * k / n), .05, .4 + .25 * k / n)
    c.golpe('claves', u, .2 + .15 * k / n)
c.tremolo(u2, u3 - .05, (57, 61, 64), .12, .5)
c.golpe('triangulo', u3, .7)
c.pon('glock', u3, 93, .6, .7)
pizz(c, u3, 57, .7)
lamento(c, u3 + .14, max(.35, z - u3 - .12), .75, 57, 53)
c.lista(.0)

# ---- Q · «So next time you want music on a plane… just bring headphones!»: música de cascos, y el que faltaba
t, u1, z = F(E['S16']), F(PIA), DUR - .02
c = Pieza('Q los cascos', t, z, cola=.05, antes=.05)
n, q = cuantos(t, u1 - .05, .44, 6)
suena(c, t, q, n, 16, MAYOR, mel=('vibra', 'flauta'), f=.64, acomp=('bajo', 'bossa'), sw=.2)
for k, m in enumerate((57, 61)):  # la y do sostenido… y el re es el primer golpe del vídeo
    u = z - .26 + k * .13
    pizz(c, u, m + 12, .75)
    c.unisono(u, m + 12, .1, .6 + .1 * k, con=('violines', 'violines2'))
    c.golpe('caja', u, .35 + .12 * k)
c.lista(-1.0)

toca()

# ================================================================================================ efectos (grabaciones reales, CC0)
LADO = (-.4, .3, -.15, .45, 0, -.5, .2)


def pio(t, nivel=-9.0, pan=0.0, tono=0.0, cual=None):
    """un pío suelto: cada vez, otra grabación"""
    k = cual if cual is not None else pio.k % 8 + 1
    pio.k += 3
    efecto(f'pio_{k}', t, nivel, pan, tono + R.normal(0, .6), sale=.04)


pio.k = 0
for u, f in PIOS:  # los que contestan al tema
    pio(u, -13, (-.45, .45)[pio.k % 2], 0)
    pio(u + .13, -15, (-.45, .45)[pio.k % 2], 2)
# el gancho: cada pico asoma con su «plop» y su pío, y al final se esconden todos a la vez
for k, f in enumerate(ASOMA):
    efecto(('plop_1', 'plop_3', 'plop_4')[k % 3], F(f) - .01, -9, LADO[k], 1 + k)
    pio(F(f) + .05, -6 - .5 * (k % 3), LADO[k], k * .5)
efecto('tela_tira', F(ESCONDE) - .03, -8, 0, 2, dura=.18, sale=.06)
efecto('plop_2', F(ESCONDE) + .05, -8, 0, -4)
efecto('trago_3', F(ESCONDE) + .30, -12, 0, 0)
# el mago
efecto('plop_4', F(MAGO), -8, -.1, 5)
efecto('trino_6', F(MAGO) + .08, -9, -.1, 1, dura=.5, sale=.12)
pio(F(fin('trick')) - .02, -10, -.1, -5, 4)
# el callejón
efecto('tela_tira', F(di('stranger')) - .04, -11, .1, 0, dura=.25, sale=.1)
pio(F(di('offers')) - .05, -12, .5, -1)
pio(F(di('offers')) + .12, -14, .5, 1)
efecto('papel_abre', F(FAJO) - .10, -12, .1, 2, dura=.35, sale=.12)
efecto('monedas_pocas', F(FAJO) + .02, -14, .1, 0, dura=.9, sale=.4)
efecto('oh_hombre', F(di('dollars')), -13, -.4, 1)
# el avión
efecto('silbido_aire', F(E['S03b']) - .02, -6, .4, -4, sale=.3)
efecto('trueno_2', F(E['S03b']) + .05, -12, 0, 2, dura=1.6, sale=.8)
efecto('silbido_aire2', F(di('plane')), -9, -.3, -5, sale=.3)
# el hotel de rulos
efecto('cojin_1', F(E['S04']) + .05, -11, 0, 2)
efecto('trino_6', F(di('own')) - .03, -9, 0, 0, dura=.55, sale=.12)
efecto('silbido_aire', F(di('curler')) - .03, -7, 0, 0, sale=.2)
efecto('interruptor_gordo', F(di('curler')) + .05, -9, 0, 3, dura=.3, sale=.1)
for k in range(9):
    pio(F(di('curler')) + .16 + k * .085, -12 - .4 * k, LADO[k % 7], k % 4)
# la peluquería
efecto('vapor', F(E['S05']) + .02, -14, .2, 4, dura=max(.3, F(CASCO) - F(E['S05'])), sale=.08)
efecto('trinquete', F(CASCO) - .02, -8, .2, 3, dura=.3, sale=.08)
efecto('barra_1', F(CASCO) + .18, -12, .2, 5, dura=.35, sale=.15)
efecto('sorpresa_mujer', F(di('hair', 1)) + .02, -9, .2, 0)
pio(F(di('curlers')) + .12, -9, -.4, 0)
# la parrilla: cinco luces rojas y todas verdes de golpe
for k, f in enumerate(LUCES):
    efecto('bip', F(f), -11, LADO[k], 0, dura=.16, sale=.05)
efecto('bip', F(SALE), -9, 0, 5, dura=.5, sale=.2)  # ¡verde!
efecto('viva_grupo', F(SALE) + .02, -12, 0, 0, dura=.9, sale=.3)
efecto('silbido_aire', F(SALE) - .03, -7, .3, 2, sale=.2)
# nadie vuela… cantan
efecto('grillos', F(di('flies')) + .06, -10, 0, 0, dura=max(.3, F(CANTA) - F(di('flies')) - .1), sale=.06)
for k, (s, n_) in enumerate((('trino_1', -4), ('trino_3', -8), ('trino_4', -8), ('trino_5', -9), ('trino_2', -8))):
    efecto(s, F(CANTA) + .01 + k * .055, n_, LADO[k], 0, dura=max(.5, F(E['S08']) - F(CANTA) - .02 - k * .055), sale=.12)
# el duelo
efecto('hierro_1', F(JAULAS), -10, -.4, 4, dura=.4, sale=.15)
efecto('hierro_2', F(JAULAS) + .10, -12, .4, 5, dura=.4, sale=.15)
efecto('palmada_1', F(JUECES), -11, 0, 2)
a_, b_ = F(E['S08b']), F(GANA)
u, d, k = a_ + .02, .26, 0
while u < b_ - .05:
    pio(u, -9, (-.45, .45)[k % 2], (0, 3)[k % 2], (1, 5)[k % 2])
    efecto('maquina_tecla', u + .03, -13, (-.3, .3)[k % 2], 3, dura=.05, sale=.02)
    u, d, k = u + d, max(.10, d * .93), k + 1
efecto('barra_2', b_ + .06, -8, -.2, 7, dura=.9, sale=.5)
efecto('viva_grupo', b_ + .05, -11, 0, 0, dura=1.0, sale=.4)
efecto('trino_6', b_ + .28, -8, -.3, 2, dura=.5, sale=.12)
# el campeón
efecto('papel_pasa', F(di('real')), -9, -.3, 2, dura=.2, sale=.06)
efecto('papel_pasa', F(di('money')), -9, .3, 0, dura=.2, sale=.06)
efecto('plop_4', F(CORONA), -7, 0, 3)
efecto('campanillas', F(CORONA) + .03, -10, 0, 5, dura=.8, sale=.4)
efecto('trino_4', F(CORONA) + .25, -11, 0, 1, dura=.7, sale=.2)
efecto('monedas_muchas', F(DIEZMIL), -6, 0, 0, dura=1.5, sale=.6)
for k in range(6):
    efecto('papel_pasa', F(DIEZMIL) + .1 + k * .12, -13 - .5 * k, LADO[k], k % 4, dura=.14, sale=.05)
# el aeropuerto: cada paso de puntillas, un pío
efecto('campanillas', F(E['S10']) + .03, -15, .2, -3, dura=.8, sale=.4)
pasos(F(E['S10']) + .15, F(E['S11']) - .08, 2.6, -9, -.15, .1, 'zapato', 2)
for k in range(4):
    pio(F(E['S10']) + .34 + k * .385, -13, (-.2, .2)[k % 2], k)
# no sudes, no estornudes
efecto('gota_2', F(GOTA) + .12, -5, 0, 0)
efecto('trago_3', F(E['S11b']) - .22, -10, 0, 1)
efecto('silbido_suave', F(PLUMA) - .05, -12, .3, 2, sale=.1)
efecto('sorbe_mocos', F(di('sneeze')) + .12, -9, 0, 1, dura=.5, sale=.12)
efecto('trino_1', F(di('sing', 1)) + .10, -3, .2, 0, dura=max(.4, F(E['S12']) - F(di('sing', 1)) - .12), sale=.05)  # ¡el que no se aguanta!
# la aduana
efecto('escaner', F(E['S12']) + .05, -13, .4, 0, dura=.4, sale=.1)
efecto('sorbe_mocos', F(di('asks')) - .05, -12, 0, 6, dura=.3, sale=.08)  # el perro huele
efecto('bufido_1', F(di('asks')) + .32, -14, 0, 4, dura=.3, sale=.1)
efecto('tela_tira', F(ABRE) - .10, -6, 0, 0, dura=.3, sale=.1)
efecto('compuerta', F(ABRE) - .01, -8, 0, 2, dura=.6, sale=.2)
for k in range(12):
    pio(F(ABRE) + .05 + k * .062, -7 - .45 * k, LADO[k % 7], k % 5)
efecto('grito_sorpresa_publico', F(ABRE) + .25, -12, 0, 0, dura=1.0, sale=.3)
efecto('tela_tira', F(TOBILLOS) - .05, -7, 0, 4, dura=.25, sale=.08)
for k in range(5):
    pio(F(TOBILLOS) + .04 + k * .09, -8, (-.3, .3, -.1, .1, 0)[k], 1 + k)
# la balanza
efecto('campanillas', F(di('three', 1)) - .02, -13, -.3, 3, dura=.7, sale=.3)
efecto('cuerda_cruje', F(FIANZA) - .30, -12, .2, 0, dura=.28, sale=.08)
efecto('golpe_metal', F(FIANZA), -4, .2, -3, dura=.6, sale=.25)
efecto('trueno_2', F(FIANZA) + .02, -9, 0, 0, dura=.9, sale=.4)
efecto('monedas_muchas', F(FIANZA) + .05, -9, .3, -2, dura=1.2, sale=.5)
efecto('silbido_largo', F(FIANZA) + .12, -11, -.3, 4, dura=.6, sale=.15)
efecto('llora_hombre', F(di('bond')) + .05, -12, -.4, 1, dura=.6, sale=.2)
# el jefe
efecto('risa_malvada', F(di('boss')) - .02, -11, 0, 0, dura=.9, sale=.25)
efecto('portazo_grave', F(REJA), -4, 0, -2)
efecto('hierro_2', F(REJA) + .02, -9, 0, -3, dura=.7, sale=.3)
efecto('sorpresa_hombre', F(REJA) + .16, -8, -.1, 0)
for k in range(10):
    u = F(HOJAS) + .05 + k * (F(DIA366) - F(HOJAS) - .15) / 10
    efecto('papel_pasa', u, -11, .1 + .03 * k, -2 + k * .6, dura=.11, sale=.04)
efecto('plop_1', F(DIA366), -6, .3, 3)
pio(F(DIA366) + .06, -7, .35, 1, 1)
efecto('sollozo', F(DIA366) + .35, -12, -.2, 0, dura=.5, sale=.15)
# los cascos
efecto('clic_1', F(di('headphones')) - .05, -9, -.2, 0)
efecto('suspiro_hombre', F(di('plane', 1)) + .1, -13, -.2, 0)
efecto('trino_1', F(PIA), -4, .1, 0, dura=max(.5, DUR - F(PIA) - .30), sale=.10)
efecto('sorpresa_hombre2', F(PIA) + .30, -9, -.2, 0)

# ---- el sonido de cada sitio, muy bajo
CAMA = {'avion21': ('metro_ambiente', -1), 'callejon21': ('noche_ciudad', -1), 'cielo21': ('metro_ambiente', 1), 'hotel21': ('murmullo_salon', -9), 'pelu21': ('murmullo_salon', -7), 'parque21': ('estadio', -7),
        'terminal21': ('murmullo_salon', -2), 'aduana21': ('murmullo_salon', -6), 'dinero21': ('murmullo_salon', -6), 'celda21': ('metro_ambiente', -8)}
ambiente(CAMA)
mezclar(8.0)
