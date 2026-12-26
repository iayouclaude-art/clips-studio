// «Nadie atraviesa nada»: revisa todos los cuadros del corto con la geometría real y dice qué pieza 3D (o qué otro
// personaje) corta a cada personaje, en qué cuadros y a qué altura; y quién sale cortado por la orilla del cuadro.
// No dibuja, así que tarda segundos (src/motor/choques.ts).
// De paso guarda en out/caras_<Composición>.json dónde está en pantalla cada cara que se ve, cuadro por cuadro: con eso
// subtitulos.py elige la altura de los subtítulos sin tapar a nadie (antes buscaba «color piel» en el vídeo y las paredes
// crema del metro le engañaban, 22-12-2026).
// uso: node herramientas/choques.mjs <Composición> [cada=1] [proyecto.json a medida]
import { bundle } from '@remotion/bundler';
import { renderStill, selectComposition } from '@remotion/renderer';
import path from 'node:path';
import os from 'node:os';
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
const [id, cada = '1', proyectoJson] = process.argv.slice(2);
const B = '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
const chromiumOptions = { gl: 'swangle' };
const serveUrl = await bundle({ entryPoint: path.resolve('src/index.ts'), publicDir: path.resolve('public') });
const base = await selectComposition({ serveUrl, id, chromiumOptions, browserExecutable: B });
const inputProps = { ...base.props, escala: 0.1, choques: Number(cada), ...(proyectoJson ? { proyecto: JSON.parse(readFileSync(proyectoJson, 'utf8')) } : {}) };
const L = [];
const caras = {};
const onBrowserLog = (l) => {
  if (l.text.startsWith('[choque] cara ')) {
    const [f, ...r] = l.text.slice(14).split(' ');
    caras[f] = r.map((q) => {
      const i = q.lastIndexOf(':');
      return [q.slice(0, i), ...q.slice(i + 1).split(',').map(Number)];
    });
  } else if (l.text.startsWith('[choque]')) L.push(l.text.slice(9));
  else if (l.type === 'error') console.log('[error]', l.text.slice(0, 300));
};
await renderStill({ composition: { ...base, props: inputProps }, serveUrl, frame: 0, output: path.join(os.tmpdir(), 'choques.jpg'), imageFormat: 'jpeg', scale: 0.1, chromiumOptions, inputProps, browserExecutable: B, timeoutInMilliseconds: 280000, onBrowserLog });
if (!L.some((l) => l.startsWith('choque'))) console.log('sin choques: nada atraviesa a nadie');
console.log(L.join('\n'));
mkdirSync('out', { recursive: true });
writeFileSync(`out/caras_${id}.json`, JSON.stringify({ cada: Number(cada), caras }));
console.log(`caras de ${Object.keys(caras).length} cuadros -> out/caras_${id}.json`);
rmSync(serveUrl, { recursive: true, force: true }); // copia de public/: si se queda llena el disco
