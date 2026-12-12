import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';

/**
 * Sirve (en desarrollo) y copia (en producción) los binarios WASM necesarios para la voz
 * neuronal Piper: el fonetizador espeak-ng y el motor ONNX Runtime. Así la app no depende
 * de ningún CDN externo para estos ficheros.
 */
const VENDOR_FILES: Record<string, string> = {
  'vendor/piper/piper_phonemize.js': 'node_modules/@diffusionstudio/piper-wasm/build/piper_phonemize.js',
  'vendor/piper/piper_phonemize.wasm': 'node_modules/@diffusionstudio/piper-wasm/build/piper_phonemize.wasm',
  'vendor/piper/piper_phonemize.data': 'node_modules/@diffusionstudio/piper-wasm/build/piper_phonemize.data',
  'vendor/ort/ort-wasm-simd-threaded.wasm': 'node_modules/onnxruntime-web/dist/ort-wasm-simd-threaded.wasm',
  'vendor/ort/ort-wasm-simd-threaded.mjs': 'node_modules/onnxruntime-web/dist/ort-wasm-simd-threaded.mjs',
};

function vendorFiles(): Plugin {
  const mime = (f: string) =>
    f.endsWith('.wasm') ? 'application/wasm' : f.endsWith('.js') || f.endsWith('.mjs') ? 'text/javascript' : 'application/octet-stream';
  return {
    name: 'rcs-vendor-files',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const url = (req.url || '').split('?')[0];
        const i = url.indexOf('/vendor/');
        const rel = i >= 0 ? url.slice(i + 1) : '';
        const src = VENDOR_FILES[rel];
        if (!src) return next();
        res.setHeader('Content-Type', mime(rel));
        fs.createReadStream(path.resolve(src)).pipe(res);
      });
    },
    generateBundle() {
      for (const [fileName, src] of Object.entries(VENDOR_FILES)) {
        this.emitFile({ type: 'asset', fileName, source: fs.readFileSync(path.resolve(src)) });
      }
    },
  };
}

/** Genera sw.js con la lista de archivos de la app para que funcione sin conexión. */
function serviceWorker(): Plugin {
  return {
    name: 'rcs-service-worker',
    apply: 'build',
    enforce: 'post',
    generateBundle(_opts, bundle) {
      // ONNX Runtime referencia su .wasm desde el código, pero la app lo carga siempre desde
      // /vendor/ort/ (wasmPaths): se elimina la copia duplicada de 15 MB.
      for (const k of Object.keys(bundle)) if (/^assets\/ort-wasm.*\.wasm$/.test(k)) delete bundle[k];
      const files = Object.keys(bundle).filter((f) => !f.startsWith('vendor/') && !f.endsWith('.map') && !/\.woff$/.test(f) && f !== 'sw.js');
      const pub = ['manifest.webmanifest', 'icons/icon.svg', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png'];
      const precache = ['./', ...files.map((f) => './' + f), ...pub.map((f) => './' + f)];
      const version = createHash('sha1').update(files.sort().join('|')).digest('hex').slice(0, 10);
      const tpl = fs.readFileSync(path.resolve('sw/sw.template.js'), 'utf8');
      this.emitFile({
        type: 'asset',
        fileName: 'sw.js',
        source: tpl.replace('__VERSION__', version).replace('__PRECACHE__', JSON.stringify(precache, null, 2)),
      });
    },
  };
}

export default defineConfig({
  // Rutas relativas: funciona en GitHub Pages (subcarpeta) y en cualquier hosting estático.
  base: './',
  plugins: [react(), vendorFiles(), serviceWorker()],
  build: {
    target: 'es2022',
    chunkSizeWarningLimit: 2500,
  },
  worker: { format: 'es' },
  optimizeDeps: { exclude: ['onnxruntime-web'] },
  server: { host: true },
});
