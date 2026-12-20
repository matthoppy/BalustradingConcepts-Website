import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { chipClass } from "@/lib/chipClass";
import type { ProductSystem } from "@/content/productPages";

/** Cards for each system, with filter buttons when there is more than one group. */
const SystemCards = ({ systems, initialGroup = null }: { systems: ProductSystem[]; initialGroup?: string | null }) => {
  const groups = [...new Set(systems.map((s) => s.group).filter((g): g is string => !!g))];
  const startGroup = initialGroup && groups.includes(initialGroup) ? initialGroup : null;
  const [group, setGroup] = useState<string | null>(startGroup);
  // Following a menu link to another filter on the same page.
  useEffect(() => setGroup(startGroup), [startGroup]);
  const shown = group ? systems.filter((s) => s.group === group) : systems;

  return (
    <>
      {groups.length > 1 && (
        <div className="flex flex-wrap justify-center gap-2 mb-8">
          <button type="button" className={chipClass(group === null)} onClick={() => setGroup(null)}>
            All
          </button>
          {groups.map((g) => (
            <button key={g} type="button" className={chipClass(group === g)} onClick={() => setGroup(g)}>
              {g}
            </button>
          ))}
        </div>
      )}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {shown.map((s) => (
          <article key={s.name} className="bg-card border border-border flex flex-col">
            {s.image && (
              <img src={s.image} alt={`${s.name} illustration`} loading="lazy" className="w-full aspect-video object-cover" />
            )}
            <div className="p-6">
              <h3 className="text-xl font-bold text-card-foreground mb-2">{s.name}</h3>
              <p className="text-muted-foreground text-sm mb-2">{s.look}</p>
              <p className="text-sm text-foreground">
                <span className="font-medium">Best for:</span> {s.bestFor}
              </p>
              {s.link && (
                <Link to={s.link.href} className="inline-block mt-3 text-sm font-medium text-primary hover:underline">
                  {s.link.label} →
                </Link>
              )}
            </div>
          </article>
        ))}
      </div>
    </>
  );
};

export default SystemCards;
