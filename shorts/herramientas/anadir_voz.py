"""Añade frases nuevas al final de una voz ya hecha, sin tocar ni un cuadro de lo anterior (final nuevo del sumo, 24-12-2026).

La grabación nueva (vidIQ, la misma voz) trae primero la última frase que ya existía («calentamiento», para que el tono siga igual) y
luego la frase nueva varias veces, con etiquetas distintas: por el precio de una salen varias tomas y se elige la mejor de cada trozo.

src/videos/<id>/cierre.json:
  { "audio": "src/videos/<id>/voz_cierre.mp3", "calentamiento": "…", "tomas": 5, "fin_base": 44.918, "tempo": 1.2, "nivel": -14.2,
    "trozos": [ {"texto": "Busted!", "toma": 1, "cuadro": 1354}, … ] }
`cuadro` es donde empieza a sonar la primera letra. Los trozos, seguidos, son el texto nuevo de guion.json.

Uso:  python herramientas/anadir_voz.py mirar src/videos/<id>     mide cada toma de cada trozo y guarda los recortes en out/<id>/cierre/
      python herramientas/anadir_voz.py poner src/videos/<id>     escribe voz.wav, palabras.json y envolvente.json
Se puede repetir: lo de antes de `fin_base` no cambia nunca.
"""
import json
import os
import subprocess
import sys

import numpy as np
import soundfile as sf

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from alinear import alinear  # noqa: E402

SR, FPS = 48000, 30


def leer(f, sr):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', str(sr), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(r, np.float32).copy()


def db(y):
    return 20 * np.log10(np.sqrt(np.mean(y ** 2)) + 1e-9)


def tono(y):
    """mediana y extremos del tono (Hz) por autocorrelación"""
    n, h, o = int(.04 * SR), int(.01 * SR), []
    r0 = np.sqrt(np.mean(y ** 2))
    for i in range(0, len(y) - n, h):
        w = y[i:i + n] * np.hanning(n)
        if np.sqrt(np.mean(w ** 2)) < r0 * .35:
            continue
        c = np.correlate(w, w, 'full')[n - 1:]
        a, b = SR // 420, SR // 80
        k = a + int(np.argmax(c[a:b]))
        if c[k] > .45 * c[0]:
            o.append(SR / k)
    return (0, 0, 0) if not o else (np.median(o), np.percentile(o, 10), np.percentile(o, 90))


def recorta(x, w0, w1, antes, despues):
    """dónde empieza a sonar la primera palabra y dónde deja de sonar la última (a menos de 32 dB del pico de cada una), sin salir de
    [antes, despues]: desde el centro de la palabra hacia fuera, hasta encontrar 60 ms de silencio"""
    h = SR // 200

    def orilla(w, sentido):
        a, b = int(w[1] * 200), max(int(w[1] * 200) + 1, int(w[2] * 200))
        e = lambda k: np.sqrt(np.mean(x[max(0, k * h):(k + 1) * h] ** 2) + 1e-14) if 0 <= k * h < len(x) else 0  # noqa: E731
        top = max(e(k) for k in range(a, b))
        k = ult = (a + b) // 2
        hueco = 0
        while hueco < 12 and antes * 200 <= k <= despues * 200:
            if e(k) > top * 10 ** (-32 / 20):
                ult, hueco = k, 0
            else:
                hueco += 1
            k += sentido
        return (ult + (sentido > 0)) / 200

    return orilla(w0, -1), orilla(w1, 1)


def tomas(cfg):
    x16, x48 = leer(cfg['audio'], 16000), leer(cfg['audio'], SR)
    cal = cfg['calentamiento'].split()
    fr = [t['texto'].split() for t in cfg['trozos']]
    una = [w for t in fr for w in t]
    pal = alinear(x16, cal + una * cfg['tomas'])
    res, k = [], len(cal)
    for n in range(cfg['tomas']):
        L = []
        for t in fr:
            w = pal[k:k + len(t)]
            antes = (pal[k - 1][1] + pal[k - 1][2]) / 2 if k else 0
            sig = (pal[k + len(t)][1] + pal[k + len(t)][2]) / 2 if k + len(t) < len(pal) else len(x48) / SR
            # punto más callado entre esta frase y las vecinas
            def valle(a, b):
                i0, i1 = int(a * 200), max(int(a * 200) + 2, int(b * 200))
                e = [np.mean(x48[i * SR // 200:(i + 4) * SR // 200] ** 2) for i in range(i0, i1)]
                return (i0 + int(np.argmin(e)) + 2) / 200
            a = valle(antes, (w[0][1] + w[0][2]) / 2)
            b = valle((w[-1][1] + w[-1][2]) / 2, sig) if k + len(t) < len(pal) else sig
            ini, fin = recorta(x48, w[0], w[-1], a, b)
            L.append({'pal': w, 'a': a, 'b': b, 'ini': ini, 'fin': fin})
            k += len(t)
        res.append(L)
    return x48, pal[:len(cal)], res


def trozo(x, d, tempo, cola=.14):
    """recorte con aire a los lados, sin chasquidos, y acelerado como el resto de la voz. Devuelve el audio y el segundo en que suena"""
    a, b = max(d['a'], d['ini'] - .03), min(d['b'], d['fin'] + cola)
    y = x[int(a * SR):int(b * SR)].copy()
    n, m = min(len(y) // 3, int(.012 * SR)), min(len(y) // 3, int(.06 * SR))
    y[:n] *= np.linspace(0, 1, n)
    y[-m:] *= np.linspace(1, 0, m)
    if abs(tempo - 1) > 1e-3:
        p = subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-af', f'atempo={tempo}', '-f', 'f32le', '-'],
                           input=y.astype(np.float32).tobytes(), capture_output=True, check=True).stdout
        y = np.frombuffer(p, np.float32).copy()
    return y, (d['ini'] - a) / tempo


def main():
    que, d = sys.argv[1:3]
    ident = os.path.basename(d.rstrip('/'))
    cfg = json.load(open(os.path.join(d, 'cierre.json')))
    sal = f'out/{ident}/cierre'
    os.makedirs(sal, exist_ok=True)
    x, cal, res = tomas(cfg)
    tempo = cfg.get('tempo', 1.2)
    if que == 'mirar':
        print(f"grabación de {len(x) / SR:.1f} s; calentamiento {cal[0][1]:.2f}-{cal[-1][2]:.2f} s, {db(x[int(cal[0][1] * SR):int(cal[-1][2] * SR)]):.1f} dB")
        for j, t in enumerate(cfg['trozos']):
            print(t['texto'])
            for n, L in enumerate(res):
                r = L[j]
                y = x[int(r['ini'] * SR):int(r['fin'] * SR)]
                f, f1, f2 = tono(y)
                u, _ = trozo(x, r, tempo)
                sf.write(f'{sal}/t{n + 1}_{j}.wav', u, SR)
                dur = (r['fin'] - r['ini']) / tempo
                print(f"   toma {n + 1}: {r['ini']:6.2f}-{r['fin']:6.2f}  ya acelerada {dur:4.2f} s = {dur * FPS:4.1f} cuadros  {db(y):6.1f} dB  tono {f:3.0f} Hz ({f1:.0f}-{f2:.0f})")
        return
    pal = json.load(open(os.path.join(d, 'palabras.json')))
    pal = [p for p in pal if p['t0'] < cfg['fin_base']]
    v, _ = sf.read(os.path.join(d, 'voz.wav'), dtype='float32')
    v = v if v.ndim == 1 else v.mean(1)
    v = v[:int(round(cfg['fin_base'] * SR))]
    fin = 0
    piezas = []
    for j, t in enumerate(cfg['trozos']):
        r = res[t['toma'] - 1][j]
        te = t.get('tempo', tempo)
        y, son = trozo(x, r, te)
        util = x[int(r['ini'] * SR):int(r['fin'] * SR)]
        y = y * 10 ** ((cfg.get('nivel', -14.2) + t.get('mas', 0) - db(util)) / 20)
        i = int(round((t['cuadro'] / FPS - son) * SR))
        piezas.append((i, y))
        fin = max(fin, i + len(y))
        t0 = t['cuadro'] / FPS
        W = r['pal']
        for q, (w, a, b) in enumerate(W):
            a = r['ini'] if q == 0 else a
            b = r['fin'] if q == len(W) - 1 else min(b, W[q + 1][1])
            p0, p1 = t0 + (a - r['ini']) / te, t0 + (b - r['ini']) / te
            fa = int(round(p0 * FPS))
            pal.append({'w': w, 't0': round(p0, 3), 't1': round(p1, 3), 'a': fa, 'b': max(fa + 1, int(round(p1 * FPS)))})
        print(f"{t['texto']:36s} cuadro {t['cuadro']}-{(t0 + (r['fin'] - r['ini']) / te) * FPS:.0f}")
    z = np.zeros(max(fin, len(v)), np.float32)
    z[:len(v)] = v
    for i, y in piezas:
        z[i:i + len(y)] += y
    top = np.abs(z[len(v):]).max(initial=0)
    if top > .95:  # nunca recortar los picos: se baja solo lo nuevo
        z[len(v):] *= .95 / top
        print(f'pico {top:.2f}: lo nuevo baja {20 * np.log10(top / .95):.1f} dB')
    g = json.load(open(os.path.join(d, 'guion.json')))
    guion = [w for f in g['frases'] for w in f['texto'].split()]
    if [p['w'] for p in pal] != guion:
        sys.exit('las palabras no coinciden con guion.json:\n' + ' '.join(guion[-25:]) + '\n' + ' '.join(p['w'] for p in pal[-25:]))
    for p, q in zip(pal, pal[1:]):
        if q['t0'] < p['t1'] - .02:
            print(f"  ojo: «{q['w']}» empieza {p['t1'] - q['t0']:.2f} s antes de que acabe «{p['w']}»")
    sf.write(os.path.join(d, 'voz.wav'), z, SR, subtype='PCM_24')
    n = int(np.ceil(len(z) / SR * FPS)) + 2
    env = np.array([float(np.sqrt(np.mean(s ** 2))) if len(s := z[int(f / FPS * SR):int((f + 1) / FPS * SR)]) else 0.0 for f in range(n)])
    env = np.clip(env / (np.percentile(env[env > 0], 95) + 1e-9), 0, 1)
    json.dump(pal, open(os.path.join(d, 'palabras.json'), 'w'), ensure_ascii=False, indent=0)
    json.dump([round(q, 3) for q in env.tolist()], open(os.path.join(d, 'envolvente.json'), 'w'))
    print(f'voz: {len(z) / SR:.2f} s, {len(pal)} palabras')


if __name__ == '__main__':
    main()
