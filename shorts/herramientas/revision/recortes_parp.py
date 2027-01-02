# recortes_parp.py <video> <sal.jpg> <logs de parpadeo…>: cada sospechoso a tamaño real (420 px) con su cuadro de antes y de después
import re, sys, cv2, numpy as np
vid, sal, logs = sys.argv[1], sys.argv[2], sys.argv[3:]
L = []
for l in logs:
    for m in re.finditer(r'(\S+)\s+cuadro\s+(\d+)\s+área\s+(\d+)\s+pico\s+([\d.]+)\s+en \((\d+), (\d+)\)', open(l).read()): L.append((m[1], int(m[2]), int(m[5]), int(m[6])))
nec = {f + d for _, f, _, _ in L for d in (-1, 0, 1)}
c = cv2.VideoCapture(vid); F = {}; i = 0; n = max(nec)
while i <= n:
    if not c.grab(): break
    if i in nec: F[i] = c.retrieve()[1]
    i += 1
R, T = 210, 236
filas, fila = [], []
for id_, f, x, y in L:
    x0, y0 = min(max(x - R, 0), 1080 - 2 * R), min(max(y - R, 0), 1920 - 2 * R)
    tri = []
    for d in (-1, 0, 1):
        im = F.get(f + d); im = np.zeros((2 * R, 2 * R, 3), np.uint8) if im is None else im[y0:y0 + 2 * R, x0:x0 + 2 * R]
        im = cv2.resize(im, (T, T), interpolation=cv2.INTER_AREA)
        if d == 0: cv2.circle(im, (int((x - x0) * T / 2 / R), int((y - y0) * T / 2 / R)), 26, (0, 255, 255), 1)
        cv2.putText(im, f'{id_} {f + d}', (4, 13), 0, .42, (0, 0, 0), 3); cv2.putText(im, f'{id_} {f + d}', (4, 13), 0, .42, (0, 255, 255), 1); tri.append(im)
    fila.append(np.hstack(tri + [np.zeros((T, 6, 3), np.uint8)]))
    if len(fila) == 4: filas.append(np.hstack(fila)); fila = []
if fila: filas.append(np.hstack(fila + [np.zeros_like(fila[0])] * (4 - len(fila))))
H = np.vstack(filas); cv2.imwrite(sal, H); print(H.shape)
