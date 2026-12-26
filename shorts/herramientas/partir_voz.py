"""Parte una voz grabada de corrido (una sola pista, p. ej. `script` de vidIQ) en un archivo por frase de guion.json,
cortando por el centro del silencio entre frases. Así la voz suena seguida (como la referencia: una sola toma, sin el
arranque y la caída de cada frase suelta) y luego voz_elevenlabs.py con LINEAS=<carpeta> hace lo de siempre.
Uso: python herramientas/partir_voz.py <voz.mp3> src/videos/<id> out/<id>/vidiq
"""
import json, os, subprocess, sys
import numpy as np
import soundfile as sf
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from alinear import alinear

ent, carpeta, sal = sys.argv[1:4]
frases = [f['texto'] for f in json.load(open(os.path.join(carpeta, 'guion.json')))['frases']]


def leer(sr):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', ent, '-ac', '1', '-ar', str(sr), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(r, np.float32)


x16, x48 = leer(16000), leer(48000)
pal = alinear(x16, [w for t in frases for w in t.split()])
h = 160
e = np.sqrt((x16[: len(x16) // h * h].reshape(-1, h) ** 2).mean(1) + 1e-12)
cortes, k = [0.0], 0
for t in frases[:-1]:
    k += len(t.split())
    # busca el tramo más callado (60 ms) entre la mitad de la última palabra y la mitad de la siguiente
    a = (pal[k - 1][1] + pal[k - 1][2]) / 2
    b = (pal[k][1] + pal[k][2]) / 2
    ia, ib = int(a * 100), max(int(a * 100) + 8, int(b * 100))
    m = np.convolve(e[ia:ib], np.ones(6) / 6, 'valid')
    callado = np.where(m < m.min() * 1.6 + 1e-5)[0]
    cortes.append((ia + callado[len(callado) // 2] + 3) / 100)
cortes.append(len(x48) / 48000)
os.makedirs(sal, exist_ok=True)
for f in os.listdir(sal):
    if f.startswith('linea_'):
        os.remove(os.path.join(sal, f))
# tiempos de la alineación de corrido (más fiable que volver a alinear frase por frase): los usa voz_elevenlabs.py
json.dump([[w, a, b] for w, a, b in pal], open(os.path.join(sal, 'tiempos.json'), 'w'))
for i, t in enumerate(frases):
    a, b = cortes[i], cortes[i + 1]
    sf.write(os.path.join(sal, f'linea_{i:02d}.wav'), x48[int(a * 48000):int(b * 48000)], 48000)
    print(f'{i:2d} {a:6.2f}-{b:6.2f} {len(t.split()) / (b - a):4.1f} pal/s  {t}')
