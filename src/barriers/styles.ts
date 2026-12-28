/** Every range together, what is offered to customers, and the colours, glass and surfaces they pick from. */

import { BOUNDARYLINE } from './boundaryline';
import { MINI_POST, UNEX } from './unex';
import { URBAN } from './urban';
import { USES, type BarrierStyle, type ByHeight, type Mount, type Project, type StyleUse, type Use } from './types';

export const STYLES: readonly BarrierStyle[] = [...UNEX, ...BOUNDARYLINE, ...URBAN, ...MINI_POST];
const BY_ID = new Map(STYLES.map((s) => [s.id, s]));
export const styleById = (id: string): BarrierStyle | undefined => BY_ID.get(id);

/** The parts of a design that say which figures it is set out from. */
export interface Setting {
  project: Project;
  place: Place;
  fixing: 'top' | 'side';
  surface: SurfaceId;
}
/** What a balustrade guards. */
export type Place = 'deck' | 'path';
export type SurfaceId = 'timber' | 'concrete' | 'tiles' | 'lawn' | 'unsure';

export const useOf = (d: Pick<Setting, 'project' | 'place'>): Use => (d.project === 'balustrade' ? d.place : d.project);

/** How the posts are held. A surface the customer is not sure of is taken as a base plate, which is never wider than posts in the ground. */
export const mountOf = (d: Pick<Setting, 'fixing' | 'surface'>): Mount => (d.fixing === 'side' ? 'side' : d.surface === 'lawn' ? 'ground' : 'top');

/** The spacing for a style as it is used and held here, by height, or undefined where there is none. */
export const centresFor = (style: BarrierStyle, d: Setting): ByHeight | undefined => {
  const use = style.uses[useOf(d)];
  const inConcrete = d.surface === 'concrete' || d.surface === 'tiles';
  return (inConcrete ? use?.concrete?.[d.fixing] : undefined) ?? use?.centres[mountOf(d)];
};

/** The fixings a style has figures for, in one use. */
export const fixingsFor = (use: StyleUse): ('top' | 'side')[] => (['top', 'side'] as const).filter((f) => use.centres[f] ?? (f === 'top' ? use.centres.ground : undefined));

// ---------------------------------------------------------------------------
// What a company offers
// ---------------------------------------------------------------------------

/**
 * A company's own say on what its customers may pick, by "<style>/<use>",
 * such as { "vetro/deck": true }. Anything it has not said follows the range:
 * on, unless the range is held.
 */
export type Offered = Readonly<Record<string, boolean>>;
export const offerKey = (styleId: string, use: Use): string => `${styleId}/${use}`;

export function isOffered(style: BarrierStyle, use: Use, offered: Offered = {}): boolean {
  const spec = style.uses[use];
  if (!spec) return false;
  return offered[offerKey(style.id, use)] ?? spec.hold === undefined;
}

/** Only the entries that are for a range and use that exist, and that say something different from the range itself. */
export function readOffered(input: unknown): Record<string, boolean> {
  const out: Record<string, boolean> = {};
  if (!input || typeof input !== 'object' || Array.isArray(input)) return out;
  const given = input as Record<string, unknown>;
  for (const style of STYLES) {
    for (const use of USES) {
      const spec = style.uses[use];
      const value = given[offerKey(style.id, use)];
      if (spec && typeof value === 'boolean' && value !== (spec.hold === undefined)) out[offerKey(style.id, use)] = value;
    }
  }
  return out;
}

/** Every style that can be used here. With `offered`, only what customers may pick. */
export const stylesFor = (d: Pick<Setting, 'project' | 'place'>, offered?: Offered): BarrierStyle[] => {
  const use = useOf(d);
  return STYLES.filter((s) => s.uses[use] && (offered === undefined || isOffered(s, use, offered)));
};

// ---------------------------------------------------------------------------
// Colours, glass and surfaces
// ---------------------------------------------------------------------------

export interface Finish {
  name: string;
  hex: string;
  /** Bare stainless steel rather than paint. */
  metal?: 'satin' | 'polished';
}

export const POWDER_FINISHES: readonly Finish[] = [
  { name: 'Black', hex: '#1a1a1a' },
  { name: 'Ironsand', hex: '#3e3c38' },
  { name: 'Grey Friars', hex: '#4a4e54' },
  { name: 'Karaka', hex: '#2e352c' },
  { name: 'Lignite', hex: '#4d453a' },
  { name: 'Sandstone Grey', hex: '#7d7365' },
  { name: 'Windsor Grey', hex: '#9a9a94' },
  { name: 'Desert Sand', hex: '#c5b8a0' },
  { name: 'Titania', hex: '#e8e3d5' },
  { name: 'White', hex: '#f5f5f0' },
];
export const STAINLESS_FINISHES: readonly Finish[] = [
  { name: 'Black', hex: '#1a1a1a' },
  { name: 'Satin stainless', hex: '#b9bdc1', metal: 'satin' },
  { name: 'Polished stainless', hex: '#d5d9dc', metal: 'polished' },
  { name: 'White', hex: '#f5f5f0' },
];
/** StabiFence boards. Its posts are black whatever the board is. */
export const COMPOSITE_FINISHES: readonly Finish[] = [
  { name: 'Black', hex: '#26282a' },
  { name: 'Grey', hex: '#75787a' },
  { name: 'Mahogany', hex: '#7b4a33' },
];
export const finishesFor = (style: BarrierStyle): readonly Finish[] => {
  if (style.finishes === 'stainless') return STAINLESS_FINISHES;
  if (style.finishes === 'composite') return COMPOSITE_FINISHES.filter((f) => style.stock?.includes(f.name) ?? true);
  return POWDER_FINISHES;
};

/**
 * Named as Glasslines names them (glasslines.co.nz/glass-range). `words` is for the middle of a sentence.
 * The thicknesses are the toughened balustrade glass on the Portal's price list, which has the
 * laminated glass for frameless styles in clear only.
 */
export const GLASS_TYPES = [
  { id: 'clear', name: 'Clear', words: 'clear', toughenedMm: [6, 8, 10, 12, 15], laminated: true },
  { id: 'grey', name: 'Grey tint', words: 'grey tint', toughenedMm: [6, 8, 10, 12], laminated: false },
  { id: 'frosted', name: 'Etchlite (frosted)', words: 'Etchlite frosted', toughenedMm: [6, 8, 10, 12], laminated: false },
] as const;
export type GlassId = (typeof GLASS_TYPES)[number]['id'];

const FIRM: { id: SurfaceId; name: string }[] = [
  { id: 'timber', name: 'Timber' },
  { id: 'concrete', name: 'Concrete' },
  { id: 'tiles', name: 'Tiles or membrane' },
];
const UNSURE: { id: SurfaceId; name: string } = { id: 'unsure', name: 'Not sure' };
export function surfacesFor(d: Pick<Setting, 'project' | 'place'>): readonly { id: SurfaceId; name: string }[] {
  if (useOf(d) === 'deck') return [...FIRM, UNSURE];
  if (d.project === 'pool')
    return [
      { id: 'timber', name: 'Timber deck' },
      { id: 'concrete', name: 'Concrete' },
      { id: 'tiles', name: 'Pavers or tiles' },
      { id: 'lawn', name: 'Lawn or soil' },
      UNSURE,
    ];
  if (d.project === 'boundary')
    return [
      { id: 'lawn', name: 'Lawn or soil' },
      { id: 'concrete', name: 'Concrete or a block wall' },
      { id: 'timber', name: 'Timber' },
      UNSURE,
    ];
  return [
    { id: 'concrete', name: 'Concrete or a block wall' },
    { id: 'lawn', name: 'Lawn or soil' },
    { id: 'timber', name: 'Timber' },
    UNSURE,
  ];
}

export const HEIGHT_NOTES: Readonly<Record<number, string>> = {
  1000: 'Decks and balconies on a house',
  1100: 'Apartments and commercial',
  1200: 'Extra height',
};

/** A panel this low is set up off the deck to finish at the least height a barrier may be. */
export const LIFT_MM = 50;
const LEAST_BARRIER_MM = 1000;
export const liftOf = (d: Pick<Setting, 'project'> & { heightMm: number }): number => (d.project === 'balustrade' && d.heightMm < LEAST_BARRIER_MM ? LIFT_MM : 0);
/** From the deck to the top of it. */
export const topMm = (d: Pick<Setting, 'project'> & { heightMm: number }): number => d.heightMm + liftOf(d);
