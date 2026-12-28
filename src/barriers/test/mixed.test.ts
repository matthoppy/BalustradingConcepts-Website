/** Pool fences with a different range on each side. */
import { describe, expect, it } from 'vitest';
import {
  canMix,
  computeBarrier,
  createBarrierDocument,
  describeSide,
  fromQuery,
  gateLimits,
  gatePieces,
  inStyle,
  isMixed,
  layout,
  lineOffset,
  mostMm,
  newBarrierDesign,
  postCount,
  setOutLines,
  SHAPES,
  sideStyles,
  STYLES,
  styleById,
  stylesFor,
  summaryRows,
  tidy,
  toQuery,
  upgradeBarrierDocument,
  withStyle,
  type BarrierDesign,
  type Side,
  type SideLayout,
} from '..';

const pool = (ids: string[], sides: Side[] = SHAPES.three.sides('pool'), more: Partial<BarrierDesign> = {}): BarrierDesign =>
  tidy({ ...newBarrierDesign('pool'), style: ids[0]!, sides: sides.map((s, i) => ({ ...s, style: ids[i]! })), ...more });
const row = (d: BarrierDesign, label: string) => Object.fromEntries(summaryRows(d))[label];
const ranges = stylesFor({ project: 'pool', place: 'deck' });
/** Every pair of ranges that can meet at a corner. */
const pairs = ranges.flatMap((a) => ranges.filter((b) => b !== a).map((b) => [a.id, b.id] as const));

describe('which designs can be mixed', () => {
  it('is only pool fences with a corner', () => {
    expect(canMix(newBarrierDesign('pool'))).toBe(true);
    expect(canMix({ ...newBarrierDesign('pool'), sides: SHAPES.straight.sides('pool') })).toBe(false);
    for (const project of ['balustrade', 'boundary'] as const) {
      const d = newBarrierDesign(project);
      const sides = SHAPES.corner.sides(project);
      const other = stylesFor(d).find((s) => s.id !== d.style)!.id;
      const mixed = tidy({ ...d, sides: sides.map((s, i) => ({ ...s, ...(i ? { style: other } : {}) })) });
      expect(isMixed(mixed)).toBe(false);
      expect(mixed.style).toBe(d.style);
    }
  });
  it('has 1200 in common whatever is mixed, as every pool range comes in it', () => {
    for (const s of ranges) expect(s.uses.pool!.heights, s.id).toContain(1200);
  });
  it('goes back to one range when every side has the same', () => {
    const d = pool(['siena', 'ascot', 'siena']);
    expect(isMixed(tidy({ ...d, ...withStyle(d, 'siena', 1) }))).toBe(false);
    expect(tidy({ ...d, ...withStyle(d, 'ascot') })).toEqual(tidy({ ...newBarrierDesign('pool'), style: 'ascot' }));
  });
  it('puts a range on the side that was picked and leaves the others', () => {
    let d = newBarrierDesign('pool');
    d = tidy({ ...d, ...withStyle(d, 'pool-glass', 1) });
    expect(sideStyles(d)).toEqual(['siena', 'pool-glass', 'siena']);
    // The first side's range is the design's own, so changing it can't drag the others along.
    d = tidy({ ...d, ...withStyle(d, 'delta', 0) });
    expect(d.style).toBe('delta');
    expect(sideStyles(d)).toEqual(['delta', 'pool-glass', 'siena']);
  });
  it('swaps a range the company doesn’t offer on any side', () => {
    const d = tidy({ ...newBarrierDesign('pool'), sides: SHAPES.corner.sides('pool').map((s, i) => ({ ...s, style: ['siena', 'nope'][i] })) }, {});
    expect(sideStyles(d)).toEqual(['siena', 'siena']);
  });
});

describe('setting out a mixed fence', () => {
  const face = (s: SideLayout) => s.style.postMm / 2;
  it.each(pairs)('adds up along both sides and shares one corner post: %s to %s', (a, b) => {
    const d = pool([a, b], [
      { lengthMm: 4700, turn: 90 },
      { lengthMm: 6300, turn: 90 },
    ]);
    const l = layout(d);
    const [one, two] = l.sides as [SideLayout, SideLayout];
    const z = Math.min(lineOffset(one.style, d), lineOffset(two.style, d));
    expect([one.z, two.z]).toEqual([z, z]);
    // On the inside of an outside corner both sides are shorter by how far in they stand.
    const corner1 = 4700 + z;
    const corner2 = -z;
    const glass = (s: SideLayout) => s.style.build === 'miniposts';
    // Exactly one post stands on the corner, unless both sides are glass.
    const there = [...one.posts.filter((p) => p.kind !== 'mini' && !p.shared && Math.abs(p.x - corner1) < 40), ...two.posts.filter((p) => p.kind !== 'mini' && !p.shared && Math.abs(p.x - corner2) < 40)];
    expect(there).toHaveLength(1);
    expect(postCount(l, false)).toBe([one, two].reduce((t, s) => t + (glass(s) ? 0 : s.posts.length), 0) - (glass(one) || glass(two) ? 0 : 1));
    for (const s of [one, two]) {
      const other = s === one ? two : one;
      // Nothing is further apart than the range allows at its own spacing.
      expect(s.mostMm).toBe(mostMm(s.style, inStyle(d, s.style)));
      for (const bay of s.bays) expect(bay.x1 - bay.x0).toBeLessThanOrEqual(s.mostMm + 0.01);
      const [from, to] = s === one ? [0, corner1] : [corner2, 6300];
      if (glass(s)) {
        // 40 clear of their post, 40 between panes, and flush with the free end.
        const pieces = s.bays.reduce((t, x) => t + x.x1 - x.x0, 0) + 40 * (s.bays.length - 1);
        expect(pieces + 40 + face(other)).toBeCloseTo(to - from, 3);
      } else {
        const end = (s.style.build === 'fence' ? 0 : 25) + face(s);
        // The bays run to where a post of its own would stand against the face of the other's, when the corner post is theirs.
        const wide = s.posts.some((p) => p.shared) ? face(other) - face(s) : 0;
        expect(s.bays.reduce((t, x) => t + x.x1 - x.x0, 0) + end + wide).toBeCloseTo(to - from, 3);
      }
    }
  });
  it('stops a top rail square where the next side has none, and mitres it where it has', () => {
    const at = (a: string, b: string) => layout(pool([a, b], SHAPES.corner.sides('pool'))).sides;
    const [siena, glass] = at('siena', 'pool-glass');
    expect([siena!.square1, glass!.square0]).toEqual([true, undefined]);
    const corner = 5000 + siena!.z;
    expect(siena!.rails.at(-1)!.x1).toBe(corner + 25 + 25);
    // Against a fence's own post the rail stops at its face.
    const [delta, ascot] = at('delta', 'ascot');
    expect(ascot!.square0).toBe(true);
    expect(ascot!.rails[0]!.x0).toBe(-ascot!.z + delta!.style.postMm / 2);
    // And the other way round: a fence keeps its own post, and the rail stops at it.
    const [siena2, delta2] = at('siena', 'delta');
    expect(delta2!.posts[0]!.shared).toBeUndefined();
    expect(siena2!.posts.at(-1)!.shared).toBe(true);
    expect(siena2!.rails.at(-1)!.x1).toBeCloseTo(5000 + siena2!.z - delta2!.style.postMm / 2, 6);
    expect(describeSide(siena2!)).toContain('plus the corner post');
    const [, plain] = at('siena', 'ascot');
    expect(plain!.square0).toBeFalsy();
    expect(plain!.rails[0]!.x0).toBeCloseTo(-plain!.z, 6);
  });
  it('goes all the way round with a different range on every side', () => {
    const d = pool(['siena', 'pool-glass', 'delta', 'ug-premier'], SHAPES.round.sides('pool'));
    const l = layout(d);
    expect(l.closed).toBe(true);
    expect(l.styles.map((s) => s.id)).toEqual(['siena', 'pool-glass', 'delta', 'ug-premier']);
    // Corners: Siena to glass is Siena's, glass to Delta is Delta's, Delta to Premier is Delta's, Premier back to Siena is Premier's.
    const shared = l.sides.map((s) => s.posts.some((p) => p.shared));
    expect(shared).toEqual([true, false, false, true]);
  });
  it('says when both corner posts are the other sides’', () => {
    const l = layout(pool(['delta', 'siena', 'delta'], SHAPES.three.sides('pool').map(({ lengthMm, turn }) => ({ lengthMm, turn }))));
    const mid = l.sides[1]!;
    expect(mid.posts.map((p) => !!p.shared)).toEqual([true, ...Array(mid.posts.length - 2).fill(false), true]);
    expect(describeSide(mid)).toMatch(/^\d+ posts plus the corner posts, \d+ panels at [\d and]+ centres$/);
  });
  it('keeps each gate inside what its own side can carry', () => {
    const sides: Side[] = [
      { lengthMm: 5000, turn: 90, gate: { at: 'middle', wideMm: 1300 } },
      { lengthMm: 5000, turn: 90, gate: { at: 'middle', wideMm: 1300 } },
    ];
    const d = pool(['siena', 'delta'], sides);
    expect(d.sides.map((s) => s.gate!.wideMm)).toEqual([gateLimits(styleById('siena')!)[1], 1300]);
    for (const s of layout(d).sides) {
      const p = gatePieces(s)!;
      expect(p.left.mm + p.gateMm + p.right.mm).toBe(5000);
    }
  });
});

describe('sending a mixed fence', () => {
  const d = pool(['siena', 'ascot', 'pool-glass']);
  it('comes back the same from the document and the link', () => {
    const doc = createBarrierDocument(d);
    expect(doc.format).toBe(2);
    expect(upgradeBarrierDocument(JSON.parse(JSON.stringify(doc))).design).toEqual(d);
    expect(toQuery(d)).toContain('styles=siena~ascot~pool-glass');
    expect(fromQuery(toQuery(d))).toEqual(d);
  });
  it('leaves one in a single range exactly as it was', () => {
    const one = newBarrierDesign('pool');
    expect(createBarrierDocument(one).format).toBe(1);
    expect(JSON.stringify(one)).not.toContain('"style":"siena"},');
    expect(toQuery(one)).not.toContain('styles=');
  });
  it('turns down a range that can’t go on that side', () => {
    const bad = (sides: unknown[], project: 'pool' | 'boundary' = 'pool') => () => upgradeBarrierDocument({ kind: 'barrier', format: 2, design: { ...newBarrierDesign(project), sides } });
    expect(bad([{ lengthMm: 3000, turn: 90 }, { lengthMm: 3000, turn: 90, style: 'arena' }])).toThrow(/sides\[1\]\.style/);
    expect(bad([{ lengthMm: 3000, turn: 90 }, { lengthMm: 3000, turn: 90, style: 4 }])).toThrow(/sides\[1\]\.style/);
    expect(bad([{ lengthMm: 3000, turn: 90 }, { lengthMm: 3000, turn: 90, style: newBarrierDesign('boundary').style }], 'boundary')).toThrow(/sides\[1\]\.style/);
  });
  it('says which style is on which side, to the customer and the office', () => {
    expect(row(d, 'Styles')).toBe('Siena on side A, Ascot on side B, Frameless pool glass on side C');
    expect(row(d, 'Style')).toBeUndefined();
    const lines = setOutLines(d).join('\n');
    expect(lines).toContain('5000 mm of Siena');
    expect(lines).toContain('8000 mm of Ascot');
    const spec = computeBarrier(d);
    expect(spec.name).toBe('Mixed pool fence, Siena, Ascot and Frameless pool glass');
    expect(spec.warnings.find((w) => w.id === 'mixed')!.message).toContain('A and B, and B and C');
  });
  it('gives the glass side by side, and says where the thickness is still to come', () => {
    expect(row(d, 'Glass')).toBe('Clear. 8 mm toughened safety glass on side A. We’ll confirm the thickness on side C');
    expect(row(pool(['siena', 'ascot', 'siena']), 'Glass')).toBe('Clear, 8 mm toughened safety glass');
  });
  it('prices each range on its own sides, and the metres and gate make up the whole length', () => {
    const spec = computeBarrier(d);
    const runs = spec.lines.filter((x) => x.unit === 'm');
    expect(runs.map((x) => x.quantity)).toEqual([5, 7.2, 5]);
    expect(runs.reduce((t, x) => t + x.quantity, 0) * 1000 + 800).toBe(18_000);
    const gates = spec.lines.filter((x) => x.description.includes('gate,'));
    expect(gates.map((x) => x.description)).toEqual([expect.stringMatching(/^Ascot gate, 800 mm opening/)]);
  });
  it('prices the bays, and never counts the corner post twice', () => {
    const spec = computeBarrier(pool(['polo', 'delta'], [{ lengthMm: 6000, turn: 90 }, { lengthMm: 6000, turn: 90 }]));
    const sold = spec.lines.filter((x) => x.unit === 'each').reduce((t, x) => t + x.quantity, 0);
    const l = layout(pool(['polo', 'delta'], [{ lengthMm: 6000, turn: 90 }, { lengthMm: 6000, turn: 90 }]));
    // Each bay is sold with a post, so bays and the posts left over come to every post there is.
    expect(sold).toBe(postCount(l));
  });
  it('gives stainless and boards their own finish, and the rest the colour picked', () => {
    const boards = STYLES.find((s) => s.uses.pool && s.finishes === 'composite');
    if (!boards) return;
    const mixed = pool([boards.id, 'siena'], SHAPES.corner.sides('pool'), { colour: 'White' });
    expect(mixed.colour).toBe('White');
    expect(inStyle(mixed, boards).colour).not.toBe('White');
    expect(row(mixed, 'Colour')).toContain(boards.name);
  });
  it('never has a price in it', () => {
    for (const [a, b] of pairs) expect(JSON.stringify(computeBarrier(pool([a, b], SHAPES.corner.sides('pool')))), `${a} ${b}`).not.toMatch(/\$|NaN|undefined/);
  });
});
