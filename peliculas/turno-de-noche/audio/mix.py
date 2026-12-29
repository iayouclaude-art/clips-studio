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

def p1():
    END = b(41)+.95; MT0,MT1 = b(2)-.45,b(5)-.25
    voices(lambda i,l:{30:{'phone':1,'g':-2.5},36:{'far':.55,'g':-1.5},37:{'g':-1.5},39:{'far':.35},5:{'far':.18},16:{'g':.5},40:{'g':-.5}}.get(i))
    # parque
    put(AMB,X.wind(N),0,-34); B = X.birds(N,1.3); quiet = curve([(0,.9),(a(2),.8),(a(2)+1,.35),(b(4),.6),(a(14),.6),(b(14),.25),(a(16),.8),(b(18),1),(w(19,4),.3),(a(22),.5),(a(28),.6),(a(33),.3),(a(36),.7),(b(38),1),(a(39),.5),(b(40),.12),(b(41),0),(END,0)]); put(AMB,B*quiet[:,None],0,-25)
    for k in np.arange(.6,a(5)+2.5,2.513): put(SFX,X.squeak(.5,1720+40*X.R.uniform(-1,1)),k,-39+(-6 if k>4 else 0),.25)
    # zumbido grave y latidos: lo que lleva la tensión en este formato
    bed(curve([(0,.55),(a(1),.42),(a(2)+.5,.75),(b(2),.5),(a(5)-.3,.6),(b(5),.72),(b(7),.62),(a(11),.55),(a(11)+.3,.82),(b(13),.6),(b(14),.62),(b(14)+.3,.88),(b(15),.7),(a(17),.34),(a(18),.30),(w(19,4)-.3,.36),(w(19,6),.80),(b(21),.72),(a(22),.55),(w(23,3),.65),(a(24),.8),(b(27),.5),(a(28),.6),(a(30),.75),(b(31),.95),(b(31)+.12,.2),(a(33)-.3,.6),(w(33,7),1),(a(35)+.3,1),(a(37)-.2,.8),(a(37)+.3,.12),(b(38),.16),(a(39)-.3,.75),(b(39),.7),(b(40),.78),(a(41)-.25,.12),(b(41)+.1,.12),(b(41)+.4,1),(END+.2,.55),(TL['dur'],.35)]),-20)
    hearts([(.05,100,.85),(b(1),100,.7),(a(2)+.6,118,1),(b(4),112,.8),(a(5),108,.8),(b(7),112,.85),(b(13),116,.8),(b(14),124,1),(b(15)+.4,120,.9),(a(17),92,.5),(b(18),84,.42),(w(19,4),80,.9),(b(21),84,.9),(b(22),92,.7),(a(24),104,.85),(b(27),100,.6),(a(28),112,.8),(b(29),124,.9),(b(31),140,1),(b(31)+.1,140,.0),(b(32),120,.55),(a(33),132,.9),(a(35),150,1),(a(37)-.4,158,1),(a(37)-.1,150,0),(a(39)-.35,120,0),(a(39)-.3,120,.9),(b(39),116,.9),(b(40)-.1,92,1),(b(40)+.1,64,1),(a(41)-.2,56,1),(a(41)-.05,56,0),(b(41)+.35,60,0)])
    # golpes en cada giro
    for k,g in ((0,-9),(a(2)+.80,-7),(a(5)-.15,-11),(a(11)-.02,-9),(b(14)-.10,-8),(w(15,4)+.1,-10),(w(19,4)-.05,-8),(w(21,3)+.1,-10),(w(23,3)+.30,-10),(w(24,0),-8),(b(31)+.06,-7),(w(33,7)-.12,-6),(a(35)+.12,-6),(a(39)-.22,-7),(b(41)+.32,-3.5),(END,-6)): put(MUS,X.boom(hit=.4+.4*X.R.random()),k,g)
    # latigazos de cámara
    for k,g in ((a(2)+.40,-19),(b(2)-.10,-21),(a(5)-.28,-19),(a(8)-.24,-21),(a(10)-.22,-21),(a(12)-.30,-21),(a(13)-.18,-20),(w(14,6)+.52,-21),(w(18,6)-.30,-20),(b(18)-.05,-21),(a(22)-.30,-20),(a(24)-.12,-21),(b(29)-.10,-25),(w(33,3)-.30,-20),(w(33,3)-.02,-20),(w(33,7)-.24,-18),(a(39)-.30,-17),(a(40)-.26,-20),(b(41)+.08,-15)): put(SFX,X.whoosh(.40+.08*X.R.random(),240,2600+1200*X.R.random()),k,g,X.R.uniform(-.3,.3))
    for k,d,g in ((a(2)+.82,.8,-21),(b(14)-.12,1.1,-22),(w(19,4)-.1,1.2,-24),(w(33,7)-.15,1.3,-20),(b(41)+.30,1.6,-13)): put(MUS,X.suck(d),k-d,g)
    # pasos
    steps(SFX,MT0+.1,MT1,1.75,'chips',-38,-25,.1); steps(SFX,a(7)+1.0,a(7)+1.8,2.1,'chips',-27); steps(SFX,b(15)+.12,b(15)+1.0,3.1,'chips',-22); steps(SFX,b(15)+1.0,a(17)-.45,3.1,'grass',-22,-24)
    steps(SFX,w(33,3)+.2,w(33,7)-.1,3.2,'chips',-26); steps(SFX,a(35)+.40,a(37)-.25,4.9,'grass',-25,-26,.15); steps(SFX,a(35)+1.05,a(37)+.1,3.2,'grass',-19,-22); steps(SFX,w(38,2)-.1,b(38)-.05,3.2,'concrete',-33,-35,.3); steps(SFX,a(39)-1.1,a(39)-.1,3.4,'grass',-30,-22)
    # manos, ropa, libro
    for k,d,g in ((.05,.5,-27),(a(1)-.1,.4,-31),(a(5)+.22,.7,-26),(a(6)-.15,.35,-26),(a(10)-.15,.3,-30),(a(13)-.15,.35,-27),(w(13,4)-.15,.35,-28),(w(19,1)-.1,.55,-25),(a(20)-.05,.35,-24),(w(23,1)+.1,.45,-25),(w(24,3)-.1,.4,-29),(a(28)+.05,.45,-25),(w(33,7)-.15,.5,-18),(a(34),.6,-18),(a(34)+.6,.6,-18),(a(35)-.2,.45,-20),(a(37)-.25,.6,-21),(a(38)-.4,.4,-28)): put(SFX,X.cloth(d),k,g,X.R.uniform(-.2,.2))
    put(SFX,X.page(),a(16)+.5,-31); put(SFX,X.thud(),a(35)+.12,-12); put(SFX,X.slap(),a(35)+.11,-20); put(SFX,X.slap(),w(33,7)-.12,-20); put(SFX,X.thud(),w(19,1)+.05,-26)
    # 911
    ks = [b(29)+1.12,b(29)+1.38,b(29)+1.62,b(29)+1.92]
    for k,d in zip(ks,'911'): put(SFX,X.dtmf(d),k,-23)
    put(SFX,X.tick(1500),ks[3],-24); put(SFX,bp(X.ringback(max(.2,a(30)-ks[3]-.35)),350,3000),ks[3]+.18,-29); put(SFX,X.powerdown(),b(31)+.05,-17); put(SFX,X.lowbat(),b(31)+.42,-24)
    for i in range(3): put(SFX,X.tick(1200),a(32)+.05+i*.37,-27)
    # abrazo: alivio falso
    c = a(37)-.35; D = a(39)-.35-c; M = [(c+.0,D,k,58,48) for k in (54,61,66,70,73)]+[(c+.9*i+.2,1.6,k,50,88) for i,k in enumerate((78,82,85,82))]
    put(MUS,fade(X.midi([(q-c,d,k,v,p) for q,d,k,v,p in M],D+1.2),.3,1.0),c,-7)
    # coche
    put(SFX,X.door_open(),w(38,2)-.34,-17,.2); put(SFX,X.door_close(),b(38)+.50,-13,.2); put(SFX,X.door_open(),a(40)-.2,-24,-.2)
    for i in range(7): put(SFX,X.breath(.30,i%2==0),a(39)-.35+i*.37,-23 if i%2==0 else -27)
    # caja de música de la señora: la firma sonora de la historia
    mb = lambda at,g,ns,st=.34: put(MUS,X.midi([(i*st,1.6,k,70,10) for i,k in enumerate(ns)],len(ns)*st+2.5),at,g)
    mb(w(19,1)-.1,-11,(85,81,78,79,78),.40); mb(b(21)-.15,-13,(85,81,79)); mb(b(41)+.42,-7,(85,81,78,79))
    # cuerdas
    st = lambda at,d,ks,v,g,p=44: put(MUS,fade(X.midi([(0,d,k,v,p) for k in ks],d+1.5),.02,.8),at,g)
    st(a(2)+.85,1.9,(61,62,68),74,-13); st(b(14)-.05,2.0,(66,67,73),70,-14); st(w(19,4),2.2,(54,55,61),64,-13); st(w(24,0),1.4,(61,62),66,-15); st(w(33,7)-.12,2.2,(66,67,73,78),92,-10); st(b(40),1.3,(85,86),50,-14); st(b(41)+.32,2.6,(54,55,61,66,67,79,80),112,-4)
    pu = [(k,.18,30 if i%4 else 42,104 if i%4==0 else 82,43) for i,k in enumerate(np.arange(a(35)+.25,a(37)-.35,.2))]; k0 = pu[0][0]; put(MUS,X.midi([(q-k0,d,k,v,p) for q,d,k,v,p in pu],pu[-1][0]-k0+1),k0,-6)
    # cartel final
    for k,f,g in ((.02,300,-15),(.30,520,-13),(.50,430,-17),(.62,620,-13),(1.15,760,-17),(1.9,900,-17)): put(SFX,X.pop(f),END+k,g)
    for i,k in enumerate(np.arange(END+1.0,TL['dur']-.4,.5)): put(MUS,X.tick(1900 if i%2 else 2300),k,-27)
    hearts([(END+.55,84,.7),(TL['dur']-.3,96,.8)])
globals()[P](); master()
