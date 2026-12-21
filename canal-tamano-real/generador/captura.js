// Captura una página de web/ como PNG.  Uso: node captura.js pagina.html?params ancho alto salida.png
const path = require('path');
const { chromium } = require('playwright');
const { servir } = require('./servidor');

(async () => {
  const [pagina, ancho, alto, salida] = process.argv.slice(2);
  const { srv, url } = await servir(path.join(__dirname, 'web'));
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: +ancho, height: +alto }, deviceScaleFactor: 1 });
  page.on('console', (m) => console.log('[pág]', m.text()));
  page.on('pageerror', (e) => console.log('[error]', e.message));
  await page.goto(`${url}/${pagina}`);
  await page.waitForFunction('window.LISTO === true', null, { timeout: 60000 });
  await page.screenshot({ path: salida, type: salida.endsWith('.jpg') ? 'jpeg' : 'png', quality: salida.endsWith('.jpg') ? 92 : undefined });
  await browser.close();
  srv.close();
  console.log('guardado', salida);
})();
