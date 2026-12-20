"""Mezcla de audio de los vídeos de eliminación («… es más GRANDE que tu PAÍS, DESAPARECE»): voces + música + efectos.

Uso: PROYECTO=perdido python3 estados/audio.py   -> perdido/salida/mezcla.wav (48 kHz estéreo; por defecto PROYECTO=estados)
Lee web/<proyecto>-linea.json (segmentos de voz) y <proyecto>/audio/eventos.json (efectos; lo escribe render.js).
La música y los efectos se generan aquí por código: no hay material de terceros.
"""
import json, os, subprocess, wave
import numpy as np
from scipy.signal import butter, lfilter, sosfilt

PROY = os.environ.get('PROYECTO', 'estados')
GEN = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
HERE = os.path.join(GEN, PROY)
SR = 48000
GUION = json.load(open(os.path.join(HERE, 'guion.json')))
LIN = json.load(open(os.path.join(GEN, 'web', f'{PROY}-linea.json')))
EV = json.load(open(os.path.join(HERE, 'audio', 'eventos.json')))
SEG = {s['id']: s for s in LIN['segs']}
TOTAL = LIN['total']
N = int(TOTAL * SR) + SR
rng = np.random.default_rng(11)


def t_(sec):
    return np.arange(int(sec * SR)) / SR


def add(buf, x, t0, gain=1.0, pan=0.0):
    i = int(t0 * SR)
    if i >= buf.shape[1] or i + len(x) <= 0:
        return
    if i < 0:
        x = x[-i:]; i = 0
    x = x[: buf.shape[1] - i]
    l, r = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
    buf[0, i:i + len(x)] += x * gain * l * 1.414
    buf[1, i:i + len(x)] += x * gain * r * 1.414


def bp(x, lo, hi, order=2):
    return sosfilt(butter(order, [lo, hi], btype='band', fs=SR, output='sos'), x)


def lp(x, f, order=2):
    return sosfilt(butter(order, f, btype='low', fs=SR, output='sos'), x)


def hp(x, f, order=2):
    return sosfilt(butter(order, f, btype='high', fs=SR, output='sos'), x)


def midi(n):
    return 440.0 * 2 ** ((n - 69) / 12)


# ------------------------------------------------------------------ música (La menor, 120 BPM: concurso con tensión)
BPM = 120
BEAT = 60 / BPM
BAR = 4 * BEAT
CHORDS = [(57, [0, 3, 7]), (53, [0, 4, 7]), (60, [0, 4, 7]), (55, [0, 4, 7])]  # Am F C G
MELO = [0, 3, 5, 7, 5, 3, 0, -2, 0, 3, 7, 10, 7, 5, 3, 0]
ACC = {a['a']: a['t'] for a in reversed(LIN['acc'])}   # primera vez de cada acción
SEG_ACC = {a['a']: a['seg'] for a in reversed(LIN['acc'])}
MUS = GUION.get('musica', {})
# ronda en la que llegan los gigantes (más energía): Durango (29) en «estados», Texas (9) en «perdido»
GIG = next(r['t'] for r in LIN['rondas'] if r['n'] == MUS.get('gigantes', 29))
R1 = LIN['rondas'][0]['t']
T_SIL = SEG[SEG_ACC['jefe']]['t0']            # «Pero falta uno…»: la música se corta
T_SOB = ACC.get('sobreviven', ACC['jefe'] + 20)
GANCHOS = [(a['t'], a.get('th', a['t'] + 3)) for a in LIN['acc'] if a['a'] == 'gancho']


def seccion(t):
    if t < R1: return 1                # gancho inicial
    if t < GIG: return 3               # rondas
    if t < T_SIL: return 4             # los gigantes (más energía)
    if t < ACC['jefe'] - 0.05: return 0  # silencio de tensión
    if t < T_SOB: return 5             # jefe final: México arrasa
    return 2                           # supervivientes y cierre


def marimba(freq, dur=0.45):
    t = t_(dur)
    x = np.sin(2 * np.pi * freq * t) + 0.35 * np.sin(2 * np.pi * freq * 4 * t) * np.exp(-t / 0.03) + 0.15 * np.sin(2 * np.pi * freq * 10 * t) * np.exp(-t / 0.008)
    return x * np.exp(-t / 0.18) * np.minimum(1, t / 0.002)


def bajo(freq, dur):
    t = t_(dur)
    x = np.sin(2 * np.pi * freq * t) + 0.3 * np.sin(2 * np.pi * freq * 2 * t)
    return np.tanh(1.4 * x) * np.minimum(1, t / 0.008) * np.exp(-t / 0.35) * np.minimum(1, (dur - t) / 0.04).clip(0)


def kick():
    t = t_(0.3)
    f = 50 + 100 * np.exp(-t / 0.03)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.1)


def clap():
    t = t_(0.18)
    n = bp(rng.standard_normal(len(t)), 1000, 4000)
    return n * np.exp(-t / 0.045) * 0.9


def hat():
    t = t_(0.05)
    return hp(rng.standard_normal(len(t)), 7500) * np.exp(-t / 0.014)


def shaker():
    t = t_(0.09)
    return bp(rng.standard_normal(len(t)), 5000, 11000) * np.sin(np.pi * t / 0.09) ** 2


def pad(freq, dur):
    t = t_(dur)
    x = sum(np.sin(2 * np.pi * freq * 2 ** (d / 1200) * h * t) / h ** 1.5 for d in (-6, 6) for h in (1, 2, 3))
    return x * np.minimum(1, t / 0.4) * np.minimum(1, (dur - t) / 0.4).clip(0) / 4


def musica():
    m = np.zeros((2, N))
    K, Cl, Hh, Sh = kick(), clap(), hat(), shaker()
    # la rejilla de compases vuelve a empezar justo en «jefe final» (la música entra de golpe)
    J = ACC['jefe']
    compases = [(b, b * BAR) for b in range(int(J / BAR) + 1) if b * BAR < J - 0.05]
    compases += [(b, J + b * BAR) for b in range(int((TOTAL - J) / BAR) + 2)]
    for b, t0 in compases:
        if t0 > TOTAL: break
        root, iv = CHORDS[b % 4]
        sec = seccion(t0 + 0.01)
        if sec == 0:
            continue
        for k, n in enumerate([root - 12] + [root + i for i in iv]):
            add(m, pad(midi(n), BAR + 0.3), t0, 0.05, pan=[-0.3, 0.3, -0.2, 0.2][k])
        # marimba: acordes partidos y melodía
        notas = [root + i for i in iv] + [root + 12]
        for s in range(8):
            ts = t0 + s * BEAT / 2
            if sec >= 2 or s % 2 == 0:
                add(m, marimba(midi(notas[[0, 2, 1, 3, 2, 1, 3, 2][s]] + 12)), ts, 0.10, pan=(-0.4 if s % 2 else 0.4))
        if sec >= 3:
            for s in range(4):
                n = 69 + MELO[(b * 4 + s) % 16]
                add(m, marimba(midi(n + 12), 0.6), t0 + s * BEAT, 0.075, pan=0.1)
        for beat in range(4):
            tb = t0 + beat * BEAT
            if sec == 5 or (sec >= 2 and beat in (0, 2)): add(m, K, tb, 0.46 if sec == 5 else 0.42 if sec >= 3 else 0.28)
            if sec == 5: add(m, bajo(midi(root - 36), BEAT * 0.9), tb, 0.16)
            if sec >= 3 and beat in (1, 3): add(m, Cl, tb, 0.16)
            if sec >= 1:
                for h in range(2 if sec < 4 else 4):
                    add(m, Hh if sec >= 2 else Sh, tb + h * BEAT / (2 if sec < 4 else 4), 0.05 if h % 2 == 0 else 0.032, pan=0.25)
            if sec >= 3:
                add(m, bajo(midi(root - 24 + (7 if beat == 2 else 0)), BEAT * 0.85), tb, 0.2)
    # silencio de tensión («Pero falta uno…») y vuelta de golpe con el jefe final
    t1, t2 = T_SIL, ACC['jefe']
    i0, i1 = int((t1 - 1.2) * SR), int(t1 * SR)
    r = np.ones(N); r[i0:i1] = np.linspace(1, 0, i1 - i0); r[i1:int(t2 * SR)] = 0
    # ganchos a mitad de vídeo: la música baja de golpe (corte que llama la atención) y vuelve con la ronda
    for g0, g1 in GANCHOS:
        a0, a1, b1 = int(g0 * SR), int((g0 + 0.08) * SR), int(g1 * SR)
        r[a0:a1] = np.minimum(r[a0:a1], np.linspace(1, 0.22, a1 - a0)); r[a1:b1] = np.minimum(r[a1:b1], 0.22)
        b2 = min(N, b1 + int(0.5 * SR)); r[b1:b2] = np.minimum(r[b1:b2], np.linspace(0.22, 1, b2 - b1))
    m *= r
    f0 = int((TOTAL - 4) * SR)
    m[:, f0:] *= np.linspace(1, 0, N - f0) ** 1.5
    m[:, :int(0.3 * SR)] *= np.linspace(0, 1, int(0.3 * SR))
    return m


# ------------------------------------------------------------------ efectos
def whoosh(dur=0.7):
    t = t_(dur)
    n = rng.standard_normal(len(t))
    out = np.zeros_like(n); blk = 512; zi = None
    for i in range(0, len(n), blk):
        u = i / len(n)
        fc = 400 + 3600 * np.exp(-((u - 0.45) / 0.25) ** 2)
        b, a = butter(2, [fc * 0.55, fc * 1.6], btype='band', fs=SR)
        if zi is None: zi = np.zeros(max(len(a), len(b)) - 1)
        out[i:i + blk], zi = lfilter(b, a, n[i:i + blk], zi=zi)
    return out * np.exp(-((t / dur - 0.45) / 0.3) ** 2) * 0.9


def pop(tono=0.5):
    t = t_(0.13)
    f = (300 + 300 * tono) + 700 * np.exp(-t / 0.018)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.035)


def ding():
    t = t_(1.2)
    x = sum(a * np.sin(2 * np.pi * 1568 * r * t) * np.exp(-t / d) for r, a, d in [(1, 1, 0.45), (2.76, 0.35, 0.2), (0.5, 0.3, 0.5)])
    x2 = sum(a * np.sin(2 * np.pi * 2093 * r * t) * np.exp(-t / d) for r, a, d in [(1, 1, 0.45), (2.76, 0.3, 0.2)])
    return (x + np.concatenate([np.zeros(int(0.09 * SR)), x2])[: len(t)]) * 0.35


def hexes(n, dur):
    n = int(min(max(n, 3), 45))
    out = np.zeros(int((dur + 0.2) * SR))
    for k in range(n):
        tk = dur * k / max(1, n - 1)
        t = t_(0.04)
        x = np.sin(2 * np.pi * (1400 + 900 * k / n) * t) * np.exp(-t / 0.008)
        i = int(tk * SR); out[i:i + len(x)] += x[: len(out) - i]
    return out * 0.5


def boing():
    t = t_(0.55)
    f = 180 + 120 * np.sin(2 * np.pi * 9 * t) * np.exp(-t / 0.25)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.22) * 0.8


def buzzer():
    t = t_(0.55)
    x = np.sign(np.sin(2 * np.pi * 110 * t)) * 0.5 + np.sign(np.sin(2 * np.pi * 116.5 * t)) * 0.5
    return lp(x, 1800) * np.minimum(1, t / 0.01) * np.minimum(1, (0.55 - t) / 0.06).clip(0) * 0.45


def stamp():
    t = t_(0.5)
    f = 60 + 80 * np.exp(-t / 0.03)
    return np.tanh(2 * (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.12) + lp(rng.standard_normal(len(t)), 2500) * np.exp(-t / 0.03) * 0.6)) * 0.8


def sweep():
    t = t_(0.9)
    u = t / 0.9
    n = bp(rng.standard_normal(len(t)), 800, 6000) * np.sin(np.pi * u) ** 2
    f = 300 * 2 ** (u * 3)
    return n * 0.6 + np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * u) * 0.2


def riser(dur=0.8):
    t = t_(dur)
    u = t / dur
    return (hp(rng.standard_normal(len(t)), 1500) * u ** 2 * 0.3 + np.sin(2 * np.pi * np.cumsum(200 * 2 ** (u * 2.5)) / SR) * u ** 1.5 * 0.2)


def hit():
    t = t_(1.2)
    f = 42 + 80 * np.exp(-t / 0.07)
    boom = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.35)
    return np.tanh(1.6 * (boom + lp(rng.standard_normal(len(t)), 2000) * np.exp(-t / 0.08) * 0.5)) * 0.8


def shimmer():
    out = np.zeros(int(2.2 * SR))
    for k, n in enumerate([72, 76, 79, 84, 88, 91, 96]):
        x = marimba(midi(n), 0.8) * 0.6
        i = int(k * 0.11 * SR); out[i:i + len(x)] += x
    return out * 0.6


def equis():
    t = t_(0.18)
    return np.sign(np.sin(2 * np.pi * 220 * t)) * np.exp(-t / 0.06) * 0.3


def fanfarria():
    out = np.zeros(int(2.4 * SR))
    for k, (n, d) in enumerate([(67, 0.15), (72, 0.15), (76, 0.15), (79, 1.6)]):
        t = t_(d + 0.3)
        f = midi(n)
        x = sum(np.sign(np.sin(2 * np.pi * f * h * t)) / h ** 1.3 for h in (1, 2)) * np.minimum(1, t / 0.02) * np.exp(-t / (0.25 if d < 1 else 0.9))
        x = lp(x, 3500)
        i = int(sum(dd for _, dd in [(67, 0.15), (72, 0.15), (76, 0.15)][:k]) * SR); out[i:i + len(x)] += x[: len(out) - i]
    return out * 0.35


def click():
    t = t_(0.05)
    return hp(rng.standard_normal(len(t)), 2000) * np.exp(-t / 0.006) * 0.8


GEN = {
    'whoosh': (lambda e: whoosh(), 0.22), 'pop': (lambda e: pop(e.get('tono', 0.5)), 0.28), 'ding': (lambda e: ding(), 0.26),
    'hexes': (lambda e: hexes(e.get('n', 10), e.get('dur', 0.8)), 0.16), 'boing': (lambda e: boing(), 0.3), 'buzzer': (lambda e: buzzer(), 0.3),
    'stamp': (lambda e: stamp(), 0.35), 'sweep': (lambda e: sweep(), 0.3), 'riser': (lambda e: riser(), 0.3), 'hit': (lambda e: hit(), 0.42),
    'shimmer': (lambda e: shimmer(), 0.25), 'equis': (lambda e: equis(), 0.3), 'fanfare': (lambda e: fanfarria(), 0.4), 'click': (lambda e: click(), 0.5),
}


def efectos():
    fx = np.zeros((2, N))
    for k, e in enumerate(EV):
        g, v = GEN[e['tipo']]
        add(fx, g(e), e['t'], v * e.get('vol', 1), pan=((k * 37) % 7 - 3) / 14)
    return fx


# ------------------------------------------------------------------ voz
# Cadena de locutor: quita graves sucios, da presencia, suaviza las eses y comprime un poco.
VOZ_FX = ('highpass=f=80,equalizer=f=180:t=q:w=1:g=1.5,equalizer=f=3500:t=q:w=1.2:g=2.5,'
          'deesser=i=0.35,acompressor=threshold=-20dB:ratio=3:attack=5:release=90:makeup=2')


def lee_wav(path, fx=None):
    tmp = path + '.48k.wav'
    af = ['-af', fx] if fx else []
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', path, *af, '-ac', '1', '-ar', str(SR), tmp], check=True)
    with wave.open(tmp) as w:
        x = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float64) / 32768
    os.remove(tmp)
    return x


def voz():
    v = np.zeros((2, N))
    for s in LIN['segs']:
        x = lee_wav(os.path.join(HERE, 'audio', s['audio']), VOZ_FX)
        hab = np.abs(x) > 0.02  # todas las frases al mismo volumen (RMS de lo hablado ≈ -18 dBFS)
        if hab.any():
            x = x * (0.125 / (np.sqrt((x[hab] ** 2).mean()) + 1e-9))
        x = np.tanh(x * 1.1) / np.tanh(1.1)  # limitador suave
        pan = 0.0 if s['q'] == 'n' else (0.12 if s['q'] != 'mx' else -0.08)
        add(v, x, s['t0'], 1.0 if s['q'] == 'n' else 0.92, pan=pan)
    return v


def envolvente(v):
    e = np.abs(v).mean(0)
    k = int(0.3 * SR)
    ker = np.hanning(k); ker /= ker.sum()
    e = np.convolve(e, ker, mode='same')
    return np.clip(e / (np.percentile(e[e > 1e-4], 60) + 1e-9), 0, 1)


if __name__ == '__main__':
    os.makedirs(os.path.join(HERE, 'salida'), exist_ok=True)
    print('música…'); m = musica()
    print('efectos…'); fx = efectos()
    print('voz…'); v = voz()
    duck = 1 - 0.6 * envolvente(v)
    mix = m * duck * 0.32 + fx * 0.6 + v * 1.0
    pico = np.abs(mix).max()
    mix = mix / max(pico, 1e-9) * 0.89
    out = os.path.join(HERE, 'salida', 'mezcla.wav')
    with wave.open(out, 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((mix.T * 32767).astype(np.int16).tobytes())
    print('guardado', out, f'{TOTAL:.1f} s')
