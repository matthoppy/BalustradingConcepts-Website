// The cover range. Sizes are the ones published on balustrading.co.nz; a test
// (src/test/covers.test.ts) fails if the two sites ever disagree.

export type DesignName = "Louvre" | "Slat";

export interface Dims {
  /** Side to side, mm. */
  w: number;
  /** Back to front, or from the wall out where it says so, mm. */
  d: number;
  /** From the ground up, mm. */
  h: number;
}

export interface CoverSize {
  name: string;
  /** Outside of the cover. */
  cover: Dims;
  /** The largest heat pump it goes over, pipes and feet included. Depth is the unit's own, back to front. */
  max: Dims;
}

export const sizes: CoverSize[] = [
  { name: "Small", cover: { w: 1025, d: 425, h: 725 }, max: { w: 900, d: 335, h: 700 } },
  { name: "Small Plus", cover: { w: 1025, d: 425, h: 875 }, max: { w: 900, d: 335, h: 850 } },
  { name: "Medium", cover: { w: 1100, d: 500, h: 875 }, max: { w: 975, d: 410, h: 850 } },
  { name: "Medium Plus", cover: { w: 1100, d: 500, h: 1025 }, max: { w: 975, d: 410, h: 1000 } },
  { name: "Medium Extra", cover: { w: 1100, d: 500, h: 1175 }, max: { w: 975, d: 410, h: 1150 } },
  { name: "Large", cover: { w: 1175, d: 500, h: 1475 }, max: { w: 1050, d: 410, h: 1450 } },
];

export const sizeCode = (size: CoverSize, design: DesignName) => `HP${size.cover.w}-${size.cover.h}${design[0]}`;

export interface Colour {
  name: string;
  /** Screen colour only. The real colour is confirmed from a swatch. */
  hex: string;
  /** Part of the picture file name. */
  slug: string;
}

const colour = (name: string, hex: string): Colour => ({ name, hex, slug: name.toLowerCase().replace(/ /g, "") });

export const colours: Colour[] = [
  colour("Black", "#1a1a1a"),
  colour("Ironsand", "#3e3c38"),
  colour("Grey Friars", "#4a4e54"),
  colour("Karaka", "#2e352c"),
  colour("Lignite", "#4d453a"),
  colour("Scoria", "#5a3c38"),
  colour("New Denim Blue", "#34455e"),
  colour("Sandstone Grey", "#7d7365"),
  colour("Windsor Grey", "#9a9a94"),
  colour("Desert Sand", "#c5b8a0"),
  colour("Titania", "#e8e3d5"),
  colour("White", "#f5f5f0"),
];
