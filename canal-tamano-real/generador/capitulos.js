// Escribe la descripción del vídeo con capítulos (a partir de web/linea.json) en entregables/descripcion-video.txt
const fs = require('fs');
const path = require('path');
const L = require('./web/linea.json');
const seg = Object.fromEntries(L.segs.map((s) => [s.id, s]));
const mmss = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;

// Capítulos agrupados (YouTube exige >= 10 s por capítulo). El #1 no se revela para no destripar el final.
const grupos = [
  ['intro1', 'El mapa que te mintió'],
  ['groenlandia', 'Groenlandia vs. África'],
  ['mercator', 'Por qué el mapa miente'],
  ['gancho', 'El reto: 21 países encima de Europa'],
  ['pr', '#21 a #17: los pequeños'],
  ['pa', '#16 a #12: Centroamérica y Cuba'],
  ['uy', '#11 a #9: empiezan los grandes'],
  ['es', '#8 España (al revés)'],
  ['cl', '#7 Chile hasta el Ártico'],
  ['ve', '#6 a #4'],
  ['pe', '#3 y #2'],
  ['ar', 'El número 1'],
  ['outro', 'Final'],
];
const caps = [];
for (const [id, titulo] of grupos) {
  const t = id === 'intro1' ? 0 : seg[id].t0;
  if (caps.length && t - caps[caps.length - 1].t < 10) continue;
  caps.push({ t, titulo });
}

const texto = `¿Y si pusiéramos tu país encima de Europa… a su tamaño real? 🌍
El mapa que te enseñaron en la escuela (la proyección de Mercator) agranda todo lo que está cerca de los polos y encoge lo que está cerca del ecuador. Por eso Europa parece enorme y Latinoamérica parece pequeña.

Hoy movemos los 20 países que tienen el español como idioma oficial, más Puerto Rico, encima de Europa, del más pequeño al más grande. Spoiler: el número uno es más grande que nueve países europeos juntos.

👇 Dime en los comentarios de qué país eres y cuál te sorprendió más.

CAPÍTULOS
${caps.map((c) => `${mmss(c.t)} ${c.titulo}`).join('\n')}

CÓMO LO HICIMOS
Cada país se gira sobre la esfera terrestre hasta su nueva posición, conservando su forma y su superficie real, y después se dibuja en el mismo mapa (Mercator). Así lo que ves al lado de cada país europeo es una comparación justa.

FUENTES
• Contornos: Natural Earth, escala 1:50 millones (dominio público).
• Superficies: datos oficiales de cada país (CIA World Factbook y oficinas nacionales de estadística).
• Ecuador se compara con el Reino Unido sin las islas Galápagos; Francia, sin sus territorios de ultramar.

Mapa Justo: aquí cada país mide lo que mide.

#mapas #geografía #tamañoreal
`;
const out = path.join(__dirname, '..', 'entregables', 'descripcion-video.txt');
fs.writeFileSync(out, texto);
console.log(`${out}\n${caps.map((c) => `${mmss(c.t)} ${c.titulo}`).join('\n')}`);
