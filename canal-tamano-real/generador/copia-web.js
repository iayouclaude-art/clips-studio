// Copia a web/ las librerías, mapas, fuentes y banderas que usan las páginas (desde node_modules).
// Uso: node copia-web.js [destino]   (por defecto web/)
const fs = require('fs');
const path = require('path');
const NM = path.join(__dirname, 'node_modules');
const DEST = path.resolve(process.argv[2] || path.join(__dirname, 'web'));
const cp = (src, dst) => { fs.mkdirSync(path.dirname(dst), { recursive: true }); fs.copyFileSync(src, dst); };

for (const m of ['d3-array', 'd3-geo', 'd3-color', 'd3-interpolate', 'topojson-client'])
  cp(path.join(NM, m, 'dist', `${m}.min.js`), path.join(DEST, `${m}.min.js`));
for (const r of ['50m', '110m']) cp(path.join(NM, 'world-atlas', `countries-${r}.json`), path.join(DEST, `countries-${r}.json`));
const fuentes = [['montserrat', [800, 900]], ['anton', [400]], ['inter', [500, 700]], ['lilita-one', [400]]];
for (const [f, pesos] of fuentes) for (const p of pesos) for (const sub of ['latin', 'latin-ext']) {
  const n = `${f}-${sub}-${p}-normal.woff2`;
  cp(path.join(NM, '@fontsource', f, 'files', n), path.join(DEST, 'fonts', n));
}
const flags = path.join(NM, 'flag-icons', 'flags', '4x3');
for (const n of fs.readdirSync(flags)) cp(path.join(flags, n), path.join(DEST, 'flags', n));
console.log('copiado en', DEST);
