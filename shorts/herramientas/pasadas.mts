// Muestras de desenfoque de cada cuadro de un vídeo, sin dibujarlo. Dice dónde un personaje cerca del lente corre mucho
// más que lo que mira la cámara (ahí es donde los contornos pueden salir en escalones) y cuántas muestras suman.
//   npx esbuild herramientas/pasadas.mts --bundle --platform=node --format=esm --outfile=out/pasadas.mjs --log-level=warning
//   node out/pasadas.mjs src/videos/<id>/proyecto.json
import { readFileSync } from 'node:fs';
import { muestras } from '../src/motor/estela';
import type { Toma } from '../src/motor/tipos';

const tomas: Toma[] = JSON.parse(readFileSync(process.argv[2], 'utf8')).tomas;
const N: [number, number, number][] = []; // cuadro, solo la cámara, contando a los personajes
for (const t of tomas) for (let f = t.a; f < t.b; f++) N.push([f, muestras({ ...t, actores: [] }, f), muestras(t, f)]);
console.log(`${N.length} cuadros, ${N.reduce((s, n) => s + n[2], 0)} muestras en total; el que más, ${Math.max(...N.map((n) => n[2]))}`);
let tramo: [number, number, number][] = [];
const cierra = () => {
  if (tramo.length) console.log(`${tramo[0][0]}-${tramo[tramo.length - 1][0]}: la cámara pide ${Math.max(...tramo.map((n) => n[1]))}, los personajes ${Math.max(...tramo.map((n) => n[2]))}`);
  tramo = [];
};
for (const n of N) if (n[2] >= n[1] + 2 && n[2] >= 1.3 * n[1]) {
  if (tramo.length && n[0] > tramo[tramo.length - 1][0] + 4) cierra();
  tramo.push(n);
}
cierra();
