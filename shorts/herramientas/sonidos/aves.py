# Píos y trinos para el vídeo de los 35 pájaros: recortes de grabaciones CC0 (FSD50K / Freesound), mono y a 48 kHz, en audio/efectos/.
#   /opt/voz/venv/bin/python -I herramientas/sonidos/aves.py      (los WAV salen antes con saca.py, de la biblioteca ya bajada)
import json, os
import numpy as np, soundfile as sf
from scipy import signal
D, O = '/home/user/sonidos_cc0/elegidos/', os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../audio/efectos/')
TIT = {l.split('\t')[0]: l.split('\t')[3] for l in open('/home/user/sonidos_cc0/indice.tsv')}
P = {  # nombre: (id, desde, hasta, entrada, salida)
    'trino_1': ('164483', 1.905, 3.77, .004, .06), 'trino_2': ('182529', 1.52, 2.88, .004, .06), 'trino_3': ('198377', 3.03, 4.15, .006, .06),
    'trino_4': ('198377', 5.02, 6.05, .006, .06), 'trino_5': ('189542', .74, 2.38, .006, .08), 'trino_6': ('189544', .02, .82, .006, .06),
    'pio_1': ('164489', .38, .67, .003, .03), 'pio_2': ('164489', 1.47, 1.75, .003, .03), 'pio_3': ('164489', 4.02, 4.31, .003, .03),
    'pio_4': ('164489', 5.07, 5.31, .003, .03), 'pio_5': ('164489', 6.17, 6.39, .003, .03), 'pio_6': ('164489', 6.89, 7.11, .003, .03),
    'pio_7': ('164489', 9.44, 9.66, .003, .03), 'pio_8': ('164489', 7.29, 7.44, .003, .03),
}
ind = json.load(open(O + 'indice.json'))
for n, (i, a, b, fi, fo) in P.items():
    x, sr = sf.read(D + i + '.wav')
    x = x.mean(1)[int(a * sr):int(b * sr)].copy()
    x = signal.sosfiltfilt(signal.butter(4, 900, 'highpass', fs=sr, output='sos'), x)  # fuera el rumor del campo: los píos van por encima de 2 kHz
    k = int(fi * sr); x[:k] *= np.linspace(0, 1, k); k = int(fo * sr); x[-k:] *= np.linspace(1, 0, k) ** 1.5
    x *= .85 / np.abs(x).max()
    sf.write(O + n + '.ogg', x.astype(np.float32), sr, format='OGG', subtype='VORBIS', compression_level=.3)
    ind[n] = dict(id=int(i), titulo=TIT[i].strip(), segundos=round(len(x) / sr, 2), web=f'https://freesound.org/s/{i}/')
json.dump(ind, open(O + 'indice.json', 'w'), ensure_ascii=False, indent=1)
print(len(P), 'sonidos')
