import { createRoot } from 'react-dom/client';
import '@fontsource/inter/latin-400.css';
import '@fontsource/inter/latin-600.css';
import '@fontsource/inter/latin-700.css';
import '@fontsource/inter/latin-800.css';
import '@fontsource/montserrat/latin-800.css';
import '@fontsource/montserrat/latin-900.css';
import '@fontsource/anton/latin-400.css';
import '@fontsource/bangers/latin-400.css';
import './styles.css';
import { App } from './App';

createRoot(document.getElementById('root')!).render(<App />);

// Service worker: permite instalar la app y usarla sin conexión (solo en producción)
if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch((e) => console.warn('Service worker no registrado', e));
  });
}
