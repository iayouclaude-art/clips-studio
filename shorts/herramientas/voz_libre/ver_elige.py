# ver_elige.py <elige.log>: la clasificación de tomas de elige.py, en corto (una línea por toma)
import ast,sys
for l in open(sys.argv[1]):
    l=l.strip()
    if l.startswith('=='): print(l)
    elif l.startswith('{'):
        d=ast.literal_eval(l); print(' ',d['f'],'ent',d['ent'],'nat',d['nat'],'tono',d['tono'],'reco',d['reco'],'ener',d['ener'],'actor',d['actor'],'rob',d['robot'],'seg',d['seg'],'|',d['dice'][:300])
    elif 'transformers' not in l: print(l[:200])
