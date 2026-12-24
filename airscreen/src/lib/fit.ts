import { sizes, type CoverSize, type Dims } from "../data/covers";

export type Axis = keyof Dims;

export type Fit =
  | { kind: "standard"; size: CoverSize; cover: Dims }
  /** Bigger than every standard size. `over` says which way. */
  | { kind: "custom"; cover: Dims; over: Axis[] };

/** Room a made-to-measure cover adds around the unit, the same as the standard sizes have. */
const CUSTOM_ROOM: Dims = { w: 125, d: 90, h: 25 };

const biggest: Dims = {
  w: Math.max(...sizes.map((s) => s.max.w)),
  d: Math.max(...sizes.map((s) => s.max.d)),
  h: Math.max(...sizes.map((s) => s.max.h)),
};

const upTo5 = (mm: number) => Math.ceil(mm / 5) * 5;

/** The smallest standard cover that goes over the unit, or a guide size for one made to measure. */
export function fitCover(unit: Dims): Fit {
  const size = sizes.find((s) => unit.w <= s.max.w && unit.d <= s.max.d && unit.h <= s.max.h);
  if (size) return { kind: "standard", size, cover: size.cover };
  const over = (["w", "d", "h"] as const).filter((axis) => unit[axis] > biggest[axis]);
  return {
    kind: "custom",
    over,
    cover: {
      w: upTo5(unit.w + CUSTOM_ROOM.w),
      d: upTo5(unit.d + CUSTOM_ROOM.d),
      h: upTo5(unit.h + CUSTOM_ROOM.h),
    },
  };
}

/**
 * What a unit from a maker's data sheet usually takes up once it is on the wall:
 * pipes at one side, a gap behind for air, and feet underneath.
 */
export const INSTALLED_ROOM: Dims = { w: 70, d: 100, h: 60 };

export const asInstalled = (body: Dims): Dims => ({
  w: upTo5(body.w + INSTALLED_ROOM.w),
  d: upTo5(body.d + INSTALLED_ROOM.d),
  h: upTo5(body.h + INSTALLED_ROOM.h),
});

/** The three measurements, in the same words everywhere. */
export const AXIS_NAMES: Record<Axis, string> = { w: "side to side", d: "out from the house", h: "ground to the top" };

export const dimsText = ({ w, d, h }: Dims) => `${w} mm wide, ${d} deep, ${h} high`;
