# «casting» de efectos: qué grabación (y qué trozo) se parece más a lo que pasa en pantalla
import sys, json, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'oidos'))
import escucha as E, numpy as np, soundfile as sf
C='/home/user/sonidos_cc0/candidatos/'
T={'piedra_desliza':('a heavy stone slab sliding down, stone grinding on stone',.8),'piedra_cae':('a huge heavy stone block landing with a deep thud',.9),
 'grillos':('crickets chirping on a calm summer night',4),'tren':('a subway train arriving at the station and braking',3),'autobus':('a city bus driving past on the street',2.5),
 'mazazo':('a sledgehammer smashing a metal machine',.7),'monedas':('coins pouring out of a machine onto the floor',1.6),'spray':('spraying graffiti with a spray paint can',.8),
 'reloj':('a wall clock ticking loudly in a quiet room',1.6),'murmullo':('people chatting politely at an elegant party',2.5),'copas':('champagne glasses clinking in a toast',.7),
 'palmada':('a loud slap on bare skin, two big bodies colliding',.35),'cuerpo_cae':('a heavy body falling on the floor with a deep thud',.7),
 'calculadora':('an old adding machine printing numbers on a paper roll',1.6),'cepillo':('scrubbing with a wet brush, quick strokes',1.2),'agua':('splashing water in a bathtub',1.2),
 'moneda_gira':('a coin spinning on a wooden table and falling flat',1.6),'papeles':('flipping quickly through a stack of papers',1.6),'lapiz':('writing fast with a pencil on paper',1.3),
 'cojin':('a soft thump, someone hit by a pillow',.35),'camaras':('many camera shutters clicking at a press conference',1.6),'sirena':('a police car siren wailing',2.2),
 'movil_vibra':('a mobile phone vibrating on a table',.9),'mensaje':('a mobile phone message notification',.7),'teclas':('typing a text message on a phone keypad',1.0),
 'estadio':('a huge crowd roaring and cheering in a stadium',3),'escuela':('a school bell ringing',1.5),'esfuerzo':('a strong man grunting with effort',.6),
 'pena':('a man sighing sadly',.9),'bocina':('an old car horn honking',.7),'confeti':('a party popper going off',.4),'madera':('two wooden clappers hit once, sharp clack',.25),
 'helicoptero':('a military helicopter flying low overhead, rotor blades chopping',3),'selva':('birds and insects in a tropical jungle by day',4),'ranas':('a single tree frog croaking',.8),
 'guacamayo':('a macaw parrot squawking loudly',.8),'telefono':('an old rotary telephone ringing, mechanical bell',1.4),'corte_cable':('cutting a wire with pliers, a sharp snip',.3),
 'bip':('a bomb timer beeping',.8),'chispa':('a short electric spark, a zap',.5),'interruptor':('a big electric power switch being thrown, heavy clunk',.6),
 'rio':('a calm river flowing gently',4),'plop':('a small ball falling into water, plop',.4),'cuerda':('sliding fast down a rope, a long zip',.9),
 'hojas':('someone moving through a leafy bush, leaves rustling',1.0),'sonarse':('a man blowing his nose loudly',.8),'llanto_hombre':('a man sobbing and crying',1.2),
 'pestillo':('opening the metal latches of a suitcase, click',.4),'bebe':('a baby giggling happily',1.2),'silla':('an office chair spinning and squeaking',.7),
 'campanilla':('magic sparkling chimes, a wind chime glissando',1.5),'buho':('an owl hooting at night',1.2),'ay':('a man yelling ouch in pain',.5),'mosca':('a mosquito buzzing close to the ear',.9),
 'risa_hombre':('a man laughing out loud, ha ha ha',1.2),'tela':('a big sheet pulled off quickly, fabric flapping',.5),
 'gaviotas':('several seagulls calling at the seaside',3),'gaviota_rie':('one single seagull laughing loudly, ha ha ha',.9),'mar_rocas':('sea waves breaking on the rocks of a cliff',5),
 'roca_rueda':('a huge boulder crashing down a cliff, rocks and rubble falling',1.6),'canonazo':('a cannon firing, one deep loud boom',.9),'mecha':('a burning fuse hissing and sparkling',1.0),
 'cuerda_cruje':('thick ropes and wood creaking under a heavy load',1.0),'galope':('a bull running at a gallop, hooves on the ground',1.2),'bufido':('an angry bull snorting',.4),
 'trinquete':('an old winch turning, chain and ratchet clicking',1.2),'vapor':('a short puff of steam',.5),'barra_piedra':('an iron bar hitting a stone, metallic clang',.35),'taberna':('people talking and laughing in a pub',4)}
MAL=['static noise','a digital glitch','a distorted recording','silence','electronic synthesizer sound','a person talking']
tit={l.split('\t')[0]:l.split('\t')[3] for l in open('/home/user/sonidos_cc0/indice.tsv')}
S=json.load(open(C+os.environ.get('LISTA','lista_todo.json'))); mal=E.texto(MAL)
for k in sys.argv[1].split(','):
    d,w=T[k]; et=E.texto([d])[0]; Q=[]
    for i in S[k]:
        try: x,sr=sf.read(C+i+'.wav')
        except Exception: continue
        n=int(w*sr); 
        if len(x)<=n*1.3: V=[0]
        else:
            b=int(.1*sr); e=np.array([np.sqrt((x[j:j+n]**2).mean()) for j in range(0,len(x)-n,b)]); V=[int(np.argmax(e))*b]
            if len(x)>3*n: V.append(int(np.argsort(e)[len(e)//2])*b)
        for v in V: Q.append((i,v/sr,x[v:v+n]))
    A=E.audio([q[2] for q in Q]); s=A@et; m=(A@mal.T).max(1); o=np.argsort(-(s-.4*m))[:6]
    print(f'== {k}: «{d}»')
    for j in o: 
        x=Q[j][2]; print(f"   {Q[j][0]:>7s} desde {Q[j][1]:5.2f} s  parecido {s[j]:.2f} (malo {m[j]:.2f})  pico {20*np.log10(abs(x).max()+1e-9):5.1f} rms {20*np.log10(np.sqrt((x**2).mean())+1e-9):5.1f}  {tit[Q[j][0]][:50]}")
