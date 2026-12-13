import { useEffect, useMemo, useRef, useState } from 'react';
import { useStudio, selectedScene } from '../../store/studio';
import type { CamEase, CameraKey, Project, Scene, SceneActor, SceneSfx, VoiceSource } from '../../types';
import { buildTimeline, estimateSpeech, sceneDuration } from '../../engine/timeline';
import { autoCameraKeys } from '../../story/cameraPlan';
import { previewEngine } from '../previewEngine';
import { Player } from '../Player';
import { Chips, FileButton, Field, Icon, IconButton, Section, Seg, Select, Slider, Tiles, Toggle, useMedia } from '../components';
import {
  ACTIONS,
  CAMERA_MOVES,
  EMOTES,
  ENV_PRESETS,
  EXPRESSIONS,
  MOODS,
  SFX_KINDS,
  SHOTS,
  TIMES,
  TITLE_STYLES,
  TRANSITIONS,
  VFX,
  WEATHERS,
  type Opt,
} from '../../data/options';
import { voiceIsStale, saveVoiceAudio, saveAudioAsset } from '../../audio/voice';
import { previewSfx } from '../../audio/sfx';
import { MicRecorder } from '../../audio/recorder';
import { db } from '../../util/db';
import { uid } from '../../util/id';
import { makeActor } from '../../data/defaults';
import { VoiceJobBanner } from '../VoiceJobBanner';
import { forgetAsset } from '../../audio/soundtrack';
import type { Mood } from '../../types';

const MOOD_OPTS: Opt<Mood>[] = (Object.keys(MOODS) as Mood[]).map((m) => ({ value: m, label: MOODS[m] }));
const ENTER_OPTS: Opt<SceneActor['enter']>[] = [
  { value: 'ninguna', label: 'Ya está en escena' },
  { value: 'pop', label: 'Aparece (pop)' },
  { value: 'izquierda', label: 'Entra por la izquierda' },
  { value: 'derecha', label: 'Entra por la derecha' },
  { value: 'arriba', label: 'Cae desde arriba' },
];
const VOICE_OPTS: Opt<VoiceSource>[] = [
  { value: 'tts', label: 'IA' },
  { value: 'micro', label: 'Micro' },
  { value: 'archivo', label: 'Archivo' },
  { value: 'ninguna', label: 'Sin voz' },
];

let audioEl: HTMLAudioElement | null = null;
async function playAsset(id: string | null) {
  if (!id) return;
  const rec = await db.getAsset(id);
  if (!rec) return;
  audioEl?.pause();
  audioEl = new Audio(URL.createObjectURL(rec.blob));
  audioEl.play().catch(() => {});
}

export function ScenesTab() {
  const project = useStudio((s) => s.project)!;
  const scene = useStudio(selectedScene);
  const desktop = useMedia('(min-width: 1024px)');
  const generateVoices = useStudio((s) => s.generateVoices);
  const setTab = useStudio((s) => s.setTab);
  const stale = project.scenes.filter((s) => voiceIsStale(s, project)).length;
  const voiceJob = useStudio((s) => s.voiceJob);

  if (!project.scenes.length) {
    return (
      <div className="content-inner">
        <div className="card col center" style={{ padding: 28 }}>
          <div style={{ fontSize: 42 }}>🎬</div>
          <h2 style={{ fontSize: 18 }}>Todavía no hay escenas</h2>
          <div className="muted small">Escribe tu historia y pulsa “Generar escenas”, o añade escenas a mano.</div>
          <button className="btn primary" onClick={() => setTab('historia')}>
            Ir a la historia
          </button>
          <button className="btn" onClick={() => useStudio.getState().addScene(null)}>
            <Icon name="plus" size={18} /> Añadir escena vacía
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="content-inner">
      {!desktop && <Player />}
      <VoiceJobBanner />
      {stale > 0 && !voiceJob && (
        <div className="notice warn row">
          <div className="grow small">
            <b>{stale}</b> escena(s) sin voz generada. La vista previa usa tiempos estimados.
          </div>
          <button className="btn small primary" onClick={() => generateVoices()}>
            <Icon name="mic" size={16} /> Generar voces
          </button>
        </div>
      )}
      <SceneStrip />
      {scene && <SceneEditor key={scene.id} scene={scene} />}
    </div>
  );
}

function Thumb({ scene, index, active, dur, flag }: { scene: Scene; index: number; active: boolean; dur: number; flag: boolean }) {
  const project = useStudio((s) => s.project)!;
  const select = useStudio((s) => s.selectScene);
  const engine = previewEngine();
  const key = engine.thumbKey(scene, project);
  const [url, setUrl] = useState(() => engine.cachedThumb(key) ?? '');
  const ref = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    let alive = true;
    const t = setTimeout(() => engine.requestThumb(scene.id, key, (u) => alive && setUrl(u)), 250);
    return () => {
      alive = false;
      clearTimeout(t);
    };
  }, [key, scene.id, engine]);
  useEffect(() => {
    if (active) ref.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
  }, [active]);
  return (
    <button ref={ref} className={'thumb' + (active ? ' on' : '')} onClick={() => select(scene.id)} aria-label={`Escena ${index + 1}`}>
      <span className="img" style={{ backgroundImage: url ? `url(${url})` : undefined }} />
      <span className="num">{index + 1}</span>
      <span className="dur">{dur.toFixed(1)}s</span>
      {flag && <span className="flag" title="Voz pendiente" />}
    </button>
  );
}

function SceneStrip() {
  const project = useStudio((s) => s.project)!;
  const sel = useStudio((s) => s.selectedSceneId);
  const add = useStudio((s) => s.addScene);
  const tl = useMemo(() => buildTimeline(project), [project]);
  return (
    <div className="filmstrip" role="list">
      {project.scenes.map((s, i) => (
        <Thumb key={s.id} scene={s} index={i} active={s.id === sel} dur={tl.scenes[i]?.dur ?? 0} flag={voiceIsStale(s, project)} />
      ))}
      <button className="thumb add" onClick={() => add(project.scenes[project.scenes.length - 1]?.id)} aria-label="Añadir escena">
        <Icon name="plus" />
      </button>
    </div>
  );
}

function SceneEditor({ scene }: { scene: Scene }) {
  const project = useStudio((s) => s.project)!;
  const st = useStudio.getState();
  const idx = project.scenes.findIndex((s) => s.id === scene.id);
  const up = (fn: (s: Scene) => void) => st.updateScene(scene.id, fn);
  const d = sceneDuration(scene, project.settings);
  return (
    <>
      <div className="scene-head">
        <h2 className="grow" style={{ fontSize: 17 }}>
          Escena {idx + 1} <span className="muted small">· {d.dur.toFixed(1)} s</span>
        </h2>
        <IconButton icon="up" label="Mover antes" onClick={() => st.moveScene(scene.id, -1)} disabled={idx === 0} />
        <IconButton icon="down" label="Mover después" onClick={() => st.moveScene(scene.id, 1)} disabled={idx === project.scenes.length - 1} />
        <IconButton icon="copy" label="Duplicar escena" onClick={() => st.duplicateScene(scene.id)} />
        <IconButton icon="plus" label="Añadir escena después" onClick={() => st.addScene(scene.id)} />
        <IconButton
          icon="trash"
          label="Eliminar escena"
          onClick={() => {
            if (confirm('¿Eliminar esta escena?')) st.deleteScene(scene.id);
          }}
        />
      </div>
      <TextVoiceSection scene={scene} up={up} />
      <Section title="Escenario" icon="🏙️" badge={<span className="badge">{ENV_PRESETS.find((o) => o.value === scene.env.preset)?.label}</span>}>
        <EnvEditor scene={scene} up={up} />
      </Section>
      <Section title="Personajes" icon="🧍" badge={<span className="badge">{scene.actors.length}</span>}>
        <ActorsEditor scene={scene} up={up} />
      </Section>
      <Section title="Cámara" icon="🎥" badge={<span className="badge">{SHOTS.find((o) => o.value === scene.camera.shot)?.label}</span>}>
        <CameraEditor scene={scene} up={up} />
      </Section>
      <Section title="Transición, efectos y sonidos" icon="✨" badge={scene.sfx.length + scene.vfx.length ? <span className="badge">{scene.sfx.length + scene.vfx.length}</span> : null}>
        <EffectsEditor scene={scene} up={up} />
      </Section>
      <Section title="Título en pantalla" icon="🔤" badge={scene.title ? <span className="badge ok">sí</span> : null}>
        <TitleEditor scene={scene} up={up} />
      </Section>
    </>
  );
}

type Up = (fn: (s: Scene) => void) => void;

function TextVoiceSection({ scene, up }: { scene: Scene; up: Up }) {
  const project = useStudio((s) => s.project)!;
  const generate = useStudio((s) => s.generateVoices);
  const job = useStudio((s) => s.voiceJob);
  const toast = useStudio((s) => s.toast);
  const [text, setText] = useState(scene.text);
  useEffect(() => setText(scene.text), [scene.text]);
  const commitText = () => text !== scene.text && up((s) => void (s.text = text));
  const stale = voiceIsStale(scene, project);
  const v = scene.voice;
  const hasAudio = !!v.assetId && v.source !== 'ninguna';

  const setSource = (src: VoiceSource) =>
    up((s) => {
      if (s.voice.source === src) return;
      s.voice = { source: src, assetId: null, hash: null, duration: 0, trimStart: 0, trimEnd: 0 };
    });

  const saveAudio = async (blob: Blob, source: 'micro' | 'archivo', name: string) => {
    try {
      const voice = await saveVoiceAudio(scene, blob, source, name);
      if (scene.voice.assetId) forgetAsset(scene.voice.assetId);
      up((s) => void (s.voice = voice));
      toast('Audio guardado en la escena.', 'ok');
    } catch (e) {
      toast(e instanceof Error ? e.message : 'No se pudo leer el audio', 'error');
    }
  };

  return (
    <Section title="Texto y voz" icon="🗣️" open>
      <Field label="Narración (lo que dice el narrador)">
        <textarea rows={3} value={text} onChange={(e) => setText(e.target.value)} onBlur={commitText} placeholder="Texto que se lee en esta escena…" />
      </Field>
      <Field label="Subtítulo distinto (opcional)">
        <input type="text" value={scene.subtitle ?? ''} placeholder="Igual que la narración" onChange={(e) => up((s) => void (s.subtitle = e.target.value || null))} />
      </Field>
      <Field label="Voz de esta escena">
        <Seg value={v.source} options={VOICE_OPTS} onChange={setSource} />
      </Field>
      {v.source === 'tts' && (
        <div className="row wrap">
          {stale ? <span className="badge warn">Voz pendiente</span> : <span className="badge ok">Voz lista · {v.duration.toFixed(1)} s</span>}
          <span className="spacer" />
          {hasAudio && (
            <button className="btn small" onClick={() => playAsset(v.assetId)}>
              <Icon name="play" size={16} /> Escuchar
            </button>
          )}
          <button
            className="btn small primary"
            disabled={!!job || !scene.text.trim()}
            onClick={async () => {
              commitText();
              await generate([scene.id]);
            }}
          >
            <Icon name="refresh" size={16} /> {hasAudio ? 'Regenerar' : 'Generar voz'}
          </button>
        </div>
      )}
      {v.source === 'micro' && <Recorder onDone={(b) => saveAudio(b, 'micro', 'grabacion')} hasAudio={hasAudio} onPlay={() => playAsset(v.assetId)} />}
      {v.source === 'archivo' && (
        <div className="row wrap">
          <FileButton accept="audio/*" label={hasAudio ? 'Cambiar audio' : 'Elegir audio'} onFile={([f]) => saveAudio(f, 'archivo', f.name)} />
          {hasAudio && (
            <button className="btn" onClick={() => playAsset(v.assetId)}>
              <Icon name="play" size={16} /> Escuchar ({v.duration.toFixed(1)} s)
            </button>
          )}
        </div>
      )}
      <div className="grid2">
        <Select label="Ambiente musical" value={scene.mood} options={MOOD_OPTS} onChange={(m) => up((s) => void (s.mood = m))} />
        <Field label="Duración">
          <Seg
            value={scene.durationMode}
            options={[
              { value: 'auto', label: 'Auto' },
              { value: 'manual', label: 'Manual' },
            ]}
            onChange={(m) =>
              up((s) => {
                s.durationMode = m;
                if (m === 'manual') s.duration = Math.round(sceneDuration(scene, project.settings).dur * 10) / 10;
              })
            }
          />
        </Field>
      </div>
      {scene.durationMode === 'manual' && <Slider label="Segundos" value={scene.duration} min={0.5} max={20} step={0.1} format={(x) => x.toFixed(1) + ' s'} onChange={(x) => up((s) => void (s.duration = x))} />}
    </Section>
  );
}

function Recorder({ onDone, hasAudio, onPlay }: { onDone: (b: Blob) => void; hasAudio: boolean; onPlay: () => void }) {
  const rec = useRef<MicRecorder | null>(null);
  const [on, setOn] = useState(false);
  const [lvl, setLvl] = useState(0);
  const [el, setEl] = useState(0);
  const toast = useStudio((s) => s.toast);
  useEffect(() => {
    if (!on) return;
    let raf = 0;
    const tick = () => {
      setLvl(rec.current?.level() ?? 0);
      setEl(rec.current?.elapsed ?? 0);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [on]);
  useEffect(() => () => rec.current?.cancel(), []);
  if (!MicRecorder.supported()) return <div className="notice error small">Este navegador no permite grabar audio. Usa la opción "Archivo".</div>;
  return (
    <div className="col">
      {on && (
        <>
          <div className="level">
            <div style={{ width: `${Math.round(lvl * 100)}%` }} />
          </div>
          <div className="small center">Grabando… {el.toFixed(1)} s</div>
        </>
      )}
      <div className="row">
        <button
          className={'btn grow ' + (on ? 'red' : '')}
          onClick={async () => {
            if (!on) {
              try {
                rec.current = new MicRecorder();
                await rec.current.start();
                setOn(true);
              } catch (e) {
                toast(e instanceof Error ? e.message : 'No se pudo grabar', 'error');
              }
            } else {
              setOn(false);
              const b = await rec.current!.stop();
              onDone(b);
            }
          }}
        >
          <Icon name={on ? 'stop' : 'mic'} size={18} />
          {on ? 'Detener y guardar' : hasAudio ? 'Volver a grabar' : 'Grabar mi voz'}
        </button>
        {hasAudio && !on && (
          <button className="btn" onClick={onPlay}>
            <Icon name="play" size={16} /> Escuchar
          </button>
        )}
      </div>
      <div className="tiny muted">Lee la narración de la escena con el móvil cerca. Los silencios del principio y del final se recortan solos.</div>
    </div>
  );
}

function EnvEditor({ scene, up }: { scene: Scene; up: Up }) {
  const toast = useStudio((s) => s.toast);
  const e = scene.env;
  return (
    <>
      <Tiles value={e.preset} options={ENV_PRESETS} onChange={(v) => up((s) => void (s.env.preset = v))} />
      {e.preset === 'imagen' && (
        <div className="col">
          <div className="small muted">Sube una foto o una imagen creada con una IA gratuita (Bing Image Creator, Leonardo, Ideogram…). Mejor en vertical.</div>
          <FileButton
            accept="image/*"
            label={e.imageId ? 'Cambiar imagen' : 'Elegir imagen de fondo'}
            icon="image"
            onFile={async ([f]) => {
              try {
                await createImageBitmap(f);
                const id = uid('i');
                await db.saveAsset({ id, kind: 'image', mime: f.type, name: f.name, blob: f, createdAt: Date.now() });
                up((s) => void (s.env.imageId = id));
              } catch {
                toast('No se pudo leer la imagen.', 'error');
              }
            }}
          />
        </div>
      )}
      <Field label="Momento del día">
        <Seg value={e.time} options={TIMES} onChange={(v) => up((s) => void (s.env.time = v))} />
      </Field>
      <Select label="Clima" value={e.weather} options={WEATHERS} onChange={(v) => up((s) => void (s.env.weather = v))} />
      <button className="btn" onClick={() => up((s) => void (s.env.variant = 1 + Math.floor(Math.random() * 9)))}>
        <Icon name="dice" size={18} /> Variar decorado ({e.variant})
      </button>
    </>
  );
}

function ActorsEditor({ scene, up }: { scene: Scene; up: Up }) {
  const project = useStudio((s) => s.project)!;
  const chars = project.characters.map((c) => ({ value: c.id, label: c.name }));
  const setActor = (i: number, fn: (a: SceneActor) => void) => up((s) => fn(s.actors[i]));
  return (
    <>
      {scene.actors.map((a, i) => (
        <div className="actor-card" key={i}>
          <div className="row">
            <select className="grow" value={a.characterId} onChange={(e) => setActor(i, (x) => void (x.characterId = e.target.value))} aria-label="Personaje">
              {chars.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </select>
            <IconButton icon="trash" label="Quitar personaje" onClick={() => up((s) => void s.actors.splice(i, 1))} />
          </div>
          <Field label="Expresión">
            <Tiles value={a.expression} options={EXPRESSIONS} onChange={(v) => setActor(i, (x) => void (x.expression = v))} />
          </Field>
          <div className="grid2">
            <Select label="Acción / gesto" value={a.action} options={ACTIONS} onChange={(v) => setActor(i, (x) => void (x.action = v))} />
            <Select label="Emoticono" value={a.emote} options={EMOTES} onChange={(v) => setActor(i, (x) => void (x.emote = v))} />
          </div>
          <Toggle label="Mueve la boca (habla)" checked={a.speaking} onChange={(v) => setActor(i, (x) => void (x.speaking = v))} hint="Sincroniza la boca con la voz de la escena" />
          <Slider label="Posición horizontal" value={a.x} min={-1} max={1} step={0.01} format={(v) => (v < -0.15 ? 'izquierda' : v > 0.15 ? 'derecha' : 'centro')} onChange={(v) => setActor(i, (x) => void (x.x = v))} />
          <div className="grid2">
            <Slider label="Profundidad" value={a.depth} min={0} max={1} step={0.01} format={(v) => (v < 0.33 ? 'delante' : v > 0.66 ? 'al fondo' : 'medio')} onChange={(v) => setActor(i, (x) => void (x.depth = v))} />
            <Slider label="Tamaño" value={a.scale} min={0.6} max={1.5} step={0.01} format={(v) => Math.round(v * 100) + '%'} onChange={(v) => setActor(i, (x) => void (x.scale = v))} />
          </div>
          <div className="grid2">
            <Field label="Mira hacia">
              <Seg
                value={a.facing === 1 ? 'der' : 'izq'}
                options={[
                  { value: 'izq', label: '← Izq.' },
                  { value: 'der', label: 'Der. →' },
                ]}
                onChange={(v) => setActor(i, (x) => void (x.facing = v === 'der' ? 1 : -1))}
              />
            </Field>
            <Select label="Entrada" value={a.enter} options={ENTER_OPTS} onChange={(v) => setActor(i, (x) => void (x.enter = v))} />
          </div>
          <Toggle label="Desplazarse durante la escena" checked={a.moveToX != null} onChange={(v) => setActor(i, (x) => void (x.moveToX = v ? Math.max(-1, Math.min(1, x.x + (x.facing === 1 ? 0.6 : -0.6))) : null))} />
          {a.moveToX != null && <Slider label="Hasta la posición" value={a.moveToX} min={-1.4} max={1.4} step={0.01} onChange={(v) => setActor(i, (x) => void (x.moveToX = v))} />}
        </div>
      ))}
      {scene.actors.length < 4 && (
        <button
          className="btn"
          onClick={() =>
            up((s) => {
              const used = new Set(s.actors.map((x) => x.characterId));
              const c = project.characters.find((x) => !used.has(x.id) && x.name !== 'Narrador') ?? project.characters[0];
              if (!c) return;
              const n = s.actors.length;
              s.actors.push(makeActor(c.id, { x: n === 0 ? 0 : n % 2 ? 0.45 : -0.45, facing: n % 2 ? -1 : 1 }));
            })
          }
        >
          <Icon name="plus" size={18} /> Añadir personaje
        </button>
      )}
    </>
  );
}

function CameraEditor({ scene, up }: { scene: Scene; up: Up }) {
  const project = useStudio((s) => s.project)!;
  const c = scene.camera;
  const focusOpts: Opt<string>[] = [{ value: 'auto', label: 'Automático (quien habla)' }, ...scene.actors.map((a) => ({ value: a.characterId, label: project.characters.find((x) => x.id === a.characterId)?.name ?? '?' }))];
  return (
    <>
      <Chips values={[c.shot]} options={SHOTS} single onChange={([v]) => up((s) => void (s.camera.shot = v))} />
      <Select label="Movimiento" value={c.move} options={CAMERA_MOVES} onChange={(v) => up((s) => void (s.camera.move = v))} />
      <Slider label="Intensidad del movimiento" value={c.intensity} min={0.3} max={2} step={0.05} format={(v) => Math.round(v * 100) + '%'} onChange={(v) => up((s) => void (s.camera.intensity = v))} />
      <Select label="Enfoque" value={c.focus} options={focusOpts} onChange={(v) => up((s) => void (s.camera.focus = v))} />
      <Slider label="Desenfoque del fondo" value={c.dof} min={0} max={1} step={0.05} format={(v) => Math.round(v * 100) + '%'} onChange={(v) => up((s) => void (s.camera.dof = v))} />
      <Toggle label="Cámara en mano (vibración sutil)" checked={c.handheld} onChange={(v) => up((s) => void (s.camera.handheld = v))} />
      <CameraKeysEditor scene={scene} up={up} focusOpts={focusOpts} />
    </>
  );
}

const EASE_OPTS: Opt<CamEase>[] = [
  { value: 'suave', label: 'Suave (acelera y frena)' },
  { value: 'rapido', label: 'Rápido (golpe de zoom)' },
  { value: 'lineal', label: 'Constante' },
  { value: 'corte', label: 'Corte (cambio de plano seco)' },
];

/** Palabra que dice el narrador en una fracción de la narración (para que se vea cuándo empieza cada movimiento). */
function wordAt(text: string, frac: number, settings: Project['settings']): string {
  const words = text.trim().split(/\s+/);
  const total = estimateSpeech(text, settings);
  if (!words.length || total <= 0) return '';
  let acc = '';
  for (const w of words) {
    if (estimateSpeech(acc, settings) / total >= frac - 0.001) return w.replace(/[^\p{L}\p{N}]/gu, '');
    acc += (acc ? ' ' : '') + w;
  }
  return words[words.length - 1].replace(/[^\p{L}\p{N}]/gu, '');
}

/** Línea de tiempo de la cámara: cada movimiento con inicio, duración, intensidad, enfoque y suavizado. */
function CameraKeysEditor({ scene, up, focusOpts }: { scene: Scene; up: Up; focusOpts: Opt<string>[] }) {
  const project = useStudio((s) => s.project)!;
  const keys = scene.camera.keys ?? [];
  const d = sceneDuration(scene, project.settings);
  const speech = Math.max(0.3, d.speechEnd - d.speechStart);
  const isLast = project.scenes[project.scenes.length - 1]?.id === scene.id;
  const sorted = [...keys].sort((a, b) => a.at - b.at);
  const setKeys = (fn: (k: CameraKey[]) => void) =>
    up((s) => {
      if (!s.camera.keys) s.camera.keys = [];
      fn(s.camera.keys);
      s.camera.keys.sort((a, b) => a.at - b.at);
    });
  return (
    <Field label="Movimientos de cámara (línea de tiempo)">
      <div className="col">
        <div className="small muted">Cada movimiento empieza cuando el narrador dice una palabra concreta. Nada es al azar.</div>
        <div className="camkeys-bar" aria-hidden>
          {sorted.map((k, i) => (
            <div
              key={k.id}
              className={'camkeys-block ' + k.ease}
              style={{ left: k.at * 100 + '%', width: Math.max(2, Math.min(100 - k.at * 100, (k.dur / speech) * 100)) + '%' }}
              title={k.reason}
            >
              {i + 1}
            </div>
          ))}
        </div>
        {sorted.map((k, i) => {
          const zoomTxt = k.zoom === 1 ? 'sin zoom' : k.zoom > 1 ? `acercar ${Math.round((k.zoom - 1) * 100)} %` : `alejar ${Math.round((1 - k.zoom) * 100)} %`;
          const idx = keys.findIndex((x) => x.id === k.id);
          return (
            <div key={k.id} className="sfx-row">
              <div className="small">
                <b>
                  {i + 1}. {k.reason || 'Movimiento'}
                </b>{' '}
                · {zoomTxt} · en «{wordAt(scene.text, k.at, project.settings)}»
              </div>
              <span />
              <IconButton icon="trash" label="Quitar movimiento" onClick={() => setKeys((ks) => void ks.splice(idx, 1))} />
              <div className="sliders grid2">
                <Slider
                  label="Inicio"
                  value={k.at}
                  min={0}
                  max={0.95}
                  step={0.01}
                  format={(v) => (d.speechStart + v * speech).toFixed(1) + ' s'}
                  onChange={(v) => setKeys((ks) => void (ks[idx].at = v))}
                />
                <Slider label="Duración" value={k.dur} min={0.1} max={4} step={0.05} format={(v) => v.toFixed(2) + ' s'} onChange={(v) => setKeys((ks) => void (ks[idx].dur = v))} />
                <Slider
                  label="Intensidad (zoom)"
                  value={k.zoom}
                  min={0.7}
                  max={1.6}
                  step={0.01}
                  format={(v) => (v >= 1 ? '+' : '−') + Math.round(Math.abs(v - 1) * 100) + ' %'}
                  onChange={(v) => setKeys((ks) => void (ks[idx].zoom = v))}
                />
                <Select label="Enfoque" value={focusOpts.some((o) => o.value === k.focus) ? k.focus : 'auto'} options={focusOpts} onChange={(v) => setKeys((ks) => void (ks[idx].focus = v))} />
                <Select label="Aceleración" value={k.ease} options={EASE_OPTS} onChange={(v) => setKeys((ks) => void (ks[idx].ease = v))} />
              </div>
            </div>
          );
        })}
        {!keys.length && <div className="small muted">Esta escena no tiene movimientos extra: solo el movimiento principal.</div>}
        <div className="row wrap">
          <button
            className="btn small"
            disabled={keys.length >= 6}
            onClick={() => {
              const last = sorted[sorted.length - 1];
              const at = last ? Math.min(0.9, last.at + last.dur / speech + 0.05) : 0.3;
              setKeys((ks) => void ks.push({ id: uid('k'), at, dur: 1.2, zoom: last ? Math.min(1.6, last.zoom + 0.1) : 1.15, focus: 'auto', ease: 'suave', reason: 'Manual' }));
            }}
          >
            <Icon name="plus" size={16} /> Añadir movimiento
          </button>
          <button className="btn small" onClick={() => up((s) => void (s.camera.keys = autoCameraKeys(s, project, isLast)))}>
            <Icon name="wand" size={16} /> Calcular según el texto
          </button>
        </div>
      </div>
    </Field>
  );
}

function EffectsEditor({ scene, up }: { scene: Scene; up: Up }) {
  const toast = useStudio((s) => s.toast);
  return (
    <>
      <Select label="Transición de entrada" value={scene.transition} options={TRANSITIONS} onChange={(v) => up((s) => void (s.transition = v))} />
      <Field label="Efectos visuales">
        <Chips values={scene.vfx} options={VFX} onChange={(v) => up((s) => void (s.vfx = v))} />
      </Field>
      <Field label="Efectos de sonido">
        <div className="col">
          {scene.sfx.map((x, i) => (
            <SfxRow key={x.id} sfx={x} onChange={(fn) => up((s) => fn(s.sfx[i]))} onDelete={() => up((s) => void s.sfx.splice(i, 1))} />
          ))}
          <div className="row wrap">
            <button className="btn small" onClick={() => up((s) => void s.sfx.push({ id: uid('x'), kind: 'whoosh', at: 0, volume: 0.8, assetId: null }))}>
              <Icon name="plus" size={16} /> Añadir sonido
            </button>
            <FileButton
              className="btn small"
              accept="audio/*"
              label="Sonido propio"
              onFile={async ([f]) => {
                try {
                  const id = await saveAudioAsset(f, f.name);
                  up((s) => void s.sfx.push({ id: uid('x'), kind: 'personalizado', at: 0, volume: 1, assetId: id }));
                } catch {
                  toast('No se pudo leer el audio.', 'error');
                }
              }}
            />
          </div>
        </div>
      </Field>
    </>
  );
}

function SfxRow({ sfx, onChange, onDelete }: { sfx: SceneSfx; onChange: (fn: (x: SceneSfx) => void) => void; onDelete: () => void }) {
  return (
    <div className="sfx-row">
      {sfx.kind === 'personalizado' ? (
        <div className="small">🎵 Audio propio</div>
      ) : (
        <select value={sfx.kind} onChange={(e) => onChange((x) => void (x.kind = e.target.value as SceneSfx['kind']))} aria-label="Sonido">
          {SFX_KINDS.filter((o) => o.value !== 'personalizado').map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      )}
      <IconButton icon="play" label="Escuchar" onClick={() => (sfx.kind === 'personalizado' ? playAsset(sfx.assetId) : previewSfx(sfx.kind, sfx.volume))} />
      <IconButton icon="trash" label="Quitar sonido" onClick={onDelete} />
      <div className="sliders grid2">
        <Slider label="Momento" value={sfx.at} min={0} max={15} step={0.05} format={(v) => v.toFixed(2) + ' s'} onChange={(v) => onChange((x) => void (x.at = v))} />
        <Slider label="Volumen" value={sfx.volume} min={0} max={1.5} step={0.05} format={(v) => Math.round(v * 100) + '%'} onChange={(v) => onChange((x) => void (x.volume = v))} />
      </div>
    </div>
  );
}

function TitleEditor({ scene, up }: { scene: Scene; up: Up }) {
  const t = scene.title;
  return (
    <>
      <Field label="Texto del título">
        <input
          type="text"
          value={t?.text ?? ''}
          placeholder="Ej.: DÍA 1, ¿QUÉ HARÍAS TÚ?…"
          onChange={(e) =>
            up((s) => {
              const v = e.target.value;
              s.title = v ? { text: v, style: s.title?.style ?? 'impacto', position: s.title?.position ?? 'arriba' } : null;
            })
          }
        />
      </Field>
      {t && (
        <div className="grid2">
          <Select label="Estilo" value={t.style} options={TITLE_STYLES} onChange={(v) => up((s) => void (s.title!.style = v))} />
          <Select
            label="Posición"
            value={t.position}
            options={[
              { value: 'arriba', label: 'Arriba' },
              { value: 'centro', label: 'Centro' },
              { value: 'abajo', label: 'Abajo' },
            ]}
            onChange={(v) => up((s) => void (s.title!.position = v))}
          />
        </div>
      )}
    </>
  );
}
