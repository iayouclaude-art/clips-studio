# Línea de tiempo: coloca cada frase y calcula envolvente (boca) por frase.  uso: tl.py <carpeta de voces> 
import json,sys,os,re,numpy as np,soundfile as sf
D=sys.argv[1];P=os.path.dirname(os.path.abspath(__file__));S=json.load(open(P+'/../script.json'));W=json.load(open(D+'/lines.json'))
# silencio (s) ANTES de cada frase; por defecto .10
GAP={'p1':{0:.12,1:.05,2:.10,3:.25,4:.08,5:.75,6:.35,7:.30,8:.60,9:.08,10:.45,11:.10,12:.40,13:.25,14:.35,15:.30,16:1.05,17:.40,18:.15,19:.60,20:.30,21:.55,22:.60,23:.55,24:1.15,25:.20,26:.10,27:.25,28:.35,29:.15,30:2.20,31:.05,32:.45,33:.55,34:.35,35:.20,36:1.75,37:.10,38:.75,39:.85,40:.55,41:1.25},
     'p2':{0:.15,1:.12,2:.45,3:1.35,4:.35,5:.45,6:.20,7:.10,8:.20,9:.35,10:.55,11:.20,12:.45,13:.70,14:1.6,15:.55,16:.95,17:.30,18:.35,19:.15,20:.35,21:1.1,22:.15,23:.35,24:.30,25:.40,26:.65,27:.30,28:.45,29:1.05,30:.45,31:1.0,32:.15,33:.50,34:.9,35:.35,36:2.6,37:.25,38:1.0,39:.20,40:.70,41:.75,42:3.0,43:.70}}
TAIL={'p1':6.6,'p2':7.2};FPS=30
def vow(w):
    v=re.findall(r'[aeiouy]+',w.lower());return [('o' if re.match(r'o|u|wh',x) else 'e' if re.match(r'e|i|y',x) else 'a') for x in v] or ['a']
def load(f,txt): # si aún no hay voz: duración estimada por letras (sólo para ensayar la dirección)
    if os.path.exists(f):return sf.read(f)
    n=int(24000*(.22+len(re.sub(r'\W','',txt))*.062+.14*len(re.findall(r'[.?!,]',txt))));t=np.arange(n)/24000;return np.sin(2*np.pi*150*t)*(.35+.65*np.abs(np.sin(np.pi*4.2*t)))*.3,24000
for p in('p1','p2'):
    t=0;out=[]
    for i,(who,tag,txt) in enumerate(S['parts'][p]['lines']):
        x,sr=load(f'{D}/{p}_{i:02d}.wav',txt);x=x if x.ndim==1 else x.mean(1);h=sr//FPS;n=int(np.ceil(len(x)/h));e=np.array([np.sqrt((x[k*h:(k+1)*h]**2).mean()+1e-12) for k in range(n)]);pk=np.percentile(e,97)+1e-6;v=np.where(e>pk*.10)[0];a,b=v[0]/FPS,(v[-1]+1)/FPS
        en=np.clip((e/pk)**.75*1.05-.10,0,1);en=np.convolve(np.pad(en,1,mode='edge'),[.2,.6,.2],'valid')
        t+=GAP[p].get(i,.10);t0=t-a;o=W.get(f'{p}_{i:02d}');toks=txt.split()
        if o:st=[min(max(a,q[0]),b-.05) for q in o['words']];st[0]=a;good=o['ok']>.55
        else:c=np.cumsum([0]+[len(re.sub(r'\W','',q))+1.6+(2.5 if re.search(r'[.?!,]',q) else 0) for q in toks]);st=[a+(b-a)*q/c[-1] for q in c[:-1]];good=False
        for k in range(1,len(st)):st[k]=max(st[k],st[k-1]+.05)
        words=[[round(t0+st[k],3),round(t0+(st[k+1] if k+1<len(st) else b),3),toks[k],vow(toks[k])] for k in range(len(toks))]
        out.append({'id':f'{p}_{i:02d}','who':who,'text':txt,'at':round(t0,3),'t0':round(t0+a,3),'t1':round(t0+b,3),'dur':round(len(x)/sr,3),'env':[round(float(q),2) for q in en],'words':words,'loud':1.12 if re.search('shout|scream',tag) else .66 if re.search('whisper|quiet|low|tender|small|gentle',tag) else .86,'asr':bool(good)});t=t0+b
    dur=round(t+TAIL[p],2);json.dump({'part':p,'dur':dur,'hook':S['parts'][p]['hook'],'lines':out},open(f'{P}/data/{p}.json','w'));print(p,'duración',dur,'palabras sin whisper:',[o['id'] for o in out if not o['asr']]);print(' '.join(f"{i}:{o['who'][0]}{o['t0']:.1f}-{o['t1']:.1f}" for i,o in enumerate(out)))
