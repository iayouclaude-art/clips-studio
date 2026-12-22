# Prepara el paquete de notas GRABADAS de una orquesta de verdad (shorts/audio/muestras/) a partir de la biblioteca libre
# VSCO 2 Community Edition de Versilian Studios (licencia CC0: se puede usar para todo, sin nombrar a nadie).
#   git clone --depth 1 https://github.com/sgossner/vsco-2-ce /home/user/sgossner/vsco-2-ce
#   python herramientas/muestras.py /home/user/sgossner/vsco-2-ce audio/muestras
# De cada nota: afinación medida (cents de más o de menos), segundo en que el oído la oye empezar, y el recorte a OGG de 48 kHz.
import glob
import json
import os
import re
import sys
from concurrent.futures import ThreadPoolExecutor

import numpy as np
import soundfile as sf
from scipy import signal

ORI, DES = sys.argv[1], sys.argv[2]
SR = 48000
# nombre: carpeta, patrón, segundos que se guardan, octavas que hay que sumar al nombre de la nota, y si es afinado
INST = {
    'violines': ('Strings/Violin Section/susVib', 3.4), 'violines_spic': ('Strings/Violin Section/Spic', 1.1),
    'violines_pizz': ('Strings/Violin Section/Pizz', 1.3), 'violines_trem': ('Strings/Violin Section/Trem', 3.2),
    'violas': ('Strings/Viola Section/susvib', 3.2), 'violas_spic': ('Strings/Viola Section/spic', 1.1),
    'violas_pizz': ('Strings/Viola Section/pizz', 1.3), 'violas_trem': ('Strings/Viola Section/trem', 3.0),
    'chelos': ('Strings/Cello Section/susvib', 3.2), 'chelos_spic': ('Strings/Cello Section/spic', 1.2),
    'chelos_pizz': ('Strings/Cello Section/pizzT', 1.6), 'chelos_trem': ('Strings/Cello Section/trem', 3.0),
    'bajos': ('Strings/Solo Contrabass/SusVib', 3.0), 'bajos_spic': ('Strings/Solo Contrabass/Spic', 1.4),
    'bajos_pizz': ('Strings/Solo Contrabass/Pizz', 1.8),
    'trompa': ('Brass/F Horn/sus', 2.6), 'trompa_stac': ('Brass/F Horn/stac', 1.0),
    'trompeta': ('Brass/Trumpet/susvib', 2.4), 'trompeta_stac': ('Brass/Trumpet/stac', 0.9),
    'flauta': ('Woodwinds/Flute/susvib', 2.4), 'flauta_stac': ('Woodwinds/Flute/stac', 0.8),
    'clarinete': ('Woodwinds/Clarinet/susLong', 2.4), 'clarinete_stac': ('Woodwinds/Clarinet/stac', 0.7),
    'fagot_stac': ('Woodwinds/Bassoon/stac', 0.7), 'oboe': ('Woodwinds/Oboe/Vib', 2.2),
    'timbales': ('Percussion/Timpani', 2.6), 'timbales_redoble': ('Percussion/Timpani/Rolls', 3.6),
    'glock': ('Percussion/Glock', 2.4),
    'tuba': ('Brass/Tuba/sus', 2.4), 'tuba_stac': ('Brass/Tuba/stac', 0.9),
    'trombon': ('Brass/Tenor Trombone/sus', 2.4), 'trombon_stac': ('Brass/Tenor Trombone/stac', 0.9),
    'flautin_stac': ('Woodwinds/Piccolo/Stac', 0.7), 'xilo': ('Percussion/Xylo', 1.2),
}
# percusión sin nota: nombre: (principio del archivo, segundos)
GOLPES = {
    'bombo': ('BDrumNewhit', 1.5), 'caja': ('Snare2-HitSN', 0.6), 'caja_redoble': ('Snare2-rollSN', 3.0), 'plato': ('cymbal-crash1_', 3.2),
    'plato_corto': ('cymbal-crashshort', 1.2), 'platillo_crece': ('susCymb1-cresc-Short', 3.5), 'platillo_crece_medio': ('susCymb1-cresc-Median', 5.0),
    'platillo_palo': ('susCymb1-hitstick_', 1.2), 'pandereta': ('Tamb1-Hit', 0.6), 'pandereta_agita': ('Tamb1-Shake', 0.7), 'pandereta_redoble': ('Tamb1-Roll', 2.5),
    'triangulo': ('Triangle6-Hit_', 1.6), 'yunque': ('Anvil_Hit1', 1.2), 'freno': ('BrakeDrum1_Hammer', 1.0), 'cencerro': ('Cowbell1_Hit', 0.5),
    'claves': ('Claves1_Hit', 0.4), 'conga': ('Conga-HitN', 0.6), 'tumba': ('Tumba-HitN', 0.7), 'carraca': ('Ratchet1-Fast', 1.6), 'gong': ('gongHit_', 3.5),
    'cascabeles': ('Sleighbells_Hit', 0.8), 'tambor_grave': ('LogDrumLo_MedM', 0.7),
}
FZ = {'ppp': 1, 'pp': 2, 'p': 3, 'mp': 4, 'mf': 5, 'f': 6, 'ff': 7, 'fff': 8}
PC = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}


def nota(nombre):
    m = re.search(r'_([A-G])(#|b)?(-?\d)(?=_|\.|$)', nombre)
    if not m:
        return None
    return PC[m[1]] + (1 if m[2] == '#' else -1 if m[2] == 'b' else 0) + 12 * (int(m[3]) + 1)


def tono(x, sr, lo=28.0, hi=2400.0):
    """frecuencia fundamental (autocorrelación normalizada de un trozo ya estable), o None"""
    n = int(0.35 * sr)
    i = min(int(0.12 * sr), max(0, len(x) - n))
    y = x[i:i + n] * np.hanning(len(x[i:i + n]))
    if len(y) < 2048 or np.abs(y).max() < 1e-4:
        return None
    X = np.abs(np.fft.rfft(y, 1 << 17)) ** 2
    ac = np.fft.irfft(X)
    ac = ac[:int(sr / lo) + 2] / (ac[0] + 1e-12)
    k0 = int(sr / hi)
    pk, _ = signal.find_peaks(ac[k0:], height=0.25)
    if not len(pk):
        return None
    pk = pk + k0
    k = pk[np.argmax(ac[pk] >= 0.86 * ac[pk].max())]  # el primero casi tan alto como el mayor: evita la octava baja
    a, b, c = ac[k - 1], ac[k], ac[k + 1]
    return sr / (k + 0.5 * (a - c) / (a - 2 * b + c + 1e-15))


def prepara(tarea):
    inst, ruta, seg = tarea
    x, sr = sf.read(ruta, always_2d=True)
    x = x.T
    e = np.abs(x).max(0)
    env = signal.lfilter([1], [1, -np.exp(-1 / (0.004 * sr))], e) * (1 - np.exp(-1 / (0.004 * sr)))
    pico = env[:int(min(len(env), 1.2 * sr))].max()
    ini = max(0, int(np.argmax(env > 0.03 * pico)) - int(0.006 * sr))
    x = x[:, ini:ini + int(seg * sr)]
    env = env[ini:ini + int(seg * sr)]
    oye = int(np.argmax(env > 0.5 * env[:int(0.45 * sr)].max())) / sr  # cuándo se percibe la nota
    y = signal.resample_poly(x, 160, 147, axis=1) if sr == 44100 else x
    f = min(int(0.12 * SR), y.shape[1])
    y = y.copy()
    y[:, -f:] *= np.linspace(1, 0, f) ** 1.5
    y[:, :48] *= np.linspace(0, 1, 48)
    m = os.path.basename(ruta)
    v = re.search(r'_v(\d)', m)
    n = nota(m)
    if inst.startswith('timbales'):
        f0 = tono(x.mean(0), sr, 55, 260)
    else:
        f0 = tono(x.mean(0), sr)
    d = dict(archivo=f'{inst}/{re.sub("[^A-Za-z0-9]+", "_", os.path.splitext(m)[0])}.ogg', nota=n, vel=int(v[1]) if v else 1, f0=f0, oye=round(oye, 4),
             pico=round(float(np.abs(y).max()), 4), rms=round(float(np.sqrt((y[:, :int(0.4 * SR)] ** 2).mean())), 5))
    os.makedirs(os.path.join(DES, inst), exist_ok=True)
    sf.write(os.path.join(DES, d['archivo']), (y / max(1e-9, np.abs(y).max()) * 0.9).T.astype(np.float32), SR, format='OGG', subtype='VORBIS', compression_level=0.35)
    return inst, d


def golpe(tarea):
    inst, ruta, seg = tarea
    x, sr = sf.read(ruta, always_2d=True)
    x = x.T if x.shape[1] == 2 else np.repeat(x.T, 2, axis=0)
    e = np.abs(x).max(0)
    crece = 'crece' in inst or 'redoble' in inst or inst == 'carraca'
    env = signal.lfilter([1], [1, -np.exp(-1 / (0.002 * sr))], e) * (1 - np.exp(-1 / (0.002 * sr)))
    ini = max(0, int(np.argmax(env > 0.04 * env.max())) - int(0.003 * sr))
    x, env = x[:, ini:ini + int(seg * sr)], env[ini:ini + int(seg * sr)]
    oye = int(np.argmax(env)) / sr if 'crece' in inst else 0.0 if crece else int(np.argmax(env > 0.5 * env[:int(0.12 * sr)].max())) / sr
    y = (signal.resample_poly(x, 160, 147, axis=1) if sr == 44100 else x).copy()
    f = min(int(0.25 * SR), y.shape[1] // 3)
    y[:, -f:] *= np.linspace(1, 0, f) ** 1.5
    y[:, :24] *= np.linspace(0, 1, 24)
    m = os.path.basename(ruta)
    v = re.search(r'_v(\d)', m)
    w = re.search(r'_(ppp|pp|mp|mf|p|fff|ff|f)(?=_|\.)', m)
    d = dict(archivo=f'golpes/{inst}_{re.sub("[^A-Za-z0-9]+", "_", os.path.splitext(m)[0])}.ogg', vel=int(v[1]) if v else FZ[w[1]] if w else 1, oye=round(oye, 4),
             pico=round(float(np.abs(y).max()), 4))
    os.makedirs(os.path.join(DES, 'golpes'), exist_ok=True)
    sf.write(os.path.join(DES, d['archivo']), (y / max(1e-9, np.abs(y).max()) * 0.9).T.astype(np.float32), SR, format='OGG', subtype='VORBIS', compression_level=0.35)
    return inst, d


SOLO = sys.argv[3].split(',') if len(sys.argv) > 3 else None  # solo estos instrumentos (lo demás se queda como está)
if SOLO:
    INST = {k: v for k, v in INST.items() if k in SOLO}
    GOLPES = {k: v for k, v in GOLPES.items() if k in SOLO or 'golpes' in SOLO}
T = [(k, r, s) for k, (c, s) in INST.items() for r in sorted(glob.glob(os.path.join(ORI, c, '*.wav')))]
IND = {}
with ThreadPoolExecutor(3) as ex:
    for k, d in ex.map(prepara, T):
        IND.setdefault(k, []).append(d)
for k, L in IND.items():
    if any(d['nota'] is None for d in L):  # timbales: la nota es la que se mide
        for d in L:
            d['nota'] = round(69 + 12 * np.log2(d['f0'] / 440)) if d['f0'] else None
        L = IND[k] = [d for d in L if d['nota']]
    # la biblioteca nombra las octavas a su manera: se mira cuántas hay que sumar para que el nombre coincida con lo que suena
    dif = [69 + 12 * np.log2(d['f0'] / 440) - d['nota'] for d in L if d['f0']]
    oc = 12 * round(float(np.median(dif)) / 12)
    for d in L:
        d['nota'] = int(d['nota'] + oc)
        c = 100 * (69 + 12 * np.log2(d['f0'] / 440) - d['nota']) if d['f0'] else 0.0
        c = (c + 600) % 1200 - 600  # si el medidor se fue de octava, la desviación en la nota sigue valiendo
        d['cents'] = round(float(c), 1) if abs(c) < 70 else 0.0
        del d['f0']
    print(f'{k:18s} {len(L):3d} notas, {min(d["nota"] for d in L)}-{max(d["nota"] for d in L)}, octavas +{oc // 12}, desafinación mediana {np.median(np.abs([d["cents"] for d in L])):.0f} cents, oye {np.median([d["oye"] for d in L]) * 1000:.0f} ms')
VIEJO = json.load(open(os.path.join(DES, 'indice.json'))) if SOLO else {}
TG = [(k, r, s) for k, (c, s) in GOLPES.items() for r in sorted(glob.glob(os.path.join(ORI, 'Percussion', c + '*.wav')))]
with ThreadPoolExecutor(3) as ex:
    for k, d in ex.map(golpe, TG):
        IND.setdefault('golpe_' + k, []).append(d)
for k in IND:
    if k.startswith('golpe_'):
        print(f'{k:26s} {len(IND[k]):2d} tomas, fuerzas {sorted({d["vel"] for d in IND[k]})}, oye {[round(d["oye"] * 1000) for d in IND[k]][:6]} ms')
IND = {**VIEJO, **IND}
json.dump(IND, open(os.path.join(DES, 'indice.json'), 'w'), indent=0)
