// Composiciones: un short por carpeta de src/videos/<nombre>/ (proyecto.json lo genera herramientas/plan.ts).
import { Composition } from 'remotion';
import { Short } from './Short';
import type { Proyecto } from './motor/tipos';
import lustig from './videos/lustig/proyecto.json';

const P = lustig as unknown as Proyecto;

export const Root = () => (
  <>
    <Composition id="Lustig" component={Short} durationInFrames={P.total} fps={P.fps} width={1080} height={1920} defaultProps={{ proyecto: P, escala: 1 }} />
  </>
);
