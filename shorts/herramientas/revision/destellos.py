"""destellos.py <video> <proyecto.json> <sal.txt> <desde> <hasta>: cosas que cambian UN solo cuadro.
El anterior y el siguiente se parecen entre si (con el movimiento descontado) y el de en medio no."""
import sys, json, subprocess, numpy as np, cv2
vid, proy, sal, a, b = sys.argv[1], sys.argv[2], sys.argv[3], int(sys.argv[4]), int(sys.argv[5])
N = int(sys.argv[6]) if len(sys.argv) > 6 else 1  # cuadros que dura el fallo
W, H = 360, 640
P = json.load(open(proy)); T = [(t['id'], t['a'], t['b']) for t in P['tomas']]
a0 = max(a-1, 0)
r = subprocess.run(['ffmpeg','-nostdin','-loglevel','error','-ss',f'{max(a0/30-0.001,0):.4f}','-i',vid,'-frames:v',str(b-a0+1),'-vf',f'scale={W}:{H}:flags=area','-f','rawvideo','-pix_fmt','bgr24','-'],capture_output=True).stdout
v = np.frombuffer(r,np.uint8).reshape(-1,H,W,3)
g = [cv2.cvtColor(x,cv2.COLOR_BGR2GRAY) for x in v]
dis = cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM)
yy,xx = np.mgrid[0:H,0:W].astype(np.float32)
out = []
for id,ta,tb in T:
    for i in range(max(ta+1,a), min(tb-N,b)):
        k = i-a0
        if k-1 < 0 or k+N >= len(v): continue
        # flujo del siguiente al anterior; el de en medio se busca a la mitad del camino
        f = dis.calc(g[k+N], g[k-1], None)
        ant = cv2.remap(v[k-1], xx+f[...,0], yy+f[...,1], cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
        med = cv2.remap(v[k], xx+f[...,0]*N/(N+1), yy+f[...,1]*N/(N+1), cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
        dn = np.abs(v[k+N].astype(int)-ant.astype(int)).max(2)
        dm = np.minimum(np.abs(v[k+N].astype(int)-med.astype(int)).max(2), np.abs(ant.astype(int)-med.astype(int)).max(2))
        m = ((dn < 18) & (dm > 55)).astype(np.uint8)
        m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((3,3),np.uint8))
        n,_,st,ce = cv2.connectedComponentsWithStats(m)
        if n > 1:
            j = 1+int(st[1:,4].argmax())
            out.append((int(st[j,4]), id, i, int(ce[j][0]*3), int(ce[j][1]*3), int(m.sum())))
open(sal,'w').write('\n'.join(' '.join(map(str,o)) for o in out))
