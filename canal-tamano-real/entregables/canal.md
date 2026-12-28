# Mapa Justo: kit del canal

## Identidad

- **Nombre:** Mapa Justo
- **Identificador:** @MapaJusto. Si está ocupado, usa @MapaJustoTV o @ElMapaJusto.
- **Lema:** ¿Cuántos países caben?
- **Foto de perfil:** `foto-perfil.png` (800×800). Una bola llena de banderas en hexágonos, con ojos y sonrisa, sobre fondo amarillo. Se lee bien incluso en tamaño pequeño.
- **Banner:** `banner.png` (2560×1440). El nombre y el lema caben en la zona segura que se ve en móvil. En ordenador se ve además México lleno de banderas y la cola de países esperando; en la tele, más países flotando.
- **Estilo:** el mismo de los vídeos: mar azul claro, países con ojos, hexágonos con banderas y letras Lilita One en blanco y amarillo.

### Descripción del canal (pestaña "Acerca de")

> ¿Cuántos países caben dentro de México? ¿Y dentro de Argentina, de Brasil o de la Luna? 🗺️
>
> En Mapa Justo rellenamos países con otros países a su tamaño real, casilla a casilla, hasta que no cabe ni uno más. Cada país tiene su cara, su acento y su carácter, y no todos tienen la suerte de entrar.
>
> 🌎 Países a tamaño real, sin trampas de mapa.
> 📏 Superficies oficiales y contornos de Natural Earth.
> 💬 Antes de cada vídeo, apuesta en los comentarios cuántos caben.
>
> Vídeo nuevo cada semana. Suscríbete y dinos qué país rellenamos después.

**Palabras clave del canal** (Studio → Configuración → Canal):
mapas, mapa animado, geografía, cuántos países caben, países a tamaño real, tamaño real de los países, comparación de países, countryballs, curiosidades del mundo, banderas del mundo, México, Latinoamérica, España

---

## Vídeo 1: ¿Cuántos países caben dentro de México?

- **Archivo:** `video-mexico.mp4` (5:37, 1080p).
- **Título:** ¿Cuántos PAÍSES CABEN dentro de MÉXICO? 🇲🇽🗺️
- **Miniatura:** `miniatura-mexico-A.jpg`. Usa la B (`miniatura-mexico-B.jpg`, "¿CABE ESPAÑA?") en "Probar y comparar".
- **Descripción, etiquetas y comentario fijado:** en `descripcion-video-mexico.txt`.

### Cuándo subirlo

Publícalo a las **15:00, hora de Ciudad de México**:

| País | Hora local |
|---|---|
| México, Centroamérica | 15:00 |
| Colombia, Perú, Ecuador | 16:00 |
| Venezuela, Bolivia | 17:00 |
| Argentina, Chile, Uruguay, Paraguay | 18:00 |
| España | 22:00 |

Así llega a Latinoamérica una o dos horas antes de su hora punta (de 19:00 a 22:00), y a España a las 22:00, en plena noche.

- **Hoy domingo 20 de diciembre:** si lo subes ya, publícalo a las 15:00–16:00 de México. Domingo por la tarde, y en vacaciones de Navidad, es muy buen momento.
- **Si no llegas:** prográmalo para mañana, lunes 21 de diciembre, a las 15:00 de México.
- **Después:** publica un vídeo a la semana, mismo día y misma hora, para que el público se acostumbre.

### Cómo subirlo (YouTube Studio)

1. Sube `video-mexico.mp4` y pega el título y la descripción.
2. Pon `miniatura-mexico-A.jpg` como miniatura. Luego, en "Probar y comparar", añade la B.
3. Audiencia: el vídeo está pensado para todo público, no específicamente para niños. Si lo marcas como "para niños", YouTube desactiva los comentarios y las notificaciones. Elige lo que corresponda según las normas de YouTube.
4. Mostrar más:
   - Etiquetas: las de `descripcion-video-mexico.txt`.
   - Idioma: español (Latinoamérica).
   - Categoría: Entretenimiento.
   - Los capítulos salen solos de la descripción.
5. Pantalla final: los últimos 5 segundos tienen la tarjeta "¿Qué país rellenamos ahora?". Añade los elementos "Suscribirse" y "Vídeo más reciente".
6. Visibilidad: "Programar" a la hora de arriba, o "Público" si lo publicas ya.
7. En cuanto esté publicado, pon el comentario fijado y responde a los primeros comentarios: la primera hora cuenta mucho.

---

## Vídeo 3: Si tu país es más pequeño que lo que perdió México, desaparece

- Vídeo: `video-perdido.mp4` · Miniaturas: `miniatura-perdido-A.jpg` y `miniatura-perdido-B.jpg`
- Título, descripción, etiquetas y comentarios: `descripcion-video-perdido.txt`
- Se sube a la misma hora que el vídeo 1 (15:00, hora de Ciudad de México), una semana después del anterior.
- Por qué este tema: «si un estado de México es más grande que tu país, desaparece» y «si tu país es más pequeño que X, desaparece» ya están muy hechos. Con los territorios que perdió México no había ningún vídeo de eliminación, solo vídeos de historia.
- Para rehacerlo: `cd generador && npm run perdido`.

---

## Siguientes vídeos (misma plantilla: se cambia el país en `generador/caben/guion.json`)

1. ¿Cuántos países caben dentro de ARGENTINA? 🇦🇷
2. ¿Cuántos países caben dentro de BRASIL? 🇧🇷
3. ¿Cuántos países caben dentro de ESPAÑA? 🇪🇸 (spoiler: pocos, y eso genera comentarios)
4. ¿Cuántos países caben dentro de COLOMBIA? 🇨🇴
5. ¿Cuántos países caben dentro de ESTADOS UNIDOS? 🇺🇸

---

## Vídeo 4 (en proceso): Si cavas un hoyo desde tu país… ¿dónde sales?

- 21 capitales hispanas, un hoyo en línea recta por el centro de la Tierra: solo 4 salen en tierra (Quito, Lima, Santiago y Madrid).
- Ganchos: Bogotá se queda a 5 km de la costa de Sumatra; Santiago sale a unos 100 km de los guerreros de terracota; México acaba a 1.615 km de cualquier tierra.
- Datos: `generador/hoyo/antipodas.py` (Natural Earth 1:10m) → `generador/hoyo/antipodas.json`.
- Por qué este tema: en español no hay ningún vídeo país por país; en inglés, RealLifeLore tiene uno general con 2,9 millones de vistas.

## Vídeo 5: ¿Qué hay ENFRENTE de la playa de tu país? (no es lo que crees)

- 31 playas de los 20 países hispanos y Puerto Rico: de frente al mar, en línea recta sobre el globo, hasta el primer país extranjero.
- Ganchos: Chile no mira a Australia, sino a Japón; Puerto Vallarta pasa a 34 km de Hawái; Acapulco mira más de media vuelta al mundo (24.816 km, hasta Omán).
- Datos: `generador/enfrente/enfrente.py` (Natural Earth 1:10m) → `generador/enfrente/enfrente.json`. La dirección de la costa se mide en ±25 km; se probó también girando ±10° para saber qué resultados son firmes.
- Resultado: `video-enfrente.mp4`, `miniatura-enfrente-A/B.jpg` y `descripcion-video-enfrente.txt`. Se rehace con `npm run enfrente`.

## 10 temas para los siguientes vídeos

Revisados en la web el 28 de diciembre de 2026: en español no aparece ningún vídeo de YouTube con los temas 1, 2, 3, 5 y 7 (solo artículos o mapas sueltos).

1. ✅ (vídeo 5) **¿Qué hay ENFRENTE de la playa de tu país?** Desde cada costa hispana, en línea recta por el mar. Mismo motor del globo que el del hoyo.
2. **Si tu país es más pequeño que un DESIERTO, desaparece.** Del Atacama al Sahara, el jefe final (unos 9,2 millones de km²): solo sobreviven Rusia, Canadá, EE. UU. y China. Brasil cae.
3. **Si tu país es más pequeño que lo que perdió BOLIVIA, desaparece.** Bolivia perdió cerca del 45 % de su territorio (Acre, el Litoral, el Chaco…). Plantilla de «perdido».
4. **Si tu país es más pequeño que lo que perdió ESPAÑA, desaparece.** El Imperio español en su máximo (unos 13,7 millones de km²): solo sobrevive Rusia.
5. **Si tu país es más pequeño que un LAGO, desaparece.** Del Titicaca al mar Caspio (371.000 km²), que se come a Alemania mientras Japón se salva por unos 7.000 km².
6. **Si tu país es más pequeño que una ISLA, desaparece.** Baffin se come a España por unos 1.460 km²; Groenlandia es el jefe final.
7. **Metimos TODOS los países del mundo en el océano Pacífico… y sobró sitio.** Plantilla de «caben».
8. **¿Cuántos países caben dentro de la AMAZONÍA?** Plantilla de «caben».
9. **Si cada país midiera lo que su POBLACIÓN.** Los países crecen o se encogen según la gente que vive en ellos: Argentina se encoge y Bangladés se come a sus vecinos.
10. **El hoyo, parte 2:** cavamos desde las ciudades que nos dejen en los comentarios del vídeo 4.
