"""Retoca palabras sueltas de la voz ya montada: sube las que el narrador dice muy bajito y alarga las que se confunden.

Uso: python herramientas/realza.py <carpeta del vídeo> "texto exacto[#n]:+dB[xESTIRA]" ...
  «with the last:+5»  sube 5 dB esas tres palabras (con entrada y salida suaves)
  «real:+2x1.25»      sube 2 dB «real» y la alarga un 25 % sin cambiar el tono; las palabras de después se corren solas
  «#2» detrás del texto = la segunda vez que sale (por defecto, la primera)
Después de voz_elevenlabs.py y pausas.py y antes de plan_manual. Guarda la voz de antes en out/<id>/ (voz y tiempos).
Se corre una sola vez: cada pasada suma.
"""
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile

import numpy as np
import soundfile as sf

FPS = 30
norm = lambda w: re.sub(r"[^a-z0-9']", '', w.lower().replace('’', "'"))


def estira(x, sr, k):
    with tempfile.TemporaryDirectory() as d:
        a, b = os.path.join(d, 'a.wav'), os.path.join(d, 'b.wav')
        sf.write(a, x, sr, subtype='FLOAT')
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', a, '-af', f'atempo={1 / k:.5f}', '-c:a', 'pcm_f32le', b], check=True)
        return sf.read(b, dtype='float32')[0]


def main():
    d = sys.argv[1]
    x, sr = sf.read(os.path.join(d, 'voz.wav'), dtype='float32')
    if x.ndim > 1:
        x = x.mean(1)
    pal = json.load(open(os.path.join(d, 'palabras.json')))
    antes = os.path.join('out', os.path.basename(d.rstrip('/')), 'sin_realzar')
    os.makedirs(antes, exist_ok=True)
    for n in ('voz.wav', 'palabras.json', 'envolvente.json'):
        shutil.copy2(os.path.join(d, n), antes)
    for it in sys.argv[2:]:
        m = re.fullmatch(r'(.+?)(?:#(\d+))?:([+-][\d.]+)(?:x([\d.]+))?', it)
        ws = [norm(w) for w in m[1].split()]
        hay = [i for i in range(len(pal) - len(ws) + 1) if [norm(p['w']) for p in pal[i:i + len(ws)]] == ws]
        i = hay[int(m[2] or 1) - 1]
        t0, t1 = pal[i]['t0'], pal[i + len(ws) - 1]['t1']
        g, r = float(m[3]), 0.025
        t = np.arange(len(x)) / sr
        x = x * (10 ** (g * np.clip(np.minimum((t - t0 + r) / r, (t1 + r - t) / r), 0, 1) / 20)).astype(np.float32)
        if m[4]:
            k, c = float(m[4]), int(0.012 * sr)
            a, b = int(t0 * sr), int(t1 * sr)
            y = estira(x[a - c:b + c], sr, k)
            w = np.linspace(0, 1, c, dtype=np.float32)
            y[:c] = y[:c] * w + x[a - c:a] * (1 - w)
            y[-c:] = y[-c:] * (1 - w) + x[b:b + c] * w
            mas = (len(y) - (b - a + 2 * c)) / sr
            x = np.concatenate([x[:a - c], y, x[b + c:]])
            for q in pal[i:i + len(ws)]:
                q['t0'], q['t1'] = round(t0 + (q['t0'] - t0) * k, 3), round(t0 + (q['t1'] - t0) * k, 3)
            for q in pal[i + len(ws):]:
                q['t0'], q['t1'] = round(q['t0'] + mas, 3), round(q['t1'] + mas, 3)
        print(f'«{m[1]}» {t0:.2f}-{t1:.2f} s: {g:+.1f} dB' + (f', un {100 * (float(m[4]) - 1):.0f} % más larga' if m[4] else ''))
    x = np.clip(x, -0.98, 0.98)
    for p in pal:
        p['a'] = int(round(p['t0'] * FPS))
        p['b'] = max(p['a'] + 1, int(round(p['t1'] * FPS)))
    sf.write(os.path.join(d, 'voz.wav'), x, sr, subtype='PCM_24')
    n = int(np.ceil(len(x) / sr * FPS)) + 2
    env = np.array([float(np.sqrt(np.mean(s ** 2))) if len(s := x[int(f / FPS * sr):int((f + 1) / FPS * sr)]) else 0.0 for f in range(n)])
    env = np.clip(env / (np.percentile(env[env > 0], 95) + 1e-9), 0, 1)
    json.dump([round(float(v), 3) for v in env], open(os.path.join(d, 'envolvente.json'), 'w'))
    json.dump(pal, open(os.path.join(d, 'palabras.json'), 'w'), ensure_ascii=False, indent=0)


main()
