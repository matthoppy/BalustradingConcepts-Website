/** What the picked style is made of, in the row under its picture. */
import { fenceFacts, styleFacts, type BarrierDesign, type BarrierStyle } from '@/barriers';
import { flushSync } from 'react-dom';

const StyleFacts = ({ design, style }: { design: BarrierDesign; style: BarrierStyle }) => (
  <div data-facts="" className="col-span-2 scroll-mb-20 border-l-4 border-primary bg-muted/60 px-3.5 py-2.5 text-sm lg:scroll-mb-4">
    <p>
      <strong>{style.name}.</strong> {style.look}
    </p>
    <dl className="mt-1.5 grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-0.5 empty:hidden">
      {[...styleFacts(design), ...fenceFacts(design, style)].map(([label, value]) => (
        <div key={label} className="contents">
          <dt className="text-muted-foreground">{label}</dt>
          <dd className="font-medium text-foreground">{value}</dd>
        </div>
      ))}
    </dl>
  </div>
);

/** What scrolls: the choices beside the drawing on a desktop, the whole page on a phone. */
const scroller = (el: Element): Element | Window => {
  for (let box = el.parentElement; box && box !== document.body; box = box.parentElement) {
    if (box.scrollHeight > box.clientHeight && /auto|scroll/.test(getComputedStyle(box).overflowY)) return box;
  }
  return window;
};

/** Picks a style with its card staying put under the finger while the facts move to its row, then brings the facts into view. */
export function pickInPlace(card: Element, pick: () => void): void {
  const before = card.getBoundingClientRect().top;
  flushSync(pick);
  const moved = card.getBoundingClientRect().top - before;
  if (moved) scroller(card).scrollBy({ top: moved, behavior: 'instant' });
  card.parentElement?.querySelector('[data-facts]')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
}

export default StyleFacts;
