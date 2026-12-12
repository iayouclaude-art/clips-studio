import { useEffect, useMemo, useRef, useState } from 'react';
import { useStudio } from '../../store/studio';
import { buildTimeline } from '../../engine/timeline';
import { scenesNeedingVoice } from '../../audio/voice';
import { exportVideo, shareOrDownload, webCodecsAvailable, type ExportProgress, type ExportResult } from '../../export/exporter';
import { projectBackup } from '../../export/backup';
import { previewEngine } from '../previewEngine';
import { Field, Icon, Progress, Section, Seg, Toggle } from '../components';
import { VoiceJobBanner } from '../VoiceJobBanner';
import { fmtBytes, fmtTime, slugify } from '../../util/format';

type Res = '1080' | '720';
const RES: Record<Res, [number, number]> = { '1080': [1080, 1920], '720': [720, 1280] };

const PHASE: Record<ExportProgress['phase'], string> = { audio: 'Audio', video: 'Vídeo', final: 'Finalizando' };

type WakeLock = { release(): Promise<void> };

export function ExportTab() {
  const project = useStudio((s) => s.project)!;
  const generateVoices = useStudio((s) => s.generateVoices);
  const voiceJob = useStudio((s) => s.voiceJob);
  const toast = useStudio((s) => s.toast);
  const tl = useMemo(() => buildTimeline(project), [project]);
  const pending = scenesNeedingVoice(project).filter((s) => s.text.trim()).length;
  const [res, setRes] = useState<Res>('1080');
  const [genVoices, setGenVoices] = useState(true);
  const [prog, setProg] = useState<ExportProgress | null>(null);
  const [result, setResult] = useState<(ExportResult & { url: string; name: string; secs: number }) | null>(null);
  const abort = useRef<AbortController | null>(null);
  const wake = useRef<WakeLock | null>(null);
  const busy = !!prog || !!voiceJob;

  useEffect(
    () => () => {
      abort.current?.abort();
      wake.current?.release().catch(() => {});
    },
    [],
  );
  useEffect(() => () => void (result && URL.revokeObjectURL(result.url)), [result]);

  const run = async () => {
    if (!project.scenes.length) return toast('No hay escenas que exportar.', 'error');
    setResult(null);
    try {
      wake.current = (await (navigator as Navigator & { wakeLock?: { request(t: 'screen'): Promise<WakeLock> } }).wakeLock?.request('screen').catch(() => null)) ?? null;
    } catch {
      wake.current = null;
    }
    try {
      if (genVoices && pending) {
        const ok = await generateVoices();
        if (!ok) return;
      }
      const p = useStudio.getState().project!;
      const engine = previewEngine();
      engine.playing = false;
      abort.current = new AbortController();
      const [w, h] = RES[res];
      const t0 = performance.now();
      setProg({ phase: 'audio', frac: 0, message: 'Preparando…' });
      const r = await exportVideo(p, { width: w, height: h, fps: p.settings.fps, quality: p.settings.quality, signal: abort.current.signal, onProgress: setProg });
      const name = `${slugify(p.name) || 'video'}.${r.ext}`;
      setResult({ ...r, url: URL.createObjectURL(r.blob), name, secs: (performance.now() - t0) / 1000 });
      toast('¡Vídeo listo!', 'ok');
    } catch (e) {
      if ((e as Error).name === 'AbortError') toast('Exportación cancelada.', 'info');
      else {
        console.error(e);
        toast('Error al exportar: ' + (e instanceof Error ? e.message : String(e)), 'error');
      }
    } finally {
      setProg(null);
      abort.current = null;
      wake.current?.release().catch(() => {});
      wake.current = null;
    }
  };

  return (
    <div className="content-inner">
      <div className="card col">
        <h2 style={{ fontSize: 17 }}>Resumen</h2>
        <div className="grid3 center">
          <Stat label="Duración" value={fmtTime(tl.total)} />
          <Stat label="Escenas" value={String(project.scenes.length)} />
          <Stat label="Formato" value="9:16" />
        </div>
        {pending > 0 && (
          <div className="notice warn small">
            {pending} escena(s) sin voz generada.
            <Toggle label="Generar las voces antes de exportar" checked={genVoices} onChange={setGenVoices} />
          </div>
        )}
        {tl.total > 60 && <div className="notice small">El vídeo dura más de 60 s. YouTube admite Shorts de hasta 3 minutos, pero los más cortos suelen retener mejor.</div>}
      </div>

      <Section title="Opciones de exportación" icon="⚙️" open>
        <Field label="Resolución">
          <Seg
            value={res}
            options={[
              { value: '1080', label: '1080×1920 (Full HD)' },
              { value: '720', label: '720×1280 (más rápido)' },
            ]}
            onChange={setRes}
          />
        </Field>
        <div className="tiny muted">
          Calidad de escenarios: <b>{project.settings.quality}</b> · {project.settings.fps} fps (cámbialo en Ajustes).{' '}
          {webCodecsAvailable() ? 'Tu navegador codifica el MP4 (H.264 + AAC) directamente en el dispositivo.' : 'Tu navegador no tiene WebCodecs: se grabará en tiempo real (tarda lo mismo que dura el vídeo).'}
        </div>
      </Section>

      <VoiceJobBanner />

      {prog ? (
        <div className="card col">
          <div className="row">
            <b className="grow">{PHASE[prog.phase]}</b>
            <span className="small muted">{Math.round(prog.frac * 100)}%</span>
          </div>
          <Progress value={prog.frac} />
          <div className="small muted">
            {prog.message}
            {prog.eta != null && prog.eta > 1 ? ` · quedan ~${fmtTime(prog.eta)}` : ''}
          </div>
          <div className="tiny muted">Mantén la app abierta y la pantalla encendida mientras se crea el vídeo.</div>
          <button className="btn" onClick={() => abort.current?.abort()}>
            <Icon name="x" size={18} /> Cancelar
          </button>
        </div>
      ) : (
        <button className="btn primary big block" disabled={busy || !project.scenes.length} onClick={run}>
          <Icon name="export" /> Crear vídeo {res === '1080' ? 'Full HD' : 'HD'}
        </button>
      )}

      {result && (
        <div className="card col">
          <h2 style={{ fontSize: 17 }}>✅ Vídeo listo</h2>
          <video className="result" src={result.url} controls playsInline />
          <div className="tiny muted center">
            {result.name} · {fmtBytes(result.blob.size)} · {fmtTime(result.duration)} · creado en {fmtTime(result.secs)}
            {result.method === 'mediarecorder' && result.ext === 'webm' ? ' · formato WebM (tu navegador no permite MP4; YouTube lo acepta igual)' : ''}
          </div>
          <div className="grid2">
            <button className="btn primary" onClick={() => shareOrDownload(result.blob, result.name, true)}>
              <Icon name="share" size={18} /> Compartir
            </button>
            <button className="btn" onClick={() => shareOrDownload(result.blob, result.name, false)}>
              <Icon name="download" size={18} /> Descargar
            </button>
          </div>
          <div className="tiny muted">Para subirlo a YouTube Shorts: pulsa “Compartir” y elige YouTube, o súbelo desde la app de YouTube (botón +, “Subir un vídeo”).</div>
        </div>
      )}

      <Section title="Copia de seguridad del proyecto" icon="💾">
        <div className="small muted">Guarda el proyecto completo (escenas, personajes, voces e imágenes) en un archivo para pasarlo a otro dispositivo o no perderlo. Se importa desde la pantalla de inicio.</div>
        <button
          className="btn"
          onClick={async () => {
            try {
              const b = await projectBackup(useStudio.getState().project!);
              await shareOrDownload(b, `${slugify(project.name) || 'proyecto'}.clips.json`, false);
            } catch (e) {
              toast('No se pudo crear la copia: ' + (e as Error).message, 'error');
            }
          }}
        >
          <Icon name="download" size={18} /> Descargar copia (.json)
        </button>
      </Section>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="col" style={{ gap: 2 }}>
      <div style={{ fontSize: 22, fontWeight: 800 }}>{value}</div>
      <div className="tiny muted">{label}</div>
    </div>
  );
}
