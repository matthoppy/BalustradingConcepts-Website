/**
 * Boundaryline's aluminium fences.
 *
 * Post centres are from its producer statements (Brevity, December 2026) as
 * Balustrading Concepts' Portal has them (src/fence/engine.ts there). The
 * steel ranges are left out: the company does not do steel.
 *
 * Bars, pickets, slats and posts are Boundaryline's sizes. Where its pages
 * give none (where the rails sit, mostly) they are drawn by eye from its
 * photos.
 */

import type { BarrierStyle, ByHeight, FencePanel, Mount, PanelRail, StyleUse, Use } from './types';

const same = (heights: readonly number[], mm: number): ByHeight => Object.fromEntries(heights.map((h) => [h, mm]));
const pick = (heights: readonly number[], v: number | ByHeight): ByHeight => (typeof v === 'number' ? same(heights, v) : Object.fromEntries(heights.map((h) => [h, v[h]])));
/** Boundaryline gives one figure however the posts are held. */
const held = (heights: readonly number[], v: number | ByHeight): Partial<Record<Mount, ByHeight>> => ({ top: pick(heights, v), ground: pick(heights, v) });

const PS1 = 'Build it to the Boundaryline PS1 detail for what it stands on. Any other part voids it.';
const LOW_PANEL = 'A 950 panel has to finish 1000 or more off the deck, so it is set 50 up. Boundaryline allows 50 to 100.';
const PICKET_WIND = 'These centres are for wind up to the Medium zone. High wind brings 1500 and 1800 in closer. Very High needs Boundaryline’s engineer.';
const DECK_FIXING = 'Boundaryline’s PS1 shows this set in the ground or on a retaining wall. Its fixing to a deck is not confirmed.';

interface Range {
  id: string;
  name: string;
  kind: string;
  look: string;
  heights: readonly number[];
  /** As a boundary or pool fence. */
  panelMm: number;
  deck?: number | ByHeight;
  path?: number | ByHeight;
  pool?: boolean;
  deckHold?: string;
  not?: BarrierStyle['not'];
  notes?: readonly string[];
  panel: FencePanel;
  postMm?: number;
  codes?: BarrierStyle['codes'];
}

const rail = (from: PanelRail['from'], mm: number, high: number, deep: number): PanelRail => ({ from, mm, high, deep });
/** 16 mm bars at the most the pool and fall rules let through. */
const bars16 = (rails: readonly PanelRail[], through: boolean): FencePanel => ({ kind: 'bars', bars: [{ wide: 16 }], deep: 16, gap: 96, rails, through });

function style(r: Range): BarrierStyle {
  const uses: Partial<Record<Use, StyleUse>> = {
    boundary: { heights: r.heights, centres: held(r.heights, r.panelMm) },
  };
  const barrier = (v: number | ByHeight, hold?: string): StyleUse => ({
    heights: r.heights,
    centres: held(r.heights, v),
    ...(hold ? { hold } : {}),
    notes: [PS1, ...(r.heights.includes(950) ? [LOW_PANEL] : []), ...(r.notes ?? [])],
  });
  if (r.deck !== undefined) uses.deck = barrier(r.deck, r.deckHold);
  if (r.path !== undefined) uses.path = barrier(r.path);
  if (r.pool) {
    const heights = r.heights.filter((h) => h >= 1200);
    uses.pool = { heights, centres: held(heights, r.panelMm) };
  }
  return {
    id: r.id,
    supplier: 'boundaryline',
    name: r.name,
    kind: r.kind,
    look: r.look,
    group: 'Aluminium',
    build: 'fence',
    postMm: r.postMm ?? 50,
    uses,
    stairs: false,
    rail: 'always',
    finishes: 'powder',
    stock: ['Black'],
    panel: r.panel,
    ...(r.codes ? { codes: r.codes } : {}),
    priceBy: 'bay',
    priceCode: `bl-${r.id}`,
    gateCode: 'bl',
    ...(r.not ? { not: r.not } : {}),
  };
}

const PICKET_HEIGHTS = [950, 1200, 1500, 1800] as const;
const PICKET_RAILS = [rail('bottom', 110, 40, 40), rail('top', 130, 40, 40)];
const pickets = (id: string, name: string, kind: string, look: string, bars: { wide: number; down?: number }[], gap: number, postMm = 50): BarrierStyle =>
  style({
    id,
    name,
    kind,
    look,
    heights: PICKET_HEIGHTS,
    panelMm: 2480,
    // The shorter of Atlas and the other pickets, in the Medium wind zone.
    deck: { 950: 2080, 1200: 2080, 1500: 2000, 1800: 1650 },
    path: { 950: 2490, 1200: 2490, 1500: 2000, 1800: 1650 },
    deckHold: DECK_FIXING,
    notes: [PICKET_WIND],
    not: { pool: 'has no pool figures in the Portal yet' },
    postMm,
    panel: { kind: 'bars', bars, deep: 16, gap, rails: PICKET_RAILS, through: true },
  });

const NO_BARRIER = 'is a privacy fence. Boundaryline has no producer statement for it as a balustrade or pool fence';

export const BOUNDARYLINE: readonly BarrierStyle[] = [
  style({
    id: 'delta', name: 'DuraPanel Delta', kind: 'Bars under a flat top rail', look: 'Classic aluminium bars between a flat top and bottom rail.',
    heights: [950, 1200], panelMm: 2300, deck: 1175, path: 1175, pool: true,
    codes: { 950: 'DDP9522', 1200: 'DDD1222' },
    panel: bars16([rail('bottom', 0, 25, 32), rail('top', 0, 25, 32)], false),
  }),
  style({
    id: 'vecta', name: 'DuraPanel Vecta', kind: 'Bars through the top rail', look: 'Aluminium bars that run up through the top rail.',
    heights: [1200, 1500], panelMm: 2300, deck: 1175, path: 1175, pool: true,
    codes: { 1200: 'DVP1222', 1500: 'DVP1522' },
    panel: bars16([rail('bottom', 0, 25, 32), rail('top', 125, 25, 32)], true),
  }),
  style({
    id: 'polo', name: 'DuraPanel Polo', kind: 'Bars with a double top rail', look: 'Aluminium bars with two rails across the top, up to 1.8 m high.',
    heights: [1200, 1500, 1800], panelMm: 2300, deck: 1175, path: 1175, pool: true,
    codes: { 1200: 'DPP1222', 1500: 'DPP1522', 1800: 'DPP1822' },
    panel: bars16([rail('bottom', 0, 25, 32), rail('top', 150, 25, 32), rail('top', 0, 25, 32)], false),
  }),
  style({
    id: 'axis', name: 'DuraPanel Axis', kind: 'Bars past both rails', look: 'Aluminium bars that run past the rail at the top and the bottom.',
    heights: [1200], panelMm: 2275, deck: 1075, path: 1075, pool: true,
    codes: { 1200: 'DXP1222' },
    panel: bars16([rail('bottom', 40, 25, 32), rail('top', 35, 25, 32)], true),
  }),
  style({
    id: 'delta35', name: 'DuraPanel Delta 35', kind: 'Stronger bars, posts further apart', look: 'A stiffer Delta with its posts 2.4 m apart.',
    heights: [1200], panelMm: 2400, path: 2400, pool: true,
    not: { deck: 'is rated for paths, steps and retaining walls only, not decks' },
    panel: bars16([rail('bottom', 0, 35, 38), rail('top', 0, 35, 38)], false),
  }),
  style({
    id: 'titan', name: 'DuraPanel Titan', kind: 'Heavy bars for a big drop', look: 'A heavy barrier for retaining walls and cycleways, with its posts 2.4 m apart.',
    heights: [1200], panelMm: 2395, deck: 2400, path: 2400, deckHold: DECK_FIXING, postMm: 65,
    not: { pool: 'is made to stop falls, and has no pool rating' },
    panel: { kind: 'bars', bars: [{ wide: 19 }], deep: 19, gap: 96, rails: [rail('bottom', 0, 25, 50), rail('top', 0, 25, 50)], through: false },
  }),
  style({
    id: 'arc', name: 'ModePanel Arc', kind: 'Upright fins', look: 'Welded aluminium fins, with slim posts to match.',
    heights: [950, 1200, 1500, 1800], panelMm: 2437, deck: { 950: 1950, 1200: 1700, 1500: 1400, 1800: 1200 }, path: 2435, pool: true, deckHold: DECK_FIXING,
    panel: { kind: 'bars', bars: [{ wide: 20 }], deep: 40, gap: 96, rails: [rail('bottom', 75, 30, 32), rail('top', 140, 30, 32)], through: true },
  }),
  pickets('atlas', 'PicketPanel Atlas', '50 mm pickets, 50 mm gaps', 'Slim, even pickets with the same gap between them.', [{ wide: 50 }], 50),
  pickets('juno', 'PicketPanel Juno', '70 mm pickets, 30 mm gaps', 'Wide pickets set close together for more privacy.', [{ wide: 70 }], 30, 65),
  pickets('opus', 'PicketPanel Opus', '50 and 70 pickets in turn', 'Slim and wide pickets one after the other.', [{ wide: 50 }, { wide: 70 }], 40),
  pickets('rondo', 'PicketPanel Rondo', '70 mm pickets, two heights', 'Wide pickets that step up and down along the top.', [{ wide: 70 }, { wide: 70, down: 10 }], 30, 65),
  pickets('forte', 'PicketPanel Forte', '50 and 70 mm pickets, two heights', 'Slim and wide pickets, with the wide ones a little lower.', [{ wide: 50 }, { wide: 70, down: 10 }], 40),
  style({
    id: 'swslat', name: 'SleekWall Slat', kind: 'Flat slats, small gaps', look: 'Wide flat slats with a small gap, for privacy with some light.',
    heights: [1200, 1500, 1800], panelMm: 1865,
    not: { deck: NO_BARRIER, path: NO_BARRIER, pool: NO_BARRIER },
    panel: { kind: 'slats', high: 100, deep: 16, gap: 18 },
  }),
  style({
    id: 'swsolid', name: 'SleekWall Solid', kind: 'Solid aluminium boards', look: 'Solid aluminium boards for full privacy.',
    heights: [1800], panelMm: 1825,
    not: { deck: NO_BARRIER, path: NO_BARRIER, pool: NO_BARRIER },
    panel: { kind: 'boards', upright: false, high: 145, deep: 16 },
  }),
];
