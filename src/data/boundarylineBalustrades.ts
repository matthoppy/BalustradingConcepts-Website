/**
 * Boundaryline fence panels that carry a PS1 for NZBC F4 (safety from falling),
 * so they can be used as a balustrade. Post centres come from FENCE_RANGES
 * (the PS1 maximums). `fixing` is where the PS1 details let the posts be fixed;
 * `image` is the style switcher photo: the same house and deck as the Unex
 * range, made for the styles whose PS1 includes fixing to a timber deck. The
 * retaining wall photos of every range are on the Fencing page.
 */
import { FENCE_RANGES, type FenceRange } from "./fencing";

export interface BoundarylineBalustrade {
  range: FenceRange;
  /** Short name on the switcher buttons. */
  short: string;
  fixing: string;
  image?: string;
}

const EXTRA: Record<string, Omit<BoundarylineBalustrade, "range">> = {
  delta: { short: "Delta", fixing: "Timber decks (top or side fixed), concrete, masonry, retaining walls, in-ground", image: "/images/boundaryline/delta.webp" },
  vecta: { short: "Vecta", fixing: "Timber decks (top or side fixed), concrete, masonry, retaining walls, in-ground", image: "/images/boundaryline/vecta.webp" },
  polo: { short: "Polo", fixing: "Timber decks (top or side fixed), concrete, masonry, retaining walls, in-ground", image: "/images/boundaryline/polo.webp" },
  axis: { short: "Axis", fixing: "Timber decks (top or side fixed), concrete, masonry, retaining walls, in-ground", image: "/images/boundaryline/axis.webp" },
  titan: { short: "Titan", fixing: "Retaining walls and in-ground, on heavy-duty posts" },
  delta35: { short: "Delta 35", fixing: "Paths and retaining walls. Not for decks" },
  "modepanel-arc": { short: "Arc", fixing: "Retaining walls and in-ground" },
  picketpanel: { short: "PicketPanel", fixing: "Retaining walls and in-ground" },
};

export const BOUNDARYLINE_BALUSTRADES: BoundarylineBalustrade[] = FENCE_RANGES.filter(
  (r) => r.uses.includes("balustrade") && EXTRA[r.id],
).map((r) => ({ range: r, ...EXTRA[r.id] }));

/** "1175 mm", or "1200 to 1950 mm" when the PS1 changes the centres with height, or null when not rated. */
export function centresText(single: number | undefined, byHeight?: Record<number, number>): string | null {
  if (byHeight) {
    const v = Object.values(byHeight);
    const lo = Math.min(...v);
    const hi = Math.max(...v);
    return lo === hi ? `${lo} mm` : `${lo} to ${hi} mm`;
  }
  return single ? `${single} mm` : null;
}
