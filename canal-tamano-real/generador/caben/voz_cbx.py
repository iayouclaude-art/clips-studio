"""Voces naturales del vídeo «¿Cuántos países caben dentro de México?» con Chatterbox (MIT, sin conexión).

Uso:
  /opt/voz/venv/bin/python caben/refs_kokoro.py           # una vez: timbres sintéticos (inglés, francés, italiano…)
  /opt/cbx/bin/python caben/refs_acentos.py <datos>       # una vez: acentos de cada país + narrador
  /opt/cbx/bin/python caben/voz_cbx.py [ids...]           # voces → caben/audio/<id>.wav + voz.json
  PROYECTO=estados /opt/cbx/bin/python caben/voz_cbx.py    # otro vídeo: estados/guion.json → estados/audio

Cada personaje usa la referencia y el idioma de guion.json → "voces_cbx" (México con acento
mexicano, Argentina rioplatense, España castellano, Austria con acento alemán…).

Sustituye a voz.py (Kokoro) y produce los mismos archivos, así que el resto no cambia:
- Chatterbox copia el timbre y el acento de la referencia (caben/refs/*.wav) y pone la entonación
  y la expresividad.
- Cada frase se comprueba con Whisper: si se come palabras o se inventa algo, se repite (hasta
  INTENTOS veces) y se queda la mejor toma.
- Los tiempos de cada palabra salen de Whisper, alineados con el texto del guion. Sirven para los
  subtítulos y para anclar las animaciones.
- A los personajes se les sube el tono con remuestreo (voz de dibujo animado, un poco más rápida).
- "tomas": N hace N tomas buenas de cada frase y se queda la más viva (más melodía y ritmo).
- "vel": acelera la voz sin cambiar el tono (Rubber Band R3), como un narrador de curiosidades.
"""
import subprocess, tempfile
import difflib, json, os, re, sys, time, unicodedata
from fractions import Fraction
import numpy as np
import soundfile as sf
import torch
import librosa
from scipy.signal import resample_poly

# Los pesos se descargan de huggingface.co la primera vez (por HTTP normal, sin Xet).
os.environ.setdefault('HF_HUB_DISABLE_XET', '1')
if os.path.isdir(os.path.expanduser('~/.cache/huggingface/hub/models--ResembleAI--chatterbox')):
    os.environ.setdefault('HF_HUB_OFFLINE', '1')
torch.set_num_threads(os.cpu_count() or 4)
from chatterbox.mtl_tts import ChatterboxMultilingualTTS  # noqa: E402
from faster_whisper import WhisperModel  # noqa: E402

HERE = os.path.dirname(os.path.abspath(__file__))
# Carpeta del vídeo (guion.json + audio/): por defecto este mismo (caben); PROYECTO=estados para otro.
PROY = os.path.abspath(os.environ.get('PROYECTO', HERE))
G = json.load(open(os.path.join(PROY, 'guion.json')))
OUT = os.path.join(PROY, 'audio')
os.makedirs(OUT, exist_ok=True)
REFS = os.path.join(HERE, 'refs')
SR = 24000
FPS = 30
INTENTOS = 3
ACEPTA = 0.9
MAXC = 170
PAUSA = {'…': 0.38, '.': 0.28, '?': 0.3, '!': 0.26, ':': 0.2}
# El narrador «de curiosidades» deja más aire entre frases (suspense).
PAUSA_N = {'…': 0.55, '.': 0.36, '?': 0.42, '!': 0.32, ':': 0.3}
# Expresividad: el narrador, enérgico pero claro; los personajes, más exagerados.
# (exageración, cfg) por defecto de los personajes; cada voz puede cambiarlos con "ex" y "cfg".
# Un cfg alto conserva el acento de la referencia.
EXA_PERSONAJE = (0.75, 0.5)
# Parte del cambio de tono del guion que se aplica (el remuestreo también acelera).
TONO = 0.55

print('cargando modelos…', flush=True)
TTS = ChatterboxMultilingualTTS.from_pretrained('cpu')
ASR = WhisperModel('medium', device='cpu', compute_type='int8', cpu_threads=os.cpu_count() or 4)
_cond = {}
# El guion escribe los números con letras: se impide que Whisper escriba cifras para poder comparar.
_tk = ASR.hf_tokenizer
SIN_CIFRAS = [-1] + [i for i in range(_tk.get_vocab_size()) if re.search(r'[0-9%²$€]', _tk.id_to_token(i) or '')]


def norm(w):
    w = unicodedata.normalize('NFD', w.lower())
    w = ''.join(c for c in w if unicodedata.category(c) != 'Mn')
    return re.sub(r'[^a-z0-9ñ]', '', w)


def silabas(w):
    return max(1, len(re.findall(r'[aeiouy]+', norm(w))))


def condiciona(ref, ex):
    if _cond.get('k') != (ref, ex):
        TTS.prepare_conditionals(os.path.join(REFS, ref + '.wav'), exaggeration=ex)
        _cond['k'] = (ref, ex)


def escucha(a, lang):
    x = librosa.resample(a.astype(np.float32), orig_sr=SR, target_sr=16000)
    segs, _ = ASR.transcribe(x, language=lang, word_timestamps=True, beam_size=5, vad_filter=False,
                                suppress_tokens=SIN_CIFRAS)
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


def toma(texto, lang, seed):
    torch.manual_seed(seed)
    w = TTS.generate(texto, language_id=lang, exaggeration=_cond['k'][1], cfg_weight=_cond['cfg'])
    return w.squeeze(0).numpy().astype(np.float32)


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


def frase(toks, v, q, seed):
    lang = v['lang']
    ex, cfg = v.get('ex', EXA_PERSONAJE[0]), v.get('cfg', EXA_PERSONAJE[1])
    condiciona(v['ref'], ex)
    _cond['cfg'] = cfg
    texto = ' '.join(toks)
    esperado = max(0.8, len(texto) / 13.0)
    tomas = v.get('tomas', 1)
    cands = []
    for i in range(INTENTOS + tomas - 1):
        a = toma(texto, lang, seed * 7 + i)
        oidas = escucha(a, lang)
        p = parecido(toks, oidas)
        dur = len(a) / SR
        if dur > esperado * 2.2 + 1.0:  # se ha ido por las ramas
            p -= 0.3
        if oidas:  # corta lo que suene después de la última palabra (respiraciones, ruidos)
            fin = min(len(a), int((oidas[-1][2] + 0.3) * SR))
            a = a[:fin]
        cands.append((p, viveza(a, texto) if tomas > 1 else 0.0, a, oidas))
        if sum(c[0] >= ACEPTA for c in cands) >= tomas:
            break
    buenas = [c for c in cands if c[0] >= ACEPTA]
    p, viv, a, oidas = max(buenas, key=lambda c: c[1]) if buenas else max(cands, key=lambda c: c[0])
    a, i0 = recorta(a)
    off = i0 / SR
    oidas = [(w, max(0.0, t0 - off), max(0.0, t1 - off)) for w, t0, t1 in oidas]
    return a, alinea(toks, oidas, len(a) / SR), p, len(cands)


def acelera(a, vel):
    """Más ritmo sin cambiar el tono (Rubber Band, motor R3)."""
    if abs(vel - 1) < 1e-3:
        return a
    with tempfile.TemporaryDirectory() as d:
        i, o = os.path.join(d, 'i.wav'), os.path.join(d, 'o.wav')
        sf.write(i, a, SR)
        subprocess.run(['rubberband', '-q', '-3', f'-T{vel}', i, o], check=True, capture_output=True)
        b, _ = sf.read(o, dtype='float32')
    return b


def tono(a, tiempos, st):
    r = 2 ** (st * TONO / 12)
    if abs(r - 1) < 1e-3:
        return a, tiempos
    fr = Fraction(1 / r).limit_denominator(60)
    a = resample_poly(a, fr.numerator, fr.denominator).astype(np.float32)
    return a, [(t0 / r, t1 / r) for t0, t1 in tiempos]


def boca(a):
    f = SR // FPS
    n = int(np.ceil(len(a) / f))
    x = np.pad(a, (0, n * f - len(a)))
    rms = np.sqrt((x.reshape(n, f) ** 2).mean(1))
    m = np.percentile(rms, 95) + 1e-6
    return [round(float(min(1.0, v / m)), 2) for v in rms]


def segmento(s, n):
    v = G['voces_cbx'][s['q']]
    toks = re.findall(r'\S+', s['texto'])
    # Frases completas, juntando las seguidas hasta ~MAXC letras: así la entonación fluye.
    frases, cur = [], []
    for k, w in enumerate(toks):
        cur.append(k)
        if re.search(r'[.?!…:]["»”¿¡]?$', w):
            frases.append(cur); cur = []
    if cur:
        frases.append(cur)
    largo = lambda g: sum(len(toks[k]) + 1 for k in g)
    grupos = []
    for f in frases:
        if grupos and largo(grupos[-1]) + largo(f) <= MAXC:
            grupos[-1] = grupos[-1] + f
        else:
            grupos.append(f)
    partes, palabras, t, notas = [], [None] * len(toks), 0.0, []
    for gi, g in enumerate(grupos):
        a, ts, p, ni = frase([toks[k] for k in g], v, s['q'], n * 100 + gi)
        a, ts = tono(a, ts, v.get('st', 0))
        notas.append(f'{p:.2f}/{ni}')
        for k, (w0, w1) in zip(g, ts):
            palabras[k] = {'t0': round(t + w0, 3), 't1': round(t + w1, 3)}
        partes.append(a)
        t += len(a) / SR
        pz = (PAUSA_N if s['q'] == 'n' else PAUSA).get(toks[g[-1]][-1], 0.12) if gi < len(grupos) - 1 else 0.0
        partes.append(np.zeros(int(pz * SR), dtype=np.float32))
        t += pz
    audio = np.concatenate(partes)
    vel = v.get('vel', 1.0)
    if abs(vel - 1) > 1e-3:
        audio = acelera(audio, vel)
        for w in palabras:
            if w:
                w['t0'], w['t1'] = round(w['t0'] / vel, 3), round(w['t1'] / vel, 3)
    pico = np.abs(audio).max()
    if pico > 0:
        audio = audio * (0.9 / pico)
    f = f"{s['id']}.wav"
    sf.write(os.path.join(OUT, f), audio, SR)
    return {'id': s['id'], 'archivo': f, 'dur': round(len(audio) / SR, 3), 'palabras': palabras,
            'boca': boca(audio), 'motor': 'chatterbox', 'ref': v['ref'], 'calidad': notas}


if __name__ == '__main__':
    solo = set(sys.argv[1:])
    vj = os.path.join(OUT, 'voz.json')
    prev = {x['id']: x for x in json.load(open(vj))['segs']} if os.path.exists(vj) else {}
    hecho = lambda s: (s['id'] in prev and prev[s['id']].get('ref') == G['voces_cbx'][s['q']]['ref']
                       and prev[s['id']].get('texto') == s['texto'] and prev[s['id']].get('q') == s['q'])
    t_ini = time.time()
    for n, s in enumerate(G['segmentos']):
        if (solo and s['id'] not in solo) or (not solo and hecho(s)):
            continue
        t0 = time.time()
        r = segmento(s, n)
        r['texto'], r['q'] = s['texto'], s['q']
        prev[s['id']] = r
        segs = [prev[x['id']] for x in G['segmentos'] if x['id'] in prev]
        json.dump({'segs': segs}, open(vj, 'w'), ensure_ascii=False)  # guarda tras cada segmento
        print(f"{s['id']:5s} {s['q']:3s} {r['dur']:6.2f} s  [{' '.join(r['calidad'])}]  {time.time() - t0:5.0f} s  {s['texto'][:50]}", flush=True)
    segs = [prev[x['id']] for x in G['segmentos'] if x['id'] in prev]
    print('total voz', round(sum(x['dur'] for x in segs), 1), 's en', round((time.time() - t_ini) / 60, 1), 'min')
