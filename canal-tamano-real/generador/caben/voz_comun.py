"""Piezas comunes de los motores de voz (voz_cbx.py con Chatterbox, voz_qwen.py con Qwen3-TTS).

- Whisper comprueba cada toma (¿dice lo que pone el guion?) y da el tiempo de cada palabra.
- Los tiempos se alinean con las palabras del guion: sirven para subtítulos y animaciones.
- «boca» es la envolvente por fotograma que mueve las caras.
"""
import difflib, os, re, subprocess, tempfile, unicodedata
import numpy as np
import soundfile as sf
import librosa

SR = 24000
FPS = 30


def norm(w):
    w = unicodedata.normalize('NFD', w.lower())
    w = ''.join(c for c in w if unicodedata.category(c) != 'Mn')
    return re.sub(r'[^a-z0-9ñ]', '', w)


def silabas(w):
    return max(1, len(re.findall(r'[aeiouy]+', norm(w))))


class Oido:
    """Whisper que no escribe cifras (el guion pone los números con letras, así se pueden comparar)."""

    def __init__(self, modelo='medium'):
        from faster_whisper import WhisperModel
        self.asr = WhisperModel(modelo, device='cpu', compute_type='int8', cpu_threads=os.cpu_count() or 4)
        tk = self.asr.hf_tokenizer
        self.sin_cifras = [-1] + [i for i in range(tk.get_vocab_size())
                                  if re.search(r'[0-9%²$€]', tk.id_to_token(i) or '')]

    def escucha(self, a, lang, sr=SR):
        x = librosa.resample(a.astype(np.float32), orig_sr=sr, target_sr=16000)
        segs, _ = self.asr.transcribe(x, language=lang, word_timestamps=True, beam_size=5, vad_filter=False,
                                      suppress_tokens=self.sin_cifras)
        return [(w.word.strip(), float(w.start), float(w.end)) for s in segs for w in s.words if norm(w.word)]


def parecido(toks, oidas):
    """Parecido letra a letra entre el texto y lo que se oye (tolera «neighbour» por «neighbor»)."""
    a = ''.join(norm(t) for t in toks)
    b = ''.join(norm(w) for w, _, _ in oidas)
    return difflib.SequenceMatcher(None, a, b, autojunk=False).ratio()


def recorta(a, thr=0.01):
    idx = np.where(np.abs(a) > thr)[0]
    if len(idx) == 0:
        return a, 0
    i0, i1 = max(0, idx[0] - int(0.03 * SR)), min(len(a), idx[-1] + int(0.08 * SR))
    return a[i0:i1], i0


def reparte(toks, t0, t1):
    pesos = [silabas(w) + 0.35 for w in toks]
    tot = sum(pesos) or 1
    out, t = [], t0
    for p in pesos:
        d = (t1 - t0) * p / tot
        out.append((t, t + d * 0.94))
        t += d
    return out


def alinea(toks, oidas, dur):
    """Tiempo de cada palabra del guion a partir de lo que oyó Whisper."""
    a = [norm(t) for t in toks]
    b = [norm(w) for w, _, _ in oidas]
    tiempos = [None] * len(toks)
    for blk in difflib.SequenceMatcher(None, a, b, autojunk=False).get_matching_blocks():
        for k in range(blk.size):
            _, t0, t1 = oidas[blk.b + k]
            tiempos[blk.a + k] = (t0, t1)
    # huecos sin emparejar: repartir entre los vecinos
    k = 0
    while k < len(toks):
        if tiempos[k] is None:
            j = k
            while j < len(toks) and tiempos[j] is None:
                j += 1
            t0 = tiempos[k - 1][1] if k > 0 else 0.0
            t1 = tiempos[j][0] if j < len(toks) else dur
            if t1 - t0 < 0.08 * (j - k):
                t1 = min(dur, t0 + 0.18 * (j - k))
            for q, tt in zip(range(k, j), reparte(toks[k:j], t0, t1)):
                tiempos[q] = tt
            k = j
        else:
            k += 1
    # monotonía
    for k in range(1, len(tiempos)):
        if tiempos[k][0] < tiempos[k - 1][0]:
            tiempos[k] = (tiempos[k - 1][0], max(tiempos[k - 1][0], tiempos[k][1]))
    return tiempos


def tono_mediano(a):
    """Tono (F0) mediano en Hz de las partes con voz."""
    f0 = librosa.yin(a, fmin=60, fmax=420, sr=SR, frame_length=1024, hop_length=256)
    rms = librosa.feature.rms(y=a, frame_length=1024, hop_length=256)[0][: len(f0)]
    return float(np.median(f0[: len(rms)][rms > np.percentile(rms, 40)]))


def viveza(a, texto):
    """Cuánto «vive» una toma: variación de la melodía (semitonos) y ritmo (letras por segundo)."""
    try:
        f0 = librosa.yin(a, fmin=70, fmax=420, sr=SR, frame_length=1024, hop_length=256)
        rms = librosa.feature.rms(y=a, frame_length=1024, hop_length=256)[0][: len(f0)]
        f0 = f0[: len(rms)][rms > np.percentile(rms, 40)]
        st = 12 * np.log2(f0 / np.median(f0))
        mel = float(np.std(st[np.abs(st) < 12]))
    except Exception:
        mel = 0.0
    ritmo = len(texto) / max(0.5, len(a) / SR)
    return mel + 0.15 * ritmo


def acelera(a, vel, st=0.0):
    """Más ritmo sin cambiar el tono (Rubber Band, motor R3). Con «st», además sube el tono esos semitonos
    conservando los formantes (la voz suena más clara, no a ardilla)."""
    if abs(vel - 1) < 1e-3 and abs(st) < 1e-3:
        return a
    with tempfile.TemporaryDirectory() as d:
        i, o = os.path.join(d, 'i.wav'), os.path.join(d, 'o.wav')
        sf.write(i, a, SR)
        tono = [f'-p{st}', '-F'] if abs(st) >= 1e-3 else []
        subprocess.run(['rubberband', '-q', '-3', f'-T{vel}', *tono, i, o], check=True, capture_output=True)
        b, _ = sf.read(o, dtype='float32')
    return b


def boca(a):
    f = SR // FPS
    n = int(np.ceil(len(a) / f))
    x = np.pad(a, (0, n * f - len(a)))
    rms = np.sqrt((x.reshape(n, f) ** 2).mean(1))
    m = np.percentile(rms, 95) + 1e-6
    return [round(float(min(1.0, v / m)), 2) for v in rms]
