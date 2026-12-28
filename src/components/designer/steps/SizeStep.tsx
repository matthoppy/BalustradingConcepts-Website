import {
  DEFAULT_STAIR,
  GATE_MM,
  gateLimits,
  gatePieces,
  hasExampleSizes,
  layout,
  MAX_SIDES,
  metres,
  metresText,
  needsBarrier,
  parseLength,
  SHAPES,
  shapeOf,
  shapesFor,
  stairSlopeMm,
  STEP_LIMITS,
  stylesFor,
  TURNS,
  type BarrierDesign,
  type BesideGate,
  type GateSpot,
  type Offered,
  type Place,
  type Project,
  type ShapeId,
  type Side,
  type SideGate,
  type Stair,
  type Turn,
} from '@/barriers';
import { Plus, X } from 'lucide-react';
import { useId, useState } from 'react';
import { Choice, fieldClass, pictureOf, Pills, Section, Stepper, Tick } from '../controls';

const PROJECTS: { id: Project; name: string; for: string }[] = [
  { id: 'balustrade', name: 'Balustrade', for: 'Decks, balconies, stairs and walls' },
  { id: 'pool', name: 'Pool fence', for: 'With a self-closing gate' },
  { id: 'boundary', name: 'Boundary fence', for: 'Round your section' },
];
const PLACES: { value: Place; name: string }[] = [
  { value: 'deck', name: 'Deck or balcony' },
  { value: 'path', name: 'Retaining wall or path' },
];
const SHAPE_HINT: Record<Project, string> = {
  balustrade: 'Looking down from above, with the house at the back. Pick the closest and change it below.',
  pool: 'Looking down from above. Pick the closest and change it below.',
  boundary: 'Looking down from above, with your section shaded. Pick the closest and change it below.',
};
const LENGTH_HINT: Record<Project, string> = {
  balustrade: 'Measure along the edge, corner to corner, or to the house. Leave out any gap for stairs. Rough is fine.',
  pool: 'Measure where the fence will go, corner to corner. Rough is fine.',
  boundary: 'Measure where the fence will go, corner to corner, gates included. Rough is fine.',
};

/** Each shape from above. The thick line is what gets built, the grey is the house side or the pool. */
const SHAPE_ART: Record<ShapeId, { line: string; area: string }> = {
  straight: { line: 'M8 32H56', area: 'M8 32H56V12H8Z' },
  corner: { line: 'M8 36H54V10', area: 'M8 36H54V10H8Z' },
  three: { line: 'M10 10V36H54V10', area: 'M10 10V36H54V10Z' },
  round: { line: 'M8 8H56V38H8Z', area: 'M8 8H56V38H8Z' },
};

const ShapeArt = ({ shape, on }: { shape: ShapeId; on: boolean }) => (
  <svg viewBox="0 0 64 46" className="h-11 w-16" aria-hidden="true">
    <path d={SHAPE_ART[shape].area} className="fill-muted-foreground/15" />
    <path d={SHAPE_ART[shape].line} fill="none" strokeWidth="4" strokeLinejoin="miter" className={on ? 'stroke-primary' : 'stroke-foreground'} />
  </svg>
);

interface Props {
  design: BarrierDesign;
  /** What customers may pick. Left out for staff, who may pick anything. */
  offered?: Offered;
  change: (next: Partial<BarrierDesign>) => void;
  switchProject: (p: Project) => void;
  active?: string;
  setActive: (key?: string) => void;
}

const SizeStep = ({ design: d, offered, change, switchProject, active, setActive }: Props) => {
  const pool = d.project === 'pool';
  const balustrade = d.project === 'balustrade';
  const projects = PROJECTS.filter((p) => (['deck', 'path'] as const).some((place) => stylesFor({ project: p.id, place }, offered).length > 0));
  const places = PLACES.filter((p) => stylesFor({ project: 'balustrade', place: p.value }, offered).length > 0);
  const l = layout(d);
  const shape = shapeOf(d);
  const shapes = shapesFor(d.project);
  const setSide = (i: number, next: Partial<Side>) => change({ sides: d.sides.map((s, k) => (k === i ? { ...s, ...next } : s)) });
  const last = d.sides.length - 1;
  const canStairs = l.style.stairs;
  const example = hasExampleSizes(d);
  const letter = (i: number) => String.fromCharCode(65 + i);
  const noGate = pool && !d.sides.some((s) => s.gate);

  return (
    <>
      <Section title="What are you building?" hint="Put in your sizes, pick a style and colour, then send it to us for a price.">
        <div className={`grid gap-2 ${projects.length === 3 ? 'grid-cols-3' : 'grid-cols-2'}`}>
          {projects.map((p) => (
            <Choice key={p.id} name="project" checked={d.project === p.id} onPick={() => switchProject(p.id)} className="flex-col">
              <img src={pictureOf(`for-${p.id}`)} alt="" width={480} height={288} className="aspect-[5/3] w-full bg-muted object-cover" />
              {d.project === p.id && <Tick />}
              <span className="px-2 pt-2 text-sm font-bold leading-tight">{p.name}</span>
              <span className="px-2 pb-2.5 pt-0.5 text-xs leading-snug text-muted-foreground">{p.for}</span>
            </Choice>
          ))}
        </div>
        {balustrade && places.length > 1 && (
          <div className="mt-4">
            <Pills label="Where is it going?" value={d.place} options={places} onPick={(place) => change({ place })} />
          </div>
        )}
      </Section>

      <Section title="What shape is it?" hint={SHAPE_HINT[d.project]}>
        <div className={`grid gap-2 ${shapes.length === 4 ? 'grid-cols-4' : 'grid-cols-3'}`}>
          {shapes.map((id) => (
            <Choice
              key={id}
              name="shape"
              checked={shape === id}
              onPick={() => change({ sides: SHAPES[id].sides(d.project), ...(id === 'round' ? { stairStart: undefined, stairEnd: undefined } : {}) })}
              className="flex-col items-center px-1 py-2 text-center"
            >
              <ShapeArt shape={id} on={shape === id} />
              <span className="mt-1 text-xs font-medium leading-tight">{id === 'round' ? 'All round' : SHAPES[id].name}</span>
            </Choice>
          ))}
        </div>
      </Section>

      <Section title="How long is each side?" hint={LENGTH_HINT[d.project]}>
        {example && <p className="mb-3 border-l-4 border-primary bg-primary/5 px-3 py-2 text-sm font-medium">The lengths below are examples. Type yours over them.</p>}
        {d.sides.length < MAX_SIDES && <AddSide on="left" onAdd={() => change({ sides: [{ lengthMm: 2000, turn: 90 }, ...d.sides] })} />}
        <ol>
          {d.sides.map((s, i) => {
            const set = l.sides.find((x) => x.index === i)!;
            return (
              <li key={i}>
                <div className={`border p-3 transition-colors ${active === letter(i) ? 'border-primary' : 'border-border'}`}>
                  <LengthRow
                    letter={letter(i)}
                    mm={s.lengthMm}
                    example={example}
                    onChange={(lengthMm) => setSide(i, { lengthMm })}
                    onFocus={() => setActive(letter(i))}
                    onBlur={() => setActive(undefined)}
                    onRemove={d.sides.length > 1 ? () => change({ sides: d.sides.filter((_, k) => k !== i) }) : undefined}
                  />
                  {!balustrade && (
                    <div className="mt-3">
                      <GatePick value={s.gate?.at} letter={letter(i)} onPick={(at) => setSide(i, { gate: at && { at, wideMm: s.gate?.wideMm ?? GATE_MM } })} />
                      {s.gate && (
                        <GateSizes
                          key={d.project}
                          letter={letter(i)}
                          gate={s.gate}
                          lengthMm={s.lengthMm}
                          pieces={gatePieces(l, set)}
                          limits={gateLimits(l.style)}
                          onChange={(gate) => setSide(i, { gate })}
                          onFocus={() => setActive(letter(i))}
                          onBlur={() => setActive(undefined)}
                        />
                      )}
                      {set.gateNeedsMm && (
                        <p className="mt-2 text-sm font-medium text-destructive">
                          Side {letter(i)} is too short for this gate. It has to be at least {metres(Math.ceil(set.gateNeedsMm / 10) * 10)} m.
                        </p>
                      )}
                    </div>
                  )}
                </div>
                {i < last && <CornerPick from={letter(i)} to={letter(i + 1)} value={s.turn} onPick={(turn) => setSide(i, { turn })} />}
              </li>
            );
          })}
        </ol>
        {d.sides.length < MAX_SIDES && <AddSide on="right" onAdd={() => change({ sides: [...d.sides.slice(0, -1), { ...d.sides[last], turn: 90 }, { lengthMm: 2000, turn: 90 }] })} />}
        {l.missMm !== undefined && (
          <p role="status" className="mt-3 border-l-4 border-destructive bg-destructive/5 px-3 py-2 text-sm font-medium">
            This doesn’t join up. There’s a gap of {Math.round(l.missMm)} mm between the end of side {letter(last)} and the start of side A. Check the lengths, or tell us below what fills it.
          </p>
        )}
        {balustrade && <p className="mt-3 text-sm text-muted-foreground">Where it stops, the drawing shows a wall of the house. If that end is open, add another side.</p>}
        {noGate && (
          <p className="mt-3 border-l-4 border-primary bg-primary/5 px-3 py-2 text-sm">There’s no gate yet. Pick where one goes on any side above, or leave it out if there’s another way in.</p>
        )}
      </Section>

      {pool && !l.closed && (
        <Section title="What closes off the rest?" hint="A pool has to be fenced off the whole way round. This only covers the sides you’ve put in.">
          <Pills
            label="What closes off the rest?"
            hideLabel
            value={d.rest ?? 'unsure'}
            options={[
              { value: 'wall', name: 'House or wall' },
              { value: 'fence', name: 'Another fence' },
              { value: 'unsure', name: 'Not sure yet' },
            ]}
            onPick={(v) => change({ rest: v === 'unsure' ? undefined : v })}
          />
        </Section>
      )}

      {balustrade && (
        <Section title="Any stairs?" hint="Leave this out if the balustrade doesn’t go down any steps.">
          {!canStairs && (d.stairStart || d.stairEnd) && (
            <p className="mb-3 border-l-4 border-primary bg-primary/5 px-3 py-2 text-sm">The drawing shows how {l.style.name} could look down the stairs. We’ll work out the details with you.</p>
          )}
          <div className="space-y-3">
            <StairPick where={`At the start of side A`} stays="right" stair={d.stairStart} onChange={(stairStart) => change({ stairStart })} />
            <StairPick where={`At the end of side ${letter(last)}`} stays="left" stair={d.stairEnd} onChange={(stairEnd) => change({ stairEnd })} />
          </div>
        </Section>
      )}
    </>
  );
};

/** Sides run left to right, as seen from outside. */
const AddSide = ({ on, onAdd }: { on: 'left' | 'right'; onAdd: () => void }) => (
  <button
    type="button"
    className={`inline-flex min-h-[44px] items-center gap-2 border border-dashed border-muted-foreground/60 px-4 text-sm font-semibold text-foreground hover:border-primary hover:text-primary ${on === 'left' ? 'mb-3' : 'mt-3'}`}
    onClick={onAdd}
  >
    <Plus className="h-4 w-4" aria-hidden="true" /> Add a side on the {on}
  </button>
);

function LengthRow({
  letter,
  mm,
  example,
  onChange,
  onFocus,
  onBlur,
  onRemove,
}: {
  letter: string;
  mm: number;
  example: boolean;
  onChange: (mm: number) => void;
  onFocus: () => void;
  onBlur: () => void;
  onRemove?: () => void;
}) {
  const id = useId();
  const [text, setText] = useState(metres(mm));
  const [error, setError] = useState<string>();
  // The length can change from outside: a new shape, or going back.
  const [shown, setShown] = useState(mm);
  if (mm !== shown) {
    setShown(mm);
    if (parseLength(text).mm !== mm) {
      setText(metres(mm));
      setError(undefined);
    }
  }
  return (
    <div>
      <div className="flex items-center gap-3">
        <label htmlFor={id} className="flex shrink-0 items-center gap-2 text-sm font-semibold">
          <span aria-hidden="true" className="flex h-7 w-7 items-center justify-center bg-foreground text-sm font-bold text-background">
            {letter}
          </span>
          <span className="sr-only">Side {letter} length in metres</span>
        </label>
        <div className="relative min-w-0 flex-1">
          <input
            id={id}
            data-side={letter}
            inputMode="decimal"
            autoComplete="off"
            enterKeyHint="done"
            value={text}
            aria-invalid={!!error}
            aria-describedby={error ? `${id}-e` : undefined}
            className={`${fieldClass} pr-10 ${example ? 'italic text-muted-foreground' : 'font-semibold'} ${error ? 'border-destructive focus:border-destructive focus:ring-destructive' : ''}`}
            onFocus={(e) => {
              onFocus();
              e.target.select();
            }}
            onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
            onChange={(e) => {
              setText(e.target.value);
              const got = parseLength(e.target.value);
              if (got.mm) {
                setError(undefined);
                onChange(got.mm);
              }
            }}
            onBlur={() => {
              onBlur();
              const got = parseLength(text);
              setError(got.error);
              if (got.mm) setText(metres(got.mm));
            }}
          />
          <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-sm text-muted-foreground" aria-hidden="true">
            m
          </span>
        </div>
        {onRemove && (
          <button type="button" onClick={onRemove} aria-label={`Remove side ${letter}`} className="flex h-11 w-9 shrink-0 items-center justify-center text-muted-foreground hover:text-destructive">
            <X className="h-5 w-5" />
          </button>
        )}
      </div>
      {error && (
        <p id={`${id}-e`} className="mt-1.5 text-sm font-medium text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}

/** The corner from above, walking along the first side with the deck or pool on your left. */
const CORNER_ART: Record<Turn, [line: string, deck: string]> = {
  90: ['M2 28H28V2', 'L2 2Z'],
  45: ['M2 28H16L33 11', 'V2H2Z'],
  0: ['M2 26H34', 'V4H2Z'],
  [-45]: ['M2 12H16L33 29', 'V2H2Z'],
  [-90]: ['M2 14H20V34', 'H34V2H2Z'],
};
const CornerArt = ({ turn }: { turn: Turn }) => (
  <svg viewBox="0 0 36 36" className="h-9 w-9 shrink-0" aria-hidden="true">
    <path d={CORNER_ART[turn].join('')} className="fill-muted-foreground/20" />
    <path d={CORNER_ART[turn][0]} fill="none" strokeWidth="3.5" strokeLinejoin="round" className="stroke-foreground" />
  </svg>
);

const CornerPick = ({ from, to, value, onPick }: { from: string; to: string; value: Turn; onPick: (t: Turn) => void }) => {
  const id = useId();
  return (
    <div className="ml-6 flex items-center gap-3 border-l-2 border-foreground/70 py-2 pl-4">
      <label htmlFor={id} className="shrink-0 text-sm text-muted-foreground">
        {from} to {to}
      </label>
      <CornerArt turn={value} />
      <select
        id={id}
        value={value}
        onChange={(e) => onPick(Number(e.target.value) as Turn)}
        className="min-h-[44px] min-w-0 flex-1 border border-input bg-background px-2 text-sm outline-none focus:border-primary focus:ring-1 focus:ring-primary"
      >
        {TURNS.map((t) => (
          <option key={t.value} value={t.value}>
            {t.label}
          </option>
        ))}
      </select>
    </div>
  );
};

const GATE_SPOTS = [
  { value: 'none', name: 'No gate' },
  { value: 'start', name: 'Left' },
  { value: 'middle', name: 'Middle' },
  { value: 'end', name: 'Right' },
] as const;

const GatePick = ({ value, letter, onPick }: { value?: GateSpot | number; letter: string; onPick: (g?: GateSpot) => void }) => {
  const name = useId();
  return (
    <fieldset>
      <legend className="mb-1.5 text-sm text-muted-foreground">Gate on side {letter}, seen from outside</legend>
      <div className="grid grid-cols-[1.35fr_1fr_1.15fr_1fr]">
        {GATE_SPOTS.map((g) => (
          <Choice
            key={g.value}
            name={name}
            checked={(value ?? 'none') === g.value}
            onPick={() => onPick(g.value === 'none' ? undefined : g.value)}
            className="-ml-px min-h-[44px] items-center justify-center px-1 text-sm font-medium first:ml-0"
          >
            {g.name}
          </Choice>
        ))}
      </div>
    </fieldset>
  );
};

/** `stays` is the side, going up, that carries on from the balustrade along the deck. The other one can be left off. */
function StairPick({ where, stays, stair, onChange }: { where: string; stays: 'left' | 'right'; stair?: Stair; onChange: (s?: Stair) => void }) {
  if (!stair)
    return (
      <button
        type="button"
        onClick={() => onChange(DEFAULT_STAIR)}
        className="flex min-h-[44px] w-full items-center gap-2 border border-dashed border-muted-foreground/60 px-4 text-left text-sm font-semibold text-foreground hover:border-primary hover:text-primary"
      >
        <Plus className="h-4 w-4 shrink-0" aria-hidden="true" /> Add stairs {where.toLowerCase().replace(/side ([a-z])$/, (_, x) => `side ${x.toUpperCase()}`)}
      </button>
    );
  const set = (next: Partial<Stair>) => onChange({ ...stair, ...next });
  return (
    <div className="space-y-3 border border-border p-3">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold">{where}</h3>
        <button type="button" onClick={() => onChange(undefined)} className="-mr-1 flex h-11 items-center gap-1 px-1 text-sm text-muted-foreground hover:text-destructive">
          <X className="h-4 w-4" aria-hidden="true" /> Remove
        </button>
      </div>
      <Stepper label="How many steps up" value={stair.steps} min={STEP_LIMITS.steps[0]} max={STEP_LIMITS.steps[1]} onChange={(steps) => set({ steps })} />
      <Stepper label="How wide" value={stair.widthMm} min={STEP_LIMITS.widthMm[0]} max={STEP_LIMITS.widthMm[1]} step={100} unit="mm" onChange={(widthMm) => set({ widthMm })} />
      <Stepper label="Height of each step" value={stair.riseMm} min={STEP_LIMITS.riseMm[0]} max={STEP_LIMITS.riseMm[1]} step={5} unit="mm" onChange={(riseMm) => set({ riseMm })} />
      <Stepper label="Depth of each step" value={stair.goingMm} min={STEP_LIMITS.goingMm[0]} max={STEP_LIMITS.goingMm[1]} step={10} unit="mm" onChange={(goingMm) => set({ goingMm })} />
      <p className="text-sm text-muted-foreground">
        Count every step up, including the last one onto the deck. That one is the deck itself, so {stair.steps} steps up is {stair.steps - 1} treads in the drawing. This comes down{' '}
        {metresText(stair.steps * stair.riseMm)}. The balustrade is about {metresText(stairSlopeMm(stair))} long{stair.both ? ' each side' : ''}.
      </p>
      <Pills
        label="Which way do they go?"
        value={stair.dir}
        options={[
          { value: 'out', name: 'Straight out' },
          { value: 'along', name: 'In line with the side' },
        ]}
        onPick={(dir) => set({ dir })}
      />
      <Pills
        label="Balustrade on, as you go up"
        value={stair.both ? 'both' : 'one'}
        options={[
          { value: 'both', name: 'Both sides' },
          { value: 'one', name: stays === 'left' ? 'Left only' : 'Right only' },
        ]}
        onPick={(v) => set({ both: v === 'both' })}
      />
      {!stair.both && needsBarrier(stair) && (
        <p role="status" className="border-l-4 border-primary bg-primary/5 px-3 py-2 text-sm">
          These stairs come down {metresText(stair.steps * stair.riseMm)}. With a fall of 1 m or more, the {stays === 'left' ? 'right' : 'left'} side needs a balustrade too, unless there’s a wall there.
        </p>
      )}
    </div>
  );
}

export default SizeStep;

/** A size in millimetres, taken when they leave the box: the boxes beside it move with it. */
const MmBox = ({ id, label, name, mm, onSet, onFocus, onBlur }: { id: string; label: string; name: string; mm: number; onSet: (mm: number) => void; onFocus: () => void; onBlur: () => void }) => {
  const [typed, setTyped] = useState<string>();
  return (
    <div className="min-w-0">
      <label htmlFor={id} className="mb-1 block text-xs font-semibold">
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          data-side={name}
          inputMode="decimal"
          autoComplete="off"
          enterKeyHint="done"
          value={typed ?? String(mm)}
          className={`${fieldClass} pl-2.5 pr-9 font-semibold tabular-nums`}
          onFocus={(e) => {
            onFocus();
            e.target.select();
          }}
          onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
          onChange={(e) => setTyped(e.target.value)}
          onBlur={() => {
            onBlur();
            const got = typed === undefined ? undefined : parseLength(typed, true).mm;
            setTyped(undefined);
            if (got !== undefined && got !== mm) onSet(got);
          }}
        />
        <span className="pointer-events-none absolute inset-y-0 right-2 flex items-center text-xs text-muted-foreground" aria-hidden="true">
          mm
        </span>
      </div>
    </div>
  );
};

/** What is each side of a gate. The side stays as long as it was measured: moving one size moves the gate. */
const GateSizes = ({
  letter,
  gate,
  lengthMm,
  pieces,
  limits,
  onChange,
  onFocus,
  onBlur,
}: {
  letter: string;
  gate: SideGate;
  lengthMm: number;
  pieces: ReturnType<typeof gatePieces>;
  limits: readonly [number, number];
  onChange: (g: SideGate) => void;
  onFocus: () => void;
  onBlur: () => void;
}) => {
  const id = useId();
  const [note, setNote] = useState<string>();
  /** What was last typed beside the gate. There may be no room for it, or only for a sliver. */
  const [typed, setTyped] = useState<{ at: number; of: 'left' | 'right'; mm: number }>();
  const move = (of: 'left' | 'right', mm: number) => {
    const at = Math.max(0, Math.min(lengthMm, of === 'left' ? mm : lengthMm - gate.wideMm - mm));
    onChange({ ...gate, at });
    setTyped({ at, of, mm });
    setNote(undefined);
  };
  const widen = (mm: number) => {
    const wideMm = Math.min(limits[1], Math.max(limits[0], mm));
    onChange({ ...gate, wideMm });
    setTyped(undefined);
    setNote(wideMm === mm ? undefined : `Gates in this style go from ${limits[0]} to ${limits[1]} mm wide.`);
  };
  const got = typed && typed.at === gate.at ? pieces?.[typed.of].mm : undefined;
  const says = note ?? (got !== undefined && Math.abs(got - typed!.mm) > 1 ? `${typed!.mm} mm doesn’t fit. The closest is ${got} mm.` : undefined);
  const box = { onFocus, onBlur };
  const panels = (p: BesideGate) => (p.panels ? (p.panels === 1 ? `1 panel, ${p.eachMm}` : `${p.panels} panels, ${p.eachMm} each`) : 'Just the post');
  return (
    <div className="mt-3">
      <div className="grid grid-cols-3 gap-2">
        {pieces ? <MmBox id={`${id}-l`} label="Left of gate" name={`${letter}-left`} mm={pieces.left.mm} onSet={(mm) => move('left', mm)} {...box} /> : <span />}
        <MmBox id={`${id}-g`} label="Gate opening" name={`${letter}-gate`} mm={gate.wideMm} onSet={widen} {...box} />
        {pieces && <MmBox id={`${id}-r`} label="Right of gate" name={`${letter}-right`} mm={pieces.right.mm} onSet={(mm) => move('right', mm)} {...box} />}
      </div>
      {pieces && (
        <>
          <div className="mt-1.5 grid grid-cols-3 gap-2 text-xs text-muted-foreground">
            <p>{panels(pieces.left)}</p>
            <p />
            <p>{panels(pieces.right)}</p>
          </div>
          <p className="mt-2 border-t border-border pt-2 text-sm">
            Total <strong className="tabular-nums">{lengthMm} mm</strong>, the whole of side {letter}
          </p>
        </>
      )}
      {says && (
        <p role="status" className="mt-1.5 text-sm font-medium text-destructive">
          {says}
        </p>
      )}
    </div>
  );
};
