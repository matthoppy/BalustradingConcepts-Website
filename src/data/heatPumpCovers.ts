// Our own aluminium heat pump cover range: horizontal louvre and vertical
// slat styles on the same screwed angle frame (front panel and lid lift off
// for servicing). The six standard envelope sizes suit the common outdoor
// unit sizes; anything else is made to measure.
// Size codes: HP<width>-<height> plus L (Louvre) or S (Slat), e.g. HP1100-875L.

/** Range name for our heat pump covers (Matt, 13 Dec 2026). */
export const RANGE_NAME = "AirScreen";
export const RANGE_TAGLINE = "Designed to conceal. Engineered to breathe.";
export const rangeStyleName = (styleName: string) => `${RANGE_NAME} ${styleName}`;

export interface CoverStyle {
  name: string;
  tagline: string;
  description: string;
  detail?: string;
}

export interface CoverSize {
  name: string;
  code: string;
  /** External cover dimensions in mm (W x D x H) */
  width: number;
  depth: number;
  height: number;
  /** Maximum heat pump unit size in mm (W x D x H), incl. pipework/mounting blocks */
  maxUnit: { width: number; depth: number; height: number };
}

export const coverStyles: CoverStyle[] = [
  {
    name: "Louvre",
    tagline: "Horizontal louvre blades",
    description:
      "Sloped aluminium louvre blades screen the unit from view and shed the rain, while the gaps between them keep air moving through. Hidden fixings keep every face clean, and the front panel still comes off so the unit can be serviced without shifting the cover.",
    detail: "Louvre blades: 70 mm Zed blade at about 90 mm centres.",
  },
  {
    name: "Slat",
    tagline: "Vertical slats",
    description:
      "Slim vertical slats give a lighter, more open look that sits well beside modern cladding and fencing. Built on the same frame as the Louvre, with the same hidden fixings and removable front panel and lid.",
    detail: "Slats: vertical aluminium slats with even gaps for airflow.",
  },
];

interface BaseSize {
  name: string;
  width: number;
  depth: number;
  height: number;
  maxUnit: { width: number; depth: number; height: number };
}

const baseSizes: BaseSize[] = [
  {
    name: "Small",
    width: 1025,
    depth: 425,
    height: 725,
    maxUnit: { width: 900, depth: 335, height: 700 },
  },
  {
    name: "Small Plus",
    width: 1025,
    depth: 425,
    height: 875,
    maxUnit: { width: 900, depth: 335, height: 850 },
  },
  {
    name: "Medium",
    width: 1100,
    depth: 500,
    height: 875,
    maxUnit: { width: 975, depth: 410, height: 850 },
  },
  {
    name: "Medium Plus",
    width: 1100,
    depth: 500,
    height: 1025,
    maxUnit: { width: 975, depth: 410, height: 1000 },
  },
  {
    name: "Medium Extra",
    width: 1100,
    depth: 500,
    height: 1175,
    maxUnit: { width: 975, depth: 410, height: 1150 },
  },
  {
    name: "Large",
    width: 1175,
    depth: 500,
    height: 1475,
    maxUnit: { width: 1050, depth: 410, height: 1450 },
  },
];

const codeLetters: Record<string, string> = {
  Louvre: "L",
  Slat: "S",
};

const sizesFor = (styleName: string): CoverSize[] =>
  baseSizes.map((size) => ({
    ...size,
    code: `HP${size.width}-${size.height}${codeLetters[styleName]}`,
  }));

export const sizesByStyle: Record<string, CoverSize[]> = {
  Louvre: sizesFor("Louvre"),
  Slat: sizesFor("Slat"),
};

export const sizeLabel = (styleName: string, size: CoverSize) =>
  `${rangeStyleName(styleName)} ${size.name} (${size.code}) — ${size.width} x ${size.depth} x ${size.height} mm`;

// Representative Dulux powdercoat colours (hex values indicative only —
// final colour confirmed from physical swatches at quote stage).
export interface PowdercoatColour {
  name: string;
  hex: string;
}

export const powdercoatColours: PowdercoatColour[] = [
  { name: "Black", hex: "#1a1a1a" },
  { name: "Ironsand", hex: "#3e3c38" },
  { name: "Grey Friars", hex: "#4a4e54" },
  { name: "Karaka", hex: "#2e352c" },
  { name: "Lignite", hex: "#4d453a" },
  { name: "Scoria", hex: "#5a3c38" },
  { name: "New Denim Blue", hex: "#34455e" },
  { name: "Sandstone Grey", hex: "#7d7365" },
  { name: "Windsor Grey", hex: "#9a9a94" },
  { name: "Desert Sand", hex: "#c5b8a0" },
  { name: "Titania", hex: "#e8e3d5" },
  { name: "White", hex: "#f5f5f0" },
];
