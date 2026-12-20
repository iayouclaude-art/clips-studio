"""Referencias de voz con acento de cada país para Chatterbox (caben/refs/*.wav).

Uso: /opt/cbx/bin/python caben/refs_acentos.py <carpeta_datos> [narrador]

<carpeta_datos> debe contener:
- ar_m/ar_f/cl_m/co_m/co_f.parquet: grabaciones con acento argentino, chileno y colombiano.
  Son de los «Crowdsourced high-quality Latin American Spanish speech data sets» de Google
  (OpenSLR 61, 71 y 72; licencia CC BY-SA 4.0), en huggingface.co/datasets/ylacombe/google-*-spanish.
- es_MX-ald-medium, es_MX-claude-high, es_ES-davefx-medium y es_ES-sharvard-medium (.onnx + .onnx.json):
  voces Piper de rhasspy/piper-voices, para los acentos mexicano y español.

Los personajes salen además con el tono subido (voz de dibujo animado), así que no se reconoce a
ninguna persona concreta. El narrador es sintético: Chatterbox con acento mexicano neutro y entonación
de vídeo de curiosidades (tono natural, sin agravar).
"""
import io, os, sys, wave
import numpy as np, soundfile as sf, librosa, pyarrow.parquet as pq

HERE = os.path.dirname(os.path.abspath(__file__))
REFS = os.path.join(HERE, 'refs')
SR = 24000
DATOS = sys.argv[1]
os.makedirs(REFS, exist_ok=True)

# referencia → (archivo de datos, hablante)
GRABADAS = {
    'ar_hombre': ('ar_m', 8421), 'uy_hombre': ('ar_m', 3397), 'ar_mujer': ('ar_f', 295),
    'cl_hombre': ('cl_m', 1523),
    'co_hombre': ('co_m', 3349), 'co_hombre2': ('co_m', 7508), 'co_hombre3': ('co_m', 2121),
    'co_hombre4': ('co_m', 4310), 'co_hombre5': ('co_m', 8784), 'co_hombre6': ('co_m', 5223),
    'co_mujer': ('co_f', 2436), 'co_mujer2': ('co_f', 8421), 'co_mujer3': ('co_f', 9334), 'co_mujer4': ('co_f', 3349),
}
TXT_MX = ('¡Órale! ¿Y tú qué crees? Hoy vamos a ver algo que nadie esperaba. '
          'Mira bien, porque lo que pasa después te va a dejar con la boca abierta. ¡Vámonos!')
TXT_ES = ('¡Hombre! ¿Y tú qué te crees? Hoy vamos a ver algo que nadie esperaba. '
          'Fíjate bien, porque lo que pasa después te va a dejar con la boca abierta. ¡Vamos allá!')
PIPER = {'mx_hombre': ('es_MX-ald-medium', TXT_MX), 'mx_mujer': ('es_MX-claude-high', TXT_MX),
         'es_hombre': ('es_ES-davefx-medium', TXT_ES), 'es_hombre2': ('es_ES-sharvard-medium', TXT_ES)}
# Acentos extranjeros: Chatterbox hablando su idioma con acento nativo (cfg 0), a partir de un timbre.
EXTRANJEROS = {
    'de_hombre': ('de', 'alex', 'Servus! Heute zeige ich euch etwas ganz Besonderes. Habt ihr gewusst, wie klein Österreich wirklich ist? Kommt mit, los geht es!'),
    'tr_hombre': ('tr', 'santa', 'Merhaba arkadaşlar! Bugün size çok ilginç bir şey göstereceğim. Hazır mısınız? Hadi başlayalım, çok eğlenceli olacak!'),
    'pl_mujer': ('pl', 'dora', 'Cześć wszystkim! Dzisiaj pokażę wam coś naprawdę niezwykłego. Jesteście gotowi? No to zaczynamy, będzie super!'),
}
NARRADOR = ('¿Sabías que existe un lugar donde caben más de ochenta países? Parece imposible... '
            'pero no lo es. Y lo que vas a ver hoy, probablemente, nadie te lo había contado.')


def guarda(nombre, a):
    a = a / (np.abs(a).max() + 1e-9) * 0.9
    sf.write(os.path.join(REFS, nombre + '.wav'), a.astype(np.float32), SR)
    print(nombre, round(len(a) / SR, 1), 's', flush=True)


def f0(a):
    v, _, _ = librosa.pyin(a[:SR * 8], fmin=60, fmax=400, sr=SR)
    return float(np.nanmedian(v))


def grabadas():
    tablas = {}
    for nombre, (arch, spk) in GRABADAS.items():
        if arch not in tablas:
            tablas[arch] = pq.read_table(os.path.join(DATOS, arch + '.parquet')).to_pylist()
        rs = [r for r in tablas[arch] if r['speaker_id'] == spk]
        rs.sort(key=lambda r: (not any(c in r['text'] for c in '¡!¿?'), -len(r['text'])))
        partes, dur = [], 0.0
        for r in rs:
            a, sr = sf.read(io.BytesIO(r['audio']['bytes']))
            a = a.mean(1) if a.ndim > 1 else a
            a, _ = librosa.effects.trim(librosa.resample(a.astype(np.float32), orig_sr=sr, target_sr=SR), top_db=35)
            if len(a) < 2 * SR:
                continue
            partes += [a, np.zeros(int(0.25 * SR), np.float32)]
            dur += len(a) / SR
            if dur > 10:
                break
        guarda(nombre, np.concatenate(partes))


def piper():
    from piper import PiperVoice
    for nombre, (voz, txt) in PIPER.items():
        tmp = os.path.join(REFS, nombre + '.tmp.wav')
        with wave.open(tmp, 'wb') as w:
            PiperVoice.load(os.path.join(DATOS, voz + '.onnx')).synthesize_wav(txt, w)
        a, sr = sf.read(tmp)
        os.remove(tmp)
        guarda(nombre, librosa.resample(a.astype(np.float32), orig_sr=sr, target_sr=SR))


def chatterbox():
    import torch
    os.environ.setdefault('HF_HUB_DISABLE_XET', '1')
    from chatterbox.mtl_tts import ChatterboxMultilingualTTS
    tts = ChatterboxMultilingualTTS.from_pretrained('cpu')
    for nombre, (lang, timbre, txt) in EXTRANJEROS.items():
        torch.manual_seed(1)
        a = tts.generate(txt, language_id=lang, audio_prompt_path=os.path.join(REFS, timbre + '.wav'),
                         exaggeration=0.6, cfg_weight=0.0).squeeze(0).numpy()
        guarda(nombre, a)
    narrador(tts)


def narrador(tts=None):
    """Narrador «curiosity»: acento mexicano neutro, tono natural, la toma de entonación más viva."""
    import torch
    if tts is None:
        os.environ.setdefault('HF_HUB_DISABLE_XET', '1')
        from chatterbox.mtl_tts import ChatterboxMultilingualTTS
        tts = ChatterboxMultilingualTTS.from_pretrained('cpu')
    mejor = None
    for seed in range(3):
        torch.manual_seed(seed)
        a = tts.generate(NARRADOR, language_id='es', audio_prompt_path=os.path.join(REFS, 'mx_hombre.wav'),
                         exaggeration=0.6, cfg_weight=0.4).squeeze(0).numpy()
        v, _, _ = librosa.pyin(a, fmin=60, fmax=400, sr=SR)
        viveza = float(np.nanstd(12 * np.log2(v[~np.isnan(v)] / np.nanmedian(v))))
        if mejor is None or viveza > mejor[0]:
            mejor = (viveza, a)
    print(f'narrador: viveza {mejor[0]:.2f} st, F0 {f0(mejor[1]):.0f} Hz')
    guarda('narrador_curiosity', mejor[1])


if __name__ == '__main__':
    if sys.argv[2:] == ['narrador']:  # rehacer solo el narrador
        narrador()
    else:
        grabadas()
        piper()
        chatterbox()
