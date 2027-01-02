"""Tiempos por palabra de una o varias tomas de la voz (para ver repeticiones y dónde cortar).
Uso: /home/user/oidos/venv/bin/python herramientas/voz_libre/palabras_toma.py out/<id>/libre t3_0 t3_1 …"""
import sys, soundfile as sf, numpy as np
from scipy import signal
from faster_whisper import WhisperModel
W = WhisperModel('/home/user/oidos/wsp', device='cpu', compute_type='int8', cpu_threads=4)
for f in sys.argv[2:]:
    x, sr = sf.read(f'{sys.argv[1]}/{f}.wav'); x16 = signal.resample_poly(x, 2, 3).astype(np.float32)
    L = [w for s in W.transcribe(x16, language='en', beam_size=5, word_timestamps=True, condition_on_previous_text=False)[0] for w in s.words]
    print(f, ' '.join(f'{w.word.strip()}[{w.start:.2f}-{w.end:.2f}]' for w in L), flush=True)
