# Cola de historias: Clumsy Centuries

Cada día se hace la primera historia **pendiente**.

## Reglas
- Solo historias reales y documentadas. Las fuentes se comprueban con búsqueda web el día que se hace el vídeo.
  Si una fuente moderna contradice a otra antigua, gana la moderna y se dice así. Si no hay al menos dos fuentes
  serias, la historia se salta.
- El gancho es el dato absurdo en una frase, sin introducción. El vídeo termina en la última palabra.
- Nunca se copian guiones, personajes ni tomas de otro canal. Tampoco se repite un tema que ya haya hecho el canal
  de referencia (lista al final).
- Tragedias con muchos muertos: el humor va sobre la situación absurda, nunca sobre las víctimas. Si no se puede
  contar así, se salta.
- Lugares que ya existen en el motor: pueblo, campo, bosque, playa, casa, ciudad, desierto, montaña, espacio,
  castillo, París, salón, estación, celda, medieval, sala, ermita, isla, bahia, sanfran y muellesf. Para una historia que necesite otro lugar, primero se construye ese
  lugar con el mismo nivel de detalle que París (ver `src/motor/mundos/rico.ts`).

## Hechas
1. The Man Who Sold the Eiffel Tower (Victor Lustig, 1925). Carpeta `src/videos/lustig/`. Subido con vidIQ el
   13-12-2026 (https://www.youtube.com/shorts/uvl-N03dUSk) con tirones de cámara; rehecho sin tirones el 14-12-2026
   (`entregas/lustig/`) para que el usuario lo suba él mismo.
2. The Dancing Plague of 1518 (Estrasburgo). Carpeta `src/videos/baile/`. Entregado al usuario el 14-12-2026
   (`entregas/baile/`, con `SUBIR.txt`). Lugares nuevos: medieval, sala, ermita.
3. The Pig War (San Juan Island, 1859). Carpeta `src/videos/cerdo/`. Entregado al usuario el 14-12-2026
   (`entregas/cerdo/`). Lugares nuevos: isla (granja) y bahia (campamento y buques). Animal nuevo: cerdo.
4. Emperor Norton (San Francisco, 1859). Carpeta `src/videos/norton/`. Entregado al usuario el 14-12-2026
   (`entregas/norton/`). Lugares nuevos: sanfran (calle de 1860) y muellesf (muelle; variante 2 con el puente).
5. The Mechanical Turk (Viena, 1770). Carpeta `src/videos/turco/`. Entregado al usuario el 18-12-2026
   (`entregas/turco/`). Primer vídeo con lo aprendido en la auditoría del canal: gancho sin año delante, 39 s,
   voz Liam más enérgica y zooms de golpe en cada palabra clave. Lugar nuevo: turco (salón con el gabinete del
   autómata; variante %3 = cerrado, abierto con engranajes, en corte con el ajedrecista escondido).
6. Why Coins Have Ridges (Londres, 1690s: los limadores de monedas e Isaac Newton). Carpeta `src/videos/monedas/`.
   Entregado al usuario el 18-12-2026 (`entregas/monedas/`). Primer tema «por qué / cómo» de un objeto cotidiano.
   Lugares nuevos: ceca (taller; variante %3 = mesa del limador, la ceca con pilas y balanza, monedas gigantes de
   muestra), pizza (cocina con la pizza mordida) y hoy (casa con una moneda estriada y otra lisa de cobre). Animal
   nuevo: perro a cuatro patas (`animales.ts`).
7. The Fake Town That Became Real (Agloe, Nueva York, años 30). Carpeta `src/videos/agloe/`. Entregado al usuario el
   19-12-2026 (`entregas/agloe/`). Voz «curiosa» de Liam hecha con vidIQ (14 créditos, una línea por frase con
   etiquetas [curious]/[excited]/[whispers]/[sarcastic]/[sad]) y tiempos por palabra con `herramientas/alinear.py`.
   Lugares nuevos: mapas (oficina de cartógrafos con los dos mapas rivales) y agloe (cruce con la tienda; variante
   con la tienda cerrada).
8. The Theft That Made the Mona Lisa Famous (París, 1911). Carpeta `src/videos/monalisa/`. Entregado al usuario el
   19-12-2026 (`entregas/monalisa/`). Lugar nuevo: museo (Salon Carré del Louvre de 1911; el cuadro original, de
   dominio público, en la pared, en las manos, en el baúl y en los insertos).
9. Why Japanese Train Drivers Point at Nothing (shisa kanko). Carpeta `src/videos/trenes/`. Elegido por el usuario el
   19-12-2026 («más interesante y como Ricks Clips»). Lugares nuevos (`src/motor/mundos/tren.ts`): anden (andén
   japonés; variante par con tren), cabina (variante par = cabina moderna con consola, reloj de bolsillo y horario;
   impar = locomotora de vapor de noche), metro (andén del metro de Nueva York con el tablero de rayas) y portal
   (pasillo de pisos con la puerta y la llave). Rasgo nuevo del reparto: `guantes` (guantes blancos).
10. How Fake Tanks Fooled an Army (Ghost Army, Francia 1944 y el Rin 1945). Carpeta `src/videos/ghost/`. Entregado al
   usuario el 20-12-2026 (`entregas/ghost/`). Lugares nuevos (`src/motor/mundos/ghost.ts`): frente (Normandía con
   tanques de goma, compresor, semioruga con bocina, radio, bicis) y rin (orilla del Rin con las divisiones falsas).
11. The Soldier Who Fought for 29 Years After the War (Hiroo Onoda, Lubang 1944-1974). Carpeta `src/videos/onoda/`.
   Elegido por el usuario el 20-12-2026 («Onoda, 29 años en guerra»); entregado el 21-12-2026 (`entregas/onoda/`).
   Voz de Liam hecha con vidIQ (14 créditos: ElevenLabs sin cuota). Lugares nuevos (`src/motor/mundos/onoda.ts`):
   selva (variante %4 = escondite con cobertizo y fuego, octavillas que caen, campamento de Suzuki con tienda,
   claro con tronco; de noche luciérnagas y fuego) y libreria (la librería de Taniguchi en 1974). Objetos nuevos en
   la mano: carta (`lleva: 'carta'`) y fusil ofrecido (`lleva: 'fusil_mano'`). Luz nueva `jungle` (sombra verde).
12. The Cart That Always Points South (Ma Jun, China, 235). Carpeta `src/videos/carro/`. Elegido por el usuario el
   21-12-2026; entregado el 21-12-2026 (`entregas/carro/`). Voz de Liam hecha con vidIQ (14 créditos). Lugares nuevos
   (`src/motor/mundos/wei.ts`): patio del palacio (10 variantes; la estatua no gira aunque gire el carro; jardín de
   cerezos y cruce con la Gran Muralla), corte del emperador y taller de engranajes. Primer vídeo sin fecha en
   pantalla, con la letra de subtítulos Work Sans Black y el color nuevo. **v2 (21-12-2026)**, a petición del usuario:
   todos los escenarios esculpidos (`public/esculturas/`), sudor real y risa sin hoja.
13. Why Gangs Are Scared of Mozart (Elm Park, metro de Londres, desde 2003). Carpeta `src/videos/mozart/`. Entregado el
   22-12-2026 (`entregas/mozart/`), para subir el miércoles 23-12 a las 21:00. Voz de Liam hecha con vidIQ (14 créditos).
   Arranque con la receta del carro (el guardia lleva 200 años muerto). Lugares nuevos esculpidos: andén del metro, vestíbulo
   con taquilla, calle de la estación de día y de noche, despacho del jefe, escaleras mecánicas, salón de Viena y fiesta en casa.
   Personajes nuevos: Mozart fantasma con gorra de guardia, la banda, el jefe de estación, el padre fiestero y el tenor.
   **v2 (22-12-2026)**, porque el usuario vio fallos («está bugeado»): música con orquesta grabada, efectos de verdad, sin puntos
   negros ni rendijas, y rehechos la escena de los pilares (bolso, puño, spray), los altavoces, el autobús y el salón de Viena.
   Entregada a las 21:55 (hora de España) como `mozart_v2_subtitulos.mp4`; la v1 no se sube. El usuario la subió esa noche.
14. Math Caught These Sumo Wrestlers Cheating (Japón, 1989–2011). Carpeta `src/videos/sumo/`. Entregado el 23-12-2026
   (`entregas/sumo/`), para subir el miércoles 23-12 a las 21:00. Voz hecha con vidIQ (14 créditos). Pedido del usuario: «el siguiente
   hazlo mejor, estilo Ricks Clips, y historias como las suyas iguales». Primer vídeo con las tomas escritas a mano (`tomas.ts`):
   34 tomas en 45 s y una luz distinta por escena. Lugares nuevos: estadio con miles de personas, calle del torneo con desfile, baño
   de madera, aula de los matemáticos, vestuario, clase del cole, rueda de prensa, comisaría, el móvil del mensaje. Personajes nuevos:
   luchadores de sumo (`src/motor/skill/sumo.ts`), árbitro, jueces, los dos cerebritos, jefazos y policía.
   **v2 (24-12-2026)**, porque el usuario la vio sin terminar («no esta completo creo»): final nuevo de 9 s con la misma voz (14 créditos
   de vidIQ): los echan del estadio, se cancela el torneo y los cerebritos ganan una copa que pesa demasiado.
15. This Christmas Tree Was a Military Trap (Colombia, Operación Navidad, 2010–2013). Carpeta `src/videos/arbol/`. Hecho el 23-12-2026
   (`entregas/arbol/`), para subir el jueves 24-12 (Nochebuena) a las 18:00. Voz hecha con vidIQ (14 créditos). 48 planos en 46 s con
   las tomas escritas a mano. Lugares nuevos esculpidos (`src/motor/mundos/jungla.ts`, `jungla2.ts`, `herramientas/figuras_selva.py`):
   selva de noche con el árbol gigante, selva desde el aire, sala del coronel con la maqueta, agencia rosa del publicista, helicópteros
   con la luna, río con bolas de luz, calle del pueblo, casa de la mamá y selva de día llena de fotos. Personajes nuevos: el rebelde del
   tupé, su cuadrilla, los comandos, el coronel, el publicista y la mamá. Sin banderas ni insignias de la guerrilla y sin armas a la vista.
16. Never Sit in This King's Chair (Dinamarca, silla trampa de Rosenborg). Carpeta `src/videos/silla/`. Hecho el 24-12-2026
   (`entregas/silla/`), para subir el sábado 26-12 a las 18:00. Voz hecha con vidIQ (14 créditos). 23 planos en 47,7 s con las tomas escritas a
   mano. Lugares nuevos esculpidos (`src/motor/mundos/silla.ts`, `herramientas/figuras_silla.py`): salón del trono barroco con la silla que
   atrapa, moja y suena, castillo con el puente y las banderas, la silla por dentro en rayos X, gruta de Austria con la copa gigante y sala del
   museo con los retratos. Personajes nuevos: el rey, el invitado, la corte con pelucas y vestidos, el archiduque y la turista
   (`src/motor/skill/corte.ts`). Primera banda sonora con un minueto propio de cabo a rabo.
17. The Rock Nobody Could Knock Over (Cornualles, la Logan Rock de Treen, 1824). Carpeta `src/videos/roca/`. Hecho el 26-12-2026
   (`entregas/roca/`), para subir el domingo 27-12 a las 18:00. **Primer vídeo con la voz gratis** (Chatterbox Turbo en este ordenador, 0 créditos:
   los de vidIQ se renuevan el 7 de enero y su conexión fallaba). 34 planos en 46 s con las tomas escritas a mano. Lugares nuevos esculpidos
   (`src/motor/mundos/roca.ts`, `roca2.ts`, `herramientas/figuras_roca.py`): el acantilado con la roca que se balancea, se cae y vuelve a subir, el
   puesto «MOVE THE ROCK!», el barco con su cañón, la calle del pueblo con la carta gigante, el despacho del almirante, las grúas al atardecer
   con miles de mirones y el pub con la cuenta que no se acaba. Personajes nuevos: la abuela, el forzudo, el oficial, la vendedora y el guarda de
   hoy. Animal nuevo: el toro que da la voltereta.
18. The Swing That Never Moves (el columpio embrujado, Atlantic City, 1894). Carpeta `src/videos/columpio/`. Hecho el 27-12-2026
   (`entregas/columpio/`), para subir el lunes 28-12 a las 21:00. Voz gratis (Chatterbox Turbo, 0 créditos). 31 planos en 42,8 s con las tomas
   escritas a mano. Lugares nuevos esculpidos (`src/motor/mundos/columpio.ts`, `columpio2.ts`, `herramientas/figuras_columpio.py`): el salón de
   casa que da la vuelta entera con su góndola, la caja gigante por fuera con los obreros, el paseo marítimo con la taquilla, los dos trenes de
   la estación y la Oktoberfest con la bruja y la jarra gigante. Personajes nuevos: la pareja del columpio, el feriante, los obreros, el físico,
   la niña del helado, el bávaro y la camarera. Música: un vals de carrusel propio que se toca boca abajo cuando la sala se da la vuelta.
19. The Ten-Euro Bill That Catches Robbers (el billete chivato, Róterdam, 2008–2010). Carpeta `src/videos/billete/`. Hecho el 28-12-2026
   (`entregas/billete/`), para subir el martes 29-12 a las 21:00. Voz gratis (Chatterbox Turbo, 0 créditos). 30 planos con las tomas escritas a
   mano. Lugares nuevos esculpidos (`src/motor/mundos/billete.ts`, `herramientas/figuras_billete.py`): la hamburguesería por dentro
   (de noche y de día) con la caja naranja viva encima de la puerta, la calle de Róterdam con el barco, el baño con la bañera, la comisaría con el
   árbol de Navidad y la luz morada, la pared de los códigos secretos y el marcador «ROBBERS CAUGHT». Personajes nuevos: el ladrón, la cajera, los
   dos policías, la abuela, el chaval y el propio billete, que tiene cara, grita y señala.
20. The Pigeons That Took the Bullet Train (las palomas del tren bala, Shanghái, 2017). Carpeta `src/videos/palomas/`. Hecho el 2-1-2027
   (`entregas/palomas/`), para subir el lunes 4-1 a las 21:00. Voz gratis (Chatterbox Turbo, 0 créditos). 27 planos en 47,8 s con las tomas
   escritas a mano. Lugares nuevos esculpidos (`src/motor/mundos/palomas.ts`, `bandada.ts`, `herramientas/figuras_palomas.py`): la azotea de la carrera con
   Shanghái detrás, el campo de la salida con el camión de jaulas, el cielo con su flecha, la merienda con el arbusto falso, el andén, el tren
   bala por dentro y por fuera, la mesa del premio con la pizarra de las cuentas y el juzgado. Personajes nuevos: las cuatro palomas (con gafas de
   aviador y medallas, de pie, volando y metidas en cartones de leche), los dos tramposos, los jueces y los dueños enfadados.

21. 35 Birds in One Suit (los treinta y cinco pinzones en rulos del pelo, aeropuerto JFK, 2021). Carpeta `src/videos/rulos/`. Hecho el
   2-1-2027 (`entregas/rulos/`), para subir el martes 5-1 a las 21:00. Voz gratis (Chatterbox Turbo, 0 créditos). 26 planos en 48,4 s con
   las tomas escritas a mano. Lugares nuevos esculpidos (`src/motor/mundos/rulos.ts`, `herramientas/figuras_rulos.py`): el avión por dentro y
   por fuera, el callejón del trato, el «hotel de los rulos», el salón de la abuela, el Gran Premio de los pinzones en el parque (con semáforo de
   salida, cronómetros que cuentan píos y tribuna de jueces), la terminal, la aduana, el juzgado dorado con la balanza y la celda del calendario.
   Personajes nuevos: los pinzones (`src/motor/pinzon.ts`, `coro.ts`), el viajero del traje de cuadros, la abuela, los jueces, el guardia y el jefe.

Rechazadas por el usuario (no se hacen): The Great Emu War (Australia, 1932); Why Casino Dice Are See-Through (19-12-2026,
pidió otro tema «más interesante»).

## Pendientes (en orden)
**22-12-2026, pedido del usuario: «haz historias como la anterior, que empiecen igual, y historias llamativas».** La anterior es
la del carro que apunta al sur. Toda historia nueva es de ese tipo y empieza con su receta:
- **Un objeto con un truco imposible** que cualquiera quiere probar (una silla que atrapa, una roca de 80 toneladas que se mueve con la mano). Si no hay
  objeto o no se puede enseñar funcionando en el primer cuadro, la historia no vale.
- **1.ª frase:** un reto o un dato imposible dicho como un hecho, con el objeto ya en marcha («Spin this cart all you want, the
  statue always points south!»). **2.ª frase:** lo remata y quita la explicación fácil («And there's no magnet inside.»).
- Después: el sitio en una frase corta, quién se ríe o quién sufre, la prueba, «Wait, how?», una comparación de casa y una última
  vuelta.

**Desde el 18-12-2026 (pedido del usuario: «temas llamativos, mira los vídeos de Ricks Clips»).** Sus Shorts más vistos
(medidos el 18-12-2026 en @RicksClips3000, pestaña «Popular») no son anécdotas con fecha: son «por qué / cómo
funciona» con un truco escondido detrás de algo conocido. Ejemplos y visitas: The Ancient Jar That Warned an Empire
36 M · Why Perfect Railroads Don't Work 34 M · The Job Nobody Wants in Japan 19 M · Why Sailors Carried Storm Oil
18 M · The Window That Breaks Japan's Gambling Law 16 M · This Shape Saved Roller Coasters 15 M · Why Cashiers Keep
Winning The Lottery 13 M · How One Cart Stopped an Entire Army 11 M. Sus anécdotas de historia rinden 0,5–2 M.
Reglas que salen de ahí (sus temas no se copian; ver la lista de abajo):
- Título de 3–7 palabras, sin año: «Why …», «How …», «The … That …».
- Un objeto o costumbre que todos conocen (monedas, dados, mapas, trenes, señales) y un truco o razón escondida.
- Temas que rinden: ejércitos y trucos de guerra, cárceles, apuestas y loterías, Japón, inventos, el cerebro.
- Cada dato con dos fuentes serias. Nada de leyendas contadas como hechos (p. ej. el bebé en la cuna colgada de un
  árbol en la batalla de Ransbeek, 1142: es un relato literario posterior).

| # | Historia | Gancho (idea) | Lugares |
|---|---|---|---|
| 33 | ~~The King's Chair Nobody Could Escape~~ (hecha, nº 16) | — | — |
| 34 | ~~The Rock Nobody Could Knock Over~~ (hecha, nº 17) | — | — |
| 35 | ~~The Swing That Never Moves~~ (hecha, nº 18) | — | — |
| 32 | ~~The Ten-Euro Bill That Catches Robbers~~ (hecha, nº 19) | — | — |
| 21 | ~~Why Coins Have Ridges~~ (hecho, nº 6) | — | — |
| 22 | ~~The Fake Town That Became Real~~ (hecho, nº 7) | — | — |
| 31 | ~~The Theft That Made the Mona Lisa Famous~~ (hecho, nº 8) | — | — |
| 23 | ~~Why Casino Dice Are See-Through~~ (rechazada por el usuario el 19-12-2026) | Casino dice are see-through for one reason: cheaters. (Datos buscados el 19-12-2026: dados transparentes para ver pesos escondidos y puntos taladrados y rellenos de un compuesto que pesa lo mismo que lo quitado — 58 Pa. Code § 603a.12 (law.cornell.edu) y casino.org/vitalvegas «11 casino dice security measures»; tolerancia ~0,0005 in; juegos con número de serie; se cancelan con un agujero; el seis, con más agujeros, pesa menos y sale algo más — aip.org Inside Science; dado romano con mercurio en Habay-la-Vieille, Bélgica — brusselstimes.com, archaeology.org) | casino nuevo (mesa de dados, noche con luces) |
| ~~24~~ | ~~How Fake Tanks Fooled an Army (Ghost Army, 1944)~~ | ~~An army of balloons held back real tanks.~~ | hecha (nº 10) |
| 25 | The Corpse That Fooled Hitler (Operation Mincemeat, 1943) | A dead man with a fake letter changed the invasion of Europe. | playa, sala |
| 26 | ~~The Weird Habit That Keeps Japan's Trains Safe (shisa kanko)~~ (hecho, nº 9) | Japanese train drivers point at nothing… and it cuts mistakes by 85 %. | estacion |
| 28 | The Bear Who Carried Artillery Shells (Wojtek, 1944) | A bear joined the army… and got promoted. | montana, campo |
| ~~29~~ | ~~The Soldier Who Fought for 29 Years After the War (Hiroo Onoda)~~ (hecha, nº 11) | He kept fighting World War II until 1974. | bosque |

**Nº 33, datos buscados el 22-12-2026 (volver a comprobar antes del guion).** **Cómo funciona** (Atlas Obscura, que la
vio, y el artículo de 2025): al sentarte salen dos barras de metal de debajo de los reposabrazos y te encierran; del depósito del respaldo
cae agua a un cubo de dentro (suena como si te mearas) y por unas válvulas de los reposabrazos te moja los pantalones; al soltarte, un
fuelle con un tubo suena como un pedo. La silla está en el castillo de Rosenborg, en
Copenhague, y se liga a la corte de Cristián V (finales del siglo XVII). Una mecánica oculta atrapa a quien se sienta, le moja los
pantalones con un depósito de agua que va detrás del respaldo, y un fuelle en el asiento suena como un pedo. El museo la llama «el
cojín de pedos más antiguo de Dinamarca» y es la única silla conocida que junta las tres cosas. Hubo sillas trampa en otras
cortes: en Ambras (Innsbruck) unas cadenas ocultas sujetaban al invitado hasta que se bebía entera la copa de bienvenida, y luego
firmaba en un libro que aún se conserva (tres libros). Por qué funcionaba la broma: el rey se reía de sus propios nobles y ellos tenían
que aguantarse. En el siglo XIX la escondieron. **Ojo:** no hay ningún escrito que cuente cómo se usó en Rosenborg (decir «probably»
o contarlo como lo que hace la silla); no dar el año en que se hizo (sale en el inventario de la Cámara de Arte de 1673, falta en el de 1737 y
reaparece en 1877);
en Ambras, que la silla de hierro sea la de la gruta es «probable». Fuentes: kongernessamling.dk/en/rosenborg/
denmarks-oldest-whoopee-cushion y /conservation-in-focus (el museo), uniavisen.dk/en/soaked-and-humiliated-the-danish-courts-cruelest-joke-revealed, ku.dk/ikk
«Drilleri og magt ved Christian 5.s hof», Depner y Briggs-Mønsted, «The wetting trap chair at Rosenborg Castle», The Court Historian,
marzo de 2025 (tandfonline.com/doi/full/10.1080/14629712.2025.2467604), atlasobscura.com/places/wetting-trap-chair; para Ambras, schlossambras-innsbruck.at (gruta de Baco). En YouTube no hay ningún Short de esta silla
(siete búsquedas el 22-12-2026) y las bromas con sillas y pedos son de lo más visto (187 M, 12 M, 10 M, 3 M).
**Nº 33, repaso del 22-12-2026 por la noche (buscador; las páginas no se abren desde el contenedor).** Corrige lo de arriba: el fuelle
suena **dos veces**, al sentarse y al levantarse (el estudio de 2025 habla de un último «saludo ruidoso» al soltar a la víctima; una
descripción de 1775 ya la llama «silla que suena al sentarse, igual que cuando uno se tira un pedo»). El depósito del respaldo llena un
recipiente que suena como mear, unas válvulas de los reposabrazos mojan los pantalones y otros tubos echan el agua por debajo del
asiento hacia delante (charco en el suelo). Está en la sala de las regalías de Rosenborg desde la primavera de 2025. Los investigadores:
«no hemos encontrado ninguna fuente que cuente cómo se usaba»; la ligan a la corte de Cristián V (reinó de 1670 a 1699).
**Orden contado al usuario:** reto («siéntate y no te suelta») → palacio danés, el rey te ofrece asiento → pedo al sentarte → ¡clac!, las dos
barras → suena un chorrito → pantalones mojados y charco → el rey se ríe y tú también tienes que reírte → «Wait, how?»: depósito en el
respaldo, tubos en los brazos, fuelle bajo el asiento → comparación: un cojín de pedos con esposas y pistola de agua → en Austria era
peor: cadenas hasta que te bebías la copa entera → te sueltan, te levantas con dignidad y suena otro pedo → última vuelta: nadie
escribió nunca quién se sentó en ella. ¿Tú lo habrías contado? (así la falta de documentos es el chiste y no se inventa nada).

**Nº 34, datos buscados el 22-12-2026 (volver a comprobar antes del guion).** La Logan Rock, en Treen (Cornualles), es una roca de
granito de unas 80 toneladas tan bien apoyada que se balanceaba empujando un poco. Un libro de 1754 (William Borlase) decía que ninguna
fuerza podía tirarla. En abril de 1824 el teniente Hugh Goldsmith, del barco HMS Nimble, y 10 o 12 marineros la empujaron con barras… y
la tiraron. El pueblo vivía de las visitas y se puso furioso («el pueblo abandonado de Goldsmith»). Tuvo que volver a subirla: el
Almirantazgo le prestó grúas y cabrestantes, tiraron más de 60 hombres y la dejó en su sitio el 2-11-1824 delante de miles de personas.
La cuenta, 130 libras, 8 chelines y 6 peniques, está colgada en el pub del pueblo, y después la ataron con cadena y candado. **Ojo:** las
fuentes no dicen que el Almirantazgo se lo ordenara (le prestó el material); la fecha del derribo baila entre el 8 y el 18 de abril; cayó
a una grieta, no al mar; que ahora se mueva peor es opinión general, no una medida. Fuentes: en.wikipedia.org/wiki/Logan_Rock,
countrylife.co.uk (Curious Questions), atlasobscura.com/places/logan-rock-of-treen, amusingplanet.com/2023/12/the-logan-rock-of-treen.html,
penwithlocalhistorygroup.co.uk. En YouTube solo hay clips de turistas (el mayor, 5,7 mil visitas); nadie cuenta la historia.
**Nº 34, repaso del 24-12-2026 (buscador).** Confirmado: abril de 1824, el teniente Goldsmith y su tripulación del HMS Nimble con barras; la roca
se deslizó y quedó encajada en una grieta (no cayó al mar); perjudicó a las familias que vivían de enseñarla; pidieron al Almirantazgo que lo
echara si no la volvía a poner a su costa; Davies Gilbert consiguió que le prestaran el material y puso 25 libras; más de 60 hombres y mucho
público a primeros de noviembre; cadena y candado después; el recibo de 130 £ 8 s 6 d sigue en el pub «The Logan Rock» de Treen; las marcas de
las anclas aún se ven. **Ojo:** los marineros van de 9 a 14 según la fuente (decir «his crew»); lo que costó a Goldsmith baila entre 105 y
130 libras (decir «the bill still hangs in the pub»); el diccionario biográfico inglés avisa de que se cuentan cosas falsas del asunto: solo lo
que está aquí. Más fuentes: en.wikipedia.org/wiki/Hugh_Colvill_Goldsmith, cornishbirdblog.com/the-raising-of-logan-rock,
futilitycloset.com/2006/11/05/a-showoffs-comeuppance.
**Nº 34, guion 2 (24-12-2026; 947 caracteres con etiquetas, 162 palabras):** [excited] This rock weighs eighty tons… and your grandma can move it
with one hand! But nothing on Earth can knock it over! [curious] At least, that's what a famous old book said. Tourists came from everywhere to push
it, and the villagers lived off them! [excited] Then a navy officer read that book… and took it personally. He grabbed his crew, some iron bars,
and… one, two, heave! … [whispers] Oops. [excited] The rock was down! No rock, no tourists, no money! The furious village wrote to the navy: he
puts it back… or you fire him! [curious] So how do you lift eighty tons up a cliff? [excited] With giant cranes, chains, and sixty men! Thousands of
people came to watch him sweat! And… up it goes! [curious] Does it still rock? A little. [excited] And just in case, they locked it up with a chain
and a padlock! His bill still hangs in the village pub! [curious] And you can still visit the rock today. [whispers] Just… don't bring grandma!
**Nº 34, plan de escenas 2 (24-12-2026).** La abuela abre y cierra (con pañoleta y bastón; hoy, con mochila y gafas de sol). Lugares por esculpir:
acantilado de granito con el mar turquesa (de día; con grúas, cabrestantes y miles de personas a la luz de la tarde; y hoy, con cartel), calle del
pueblo con casas de piedra y puesto «MOVE THE ROCK!», cubierta del barco, despacho del almirante y pub con la factura. Planos: 1 la roca enorme con
su cartel «80 TONS» y la abuela, diminuta, la mueve con una mano → 2 un toro la embiste y rebota → 3 cae del cielo un libro gigante y se abre → 4 cola
de turistas y tenderos contando monedas → 5 el oficial lee en su barco y le tiembla el ojo → 6 marineros con barras, «one, two, heave!» → 7 la roca
resbala y se queda encajada; polvo, silencio, «Oops», la gaviota lo mira → 8 la cola de turistas se va y la bolsa queda vacía → 9 el pueblo, con
rodillos y escobas, escribe la carta → 10 el almirante la lee y le grita → 11 el oficial mira la roca hundida y la empuja con una mano: nada → 12 caen
tres grúas, se enroscan las cadenas y sesenta hombres giran los cabrestantes → 13 vista gigante del público → 14 la roca sube y encaja en su sitio;
sombreros al aire → 15 todos escuchan: chirría un poquito → 16 cadena y candado → 17 la factura en el pub → 18 hoy: cartel «DO NOT PUSH»… y la abuela
asoma por detrás con una mano levantada.

**Nº 35, datos buscados el 22-12-2026 (volver a comprobar antes del guion).** El «columpio embrujado»: te sientas en un columpio dentro
de una sala, parece que da la vuelta entera y te agarras para no caerte… pero el columpio casi no se mueve: gira la habitación, con los
muebles clavados al suelo. Lo patentó Amariah Lake (Nueva Jersey, 7-11-1893) y abrió hacia 1894 en Atlantic City y en la feria de San
Francisco. El físico R. W. Wood lo probó y lo contó en Psychological Review (1895): gente que salía sin poder andar del mareo. La
comparación de casa: cuando arranca el tren de al lado y crees que se mueve el tuyo. **Ojo:** las plazas cambian según la fuente (12–40);
«se desmayaban» no está confirmado. Fuentes: en.wikipedia.org/wiki/Haunted_swing, zenodo.org/records/1894881 (el artículo de Wood),
patents.google.com/patent/US508227, Hopkins, «Magic: Stage Illusions and Scientific Diversions» (1897). En YouTube no hay ningún Short
de la ilusión (65 mirados: fantasmas y columpios de 360°).
Comprobado otra vez el 26-12-2026: la patente US508227 es del 7-11-1893, de Amariah Lake, vecino de Pleasantville (Nueva Jersey); hay otra
de 1894 (US523357). En el artículo de Wood el columpio está casi quieto, es la sala la que gira, los muebles van sujetos al suelo y la gente
notaba mareo y náuseas aunque supiera el truco. Estuvo en el paseo de Atlantic City y en la feria de invierno de San Francisco (1894).

**Nº 32, datos buscados el 22-12-2026 (volver a comprobar antes del guion).** Tras asaltar tres restaurantes de Sídney en
las fiestas, McDonald's Australia compró un sistema de la empresa británica SelectaDNA para poner encima de la puerta: con
la alarma, rocía a quien huye con una niebla que no se ve ni se nota. Lleva un código («ADN sintético») distinto en cada
local; brilla con luz ultravioleta y dura unas dos semanas en la piel y hasta seis meses en la ropa. El giro: casi nunca
hace falta, porque lo que asusta es el cartel de la puerta. En la prueba, seis restaurantes con cero robos (lo dice la propia
McDonald's: contarlo como «McDonald's says», no como estudio). Fuentes: ABC News (news.yahoo.com/blogs/abc-blogs/
mcdonalds-installing-dna-spray-dousing-security-systems-194909214--abc-news-topstories.html), Security Magazine
(securitymagazine.com/articles/83927), police1.com, gizmodo.com (5878783), deccanherald.com (2530461). No dar el número de
locales (780 o «más de 750», según quién) ni el «85 % menos» de la marca. Dibujar una hamburguesería inventada, sin copiar el
logotipo. En YouTube solo hay noticias (la mayor, 80 mil) y Shorts sueltos de menos de 40 mil sobre el espray en general.
**Nº 32, enfoque nuevo (27-12-2026), más del molde: el objeto es EL BILLETE.** *The Ten-Euro Bill That Catches Robbers* (Róterdam, 2008–2010).
Hamburguesería de la Coolsingel: detrás del mostrador hay un billete de 10 € sujeto en una pinza. Si el empleado lo saca (se lo «da» al atracador),
la caja naranja de encima de la puerta lo rocía al salir y a la vez avisa a la policía. No se ve, no huele, no se quita lavando; con luz ultravioleta
brilla azul y lleva el código de ESA tienda. **Lo gracioso:** los empleados despistados cogían el billete para dar el cambio y saltaba todo una y otra vez,
con la policía en la puerta («In the beginning, it went off many times, even when there was no robbery», el encargado; «You don't smell it; you don't see
it; nobody knows it's there»). El cartel de la puerta: «You Steal, You're Marked». **La última vuelta:** ¿a cuántos ladrones había cazado? A NINGUNO:
en dos años no habían atracado ni una de las tiendas que lo tenían; el cartel los espantaba. Y un caso que sí acabó en condena, para rematar si hace falta:
un atracador de un supermercado danés confesó cuando le enseñaron su propia ropa brillando (lo cuenta la marca: decir «reportedly» o no usarlo).
Gancho (idea): «Rob this register, and this ten-euro bill will tell on you! And no, there's no chip inside.» La tecnología de la pinza es la de siempre en
los bancos (*bill trap*: al sacar el último billete se cierra el contacto y salta una alarma muda). Ojo: la cifra «ninguna atracada en dos años» es del
diario AD vía DutchNews y sin decir cuántos atracos había antes: contarlo como «nobody robbed them», sin porcentajes. Nada de logotipos ni nombre de la
cadena en pantalla: «a burger place in Rotterdam».
Fuentes: deccanherald.com/opinion/a-spray-dna-keeps-robbers-2530461 (el reportaje del New York Times, octubre de 2010: pinza, caja naranja, falsas alarmas,
sin detenciones), dutchnews.nl/2010/09/shops_say_dna_spray_has_deterr (ninguna atracada en dos años), dutchnews.nl/2009/10/dutch_mcdonalds_installs_anti,
gizmodo.com 5668475 (el billete y el cartel), scientias.nl/synthetisch-dna-beschermt-hamburgers-in-rotterdam; *bill trap*: dmp.com 1139 y Bosch RADION.
**Borrador del guion** (170 palabras, 910 caracteres; repasar antes de la voz: que cada frase se vea en una imagen distinta):
«Steal this ten-euro bill, and it will tell on you! / And no, there's no chip inside. / In Rotterdam, a robber storms into a burger place: Give
me everything! / So the cashier hands him the cash… and one very special bill. / He runs out the door, laughing… and nothing happens. Nothing he can
see! / Because the second that bill left its clip, an orange box over the door sprayed him with invisible mist. / He can't see it. He can't smell it. And
he can't wash it off! / Then the police turn on a purple light… and he glows like a Christmas tree! / Even better: every shop has its own secret code, so
the glow says exactly which place he robbed. / There was just one problem: the workers kept forgetting. / They grabbed the bill to make change… and boom!
Police at the door. Again. And again! / So, how many robbers did it catch? Zero. / Because the sign on the door says: You steal, you're marked. / And in
two years, nobody even tried!»
**Segunda versión, mejor (usar esta):** en segunda persona, porque nadie llegó a atracar esos locales: contarlo como «imagínate que lo haces tú» es verdad
y engancha más. «Steal this ten-euro bill, and it will tell on you! / And no, there's no chip inside. / Say you rob this burger place in Rotterdam. / The
cashier hands you the cash… plus one very special bill. / You run out the door, laughing… and nothing happens. Nothing you can see! / But when that bill
left its clip, it woke up an orange box over the door… and it sprayed you on your way out! / You can't see it. You can't smell it. And it won't wash off! /
Then the police turn on a purple light… and you glow like a Christmas tree! / Every shop even gets its own secret code, so the glow says exactly where
you've been. / There was just one problem: the workers kept forgetting. / They'd grab that bill to make change… and boom! Police at the door. Again. And
again! / So how many robbers did it catch? Zero! / Because the sign on the door says: You steal, you're marked. / And in two years… nobody even tried.»
Lugares: hamburguesería (mostrador con caja, pinza con el billete, cartel del menú sin marcas), puerta con la caja naranja y el cartel, calle de Róterdam de
noche (canal, casas, bicis), coche de policía / comisaría a oscuras con luz ultravioleta. Reparto: ladrón (antifaz, gorro, saco), cajera, encargado, dos
policías, clientes. Gag del final: el ladrón lee el cartel, da media vuelta silbando… y pide una hamburguesa pagando con un billete.

**Borrador del siguiente vídeo (nº 23, pedido del usuario el 19-12-2026: «de why, un dato interesante como Ricks
Clips, con ganchos»).** ~122 palabras; ganchos en la 1.ª frase (la paradoja), la 3.ª (los romanos), la 8.ª (giro a
mitad: «even the dots cheat») y un final que enlaza con el principio:
1. Casino dice are see-through… 2. and it's all because of cheaters. 3. Even the Romans hid metal inside their dice.
4. On a solid die, nobody could tell. 5. So casinos made them clear: hold one to the light… and the weight shows.
6. Cheaters shaved the sides instead. 7. So the dice are cut square to less than a hair's width.
8. But here's the thing: even the dots cheat. 9. The six side has more holes, so it's lighter… and lands up slightly
more often. 10. So casinos fill every dot with paint that weighs exactly what was drilled out.
11. Luckily, a cheater can still swap in his own dice. 12. Unluckily, each set has a matching serial number.
13. When they leave the table, the casino drills a hole right through them.
Gráficos: dado transparente con la pesa dentro, regla «0.0005 in», sello «LOADED», número de serie, «CANCELLED».

Anécdotas que quedan (rinden menos; solo si falta un tema de arriba):

| # | Historia | Gancho (idea) | Lugares |
|---|---|---|---|
| 27 | Why Stop Signs Have 8 Sides (no cumple la receta del 22-12-2026) | The more sides a sign has, the more dangerous the road. | ciudad |
| 30 | Why Surgeons Wear Green (no cumple la receta del 22-12-2026) | Surgeons stopped wearing white because of a trick your eyes play. | casa |
| 5 | Lord Byron's Bear (Cambridge, 1805) | His college banned dogs, so he brought a bear. | castillo, casa |
| 17 | The Cottingley Fairies (1917) | Two girls fooled Sherlock Holmes' creator with paper fairies. | bosque, casa |
| 18 | The Cadaver Synod (Rome, 897) | A pope put a dead pope on trial. | castillo |
| 6 | The War of the Bucket (Modena vs Bologna, 1325) | Two cities went to war over a stolen wooden bucket. | pueblo, castillo |
| 7 | The 1904 Olympic Marathon (St. Louis) | The "winner" rode most of the race in a car. | ciudad, campo |
| 8 | The Defenestration of Prague (1618) | Three men were thrown out of a castle window… and landed in a pile of manure. | castillo |
| 9 | Jack the Signalman Baboon (South Africa, 1880s) | A baboon ran a railway signal for nine years without a single mistake. | estación |
| 10 | The London Beer Flood (1814) | A wave of beer flooded a London street. | ciudad |
| 11 | The Great Moon Hoax (New York, 1835) | A newspaper convinced readers there were bat-people on the Moon. | ciudad, espacio |
| 13 | The Toledo War (Ohio vs Michigan, 1835) | Two US states went to war over one city; the loser got a better prize. | campo, ciudad |
| 14 | Tulip Mania (Netherlands, 1637) | A single tulip bulb cost as much as a house. | pueblo |
| 15 | The Kentucky Meat Shower (1876) | Chunks of meat fell from a clear sky. | campo |
| 16 | The Year Without a Summer (1816) | A volcano gave the world snow in July… and the bicycle. | montaña, pueblo |
| 19 | Charles Ponzi (Boston, 1920) | He promised 50 % profit in 45 days using postage coupons. | ciudad |
| 20 | The Boston Molasses Flood (1919) | A wave of syrup moved faster than a man could run. | ciudad |

### Búsqueda de saturación en YouTube (21-12-2026)
El usuario pide temas **que nadie haya hecho en este estilo**. Antes de proponer una historia hay que buscarla en
YouTube y mirar las portadas (`i.ytimg.com/vi/<id>/oar2.jpg`). Resultado:
- Keno de Montreal (1994): el usuario la descartó («no el casino»; tampoco más historias de casinos). Guion en
  `src/videos/keno/GUION.md`. Solo cuatro Shorts, ninguno pasa de 1.100 visitas.
- Bérchules (Nochevieja en agosto): el usuario la descartó por no ser «tipo Ricks Clips». Guion guardado.
- **Elegida: el carro que apunta al sur** (China, 235). Ya hay algún Short (el mayor visto, 45 mil visitas), pero el
  usuario la escogió entre las propuestas. Hecha: es el vídeo nº 12.
- **Música clásica en el metro de Londres** (la otra opción que aceptó el usuario). Hecha: es el vídeo nº 13, con un ángulo
  propio (Mozart es el guardia de seguridad fantasma de la estación).
- **Lo que tienen en común sus Shorts de más de 10 M:** un objeto o sistema con un truco físico, matemático o
  psicológico (una vasija que avisa, raíles, aceite en el mar, una ventanilla, una celda rosa), alguien que quiere
  ganar, robar o escapar, y la explicación al final. Una costumbre graciosa sin mecanismo no basta.
- También muy hechas: petardos de vía, testigo de vía única, cerradura con reloj, carrera de Trodmore, fusiles de
  Galípoli, horo samurái, línea Plimsoll, Q-ships, lotería del 666, carro que apunta al sur, agua bendita de Herón,
  coche bajo la barrera de Berlín, tren de Deterling, bolas naranjas de Japón, música clásica contra robos, ojos
  contra ladrones de bicis.
- Muy hechas, descartadas: las diez propuestas de abajo; palos de impuestos y Parlamento, as de picas, cartas sin
  sello, margarina rosa, billetes con hojas de Franklin, impuesto a los ladrillos, telégrafo de 1834, perros
  contrabandistas, ladrillos de vino, radar con lotería (18 M), mimos de Bogotá (34 M), vacas con rayas.
- Poco hechas pero ya con Shorts en este estilo: cebras de La Paz, estafa del preso español.
- Hueco en inglés, pero dato sin confirmar: cámara del oro del Banco de España que se inunda.
- **Miradas el 22-12-2026 y descartadas por muy hechas en este estilo:** la cabra de Gävle (78 Shorts), los árboles de Navidad
  con pis de zorro (cinco de dibujos este mes), las estatuas de Pascua que caminan (38, 37 y 13 M), el hielo que para balas (22 M), Otis
  y la cuerda del ascensor (20 en un mes), la máquina de Redheffer (8 en un mes), **el cura del chaleco de seda
  (Zeglen; al menos cuatro canales con nuestro mismo estilo en un mes)**, el pato robot que hacía caca (58), la caja de Robert-Houdin que nadie
  podía levantar (15 en dos meses), el cañón que dispara el sol a mediodía, la jarra con agujeros (3 en dos semanas), el bote que se
  endereza solo, la estatua de Memnón que cantaba (21), el reloj de
  Beverly, las cerraduras chivatas, la lotería de Sodeto (43), los gansos de la cárcel de Brasil y del whisky (54),
  los fajos de billetes que explotan (38), las ruedas del carro de la compra que se bloquean (50), el policía de cartón y los
  cebos con GPS.

### Propuestas del 21-12-2026 (descartadas: decenas de Shorts de cada una)
Pedidas tras enviar tres Shorts del canal de referencia: mismo tipo de historia (un objeto normal que esconde un
truco), sin repetir ninguna de las suyas. Dos fuentes por historia antes de escribir el guion.

| Título | Gancho (idea) | Ojo con los datos |
|---|---|---|
| The Fake Heads That Fooled Alcatraz (1962) | Three prisoners left fake heads in bed, with real human hair. | El FBI dice yeso; otros, jabón y papel. Nunca aparecieron: no afirmar que vivieron ni que murieron. |
| The Island That Only Moved at Night (1942) | This island only moved at night. It was a warship. | Abraham Crijnssen; la fecha de llegada a Australia varía. |
| The Lie That Sold You Carrots (1940s) | Carrots don't help you see in the dark. That was a cover story. | No está probado que los alemanes se lo creyeran. |
| Why France Built a Second Paris (1918) | France built a second Paris so bombers would hit the wrong one. | No se terminó ni se llegó a probar. |
| The Robber Who Trusted Lemon Juice (1995) | He robbed two banks without a mask because he was wearing lemon juice. | Sin dar el nombre. Dio pie al estudio de Dunning y Kruger (1999). |
| The Plane Hidden in a Prison Attic (1944) | They built a plane inside a prison. | Colditz; el original nunca voló, la réplica sí. |
| The Day Sweden Switched Sides (1967) | One Sunday, a whole country changed sides of the road. | Los accidentes bajaron solo un tiempo. |
| The Bomb Steered by Pigeons (1943) | America paid $25,000 for a bomb steered by pigeons. | Nunca se usó en combate. |
| The Corpse That Fooled Hitler (1943) | This officer fooled Hitler. He was already dead. | Es la nº 25 de la tabla de arriba. |
| The Gym Horse That Hid a Tunnel (1943) | Every day they jumped over the same wooden horse. A man was digging inside. | Stalag Luft III. |

Cuando queden menos de 5 pendientes, se añaden historias nuevas con las mismas reglas.

## Temas que no se usan (ya los hizo el canal de referencia; lista del 13-12-2026)
The Spike Effect · The Strangest Tree of World War I · Why Astronauts Can't Flush in Space · The Prisoner Who
Tunneled Into a Bank · Why Samurai Feared The Flying Thunder · The Instinct That Makes You Crash · How Mine Salting
Worked · How One Cart Stopped an Entire Army · Why Drivers Started Filming The Road · This Shape Saved Roller
Coasters · The Pink Prison Cell Experiment · Why Perfect Railroads Don't Work · Why Sailors Carried Storm Oil · How a
Mirror Rigged a Horse Race · The Town Built Around a Button · Why the Second Draw Always Wins · Every Memory Has a
Price · He Could Spot Winning Tickets Just by Looking · What the Grave Bell Really Meant · Why Cashiers Keep Winning
The Lottery · The Job Nobody Wants in Japan · The Burglar Who Only Moved Furniture · The Ancient Jar That Warned an
Empire · Levels of Pirate Cannonballs · This Knight Found the Ultimate Loophole · An Unstoppable Spear vs an
Unbreakable Shield · How Painkillers Actually Work · The Window That Breaks Japan's Gambling Law · The Science Behind
Slot Machines · The Scientist's Insane Time Test · Why Humans Can't Pick Random Numbers · Your Brain's Secret Idea
Zone · This Tree Hates You · Would You Upload Your Brain? · What If Humans Invented Teleportation? · The Royal Beds

## Búsqueda del 22-12-2026 por la noche: historias de su molde, miradas en YouTube

Molde de las suyas que más ven (37, 35, 19, 18, 16 y 15 millones): un objeto o un sistema con un truco escondido,
alguien que quiere ganar, robar o escapar, y la explicación al final. Se han mirado unas 45 ideas (varias búsquedas
cada una). Ninguna de estas cinco está en su canal.

| Nº | Historia | Qué hay en YouTube (Shorts) | Datos |
|---|---|---|---|
| 36 (hecha: vídeo 14) | **Sumo: las matemáticas los pillaron revisando 32.000 combates** | Nadie en dibujos. 4 Shorts con gráficos o fotos, el mayor con 2.600 visitas | Confirmado |
| 33 (hecha: vídeo 16) | **La silla trampa del rey** | Nadie. Las bromas con sillas llegan a 187 y 76 millones | Confirmado (ver «Nº 33») |
| 37 (hecha: vídeo 20) | **Palomas que ganaron una carrera en tren bala** | 5 pequeños de las dos últimas semanas (máximo 1.300), uno en este estilo (del 21-12) | Confirmado |
| 38 (hecha: vídeo 15) | **El árbol de Navidad de la selva (Colombia, 2010)** | 4 o 5 pequeños (máximo 1.900) | Confirmado; pega con Navidad |
| 39 (hecha: vídeo 21) | **Pájaros en rulos dentro del pantalón (JFK)** | Ningún Short en dibujos; solo noticias | Confirmado, también la regla del concurso (28-12) |

**Nº 36, sumo.** Cada torneo son 15 combates y hacen falta 8 victorias para no bajar de categoría. El último día, el
que va 7-7 contra uno que va 8-6 debería ganar el 48,7 % de las veces y gana cerca del 80 % (más de 32.000 combates
estudiados). La siguiente vez que se ven, gana solo el 40 %: devuelve el favor. Con la prensa encima, vuelve al 50 %.
En 2011 la policía encontró mensajes en los móviles («Please hit hard at the faceoff, and then go with the flow»), se
suspendió el torneo de marzo de Osaka y se declaró culpables a 23.
Fuentes: Duggan y Levitt, American Economic Review 2002 (NBER w7798); Freakonomics, capítulo 1; Japan Times, 4-2-2011 y
17-2-2011; Wikipedia «Match-fixing in professional sumo».

**Nº 37, palomas.** Carrera de Shangqiu (Henan) a Shanghái, unos 750 km, primavera de 2017. Gong y Zhang criaron las
palomas con dos casas, una en cada ciudad: al soltarlas volaban a la de al lado de la salida, las metían en cartones de
leche y las llevaban en tren bala. Ganaron los cuatro primeros puestos; las pillaron por ir demasiado rápido. Condena
de tres años en suspenso y multas de 30.000 y 20.000 yuanes. (Mataron a las palomas: no contarlo ni decir lo contrario.)
Fuentes: South China Morning Post, CGTN, Inquirer/AFP, Shanghai Daily (Shine).
Repasado el 27-12-2026: los dos palomares, los cartones de leche, los cuatro primeros puestos, más de un millón de yuanes (unos 150.000 $) que no
se atrevieron a recoger, la queja de los rivales por ir demasiado rápido y la condena por fraude (tres años en suspenso) salen en SCMP, Inquirer/AFP,
Shine y CGTN. La distancia varía (405 millas en WORLD, 750 km en otras): decir «over four hundred miles». El tren iba a 300 km/h (186 mph).
**Borrador del guion** (~165 palabras, ~50 s; en segunda persona, como la del billete):
«This pigeon is doing a hundred and eighty miles an hour! / And no, it isn't even flapping! / Say you want to win a pigeon race in Shanghai. Prize
money: about a hundred fifty thousand dollars! / The rules are easy: they let the birds go over four hundred miles away… and the first ones home
win. / But what if your pigeons… had two homes? / One in Shanghai… and a secret one, right next to the starting line! / Race day. The cages open!
Every pigeon heads for Shanghai… except yours. They pop next door for a snack! / You stuff them into milk cartons… and jump on the bullet train! /
While the others fight the wind… yours get a window seat. / In Shanghai, you open the cartons. First! Second! Third! And fourth! / There was just
one problem: no pigeon flies that fast. / The other owners did the math… and you never dared to pick up the money. / The judge called it fraud! /
So remember: if you're going to cheat with a train… at least pick one that's late!»
Lugares: palomar de la azotea de Shanghái, salida en el campo con jaulas, palomar secreto, vagón del tren bala, línea de meta, juzgado.

**Nº 38, árbol de la selva.** Diciembre de 2010: el ejército y un publicista pusieron 2.000 luces LED con sensores de
movimiento en árboles de unos 25 m (la CBS habla de nueve) junto a los caminos de la guerrilla. El cartel: «If Christmas
can come to the jungle, you can come home». Durante la campaña dejaron las armas 331 personas, un 30 % más que el año
anterior. Fuentes: Wikipedia «Operation Christmas», CBS 60 Minutes, RNZ (19-12-2010), charla TED de J. M. Sokoloff.
Más datos (23-12-2026): dos helicópteros Black Hawk llevaron a los soldados a la Serranía de la Macarena; con 200 ingenieros y
soldados tardaron más de cuatro días en adornar un árbol de 23 m (web del ejército, vía Colombia Reports). 331 personas ≈ 5 % de la
guerrilla de entonces (TED). **Ojo:** la cifra la da la campaña y un estudio de 19.504 desmovilizados (2002–2017) no encontró efecto:
decir «that Christmas, 331 rebels came home», nunca «gracias a». 2011, «Rivers of Light»: casi 7.000 bolas luminosas con cartas y
regalos de las familias flotando por los ríos. Navidad de 2013, «You are my son»: carteles por la selva con fotos de cuando eran
niños («Before you were a guerrilla, you were my son»); 218 madres volvieron a ver a sus hijos (CBS). Remate: contra una madre no
hay ejército que valga. Fuentes: Coffee or Die, Colombia Reports, CBS 60 Minutes, D&AD 2014, The World (16-12-2013).
El lema de 2013, confirmado en cuatro medios: «Antes de ser guerrillero, eres mi hijo» (El Espectador, Las2orillas, PRI/The World 16-12-2013 y
Fedepalma); lanzada el 13-12-2013 en San Vicente del Caguán con fotos de cuando eran pequeños. No decir que en Navidad se entregan más
(no hay dato). **Borrador del guion** (166 palabras, 962 caracteres: no pasar de 1.000, que la voz
cuesta el doble; ~46 s; falta el sí a la voz):
«This Christmas tree is a military trap! / But there's no bomb inside. Just lights! / Colombia. For over forty years,
rebels hide deep in the jungle, and the army can't get them out. / So the government calls… an advertising guy! / His
plan? Don't shoot them. Make them homesick! / So two Black Hawks fly elite soldiers into rebel territory… to decorate
a tree! / Seventy-five feet tall, two thousand lights, and a motion sensor. / Imagine: you're a rebel, sneaking
through the dark jungle, and… Merry Christmas! / The sign says: If Christmas can come to the jungle, you can come
home. / And that Christmas, three hundred thirty-one rebels do! / Next, they fill the rivers with glowing balls, with
family letters inside. / But the best weapon is still missing: moms! / They hang baby photos all over the jungle.
Nobody knows who those kids are… except the rebel looking at himself! / And it says: Before being a guerrilla, you're
my child. / You can hide from an army… but not from your mom!»

**Nº 39, pájaros.** 26-4-2021: un hombre aterriza en el JFK con 35 pinzones en rulos del pelo, cosidos a la chaqueta y al
pantalón. Son para concursos de canto en Brooklyn y Queens; un campeón vale 10.000 dólares. Fuentes: NBC, CBS, Irish Times.
Regla (28-12-2026): gana el primer pájaro que pía 50 veces; dos jueces cuentan, dura unos minutos y se apuesta (AFP en geo.tv
76561 e iol.co.za 2014-12-07; roadsandkingdoms.com «The siren song of the mighty towa-towa»; «Tiny Birds, Big Drama» en
guyanachronicle.com ?p=153270). Es un parque de Richmond Hill, los domingos por la mañana. Dijeron que le daban 3.000 dólares por el
viaje (500 antes y 2.500 después: CBS, cbp.gov); salió con una fianza de 25.000. Ojo: hay otro caso de 2019 con 34 (Irish Times), y
en marzo de 2021 otro con 29. No nombrar al hombre. Los pájaros se quedan en cuarentena: contarlo con cariño («jubilados»), sin afirmar más.
Cómo acaba (28-12-2026): el jefe que pagó ese viaje («finch-smuggling kingpin») fue detenido en enero de 2022 y condenado en febrero de
2023 a un año y un día (NBC rcna70017, foxnews.com «nyc bird smuggling kingpin gets year prison», irishexaminer.com arid-41068229,
theday.com ?p=381527). Y no era la primera vez: 70 pinzones en rulos en diciembre de 2018 (fortune.com 2018/12/13) y 34 en junio de 2019
(CBS, abc7), siempre en el JFK. De los 70 de 2018 se sabe que pasaron a los veterinarios de Agricultura; de los 35, no se dice.

**Ya muy hechas estos días (descartadas):** trulli de Alberobello, bocadillo de la ley Raines, gato que vendía ginebra,
barómetro de sanguijuelas, guisantes en el tambor de Viena, multa por calcular el semáforo, comisaría falsa de la India,
edificios movidos de Rumanía, barco de turba de Breda, soldados de paja de Zhang Xun, pistas en llamas (FIDO), espejos de
sonido, Strowger, relojes de Basilea, sello del canal de Panamá, roca espía de Moscú, embajada con micros, túnel de
Berlín, hombre que se envió por correo, imán de las vacas (12 M), buitres y fugas de gas, pistola de cementerio (11 M),
vuelos de Hoover, McDonald's 1984, parada de autobús falsa, línea de agua holandesa, barra de bomberos, claque, cerdo a
rayas, gemelos del maratón, puerta de Baarle, espada con botón (20 M), autogol de Barbados, portero en la niebla, potro de
madera, botón brújula, mimos de Bogotá (34 M), cartas con mapa, carteras perdidas, equipaje de Houston, multa de la
guardería, chalés suizos con cañones. **Casi sin hacer, para más adelante:** discos con mapas para presos (ningún Short).
