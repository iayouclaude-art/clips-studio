#!/bin/bash
# hace la hoja de cada trozo en cuanto está terminado: vigila.sh <Comp> <carpeta de trozos> <carpeta de hojas> <cuántos trozos>
C=$1; T=$2; O=$3; N=$4; mkdir -p "$O"; R=$(cd "$(dirname "$0")" && pwd)
while true; do
  for f in "$T"/${C}_?????.mp4; do
    [ -s "$f" ] || continue
    b=$(basename "$f" .mp4); a=$((10#${b#${C}_}))
    [ -s "$O/h$a.jpg" ] || nice -n 5 /opt/voz/venv/bin/python $R/trozo.py "$f" "$O/h$a.jpg" 480 10 3 $a >/dev/null 2>&1
  done
  [ "$(ls "$O"/h*.jpg 2>/dev/null | wc -l)" -ge "$N" ] && exit 0
  sleep 4
done
