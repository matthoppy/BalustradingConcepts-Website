import { describe, expect, it } from "vitest";
import { DEFAULT_STAIR, fromQuery, hasExampleSizes, newDesign, parseLength, SHAPES, shapeOf, tidy, toQuery, withOther, type Design, type Side, type Turn } from "./design";
import { DEPTH_MM, describeSide, evenBars, finCentres, GATE_MM, layout, MAX_BAR_GAP_MM, PANE_GAP_MM, POST_MM, postCount, punchedBars, type SideLayout } from "./layout";
import { DESIGNER_STYLES, styleById, type DesignerStyle } from "./styles";
import { enquiryFields, setOutLines, summaryRows, totalMm } from "./summary";

const make = (style: string, sides: Side[], more: Partial<Design> = {}): Design => {
  const s = styleById(style)!;
  return tidy({ ...newDesign(s.project), style, sides, heightMm: s.heights[0], fixing: s.fixings[0], ...more });
};
const line = (...mm: number[]): Side[] => mm.map((lengthMm) => ({ lengthMm, turn: 90 as Turn }));
const widest = (s: SideLayout) => Math.max(...s.bays.map((b) => b.x1 - b.x0));
/** Every style at every height and fixing it comes in. */
const everyBuild = DESIGNER_STYLES.flatMap((s) => s.heights.flatMap((heightMm) => s.fixings.map((fixing) => ({ s, heightMm, fixing }))));

describe("parseLength", () => {
  it.each([
    ["4.5", 4500], ["4.5m", 4500], ["4,5", 4500], ["4500", 4500], ["4,500 mm", 4500], ["450cm", 4500], [" 12 m ", 12000], [".9", 900], ["40", 40000],
  ])("reads %s", (text, mm) => expect(parseLength(text)).toEqual({ mm }));
  it("asks when it could be centimetres", () => expect(parseLength("450").error).toContain("4.5 m"));
  it.each(["", "abc", "4.5.6", "0.2", "41000", "-3"])("turns down %s", (text) => {
    expect(parseLength(text).mm).toBeUndefined();
    expect(parseLength(text).error).toBeTruthy();
  });
});

describe("a design in a link", () => {
  it("comes back the same", () => {
    const deck = make("avon", [{ lengthMm: 3210, turn: 45 }, { lengthMm: 4800, turn: -90 }, { lengthMm: 900, turn: 0 }], { stairEnd: { ...DEFAULT_STAIR, both: true, widthMm: 1200 }, heightMm: 1100, fixing: "side", colour: withOther("Scoria"), glass: "grey", surface: "concrete" });
    expect(fromQuery(toQuery(deck))).toEqual(deck);
    const pool = make("pool-polo", SHAPES.round.sides("pool"), { heightMm: 1500, colour: "Karaka" });
    expect(fromQuery(toQuery(pool))).toEqual(pool);
    const glass = make("panorama", line(4000), { rail: false });
    expect(fromQuery(toQuery(glass))).toEqual(glass);
  });
  it.each(["", "step=2", "for=fence&sides=3000o", "for=pool&sides=99o", "for=pool&sides=3000z", "for=balustrade&sides=99999o"])("ignores %s", (q) => expect(fromQuery(q)).toBeNull());
  it("swaps anything the designer doesn't offer for something it does", () => {
    const d = fromQuery("for=balustrade&sides=3000om&style=pool-delta&high=5&fix=side&colour=%3Cb%3E&on=lava&stairs1=900x1x1xoutx1")!;
    expect(d).toMatchObject({ style: "siena", heightMm: 1000, colour: "Black", surface: "timber", sides: [{ lengthMm: 3000, turn: 90 }] });
    expect(d.stairStart).toBeUndefined();
  });
});

describe("tidy", () => {
  it("keeps the stairs but moves the fixing for a style that can't do it", () => {
    const d = tidy({ ...make("siena", line(4000), { stairEnd: DEFAULT_STAIR }), style: "topline", fixing: "side" });
    expect(d.stairEnd).toEqual(DEFAULT_STAIR);
    expect(d.fixing).toBe("top");
  });
  it("swaps paint and stainless finishes, and keeps a colour the customer typed", () => {
    expect(tidy({ ...make("siena", line(4000)), style: "arena", colour: "Karaka" }).colour).toBe("Black");
    expect(tidy({ ...make("arena", line(4000), { colour: "Satin stainless" }), style: "siena" }).colour).toBe("Black");
    expect(tidy({ ...make("siena", line(4000), { colour: withOther("Scoria") }), style: "arena" }).colour).toBe("Other: Scoria");
  });
  it("knows the example sizes from the customer's own", () => {
    const d = newDesign("balustrade");
    expect(hasExampleSizes(d)).toBe(true);
    expect(hasExampleSizes({ ...d, sides: [{ ...d.sides[0], lengthMm: 5010 }, d.sides[1]] })).toBe(false);
    expect(shapeOf(d)).toBe("corner");
  });
});

describe("spacing", () => {
  it.each(everyBuild)("$s.id at $heightMm, $fixing fixed, never goes past its maximum", ({ s, heightMm, fixing }) => {
    const max = s.max[fixing]![heightMm];
    expect(max).toBeGreaterThan(0);
    for (let mm = 300; mm < 14000; mm += 137) {
      const l = layout(make(s.id, line(mm, 2 * mm, mm), { heightMm, fixing }));
      for (const side of l.sides) {
        if (s.build === "fins") for (const b of side.bays) {
          const at = finCentres(l, b);
          for (let i = 1; i < at.length; i++) expect(at[i] - at[i - 1]).toBeLessThanOrEqual(max + 0.01);
        }
        else expect(widest(side)).toBeLessThanOrEqual(max + 0.01);
      }
    }
  });

  it("adds up to the measured length, glass and gaps", () => {
    const [side] = layout(make("arena", line(7300))).sides;
    const glass = side.bays.reduce((t, b) => t + b.x1 - b.x0, 0);
    expect(glass + PANE_GAP_MM * (side.bays.length - 1)).toBeCloseTo(7300, 3);
  });

  it("adds up to the measured length, posts and bays", () => {
    for (const fixing of ["top", "side"] as const) {
      const [side] = layout(make("siena", line(7300), { fixing })).sides;
      // The rail runs 25 past the outside of each end post.
      expect(25 + POST_MM / 2 + side.bays.reduce((t, b) => t + b.x1 - b.x0, 0) + POST_MM / 2 + 25).toBeCloseTo(7300, 3);
      expect(side.posts).toHaveLength(side.bays.length + 1);
    }
  });

  it("keeps every gap between bars under 100, and even at both ends", () => {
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

describe("corners", () => {
  it("shares one post at a top fixed corner", () => {
    const l = layout(make("ascot", line(2600, 2600)));
    expect(l.sides[1].posts[0].shared).toBe(true);
    expect(postCount(l)).toBe(l.sides[0].posts.length + l.sides[1].posts.length - 1);
  });
  it("puts two posts at a side fixed corner, each 50 in from the corner", () => {
    const l = layout(make("siena", line(2600, 2600), { fixing: "side" }));
    const [a, b] = l.sides;
    expect(a.lengthMm - (a.posts[a.posts.length - 1].x + POST_MM / 2)).toBeCloseTo(50, 6);
    expect(b.posts[0].x - POST_MM / 2).toBeCloseTo(50, 6);
    expect(postCount(l)).toBe(a.posts.length + b.posts.length);
  });
  it("joins up an all round fence, and says how far out it is when it doesn't", () => {
    const shut = layout(make("pool-delta", line(9000, 5500, 9000, 5500)));
    expect(shut.closed).toBe(true);
    expect(shut.missMm).toBeUndefined();
    expect(postCount(shut)).toBe(shut.sides.reduce((t, s) => t + s.bays.length, 0));
    const open = layout(make("pool-delta", line(9000, 5500, 9000, 5000)));
    expect(open.closed).toBe(false);
    expect(open.missMm).toBeCloseTo(500, 3);
  });
  it("leaves deck behind a side that steps back", () => {
    const l = layout(make("siena", [{ lengthMm: 3000, turn: -90 }, { lengthMm: 2500, turn: 90 }, { lengthMm: 4000, turn: 90 }]));
    const back = Math.max(...l.area.map((p) => p.y));
    expect(back).toBeGreaterThanOrEqual(l.sides[0].from.y + 1000);
  });
});

describe("what closes off the rest", () => {
  const round = (l: ReturnType<typeof layout>) => l.walls.reduce((t, w) => t + Math.hypot(w.to.x - w.from.x, w.to.y - w.from.y), 0);
  it("is the house and the two ends for a straight side", () => {
    const l = layout(make("siena", line(4000)));
    expect(l.walls).toHaveLength(3);
    expect(round(l)).toBeCloseTo(4000 + 2 * DEPTH_MM.balustrade[0], 3);
  });
  it("is nothing for a fence that joins up", () => {
    expect(layout(make("pool-delta", line(9000, 5500, 9000, 5500))).walls).toEqual([]);
  });
  it("leaves the stairs clear", () => {
    const along = layout(make("ascot", line(3000), { stairEnd: { ...DEFAULT_STAIR, dir: "along" } }));
    const flight = along.sides[1];
    for (const w of along.walls) if (Math.abs(w.from.x - flight.from.x) < 1 && Math.abs(w.to.x - flight.from.x) < 1) expect(w.from.y - flight.from.y).toBeGreaterThanOrEqual(DEFAULT_STAIR.widthMm);
  });
  it("goes in the link and to the office", () => {
    const d = make("pool-delta", line(5000, 4000), { rest: "fence" });
    expect(fromQuery(toQuery(d))!.rest).toBe("fence");
    expect(enquiryFields(d, "", "").designRest).toBe("Another fence");
    expect(enquiryFields({ ...d, rest: undefined }, "", "").designRest).toContain("Not sure");
  });
});

describe("gates", () => {
  const spots = ["start", "middle", "end"] as const;
  it.each(["pool-glass", "pool-delta"])("fits a %s gate anywhere on a side", (id) => {
    const build = styleById(id)!.build as keyof typeof GATE_MM;
    for (const gate of spots) {
      const [s] = layout(make(id, [{ lengthMm: 5000, turn: 90, gate }])).sides;
      expect(s.gate!.x1 - s.gate!.x0).toBe(GATE_MM[build]);
      expect(s.gate!.x0).toBeGreaterThanOrEqual(0);
      expect(s.gate!.x1).toBeLessThanOrEqual(5000);
      for (const b of s.bays) expect(b.x1 <= s.gate!.x0 + 0.01 || b.x0 >= s.gate!.x1 - 0.01).toBe(true);
    }
  });
  it("says so when a side is too short for one", () => {
    const [s] = layout(make("pool-glass", [{ lengthMm: 1500, turn: 90, gate: "middle" }])).sides;
    expect(s.gate).toBeUndefined();
    expect(s.gateTooTight).toBe(true);
  });
});

describe("stairs", () => {
  const stairs = { ...DEFAULT_STAIR, steps: 14, both: true };
  it("measures post centres along the slope", () => {
    for (const s of DESIGNER_STYLES.filter((x: DesignerStyle) => x.stairs)) {
      for (const fixing of s.fixings) {
        const l = layout(make(s.id, line(3000), { stairEnd: stairs, fixing }));
        const flight = l.sides[1];
        const along = Math.hypot(1, flight.slope);
        expect(widest(flight) * along).toBeLessThanOrEqual(s.max[fixing]![1000] + 0.01);
        expect(widest(flight.far!) * along).toBeLessThanOrEqual(s.max[fixing]![1000] + 0.01);
      }
    }
  });
  it("comes down by the steps", () => {
    const l = layout(make("ascot", line(3000), { stairEnd: stairs }));
    expect(l.dropMm).toBe(14 * 180);
    // The last step is off the ground, so the balustrade finishes on the bottom tread.
    expect(l.sides[1].lengthMm).toBe(13 * 280);
    expect(l.sides[1].slope * l.sides[1].lengthMm).toBeCloseTo(-13 * 180, 6);
  });
  it("stands every post on the deck or a tread", () => {
    for (const from of ["stairStart", "stairEnd"] as const) {
      const l = layout(make("ascot", line(3000), { [from]: stairs }));
      const flight = l.sides.find((s) => s.stair)!;
      const top = from === "stairEnd" ? 0 : flight.lengthMm;
      // The far balustrade starts back on the deck. Both stop on the bottom tread.
      const away = (x: number) => Math.abs(x - top) * (from === "stairEnd" ? Math.sign(x) || 1 : x > top ? -1 : 1);
      expect(Math.min(...flight.far!.posts.map((p) => away(p.x)))).toBeLessThan(-POST_MM / 2);
      for (const s of [flight, flight.far!]) expect(Math.max(...s.posts.map((p) => away(p.x)))).toBeLessThanOrEqual(flight.lengthMm - POST_MM / 2);
    }
  });
  it("keeps the stairs for a style we price by hand on them, with nothing drawn on them", () => {
    const d = make("panorama", line(3000), { stairEnd: stairs });
    const [side, flight] = layout(d).sides;
    expect(flight.stair).toEqual(stairs);
    expect(flight.far).toBeUndefined();
    expect([...flight.posts, ...flight.bays, ...flight.rails]).toEqual([]);
    expect(side.joined1).toBe(false);
    expect(setOutLines(d).join("\n")).toContain("on stairs is worked out by hand");
  });
});

describe("what the office gets", () => {
  const d = make("siena", [{ lengthMm: 4500, turn: -90 }, { lengthMm: 2100, turn: 90 }], { stairEnd: DEFAULT_STAIR });
  it("lists every side in order with its corner", () => {
    const lines = setOutLines(d);
    expect(lines[0]).toMatch(/^Side A: 4500 mm, .*, then an inside corner$/);
    expect(lines[1]).toMatch(/^Side B: 2100 mm, /);
    expect(lines[2]).toMatch(/^Stairs straight out from the deck: 6 steps up of 180 including the last onto the deck, so 5 treads of 280, 1.66 m along the slope, 1000 wide, balustrade on one side: /);
    expect(lines[3]).toBe(`${postCount(layout(d))} posts in all`);
  });
  it("fits the limits on the enquiry fields, even for the biggest design", () => {
    const big = make("pool-glass", Array.from({ length: 8 }, () => ({ lengthMm: 40000, turn: 90 as Turn, gate: "middle" as const })));
    const fields = enquiryFields(big, `https://www.balustrading.co.nz/designer?${toQuery(big)}`, "Typed by the customer");
    expect(Object.keys(fields).length).toBeLessThanOrEqual(37);
    for (const v of Object.values(fields)) expect(v.length).toBeLessThanOrEqual(2000);
    expect(fields.totalLinealMetres).toBe("320");
  });
  it("flags what to check, to the office only", () => {
    const narrow = make("panorama", line(1000), { rail: false });
    expect(enquiryFields(narrow, "", "").designSetOut).toContain("Check: panes under 1200 on side A");
    expect(setOutLines(narrow).join()).not.toContain("Check");
    const gate = make("pool-glass", [{ lengthMm: 1500, turn: 90, gate: "middle" }]);
    expect(enquiryFields(gate, "", "").designSetOut).toContain("too short for one");
  });
  it("only mentions what the style has", () => {
    expect(Object.fromEntries(summaryRows(make("ascot", line(4000)))).Glass).toBeUndefined();
    expect(Object.fromEntries(summaryRows(make("panorama", line(4000), { rail: false })))["Top rail"]).toBe("No rail");
    expect(totalMm(d)).toBe(6600);
    expect(describeSide(layout(d), layout(d).sides[0])).toContain("posts");
  });
});
