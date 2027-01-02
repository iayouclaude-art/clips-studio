// Vídeos con las tomas escritas a mano en src/videos/<id>/tomas.ts (exporta TOMAS, PERSONAJES, TITULO y TOTAL):
//   npx esbuild herramientas/plan_manual.ts --bundle --platform=node --format=esm --outfile=out/plan_manual.mjs --log-level=warning --external:esbuild --external:three
//   node out/plan_manual.mjs src/videos/<id>
// Junta las tomas con palabras.json, envolvente.json y el texto del guion y escribe proyecto.json. Avisa de los fallos de
// siempre: tomas que no encadenan, cuadros fuera de la toma, personajes que no existen, cámara que tiembla o se para.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import esbuild from 'esbuild';
import type { Personaje, Proyecto, Toma } from '../src/motor/tipos';
import { clavesEfectivas } from '../src/motor/camara';

const dir = resolve(process.argv[2]);
const tmp = resolve('out', `tomas_${Date.now()}.mjs`);
await esbuild.build({ entryPoints: [`${dir}/tomas.ts`], bundle: true, platform: 'node', format: 'esm', outfile: tmp, logLevel: 'warning', loader: { '.json': 'json' } });
const T = (await import(pathToFileURL(tmp).href)) as { TOMAS: Toma[]; PERSONAJES: Personaje[]; TITULO: string; TOTAL: number };
const palabras = JSON.parse(readFileSync(`${dir}/palabras.json`, 'utf8'));
const envolvente = JSON.parse(readFileSync(`${dir}/envolvente.json`, 'utf8'));
const guion = JSON.parse(readFileSync(`${dir}/guion.json`, 'utf8'));
const avisos: string[] = [];
const ids = new Set(T.PERSONAJES.map((p) => p.id));
T.TOMAS.forEach((t, i) => {
  const sig = T.TOMAS[i + 1];
  if (sig && sig.a !== t.b) avisos.push(`${t.id}: acaba en ${t.b} y ${sig.id} empieza en ${sig.a}`);
  if (!sig && t.b !== T.TOTAL) avisos.push(`${t.id}: la última toma acaba en ${t.b}, no en ${T.TOTAL}`);
  for (const a of t.actores) {
    if (!ids.has(a.personaje)) avisos.push(`${t.id}: no existe el personaje ${a.personaje}`);
    if (a.sumo?.con && !ids.has(a.sumo.con)) avisos.push(`${t.id}: no existe el personaje ${a.sumo.con}`);
    for (const c of a.cambios ?? []) if (c.f < t.a || c.f >= t.b) avisos.push(`${t.id}/${a.personaje}: cambio en ${c.f}, fuera de ${t.a}-${t.b}`);
    const rep = t.actores.filter((q) => q.personaje === a.personaje && (q.desde ?? t.a) < (a.hasta ?? t.b) && (a.desde ?? t.a) < (q.hasta ?? t.b)).length;
    if (rep > 1) avisos.push(`${t.id}: ${a.personaje} sale ${rep} veces a la vez (clones)`);
  }
  let ant = -1;
  for (const k of t.camara) {
    if (k.f < t.a || k.f > t.b) avisos.push(`${t.id}: llave de cámara en ${k.f}, fuera de ${t.a}-${t.b}`);
    if (k.f <= ant) avisos.push(`${t.id}: llaves de cámara desordenadas en ${k.f}`);
    ant = k.f;
  }
  if (t.camara[0]?.f !== t.a) avisos.push(`${t.id}: la primera llave de cámara no es el primer cuadro`);
  // un barrido que pide ir más rápido que el límite empieza con un salto: se ve como un tropiezo (o el personaje desaparece)
  for (const k of clavesEfectivas(t)) if ((k as { salto?: boolean }).salto) avisos.push(`${t.id}: el barrido de cámara es demasiado rápido y salta en ${k.f}; alárgalo o parte la toma en dos`);
});
const ficha = `${dir}/proyecto.json`;
const antes = existsSync(ficha) ? JSON.parse(readFileSync(ficha, 'utf8')) : {};
const p = {
  version: 1, id: guion.id ?? dir.split('/').pop(), titulo: T.TITULO, idea: guion.idea ?? T.TITULO, guion: (guion.frases ?? []).map((f: { texto?: string } | string) => (typeof f === 'string' ? f : f.texto)).join(' '),
  fps: 30, total: T.TOTAL, ancho: 1080, alto: 1920, personajes: T.PERSONAJES, tomas: T.TOMAS, palabras, envolvente, creado: antes.creado ?? new Date().toISOString(), modificado: new Date().toISOString(),
} as unknown as Proyecto;
writeFileSync(ficha, JSON.stringify(p));
console.log(`${T.TOMAS.length} tomas, ${T.TOTAL} cuadros (${(T.TOTAL / 30).toFixed(1)} s), ${T.PERSONAJES.length} personajes → ${ficha}`);
console.log(avisos.length ? avisos.map((a) => '  ! ' + a).join('\n') : 'sin avisos');
