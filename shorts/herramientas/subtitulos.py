# Subtítulos al estilo de la referencia (medidos en el vídeo de ejemplo): una o dos palabras a la vez, tal como se
# dicen (con su puntuación), letra blanca gruesa con contorno negro fino y sombra suave, a un 70 % de la altura.
# La skill pide la versión principal sin subtítulos: esta es la versión aparte.
# Uso: python3 herramientas/subtitulos.py src/videos/<nombre>/palabras.json out/subs.ass [y=1345]
import json
import re
import sys

pal = json.load(open(sys.argv[1]))
out = sys.argv[2]
Y = int(sys.argv[3]) if len(sys.argv) > 3 else 1345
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
Style: Palabra,Inter ExtraBold,86,&H00FFFFFF,&H00FFFFFF,&H00141414,&H96000000,-1,0,0,0,100,100,0,0,1,5,4,5,40,40,0,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
# grupos de 1-2 palabras: se junta una palabra corta con la siguiente si no termina en puntuación y caben
grupos = []
i = 0
while i < len(pal):
    g = [i]
    w = pal[i]['w']
    if i + 1 < len(pal) and not re.search(r'[.,;:?!…]["”]?$', w):
        nx = pal[i + 1]['w']
        if (len(w) <= 3 or len(nx) <= 3) and len(w) + 1 + len(nx) <= MAXC and pal[i + 1]['t0'] - pal[i]['t1'] < 0.25:
            g.append(i + 1)
    grupos.append(g)
    i = g[-1] + 1
lin = []
for k, g in enumerate(grupos):
    txt = ' '.join(limpia(pal[j]['w']) for j in g).strip()
    if not txt:
        continue
    t0 = cs(pal[g[0]]['t0'])
    sig = cs(pal[grupos[k + 1][0]]['t0']) if k + 1 < len(grupos) else cs(pal[g[-1]]['t1'] + 0.4)
    t1 = min(sig, cs(pal[g[-1]]['t1'] + 0.35))
    t1 = max(t1, min(sig, t0 + 14))
    pos = '{\\an5\\pos(540,%d)\\fscx90\\fscy90\\t(0,80,\\fscx100\\fscy100)}' % Y
    lin.append(f'Dialogue: 0,{ts(t0)},{ts(t1)},Palabra,,0,0,0,,{pos}{txt}')
open(out, 'w').write(cab + '\n'.join(lin) + '\n')
print(f'{len(lin)} subtítulos ({len(pal)} palabras) -> {out}')
