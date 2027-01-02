"""Efectos, ambiente y tensión hechos por síntesis (nada de muestras de terceros)."""
import numpy as np, subprocess, struct, tempfile, os
from scipy.signal import butter, sosfilt, fftconvolve
import soundfile as sf
SR = 48000; R = np.random.default_rng(11); PI2 = 2*np.pi
T = lambda d: np.arange(int(d*SR))/SR
noise = lambda d: R.standard_normal(max(1,int(d*SR)))
def _f(x,w,k,o): return sosfilt(butter(o,w,k,fs=SR,output='sos'),x,axis=0)
lp = lambda x,f,o=2: _f(x,f,'low',o)
hp = lambda x,f,o=2: _f(x,f,'high',o)
bp = lambda x,a,b,o=2: _f(x,[a,b],'band',o)
def norm(x,p=1.): return x/(np.abs(x).max()+1e-9)*p
def fade(x,a=.003,b=.03):
    x = x.copy(); n,m = int(a*SR),int(b*SR); s = (slice(None),None) if x.ndim>1 else slice(None)
    x[:n] *= np.linspace(0,1,n)[s]; x[-m:] *= np.linspace(1,0,m)[s]; return x
def sweep(f): return PI2*np.cumsum(f)/SR
def add(y,x,t,g=1.):
    i = int(t*SR); n = min(len(x),len(y)-i)
    if n>0: y[i:i+n] += x[:n]*g
def reverb(x,t60=1.2,wet=.25,pre=.012,lo=180,hi=5200,dry=1.):
    """mono -> estéreo con cola"""
    n = int(t60*1.1*SR); e = np.exp(-6.9*np.arange(n)/SR/t60); out = np.zeros((len(x)+n+int(pre*SR),2))
    for c in (0,1):
        ir = bp(noise(n/SR)[:n],lo,hi,1)*e; ir /= np.sqrt((ir**2).sum()); w = fftconvolve(x,ir)
        out[int(pre*SR):int(pre*SR)+len(w),c] += w*wet; out[:len(x),c] += x*dry
    return out
# ---------------------------------------------------------------- golpes y tensión
def heart(a=1.,gap=.23):
    def th(f0,f1,tau,g):
        t = T(.34); return g*np.sin(sweep(f1+(f0-f1)*np.exp(-t*30)))*np.exp(-t/tau)*(1-np.exp(-t*500))
    y = np.zeros(int(.75*SR)); add(y,th(96,47,.080,1.),0); add(y,th(108,54,.058,.70),gap)
    y = np.tanh(y*2.6)/np.tanh(2.6); return fade(y+.10*lp(np.abs(y)*noise(.75)[:len(y)],420),.002,.05)*a
def boom(d=2.8,f0=125,f1=41,drive=1.7,hit=.55):
    t = T(d); ph = sweep(f1+(f0-f1)*np.exp(-t*12)); y = np.tanh((np.sin(ph)+.30*np.sin(2*ph)*np.exp(-t*3))*np.exp(-t*2.1)*drive)
    k = lp(noise(.30),1100)*np.exp(-T(.30)*26); add(y,norm(k),0,hit); r = reverb(y,1.8,.35,lo=60,hi=900); return fade(r/np.abs(r).max(),.001,.4)
def whoosh(d=.42,lo=260,hi=3400,peak=.5):
    t = T(d); c = peak*d; A = np.where(t<c,np.sin(np.pi/2*np.clip(t/c,0,1))**2,np.cos(np.pi/2*np.clip((t-c)/(d-c),0,1))**2)
    x = noise(d)[:len(t)]; fs = np.geomspace(lo,hi,12); lc = np.log(lo)+(np.log(hi)-np.log(lo))*A; y = 0
    for f in fs: y = y+bp(x,f*.78,f*1.28,1)*np.exp(-((np.log(f)-lc)/.42)**2)
    return fade(norm(y*A**1.4),.004,.02)
def riser(d=2.,top=1.):
    t = T(d); u = t/d; x = noise(d)[:len(t)]; y = 0
    for f in np.geomspace(300,6500,14): y = y+bp(x,f*.8,f*1.25,1)*np.exp(-((np.log(f)-np.log(300)-np.log(6500/300)*u)/.5)**2)
    s = sum(np.sin(sweep(f*(1+.9*u**2))) for f in (92.5,98.1,138.6,147)); return fade(norm(y*u**2.2+.35*s*u**2),.01,.012)*top
def suck(d=.7): return whoosh(d,120,2600,.94)
def drone(dur,K,root=46.25):
    """zumbido grave continuo; K = intensidad (0-1) por muestra"""
    n = len(K); t = np.arange(n)/SR; y = np.zeros(n)
    for f,g in ((root,1.),(root*1.0045,.8),(root*1.4983,.42),(root*2.006,.34),(root*2.12,.20)):
        for h in range(1,7): y += g*np.sin(PI2*f*h*t+R.uniform(0,6.28))*np.clip(K,0,1)**(.55*h)/h**1.05
    y *= 1+.16*np.sin(PI2*.13*t+1)+.10*np.sin(PI2*.31*t); return np.tanh(y*.45)+.5*lp(R.standard_normal(n),75)*K
# ---------------------------------------------------------------- cuerpo y objetos
def step(kind='chips',v=1.):
    y = np.zeros(int(.26*SR)); t = T(.13); add(y,np.sin(sweep(np.interp(t,[0,.13],[118,58])))*np.exp(-t*34),0,.50 if kind!='concrete' else .42)
    if kind=='concrete':
        c = bp(noise(.05),900,3400)*np.exp(-T(.05)*110); add(y,norm(c),0,.55*R.uniform(.7,1.1)); add(y,norm(bp(noise(.04),500,2200))*np.exp(-T(.04)*90),R.uniform(.055,.075),.28)
    else:
        N,lo,hi,g = (30,900,5200,.34) if kind=='chips' else (22,1800,7200,.17)
        for _ in range(N):
            L = R.uniform(.004,.016); q = T(L); add(y,np.sin(PI2*R.uniform(lo,hi)*q+R.uniform(0,6))*np.exp(-q/(L*.28)),R.beta(1.3,3.)*.17,g*R.uniform(.3,1))
        add(y,bp(noise(.17),lo,hi)*np.sin(np.pi*np.clip(T(.17)/.17,0,1))**2,.005,.12 if kind=='chips' else .10)
    return fade(y,.001,.03)*v
def cloth(d=.5,rate=13):
    t = T(d); e = np.interp(t,np.linspace(0,d,max(3,int(d*rate))),R.uniform(.05,1,max(3,int(d*rate))))**1.7; return fade(norm(bp(noise(d)[:len(t)],700,5200)*e*np.sin(np.pi*t/d)**.5),.01,.05)
def thud(): return fade(np.tanh(1.6*(np.sin(sweep(52+80*np.exp(-T(.3)*30)))*np.exp(-T(.3)*17)+.35*norm(lp(noise(.3),700))*np.exp(-T(.3)*45))),.001,.05)
def slap(): return fade(norm(bp(noise(.09),700,4200)*np.exp(-T(.09)*70)),.0005,.02)
def dtmf(k,d=.13):
    a,b = {'1':(697,1209),'2':(697,1336),'3':(697,1477),'4':(770,1209),'5':(770,1336),'6':(770,1477),'7':(852,1209),'8':(852,1336),'9':(852,1477),'0':(941,1336)}[k]; t = T(d); return fade(.5*np.sin(PI2*a*t)+.5*np.sin(PI2*b*t),.004,.015)
def ringback(d=.62): t = T(d); return fade(.5*np.sin(PI2*440*t)+.5*np.sin(PI2*480*t),.01,.03)
def powerdown(d=.85): t = T(d); f = 90+820*np.exp(-t*4.6); return fade((np.sin(sweep(f))+.4*np.sin(sweep(f*1.5)))*np.exp(-t*2.2)*.6,.004,.12)
def lowbat():
    y = np.zeros(int(.5*SR))
    for i,f in enumerate((740,554)): t = T(.17); add(y,fade(np.sin(PI2*f*t)+.3*np.sin(PI2*2*f*t),.004,.06),i*.2,.6)
    return y
def tick(f=2600): t = T(.03); return fade(np.sin(PI2*f*t)*np.exp(-t*190)+.4*norm(bp(noise(.03),1500,6000))*np.exp(-t*240),.0004,.006)
def pop(f=520): t = T(.12); return fade(np.sin(sweep(f*(1+1.1*np.clip(t/.05,0,1))))*np.exp(-t*34),.001,.02)
def door_open():
    y = np.zeros(int(.7*SR)); add(y,tick(1900),0,.9); add(y,thud()*.35,.012); t = T(.42)
    add(y,fade(np.sin(sweep(300+60*np.sin(PI2*7*t)+90*t))*np.sin(PI2*31*t)**2*np.sin(np.pi*t/.42),.03,.08),.12,.06); add(y,cloth(.35),.10,.10); return y
def door_close():
    y = np.zeros(int(.8*SR)); t = T(.5); add(y,whoosh(.20,150,900,.9),0,.20); b = np.sin(sweep(68+70*np.exp(-t*40)))*np.exp(-t*13); add(y,b,.17,1.)
    add(y,norm(lp(noise(.12),1500))*np.exp(-T(.12)*48),.17,.7)
    for f,g,q in ((312,.22,20),(548,.15,26),(905,.10,34),(1760,.05,50)): add(y,np.sin(PI2*f*t)*np.exp(-t*q),.172,g)
    add(y,tick(2300),.205,.35); return fade(np.tanh(y*1.4),.004,.08)
def squeak(d=.55,f=1750): t = T(d); return fade((np.sin(sweep(f+120*np.sin(np.pi*t/d)+25*np.sin(PI2*24*t)))+.4*np.sin(sweep(2.7*f+200*np.sin(np.pi*t/d))))*np.sin(np.pi*t/d)**2,.02,.05)
def breath(d=.36,out=True): t = T(d); return fade(norm(bp(noise(d)[:len(t)],380 if out else 900,2300 if out else 3800,1)*np.sin(np.pi*t/d)**1.5),.02,.05)
def page(): return fade(cloth(.42,22),.01,.1)
def tremor(d,f): t = T(d); return np.sin(PI2*f*t)
# ---------------------------------------------------------------- ambientes
def wind(n):
    t = np.arange(n)/SR; x = np.stack([lp(R.standard_normal(n),420,1) for _ in (0,1)],1); lf = lambda s:.5+.5*np.interp(t,np.arange(0,t[-1]+4,1.7),R.uniform(-1,1,len(np.arange(0,t[-1]+4,1.7))))
    lv = np.stack([bp(R.standard_normal(n),1800,6500,1) for _ in (0,1)],1); return x*lf(0)[:,None]*.9+lv*(lf(1)[:,None]**2)*.16
def birds(n,every=1.5):
    y = np.zeros((n,2)); t0 = .4
    while t0<n/SR-1.5:
        kind = R.integers(4); f = R.uniform(2700,5200); pan = R.uniform(.15,.85); g = R.uniform(.25,1.)*.5; k = 0.
        for _ in range(R.integers(2,7)):
            d = R.uniform(.05,.14); t = T(d); fr = f*(1+(.18 if kind==0 else -.20 if kind==1 else .10)*np.sin(np.pi*t/d*(1 if kind<3 else 2))+(.05*np.sin(PI2*32*t) if kind==2 else 0)); s = np.sin(sweep(fr))*np.sin(np.pi*t/d)**1.4
            add(y[:,0],s,t0+k,g*np.cos(pan*np.pi/2)); add(y[:,1],s,t0+k,g*np.sin(pan*np.pi/2)); k += d+R.uniform(.03,.13)
            if kind==3: f *= R.uniform(.88,1.14)
        t0 += k+R.exponential(every)
    m = np.stack([bp(y[:,c],1500,9000,1) for c in (0,1)],1); return m
def room(n): return np.stack([lp(R.standard_normal(n),140,2)*.9+bp(R.standard_normal(n),200,900,1)*.05 for _ in (0,1)],1)
# ---------------------------------------------------------------- instrumentos (fluidsynth + soundfont libre)
def midi(notes,dur,sf2='/usr/share/sounds/sf2/FluidR3_GM.sf2',gain=.6):
    """notes: (t, duración, nota, fuerza 0-127, programa GM). Devuelve estéreo a 48 kHz."""
    progs = sorted({n[4] for n in notes}); ch = {p:(i if i<9 else i+1) for i,p in enumerate(progs)}; ev = [(0,bytes([0xC0|ch[p],p])) for p in progs]
    for t,d,k,v,p in notes: ev += [(t,bytes([0x90|ch[p],k,v])),(t+d,bytes([0x80|ch[p],k,0]))]
    ev.sort(key=lambda e:(e[0],e[1][0]&0xF0!=0x80)); out,last = b'',0
    def vl(n):
        b = [n&127]; n >>= 7
        while n: b.append((n&127)|128); n >>= 7
        return bytes(b[::-1])
    for t,b in ev: k = int(t*960); out += vl(k-last)+b; last = k
    out += vl(960)+b'\xff\x2f\0'; d = tempfile.mkdtemp(); open(d+'/a.mid','wb').write(b'MThd'+struct.pack('>IHHH',6,0,1,480)+b'MTrk'+struct.pack('>I',len(out)+7)+b'\0\xff\x51\x03\x07\xa1\x20'+out)
    subprocess.run(['fluidsynth','-ni','-q','-g',str(gain),'-r',str(SR),'-F',d+'/a.wav',sf2,d+'/a.mid'],check=True,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL); y,_ = sf.read(d+'/a.wav'); n = int(dur*SR); y = y[:n]; return np.pad(y,((0,n-len(y)),(0,0)))
# ---------------------------------------------------------------- parte 2: coche, alarma, sirena, verja
def engine(n,rpm):
    """motor de furgoneta; rpm = régimen por muestra"""
    t = np.arange(n)/SR; f = rpm/60*2; ph = sweep(f); y = 0
    for h,g in ((.5,.5),(1,1.),(1.5,.35),(2,.6),(3,.3),(4,.2),(6,.10)): y = y+g*np.sin(ph*h+.4*np.sin(ph*.5))
    return np.tanh(y*.7)*.8+.35*lp(R.standard_normal(n),260)*(rpm/2600)
def skid(d=1.1):
    t = T(d); f = 930+70*np.sin(PI2*5.5*t)-160*t/d; y = np.sin(sweep(f))+.6*np.sin(sweep(f*1.51))+.4*np.sin(sweep(f*2.03)); return fade(norm(y*(.7+.3*lp(noise(d)[:len(t)],60)*8)+.7*bp(noise(d)[:len(t)],700,2600)),.05,.25)
def alarm(d):
    """alarma de incendios: patrón de tres pitidos"""
    t = T(d); u = t%2.; on = ((u%.5)<.30)&(u<1.5); g = lp(on.astype(float),60); return (np.sign(np.sin(PI2*860*t))*.35+np.sin(PI2*2*860*t)*.25+np.sin(PI2*3120*t)*.35)*g
def siren(d,lo=620,hi=1450,rate=.42): t = T(d); f = lo+(hi-lo)*(.5-.5*np.cos(PI2*rate*t))**.8; p = sweep(f); return np.tanh(1.8*(np.sin(p)+.35*np.sin(3*p)))*.7
def gate(d=3.2):
    t = T(d); m = (np.sin(PI2*49*t)+.5*np.sin(PI2*98*t)+.3*np.sin(PI2*147*t))*.30; y = m*np.minimum(1,t*6)
    for k in np.arange(.05,d-.1,.085): add(y,norm(bp(noise(.05),1400,5200)*np.exp(-T(.05)*80)),k+R.uniform(-.01,.01),R.uniform(.10,.26))
    return fade(y,.05,.08)
def clang():
    t = T(1.8); y = np.zeros(len(t))
    for f,g,q in ((86,1.,9),(173,.5,7),(412,.32,5),(637,.25,6),(1130,.18,8),(1890,.10,11),(2760,.06,14)): y += g*np.sin(PI2*f*t+R.uniform(0,6))*np.exp(-t*q)
    add(y,norm(bp(noise(.12),300,4200))*np.exp(-T(.12)*40),0,.6); return fade(np.tanh(y),.001,.3)
def vibrate(d=.42): t = T(d); return fade((np.sign(np.sin(PI2*156*t))*.35+.25*bp(noise(d)[:len(t)],250,1600))*(.8+.2*np.sin(PI2*26*t)),.01,.03)
def ring():
    y = np.zeros(int(1.5*SR))
    for i,k in enumerate((76,83,88,83,76,83,88)): t = T(.30); f = 440*2**((k-69)/12); add(y,fade((np.sin(PI2*f*t)+.35*np.sin(PI2*3*f*t)*np.exp(-t*9))*np.exp(-t*9),.002,.05),i*.13,.5)
    return y
