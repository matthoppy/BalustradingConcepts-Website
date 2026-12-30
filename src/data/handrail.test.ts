import { describe, expect, it } from "vitest";
import { BEND_MARKUP, DEFAULT_DESIGN, PRICE, RULES, USUAL_LANDING, bendCostEach, bendSellEach, checkSize, designFields, geometry, normalise, postCut, postPositions, quote, shownAmounts, sizesNeeded, sizesToCut, type HandrailDesign, type SizeKey } from "./handrail";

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
  const sum = (list: number[]) => list.reduce((t, n) => t + n, 0);

  it("makes a rail for each flight when it stops at the landing", () => {
    const g = geometry(stair());
    expect(g.rails).toEqual([Math.round(7 * 330.1893), Math.round(6 * 330.1893)]);
    expect(g.rails).toEqual([2311, 1981]);
    expect(g.R).toBe(13 * 175);
    expect(g.brackets).toEqual([4, 3]);
    // The same steps in one straight flight need the same length of rail.
    expect(g.rail).toBeCloseTo(geometry(design({ risers: 13 })).rail, -1);
  });

  it("carries one rail round the landing: both slopes and the level part between their pitch lines", () => {
    const g = geometry(stair({ carry: true, turn: "corner", landing: 2000 }));
    // The upper pitch line meets the landing one step depth before the first step up.
    expect(g.level).toBe(2000 - 280);
    expect(g.rails).toEqual([Math.round(13 * 330.1893 + 1720)]);
    expect(g.rail).toBe(6012);
    // Along the wall: seven step depths, the landing, and five more to the edge of the top floor.
    expect(g.L).toBeCloseTo(7 * 280 + 2000 + 5 * 280, 6);
    // Six along the length at 1 m or closer, one more to close it, and one more for the corner.
    expect(g.supports).toBe(7 + 1 + 1);
  });

  it("uses a usual landing until it is measured, and ignores one the rail does not go round", () => {
    expect(geometry(stair({ carry: true, turn: "past" })).level).toBe(USUAL_LANDING.past - 280);
    expect(geometry(stair({ carry: true, turn: "back" })).level).toBe(4000 - 280);
    expect(quote(stair({ landing: 5000 }), geometry(stair({ landing: 5000 }))).total).toBe(quote(stair(), geometry(stair())).total);
  });

  it("adds up two stainless rails by hand", () => {
    const d = stair();
    // Tube, brackets, caps, then two cuts at 4 minutes and seven brackets drilled at 2.
    const ex = 4.292 * 31 + 7 * 19 + 4 * 7.9 + ((2 * 4 + 7 * 2) / 60) * 65;
    expect(ex).toBeCloseTo(133.05 + 133 + 31.6 + 23.83, 1);
    expect(quote(d, geometry(d)).ex).toBeCloseTo(ex, 6);
    expect(Math.round(quote(d, geometry(d)).total)).toBe(370);
  });

  it("adds up one stainless rail round a corner by hand", () => {
    const d = stair({ carry: true, turn: "corner", landing: 2000 });
    // Four pieces: a slope, a level piece each side of the corner, and a slope. Two angle joints and an elbow.
    const ex = 6.012 * 31 + 9 * 19 + 2 * 7.9 + 2 * 25 + 21.5 + ((4 * 4 + 9 * 2 + 3 * 10) / 60) * 65;
    const q = quote(d, geometry(d));
    expect(q.ex).toBeCloseTo(ex, 6);
    expect(Math.round(q.total)).toBe(591);
    expect(q.notes.join(" ")).toMatch(/4 pieces that join at the landing/);
    expect(line(d, /Rail joiner/)).toBeUndefined();
  });

  it("adds up a coated rail that turns back by hand: four bends, one trip, one joiner", () => {
    const d = stair({ tube: "44", carry: true, turn: "back", landing: 3800, rise: 180, going: 270 });
    const g = geometry(d);
    expect(g.rail).toBe(Math.round(13 * Math.hypot(180, 270) + 3800 - 270));
    // 13 steps at 324.4996 mm is 4218.5, and 3530 level.
    const ex = 7.748 * 29 + 11 * 19 + 2 * 14 + 4 * Math.round(64.5 * 1.6) + 1.5 * 65 + 7 + ((2 * 4 + 11 * 2) / 60) * 65;
    expect(quote(d, g).ex).toBeCloseTo(ex, 6);
    expect(Math.round(quote(d, g).total)).toBe(1162);
  });

  it("costs more the more it turns, and never less than stopping", () => {
    for (const tube of ["38", "44", "51"] as const) {
      const total = (over: Partial<HandrailDesign>) => quote(stair({ tube, ...over }), geometry(stair({ tube, ...over }))).total;
      const totals = [total({}), ...(["past", "corner", "back"] as const).map((turn) => total({ carry: true, turn }))];
      expect([...totals].sort((a, b) => a - b)).toEqual(totals);
    }
  });

  it("gives each of two rails its own ends, and stands posts on both flights", () => {
    const d = stair({ type: "round", shape: "level", start: "return" });
    const g = geometry(d);
    expect(line(d, /Bend in the rail for a level end/)?.qty).toBe(4);
    expect(line(d, /return bend/)?.qty).toBe(2);
    expect(line(d, /^End cap/)?.qty).toBe(4);
    const [lower, upper] = g.flights;
    const onLower = g.posts.filter((x) => x < lower.L);
    const onUpper = g.posts.filter((x) => x > upper.x);
    expect(onLower.length + onUpper.length).toBe(g.posts.length);
    for (const x of onLower) expect((x / 280) % 1).toBeCloseTo(0.5, 6);
    for (const x of onUpper) expect(((x - upper.x) / 280) % 1).toBeCloseTo(0.5, 6);
    expect(line(d, /^Post, 50/)?.qty).toBe(g.posts.length);
  });

  it("only carries on round a landing in a round wall rail", () => {
    for (const type of ["wallvre", "round", "vre"] as const) expect(stair({ type, carry: true }).carry).toBe(false);
    expect(stair({ carry: true }).carry).toBe(true);
  });

  it("takes two slope lengths, and shares a height between them", () => {
    const byAngle = geometry(stair({ measure: "slope", slope: 2311, slope2: 1981, angle: 32 }));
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
    const two = fields(stair());
    expect(two.handrailMeasured).toBe("7 steps to a landing, then 6 to the top, 175 mm rise, 280 mm going");
    expect(two.handrailLanding).toBe("The stairs turn one corner. Two rails: each stops at the landing and has these ends");
    expect(two.handrailLength).toBe("Lower 2.31 m, upper 1.98 m (4.29 m in all)");
    expect(two.handrailSupports).toBe("7 wall brackets (lower 4, upper 3)");
    const one = fields(stair({ carry: true, turn: "corner", install: true }), ["rise", "going", "landing"]);
    expect(one.handrailLanding).toBe("The stairs turn one corner. One rail carries on round, 2000 mm along the wall at the landing, in 4 pieces");
    expect(one.handrailChecks).toMatch(/Step size NOT measured: a usual 175 mm rise and 280 mm going/);
    expect(one.handrailChecks).toMatch(/Landing NOT measured: a usual 2000 mm.*Measure on site/);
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
    expect(sizesToCut(design({ place: "landing" }))).toEqual(["rise", "going"]);
    expect(sizesToCut(design({ place: "landing", carry: true, turn: "corner" }))).toEqual(["rise", "going", "landing"]);
    expect(sizesToCut(design({ place: "landing", measure: "slope", carry: true, turn: "back" }))).toEqual(["landing"]);
    expect(sizesToCut(design({ place: "flat" }))).toEqual([]);
  });
});

describe("the parts list a customer sees", () => {
  const every = (["wall", "wallvre", "round", "vre"] as const).flatMap((type) =>
    (["44", "38", "51"] as const).flatMap((tube) =>
      (["straight", "level"] as const).flatMap((shape) =>
        [true, false].flatMap((install) => [
          design({ type, tube, shape, install, start: "return", end: "wall" }),
          ...(["past", "corner", "back"] as const).flatMap((turn) => [true, false].map((carry) => design({ type, tube, shape, install, place: "landing", turn, carry }))),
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
