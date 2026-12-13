// Historias de ejemplo listas para usar: curiosidades e historias reales contadas en formato Short
// (gancho, problema, giro y pregunta final). Textos originales escritos para esta app.
import { SAMPLE_STORY } from './defaults';

export interface StoryTemplate {
  id: string;
  title: string;
  text: string;
}

export const STORY_TEMPLATES: StoryTemplate[] = [
  {
    id: 'ascensor',
    title: '🛗 El freno que salvó los ascensores',
    text: `Este hombre se jugó la vida delante de cientos de personas para salvar los ascensores.

Hace más de ciento cincuenta años, casi nadie quería subir en un ascensor. Si la cuerda se rompía, caías al vacío.

Elisha era un mecánico de Nueva York y tenía una idea: un freno que se clavaba en los raíles si la cuerda fallaba.

Pero nadie le creía. Un periodista le dijo: "¡Eso no va a funcionar nunca!".

Así que en 1854 montó una plataforma en una gran exposición, se subió encima y pidió que cortaran la cuerda delante de todo el público.

La gente gritó. La plataforma cayó unos centímetros… y de repente se detuvo en seco.

Elisha se quitó el sombrero y dijo: "¡Todo a salvo, señores!".

Gracias a ese freno se pudieron construir los rascacielos. ¿Tú te habrías subido?`,
  },
  {
    id: 'noria',
    title: '🎡 La rueda que quería superar a la Torre Eiffel',
    text: `Este ingeniero construyó una rueda gigante para superar a la Torre Eiffel… y todos pensaban que se iba a caer.

En 1889, París asombró al mundo con la Torre Eiffel. Cuatro años después, Chicago quería algo todavía más impresionante para su gran feria.

George, un joven ingeniero de puentes, dibujó una rueda enorme de acero que giraba con gente dentro.

Los organizadores se rieron de él: "¡Eso se va a derrumbar con el primer golpe de viento!".

George convenció a unos inversores y levantó la rueda en pocos meses.

Llegó el día de la prueba. Todos contuvieron la respiración… y la rueda giró perfecta.

Más de un millón de personas se montaron en ella. Hoy todas las norias descienden de aquella rueda. ¿Te subirías a la primera?`,
  },
  {
    id: 'aviones',
    title: '✈️ Por qué las ventanas de los aviones son redondas',
    text: `¿Sabías que las ventanas de los aviones antes eran casi cuadradas? Y eso acabó en desastre.

En los años cincuenta salió el primer avión de pasajeros a reacción. Volaba más alto y más rápido que ningún otro, y todo el mundo quería subirse.

Pero en 1954, dos de esos aviones se rompieron en pleno vuelo y nadie entendía por qué.

En un enorme hangar, los ingenieros metieron un avión entero en un tanque de agua y lo llenaron y vaciaron miles de veces, como si despegara y aterrizara.

Un ingeniero se quedó helado al ver las pruebas: "¡El metal se está agrietando en las esquinas!".

En cada esquina de las ventanas se concentraba toda la presión. Vuelo a vuelo, el metal se iba rompiendo.

La solución fue muy sencilla: quitar las esquinas.

Desde entonces, todas las ventanas de los aviones tienen las esquinas redondeadas. ¿Te habías fijado alguna vez?`,
  },
  {
    id: 'fregona',
    title: '🧹 El invento español que salvó nuestras rodillas',
    text: `Manuel, un ingeniero español, consiguió que millones de personas dejaran de fregar el suelo de rodillas.

En los años cincuenta, en España se fregaba de rodillas, con un trapo y un cubo. Acababas con la espalda destrozada.

Manuel era ingeniero de aviones y en Estados Unidos había visto limpiar los suelos de los hangares con unas mopas enormes.

Volvió con una idea en la cabeza. Su vecina se rió: "¿Un ingeniero inventando escobas?".

Pero Manuel no se rindió. Probó palos, cubos y escurridores en su taller, hasta que en 1956 lo consiguió: un cubo con escurridor y un palo con tiras de algodón.

Al principio las tiendas no lo querían. Así que fue él mismo, casa por casa, enseñando cómo funcionaba.

Hoy hay una fregona en casi todos los hogares de España. ¿Sabías que era un invento español?`,
  },
  {
    id: 'caramelo',
    title: '🍭 El caramelo con palo',
    text: `Enric, un joven de Barcelona, se fijó en algo que les pasaba a todos los niños… y se hizo millonario.

En los años cincuenta trabajaba en una fábrica de dulces. Vendían cientos de caramelos distintos, pero el negocio iba fatal.

Un día vio a un niño sacarse el caramelo de la boca con los dedos pegajosos. Su madre se enfadó muchísimo.

Enric tuvo una idea: "¿Y si le ponemos un palo?".

En la fábrica se rieron de él. Pero en 1958 lo hizo: un caramelo redondo pinchado en un palo.

Lo colocó en las tiendas junto a la caja, a la altura de los niños. Fue un éxito enorme.

Años después, el pintor Salvador Dalí le diseñó el logotipo en menos de una hora. ¿Lo sabías?`,
  },
  { id: 'maleta', title: '💼 La maleta llena de dinero', text: SAMPLE_STORY },
];
