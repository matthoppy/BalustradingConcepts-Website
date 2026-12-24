import { describe, expect, it } from "vitest";
import { models } from "../data/models";
import { findModels } from "../lib/match";

const codes = (q: string) => findModels(q).matches.map((m) => m.code);

describe("findModels", () => {
  it("finds a full model number however it's typed", () => {
    for (const q of ["MUZ-AP50VG", "muz ap50vg", "Mitsubishi Electric MUZ-AP50VG", " MUZAP50VG "]) expect(codes(q)[0]).toBe("MUZ-AP50VG");
  });

  it("finds a part number, and one with extra letters on the end", () => {
    expect(codes("AP50")).toEqual(["MUZ-AP50VG"]);
    expect(codes("MUZ-AP50VG-A1")[0]).toBe("MUZ-AP50VG");
    expect(codes("RXM50")).toEqual(["RXM50YFVMA"]);
  });

  it("goes from the indoor half to its outdoor unit, and says so", () => {
    expect(findModels("MSZ-AP50VGK")).toMatchObject({ fromIndoor: true, matches: [{ code: "MUZ-AP50VG" }] });
    expect(findModels("MSZ-GS50VFK")).toMatchObject({ fromIndoor: true, matches: [{ code: "MUZ-GS50VFD2" }] });
    expect(findModels("FTXM35")).toMatchObject({ fromIndoor: true, matches: [{ code: "RXM35YFVMA" }] });
    expect(findModels("CS-Z50XKR")).toMatchObject({ fromIndoor: true, matches: [{ code: "CU-Z50XKR" }] });
  });

  it("offers both when one maker uses a number twice", () => {
    const both = findModels("GWH24QE").matches;
    expect(both.map((m) => m.unit.range).sort()).toEqual(["Hyper", "Lomo"]);
  });

  it("doesn't guess", () => {
    expect(codes("")).toEqual([]);
    expect(codes("50")).toEqual([]);
    expect(codes("LG S18ET")).toEqual([]);
  });

  it("lists a brand's units from its name alone", () => {
    expect(findModels("Daikin", 99).matches.every((m) => m.unit.brand === "Daikin")).toBe(true);
    expect(findModels("Daikin", 99).matches.length).toBeGreaterThan(10);
  });

  it("tells the two Mitsubishis apart, and takes either when only that is typed", () => {
    expect(codes("Mitsubishi Heavy SRC50ZSA-W")).toEqual(["SRC50ZSA-W"]);
    expect(codes("Mitsubishi SRC50ZSA-W")).toEqual(["SRC50ZSA-W"]);
    expect(codes("Mitsubishi Electric MUZ-AP71VG2")).toEqual(["MUZ-AP71VG2"]);
    expect(findModels("Mitsubishi Heavy").matches.every((m) => m.unit.brand === "Mitsubishi Heavy Industries")).toBe(true);
  });

  it("has no unit listed twice in one range", () => {
    const all = models.flatMap((m) => m.codes.map((c) => `${m.brand} ${m.range} ${c}`));
    expect(new Set(all).size).toBe(all.length);
  });
});
