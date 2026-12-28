// Servidor estático mínimo para la carpeta web/ (las páginas cargan datos con fetch).
const http = require('http');
const fs = require('fs');
const path = require('path');

const TIPOS = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.png': 'image/png', '.jpg': 'image/jpeg' };

function servir(raiz) {
  return new Promise((resolve) => {
    const srv = http.createServer((req, res) => {
      const ruta = path.join(raiz, decodeURIComponent(req.url.split('?')[0]));
      if (!ruta.startsWith(raiz)) { res.writeHead(403); return res.end(); }
      fs.readFile(ruta, (err, buf) => {
        if (err) { res.writeHead(404); return res.end('no'); }
        res.writeHead(200, { 'Content-Type': TIPOS[path.extname(ruta)] || 'application/octet-stream' });
        res.end(buf);
      });
    });
    srv.listen(0, '127.0.0.1', () => resolve({ srv, url: `http://127.0.0.1:${srv.address().port}` }));
  });
}

module.exports = { servir };
