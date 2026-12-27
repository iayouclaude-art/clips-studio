"""Música original sintetizada (guitarra Karplus-Strong + colchón de cuerdas). Uso: musica.py timeline.json salida.wav"""
import sys, json, numpy as np
from scipy.signal import fftconvolve, butter, sosfilt, lfilter
from scipy.io import wavfile
SR = 44100
tl = json.load(open(sys.argv[1])); total = tl["total"] + 2
rng = np.random.default_rng(7)
f = lambda m: 440 * 2 ** ((m - 69) / 12)
cache = {}
def pluck(m, dur=3.2):
    if m not in cache:
        n = int(SR * dur); p = int(SR / f(m) - 0.5); x = np.zeros(n)
        b = rng.uniform(-1, 1, p); x[:p] = np.convolve(b, np.ones(5) / 5, "same")
        a = np.zeros(p + 2); a[0] = 1; a[p] = -0.498; a[p + 1] = -0.498
        y = lfilter([1], a, x); y *= np.linspace(1, 0, n) ** .5
        cache[m] = y / np.abs(y).max()
    return cache[m]
# Acordes: (bajo, notas)
Am, Dm, E, F, C, G, Em = (45,[57,60,64]),(50,[57,62,65]),(40,[56,59,64]),(41,[57,60,65]),(48,[55,60,64]),(43,[55,59,62]),(40,[55,59,64])
MOOD = {"triste": ([Am, Dm, E, Am, F, C, E, Am], .62), "tenso": ([Am, Am, Dm, Dm, E, E, Am, E], .8), "luz": ([C, G, Am, Em, F, C, Dm, G], .55)}
ESC = {"padre":"triste","campo":"luz","porton":"triste","patron":"tenso","cocina":"luz","luz":"luz","despacho":"triste","peones":"triste","fermin":"tenso","tormenta":"tenso","capilla":"triste","cuaderno":"tenso","partida":"triste","fiesta":"tenso","lectura":"tenso","fuego":"luz","amanecer":"luz","boda":"luz"}
its = tl["items"]
mood = lambda t: ESC.get(next((i["img"] for i in reversed(its) if i["t"] <= t), its[0]["img"]), "triste")
N = int(total * SR); L = np.zeros(N + SR * 8); Rr = np.zeros(N + SR * 8)
def put(y, t, g, pan):
    i = int(t * SR); L[i:i+len(y)] += y * g * (1 - pan); Rr[i:i+len(y)] += y * g * pan
t = 0.3; k = 0
while t < total - 8:
    ch, step = MOOD[mood(t)]; b, n = ch[k % 8]; k += 1
    pat = [b, n[0], n[1], n[2], n[1] + (12 if rng.random() < .3 else 0), n[0]]
    for j, m in enumerate(pat):
        if j and rng.random() < .12: continue
        put(pluck(m), t + j * step + rng.normal(0, .012), .5 if j == 0 else .3 * rng.uniform(.7, 1), .4 + .04 * j)
    d = step * 6 + 1.5; tt = np.arange(int(d * SR)) / SR; env = np.sin(np.pi * tt / d) ** 1.2
    for m in n:
        y = sum(np.sin(2 * np.pi * f(m) * dt * tt + rng.uniform(0, 6)) / 3 for dt in (.997, 1, 1.003))
        put(y * env, t, .035, .5)
    t += step * 6
ir = rng.normal(0, 1, int(SR * 1.8)) * np.exp(-np.arange(int(SR * 1.8)) / SR * 3.5); ir /= np.sqrt((ir ** 2).sum())
sos = butter(2, 3800, "low", fs=SR, output="sos"); out = []
for c in (L, Rr): out.append(sosfilt(sos, c + .35 * fftconvolve(c, ir)[:len(c)])[:N])
o = np.stack(out, 1); fd = SR * 3; o[:fd] *= np.linspace(0, 1, fd)[:, None]; o[-fd:] *= np.linspace(1, 0, fd)[:, None]
wavfile.write(sys.argv[2], SR, (o / np.abs(o).max() * 28000).astype(np.int16))
