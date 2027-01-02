import numpy as np,soundfile as sf,parselmouth,sys
from parselmouth.praat import call
from kokoro_onnx import Kokoro
K=Kokoro('/opt/voz/kokoro-v1.0.onnx','/opt/voz/voices-v1.0.bin')
T="Hola, ¿qué tal estás? Hoy hace un día precioso para salir a la calle. ¡Mira eso! No me lo puedo creer, de verdad. ¿Vienes conmigo?"
for who,v,sp,f,p,r in [('LEO','ef_dora',1.08,1.13,1.40,1.3),('LUNA','ef_dora',1.0,1.24,1.78,1.3),('MAMA','ef_dora',1.05,1.0,1.22,1.3),('MUJER','if_sara',1.0,.97,.90,1.2),('ABUELO','em_santa',1.0,.95,.88,1.3)]:
  x,sr=K.create(T,voice=v,speed=sp,lang='es'); s=parselmouth.Sound(x.astype(float),sr); m=call(s.to_pitch(None,65,500),'Get quantile',0,0,.5,'Hertz'); y=call(s,'Change gender',65,500,f,m*p,r,1.0).values[0]
  y=y[:int(9.5*sr)]; sf.write(f'ref_{who}.wav',y/abs(y).max()*.8,sr); print(who,v,round(m),round(m*p),len(y)/sr)
