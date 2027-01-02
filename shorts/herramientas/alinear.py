"""Tiempos por palabra de una voz ya grabada (alineado forzado con pocketsphinx, sin red ni créditos).

Lo usa voz_elevenlabs.py con LINEAS=<carpeta>: cuando la voz viene de otro servicio que no da tiempos por palabra
(por ejemplo la voz de vidIQ, una pista por frase). Se alinea frase por frase: con frases cortas falla mucho menos.
Medido contra los tiempos exactos de ElevenLabs en el Turco: error mediano 0.03 s por palabra.
Si una palabra no está en el diccionario, añádela a EXTRA con sus fonemas (ARPAbet) o a NUM si es un número.
"""
import os
import re

import numpy as np
from pocketsphinx import Decoder, get_model_path

NUM = {'thirtytwo': 'thirty two', 'thirtyfive': 'thirty five', 'twentyfive': 'twenty five', 'teneuro': 'ten euro', 'thirtyone': 'thirty one', 'seventyfive': 'seventy five', 'fiftyfifty': 'fifty fifty', '1930s': 'nineteen thirties', '1769': 'seventeen sixty nine', '1690s': 'sixteen nineties', 'redhanded': 'red handed', '1974': 'nineteen seventy four', '1944': 'nineteen forty four',
       '1945': 'nineteen forty five', '29': 'twenty nine', '235': 'two thirty five'}
EXTRA = {'oktoberfest': 'AA K T OW B ER F EH S T', 'mapmakers': 'M AE P M EY K ER Z', 'agloe': 'AE G L OW', 'unluckily': 'AH N L AH K AH L IY',
         'kempelen': 'K EH M P AH L AH N', "magician's": 'M AH JH IH SH AH N Z',
         'hiroo': 'HH IH R OW', 'onoda': 'OW N OW D AH', 'jun': 'JH UH N',
         "wrestler's": 'R EH S L ER Z', 'farts': 'F AA R T S', 'eightyton': 'EY T IY T AH N'}
_m = get_model_path('en-us')
_dic = set(l.split()[0] for l in open(os.path.join(_m, 'cmudict-en-us.dict')))


def norm(w):
    return re.sub(r"[^a-z0-9']", '', w.lower().replace('’', "'"))


def _decoder(beam):
    d = Decoder(hmm=os.path.join(_m, 'en-us'), dict=os.path.join(_m, 'cmudict-en-us.dict'), loglevel='FATAL',
                beam=beam, wbeam=beam * 1e20, pbeam=beam)
    for w, ph in EXTRA.items():
        if w not in _dic:
            d.add_word(w, ph, True)
    return d


def alinear(x, palabras, sr=16000):
    """x: audio mono float a 16 kHz con una frase; palabras: la frase tal cual (con puntuación).
    Devuelve [(palabra, inicio, fin)] en segundos desde el principio de x."""
    toks, idx = [], []
    for i, p in enumerate(palabras):
        for w in NUM.get(norm(p), norm(p)).split():
            if w not in _dic and w not in EXTRA:
                raise SystemExit(f'palabra sin pronunciación: {w} (añádela a EXTRA en alinear.py)')
            toks.append(w)
            idx.append(i)
    raw = (np.clip(x, -1, 1) * 32767).astype(np.int16).tobytes()
    for beam in (1e-100, 1e-140):
        d = _decoder(beam)
        d.set_align_text(' '.join(toks))
        d.start_utt()
        d.process_raw(raw, full_utt=True)
        d.end_utt()
        seg = d.seg()
        if seg is None:
            continue
        segs = [(s.word, s.start_frame / 100, (s.end_frame + 1) / 100) for s in seg]
        segs = [s for s in segs if s[0] not in ('<s>', '</s>', '<sil>', '[NOISE]')]
        if len(segs) == len(toks):
            break
    else:
        raise SystemExit('no se pudo alinear: ' + ' '.join(palabras))
    res = []
    for i, p in enumerate(palabras):
        ss = [s for s, k in zip(segs, idx) if k == i]
        res.append((p, ss[0][1], ss[-1][2]))
    return res
