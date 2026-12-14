import { useState } from "react";
import StyleSwitcher from "@/components/StyleSwitcher";
import { BOUNDARYLINE_BALUSTRADES } from "@/data/boundarylineBalustrades";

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
              label: `${b.range.name} Balustrade`,
              caption: b.range.look,
              image: b.image as string,
              alt: `Boundaryline ${b.range.name} in black as a balustrade on a raised deck`,
            }))}
            pickedId={pickedId}
            onPick={setPickedId}
            note="Illustrations of each style in matt black, on the same house as the Unex range."
          />
        )}
      </div>
    </section>
  );
};

export default BoundarylineBalustrades;
