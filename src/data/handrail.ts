/**
 * The handrail designer's rules: how a stair turns into a rail length, where the wall brackets and
 * posts go, and what the parts cost. The page (src/components/HandrailDesigner.tsx) only draws
 * what this file works out, so the rules can be tested without a browser.
 *
 * Matt's set-out rules:
 * - The pitch line runs through the nosings down to the bottom floor: one going and one rise per riser.
 * - The height is to the top of the rail. Wall bracket holes sit 130 mm below that.
 * - Wall brackets sit square to the rail, at 1 m centres or closer.
 * - Posts stand in the centre of a tread. The bottom post is on the first tread and the top post is
 *   the same distance in from the top, with the others at 1.5 m or closer.
 * - On posts, a round rail sits on a round stem above a flat-topped 50 mm post.
 *
 * Stairs with a landing (Matt, 30 Dec 2026: "include landing as a style") are two flights with the
 * same step size. Either each flight has its own rail, or one round rail carries on round the
 * landing. Everything is worked out along the wall, as if it were opened out flat. The landing is
 * measured to where the pitch line of the upper steps comes down on it (Matt, 30 Dec 2026), one going
 * before the first step up. That is where the rail starts to climb, so the sides and the slopes add
 * up to the rail.
 */

export type RailType = "wall" | "wallvre" | "round" | "vre";
export type Tube = "38" | "44" | "51";
export type EndKind = "cap" | "return" | "wall";
export type Colour = "black" | "silver" | "white";
/** Where the wall goes at a landing: straight past it, round one corner, or round two and back the way it came. */
export type Turn = "past" | "corner" | "back";

export interface HandrailDesign {
  type: RailType;
  place: "stair" | "landing" | "flat";
  /** How a stair is measured: by counting steps, or along the slope. */
  measure: "steps" | "slope";
  /** Steps up, or steps up to the landing. */
  risers: number;
  /** Steps from the landing to the top. */
  risers2: number;
  rise: number;
  going: number;
  /** Length along the slope, mm: the whole stair, or up to the landing. */
  slope: number;
  /** Length along the slope from the landing to the top, mm. */
  slope2: number;
  /** What is known with the slope length. */
  slopeBy: "angle" | "height";
  angle: number;
  /** Height the stair climbs, mm. */
  srise: number;
  turn: Turn;
  /** Whether the stairs are at a home. Only asked where there is a landing, and unset until it is. */
  home?: boolean;
  /** One rail that carries on round the landing, or a rail for each flight. Unset until the customer picks: see carriesOn. */
  carry?: boolean;
  /** The way the stairs turn at the landing, seen from the bottom. Only for the drawing: it changes no size and no price. */
  hand: "right" | "left";
  /**
   * Each side of the landing along the rail, mm, in the order a rail going up meets them: from its
   * front edge to the corner, then on to the next corner. The last one stops where the pitch line
   * of the upper steps comes down on the landing. Left out until they are measured: see
   * USUAL_LANDING.
   */
  landing1?: number;
  landing2?: number;
  landing3?: number;
  /** Length of a level rail, mm. */
  flat: number;
  shape: "straight" | "level";
  tube: Tube;
  start: EndKind;
  end: EndKind;
  colour: Colour;
  /** Top of the rail above the pitch line, mm. */
  height: number;
  install: boolean;
}

export const DEFAULT_DESIGN: HandrailDesign = {
  type: "wall",
  place: "stair",
  measure: "steps",
  risers: 13,
  risers2: 6,
  rise: 175,
  going: 280,
  slope: 4000,
  slope2: 2000,
  slopeBy: "angle",
  angle: 32,
  srise: 2100,
  turn: "corner",
  hand: "right",
  flat: 3000,
  shape: "straight",
  tube: "44",
  start: "cap",
  end: "cap",
  colour: "black",
  height: 950,
  install: false,
};

/** Corners the wall turns at the landing. */
export const CORNERS: Record<Turn, number> = { past: 0, corner: 1, back: 2 };
/**
 * The sides of a landing 1 m deep and wide: past it, round one corner, or out, across both flights and
 * back. The last is 1 m to the first step up, less the usual going. Used until they are measured.
 */
export const USUAL_LANDING: Record<Turn, number[]> = { past: [720], corner: [1000, 720], back: [1000, 2000, 720] };
type LandingKey = "landing1" | "landing2" | "landing3";
/** The sides there are to measure. */
export const LANDING_KEYS: Record<Turn, LandingKey[]> = { past: ["landing1"], corner: ["landing1", "landing2"], back: ["landing1", "landing2", "landing3"] };
/** Each side of the landing as measured, or a usual one. */
export const landingSides = (d: HandrailDesign): number[] => LANDING_KEYS[d.turn].map((key, i) => d[key] ?? USUAL_LANDING[d.turn][i]);

export const isStairs = (d: Pick<HandrailDesign, "place">) => d.place !== "flat";
/** The flat-top rail does not bend, so it always stops at the landing. */
export const canCarryOn = (d: Pick<HandrailDesign, "place" | "type">) => d.place === "landing" && (d.type === "wall" || d.type === "round");
/**
 * One rail that carries on round a landing. At a home there is no rail on the landing unless the
 * customer asks for one; anywhere else there is unless they say not (Matt, 30 Dec 2026, once he had
 * seen what it adds to the price: "go back to have not on the landing by default", "or ask if its
 * residential"). D1/AS1 6.0.3 requires it on accessible stairs only. For the rest 6.0.1 (comment)
 * wants it wherever possible, so the page does not say it is required.
 */
export const carriesOn = (d: Pick<HandrailDesign, "place" | "type" | "home" | "carry">) => canCarryOn(d) && (d.carry ?? d.home === false);

/** The measurements a customer types in. */
export type SizeKey = "risers" | "risers2" | "rise" | "going" | "slope" | "slope2" | "angle" | "srise" | LandingKey | "flat";

const STEP_COUNT = { min: 2, max: 40, unit: "steps", usual: "Enter 2 to 40 steps." } as const;
const SIDE = { min: 250, max: 6000, unit: "mm", usual: "Enter 250 to 6,000 mm." } as const;
const ALONG = { min: 500, max: 12000, unit: "mm", usual: "Enter 500 to 12,000 mm." } as const;

/** What each measurement may be, and the words for one that cannot be right. */
export const SIZES: Record<SizeKey, { min: number; max: number; unit: "steps" | "mm" | "°"; usual: string }> = {
  risers: STEP_COUNT,
  risers2: STEP_COUNT,
  rise: { min: 100, max: 250, unit: "mm", usual: "One step is usually 150 to 200 mm high." },
  going: { min: 200, max: 450, unit: "mm", usual: "One step is usually 250 to 350 mm deep." },
  slope: ALONG,
  slope2: ALONG,
  angle: { min: 10, max: 60, unit: "°", usual: "Most stairs are between 20° and 45°." },
  srise: { min: 100, max: 6000, unit: "mm", usual: "Enter 100 to 6,000 mm." },
  landing1: SIDE,
  landing2: SIDE,
  landing3: SIDE,
  flat: { min: 300, max: 20000, unit: "mm", usual: "Enter 300 to 20,000 mm." },
};

/** The measurements a price needs. Counting the steps is enough: until a step is measured, it is priced on a usual one. */
export function sizesNeeded(d: Pick<HandrailDesign, "place" | "measure" | "slopeBy">): SizeKey[] {
  if (d.place === "flat") return ["flat"];
  const landing = d.place === "landing";
  if (d.measure === "steps") return landing ? ["risers", "risers2"] : ["risers"];
  return ["slope", ...(landing ? (["slope2"] as const) : []), d.slopeBy === "angle" ? "angle" : "srise"];
}

/** What else we must have before the rail is cut. A customer can send these with the order, or later. */
export function sizesToCut(d: Pick<HandrailDesign, "place" | "measure" | "type" | "turn" | "home" | "carry">): SizeKey[] {
  if (d.place === "flat") return [];
  return [...(d.measure === "steps" ? (["rise", "going"] as const) : []), ...(carriesOn(d) ? LANDING_KEYS[d.turn] : [])];
}

/** The sides of the landing, to draw it as it is. Only cut to where the rail carries on round it. */
export const sizesOfLanding = (d: Pick<HandrailDesign, "place" | "turn">): SizeKey[] => (d.place === "landing" ? LANDING_KEYS[d.turn] : []);

export interface SizeCheck {
  /** The number to use. Missing when nothing usable has been typed. */
  value?: number;
  /** What to tell the customer, when what they typed cannot be right. */
  problem?: string;
  /** The number they probably meant, in the right unit. */
  fix?: number;
}

/** Reads a typed measurement. Centimetres and metres are the usual slip, so those are recognised and offered in mm. */
export function checkSize(key: SizeKey, typed: string): SizeCheck {
  const text = typed.trim().replace(",", "");
  if (text === "") return {};
  const { min, max, unit, usual } = SIZES[key];
  const v = Number(text);
  if (!Number.isFinite(v) || v <= 0) return { problem: "Enter a number." };
  if (unit === "steps" && !Number.isInteger(v)) return { problem: "Enter a whole number of steps." };
  if (v >= min && v <= max) return { value: v };
  if (unit === "mm" && v < min) {
    for (const [times, name, short] of [[10, "centimetres", "cm"], [1000, "metres", "m"]] as const) {
      const mm = Math.round(v * times);
      if (mm >= min && mm <= max) return { problem: `That looks like ${name}. ${text} ${short} is ${mm} mm.`, fix: mm };
    }
  }
  return { problem: usual };
}

/** Sell prices, excl. GST. The wall bracket is Matt's price; the rest are examples until supplier costs are in. */
export const PRICE = {
  /**
   * Per metre: stainless satin, or aluminium powder coated. The stainless prices are real costs
   * times the 1.6 example markup: Stainless Products' web list on 24 Dec 2026 has T304 handrail
   * tube at $19.20 a metre for 38.1 x 1.5 and $25.50 for 50.8 x 1.5. The 44.5 mm is still an example.
   */
  tube: { "38": 31, "44": 29, "51": 41 } as Record<Tube, number>,
  /** Per metre. */
  lrr: 36,
  vre: 68,
  post: 101,
  /** Matt, 28 Dec 2026: "maybe between 14 and 24". This is the middle. It costs about $7.40 landed. */
  bracket: 19,
  bracketVre: 56,
  /** End cap for the round aluminium rails. */
  endRound: 14,
  /** Knock-in end cap for stainless tube. Handrail Fittings list $8.80 and $9.80. */
  endStainless: { "38": 7.9, "51": 8.8 },
  endVre: 9,
  /** Unex stock bend for the 44.5 mm rail on posts, each. */
  bend: 91,
  /**
   * 90° elbow for a return in stainless tube, each. Priced under Handrail Fittings' $23.95 (Matt,
   * 28 Dec 2026: "compete with them on price"). About $10.70 landed from China, an estimate until
   * ABLinox quote for 38.1 and 50.8 mm tube.
   */
  elbow: 21.5,
  /** Adjustable joint where a stainless stair rail turns level, each. Theirs is $38.85; ours is about $13 landed, also an estimate. */
  angleJoint: 25,
  wallRound: 56,
  wallVre: 12,
  joiner: 7,
  /** Joiner for stainless tube. Handrail Fittings list $13.95. */
  joinerStainless: 12.5,
  base: 44,
  topFlat: 56,
  topSlope: 53,
  prepPerHour: 65,
  installPerHour: 85,
  gst: 0.15,
};

/**
 * What Tube Bending Ltd charge us for each bend, excl. GST, by the number of bends in the job.
 * From their rate sheet for Balustrading Concepts: 44.5 mm aluminium tube that we supply,
 * 80 mm centre-line radius, "normal handrail bending". Dated 1 Aug 2025 and valid to 31 Jul 2026,
 * so ask them for the current sheet. Stainless tube has no rate yet and uses the same table.
 */
export const BEND_RATES: [fromBends: number, costEach: number][] = [
  [1, 150], [2, 95], [3, 75], [4, 64.5], [5, 58.5], [6, 54], [7, 50.5], [8, 47.25], [9, 45],
  [10, 43.25], [11, 41.75], [12, 40.25], [13, 39.25], [14, 38.5], [15, 37.75], [16, 37.25],
  [17, 36.75], [18, 36.25], [19, 35.75], [20, 35], [21, 34.75], [22, 34.5], [23, 34],
  [24, 33.75], [25, 33.5], [30, 32.25], [50, 30],
];
/** Our markup on the bender's price. An example, like the other sell prices, until Matt sets it. */
export const BEND_MARKUP = 1.6;

/** Cost of each bend when a job has this many bends. */
export function bendCostEach(bends: number): number {
  let each = 0;
  for (const [from, cost] of BEND_RATES) if (bends >= from) each = cost;
  return each;
}
/** Sell price of each bend in a tube, to the dollar. */
export function bendSellEach(bends: number): number {
  return Math.round(bendCostEach(bends) * BEND_MARKUP);
}

/** False while most prices are still examples: the page then says so beside the price. */
export const PRICES_CONFIRMED = false;

export const RULES = {
  /** Round stem between a post top and the round rail, mm. */
  stem: 60,
  /** Wall bracket holes below the top of the rail, mm. */
  holeDrop: 130,
  /** Longest rail in one piece, mm. */
  bar: 5995,
  bracketMax: 1000,
  postMax: 1500,
  /** Level section at each end of a stair rail, mm. */
  ext: 300,
  /** A drop that needs a barrier and not only a handrail, mm (Building Code clause F4). */
  fall: 1000,
  cutMin: 4,
  drillMin: 2,
  installMinPerM: 20,
  installMinPerPost: 15,
  /** Fitting one elbow or angle joint, tacked underneath by our welder where it needs it, minutes (Matt agreed, 24 Dec 2026). */
  jointMin: 10,
  /** Driving our tube to the bender in East Tamaki and back, once per order with bends, minutes (an estimate). */
  bendRunMin: 90,
};

export const TUBE_NAME: Record<Tube, string> = {
  "38": "38 mm stainless rail, satin",
  "44": "44.5 mm aluminium rail, powder coated",
  "51": "51 mm stainless rail, satin",
};

export const RAIL_NAME: Record<RailType, string> = {
  wall: "Wall rail, round",
  wallvre: "Wall rail, flat-top",
  round: "Posts with round rail",
  vre: "Posts with flat-top rail",
};

export const onWall = (d: HandrailDesign) => d.type === "wall" || d.type === "wallvre";
export const isVre = (d: HandrailDesign) => d.type === "vre" || d.type === "wallvre";
/** Only the round wall rail comes in stainless; it is satin, so it takes no colour. */
export const isStainless = (d: HandrailDesign) => d.type === "wall" && d.tube !== "44";

/** Choices that cannot go together are put right: post-top connectors take the 44.5 rail, and the flat-top rail has no return bends. */
export function normalise(d: HandrailDesign): HandrailDesign {
  const out = { ...d };
  if (out.type === "round") out.tube = "44";
  if (isVre(out)) {
    if (out.start === "return") out.start = "cap";
    if (out.end === "return") out.end = "cap";
  }
  return out;
}

export interface Steps {
  n: number;
  /** Rise of each, mm. */
  r: number;
  /** Going of each, mm. */
  g: number;
  /** True when only the slope was measured: the steps are drawn, at about 175 mm a rise, but were not entered. */
  drawnOnly?: boolean;
}

/** One straight run: a flight of steps, or the whole of a level rail. */
export interface Flight {
  /** Where its pitch line starts, along the wall from the bottom of the stair and up from the bottom floor, mm. */
  x: number;
  y: number;
  /** Run on plan, mm. */
  L: number;
  /** Rise, mm. */
  R: number;
  steps: Steps | null;
  /** Length of the pitch line, mm. */
  slope: number;
}

export interface Geometry {
  flights: Flight[];
  /** Run on plan along the wall, with the landing opened out flat, mm. */
  L: number;
  /** Total rise, mm. */
  R: number;
  /** Steps of the first flight. */
  steps: Steps | null;
  /** Length of the pitch lines, mm. */
  slope: number;
  /** Level section at each end of a rail, mm. */
  ext: number;
  /** Each side of the landing as it is measured, the last one to the foot of the upper pitch line, mm. Empty without one. */
  sides: number[];
  /** Each side of the landing itself, the last one to the first step up, mm. */
  floor: number[];
  /** Level rail between the flights when one rail carries on round the landing, mm. */
  level: number;
  /** Length of each separate rail, bottom one first, mm. */
  rails: number[];
  /** Rail length to order, all rails, mm. */
  rail: number;
  /** Degrees. */
  pitch: number;
  /** Wall brackets, or posts. */
  supports: number;
  /** Wall brackets on each separate rail. */
  brackets: number[];
  /** Post positions along the wall from the bottom of the stair, mm. Empty for wall rails. */
  posts: number[];
  /** How many of the posts stand on the landing, where they are shorter than one on a tread. */
  landingPosts: number;
}

/** One flight from its own numbers, starting at 0, 0. */
function flightFrom(d: HandrailDesign, risers: number, along: number, climb: number): Flight {
  if (d.measure === "steps") {
    const n = Math.max(1, risers);
    const L = n * d.going;
    const R = n * d.rise;
    return { x: 0, y: 0, L, R, steps: { n, r: d.rise, g: d.going }, slope: Math.hypot(L, R) };
  }
  let L: number;
  let R: number;
  if (d.slopeBy === "angle") {
    const a = (d.angle * Math.PI) / 180;
    R = along * Math.sin(a);
    L = along * Math.cos(a);
  } else {
    R = Math.min(climb, along * 0.95);
    L = Math.sqrt(along * along - R * R);
  }
  const n = Math.max(1, Math.round(R / 175));
  return { x: 0, y: 0, L, R, steps: { n, r: R / n, g: L / n, drawnOnly: true }, slope: Math.hypot(L, R) };
}

export function geometry(d: HandrailDesign): Geometry {
  const carry = carriesOn(d);
  let flights: Flight[];
  let level = 0;
  const sides = d.place === "landing" ? landingSides(d) : [];
  let floor: number[] = [];
  if (d.place === "flat") {
    flights = [{ x: 0, y: 0, L: d.flat, R: 0, steps: null, slope: d.flat }];
  } else if (d.place === "stair") {
    flights = [flightFrom(d, d.risers, d.slope, d.srise)];
  } else {
    // Both flights climb at the same angle, so each takes its share of the height.
    const share = d.slope / (d.slope + d.slope2);
    const lower = flightFrom(d, d.risers, d.slope, d.srise * share);
    const upper = flightFrom(d, d.risers2, d.slope2, d.srise * (1 - share));
    level = sides.reduce((t, side) => t + side, 0);
    floor = sides.map((side, i) => (i === sides.length - 1 ? side + (upper.steps?.g ?? 0) : side));
    flights = [lower, { ...upper, x: lower.L + level, y: lower.R }];
  }
  const last = flights[flights.length - 1];
  const L = last.x + last.L;
  const R = last.y + last.R;
  const slope = flights.reduce((t, f) => t + f.slope, 0);
  const ext = R > 0 && d.shape === "level" ? RULES.ext : 0;
  const rails = carry ? [Math.round(slope + level + 2 * ext)] : flights.map((f) => Math.round(f.slope + 2 * ext));
  const rail = rails.reduce((t, n) => t + n, 0);
  const [first] = flights;
  const pitch = first.R > 0 ? (Math.atan2(first.R, first.L) * 180) / Math.PI : 0;
  const onFlights = onWall(d) ? [] : flights.map((f) => postPositions(f.L, f.steps).map((x) => f.x + x));
  const onLanding = carry && onFlights.length ? landingPositions(onFlights[0].slice(-1)[0], onFlights[1][0], flights[0].L, sides) : [];
  const posts = [...(onFlights[0] ?? []), ...onLanding, ...onFlights.slice(1).flat()];
  // A corner needs a bracket on each side of it, so each one adds a bracket.
  const brackets = onWall(d) ? rails.map((mm) => Math.ceil(mm / RULES.bracketMax) + 1 + (carry ? CORNERS[d.turn] : 0)) : [];
  const supports = onWall(d) ? brackets.reduce((t, n) => t + n, 0) : posts.length;
  return { flights, L, R, steps: first.steps, slope, ext, sides, floor, level: carry ? level : 0, rails, rail, pitch, supports, brackets, posts, landingPosts: onLanding.length };
}

/** Posts stand in the centre of a tread: the bottom one on the first tread, the top one the same distance in from the top. */
export function postPositions(L: number, steps: Steps | null): number[] {
  if (!steps) {
    const inset = Math.min(60, L / 4);
    const n = Math.max(2, Math.ceil((L - 2 * inset) / RULES.postMax) + 1);
    return Array.from({ length: n }, (_, i) => inset + ((L - 2 * inset) * i) / (n - 1));
  }
  const g = steps.g;
  const N = steps.n;
  if (N < 3) return [L * 0.25, L * 0.75];
  const lo = 1;
  const hi = N - 2 > lo ? N - 2 : N - 1;
  let n = Math.max(2, Math.ceil(((hi - lo) * g) / RULES.postMax) + 1);
  for (;;) {
    const treads = [...new Set(Array.from({ length: n }, (_, i) => Math.round(lo + (i * (hi - lo)) / (n - 1))))];
    const widest = Math.max(0, ...treads.slice(1).map((t, i) => (t - treads[i]) * g));
    if (widest <= RULES.postMax + 1e-6 || treads.length >= hi - lo + 1) return treads.map((t) => (t + 0.5) * g);
    n += 1;
  }
}

/**
 * Posts on a landing that the rail carries on round: none where the posts on the steps are already
 * close enough, otherwise one in the middle of each side, or more on a long one, so that none
 * stands under a bend. `from` and `to` are the posts either side of it, on the steps.
 */
function landingPositions(from: number, to: number, start: number, sides: number[]): number[] {
  if (to - from <= RULES.postMax) return [];
  let x = start;
  return sides.flatMap((side) => {
    const n = Math.ceil(side / RULES.postMax);
    const at = Array.from({ length: n }, (_, i) => x + (side * (i + 0.5)) / n);
    x += side;
    return at;
  });
}

/** Length a post is cut to, mm. A post on a tread stands half a rise below the pitch line; one on a landing is level with it. */
export function postCut(d: HandrailDesign, g: Geometry, landing = false): number {
  const top = d.type === "vre" ? 33 : 45 + RULES.stem;
  return Math.round(d.height + (g.steps && !landing ? g.steps.r / 2 : 0) - top);
}

export interface QuoteLine {
  /** A count, a length such as "3.6 m", or empty for labour. */
  qty: number | string;
  name: string;
  /** Excl. GST. */
  amount: number;
}

export interface Quote {
  lines: QuoteLine[];
  notes: string[];
  /** Pieces the rail comes in, all rails. */
  pieces: number;
  ex: number;
  gst: number;
  total: number;
}

/** Posts mean an open side. On stairs that climb this far, someone could fall far enough to need a barrier. */
export const mayNeedBarrier = (d: HandrailDesign, g: Geometry) => !onWall(d) && g.R >= RULES.fall;
export const barrierNote = (g: Geometry) =>
  `Your stairs climb ${(g.R / 1000).toFixed(2)} m. Where someone could fall 1 m or more off the open side, the Building Code asks for a barrier, not only a handrail. If yours has none, ring us on 09 828 8858.`;

export function quote(d: HandrailDesign, g: Geometry): Quote {
  const lines: QuoteLine[] = [];
  const notes: string[] = [];
  const m = g.rail / 1000;
  const carry = carriesOn(d);
  const corners = carry ? CORNERS[d.turn] : 0;
  const lengths = (mm: number) => Math.max(1, Math.ceil(mm / RULES.bar));
  const sum = (list: number[]) => list.reduce((t, n) => t + n, 0);
  // Lengths of rail to cut, and the plain joins between them. A rail that carries on round a landing
  // is cut at every joint and corner, except our own aluminium tube, which is bent in one. Anything
  // else is cut only where a rail is over one length.
  const joinedAtLanding = carry && (isStainless(d) || d.type === "round");
  const parts = joinedAtLanding ? [...g.flights.map((f) => f.slope), g.level] : g.rails;
  const joins = sum(parts.map((mm) => lengths(mm) - 1));
  const pieces = joins + parts.length + (joinedAtLanding ? corners : 0);
  const ends = [d.start, d.end];
  // Two rails have the same ends as each other.
  const count = (v: EndKind) => ends.filter((e) => e === v).length * g.rails.length;
  const add = (qty: number, name: string, each: number) => {
    if (qty > 0) lines.push({ qty, name, amount: qty * each });
  };
  const metres = `${m.toFixed(2)} m`;
  let posts = 0;
  let joints = 0;
  if (d.type === "wall") {
    lines.push({ qty: metres, name: TUBE_NAME[d.tube], amount: m * PRICE.tube[d.tube] });
    add(g.supports, "Wall bracket with fixings", PRICE.bracket);
  } else if (d.type === "wallvre") {
    lines.push({ qty: metres, name: "Flat-top rail, powder coated", amount: m * PRICE.vre });
    add(g.supports, "Wall bracket with fixings", PRICE.bracketVre);
  } else {
    posts = g.supports;
    const onSteps = posts - g.landingPosts;
    const cut = onSteps * postCut(d, g) + g.landingPosts * postCut(d, g, true);
    if (d.type === "vre") lines.push({ qty: metres, name: "Flat-top rail, powder coated", amount: m * PRICE.vre });
    else lines.push({ qty: metres, name: "44.5 mm round aluminium rail, powder coated", amount: m * PRICE.lrr });
    add(posts, "Post, 50 × 50 mm", (PRICE.post * cut) / 1000 / posts);
    add(posts, "Baseplate with anchors", PRICE.base);
    if (d.type === "round") {
      add(g.R > 0 ? onSteps : 0, "Sloping post-top connector", PRICE.topSlope);
      add(g.R > 0 ? g.landingPosts : posts, g.R > 0 ? "Level post-top connector" : "Post-top connector", PRICE.topFlat);
    }
  }
  if (isVre(d)) {
    add(count("cap") + count("return"), "End cap", PRICE.endVre);
    add(count("wall"), "Wall plate", PRICE.wallVre);
  } else {
    const stainless = isStainless(d);
    add(count("cap") + count("return"), "End cap", stainless ? PRICE.endStainless[d.tube as "38" | "51"] : PRICE.endRound);
    // Corners in stainless tube are fitted elbows and angle joints. The stainless elbows do not
    // suit aluminium tube, so that goes to the bender, who charges less per bend the more there
    // are in the job (Matt, 24 Dec 2026). The Unex rail on posts takes Unex stock bends (LRR-B030
    // to B045 and B090), with a joiner at each end of one.
    const levelBends = g.ext ? 2 * g.rails.length : 0;
    // Onto the landing and off it again.
    const landingBends = carry ? 2 : 0;
    const bends = levelBends + landingBends + corners + count("return");
    if (stainless) {
      joints = bends;
      add(levelBends, "Angle joint for a level end", PRICE.angleJoint);
      add(landingBends, "Angle joint at the landing", PRICE.angleJoint);
      add(corners, "90° elbow for a corner", PRICE.elbow);
      add(count("return"), "90° elbow for a return", PRICE.elbow);
    } else {
      const bendEach = d.type === "wall" ? bendSellEach(bends) : PRICE.bend;
      add(levelBends, "Bend in the rail for a level end", bendEach);
      add(landingBends, "Bend in the rail at the landing", bendEach);
      add(corners, "90° corner bend", bendEach);
      add(count("return"), "90° return bend", bendEach);
      if (d.type === "wall" && bends > 0)
        lines.push({ qty: "", name: "Tube taken to the bender and back", amount: (RULES.bendRunMin / 60) * PRICE.prepPerHour });
    }
    add(count("wall"), "Wall connector", PRICE.wallRound);
    add(joins + (d.type === "round" ? 2 * (landingBends + corners) : 0), "Rail joiner", stainless ? PRICE.joinerStainless : PRICE.joiner);
  }
  const prepMin = (pieces + posts) * RULES.cutMin + g.supports * RULES.drillMin + joints * RULES.jointMin;
  lines.push({ qty: "", name: "Cut to size and drilled, ready to fit", amount: (prepMin / 60) * PRICE.prepPerHour });
  if (d.install) {
    const mins = m * RULES.installMinPerM + posts * RULES.installMinPerPost;
    lines.push({ qty: "", name: "Installation (estimate until measured)", amount: (mins / 60) * PRICE.installPerHour });
  }
  if (g.R > 0 && (g.pitch < 20 || g.pitch > 45))
    notes.push(`That makes a ${g.pitch.toFixed(0)}° stair. Most are between 20° and 45°, so check your measurements.`);
  if (g.steps && !g.steps.drawnOnly && (g.steps.r > 190 || g.steps.g < 250))
    notes.push("Steps over 190 mm high, or under 250 mm deep, are unusual. Check your measurements.");
  if (mayNeedBarrier(d, g)) notes.push(barrierNote(g));
  if (joinedAtLanding) notes.push(`The rail comes in ${pieces} pieces that join at the landing. We check the landing sizes with you before we cut them.`);
  else if (carry) notes.push(`The rail comes in ${pieces === 1 ? "one piece" : `${pieces} pieces`}. We check the landing sizes with you before we bend it${pieces === 1 ? "" : ", and tell you where it joins"}.`);
  else if (joins > 0) notes.push(g.rails.length > 1 ? "A rail over 6 m comes in pieces with a joiner." : `The rail is over 6 m, so it comes in ${pieces} pieces with a joiner.`);
  const ex = lines.reduce((t, l) => t + l.amount, 0);
  return { lines, notes, pieces, ex, gst: ex * PRICE.gst, total: ex * (1 + PRICE.gst) };
}

export const money = (n: number) => "$" + n.toLocaleString("en-NZ", { minimumFractionDigits: 0, maximumFractionDigits: 0 });

/** The parts list in whole dollars including GST, rounded so that it adds up to the price beside it. */
export function shownAmounts(q: Quote): number[] {
  const exact = q.lines.map((l) => l.amount * (1 + PRICE.gst));
  const shown = exact.map(Math.floor);
  const short = Math.round(q.total) - shown.reduce((t, n) => t + n, 0);
  const byRemainder = exact.map((n, i) => [n - shown[i], i]).sort((a, b) => b[0] - a[0]);
  for (const [, i] of byRemainder.slice(0, short)) shown[i] += 1;
  return shown;
}

/** "6 ×", "3.6 m" or nothing, for the first column of the parts list. */
export const qtyText = (l: QuoteLine) => (typeof l.qty === "number" ? `${l.qty} ×` : l.qty);

/** How the stair was measured, in words, for the office. */
export function measuredText(d: HandrailDesign): string {
  if (d.place === "flat") return `Level, ${d.flat} mm long`;
  const landing = d.place === "landing";
  if (d.measure === "steps") return `${landing ? `${d.risers} steps to a landing, then ${d.risers2} to the top` : `${d.risers} steps`}, ${d.rise} mm rise, ${d.going} mm going`;
  const along = landing ? `${d.slope} mm along the slope to a landing, then ${d.slope2} mm to the top` : `${d.slope} mm along the slope`;
  return d.slopeBy === "angle" ? `${along}${landing ? "," : ""} at ${d.angle}°` : `${along}, climbing ${d.srise} mm${landing ? " in all" : ""}`;
}

const TURN_NAME: Record<Turn, string> = { past: "The stairs go straight on", corner: "The stairs turn one corner", back: "The stairs turn back on themselves" };
const metresText = (mm: number) => `${(mm / 1000).toFixed(2)} m`;

/** The sides of the landing in words, in the order a rail going up meets them. */
export function landingText(d: HandrailDesign): string {
  const [a, b, c] = landingSides(d);
  const foot = "to where the pitch line of the upper steps meets the landing";
  if (d.turn === "past") return `${a} mm from the front edge ${foot}`;
  if (d.turn === "corner") return `${a} mm to the corner, then ${b} mm ${foot}`;
  return `${a} mm to the first corner, ${b} mm to the second, then ${c} mm ${foot}`;
}

/** What was not measured and is a usual size for now, in words, for the office. */
export function assumedText(d: HandrailDesign, assumed: SizeKey[]): string[] {
  const out: string[] = [];
  const then = d.install ? "Measure on site." : "Get it from the customer before cutting.";
  const steps = assumed.filter((key) => key === "rise" || key === "going").map((key) => (key === "rise" ? `${d.rise} mm rise` : `${d.going} mm going`));
  if (steps.length) out.push(`Step size NOT measured: a usual ${steps.join(" and ")} was used. ${then}`);
  const guessed = LANDING_KEYS[d.turn].filter((key) => assumed.includes(key)).length;
  if (guessed) out.push(`Landing NOT ${guessed < LANDING_KEYS[d.turn].length ? "fully " : ""}measured: ${landingText(d)} was used, with usual sizes where there were none. ${then}`);
  return out;
}

const END_NAME: Record<EndKind, string> = { cap: "Cap", return: "Return", wall: "Into wall" };
const COLOUR_NAME: Record<Colour, string> = { black: "Black", silver: "Silver", white: "White" };

/** The whole design by field name, as the office sees it on the enquiry. */
export function designFields(d: HandrailDesign, g: Geometry, q: Quote, assumed: SizeKey[] = []): Record<string, string> {
  const amounts = shownAmounts(q);
  const rail = isVre(d) ? "Unex VRE flat-top, 68 × 26 mm" : d.type === "round" ? "Unex LRR, 44.5 mm round" : TUBE_NAME[d.tube];
  return {
    handrailType: RAIL_NAME[d.type],
    handrailRail: rail,
    handrailMeasured: measuredText(d),
    handrailShape: isStairs(d) ? (d.shape === "level" ? "Level ends top and bottom" : "Straight") : "Level",
    ...(d.place === "landing" ? { handrailLanding: `${TURN_NAME[d.turn]}${d.turn === "past" ? "" : `, to the ${d.hand} on the way up`}. ${carriesOn(d) ? `One rail carries on round, in ${q.pieces} pieces: ${landingText(d)}` : `Two rails, and none on the landing: each stops there and has these ends${LANDING_KEYS[d.turn].every((key) => d[key]) ? `. The landing is ${landingText(d)}` : ""}`}` } : {}),
    ...(d.place === "landing" && d.home !== undefined ? { handrailSite: d.home ? "At a home" : "NOT a home: a public place or workplace. Check what the Building Code needs" } : {}),
    handrailLength: g.rails.length > 1 ? `Lower ${metresText(g.rails[0])}, upper ${metresText(g.rails[1])} (${metresText(g.rail)} in all)` : metresText(g.rail),
    handrailPitch: g.R > 0 ? `${g.pitch.toFixed(1)}°` : "Level",
    handrailSupports: `${g.supports} ${onWall(d) ? "wall brackets" : `posts, cut ${postCut(d, g)} mm${g.landingPosts ? `, but ${g.landingPosts} on the landing cut ${postCut(d, g, true)} mm` : ""}`}${onWall(d) && g.rails.length > 1 ? ` (lower ${g.brackets[0]}, upper ${g.brackets[1]})` : ""}`,
    handrailEnds: `Bottom: ${END_NAME[d.start]}. Top: ${END_NAME[d.end]}`,
    handrailColour: isStainless(d) ? "Satin stainless" : COLOUR_NAME[d.colour],
    handrailHeight: `${d.height} mm to the top of the rail`,
    handrailFitting: d.install ? "Supply and install" : "Supply only",
    handrailParts: q.lines.map((l, i) => `${qtyText(l)} ${l.name}: ${money(amounts[i])}`.trim()).join("\n"),
    handrailChecks: [...assumedText(d, assumed), ...q.notes].join("\n") || "None",
    handrailPrice: `${money(q.total)} incl. GST (${money(q.ex)} + GST)${PRICES_CONFIRMED ? "" : ", example price"}`,
  };
}
