// Componentes reutilizables de la interfaz (todo en español y pensado para pantallas táctiles).
import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { Opt } from '../data/options';

const PATHS: Record<string, string> = {
  play: 'M7 4.5v15l12-7.5z',
  pause: 'M7 4h3.5v16H7zM13.5 4H17v16h-3.5z',
  plus: 'M12 5v14M5 12h14',
  trash: 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6',
  copy: 'M9 9h10v11H9zM5 15V4h10',
  up: 'M12 19V5M6 11l6-6 6 6',
  down: 'M12 5v14M6 13l6 6 6-6',
  left: 'M15 18l-6-6 6-6',
  right: 'M9 18l6-6-6-6',
  undo: 'M9 14L4 9l5-5M4 9h10.5a5.5 5.5 0 010 11H11',
  redo: 'M15 14l5-5-5-5M20 9H9.5a5.5 5.5 0 000 11H13',
  back: 'M15 18l-6-6 6-6',
  mic: 'M12 3a3 3 0 00-3 3v6a3 3 0 006 0V6a3 3 0 00-3-3zM5 11a7 7 0 0014 0M12 18v3',
  upload: 'M12 16V4M7 9l5-5 5 5M4 20h16',
  download: 'M12 4v12M7 11l5 5 5-5M4 20h16',
  share: 'M4 12v7h16v-7M12 3v13M7 8l5-5 5 5',
  book: 'M4 5a2 2 0 012-2h13v16H6a2 2 0 00-2 2zM4 19V5M8 7h7',
  film: 'M4 4h16v16H4zM8 4v16M16 4v16M4 8h4M4 12h4M4 16h4M16 8h4M16 12h4M16 16h4',
  users: 'M9 11a4 4 0 100-8 4 4 0 000 8zM2 21v-1a6 6 0 0112 0v1M16 3.5a4 4 0 010 7.5M22 21v-1a6 6 0 00-4-5.6',
  sliders: 'M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0M14 4v4M8 10v4M16 16v4',
  export: 'M12 3v12M7 8l5-5 5 5M5 14v6h14v-6',
  check: 'M5 12l5 5 9-10',
  x: 'M6 6l12 12M18 6L6 18',
  wand: 'M15 4V2M15 10V8M19 6h2M9 6h2M17.8 3.2l1.4-1.4M12.2 8.8l-1.4 1.4M3 21l9-9',
  refresh: 'M20 11a8 8 0 00-14.9-3M4 4v4h4M4 13a8 8 0 0014.9 3M20 20v-4h-4',
  volume: 'M4 9v6h4l5 4V5L8 9zM16 9a4 4 0 010 6M18.5 6.5a8 8 0 010 11',
  mute: 'M4 9v6h4l5 4V5L8 9zM17 9l5 6M22 9l-5 6',
  expand: 'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5',
  shrink: 'M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5',
  sparkle: 'M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 17l.8 2.2L22 20l-2.2.8L19 23l-.8-2.2L16 20l2.2-.8z',
  clipboard: 'M9 4h6v3H9zM7 5H5v16h14V5h-2',
  stop: 'M6 6h12v12H6z',
  image: 'M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4M15 9h.01',
  cam: 'M3 7h4l2-3h6l2 3h4v13H3zM12 17a4 4 0 100-8 4 4 0 000 8z',
  info: 'M12 22a10 10 0 100-20 10 10 0 000 20zM12 16v-5M12 8h.01',
  more: 'M5 12h.01M12 12h.01M19 12h.01',
  dice: 'M4 4h16v16H4zM8.5 8.5h.01M15.5 15.5h.01M15.5 8.5h.01M8.5 15.5h.01M12 12h.01',
  chev: 'M6 9l6 6 6-6',
};

export function Icon({ name, size = 22, fill = false }: { name: keyof typeof PATHS | string; size?: number; fill?: boolean }) {
  const d = PATHS[name] ?? PATHS.info;
  const filled = fill || name === 'play' || name === 'pause' || name === 'stop';
  return (
    <svg className="icon" width={size} height={size} viewBox="0 0 24 24" fill={filled ? 'currentColor' : 'none'} stroke={filled ? 'none' : 'currentColor'} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

export function IconButton({ icon, label, onClick, disabled }: { icon: string; label: string; onClick?: () => void; disabled?: boolean }) {
  return (
    <button className="icon-btn" aria-label={label} title={label} onClick={onClick} disabled={disabled}>
      <Icon name={icon} />
    </button>
  );
}

export function Section({ title, icon, children, open, badge }: { title: string; icon?: string; children: ReactNode; open?: boolean; badge?: ReactNode }) {
  return (
    <details className="section" open={open}>
      <summary>
        {icon && <span aria-hidden>{icon}</span>}
        <span>{title}</span>
        {badge}
        <span className="chev">
          <Icon name="chev" size={18} />
        </span>
      </summary>
      <div className="body">{children}</div>
    </details>
  );
}

export function Field({ label, value, children }: { label: string; value?: ReactNode; children: ReactNode }) {
  return (
    <div className="field">
      <div className="field-label">
        <span>{label}</span>
        {value != null && <b>{value}</b>}
      </div>
      {children}
    </div>
  );
}

export function Select<T extends string>({ label, value, options, onChange }: { label?: string; value: T; options: Opt<T>[]; onChange: (v: T) => void }) {
  const sel = (
    <select value={value} onChange={(e) => onChange(e.target.value as T)} aria-label={label}>
      {options.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </select>
  );
  return label ? <Field label={label}>{sel}</Field> : sel;
}

export function Slider({
  label,
  value,
  min,
  max,
  step = 0.01,
  onChange,
  format,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (v: number) => void;
  format?: (v: number) => string;
}) {
  // Valor local mientras se arrastra para no saturar el historial de cambios
  const [local, setLocal] = useState(value);
  const dragging = useRef(false);
  useEffect(() => {
    if (!dragging.current) setLocal(value);
  }, [value]);
  const commit = (v: number) => {
    dragging.current = false;
    if (v !== value) onChange(v);
  };
  return (
    <Field label={label} value={format ? format(local) : local.toFixed(step < 0.1 ? 2 : step < 1 ? 1 : 0)}>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={local}
        onPointerDown={() => (dragging.current = true)}
        onChange={(e) => {
          const v = Number(e.target.value);
          setLocal(v);
          if (!dragging.current) onChange(v);
        }}
        onPointerUp={(e) => commit(Number((e.target as HTMLInputElement).value))}
        onPointerCancel={(e) => commit(Number((e.target as HTMLInputElement).value))}
        onKeyUp={(e) => commit(Number((e.target as HTMLInputElement).value))}
      />
    </Field>
  );
}

export function Toggle({ label, checked, onChange, hint }: { label: string; checked: boolean; onChange: (v: boolean) => void; hint?: string }) {
  return (
    <label className="toggle">
      <span>
        {label}
        {hint && <div className="tiny muted">{hint}</div>}
      </span>
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span className="sw" />
    </label>
  );
}

export function Seg<T extends string>({ value, options, onChange }: { value: T; options: Opt<T>[]; onChange: (v: T) => void }) {
  return (
    <div className="seg" role="radiogroup">
      {options.map((o) => (
        <button key={o.value} className={o.value === value ? 'on' : ''} onClick={() => onChange(o.value)} role="radio" aria-checked={o.value === value}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function Chips<T extends string>({ values, options, onChange, single }: { values: T[]; options: Opt<T>[]; onChange: (v: T[]) => void; single?: boolean }) {
  return (
    <div className="chips">
      {options.map((o) => {
        const on = values.includes(o.value);
        return (
          <button
            key={o.value}
            className={'chip' + (on ? ' on' : '')}
            onClick={() => onChange(single ? [o.value] : on ? values.filter((v) => v !== o.value) : [...values, o.value])}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

/** Rejilla de opciones con emoji (escenarios, expresiones...). */
export function Tiles<T extends string>({ value, options, onChange }: { value: T; options: Opt<T>[]; onChange: (v: T) => void }) {
  return (
    <div className="tiles">
      {options.map((o) => {
        const m = o.label.match(/^(\p{Extended_Pictographic}️?|\S{1,2}️)\s*(.*)$/u);
        return (
          <button key={o.value} className={'tile' + (o.value === value ? ' on' : '')} onClick={() => onChange(o.value)}>
            {m ? (
              <>
                <span className="emo">{m[1]}</span>
                <span>{m[2]}</span>
              </>
            ) : (
              <span>{o.label}</span>
            )}
          </button>
        );
      })}
    </div>
  );
}

export function ColorField({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <div className="field">
      <div className="field-label">{label}</div>
      <input type="color" value={value} onChange={(e) => onChange(e.target.value)} aria-label={label} />
    </div>
  );
}

export function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [onClose]);
  return (
    <div className="modal-back" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-label={title}>
        <div className="row">
          <h2 className="grow" style={{ fontSize: 18 }}>
            {title}
          </h2>
          <IconButton icon="x" label="Cerrar" onClick={onClose} />
        </div>
        {children}
      </div>
    </div>
  );
}

export function Progress({ value }: { value: number }) {
  return (
    <div className="progress">
      <div style={{ width: `${Math.round(Math.max(0, Math.min(1, value)) * 100)}%` }} />
    </div>
  );
}

/** Botón que abre el selector de archivos del dispositivo. */
export function FileButton({ accept, label, icon = 'upload', onFile, className = 'btn', multiple }: { accept: string; label: string; icon?: string; onFile: (f: File[]) => void; className?: string; multiple?: boolean }) {
  const ref = useRef<HTMLInputElement>(null);
  return (
    <>
      <button className={className} onClick={() => ref.current?.click()}>
        <Icon name={icon} size={18} />
        {label}
      </button>
      <input
        ref={ref}
        type="file"
        accept={accept}
        multiple={multiple}
        hidden
        onChange={(e) => {
          const files = [...(e.target.files || [])];
          e.target.value = '';
          if (files.length) onFile(files);
        }}
      />
    </>
  );
}

export function useMedia(q: string) {
  const [m, setM] = useState(() => window.matchMedia(q).matches);
  useEffect(() => {
    const mq = window.matchMedia(q);
    const f = () => setM(mq.matches);
    mq.addEventListener('change', f);
    return () => mq.removeEventListener('change', f);
  }, [q]);
  return m;
}
