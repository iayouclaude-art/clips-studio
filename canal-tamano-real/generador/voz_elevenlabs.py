"""Alternativa de voz premium con ElevenLabs (necesita créditos en la cuenta).

Uso: python3 voz_elevenlabs.py [ids...]
Salida: audio/<id>.mp3 + audio/voz.json (mismo formato que voz_kokoro.py, con tiempos por palabra).
La voz se elige en guion.json -> "voz_elevenlabs" (id de voz de ElevenLabs).
"""
import base64, json, os, re, sys, time, urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
G = json.load(open(os.path.join(HERE, 'guion.json')))
OUT = os.path.join(HERE, 'audio')
os.makedirs(OUT, exist_ok=True)
SEGS = G['segmentos']


def llama(seg, prev_text, next_text):
    url = f"https://api.elevenlabs.io/v1/text-to-speech/{G['voz_elevenlabs']}/with-timestamps?output_format=mp3_44100_128"
    body = {'text': seg['texto'], 'model_id': 'eleven_multilingual_v2',
            'voice_settings': {'stability': 0.42, 'similarity_boost': 0.8, 'style': 0.3, 'use_speaker_boost': True},
            'previous_text': prev_text, 'next_text': next_text}
    req = urllib.request.Request(url, data=json.dumps(body).encode(), headers={'Content-Type': 'application/json'})
    for intento in range(4):
        try:
            with urllib.request.urlopen(req, timeout=120) as r:
                return json.load(r)
        except Exception as e:
            print('  reintento', intento + 1, e)
            time.sleep(3 * (intento + 1))
    raise SystemExit('ElevenLabs no respondió para ' + seg['id'])


def palabras(texto, al):
    ini, fin = al['character_start_times_seconds'], al['character_end_times_seconds']
    out = []
    for m in re.finditer(r'\S+', texto):
        out.append({'t0': round(ini[m.start()], 3), 't1': round(fin[m.end() - 1], 3)})
    return out


if __name__ == '__main__':
    solo = set(sys.argv[1:])
    vj = os.path.join(OUT, 'voz.json')
    prev = {x['id']: x for x in json.load(open(vj))['segs']} if os.path.exists(vj) else {}
    segs = []
    for i, s in enumerate(SEGS):
        if solo and s['id'] not in solo and s['id'] in prev:
            segs.append(prev[s['id']]); continue
        d = llama(s, SEGS[i - 1]['texto'] if i else '', SEGS[i + 1]['texto'] if i + 1 < len(SEGS) else '')
        f = s['id'] + '.mp3'
        open(os.path.join(OUT, f), 'wb').write(base64.b64decode(d['audio_base64']))
        al = d['alignment']
        segs.append({'id': s['id'], 'archivo': f, 'dur': round(al['character_end_times_seconds'][-1] + 0.05, 3),
                     'palabras': palabras(s['texto'], al)})
        print(s['id'], segs[-1]['dur'], 's')
    json.dump({'voz': 'elevenlabs ' + G['voz_elevenlabs'], 'segs': segs}, open(vj, 'w'), ensure_ascii=False)
