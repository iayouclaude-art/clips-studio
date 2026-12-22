# «casting» de efectos: qué grabación (y qué trozo) se parece más a lo que pasa en pantalla
import sys, json, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'oidos'))
import escucha as E, numpy as np, soundfile as sf
C='/home/user/sonidos_cc0/candidatos/'
T={'piedra_desliza':('a heavy stone slab sliding down, stone grinding on stone',.8),'piedra_cae':('a huge heavy stone block landing with a deep thud',.9),
 'grillos':('crickets chirping on a calm summer night',4),'tren':('a subway train arriving at the station and braking',3),'autobus':('a city bus driving past on the street',2.5),
 'mazazo':('a sledgehammer smashing a metal machine',.7),'monedas':('coins pouring out of a machine onto the floor',1.6),'spray':('spraying graffiti with a spray paint can',.8),
 'reloj':('a wall clock ticking loudly in a quiet room',1.6),'murmullo':('people chatting politely at an elegant party',2.5),'copas':('champagne glasses clinking in a toast',.7)}
MAL=['static noise','a digital glitch','a distorted recording','silence','electronic synthesizer sound','a person talking']
tit={l.split('\t')[0]:l.split('\t')[3] for l in open('/home/user/sonidos_cc0/indice.tsv')}
S=json.load(open(C+'lista_todo.json')); mal=E.texto(MAL)
for k in sys.argv[1].split(','):
    d,w=T[k]; et=E.texto([d])[0]; Q=[]
    for i in S[k]:
        try: x,sr=sf.read(C+i+'.wav')
        except Exception: continue
        n=int(w*sr); 
        if len(x)<=n*1.3: V=[0]
        else:
            b=int(.1*sr); e=np.array([np.sqrt((x[j:j+n]**2).mean()) for j in range(0,len(x)-n,b)]); V=[int(np.argmax(e))*b]
            if len(x)>3*n: V.append(int(np.argsort(e)[len(e)//2])*b)
        for v in V: Q.append((i,v/sr,x[v:v+n]))
    A=E.audio([q[2] for q in Q]); s=A@et; m=(A@mal.T).max(1); o=np.argsort(-(s-.4*m))[:6]
    print(f'== {k}: «{d}»')
    for j in o: 
        x=Q[j][2]; print(f"   {Q[j][0]:>7s} desde {Q[j][1]:5.2f} s  parecido {s[j]:.2f} (malo {m[j]:.2f})  pico {20*np.log10(abs(x).max()+1e-9):5.1f} rms {20*np.log10(np.sqrt((x**2).mean())+1e-9):5.1f}  {tit[Q[j][0]][:50]}")
