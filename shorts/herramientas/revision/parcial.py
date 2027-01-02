"""proyecto.json con solo las tomas cuyos lugares ya tienen todas sus esculturas: parcial.py <carpeta del vídeo> <salida.json>"""
import json, os, re, sys
d, sal = sys.argv[1:3]
P = json.load(open(d + '/proyecto.json'))
s = open('src/motor/esculturas.ts').read()
DE = {m.group(1): re.findall(r"'([^']+)'", m.group(2)) for m in re.finditer(r"^\s*(\w+): \[([^\]]*)\]", s, re.M)}
falta = {}
# suelos y papeles pintados: solo llevan imagen
PLANOS = {'empedrado', 'empapelado', 'cespedr', 'marmolr', 'sueloc'}
def ok(l):
    f = [e for e in DE.get(l, []) if not (os.path.exists(f'public/esculturas/{e}.glb') or (e in PLANOS and os.path.exists(f'public/esculturas/{e}.jpg')))]
    if f: falta[l] = f
    return not f
print({k: (type(v).__name__, len(v) if hasattr(v, '__len__') else v) for k, v in P.items()})
T = [t for t in P['tomas'] if ok(t['lugar'])]
P['tomas'] = T
json.dump(P, open(sal, 'w'), ensure_ascii=False)
print('tomas:', [(t['id'], t.get('a', t.get('de'))) for t in T]); print('faltan:', falta)
