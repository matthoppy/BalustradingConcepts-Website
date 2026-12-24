import { describe, expect, it } from "vitest";
import { powdercoatColours, sizesByStyle } from "../../../src/data/heatPumpCovers";
import { colours, sizeCode, sizes } from "../data/covers";

// The same covers are on balustrading.co.nz. If a size or colour changes there, it has to change here.
describe("covers match balustrading.co.nz", () => {
  it("sizes and codes", () => {
    for (const design of ["Louvre", "Slat"] as const) {
      const here = sizes.map((s) => ({
        name: s.name,
        width: s.cover.w,
        depth: s.cover.d,
        height: s.cover.h,
        maxUnit: { width: s.max.w, depth: s.max.d, height: s.max.h },
        code: sizeCode(s, design),
      }));
      expect(here).toEqual(sizesByStyle[design]);
    }
  });

  it("colours", () => {
    expect(colours.map(({ name, hex }) => ({ name, hex }))).toEqual(powdercoatColours);
  });
});
