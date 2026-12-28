import { useState } from "react";
import type { Design } from "@/data/designer/design";
import { stylesFor, type StyleGroup } from "@/data/designer/styles";
import { Choice, Section, Tick } from "../controls";
import { chipClass } from "@/lib/chipClass";

const StyleStep = ({ design: d, change }: { design: Design; change: (next: Partial<Design>) => void }) => {
  const [group, setGroup] = useState<StyleGroup | "All">("All");
  const stairs = !!(d.stairStart || d.stairEnd);
  const all = stylesFor(d.project);
  const shown = all.filter((s) => group === "All" || s.group === group);
  const picked = all.find((s) => s.id === d.style)!;
  return (
    <Section title="Pick a style" hint="Tap one and it changes in the drawing.">
      <div className="mb-3 flex gap-2" role="group" aria-label="Show">
        {(["All", "Glass", "Aluminium"] as const).map((g) => (
          <button key={g} type="button" aria-pressed={group === g} onClick={() => setGroup(g)} className={`${chipClass(group === g)} min-h-[44px]`}>
            {g}
          </button>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-3">
        {shown.map((s) => (
            <Choice key={s.id} name="style" checked={s.id === d.style} onPick={() => change({ style: s.id })} className="flex-col">
              <img src={s.image} alt="" width={480} height={288} loading="lazy" className="aspect-[5/3] w-full object-cover" />
              {s.id === d.style && <Tick />}
              <span className="px-2.5 pt-2 text-sm font-bold leading-tight">{s.name}</span>
              <span className="px-2.5 pb-2.5 pt-0.5 text-xs leading-snug text-muted-foreground">{s.kind}</span>
              {stairs && !s.stairs && <span className="-mt-1.5 px-2.5 pb-2.5 text-xs font-medium leading-snug text-primary">We'll work out the stairs with you</span>}
            </Choice>
        ))}
      </div>
      <p className="mt-4 text-sm" aria-live="polite">
        <strong>{picked.name}.</strong> {picked.look}
      </p>
    </Section>
  );
};

export default StyleStep;
