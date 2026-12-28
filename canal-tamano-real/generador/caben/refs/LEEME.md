# Referencias de voz

Chatterbox (y Qwen3-TTS para el narrador) copia el timbre y el acento de estos audios. El vídeo saca a los personajes con el tono subido (voz de dibujo animado).

| Archivos | Origen | Licencia |
|---|---|---|
| `ar_*`, `uy_hombre` | Google, *Crowdsourced high-quality Argentinian Spanish speech data set* (OpenSLR 61) | CC BY-SA 4.0 |
| `cl_*` | Google, *Crowdsourced high-quality Chilean Spanish speech data set* (OpenSLR 71) | CC BY-SA 4.0 |
| `co_*` | Google, *Crowdsourced high-quality Colombian Spanish speech data set* (OpenSLR 72) | CC BY-SA 4.0 |
| `mx_*`, `es_*` | Voces Piper es_MX-ald, es_MX-claude, es_ES-davefx y es_ES-sharvard (rhasspy/piper-voices) | las de cada voz |
| `alex`, `santa`, `dora`, `michael`, `siwis`, `nicola`, `george` | Kokoro-82M (`refs_kokoro.py`) | Apache 2.0 |
| `de_hombre`, `tr_hombre`, `pl_mujer` | Chatterbox hablando alemán, turco y polaco (`refs_acentos.py`) | MIT |
| `narrador_curiosity` | Chatterbox con `mx_hombre`, la toma de entonación más viva (`refs_acentos.py`) | MIT |
| `narrador_qwen` (+ `.txt`) | Qwen3-TTS VoiceDesign: voz descrita con palabras, no clonada de nadie (`refs_qwen.py`). La usa `voz_qwen.py` | Apache 2.0 |

Cita de los datos de Google: Guevara-Rukoz, A. et al. (2020), *Crowdsourcing Latin American Spanish for Low-Resource Text-to-Speech*, LREC 2020.

Para rehacerlas:
- `/opt/voz/venv/bin/python caben/refs_kokoro.py`
- `/opt/cbx/bin/python -I caben/refs_acentos.py <carpeta con los .parquet y las voces Piper>`
- `PYTHONPATH=/opt/qwpk /opt/cbx/bin/python caben/refs_qwen.py` (instalación en `voz_qwen.py`)
