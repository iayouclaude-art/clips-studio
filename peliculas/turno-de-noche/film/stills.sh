#!/bin/bash
# genera las fotos y las imágenes de las cámaras que aparecen dentro de la película: stills.sh [fotos|camaras]
cd "$(dirname "$0")/.."; export NODE_PATH=$(npm root -g); I=film/data/img; mkdir -p $I
r(){ timeout 90 node render.cjs still "$@" 2>&1 | grep -v 404; }
if [ "$1" != camaras ]; then
 r stills 1000 840 $I/photo.jpg 1 k=photo & r stills 1080 800 $I/mugD.jpg 1 k=mugD & r stills 1080 850 $I/mugM.jpg 1 k=mugM & wait
 r stills 800 1200 $I/refl.jpg 1 k=refl & r stills 640 800 $I/theo.jpg 1 k=theo & r main 1080 860 $I/clue.jpg 18.05 "part=p1&noui=1" & wait
fi
if [ "$1" != fotos ]; then T=$(python3 -c "print(','.join(f'{52.6+i/6:.3f}' for i in range(20)))"); for c in c1 c2 c3; do mkdir -p $I/p1_$c; r main 480 360 $I/p1_$c $T "part=p1&feed=$c" & done; wait; mkdir -p $I/p1_c4; r main 480 360 $I/p1_c4 20,20 "part=p1&feed=c4"; fi
