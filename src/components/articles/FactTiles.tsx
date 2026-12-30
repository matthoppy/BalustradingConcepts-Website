import { keepUnits, type Fact } from "@/content/articles/types";

/** The numbers that matter, two across on a phone and one row on a desktop. */
const FactTiles = ({ facts, className = "" }: { facts: Fact[]; className?: string }) => (
  <dl className={`grid grid-cols-2 gap-px border border-border bg-border ${facts.length === 3 ? "md:grid-cols-3" : "md:grid-cols-4"} ${className}`}>
    {facts.map((f, i) => (
      <div key={f.label} className={`flex flex-col bg-background p-4 sm:p-5 ${facts.length === 3 && i === 2 ? "col-span-2 md:col-span-1" : ""}`}>
        <dt className="order-2 mt-1 text-sm leading-snug text-muted-foreground">{keepUnits(f.label)}</dt>
        <dd className="order-1 font-display text-xl font-bold leading-tight text-primary sm:text-2xl">{keepUnits(f.value)}</dd>
      </div>
    ))}
  </dl>
);

export default FactTiles;
