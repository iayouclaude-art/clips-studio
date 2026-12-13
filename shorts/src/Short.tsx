// Un short: cada cuadro lo dibuja el motor (la cadena de la skill: tinta → desenfoque → bloom → tono NEUTRAL →
// color, personajes de toon.ts con su sombreado). El audio se junta después con ffmpeg (Remotion deja la pista muda).
import { useLayoutEffect, useRef } from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { Motor } from './motor/motor';
import type { Proyecto } from './motor/tipos';

let motor: Motor | null = null;
let cargado: Proyecto | null = null;

export const Short: React.FC<{ proyecto: Proyecto; escala?: number }> = ({ proyecto, escala = 1 }) => {
  const f = useCurrentFrame();
  const ref = useRef<HTMLCanvasElement>(null);
  const W = Math.round(1080 * escala);
  const H = Math.round(1920 * escala);
  useLayoutEffect(() => {
    if (!motor) motor = new Motor({ ancho: W, alto: H, msaa: 4 });
    if (cargado !== proyecto) {
      motor.cargar(proyecto);
      cargado = proyecto;
    }
    motor.dibujar(f);
    const g = ref.current!.getContext('2d')!;
    g.drawImage(motor.canvas, 0, 0, ref.current!.width, ref.current!.height);
  }, [f, proyecto, W, H]);
  return (
    <AbsoluteFill style={{ backgroundColor: '#000' }}>
      <canvas ref={ref} width={W} height={H} style={{ width: '100%', height: '100%' }} />
    </AbsoluteFill>
  );
};
