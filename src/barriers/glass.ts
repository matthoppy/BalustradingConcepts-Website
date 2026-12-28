/** Which glass a design can have: what each kind comes in, and what the style needs at its height. */

import type { BarrierDesign } from './design';
import { GLASS_TYPES } from './styles';

export interface GlassNeed {
  /** Undefined where Unex gives none, so it is settled with the customer. */
  mm?: number;
  laminated: boolean;
}

/**
 * The glass a style needs at a height, for one of its railed or bare forms.
 *
 * From the Portal and the Unex manuals: Siena and Spectra 8 mm up to a 1100
 * pane, Panorama SS.61, Arena Points FS.1S.04.65, FS.3S.19.65 and FS.5S.06.65
 * at 50 m/s. Avon's is the most it needs: a wide pane at 1000 is thinner.
 */
export function glassNeed({ style, heightMm: h, rail }: Pick<BarrierDesign, 'style' | 'heightMm' | 'rail'>): GlassNeed | undefined {
  switch (style) {
    case 'avon':
    case 'siena':
    case 'spectra':
      return { mm: 8, laminated: false };
    case 'panorama':
      if (rail) return { mm: h <= 1100 ? 12 : 15, laminated: false };
      return { mm: h <= 1000 ? 13.52 : h <= 1100 ? 14.28 : 16.28, laminated: true };
    case 'arena':
      return rail ? { mm: h <= 1000 ? 12 : 15, laminated: false } : { laminated: true };
    default:
      return undefined;
  }
}

/** The glass that comes in what the design needs. Every kind where there is no figure for the style. */
export function glassesFor(d: Pick<BarrierDesign, 'style' | 'heightMm' | 'rail'>): readonly (typeof GLASS_TYPES)[number][] {
  const need = glassNeed(d);
  if (!need) return GLASS_TYPES;
  return GLASS_TYPES.filter((g) => (need.laminated ? g.laminated : (g.toughenedMm as readonly number[]).includes(need.mm!)));
}
