"""Pone una risa (u otro remate) de la misma voz detrás de la última palabra. Después de pausas.py y antes de plan_manual.
Uso: /opt/voz/venv/bin/python herramientas/voz_libre/risa.py src/videos/<id> <risa.wav> [retraso 0.25 s] [dB -2] [tempo 1.08]
Se puede repetir: siempre parte de la voz hasta la última palabra."""
import json, os, subprocess, sys, tempfile
import numpy as np, soundfile as sf
d, r = sys.argv[1:3]; ret = float(sys.argv[3]) if len(sys.argv) > 3 else .25; g = float(sys.argv[4]) if len(sys.argv) > 4 else -2; k = float(sys.argv[5]) if len(sys.argv) > 5 else 1.08
x, sr = sf.read(f'{d}/voz.wav', dtype='float32'); P = json.load(open(f'{d}/palabras.json')); f = int((P[-1]['t1'] + .1) * sr)
t = tempfile.mktemp(suffix='.wav'); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', r, '-af', f'atempo={k}', '-ac', '1', '-ar', str(sr), t], check=True); y, _ = sf.read(t, dtype='float32')
x = x[:min(len(x), f)].copy(); m = int(.05 * sr); x[-m:] *= np.linspace(1, 0, m, dtype=np.float32); i = int((P[-1]['t1'] + ret) * sr); z = np.zeros(max(len(x), i + len(y)), np.float32); z[:len(x)] = x
m = int(.015 * sr); y[:m] *= np.linspace(0, 1, m); y[-m:] *= np.linspace(1, 0, m); z[i:i + len(y)] += y * 10 ** (g / 20) * (np.sqrt((x ** 2).mean()) / np.sqrt((y ** 2).mean()) if len(sys.argv) > 6 else 1)
sf.write(f'{d}/voz.wav', z, sr, subtype='PCM_24'); n = int(np.ceil(len(z) / sr * 30)) + 2
env = np.array([float(np.sqrt(np.mean(s ** 2))) if len(s := z[int(q / 30 * sr):int((q + 1) / 30 * sr)]) else 0. for q in range(n)]); env = np.clip(env / (np.percentile(env[env > 0], 95) + 1e-9), 0, 1)
json.dump([round(v, 3) for v in env.tolist()], open(f'{d}/envolvente.json', 'w')); print(f'risa en {i / sr:.2f} s, la voz acaba en {len(z) / sr:.2f} s')
