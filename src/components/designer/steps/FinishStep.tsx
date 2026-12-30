import {
  centresFor,
  colourLead,
  finishesFor,
  fixingsFor,
  glassesFor,
  glassMake,
  GLASS_TYPES,
  heightsFor,
  HEIGHT_NOTES,
  inStyle,
  isMixed,
  isOther,
  layout,
  LIFT_MM,
  liftOf,
  otherName,
  sidesIn,
  stylesIn,
  surfacesFor,
  topMm,
  useOf,
  withOther,
  type BarrierDesign,
} from '@/barriers';
import { Check } from 'lucide-react';
import { Choice, fieldClass, Pills, Section } from '../controls';

const FIXINGS: { id: BarrierDesign['fixing']; name: string; note: string }[] = [
  { id: 'top', name: 'On top', note: 'Stands on it, just in from the edge' },
  { id: 'side', name: 'On the side', note: 'Fixed to the outside face, so you keep the full width' },
];

/** The deck edge cut through, with the post on top of it or on its face. */
const FixingArt = ({ side }: { side: boolean }) => (
  <svg viewBox="0 0 56 52" className="h-12 w-14 shrink-0" aria-hidden="true">
    <path d="M2 28H38V46H2Z" className="fill-muted-foreground/30" />
    {side ? <path d="M38 4h6v36h-6z" className="fill-foreground" /> : <path d="M26 4h6v21h5v3H21v-3h5z" className="fill-foreground" />}
  </svg>
);

const FinishStep = ({ design: d, change }: { design: BarrierDesign; change: (next: Partial<BarrierDesign>) => void }) => {
  const styles = stylesIn(d);
  // The colour is for the powder coated sides, where some are.
  const style = colourLead(styles);
  const finishes = finishesFor(style);
  const other = isOther(d.colour);
  const heights = heightsFor(styles, useOf(d));
  const fixings = fixingsFor(style.uses[useOf(d)]!);
  const stainless = style.finishes === 'stainless';
  const composite = style.finishes === 'composite';
  const glazed = styles.filter((s) => s.group === 'Glass');
  const makes = glazed.map((s) => glassMake(inStyle(d, s)));
  const make = makes.every((m) => m === makes[0]) ? makes[0] : undefined;
  const glasses = GLASS_TYPES.filter((g) => glazed.every((s) => glassesFor(inStyle(d, s)).includes(g)));
  const mixed = isMixed(d);
  /** Kept in only some colours. */
  const stocked = styles.filter((s) => s.finishes === 'powder' && s.stock && !s.stock.includes(d.colour));
  /** What some sides have instead of the colour picked. */
  const instead = styles.flatMap((s) => (inStyle(d, s).colour === d.colour ? [] : [`${s.name} doesn’t come in it, so that’s shown in ${inStyle(d, s).colour.toLowerCase()}.`]));
  const bare = style.rail === 'optional' && d.rail ? glassMake({ ...d, rail: false }) : undefined;
  const onDeck = d.project === 'balustrade' && d.place === 'deck';
  const ground = onDeck ? 'What is the deck made of?' : 'What is the ground made of?';
  const heightNote = (h: number): string | undefined => {
    if (liftOf({ project: d.project, heightMm: h })) return `Set ${LIFT_MM} up, so it finishes at ${topMm({ project: d.project, heightMm: h })}`;
    if (d.project === 'balustrade') return HEIGHT_NOTES[h];
    if (d.project === 'pool') return h === 1200 ? 'Standard pool fence height' : 'Taller, for more privacy';
    return h >= 1800 ? 'Full height, for privacy' : undefined;
  };
  return (
    <>
      <Section
        title={stainless ? 'Metal finish' : 'Colour'}
        hint={
          stainless
            ? 'The fixings that hold the glass.'
            : composite
              ? 'The colour goes right through the board. Colours on a screen are a guide only.'
              : `Powder coated aluminium${mixed ? ', the same on every side that comes in it' : ''}. Colours on a screen are a guide only.`
        }
      >
        <div className="grid grid-cols-5 gap-x-2 gap-y-3">
          {finishes.map((f) => (
            <label key={f.name} className="group flex cursor-pointer flex-col items-center gap-1 text-center">
              <input type="radio" name="colour" className="peer sr-only" checked={d.colour === f.name} onChange={() => change({ colour: f.name })} />
              <span
                className="flex h-11 w-11 items-center justify-center rounded-full border border-black/20 ring-offset-2 peer-checked:ring-2 peer-checked:ring-primary peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-4 peer-focus-visible:outline-primary"
                style={{ background: f.metal ? `linear-gradient(135deg, #f4f6f7, ${f.hex} 45%, ${f.metal === 'polished' ? '#8f979d' : '#a5abb0'})` : f.hex }}
              >
                {d.colour === f.name && <Check className={`h-5 w-5 ${['White', 'Titania'].includes(f.name) || f.metal ? 'text-foreground' : 'text-white'}`} strokeWidth={3} aria-hidden="true" />}
              </span>
              <span className="text-xs leading-tight">{f.name}</span>
            </label>
          ))}
        </div>
        {!composite && (
          <>
            <label className="mt-4 flex min-h-[44px] cursor-pointer items-center gap-3 text-sm font-medium">
              <input type="radio" name="colour" checked={other} onChange={() => change({ colour: withOther('') })} className="h-5 w-5 accent-[hsl(var(--primary))]" />
              Another colour
            </label>
            {other && (
              <div className="mt-1">
                <input
                  aria-label="Which colour?"
                  placeholder="Which colour? Like Scoria, or match the joinery"
                  maxLength={40}
                  defaultValue={otherName(d.colour)}
                  onChange={(e) => change({ colour: withOther(e.target.value) })}
                  className={fieldClass}
                />
                <p className="mt-1 text-xs text-muted-foreground">The drawing shows it in grey. Most colours can be done, so ask.</p>
              </div>
            )}
          </>
        )}
        {stocked.map((s) => (
          <p key={s.id} className="mt-2 text-sm text-muted-foreground">
            {s.name} is kept in {s.stock!.join(' and ')}. Other colours are made to order, so they take longer.
          </p>
        ))}
        {instead.length > 0 && <p className="mt-2 text-sm text-muted-foreground">{instead.join(' ')}</p>}
      </Section>

      {glazed.length > 0 && (
        <Section title="Glass" hint={glazed.length < styles.length ? `For ${sidesIn(layout(d), glazed)}.` : undefined}>
          <Pills label="Glass" hideLabel value={d.glass} options={GLASS_TYPES.map((g) => ({ value: g.id, name: g.name, disabled: !glasses.includes(g) }))} onPick={(glass) => change({ glass })} />
          {style.rail === 'optional' && (
            <div className="mt-4">
              <Pills
                label="Top rail"
                value={d.rail ? 'yes' : 'no'}
                options={[
                  { value: 'yes', name: 'Slim rail on the glass' },
                  { value: 'no', name: 'No rail' },
                ]}
                onPick={(v) => change({ rail: v === 'yes' })}
              />
            </div>
          )}
          {make && (
            <p className="mt-2 text-sm text-muted-foreground">
              {mixed ? 'It is' : 'This one takes'} {make}
              {glasses.length < GLASS_TYPES.length && ', which we do in clear only'}.{bare && ` Without a rail it needs ${bare}.`}
            </p>
          )}
        </Section>
      )}

      {heights.length > 1 && (
        <Section title="How high?" hint={d.project === 'balustrade' ? 'If you’re not sure, leave it. We check the height with you.' : undefined}>
          <div className="grid gap-2">
            {heights.map((h) => (
              <Choice key={h} name="height" checked={d.heightMm === h} onPick={() => change({ heightMm: h })} className="min-h-[48px] items-center gap-3 px-3 text-sm">
                <span className="w-20 shrink-0 font-bold">{h} mm</span>
                <span className="text-muted-foreground">{heightNote(h)}</span>
              </Choice>
            ))}
          </div>
        </Section>
      )}

      {d.project === 'balustrade' && d.surface !== 'lawn' && (
        <Section title="On top, or on the side?" hint={fixings.length === 1 ? `${style.name} only fixes one way.` : undefined}>
          <div className="grid gap-2">
            {FIXINGS.filter((f) => fixings.includes(f.id)).map((f) => (
              <Choice key={f.id} name="fixing" checked={d.fixing === f.id} onPick={() => change({ fixing: f.id })} className="items-center gap-3 p-3">
                <FixingArt side={f.id === 'side'} />
                <span className="min-w-0">
                  <span className="block text-sm font-bold">{f.name}</span>
                  <span className="block text-sm leading-snug text-muted-foreground">{f.note}</span>
                </span>
              </Choice>
            ))}
          </div>
        </Section>
      )}

      <Section title={ground}>
        <Pills
          label={ground}
          hideLabel
          value={d.surface}
          options={surfacesFor(d)
            .filter((s) => styles.every((x) => centresFor(x, { ...d, surface: s.id }) !== undefined))
            .map((s) => ({ value: s.id, name: s.name }))}
          onPick={(surface) => change({ surface })}
        />
      </Section>
    </>
  );
};

export default FinishStep;
