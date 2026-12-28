import { useEffect, useId, useState } from "react";
import { Plus, X } from "lucide-react";
import {
  DEFAULT_STAIR, hasExampleSizes, MAX_SIDES, metres, metresText, parseLength, SHAPES, shapeOf, STEP_LIMITS, TURNS, type Design, type GateSpot, type ShapeId, type Side, type Stair, type Turn,
} from "@/data/designer/design";
import { GATE_MM, layout } from "@/data/designer/layout";
import { stairSlopeMm } from "@/data/designer/summary";
import { styleById, type Project } from "@/data/designer/styles";
import { Choice, fieldClass, Pills, Section, Stepper, Tick } from "../controls";

const PROJECTS: { id: Project; name: string; for: string; image: string }[] = [
  { id: "balustrade", name: "Balustrade", for: "Decks, balconies and stairs", image: "/images/designer/siena.webp" },
  { id: "pool", name: "Pool fence", for: "With a self-closing gate", image: "/images/designer/pool-glass.webp" },
];

/** Each shape from above. The thick line is what gets built, the grey is the house side or the pool. */
const SHAPE_ART: Record<ShapeId, { line: string; area: string }> = {
  straight: { line: "M8 32H56", area: "M8 32H56V12H8Z" },
  corner: { line: "M8 36H54V10", area: "M8 36H54V10H8Z" },
  three: { line: "M10 10V36H54V10", area: "M10 10V36H54V10Z" },
  round: { line: "M8 8H56V38H8Z", area: "M8 8H56V38H8Z" },
};

const ShapeArt = ({ shape, on }: { shape: ShapeId; on: boolean }) => (
  <svg viewBox="0 0 64 46" className="h-11 w-16" aria-hidden="true">
    <path d={SHAPE_ART[shape].area} className="fill-muted-foreground/15" />
    <path d={SHAPE_ART[shape].line} fill="none" strokeWidth="4" strokeLinejoin="miter" className={on ? "stroke-primary" : "stroke-foreground"} />
  </svg>
);

interface Props {
  design: Design;
  change: (next: Partial<Design>) => void;
  switchProject: (p: Project) => void;
  active?: string;
  setActive: (key?: string) => void;
}

const SizeStep = ({ design: d, change, switchProject, active, setActive }: Props) => {
  const pool = d.project === "pool";
  const l = layout(d);
  const shape = shapeOf(d);
  const shapes: ShapeId[] = pool ? ["straight", "corner", "three", "round"] : ["straight", "corner", "three"];
  const setSide = (i: number, next: Partial<Side>) => change({ sides: d.sides.map((s, k) => (k === i ? { ...s, ...next } : s)) });
  const last = d.sides.length - 1;
  const canStairs = !!styleById(d.style)?.stairs;
  const example = hasExampleSizes(d);
  const letter = (i: number) => String.fromCharCode(65 + i);
  const noGate = pool && !d.sides.some((s) => s.gate);

  return (
    <>
      <Section title="What are you building?" hint="Put in your sizes, pick a style and colour, then send it to us for a price.">
        <div className="grid grid-cols-2 gap-3">
          {PROJECTS.map((p) => (
            <Choice key={p.id} name="project" checked={d.project === p.id} onPick={() => switchProject(p.id)} className="flex-col">
              <img src={p.image} alt="" width={480} height={288} className="aspect-[2/1] w-full object-cover lg:aspect-[5/3]" />
              {d.project === p.id && <Tick />}
              <span className="px-3 pt-2 text-sm font-bold">{p.name}</span>
              <span className="px-3 pb-2.5 text-xs text-muted-foreground">{p.for}</span>
            </Choice>
          ))}
        </div>
      </Section>

      <Section title="What shape is it?" hint={pool ? "Looking down from above. Pick the closest and change it below." : "Looking down from above, with the house at the back. Pick the closest and change it below."}>
        <div className={`grid gap-2 ${pool ? "grid-cols-4" : "grid-cols-3"}`}>
          {shapes.map((id) => (
            <Choice key={id} name="shape" checked={shape === id} onPick={() => change({ sides: SHAPES[id].sides(d.project), ...(id === "round" ? { stairStart: undefined, stairEnd: undefined } : {}) })} className="flex-col items-center px-1 py-2 text-center">
              <ShapeArt shape={id} on={shape === id} />
              <span className="mt-1 text-xs font-medium leading-tight">{id === "round" ? "All round" : SHAPES[id].name}</span>
            </Choice>
          ))}
        </div>
      </Section>

      <Section title="How long is each side?" hint={pool ? "Measure where the fence will go, corner to corner. Rough is fine." : "Measure along the edge, corner to corner, or to the house. Leave out any gap for stairs. Rough is fine."}>
        {example && <p className="mb-3 border-l-4 border-primary bg-primary/5 px-3 py-2 text-sm font-medium">The lengths below are examples. Type yours over them.</p>}
        <ol>
          {d.sides.map((s, i) => {
            const set = l.sides.find((x) => x.index === i)!;
            return (
              <li key={i}>
                <div className={`border p-3 transition-colors ${active === letter(i) ? "border-primary" : "border-border"}`}>
                  <LengthRow
                    letter={letter(i)}
                    mm={s.lengthMm}
                    example={example}
                    onChange={(lengthMm) => setSide(i, { lengthMm })}
                    onFocus={() => setActive(letter(i))}
                    onBlur={() => setActive(undefined)}
                    onRemove={d.sides.length > 1 ? () => change({ sides: d.sides.filter((_, k) => k !== i) }) : undefined}
                  />
                  {pool && (
                    <div className="mt-3">
                      <GatePick value={s.gate} letter={letter(i)} onPick={(gate) => setSide(i, { gate })} />
                      {set.gateTooTight && (
                        <p className="mt-2 text-sm font-medium text-destructive">
                          Side {letter(i)} is too short for a gate. It needs about {l.style.build === "miniposts" ? metres(GATE_MM.miniposts + 900) : metres(GATE_MM.fence + 350)} m.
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
        {l.missMm !== undefined && (
          <p role="status" className="mt-3 border-l-4 border-destructive bg-destructive/5 px-3 py-2 text-sm font-medium">
            This doesn't join up. There's a gap of {Math.round(l.missMm)} mm between the end of side {letter(last)} and the start of side A. Check the lengths, or tell us below what fills it.
          </p>
        )}
        {!pool && <p className="mt-3 text-sm text-muted-foreground">Where it stops, the drawing shows a wall of the house. If that end is open, add another side.</p>}
        {noGate && <p className="mt-3 border-l-4 border-primary bg-primary/5 px-3 py-2 text-sm">There's no gate yet. Pick where one goes on any side above, or leave it out if there's another way in.</p>}
        {d.sides.length < MAX_SIDES && (
          <button
            type="button"
            className="mt-3 inline-flex min-h-[44px] items-center gap-2 border border-dashed border-muted-foreground/60 px-4 text-sm font-semibold text-foreground hover:border-primary hover:text-primary"
            onClick={() => change({ sides: [...d.sides.slice(0, -1), { ...d.sides[last], turn: 90 }, { lengthMm: 2000, turn: 90 }] })}
          >
            <Plus className="h-4 w-4" aria-hidden="true" /> Add another side
          </button>
        )}
      </Section>

      {pool && !l.closed && (
        <Section title="What closes off the rest?" hint="A pool has to be fenced off the whole way round. This only covers the sides you've put in.">
          <Pills
            label="What closes off the rest?"
            hideLabel
            value={d.rest ?? "unsure"}
            options={[
              { value: "wall", name: "House or wall" },
              { value: "fence", name: "Another fence" },
              { value: "unsure", name: "Not sure yet" },
            ]}
            onPick={(v) => change({ rest: v === "unsure" ? undefined : v })}
          />
        </Section>
      )}

      {!pool && (
        <Section title="Any stairs?" hint="Leave this out if the balustrade doesn't go down any steps.">
          {!canStairs && (d.stairStart || d.stairEnd) && (
            <p className="mb-3 border-l-4 border-primary bg-primary/5 px-3 py-2 text-sm">
              We'll work out {l.style.name} down the stairs with you, so the drawing leaves it off them.
            </p>
          )}
          <div className="space-y-3">
            <StairPick where={`At the start of side A`} stair={d.stairStart} onChange={(stairStart) => change({ stairStart })} />
            <StairPick where={`At the end of side ${letter(last)}`} stair={d.stairEnd} onChange={(stairEnd) => change({ stairEnd })} />
          </div>
        </Section>
      )}
    </>
  );
};

function LengthRow({ letter, mm, example, onChange, onFocus, onBlur, onRemove }: { letter: string; mm: number; example: boolean; onChange: (mm: number) => void; onFocus: () => void; onBlur: () => void; onRemove?: () => void }) {
  const id = useId();
  const [text, setText] = useState(metres(mm));
  const [error, setError] = useState<string>();
  // The length can change from outside: a new shape, or going back.
  useEffect(() => {
    if (parseLength(text).mm !== mm) {
      setText(metres(mm));
      setError(undefined);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mm]);
  return (
    <div>
      <div className="flex items-center gap-3">
        <label htmlFor={id} className="flex shrink-0 items-center gap-2 text-sm font-semibold">
          <span aria-hidden="true" className="flex h-7 w-7 items-center justify-center bg-foreground text-sm font-bold text-background">{letter}</span>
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
            className={`${fieldClass} pr-10 ${example ? "italic text-muted-foreground" : "font-semibold"} ${error ? "border-destructive focus:border-destructive focus:ring-destructive" : ""}`}
            onFocus={(e) => {
              onFocus();
              e.target.select();
            }}
            onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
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
  90: ["M2 28H28V2", "L2 2Z"],
  45: ["M2 28H16L33 11", "V2H2Z"],
  0: ["M2 26H34", "V4H2Z"],
  [-45]: ["M2 12H16L33 29", "V2H2Z"],
  [-90]: ["M2 14H20V34", "H34V2H2Z"],
};
const CornerArt = ({ turn }: { turn: Turn }) => (
  <svg viewBox="0 0 36 36" className="h-9 w-9 shrink-0" aria-hidden="true">
    <path d={CORNER_ART[turn].join("")} className="fill-muted-foreground/20" />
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
      <select id={id} value={value} onChange={(e) => onPick(Number(e.target.value) as Turn)} className="min-h-[44px] min-w-0 flex-1 border border-input bg-background px-2 text-sm outline-none focus:border-primary focus:ring-1 focus:ring-primary">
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
  { value: "none", name: "No gate" },
  { value: "start", name: "Left" },
  { value: "middle", name: "Middle" },
  { value: "end", name: "Right" },
] as const;

const GatePick = ({ value, letter, onPick }: { value?: GateSpot; letter: string; onPick: (g?: GateSpot) => void }) => {
  const name = useId();
  return (
    <fieldset>
      <legend className="mb-1.5 text-sm text-muted-foreground">Gate on side {letter}, seen from outside</legend>
      <div className="grid grid-cols-[1.35fr_1fr_1.15fr_1fr]">
        {GATE_SPOTS.map((g) => (
          <Choice key={g.value} name={name} checked={(value ?? "none") === g.value} onPick={() => onPick(g.value === "none" ? undefined : g.value)} className="-ml-px min-h-[44px] items-center justify-center px-1 text-sm font-medium first:ml-0">
            {g.name}
          </Choice>
        ))}
      </div>
    </fieldset>
  );
};

function StairPick({ where, stair, onChange }: { where: string; stair?: Stair; onChange: (s?: Stair) => void }) {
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
        Count every step up, including the last one onto the deck. That one is the deck itself, so {stair.steps} steps up is {stair.steps - 1} treads in the drawing. This comes down {metresText(stair.steps * stair.riseMm)}, about {metresText(stairSlopeMm(stair))} along the slope.
      </p>
      <Pills
        label="Which way do they go?"
        value={stair.dir}
        options={[
          { value: "out", name: "Straight out" },
          { value: "along", name: "In line with the side" },
        ]}
        onPick={(dir) => set({ dir })}
      />
      <Pills
        label="Balustrade on"
        value={stair.both ? "both" : "one"}
        options={[
          { value: "one", name: "One side" },
          { value: "both", name: "Both sides" },
        ]}
        onPick={(v) => set({ both: v === "both" })}
      />
    </div>
  );
}

export default SizeStep;
