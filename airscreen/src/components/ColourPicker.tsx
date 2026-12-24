import { colours, type DesignName } from "../data/covers";
import { useStore } from "../lib/store";
import { Picture } from "./Picture";
import { Segmented } from "./Segmented";

/** The cover in every colour. On a design's own page the design is fixed. */
export function ColourPicker({ only }: { only?: DesignName }) {
  const { colour, design, update } = useStore();
  const shown = only ?? (design === "Slat" ? "Slat" : "Louvre");
  const picked = colours.find((c) => c.name === colour) ?? colours[0];
  return (
    <div className="colours">
      <div className="colours-picture">
        <Picture
          key={`${shown}-${picked.slug}`}
          name={`pick-${shown.toLowerCase()}-${picked.slug}`}
          alt={`AirScreen ${shown} in ${picked.name}`}
          width={1280}
          height={960}
          widths={[800, 1280]}
          sizes="(min-width: 900px) 60vw, 100vw"
        />
      </div>
      <div className="colours-pick">
        {!only && (
          <Segmented<DesignName>
            legend="Design"
            name="colour-design"
            value={shown}
            options={[
              { value: "Louvre", label: "Louvre" },
              { value: "Slat", label: "Slat" },
            ]}
            onChange={(value) => update({ design: value })}
          />
        )}
        <p className="colours-name" aria-live="polite">
          {picked.name}
        </p>
        <fieldset className="swatches">
          <legend className="sr-only">Colour</legend>
          {colours.map((c) => (
            <label key={c.name} title={c.name}>
              <input
                type="radio"
                name={`colour-${only ?? "any"}`}
                value={c.name}
                checked={c.name === picked.name}
                onChange={() => update(only ? { colour: c.name, design: only } : { colour: c.name })}
              />
              <span style={{ background: c.hex }} />
              <span className="sr-only">{c.name}</span>
            </label>
          ))}
        </fieldset>
        <p>A dozen Dulux powder-coat colours to start with. Want another one? Tell us the name. We confirm the real colour from a swatch.</p>
      </div>
    </div>
  );
}
