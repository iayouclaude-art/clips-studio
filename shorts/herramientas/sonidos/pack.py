# recorta los efectos elegidos (todos CC0) y los guarda en el proyecto: audio/efectos/<nombre>.ogg (mono, 48 kHz) + indice.json
# Para añadir uno: una línea en P con (número, desde, hasta, entrada, salida). Los que ya no están en P se apartan, no se borran.
# Ojo: rehace indice.json; después hay que pasar cantante.py, que añade la nota afinada del tenor.
import json, os, sys
import numpy as np, soundfile as sf
from scipy import signal
D = '/home/user/sonidos_cc0/elegidos/'
AQUI = os.path.dirname(os.path.abspath(__file__))
O = os.path.join(AQUI, '..', '..', 'audio', 'efectos', '')
os.makedirs(O, exist_ok=True)
TIT = {l.split('\t')[0]: l.split('\t')[3] for l in open('/home/user/sonidos_cc0/indice.tsv')}
P = {  # nombre: (id, desde, hasta, entrada, salida)
 'grito_sorpresa_publico': ('324895', .55, 1.95, .02, .25), 'grito_sorpresa_publico2': ('324895', 3.0, 4.4, .02, .25), 'grito_sorpresa_publico3': ('324895', 5.35, 6.8, .02, .25),
 'sorpresa_grupo': ('333396', .06, 1.0, .005, .2), 'sorpresa_hombre': ('344407', .14, .50, .005, .08), 'sorpresa_hombre2': ('344415', .10, .50, .005, .08),
 'sorpresa_mujer': ('343878', 0, .6, .005, .08), 'grito_hombre': ('220818', 0, .86, .005, .15), 'gritos_grupo': ('220817', .05, 1.7, .01, .4),
 'oooh_publico': ('124996', 0, 2.0, .005, .4), 'risa_publico': ('324894', .5, 2.7, .02, .4), 'risa_malvada': ('134720', 0, 2.8, .02, .3),
 'ninos': ('361400', 0, 2.9, .05, .5), 'ninos_risa': ('244331', 1.2, 4.2, .05, .5), 'viva_grupo': ('139972', 0, 3.2, .02, .8),
 'llaves': ('127558', .16, 1.0, .003, .2), 'autobus': ('134898', .5, 3.7, .3, .5), 'aire_puertas': ('140036', .12, 2.0, .01, .4), 'tren_llega': ('160529', 2.6, 8.6, .5, 1.2),
 'golpe_metal': ('146257', 0, 1.0, .001, .3), 'mazo_1': ('414848', 0, 1.2, .001, .3), 'mazo_2': ('340579', 0, 1.3, .001, .35), 'mazo_3': ('340490', .3, 1.5, .001, .3), 'golpe_maquina': ('104003', .13, 1.3, .001, .3), 'cristal': ('199906', 0, 1.6, .001, .4), 'cristal_botella': ('212698', .42, 1.3, .001, .2),
 'monedas_muchas': ('349690', 0, 3.6, .001, .8), 'monedas_pocas': ('410798', .9, 2.5, .003, .3), 'spray': ('164685', 0, .94, .005, .12), 'bote_spray': ('118073', .52, 1.6, .003, .15),
 'perro_gime': ('235926', 1.35, 2.15, .02, .1), 'perro_gime2': ('235926', .2, 1.1, .02, .12), 'correr_zapatillas': ('170505', 2.3, 5.5, .02, .1), 'correr_zapatillas2': ('170501', 8.2, 11.2, .02, .1),
 'reloj': ('408741', 4.4, 8.4, .01, .1), 'portazo': ('216872', .10, .5, .001, .1), 'portazo_grave': ('123007', .06, .8, .002, .2),
 'piedra_1': ('369114', 0, .85, .001, .25), 'piedra_2': ('369109', 0, 1.13, .001, .3), 'piedra_3': ('369120', 0, 1.27, .001, .35), 'silbido_aire': ('395336', 0, .5, .005, .1), 'silbido_aire2': ('60002', 0, .42, .005, .06),
 'silbido_suave': ('325261', .55, 1.05, .01, .05), 'silbido_largo': ('395019', .25, 1.3, .02, .1), 'murmullo_salon': ('266191', .4, 12.4, .3, .5), 'copas': ('104815', .2, 1.28, .003, .2), 'copas2': ('269395', 2.1, 3.0, .003, .2),
 'grillos': ('428679', 15.7, 23.7, .3, .5), 'noche_ciudad': ('134953', 1, 9, .3, .5), 'calle': ('162443', 1, 8, .3, .5), 'metro_ambiente': ('160524', 12, 24, .4, .6), 'tos': ('125418', 0, 3.7, .01, .2),
 'cantante_nota': ('213261', 2.25, 6.35, .02, .12),
 # sumo (23-12-2026)
 'palmada_1': ('383201', .272, .66, .001, .15), 'choque_cuerpos': ('395361', .10, .62, .003, .2), 'cuerpo_cae': ('346692', .465, .86, .002, .12), 'cuerpo_cae2': ('346694', .47, .92, .002, .15),
 'cojin_1': ('207824', .11, .62, .004, .15), 'cojin_2': ('164583', .07, .60, .004, .15), 'palos': ('368522', 0, .30, .0005, .1), 'esfuerzo_hombre': ('399626', .54, .98, .005, .1), 'suspiro_hombre': ('318088', .08, 1.1, .03, .4),
 'camara_1': ('142906', .38, .75, .002, .08), 'camara_2': ('249321', .19, .40, .002, .08), 'camara_3': ('249321', .88, 1.10, .002, .08),
 'moneda_gira': ('91482', .95, 2.25, .15, .06), 'moneda_cae': ('213979', .045, .95, .001, .25), 'papel_pasa': ('211246', .38, 1.06, .03, .1), 'papel_abre': ('332112', 0, .9, .04, .2),
 'cepillo_1': ('119129', 3.0, 3.30, .02, .06), 'cepillo_2': ('119129', 3.42, 3.74, .02, .06), 'cepillo_3': ('119129', 4.17, 4.48, .02, .06), 'agua_1': ('333350', 3.85, 5.6, .05, .4), 'agua_2': ('333350', 0, 1.0, .02, .2),
 'sirena': ('268809', 3.2, 7.2, .4, .8), 'movil_vibra': ('349483', .02, 1.5, .02, .05), 'movil_aviso': ('415763', 0, .68, .001, .25), 'teclas_movil': ('392159', 2.35, 5.4, .02, .1),
 'estadio': ('430046', .3, 9.6, .3, .6), 'estadio_viva': ('221567', .15, 4.8, .12, 1.4), 'estadio_ruge': ('130568', .7, 6.2, .3, 1.2), 'timbre_escuela': ('323238', .1, 1.0, .004, .35),
 'bocina_coche': ('423990', .15, .70, .002, .1), 'maquina_sumar': ('346473', 1.83, 4.18, .01, .06), 'maquina_tecla': ('170546', 0, .15, .001, .05), 'lapiz_escribe': ('82610', .1, 3.38, .05, .15),
 # árbol de la selva (23-12-2026)
 'helicoptero': ('187678', .1, 5.7, .35, .6), 'helicoptero_pasa': ('161579', .4, 7.4, .3, 1.6), 'selva_dia': ('222635', .5, 12.5, .3, .5), 'selva_noche': ('414400', .5, 14.5, .3, .5),
 'rana_croa': ('251938', .16, .47, .01, .06), 'ranas': ('396490', 1.4, 4.1, .05, .3), 'guacamaya_1': ('66524', 1.18, 2.3, .01, .08), 'guacamaya_2': ('66524', 2.58, 3.62, .01, .08), 'periquito': ('86281', .48, .66, .002, .04),
 'telefono_antiguo': ('332073', 0, 2.3, .001, .6), 'tijera': ('240473', .02, .18, .001, .06), 'bip': ('324415', .03, .60, .003, .03), 'interruptor_gordo': ('340717', .2, 2.5, .005, .6),
 'clic_1': ('249931', .70, .86, .001, .05), 'clic_2': ('249931', 1.04, 1.2, .001, .05), 'rio_suave': ('412748', .5, 10.5, .4, .6),
 'plop_1': ('189504', .07, .36, .003, .08), 'plop_2': ('272392', .42, .74, .003, .1), 'plop_3': ('406775', .05, .38, .003, .1), 'plop_4': ('410335', .5, .92, .01, .1),
 'cuerda_1': ('97573', 0, .92, .01, .1), 'cuerda_2': ('352849', 1.5, 2.08, .01, .08), 'hojas_1': ('178615', .02, 1.1, .02, .2), 'hojas_2': ('259697', .15, 1.0, .02, .15), 'hojas_3': ('259697', 1.35, 2.3, .02, .15),
 'sorbe_mocos': ('346677', .22, .66, .01, .08), 'sollozo': ('343411', 5.2, 6.75, .01, .25), 'llora_hombre': ('343411', 2.2, 3.7, .03, .35), 'bebe_rie': ('416702', .05, .62, .01, .12),
 'campanillas': ('50400', .05, 3.4, .005, .9), 'buho': ('159727', .8, 1.76, .02, .12), 'ay_hombre': ('221543', .24, .85, .004, .12), 'oh_hombre': ('50924', 0, .36, .002, .05), 'abeja': ('103047', 1.5, 2.1, .08, .15),
 'risa_bruja': ('179924', .15, 1.9, .01, .2), 'risa_bruja2': ('223851', .08, 1.1, .005, .15), 'risa_mujeres': ('143251', 1.15, 2.95, .01, .2),
 'risa_hombre': ('381275', 1.62, 2.95, .01, .2), 'risas_tres': ('399089', 0, 2.8, .005, .35), 'tela_tira': ('244976', 0, .5, .003, .12),
 # vídeo 16: la silla trampa
 'pedo_1': ('435265', 0, .72, .004, .08), 'pedo_2': ('435272', 0, 1.15, .003, .2), 'pedo_3': ('324527', .2, 1.62, .004, .2), 'pedo_4': ('435242', 0, 1.42, .003, .12), 'pedo_chico': ('435249', 0, .6, .002, .1),
 'hierro_1': ('214232', 1.28, 2.35, .002, .3), 'hierro_2': ('214232', 3.53, 4.6, .002, .3), 'grilletes': ('193058', .05, .32, .002, .04), 'candado': ('386218', 0, .34, .001, .1),
 'cadena_cae': ('386213', 0, .42, .001, .15), 'cadena_golpe': ('340534', .08, .42, .001, .1), 'cadenas': ('431156', .36, 1.55, .01, .2),
 'chorro': ('167118', .1, 4.9, .05, .5), 'agua_cae': ('163734', 2.2, 7.1, .1, .5), 'gota_1': ('166319', .29, .49, .002, .04), 'gota_2': ('166320', .26, .43, .002, .04), 'gota_3': ('166315', .18, .38, .002, .04),
 'desague': ('137028', .1, .92, .01, .1), 'burbujas': ('317656', .1, .78, .01, .1), 'cuerda_reloj': ('125320', .18, 1.75, .005, .06), 'escaner': ('168885', 0, 1.25, .02, .15),
 'trago_1': ('418853', .07, .30, .004, .06), 'trago_2': ('418853', .92, 1.34, .004, .06), 'trago_3': ('418853', 1.9, 2.28, .004, .06), 'trago_4': ('418853', 2.76, 3.14, .004, .06), 'copa_golpe': ('164220', .2, .66, .001, .1),
 # la roca (26-12-2026)
 'mar': ('77467', .3, 25.4, .3, .5), 'gaviotas': ('174886', 8.0, 14.5, .3, .9), 'gaviota_1': ('73497', .40, 1.60, .01, .2), 'gaviota_2': ('174905', 2.3, 4.3, .02, .5), 'gaviota_rie': ('166710', 1.4, 4.9, .02, .6),
 'roca_rueda': ('132929', 1.9, 5.4, .02, .9), 'roca_choque': ('420356', 0, 1.6, .001, .4), 'canonazo': ('186930', 0, 1.9, .001, .6), 'mecha': ('237406', .15, 1.55, .01, .2),
 'madera_cruje': ('104095', 0, 1.3, .01, .15), 'cuerda_cruje': ('402464', 1.2, 3.0, .02, .3), 'galope': ('350423', 1.2, 4.4, .05, .3), 'bufido_1': ('233184', 0, .36, .005, .1),
 'trinquete': ('319996', .03, 1.45, .003, .1), 'vapor': ('379368', .02, .37, .004, .06), 'barra_1': ('319529', 0, .9, .001, .3), 'barra_2': ('386129', 0, .8, .001, .3), 'taberna': ('347537', .3, 14.5, .3, .5),
 # las palomas del tren bala (27-12-2026)
 'arrullo_1': ('271038', .15, 1.05, .02, .15), 'arrullo_2': ('271038', 3.55, 4.55, .03, .12), 'arrullo_3': ('271038', 6.2, 7.35, .03, .15), 'palomar': ('271038', .1, 16.8, .3, .5),
 'aleteo_1': ('129355', .18, 1.8, .02, .15), 'aleteo_2': ('164475', .84, 2.2, .003, .25), 'aleteo_3': ('164476', .72, 1.95, .003, .25), 'trueno_1': ('105296', 0, 1.54, .001, .4), 'trueno_2': ('105299', 0, 1.5, .001, .4)}
import subprocess
faltan = sorted({v[0] for v in P.values() if not os.path.exists(D + v[0] + '.wav')})
if faltan:
    print(subprocess.run([sys.executable, '-I', os.path.join(AQUI, 'saca.py'), ','.join(faltan)], capture_output=True, text=True).stdout[:3000])
# lo que ya está guardado no se vuelve a escribir (para rehacer uno: borrarlo antes de indice.json) y nada se retira solo
ind = json.load(open(O + 'indice.json')) if os.path.exists(O + 'indice.json') else {}
hecho = lambda n: n in ind and os.path.exists(O + n + '.ogg')
for n, (i, a, b, fi, fo) in P.items():
    if hecho(n): continue
    x, sr = sf.read(D + i + '.wav'); x = x.mean(1)[int(a * sr):int(b * sr)].copy()
    x -= x.mean(); x = signal.sosfiltfilt(signal.butter(2, 30, 'highpass', fs=sr, output='sos'), x)
    k = int(fi * sr); x[:k] *= np.linspace(0, 1, k); k = int(fo * sr); x[-k:] *= np.linspace(1, 0, k) ** 1.5
    x *= .85 / np.abs(x).max()
    sf.write(O + n + '.ogg', x.astype(np.float32), sr, format='OGG', subtype='VORBIS', compression_level=.3)
    ind[n] = dict(id=int(i), titulo=TIT[i].strip(), segundos=round(len(x) / sr, 2), web=f'https://freesound.org/s/{i}/')
# pasos sueltos, de grabaciones de estudio de gente corriendo: se cortan de uno en uno
for clase, i in (('zapatilla', '272547'), ('bota', '272557'), ('zapato', '272548')):
    if all(hecho(f'paso_{clase}_{k}') for k in range(1, 8)): continue
    x, sr = sf.read(D + i + '.wav'); x = x.mean(1); x -= x.mean()
    x = signal.sosfiltfilt(signal.butter(2, 70, 'highpass', fs=sr, output='sos'), x)
    y = signal.sosfiltfilt(signal.butter(2, [90, 9000], 'bandpass', fs=sr, output='sos'), x)
    w = int(.008 * sr); e = np.sqrt(signal.oaconvolve(y ** 2, np.ones(w) / w, mode='same').clip(0))
    pk, _ = signal.find_peaks(e, height=e.max() * .2, distance=int(.25 * sr))
    pk = [p for p in pk if .1 * sr < p < len(x) - .4 * sr]
    med = np.median(e[pk]); pk = sorted(sorted(pk, key=lambda p: abs(np.log(e[p] / med)))[:7])
    for k, p in enumerate(pk):
        a = p - int(.012 * sr); z = x[a:a + int(.24 * sr)].copy()
        z[:int(.003 * sr)] *= np.linspace(0, 1, int(.003 * sr)); q = int(.09 * sr); z[-q:] *= np.linspace(1, 0, q) ** 1.5
        z *= .85 / np.abs(z).max(); n = f'paso_{clase}_{k + 1}'
        sf.write(O + n + '.ogg', z.astype(np.float32), sr, format='OGG', subtype='VORBIS', compression_level=.3)
        ind[n] = dict(id=int(i), titulo=TIT[i].strip(), segundos=.24, web=f'https://freesound.org/s/{i}/')
for f in sorted(os.listdir(O)):
    if f.endswith('.ogg') and f[:-4] not in ind: print('sin apuntar en indice.json:', f)
json.dump(ind, open(O + 'indice.json', 'w'), indent=1, ensure_ascii=False)
print(len(ind), 'efectos', sum(os.path.getsize(O + f) for f in os.listdir(O)) // 1024, 'KB')
