import { chipClass } from "@/lib/chipClass";

export interface SwitcherStyle {
  id: string;
  /** Short name on the button. */
  name: string;
  /** Full title shown over the photo. */
  label: string;
  caption: string;
  image: string;
  alt: string;
}

interface Props {
  styles: SwitcherStyle[];
  pickedId: string;
  onPick: (id: string) => void;
  note: string;
}

/** One house, one photo per style: the buttons above the photo swap the style. */
const StyleSwitcher = ({ styles, pickedId, onPick, note }: Props) => {
  const picked = styles.find((s) => s.id === pickedId) ?? styles[0];
  if (!picked) return null;
  return (
    <div className="mb-14" aria-label="See each style on the same house">
      <div className="flex flex-wrap justify-center gap-2 mb-4" role="tablist">
        {styles.map((s) => (
          <button
            key={s.id}
            type="button"
            role="tab"
            aria-selected={s.id === picked.id}
            className={chipClass(s.id === picked.id)}
            onClick={() => onPick(s.id)}
          >
            {s.name}
          </button>
        ))}
      </div>
      <div className="relative max-w-5xl mx-auto border border-border bg-card overflow-hidden">
        {styles.map((s) => (
          <img
            key={s.id}
            src={s.image}
            alt={s.alt}
            className={`w-full aspect-video object-cover transition-opacity duration-300 ${s.id === picked.id ? "opacity-100" : "opacity-0 absolute inset-0"}`}
            loading={s.id === picked.id ? "eager" : "lazy"}
          />
        ))}
        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/75 to-transparent text-white p-4 sm:p-6">
          <p className="text-xl font-bold">{picked.label}</p>
          <p className="text-sm opacity-90">{picked.caption}</p>
        </div>
      </div>
      <p className="text-center text-xs text-muted-foreground mt-2">{note}</p>
    </div>
  );
};

export default StyleSwitcher;
