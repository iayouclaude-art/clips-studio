// Página de prueba del motor (solo desarrollo): window.__prueba.dibujar(f) devuelve el cuadro como PNG.
import { Motor } from './motor/motor';
import { proyectoDemo } from './demo';

const q = new URLSearchParams(location.search);
const W = Number(q.get('w') ?? 540);
const H = Number(q.get('h') ?? 960);
const motor = new Motor({ ancho: W, alto: H, msaa: Number(q.get('msaa') ?? 4) });
const p = proyectoDemo();
motor.cargar(p);
document.body.appendChild(motor.canvas);
(window as unknown as Record<string, unknown>).__prueba = {
  total: p.total,
  tomas: p.tomas.map((t) => [t.a, t.b, t.lugar]),
  dibujar(f: number) {
    const t0 = performance.now();
    motor.dibujar(f);
    const ms = performance.now() - t0;
    return { png: motor.canvas.toDataURL('image/png'), ms };
  },
};
(window as unknown as Record<string, unknown>).__listo = true;
