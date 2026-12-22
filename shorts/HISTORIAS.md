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

Rechazadas por el usuario (no se hacen): The Great Emu War (Australia, 1932); Why Casino Dice Are See-Through (19-12-2026,
pidió otro tema «más interesante»).

## Pendientes (en orden)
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
| 32 | **Why This McDonald's Sprays Robbers** (Sídney, 2012) — la primera de la cola (buscada el 22-12-2026) | Rob this McDonald's and you walk out clean… until the police turn off the lights. (Datos y fuentes en «Nº 32», más abajo) | hamburguesería, calle, comisaría a oscuras |
| 21 | ~~Why Coins Have Ridges~~ (hecho, nº 6) | — | — |
| 22 | ~~The Fake Town That Became Real~~ (hecho, nº 7) | — | — |
| 31 | ~~The Theft That Made the Mona Lisa Famous~~ (hecho, nº 8) | — | — |
| 23 | ~~Why Casino Dice Are See-Through~~ (rechazada por el usuario el 19-12-2026) | Casino dice are see-through for one reason: cheaters. (Datos buscados el 19-12-2026: dados transparentes para ver pesos escondidos y puntos taladrados y rellenos de un compuesto que pesa lo mismo que lo quitado — 58 Pa. Code § 603a.12 (law.cornell.edu) y casino.org/vitalvegas «11 casino dice security measures»; tolerancia ~0,0005 in; juegos con número de serie; se cancelan con un agujero; el seis, con más agujeros, pesa menos y sale algo más — aip.org Inside Science; dado romano con mercurio en Habay-la-Vieille, Bélgica — brusselstimes.com, archaeology.org) | casino nuevo (mesa de dados, noche con luces) |
| ~~24~~ | ~~How Fake Tanks Fooled an Army (Ghost Army, 1944)~~ | ~~An army of balloons held back real tanks.~~ | hecha (nº 10) |
| 25 | The Corpse That Fooled Hitler (Operation Mincemeat, 1943) | A dead man with a fake letter changed the invasion of Europe. | playa, sala |
| 26 | ~~The Weird Habit That Keeps Japan's Trains Safe (shisa kanko)~~ (hecho, nº 9) | Japanese train drivers point at nothing… and it cuts mistakes by 85 %. | estacion |
| 27 | Why Stop Signs Have 8 Sides | The more sides a sign has, the more dangerous the road. | ciudad |
| 28 | The Bear Who Carried Artillery Shells (Wojtek, 1944) | A bear joined the army… and got promoted. | montana, campo |
| ~~29~~ | ~~The Soldier Who Fought for 29 Years After the War (Hiroo Onoda)~~ (hecha, nº 11) | He kept fighting World War II until 1974. | bosque |
| 30 | Why Surgeons Wear Green | Surgeons stopped wearing white because of a trick your eyes play. | casa |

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
  con pis de zorro (cinco de dibujos este mes), la lotería de Sodeto (43), los gansos de la cárcel de Brasil y del whisky (54),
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
