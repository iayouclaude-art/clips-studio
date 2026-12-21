// Renderiza el vídeo completo (sin audio) en paralelo y guarda los eventos de sonido.
// Uso: node render.js [--workers 3] [--fps 30] [--desde 0] [--hasta TOTAL] [--salida salida/video_mudo.mp4]
const path = require('path');
const fs = require('fs');
const { spawn, execFileSync } = require('child_process');
const { chromium } = require('playwright');
const { servir } = require('./servidor');

const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const WORKERS = +arg('workers', 3), FPS = +arg('fps', 30);
const OUT = path.resolve(arg('salida', path.join(__dirname, 'salida', 'video_mudo.mp4')));
const TMP = path.join(path.dirname(OUT), 'trozos');

async function abre(url) {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  page.on('pageerror', (e) => console.log('[error]', e.message));
  page.on('console', (m) => { if (/ERROR/.test(m.text())) console.log('[pág]', m.text()); });
  await page.goto(`${url}/${process.env.PAGINA || 'video.html'}`);
  await page.waitForFunction('window.LISTO === true', null, { timeout: 120000 });
  return { browser, page };
}

async function trozo(url, k, f0, f1) {
  const { browser, page } = await abre(url);
  const file = path.join(TMP, `t${String(k).padStart(2, '0')}.mp4`);
  const ff = spawn('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', String(FPS), '-i', '-',
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-pix_fmt', 'yuv420p', '-r', String(FPS), file], { stdio: ['pipe', 'inherit', 'inherit'] });
  const t0 = Date.now();
  for (let f = f0; f < f1; f++) {
    const b64 = await page.evaluate((t) => { DIBUJA(t); return document.getElementById('c').toDataURL('image/jpeg', 0.94); }, f / FPS);
    const buf = Buffer.from(b64.slice(b64.indexOf(',') + 1), 'base64');
    if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once('drain', r));
    if ((f - f0) % 300 === 0) console.log(`  trozo ${k}: ${f - f0}/${f1 - f0} (${((Date.now() - t0) / Math.max(1, f - f0)).toFixed(0)} ms/fot)`);
  }
  ff.stdin.end();
  await new Promise((r) => ff.on('close', r));
  await browser.close();
  return file;
}

(async () => {
  fs.mkdirSync(TMP, { recursive: true });
  const { srv, url } = await servir(path.join(__dirname, 'web'));
  // Total y eventos
  const { browser, page } = await abre(url);
  const info = await page.evaluate(() => ({ total: window.TOTAL, eventos: window.EVENTOS }));
  await browser.close();
  const EVF = path.resolve(arg('eventos', path.join(__dirname, 'audio', 'eventos.json')));
  fs.mkdirSync(path.dirname(EVF), { recursive: true });
  fs.writeFileSync(EVF, JSON.stringify(info.eventos, null, 1));
  const desde = +arg('desde', 0), hasta = +arg('hasta', info.total);
  const F0 = Math.round(desde * FPS), F1 = Math.round(hasta * FPS);
  console.log(`Render ${desde}–${hasta} s: ${F1 - F0} fotogramas, ${WORKERS} procesos`);
  const n = F1 - F0, paso = Math.ceil(n / WORKERS);
  const t0 = Date.now();
  const files = await Promise.all(Array.from({ length: WORKERS }, (_, k) => trozo(url, k, F0 + k * paso, Math.min(F1, F0 + (k + 1) * paso))));
  srv.close();
  const lista = path.join(TMP, 'lista.txt');
  fs.writeFileSync(lista, files.map((f) => `file '${f}'`).join('\n'));
  execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', lista, '-c', 'copy', OUT]);
  console.log(`Listo: ${OUT} en ${((Date.now() - t0) / 60000).toFixed(1)} min`);
})();
