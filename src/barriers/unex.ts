/**
 * The Unex balustrades, and glass on mini posts.
 *
 * The centres are Balustrading Concepts' own, from its Portal, which reads
 * them off Unex's tables (NZBAL-B12.0, B12.0 fixings, C12.0 and EX-BA.01),
 * for load class N07 and wind up to 50 m/s. That covers NZS 3604 zones up to
 * Very High. Each is the smaller of the style's figure and the fixing's: top
 * is a 90 plate screwed to timber, side is the edge of a 190 joist or a 190
 * slab. On concrete a base plate has two M10 studs, which hold less, so those
 * posts are closer. Change them in the Portal first, then here.
 *
 * Anything marked "our figure" is not from a supplier.
 */

import type { BarrierStyle, ByHeight, Fixing, StyleUse } from './types';

const HEIGHTS = [1000, 1100, 1200] as const;
const at = (a: number, b: number, c: number): ByHeight => ({ 1000: a, 1100: b, 1200: c });

/** Hollow posts: Ascot, Windsor, Keston, Avon. The house span, which is tighter than Avon's own wind table. */
const HOLLOW = { top: at(1250, 1130, 930), side: at(1040, 950, 900) };
/** A base plate on two M10 studs in concrete (FS.3T.02.00), whatever the post. */
const ON_STUDS: Partial<StyleUse> = { concrete: { top: at(1100, 1000, 920) } };
/** Recessed posts holding 8 mm glass: Siena, Spectra. */
const RECESSED = { top: at(1150, 1150, 1030), side: at(1150, 1120, 1000) };

/** The same figures for a deck and for a path: Unex's deck load covers the lighter one. */
const anywhere = (centres: Partial<Record<Fixing, ByHeight>>, more: Partial<StyleUse> = {}): BarrierStyle['uses'] => {
  const use: StyleUse = { heights: HEIGHTS, centres, ...more };
  return { deck: use, path: use };
};

/** Shown with every pool fence in a balustrade range. */
const POOL_NOTE = 'Post centres are the ones for a deck, at 1200 high.';
/**
 * The same again round a pool, stood on top at 1200. These are the ranges that keep to F9/AS1: nothing a
 * 100 ball goes through, and at least 900 between the rails at the bottom and the ones at the top. Each
 * has posts, so a gate has something to hang on.
 */
const andPool = (centres: Partial<Record<Fixing, ByHeight>>, more: Partial<StyleUse> = {}): BarrierStyle['uses'] => {
  const only = (by: Partial<Record<Fixing, ByHeight>> | undefined) => (by?.top ? { top: { 1200: by.top[1200]! } } : {});
  return { ...anywhere(centres, more), pool: { heights: [1200], centres: only(centres), ...(more.concrete ? { concrete: only(more.concrete) } : {}), notes: [POOL_NOTE] } };
};
const POOL_GATE = 'We have no Unex drawing for a gate in this range, so it is drawn by eye. Settle its frame, hinges and latch before pricing it.';
const NO_GATE = 'has no posts to hang a gate on';
const ON_AN_EDGE = 'only fixes to the side of a deck, and a pool fence stands on top';

type Unex = Omit<BarrierStyle, 'supplier' | 'postMm' | 'finishes' | 'priceBy' | 'priceCode'> & Partial<Pick<BarrierStyle, 'postMm' | 'finishes'>>;
const unex = (style: Unex): BarrierStyle => ({ supplier: 'unex', postMm: 50, finishes: 'powder', priceBy: 'metre', priceCode: `unex-${style.id}`, ...style });

const CROWD = 'Made for crowds: shops, schools and apartments. Turn it on if you want customers to pick it themselves.';
const CROWD_HEIGHTS = [1100, 1200] as const;
const crowd = (top: [number, number], side: [number, number], load: string): BarrierStyle['uses'] => ({
  deck: {
    heights: CROWD_HEIGHTS,
    centres: { top: { 1100: top[0], 1200: top[1] }, side: { 1100: side[0], 1200: side[1] } },
    hold: CROWD,
    notes: [`Post centres are for ${load} (Unex EX-BA.01).`, 'Unex has no top fix into timber for Extreme. On timber, side fix it with the fascia plate.'],
  },
});

export const UNEX: readonly BarrierStyle[] = [
  unex({ id: 'siena', name: 'Siena', kind: 'Framed glass, no bottom rail', look: 'Framed glass that runs up into the top rail.', group: 'Glass', build: 'framedglass', uses: andPool(RECESSED, ON_STUDS), stairs: true, rail: 'always', gateNote: POOL_GATE }),
  unex({ id: 'spectra', name: 'Spectra', kind: 'Framed glass, gap at the top', look: 'Framed glass in the posts, with a gap under the top rail.', group: 'Glass', build: 'framedglass', uses: andPool(RECESSED, ON_STUDS), stairs: true, rail: 'always', gateNote: POOL_GATE }),
  unex({ id: 'avon', name: 'Avon', kind: 'Framed glass, rail at the bottom', look: 'Framed glass between a top and bottom rail, with a slim gap beside each post.', group: 'Glass', build: 'framedglass', uses: andPool(HOLLOW, ON_STUDS), stairs: true, rail: 'always', gateNote: POOL_GATE }),
  unex({
    id: 'vetro',
    name: 'Vetro',
    kind: 'Glass between posts, no top rail',
    look: 'Semi-frameless glass held between slim posts, with nothing across the top.',
    group: 'Glass',
    build: 'framedglass',
    // The least of SS.35.00 with 12 mm glass in a 50 post, and the side fixes into dry and wet timber (FS.1S.04.05, FS.2S.04.05) or a slab (FS.3S.19.03).
    uses: anywhere({ side: at(1260, 1200, 1020) }, { concrete: { side: at(1220, 1120, 1000) }, hold: 'Off to start with, as it is seldom sold. Turn it on if customers should be able to pick it.' }),
    stairs: false,
    rail: 'never',
    not: { pool: ON_AN_EDGE },
  }),
  // Panes run 1200 to 2000 with no rail, and up to 1900 under a slim link rail.
  unex({ id: 'panorama', name: 'Panorama', kind: 'Frameless glass in a channel', look: 'Frameless glass standing in a channel, with no posts.', group: 'Glass', build: 'channel', uses: anywhere({ side: at(1900, 1900, 1900) }), stairs: false, rail: 'optional', not: { pool: ON_AN_EDGE } }),
  // The pane width is our figure.
  unex({ id: 'arena', name: 'Arena Points', kind: 'Frameless glass on round fixings', look: 'Frameless glass held off the edge by round fixings, with no posts.', group: 'Glass', build: 'points', uses: anywhere({ side: at(1200, 1200, 1200) }), stairs: false, rail: 'optional', finishes: 'stainless', not: { pool: ON_AN_EDGE } }),
  unex({ id: 'ascot', name: 'Ascot', kind: 'Square balusters', look: 'Classic square balusters between posts.', group: 'Aluminium', build: 'balusters', uses: andPool(HOLLOW, ON_STUDS), stairs: true, rail: 'always', gateNote: POOL_GATE }),
  unex({ id: 'windsor', name: 'Windsor', kind: 'Balusters, double top rail', look: 'Balusters under a double top rail.', group: 'Aluminium', build: 'balusters', uses: andPool(HOLLOW, ON_STUDS), stairs: true, rail: 'always', gateNote: POOL_GATE }),
  unex({ id: 'keston', name: 'Keston', kind: 'Flat fins between posts', look: 'Flat fins set edge on between posts, for a modern upright look.', group: 'Aluminium', build: 'flatfins', uses: andPool(HOLLOW, ON_STUDS), stairs: true, rail: 'always', gateNote: POOL_GATE }),
  // Slats go on a hollow post, so side fixed it is held to the same figures.
  unex({ id: 'safa-slat', name: 'Safa-Slat', kind: 'Horizontal slats', look: 'Horizontal aluminium slats between posts.', group: 'Aluminium', build: 'slats', uses: anywhere({ top: at(1280, 1150, 1040), side: HOLLOW.side }, ON_STUDS), stairs: false, rail: 'always', not: { pool: 'can be climbed, so it can’t go round a pool' } }),
  unex({ id: 'finline', name: 'Finline', kind: 'Fins with no posts, side fixed', look: 'Upright fins with no posts, fixed to the outside edge.', group: 'Aluminium', build: 'fins', uses: anywhere({ side: at(110, 100, 75) }), stairs: false, rail: 'always', not: { pool: ON_AN_EDGE } }),
  unex({ id: 'topline', name: 'Topline', kind: 'Fins with no posts, top fixed', look: 'Upright fins with no posts, fixed down on top.', group: 'Aluminium', build: 'fins', uses: anywhere({ top: at(110, 100, 75) }), stairs: false, rail: 'always', not: { pool: NO_GATE } }),
  // Extreme: the heaviest load each post is made for, so the centres hold for the lighter ones too.
  // A top fixed X1500 on balusters is really 50 along the rail, not 60.
  unex({ id: 'x1500', name: 'Extreme X1500', kind: 'Heavy balusters for crowds', look: 'Heavy square balusters and posts, made for places people crowd up against the rail.', group: 'Aluminium', build: 'balusters', postMm: 60, postDeepMm: 70, uses: crowd([950, 870], [1310, 1210], '1.5 kN/m'), stairs: false, rail: 'always' }),
  unex({ id: 'x3000', name: 'Extreme X3000', kind: 'Heaviest balusters for crowds', look: 'The heaviest baluster barrier Unex makes, for stadiums, stations and malls.', group: 'Aluminium', build: 'balusters', postMm: 60, postDeepMm: 90, uses: crowd([1100, 1010], [1130, 1040], '3.0 kN/m'), stairs: false, rail: 'always' }),
  unex({ id: 'x1500-glass', name: 'Extreme X1500 glass', kind: 'Heavy framed glass for crowds', look: 'Glass held on all four edges between heavy posts.', group: 'Glass', build: 'framedglass', postMm: 60, postDeepMm: 70, uses: crowd([1050, 960], [1310, 1210], '1.5 kN/m'), stairs: false, rail: 'always' }),
  unex({ id: 'x3000-glass', name: 'Extreme X3000 glass', kind: 'Heaviest framed glass for crowds', look: 'Glass held on all four edges between the heaviest posts.', group: 'Glass', build: 'framedglass', postMm: 60, postDeepMm: 90, uses: crowd([1120, 1020], [1130, 1040], '3.0 kN/m'), stairs: false, rail: 'always' }),
];

const OWN_PANE = 'Panes up to 1800 wide on mini posts are our figure. Check them against the producer statement.';
/** Not Unex. */
export const MINI_POST: readonly BarrierStyle[] = [
  {
    id: 'mini-post',
    supplier: 'mini-post',
    name: 'Mini Post',
    kind: 'Frameless glass on mini posts',
    look: 'Frameless glass clamped between short stainless posts, with no holes in the glass.',
    group: 'Glass',
    build: 'miniposts',
    postMm: 50,
    uses: anywhere({ top: at(1800, 1800, 1800), side: at(1800, 1800, 1800) }, { notes: [OWN_PANE] }),
    stairs: false,
    rail: 'always',
    finishes: 'stainless',
    priceBy: 'metre',
    priceCode: 'mini-post',
  },
  {
    id: 'pool-glass',
    supplier: 'mini-post',
    name: 'Frameless pool glass',
    kind: 'Glass on mini posts',
    look: 'Clear toughened glass held on short posts, with a glass gate.',
    group: 'Glass',
    build: 'miniposts',
    postMm: 50,
    uses: { pool: { heights: [1200], centres: { top: { 1200: 1800 } }, notes: [OWN_PANE] } },
    stairs: false,
    rail: 'never',
    finishes: 'stainless',
    priceBy: 'metre',
    priceCode: 'pool-glass',
    gateCode: 'pool-glass',
  },
];
