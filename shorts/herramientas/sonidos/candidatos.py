# reúne candidatos por palabras (título, etiquetas, descripción) y los guarda a 48 kHz para que los «oídos» elijan
import re, sys, json, io, os, glob
import numpy as np, pyarrow.parquet as pq, soundfile as sf
from scipy import signal
from math import gcd
D='/home/user/sonidos_cc0/'
N={ # necesidad: (título/etiquetas, descripción, mín s, máx s)
 'piedra_desliza':(r'stone|rock|concrete|slab|brick|tomb|granite|statue|grind',r'scrap|grind|slid|drag|stone',.4,12),
 'piedra_cae':(r'stone|rock|concrete|heavy|thud|boulder|slam|drop|impact',r'thud|heavy|thump|deep|low',.3,6),
 'grillos':(r'cricket|cicada|insect|night',r'cricket|insect|chirp|night',4,30),
 'tren':(r'subway|metro|train|tram|underground',r'arriv|brak|approach|train|rail|screech',3,30),
 'autobus':(r'\bbus\b|diesel|truck|lorry|coach',r'engine|vehicle|bus|diesel|pass',2,20),
 'mazazo':(r'metal|hammer|anvil|locker|sheet|dumpster|bang|crash|smash|hit',r'metal',.3,5),
 'monedas':(r'coin|money|change|slot|cash|penn',r'coin|metal|jingl|clink',.5,8),
 'spray':(r'spray|graffiti|aerosol|paint',r'spray|hiss|aerosol|can',.4,10),
 'reloj':(r'clock|tick|metronome|pendulum',r'tick|clock',1,30),
 'murmullo':(r'crowd|murmur|party|restaurant|chatter|banquet|reception|walla|people|foyer|lobby',r'crowd|chatter|murmur|convers|people|voices',4,30),
 'copas':(r'clink|glass|toast|cheers|wine',r'glass|clink',.3,8),
}
L=[(l.rstrip('\n').split('\t')+['']*6)[:6] for l in open(D+'indice.tsv')]
sel={}
for k,(a,b,lo,hi) in N.items():
    if len(sys.argv)>1 and k not in sys.argv[1].split(','): continue
    A,B=re.compile(a,re.I),re.compile(b,re.I); q=[]
    for i,f,s,t,g,c in L:
        if lo<=float(s)<=hi and A.search(t+' '+g):
            q.append((3*len(set(x.lower() for x in A.findall(t)))+len(set(x.lower() for x in A.findall(g)))+min(4,len(set(x.lower() for x in B.findall(c)))),i))
    q.sort(reverse=True); sel[k]=[i for _,i in q[:28]]
json.dump(sel,open(D+'candidatos/lista_'+(sys.argv[1] if len(sys.argv)>1 else 'todo')[:20].replace(',','_')+'.json','w'))
ids={i for v in sel.values() for i in v if not os.path.exists(f'{D}candidatos/{i}.wav')}
idx={p[0]:(p[1],p[3]) for p in L if p[0] in ids}; files=sorted(glob.glob(D+'bruto/*.parquet')); gr={}
for i,(fr,t) in idx.items(): gr.setdefault(tuple(map(int,fr.split(':'))),[]).append(i)
PF={k:pq.ParquetFile(f) for k,f in enumerate(files)}; col=PF[0].schema_arrow.names; nom=[c for c in col if c in ('name','id','freesound_id')][0]
for (f,g),I in sorted(gr.items()):
    t=PF[f].read_row_group(g,columns=[nom,'audio']); M=[str(x) for x in t.column(nom).to_pylist()]
    for i in I:
        k=next((j for j,x in enumerate(M) if x==i or x.split('.')[0]==i or x.split('_')[0]==i),None)
        if k is None: continue
        x,sr=sf.read(io.BytesIO(t.column('audio')[k].as_py()['bytes']),always_2d=True); x=x.mean(1)
        if sr!=48000: q=gcd(48000,sr); x=signal.resample_poly(x,48000//q,sr//q)
        sf.write(f'{D}candidatos/{i}.wav',x.astype(np.float32),48000,subtype='FLOAT')
print({k:len(v) for k,v in sel.items()},'extraídos',len(ids))
