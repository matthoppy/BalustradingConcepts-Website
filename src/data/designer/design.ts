/** The customer's design: what they picked, how it is typed, saved, and put in a link. */
import { finishesFor, GLASS_TYPES, SURFACES, styleById, stylesFor, type DesignerStyle, type Fixing, type GlassId, type Project, type SurfaceId } from "./styles";

/** The corner after a side, in degrees. Plus turns round an outside corner, minus round an inside one. */
export type Turn = 90 | 45 | 0 | -45 | -90;
export const TURNS: { value: Turn; label: string }[] = [
  { value: 90, label: "Outside corner, 90°" },
  { value: -90, label: "Inside corner, 90°" },
  { value: 45, label: "Outside corner, 45°" },
  { value: -45, label: "Inside corner, 45°" },
  { value: 0, label: "Straight on" },
];

export type GateSpot = "start" | "middle" | "end";

export interface Side {
  lengthMm: number;
  turn: Turn;
  gate?: GateSpot;
}

export interface Stair {
  /** Every step up counted, the last one onto the deck included. */
  steps: number;
  riseMm: number;
  goingMm: number;
  widthMm: number;
  /** "out" runs away from the deck, square to the side it meets. "along" carries straight on. */
  dir: "out" | "along";
  both: boolean;
}

export interface Design {
  project: Project;
  sides: Side[];
  /** Stairs down from the start of the first side, and from the end of the last one. */
  stairStart?: Stair;
  stairEnd?: Stair;
  style: string;
  heightMm: number;
  fixing: Fixing;
  rail: boolean;
  glass: GlassId;
  colour: string;
  surface: SurfaceId;
  /** Pool fences that don't go all the way round: what closes off the rest. Undefined is not sure yet. */
  rest?: Rest;
}

export type Rest = "wall" | "fence";

export const MAX_SIDES = 8;
export const MIN_SIDE_MM = 300;
export const MAX_SIDE_MM = 40_000;
export const DEFAULT_STAIR: Stair = { steps: 6, riseMm: 180, goingMm: 280, widthMm: 1000, dir: "out", both: false };
/** The flight measured level, from the deck edge to the front of the bottom tread. The last step up is off the ground. */
export const flightMm = (s: Pick<Stair, "steps" | "goingMm">) => (s.steps - 1) * s.goingMm;
/** What a step can be. The Building Code's limits are tighter; this only catches typing slips. */
export const STEP_LIMITS = { steps: [3, 25], riseMm: [100, 230], goingMm: [200, 450], widthMm: [600, 3000] } as const;

export type ShapeId = "straight" | "corner" | "three" | "round";
export const SHAPES: Record<ShapeId, { name: string; sides: (project: Project) => Side[] }> = {
  straight: { name: "Straight", sides: (p) => [{ lengthMm: 5000, turn: 90, gate: p === "pool" ? "middle" : undefined }] },
  corner: {
    name: "Corner",
    sides: (p) => [
      { lengthMm: 5000, turn: 90, gate: p === "pool" ? "middle" : undefined },
      { lengthMm: 3000, turn: 90 },
    ],
  },
  three: {
    name: "Three sides",
    sides: (p) => [
      { lengthMm: p === "pool" ? 5000 : 3000, turn: 90 },
      { lengthMm: p === "pool" ? 8000 : 5000, turn: 90, gate: p === "pool" ? "middle" : undefined },
      { lengthMm: p === "pool" ? 5000 : 3000, turn: 90 },
    ],
  },
  round: {
    name: "All the way round",
    sides: () => [
      { lengthMm: 9000, turn: 90, gate: "middle" },
      { lengthMm: 5500, turn: 90 },
      { lengthMm: 9000, turn: 90 },
      { lengthMm: 5500, turn: 90 },
    ],
  },
};

/** Which picture to light up: the sides may have been changed by hand since it was tapped. */
export function shapeOf(design: Design): ShapeId | null {
  const n = design.sides.length;
  if (!design.sides.slice(0, -1).every((s) => s.turn === 90)) return null;
  if (n === 4 && design.project === "pool") return "round";
  return n === 1 ? "straight" : n === 2 ? "corner" : n === 3 ? "three" : null;
}

/** True until the customer changes a length: the shapes come with example ones. */
export function hasExampleSizes(d: Design): boolean {
  const lengths = (sides: Side[]) => sides.map((s) => s.lengthMm).join();
  return Object.values(SHAPES).some((s) => lengths(s.sides(d.project)) === lengths(d.sides));
}

export function newDesign(project: Project = "balustrade"): Design {
  const style = stylesFor(project)[0];
  return tidy({
    project,
    sides: SHAPES[project === "pool" ? "three" : "corner"].sides(project),
    style: style.id,
    heightMm: style.heights[0],
    fixing: style.fixings[0],
    rail: true,
    glass: "clear",
    colour: "Black",
    surface: "timber",
  });
}

/** Everything the picked style can't do is moved to something it can, so a design is always buildable. */
export function tidy(d: Design): Design {
  const picked = styleById(d.style);
  const style: DesignerStyle = picked && picked.project === d.project ? picked : stylesFor(d.project)[0];
  const pool = d.project === "pool";
  const colours = finishesFor(style).map((f) => f.name);
  // Any other colour name the customer typed is kept, except one that belongs to the other kind of finish.
  const wrongKind = style.stainless ? !colours.includes(d.colour) && !isOther(d.colour) : /stainless/i.test(d.colour);
  return {
    ...d,
    style: style.id,
    sides: d.sides.map((s) => (pool ? s : { lengthMm: s.lengthMm, turn: s.turn })),
    stairStart: pool ? undefined : d.stairStart,
    stairEnd: pool ? undefined : d.stairEnd,
    rest: pool ? d.rest : undefined,
    heightMm: style.heights.includes(d.heightMm) ? d.heightMm : style.heights[0],
    fixing: style.fixings.includes(d.fixing) ? d.fixing : style.fixings[0],
    rail: style.rail === "optional" ? d.rail : style.rail === "always",
    colour: wrongKind ? colours[0] : d.colour,
    surface: SURFACES[d.project].some((s) => s.id === d.surface) ? d.surface : "timber",
  };
}

/** "Other: Scoria" is a colour the customer typed. */
export const OTHER = "Other";
export const isOther = (colour: string) => colour === OTHER || colour.startsWith(`${OTHER}:`);
export const otherName = (colour: string) => colour.slice(OTHER.length + 1).trim();
export const withOther = (name: string) => (name.trim() ? `${OTHER}: ${name.slice(0, 40)}` : OTHER);

export interface ParsedLength {
  mm?: number;
  error?: string;
}

/** Metres or millimetres, whichever the tape says: 4.5, 4.5m, 4500, 4,500 mm and 450cm are all 4500. */
export function parseLength(text: string): ParsedLength {
  let t = text.trim().toLowerCase().replace(/\s+/g, "");
  if (!t) return { error: "Type a length, like 4.5" };
  t = /^\d{1,3},\d{3}(mm)?$/.test(t) ? t.replace(",", "") : t.replace(",", ".");
  const m = /^(\d+(?:\.\d+)?|\.\d+)(mm|cm|m)?$/.exec(t);
  if (!m) return { error: "Type a number, like 4.5" };
  const n = Number(m[1]);
  let mm: number;
  if (m[2]) mm = n * { mm: 1, cm: 10, m: 1000 }[m[2] as "mm" | "cm" | "m"];
  else if (n <= MAX_SIDE_MM / 1000) mm = n * 1000;
  else if (n >= 1000) mm = n;
  // 41 to 999 with no unit could be centimetres or millimetres, so ask.
  else return { error: `Is that ${trim(n / 100)} m? Type it in metres` };
  mm = Math.round(mm);
  if (mm < MIN_SIDE_MM) return { error: "That is under 0.3 m. Check the length" };
  if (mm > MAX_SIDE_MM) return { error: "That is over 40 m. Call us on 09 828 8858 for a run that long" };
  return { mm };
}

const trim = (n: number) => String(Math.round(n * 1000) / 1000);
/** 4500 as "4.5", 4525 as "4.525". */
export const metres = (mm: number) => trim(mm / 1000);
/** For reading: 4500 as "4.5 m", 4525 as "4.53 m". */
export const metresText = (mm: number) => `${Math.round(mm / 10) / 100} m`;

// ── Links ────────────────────────────────────────────────────────────────────

const TURN_CODE: Record<Turn, string> = { 90: "o", [-90]: "i", 45: "p", [-45]: "q", 0: "s" } as Record<Turn, string>;
const CODE_TURN = Object.fromEntries(Object.entries(TURN_CODE).map(([k, v]) => [v, Number(k) as Turn]));
const stairText = (s: Stair) => [s.steps, s.riseMm, s.goingMm, s.dir, s.both ? 2 : 1, s.widthMm].join("x");

/** The design as a short query string, so a link opens it again anywhere. No personal details go in it. */
export function toQuery(d: Design): string {
  const q = new URLSearchParams();
  q.set("for", d.project);
  q.set("sides", d.sides.map((s) => `${s.lengthMm}${TURN_CODE[s.turn]}${s.gate ? s.gate[0] : ""}`).join("-"));
  if (d.stairStart) q.set("stairs1", stairText(d.stairStart));
  if (d.stairEnd) q.set("stairs2", stairText(d.stairEnd));
  q.set("style", d.style);
  q.set("high", String(d.heightMm));
  q.set("fix", d.fixing);
  if (!d.rail) q.set("rail", "no");
  q.set("glass", d.glass);
  q.set("colour", d.colour);
  q.set("on", d.surface);
  if (d.rest) q.set("rest", d.rest);
  return q.toString();
}

const within = (n: number, [lo, hi]: readonly [number, number]) => Number.isFinite(n) && n >= lo && n <= hi;

function readStair(text: string | null): Stair | undefined {
  if (!text) return undefined;
  const [steps, riseMm, goingMm, dir, count, widthMm = DEFAULT_STAIR.widthMm] = text.split("x");
  const s = { steps: Math.round(Number(steps)), riseMm: Math.round(Number(riseMm)), goingMm: Math.round(Number(goingMm)), widthMm: Math.round(Number(widthMm)) };
  if ((Object.keys(STEP_LIMITS) as (keyof typeof STEP_LIMITS)[]).some((k) => !within(s[k], STEP_LIMITS[k]))) return undefined;
  return { ...s, dir: dir === "along" ? "along" : "out", both: count === "2" };
}

/** A design from a link, or null when it isn't one. Only values the designer offers are taken. */
export function fromQuery(search: string): Design | null {
  const q = new URLSearchParams(search);
  const project = q.get("for");
  if (project !== "balustrade" && project !== "pool") return null;
  const sides: Side[] = [];
  for (const part of (q.get("sides") ?? "").split("-").slice(0, MAX_SIDES)) {
    const m = /^(\d{3,5})([oipqs])([sme]?)$/.exec(part);
    const lengthMm = m ? Number(m[1]) : 0;
    if (!m || lengthMm < MIN_SIDE_MM || lengthMm > MAX_SIDE_MM) return null;
    const gate = ({ s: "start", m: "middle", e: "end" } as const)[m[3] as "s" | "m" | "e"];
    sides.push({ lengthMm, turn: CODE_TURN[m[2]], ...(gate ? { gate } : {}) });
  }
  if (!sides.length) return null;
  const base = newDesign(project);
  const glass = GLASS_TYPES.find((g) => g.id === q.get("glass"))?.id ?? base.glass;
  return tidy({
    ...base,
    sides,
    stairStart: readStair(q.get("stairs1")),
    stairEnd: readStair(q.get("stairs2")),
    style: q.get("style") ?? base.style,
    heightMm: Number(q.get("high")),
    fixing: q.get("fix") === "side" ? "side" : "top",
    rail: q.get("rail") !== "no",
    glass,
    colour: readColour(q.get("colour"), base.colour),
    surface: (q.get("on") ?? base.surface) as SurfaceId,
    rest: (["wall", "fence"] as const).find((r) => r === q.get("rest")),
  });
}

function readColour(text: string | null, fallback: string): string {
  if (!text) return fallback;
  if (isOther(text)) return withOther(otherName(text));
  return [...finishesFor(stylesFor("balustrade")[0]), ...finishesFor(stylesFor("pool")[0])].some((f) => f.name === text) ? text : fallback;
}

const KEY = "designer-1";
/** Kept on the customer's own device, so they can go and measure and come back. No personal details. */
export function loadSaved(): Design | null {
  try {
    return fromQuery(window.localStorage.getItem(KEY) ?? "");
  } catch {
    return null;
  }
}
export function save(d: Design) {
  try {
    window.localStorage.setItem(KEY, toQuery(d));
  } catch {
    // Private browsing: the design just isn't kept.
  }
}
