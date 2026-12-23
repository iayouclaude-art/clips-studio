# Banda sonora de «This Christmas Tree Was a Military Trap», con instrumentos GRABADOS y sonidos reales (CC0).
#   /opt/voz/venv/bin/python audio/banda_arbol.py src/videos/arbol out/arbol/mezcla.wav
# Todo sale de una melodía navideña propia en sol mayor (si la sol la re | mi sol si la sol). La misma melodía es el gancho, crece con el
# árbol, estalla en «Merry Christmas!», se vuelve charanga colombiana cuando salen de la selva, caja de música con las fotos de bebé y
# canción de cuna con la mamá. Entre medias: cumbia, marcha de helicópteros y puntillas. El final entra en el primer compás (bucle).
from banda_comun import *  # noqa: F401,F403

F = lambda f: f / FPS  # noqa: E731  segundo de un cuadro
RESONANCIA.update(jungla=0.2, selvaire=0.3, guerra=0.2, agencia=0.12, salida=0.12, rio=0.34, pueblo=0.12, sendero=0.16)
# capas nuevas: cascabeles, celesta, arpa, marimba, caja de música, campanas y guacharaca (las del banco, siempre detrás de instrumentos grabados)
MESA.update(cascabel=(-13.0, 0.25, 0.35), celesta=(-7.0, 0.2, 0.45), arpa=(-6.0, -0.3, 0.45), marimba=(-6.0, 0.2, 0.3), cajita=(-3.0, 0.1, 0.5),
            tubos=(-7.0, 0.1, 0.6), guitarra=(-6.0, 0.25, 0.25), guacha=(-15.0, 0.3, 0.12), conga=(-8.0, -0.22, 0.16), palos=(-11.0, 0.25, 0.3))
CAPA_GOLPE.update(platillo_crece_medio='platos', cascabeles='cascabel', pandereta_agita='guacha', conga='conga', tumba='conga', claves='palos')

G_ = {'G': (43, (59, 62, 67)), 'D/F#': (42, (57, 62, 66)), 'Em': (40, (59, 64, 67)), 'D': (38, (57, 62, 66)), 'G/B': (47, (59, 62, 67)), 'C': (36, (60, 64, 67)),
      'G/D': (38, (59, 62, 67)), 'D7': (38, (60, 62, 66)), 'Am': (45, (60, 64, 69)), 'B7': (47, (57, 63, 66))}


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


def cama_cuerda(c, t, d, notas, f=.42):
    for m in notas:
        largo(c, 'chelos' if m < 55 else 'violas' if m < 62 else 'violines2', t, m, d, f)


def madera(c, inst, t, m, d, f=.6, capa=None):
    """viento: corto si dura poco, tenido si dura más"""
    if d <= .3 and inst != 'oboe':
        c.pon(inst + '_stac', t, m, d, f, capa=capa or inst)
    else:
        c.pon(inst, t, m, d, f, capa=capa or inst, suelta=.12, legato=True)


def lamento(c, t, d, f=.75, a=56, b=54):
    """«gua, guaaa»: trombón y fagot que se caen, para los chistes"""
    c.pon('trombon', t, a, d * .45, f * .6, capa='trombones', suelta=.08)
    c.pon('trombon', t + d * .45, b, d * .75, f * .6, capa='trombones', suelta=.2)
    c.pon('fagot_stac', t, a - 12, d * .4, f * .6, capa='fagot')
    c.pon('fagot_stac', t + d * .45, b - 12, d * .5, f * .6, capa='fagot')


def chispas(c, t, notas, paso, f=.55, d=.9, capa='glock'):
    """arpegio de campanillas (glock grabado y celesta detrás)"""
    for k, m in enumerate(notas):
        if capa == 'glock' and 79 <= m <= 108:
            c.pon('glock', t + k * paso, m, d, f)
        c.toca('celesta', 8, t + k * paso, d, m, f)


def cascabeleo(c, t, q, n, f=.5):
    """cascabeles de trineo en corcheas, más fuertes en los tiempos"""
    for k in range(int(n * 2)):
        c.golpe('cascabeles', t + k * q / 2, f if k % 2 == 0 else f * .68)


# ================================================================================================ la partitura
# (tiempo, duración, nota): la melodía del árbol, dos frases
TEMA = [(0, .95, 83), (1, .45, 81), (1.5, .45, 79), (2, .95, 81), (3, .95, 74), (4, .45, 76), (4.5, .45, 79), (5, .45, 83), (5.5, .45, 81), (6, 1.4, 79)]
ARMO = [(0, 'G'), (1, 'D/F#'), (1.5, 'Em'), (2, 'D'), (3, 'G/B'), (4, 'C'), (5, 'G/D'), (5.5, 'D7'), (6, 'G')]

# ---- A · gancho: la melodía entera con cascabeles; en «military» se nubla y en «trap!» el golpe
q = F(52) / 4.5
c = Pieza('A la trampa', 0.0, F(63))
for b, d, m in TEMA[:4]:
    c.unisono(b * q, m, d * q, .74, con=('violines', 'violines2'))
    madera(c, 'flauta', b * q, m, d * q, .6)
    chispas(c, b * q, (m,), 0, .7)
    c.pon('trompa' if d > .5 else 'trompa_stac', b * q, m - 24 + 12, d * q, .5, capa='trompas', suelta=.12)
for b, a in ARMO[:4]:
    bm, ac = G_[a]
    pizz(c, b * q, bm, .8)
    c.pon('tuba_stac', b * q, bm, .2, .55, capa='tubas')
    for m in ac:
        c.arco('violas', (b + .25 if b in (1, 1.5) else b + .5) * q, m, .12, .5)
cascabeleo(c, 0.0, q, 3, .6)
c.golpe('platillo_palo', 0.0, .4)
c.golpe('triangulo', 0.0, .6)
for m, d in ((75, .95), ):
    c.unisono(3 * q, m, d * q, .8, con=('violines', 'violines2', 'violas'))
c.unisono(4 * q, 74, .45 * q, .82, con=('violines', 'violines2', 'violas'))
bajo(c, 3 * q, 39, .9 * q, .8, corto=False)
bajo(c, 4 * q, 38, .42 * q, .85)
for m in (51, 58, 63):
    c.pon('trompa', 3 * q, m, .9 * q, .65, capa='trompas', suelta=.12, legato=True)
c.ritmo(3 * q, q, {'caja': [(0, .7), (.5, .4), (.75, .45), (1, .75), (1.25, .5)]}, 1.4)
c.redoble(3 * q, 4.5 * q - .02, 38, .2, .75)
c.acorde(4.5 * q, (31, 43, 50, 55, 58, 62, 67, 70, 74), .32, .95, timbal=43, plato=.65)
bajo(c, 4.5 * q, 31, .3, .95)
c.golpe('gong', 4.5 * q, .3)
c.tremolo(4.5 * q + .1, F(63) + .02, (55, 58, 64), .3, .55)
c.aj.update(platos=-3, trompas=-1, glock=1)
c.lista(1.5)

# ---- B · «But there's no bomb»: tictac de la cuerda pulsada mientras corta el cable; «Just lights!» se enciende todo
t = F(63)
LUZ = F(100)
q = (LUZ - t) / 3
c = Pieza('B no hay bomba', t, F(125), cola=1.1, antes=.1)
for k in range(6):
    pizz(c, t + k * q / 2, (43, 50)[k % 2], .55 + .04 * k)
    c.golpe('claves', t + k * q / 2, .42 if k % 2 == 0 else .28)
for k, m in enumerate((62, 63, 64, 66)):
    madera(c, 'clarinete', t + (1 + k * .5) * q, m, .2, .45)
c.tremolo(t + .1, LUZ - .03, (61, 67, 70), .18, .75)
c.redoble(t + q, LUZ - .02, 43, .06, .5)
c.acorde(LUZ, (43, 50, 55, 59, 62, 67, 71, 74, 79), .6, .8, timbal=43, plato=.45)
bajo(c, LUZ, 43, .55, .75, corto=False)
chispas(c, LUZ + .02, (67, 71, 74, 79, 83, 86, 91, 95), .05, .7)
for k, m in enumerate((55, 59, 62, 67, 71, 74, 79, 83)):
    c.toca('arpa', 46, LUZ + k * .04, 1.2, m, .7)
cascabeleo(c, LUZ, .3, 2.6, .6)
c.golpe('triangulo', LUZ, .6)
for b, m in ((.36, 79), (.52, 83), (.68, 86)):
    madera(c, 'flauta', LUZ + b, m, .14, .55)
c.aj.update(platos=-2)
c.lista(-.5)

# ---- C · Colombia: cumbia propia en mi menor (flauta y clarinete, acordeón a contratiempo, congas y guacharaca)
t = F(125)
q = (F(212) - t) / 5
c = Pieza('C cumbia', t, F(212), cola=1.0, antes=.1)
MEL = [(0, .22, 76), (.25, .22, 79), (.5, .45, 83), (1, .22, 81), (1.25, .22, 79), (1.5, .45, 81), (2, .22, 83), (2.25, .22, 81), (2.5, .45, 79), (3, .22, 78), (3.25, .22, 76),
       (3.5, .45, 78), (4, .3, 76), (4.5, .22, 79), (4.75, .22, 78)]
for b, d, m in MEL:
    madera(c, 'flauta', t + b * q, m + 12 if m < 78 else m, d * q, .72)
    madera(c, 'clarinete', t + b * q, m - 12, d * q, .68)
    if b in (0, .5, 1.5, 2, 2.5, 3.5, 4):
        c.toca('marimba', 12, t + b * q, .4, m - 12, .6)
for b, m in ((0, 40), (.75, 47), (1, 45), (1.75, 40), (2, 43), (2.75, 50), (3, 47), (3.75, 42), (4, 40), (4.5, 43)):
    pizz(c, t + b * q, m, .82)
    if b == int(b):
        c.pon('tuba_stac', t + b * q, m, .2, .6, capa='tubas')
for b, ac in ((0, (59, 64, 67)), (1, (60, 64, 69)), (2, (59, 62, 67)), (3, (57, 63, 66)), (4, (59, 64, 67))):
    for x in (.5, .75) if b < 4 else (.5,):
        for m in ac:
            c.toca('acordeon', 21, t + (b + x) * q, .13, m, .62)
        c.pon('trompa_stac', t + (b + x) * q, ac[1], .1, .42, capa='trompas')
c.ritmo(t, q, {'bombo': [(0, .7), (1.5, .45), (2, .7), (3.5, .5)], 'tumba': [(.5, .55), (.75, .5), (1.5, .6), (2.5, .55), (2.75, .5), (3.5, .6), (3.75, .45)],
               'conga': [(1, .55), (1.75, .4), (3, .55)], 'claves': [(1, .45), (3, .45)],
               'pandereta_agita': [(k + x, f) for k in range(4) for x, f in ((0, .5), (.5, .7), (.75, .5))]}, 5)
c.aj.update(acordeon=-7, trompas=-3, tubas=-2)
c.lista(.5)

# ---- D · el arbusto que anda: fagot y cuerda pulsada, una nota por paso del soldado
t = F(212)
PASO = [F(218.2 + 8.727 * k) for k in range(5)]
c = Pieza('D el arbusto', t, F(254), cola=.8, antes=.1)
for m in (52, 59):
    largo(c, 'chelos' if m < 55 else 'violas', t + .05, m, F(254) - t - .15, .3, .6)
for k, m in enumerate((40, 43, 45, 46, 47)):
    pizz(c, PASO[k], m, .78)
    c.pon('fagot_stac', PASO[k], m, .16, .75, capa='fagot')
    if k < 4:
        pizz(c, PASO[k] + .145, (67, 70, 72, 73)[k], .5)
        c.golpe('claves', PASO[k] + .145, .34)
        madera(c, 'clarinete', PASO[k] + .145, (67, 70, 72, 73)[k], .1, .45)
c.lista(-1.5)

# ---- E · «the government calls…»: cuerda baja muy seria bajo el teléfono; gira el sillón y entra el publicista con jazz de anuncio
t = F(254)
GIRO, TIO = F(289), F(303)
c = Pieza('E la llamada', t, F(327), cola=.8, antes=.1)
for k in range(4):
    m = (40, 40, 47, 40)[k]
    c.arco('chelos', t + k * .27, m + 12, .16, .55)
    c.arco('bajos', t + k * .27, m, .16, .55)
    c.pon('fagot_stac', t + k * .27, m, .14, .42, capa='fagot')
c.golpe('caja', t + .27, .3)
c.golpe('caja', t + .81, .3)
c.tremolo(F(270), GIRO + .02, (59, 64, 66), .2, .7)
for k in range(12):  # el sillón gira: clarinete que se resbala hacia arriba
    c.pon('clarinete_stac', GIRO + k * (TIO - GIRO) / 12, 64 + (k * 19) // 11, .07, .5 + .02 * k, capa='clarinete')
for k, m in enumerate((55, 59, 62, 66, 69, 71, 74, 78, 81, 83)):
    c.toca('arpa', 46, GIRO + .04 + k * .042, .9, m, .6)
q = (F(327) - TIO) / 3
for b, m in ((0, 43), (.5, 47), (1, 50), (1.5, 52), (2, 53), (2.5, 54)):
    pizz(c, TIO + b * q, m, .82)
for b in (1, 2):
    c.toca('palmas', 0, TIO + b * q, .3, 39, .75, bateria=True)
for k in range(6):
    c.golpe('platillo_palo', TIO + (k // 2 + (0 if k % 2 == 0 else .66)) * q, .42 if k % 2 == 0 else .3)
for b, ac in ((0, (59, 64, 69)), (1.5, (62, 67, 71, 76))):  # «guy!»
    for m in ac:
        c.pon('trompeta_stac' if m >= 60 else 'trombon_stac', TIO + b * q, m, .16, .66, capa='trompetas' if m >= 60 else 'trombones')
for b, d, m in ((.33, .3, 79), (.66, .3, 82), (1, .4, 83), (2, .3, 81), (2.33, .3, 79), (2.66, .3, 76)):
    madera(c, 'clarinete', TIO + b * q, m, d * q, .62)
c.aj.update(clarinete=1, metal=-2)
c.lista(-.5)

# ---- F · el plan: dos pasitos, «Don't shoot» con un no de trombón, y la palabra «homesick» como una nana
t = F(327)
NO, NANA = F(346), F(368)
c = Pieza('F el plan', t, F(400), cola=1.0, antes=.1)
for k, m in enumerate((62, 66, 69, 72)):
    pizz(c, t + k * .15, m, .6)
    madera(c, 'clarinete', t + k * .15, m, .1, .5)
pizz(c, t, 50, .7)
pizz(c, t + .3, 45, .7)
c.acorde(NO, (38, 44, 50, 56, 59, 62), .16, .75, timbal=38, plato=.3)
lamento(c, NO + .14, .46, .8, 57, 50)
c.golpe('claves', NO + .55, .4)
q = (F(400) - NANA) / 4
for b, d, m in ((0, .48, 76), (.5, .48, 79), (1, .95, 83), (2, .95, 81), (3, 1, 79)):
    c.unisono(NANA + b * q, m, d * q, .55, con=('violines', 'violines2'))
    madera(c, 'flauta', NANA + b * q, m, d * q, .5)
    chispas(c, NANA + b * q, (m,), 0, .6)
for b, d, ac in ((0, 1, (48, 55, 64)), (1, 1, (50, 59, 67)), (2, 1, (50, 57, 66)), (3, 1, (43, 55, 62, 71))):
    cama_cuerda(c, NANA + b * q, d * q, ac, .45)
    for k, m in enumerate(ac):
        c.toca('arpa', 46, NANA + (b + k * .22) * q, .9, m + (12 if m < 55 else 0), .6)
c.lista(0.0)

# ---- G · los helicópteros: marcha en mi menor que corre bajo las aspas y se corta en seco cuando pisan el suelo
t = F(400)
q = (F(484) - t) / 8
c = Pieza('G los helicópteros', t, F(484), cola=.55, antes=.2)
OST = (40, 40, 43, 40, 45, 40, 46, 47)
for k in range(16):
    m = OST[k % 8]
    f = .6 + .015 * k
    c.arco('chelos', t + k * q / 2, m + 12, .13, f)
    c.arco('bajos', t + k * q / 2, m, .13, f)
    c.arco('violas', t + k * q / 2, m + 24, .12, f - .1)
    if k % 2 == 0:
        c.pon('fagot_stac', t + k * q / 2, m, .13, .5, capa='fagot')
c.ritmo(t, q, {'caja': [(0, .7), (.5, .35), (.75, .4), (1, .55), (1.5, .35), (1.75, .4), (2, .7), (2.5, .4), (3, .55), (3.25, .4), (3.5, .5), (3.75, .45)], 'bombo': [(0, .85), (2, .75), (3, .5)]}, 7.8)
for b, d, m in ((0, .9, 64), (1, .9, 71), (2, .42, 69), (2.5, .42, 67), (3, .9, 71), (4, .9, 76), (5, .42, 74), (5.5, .42, 71), (6, .9, 73), (7, .85, 75)):
    c.pon('trompa' if d > .5 else 'trompa_stac', t + b * q, m, d * q, .8, capa='trompas', suelta=.12)
    c.pon('trombon' if d > .5 else 'trombon_stac', t + b * q, m - 12, d * q, .6, capa='trombones', suelta=.12)
    if b >= 4:
        c.unisono(t + b * q, m + 12, d * q, .75, con=('violines', 'violines2'))
        c.pon('trompeta' if d > .5 else 'trompeta_stac', t + b * q, m, d * q, .6, capa='trompetas', suelta=.12)
for b, m in ((0, 40), (2, 45), (4, 40), (6, 42), (7, 47)):
    c.toca('timbales', 47, t + b * q, .6, m, .8)
c.golpe('plato', t, .55)
c.redoble(t + 6 * q, F(484) - .03, 47, .15, .85)
c.acorde(F(484) - .01, (40, 47, 52, 59, 64, 68, 71), .13, .85, timbal=40)
c.aj.update(trompetas=-2, trombones=-2)
c.lista(1.5)

# ---- G2 · de puntillas… ¡un árbol!
t = F(484)
TA = F(502)
c = Pieza('G2 de puntillas', t + .05, TA + .02, cola=.3, antes=.02)
for k, (f, m) in enumerate(((486.5, 71), (491.5, 74), (496.5, 78))):
    pizz(c, F(f), m, .55)
    c.toca('celesta', 8, F(f), .4, m + 12, .5)
    c.golpe('triangulo', F(f), .3)
c.lista(-3.0)

# ---- H · lo adornan: la melodía entera al trote, con cascabeles; golpe en «seventy-five» y en «two thousand»
q = (F(572) - TA) / 6
t = TA
c = Pieza('H adornan el árbol', t, F(584), cola=.8, antes=.05)
for b, d, m in TEMA:
    c.unisono(t + b * q, m, d * q, .72, con=('violines', 'violines2'))
    chispas(c, t + b * q, (m,), 0, .65)
    if b < 4:
        madera(c, 'flauta', t + b * q, m, d * q, .6)
    else:
        c.pon('trompeta' if d > .5 else 'trompeta_stac', t + b * q, m - 12, d * q, .55, capa='trompetas', suelta=.12)
        madera(c, 'clarinete', t + b * q, m - 12, d * q, .55)
for k, (b, a) in enumerate(ARMO):
    bm, ac = G_[a]
    pizz(c, t + b * q, bm, .8)
    c.pon('tuba_stac', t + b * q, bm if bm >= 34 else bm + 12, .18, .6, capa='tubas')
    fin = ARMO[k + 1][0] if k + 1 < len(ARMO) else 7
    x = b + .5
    while x < fin - .01:
        for m in ac:
            c.arco('violas', t + x * q, m, .11, .52)
            c.pon('trompa_stac', t + x * q, m, .11, .42, capa='trompas')
        x += .5
    cama_cuerda(c, t + b * q, (fin - b) * q - .02, ac[:2], .3)
cascabeleo(c, t, q, 6, .55)
c.acorde(TA, (43, 55, 59, 62, 67, 71, 74, 79), .3, .8, timbal=43, plato=.4)
for f, m in ((520, 40), (548, 48)):  # las dos cifras
    c.golpe('bombo', F(f), .85)
    c.toca('timbales', 47, F(f), .7, m, .85)
    c.golpe('plato', F(f), .3)
c.ritmo(t, q, {'caja': [(1, .35), (3, .4), (3.5, .3)], 'bombo': [(0, .5), (2, .45)]}, 6)
chispas(c, F(572), (91, 86, 88, 83, 86, 79, 83, 79), .05, .5)
c.aj.update(trompas=-3, platos=-3)
c.lista(.5)

# ---- I · el sensor: todo se calla menos dos notas de puntillas y un hilo de violines
t = F(584)
c = Pieza('I el sensor', t, F(611), cola=.6, antes=.05)
for f, m in ((584, 43), (590, 46), (595, 49), (600, 46)):
    pizz(c, F(f), m, .65)
    c.pon('fagot_stac', F(f), m, .14, .5, capa='fagot')
c.tremolo(t + .05, F(604), (61, 67), .15, .55)
c.pon('glock', F(604), 97, .7, .6)
c.golpe('triangulo', F(604), .45)
pizz(c, F(604), 43, .7)
c.lista(-2.5)

# ---- J · «Now you're a rebel»: paso de ladrón y, dentro del casco, casi nada; un suspiro de silencio antes de la luz
t = F(611)
MERRY = F(687)
c = Pieza('J a oscuras', t, MERRY - .05, cola=.02, antes=.05)
for f, m, m2 in ((611, 40, None), (616, None, 71), (621, 47, None), (627, None, 70), (632, 40, None), (638, 43, None), (644, None, 67), (650, 42, None), (656, 40, None)):
    if m:
        pizz(c, F(f), m, .62)
        c.pon('fagot_stac', F(f), m, .15, .5, capa='fagot')
    else:
        pizz(c, F(f), m2, .45)
        c.golpe('claves', F(f), .28)
largo(c, 'chelos', F(638), 40 + 12, F(684) - F(638), .28, .6)
c.tremolo(F(652), F(684), (59, 64, 66), .12, .62)
c.tremolo(F(666), F(684), (71, 75), .1, .6)
for k in range(3):  # el corazón
    for x, f_ in ((0, .5), (.17, .34)):
        c.golpe('tambor_grave', F(656) + k * .34 + x, f_)
c.lista(-3.5)

# ---- K · «Merry Christmas!»: la orquesta entera, campanas, coro y cascabeles
t = MERRY
q = F(14)
c = Pieza('K ¡feliz Navidad!', t, F(729), cola=1.6, antes=.02)
for b, d, m in TEMA[:4]:
    c.unisono(t + b * q, m, d * q, .92, con=('violines', 'violines2', 'violas'))
    c.pon('trompeta' if d > .5 else 'trompeta_stac', t + b * q, m - 12, d * q, .85, capa='trompetas', suelta=.14)
    c.pon('trompa' if d > .5 else 'trompa_stac', t + b * q, m - 12, d * q, .8, capa='trompas', suelta=.14)
    c.pon('flautin_stac', t + b * q, m + 12, d * q, .45, capa='flautin')
    chispas(c, t + b * q, (m,), 0, .85)
    c.toca('tubos', 14, t + b * q, 1.6, m - 12, .85)
for b, d, a in ((0, .97, 'G'), (1, .48, 'D/F#'), (1.5, .48, 'Em'), (2, .97, 'D')):
    bm, ac = G_[a]
    bajo(c, t + b * q, bm, d * q, .85, corto=False)
    for m in ac:
        c.toca('coro', 52, t + b * q, d * q + .05, m, .8)
        c.toca('coro', 52, t + b * q, d * q + .05, m + 12, .7)
        c.arco('violas', t + b * q, m, d * q, .7)
c.acorde(t, (31, 43, 50, 55, 59, 62, 67, 71, 74, 79), .5, .98, timbal=43, plato=.75)
for k, m in enumerate((43, 47, 50, 55, 59, 62, 67, 71, 74, 79, 83, 86, 91)):
    c.toca('arpa', 46, t + k * .032, 1.4, m, .8)
cascabeleo(c, t, q, 3, .75)
for b, m in ((1, 42), (1.5, 40), (2, 38), (2.5, 38)):
    c.toca('timbales', 47, t + b * q, .6, m, .8)
c.golpe('bombo', t + 2 * q, .7)
c.redoble(t + 2 * q, F(729) - .02, 38, .2, .6)
c.golpe('triangulo', t, .7)
c.aj.update(tubos=1, platos=-1, coro=1)
c.lista(3.0)

# ---- L · el cartel: la segunda frase, mucho más suave; una campanilla por cada palabra que se enciende
t = F(729)
c = Pieza('L el cartel', t, F(825), cola=1.4, antes=.15)
for f, d, m in ((729, 13, 74), (743, 6.5, 76), (750, 6.5, 79), (757, 6.5, 83), (764, 6.5, 81), (771, 6.5, 79), (778, 6.5, 74), (785, 6.5, 76), (792, 6.5, 79), (799, 6, 83), (805, 5, 81), (810, 14, 79)):
    c.unisono(F(f), m, d / FPS, .5 if f < 771 else .42 if f < 810 else .26, con=('violines', 'violines2'))
    if f < 771:
        madera(c, 'flauta', F(f), m, d / FPS, .45)
        c.pon('trompa', F(f), m - 12, d / FPS, .4, capa='trompas', suelta=.14, legato=True)
    else:
        madera(c, 'oboe', F(f), m, d / FPS, .42)
for f, z, a in ((729, 743, 'G/B'), (743, 757, 'C'), (757, 764, 'G/D'), (764, 771, 'D7'), (771, 785, 'Em'), (785, 799, 'C'), (799, 805, 'G/D'), (805, 810, 'D7'), (810, 826, 'G')):
    bm, ac = G_[a]
    d = (z - f) / FPS
    largo(c, 'bajos', F(f), bm, d, .4, .8)
    cama_cuerda(c, F(f), d, (bm + 12,) + ac, .4)
    for m in ac:
        c.toca('coro', 52, F(f), d + .04, m, .55)
    for k, m in enumerate((bm + 12,) + ac):
        c.toca('arpa', 46, F(f) + k * .07, 1.0, m + 12, .5)
for f, m in zip((752, 756, 765, 770, 775, 780, 794, 799, 804, 810), (86, 88, 91, 86, 88, 91, 86, 91, 93, 95)):
    if f < 810:  # en «home» solo queda el acorde: la voz baja mucho
        c.pon('glock', F(f), m, 1.0, .45)
        c.toca('celesta', 8, F(f), .8, m - 12, .45)
cascabeleo(c, t, F(14), 3, .4)
c.golpe('triangulo', F(819), .4)
c.aj.update(coro=-1, trompas=-2, glock=-3, oboe=-2)
c.lista(-2.0)

# ---- M · «three hundred thirty-one rebels do!»: la melodía hecha charanga de pueblo (papayera): tuba, clarinetes, trompeta y platillos
t = F(825)
q = F(10)
c = Pieza('M la charanga', t, F(901), cola=1.0, antes=.1)
for b, d, m in TEMA + [(7, .4, 83), ]:
    c.unisono(t + b * q, m, min(d, .95) * q, .72, con=('violines', 'violines2'))
    c.pon('trompeta' if d > .5 else 'trompeta_stac', t + b * q, m - 12, min(d, .9) * q, .68, capa='trompetas', suelta=.12)
    for k in (-3 if m not in (79, 74) else -5, -12):
        madera(c, 'clarinete', t + b * q, m + k if k == -12 else m + k, min(d, .9) * q, .6)
    c.pon('xilo', t + b * q, m, .2, .5)
for b, a in ((0, 'G'), (1, 'D/F#'), (2, 'D'), (3, 'G/B'), (4, 'C'), (5, 'G/D'), (6, 'G'), (7, 'G')):
    bm, ac = G_[a]
    bajo(c, t + b * q, bm, .2, .78)
    if b < 7:
        for m in ac:
            c.pon('trombon_stac' if m < 60 else 'trompa_stac', t + (b + .5) * q, m, .11, .5, capa='trombones' if m < 60 else 'trompas')
            c.toca('acordeon', 21, t + (b + .5) * q, .12, m, .55)
for b, m in ((5.5, 38), (6.5, 38)):
    bajo(c, t + b * q, m, .14, .7)
c.ritmo(t, q, {'bombo': [(0, .8), (1, .5), (2, .75), (3, .55)], 'caja': [(.5, .45), (1.5, .45), (1.75, .35), (2.5, .5), (3.5, .5), (3.75, .4)], 'plato_corto': [(.5, .3), (2.5, .3)],
               'tumba': [(.5, .45), (1.5, .5), (2.5, .5), (3.25, .4), (3.5, .5)], 'pandereta_agita': [(k / 2, .6 if k % 2 else .4) for k in range(8)]}, 7.2)
cascabeleo(c, t, q, 7, .5)
c.golpe('plato', F(861), .4)
c.acorde(F(885), (43, 50, 55, 59, 62, 67, 71, 74, 79), .28, .88, timbal=43, plato=.5)  # «do!»
c.acorde(t + 7 * q, (43, 50, 55, 59, 62, 67, 71, 74, 79, 83), .15, .85, timbal=43, plato=.35)
c.aj.update(acordeon=-5, clarinete=1, platos=-3, trompetas=-1)
c.lista(0.0)

# ---- N · el río de bolas de luz: vals de celesta y arpa
t = F(901)
q = (F(992) - t) / 6
c = Pieza('N el río', t, F(992), cola=1.2, antes=.2)
for b, d, m in ((0, 1.45, 83), (1.5, .48, 81), (2, .95, 79), (3, 1.45, 81), (4.5, .48, 83), (5, 1.0, 79)):
    c.unisono(t + b * q, m, d * q, .5, con=('violines', 'violines2'))
    madera(c, 'flauta', t + b * q, m, d * q, .5)
    c.toca('celesta', 8, t + b * q, 1.0, m, .7)
    c.toca('celesta', 8, t + b * q, 1.0, m + 12, .5)
for b, d, bm, ac in ((0, 2, 43, (59, 62, 67)), (2, 1, 40, (59, 64, 67)), (3, 1, 45, (60, 64, 69)), (4, 1, 38, (60, 62, 66)), (5, 1, 43, (59, 62, 67))):
    largo(c, 'bajos', t + b * q, bm, d * q, .4, .8)
    cama_cuerda(c, t + b * q, d * q, (bm + 12, ac[0], ac[1]), .38)
    for x in range(d):
        for k, m in enumerate((bm + 12, ac[0], ac[1], ac[2], ac[1] + 12, ac[2] + 12)):
            c.toca('arpa', 46, t + (b + x + k / 6) * q, 1.1, m, .62 - .03 * k)
for k, f in enumerate((906, 912, 919, 926, 941, 946, 955, 966, 972)):
    c.pon('glock', F(f), (91, 98, 95, 93, 98, 91, 95, 98, 91)[k], .9, .4)
c.golpe('triangulo', F(956), .35)
for m in (55, 59, 62):
    c.pon('trompa', F(961), m, F(990) - F(961), .35, capa='trompas', suelta=.2, legato=True)
c.lista(-1.0)

# ---- O · el arma secreta: redoble muy serio, la maleta se abre con un «aah» de coro… ¡una chancla!, y pasodoble para mamá
t = F(992)
MAMA = F(1020)
c = Pieza('O el arma secreta', t, F(1046), cola=.8, antes=.1)
for f, m in ((992, 40), (995, 40), (998, 41), (1001, 40)):
    z = .7 if f > 992 else .32
    c.arco('chelos', F(f), m + 12, .1, z)
    c.arco('bajos', F(f), m, .1, z)
    c.golpe('caja', F(f), .45 if f > 992 else .12)  # el primero cae en la «B» de «But»
c.redoble(t, F(1004) - .02, 40, .12, .6)
for m in (52, 59, 64, 68, 71, 76):
    c.toca('coro', 52, F(1004), .42, m, .85)
    if m >= 59:
        largo(c, 'violines2' if m >= 62 else 'violas', F(1004), m, .4, .5)
for k, m in enumerate((76, 80, 83, 88, 92, 95)):
    c.pon('glock', F(1004) + k * .035, m if m >= 79 else m + 12, .8, .6)
    c.toca('arpa', 46, F(1004) + k * .035, .8, m, .7)
c.tremolo(F(1012), MAMA - .02, (59, 65, 68), .25, .9)
c.redoble(F(1012), MAMA - .02, 40, .2, .8)
q = (F(1046) - MAMA) / 3
for b, d, m in ((0, .65, 76), (.75, .2, 77), (1, .3, 79), (1.33, .3, 77), (1.67, .3, 76), (2, .8, 77)):
    c.pon('trompeta' if d > .5 else 'trompeta_stac', MAMA + b * q, m, d * q, .82, capa='trompetas', suelta=.1)
    c.pon('trompeta' if d > .5 else 'trompeta_stac', MAMA + b * q, m - 4 if m != 77 else m - 5, d * q, .6, capa='trompetas', suelta=.1)
    c.arco('violines', MAMA + b * q, m, d * q, .7)
for b, bm, ac in ((0, 40, (56, 59, 64)), (1, 41, (57, 60, 65)), (2, 41, (57, 60, 65)), (2.67, 40, (56, 59, 64))):
    bajo(c, MAMA + b * q, bm, .2, .82)
    for x in (0, .5) if b < 2.5 else (0,):
        for m in ac:
            c.arco('violas' if m < 62 else 'violines2', MAMA + (b + x) * q, m, .1, .65)
            c.toca('guitarra', 24, MAMA + (b + x) * q + (m - 56) * .003, .4, m, .8)
for b, f_ in ((0, .7), (.5, .4), (.67, .45), (.83, .5), (1, .7), (1.5, .4), (1.67, .45), (1.83, .5), (2, .7), (2.33, .45), (2.67, .8)):
    c.golpe('claves', MAMA + b * q, f_)
    if f_ >= .7:
        c.toca('palmas', 0, MAMA + b * q, .3, 39, .8, bateria=True)
c.golpe('plato', MAMA, .4)
c.toca('timbales', 47, MAMA, .6, 40, .85)
c.aj.update(platos=-2)
c.lista(.5)

# ---- P · «moms fight dirty»: habanera traviesa; cada foto de bebé, un pellizco; y la melodía en caja de música por toda la selva
t = F(1046)
q = F(10)
FOTO1, FOTO2, TODA = F(1086), F(1096), F(1106)
c = Pieza('P las fotos de bebé', t, F(1135), cola=1.0, antes=.05)
for b, m in ((0, 40), (.75, 47), (1, 52), (1.5, 47), (2, 40), (2.75, 46), (3, 47), (3.5, 42)):
    pizz(c, t + b * q, m, .78)
    if b == int(b):
        c.pon('fagot_stac', t + b * q, m, .14, .6, capa='fagot')
for b, d, m in ((0, .45, 76), (.5, .2, 75), (.75, .2, 76), (1, .45, 79), (1.5, .45, 78), (2, .45, 76), (2.5, .2, 75), (2.75, .2, 76), (3, .45, 71), (3.5, .45, 74)):
    madera(c, 'clarinete', t + b * q, m, d * q, .68)
    pizz(c, t + b * q, m, .5)
for b in (.5, 1.5, 2.5, 3.5):
    c.golpe('claves', t + b * q, .36)
for t0, ac, bm in ((FOTO1, (62, 67, 71, 79), 43), (FOTO2, (64, 69, 73, 81), 45)):
    for m in ac:
        c.pon('xilo', t0, m + 12, .3, .75)
        c.pon('trompeta_stac' if m >= 60 else 'trombon_stac', t0, m, .13, .6, capa='trompetas')
        pizz(c, t0, m, .75)
    bajo(c, t0, bm, .16, .8)
    c.golpe('triangulo', t0, .55)
    c.golpe('caja', t0, .45)
    for k in range(3):
        madera(c, 'flauta', t0 + .13 + k * .055, ac[-1] + (5, 4, 0)[k], .06, .5)
for b, d, m in ((0, .48, 83), (.5, .23, 81), (.75, .23, 79), (1, .48, 81), (1.5, .48, 74), (2, .23, 76), (2.25, .23, 79), (2.5, .23, 83), (2.75, .23, 81)):
    c.toca('cajita', 10, TODA + b * q, .9, m + 12, .85)
    c.toca('celesta', 8, TODA + b * q, .7, m, .7)
    c.pon('glock', TODA + b * q, m + 12, .6, .5)
    pizz(c, TODA + b * q, m, .5)
for b, bm in ((0, 43), (.5, 42), (1, 38), (1.5, 47), (2, 48), (2.5, 50)):
    pizz(c, TODA + b * q, bm, .7)
    c.pon('fagot_stac', TODA + b * q, bm, .12, .45, capa='fagot')
cascabeleo(c, TODA, q, 2.8, .45)
c.aj.update(trompetas=-3)
c.lista(-.5)

# ---- Q · se ríen de las fotos (chin-pún de xilófono) y, de golpe, él se ve a sí mismo: solo queda la caja de música
t = F(1135)
ES = F(1177)
q = (ES - t) / 4
c = Pieza('Q ¿quiénes son?', t, ES, cola=.35, antes=.1)
for b, m in ((0, 43), (1, 38), (2, 43)):
    pizz(c, t + b * q, m, .78)
    c.pon('tuba_stac', t + b * q, m, .15, .7, capa='tubas')
    c.pon('fagot_stac', t + b * q, m, .15, .6, capa='fagot')
    for m2 in (59, 62, 67):
        pizz(c, t + (b + .5) * q, m2, .5)
        c.pon('clarinete_stac', t + (b + .5) * q, m2, .1, .5, capa='clarinete')
    c.golpe('platillo_palo', t + (b + .5) * q, .35)
for b, m in ((0, 79), (.5, 83), (1, 81), (1.25, 83), (1.5, 81), (2, 79), (2.5, 76)):
    c.pon('xilo', t + b * q, m, .16, .68)
    c.pon('flautin_stac', t + b * q, m + 12, .12, .4, capa='flautin')
    madera(c, 'flauta', t + b * q, m, .12, .5)
lamento(c, F(1165) - .02, .42, .6, 55, 52)
c.lista(0.0)

c = Pieza('Q2 él mismo', ES, F(1233), cola=.7, antes=.1)
c.tremolo(ES - .02, ES + .5, (64, 68, 73), .55, .12)
pizz(c, ES, 40, .8)
largo(c, 'chelos', ES + .1, 52, F(1231) - ES - .1, .3, .6)
largo(c, 'violas', ES + .5, 59, F(1231) - ES - .5, .28, .5)
for f, m in ((1187, 83), (1194, 81), (1201, 79), (1209, 81), (1221, 74)):
    c.toca('cajita', 10, F(f), 1.4, m + 12, .85)
    c.toca('celesta', 8, F(f), 1.2, m, .55)
for f, f_ in ((1196, .7), (1201, .45), (1209, .75), (1214, .5)):
    c.golpe('tambor_grave', F(f), f_)
c.lista(-3.0)

# ---- R · «before you were a rebel, you were my child»: la melodía hecha nana; el chelo canta y en «child» entran todos
t = F(1233)
c = Pieza('R mi niño', t, F(1315), cola=1.6, antes=.25)
NOTAS = [(1233, 13.5, 83), (1247, 6.7, 81), (1254, 6.7, 79), (1261, 13.5, 81), (1275, 4.7, 74), (1280, 8.5, 76), (1289, 13.6, 83), (1303, 6.7, 81), (1310, 7, 79)]
for f, d, m in NOTAS:
    d /= FPS
    largo(c, 'chelos', F(f), m - 24, d, .6, 1.0)
    if f >= 1275:
        c.unisono(F(f), m - 12, d, .5, con=('violines2', 'violas') if m < 80 else ('violines2',))
        madera(c, 'flauta', F(f), m, d, .3)
        c.pon('trompa', F(f), m - 12, d, .36, capa='trompas', suelta=.16, legato=True)
    else:
        largo(c, 'violines2', F(f), m - 12, d, .4, .7)
    c.toca('celesta', 8, F(f), 1.0, m, .5)
for f, z, bm, ac in ((1233, 1247, 43, (59, 62, 67)), (1247, 1254, 42, (57, 62, 66)), (1254, 1261, 40, (59, 64, 67)), (1261, 1275, 45, (60, 64, 69)), (1275, 1289, 48, (60, 64, 67)),
                     (1289, 1303, 38, (59, 62, 67)), (1303, 1310, 38, (60, 62, 66)), (1310, 1317, 43, (59, 62, 67))):
    d = (z - f) / FPS
    largo(c, 'bajos', F(f), bm, d, .42, .8)
    for m in ac[:2]:
        largo(c, 'violas', F(f), m, d, .36, .7)
    for k, m in enumerate((bm if bm >= 43 else bm + 12, ac[0], ac[1], ac[2], ac[1] + 12, ac[2] + 12)[:6 if z - f > 8 else 4]):
        c.toca('arpa', 46, F(f) + k * F(z - f) / (6 if z - f > 8 else 4), 1.2, m, .62)
    if f >= 1289:
        for m in ac:
            c.toca('coro', 52, F(f), d + .04, m, .55)
c.golpe('platillo_crece_medio', F(1289), .25)
c.golpe('triangulo', F(1289), .4)
c.aj.update(platos=-6, coro=-4, trompas=-3, flauta=-3, celesta=-3)
c.lista(-3.0)

# ---- S · «You can hide from an army…»: otra vez de puntillas, con la caja de los soldados muy bajita; algo crece detrás
t = F(1315)
FINAL = F(1347)
q = (FINAL - t) / 4
c = Pieza('S escondido', t, FINAL, cola=.25, antes=.05)
for b, m in ((0, 43), (1, 46), (2, 48), (3, 49)):
    pizz(c, t + b * q, m, .74)
    c.pon('fagot_stac', t + b * q, m, .14, .62, capa='fagot')
    if b < 3:
        pizz(c, t + (b + .5) * q, (67, 70, 73)[b], .46)
        c.golpe('claves', t + (b + .5) * q, .3)
for k in range(8):
    c.golpe('caja', t + k * q / 2, .3 if k % 2 == 0 else .2)
c.tremolo(F(1330), FINAL - .01, (62, 65, 68, 74), .15, .9)
c.redoble(F(1332), FINAL - .01, 43, .1, .7)
c.lista(-1.5)

# ---- T · «…but not from your mom!»: acorde cómico, trombón que se cae con el tirón de oreja, tachán y la carrerilla al principio
t = FINAL
MOM = F(1368)
c = Pieza('T ¡tu mamá!', t, DUR - .02, cola=.05, antes=.05)
c.acorde(t, (31, 43, 49, 55, 58, 61, 67, 70, 73), .22, .9, timbal=43, plato=.45)
lamento(c, t + .2, .44, .85, 58, 53)
for k, m in enumerate((50, 54, 57)):
    pizz(c, MOM - .3 + k * .1, m, .7)
    c.golpe('caja', MOM - .3 + k * .1, .35 + .1 * k)
c.acorde(MOM, (31, 43, 50, 55, 59, 62, 67, 71, 74, 79, 83), .15, .95, timbal=43, plato=.55)
bajo(c, MOM, 43, .16, .9)
chispas(c, MOM, (79, 83, 86, 91), .03, .8)
u0 = DUR - .385
for k, m in enumerate((74, 76, 78)):  # la carrerilla que entra en el primer cuadro
    u = u0 + k * .1284
    c.unisono(u, m, .1, .7 + .05 * k, con=('violines', 'violines2'))
    c.pon('flauta_stac', u, m, .1, .6, capa='flauta')
    chispas(c, u, (m,), 0, .6)
    pizz(c, u, (38, 40, 42)[k], .75)
    c.golpe('cascabeles', u, .5 + .05 * k)
c.aj.update(platos=-2)
c.lista(1.5)

toca()

# ================================================================================================ efectos (grabaciones reales, CC0)
# el gancho: el latigazo de la cámara y los soldados que asoman
efecto('campanillas', 0.0, -17, .2, dura=1.4, sale=.6)
efecto('silbido_aire', F(40), -15, .2, graves=130)
efecto('hojas_2', F(46), -12, .3, dura=.5, sale=.2, agudos=7500)
efecto('hojas_1', F(51), -13, -.1, 2, dura=.45, sale=.2, agudos=7500)
efecto('bip', F(54), -21, -.4, dura=.12)
# el cajón que no era una bomba
for k in range(4):
    efecto('bip', F(64 + 9 * k), -15 + k, .3, 1, dura=.13, sale=.03)
efecto('tijera', F(97), -9, .1, dura=.4)
efecto('clic_1', LUZ, -11, .2)
efecto('campanillas', LUZ - .03, -13, .1, 2, dura=1.6, sale=.8)
# Colombia: guacamayas, y los guerrilleros que envejecen
efecto('guacamaya_1', F(127), -14, -.4, dura=.8, sale=.25)
efecto('guacamaya_2', F(137), -17, .5, dura=.7, sale=.25)
efecto('silbido_suave', F(155) - .1, -19, -.2)
efecto('silbido_suave', F(165) - .1, -19, .2, -1)
efecto('periquito', F(169), -20, .1, 3, dura=.4, sale=.12)
for f, p_, n_ in ((177, -.5, 'hojas_1'), (184, 0, 'hojas_3'), (197, .5, 'hojas_2')):
    efecto(n_, F(f) - .02, -13, p_, dura=.4, sale=.18, agudos=7500)
# el arbusto que anda
for k, u in enumerate(PASO):
    efecto(f'hojas_{1 + k % 3}', u - .02, -13, -.3 + .15 * k, 1, dura=.24, sale=.1, agudos=7500)
    efecto(f'paso_bota_{1 + k}', u, -17, -.3 + .15 * k)
# el teléfono, el sillón y el rotafolio
efecto('telefono_antiguo', F(254) + .02, -12, .15, dura=.8, sale=.4)  # cortado en seco sonaba a fallo: la campana se apaga sola
efecto('clic_2', F(272), -13, .1)
efecto('silbido_aire2', F(290), -16, -.3)
efecto('silbido_aire', F(297), -18, .3, 2, graves=130)
efecto('cojin_1', TIO, -18, 0)
efecto('silbido_suave', F(329), -15, -.2)
efecto('tela_tira', F(329) - .04, -11, -.2)
efecto('papel_pasa', F(345), -13, -.2)
efecto('mazo_1', F(348), -17, -.2, 3, dura=.16)
efecto('sorpresa_hombre2', F(358), -15, .2, dura=.45, sale=.12)
efecto('papel_pasa', F(366), -13, -.2, 1)
efecto('sollozo', F(387), -18, .2, desde=.48, dura=.6, sale=.3)
# los helicópteros, las cuerdas y las botas
efecto('helicoptero_pasa', F(396), -13, -.1, desde=1.6, dura=2.4, sale=1.0)
efecto('helicoptero', F(396), -17, .1, dura=2.75, sale=.5)
efecto('cuerda_1', F(431), -18, -.4, dura=.7, sale=.3, agudos=8000)
efecto('cuerda_2', F(442), -19, .4, dura=.7, sale=.3, agudos=8000)
efecto('cuerpo_cae', F(467), -15, 0, 3, agudos=2500, dura=.3, sale=.12)
efecto('hojas_3', F(467), -15, 0, dura=.35, sale=.15, agudos=7500)
efecto('paso_bota_3', F(471), -13, -.4)
efecto('paso_bota_5', F(474), -13, .4)
efecto('campanillas', TA, -14, .1, dura=1.3, sale=.7)
# setenta y cinco pies, dos mil luces y un sensor
efecto('silbido_largo', F(520) - .1, -17, 0, -3, dura=.7, sale=.3)
for k in range(6):
    efecto(f'clic_{1 + k % 2}', F(550 + 3.1 * k), -19 + k * .5, -.3 + .12 * k, 1 + k * .5)
efecto('interruptor_gordo', F(569), -11, 0, dura=.45, sale=.2)
efecto('oh_hombre', F(570), -16, 0, dura=.4, sale=.12)
efecto('risa_hombre', F(552), -19, .4, dura=1.0, sale=.35)
for f in (585, 594):
    efecto('bip', F(f), -16, 0, dura=.13, sale=.03)
efecto('rana_croa', F(586), -17, -.4)
efecto('clic_1', F(604), -11, 0)
efecto('bip', F(604) + .03, -13, 0, 5, dura=.3, sale=.05)
# de puntillas en la oscuridad
for k, f in enumerate((612, 620, 628, 636)):
    efecto(f'hojas_{1 + k % 3}', F(f), -19, (-1) ** k * .25, -1, dura=.28, sale=.12, agudos=7500)
efecto('hojas_2', F(640), -13, 0, dura=.6, sale=.25, agudos=7500)
efecto('buho', F(647), -17, .5, dura=.9, sale=.3)
efecto('hojas_1', F(663), -16, -.3, dura=.35, sale=.15, agudos=7500)
efecto('palos', F(671), -15, .1, -2, dura=.14)
# ¡luces!
efecto('interruptor_gordo', MERRY - .02, -7, 0, dura=.7, sale=.3)
efecto('campanillas', MERRY + .02, -12, .2, dura=2.4, sale=1.0)
efecto('sorpresa_grupo', F(706), -15, 0, dura=.7, sale=.3)
for k, f in enumerate((752, 756, 765, 770, 775, 780, 794, 799, 804, 810)):
    efecto(f'clic_{1 + k % 2}', F(f) - .03, -25, -.2 + .04 * k)
efecto('sollozo', F(818), -19, .1, desde=.5, dura=.6, sale=.35)
# salen de la selva: vivas, besos y confeti
pasos(F(826), F(860), 3.2, -19, -.3, .1, 'zapatilla')
efecto('viva_grupo', F(860), -14, 0, dura=1.35, sale=.5)
efecto('spray', F(861), -17, -.3, dura=.3, sale=.15)
efecto('palmada_1', F(872), -18, .3, dura=.3)
# el río
for k, f in enumerate((904, 909, 914, 919, 925, 930)):
    efecto(f'plop_{1 + k % 4}', F(f), (-13 if f < 930 else -17) + R.normal(0, 1), -.35 + .13 * k, R.normal(0, 1.5), dura=.4, sale=.15, agudos=6000)
efecto('agua_1', F(941), -21, 0, dura=.8, sale=.4)
efecto('papel_abre', F(971), -19, .1, dura=.3, sale=.12)
efecto('sorbe_mocos', F(986), -17, .1, dura=.3, sale=.1)
# la maleta, la puerta y la chancla
efecto('cojin_2', F(993), -18, 0)
efecto('clic_1', F(999), -12, -.2)
efecto('clic_2', F(1001), -12, .2)
efecto('campanillas', F(1004), -14, 0, 3, dura=.6, sale=.3)
efecto('portazo_grave', F(1015), -8, 0)
efecto('silbido_aire', F(1033) - .1, -13, .2, graves=130)
efecto('palmada_1', F(1037), -15, .2, 1, dura=.25)
# las fotos de bebé
efecto('papel_abre', F(1061), -15, 0, dura=.45, sale=.15)
efecto('risa_bruja', F(1068), -14, 0, desde=.47, dura=.7, sale=.25)
efecto('silbido_suave', FOTO1 - .1, -17)
efecto('bebe_rie', FOTO1, -14, -.1, dura=.75, sale=.25)
efecto('silbido_suave', FOTO2 - .1, -17, 0, 2)
efecto('abeja', FOTO2, -17, .2, dura=.5, sale=.2)
efecto('ninos_risa', TODA, -17, 0, dura=1.1, sale=.5)
efecto('guacamaya_1', F(1121), -17, .5, dura=.6, sale=.25)
# se ríen… hasta que él se reconoce
efecto('risas_tres', F(1135), -17, 0, dura=1.05, sale=.4)
efecto('silbido_aire2', F(1180), -17)
efecto('sorpresa_hombre', F(1194), -11, 0, -1, dura=.6, sale=.2)
efecto('silbido_suave', F(1207), -20, .2, -2)
efecto('sollozo', F(1294), -20, -.1, desde=.3, dura=1.0, sale=.45)
# la patrulla, mamá detrás del arbusto y el tirón de oreja
pasos(F(1316), F(1340), 3.0, -16, -.5, .1, 'bota')
efecto('hojas_2', F(1332), -13, .3, dura=.5, sale=.2, agudos=7500)
efecto('silbido_aire', F(1346) - .1, -14, 0, graves=130)
efecto('ay_hombre', F(1355), -11, .2, dura=.55, sale=.15)

# ---- el sonido de cada sitio, muy bajo
CAMA = {'noche': ('selva_noche', -1), 'dia': ('selva_dia', -1), 'aire': ('selva_dia', -5), 'guerra': ('reloj', -13), 'rio': ('rio_suave', -2), 'pueblo': ('selva_dia', -7), 'poniente': ('grillos', -6)}


def sitio(t):
    if t['lugar'] == 'jungla':
        return 'noche'
    if t['lugar'] == 'sendero':
        return 'poniente' if t['a'] >= 1135 else 'dia'
    if t['lugar'] == 'selvaire':
        return 'aire' if t['a'] < 200 else 'noche'
    if t['lugar'] == 'salida':
        return 'dia'
    return t['lugar']


ambiente(CAMA, sitio)
mezclar(8.0)
