# Clips Studio 🎬

Aplicación web para crear **YouTube Shorts de historias**: personajes stickman 2D sobre escenarios 3D con iluminación cinematográfica, cámara en movimiento, narrador con voz masculina en español de España, música, efectos de sonido y subtítulos grandes animados. Exporta un **MP4 vertical 1080×1920** listo para subir.

Funciona **en el navegador del móvil Android** (y en ordenador), es **100 % gratuita** y no usa servidores propios ni APIs de pago: el vídeo se crea en tu dispositivo. De forma opcional puedes conectar **Gemini** (la IA de Google) con una **clave gratuita** para que invente la historia de cualquier idea.

> Proyecto independiente, inspirado en el formato de los Shorts de historias animadas (estructura, ritmo y sensación cinematográfica). No usa vídeos, personajes ni recursos de ningún canal y no tiene relación con Ricks Clips.

---

## Qué puedes hacer

| Paso | Qué hace la app |
| --- | --- |
| **Crear con IA** | Pantalla tipo chat: escribes **cualquier idea** («un dinosaurio que quiere ser cantante», «un gato astronauta que viaja a Marte») y pulsas **Crear vídeo**. Se ve el progreso paso a paso (historia → personajes → escenas, escenarios 3D y cámara → música, efectos y subtítulos → voz del narrador → vista previa). Después puedes **regenerar** una escena (otro plano, movimiento y versión del escenario), **reescribirla con IA** (con su voz nueva), cambiar personajes o voz y **descargar**. La historia la escribe **Gemini** si conectas tu clave gratuita, o el **motor local** sin internet. |
| **1. Historia** | Escribes o pegas la historia y eliges la duración (15–180 s). También puedes escribir **solo una idea** («un soldado», «crea un vídeo de una pirata que encuentra un tesoro»): la app escribe una historia completa con ese personaje (gancho, diálogo, giro y pregunta final) sin internet. Hay **historias de ejemplo** de curiosidades contadas en formato Short. La app la divide en escenas: detecta personajes y nombres, lugares, hora del día, clima, emociones, acciones, giros de guion y saltos temporales. |
| **2. Escenas** | Cada escena se puede editar: texto, subtítulo, escenario 3D (21 escenarios, entre ellos feria con noria y montaña rusa y taller/fábrica, + imagen propia), día/atardecer/noche, lluvia, nieve, niebla o tormenta, personajes (expresión, gesto, posición, entrada, desplazamiento), plano y movimiento de cámara, transición, efectos visuales, efectos de sonido y título en pantalla. |
| **3. Personajes** | Antes de crear las escenas se analiza **toda la historia** y se hace una **ficha** de cada personaje (género, edad, profesión, época, rasgos que dice el texto, y si es una persona o un **animal**: gato, perro, conejo, oso, ratón, zorro/lobo, león/tigre, cerdo, mono, dinosaurio/reptil o pájaro, que también pueden tener profesión, como «un gato astronauta»). Su aspecto sale de la ficha y es el mismo en todas las escenas: si la historia dice soldado, sale un soldado; si dice anciano, un anciano. Estilo **cartoon** por defecto (cabeza grande, cuerpo redondeado con la ropa dibujada y brazos y piernas finos) o clásico de palitos. Editor de stickmen: ropa (uniforme militar, armadura, túnica…), pelo, sombreros, gafas, barba, corbata, capa… con 19 expresiones y 27 acciones animadas. |
| **Cámara** | Cada escena tiene un plano, un movimiento principal y una **línea de tiempo de cámara**: cada zoom tiene inicio, duración, intensidad, punto de enfoque y aceleración suave. Los movimientos salen de palabras concretas del texto (sorpresa → acercamiento rápido; algo importante → zoom in suave; cambio de lugar → zoom out para mostrar el entorno) y empiezan cuando el narrador las dice. Nada es aleatorio. Además hay **cambios de plano** secos cada ~1,7 s (plano general ↔ primer plano, plano y contraplano), siempre entre dos palabras, como en los Shorts. El encuadre se abre lo necesario para no cortar a nadie. |
| **4. Voz** | Narrador con voz neuronal en español (Piper) **dentro del móvil**, con entonación expresiva por frase (exclamaciones, preguntas, pausas). También puedes grabar tu voz con el micrófono o subir un audio. |
| **5. Ajustes** | Música generada automáticamente (9 estilos o “automática” según el ambiente de cada escena), volumen y ducking, efectos automáticos, estilo de subtítulos (por defecto blancos con borde negro, de 1–2 palabras), corrección de color (por defecto «brillante»: colores vivos y limpios), botón de estilo «dibujos animados» de un toque, grano, viñeta, bandas de cine, marca de agua. |
| **6. Exportar** | Antes de crear el vídeo, una **revisión automática** comprueba escenas vacías, errores de imagen, personajes (duplicados, borrados, deformados, fuera de plano o cortados) y movimientos de cámara bruscos, y arregla lo que puede. Después crea un MP4 H.264 + AAC 1080×1920 (o 4K 2160×3840 si el móvil puede codificarlo, o 720×1280), a 24/30/60 fps (30 por defecto), que se comparte directamente con YouTube desde Android. |

Además: deshacer/rehacer, autoguardado, varios proyectos, copia de seguridad en un archivo `.json` y la app se puede **instalar** en la pantalla de inicio y usar sin conexión.

---

## Usarla en Android

1. Abre la dirección de la app en **Chrome** (ver “Publicar” más abajo).
2. Menú ⋮ → **Añadir a pantalla de inicio / Instalar app** (opcional, pero recomendable: pantalla completa y uso sin conexión).
3. Pulsa **Ver un ejemplo** para probarla, o **Nuevo vídeo** para empezar el tuyo.
4. La primera vez que generes voces se descargará el modelo de voz (~63 MB, una sola vez; mejor con Wi-Fi).
5. En **Exportar** pulsa **Crear vídeo** y, al terminar, **Compartir → YouTube**.

Requisitos: Chrome actualizado en Android 8 o posterior. Con Chrome actual el MP4 se codifica con WebCodecs; en navegadores sin WebCodecs se graba en tiempo real.

---

## Limitaciones y alternativas gratuitas

Todo lo pedido funciona sin pagar. Algunas partes no se pueden hacer gratis “igual que una IA de pago”, así que se resolvieron con alternativas gratuitas:

| Función | Limitación | Alternativa gratuita implementada |
| --- | --- | --- |
| **Voz de narrador** | Las voces de IA de calidad (ElevenLabs, etc.) son de pago. La voz del sistema del navegador (`speechSynthesis`) **no se puede grabar** en el vídeo. | Voces neuronales **Piper** (código abierto) ejecutadas en el móvil con WebAssembly. Descarga única de 28–77 MB desde Hugging Face, guardada en el dispositivo. Voz recomendada: *Dave* (hombre, España). Se puede importar cualquier otra voz Piper (`.onnx` + `.onnx.json`) o grabar tu propia voz. |
| **Fondos 3D “realistas”** | Generar escenarios fotorrealistas con IA requiere servicios de pago o GPUs potentes. | 21 escenarios 3D **procedurales** (Three.js) con iluminación física, sombras, niebla, cielo, bloom y profundidad de campo, más variaciones aleatorias. Opción **“Imagen propia”**: usa como fondo una foto o una imagen creada con un generador gratuito (Bing Image Creator, Leonardo, Ideogram…). |
| **IA que escribe la historia** | Ninguna IA de texto se puede usar desde la app sin clave. La **API de Gemini** tiene un **plan gratuito** (sin tarjeta, con una cuenta de Google): límites de peticiones por minuto y por día que Google puede cambiar, y en ese plan Google puede usar lo enviado para mejorar sus productos. | **Crear con IA → Conectar la IA gratuita**: la clave se crea en `aistudio.google.com/apikey` y se guarda **solo en tu navegador** (nunca en el código ni en GitHub). La app elige sola un modelo «flash» disponible para tu clave y avisa en español si la clave no vale, si se acaba el límite o si no hay conexión. Sin clave: motor propio en español que funciona sin conexión (historias de varios tipos y de «querer ser…»), y en **Historia → Usar una IA gratuita** se puede copiar un prompt a ChatGPT, Gemini, Copilot… e importar el JSON. |
| **Imágenes y vídeo con IA** | Las APIs que generan imágenes (incluida la de Gemini) y vídeo (Veo, Sora, Runway…) **no tienen plan gratuito**: se paga por imagen o por segundo. | No se simulan. Los personajes se dibujan y los escenarios 3D se renderizan **en el móvil** (Three.js, con luces, sombras y oclusión reales). Para un fondo pintado, crea la imagen gratis en una app de consumo (Gemini, Bing Image Creator, Leonardo…) y úsala con el escenario **«Imagen propia»**. |
| **Música** | La música con licencia cuesta dinero o tiene derechos. | Música **compuesta y sintetizada en el móvil** (sin derechos de autor): 9 estilos que cambian según el ambiente de cada escena. También puedes usar un archivo tuyo (p. ej. de la Biblioteca de audio de YouTube). |
| **Velocidad de exportación** | Renderizar 3D en un móvil es más lento que en un PC. | Exportación por WebCodecs fotograma a fotograma (el resultado no pierde fotogramas aunque el móvil vaya lento), con tiempo restante estimado. Si tarda demasiado, usa la calidad “Rápida” o la resolución 720×1280. |
| **Almacenamiento** | Todo se guarda en el navegador (IndexedDB). Si borras los datos del sitio se pierden los proyectos. | La app pide almacenamiento persistente y permite descargar una **copia de seguridad** de cada proyecto e importarla en otro dispositivo. |

**Licencias de las voces:** cada voz Piper tiene su propia licencia en su ficha de Hugging Face (`MODEL_CARD`). Revísala si vas a monetizar vídeos con esa voz.

---

## Publicar la app (GitHub Pages, gratis)

El repositorio incluye el flujo `.github/workflows/deploy.yml`, que compila la app en cada `push` y, cuando el código llega a la rama `main`, publica la carpeta `dist/` en la rama `gh-pages`.

1. Une los cambios con `main` (pull request → *Merge*).
2. Normalmente GitHub activa Pages al crearse la rama `gh-pages` en un repositorio público. Si no se activa: **Settings → Pages → Build and deployment → Source: Deploy from a branch → `gh-pages` / `(root)` → Save**.
3. La app quedará en `https://<tu-usuario>.github.io/<nombre-del-repositorio>/`.

> Dirección actual de la app: **https://iayouclaude-art.github.io/clips-studio/**

La app usa rutas relativas, así que también funciona en cualquier hosting estático (Netlify, Cloudflare Pages, Vercel…) subiendo la carpeta `dist/`.

---

## Desarrollo

```bash
npm install
```

```bash
npm run dev
```

```bash
npm run build
```

- `npm run dev` abre un servidor de desarrollo (accesible también desde el móvil en la misma red).
- `npm run build` comprueba los tipos y genera `dist/`, incluido el service worker para uso sin conexión.

### Estructura

```
src/
  ai/            Conexión con la API de Gemini (clave del usuario, elección de modelo, errores)
  engine/        Motor de render: stickmen 2D (poses, expresiones), escenarios 3D (Three.js),
                 cámara, subtítulos, efectos visuales y transiciones
  audio/         Voz Piper (worker WASM), narración expresiva, micrófono, música procedural,
                 efectos de sonido sintetizados y mezclador
  story/         Historia → escenas (léxico en español), análisis de personajes y fichas
                 (characters.ts), plan de cámara según el texto (cameraPlan.ts), idea corta →
                 historia completa (ideaToStory.ts) e importación desde una IA gratuita
  export/        Revisión automática antes de exportar (check.ts) y exportación MP4
                 (WebCodecs + Mediabunny, con MediaRecorder como alternativa)
  store/         Estado, autoguardado en IndexedDB, deshacer/rehacer
  ui/            Interfaz en español, pensada primero para el móvil
sw/              Plantilla del service worker
```

Tecnologías: React 19, TypeScript, Vite, Three.js, ONNX Runtime Web, Piper (espeak-ng WASM), Mediabunny, Zustand.
