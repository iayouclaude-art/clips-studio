"""Motor de la voz gratis (Chatterbox Turbo en onnxruntime, sin tarjeta gráfica): refe(<wav de referencia>) y genera(<texto>, …).
La referencia es una voz SINTÉTICA hecha con el propio modelo (narrador.flac): nunca se copia la voz de una persona real ni la de ElevenLabs."""
import os
import numpy as np, soundfile as sf, onnxruntime as ort
from tokenizers import Tokenizer
from scipy import signal
D = '/home/user/voz_libre/turbo/'
SR, INI, FIN, SIL = 24000, 6561, 6562, 4299
_o = ort.SessionOptions(); _o.intra_op_num_threads = int(os.environ.get('HILOS', '4')); _o.log_severity_level = 3
_s = lambda n: ort.InferenceSession(D + f'onnx/{n}.onnx', _o, providers=['CPUExecutionProvider'])
TOK = Tokenizer.from_file(D + 'tokenizer.json')
EMB, LM, ENC, DEC = _s('embed_tokens'), _s('language_model'), _s('speech_encoder'), _s('conditional_decoder')


def refe(p):
    x, sr = sf.read(p, always_2d=True); x = x.mean(1)
    if sr != SR: x = signal.resample_poly(x, SR // np.gcd(SR, sr), sr // np.gcd(SR, sr))
    return ENC.run(None, {'audio_values': (x / np.abs(x).max() * .9)[None].astype(np.float32)})


def genera(texto, R, sem, temp=.9, top_p=.95, top_k=1000, rep=1.2, maxi=900):
    """una toma; con otra `sem` sale otra interpretación"""
    rng = np.random.default_rng(sem); cond, prom, spk, feat = R
    ids = np.array([TOK.encode(texto).ids], np.int64); gen = [INI]; past = {}
    for i in range(maxi):
        e = EMB.run(None, {'input_ids': ids})[0]
        if i == 0:
            e = np.concatenate((cond, e), 1); n = e.shape[1]
            past = {k.name: np.zeros([1, 16, 0, 64], np.float32) for k in LM.get_inputs() if 'past_key_values' in k.name}
            mask = np.ones((1, n), np.int64); pos = np.arange(n, dtype=np.int64)[None]
        lo, *pr = LM.run(None, dict(inputs_embeds=e, attention_mask=mask, position_ids=pos, **past))
        l = lo[0, -1].astype(np.float64); u = np.unique(gen); l[u] = np.where(l[u] < 0, l[u] * rep, l[u] / rep); l /= temp
        k = np.argpartition(-l, top_k)[:top_k]; k = k[np.argsort(-l[k])]; p = np.exp(l[k] - l[k[0]]); p /= p.sum()
        m = max(1, int(np.searchsorted(np.cumsum(p), top_p)) + 1); k, p = k[:m], p[:m] / p[:m].sum()
        s = int(rng.choice(k, p=p)); gen.append(s)
        if s == FIN: break
        ids = np.array([[s]], np.int64); mask = np.concatenate([mask, np.ones((1, 1), np.int64)], 1); pos = pos[:, -1:] + 1
        for j, kk in enumerate(past): past[kk] = pr[j]
    g = [x for x in gen[1:] if x < INI]
    return DEC.run(None, dict(speech_tokens=np.concatenate([prom, np.array([g + [SIL] * 3], np.int64)], 1), speaker_embeddings=spk, speaker_features=feat))[0].squeeze()
