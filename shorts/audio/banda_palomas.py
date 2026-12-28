# Banda sonora de «The Pigeon That Won a Race by Bullet Train», con instrumentos GRABADOS y sonidos reales (CC0).
#   /opt/voz/venv/bin/python audio/banda_palomas.py src/videos/palomas out/palomas/mezcla.wav
# Un solo tema propio, pentatónico y en sol mayor, que se disfraza en cada escena: fanfarria de aviador a galope de tren cuando la paloma
# «vuela»; hilo musical de cafetería en cuanto se ve que va sentada; vals de acordeón en la cena; y, con las mismas notas pero el bajo en mi
# menor, la tormenta y el juicio. El remate es el tema cansado, esperando un tren que no llega.
# Los tiempos salen de las palabras de la voz, como las tomas (tiempos.ts).
from banda_notas import *  # noqa: F401,F403

# los mismos golpes que en tiempos.ts
PREMIO, SILBA, CAMPANA, IDEA, BARRIDO = di('hundred', 1) - 1, di('simple') - 2, di('home') + 1, di('two') - 1, di('right') - 4
ABRE, VUELTA, CENA = di('cages') + 3, di('except') + 1, di('dinner') - 2
EMBUTE = [di('stuff') + 2, di('milk') + 2, di('cartons') + 3]
SALTA, CIERRA, RAYO, GAFAS = di('jump') - 1, di('train') - 2, di('wind') - 1, di('yours', 1) + 4
CORCHO = [di('first') - 1, di('second') - 1, di('third') - 1, di('fourth') - 1]
HUMO, CUENTAS = di('fast') - 6, [di('owners'), di('did') + 2, di('math') + 1]
MANO, RETIRA, MAZO, PANEL, CARACOL = di('dared') - 4, di('pick') + 2, di('fraud') - 1, di('late') - 3, fin('late') + 6

RESONANCIA.update(tren20=0.10, azotea20=0.10, campo20=0.08, cielo20=0.14, anden20=0.24, juzgado20=0.34)
MESA.update(yangqin=(-7.0, 0.26, 0.34), vibra=(-6.0, 0.2, 0.4), organo=(-8.0, 0.0, 0.5), xilo=(-10.0, -0.2, 0.3))

# ================================================================================================ la partitura
# (compás, corchea, cuántas dura, nota), solo con sol la si re mi
TEMA = [(0, 0, 1.8, 67), (0, 2, .9, 69), (0, 3, .9, 71), (0, 4, 2.8, 74), (0, 7, .9, 71),
        (1, 0, 1.8, 76), (1, 2, .9, 74), (1, 3, .9, 71), (1, 4, 3.6, 74),
        (2, 0, 1.8, 79), (2, 2, .9, 76), (2, 3, .9, 74), (2, 4, 1.8, 76), (2, 6, .9, 74), (2, 7, .9, 71),
        (3, 0, 2.8, 69), (3, 3, .9, 71), (3, 4, 3.6, 69),
        (4, 0, 1.8, 67), (4, 2, .9, 69), (4, 3, .9, 71), (4, 4, 2.8, 74), (4, 7, .9, 71),
        (5, 0, 1.8, 76), (5, 2, .9, 79), (5, 3, .9, 81), (5, 4, 2.8, 83), (5, 7, .9, 81),
        (6, 0, 1.8, 79), (6, 2, .9, 76), (6, 3, .9, 74), (6, 4, 1.8, 71), (6, 6, 1.8, 69),
        (7, 0, 5.6, 67)]
ACO = {'G': (43, (62, 67, 71)), 'C': (36, (60, 64, 67)), 'Em': (40, (64, 67, 71)), 'D': (38, (62, 66, 69)), 'D7': (38, (60, 66, 69)),
       'Am': (45, (60, 64, 69)), 'B7': (47, (63, 66, 69)), 'Emb': (40, (59, 64, 67))}
MAYOR = ['G', 'G', 'C', 'G', 'C', 'Em', 'D', 'D7', 'G', 'G', 'C', 'Em', 'G', 'D7', 'G', 'G']
MENOR = ['Emb', 'Emb', 'Am', 'Emb', 'Am', 'Emb', 'B7', 'B7', 'Emb', 'Emb', 'Am', 'Emb', 'Am', 'B7', 'Emb', 'Emb']


def cuantos(t0, t1, ideal=.38, menos=2):
    """cuántas negras caben entre dos momentos, y lo que dura cada corchea"""
    n = max(menos, int(round((t1 - t0) / ideal)))
    return n, (t1 - t0) / n / 2


def vuela(c, t, q, negras, desde=0, mel=('trompeta', 'violin'), f=.75, acomp=('bajo', 'tren'), armo=None, sw=0.0, sube=0, hasta=None):
    """`negras` negras del tema desde la negra `desde`, en el segundo t y a q segundos por corchea"""
    pos = lambda x: t + (x + (sw if x == int(x) and int(x) % 2 else 0.0)) * q  # noqa: E731
    A = armo or MAYOR
    for vuelta in range(3):
        for b, x, d, m in TEMA:
            p = b * 8 + x + vuelta * 64 - desde * 2
            if p < 0 or p >= negras * 2 - .01:
                continue
            u, L, m = pos(p), d * q * .94, m + sube
            if hasta and u > hasta:
                continue
            L = min(L, t + negras * 2 * q - u)
            w = f * (1.0 if x % 4 == 0 else .86)
            if 'trompeta' in mel:
                c.pon('trompeta_stac' if L < .26 else 'trompeta', u, m, L, w * .82, capa='trompetas', suelta=.1)
                c.pon('trompa_stac' if L < .26 else 'trompa', u, m - 12, L, w * .8, capa='trompas', suelta=.1)
            if 'violin' in mel:
                c.unisono(u, m + 12, L, w * .9, con=('violines', 'violines2'))
            if 'cuerda' in mel:
                largo(c, 'violines', u, m + 12, L, w)
                largo(c, 'violas', u, m, L, w * .9)
            for ins, oc, g in (('flauta', 12, .8), ('clarinete', 0, .8), ('oboe', 0, .72), ('fagot', -12, .9)):
                if ins in mel:
                    madera(c, ins, u, m + oc, L, w * g)
            if 'flautin' in mel:
                madera(c, 'flautin', u, m + 24 if m < 74 else m + 12, min(.2, L), w * .62)
            if 'tuba' in mel:
                c.pon('tuba_stac' if L < .3 else 'tuba', u, m - 24, min(L, .6), w * .85, capa='tubas')
            if 'trombon' in mel:
                c.pon('trombon_stac' if L < .3 else 'trombon', u, m - 12, L, w * .74, capa='trombones', suelta=.1)
            if 'pizz' in mel:
                pizz(c, u, m, w)
                pizz(c, u, m + 12, w * .5)
            if 'xilo' in mel:
                c.pon('xilo', u, m + 12, .1, w * .6)
            if 'yangqin' in mel:  # martillitos sobre cuerdas: la nota larga se repite temblando
                n = max(1, int(round(L / .105)))
                for k in range(n):
                    c.toca('yangqin', 15, u + k * L / n, .5, m + 12, w * (.8 if k == 0 else .46))
            if 'vibra' in mel:
                c.toca('vibra', 11, u, L * 1.3, m, w * .8)
            if 'celesta' in mel:
                c.toca('celesta', 8, u, L * 1.3, m + 12, w * .7)
            if 'acordeon' in mel:
                acordeon(c, u, (m, m + 12), L, w * .85)
            if 'glock' in mel:
                c.pon('glock', u, m + 24 if m < 74 else m + 12, .5, w * .5)
    for k in range(negras):
        i = (desde + k) // 2
        bm, ac = ACO[A[i % 16]]
        u = t + k * 2 * q
        if hasta and u > hasta:
            break
        fuerte = (desde + k) % 2 == 0
        w = f * (.95 if fuerte else .78)
        nota_ = bm + sube if fuerte else (bm + 7 if bm < 41 else bm - 5) + sube
        if 'bajo' in acomp:
            c.pon('bajos_pizz', u, nota_, .3, w, capa='pizzbajo')
            pizz(c, u, nota_ + 12, w * .5)
        if 'tubas' in acomp:
            bajo(c, u, nota_, .16, w * .8, tr=False)
        if 'tren' in acomp:  # chu-cu-chu-cu: cuatro golpes por negra, en cuerda y caja
            for j in range(4):
                v = u + j * q / 2
                c.pon('violas_spic', v, ac[j % 3], .06, w * (.72 if j == 0 else .46), .8, 'violas', suelta=.04)
                c.pon('chelos_spic', v, (bm if bm > 36 else bm + 12) + 12, .06, w * (.66 if j % 2 == 0 else .42), .8, 'chelos', suelta=.04)
                c.golpe('caja', v, f * (.34 if j == 0 else .22 if j == 2 else .13))
        if 'marcha' in acomp:
            c.golpe('caja', u, f * .5)
            for j in (1, 1.5):
                c.golpe('caja', u + j * q, f * .3)
            if fuerte:
                c.golpe('bombo', u, f * .7)
        if 'bossa' in acomp:  # escobilla y aro, muy bajito
            for j in range(4):
                c.golpe('platillo_palo', u + j * q / 2, f * (.20 if j % 2 == 0 else .11))
            if (desde + k) % 4 in (0, 1, 3):
                c.golpe('claves', u + (q if (desde + k) % 4 == 1 else 0), f * .34)
            for m in ac:
                c.toca('vibra', 11, u + q, q * 1.4, m, f * .42)
        if 'acordes' in acomp and not fuerte:
            for m in ac:
                c.pon('violines_pizz' if m >= 64 else 'violas_pizz', u, m + sube, .25, f * .55, capa='pizz')
        if 'metal' in acomp:
            for m in ac[:2]:
                c.pon('trombon_stac', u + q, m - 12 + sube, .12, f * .55, capa='trombones')
            c.pon('trompa_stac', u + q, ac[2] - 12 + sube, .12, f * .55, capa='trompas')
        if 'arpa' in acomp:
            for j, m in enumerate(ac):
                c.toca('arpa', 46, u + j * .03, .8, m + 12 + sube, f * .5)
        if 'manto' in acomp and fuerte:
            for m in ac:
                largo(c, 'violines' if m > 62 else 'violas', u, m + sube, 4 * q, f * .42)
        if 'triangulo' in acomp and not fuerte:
            c.golpe('triangulo', u, f * .3)


def malo(c, t, f=.85, d=.22, plato=.4):
    """golpe de susto"""
    c.acorde(t, (40, 52, 58, 61, 64, 67, 70, 76), d, f, timbal=40, plato=plato)
    bajo(c, t, 40, d, f)


def tachan(c, t, f=.85, d=.5, notas=(43, 55, 62, 67, 71, 74, 79)):
    c.acorde(t, notas, d, f, timbal=43, plato=.5)
    bajo(c, t, notas[0], min(d, .3), f)


def megafonia(c, t, f=.55):
    """las cuatro notas del altavoz de la estación"""
    for k, m in enumerate((79, 74, 71, 74)):
        c.toca('vibra', 11, t + k * .13, .9, m, f)
        c.pon('glock', t + k * .13, m + 12, .8, f * .5)


# ---- A · «This pigeon is doing a hundred and eighty miles an hour!»: fanfarria de aviador, a todo tren desde el primer cuadro
t, z = 0.0, F(E['S02'])
c = Pieza('A la fanfarria', t, z, cola=.35, antes=0)
tachan(c, t, .85, .2)
n, q = cuantos(t, z, .36, 6)
vuela(c, t, q, n, 0, mel=('trompeta', 'violin', 'flauta'), f=.82, acomp=('bajo', 'tubas', 'tren', 'metal'))
c.golpe('plato', F(di('hundred')), .45)
c.lista(1.5)

# ---- B · «And no… it isn't even flapping!»: la fanfarria se queda sin fuelle y suena el hilo musical del vagón
t, u1, z = F(E['S02']), F(E['S02'] + 15), F(E['S03'])
c = Pieza('B el hilo musical', t, z, cola=.4, antes=.04)
for k, m in enumerate((74, 72, 70, 67)):
    c.pon('trompeta_stac', t + .05 + k * .085, m, .07, .5 - .06 * k, capa='trompetas')
    c.pon('trombon_stac', t + .05 + k * .085, m - 12, .07, .5 - .06 * k, capa='trombones')
n, q = cuantos(u1, z, .42, 3)
vuela(c, u1, q, n, 0, mel=('vibra', 'flauta'), f=.62, acomp=('bajo', 'bossa'), sw=.2)
c.lista(-2.0)

# ---- C · «Say you want to win a pigeon race to Shanghai.»: la azotea al sol: martillitos, flauta y arpa
t, z = F(E['S03']), F(E['S04'])
c = Pieza('C la azotea', t, z, cola=.5, antes=.05)
n, q = cuantos(t, z, .40, 6)
vuela(c, t, q, n, 0, mel=('yangqin', 'flauta'), f=.72, acomp=('bajo', 'arpa', 'manto', 'acordes', 'triangulo'))
c.golpe('gong', t, .16)
c.lista(.0)

# ---- D · «The prize? About a hundred and fifty thousand dollars!»: ¿y qué se gana? redoble… y el montón
t, u1, z = F(E['S04']), F(PREMIO), F(E['S05'])
c = Pieza('D el premio', t, z, cola=.5, antes=.05)
for f, m in ((di('the'), 62), (di('prize'), 67)):
    pizz(c, F(f), m, .65)
    madera(c, 'clarinete', F(f), m, .16, .55)
c.tremolo(F(di('about')) - .05, u1 - .02, (57, 62, 66, 69), .2, .8)
c.redoble(F(di('about')), u1 - .02, 38, .1, .8)
tachan(c, u1, .9, .3)
n, q = cuantos(u1, z, .36, 3)
vuela(c, u1, q, n, 0, mel=('trompeta', 'violin', 'glock'), f=.75, acomp=('bajo', 'tubas', 'marcha'))
for k in range(12):
    c.pon('glock', u1 + .1 + k * .07, (91, 93, 95, 98, 100, 103)[k % 6], .4, .45 - .015 * k)
c.lista(1.0)

# ---- E · «The rules are simple: they let the birds go over four hundred miles away…»: toque de salida, y la marcha se aleja
t, u1, z = F(E['S05']), F(E['S05b']), F(E['S06'])
c = Pieza('E las reglas', t, z, cola=.4, antes=.05)
for k, (x, m) in enumerate(((0, 62), (.5, 67), (1, 71), (1.5, 74), (2.5, 71), (3, 74))):
    u = t + .06 + x * (u1 - t - .1) / 4
    c.pon('trompeta_stac' if k < 5 else 'trompeta', u, m, .12 if k < 5 else .34, .68, capa='trompetas')
n, q = cuantos(u1, z, .40, 6)
vuela(c, u1, q, n, 8, mel=('clarinete', 'flautin'), f=.66, acomp=('bajo', 'marcha', 'acordes'))
c.lista(-1.0)

# ---- F · «…and the first one home wins.»: planea, se posa… ¡campana!
t, u1, z = F(E['S06']), F(CAMPANA), F(E['S07'])
c = Pieza('F la primera en casa', t, z, cola=.5, antes=.05)
n = 9
for k, m in enumerate((86, 83, 81, 79, 76, 74, 71, 69, 67)):
    u = t + (u1 - t - .05) * k / n
    madera(c, 'flauta', u, m, (u1 - t) / n * .95, .6)
    c.toca('arpa', 46, u, .8, m - 12, .5)
c.tremolo(t, u1 - .03, (62, 66, 69), .2, .6)
tachan(c, u1, .72, .4)
c.lista(-1.0)

# ---- G · «But what if your pigeons… had two homes?»: de puntillas, con las mismas notas y el bajo en menor; ¡ting!
t, u1, z = F(E['S07']), F(IDEA), F(E['S08'])
c = Pieza('G la idea', t, z, cola=.5, antes=.05)
n, q = cuantos(t, u1 - .1, .40, 3)
vuela(c, t, q, n, 0, mel=('pizz', 'fagot'), f=.62, acomp=('bajo', 'acordes'), armo=MENOR, sw=.2)
c.tremolo(u1 - .5, u1 - .02, (59, 63, 66), .15, .5)
chispas(c, u1, (88, 91, 95, 100), .035, .7)
c.golpe('triangulo', u1, .7)
madera(c, 'clarinete', F(di('homes')), 64, .3, .55)
madera(c, 'fagot', F(di('homes')), 52, .3, .6)
c.lista(-2.0)

# ---- H · «One in Shanghai… and a secret one, right next to the starting line!»: la casa buena; y a hurtadillas hasta el arbusto
t, u1, u2, z = F(E['S08']), F(E['S08b']), F(BARRIDO), F(E['S09'])
c = Pieza('H dos casas', t, z, cola=.4, antes=.05)
n, q = cuantos(t, u1, .42, 2)
vuela(c, t, q, n, 0, mel=('yangqin',), f=.62, acomp=('bajo', 'arpa'))
n, q = cuantos(u1, u2, .42, 2)
vuela(c, u1, q, n, 0, mel=('pizz', 'clarinete'), f=.6, acomp=('bajo',), armo=MENOR, sw=.2)
escala(c, u2, u2 + 11 / FPS, (64, 66, 67, 69, 71, 72, 74, 76, 78, 79, 81), ('violines', 'violas', 'clarinete'), .45, .8)
u3 = u2 + 11 / FPS + .04
n, q = cuantos(u3, z, .44, 2)
vuela(c, u3, q, n, 0, mel=('fagot', 'pizz'), f=.68, acomp=('bajo', 'acordes'), armo=MENOR, sw=.25)
c.lista(-1.5)

# ---- I · «The cages open! Every pigeon heads for Shanghai…»: redoble… y la estampida, a toda orquesta
t, u1, z = F(E['S09']), F(ABRE), F(VUELTA)
c = Pieza('I la estampida', t, z, cola=.10, antes=.05)
c.redoble(t, u1 - .02, 38, .3, .95)
tachan(c, u1, .95, .2)
c.golpe('bombo', u1, .9)
n, q = cuantos(u1, z, .33, 6)
vuela(c, u1, q, n, 0, mel=('trompeta', 'violin', 'flauta', 'flautin'), f=.9, acomp=('bajo', 'tubas', 'tren', 'metal'), hasta=z - .05)
c.lista(2.5)

# ---- J · «…except yours.»: frenazo; cuatro bajan silbando, una detrás de otra
t, z = F(VUELTA), F(E['S09d'])
c = Pieza('J media vuelta', t, z, cola=.4, antes=.02)
c.golpe('plato_corto', t, .4)
for k in range(4):
    for j, m in enumerate((79, 76, 74, 71)):
        u = t + .12 + k * .13 + j * .055
        madera(c, ('flauta', 'clarinete', 'oboe', 'clarinete')[k], u, m - 2 * (k % 2) + (0, 0, 0, -12)[k], .06, .6)
        pizz(c, u, m - 12, .4)
c.lista(-3.0)

# ---- K · «They pop next door for dinner!»: el tema, a vals de acordeón, con la campanilla de la cena
t, u1, z = F(E['S09d']), F(CENA), F(E['S10'])
c = Pieza('K la cena', t, z, cola=.5, antes=.05)
q = (z - t) / 12  # cuatro compases de tres
for b, (bm, ac) in enumerate((ACO['G'], ACO['C'], ACO['D7'], ACO['G'])):
    c.pon('bajos_pizz', t + b * 3 * q, bm, .3, .8, capa='pizzbajo')
    for j in (1, 2):
        acordeon(c, t + (b * 3 + j) * q, ac, q * .5, .42)
        c.golpe('triangulo', t + (b * 3 + j) * q, .22)
for x, d, m in ((0, 1, 74), (1, .5, 76), (1.5, .5, 74), (2, 1, 71), (3, 2, 76), (5, 1, 79), (6, 1, 81), (7, .5, 79), (7.5, .5, 76), (8, 1, 74), (9, 2.6, 79)):
    acordeon(c, t + x * q, (m, m + 12), d * q * .92, .66)
    if d <= 1:
        pizz(c, t + x * q, m, .5)
c.lista(-.5)

# ---- L · «You stuff them into milk cartons…»: empuja, empuja… ¡no cabe!
t, z = F(E['S10']), F(E['S10b'])
c = Pieza('L los cartones', t, z, cola=.3, antes=.05)
n, q = cuantos(t, z, .40, 4)
vuela(c, t, q, n, 0, mel=('pizz', 'xilo', 'fagot'), f=.64, acomp=('bajo', 'acordes'), sw=.2)
for k, f in enumerate(EMBUTE):
    u = F(f)
    for j in range(4):
        c.pon('tuba_stac', u - .16 + j * .04, 43 + 2 * k + j, .05, .5 + .06 * j, capa='tubas')
    c.acorde(u, (43 + 2 * k, 55 + 2 * k, 59 + 2 * k, 62 + 2 * k), .10, .6 + .08 * k, timbal=None, plato=0)
    c.golpe('cencerro', u, .3 + .08 * k)
c.lista(-1.0)

# ---- M · «…and jump on the bullet train!»: carrera, salto y puertas
t, u1, z = F(E['S10b']), F(SALTA), F(E['S11'])
c = Pieza('M el tren', t, z, cola=.3, antes=.05)
escala(c, t, u1, (67, 69, 71, 74, 76, 79), ('violines', 'violas', 'flauta'), .5, .9)
tachan(c, u1, .85, .18)
n, q = cuantos(u1, z, .33, 3)
vuela(c, u1, q, n, 0, mel=('trompeta', 'violin'), f=.8, acomp=('bajo', 'tubas', 'tren', 'metal'))
megafonia(c, F(CIERRA) - .30, .5)
c.lista(1.5)

# ---- N · «The other birds fight the wind.»: el tema en menor, en los metales graves; relámpago
t, u1, z = F(E['S11']), F(RAYO), F(E['S11b'])
c = Pieza('N la tormenta', t, z, cola=.10, antes=.05)
n, q = cuantos(t, z, .40, 4)
vuela(c, t, q, n, 0, mel=('trombon', 'cuerda'), f=.78, acomp=('tubas', 'tren'), armo=MENOR)
for k in range(14):  # ráfagas
    u = t + .1 + k * (z - t - .2) / 14
    m = (76, 78, 79, 81, 83, 81, 79)[k % 7]
    c.pon('violines_spic', u, m + 12, .05, .4 + .02 * k, .8, 'violines', suelta=.04)
c.redoble(t, u1 - .02, 40, .25, .8)
malo(c, u1, .95, .2, .7)
c.lista(1.5)

# ---- O · «Yours? Window seat.»: otra vez el hilo musical; las gafas caen en su sitio
t, z = F(E['S11b']), F(E['S12'])
c = Pieza('O ventanilla', t, z, cola=.4, antes=.04)
n, q = cuantos(t, z, .42, 3)
vuela(c, t, q, n, 0, mel=('vibra', 'flauta'), f=.62, acomp=('bajo', 'bossa'), sw=.2)
c.golpe('triangulo', F(GAFAS), .6)
c.pon('glock', F(GAFAS), 103, .5, .5)
c.lista(-2.0)

# ---- P · «In Shanghai, you open the cartons.»: disimulando; la cuerda aguanta la respiración
t, u1, z = F(E['S12']), F(di('open', 1)), F(CORCHO[0])
c = Pieza('P la mesa', t, z, cola=.12, antes=.05)
n, q = cuantos(t, u1, .42, 2)
vuela(c, t, q, n, 0, mel=('yangqin', 'pizz'), f=.6, acomp=('bajo', 'arpa'))
c.tremolo(u1, z - .02, (59, 62, 66, 69), .2, .85)
c.redoble(u1, z - .02, 38, .1, .8)
c.lista(-1.0)

# ---- Q · «First! Second! Third! And fourth!»: cuatro tapones, cuatro fanfarrias, cada una más arriba
S_ = [((43, 55, 62, 67, 71, 74), 74), ((36, 52, 60, 67, 72, 76), 76), ((38, 54, 62, 69, 74, 78), 78), ((43, 55, 62, 67, 71, 74, 79, 83), 79)]
for k, f in enumerate(CORCHO):
    t = F(f)
    z = F(CORCHO[k + 1]) if k < 3 else F(E['S13'])
    c = Pieza(f'Q{k + 1} tapón', t, z, cola=.12 if k < 3 else .4, antes=.02)
    ac, m = S_[k]
    c.acorde(t, ac, .18 if k < 3 else .5, .8 + .04 * k, timbal=ac[0] if ac[0] > 37 else 43, plato=.35 + .08 * k)
    bajo(c, t, ac[0], .16, .8)
    for j, x in enumerate((.17, .26, .35)):
        if t + x < z - .06:
            c.pon('trompeta_stac', t + x, m, .08, .6, capa='trompetas')
            c.golpe('caja', t + x, .4)
    chispas(c, t + .02, tuple(v + 12 for v in (m, m + 3, m + 7)), .04, .5)
    c.lista(.5 + .4 * k)

# ---- R · «There was just one problem: no pigeon flies that fast.»: alguien se rasca la cabeza; el cronómetro, cada vez más deprisa… y ¡boing!
t, u1, u2, z = F(E['S13']), F(E['S13b']), F(HUMO), F(E['S14'])
c = Pieza('R el cronómetro', t, z, cola=.4, antes=.05)
for f, m in ((di('there'), 71), (di('just'), 69), (di('one', 3), 67)):
    pizz(c, F(f), m, .6)
    madera(c, 'clarinete', F(f), m, .16, .55)
malo(c, F(di('problem')), .5, .14, 0)
u, d = u1 + .02, .17
while u < u2 - .05:
    c.golpe('claves', u, .5)
    pizz(c, u, (76, 71)[int(u / d) % 2], .45)
    u += d
    d = max(.07, d * .93)
c.tremolo(u1, u2 - .02, (64, 70), .15, .6)
c.golpe('cencerro', u2, .55)
c.golpe('plato_corto', u2, .35)
lamento(c, u2 + .10, max(.3, z - u2 - .15), .8, 58, 52)
c.lista(-1.0)

# ---- S · «The other owners did the math…»: el ábaco: tres pasadas, y las tres dan lo mismo
t, z = F(E['S14']), F(E['S14b'])
c = Pieza('S las cuentas', t, z, cola=.4, antes=.05)
for k, f in enumerate(CUENTAS):
    u = F(f)
    fin_ = F(CUENTAS[k + 1]) if k < 2 else z
    for j in range(5):
        v = u + j * .055
        if v < fin_ - .04:
            c.pon('xilo', v, (76, 79, 81, 83, 86)[j] + 2 * k, .06, .5 + .06 * k)
            c.golpe('claves', v, .3)
    c.pon('bajos_pizz', u, (40, 43, 45)[k], .3, .75, capa='pizzbajo')
malo(c, F(CUENTAS[2]) + .30, .85, .2, .35)
c.lista(-1.0)

# ---- T · «…and you never dared to pick up the money.»: el dinero canta; la mano se acerca, se para… y se va
t, u1, u2, z = F(E['S14b']), F(MANO), F(RETIRA), F(E['S15'])
c = Pieza('T la mano', t, z, cola=.4, antes=.05)
n, q = cuantos(t, u1, .46, 2)
vuela(c, t, q, n, 0, mel=('cuerda', 'celesta'), f=.6, acomp=('arpa',))
c.tremolo(u1, u2, (59, 63, 66, 69), .2, .6)
for k in range(8):
    v = u2 + k * .062
    if v < z - .05:
        pizz(c, v, (79, 76, 74, 71, 69, 67, 64, 62)[k], .66 - .03 * k)
        madera(c, 'fagot', v, (67, 64, 62, 59, 57, 55, 52, 50)[k], .06, .55)
c.lista(-1.5)

# ---- U · «The judge called it fraud!»: órgano y metales graves; ¡mazo!
t, u1, z = F(E['S15']), F(MAZO), F(E['S16'])
c = Pieza('U el juicio', t, z, cola=.6, antes=.05)
for k, ms in enumerate(((40, 52, 59, 64, 67), (47, 54, 59, 63, 69))):
    u = t + k * (u1 - t) / 2
    for m in ms:
        c.toca('organo', 19, u, (u1 - t) / 2 * .96, m, .5)
    bajo(c, u, ms[0], (u1 - t) / 2 * .9, .55, corto=False)
malo(c, u1, 1.0, .3, .7)
c.golpe('bombo', u1, .9)
c.golpe('gong', u1 + .02, .3)
c.lista(1.0)

# ---- V · «So if you ever cheat with a train… at least pick one that runs late!»: el tema, muerto de sueño, en un banco del andén
t, u1, z = F(E['S16']), F(E['S16b']), F(PANEL)
c = Pieza('V el andén', t, z, cola=.3, antes=.05)
n, q = cuantos(t, z, .52, 5)
vuela(c, t, q, n, 0, mel=('fagot', 'clarinete'), f=.6, acomp=('bajo', 'acordes'), sw=.35)
c.lista(-2.0)

# ---- W · DELAYED… y pasa el caracol: el tema a paso de caracol; y dos notas que llevan otra vez al primer cuadro
t, u1, z = F(PANEL), F(CARACOL), DUR - .02
c = Pieza('W el caracol', t, z, cola=.05, antes=.03)
megafonia(c, t, .5)
lamento(c, t + .42, max(.3, u1 - t - .45), .7, 55, 50)
n, q = cuantos(u1, z - .26, .40, 3)
vuela(c, u1, q, n, 0, mel=('pizz', 'flautin'), f=.55, acomp=('bajo', 'triangulo'))
for k, m in enumerate((62, 66)):  # re, fa sostenido… y el sol es el primer golpe del vídeo
    u = z - .24 + k * .12
    c.pon('trompeta_stac', u, m + 12, .09, .66 + .1 * k, capa='trompetas')
    c.unisono(u, m + 12, .1, .7 + .1 * k, con=('violines', 'violines2'))
    c.golpe('caja', u, .4 + .15 * k)
c.lista(-.5)

toca()

# ================================================================================================ efectos (grabaciones reales, CC0)
# el gancho: el viento, las alas (que no mueve) y el arrullo de quien va muy a gusto
efecto('trueno_2', 0.0, -13, 0, 3, dura=.8, sale=.4)
efecto('silbido_aire', 0.0, -5, .2, -2, sale=.2)
for k in range(3):
    efecto('silbido_aire2', .55 + k * .62, -12 - k, (-.4, .4)[k % 2], -5 - k, sale=.2)
efecto('arrullo_1', F(di('hour')) - .05, -9, 0, 2)
efecto('silbido_aire2', F(E['S02']) - .02, -4, 0, 1, sale=.2)  # el zoom se abre de golpe
efecto('aire_puertas', F(E['S02']) + .25, -17, 0, 2, dura=.6, sale=.3)
efecto('plop_1', F(di('isnt')) - .02, -11, 0, 1)
efecto('arrullo_3', F(di('flapping')) + .02, -9, .1, 3, dura=.8, sale=.25)
# la azotea y el premio
efecto('arrullo_2', F(E['S03']) + .1, -13, -.5, 0)
efecto('aleteo_1', F(di('pigeon', 1)), -11, .4, 2, dura=.9, sale=.3)
efecto('tela_tira', F(PREMIO) - .22, -9, 0, 2, dura=.3, sale=.1)
efecto('monedas_muchas', F(PREMIO), -7, 0, 0, dura=1.5, sale=.6)
efecto('viva_grupo', F(PREMIO) + .05, -17, 0, 0, dura=1.2, sale=.5)
for k in range(6):
    efecto('papel_pasa', F(PREMIO) + .3 + k * .13, -13 - k, (-.4, .4)[k % 2], k % 4, dura=.14, sale=.05)
# las reglas: silbato, camión y bandada que se aleja
efecto('silbido_largo', F(SILBA), -11, .3, 5, dura=.55, sale=.12)
efecto('compuerta', F(di('let')) - .05, -9, -.2, 2, dura=.6, sale=.2)
efecto('aleteo_2', F(di('birds')), -7, -.2, 0)
efecto('aleteo_3', F(di('go')) - .04, -8, .2, 1)
efecto('aleteo_2', F(di('go')) + .30, -13, .4, -2)
efecto('arrullo_2', F(di('miles', 1)), -16, .6, 0)
efecto('silbido_aire', F(E['S06']) + .02, -12, -.3, 2)
efecto('aleteo_1', F(CAMPANA) - .55, -8, -.1, 3, dura=.55, sale=.12)
efecto('barra_2', F(CAMPANA), -5, .1, 7, dura=.9, sale=.5)
efecto('viva_grupo', F(CAMPANA) + .1, -19, 0, 2, dura=.9, sale=.4)
# la idea
efecto('arrullo_1', F(di('pigeons')) + .02, -13, -.4, 0)
efecto('interruptor_gordo', F(IDEA) - .01, -9, .1, 5, dura=.4, sale=.15)
efecto('campanillas', F(IDEA) + .02, -11, .1, 6, dura=.7, sale=.3)
efecto('risa_malvada', F(fin('homes')) - .06, -14, 0, 4, dura=.55, sale=.2)
efecto('arrullo_3', F(di('shanghai', 1)), -13, .3, 0, dura=.7, sale=.2)
efecto('silbido_aire', F(BARRIDO) - .03, -8, 0, -3, sale=.2)
efecto('hojas_1', F(BARRIDO) + .36, -9, .1, 0, dura=.8, sale=.3)
efecto('grillos', F(di('starting')) - .1, -17, -.4, 0, dura=.9, sale=.3)
# ¡las jaulas!
efecto('trinquete', F(di('cages')) - .06, -14, -.2, 3, dura=.15, sale=.04)  # después de «The», que la voz dice muy flojito
efecto('compuerta', F(ABRE) - .02, -4, 0, 0, dura=.9, sale=.3)
for k in range(5):
    efecto(('aleteo_2', 'aleteo_3', 'aleteo_1')[k % 3], F(ABRE) + .06 + k * .21, -4 - 1.6 * k, (-.5, .4, -.1, .5, 0)[k], (0, 2, -2, 1, 3)[k])
efecto('palmada_1', F(VUELTA) - .02, -12, 0, 4)
for k in range(4):
    efecto('silbido_suave', F(VUELTA) + .12 + k * .13, -11, (-.4, -.1, .2, .5)[k], 5 - 3 * k, dura=.3, sale=.1)
efecto('aleteo_1', F(VUELTA) + .35, -11, .2, 1, dura=.7, sale=.3)
efecto('plop_3', F(di('pop')), -9, -.2, 2)
efecto('campanillas', F(CENA), -8, .3, 8, dura=.9, sale=.5)
efecto('copas', F(CENA) + .15, -15, .4, 2, dura=.6, sale=.3)
efecto('arrullo_1', F(fin('dinner')) - .02, -11, -.3, 3)
# a los cartones
for k, f in enumerate(EMBUTE):
    efecto('tela_tira', F(f) - .12, -9, (-.3, .3, 0)[k], -2 + k, dura=.2, sale=.06)
    efecto(('plop_1', 'plop_3', 'plop_4')[k], F(f), -6, (-.2, .2, 0)[k], k)
    efecto('arrullo_1', F(f) + .05, -11, (-.3, .3, 0)[k], 4 + 2 * k, dura=.32, sale=.08)
# el tren bala
efecto('timbre_escuela', F(E['S10b']) + .02, -17, .4, 3, dura=.5, sale=.15)
pasos(F(E['S10b']) + .05, F(SALTA) - .05, 6.5, -8, -.4, 0, 'zapato', 1)
efecto('silbido_aire2', F(SALTA), -9, 0, 1)
efecto('arrullo_3', F(SALTA) + .06, -11, 0, 5, dura=.4, sale=.1)
efecto('cuerpo_cae2', F(SALTA) + .36, -8, .1, 3)
efecto('aire_puertas', F(CIERRA) - .20, -6, 0, 1, dura=.7, sale=.3)
efecto('golpe_metal', F(CIERRA) + .02, -9, .1, 3, dura=.3, sale=.12)
efecto('tren_llega', F(CIERRA) + .28, -10, .3, 2, dura=max(.4, F(E['S11']) - F(CIERRA) - .3), sale=.2)
# la tormenta y la ventanilla
efecto('silbido_aire', F(E['S11']) + .02, -6, -.4, -5, sale=.3)
efecto('silbido_aire', F(E['S11']) + .55, -7, .4, -7, sale=.3)
efecto('aleteo_3', F(di('birds', 1)) - .05, -9, .2, 0)
efecto('trueno_1', F(RAYO) - .02, 0, 0, 0)
efecto('trueno_2', F(RAYO) + .22, -5, .4, -3, dura=1.0, sale=.5)
efecto('aire_puertas', F(E['S11b']) - .02, -14, 0, 3, dura=.5, sale=.3)
efecto('plop_2', F(GAFAS), -8, 0, 3)
efecto('arrullo_3', F(di('seat')), -8, 0, 4, dura=.8, sale=.25)
# en Shanghái: cuatro tapones (antes, los cartones cerrados se menean con ellas dentro)
efecto('aleteo_2', F(E['S12']) + .12, -15, -.3, -3, dura=.4, sale=.15)
efecto('aleteo_1', F(E['S12']) + .95, -15, .3, -2, dura=.4, sale=.15)
efecto('arrullo_1', F(E['S12']) + .3, -12, -.3, 1)
efecto('esfuerzo_hombre', F(di('open', 1)) - .02, -10, .1, 3)
efecto('tela_tira', F(di('cartons', 1)), -8, .1, -1, dura=.35, sale=.12)
for k, f in enumerate(CORCHO):
    efecto(('plop_4', 'plop_2', 'plop_1', 'plop_3')[k], F(f) - .01, -2, (-.35, -.12, .12, .35)[k], 1 + 2 * k)
    efecto('aleteo_1', F(f) + .05, -8, (-.35, -.12, .12, .35)[k], 3 + k, dura=.45, sale=.15)
    efecto('barra_2', F(f) + .02, -14, .2, 8 + k, dura=.4, sale=.2)
efecto('viva_grupo', F(CORCHO[3]) + .1, -13, 0, 0, dura=1.1, sale=.4)
# el cronómetro que echa humo
efecto('oh_hombre', F(di('problem')) + .02, -10, .3, 0)
efecto('reloj', F(E['S13b']) + .02, -5, 0, 2, dura=F(HUMO) - F(E['S13b']) - .03, sale=.03)
efecto('plop_4', F(HUMO) - .01, -3, 0, -3)
efecto('cuerda_1', F(HUMO) + .02, -7, 0, 6, dura=.5, sale=.2)
efecto('vapor', F(HUMO) + .06, -7, .1, 0)
# las cuentas y la mano
for k, f in enumerate(CUENTAS):
    efecto('palos', F(f) - .01, -7 + k, .1, 4 + 2 * k)
    efecto('lapiz_escribe', F(f) + .03, -8 + k, .1, -2, dura=.32, sale=.08)  # la tiza en la pizarra
efecto('sorpresa_grupo', F(CUENTAS[2]) + .33, -9, 0, 0, dura=.6, sale=.2)
efecto('monedas_pocas', F(di('you', 3)) - .02, -13, .2, 0, dura=.8, sale=.4)
efecto('trago_3', F(MANO), -8, 0, 0)
efecto('silbido_aire2', F(RETIRA) - .02, -9, .2, 3)
pasos(F(RETIRA) + .10, F(E['S15']) - .02, 7.5, -10, .1, .7, 'zapatilla', 2)
# el juicio
efecto('murmullo_salon', F(E['S15']), -13, 0, 0, dura=F(MAZO) - F(E['S15']), sale=.1)
efecto('mazo_1', F(MAZO) - .01, 1, 0, 0)
# el mazo que lleva en la mano da cada 18,75 cuadros: uno flojo antes, el fuerte con «fraud» y otro de remate
if F(MAZO) - .61 > F(E['S15']) + .03: efecto('mazo_3', F(MAZO) - .62, -9, 0, 1, dura=.4, sale=.2)
efecto('mazo_2', F(MAZO) + .63, -6, .1, 1, dura=.5, sale=.3)
efecto('arrullo_1', F(MAZO) + .95, -11, -.3, 4, dura=.4, sale=.12)
# el andén
efecto('suspiro_hombre', F(E['S16']) + .15, -10, -.2, 0)
efecto('arrullo_2', F(di('cheat')) + .1, -13, .3, 0, dura=.7, sale=.2)
for k in range(4):  # las cuatro lamas del panel: cada una empieza 3 cuadros después de la anterior y golpea a los 6
    efecto('maquina_tecla', F(PANEL + 3 * k) + .03, -16, .2, 5 + k % 2, dura=.05, sale=.02)
    efecto('maquina_tecla', F(PANEL + 3 * k + 6) - .01, -7 - k, .2, 1 + k % 3, dura=.08, sale=.03)
efecto('campanillas', F(PANEL) + .02, -14, .2, 2, dura=.7, sale=.4)
efecto('tos', F(PANEL) + .55, -15, .5, 0, dura=.45, sale=.15)
for k in range(5):
    efecto('gota_3', F(CARACOL) + .1 + k * .34, -14, -.4 + .16 * k, -5, dura=.18, sale=.08)
efecto('arrullo_3', F(CARACOL) + .75, -10, .2, 2, dura=.8, sale=.2)

# ---- el sonido de cada sitio, muy bajo
CAMA = {'tren20': ('metro_ambiente', -3), 'azotea20': ('palomar', -6), 'campo20': ('palomar', -9), 'cielo200': ('noche_ciudad', -6), 'cielo201': ('mar', 1), 'anden20': ('metro_ambiente', 0), 'juzgado20': ('murmullo_salon', -4)}
ambiente(CAMA, lambda t: f"{t['lugar']}{t['variante']}" if t['lugar'] == 'cielo20' else t['lugar'])
mezclar(8.0)
