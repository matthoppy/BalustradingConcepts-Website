import { describe, expect, it } from 'vitest';
import {
  centresFor,
  computeBarrier,
  createBarrierDocument,
  DEFAULT_STAIR,
  DEPTH_MM,
  describeSide,
  evenBars,
  finCentres,
  fromQuery,
  fixingsFor,
  gatePieces,
  hasExampleSizes,
  layout,
  MAX_BAR_GAP_MM,
  newBarrierDesign,
  PANE_GAP_MM,
  parseLength,
  postCount,
  punchedBars,
  setOutLines,
  SHAPES,
  shapeOf,
  stairEdge,
  styleById,
  STYLES,
  summaryRows,
  surfacesFor,
  tidy,
  toQuery,
  totalMm,
  upgradeBarrierDocument,
  USES,
  withOther,
  type BarrierDesign,
  type Side,
  type SideGate,
  type SideLayout,
  type Stair,
  type Turn,
  type Use,
} from '..';

const settingOf = (use: Use) => ({ project: use === 'pool' || use === 'boundary' ? use : 'balustrade', place: use === 'path' ? 'path' : 'deck' }) as const;
const make = (style: string, sides: Side[], more: Partial<BarrierDesign> = {}, use: Use = (Object.keys(styleById(style)!.uses) as Use[])[0]): BarrierDesign => {
  const { project, place } = settingOf(use);
  return tidy({ ...newBarrierDesign(project), project, place, style, sides, ...more });
};
const gated = (lengthMm: number, at: SideGate['at'] = 'middle', wideMm = 800): Side => ({ lengthMm, turn: 90, gate: { at, wideMm } });
const line = (...mm: number[]): Side[] => mm.map((lengthMm) => ({ lengthMm, turn: 90 as Turn }));
const widest = (s: SideLayout) => Math.max(0, ...s.bays.map((b) => b.x1 - b.x0));

/** Every range, for every use, at every height, fixing and surface it comes in. */
const everyBuild = STYLES.flatMap((s) =>
  USES.flatMap((use) => {
    const spec = s.uses[use];
    if (!spec) return [];
    return spec.heights.flatMap((heightMm) => fixingsFor(spec).flatMap((fixing) => surfacesFor(settingOf(use)).map((surface) => ({ id: s.id, use, heightMm, fixing, surface: surface.id }))));
  })
);

describe('parseLength', () => {
  it.each([
    ['4.5', 4500], ['4.5m', 4500], ['4,5', 4500], ['4500', 4500], ['4,500 mm', 4500], ['450cm', 4500], [' 12 m ', 12000], ['.9', 900], ['40', 40000],
  ])('reads %s', (text, mm) => expect(parseLength(text)).toEqual({ mm }));
  it('asks when it could be centimetres', () => expect(parseLength('450').error).toContain('4.5 m'));
  it.each(['', 'abc', '4.5.6', '0.2', '41000', '-3'])('turns down %s', (text) => {
    expect(parseLength(text).mm).toBeUndefined();
    expect(parseLength(text).error).toBeTruthy();
  });
});

describe('spacing', () => {
  it('covers every range', () => expect(new Set(everyBuild.map((b) => b.id)).size).toBe(STYLES.length));
  it.each(everyBuild)('$id for $use at $heightMm, $fixing fixed to $surface, never goes past its maximum', ({ id, use, heightMm, fixing, surface }) => {
    const s = styleById(id)!;
    for (let mm = 300; mm < 14000; mm += 411) {
      const d = make(id, line(mm, 2 * mm, mm), { heightMm, fixing, surface }, use);
      expect(d).toMatchObject({ style: id, heightMm, fixing });
      const max = centresFor(s, d)![heightMm];
      const l = layout(d);
      expect(l.mostMm).toBe(max);
      for (const side of l.sides) {
        if (s.build === 'fins') {
          for (const b of side.bays) {
            const at = finCentres(l, b);
            for (let i = 1; i < at.length; i++) expect(at[i] - at[i - 1]).toBeLessThanOrEqual(max + 0.01);
          }
        } else expect(widest(side)).toBeLessThanOrEqual(max + 0.01);
      }
    }
  });

  it('takes the closer figure for posts on a base plate, and for a surface they are not sure of', () => {
    const at = (surface: BarrierDesign['surface'], use: Use = 'pool') => layout(make('ug-fresno', line(8000), { heightMm: 1800, surface }, use)).mostMm;
    expect(at('lawn')).toBe(1200);
    expect(at('concrete')).toBe(800);
    expect(at('unsure')).toBe(800);
    expect(at('lawn', 'path')).toBe(1200);
    expect(at('timber', 'deck')).toBe(700);
  });
  it('puts posts closer where two studs in concrete hold less than screws in timber', () => {
    const at = (style: string, surface: BarrierDesign['surface'], fixing: 'top' | 'side' = 'top') => layout(make(style, line(5200), { heightMm: 1100, fixing, surface })).mostMm;
    expect([at('ascot', 'timber'), at('ascot', 'unsure'), at('ascot', 'concrete'), at('ascot', 'tiles')]).toEqual([1130, 1130, 1000, 1000]);
    expect([at('ascot', 'timber', 'side'), at('ascot', 'concrete', 'side')]).toEqual([950, 950]);
    // The Extreme figures are for concrete already.
    expect([at('x3000', 'timber'), at('x3000', 'concrete')]).toEqual([1100, 1100]);
  });
  it('moves a Unex balustrade off the lawn, which it has no figure for', () => {
    expect(make('ascot', line(4000), { surface: 'lawn' }, 'path').surface).toBe('concrete');
    expect(make('delta', line(4000), { surface: 'lawn' }, 'path').surface).toBe('lawn');
  });

  it('adds up to the measured length, glass and gaps', () => {
    const [side] = layout(make('arena', line(7300))).sides;
    const glass = side.bays.reduce((t, b) => t + b.x1 - b.x0, 0);
    expect(glass + PANE_GAP_MM * (side.bays.length - 1)).toBeCloseTo(7300, 3);
  });
  it('adds up to the measured length, posts and bays', () => {
    for (const fixing of ['top', 'side'] as const) {
      const [side] = layout(make('siena', line(7300), { fixing })).sides;
      // Each end post is 50 off the house to its edge, and the rail runs 25 past it, so it stops 25 short of the wall.
      expect(50 + 25 + widths(side) + 25 + 50).toBeCloseTo(7300, 3);
      expect(side.rails).toEqual([{ x0: 25, x1: 7275 }]);
      expect(side.posts).toHaveLength(side.bays.length + 1);
    }
    for (const [id, post] of [['polo', 50], ['ug-premier', 65]] as const) {
      const [side] = layout(make(id, line(7300), {}, 'boundary')).sides;
      expect(post / 2 + widths(side) + post / 2).toBeCloseTo(7300, 3);
    }
  });
  it('keeps every gap between bars under 100, and even at both ends', () => {
    for (let clear = 60; clear < 2500; clear += 7) {
      for (const [at, bar] of [[punchedBars(clear), 16], [evenBars(clear, 50), 50]] as const) {
        const edges = [0, ...at.flatMap((x) => [x - bar / 2, x + bar / 2]), clear];
        for (let i = 0; i < edges.length; i += 2) {
          expect(edges[i + 1] - edges[i]).toBeLessThanOrEqual(99.01);
          expect(edges[i + 1] - edges[i]).toBeGreaterThan(-0.01);
        }
        if (at.length) expect(at[0]).toBeCloseTo(clear - at[at.length - 1], 6);
      }
    }
    expect(MAX_BAR_GAP_MM).toBeLessThan(100);
  });
});
const widths = (s: SideLayout) => s.bays.reduce((t, b) => t + b.x1 - b.x0, 0);

describe('corners', () => {
  it('shares one post at a top fixed corner', () => {
    const l = layout(make('ascot', line(2600, 2600)));
    expect(l.sides[1].posts[0].shared).toBe(true);
    expect(postCount(l)).toBe(l.sides[0].posts.length + l.sides[1].posts.length - 1);
  });
  it('puts two posts at a side fixed corner, each 50 in from the corner', () => {
    for (const [id, half] of [['siena', 25], ['x3000', 30]] as const) {
      const l = layout(make(id, line(2600, 2600), { fixing: 'side' }));
      const [a, b] = l.sides;
      expect(a.lengthMm - (a.posts[a.posts.length - 1].x + half)).toBeCloseTo(50, 6);
      expect(b.posts[0].x - half).toBeCloseTo(50, 6);
      expect(postCount(l)).toBe(a.posts.length + b.posts.length);
    }
  });
  it('joins up an all round fence, and says how far out it is when it doesn’t', () => {
    const shut = layout(make('delta', line(9000, 5500, 9000, 5500), {}, 'pool'));
    expect(shut.closed).toBe(true);
    expect(shut.missMm).toBeUndefined();
    expect(postCount(shut)).toBe(shut.sides.reduce((t, s) => t + s.bays.length, 0));
    const open = layout(make('delta', line(9000, 5500, 9000, 5000), {}, 'pool'));
    expect(open.closed).toBe(false);
    expect(open.missMm).toBeCloseTo(500, 3);
  });
  it('leaves deck behind a side that steps back', () => {
    const l = layout(make('siena', [{ lengthMm: 3000, turn: -90 }, { lengthMm: 2500, turn: 90 }, { lengthMm: 4000, turn: 90 }]));
    expect(Math.max(...l.area.map((p) => p.y))).toBeGreaterThanOrEqual(l.sides[0].from.y + 1000);
  });
  it('never puts the house or a wall along a side, whichever way the corners go', () => {
    const turns = [90, 45, 0, -45, -90] as const;
    const lengths = [3000, 5000, 3000, 4000];
    const shapes = turns.flatMap((a) => [[a], ...turns.flatMap((b) => [[a, b], ...turns.map((c) => [a, b, c])])]);
    let looked = 0;
    for (const shape of shapes) {
      const l = layout(make('siena', lengths.slice(0, shape.length + 1).map((lengthMm, i) => ({ lengthMm, turn: shape[i] ?? 90 }))));
      // A line that doubles back on itself is only closed off.
      if (l.sides.some((s) => Math.cos(s.angle) < -0.3)) continue;
      looked++;
      const ends = l.walls.flatMap((w) => [w.from, w.to]);
      for (const end of [l.sides[0].from, l.sides[l.sides.length - 1].to]) expect(ends.some((p) => Math.hypot(p.x - end.x, p.y - end.y) < 1)).toBe(true);
      for (const s of l.sides)
        for (const along of [0.1, 0.3, 0.5, 0.7, 0.9]) {
          const p = { x: s.from.x + (s.to.x - s.from.x) * along, y: s.from.y + (s.to.y - s.from.y) * along };
          for (const w of l.walls) {
            const len = Math.hypot(w.to.x - w.from.x, w.to.y - w.from.y);
            const t = Math.max(0, Math.min(1, ((p.x - w.from.x) * (w.to.x - w.from.x) + (p.y - w.from.y) * (w.to.y - w.from.y)) / len ** 2));
            expect(Math.hypot(p.x - w.from.x - (w.to.x - w.from.x) * t, p.y - w.from.y - (w.to.y - w.from.y) * t), `${shape}`).toBeGreaterThan(200);
          }
        }
      // Walked with the deck on the left the whole way round, so its area comes out positive.
      expect(l.area.reduce((t, p, i) => t + p.x * l.area[(i + 1) % l.area.length].y - l.area[(i + 1) % l.area.length].x * p.y, 0)).toBeGreaterThan(0);
    }
    expect(looked).toBeGreaterThan(80);
  });
  it('faces the side that leaves the house clear, not just the longest', () => {
    const side = (a: number) => layout(make('siena', [{ lengthMm: a, turn: -90 }, { lengthMm: 5000, turn: 90 }, { lengthMm: 3000, turn: 90 }])).sides[0].angle;
    expect([side(3000), side(5000)]).toEqual([0, 0]);
  });
  it('has the house and two ends behind a straight side, and nothing behind a fence that joins up', () => {
    const l = layout(make('siena', line(4000)));
    expect(l.walls).toHaveLength(3);
    expect(l.walls.reduce((t, w) => t + Math.hypot(w.to.x - w.from.x, w.to.y - w.from.y), 0)).toBeCloseTo(4000 + 2 * DEPTH_MM.balustrade[0], 3);
    expect(layout(make('delta', line(9000, 5500, 9000, 5500), {}, 'pool')).walls).toEqual([]);
  });
});

describe('gates', () => {
  const kinds = [['pool-glass', 'pool'], ['delta', 'pool'], ['ascot', 'pool'], ['siena', 'pool'], ['titan', 'boundary'], ['ug-premier', 'boundary']] as const;
  it.each(kinds)('leaves %s the opening that was asked for, clear between the posts or panes', (id, use) => {
    const { postMm, build } = styleById(id)!;
    for (const wideMm of [800, 950])
      for (const at of ['start', 'middle', 'end', 2100] as const) {
        const l = layout(make(id, [gated(5000, at, wideMm)], {}, use));
        const [s] = l.sides;
        expect(s.gate!.x1 - s.gate!.x0).toBeCloseTo(wideMm, 6);
        const p = gatePieces(l, s)!;
        expect(p.left.mm + p.gateMm + p.right.mm).toBe(5000);
        expect(p.left.panels + p.right.panels).toBe(s.bays.length);
        if (at === 2100) expect(p.left.mm).toBe(2100);
        if (at === 'middle') expect(Math.abs(p.left.mm - p.right.mm)).toBeLessThanOrEqual(1);
        if (build !== 'miniposts') {
          // Each piece is its panels and its posts, end post and gate post included. A top rail runs 25 past the end post.
          const past = build === 'fence' ? 0 : 25;
          for (const piece of [p.left, p.right]) expect(Math.abs(piece.panels * (piece.eachMm + postMm) + postMm + past - piece.mm)).toBeLessThanOrEqual(piece.panels);
          expect(s.posts.filter((x) => x.kind === 'gate').map((x) => x.x)).toEqual([s.gate!.x0 - postMm / 2, s.gate!.x1 + postMm / 2]);
        }
      }
  });
  it('moves a gate that would leave a sliver beside it', () => {
    const left = (at: number) => {
      const l = layout(make('delta', [gated(5000, at)], {}, 'pool'));
      return gatePieces(l, l.sides[0])!;
    };
    // A 50 post against the end, or that post, a 100 panel and the gate post.
    expect([left(0).left.mm, left(90).left.mm, left(180).left.mm, left(200).left.mm]).toEqual([50, 50, 200, 200]);
    expect([left(4150).right.mm, left(4020).right.mm, left(9000).right.mm]).toEqual([50, 200, 50]);
    const glass = layout(make('pool-glass', [gated(5000, 100)], {}, 'pool'));
    expect(gatePieces(glass, glass.sides[0])).toMatchObject({ left: { mm: 400 }, right: { mm: 3800 } });
  });
  it('keeps the width inside what a gate can be', () => {
    const wide = (id: string, mm: number, use: Use) => make(id, [gated(5000, 'middle', mm)], {}, use).sides[0].gate!.wideMm;
    expect([wide('delta', 1230, 'pool'), wide('delta', 1900, 'pool'), wide('pool-glass', 1230, 'pool'), wide('delta', 500, 'pool')]).toEqual([1230, 1300, 1000, 600]);
    expect([wide('ascot', 1230, 'pool'), wide('siena', 1230, 'pool')]).toEqual([1230, 1000]);
  });
  it('breaks the top rail of a balustrade range at the gate, whichever end it is', () => {
    for (const at of ['start', 'middle', 'end'] as const) {
      const [s] = layout(make('ascot', [gated(5000, at), ...line(3000)], {}, 'pool')).sides;
      expect(s.rails).toHaveLength(2);
      // 7 past the post each side of the opening, as it is along the rest of the rail.
      expect([s.rails[0].x1 - s.gate!.x0, s.gate!.x1 - s.rails[1].x0]).toEqual([expect.closeTo(7, 6), expect.closeTo(7, 6)]);
      for (const r of s.rails) expect(r.x1).toBeGreaterThan(r.x0);
    }
  });
  it('prices the gate on its own and tells the office it is drawn by eye', () => {
    const spec = computeBarrier(make('siena', [gated(5000)], { heightMm: 1200 }, 'pool'));
    expect(spec.lines.map((x) => [x.key, x.quantity])).toEqual([['barrier:unex-siena-1200-m', 4.2], ['barrier:unex-siena-1200-gate', 1]]);
    expect(spec.name).toBe('Siena pool fence');
    expect(spec.notes.join(' ')).toMatch(/drawn by eye.*close and latch itself \(NZBC F9\)/);
  });
  it('never puts one in a balustrade, and says so when a side is too short for one', () => {
    expect(make('ascot', [gated(5000)]).sides[0].gate).toBeUndefined();
    for (const id of ['pool-glass', 'delta']) {
      const tight = make(id, [gated(1000)], {}, 'pool');
      const needs = layout(tight).sides[0].gateNeedsMm!;
      expect(needs).toBe(id === 'delta' ? 800 + 100 + 250 : 1600);
      expect(computeBarrier(tight).warnings.map((w) => w.id)).toContain('gate-tight');
      expect(layout(make(id, [gated(needs)], {}, 'pool')).sides[0].gate).toBeDefined();
    }
  });
});

describe('stairs', () => {
  const stairs = { ...DEFAULT_STAIR, steps: 14, both: true };
  it('measures post centres along the slope', () => {
    for (const s of STYLES.filter((x) => x.stairs)) {
      for (const fixing of fixingsFor(s.uses.deck!)) {
        const l = layout(make(s.id, line(3000), { stairEnd: stairs, fixing }));
        const flight = l.sides[1];
        const along = Math.hypot(1, flight.slope);
        expect(widest(flight) * along).toBeLessThanOrEqual(l.mostMm + 0.01);
        expect(widest(flight.far!) * along).toBeLessThanOrEqual(l.mostMm + 0.01);
      }
    }
  });
  it('comes down by the steps, with every post on the deck or a tread', () => {
    const l = layout(make('ascot', line(3000), { stairEnd: stairs }));
    expect(l.dropMm).toBe(14 * 180);
    // The last step is off the ground, so the balustrade finishes on the bottom tread.
    expect(l.sides[1].lengthMm).toBe(13 * 280);
    expect(l.sides[1].slope * l.sides[1].lengthMm).toBeCloseTo(-13 * 180, 6);
    for (const s of [l.sides[1], l.sides[1].far!]) expect(Math.max(...s.posts.map((p) => p.x))).toBeLessThanOrEqual(l.sides[1].lengthMm - 25);
  });
  it('draws a range that is worked out by hand as a guide: priced on the slope, never counted', () => {
    const d = make('panorama', line(3000), { stairEnd: stairs });
    const [side, flight] = layout(d).sides;
    expect(flight.bays.length).toBeGreaterThan(0);
    expect(flight.far!.bays.length).toBeGreaterThan(0);
    expect(side.joined1).toBe(true);
    const posts = (s: string, more = {}) => postCount(layout(make(s, line(3000), more)));
    expect(posts('mini-post', { stairEnd: stairs })).toBe(posts('mini-post'));
    expect(setOutLines(d).join('\n')).toContain('on stairs is worked out by hand');
    const slope = (2 * 13 * Math.hypot(180, 280)) / 1000;
    expect(computeBarrier(d).lines).toMatchObject([{ key: 'barrier:unex-panorama-1000-m', quantity: 3 }, { key: 'barrier:unex-panorama-1000-stairs-m', quantity: Math.round(slope * 100) / 100 }]);
  });
});

describe('balustrades each side of the stairs', () => {
  const flight = (steps: number, more: Partial<Stair> = {}): Stair => ({ ...DEFAULT_STAIR, steps, ...more });
  it('has one each side unless the customer says there is a wall', () => {
    expect(DEFAULT_STAIR.both).toBe(true);
    const warned = (s: Stair) => computeBarrier(make('ascot', line(3000), { stairEnd: s })).warnings.some((w) => w.id === 'stairs-one-side');
    // 5 x 180 is 900, 6 is 1080.
    expect([warned(flight(5, { both: false })), warned(flight(6, { both: false })), warned(flight(6))]).toEqual([false, true, false]);
  });
  it('says which side it is on when there is only one', () => {
    const d = make('ascot', line(3000), { stairStart: flight(8, { both: false }), stairEnd: flight(8, { both: false }) });
    expect(summaryRows(d).find(([label]) => label === 'Stairs')![1]).toBe('8 steps up, 1 m wide, balustrade on the right only as you go up and 8 steps up, 1 m wide, balustrade on the left only as you go up');
    expect(setOutLines(d).filter((x) => x.startsWith('Stairs')).map((x) => /balustrade on the (\w+) only/.exec(x)![1])).toEqual(['right', 'left']);
  });
  it('never runs through the deck, the house or a wall', () => {
    const inside = (p: { x: number; y: number }, area: { x: number; y: number }[]) =>
      area.reduce((odd, a, i) => {
        const b = area[(i + 1) % area.length];
        return a.y > p.y !== b.y > p.y && p.x < a.x + ((b.x - a.x) * (p.y - a.y)) / (b.y - a.y) ? !odd : odd;
      }, false);
    for (const dir of ['out', 'along'] as const)
      for (const turns of [[], [90], [-90], [90, 90], [-90, 90], [90, -90]] as Turn[][])
        for (const end of ['stairStart', 'stairEnd'] as const) {
          const sides = [3000, 5000, 3000].slice(0, turns.length + 1).map((lengthMm, i) => ({ lengthMm, turn: turns[i] ?? (90 as Turn) }));
          const l = layout(make('ascot', sides, { [end]: flight(8, { dir }) }));
          const s = l.sides.find((x) => x.stair)!;
          const at = (along: number, over: number) => ({ x: s.from.x + Math.cos(s.angle) * along - Math.sin(s.angle) * over, y: s.from.y + Math.sin(s.angle) * along + Math.cos(s.angle) * over });
          for (const along of [100, s.lengthMm / 2, s.lengthMm - 100])
            for (const over of [100, 500, 900]) {
              const p = at(along, over);
              expect(inside(p, l.area), `${dir} ${end} ${turns}`).toBe(false);
              for (const w of l.walls) {
                const len = Math.hypot(w.to.x - w.from.x, w.to.y - w.from.y);
                const t = Math.max(0, Math.min(1, ((p.x - w.from.x) * (w.to.x - w.from.x) + (p.y - w.from.y) * (w.to.y - w.from.y)) / len ** 2));
                expect(Math.hypot(p.x - w.from.x - (w.to.x - w.from.x) * t, p.y - w.from.y - (w.to.y - w.from.y) * t), `${dir} ${end} ${turns}`).toBeGreaterThan(90);
              }
            }
        }
  });
  it('is drawn down both sides in every style, whatever holds it', () => {
    for (const s of STYLES)
      for (const [use, spec] of Object.entries(s.uses)) {
        if (use === 'pool') continue;
        for (const fixing of fixingsFor(spec)) {
          const l = layout(tidy({ ...newBarrierDesign(use === 'boundary' ? 'boundary' : 'balustrade'), style: s.id, fixing, sides: line(3000), stairEnd: flight(12) }));
          const stair = l.sides.find((x) => x.stair);
          if (!stair) continue;
          for (const side of [stair, stair.far!]) {
            expect(side.bays.length, `${s.id} ${fixing}`).toBeGreaterThan(0);
            // Fins have one long bay with the fins in it.
            if (s.build !== 'fins') expect(widest(side) * Math.hypot(1, side.slope), `${s.id} ${fixing}`).toBeLessThanOrEqual(l.mostMm + 0.01);
          }
        }
      }
  });
  it('stands on a 90 stringer each side once the steps are big, inside the edge of the treads', () => {
    const edge = (id: string, steps: number, more: Partial<BarrierDesign> = {}, stair: Partial<Stair> = {}) => {
      const s = flight(steps, stair);
      const d = make(id, line(3000), { surface: 'timber', stairEnd: s, ...more });
      const e = stairEdge(styleById(id)!, d, s);
      return e && Math.round(e.x1 - e.x0);
    };
    expect([edge('ascot', 5), edge('ascot', 6), edge('ascot', 17), edge('ascot', 5, {}, { widthMm: 1500 })]).toEqual([undefined, 90, 90, 90]);
    expect([edge('ascot', 5, { fixing: 'side' }), edge('ascot', 17, { fixing: 'side' })]).toEqual([90, 90]);
    expect([edge('mini-post', 3), edge('mini-post', 17)]).toEqual([90, 90]);
    expect([edge('ascot', 17, { surface: 'concrete' }), edge('mini-post', 17, { surface: 'concrete' })]).toEqual([undefined, 150]);
    for (const id of ['ascot', 'mini-post', 'topline']) {
      const s = flight(17);
      const d = make(id, line(3000), { surface: 'timber', stairEnd: s });
      expect(stairEdge(styleById(id)!, d, s)!.x1, id).toBeLessThanOrEqual(0);
    }
  });
});

describe('tidy', () => {
  it('keeps the stairs but moves the fixing for a range that can’t do it', () => {
    const d = tidy({ ...make('siena', line(4000), { stairEnd: DEFAULT_STAIR }), style: 'topline', fixing: 'side' });
    expect(d).toMatchObject({ stairEnd: DEFAULT_STAIR, fixing: 'top' });
  });
  it('swaps finishes a range does not come in, and keeps a colour the customer typed', () => {
    expect(tidy({ ...make('siena', line(4000)), style: 'arena', colour: 'Karaka' }).colour).toBe('Black');
    expect(tidy({ ...make('siena', line(4000), { colour: withOther('Scoria') }), style: 'arena' }).colour).toBe('Other: Scoria');
    expect(make('ug-stabifence', line(4000), { colour: withOther('Scoria') }, 'boundary').colour).toBe('Black');
    expect(make('ug-groove', line(4000), { colour: 'Mahogany' }).colour).toBe('Black');
    expect(make('ug-stabifence', line(4000), { colour: 'Mahogany' }, 'boundary').colour).toBe('Mahogany');
  });
  it('opens at the usual height, and moves to the nearest one a range has', () => {
    expect(newBarrierDesign('balustrade').heightMm).toBe(1000);
    expect(newBarrierDesign('pool').heightMm).toBe(1200);
    expect(newBarrierDesign('boundary').heightMm).toBe(1800);
    expect(make('ug-assure', line(4000), { heightMm: 1800 }, 'boundary').heightMm).toBe(1750);
  });
  it('only gives customers what the company offers', () => {
    const d = { ...newBarrierDesign('balustrade'), style: 'atlas' };
    expect(tidy(d).style).toBe('atlas');
    expect(tidy(d, {}).style).not.toBe('atlas');
    expect(tidy(d, { 'atlas/deck': true }).style).toBe('atlas');
    expect(tidy({ ...d, style: 'siena' }, { 'siena/deck': false }).style).not.toBe('siena');
  });
  it('knows the example sizes from the customer’s own', () => {
    const d = newBarrierDesign('balustrade');
    expect(hasExampleSizes(d)).toBe(true);
    expect(hasExampleSizes({ ...d, sides: [{ ...d.sides[0], lengthMm: 5010 }, d.sides[1]] })).toBe(false);
    expect(shapeOf(d)).toBe('corner');
  });
});

describe('the document', () => {
  const round = (d: BarrierDesign) => upgradeBarrierDocument(JSON.parse(JSON.stringify(createBarrierDocument(d)))).design;
  it('comes back the same', () => {
    for (const d of [
      make('avon', [{ lengthMm: 3210, turn: 45 }, { lengthMm: 4800, turn: -90 }, { lengthMm: 900, turn: 0 }], { stairEnd: { ...DEFAULT_STAIR, both: true, widthMm: 1200 }, heightMm: 1100, fixing: 'side', colour: withOther('Scoria'), glass: 'grey', surface: 'concrete' }),
      make('delta', [gated(6200, 2150, 950), gated(4000, 'end'), gated(3000, 0, 1230)], {}, 'pool'),
      make('polo', SHAPES.round.sides('pool'), { heightMm: 1500, colour: 'Karaka', surface: 'lawn' }, 'pool'),
      make('delta35', line(9000), { surface: 'lawn' }, 'path'),
      make('ug-secura', SHAPES.corner.sides('boundary'), { heightMm: 2100 }),
    ])
      for (const back of [round(d), fromQuery(toQuery(d))]) expect(back).toEqual(d);
  });
  it('writes a gate short in a link, and reads one that says only where it is', () => {
    const d = make('delta', [gated(6200, 2150, 950), gated(4000, 'end')], {}, 'pool');
    expect(toQuery(d)).toContain('sides=6200og2150w950-4000oe&');
    expect(fromQuery('for=pool&sides=5000om&style=delta')!.sides).toEqual([gated(5000)]);
  });
  it.each(['', 'step=2', 'for=wall&sides=3000o', 'for=pool&sides=99o', 'for=pool&sides=3000z', 'for=balustrade&sides=99999o', 'for=pool'])('is not in the link %s', (q) => expect(fromQuery(q)).toBeNull());
  it('swaps anything in a link the designer doesn’t offer for something it does', () => {
    const d = fromQuery('?for=balustrade&sides=3000om&style=atlas&high=5&fix=side&colour=%3Cb%3E&on=lava&stairs1=900x1x1xoutx1&rest=%E0%A4', {})!;
    expect(d).toMatchObject({ style: 'siena', heightMm: 1000, colour: 'Black', surface: 'timber', sides: [{ lengthMm: 3000, turn: 90 }] });
    expect(d.stairStart).toBeUndefined();
  });
  it.each([
    ['not one', { panels: [] }],
    ['no format', { kind: 'barrier', design: {} }],
    ['a newer format', { kind: 'barrier', format: 2, design: {} }],
    ['no sides', { ...newBarrierDesign(), sides: [] }],
    ['too many sides', { ...newBarrierDesign(), sides: line(...Array(9).fill(3000)) }],
    ['a length that is not a number', { ...newBarrierDesign(), sides: [{ lengthMm: '3000', turn: 90 }] }],
    ['a gate with no width', { ...newBarrierDesign('pool'), sides: [{ lengthMm: 3000, turn: 90, gate: { at: 'middle' } }] }],
    ['a length that is far too long', { ...newBarrierDesign(), sides: line(99999) }],
    ['a range that does not exist', { ...newBarrierDesign(), style: 'nope' }],
    ['a range that can’t do the job', { ...newBarrierDesign(), style: 'swslat' }],
    ['stairs that can’t be', { ...newBarrierDesign(), stairEnd: { ...DEFAULT_STAIR, steps: 900 } }],
    ['a height of NaN', { ...newBarrierDesign(), heightMm: NaN }],
  ])('turns down %s', (_, v) => {
    const doc = 'project' in v ? { kind: 'barrier', format: 1, design: v } : v;
    expect(() => upgradeBarrierDocument(doc)).toThrowError(expect.objectContaining({ name: 'BarrierDocumentError' }));
  });
  it('drops anything it does not know', () => {
    const d = { ...newBarrierDesign(), price: 1, sides: [{ lengthMm: 3000, turn: 90, note: 'x' }] } as unknown as BarrierDesign;
    expect(JSON.stringify(round(d))).not.toMatch(/price|note/);
  });
});

describe('what the office gets', () => {
  const d = make('siena', [{ lengthMm: 4500, turn: -90 }, { lengthMm: 2100, turn: 90 }], { stairEnd: DEFAULT_STAIR });
  it('lists every side in order with its corner', () => {
    const lines = setOutLines(d);
    expect(lines[0]).toMatch(/^Side A: 4500 mm, .*, then an inside corner$/);
    expect(lines[1]).toMatch(/^Side B: 2100 mm, /);
    expect(lines[2]).toMatch(/^Stairs straight out from the deck: 6 steps up of 180 including the last onto the deck, so 5 treads of 280, 1.66 m along the slope, 1000 wide, balustrade on both sides: /);
    expect(lines[3]).toBe(`${postCount(layout(d))} posts in all`);
    expect(describeSide(layout(d), layout(d).sides[0])).toContain('posts');
    expect(totalMm(d)).toBe(6600);
  });
  it('counts Boundaryline by the bay, each with its post, and the posts left over', () => {
    const gate = make('polo', [gated(10000), { lengthMm: 6000, turn: 90 }], { heightMm: 1800 }, 'boundary');
    const spec = computeBarrier(gate);
    const l = layout(gate);
    const bays = l.sides.reduce((t, s) => t + s.bays.length, 0);
    expect(spec.lines).toEqual([
      { key: 'barrier:bl-polo-1800-bay', description: 'DuraPanel Polo fence, 1800 mm high, Black: panel, post and brackets', quantity: bays, unit: 'each', code: 'DPP1822' },
      { key: 'barrier:bl-polo-1800-post', description: 'DuraPanel Polo fence, 1800 mm high, Black: end post and cap', quantity: postCount(l) - bays, unit: 'each' },
      { key: 'barrier:bl-gate', description: 'DuraPanel Polo gate, 800 mm opening, 1800 mm high, Black', quantity: 1, unit: 'each' },
    ]);
    // 10 m less an 800 gate and its posts is two runs of 4550 between post centres, and 6 m is one of 5975.
    expect([bays, postCount(l)]).toEqual([2 + 2 + 3, 3 + 3 + 3]);
  });
  it('prices Urban Group by the metre at full spacing, and asks when the posts are closer', () => {
    const full = computeBarrier(make('ug-premier', [gated(10000, 'end')], { heightMm: 1200 }, 'boundary'));
    expect(full.lines.map((x) => [x.key, x.quantity])).toEqual([['barrier:ug-premier-1200-m', 9.2], ['barrier:ug-premier-1200-job', 1], ['barrier:ug-premier-1200-gate', 1]]);
    expect(full.warnings).toEqual([]);
    // Its stock gate is 1055 between post centres, so 990 clear.
    expect(full.notes.join(' ')).toContain('stock gate is for an opening of 990. This one is 800');
    expect(computeBarrier(make('ug-premier', [gated(10000, 'end', 990)], { heightMm: 1200 }, 'boundary')).notes.join(' ')).not.toContain('stock gate');
    const close = computeBarrier(make('ug-stabifence', line(8000), { heightMm: 1800, surface: 'concrete' }, 'pool'));
    expect(close.lines.map((x) => x.key)).toEqual(['barrier:ug-sfclassic-1800-bay', 'barrier:ug-sfclassic-1800-post']);
    expect(close.warnings.map((w) => w.id)).toEqual(['ask-price']);
    expect(close.notes.join(' ')).toContain('up to the High wind zone');
  });
  it('sets a 950 panel up so the balustrade finishes at 1000', () => {
    const low = make('delta', line(5000), { heightMm: 950 }, 'deck');
    expect(computeBarrier(low).heightMm).toBe(1000);
    expect(Object.fromEntries(summaryRows(low)).Height).toBe('1000 mm (a 950 panel set 50 up)');
    expect(computeBarrier({ ...low, project: 'boundary' }).heightMm).toBe(950);
  });
  it('says what to sort out before it is priced', () => {
    const ids = (x: BarrierDesign) => computeBarrier(x).warnings.map((w) => w.id);
    expect(ids(make('panorama', line(1000), { rail: false }))).toEqual(['pane-narrow']);
    expect(ids(make('delta', line(9000, 5500, 9000, 5500), {}, 'pool'))).toEqual(['no-gate']);
    expect(ids(make('delta', line(9000, 5500, 9000, 5000), { surface: 'unsure' }, 'pool'))).toEqual(['no-join', 'surface']);
    expect(setOutLines(make('panorama', line(1000), { rail: false })).join()).not.toContain('Unex wants');
  });
  it('works out for every range without a price anywhere in it', () => {
    for (const { id, use, heightMm, fixing } of everyBuild) {
      const spec = computeBarrier(make(id, line(6000, 4000), { heightMm, fixing }, use));
      expect(spec.panels.length).toBeGreaterThan(0);
      expect(spec.lines.length).toBeGreaterThan(0);
      for (const x of spec.lines) expect(x.key).toMatch(/^[a-z0-9][a-z0-9:._-]{0,99}$/);
      expect(JSON.stringify(spec)).not.toMatch(/\$|pence|costPrice/i);
    }
  });
});
