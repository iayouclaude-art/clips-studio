"""Narración sin conexión con Kokoro (voz em_alex, español latino es-419).

Uso: /opt/voz/venv/bin/python voz_kokoro.py [ids...]
Salida: audio/<id>.wav por segmento + audio/voz.json con el tiempo de cada palabra.

Cada segmento se sintetiza frase a frase (cortando en . ? ! … :) para controlar las pausas.
Dentro de una frase, las comas se alinean con los silencios detectados en el audio y
las palabras se reparten por número de sílabas.
"""
import json, os, re, sys
import numpy as np
import soundfile as sf
from kokoro_onnx import Kokoro

HERE = os.path.dirname(os.path.abspath(__file__))
G = json.load(open(os.path.join(HERE, 'guion.json')))
OUT = os.path.join(HERE, 'audio')
os.makedirs(OUT, exist_ok=True)
VOZ, VEL, LANG = os.environ.get('VOZ', 'em_alex'), float(os.environ.get('VEL', '1.0')), 'es-419'
K = Kokoro('/opt/voz/kokoro-v1.0.onnx', '/opt/voz/voices-v1.0.bin')
SR = 24000
PAUSA = {'…': 0.40, '.': 0.30, '?': 0.32, '!': 0.30, ':': 0.20}


def silabas(w):
    import unicodedata
    s = ''.join(c for c in unicodedata.normalize('NFD', w.lower()) if unicodedata.category(c) != 'Mn')
    return max(1, len(re.findall(r'[aeiouy]+', s)))


def recorta(a, thr=0.012):
    idx = np.where(np.abs(a) > thr)[0]
    if len(idx) == 0:
        return a
    i0, i1 = max(0, idx[0] - int(0.02 * SR)), min(len(a), idx[-1] + int(0.06 * SR))
    return a[i0:i1]


def huecos(a, min_dur=0.11):
    """Silencios interiores (inicio, fin) en segundos."""
    f = int(0.01 * SR)
    n = len(a) // f
    rms = np.sqrt((a[: n * f].reshape(n, f) ** 2).mean(1))
    thr = max(rms.max() * 0.07, 1e-4)
    sil = rms < thr
    out, i = [], 0
    while i < n:
        if sil[i]:
            j = i
            while j < n and sil[j]:
                j += 1
            if i > 3 and j < n - 3 and (j - i) * 0.01 >= min_dur:
                out.append((i * 0.01, j * 0.01))
            i = j
        else:
            i += 1
    return out


def reparte(toks, t0, t1):
    pesos = [silabas(w) + 0.35 for w in toks]
    tot = sum(pesos)
    out, t = [], t0
    for p in pesos:
        d = (t1 - t0) * p / tot
        out.append((t, t + d * 0.94))
        t += d
    return out


def frase(toks):
    """Sintetiza una frase y devuelve (audio, tiempos por palabra relativos)."""
    a, sr = K.create(' '.join(toks), voice=VOZ, speed=VEL, lang=LANG)
    assert sr == SR
    a = recorta(np.asarray(a, dtype=np.float32))
    dur = len(a) / SR
    cortes = [k for k, w in enumerate(toks[:-1]) if re.search(r'[,;]$', w)]
    hs = huecos(a)
    tiempos = None
    if cortes and len(hs) >= len(cortes):
        elegidos = sorted(sorted(hs, key=lambda h: h[1] - h[0], reverse=True)[: len(cortes)])
        tiempos, ini, t = [], 0, 0.0
        for c, (h0, h1) in zip(cortes + [len(toks) - 1], elegidos + [(dur, dur)]):
            tiempos += reparte(toks[ini:c + 1], t, h0)
            ini, t = c + 1, h1
    if tiempos is None:
        tiempos = reparte(toks, 0.0, dur)
    return a, tiempos


def segmento(s):
    toks = re.findall(r'\S+', s['texto'])
    grupos, cur = [], []
    for k, w in enumerate(toks):
        cur.append(k)
        if re.search(r'[.?!…:]["»”]?$', w):
            grupos.append(cur); cur = []
    if cur:
        grupos.append(cur)
    partes, palabras, t = [], [None] * len(toks), 0.0
    for g in grupos:
        a, ts = frase([toks[k] for k in g])
        for k, (w0, w1) in zip(g, ts):
            palabras[k] = {'t0': round(t + w0, 3), 't1': round(t + w1, 3)}
        partes.append(a)
        t += len(a) / SR
        fin = toks[g[-1]][-1]
        p = PAUSA.get(fin, 0.12) if g is not grupos[-1] else 0.0
        partes.append(np.zeros(int(p * SR), dtype=np.float32))
        t += p
    audio = np.concatenate(partes)
    f = f"{s['id']}.wav"
    sf.write(os.path.join(OUT, f), audio, SR)
    return {'id': s['id'], 'archivo': f, 'dur': round(len(audio) / SR, 3), 'palabras': palabras}


if __name__ == '__main__':
    solo = set(sys.argv[1:])
    vj = os.path.join(OUT, 'voz.json')
    prev = {x['id']: x for x in json.load(open(vj))['segs']} if os.path.exists(vj) else {}
    segs = []
    for s in G['segmentos']:
        if solo and s['id'] not in solo and s['id'] in prev:
            segs.append(prev[s['id']]); continue
        r = segmento(s)
        segs.append(r)
        print(f"{s['id']:12s} {r['dur']:6.2f} s")
    json.dump({'voz': VOZ, 'velocidad': VEL, 'segs': segs}, open(vj, 'w'), ensure_ascii=False)
    print('total voz', round(sum(x['dur'] for x in segs), 1), 's')
