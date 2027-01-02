# alturas.py <id> : altura de cada subtítulo por plano; avisa si cambia dentro de un plano
import re,json,sys
i=sys.argv[1]; d='/home/user/clips-studio/shorts/'
p=json.load(open(d+'src/videos/%s/proyecto.json'%i)); T=[(t['id'],t['a'],t['b']) for t in p['tomas']]
def seg(s): h,m,x=s.split(':'); return int(h)*3600+int(m)*60+float(x)
U=[]
for l in open(d+'out/%s/subs.ass'%i):
    if not l.startswith('Dialogue'): continue
    c=l.split(',',9); a,b=seg(c[1]),seg(c[2]); tx=c[9]; y=re.search(r'\\pos\(([\d.]+),([\d.]+)\)',tx) or re.search(r'\\move\(([\d.]+),([\d.]+)',tx)
    f=round(a*30); s=[t for t in T if t[1]<=f<t[2]]; U.append((s[0][0] if s else '?',a,b,float(y.group(2)) if y else 0,re.sub(r'\{[^}]*\}','',tx).strip()))
for t in T:
    L=[u for u in U if u[0]==t[0]]; H=sorted({u[3] for u in L})
    if len(H)>1:
        print(t[0],'%.2f-%.2f'%(t[1]/30,t[2]/30)); [print('   %.2f-%.2f y=%d %s'%(u[1],u[2],u[3],u[4][:40])) for u in L]
