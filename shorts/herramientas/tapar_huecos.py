# Tapa los huecos que deja la caja de cálculo en una escultura (.glb) cuando una hoja o un bulto la toca: busca los lazos de borde
# abiertos y los cierra con un abanico abombado, con el color medio de su borde.
#   /opt/voz/venv/bin/python -I herramientas/tapar_huecos.py public/esculturas/arbolnav.glb [--menos-y -0.05]
# (`--menos-y`: no toca los lazos por debajo de esa altura: el corte del suelo se queda abierto)
import json
import struct
import sys

import numpy as np

T = {5120: np.int8, 5121: np.uint8, 5122: np.int16, 5123: np.uint16, 5125: np.uint32, 5126: np.float32}
K = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}
f = sys.argv[1]
suelo = float(sys.argv[sys.argv.index('--menos-y') + 1]) if '--menos-y' in sys.argv else -0.05
d = open(f, 'rb').read()
n = struct.unpack('<I', d[12:16])[0]
j = json.loads(d[20:20 + n])
b = d[28 + n:]
pr = j['meshes'][0]['primitives'][0]


def lee(i):
    a = j['accessors'][i]
    v = j['bufferViews'][a['bufferView']]
    t, k = T[a['componentType']], K[a['type']]
    w = k * np.dtype(t).itemsize
    st = v.get('byteStride', w)
    off = v.get('byteOffset', 0) + a.get('byteOffset', 0)
    q = np.frombuffer(b, np.uint8, st * (a['count'] - 1) + w, off)
    q = np.concatenate([q, np.zeros(st - w, np.uint8)]).reshape(a['count'], st)[:, :w]
    return np.frombuffer(q.tobytes(), t).reshape(-1, k)


A = {k: lee(i) for k, i in pr['attributes'].items()}
I = lee(pr['indices']).reshape(-1, 3).astype(np.int64)
P = A['POSITION'].astype(float)
_, inv = np.unique(np.round(P, 4), axis=0, return_inverse=True)
inv = inv.reshape(-1)
F = inv[I]
dirs = {}
for t, o in zip(F, I):
    for q in range(3):
        dirs[(t[q], t[(q + 1) % 3])] = (o[q], o[(q + 1) % 3])
borde = {a: (c, o) for (a, c), o in dirs.items() if (c, a) not in dirs}
nuevos = {k: [] for k in A}
caras = []
base = len(P)
vistos = set()
tapados = 0
for s in list(borde):
    if s in vistos:
        continue
    lazo, q = [], s
    while q in borde and q not in vistos:
        vistos.add(q)
        c, (oa, ob) = borde[q]
        lazo.append((oa, ob))
        q = c
    pts = np.array([P[a] for a, _ in lazo])
    if len(lazo) < 3 or pts[:, 1].max() < suelo:
        continue
    ctr = pts.mean(0)
    no = A['NORMAL'][[a for a, _ in lazo]].astype(float)
    no = no.mean(0)
    # hacia fuera: la cara de la caja que lo cortó
    ej = int(np.argmin(pts.max(0) - pts.min(0)))
    fuera = np.zeros(3)
    fuera[ej] = np.sign(ctr[ej]) or 1
    if ej == 1:
        fuera[1] = 1 if ctr[1] > 1 else -1
    r = np.linalg.norm(pts - ctr, axis=1).mean()
    for k in A:
        v = A[k][[a for a, _ in lazo]].astype(float).mean(0)
        if k == 'POSITION':
            v = ctr + fuera * 0.22 * r
        elif k == 'NORMAL':
            v = fuera * 127
        nuevos[k].append(v)
    c = base + len(nuevos['POSITION']) - 1
    for a, o in lazo:  # el borde va al revés que en su cara
        caras.append((o, a, c))
    tapados += 1
print(f, 'lazos tapados:', tapados, '· caras nuevas:', len(caras))
if tapados:
    out = b''
    j['bufferViews'] = []
    acc = []

    def mete(x, tipo, comp, norma, destino):
        global out
        out += b'\0' * (-len(out) % 4)
        k = x.shape[1]
        w = k * x.dtype.itemsize
        st = w + (-w % 4)
        if st != w and destino == 34962:
            x2 = np.zeros((len(x), st), np.uint8)
            x2[:, :w] = np.frombuffer(x.tobytes(), np.uint8).reshape(len(x), w)
            raw = x2.tobytes()
        else:
            raw = x.tobytes()
        v = {'buffer': 0, 'byteOffset': len(out), 'byteLength': len(raw), 'target': destino}
        if st != w and destino == 34962:
            v['byteStride'] = st
        j['bufferViews'].append(v)
        out += raw
        a = {'bufferView': len(j['bufferViews']) - 1, 'componentType': comp, 'count': len(x), 'type': tipo}
        if norma:
            a['normalized'] = True
        if comp == 5126:
            a['min'], a['max'] = x.min(0).tolist(), x.max(0).tolist()
        acc.append(a)
        return len(acc) - 1

    at = {}
    for k, i in pr['attributes'].items():
        a = j['accessors'][i]
        t = T[a['componentType']]
        x = np.concatenate([A[k], np.array(nuevos[k]).round().astype(t) if t != np.float32 else np.array(nuevos[k], np.float32)]).astype(t)
        at[k] = mete(x, a['type'], a['componentType'], a.get('normalized'), 34962)
    J = np.concatenate([I, np.array(caras, np.int64)])
    ti = np.uint32 if J.max() > 65535 else np.uint16
    ii = mete(J.reshape(-1, 1).astype(ti), 'SCALAR', 5125 if ti == np.uint32 else 5123, None, 34963)
    pr['attributes'], pr['indices'], j['accessors'] = at, ii, acc
    out += b'\0' * (-len(out) % 4)
    j['buffers'] = [{'byteLength': len(out)}]
    js = json.dumps(j, separators=(',', ':')).encode()
    js += b' ' * (-len(js) % 4)
    open(f, 'wb').write(struct.pack('<4sII', b'glTF', 2, 28 + len(js) + len(out)) + struct.pack('<I4s', len(js), b'JSON') + js + struct.pack('<I4s', len(out), b'BIN\0') + out)
