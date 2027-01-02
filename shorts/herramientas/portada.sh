#!/usr/bin/env bash
# Portada de un corto: saca la foto de la toma descrita en src/videos/<id>/portada.json y le pone el texto.
# Uso: bash herramientas/portada.sh <id> <Composición>   ->  entregas/<id>/portada.jpg (1080x1920, menos de 2 MB)
# portada.json: { texto, y, tam, f (cuadro de la foto, 15; otro si justo parpadea), toma: { lugar, variante, hora, camara: {pos, look, fov, giro}, dof, actores } }
# Si ya existe el informe de color del vídeo (out/<Comp>_mudo_color_color.json) la portada sale con su misma luz.
set -e
cd "$(dirname "$0")/.."
ID=$1; C=$2; V=/opt/voz/venv/bin/python
mkdir -p "out/$ID" "entregas/$ID"
python3 - "$ID" <<'P'
import json, sys
i = sys.argv[1]
p = json.load(open(f'src/videos/{i}/proyecto.json'))
q = json.load(open(f'src/videos/{i}/portada.json'))['toma']
c = q.pop('camara')
t = dict(id='portada', a=0, b=90, clima='despejado', golpes=[], entrada='corte', efectos=[], texto='', beat='giro', zooms=[], lineas=[])
t.update(q)
t['camara'] = [dict(c, f=0), dict(c, f=90)]
p['tomas'] = [t]
json.dump(p, open(f'out/{i}/portada_proyecto.json', 'w'), ensure_ascii=False)
P
export TEMP=${TEMP:-/tmp} TMP=${TMP:-/tmp}
F=$(python3 -c "import json; print(json.load(open('src/videos/$ID/portada.json')).get('f', 15))")
node herramientas/fotos.mjs "$C" "out/$ID/portada_" "$F" 1 "out/$ID/portada_proyecto.json" 2>&1 | grep -E "^foto|TypeError|Error" || true
[ -s "out/$ID/portada_$F.jpg" ] || { echo "no salió la foto de la portada"; exit 1; }
COLOR=(); [ -s "out/${C}_mudo_color_color.json" ] && COLOR=(--color "out/${C}_mudo_color_color.json")
L() { python3 -c "import json,sys; print(json.load(open('src/videos/$ID/portada.json')).get('$1','$2'))"; }
$V herramientas/portada.py "out/$ID/portada_$F.jpg" "entregas/$ID/portada.jpg" "$(L texto '')" --y "$(L y 1345)" --tam "$(L tam 150)" "${COLOR[@]}"
