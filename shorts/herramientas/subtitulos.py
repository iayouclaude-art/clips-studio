# Subtítulos de UNA palabra (versión aparte; la principal va sin subtítulos, como pide la skill).
# Letra blanca muy gruesa con contorno negro, al centro del cuadro, con un pequeño «pop» al entrar.
# Uso: python3 herramientas/subtitulos.py src/videos/<nombre>/palabras.json out/subs.ass [y=1060]
import json
import re
import sys

pal = json.load(open(sys.argv[1]))
out = sys.argv[2]
Y = int(sys.argv[3]) if len(sys.argv) > 3 else 1060


def cs(t):
    return max(0, int(round(t * 100)))


def ts(c):
    h, c = divmod(c, 360000)
    m, c = divmod(c, 6000)
    s, c = divmod(c, 100)
    return f'{h}:{m:02d}:{s:02d}.{c:02d}'


cab = f"""[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920
WrapStyle: 2
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Palabra,Inter Black,150,&H00FFFFFF,&H00FFFFFF,&H00000000,&H64000000,-1,0,0,0,100,100,0,0,1,12,4,5,40,40,0,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
lin = []
for i, p in enumerate(pal):
    w = re.sub(r'^[\"“”‘’\']+|[\"“”‘’\'.,;:…]+$', '', p['w'])
    if not w:
        continue
    t0 = cs(p['t0'])
    sig = cs(pal[i + 1]['t0']) if i + 1 < len(pal) else cs(p['t1'] + 0.4)
    t1 = min(sig, cs(p['t1'] + 0.35))
    t1 = max(t1, min(sig, t0 + 12))
    txt = '{\\an5\\pos(540,%d)\\fscx82\\fscy82\\t(0,90,\\fscx100\\fscy100)}%s' % (Y, w.replace('{', '').replace('}', ''))
    lin.append(f'Dialogue: 0,{ts(t0)},{ts(t1)},Palabra,,0,0,0,,{txt}')
open(out, 'w').write(cab + '\n'.join(lin) + '\n')
print(f'{len(lin)} palabras -> {out}')
