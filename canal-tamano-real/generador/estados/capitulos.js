// Capítulos de YouTube para el vídeo «estados», sacados de la línea de tiempo real (web/estados-linea.json).
// Uso: node estados/capitulos.js
const path = require('path');
const L = require(path.join(__dirname, '..', 'web', 'estados-linea.json'));

const ronda = (n) => L.rondas.find((r) => r.n === n).t;
const accion = (a) => L.acc.find((x) => x.a === a).t;
const CAP = [
  [0, 'Si un estado es más grande que tu país… desaparece'],
  [accion('regla'), 'La regla y la ronda 1: Ciudad de México'],
  [ronda(7), 'Hidalgo y El Salvador, por poquito'],
  [ronda(16), 'La racha: nadie desaparece'],
  [ronda(21), 'Baja California'],
  [ronda(29), 'Durango: llegan los gigantes'],
  [ronda(32), 'Chihuahua contra el Reino Unido'],
  [accion('jefe'), 'Jefe final: México completo'],
  [accion('sobreviven'), 'Los 12 países que sobreviven'],
];

const mmss = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
let prev = -1e9;
for (const [t, titulo] of CAP) {
  if (t - prev < 10) throw new Error(`capítulo demasiado corto antes de «${titulo}»`);
  prev = t;
  console.log(`${mmss(t)} ${titulo}`);
}
