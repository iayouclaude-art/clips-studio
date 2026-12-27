"""Monta los planos. Uso: video.py timeline.json carpeta_imagenes carpeta_fuentes salida.mp4 t0 t1   (tramo en segundos)
Con 'hoja' en vez de t0 t1: guarda una hoja de contactos con todos los planos."""
import sys, json, subprocess, numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont
cv2.setNumThreads(1)
W, H, FPS = 1920, 1080, 24
TL, IMG, FNT, OUT = sys.argv[1:5]
tl = json.load(open(TL)); its = tl["items"]; TOTAL = tl["total"] + 1.5
# Plano = (imagen, centro x, centro y, ancho) en fracciones de la imagen; opcional: tono
FE = ("patron", .78, .36, .46); A = ("patron", .40, .38, .52)
SH = {
 "porton": {"*": [("porton",.5,.5,1), ("porton",.36,.32,.5), ("porton",.68,.45,.56), ("porton",.4,.7,.5)], "J": ("porton",.37,.34,.52), "A": ("porton",.64,.4,.46)},
 "campo": {"*": [("campo",.5,.5,1), ("campo",.68,.55,.6), ("campo",.3,.6,.6), ("porton",.33,.45,.6), ("campo",.75,.4,.5)]},
 "padre": {"*": [("despacho",.24,.5,.48,"noche"), ("despacho",.42,.74,.48,"noche"), ("despacho",.3,.42,.6,"noche")], "J": ("despacho",.29,.36,.46,"noche"), "E": ("despacho",.42,.74,.48,"noche")},
 "patron": {"*": [("patron",.5,.5,1), ("porton",.5,.5,1), ("patron",.45,.68,.56), FE], "J": ("porton",.37,.34,.52), "A": A, "F": FE},
 "cocina": {"*": [("cocina",.5,.5,1), ("cocina",.38,.36,.55), ("cocina",.38,.74,.5), ("cocina",.72,.55,.55)], "J": ("cocina",.38,.33,.5), "C": ("cocina",.3,.4,.6)},
 "luz": {"*": [("cocina",.78,.63,.42), ("cocina",.42,.76,.46), ("cocina",.5,.5,1)], "J": ("cocina",.38,.33,.5), "A": ("despacho",.7,.35,.5), "C": ("cocina",.5,.5,1)},
 "despacho": {"*": [("despacho",.5,.5,1), ("despacho",.45,.5,.8), ("despacho",.42,.74,.48), ("despacho",.72,.4,.54)], "J": ("despacho",.3,.36,.48), "A": ("despacho",.71,.34,.5), "L": ("cocina",.78,.63,.42)},
 "peones": {"*": [("campo",.68,.6,.55), ("campo",.5,.5,1), ("cocina",.38,.36,.55), ("campo",.3,.6,.6), ("cocina",.38,.74,.5)], "J": ("cocina",.38,.33,.5), "S": ("campo",.68,.5,.46)},
 "fermin": {"*": [("patron",.72,.42,.55,"tarde"), ("cocina",.78,.63,.42,"tarde"), ("patron",.78,.75,.42,"tarde")], "J": ("cocina",.38,.33,.5,"tarde"), "F": FE + ("tarde",)},
 "tormenta": {"*": [("capilla",.8,.3,.38), ("capilla",.13,.34,.36), ("capilla",.12,.68,.4), ("capilla",.5,.5,1)], "J": ("capilla",.45,.3,.48)},
 "capilla": {"*": [("capilla",.5,.5,1), ("capilla",.52,.62,.5), ("capilla",.48,.35,.55), ("capilla",.8,.3,.38)], "J": ("capilla",.45,.27,.46), "L": ("capilla",.56,.5,.44), "A": ("despacho",.71,.34,.5,"noche")},
 "cuaderno": {"*": [("cuaderno",.72,.45,.54), ("cuaderno",.5,.5,1), ("despacho",.5,.5,1), ("despacho",.42,.74,.48)], "J": ("despacho",.3,.36,.48), "A": ("despacho",.71,.34,.5)},
 "partida": {"*": [("porton",.35,.45,.62,"noche"), ("porton",.5,.5,1,"noche")]},
 "fiesta": {"*": [("fiesta",.5,.5,1), ("fiesta",.36,.3,.6), ("fiesta",.8,.35,.4), ("fiesta",.25,.75,.5)], "F": FE + ("noche2",), "J": ("fiesta",.42,.3,.44)},
 "lectura": {"*": [("fiesta",.44,.45,.62), ("fiesta",.5,.5,1), ("fiesta",.7,.72,.5), ("fiesta",.22,.75,.44)], "J": ("fiesta",.42,.3,.44), "A": ("fiesta",.62,.38,.42), "F": FE + ("noche2",), "L": ("capilla",.56,.5,.44)},
 "fuego": {"*": [("fiesta",.62,.42,.46), ("fiesta",.8,.45,.4), ("fiesta",.5,.5,1)], "A": ("fiesta",.62,.38,.42)},
 "amanecer": {"*": [("alba",.5,.5,1), ("alba",.6,.42,.5), ("alba",.36,.4,.66), ("alba",.4,.6,.5)], "J": ("alba",.4,.33,.46), "A": ("alba",.6,.28,.48)},
 "boda": {"*": [("alba",.5,.5,1), ("campo",.5,.5,1), ("cuaderno",.72,.45,.54), ("alba",.5,.35,.6)], "L": ("cocina",.78,.63,.42)},
}
def limpia(n, im):
    h, w = im.shape[:2]
    if n == "campo":                         # postes de luz: anacrónicos en 1898
        m = np.zeros((h, w), np.uint8); s = w / 1024
        for x0, y0, x1, y1 in [(350,124,368,192),(443,152,454,188),(551,150,561,190),(943,148,953,186),(775,164,783,190),(128,166,136,190),(228,166,236,190),(280,162,300,190)]:
            m[int(y0*s):int(y1*s), int(x0*s):int(x1*s)] = 255
        cv2.polylines(m, [np.int32(np.array([[185,157],[270,147],[350,130],[367,131],[405,149],[447,160],[500,160],[555,153]])*s)], False, 255, max(3, int(4*s)))
        im = cv2.inpaint(im, m, 5, cv2.INPAINT_TELEA)
    if n == "cuaderno":                      # escritura ilegible: se desenfoca la página
        s = w / 1024; m = np.zeros((h, w), np.float32)
        cv2.fillPoly(m, [np.int32(np.array([[135,264],[300,258],[345,275],[530,275],[650,410],[470,440],[205,455]])*s)], 1)
        m = cv2.GaussianBlur(m, (0, 0), 6*s)[..., None]
        im = (im*(1-m) + cv2.GaussianBlur(im, (0, 0), 7*s)*m).astype(np.uint8)
    return im
src = {}
def fuente(n):
    if n not in src:
        im = next(x for x in (cv2.imread(f"{IMG}/{n}.{e}") for e in ("jpg","png") if __import__("os").path.exists(f"{IMG}/{n}.{e}")) if x is not None)
        im = limpia(n, im); h, w = im.shape[:2]; th = round(w*9/16)
        if h > th: im = im[(h-th)//2:(h-th)//2+th]
        if im.shape[1] != W: im = cv2.resize(im, (W, H), interpolation=cv2.INTER_LANCZOS4)
        src[n] = im
    return src[n]
TON = {"noche": (1.05,.78,.62), "noche2": (.8,.72,.74), "tarde": (.8,.88,.95)}   # B,G,R
ton = {}
def base(p):
    k = (p[0], p[4] if len(p) > 4 else None)
    if k not in ton:
        im = fuente(p[0]); ton[k] = im if not k[1] else np.clip(im*np.float32(TON[k[1]]), 0, 255).astype(np.uint8)
    return ton[k]
# Lista de planos: cada personaje tiene su encuadre; la narración rota encuadres
pl = []; cnt = {}
for i in its:
    if i["k"] == "chap": pl.append([i["t"], "chap", i["txt"], i["img"]]); continue
    d = SH[i["img"]]; k = i["k"]; n = max(1, round(i["d"]/9)) if i["d"] > 11 else 1
    for j in range(n):
        if k in d: p = d[k]
        else:
            c = cnt.get(i["img"], 0); cnt[i["img"]] = c+1; p = d["*"][c % len(d["*"])]
        t = i["t"] + i["d"]*j/n
        if pl and pl[-1][1] != "chap" and pl[-1][2] == p and t-pl[-1][0] > 8:    # evita planos eternos
            c = cnt.get(i["img"], 0); q = d["*"]; p = q[c % len(q)] if q[c % len(q)] != p else q[(c+1) % len(q)]; cnt[i["img"]] = c+1
        if pl and pl[-1][1] != "chap" and (pl[-1][2] == p or t-pl[-1][0] < 1.7): continue
        pl.append([t, "sh", p, i["img"]])
pl[0][0] = 0
fin = [pl[i+1][0] if i+1 < len(pl) else TOTAL for i in range(len(pl))]
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32); r = ((xx/W-.5)**2*1.7 + (yy/H-.5)**2*1.7)
VIN = np.clip(1.1-.62*r, .5, 1)[..., None]; sub = np.ones((H, 1, 1), np.float32); sub[760:, 0, 0] = np.linspace(1, .72, 320); VIN *= sub
VIN = np.repeat(VIN, 3, 2).astype(np.float32)
F = lambda n, s: ImageFont.truetype(f"{FNT}/{n}.ttf", s)
def capa(draw_fn):
    im = Image.new("RGBA", (W, H)); draw_fn(ImageDraw.Draw(im)); a = np.array(im); ys, xs = np.nonzero(a[..., 3])
    b = (ys.min(), ys.max()+1, xs.min(), xs.max()+1); a = a[b[0]:b[1], b[2]:b[3]].astype(np.float32)
    return b, a[..., 2::-1], a[..., 3:]/255
def pega(fr, c, op=1.):
    (y0, y1, x0, x1), rgb, a = c; z = fr[y0:y1, x0:x1]; a = a*op; z[:] = (z*(1-a)+rgb*a).astype(np.uint8)
def titulo(txt):
    n = sum(1 for i in its if i["k"] == "chap" and i["t"] <= next(q["t"] for q in its if q["k"] == "chap" and q["txt"] == txt)); ult = txt == "Despedida"
    def d(g):
        if not ult: g.text((W/2, 420), f"CAPÍTULO {n}", font=F("cinzel-latin-700-normal", 40), fill=(226,184,96), anchor="mm")
        g.line((W/2-170, 475, W/2+170, 475), fill=(178,34,34), width=4)
        s = 96
        while F("cinzel-latin-700-normal", s).getlength(txt) > 1560: s -= 4
        g.text((W/2, 560), txt, font=F("cinzel-latin-700-normal", s), fill=(250,240,222), anchor="mm")
    return capa(d)
tit = {}; fondo = {}
def plano(i, t):
    t0, k, p, im = pl[i]; u = (t-t0)/max(fin[i]-t0, 1)
    if k == "chap":
        b = next(q[2] for q in pl[i+1:] if q[1] == "sh")
        if p not in fondo: fondo[p] = (cv2.GaussianBlur(cv2.resize(base(b), (W//4, H//4)), (0,0), 9)*.38).astype(np.uint8)
        z = 1.04+.04*u; f = cv2.warpAffine(fondo[p], np.float32([[4*z,0,W/2*(1-z)],[0,4*z,H/2*(1-z)]]), (W, H), flags=cv2.INTER_LINEAR)
        if p not in tit: tit[p] = titulo(p)
        pega(f, tit[p], min(1, max(0, (t-t0-.3)/.6))); return f
    _, cx, cy, w = p[:4]; e = u*u*(3-2*u)*.5+u*.5
    zs = 1.09-.09*e if i % 2 else 1+.09*e          # acerca / aleja de forma alterna
    w = w/1.0/zs*(.985); dx = (.012 if i % 4 < 2 else -.012)*(e-.5)*2*min(1, 1/(w*2))
    cx = min(max(cx+dx, w/2), 1-w/2); cy = min(max(cy, w/2), 1-w/2)
    M = np.float32([[1/w, 0, W/2-cx*W/w], [0, 1/w, H/2-cy*H/w]])
    return cv2.warpAffine(base(p), M, (W, H), flags=cv2.INTER_CUBIC if w < .95 else cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
# Subtítulos por frases cortas, repartidos según nº de letras
COL = {"N": (255,250,240), "J": (255,214,140), "A": (190,220,255), "F": (225,190,190), "L": (255,200,215), "E": (220,215,190), "C": (235,215,180), "S": (215,225,200)}
cues = []; COLA = set("y e o a de del la el los las un una que con en por su sus se le lo al para más como no si".split())
for i in its:
    if i["k"] == "chap": continue
    ws = i["txt"].split(); tr = [[]]
    for w in ws:
        l = len(" ".join(tr[-1]))
        if l+len(w) > 78 and tr[-1][-1].lower() in COLA: tr.append([tr[-1].pop()]); tr[-1].append(w); continue
        if l+len(w) > 78 or (l > 34 and tr[-1][-1][-1] in ".?!:…") or (l > 52 and tr[-1][-1][-1] in ",;"): tr.append([])
        tr[-1].append(w)
    if len(tr) > 1 and len(" ".join(tr[-1])) < 14: u = tr.pop(); tr[-1] += u
    tr = [" ".join(x) for x in tr]; tot = sum(len(x)+6 for x in tr); t = i["t"]
    for x in tr: d = i["d"]*(len(x)+6)/tot; cues.append((t, t+d, x, i["k"])); t += d
cc = {}
def subt(j):
    if j not in cc:
        x, k = cues[j][2:]; ft = F("lora-latin-600-normal" if k == "N" else "lora-latin-600-italic", 50); ws = x.split(); ln = [x]
        if ft.getlength(x) > 1180:
            c = min(range(1, len(ws)), key=lambda q: abs(ft.getlength(" ".join(ws[:q]))-ft.getlength(" ".join(ws[q:])))); ln = [" ".join(ws[:c]), " ".join(ws[c:])]
        def d(g):
            for q, l in enumerate(ln): g.text((W/2, 985-66*(len(ln)-1-q)), l, font=ft, fill=COL[k], stroke_width=4, stroke_fill=(12,8,6), anchor="mm")
        cc[j] = capa(d); cc.pop(j-3, None)
    return cc[j]
rg = np.random.default_rng(3); PO = rg.uniform(0, 1, (34, 6)); XF = .7
def polvo(fr, t):
    for a, b, c, d, e, g in PO:
        x = int(((a+t*(.004+.01*c)) % 1)*W); y = int(((b-t*(.006+.012*d)) % 1)*H); R = int(4+7*e)
        if R < x < W-R-1 and R < y < H-R-1:
            z = fr[y-R:y+R+1, x-R:x+R+1]; q = np.arange(-R, R+1); m = np.exp(-(q[:,None]**2+q[None]**2)/(R*R*.22))*(.5+.5*np.sin(t*(.6+g)+a*9))*70
            z[:] = np.minimum(255, z+m[..., None]*np.float32([.45,.75,1])).astype(np.uint8)
st = [q[0] for q in pl]
def cuadro(t):
    i = int(np.searchsorted(st, t, "right"))-1; f = plano(i, t)
    if i and t-st[i] < XF: f = cv2.addWeighted(f, (t-st[i])/XF, plano(i-1, t), 1-(t-st[i])/XF, 0)
    f = cv2.multiply(f, VIN, dtype=cv2.CV_8U); polvo(f, t)
    j = next((j for j, c in enumerate(cues) if c[0] <= t < c[1]), None)
    if j is not None: pega(f, subt(j))
    b = min(1, t/.8, (TOTAL-t)/1.2)
    return f if b >= 1 else (f*max(b, 0)).astype(np.uint8)
if sys.argv[5] == "hoja":
    n = [i for i, q in enumerate(pl)]; print(len(pl), "planos; más largo", max(b-a for a, b in zip(st, fin)), "más corto", min(b-a for a, b in zip(st, fin)))
    w = [f for f in range(0, len(n), max(1, len(n)//40))][:42]; T = [cv2.resize(cuadro((st[i]*.45+fin[i]*.55)), (384, 216), interpolation=cv2.INTER_AREA) for i in w]
    while len(T) % 6: T.append(T[0]*0)
    cv2.imwrite(OUT, np.vstack([np.hstack(T[a:a+6]) for a in range(0, len(T), 6)])); sys.exit()
f0, f1 = (round(float(x)*FPS) for x in sys.argv[5:7]); f1 = min(f1, round(TOTAL*FPS))
P = subprocess.Popen(["ffmpeg","-y","-loglevel","error","-f","rawvideo","-pix_fmt","bgr24","-s",f"{W}x{H}","-r",str(FPS),"-i","-","-c:v","libx264","-preset","veryfast","-crf","21","-threads","2","-pix_fmt","yuv420p","-g","48",OUT], stdin=subprocess.PIPE)
for n in range(f0, f1): P.stdin.write(cuadro(n/FPS).tobytes())
P.stdin.close(); sys.exit(P.wait())
