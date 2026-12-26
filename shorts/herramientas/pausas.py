"""Respiros a propósito: deja un silencio exacto detrás de una frase para que se vea un chiste o suene un golpe de música
(el agudo del tenor, el acorde de «MOZART!»). La voz de la referencia va de corrido: úsalo en dos o tres frases, no más.

En guion.json: { "texto": "...", "pausa": 0.55 } = segundos entre el final de esa frase y el principio de la siguiente.
Uso: python herramientas/pausas.py <carpeta del vídeo>   (después de voz.py o voz_elevenlabs.py y antes de plan.ts)
Se puede correr otra vez sin problema: solo añade lo que falte para llegar a esa pausa; nunca quita.
"""
import json
import os
import sys

import numpy as np
import soundfile as sf

FPS = 30


def main():
    d = sys.argv[1]
    g = json.load(open(os.path.join(d, "guion.json")))
    pal = json.load(open(os.path.join(d, "palabras.json")))
    x, sr = sf.read(os.path.join(d, "voz.wav"), dtype="float32")
    if x.ndim > 1:
        x = x.mean(1)
    n, meter = 0, []
    for fr in g["frases"]:
        n += len(fr["texto"].split())
        if fr.get("pausa") and n < len(pal):
            a, b = pal[n - 1]["t1"], pal[n]["t0"]
            falta = fr["pausa"] - (b - a)
            if falta > 0.02:
                # el corte va en el trozo más callado del hueco (la cola de la palabra y la respiración se quedan enteras)
                i0, i1 = int(a * sr), max(int(a * sr) + 1, int(b * sr))
                v = int(0.01 * sr)
                puntos = list(range(i0, i1, max(1, v // 2)))
                ruido = [float(np.sqrt(np.mean(x[max(0, p - v):p + v] ** 2))) for p in puntos]
                meter.append((puntos[int(np.argmin(ruido))], falta, n))
    if n != len(pal):
        sys.exit(f"{n} palabras en el guion y {len(pal)} en palabras.json")
    fundido = int(0.012 * sr)
    trozos, ult = [], 0
    for i, falta, _ in meter:
        t = x[ult:i].copy()
        t[-fundido:] *= np.linspace(1, 0, fundido)
        trozos += [t, np.zeros(int(round(falta * sr)), np.float32)]
        ult = i
    t = x[ult:].copy()
    if meter:
        t[:fundido] *= np.linspace(0, 1, fundido)
    x = np.concatenate(trozos + [t])
    for i, falta, k in reversed(meter):
        for p in pal[k:]:
            p["t0"], p["t1"] = round(p["t0"] + falta, 3), round(p["t1"] + falta, 3)
    for p in pal:
        p["a"] = int(round(p["t0"] * FPS))
        p["b"] = max(p["a"] + 1, int(round(p["t1"] * FPS)))
    sf.write(os.path.join(d, "voz.wav"), x, sr, subtype="PCM_24")
    # volumen por cuadro (0..1) para mover la boca, como en voz.py
    m = int(np.ceil(len(x) / sr * FPS)) + 2
    env = np.array([float(np.sqrt(np.mean(s ** 2))) if len(s := x[int(f / FPS * sr):int((f + 1) / FPS * sr)]) else 0.0 for f in range(m)])
    env = np.clip(env / (np.percentile(env[env > 0], 95) + 1e-9), 0, 1)
    json.dump(pal, open(os.path.join(d, "palabras.json"), "w"), ensure_ascii=False, indent=0)
    json.dump([round(v, 3) for v in env.tolist()], open(os.path.join(d, "envolvente.json"), "w"))
    print(f"pausas: {len(meter)} añadidas ({sum(f for _, f, _ in meter):.2f} s), voz {len(x) / sr:.2f} s")


main()
