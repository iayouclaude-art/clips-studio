"""Genera la narración (Kokoro, varias voces) a partir de guion.txt -> out/voz.wav y out/timeline.json
Uso: python3 voz.py <carpeta_modelos> <carpeta_salida>"""
import sys, re, json, wave, subprocess, os
from concurrent.futures import ThreadPoolExecutor
M, O = sys.argv[1], sys.argv[2]; os.makedirs(O + '/l', exist_ok=True)
import soundfile as sf
from kokoro_onnx import Kokoro
K = Kokoro(M + '/kokoro-v1.0.onnx', M + '/voices-v1.0.bin'); LAT = 'es-419'
voces = {v: K.get_voice_style(v) for v in ('ef_dora', 'em_alex', 'em_santa', 'af_heart', 'af_nicole', 'bf_emma')}
def mez(a, b, x): return voces[a]*x + voces[b]*(1-x)
# voz: (timbre, velocidad, tono, acento). Fermín llegó de España: "es" pronuncia la zeta.
V = {'N': (voces['ef_dora'], .9, 1.0, LAT), 'J': (mez('ef_dora', 'af_heart', .65), .95, 1.06, LAT), 'C': (mez('ef_dora', 'bf_emma', .7), .9, .87, LAT),
     'L': (mez('ef_dora', 'af_nicole', .8), .86, 1.24, LAT), 'A': (voces['em_alex'], .88, .95, LAT), 'E': (mez('em_santa', 'em_alex', .5), .8, .88, LAT),
     'S': (voces['em_santa'], .82, .9, LAT), 'F': (voces['em_santa'], .9, 1.03, 'es')}
SR = 44100
items, img, chap = [], None, None
for l in open('guion.txt', encoding='utf8'):
    l = l.strip()
    if l.startswith('@img'): img = l.split()[1]
    elif l.startswith('## '): chap = l[3:]; items.append(('chap', chap, img))
    elif re.match(r'^[A-Z]: ', l): items.append((l[0], l[3:], img))
def syn(i):
    k, t, _ = items[i]
    if k == 'chap': return
    v, vel, p, ac = V[k]; raw = f'{O}/l/{i}r.wav'
    if os.path.exists(f'{O}/l/{i}.wav'): return            # permite repartir el trabajo y reanudar
    a, r = K.create(t, voice=v, speed=vel, lang=ac); sf.write(raw, a, r)
    f = f'rubberband=pitch={p},' if p != 1 else ''
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', raw, '-af',
        f + f'loudnorm=I=-18:TP=-2,aresample={SR}', '-ac', '1', f'{O}/l/{i}.wav'], check=True)
with ThreadPoolExecutor(2) as ex: list(ex.map(syn, range(len(items))))
out, tl, t = wave.open(f'{O}/voz.wav', 'wb'), [], 0.0
out.setnchannels(1); out.setsampwidth(2); out.setframerate(SR)
def sil(s):
    global t
    n = int(s * SR); out.writeframes(b'\0\0' * n); t += n / SR
sil(.6)
for i, (k, txt, im) in enumerate(items):
    # la imagen de un capítulo es la primera que aparece después del rótulo
    if k == 'chap':
        im = next(x[2] for x in items[i + 1:] if x[0] != 'chap')
        sil(.8); tl.append(dict(k=k, t=t, d=3.2, txt=txt, img=im)); sil(3.4); continue
    with wave.open(f'{O}/l/{i}.wav') as w: d = w.readframes(w.getnframes())
    dur = len(d) / 2 / SR; tl.append(dict(k=k, t=t, d=dur, txt=txt, img=im)); out.writeframes(d); t += dur
    sil(.55 if k == 'N' else .42)
sil(4); out.close(); json.dump(dict(total=t, items=tl), open(f'{O}/timeline.json', 'w'), ensure_ascii=False, indent=0)
print('duración', round(t / 60, 2), 'min', len(tl))
