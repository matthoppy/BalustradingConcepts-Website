import { useState } from "react";
import { UNEX_GROUP_LABEL, UNEX_SYSTEMS, type UnexGroup } from "@/data/unexRange";

const GROUPS = Object.keys(UNEX_GROUP_LABEL) as UnexGroup[];

const UnexRange = () => {
  const [group, setGroup] = useState<UnexGroup | "all">("all");
  const withPhoto = UNEX_SYSTEMS.filter((s) => s.image);
  const [pickedId, setPickedId] = useState(withPhoto.find((s) => s.id === "ascot")?.id ?? withPhoto[0]?.id);
  const picked = withPhoto.find((s) => s.id === pickedId);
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
        {picked && (
          <div className="mb-14" aria-label="See each style on the same house">
            <div className="flex flex-wrap justify-center gap-2 mb-4" role="tablist">
              {withPhoto.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  role="tab"
                  aria-selected={s.id === picked.id}
                  className={chip(s.id === picked.id)}
                  onClick={() => setPickedId(s.id)}
                >
                  {s.name.split(" & ")[0]}
                </button>
              ))}
            </div>
            <div className="relative max-w-5xl mx-auto border border-border bg-card overflow-hidden">
              {withPhoto.map((s) => (
                <img
                  key={s.id}
                  src={s.image}
                  alt={`${s.name} balustrade in black on a raised deck`}
                  className={`w-full aspect-video object-cover transition-opacity duration-300 ${s.id === picked.id ? "opacity-100" : "opacity-0 absolute inset-0"}`}
                  loading={s.id === picked.id ? "eager" : "lazy"}
                />
              ))}
              <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/75 to-transparent text-white p-4 sm:p-6">
                <p className="text-xl font-bold">{picked.name}</p>
                <p className="text-sm opacity-90">{picked.look}</p>
              </div>
            </div>
            <p className="text-center text-xs text-muted-foreground mt-2">
              Illustrations of each system in matt black. Every Unex powder coat colour is available.
            </p>
          </div>
        )}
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
              {s.image && (
                <button type="button" onClick={() => { setPickedId(s.id); document.getElementById("unex-range")?.scrollIntoView({ behavior: "smooth" }); }} aria-label={`Show ${s.name} on the house`}>
                  <img src={s.image} alt={`${s.name} balustrade`} className="w-full aspect-video object-cover" loading="lazy" />
                </button>
              )}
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
