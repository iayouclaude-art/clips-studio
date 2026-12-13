// «Crear con IA»: escribe una idea y la app crea el vídeo entero (historia, personajes, escenas,
// cámara, música, efectos, subtítulos y voz). Con la clave gratuita de Gemini la historia la escribe
// una IA real; sin clave, el motor local (sin internet). Cada paso muestra lo que de verdad ha pasado.
import { useState } from 'react';
import { useStudio, type AiStep } from '../../store/studio';
import { Icon, Modal, Section, useMedia } from '../components';
import { Player } from '../Player';
import { VoiceJobBanner } from '../VoiceJobBanner';
import { buildTimeline } from '../../engine/timeline';
import { CAMERA_MOVES, ENV_PRESETS, SHOTS } from '../../data/options';
import { AiError, getGeminiKey, setGeminiKey, testConnection } from '../../ai/gemini';

const EXAMPLES = ['Un gato astronauta que viaja a Marte', 'Un soldado en la Segunda Guerra Mundial', 'Un perro millonario', 'Un robot en el colegio'];
const DURATIONS = [30, 45, 60, 90];
const label = (list: { value: string; label: string }[], v: string) => (list.find((o) => o.value === v)?.label ?? v).replace(/^\p{Extended_Pictographic}️?\s*/u, '');

function StepIcon({ state }: { state: AiStep['state'] }) {
  if (state === 'hecho') return <span className="ai-step-icon ok">✓</span>;
  if (state === 'error') return <span className="ai-step-icon err">✕</span>;
  if (state === 'activo') return <span className="ai-step-icon spin" aria-label="en curso" />;
  if (state === 'omitido') return <span className="ai-step-icon">–</span>;
  return <span className="ai-step-icon">·</span>;
}

export function AiTab() {
  const project = useStudio((s) => s.project)!;
  const run = useStudio((s) => s.aiRun);
  const chat = useStudio((s) => s.chat);
  const { createFromIdea, regenerateScene, setTab, selectScene, updateSettings, toast } = useStudio.getState();
  const desktop = useMedia('(min-width: 1024px)');
  const [idea, setIdea] = useState('');
  const [key, setKey] = useState(getGeminiKey());
  const [keyInput, setKeyInput] = useState('');
  const [testing, setTesting] = useState(false);
  const [conn, setConn] = useState<{ ok: boolean; text: string } | null>(null);
  const [engine, setEngine] = useState<'gemini' | 'local'>(getGeminiKey() ? 'gemini' : 'local');
  const [confirm, setConfirm] = useState(false);
  const [busyScene, setBusyScene] = useState<string | null>(null);
  const running = !!run?.running;
  const hasScenes = project.scenes.length > 0;
  const tl = hasScenes ? buildTimeline(project) : null;

  const start = async () => {
    setConfirm(false);
    const text = idea.trim();
    if (!text) return;
    setIdea('');
    await createFromIdea(text, engine === 'gemini' && key ? 'gemini' : 'local');
  };

  const saveKey = async () => {
    const k = keyInput.trim();
    if (!k) return;
    setTesting(true);
    setConn(null);
    try {
      const r = await testConnection(k);
      setGeminiKey(k);
      setKey(k);
      setKeyInput('');
      setEngine('gemini');
      setConn({ ok: true, text: `Conectada. Modelo: ${r.model} (${r.models} modelos disponibles con tu clave).` });
    } catch (e) {
      setConn({ ok: false, text: e instanceof AiError || e instanceof Error ? e.message : String(e) });
    } finally {
      setTesting(false);
    }
  };

  return (
    <div className="content-inner">
      <div className="card col">
        <h2 style={{ fontSize: 18 }}>Crear con IA</h2>
        <div className="small muted">Escribe cualquier idea. Se crea la historia, los personajes, las escenas 3D, la cámara, la música, los efectos, los subtítulos y la voz del narrador.</div>
        <div className="seg" role="radiogroup" aria-label="Quién escribe la historia">
          <button className={engine === 'gemini' && key ? 'on' : ''} role="radio" aria-checked={engine === 'gemini' && !!key} disabled={!key} onClick={() => setEngine('gemini')}>
            ✨ IA Gemini {key ? '' : '(sin conectar)'}
          </button>
          <button className={engine === 'local' || !key ? 'on' : ''} role="radio" aria-checked={engine === 'local' || !key} onClick={() => setEngine('local')}>
            Motor local
          </button>
        </div>
        <div className="tiny muted">
          {engine === 'gemini' && key
            ? 'La historia la inventa la IA de Google con tu clave gratuita: se adapta a cualquier idea.'
            : 'El motor local funciona sin internet y sin clave, pero solo sabe escribir historias de unos pocos tipos. Para cualquier idea, conecta la IA gratuita (abajo).'}
        </div>
      </div>

      {chat.length > 0 && (
        <div className="ai-chat" aria-live="polite">
          {chat.map((m, i) => (
            <div key={i} className={'ai-msg ' + m.from}>
              {m.text}
            </div>
          ))}
        </div>
      )}

      {run && (
        <div className="card col" role="status">
          <div className="row">
            <b className="grow">Progreso</b>
            <span className="badge">{run.engine === 'gemini' ? `Gemini${run.model ? ' · ' + run.model : ''}` : 'Motor local'}</span>
          </div>
          <ol className="ai-steps">
            {run.steps.map((s) => (
              <li key={s.id} className={s.state}>
                <StepIcon state={s.state} />
                <div className="col" style={{ gap: 2 }}>
                  <span>{s.label}</span>
                  {s.detail && <span className="tiny muted">{s.detail}</span>}
                </div>
              </li>
            ))}
          </ol>
          <VoiceJobBanner />
          {run.error && run.engine === 'gemini' && (
            <button className="btn" disabled={running} onClick={() => createFromIdea(run.idea, 'local')}>
              Crear con el motor local
            </button>
          )}
        </div>
      )}

      <div className="card col">
        <textarea rows={3} value={idea} onChange={(e) => setIdea(e.target.value)} placeholder="Tu idea. Por ejemplo: «un gato astronauta que viaja a Marte»" aria-label="Tu idea" disabled={running} />
        <div className="chips">
          {EXAMPLES.map((x) => (
            <button key={x} className="chip" disabled={running} onClick={() => setIdea(x)}>
              {x}
            </button>
          ))}
        </div>
        <div className="row wrap small">
          <span className="muted">Duración:</span>
          {DURATIONS.map((d) => (
            <button key={d} className={'chip' + (project.settings.targetDuration === d ? ' on' : '')} disabled={running} onClick={() => updateSettings((s) => void (s.targetDuration = d))}>
              {d} s
            </button>
          ))}
        </div>
        <button className="btn primary big" disabled={!idea.trim() || running} onClick={() => (hasScenes ? setConfirm(true) : start())}>
          <Icon name="sparkle" />
          {running ? 'Creando…' : 'Crear vídeo'}
        </button>
      </div>

      {hasScenes && !running && (
        <>
          {!desktop && (
            <div className="card col">
              <b>Vista previa</b>
              <Player compact />
            </div>
          )}
          <div className="grid3">
            <button className="btn" onClick={() => setTab('personajes')}>
              <Icon name="users" size={18} /> Personajes
            </button>
            <button className="btn" onClick={() => setTab('ajustes')}>
              <Icon name="mic" size={18} /> Voz
            </button>
            <button className="btn primary" onClick={() => setTab('exportar')}>
              <Icon name="download" size={18} /> Descargar
            </button>
          </div>
          <Section title={`Guion gráfico (${project.scenes.length} escenas)`} icon="🎬" open>
            <div className="ai-board">
              {project.scenes.map((s, i) => {
                const ts = tl?.scenes[i];
                return (
                  <div key={s.id} className="ai-card">
                    <div className="row small">
                      <b>{i + 1}</b>
                      <span className="muted">{ts ? `${ts.start.toFixed(1)}–${(ts.start + ts.dur).toFixed(1)} s` : ''}</span>
                    </div>
                    <div className="small">{s.text || <i className="muted">sin texto</i>}</div>
                    <div className="tiny muted">
                      {label(ENV_PRESETS, s.env.preset)} · {label(SHOTS, s.camera.shot)} · {label(CAMERA_MOVES, s.camera.move)}
                    </div>
                    <div className="row wrap">
                      <button
                        className="btn small"
                        disabled={busyScene === s.id}
                        onClick={async () => {
                          setBusyScene(s.id);
                          await regenerateScene(s.id, false);
                          setBusyScene(null);
                        }}
                      >
                        <Icon name="refresh" size={16} /> Regenerar
                      </button>
                      {key && (
                        <button
                          className="btn small"
                          disabled={busyScene === s.id}
                          onClick={async () => {
                            setBusyScene(s.id);
                            await regenerateScene(s.id, true);
                            setBusyScene(null);
                          }}
                        >
                          <Icon name="sparkle" size={16} /> {busyScene === s.id ? 'Reescribiendo…' : 'Reescribir con IA'}
                        </button>
                      )}
                      <button
                        className="btn small ghost"
                        onClick={() => {
                          selectScene(s.id);
                          setTab('escenas');
                        }}
                      >
                        Editar
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="tiny muted">«Regenerar» cambia el plano, el movimiento de cámara y la versión del escenario sin tocar el texto ni la voz.{key ? ' «Reescribir con IA» pide a Gemini una versión nueva de la escena.' : ''}</div>
          </Section>
        </>
      )}

      <Section title={key ? 'IA conectada (Gemini)' : 'Conectar la IA gratuita (Gemini)'} icon="🔑" open={!key}>
        {key ? (
          <>
            <div className="small">
              Tu clave está guardada solo en este dispositivo (termina en «…{key.slice(-4)}»). No se guarda en los proyectos ni en las copias de seguridad, y solo se envía a Google.
            </div>
            <div className="row wrap">
              <button
                className="btn small"
                disabled={testing}
                onClick={async () => {
                  setTesting(true);
                  try {
                    const r = await testConnection(key);
                    setConn({ ok: true, text: `Funciona. Modelo: ${r.model}.` });
                  } catch (e) {
                    setConn({ ok: false, text: e instanceof Error ? e.message : String(e) });
                  } finally {
                    setTesting(false);
                  }
                }}
              >
                {testing ? 'Probando…' : 'Probar conexión'}
              </button>
              <button
                className="btn small ghost"
                onClick={() => {
                  setGeminiKey('');
                  setKey('');
                  setEngine('local');
                  setConn(null);
                  toast('Clave borrada de este dispositivo.', 'info');
                }}
              >
                Borrar clave
              </button>
            </div>
          </>
        ) : (
          <>
            <ol className="small" style={{ margin: 0, paddingLeft: 20, display: 'grid', gap: 6 }}>
              <li>
                Abre{' '}
                <a href="https://aistudio.google.com/apikey" target="_blank" rel="noreferrer">
                  aistudio.google.com/apikey
                </a>{' '}
                desde el móvil e inicia sesión con tu cuenta de Google.
              </li>
              <li>Pulsa «Create API key» (Crear clave de API). No hace falta tarjeta.</li>
              <li>Copia la clave (empieza por «AIza…»), pégala aquí y pulsa «Guardar y probar».</li>
            </ol>
            <input type="password" autoComplete="off" value={keyInput} onChange={(e) => setKeyInput(e.target.value)} placeholder="Pega aquí tu clave de Gemini" aria-label="Clave de Gemini" />
            <button className="btn primary" disabled={!keyInput.trim() || testing} onClick={saveKey}>
              {testing ? 'Probando…' : 'Guardar y probar'}
            </button>
          </>
        )}
        {conn && <div className={'notice small ' + (conn.ok ? '' : 'error')}>{conn.text}</div>}
        <div className="tiny muted">
          Plan gratuito de Google: sin pagar, con un límite de peticiones por minuto y por día que Google puede cambiar (si lo alcanzas, la app te lo dice). En el plan gratuito Google puede usar lo que envías para mejorar sus productos: no escribas datos personales. Gemini solo escribe el guion; los dibujos, los escenarios 3D, la voz y el vídeo se crean gratis dentro de tu móvil.
        </div>
      </Section>

      {confirm && (
        <Modal title="¿Crear un vídeo nuevo?" onClose={() => setConfirm(false)}>
          <div className="small">Se sustituirán la historia y las {project.scenes.length} escenas actuales. Puedes deshacerlo con el botón ↶.</div>
          <div className="row">
            <button className="btn grow" onClick={() => setConfirm(false)}>
              Cancelar
            </button>
            <button className="btn primary grow" onClick={start}>
              Crear
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}
