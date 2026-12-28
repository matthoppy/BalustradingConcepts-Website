/**
 * What a balustrade is made of, for the customer to read under the style they pick.
 *
 * Every size is from the Portal or a Unex manual: Avon's glass from NZBAL-B13.1
 * table 1, the rest of the glass in glass.ts, posts and rails from the profile
 * lists (A13.1, E13.0). A style with no figures here says nothing.
 */

import type { BarrierDesign } from './design';
import { glassesFor, glassNeed } from './glass';
import { layout, PANE_GAP_MM, type Layout } from './layout';
import { GLASS_TYPES, useOf } from './styles';
import { supplierName, type BarrierStyle } from './types';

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
  const need = glassNeed({ style: l.style.id, heightMm: d.heightMm, rail: d.rail });
  if (!need) return undefined;
  const mm = l.style.id === 'avon' ? avonMm(d, l) : need.mm;
  return `${mm ? `${mm} mm ` : ''}${need.laminated ? LAMINATED : TOUGHENED}`;
}

/** Just the thickness, such as "8 mm", where there is a figure for it. */
export const glassThick = (d: BarrierDesign): string | undefined => /^[\d.]+ mm/.exec(glassMake(d) ?? '')?.[0];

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

/** The kinds of glass it comes in, as "Clear. Also grey tint or Etchlite up to 1000 mm high". */
function glassChoices(d: BarrierDesign, style: BarrierStyle): string {
  const { heights } = style.uses[useOf(d)]!;
  const any = heights.filter((heightMm) => glassesFor({ style: style.id, heightMm, rail: d.rail }).length === GLASS_TYPES.length);
  if (any.length === heights.length) return 'Clear, grey tint or Etchlite';
  if (!any.length) return style.rail === 'optional' && !d.rail ? 'Clear only without a rail' : 'Clear only';
  // Taller takes thicker glass, so it is always the lower heights that come in every kind.
  return `Clear. Also grey tint or Etchlite up to ${Math.max(...any)} mm high`;
}

const POSTS: Fact = ['Posts', '50 x 50 mm aluminium'];
const TOP_RAIL: Fact = ['Top rail', '64 x 30 mm'];
const BOTTOM_RAIL: Fact = ['Bottom rail', '36 x 28 mm'];
const GAPS = 'with gaps under 100 mm';
const FIN_MM = 12;

/** What the customer is told about the style, sized for this design. Empty for a range with no figures here. */
export function styleFacts(d: BarrierDesign, l: Layout = layout(d)): Fact[] {
  const glass = (): Fact => ['Glass', glassByHeight(d, l.style)];
  const choices = (): Fact => ['Comes in', glassChoices(d, l.style)];
  const between: Fact = ['Panel gaps', `${PANE_GAP_MM} mm`];
  // The slim rail Unex and Opus make only fits glass up to 13.5 mm.
  const slim: Fact = ['Top rail', d.rail ? `Slim rail on the glass${d.heightMm <= (l.style.id === 'arena' ? 1000 : 1100) ? ', 25 x 21 mm' : ''}` : 'None. You can add a slim one in the next step'];
  switch (l.style.id) {
    case 'avon':
      return [
        glass(),
        choices(),
        ['Held by', `The top and bottom rails, ${AVON_POST_GAP_MM} mm clear of each post`],
        POSTS,
        TOP_RAIL,
        BOTTOM_RAIL,
      ];
    case 'siena':
      return [glass(), choices(), ['Held by', 'The posts each side and the top rail'], POSTS, TOP_RAIL, ['Bottom rail', 'None']];
    case 'spectra':
      return [glass(), choices(), ['Held by', 'The posts each side, with a 90 mm gap under the top rail'], POSTS, TOP_RAIL, ['Bottom rail', 'None']];
    case 'panorama':
      return [glass(), choices(), ['Held by', 'A 150 mm high channel on the outside edge'], between, slim];
    case 'arena':
      return [
        d.rail ? glass() : ['Glass', 'Toughened laminated safety glass. We’ll confirm the thickness with you'],
        choices(),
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

/** What every fence can say, whatever else is known about it. Glass on mini posts has no maker's name on it. */
export function fenceFacts(d: Pick<BarrierDesign, 'project' | 'place'>, { supplier, uses }: BarrierStyle): Fact[] {
  if (d.project === 'balustrade') return [];
  const { heights } = uses[useOf(d)]!;
  const list = heights.length > 1 ? `${heights.slice(0, -1).join(', ')} or ${heights[heights.length - 1]}` : heights[0];
  const height: Fact = ['Height', `${list} mm`];
  return supplier === 'mini-post' ? [height] : [height, ['Made by', supplierName(supplier)]];
}
