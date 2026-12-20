// Renderiza fotogramas sueltos para revisar.  Uso: node fotogramas.js salida_dir t1 t2 ...  (o "seg:id" para el centro de un segmento)
const path = require('path');
const fs = require('fs');
const { chromium } = require('playwright');
const { servir } = require('./servidor');
(async () => {
  const [dir, ...ts] = process.argv.slice(2);
  fs.mkdirSync(dir, { recursive: true });
  const { srv, url } = await servir(path.join(__dirname, 'web'));
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  page.on('console', (m) => console.log('[pág]', m.text()));
  page.on('pageerror', (e) => console.log('[error]', e.message));
  await page.goto(`${url}/${process.env.PAGINA || 'video.html'}`);
  await page.waitForFunction('window.LISTO === true', null, { timeout: 120000 });
  for (const t of ts) {
    const t0 = Date.now();
    const b64 = await page.evaluate((t) => { DIBUJA(+t); return document.getElementById('c').toDataURL('image/jpeg', 0.9); }, t);
    const f = path.join(dir, `t${String((+t).toFixed(2)).padStart(7, '0')}.jpg`);
    fs.writeFileSync(f, Buffer.from(b64.split(',')[1], 'base64'));
    console.log(f, Date.now() - t0, 'ms');
  }
  await browser.close(); srv.close();
})();
