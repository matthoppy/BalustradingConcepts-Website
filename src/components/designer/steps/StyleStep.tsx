import { stylesFor, SUPPLIERS, type BarrierDesign, type Offered, type StyleGroup, type SupplierId } from '@/barriers';
import { useState } from 'react';
import { UNEX_SYSTEMS, type UnexGroup } from '@/data/unexRange';
import { chipClass, Choice, Section, stylePicture, Tick } from '../controls';

/** The kinds of balustrade, as the Unex range is grouped on the balustrades page. */
const CATEGORIES: readonly { id: UnexGroup; name: string }[] = [
  { id: 'framed-glass', name: 'Framed glass' },
  { id: 'frameless', name: 'Frameless glass' },
  { id: 'framed', name: 'Framed aluminium' },
  { id: 'postless', name: 'Postless aluminium' },
];
const categoryOf = (styleId: string) => UNEX_SYSTEMS.find((s) => s.id === styleId)?.group;

interface Props {
  design: BarrierDesign;
  offered?: Offered;
  change: (next: Partial<BarrierDesign>) => void;
}

const StyleStep = ({ design: d, offered, change }: Props) => {
  const [supplier, setSupplier] = useState<SupplierId | 'all'>('all');
  const [group, setGroup] = useState<StyleGroup | 'all'>('all');
  const [category, setCategory] = useState<UnexGroup | 'all'>('all');
  const stairs = !!(d.stairStart || d.stairEnd);
  const all = stylesFor(d, offered);
  const balustrade = d.project === 'balustrade';
  const suppliers = SUPPLIERS.filter((x) => all.some((s) => s.supplier === x.id));
  const theirs = all.filter((s) => supplier === 'all' || s.supplier === supplier);
  const groups = (['Glass', 'Aluminium', 'Composite'] as const).filter((g) => theirs.some((s) => s.group === g));
  // A supplier may have none of the kind last asked for.
  const kind = group !== 'all' && groups.includes(group) ? group : 'all';
  const shown = balustrade ? all.filter((s) => category === 'all' || categoryOf(s.id) === category) : theirs.filter((s) => kind === 'all' || s.group === kind);
  const picked = all.find((s) => s.id === d.style);

  if (!all.length) return <p className="p-6 text-sm text-muted-foreground">There are no styles to pick for this yet. Go back and choose something else to build.</p>;
  return (
    <Section title="Pick a style" hint="Tap one and it changes in the drawing.">
      {balustrade ? (
        <div className="mb-3 flex flex-wrap gap-2" role="group" aria-label="Kind of balustrade">
          {[{ id: 'all' as const, name: 'All' }, ...CATEGORIES.filter((c) => all.some((s) => categoryOf(s.id) === c.id))].map((x) => (
            <button key={x.id} type="button" aria-pressed={category === x.id} onClick={() => setCategory(x.id)} className={chipClass(category === x.id)}>
              {x.name}
            </button>
          ))}
        </div>
      ) : (
        <div className="mb-2 flex flex-wrap gap-2" role="group" aria-label="Made by">
          {[{ id: 'all' as const, name: 'All' }, ...suppliers].map((x) => (
            <button key={x.id} type="button" aria-pressed={supplier === x.id} onClick={() => setSupplier(x.id)} className={chipClass(supplier === x.id)}>
              {x.name}
            </button>
          ))}
        </div>
      )}
      {!balustrade && groups.length > 1 && (
        <div className="mb-3 flex flex-wrap items-center gap-x-4 text-sm" role="group" aria-label="Made of">
          {[{ id: 'all' as const, name: 'Any material' }, ...groups.map((g) => ({ id: g, name: g }))].map((x) => (
            <button
              key={x.id}
              type="button"
              aria-pressed={kind === x.id}
              onClick={() => setGroup(x.id)}
              className={`min-h-[44px] border-b-2 font-semibold ${kind === x.id ? 'border-primary text-primary' : 'border-transparent text-muted-foreground hover:text-foreground'}`}
            >
              {x.name}
            </button>
          ))}
        </div>
      )}
      <div className="grid grid-cols-2 gap-3">
        {shown.map((s) => (
          <Choice key={s.id} name="style" checked={s.id === d.style} onPick={() => change({ style: s.id })} className="flex-col">
            <img src={stylePicture(s.id, d.project)} alt="" width={480} height={288} loading="lazy" className="aspect-[5/3] w-full bg-muted object-cover" />
            {s.id === d.style && <Tick />}
            <span className="px-2.5 pt-2 text-sm font-bold leading-tight">{s.name}</span>
            <span className="px-2.5 pb-2.5 pt-0.5 text-xs leading-snug text-muted-foreground">{s.kind}</span>
            {stairs && !s.stairs && <span className="-mt-1.5 px-2.5 pb-2.5 text-xs font-medium leading-snug text-primary">We’ll work out the stairs with you</span>}
          </Choice>
        ))}
      </div>
      {picked && (
        <p className="mt-4 text-sm" aria-live="polite">
          <strong>{picked.name}.</strong> {picked.look}
        </p>
      )}
    </Section>
  );
};

export default StyleStep;
