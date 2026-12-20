"""Voces del vídeo «¿Cuántos países caben dentro de México?» con Kokoro (sin conexión).

Uso: /opt/voz/venv/bin/python caben/voz.py [ids...]
Cada segmento del guion lo dice el narrador ("n") o un país (su código). Cada personaje tiene
voz, idioma, velocidad y un cambio de tono (semitonos) definidos en guion.json → "voces".
El cambio de tono se hace sintetizando más lento y remuestreando: misma duración, voz más aguda
(efecto de dibujo animado).
Salida: caben/audio/<id>.wav (24 kHz) + caben/audio/voz.json con el tiempo de cada palabra y la
apertura de boca por fotograma (30 fps) para animar a los personajes.
"""
import json, os, re, sys
from fractions import Fraction
import numpy as np
import soundfile as sf
from scipy.signal import resample_poly
from kokoro_onnx import Kokoro

HERE = os.path.dirname(os.path.abspath(__file__))
G = json.load(open(os.path.join(HERE, 'guion.json')))
OUT = os.path.join(HERE, 'audio')
os.makedirs(OUT, exist_ok=True)
K = Kokoro('/opt/voz/kokoro-v1.0.onnx', '/opt/voz/voices-v1.0.bin')
SR = 24000
FPS = 30
PAUSA = {'…': 0.34, '.': 0.24, '?': 0.26, '!': 0.24, ':': 0.18}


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


def huecos(a, min_dur=0.1):
    f = int(0.01 * SR)
    n = len(a) // f
    if n == 0:
        return []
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


def sintetiza(texto, v):
    r = 2 ** (v['st'] / 12)
    a, sr = K.create(texto, voice=v['voz'], speed=max(0.5, v['vel'] / r), lang=v['lang'])
    assert sr == SR
    a = np.asarray(a, dtype=np.float32)
    if abs(r - 1) > 1e-3:
        fr = Fraction(1 / r).limit_denominator(60)
        a = resample_poly(a, fr.numerator, fr.denominator).astype(np.float32)
    return recorta(a)


def frase(toks, v):
    a = sintetiza(' '.join(toks), v)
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


def boca(a):
    f = SR // FPS
    n = int(np.ceil(len(a) / f))
    x = np.pad(a, (0, n * f - len(a)))
    rms = np.sqrt((x.reshape(n, f) ** 2).mean(1))
    m = np.percentile(rms, 95) + 1e-6
    return [round(float(min(1.0, v / m)), 2) for v in rms]


def segmento(s):
    v = G['voces'][s['q']]
    toks = re.findall(r'\S+', s['texto'])
    grupos, cur = [], []
    for k, w in enumerate(toks):
        cur.append(k)
        if re.search(r'[.?!…:]["»”¿¡]?$', w):
            grupos.append(cur); cur = []
    if cur:
        grupos.append(cur)
    partes, palabras, t = [], [None] * len(toks), 0.0
    for g in grupos:
        a, ts = frase([toks[k] for k in g], v)
        for k, (w0, w1) in zip(g, ts):
            palabras[k] = {'t0': round(t + w0, 3), 't1': round(t + w1, 3)}
        partes.append(a)
        t += len(a) / SR
        p = PAUSA.get(toks[g[-1]][-1], 0.1) if g is not grupos[-1] else 0.0
        partes.append(np.zeros(int(p * SR), dtype=np.float32))
        t += p
    audio = np.concatenate(partes)
    pico = np.abs(audio).max()
    if pico > 0:
        audio = audio * (0.9 / pico)
    f = f"{s['id']}.wav"
    sf.write(os.path.join(OUT, f), audio, SR)
    return {'id': s['id'], 'archivo': f, 'dur': round(len(audio) / SR, 3), 'palabras': palabras, 'boca': boca(audio)}


if __name__ == '__main__':
    solo = set(sys.argv[1:])
    vj = os.path.join(OUT, 'voz.json')
    prev = {x['id']: x for x in json.load(open(vj))['segs']} if os.path.exists(vj) else {}
    segs = []
    for s in G['segmentos']:
        if (solo and s['id'] not in solo and s['id'] in prev) or (not solo and s['id'] in prev and prev[s['id']].get('texto') == s['texto'] and prev[s['id']].get('q') == s['q']):
            segs.append(prev[s['id']]); continue
        r = segmento(s)
        r['texto'], r['q'] = s['texto'], s['q']
        segs.append(r)
        print(f"{s['id']:5s} {s['q']:3s} {r['dur']:6.2f} s  {s['texto'][:60]}")
    json.dump({'segs': segs}, open(vj, 'w'), ensure_ascii=False)
    print('total voz', round(sum(x['dur'] for x in segs), 1), 's')
