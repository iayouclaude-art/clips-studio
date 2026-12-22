# dicta.py <mezcla.wav> <src/videos/id>: escribe lo que se entiende de la mezcla, como lo oiría alguien en el teléfono, y lo compara
# con el guion palabra a palabra. Tienen que salir todas. Usar con /home/user/oidos/venv/bin/python (ver instala.sh)
import sys, json, re, difflib, os
import numpy as np, soundfile as sf
from scipy import signal
from faster_whisper import WhisperModel
MEZ, DIR = sys.argv[1], sys.argv[2]
UN = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split()
DE = 'x x twenty thirty forty fifty sixty seventy eighty ninety'.split()


def letras(n):
    """300 → «three hundred», para que «200» y «two hundred» cuenten como lo mismo"""
    if n < 20: return UN[n]
    if n < 100: return DE[n // 10] + ('' if n % 10 == 0 else ' ' + UN[n % 10])
    if n < 1000: return UN[n // 100] + ' hundred' + ('' if n % 100 == 0 else ' ' + letras(n % 100))
    if n < 1000000: return letras(n // 1000) + ' thousand' + ('' if n % 1000 == 0 else ' ' + letras(n % 1000))
    return letras(n // 1000000) + ' million' + ('' if n % 1000000 == 0 else ' ' + letras(n % 1000000))


def limpia(t):
    t = re.sub(r'(\d),(\d{3})', r'\1\2', t.lower()).replace('-', ' ').replace('%', ' percent')
    t = re.sub(r'\d+', lambda m: ' ' + letras(int(m[0])) + ' ', t)
    return [w for w in (re.sub(r"[^a-z']", '', x) for x in t.split()) if w and w != 'and']


G = limpia(' '.join(p['w'] for p in json.load(open(os.path.join(DIR, 'palabras.json')))))
x, sr = sf.read(MEZ, always_2d=True)
assert sr == 48000
x = signal.resample_poly(x.mean(1), 1, 3).astype(np.float32)
m = WhisperModel('/home/user/oidos/wsp', device='cpu', compute_type='int8', cpu_threads=3)
s, _ = m.transcribe(x, language='en', beam_size=5, vad_filter=False, condition_on_previous_text=False)
t = ' '.join(k.text.strip() for k in s)
O = limpia(t)
q = difflib.SequenceMatcher(None, G, O)
print(f'{sum(b.size for b in q.get_matching_blocks())}/{len(G)} palabras bien')
print('entendido:', t)
print('fallos:', [(' '.join(G[a:b]), ' '.join(O[c:d])) for o, a, b, c, d in q.get_opcodes() if o != 'equal'])
