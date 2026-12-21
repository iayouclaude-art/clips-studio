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
- Las voces que aparecen en "voces_qwen" las hace voz_qwen.py (Qwen3-TTS) y aquí se saltan.
"""
import json, os, re, sys, time
from fractions import Fraction
import numpy as np
import soundfile as sf
import torch
from scipy.signal import resample_poly

# Los pesos se descargan de huggingface.co la primera vez (por HTTP normal, sin Xet).
os.environ.setdefault('HF_HUB_DISABLE_XET', '1')
if os.path.isdir(os.path.expanduser('~/.cache/huggingface/hub/models--ResembleAI--chatterbox')):
    os.environ.setdefault('HF_HUB_OFFLINE', '1')
torch.set_num_threads(os.cpu_count() or 4)
from chatterbox.mtl_tts import ChatterboxMultilingualTTS  # noqa: E402
from voz_comun import SR, Oido, parecido, recorta, alinea, viveza, acelera, boca  # noqa: E402

HERE = os.path.dirname(os.path.abspath(__file__))
# Carpeta del vídeo (guion.json + audio/): por defecto este mismo (caben); PROYECTO=estados para otro.
PROY = os.path.abspath(os.environ.get('PROYECTO', HERE))
G = json.load(open(os.path.join(PROY, 'guion.json')))
OUT = os.path.join(PROY, 'audio')
os.makedirs(OUT, exist_ok=True)
REFS = os.path.join(HERE, 'refs')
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
OIDO = Oido()
_cond = {}


def condiciona(ref, ex):
    if _cond.get('k') != (ref, ex):
        TTS.prepare_conditionals(os.path.join(REFS, ref + '.wav'), exaggeration=ex)
        _cond['k'] = (ref, ex)


def toma(texto, lang, seed):
    torch.manual_seed(seed)
    w = TTS.generate(texto, language_id=lang, exaggeration=_cond['k'][1], cfg_weight=_cond['cfg'])
    return w.squeeze(0).numpy().astype(np.float32)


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
        oidas = OIDO.escucha(a, lang)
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


def tono(a, tiempos, st):
    r = 2 ** (st * TONO / 12)
    if abs(r - 1) < 1e-3:
        return a, tiempos
    fr = Fraction(1 / r).limit_denominator(60)
    a = resample_poly(a, fr.numerator, fr.denominator).astype(np.float32)
    return a, [(t0 / r, t1 / r) for t0, t1 in tiempos]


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
    qwen = G.get('voces_qwen', {})  # esas voces las hace voz_qwen.py
    for n, s in enumerate(G['segmentos']):
        if s['q'] in qwen or (solo and s['id'] not in solo) or (not solo and hecho(s)):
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
