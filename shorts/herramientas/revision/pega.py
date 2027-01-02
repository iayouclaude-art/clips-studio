# pega.py salida alto columnas fotos… : hoja con las fotos a la misma altura
import sys
from PIL import Image
sal,H,C=sys.argv[1],int(sys.argv[2]),int(sys.argv[3])
ims=[Image.open(f).convert('RGB') for f in sys.argv[4:]]
ims=[i.resize((max(1,int(i.width*H/i.height)),H),Image.LANCZOS) for i in ims]
filas=[ims[k:k+C] for k in range(0,len(ims),C)]
W=max(sum(i.width for i in f)+6*(len(f)-1) for f in filas)
o=Image.new('RGB',(W,(H+6)*len(filas)),(60,60,60))
for j,f in enumerate(filas):
    x=0
    for i in f:
        o.paste(i,(x,j*(H+6)));x+=i.width+6
o.save(sal,quality=90);print(o.size)
