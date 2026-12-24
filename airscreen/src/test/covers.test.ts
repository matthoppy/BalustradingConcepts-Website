import { describe, expect, it } from "vitest";
import { powdercoatColours } from "../../../src/data/heatPumpCovers";
import { colours, louvres, sizeCode, sizes } from "../data/covers";

describe("cover sizes", () => {
  it("are the ones on the sizes sheet", () => {
    expect(sizes.map((s) => [s.name, s.cover.w, s.cover.d, s.cover.h, louvres(s.cover.h), s.toOrder])).toEqual([
      ["Regular 787", 1100, 500, 787, 8, false],
      ["Regular 875", 1100, 500, 875, 9, false],
      ["Regular 1051", 1100, 500, 1051, 11, false],
      ["Wide 875", 1240, 570, 875, 9, false],
      ["Wide 1051", 1240, 570, 1051, 11, false],
      ["Wide 1227", 1240, 570, 1227, 13, true],
      ["Wide 1491", 1240, 570, 1491, 16, true],
    ]);
    expect(sizeCode(sizes[1], "Louvre")).toBe("HP1100-875L");
  });
});

// The same colours are on balustrading.co.nz. If one changes there, it has to change here.
// Its sizes are still the older six; compare those here too once that page changes over.
describe("covers match balustrading.co.nz", () => {
  it("colours", () => {
    expect(colours.map(({ name, hex }) => ({ name, hex }))).toEqual(powdercoatColours);
  });
});
