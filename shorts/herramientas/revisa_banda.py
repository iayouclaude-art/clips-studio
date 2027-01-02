# Revisa una banda sonora sin oírla (unos 10 s). Busca lo que al usuario le sonó a «bug» en la primera versión de Mozart:
#   /opt/voz/venv/bin/python herramientas/revisa_banda.py out/<id>/mezcla.wav src/videos/<id>
#  · agujeros: ratos en que la música desaparece de golpe;   · chasquidos: saltos de la onda que no vienen de ningún golpe;
#  · notas que resbalan (glissandos largos);                   · palabras tapadas: cuánto sobresale la voz, palabra a palabra;
#  · volumen: subidas y bajadas de la mezcla;                  · limitador: cuánto y cuándo aplasta.
import json
import os
import sys

import numpy as np
from scipy import ndimage, signal

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'audio'))
from dsp import SR, bp, hp, integrated, read_wav, true_peak  # noqa: E402

MEZ, DIR = sys.argv[1], sys.argv[2]
B = os.path.splitext(MEZ)[0]
P = json.load(open(os.path.join(DIR, 'proyecto.json')))
PAL = json.load(open(os.path.join(DIR, 'palabras.json')))
mix, voz, mus, efx = (read_wav(f)[0] for f in (MEZ, B + '_voz.wav', B + '_musica.wav', B + '_efectos.wav'))
N = min(x.shape[1] for x in (mix, voz, mus, efx))
mix, voz, mus, efx = (x[:, :N] for x in (mix, voz, mus, efx))
db = lambda x: 10 * np.log10(np.maximum(x, 1e-14))
toma = lambda t: next((k['id'] for k in P['tomas'] if k['a'] <= t * P['fps'] < k['b']), '-')


def nivel(x, w, paso=0.01):
    e = ndimage.uniform_filter1d((x ** 2).mean(0), int(w * SR))
    return db(e[::int(paso * SR)])


print(f'duración {N / SR:.3f} s (vídeo {P["total"] / P["fps"]:.3f}) | mezcla {integrated(mix):.2f} LUFS, pico {true_peak(mix):.2f} dBTP | '
      f'música {integrated(mus) - integrated(voz):+.1f} dB, efectos {integrated(efx) - integrated(voz):+.1f} dB respecto a la voz')
# 1 · agujeros de la música: cae más de 30 dB bajo su nivel medio durante más de 60 ms, y con qué brusquedad
m = nivel(mus, 0.03)
med = np.median(m)
h, n = ndimage.label(m < med - 30)
L = [(np.where(h == k)[0]) for k in range(1, n + 1)]
print('agujeros de la música:', [f'{i[0] / 100:.2f}-{i[-1] / 100:.2f} s ({toma(i[0] / 100)})' for i in L if len(i) > 6] or 'ninguno')
m5 = nivel(mus, 0.01, 0.005)
cae = m5[6:] - m5[:-6]  # en 30 ms
ij = [int(k) for k in np.where((cae < -22) & (m5[:-6] > med - 12))[0]]
ij = [k for a, k in enumerate(ij) if a == 0 or k - ij[a - 1] > 10]
print('cortes secos de la música (−22 dB en 30 ms):', [f'{k * 0.005:.2f} ({toma(k * 0.005)})' for k in ij] or 'ninguno')


# 2 · chasquidos: salto de una muestra a la siguiente que un predictor lineal no espera y que no va seguido de sonido (un golpe sí)
def chasquidos(x):
    y = x.mean(0)
    d = np.abs(signal.lfilter([1, -4, 6, -4, 1], [1], y))  # 4.ª diferencia: enorme en una discontinuidad
    w = int(0.002 * SR)
    ent = ndimage.uniform_filter1d(d, w)
    antes, desp = np.roll(ent, int(0.003 * SR)), np.roll(ent, -int(0.004 * SR))
    r = d / (np.maximum(antes, desp) + 2e-5)
    k, _ = signal.find_peaks(r, height=25, distance=int(0.01 * SR))
    return [(round(i / SR, 3), round(float(r[i])), round(float(20 * np.log10(d[i] / 16 + 1e-9)))) for i in k if d[i] / 16 > 1e-3]


for q, x in (('música', mus), ('efectos', efx), ('mezcla', mix)):
    c = chasquidos(x)
    print(f'chasquidos en {q}:', [f'{t} s ×{r} {n} dB ({toma(t)})' for t, r, n in c][:12] or 'ninguno')
# 3 · voz por encima de lo demás en la banda de la inteligibilidad (1–4 kHz), palabra a palabra
vb, fb = bp(voz, 1000, 4000), bp(mus + efx, 1000, 4000)
S = []
for p in PAL:
    a, b = int(p['t0'] * SR), max(int(p['t1'] * SR), int(p['t0'] * SR) + 2000)
    S.append((float(db((vb[:, a:b] ** 2).mean()) - db((fb[:, a:b] ** 2).mean())), p['w'], p['t0']))
v = np.array([s[0] for s in S])
print(f'voz sobre el resto en 1–4 kHz: mediana {np.median(v):.1f} dB, peor {v.min():.1f}; palabras con menos de 5 dB:',
      [f'{w} {s:.0f} dB ({t:.1f} s)' for s, w, t in sorted(S) if s < 5] or 'ninguna')
# 4 · volumen a corto plazo de la mezcla y pegadas del limitador
c4 = nivel(mix, 0.4, 0.1)[2:-2]
print(f'volumen (ventanas de 0,4 s): p5 {np.percentile(c4, 5) - np.median(c4):+.1f}, p95 {np.percentile(c4, 95) - np.median(c4):+.1f} dB respecto a la mediana; '
      f'mínimo {c4.min() - np.median(c4):+.1f} dB en {(np.argmin(c4) + 2) / 10:.1f} s')
suma = voz + mus + efx
g = nivel(mix, 0.01) - nivel(suma, 0.01)
g = g - np.median(g[nivel(suma, 0.01) > -50])
z = np.where(g < -2.0)[0]
z = [int(k) for a, k in enumerate(z) if a == 0 or k - z[a - 1] > 5]
print(f'limitador: máximo {g[nivel(suma, 0.01) > -50].min():.1f} dB; aplasta más de 2 dB en:', [f'{k / 100:.2f} ({toma(k / 100)})' for k in z] or 'ningún sitio')
