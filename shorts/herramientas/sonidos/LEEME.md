# De dónde salen los efectos grabados (todos CC0, gratis y sin nombrar a nadie)

`audio/efectos/` ya trae 75 listos: mirar primero `audio/efectos/indice.json`. Solo si falta uno:

1. **Biblioteca** (1,2 GB, unos 3 minutos; no se guarda en el repositorio). 19 873 sonidos de Freesound con licencia CC0:
   ```bash
   mkdir -p /home/user/sonidos_cc0/{bruto,candidatos,elegidos} && cd /home/user/sonidos_cc0/bruto && H=https://huggingface.co/datasets
   for i in 0 1 2; do curl -sSfLO $H/Atotti/fsd50k-cc0-Qwen3-Omni-captioned/resolve/main/data/train-0000$i-of-00003.parquet & done; wait
   for x in dev eval; do curl -sSfL -o ${x}_info.json $H/Fhrozen/FSD50k/resolve/main/metadata/${x}_clips_info_FSD50K.json; done
   python3 -m venv ../venv && ../venv/bin/pip install -q pyarrow soundfile scipy numpy
   ../venv/bin/python -I <proyecto>/herramientas/sonidos/indice.py     # hace indice.tsv y vuelve a comprobar que cada uno es CC0
   ```
2. **Buscar**: `busca.py 'crickets|night' 4 30` (palabras del título o etiquetas, segundos mínimos y máximos). O por necesidad:
   añadir una línea en `candidatos.py` y en `elige.py`, y los «oídos» dicen cuál se parece más y desde qué segundo.
3. **Sacar** a WAV: `saca.py 428679,134898` (escribe además cómo sube y baja, para elegir el trozo sin poder oírlo).
4. **Guardar** en el proyecto: una línea en `pack.py`, ejecutarlo y después `cantante.py`.
5. Comprobar que suena a lo que es: `herramientas/oidos/parece.py efectos …`, primero suelto y luego dentro de la mezcla.

Lo aprendido con Mozart: recortar los agudos de un tren lo convierte en un bote de spray; poner un ambiente al revés para alargarlo
hace que los grillos parezcan un fallo; el golpe y el tictac no caben a la vez (el tictac empieza cuando el golpe se apaga).
