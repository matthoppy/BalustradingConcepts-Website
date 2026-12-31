import { describe, expect, it } from "vitest";
import { BEND_MARKUP, DEFAULT_DESIGN, PRICE, RULES, bendCostEach, bendSellEach, checkSize, designFields, geometry, normalise, postCut, postPositions, quote, shownAmounts, sizesNeeded, sizesOfLanding, sizesToCut, type HandrailDesign, type SizeKey } from "./handrail";

const design = (over: Partial<HandrailDesign> = {}): HandrailDesign => normalise({ ...DEFAULT_DESIGN, ...over });
const line = (d: HandrailDesign, name: RegExp) => quote(d, geometry(d)).lines.find((l) => name.test(l.name));

describe("handrail geometry", () => {
  it("runs the pitch line down to the bottom floor: one going and one rise per riser", () => {
    const g = geometry(design({ risers: 13, rise: 175, going: 280 }));
    expect(g.L).toBe(13 * 280);
    expect(g.R).toBe(13 * 175);
    expect(g.rail).toBe(Math.round(Math.hypot(3640, 2275)));
    expect(g.pitch).toBeCloseTo(32.0, 1);
  });

  it("takes a slope length and an angle, and still works out steps to draw", () => {
    const g = geometry(design({ measure: "slope", slopeBy: "angle", slope: 4000, angle: 30 }));
    expect(g.R).toBeCloseTo(2000, 6);
    expect(g.rail).toBe(4000);
    expect(g.steps?.drawnOnly).toBe(true);
    expect(g.steps?.n).toBe(11);
  });

  it("takes a slope length and a height", () => {
    const g = geometry(design({ measure: "slope", slopeBy: "height", slope: 5000, srise: 3000 }));
    expect(g.L).toBeCloseTo(4000, 6);
    expect(g.pitch).toBeCloseTo(36.87, 2);
  });

  it("adds a level section at each end when asked, and never on a level rail", () => {
    const straight = geometry(design());
    expect(geometry(design({ shape: "level" })).rail).toBe(straight.rail + 2 * RULES.ext);
    expect(geometry(design({ place: "flat", flat: 3000, shape: "level" })).rail).toBe(3000);
  });

  it("puts wall brackets at 1 m or closer", () => {
    const g = geometry(design());
    expect(g.supports).toBe(6);
    expect(g.rail / (g.supports - 1)).toBeLessThanOrEqual(RULES.bracketMax);
    expect(g.posts).toEqual([]);
  });
});

describe("handrail posts", () => {
  it("stand in the centre of a tread, the end posts the same distance in", () => {
    const g = geometry(design({ type: "round", risers: 13, going: 280 }));
    for (const x of g.posts) expect((x / 280) % 1).toBeCloseTo(0.5, 6);
    expect(g.posts[0]).toBe(1.5 * 280);
    expect(g.L - g.posts[g.posts.length - 1]).toBe(1.5 * 280);
  });

  it("are never more than 1.5 m apart", () => {
    for (const risers of [4, 7, 13, 18, 26]) {
      const posts = geometry(design({ type: "vre", risers })).posts;
      expect(posts.length).toBeGreaterThanOrEqual(2);
      posts.slice(1).forEach((x, i) => expect(x - posts[i]).toBeLessThanOrEqual(RULES.postMax + 1e-6));
    }
  });

  it("are spread evenly on a level rail", () => {
    const posts = postPositions(3000, null);
    expect(posts).toHaveLength(3);
    expect(posts[0]).toBe(60);
    expect(posts[2]).toBe(2940);
  });

  it("are cut for the rail that sits on them", () => {
    const round = design({ type: "round" });
    const vre = design({ type: "vre" });
    // Half a rise (87.5) below the pitch line, less the stem and saddle or the flat-top rail.
    expect(postCut(round, geometry(round))).toBe(Math.round(950 + 87.5 - 45 - RULES.stem));
    expect(postCut(vre, geometry(vre))).toBe(Math.round(950 + 87.5 - 33));
  });
});

describe("handrail price", () => {
  it("sells the wall bracket at its set price", () => {
    const brackets = line(design(), /^Wall bracket with fixings/);
    expect(brackets?.qty).toBe(6);
    expect(brackets?.amount).toBe(6 * PRICE.bracket);
    expect(PRICE.bracket).toBe(19);
  });

  it("adds up the default stair", () => {
    const d = design();
    const q = quote(d, geometry(d));
    expect(q.ex).toBeCloseTo(4.292 * 29 + 6 * 19 + 2 * 14 + (16 / 60) * 65, 2);
    expect(q.total).toBeCloseTo(q.ex * 1.15, 6);
    expect(Math.round(q.total)).toBe(326);
  });

  it("prices stainless tube from the supplier's list at the 1.6 markup", () => {
    expect(PRICE.tube["38"]).toBe(Math.round(19.2 * 1.6));
    expect(PRICE.tube["51"]).toBe(Math.round(25.5 * 1.6));
    const d = design({ tube: "38", risers: 13, rise: 175, going: 280 });
    const q = quote(d, geometry(d));
    expect(q.ex).toBeCloseTo(4.292 * 31 + 6 * 19 + 2 * 7.9 + (16 / 60) * 65, 2);
    expect(Math.round(q.total)).toBe(322);
  });

  it("prices the stainless parts under Handrail Fittings, and leaves the aluminium ones alone", () => {
    const over = { place: "flat", flat: 7000 } as const; // over one length, so it needs a joiner
    expect(line(design({ ...over, tube: "38" }), /^End cap/)?.amount).toBeCloseTo(2 * 7.9, 6);
    expect(line(design({ ...over, tube: "51" }), /^End cap/)?.amount).toBeCloseTo(2 * 8.8, 6);
    expect(line(design({ ...over, tube: "51" }), /^Rail joiner/)?.amount).toBe(12.5);
    expect(line(design({ ...over, tube: "44" }), /^End cap/)?.amount).toBe(2 * 14);
    expect(line(design({ ...over, tube: "44" }), /^Rail joiner/)?.amount).toBe(7);
    // Their list, excl. GST, read 28 Dec 2026.
    expect(PRICE.elbow).toBeLessThan(23.95);
    expect(PRICE.angleJoint).toBeLessThan(38.85);
    expect(PRICE.endStainless["38"]).toBeLessThan(8.8);
    expect(PRICE.endStainless["51"]).toBeLessThan(9.8);
    expect(PRICE.joinerStainless).toBeLessThan(13.95);
  });

  it("turns corners in stainless tube with elbows and angle joints, and bends the aluminium", () => {
    for (const tube of ["38", "51"] as const) {
      const d = design({ tube, shape: "level", start: "return", end: "return" });
      expect(line(d, /Angle joint/)).toMatchObject({ qty: 2, amount: 2 * PRICE.angleJoint });
      expect(line(d, /90° elbow/)).toMatchObject({ qty: 2, amount: 2 * PRICE.elbow });
      expect(line(d, /bend/i)).toBeUndefined();
    }
    const aluminium = design({ tube: "44", shape: "level", start: "return", end: "return" });
    expect(line(aluminium, /elbow|Angle joint/)).toBeUndefined();
    expect(line(aluminium, /return bend/)?.qty).toBe(2);
    expect(line(design({ type: "wallvre", shape: "level" }), /Angle joint|Bend in the rail/)).toBeUndefined();
  });

  it("adds the elbow and its fitting time to a stainless rail, and nothing else", () => {
    const ex = (over: Partial<HandrailDesign>) => quote(design({ tube: "38", ...over }), geometry(design({ tube: "38", ...over }))).ex;
    expect(ex({ start: "return" }) - ex({})).toBeCloseTo(PRICE.elbow + (RULES.jointMin / 60) * PRICE.prepPerHour, 6);
    expect(ex({ start: "return", end: "return" }) - ex({})).toBeCloseTo(2 * 21.5 + (20 / 60) * 65, 6);
  });

  it("charges for bends only where the tube bends", () => {
    expect(line(design({ shape: "level" }), /Bend in the rail/)?.qty).toBe(2);
    expect(line(design({ start: "return" }), /return bend/)?.qty).toBe(1);
    expect(line(design({ type: "wallvre", shape: "level" }), /Bend in the rail/)).toBeUndefined();
  });

  it("prices bends in our tube from the bender's rate sheet, cheaper each as the job has more", () => {
    expect([1, 2, 4, 25, 27, 30, 60].map(bendCostEach)).toEqual([150, 95, 64.5, 33.5, 33.5, 32.25, 30]);
    expect(bendSellEach(2)).toBe(Math.round(95 * BEND_MARKUP));
    expect(line(design({ shape: "level" }), /Bend in the rail/)?.amount).toBe(2 * bendSellEach(2));
    expect(line(design({ start: "return" }), /return bend/)?.amount).toBe(bendSellEach(1));
    const both = design({ shape: "level", start: "return", end: "return" });
    expect(line(both, /Bend in the rail/)?.amount).toBe(2 * bendSellEach(4));
    expect(line(both, /return bend/)?.amount).toBe(2 * bendSellEach(4));
  });

  it("adds one trip to the bender and back when our tube has bends", () => {
    const trip = /taken to the bender/;
    expect(line(design({ shape: "level" }), trip)?.amount).toBeCloseTo((RULES.bendRunMin / 60) * PRICE.prepPerHour, 6);
    expect(line(design({ shape: "level", start: "return", end: "return" }), trip)?.amount).toBeCloseTo(97.5, 6);
    expect(line(design({ tube: "38", shape: "level", start: "return" }), trip)).toBeUndefined();
    expect(line(design(), trip)).toBeUndefined();
    expect(line(design({ type: "round", shape: "level" }), trip)).toBeUndefined();
  });

  it("uses Unex stock bends for the round rail on posts", () => {
    const d = design({ type: "round", shape: "level", start: "return" });
    expect(line(d, /Bend in the rail/)?.amount).toBe(2 * PRICE.bend);
    expect(line(d, /return bend/)?.amount).toBe(PRICE.bend);
  });

  it("prices posts, baseplates and post tops for a round rail on posts", () => {
    const d = design({ type: "round" });
    const g = geometry(d);
    expect(line(d, /^Post, 50 × 50 mm/)?.qty).toBe(g.posts.length);
    expect(line(d, /^Baseplate/)?.qty).toBe(g.posts.length);
    expect(line(d, /^Sloping post-top connector/)?.qty).toBe(g.posts.length);
    expect(line(design({ type: "vre" }), /post-top connector/i)).toBeUndefined();
  });

  it("adds installation only when asked", () => {
    expect(line(design(), /^Installation/)).toBeUndefined();
    expect(line(design({ install: true }), /^Installation/)?.amount).toBeGreaterThan(0);
  });

  it("joins a rail that is longer than one length", () => {
    const d = design({ place: "flat", flat: 7000 });
    const q = quote(d, geometry(d));
    expect(q.lines.find((l) => l.name === "Rail joiner")?.qty).toBe(1);
    expect(q.notes.join(" ")).toMatch(/2 pieces/);
  });

  it("warns about measurements that do not look like a stair", () => {
    const steep = design({ rise: 240, going: 200 });
    expect(quote(steep, geometry(steep)).notes).toHaveLength(2);
    const usual = design();
    expect(quote(usual, geometry(usual)).notes).toEqual([]);
  });
});

// Seven steps to a landing and six more, 175 high and 280 deep. One step is 330.19 mm along the slope.
describe("stairs with a landing", () => {
  const stair = (over: Partial<HandrailDesign> = {}) => design({ place: "landing", risers: 7, risers2: 6, tube: "38", ...over });
  /** The same with one rail that carries on round the landing. */
  const round = (over: Partial<HandrailDesign> = {}) => stair({ carry: true, ...over });
  const sum = (list: number[]) => list.reduce((t, n) => t + n, 0);

  it("has no rail on the landing at a home, and one that carries on anywhere else, until the customer says", () => {
    for (const type of ["wall", "round"] as const) {
      const rails = (over: Partial<HandrailDesign>) => geometry(stair({ type, ...over })).rails.length;
      expect(rails({})).toBe(2);
      expect(rails({ home: true })).toBe(2);
      expect(rails({ home: false })).toBe(1);
      expect(rails({ home: true, carry: true })).toBe(1);
      expect(rails({ home: false, carry: false })).toBe(2);
      // The flat-top rail does not bend.
      expect(rails({ type: "vre", home: false })).toBe(2);
      expect(rails({ type: "wallvre", home: true, carry: true })).toBe(2);
    }
  });

  it("adds up a stainless rail for each flight by hand", () => {
    const d = stair({ home: true });
    // Rail, brackets, four caps, then two cuts at 4 minutes and seven brackets drilled at 2.
    const ex = 4.292 * 31 + 7 * 19 + 4 * 7.9 + ((2 * 4 + 7 * 2) / 60) * 65;
    expect(ex).toBeCloseTo(133.05 + 133 + 31.6 + 23.83, 1);
    expect(quote(d, geometry(d)).ex).toBeCloseTo(ex, 6);
    expect(Math.round(quote(d, geometry(d)).total)).toBe(370);
  });

  it("makes a rail for each flight when it is the flat-top, which stops at the landing", () => {
    const g = geometry(stair({ type: "wallvre" }));
    expect(g.rails).toEqual([Math.round(7 * 330.1893), Math.round(6 * 330.1893)]);
    expect(g.rails).toEqual([2311, 1981]);
    expect(g.R).toBe(13 * 175);
    expect(g.brackets).toEqual([4, 3]);
    // The same steps in one straight flight need the same length of rail.
    expect(g.rail).toBeCloseTo(geometry(design({ risers: 13 })).rail, -1);
  });

  it("carries one rail round the landing, which is measured to where the upper pitch line comes down on it", () => {
    const g = geometry(round({ turn: "corner", landing1: 900, landing2: 820 }));
    // So the two slopes and the two sides add up to the rail.
    expect(g.level).toBe(900 + 820);
    expect(g.rails).toEqual([Math.round(13 * 330.1893 + 1720)]);
    expect(g.rail).toBe(6012);
    // That is one step depth before the first step up, on the landing itself.
    expect(g.floor).toEqual([900, 820 + 280]);
    // Along the wall on the level: seven step depths, the landing to the first step up, and five more to the edge of the top floor.
    expect(g.L).toBeCloseTo(7 * 280 + 900 + 1100 + 5 * 280, 6);
    // The pitch line of the upper steps, carried on down from their front edges, is at the height of the landing there.
    const [lower, upper] = g.flights;
    const firstEdge = [lower.L + 2000, 7 * 175 + 175];
    expect(firstEdge[0] - 175 * (upper.L / upper.R)).toBeCloseTo(lower.L + g.level, 6);
    // Six along the length at 1 m or closer, one more to close it, and one more for the corner.
    expect(g.supports).toBe(7 + 1 + 1);
  });

  it("uses a usual side for each one that is not measured", () => {
    // Usual landings are 1 m deep and wide, and usual steps 280 deep.
    expect(geometry(round({ turn: "past" })).floor).toEqual([1000]);
    expect(geometry(round({ turn: "corner" })).floor).toEqual([1000, 1000]);
    expect(geometry(round({ turn: "back" })).floor).toEqual([1000, 2000, 1000]);
    expect(geometry(round({ turn: "back" })).level).toBe(4000 - 280);
    expect(geometry(round({ turn: "back", landing2: 2400 })).sides).toEqual([1000, 2400, 720]);
    // A size left from another kind of landing is not used.
    expect(geometry(round({ turn: "corner", landing1: 900, landing2: 1100, landing3: 5000 })).sides).toEqual([900, 1100]);
  });

  it("charges nothing for a landing that has no rail on it, however big", () => {
    const total = (over: Partial<HandrailDesign>) => quote(stair(over), geometry(stair(over))).total;
    for (const type of ["wall", "round", "wallvre", "vre"] as const) expect(total({ type, landing1: 3000, landing2: 4000 })).toBe(total({ type }));
  });

  it("adds up two flat-top rails by hand", () => {
    const d = stair({ type: "wallvre" });
    // Rail, brackets, caps, then two cuts at 4 minutes and seven brackets drilled at 2.
    const ex = 4.292 * 68 + 7 * 56 + 4 * 9 + ((2 * 4 + 7 * 2) / 60) * 65;
    expect(ex).toBeCloseTo(291.86 + 392 + 36 + 23.83, 1);
    expect(quote(d, geometry(d)).ex).toBeCloseTo(ex, 6);
    expect(Math.round(quote(d, geometry(d)).total)).toBe(855);
  });

  it("adds up one stainless rail round a corner by hand", () => {
    const d = round({ turn: "corner", landing1: 1000, landing2: 720 });
    // Four pieces: a slope, a level piece each side of the corner, and a slope. Two angle joints and an elbow.
    const ex = 6.012 * 31 + 9 * 19 + 2 * 7.9 + 2 * 25 + 21.5 + ((4 * 4 + 9 * 2 + 3 * 10) / 60) * 65;
    const q = quote(d, geometry(d));
    expect(q.ex).toBeCloseTo(ex, 6);
    expect(Math.round(q.total)).toBe(591);
    expect(q.notes.join(" ")).toMatch(/4 pieces that join at the landing/);
    expect(line(d, /Rail joiner/)).toBeUndefined();
  });

  it("adds up a coated rail that turns back by hand: four bends, one trip, one joiner", () => {
    const d = round({ tube: "44", turn: "back", landing1: 950, landing2: 1900, landing3: 680, rise: 180, going: 270 });
    const g = geometry(d);
    expect(g.rail).toBe(Math.round(13 * Math.hypot(180, 270) + 950 + 1900 + 680));
    // 13 steps at 324.4996 mm is 4218.5, and 3530 level.
    const ex = 7.748 * 29 + 11 * 19 + 2 * 14 + 4 * Math.round(64.5 * 1.6) + 1.5 * 65 + 7 + ((2 * 4 + 11 * 2) / 60) * 65;
    expect(quote(d, g).ex).toBeCloseTo(ex, 6);
    expect(Math.round(quote(d, g).total)).toBe(1162);
  });

  it("adds up a rail on posts round a corner by hand", () => {
    const d = round({ type: "round", turn: "corner", landing1: 1000, landing2: 720 });
    const g = geometry(d);
    // On the first tread and the last but one of each flight, then in the middle of each side of the landing.
    expect(g.posts).toEqual([1.5 * 280, 5.5 * 280, 1960 + 500, 1960 + 1000 + 360, 3680 + 1.5 * 280, 3680 + 4.5 * 280]);
    expect(g.landingPosts).toBe(2);
    expect([postCut(d, g), postCut(d, g, true)]).toEqual([933, 845]);
    // Four lengths of rail, two bends onto and off the landing and one at the corner, with a joiner at each end of a bend.
    const posts = (4 * 933 + 2 * 845) * 0.101 + 6 * 44 + 4 * 53 + 2 * 56;
    const ex = 6.012 * 36 + posts + 2 * 14 + 3 * 91 + 6 * 7 + ((4 * 4 + 6 * 4 + 6 * 2) / 60) * 65;
    expect(ex).toBeCloseTo(1751.39, 1);
    expect(quote(d, g).ex).toBeCloseTo(ex, 6);
    expect(quote(d, g).pieces).toBe(4);
    expect(Math.round(quote(d, g).total)).toBe(2014);
  });

  it("keeps posts close enough all the way round, and none under a bend", () => {
    for (const turn of ["past", "corner", "back"] as const) {
      for (const [landing1, landing2, landing3] of [[], [250, 250, 250], [500, 500, 500], [900, 2000, 620], [1000, 1400, 320], [1550, 3100, 1550], [500, 6000, 3000]]) {
        const g = geometry(round({ type: "round", turn, landing1, landing2, landing3 }));
        const [lower, upper] = g.flights;
        g.posts.slice(1).forEach((x, i) => expect(x - g.posts[i]).toBeLessThanOrEqual(RULES.postMax + 1e-6));
        expect([...g.posts].sort((a, b) => a - b)).toEqual(g.posts);
        const sides = [landing1 ?? 1000, landing2 ?? (turn === "back" ? 2000 : 1000)];
        const corners = { past: [], corner: [sides[0]], back: [sides[0], sides[0] + sides[1]] }[turn].map((x) => lower.L + x);
        expect(upper.x - lower.L).toBeCloseTo(sum(g.sides), 6);
        for (const corner of [lower.L, ...corners, upper.x]) for (const x of g.posts) expect(Math.abs(x - corner)).toBeGreaterThan(110);
      }
    }
  });

  it("costs more the more it turns", () => {
    const all = [...(["38", "44", "51"] as const).map((tube) => ({ type: "wall", tube }) as const), { type: "round" } as const];
    for (const rail of all) {
      const totals = (["past", "corner", "back"] as const).map((turn) => quote(round({ ...rail, turn }), geometry(round({ ...rail, turn }))).total);
      expect([...totals].sort((a, b) => a - b)).toEqual(totals);
    }
  });

  it("caps one rail that carries on at its two ends, and each separate rail at both of its own", () => {
    for (const type of ["wall", "round"] as const) {
      const d = round({ type, shape: "level", start: "return" });
      expect(geometry(d).rails).toHaveLength(1);
      expect(line(d, /for a level end/)?.qty).toBe(2);
      // A turned-down end is capped as well.
      expect(line(d, /^End cap/)?.qty).toBe(2);
    }
    for (const type of ["wall", "round", "wallvre", "vre"] as const) {
      const d = stair({ type });
      expect(geometry(d).rails).toHaveLength(2);
      expect(line(d, /^End cap/)?.qty).toBe(4);
    }
    const d = stair({ type: "vre" });
    const g = geometry(d);
    const [lower, upper] = g.flights;
    expect(g.landingPosts).toBe(0);
    for (const x of g.posts) expect(((x < lower.L ? x : x - upper.x) / 280) % 1).toBeCloseTo(0.5, 6);
    expect(line(d, /^Post, 50/)?.qty).toBe(g.posts.length);
  });

  it("takes two slope lengths, and shares a height between them", () => {
    const byAngle = geometry(stair({ type: "wallvre", measure: "slope", slope: 2311, slope2: 1981, angle: 32 }));
    expect(byAngle.rails).toEqual([2311, 1981]);
    expect(byAngle.R).toBeCloseTo(4292 * Math.sin((32 * Math.PI) / 180), 6);
    const byHeight = geometry(stair({ measure: "slope", slopeBy: "height", slope: 3000, slope2: 2000, srise: 2500 }));
    expect(byHeight.R).toBeCloseTo(2500, 6);
    expect(byHeight.pitch).toBeCloseTo(30, 6);
    const [lower, upper] = byHeight.flights;
    expect(lower.R / lower.L).toBeCloseTo(upper.R / upper.L, 9);
  });

  it("tells the office about the landing, each rail, and what was not measured", () => {
    const fields = (d: HandrailDesign, assumed: SizeKey[] = []) => designFields(d, geometry(d), quote(d, geometry(d)), assumed);
    const two = fields(stair({ type: "wallvre" }));
    expect(two.handrailMeasured).toBe("7 steps to a landing, then 6 to the top, 175 mm rise, 280 mm going");
    expect(two.handrailLanding).toBe("The stairs turn one corner, to the right on the way up. Two rails, and none on the landing: each stops there and has these ends");
    expect(two.handrailLength).toBe("Lower 2.31 m, upper 1.98 m (4.29 m in all)");
    expect(two.handrailSupports).toBe("7 wall brackets (lower 4, upper 3)");
    expect(two.handrailSite).toBeUndefined();
    expect(fields(stair({ hand: "left", landing1: 1100, landing2: 970 })).handrailLanding).toMatch(/to the left on the way up\. Two rails.*these ends\. The landing is 1100 mm to the corner, then 970 mm to where the pitch line of the upper steps meets the landing$/);
    const one = fields(stair({ home: false, landing1: 1100, install: true }), ["rise", "going", "landing2"]);
    expect(one.handrailLanding).toBe("The stairs turn one corner, to the right on the way up. One rail carries on round, in 4 pieces: 1100 mm to the corner, then 720 mm to where the pitch line of the upper steps meets the landing");
    expect(one.handrailSite).toMatch(/^NOT a home/);
    expect(fields(stair({ home: true })).handrailSite).toBe("At a home");
    expect(fields(round({ turn: "back" })).handrailLanding).toMatch(/: 1000 mm to the first corner, 2000 mm to the second, then 720 mm to where the pitch line of the upper steps meets the landing$/);
    expect(fields(round({ type: "round" })).handrailSupports).toBe("6 posts, cut 933 mm, but 2 on the landing cut 845 mm");
    expect(one.handrailChecks).toMatch(/Step size NOT measured: a usual 175 mm rise and 280 mm going/);
    expect(one.handrailChecks).toMatch(/Landing NOT fully measured: 1100 mm to the corner, then 720 mm.*Measure on site/);
    expect(fields(round(), ["landing1", "landing2"]).handrailChecks).toMatch(/Landing NOT measured: 1000 mm to the corner/);
    expect(fields(stair(), ["rise", "going"]).handrailChecks).toMatch(/Get it from the customer before cutting/);
    expect(fields(design()).handrailLanding).toBeUndefined();
  });
});

describe("handrail choices", () => {
  it("keeps the 44.5 mm rail on posts and no returns on the flat-top rail", () => {
    expect(design({ type: "round", tube: "51" }).tube).toBe("44");
    const vre = design({ type: "wallvre", start: "return", end: "return" });
    expect([vre.start, vre.end]).toEqual(["cap", "cap"]);
  });

  it("describes the design for the office", () => {
    const d = design({ tube: "51" });
    const g = geometry(d);
    const f = designFields(d, g, quote(d, g));
    expect(f.handrailType).toBe("Wall rail, round");
    expect(f.handrailMeasured).toBe("13 steps, 175 mm rise, 280 mm going");
    expect(f.handrailColour).toBe("Satin stainless");
    expect(f.handrailSupports).toBe("6 wall brackets");
    expect(f.handrailFitting).toBe("Supply only");
    expect(f.handrailParts).toMatch(/6 × Wall bracket with fixings: \$131/);
    expect(f.handrailPrice).toMatch(/incl\. GST/);
  });
});

describe("typed measurements", () => {
  it("takes a sensible number and says nothing about an empty box", () => {
    expect(checkSize("rise", "175")).toEqual({ value: 175 });
    expect(checkSize("slope", "4,200")).toEqual({ value: 4200 });
    expect(checkSize("rise", " ")).toEqual({});
  });
  it("recognises centimetres and metres", () => {
    expect(checkSize("rise", "17.5")).toMatchObject({ fix: 175 });
    expect(checkSize("going", "28")).toMatchObject({ fix: 280 });
    expect(checkSize("slope", "4.2")).toMatchObject({ fix: 4200 });
    expect(checkSize("flat", "3")).toMatchObject({ fix: 3000 });
  });
  it("never hands back a number it has a problem with", () => {
    for (const [key, typed] of [["rise", "900"], ["risers", "13.5"], ["risers", "1"], ["angle", "80"], ["going", "abc"], ["slope", "-4000"]] as const) {
      const check = checkSize(key, typed);
      expect(check.value).toBeUndefined();
      expect(check.problem).toBeTruthy();
    }
  });
  it("asks only for what the chosen way of measuring needs", () => {
    expect(sizesNeeded(design())).toEqual(["risers"]);
    expect(sizesNeeded(design({ place: "landing" }))).toEqual(["risers", "risers2"]);
    expect(sizesNeeded(design({ place: "landing", measure: "slope" }))).toEqual(["slope", "slope2", "angle"]);
    expect(sizesNeeded(design({ measure: "slope" }))).toEqual(["slope", "angle"]);
    expect(sizesNeeded(design({ measure: "slope", slopeBy: "height" }))).toEqual(["slope", "srise"]);
    expect(sizesNeeded(design({ place: "flat", measure: "slope" }))).toEqual(["flat"]);
  });
  it("wants the step, and any landing the rail goes round, before a rail is cut", () => {
    expect(sizesToCut(design())).toEqual(["rise", "going"]);
    expect(sizesToCut(design({ measure: "slope" }))).toEqual([]);
    expect(sizesToCut(design({ place: "landing", type: "vre" }))).toEqual(["rise", "going"]);
    expect(sizesToCut(design({ place: "landing", turn: "corner" }))).toEqual(["rise", "going"]);
    expect(sizesToCut(design({ place: "landing", turn: "past", carry: true }))).toEqual(["rise", "going", "landing1"]);
    expect(sizesToCut(design({ place: "landing", turn: "corner", home: false }))).toEqual(["rise", "going", "landing1", "landing2"]);
    expect(sizesToCut(design({ place: "landing", measure: "slope", turn: "back", carry: true }))).toEqual(["landing1", "landing2", "landing3"]);
    // Without a rail on it, the landing is only measured to draw it.
    expect(sizesOfLanding({ place: "landing", turn: "corner" })).toEqual(["landing1", "landing2"]);
    expect(sizesOfLanding({ place: "stair", turn: "corner" })).toEqual([]);
    expect(sizesToCut(design({ place: "flat" }))).toEqual([]);
  });
});

describe("the parts list a customer sees", () => {
  const every = (["wall", "wallvre", "round", "vre"] as const).flatMap((type) =>
    (["44", "38", "51"] as const).flatMap((tube) =>
      (["straight", "level"] as const).flatMap((shape) =>
        [true, false].flatMap((install) => [
          design({ type, tube, shape, install, start: "return", end: "wall" }),
          ...(["past", "corner", "back"] as const).flatMap((turn) => [true, false].map((home) => design({ type, tube, shape, install, place: "landing", turn, home }))),
        ]),
      ),
    ),
  );
  it("adds up to the price beside it, GST included", () => {
    for (const d of every) {
      const q = quote(d, geometry(d));
      const shown = shownAmounts(q);
      expect(shown.reduce((t, n) => t + n, 0)).toBe(Math.round(q.total));
      shown.forEach((n, i) => expect(Math.abs(n - q.lines[i].amount * 1.15)).toBeLessThan(1));
    }
  });
  it("charges less for level and turned-down ends in stainless than in coated aluminium", () => {
    const total = (change: Partial<HandrailDesign>) => {
      const d = design(change);
      return quote(d, geometry(d)).total;
    };
    for (const tube of ["38", "51"] as const) {
      for (const bent of [{ shape: "level" }, { start: "return" }, { shape: "level", start: "return", end: "return" }] as const) {
        expect(total({ tube, ...bent }) - total({ tube })).toBeLessThan(total({ tube: "44", ...bent }) - total({ tube: "44" }));
        expect(total({ tube, ...bent })).toBeLessThan(total({ tube: "44", ...bent }));
      }
    }
  });
  it("asks for a call about a barrier when posts climb a metre or more, and not on a wall", () => {
    const barrier = (d: HandrailDesign) => quote(d, geometry(d)).notes.some((n) => /barrier/.test(n));
    expect(barrier(design({ type: "round" }))).toBe(true);
    expect(barrier(design({ type: "round", risers: 5 }))).toBe(false);
    expect(barrier(design({ type: "wall" }))).toBe(false);
  });
});
