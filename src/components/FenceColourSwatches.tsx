import { powdercoatColours } from "@/data/heatPumpCovers";

/** Classic Dulux powder coat colours shown on the Fencing page. */
const FENCE_COLOURS = [
  "Black",
  "Ironsand",
  "Grey Friars",
  "Karaka",
  "Lignite",
  "Sandstone Grey",
  "Windsor Grey",
  "Desert Sand",
  "Titania",
  "White",
];

const colours = FENCE_COLOURS.flatMap((name) => powdercoatColours.filter((c) => c.name === name));

/** A small aluminium bar fence panel drawn in one colour. */
const FencePanel = ({ hex }: { hex: string }) => {
  const bars = Array.from({ length: 9 }, (_, i) => 16 + i * 10);
  return (
    <svg viewBox="0 0 120 80" className="w-full h-auto" role="presentation" aria-hidden="true">
      <rect x="0" y="74" width="120" height="6" fill="#d9d6cf" />
      <rect x="4" y="6" width="8" height="68" fill={hex} stroke="rgba(0,0,0,0.25)" strokeWidth="0.5" />
      <rect x="108" y="6" width="8" height="68" fill={hex} stroke="rgba(0,0,0,0.25)" strokeWidth="0.5" />
      <rect x="12" y="14" width="96" height="5" fill={hex} stroke="rgba(0,0,0,0.25)" strokeWidth="0.5" />
      <rect x="12" y="62" width="96" height="5" fill={hex} stroke="rgba(0,0,0,0.25)" strokeWidth="0.5" />
      {bars.map((x) => (
        <rect key={x} x={x} y="19" width="2.5" height="43" fill={hex} stroke="rgba(0,0,0,0.2)" strokeWidth="0.4" />
      ))}
    </svg>
  );
};

const FenceColourSwatches = () => (
  <div>
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
      {colours.map((c) => (
        <figure key={c.name} className="bg-card border border-border p-3">
          <FencePanel hex={c.hex} />
          <figcaption className="text-sm font-medium text-card-foreground text-center mt-2">{c.name}</figcaption>
        </figure>
      ))}
    </div>
    <p className="text-xs text-muted-foreground mt-3 text-center">
      Classic Dulux powder coat colours. Colours on screen are a guide only, so check a physical swatch before you
      order. Other colours are available on request.
    </p>
  </div>
);

export default FenceColourSwatches;
