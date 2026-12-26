# cantante.py: la nota de tenor de Pavarotti. Coge una voz de verdad (audio/efectos/cantante_nota.ogg, CC0) y con Praat le pone el tono justo
# (sol), el ataque desde abajo y el vibrato de ópera. Usar con /home/user/oidos/venv/bin/python, siempre DESPUÉS de pack.py
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'oidos'))
import escucha as E, numpy as np, soundfile as sf, parselmouth
from parselmouth.praat import call
EF = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'audio', 'efectos', '')
x, sr = sf.read('/home/user/sonidos_cc0/elegidos/213261.wav'); x = x.mean(1); x = x[int(2.25 * sr):int(6.4 * sr)]
# nota de tenor: ataque desde abajo, vibrato de ópera que crece, cuerpo grande. Sol (G4 = 392 Hz)
def nota_tenor(midi, vib=0.55, ritmo=5.7, cuerpo=.95):
    s=parselmouth.Sound(x,sr); m=call(s,'To Manipulation',0.01,120,600); p=call(m,'Extract pitch tier')
    call(p,'Remove points between',0,s.duration)
    for t in np.arange(0.005,s.duration,0.01):
        esc=-1.1*np.exp(-t/.07); v=vib*np.clip((t-.28)/.35,0,1)*np.sin(2*np.pi*ritmo*(t-.28)+np.sin(t*3)*.35)
        call(p,'Add point',float(t),float(440*2**((midi+esc+v-69)/12)))
    call([m,p],'Replace pitch tier'); y=call(m,'Get resynthesis (overlap-add)')
    if cuerpo!=1: y=call(y,'Change gender',120,600,cuerpo,0,1,1)
    return y.values[0]
L=['a man singing opera, long high note','a tenor singing loudly','a man speaking','a man humming softly','a synthesizer lead','a trumpet','an orchestra','a choir','a male crooner singing','an animal howling']
et=E.texto(L); S={}
for k,a in {'sol .95':dict(midi=67),'sol .9':dict(midi=67,cuerpo=.9),'sol vib .8':dict(midi=67,vib=.8),'si':dict(midi=71),'la':dict(midi=69)}.items(): S[k]=nota_tenor(**a)
R=E.audio([v[:int(1.35*sr)] for v in S.values()]+list(S.values()))
for k,r in zip(list(S)+[q+' entera' for q in S],E.compara(R,et,L,3)): print(f'{k:18s} {r}')
y=S['sol .95']; y=y-y.mean(); y*=.85/abs(y).max(); y[:int(.01*sr)]*=np.linspace(0,1,int(.01*sr)); q=int(.15*sr); y[-q:]*=np.linspace(1,0,q)
sf.write(EF+'cantante_sol.ogg',y.astype(np.float32),sr,format='OGG',subtype='VORBIS',compression_level=.2)
import json; F=EF+'indice.json'; I=json.load(open(F)); I['cantante_sol']=dict(I['cantante_nota'],segundos=round(len(y)/sr,2),nota='nota sol (G4) afinada con Praat a partir de cantante_nota, vibrato de ópera'); json.dump(I,open(F,'w'),indent=1,ensure_ascii=False)
