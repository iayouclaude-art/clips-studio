#!/usr/bin/env bash
# Junta el vídeo mudo de Remotion con la mezcla (paso 11 de la skill: -map 0:v:0 -map 1:a:0) y hace la versión
# con subtítulos de una palabra aparte.
# Uso: bash herramientas/montar.sh <video_mudo.mp4> <mezcla.wav> <subs.ass> <salida_sin_extension>
set -euo pipefail
V=$1; A=$2; S=$3; O=$4
ffmpeg -y -loglevel error -i "$V" -i "$A" -map 0:v:0 -map 1:a:0 -c:v copy -c:a aac -b:a 256k -ar 48000 -shortest -movflags +faststart "$O.mp4"
ffmpeg -y -loglevel error -i "$O.mp4" -vf "ass=$S" -map 0:v:0 -map 0:a:0 -c:v libx264 -crf 17 -preset medium -pix_fmt yuv420p -c:a copy -movflags +faststart "${O}_subtitulos.mp4"
for f in "$O.mp4" "${O}_subtitulos.mp4"; do
  ffprobe -v error -show_entries stream=codec_type,width,height,duration -of compact=p=0 "$f" | tr '\n' ' '; echo " <- $f"
done
