import { useEffect, useRef, useState } from 'react';
import { useStudio } from '../../store/studio';
import type { Action, CharacterDef, CharacterProfile, Expression, Species } from '../../types';
import { drawStickman, blinkAt } from '../../engine/stickman';
import { computePose } from '../../engine/poses';
import { ACTIONS, AGES, BOTTOMS, ERAS, EXPRESSIONS, EXTRAS, FACES, GENDERS, HAIRS, HATS, NECKS, TOPS } from '../../data/options';
import { ANIMALS, ROLE_LABELS, ageFromYears, applyProfile, defaultProfile, lookEdited } from '../../story/characters';
import { ColorField, Field, Icon, IconButton, Section, Select, Slider, Tiles, Toggle } from '../components';
import { makeCharacter } from '../../data/defaults';

const RANDOM_COLORS = ['#2563eb', '#16a34a', '#dc2626', '#9333ea', '#f97316', '#0891b2', '#db2777', '#facc15', '#1f2937', '#78350f', '#f5f5f4', '#0f766e'];
const pick = <T,>(a: readonly T[]) => a[Math.floor(Math.random() * a.length)];
const ROLE_OPTIONS = Object.entries(ROLE_LABELS).map(([value, label]) => ({ value, label }));
const SPECIES_OPTIONS = ANIMALS.map((a) => ({ value: a.id, label: a.label }));

/** Describe en palabras los detalles que la historia dio del personaje. */
function traitText(traits: string[]): string {
  const lab = (list: { value: string; label: string }[], v: string) => list.find((o) => o.value === v)?.label.replace(/^\S+\s/, (m) => (/\p{Extended_Pictographic}/u.test(m) ? '' : m)).toLowerCase();
  const out: string[] = [];
  for (const t of traits) {
    const [k, v] = t.split(':');
    const txt =
      k === 'top' ? lab(TOPS, v) : k === 'bottom' ? lab(BOTTOMS, v) : k === 'hat' ? lab(HATS, v) : k === 'face' ? lab(FACES, v) : k === 'neck' ? lab(NECKS, v) : k === 'extra' ? lab(EXTRAS, v) : k === 'hair' ? 'pelo ' + lab(HAIRS, v) : k === 'hairColor' ? 'color de pelo' : k === 'height' ? (v === '+' ? 'alto' : 'bajito') : k === 'build' ? 'corpulento' : k === 'clima' ? (v === 'frio' ? 'ropa de abrigo' : 'ropa de verano') : null;
    if (txt && !out.includes(txt)) out.push(txt);
  }
  return out.join(', ');
}

function drawChar(c: HTMLCanvasElement, def: CharacterDef, expression: Expression, action: Action, t: number, talk: number) {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const w = c.clientWidth || c.width;
  const h = c.clientHeight || c.height;
  if (c.width !== Math.round(w * dpr)) {
    c.width = Math.round(w * dpr);
    c.height = Math.round(h * dpr);
  }
  const ctx = c.getContext('2d')!;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, c.width, c.height);
  ctx.scale(dpr, dpr);
  // Suelo
  const g = ctx.createRadialGradient(w / 2, h * 0.95, 2, w / 2, h * 0.95, w * 0.3);
  g.addColorStop(0, 'rgba(0,0,0,0.45)');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, h * 0.88, w, h * 0.12);
  const pxH = h * 0.8 * def.height;
  drawStickman(ctx, def, w / 2, h * 0.95, pxH, {
    expression,
    pose: computePose(action, t, 0.5, 3, t),
    facing: 1,
    style: useStudio.getState().project?.settings.look.charStyle ?? 'cartoon',
    talkOpen: talk,
    blink: blinkAt(t, 7),
    emote: 'ninguno',
    emoteT: 1,
    time: t,
  });
}

function CharThumb({ def }: { def: CharacterDef }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const style = useStudio((s) => s.project?.settings.look.charStyle);
  useEffect(() => {
    if (ref.current) drawChar(ref.current, def, 'feliz', 'quieto', 0.4, 0);
  }, [def, style]);
  return <canvas ref={ref} width={90} height={120} aria-hidden />;
}

function Stage({ def }: { def: CharacterDef }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [expr, setExpr] = useState<Expression>('feliz');
  const [action, setAction] = useState<Action>('hablar');
  const defRef = useRef(def);
  defRef.current = def;
  useEffect(() => {
    let raf = 0;
    const t0 = performance.now();
    const loop = () => {
      const t = (performance.now() - t0) / 1000;
      const talk = action === 'hablar' ? Math.max(0, Math.sin(t * 11) * 0.5 + Math.sin(t * 7.3) * 0.3) : 0;
      if (ref.current) drawChar(ref.current, defRef.current, expr, action, t, talk);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [expr, action]);
  return (
    <div className="col">
      <div className="char-stage">
        <canvas ref={ref} width={220} height={300} aria-label={`Vista previa de ${def.name}`} />
      </div>
      <div className="grid2">
        <Select label="Probar expresión" value={expr} options={EXPRESSIONS} onChange={setExpr} />
        <Select label="Probar acción" value={action} options={ACTIONS} onChange={setAction} />
      </div>
    </div>
  );
}

export function CharactersTab() {
  const project = useStudio((s) => s.project)!;
  const st = useStudio.getState();
  const [sel, setSel] = useState<string | null>(project.characters[0]?.id ?? null);
  const def = project.characters.find((c) => c.id === sel) ?? project.characters[0];
  const up = (fn: (c: CharacterDef) => void) => def && st.updateCharacter(def.id, fn);
  const uses = def ? project.scenes.filter((s) => s.actors.some((a) => a.characterId === def.id)).length : 0;

  return (
    <div className="content-inner">
      <div className="card col">
        <div className="row">
          <h2 className="grow" style={{ fontSize: 17 }}>
            Reparto
          </h2>
          <button className="btn small primary" onClick={() => setSel(st.addCharacter())}>
            <Icon name="plus" size={16} /> Nuevo
          </button>
        </div>
        <div className="char-grid">
          {project.characters.map((c) => (
            <button key={c.id} className={'char-card' + (c.id === def?.id ? ' on' : '')} onClick={() => setSel(c.id)}>
              <CharThumb def={c} />
              <span>{c.name}</span>
            </button>
          ))}
        </div>
      </div>

      {def && (
        <>
          <div className="scene-head">
            <input className="grow name-input" value={def.name} onChange={(e) => up((c) => void (c.name = e.target.value))} aria-label="Nombre del personaje" />
            <IconButton
              icon="dice"
              label="Aspecto aleatorio"
              onClick={() =>
                up((c) => {
                  // Con ficha: otra variante que respeta género, edad, profesión y época
                  if (c.profile) {
                    Object.assign(c, applyProfile(c, c.profile, Math.floor(Math.random() * 1000)));
                    return;
                  }
                  const r = makeCharacter({
                    top: pick(TOPS).value,
                    topColor: pick(RANDOM_COLORS),
                    bottom: pick(BOTTOMS).value,
                    bottomColor: pick(RANDOM_COLORS),
                    hair: pick(HAIRS).value,
                    hairColor: pick(['#2b1d14', '#111111', '#a16207', '#facc15', '#7c2d12', '#9ca3af']),
                    hat: Math.random() < 0.35 ? pick(HATS).value : 'ninguno',
                    hatColor: pick(RANDOM_COLORS),
                    face: Math.random() < 0.4 ? pick(FACES).value : 'ninguno',
                    neck: Math.random() < 0.3 ? pick(NECKS).value : 'ninguno',
                    shoes: Math.random() < 0.7,
                    height: 0.9 + Math.random() * 0.2,
                  });
                  Object.assign(c, { ...r, id: c.id, name: c.name });
                })
              }
            />
            <IconButton
              icon="copy"
              label="Duplicar personaje"
              onClick={() => {
                const id = st.addCharacter();
                st.updateCharacter(id, (c) => Object.assign(c, { ...def, id, name: def.name + ' (copia)' }));
                setSel(id);
              }}
            />
            <IconButton
              icon="trash"
              label="Eliminar personaje"
              disabled={project.characters.length <= 1}
              onClick={() => {
                if (confirm(uses ? `${def.name} aparece en ${uses} escena(s). ¿Eliminarlo de todas?` : `¿Eliminar a ${def.name}?`)) {
                  st.deleteCharacter(def.id);
                  setSel(null);
                }
              }}
            />
          </div>
          <Stage def={def} />
          <div className="tiny muted center">Aparece en {uses} escena(s). Las expresiones y acciones se eligen en cada escena.</div>

          <ProfileSection def={def} index={project.characters.indexOf(def)} onChange={(fn) => up(fn)} />

          <Section title="Ropa" icon="👕">
            <Field label="Parte de arriba">
              <Tiles value={def.top} options={TOPS} onChange={(v) => up((c) => void (c.top = v))} />
            </Field>
            {def.top !== 'ninguno' && <ColorField label="Color de arriba" value={def.topColor} onChange={(v) => up((c) => void (c.topColor = v))} />}
            <Field label="Parte de abajo">
              <Tiles value={def.bottom} options={BOTTOMS} onChange={(v) => up((c) => void (c.bottom = v))} />
            </Field>
            {def.bottom !== 'ninguno' && <ColorField label="Color de abajo" value={def.bottomColor} onChange={(v) => up((c) => void (c.bottomColor = v))} />}
            <Toggle label="Zapatos" checked={def.shoes} onChange={(v) => up((c) => void (c.shoes = v))} />
            {def.shoes && <ColorField label="Color de zapatos" value={def.shoesColor} onChange={(v) => up((c) => void (c.shoesColor = v))} />}
          </Section>

          <Section title="Pelo y sombrero" icon="💇">
            <Field label="Peinado">
              <Tiles value={def.hair} options={HAIRS} onChange={(v) => up((c) => void (c.hair = v))} />
            </Field>
            {def.hair !== 'ninguno' && <ColorField label="Color de pelo" value={def.hairColor} onChange={(v) => up((c) => void (c.hairColor = v))} />}
            <Field label="Sombrero">
              <Tiles value={def.hat} options={HATS} onChange={(v) => up((c) => void (c.hat = v))} />
            </Field>
            {def.hat !== 'ninguno' && <ColorField label="Color del sombrero" value={def.hatColor} onChange={(v) => up((c) => void (c.hatColor = v))} />}
          </Section>

          <Section title="Accesorios" icon="🕶️">
            <Field label="Cara">
              <Tiles value={def.face} options={FACES} onChange={(v) => up((c) => void (c.face = v))} />
            </Field>
            <Field label="Cuello">
              <Tiles value={def.neck} options={NECKS} onChange={(v) => up((c) => void (c.neck = v))} />
            </Field>
            {def.neck !== 'ninguno' && <ColorField label="Color del cuello" value={def.neckColor} onChange={(v) => up((c) => void (c.neckColor = v))} />}
            <Field label="Extra">
              <Tiles value={def.extra} options={EXTRAS} onChange={(v) => up((c) => void (c.extra = v))} />
            </Field>
            {def.extra !== 'ninguno' && <ColorField label="Color del extra" value={def.extraColor} onChange={(v) => up((c) => void (c.extraColor = v))} />}
          </Section>

          <Section title="Cuerpo" icon="📏">
            <Slider label="Altura" value={def.height} min={0.75} max={1.25} step={0.01} format={(v) => Math.round(v * 100) + '%'} onChange={(v) => up((c) => void (c.height = v))} />
            <Slider label="Grosor del trazo" value={def.build} min={0.7} max={1.5} step={0.01} format={(v) => Math.round(v * 100) + '%'} onChange={(v) => up((c) => void (c.build = v))} />
            <Slider label="Tamaño de la cabeza" value={def.headSize} min={0.8} max={1.3} step={0.01} format={(v) => Math.round(v * 100) + '%'} onChange={(v) => up((c) => void (c.headSize = v))} />
            <div className="grid2">
              <ColorField label="Color de la cabeza" value={def.skinColor} onChange={(v) => up((c) => void (c.skinColor = v))} />
              <ColorField label="Color del trazo" value={def.lineColor} onChange={(v) => up((c) => void (c.lineColor = v))} />
            </div>
            <Toggle label="Mejillas sonrojadas" checked={def.cheeks} onChange={(v) => up((c) => void (c.cheeks = v))} />
          </Section>
        </>
      )}
    </div>
  );
}

function ProfileSection({ def, index, onChange }: { def: CharacterDef; index: number; onChange: (fn: (c: CharacterDef) => void) => void }) {
  const prof = def.profile ?? defaultProfile();
  const edited = !def.profile || lookEdited(def);
  const set = (patch: Partial<CharacterProfile>) =>
    onChange((c) => {
      const next: CharacterProfile = { ...(c.profile ?? defaultProfile()), ...patch, auto: false };
      // Si el aspecto no se ha retocado a mano, se rediseña al momento según la ficha
      if (c.profile && !lookEdited(c)) Object.assign(c, applyProfile(c, next, index));
      else c.profile = { ...next, lookSig: c.profile?.lookSig ?? null };
    });
  const traits = traitText(prof.traits);
  const species = (prof.traits.find((x) => x.startsWith('especie:'))?.slice(8) as Species | undefined) ?? def.species ?? 'humano';
  const setSpecies = (v: Species) =>
    onChange((c) => {
      const base = c.profile ?? defaultProfile();
      const next: CharacterProfile = { ...base, traits: [...base.traits.filter((x) => !x.startsWith('especie:')), ...(v === 'humano' ? [] : [`especie:${v}`])], auto: false };
      if (c.profile && !lookEdited(c)) Object.assign(c, applyProfile(c, next, index));
      else {
        // aspecto retocado a mano: solo cambia el tipo (orejas, hocico, cola); los colores se respetan
        c.profile = { ...next, lookSig: c.profile?.lookSig ?? null };
        c.species = v === 'humano' ? undefined : v;
      }
    });
  return (
    <Section title="Ficha del personaje" icon="🪪" open badge={def.profile?.auto ? <span className="tiny muted">según la historia</span> : undefined}>
      <Select label="Tipo (persona o animal)" value={species} options={SPECIES_OPTIONS} onChange={(v) => setSpecies(v as Species)} />
      <div className="grid2">
        <Select label="Género" value={prof.gender} options={GENDERS} onChange={(v) => set({ gender: v })} />
        <Select label="Edad" value={prof.age} options={AGES} onChange={(v) => set({ age: v, years: null })} />
      </div>
      <div className="grid2">
        <Select label="Profesión o papel" value={ROLE_LABELS[prof.role] ? prof.role : 'civil'} options={ROLE_OPTIONS} onChange={(v) => set({ role: v })} />
        <Select label="Época" value={prof.era} options={ERAS} onChange={(v) => set({ era: v })} />
      </div>
      <div className="grid2">
        <Field label="Años (opcional)">
          <input
            type="number"
            inputMode="numeric"
            min={0}
            max={120}
            value={prof.years ?? ''}
            onChange={(e) => {
              const y = e.target.value === '' ? null : Math.max(0, Math.min(120, Math.round(+e.target.value)));
              set(y === null ? { years: null } : { years: y, age: ageFromYears(y) });
            }}
            aria-label="Años"
          />
        </Field>
        {(prof.role === 'soldado' || prof.role === 'oficial') && <Toggle label="Bando enemigo" checked={prof.enemy} onChange={(v) => set({ enemy: v })} hint="Uniforme de otro color" />}
      </div>
      {traits && <div className="tiny muted">La historia dice: {traits}.</div>}
      <button
        className="btn small"
        onClick={() => onChange((c) => Object.assign(c, applyProfile(c, { ...(c.profile ?? defaultProfile()), traits: prof.traits }, index)))}
      >
        Aplicar aspecto según la ficha
      </button>
      <div className="tiny muted">
        {edited
          ? 'Has retocado el aspecto a mano: se respeta aunque vuelvas a crear las escenas. Pulsa el botón para rediseñarlo según la ficha.'
          : 'Este diseño se usa igual en todas las escenas. Si cambias la ficha, el aspecto se adapta solo.'}
      </div>
    </Section>
  );
}
