"""Hace una toma nueva con trozos de otras (la voz gratis a veces REPITE una frase corta, «don't sweat, don't sweat», o dice bien
media toma y mal la otra media). Cada trozo se corta en el punto más callado cerca de donde se pide y se iguala de volumen.
Uso: /home/user/voz_libre/venv/bin/python herramientas/voz_libre/empalma.py out/<id>/libre t3_9 t3_1:0-2.7 t3_1:3.44-5.8 t3_5:7.2-99
     → out/<id>/libre/t3_9.wav, apuntada en notas.json para poder pedirla en monta.py con 3=9. Los tiempos por palabra: palabras_toma.py"""
import json, sys
import numpy as np, soundfile as sf
D, SAL = sys.argv[1:3]; o = []; ref = None
for a in sys.argv[3:]:
    f, r = a.split(':'); x, sr = sf.read(f'{D}/{f}.wav'); i, j = (float(v) for v in r.split('-')); h = sr // 100
    e = np.convolve(x ** 2, np.ones(3 * h) / (3 * h), 'same')
    def callado(t):
        if t <= 0: return 0
        if t >= len(x) / sr: return len(x)
        u, v = max(0, int((t - .12) * sr)), min(len(x), int((t + .12) * sr)); return u + int(np.argmin(e[u:v]))
    y = x[callado(i):callado(j)].copy(); n = len(y) // h; q = np.sqrt((y[:n * h].reshape(n, h) ** 2).mean(1)); niv = np.sqrt((q[q > q.max() * .1] ** 2).mean())
    ref = ref or niv; y *= ref / niv; k = int(.008 * sr); y[:k] *= np.linspace(0, 1, k); y[-k:] *= np.linspace(1, 0, k)
    print(a, '→', round(callado(i) / sr, 2), round(callado(j) / sr, 2), f'volumen ×{ref / niv:.2f}'); o += [y, np.zeros(int(.06 * sr))]
z = np.concatenate(o); sf.write(f'{D}/{SAL}.wav', z, sr, subtype='PCM_16')
R = json.load(open(D + '/notas.json')); b = SAL[1:].split('_')[0]; R[b] = [q for q in R[b] if q['f'] != SAL + '.wav'] + [dict(R[b][0], f=SAL + '.wav', seg=round(len(z) / sr, 2), dice='(empalme)')]
json.dump(R, open(D + '/notas.json', 'w'), indent=1); print(SAL, round(len(z) / sr, 2), 's')
