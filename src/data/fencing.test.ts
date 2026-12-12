import { describe, expect, it } from "vitest";
import { FENCE_RANGES, estimateRun, maxCentresMm } from "./fencing";

const byId = (id: string) => FENCE_RANGES.find((r) => r.id === id)!;

describe("fencing ranges", () => {
  it("uses the PS1 deck centres for DuraPanel and refuses Delta 35 on a deck", () => {
    expect(maxCentresMm(byId("delta"), "balustrade", "deck")).toBe(1175);
    expect(maxCentresMm(byId("delta35"), "balustrade", "deck")).toBeNull();
    expect(maxCentresMm(byId("delta35"), "balustrade", "path")).toBe(2400);
  });

  it("shortens ModePanel deck centres with height", () => {
    expect(maxCentresMm(byId("modepanel-arc"), "balustrade", "deck", 950)).toBe(1950);
    expect(maxCentresMm(byId("modepanel-arc"), "balustrade", "deck", 1800)).toBe(1200);
  });

  it("does not offer privacy screens as a balustrade or pool fence", () => {
    expect(maxCentresMm(byId("sleekwall"), "balustrade")).toBeNull();
    expect(maxCentresMm(byId("colourpanel"), "pool")).toBeNull();
  });

  it("counts bays and posts for a run", () => {
    expect(estimateRun(20, 2300)).toEqual({ bays: 9, posts: 10, centresMm: 2222 });
    expect(estimateRun(1, 1175)).toEqual({ bays: 1, posts: 2, centresMm: 1000 });
    expect(estimateRun(0, 1175)).toBeNull();
  });
});
