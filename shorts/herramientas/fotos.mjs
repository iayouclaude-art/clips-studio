// Fotos sueltas para revisar el look (paso 9 de la skill; basado en plantillas/scripts/fotos.mjs).
// uso: [HILOS=4] node herramientas/fotos.mjs <Composición> <prefijo> <f,f,...> [escala del motor] [proyecto.json a medida]
import { bundle } from '@remotion/bundler';
import { renderStill, selectComposition } from '@remotion/renderer';
import path from 'node:path';
import { lstatSync, readFileSync, rmSync, unlinkSync } from 'node:fs';
const [id, prefix, frames, escala = '0.5', proyectoJson] = process.argv.slice(2);
const B = '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
const chromiumOptions = { gl: 'swangle' };
const serveUrl = await bundle({ entryPoint: path.resolve('src/index.ts'), publicDir: path.resolve('public'), symlinkPublicDir: true }); // enlace en vez de copiar 300 MB
// interruptores para mirar por dentro (REMOTION_TINTA=3 enseña la máscara de la tinta: ver src/motor/skill/ink.ts)
const envVariables = Object.fromEntries(Object.entries(process.env).filter(([k]) => k.startsWith('REMOTION_')));
const base = await selectComposition({ serveUrl, id, chromiumOptions, browserExecutable: B, envVariables });
const inputProps = { ...base.props, escala: Number(escala), ...(proyectoJson ? { proyecto: JSON.parse(readFileSync(proyectoJson, 'utf8')) } : {}) };
const composition = { ...base, props: inputProps };
const onBrowserLog = (l) => { if (l.type === 'error' || l.type === 'warning') console.log('[' + l.type + ']', l.text.slice(0, 300)); };
// varias a la vez (HILOS=4), cada una con su Chrome y todas con el mismo paquete: lanzar tres fotos.mjs a la vez hacía
// chocar los empaquetados (22-12-2026)
const cola = frames.split(',').map(Number);
const una = async () => {
  while (cola.length) {
    const f = cola.shift();
    const t0 = Date.now();
    await renderStill({ composition, serveUrl, frame: f, output: `${prefix}${f}.jpg`, imageFormat: 'jpeg', jpegQuality: 88, scale: Number(escala), chromiumOptions, inputProps, envVariables, browserExecutable: B, timeoutInMilliseconds: 240000, onBrowserLog });
    console.log('foto', f, ((Date.now() - t0) / 1000).toFixed(1) + 's');
  }
};
await Promise.all(Array.from({ length: Math.min(Number(process.env.HILOS ?? 4), cola.length) }, una));
// el paquete se borra al acabar; primero se quita el enlace a public/, para no tocar los archivos de verdad
const enlace = path.join(serveUrl, 'public');
if (lstatSync(enlace).isSymbolicLink()) unlinkSync(enlace);
rmSync(serveUrl, { recursive: true, force: true });
