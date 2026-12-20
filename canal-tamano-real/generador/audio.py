"""Mezcla de audio del vídeo: voz + música generada por código + efectos de sonido.

Uso: python3 audio.py            -> salida/mezcla.wav (48 kHz estéreo)
Lee web/linea.json (tiempos y archivos de voz) y audio/eventos.json (efectos, lo escribe render.js).
Toda la música y los efectos se sintetizan aquí: no hay material con derechos de terceros.
"""
import json, os, subprocess, wave
import numpy as np
from scipy.signal import butter, lfilter, sosfilt

HERE = os.path.dirname(os.path.abspath(__file__))
SR = 48000
LIN = json.load(open(os.path.join(HERE, 'web', 'linea.json')))
EV = json.load(open(os.path.join(HERE, 'audio', 'eventos.json')))
SEG = {s['id']: s for s in LIN['segs']}
TOTAL = LIN['total']
N = int(TOTAL * SR) + SR
rng = np.random.default_rng(7)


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


# ------------------------------------------------------------------ música
BPM = 96
BEAT = 60 / BPM
BAR = 4 * BEAT
# La menor: Am F C G (raíz MIDI de la octava 3)
CHORDS = [(57, [0, 3, 7]), (53, [0, 4, 7]), (60, [0, 4, 7]), (55, [0, 4, 7])]


def seccion(t):
    """Intensidad de la música según la parte del vídeo."""
    g = lambda k, key='t0': SEG[k][key]
    if t < g('groenlandia'): return 0
    if t < g('gancho'): return 1
    if t < g('pr'): return 2
    if t < g('uy') + 8: return 3
    if t < g('ar'): return 4
    if t < g('outro'): return 5
    return 1


def saw_pad(freq, dur):
    t = t_(dur)
    x = np.zeros_like(t)
    for det in (-0.12, 0.0, 0.11):
        f = freq * 2 ** (det / 12)
        ph = rng.random()
        for h in range(1, 7):
            x += np.sin(2 * np.pi * f * h * t + ph * h) / h
    env = np.minimum(1, t / 0.35) * np.minimum(1, (dur - t) / 0.5).clip(0)
    return x * env / 6


def pluck(freq, dur=0.5):
    t = t_(dur)
    x = 2 * np.abs(2 * ((freq * t) % 1) - 1) - 1  # triangular
    x += 0.3 * np.sin(2 * np.pi * freq * 2 * t)
    return x * np.exp(-t / 0.16) * np.minimum(1, t / 0.004)


def kick():
    t = t_(0.35)
    f = 48 + 90 * np.exp(-t / 0.035)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.12)


def clap():
    t = t_(0.2)
    n = bp(rng.standard_normal(len(t)), 900, 3500)
    env = np.exp(-t / 0.05) * (1 + 0.6 * (np.sin(2 * np.pi * 90 * t) > 0) * (t < 0.03))
    return n * env * 0.9


def hat(abierto=False):
    t = t_(0.18 if abierto else 0.05)
    return hp(rng.standard_normal(len(t)), 7000) * np.exp(-t / (0.06 if abierto else 0.015))


def bass(freq, dur):
    t = t_(dur)
    x = np.sin(2 * np.pi * freq * t) + 0.25 * np.sin(2 * np.pi * freq * 2 * t)
    return np.tanh(1.5 * x) * np.minimum(1, t / 0.01) * np.exp(-t / 0.5) * np.minimum(1, (dur - t) / 0.05).clip(0)


def musica():
    pad = np.zeros((2, N)); ritmo = np.zeros((2, N)); arp = np.zeros((2, N))
    K, C, Hh, Ho = kick(), clap(), hat(), hat(True)
    nbars = int(TOTAL / BAR) + 2
    for b in range(nbars):
        t0 = b * BAR
        if t0 > TOTAL: break
        root, iv = CHORDS[b % 4]
        sec = seccion(t0)
        # pad (todo el vídeo)
        for k, n in enumerate([root - 12] + [root + i for i in iv]):
            add(pad, saw_pad(midi(n), BAR + 0.5), t0, 0.16 if k == 0 else 0.10, pan=[-0.3, 0.3, -0.2, 0.2][k])
        # arpegio
        if sec >= 1:
            notas = [root + 12 + i for i in iv] + [root + 24]
            patron = [0, 1, 2, 3, 2, 1, 2, 3]
            for s in range(8):
                add(arp, pluck(midi(notas[patron[s]])), t0 + s * BEAT / 2, 0.10 if sec < 3 else 0.12, pan=(-0.45 if s % 2 else 0.45))
        # ritmo
        for beat in range(4):
            tb = t0 + beat * BEAT
            if sec >= 1 and beat in (0, 2): add(ritmo, K, tb, 0.55 if sec >= 3 else 0.32)
            if sec >= 3 and beat in (1, 3): add(ritmo, C, tb, 0.20)
            if sec >= 2:
                for h in range(2 if sec < 4 else 4):
                    add(ritmo, Hh, tb + h * BEAT / (2 if sec < 4 else 4), 0.07 if h % 2 == 0 else 0.045, pan=0.25)
            if sec >= 3:
                add(ritmo, bass(midi(root - 24), BEAT * 0.9), tb, 0.22)
        if sec >= 4 and b % 2 == 1:
            add(ritmo, Ho, t0 + 3.5 * BEAT, 0.06, pan=-0.2)
    pad = np.stack([lp(pad[0], 1400), lp(pad[1], 1400)])
    mix = pad + arp + ritmo
    # Silencio de un compás antes del número uno (tensión) y caída al entrar
    tar = SEG['ar']['t0']
    i0, i1 = int((tar - 2.4) * SR), int(tar * SR)
    ramp = np.ones(N); ramp[i0:i1] = np.linspace(1, 0.25, i1 - i0)
    mix *= ramp
    # Fundido final
    f0 = int((TOTAL - 5) * SR)
    mix[:, f0:] *= np.linspace(1, 0, N - f0) ** 1.5
    mix[:, :int(0.5 * SR)] *= np.linspace(0, 1, int(0.5 * SR))
    return mix


# ------------------------------------------------------------------ efectos
def whoosh(dur):
    dur = max(0.5, min(dur, 3.5))
    t = t_(dur)
    n = rng.standard_normal(len(t))
    # barrido de filtro por bloques
    out = np.zeros_like(n); blk = 512; zi = None
    pico = 0.42
    for i in range(0, len(n), blk):
        u = i / len(n)
        fc = 300 + 3200 * np.exp(-((u - pico) / 0.25) ** 2)
        b, a = butter(2, [fc * 0.55, fc * 1.6], btype='band', fs=SR)
        if zi is None: zi = np.zeros(max(len(a), len(b)) - 1)
        out[i:i + blk], zi = lfilter(b, a, n[i:i + blk], zi=zi)
    env = np.exp(-((t / dur - pico) / 0.28) ** 2)
    return out * env * 0.9


def pop():
    t = t_(0.12)
    f = 280 + 520 * np.exp(-t / 0.02)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.035) * 0.9


def ding():
    t = t_(1.4)
    x = sum(a * np.sin(2 * np.pi * 1320 * r * t) * np.exp(-t / d) for r, a, d in [(1, 1, 0.5), (2.76, 0.4, 0.25), (5.4, 0.2, 0.12), (0.5, 0.3, 0.6)])
    return x * np.minimum(1, t / 0.002) * 0.45


def impacto():
    t = t_(1.6)
    f = 38 + 70 * np.exp(-t / 0.08)
    boom = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.45)
    ruido = lp(rng.standard_normal(len(t)), 1800) * np.exp(-t / 0.12) * 0.6
    return np.tanh(1.6 * (boom + ruido)) * 0.85


def tick():
    t = t_(0.03)
    return np.sin(2 * np.pi * 2200 * t) * np.exp(-t / 0.006) * 0.6


def riser(dur):
    t = t_(dur)
    u = t / dur
    n = hp(rng.standard_normal(len(t)), 1500) * u ** 2 * 0.35
    f = 180 * 2 ** (u * 2.5)
    tono = np.sin(2 * np.pi * np.cumsum(f) / SR) * u ** 1.5 * 0.25
    return (n + tono) * np.minimum(1, (dur - t) / 0.03).clip(0)


def efectos():
    fx = np.zeros((2, N))
    gen = {'pop': lambda e: pop(), 'ding': lambda e: ding(), 'impacto': lambda e: impacto(), 'tick': lambda e: tick(),
           'whoosh': lambda e: whoosh(e.get('dur', 1.2)), 'riser': lambda e: riser(e.get('dur', 2.0))}
    vol = {'pop': 0.32, 'ding': 0.30, 'impacto': 0.55, 'tick': 0.25, 'whoosh': 0.30, 'riser': 0.35}
    for k, e in enumerate(EV):
        x = gen[e['tipo']](e)
        add(fx, x, e['t'], vol[e['tipo']] * e.get('vol', 1), pan=((k * 37) % 7 - 3) / 12)
    return fx


# ------------------------------------------------------------------ voz
def lee_wav(path):
    tmp = path + '.48k.wav'
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', path, '-ac', '1', '-ar', str(SR), tmp], check=True)
    with wave.open(tmp) as w:
        x = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float64) / 32768
    os.remove(tmp)
    return x


def voz():
    v = np.zeros((2, N)); hay = False
    for s in LIN['segs']:
        if not s.get('audio'): continue
        x = lee_wav(os.path.join(HERE, 'audio', s['audio']))
        add(v, x, s['t0'], 1.0); hay = True
    return v, hay


def envolvente_habla():
    """1 donde se habla (según las palabras de la línea de tiempo), suavizado: para bajar la música."""
    e = np.zeros(N)
    for s in LIN['segs']:
        for w in s['words']:
            e[int(w['t0'] * SR):int((w['t1'] + 0.15) * SR)] = 1
    k = int(0.25 * SR)
    ker = np.hanning(k); ker /= ker.sum()
    return np.convolve(e, ker, mode='same')


if __name__ == '__main__':
    os.makedirs(os.path.join(HERE, 'salida'), exist_ok=True)
    print('música…'); m = musica()
    print('efectos…'); fx = efectos()
    print('voz…'); v, hay = voz()
    duck = 1 - 0.65 * envolvente_habla()
    mix = m * duck * 0.30 + fx * 0.6 + v * 1.0
    if not hay:
        print('  (sin voz: mezcla sólo con música y efectos)')
    pico = np.abs(mix).max()
    mix = mix / max(pico, 1e-9) * 0.89
    out = os.path.join(HERE, 'salida', 'mezcla.wav')
    with wave.open(out, 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((mix.T * 32767).astype(np.int16).tobytes())
    print('guardado', out, f'{TOTAL:.1f} s')
