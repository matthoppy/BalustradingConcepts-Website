import { describe, expect, it } from "vitest";
import { colours, louvres, sizeCode, sizes } from "../data/covers";
import { powdercoatColours } from "../data/powdercoatColours";

describe("cover sizes", () => {
  it("are the ones on the sizes sheet", () => {
    expect(sizes.map((s) => [s.name, s.cover.w, s.cover.d, s.cover.h, louvres(s.cover.h), s.toOrder])).toEqual([
      ["S", 1100, 500, 787, 8, false],
      ["M", 1100, 500, 875, 9, false],
      ["L", 1100, 500, 1051, 11, false],
      ["M Wide", 1240, 570, 875, 9, false],
      ["L Wide", 1240, 570, 1051, 11, false],
      ["XL Wide", 1240, 570, 1227, 13, true],
      ["XXL Wide", 1240, 570, 1491, 16, true],
    ]);
    expect(sizeCode(sizes[1], "Louvre")).toBe("HP1100-875L");
  });
});

describe("cover colours", () => {
  it("match the powder-coat list kept with this site", () => {
    expect(colours.map(({ name, hex }) => ({ name, hex }))).toEqual(powdercoatColours);
  });
});
