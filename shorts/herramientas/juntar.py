#!/usr/bin/env python3
"""Junta trozos de render en un solo vídeo mudo, cuadro a cuadro.

Uso: python3 herramientas/juntar.py <salida.mp4> <total de cuadros> <carpeta> [<carpeta corregida> …]
Cada carpeta tiene ficheros <Comp>_<primer cuadro>.mp4 (los de remotion render --frames=a-b). Si un cuadro está en varias
carpetas gana la ÚLTIMA: para arreglar un detalle basta con dibujar otra vez solo esos cuadros en una carpeta nueva.
Se guarda casi sin pérdida (crf 6) y con el mismo formato de color que los trozos. Tarda ~1 min en 43 s de vídeo.
"""
import glob, os, re, subprocess, sys

sal, total, carpetas = sys.argv[1], int(sys.argv[2]), sys.argv[3:]


def sonda(f, *campos):
    r = subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v', *campos, '-of', 'csv=p=0', f], capture_output=True, text=True, check=True)
    return r.stdout.strip().strip(',')


dueno = [None] * total
for c in carpetas:
    for f in sorted(glob.glob(os.path.join(c, '*_[0-9]*.mp4'))):
        m = re.search(r'_(\d+)\.mp4$', f)
        if not m or not os.path.getsize(f):
            continue
        a = int(m.group(1))
        for k in range(int(sonda(f, '-count_packets', '-show_entries', 'stream=nb_read_packets'))):
            if a + k < total:
                dueno[a + k] = (f, k)
faltan = [i for i, d in enumerate(dueno) if d is None]
if faltan:
    sys.exit(f'faltan {len(faltan)} cuadros: del {faltan[0]} al {faltan[-1]}')
tramos = []  # [fichero, desde, hasta (sin incluir)]
for f, k in dueno:
    if tramos and tramos[-1][0] == f and tramos[-1][2] == k:
        tramos[-1][2] = k + 1
    else:
        tramos.append([f, k, k + 1])
ent, fil = [], []
for i, (f, x, y) in enumerate(tramos):
    ent += ['-i', f]
    fil.append(f'[{i}:v:0]trim=start_frame={x}:end_frame={y},setpts=PTS-STARTPTS[v{i}]')
    print(f'{os.path.relpath(f, os.path.commonpath([os.path.abspath(c) for c in carpetas]))}  {x}-{y - 1}')
fil.append(''.join(f'[v{i}]' for i in range(len(tramos))) + f'concat=n={len(tramos)}:v=1:a=0,setpts=N/30/TB[v]')
pix, rango, espacio = (sonda(tramos[0][0], '-show_entries', f'stream={c}') for c in ('pix_fmt', 'color_range', 'color_space'))
color = [x for k, v in (('-color_range', rango), ('-colorspace', espacio)) if v and v != 'unknown' for x in (k, v)]
subprocess.run(['ffmpeg', '-nostdin', '-y', '-loglevel', 'error', *ent, '-filter_complex', ';'.join(fil), '-map', '[v]', '-r', '30',
                '-c:v', 'libx264', '-preset', 'fast', '-crf', '6', '-pix_fmt', pix, *color, sal], check=True)
n = int(sonda(sal, '-count_packets', '-show_entries', 'stream=nb_read_packets'))
if n != total:
    sys.exit(f'han salido {n} cuadros y no {total}')
print(f'listo: {n} cuadros en {sal}')
