/**
 * The styles a customer can pick in the online designer (/designer), and the figures that set out
 * the posts, glass and bars.
 *
 * Post centres are maximums. They come from the same Unex and Boundaryline figures the Portal
 * designer uses, so the drawing never shows wider gaps than we could build:
 * - Unex style and fixing tables (NZBAL-B12.0, load class N07, wind up to 50 m/s, which covers
 *   NZS 3604 zones up to Very High). `top` is a 90 plate on timber or M10 studs in concrete, `side`
 *   a 190 joist or slab. The smaller of the style and fixing figure is used.
 * - Fins: Unex NZBAL-E13.0 fin centres. Safa-Slat: Unex centres on APS2 posts.
 * - Pool fences: Boundaryline panel sizes (src/data/fencing.ts).
 * Anything marked "our figure" is not from a supplier. The site measure sets the real spacing.
 */
import { FENCE_RANGES } from "@/data/fencing";
import { POOL_PHOTOS } from "@/data/fencingPhotos";
import { powdercoatColours } from "@/data/heatPumpCovers";
import { UNEX_SYSTEMS } from "@/data/unexRange";

export type Project = "balustrade" | "pool";
export type Fixing = "top" | "side";
export type StyleGroup = "Glass" | "Aluminium";

/** How the 3D view and the set-out build it. */
export type Build =
  | "balusters" // Ascot, Windsor
  | "flatfins" // Keston
  | "slats" // Safa-Slat
  | "framedglass" // Siena, Spectra, Avon
  | "channel" // Panorama
  | "points" // Arena Points
  | "miniposts" // mini post balustrade and glass pool fence
  | "fins" // Finline, Topline
  | "fence"; // Boundaryline pool fence panels

export interface DesignerStyle {
  id: string;
  project: Project;
  name: string;
  /** What it is, in plain words, under the name. */
  kind: string;
  look: string;
  group: StyleGroup;
  image: string;
  build: Build;
  heights: number[];
  fixings: Fixing[];
  /** Most mm between post centres (posts), fin centres (fins) or pane width (glass with no posts), by fixing and height. */
  max: Partial<Record<Fixing, Record<number, number>>>;
  /** Goes down stairs in the designer. Others are drawn on the level only. */
  stairs: boolean;
  /** Frameless glass can go with or without a rail on top. */
  rail: "always" | "optional" | "never";
  /** Stainless hardware comes in its own finishes instead of the powder coat colours. */
  stainless?: boolean;
}

const H = [1000, 1100, 1200];
const by = (a: number, b: number, c: number) => ({ 1000: a, 1100: b, 1200: c });
/** Hollow posts: Ascot, Windsor, Keston, Avon. The Unex house span, which is tighter than Avon's own wind table. */
const HOLLOW = { top: by(1250, 1130, 930), side: by(1040, 950, 900) };
/** Recessed posts holding 8 mm glass: Siena, Spectra. */
const RECESSED = { top: by(1150, 1150, 1030), side: by(1150, 1120, 1000) };

type UnexSpec = Omit<DesignerStyle, "id" | "project" | "name" | "look" | "image" | "heights">;
const UNEX: Record<string, UnexSpec> = {
  siena: { kind: "Framed glass", group: "Glass", build: "framedglass", fixings: ["top", "side"], max: RECESSED, stairs: true, rail: "always" },
  spectra: { kind: "Framed glass, gap at the top", group: "Glass", build: "framedglass", fixings: ["top", "side"], max: RECESSED, stairs: true, rail: "always" },
  avon: { kind: "Framed glass, rail at the bottom", group: "Glass", build: "framedglass", fixings: ["top", "side"], max: HOLLOW, stairs: true, rail: "always" },
  // Unex Panorama panes: 1200 to 2000 with no rail, up to 1900 under a slim link rail.
  panorama: { kind: "Frameless glass in a channel", group: "Glass", build: "channel", fixings: ["side"], max: { side: by(1900, 1900, 1900) }, stairs: false, rail: "optional" },
  // Pane widths for these two are our figure.
  arena: { kind: "Frameless glass on round fixings", group: "Glass", build: "points", fixings: ["side"], max: { side: by(1200, 1200, 1200) }, stairs: false, rail: "optional", stainless: true },
  "mini-post": { kind: "Frameless glass on mini posts", group: "Glass", build: "miniposts", fixings: ["top", "side"], max: { top: by(1200, 1200, 1200), side: by(1200, 1200, 1200) }, stairs: false, rail: "always", stainless: true },
  ascot: { kind: "Square balusters", group: "Aluminium", build: "balusters", fixings: ["top", "side"], max: HOLLOW, stairs: true, rail: "always" },
  windsor: { kind: "Balusters, double top rail", group: "Aluminium", build: "balusters", fixings: ["top", "side"], max: HOLLOW, stairs: true, rail: "always" },
  keston: { kind: "Flat fins between posts", group: "Aluminium", build: "flatfins", fixings: ["top", "side"], max: HOLLOW, stairs: true, rail: "always" },
  "safa-slat": { kind: "Horizontal slats", group: "Aluminium", build: "slats", fixings: ["top", "side"], max: { top: by(1280, 1150, 1040), side: by(1220, 1120, 1000) }, stairs: false, rail: "always" },
  finline: { kind: "Fins with no posts, side fixed", group: "Aluminium", build: "fins", fixings: ["side"], max: { side: by(110, 100, 75) }, stairs: false, rail: "always" },
  topline: { kind: "Fins with no posts, top fixed", group: "Aluminium", build: "fins", fixings: ["top"], max: { top: by(110, 100, 75) }, stairs: false, rail: "always" },
};

const balustrades: DesignerStyle[] = Object.entries(UNEX).flatMap(([id, spec]) => {
  const system = UNEX_SYSTEMS.find((s) => s.id === id);
  if (!system) return [];
  return [{ ...spec, id, project: "balustrade" as const, name: system.name, look: system.look, image: `/images/designer/${id}.webp`, heights: H }];
});

const poolGlass: DesignerStyle = {
  id: "pool-glass",
  project: "pool",
  name: "Frameless glass",
  kind: "Glass on mini posts",
  look: "Clear toughened glass held on short posts, with a glass gate.",
  group: "Glass",
  image: "/images/designer/pool-glass.webp",
  build: "miniposts",
  heights: [1200],
  fixings: ["top"],
  max: { top: { 1200: 1800 } }, // Our figure.
  stairs: false,
  rail: "never",
  stainless: true,
};

const poolFences: DesignerStyle[] = FENCE_RANGES.filter((r) => r.uses.includes("pool") && POOL_PHOTOS[r.id]).map((r) => {
  // A pool fence is at least 1200 high.
  const heights = r.heights.filter((h) => h >= 1200);
  return {
    id: `pool-${r.id}`,
    project: "pool" as const,
    name: POOL_PHOTOS[r.id].short,
    kind: "Aluminium fence",
    look: `${r.look}.`,
    group: "Aluminium" as const,
    image: `/images/designer/pool-${r.id}.webp`,
    build: "fence" as const,
    heights,
    fixings: ["top" as const],
    max: { top: Object.fromEntries(heights.map((h) => [h, r.boundaryCentresMm])) },
    stairs: false,
    rail: "always" as const,
  };
});

export const DESIGNER_STYLES: DesignerStyle[] = [...balustrades, poolGlass, ...poolFences];

export const stylesFor = (project: Project) => DESIGNER_STYLES.filter((s) => s.project === project);
export const styleById = (id: string) => DESIGNER_STYLES.find((s) => s.id === id);

export interface Finish {
  name: string;
  hex: string;
  /** Bare stainless steel rather than paint. */
  metal?: "satin" | "polished";
}

const POWDER = ["Black", "Ironsand", "Grey Friars", "Karaka", "Lignite", "Sandstone Grey", "Windsor Grey", "Desert Sand", "Titania", "White"];
export const POWDER_FINISHES: Finish[] = POWDER.flatMap((name) => powdercoatColours.filter((c) => c.name === name));
export const STAINLESS_FINISHES: Finish[] = [
  { name: "Black", hex: "#1a1a1a" },
  { name: "Satin stainless", hex: "#b9bdc1", metal: "satin" },
  { name: "Polished stainless", hex: "#d5d9dc", metal: "polished" },
  { name: "White", hex: "#f5f5f0" },
];
export const finishesFor = (style: DesignerStyle) => (style.stainless ? STAINLESS_FINISHES : POWDER_FINISHES);

export const GLASS_TYPES = [
  { id: "clear", name: "Clear" },
  { id: "grey", name: "Grey tint" },
  { id: "frosted", name: "Frosted" },
] as const;
export type GlassId = (typeof GLASS_TYPES)[number]["id"];

export const SURFACES: Record<Project, { id: SurfaceId; name: string }[]> = {
  balustrade: [
    { id: "timber", name: "Timber" },
    { id: "concrete", name: "Concrete" },
    { id: "tiles", name: "Tiles or membrane" },
    { id: "unsure", name: "Not sure" },
  ],
  pool: [
    { id: "timber", name: "Timber deck" },
    { id: "concrete", name: "Concrete" },
    { id: "tiles", name: "Pavers or tiles" },
    { id: "lawn", name: "Lawn or soil" },
    { id: "unsure", name: "Not sure" },
  ],
};
export type SurfaceId = "timber" | "concrete" | "tiles" | "lawn" | "unsure";

export const HEIGHT_NOTE: Record<number, string> = {
  1000: "Decks and balconies on a house",
  1100: "Apartments and commercial",
  1200: "Extra height",
};
