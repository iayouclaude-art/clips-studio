// codos.mjs <src/videos/id>: brazos de los luchadores (motor/skill/sumo.ts) que cambian de forma de un cuadro a otro.
// Un codo que se mueve mucho más que su mano es un salto: se ve como un parpadeo (23-12-2026, copiando los deberes).
import { build } from 'esbuild';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import path from 'node:path';
const raiz = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const P = JSON.parse(readFileSync(path.join(process.argv[2], 'proyecto.json'), 'utf8'));
const tope = Number(process.argv[3] ?? 16);
mkdirSync(path.join(raiz, 'out'), { recursive: true });
const sal = path.join(raiz, 'out', 'codos_motor.mjs');
await build({
  stdin: { contents: "export { dibujarSumo, caraEn } from './src/motor/sumo'; export { Pen } from './src/motor/skill/toon';", resolveDir: raiz, loader: 'ts' },
  bundle: true, platform: 'node', format: 'esm', outfile: sal, logLevel: 'error',
  plugins: [{ name: 'chivato', setup(b) { b.onLoad({ filter: /skill\/sumo\.ts$/ }, ({ path: f }) => {
    const t = readFileSync(f, 'utf8');
    const a = "const forma = brazoGordo(p, q.S, E, q.H, ANCHOS";
    if (t.split(a).length !== 2) throw new Error('ha cambiado pinta() en skill/sumo.ts');
    return { contents: t.replace(a, "(globalThis as any).__brazos?.push([q.s, ...q.S, ...E, ...q.H]);\n    " + a), loader: 'ts' };
  }); } }],
});
const nada = new Proxy(function () {}, { get: (_t, k) => (k === Symbol.toPrimitive ? () => 0 : nada), apply: () => nada, set: () => true });
globalThis.document = { createElement: () => ({ getContext: () => nada, width: 1, height: 1 }) };
const { dibujarSumo, caraEn, Pen } = await import(pathToFileURL(sal).href);
const fichas = new Map(P.personajes.map((c) => [c.id, c]));
const malos = [];
const crudo = {};
for (const t of P.tomas) for (const a of t.actores ?? t.actuan ?? []) {
  const c = fichas.get(a.personaje);
  if (!c?.sumo) continue;
  const otro = a.sumo?.con ? fichas.get(a.sumo.con) : null;
  let antes = null;
  for (let f = t.a; f < t.b; f++) {
    const c1 = caraEn(a.expr, a.mira, a.cambios, f);
    globalThis.__brazos = [];
    const d = dibujarSumo({ s: a.sumo ?? {}, S: c.sumo, S2: otro?.sumo ?? null, f, fps: P.fps, semilla: a.semilla ?? c.sumo.cabeza ?? 1, semilla2: 5, light: 0,
      a: { expr: c1.expr, mira: c1.mira, blink: 0, talk: 0 }, b: { expr: 'neutral', mira: 0, blink: 0, talk: 0 } });
    d.draw(new Pen(nada));
    const ahora = new Map(globalThis.__brazos.map((b) => [b[0], b]));
    for (const [s, b] of ahora) {
      (crudo[`${t.id} ${a.personaje} ${s}`] ??= []).push([f, ...b.slice(1).map((v) => Math.round(v))]);
      const v = antes?.get(s);
      if (!v) continue;
      const mano = Math.hypot(b[5] - v[5], b[6] - v[6]);
      const codo = Math.hypot(b[3] - v[3], b[4] - v[4]);
      const hombro = Math.hypot(b[1] - v[1], b[2] - v[2]);
      if (codo - mano > tope || hombro > tope) malos.push({ t: t.id, p: a.personaje, s, f, mano, codo, hombro });
    }
    antes = ahora;
  }
}
writeFileSync(path.join(raiz, 'out', 'codos.json'), JSON.stringify(crudo));
for (const m of malos) console.log(`${m.t.padEnd(5)} ${m.p.padEnd(9)} ${m.s < 0 ? 'izq' : 'der'}  cuadro ${m.f}  mano ${m.mano.toFixed(0)}  codo ${m.codo.toFixed(0)}  hombro ${m.hombro.toFixed(0)}`);
console.log(`${malos.length} saltos de más de ${tope} unidades`);
