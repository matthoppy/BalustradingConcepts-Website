import { useState } from "react";
import StyleSwitcher from "@/components/StyleSwitcher";
import { chipClass } from "@/lib/chipClass";
import { UNEX_GROUP_LABEL, UNEX_SYSTEMS, unexLabel, type UnexGroup } from "@/data/unexRange";

const GROUPS = (Object.keys(UNEX_GROUP_LABEL) as UnexGroup[]).filter((g) => UNEX_SYSTEMS.some((s) => s.group === g));

const UnexRange = () => {
  const [group, setGroup] = useState<UnexGroup | "all">("all");
  const withPhoto = UNEX_SYSTEMS.filter((s) => s.image);
  const [pickedId, setPickedId] = useState(withPhoto.find((s) => s.id === "ascot")?.id ?? withPhoto[0]?.id);
  const picked = withPhoto.find((s) => s.id === pickedId);
  const shown = group === "all" ? UNEX_SYSTEMS : UNEX_SYSTEMS.filter((s) => s.group === group);

  return (
    <section id="unex-range" className="py-16 bg-muted/40">
      <div className="container mx-auto px-6">
        <div className="text-center mb-10">
          <h2 className="text-3xl sm:text-4xl font-bold text-foreground mb-4 uppercase">The Unex Range</h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            As a Unex authorised fabricator we build and install these aluminium balustrade systems, powder coated in
            the Unex colour range and engineered to the NZ Building Code. Alongside them we install Juralco Edgetec
            Matador mini post glass.
          </p>
        </div>
        {picked && (
          <StyleSwitcher
            styles={withPhoto.map((s) => ({
              id: s.id,
              name: s.name,
              label: unexLabel(s),
              caption: s.look,
              image: s.image as string,
              alt: `${s.brand ?? "Unex"} ${unexLabel(s)} in black on a raised deck`,
            }))}
            pickedId={picked.id}
            onPick={setPickedId}
            note="Illustrations of each system in matt black. Every Unex powder coat colour is available."
          />
        )}
        <div className="flex flex-wrap justify-center gap-2 mb-8">
          <button type="button" className={chipClass(group === "all")} onClick={() => setGroup("all")}>
            All
          </button>
          {GROUPS.map((g) => (
            <button key={g} type="button" className={chipClass(group === g)} onClick={() => setGroup(g)}>
              {UNEX_GROUP_LABEL[g]}
            </button>
          ))}
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {shown.map((s) => (
            <article key={s.id} className="bg-card border border-border flex flex-col">
              {s.image && (
                <button type="button" onClick={() => { setPickedId(s.id); document.getElementById("unex-range")?.scrollIntoView({ behavior: "smooth" }); }} aria-label={`Show ${s.name} on the house`}>
                  <img src={s.image} alt={`${s.brand ?? "Unex"} ${unexLabel(s)}`} className="w-full aspect-video object-cover" loading="lazy" />
                </button>
              )}
              <div className="p-6">
                <h3 className="text-xl font-bold text-card-foreground mb-2">{unexLabel(s)}</h3>
                {s.brand && <p className="text-xs uppercase tracking-wide text-muted-foreground mb-2">{s.brand}</p>}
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
