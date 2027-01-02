# Subtítulos al estilo de la referencia (medidos en el vídeo de ejemplo): una o dos palabras a la vez, tal como se
# dicen (con su puntuación), letra blanca gruesa con contorno negro fino y sombra suave, a un 70 % de la altura.
# La skill pide la versión principal sin subtítulos: esta es la versión aparte.
# Letra: Work Sans Black (licencia OFL, herramientas/fuentes/), la más parecida de 14 comparadas lado a lado con los
# subtítulos de la referencia (21-12-2026; antes Inter ExtraBold, más fina). montar.sh la carga con fontsdir.
# Uso: python3 herramientas/subtitulos.py src/videos/<nombre>/palabras.json out/subs.ass [y=1345] [--video mudo.mp4]
# Con --video (necesita opencv) mira el vídeo ya renderizado y elige las alturas de todos los subtítulos a la vez: no
# tapar una cara y, dentro del mismo plano, no saltar de altura (22-12-2026: «But here's | the best | part:» bajaba y
# subía). Los planos se leen de proyecto.json.
# --caras out/caras_<Comp>.json (lo escribe choques.mjs; mejor que --video): dónde está cada cara según el propio motor,
# no por el color. Con --video, las paredes crema del metro parecían piel y 72 de 96 subtítulos se iban arriba (22-12-2026).
# --fijo t0-t1:y (repetible) pone a mano la altura entre esos segundos: el detector solo ve caras humanas, así que
# sirve para no tapar la cabeza de un animal (p. ej. el perro de monedas: --fijo 33.6-38.0:1480).
# --sin t0-t1 (repetible) no pone subtítulos entre esos segundos: cuando un cartel de la escena ya enseña, en grande, las
# mismas palabras que se están diciendo (billete, 28-12-2026: «YOU STEAL, YOU'RE MARKED!»).
import json
import os
import re
import sys

arg = [a for a in sys.argv[1:] if not a.startswith('--')]
VID = sys.argv[sys.argv.index('--video') + 1] if '--video' in sys.argv else None
if VID:
    arg.remove(VID)
CJ = sys.argv[sys.argv.index('--caras') + 1] if '--caras' in sys.argv else None
if CJ:
    arg.remove(CJ)
FIJO = []
for i, a in enumerate(sys.argv):
    if a == '--fijo':
        tr, yy = sys.argv[i + 1].split(':')
        FIJO.append((*map(float, tr.split('-')), int(yy)))
        arg.remove(sys.argv[i + 1])
SIN = []
for i, a in enumerate(sys.argv):
    if a == '--sin':
        SIN.append(tuple(map(float, sys.argv[i + 1].split('-'))))
        arg.remove(sys.argv[i + 1])
pal = json.load(open(arg[0]))
out = arg[1]
# planos detalle (papel, mapa, pantalla…): el subtítulo va abajo del todo (1480) para no tapar lo que está escrito
# (19-12-2026: en trenes «forgetting» tapaba «Door locked?»). Se leen de proyecto.json, junto a palabras.json.
_pj = os.path.join(os.path.dirname(arg[0]), 'proyecto.json')
PLANOS = []  # segundo en que empieza cada plano
if os.path.exists(_pj):
    _p = json.load(open(_pj))
    for _t in _p['tomas']:
        PLANOS.append(_t['a'] / _p['fps'])
        for _i in _t.get('insertos', []):
            FIJO.insert(0, (_i['a'] / _p['fps'], _i['b'] / _p['fps'], 1480))  # delante: --fijo manda
# piel casi blanca en todo el reparto (guion.json, junto a palabras.json): el detector de caras busca blanco, no beige
_gj = os.path.join(os.path.dirname(arg[0]), 'guion.json')
BLANCOS = False
if os.path.exists(_gj):
    _pi = [(_c.get('rasgos') or {}).get('piel') for _c in json.load(open(_gj)).get('personajes', [])]
    BLANCOS = bool(_pi) and all(_x and min(int(_x[_i:_i + 2], 16) for _i in (1, 3, 5)) >= 225 for _x in _pi)
Y = int(arg[2]) if len(arg) > 2 else 1345
# 70 % (como la referencia), un poco más abajo, y si no, encima de la cabeza. Nunca bajo 1480: el 20 % de abajo lo
# tapan el título y los botones de YouTube Shorts y TikTok.
CAND = [Y, 1480, 1200, 1040, 880, 720]
MAXC = 12  # dos palabras juntas solo si caben en ~12 letras


def cs(t):
    return max(0, int(round(t * 100)))


def ts(c):
    h, c = divmod(c, 360000)
    m, c = divmod(c, 6000)
    s, c = divmod(c, 100)
    return f'{h}:{m:02d}:{s:02d}.{c:02d}'


def limpia(w):
    # fuera comillas; se queda la puntuación final como en la referencia («the emperor,», «once.», «again?»)
    w = re.sub(r'[\"“”]', '', w).replace('…', '...')
    return w.replace('{', '').replace('}', '')


cab = """[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920
WrapStyle: 2
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Palabra,Clips Sub Black,106,&H00FFFFFF,&H00FFFFFF,&H00141414,&H96000000,0,0,0,0,100,100,0,0,1,6,3,5,40,40,0,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
# Grupos de 1-2 palabras (como la referencia), eligiendo el reparto que mejor se lee en todo el texto. Molesta: lo que dura
# menos de 6 cuadros (un parpadeo: «They» duraba 2), partir un nombre («Ma | Jun»), acabar en una palabra que pide la
# siguiente («swear a | cart»), una palabra muy corta sola y los grupos largos. Tres palabras, solo si evitan un parpadeo.
PIDE = set("""a an the this these those all no to of in on at his her its their my your our and or but with for from by
as when like if so el la los las un una de en y o con por para su sus mi tu que al del se""".split())


def puntos(i, j):
    """cuánto molesta el subtítulo con las palabras i..j; None si no puede ser"""
    ws = [pal[k]['w'] for k in range(i, j + 1)]
    n, largo = len(ws), len(' '.join(ws))
    for k in range(i, j):
        if re.search(r'[.,;:?!…]["”]?$', pal[k]['w']) or pal[k + 1]['t0'] - pal[k]['t1'] >= 0.25:
            return None
    if n > 1 and largo > 15:
        return None
    dura = (pal[j + 1]['t0'] if j + 1 < len(pal) else pal[j]['t1'] + 0.4) - pal[i]['t0']
    fin = re.sub(r'\W', '', ws[-1]).lower()
    cierra = re.search(r'[.,;:?!…]["”]?$', ws[-1])
    c = 0.5
    c += 4 + 30 * (0.2 - dura) if dura < 0.2 else 0
    c += 2.5 if n == 3 else 0
    c += 1.5 if n > 1 and largo > MAXC else 0
    c += 1 if n == 1 and len(ws[0]) <= 3 and not cierra else 0
    c += 1 if n == 2 and min(map(len, ws)) > 3 else 0
    if j + 1 < len(pal) and not cierra:
        c += 0.8 if fin in PIDE else 0
        c += 3 if ws[-1][0].isupper() and pal[j + 1]['w'][0].isupper() and len(fin) > 1 else 0
    return c


mejor = [0.0] + [1e9] * len(pal)
de = [0] * (len(pal) + 1)
for j in range(len(pal)):
    for i in range(max(0, j - 2), j + 1):
        c = puntos(i, j)
        if c is not None and mejor[i] + c < mejor[j + 1]:
            mejor[j + 1], de[j + 1] = mejor[i] + c, i
grupos = []
j = len(pal)
while j:
    grupos.insert(0, list(range(de[j], j)))
    j = de[j]

class Caras:
    # Lee el vídeo una sola vez (a 1/4 de tamaño) y guarda, cuadro por cuadro, cuánta piel de personaje (beige cálido,
    # de día y de noche, en HSV de OpenCV) hay en la franja de cada altura posible del subtítulo.
    def __init__(self, ruta):
        import cv2
        cap = cv2.VideoCapture(ruta)
        self.fps = cap.get(cv2.CAP_PROP_FPS) or 30
        self.f = []
        while True:
            ok, im = cap.read()
            if not ok:
                break
            h = cv2.cvtColor(cv2.resize(im, (270, 480), interpolation=cv2.INTER_AREA), cv2.COLOR_BGR2HSV)
            if BLANCOS:  # caras casi blancas: poca saturación y mucha luz (la piedra y la arena son más amarillas)
                m = (h[..., 1] <= 30) & (h[..., 2] >= 175)
            else:
                m = (h[..., 0] >= 5) & (h[..., 0] <= 22) & (h[..., 1] >= 45) & (h[..., 1] <= 115) & (h[..., 2] >= 140)
            # franja del texto (±70 px de alto, a escala 1/4): fracción de piel por columna
            self.f.append({y: m[max(0, (y - 70) // 4):(y + 70) // 4].mean(axis=0) for y in CAND})

    def nota(self, t0, t1, txt):
        """lo que taparía el subtítulo a cada altura (0-1): en el peor cuadro, qué parte de su hueco es cara"""
        a = min(int(t0 * self.fps), len(self.f) - 1)
        b = max(a + 1, min(int(t1 * self.fps) + 1, len(self.f)))
        # ancho del texto (~40 px por letra, medido en el render) más un margen de 60 px a cada lado
        w = len(txt) * 40 + 120
        x0, x1 = max(0, (540 - w // 2) // 4), min(270, (540 + w // 2) // 4 + 1)
        return {y: max(float(c[y][x0:x1].mean()) for c in self.f[a:b]) for y in CAND}


class CarasExactas:
    # Cajas de las caras que se ven en cada cuadro (cejas, ojos y boca), calculadas por el motor con la cámara de verdad
    def __init__(self, ruta, fps):
        d = json.load(open(ruta))
        self.fps = fps
        F = {int(k): v for k, v in d['caras'].items()}
        self.f = {}
        for f, l in F.items():
            self.f[f] = []
            for q, a, b, c, e in l:
                # una cara que cruza la pantalla en un barrido de cámara va borrosa y no se lee: no mueve el subtítulo
                v = [min((((a + c) - (A + C)) * 540) ** 2 + (((b + e) - (B + E)) * 960) ** 2 for A, B, C, E in o) ** 0.5
                     for o in ([x[1:] for x in F.get(g, []) if x[0] == q] for g in (f - 1, f + 1)) if o]
                quieta = max(0.0, min(1.0, (95 - min(v)) / 50)) if v else 0.3
                if quieta:
                    self.f[f].append((quieta, a, b, c, e))

    def nota(self, t0, t1, txt):
        """lo que taparía el subtítulo a cada altura (0-1): qué parte de una cara, en el peor cuadro. Una cara de fondo,
        de menos de 90 px de alto, cuenta menos"""
        w = len(txt) * 40 + 30
        x0, x1 = 540 - w / 2, 540 + w / 2
        n = {y: 0.0 for y in CAND}
        for f in range(int(t0 * self.fps), max(int(t0 * self.fps) + 1, int(t1 * self.fps) + 1)):
            for quieta, a, b, c, d in self.f.get(f, []):
                a, b, c, d = a * 1080, b * 1920, c * 1080, d * 1920
                ancho = min(x1, c) - max(x0, a)
                if ancho <= 0 or d <= b:
                    continue
                k = quieta * ancho / (c - a) * min(1, (d - b) / 90)
                for y in CAND:
                    alto = min(y + 62, d) - max(y - 58, b)
                    if alto > 0:
                        n[y] = max(n[y], k * alto / (d - b))
        return n


def alturas(subs):
    """la altura de cada subtítulo, todos a la vez (Viterbi). Cuesta: tapar una cara, mucho; cambiar de altura dentro del
    mismo plano, bastante; cambiar al cambiar de plano o salirse del 70 % de siempre, poco."""
    lejos = {y: c for y, c in zip(CAND, [0, 0.25, 0.5, 1.2, 2, 2.5])}
    plano = [sum(1 for p in PLANOS if p <= (t0 + min(0.1, (t1 - t0) / 2))) for t0, t1, _ in subs]
    tabla = []  # por subtítulo: {altura: (coste, altura del anterior)}
    for k, (t0, t1, txt) in enumerate(subs):
        fijo = [fy for fa, fb, fy in FIJO if t0 < fb - 0.05 and t1 > fa + 0.05]
        nota = caras.nota(t0, t1, txt) if caras else {Y: 0}
        propio = {fijo[-1]: 0} if fijo else {y: lejos[y] + (60 * n if n >= 0.03 else 0) for y, n in nota.items()}
        fila = {}
        for y, c in propio.items():
            if not tabla:
                fila[y] = (c, None)
                continue
            salto = 2.2 if PLANOS and plano[k] == plano[k - 1] else 0.3
            fila[y] = min((ca + c + (salto + abs(y - ya) / 500 if y != ya else 0), ya) for ya, (ca, _) in tabla[-1].items())
        tabla.append(fila)
    ys = [min(tabla[-1], key=lambda y: tabla[-1][y][0])]
    for fila in reversed(tabla[1:]):
        ys.insert(0, fila[ys[0]][1])
    saltos = [k for k in range(1, len(ys)) if ys[k] != ys[k - 1] and PLANOS and plano[k] == plano[k - 1]]
    return ys, saltos


caras = CarasExactas(CJ, json.load(open(_pj))['fps']) if CJ else Caras(VID) if VID else None
subs = []
for k, g in enumerate(grupos):
    txt = ' '.join(limpia(pal[j]['w']) for j in g).strip()
    if not txt:
        continue
    t0 = cs(pal[g[0]]['t0'])
    sig = cs(pal[grupos[k + 1][0]]['t0']) if k + 1 < len(grupos) else cs(pal[g[-1]]['t1'] + 0.4)
    t1 = min(sig, cs(pal[g[-1]]['t1'] + 0.35))
    t1 = max(t1, min(sig, t0 + 14))
    if any(t0 / 100 < b - 0.05 and t1 / 100 > a + 0.05 for a, b in SIN):
        continue
    subs.append((t0 / 100, t1 / 100, txt))
ys, saltos = alturas(subs)
lin = []
for (t0, t1, txt), y in zip(subs, ys):
    pos = '{\\an5\\pos(540,%d)\\fscx90\\fscy90\\t(0,80,\\fscx100\\fscy100)}' % y
    lin.append(f'Dialogue: 0,{ts(cs(t0))},{ts(cs(t1))},Palabra,,0,0,0,,{pos}{txt}')
open(out, 'w').write(cab + '\n'.join(lin) + '\n')
print(f'{len(lin)} subtítulos ({len(pal)} palabras) -> {out}, {sum(y != Y for y in ys)} fuera del 70 %, '
      f'{len(saltos)} cambian de altura dentro de un plano' + (': ' + ', '.join(subs[k][2] for k in saltos) if saltos else ''))
