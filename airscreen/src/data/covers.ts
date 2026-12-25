// The cover range. balustrading.co.nz still lists the six older sizes; when it
// changes over, src/test/covers.test.ts goes back to comparing the two lists.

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
  footprint: Footprint;
  /** Taller than we keep as standard: the same cover, made when it's ordered. */
  toOrder: boolean;
  /** Outside of the cover. */
  cover: Dims;
  /** The largest heat pump it goes over, pipes and feet included. Depth is the unit's own, back to front. */
  max: Dims;
}

/** Outside width and depth of the two covers every size is built on. */
export const FOOTPRINTS = { Regular: { w: 1100, d: 500 }, Wide: { w: 1240, d: 570 } } as const;
export type Footprint = keyof typeof FOOTPRINTS;

/** What a cover needs beyond the unit and its pipes: 100 mm of air on the open side, at the front and over the top, plus the frame. */
export const ROOM: Dims = { w: 180, d: 140, h: 100 };

/** Louvres sit at 88 mm centres, so every height is a whole number of louvres away from the 875. */
export const LOUVRE_PITCH = 88;
export const louvres = (height: number) => 9 + (height - 875) / LOUVRE_PITCH;

const size = (letter: string, footprint: Footprint, h: number, toOrder = false): CoverSize => {
  const cover = { ...FOOTPRINTS[footprint], h };
  return { name: footprint === "Wide" ? `${letter} Wide` : letter, footprint, toOrder, cover, max: { w: cover.w - ROOM.w, d: cover.d - ROOM.d, h: h - ROOM.h } };
};

/** Smallest first. The letter is the height; Wide is that height on the wider footprint. Show the width and height with it. */
export const sizes: CoverSize[] = [
  size("S", "Regular", 787),
  size("M", "Regular", 875),
  size("L", "Regular", 1051),
  size("M", "Wide", 875),
  size("L", "Wide", 1051),
  size("XL", "Wide", 1227, true),
  size("XXL", "Wide", 1491, true),
];

export const sizeCode = ({ cover }: CoverSize, design: DesignName) => `HP${cover.w}-${cover.h}${design[0]}`;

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
