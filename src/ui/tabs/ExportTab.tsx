import { useEffect, useMemo, useRef, useState } from 'react';
import { useStudio } from '../../store/studio';
import { buildTimeline } from '../../engine/timeline';
import { scenesNeedingVoice } from '../../audio/voice';
import { exportVideo, shareOrDownload, webCodecsAvailable, type ExportProgress, type ExportResult } from '../../export/exporter';
import { projectBackup } from '../../export/backup';
import { checkBeforeExport, type CheckReport, type RenderCheckProgress } from '../../export/check';
import { previewEngine } from '../previewEngine';
import { Field, Icon, Progress, Section, Seg, Toggle } from '../components';
import { VoiceJobBanner } from '../VoiceJobBanner';
import { fmtBytes, fmtTime, slugify } from '../../util/format';

type Res = '2160' | '1080' | '720';
const RES: Record<Res, [number, number]> = { '2160': [2160, 3840], '1080': [1080, 1920], '720': [720, 1280] };
const RES_NAME: Record<Res, string> = { '2160': '4K', '1080': 'Full HD', '720': 'HD' };
const RES_KEY = 'resolucionExportar';
function savedRes(): Res {
  try {
    const v = localStorage.getItem(RES_KEY);
    return v === '2160' || v === '720' ? v : '1080';
  } catch {
    return '1080';
  }
}

const PHASE: Record<ExportProgress['phase'], string> = { audio: 'Audio', video: 'Vídeo', final: 'Finalizando' };

type WakeLock = { release(): Promise<void> };

export function ExportTab() {
  const project = useStudio((s) => s.project)!;
  const generateVoices = useStudio((s) => s.generateVoices);
  const voiceJob = useStudio((s) => s.voiceJob);
  const toast = useStudio((s) => s.toast);
  const tl = useMemo(() => buildTimeline(project), [project]);
  const pending = scenesNeedingVoice(project).filter((s) => s.text.trim()).length;
  const [res, setResState] = useState<Res>(savedRes);
  const setRes = (v: Res) => {
    setResState(v);
    try {
      localStorage.setItem(RES_KEY, v);
    } catch {
      /* sin almacenamiento */
    }
  };
  const [genVoices, setGenVoices] = useState(true);
  const [prog, setProg] = useState<ExportProgress | null>(null);
  const [result, setResult] = useState<(ExportResult & { url: string; name: string; secs: number }) | null>(null);
  const [report, setReport] = useState<CheckReport | null>(null);
  const [checking, setChecking] = useState<RenderCheckProgress | null>(null);
  const mutate = useStudio((s) => s.mutate);
  const abort = useRef<AbortController | null>(null);
  const wake = useRef<WakeLock | null>(null);
  const busy = !!prog || !!voiceJob || !!checking;

  /** Revisión automática: escenas vacías, errores de render, personajes y cámara. Aplica los arreglos. */
  const review = async (signal?: AbortSignal): Promise<CheckReport | null> => {
    setReport(null);
    setChecking({ frac: 0, message: 'Revisando el vídeo…' });
    try {
      const rep = await checkBeforeExport(useStudio.getState().project!, setChecking, signal);
      if (rep.changed) {
        mutate((d) => {
          d.scenes = rep.project.scenes;
          d.characters = rep.project.characters;
        });
      }
      setReport(rep);
      return rep;
    } finally {
      setChecking(null);
    }
  };

  const reviewOnly = async () => {
    try {
      const rep = await review();
      if (rep) toast(rep.blocking ? 'La revisión ha encontrado errores.' : rep.changed ? 'Revisión terminada: se han corregido algunos fallos.' : 'Revisión terminada: todo correcto.', rep.blocking ? 'error' : 'ok');
    } catch (e) {
      console.error(e);
      toast('No se pudo revisar el vídeo: ' + (e instanceof Error ? e.message : String(e)), 'error');
    }
  };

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
      abort.current = new AbortController();
      // Antes de crear el vídeo: revisión automática (y arreglos)
      const rep = await review(abort.current.signal);
      if (rep?.blocking) {
        toast('No se ha creado el vídeo: la revisión ha encontrado errores. Míralos abajo.', 'error');
        return;
      }
      const p = useStudio.getState().project!;
      if (!p.scenes.length) return toast('No hay escenas que exportar.', 'error');
      const engine = previewEngine();
      engine.playing = false;
      const [w, h] = RES[res];
      const t0 = performance.now();
      setProg({ phase: 'audio', frac: 0, message: 'Preparando…' });
      const r = await exportVideo(p, { width: w, height: h, fps: p.settings.fps, quality: p.settings.quality, signal: abort.current.signal, onProgress: setProg });
      const name = `${slugify(p.name) || 'video'}.${r.ext}`;
      setResult({ ...r, url: URL.createObjectURL(r.blob), name, secs: (performance.now() - t0) / 1000 });
      if (r.width < w) toast(`¡Vídeo listo! Tu móvil no puede crear vídeo de ${w}×${h}: se ha hecho a ${r.width}×${r.height}.`, 'info');
      else toast('¡Vídeo listo!', 'ok');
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
              { value: '2160', label: '4K 2160×3840' },
              { value: '1080', label: '1080×1920 (Full HD)' },
              { value: '720', label: '720×1280 (más rápido)' },
            ]}
            onChange={setRes}
          />
        </Field>
        {res === '2160' && (
          <div className="tiny muted">
            4K tarda unas 4 veces más que Full HD y usa mucha memoria. Si tu móvil no puede codificar 4K, el vídeo se crea solo a la resolución más alta que admita.
          </div>
        )}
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
      ) : checking ? (
        <div className="card col">
          <div className="row">
            <b className="grow">🔍 Revisión automática</b>
            <span className="small muted">{Math.round(checking.frac * 100)}%</span>
          </div>
          <Progress value={checking.frac} />
          <div className="small muted">{checking.message}</div>
        </div>
      ) : (
        <>
          <button className="btn primary big block" disabled={busy || !project.scenes.length} onClick={run}>
            <Icon name="export" /> Crear vídeo {RES_NAME[res]}
          </button>
          <button className="btn block" disabled={busy || !project.scenes.length} onClick={reviewOnly}>
            🔍 Revisar el vídeo sin exportar
          </button>
          <div className="tiny muted center">Antes de crear el vídeo se revisa solo: escenas vacías, errores de imagen, personajes y movimientos de cámara.</div>
        </>
      )}

      {report && <CheckCard report={report} />}

      {result && (
        <div className="card col">
          <h2 style={{ fontSize: 17 }}>✅ Vídeo listo</h2>
          <video className="result" src={result.url} controls playsInline />
          <div className="tiny muted center">
            {result.name} · {result.width}×{result.height} · {fmtBytes(result.blob.size)} · {fmtTime(result.duration)} · creado en {fmtTime(result.secs)}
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

const LEVEL_ICON = { error: '❌', aviso: '⚠️', arreglado: '🔧' } as const;

function CheckCard({ report }: { report: CheckReport }) {
  const n = report.project.scenes.length;
  const errors = report.issues.filter((i) => i.level === 'error').length;
  const warns = report.issues.filter((i) => i.level === 'aviso').length;
  const fixedN = report.issues.filter((i) => i.level === 'arreglado').length;
  return (
    <div className={'card col' + (errors ? ' check-error' : '')}>
      <h2 style={{ fontSize: 17 }}>{errors ? '❌ Revisión: hay errores' : '✅ Revisión superada'}</h2>
      <div className="small">
        {n} escena(s) revisada(s): imagen de cada escena, personajes (que se vean, sin duplicados ni cortes) y cámara (sin saltos bruscos).
      </div>
      {!report.issues.length && <div className="small">Todo correcto: no hay escenas vacías, ni errores de imagen, ni personajes incoherentes, ni movimientos de cámara defectuosos.</div>}
      {report.issues.length > 0 && (
        <div className="small muted">
          {fixedN > 0 && `${fixedN} arreglado(s) automáticamente`}
          {fixedN > 0 && (warns || errors) ? ' · ' : ''}
          {warns > 0 && `${warns} aviso(s)`}
          {warns > 0 && errors ? ' · ' : ''}
          {errors > 0 && `${errors} error(es) que debes corregir`}
        </div>
      )}
      <ul className="check-list">
        {report.issues.map((i, k) => (
          <li key={k} className={i.level}>
            <span>{LEVEL_ICON[i.level]}</span>
            <span>
              {i.scene ? <b>Escena {i.scene}: </b> : null}
              {i.msg}
            </span>
          </li>
        ))}
      </ul>
      {fixedN > 0 && <div className="tiny muted">Los arreglos ya están aplicados a tu proyecto. Puedes deshacerlos con el botón Deshacer.</div>}
    </div>
  );
}
