"""Crea los audios de referencia (timbre) para Chatterbox con voces sintéticas de Kokoro.

Uso: /opt/voz/venv/bin/python caben/refs_kokoro.py [nombres...]   (sin nombres: todas)
Así ninguna voz del vídeo copia a una persona real: Chatterbox toma el timbre de estas voces
sintéticas y pone la entonación natural.
"""
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro

K = Kokoro('/opt/voz/kokoro-v1.0.onnx', '/opt/voz/voices-v1.0.bin')
ES = ('¡Hola a todos! Hoy vamos a hacer algo increíble. ¿Sabías que este país es enorme? '
      'Vamos a comprobarlo paso a paso, y al final te vas a sorprender. ¡Empezamos!')
REFS = {
    'alex': ('em_alex', 'es', ES),
    'santa': ('em_santa', 'es', ES),
    'dora': ('ef_dora', 'es', ES),
    'michael': ('am_michael', 'en-us', 'Hey everybody! Today we are doing something amazing. Did you know this country is huge? Let us find out, step by step. Here we go!'),
    'siwis': ('ff_siwis', 'fr-fr', "Bonjour à tous ! Aujourd'hui, on va faire quelque chose d'incroyable. Ce pays est immense, et on va le vérifier ensemble. C'est parti !"),
    'nicola': ('im_nicola', 'it', "Ciao a tutti! Oggi facciamo una cosa incredibile. Questo paese è enorme, e lo verifichiamo insieme, passo dopo passo. Andiamo!"),
    'george': ('bm_george', 'en-gb', 'Hello everyone! Today we are doing something rather brilliant. Did you know this country is enormous? Let us find out, step by step. Right, off we go!'),
}
import sys, os
solo = set(sys.argv[1:])
for k, (voz, lang, txt) in REFS.items():
    if solo and k not in solo:
        continue
    a, sr = K.create(txt, voice=voz, speed=1.0, lang=lang)
    a = a / (np.abs(a).max() + 1e-9) * 0.9
    sf.write(f'caben/refs/{k}.wav', a, sr)
    print(k, round(len(a) / sr, 1), 's')
