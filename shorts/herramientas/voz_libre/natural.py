"""Nota de naturalidad de una voz sintética (NISQA-TTS: 1 robot – 5 persona), en numpy, sin torch.
Uso: /home/user/voz_libre/venv/bin/python herramientas/voz_libre/natural.py nombre=archivo[:desde-hasta] …
Orientación (26-12-2026): Kokoro 4,4–4,6 · Chatterbox Turbo 4,2–4,5 · Liam de ElevenLabs con mucha emoción 2,9–4,1. Sirve para descartar tomas
raras (por debajo de 3,8), no para medir la gracia: para eso, el recorrido del tono (Liam 18–21 semitonos)."""
import collections, io, pickle, sys, zipfile
import numpy as np, soundfile as sf


class _U(pickle.Unpickler):
    """los pesos vienen de internet: este desempaquetador solo acepta tensores, nada de código"""
    def __init__(s, f, z, raiz): super().__init__(f); s.z, s.raiz = z, raiz
    def persistent_load(s, pid): return (pid[1], s.z.read(f'{s.raiz}/data/{pid[2]}'))
    def find_class(s, m, n):
        if (m, n) == ('collections', 'OrderedDict'): return collections.OrderedDict
        if n == '_rebuild_tensor_v2':
            def r(st, off, size, stride, *a):
                b = np.frombuffer(st[1], {'FloatStorage': np.float32, 'LongStorage': np.int64, 'IntStorage': np.int32, 'DoubleStorage': np.float64}[st[0]])[off:]
                return np.lib.stride_tricks.as_strided(b, size, [x * b.itemsize for x in stride]).copy() if len(size) else b[0]
            return r
        if m == 'torch' and n.endswith('Storage'): return n
        raise pickle.UnpicklingError(f'no permitido: {m}.{n}')


_z = zipfile.ZipFile('/home/user/voz_libre/nisqa/nisqa_tts.tar'); _p = [n for n in _z.namelist() if n.endswith('data.pkl')][0]
P = _U(io.BytesIO(_z.read(_p)), _z, _p.rsplit('/', 1)[0]).load()['model_state_dict']
def mel_bancos(sr,n_fft,n,fmax):
    f2m=lambda f: np.where(f<1000,f/(200/3),15+np.log(np.maximum(f,1e-9)/1000)/(np.log(6.4)/27)); m2f=lambda m: np.where(m<15,m*200/3,1000*np.exp((m-15)*np.log(6.4)/27))
    p=m2f(np.linspace(0,f2m(np.array(fmax)),n+2)); fr=np.linspace(0,sr/2,n_fft//2+1); d=np.diff(p); r=p[:,None]-fr[None]
    w=np.maximum(0,np.minimum(-r[:-2]/d[:-1,None],r[2:]/d[1:,None])); return w*(2/(p[2:]-p[:-2]))[:,None]
def espectro(y,sr):
    n=4096; h,wl=int(sr*.01),int(sr*.02); w=np.zeros(n); a=(n-wl)//2; w[a:a+wl]=.5-.5*np.cos(2*np.pi*np.arange(wl)/wl)
    y=np.pad(y,n//2,mode='reflect'); k=1+(len(y)-n)//h; F=np.stack([np.abs(np.fft.rfft(y[i*h:i*h+n]*w)) for i in range(k)],1)
    S=mel_bancos(sr,n,48,8000)@F; d=20*np.log10(np.maximum(1e-4,S)); return np.maximum(d,d.max()-80)
def conv(x,i):
    W,b=P[f'cnn.model.conv{i}.weight'],P[f'cnn.model.conv{i}.bias']; x=np.pad(x,((0,0),(0,0),(1,1),(1,1))); v=np.lib.stride_tricks.sliding_window_view(x,(3,3),axis=(2,3))
    y=np.einsum('nchwij,ocij->nohw',v,W,optimize=True)+b[None,:,None,None]; g,be,m,s=(P[f'cnn.model.bn{i}.{k}'][None,:,None,None] for k in ('weight','bias','running_mean','running_var')); return np.maximum(0,(y-m)/np.sqrt(s+1e-5)*g+be)
def pool(x,pad=0):
    if pad: x=np.pad(x,((0,0),(0,0),(0,0),(pad,pad)),constant_values=-np.inf)
    h,w=x.shape[2]//2*2,x.shape[3]//2*2; x=x[:,:,:h,:w]; return x.reshape(x.shape[0],x.shape[1],h//2,2,w//2,2).max((3,5))
sg=lambda z:1/(1+np.exp(-z))
def lstm(x,suf):
    a,b,ba,bb=(P[f'time_dependency.model.lstm.{k}_l0{suf}'] for k in ('weight_ih','weight_hh','bias_ih','bias_hh')); h=np.zeros(128); c=np.zeros(128)
    for t in x:
        z=a@t+ba+b@h+bb; i,f,g,o=np.split(z,4); c=sg(f)*c+sg(i)*np.tanh(g); h=sg(o)*np.tanh(c)
    return h
def nota(y,sr):
    e=y[:len(y)//(sr//50)*(sr//50)].reshape(-1,sr//50); r=np.sqrt((e**2).mean(1)); y=y*(.05/np.sqrt((r[r>r.max()*.1]**2).mean()))
    S=espectro(y,sr); v=np.lib.stride_tricks.sliding_window_view(S,15,axis=1).transpose(1,0,2)[:,None]
    x=pool(conv(v,1),1); x=pool(conv(x,2)); x=pool(conv(conv(x,3),4)); x=conv(conv(x,5),6); x=x.reshape(len(x),-1)@P['cnn.model.fc_out.weight'].T+P['cnn.model.fc_out.bias']
    return float((np.concatenate([lstm(x,''),lstm(x[::-1],'_reverse')])@P['pool.model.linear.weight'].T+P['pool.model.linear.bias'])[0])


if __name__ == '__main__':
    for a in sys.argv[1:]:
        n, p = a.split('=', 1); r = None
        if ':' in p: p, r = p.rsplit(':', 1); r = [float(q) for q in r.split('-')]
        x, sr = sf.read(p, always_2d=True); x = x.mean(1)
        if r: x = x[int(r[0] * sr):int(r[1] * sr)]
        print(f'{n:14s} {nota(x, sr):.2f}', flush=True)
