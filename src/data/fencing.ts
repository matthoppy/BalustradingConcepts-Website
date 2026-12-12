/**
 * Fencing ranges we supply and install (Boundaryline Fencing Systems).
 *
 * Source: boundaryline.co.nz product pages and the Boundaryline producer
 * statements (PS1, Brevity, Dec 2026 revisions). `balustrade` is only true when
 * the PS1 covers NZBC F4 (safety from falling). Post centres are the PS1
 * maximums: the estimator uses them to count posts, never to price.
 */

export type FenceUse = "boundary" | "pool" | "balustrade";

export interface FenceRange {
  id: string;
  name: string;
  family: string;
  material: "Aluminium" | "Steel" | "Steel + timber";
  look: string;
  heights: number[];
  uses: FenceUse[];
  /** Max post centres, mm, for a boundary or pool fence (panel module). */
  boundaryCentresMm: number;
  /** Max post centres, mm, as a balustrade at 0.75 kN/m (decks), when F4 rated. */
  deckCentresMm?: number;
  /** Max post centres, mm, as a balustrade at 0.35 kN/m (paths, stairs, retaining walls). */
  pathCentresMm?: number;
  /** Height-specific balustrade centres, when the PS1 shortens them for taller panels. */
  deckCentresByHeight?: Record<number, number>;
  pathCentresByHeight?: Record<number, number>;
  notes: string[];
}

export const FENCE_RANGES: FenceRange[] = [
  {
    id: "delta",
    name: "DuraPanel Delta",
    family: "DuraPanel",
    material: "Aluminium",
    look: "Classic aluminium bar fence, flat top rail",
    heights: [950, 1200],
    uses: ["boundary", "pool", "balustrade"],
    boundaryCentresMm: 2300,
    deckCentresMm: 1175,
    pathCentresMm: 1175,
    notes: ["Rakeable panel up to 35°", "Fixes in-ground, to timber or concrete decks, masonry and retaining walls"],
  },
  {
    id: "vecta",
    name: "DuraPanel Vecta",
    family: "DuraPanel",
    material: "Aluminium",
    look: "Bar fence with the bars through the top rail",
    heights: [1200, 1500],
    uses: ["boundary", "pool", "balustrade"],
    boundaryCentresMm: 2300,
    deckCentresMm: 1175,
    pathCentresMm: 1175,
    notes: ["Bars stand 125 mm above the top rail", "Rakeable panel up to 35°"],
  },
  {
    id: "polo",
    name: "DuraPanel Polo",
    family: "DuraPanel",
    material: "Aluminium",
    look: "Bar fence with a top and bottom rail, up to 1.8 m",
    heights: [1200, 1500, 1800],
    uses: ["boundary", "pool", "balustrade"],
    boundaryCentresMm: 2300,
    deckCentresMm: 1175,
    pathCentresMm: 1175,
    notes: ["Rakeable panels available"],
  },
  {
    id: "axis",
    name: "DuraPanel Axis",
    family: "DuraPanel",
    material: "Aluminium",
    look: "Bar fence with a feature rail",
    heights: [1200],
    uses: ["boundary", "pool", "balustrade"],
    boundaryCentresMm: 2275,
    deckCentresMm: 1075,
    pathCentresMm: 1075,
    notes: [],
  },
  {
    id: "titan",
    name: "DuraPanel Titan",
    family: "DuraPanel",
    material: "Aluminium",
    look: "Heavy-duty fall restraint fence on steel posts",
    heights: [1200],
    uses: ["boundary", "balustrade"],
    boundaryCentresMm: 2400,
    deckCentresMm: 2400,
    pathCentresMm: 2400,
    notes: ["Made for retaining walls, cycleways and subdivisions", "2.4 m post centres even at 0.75 kN/m"],
  },
  {
    id: "delta35",
    name: "DuraPanel Delta 35",
    family: "DuraPanel",
    material: "Aluminium",
    look: "Reinforced bar fence",
    heights: [1200],
    uses: ["boundary", "pool", "balustrade"],
    boundaryCentresMm: 2400,
    pathCentresMm: 2400,
    notes: ["Balustrade on paths, stairs and retaining walls only (0.35 kN/m), not decks"],
  },
  {
    id: "modepanel-arc",
    name: "ModePanel Arc",
    family: "ModePanel",
    material: "Aluminium",
    look: "Welded aluminium fin panel with slim posts that match the fins",
    heights: [950, 1200, 1500, 1800],
    uses: ["boundary", "pool", "balustrade"],
    boundaryCentresMm: 2435,
    deckCentresMm: 1200,
    pathCentresMm: 2435,
    deckCentresByHeight: { 950: 1950, 1200: 1700, 1500: 1400, 1800: 1200 },
    notes: ["As a balustrade: in-ground or timber retaining wall fixing", "Deck loading shortens post centres as the panel gets taller"],
  },
  {
    id: "picketpanel",
    name: "PicketPanel (Atlas, Juno, Opus, Rondo, Forte)",
    family: "PicketPanel",
    material: "Aluminium",
    look: "Modern aluminium picket fence in five picket styles",
    heights: [950, 1200, 1500, 1800],
    uses: ["boundary", "balustrade"],
    boundaryCentresMm: 2430,
    deckCentresMm: 1650,
    pathCentresMm: 1650,
    deckCentresByHeight: { 950: 2080, 1200: 2080, 1500: 2000, 1800: 1650 },
    pathCentresByHeight: { 950: 2490, 1200: 2490, 1500: 2000, 1800: 1650 },
    notes: ["Post centres shorten at 1500 and 1800 high and in high wind zones", "As a balustrade: in-ground or retaining wall fixing"],
  },
  {
    id: "sleekwall",
    name: "SleekWall",
    family: "SleekWall",
    material: "Aluminium",
    look: "Modern slat or solid privacy fence, horizontal or vertical",
    heights: [1200, 1500, 1800],
    uses: ["boundary"],
    boundaryCentresMm: 1865,
    notes: ["100 × 16 slats at 18 mm spacing", "Hidden fixings"],
  },
  {
    id: "colourpanel",
    name: "ColourPanel",
    family: "ColourPanel",
    material: "Steel",
    look: "Solid pre-finished steel privacy fence, same both sides",
    heights: [1500, 1800],
    uses: ["boundary"],
    boundaryCentresMm: 2380,
    notes: ["Solid or slat-top", "Good side faces both neighbours"],
  },
  {
    id: "colourslat",
    name: "ColourSlat",
    family: "ColourSlat",
    material: "Steel",
    look: "Pre-finished steel slat screen",
    heights: [1200, 1500, 1800],
    uses: ["boundary"],
    boundaryCentresMm: 2380,
    notes: ["Lets light through while keeping privacy"],
  },
  {
    id: "smartwall",
    name: "SmartWall",
    family: "SmartWall",
    material: "Steel + timber",
    look: "Steel frame with laminated timber palings, acoustic",
    heights: [1800],
    uses: ["boundary"],
    boundaryCentresMm: 2380,
    notes: ["Cuts road noise", "Palings can be stained or painted"],
  },
];

export const USE_LABEL: Record<FenceUse, string> = {
  boundary: "Boundary & privacy",
  pool: "Pool fence",
  balustrade: "Balustrade (stops a fall)",
};

export type BalustradeLoad = "deck" | "path";

/** Max post centres for this range and use, or null when the range cannot be used that way. */
export function maxCentresMm(range: FenceRange, use: FenceUse, load: BalustradeLoad = "deck", heightMm?: number): number | null {
  if (!range.uses.includes(use)) return null;
  if (use !== "balustrade") return range.boundaryCentresMm;
  const byHeight = load === "deck" ? range.deckCentresByHeight : range.pathCentresByHeight;
  if (byHeight && heightMm && byHeight[heightMm]) return byHeight[heightMm];
  const c = load === "deck" ? range.deckCentresMm : range.pathCentresMm;
  return c ?? null;
}

export interface FenceEstimate {
  bays: number;
  posts: number;
  centresMm: number;
}

/**
 * Posts and bays for one straight run of fence, at no more than the max
 * centres. Both ends get a post; corners and gates are counted on site.
 */
export function estimateRun(lengthM: number, centresMm: number): FenceEstimate | null {
  if (!(lengthM > 0) || !(centresMm > 0)) return null;
  const lengthMm = Math.round(lengthM * 1000);
  const bays = Math.max(1, Math.ceil(lengthMm / centresMm));
  return { bays, posts: bays + 1, centresMm: Math.round(lengthMm / bays) };
}
