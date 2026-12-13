// Plan de tomas (paso 4 de la skill): guion.json + palabras.json (voz real) → proyecto.json para el motor.
// Uso: node herramientas/plan.mjs src/videos/<nombre> [semilla]
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { planificar } from '../src/plan/planificar';
import type { GuionEstructurado } from '../src/plan/estructura';
import type { ActorToma, ClaveCam, Toma } from '../src/motor/tipos';

const dir = process.argv[2];
const semilla = Number(process.argv[3] ?? 7);
const g = JSON.parse(readFileSync(join(dir, 'guion.json'), 'utf8')) as GuionEstructurado;
const pal = JSON.parse(readFileSync(join(dir, 'palabras.json'), 'utf8')) as { w: string; a: number; b: number }[];
const env = JSON.parse(readFileSync(join(dir, 'envolvente.json'), 'utf8')) as number[];
const p = planificar(g, { semilla, palabras: pal.map(({ w, a, b }) => ({ w, a, b })), id: 'lustig', idea: g.titulo });
p.envolvente = env.slice(0, p.total);
// retoques.json (opcional): cámaras puestas a mano por toma, como las llaves de story.ts de la skill.
// { "t1": { "camara": [{ "u": 0, "pos": [..], "look": [..], "fov": 44 }, ...], "dof": {...}, "actores": { "lustig": { ... } } } }
// u = 0..1 dentro de la toma (se convierte a cuadro).
const rp = join(dir, 'retoques.json');
if (existsSync(rp)) {
  const R = JSON.parse(readFileSync(rp, 'utf8')) as Record<string, { variante?: number; zooms?: Toma['zooms']; camara?: (ClaveCam & { u: number })[]; dof?: Toma['dof']; actores?: Record<string, Partial<ActorToma>> }>;
  for (const t of p.tomas) {
    const r = R[t.id];
    if (!r) continue;
    if (r.camara) t.camara = r.camara.map(({ u, ...k }) => ({ ...k, f: Math.round(t.a + u * (t.b - t.a)) }));
    if (r.dof) t.dof = r.dof;
    if (r.variante) t.variante = r.variante;
    if (r.zooms) t.zooms = r.zooms;
    if (r.actores) for (const a of t.actores) if (r.actores[a.personaje]) Object.assign(a, r.actores[a.personaje]);
  }
}
writeFileSync(join(dir, 'proyecto.json'), JSON.stringify(p));
let mov = 0;
for (let f = 0; f < p.total; f++) {
  const t = p.tomas.find((x) => f >= x.a && f < x.b)!;
  const k = t.camara;
  if (k.length > 1 && f < k[k.length - 1].f) mov++;
}
console.log(`total ${p.total} cuadros (${(p.total / p.fps).toFixed(1)} s), ${p.tomas.length} tomas`);
for (const t of p.tomas) console.log(`${t.id} ${t.a}-${t.b} ${t.lugar}/${t.hora} ${t.entrada ?? 'fundido'} ${t.actores.map((a) => a.personaje + ':' + a.accion).join(',')} ${t.cifra ? 'cifra@' + t.cifra.f : ''}`);
