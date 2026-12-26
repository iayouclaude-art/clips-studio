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
 # sumo (23-12-2026)
 'palmada':(r'slap|smack|body|punch|belly|flesh|spank',r'slap|flesh|skin|body|smack|punch',.08,4),
 'cuerpo_cae':(r'fall|thud|body|tackle|floor|collapse|drop',r'thud|fall|body|heavy|thump',.2,5),
 'calculadora':(r'adding machine|calculator|typewriter|printer|receipt|cash register|ticker|dot matrix|teletype',r'print|mechanic|machine|click|paper',.4,20),
 'cepillo':(r'brush|scrub|sponge|sweep|broom',r'scrub|brush|scratch|sweep|rub',.4,15),
 'agua':(r'splash|bath|tub|water|sink|washing',r'splash|water|bath|drip',.3,15),
 'moneda_gira':(r'coin',r'spin|roll|coin|wobbl|flip',.3,8),
 'papeles':(r'paper|page|shuffl|book|flip|sheet',r'paper|page|rustl|flip|shuffl',.4,12),
 'lapiz':(r'pencil|writ|scribbl|chalk|blackboard|drawing',r'pencil|writ|scribbl|chalk|scratch',.5,15),
 'cojin':(r'pillow|cushion|thump|sofa|couch|bag|mattress',r'thump|soft|pillow|thud|muffled',.1,4),
 'camaras':(r'camera|shutter|flash|photo|paparazzi',r'camera|shutter|click',.1,12),
 'sirena':(r'siren|police|patrol',r'siren|police|wail',1.5,30),
 'movil_vibra':(r'phone|vibrat|mobile|cell|buzz',r'vibrat|buzz|phone',.3,10),
 'mensaje':(r'notification|message|sms|alert|ding|bell|chime|mobile',r'notif|ding|chime|bell|tone',.1,3),
 'teclas':(r'typing|keypad|keyboard|phone|button|type',r'typ|key|click|press',.4,12),
 'estadio':(r'crowd|stadium|arena|cheer|audience|match|game',r'crowd|cheer|roar|stadium|applau',3,30),
 'escuela':(r'school|bell|class',r'bell|ring|school',.5,12),
 'esfuerzo':(r'grunt|effort|strain|groan|\bmale\b|\bman\b|exert|fight',r'grunt|groan|effort|strain|man',.2,4),
 'pena':(r'sigh|sob|\bcry|whimper|moan|sad',r'sigh|sob|cry|whimper|sad',.3,5),
 'bocina':(r'horn|honk|\bcar\b|klaxon',r'horn|honk|beep',.2,5),
 'confeti':(r'popper|party|confetti|firework|cracker|pop',r'pop|bang|firework|confetti',.1,5),
 'madera':(r'wood|clap|block|stick|claves|knock',r'wood|clap|knock|sharp',.05,2),
 # árbol de la selva (23-12-2026)
 'helicoptero':(r'helicopter|chopper|rotor',r'helicopter|rotor|blade|engine',3,30),
 'selva':(r'jungle|rainforest|forest|tropical|amazon',r'bird|jungle|forest|tropical|insect',5,30),
 'ranas':(r'frog|toad|swamp|pond',r'frog|croak|toad',1,30),
 'guacamayo':(r'parrot|macaw|parakeet|cockatoo|crow|bird',r'parrot|squawk|screech|macaw',.3,10),
 'telefono':(r'telephone|phone|rotary|ringing',r'ring|telephone|bell',1,15),
 'corte_cable':(r'scissor|snip|cut|plier|clipper|wire',r'snip|cut|scissor|click|metal',.1,4),
 'bip':(r'beep|bomb|timer|countdown|alarm',r'beep|alarm|timer|electronic',.3,10),
 'chispa':(r'electric|spark|zap|short|buzz|neon|arc',r'electric|spark|zap|buzz',.2,8),
 'interruptor':(r'switch|breaker|lever|power|generator',r'switch|click|clunk|power|hum',.1,6),
 'rio':(r'river|stream|creek|brook|lake|shore',r'water|stream|flow|river|lapp',5,30),
 'plop':(r'plop|drop|splash|bubble|stone|water',r'splash|plop|drop|water',.1,3),
 'cuerda':(r'rope|zip|cable|slide|pulley|winch|whirr',r'zip|rope|slid|whir|friction',.3,8),
 'hojas':(r'leaves|bush|foliage|rustl|branch|grass',r'rustl|leaves|bush|branch|grass',.5,12),
 'sonarse':(r'nose|blow|tissue|sneeze|sniff',r'nose|sniff|blow|sneez',.3,5),
 'llanto_hombre':(r'cry|sob|weep|\bman\b|\bmale\b',r'sob|cry|weep|whimper',.5,8),
 'pestillo':(r'latch|suitcase|briefcase|case|clasp|lock|toolbox',r'latch|click|snap|case|lock|metal',.1,5),
 'bebe':(r'baby|infant|toddler|giggl',r'baby|giggl|laugh|coo',.4,8),
 'silla':(r'chair|squeak|swivel|creak|office',r'squeak|creak|chair|roll',.2,6),
 'campanilla':(r'chime|wind chime|bell|magic|glitter|sparkle|mark tree',r'chime|sparkl|tinkl|bell|magic',.5,10),
 'buho':(r'owl|hoot|night bird',r'owl|hoot',.4,10),
 'ay':(r'\bow\b|ouch|yelp|\bpain\b|\bhurt\b|scream|shout',r'yelp|ouch|pain|yell|shout|man',.1,3),
 'mosca':(r'fly|mosquito|bee|buzz|insect',r'buzz|fly|mosquito|insect',.4,10),
 'risa_hombre':(r'laugh|chuckle|haha',r'\bman\b|\bmale\b|\bmen\b|\bguy\b',.5,9),
 'tela':(r'cloth|fabric|sheet|flag|tarp|cape|blanket|towel',r'cloth|fabric|flap|flutter|sheet|whoosh',.2,5),
 # la roca (26-12-2026)
 'gaviotas':(r'gull|seagull',r'gull|call|cry|squawk|sea',2,26),
 'gaviota_rie':(r'gull|seagull',r'laugh|call|cry|squawk|single|sharp',.3,26),
 'mar_rocas':(r'wave|ocean|\bsea\b|surf|shore|coast|beach|swell',r'wave|surf|break|crash',5,30),
 'roca_rueda':(r'rubble|debris|rock|stone|brick|demoli|collapse|crash|landslide|explosion',r'rubble|debris|crash|collaps|rumbl|stone',.8,14),
 'canonazo':(r'cannon|explosion|explod|boom|blast|artillery|mortar',r'explos|boom|cannon|blast|deep',.6,10),
 'mecha':(r'fuse|sparkler|fizz|sizzl|firecracker|sparks|match|burn',r'hiss|sizzl|fuse|spark|crackl|fizz',.8,15),
 'cuerda_cruje':(r'rope|creak|wood|ship|boat|mast|rigging|strain|squeak',r'creak|groan|strain|stretch|rope',.3,12),
 'galope':(r'horse|gallop|hoof|hooves|cow|bull|stampede|running',r'gallop|hoof|hooves',1,15),
 'bufido':(r'snort|horse|bull|cow|pig|growl|grunt|breath',r'snort|exhal|grunt|huff|nostril',.15,4),
 'trinquete':(r'ratchet|winch|crank|gear|capstan|chain|lift',r'ratchet|click|clank|mechanic|chain',.5,25),
 'vapor':(r'steam|hiss|air|pressure|kettle|whistle',r'hiss|steam|air|pressur',.3,6),
 'barra_piedra':(r'crowbar|shovel|pick|chisel|metal|iron|hammer|clang|anvil',r'stone|rock|clang|concrete|metal',.12,4),
 'taberna':(r'\bpub\b|\bbar\b|tavern|crowd|party|restaurant|people|chatter',r'laugh|chatter|glass|pub|bar|convers',5,30),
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
