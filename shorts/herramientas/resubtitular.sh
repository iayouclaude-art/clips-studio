#!/bin/bash
# resubtitular.sh <id> <Comp> : rehace solo los subtítulos tras cambiar src/videos/<id>/fijo.txt (o el texto), sin repetir el color ni el
# montaje sin subtítulos. Deja entregas/<id>/<id>_subtitulos.mp4, <id>_movil.mp4 y la hoja out/<id>/hoja_subs.jpg (unos 2 min).
# Mismos ajustes que montar.sh y acabar.sh. Escribe en archivos nuevos y los cambia al acabar: si falla, lo anterior sigue bien.
set -euo pipefail
ID=$1; C=$2; V=/opt/voz/venv/bin/python
cd "$(dirname "$0")/.."
O=out/$ID; E=entregas/$ID
X=(-pix_fmt yuv420p -color_range tv -colorspace bt709 -color_primaries bt709 -color_trc bt709)
# shellcheck disable=SC2046
$V herramientas/subtitulos.py src/videos/$ID/palabras.json $O/subs.ass --caras out/caras_$C.json $(cat src/videos/$ID/fijo.txt 2>/dev/null || true)
ffmpeg -nostdin -y -loglevel error -i out/${C}_mudo_color.mp4 -i $O/mezcla.wav -map 0:v:0 -map 1:a:0 \
  -vf "setpts=N/30/TB,ass=$O/subs.ass:fontsdir=herramientas/fuentes" -c:v libx264 -crf 19 -preset medium -profile:v high "${X[@]}" -r 30 -g 60 \
  -maxrate 10M -bufsize 20M -c:a aac -b:a 256k -ar 48000 -shortest -movflags +faststart $O/nuevo_subtitulos.mp4
ffmpeg -nostdin -y -loglevel error -i $O/nuevo_subtitulos.mp4 -c:v libx264 -crf 23 -preset slow -profile:v high -level 4.1 "${X[@]}" \
  -maxrate 3.5M -bufsize 7M -c:a aac -b:a 160k -movflags +faststart $O/nuevo_movil.mp4 & P=$!
$V herramientas/hoja_subtitulos.py $O/subs.ass $O/nuevo_subtitulos.mp4 $O/hoja_subs.jpg
wait $P
for f in subtitulos movil; do
  n=$(ffprobe -v error -count_packets -select_streams v:0 -show_entries stream=nb_read_packets -of csv=p=0 $O/nuevo_$f.mp4)
  [ "$n" = "$(python3 -c "import json; print(json.load(open('src/videos/$ID/proyecto.json'))['total'])")" ] || { echo "faltan cuadros en $f: $n"; exit 1; }
  mv -f $O/nuevo_$f.mp4 $E/${ID}_$f.mp4
done
echo "listo: mira $O/hoja_subs.jpg"
