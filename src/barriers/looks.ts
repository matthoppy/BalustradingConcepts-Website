/** What the ranges look like, in a customer's words, so there are never dozens to choose from at once. */

import type { BarrierStyle } from './types';

export interface Look {
  id: string;
  name: string;
  styles: BarrierStyle[];
}

/** Every range is in one, and only one. */
const LOOKS: readonly { id: string; name: string; styles: readonly string[] }[] = [
  { id: 'framed-glass', name: 'Framed glass', styles: ['siena', 'spectra', 'avon', 'vetro', 'x1500-glass', 'x3000-glass'] },
  { id: 'frameless', name: 'Frameless glass', styles: ['panorama', 'arena', 'mini-post', 'pool-glass'] },
  { id: 'bars', name: 'Bars, flat top', styles: ['ascot', 'delta', 'delta35', 'titan', 'ug-premier', 'ug-maximus', 'x1500', 'x3000'] },
  { id: 'tops', name: 'Bars, feature top', styles: ['windsor', 'polo', 'vecta', 'axis', 'ug-assure', 'ug-assure-hd', 'ug-secura'] },
  { id: 'fins', name: 'Fins and battens', styles: ['keston', 'finline', 'topline', 'arc', 'ug-paladin', 'ug-aventis'] },
  { id: 'pickets', name: 'Pickets', styles: ['atlas', 'juno', 'opus', 'rondo', 'forte'] },
  { id: 'slats', name: 'Slats', styles: ['safa-slat', 'swslat', 'ug-fresno', 'ug-stabi-slat'] },
  { id: 'solid', name: 'Solid boards', styles: ['swsolid', 'ug-stabifence', 'ug-stabifence-vertical', 'ug-groove', 'ug-stabi-slat-top'] },
];

/** The looks these ranges come in, in order, each with its own ranges. */
export function looksOf(styles: readonly BarrierStyle[]): Look[] {
  const looks = LOOKS.map((l) => ({ ...l, styles: styles.filter((s) => l.styles.includes(s.id)) })).filter((l) => l.styles.length);
  const [slats, solid] = ['slats', 'solid'].map((id) => looks.find((l) => l.id === id));
  // A pool has one of each, which is not worth two places.
  if (!slats || !solid || slats.styles.length + solid.styles.length > 3) return looks;
  return looks.flatMap((l) => (l === solid ? [] : l === slats ? [{ ...l, name: 'Slats and boards', styles: [...l.styles, ...solid.styles] }] : [l]));
}
