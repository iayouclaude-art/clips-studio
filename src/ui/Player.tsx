// Reproductor de vista previa: dibuja el vídeo en tiempo real y reproduce la mezcla de audio sincronizada.
import { useCallback, useEffect, useRef, useState } from 'react';
import { useStudio } from '../store/studio';
import { previewEngine } from './previewEngine';
import { buildSoundtrack } from '../audio/soundtrack';
import { Icon, IconButton } from './components';
import { fmtTime } from '../util/format';

let audioCtx: AudioContext | null = null;
function getAudioCtx() {
  if (!audioCtx) audioCtx = new AudioContext({ latencyHint: 'playback' });
  return audioCtx;
}

export function Player({ compact }: { compact?: boolean }) {
  const project = useStudio((s) => s.project);
  const selectedSceneId = useStudio((s) => s.selectedSceneId);
  const selectScene = useStudio((s) => s.selectScene);
  const engine = previewEngine();
  const hostRef = useRef<HTMLDivElement>(null);
  const [time, setTime] = useState(engine.time);
  const [playing, setPlaying] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const [muted, setMuted] = useState(false);
  const [full, setFull] = useState(false);
  const src = useRef<AudioBufferSourceNode | null>(null);
  const gain = useRef<GainNode | null>(null);
  const raf = useRef(0);
  const startAt = useRef(0);
  const offset = useRef(0);
  const [total, setTotal] = useState(engine.total);

  // Monta el canvas compartido
  useEffect(() => {
    const host = hostRef.current!;
    host.prepend(engine.canvas);
    return () => {
      if (engine.canvas.parentElement === host) host.removeChild(engine.canvas);
    };
  }, [engine]);

  const stop = useCallback(() => {
    cancelAnimationFrame(raf.current);
    try {
      src.current?.stop();
    } catch {
      /* ya parado */
    }
    src.current?.disconnect();
    src.current = null;
    engine.playing = false;
    setPlaying(false);
  }, [engine]);

  // Cambios del proyecto: actualiza el motor (y detiene la reproducción si estaba sonando)
  useEffect(() => {
    if (!project) return;
    if (engine.playing) stop();
    engine.setProject(project);
    setTime(engine.time);
    setTotal(engine.total);
  }, [project, engine, stop]);

  // Al seleccionar una escena, salta a ella (si no se está reproduciendo)
  useEffect(() => {
    if (!project || engine.playing || !selectedSceneId) return;
    const tl = engine.renderer.timeline;
    const ts = tl.scenes.find((s) => s.scene.id === selectedSceneId);
    if (!ts) return;
    if (engine.time >= ts.start && engine.time < ts.start + ts.dur) return;
    engine.seek(ts.start + Math.min(0.35, ts.dur * 0.3));
    setTime(engine.time);
  }, [selectedSceneId, project, engine]);

  useEffect(() => {
    const off = engine.onChange(() => setTime(engine.time));
    return () => void off();
  }, [engine]);
  useEffect(() => () => stop(), [stop]);

  const play = async () => {
    if (!project) return;
    if (playing) {
      stop();
      return;
    }
    const ctx = getAudioCtx();
    // Se reanuda dentro del gesto del usuario (requisito de Android/iOS)
    const resume = ctx.resume();
    setBusy('Preparando audio…');
    try {
      const st = await buildSoundtrack(project, (m) => setBusy(m));
      await resume;
      if (useStudio.getState().project !== project) return;
      engine.setEnvelopes(st.envelopes);
      if (engine.time >= st.timeline.total - 0.05) engine.time = 0;
      gain.current ??= ctx.createGain();
      gain.current.gain.value = muted ? 0 : 1;
      gain.current.connect(ctx.destination);
      const node = ctx.createBufferSource();
      node.buffer = st.buffer;
      node.connect(gain.current);
      offset.current = engine.time;
      startAt.current = ctx.currentTime + 0.06;
      node.start(startAt.current, offset.current);
      src.current = node;
      engine.playing = true;
      setPlaying(true);
      let lastScene = '';
      const tick = () => {
        const t = offset.current + Math.max(0, ctx.currentTime - startAt.current);
        if (t >= st.timeline.total) {
          engine.seek(st.timeline.total - 0.01);
          stop();
          return;
        }
        engine.time = t;
        engine.draw();
        setTime(t);
        const sc = st.timeline.scenes.find((s) => t >= s.start && t < s.start + s.dur);
        if (sc && sc.scene.id !== lastScene) {
          lastScene = sc.scene.id;
          if (!compact) selectScene(sc.scene.id);
        }
        raf.current = requestAnimationFrame(tick);
      };
      raf.current = requestAnimationFrame(tick);
    } catch (e) {
      console.error(e);
      useStudio.getState().toast('No se pudo reproducir el audio: ' + (e instanceof Error ? e.message : e), 'error');
    } finally {
      setBusy(null);
    }
  };

  useEffect(() => {
    if (gain.current) gain.current.gain.value = muted ? 0 : 1;
  }, [muted]);

  const seek = (v: number) => {
    const wasPlaying = playing;
    if (wasPlaying) stop();
    engine.seek(v);
    setTime(engine.time);
  };

  const scenes = engine.renderer.timeline.scenes;
  return (
    <div className={'player' + (full ? ' fullscreen' : '')}>
      <div className="screen" ref={hostRef}>
        <button className="bigplay" aria-label={playing ? 'Pausar' : 'Reproducir'} onClick={play} />
        {busy && <div className="overlay">{busy}</div>}
        {!project?.scenes.length && <div className="overlay">Genera las escenas desde la pestaña Historia</div>}
      </div>
      <div className="controls">
        <IconButton icon={playing ? 'pause' : 'play'} label={playing ? 'Pausar' : 'Reproducir'} onClick={play} disabled={!project?.scenes.length} />
        <div className="grow" style={{ position: 'relative' }}>
          <input type="range" min={0} max={Math.max(0.1, total)} step={0.01} value={Math.min(time, total)} onChange={(e) => seek(Number(e.target.value))} aria-label="Posición" />
          <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 4, pointerEvents: 'none' }}>
            {scenes.slice(1).map((s) => (
              <span key={s.scene.id} style={{ position: 'absolute', left: `${(s.start / Math.max(0.1, total)) * 100}%`, width: 2, height: 6, background: 'rgba(255,255,255,0.35)' }} />
            ))}
          </div>
        </div>
        <span className="time">
          {fmtTime(time)} / {fmtTime(total)}
        </span>
        <IconButton icon={muted ? 'mute' : 'volume'} label={muted ? 'Activar sonido' : 'Silenciar'} onClick={() => setMuted(!muted)} />
        <IconButton icon={full ? 'shrink' : 'expand'} label={full ? 'Salir de pantalla completa' : 'Pantalla completa'} onClick={() => setFull(!full)} />
      </div>
      {!playing && project && project.scenes.length > 0 && !busy && (
        <div className="tiny muted center">
          <Icon name="info" size={14} /> Toca el vídeo para reproducir con voz, música y efectos
        </div>
      )}
    </div>
  );
}
