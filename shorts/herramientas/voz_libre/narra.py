"""Graba varias tomas de cada bloque del guion con la voz gratis y mide naturalidad, tono y recorrido de cada una.
Uso: /home/user/voz_libre/venv/bin/python herramientas/voz_libre/narra.py src/videos/<id> out/<id>/libre [tomas 6] [temperatura 0.9]
Los bloques van en guion.json → voz.bloques: 3–5 párrafos de 10–15 s con etiquetas ([surprised], [happy], [angry], [gasp]…). En bloques largos
suena seguido y vivo; frase a frase salía más plano. Si se corta, al repetir la orden sigue donde iba."""
import glob, json, os, sys, time, warnings
warnings.filterwarnings('ignore')
import numpy as np, soundfile as sf
AQUI = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, AQUI)
from habla import SR, genera, refe
from natural import nota
import pyworld as pw
vid, sal = sys.argv[1:3]; N = int(sys.argv[3]) if len(sys.argv) > 3 else 6; temp = float(sys.argv[4]) if len(sys.argv) > 4 else .9
T = json.load(open(f'{vid}/guion.json'))['voz']['bloques']; os.makedirs(sal, exist_ok=True); json.dump(T, open(f'{sal}/textos.json', 'w'), ensure_ascii=False)
R = refe(f'{AQUI}/narrador.flac'); M = json.load(open(f'{sal}/nat.json')) if os.path.exists(f'{sal}/nat.json') else {}; t0 = time.time()
for k in range(N):
    for i, t in enumerate(T):
        f = f'{sal}/t{i}_{k}.wav'
        if not os.path.exists(f): sf.write(f, genera(t, R, 7000 * (k + 1) + i, temp), SR)
        n = os.path.basename(f)
        if n not in M:
            x, sr = sf.read(f); p, _ = pw.harvest(x.astype(np.float64), sr, f0_floor=60, f0_ceil=500); p = p[p > 0]; st = 12 * np.log2(p / np.median(p))
            M[n] = [round(nota(x, sr), 2), round(float(np.median(p))), round(float(np.percentile(st, 95) - np.percentile(st, 5)), 1)]; json.dump(M, open(f'{sal}/nat.json', 'w'))
        print(f'{n} {sf.info(f).duration:.1f} s · naturalidad {M[n][0]} · tono {M[n][1]} Hz · recorrido {M[n][2]} st  ({time.time() - t0:.0f} s)', flush=True)
print('fin')
