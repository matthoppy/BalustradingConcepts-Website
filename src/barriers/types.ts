/** What a range is, and where it may go. The ranges themselves are in unex.ts, boundaryline.ts and urban.ts. */

/** What the customer is building. */
export const PROJECTS = ['balustrade', 'pool', 'boundary'] as const;
export type Project = (typeof PROJECTS)[number];

/**
 * What a post spacing is good for. A balustrade is worked out for one of two
 * loads: a deck or balcony (0.75 kN/m), or a path, steps or retaining wall at
 * one house (0.35 kN/m).
 */
export type Use = 'deck' | 'path' | 'pool' | 'boundary';
export const USES: readonly Use[] = ['deck', 'path', 'pool', 'boundary'];
export const USE_NAMES: Record<Use, string> = {
  deck: 'Deck or balcony',
  path: 'Retaining wall or path',
  pool: 'Pool fence',
  boundary: 'Boundary fence',
};

export type SupplierId = 'unex' | 'boundaryline' | 'urban' | 'mini-post';
export const SUPPLIERS: readonly { id: SupplierId; name: string }[] = [
  { id: 'unex', name: 'Unex' },
  { id: 'boundaryline', name: 'Boundaryline' },
  { id: 'urban', name: 'Urban Group' },
  { id: 'mini-post', name: 'Glass on mini posts' },
];
export const supplierName = (id: SupplierId): string => SUPPLIERS.find((s) => s.id === id)!.name;

/** What the customer picks: on top of the deck, or on its face. */
export type Fixing = 'top' | 'side';
/** How the posts are really held: a base plate, the side of the deck, or set in the ground. */
export type Mount = Fixing | 'ground';

/** Most mm between post centres (posts), fin centres (fins) or pane width (glass with no posts), by height. */
export type ByHeight = Readonly<Record<number, number>>;

export type StyleGroup = 'Glass' | 'Aluminium' | 'Composite';

/** How the set-out and the 3D view build it. */
export type Build =
  | 'balusters' // Ascot, Windsor, Extreme
  | 'flatfins' // Keston
  | 'slats' // Safa-Slat
  | 'framedglass' // Siena, Spectra, Avon, Vetro, Extreme glass
  | 'channel' // Panorama
  | 'points' // Arena Points
  | 'miniposts' // mini post balustrade and glass pool fence
  | 'fins' // Finline, Topline
  | 'fence'; // Boundaryline and Urban Group panels

/** A rail across a fence panel: its height off the bottom of the panel, or down from the top. */
export interface PanelRail {
  from: 'top' | 'bottom';
  /** To the near edge of the rail. */
  mm: number;
  high: number;
  deep: number;
}

/** What fills a fence panel. Sizes are the supplier's; anything else is drawn by eye and marked so where it is set. */
export type FencePanel =
  | {
      kind: 'bars';
      /** Each bar across the panel, repeated: its width, and how far it stops below the top. */
      bars: readonly { wide: number; down?: number }[];
      deep: number;
      /** The most clear space between bars. */
      gap: number;
      rails: readonly PanelRail[];
      /** Bars stop under the top rail and on the bottom one, or run past both. */
      through: boolean;
      spiked?: boolean;
    }
  | { kind: 'slats'; high: number; deep: number; gap: number }
  | {
      kind: 'boards';
      /** Which way the boards run. */
      upright: boolean;
      high: number;
      deep: number;
      /** Grooves down each board. */
      grooves?: number;
      /** Open slats above the boards. */
      slatsOnTop?: { count: number; high: number; gap: number };
    };

export interface StyleUse {
  heights: readonly number[];
  /** By how the posts are held. A way that is missing has no figure, so it is never set out that way. */
  centres: Partial<Record<Mount, ByHeight>>;
  /** Closer centres for posts held in concrete, or in the concrete under tiles, where the fixing there is the weaker one. */
  concrete?: Partial<Record<Fixing, ByHeight>>;
  /**
   * Why customers are not offered it for this until the company says so.
   * Staff can always pick it.
   */
  hold?: string;
  /** For the office, with every design that uses it. */
  notes?: readonly string[];
  /** The highest wind zone the figures are good for, by height. */
  wind?: Readonly<Record<number, string>>;
}

/** How a range is priced: by the metre, by the bay with its posts, or by the metre with an amount for the job. */
export type PriceBy = 'metre' | 'bay' | 'metre-and-job';

export interface BarrierStyle {
  id: string;
  supplier: SupplierId;
  name: string;
  /** What it is, in plain words, under the name. */
  kind: string;
  look: string;
  group: StyleGroup;
  build: Build;
  /** Post size along the run, and square to it where that is different. */
  postMm: number;
  postDeepMm?: number;
  uses: Partial<Record<Use, StyleUse>>;
  /** Set out down stairs. The others are drawn as a guide, and worked out with the customer. */
  stairs: boolean;
  /** Frameless glass can go with or without a rail on top. */
  rail: 'always' | 'optional' | 'never';
  finishes: 'powder' | 'stainless' | 'composite';
  /** The colours it is kept in, when others are made to order. */
  stock?: readonly string[];
  panel?: FencePanel;
  /** The gate its supplier keeps in stock, from post centre to post centre. Any other size is made to order. */
  gateMm?: number;
  /** The supplier's order codes for a panel, by height. */
  codes?: ByHeightText;
  priceBy: PriceBy;
  /** The start of its price keys and part numbers, such as bl-delta or ug-premier. */
  priceCode: string;
  /** Its gate's, where a gate is priced on its own. */
  gateCode?: string;
  /** For the office, when the design has a gate. */
  gateNote?: string;
  /** Why it is not offered for a use at all, worded to follow its name. */
  not?: Partial<Record<Use, string>>;
}
export type ByHeightText = Readonly<Record<number, string>>;
