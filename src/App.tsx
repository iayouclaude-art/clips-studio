import { useEffect } from 'react';
import { useStudio } from './store/studio';
import { ProjectsView } from './ui/ProjectsView';
import { Editor } from './ui/Editor';
import { Icon } from './ui/components';

function Toasts() {
  const toasts = useStudio((s) => s.toasts);
  const dismiss = useStudio((s) => s.dismissToast);
  return (
    <div className="toasts" role="status" aria-live="polite">
      {toasts.map((t) => (
        <button key={t.id} className={'toast ' + t.kind} onClick={() => dismiss(t.id)}>
          {t.kind === 'ok' ? <Icon name="check" size={18} /> : t.kind === 'error' ? <Icon name="x" size={18} /> : <Icon name="info" size={18} />}
          <span>{t.text}</span>
        </button>
      ))}
    </div>
  );
}

export function App() {
  const view = useStudio((s) => s.view);
  const hasProject = useStudio((s) => !!s.project);
  useEffect(() => {
    document.title = 'Clips Studio';
  }, []);
  return (
    <>
      {view === 'editor' && hasProject ? <Editor /> : <ProjectsView />}
      <Toasts />
    </>
  );
}
