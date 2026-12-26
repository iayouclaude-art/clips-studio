#!/usr/bin/env bash
# hojat.sh <carpeta de trozos> <desde> <hasta sin incluir> <paso> <columnas> <ancho> <salida.jpg>  (hoja de cuadros directamente de los trozos ya dibujados)
set -e
D=$1; A=$2; B=$3; P=$4; C=$5; W=$6; O=$7; L=$(mktemp -d /home/user/tmp/hoja.XXXX); k=0
for f in $(ls $D/*_[0-9]*.mp4 | grep -v tmp); do
  a=$((10#$(basename $f .mp4 | sed 's/.*_//'))); n=$(ffprobe -v error -select_streams v -show_entries stream=nb_frames -of csv=p=0 $f | tr -d ,); b=$((a+n))
  [ $b -le $A ] && continue; [ $a -ge $B ] && continue
  ffmpeg -nostdin -y -loglevel error -i $f -vf "select='gte(n+$a,$A)*lt(n+$a,$B)*not(mod(n+$a-$A,$P))',drawtext=fontfile=/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf:text='%{eif\:t*30+$a\:d}':x=12:y=12:fontsize=54:fontcolor=yellow:box=1:boxcolor=black,scale=$W:-1" -fps_mode vfr -q:v 3 $L/$(printf %05d $a)_%03d.jpg
done
N=$(ls $L | wc -l); ffmpeg -nostdin -y -loglevel error -pattern_type glob -i "$L/*.jpg" -vf "tile=${C}x$(( (N+C-1)/C ))" -frames:v 1 -q:v 3 $O; echo "$O $N cuadros"
