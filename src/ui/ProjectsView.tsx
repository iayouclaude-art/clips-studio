// Pantalla de inicio: lista de proyectos, crear nuevo, ejemplo e importación de copias.
import { useEffect, useState } from 'react';
import { useStudio } from '../store/studio';
import { FileButton, Icon, IconButton, Modal } from './components';
import { fmtDate } from '../util/format';

export function ProjectsView() {
  const projects = useStudio((s) => s.projects);
  const { newProject, openProject, deleteProject, duplicateProject, importProjectFile, loadProjects } = useStudio.getState();
  const [loaded, setLoaded] = useState(false);
  const [help, setHelp] = useState(false);
  const [install, setInstall] = useState<BeforeInstallPromptEvent | null>(deferredInstall);

  useEffect(() => {
    loadProjects().then(() => setLoaded(true));
    const f = () => setInstall(deferredInstall);
    window.addEventListener('rcs-install-ready', f);
    return () => window.removeEventListener('rcs-install-ready', f);
  }, [loadProjects]);

  return (
    <div className="home">
      <div className="brand">
        <div className="logo" aria-hidden>
          <Icon name="film" size={28} />
        </div>
        <div className="grow">
          <h1>Clips Studio</h1>
          <div className="small muted">Shorts de historias con stickmen y escenarios 3D</div>
        </div>
        <IconButton icon="info" label="Cómo funciona" onClick={() => setHelp(true)} />
      </div>

      <div className="hero">
        <div style={{ fontSize: 20, fontWeight: 800, lineHeight: 1.2 }}>Escribe una historia y conviértela en un Short listo para YouTube.</div>
        <div className="small muted">Escenas automáticas, voz de narrador en español, música, efectos y subtítulos animados. Todo gratis y dentro de tu móvil.</div>
        <button className="btn big ai" onClick={() => newProject({ tab: 'ia' })}>
          <Icon name="sparkle" /> Crear con IA (escribe una idea)
        </button>
        <div className="grid2">
          <button className="btn primary big" onClick={() => newProject()}>
            <Icon name="plus" /> Nuevo vídeo
          </button>
          <button className="btn big" onClick={() => newProject({ sample: true })}>
            <Icon name="sparkle" /> Ver un ejemplo
          </button>
        </div>
        {install && (
          <button
            className="btn ghost small"
            onClick={async () => {
              await install.prompt();
              deferredInstall = null;
              setInstall(null);
            }}
          >
            <Icon name="download" size={16} /> Instalar la app en el móvil
          </button>
        )}
      </div>

      <div className="row">
        <h2 className="grow" style={{ fontSize: 17 }}>
          Mis proyectos
        </h2>
        <FileButton className="btn small ghost" accept=".json,application/json" label="Importar copia" onFile={([f]) => importProjectFile(f)} />
      </div>

      {loaded && !projects.length && <div className="card center muted small">Aún no tienes proyectos. Crea uno nuevo o abre el ejemplo.</div>}

      <div className="project-list">
        {projects.map((p) => (
          <div key={p.id} className="project-card">
            <button className="row grow" style={{ background: 'none', border: 0, color: 'inherit', padding: 0, textAlign: 'left', minWidth: 0 }} onClick={() => openProject(p.id)}>
              <span className="pc-icon">
                <Icon name="film" />
              </span>
              <span className="col grow" style={{ gap: 2, minWidth: 0 }}>
                <b style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p.name}</b>
                <span className="tiny muted">
                  {p.scenes} escenas · {p.duration} s objetivo
                </span>
                <span className="tiny muted">{fmtDate(p.updatedAt)}</span>
              </span>
            </button>
            <div className="col" style={{ gap: 2 }}>
              <IconButton icon="copy" label="Duplicar" onClick={() => duplicateProject(p.id)} />
              <IconButton
                icon="trash"
                label="Eliminar"
                onClick={() => {
                  if (confirm(`¿Eliminar “${p.name}”? No se puede deshacer.`)) deleteProject(p.id);
                }}
              />
            </div>
          </div>
        ))}
      </div>

      <div className="tiny muted center" style={{ marginTop: 'auto' }}>
        Proyecto independiente, inspirado en el formato de los Shorts de historias. Tus proyectos se guardan solo en este dispositivo.
      </div>
      {help && <HelpModal onClose={() => setHelp(false)} />}
    </div>
  );
}

function HelpModal({ onClose }: { onClose: () => void }) {
  return (
    <Modal title="Cómo funciona" onClose={onClose}>
      <ol className="small" style={{ margin: 0, paddingLeft: 20, display: 'flex', flexDirection: 'column', gap: 8 }}>
        <li>
          <b>Historia:</b> escribe o pega tu historia y elige la duración. Pulsa “Generar escenas”.
        </li>
        <li>
          <b>Escenas:</b> revisa cada escena: texto, escenario 3D, personajes, expresiones, cámara, efectos y título. Todo se puede editar.
        </li>
        <li>
          <b>Voz:</b> pulsa “Generar voces”. La primera vez se descarga la voz (~63 MB) y después funciona sin conexión. También puedes grabar tu voz.
        </li>
        <li>
          <b>Exportar:</b> crea el MP4 vertical 1080×1920 y compártelo directamente con YouTube.
        </li>
      </ol>
      <div className="notice small">
        Consejo: instala la app (menú del navegador → “Añadir a pantalla de inicio”) para usarla a pantalla completa y sin conexión.
      </div>
    </Modal>
  );
}

// ---------------------------------------------------------------- instalación PWA
interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<void>;
}
let deferredInstall: BeforeInstallPromptEvent | null = null;
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredInstall = e as BeforeInstallPromptEvent;
  window.dispatchEvent(new Event('rcs-install-ready'));
});
