/**
 * Everything that is worked out from a design, for the office: the set-out,
 * what to price, and what to look at first.
 *
 * It is worked out again by the server from the design it was sent, never
 * taken from the customer's browser. It holds no prices.
 */

import { inStyle, isMixed, metresText, type BarrierDesign } from './design';
import { countedSides, gatePieces, layout, needsBarrier, postCount, type Layout, type SideLayout } from './layout';
import { GLASS_TYPES, liftOf, mountOf, useOf } from './styles';
import { changesAt, setOutLines, stairSlopeMm, styleNames, summaryRows, totalMm, type SummaryRow } from './summary';
import { supplierName, type BarrierStyle, type StyleUse, type SupplierId, type Use } from './types';

/** One opening, pane or fence panel. Widths are post centre to post centre where there are posts, and clear glass where there are none. */
export interface BarrierPanel {
  side: string;
  widthMm: number;
  heightMm: number;
  /** Down the stairs. The width is measured level. */
  stair?: true;
}

export type BarrierUnit = 'm' | 'each' | 'job';

/** Something to put a price on. */
export interface BarrierLine {
  /** What it is the price of, the same on every job: barrier:bl-delta-1200-bay. */
  key: string;
  description: string;
  quantity: number;
  unit: BarrierUnit;
  /** The supplier's own order code, where it has one. */
  code?: string;
}

export interface BarrierSpec {
  kind: 'barrier';
  /** The level sides added up, without stairs. */
  totalRunWidthMm: number;
  heightMm: number;
  /** For lists: "Ascot balustrade". */
  name: string;
  /** Whose range it is. The first side's, where they are mixed, and so is the figure under it. */
  supplier: SupplierId;
  use: Use;
  /** The most between centres this was set out to. */
  mostMm: number;
  panels: BarrierPanel[];
  posts: number;
  gates: number;
  summary: SummaryRow[];
  setOut: string[];
  lines: BarrierLine[];
  /** For the office: what the figures rest on. */
  notes: string[];
  /** Things about this job to sort out before it is priced. */
  warnings: { id: string; message: string }[];
  /** Nothing about a fence stops it being looked at, so this is always empty. Lists count it. */
  blockingIssues: string[];
}

/** The short name for a job list. */
const PROJECT_WORDS = { balustrade: 'balustrade', pool: 'pool fence', boundary: 'fence' } as const;
export function barrierName(style: BarrierStyle, project: BarrierDesign['project']): string {
  const word = PROJECT_WORDS[project];
  // "Frameless pool glass pool fence" says it twice.
  if (project === 'pool' && /pool/i.test(style.name)) return `${style.name} fence`;
  return /fence$/i.test(style.name) && project !== 'balustrade' ? `${style.name}${project === 'pool' ? ' round a pool' : ''}` : `${style.name} ${word}`;
}

/** A full panel of a fence, from its plain boundary centres. */
const panelMm = (style: BarrierStyle): number => Math.max(...Object.values(style.uses.boundary?.centres.ground ?? {}));

const round2 = (n: number) => Math.round(n * 100) / 100;
/** Metres to a centimetre, as a quote counts them. */
const m = (mm: number) => round2(mm / 1000);

export const priceKey = (style: BarrierStyle, heightMm: number, what: string): string => `barrier:${style.priceCode}-${heightMm}-${what}`;

/** One gate price stands for every Boundaryline range. */
export const BOUNDARYLINE_GATE_KEY = 'barrier:bl-gate';
export const gateKey = (style: BarrierStyle, heightMm: number): string =>
  style.supplier === 'boundaryline' ? BOUNDARYLINE_GATE_KEY : `barrier:${style.gateCode ?? style.priceCode}-${heightMm}-gate`;

/** What the colour is the colour of, beside glass, so nobody reads "clear glass, Black". */
const GLASS_HELD_BY: Partial<Record<BarrierStyle['build'], string>> = { miniposts: 'fixings', points: 'fixings', channel: 'channel' };

/** The gate openings on a job, each size once. */
const openings = (sides: readonly SideLayout[]): number[] => [...new Set(sides.flatMap((s) => gatePieces(s)?.gateMm ?? []))].sort((a, b) => a - b);

/** The part of a job in one range: all of it, unless they are mixed. */
interface Part {
  style: BarrierStyle;
  /** The design as this range has it: its own colour, and nothing of the others. */
  d: BarrierDesign;
  /** The level sides in it. */
  level: SideLayout[];
  mostMm: number;
  runMm: number;
}
const partsOf = (d: BarrierDesign, l: Layout): Part[] =>
  l.styles.map((style) => {
    const level = l.sides.filter((s) => !s.stair && s.style === style);
    return { style, d: inStyle(d, style), level, mostMm: level[0]!.mostMm, runMm: level.reduce((t, s) => t + s.lengthMm, 0) };
  });

function priceLines({ style, d, level, mostMm }: Part): BarrierLine[] {
  const lines: BarrierLine[] = [];
  const h = d.heightMm;
  // Read by the customer on a quote, so each says the whole thing: what it is, how high, what glass, what colour.
  const name = barrierName(style, d.project);
  const glass = style.group === 'Glass' ? `, ${GLASS_TYPES.find((g) => g.id === d.glass)!.words} glass` : '';
  const made = `${h} mm high${glass}, ${d.colour}${glass && ` ${GLASS_HELD_BY[style.build] ?? 'frame'}`}`;
  const code = style.codes?.[h];
  const line = (what: string, description: string, quantity: number, unit: BarrierUnit, supplierCode?: string) => {
    if (quantity > 0) lines.push({ key: priceKey(style, h, what), description, quantity, unit, ...(supplierCode ? { code: supplierCode } : {}) });
  };
  const gates = level.flatMap((s) => s.gate ?? []);
  // The gates are priced on their own, so the metres stop either side of them.
  const metres = m(level.reduce((t, s) => t + s.lengthMm - (s.gate ? s.gate.x1 - s.gate.x0 : 0), 0));

  if (style.build === 'fence') {
    const bays = level.reduce((t, s) => t + s.bays.length, 0);
    // A supplier's price by the metre is for whole panels. Its own sheets differ by 5 mm on what that is.
    if (style.priceBy === 'metre-and-job' && mostMm >= panelMm(style) - 10) {
      line('m', `${name}, ${made}`, metres, 'm', code);
      line('job', `${name}, set amount for the job`, 1, 'job');
    } else {
      line('bay', `${name}, ${made}: panel, post and brackets`, bays, 'each', code);
      line('post', `${name}, ${made}: end post and cap`, postCount({ sides: level }) - bays, 'each');
    }
  } else {
    line('m', `${name}, ${made}`, metres, 'm');
    const flights = [d.stairStart, d.stairEnd].filter((s) => s !== undefined);
    line('stairs-m', `${name} down the stairs, measured along the slope, ${made}`, m(flights.reduce((t, s) => t + stairSlopeMm(s) * (s.both ? 2 : 1), 0)), 'm');
  }
  if (gates.length) {
    // Its width is why the metres come to less than the length of the fence.
    lines.push({ key: gateKey(style, h), description: `${style.name} gate, ${openings(level).join(' and ')} mm opening, ${made}`, quantity: gates.length, unit: 'each' });
  }
  return lines;
}

const POOL_GATE_RULE = 'A pool gate has to open away from the pool, and close and latch itself (NZBC F9).';

function officeNotes({ style, d, level, mostMm, runMm }: Part, spec: StyleUse): string[] {
  const out = [`Set out at no more than ${mostMm} mm ${style.build === 'fins' ? 'between fins' : style.build === 'channel' || style.build === 'points' || style.build === 'miniposts' ? 'a pane' : 'between post centres'}.`];
  if (spec.wind?.[d.heightMm]) out.push(`That is good up to the ${spec.wind[d.heightMm]} wind zone at ${d.heightMm} high.`);
  if (style.build === 'fence' && mountOf(d) === 'top' && spec.centres.top?.[d.heightMm] !== spec.centres.ground?.[d.heightMm]) out.push('That is the closer spacing for posts on a base plate.');
  if (spec.hold) out.push(spec.hold);
  out.push(...(spec.notes ?? []));
  if (level.some((s) => s.gate)) {
    const open = level.reduce((t, s) => t + (gatePieces(s)?.gateMm ?? 0), 0);
    if (style.build !== 'fence' || (style.priceBy === 'metre-and-job' && mostMm >= panelMm(style) - 10)) out.push(`Priced on ${metresText(runMm - open)}: the ${metresText(runMm)} less the gate.`);
    const stock = style.gateMm && style.gateMm - style.postMm;
    if (stock && openings(level).some((mm) => mm !== stock)) out.push(`${supplierName(style.supplier)}’s stock gate is for an opening of ${stock}. This one is ${openings(level).join(' and ')}, so it is made to size and the price held here may not cover it.`);
    if (style.gateNote) out.push(style.gateNote);
    if (d.project === 'pool') out.push(POOL_GATE_RULE);
  }
  if (style.stock && style.finishes === 'powder' && !style.stock.includes(d.colour)) out.push(`${supplierName(style.supplier)} keeps ${style.name} in ${style.stock.join(' and ')}. ${d.colour} is made to order.`);
  return out;
}

function toSortOut(d: BarrierDesign, l: Layout): BarrierSpec['warnings'] {
  const { style } = l;
  const out: BarrierSpec['warnings'] = [];
  const letters = (test: (s: Layout['sides'][number]) => boolean) => l.sides.filter(test).map((s) => s.letter);
  if (style.id === 'panorama') {
    // Unex Panorama panes: 1200 or wider with no rail, 800 with one.
    const least = d.rail ? 800 : 1200;
    const narrow = letters((s) => s.bays.some((b) => b.x1 - b.x0 < least));
    if (narrow.length) out.push({ id: 'pane-narrow', message: `Panes under ${least} on side ${narrow.join(', ')}. Unex wants ${least} or wider for Panorama ${d.rail ? 'with' : 'without'} a rail.` });
  }
  const tight = letters((s) => s.gateNeedsMm !== undefined);
  if (isMixed(d)) out.push({ id: 'mixed', message: `The style changes where sides ${changesAt(l)} meet. It is drawn with one post at the corner for both, so settle that post and how each side fixes to it.` });
  if (tight.length) out.push({ id: 'gate-tight', message: `They want a gate on side ${tight.join(', ')}, but the side is too short for one.` });
  const short = d.sides.flatMap((s, i) => (l.sides.some((x) => x.index === i && !x.posts.length && !x.bays.length) ? [String.fromCharCode(65 + i)] : []));
  if (short.length) out.push({ id: 'side-short', message: `Side ${short.join(', ')} is too short to set anything out on.` });
  if ((d.stairStart || d.stairEnd) && !style.stairs) out.push({ id: 'stairs-by-hand', message: `${style.name} on stairs is worked out by hand. The stairs are ${style.build === 'fence' ? 'drawn as a guide, and not in the price' : 'priced along the slope but not set out'}.` });
  if ([d.stairStart, d.stairEnd].some((s) => s && !s.both && needsBarrier(s))) out.push({ id: 'stairs-one-side', message: 'The stairs fall a metre or more with a balustrade on one side only. Check there is a wall on the other.' });
  if (d.project === 'pool' && l.closed && !l.sides.some((s) => s.gate)) out.push({ id: 'no-gate', message: 'The fence goes all the way round with no gate in it.' });
  if (l.missMm) out.push({ id: 'no-join', message: `The last side misses the first by ${Math.round(l.missMm)} mm.` });
  if (d.surface === 'unsure') out.push({ id: 'surface', message: 'They are not sure what it stands on. It is set out for posts on a base plate.' });
  for (const { style, mostMm, runMm } of partsOf(d, l)) {
    if (style.priceBy !== 'metre-and-job') continue;
    const whole = mostMm >= panelMm(style) - 10;
    if (!whole) out.push({ id: 'ask-price', message: `${supplierName(style.supplier)} only gives a price for whole ${panelMm(style)} mm panels, and ${isMixed(d) ? style.name : 'this one'} needs posts closer. Ask them to price it.` });
    else if (runMm < 3000) out.push({ id: 'ask-price', message: `${supplierName(style.supplier)}’s guide prices start at 3 m. Ask them about a run this short.` });
  }
  return out;
}

/** Work a design out. Throws a RangeError when it is not one that can be set out; a read document always is. */
export function computeBarrier(d: BarrierDesign): BarrierSpec {
  const l = layout(d);
  const { style } = l;
  const use = useOf(d);
  const spec = (s: BarrierStyle): StyleUse => {
    const found = s.uses[use];
    if (!found) throw new RangeError(`${s.name} can’t be used for this.`);
    return found;
  };
  const parts = partsOf(d, l);
  const mixed = isMixed(d);
  const panels = countedSides(l).flatMap((s) =>
    [...s.bays, ...(s.far?.bays ?? [])].map((b): BarrierPanel => ({ side: s.letter, widthMm: Math.round(b.x1 - b.x0), heightMm: d.heightMm, ...(s.stair ? { stair: true } : {}) }))
  );
  return {
    kind: 'barrier',
    totalRunWidthMm: totalMm(d),
    heightMm: d.heightMm + liftOf(d),
    name: mixed ? `Mixed ${PROJECT_WORDS[d.project]}, ${styleNames(l)}` : barrierName(style, d.project),
    supplier: style.supplier,
    use,
    mostMm: l.mostMm,
    panels,
    posts: postCount(l),
    gates: l.sides.filter((s) => s.gate).length,
    summary: summaryRows(d, l),
    setOut: setOutLines(d, l),
    lines: parts.flatMap(priceLines),
    notes: [...new Set(parts.flatMap((p) => officeNotes(p, spec(p.style)).map((note) => (mixed && note !== POOL_GATE_RULE ? `${p.style.name}: ${note}` : note))))],
    warnings: toSortOut(d, l),
    blockingIssues: [],
  };
}

export const isBarrierSpec = (v: unknown): v is BarrierSpec => typeof v === 'object' && v !== null && (v as { kind?: unknown }).kind === 'barrier';
