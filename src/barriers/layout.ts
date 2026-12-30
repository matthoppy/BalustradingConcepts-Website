/**
 * Sets out a design: where every post, pane and gate goes along each side.
 *
 * Plan coordinates are mm, x to the right and y away from the viewer. Each side is walked with the
 * deck (or the pool) on the left hand. Along a side, `x` runs from its measured start and `z` is
 * square to it, plus = outwards. The 3D view, the plan and the written set-out all read this.
 *
 * The rules are Balustrading Concepts' own, from its Portal (docs/DESIGNER-RULES.md there): the cap
 * runs 25 past the last post; side fixed corners have two posts, each 50 in from the corner to the
 * edge of the post; top fixed corners share one post; panes are 20 apart; gaps between bars stay
 * under 100. A fence has no cap to run past, so its end post stands at the end of the line.
 *
 * A pool fence can change range from one side to the next. All its sides stand on one line, set in as
 * far as the range that needs the most, and one post does the corner for both (our figure). It is a
 * fence's own post where there is one, as panels need theirs and a top rail can stop against it.
 */
import { flightMm, stylesIn, type BarrierDesign, type SideGate, type Stair } from './design';
import { heldBy, plateInsetMm } from './fixings';
import { centresFor } from './styles';
import type { BarrierStyle } from './types';

export interface Pt {
  x: number;
  y: number;
}
export interface Post {
  x: number;
  kind: 'post' | 'gate' | 'mini';
  /** Drawn and counted by the side round the corner, and only set out from here. */
  shared?: boolean;
}
export interface Span {
  x0: number;
  x1: number;
}
/** The clear opening, between the posts or the panes each side of it. */
export interface Gate extends Span {
  hinge: 'start' | 'end';
}
export interface SideLayout {
  key: string;
  /** "Side A", or "Stairs". */
  name: string;
  letter: string;
  /** Which entry of design.sides it is, or -1 for stairs. */
  index: number;
  style: BarrierStyle;
  /** The most between post centres, fin centres, or across a pane, for this range. */
  mostMm: number;
  stair?: Stair;
  from: Pt;
  to: Pt;
  /** Heading in radians. */
  angle: number;
  lengthMm: number;
  /** Height at the start, and the change in height per mm along. */
  y0: number;
  slope: number;
  /** Tangent of half the corner angle at each end: how far a line moves along per mm outwards. 0 at a free end. */
  tan0: number;
  tan1: number;
  joined0: boolean;
  joined1: boolean;
  /** Where the rail starts and stops when nothing joins it. The far rail on stairs starts back on the deck. */
  free0: number;
  free1: number;
  /** Where stairs run square off a level side, its top rail runs through and the stair rail butts into it. */
  meet0?: 'through' | 'butts';
  meet1?: 'through' | 'butts';
  /** The range on the side before and the side after, where it is not this one. */
  before?: BarrierStyle;
  after?: BarrierStyle;
  /** The top rail stops square at that corner, as the next side has none to mitre it to. */
  square0?: boolean;
  square1?: boolean;
  /** How far outside the measured line the posts or glass stand. */
  z: number;
  posts: Post[];
  /** Openings between posts (centre to centre), or the clear glass panes when there are no posts. */
  bays: Span[];
  gate?: Gate;
  /** The gate that was asked for doesn't fit. This is how long the side would have to be. */
  gateNeedsMm?: number;
  /** Where the top rail runs. A gate breaks it, just past the post each side. */
  rails: Span[];
  /** The matching rail on the other side of a stair, set out on its own: nothing joins it at the top. */
  far?: SideLayout;
}
export interface Layout {
  /** The range, and the most between its centres. Where they are mixed these are the first side's, and each side has its own. */
  style: BarrierStyle;
  mostMm: number;
  /** Every range in it, each once. */
  styles: BarrierStyle[];
  heightMm: number;
  sides: SideLayout[];
  /** The deck or the pool surround: the line walked, closed off along the house side. */
  area: Pt[];
  /** The edges of the area with nothing of ours along them and no stairs: the house, side walls, or whatever closes off a pool. */
  walls: { from: Pt; to: Pt }[];
  closed: boolean;
  /** For an all round fence whose last side misses the start, by how much. */
  missMm?: number;
  /** Highest fall down the stairs. */
  dropMm: number;
}

/** Rail past the outside of the last post. */
export const CAP_PAST_POST_MM = 25;
const endPostMm = (style: BarrierStyle) => (style.build === 'fence' ? 0 : CAP_PAST_POST_MM) + style.postMm / 2;
/** The top rail is this much wider than the posts, each side, and runs past a gate post by the same. */
const CAP_PAST_GATE_POST_MM = 7;
/** On a deck the end post stands 50 off the house to its edge, so the cap still runs past it and stops short of the wall. */
const HOUSE_GAP_MM = 50;
/** How far back onto the deck the far stair rail starts, so its top post is clear of the first step. */
const FAR_ON_DECK_MM = 90;
/** Side fixed corner: 50 from the corner to the edge of the post. */
const sideCornerMm = (style: BarrierStyle) => 50 + style.postMm / 2;
/** Clear gap between panes: 20 on a balustrade. 40 round a pool is our figure, under the 100 limit. */
export const PANE_GAP_MM = 20;
const POOL_PANE_GAP_MM = 40;
/** Frameless panes stop this short of the corner line, each side. */
const PANE_CORNER_MM = 12;
/** First fin from a free rail end, and from a corner (Portal: Topline 28, Finline 65). */
const FIN_END_MM = 55;
const FIN_CORNER_MM = { side: 65, top: 28 } as const;

/** Glass left beside a gate at the end of a side, so the hinge or latch has something to sit on. Our figure. */
const GATE_SIDE_PANE_MM = 400;
/** Clear between posts, the narrowest panel worth making beside a gate. Any less and the gate goes up against the end. Our figure. */
const GATE_SIDE_PANEL_MM = 100;
/** Between posts there has to be at least this much fence beside a gate, along the post centres. */
const GATE_SPARE_MM = 250;

/** Glass and fins that stand up on their own. */
const NO_POSTS: readonly BarrierStyle['build'][] = ['channel', 'points', 'miniposts', 'fins'];
const postless = (style: BarrierStyle) => NO_POSTS.includes(style.build);
/** Posts with a top rail running over them. A fence's rails stop at its posts. */
const capped = (style: BarrierStyle) => !postless(style) && style.build !== 'fence';
/** The corner post is the side before's, unless that side is all glass, or has a top rail to stop against the next side's fence post. */
const nextHasPost = (before: BarrierStyle, after: BarrierStyle) => !postless(after) && (postless(before) || (capped(before) && !capped(after)));

const rad = (deg: number) => (deg * Math.PI) / 180;
export const evenly = (a: number, b: number, max: number) => {
  const n = Math.max(1, Math.ceil((b - a) / max - 1e-6));
  return Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n);
};

/** How far out from the measured line things stand, by style and fixing. */
export function lineOffset(style: BarrierStyle, d: BarrierDesign): number {
  const side = d.fixing === 'side';
  switch (style.build) {
    case 'channel':
      return 34; // Unex VD.61: glass centre from the back of the channel.
    case 'points':
      return 36; // 30 spacer and half of 12 mm glass.
    case 'miniposts':
      return side ? 45 : -Math.max(70, plateInsetMm(style, d));
    case 'fins':
      return side ? 20 : -Math.max(45, plateInsetMm(style, d));
    case 'fence':
      return -Math.max(style.postMm / 2 + 35, plateInsetMm(style, d));
    default:
      // Extreme posts stand off the face by the plate behind them.
      return side ? (heldBy(style, d).plate?.thickMm ?? 0) + (style.postDeepMm ?? style.postMm) / 2 : -plateInsetMm(style, d);
  }
}

/** A flight that falls this far has something to fall off, and one that wide needs carrying: both get 90 stringers. */
const BIG_FALL_MM = 1000;
const BIG_WIDTH_MM = 1200;
/** NZBC F4 asks for a barrier where people could fall this far. */
export const needsBarrier = (stair: Pick<Stair, 'steps' | 'riseMm'>): boolean => stair.steps * stair.riseMm >= BIG_FALL_MM;

/**
 * The straight edge down a flight that a balustrade stands on or is fixed to: a timber stringer, or a
 * kerb on concrete steps. Given as how far out it is, like `z`. Undefined where posts stand on the treads.
 */
export function stairEdge(style: BarrierStyle, d: BarrierDesign, stair: Stair): Span | undefined {
  const timber = d.surface === 'timber' || d.surface === 'unsure';
  const side = d.fixing === 'side';
  const big = needsBarrier(stair) || stair.widthMm > BIG_WIDTH_MM;
  // Side fixed posts, and glass and fins with no posts, need something straight however small the steps.
  const straight = side || style.build === 'miniposts' || style.build === 'fins';
  if (timber ? !big && !straight : !straight) return undefined;
  const wide = timber ? 90 : 150;
  if (side) return { x0: -wide, x1: 0 };
  const out = Math.min(0, lineOffset(style, d) + wide / 2);
  return { x0: out - wide, x1: out };
}

/** Panes filling a run, all the same width and no wider than `max`. */
function panes(a: number, b: number, max: number, gap: number): Span[] {
  const span = b - a;
  if (span < 60) return [];
  const n = Math.max(1, Math.ceil((span + gap) / (max + gap) - 1e-6));
  const w = (span - gap * (n - 1)) / n;
  return Array.from({ length: n }, (_, i) => ({ x0: a + i * (w + gap), x1: a + i * (w + gap) + w }));
}

/** Mini posts under a pane: about a fifth in from each end. A narrow pane gets one. */
export function miniPostsFor(p: Span): number[] {
  const w = p.x1 - p.x0;
  if (w < 450) return [(p.x0 + p.x1) / 2];
  const inset = Math.min(280, w * 0.22);
  return [p.x0 + inset, p.x1 - inset];
}

/** Round fixings along a pane: 150 in from each end, then at 400 centres or closer. Our figures. */
export function pointsFor(p: Span): number[] {
  const inset = Math.min(150, (p.x1 - p.x0) / 4);
  return evenly(p.x0 + inset, p.x1 - inset, 400);
}

/** The figure a design is set out from. There is never a stand-in for a missing one. */
export function mostMm(style: BarrierStyle, d: BarrierDesign): number {
  const most = centresFor(style, d)?.[d.heightMm];
  if (most === undefined) throw new RangeError(`${style.name} has no spacing for ${d.heightMm} high fixed this way.`);
  return most;
}

/**
 * Where a gate's opening starts, when it can go anywhere from `a` to `b`. What is left each side is
 * never under `least`, unless `flush` lets the gate go right up against the end.
 */
function gateStart(gate: SideGate, lengthMm: number, a: number, b: number, least: number, flush: boolean): number {
  const free = b - a - gate.wideMm;
  const wanted = { start: 0, middle: (lengthMm - gate.wideMm) / 2 - a, end: free };
  const fit = (mm: number) => (flush && mm < least / 2 ? 0 : Math.max(mm, least));
  const right = fit(free - fit(typeof gate.at === 'number' ? gate.at - a : wanted[gate.at]));
  const left = free - right;
  return a + (left < least && flush ? 0 : left);
}

function setOut(s: SideLayout, d: BarrierDesign, gate?: SideGate) {
  const { style, mostMm: max } = s;
  // The corner line at this distance out.
  const start = s.joined0 ? -s.z * s.tan0 : s.free0;
  const end = s.joined1 ? s.lengthMm + s.z * s.tan1 : s.free1;
  const bent = (tan: number) => Math.abs(tan) > 0.01;
  // Stairs are measured level here, so keep the centres along the slope inside the maximum.
  const most = max / Math.hypot(1, s.slope);
  s.rails = [{ x0: start, x1: end }];

  if (style.build === 'fins') {
    const corner = FIN_CORNER_MM[d.fixing];
    const free = s.stair ? CAP_PAST_POST_MM + 6 : FIN_END_MM;
    const a = start + (s.joined0 && bent(s.tan0) ? corner : s.joined0 ? max / 2 : free);
    const b = end - (s.joined1 && bent(s.tan1) ? corner : s.joined1 ? max / 2 : free);
    s.posts = [];
    s.bays = b > a ? [{ x0: a, x1: b }] : [];
    return;
  }

  if (style.build === 'channel' || style.build === 'points' || style.build === 'miniposts') {
    const pool = d.project === 'pool';
    const gap = pool ? POOL_PANE_GAP_MM : PANE_GAP_MM;
    // Clear of the corner, or of the post standing there when the next side is in a range with posts.
    const clear = (tan: number, next?: BarrierStyle) => (next && !postless(next) ? next.postMm / 2 + gap : bent(tan) ? PANE_CORNER_MM : gap / 2);
    const a = start + (s.joined0 ? clear(s.tan0, s.before) : 0);
    const b = end - (s.joined1 ? clear(s.tan1, s.after) : 0);
    if (gate) {
      const short = gate.wideMm + 2 * GATE_SIDE_PANE_MM - (b - a);
      if (short > 0) s.gateNeedsMm = s.lengthMm + short;
      else s.gate = opening(gateStart(gate, s.lengthMm, a, b, GATE_SIDE_PANE_MM, false), gate.wideMm, a, b);
    }
    s.bays = s.gate ? [...panes(a, s.gate.x0, most, gap), ...panes(s.gate.x1, b, most, gap)] : panes(a, b, most, gap);
    s.posts = style.build === 'miniposts' ? s.bays.flatMap((p) => miniPostsFor(p).map((x) => ({ x, kind: 'mini' as const }))) : [];
    return;
  }

  // Posts, with something between them.
  const side = d.fixing === 'side';
  const cornerIn = side ? sideCornerMm(style) : 0;
  const onDeck = d.project === 'balustrade' && d.place === 'deck' && style.build !== 'fence' && !s.stair;
  const endPost = onDeck ? HOUSE_GAP_MM + style.postMm / 2 : endPostMm(style);
  // On the bottom tread the whole plate has to be back from the nosing.
  const bottomPost = s.stair && !side && !stairEdge(style, d, s.stair) ? Math.max(endPost, (heldBy(style, d).plate?.alongMm ?? 0) / 2 + 15) : endPost;
  const half = style.postMm / 2;
  // Where the corner post is the other side's, it may be wider than the ones here.
  const shared0 = s.joined0 && !(side && bent(s.tan0)) && !(s.before && nextHasPost(s.before, style));
  const shared1 = s.after !== undefined && nextHasPost(style, s.after);
  const wider = (next?: BarrierStyle) => (next ? next.postMm / 2 - half : 0);
  const first = s.joined0 ? (bent(s.tan0) && side ? cornerIn : start + (shared0 ? wider(s.before) : 0)) : s.free0 + (s.slope > 0 ? bottomPost : endPost);
  const last = s.joined1 ? (bent(s.tan1) && side ? s.lengthMm - cornerIn : end - (shared1 ? wider(s.after) : 0)) : s.free1 - (s.slope < 0 ? bottomPost : endPost);
  if (onDeck) s.rails = [{ x0: s.joined0 ? start : first - endPostMm(style), x1: s.joined1 ? end : last + endPostMm(style) }];
  if (capped(style)) {
    s.square0 = s.before && !capped(s.before);
    s.square1 = s.after && !capped(s.after);
    // Over its own corner post, or up to the face of theirs.
    if (s.square0) s.rails[0]!.x0 = shared0 ? first + half : start - endPostMm(style);
    if (s.square1) s.rails[0]!.x1 = shared1 ? last - half : end + endPostMm(style);
  }
  const [cap] = s.rails;
  let runs: Span[] = [{ x0: first, x1: last }];
  if (gate) {
    const short = gate.wideMm + style.postMm + GATE_SPARE_MM - (last - first);
    if (short > 0) s.gateNeedsMm = s.lengthMm + short;
    else {
      const [a, b] = [first + half, last - half];
      s.gate = opening(gateStart(gate, s.lengthMm, a, b, style.postMm + GATE_SIDE_PANEL_MM, true), gate.wideMm, a, b);
      runs = [
        { x0: first, x1: s.gate.x0 - half },
        { x0: s.gate.x1 + half, x1: last },
      ].filter((r) => r.x1 - r.x0 > 1);
    }
  }
  const posts = new Map<number, Post>();
  s.bays = [];
  for (const run of runs) {
    const at = evenly(run.x0, run.x1, most);
    at.forEach((x) => posts.set(Math.round(x * 10), { x, kind: 'post' }));
    for (let i = 1; i < at.length; i++) s.bays.push({ x0: at[i - 1], x1: at[i] });
  }
  if (s.gate) for (const x of [s.gate.x0 - half, s.gate.x1 + half]) posts.set(Math.round(x * 10), { x, kind: 'gate' });
  s.posts = [...posts.values()].sort((p, q) => p.x - q.x);
  if (shared0 && s.posts.length) s.posts[0].shared = true;
  if (shared1 && s.posts.length) s.posts[s.posts.length - 1].shared = true;
  // A fence's top rail is part of its panels, so it stops at the posts.
  if (s.gate)
    s.rails =
      style.build === 'fence'
        ? runs
        : [
            { x0: cap!.x0, x1: s.gate.x0 + CAP_PAST_GATE_POST_MM },
            { x0: s.gate.x1 - CAP_PAST_GATE_POST_MM, x1: cap!.x1 },
          ];
}

export function layout(d: BarrierDesign): Layout {
  const styles = stylesIn(d);
  const style = styles[0]!;
  const z = Math.min(...styles.map((s) => lineOffset(s, d)));
  const sides: SideLayout[] = [];
  const headings: number[] = [];
  let heading = 0;
  d.sides.forEach((s, i) => {
    headings.push(heading);
    if (i < d.sides.length - 1) heading += rad(s.turn);
  });
  const spin = -headings[frontSide(d.sides, headings)]!;
  let at: Pt = { x: 0, y: 0 };
  const step = (p: Pt, angle: number, mm: number): Pt => ({ x: p.x + Math.cos(angle) * mm, y: p.y + Math.sin(angle) * mm });

  const blank = (key: string, name: string, letter: string, index: number, from: Pt, angle: number, lengthMm: number, own = style): SideLayout => ({
    key,
    name,
    letter,
    index,
    style: own,
    mostMm: mostMm(own, d),
    from,
    to: step(from, angle, lengthMm),
    angle,
    lengthMm,
    y0: 0,
    slope: 0,
    tan0: 0,
    tan1: 0,
    joined0: false,
    joined1: false,
    free0: 0,
    free1: lengthMm,
    z,
    posts: [],
    bays: [],
    rails: [],
  });

  d.sides.forEach((s, i) => {
    const letter = String.fromCharCode(65 + i);
    const side = blank(letter, `Side ${letter}`, letter, i, at, headings[i] + spin, s.lengthMm, styles.find((x) => x.id === s.style));
    sides.push(side);
    at = side.to;
  });
  const start = sides[0].from;

  // An all round fence joins its last side to its first when the lengths meet.
  let closed = false;
  let missMm: number | undefined;
  if (d.sides.length >= 3 && !d.stairStart && !d.stairEnd) {
    const back = Math.hypot(at.x - start.x, at.y - start.y);
    const total = d.sides.slice(0, -1).reduce((t, s) => t + s.turn, 0);
    closed = back < 5;
    if (!closed && d.project === 'pool' && total === 270) missMm = back;
  }

  if (d.stairStart) {
    const st = d.stairStart;
    const len = flightMm(st);
    const angle = sides[0].angle + (st.dir === 'out' ? Math.PI / 2 : 0);
    const s = blank('stairs-1', 'Stairs', 'S', -1, step(start, angle, -len), angle, len);
    s.to = start;
    s.stair = st;
    s.y0 = -(st.steps - 1) * st.riseMm;
    s.slope = st.riseMm / st.goingMm;
    sides.unshift(s);
  }
  if (d.stairEnd) {
    const st = d.stairEnd;
    const prev = sides[sides.length - 1];
    const s = blank('stairs-2', 'Stairs', d.stairStart ? 'T' : 'S', -1, prev.to, prev.angle - (st.dir === 'out' ? Math.PI / 2 : 0), flightMm(st));
    s.stair = st;
    s.slope = -st.riseMm / st.goingMm;
    sides.push(s);
  }

  const joins = closed ? sides.length : sides.length - 1;
  for (let i = 0; i < joins; i++) {
    const a = sides[i];
    const b = sides[(i + 1) % sides.length];
    let turn = b.angle - a.angle;
    while (turn > Math.PI + 1e-9) turn -= 2 * Math.PI;
    while (turn < -Math.PI - 1e-9) turn += 2 * Math.PI;
    a.tan1 = b.tan0 = Math.tan(turn / 2);
    a.joined1 = b.joined0 = true;
    if (a.style !== b.style) [a.after, b.before] = [b.style, a.style];
    if ((a.stair || b.stair) && Math.abs(turn) > 0.01) {
      a.meet1 = a.stair ? 'butts' : 'through';
      b.meet0 = b.stair ? 'butts' : 'through';
    }
  }
  for (const s of sides) setOut(s, d, s.index >= 0 && d.project !== 'balustrade' ? d.sides[s.index].gate : undefined);

  for (const s of sides) {
    if (!s.stair?.both) continue;
    s.far = { ...s, tan0: 0, tan1: 0, joined0: false, joined1: false, meet0: undefined, meet1: undefined };
    // Its top post stands on the deck, beside the opening. Side fixed, there is no deck past the edge of the stairs, so it starts on the stringer.
    const back = d.fixing === 'side' ? 0 : FAR_ON_DECK_MM;
    if (s.slope < 0) s.far.free0 = -back;
    else s.far.free1 = s.lengthMm + back;
    setOut(s.far, d);
  }

  return {
    style,
    styles,
    heightMm: d.heightMm,
    mostMm: sides[0].mostMm,
    sides,
    ...surroundings(
      sides.filter((s) => !s.stair),
      closed,
      d
    ),
    closed,
    missMm,
    dropMm: Math.max(0, ...[d.stairStart, d.stairEnd].map((s) => (s ? s.steps * s.riseMm : 0))),
  };
}

/** A line that starts by heading away from the front, or finishes by coming to it, has what it encloses beside that end and not behind it. */
const startsBeside = (angle: number) => Math.cos(angle) < 0.3 && Math.sin(angle) > 0;
const endsBeside = (angle: number) => Math.cos(angle) < 0.3 && Math.sin(angle) < 0;
const comesBack = (angle: number) => Math.cos(angle) < -0.3;

/**
 * Which side faces the front: the longest of those that let both ends run straight back to the house.
 * With an inside corner that is often not the longest side of all.
 */
function frontSide(sides: readonly { lengthMm: number }[], headings: readonly number[]): number {
  const trouble = (front: number) => {
    const angles = headings.map((h) => h - headings[front]!);
    if (angles.some(comesBack)) return 3;
    return Number(startsBeside(angles[0]!)) + Number(endsBeside(angles[angles.length - 1]!));
  };
  return sides.reduce((best, s, i) => {
    const worse = trouble(i) - trouble(best);
    return worse < 0 || (worse === 0 && s.lengthMm > sides[best]!.lengthMm + 1) ? i : best;
  }, 0);
}

/** Least deck, pool area or lawn drawn behind a side that faces the front: on its own, and with other sides. Drawing only. */
export const DEPTH_MM = { balustrade: [2600, 1500], pool: [5000, 4500], boundary: [9000, 8000] } as const;

/**
 * The deck behind the line, and the walls round the rest of it: straight back from each end to the
 * house, or across the deck first where an end comes to the front. A pool fence encloses the same area, and its walls are whatever closes off the other sides.
 */
function surroundings(level: SideLayout[], closed: boolean, d: BarrierDesign): Pick<Layout, 'area' | 'walls'> {
  const line = [level[0].from, ...level.map((s) => s.to)];
  if (closed) return { area: line.slice(0, -1), walls: [] };
  // A side coming back along the house side leaves no room for a house, so just close it off.
  if (level.some((s) => comesBack(s.angle))) return { area: line, walls: [{ from: line[line.length - 1], to: line[0] }] };
  // Stairs that run out from the deck leave through an opening just past the end of the side.
  const past = (p: Pt, angle: number, mm: number): Pt => ({ x: p.x + Math.cos(angle) * mm, y: p.y + Math.sin(angle) * mm });
  // Clear of posts on the outside of the stairs, and no gap over 100 beside ones that stand on them.
  const opening = (stair: Stair) => stair.widthMm + (d.fixing === 'side' ? 80 : 20);
  if (d.stairStart?.dir === 'out') line.unshift(past(line[0], level[0].angle, -opening(d.stairStart)));
  if (d.stairEnd?.dir === 'out') line.push(past(line[line.length - 1], level[level.length - 1].angle, opening(d.stairEnd)));
  // Stairs carrying straight on take up the start of the edge that runs on from there.
  const clear = (stair?: Stair) => (stair?.dir === 'along' ? opening(stair) : 0);
  // Where the side they carry on from runs square to the house, that edge is the back, and the deck stops level with the top of them.
  const square = (angle: number) => Math.abs(Math.cos(angle)) < 0.3;
  const notch = {
    start: square(level[0].angle) && !startsBeside(level[0].angle) ? clear(d.stairStart) : 0,
    end: square(level[level.length - 1].angle) && !endsBeside(level[level.length - 1].angle) ? clear(d.stairEnd) : 0,
  };
  const depth = DEPTH_MM[d.project][level.length > 1 ? 1 : 0];
  const facing = level.filter((s) => Math.cos(s.angle) > 0.3);
  const first = line[0];
  const last = line[line.length - 1];
  const beside = { start: startsBeside(level[0].angle), end: endsBeside(level[level.length - 1].angle) };
  const across = (stair?: Stair) => Math.max(depth, clear(stair) + 600);
  const back = Math.max(
    ...line.map((p) => p.y),
    first.y + (beside.start ? 0 : clear(d.stairStart) - notch.start),
    last.y + (beside.end ? 0 : clear(d.stairEnd) - notch.end),
    ...facing.map((s) => Math.max(s.from.y, s.to.y) + depth)
  );
  const left = first.x + notch.start - (beside.start ? across(d.stairStart) : 0);
  const right = last.x - notch.end + (beside.end ? across(d.stairEnd) : 0);

  // The rest of the way round, walked on from the last side to the first.
  const near = (p: Pt, q: Pt) => Math.hypot(p.x - q.x, p.y - q.y) <= 1;
  const corners = [last, { x: right, y: last.y }, { x: right, y: back }, { x: left, y: back }, { x: left, y: first.y }]
    .filter((p, i, all) => !i || (!near(p, all[i - 1]!) && !near(p, first)))
    .concat(first);
  const walls: Layout['walls'] = [];
  corners.slice(1).forEach((to, i) => {
    const from = corners[i]!;
    const len = Math.hypot(to.x - from.x, to.y - from.y);
    const on = (mm: number): Pt => ({ x: from.x + ((to.x - from.x) * mm) / len, y: from.y + ((to.y - from.y) * mm) / len });
    const [a, b] = [i ? 0 : clear(d.stairEnd), len - (to === first ? clear(d.stairStart) : 0)];
    // The back is the house, however short. Anything else has to be long enough to be worth a wall.
    const house = from.y === back && to.y === back;
    if (b - a > (house ? 1 : 150)) walls.push({ from: on(a), to: on(b) });
  });
  return { area: [...line, ...corners.slice(1, -1)], walls };
}

/** The sides that are truly set out. A range with no rules for stairs is drawn down them as a guide, and never counted. */
export const countedSides = (l: Pick<Layout, 'sides'>): SideLayout[] => l.sides.filter((s) => !s.stair || s.style.stairs);

/** Posts on the whole job. A shared corner post is counted once, and stairs with a rail each side get both. Mini posts can be left out. */
export function postCount(l: Pick<Layout, 'sides'>, minis = true): number {
  const own = (s: SideLayout) => s.posts.filter((p) => !p.shared && (minis || p.kind !== 'mini')).length;
  return countedSides(l).reduce((t, s) => t + own(s) + (s.far ? own(s.far) : 0), 0);
}

/** Hinged off the longer run beside it, or on the right when they match. */
const opening = (x0: number, wide: number, a: number, b: number): Gate => ({ x0, x1: x0 + wide, hinge: x0 - a > b - (x0 + wide) + 1 ? 'start' : 'end' });

/** How wide a panel is to look at: the glass itself, or what is between two posts. */
export const panelMm = (style: BarrierStyle, b: Span): number => b.x1 - b.x0 - (postless(style) ? 0 : style.postMm);

export interface BesideGate {
  mm: number;
  /** The panels in it, each this wide. */
  panels: number;
  eachMm: number;
}
/** A side with a gate, piece by piece from its start. The three add up to its length, in whole millimetres. */
export function gatePieces(s: SideLayout): { left: BesideGate; gateMm: number; right: BesideGate } | undefined {
  if (!s.gate) return undefined;
  const { x0, x1 } = s.gate;
  const middle = (x0 + x1) / 2;
  const beside = (mm: number, bays: Span[]): BesideGate => ({ mm, panels: bays.length, eachMm: bays.length ? Math.round(panelMm(s.style, bays[0]!)) : 0 });
  const [left, gateMm] = [Math.round(x0), Math.round(x1 - x0)];
  return {
    left: beside(left, s.bays.filter((b) => b.x1 < middle)),
    gateMm,
    right: beside(Math.round(s.lengthMm) - left - gateMm, s.bays.filter((b) => b.x0 > middle)),
  };
}

const r10 = (mm: number) => Math.round(mm / 10) * 10;

/** One side in words, for the customer's summary and the office: "4 panes about 1230 wide". */
export function describeSide(s: SideLayout): string {
  const { style } = s;
  if (s.stair && !style.stairs) return `drawn as a guide, ${style.name} on stairs is worked out by hand`;
  const out: string[] = [];
  const widths = [...new Set(s.bays.map((b) => r10(b.x1 - b.x0)))].sort((a, b) => b - a);
  const about = widths.length > 1 ? `${widths[widths.length - 1]} to ${widths[0]}` : `${widths[0] ?? 0}`;
  const many = (n: number, one: string, more = `${one}s`) => `${n} ${n === 1 ? one : more}`;
  if (style.build === 'fins') {
    const b = s.bays[0];
    const centres = b ? finCentres(s, b) : [];
    out.push(`${many(centres.length, 'fin')}${centres.length > 1 ? ` at ${Math.round(centres[1] - centres[0])} centres` : ''}`);
  } else if (!s.posts.length || style.build === 'miniposts') {
    out.push(`${many(s.bays.length, 'glass panel')} about ${about} wide`);
    if (style.build === 'miniposts') out.push(many(s.posts.length, 'mini post'));
  } else {
    const theirs = s.posts.filter((p) => p.shared).length;
    const lastPost = s.posts[s.posts.length - 1];
    const centres = [...new Set(s.bays.map((b) => Math.round(b.x1 - b.x0)))].sort((a, b) => a - b);
    // Post centres from each end of the measured side. At a corner the line of the posts can run past it.
    const last = Math.round(s.lengthMm - lastPost.x);
    const ends = [
      ...(s.posts[0].shared ? [] : [`first ${Math.round(s.posts[0].x)} in`]),
      ...(lastPost.shared ? [] : [`last ${Math.abs(last)} ${last < 0 ? 'past' : 'from'} the end`]),
      ...(s.stair ? ['all measured level'] : []),
    ].join(', ');
    out.push(
      `${many(s.posts.length - theirs, 'post')}${theirs ? ` plus the corner post${theirs > 1 ? 's' : ''}` : ''}, ${s.bays.length === 1 ? 'one' : s.bays.length} ${s.bays.length === 1 ? 'panel' : 'panels'} at ${centres.join(' and ')} centres${ends && ` (${ends})`}`
    );
  }
  const parts = gatePieces(s);
  if (parts) {
    const beside = (p: BesideGate) => `${p.mm} ${p === parts.left ? 'left' : 'right'} of it (${p.panels ? many(p.panels, 'panel') : 'no panel'})`;
    out.push(`gate opening ${parts.gateMm} clear, with ${beside(parts.left)} and ${beside(parts.right)}, seen from outside`);
  }
  return out.join(', ');
}

/** Fin centres along a bay with no posts. */
export function finCentres(s: Pick<SideLayout, 'mostMm'>, b: Span): number[] {
  return evenly(b.x0, b.x1, s.mostMm);
}

/** Clear gap limit between bars. The Code says a 100 ball must not pass, so stay a little under. */
export const MAX_BAR_GAP_MM = 98;

/** Even bars across a clear opening: gaps the same all the way, ends included. */
export function evenBars(clearMm: number, barMm: number, maxGap = MAX_BAR_GAP_MM): number[] {
  const n = Math.max(0, Math.ceil((clearMm - maxGap) / (barMm + maxGap) - 1e-6));
  const gap = (clearMm - n * barMm) / (n + 1);
  return Array.from({ length: n }, (_, i) => gap + barMm / 2 + i * (barMm + gap));
}

/**
 * Balusters in a rail punched at 115 centres (Unex DRI2 and VRL3): centred, so both end gaps match.
 * Fewest that pass, or one more when its end gap is closer to the gap between balusters.
 */
export function punchedBars(clearMm: number, barMm = 16, pitch = 115): number[] {
  const endGap = (n: number) => (clearMm - (n - 1) * pitch - barMm) / 2;
  let n = Math.max(1, Math.ceil((clearMm - 2 * MAX_BAR_GAP_MM - barMm) / pitch + 1 - 1e-6));
  const between = pitch - barMm;
  if (endGap(n + 1) >= 25 && Math.abs(endGap(n + 1) - between) < Math.abs(endGap(n) - between)) n += 1;
  if (clearMm <= MAX_BAR_GAP_MM) return [];
  const a = endGap(n) + barMm / 2;
  return Array.from({ length: n }, (_, i) => a + i * pitch);
}
