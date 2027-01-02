#!/usr/bin/env python3
"""Cuadros que conviene fotografiar de un vídeo: el segundo, el del medio y el penúltimo de cada toma (y los golpes).
Uso: python3 herramientas/lista_fotos.py src/videos/<id> [S01 S02 …] [--uno]   →  12,40,60,… para fotos.mjs
--uno: solo un cuadro por toma, a los dos tercios (la primera ojeada, para ver composición y fallos gordos)."""
import json, sys

a = [x for x in sys.argv[1:] if not x.startswith('--')]
P = json.load(open(a[0].rstrip('/') + '/proyecto.json'))
F = []
for t in P['tomas']:
    if a[1:] and t['id'] not in a[1:]:
        continue
    n = t['b'] - t['a']
    if '--uno' in sys.argv:
        F.append(t['a'] + int(n * 0.66))
    else:
        F += [t['a'] + 1, t['a'] + n // 2, t['b'] - 2] + [g + 2 for g in t.get('golpes', []) if t['a'] <= g + 2 < t['b']]
print(','.join(str(f) for f in sorted(set(F))))
