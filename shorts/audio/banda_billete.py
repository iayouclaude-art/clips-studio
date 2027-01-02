# Banda sonora de «The Ten-Euro Bill That Catches Robbers», con instrumentos GRABADOS y sonidos reales (CC0).
#   /opt/voz/venv/bin/python audio/banda_billete.py src/videos/billete out/billete/mezcla.wav
# Todo sale de un tema propio de ladrón de puntillas, en re menor y con las corcheas «andando» (swing): pizzicato, clarinete y fagot, un
# contrabajo que pasea y chasquidos. El chiste: cuando le encienden la luz morada, EL MISMO tema pasa a re mayor con cascabeles: ya no es
# una banda sonora de atraco, es Navidad. Cada vez que entra la policía por culpa del despiste, el toque de sirena vuelve más cansado.
# Los tiempos salen de las palabras de la voz, como las tomas (tiempos.ts).
from banda_notas import *  # noqa: F401,F403

# los mismos golpes que en tiempos.ts
TOCA, TIRA, GRITA = di('this') + 1, di('bill') + 2, di('tell') - 1
PAPA = di('chip') + 1
PASA, SACA = di('hands') + 2, di('special') + 1
PORTAZO, FRENA, CHISPA = di('door') - 5, di('and', 2) + 4, di('see') + 3
CLAC, DESPIERTA, ESCUPE = di('left') + 1, di('orange') - 1, di('sprayed') - 2
MORADA, ESTRELLA, MAPA = di('purple') + 1, di('tree') - 1, di('exactly') - 1
DESPISTE, BUM, BUM2, BUM3 = di('bill', 3) - 1, di('boom') - 1, di('again') + 1, di('again', 1) - 1
CERO, CAMBIO = di('zero') + 2, fin('tried') + 6

RESONANCIA.update(burgerh=0.12, rotterdam=0.10, poli19=0.18, bano19=0.30, codigo19=0.22)
MESA.update(xilo=(-10.0, -0.2, 0.3))

# ================================================================================================ la partitura
# (compás, corchea, cuántas dura, nota). Re menor con la quinta rebajada: huele a gato encerrado
TEMA = [(0, 0, 1, 62), (0, 3, .8, 65), (0, 4, 1.6, 68), (0, 6, .9, 67), (0, 7, .8, 65),
        (1, 0, 1.6, 64), (1, 3, .8, 61), (1, 4, .9, 62), (1, 5, .8, 64), (1, 6, 1.7, 67),
        (2, 0, 1, 65), (2, 3, .8, 69), (2, 4, 1.6, 74), (2, 6, .9, 72), (2, 7, .8, 68),
        (3, 0, 1.6, 68), (3, 3, .8, 71), (3, 4, .9, 69), (3, 5, .8, 67), (3, 6, 1.7, 73),
        (4, 0, 1, 67), (4, 3, .8, 70), (4, 4, 1.6, 73), (4, 6, .9, 72), (4, 7, .8, 70),
        (5, 0, 1.6, 69), (5, 3, .8, 66), (5, 4, .9, 67), (5, 5, .8, 69), (5, 6, 1.7, 72),
        (6, 0, .9, 74), (6, 1, .8, 72), (6, 2, .9, 70), (6, 3, .8, 68), (6, 4, .9, 68), (6, 5, .8, 71), (6, 6, .9, 74), (6, 7, .8, 76),
        (7, 0, .9, 73), (7, 1, .8, 76), (7, 2, .9, 69), (7, 3, .8, 73), (7, 4, 2.6, 74)]
# un acorde por cada media: bajo y tres voces
ACO = {'Dm': (38, (62, 65, 71)), 'A7': (45, (61, 64, 67)), 'Bb7': (46, (62, 65, 68)), 'E7': (40, (62, 68, 71)), 'Gm': (43, (62, 64, 70)), 'D7': (38, (60, 66, 69)),
       'D': (38, (62, 66, 69)), 'G': (43, (62, 67, 71)), 'Em': (40, (64, 67, 71))}
ARMO = ['Dm', 'Dm', 'A7', 'A7', 'Dm', 'Bb7', 'E7', 'A7', 'Gm', 'Gm', 'D7', 'D7', 'Bb7', 'E7', 'A7', 'Dm']
ARMO_N = ['D', 'D', 'A7', 'A7', 'D', 'G', 'Em', 'A7', 'G', 'G', 'D', 'D', 'G', 'Em', 'A7', 'D']  # en mayor: es Navidad
NAVIDAD = {5: 6, 8: 9, 10: 11, 0: 1}  # fa→fa#, lab→la, sib→si, do→do#
SW = .30  # cuánto se retrasa la corchea de abajo (0 = recta)


def cuantos(t0, t1, ideal=.40, menos=2):
    """cuántas negras caben entre dos momentos, y lo que dura cada corchea"""
    n = max(menos, int(round((t1 - t0) / ideal)))
    return n, (t1 - t0) / n / 2


def caco(c, t, q, negras, desde=0, mel=('pizz', 'clarinete'), f=.68, acomp=('bajo', 'chasquido'), sube=0, navidad=False, sw=SW, hasta=None):
    """`negras` negras del tema desde la negra `desde`, en el segundo t y a q segundos por corchea"""
    s, n8, d8 = sube, negras * 2, desde * 2
    pos = lambda x: t + (x + (sw if int(np.floor(x)) % 2 and x == int(x) else 0.0)) * q  # noqa: E731
    for b, x, d, m in TEMA * 3:
        pass
    for vuelta in range(3):
        for b, x, d, m in TEMA:
            p = (b * 8 + x) + vuelta * 64 - d8
            if p < 0 or p >= n8:
                continue
            u, L = pos(p), d * q * .92
            if hasta and u > hasta:
                continue
            if navidad:
                m = m + (NAVIDAD.get(m % 12, m % 12) - m % 12)
            m, w = m + s, f * (1.0 if x % 4 == 0 else .86)
            if 'pizz' in mel:
                pizz(c, u, m, w)
                pizz(c, u, m + 12, w * .55)
            if 'violin' in mel:
                c.pon('violines_spic', u, m + 12, max(.1, min(L, .2)), w, .9, 'violin', suelta=.1)
            if 'cuerda' in mel:
                c.unisono(u, m + 12, L, w, con=('violines', 'violines2', 'violas'))
            for ins, oc, g in (('clarinete', 0, .82), ('flauta', 12, .72), ('flautin', 24 if m < 72 else 12, .66), ('oboe', 0, .7), ('fagot', -12, .9)):
                if ins in mel:
                    madera(c, ins, u, m + oc, L if ins != 'flautin' else min(.2, L), w * g)
            if 'trompeta' in mel:
                c.pon('trompeta_stac' if L < .3 else 'trompeta', u, m if m < 82 else m - 12, L, w * .72, capa='trompetas', suelta=.1)
            if 'trombon' in mel:
                c.pon('trombon_stac' if L < .3 else 'trombon', u, m - 12, L, w * .72, capa='trombones', suelta=.1)
            if 'tuba' in mel:
                c.pon('tuba_stac', u, m - 24 if m > 62 else m - 12, min(L, .3), w * .85, capa='tubas')
            if 'xilo' in mel:
                c.pon('xilo', u, m + 12 if m < 74 else m, .1, w * .6)
            if 'glock' in mel:
                c.pon('glock', u, m + 24 if m < 72 else m + 12, .5, w * .55)
            if 'celesta' in mel:
                c.toca('celesta', 8, u, max(.3, L * 1.6), m + 12, w * .75)
            if 'acordeon' in mel:
                acordeon(c, u, (m, m + 12), L, w * .85)
    A = ARMO_N if navidad else ARMO
    for k in range(negras):  # el contrabajo pasea: tónica, y de camino a la siguiente
        i = (desde + k) // 2
        bm, ac = ACO[A[i % 16]]
        sig = ACO[A[((desde + k + 1) // 2) % 16]][0]
        u = t + k * 2 * q
        if hasta and u > hasta:
            break
        nota_ = bm if (desde + k) % 2 == 0 else (sig - 1 if sig > bm else sig + 1 if sig < bm else bm + 7 if bm < 41 else bm - 5)
        w = f * (.95 if k % 2 == 0 else .8)
        if 'bajo' in acomp:
            c.pon('bajos_pizz', u, nota_ + s, .3, w, capa='pizzbajo')
            pizz(c, u, nota_ + 12 + s, w * .5)
        if 'tubas' in acomp:
            c.pon('tuba_stac', u, nota_ + s if nota_ + s >= 34 else nota_ + 12 + s, .2, w * .8, capa='tubas')
        if 'chasquido' in acomp and (desde + k) % 2 == 1:
            c.golpe('claves', u, f * .42)
        if 'palmas' in acomp and (desde + k) % 2 == 1:
            c.toca('palmas', 0, u, .3, 39, f * .7, bateria=True)
        if 'plato' in acomp:  # el plato que «anda»: ding, din-gi
            c.golpe('platillo_palo', u, f * .34)
            if (desde + k) % 2 == 1:
                c.golpe('platillo_palo', u + (1 + sw) * q, f * .24)
        if 'caja' in acomp:
            c.golpe('caja', u + (1 + sw) * q, f * .26)
            if (desde + k) % 2 == 1:
                c.golpe('caja', u, f * .55)
        if 'bombo' in acomp and (desde + k) % 2 == 0:
            c.golpe('bombo', u, f * .72)
        if 'cascabel' in acomp:
            c.golpe('cascabeles', u, f * .8)
            c.golpe('cascabeles', u + q, f * .5)
        if 'acordes' in acomp and (desde + k) % 2 == 1:
            for m in ac:
                c.pon('violines_pizz' if m >= 64 else 'violas_pizz', u, m + s, .25, f * .6, capa='pizz')
            acordeon(c, u, [m + s for m in ac], q * .8, f * .5)
        if 'metal' in acomp and (desde + k) % 2 == 1:
            for m in ac[:2]:
                c.pon('trombon_stac', u, m - 12 + s, .14, f * .62, capa='trombones')
            c.pon('trompa_stac', u, ac[2] - 12 + s, .14, f * .62, capa='trompas')
        if 'arpa' in acomp:
            for j, m in enumerate(ac):
                c.toca('arpa', 46, u + j * .02, .7, m + 12 + s, f * .55)


def chivato(c, t, f=.6, paso=.085, sube=0):
    """el billete: cuatro notas de silbidito que no se calla una"""
    for k, m in enumerate((81, 85, 86, 80)):
        u = t + k * paso + (.02 if k == 3 else 0)
        madera(c, 'flautin', u, m + 12 + sube if m + sube < 90 else m + sube, .07, f * .85)
        c.pon('glock', u, m + 12 + sube, .5, f * .7)
        pizz(c, u, m + sube, f * .6)


def sirena(c, t, veces, d=.15, f=.75, sube=0, quien=('trompeta', 'clarinete')):
    """la policía: la-re, la-re"""
    for k in range(veces):
        for j, m in enumerate((69, 74)):
            u = t + (2 * k + j) * d
            if 'trompeta' in quien:
                c.pon('trompeta_stac' if d < .22 else 'trompeta', u, m + sube, d * .92, f * .74, capa='trompetas', suelta=.06)
            if 'clarinete' in quien:
                madera(c, 'clarinete', u, m + 12 + sube, d * .92, f * .55)
            if 'trombon' in quien:
                c.pon('trombon_stac' if d < .22 else 'trombon', u, m - 12 + sube, d * .92, f * .74, capa='trombones', suelta=.08)
            if 'fagot' in quien:
                madera(c, 'fagot', u, m - 12 + sube, min(.28, d * .9), f * .7)


def malo(c, t, f=.85, d=.22, plato=.4):
    """acorde de susto"""
    c.acorde(t, (38, 50, 56, 59, 62, 65, 68, 74), d, f, timbal=38, plato=plato)
    bajo(c, t, 38, d, f)


# ---- A · «Steal this ten-euro bill, and it will tell on you!»: el tema, lanzado; al chivarse, golpe de orquesta y alarma
t, u1, z = 0.0, F(GRITA), F(E['S02'])
c = Pieza('A el gancho', t, z, cola=.5, antes=0)
c.acorde(t, (38, 50, 57, 62, 65, 69, 74), .16, .8, timbal=38, plato=.5)
n, q = cuantos(t, u1, .37, 4)
caco(c, t, q, n, 0, mel=('pizz', 'xilo'), f=.70, acomp=('bajo', 'chasquido', 'plato', 'caja'), hasta=u1 - .05)  # sin maderas ni acordes: tapaban «ten-euro»
for k, m in enumerate((62, 64, 65, 67, 68, 69, 71, 73)):  # la mano tira… ¡y sale!
    c.pon('violines_spic', F(TIRA) + k * .028, m + 12, .05, .5 + .05 * k, .9, 'violines', suelta=.05)
malo(c, u1, .9, .2, .6)
k, u = 0, u1 + .2
while u < z - .06:
    m = (86, 85)[k % 2]
    c.pon('violines_spic', u, m, .05, .7, .9, 'violines', suelta=.04)
    madera(c, 'flautin', u, m, .05, .6)
    c.pon('xilo', u, m - 12, .06, .45)
    u += .075
    k += 1
c.lista(-1.2)  # el gancho se tiene que entender entero: «ten-euro bill» se confundía con «year-old bill»

# ---- B · «And no, there's no chip inside.»: al trasluz. Arpa, celesta y un temblor; y la patata cae con su «plin, plon»
t, u1, z = F(E['S02']), F(PAPA), F(E['S03'])
c = Pieza('B al trasluz', t, z, cola=.5, antes=.05)
c.tremolo(t, u1, (57, 62, 65, 68), .2, .5)
for k, m in enumerate((62, 65, 68, 71, 74, 77, 80, 83)):
    c.toca('arpa', 46, t + .05 + k * (u1 - t - .15) / 8, .9, m, .5)
    if k % 2:
        c.toca('celesta', 8, t + .05 + k * (u1 - t - .15) / 8, .7, m + 12, .45)
for f, m in ((PAPA + 7, 74), (PAPA + 15, 69), (PAPA + 21, 62)):
    pizz(c, F(f), m, .7)
    pizz(c, F(f), m - 12, .6)
    c.pon('xilo', F(f), m + 12, .1, .5)
c.lista(-2.0)

# ---- C · «Say you rob this burger place in Rotterdam.»: la ciudad de noche; el tema con la banda, de puntillas
t, z = F(E['S03']), F(E['S04a'])
c = Pieza('C Róterdam', t, z, cola=.6, antes=.05)
n, q = cuantos(t, z, .40, 6)
caco(c, t, q, n, 0, mel=('pizz', 'clarinete', 'oboe'), f=.72, acomp=('bajo', 'chasquido', 'plato', 'acordes', 'arpa'))
c.golpe('platillo_palo', t, .5)
c.lista(.0)

# ---- D · «The cashier hands you the cash… plus one very special bill.»: dinero, dinero… y el soniquete del billete
t, u1, z = F(E['S04a']), F(E['S04b']), F(E['S05a'])
c = Pieza('D el botín', t, z, cola=.5, antes=.05)
n, q = cuantos(t, u1, .40, 4)
caco(c, t, q, n, 8, mel=('fagot', 'clarinete', 'pizz'), f=.68, acomp=('bajo', 'chasquido', 'caja'))
for k in range(7):
    c.pon('glock', F(PASA) + .1 + k * .087, 86 + (0, 3, 5, 7, 8, 12, 14)[k], .4, .4)
c.tremolo(u1, F(SACA), (62, 65, 71), .15, .45)
for f, m in ((di('plus'), 50), (di('one'), 53), (di('very'), 56)):
    pizz(c, F(f), m, .66)
    pizz(c, F(f), m - 12, .6)
    madera(c, 'fagot', F(f), m, .16, .6)
chivato(c, F(SACA) + .05, .7)
c.lista(-1.0)

# ---- E · «You run out the door, laughing…»: a la carrera; frena, y no pasa nada: grillos
t, u1, z = F(E['S05a']), F(PORTAZO), F(FRENA)
c = Pieza('E la huida', t, z, cola=.25, antes=.05)
n, q = cuantos(t, z, .30, 6)
caco(c, t, q, n, 16, mel=('violin', 'xilo', 'clarinete'), f=.8, acomp=('bajo', 'tubas', 'caja', 'bombo', 'acordes'), sw=.12)
c.golpe('plato', u1, .55)
c.golpe('bombo', u1, .8)
for m in (62, 65, 69, 74):
    c.pon('trompeta_stac' if m > 64 else 'trombon_stac', u1, m, .16, .7, capa='trompetas' if m > 64 else 'trombones')
c.redoble(t, u1 - .03, 38, .15, .7)
c.lista(1.5)

t, z = F(FRENA) + .28, F(E['S06'])
c = Pieza('E2 no pasa nada', t, z, cola=.4, antes=.02)
for k, m in enumerate((50, 57)):  # dos notas que preguntan
    pizz(c, F(di('nothing')) + k * .30, m, .5)
madera(c, 'fagot', F(fin('happens')) - .02, 50, .14, .55)
pizz(c, F(fin('happens')) - .02, 38, .55)
c.lista(-8.0)

# ---- F · «Nothing you can see!»: sacando pecho… y un brillo que dura un suspiro
t, z = F(E['S06']), F(E['S07a'])
c = Pieza('F nada que se vea', t, z, cola=.5, antes=.05)
for f, m in ((di('nothing', 1), 62), (di('you', 4), 66), (di('can'), 69)):  # medio toque de victoria
    c.pon('trompeta_stac', F(f), m, .16, .62, capa='trompetas')
    c.pon('trombon_stac', F(f), m - 12, .16, .56, capa='trombones')
    c.golpe('caja', F(f), .4)
for k, m in enumerate((74, 80, 83, 86, 92, 95, 98)):
    c.pon('glock', F(CHISPA) + k * .03, m if m >= 79 else m + 12, .7, .5)
    c.toca('celesta', 8, F(CHISPA) + k * .03, .8, m, .55)
c.tremolo(F(CHISPA), z + .05, (68, 71, 74), .3, .15)
c.lista(-2.0)

# ---- G · «But when that bill left its clip, it woke up an orange box over the door…»: la mecha: una nota que tiembla, ¡clac!, y la
#      carrerilla sube por el cable hasta la caja, que se despierta con el tema en los bajos
t, u1, u2, z = F(E['S07a']), F(CLAC), F(DESPIERTA), F(E['S07c'])
c = Pieza('G la caja', t, z, cola=.5, antes=.05)
c.tremolo(t, u1, (62, 68), .2, .6)
for k in range(int((u1 - t) / .26)):
    c.golpe('claves', t + .1 + k * .26, .25 + .04 * k)
c.golpe('claves', u1, .8)
pizz(c, u1, 74, .8)
cro = list(range(50, 75))
for k, m in enumerate(cro):
    u = u1 + .05 + (u2 - u1 - .08) * k / len(cro)
    c.pon('xilo', u, m + 12, .06, .35 + .3 * k / len(cro))
    c.pon('violines_spic' if m > 55 else 'violas_spic', u, m, .05, .4 + .35 * k / len(cro), .9, 'violines' if m > 55 else 'violas', suelta=.04)
    if k % 2 == 0:
        madera(c, 'clarinete', u, m, .05, .5)
malo(c, u2, .85, .3, .45)
n, q = cuantos(u2 + .42, z, .44, 2)
caco(c, u2 + .42, q, n, 0, mel=('fagot', 'tuba', 'trombon'), f=.7, acomp=('bajo',))
c.redoble(z - .5, z - .02, 38, .1, .55)
c.lista(.0)

# ---- H · «…and it sprayed you on your way out!»: a cámara lenta: el tema a la mitad, en chelo y coro, y una lluvia de celesta
t, u1, z = F(E['S07c']), F(ESCUPE), F(E['S08a'])
c = Pieza('H a cámara lenta', t, z, cola=.7, antes=.05)
q = (z - t) / 8
for x, d, m in ((0, 1.9, 50), (3, .9, 53), (4, 1.9, 56), (6, 1, 55), (7, .9, 53)):
    c.unisono(t + x * q, m + 24, d * q, .62, con=('violas', 'chelos'))
    largo(c, 'violines', t + x * q, m + 24, d * q, .45)
for m in (38, 45, 53, 59):
    largo(c, 'bajos' if m < 41 else 'chelos' if m < 52 else 'violas', t, m, z - t, .45)
for m in (62, 65, 71):
    c.toca('coro', 52, t, z - t, m, .4)
for k in range(26):
    u = u1 + .05 + k * .052
    if u > z - .02:
        break
    m = 98 - (0, 3, 6, 9)[k % 4] - 12 * ((k // 4) % 3)
    c.toca('arpa', 46, u, .9, m - 12, .55)  # (con celesta sola sonaba un poco a videojuego)
    if k % 3 == 0:
        c.toca('celesta', 8, u, .7, m, .4)
c.lista(-.5)

# ---- I · «You can't see it. You can't smell it. And it won't wash off!»: tres pruebas: pregunta el clarinete y contesta el fagot; la
#      tercera, frotando con toda la orquesta… y nada
for ini, a, b, m0 in (('S08a', E['S08a'], E['S08b'], 62), ('S08b', E['S08b'], E['S08c'], 65)):
    t, z = F(a), F(b)
    c = Pieza('I ' + ini, t, z, cola=.4, antes=.05)
    q = (z - t) / 8
    for x, m in ((0, m0), (1, m0 + 3), (2, m0 + 6)):
        pizz(c, t + x * q, m, .62)
        madera(c, 'clarinete', t + x * q, m, q * .8, .6)
    for x, m in ((4, m0 - 1), (5, m0 - 5), (6, m0 - 12)):
        madera(c, 'fagot', t + x * q, m - 12 if m > 58 else m, .13, .66)
        pizz(c, t + x * q, m - 12, .55)
    c.pon('bajos_pizz', t, m0 - 24, .3, .7, capa='pizzbajo')
    c.golpe('claves', t + 3 * q, .4)
    c.lista(-3.0)
t, u1, z = F(E['S08c']), F(di('off')), F(E['S09a'])
c = Pieza('I tercera', t, z, cola=.4, antes=.05)
n = int(round((u1 - t) / .118))
for k in range(n):  # frota que te frota
    u, w = t + (u1 - t) * k / n, .5 + .35 * k / n
    m = (62, 65, 68, 65)[k % 4] + k // 4
    for sec, oc in (('violines', 12), ('violas', 0)):
        c.pon(sec + '_spic', u, m + oc, .06, w, .9, sec, suelta=.05)
    if k % 2 == 0:
        c.golpe('caja', u, w * .5)
        c.pon('bajos_pizz', u, 38 + k // 4, .2, w, capa='pizzbajo')
c.acorde(u1, (43, 55, 61, 64, 70), .16, .75, timbal=None, plato=.25)
lamento(c, u1 + .22, max(.3, z - u1 - .30), .8, 57, 53)
c.lista(-3.0)

# ---- J · «Then the police turn on a purple light…»: comisaría: caja y chelos; clic, y todo se queda flotando
t, u1, z = F(E['S09a']), F(MORADA), F(E['S09b'])
c = Pieza('J la luz morada', t, z, cola=.5, antes=.05)
n, q = cuantos(t, u1, .40, 3)
for k in range(n):
    u = t + k * 2 * q
    for sec, m in (('chelos', 50), ('violas', 57)):
        c.pon(sec + '_spic', u, m - (k % 2), .1, .62, .9, sec, suelta=.07)
        c.pon(sec + '_spic', u + (1 + SW) * q, m - (k % 2), .08, .45, .9, sec, suelta=.06)
    c.pon('bajos_pizz', u, 38 - (k % 2), .3, .7, capa='pizzbajo')
    c.golpe('caja', u, .42)
sirena(c, F(di('police')), 2, .13, .55, quien=('clarinete',))
c.redoble(u1 - .6, u1 - .02, 38, .08, .5)
c.golpe('gong', u1, .32)
c.tremolo(u1, z + .05, (68, 74, 80), .45, .3)
for k, m in enumerate((80, 86, 92, 98)):
    c.toca('celesta', 8, u1 + .04 + k * .07, 1.0, m, .5)
c.lista(-2.0)

# ---- K · «…and you glow like a Christmas tree!»: el tema del ladrón, en mayor y con cascabeles
t, u1, z = F(E['S09b']), F(ESTRELLA), F(E['S10a'])
c = Pieza('K es Navidad', t, z, cola=.8, antes=.05)
n, q = cuantos(t, z, .36, 6)
caco(c, t, q, n, 0, mel=('violin', 'flauta', 'glock', 'celesta'), f=.8, acomp=('bajo', 'cascabel', 'acordes', 'arpa', 'caja'), navidad=True, sw=.0)
c.golpe('plato', t, .4)
chispas(c, u1 + .02, (86, 90, 93, 98), .045, .65)
c.lista(1.0)

# ---- L · «Every shop even gets its own secret code, so the glow says exactly where you've been.»: el código: caja de música que cuenta;
#      y el dedo en el mapa
t, u1, z = F(E['S10a']), F(MAPA), F(E['S11'])
c = Pieza('L el código', t, z, cola=.5, antes=.05)
paso = .145
for k in range(int((u1 - t) / paso)):
    u, m = t + k * paso, (74, 81, 77, 83, 74, 80, 77, 86)[k % 8]
    c.toca('celesta', 8, u, .4, m, .55)
    pizz(c, u, m - 12, .5)
    if k % 8 == 0:
        c.pon('bajos_pizz', u, (38, 41, 44, 43)[(k // 8) % 4], .4, .75, capa='pizzbajo')
        largo(c, 'chelos', u, (50, 53, 56, 55)[(k // 8) % 4], paso * 7.6, .4)
    if k % 4 == 2:
        c.golpe('triangulo', u, .3)
c.redoble(u1 - .45, u1 - .02, 38, .08, .6)
malo(c, u1, .82, .24, .35)
chivato(c, u1 + .28, .62)
n, q = cuantos(u1 + .75, z, .42, 1)
for k in range(n):
    madera(c, 'fagot', u1 + .75 + k * 2 * q, (50, 49, 48, 47)[k % 4], .14, .6)
    pizz(c, u1 + .75 + k * 2 * q, (38, 37, 36, 35)[k % 4], .6)
c.lista(-1.0)

# ---- M · «There was just one problem: the workers kept forgetting.»: a la siesta: el tema bostezando en la tuba y el clarinete
t, u1, z = F(E['S11']), F(di('the', 6)), F(E['S12a'])
c = Pieza('M los despistes', t, z, cola=.4, antes=.05)
for f, m in ((di('there'), 62), (di('just'), 65), (di('one', 1), 68)):
    pizz(c, F(f), m, .6)
    madera(c, 'clarinete', F(f), m, .16, .55)
c.golpe('claves', F(di('problem')), .5)
malo(c, F(di('problem')), .5, .14, 0)
n, q = cuantos(u1, z, .50, 3)
caco(c, u1, q, n, 0, mel=('tuba', 'clarinete'), f=.62, acomp=('bajo', 'acordes'), sw=.42)
c.lista(-2.0)

# ---- N · «They'd grab that bill to make change…»: tan tranquila; el billete protesta por lo bajo
t, u1, z = F(E['S12a']), F(DESPISTE), F(BUM)
c = Pieza('N el cambio', t, z, cola=.12, antes=.05)
n, q = cuantos(t, F(E['S12b']), .42, 4)
caco(c, t, q, n, 8, mel=('clarinete', 'pizz'), f=.6, acomp=('bajo', 'chasquido'), hasta=F(E['S12b']) - .1)
chivato(c, u1 + .05, .6)
chivato(c, u1 + .62, .5, sube=1)
c.tremolo(F(fin('change')) - .1, z - .02, (62, 65, 68, 71), .2, .7)
c.lista(-2.0)

# ---- O · «…and boom! Police at the door. Again. And again!»: portazo y sirena; la segunda, igual; la tercera, ya sin ganas
t, u1, u2, z = F(BUM), F(BUM2), F(BUM3), F(E['S14a'])
c = Pieza('O la policía', t, u1, cola=.10, antes=.05)
malo(c, t, .95, .24, .75)
c.golpe('bombo', t + .02, .9)
n, q = cuantos(t + .3, u1, .30, 3)
sirena(c, t + .3, int((u1 - t - .3) / .30), .15, .8, quien=('trompeta', 'clarinete', 'trombon'))
caco(c, t + .3, q, n, 16, mel=('violin',), f=.7, acomp=('bajo', 'tubas', 'caja', 'bombo'), sw=.1, hasta=u1 - .04)
c.lista(2.5)
c = Pieza('O2 otra vez', u1, u2, cola=.12, antes=.03)
malo(c, u1, .85, .16, .5)
sirena(c, u1 + .17, 1, .13, .7, quien=('trompeta', 'trombon'))
c.lista(1.0)
c = Pieza('O3 y otra', u2, z, cola=.4, antes=.03)
c.golpe('bombo', u2, .5)
c.golpe('plato_corto', u2, .25)
sirena(c, u2 + .04, 1, .24, .6, sube=-2, quien=('fagot', 'trombon'))
sirena(c, u2 + .54, 1, .20, .45, sube=-4, quien=('fagot',))
c.lista(-2.0)

# ---- P · «So how many robbers did it catch? Zero!»: redoble y toque de fiesta… y el gorro se cae
t, u1, z = F(E['S14a']), F(CERO), F(E['S15a'])
c = Pieza('P el marcador', t, z, cola=.4, antes=.05)
c.redoble(t, u1 - .04, 45, .12, .85)
n, q = cuantos(t, u1 - .12, .36, 4)
for k, (x, m) in enumerate(((0, 62), (1.5, 66), (2, 69), (3, 74), (4, 69), (5, 74), (6, 78), (7, 81))):
    u = t + x * (u1 - .12 - t) / 8
    c.pon('trompeta_stac', u, m, .14, .58 + .03 * k, capa='trompetas')
    c.pon('trompa_stac', u, m - 12, .14, .55 + .03 * k, capa='trompas')
    c.golpe('caja', u, .35 + .05 * k)
for k, m in enumerate((74, 73, 72, 71)):  # el matasuegras que se desinfla
    c.pon('trompeta_stac', u1 + k * .055, m, .05, .5, capa='trompetas')
bajo(c, u1, 38, .2, .8)
c.golpe('bombo', u1, .75)
c.golpe('cencerro', u1 + .01, .4)
lamento(c, u1 + .20, max(.24, z - u1 - .26), .72, 55, 50)
c.lista(.0)

# ---- Q · «Because the sign on the door says: You steal, you're marked.»: de puntillas otra vez; y los dos golpes del cartel
t, u1, u2, z = F(E['S15a']), F(di('you', 9)), F(di('youre')), F(E['S16a'])
c = Pieza('Q el cartel', t, z, cola=.4, antes=.05)
n, q = cuantos(t, u1 - .12, .42, 4)
caco(c, t, q, n, 0, mel=('pizz', 'fagot'), f=.62, acomp=('bajo', 'chasquido'))
c.tremolo(u1 - .12, F(fin('marked')), (86, 92), .15, .4)  # arriba, para no tapar «you're marked»
for f, ac, w in ((di('you', 9), (38, 50, 57), .42), (di('steal', 1), (38, 50, 58), .5), (di('youre'), (37, 49, 56), .55), (di('marked') + 3, (38, 50, 57, 62, 65, 69, 74), .92)):
    c.acorde(F(f), ac, .16, w, timbal=38 if w > .7 else None, plato=.35 if w > .9 else 0)
    bajo(c, F(f), ac[0], .16, w)
c.lista(-.5)

# ---- R · «And in two years… nobody even tried.»: se marcha silbando el tema, como si nada
t, u1, z = F(E['S16a']), F(di('nobody')), F(CAMBIO)
c = Pieza('R silbando', t, z, cola=.12, antes=.05)
n, q = cuantos(t + .28, z, .40, 4)
caco(c, t + .28, q, n, 0, mel=('flautin', 'flauta', 'pizz'), f=.62, acomp=('bajo', 'chasquido', 'acordes'), hasta=z - .08)
c.lista(-1.5)

# ---- S · el cambio es ESE billete: soniquete, susto, los ojos de la caja… y dos notas que llevan otra vez al primer cuadro
t, u1, z = F(CAMBIO), F(CAMBIO + 13), DUR - .02
c = Pieza('S el cambio, otra vez', t, z, cola=.05, antes=.03)
chivato(c, t + .04, .7)
malo(c, u1, .9, .2, .5)
c.tremolo(u1 + .22, z - .30, (56, 62, 68), .3, .55)
for k, m in enumerate((50, 53, 56)):  # la caja se despierta
    madera(c, 'fagot', u1 + .30 + k * .16, m, .12, .72)
    c.pon('tuba_stac', u1 + .30 + k * .16, m - 12, .12, .66, capa='tubas')
for k, m in enumerate((69, 73)):  # la, do sostenido… y el re es el primer golpe del vídeo
    u = z - .24 + k * .12
    c.unisono(u, m + 12, .1, .72 + .08 * k, con=('violines', 'violines2'))
    madera(c, 'clarinete', u, m, .09, .62)
    pizz(c, u, m - 12, .66)
    c.golpe('caja', u, .35 + .12 * k)
c.lista(.5)

toca()

# ================================================================================================ efectos (grabaciones reales, CC0)
# el gancho: la mano, el papel que se estira, ¡plop!, y la alarma
efecto('papel_abre', F(TOCA), -18, -.3, 2, dura=.3, sale=.12)
efecto('cuerda_1', F(TOCA + 5), -20, -.3, 3, dura=.5, sale=.2)
efecto('plop_2', F(TIRA) - .01, -4, -.2, 2)
efecto('clic_2', F(TIRA), -8, -.3)
efecto('silbido_suave', F(TIRA) + .02, -13, -.1, 4)
efecto('risa_hombre', F(TIRA) + .12, -14, .3, 1, dura=.6, sale=.25)
for k in range(5):
    efecto('bip', F(GRITA) + .03 + k * .16, -13, -.2, 3 if k % 2 else 0, dura=.11, sale=.03)
efecto('sorpresa_hombre', F(GRITA) + .10, -12, .3, 0)
efecto('sorbe_mocos', F(E['S02']) - .2, -17, .3, 0, dura=.2, sale=.08)
# al trasluz: lo sacude y cae la patata
for k in range(6):
    efecto('papel_pasa', F(E['S02']) + .16 + k * .145, -10 - .6 * k, (-.2, .2)[k % 2], 1 + k % 3, dura=.16, sale=.06)
efecto('silbido_suave', F(PAPA), -13, 0, 2, dura=.25, sale=.1)
efecto('plop_1', F(PAPA + 7), -7, 0, 3)
efecto('plop_3', F(PAPA + 15), -10, 0, 5)
efecto('trago_2', F(PAPA + 20), -9, 0, 2, dura=.4, sale=.15)
# la ciudad
efecto('silbido_largo', F(E['S03']) - .1, -15, 0, -3, dura=.9, sale=.35)
pasos(F(E['S03']) + .7, F(E['S04a']) - .1, 3.2, -14, -.3, .4, 'zapatilla', 2)
efecto('bocina_coche', F(di('rotterdam')) + .05, -22, .7, -2, dura=.5, sale=.2)
# la caja: billetes al saco
efecto('maquina_sumar', F(E['S04a']) + .05, -13, .3, 0, dura=.5, sale=.15)
efecto('suspiro_hombre', F(E['S04a']) + .12, -14, .1, 7, dura=.4, sale=.15)
for k in range(9):
    efecto('papel_pasa', F(PASA) + k * .087, -11 + R.normal(0, .8), (.2, -.1)[k % 2], k % 4, dura=.12, sale=.05)
efecto('campanillas', F(di('cash')), -14, .3, 5, dura=.6, sale=.3)
efecto('clic_1', F(SACA), -5, -.1, -2)
efecto('bip', F(SACA) + .12, -9, -.2, -4, dura=.14, sale=.04)
efecto('campanillas', F(di('bill', 1)), -14, .1, 9, dura=.5, sale=.25)
# corre, corre… y se para
efecto('correr_zapatillas', F(E['S05a']) + .02, -11, 0, 0, dura=F(PORTAZO) - F(E['S05a']) - .1, sale=.08)
efecto('portazo', F(PORTAZO) - .01, -3, .2, 0)
efecto('campanillas', F(PORTAZO) + .04, -13, .3, 3, dura=.8, sale=.4)
efecto('correr_zapatillas2', F(PORTAZO) + .1, -9, 0, 0, dura=F(FRENA) - F(PORTAZO) - .12, sale=.06)
efecto('risa_hombre', F(di('laughing')) - .05, -9, .1, 1, dura=1.0, sale=.3)
efecto('papel_abre', F(FRENA) - .02, -8, .1, -6, dura=.25, sale=.1)  # frenazo de zapatilla
efecto('grillos', F(FRENA) + .25, -13, -.4, 0, dura=F(E['S06']) - F(FRENA) - .2, sale=.2)
efecto('oh_hombre', F(fin('happens')) + .02, -12, .1, 4, dura=.35, sale=.12)
efecto('risa_hombre', F(di('can')), -14, .1, 2, dura=.5, sale=.2)
efecto('silbido_aire2', F(CHISPA) - .04, -11, 0, 5)
efecto('campanillas', F(CHISPA), -12, 0, 8, dura=.6, sale=.3)
# la pinza, la mecha y la caja
efecto('papel_pasa', F(CLAC) - .1, -9, 0, 0, dura=.2, sale=.08)
efecto('candado', F(CLAC), -4, 0, 3, dura=.4, sale=.15)
efecto('mecha', F(CLAC) + .03, -8, -.4, 2, dura=F(DESPIERTA) - F(CLAC) - .02, sale=.08)
efecto('bip', F(DESPIERTA) - .01, -7, 0, -7, dura=.2, sale=.06)
efecto('plop_4', F(DESPIERTA) + .02, -6, 0, -2)
efecto('risa_malvada', F(di('door', 1)) - .02, -11, 0, 7, dura=.75, sale=.3)
# a cámara lenta: todo más grave
efecto('bote_spray', F(ESCUPE) - .02, -11, .1, -5, dura=1.0, sale=.4)
efecto('spray', F(ESCUPE) + .55, -11, -.1, -7, dura=.9, sale=.4)
efecto('risa_hombre', F(E['S07c']) + .1, -10, -.2, -7, dura=1.3, sale=.4)
efecto('gota_2', F(di('way')), -11, .1, -3)
efecto('gota_1', F(di('out', 1)), -11, -.2, -1)
# ni se ve, ni huele, ni se quita
efecto('gota_3', F(E['S08a']) + .04, -15, .5, 0)
efecto('cristal', F(di('see', 1)) - .03, -14, -.2, 6, dura=.3, sale=.15)
for k in range(3):
    efecto('sorbe_mocos', F(di('cant', 1)) + k * .15, -8 - k, -.1, 3 + k, dura=.13, sale=.04)
efecto('oh_hombre', F(fin('it', 5)) - .1, -13, 0, 5, dura=.3, sale=.12)
u, k = F(E['S08c']) + .04, 0
while u < F(di('off')):
    efecto(f'cepillo_{1 + k % 3}', u, (-22 if u < F(di('wash')) else -11) + R.normal(0, .8), (-.2, .2)[k % 2], 1, dura=.17, sale=.05)
    u += .2
    k += 1
efecto('burbujas', F(di('off')) + .1, -13, .3, 3, dura=.8, sale=.3)
efecto('agua_1', F(di('wash')) + .05, -13, -.3, 0, dura=.7, sale=.3)
efecto('llora_hombre', F(di('off')) + .05, -10, 0, 1, dura=.7, sale=.25)
# la luz morada y el árbol
efecto('interruptor_gordo', F(MORADA) - .01, -3, .3, -1)
efecto('escaner', F(MORADA) + .05, -14, .2, -8, dura=1.3, sale=.5)
efecto('sorpresa_hombre2', F(MORADA + 5), -10, -.2, 2)
efecto('silbido_suave', F(ESTRELLA) - .3, -10, 0, -2)
efecto('plop_2', F(ESTRELLA) + .02, -6, -.1, 5)
efecto('campanillas', F(ESTRELLA) + .03, -10, .1, 7, dura=1.0, sale=.5)
# el código y el mapa
efecto('escaner', F(E['S10a']) + .02, -13, .2, 4, dura=.9, sale=.3)
for k in range(4):
    efecto('bip', F(di('secret')) + k * .11, -13, (-.3, .3)[k % 2], 5 + 2 * k, dura=.08, sale=.03)
efecto('mazo_1', F(MAPA), -8, .2, 3, dura=.3, sale=.12)
efecto('bip', F(MAPA) + .03, -8, .1, 0, dura=.16, sale=.05)
efecto('bip', F(MAPA) + .24, -9, .1, 0, dura=.16, sale=.05)
efecto('trago_3', F(fin('where')) + .03, -9, -.4, -1, dura=.4, sale=.15)
# la despistada
efecto('suspiro_hombre', F(fin('problem')) - .02, -10, -.1, 7, dura=.8, sale=.3)
efecto('clic_1', F(DESPISTE), -5, .2, -2)
efecto('bip', F(DESPISTE) + .12, -9, .2, -4, dura=.14, sale=.04)
efecto('maquina_tecla', F(di('make')), -11, -.3, 0)
efecto('monedas_pocas', F(di('change')) - .02, -11, -.1, 0, dura=.7, sale=.3)
# ¡policía!
efecto('portazo_grave', F(BUM) - .02, -4, 0, 0)
efecto('cristal', F(BUM) + .03, -12, .2, 0, dura=.8, sale=.4)
efecto('sirena', F(BUM) + .05, -13, .4, 0, dura=1.6, sale=.3)
efecto('sorpresa_mujer', F(E['S12c']) + .02, -14, .2, 0)
efecto('grito_sorpresa_publico2', F(BUM) + .22, -14, -.3, 0, dura=1.0, sale=.4)
pasos(F(BUM) + .15, F(E['S13a']) - .05, 6.5, -11, -.5, -.2, 'bota', 0)
efecto('portazo', F(BUM2) - .02, -3, 0, -1)
efecto('sorpresa_mujer', F(BUM2) + .06, -10, .2, 5, dura=.3, sale=.1)
efecto('portazo', F(BUM3) - .01, -8, 0, -4, dura=.5, sale=.2)
efecto('suspiro_hombre', F(BUM3) + .10, -9, -.4, -3, dura=.7, sale=.3)
efecto('trago_1', F(di('again', 1)) + .2, -12, .4, 0, dura=.35, sale=.12)
# el marcador
efecto('viva_grupo', F(E['S14a']), -13, 0, 0, dura=F(CERO) - F(E['S14a']), sale=.15)
u, k = F(E['S14a']) + .1, 0
while u < F(CERO) - .05:
    efecto('maquina_tecla', u, -14 + .25 * k, (.15, -.15)[k % 2], 3, dura=.06, sale=.02)
    u += .067
    k += 1
efecto('golpe_metal', F(CERO) - .01, -4, 0, -3, dura=.5, sale=.3)
efecto('tos', F(CERO) + .28, -14, .5, 0, dura=.4, sale=.15)
# el cartel
pasos(F(E['S15a']) + .05, F(di('door', 3)), 3.4, -13, -.5, .1, 'zapatilla', 2)
efecto('mazo_1', F(di('steal', 1)) - .06, -13, .1, -3, dura=.3, sale=.15, agudos=1500)
efecto('mazo_1', F(di('marked')) - .06, -8, .1, -5, dura=.4, sale=.2, agudos=1500)
efecto('trago_3', F(E['S16a']) + .04, -7, 0, -1, dura=.4, sale=.15)
pasos(F(E['S16a']) + .35, F(E['S16b']), 2.6, -13, 0, -.4, 'zapatilla', 1)
# el cambio
efecto('campanillas', F(E['S16b']) + .02, -17, .3, 2, dura=.6, sale=.3)
efecto('maquina_tecla', F(CAMBIO) - .35, -11, -.4, 0)
efecto('papel_pasa', F(CAMBIO) - .06, -8, -.2, 1, dura=.2, sale=.08)
efecto('sorpresa_hombre', F(CAMBIO + 13), -6, .1, 1)
efecto('plop_4', F(CAMBIO + 16), -8, 0, -2)
efecto('risa_malvada', F(CAMBIO + 24), -10, 0, 7, dura=.75, sale=.3)
efecto('trago_3', F(CAMBIO + 32), -8, .1, -1, dura=.35, sale=.12)

# ---- el sonido de cada sitio, muy bajo
CAMA = {'burgerh0': ('murmullo_salon', -7), 'burgerh1': ('murmullo_salon', 1), 'burgerh2': ('murmullo_salon', -1), 'rotterdam': ('noche_ciudad', 0), 'poli191': ('murmullo_salon', 0)}
ambiente(CAMA, lambda t: t['lugar'] if t['lugar'] == 'rotterdam' else f"{t['lugar']}{t['variante']}")
mezclar(8.0)
