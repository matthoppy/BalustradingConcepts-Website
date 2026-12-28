import { layout, newBarrierDesign, STYLES, tidy } from '@/barriers';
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

describe('a pool fence in a balustrade range', () => {
  const styles = STYLES.filter((s) => s.supplier === 'unex' && s.uses.pool).map((s) => s.id);
  it.each(styles)('%s keeps to F9/AS1, gate and all', (style) => {
    for (const at of ['start', 'middle', 'end'] as const) {
      const d = tidy({ ...newBarrierDesign('pool'), style, sides: [{ lengthMm: 4000, turn: 90, gate: { at, wideMm: 900 } }] });
      const l = layout(d);
      const parts = buildSide(l, l.sides[0]!, d);
      const boxes = [...parts.metal, ...parts.glass].map((g) => {
        g.computeBoundingBox();
        const { min, max } = g.boundingBox!;
        return { x0: min.x * 1000, x1: max.x * 1000, y0: min.y * 1000, y1: max.y * 1000 };
      });
      expect(Math.max(...boxes.map((b) => b.y1))).toBeGreaterThanOrEqual(1200 - 0.01);
      // 2.1.3: rails at the bottom and rails at the top, with 900 or more between them.
      const rails = boxes.filter((b) => b.x1 - b.x0 > 300 && b.y1 - b.y0 < 60 && b.y1 > 40);
      const low = rails.filter((b) => b.y1 < 600);
      const high = rails.filter((b) => b.y1 >= 600);
      expect(Math.min(...high.map((b) => b.y0)) - Math.max(0, ...low.map((b) => b.y1))).toBeGreaterThanOrEqual(900);
      // Nothing a 100 ball goes through: not between the uprights, and not under or over them.
      for (const y of [150, 600, 1000]) {
        let reached = 50;
        for (const b of boxes.filter((b) => b.y0 <= y && b.y1 >= y).sort((p, q) => p.x0 - q.x0)) {
          expect(b.x0 - reached, `${style} at ${y}`).toBeLessThan(100);
          reached = Math.max(reached, b.x1);
        }
        expect(reached).toBeGreaterThan(3925);
      }
      for (let x = 100; x < 3900; x += 10) {
        const above = boxes.filter((b) => b.x0 <= x && b.x1 >= x && b.y1 > 40 && b.y0 < 1150).sort((p, q) => p.y0 - q.y0);
        // Beside the gate there is only the rail over the gap, which the check above covers.
        if (!above.length) continue;
        expect(above[0]!.y0, `${style} under it at ${x}`).toBeLessThan(100);
      }
    }
  });
});
