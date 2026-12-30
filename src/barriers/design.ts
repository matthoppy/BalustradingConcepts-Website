/** The design: what the customer picked, how lengths are typed, and how it is kept inside what each range can do. */

import {
  centresFor,
  finishesFor,
  fixingsFor,
  GLASS_TYPES,
  isOffered,
  POWDER_FINISHES,
  styleById,
  stylesFor,
  surfacesFor,
  useOf,
  type GlassId,
  type Offered,
  type Place,
  type SurfaceId,
} from './styles';
import { glassesFor } from './glass';
import type { BarrierStyle, Fixing, Project, Use } from './types';

/** The corner after a side, in degrees. Plus turns round an outside corner, minus round an inside one. */
export type Turn = 90 | 45 | 0 | -45 | -90;
export const TURNS: readonly { value: Turn; label: string }[] = [
  { value: 90, label: 'Outside corner, 90°' },
  { value: -90, label: 'Inside corner, 90°' },
  { value: 45, label: 'Outside corner, 45°' },
  { value: -45, label: 'Inside corner, 45°' },
  { value: 0, label: 'Straight on' },
];

export type GateSpot = 'start' | 'middle' | 'end';

export interface SideGate {
  /** Up against one end, in the middle, or this far from the start of the side to the opening. */
  at: GateSpot | number;
  /** The clear opening, between the posts or the panes each side of it. */
  wideMm: number;
}

export interface Side {
  lengthMm: number;
  turn: Turn;
  gate?: SideGate;
  /** The range on this side, where it is not the design's own, which is the first side's. */
  style?: string;
}

/** The opening a gate starts at. */
export const GATE_MM = 800;
/** How narrow and wide a gate can be. A glass one is heavy on its hinges, so it stops sooner. Our figures. */
export const gateLimits = (style: Pick<BarrierStyle, 'build'>): readonly [number, number] => (style.build === 'miniposts' || style.build === 'framedglass' ? [600, 1000] : [600, 1300]);

export interface Stair {
  /** Every step up counted, the last one onto the deck included. */
  steps: number;
  riseMm: number;
  goingMm: number;
  widthMm: number;
  /** "out" runs away from the deck, square to the side it meets. "along" carries straight on. */
  dir: 'out' | 'along';
  /** A balustrade each side. With one, the other side is a wall. */
  both: boolean;
}

/** What closes off the rest of a pool that is not fenced all the way round. */
export type Rest = 'wall' | 'fence';

export interface BarrierDesign {
  project: Project;
  /** What a balustrade guards. Fences keep it as 'deck' and it means nothing to them. */
  place: Place;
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
  /** Undefined is not sure yet. */
  rest?: Rest;
}

export const MAX_SIDES = 8;
export const MIN_SIDE_MM = 300;
export const MAX_SIDE_MM = 40_000;
export const DEFAULT_STAIR: Stair = { steps: 6, riseMm: 180, goingMm: 280, widthMm: 1000, dir: 'out', both: true };
/** The flight measured level, from the deck edge to the front of the bottom tread. The last step up is off the ground. */
export const flightMm = (s: Pick<Stair, 'steps' | 'goingMm'>): number => (s.steps - 1) * s.goingMm;
/** What a step can be. The Building Code's limits are tighter; this only catches typing slips. */
export const STEP_LIMITS = { steps: [3, 25], riseMm: [100, 230], goingMm: [200, 450], widthMm: [600, 3000] } as const;

export type ShapeId = 'straight' | 'corner' | 'three' | 'round';

const side = (lengthMm: number, gate?: GateSpot): Side => ({ lengthMm, turn: 90, ...(gate ? { gate: { at: gate, wideMm: GATE_MM } } : {}) });
export const SHAPES: Record<ShapeId, { name: string; sides: (project: Project) => Side[] }> = {
  straight: { name: 'Straight', sides: (p) => [p === 'boundary' ? side(12_000) : side(5000, p === 'pool' ? 'middle' : undefined)] },
  corner: { name: 'Corner', sides: (p) => (p === 'boundary' ? [side(10_000, 'middle'), side(6000)] : [side(5000, p === 'pool' ? 'middle' : undefined), side(3000)]) },
  three: {
    name: 'Three sides',
    sides: (p) => (p === 'boundary' ? [side(8000), side(12_000, 'middle'), side(8000)] : p === 'pool' ? [side(5000), side(8000, 'middle'), side(5000)] : [side(3000), side(5000), side(3000)]),
  },
  round: { name: 'All the way round', sides: () => [side(9000, 'middle'), side(5500), side(9000), side(5500)] },
};
/** The shapes offered for each kind of job. */
export const shapesFor = (project: Project): ShapeId[] => (project === 'pool' ? ['straight', 'corner', 'three', 'round'] : ['straight', 'corner', 'three']);

/** Which picture to light up: the sides may have been changed by hand since it was tapped. */
export function shapeOf(design: BarrierDesign): ShapeId | null {
  const n = design.sides.length;
  if (!design.sides.slice(0, -1).every((s) => s.turn === 90)) return null;
  if (n === 4 && design.project === 'pool') return 'round';
  return n === 1 ? 'straight' : n === 2 ? 'corner' : n === 3 ? 'three' : null;
}

/** True until the customer changes a length: the shapes come with example ones. */
export function hasExampleSizes(d: BarrierDesign): boolean {
  const lengths = (sides: Side[]) => sides.map((s) => s.lengthMm).join();
  return Object.values(SHAPES).some((s) => lengths(s.sides(d.project)) === lengths(d.sides));
}

/** What a design opens at. */
const USUAL_MM: Record<Project, number> = { balustrade: 1000, pool: 1200, boundary: 1800 };
const FIRST_SHAPE: Record<Project, ShapeId> = { balustrade: 'corner', pool: 'three', boundary: 'straight' };

/** A fresh design. `offered` keeps it to what the company's customers may pick. */
export function newBarrierDesign(project: Project = 'balustrade', offered?: Offered, place: Place = 'deck'): BarrierDesign {
  // The first range that comes in the usual height for the job.
  const usual = USUAL_MM[project];
  const first = stylesFor({ project, place }, offered).find((s) => s.uses[useOf({ project, place })]!.heights.includes(usual));
  return tidy(
    {
      project,
      place,
      sides: SHAPES[FIRST_SHAPE[project]].sides(project),
      style: first?.id ?? '',
      heightMm: usual,
      fixing: 'top',
      rail: true,
      glass: 'clear',
      colour: 'Black',
      surface: surfacesFor({ project, place })[0]!.id,
    },
    offered
  );
}

/** The height nearest to the one asked for. A tie goes to the taller. */
const nearest = (heights: readonly number[], wanted: number): number =>
  heights.reduce((best, h) => (Math.abs(h - wanted) < Math.abs(best - wanted) || (Math.abs(h - wanted) === Math.abs(best - wanted) && h > best) ? h : best));

/** The heights every one of these ranges comes in. Round a pool they all come in 1200, so there is always one. */
export const heightsFor = (styles: readonly BarrierStyle[], use: Use): number[] => styles[0]!.uses[use]!.heights.filter((h) => styles.every((s) => s.uses[use]!.heights.includes(h)));

/**
 * Everything the picked range can't do is moved to something it can, so a
 * design can always be set out.
 *
 * `offered` is the company's say on what its customers may pick, and a style
 * they may not pick is swapped for one they may. Staff leave it out.
 */
export function tidy(d: BarrierDesign, offered?: Offered): BarrierDesign {
  const project = d.project;
  const place: Place = project === 'balustrade' ? d.place : 'deck';
  const use = useOf({ project, place });
  const picked = styleById(d.style);
  const allowed = (s: BarrierStyle | undefined): s is BarrierStyle => s?.uses[use] !== undefined && (offered === undefined || isOffered(s, use, offered));
  // With nothing on offer there is still a design: the company sees it, and customers see that there is nothing to pick.
  const whole = allowed(picked) ? picked : (stylesFor({ project, place }, offered)[0] ?? stylesFor({ project, place })[0]!);
  // Each side's own range, where they can differ. The design's is always the first side's.
  const each = d.sides.map((s) => {
    const own = canMix(d) && s.style !== undefined ? styleById(s.style) : undefined;
    return allowed(own) ? own : whole;
  });
  const style = each[0]!;
  const spec = style.uses[use]!;
  const styles = [...new Set(each)];

  const fixings = fixingsFor(spec);
  const fixing = fixings.includes(d.fixing) ? d.fixing : fixings[0]!;
  const surfaces = surfacesFor({ project, place });
  let surface = surfaces.some((s) => s.id === d.surface) ? d.surface : surfaces[0]!.id;
  // Only the fences have figures for posts set in the ground.
  if (styles.some((s) => centresFor(s, { project, place, fixing, surface }) === undefined)) surface = 'concrete';

  const heightMm = nearest(heightsFor(styles, use), d.heightMm);
  const rail = style.rail === 'optional' ? d.rail : style.rail === 'always';
  const lead = colourLead(styles);
  const colours = finishesFor(lead).map((f) => f.name);
  // Any other colour name the customer typed is kept, except on boards, which only come in their own.
  const known = colours.includes(d.colour) || (isOther(d.colour) && lead.finishes !== 'composite');
  const sized = (gate: SideGate, [narrow, wide]: readonly [number, number]): SideGate => ({ at: gate.at, wideMm: Math.min(wide, Math.max(narrow, gate.wideMm)) });
  return {
    project,
    place,
    sides: d.sides.map((s, i) => ({
      lengthMm: s.lengthMm,
      turn: s.turn,
      ...(project !== 'balustrade' && s.gate ? { gate: sized(s.gate, gateLimits(each[i]!)) } : {}),
      ...(each[i] !== style ? { style: each[i]!.id } : {}),
    })),
    ...(project === 'balustrade' && d.stairStart ? { stairStart: d.stairStart } : {}),
    ...(project === 'balustrade' && d.stairEnd ? { stairEnd: d.stairEnd } : {}),
    style: style.id,
    heightMm,
    fixing,
    rail,
    glass: styles.every((s) => glassesFor({ style: s.id, heightMm, rail }).some((g) => g.id === d.glass)) ? d.glass : 'clear',
    colour: known ? d.colour : colours[0]!,
    surface,
    ...(project === 'pool' && d.rest ? { rest: d.rest } : {}),
  };
}

/** "Other: Scoria" is a colour the customer typed. */
export const OTHER = 'Other';
export const isOther = (colour: string): boolean => colour === OTHER || colour.startsWith(`${OTHER}:`);
export const otherName = (colour: string): string => colour.slice(OTHER.length + 1).trim();
export const withOther = (name: string): string => (name.trim() ? `${OTHER}: ${name.slice(0, 40)}` : OTHER);

export interface ParsedLength {
  mm?: number;
  error?: string;
}

/**
 * Metres or millimetres, whichever the tape says: 4.5, 4.5m, 4500, 4,500 mm and 450cm are all 4500.
 * `inMm` is for a box that shows millimetres and takes part of a side: 90 is 90, and there is no least.
 */
export function parseLength(text: string, inMm = false): ParsedLength {
  let t = text.trim().toLowerCase().replace(/\s+/g, '');
  if (!t) return { error: 'Type a length, like 4.5' };
  t = /^\d{1,3},\d{3}(mm)?$/.test(t) ? t.replace(',', '') : t.replace(',', '.');
  const m = /^(\d+(?:\.\d+)?|\.\d+)(mm|cm|m)?$/.exec(t);
  if (!m) return { error: 'Type a number, like 4.5' };
  const n = Number(m[1]);
  let mm: number;
  if (m[2]) mm = n * { mm: 1, cm: 10, m: 1000 }[m[2] as 'mm' | 'cm' | 'm'];
  else if (n <= MAX_SIDE_MM / 1000) mm = n * 1000;
  else if (inMm || n >= 1000) mm = n;
  // 41 to 999 with no unit could be centimetres or millimetres, so ask.
  else return { error: `Is that ${trim(n / 100)} m? Type it in metres` };
  mm = Math.round(mm);
  if (!inMm && mm < MIN_SIDE_MM) return { error: 'That is under 0.3 m. Check the length' };
  if (mm > MAX_SIDE_MM) return { error: 'That is over 40 m. Call us for a run that long' };
  return { mm };
}

const trim = (n: number) => String(Math.round(n * 1000) / 1000);
/** 4500 as "4.5", 4525 as "4.525". */
export const metres = (mm: number): string => trim(mm / 1000);
/** For reading: 4500 as "4.5 m", 4525 as "4.53 m". */
export const metresText = (mm: number): string => `${Math.round(mm / 10) / 100} m`;

/** Every colour a design can name, for reading one from outside. */
export const isGlass = (v: unknown): v is GlassId => GLASS_TYPES.some((g) => g.id === v);
export const FIRST_COLOUR = POWDER_FINISHES[0]!.name;

// ---------------------------------------------------------------------------
// A different range on each side
// ---------------------------------------------------------------------------

/** Pool fences only for now (Matt, 28 Dec 2026). */
export const canMix = (d: Pick<BarrierDesign, 'project' | 'sides'>): boolean => d.project === 'pool' && d.sides.length > 1;
export const isMixed = (d: Pick<BarrierDesign, 'sides'>): boolean => d.sides.some((s) => s.style !== undefined);
/** Each side's range, in order. */
export const sideStyles = (d: Pick<BarrierDesign, 'sides' | 'style'>): string[] => d.sides.map((s) => s.style ?? d.style);
/** The ranges in a design, each once, in the order of its sides. */
export function stylesIn(d: Pick<BarrierDesign, 'sides' | 'style'>): BarrierStyle[] {
  return [...new Set(sideStyles(d))].map((id) => {
    const style = styleById(id);
    if (!style) throw new RangeError(`There is no range called "${id}".`);
    return style;
  });
}

/** What to change to put a range on one side, or on all of them. */
export function withStyle(d: Pick<BarrierDesign, 'sides' | 'style'>, id: string, side?: number): Pick<BarrierDesign, 'style' | 'sides'> {
  if (side === undefined) return { style: id, sides: d.sides.map(plain) };
  const each = sideStyles(d);
  return { style: d.style, sides: d.sides.map((s, i) => ({ ...s, style: i === side ? id : each[i]! })) };
}
const plain = ({ lengthMm, turn, gate }: Side): Side => ({ lengthMm, turn, ...(gate ? { gate } : {}) });

/** The colour is picked for the powder coated range, where there is one. */
export const colourLead = (styles: readonly BarrierStyle[]): BarrierStyle => styles.find((s) => s.finishes === 'powder') ?? styles[0]!;
/** What a range in the design is finished in: the colour picked, or bare stainless or black boards where it doesn't come in that. */
function colourIn(d: Pick<BarrierDesign, 'colour'>, style: BarrierStyle): string {
  const names = finishesFor(style).map((f) => f.name);
  if (names.includes(d.colour) || (isOther(d.colour) && style.finishes === 'powder')) return d.colour;
  return style.finishes === 'stainless' ? 'Satin stainless' : names[0]!;
}

/** The design as it would be all in one of its ranges, to work out or draw the sides in that range. */
export function inStyle(d: BarrierDesign, style: BarrierStyle): BarrierDesign {
  if (!isMixed(d)) return d;
  return { ...d, style: style.id, sides: d.sides.map(plain), rail: style.rail === 'optional' ? d.rail : style.rail === 'always', colour: colourIn(d, style) };
}
