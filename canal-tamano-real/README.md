# Mapa Justo: canal de mapas a tamaño real

Un canal de YouTube en español sobre el tamaño real de los países. Esta carpeta trae todo lo necesario para lanzarlo y para fabricar vídeos con el mismo estilo.

- `entregables/`: foto de perfil, banner, miniaturas A/B, texto del canal (`canal.md`) y descripciones de los vídeos con capítulos. Los MP4 finales (`video-mexico.mp4`, `video-final.mp4`) se generan aquí, pero no se suben a git por su tamaño.
- `generador/`: el motor que anima el mapa, pone la voz, la música y los efectos, y exporta el vídeo.

## Cómo se genera el vídeo

Requisitos: Node 20+, Python 3 con `numpy` y `scipy`, `ffmpeg`, Chromium de Playwright y la voz Kokoro en `/opt/voz` (la instala el script de inicio del entorno).

```bash
cd generador
npm install
npm run web          # copia mapas, fuentes y banderas a web/
npm run voz          # narración sin conexión (Kokoro, voz em_alex, español latino)
npm run datos        # línea de tiempo sincronizada con la voz + capítulos
npm run render       # 1920x1080 a 30 fps, en 3 procesos (unos 7 min)
npm run audio        # música y efectos generados por código + voz
npm run monta        # MP4 final a -14 LUFS en ../entregables/
npm run miniaturas   # miniaturas A y B
```

Para revisar fotogramas sueltos sin renderizar todo: `node fotogramas.js /tmp/f 12.5 80 210`.

## Vídeo «¿Cuántos países caben dentro de México?»

Es el formato principal del canal, al estilo de los vídeos de «¿cuántos países caben dentro de X?»:

- El país objetivo se divide en hexágonos de 10.000 km².
- Los países entran por rondas, con un marcador de % lleno y tarjetas de «¡NO CABE!».
- Los países son personajes con ojos y voz propia.
- El gancho inicial pide a la gente que apueste en los comentarios cuántos caben.

Todo está en `generador/caben/` y en `generador/web/caben.*`:

```bash
cd generador
npm run web               # una vez: mapas, fuentes y banderas
npm run caben:voz         # narrador «curiosity» + cada país con su acento (Chatterbox)
npm run caben:datos       # rejilla, quién cabe y línea de tiempo → web/caben-*.json
npm run caben:render      # 1920x1080 a 30 fps (unos 7 min)
npm run caben:audio       # música, efectos y voces
npm run caben:monta       # ../entregables/video-mexico.mp4 a -14 LUFS
npm run caben:miniaturas  # miniatura-mexico-A/B.jpg
```

El guion (`caben/guion.json`) lleva:

- `objetivo`: el país que se rellena.
- `voces`: la voz de cada personaje.
- Los segmentos: quién habla (`q`), qué dice (`texto`) y las acciones ancladas a palabras (`acc`).

**Voces:** usamos Chatterbox multilingüe (licencia MIT), que corre en la CPU y tarda unos 50 min para todo el vídeo.

- **El narrador tiene estilo curiosity:** intriga, con pausas de suspense y tono natural, y es sintético.
- **Cada país habla con su acento:** México mexicano, Argentina, Uruguay y Paraguay rioplatense, Chile chileno, Colombia y vecinos colombiano, España castellano, Austria con acento alemán, Azerbaiyán con turco, Ucrania con polaco…
- Chatterbox copia el timbre y el acento de las referencias de `generador/caben/refs/`. La lista de qué país usa cada una está en `guion.json` → `voces_cbx`, y de dónde sale cada referencia, en `caben/refs/LEEME.md`.
- Whisper comprueba cada frase: si se come o se inventa palabras, se repite. Whisper también da el tiempo exacto de cada palabra para los subtítulos.

Para instalarlo:

```bash
python3 -m venv /opt/cbx
/opt/cbx/bin/pip install chatterbox-tts faster-whisper piper-tts pyarrow soundfile "setuptools<81"
```

La primera vez descarga los modelos de huggingface.co (unos 4 GB). `npm run caben:voz-kokoro` es la alternativa rápida con Kokoro, con menos calidad.

Para cambiar de país objetivo, cambia `objetivo` y las rondas. Para ver fotogramas sueltos: `PAGINA=caben.html node fotogramas.js /tmp/f 10 60 300`.

## Hacer otro vídeo

Todo sale de `generador/guion.json`. Cada segmento lleva:

- `texto`: lo que dice la voz.
- `tipo`: el tipo de escena (`pais`, `espana`, `tissot`…).
- Las animaciones, ancladas a palabras del texto: `moveAt`, `resaltar[].at`, `tarjeta.at`, `camaras[].at`…

El destino de cada país (`to`) se calcula con `optimiza.js` (busca el mejor encaje) y con `ancla.js` (pone una punta del país en un lugar concreto). Para comprobar qué países cubre cada uno y en qué porcentaje está `analiza.js`.

**Voz premium:** con créditos de ElevenLabs, `python3 voz_elevenlabs.py` sustituye a `npm run voz` y crea el mismo `audio/voz.json`.

**Datos:** los contornos son de Natural Earth 1:50m (dominio público) y las superficies, oficiales. La música y los efectos se sintetizan en `audio.py`, así que no hay material con derechos de terceros.
