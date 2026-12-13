import { useState } from 'react';
import { useStudio } from '../../store/studio';
import { Icon, Modal, Section, Slider } from '../components';
import { countWords } from '../../engine/timeline';
import { buildAiPrompt } from '../../story/aiImport';
import { STORY_TEMPLATES } from '../../data/storyTemplates';

const DURATIONS = [30, 45, 60, 90, 120];

export function StoryTab() {
  const project = useStudio((s) => s.project)!;
  const setStory = useStudio((s) => s.setStory);
  const generate = useStudio((s) => s.generateScenes);
  const importAi = useStudio((s) => s.importAi);
  const updateSettings = useStudio((s) => s.updateSettings);
  const setTab = useStudio((s) => s.setTab);
  const toast = useStudio((s) => s.toast);
  const result = useStudio((s) => s.lastStoryResult);
  const [confirm, setConfirm] = useState(false);
  const [aiOpen, setAiOpen] = useState(false);
  const [json, setJson] = useState('');

  const words = countWords(project.story);
  const est = words / (2.75 * project.settings.voice.speed);
  const target = project.settings.targetDuration;

  const run = () => {
    setConfirm(false);
    const r = generate();
    if (r && r.scenes.length) {
      if (r.fromIdea) toast(`Tu texto era una idea corta: he escrito una historia completa con ella y he creado ${r.scenes.length} escenas. Puedes cambiar la historia en la pestaña Historia.`, 'ok');
      else toast(`¡Listo! ${r.scenes.length} escenas creadas.`, 'ok');
      setTab('escenas');
    }
  };

  const copyPrompt = async () => {
    const text = buildAiPrompt(project.story, project);
    try {
      await navigator.clipboard.writeText(text);
      toast('Prompt copiado. Pégalo en ChatGPT, Gemini o Copilot.', 'ok');
    } catch {
      setJson(text);
      toast('No se pudo copiar automáticamente: selecciona el texto y cópialo.', 'info');
    }
  };

  return (
    <div className="content-inner">
      <div className="card col">
        <div className="row">
          <h2 className="grow" style={{ fontSize: 18 }}>
            Tu historia
          </h2>
        </div>
        <div className="tiny muted">Historias de ejemplo (curiosidades contadas como en los Shorts):</div>
        <div className="chips">
          {STORY_TEMPLATES.map((t) => (
            <button
              key={t.id}
              className={'chip' + (project.story.trim() === t.text.trim() ? ' on' : '')}
              onClick={() => {
                const had = project.story.trim();
                setStory(t.text);
                if (had) toast('Historia de ejemplo cargada. Si querías la tuya, pulsa ↶ para deshacer.', 'info');
              }}
            >
              {t.title}
            </button>
          ))}
        </div>
        <textarea
          rows={12}
          value={project.story}
          placeholder={'Escribe aquí tu historia en español… o solo una idea corta, por ejemplo: «un soldado que vuelve a casa». Si escribes una idea, la app escribe la historia completa por ti.\n\nConsejo: empieza con una frase gancho ("Este hombre encontró…"), usa párrafos cortos y termina con una pregunta para que la gente comente.\n\nLos diálogos entre comillas hacen hablar a los personajes.'}
          onChange={(e) => setStory(e.target.value)}
          style={{ minHeight: 260 }}
        />
        <div className="row wrap small muted">
          <span>{words} palabras</span>·<span>≈ {Math.round(est)} s de narración</span>
          {est > target * 1.25 && <span className="badge warn">más larga que la duración objetivo</span>}
        </div>
      </div>

      <div className="card col">
        <div className="field-label">
          <span>Duración objetivo del Short</span>
          <b>{target} s</b>
        </div>
        <div className="chips">
          {DURATIONS.map((d) => (
            <button key={d} className={'chip' + (d === target ? ' on' : '')} onClick={() => updateSettings((s) => void (s.targetDuration = d))}>
              {d} s
            </button>
          ))}
        </div>
        <Slider label="Ajuste fino" value={target} min={15} max={180} step={5} format={(v) => `${v} s`} onChange={(v) => updateSettings((s) => void (s.targetDuration = v))} />
        <div className="tiny muted">El número de escenas y la velocidad de la voz se adaptan a esta duración. YouTube Shorts admite hasta 3 minutos.</div>
        <button className="btn primary big" disabled={!project.story.trim()} onClick={() => (project.scenes.length ? setConfirm(true) : run())}>
          <Icon name="wand" />
          Generar escenas automáticamente
        </button>
        {result && result.warnings.length > 0 && (
          <div className="notice warn small">
            {result.warnings.map((w, i) => (
              <div key={i}>{w}</div>
            ))}
          </div>
        )}
      </div>

      <Section title="Mejorar el guion con una IA gratuita" icon="✨">
        <div className="small muted">
          Esta app no usa APIs de pago. Si quieres un guion más elaborado: copia el prompt, pégalo en un chatbot gratuito (ChatGPT, Gemini, Copilot…), y pega aquí su respuesta. Se crearán las escenas con lugares, cámaras, emociones y sonidos.
        </div>
        <button className="btn" disabled={!project.story.trim()} onClick={copyPrompt}>
          <Icon name="clipboard" size={18} />
          1. Copiar prompt para la IA
        </button>
        <button className="btn" onClick={() => setAiOpen(true)}>
          <Icon name="download" size={18} />
          2. Pegar la respuesta (JSON)
        </button>
      </Section>

      <Section title="Consejos para historias que enganchan" icon="💡">
        <ul className="small" style={{ margin: 0, paddingLeft: 18, display: 'grid', gap: 6 }}>
          <li>La primera frase es el gancho: plantea algo sorprendente en menos de 3 segundos.</li>
          <li>Cada párrafo suele convertirse en una o dos escenas. Frases cortas = cortes más rápidos.</li>
          <li>Nombra a los personajes (Carlos, Lucía…) o su rol (su jefe, la policía) y se crearán solos.</li>
          <li>Menciona lugares y momentos (en la oficina, de noche, bajo la lluvia) para elegir el escenario 3D.</li>
          <li>Palabras como "de repente", "dinero", "puerta" o "teléfono" añaden efectos y sonidos sincronizados.</li>
          <li>Termina con una pregunta al espectador: aumenta los comentarios.</li>
        </ul>
      </Section>

      {confirm && (
        <Modal title="¿Regenerar las escenas?" onClose={() => setConfirm(false)}>
          <div className="small">Se sustituirán las {project.scenes.length} escenas actuales por otras nuevas creadas a partir de la historia. Puedes deshacerlo con el botón ↶.</div>
          <div className="row">
            <button className="btn grow" onClick={() => setConfirm(false)}>
              Cancelar
            </button>
            <button className="btn primary grow" onClick={run}>
              Regenerar
            </button>
          </div>
        </Modal>
      )}
      {aiOpen && (
        <Modal title="Pegar respuesta de la IA" onClose={() => setAiOpen(false)}>
          <textarea rows={10} value={json} onChange={(e) => setJson(e.target.value)} placeholder='Pega aquí el JSON que te ha dado el chatbot ({ "escenas": [ … ] })' />
          <div className="row">
            <button
              className="btn"
              onClick={async () => {
                try {
                  setJson(await navigator.clipboard.readText());
                } catch {
                  toast('Mantén pulsado el cuadro de texto y elige "Pegar".', 'info');
                }
              }}
            >
              Pegar del portapapeles
            </button>
            <button
              className="btn primary grow"
              disabled={!json.trim()}
              onClick={() => {
                importAi(json);
                if (useStudio.getState().project?.scenes.length) {
                  setAiOpen(false);
                  setTab('escenas');
                }
              }}
            >
              Importar escenas
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}
