"""Splits the dialogue takes into lines, gives each character their timbre and extracts word timings.
Usage: python voices.py <raw_mp3_dir> <out_dir> <whisper_model_dir> [--no-asr]"""
import sys, json, subprocess, re, difflib
import numpy as np, soundfile as sf, parselmouth
from parselmouth.praat import call
from pathlib import Path
RAW, OUT, MODEL = Path(sys.argv[1]), Path(sys.argv[2]), sys.argv[3]
G = json.load(open(Path(__file__).parent.parent/'script.json'))
TAKES = json.load(open(Path(__file__).parent/'takes.json'))
SR = 48000
# formant shift, pitch multiplier, pitch-range factor
TIMBRE = {'JAKE':(1.05,1.08,1.05),'GIRL':(1.17,1.24,1.1),'MAN':(0.97,0.95,1.05),'LADY':(0.97,0.97,1.15),'MOM':(1,1,1),'BOY':(1.13,1.10,1.05),'OPERATOR':(1,1,1),'JMOM':(1,1,1)}

def wav(mp3):
    w = OUT/(mp3.stem+'.src.wav')
    if not w.exists(): subprocess.run(['ffmpeg','-v','error','-y','-i',str(mp3),'-ac','1','-ar',str(SR),str(w)],check=True)
    return sf.read(w,dtype='float64')[0]
def timbre(x, who):
    f,p,r = TIMBRE[who]
    if (f,p,r)==(1,1,1): return x
    s = parselmouth.Sound(x, SR); lo,hi = (140,650) if who in('GIRL','BOY') else (65,420)
    med = call(s.to_pitch(None,lo,hi),'Get quantile',0,0,0.5,'Hertz')
    return call(s,'Change gender',lo,hi,f,0 if np.isnan(med) else med*p,r,1.0).values[0]
def trim(x, th=0.012):
    n = int(.01*SR); e = np.sqrt(np.convolve(x**2,np.ones(n)/n,'same')); k = np.where(e>max(th*e.max(),2e-4))[0]
    return max(0,k[0]-int(.03*SR)), min(len(x),k[-1]+int(.09*SR))

asr = '--no-asr' not in sys.argv
if asr:
    from faster_whisper import WhisperModel; import scipy.signal as sg
    M = WhisperModel(MODEL,device='cpu',compute_type='int8',cpu_threads=4)
res = {}
for take in TAKES:
    x = wav(RAW/(take['file']+'.mp3')); words = []
    if asr:
        seg,_ = M.transcribe(sg.resample_poly(x,1,3).astype('float32'),language='en',beam_size=2,word_timestamps=True,condition_on_previous_text=False)
        words = [(w.start,w.end,w.word.strip()) for s in seg for w in (s.words or [])]
    # whisper words are matched to the script by text (not by time), so a word never lands on the neighbouring line
    norm = lambda w: re.sub(r'[^a-z0-9]','',w.lower().replace('9th','ninth'))
    flat = [(n,j,w) for n,i in enumerate(take['lines']) for j,w in enumerate(G['parts'][take['part']]['lines'][i][2].split())]
    hit = {}
    for A,B,L in difflib.SequenceMatcher(None,[norm(f[2]) for f in flat],[norm(w[2]) for w in words],False).get_matching_blocks():
        for k in range(L): hit[flat[A+k][:2]] = words[B+k][:2]
    for n,((t0,d),i) in enumerate(zip(take['turns'],take['lines'])):
        who,_,text = G['parts'][take['part']]['lines'][i]
        y = x[int(t0*SR):int((t0+d)*SR)].copy(); a,b = trim(y); y = y[a:b]; ini = t0+a/SR
        y = timbre(y,who); y = y-y.mean(); fa = int(.008*SR); y[:fa]*=np.linspace(0,1,fa); y[-fa*4:]*=np.linspace(1,0,fa*4)
        rms = np.sqrt(np.mean(y[np.abs(y)>.02*np.abs(y).max()]**2)); y = np.tanh(y*(0.11/rms)*.95)/.95; D = len(y)/SR
        k = f"{take['part']}_{i:02d}"; sf.write(OUT/f'{k}.wav',y.astype('float32'),SR); toks = text.split(); st = [None]*len(toks)
        for j in range(len(toks)):
            if (n,j) in hit: st[j] = min(max(hit[n,j][0]-ini,.03),D-.10)
        ok = sum(q is not None for q in st)/len(st); st[0] = st[0] if st[0] is not None else .03; known = [j for j,q in enumerate(st) if q is not None]
        w = [len(re.sub(r'\W','',q))+1.6+(2.5 if re.search(r'[.?!,]',q) else 0) for q in toks]
        for a1,b1 in zip(known,known[1:]+[len(toks)]):
            e1 = st[b1] if b1<len(toks) else D-.06; c = sum(w[a1:b1]); u = 0
            for j in range(a1,b1): st[j] = st[a1]+(e1-st[a1])*u/c if j>a1 else st[a1]; u += w[j]
        res[k] = dict(who=who,text=text,dur=round(D,3),ok=round(ok,2),words=[(round(st[j],3),round(st[j+1] if j+1<len(st) else D-.05,3),toks[j]) for j in range(len(toks))])
json.dump(dict(sorted(res.items())),open(OUT/'lines.json','w'),indent=0)
for k,v in sorted(res.items()): print(k,v['who'][:4],v['dur'],v['ok'],'|',' '.join(f"{w}@{s}" for s,_,w in v['words']))
