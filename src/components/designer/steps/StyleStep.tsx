import { canMix, glassThick, inStyle, isMixed, looksOf, metresText, sideStyles, styleById, stylesFor, tidy, withStyle, type BarrierDesign, type BarrierStyle, type Look, type Offered } from '@/barriers';
import { ArrowUp } from 'lucide-react';
import { Fragment, useEffect, useRef, useState, type MouseEvent } from 'react';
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
  /** Lights up a side's length in the drawing. */
  setActive: (key?: string) => void;
}

const letter = (i: number) => String.fromCharCode(65 + i);

const StyleStep = ({ design: d, offered, change, setActive }: Props) => {
  const mix = canMix(d);
  const each = sideStyles(d);
  /** The side being picked for, or every side when there isn't one. */
  const [chosen, setChosen] = useState<number | undefined>(() => (isMixed(d) ? 0 : undefined));
  const side = mix && chosen !== undefined && chosen < d.sides.length ? chosen : undefined;
  // Every side has a style, but when they differ there is none for the whole fence.
  const now = side !== undefined ? each[side]! : isMixed(d) ? undefined : d.style;
  useEffect(() => {
    setActive(side === undefined ? undefined : letter(side));
    return () => setActive(undefined);
  }, [side, setActive]);
  const stairs = !!(d.stairStart || d.stairEnd);
  const all = stylesFor(d, offered);
  const looks = d.project === 'balustrade' ? kindsOf(all) : looksOf(all);
  const look = looks.find((l) => l.styles.some((s) => s.id === (now ?? d.style))) ?? looks[0];
  const shown = look?.styles ?? [];
  const picked = shown.findIndex((s) => s.id === now);
  // The facts go under the picked one's row, and there are two to a row.
  const factsAfter = picked < 0 ? -1 : Math.min(picked | 1, shown.length - 1);
  const grid = useRef<HTMLDivElement>(null);
  const styles = useRef<HTMLDivElement>(null);
  const top = useRef<HTMLDivElement>(null);
  /** What was picked in each look, to go back to. */
  const last = useRef<Record<string, string>>({});
  const put = (id: string) => change(withStyle(d, id, side));
  const pick = (i: number) => {
    const card = grid.current?.querySelectorAll('label')[i];
    if (card) pickInPlace(card, () => put(shown[i]!.id));
  };
  const pickLook = (l: Look) => {
    if (look && now) last.current[look.id] = now;
    put(last.current[l.id] ?? l.styles[0]!.id);
  };
  /** After a tap on a look, even the one already picked, its styles come up. Moving through them with the keyboard stays put. */
  const bringUp = (e: MouseEvent) => {
    if (!e.detail || e.target instanceof HTMLInputElement) return;
    const wide = window.matchMedia?.('(min-width: 1024px)').matches;
    window.setTimeout(() => styles.current?.scrollIntoView({ block: wide ? 'nearest' : 'start', behavior: 'smooth' }));
  };
  /** What sets one glass style apart from the next, at the height and rail it would have here. */
  const thick = (id: string) => glassThick(tidy({ ...d, ...withStyle(d, id) }, offered));

  if (!look) return <p className="p-6 text-sm text-muted-foreground">There are no styles to pick for this yet. Go back and choose something else to build.</p>;
  return (
    <>
      <div ref={top} className="scroll-mt-[calc(6.5rem+max(34svh,230px))] lg:scroll-mt-0" />
      {mix && (
        <Section title="Which side?" hint={isMixed(d) ? undefined : 'Pick one style for the lot, or tap a side to give it its own.'}>
          <div className="flex flex-wrap gap-1.5 sm:gap-2" role="radiogroup" aria-label="Which side?">
            <Choice name="side" checked={side === undefined} onPick={() => setChosen(undefined)} className="min-h-[44px] items-center px-2.5 text-sm font-semibold sm:px-3">
              {/* On a phone four sides and this fit on one row. */}
              All{d.sides.length > 3 ? <span className="hidden sm:inline">&nbsp;sides</span> : ' sides'}
            </Choice>
            {d.sides.map((s, i) => (
              <Choice key={i} name="side" checked={side === i} onPick={() => setChosen(i)} className="min-h-[44px] items-center px-2.5 text-sm font-semibold sm:px-3">
                <span>
                  {letter(i)} <span className="font-normal text-muted-foreground">{metresText(s.lengthMm)}</span>
                </span>
              </Choice>
            ))}
          </div>
          {isMixed(d) && (
            <ul className="mt-2.5 flex flex-wrap gap-x-4 gap-y-0.5 text-sm" aria-label="The style on each side">
              {each.map((id, i) => (
                <li key={i} className={i === side ? 'font-semibold text-primary' : 'text-muted-foreground'}>
                  {letter(i)} {styleById(id)!.name}
                </li>
              ))}
            </ul>
          )}
        </Section>
      )}
      <Section
        title={side !== undefined ? `What look for side ${letter(side)}?` : isMixed(d) ? 'What look for every side?' : 'What look do you like?'}
        hint={side === undefined && isMixed(d) ? 'Tap one and every side changes to it.' : 'Tap one and it changes in the drawing.'}
      >
        <div className={`grid gap-2 ${looks.length > 4 ? 'grid-cols-3' : 'grid-cols-2'}`} role="radiogroup" aria-label="Look" onClick={bringUp}>
          {looks.map((l) => (
            <Choice key={l.id} name="look" checked={now !== undefined && l === look} onPick={() => pickLook(l)} className="flex-col">
              <img src={stylePicture(l.styles[0]!.id, d.project)} alt="" width={480} height={288} loading="lazy" className={`w-full bg-muted object-cover ${looks.length > 4 ? 'aspect-[5/3]' : 'aspect-[2/1]'}`} />
              <span className="px-2 pt-1.5 text-sm font-bold leading-tight">{l.name}</span>
              <span className="px-2 pb-2 pt-0.5 text-xs text-muted-foreground">{l.styles.length === 1 ? '1 style' : `${l.styles.length} styles`}</span>
            </Choice>
          ))}
        </div>
      </Section>
      {/* With every side picked and different styles on them there is no look to show, until one is tapped. */}
      {now !== undefined && (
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
                  <Choice name="style" checked={i === picked} onPick={() => pick(i)} className="flex-col">
                    <img src={stylePicture(s.id, d.project)} alt="" width={480} height={288} loading="lazy" className="aspect-[5/3] w-full bg-muted object-cover" />
                    {i === picked && <Tick />}
                    <span className="px-2.5 pt-2 text-sm font-bold leading-tight">{s.name}</span>
                    <span className="px-2.5 pb-2.5 pt-0.5 text-xs leading-snug text-muted-foreground">
                      {s.kind}
                      {thick(s.id) && <strong className="block font-semibold text-foreground">{thick(s.id)} glass</strong>}
                    </span>
                    {stairs && !s.stairs && <span className="-mt-1.5 px-2.5 pb-2.5 text-xs font-medium leading-snug text-primary">We’ll work out the stairs with you</span>}
                  </Choice>
                  {i === factsAfter && <StyleFacts design={inStyle(d, shown[picked]!)} style={shown[picked]!} />}
                </Fragment>
              ))}
            </div>
          </Section>
        </div>
      )}
    </>
  );
};

export default StyleStep;
