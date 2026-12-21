"""Diseña la voz del narrador con Qwen3-TTS VoiceDesign (Apache 2.0): se describe con palabras,
no se clona a ninguna persona. Escribe caben/refs/narrador_qwen.wav y su texto (narrador_qwen.txt),
que voz_qwen.py usa como referencia para decir todo el guion con el mismo timbre.

Uso (una vez):  PYTHONPATH=/opt/qwpk /opt/cbx/bin/python caben/refs_qwen.py
(instalación en voz_qwen.py)
"""
import os
import numpy as np
import soundfile as sf
import torch

os.environ.setdefault('HF_HUB_DISABLE_XET', '1')
torch.set_num_threads(os.cpu_count() or 4)
from qwen_tts import Qwen3TTSModel  # noqa: E402

HERE = os.path.dirname(os.path.abspath(__file__))
MODELOS = os.environ.get('QWEN_MODELOS', '/opt/qwm')
DISENO = os.path.join(MODELOS, 'Qwen3-TTS-12Hz-1.7B-VoiceDesign')
if not os.path.isdir(DISENO):
    DISENO = 'Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign'

# Narrador de curiosidades: joven, mexicano, tono medio (nada grave), con energía y pausas de intriga.
INSTRUCCION = ('Young male narrator in his late twenties, native Mexican Spanish accent. Bright, clear, '
               'medium-pitched voice, not deep at all. Very natural and human, relaxed but energetic, speaks fast '
               'with a quick rapid-fire rhythm like a viral fun-facts YouTube Shorts narrator, curious and amazed '
               'tone, expressive intonation, friendly and smiling.')
TEXTO = ('¿Sabías que hay un país entero que cabe dentro de una sola ciudad? Pues sí… y no es el que estás pensando. '
         'Hoy vamos a comparar mapas de verdad, a tamaño real. ¡Y el resultado te va a volar la cabeza!')
SEMILLA = 37  # la toma elegida entre varias: tono medio (~170 Hz), la más expresiva, rápida y Whisper la entiende entera

if __name__ == '__main__':
    m = Qwen3TTSModel.from_pretrained(DISENO, device_map='cpu', dtype=torch.bfloat16)
    m.model.speech_tokenizer.model.float()  # el códec que hace la onda, en float32
    torch.manual_seed(SEMILLA)
    w, sr = m.generate_voice_design(text=TEXTO, language='Spanish', instruct=INSTRUCCION)
    sf.write(os.path.join(HERE, 'refs', 'narrador_qwen.wav'), np.asarray(w[0], dtype=np.float32), sr)
    open(os.path.join(HERE, 'refs', 'narrador_qwen.txt'), 'w').write(TEXTO + '\n')
    print('narrador_qwen.wav', round(len(w[0]) / sr, 2), 's')
