/**
 * What holds each range down: the base plate or face plate, and the screws, studs or bolts through it.
 * The 3D view draws it from here and the close-up says it in words.
 *
 * It is the usual detail for the range, not the one for a job: how many and how long come from the
 * producer statement and what is under the deck. Sizes are from Unex's fixing pages (NZBAL FS.1T, 1S,
 * 3T and 3S) and Extreme catalogue, Boundaryline's PS1 and Urban Group's drawings. Mini post plates
 * have no drawing yet, so theirs are by eye.
 */
import type { BarrierDesign } from './design';
import { mountOf } from './styles';
import type { BarrierStyle } from './types';

export interface Fasteners {
  /** A hex head screw, a bolt's nut, or a stud with a dome nut. */
  head: 'hex' | 'dome';
  /** Thread, mm. */
  size: 8 | 10 | 12;
  /** Where they go. In a base plate, along the run and out from the middle of the post. On a face, along the run and down from the top of the deck. */
  at: readonly (readonly [number, number])[];
}

export interface HeldBy {
  /** Under a post that stands on something, or upright behind one on the face of a deck. */
  plate?: { alongMm: number; acrossMm: number; thickMm: number; welded?: boolean };
  /** How far down the face the plate starts. */
  plateDownMm?: number;
  fasteners: readonly Fasteners[];
  /** How far a face fixed post runs down past the top of the deck. */
  postDownMm?: number;
  /** A round concrete footing with the post set in it. */
  footingMm?: number;
  /** In plain words, for the customer. */
  words: string;
}

/** Four holes, so far apart each way. */
const four = (along: number, across: number) => [-1, 1].flatMap((x) => [-1, 1].map((z) => [(x * along) / 2, (z * across) / 2] as const));
/** One above another through the middle of the post. */
const down = (...mm: number[]) => mm.map((y) => [0, y] as const);

/** Decking over the joist that a face fixed post is screwed to, and a common joist. */
const DECKING_MM = 20;
const JOIST_MM = 190;
/** The lowest a post reaches on the face of a deck. */
const POST_DOWN_MM = DECKING_MM + JOIST_MM;

const plateWords = (along: number, across: number, held: string) => `${along} x ${across} mm base plate under each post, held by ${held}.`;

export function heldBy(style: BarrierStyle, d: Pick<BarrierDesign, 'project' | 'place' | 'fixing' | 'surface'>): HeldBy {
  const mount = mountOf(d);
  const side = mount === 'side';
  const solid = d.surface === 'concrete' || d.surface === 'tiles';

  switch (style.build) {
    case 'channel':
      return { fasteners: [], words: 'The glass sits in a channel fixed to the edge. The fixings are inside it, behind the cover.' };
    case 'points':
      return { fasteners: [], words: 'Two rows of 50 mm round standoffs clamp the glass and hold it off the edge.' };
    case 'fins':
      if (side) return { fasteners: [], words: 'The fins run down over a channel on the edge of the deck. The fixings are inside it.' };
      return solid
        ? { plate: { alongMm: 0, acrossMm: 75, thickMm: 12 }, fasteners: [{ head: 'dome', size: 10, at: [[0, 0]] }], words: 'A 75 mm rail on packers, held down between the fins by stainless rods with dome nuts.' }
        : { plate: { alongMm: 0, acrossMm: 90, thickMm: 12 }, fasteners: [{ head: 'hex', size: 8, at: [[0, -27], [0, 27]] }], words: 'A 90 mm rail on packers, held down between the fins by pairs of stainless coach screws.' };
    case 'miniposts':
      return side
        ? { fasteners: [{ head: 'dome', size: 10, at: down(60, 130) }], words: 'Each mini post is held to the edge by two stainless fixings.' }
        : { plate: { alongMm: 100, acrossMm: 100, thickMm: 12 }, fasteners: [{ head: 'dome', size: 10, at: four(74, 74) }], words: 'Each mini post stands on a base plate held by four stainless fixings.' };
    case 'fence': {
      if (mount === 'ground') return { footingMm: 250, fasteners: [], words: 'Each post is set in concrete in the ground.' };
      const steel = style.supplier === 'urban' && (style.finishes === 'composite' || style.id === 'ug-fresno');
      if (style.supplier === 'urban')
        return { plate: { alongMm: 125, acrossMm: 150, thickMm: 10, welded: true }, fasteners: [{ head: 'hex', size: steel ? 12 : 10, at: four(85, 110) }], words: plateWords(125, 150, `four M${steel ? 12 : 10} fixings`) };
      return { plate: { alongMm: 120, acrossMm: 120, thickMm: style.postMm > 50 ? 10 : 6, welded: true }, fasteners: [{ head: 'hex', size: 12, at: four(80, 80) }], words: plateWords(120, 120, 'four M12 fixings') };
    }
  }

  // Unex Extreme: the deeper the post, the bigger the plate.
  if (style.postDeepMm) {
    const heavy = style.postDeepMm > 70;
    if (!side) {
      const [along, across, thick] = heavy ? [120, 150, 16] : [105, 130, 14];
      const size = heavy ? 12 : 10;
      return {
        plate: { alongMm: along, acrossMm: across, thickMm: thick },
        fasteners: [{ head: solid ? 'dome' : 'hex', size, at: four(along - 30, heavy ? 114 : 100) }],
        words: plateWords(along, across, solid ? `four M${size} stainless studs set in the concrete` : `four M${size} stainless fixings`),
      };
    }
    const depth = heavy ? 290 : 240;
    if (solid) return { postDownMm: depth + DECKING_MM, fasteners: [{ head: 'dome', size: 10, at: down(50, 100, heavy ? 250 : 200) }], words: 'Three M10 stainless rods set in the concrete, through the face of each post.' };
    const rows = [30, 70, depth - 30];
    return {
      plate: { alongMm: 115, acrossMm: depth, thickMm: 12 },
      plateDownMm: DECKING_MM,
      postDownMm: depth + DECKING_MM,
      fasteners: [
        { head: 'hex', size: 8, at: rows.flatMap((y) => [-45.5, 45.5].map((x) => [x, DECKING_MM + y] as const)) },
        { head: 'dome', size: 10, at: down(DECKING_MM + 50, DECKING_MM + depth / 2, DECKING_MM + depth - 50) },
      ],
      words: `115 x ${depth} mm plate behind each post, held by six stainless coach screws, with the post bolted through it.`,
    };
  }

  if (side)
    return solid
      ? { postDownMm: POST_DOWN_MM, fasteners: [{ head: 'dome', size: 10, at: down(50, POST_DOWN_MM - 50) }], words: 'Two M10 stainless rods set in the concrete, through the face of each post.' }
      : {
          postDownMm: POST_DOWN_MM,
          fasteners: [{ head: 'hex', size: 8, at: down(DECKING_MM + 30, DECKING_MM + 70, POST_DOWN_MM - 70, POST_DOWN_MM - 30) }],
          words: 'Four stainless coach screws through the face of each post, into the edge of the deck.',
        };
  return solid
    ? { plate: { alongMm: 115, acrossMm: 105, thickMm: 12 }, fasteners: [{ head: 'dome', size: 10, at: four(90, 80) }], words: plateWords(115, 105, 'four M10 stainless studs set in the concrete') }
    : { plate: { alongMm: 90, acrossMm: 90, thickMm: 12 }, fasteners: [{ head: 'hex', size: 8, at: four(65, 65) }], words: plateWords(90, 90, 'four stainless coach screws') };
}

/** A base plate is set in this far from the edge of a timber deck. Our figure. */
const TIMBER_EDGE_MM = 15;
/** Outer fixings this far in from the edge of a concrete deck (Unex FS.3T, distance e). */
const CONCRETE_EDGE_MM = 40;
/** How far in from the edge the middle of a post has to be, for its whole plate to sit on the deck. */
export function plateInsetMm(style: BarrierStyle, d: Pick<BarrierDesign, 'project' | 'place' | 'fixing' | 'surface'>): number {
  const { plate, fasteners } = heldBy(style, d);
  if (!plate) return 0;
  const reach = Math.max(0, ...fasteners.flatMap((f) => f.at.map(([, z]) => z)));
  // Only a balustrade stands at an edge.
  if (d.project !== 'balustrade') return plate.acrossMm / 2;
  return d.surface === 'concrete' || d.surface === 'tiles' ? Math.max(plate.acrossMm / 2, reach + CONCRETE_EDGE_MM) : plate.acrossMm / 2 + TIMBER_EDGE_MM;
}
