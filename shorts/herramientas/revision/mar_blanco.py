"""Busca el mar (o el agua) que se vuelve pálido de un cuadro a otro: donde había azul y, sin que la cámara lo explique, sale blanco.
Uso: mar_blanco.py <video.mp4> <src/videos/id/proyecto.json> <salida.txt> <desde> <hasta> 1   (en 4 partes a la vez: ~20 s)
Cada línea: píxeles, mancha mayor, toma, cuadro, x, y. Las gaviotas, las nubes y el humo también salen: mirar solo lo que cae en el agua."""
import sys, json, subprocess, numpy as np, cv2
vid, proy, sal, a, b, N = sys.argv[1], sys.argv[2], sys.argv[3], int(sys.argv[4]), int(sys.argv[5]), int(sys.argv[6])
W, H = 360, 640
P = json.load(open(proy)); T = [(t['id'], t['a'], t['b']) for t in P['tomas']]
a0 = max(a-1, 0)
r = subprocess.run(['ffmpeg','-nostdin','-loglevel','error','-ss',f'{max(a0/30-0.001,0):.4f}','-i',vid,'-frames:v',str(b-a0+N),'-vf',f'scale={W}:{H}:flags=area','-f','rawvideo','-pix_fmt','bgr24','-'],capture_output=True).stdout
v = np.frombuffer(r,np.uint8).reshape(-1,H,W,3)
g = [cv2.cvtColor(x,cv2.COLOR_BGR2GRAY) for x in v]
dis = cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM)
yy,xx = np.mgrid[0:H,0:W].astype(np.float32)
out = []
for id,ta,tb in T:
    for i in range(max(ta,a), min(tb,b)):
        k = i-a0
        # el cuadro de al lado que sirve de referencia: el anterior de la toma, o el siguiente si es el primero
        for ref in ((k-1, k+N), (k+N, k-1)):
            q = ref[0]
            if q < 0 or q >= len(v) or not (ta <= q+a0 < tb): continue
            f = dis.calc(g[k], g[q], None)
            w = cv2.remap(v[q], xx+f[...,0], yy+f[...,1], cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE).astype(int)
            c = v[k].astype(int)
            azul = (w[...,0] > 120) & (w[...,0]-w[...,2] > 60)            # alli habia azul
            palido = (c[...,2] > 170) & (c[...,0]-c[...,2] < 45) & (c[...,2]-w[...,2] > 70)  # y ahora es palido
            m = (azul & palido).astype(np.uint8)
            m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((3,3),np.uint8))
            n,_,st,ce = cv2.connectedComponentsWithStats(m)
            if n > 1:
                j = 1+int(st[1:,4].argmax())
                if st[j,4] >= 25: out.append((int(m.sum()), int(st[j,4]), id, i, int(ce[j][0]*3), int(ce[j][1]*3)))
            break
open(sal,'w').write('\n'.join(' '.join(map(str,o)) for o in out)+'\n')
