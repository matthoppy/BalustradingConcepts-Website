import { layout, newBarrierDesign, tidy } from '@/barriers';
import type { BufferGeometry } from 'three';
import { describe, expect, it } from 'vitest';
import { buildSide } from './parts';

/** From and to along the side, over every solid given. */
const reach = (solids: BufferGeometry[]): [number, number] => {
  const boxes = solids.map((g) => {
    g.computeBoundingBox();
    return g.boundingBox!;
  });
  return [Math.min(...boxes.map((b) => b.min.x)), Math.max(...boxes.map((b) => b.max.x))];
};

describe('framed glass', () => {
  const glass = (style: string) => {
    const d = tidy({ ...newBarrierDesign('balustrade'), style, sides: [{ lengthMm: 1200, turn: 90 }] });
    const l = layout(d);
    const [bay] = l.sides[0]!.bays;
    // Solids are in metres.
    const [from, to] = reach(buildSide(l, l.sides[0]!, d).glass.slice(0, 1)).map((m) => m * 1000) as [number, number];
    return { centres: bay!.x1 - bay!.x0, from: from - bay!.x0, wide: to - from };
  };
  it('stops 20 off the posts on Avon, which holds it top and bottom only', () => {
    const { centres, from, wide } = glass('avon');
    // Half the 50 post, the 20 gap and half the 2 clearance. Both ends: centres less 50, less 42.
    expect(from).toBeCloseTo(25 + 20 + 1, 3);
    expect(wide).toBeCloseTo(centres - 50 - 42, 3);
  });
  it.each(['siena', 'spectra'])('runs into the posts on %s', (style) => {
    const { centres, from, wide } = glass(style);
    expect(from).toBeCloseTo(25, 3);
    expect(wide).toBeCloseTo(centres - 50, 3);
  });
});
