#!/usr/bin/env bash
# instala.sh: prepara los «oídos» (modelos que escuchan) en /home/user/oidos. Todo gratis y sin claves; ~750 MB, unos 2 minutos.
#  - CLAP (Xenova/clap-htsat-unfused): dice a qué frase en inglés se parece un sonido
#  - faster-whisper small.en: escribe lo que se entiende de la voz con la música y los efectos encima
set -e
O=/home/user/oidos; H=https://huggingface.co
mkdir -p $O/clap/onnx $O/wsp && cd $O
[ -x venv/bin/python ] || { python3 -m venv venv && venv/bin/pip install -q onnxruntime transformers soundfile scipy numpy faster-whisper praat-parselmouth; }
baja() { [ -s "$2" ] || curl -sSfL --retry 3 -o "$2" "$1"; }
C=$H/Xenova/clap-htsat-unfused/resolve/main; W=$H/Systran/faster-whisper-small.en/resolve/main
for f in config.json merges.txt preprocessor_config.json special_tokens_map.json tokenizer.json tokenizer_config.json vocab.json; do baja $C/$f clap/$f; done
baja $C/onnx/audio_model.onnx clap/onnx/audio.onnx & baja $C/onnx/text_model_quantized.onnx clap/onnx/text.onnx &
for f in config.json model.bin tokenizer.json vocabulary.txt; do baja $W/$f wsp/$f; done
wait; ls -la clap/onnx wsp | awk '{print $5,$9}'; echo "oídos listos: usar con $O/venv/bin/python"
