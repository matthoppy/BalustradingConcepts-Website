/**
 * The design document for a balustrade or fence.
 *
 * It follows the same two rules as the engine's shower document: it carries
 * the number of the format it was written in and is brought up to date each
 * time it is read, and nothing from outside is used before it is checked.
 *
 * It says what it is (`kind: 'barrier'`), so a design is never read as the
 * wrong sort of job.
 */

import { canMix, isGlass, isMixed, isOther, MAX_SIDE_MM, MAX_SIDES, MIN_SIDE_MM, otherName, STEP_LIMITS, tidy, TURNS, withOther, type BarrierDesign, type GateSpot, type Side, type SideGate, type Stair } from './design';
import { styleById, useOf, type Place, type SurfaceId } from './styles';
import { PROJECTS, type Fixing } from './types';

/** The newest format. 2 is a fence with a different range on some sides (`sides[].style`). */
export const BARRIER_FORMAT = 2;

export interface BarrierDocument {
  format: 1 | 2;
  kind: 'barrier';
  design: BarrierDesign;
}

export class BarrierDocumentError extends Error {
  constructor(
    readonly code: 'invalid' | 'too-new',
    message: string
  ) {
    super(message);
    this.name = 'BarrierDocumentError';
  }
}

/** A design all in one range is still written as format 1, so only a mixed one is turned away by something that can't read it. */
export const createBarrierDocument = (design: BarrierDesign): BarrierDocument => ({ format: isMixed(design) ? 2 : 1, kind: 'barrier', design });

type Loose = Record<string, unknown>;
const isObject = (v: unknown): v is Loose => typeof v === 'object' && v !== null && !Array.isArray(v);

/** Whether this is meant to be a balustrade or fence, before it is known to be a good one. */
export const isBarrierDocument = (raw: unknown): raw is BarrierDocument => isObject(raw) && raw.kind === 'barrier';

function fail(path: string, expected: string): never {
  throw new BarrierDocumentError('invalid', `${path} must be ${expected}.`);
}
function mm(v: unknown, path: string, [lo, hi]: readonly [number, number]): number {
  if (typeof v !== 'number' || !Number.isFinite(v) || v < lo || v > hi) fail(path, `a number from ${lo} to ${hi}`);
  return Math.round(v);
}
function oneOf<T extends string | number>(v: unknown, path: string, options: readonly T[]): T {
  if (!options.includes(v as T)) fail(path, `one of ${options.join(', ')}`);
  return v as T;
}
function flag(v: unknown, path: string): boolean {
  if (typeof v !== 'boolean') fail(path, 'true or false');
  return v;
}

/**
 * Read a document from storage or from outside, and return it in today's
 * format. Throws a BarrierDocumentError when it can't be used.
 *
 * Choices a range does not have are moved to ones it does, the same way the
 * designer does it. What a company offers its customers is not checked here:
 * staff may use everything, so whoever takes a customer's design checks that.
 */
export function upgradeBarrierDocument(raw: unknown): BarrierDocument {
  if (!isBarrierDocument(raw)) throw new BarrierDocumentError('invalid', 'This is not a balustrade or fence design.');
  const format: unknown = raw.format;
  if (typeof format !== 'number' || !Number.isInteger(format) || format < 1) throw new BarrierDocumentError('invalid', 'A design document must say which format it is in.');
  if (format > BARRIER_FORMAT) throw new BarrierDocumentError('too-new', `This design is in format ${format}, and this version reads up to format ${BARRIER_FORMAT}.`);
  return createBarrierDocument(readDesign(raw.design));
}

const PLACES: readonly Place[] = ['deck', 'path'];
const FIXINGS: readonly Fixing[] = ['top', 'side'];
const SURFACES: readonly SurfaceId[] = ['timber', 'concrete', 'tiles', 'lawn', 'unsure'];
const SPOTS: readonly GateSpot[] = ['start', 'middle', 'end'];

function readGate(v: unknown, path: string): SideGate {
  if (!isObject(v)) fail(path, 'a gate');
  return {
    at: typeof v.at === 'number' ? mm(v.at, `${path}.at`, [0, MAX_SIDE_MM]) : oneOf(v.at, `${path}.at`, SPOTS),
    wideMm: mm(v.wideMm, `${path}.wideMm`, [500, 2000]),
  };
}

function readSide(v: unknown, path: string): Side {
  if (!isObject(v)) fail(path, 'a side');
  return {
    lengthMm: mm(v.lengthMm, `${path}.lengthMm`, [MIN_SIDE_MM, MAX_SIDE_MM]),
    turn: oneOf(v.turn, `${path}.turn`, TURNS.map((t) => t.value)),
    ...(v.gate === undefined ? {} : { gate: readGate(v.gate, `${path}.gate`) }),
    ...(v.style === undefined ? {} : { style: typeof v.style === 'string' ? v.style : fail(`${path}.style`, 'the name of a range') }),
  };
}

function readStair(v: unknown, path: string): Stair {
  if (!isObject(v)) fail(path, 'a flight of stairs');
  return {
    steps: mm(v.steps, `${path}.steps`, STEP_LIMITS.steps),
    riseMm: mm(v.riseMm, `${path}.riseMm`, STEP_LIMITS.riseMm),
    goingMm: mm(v.goingMm, `${path}.goingMm`, STEP_LIMITS.goingMm),
    widthMm: mm(v.widthMm, `${path}.widthMm`, STEP_LIMITS.widthMm),
    dir: oneOf(v.dir, `${path}.dir`, ['out', 'along'] as const),
    both: flag(v.both, `${path}.both`),
  };
}

function readColour(v: unknown): string {
  if (typeof v !== 'string' || v.length > 60) fail('design.colour', 'a short colour name');
  return isOther(v) ? withOther(otherName(v)) : v;
}

function readDesign(v: unknown): BarrierDesign {
  if (!isObject(v)) fail('design', 'an object');
  if (!Array.isArray(v.sides) || v.sides.length < 1 || v.sides.length > MAX_SIDES) fail('design.sides', `1 to ${MAX_SIDES} sides`);
  const project = oneOf(v.project, 'design.project', PROJECTS);
  const place = v.place === undefined ? 'deck' : oneOf(v.place, 'design.place', PLACES);
  const style = typeof v.style === 'string' ? styleById(v.style) : undefined;
  // A different range would be a different job, so one that is not known here is refused, not swapped.
  if (!style) fail('design.style', 'a range this version knows');
  if (!style.uses[useOf({ project, place })]) fail('design.style', `a range that can be used for this (${style.name} can’t)`);
  const sides = v.sides.map((s, i) => readSide(s, `design.sides[${i}]`));
  sides.forEach((s, i) => {
    if (s.style === undefined) return;
    const own = styleById(s.style);
    if (!own?.uses[useOf({ project, place })] || !canMix({ project, sides })) fail(`design.sides[${i}].style`, 'a range that can be used on one side of this');
  });
  if (!isGlass(v.glass)) fail('design.glass', 'a kind of glass');
  return tidy({
    project,
    place,
    sides,
    ...(v.stairStart === undefined ? {} : { stairStart: readStair(v.stairStart, 'design.stairStart') }),
    ...(v.stairEnd === undefined ? {} : { stairEnd: readStair(v.stairEnd, 'design.stairEnd') }),
    style: style.id,
    heightMm: mm(v.heightMm, 'design.heightMm', [500, 3000]),
    fixing: oneOf(v.fixing, 'design.fixing', FIXINGS),
    rail: flag(v.rail, 'design.rail'),
    glass: v.glass,
    colour: readColour(v.colour),
    surface: oneOf(v.surface, 'design.surface', SURFACES),
    ...(v.rest === undefined ? {} : { rest: oneOf(v.rest, 'design.rest', ['wall', 'fence'] as const) }),
  });
}

/** Which version of the ranges and set-out a design was worked out with. Raise it when a figure or the set-out changes. */
export const BARRIERS_VERSION = 'barriers-0.3.0';
