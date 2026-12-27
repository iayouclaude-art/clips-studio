#!/usr/bin/env bash
# Copia congelada del proyecto para renderizar mientras se sigue tocando el código: src y herramientas copiados, public/ con enlaces
# duros (no ocupa) y el paquete de Remotion hecho con public/ vacío y enlazado después. Así cada copia ocupa unos 40 MB y no 760.
# Uso, desde shorts/: bash herramientas/congelar.sh /home/user/render_<id>N
set -eu
cd "$(dirname "$0")/.."
D=$1; O=$PWD
[ -e "$D/src" ] && { echo "ya existe $D"; exit 1; }
mkdir -p "$D/out/vacio"
cp -r src herramientas package.json tsconfig.json "$D/"
cp -rLl public "$D/"
ln -s "$O/node_modules" "$D/node_modules"
cd "$D"
npx remotion bundle src/index.ts --public-dir=out/vacio --out-dir=out/paquete --log=error
rm -rf out/paquete/public
cp -rl public out/paquete/public
echo "listo $D ($(du -sh --exclude=public out | cut -f1) sin public)"
