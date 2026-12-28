/** The design in words: the customer's summary, and what the office reads with it. Never a price. */

import { metresText, type BarrierDesign, type Stair, type Turn } from './design';
import { glassMake } from './facts';
import { describeSide, gatePieces, layout, postCount, type Layout } from './layout';
import { GLASS_TYPES, liftOf, surfacesFor, topMm } from './styles';
import type { Project } from './types';

export const PROJECT_NAMES: Record<Project, string> = { balustrade: 'Balustrade', pool: 'Pool fence', boundary: 'Boundary fence' };
const FIXING_NAMES = { top: 'On top', side: 'On the side' } as const;
export const REST_NAMES = { wall: 'House or wall', fence: 'Another fence' } as const;
const CORNER_WORDS: Record<Turn, string> = { 90: 'outside corner', [-90]: 'inside corner', 45: 'outside 45° corner', [-45]: 'inside 45° corner', 0: 'carries on straight' };
export const cornerWords = (turn: Turn): string => CORNER_WORDS[turn];

/** What it stands on, as the customer would say it. */
export const groundName = (d: Pick<BarrierDesign, 'project' | 'place'>): string => (d.project === 'balustrade' && d.place === 'deck' ? 'Deck' : 'Ground');

export const totalMm = (d: Pick<BarrierDesign, 'sides'>): number => d.sides.reduce((t, s) => t + s.lengthMm, 0);
/** Along the slope, one rail. */
export const stairSlopeMm = (s: Pick<Stair, 'steps' | 'riseMm' | 'goingMm'>): number => Math.round((s.steps - 1) * Math.hypot(s.riseMm, s.goingMm));

export const hasGlass = (l: Layout): boolean => l.style.group === 'Glass';

/** Which sides of the stairs have a balustrade. With one, it is the side that carries on from the deck. */
const stairSides = (both: boolean, at: 'start' | 'end') => (both ? 'both sides' : `the ${at === 'start' ? 'right' : 'left'} only as you go up`);

export type SummaryRow = [label: string, value: string];

export function summaryRows(d: BarrierDesign, l: Layout = layout(d)): SummaryRow[] {
  const rows: SummaryRow[] = [['Style', `${l.style.name}, ${l.style.kind.charAt(0).toLowerCase()}${l.style.kind.slice(1)}`]];
  const each = d.sides.map((s, i) => `${String.fromCharCode(65 + i)} ${metresText(s.lengthMm)}`);
  rows.push(['Length', `${metresText(totalMm(d))}${each.length > 1 ? ` (${each.join(', ')})` : ''}`]);
  const stairs = [d.stairStart, d.stairEnd].flatMap((s, i) => (s ? [`${s.steps} steps up, ${metresText(s.widthMm)} wide, balustrade on ${stairSides(s.both, i ? 'end' : 'start')}`] : []));
  if (stairs.length) {
    const words = stairs.join(' and ');
    rows.push(['Stairs', words + (l.style.stairs ? '' : '. We’ll work these out with you')]);
  }
  const gates = l.sides.flatMap((s) => {
    const p = gatePieces(l, s);
    return p ? `${p.gateMm} mm wide on side ${s.letter}, with ${p.left.mm} mm to its left and ${p.right.mm} mm to its right` : [];
  });
  const gateRow = `Gate${gates.length > 1 ? 's' : ''}`;
  if (d.project === 'pool') {
    rows.push([gateRow, gates.length ? `${gates.join('; ')}. Self-closing and self-latching` : 'None yet']);
    if (l.missMm) rows.push(['Joins up', `No, there’s a ${Math.round(l.missMm)} mm gap`]);
    if (!l.closed) rows.push(['The rest', d.rest ? REST_NAMES[d.rest] : 'Not sure yet what closes it off']);
  }
  if (d.project === 'boundary') rows.push([gateRow, gates.join('; ') || 'None']);
  rows.push(['Height', liftOf(d) ? `${topMm(d)} mm (a ${d.heightMm} panel set ${liftOf(d)} up)` : `${d.heightMm} mm`]);
  rows.push(['Colour', d.colour]);
  if (hasGlass(l)) {
    const make = glassMake(d, l);
    rows.push(['Glass', `${GLASS_TYPES.find((g) => g.id === d.glass)!.name}${make ? `, ${make}` : ''}`]);
  }
  if (l.style.rail === 'optional') rows.push(['Top rail', d.rail ? 'Slim rail on the glass' : 'No rail']);
  if (d.project === 'balustrade' && d.place === 'path') rows.push(['For', 'A retaining wall or path']);
  rows.push([groundName(d), surfacesFor(d).find((s) => s.id === d.surface)!.name]);
  if (d.project === 'balustrade' && d.surface !== 'lawn') rows.push(['Fixing', FIXING_NAMES[d.fixing]]);
  return rows;
}

/** Where the line of the posts or glass runs, for this fixing. */
export const lineWords = (d: Pick<BarrierDesign, 'fixing'>): string => `Spacing is along the line it stands on, just ${d.fixing === 'side' ? 'off the face' : 'in from the edge'}.`;

/** Side by side, with what stands on each. */
export function setOutLines(d: BarrierDesign, l: Layout = layout(d)): string[] {
  const lines = l.sides.map((s) => {
    if (s.stair) {
      const { steps, riseMm, goingMm, widthMm, both, dir } = s.stair;
      const where = dir === 'out' ? 'straight out from' : 'carrying on along';
      const size = `${steps} steps up of ${riseMm} including the last onto the deck, so ${steps - 1} treads of ${goingMm}, ${metresText(stairSlopeMm(s.stair))} along the slope, ${widthMm} wide`;
      return `Stairs ${where} the deck: ${size}, balustrade on ${stairSides(both, s.slope > 0 ? 'start' : 'end')}: ${describeSide(l, s)}${s.far && l.style.stairs ? `, and on the far side ${describeSide(l, s.far)}` : ''}`;
    }
    const side = d.sides[s.index];
    const words = cornerWords(side.turn);
    const article = /^[aeiou]/.test(words) ? 'an ' : side.turn ? 'a ' : '';
    return `${s.name}: ${s.lengthMm} mm, ${describeSide(l, s)}${s.index < d.sides.length - 1 ? `, then ${article}${words}` : ''}`;
  });
  const posts = postCount(l);
  if (posts && l.style.build !== 'miniposts') lines.push(`${posts} posts in all${l.style.stairs || !l.sides.some((s) => s.stair) ? '' : ', not counting the stairs'}`);
  if (l.closed) lines.push('Joins up all the way round');
  if (l.missMm) lines.push(`Doesn’t join up: a ${Math.round(l.missMm)} mm gap between the last side and side A`);
  return lines;
}
