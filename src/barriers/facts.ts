/**
 * What a balustrade is made of, for the customer to read under the style they pick.
 *
 * Every size is from the Portal or a Unex manual: Avon's glass from NZBAL-B13.1
 * table 1, Siena and Spectra 8 mm up to a 1100 pane, Panorama SS.61, Arena Points
 * FS.1S.04.65, FS.3S.19.65 and FS.5S.06.65 at 50 m/s, posts and rails from the
 * profile lists (A13.1, E13.0). A style with no figures here says nothing.
 */

import type { BarrierDesign } from './design';
import { layout, PANE_GAP_MM, type Layout } from './layout';
import { useOf } from './styles';
import type { BarrierStyle } from './types';

const TOUGHENED = 'toughened safety glass';
const LAMINATED = 'toughened laminated safety glass';
/** Avon's glass stops this far off each post face, less 2 clearance over the pane. */
export const AVON_POST_GAP_MM = 20;
const AVON_PANE_OFF_MM = 2 * AVON_POST_GAP_MM + 2;
/** Under this wide, or over 1000 high, Avon goes from 6 to 8 mm. */
const AVON_THIN_FROM_MM = 800;

/** Avon can be 6 mm, but one narrow pane puts the whole job in 8, as the Portal has it. */
const avonMm = (d: Pick<BarrierDesign, 'heightMm'>, l: Layout): number => {
  const panes = l.sides.flatMap((s) => [...s.bays, ...(s.far?.bays ?? [])]).map((b) => b.x1 - b.x0 - l.style.postMm - AVON_PANE_OFF_MM);
  return d.heightMm <= 1000 && panes.every((mm) => mm >= AVON_THIN_FROM_MM) ? 6 : 8;
};

/** The glass this design takes, such as "8 mm toughened safety glass". Nothing where there is no figure for it. */
export function glassMake(d: BarrierDesign, l: Layout = layout(d)): string | undefined {
  const h = d.heightMm;
  switch (l.style.id) {
    case 'avon':
      return `${avonMm(d, l)} mm ${TOUGHENED}`;
    case 'siena':
    case 'spectra':
      return `8 mm ${TOUGHENED}`;
    case 'panorama':
      if (d.rail) return `${h <= 1100 ? 12 : 15} mm ${TOUGHENED}`;
      return `${h <= 1000 ? 13.52 : h <= 1100 ? 14.28 : 16.28} mm ${LAMINATED}`;
    case 'arena':
      // Unex gives no thickness for it laminated, so that is settled with the customer.
      return d.rail ? `${h <= 1000 ? 12 : 15} mm ${TOUGHENED}` : LAMINATED;
    default:
      return undefined;
  }
}

export type Fact = [label: string, value: string];

/** The glass at every height it is made in, as "6 mm toughened safety glass at 1000 mm high, 8 mm at 1100 and 1200". */
function glassByHeight(d: BarrierDesign, style: BarrierStyle): string {
  const makes = new Map<string, number[]>();
  for (const heightMm of style.uses[useOf(d)]!.heights) {
    const make = glassMake({ ...d, heightMm })!;
    makes.set(make, [...(makes.get(make) ?? []), heightMm]);
  }
  const [first, ...rest] = [...makes].map(([make, heights]) => ({ make, at: heights.join(' and ') }));
  if (!rest.length) return first!.make;
  return [`${first!.make} at ${first!.at} mm high`, ...rest.map((x) => `${/^[\d.]+ mm/.exec(x.make)![0]} at ${x.at}`)].join(', ');
}

const POSTS: Fact = ['Posts', '50 x 50 mm aluminium'];
const TOP_RAIL: Fact = ['Top rail', '64 x 30 mm'];
const BOTTOM_RAIL: Fact = ['Bottom rail', '36 x 28 mm'];
const GAPS = 'with gaps under 100 mm';
const FIN_MM = 12;

/** What the customer is told about the style, sized for this design. Empty for a range with no figures here. */
export function styleFacts(d: BarrierDesign, l: Layout = layout(d)): Fact[] {
  const glass = (): Fact => ['Glass', glassByHeight(d, l.style)];
  const between: Fact = ['Panel gaps', `${PANE_GAP_MM} mm`];
  // The slim rail Unex and Opus make only fits glass up to 13.5 mm.
  const slim: Fact = ['Top rail', d.rail ? `Slim rail on the glass${d.heightMm <= (l.style.id === 'arena' ? 1000 : 1100) ? ', 25 x 21 mm' : ''}` : 'None. You can add a slim one in the next step'];
  switch (l.style.id) {
    case 'avon':
      return [
        glass(),
        ['Held by', `The top and bottom rails, ${AVON_POST_GAP_MM} mm clear of each post`],
        POSTS,
        TOP_RAIL,
        BOTTOM_RAIL,
      ];
    case 'siena':
      return [glass(), ['Held by', 'The posts each side and the top rail'], POSTS, TOP_RAIL, ['Bottom rail', 'None']];
    case 'spectra':
      return [glass(), ['Held by', 'The posts each side, with a 90 mm gap under the top rail'], POSTS, TOP_RAIL, ['Bottom rail', 'None']];
    case 'panorama':
      return [glass(), ['Held by', 'A 150 mm high channel on the outside edge'], between, slim];
    case 'arena':
      return [
        d.rail ? glass() : ['Glass', 'Toughened laminated safety glass. We’ll confirm the thickness with you'],
        ['Held by', 'Two rows of 50 mm round stainless fixings'],
        between,
        slim,
      ];
    case 'ascot':
      return [['Balusters', `19 x 16 mm, ${GAPS}`], POSTS, TOP_RAIL, BOTTOM_RAIL];
    case 'windsor':
      return [['Balusters', `19 x 16 mm, ${GAPS}`], POSTS, TOP_RAIL, ['Second rail', '36 x 28 mm, 99 mm under the top one'], BOTTOM_RAIL];
    case 'keston':
      return [['Fins', `40 x 16 mm, ${GAPS}`], POSTS, TOP_RAIL, ['Bottom rail', '42 x 25 mm']];
    case 'safa-slat':
      return [['Slats', '50 x 16 mm, laid level, about 13 mm apart'], POSTS, TOP_RAIL];
    case 'finline':
    case 'topline':
      return [
        ['Fins', `40 x ${FIN_MM} mm aluminium, up to ${l.mostMm - FIN_MM} mm apart at ${d.heightMm} mm high, closer if it’s higher`],
        ['Held by', l.style.id === 'finline' ? 'A channel on the outside edge' : 'A rail fixed down along the edge'],
        ['Top rail', '50 x 16 mm'],
      ];
    default:
      return [];
  }
}
