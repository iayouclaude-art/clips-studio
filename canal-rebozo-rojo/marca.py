"""Miniatura, avatar y banner. Uso: marca.py carpeta_imagenes carpeta_fuentes carpeta_salida"""
import sys, os, numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont, ImageFilter
I, FN, O = sys.argv[1:4]; F = lambda n, s: ImageFont.truetype(f"{FN}/{n}.ttf", s)
C9, C7, LO = "cinzel-latin-900-normal", "cinzel-latin-700-normal", "lora-latin-600-italic"
def ab(n, w=1920):
    im = Image.open(next(f"{I}/{n}.{e}" for e in ("jpg","png") if os.path.exists(f"{I}/{n}.{e}"))).convert("RGB")
    return im.resize((w, round(im.height*w/im.width)), Image.LANCZOS)
def oro(im, xy, txt, font, st=6, anchor="lm"):
    m = Image.new("L", im.size); ImageDraw.Draw(m).text(xy, txt, font=font, fill=255, anchor=anchor); b = m.getbbox()
    s = Image.new("L", im.size); ImageDraw.Draw(s).text(xy, txt, font=font, fill=255, anchor=anchor, stroke_width=st)
    im.paste((22,8,4), (0,0), s.filter(ImageFilter.GaussianBlur(9))); im.paste((22,8,4), (0,0), s)
    y = np.clip((np.arange(im.height)-b[1])/(b[3]-b[1]), 0, 1); st_ = [0,.45,.55,1]
    g = np.stack([np.interp(y, st_, c) for c in ([255,250,214,255],[244,205,150,226],[190,96,40,130])], 1)
    im.paste(Image.fromarray(np.repeat(g[:,None], im.width, 1).astype(np.uint8)), (0,0), m)
def etiqueta(im, xy, txt, f, fill=(176,24,30)):
    d = ImageDraw.Draw(im); b = d.textbbox(xy, txt, font=f, anchor="lm"); d.rounded_rectangle((b[0]-22, b[1]-14, b[2]+22, b[3]+14), 10, fill=fill)
    d.text(xy, txt, font=f, fill=(255,246,228), anchor="lm")
def viveza(im): a = np.array(im).astype(np.float32); m = a.mean(2, keepdims=True); a = np.clip(m+(a-m)*1.12, 0, 255); return Image.fromarray(np.clip((a/255)**.86*262, 0, 255).astype(np.uint8))
# Miniatura A: ella desafiante / él leyendo el papel
W, H = 1280, 720
def rec(im, cx, cy, w): W0, H0 = im.size; a = w*W0; h = a*9/16; x = min(max(cx*W0-a/2,0),W0-a); y = min(max(cy*H0-h/2,0),H0-h); return im.resize((W,H), Image.LANCZOS, box=(x,y,x+a,y+h))
iz = rec(ab("porton"), .485, .36, .56); de = rec(ab("patron"), .30, .42, .60)
m = Image.new("L", (W, H)); ImageDraw.Draw(m).polygon([(650,0),(W,0),(W,H),(570,H)], fill=255)
A = viveza(Image.composite(de, iz, m)); a = np.array(A).astype(np.float32); a[430:] *= np.linspace(1,.35,H-430)[:,None,None]; A = Image.fromarray(a.astype(np.uint8))
ImageDraw.Draw(A).line((650,0,570,H), fill=(240,196,104), width=9)
oro(A, (W/2, 598), "«¿QUÉ DEUDA?»", F(C9, 132), 8, "mm"); etiqueta(A, (50, 58), "NOVELA COMPLETA", F(C7, 38)); A.save(f"{O}/miniatura-A.jpg", quality=93)
# Miniatura B: la pareja al amanecer
B = viveza(rec(ab("alba", 2048), .5, .4, .78)); a = np.array(B).astype(np.float32); a[430:] *= np.linspace(1,.35,H-430)[:,None,None]; B = Image.fromarray(a.astype(np.uint8))
oro(B, (W/2, 598), "ELLA ERA EL PAGO", F(C9, 112), 8, "mm"); etiqueta(B, (50, 58), "NOVELA COMPLETA", F(C7, 38)); B.save(f"{O}/miniatura-B.jpg", quality=93)
# Avatar 800x800
p = ab("porton"); s = .30*1920; c = viveza(p.resize((800,800), Image.LANCZOS, box=(.37*1920-s/2, 70, .37*1920+s/2, 70+s)))
d = ImageDraw.Draw(c); d.ellipse((12,12,788,788), outline=(226,184,96), width=16); d.ellipse((28,28,772,772), outline=(150,20,28), width=12); c.save(f"{O}/avatar.png")
# Banner 2560x1440 (zona segura central 1546x423: x 507-2053, y 508-931)
al = np.array(ab("alba", 1950)); y0, x0 = 505, 700; al = al[:1440-y0]; cv = cv2.copyMakeBorder(al, y0, 1440-y0-len(al), x0, 0, cv2.BORDER_REFLECT_101)[:, :2560]
bl = cv2.GaussianBlur(cv2.resize(cv, (640,360)), (0,0), 14); bl = cv2.resize(bl, (2560,1440)).astype(np.float32); cv = cv.astype(np.float32)
mk = np.clip((np.arange(1440)-(y0-6))/70, 0, 1)[:,None,None]*np.clip((np.arange(2560)-(x0+260))/480, 0, 1)[None,:,None]
cv = bl*(1-mk)+cv*mk; k = np.interp(np.arange(2560), [0,900,1350], [.28,.36,1])[None,:,None]; cv = cv*k+np.float32([46,10,8])*(1-k)*.7
b = Image.fromarray(np.clip(cv,0,255).astype(np.uint8)); oro(b, (520, 660), "REBOZO ROJO", F(C9, 92), 5); d = ImageDraw.Draw(b)
d.line((524,732,1180,732), fill=(190,36,40), width=5); d.text((522,785), "Novelas completas de rancho", font=F(LO,46), fill=(255,240,214), anchor="lm"); d.text((522,845), "para escuchar hasta el final", font=F(LO,46), fill=(255,240,214), anchor="lm")
b.save(f"{O}/banner.jpg", quality=92); print(os.path.getsize(f"{O}/banner.jpg"))
