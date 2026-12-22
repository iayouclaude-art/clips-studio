#!/usr/bin/env bash
# mitades.sh <carpeta de trozos> <salida> <cuadro> [<cuadro>…]: cada cuadro a tamaño real, partido en mitad de arriba y de abajo una al lado de otra
D=$1; O=$2; shift 2
for q in "$@"; do
  f=""; for x in $(ls $D/*_[0-9]*.mp4 | grep -v tmp); do a=$((10#$(basename $x .mp4 | sed 's/.*_//'))); [ $a -le $q ] && { f=$x; b=$a; }; done
  ffmpeg -nostdin -y -loglevel error -i $f -vf "select='eq(n,$((q-b)))',split[a][b];[a]crop=1080:960:0:0[a1];[b]crop=1080:960:0:960[b1];[a1][b1]hstack" -frames:v 1 -q:v 2 $O$q.jpg
done
