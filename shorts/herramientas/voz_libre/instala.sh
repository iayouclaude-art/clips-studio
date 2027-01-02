#!/usr/bin/env bash
# instala.sh: prepara la voz gratis de reserva en /home/user/voz_libre (para cuando no hay créditos de vidIQ ni de ElevenLabs).
# Todo gratis, sin claves y sin mandar nada fuera: el modelo se descarga y habla en este ordenador. ~3,3 GB.
#  - Chatterbox Turbo (Resemble AI, licencia MIT: se puede usar en vídeos), con etiquetas de emoción: [happy] [surprised] [angry] [gasp]…
#  - NISQA-TTS: pone nota de naturalidad a cada toma (pesos CC BY-NC-SA: solo para medir aquí, no van en el vídeo ni en el repositorio)
set -e
O=/home/user/voz_libre; H=https://huggingface.co/ResembleAI/chatterbox-turbo-ONNX/resolve/main; N=https://raw.githubusercontent.com/gabrielmittag/NISQA/master
mkdir -p $O/turbo/onnx $O/nisqa && cd $O
[ -x venv/bin/python ] || { python3 -m venv venv && venv/bin/pip install -q onnxruntime 'tokenizers<0.23' 'setuptools<80' soundfile scipy numpy pyworld; }
baja() { [ -s "$2" ] || { curl -sSfL --retry 5 -C - -o "$2.parte" "$1" && mv "$2.parte" "$2"; }; }
for f in tokenizer.json embed_tokens language_model speech_encoder conditional_decoder; do
  case $f in *.json) baja $H/$f turbo/$f;; *) baja $H/onnx/$f.onnx turbo/onnx/$f.onnx; baja $H/onnx/$f.onnx_data turbo/onnx/$f.onnx_data;; esac
done
baja $N/weights/nisqa_tts.tar nisqa/nisqa_tts.tar
ls -la turbo/onnx | awk '{print $5,$9}'; echo "voz gratis lista: usar con $O/venv/bin/python"
