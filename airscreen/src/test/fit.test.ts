import { describe, expect, it } from "vitest";
import { sizes } from "../data/covers";
import { models } from "../data/models";
import { asInstalled, fitCover, OFF_WALL } from "../lib/fit";

const name = (w: number, d: number, h: number) => {
  const fit = fitCover({ w, d, h });
  return fit.kind === "standard" ? fit.size.name : fit.cover;
};

describe("fitCover", () => {
  it("takes a unit exactly as big as a size allows, and moves up at 1 mm more", () => {
    expect(name(920, 460, 687)).toBe("Regular 787");
    expect(name(920, 460, 688)).toBe("Regular 875");
    expect(name(920, 460, 776)).toBe("Regular 1051");
    expect(name(921, 460, 687)).toBe("Wide 875");
    expect(name(920, 461, 687)).toBe("Wide 875");
    expect(name(1060, 530, 776)).toBe("Wide 1051");
    expect(name(1060, 530, 952)).toBe("Wide 1227");
    expect(name(1060, 530, 1391)).toBe("Wide 1491");
  });

  it("goes to made to measure past the biggest, on a whole number of louvres", () => {
    expect(name(1100, 460, 700)).toEqual({ w: 1280, d: 500, h: 875 });
    expect(fitCover({ w: 1061, d: 531, h: 1392 })).toMatchObject({ kind: "custom", over: ["w", "d", "h"], cover: { h: 1579 } });
    expect(fitCover({ w: 600, d: 531, h: 600 })).toMatchObject({ over: ["d"] });
  });

  it("gives every listed heat pump one of our sizes, with the room it needs", () => {
    const count: Record<string, number> = {};
    for (const m of models) {
      const unit = asInstalled(m.body);
      const fit = fitCover(unit);
      if (fit.kind !== "standard") throw new Error(`${m.codes[0]} has no size`);
      count[fit.size.name] = (count[fit.size.name] ?? 0) + m.codes.length;
      // Air on the open side and in front, less the 40 mm frame; blocks and air over the top.
      expect(fit.cover.w - 80 - 70 - m.body.w, m.codes[0]).toBeGreaterThanOrEqual(100);
      expect(fit.cover.d - 40 - m.body.d, m.codes[0]).toBeGreaterThanOrEqual(100);
      expect(fit.cover.h - 60 - m.body.h, m.codes[0]).toBeGreaterThanOrEqual(100);
      expect(OFF_WALL + fit.cover.d, m.codes[0]).toBeGreaterThan(unit.d);
    }
    // The counts on the sizes sheet.
    expect(sizes.map((s) => count[s.name])).toEqual([62, 10, 10, 27, 6, 3, 1]);
  });
});
