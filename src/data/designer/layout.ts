/**
 * Sets out a design: where every post, pane and gate goes along each side.
 *
 * Plan coordinates are mm, x to the right and y away from the viewer. Each side is walked with the
 * deck (or the pool) on the left hand. Along a side, `x` runs from its measured start and `z` is
 * square to it, plus = outwards. The 3D view, the plan and the written set-out all read this.
 *
 * Rules from the Portal designer (docs/DESIGNER-RULES.md there): the cap runs 25 past the last
 * post; side fixed corners have two posts, each 50 in from the corner to the edge of the post; top
 * fixed corners share one post; panes are 20 apart; gaps between bars stay under 100.
 */
import { flightMm, type Design, type Stair } from "./design";
import { styleById, type DesignerStyle } from "./styles";

export interface Pt {
  x: number;
  y: number;
}
export interface Post {
  x: number;
  kind: "post" | "gate" | "mini";
  /** Drawn and counted by the side before the corner, and only set out from here. */
  shared?: boolean;
}
export interface Span {
  x0: number;
  x1: number;
}
export interface Gate extends Span {
  hinge: "start" | "end";
}
export interface SideLayout {
  key: string;
  /** "Side A", or "Stairs". */
  name: string;
  letter: string;
  /** Which entry of design.sides it is, or -1 for stairs. */
  index: number;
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
  meet0?: "through" | "butts";
  meet1?: "through" | "butts";
  /** How far outside the measured line the posts or glass stand. */
  z: number;
  posts: Post[];
  /** Openings between posts (centre to centre), or the clear glass panes when there are no posts. */
  bays: Span[];
  gate?: Gate;
  gateTooTight?: boolean;
  /** Where the top rail runs. A gate breaks it. */
  rails: Span[];
  /** The matching rail on the other side of a stair, set out on its own: nothing joins it at the top. */
  far?: SideLayout;
}
export interface Layout {
  style: DesignerStyle;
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

export const POST_MM = 50;
/** Rail past the outside of the last post (Matt). */
export const CAP_PAST_POST_MM = 25;
const END_POST_MM = CAP_PAST_POST_MM + POST_MM / 2;
/** How far back onto the deck the far stair rail starts, so its top post is clear of the first step. */
const FAR_ON_DECK_MM = 90;
/** Side fixed corner: 50 from the corner to the edge of the post (Matt). */
const SIDE_CORNER_MM = 50 + POST_MM / 2;
/** Clear gap between panes: 20 on a balustrade (Matt). 40 round a pool is our figure, under the 100 limit. */
export const PANE_GAP_MM = 20;
const POOL_PANE_GAP_MM = 40;
/** Frameless panes stop this short of the corner line, each side. */
const PANE_CORNER_MM = 12;
/** First fin from a free rail end, and from a corner (Portal: Topline 28, Finline 65). */
const FIN_END_MM = 55;
const FIN_CORNER_MM = { side: 65, top: 28 } as const;

/** Gate opening between post centres (aluminium), or between the panes each side (glass). Our figures. */
export const GATE_MM = { fence: 1020, miniposts: 900 } as const;
/** Glass left beside a gate at the end of a side, so the hinge or latch has something to sit on. */
const GATE_SIDE_PANE_MM = 400;

const rad = (deg: number) => (deg * Math.PI) / 180;
export const evenly = (a: number, b: number, max: number) => {
  const n = Math.max(1, Math.ceil((b - a) / max - 1e-6));
  return Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n);
};

/** How far out from the measured line things stand, by style and fixing. */
export function lineOffset(style: DesignerStyle, d: Design): number {
  const side = d.fixing === "side";
  switch (style.build) {
    case "channel":
      return 34; // Unex VD.61: glass centre from the back of the channel.
    case "points":
      return 36; // 30 spacer and half of 12 mm glass.
    case "miniposts":
      return side ? 45 : -70;
    case "fins":
      return side ? 20 : -45;
    case "fence":
      return -60;
    default:
      return side ? POST_MM / 2 : -45;
  }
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

function setOut(s: SideLayout, style: DesignerStyle, d: Design, gateAt?: "start" | "middle" | "end") {
  const max = style.max[d.fixing]?.[d.heightMm] ?? 1200;
  // The corner line at this distance out.
  const start = s.joined0 ? -s.z * s.tan0 : s.free0;
  const end = s.joined1 ? s.lengthMm + s.z * s.tan1 : s.free1;
  const bent = (tan: number) => Math.abs(tan) > 0.01;
  s.rails = [{ x0: start, x1: end }];

  if (style.build === "fins") {
    const corner = FIN_CORNER_MM[d.fixing];
    const a = start + (s.joined0 && bent(s.tan0) ? corner : s.joined0 ? max / 2 : FIN_END_MM);
    const b = end - (s.joined1 && bent(s.tan1) ? corner : s.joined1 ? max / 2 : FIN_END_MM);
    s.posts = [];
    s.bays = b > a ? [{ x0: a, x1: b }] : [];
    return;
  }

  if (style.build === "channel" || style.build === "points" || style.build === "miniposts") {
    const pool = d.project === "pool";
    const gap = pool ? POOL_PANE_GAP_MM : PANE_GAP_MM;
    const a = start + (s.joined0 ? (bent(s.tan0) ? PANE_CORNER_MM : gap / 2) : 0);
    const b = end - (s.joined1 ? (bent(s.tan1) ? PANE_CORNER_MM : gap / 2) : 0);
    if (gateAt) {
      const wide = GATE_MM.miniposts;
      const lead = GATE_SIDE_PANE_MM;
      if (b - a < wide + 2 * lead) s.gateTooTight = true;
      else {
        const x0 = gateAt === "start" ? a + lead : gateAt === "end" ? b - lead - wide : (a + b - wide) / 2;
        // Hinged off the longer run of glass.
        s.gate = { x0, x1: x0 + wide, hinge: x0 - a > b - (x0 + wide) ? "start" : "end" };
      }
    }
    s.bays = s.gate ? [...panes(a, s.gate.x0, max, gap), ...panes(s.gate.x1, b, max, gap)] : panes(a, b, max, gap);
    s.posts = style.build === "miniposts" ? s.bays.flatMap((p) => miniPostsFor(p).map((x) => ({ x, kind: "mini" as const }))) : [];
    return;
  }

  // Posts, with something between them.
  const side = d.fixing === "side";
  const cornerIn = side ? SIDE_CORNER_MM : 0;
  const first = s.joined0 ? (bent(s.tan0) && side ? cornerIn : start) : s.free0 + END_POST_MM;
  const last = s.joined1 ? (bent(s.tan1) && side ? s.lengthMm - cornerIn : end) : s.free1 - END_POST_MM;
  const sharedStart = s.joined0 && !(side && bent(s.tan0));
  // Stairs are measured level here, so keep the centres along the slope inside the maximum.
  const most = max / Math.hypot(1, s.slope);
  let runs: Span[] = [{ x0: first, x1: last }];
  if (gateAt) {
    const wide = GATE_MM.fence;
    if (last - first < wide + 250) s.gateTooTight = true;
    else {
      const x0 = gateAt === "start" ? first : gateAt === "end" ? last - wide : (first + last - wide) / 2;
      s.gate = { x0, x1: x0 + wide, hinge: gateAt === "end" ? "start" : "end" };
      runs = [
        { x0: first, x1: x0 },
        { x0: x0 + wide, x1: last },
      ].filter((r) => r.x1 - r.x0 > 1);
    }
  }
  const posts = new Map<number, Post>();
  s.bays = [];
  for (const run of runs) {
    const at = evenly(run.x0, run.x1, most);
    at.forEach((x) => posts.set(Math.round(x * 10), { x, kind: "post" }));
    for (let i = 1; i < at.length; i++) s.bays.push({ x0: at[i - 1], x1: at[i] });
  }
  if (s.gate) for (const x of [s.gate.x0, s.gate.x1]) posts.set(Math.round(x * 10), { x, kind: "gate" });
  s.posts = [...posts.values()].sort((p, q) => p.x - q.x);
  if (sharedStart && s.posts.length) s.posts[0].shared = true;
  if (s.gate) s.rails = runs;
}

export function layout(d: Design): Layout {
  const style = styleById(d.style)!;
  const sides: SideLayout[] = [];
  const headings: number[] = [];
  let heading = 0;
  d.sides.forEach((s, i) => {
    headings.push(heading);
    if (i < d.sides.length - 1) heading += rad(s.turn);
  });
  // The longest side faces the front.
  const longest = d.sides.reduce((best, s, i) => (s.lengthMm > d.sides[best].lengthMm + 1 ? i : best), 0);
  const spin = -headings[longest];
  let at: Pt = { x: 0, y: 0 };
  const step = (p: Pt, angle: number, mm: number): Pt => ({ x: p.x + Math.cos(angle) * mm, y: p.y + Math.sin(angle) * mm });

  const blank = (key: string, name: string, letter: string, index: number, from: Pt, angle: number, lengthMm: number): SideLayout => ({
    key, name, letter, index, from, to: step(from, angle, lengthMm), angle, lengthMm,
    y0: 0, slope: 0, tan0: 0, tan1: 0, joined0: false, joined1: false, free0: 0, free1: lengthMm, z: lineOffset(style, d), posts: [], bays: [], rails: [],
  });

  d.sides.forEach((s, i) => {
    const letter = String.fromCharCode(65 + i);
    const side = blank(letter, `Side ${letter}`, letter, i, at, headings[i] + spin, s.lengthMm);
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
    if (!closed && d.project === "pool" && total === 270) missMm = back;
  }

  if (d.stairStart) {
    const st = d.stairStart;
    const len = flightMm(st);
    const angle = sides[0].angle + (st.dir === "out" ? Math.PI / 2 : 0);
    const s = blank("stairs-1", "Stairs", "S", -1, step(start, angle, -len), angle, len);
    s.to = start;
    s.stair = st;
    s.y0 = -(st.steps - 1) * st.riseMm;
    s.slope = st.riseMm / st.goingMm;
    sides.unshift(s);
  }
  if (d.stairEnd) {
    const st = d.stairEnd;
    const prev = sides[sides.length - 1];
    const s = blank("stairs-2", "Stairs", d.stairStart ? "T" : "S", -1, prev.to, prev.angle - (st.dir === "out" ? Math.PI / 2 : 0), flightMm(st));
    s.stair = st;
    s.slope = -st.riseMm / st.goingMm;
    sides.push(s);
  }

  const joins = closed ? sides.length : sides.length - 1;
  for (let i = 0; i < joins; i++) {
    const a = sides[i];
    const b = sides[(i + 1) % sides.length];
    // A style we don't draw on stairs stops at the top of them.
    if (!style.stairs && (a.stair || b.stair)) continue;
    let turn = b.angle - a.angle;
    while (turn > Math.PI + 1e-9) turn -= 2 * Math.PI;
    while (turn < -Math.PI - 1e-9) turn += 2 * Math.PI;
    a.tan1 = b.tan0 = Math.tan(turn / 2);
    a.joined1 = b.joined0 = true;
    if ((a.stair || b.stair) && Math.abs(turn) > 0.01) {
      a.meet1 = a.stair ? "butts" : "through";
      b.meet0 = b.stair ? "butts" : "through";
    }
  }
  for (const s of sides) if (!s.stair || style.stairs) setOut(s, style, d, s.index >= 0 && d.project === "pool" ? d.sides[s.index].gate : undefined);

  for (const s of sides) {
    if (!s.stair?.both || !style.stairs) continue;
    s.far = { ...s, tan0: 0, tan1: 0, joined0: false, joined1: false, meet0: undefined, meet1: undefined };
    // Its top post stands on the deck, beside the opening.
    if (s.slope < 0) s.far.free0 = -FAR_ON_DECK_MM;
    else s.far.free1 = s.lengthMm + FAR_ON_DECK_MM;
    setOut(s.far, style, d);
  }

  return {
    style,
    heightMm: d.heightMm,
    sides,
    ...surroundings(sides.filter((s) => !s.stair), closed, d),
    closed,
    missMm,
    dropMm: Math.max(0, ...[d.stairStart, d.stairEnd].map((s) => (s ? s.steps * s.riseMm : 0))),
  };
}

/** Least deck, or pool area, drawn behind a side that faces the front: on its own, and with other sides. Drawing only. */
export const DEPTH_MM = { balustrade: [2600, 1500], pool: [5000, 4500] } as const;

/**
 * The deck behind the line, and the walls round the rest of it: straight back from each end to the
 * house. A pool fence encloses the same area, and its walls are whatever closes off the other sides.
 */
function surroundings(level: SideLayout[], closed: boolean, d: Design): Pick<Layout, "area" | "walls"> {
  const line = [level[0].from, ...level.map((s) => s.to)];
  if (closed) return { area: line.slice(0, -1), walls: [] };
  // A side coming back along the house side leaves no room for a house, so just close it off.
  if (level.some((s) => Math.cos(s.angle) < -0.3)) return { area: line, walls: [{ from: line[line.length - 1], to: line[0] }] };
  // Stairs that run out from the deck leave through an opening just past the end of the side.
  const past = (p: Pt, angle: number, mm: number): Pt => ({ x: p.x + Math.cos(angle) * mm, y: p.y + Math.sin(angle) * mm });
  const opening = (stair: Stair) => stair.widthMm + 80;
  if (d.stairStart?.dir === "out") line.unshift(past(line[0], level[0].angle, -opening(d.stairStart)));
  if (d.stairEnd?.dir === "out") line.push(past(line[line.length - 1], level[level.length - 1].angle, opening(d.stairEnd)));
  // Stairs carrying straight on take up the start of the edge that runs back from there.
  const clear = (stair?: Stair) => (stair?.dir === "along" ? opening(stair) : 0);
  const depth = DEPTH_MM[d.project][level.length > 1 ? 1 : 0];
  const facing = level.filter((s) => Math.cos(s.angle) > 0.3);
  const back = Math.max(...line.map((p) => p.y), line[0].y + clear(d.stairStart), line[line.length - 1].y + clear(d.stairEnd), ...facing.map((s) => Math.max(s.from.y, s.to.y) + depth));
  const first = line[0];
  const last = line[line.length - 1];
  const area = [...line];
  const walls: Layout["walls"] = [];
  if (back - last.y > 1) {
    area.push({ x: last.x, y: back });
    if (back - last.y - clear(d.stairEnd) > 150) walls.push({ from: { x: last.x, y: last.y + clear(d.stairEnd) }, to: { x: last.x, y: back } });
  }
  walls.push({ from: { x: last.x, y: back }, to: { x: first.x, y: back } });
  if (back - first.y > 1) {
    area.push({ x: first.x, y: back });
    if (back - first.y - clear(d.stairStart) > 150) walls.push({ from: { x: first.x, y: back }, to: { x: first.x, y: first.y + clear(d.stairStart) } });
  }
  return { area, walls };
}

/** Posts on the whole job. A shared corner post is counted once, and stairs with a rail each side get both. */
export function postCount(l: Layout): number {
  const own = (s: SideLayout) => s.posts.filter((p) => !p.shared).length;
  return l.sides.reduce((t, s) => t + own(s) + (s.far ? own(s.far) : 0), 0);
}

const r10 = (mm: number) => Math.round(mm / 10) * 10;

/** One side in words, for the customer's summary and the office: "4 panes about 1230 wide". */
export function describeSide(l: Layout, s: SideLayout): string {
  const { style } = l;
  if (s.stair && !style.stairs) return `not drawn, ${style.name} on stairs is worked out by hand`;
  const out: string[] = [];
  const widths = [...new Set(s.bays.map((b) => r10(b.x1 - b.x0)))].sort((a, b) => b - a);
  const about = widths.length > 1 ? `${widths[widths.length - 1]} to ${widths[0]}` : `${widths[0] ?? 0}`;
  const many = (n: number, one: string, more = `${one}s`) => `${n} ${n === 1 ? one : more}`;
  if (style.build === "fins") {
    const b = s.bays[0];
    const centres = b ? finCentres(l, b) : [];
    out.push(`${many(centres.length, "fin")}${centres.length > 1 ? ` at ${Math.round(centres[1] - centres[0])} centres` : ""}`);
  } else if (!s.posts.length || style.build === "miniposts") {
    out.push(`${many(s.bays.length, "glass panel")} about ${about} wide`);
    if (style.build === "miniposts") out.push(many(s.posts.length, "mini post"));
  } else {
    const own = s.posts.filter((p) => !p.shared).length;
    out.push(`${many(own, "post")}${own < s.posts.length ? " plus the corner post" : ""}, ${s.bays.length === 1 ? "one" : s.bays.length} ${s.bays.length === 1 ? "panel" : "panels"} at about ${about} centres${s.stair ? " measured level" : s.gate ? "" : ` (${Math.round(s.posts[s.posts.length - 1].x - s.posts[0].x)} first post to last)`}`);
  }
  if (s.gate) out.push(`gate ${Math.round(s.gate.x1 - s.gate.x0)} wide opening`);
  return out.join(", ");
}

/** Fin centres along a bay with no posts. */
export function finCentres(l: Layout, b: Span): number[] {
  const { max } = l.style;
  const table = max.side ?? max.top ?? {};
  return evenly(b.x0, b.x1, table[l.heightMm] ?? 100);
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
