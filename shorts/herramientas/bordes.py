# bordes.py <src/videos/id> <mundo.ts> [mundo.ts …]: luces y objetos que se encienden o aparecen a 1-4 cuadros de un corte de toma
# (se ven como un destello: el sensor salía dos cuadros a oscuras, la bola del primer plano asomaba tres cuadros antes, 23-12-2026).
# Mira los sg(<cuadro>), los entre(M, …, a, b) y las comparaciones f >= <cuadro>. Solo importa si las dos tomas son del mismo lugar.
import json, re, sys
P = json.load(open(sys.argv[1].rstrip('/') + '/proyecto.json'))
C = [t['a'] for t in P['tomas']] + [P['total']]
T = {t['a']: t for t in P['tomas']}
ant = {b['a']: a for a, b in zip(P['tomas'], P['tomas'][1:])}
for f in sys.argv[2:]:
    for i, l in enumerate(open(f), 1):
        n = [float(x) for x in re.findall(r'sg\((\d+(?:\.\d+)?)\)', l)] + [float(m) for m in re.findall(r'\bf\s*(?:>=|<=|>|<)\s*(\d{2,4})\b', l)]
        m = re.search(r'entre\(M,.*?(\d+(?:\.\d+)?), (\d+(?:\.\d+)?)\)', l)
        n += [float(m.group(1)), float(m.group(2))] if m else []
        for x in n:
            for c in C:
                if 0.5 < abs(x - c) <= 4:
                    a, b = ant.get(c), T.get(c)
                    lug = f"{a['lugar'] if a else '-'} → {b['lugar'] if b else 'fin'}"
                    print(f"{f.split('/')[-1]}:{i} cuadro {x:g}, corte {c} ({x - c:+g}) {lug} | {l.strip()[:110]}")
