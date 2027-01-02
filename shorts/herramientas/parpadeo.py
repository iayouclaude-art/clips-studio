"""parpadeo.py <video.mp4> <src/videos/id> <salida.json> [desde] [hasta]
Busca fallos que solo se ven en movimiento: cosas que aparecen, desaparecen o parpadean de un cuadro a otro.
Compensa el movimiento de cámara con flujo óptico: lo que no encaja ni con el cuadro anterior ni con el siguiente es sospechoso.
Escribe el peor cuadro de cada toma con su sitio (x, y); esos se miran a tamaño real junto a sus vecinos (`herramientas/mitades.sh`).
Para 1290 cuadros, lanzarlo en 4 partes a la vez (desde-hasta): menos de un minuto."""
import sys, json, subprocess
import numpy as np, cv2
ent, proy, sal = sys.argv[1:4]
P = json.load(open(proy.rstrip('/') + '/proyecto.json'))
a = int(sys.argv[4]) if len(sys.argv) > 4 else 0
b = int(sys.argv[5]) if len(sys.argv) > 5 else P['total']
W, H = 432, 768
cortes = {k['a'] for k in P['tomas']} | {P['total']}
r = subprocess.run(['ffmpeg','-nostdin','-loglevel','error','-ss',f'{max(a-1,0)/30-0.001 if a>1 else 0:.4f}','-i',ent,'-frames:v',str(b-max(a-1,0)+1),'-vf',f'scale={W}:{H}:flags=area','-f','rawvideo','-pix_fmt','bgr24','-'],capture_output=True).stdout
v = np.frombuffer(r,np.uint8).reshape(-1,H,W,3)
ini = max(a-1,0)
dis = cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM)
g = [cv2.cvtColor(x,cv2.COLOR_BGR2GRAY) for x in v]
yy, xx = np.mgrid[0:H,0:W].astype(np.float32)
def resid(i,j):
    f = dis.calc(g[i],g[j],None)
    w = cv2.remap(v[j],xx+f[...,0],yy+f[...,1],cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
    d = np.abs(v[i].astype(np.int16)-w.astype(np.int16)).max(-1).astype(np.float32)
    return cv2.GaussianBlur(d,(0,0),2.5)
out=[]
for k in range(1,len(v)-1):
    f = ini+k
    if f<a or f>=b or f in cortes or f+1 in cortes: continue
    m = np.minimum(resid(k,k-1),resid(k,k+1))   # no encaja ni antes ni después
    m[:, :6]=0; m[:, -6:]=0; m[:6]=0; m[-6:]=0
    y,x = np.unravel_index(m.argmax(),m.shape)
    out.append(dict(f=f,pico=round(float(m.max()),1),area=int((m>40).sum()),x=int(x*1080/W),y=int(y*1920/H)))
json.dump(out,open(sal,'w'))
toma = lambda f: next((k['id'] for k in P['tomas'] if k['a'] <= f < k['b']), '-')
peor = {}
for o in out:
    if o['area'] > peor.get(toma(o['f']), dict(area=0))['area']: peor[toma(o['f'])] = o
for t, o in peor.items(): print(f"{t:4s} cuadro {o['f']:5d}  área {o['area']:6d}  pico {o['pico']:5.1f}  en ({o['x']}, {o['y']})")
