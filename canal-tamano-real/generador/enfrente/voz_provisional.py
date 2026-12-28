# voz.json provisional (duraciones estimadas) para probar la línea de tiempo antes de que acaben las voces
import json, os, sys
G = json.load(open('enfrente/guion.json'))
real = {}
if os.path.exists('enfrente/audio/voz.json'):
    real = {s['id']: s for s in json.load(open('enfrente/audio/voz.json'))['segs']}
out = []
for s in G['segmentos']:
    if s['id'] in real and real[s['id']].get('texto') == s['texto']: out.append(real[s['id']]); continue
    toks = s['texto'].split()
    dur = len(s['texto']) / 14.5 + 0.3
    pal = []; t = 0.1
    for w in toks:
        d = (len(w) + 1) / (len(s['texto']) + len(toks)) * (dur - 0.2)
        pal.append({'t0': round(t, 3), 't1': round(t + d * 0.9, 3)}); t += d
    out.append({'id': s['id'], 'archivo': s['id'] + '.wav', 'dur': round(dur, 3), 'palabras': pal, 'boca': [0.5 if (i // 3) % 2 else 0.1 for i in range(int(dur * 30))]})
json.dump({'segs': out}, open(sys.argv[1], 'w'))
print(len(real), 'reales de', len(out))
