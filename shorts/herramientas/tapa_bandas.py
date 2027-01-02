# qué capa tapa una palabra, por bandas de frecuencia: tapa_bandas.py <base mezcla> t0-t1 …
import sys, numpy as np, soundfile as sf
base=sys.argv[1]; S={n:sf.read(f'{base}_{n}.wav') for n in ('voz','musica','efectos')}
B=[(150,400),(400,900),(900,1800),(1800,3500),(3500,7000)]
for a in sys.argv[2:]:
    t0,t1=map(float,a.split('-')); L=[]
    for n,(x,r) in S.items():
        x=x if x.ndim==1 else x.mean(1); y=x[int(t0*r):int(t1*r)]*np.hanning(int(t1*r)-int(t0*r)); F=np.abs(np.fft.rfft(y))**2; f=np.fft.rfftfreq(len(y),1/r)
        L.append([10*np.log10(F[(f>=p)&(f<q)].sum()+1e-12) for p,q in B])
    L=np.array(L); print(f'{a}: ', ' | '.join(f'{p}-{q}: mús {L[1][i]-L[0][i]:+.0f} ef {L[2][i]-L[0][i]:+.0f}' for i,(p,q) in enumerate(B)))
