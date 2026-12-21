"""Narrador con Qwen3-TTS (Apache 2.0, sin conexión): voz diseñada con palabras, sin clonar a nadie.

Uso:
  PYTHONPATH=/opt/qwpk /opt/cbx/bin/python caben/refs_qwen.py                     # una vez: diseña la voz
  PROYECTO=perdido PYTHONPATH=/opt/qwpk /opt/cbx/bin/python caben/voz_qwen.py [ids...]

Instalación (una vez; reutiliza el PyTorch de /opt/cbx, transformers aparte para no romper Chatterbox):
  uv pip install --python /opt/cbx/bin/python --target /opt/qwpk --no-deps qwen-tts==0.1.1 \\
      transformers==4.57.3 accelerate==1.12.0 'tokenizers>=0.22,<0.23' 'huggingface-hub>=0.34,<1.0' sox
  Modelos Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign y -Base en /opt/qwm/<nombre> (o QWEN_MODELOS);
  se bajan con HF_HUB_DISABLE_XET=1 y huggingface_hub.snapshot_download.

Solo hace los segmentos cuyas voces están en guion.json → "voces_qwen" (el narrador); los personajes
con acento siguen con voz_cbx.py (Chatterbox). Escribe en el mismo audio/voz.json, así que el resto no cambia.
- El modelo Base copia la voz diseñada (refs/<ref>.wav + <ref>.txt, modo ICL): mismo timbre en todo el vídeo.
- Cada segmento se dice de una vez (la entonación fluye entre frases y pone sus propias pausas).
- Whisper comprueba cada toma; si se come o se inventa algo, se repite (hasta INTENTOS) y se queda la mejor.
- "vel" acelera sin cambiar el tono y "st" sube el tono en semitonos conservando los formantes (Rubber Band R3);
  "tono_min" (Hz) sube un poco más las frases que queden por debajo, para que ninguna suene grave.
- Va de LOTE en LOTE segmentos: en CPU rinde más.
"""
import json, os, re, sys, time
import numpy as np
import soundfile as sf
import torch

os.environ.setdefault('HF_HUB_DISABLE_XET', '1')
torch.set_num_threads(os.cpu_count() or 4)
from qwen_tts import Qwen3TTSModel  # noqa: E402
from voz_comun import SR, Oido, parecido, recorta, alinea, acelera, boca, tono_mediano  # noqa: E402

HERE = os.path.dirname(os.path.abspath(__file__))
PROY = os.path.abspath(os.environ.get('PROYECTO', HERE))
G = json.load(open(os.path.join(PROY, 'guion.json')))
VOCES = G.get('voces_qwen', {})
OUT = os.path.join(PROY, 'audio')
os.makedirs(OUT, exist_ok=True)
REFS = os.path.join(HERE, 'refs')
MODELOS = os.environ.get('QWEN_MODELOS', '/opt/qwm')
BASE = os.path.join(MODELOS, 'Qwen3-TTS-12Hz-1.7B-Base')
if not os.path.isdir(BASE):
    BASE = 'Qwen/Qwen3-TTS-12Hz-1.7B-Base'
MOTOR = 'qwen3-tts'
IDIOMA = {'es': 'Spanish', 'en': 'English', 'fr': 'French', 'it': 'Italian', 'de': 'German', 'pt': 'Portuguese'}
LOTE = 2
INTENTOS = 3
ACEPTA = 0.9
FPS_CODEC = 12.5  # el códec de Qwen3-TTS da 12,5 pasos por segundo de audio

print('cargando modelos…', flush=True)
TTS = Qwen3TTSModel.from_pretrained(BASE, device_map="cpu", dtype=torch.bfloat16)  # bf16: la mitad de memoria (y AMX)
OIDO = Oido()
_prompt = {}


def prompt(ref):
    if ref not in _prompt:
        texto = open(os.path.join(REFS, ref + '.txt')).read().strip()
        _prompt[ref] = TTS.create_voice_clone_prompt(ref_audio=os.path.join(REFS, ref + '.wav'), ref_text=texto)
    return _prompt[ref]


def tomas(segs, seed):
    """Una toma de cada segmento del lote (todos con la misma voz)."""
    v = VOCES[segs[0]['q']]
    textos = [s['texto'] for s in segs]
    # Tope de duración: si el modelo no para, que no se pase horas generando.
    tope = int((max(len(t) for t in textos) / 8 + 4) * FPS_CODEC)
    torch.manual_seed(seed)
    ws, sr = TTS.generate_voice_clone(text=textos, language=[IDIOMA[v.get('lang', 'es')]] * len(segs),
                                      voice_clone_prompt=prompt(v['ref']) * len(segs), max_new_tokens=tope)
    assert sr == SR, sr
    return [np.asarray(w, dtype=np.float32) for w in ws]


def juzga(a, s):
    toks = re.findall(r'\S+', s['texto'])
    lang = VOCES[s['q']].get('lang', 'es')
    oidas = OIDO.escucha(a, lang)
    p = parecido(toks, oidas)
    if len(a) / SR > max(0.8, len(s['texto']) / 13.0) * 2.2 + 1.0:  # se ha ido por las ramas
        p -= 0.3
    if oidas:  # corta lo que suene después de la última palabra (respiraciones, ruidos)
        a = a[:min(len(a), int((oidas[-1][2] + 0.3) * SR))]
    return p, a, oidas


def termina(s, p, a, oidas, n):
    v = VOCES[s['q']]
    toks = re.findall(r'\S+', s['texto'])
    a, i0 = recorta(a)
    off = i0 / SR
    oidas = [(w, max(0.0, t0 - off), max(0.0, t1 - off)) for w, t0, t1 in oidas]
    tiempos = alinea(toks, oidas, len(a) / SR)
    vel, st = v.get('vel', 1.0), v.get('st', 0.0)
    real = st
    if v.get('tono_min'):  # suelo de tono: ninguna frase suena grave (sube como mucho 2 semitonos más)
        f0 = tono_mediano(a) * 2 ** (st / 12)
        real = round(st + min(2.0, max(0.0, 12 * np.log2(v['tono_min'] / f0))), 2)
    a = acelera(a, vel, real)
    pico = np.abs(a).max()
    if pico > 0:
        a = a * (0.9 / pico)
    f = f"{s['id']}.wav"
    sf.write(os.path.join(OUT, f), a, SR)
    return {'id': s['id'], 'archivo': f, 'dur': round(len(a) / SR, 3),
            'palabras': [{'t0': round(t0 / vel, 3), 't1': round(t1 / vel, 3)} for t0, t1 in tiempos],
            'boca': boca(a), 'motor': MOTOR, 'ref': v['ref'], 'vel': vel, 'st': st, 'st_real': real,
            'tono_min': v.get('tono_min'), 'calidad': [f'{p:.2f}/{n}'],
            'texto': s['texto'], 'q': s['q']}


if __name__ == '__main__':
    solo = set(sys.argv[1:])
    vj = os.path.join(OUT, 'voz.json')
    prev = {x['id']: x for x in json.load(open(vj))['segs']} if os.path.exists(vj) else {}

    def hecho(s):
        x, v = prev.get(s['id']), VOCES[s['q']]
        return bool(x) and x.get('motor') == MOTOR and x.get('ref') == v['ref'] and x.get('vel') == v.get('vel', 1.0) \
            and x.get('st') == v.get('st', 0.0) and x.get('tono_min') == v.get('tono_min') \
            and x.get('texto') == s['texto'] and x.get('q') == s['q']

    orden = {s['id']: n for n, s in enumerate(G['segmentos'])}
    falta = [s for s in G['segmentos'] if s['q'] in VOCES and (s['id'] in solo if solo else not hecho(s))]
    mejor = {}  # id → (parecido, audio, oídas, intentos)
    t_ini = time.time()
    for intento in range(INTENTOS):
        pend = [s for s in falta if s['id'] not in mejor or mejor[s['id']][0] < ACEPTA]
        # lotes de la misma voz y de largo parecido (menos relleno)
        pend.sort(key=lambda s: (s['q'], len(s['texto'])))
        for i in range(0, len(pend), LOTE):
            lote = [s for s in pend[i:i + LOTE] if s['q'] == pend[i]['q']]
            resto = [s for s in pend[i:i + LOTE] if s['q'] != pend[i]['q']]
            for grupo in (lote, *[[s] for s in resto]):
                t0 = time.time()
                for s, a in zip(grupo, tomas(grupo, orden[grupo[0]['id']] * 10 + intento)):
                    p, a, oidas = juzga(a, s)
                    if s['id'] not in mejor or p > mejor[s['id']][0]:
                        mejor[s['id']] = (p, a, oidas, intento + 1)
                    else:
                        mejor[s['id']] = mejor[s['id']][:3] + (intento + 1,)
                    if mejor[s['id']][0] >= ACEPTA or intento == INTENTOS - 1:
                        r = termina(s, *mejor[s['id']])
                        prev[s['id']] = r
                        segs = [prev[x['id']] for x in G['segmentos'] if x['id'] in prev]
                        json.dump({'segs': segs}, open(vj, 'w'), ensure_ascii=False)  # guarda tras cada segmento
                        print(f"{s['id']:5s} {s['q']:3s} {r['dur']:6.2f} s  [{r['calidad'][0]}]  "
                              f"{s['texto'][:50]}", flush=True)
                print(f'   lote de {len(grupo)} en {time.time() - t0:4.0f} s', flush=True)
    segs = [prev[x['id']] for x in G['segmentos'] if x['id'] in prev]
    print('total voz', round(sum(x['dur'] for x in segs), 1), 's en', round((time.time() - t_ini) / 60, 1), 'min')
