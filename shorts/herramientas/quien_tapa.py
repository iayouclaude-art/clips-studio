# quien_tapa.py <mezcla sin .wav> <src/videos/id>: qué tapa a cada palabra floja entre 1 y 4 kHz, la música o los efectos
import json, sys
import numpy as np, soundfile as sf
from scipy import signal
B = sys.argv[1]
P = json.load(open(sys.argv[2].rstrip('/') + '/palabras.json'))
q = signal.butter(4, [1000, 4000], 'bandpass', fs=48000, output='sos')
S = {k: signal.sosfiltfilt(q, sf.read(f'{B}_{k}.wav')[0].mean(1)) for k in ('voz', 'musica', 'efectos')}
R = []
for p in P:
    a, b = int(p['t0'] * 48000), int(p['t1'] * 48000)
    d = {k: 10 * np.log10((x[a:b] ** 2).mean() + 1e-12) for k, x in S.items()}
    r = 10 * np.log10(10 ** (d['musica'] / 10) + 10 ** (d['efectos'] / 10))
    R.append((d['voz'] - r, p['w'], p['t0'], d['musica'] - d['voz'], d['efectos'] - d['voz']))
for r in sorted(R)[:16]:
    print(f'{r[1]:12s} {r[2]:5.1f} s  voz sobre todo {r[0]:+5.1f} dB | música {r[3]:+5.1f} | efectos {r[4]:+5.1f}')
