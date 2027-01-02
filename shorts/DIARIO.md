# Vídeo diario: Clumsy Centuries (@clumsycenturies)

La tarea programada lo sigue cada día. Rutas relativas a `shorts/`.

- Python de la voz y las comprobaciones: `V=/opt/voz/venv/bin/python` (lo instala el setup script del entorno).
- Render: `CHROME=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell`.

## 1. Historia
1. Coger la primera **pendiente** de `HISTORIAS.md`.
2. Buscar en la web al menos dos fuentes serias por cada dato. Si las cifras no coinciden, usar la estimación
   moderna o no dar la cifra.
3. Comprobar que el tema no está en la lista «Temas que no se usan».

## 2. Guion (`src/videos/<id>/guion.json`, mismo formato que `src/videos/lustig/guion.json`)
- **Lo que dijo la auditoría del canal (18-12-2026):** solo el 53 % de las visitas pasaba del primer segundo y se veía
  el 55 % de cada vídeo (27 s de ~50). Los cuatro primeros vídeos empezaban todos con «In 18xx…».
  - El gancho **nunca empieza por el año**: la primera palabra ya es el dato absurdo («A chess robot beat
    Napoleon…»). El año va en la segunda o tercera frase.
  - Partir el gancho en dos frases con corte (el dato / el giro) para que haya un cambio de plano antes de 2 s.
  - El primer cuadro es un plano medio-corto con la cara del protagonista y una emoción fuerte (globo de enfado,
    susto…), con la cámara entrando rápido (`curva: 'salida'`) en los primeros 10 cuadros.
  - Que el final enlace con el principio (el vídeo se repite solo en Shorts y eso cuenta como más visualización).
- **Receta de arranque (22-12-2026, pedida por el usuario: «historias como la anterior, que empiecen igual, llamativas»):** la
  1.ª frase es un reto o un dato imposible con el objeto ya funcionando y la 2.ª quita la explicación fácil: «Spin this cart all you
  want, the statue always points south! / And there's no magnet inside.» · «This security guard has been dead for two hundred
  years, / and gangs still run away from him!». Si la historia no se puede arrancar así, se elige otra (HISTORIAS.md).
- 11–13 frases y unas **105–120 palabras**, para **35–40 s**. La voz emocionada (Liam v3 con atempo 1.2) va a
  ≈3.0 palabras/s: con 140 palabras Agloe salió de 49 s. El 19-12-2026 el canal tenía 4 Shorts con 1,1–1,2 mil
  visitas cada uno (todos se paran en la primera tanda) y la auditoría daba un 55 % visto: más corto = más % visto
  y más repeticiones.
- Beats en este orden:
  1. `gancho`: el dato absurdo en una frase.
  2. `lugar`: año, lugar y orgullo.
  3. `escalada`: 3–4 frases, cada una más grande.
  4. El momento en que se rompe.
  5. `suerte` / `desgracia`: «Luckily… / Unluckily…».
  6. `giro`: la explicación con una comparación cotidiana, empezando con un giro fijo («Here's the thing…»).
  7. `desenlace` y `remate`: **contar cómo acaba** (qué les pasó a los protagonistas) y luego la sorpresa, que enlaza con la primera
     frase del vídeo. El 23-12-2026 el del sumo cortaba en el chiste del mensaje y el usuario lo vio «no completo»: nadie decía qué fue de
     los tramposos. Antes de grabar la voz, preguntarse «¿y qué pasó después?»; si el guion no lo contesta, falta el final.
     Detrás de la última palabra, **1–1,5 s con un remate visual y el acorde final entero** (la copa se les cae y levantan los brazos):
     nunca cortar pegado a la última sílaba.
- La voz nunca describe lo que ya se ve.
- Cada frase lleva:
  - `lugar`, `hora`, `clima`;
  - `actuan`, con `accion` y `expr` de `src/motor/tipos.ts` y `skill/toon.ts`, y opcionalmente `globo`;
  - si hace falta: `plano`, `corte`, `golpe` y `cifra` (`texto`, `sub`, `palabra`).
- **Movimiento como la referencia (19-12-2026):** la cara y el gesto cambian de golpe 2–4 veces por frase, en su
  palabra: `"cambios": [{"palabra": "stole", "expr": "grin", "accion": "senalar"}]` dentro de cada actor (también
  `mira` y `lleva`). Un actor sin cambios en una frase larga se ve congelado.
- **Objetos en las manos:** `"lleva": "cuadro"` (un cuadro con marco delante del pecho, la Mona Lisa) o
  `"cuadro_oculto"` (bulto rectangular bajo la ropa con la esquina del marco asomando); `"nada"` lo suelta en un cambio.
- **Público:** para «miles de personas», 4–6 figurantes en el reparto (`gente1`…`gente5`, ropa de la época), cada uno
  con su gesto; en los retoques se colocan en fila o en corro.
- Lugares nuevos: `museo` (Louvre 1911; variantes 4 con la Mona Lisa, 1 pared vacía con los cuatro ganchos, 2/3 con
  la puerta del almacén entreabierta; de noche, `museum_night`: a oscuras y sin ninguna luz, ni
  claraboya ni farol; con luz de luna azul el usuario lo vio «todo azul» y pidió «oscuro, sin luz») y `buhardilla` (cuarto del ladrón con el baúl y la
  Mona Lisa asomando).
- Lugares de trenes (`src/motor/mundos/tren.ts`, 19-12-2026): `anden` (andén japonés con marquesina, cartel de
  estación, panel de salidas, máquina expendedora; variante par con un tren de tres coches), `cabina` (variante par:
  cabina moderna con consola, velocímetro, reloj de bolsillo y horario a la derecha, señal verde en (24, 3.6);
  impar: locomotora de vapor con fogón, manómetros y semáforo), `metro` (metro de Nueva York con azulejos, el coche
  con la puerta abierta en x 0 y el tablero de rayas) y `portal` (pasillo de pisos con la puerta azul, la llave y el
  felpudo). En vertical el campo de visión horizontal es de unos 13–16°: en la cabina la cámara va detrás del hombro
  mirando a +x, con el maquinista un poco a la izquierda del eje (mirando a +x, la derecha de la pantalla es +z).
- Rasgo `guantes: "#ffffff"` en `rasgos` dibuja guantes en las manos (maquinistas, revisores, mayordomos).
- Lugares del Ghost Army (`src/motor/mundos/ghost.ts`, 20-12-2026): `frente` (Normandía 1944: setos, granja,
  álamos, campanario; variante %6: 0 fila de cinco tanques de goma, 1 tanque que se infla con el compresor (T_INFLA),
  2 semioruga con la bocina gigante y anillos de sonido, 3 mesa de radio con lámpara junto a la tienda, 4 cinco tanques
  que aparecen de golpe (T_POP), 5 camino con dos bicis y un tanque levantado a 1,78 m) y `rin` (orilla del Rin de
  noche con juncos y sacos; al otro lado, tanques falsos, pontones, faroles y el pueblo). La bocina apunta a la
  izquierda de la cámara: encuadrarla de frente hace que los anillos tapen la toma.
- **Atardecer en exteriores abiertos:** con el sol bajo a contraluz, las sombras largas de los tanques y casas pintan el
  suelo de azul (parece agua). Si el suelo queda en sombra, usa `dia`. Las escenas de noche, las justas y con lámparas.
- Gorra de oficial (de plato): `sombrero: "policia"`; `militar` dibuja un chacó del siglo XIX.
- **Cuadros reales:** la Mona Lisa que sale en la pared, en las manos, en el baúl y en los insertos es la foto del
  original (dominio público, Wikimedia Commons) en `public/cuadros/monalisa.jpg`; `src/motor/cuadros.ts` la carga antes
  del primer cuadro. Si el archivo falta, se dibuja la caricatura de `toon.ts`. Al usuario la versión pintada a mano
  realista le dio miedo: para un cuadro famoso, mejor la foto del original.
- Personajes con `papel` y `rasgos` de `src/motor/reparto.ts`. Cada protagonista tiene un vestuario reconocible y
  la ropa es de su época.
- `fuentes`: cada dato con su enlace.

- **Gancho y fecha (21-12-2026):** el usuario no quiere la fecha ni el lugar escritos en pantalla (`cifra`): basta con
  que lo diga la voz. El gancho es una paradoja dicha como un hecho, con la acción ya en marcha en el primer cuadro
  (el general montado gritando), sin presentación.
- **Escenarios:** que el fondo cambie con cada idea (patio, salón, noche desde arriba, jardín, taller, campo) y verlos en
  diagonal, no de frente: al usuario le parecieron pobres los fondos repetidos.
- China antigua (`src/motor/mundos/wei.ts`, 21-12-2026): `patio` (variantes 1–10, ver el comentario del archivo: el
  carro gira con el tiempo del vídeo; 9 es un jardín con cerezos y 10 un cruce de caminos con la muralla), `corte` (salón
  del trono) y `taller` (engranajes). Los tiempos del carro están puestos para ese vídeo: para otro, usar la variante 3
  (sin carro) o cambiar los cuadros en `escena()`.
- Rasgos nuevos: `cruzado` (túnica de cuello cruzado, por la rodilla), `faja`, `laminas` (coraza), sombreros `guan`,
  `mian` y `casco_han`. Acción `corro` (de la mano) y `orbita` (un actor gira alrededor de un punto).

- Londres y Mozart (`src/motor/mundos/londres.ts`, 22-12-2026), todo esculpido: `tubo` (andén del metro con túnel de
  azulejos; variante par con el tren), `vestibulo` (tornos, casetas y reloj), `calleelm` (calle con la estación, autobús de
  dos pisos y cabina; de noche, farolas), `despacho` (monitores, equipo de música y panel de llaves), `escalera`
  (escaleras mecánicas; 2 = el tenor baja cantando), `viena` (salón de baile) y `fiesta` (cumpleaños con bola de espejos).
  **Lo que se mueve va atado a las palabras** con `dice('mozart')` (segundo en que se dice; `dice('gang', 1)` = la 2.ª
  vez): si cambia la voz, se recoloca solo. Los muros se ponen con `lamina()` (una talla repetida sobre cualquier curva) y
  `recorte()` (una talla con la forma que haga falta).
- Rasgos nuevos: sombrero `guardia` y `fiesta`, peluca, casaca con galón, fantasma (`ghost`), cresta, sudadera con capucha,
  chaleco reflectante, frac de tenor y barba cerrada. Acciones nuevas: `violin`, `flotar`, `opera`, `orejas` (se tapa los
  oídos), `sentado` (con `asiento`), `mazo`. Objetos de una mano (`lleva`): `bolso`, `panuelo`, `spray`, `impertinentes`,
  `batuta`.
- **Un fantasma tampoco atraviesa nada**: el usuario no quiere ver a nadie cruzar objetos, ni con esa excusa.
- Una persona real solo sale como caricatura simpática y sin nada que la deje mal (Pavarotti).

## 3. Voz
- ElevenLabs, **Liam con emoción** (modelo `eleven_v3`) desde el 18-12-2026. El usuario pidió «casi la misma voz
  que Ricks Clips, con emoción»; medido sobre un short suyo: su narrador habla unos 5 semitonos más agudo que nuestro
  Liam de antes, con más subidas y bajadas (rango ~14 semitonos) y casi sin pausas. Liam en v3 es lo más parecido.
  1. En `guion.json`, cada frase que lo necesite lleva `"voz"`: el mismo texto con etiquetas de emoción de UNA
     palabra delante (`[excited]`, `[dramatic]`, `[shocked]`, `[curious]`, `[warmly]`), unas 6–8 por vídeo.
     Las etiquetas cuestan créditos (cada carácter cuenta) y no salen en subtítulos ni en `palabras.json`.
  2. `ESTIRADOR=atempo FUNDIDO=25 ESTABILIDAD=0.0 PAUSAS=0.6 TEMPO=1.15 $V herramientas/voz_elevenlabs.py src/videos/<id> TX3LPaxmHKxFdv7VOQHJ 1.0 eleven_v3`
     (v3 habla despacio y con pausas: PAUSAS las acorta y TEMPO acelera sin cambiar el tono; la respuesta queda en
     caché y repetir con otros PAUSAS/TEMPO no gasta).
     **No pasar de TEMPO=1.15 ni bajar PAUSAS de 0.6, y siempre con `ESTIRADOR=atempo FUNDIDO=25`**: el 18-12-2026 el
     Turco con rubberband a 1.3 y PAUSAS 0.45 sonó «robótico» (lo dijo el usuario). Mejor una voz algo más lenta
     (2.8 palabras/s) que una voz robótica.
  Antes: Liam v2 (`ESTABILIDAD=0.3 ESTILO=0.55 TEMPO=1.1 … 1.15`), y antes Eric (`cjVigY5qzO86Huf0OWal`).
  Gasta unos 900 créditos. Antes mirar los créditos con `curl -s https://api.elevenlabs.io/v1/user/subscription`.
  El 19-12-2026 el usuario conectó otra cuenta de ElevenLabs; su clave no tiene el permiso `user_read`, así que esa
  consulta responde `missing_permissions` aunque la voz funcione. El campo `voz` puede llevar MAYÚSCULAS y `!`
  (la herramienta compara sin mayúsculas ni puntuación y deja en `palabras.json` el texto del guion).
  Si el plan es `free`, la descripción lleva «Voice: ElevenLabs (elevenlabs.io)».
  **El 20-12-2026 se comprobó que la cuenta conectada es el plan gratis (cuota de 10 000 caracteres al mes):** todo
  vídeo con voz de ElevenLabs lleva «Voice: ElevenLabs (elevenlabs.io)» en la descripción y no se puede monetizar.
  Con la cuota gastada responde `401 quota_exceeded`: pasar a vidIQ (abajo) con el sí del usuario.
- Si no quedan créditos de ElevenLabs, la misma voz (Liam, con etiquetas de emoción) sale por **vidIQ**
  (`vidiq_voiceover_generate`, unos 14 créditos de vidIQ por 800–900 caracteres). Gasta créditos: **pedir antes el sí
  del usuario** (primero `vidiq_daily_credits_claim`, que es gratis, y `quoteOnly` para el precio). Así se hizo Agloe
  el 19-12-2026:
  1. `scriptLines`: una línea por frase de `guion.json`, en orden, con sus etiquetas. **Tono emocionado, no
     curioso**: con `[curious]` en casi todo, el usuario la encontró «aburrida, no atrae» (él pedía una voz
     *llamativa*). Lo que se usó después: `[excited]` en casi todas las líneas, `[mischievously]` en la trampa,
     `[shouts]` en el momento fuerte («CAUGHT RED-HANDED!»), `[laughs]` en «Luckily…», `[whispers]` en «Unluckily…»
     seguido de `[excited]` en el giro, `[sarcastic]` en la ironía y `[sighs]` antes de la última frase.
     MAYÚSCULAS en 1–3 palabras clave por línea y «!» en las frases fuertes. **No añadir ni quitar palabras** respecto
     a `texto` (el alineador usa el texto de `guion.json`): solo etiquetas, mayúsculas y puntuación.
  2. Bajar cada `lines[i].audioUrl` (assets.vidiq.com) a `out/<id>/vidiq/linea_00.mp3`, `linea_01.mp3`, …
  3. `LINEAS=out/<id>/vidiq ESTIRADOR=atempo FUNDIDO=25 PAUSAS=0.6 TEMPO=1.2 $V herramientas/voz_elevenlabs.py src/videos/<id> TX3LPaxmHKxFdv7VOQHJ 1.0`
     (no llama a ElevenLabs: los tiempos por palabra salen de `herramientas/alinear.py`, sin red ni créditos; si una
     palabra no está en su diccionario, añadir sus fonemas en `EXTRA` o el número en `NUM`). En este modo cada
     palabra se recorta a su sonido real y de los huecos solo se quita silencio: la risa y el suspiro se quedan
     enteros. La voz emocionada habla más despacio (≈2.5 palabras/s en bruto): con atempo 1.2 queda en ≈3.0.
     (atempo a 1.2 es otra cosa que rubberband a 1.3, que fue lo que sonó robótico; si el usuario dice que suena
     acelerada, volver a 1.15.)
  4. Si el vídeo ya estaba planificado con otra voz: plan, `$V herramientas/remap_zooms.py <palabras viejas> <retoques viejos> src/videos/<id>` (con los retoques viejos puestos), y plan otra vez.
- **Sin créditos: voz gratis con emoción (26-12-2026, vídeo de la roca).** `herramientas/voz_libre/` narra en este ordenador con
  Chatterbox Turbo (Resemble AI, licencia MIT: no hay que poner créditos en la descripción y se puede monetizar). Medida con las mismas
  herramientas que Liam: igual de aguda (≈170 Hz) y con las mismas subidas y bajadas, y más natural (4,3 sobre 5); un pelín menos enérgica.
  Pasos (`$L=/home/user/voz_libre/venv/bin/python`, `$O=/home/user/oidos/venv/bin/python`):
  0. Si no está instalada: `bash herramientas/voz_libre/instala.sh` (baja el modelo, 3,3 GB).
  1. En `guion.json`, `voz.bloques`: de 3 a 5 párrafos de 10–15 s con etiquetas (`[surprised]`, `[happy]`, `[angry]`, `[gasp]`, `[sigh]`,
     `[chuckle]`…). Sin las etiquetas, el texto tiene que ser el de `frases`, en orden. Párrafos largos: suena mucho más viva que frase a frase.
  2. `$L herramientas/voz_libre/narra.py src/videos/<id> out/<id>/libre 6 0.9` (6 tomas de cada párrafo; se puede parar y seguir).
     (Mientras no esté la voz: `python3 herramientas/voz_libre/provisional.py src/videos/<id> 3.5` calcula del guion unos tiempos provisionales para ir montando lugares, tomas y música; con la voz de verdad todo se recoloca solo.)
  3. `$O herramientas/voz_libre/elige.py out/<id>/libre` (las dicta y las ordena: palabras bien dichas, naturalidad y energía).
  4. `$L herramientas/voz_libre/monta.py out/<id>/libre src/videos/<id>/voz_libre.flac [párrafo=toma …]`.
  5. `$V herramientas/partir_voz.py src/videos/<id>/voz_libre.flac src/videos/<id> out/<id>/vlibre`, luego
     `$V herramientas/voz_libre/limpia.py src/videos/<id>/voz_libre.flac out/<id>/vlibre/tiempos.json out/<id>/libre/quitado` (quita risas y toses
     sueltas entre palabras, que el dictado no ve) y otra vez `partir_voz.py`.
  6. `LINEAS=out/<id>/vlibre ESTIRADOR=atempo FUNDIDO=25 PAUSAS=0.5 TEMPO=1.08 $V herramientas/voz_elevenlabs.py src/videos/<id> libre 1.0`,
     `$V herramientas/pausas.py src/videos/<id>` y, si el final pide una carcajada, `$V herramientas/voz_libre/risa.py src/videos/<id> <risa.wav> .28 -2 1.08`.
  Ojo: una sola prueba de voz a la vez (dos a la vez van a la mitad); `[happy]` a mitad de párrafo suele soltar un «hahaha»; con «And…» delante a
  veces repite la frase anterior (lo caza el dictado); dos frases muy cortas seguidas («Don't sweat. Don't sneeze.») las suele decir dos veces, y a
  veces se come la primera palabra del párrafo («So» se entiende «See»).
  Si ninguna toma de un párrafo sale entera bien, no hace falta volver a tirar: `$O herramientas/voz_libre/palabras_toma.py out/<id>/libre t3_0 t3_1 …`
  enseña en qué segundo cae cada palabra y `$L herramientas/voz_libre/empalma.py out/<id>/libre t3_9 t3_1:0-2.7 t3_1:3.44-5.8 t3_5:7.2-99` cose los
  trozos buenos en una toma nueva (t3_9) con el mismo volumen y el mismo brillo. Cortar siempre en un silencio y volver a dictar la toma cosida. El usuario decide si prefiere Liam: 14 créditos de vidIQ con su sí.
- Último recurso (sin emoción): `KOKORO_DIR=/opt/voz $V herramientas/voz.py src/videos/<id> am_eric 1.2`.
- Meta: 3.2–3.8 palabras/s y que ningún silencio pase de 0.35 s.
- **Voz de una sola toma (21-12-2026, la que más se parece a la referencia: 3.7 palabras/s y sin pausas).** En vez de
  `scriptLines`, todo el guion seguido en `script` (la entonación pasa de una frase a otra), con etiquetas moderadas.
  1. Guardar el mp3 en `src/videos/<id>/voz_vidiq.mp3`.
  2. `$V herramientas/partir_voz.py src/videos/<id>/voz_vidiq.mp3 src/videos/<id> out/<id>/vidiq` (la parte por frases y
     guarda los tiempos por palabra).
  3. `LINEAS=out/<id>/vidiq ESTIRADOR=atempo FUNDIDO=25 PAUSAS=0.45 TEMPO=1.2 $V herramientas/voz_elevenlabs.py src/videos/<id> TX3LPaxmHKxFdv7VOQHJ 1.0`
  Carro: 136 palabras = 37 s (3.68 palabras/s, 180 Hz). Con esta voz el guion puede tener 130–140 palabras.
  Mozart: 136 palabras = 41,3 s (3.3 palabras/s) más 1,6 s de respiros; el guion lleva más frases cortas con «!» y «?».
- **Respiros a propósito (22-12-2026):** `"pausa": 0.6` en una frase de `guion.json` deja ese silencio justo detrás, para que
  se vea un chiste o suene un golpe de música. Después de la voz: `$V herramientas/pausas.py src/videos/<id>` (corre voz,
  palabras y volumen a la vez; repetirlo no añade nada). Dos o tres por vídeo, no más.
- Con la voz de vidIQ línea a línea (`scriptLines`) el vídeo sale a unas **2.5 palabras/s** (Onoda: 121 palabras = 48 s). Para quedar en 35–45 s,
  escribir **unas 100–105 palabras**; no subir TEMPO por encima de 1.2 para compensar.

## 4. Plan y escenas
- En `retoques.json`, `"entrada": "corte"` en una toma del mismo lugar evita que la cámara viaje desde la toma
  anterior (para saltos de tiempo como «At dawn…»: si no, el planificador alarga el viaje y la cámara pasa segundos
  mirando una pared).
1. Generar el plan:
   `npx esbuild herramientas/plan.ts --bundle --platform=node --format=esm --outfile=out/plan.mjs --log-level=warning && node out/plan.mjs src/videos/<id> 7`
2. Registrar la composición en `src/Root.tsx` (copiar la de `Lustig`).
3. Sacar fotos sueltas de cada toma y mirarlas todas:
   `node herramientas/fotos.mjs <Comp> out/<id>_ <cuadros> 0.5`
4. Zooms de golpe (estilo referencia) en la palabra clave de cada toma: en `retoques.json`,
   `"zooms": [{"f": <cuadro de la palabra − 1>, "k": 0.12–0.22, "foco": "cara:<personaje>"}]` (con `hasta` si en la
   misma toma hay otro). **Siempre con `foco`** (desde el 19-12-2026, el usuario pidió «hazlo igual que Ricks
   Clips»): la cámara se lanza en ~15 cuadros a la cara del personaje que reacciona o a un objeto `[x, y, z]`
   (letrero, mapa) y el desenfoque sigue al foco. `camara.ts` multiplica k por 2.4 (tope 0.55 = ×2.2).
   Si el foco es un letrero, k ≤ 0.11 y foco un poco por debajo del letrero para que se vea el contexto.
   Líneas de velocidad (manga) en los 2–3 momentos más fuertes: `"lineas": [{"f": <cuadro>, "d": 18–24}]`.
   Globos `sudor`, `enfado`, `idea`, `exclamacion`… en las reacciones (`actores.<id>.globo` y `globoF`).
   **Variedad como la referencia:** no todo de día. En `retoques.json`, `"hora": "noche"` en las escenas de secreto,
   plan o vacío (noche azul con un farol o antorcha encendida) y `"atardecer"` en el final triste o tranquilo.
   Al menos un plano desde abajo (cámara a ~0.7 m mirando arriba) en el momento de enfado o poder y un picado
   (cámara a ~3 m mirando abajo) en el de sentirse pequeño. Piel del reparto clara (`piel: #f8f3ee`).
   Sacudida (`golpe` en la frase del guion) en los 2–3 impactos más fuertes; `quitarEfectos` si la estrella de
   impacto cae encima de un personaje.
   **Planos detalle con gráficos (desde el 19-12-2026, medido en un short de la referencia que mandó el usuario):**
   la referencia corta cada 1–2 s a un objeto con texto que cambia con la voz (pantalla con cuenta atrás, móvil con
   «No GPS», radar con «LOCK»). Aquí: **8–10 por vídeo, uno cada 4–6 s**, con `grafico` en la frase de `guion.json`:
   `"grafico": {"tipo": "mapa", "titulo": "New York State", "desde": "fake", "pasos": [{"palabra": "fake"},
   {"palabra": "Agloe", "texto": "Agloe", "sub": "(fake town)"}, {"palabra": "stolen", "sello": "STOLEN!"}]}`.
   - Tipos: `papel` (carta, aviso, expediente), `mapa` (punto rojo con nombre), `periodico` (titular), `telegrama`
     (máquina de escribir), `cartel` (tablas pintadas) para historias antiguas; `pantalla` (texto verde que brilla,
     alerta roja con `sello`) para historias modernas o de ciencia.
   - Cada paso cae en su `palabra`: `texto` (1–5 palabras, entra con un pop), `sello` (cae de golpe y tiembla la
     cámara: la palabra fuerte), `tachar: true` (raya roja: «fake», «gone», «closed»), `color`.
   - Corta en `desde` y vuelve a la escena ~1 s después del último paso (o en `hasta`). Mejor en la frase que
     explica algo (el mapa, la carta, la noticia) y nunca en la reacción de un personaje con zoom a su cara.
   - **Nunca nombres de marcas o empresas reales** en `titulo` ni en los textos: títulos genéricos («Road Atlas
     1937», «The Daily Courier»).
   - A mano en `retoques.json`: `"insertos": [{"a": <cuadro>, "b": <cuadro>, "tipo": "papel", "titulo": "Notice",
     "pasos": [{"f": <cuadro>, "texto": "..."}, {"f": <cuadro>, "sello": "..."}]}]` (sustituye al del guion).
   - El sonido: `banda_<id>.py` pone whoosh al entrar, roce de papel, golpe en cada sello y rotulador al tachar
     (copiar el bloque «planos detalle» de `audio/banda_agloe.py`).
   **Cámara holandesa** en 2–3 momentos de tensión o desconcierto: `"giro": 6–8` (grados) en las llaves de cámara de
   `retoques.json`, bajando a 3–4 en la última llave (signo alterno entre tomas).
5. Buscar y corregir con `retoques.json` (cámaras con `u` 0..1, `dof`, `zooms`, `variante`, `_personajes`):
   - cámaras metidas en paredes;
   - objetos delante de las caras;
   - personajes cortados;
   - lugares vacíos o pobres: si falta detalle, añadir props de `src/motor/mundos/rico.ts`;
   - cifras que se salen del cuadro.
6. Si un lugar no existe, construirlo con el mismo nivel de detalle que `paris.ts` antes de renderizar.
   - **Muebles 3D CC0 (KayKit)**: `bash herramientas/modelos.sh` (una vez por sesión, antes de fotos y render) los
     deja en `public/modelos/`. Se ponen con `poner(R, 'furniture/lamp_standing', x, y, z, giro, {alto})` de
     `src/motor/modelos.ts` y se añaden a `MODELOS_DE[<lugar>]` para que se precarguen.
   - **Los muebles van donde mira la cámara** (a los lados y encima de lo que se encuadra, no en paredes lejanas
     tapadas). Lámparas encendidas con `halo()` para luz cálida en el cuadro, como la referencia.
   - Vestuario de época en `guion.json` (`rasgos`): `sombrero: fedora`, `cuello`, `solapas`, `corbata`,
     `pajarita`, `panuelo`, `delantal`. Personajes sin ningún detalle se ven pobres.
7. **Los animales se dibujan como animales** (lo pidió el usuario): nunca un cuerpo de persona con cabeza de animal.
   Ya hay perro (`papel: perro`) y cerdo (`papel: cochino` o `cerdo`) a cuatro patas en `src/motor/animales.ts`.
   Para otro animal (gato, caballo…), dibujarlo allí con el mismo estilo antes de usarlo. El animal entero tiene que
   caber en el cuadro (los de cuatro patas son largos: cámara un poco más lejos).

8. **Escenarios esculpidos: es el nivel que quiere el usuario** (21-12-2026, sobre el vídeo 12: «hazlo todo como los
   árboles y los leones»). Nada de cajas, cilindros y bolas lisas a la vista: cada objeto que se ve de cerca es una
   escultura propia.
   - Se hacen con `herramientas/esculpir.py` (formas en `figuras_wei.py`, ayudas en `barro.py`):
     `/opt/voz/venv/bin/python herramientas/esculpir.py <figura> --h 0.0065`. Tardan segundos. Sale un `.glb` en
     `public/esculturas/` (va en git). Con `--h 0.011 --sin-glb --ver x.png` se mira antes.
   - Para una figura nueva: una función que devuelve una `Pieza`, su entrada en `FIG` y en `PARTES` (caja, celda,
     triángulos). `Relieve` sirve para tallar tablas (puertas, biombos, paneles) y `cabezad` pone cabezas de dragón.
   - En la escena: `ponerEscultura(R, nombre, x, y, z, escala, giro, {luz, propia, brillo, sombra})`, y el nombre en
     `DE[<lugar>]` de `motor/esculturas.ts`. `propia` = luz que da ella (faroles, fuego, noche).
   - Ya hay, para reusar: pino, cerezo, pico, terraza, roca, mata, loto, linterna, león, farol, puerta, pilar, columna con
     dragón, trono, biombo, brasero, llama, escalera, baranda, ruedas, engranajes, banco, estante, flecha y postem (letreros).
   - Tejados de tejas de verdad: `tejado()` y `tejadillo()` de `mundos/wei.ts` (por debajo, el alero va pintado: `VIENTRE`).
   - **Dibujo nítido, no colores por vértice** (así se ven los adornos como en la referencia). Hay dos caminos y los dos
     salen de la misma escultura:
     - Piezas planas (`PLANAS`: puerta, biombo, ventana): `… esculpir.py puerta --hornear` hace `puerta.jpg` de frente.
     - Todo lo demás (`TEXTURA`, en puntos por metro): `… esculpir.py <figura> --h 0.0065` desdobla la malla y hornea
       `<figura>.jpg` (color) y `<figura>_n.jpg` (relieve). **Los tres archivos van siempre juntos** (`.glb`, `.jpg`,
       `_n.jpg`). Con `--dir out/<video>/tex` se hornean aparte y se copian al final a `public/esculturas/`. Tardan de 4 a
       55 s cada una. Hace falta `xatlas`: `/opt/voz/venv/bin/pip install xatlas` (contenedor nuevo).
     - Una figura nueva se apunta en `TEXTURA`: 640–800 si se ve de cerca, 240–420 si es de fondo.
   - **Ajustes de las piezas horneadas (22-12-2026):** en el `figuras_*.py` de cada una, `VETEADO = {'bus': 0.010}` baja las manchas
     del pintado a mano (chapa, plástico: con el normal parecían sucios); `@repetible(ancho)` delante de una pared que se repite hace
     que la última pieza case con la primera (si no, a cada tramo sale una fila de ladrillos de dos colores); `BARNIZ` pinta encima de
     una pieza plana ya horneada un brillo transparente (el del espejo, tallado, parecían dos palos apoyados en la pared).
   - **Girar un plano entero (22-12-2026):** si tres planos seguidos en el mismo sitio enseñan el mismo fondo de frente, girar la
     cámara, los actores y el foco juntos alrededor de un punto (`gira(id, Q, grados, z0)` en los retoques de Mozart): la composición queda
     igual y el fondo cambia y se ve en diagonal, como en la referencia. Al girar aparecen cosas que nadie había mirado:
     en Mozart, unas ventanas de noche en una escena de día.
   - **Dibujos cortados en línea recta (22-12-2026):** cada personaje se dibuja en un lienzo de 600x1000; lo que sobresalía (la pluma
     de la dama, el mazo, los brazos de Pavarotti) salía cortado. Ahora el lienzo lleva margen (`PADX`, `PADY` en `cardshade.ts`)
     y `choques.mjs` avisa con una línea `lienzo …` si algo aún no cabe: tiene que salir sin ninguna.
   - **Detalles de la cara cuando mira a la izquierda (22-12-2026):** mirar en grande, a tamaño real, cada primer plano con el
     personaje girado a la izquierda. Al jefe le caía el pendiente encima de la tirita y parecía una pipa; al del gorro de lana, la
     gota de sudor le caía sobre la lana. Ya va solo (`caraExtra`, `sitioGota` en `toon.ts`), pero otro sombrero o adorno nuevo
     puede volver a hacerlo: el sudor siempre en la piel, el pendiente siempre en la oreja de detrás.
     También pasaba de perfil (la gota encima del pelo parecía una horquilla). Con las hojas pequeñas no se ve: antes de juntar,
     sacar 2 cuadros de cada toma a 480 px de ancho y mirarlos de cuatro en cuatro.
   - Mirar qué queda justo encima de una cabeza: Mozart parecía colgado de la bola de la lámpara del salón.
   - Lo que vuela (monedas, papeles) no pasa por delante de una cara: una moneda de canto en la boca parecía un puro.
9. **Nadie atraviesa nada** (norma del usuario). Antes de renderizar, y otra vez si cambia algo:
   `TEMP=/home/user/tmp TMP=/home/user/tmp node herramientas/choques.mjs <Comp> 1` (unos 15 s para todo el vídeo).
   Con la geometría de verdad dice qué pieza 3D o qué personaje corta a cada personaje, en qué cuadros y a qué altura
   (`choque …`; tiene que decir «sin choques») y quién sale cortado por la orilla (`cortado …`: normal al entrar o salir
   corriendo; mal si está hablando). En el carro encontró una vara que cruzaba al general y una rueda que cortaba al
   inventor. No mira pared contra pared ni la hierba. Si un brazo asoma por la orilla antes de que entre su dueño,
   `"desde": <cuadro>` en ese actor lo esconde hasta entonces.
   Desde el 22-12-2026 dice también **`lavado …`**: el halo de una lámpara está entre la cámara y una cara y la blanquea
   (o alguien cruza el halo y cambia de color de golpe, como el jefe de Mozart al salir por la puerta). Se arregla
   llevando el halo al fondo o haciéndolo pequeño (en una fila de farolas los halos se suman: 1,35 m y 0,12–0,36).
10. **El sudor va en la cara** (`globo: 'sudor'` ya lo dibuja en la frente y las sienes, resbalando). Y una risa es una
    risa: sin insertos de papel ni gráficos que la expliquen.
11. Los efectos `impacto` (estrella de chispas) los pone el planificador solo y caen encima de la cara o del pecho en los
    primeros planos: quitarlos con `"quitarEfectos": true` y poner a mano solo los que hagan falta en `"efectos"`.
12. **Personajes al nivel de la referencia** (21-12-2026; `skill/toon.ts`): telas con dibujo y pliegues, armadura de
    placas, cinturón con jade, brazos negros por delante del cuerpo. Gestos nuevos (`accion`): `dedo` (el dedo en alto,
    «una cosa»), `alto` (la palma, «parad») y `cruzar` (brazos cruzados, chulería). Las cejas nunca pisan el casco ni el
    pelo: si se dibuja un sombrero nuevo, añadir su borde en `frente()`.
13. **Enfoque automático**: el motor deja nítidos a todos los personajes de la toma. Si además hay un objeto que se tiene
    que leer (letrero, estatua), añadirlo en `retoques.json`: `"dof": {"cInf": 12, "foco": [x,y,z], "nitido": [[x,y,z]]}`
    (el objeto entero, porque sustituye al anterior; `cInf: 0` = todo nítido).
14. **Mirar las fotos a tamaño completo** (escala 1) de los primeros planos y no solo la hoja pequeña: las caras borrosas,
    las letras ilegibles y las cejas sobre el casco solo se vieron así. Y contar que nadie salga cortado por la orilla.

15. **Campos nuevos en `retoques.json` (22-12-2026)**, dentro de `actores.<id>`: `asiento` (altura de la silla en metros, con
    `accion: sentado`), `escala`, `alzado` y `hastaAlzado` (sube o baja mientras se mueve: escaleras, fantasma), `hasta` (cuadro
    en que se esconde), `brota` (sale creciendo de un punto, p. ej. de un altavoz), `aura` (tamaño del halo del fantasma; 0 = sin
    halo), `llega` (alcanza su sitio antes de que acabe la toma). Y por toma: `mas` (actores que el guion no nombra) y `quitar`.
16. Si cambia la voz o una pausa, **planificar dos veces**: los retoques que leen los cuadros de las palabras los cogen del plan
    anterior.
17. **Repaso del borrador (lo que se escapó en Mozart, 22-12-2026).** Mirar en cada toma:
    - ¿Hay media pantalla vacía (pared, techo o cielo liso)? Se llena con algo que tenga que ver con lo que dice la voz: el
      altavoz justo encima del banco cuando se habla de la música, serpentinas en el techo de la fiesta.
    - ¿Alguien del fondo se ve lavado, como con niebla? Suele ser un `halo()` grande entre la cámara y él: 2–3 m bastan.
    - De noche, nada de todo azul: luz cálida que sale de puertas y escaparates, y un motivo para mirar (Mozart en la puerta).
    - Si el plan dice «continua», los personajes que se ven al pasar tienen que estar en las dos tomas (`mas`), o aparecen de golpe.
18. **Repaso a tamaño real (obligatorio: el usuario dijo «está bugeado» de un vídeo que en las hojas pequeñas se veía perfecto).**
    - Fotos a escala 1 y mirarlas en dos mitades: `bash herramientas/mitades.sh <carpeta de trozos> <salida> <cuadro>…` (cada mitad a
      1080x960). En una hoja de cuadros pequeños NO se ven: puntos negros sueltos, rayitas claras, texturas pixeladas, un círculo
      vacío, un poste que atraviesa el techo.
    - **Tres cuadros seguidos** de cada toma con la cámara rápida: lo que parpadea solo se ve comparando vecinos.
    - Puntitos o estrellas negras: las pone la tinta del contorno donde una pared toca a otra a escondidas. Para saber de dónde salen,
      `REMOTION_TINTA=3` delante de `fotos.mjs` enseña solo la tinta (`4` = la imagen sin limpiar, `5` = la tinta en bruto).
    - **Rendijas entre paredes**: `REMOTION_FONDO=1 … fotos.mjs <Comp> r_ <f,f,…> 1` pinta el fondo de rosa fuerte; después
      `$V herramientas/rendijas.py r_*.jpg` dice dónde se ve rosa. Todo lo que salga es un agujero (salvo luces de fiesta moradas).
    - Una pared interior no puede acabar justo en el plano de la fachada: asoma su canto como una rayita que va y viene. Que acabe
      4 cm antes, y que la moldura monte 1 cm sobre lo que tapa.
    - Escalones, bordillos y suelos: lo que se hunde en el suelo lleva debajo una caja oscura; si no, se ve el cielo por la junta.
    - Texturas: `python -I herramientas/densidad.py public/esculturas/*.glb` dice qué pieza tiene menos detalle que el resto.
    - **Nada de manchas planas transparentes**: círculos grises de polvo, aros lisos de sonido, nubes de óvalos pegados. Es lo primero que se
      ve barato. El polvo de un golpe se hace con los efectos `nube` (nube de dibujo con contorno y tres tonos) y `cascote`
      (trocitos que saltan y caen), no con `polvo`; las ondas de un altavoz, con `ondas()` (trazo de luz de grosor desigual).
    - Lo que sale de un sitio (notas, chispas) sale repartido, cada uno hacia su lado (`abanico` en `notas()`), nunca en montón.
    - Todo lo redondo que se ve de cerca lleva 96–180 lados: con 40 se le notan las esquinas.
    - **Motas de luz**: el motor las apaga al pasar por una cara (`cabezas` en `motor.ts`); un puntito de luz junto a un ojo parece un
      fallo. En un vídeo ya dibujado se pueden quitar sin repetir el render: se suman al final con una fórmula exacta (`ambiente`).
    - **Restos de otros vídeos**: un dibujo reutilizado puede traer detalles de su historia (el perro llevaba migas de pizza en el
      morro). Mirar de cerca cada animal y cada objeto que venga de otro vídeo.
    - **Puños, cuellos y volantes**: formas cerradas con su contorno entero, que se abren hacia la mano; con `band` quedan cajas
      sueltas sin raya en dos lados. Mirarlos en el primer y en el último cuadro, que es donde el personaje sale más grande.
    - **Adornos repetidos de una fachada** (piedras del remate, ventanas): repartidos entre las columnas, nunca cortados por ellas.
      Para cambiar solo un trozo de una talla plana no hace falta hornearla entera: `hornear()` con una caja pequeña y pegar el trozo.
    - Las notas que salen de un altavoz nacen ya separadas de él: pegadas al cono, la tinta del borde les cruza por encima.
    - Todo lo que en la cámara va cuadro a cuadro (golpes, signos alternos) se calcula con el cuadro redondeado: con las
      muestras del desenfoque salía un cuadro suelto con las figuras dobles en cada golpe. `parpadeo.py` lo canta.
    - Mirar también los techos y las cosas colgadas: un fresco cortado en diagonal, una varilla que no sujetaba nada, un reloj que
      tapaba una letra del cartel.
    - **Nadie repetido**: en una multitud no puede haber dos iguales juntos (se nota enseguida); variar ropa, pelo y altura.
    - Lo que está vacío arriba o al fondo se llena con algo del sitio (al final de las escaleras del metro, su letrero).

- **De la mano** (`accion: corro` + `orbita`): el motor junta solo las manos de cada pareja de vecinos (`manosEnCorro`);
  el que corre por fuera lleva el brazo libre. En el mapa del suelo, `huellas(..., true)` sigue exactamente los pies.
- Para que un brazo llegue a un punto justo: tercer valor `"punto"` en `ArmAngles` (`skill/toon.ts`): los dos números son
  el sitio de la mano en el dibujo, no ángulos.
- `variante: 0` en `retoques.json` no hace nada (se toma como «sin poner»): usar un múltiplo del número de variantes.

19. **El molde de la referencia, comparado cuadro a cuadro con sus últimos vídeos (23-12-2026, el usuario: «el siguiente hazlo mejor,
    estilo Ricks Clips, y historias como las suyas»).** El vídeo del sumo (`src/videos/sumo/`) es el modelo a copiar en adelante:
    - **Una luz dominante distinta por escena** (noche morada y foco dorado, cielo azul con alfombra roja, vapor turquesa, verde de
      pantalla, azul de comisaría…): al pasar el vídeo deprisa, cada idea es de un color.
    - **Cabezas casi blancas** con una sola sombra suave, contorno oscuro grueso y caras simples, delante de fondos medio oscuros y
      desenfocados. Uno o dos personajes GRANDES por toma; algo desenfocado en primer término; cámara baja o alta, nunca a la altura
      de los ojos toda la historia.
    - **Un objeto héroe** en plano muy cercano y con letras que se leen (la calculadora con su tira de papel, el tablón de quince
      combates con ✓ y ✗, el móvil del mensaje).
    - **Al menos una vista gigantesca** (el estadio entero con miles de espectadores).
    - **Historia de uno del que se ríen y luego tiene razón**, después el mecanismo, y la última palabra con ironía.
    - **Ritmo:** unas 20 tomas grandes por minuto (34 con los cambios de plano en 45 s), 3–5 s por sitio, reacciones que cambian dentro.
20. **Tomas escritas a mano** (sin `plan.mjs` ni `retoques.json`): `src/videos/<id>/tomas.ts` con `toma()`, `act()` y `c()` →
    `npx esbuild herramientas/plan_manual.ts --bundle --platform=node --format=esm --outfile=out/plan_manual.mjs --log-level=warning --external:esbuild && node out/plan_manual.mjs src/videos/<id>`.
    Escribe `proyecto.json` y avisa de clones, cámaras paradas o temblonas y cuadros que no encadenan. **Hay que repetirlo después de
    cada cambio en `tomas.ts`**: las fotos y el render leen `proyecto.json` (dos jueces nuevos «no salían» por eso).
    Toda escultura que use un lugar tiene que estar en su lista de `src/motor/esculturas.ts`.
21. **Trucos y trampas del sumo:**
    - Efecto `golpe` (estrella de cómic naranja): SIEMPRE detrás de las caras (z más lejos que los personajes). `nube`: polvo de dibujo.
    - `lluvia(M, R, n, geo, mat, centro, caja, velocidad, colores, k, desde, hueco, tope)`: `hueco` deja libre el centro delante de las
      caras y `tope` (0.05) esconde el papelito que pasa pegado a la cámara (salió una hoja verde gigante delante del coche). Si un
      `M.anim.push` cambia el `hueco`, va ANTES de llamar a `lluvia`; si no, el primer cuadro usa el valor viejo.
    - Papeles y sobres que caen: `MeshBasicMaterial`; con luz de escena, los del suelo se ven negros.
    - Brazos: una sola pieza con su tinta entera; la raya del antebrazo sigue hasta el codo (si no, quedan «bigotes» junto a la mano), y
      las dos rayas del pecho van a la par: si los brazos dejan ver solo una, parece una cicatriz (`rayaPiel` con `par`).
    - Las manos heredan el gesto de la llave anterior: poner `mano` en cada llave que lo cambie. El codo solo cambia de lado con el brazo
      estirado del todo.
    - Límites del dibujo ancho: puños hasta x ≈ 672; mano abierta, que señala o con un objeto, entre 0 y 600.
    - Letras que aparecen en una pantalla: crecen de 0.55 a 1 en su sitio, nunca pasan de 1 (se montaban unas sobre otras).
    - Resplandores y destellos de cámara: detrás de la cara o encima del objeto, nunca delante de los ojos.
    - El detector de rendijas confunde la ropa y las cortinas rosas o moradas con agujeros: mirar a ojo lo que diga del estadio y la calle.
    - Quien cae girando (`giro`) se mete en el suelo si nadie lo sube: pierna, brazo y barriga salían cortados en recto. Con `firme`
      (-1 o 1) una pierna se queda recta en el suelo y `alza` va por llaves: punto más bajo = 0.92·escala + alza − 0.00246·(lo que
      baja el dibujo ya girado). Mirar SIEMPRE el borde de abajo a tamaño real: si falta la línea negra, está hundido.
    - `nube`: apoyarla con `pos` y = +0.055 × `tam`. Con y negativa el suelo la corta y se queda sin contorno por abajo.
22. **Trucos y trampas del árbol de la selva (`src/videos/arbol/`, 24-12-2026):**
    - **Barridos de cámara:** si dos llaves piden más velocidad que el límite (`VEL_MAX`), el motor mete un salto a mitad de la toma: el
      personaje desaparecía de un cuadro a otro, con un cuadro fantasma. Ahora `plan_manual` avisa («el barrido de cámara es demasiado
      rápido y salta»): alargar el barrido (con `glide`) o partir la toma en dos con un corte limpio.
      Para verla cuadro a cuadro: `herramientas/revision/velocidad.ts` (cómo se usa, en su primera línea). **Con la voz de verdad los tiempos
      cambian y hay que volver a mirar todos los barridos** (el del chispazo del billete, 27-12-2026, pasó de caber a saltar).
    - **Probar un encuadre sin hacer fotos:** `python3 herramientas/revision/encuadre.py "px,py,pz>lx,ly,lz@fov" cosa=x,y,z …` dice dónde cae
      cada cosa en el cuadro (entre −1 y 1 se ve). Una mano o un brazo que entra tiene que salir del cuadro a más de medio metro de la
      cámara: más cerca se corta solo y se le ve la punta. Y que entre por el lado hacia el que se va: si cruza el centro, tapa lo que importa.
    - **Lo que corre (una chispa, una pelota) va al paso de la cámara**, no al revés: poner su recorrido por cuadros para que esté siempre
      entre −0,8 y 0,8. La chispa se salía por la izquierda en 5 de sus 18 cuadros y nadie la veía.
    - **El golpe clave tiene su propio plano.** El «boom!» de la policía quedaba detrás de la cabeza de la abuela: ahora la cámara mira a la
      puerta, revienta y entran. Si la palabra más fuerte de la frase no se ve en 0,3 s, falta un plano.
    - **Luces y objetos junto a un corte:** lo que se enciende o aparece a 1–4 cuadros de un corte se ve como un destello (el sensor salía
      dos cuadros a oscuras; la bola del primer plano asomaba tres cuadros antes). Pasar
      `python3 herramientas/bordes.py src/videos/<id> src/motor/mundos/<lugar>.ts` y ajustar al cuadro exacto del corte (±0.5).
    - **Selva vista desde el aire:** copas con hojas pintadas (`hojas` en `ponerEscultura`/`siembra`, textura `copaTex`) y muchas; lisas
      parecían piedras, y los claros vacíos se tapan con copas pequeñas.
    - **Agua:** la de la skill al atardecer dibuja rayitas rosas que parecen gusanos. Para un río, `aguaRio` de `jungla2.ts`: ondas largas
      de borde suave, color por distancia y el reflejo de la barca. Luces que flotan: `luces(…, { flota: true })`; sin eso el agua corta el
      resplandor en línea recta. Bolas de luz con `bolaLuz` (cristal); de un solo color parecen confeti.
    - **Rayos de luz:** punta y nacimiento transparentes (color por vértice). Con el borde duro parecen cristales rotos.
    - **Telas:** una tabla plana canta mucho; malla con pliegues y colores por vértice, y separada de lo que tapa.
    - **Ristra de luces alrededor de alguien:** la última vuelta salta del cuello al sombrero, nunca por delante de los ojos.
    - **Personaje en una orilla o cuesta:** mirar que se vean los zapatos; en el río estaba hundido 23 cm (se arregla con `alzado`).
    - **La misma cifra en dos tomas seguidas** ya no se apaga en el corte.
    - **Atardecer y objetos grandes:** con el sol a 7° la sombra empieza a 40 cm del objeto y debajo de los troncos quedaban manchas de luz
      marrones. Se quita con `material.shadowSide = THREE.FrontSide` en esa escultura (con su propio valor de `luz` para no tocar a las demás).
    - **Color:** `color.py` frena mucho menos los rojos (`ROJO`): con el freno entero, la boina y el botón rojo salían rosados.
    - **Repetir cuadros con dos `render_cuadros.sh` a la vez:** en la misma carpeta, dar a cada uno tramos distintos; si los dos llegan al
      mismo, escriben el mismo archivo.
    - **Efectos de sonido muy cortos:** probarlos sueltos con `oidos/parece.py`. Un timbre cortado en seco suena a «fallo», una risa puede
      empezar por la aspiración y un sollozo de medio segundo sonaba a risa de bruja: elegir el trozo con `desde` y dejar cola en `sale`.
23. **Escenas que comparten tiempos con el decorado (final del sumo v2, 24-12-2026):**
    - **Una sola línea de tiempo:** `src/videos/sumo/final.ts` tiene los cuadros clave (`FIN`) y las curvas (vuelos, caída de la copa).
      La leen las tomas, los decorados y la música (`banda_sumo.py`), así que mover un golpe lo mueve en los tres sitios a la vez.
    - **Dos personajes que levantan algo pesado:** acción `alzar` y `manos: [{f, l, r}]` en el actor (puntos del MUNDO, cuadro a cuadro):
      las manos no se separan del objeto aunque se tambalee. Con ángulos de brazo la copa flotaba por encima de ellos.
    - **Montón de gente tumbada:** las tarjetas de los tumbados miran todas a la cámara desde el centro del cuerpo (`encara`, automático);
      antes el brazo de uno salía cortado en recto por el de al lado.
    - **Celebrar desde el suelo:** acción `sentado_viva`. Las estrellas de mareo ya siguen la cabeza de quien está sentado.
    - **Que la cámara se balancee con ellos** cuando algo pesa: llaves de cámara calculadas con la misma curva que el objeto.
    - **Luces que se apagan por filas:** tres escalones a 7 cuadros uno de otro, cada uno con su «clac»; de golpe parecía un fallo.
    - **Caerse de culo no es cambiar de postura:** de pie a sentado en un cuadro se ve como un salto del vídeo. La caída lleva su curva
      (`culazo` en `sumo/tomas.ts`: 4 cuadros en el aire con las piernas abiertas y 4 bajando), y la cara de dolor llega al tocar el suelo.
    - **Tumbados en el suelo, a su altura justa:** cuatro centímetros de más hacia abajo y el suelo corta la mano y los dedos del pie en
      línea recta. Lo mismo con el polvo junto a una pared: si la nube la cruza, sale cortada en vertical; que nazca delante de ella.
      Solo se ve recortando el cuadro a tamaño real por abajo.
    - **Añadir frases al final con la misma voz:** `herramientas/anadir_voz.py` prepara las tomas, las compara con las de antes (tono y
      volumen) y las pega con sus tiempos por palabra (`cierre.json` guarda qué toma va en cada frase).
    - **Nunca dos `juntar.py` escribiendo el mismo fichero:** el vídeo sale roto («Invalid NAL unit size»). Unir en una carpeta nueva,
      contar los cuadros y solo entonces ponerlo en su sitio.

- **Una sala que da la vuelta entera** (el columpio, 27-12-2026):
    - `gira: {eje: [0, altura], sala: [{f, a, v?}], cam?: […], tumba?, vaiven?}` en la toma gira el decorado en grados alrededor del eje. Con
      `cam` igual a `sala` la sala se ve quieta y los que dan la vuelta son ellos (lo que notaba la gente); sin `cam` se ve el truco. `tumba: true` =
      la cámara solo se tumba sobre sí misma. Los que van en el columpio llevan `subido: true` y se balancean con él.
    - **Caras que se lean mientras todo gira:** `obturador` en la toma (0.5 = normal; 0.24–0.34 en las vueltas). Con el de siempre, las caras eran
      un borrón. Y sitio: en el primer cuadro los dos tienen que caber enteros (cámara a 3.9 m, fov 78).
    - **Sombrero que se suelta y vuelve:** efecto `{tipo: 'sombrero', f, de: '<id>', vel, vueltas, fin}`. También vale para acabar donde uno
      quiera (de tapadera en la jarra).
    - **Mareados:** acción `mareado` con `ruta` (eses y pasos sin compás). Al caer, `caeA: -1 | 1` dice a qué lado queda la cabeza: sin él caía
      hacia el centro del cuadro y se salía de la foto. Las estrellas del golpe van con `pos` junto a la cabeza, no con `personaje`.
    - **Paredes que se ven solo por dentro:** la cara buena de `lamina(R, nombre, [u], [v], nu, nv, f, o)` mira hacia du × dv; si sale invisible,
      cambiar el orden de un eje. Y la tinta dibuja también lo que hay detrás de un cristal: lo que no se tiene que ver, se esconde.
    - **El pasajero de al lado no puede ir vestido como el nuestro:** se elige a mano la ropa de los que salen cerca (`genteTren()`).
    - **Sentado en un sillón hondo:** el dibujo es plano y va en el centro del asiento, así que el respaldo se le come medio brazo y el cojín le tapa
      las piernas. `delante: <z>` en el actor lo acerca a la cámara hasta ese plano y lo encoge lo justo: ocupa el mismo sitio en la imagen, pero se dibuja
      por delante del mueble (en el columpio, 0.585 = la orilla del cojín). Solo sirve con la cámara mirando de frente; en los planos de lado, quitarlo
      (`delante: undefined`), que si no el respaldo le corta la cara. Los pantalones, oscuros: claros sobre un asiento de color parecen piernas transparentes.
    - **Manos que empujan una rueda:** acompañan a la empuñadura unos grados, la sueltan y vuelven a por la siguiente (`manoObrero`), y el tramo acaba
      ANTES de la cabeza: si la pasa, los brazos desaparecen detrás de la cara y asoman por la gorra como una antena. Mirarlo en cuadros seguidos.

## 5. Render (unas 2–3 h con desenfoque de movimiento)
Renderizar desde una copia congelada para poder seguir editando `src/` mientras tanto (desde el 27-12-2026; cada copia ocupa unos 40 MB, no 760):
`TEMP=/home/user/tmp TMP=/home/user/tmp bash herramientas/congelar.sh /home/user/render_<id>` (carpeta nueva en cada render, `render_<id>2`…)
`cd /home/user/render_<id> && TEMP=/home/user/tmp TMP=/home/user/tmp nohup bash herramientas/render_paralelo.sh <Comp> <total> 80 4 > out_render.log 2>&1 &`
(cuatro Chrome a la vez, uno por núcleo; `render_trozos.sh` abre uno solo y su proceso gráfico únicamente llena un núcleo de los cuatro).
O por tramos sueltos, con los difíciles primero: `nohup bash herramientas/render_cola.sh <Comp> out/arreglos 4 a-b a-b … > out_cola.log 2>&1 &`.
Nunca pasa de 4 a la vez en toda la máquina, se salta lo que ya está hecho (tras un apagón, borrar los `*.tmp.mp4` y repetir la misma orden) y sirve
para ir metiendo arreglos de otra copia. Al final, `juntar.py` con las carpetas en orden (gana la última).
**Cuánto cuesta un cuadro** = cuántas pasadas de desenfoque pide (`muestras()` en `src/motor/estela.ts`; `herramientas/pasadas.mts` las suma por tramos).
Con 5 pasadas o más se quita el suavizado de bordes de la tarjeta (`SIN_MSAA`) y cada pasada se corre una fracción de píxel: misma imagen y mucha menos
memoria (con cuatro Chrome suavizando a la vez se ahogaba y tardaba el doble). En las vueltas, bajar `obturador` y tapar la sala mientras no se ve
(`gira.oculta: [f0, f1]`) ahorra más que cualquier otra cosa.
Para **pararlo** (si se ve un fallo a medias): matar los `bash -c uno …` padres y todo lo que cuelga de ellos, mirando antes en `/proc/<pid>/cwd` que son de
esta copia; si solo se mata `remotion`, el bucle de reintentos lo vuelve a arrancar. Y no reutilizar los trozos hechos con las tomas viejas.
**Si solo cambian unas tomas**, no repetir todo: en la copia, actualizar `src/`, apartar el paquete viejo
(`mv out/paquete out/paquete_antes`) y los trozos afectados (`mv out/trozos/<Comp>_00560.mp4 out/trozos_antes/`; ojo con
los 6 cuadros de fundido de la toma siguiente) y lanzar otra vez `render_paralelo.sh`: dibuja solo lo que falta y junta.
Al terminar, copiar `out/<Comp>_mudo.mp4` al proyecto y borrar `/home/user/tmp/remotion-webpack-bundle-*`.
**Borrador para ver el movimiento** antes del bueno: `ESCALA=0.5 bash herramientas/render_paralelo.sh <Comp> <total> 60 4` (en
su propia carpeta congelada). Baja también el tamaño con el que dibuja el motor; con `--scale` solo no se gana nada.
**Mejor que un borrador (silla, 24-12-2026):** lanzar ya el bueno y mirar cada trozo según termina (hoja de 20 cuadros con su número
real; los golpes y la cámara rápida, cuadro a cuadro a buen tamaño). Lo que haya que arreglar se apunta como lista de cuadros y se
repite solo eso al final con `render_cuadros.sh` + `juntar.py`. Empezar por los trozos más difíciles.
Herramientas para mirar (en `herramientas/revision/`, con `/opt/voz/venv/bin/python`): `vigila.sh <Comp> <trozos> <hojas> <n>` hace
la hoja de cada trozo según acaba; `trozo.py <trozo.mp4> <sal.jpg> <alto> <cols> <paso> <primer cuadro> [desde] [hasta]` (paso 1 =
cuadros seguidos); `recorte.py <trozos> <sal.jpg> <x,y,w,h> <cols> <f,f,…> [escala]` amplía la misma zona en muchos cuadros (así se
ve dónde empieza y acaba un fallo pequeño); `subs_hoja.py <subs.ass> <trozos> <sal.jpg> <alto> <cols> <desde> <hasta>` pone cada
subtítulo sobre su cuadro sin montar el vídeo; `final.py` hace lo mismo que `trozo.py` con el vídeo final; `pega.py` junta fotos.
**Lo que más tarda es la cámara rápida:** cada cuadro se dibuja hasta 14 veces (desenfoque de movimiento). Desde el
22-12-2026 esas pasadas comparten las sombras y se reparten las muestras del lente: misma imagen, un 25 % menos de tiempo.
**Memoria:** con un render en marcha, una sola tanda de fotos a la vez (el 22-12-2026 dos tandas juntas agotaron los 16 GB y el
sistema mató una). **Repetir solo unos cuadros:** se dibujan otra vez en trozos de 20 o menos (2–4 procesos), en una carpeta nueva,
y `python3 herramientas/juntar.py <salida.mp4> <total> <carpeta buena> <carpeta corregida>` los mete en su sitio cuadro a cuadro
(gana la última carpeta). En Mozart, arreglar 75 cuadros costó 5 minutos en vez de media hora.
Lo hace `bash herramientas/render_cuadros.sh <Comp> out/arreglos <procesos> a-b a-b …` desde la copia congelada.
**No terminar el turno con un render en marcha:** el ordenador de la nube se apaga a los pocos minutos y mata los procesos (el
23-12-2026 se perdieron cuatro horas así). Mientras se dibuja, seguir trabajando (repasar trozos, subtítulos, manual); si se ha
parado, lanzar otra vez lo que falte: los trozos terminados se conservan en el disco.
**Disco:** `fotos.mjs` y `choques.mjs` ya borran su copia temporal; si el disco se llena, mirar `/tmp/remotion-webpack-bundle-*`
(el 22-12-2026 había 287, 30 GB).

## 6. Sonido, subtítulos y montaje
1. **Banda sonora con instrumentos y efectos GRABADOS** (desde el 22-12-2026: al usuario la música sintetizada de Mozart le sonó
   «bug»; un modelo que escucha la clasificó como «música de videojuego antiguo» en todos los tramos). Se escribe
   `audio/banda_<id>.py` tomando **`audio/banda_sumo.py`** como modelo: empieza con `from banda_comun import *` (mesa de instrumentos, salas,
   efectos, ambiente y mezcla, iguales para todos) y solo lleva sus piezas y su lista de efectos (los `banda_*.py` de antes de Mozart: no copiarlos).
   **Desde el 27-12-2026 el modelo es `audio/banda_columpio.py`** con `from banda_notas import *` (trae también `banda_comun` y los gestos que se
   repiten: `di('palabra')`, `fin('palabra')`, `E['S05']`, `pizz`, `bajo`, `largo`, `madera`, `acordeon`, `escala`, `chispas`, `lamento`, `compases`).
   Un solo tema escrito como lista de notas y una función que lo toca con otra orquesta en cada escena (`vals`), y así la música cuenta el chiste:
   - `audio/orquesta.py`: `pon` toca notas grabadas (violines, violas, chelos, contrabajos, trompas, trompetas, trombones, tuba,
     maderas, timbales, xilófono… en arco, salto, pizzicato o trémolo), `golpe` la percusión (bombo, caja, platos, yunque, freno,
     pandereta…) y `bancos` lo que falte (clavecín 6, acordeón 8:21, coro 52, campanas 14) con el banco libre
     `MuseScore_General` (`apt-get install -y fluidsynth musescore-general-soundfont`; solo para rellenar: suena más a máquina).
     Las muestras están en `audio/muestras/` (CC0). Para sacar más: `herramientas/muestras.py`.
   - `audio/efectos/` (CC0, ver `indice.json`): gritos, sustos, pasos sueltos, llaves, tren, cristales, portazos… Se colocan con
     `efecto(nombre, segundo, nivel)`. Nada de voces ni silbidos de sintetizador.
   - **Pocas piezas y largas**, cada una con su compás, que acaban en su cola natural. Prohibido: cortar la música a tijera,
     frenazos de disco, notas que resbalan, saturar, y bajar la música entre palabra y palabra.
   - La tonalidad y el compás se eligen para que los golpes caigan en los cortes y en las palabras fuertes (cuentas en el código).
   - `nivela_voz` iguala la voz frase a frase (en Mozart una frase entera estaba 10 dB más baja y nadie lo había visto) y
     `aparta` abre hueco a la voz solo en la banda de las consonantes.
   - Música ~8 dB y efectos ~12 dB bajo la voz; master −14 LUFS, pico ≤ −1 dBTP.
   - **Revisarla sin oídos** (hay que pasar las tres): `$V herramientas/revisa_banda.py out/<id>/mezcla.wav src/videos/<id>`
     (0 agujeros, 0 cortes secos, 0 chasquidos, ninguna palabra por debajo de −3 dB); el dictado de la mezcla
     (`/home/user/oidos/venv/bin/python herramientas/oidos/dicta.py out/<id>/mezcla.wav src/videos/<id>`: tienen que salir todas las
     palabras) y «qué parece» (`… herramientas/oidos/parece.py musica out/<id>/mezcla_musica.wav src/videos/<id>`: la música no puede
     salir como «videojuego» ni los efectos como «fallo» o «ruido»). En un contenedor nuevo, antes: `bash herramientas/oidos/instala.sh`.
     Si una palabra queda tapada, `$V herramientas/quien_tapa.py out/<id>/mezcla src/videos/<id>` dice si es la música o un efecto.
   - **Cuando el dictado falla en una palabra** (sumo, 23-12-2026): dictar por separado voz+música y voz+efectos y se ve quién la tapa. «servants»
     salía «service» por la charanga (la música calla en esa palabra) y «washing» salía «watching» por el siseo del cepillo (casi nada
     hasta que acaba la palabra). Un trombón corto tocado a toda fuerza da latigazos que se oyen como chasquidos: a media (≤ 0.45).
     Para saber en qué frecuencias tapa: `$V herramientas/tapa_bandas.py out/<id>/mezcla 0.55-0.80 …` (música y efectos frente a la voz, por
     bandas). En el billete (27-12-2026) «ten-euro» se oía «year-old»: clarinete, fagot y acordes tocan justo donde está la vocal (400–900 Hz)
     → debajo del gancho, solo pizzicato, xilófono y percusión. Y un acorde o un mazazo que cae a la vez que la palabra la tapa: 3 cuadros después.
   - ¿Falta un efecto? `herramientas/sonidos/LEEME.md` explica cómo buscarlo entre 19 873 grabaciones libres.
2. Subtítulos:
   `$V herramientas/subtitulos.py src/videos/<id>/palabras.json out/<id>/subs.ass --caras out/caras_<Comp>.json`
   **Desde el 22-12-2026 las caras las dice el propio motor**, no un detector de color: `choques.mjs <Comp> 1` deja en
   `out/caras_<Comp>.json` la caja exacta de cada cara visible en cada cuadro (personas, cerdo y perro) y `acabar.sh` lo
   vuelve a hacer solo si el proyecto es más nuevo. El detector de antes tomaba por caras las paredes crema y mandaba
   el subtítulo arriba (72 de 96 fuera de sitio en Mozart; con las cajas, 6). Un animal nuevo tiene que llamar a
   `pen.marcaCara(x, y, a, b)` al dibujar su cabeza. `--video <mudo>` sigue ahí para vídeos viejos.
   Letra: Work Sans Black (`herramientas/fuentes/ClipsSubBlack.ttf`, licencia OFL), la más parecida a la de la
   referencia; `montar.sh` la carga sola.
   Si un subtítulo tapa algo importante que no es una cara, añadir `--fijo <seg inicio>-<seg fin>:1480` (o 880 para
   subirlo) en `src/videos/<id>/fijo.txt` (una sola línea; `acabar.sh` lo lee solo) y volver a montar. Mirar siempre la hoja.
   Tampoco puede tapar letras de la escena que hay que leer (un cartel, «TOP SECRET» en una maleta): vale cualquier altura libre, p. ej.
   `--fijo 36.19-36.86:1170`. Dentro de una toma todos van a la misma altura salvo que se fije cada palabra; se acepta un cambio solo si
   coincide con un golpe (abrir la maleta). Para rehacer solo los subtítulos: `bash herramientas/resubtitular.sh <id> <Comp>` (2 min).
   Las alturas se eligen todas a la vez (22-12-2026): dentro del mismo plano el subtítulo no salta de sitio salvo que
   haga falta para no tapar una cara. Al final escribe «N cambian de altura dentro de un plano» y cuáles: lo bueno es 0;
   si sale alguno, mirarlo en la hoja y fijarlo.
3. Color como la referencia (petición del 14-12-2026: «que se parezca al de Ricks Clips»; así no hace falta
   tocar nada en CapCut):
   `$V herramientas/color.py out/<Comp>_mudo.mp4 out/<Comp>_mudo_color.mp4`. Desde el 21-12-2026 solo mueve la
   LUMINANCIA (LUT 3D) y no toca el color: la curva por canal de antes quemaba los vídeos (Onoda: 22 % de píxeles con
   la saturación al tope; referencia, 1 %). El motor ya saca el color bueno: `LOOK` en `src/motor/mundos/base.ts`. `bash herramientas/acabar.sh <id> <Comp> <carpeta>` hace color, subtítulos,
   montaje, versión móvil y comprobaciones de una vez.
   **Desde el 23-12-2026 (sumo):** frena la saturación solo donde se pasa (`freno`: S' = S·(1 − freno·S²), sin tocar el
   brillo de cada color), aclara un poco los amarillos (`oro`) y mueve la luz por negros 0.105, medios 0.38 y el
   BLANCO DE LAS PIELES (se deja si está entre 0.86 y 0.92; referencia 0.88). Antes usaba p95 como techo y bajaba
   todo el color por igual: con dos luchadores blancos llenando el cuadro las pieles salían grises (0.82) y el oro
   mostaza (0.66; referencia 0.91). Antes de codificar, mirar SIEMPRE la hoja de prueba (10 s):
   `$V herramientas/color.py out/<Comp>_mudo.mp4 x.mp4 --prueba out/<id>/color.jpg` (arriba antes, abajo después):
   blancos blancos, oro dorado y rojos vivos sin chillar. p50 distinto con el tercer argumento.
   El resultado se graba en BT.709 con su etiqueta (color.py, montar.sh y acabar.sh): es la norma que suponen YouTube y
   los móviles para un vertical de 1080. Hasta el 23-12-2026 iba en 601 sin etiqueta y rojos y verdes se corrían un
   poco hacia el naranja (dif. media 4 niveles, p99 13). Comprobar con ffprobe: color_space=bt709.
4. Montaje (con el mudo ya corregido):
   `bash herramientas/montar.sh out/<Comp>_mudo_color.mp4 out/<id>/mezcla.wav out/<id>/subs.ass entregas/<id>/<id>`

## 7. Comprobaciones (no se entrega si alguna falla)
- `ffmpeg -i <final> -vf mpdecimate -f null -`: 0 cuadros repetidos.
- `ffmpeg -i <final> -af ebur128 -f null -`: −14 ±0.5 LUFS.
- `$V ~/.claude/skills/shorts-animados-3d/herramientas/medir_30fps.py <final> out/<id>/medida`: cámara en movimiento
  más del 80 % del tiempo y brillo cerca de la referencia (Y' p50 ~0.57 de día).
- **Cámara lenta que no se mide (Ghost Army, 20-12-2026):** un acercamiento de menos de ~1 m en una toma abierta
  (cámara a 9–10 m) o en una toma de noche no llega al umbral del medidor y deja cuadros repetidos. Para ~140 cuadros
  dar al menos 2 m de recorrido y cerrar el fov 4–6 grados. Ojo: una cifra fija arriba («FRANCE, 1944») engaña al
  medidor (se queda con las letras quietas); para saber si la cámara se mueve debajo, medir también una copia sin la
  franja de arriba: `ffmpeg -i <id>.mp4 -vf "crop=1080:1440:0:420,pad=1080:1920:0:420" ...`.
- Si solo cambian unas tomas, renderizar solo sus cuadros (`--frames=a-b`, sumando los 6 cuadros del fundido de la
  toma siguiente) y empalmarlos en el mudo con `trim` + `concat`.
- **Fluidez (sin tirones):** desde el 19-12-2026 la cámara va rápida como la referencia (100–230 px/cuadro en los
  golpes) y el motor promedia 3–6 tomas por cuadro cuando corre (desenfoque de movimiento, `motor.ts`). Lo que se
  comprueba ahora: 0 cuadros repetidos y, en los cuadros rápidos, que se vea estela y no imagen doble.
  Desde el 22-12-2026, en una toma `continua` las dos capas del fundido comparten la cámara de la que entra: antes la que se iba
  se quedaba quieta y salía doble.
- Mirar la hoja de subtítulos (`out/<id>/hoja_subs.jpg`, la hace `acabar.sh`: un cuadro por cada subtítulo): ninguno
  puede tapar una cara. Se corrige con `fijo.txt`.
- Mirar una hoja con 1 de cada 10 cuadros de todo el vídeo y escuchar el principio y el final.
- **Lo que parpadea** (desde el 22-12-2026): `$V herramientas/parpadeo.py <mudo> src/videos/<id> out/<id>/p1.json 0 330` y otras
  tres partes a la vez (menos de un minuto). Dice el peor cuadro de cada toma y dónde: mirar esos a tamaño real con sus vecinos.
  Para verlos ya ampliados y con sus vecinos: `$V herramientas/revision/sospechosos.py <vídeo> <registro de parpadeo> <salida.jpg>`.
- **Brazos que saltan** (luchadores de sumo, desde el 23-12-2026): `node herramientas/codos.mjs src/videos/<id>` ANTES del render (3 s).
  Lista los cuadros donde el codo se mueve mucho más que la mano. Solo valen los gestos rápidos (tirar, caer, levantar los brazos):
  con la mano quieta o escribiendo tiene que salir 0. (Copiando los deberes, el codo saltaba 87 con la mano a 12: parecía un parpadeo.)
- **Si se arregla un dibujo a mitad del render**, los trozos ya hechos se quedan con el dibujo viejo. Mirar en TODO el vídeo unido dónde
  salía ese fallo, no solo donde se vio (la rodilla abierta seguía en dos planos más), y repetir planos enteros, no cuadros sueltos.
- **Todo lo que se mueve, de una vez** (desde el 27-12-2026): `bash herramientas/revision/comprueba.sh <id> <total de cuadros>` después de
  `acabar.sh` (de fondo, 2–3 min): parpadeos, destellos, manchas blancas de un cuadro y que los tres archivos se abran sin errores. Los
  sospechosos se miran con `$V herramientas/revision/recortes_parp.py entregas/<id>/<id>.mp4 <salida.jpg> out/<id>/mov/parp*.log`.
- Hojas directamente de los trozos, sin esperar a juntar: `bash herramientas/hojat.sh <trozos> <desde> <hasta> <paso> <columnas>
  <ancho> <salida.jpg>`. Con 2 cuadros por toma a 480 px de ancho para el conjunto, y `mitades.sh` para el detalle.
- 1080x1920, menos de 60 s, imagen y audio presentes.

## 7b. Portada (la pidió el usuario el 21-12-2026: «una portada como las de Ricks Clips»)
Las portadas de la referencia son como un cuadro del vídeo: dos personajes grandes, uno con una cara muy expresiva, el
objeto de la historia bien visible y una o dos palabras con la letra de los subtítulos a un 70 % de la altura.
1. Escribir `src/videos/<id>/portada.json` (modelo: el del carro): `texto` (1–2 palabras que dejen con la duda y que no
   repitan el título, p. ej. «no magnet?!»), `y`, `tam`, `f` (cuadro de la foto; otro si justo parpadea) y `toma` (lugar,
   variante, cámara, `dof` y actores).
2. `TEMP=/home/user/tmp TMP=/home/user/tmp bash herramientas/portada.sh <id> <Comp>` (unos 15 s) →
   `entregas/<id>/portada.jpg` (1080x1920). Si el vídeo ya tiene su informe de color, sale con la misma luz.
3. Mirarla también en pequeño (180x320): se tienen que entender la cara, el objeto y la palabra.
4. Decirle al usuario cómo se pone: en YouTube Studio desde el ordenador (la imagen propia no siempre sale en el móvil);
   si no le deja, el segundo del vídeo que mejor sirve de portada al subirlo desde la app.

## 8. Entregar (el usuario lo sube él mismo)
Desde el 13-12-2026 el usuario sube los vídeos a @clumsycenturies. No se publica con vidIQ.
1. Dejar en `entregas/<id>/`:
   - `<id>_subtitulos.mp4` (el que se sube);
   - `<id>.mp4` (sin subtítulos);
   - `<id>_movil.mp4` (más ligero, para pasarlo al móvil);
   - `portada.jpg` (paso 7b);
   - `SUBIR.txt` con el título (menos de 60 caracteres, en inglés, con gancho), la descripción, las etiquetas, cómo poner
     la portada y la mejor hora para subirlo.
     **La descripción va sin créditos ni fuentes** (lo pidió el usuario el 14-12-2026): 1–2 frases con el gancho y
     los hashtags con #Shorts. Las fuentes se quedan en `guion.json`. Si la voz es de ElevenLabs gratis, avisar al
     usuario de que ese plan exige el crédito «Voice: ElevenLabs (elevenlabs.io)» y no permite monetizar.
2. Enviar los archivos al usuario con `SendUserFile` y pegar en el mensaje el título y la descripción para copiar.
3. Recordarle que lo suba desde la app de YouTube (botón «+», «Crear un Short» o «Subir vídeo»): en vertical y con
   menos de 3 min, YouTube lo trata como Short.
4. Mover la historia a «Hechas» en `HISTORIAS.md`, hacer commit y push.

## Errores ya vistos (no repetir)
- **Silla trampa (24-12-2026), vistos en las fotos a tamaño real:**
  - Las esculturas están abiertas por el suelo. Si un objeto se inclina o se levanta (la copa gigante al beber), por debajo se ve hueco:
    ponerle una tapa (`LatheGeometry`, ver `pie` en `mundos/silla.ts`) y girarlo de modo que se lea qué es, no un círculo liso de frente.
  - Una tarjeta de personaje a menos de 8 cm de una escultura deja pasar las rayas de tinta de lo que tiene detrás (arrugas del asiento
    encima de la barriga). Separarlas.
  - **El agua va siempre sin tinta** (`chorro()` entero en la capa `NOINK`, igual que el charco). Se probó con contorno y quitándoselo solo de
    lejos o al acabarse: unos trozos quedaban como llamitas o rayas negras y, al quitarlo, el chorro cambiaba de aspecto de un cuadro al
    siguiente (24-12-2026). Todos los hilos tienen que llegar al suelo aunque salgan con retraso.
  - Un brazo que ofrece algo delante de una silla atraviesa el reposabrazos: palma más alta (`palma` en `poses.ts`) y el personaje más lejos.
  - `plan_manual` se lanza siempre desde `shorts/`; desde la raíz deja una carpeta `out/` suelta.
  - **Cosas que aparecen de golpe uno o dos cuadros:** las colas de la casaca salían enteras al pasar un umbral (de sentado a de pie) y el
    candado se colaba un cuadro antes del corte. Nada se enciende con un «si pasa de X»: entra poco a poco (`cae` en `toon.ts`). Se ven
    solo comparando cuadros seguidos de cada cambio de postura.
  - **Rastro a escalones en un barrido:** las pasadas del desenfoque se contaban a la distancia adonde mira la cámara (el castillo, lejos)
    y los personajes, cerca, dejaban copias sueltas. Ahora cuenta el que más se mueva, donde esté de verdad en ese cuadro (`motor/estela.ts`,
    tope 44). Para ver qué cuadros piden más: `herramientas/pasadas.mts` (sin dibujar nada).
  - **Agua que se acumula:** un charco en alto tiene que bajar por algún sitio; el de la alfombra salía suelto, sin nada que lo uniera
    (`cascada()` en `mundos/silla.ts`).
  - **Raya de tinta donde se juntan dos cosas** (agua sobre escultura, charco y cascada): la tinta compara hacia dónde mira cada superficie.
    Las dos necesitan el mismo `userData.tintaSuave`, o la normal del suelo inclinada hacia la cámara en la zona de contacto (`charco(…, tapa)`).
  - **Nube cortada por el suelo:** el humo o la peste sale de donde se fabrica (la boca de la bocina, el asiento), nunca a ras de suelo.
  - **Objeto cortado por el borde al llegar** (depósito de la pistola de agua): mirar el primer cuadro en que se lee, no solo el último.
  - **Alguien no reacciona:** cada golpe de la historia (el segundo pedo) necesita que todos los que se ven cambien de cara, también los del fondo.
  - **Fleco o cenefa que asoma en negro** junto a un objeto: a ese tamaño solo se ve su tinta. Se mete debajo o se quita en ese plano.
  - **Rayita del mueble encima de la pierna de quien se sienta:** la tinta no se dibujaba solo si el personaje estaba 8 cm por delante; pegado a
    la silla, la línea del faldón le cruzaba la media blanca. Desde el 24-12-2026 basta 1 cm (`ink.ts`). Se busca ampliando las piernas
    en todos los planos sentados (`revision/recorte.py`), porque en la hoja normal es un guion de 4 píxeles.
  - **Un cuadro con la cara a puntitos** (la peluca que sale volando): en su primer cuadro la tarjeta de la peluca estaba justo en el mismo
    plano que la cara y las dos se mezclaban. Todo lo que se suelta de un personaje nace unos 4 cm por delante o por detrás (`motor.ts`, 'peluca').
  - **Algo que lleva contorno en un cuadro y en el siguiente no** se nota como un parpadeo aunque los dos cuadros estén bien por separado:
    mirar siempre la pareja de cuadros en que un objeto cambia de material, de capa o de dibujo.
  - **Ese tipo de fallo dura uno o dos cuadros y no sale en ninguna hoja:** al final, sobre el vídeo entero, `parpadeo.py` y luego
    `revision/sospechosos.py`, que amplía cada sitio dudoso con los cuadros de antes y después. Mirar TODOS los picos (60 en este vídeo),
    no solo el peor de cada toma: los dos fallos de arriba no eran el peor de la suya.
- **«Está bugeado» (Mozart v1, 22-12-2026).** Se dio por bueno mirando hojas pequeñas. Tenía puntos negros que parpadeaban, tres
  grafiteros iguales, el cristal del autobús pixelado, letras y manos encima de caras, y una música de sintetizador con 4 silencios,
  3 cortes a tijera y notas que resbalaban. Por eso existen el punto 18 de «Plan y escenas» y las tres revisiones del sonido.
- Vuelta entera al dibujar en lienzo: `arc(x, y, r, 0, 2 * Math.PI)`. Con `arc(…, 0, 7, true)` (al revés y con 7) falta un trozo de
  41 grados y lo que se rellena sale cortado en línea recta (techo del salón de Viena). Un hueco redondo, con `fill('evenodd')`.
- El pelo largo de frente son dos mechones a los lados (`hairBack` en `toon.ts`): de una pieza asomaba bajo la barbilla y parecía una barba.
- Un ambiente grabado nunca se alarga poniéndolo al revés (los grillos parecen un fallo electrónico): `bucle()` lo repite con fundido.
- A un tren o a un autobús no se le quitan los agudos: se convierte en un bote de spray.
- Dos efectos importantes no van uno encima de otro: el estruendo de las monedas se apaga antes de que suene el reloj.
- Cosas finas que se separan del fondo (cuernos, bigotes, cintas, horquillas, dientes sueltos): el contorno negro se las
  come y queda un garabato (22-12-2026, dragón de la escalera, estatua y leones). Esculpirlas gordas, macizas y pegadas a
  lo que tienen detrás, y mirar cada lugar a tamaño real (`junto.py` o recortes) antes del render final. Las ruedas, con
  ocho radios gordos: con doce, de canto parecían raíces.
- Al vaciar una figura con `P.menos` (carro abierto), poner tope por los seis lados: sin tope por delante se comía la punta
  de las varas.
- Cada cambio de cara va tapado por un parpadeo (`parpadeoCara` en `poses.ts`, medido en la referencia); los gestos sí
  cambian de golpe, en su palabra. El flequillo deja libres las cejas (`toon.ts`, corte a 0.21 de la cabeza).
- La cámara no se para nunca: las curvas «salida» y «glide» enlazan con la velocidad del tramo de al lado (`enlazar` en
  `camara.ts`). Antes se quedaba clavada de 2 a 7 cuadros en cada llave y salía algún cuadro repetido.
- La gota de «nervioso» y «asustado» va siempre sobre la piel (`gotaSien` en `toon.ts`), nunca encima del sombrero; y si ya
  suda de verdad (globo `sudor`), no se dibuja.
- Selva de día (21-12-2026): con la luz `day`, la sombra de las copas sobre la hojarasca salía azul y parecía agua
  (y un sendero de tierra en sombra, también). Ahora `selva` usa la luz `jungle` (sombra verde templada) y no hay
  sendero. Lugares nuevos para guerras en la selva o tiendas antiguas: `selva` (variante %4: 0 escondite con cobertizo
  y fuego, 1 octavillas que caen, 2 campamento con tienda, 3 claro con tronco) y `libreria`. Objetos en la mano:
  `lleva: 'carta'` y `lleva: 'fusil_mano'` (en horizontal, para entregarlo).
- Una llave de cámara que hace dar marcha atrás (acercarse y luego alejarse) deja la cámara quieta en esa llave: sale
  un cuadro repetido (Onoda, cuadro 1348). Que cada eje vaya siempre en el mismo sentido dentro de la toma.
- Un zoom de golpe (`zooms` con `foco: "cara:<id>"`) gira la cámara hacia esa cara: en un plano de dos personajes
  deja al otro cortado por la orilla. En planos de dos, sin zoom o con `k` ≤ 0.03, y la cámara a ≥ 4 m con fov ≥ 44
  para que quepan los dos (personajes en x ±0.55).
- La alfombra con medallón gigante se ve mal en primeros planos: usar `alfombra()` con campo fino.
- Interiores demasiado claros y saturados: buscar un brillo de 0.25–0.4.
- La hora dorada en exteriores pone las sombras violetas.
- Rayos de luna sólidos: usar `rayo()` del kit.
- Cifras largas: `motor.cifra` ya las encoge.
- ElevenLabs hace pausas largas: `voz_elevenlabs.py` las comprime.
- Vídeo 1 se veía «a tirones»: la cámara llegaba a 95–115 px/cuadro (barridos con teleobjetivo) y las sacudidas
  movían la imagen ~30 px. Arreglado en `camara.ts` (límite de 24 px/cuadro, sacudidas de ~4,5 px).
- **El mar en blanco durante un cuadro** (la roca, 26-12-2026): un plano enorme hecho con solo dos triángulos (2600x1600 m) puede perder uno al
  recortarlo desde un punto justo de la cámara, y el agua sale blanca un cuadro. Se repite igual cada vez que se dibuja ese cuadro. Los planos
  gigantes van en trozos: `PlaneGeometry(2600, 1600, 20, 24)`. Lo encontró `parpadeo.py`; para buscarlo en todo el vídeo:
  `herramientas/revision/mar_blanco.py`.
- **Una chispa no es una bola blanca** (billete, 27-12-2026): se dibuja como una estrella de fuego con borde oscuro que gira, con chispitas que
  saltan hacia atrás (`CHISPITA` en `mundos/billete.ts`), y por delante del borde de la mesa, que si no la tapa.
- **Un ojo que se enciende** (billete, 28-12-2026): lo blanco justo debajo de una lámpara pasaba el umbral del brillo (0,95), salía un ojo con
  resplandor y la pupila gris. Ya está frenado en `cardshade.ts` (todo lo que pasa de 0,88 se comprime; la luz morada no se toca). Si vuelve
  a verse una cara «lavada», mirar primero ahí.
- **Una luz con halo no se pone delante de una mano**: el halo suma color encima de lo que tapa, y una mano oscura junto a una lucecita verde
  parecía una bola verde (primer cuadro del billete). Halo más pequeño y la mano empieza fuera de él.
- **Si un cartel ya enseña en grande lo que dice la voz**, no se pone el subtítulo encima: `--sin t0-t1` en `fijo.txt` (28-12-2026).
- **Un resplandor (`halo`) no puede quedar cortado** (billete y palomas, 28-12-2026): si pasa cerca de un techo, una pared o una
  nube con bulto, el plano del halo se corta en línea recta o en redondo. O va por delante de todo lo que tiene cerca, o lleva
  `material.depthTest = false` y se apaga cuando llega a una cara o a una mano.
- **Un brazo largo se mira hasta el último cuadro de la toma**: el de la cajera atravesaba la pinza solo en los 8 últimos.
- **Los objetos que ya lleva alguien en la mano no se ponen además esculpidos** (el mazo del juez salía dos veces y uno le tapaba la
  boca). Para que un golpe que se repite caiga en su palabra: `accionDesde` (reloj del gesto) en el actor.
- **Letras en una tarjeta en espejo**: dibujarlas al revés cuando el personaje mira a la izquierda (el cartón decía «KLIM»).
- **Lo que nombra la voz tiene que estar en la foto** (palomas, 28-12-2026): los cartones de leche y el cronómetro estaban en el plan y no en
  la escena. Al mirar las fotos, leer la frase y buscar cada objeto; en una sorpresa («se abren cuatro cartones») los objetos se ven cerrados antes.
- **Antes de fotografiar, medir a cada persona con `herramientas/revision/encuadre.py`** (±0,38 m, sombrero y manos): seis tomas de las palomas
  cortaban a alguien por la orilla.
- **Lo que flota (pompas, plumas) no cruza una cara**: una pompa verde entre los ojos parecía una nariz. Que suba por los lados.
- **Una bombilla de «idea» o un signo pequeño junto a la cabeza se pierde detrás de un sombrero ancho**: hacerlo en 3D dentro del mundo.
- **No cerrar nunca el turno con un render a medias**: el ordenador de la nube se apaga y se pierde lo que estaba en marcha (28-12-2026, seis
  horas). Ante un aviso automático se sigue trabajando.
- **Cambiar de gesto con algo en la mano lo hace saltar** (palomas, 2-1-2027): al pasar de `presentar` a `ofrecer` el gesto empieza abajo, y la
  bandeja bajaba de golpe en un cuadro. Si lleva un objeto, se cambia solo la cara (`expr`), o se cambia el gesto en el corte de la toma.
- **Un objeto cortado por la orilla parece un gráfico suelto**: la flecha roja de la estación asomaba media y no se entendía qué era. O entra
  entero o no entra.
- **Fantasmas en los fundidos**: `fundido` y `continua` mezclan 6 cuadros; si a los dos lados no están el mismo gesto, la misma cara y el mismo
  lado, se ven dos personas a la vez. Mismo gesto con `accionDesde` y el cambio de cara, 8–14 cuadros después.
- **La voz libre tarda ocho veces más si se graba a la vez que el render** (25 s contra 200 s por toma): mejor antes o después.
- **Sentado, el cuerpo baja**: lo que va pegado al traje o a la cabeza (`pegado`) también. La cuenta (piernas − `asiento`) se queda corta 3–5 cm:
  se mide en una foto y se apunta la cifra (robusto en asiento de 0,54 m: 0,150; lo alto de la cabeza con auriculares, 1,468).
- **Lo que sale de la ropa necesita por dónde salir** (rulos, 2-1-2027): un pájaro pegado al traje parecía una pegatina. Si no hay bolsillo, se
  dibuja una ranura cosida (`ojal` en `pinzon.ts`) que se abre al asomar.
- **Plumas y trocitos, del color del animal que los suelta** (palomas, 2-1-2027): salían de colores de loro. En `fx` `pluma`, `sem` ≥ 100 usa la
  paleta de paloma. Y si el animal vuela deprisa, se quedan atrás: velocidad hacia atrás, no hacia arriba.
- **Después de un barrido, medir las puntas de lo grande** (`encuadre.py`): mientras se leía el cartel de la distancia quedaba asomando por la orilla la
  trasera del camión. Basta mover cartel, personaje y cámara juntos 40 cm.
- **Un cielo pintado de 7 m de ancho enseña el canto** en cuanto la cámara gira: detrás va otro liso de 60 m con el mismo degradado, y la ciudad se
  recorta delante con transparencia.
- **Cristales y carteles, por delante del relieve de la pared** (los ladrillos salen hasta 2,6 cm): si no, asoman a través.
- **Lo que se ofrece con la mano necesita sitio**: 0,92 m entre los dos personajes; con 0,76 los billetes quedaban detrás de la cabeza del otro.
- **Partir el último tramo**: si queda un solo render largo y la máquina está libre, se corta en cuatro trozos en la misma cola.
  Y antes de un `kill` por carpeta (`/proc/<pid>/cwd`), salir de esa carpeta: si no, el intérprete se mata a sí mismo.
- **Ante un aviso automático o una interrupción no se contesta «no hace falta respuesta» ni se cierra el turno**: el 28-12-2026 el ordenador de la
  nube estuvo apagado cinco días por eso. Se sigue, o se explica en palabras qué falta.
- **Una raya a trozos en mitad del cielo** (rulos, 2-1-2027) era el canto de arriba de un dibujo recortado: la textura se repite y por el borde se
  cuela su fila de abajo. Lo recortado lleva `ClampToEdgeWrapping` (`lienzo` de `rulos.ts` ya lo hace solo).
- **Los carteles con chiste, donde quepan enteros**: pegados a la pared salían cortados por los dos lados. Colgados del techo, encima del arco, en
  dos renglones de 7 cm de letra, se leen en las tres tomas. Medir sus cuatro esquinas con `encuadre.py` al principio y al final de la toma.
- **Un primer plano con un cartel a medias detrás**: subir la cámara medio metro y mirar hacia abajo quita el cartel y da una toma distinta.
- **Las fotos de un vídeo a medias**: primero el plan (`plan_manual.mjs`) y después `herramientas/revision/parcial.py src/videos/<id> out/<id>/parcial.json`;
  al revés se fotografían las cámaras viejas.
- **Subtítulos que cambian de altura dentro de una toma**: `herramientas/revision/alturas.py <id>` dice la toma y los segundos justos que hay que
  poner en `fijo.txt` (los límites valen con 5 centésimas de margen: un corte en 9,20 pide empezar en 9,25).
- **Lo que se apoya en el suelo lleva su sombra y su altura justa** (un rulo baja 0,577·k): dos se hundían cuatro centímetros.
