// Composiciones: un short por carpeta de src/videos/<nombre>/ (proyecto.json lo genera herramientas/plan.ts).
import { Composition } from 'remotion';
import { Short } from './Short';
import type { Proyecto } from './motor/tipos';
import lustig from './videos/lustig/proyecto.json';
import lustigES from './videos/lustig_es/proyecto.json';
import baile from './videos/baile/proyecto.json';
import cerdo from './videos/cerdo/proyecto.json';
import norton from './videos/norton/proyecto.json';
import turco from './videos/turco/proyecto.json';
import monedas from './videos/monedas/proyecto.json';
import agloe from './videos/agloe/proyecto.json';
import monalisa from './videos/monalisa/proyecto.json';
import trenes from './videos/trenes/proyecto.json';
import ghost from './videos/ghost/proyecto.json';
import onoda from './videos/onoda/proyecto.json';
import carro from './videos/carro/proyecto.json';
import mozart from './videos/mozart/proyecto.json';
import sumo from './videos/sumo/proyecto.json';
import arbol from './videos/arbol/proyecto.json';
import silla from './videos/silla/proyecto.json';
import roca from './videos/roca/proyecto.json';
import columpio from './videos/columpio/proyecto.json';
import billete from './videos/billete/proyecto.json';
import palomas from './videos/palomas/proyecto.json';
import rulos from './videos/rulos/proyecto.json';

const P = lustig as unknown as Proyecto;
const PES = lustigES as unknown as Proyecto;
const PB = baile as unknown as Proyecto;
const PC = cerdo as unknown as Proyecto;
const PN = norton as unknown as Proyecto;
const PT = turco as unknown as Proyecto;
const PM = monedas as unknown as Proyecto;
const PA = agloe as unknown as Proyecto;
const PML = monalisa as unknown as Proyecto;
const PTR = trenes as unknown as Proyecto;
const PGH = ghost as unknown as Proyecto;
const PON = onoda as unknown as Proyecto;
const PCA = carro as unknown as Proyecto;
const PMZ = mozart as unknown as Proyecto;
const PSU = sumo as unknown as Proyecto;
const PAR = arbol as unknown as Proyecto;
const PSI = silla as unknown as Proyecto;
const PRO = roca as unknown as Proyecto;
const PCO = columpio as unknown as Proyecto;
const PBI = billete as unknown as Proyecto;
const PPA = palomas as unknown as Proyecto;
const PRU = rulos as unknown as Proyecto;

export const Root = () => (
  <>
    <Composition id="Lustig" component={Short} durationInFrames={P.total} fps={P.fps} width={1080} height={1920} defaultProps={{ proyecto: P, escala: 1 }} />
    <Composition id="Baile" component={Short} durationInFrames={PB.total} fps={PB.fps} width={1080} height={1920} defaultProps={{ proyecto: PB, escala: 1 }} />
    <Composition id="Cerdo" component={Short} durationInFrames={PC.total} fps={PC.fps} width={1080} height={1920} defaultProps={{ proyecto: PC, escala: 1 }} />
    <Composition id="Norton" component={Short} durationInFrames={PN.total} fps={PN.fps} width={1080} height={1920} defaultProps={{ proyecto: PN, escala: 1 }} />
    <Composition id="Turco" component={Short} durationInFrames={PT.total} fps={PT.fps} width={1080} height={1920} defaultProps={{ proyecto: PT, escala: 1 }} />
    <Composition id="Monedas" component={Short} durationInFrames={PM.total} fps={PM.fps} width={1080} height={1920} defaultProps={{ proyecto: PM, escala: 1 }} />
    <Composition id="Agloe" component={Short} durationInFrames={PA.total} fps={PA.fps} width={1080} height={1920} defaultProps={{ proyecto: PA, escala: 1 }} />
    <Composition id="MonaLisa" component={Short} durationInFrames={PML.total} fps={PML.fps} width={1080} height={1920} defaultProps={{ proyecto: PML, escala: 1 }} />
    <Composition id="Trenes" component={Short} durationInFrames={PTR.total} fps={PTR.fps} width={1080} height={1920} defaultProps={{ proyecto: PTR, escala: 1 }} />

    <Composition id="Ghost" component={Short} durationInFrames={PGH.total} fps={PGH.fps} width={1080} height={1920} defaultProps={{ proyecto: PGH, escala: 1 }} />
    <Composition id="Onoda" component={Short} durationInFrames={PON.total} fps={PON.fps} width={1080} height={1920} defaultProps={{ proyecto: PON, escala: 1 }} />
    <Composition id="Carro" component={Short} durationInFrames={PCA.total} fps={PCA.fps} width={1080} height={1920} defaultProps={{ proyecto: PCA, escala: 1 }} />
    <Composition id="Mozart" component={Short} durationInFrames={PMZ.total} fps={PMZ.fps} width={1080} height={1920} defaultProps={{ proyecto: PMZ, escala: 1 }} />
    <Composition id="Sumo" component={Short} durationInFrames={PSU.total} fps={PSU.fps} width={1080} height={1920} defaultProps={{ proyecto: PSU, escala: 1 }} />
    <Composition id="Arbol" component={Short} durationInFrames={PAR.total} fps={PAR.fps} width={1080} height={1920} defaultProps={{ proyecto: PAR, escala: 1 }} />
    <Composition id="Silla" component={Short} durationInFrames={PSI.total} fps={PSI.fps} width={1080} height={1920} defaultProps={{ proyecto: PSI, escala: 1 }} />
    <Composition id="Roca" component={Short} durationInFrames={PRO.total} fps={PRO.fps} width={1080} height={1920} defaultProps={{ proyecto: PRO, escala: 1 }} />
    <Composition id="Columpio" component={Short} durationInFrames={PCO.total} fps={PCO.fps} width={1080} height={1920} defaultProps={{ proyecto: PCO, escala: 1 }} />
    <Composition id="Billete" component={Short} durationInFrames={PBI.total} fps={PBI.fps} width={1080} height={1920} defaultProps={{ proyecto: PBI, escala: 1 }} />
    <Composition id="Palomas" component={Short} durationInFrames={PPA.total} fps={PPA.fps} width={1080} height={1920} defaultProps={{ proyecto: PPA, escala: 1 }} />
    <Composition id="Rulos" component={Short} durationInFrames={PRU.total} fps={PRU.fps} width={1080} height={1920} defaultProps={{ proyecto: PRU, escala: 1 }} />
    <Composition id="LustigES" component={Short} durationInFrames={PES.total} fps={PES.fps} width={1080} height={1920} defaultProps={{ proyecto: PES, escala: 1 }} />
  </>
);
