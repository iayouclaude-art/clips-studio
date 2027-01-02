"""Ordena las tomas de narra.py: primero que se entienda TODO (dictado), y luego energía (CLAP), naturalidad, tono y recorrido.
Uso: /home/user/oidos/venv/bin/python herramientas/voz_libre/elige.py out/<id>/libre   →  notas.json (lo lee monta.py)"""
import difflib, glob, json, os, re, sys
import numpy as np, soundfile as sf
from scipy import signal
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'oidos'))
import escucha as E
from faster_whisper import WhisperModel
D = sys.argv[1]; T = json.load(open(D + '/textos.json')); NAT = json.load(open(D + '/nat.json'))
W = WhisperModel('/home/user/oidos/wsp', device='cpu', compute_type='int8', cpu_threads=4)
def nor(s):
    s = re.sub(r'\[.*?\]', '', s.lower()).replace('-', ' ')
    for a, b in (('$150,000', 'a hundred and fifty thousand dollars'), ('150,000', 'a hundred and fifty thousand'), ('$25,000', 'twenty five thousand dollar'), ('25,000', 'twenty five thousand'), ('$10,000', 'ten thousand dollars'), ('10,000', 'ten thousand'), ('$3,000', 'three thousand dollars'), ('3,000', 'three thousand'), ('35', 'thirty five'), ('50', 'fifty'), ('180', 'a hundred and eighty'), ('400', 'four hundred'), ('1st', 'first'), ('2nd', 'second'), ('3rd', 'third'), ('4th', 'fourth'), ('80 tons', 'eighty tons'), ('80 ton', 'eighty ton'), ('tonne', 'ton'), ('60', 'sixty'), ('1 2', 'one two'), ('€10', '10 euro'), ('10 euro euro', '10 euro'), ('10', 'ten'), ('2 years', 'two years')): s = s.replace(a, b)
    return re.sub(r"[^a-z0-9' ]", ' ', s).split()
et = E.texto(['an energetic enthusiastic man telling an exciting story', 'a professional voice actor narrating a cartoon', 'a robotic text to speech voice'])
R = {}
for i, t in enumerate(T):
    L = []
    for f in sorted(glob.glob(f'{D}/t{i}_*.wav')):
        n = os.path.basename(f)
        if n not in NAT: continue
        x, sr = sf.read(f); x = x.astype(np.float32); x16 = signal.resample_poly(x, 2, 3).astype(np.float32); x48 = signal.resample_poly(x, 2, 1).astype(np.float32)
        h = nor(' '.join(q.text for q in W.transcribe(x16, language='en', beam_size=5)[0])); g = nor(t)
        a = (E.audio([x48 / np.sqrt((x48 ** 2).mean()) * .08]) @ et.T)[0]; q = NAT[n]
        L.append(dict(f=n, ent=round(difflib.SequenceMatcher(None, g, h).ratio(), 3), nat=q[0], tono=q[1], reco=q[2], ener=round(float(a[0]), 3), actor=round(float(a[1]), 3),
                      robot=round(float(a[2]), 3), seg=round(len(x) / sr, 2), dice=' '.join(h) if g != h else ''))
    L.sort(key=lambda d: -(6 * min(d['ent'], .98) + 2 * d['ener'] + d['actor'] - .5 * d['robot'] + .25 * min(d['nat'], 4.3) + .03 * min(d['reco'], 19) + .002 * min(d['tono'], 185)))
    R[i] = L; print(f'== {i}')
    for d in L: print('  ', d)
json.dump(R, open(D + '/notas.json', 'w'), indent=1)
