// Capítulos de YouTube sacados de la línea de tiempo real (web/<proyecto>-linea.json).
// Uso: PROYECTO=perdido node estados/capitulos.js   (por defecto PROYECTO=estados)
// En guion.json, "capitulos": [[momento, título], …] con momento = 0, "<acción>" o "ronda:<territorio>".
const path = require('path');
const PROY = process.env.PROYECTO || 'estados';
const L = require(path.join(__dirname, '..', 'web', `${PROY}-linea.json`));
const G = require(path.join(__dirname, '..', PROY, 'guion.json'));

const ronda = (q) => L.rondas.find((r) => r.n === q || r.e === q).t;
const accion = (a) => L.acc.find((x) => x.a === a).t;
const momento = (m) => (typeof m === 'number' ? m : /^s\d+$/.test(m) ? L.segs.find((s) => s.id === m).t0 : m.startsWith('ronda:') ? ronda(m.slice(6)) : accion(m));
const LISTA = G.capitulos && (Array.isArray(G.capitulos) ? G.capitulos : Object.entries(G.capitulos));   // también {sNN: título}
const CAP = LISTA ? LISTA.map(([m, titulo], i) => [i ? momento(m) : 0, titulo]) : [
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
