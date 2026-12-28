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
 */

export type RailType = "wall" | "wallvre" | "round" | "vre";
export type Tube = "38" | "44" | "51";
export type EndKind = "cap" | "return" | "wall";
export type Colour = "black" | "silver" | "white";

export interface HandrailDesign {
  type: RailType;
  place: "stair" | "flat";
  /** How a stair is measured: by counting steps, or along the slope. */
  measure: "steps" | "slope";
  risers: number;
  rise: number;
  going: number;
  /** Length along the slope, mm. */
  slope: number;
  /** What is known with the slope length. */
  slopeBy: "angle" | "height";
  angle: number;
  /** Height the stair climbs, mm. */
  srise: number;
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
  rise: 175,
  going: 280,
  slope: 4000,
  slopeBy: "angle",
  angle: 32,
  srise: 2100,
  flat: 3000,
  shape: "straight",
  tube: "44",
  start: "cap",
  end: "cap",
  colour: "black",
  height: 950,
  install: false,
};

/** The measurements a customer types in. */
export type SizeKey = "risers" | "rise" | "going" | "slope" | "angle" | "srise" | "flat";

/** What each measurement may be, and the words for one that cannot be right. */
export const SIZES: Record<SizeKey, { min: number; max: number; unit: "steps" | "mm" | "°"; usual: string }> = {
  risers: { min: 2, max: 40, unit: "steps", usual: "Enter 2 to 40 steps." },
  rise: { min: 100, max: 250, unit: "mm", usual: "One step is usually 150 to 200 mm high." },
  going: { min: 200, max: 450, unit: "mm", usual: "One step is usually 250 to 350 mm deep." },
  slope: { min: 500, max: 12000, unit: "mm", usual: "Enter 500 to 12,000 mm." },
  angle: { min: 10, max: 60, unit: "°", usual: "Most stairs are between 20° and 45°." },
  srise: { min: 100, max: 6000, unit: "mm", usual: "Enter 100 to 6,000 mm." },
  flat: { min: 300, max: 20000, unit: "mm", usual: "Enter 300 to 20,000 mm." },
};

/** The measurements this design is worked out from. */
export function sizesNeeded(d: Pick<HandrailDesign, "place" | "measure" | "slopeBy">): SizeKey[] {
  if (d.place === "flat") return ["flat"];
  if (d.measure === "steps") return ["risers", "rise", "going"];
  return ["slope", d.slopeBy === "angle" ? "angle" : "srise"];
}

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
  if (key === "risers" && !Number.isInteger(v)) return { problem: "Enter a whole number of steps." };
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

export interface Geometry {
  /** Run on plan, mm. */
  L: number;
  /** Total rise, mm. */
  R: number;
  steps: Steps | null;
  /** Length of the pitch line, mm. */
  slope: number;
  /** Level section at each end, mm. */
  ext: number;
  /** Rail length to order, mm. */
  rail: number;
  /** Degrees. */
  pitch: number;
  /** Wall brackets, or posts. */
  supports: number;
  /** Post positions on plan from the bottom of the stair, mm. Empty for wall rails. */
  posts: number[];
}

export function geometry(d: HandrailDesign): Geometry {
  let L: number;
  let R: number;
  let steps: Steps | null = null;
  if (d.place === "flat") {
    L = d.flat;
    R = 0;
  } else if (d.measure === "steps") {
    const n = Math.max(1, d.risers);
    L = n * d.going;
    R = n * d.rise;
    steps = { n, r: d.rise, g: d.going };
  } else {
    if (d.slopeBy === "angle") {
      const a = (d.angle * Math.PI) / 180;
      R = d.slope * Math.sin(a);
      L = d.slope * Math.cos(a);
    } else {
      R = Math.min(d.srise, d.slope * 0.95);
      L = Math.sqrt(d.slope * d.slope - R * R);
    }
    const n = Math.max(1, Math.round(R / 175));
    steps = { n, r: R / n, g: L / n, drawnOnly: true };
  }
  const slope = Math.hypot(L, R);
  const ext = R > 0 && d.shape === "level" ? RULES.ext : 0;
  const rail = Math.round(slope + 2 * ext);
  const pitch = R > 0 ? (Math.atan2(R, L) * 180) / Math.PI : 0;
  const posts = onWall(d) ? [] : postPositions(L, steps);
  const supports = onWall(d) ? Math.ceil(rail / RULES.bracketMax) + 1 : posts.length;
  return { L, R, steps, slope, ext, rail, pitch, supports, posts };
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

/** Length a post is cut to, mm. A post on a tread stands half a rise below the pitch line. */
export function postCut(d: HandrailDesign, g: Geometry): number {
  const top = d.type === "vre" ? 33 : 45 + RULES.stem;
  return Math.round(d.height + (g.steps ? g.steps.r / 2 : 0) - top);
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
  const pieces = Math.max(1, Math.ceil(g.rail / RULES.bar));
  const ends = [d.start, d.end];
  const count = (v: EndKind) => ends.filter((e) => e === v).length;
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
    const cut = postCut(d, g);
    if (d.type === "vre") lines.push({ qty: metres, name: "Flat-top rail, powder coated", amount: m * PRICE.vre });
    else lines.push({ qty: metres, name: "44.5 mm round aluminium rail, powder coated", amount: m * PRICE.lrr });
    add(posts, "Post, 50 × 50 mm", (PRICE.post * cut) / 1000);
    add(posts, "Baseplate with anchors", PRICE.base);
    if (d.type === "round") add(posts, g.R > 0 ? "Sloping post-top connector" : "Post-top connector", g.R > 0 ? PRICE.topSlope : PRICE.topFlat);
  }
  if (isVre(d)) {
    add(count("cap") + count("return"), "End cap", PRICE.endVre);
    add(count("wall"), "Wall plate", PRICE.wallVre);
  } else {
    const stainless = isStainless(d);
    add(count("cap") + count("return"), "End cap", stainless ? PRICE.endStainless[d.tube as "38" | "51"] : PRICE.endRound);
    // Corners in stainless tube are fitted elbows and angle joints. The stainless elbows do not
    // suit aluminium tube, so that goes to the bender, who charges less per bend the more there
    // are in the job (Matt, 24 Dec 2026). The Unex rail on posts takes Unex stock bends.
    const levelBends = g.ext ? 2 : 0;
    if (stainless) {
      joints = levelBends + count("return");
      add(levelBends, "Angle joint for a level end", PRICE.angleJoint);
      add(count("return"), "90° elbow for a return", PRICE.elbow);
    } else {
      const bendEach = d.type === "wall" ? bendSellEach(levelBends + count("return")) : PRICE.bend;
      add(levelBends, "Bend in the rail for a level end", bendEach);
      add(count("return"), "90° return bend", bendEach);
      if (d.type === "wall" && levelBends + count("return") > 0)
        lines.push({ qty: "", name: "Tube taken to the bender and back", amount: (RULES.bendRunMin / 60) * PRICE.prepPerHour });
    }
    add(count("wall"), "Wall connector", PRICE.wallRound);
    add(pieces - 1, "Rail joiner", stainless ? PRICE.joinerStainless : PRICE.joiner);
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
  if (pieces > 1) notes.push(`The rail is over 6 m, so it comes in ${pieces} pieces with a joiner.`);
  const ex = lines.reduce((t, l) => t + l.amount, 0);
  return { lines, notes, ex, gst: ex * PRICE.gst, total: ex * (1 + PRICE.gst) };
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
  if (d.measure === "steps") return `${d.risers} steps, ${d.rise} mm rise, ${d.going} mm going`;
  return d.slopeBy === "angle" ? `${d.slope} mm along the slope at ${d.angle}°` : `${d.slope} mm along the slope, climbing ${d.srise} mm`;
}

const END_NAME: Record<EndKind, string> = { cap: "Cap", return: "Return", wall: "Into wall" };
const COLOUR_NAME: Record<Colour, string> = { black: "Black", silver: "Silver", white: "White" };

/** The whole design by field name, as the office sees it on the enquiry. */
export function designFields(d: HandrailDesign, g: Geometry, q: Quote): Record<string, string> {
  const amounts = shownAmounts(q);
  const rail = isVre(d) ? "Unex VRE flat-top, 68 × 26 mm" : d.type === "round" ? "Unex LRR, 44.5 mm round" : TUBE_NAME[d.tube];
  return {
    handrailType: RAIL_NAME[d.type],
    handrailRail: rail,
    handrailMeasured: measuredText(d),
    handrailShape: d.place === "stair" ? (d.shape === "level" ? "Level ends top and bottom" : "Straight") : "Level",
    handrailLength: `${(g.rail / 1000).toFixed(2)} m`,
    handrailPitch: g.R > 0 ? `${g.pitch.toFixed(1)}°` : "Level",
    handrailSupports: `${g.supports} ${onWall(d) ? "wall brackets" : `posts, cut ${postCut(d, g)} mm`}`,
    handrailEnds: `Bottom: ${END_NAME[d.start]}. Top: ${END_NAME[d.end]}`,
    handrailColour: isStainless(d) ? "Satin stainless" : COLOUR_NAME[d.colour],
    handrailHeight: `${d.height} mm to the top of the rail`,
    handrailFitting: d.install ? "Supply and install" : "Supply only",
    handrailParts: q.lines.map((l, i) => `${qtyText(l)} ${l.name}: ${money(amounts[i])}`.trim()).join("\n"),
    handrailChecks: q.notes.join("\n") || "None",
    handrailPrice: `${money(q.total)} incl. GST (${money(q.ex)} + GST)${PRICES_CONFIRMED ? "" : ", example price"}`,
  };
}
