import { glassThick, looksOf, stylesFor, tidy, type BarrierDesign, type BarrierStyle, type Look, type Offered } from '@/barriers';
import { ArrowUp } from 'lucide-react';
import { Fragment, useRef, type MouseEvent } from 'react';
import { Choice, Section, stylePicture, Tick } from '../controls';
import StyleFacts, { pickInPlace } from '../StyleFacts';

/** Balustrades go by the kinds the company calls them, as the balustrades page does. */
function kindsOf(styles: readonly BarrierStyle[]): Look[] {
  const looks = looksOf(styles);
  const glass = looks.filter((l) => ['framed-glass', 'frameless'].includes(l.id));
  const rest = styles.filter((s) => !glass.some((l) => l.styles.includes(s)));
  const postless = (s: BarrierStyle) => s.build === 'fins';
  return [
    ...glass,
    { id: 'framed', name: 'Framed aluminium', styles: rest.filter((s) => !postless(s)) },
    { id: 'postless', name: 'Postless aluminium', styles: rest.filter(postless) },
  ].filter((l) => l.styles.length);
}

interface Props {
  design: BarrierDesign;
  offered?: Offered;
  change: (next: Partial<BarrierDesign>) => void;
}

const StyleStep = ({ design: d, offered, change }: Props) => {
  const stairs = !!(d.stairStart || d.stairEnd);
  const all = stylesFor(d, offered);
  const looks = d.project === 'balustrade' ? kindsOf(all) : looksOf(all);
  const look = looks.find((l) => l.styles.some((s) => s.id === d.style)) ?? looks[0];
  const shown = look?.styles ?? [];
  const picked = shown.findIndex((s) => s.id === d.style);
  // The facts go under the picked one's row, and there are two to a row.
  const factsAfter = picked < 0 ? -1 : Math.min(picked | 1, shown.length - 1);
  const grid = useRef<HTMLDivElement>(null);
  const styles = useRef<HTMLDivElement>(null);
  const top = useRef<HTMLDivElement>(null);
  /** What was picked in each look, to go back to. */
  const last = useRef<Record<string, string>>({});
  const pick = (i: number) => {
    const card = grid.current?.querySelectorAll('label')[i];
    if (card) pickInPlace(card, () => change({ style: shown[i]!.id }));
  };
  const pickLook = (l: Look) => {
    if (look) last.current[look.id] = d.style;
    change({ style: last.current[l.id] ?? l.styles[0]!.id });
  };
  /** After a tap on a look, even the one already picked, its styles come up. Moving through them with the keyboard stays put. */
  const bringUp = (e: MouseEvent) => {
    if (!e.detail || e.target instanceof HTMLInputElement) return;
    const wide = window.matchMedia?.('(min-width: 1024px)').matches;
    window.setTimeout(() => styles.current?.scrollIntoView({ block: wide ? 'nearest' : 'start', behavior: 'smooth' }));
  };
  /** What sets one glass style apart from the next, at the height and rail it would have here. */
  const thick = (id: string) => glassThick(tidy({ ...d, style: id }, offered));

  if (!look) return <p className="p-6 text-sm text-muted-foreground">There are no styles to pick for this yet. Go back and choose something else to build.</p>;
  return (
    <>
      <div ref={top} className="scroll-mt-[calc(6.5rem+max(34svh,230px))] lg:scroll-mt-0" />
      <Section title="What look do you like?" hint="Tap one and it changes in the drawing.">
        <div className={`grid gap-2 ${looks.length > 4 ? 'grid-cols-3' : 'grid-cols-2'}`} role="radiogroup" aria-label="Look" onClick={bringUp}>
          {looks.map((l) => (
            <Choice key={l.id} name="look" checked={l === look} onPick={() => pickLook(l)} className="flex-col">
              <img src={stylePicture(l.styles[0]!.id, d.project)} alt="" width={480} height={288} loading="lazy" className={`w-full bg-muted object-cover ${looks.length > 4 ? 'aspect-[5/3]' : 'aspect-[2/1]'}`} />
              <span className="px-2 pt-1.5 text-sm font-bold leading-tight">{l.name}</span>
              <span className="px-2 pb-2 pt-0.5 text-xs text-muted-foreground">{l.styles.length === 1 ? '1 style' : `${l.styles.length} styles`}</span>
            </Choice>
          ))}
        </div>
      </Section>
      <div ref={styles} className="scroll-mt-[calc(6.5rem+max(34svh,230px))] lg:scroll-mt-0">
        <Section
          title={look.name}
          hint={shown.length > 1 ? `${shown.length} styles. Tap one to see it and what it’s made of.` : undefined}
          aside={
            looks.length > 1 && (
              <button type="button" className="-my-2.5 -mr-2 inline-flex min-h-[44px] shrink-0 items-center gap-1 px-2 text-sm font-semibold text-primary" onClick={() => top.current?.scrollIntoView({ behavior: 'smooth' })}>
                <ArrowUp className="h-4 w-4" aria-hidden="true" /> Other looks
              </button>
            )
          }
        >
          <div ref={grid} className="grid grid-cols-2 gap-3 [overflow-anchor:none]" role="radiogroup" aria-label={look.name}>
            {shown.map((s, i) => (
              <Fragment key={s.id}>
                <Choice name="style" checked={s.id === d.style} onPick={() => pick(i)} className="flex-col">
                  <img src={stylePicture(s.id, d.project)} alt="" width={480} height={288} loading="lazy" className="aspect-[5/3] w-full bg-muted object-cover" />
                  {s.id === d.style && <Tick />}
                  <span className="px-2.5 pt-2 text-sm font-bold leading-tight">{s.name}</span>
                  <span className="px-2.5 pb-2.5 pt-0.5 text-xs leading-snug text-muted-foreground">
                    {s.kind}
                    {thick(s.id) && <strong className="block font-semibold text-foreground">{thick(s.id)} glass</strong>}
                  </span>
                  {stairs && !s.stairs && <span className="-mt-1.5 px-2.5 pb-2.5 text-xs font-medium leading-snug text-primary">We’ll work out the stairs with you</span>}
                </Choice>
                {i === factsAfter && <StyleFacts design={d} style={shown[picked]!} />}
              </Fragment>
            ))}
          </div>
        </Section>
      </div>
    </>
  );
};

export default StyleStep;
