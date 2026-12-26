# «oídos»: compara un sonido con frases en inglés (modelo CLAP, sin conexión). Devuelve qué frase se le parece más.
import sys, numpy as np, onnxruntime as ort
from transformers import AutoTokenizer
from transformers.audio_utils import mel_filter_bank, spectrogram, window_function
D='/home/user/oidos/clap/'
so=ort.SessionOptions(); so.intra_op_num_threads=2
_t=_a=_tok=_fe=None
def texto(L):
    global _t,_tok
    if _t is None:
        _t=ort.InferenceSession(D+'onnx/text.onnx',so,providers=['CPUExecutionProvider']); _tok=AutoTokenizer.from_pretrained(D)
    q=_tok(L,padding=True,return_tensors='np'); noms=[i.name for i in _t.get_inputs()]
    e=_t.run(None,{k:v.astype(np.int64) for k,v in q.items() if k in noms})
    e=[x for x in e if x.ndim==2 and x.shape[1]==512][0]
    return e/np.linalg.norm(e,axis=1,keepdims=True)
MEL=mel_filter_bank(513,64,50,14000,48000,norm='slaney',mel_scale='slaney')
VEN=window_function(1024,'hann')
def mel(x):
    n=480000
    if len(x)<n: x=np.pad(np.tile(x,n//len(x)),(0,0)); x=np.pad(x,(0,n-len(x)))
    x=x[:n]
    y=spectrogram(x.astype(np.float64),VEN,frame_length=1024,hop_length=480,power=2.0,mel_filters=MEL,log_mel='dB').T
    return y[None,None].astype(np.float32)
def audio(xs):
    """xs: lista de ondas mono a 48 kHz"""
    global _a,_fe
    if _a is None:
        _a=ort.InferenceSession(D+'onnx/audio.onnx',so,providers=['CPUExecutionProvider'])
    out=[]
    for x in xs:
        f=mel(x)
        e=_a.run(None,{_a.get_inputs()[0].name:f}); e=[y for y in e if y.ndim==2 and y.shape[1]==512][0][0]; out.append(e/np.linalg.norm(e))
    return np.array(out)
def compara(ea,et,L,n=4,esc=18.0):
    s=ea@et.T; p=np.exp(esc*s); p/=p.sum(1,keepdims=True)
    return [' | '.join(f'{L[j]} {100*p[i,j]:.0f}%' for j in np.argsort(-p[i])[:n]) for i in range(len(ea))]
