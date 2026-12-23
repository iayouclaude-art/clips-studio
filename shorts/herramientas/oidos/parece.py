# parece.py musica|efectos <pista.wav> [nombre:desde-hasta …]: a qué se parece cada tramo (segundos). Usar con /home/user/oidos/venv/bin/python
#   sin tramos, uno por toma si se le da la carpeta del vídeo:  parece.py musica out/<id>/mezcla_musica.wav src/videos/<id>
#   con frases propias: parece.py "a bus passing by|a glitch|static noise" <pista.wav> bus:4.0-5.4
# La música no puede salir como «videojuego», «MIDI» ni «grabación rota»; los efectos, ni «fallo» ni «ruido». Un efecto que se oye a la vez
# que otro más fuerte sale mal aunque esté bien: probarlo también suelto.
import sys, os, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import escucha as E, soundfile as sf
FR = {'musica': ['a professional recording of a real orchestra', 'low quality MIDI computer music', 'retro video game music', 'a glitchy broken audio recording',
                 'lively classical string music', 'folk accordion music', 'tense film score with drums', 'cartoon comedy music', 'a man singing opera with orchestra'],
      'efectos': ['people running footsteps', 'people walking footsteps', 'a woman gasping', 'a man gasping', 'a crowd gasping', 'a crowd screaming', 'a crowd laughing',
                  'a crowd talking at a party', 'children playing', 'evil laugh', 'a bus passing by', 'a train arriving at a station', 'subway station ambience',
                  'spray paint can', 'metal smashing', 'glass breaking', 'coins falling', 'keys jingling', 'a clock ticking', 'a door slamming', 'a heavy stone thud',
                  'a dog whining', 'crickets at night', 'wind', 'water splashing', 'fire crackling', 'a horse galloping', 'a whoosh', 'static noise', 'a glitch',
                  'a loud slap', 'a man grunting with effort', 'a man sighing', 'a crowd cheering in a stadium', 'an old typewriter', 'scrubbing with a brush', 'writing with a pencil',
                  'a bell ringing', 'camera shutters clicking', 'a police siren', 'a phone vibrating', 'typing on a phone keypad', 'a doorbell ding', 'a car horn', 'paper rustling', 'a pillow hit']}
L = FR.get(sys.argv[1]) or sys.argv[1].split('|')
x, sr = sf.read(sys.argv[2], always_2d=True)
assert sr == 48000
x = x.mean(1)
T = []
for a in sys.argv[3:]:
    if os.path.isdir(a):
        p = json.load(open(os.path.join(a, 'proyecto.json')))
        T += [(k['id'], k['a'] / p['fps'], k['b'] / p['fps']) for k in p['tomas']]
    else:
        n, r = a.rsplit(':', 1); T.append((n, *map(float, r.split('-'))))
T = T or [('todo', 0, len(x) / sr)]
et = E.texto(L)
for (n, a, b), r in zip(T, E.compara(E.audio([x[int(a * sr):int(b * sr)] for _, a, b in T]), et, L, 4)):
    print(f'{n:14s} {a:5.1f}–{b:4.1f} s  {r}')
