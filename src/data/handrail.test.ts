import { describe, expect, it } from "vitest";
import { BEND_MARKUP, DEFAULT_DESIGN, PRICE, RULES, bendCostEach, bendSellEach, checkSize, designFields, geometry, normalise, postCut, postPositions, quote, shownAmounts, sizesNeeded, type HandrailDesign } from "./handrail";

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
    expect(sizesNeeded(design())).toEqual(["risers", "rise", "going"]);
    expect(sizesNeeded(design({ measure: "slope" }))).toEqual(["slope", "angle"]);
    expect(sizesNeeded(design({ measure: "slope", slopeBy: "height" }))).toEqual(["slope", "srise"]);
    expect(sizesNeeded(design({ place: "flat", measure: "slope" }))).toEqual(["flat"]);
  });
});

describe("the parts list a customer sees", () => {
  const every = (["wall", "wallvre", "round", "vre"] as const).flatMap((type) =>
    (["44", "38", "51"] as const).flatMap((tube) =>
      (["straight", "level"] as const).flatMap((shape) => [true, false].map((install) => design({ type, tube, shape, install, start: "return", end: "wall" }))),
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
