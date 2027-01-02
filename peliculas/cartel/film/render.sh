#!/bin/bash
# render.sh <parte> <carpeta> [procesos] [trozos: "0 3 7"] : película completa a 1080x1920 en trozos de 150 fotogramas
export NODE_PATH=$(npm root -g); cd "$(dirname "$0")/.."; P=$1; O=$2; J=${3:-4}; mkdir -p $O
N=$(python3 -c "import json;print(int(json.load(open('film/data/$P.json'))['dur']*30))"); C=$(( (N+149)/150 )); L=${4:-$(seq 0 $((C-1)))}
one(){ a=$(($1*150)); b=$((a+150)); [ $b -gt $N ] && b=$N; f=$(printf "$O/t%03d.mp4" $1); rm -f $f.done; for i in 1 2; do nice -n 8 node render.cjs video main 1080 1920 $f $a $b "part=$P" 2>&1 | grep -v 404; [ -f $f.done ] && break; done; }
export -f one; export P O N; echo $L | tr ' ' '\n' | xargs -P $J -I{} bash -c 'one {}'; echo trozos listos $(ls $O/*.done | wc -l) de $C
