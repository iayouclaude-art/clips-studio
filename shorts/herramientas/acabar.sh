#!/bin/bash
# acabar.sh <id> <Comp> <carpeta snapshot> : color, subtítulos, montaje, versión móvil y comprobaciones
# Lo que no depende de lo anterior va a la vez (21-12-2026); los registros quedan en out/<id>/acabar_*.log.
set -e
ID=$1; C=$2; SNAP=$3
V=/opt/voz/venv/bin/python
cd "$(dirname "$0")/.."
mkdir -p out/$ID entregas/$ID
L=out/$ID/acabar
espera() { for p in "$@"; do wait "$p" || { echo "falló un paso: mira $L*.log"; tail -5 $L*.log; exit 1; }; done; }
cp "$SNAP/out/${C}_mudo.mp4" out/${C}_mudo.mp4
# 1) color y subtítulos a la vez
# alturas puestas a mano tras mirar la hoja de subtítulos (una línea con --fijo t0-t1:y …), si las hay
F=$(cat src/videos/$ID/fijo.txt 2>/dev/null || true)
$V herramientas/color.py out/${C}_mudo.mp4 out/${C}_mudo_color.mp4 --ref > ${L}_color.log 2>&1 & A=$!
# dónde está cada cara (choques.mjs lo guarda; si el proyecto ha cambiado después, se repite, y de paso los choques)
CARAS=out/caras_$C.json
[ $CARAS -nt src/videos/$ID/proyecto.json ] || TEMP=${TEMP:-/home/user/tmp} TMP=${TMP:-/home/user/tmp} node herramientas/choques.mjs $C 1 > ${L}_choques.log 2>&1
$V herramientas/subtitulos.py src/videos/$ID/palabras.json out/$ID/subs.ass --caras $CARAS $F > ${L}_subs.log 2>&1 & B=$!
espera $A $B
cat ${L}_color.log ${L}_subs.log
# 2) montaje: con y sin subtítulos
bash herramientas/montar.sh out/${C}_mudo_color.mp4 out/$ID/mezcla.wav out/$ID/subs.ass entregas/$ID/$ID
# 3) versión móvil y comprobaciones a la vez
ffmpeg -nostdin -y -loglevel error -i entregas/$ID/${ID}_subtitulos.mp4 -c:v libx264 -crf 23 -preset slow -profile:v high -level 4.1 \
  -pix_fmt yuv420p -color_range tv -colorspace bt709 -color_primaries bt709 -color_trc bt709 -maxrate 3.5M -bufsize 7M -c:a aac -b:a 160k -movflags +faststart entregas/$ID/${ID}_movil.mp4 > ${L}_movil.log 2>&1 & A=$!
$V herramientas/difs.py entregas/$ID/$ID.mp4 > ${L}_difs.log 2>&1 & B=$!
ffmpeg -nostdin -nostats -i entregas/$ID/${ID}_subtitulos.mp4 -af loudnorm=print_format=summary -f null - > ${L}_volumen.log 2>&1 & D=$!
$V ~/.claude/skills/shorts-animados-3d/herramientas/medir_30fps.py entregas/$ID/$ID.mp4 out/$ID/medida > ${L}_medida.log 2>&1 & E=$!
$V herramientas/hoja_subtitulos.py out/$ID/subs.ass entregas/$ID/${ID}_subtitulos.mp4 out/$ID/hoja_subs.jpg > ${L}_hoja.log 2>&1 & G=$!
espera $A $B $D $E $G
echo "== archivos"; ls -la entregas/$ID/
echo "== formato"; for f in "" _subtitulos _movil; do ffprobe -v error -show_entries stream=codec_type,width,height,r_frame_rate,nb_frames -show_entries format=duration -of compact entregas/$ID/${ID}$f.mp4; done
echo "== repetidos"; cat ${L}_difs.log
echo "== volumen"; grep -E "Input Integrated|Input True Peak" ${L}_volumen.log
echo "== medida"; tail -12 ${L}_medida.log
echo "== subtítulos"; cat ${L}_hoja.log
