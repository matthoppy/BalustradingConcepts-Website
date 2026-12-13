import { topRails } from "@/content/topRails";

interface TopRailOptionsProps {
  codes: string[];
  heading?: string;
  intro?: string;
}

/** Close-up renders of the top rail (cap) profiles available for a system. */
const TopRailOptions = ({ codes, heading = "Top rail options", intro }: TopRailOptionsProps) => {
  const rails = topRails(codes);
  if (rails.length === 0) return null;
  return (
    <section id="top-rails" className="py-16 bg-muted/40">
      <div className="container mx-auto px-6">
        <h2 className="text-3xl font-bold mb-3">{heading}</h2>
        <p className="text-muted-foreground mb-8 max-w-3xl">
          {intro ??
            "The top rail is the part you see and touch most. Pick the profile that suits your home; every aluminium rail is powder coated to match the posts."}
        </p>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
          {rails.map((r) => (
            <article key={r.code} className="bg-background border border-border rounded-md overflow-hidden">
              <img
                src={r.image}
                alt={`${r.name} ${r.code} top rail profile, ${r.size} mm`}
                loading="lazy"
                width={600}
                height={400}
                className="w-full aspect-[3/2] object-cover"
              />
              <div className="p-4">
                <h3 className="font-bold">
                  {r.name} <span className="text-muted-foreground font-normal text-sm">({r.code})</span>
                </h3>
                <p className="text-sm text-primary font-medium mb-2">
                  {r.size} mm · {r.finish === "stainless" ? "316 stainless steel" : "Powder coated aluminium"}
                </p>
                <p className="text-sm text-muted-foreground">{r.description}</p>
              </div>
            </article>
          ))}
        </div>
        <p className="text-xs text-muted-foreground mt-6">
          Renders of each profile, not to scale with each other. Sizes are width x height. On stairs, a top rail
          that isn't a compliant handrail gets a separate handrail beside it.
        </p>
      </div>
    </section>
  );
};

export default TopRailOptions;
