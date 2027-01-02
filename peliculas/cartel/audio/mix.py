"""Mezcla final de una parte.  uso: mix.py p1 <carpeta de voces> <salida.wav>"""
import sys, json, os, re, numpy as np, soundfile as sf
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); import sfx as X
from sfx import SR,T,add,reverb,lp,hp,bp,fade,norm
import pedalboard as pb
P,VO,OUT = sys.argv[1:4]; ROOT = os.path.dirname(os.path.abspath(__file__))+'/..'; TL = json.load(open(f'{ROOT}/film/data/{P}.json')); N = int(TL['dur']*SR); L = TL['lines']
a = lambda i:L[i]['t0']; b = lambda i:L[i]['t1']; w = lambda i,k:L[i]['words'][k][0]; db = lambda v:10**(v/20)
VOX,SFX,MUS,AMB = (np.zeros((N,2)) for _ in range(4)); t = np.arange(N)/SR
def put(bus,x,at,g=0.,pan=0.):
    """suma a un bus: g en dB, pan de -1 (izquierda) a 1"""
    if at<0: x = x[int(-at*SR):]; at = 0
    i = int(at*SR); n = min(len(x),N-i)
    if n<=0: return
    if x.ndim==1: q = (pan+1)*np.pi/4; x = np.stack([x*np.cos(q),x*np.sin(q)],1)*1.0
    bus[i:i+n] += x[:n]*db(g)
def curve(pts): p = np.array(pts,float); return np.interp(t,p[:,0],p[:,1])
def steps(bus,t0,t1,rate,kind,g0,g1=None,pan=0.,rev=None):
    k = t0; i = 0
    while k<t1:
        u = (k-t0)/(t1-t0); s = X.step(kind,X.R.uniform(.8,1.1)); s = reverb(s,*rev) if rev else s; put(bus,s,k+X.R.uniform(-.012,.012),g0+((g1 if g1 is not None else g0)-g0)*u,pan+(.10 if i%2 else -.10)); k += 1/rate; i += 1
def hearts(pts,g=-13):
    """latidos siguiendo una curva de pulsaciones [(t, ppm, nivel 0-1)]; nivel 0 = callado"""
    p = np.array(pts,float); k = p[0,0]
    while k<p[-1,0]:
        ppm = np.interp(k,p[:,0],p[:,1]); lv = np.interp(k,p[:,0],p[:,2])
        if lv>.04: put(MUS,X.heart(1,min(.25,.34*60/ppm)),k,g+20*np.log10(lv))
        k += 60/ppm
def voices(place):
    for i,l in enumerate(L):
        f = f'{VO}/{l["id"]}.wav'
        if not os.path.exists(f): continue
        x,sr = sf.read(f); x = x if x.ndim==1 else x.mean(1)
        if sr!=SR: x = X.fftconvolve(np.repeat(x,SR//sr),np.ones(1),'same')
        o = place(i,l) or {}; x = np.pad(x,(0,int(.05*SR)))
        if o.get('phone'): x = np.tanh(bp(x,420,3300,3)*3.2)*.26; c = [pb.Compressor(-22,3,2,80)]
        else: c = [pb.HighpassFilter(85),pb.Compressor(-23,2.6,4,90),pb.PeakFilter(3400,2.2,.8),pb.HighShelfFilter(7500,1.5)]
        x = pb.Pedalboard(c)(x.astype('float32'),SR).astype(float); x *= .125/np.sqrt((x[np.abs(x)>.02*np.abs(x).max()]**2).mean()); x = np.tanh(x*1.05)/1.05
        g = 20*np.log10(l['loud']/.95)*.55+o.get('g',0); far = o.get('far',0)
        if far: x = lp(x,9000-5200*far,1)
        put(VOX,reverb(x,o.get('t60',.5),o.get('wet',.05)+.16*far,.022,250,4200),l['at'],g,0)
def master(target=-16.0):  # mismo volumen que los videos de referencia; limitador sin ganancia automatica (el de pedalboard sube el nivel solo)
    e = np.sqrt(lp(np.clip(VOX.sum(1)**2,0,None),6,1).clip(0)); duck = 1/(1+(e/.06)**1.2*.55); m = VOX+SFX*(.75+.25*duck)[:,None]+(MUS*duck[:,None]*db(MG)+AMB*(.7+.3*duck)[:,None])
    m = m*(np.minimum(1,(N/SR-t)/.25).clip(0))[:,None]; m = pb.Pedalboard([pb.HighpassFilter(28),pb.Compressor(-16,1.8,12,160)])(m.astype('float32').T,SR); A,B = OUT+'.tmp.wav',OUT+'.tmp2.wav'; sf.write(A,m.T.astype('float32'),SR,subtype='FLOAT')
    import subprocess; lu = lambda f: float(re.findall(r'I:\s+(-?[\d.]+) LUFS',subprocess.run(['ffmpeg','-hide_banner','-nostats','-i',f,'-af','ebur128=framelog=quiet','-f','null','-'],capture_output=True,text=True).stderr)[-1]); I = lu(A); g = target-I
    for _ in range(3):
        subprocess.run(['ffmpeg','-v','error','-y','-i',A,'-af',f'volume={g:.2f}dB,aresample=192000,alimiter=limit=0.80:attack=3:release=70:level=disabled,aresample=48000','-c:a','pcm_s16le',B],check=True); J = lu(B); g += target-J
        if abs(target-J)<.25: break
    os.replace(B,OUT); os.remove(A); print(P,'antes',I,'LUFS  final',J,'LUFS  duracion',round(N/SR,2))
MG=-10.  # nivel general de graves y música, ajustado a la referencia
def bed(K,g=-21): put(MUS,X.drone(N/SR,K)[:,None]*np.ones(2),0,g)

def p2():
    END = b(31)+1.0; TIN=b(2)+.15; TS=TIN+1.95; TC=TS+.45; TG=b(19)+.30; TB=TG+.95; TP=b(14)+.35; TA=b(14)+1.55; TO=a(25)-1.35
    voices(lambda i,l:{15:{'phone':1,'g':1.5},17:{'phone':1,'g':1.5},20:{'far':.35},22:{'far':.2},23:{},24:{'far':.15}}.get(i))
    out = curve([(0,1),(TC-.05,1),(TC+.05,.22),(b(24)+.25,.22),(b(24)+.6,1),(TL['dur'],1)])   # dentro del coche la calle se apaga
    put(AMB,X.wind(N)*(out[:,None]),0,-34); B = X.birds(N,1.3); put(AMB,B*(out*curve([(0,.8),(a(28),.8),(a(29),.2),(a(31),0),(END,0)]))[:,None],0,-25)
    e0 = b(9)+.5; e1 = b(20)+.7; n = int((e1-e0)*SR); q = np.arange(n)/SR+e0; rpm = np.interp(q,[e0,e0+.3,e0+.8,TG-.05,TG+.5,TB-.1,TB+.3,e1-.2,e1],[300,1500,820,820,3300,3000,800,800,250]); put(SFX,fade(X.engine(n,rpm),.05,.25),e0,-27)
    bed(curve([(0,.6),(b(1),.6),(a(2),.35),(TIN,.7),(TC,.5),(a(3),.28),(b(5),.30),(a(6),.5),(a(8),.6),(a(9),.85),(b(9),.6),(b(9)+1.1,.8),(a(11),.7),(b(12),.85),(a(13)-.1,.15),(a(13),1),(a(14),.8),(TP,.5),(a(15),.85),(b(17),.7),(a(18),1),(TG,.9),(TB,1),(a(20),.5),(b(22),.3),(b(24),.35),(a(25),.6),(a(26),.15),(b(27),.15),(a(28),.45),(a(29)-.05,.1),(a(29)+.1,.9),(a(30),.7),(b(30),.9),(a(31)-.2,.15),(a(31),.3),(b(31)+.2,1),(END,.5),(TL['dur'],.35)]),-20)
    hearts([(.05,108,.8),(b(1),112,.8),(TIN,140,1),(TC,128,.7),(a(3),96,.4),(a(6),100,.6),(a(9),112,.9),(b(9)+1,120,.9),(b(12),136,1),(a(13),80,1),(a(14),140,.9),(a(15),136,.7),(b(17),140,.9),(TG,160,1),(TB,160,0),(b(22),110,.0),(a(25),110,.6),(a(26),90,.0),(a(28),84,.7),(b(28),84,.9),(a(29)+.05,70,0),(a(30),104,.8),(b(30),110,1),(a(31)-.25,60,1),(a(31)-.05,56,0),(b(31)+.1,60,0)])
    for k,g in ((0,-9),(TIN-.05,-10),(TC,-11),(a(9)-.1,-10),(b(9)+1.08,-9),(w(11,2)-.05,-7),(a(12)-.1,-8),(a(13)-.28,-5),(a(14)-.55,-8),(a(16)-.1,-11),(a(18)-.2,-7),(TG,-8),(TB,-5),(w(22,3)-.1,-9),(a(28)-.1,-10),(a(29)-.12,-5),(w(30,1)+.1,-8),(a(31)-.48,-6),(b(31)+.15,-4),(END,-6)): put(MUS,X.boom(hit=.4+.4*X.R.random()),k,g)
    for k,g in ((a(1)-.12,-19),(TIN-.05,-18),(TC+.1,-21),(a(3)-.34,-21),(a(7)-.28,-21),(a(11)-.35,-21),(a(13)-.26,-17),(a(14)-.75,-19),(a(15)-.15,-20),(a(18)-.22,-17),(a(21)-.2,-20),(a(22)-.22,-20),(a(26)-.35,-19),(a(28)-.32,-20),(a(29)-.12,-16),(a(30)-.34,-19),(a(31)-.5,-16)): put(SFX,X.whoosh(.38+.08*X.R.random(),240,2600+1200*X.R.random()),k,g,X.R.uniform(-.3,.3))
    for k,d,g in ((a(13)-.27,1.0,-20),(w(11,2)-.05,.7,-23),(a(29)-.12,.7,-20),(b(31)+.15,1.3,-15)): put(MUS,X.suck(d),k-d,g)
    steps(SFX,TIN+.05,TIN+1.3,3.4,'concrete',-19,-17); steps(SFX,b(24)+.75,TO+.3,2.3,'concrete',-23); steps(SFX,a(26)-.8,a(26)+.3,3.2,'concrete',-29,-22,-.3)
    for k,d,g in ((.1,.4,-28),(a(1)+.2,.4,-29),(TIN+1.3,.6,-21),(a(6)-.05,.4,-26),(a(10)-.1,.4,-25),(a(13)+.2,.4,-27),(a(18)-.2,.4,-24),(TG+.3,.35,-23),(TB,.5,-19),(w(22,3)-.35,.35,-25),(a(26)+.3,.5,-24)): put(SFX,X.cloth(d),k,g,X.R.uniform(-.2,.2))
    for k,g in ((b(9)+1.15,-20),(b(9)+1.3,-22),(a(11)-.3,-20),(w(11,1)-.1,-20),(w(11,2)-.12,-19),(a(12)-.15,-20),(a(30)-.1,-22)): put(SFX,X.page(),k,g)
    put(SFX,X.door_close(),TC-.03,-9,.3); put(SFX,X.thud(),b(9)+1.06,-12); put(SFX,X.tick(900),b(9)+1.04,-14)
    for k in (a(14)-.56,a(14)-.50): put(SFX,X.thud(),k,-13); put(SFX,X.slap(),k,-16)          # cierre centralizado
    for i in range(6): put(SFX,X.slap(),a(14)-.1+i*.21,-26,.3); put(SFX,X.thud(),a(14)-.1+i*.21,-24,.3)
    for i in range(3): put(SFX,X.vibrate(.34),TP+i*.42,-21); 
    put(SFX,X.ring(),TP,-25); put(SFX,X.pop(700),TA-.02,-18)
    for k0,d in ((TS+.1,1.5),(a(15)-.1,b(15)-a(15)),):                                         # golpes en el cristal
        for k in np.arange(k0,k0+d,.30): put(SFX,lp(X.thud(),900),k,-17,.3)
    hn = X.T(1.15); h = np.tanh(2.2*sum(np.sin(2*np.pi*f*m*hn)/m for f in (415,523) for m in (1,2,3,4)))*.5; put(SFX,fade(h,.012,.08),TG+.50,-17); put(SFX,X.skid(.8),TB-.45,-17); put(SFX,X.thud(),TB,-9)
    put(SFX,X.siren(6.5)*np.interp(np.arange(int(6.5*SR))/SR,[0,2.6,5.0,6.5],[0,.7,.5,0]),b(23)+.1,-31,.4); put(SFX,X.door_open(),b(24)+.25,-15,.3)
    mb = lambda at,g,ns,st=.34: put(MUS,X.midi([(i*st,1.6,k,70,10) for i,k in enumerate(ns)],len(ns)*st+2.5),at,g)
    mb(a(3)-.2,-11,(78,81,85,81,78),.42); mb(a(5)-.1,-12,(78,81,85,90,85,81),.40); mb(w(7,1),-14,(85,81,79),.38); mb(b(31)+.2,-8,(85,81,78,79))
    st = lambda at,d,ks,v,g,p=44: put(MUS,fade(X.midi([(0,d,k,v,p) for k in ks],d+1.5),.02,.8),at,g)
    st(a(9)-.1,1.6,(54,55,61),70,-13); st(w(11,2)-.1,1.5,(61,62,68),76,-12); st(a(12)-.1,1.9,(66,67,73),80,-12); st(a(13)-.27,1.9,(54,55,61,66),92,-9); st(a(18)-.2,1.5,(61,62,68),84,-11); st(a(29)-.12,1.3,(66,67,73,78),96,-9); st(w(30,1),2.3,(54,55,61,66),78,-11); st(b(31)+.15,2.6,(54,55,61,66,67,79,80),112,-5)
    pu = lambda A,B,g,rt=.2: put(MUS,X.midi([(k-A,.18,30 if i%4 else 42,104 if i%4==0 else 82,43) for i,k in enumerate(np.arange(A,B,rt))],B-A+1),A,g)
    pu(TIN,TC-.1,-8); pu(a(14)-.45,TP-.1,-10); pu(a(15)-.1,TB-.1,-9)
    c = w(22,3)-.2; put(MUS,fade(X.midi([(0,2.0,k,84,61) for k in (54,61,66,70)]+[(.0,.3,78,80,56),(.3,1.5,85,84,56)],3),.02,.8),c,-13)   # entra la policía
    c = a(26)-.1; D = a(28)-.3-c; put(MUS,fade(X.midi([(0,D,k,58,48) for k in (54,61,66,70,73)]+[(.8*i+.2,1.5,k,50,88) for i,k in enumerate((78,82,85))],D+1.0),.3,.9),c,-7)
    for k,f,g in ((.02,300,-15),(.30,520,-13),(.46,430,-17),(.58,620,-13),(1.1,760,-17),(1.8,900,-17)): put(SFX,X.pop(f),END+k,g)
    for i,k in enumerate(np.arange(END+1.0,TL['dur']-.4,.5)): put(MUS,X.tick(1900 if i%2 else 2300),k,-27)
    hearts([(END+.55,84,.7),(TL['dur']-.3,96,.8)])
globals()[P](); master()
