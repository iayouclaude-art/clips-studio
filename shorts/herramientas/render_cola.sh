#!/usr/bin/env bash
# Dibujar unos tramos sin pasar de N renders a la vez en toda la máquina: sirve para ir metiendo arreglos (en una copia congelada nueva)
# mientras acaban los últimos trozos de otro render, sin esperar ni ir más lento por amontonarlos.
# Uso, dentro de la copia congelada: bash herramientas/render_cola.sh <Composición> <carpeta de salida> <N en total> a-b [a-b …]   (b incluido)
# Después: python3 herramientas/juntar.py <mudo.mp4> <total> <trozos buenos> <carpeta de salida>
set -u
cd "$(dirname "$0")/.."
export C=$1 D=$2; N=$3; shift 3
export B=${REMOTION_CHROME:-/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell}
mkdir -p "$D"
[ -d out/paquete ] || npx remotion bundle src/index.ts --out-dir=out/paquete --log=error || { echo "falló el empaquetado"; exit 1; }
uno() {
  a=${1%-*}; b=${1#*-}; f=$D/${C}_$(printf %05d "$a").mp4
  [ -s "$f" ] && { echo "ya está $f"; return 0; }
  for intento in 1 2; do
    npx remotion render out/paquete "$C" "$f.tmp.mp4" --frames="$a-$b" --codec h264 --crf 16 --browser-executable="$B" \
      --gl=swangle --concurrency=1 --timeout=300000 --log=error </dev/null && { mv "$f.tmp.mp4" "$f"; echo "hecho $a-$b $(date +%T)"; return 0; }
  done
  echo "falló $a-$b"; return 1
}
export -f uno
# los renders vivos se cuentan por su `bash -c uno`: uno por tramo, sea de esta copia o de otra
vivos() { pgrep -fc '^bash -c uno'; }
for r in "$@"; do
  while [ "$(vivos)" -ge "$N" ]; do sleep 3; done
  bash -c 'uno $0' "$r" &
  sleep 2
done
wait
echo "listo $D"
