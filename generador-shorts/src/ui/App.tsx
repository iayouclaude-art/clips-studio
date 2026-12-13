// Aplicación: crea historias animadas con el motor de la skill «shorts-animados-3d».
// Fase A: vista previa del motor con un proyecto de demostración y la lista de tomas.
import { useCallback, useMemo, useState } from 'react';
import { proyectoDemo } from '../demo';
import { LUGARES } from '../motor/mundos/lugares';
import type { Proyecto } from '../motor/tipos';
import { Reproductor } from './Reproductor';

const nombreLugar = (id: string) => LUGARES.find((l) => l.id === id)?.nombre ?? id;
const HORA: Record<string, string> = { dia: 'día', atardecer: 'atardecer', noche: 'noche' };
const CLIMA: Record<string, string> = { despejado: '', lluvia: '· lluvia', nieve: '· nieve', niebla: '· niebla' };

export function App() {
  const proyecto: Proyecto = useMemo(() => proyectoDemo(), []);
  const [f, setF] = useState(0);
  const alCambiar = useCallback((n: number) => setF(n), []);
  const actual = proyecto.tomas.findIndex((t) => f >= t.a && f < t.b);

  return (
    <div className="app">
      <header className="cabecera">
        <h1>Generador de Shorts</h1>
        <span className="sub">Caricatura animada · personajes 2D en mundos 3D</span>
      </header>
      <main className="cuerpo">
        <section className="col-video">
          <Reproductor proyecto={proyecto} alCambiarCuadro={alCambiar} />
        </section>
        <section className="col-panel">
          <h2>{proyecto.titulo}</h2>
          <p className="nota">
            {proyecto.personajes.length} personajes · {proyecto.tomas.length} tomas · {(proyecto.total / proyecto.fps).toFixed(1)} s
          </p>
          <ol className="tomas">
            {proyecto.tomas.map((t, i) => (
              <li key={t.id} className={i === actual ? 'activa' : ''}>
                <strong>{i + 1}.</strong> {nombreLugar(t.lugar)} · {HORA[t.hora]} {CLIMA[t.clima]}
                <span className="nota"> ({((t.b - t.a) / proyecto.fps).toFixed(1)} s)</span>
                <div className="nota">{t.actores.map((a) => `${proyecto.personajes.find((p) => p.id === a.personaje)?.nombre}: ${a.accion}`).join(' · ')}</div>
              </li>
            ))}
          </ol>
        </section>
      </main>
    </div>
  );
}
