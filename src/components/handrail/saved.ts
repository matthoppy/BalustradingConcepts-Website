import { DEFAULT_DESIGN, SIZES, type HandrailDesign, type SizeKey } from "@/data/handrail";

/**
 * The design in progress, kept on the customer's own device: people start on a phone, go and
 * measure the stair, and come back. Only choices and measurements are kept, never their details.
 */
const KEY = "handrail-design-1";

export type Typed = Partial<Record<SizeKey, string>>;
export interface Saved {
  chosen: HandrailDesign;
  typed: Typed;
  /** True once a kind of stair has been picked. */
  placed: boolean;
  /** True once wall or posts has been picked. */
  fixing: boolean;
}

const ALLOWED = {
  type: ["wall", "wallvre", "round", "vre"],
  place: ["stair", "landing", "flat"],
  measure: ["steps", "slope"],
  slopeBy: ["angle", "height"],
  turn: ["past", "corner", "back"],
  hand: ["right", "left"],
  shape: ["straight", "level"],
  tube: ["38", "44", "51"],
  start: ["cap", "return", "wall"],
  end: ["cap", "return", "wall"],
  colour: ["black", "silver", "white"],
} as const;

export const fresh = (): Saved => ({ chosen: { ...DEFAULT_DESIGN }, typed: {}, placed: false, fixing: false });

/** What was saved, taking only values the designer still offers. */
export function loadSaved(): Saved {
  const out = fresh();
  try {
    const was = JSON.parse(window.localStorage.getItem(KEY) ?? "null") as { chosen?: Record<string, unknown>; typed?: Record<string, unknown>; placed?: unknown; fixing?: unknown } | null;
    if (!was) return out;
    const chosen = was.chosen ?? {};
    const picked: Record<string, unknown> = {};
    for (const [name, values] of Object.entries(ALLOWED)) if ((values as readonly unknown[]).includes(chosen[name])) picked[name] = chosen[name];
    if (typeof chosen.height === "number" && chosen.height >= 900 && chosen.height <= 1000) picked.height = chosen.height;
    if (typeof chosen.home === "boolean") picked.home = chosen.home;
    if (typeof chosen.carry === "boolean") picked.carry = chosen.carry;
    if (typeof chosen.install === "boolean") picked.install = chosen.install;
    Object.assign(out.chosen, picked);
    out.fixing = was.fixing === true;
    out.placed = was.placed === true || out.fixing;
    for (const key of Object.keys(SIZES) as SizeKey[]) {
      const text = was.typed?.[key];
      if (typeof text === "string") out.typed[key] = text.slice(0, 8);
    }
  } catch {
    // Storage is blocked or holds something else: start afresh.
  }
  return out;
}

export function save(state: Saved) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // Private browsing or full storage: the design just isn't kept.
  }
}

export function clearSaved() {
  try {
    window.localStorage.removeItem(KEY);
  } catch {
    // Nothing to clear.
  }
}
