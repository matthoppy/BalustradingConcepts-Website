/**
 * Urban Group's fences.
 *
 * Sizes and post centres are as Balustrading Concepts' Portal has them
 * (src/fence/urban.ts there), read off Urban's brochure, spec sheets, data
 * sheets and producer statements:
 * - StabiFence Classic: PS1 055-193, 13 July 2026. Fresno: PS1 055-170, 16
 *   June 2026. Both bring posts on a base plate in closer.
 * - The aluminium panels: the 2023 data sheets, which say F4 but not the
 *   load. It is taken as the lighter one (0.35 kN/m), so they are off decks.
 *
 * ColourFence is left out: it is steel.
 */

import type { BarrierStyle, ByHeight, FencePanel, PanelRail, StyleUse, Use } from './types';

const same = (heights: readonly number[], mm: number): ByHeight => Object.fromEntries(heights.map((h) => [h, mm]));

const DATA_SHEET =
  'These centres are from Urban’s data sheet, which has no separate figure for posts on a base plate. Its other PS1s bring plated posts in by a third or more, so get the aluminium PS1 before this is quoted.';
const LOAD_NOT_GIVEN = 'The data sheet says F4 at these centres but not the load. It is taken as 0.35 kN/m, the lowest.';
const SCHEDULE = 'The PS1’s schedule lists Assure HD and Secura drawings instead of this one’s. Ask Urban for a corrected PS1 before it goes to council.';
const PS1 = 'Build it to the Urban Group PS1 detail for what it stands on. Any other part voids it.';
const IN_GROUND = 'Full post centres are for posts in the ground. Urban gives no figure for a plain fence on base plates.';
const STEEL_GATE_POST = 'The gate hangs off a steel post, 65 x 65 x 2.5 at least.';
const NEEDS_PS1 = 'can’t go on a deck yet. Urban’s data sheet gives centres but not the load, so decks wait for its aluminium PS1';
const HD_GAP = 'has 100 mm between its bars, right on the Building Code limit, and Urban only offers a PS1 job by job';
const CONFIRM = (what: string) => `Urban’s website says ${what} is not for balustrades, and its 2026 PS1 says it is. Get that in writing from Urban, then turn it on.`;

const rail = (from: PanelRail['from'], mm: number, high: number, deep: number): PanelRail => ({ from, mm, high, deep });

type Range = Pick<BarrierStyle, 'id' | 'name' | 'kind' | 'look' | 'uses' | 'panel' | 'priceCode'> & Partial<BarrierStyle>;
const urban = (r: Range): BarrierStyle => ({
  supplier: 'urban',
  group: 'Aluminium',
  build: 'fence',
  postMm: 65,
  stairs: false,
  rail: 'always',
  finishes: 'powder',
  stock: ['Black'],
  priceBy: 'metre-and-job',
  gateCode: r.priceCode,
  ...r,
});

/** A plain fence, at full centres. */
const boundary = (heights: readonly number[], mm: number, notes: readonly string[] = []): StyleUse => ({ heights, centres: { ground: same(heights, mm), top: same(heights, mm) }, notes: [IN_GROUND, ...notes] });
/** From a data sheet, which gives the same figure however the posts are held. */
const sheet = (heights: readonly number[], mm: number, notes: readonly string[] = []): StyleUse => ({ heights, centres: { ground: same(heights, mm), top: same(heights, mm) }, notes: [...notes, DATA_SHEET] });

// ---------------------------------------------------------------------------
// StabiFence: composite boards in 65 aluminium posts
// ---------------------------------------------------------------------------

const STABI = [1200, 1400, 1600, 1800, 2000] as const;
const SOLID_WIND = 'Urban sells this at full centres as a plain fence, but its 2026 PS1 brings a pool fence of the same board in to 1400 at 1600 high and 937 at 1800. Ask which wind zone full centres are good for.';
const stabi = (r: Omit<Range, 'uses'> & { mm: number; uses?: Partial<Record<Use, StyleUse>>; solid?: boolean }): BarrierStyle => {
  const { mm, uses, solid = true, ...rest } = r;
  return urban({
    group: 'Composite',
    finishes: 'composite',
    stock: ['Black', 'Grey', 'Mahogany'],
    gateMm: 1295,
    gateNote: STEEL_GATE_POST,
    gateCode: 'ug-stabi',
    ...rest,
    uses: { boundary: boundary(STABI, mm, solid ? [SOLID_WIND] : []), ...uses },
  });
};
const PS1_HEIGHTS = [1200, 1600, 1800] as const;
const STABI_WIND = { 1200: 'Very High', 1600: 'High', 1800: 'High' };
const STABI_NOT = 'is not drawn in Urban’s PS1, which only covers the flat board laid level';

// ---------------------------------------------------------------------------
// The rest
// ---------------------------------------------------------------------------

const FRESNO = [1200, 1500, 1800] as const;
const FRESNO_WIND = { 1200: 'Very High', 1500: 'High', 1800: 'High' };
const FRESNO_GAP = 'Order the 10 mm gap version: UFSLAT1224B at 1200, UFSLAT1524B at 1500, UFSLAT1824B at 1800. A 22 mm gap is not allowed for pools or balustrades.';

/** Square bars between two rails, or past them. */
const bars = (wide: number, gap: number, rails: readonly PanelRail[], through: boolean, more: { deep?: number; spiked?: boolean } = {}): FencePanel => ({
  kind: 'bars',
  bars: [{ wide }],
  deep: more.deep ?? wide,
  gap,
  rails,
  through,
  ...(more.spiked ? { spiked: true } : {}),
});

export const URBAN: readonly BarrierStyle[] = [
  stabi({
    id: 'ug-stabifence', name: 'StabiFence Classic', kind: 'Solid composite boards', look: 'Solid composite boards that never need painting, laid level.', mm: 1875, priceCode: 'ug-sfclassic',
    codes: { 1200: 'SFP-1200B', 1400: 'SFP-1400B', 1600: 'SFP-1600B', 1800: 'SFP-1800B', 2000: 'SFP-2000B' },
    panel: { kind: 'boards', upright: false, high: 200, deep: 19 },
    uses: {
      pool: {
        heights: PS1_HEIGHTS,
        centres: { ground: { 1200: 1875, 1600: 1400, 1800: 937 }, top: { 1200: 1150, 1600: 937, 1800: 625 } },
        wind: STABI_WIND,
        notes: [PS1, SCHEDULE],
      },
      path: {
        heights: PS1_HEIGHTS,
        centres: { ground: { 1200: 1875, 1600: 1400, 1800: 937 }, top: { 1200: 1150, 1600: 937, 1800: 625 } },
        wind: STABI_WIND,
        hold: CONFIRM('StabiFence'),
        notes: [PS1, SCHEDULE],
      },
      deck: { heights: PS1_HEIGHTS, centres: { top: { 1200: 937, 1600: 937, 1800: 625 } }, wind: STABI_WIND, hold: CONFIRM('StabiFence'), notes: [PS1, SCHEDULE] },
    },
  }),
  stabi({
    id: 'ug-stabifence-vertical', name: 'StabiFence Vertical', kind: 'Upright composite boards', look: 'The same solid composite boards, standing upright.', mm: 1845, priceCode: 'ug-sfvert',
    codes: { 1800: 'SFVP-1800G' },
    panel: { kind: 'boards', upright: true, high: 200, deep: 19 },
    not: { pool: STABI_NOT, deck: STABI_NOT, path: STABI_NOT },
  }),
  stabi({
    id: 'ug-groove', name: 'StabiFence Groove', kind: 'Grooved composite boards', look: 'Composite boards with fine grooves along them.', mm: 1875, priceCode: 'ug-sfgroove', gateCode: 'ug-sfgroove', stock: ['Black'],
    codes: { 1800: 'SFGP-1800G' },
    panel: { kind: 'boards', upright: false, high: 200, deep: 19, grooves: 4 },
    not: { pool: STABI_NOT, deck: STABI_NOT, path: STABI_NOT },
  }),
  stabi({
    id: 'ug-stabi-slat', name: 'StabiFence Slat', kind: 'Composite slats', look: 'Slim composite slats with gaps between them.', mm: 1865, priceCode: 'ug-sfslat', gateCode: 'ug-sfslat', solid: false,
    // Urban gives the slat but not the gap, so the gap is drawn by eye.
    panel: { kind: 'slats', high: 78, deep: 20, gap: 12 },
  }),
  stabi({
    id: 'ug-stabi-slat-top', name: 'StabiFence Slat Top', kind: 'Solid boards, slats along the top', look: 'Solid boards with open slats along the top to let some light in.', mm: 1875, priceCode: 'ug-sfslattop',
    panel: { kind: 'boards', upright: false, high: 200, deep: 19, slatsOnTop: { count: 3, high: 78, gap: 12 } },
  }),

  urban({
    id: 'ug-fresno', name: 'Fresno', kind: 'Aluminium slats', look: 'Wide aluminium slats with narrow gaps.', priceCode: 'ug-fresno', stock: ['Black', 'Titania'], gateMm: 1295,
    // The 10 mm gap, as pools and balustrades have to have.
    panel: { kind: 'slats', high: 100, deep: 20, gap: 10 },
    uses: {
      boundary: boundary(FRESNO, 2400),
      pool: { heights: FRESNO, centres: { ground: { 1200: 1900, 1500: 1600, 1800: 1200 }, top: { 1200: 1200, 1500: 1000, 1800: 800 } }, wind: FRESNO_WIND, notes: [PS1, FRESNO_GAP, SCHEDULE] },
      // The PS1 has no plated figure for 1200 at the lighter load, so the deck one is used.
      path: { heights: FRESNO, centres: { ground: { 1200: 1700, 1500: 1600, 1800: 1200 }, top: { 1200: 1000, 1500: 1000, 1800: 700 } }, wind: FRESNO_WIND, hold: CONFIRM('Fresno'), notes: [PS1, FRESNO_GAP, SCHEDULE] },
      deck: { heights: FRESNO, centres: { top: { 1200: 1000, 1500: 1000, 1800: 700 } }, wind: FRESNO_WIND, hold: CONFIRM('Fresno'), notes: [PS1, FRESNO_GAP, SCHEDULE] },
    },
  }),
  urban({
    id: 'ug-aventis', name: 'Aventis', kind: 'Upright battens', look: 'Wide upright battens set close, for a clean modern front.', priceCode: 'ug-aventis', stock: ['Black', 'White'], gateMm: 1270,
    panel: bars(65, 30, [rail('bottom', 100, 40, 40), rail('top', 60, 40, 40)], true, { deep: 16 }),
    uses: {
      boundary: boundary([1000, 1200, 1500, 1800], 2470),
      pool: sheet([1200, 1500, 1800], 2465),
      path: sheet([1000, 1200, 1500, 1800], 1265, [LOAD_NOT_GIVEN]),
    },
    not: { deck: NEEDS_PS1 },
  }),
  urban({
    id: 'ug-paladin', name: 'Paladin', kind: 'Upright fins', look: 'Slim upright fins with room to see through.', priceCode: 'ug-paladin', stock: ['Black', 'White'], gateMm: 1095,
    codes: { 1200: 'UFFIN12', 1500: 'UFFIN15', 1800: 'UFFIN18' },
    panel: { kind: 'bars', bars: [{ wide: 16 }], deep: 65, gap: 90, rails: [rail('bottom', 100, 40, 40), rail('top', 100, 40, 40)], through: true },
    uses: { boundary: boundary([1200, 1500, 1800], 2465), pool: sheet([1200, 1500, 1800], 2465), path: sheet([1200, 1500, 1800], 1200, [LOAD_NOT_GIVEN]) },
    not: { deck: NEEDS_PS1 },
  }),
  urban({
    id: 'ug-premier', name: 'Premier', kind: 'Square bars under a flat rail', look: 'Square bars between two strong rails. Simple and tidy.', priceCode: 'ug-premier', gateMm: 1055,
    codes: { 1000: 'UFPRE10', 1200: 'UFPRE12' },
    panel: bars(19, 91, [rail('bottom', 0, 40, 40), rail('top', 0, 40, 40)], false),
    uses: { boundary: boundary([1000, 1200], 2465), pool: sheet([1200], 2465), path: sheet([1000, 1200], 2465) },
    not: { deck: 'is only rated for a path, stair or wall at one house, not a deck' },
  }),
  urban({
    id: 'ug-maximus', name: 'Maximus', kind: 'Square bars, heavy top rail', look: 'Premier’s big brother, with a heavier top rail.', priceCode: 'ug-maximus', gateCode: 'ug-premier', gateMm: 1055,
    codes: { 1200: 'UFMAX12' },
    gateNote: 'Maximus has no gate of its own in stock. Use the Premier one.',
    panel: bars(19, 91, [rail('bottom', 0, 40, 40), rail('top', 0, 50, 50)], false),
    uses: {
      boundary: boundary([1200], 2465),
      pool: sheet([1200], 2465, ['It needs Urban’s steel posts to be rated for a pool or a fall.']),
      path: sheet([1200], 2465, ['It needs Urban’s steel posts to be rated for a pool or a fall.', LOAD_NOT_GIVEN]),
    },
    not: { deck: NEEDS_PS1 },
  }),
  urban({
    id: 'ug-assure', name: 'Assure', kind: 'Bars past both rails', look: 'Square bars that run past the rails at the top and bottom.', priceCode: 'ug-assure', gateMm: 1265,
    codes: { 1200: 'UFASS12', 1500: 'UFASS15', 1750: 'UFASS18' },
    panel: bars(18, 80, [rail('bottom', 100, 38, 25), rail('top', 125, 38, 25)], true),
    uses: { boundary: boundary([1200, 1500, 1750], 2465), pool: sheet([1200, 1500, 1750], 2465), path: sheet([1200, 1500, 1750], 1265, [LOAD_NOT_GIVEN]) },
    not: { deck: NEEDS_PS1 },
  }),
  urban({
    id: 'ug-assure-hd', name: 'Assure HD', kind: 'Heavy bars, double top rail', look: 'Heavier bars and a double top rail, for schools and streets.', priceCode: 'ug-assurehd', gateMm: 1295,
    codes: { 1500: 'UFASH15', 1800: 'UFASH18' },
    panel: bars(25, 100, [rail('bottom', 100, 40, 40), rail('top', 220, 40, 40), rail('top', 80, 40, 40)], true),
    uses: { boundary: boundary([1500, 1800], 2415) },
    not: { pool: HD_GAP, deck: HD_GAP, path: HD_GAP },
  }),
  urban({
    id: 'ug-secura', name: 'Secura', kind: 'Heavy bars with spiked tops', look: 'Heavy bars with spiked tops, for keeping people out.', priceCode: 'ug-secura', gateMm: 1295,
    codes: { 1800: 'UFSEC18', 2100: 'UFSEC21' },
    panel: bars(25, 100, [rail('bottom', 120, 40, 40), rail('top', 320, 40, 40), rail('top', 150, 40, 40)], true, { spiked: true }),
    uses: { boundary: boundary([1800, 2100], 2415) },
    not: { pool: HD_GAP, deck: HD_GAP, path: HD_GAP },
  }),
];
