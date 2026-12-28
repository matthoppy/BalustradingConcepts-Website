import { Check } from "lucide-react";
import { isOther, otherName, withOther, type Design } from "@/data/designer/design";
import { finishesFor, GLASS_TYPES, HEIGHT_NOTE, styleById, SURFACES, type Fixing } from "@/data/designer/styles";
import { Choice, fieldClass, Pills, Section } from "../controls";

const FIXINGS: { id: Fixing; name: string; note: string }[] = [
  { id: "top", name: "On top", note: "Stands on the deck, just in from the edge" },
  { id: "side", name: "On the side", note: "Fixed to the outside face, so you keep the full deck" },
];

/** The deck edge cut through, with the post on top of it or on its face. */
const FixingArt = ({ side }: { side: boolean }) => (
  <svg viewBox="0 0 56 52" className="h-12 w-14 shrink-0" aria-hidden="true">
    <path d="M2 28H38V46H2Z" className="fill-muted-foreground/30" />
    {side ? <path d="M38 4h6v36h-6z" className="fill-foreground" /> : <path d="M26 4h6v21h5v3H21v-3h5z" className="fill-foreground" />}
  </svg>
);

const FinishStep = ({ design: d, change }: { design: Design; change: (next: Partial<Design>) => void }) => {
  const style = styleById(d.style)!;
  const finishes = finishesFor(style);
  const other = isOther(d.colour);
  const pool = d.project === "pool";
  return (
    <>
      <Section title={style.stainless ? "Metal finish" : "Colour"} hint={style.stainless ? "The fixings that hold the glass." : "Powder coated aluminium. Colours on a screen are a guide only."}>
        <div className="grid grid-cols-5 gap-x-2 gap-y-3">
          {finishes.map((f) => (
            <label key={f.name} className="group flex cursor-pointer flex-col items-center gap-1 text-center">
              <input type="radio" name="colour" className="peer sr-only" checked={d.colour === f.name} onChange={() => change({ colour: f.name })} />
              <span
                className="flex h-11 w-11 items-center justify-center rounded-full border border-black/20 ring-offset-2 peer-checked:ring-2 peer-checked:ring-primary peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-4 peer-focus-visible:outline-primary"
                style={{ background: f.metal ? `linear-gradient(135deg, #f4f6f7, ${f.hex} 45%, ${f.metal === "polished" ? "#8f979d" : "#a5abb0"})` : f.hex }}
              >
                {d.colour === f.name && <Check className={`h-5 w-5 ${["White", "Titania"].includes(f.name) || f.metal ? "text-foreground" : "text-white"}`} strokeWidth={3} aria-hidden="true" />}
              </span>
              <span className="text-xs leading-tight">{f.name}</span>
            </label>
          ))}
        </div>
        <label className="mt-4 flex min-h-[44px] cursor-pointer items-center gap-3 text-sm font-medium">
          <input type="radio" name="colour" checked={other} onChange={() => change({ colour: withOther("") })} className="h-5 w-5 accent-[hsl(var(--primary))]" />
          Another colour
        </label>
        {other && (
          <div className="mt-1">
            <input
              aria-label="Which colour?"
              placeholder="Which colour? Like Scoria, or match the joinery"
              maxLength={40}
              defaultValue={otherName(d.colour)}
              onChange={(e) => change({ colour: withOther(e.target.value) })}
              className={fieldClass}
            />
            <p className="mt-1 text-xs text-muted-foreground">The drawing shows it in grey. Most colours can be done, so ask.</p>
          </div>
        )}
      </Section>

      {style.group === "Glass" && (
        <Section title="Glass">
          <Pills label="Glass" hideLabel value={d.glass} options={GLASS_TYPES.map((g) => ({ value: g.id, name: g.name }))} onPick={(glass) => change({ glass })} />
          {style.rail === "optional" && (
            <div className="mt-4">
              <Pills
                label="Top rail"
                value={d.rail ? "yes" : "no"}
                options={[
                  { value: "yes", name: "Slim rail on the glass" },
                  { value: "no", name: "No rail" },
                ]}
                onPick={(v) => change({ rail: v === "yes" })}
              />
              <p className="mt-2 text-xs text-muted-foreground">Going without a rail needs a stronger type of glass. We'll tell you which.</p>
            </div>
          )}
        </Section>
      )}

      {style.heights.length > 1 && (
        <Section title="How high?" hint={pool ? undefined : "If you're not sure, leave it. We check the height with you."}>
          <div className="grid gap-2">
            {style.heights.map((h) => (
              <Choice key={h} name="height" checked={d.heightMm === h} onPick={() => change({ heightMm: h })} className="min-h-[48px] items-center gap-3 px-3 text-sm">
                <span className="w-20 shrink-0 font-bold">{h} mm</span>
                <span className="text-muted-foreground">{pool ? (h === 1200 ? "Standard pool fence height" : "Taller, for more privacy") : HEIGHT_NOTE[h]}</span>
              </Choice>
            ))}
          </div>
        </Section>
      )}

      {!pool && (
        <Section title="On top, or on the side?" hint={style.fixings.length === 1 ? `${style.name} only fixes one way.` : undefined}>
          <div className="grid gap-2">
            {FIXINGS.filter((f) => style.fixings.includes(f.id)).map((f) => (
              <Choice key={f.id} name="fixing" checked={d.fixing === f.id} onPick={() => change({ fixing: f.id })} className="items-center gap-3 p-3">
                <FixingArt side={f.id === "side"} />
                <span className="min-w-0">
                  <span className="block text-sm font-bold">{f.name}</span>
                  <span className="block text-sm leading-snug text-muted-foreground">{f.note}</span>
                </span>
              </Choice>
            ))}
          </div>
        </Section>
      )}

      <Section title={pool ? "What is the ground made of?" : "What is the deck made of?"}>
        <Pills label={pool ? "What is the ground made of?" : "What is the deck made of?"} hideLabel value={d.surface} options={SURFACES[d.project].map((s) => ({ value: s.id, name: s.name }))} onPick={(surface) => change({ surface })} />
      </Section>
    </>
  );
};

export default FinishStep;
