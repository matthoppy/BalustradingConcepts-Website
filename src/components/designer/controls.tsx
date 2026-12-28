/** The small pieces every step is made of. */
import type { Project } from '@/barriers';
import { useId, type ReactNode } from 'react';
import { Check, Minus, Plus } from 'lucide-react';

export const Section = ({ title, hint, children }: { title: string; hint?: ReactNode; children: ReactNode }) => (
  <section className="border-b border-border px-4 py-5 last:border-b-0 sm:px-6">
    <h2 className="text-base font-bold text-foreground">{title}</h2>
    {hint && <p className="mt-0.5 text-sm text-muted-foreground">{hint}</p>}
    <div className="mt-3">{children}</div>
  </section>
);

const picked = 'z-[1] border-primary bg-primary/5 ring-1 ring-primary';
const unpicked = 'border-border bg-background hover:border-primary';

/** One of several: a real radio button under whatever is drawn in it. */
export function Choice({
  name,
  checked,
  onPick,
  disabled,
  className = '',
  children,
}: {
  name: string;
  checked: boolean;
  onPick: () => void;
  disabled?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <label
      className={`relative flex border transition-colors focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-primary ${
        disabled ? 'cursor-not-allowed border-border bg-muted' : `cursor-pointer ${checked ? picked : unpicked}`
      } ${className}`}
    >
      <input type="radio" name={name} checked={checked} disabled={disabled} onChange={onPick} className="absolute h-px w-px opacity-0" />
      {children}
    </label>
  );
}

export const Tick = () => (
  <span className="absolute right-1.5 top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-primary text-primary-foreground shadow" aria-hidden="true">
    <Check className="h-4 w-4" strokeWidth={3} />
  </span>
);

/** A short row of words to pick from. */
export function Pills<T extends string>({ label, value, options, onPick, hideLabel }: { label: string; value: T; options: { value: T; name: string; disabled?: boolean }[]; onPick: (v: T) => void; hideLabel?: boolean }) {
  const name = useId();
  return (
    <fieldset className="min-w-0">
      <legend className={hideLabel ? 'sr-only' : 'mb-1.5 text-sm font-semibold text-foreground'}>{label}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => (
          <Choice key={o.value} name={name} checked={value === o.value} disabled={o.disabled} onPick={() => onPick(o.value)} className={`min-h-[44px] items-center px-3.5 text-sm font-medium ${o.disabled ? 'text-muted-foreground line-through' : ''}`}>
            {o.name}
          </Choice>
        ))}
      </div>
    </fieldset>
  );
}

export function Stepper({ label, value, min, max, step = 1, unit, onChange }: { label: string; value: number; min: number; max: number; step?: number; unit?: string; onChange: (n: number) => void }) {
  const set = (n: number) => onChange(Math.min(max, Math.max(min, n)));
  const button = 'flex h-11 w-11 shrink-0 items-center justify-center text-foreground hover:bg-muted disabled:text-muted-foreground/40';
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-sm font-semibold text-foreground">{label}</span>
      <div className="flex items-center border border-input bg-background">
        <button type="button" className={button} onClick={() => set(value - step)} disabled={value <= min} aria-label={`${label}: less`}>
          <Minus className="h-4 w-4" />
        </button>
        <output className="min-w-[4.5rem] text-center text-sm font-semibold tabular-nums" aria-live="polite">
          {value}
          {unit ? ` ${unit}` : ''}
        </output>
        <button type="button" className={button} onClick={() => set(value + step)} disabled={value >= max} aria-label={`${label}: more`}>
          <Plus className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

export const fieldClass = 'w-full min-w-0 border border-foreground/30 bg-card px-3 py-2.5 text-base outline-none transition-colors focus:border-primary focus:ring-1 focus:ring-primary';

/** A square button that filters a list. */
export const chipClass = (on: boolean): string =>
  `min-h-[44px] border px-3.5 text-sm font-medium transition-colors ${on ? 'border-primary bg-primary text-primary-foreground' : 'border-border bg-card text-foreground hover:border-primary'}`;

/** Drawn by the designer itself, in SetOut. */
const SAMPLES = import.meta.glob<string>('./samples/*.webp', { eager: true, query: '?url', import: 'default' });
export const pictureOf = (id: string): string | undefined => SAMPLES[`./samples/${id}.webp`];
/** A range as it looks for this kind of job: on a deck or wall, or standing on the ground. */
export const stylePicture = (id: string, project: Project): string | undefined => pictureOf(project === 'balustrade' ? id : `${id}-fence`);
