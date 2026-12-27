# Tiempos provisionales de la voz, calculados del guion, para ir montando lugares, tomas y música antes de grabarla.
#   python3 herramientas/voz_libre/provisional.py src/videos/<id> [palabras por segundo, 3.5]
# Escribe palabras.json y envolvente.json (cuánto se abre la boca en cada cuadro), solo si no existe la voz de verdad (voz_libre.flac o voz.wav).
# Con la voz grabada todo se recoloca solo.
import json
import math
import os
import re
import sys

d = sys.argv[1]
ritmo = float(sys.argv[2]) if len(sys.argv) > 2 else 3.5
if any(os.path.exists(os.path.join(d, v)) for v in ('voz_libre.flac', 'voz.wav')):
    sys.exit('ya hay voz de verdad: no toco palabras.json')
F = json.load(open(os.path.join(d, 'guion.json')))['frases']
W, t = [], 0.07
for fr in F:
    P = (fr if isinstance(fr, str) else fr.get('texto') or fr.get('t') or fr['frase']).split()
    for p in P:
        n = max(2, len(re.sub(r'[^A-Za-z0-9]', '', p)))
        dur = 0.075 + 0.046 * n
        W.append([p, t, t + dur])
        t += dur + (0.22 if p.endswith('…') or p.endswith('...') else 0.12 if p[-1] in ',:' else 0.28 if p[-1] in '.!?' else 0.0)
k = (len(W) / ritmo) / t
out = [{'w': w, 'a': round(a * k * 30), 'b': max(round(a * k * 30) + 1, round(b * k * 30))} for w, a, b in W]
json.dump(out, open(os.path.join(d, 'palabras.json'), 'w'), ensure_ascii=False, indent=0)
E = [0.0] * (out[-1]['b'] + 90)
for i, w in enumerate(out):
    for f in range(w['a'], w['b']):
        E[f] = round(0.6 + 0.24 * math.sin(f * 1.55 + i * 0.7), 3)
json.dump(E, open(os.path.join(d, 'envolvente.json'), 'w'))
print(f'{len(out)} palabras, acaba en el cuadro {out[-1]["b"]} ({out[-1]["b"] / 30:.1f} s): PROVISIONAL')
