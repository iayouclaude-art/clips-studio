#!/bin/bash
# comprueba.sh <id> <total>: lo que solo se ve en movimiento (parpadeos, destellos, manchas blancas de un cuadro) y que los tres archivos se
# abran sin errores; en 4 partes a la vez, sobre el vídeo final sin subtítulos. Unos 2-3 min: mejor de fondo. Deja todo en out/<id>/mov/
cd "$(dirname "$0")/../.."; ID=$1; T=$2; V=/opt/voz/venv/bin/python; D=out/$ID/mov; mkdir -p $D
VID=entregas/$ID/$ID.mp4; P=src/videos/$ID/proyecto.json; q=$(( (T + 3) / 4 ))
partes() { for k in 0 1 2 3; do a=$((k * q)); b=$(( (k + 1) * q )); [ $b -gt $T ] && b=$T; "$1" $k $a $b & done; wait; }
f1() { $V herramientas/parpadeo.py $VID src/videos/$ID $D/parp$1.json $2 $3 > $D/parp$1.log 2>&1; }
f2() { $V herramientas/revision/destellos.py $VID $P $D/dest$1.txt $2 $3 > $D/dest$1.log 2>&1; }
f3() { $V herramientas/revision/mar_blanco.py $VID $P $D/mar$1.txt $2 $3 1 > $D/mar$1.log 2>&1; }
partes f1; echo "parpadeo $(date -u +%T)"; partes f2; echo "destellos $(date -u +%T)"; partes f3; echo "mar $(date -u +%T)"
for f in "" _subtitulos _movil; do ffmpeg -nostdin -v error -i entregas/$ID/$ID$f.mp4 -f null - 2> $D/dec$f.log; echo "decodifica$f: $(wc -l < $D/dec$f.log) errores"; done
echo "fin comprueba $(date -u +%T)"
