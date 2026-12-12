import { useState } from "react";
import { UNEX_GROUP_LABEL, UNEX_SYSTEMS, type UnexGroup } from "@/data/unexRange";

const GROUPS = Object.keys(UNEX_GROUP_LABEL) as UnexGroup[];

const UnexRange = () => {
  const [group, setGroup] = useState<UnexGroup | "all">("all");
  const shown = group === "all" ? UNEX_SYSTEMS : UNEX_SYSTEMS.filter((s) => s.group === group);
  const chip = (active: boolean) =>
    `px-4 py-2 text-sm font-medium border transition-colors ${active ? "bg-primary text-primary-foreground border-primary" : "bg-background text-foreground border-border hover:border-primary"}`;

  return (
    <section id="unex-range" className="py-16 bg-muted/40">
      <div className="container mx-auto px-6">
        <div className="text-center mb-10">
          <h2 className="text-3xl sm:text-4xl font-bold text-foreground mb-4 uppercase">Our Unex Range</h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            As a Unex authorised fabricator we build and install these aluminium balustrade systems, powder coated in
            the Unex colour range and engineered to the NZ Building Code.
          </p>
        </div>
        <div className="flex flex-wrap justify-center gap-2 mb-8">
          <button type="button" className={chip(group === "all")} onClick={() => setGroup("all")}>
            All
          </button>
          {GROUPS.map((g) => (
            <button key={g} type="button" className={chip(group === g)} onClick={() => setGroup(g)}>
              {UNEX_GROUP_LABEL[g]}
            </button>
          ))}
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {shown.map((s) => (
            <article key={s.id} className="bg-card border border-border flex flex-col">
              {s.image && <img src={s.image} alt={`${s.name} balustrade`} className="w-full aspect-[4/3] object-cover" loading="lazy" />}
              <div className="p-6">
                <p className="text-xs uppercase tracking-wider text-muted-foreground mb-1">{UNEX_GROUP_LABEL[s.group]}</p>
                <h3 className="text-xl font-bold text-card-foreground mb-2">{s.name}</h3>
                <p className="text-muted-foreground text-sm mb-2">{s.look}</p>
                <p className="text-sm text-foreground">
                  <span className="font-medium">Best for:</span> {s.bestFor}
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};

export default UnexRange;
