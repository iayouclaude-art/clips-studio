"""Junta las tomas elegidas en una sola pista a 48 kHz, lista para partir_voz.py.
Uso: /home/user/voz_libre/venv/bin/python herramientas/voz_libre/monta.py out/<id>/libre src/videos/<id>/voz_libre.flac [bloque=toma …]
Sin `bloque=toma` coge la primera de notas.json (elige.py). Iguala el volumen de los bloques y añade el brillo que falta (la voz sale a 24 kHz)."""
import json, sys
import numpy as np, soundfile as sf
from scipy import signal
D, SAL = sys.argv[1:3]; fuerza = dict(a.split('=') for a in sys.argv[3:]); R = json.load(open(D + '/notas.json')); SR = 48000


def activo(x, sr, um=38):
    h = sr // 100; n = len(x) // h; e = 20 * np.log10(np.sqrt((x[:n * h].reshape(n, h) ** 2).mean(1)) + 1e-7); a = np.flatnonzero(e > np.percentile(e, 98) - um)
    return a[0] * h, (a[-1] + 1) * h


def brillo(y):
    """por encima de 12 kHz no hay nada: se añaden, muy bajos, los armónicos que faltan, sacados de sus propias eses"""
    b = signal.sosfiltfilt(signal.butter(4, [4500, 11000], 'bandpass', fs=SR, output='sos'), y)
    return y + .55 * signal.sosfiltfilt(signal.butter(6, 10500, 'highpass', fs=SR, output='sos'), np.abs(b) - np.abs(b).mean())


o = [np.zeros(int(.05 * SR))]
for i in range(len(R)):
    d = next(q for q in R[str(i)] if q['f'] == f't{i}_{fuerza[str(i)]}.wav') if str(i) in fuerza else R[str(i)][0]
    x, sr = sf.read(f"{D}/{d['f']}"); a, b = activo(x, sr); x = x[max(0, a - int(.02 * sr)):b + int(.06 * sr)]
    y = brillo(signal.sosfiltfilt(signal.butter(2, 70, 'highpass', fs=SR, output='sos'), signal.resample_poly(x, SR // sr, 1)))
    h = SR // 50; n = len(y) // h; e = np.sqrt((y[:n * h].reshape(n, h) ** 2).mean(1)); y *= .11 / np.sqrt((e[e > e.max() * .1] ** 2).mean())
    k = int(.012 * SR); y[:k] *= np.linspace(0, 1, k); k = int(.04 * SR); y[-k:] *= np.linspace(1, 0, k)
    print(i, d['f'], d['seg'], 's'); o += [y, np.zeros(int(.22 * SR))]
z = np.concatenate(o); z = np.tanh(z / .9) * .9 if np.abs(z).max() > .9 else z
sf.write(SAL, z, SR, subtype='PCM_16'); print('total', round(len(z) / SR, 1), 's, pico', round(20 * np.log10(np.abs(z).max()), 1), 'dB')
