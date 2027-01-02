#!/usr/bin/env bash
# Render en varios procesos a la vez (reanudable). Con --concurrency=4 un solo Chrome dibuja todas las pestañas en un
# único proceso gráfico (swangle) que solo llena 1 núcleo de 4: medido el 21-12-2026, 1 de 4 núcleos ocupado. Aquí el
# proyecto se empaqueta una vez y cada trozo lleva su propio Chrome.
# Uso: [ESCALA=0.5] bash herramientas/render_paralelo.sh <Composición> <total_cuadros> [trozo=80] [procesos=4]
# (ESCALA=0.5: borrador rápido para ver el movimiento antes del render bueno)
set -u
cd "$(dirname "$0")/.."
C=$1; T=$2; N=${3:-80}; P=${4:-4}
export B=${REMOTION_CHROME:-/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell}
export C
mkdir -p out/trozos/v
export ESC=
# dos ajustes: escala = tamaño interno del motor (lo que ahorra tiempo); --scale = tamaño del MP4
if [ -n "${ESCALA:-}" ]; then echo "{\"escala\":$ESCALA}" > out/trozos/escala.json; ESC="--scale=$ESCALA --props=out/trozos/escala.json"; fi
[ -d out/paquete ] || npx remotion bundle src/index.ts --out-dir=out/paquete --log=error || { echo "falló el empaquetado"; exit 1; }
uno() {
  a=$1; b=$2; f=out/trozos/${C}_$(printf %05d $a).mp4
  [ -s "$f" ] && { echo "ya está $f"; return 0; }
  for intento in 1 2; do
    npx remotion render out/paquete "$C" "$f.tmp.mp4" --frames=$a-$b --codec h264 --crf 16 --browser-executable="$B" \
      --gl=swangle --concurrency=1 --timeout=300000 --log=error $ESC </dev/null && { mv "$f.tmp.mp4" "$f"; echo "hecho $a-$b $(date +%T)"; return 0; }
  done
  echo "falló $a-$b"; return 1
}
export -f uno
: > out/trozos/lista.txt; : > out/trozos/v/lista.txt
for ((a=0; a<T; a+=N)); do
  b=$((a+N-1)); [ $b -ge $T ] && b=$((T-1))
  echo "$a $b"
done > out/trozos/pares.txt
xargs -P "$P" -L 1 bash -c 'uno $0 $1' < out/trozos/pares.txt || { echo "falló algún trozo: vuelve a correrlo y sigue donde iba"; exit 1; }
# Remotion mete una pista muda un poco más larga que el vídeo: se juntan solo los vídeos (si no, un cuadro repetido por unión)
while read -r a b; do
  q=${C}_$(printf %05d $a).mp4
  ffmpeg -nostdin -y -loglevel error -i "out/trozos/$q" -map 0:v:0 -c copy "out/trozos/v/$q" || { echo "falló quitar audio $q"; exit 1; }
  echo "file '$q'" >> out/trozos/v/lista.txt
done < out/trozos/pares.txt
ffmpeg -y -loglevel error -f concat -safe 0 -i out/trozos/v/lista.txt -c copy out/${C}_mudo.mp4 && echo "listo out/${C}_mudo.mp4 $(date +%T)"
