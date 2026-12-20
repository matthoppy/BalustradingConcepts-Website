import { useState } from "react";
import { Link } from "react-router-dom";
import StyleSwitcher from "@/components/StyleSwitcher";
import { UNEX_SYSTEMS, unexLabel } from "@/data/unexRange";

const UnexRange = () => {
  const withPhoto = UNEX_SYSTEMS.filter((s) => s.image);
  const [pickedId, setPickedId] = useState(withPhoto.find((s) => s.id === "ascot")?.id ?? withPhoto[0]?.id);
  const picked = withPhoto.find((s) => s.id === pickedId);

  return (
    <section id="unex-range" className="py-16 bg-muted/40">
      <div className="container mx-auto px-6">
        <div className="text-center mb-10">
          <h2 className="text-3xl sm:text-4xl font-bold text-foreground mb-4 uppercase">The Unex Range</h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            As a Unex authorised fabricator we build and install these aluminium balustrade systems, powder coated in
            the Unex colour range and engineered to the NZ Building Code. Alongside them we install{" "}
            <Link to="/mini-post-glass-balustrades" className="text-primary hover:underline">
              mini post glass balustrades
            </Link>
            .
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
      </div>
    </section>
  );
};

export default UnexRange;
