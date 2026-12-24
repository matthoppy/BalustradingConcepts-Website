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
    expect(name(900, 435, 700)).toBe("Small");
    expect(name(900, 435, 701)).toBe("Small Plus");
    expect(name(901, 435, 700)).toBe("Medium");
    expect(name(900, 436, 700)).toBe("Medium");
    expect(name(975, 510, 851)).toBe("Medium Plus");
    expect(name(975, 510, 1001)).toBe("Medium Extra");
    expect(name(976, 510, 700)).toBe("Large");
    expect(name(1050, 510, 1450)).toBe("Large");
  });

  it("goes to made to measure past the biggest, never smaller than the unit", () => {
    expect(name(910, 530, 940)).toEqual({ w: 1035, d: 520, h: 965 });
    expect(fitCover({ w: 1051, d: 511, h: 1451 })).toMatchObject({ kind: "custom", over: ["w", "d", "h"] });
    expect(fitCover({ w: 600, d: 511, h: 600 })).toMatchObject({ over: ["d"] });
  });

  it("never offers a standard cover smaller than the unit it goes over", () => {
    for (const s of sizes) {
      expect(s.cover.w).toBeGreaterThan(s.max.w);
      expect(s.cover.d).toBeGreaterThan(s.max.d);
      expect(s.cover.h).toBeGreaterThan(s.max.h);
    }
  });

  it("gives every listed heat pump a cover with room on every side", () => {
    for (const m of models) {
      const unit = asInstalled(m.body);
      const { cover } = fitCover(unit);
      expect(cover.w, m.codes[0]).toBeGreaterThan(unit.w);
      expect(OFF_WALL + cover.d, m.codes[0]).toBeGreaterThan(unit.d);
      expect(cover.h, m.codes[0]).toBeGreaterThan(unit.h);
    }
  });
});
