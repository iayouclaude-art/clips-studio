"""final.py <video> <salida.jpg> <alto> <cols> <paso> <desde> <hasta>: tira del vídeo final (1 de cada <paso> cuadros), con el número de cuadro"""
import sys, subprocess, numpy as np
from PIL import Image, ImageDraw
v, sal, h, c, p, a, b = sys.argv[1], sys.argv[2], *map(int, sys.argv[3:8])
w = round(h*9/16/2)*2
r = subprocess.run(['ffmpeg','-nostdin','-loglevel','error','-ss',f'{max(a/30-0.001,0):.4f}','-i',v,'-frames:v',str(b-a),'-vf',f'scale=in_color_matrix=bt709:in_range=tv,format=rgb24,scale={w}:{h}:flags=area','-f','rawvideo','-'],capture_output=True).stdout
x = np.frombuffer(r,np.uint8).reshape(-1,h,w,3)[::p]
f = (len(x)+c-1)//c
H = Image.new('RGB',(c*(w+4),f*(h+4)),(20,20,20))
for i,q in enumerate(x):
    im = Image.fromarray(q); ImageDraw.Draw(im).text((4,2),str(a+i*p),fill=(255,255,0),stroke_width=2,stroke_fill=(0,0,0))
    H.paste(im,((i%c)*(w+4),(i//c)*(h+4)))
H.save(sal,quality=90); print(sal,H.size,len(x))
