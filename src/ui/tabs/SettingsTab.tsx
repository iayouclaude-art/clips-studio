import { useCallback, useEffect, useRef, useState } from 'react';
import { useStudio } from '../../store/studio';
import type { ProjectSettings } from '../../types';
import { VOICES, LOCAL_VOICE_PREFIX } from '../../audio/tts/voices';
import { piper, voiceLabel, type LoadProgress } from '../../audio/tts/piper';
import { previewVoice, narrationOptions } from '../../audio/narration';
import { renderMusic, type GenStyle } from '../../audio/music';
import { saveAudioAsset } from '../../audio/voice';
import { forgetAsset } from '../../audio/soundtrack';
import { GRADES, MUSIC_STYLES, SUB_ANIMS, SUB_FONTS, SUB_STYLES } from '../../data/options';
import { ColorField, Field, FileButton, Icon, Modal, Progress, Section, Seg, Select, Slider, Toggle } from '../components';
import { db } from '../../util/db';
import { fmtBytes } from '../../util/format';
import { cacheSize } from '../../audio/fetchCache';

const TEST_TEXT = '¡No te lo vas a creer! Este hombre encontró una maleta llena de dinero… y lo que hizo después cambió su vida para siempre.';
const LOCAL_META = 'vocesLocales';

let musicCtx: AudioContext | null = null;
let musicSrc: AudioBufferSourceNode | null = null;
function stopMusicPreview() {
  try {
    musicSrc?.stop();
  } catch {
    /* ya parado */
  }
  musicSrc = null;
}

/** Estilo de Shorts de dibujos: personajes cartoon, colores vivos, subtítulos de 1–2 palabras. */
function applyCartoonLook(x: ProjectSettings) {
  x.look.charStyle = 'cartoon';
  x.look.grade = x.look.engine === 'skill' ? 'ninguno' : 'brillante';
  x.look.grain = 0;
  x.look.vignette = x.look.engine === 'skill' ? 0 : 0.12;
  x.look.bloom = true;
  x.look.letterbox = false;
  x.look.sharpenCharacters = true;
  x.look.matchScenes = true;
  x.look.warmth = 0.15;
  x.subtitles.enabled = true;
  x.subtitles.style = 'contorno';
  x.subtitles.wordsPerChunk = 2;
  x.subtitles.uppercase = false;
  x.subtitles.color = '#ffffff';
  x.subtitles.position = 0.66;
  x.subtitles.animation = 'pop';
  x.fps = 30;
}

/** Cambia de motor y deja el color a juego: el de la skill ya trae su propio etalonaje (sin filtros encima). */
function setEngine(x: ProjectSettings, v: 'skill' | 'clasico') {
  x.look.engine = v;
  if (v === 'skill') {
    x.look.grade = 'ninguno';
    x.look.vignette = 0;
    x.look.grain = 0;
  } else {
    x.look.grade = 'brillante';
    x.look.vignette = 0.12;
  }
}

export function SettingsTab() {
  const project = useStudio((s) => s.project)!;
  const updateSettings = useStudio((s) => s.updateSettings);
  const s = project.settings;
  const up = (fn: (x: ProjectSettings) => void) => updateSettings(fn);
  useEffect(() => stopMusicPreview, []);

  return (
    <div className="content-inner">
      <VoiceSection s={s} up={up} />
      <MusicSection s={s} up={up} />
      <Section title="Efectos de sonido" icon="💥">
        <Slider label="Volumen de efectos" value={s.sfxVolume} min={0} max={1.5} step={0.05} format={(v) => Math.round(v * 100) + '%'} onChange={(v) => up((x) => void (x.sfxVolume = v))} />
        <Toggle label="Efectos automáticos" checked={s.autoSfx} onChange={(v) => up((x) => void (x.autoSfx = v))} hint="Añade whooshes en las transiciones, truenos con los relámpagos, lluvia, impactos…" />
      </Section>
      <SubtitleSection s={s} up={up} />
      <Section title="Aspecto cinematográfico" icon="🎞️">
        <Field label="Motor de animación">
          <Seg
            value={s.look.engine ?? 'clasico'}
            options={[
              { value: 'skill', label: 'Caricatura 3D (skill)' },
              { value: 'clasico', label: 'Clásico' },
            ]}
            onChange={(v) => up((x) => setEngine(x, v))}
          />
        </Field>
        <div className="tiny muted">
          {(s.look.engine ?? 'clasico') === 'skill'
            ? 'Motor de la skill «shorts-animados-3d»: personajes de caricatura dentro del 3D, con luz y sombra del escenario, contorno de tinta, desenfoque de cámara y color de cine.'
            : 'Motor anterior: personajes dibujados encima del escenario 3D.'}
        </div>
        <button className="btn block" onClick={() => up(applyCartoonLook)}>
          ✨ Aplicar estilo «dibujos animados» de un toque
        </button>
        <div className="tiny muted">Personajes cartoon, colores brillantes sin grano, subtítulos blancos con borde negro de 1–2 palabras y 30 fps. Se puede deshacer.</div>
        {(s.look.engine ?? 'clasico') === 'clasico' && (
          <>
            <Field label="Estilo de personajes">
              <Seg
                value={s.look.charStyle ?? 'cartoon'}
                options={[
                  { value: 'cartoon', label: 'Cartoon (cabeza grande)' },
                  { value: 'clasico', label: 'Clásico (palitos)' },
                ]}
                onChange={(v) => up((x) => void (x.look.charStyle = v))}
              />
            </Field>
            <Toggle
              label="Igualar luz y color entre escenas"
              checked={s.look.matchScenes !== false}
              onChange={(v) => up((x) => void (x.look.matchScenes = v))}
              hint="Mide cada escenario y corrige su brillo y su tono para que todas las escenas parezcan del mismo vídeo. La noche y el atardecer conservan su ambiente."
            />
            <Slider
              label="Temperatura de color"
              value={s.look.warmth ?? 0.15}
              min={-1}
              max={1}
              step={0.05}
              format={(v) => (Math.abs(v) < 0.03 ? 'Neutra' : v < 0 ? `Fría ${Math.round(-v * 100)}%` : `Cálida ${Math.round(v * 100)}%`)}
              onChange={(v) => up((x) => void (x.look.warmth = v))}
            />
            {s.look.matchScenes === false && <div className="tiny muted">La temperatura solo se aplica con «Igualar luz y color» activado.</div>}
          </>
        )}
        <Select label="Corrección de color" value={s.look.grade} options={GRADES} onChange={(v) => up((x) => void (x.look.grade = v))} />
        <Slider label="Grano de película" value={s.look.grain} min={0} max={1} step={0.05} format={(v) => Math.round(v * 100) + '%'} onChange={(v) => up((x) => void (x.look.grain = v))} />
        <Slider label="Viñeta" value={s.look.vignette} min={0} max={1} step={0.05} format={(v) => Math.round(v * 100) + '%'} onChange={(v) => up((x) => void (x.look.vignette = v))} />
        <Toggle label="Brillo (bloom) en luces" checked={s.look.bloom} onChange={(v) => up((x) => void (x.look.bloom = v))} />
        <Toggle label="Bandas de cine" checked={s.look.letterbox} onChange={(v) => up((x) => void (x.look.letterbox = v))} />
        {(s.look.engine ?? 'clasico') === 'clasico' && (
          <Toggle label="Sombra suave detrás de los personajes (los separa del fondo)" checked={s.look.sharpenCharacters} onChange={(v) => up((x) => void (x.look.sharpenCharacters = v))} />
        )}
      </Section>
      <Section title="Calidad y marca de agua" icon="⚙️">
        <Field label="Calidad de los escenarios 3D">
          <Seg
            value={s.quality}
            options={[
              { value: 'alta', label: 'Alta' },
              { value: 'media', label: 'Media' },
              { value: 'rapida', label: 'Rápida' },
            ]}
            onChange={(v) => up((x) => void (x.quality = v))}
          />
        </Field>
        <div className="tiny muted">“Rápida” reduce sombras y reflejos: úsala si tu móvil va lento. La exportación usa siempre la calidad elegida aquí.</div>
        <Field label="Fotogramas por segundo">
          <Seg
            value={String(s.fps) as '24' | '30' | '60'}
            options={[
              { value: '24', label: '24 (cine)' },
              { value: '30', label: '30' },
              { value: '60', label: '60' },
            ]}
            onChange={(v) => up((x) => void (x.fps = Number(v)))}
          />
        </Field>
        <Field label="Marca de agua (tu canal)">
          <input type="text" value={s.watermark} maxLength={40} placeholder="@micanal" onChange={(e) => up((x) => void (x.watermark = e.target.value))} />
        </Field>
      </Section>
      <StorageInfo />
    </div>
  );
}

type Up = (fn: (x: ProjectSettings) => void) => void;

function VoiceSection({ s, up }: { s: ProjectSettings; up: Up }) {
  const toast = useStudio((st) => st.toast);
  const [downloaded, setDownloaded] = useState<Record<string, boolean>>({});
  const [locals, setLocals] = useState<string[]>([]);
  const [busy, setBusy] = useState<{ id: string; load: LoadProgress | null; msg: string } | null>(null);
  const [importOpen, setImportOpen] = useState(false);

  const refresh = useCallback(async () => {
    const l = (await db.getMeta<string[]>(LOCAL_META)) ?? [];
    setLocals(l);
    const r: Record<string, boolean> = {};
    for (const v of [...VOICES.map((x) => x.id), ...l]) r[v] = await piper.isDownloaded(v).catch(() => false);
    setDownloaded(r);
  }, []);
  useEffect(() => {
    refresh();
  }, [refresh]);

  const test = async (id: string) => {
    if (busy) return;
    setBusy({ id, load: null, msg: 'Preparando…' });
    try {
      await previewVoice(TEST_TEXT, { ...narrationOptions(s), voiceId: id }, (load) => setBusy({ id, load, msg: '' }));
    } catch (e) {
      toast((e instanceof Error ? e.message : 'Error') + '. Comprueba tu conexión para descargar la voz.', 'error');
    } finally {
      setBusy(null);
      refresh();
    }
  };

  const all = [...VOICES.map((v) => ({ id: v.id, name: v.name, desc: `${v.description} · ${v.sizeMB} MB`, rec: v.recommended })), ...locals.map((id) => ({ id, name: voiceLabel(id), desc: 'Importada desde tu dispositivo', rec: false }))];

  return (
    <Section title="Voz del narrador" icon="🎙️" open badge={<span className="badge">{voiceLabel(s.voice.voiceId)}</span>}>
      <div className="notice small">
        Voz neuronal gratuita que funciona <b>dentro de tu móvil</b> (sin servidores ni suscripciones). Se descarga una sola vez y después funciona sin conexión.
      </div>
      <div className="col" role="radiogroup" aria-label="Voces">
        {all.map((v) => {
          const on = s.voice.voiceId === v.id;
          const b = busy?.id === v.id ? busy : null;
          return (
            <div key={v.id} className={'actor-card'} style={on ? { borderColor: 'var(--accent)' } : undefined}>
              <div className="row">
                <button className="grow" style={{ textAlign: 'left', background: 'none', border: 0, color: 'inherit', padding: 0 }} role="radio" aria-checked={on} onClick={() => up((x) => void (x.voice.voiceId = v.id))}>
                  <div style={{ fontWeight: 700 }}>
                    {on ? '● ' : '○ '}
                    {v.name} {v.rec && <span className="badge ok">Recomendada</span>}
                  </div>
                  <div className="tiny muted">{v.desc}</div>
                </button>
                {downloaded[v.id] ? <span className="badge ok">Descargada</span> : <span className="badge">Sin descargar</span>}
              </div>
              {b && (
                <div className="col" style={{ gap: 4 }}>
                  <div className="tiny">{b.load ? `${b.load.stage === 'modelo' ? 'Descargando voz' : b.load.stage === 'fonetizador' ? 'Descargando motor' : 'Preparando'}${b.load.total ? ` · ${fmtBytes(b.load.loaded)} / ${fmtBytes(b.load.total)}` : ''}` : 'Generando muestra…'}</div>
                  <Progress value={b.load && b.load.total ? b.load.loaded / b.load.total : 0.5} />
                </div>
              )}
              <div className="row wrap">
                <button className="btn small" disabled={!!busy} onClick={() => test(v.id)}>
                  <Icon name="play" size={16} /> {downloaded[v.id] ? 'Probar' : 'Descargar y probar'}
                </button>
                {downloaded[v.id] && (
                  <button
                    className="btn small ghost"
                    disabled={!!busy}
                    onClick={async () => {
                      if (!confirm('¿Borrar esta voz del dispositivo? Podrás volver a descargarla.')) return;
                      await piper.remove(v.id);
                      if (v.id.startsWith(LOCAL_VOICE_PREFIX)) {
                        const l = locals.filter((x) => x !== v.id);
                        await db.setMeta(LOCAL_META, l);
                      }
                      refresh();
                    }}
                  >
                    <Icon name="trash" size={16} /> Borrar
                  </button>
                )}
              </div>
            </div>
          );
        })}
        <button className="btn small ghost" onClick={() => setImportOpen(true)}>
          <Icon name="upload" size={16} /> Importar una voz Piper (.onnx)
        </button>
      </div>
      <Slider label="Velocidad" value={s.voice.speed} min={0.7} max={1.5} step={0.01} format={(v) => v.toFixed(2) + '×'} onChange={(v) => up((x) => void (x.voice.speed = v))} />
      <Slider label="Tono" value={s.voice.pitch} min={0.85} max={1.15} step={0.005} format={(v) => (v === 1 ? 'normal' : v < 1 ? 'más grave' : 'más agudo') + ` (${Math.round(v * 100)}%)`} onChange={(v) => up((x) => void (x.voice.pitch = v))} />
      <Slider label="Expresividad" value={s.voice.expressiveness} min={0.2} max={1} step={0.05} format={(v) => Math.round(v * 100) + '%'} onChange={(v) => up((x) => void (x.voice.expressiveness = v))} />
      <Slider label="Volumen de la voz" value={s.voice.volume} min={0.3} max={1.5} step={0.05} format={(v) => Math.round(v * 100) + '%'} onChange={(v) => up((x) => void (x.voice.volume = v))} />
      <div className="grid2">
        <Slider label="Pausa al empezar escena" value={s.voice.leadIn} min={0} max={1} step={0.02} format={(v) => v.toFixed(2) + ' s'} onChange={(v) => up((x) => void (x.voice.leadIn = v))} />
        <Slider label="Pausa al acabar escena" value={s.voice.tail} min={0} max={1.5} step={0.02} format={(v) => v.toFixed(2) + ' s'} onChange={(v) => up((x) => void (x.voice.tail = v))} />
      </div>
      <div className="tiny muted">Si cambias la voz, la velocidad, el tono o la expresividad, las voces de las escenas se marcarán para regenerar.</div>
      {importOpen && (
        <ImportVoiceModal
          onClose={() => setImportOpen(false)}
          onDone={async (id) => {
            const l = [...new Set([...locals, id])];
            await db.setMeta(LOCAL_META, l);
            up((x) => void (x.voice.voiceId = id));
            setImportOpen(false);
            refresh();
            toast('Voz importada.', 'ok');
          }}
        />
      )}
    </Section>
  );
}

function ImportVoiceModal({ onClose, onDone }: { onClose: () => void; onDone: (id: string) => void }) {
  const [model, setModel] = useState<File | null>(null);
  const [cfg, setCfg] = useState<File | null>(null);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  return (
    <Modal title="Importar voz Piper" onClose={onClose}>
      <div className="small muted">
        Descarga gratis cualquier voz de Piper (por ejemplo desde huggingface.co/rhasspy/piper-voices) y elige aquí los dos archivos: el modelo <b>.onnx</b> y su configuración <b>.onnx.json</b>.
      </div>
      <FileButton accept=".onnx,application/octet-stream" label={model ? model.name : 'Elegir modelo .onnx'} onFile={([f]) => setModel(f)} />
      <FileButton accept=".json,application/json" label={cfg ? cfg.name : 'Elegir configuración .json'} onFile={([f]) => setCfg(f)} />
      {err && <div className="notice error small">{err}</div>}
      <button
        className="btn primary"
        disabled={!model || !cfg || busy}
        onClick={async () => {
          setBusy(true);
          setErr('');
          try {
            onDone(await piper.importLocal(model!, cfg!));
          } catch (e) {
            setErr(e instanceof Error ? e.message : 'No se pudo importar');
          } finally {
            setBusy(false);
          }
        }}
      >
        {busy ? 'Importando…' : 'Importar'}
      </button>
    </Modal>
  );
}

function MusicSection({ s, up }: { s: ProjectSettings; up: Up }) {
  const toast = useStudio((st) => st.toast);
  const [playing, setPlaying] = useState(false);
  const [name, setName] = useState('');
  const token = useRef(0);
  useEffect(() => {
    if (s.music.assetId) db.getAsset(s.music.assetId).then((a) => setName(a?.name ?? ''));
  }, [s.music.assetId]);

  const preview = async () => {
    const my = ++token.current;
    stopMusicPreview();
    if (playing) {
      setPlaying(false);
      return;
    }
    const style = s.music.style;
    if (style === 'ninguna') return;
    setPlaying(true);
    try {
      musicCtx ??= new AudioContext();
      await musicCtx.resume();
      let buf: AudioBuffer | null = null;
      if (style === 'personalizada') {
        if (!s.music.assetId) throw new Error('Elige primero un archivo de música');
        const a = await db.getAsset(s.music.assetId);
        if (a) buf = await musicCtx.decodeAudioData(await a.blob.arrayBuffer());
      } else {
        const st: GenStyle = style === 'auto' ? 'suspense' : style;
        buf = await renderMusic([{ style: st, start: 0, end: 12 }], 12, 7);
      }
      if (!buf || my !== token.current) return;
      const src = musicCtx.createBufferSource();
      const g = musicCtx.createGain();
      g.gain.value = Math.min(1.5, s.music.volume * 2.2);
      src.buffer = buf;
      src.connect(g).connect(musicCtx.destination);
      src.onended = () => my === token.current && setPlaying(false);
      src.start();
      musicSrc = src;
    } catch (e) {
      toast(e instanceof Error ? e.message : 'No se pudo reproducir', 'error');
      setPlaying(false);
    }
  };

  return (
    <Section title="Música de fondo" icon="🎵" badge={<span className="badge">{MUSIC_STYLES.find((o) => o.value === s.music.style)?.label.replace(/^\S+\s/, '')}</span>}>
      <div className="notice small">La música se compone automáticamente en tu móvil (sin derechos de autor). En “Automática” cambia de estilo según el ambiente de cada escena.</div>
      <Select label="Estilo" value={s.music.style} options={MUSIC_STYLES} onChange={(v) => up((x) => void (x.music.style = v))} />
      {s.music.style === 'personalizada' && (
        <FileButton
          accept="audio/*"
          label={name ? `Archivo: ${name}` : 'Elegir archivo de música'}
          onFile={async ([f]) => {
            try {
              const id = await saveAudioAsset(f, f.name);
              const old = s.music.assetId;
              up((x) => void (x.music.assetId = id));
              if (old) forgetAsset(old);
            } catch {
              toast('No se pudo leer el audio.', 'error');
            }
          }}
        />
      )}
      {s.music.style !== 'ninguna' && (
        <>
          <Slider label="Volumen de la música" value={s.music.volume} min={0} max={1} step={0.02} format={(v) => Math.round(v * 100) + '%'} onChange={(v) => up((x) => void (x.music.volume = v))} />
          <Toggle label="Bajar la música cuando habla el narrador" checked={s.music.ducking} onChange={(v) => up((x) => void (x.music.ducking = v))} />
          <button className="btn small" onClick={preview}>
            <Icon name={playing ? 'stop' : 'play'} size={16} /> {playing ? 'Parar' : 'Escuchar una muestra'}
          </button>
        </>
      )}
    </Section>
  );
}

function SubtitleSection({ s, up }: { s: ProjectSettings; up: Up }) {
  const sub = s.subtitles;
  return (
    <Section title="Subtítulos" icon="💬">
      <Toggle label="Mostrar subtítulos" checked={sub.enabled} onChange={(v) => up((x) => void (x.subtitles.enabled = v))} />
      {sub.enabled && (
        <>
          <Select label="Estilo" value={sub.style} options={SUB_STYLES} onChange={(v) => up((x) => void (x.subtitles.style = v))} />
          <div className="grid2">
            <Select label="Fuente" value={sub.font} options={SUB_FONTS} onChange={(v) => up((x) => void (x.subtitles.font = v))} />
            <Select label="Animación" value={sub.animation} options={SUB_ANIMS} onChange={(v) => up((x) => void (x.subtitles.animation = v))} />
          </div>
          <Slider label="Tamaño" value={sub.size} min={0.6} max={1.6} step={0.05} format={(v) => Math.round(v * 100) + '%'} onChange={(v) => up((x) => void (x.subtitles.size = v))} />
          <Slider label="Posición vertical" value={sub.position} min={0.12} max={0.88} step={0.01} format={(v) => (v < 0.35 ? 'arriba' : v > 0.6 ? 'abajo' : 'centro')} onChange={(v) => up((x) => void (x.subtitles.position = v))} />
          <Slider label="Palabras por bloque" value={sub.wordsPerChunk} min={1} max={6} step={1} format={(v) => String(v)} onChange={(v) => up((x) => void (x.subtitles.wordsPerChunk = v))} />
          <div className="grid2">
            <ColorField label="Color del texto" value={sub.color} onChange={(v) => up((x) => void (x.subtitles.color = v))} />
            <ColorField label="Color de resaltado" value={sub.highlight} onChange={(v) => up((x) => void (x.subtitles.highlight = v))} />
          </div>
          <Toggle label="MAYÚSCULAS" checked={sub.uppercase} onChange={(v) => up((x) => void (x.subtitles.uppercase = v))} />
        </>
      )}
    </Section>
  );
}

function StorageInfo() {
  const [info, setInfo] = useState<{ voices: number; usage?: number; quota?: number } | null>(null);
  useEffect(() => {
    (async () => {
      const voices = await cacheSize().catch(() => 0);
      const est = await navigator.storage?.estimate?.().catch(() => undefined);
      setInfo({ voices, usage: est?.usage, quota: est?.quota });
    })();
  }, []);
  if (!info) return null;
  return (
    <div className="tiny muted center" style={{ padding: '8px 0 16px' }}>
      Voces descargadas: {fmtBytes(info.voices)}
      {info.usage != null && info.quota ? ` · Espacio usado: ${fmtBytes(info.usage)} de ${fmtBytes(info.quota)}` : ''}
    </div>
  );
}
