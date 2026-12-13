# Motor de la skill «shorts-animados-3d»

Este es el motor de animación de Clips Studio en el estilo **caricatura animada** de la skill
`shorts-animados-3d`. La skill original completa está en `.claude/skills/shorts-animados-3d/` y no se modifica.

Se activa en **Ajustes → Aspecto cinematográfico → Motor de animación → Caricatura 3D (skill)**. Los proyectos
nuevos lo usan por defecto. Los proyectos creados antes siguen con el motor clásico hasta que se cambie el ajuste.

## Qué viene de la skill (`skill/`)

Copias de `plantillas/alejandro/`:

| archivo        | qué hace                                                                 | estado                   |
| -------------- | ------------------------------------------------------------------------ | ------------------------ |
| `toon.ts`      | dibujo de personajes (`Pen`, cabeza de frijol, contorno ciruela, caras)  | ampliado: marcas `[clips-studio]` |
| `troop.ts`     | tarjetas de personaje, lienzos compartidos, sombra de contacto           | idéntico                 |
| `cardshade.ts` | los personajes reciben la luz de la escena y proyectan sombra            | idéntico                 |
| `shade.ts`     | sombreado de dos tonos del mundo                                         | idéntico                 |
| `lights.ts`    | luz de día y de atardecer, cielo y niebla                                | idéntico                 |
| `ink.ts`       | tinta negra del mundo (5,1 px de cerca → 3,3 px de lejos a 1080x1920)    | idéntico                 |
| `lensblur.ts`  | desenfoque de lente por tipo de plano                                    | idéntico                 |
| `grade.ts`     | etalonaje final                                                          | idéntico                 |
| `paint.ts`     | texturas pintadas (nubes)                                                | idéntico                 |

### Ampliaciones de `toon.ts`

Cada cambio lleva un comentario `[clips-studio]` para poder compararlo con el original:

- 14 expresiones nuevas, construidas con las piezas de ojos, cejas y bocas de la skill: triste, llorando, enfadado,
  furioso, asustado, pensativo, confundido, malvado, enamorado, cansado, aburrido, avergonzado, orgulloso y decidido.
- Una boca que habla (`talk`) y se abre con el volumen de la voz.
- Brazos en cualquier pose (`arms`), para las acciones de la app: saludar, señalar, celebrar, pensar…
- Peinados (largo, coleta, rizado, de punta, cresta, moño), gafas, gafas de sol y gorros genéricos (casco, vaquero,
  mago, chef, fiesta, pirata, boina, birrete, policía, bombero, gorro de lana).
- Animales con la misma tinta y las mismas caras: gato, perro, conejo, oso, ratón, zorro, león, cerdo, mono,
  dinosaurio y pájaro.

## Qué conecta la skill con la app

- `reparto.ts`: convierte cada ficha de personaje de la app en un vestuario de la skill. Así cada personaje se ve
  igual en todas las escenas. También traduce expresiones y poses.
- `mundo.ts`: convierte los 21 escenarios 3D de la app al aspecto de la skill:
  - materiales de dos tonos con la sombra real del sol;
  - cielo pintado y nubes planas en exteriores de día y de atardecer;
  - niebla del color del horizonte;
  - presets de luz nuevos para noche, interiores, tormenta y espacio.
- `post.ts`: la cadena de posproceso de la skill (tinta → desenfoque → bloom → tono NEUTRAL → color, MSAA 4)
  sobre el motor WebGL de la app.
- `motor.ts`: dibuja cada fotograma. Usa la cámara de la app, que está sincronizada con la voz, y le suma las
  reglas de la skill:
  - la cámara nunca se queda quieta;
  - el sol queda fijo en cada toma y relativo a la cámara;
  - el desenfoque depende del tipo de plano;
  - los personajes son tarjetas iluminadas con sombra de contacto;
  - los globos de emoción se dibujan con el mismo trazo.

El compositor (`src/engine/renderer.ts`) pasa cada escena a `MotorSkill` cuando `look.engine === 'skill'`. Lo demás
sigue igual que en el motor clásico: transiciones, rótulos, subtítulos, efectos, voz, música y exportación a MP4.
