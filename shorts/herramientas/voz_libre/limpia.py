"""Quita las risitas, toses y respiros que la voz gratis mete por su cuenta ENTRE palabras (el dictado no los ve, pero se oyen).
Uso: /opt/voz/venv/bin/python herramientas/voz_libre/limpia.py src/videos/<id>/voz_libre.flac out/<id>/vlibre/tiempos.json out/<id>/libre/quitado
     (después de partir_voz.py; luego se vuelve a pasar partir_voz.py). Lo quitado queda en quitado_NN.wav: con parece.py se sabe qué es
     (una risa de verdad vale para el remate: risa.py)."""
import json, sys
import numpy as np, soundfile as sf
F, TJ, SAL = sys.argv[1:4]
x, sr = sf.read(F); h = sr // 100; n = len(x) // h
e = 20 * np.log10(np.sqrt((x[:n * h].reshape(n, h) ** 2).mean(1)) + 1e-7); alto = np.percentile(e, 95)
P = json.load(open(TJ)); quita = []
for (w, a, b), (w2, a2, _) in zip(P, P[1:]):
    i0, i1 = int((b - .06) * 100), int((a2 + .04) * 100)
    if a2 - b < .22: continue
    callado = [i for i in range(i0, i1 - 2) if (e[i:i + 3] < alto - 34).all()]
    if len(callado) < 2: continue
    c0, c1 = callado[0] + 1, callado[-1] + 1
    if c1 - c0 > 6 and e[c0:c1].max() > alto - 26: quita.append((w, w2, c0, c1))
for k, (w, w2, c0, c1) in enumerate(quita):
    y = x[c0 * h:c1 * h].copy(); sf.write(f'{SAL}_{k:02d}.wav', y, sr); print(f'{SAL}_{k:02d}.wav  {c0 / 100:.2f}–{c1 / 100:.2f}  entre «{w}» y «{w2}»  pico {e[c0:c1].max() - alto:.0f} dB')
for w, w2, c0, c1 in reversed(quita):  # se corta casi todo: queda un respiro limpio de 0,16 s
    m = int(.08 * sr); k = int(.01 * sr); a = x[:c0 * h].copy(); b = x[c1 * h:].copy(); a[-k:] *= np.linspace(1, 0, k); b[:k] *= np.linspace(0, 1, k)
    x = np.concatenate([a, np.zeros(2 * m), b])
sf.write(F, x, sr, subtype='PCM_16'); print(len(quita), 'quitados; queda', round(len(x) / sr, 2), 's')
