// Editor de un proyecto: barra superior, pestañas (abajo en móvil, a la izquierda en escritorio)
// y, en pantallas grandes, el reproductor fijo a la derecha.
import { useEffect, useState } from 'react';
import { useStudio, type Tab } from '../store/studio';
import { Icon, IconButton, useMedia } from './components';
import { Player } from './Player';
import { StoryTab } from './tabs/StoryTab';
import { AiTab } from './tabs/AiTab';
import { ScenesTab } from './tabs/ScenesTab';
import { CharactersTab } from './tabs/CharactersTab';
import { SettingsTab } from './tabs/SettingsTab';
import { ExportTab } from './tabs/ExportTab';

const TABS: { id: Tab; label: string; icon: string }[] = [
  { id: 'ia', label: 'IA', icon: 'sparkle' },
  { id: 'historia', label: 'Historia', icon: 'book' },
  { id: 'escenas', label: 'Escenas', icon: 'film' },
  { id: 'personajes', label: 'Personajes', icon: 'users' },
  { id: 'ajustes', label: 'Ajustes', icon: 'sliders' },
  { id: 'exportar', label: 'Exportar', icon: 'export' },
];

const SAVE_LABEL = { guardado: 'Guardado', pendiente: 'Cambios sin guardar', guardando: 'Guardando…', error: 'Error al guardar' } as const;

export function Editor() {
  const project = useStudio((s) => s.project)!;
  const tab = useStudio((s) => s.tab);
  const setTab = useStudio((s) => s.setTab);
  const saveState = useStudio((s) => s.saveState);
  const canUndo = useStudio((s) => s.past.length > 0);
  const canRedo = useStudio((s) => s.future.length > 0);
  const { undo, redo, closeProject, mutate } = useStudio.getState();
  const desktop = useMedia('(min-width: 1024px)');
  const [name, setName] = useState(project.name);
  useEffect(() => setName(project.name), [project.name]);

  // Atajos de teclado (escritorio)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return;
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) redo();
        else undo();
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') {
        e.preventDefault();
        redo();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [undo, redo]);

  // Botón "atrás" de Android: vuelve a la lista de proyectos en lugar de salir de la app
  useEffect(() => {
    history.pushState({ editor: true }, '');
    const onPop = () => closeProject();
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, [closeProject]);

  const commitName = () => {
    const n = name.trim() || 'Sin título';
    if (n !== project.name) mutate((p) => void (p.name = n));
    else setName(n);
  };

  return (
    <div className="app">
      <header className="topbar">
        <IconButton icon="back" label="Mis proyectos" onClick={() => history.back()} />
        <input className="title-input" value={name} onChange={(e) => setName(e.target.value)} onBlur={commitName} onKeyDown={(e) => e.key === 'Enter' && (e.target as HTMLInputElement).blur()} aria-label="Nombre del proyecto" />
        <span className={'save-dot ' + saveState} title={SAVE_LABEL[saveState]} aria-label={SAVE_LABEL[saveState]} />
        <IconButton icon="undo" label="Deshacer" onClick={undo} disabled={!canUndo} />
        <IconButton icon="redo" label="Rehacer" onClick={redo} disabled={!canRedo} />
      </header>
      <div className="workspace">
        <nav className="sidenav" aria-label="Secciones">
          {TABS.map((t) => (
            <button key={t.id} className={tab === t.id ? 'on' : ''} onClick={() => setTab(t.id)} aria-current={tab === t.id}>
              <Icon name={t.icon} />
              {t.label}
            </button>
          ))}
        </nav>
        <main className="content" key={tab}>
          {tab === 'ia' && <AiTab />}
          {tab === 'historia' && <StoryTab />}
          {tab === 'escenas' && <ScenesTab />}
          {tab === 'personajes' && <CharactersTab />}
          {tab === 'ajustes' && <SettingsTab />}
          {tab === 'exportar' && <ExportTab />}
        </main>
        {desktop && (
          <aside className="preview-pane" aria-label="Vista previa">
            <Player compact={tab !== 'escenas'} />
          </aside>
        )}
      </div>
      <nav className="bottomnav" aria-label="Secciones">
        {TABS.map((t) => (
          <button key={t.id} className={tab === t.id ? 'on' : ''} onClick={() => setTab(t.id)} aria-current={tab === t.id}>
            <Icon name={t.icon} />
            {t.label}
          </button>
        ))}
      </nav>
    </div>
  );
}
