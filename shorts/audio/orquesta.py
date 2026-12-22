# Orquesta de verdad para las bandas sonoras: toca una partitura con notas GRABADAS (audio/muestras, CC0) y, para lo que no hay
# en ese paquete (clavecín, acordeón, tuba, batería, coro), con el banco de sonidos libre MuseScore_General (paquete de Ubuntu
# musescore-general-soundfont, licencia MIT) tocado por fluidsynth.
# Por qué existe: hasta el 22-12-2026 los violines eran sierras sintetizadas y el usuario dijo que la música sonaba «bug».
import json
import os
import struct
import subprocess
import tempfile

import numpy as np
import soundfile as sf
from scipy import signal

SR = 48000
AQUI = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'muestras')
IND = json.load(open(os.path.join(AQUI, 'indice.json')))
SF3 = '/usr/share/sounds/sf3/MuseScore_General_Full.sf3'
_mem = {}
_mem4 = {}
_turno = {}


def _lee(d):
    a = d['archivo']
    if a not in _mem:
        x, sr = sf.read(os.path.join(AQUI, a), always_2d=True)
        assert sr == SR
        _mem[a] = x.T.astype(np.float64) / 0.9 * d['pico']
    return _mem[a]


def _estira(x, razon):
    """cambia la altura de una grabación (razon > 1 = más aguda): sobremuestreo x4 y lectura a otra velocidad"""
    if abs(razon - 1) < 1e-5:
        return x
    return _lee4(signal.resample_poly(x, 4, 1, axis=1), razon, x.shape[1])


def _lee4(x4, razon, largo):
    n = int(largo / razon)
    p = np.arange(n) * razon * 4
    e = np.arange(x4.shape[1])
    return np.stack([np.interp(p, e, c) for c in x4])


# altura relativa a la que suena cada sección a la misma fuerza (mezcla de una orquesta de cámara), medida sobre las grabaciones
_NIVEL = {}


def _nivel(inst):
    if inst not in _NIVEL:
        v = max(d['vel'] for d in IND[inst])
        _NIVEL[inst] = 0.1 / float(np.median([d['rms'] for d in IND[inst] if d['vel'] == v]))
    return _NIVEL[inst]


def nota(inst, m, dur, fuerza=0.7, suelta=0.12, r=None, legato=False):
    """una nota de la sección `inst`: altura MIDI `m`, `dur` segundos, `fuerza` 0–1. Devuelve (audio estéreo, segundo del audio en
    que el oído la oye empezar). Elige la grabación más cercana en altura, la fuerza de arco que toca y alterna las tomas"""
    L = IND[inst]
    vs = sorted({d['vel'] for d in L})
    v = vs[min(len(vs) - 1, int(fuerza * len(vs)))]
    cand = [d for d in L if d['vel'] == v] or L
    dm = min(abs(d['nota'] - m) for d in cand)
    cand = [d for d in cand if abs(d['nota'] - m) == dm]
    k = (inst, m)
    _turno[k] = _turno.get(k, -1) + 1
    d = cand[_turno[k] % len(cand)]
    x = _lee(d)
    a4 = d['archivo']
    raz = 2 ** ((m - d['nota'] - d['cents'] / 100) / 12)
    oye = d['oye'] / raz
    fin = oye + dur + suelta
    if a4 not in _mem4:
        _mem4[a4] = signal.resample_poly(x, 4, 1, axis=1).astype(np.float32)
    lar = min(x.shape[1], int((fin * raz + 0.05) * SR))
    y = _lee4(_mem4[a4][:, :lar * 4], raz, lar)
    n = min(y.shape[1], int(fin * SR))
    y = y[:, :n].copy()
    a = int((oye + dur) * SR)
    if a < n:  # levantar el arco: cae en curva, sin cortarse
        u = np.linspace(0, 1, n - a)
        y[:, a:] *= (np.cos(np.pi * u) * 0.5 + 0.5) ** 1.3
    if legato and oye > 0.05:  # nota ligada: entra ya sonando
        q = int((oye - 0.05) * SR)
        y = y[:, q:]
        oye -= q / SR
        f = int(0.03 * SR)
        y[:, :f] *= np.linspace(0, 1, f)
    # igualar sonoridad entre notas (cada grabación sale a su aire) y aplicar la fuerza
    nominal = 0.1 * (0.35 + 0.65 * fuerza) ** 1.6
    b = max(1, int(oye * SR))
    real = float(np.sqrt((y[:, b:b + int(max(0.12, min(dur, 0.35)) * SR)] ** 2).mean()) + 1e-9)
    ref = d['rms'] * _nivel(inst)  # lo que mediría la sección
    y *= nominal / (real ** 0.7 * (ref / _nivel(inst)) ** 0.3)
    return y, oye


def pon(buf, inst, t, m, dur, fuerza=0.7, g=1.0, r=None, suelta=0.12, legato=False, azar=0.005):
    """coloca una nota en `buf` (2 x N) para que se OIGA empezar en el segundo t (las grabaciones de arco tardan 80–180 ms)"""
    y, oye = nota(inst, m, dur, fuerza, suelta, r, legato)
    ta = t - oye + (r.normal(0, azar) if r is not None else 0.0)
    i = int(round(ta * SR))
    a = max(0, -i)
    e = min(y.shape[1], buf.shape[1] - i)
    if e > a:
        z = y[:, a:e] * g
        if a > 0:  # empieza antes del vídeo: entra con un fundido mínimo
            f = min(z.shape[1], int(0.004 * SR))
            z = z.copy()
            z[:, :f] *= np.linspace(0, 1, f)
        buf[:, i + a:i + e] += z


def golpe(buf, nombre, t, fuerza=0.7, g=1.0, r=None, tono=0.0, dura=None, azar=0.003):
    """percusión grabada sin nota (bombo, caja, plato, yunque, freno, pandereta…). `fuerza` 0–1 elige la toma y el volumen; en los
    platillos que crecen, t es el segundo en que llegan arriba"""
    L = IND['golpe_' + nombre]
    vs = sorted({d['vel'] for d in L})
    v = vs[min(len(vs) - 1, int(fuerza * len(vs)))]
    cand = [d for d in L if d['vel'] == v]
    _turno[nombre] = _turno.get(nombre, -1) + 1
    d = cand[_turno[nombre] % len(cand)]
    x = _lee(d) / d['pico'] * (0.12 + 0.88 * fuerza ** 1.5) * g
    raz = 2 ** (tono / 12)
    if tono:
        x = _estira(x, raz)
    if dura and x.shape[1] > int((d['oye'] / raz + dura) * SR):
        n = int((d['oye'] / raz + dura) * SR)
        f = min(n, int(0.12 * SR))
        x = x[:, :n].copy()
        x[:, -f:] *= np.linspace(1, 0, f) ** 1.5
    i = int(round((t - d['oye'] / raz + (r.normal(0, azar) if r is not None else 0.0)) * SR))
    a = max(0, -i)
    e = min(x.shape[1], buf.shape[1] - i)
    if e > a:
        z = x[:, a:e].copy()
        if a > 0:
            f = min(z.shape[1], int(0.004 * SR))
            z[:, :f] *= np.linspace(0, 1, f)
        buf[:, i + a:i + e] += z


# ------------------------------------------------------------------------------------------------ banco de sonidos (fluidsynth)
def _var(n):
    b = [n & 0x7F]
    n >>= 7
    while n:
        b.append((n & 0x7F) | 0x80)
        n >>= 7
    return bytes(reversed(b))


def banco(notas, total, programa=0, bank=0, bateria=False, controles=()):
    """toca `notas` = [(segundo, duración, nota MIDI, fuerza 0–1)] con un instrumento del banco MuseScore_General y devuelve
    el audio estéreo (2 x total muestras), seco. `controles` = [(segundo, número, valor)]"""
    TPQ = 960  # 960 pasos por negra a 120 = 1920 pasos por segundo
    paso = lambda t: int(round(max(0.0, t) * 2 * TPQ))
    ch = 9 if bateria else 0
    ev = []
    if not bateria:
        ev.append((0, 0, bytes([0xB0 | ch, 0, bank & 0x7F])))
        ev.append((0, 0, bytes([0xB0 | ch, 32, 0])))
    ev.append((0, 1, bytes([0xC0 | ch, programa])))
    for t, c, v in controles:
        ev.append((paso(t), 2, bytes([0xB0 | ch, c, int(v)])))
    for t, d, m, f in notas:
        a = paso(t)
        ev.append((a, 4, bytes([0x90 | ch, int(m), max(1, min(127, int(round(127 * f))))])))
        ev.append((max(a + 8, paso(t + d)), 3, bytes([0x80 | ch, int(m), 0])))
    ev.sort(key=lambda e: (e[0], e[1]))
    tr = b'\x00\xff\x51\x03' + (500000).to_bytes(3, 'big')
    ant = 0
    for t, _, b in ev:
        tr += _var(t - ant) + b
        ant = t
    tr += _var(2 * TPQ * 3) + b'\xff\x2f\x00'
    with tempfile.TemporaryDirectory() as d:
        mid, wav = os.path.join(d, 'a.mid'), os.path.join(d, 'a.wav')
        with open(mid, 'wb') as f:
            f.write(b'MThd' + struct.pack('>IHHH', 6, 0, 1, TPQ) + b'MTrk' + struct.pack('>I', len(tr)) + tr)
        subprocess.run(['fluidsynth', '-ni', '-q', '-R', '0', '-C', '0', '-g', '0.6', '-r', str(SR), '-O', 'float', '-T', 'wav', '-F', wav, '-o', 'synth.dynamic-sample-loading=1',
                        '-o', 'synth.midi-bank-select=mma' if bateria else 'synth.midi-bank-select=gs', SF3, mid], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        x, _ = sf.read(wav, always_2d=True)
    x = x.T
    if x.shape[1] < total:
        x = np.pad(x, ((0, 0), (0, total - x.shape[1])))
    return x[:, :total].astype(np.float64)


def bancos(pedidos, hueco=0.25):
    """varios encargos a la vez: [(notas, total, programa, bank, bateria)] → [audio]. Los del mismo instrumento se tocan en un
    solo pase, uno detrás de otro (cargar el banco tarda más que tocar), y lo ya tocado se guarda en la carpeta temporal"""
    import hashlib
    from concurrent.futures import ThreadPoolExecutor
    grupos = {}
    for i, (L, n, pr, bk, bat) in enumerate(pedidos):
        grupos.setdefault((pr, bk, bat), []).append((i, L, n))
    out = [None] * len(pedidos)
    guarda = os.path.join(tempfile.gettempdir(), 'orquesta_banco')
    os.makedirs(guarda, exist_ok=True)

    def hace(it):
        (pr, bk, bat), G = it
        todas, t, sitio = [], 0.0, []
        for i, L, n in G:
            sitio.append((i, int(round(t * SR)), n))
            todas += [(t + a, d, m, f) for a, d, m, f in L if a >= 0]
            t += n / SR + hueco
        total = int(t * SR)
        k = os.path.join(guarda, hashlib.sha1(repr((todas, total, pr, bk, bat)).encode()).hexdigest() + '.npy')
        if os.path.exists(k):
            x = np.load(k)
        else:
            x = banco(todas, total, pr, bk, bat).astype(np.float32)
            np.save(k + '.tmp.npy', x)
            os.replace(k + '.tmp.npy', k)
        for i, a, n in sitio:
            y = x[:, a:a + n].astype(np.float64)
            f = min(n, int(0.05 * SR))
            y[:, -f:] *= np.linspace(1, 0, f)
            out[i] = y
    with ThreadPoolExecutor(3) as ex:
        list(ex.map(hace, grupos.items()))
    return out


def nivela_voz(voz, palabras, objetivo=None, fuerza=0.8, sube=9.0, baja=2.0):
    """iguala la voz frase a frase (el locutor susurra algunas y se quedaban 10 dB por debajo) y da presencia a las que salen
    apagadas. La ganancia solo cambia en las pausas. `voz`: mono 48 kHz; `palabras`: [{w, t0, t1}]. Devuelve (voz, tabla)"""
    F, act = [], []
    for i, p in enumerate(palabras):
        act.append(p)
        if i + 1 == len(palabras) or p['w'][-1] in '.!?' or palabras[i + 1]['t0'] - p['t1'] > 0.09:
            F.append(act)
            act = []
    sos = signal.butter(2, [1200, 5000], 'bandpass', fs=SR, output='sos')
    banda = signal.sosfiltfilt(sos, voz)
    e = lambda q: 10 * np.log10((q ** 2).mean() + 1e-12)
    M = []
    for f in F:
        a, z = int(f[0]['t0'] * SR), int(f[-1]['t1'] * SR)
        M.append((f[0]['t0'], f[-1]['t1'], e(voz[a:z]), e(banda[a:z])))
    dur = np.array([m[1] - m[0] for m in M])
    niv = np.array([m[2] for m in M])
    bri = np.array([m[3] - m[2] for m in M])
    obj = objetivo if objetivo is not None else float(np.percentile(np.repeat(niv, np.maximum(1, (dur * 10).astype(int))), 60))
    g = np.clip(fuerza * (obj - niv), -baja, sube)
    pr = np.clip(0.55 * (np.median(bri) - 1.0 - bri), 0.0, 5.0)
    t, G, B = [], [], []
    for (a, b, _, _), x, y in zip(M, g, pr):
        t += [a - 0.03, b + 0.03]
        G += [x, x]
        B += [y, y]
    t = np.maximum.accumulate(np.array(t))
    q = np.arange(len(voz)) / SR
    gan, br = np.interp(q, t, G), np.interp(q, t, B)
    out = (voz + banda * (10 ** (br / 20) - 1)) * 10 ** (gan / 20)
    return out, [(round(a, 2), round(b, 2), round(float(n), 1), round(float(x), 1), round(float(y), 1)) for (a, b, n, _), x, y in zip(M, g, pr)]
