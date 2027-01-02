// velocidad.ts <proyecto.json> [S01,S02…]: velocidad de la cámara, cuadro a cuadro (px por cuadro; tope 110).
// npx esbuild herramientas/revision/velocidad.ts --bundle --platform=node --format=cjs --outfile=out/velocidad.cjs && node out/velocidad.cjs src/videos/<id>/proyecto.json S07a
import { readFileSync } from 'node:fs';
import { velPantalla, clavesEfectivas, camAt } from '../../src/motor/camara';
const [proy, id] = process.argv.slice(2);
const p = JSON.parse(readFileSync(proy, 'utf8'));
for (const t of p.tomas.filter((q: any) => !id || id.split(',').includes(q.id))) {
  const K = (clavesEfectivas as any)(t);
  console.log(t.id, t.a, t.b, K.map((k: any) => `${k.f}${k.salto ? '!' : ''}`).join(' '));
  const L: string[] = [];
  let a: any = (camAt as any)(t, t.a);
  for (let f = t.a + 1; f < t.b; f++) { const b = (camAt as any)(t, f); L.push(velPantalla(a, b).toFixed(0)); a = b; }
  console.log('  ', L.join(' '));
}
