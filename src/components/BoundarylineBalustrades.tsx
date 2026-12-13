import { useState } from "react";
import StyleSwitcher from "@/components/StyleSwitcher";
import { BOUNDARYLINE_BALUSTRADES, centresText } from "@/data/boundarylineBalustrades";

const BoundarylineBalustrades = () => {
  const withPhoto = BOUNDARYLINE_BALUSTRADES.filter((b) => b.image);
  const [pickedId, setPickedId] = useState(withPhoto[0]?.range.id ?? "");

  return (
    <section id="boundaryline-balustrades" className="py-16 bg-background">
      <div className="container mx-auto px-6">
        <div className="text-center mb-10">
          <h2 className="text-3xl sm:text-4xl font-bold text-foreground mb-4 uppercase">Boundaryline Balustrades</h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            These Boundaryline aluminium panels carry an engineer's producer statement (PS1) for NZ Building Code
            clause F4, so they can be used as a balustrade where there is a fall.
          </p>
        </div>
        {withPhoto.length > 0 && (
          <StyleSwitcher
            styles={withPhoto.map((b) => ({
              id: b.range.id,
              name: b.short,
              label: `${b.label ?? b.range.name} Balustrade`,
              caption: b.range.look,
              image: b.image as string,
              alt: `Boundaryline ${b.label ?? b.range.name} in black as a balustrade on a ${b.scene === "wall" ? "retaining wall" : "raised deck"}`,
            }))}
            pickedId={pickedId}
            onPick={setPickedId}
            note="Illustrations of each style in matt black. Delta, Vecta, Polo and Axis are shown on a timber deck. Titan, Arc and PicketPanel are shown on a retaining wall."
          />
        )}
        <div className="max-w-5xl mx-auto overflow-x-auto">
          <table className="w-full text-sm border border-border bg-card">
            <caption className="sr-only">Boundaryline panels with a PS1 as a balustrade, and their maximum post centres</caption>
            <thead>
              <tr className="bg-muted text-left">
                <th scope="col" className="p-3 font-semibold">Style</th>
                <th scope="col" className="p-3 font-semibold">Heights (mm)</th>
                <th scope="col" className="p-3 font-semibold">Max post centres at 0.75 kN/m</th>
                <th scope="col" className="p-3 font-semibold">Max post centres at 0.35 kN/m</th>
                <th scope="col" className="p-3 font-semibold">Fixes to</th>
              </tr>
            </thead>
            <tbody>
              {BOUNDARYLINE_BALUSTRADES.map((b) => (
                <tr key={b.range.id} className="border-t border-border align-top">
                  <th scope="row" className="p-3 font-medium text-left text-card-foreground">{b.range.name}</th>
                  <td className="p-3">{b.range.heights.join(", ")}</td>
                  <td className="p-3">{centresText(b.range.deckCentresMm, b.range.deckCentresByHeight) ?? "Not rated"}</td>
                  <td className="p-3">{centresText(b.range.pathCentresMm, b.range.pathCentresByHeight) ?? "Not rated"}</td>
                  <td className="p-3 text-muted-foreground">{b.fixing}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="max-w-5xl mx-auto text-xs text-muted-foreground mt-3">
          0.75 kN/m is the barrier load used for decks and balconies. 0.35 kN/m applies to paths, steps and retaining
          walls at a home. Where a range is given, the post centres shorten as the panel gets taller. Every job is
          checked against the PS1 for height, wind zone and fixing.
        </p>
      </div>
    </section>
  );
};

export default BoundarylineBalustrades;
