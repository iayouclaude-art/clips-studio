// Barra de progreso de la generación de voces (incluida la descarga del modelo la primera vez).
import { useStudio } from '../store/studio';
import { Progress } from './components';
import { fmtBytes } from '../util/format';

const STAGE: Record<string, string> = {
  fonetizador: 'Descargando el motor de pronunciación',
  modelo: 'Descargando la voz (solo la primera vez)',
  preparando: 'Preparando la voz',
};

export function VoiceJobBanner() {
  const job = useStudio((s) => s.voiceJob);
  const cancel = useStudio((s) => s.cancelVoices);
  if (!job) return null;
  const l = job.load;
  const loadFrac = l && l.total ? l.loaded / l.total : null;
  const frac = loadFrac != null ? loadFrac : (job.done + job.frac) / Math.max(1, job.total);
  return (
    <div className="notice row" role="status" aria-live="polite">
      <div className="grow col" style={{ gap: 6 }}>
        <div className="small">
          {l ? (
            <>
              {STAGE[l.stage] ?? 'Cargando'}
              {l.total ? ` · ${fmtBytes(l.loaded)} / ${fmtBytes(l.total)}` : ''}
            </>
          ) : (
            <>
              🎙️ {job.message} <span className="muted">({job.done}/{job.total})</span>
            </>
          )}
        </div>
        <Progress value={frac} />
      </div>
      <button className="btn small" onClick={cancel}>
        Cancelar
      </button>
    </div>
  );
}
