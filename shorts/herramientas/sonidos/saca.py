# saca sonidos elegidos a WAV 48 kHz estéreo y describe cómo evolucionan (para elegir el trozo sin poder escucharlos)
import io, sys, os
import numpy as np, pyarrow.parquet as pq, soundfile as sf
from scipy import signal
D = '/home/user/sonidos_cc0/'
ids = sys.argv[1].split(',')
idx = {}
for l in open(D + 'indice.tsv'):
    p = l.split('\t')
    if p[0] in ids:
        idx[p[0]] = (p[1], p[3])
import glob
files = sorted(glob.glob(D + 'bruto/*.parquet'))
gr = {}
for i, (fr, t) in idx.items():
    gr.setdefault(tuple(map(int, fr.split(':'))), []).append(i)
PF = {k: pq.ParquetFile(f) for k, f in enumerate(files)}
col = PF[0].schema_arrow.names
nom = [c for c in col if c in ('name', 'id', 'freesound_id')][0]
for (f, g), L in sorted(gr.items()):
    t = PF[f].read_row_group(g, columns=[nom, 'audio'])
    N = [str(x) for x in t.column(nom).to_pylist()]
    for i in L:
        k = next((j for j, x in enumerate(N) if x == i or x.split('.')[0] == i or x.split('_')[0] == i), None)
        if k is None:
            print('no encontrado', i, N[:3]); continue
        b = t.column('audio')[k].as_py()['bytes']
        x, sr = sf.read(io.BytesIO(b), always_2d=True)
        x = x.T
        if x.shape[0] == 1: x = np.repeat(x, 2, 0)
        x = x[:2]
        if sr != 48000:
            from math import gcd
            q = gcd(48000, sr); x = signal.resample_poly(x, 48000 // q, sr // q, axis=1)
        sf.write(f'{D}elegidos/{i}.wav', x.T.astype(np.float32), 48000, subtype='FLOAT')
        m = x.mean(0); n = len(m); K = 24
        e = [20 * np.log10(np.sqrt((s ** 2).mean()) + 1e-6) for s in np.array_split(m, K)]
        S = np.abs(np.fft.rfft(m * np.hanning(n))) ** 2; fr = np.fft.rfftfreq(n, 1 / 48000)
        c = float((S * fr).sum() / S.sum()); 
        lat = np.sqrt(((x[0] - x[1]) ** 2).mean()) / (np.sqrt((x ** 2).mean()) + 1e-9)
        print(f'{i:>7s} {n/48000:5.2f}s pico {20*np.log10(np.abs(x).max()+1e-6):5.1f} centro {c:5.0f}Hz est {lat:.2f} | ' + ' '.join(f'{v:.0f}' for v in e) + f' | {idx[i][1][:40]}')
