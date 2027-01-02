# Banda sonora de «The Swing That Never Moves», con instrumentos GRABADOS y sonidos reales (CC0).
#   /opt/voz/venv/bin/python audio/banda_columpio.py src/videos/columpio out/columpio/mezcla.wav
# Todo sale de un vals de carrusel propio en si bemol que se balancea como el columpio: tres compases que suben, cada vez más alto, y a
# la cuarta «se pasa de vueltas» y cae rodando. El chiste: cuando la sala se da la vuelta, la partitura también: la misma melodía DEL
# REVÉS (lo que subía baja, y el mayor se vuelve menor), con el «pum» arriba, en el xilófono, y el «chin, chin» abajo, en el fagot.
# En la Oktoberfest la toca una banda bávara. Los tiempos salen de las palabras de la voz, como las tomas (tiempos.ts).
from banda_notas import *  # noqa: F401,F403

# los mismos golpes que en tiempos.ts
SOMBRERO, MONEDA, EMPUJON = di('its') + 1, di('paid') - 1, di('push') - 2
CAE = di('walk') + 10  # el mareado, al suelo
TORNILLO = [di('table') + 1, di('piano') + 1, di('carriage') + 1, di('bolted') + 1]
TREN = [di('pulls') - 2, di('swears') + 6]
CIERRA, ABRE = di('closing') + 4, E['S23']
CHOF = fin('beer') + 22
HAT = CHOF - 28

RESONANCIA.update(columpio=0.12, paseomar=0.05, trenesc=0.12, oktober=0.08)
MESA.update(piano=(-2.0, 0.15, 0.25))

# ================================================================================================ la partitura
TR = -2  # escrita en do; suena en si bemol, que es el tono de las bandas
# (compás, corchea, cuántas dura, nota): sube, sube, sube… y se cae rodando
VALS = [(0, 0, 2, 67), (0, 2, 2, 72), (0, 4, 2, 76),
        (1, 0, 3, 79), (1, 3, 1, 78), (1, 4, 2, 79),
        (2, 0, 2, 67), (2, 2, 2, 71), (2, 4, 2, 74),
        (3, 0, 3, 77), (3, 3, 1, 76), (3, 4, 2, 77),
        (4, 0, 2, 72), (4, 2, 2, 76), (4, 4, 2, 79),
        (5, 0, 3, 84), (5, 3, 1, 83), (5, 4, 2, 81),
        (6, 0, 1, 79), (6, 1, 1, 81), (6, 2, 1, 79), (6, 3, 1, 77), (6, 4, 1, 74), (6, 5, 1, 71),
        (7, 0, 3, 72), (7, 4, 1, 67), (7, 5, 1, 71)]
REVES = [(b, x, d, 148 - m) for b, x, d, m in VALS]  # el espejo: el re se queda y todo lo demás se da la vuelta
ARMO = ['C', 'C', 'G7', 'G7', 'C', 'F', 'G7', 'C']
ARMO_R = ['Am', 'Am', 'Dm', 'E7', 'Am', 'C', 'G7', 'Am']
ACO = {'C': (36, (60, 64, 67)), 'G7': (43, (59, 62, 65)), 'F': (41, (60, 65, 69)), 'Am': (45, (60, 64, 69)), 'Dm': (38, (62, 65, 69)), 'E7': (40, (59, 62, 68)),
       'A7': (45, (61, 64, 67)), 'D7': (38, (60, 66, 69)), 'Fm': (41, (60, 65, 68)), 'Cdim': (36, (60, 63, 66)), 'Em': (40, (59, 64, 67))}


def vals(c, t, q, orden, mel=('organo',), f=.7, acomp=('bajo', 'acordeon', 'bombo'), reves=False, sube=0, bebido=0.0, hasta=None):
    """los compases `orden` del vals desde el segundo t, a q segundos por corchea. `reves` = la partitura boca abajo; `sube` semitonos;
    `bebido` = cuánto se tambalea el compás (en corcheas)"""
    s = TR + sube
    tam = lambda k, x: bebido * q * float(np.sin(2.1 * k + 1.7 * x))  # noqa: E731  el tambaleo, siempre el mismo
    for k, b in enumerate(orden):
        u0 = t + k * 6 * q
        for bb, x, d, m in (REVES if reves else VALS):
            if bb != b:
                continue
            u, w, m, L = u0 + x * q + tam(k, x), f * (1.0 if x == 0 else .86), m + s, d * q
            if hasta and u > hasta:
                break
            if 'organo' in mel:  # el órgano de feria: flautín, flauta, clarinete y acordeón, todos a una en octavas
                madera(c, 'flautin', u, m + 12 if m < 84 else m, min(.2, L), w * .72)
                madera(c, 'flauta', u, m + 12 if m < 74 else m, L * .88, w * .7)
                madera(c, 'clarinete', u, m, L * .88, w * .7)
                acordeon(c, u, (m, m - 12), L * .9, w * .9)
            if 'violin' in mel:
                c.pon('violines_spic', u, m, max(.1, min(L, .2)), w, .9, 'violin', suelta=.1)
                if L > .22:
                    c.pon('violines', u + .01, m, L * .92, w, .8, 'violin', suelta=.12, legato=True)
            if 'cuerda' in mel:
                c.unisono(u, m, L * .92, w, con=('violines', 'violines2'))
            if 'acordeon' in mel:
                acordeon(c, u, (m, m - 12), L * .92, w * .95)
            for ins, oc, g in (('flauta', 12 if m < 74 else 0, .75), ('flautin', 12 if m < 84 else 0, .7), ('clarinete', 0, .8), ('oboe', 0, .7), ('fagot', -24, .85)):
                if ins in mel:
                    madera(c, ins, u, m + oc, L * .88 if ins != 'flautin' else min(.2, L), w * g)
            if 'trompeta' in mel:
                mt = m - 12 if m > 81 else m
                c.pon('trompeta_stac' if L < .3 else 'trompeta', u, mt, L * .9, w * .74, capa='trompetas', suelta=.12)
            if 'trompa' in mel:
                c.pon('trompa' if L > .26 else 'trompa_stac', u, m - 12, L * .92, w * .72, capa='trompas', suelta=.14)
            if 'trombon' in mel:
                c.pon('trombon' if L > .26 else 'trombon_stac', u, m - 24, L * .92, w * .7, capa='trombones', suelta=.12)
            if 'xilo' in mel:
                c.pon('xilo', u, m + 12 if m < 76 else m, .12, w * .6)
            if 'glock' in mel and m + 12 >= 79:
                c.pon('glock', u, m + 12 if m < 84 else m, .5, w * .5)
            if 'celesta' in mel:
                c.toca('celesta', 8, u, L * 1.6, m + 12 if m < 84 else m, w * .7)
            if 'piano' in mel:  # el piano de pared, un pelín desafinado
                for oc in (0, -12):
                    c.toca('piano', 3, u, L * .9, m + oc, w * .9)
            if 'pizz' in mel:
                pizz(c, u, m, w * .9)
        bm, ac = ACO[(ARMO_R if reves else ARMO)[b]]
        bm, ac = bm + s, [m + s for m in ac]
        if k and orden[k] - orden[k - 1] == 1 and (ARMO_R if reves else ARMO)[orden[k - 1]] == (ARMO_R if reves else ARMO)[b]:
            bm = bm - 5 if bm > 38 else bm + 7  # si el acorde se repite, el bajo se va a la quinta
        for h in (0, 2, 4):  # pum, chin, chin
            u = u0 + h * q + tam(k, h)
            if hasta and u > hasta:
                break
            if 'cabeza' in acomp:  # boca abajo: el pum arriba y los chin abajo
                if h == 0:
                    c.pon('xilo', u, ac[2] + 24, .1, f * .55)
                    c.pon('glock', u, ac[2] + 24, .5, f * .42)
                    c.golpe('triangulo', u, f * .4)
                else:
                    madera(c, 'fagot', u, ac[0] - 24 if h == 2 else ac[2] - 24, .12, f * .75)
                    pizz(c, u, ac[0] - 24, f * .7)
                    pizz(c, u, ac[1] - 12, f * .55)
                continue
            if h == 0:
                if 'bajo' in acomp:
                    c.pon('tuba_stac', u, bm if bm >= 29 else bm + 12, 1.7 * q, f * .82, capa='tubas')
                    c.arco('bajos', u, bm, min(.24, 1.6 * q), f * .75)
                    pizz(c, u, bm + 12 if bm < 41 else bm, f * .7)
                if 'pizz' in acomp:
                    pizz(c, u, bm + 12 if bm < 41 else bm, f * .85)
                if 'bombo' in acomp:
                    c.golpe('bombo', u, f * .78)
                if 'platillo' in acomp:
                    c.golpe('platillo_palo', u, f * .4)
                if 'yunque' in acomp:
                    c.golpe('yunque', u, f * .55)
            else:
                w = f * (.62 if h == 2 else .54)
                if 'acordeon' in acomp:
                    acordeon(c, u, ac, 1.1 * q, w)
                if 'metal' in acomp:
                    for m in ac[:2]:
                        c.pon('trombon_stac', u, m - 12, 1.1 * q, w * .8, capa='trombones')
                    c.pon('trompa_stac', u, ac[2] - 12, 1.1 * q, w * .8, capa='trompas')
                if 'cuerda' in acomp:
                    for m in ac:
                        c.arco('violas', u, m, .12, w)
                if 'pizz' in acomp:
                    for m in ac:
                        pizz(c, u, m, w * .8)
                if 'arpa' in acomp:
                    for m in ac:
                        c.toca('arpa', 46, u, .6, m + 12, w * .7)
                if 'caja' in acomp:
                    c.golpe('caja', u, w * .62)
                    c.golpe('caja', u + q, w * .25)
                if 'pandereta' in acomp:
                    c.golpe('pandereta', u, w * .8)
                if 'freno' in acomp:
                    c.golpe('freno', u, w * .42)


def tiempo(t0, t1, ideal=.78, menos=1):
    return compases(t0, t1, ideal, menos)


def arpegio(c, f0, f1, notas, quien=('violines', 'violas'), a=.5, b=.8):
    escala(c, F(f0), F(f1), [m + TR for m in notas], quien, a, b)


# ---- A · «This swing flips you completely upside down…»: el carrusel ya va lanzado; en «upside down» la melodía se cae rodando
t, z = 0.0, F(E['S02'])
c = Pieza('A el gancho', t, z, cola=.6, antes=0)
c.acorde(t, [m + TR for m in (36, 48, 55, 60, 64, 67, 72, 79)], .16, .8, timbal=46, plato=.55)
n, q = tiempo(t, z, .71, 3)
vals(c, t, q, [0, 1, 6], mel=('organo', 'violin', 'xilo'), f=.8, acomp=('bajo', 'acordeon', 'bombo', 'caja', 'cuerda'))
c.redoble(F(di('completely')), z - .04, 46, .08, .6)
c.lista(1.5)

# ---- B · «…but your hat never falls off! And no, it's not glued on.»: boca abajo. El sombrero sube con la flauta y vuelve a su sitio
t, z = F(E['S02']), F(E['S04'])
c = Pieza('B boca abajo', t, z, cola=.5, antes=.05)
n, q = tiempo(t, z, .77, 4)
vals(c, t, q, [0, 1, 2, 3], mel=('clarinete', 'pizz'), f=.62, acomp=('cabeza',), reves=True)
u, v = F(SOMBRERO), F(SOMBRERO + 24)
for k, m in enumerate((72, 74, 76, 77, 79, 81, 83, 84)):  # sube…
    madera(c, 'flautin', u + k * .048, m + 12 + TR, .05, .6)
for k, m in enumerate((84, 81, 77, 74, 71)):  # …y baja
    madera(c, 'flauta', v - .4 + k * .075, m + TR, .07, .6)
c.golpe('claves', v, .6)
chispas(c, v, [m + TR for m in (84, 88, 91)], .05, .55)
c.lista(-2.0)

# ---- C · «On Atlantic City's boardwalk, people paid to sit…»: el paseo marítimo, con la banda entera
t, z = F(E['S04']), F(E['S06'])
c = Pieza('C el paseo', t, z, cola=.8, antes=.05)
n, q = tiempo(t, z, .73, 3)
vals(c, t, q, [4, 5, 7], mel=('organo', 'trompeta', 'violin'), f=.78, acomp=('bajo', 'metal', 'acordeon', 'bombo', 'caja', 'platillo'))
c.golpe('plato', t, .4)
chispas(c, F(MONEDA) + .03, [m + TR for m in (88, 91, 96)], .05, .6)
c.lista(1.0)

# ---- D · «…on a swing in the middle of a living room.»: de visita. Clarinete, celesta y el tictac del reloj
t, z = F(E['S06']), F(E['S07'])
c = Pieza('D el salón', t, z, cola=.6, antes=.05)
n, q = tiempo(t, z, 1.07, 2)
vals(c, t, q, [0, 1], mel=('clarinete', 'celesta'), f=.55, acomp=('pizz', 'arpa'))
for k in range(int(round((z - t) / (2 * q)))):
    c.golpe('claves', t + k * 2 * q, .28 if k % 2 == 0 else .2)
for m in (55, 60, 64):
    largo(c, 'violas' if m > 52 else 'chelos', t, m + TR, (z - t) * .95, .3)
c.lista(-2.0)

# ---- E, F, G · «One little push, and up they went. Higher… higher… right over the top!»: cada balanceo es una carrerilla que sube y baja,
#      cada vez un tono más arriba; en «top», la nota más alta del vals… y cae rodando
t, z = F(E['S07']), F(E['S08'])
c = Pieza('E un empujón', t, z, cola=.4, antes=.05)
for f, m in ((di('one'), 55), (di('little'), 59), (di('push'), 62)):
    pizz(c, F(f), m + TR, .66)
    madera(c, 'fagot', F(f), m - 12 + TR, .14, .62)
    c.golpe('claves', F(f), .3)
bajo(c, F(EMPUJON), 31 + TR, .2, .8)
c.golpe('bombo', F(EMPUJON), .7)
c.tremolo(F(EMPUJON) + .05, z + .1, [m + TR for m in (55, 59, 62, 65)], .2, .75)
c.lista(-1.0)

t, z = F(E['S08']), F(E['S10'])
c = Pieza('F más alto', t, z, cola=.5, antes=.05)
P1, V1, P2, V2, P3 = E['S08'] + 12, E['S09a'] - 3, E['S09a'] + 12, E['S09a'] + 20, E['S09a'] + 28
arpegio(c, E['S08'], P1, (55, 60, 64, 67, 72, 76), a=.45, b=.7)
arpegio(c, P1, V1, (74, 71, 67, 65, 62, 59), a=.6, b=.45)
arpegio(c, V1, P2, (57, 62, 66, 69, 74, 78, 81), a=.5, b=.8)
arpegio(c, P2, V2, (78, 74, 69, 66), a=.7, b=.6)
arpegio(c, V2, P3, (64, 68, 71, 76, 80, 83), quien=('violines', 'violas', 'flauta'), a=.6, b=.9)
arpegio(c, P3, E['S10'], (83, 80, 76, 71, 68, 64, 62), quien=('violines', 'violas', 'flauta'), a=.8, b=.7)
for f, ac, w in ((P1, (36, 55, 60, 64, 72), .55), (P2, (38, 57, 62, 66, 74), .72), (P3, (40, 56, 62, 68, 76), .86)):
    c.acorde(F(f), [m + TR for m in ac], .2, w, timbal=None, plato=0)
    bajo(c, F(f), ac[0] + TR, .2, w)
    c.golpe('bombo', F(f), w)
c.redoble(t + .1, z - .02, 45, .06, .7)
c.lista(.5)

t, u1, z = F(E['S10']), F(di('top')), F(E['S11a'])
c = Pieza('G la vuelta entera', t, z, cola=.7, antes=.05)
sub = (55, 57, 59, 60, 62, 64, 65, 67, 69, 71, 72, 74, 76, 77, 79, 81, 83)
for k, m in enumerate(sub):
    u, w = t + (u1 - t) * k / len(sub), .5 + .4 * k / len(sub)
    c.toca('arpa', 46, u, .8, m + TR, w)
    if k % 2 == 0:
        c.pon('violines_spic', u, m + TR, .05, w, .9, 'violines', suelta=.05)
        madera(c, 'flauta', u, m + 12 + TR if m < 74 else m + TR, .05, w * .7)
c.redoble(t, u1 - .02, 41, .3, .95)
c.acorde(u1, [m + TR for m in (29, 41, 53, 57, 60, 65, 69, 72, 77, 84)], .26, .95, timbal=39, plato=.75)
bajo(c, u1, 29 + TR + 12, .26, .95)
for m in (72, 77, 81):
    c.pon('trompeta', u1, m + TR, .3, .8, capa='trompetas', suelta=.14)
q = (z - u1 - .16) / 6
for k, m in enumerate((79, 81, 79, 77, 74, 71)):
    u = u1 + .16 + k * q
    c.unisono(u, m + TR, q * .9, .8 - .04 * k, con=('violines', 'violines2'))
    madera(c, 'flautin', u, m + 12 + TR, .07, .6)
    c.pon('xilo', u, m + 12 + TR, .1, .5)
c.aj.update(platos=-3)
c.lista(2.5)

# ---- H · «Grown men staggered out, barely able to walk.»: el vals, borracho: fagot y trombón que resbalan de tono y pierden el compás
t, u1, z = F(E['S11a']), F(CAE), F(E['S12'])
c = Pieza('H los mareados', t, z, cola=.4, antes=.05)
n, q = tiempo(t, F(di('walk')), .7, 3)
for k, (b, s) in enumerate(((0, 0), (1, 1), (0, -1))):
    vals(c, t + k * 6 * q, q, [b], mel=('fagot', 'trombon', 'clarinete'), f=.66, acomp=('bajo', 'acordeon', 'pandereta'), sube=s, bebido=.42)
u0 = F(di('walk'))
for k, m in enumerate((60, 59, 58, 57, 56, 55)):
    c.pon('trombon_stac', u0 + (u1 - u0) * k / 6, m + TR, .06, .5, capa='trombones')
    madera(c, 'fagot', u0 + (u1 - u0) * k / 6, m - 12 + TR, .06, .62)
bajo(c, u1, 36 + TR, .24, .95)
c.golpe('bombo', u1, .9)
c.toca('timbales', 47, u1, .5, 41, .85)
c.golpe('plato_corto', u1 + .01, .35)
c.lista(-.5)

# ---- I · «Wait, how?»: una pregunta de dos notas
t, z = F(E['S12']), F(E['S13'])
c = Pieza('I ¿cómo?', t, z, cola=.4, antes=.05)
for f, m in ((di('wait'), 62), (di('how'), 68)):
    pizz(c, F(f), m + TR, .62)
    pizz(c, F(f), m - 12 + TR, .55)
    madera(c, 'clarinete', F(f), m + 12 + TR, .3 if m == 62 else .42, .55)
    c.golpe('triangulo', F(f), .35)
c.tremolo(t, z, (74 + TR, 80 + TR), .1, .22)
c.lista(-4.0)

# ---- J · «The swing hardly moved. The room did!»: el secreto, en voz baja y del revés… y dos golpes que abren la puerta
t, u1, z = F(E['S13']), F(di('the', 3)), F(E['S14'])
c = Pieza('J el secreto', t, z, cola=.4, antes=.05)
q = (u1 - t) / 12
vals(c, t, q, [0, 1], mel=('celesta', 'pizz'), f=.5, acomp=(), reves=True)
c.tremolo(t, u1, [m + TR for m in (57, 60, 64)], .15, .4)
for f, ac, w in ((di('room', 1), (33, 45, 57, 60, 64, 69), .75), (di('did'), (28, 40, 56, 59, 62, 68), .9)):
    c.acorde(F(f), [m + TR for m in ac], .16, w, timbal=None, plato=0)
    bajo(c, F(f), ac[0] + TR + (12 if ac[0] < 30 else 0), .16, w)
    c.golpe('bombo', F(f), w)
arpegio(c, di('did') + 5, E['S14'], (64, 65, 67, 69, 71, 72, 74, 76, 77, 79, 81, 83), quien=('violines', 'violas', 'flauta'), a=.5, b=.95)
c.redoble(F(di('did')) + .1, z - .02, 41, .1, .95)
c.golpe('platillo_crece', z - .02, .5)
c.lista(.5)

# ---- K · «The whole living room was a giant box, and outside, workers spun it right around you!»: la máquina entera, a toda orquesta;
#      cuando se ve a los obreros, la melodía baja a trompas y trombones, con yunque y freno
t, u1, z = F(E['S14']), F(E['S15a']), F(E['S16a'])
c = Pieza('K la caja gigante', t, z, cola=.8, antes=.05)
n, q = tiempo(t, z, .8, 5)
c.acorde(t, [m + TR for m in (36, 48, 55, 60, 64, 67, 72, 76, 84)], .3, .95, timbal=46, plato=.8)
c.golpe('gong', t, .4)
k1 = 2
vals(c, t, q, [0, 1], mel=('trompeta', 'cuerda', 'organo'), f=.9, acomp=('bajo', 'metal', 'acordeon', 'bombo', 'caja', 'platillo', 'yunque'))
vals(c, t + 12 * q, q, [4, 5, 6], mel=('trompa', 'trombon', 'violin'), f=.8, acomp=('bajo', 'metal', 'cuerda', 'bombo', 'yunque', 'freno'))
c.aj.update(platos=-4, metal=-3)
c.lista(1.0)

# ---- L · «The table, the piano, even the baby carriage… all bolted down!»: los muebles boca abajo. La mesa en pizzicato, el piano de pared,
#      el cochecito en caja de música; y tres apretones de tuerca
t, u1, z = F(E['S16a']), F(E['S16d']), F(E['S17'])
c = Pieza('L los muebles', t, z, cola=.5, antes=.05)
q = (u1 - t) / 18
vals(c, t, q, [0], mel=('pizz', 'xilo', 'clarinete'), f=.66, acomp=('cabeza',), reves=True)
vals(c, t + 6 * q, q, [2], mel=('piano',), f=.8, acomp=('cabeza',), reves=True)
vals(c, t + 12 * q, q, [4], mel=('celesta', 'glock', 'flauta'), f=.6, acomp=('cabeza',), reves=True)
for f, ac, w in ((di('all'), (45, 57, 60, 64, 69), .62), (di('bolted'), (40, 56, 59, 62, 68), .76), (di('down', 1), (33, 45, 57, 60, 64, 69, 76), .92)):
    c.acorde(F(f), [m + TR for m in ac], .18, w, timbal=None, plato=0)
    bajo(c, F(f), ac[0] + TR, .2, w)
    c.golpe('yunque', F(f), w * .6)
    c.golpe('bombo', F(f), w)
c.golpe('carraca', F(di('bolted')) + .1, .35, dura=.22)
c.lista(.0)

# ---- M · «It's like when the train next to yours pulls out, and your stomach swears you're moving.»: en la estación, tranquilos; el tren
#      arranca, chucu-chucu cada vez más deprisa y más arriba… y se para en seco: no se movía nadie
t, u1, u2, z = F(E['S17']), F(TREN[0]), F(TREN[1]), F(E['S19'])
c = Pieza('M los trenes', t, z, cola=.5, antes=.05)
n, q = tiempo(t, u1, .66, 2)
vals(c, t, q, [0, 1], mel=('clarinete', 'glock'), f=.54, acomp=('pizz', 'pandereta'))
u, k = u1, 0
while u < u2 - .03:
    a = (u - u1) / (u2 - u1)
    s = int(7 * a)  # sube un semitono cada poco
    w = .45 + .45 * a
    for m, sec in ((45, 'chelos'), (57, 'violas'), (64, 'violines2')):
        c.pon({'violines2': 'violines'}.get(sec, sec) + '_spic', u, m + s + TR, .06, w * (1 if k % 2 == 0 else .7), .85, sec, suelta=.05)
    if k % 2 == 0:
        bajo(c, u, 33 + s + TR, .1, w * .8, tr=False)
        c.golpe('caja', u, w * .5)
    else:
        c.golpe('caja', u, w * .28)
    u += .165 - .085 * a
    k += 1
for a_, b_ in ((u1 + .02, .3), (u1 + .4, .5)):  # el silbato
    for m in (69, 72, 76):
        c.pon('trompeta', a_, m + TR, b_, .5, capa='trompetas', suelta=.12)
c.redoble(u1 + .3, u2 - .02, 45, .05, .75)
c.golpe('plato_corto', u2, .45)
c.golpe('bombo', u2, .8)
lamento(c, u2 + .2, .52, .8, 55 + TR, 52 + TR)
c.lista(-.5)

# ---- N · «One physicist took the ride knowing the trick…»: el listo: fagot y clarinete muy picados, y se le enciende la bombilla
t, z = F(E['S19']), F(E['S20'])
c = Pieza('N el físico', t, z, cola=.4, antes=.05)
n, q = tiempo(t, z, .77, 3)
vals(c, t, q, [0, 1, 5], mel=('fagot', 'clarinete'), f=.62, acomp=('pizz',))
for k in range(3 * 3):
    c.golpe('claves', t + (2 * k + 1) * q, .22)
chispas(c, F(di('trick')), [m + TR for m in (84, 88, 91, 96)], .06, .6)
c.lista(-1.0)

# ---- O · «…and his stomach still dropped!»: sube el redoble y se cae todo por el hueco
t, u1, z = F(E['S20']), F(di('dropped')), F(E['S21'])
c = Pieza('O el estómago', t, z, cola=.4, antes=.05)
c.tremolo(t, u1 - .02, [m + TR for m in (59, 62, 65, 68)], .3, .9)
c.redoble(t + .05, u1 - .02, 41, .15, .9)
des = (79, 77, 74, 71, 68, 65, 62, 59, 56, 53)
for k, m in enumerate(des):
    u = u1 + k * .04
    c.unisono(u, m + TR, .05, .85, con=('violines', 'violines2', 'violas'))
    c.pon('trombon_stac', u, m - 12 + TR, .05, .6, capa='trombones')
    c.pon('xilo', u, m + 12 + TR, .06, .4)
u2 = u1 + len(des) * .04
bajo(c, u2, 31 + TR, .24, .95, corto=False)
c.golpe('bombo', u2, .9)
c.golpe('gong', u2, .35)
c.lista(1.0)

# ---- P · «The only escape?»: vueltas y más vueltas, cada una un tono más arriba, hasta que cierra los ojos
t, z = F(E['S21']), F(CIERRA)
c = Pieza('P sin escape', t, z, cola=.12, antes=.05)
n, q = tiempo(t, z, .39, 3)
for k in range(n):
    vals(c, t + k * 6 * q, q, [6], mel=('violin', 'flauta', 'xilo'), f=.7 + .06 * k, acomp=('cuerda', 'bombo'), sube=2 * k, hasta=z - .05)
c.redoble(t, z - .05, 45, .1, .85)
c.lista(1.0)

# ---- Q · «Closing your eyes.»: se para todo. Celesta, arpa y una cuerda en el aire
t, z = F(CIERRA), F(ABRE)
c = Pieza('Q los ojos cerrados', t, z, cola=.15, antes=.02)
for k, m in enumerate((67, 72, 76, 79, 84)):
    c.toca('celesta', 8, t + .06 + k * .15, 1.0, m + 12 + TR if m < 80 else m + TR, .52)
    c.toca('arpa', 46, t + .06 + k * .15, 1.0, m + TR, .45)
for m in (60, 64, 67, 72):
    largo(c, 'violas' if m < 66 else 'violines', t + .02, m + TR, z - t - .06, .34)
c.lista(-3.0)

# ---- R · «And it still works.»: los abre… y vuelta a empezar, a lo loco
t, z = F(ABRE), F(E['S24'])
c = Pieza('R todavía funciona', t, z, cola=.5, antes=.02)
c.acorde(t, [m + TR for m in (43, 55, 59, 62, 65, 71, 77)], .18, .9, timbal=41, plato=.6)
n, q = tiempo(t, z, .55, 2)
vals(c, t, q, [5, 6], mel=('organo', 'violin', 'xilo'), f=.82, acomp=('bajo', 'acordeon', 'bombo', 'caja', 'cuerda'))
c.redoble(t + .2, z - .03, 41, .1, .8)
c.lista(1.5)

# ---- S · «It's the oldest ride at Oktoberfest… right next to the beer!»: la banda bávara
t, z = F(E['S24']), F(HAT)
c = Pieza('S la Oktoberfest', t, z, cola=.4, antes=.05)
n, q = tiempo(t, z, .74, 4)
orden = {3: [0, 1, 5], 4: [0, 1, 4, 5], 5: [0, 1, 2, 3, 5]}.get(n, list(range(n)))
vals(c, t, q, orden, mel=('trompeta', 'clarinete', 'acordeon', 'trompa'), f=.82, acomp=('bajo', 'metal', 'acordeon', 'bombo', 'caja', 'platillo'))
c.golpe('plato', t, .45)
c.lista(1.0)

# ---- T · el sombrero sale volando (redoble y flautas que suben y bajan)… ¡chof!… y la última nota lleva al primer cuadro
t, u1, z = F(HAT), F(CHOF), DUR - .02
c = Pieza('T el sombrero', t, z, cola=.05, antes=.05)
sube, baja = (67, 69, 71, 72, 74, 76, 77, 79, 81, 83, 84), (84, 83, 81, 79, 77, 76, 74, 72, 71, 69, 67)
for k, m in enumerate(sube):
    madera(c, 'flautin', t + k * .042, m + 12 + TR, .05, .6)
    madera(c, 'flauta', t + k * .042, m + TR, .05, .5)
for k, m in enumerate(baja):
    madera(c, 'flauta', u1 - .47 + k * .042, m + TR, .05, .6)
    madera(c, 'clarinete', u1 - .47 + k * .042, m + TR, .05, .5)
c.redoble(t, u1 - .04, 45, .3, .95)
bajo(c, u1, 31 + TR, .2, .9)  # ¡chof!
c.golpe('bombo', u1, .85)
c.golpe('cencerro', u1 + .01, .5)
u2 = u1 + .38
for k, (x, m) in enumerate(((0, 48), (1, 43), (2, 48))):  # la tuba se ríe
    c.pon('tuba_stac', u2 + x * .16, m + TR, .12, .72, capa='tubas')
    acordeon(c, u2 + x * .16 + .08, [y + TR for y in (60, 64, 67)], .07, .5)
for k, m in enumerate((67, 71)):  # sol, si… y el do es el primer golpe del vídeo
    u = z - .235 + k * .118
    c.unisono(u, m + TR, .1, .72 + .08 * k, con=('violines', 'violines2'))
    madera(c, 'flauta', u, m + 12 + TR, .09, .6)
    acordeon(c, u, (m + TR, m - 12 + TR), .1, .6)
    c.golpe('caja', u, .35 + .12 * k)
c.lista(.5)

toca()

# ================================================================================================ efectos (grabaciones reales, CC0)
R_ = R.normal


def cruje(f, nivel=-13, pan=0.0, tono=-6, dura=.9, eco=None):
    """el columpio (o la sala) que se balancea: madera y cuerda que rozan"""
    efecto('madera_cruje', F(f), nivel, pan, tono, dura=dura, sale=.3, agudos=2400, eco=eco)
    efecto('cuerda_cruje', F(f) + .05, nivel - 3, -pan, tono + 4, dura=dura, sale=.3, eco=eco)


def pasa(f, nivel=-12, pan=0.0, tono=-3):
    """el aire al pasar por abajo"""
    efecto('silbido_aire', F(f) - .16, nivel, pan, tono, graves=110)


# el gancho: ya van dando la vuelta
cruje(1, -11, -.2)
pasa(12, -11, -.3)
efecto('sorpresa_hombre', F(di('completely')), -11, .3, 1)
efecto('sorpresa_mujer', F(di('completely') + 6), -10, -.3, 1)
pasa(38, -11, .3, -1)
cruje(di('upside'), -10, .2, -8)
efecto('campanillas', F(di('down')), -18, 0, 2, dura=.7, sale=.4)
cruje(di('hat'), -16, .1, -10)
efecto('risa_hombre', F(di('never')), -17, .2, 2, dura=.8, sale=.3)
# el sombrero «cae» hacia arriba y vuelve
efecto('silbido_suave', F(SOMBRERO) - .03, -10, .2, 4)
efecto('silbido_suave', F(SOMBRERO + 12), -13, .2, -3)
efecto('sorpresa_mujer', F(SOMBRERO + 3), -15, -.4, -1, dura=.4, sale=.15)
efecto('plop_2', F(SOMBRERO + 24) - .01, -6, .2, 1)
# el paseo: la cámara baja volando, gaviotas y gente
t = F(E['S04'])
efecto('silbido_largo', t - .15, -14, 0, -4, dura=.8, sale=.3)
efecto('gaviotas', t + .05, -18, .3, 0, dura=2.0, sale=.8)
efecto('viva_grupo', t, -17, -.2, dura=2.2, sale=.8)
efecto('ninos_risa', t + .5, -19, .4, dura=1.4, sale=.6)
efecto('moneda_gira', F(MONEDA) - .24, -11, .1, 2, dura=.24, sale=.05)
efecto('moneda_cae', F(MONEDA), -6, -.1, 2)
efecto('risa_hombre', F(MONEDA) + .16, -15, -.3, 1, dura=.7, sale=.3)
# el salón: un reloj, un carraspeo… y ya
efecto('cojin_1', F(E['S06']) + .04, -13, -.2)
efecto('reloj', F(E['S06']), -13, .4, 0, dura=2.3, sale=.3)
cruje(di('living'), -20, 0, -4)
# un empujoncito
efecto('palmada_1', F(EMPUJON), -9, .4, -4)
efecto('esfuerzo_hombre', F(EMPUJON) - .05, -11, .4, 2)
cruje(EMPUJON + 1, -8, 0, -5)
# más alto, más alto… y la vuelta entera
for f, nv, pan in ((E['S09a'] - 6, -12, .3), (E['S09a'] + 20, -10, -.3), (E['S10'] - 1, -8, .3), (di('over') + 2, -8, -.3), (di('top') + 9, -9, .3)):
    pasa(f, nv, pan)
for f, nv, tn in ((P1, -11, -3), (P2, -9, -5), (P3, -8, -7)):
    cruje(f, nv, 0, tn, .6)
efecto('sorpresa_hombre', F(fin('went')) - .1, -11, -.3, 0)
efecto('oh_hombre', F(P2), -9, -.3, 2)
efecto('sorpresa_hombre2', F(P3), -9, .3, -2)
efecto('grito_hombre', F(di('top')) + .1, -9, .2, 1, dura=.7, sale=.3)
efecto('sorpresa_hombre', F(di('right')) - .02, -13, -.2, 2)
efecto('silbido_largo', F(di('top')) + .05, -10, 0, -6, dura=.7, sale=.3)
# los mareados: pasos sin compás, eructitos y al suelo
for k, (f, pan) in enumerate(((417, -.3), (421, .2), (429, -.2), (437, .3), (440, -.4), (449, .1), (456, -.2), (464, 0), (470, .1))):
    efecto(f'paso_bota_{1 + k % 7}', F(f), -11 + (k % 3), pan, -1 + k % 3)
efecto('oh_hombre', F(di('staggered')) + .02, -11, -.3, -5)
efecto('campanillas', F(E['S11a']) + .1, -18, .2, 4, dura=1.0, sale=.5)
efecto('burbujas', F(di('barely')), -10, -.2, -5)
efecto('sorpresa_hombre2', F(di('walk')) + .06, -10, 0, -4)
efecto('cuerpo_cae', F(CAE), -2, .2, -4)
efecto('cuerpo_cae2', F(CAE) + .02, -7, .2, -2)
efecto('campanillas', F(CAE) + .1, -14, .3, 5, dura=.9, sale=.5)
# la niña chupa el helado… y se queda pensando
efecto('sorbe_mocos', F(E['S12']) + .05, -13, .1, 5, dura=.35, sale=.12)
efecto('plop_2', F(fin('how')) - .1, -13, .2, 5)
# el secreto: la sala cruje como un barco; la cámara sale volando
cruje(E['S13'], -12, -.2, -6, eco=.2)
cruje(di('hardly') + 3, -14, .2, -9, eco=.2)
efecto('madera_cruje', F(di('room', 1)) - .02, -6, 0, -10, dura=1.1, sale=.4, eco=.35)
efecto('mazo_1', F(di('did')), -5, 0, -8, dura=.7, sale=.35, agudos=1500, eco=.4)
efecto('silbido_aire2', F(fin('did')) - .1, -9, -.2, -4, eco=.3)
efecto('silbido_largo', F(fin('did')) - .05, -11, .2, -7, dura=.7, sale=.3, eco=.3)
# la caja gigante: un golpe hondo, trinquetes y madera
t = F(E['S14'])
efecto('canonazo', t, -5, 0, -9, dura=1.1, sale=.7, agudos=900, eco=.4)
efecto('madera_cruje', t + .05, -8, .2, -12, dura=1.3, sale=.5, eco=.4)
efecto('ninos_risa', F(di('giant')) + .02, -13, -.4, 0, dura=1.2, sale=.5, eco=.35)
u, k = t + .2, 0
while u < F(E['S16a']) - .3:
    efecto('trinquete', u, -15 - R_(0, .8), (-.4, .4)[k % 2], -6 + (k % 3), dura=.34, sale=.06, eco=.3)
    u += .375
    k += 1
for f, pan in ((E['S15a'] + 2, .3), (di('workers') + 4, .3), (di('it') + 1, -.3)):
    efecto('esfuerzo_hombre', F(f), -8, pan, -2, eco=.25)
    efecto('madera_cruje', F(f) + .05, -9, pan, -8, dura=.6, sale=.3, eco=.3)
pasa(di('around'), -11, .2, -6)
# los muebles, boca abajo: cada uno con su apretón de tuerca
for k, f in enumerate(TORNILLO[:3]):
    efecto('trinquete', F(f) - .02, -9, (-.2, .3, -.1)[k], 2 * k, dura=.3, sale=.08)
    efecto('hierro_1', F(f) + .26, -11, (-.2, .3, -.1)[k], 3, dura=.3, sale=.15)
efecto('bebe_rie', F(di('baby')), -11, -.1)
# los martillazos, una pizca antes de cada palabra y graves: así se oyen los dos
for f, nv in ((di('all'), -12), (di('bolted'), -15), (di('down', 1), -5)):
    efecto('golpe_metal', F(f) - .09, nv, 0, -7, dura=.3, sale=.2, agudos=2600)
    efecto('mazo_1', F(f) - .08, nv + 2, .2, -5, dura=.3, sale=.2, agudos=900)
efecto('trinquete', F(fin('down', 1)) - .12, -9, .2, -3, dura=.34, sale=.1)
# los trenes
t, a, b = F(E['S17']), F(TREN[0]), F(TREN[1])
efecto('aire_puertas', a - .5, -13, .4, -2, dura=.75, sale=.3)
efecto('tren_llega', a - .05, -9, .3, 2, desde=.4, dura=b - a + .3, sale=.4)
efecto('desague', F(di('stomach')) - .02, -10, -.2, -3)
efecto('burbujas', F(di('stomach')) + .3, -12, -.1, -7)
efecto('sorpresa_hombre2', F(di('swears')) + .02, -11, -.2, 0)
efecto('campanillas', b + .02, -17, .2, 3, dura=.7, sale=.4)
efecto('suspiro_hombre', F(fin('moving')) - .22, -13, -.2, 1, dura=.45, sale=.2)
# el físico: apunta, se ríe… y se le cae el estómago
cruje(E['S19'] + 2, -13, .1, -4)
efecto('lapiz_escribe', F(di('physicist')) - .05, -11, .2, 1, dura=.7, sale=.15)
pasa(E['S19'] + 30, -13, .2)
cruje(E['S19'] + 44, -12, -.2, -6)
efecto('risa_hombre', F(di('knowing')) + .1, -13, -.1, 3, dura=.9, sale=.3)
pasa(E['S20'] + 3, -10, -.3)
efecto('desague', F(di('stomach', 1)), -8, 0, -5)
efecto('grito_hombre', F(di('dropped')) + .02, -9, 0, 3, dura=.75, sale=.3)
efecto('silbido_largo', F(di('dropped')), -9, 0, -8, dura=.9, sale=.4)
# vueltas y más vueltas… y silencio: un suspiro y grillos
for k, f in enumerate((E['S21'] + 5, E['S21'] + 17, E['S21'] + 28)):
    pasa(f, -9, (-.4, .4)[k % 2], -2 + k)
cruje(E['S21'] + 8, -10, .2, -6)
efecto('sorpresa_hombre', F(E['S21']) + .1, -11, -.3, 3)
efecto('oh_hombre', F(di('escape')) + .1, -11, .3, 4)
efecto('suspiro_hombre', F(CIERRA) + .1, -9, 0, 0, dura=.7, sale=.3)
efecto('grillos', F(CIERRA) + .03, -20, .2, 0, dura=F(ABRE) - F(CIERRA) - .05, sale=.05)
# los abre
efecto('silbido_aire2', F(ABRE) - .08, -8, 0, -2)
efecto('sorpresa_hombre', F(di('it', 1)), -8, 0, -2)
pasa(di('still', 1), -9, .3)
efecto('grito_hombre', F(di('works')) + .03, -10, 0, 0, dura=.7, sale=.3)
cruje(di('still', 1) + 2, -10, .2, -5)
# la Oktoberfest: la gente canta, chocan jarras y la bruja se ríe
t = F(E['S24'])
efecto('silbido_largo', t - .12, -15, 0, -3, dura=.8, sale=.3)
efecto('viva_grupo', t, -13, -.2, 0, dura=2.6, sale=.9)
efecto('copas', F(di('ride')), -11, .4)
efecto('copas2', F(di('oktoberfest')) + .3, -12, -.3, 1)
efecto('risa_bruja2', F(fin('oktoberfest')) - .02, -11, .1, 0, dura=.7, sale=.3)
efecto('copas', F(di('next', 1)) + .05, -13, -.3, -1)
# el sombrero del bávaro acaba de tapadera
efecto('burbujas', F(HAT) - .3, -13, -.4, -4)
efecto('silbido_suave', F(HAT) - .02, -6, -.3, 5)
efecto('silbido_largo', F(HAT) + .08, -9, -.1, 5, dura=.6, sale=.2)
efecto('silbido_suave', F(CHOF) - .32, -10, 0, -4)
efecto('plop_3', F(CHOF) - .01, -2, 0, -3)
efecto('agua_2', F(CHOF), -4, 0, 1, dura=.8, sale=.35)
efecto('risa_mujeres', F(CHOF) + .22, -8, .4, 0, dura=.95, sale=.35)
efecto('risas_tres', F(CHOF) + .3, -15, -.4, 0, dura=.85, sale=.35)
efecto('oh_hombre', F(CHOF) + .12, -11, -.4, -3)

# ---- el sonido de cada sitio, muy bajo
CAMA = {'paseomar': ('mar', -1), 'trenesc': ('metro_ambiente', -2), 'oktober': ('taberna', 2)}
ambiente(CAMA)
mezclar(8.0)
