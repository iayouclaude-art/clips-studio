# Banda sonora de «Math Caught These Sumo Wrestlers Cheating», con instrumentos GRABADOS y sonidos reales (CC0).
#   /opt/voz/venv/bin/python audio/banda_sumo.py src/videos/sumo out/sumo/mezcla.wav
# Todo sale de una misma idea: la escala japonesa «in» de re (re mi♭ sol la do), tambores grandes y metal grave que anda como un
# luchador. El tema del principio vuelve en el combate final y su último compás entra en el primero (el vídeo se repite sin salto).
# Melodías originales, salvo el «ña-ña» de patio de colegio (tradicional).
from banda_comun import *  # noqa: F401,F403

F = lambda f: f / FPS  # noqa: E731  segundo de un cuadro
# los cuadros del final (v2), los mismos que usan las tomas y los decorados: src/videos/sumo/final.ts
import re  # noqa: E402
X = {k: int(v) for k, v in re.findall(r'^\s+(\w+): (\d+),', open(os.path.join(DIR, 'final.ts')).read(), re.M)}
CAEN = [X['echados'] + k for k in (3, 13, 24, 35)]  # cada expulsado en el montón
HATILLO = X['echados'] + 44
SUELO = X['cae'] + 16  # la copa toca el suelo
RESONANCIA.update(estadio=0.42, vestuario=0.22, sento=0.5, aula=0.2, prensa=0.24, comisaria=0.14, mates=0.14, torneo=0.06, movil=0.3)

# compases de tambor: (tiempo en negras, fuerza), cada 4 negras
ANDA = {'bombo': [(0, .95), (1.5, .6), (2, .85), (3.5, .55)], 'tumba': [(.5, .35), (.75, .45), (2.5, .4), (2.75, .5), (3, .6)], 'claves': [(1, .4), (3, .45)]}
FIESTA = {'bombo': [(0, .9), (1, .55), (2, .85), (3, .6), (3.5, .5)], 'tumba': [(.5, .45), (.75, .5), (1.5, .4), (2.5, .5), (2.75, .55), (3.5, .5)], 'caja': [(1, .5), (3, .6), (3.75, .35)],
          'triangulo': [(k / 2, .6 if k % 2 else .35) for k in range(8)], 'platillo_palo': [(k / 2, .35) for k in range(8)]}


def bajo(c, t, m, d, f=.75, corto=True, tr=True):
    """el paso del gigante: tuba, contrabajos, chelos y trombón, todos a una"""
    if corto:
        c.pon('tuba_stac', t, max(34, m), d, f, capa='tubas')
        if tr:  # a media fuerza: a toda, cada vibración da un latigazo que se oye como un chasquido
            c.pon('trombon_stac', t, m + 12, d, f * .56, capa='trombones')
    else:
        c.pon('tuba', t, m if m >= 29 else m + 12, d, f, capa='tubas', suelta=.14, legato=True)
        if tr:
            c.pon('trombon', t, m + 12, d, f, capa='trombones', suelta=.14, legato=True)
    c.arco('bajos', t, m, d, f)
    c.arco('chelos', t, m + 12, d, f)


def taiko(c, t, f=.8, m=43):
    """tambor grande: el bombo grabado con el cuerpo del taiko del banco detrás"""
    c.golpe('bombo', t, f)
    c.toca('taiko', 116, t, .6, m, f)


def pizz(c, t, m, f=.65, d=.3, capa='pizz'):
    c.pon(('bajos' if m < 43 else 'chelos' if m < 55 else 'violas' if m < 64 else 'violines') + '_pizz', t, m, d, f, capa='pizzbajo' if m < 50 and capa == 'pizz' else capa)


def lamento(c, t, d, f=.75, a=56, b=54):
    """«gua, guaaa»: trombón y fagot que se caen un tono, para los chistes"""
    c.pon('trombon', t, a, d * .45, f * .6, capa='trombones', suelta=.08)
    c.pon('trombon', t + d * .45, b, d * .75, f * .6, capa='trombones', suelta=.2)
    c.pon('fagot_stac', t, a - 12, d * .4, f * .6, capa='fagot')
    c.pon('fagot_stac', t + d * .45, b - 12, d * .5, f * .6, capa='fagot')


# ================================================================================================ la partitura
# (tiempo, duración, nota): el tema del gigante, dos compases
TEMA = [(0, .9, 69), (1, .42, 67), (1.5, .42, 63), (2, .9, 62), (3, .42, 67), (3.5, .42, 69), (4, .42, 72), (4.5, .42, 69)]
PASO = [(0, .4, 38), (1, .35, 38), (1.5, .4, 39), (2, .4, 38), (3, .35, 33), (3.5, .4, 36), (4, .4, 38), (4.5, .4, 39)]

# ---- A · gancho: el tema entero desde el primer cuadro; pregunta en pizzicato; los jueces, un lamento; la grada, el acorde que crece
q = .5
c = Pieza('A el gigante', 0.0, 5.75)
for b, d, m in TEMA:
    c.unisono(b * q, m + 12, d * q, .82, con=('violines', 'violines2', 'violas'))
    c.pon('trompa_stac' if d < .5 else 'trompa', b * q, m, d * q, .8, capa='trompas', suelta=.15)
    c.toca('shamisen', 106, b * q, d * q + .2, m, .75)
for b, d, m in PASO:
    bajo(c, b * q, m, d * q, .82)
c.ritmo(0.0, q, ANDA, 5)
taiko(c, 0.0, .95, 38)
c.golpe('gong', 0.0, .5)
c.golpe('plato', 0.0, .6)
c.toca('timbales', 47, 0.0, .8, 38, .9)
# «Can you tell which?»: la pregunta sube de puntillas
for b, m in ((5, 38), (6, 33), (6.5, 38)):
    pizz(c, b * q, m, .7)
for b, m in ((5, 62), (5.5, 63), (6, 67), (6.5, 69)):
    c.pon('clarinete_stac', b * q, m, .3, .6, capa='clarinete')
    pizz(c, b * q, m, .6)
for b in (5.5, 6.5):
    c.golpe('claves', b * q, .4)
# «The judges can't»
pizz(c, 7 * q, 38, .7)
pizz(c, 7 * q, 62, .6)
c.golpe('claves', 7 * q, .5)
c.golpe('claves', 7.25 * q, .35)
lamento(c, 8 * q + .02, .5, .7)
# «Eleven thousand fans can't»: la vista gigantesca
c.acorde(4.5, (38, 45, 50, 57, 62, 67, 69, 74, 79), .95, .85, timbal=38, plato=.6)
bajo(c, 4.5, 38, .9, .85, corto=False)
c.tremolo(4.5, 5.6, (50, 57, 62, 67, 74), .5, .95)
c.redoble(4.6, 5.58, 38, .25, .8)
for k in range(8):
    taiko(c, 4.5 + k * q / 4 * 1.05, .75 - .03 * k if k % 2 == 0 else .45, 38)
c.acorde(5.0, (39, 46, 51, 58, 63, 67, 70, 75, 79), .5, .9, timbal=39)
bajo(c, 5.0, 39, .5, .9, corto=False)
bajo(c, 5.5, 38, .16, .9)
taiko(c, 5.5, .9, 36)
c.toca('timbales', 47, 5.5, .6, 38, .85)
c.aj.update(trompas=1, shamisen=-2, violines=-1, trombones=-1, madera=-2, metal=-4)
c.lista(1.5)

# ---- B · los dos cerebritos: re mayor, xilófono y pizzicato con la sumadora, y «can!» con un tachán pequeño
CAN = F(221)
q = (CAN - F(181)) / 3
t = F(181)
c = Pieza('B cerebritos', t, F(236), cola=1.0, antes=.2)
for b, m in ((0, 62), (.5, 66), (1, 69), (1.5, 66), (2, 67), (2.5, 71)):
    pizz(c, t + b * q, m, .65)
    c.pon('xilo', t + b * q, m + 12, .2, .6)
    c.pon('clarinete_stac', t + b * q, m, .2, .5, capa='clarinete')
for b, m in ((0, 38), (1, 45), (2, 43), (2.5, 45)):
    pizz(c, t + b * q, m, .75)
for b in (.5, 1.5, 2.5):
    c.golpe('claves', t + b * q, .35)
c.acorde(CAN, (38, 50, 57, 62, 66, 69, 74, 78, 81), .2, .8, timbal=38, plato=.35)
c.acorde(CAN + .16, (38, 50, 57, 62, 66, 69, 74, 78, 81), .34, .85)
for m in (86, 90, 93):
    c.pon('glock', CAN + .16, m, .8, .7)
c.golpe('triangulo', CAN + .16, .6)
c.lista(0.0)

# ---- C · Japón: gong y koto que sube, y la fiesta del torneo en sol pentatónico; cada premio, un acento
t = F(236)
g = F(258)
q = (F(354) - g) / 7  # el corte de los criados cae en el tiempo 7
c = Pieza('C fiesta', t, F(374) - .06, cola=1.3)
c.golpe('gong', t, .6)
for k, m in enumerate((55, 57, 59, 62, 64, 67, 69, 71, 74, 76)):
    c.toca('koto', 107, t + .06 + k * .062, .9, m, .55 + .03 * k)
c.tremolo(t + .05, g - .02, (55, 62, 67, 71), .25, .8)
c.golpe('platillo_crece', g, .55)
for k in range(4):
    c.golpe('tumba', g - q + k * q / 4, .4 + .12 * k)
MEL = [(0, .45, 79), (.5, .45, 81), (1, .9, 83), (2, .45, 86), (2.5, .45, 83), (3, 1.4, 86), (4.5, .45, 83), (5, .9, 81), (6, .9, 83), (7, .45, 86), (7.5, .45, 88), (8, .4, 91)]
for b, d, m in MEL:
    m2 = m if m <= 86 else m - 12
    if b != 7 and b != 7.5:
        c.unisono(g + b * q, m2, d * q, .75, con=('violines', 'violines2'))
    c.pon('flautin_stac', g + b * q, m + 12 if m + 12 <= 106 else m, .3, .6, capa='flautin')
    c.toca('shamisen', 106, g + b * q, d * q + .15, m - 12, .7)
    if b >= 3:
        c.pon('xilo', g + b * q, m, .2, .55)
for b, m in ((0, 43), (1, 38), (2, 40), (3, 36), (4, 43), (5, 38), (6, 40), (7, 38), (8, 43)):
    bajo(c, g + b * q, m, .3, .75 if b < 8 else .9, tr=b >= 3)
for b, ac in ((0, (55, 59, 62)), (1, (54, 57, 62)), (2, (55, 59, 64)), (3, (55, 60, 64)), (4, (55, 59, 62)), (5, (54, 57, 62)), (6, (55, 59, 64)), (7, (54, 57, 62))):
    for m in ac:
        c.arco('violas', g + (b + .5) * q, m, .14, .55)
        c.pon('trompa_stac', g + (b + .5) * q, m, .14, .5, capa='trompas')
for b, ac in ((3, (67, 72, 76)), (3.34, (67, 72, 76)), (3.67, (67, 72, 76)), (4, (67, 71, 74)), (5, (66, 69, 74)), (6, (67, 71, 76)), (8, (71, 74, 79))):  # la charanga del campeón; calla en «servants!», que la tapaba
    for m in ac:
        c.pon('trompeta_stac', g + b * q, m, .2 if b not in (4, 5, 6) else .34, .7 if b < 7 else .45, capa='trompetas')
c.ritmo(g, q, FIESTA, 8)
c.golpe('plato', g + 3 * q, .4)  # en los demás premios no: el siseo tapaba la palabra
taiko(c, g + 8 * q, .9, 43)
c.golpe('plato', g + 8 * q, .55)
c.aj.update(trompetas=-2, triangulo=-2, platos=-2, flautin=-1)
c.lista(1.0)

# ---- D · «Win seven…»: aún sonríe, se le cae el mundo (golpe del cuadro 386) y el lamento de la bañera, al paso del cepillo
t = F(374)
q = .4
c = Pieza('D la bañera', t + .02, F(458), cola=1.0, antes=.1)
c.pon('flauta_stac', t + .03, 79, .16, .5, capa='flauta')
c.pon('flauta_stac', t + .22, 83, .16, .5, capa='flauta')
c.acorde(t + q, (38, 44, 50, 56, 59, 62), .3, .85, timbal=38)
lamento(c, t + q + .02, .5, .8, 56, 50)
for b, d, m in ((2, .9, 69), (3, .45, 70), (3.5, .45, 69), (4, .9, 65), (5, .45, 64), (5.5, .45, 62), (6, .95, 61)):
    c.pon('oboe', t + b * q, m, d * q, .45, suelta=.1, legato=True)
    c.arco('violas', t + b * q, m - 12 if m - 12 >= 48 else m, d * q, .45)
for a, z, ac in ((2, 4, (50, 57, 62)), (4, 6, (46, 53, 58)), (6, 7, (45, 52, 55))):
    for m in ac:
        c.pon('chelos', t + a * q, m, (z - a) * q - .02, .45, .8, suelta=.15, legato=True)
for b, m in ((2, 38), (3, 45), (4, 34), (5, 41), (6, 33)):
    pizz(c, t + b * q, m, .6)
    c.pon('fagot_stac', t + b * q, max(34, m), .2, .44, capa='fagot')
c.lista(-1.5)

# ---- E · el duelo: latido de tambor, cuerda que anda sobre re–mi♭ y cada luchador con su motivo
t = F(458)
q = (F(562) - t) / 8
c = Pieza('E el duelo', t, F(562) - .02, cola=.9)
c.golpe('gong', t, .55)
taiko(c, t, .9, 36)
c.toca('timbales', 47, t, .8, 38, .8)
for k in range(15):
    m = (38, 38, 39, 38, 38, 38, 36, 38)[k % 8]
    c.arco('chelos', t + (k + 1) * q / 2, m + 12, .16, .5 + .02 * k)
    c.arco('bajos', t + (k + 1) * q / 2, m, .16, .5 + .02 * k)
for b in (2, 4, 6):
    taiko(c, t + b * q, .8, 38)
    taiko(c, t + (b + .75) * q, .5, 36)
c.tremolo(t + .1, F(562) - .05, (62, 69), .22, .7)
for b, d, m in ((2, .45, 50), (2.5, .45, 51), (3, 1.3, 55), (5, .45, 57), (5.5, .45, 58), (6, .9, 62), (7, .8, 63)):  # siete y ocho
    c.pon('trompa', t + b * q, m, d * q, .7, capa='trompas', suelta=.15, legato=d > .5)
    c.toca('shamisen', 106, t + b * q, d * q + .2, m + 12, .7)
for k in range(3):
    c.golpe('claves', t + (6.5 + k * .5) * q, .4 + .1 * k)
c.aj.update(trompas=-2)
c.lista(-1.0)

# ---- F · la moneda: tictac de madera y pizzicato mientras gira; cuando cae, silencio
t = F(562)
CAE = F(596)
q = (CAE - t) / 3
c = Pieza('F la moneda', t, F(609), cola=.8, antes=.1)
for k in range(6):
    pizz(c, t + k * q / 2, (50, 49)[k % 2], .6 + .03 * k)
    c.golpe('claves', t + k * q / 2, .5 if k % 2 == 0 else .32)
c.redoble(t + .1, CAE - .03, 45, .08, .5)
c.tremolo(t + .1, CAE - .03, (68, 74), .2, .7)
pizz(c, CAE + .02, 38, .8)
pizz(c, CAE + .02, 50, .7)
c.aj.update(metal=3, redoble=-2)
c.lista(-2.0)

# ---- G · 32.000 combates: motor de cuerda que sube un peldaño cada dos tiempos, el lanzamiento y «eighty percent!»
t = F(610)
q = (F(678) - t) / 5
TIRA = F(680)
OCH = F(704)
c = Pieza('G la cuenta', t, F(731), cola=.7)
ESC = [(62, 65, 69, 65), (62, 65, 70, 65), (63, 67, 70, 67), (65, 68, 72, 68), (67, 70, 74, 70)]
for b in range(5):
    for k in range(4):
        u = t + (b + k / 4) * q
        f = .5 + .06 * b
        m = ESC[b][k]
        c.arco('violines2', u, m, .1, f)
        if k % 2 == 0:
            c.pon('xilo', u, m + 12, .15, f)
            c.arco('violas', u, m - 12 if m - 12 >= 48 else m, .1, f)
    bajo(c, t + b * q, (38, 38, 39, 41, 43)[b], .2, .65 + .05 * b, tr=b >= 2)
    c.golpe('caja', t + b * q + q / 2, .3 + .09 * b)
    c.golpe('platillo_palo', t + b * q, .4)
    c.golpe('platillo_palo', t + (b + .5) * q, .3)
c.redoble(t + 3 * q, TIRA - .02, 43, .15, .8)
c.acorde(TIRA, (38, 45, 50, 57, 62, 65, 69, 74), .3, .95, timbal=38, plato=.7)
taiko(c, TIRA, .95, 36)
c.golpe('gong', TIRA, .4)
for b, m in ((0, 50), (.5, 51), (1, 55)):  # el pobre gana: el tema, contento
    c.pon('trompa_stac', TIRA + .33 + b * .3, m + 12, .2, .6, capa='trompas')
c.acorde(OCH + .02, (38, 44, 50, 56, 62, 65, 68, 74, 77, 80), .28, .95, timbal=38, plato=.6)
taiko(c, OCH + .02, .9, 38)
c.tremolo(OCH + .06, F(731) - .02, (56, 62, 68, 74, 80), .45, .95)
c.redoble(OCH + .3, F(731) - .02, 38, .2, .85)
c.golpe('platillo_crece', F(731), .5)
c.lista(1.0)

# ---- I · la grada se ríe: chin-pún de circo en fa y tres cojinazos
t = F(731)
q = (F(789) - t) / 6
c = Pieza('I las risas', t, F(789) - .1, cola=.6, antes=.1)
for b in range(6):
    m = (41, 36)[b % 2]
    c.pon('tuba_stac', t + b * q, m, .16, .8, capa='tubas')
    pizz(c, t + b * q, m, .7)
    c.golpe('bombo', t + b * q, .7 if b % 2 == 0 else .5)
    if b < 5:
        for m in (57, 60, 65):
            c.pon('clarinete_stac', t + (b + .5) * q, m, .12, .6, capa='clarinete')
            c.arco('violas', t + (b + .5) * q, m, .12, .5)
        c.golpe('caja', t + (b + .5) * q, .4)
        c.golpe('platillo_palo', t + (b + .5) * q, .35)
for b, m in ((0, 89), (.5, 86), (1, 89), (1.5, 86), (2, 84), (2.5, 86), (3, 81), (3.5, 82), (4, 84)):
    c.pon('flautin_stac', t + b * q, m + 5 if m < 82 else m, .14, .65, capa='flautin')
    c.pon('xilo', t + b * q, m, .15, .65)
lamento(c, t + 4.6 * q, .42, .75, 53, 48)
c.aj.update(flautin=1)
c.lista(0.0)

# ---- J · «why does he usually lose the next time?»: de puntillas, el dedito (836) y la caída más tonta del mundo (868)
t = F(789)
DEDO = F(836)
PUM = F(868) + .01
q = (DEDO - t) / 4
c = Pieza('J el dedito', t, PUM + .3, cola=1.2)
for b, m in ((0, 38), (1, 41), (1.5, 44), (2, 45), (3, 44), (3.5, 41)):
    pizz(c, t + b * q, m, .7)
    c.pon('fagot_stac', t + b * q, m, .18, .44, capa='fagot')
for b, m in ((.5, 62), (1.5, 65), (2.5, 68), (3, 69), (3.5, 68)):
    pizz(c, t + b * q, m, .5)
    c.golpe('claves', t + b * q, .32)
c.pon('glock', DEDO, 93, .6, .7)
c.golpe('triangulo', DEDO, .5)
pasos_ = 14
for k in range(pasos_):  # se cae despacio: la cuerda baja por semitonos, cada vez más deprisa
    u = DEDO + .22 + (PUM - DEDO - .3) * (k / pasos_) ** .86
    m = 81 - k
    c.arco('violines', u, m, .09, .45 + .03 * k)
    c.arco('violas', u, m - 12, .09, .45 + .03 * k)
taiko(c, PUM, .98, 33)
c.acorde(PUM, (38, 45, 50), .3, .95, timbal=38, plato=.55)
bajo(c, PUM, 38, .3, .95)
c.golpe('gong', PUM, .35)
c.aj.update(platos=-2)
c.lista(0.0)

# ---- K · «it's a trade»: tango de contrabando, dos frases que se contestan en espejo
t = F(876)
P0 = F(916)
q = .5
c = Pieza('K el trato', t + .1, F(979) - .1, cola=.8)
c.tremolo(t + .15, P0 - .05, (50, 56, 59), .2, .5)
for b, d, m in ((-2, .7, 57), (-1.25, .2, 56), (-1, .8, 57)):
    c.pon('clarinete', P0 + b * q, m, d * q, .5, suelta=.1, legato=d > .5)
for b, m in ((-2, 38), (-1, 33), (0, 38), (1, 33), (2, 31), (3, 38), (4, 38)):
    pizz(c, P0 + b * q, m, .72)
    c.golpe('claves', P0 + b * q, .3)
for b, ac in ((.5, (57, 62, 65)), (.75, (57, 62, 65)), (1.5, (55, 61, 64)), (2.5, (55, 58, 62)), (2.75, (55, 58, 62)), (3.5, (57, 61, 64))):
    for m in ac:
        pizz(c, P0 + b * q, m, .5)
for b, d, m in ((0, .45, 57), (.5, .2, 58), (.75, .2, 57), (1, .45, 55), (1.5, .4, 53)):  # «I lose for you today»
    c.pon('fagot_stac', P0 + b * q, m, d * q, .7, capa='fagot')
    c.pon('trombon_stac', P0 + b * q, m, d * q, .42, capa='trombones')
for b, d, m in ((2, .45, 69), (2.5, .2, 68), (2.75, .2, 69), (3, .45, 70), (3.5, .4, 74)):  # «you lose for me next time», al revés
    c.pon('clarinete_stac', P0 + b * q, m, d * q, .7, capa='clarinete')
    pizz(c, P0 + b * q, m, .5)
c.aj.update(trombones=-5)
c.lista(-0.5)

# ---- L · los deberes: el «ña-ña» del patio con xilófono y flauta; la profesora se gira (1014) y silban
t = F(979)
MIRA = F(1014)
q = (MIRA - t) / 2.75
c = Pieza('L los deberes', t, F(1031) - .06, cola=.5, antes=.1)
for b, m in ((0, 79), (.5, 79), (1, 76), (1.5, 81), (2, 79), (2.4, 76)):
    c.pon('xilo', t + b * q, m, .2, .65)
    c.pon('flauta_stac', t + b * q, m, .2, .65, capa='flauta')
    pizz(c, t + b * q, m - 12, .55)
for b, m in ((0, 48), (.5, 55), (1, 48), (1.5, 53), (2, 48)):
    pizz(c, t + b * q, m, .6)
c.toca('timbales', 47, MIRA, .5, 36, .75)
pizz(c, MIRA, 36, .85)
pizz(c, MIRA, 43, .75)
for k, m in enumerate((84, 81, 83, 79)):
    c.pon('flauta_stac', MIRA + .17 + k * .1, m, .09, .45, capa='flauta')
c.lista(-0.5)

# ---- M · los jefazos: marcha pomposa de metal en si bemol, y dos notas de tuba que no se las cree nadie
t = F(1031)
q = (F(1101) - t) / 5
c = Pieza('M los jefazos', t, F(1101) - .05, cola=.9)
for b, d, ac in ((0, 1.9, (46, 53, 58, 62, 65)), (2, .9, (51, 55, 58, 63, 67)), (3, .9, (53, 57, 60, 65, 69)), (4, .75, (46, 53, 58, 62, 65))):
    for m in ac:
        c.pon('trombon' if m < 56 else 'trompa', t + b * q, m, d * q - .03, .62, .8, 'trombones' if m < 56 else 'trompas', suelta=.16, legato=True)
        c.pon('violas' if m >= 48 else 'chelos', t + b * q, m, d * q - .03, .45, .6, suelta=.16, legato=True)
for b, d, m in ((0, .7, 70), (.75, .2, 70), (1, .45, 72), (1.5, .45, 74), (2, .9, 75), (3, .45, 77), (3.5, .45, 75), (4, .8, 74)):
    c.pon('trompeta' if d > .5 else 'trompeta_stac', t + b * q, m, d * q, .55, capa='trompetas', suelta=.12)
for b, m in ((0, 34), (1, 41), (2, 39), (3, 41), (4, 34)):
    c.pon('tuba', t + b * q, m if m >= 34 else m + 12, q * .7, .65, capa='tubas', suelta=.12)
    c.toca('timbales', 47, t + b * q, .6, {34: 46, 41: 41, 39: 39}[m], .6)
    c.golpe('bombo', t + b * q, .6)
c.golpe('plato', t, .5)
for b, m in ((4.45, 41), (4.7, 34)):
    c.pon('tuba_stac', t + b * q, m, .16, .75, capa='tubas')
    c.pon('fagot_stac', t + b * q, m + 12, .16, .7, capa='fagot')
c.aj.update(trompetas=-3)
c.lista(-0.5)

# ---- N · la policía: persecución en sol menor hasta la caja; el mensaje, casi en silencio, una cuerda pulsada por palabra
t = F(1101)
LUPA = F(1164)
q = (LUPA - t) / 5
c = Pieza('N la policía', t, F(1177), cola=.9)
c.acorde(t, (31, 43, 50, 55, 58, 62, 67, 70), .2, .9, timbal=43, plato=.5)
OST = (43, 43, 46, 43, 48, 43, 49, 50)
for k in range(10):
    m = OST[k % 8]
    c.arco('chelos', t + k * q / 2, m, .14, .6 + .02 * k)
    c.arco('bajos', t + k * q / 2, m - 12, .14, .6 + .02 * k)
    c.pon('fagot_stac', t + k * q / 2, m, .14, .5, capa='fagot')
    c.golpe('platillo_palo', t + k * q / 2, .42 if k % 2 == 0 else .3)
for b in (1, 3):
    c.golpe('caja', t + b * q, .55)
    for m in (55, 58, 62):
        c.pon('trompa_stac', t + (b + .5) * q, m, .14, .55, capa='trompas')
        c.arco('violas', t + (b + .5) * q, m, .14, .55)
c.ritmo(t, q, {'bombo': [(0, .8), (1.5, .5), (2, .7), (3.5, .5)], 'tumba': [(.75, .4), (2.75, .5)]}, 5)
c.tremolo(LUPA - .1, F(1177) + .02, (62, 68, 74), .3, .9)
c.redoble(LUPA - .1, F(1177), 38, .15, .8)
c.aj.update(violas=-2, trompas=-2)
c.lista(-1.0)

t = F(1177)
c = Pieza('O el mensaje', t + .05, F(1262) - .03, cola=.7, antes=.05)
c.pon('bajos', t + .05, 38, F(1262) - t - .1, .35, .8, legato=True, suelta=.3)
c.tremolo(t + .1, F(1230), (62,), .22, .35)
for f, m in zip((1178, 1186, 1190, 1203, 1207, 1213, 1216, 1218), (62, 67, 69, 63, 62, 60, 57, 50)):
    c.toca('koto', 107, F(f), 1.4, m, .7)
    pizz(c, F(f), m, .55, .4)
    if m == 69:
        taiko(c, F(f), .55, 38)
c.tremolo(F(1230), F(1262) - .04, (57, 63, 69), .2, .85)
c.redoble(F(1234), F(1262) - .02, 38, .06, .7)
for k, m in enumerate((62, 63, 67)):
    c.pon('clarinete', F(1237) + k * .17, m, .15 if k < 2 else .4, .5, suelta=.1)
c.lista(-2.5)

# ---- P · la respuesta y el teatro: vuelve el tema del principio; «good!» y a empezar otra vez
t = F(1262)
q = (F(X['foco']) - t) / 6
c = Pieza('P el teatro', t, F(X['foco']) - .02, cola=.45)
for b, d, m in TEMA + [(5, .42, 67)]:
    c.unisono(t + b * q, m + 12, d * q, .78, con=('violines', 'violines2', 'violas'))
    c.toca('shamisen', 106, t + b * q, d * q + .15, m, .75)
    if b >= 2.9:
        c.pon('trompa_stac' if d < .5 else 'trompa', t + b * q, m, d * q, .8, capa='trompas', suelta=.15)
for b, d, m in PASO:
    bajo(c, t + b * q, m, d * q, .72 if b < 2.9 else .85, tr=b >= 2.9)
c.ritmo(t, q, ANDA, 5)
c.golpe('gong', t, .35)
for f in (1310, 1318):  # los empujones de mentira
    taiko(c, F(f), .9, 38)
c.acorde(F(1302), (38, 45, 50, 57, 62, 67, 69, 74), .2, .85, timbal=38, plato=.45)
c.acorde(t + 5 * q, (38, 45, 50, 57, 62, 67, 69, 74, 81), .16, .9, timbal=38, plato=.5)
for k in range(3):  # la carrerilla que se estrella contra el apagón
    u = t + (5.25 + k * .25) * q
    bajo(c, u, (33, 36, 37)[k], .1, .7 + .08 * k)
    c.unisono(u, (81, 84, 85)[k], .1, .7 + .08 * k, con=('violines', 'violines2', 'violas'))
    taiko(c, u, .6 + .12 * k, 38)
c.aj.update(shamisen=-2, violines=-1)
c.lista(1.5)

# ================================================================================================ el final (v2, 24-12-2026)
# ---- Q · «Busted!»: el golpe del foco, en tritono, y dos pellizcos de «glup»
t = F(X['foco'])
z = F(X['echados'])
c = Pieza('Q pillados', t, z - .02, cola=.5, antes=.1)
c.acorde(t, (38, 44, 50, 56, 62, 68, 74), .26, .95, timbal=38, plato=.55)
bajo(c, t, 38, .5, .9, corto=False)
taiko(c, t, .98, 36)
c.golpe('gong', t, .35)
c.tremolo(t + .1, z - .06, (62, 68), .14, .4)
for k, m in enumerate((57, 56)):
    pizz(c, t + .44 + k * .17, m, .7)
    c.pon('fagot_stac', t + .44 + k * .17, m - 12, .14, .5, capa='fagot')
c.aj.update(platos=-2)
c.lista(1.0)

# ---- R · a la calle: galope de circo sobre el tema; cada luchador que cae, un golpe un peldaño más arriba
t = F(X['echados'])
z = F(X['vacio'])
c = Pieza('R a la calle', t, z - .05, cola=.6, antes=.1)
caen = [F(f) for f in CAEN] + [F(HATILLO)]
for k, m in enumerate((81, 79, 75, 74, 79, 81, 84, 81, 86)):  # corcheas del galope, dos por caída
    a, b = (caen[k // 2], caen[k // 2 + 1]) if k // 2 < 4 else (caen[4], caen[4])
    u = a + (b - a) / 2 * (k % 2)
    c.pon('xilo', u, m, .16, .7)
    c.pon('flautin_stac', u, m + 12, .14, .62, capa='flautin')
    c.arco('violines', u, m, .13, .7)
    c.arco('violines2', u, m - 12, .13, .7)
c.golpe('caja', t, .35)
for k, (u, r, ac) in enumerate(zip(caen, (38, 39, 43, 45), ((50, 57, 62, 65), (51, 58, 63, 67), (50, 55, 62, 70), (52, 57, 61, 67)))):
    v = (caen[k + 1] - u) / 2
    bajo(c, u, r, .16, .8 + .04 * k)
    taiko(c, u, .8 + .05 * k, 38 + k)
    c.acorde(u, (r, r + 12) + ac, .14, .75 + .05 * k, timbal=r if r > 38 else 38, plato=.25 + .06 * k)
    for m in ac[1:]:
        c.pon('trompa_stac', u + v, m, .12, .6, capa='trompas')
        c.arco('violas', u + v, m, .12, .55)
    c.golpe('caja', u + v, .5)
    c.golpe('platillo_palo', u + v, .4)
c.pon('glock', caen[4], 98, .5, .75)
c.golpe('claves', caen[4], .5)
pizz(c, caen[4], 38, .85)
pizz(c, caen[4], 50, .7)
c.aj.update(trompetas=-2, platos=-3)
c.lista(1.5)

# ---- S · «A whole tournament, canceled!»: clac, clac, clac; un oboe solo en el estadio vacío y el cartelazo
t = F(X['vacio'])
z = F(X['ganan'])
CART = F(X['cartel'])
c = Pieza('S cancelado', t, z - .05, cola=.7, antes=.1)
for b, d, m in ((.06, .34, 69), (.4, .2, 67), (.6, .3, 63)):
    c.pon('oboe', t + b, m, d, .55, suelta=.12, legato=True)
c.pon('chelos', t + .04, 50, CART - t - .1, .3, .7, legato=True, suelta=.2)
c.pon('chelos', t + .04, 57, CART - t - .1, .3, .6, legato=True, suelta=.2)
for k, m in ((7, 45), (14, 43), (21, 39)):
    pizz(c, t + F(k), m, .75)
    c.toca('timbales', 47, t + F(k), .6, m, .5 + .01 * k)
c.redoble(CART - .3, CART - .02, 38, .1, .75)
c.acorde(CART, (38, 39, 45, 50, 56, 57, 63, 69), .3, .95, timbal=38, plato=.6)
bajo(c, CART, 38, .5, .95, corto=False)
taiko(c, CART, .98, 34)
c.golpe('gong', CART, .5)
lamento(c, CART + .42, .5, .7, 56, 50)
c.aj.update(platos=-2)
c.lista(0.0)

# ---- T · «So the nerds win…»: el tema del gigante, por fin en mayor, con charanga; y luego la copa empieza a pesar
t = F(X['ganan'])
z = F(X['cae'])
PESA, GEN = F(X['pesa']), F(X['general'])
q = (PESA - t) / 5
c = Pieza('T campeones', t, z - .03, cola=.35, antes=.1)
for b, d, m in ((0, .9, 69), (1, .42, 67), (1.5, .42, 66), (2, .9, 62), (3, .42, 67), (3.5, .42, 69), (4, .42, 71), (4.5, .42, 69)):
    c.pon('trompeta_stac' if d < .5 else 'trompeta', t + b * q, m + 5 if False else m, d * q, .82, capa='trompetas', suelta=.12)
    c.unisono(t + b * q, m + 12, d * q, .78, con=('violines', 'violines2'))
    c.pon('glock', t + b * q, m + 24, .4, .55)
    c.toca('shamisen', 106, t + b * q, d * q + .12, m, .6)
for b, ac in ((0, (50, 57, 62, 66)), (1, (50, 57, 62, 66)), (2, (50, 57, 62, 66)), (3, (55, 59, 62, 67)), (4, (57, 61, 64, 69))):
    for m in ac:
        c.pon('trompa' if m >= 56 else 'trombon', t + b * q, m, q * .8, .66, .8, 'trompas' if m >= 56 else 'trombones', suelta=.12)
        c.arco('violas', t + (b + .5) * q, m if m >= 48 else m + 12, .12, .55)
for b, m in ((0, 38), (1, 45), (2, 38), (3, 43), (4, 45), (4.5, 45)):
    bajo(c, t + b * q, m, .3 * (1 if b != 4.5 else .5), .8)
    c.toca('timbales', 47, t + b * q, .4, m, .7)
c.ritmo(t, q, FIESTA, 5)
c.golpe('plato', t, .6)
taiko(c, t, .9, 38)
# se tambalea: tuba y fagot de un lado a otro, cada vez más deprisa, y la cuerda que sube por semitonos
u, k, d = PESA, 0, .30
while u < z - .1:
    m = (38, 44, 39, 45, 40, 46, 41, 47, 42, 48)[k % 10]
    c.pon('tuba_stac', u, m, .16, .75, capa='tubas')
    c.pon('fagot_stac', u, m + 12, .14, .6, capa='fagot')
    pizz(c, u, m, .6)
    c.golpe('claves', u, .3)
    u += d
    d = max(.1, d * .86)
    k += 1
w = np.linspace(PESA, z - .02, 7)
for k in range(6):
    c.tremolo(w[k], w[k + 1] + .03, (62 + k, 66 + k, 69 + k), .25 + .07 * k, .34 + .1 * k)
c.redoble(GEN, z - .02, 45, .1, .85)
c.aj.update(trompetas=-1, shamisen=-3, triangulo=-3, glock=-2)
c.lista(1.5)

# ---- U · la copa: en el aire, nada; baja la cuerda; ¡CLANG!; pajaritos… y el tachán del final
t = F(X['cae'])
PUMBA, VIVA = F(SUELO), F(X['viva'])
c = Pieza('U la copa cae', t + .02, DUR, cola=.0, antes=.02)
for k in range(8):
    u = t + .16 + (PUMBA - t - .2) * k / 8
    c.arco('violines', u, 86 - 2 * k, .09, .5 + .04 * k)
    c.arco('violas', u, 74 - 2 * k, .09, .5 + .04 * k)
c.acorde(PUMBA, (38, 44, 50, 57, 62, 65, 69), .2, .95, timbal=38, plato=.6)
bajo(c, PUMBA, 38, .3, .95)
taiko(c, PUMBA, .98, 33)
c.golpe('yunque', PUMBA, .7)
for k in range(5):
    c.pon('flautin_stac', PUMBA + .24 + k * .075, (98, 101)[k % 2], .07, .4, capa='flautin')
for u, ac, d, f in ((VIVA - .17, (45, 57, 61, 64, 67, 73, 76), .11, .8), (VIVA, (38, 45, 50, 57, 62, 66, 69, 74, 78, 81), .3, .95)):
    c.acorde(u, ac, d, f, timbal=ac[0] if ac[0] > 38 else 38, plato=.5 if d > .2 else 0)
    bajo(c, u, ac[0], d, f)
    for m in ac[-3:]:
        c.pon('trompeta_stac', u, m - 12 if m > 78 else m, d, f * .85, capa='trompetas')
for k, m in enumerate((86, 90, 93, 98)):
    c.pon('glock', VIVA + k * .03, m, .9, .7)
c.golpe('gong', VIVA, .4)
taiko(c, VIVA, .95, 38)
c.aj.update(flautin=-3, metal=2, trompetas=-1)
c.lista(1.5)

toca()
k = ns(.5)  # el último acorde se apaga solo; nada de corte
MUS[:, -k:] *= np.linspace(1, 0, k) ** 1.3

# ================================================================================================ efectos (grabaciones reales, CC0)
cc = [0]


def camara(t, nivel=-13, pan=None):
    cc[0] += 1
    efecto(f'camara_{1 + cc[0] % 3}', t, nivel + R.normal(0, 1), R.uniform(-.7, .7) if pan is None else pan, R.normal(0, .5))


# el choque del principio y el forcejeo
efecto('choque_cuerpos', 0.0, -6, 0, dura=.45, sale=.2)
efecto('palmada_1', 0.0, -8, .1, -2)
efecto('esfuerzo_hombre', .22, -13, -.3, -2)
efecto('esfuerzo_hombre', 1.42, -15, .3, -5)
efecto('silbido_suave', F(54) - .1, -17)
efecto('silbido_aire', F(75) - .22, -17, graves=130)
efecto('silbido_suave', F(104) - .2, -18)
efecto('silbido_largo', F(135) - .12, -14, sale=.4)
efecto('estadio_ruge', F(135) - .15, -11, 0, desde=.2, dura=1.75, sale=.5)
# los cerebritos
efecto('maquina_sumar', F(181) + .02, -14, .1, dura=1.2, sale=.1)
efecto('viva_grupo', F(219), -17, 0, dura=.9, sale=.45)
# la fiesta
efecto('silbido_largo', F(236) - .3, -17, sale=.3)
efecto('estadio_ruge', F(258) - .1, -15, 0, dura=1.75, sale=.5)
efecto('estadio_ruge', F(300) - .1, -19, 0, desde=1.9, dura=1.7, sale=.5)
efecto('viva_grupo', F(283), -16, 0, dura=1.2, sale=.5)
efecto('bocina_coche', F(301), -11, .25)
efecto('monedas_muchas', F(326), -10, 0, dura=.62, sale=.3)
efecto('papel_abre', F(328), -16, -.3, 2, desde=.3, dura=.4)
for f in (341, 344, 347, 350, 352):
    camara(F(f) - .02, -10)
efecto('silbido_suave', F(355), -17, .2)
efecto('silbido_suave', F(364), -18, -.2)
# «Win seven»: se le hiela la sonrisa, y a frotar espaldas
efecto('sorpresa_hombre', F(385), -12, .1, -2)
for k in range(10):  # casi nada hasta que acaba «washing»: el siseo del cepillo lo convertía en «watching»
    efecto(f'cepillo_{1 + k % 3}', F(398 + 6 * k), (-26 if k < 4 else -15) + (1.5 if k % 2 else 0), .25, -5 - (k % 2) * 2, dura=.24, sale=.07)
efecto('agua_1', F(424), -18, .2, dura=.8, sale=.3)
efecto('agua_2', F(436), -18, .3)
efecto('suspiro_hombre', F(449), -13, -.2, -1)
# el duelo y la moneda
efecto('silbido_aire2', F(458) - .15, -17)
efecto('estadio', F(458), -21, 0, dura=3.6, sale=.6)
efecto('moneda_gira', CAE - 1.11, -12, 0, dura=1.13, sale=.05)
efecto('moneda_cae', CAE, -10)
# los 32.000 combates
efecto('maquina_sumar', F(610) + .03, -15, 0, dura=2.1, sale=.1)
efecto('papel_pasa', F(640), -16, .3)
efecto('papel_abre', F(652), -17, -.3)
efecto('choque_cuerpos', TIRA, -5, 0, dura=.45, sale=.2)
efecto('palmada_1', TIRA, -7, 0, -1)
efecto('esfuerzo_hombre', TIRA + .04, -11, -.2, -3)
efecto('estadio_ruge', TIRA + .15, -15, 0, desde=.4, dura=1.0, sale=.4)
efecto('sorpresa_grupo', OCH + .05, -11, 0, dura=.7, sale=.3)
# las risas y los cojines
efecto('risa_publico', F(731) - .05, -9, 0, dura=1.75, sale=.5)
efecto('ninos_risa', F(733), -18, .4, dura=1.2, sale=.5)
for k, (f, p_) in enumerate(((777, -.35), (782, .35), (787, 0))):
    efecto('silbido_aire2', F(f) - .17, -17, p_)
    efecto(f'cojin_{1 + k % 2}', F(f), -8, p_, 3 + k)
# el dedito y la caída
efecto('palos', DEDO, -19, .1, 7, dura=.1)
efecto('silbido_largo', DEDO + .3, -18, .1, -3, dura=.75, sale=.3)
efecto('cuerpo_cae', PUM, -6, agudos=2500)  # cae en mitad de «meet?»
efecto('choque_cuerpos', PUM, -7, 0, -2, dura=.45, agudos=1500, sale=.2)
efecto('oooh_publico', PUM + .26, -17, 0, dura=.9, sale=.5)
# el trato
efecto('palmada_1', F(877), -17, 0, 2, dura=.2)
efecto('palos', F(936), -21, 0, 2, dura=.12)
efecto('palos', F(965), -21, 0, 4, dura=.12)
# los deberes
efecto('timbre_escuela', F(979) - .05, -19, 0, dura=.55, sale=.35)
efecto('lapiz_escribe', F(981), -13, 0, dura=1.05, sale=.05)
efecto('silbido_aire', MIRA - .1, -17, graves=130)
efecto('tos', MIRA + .1, -17, -.3, dura=.45, sale=.15)
# los jefazos entre flases
for f in (1034, 1041, 1046, 1054, 1060, 1067, 1072, 1079, 1085, 1091, 1096):
    camara(F(f), -13)
# la policía y los móviles
efecto('sirena', F(1101) - .15, -19, -.4, dura=2.2, sale=.8)
efecto('portazo_grave', F(1101), -11)
efecto('papel_abre', F(1120), -15, .1, dura=.5)
efecto('silbido_aire', LUPA - .1, -16, graves=130)
efecto('sorpresa_hombre2', LUPA - .06, -13, .2, -1)
efecto('movil_aviso', F(1177) + .02, -12, 0, dura=.6, sale=.2)
efecto('teclas_movil', F(1181), -17, 0, dura=1.6, sale=.15)
efecto('movil_vibra', F(1230), -17, 0, dura=.4, sale=.08)
efecto('teclas_movil', F(1246), -14, .1, desde=.8, dura=.5, sale=.08)
efecto('movil_aviso', F(1262) + .02, -12, 0, 3, dura=.5, sale=.2)
# el teatro
efecto('silbido_aire', F(1302) - .12, -16, graves=130)
for f, p_, n_ in ((1310, -.3, 0), (1318, .3, -4)):
    efecto('palmada_1', F(f), -12, p_, -1)
    efecto('esfuerzo_hombre', F(f) + .02, -15, p_, n_)
efecto('estadio_viva', F(1302), -20, 0, desde=.8, dura=1.4, sale=.5)
efecto('suspiro_hombre', F(1327), -15, .2, 2, dura=.45, sale=.2)
efecto('silbido_aire2', F(1341) - .15, -16)
efecto('esfuerzo_hombre', F(1342), -12, 0, -1)
# ---- el final
u = F(X['foco'])
efecto('interruptor_gordo', u - .07, -5, 0, -4, desde=.9, dura=.7, sale=.4, eco=.6)  # el «clac» está al segundo justo de la grabación
efecto('portazo_grave', u, -11, 0, -2)
efecto('sorpresa_grupo', u + .1, -12, 0, dura=.7, sale=.3)
efecto('sirena', u + .05, -19, .3, desde=.1, dura=.95, sale=.35)
# los echan: silbido por el aire, batacazo encima del anterior y un quejido
efecto('portazo', F(X['echados']) - .03, -13, .3)
for k, f in enumerate(CAEN):
    efecto('silbido_aire2' if k % 2 else 'silbido_aire', F(f) - .3, -17, .35 - .15 * k, 2 * k, graves=130)
    efecto('cuerpo_cae' if k % 2 else 'cuerpo_cae2', F(f), -7, -.15, 1.5 * k, agudos=3000)
    efecto('choque_cuerpos', F(f), -10, -.15, 1.5 * k, dura=.3, sale=.15)
    efecto(('esfuerzo_hombre', 'ay_hombre')[k % 2], F(f) + .03, -15, -.2, (-3, 0, 1, 3)[k], sale=.15)
efecto('silbido_aire2', F(HATILLO) - .32, -16, .2, 4)
efecto('cojin_1', F(HATILLO), -7, -.1, -2)
efecto('risa_publico', F(X['echados'] + 20), -19, -.5, desde=.2, dura=1.1, sale=.5)
# el estadio vacío: tres filas de focos que se apagan, cadenas y el cartelazo
for k, n_ in ((7, -11), (14, -10), (21, -9)):
    efecto('interruptor_gordo', F(X['vacio'] + k) - .07, n_, (-.4, .4, 0)[k // 7 - 1], -k / 7, desde=.9, dura=.55, sale=.35, eco=.8)
u = F(X['cartel'])
efecto('llaves', u - .3, -11, 0, -7, dura=.55, sale=.2)
efecto('silbido_aire', u - .32, -15, graves=110)
efecto('compuerta', u, -4, 0, 0, dura=1.1, sale=.5, eco=.7)
efecto('golpe_metal', u, -10, 0, -5, eco=.6)
efecto('mazo_1', u, -9, 0, -3, eco=.5)
# campeones: la grada entera, la copa que pesa y la que se les cae
u = F(X['ganan'])
efecto('estadio_viva', u - .05, -11, 0, desde=.3, dura=3.0, sale=.9)
efecto('campanillas', u + .05, -20, .2, dura=.8, sale=.4)
for f, n_, h, p_ in ((X['pesa'] + 7, -14, -1, .3), (X['general'] - 2, -13, 1, -.3), (X['general'] + 13, -13, -2, .2)):
    efecto('esfuerzo_hombre', F(f), n_, p_, h, dura=.45, sale=.15)
pasos(F(X['general']), F(X['cae']), 6.5, -17, -.2, .2, 'zapato')
u = F(X['cae'])
efecto('silbido_largo', u, -14, 0, 3, dura=.5, sale=.2)
efecto('ay_hombre', u + .03, -13, -.3, 2, dura=.4, sale=.15)
efecto('cuerpo_cae2', u + F(8), -10, -.4, 2, agudos=2600)
efecto('cuerpo_cae', u + F(8) + .02, -11, .4, 1, agudos=2600)
u = F(SUELO)
efecto('golpe_metal', u, -4, 0, -5, eco=.6)  # con la olla debajo suena a trofeo de metal; con copas sonaba a cristal roto
efecto('olla', u, -4, 0, -7, eco=.6)
efecto('portazo_grave', u, -6, 0, -2)
efecto('grito_sorpresa_publico', u + .04, -13, 0, dura=.8, sale=.4)
efecto('golpe_metal', u + F(6), -11, .1, -4, eco=.5)
efecto('olla', u + F(6), -13, .1, -4, eco=.5)
efecto('moneda_gira', u + F(8), -14, 0, -8, dura=.75, sale=.35)
efecto('estadio_viva', F(X['viva']) - .3, -11, 0, desde=.2, dura=DUR - F(X['viva']) + .3, sale=.6)

# ---- el sonido de cada sitio, muy bajo
CAMA = {'estadio': ('estadio', 0), 'torneo': ('estadio', -4), 'mates': ('reloj', -12), 'sento': ('agua_1', -10), 'vestuario': ('murmullo_salon', -10), 'aula': ('ninos', -12),
        'prensa': ('murmullo_salon', 0), 'comisaria': ('noche_ciudad', -2), 'movil': ('noche_ciudad', -8)}
ambiente(CAMA)
mezclar(8.0)
