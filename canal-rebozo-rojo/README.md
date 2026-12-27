# Rebozo Rojo — canal de novelas de rancho narradas

## Por qué este nicho
Datos de Nexlev del 27 de diciembre de 2026. Los ingresos son **estimaciones** de Nexlev.

| Canal | Vídeos | Media de visitas | Mediana | Ingresos/mes (est.) |
|---|---|---|---|---|
| Novelas MDE (desde el 16 nov.) | 20-21 | 955 K | 655 K | 43 000 $ |
| Corazones del Viejo Oeste (desde el 26 nov.) | 9 | 873 K | 371 K | 14 800 $ |
| Romances de telenovela | 27 | 658 K | 498 K | 13 300 $ |
| Las Noches de Mayfair | 9 | 562 K | 448 K | — |
| Doña Historias | 2 | 831 K | — | — |
| Dos Almas | 2 | 1,02 M | — | — |

Son canales distintos y nuevos ganando a la vez: el formato funciona, no solo un canal.

Descartados:
- **«¿Qué pasaría si…?» animado.** Es lo que más crece del mundo (TOI, en francés, 592 K suscriptores desde el 6 de noviembre), pero en español ya hay unas 25 copias y casi todas están por debajo de 75 K de media.
- **«Lo que oculta la etiqueta» y supermercados.** Saturado en español.
- **Shorts de rankings y clips.** Dependen de vídeo ajeno: riesgo de reclamaciones y de no monetizar.

## En contra
- No todos aguantan: los dos últimos vídeos de Las Noches de Mayfair tenían 3,2 K y 2,4 K visitas.
- Los ganadores duran entre 37 y 140 minutos. El vídeo 1 dura 19; conviene llegar a 40-60 a partir del tercero.
- YouTube no monetiza contenido repetitivo hecho en serie. Cada novela necesita trama, personajes e imágenes propias.
- Que otros lo consigan no garantiza el resultado.

## Crear el canal
1. En YouTube: tu foto → Crear un canal. Nombre: **Rebozo Rojo**.
2. Identificador: `@RebozoRojoNovelas`. Alternativas: `@RebozoRojoOficial`, `@NovelasRebozoRojo`. No encontré ningún canal con este nombre, pero solo YouTube confirma si está libre.
3. Sube `marca/avatar.png` y `marca/banner.jpg`.
4. Pega la descripción y las palabras clave de abajo.
5. Verifica el teléfono en youtube.com/verify. Sin eso no puedes poner miniatura propia ni subir vídeos de más de 15 minutos.
6. Sube el vídeo con la ficha `video-01/publicar.md`.

**Descripción del canal**
Novelas completas de rancho, de hacienda y de amor, contadas de principio a fin. Mujeres que no se dejan, patrones que aprenden a pedir perdón y secretos que un pueblo entero callaba. Historias originales para escuchar mientras cocina, mientras trabaja o antes de dormir. Póngase cómoda: aquí ninguna historia se queda a medias. Imágenes y voces creadas con inteligencia artificial.

**Palabras clave**
novelas completas, novelas de rancho, historias de amor, audionovelas, novelas narradas, novelas de hacienda, romance de época, historias para dormir

**País:** México o Estados Unidos, solo si es verdad; si no, el tuyo.

## Calendario
Dos novelas por semana, martes y viernes, a las 18:00 de Ciudad de México. Es un punto de partida: cámbialo cuando tengas datos propios.

Revisa a los 10 vídeos:
- Clics por debajo del 4 %: cambia miniatura y título.
- La gente se va antes del minuto 2: reescribe el arranque.
- Un tema triplica a los demás: haz los tres siguientes sobre ese tema.

## Las 10 siguientes
1. **Se casó con el viudo para salvar su tierra… y encontró la habitación cerrada.** La primera esposa no murió: se fue.
2. **La echaron del rancho con dos maletas. Volvió dueña del agua.** El río cambió de cauce y las escrituras también.
3. **Contrató a una cocinera… sin saber que era la hija del hombre al que arruinó.** Ella tampoco vino a cocinar.
4. **El patrón apostó su hacienda a las cartas. La ganó una viuda.** Tiene un año para enseñarle a perder.
5. **Nadie quería a la novia por correspondencia… menos el hombre que no la había pedido.** La carta la escribió su hermano.
6. **La partera guardó un secreto treinta años. Hoy se casan los dos hermanos.** Una boda que hay que parar sin decir por qué.
7. **Le dieron el caballo que nadie podía montar para verla caer.** El caballo había sido de su padre.
8. **Fingió ser muda para trabajar en la casa grande.** Hasta que oyó quién quemó su pueblo.
9. **El patrón perdió la vista. Ella le leía las cartas… y cambiaba una.** La única mentira que lo salvó.
10. **Vendió su trenza para pagar el entierro. Diez años después, alguien se la devolvió.** La buscó por tres estados.

## Cómo se hizo el vídeo 1
```
python3 video-01/voz.py <carpeta_kokoro> <salida>
python3 video-01/musica.py video-01/timeline.json musica.wav
python3 video-01/video.py video-01/timeline.json video-01/imagenes fuentes salida.mp4 <seg_inicio> <seg_fin>
python3 marca.py video-01/imagenes fuentes marca
```
Voces: Kokoro 82M (Apache 2.0), con `/opt/voz/venv/bin/python` en este entorno. Fuentes: Cinzel y Lora (OFL). Imágenes hechas con IA en Canva, vidIQ y Pollinations. Música sintetizada por `musica.py`.
