/**
 * Builds one side of a design as solids: metal, glass and glass edges. Sizes are the real sections:
 * Unex rails, posts, balusters and fins (Portal: src/designer/profiles.ts), so the 3D view is to
 * scale. A fence panel is drawn from the sizes in its range, and plates and fixings from what holds
 * the range down (fixings.ts). Mini posts, hinges, latches, brackets and the Extreme rails are drawn
 * by eye from the photos.
 */
import type { BufferGeometry } from 'three';
import { AVON_POST_GAP_MM, evenBars, finCentres, heldBy, liftOf, pointsFor, punchedBars, stairEdge, topMm, type BarrierDesign, type FencePanel, type Gate, type SideLayout, type Span } from '@/barriers';
import { box, disc, fastener, plate, point, rail, rect, rod, sweep, taper } from './geometry';

export interface Parts {
  metal: BufferGeometry[];
  /** Metal held by the glass and not the ground: a gate's hinges and latch. */
  onGlass: BufferGeometry[];
  /** Screws, bolts and nuts. */
  steel: BufferGeometry[];
  /** Seals beside glass. */
  rubber: BufferGeometry[];
  /** Footings in the lawn. */
  concrete: BufferGeometry[];
  /** Composite boards, which are not the colour of their posts. */
  board: BufferGeometry[];
  glass: BufferGeometry[];
  edge: BufferGeometry[];
}

/** Avon glass is held in the rails only. It stops this far off each post: the gap, and half of the 2 clearance (Portal: glassSideGap and glassClearance). */
const AVON_GAP = AVON_POST_GAP_MM + 1;
/** Between a gate and the post each side of it. By eye. */
const GATE_CLEAR = 14;
/** Glass thickness drawn, mm. */
const GLASS = { framed: 8, channel: 13.5, points: 12, miniposts: 12 };

/** `d` is the design as this side's range has it. */
export function buildSide(s: SideLayout, d: BarrierDesign): Parts {
  const out: Parts = { metal: [], onGlass: [], steel: [], rubber: [], concrete: [], board: [], glass: [], edge: [] };
  const { style } = s;
  const HALF = style.postMm / 2;
  const extreme = style.postDeepMm !== undefined;
  /** Half a post, square to the rail. Only Extreme posts are deeper that way. */
  const DEEP = extreme ? style.postDeepMm! / 2 : HALF;
  const { z, slope } = s;
  const side = d.fixing === 'side';
  /** Half the width of the top rail. */
  const halfRail = extreme ? DEEP + 5 : { balusters: 32, flatfins: 32, slats: 32, framedglass: 32, fins: 25, channel: 12.5, points: 12.5, miniposts: 12.5, fence: 0 }[style.build];
  /** Side fixed, the stair rail turns out past the edge of the deck. It is that much higher, so it meets the rail along the deck. */
  const H = topMm(d) + (side && s.stair?.dir === 'out' ? Math.abs(slope) * (z + halfRail) : 0);
  const pool = d.project === 'pool';
  /** Clear under a fence. By eye: the ranges allow up to 100. */
  const low = liftOf(d) || 60;
  const metal = (...g: BufferGeometry[]) => out.metal.push(...g);
  const held = heldBy(style, d);
  /** The stringer or kerb posts stand on down the stairs. */
  const edge = s.stair && stairEdge(style, d, s.stair);

  /** Down the stairs from the edge of the deck. */
  const fromTop = (x: number) => (slope < 0 ? x : s.lengthMm - x);
  /** Stairs are walked from the bottom or the top, so this is where the deck is. */
  const deckY = slope > 0 ? slope * s.lengthMm : 0;
  /** How high the line of the deck and the nosings is here. */
  const pitch = (x: number) => (s.stair && fromTop(x) > 0 ? slope * x : deckY);
  /** A section run along the side: level over the deck, then down with the stairs. */
  const run = (profile: [number, number][], xa: number | ((q: number) => number), xb: number | ((q: number) => number)): BufferGeometry[] => {
    if (!s.stair) return [sweep(profile, xa, xb)];
    const spread = [xa, xb].map((e) => profile.map(([q]) => (typeof e === 'number' ? e : e(q))));
    const level = profile.map(([q, y]): [number, number] => [q, y + deckY]);
    const k = slope < 0 ? 0 : s.lengthMm;
    const [before, after] = [Math.max(...spread[1]) <= k, Math.min(...spread[0]) >= k];
    if (slope < 0) return after ? [sweep(profile, xa, xb, slope)] : before ? [sweep(level, xa, xb)] : [sweep(level, xa, k), sweep(profile, k, xb, slope)];
    return before ? [sweep(profile, xa, xb, slope)] : after ? [sweep(level, xa, xb)] : [sweep(profile, xa, k, slope), sweep(level, k, xb)];
  };
  const bit = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number) => run(rect(z0, z1, y0, y1), x0, x1);

  /**
   * Line ends for a rail: mitred where the side meets another, square at a free end or a gate. Where
   * side fixed stairs run square off a side, its rail runs on to cover the corner and the stair rail
   * butts into it.
   */
  const ends = (r: Span, half: number): [(q: number) => number, (q: number) => number] => {
    const first = s.joined0 && !s.square0 && r === s.rails[0];
    const last = s.joined1 && !s.square1 && r === s.rails[s.rails.length - 1];
    const over = { through: half, butts: -half };
    return [(q) => r.x0 - (!first ? 0 : side && s.meet0 ? over[s.meet0] : (q - z) * s.tan0), (q) => r.x1 + (!last ? 0 : side && s.meet1 ? over[s.meet1] : (q - z) * s.tan1)];
  };
  const along = (profile: [number, number][], r: Span) => {
    const across = profile.map(([q]) => q);
    return run(profile, ...ends(r, (Math.max(...across) - Math.min(...across)) / 2));
  };
  const line = (profile: [number, number][]) => s.rails.forEach((r) => metal(...along(profile, r)));

  /** A pane with green edges. */
  const pane = (x0: number, x1: number, y0: number, y1: number, thick: number) => {
    const [a, b] = [z - thick / 2, z + thick / 2];
    out.glass.push(...bit(x0, x1, y0, y1, a, b));
    const e = 5;
    out.edge.push(...bit(x0, x1, y1 - e, y1 + 0.5, a, b), ...bit(x0, x1, y0, y0 + e, a, b), ...bit(x0 - 0.5, x0 + e, y0, y1, a, b), ...bit(x1 - e, x1 + 0.5, y0, y1, a, b));
  };

  /** Whether a post here stands on the slope of a stringer, and not on the deck or a tread. */
  const onSlope = (x: number) => edge !== undefined && fromTop(x) > 0;
  /** What a post stands on: the deck, the stringer, or the tread under it. */
  const foot = (x: number) => {
    if (!s.stair) return 0;
    if (onSlope(x)) return pitch(x);
    const tread = Math.max(0, Math.min(s.stair.steps - 1, Math.ceil(fromTop(x) / s.stair.goingMm - 1e-6)));
    return -tread * s.stair.riseMm - s.y0;
  };
  /** The plate a post stands on, and what goes down through it. On a stringer it lies on the slope, no wider than the timber, and the heads still point straight up. */
  const footPlate = (x: number) => {
    if (!held.plate) return;
    const { alongMm, acrossMm, thickMm, welded } = held.plate;
    const y = foot(x);
    const tip = onSlope(x) ? slope : 0;
    const lean = Math.hypot(1, tip);
    const wide = tip ? Math.min(acrossMm, edge!.x1 - edge!.x0) : acrossMm;
    const long = tip ? Math.max(115, alongMm) : alongMm;
    const thick = thickMm * lean;
    metal(plate(x, z, y, long / lean, wide, thick, tip));
    if (welded && !tip) metal(taper(x, z, y + thick, y + thick + 7, style.postMm + 6, style.postMm));
    for (const f of held.fasteners)
      for (const [a, q] of f.at) {
        const [dx, dz] = tip ? [(Math.sign(a) * (long / 2 - 12.5)) / lean, Math.sign(q) * (wide / 2 - 12.5)] : [a, q];
        out.steel.push(...fastener(f.head, f.size, x + dx, y + thick + tip * dx, z + dz, 'up'));
      }
  };
  const posts = (top: number, zHalf: number) => {
    for (const p of s.posts) {
      if (p.shared) continue;
      const head = top + pitch(p.x);
      if (!side) {
        const y = foot(p.x);
        // Cut to the pitch on a stringer, so it runs down into the plate.
        metal(box(p.x - HALF, p.x + HALF, onSlope(p.x) ? y - Math.abs(slope) * HALF : y, head, z - zHalf, z + zHalf));
        footPlate(p.x);
        continue;
      }
      const off = held.plate?.thickMm ?? 0;
      const at = (mm: number) => pitch(p.x) - mm;
      metal(box(p.x - HALF, p.x + HALF, at(held.postDownMm ?? 200), head, off, z + zHalf));
      if (held.plate) {
        const from = held.plateDownMm ?? 0;
        metal(box(p.x - held.plate.alongMm / 2, p.x + held.plate.alongMm / 2, at(from + held.plate.acrossMm), at(from), 0, off));
      }
      // Beside the post they go through the plate. In line with it, through the post.
      for (const f of held.fasteners) for (const [x, mm] of f.at) out.steel.push(...fastener(f.head, f.size, p.x + x, at(mm), Math.abs(x) > HALF ? off : z + zHalf, 'out'));
    }
  };
  /** Black rubber where a pane goes into the posts each side of it. */
  const seals = (b: Span, y0: number, y1: number, thick: number) => {
    for (const x of [b.x0 + HALF, b.x1 - HALF - 7]) for (const q of [-thick / 2 - 4, thick / 2]) out.rubber.push(...bit(x, x + 7, y0, y1, z + q, z + q + 4));
  };
  /** A rail between two posts, cut plumb at the post faces. */
  const between = (b: Span, profile: [number, number][]) => metal(...run(profile, b.x0 + HALF, b.x1 - HALF));
  const cap = () => {
    if (extreme) {
      line(rail(z, style.postDeepMm! + 10, H - 45, 45, 6));
      return;
    }
    line(rail(z, 64, H - 30, 30));
    line(rect(z - 27, z + 27, H - 37, H - 30));
  };
  const upright = (x: number, wide: number, deep: number, y0: number, y1: number, zc = z) => metal(...bit(x - wide / 2, x + wide / 2, y0, y1, zc - deep / 2, zc + deep / 2));

  /** A gate leaf: a frame on two spring hinges, with `fill` putting in whatever the fence has between its posts. */
  const hangGate = (gate: Gate, fill: (x0: number, x1: number) => void) => {
    const [x0, x1] = [gate.x0 + GATE_CLEAR, gate.x1 - GATE_CLEAR];
    upright(x0 + 20, 40, 40, low, H);
    upright(x1 - 20, 40, 40, low, H);
    fill(x0 + 40, x1 - 40);
    const h = gate.hinge === 'start' ? x0 : x1;
    // A leaf on the post and one on the gate, either side of the spring barrel.
    for (const y of [low + 185, H - 260]) {
      out.rubber.push(rod(h, z + 32, y - 48, y + 48, 24));
      for (const way of [-1, 1]) {
        const [a, b] = way < 0 ? [h - 50, h - 6] : [h + 6, h + 50];
        out.rubber.push(box(a, b, y - 34, y + 34, z + 20, z + 27));
        for (const q of [-20, 20]) out.steel.push(disc(h + way * 34, y + q, z + 27, z + 30, 11));
      }
    }
  };
  /** The top and bottom of a gate's frame. */
  const gateRails = (x0: number, x1: number) => {
    for (const y of [low, H - 40]) metal(sweep(rect(z - 20, z + 20, y, y + 40), x0, x1));
  };
  /** The latch on a pool gate, `off` out from the middle of its post. The release stands well above the top, out of a child's reach. */
  const poolLatch = (gate: Gate, off: number) => {
    const way = gate.hinge === 'start' ? -1 : 1;
    const x = way < 0 ? gate.x1 + HALF : gate.x0 - HALF;
    const [a, b] = [x + way * (HALF + GATE_CLEAR), x + way * (HALF + 58)].sort((m, n) => m - n);
    out.rubber.push(box(x - 14, x + 14, H - 260, H + 190, z + off, z + off + 30), rod(x, z + off + 15, H + 190, H + 262, 18), rod(x, z + off + 15, H + 262, H + 290, 34));
    // The catch, on the gate.
    out.rubber.push(box(a, b, H - 235, H - 165, z + 20, z + 44), box(Math.min(a, x), Math.max(b, x), H - 210, H - 190, z + 30, z + 44));
  };
  /** The gate in a balustrade range: its own bars or glass, in a frame. */
  const matchingGate = (inside: (x0: number, x1: number) => void) => {
    if (!s.gate) return;
    hangGate(s.gate, (x0, x1) => {
      gateRails(x0, x1);
      inside(x0, x1);
    });
    if (!pool) return;
    // Clear of the top rail, which is wider than the post, on a block at the post.
    poolLatch(s.gate, 33);
    const x = s.gate.hinge === 'start' ? s.gate.x1 + HALF : s.gate.x0 - HALF;
    out.rubber.push(box(x - 12, x + 12, H - 250, H - 60, z + 20, z + 33));
  };

  switch (style.build) {
    case 'balusters': {
      if (extreme) {
        posts(H - 45, DEEP);
        cap();
        for (const b of s.bays) {
          between(b, rect(z - 25, z + 25, 60, 100));
          for (const x of evenBars(b.x1 - b.x0 - style.postMm, 19)) upright(b.x0 + HALF + x, 19, 19, 96, H - 44);
        }
        break;
      }
      posts(H - 34, 20);
      cap();
      const windsor = style.id === 'windsor';
      const top = windsor ? H - 37 - 99 : H - 34;
      for (const b of s.bays) {
        between(b, rect(z - 18, z + 18, 68, 96));
        if (windsor) between(b, rect(z - 18, z + 18, top - 28, top));
        for (const x of punchedBars(b.x1 - b.x0 - style.postMm)) upright(b.x0 + HALF + x, 16, 19, 92, windsor ? top - 24 : top);
      }
      matchingGate((x0, x1) => {
        if (windsor) metal(sweep(rect(z - 18, z + 18, top - 28, top), x0, x1));
        for (const x of evenBars(x1 - x0, 16)) upright(x0 + x, 16, 19, low + 36, windsor ? top - 24 : H - 36);
      });
      break;
    }
    case 'flatfins': {
      posts(H - 34, 20);
      cap();
      for (const b of s.bays) {
        between(b, rect(z - 21, z + 21, 75, 100));
        for (const x of evenBars(b.x1 - b.x0 - style.postMm, 16)) upright(b.x0 + HALF + x, 16, 40, 96, H - 34);
      }
      matchingGate((x0, x1) => {
        for (const x of evenBars(x1 - x0, 16)) upright(x0 + x, 16, 40, low + 36, H - 36);
      });
      break;
    }
    case 'slats': {
      posts(H - 34, HALF);
      cap();
      const bottom = 80;
      const pitch = 62;
      const n = Math.floor((H - 37 - 40 - bottom + 12) / pitch);
      for (const b of s.bays) for (let i = 0; i < n; i++) between(b, rect(z - 8, z + 8, bottom + i * pitch, bottom + i * pitch + 50));
      break;
    }
    case 'framedglass': {
      const avon = style.id === 'avon';
      const spectra = style.id === 'spectra';
      if (style.id === 'vetro') {
        // The glass sits in the posts and there is nothing over it.
        posts(H, HALF);
        for (const b of s.bays) {
          pane(b.x0 + HALF, b.x1 - HALF, side ? 20 : 60, H - 15, GLASS.points);
          seals(b, side ? 20 : 60, H - 15, GLASS.points);
        }
        break;
      }
      if (extreme) {
        posts(H - 45, DEEP);
        cap();
        for (const b of s.bays) {
          between(b, rect(z - 25, z + 25, 60, 100));
          pane(b.x0 + HALF, b.x1 - HALF, 96, H - 42, GLASS.points);
          seals(b, 100, H - 45, GLASS.points);
        }
        break;
      }
      posts(H - 34, avon ? 20 : HALF);
      cap();
      if (!spectra) for (const b of s.bays) between(b, rect(z - 26, z + 26, H - 48, H - 36));
      for (const b of s.bays) {
        if (avon) {
          between(b, rect(z - 18, z + 18, 88, 116));
          const [x0, x1] = [b.x0 + HALF + AVON_GAP, b.x1 - HALF - AVON_GAP];
          pane(x0, x1, 109, H - 41, GLASS.framed);
          // The seals run along the rails, over the bottom one and under the top one.
          for (const [y0, y1] of [[116, 120], [H - 52, H - 48]]) for (const q of [-GLASS.framed / 2 - 4, GLASS.framed / 2]) out.rubber.push(...bit(x0, x1, y0, y1, z + q, z + q + 4));
          continue;
        }
        const [low, high] = [88, spectra ? H - 37 - 90 : H - 40];
        pane(b.x0 + HALF, b.x1 - HALF, low, high, GLASS.framed);
        seals(b, low, high, GLASS.framed);
      }
      // Glass on all four edges, or stopping where the glass beside it does.
      matchingGate((x0, x1) => pane(x0, x1, low + 40, spectra ? H - 37 - 90 : H - 40, GLASS.framed));
      break;
    }
    case 'channel': {
      line(rect(0, 70, -150, 0));
      // The cover's shadow line, just under the top.
      line(rect(70, 72, -146, -12));
      for (const b of s.bays) pane(b.x0, b.x1, -4, d.rail ? H - 8 : H, GLASS.channel);
      if (d.rail) line(rail(z, 25, H - 21, 21, 3));
      break;
    }
    case 'points': {
      for (const b of s.bays) {
        pane(b.x0, b.x1, -190, d.rail ? H - 8 : H, GLASS.points);
        for (const x of pointsFor(b)) for (const y of [-60, -140]) metal(disc(x, y + pitch(x), 0, z - GLASS.points / 2, 50), disc(x, y + pitch(x), z + GLASS.points / 2, z + GLASS.points / 2 + 12, 50));
      }
      if (d.rail) line(rail(z, 25, H - 21, 21, 3));
      break;
    }
    case 'miniposts': {
      for (const p of s.posts) {
        const y = side ? 130 : 172;
        const slot = side ? 20 : 60;
        const [back, front, low] = side ? [-z, 27, -170] : [-27, 27, 0];
        const g = GLASS.miniposts / 2 + 3;
        const outline: [number, number][] = [
          [front, low],
          [front, y - 20],
          [front - 9, y],
          [g, y],
          [g, slot],
          [-g, slot],
          [-g, y],
          [-18, y],
          [-27, y - 20],
          [-27, side ? -4 : low],
          ...(side
            ? ([
                [back, -4],
                [back, low],
              ] as [number, number][])
            : []),
        ];
        metal(
          ...run(
            outline.map(([q, h]) => [q + z, h]),
            p.x - 25,
            p.x + 25
          )
        );
        // The rubber the glass is clamped in, just proud of the metal.
        for (const [a, b] of [
          [GLASS.miniposts / 2, g],
          [-g, -GLASS.miniposts / 2],
        ])
          out.rubber.push(...bit(p.x - 27, p.x + 27, slot, y + 2, z + a, z + b));
        if (!side) footPlate(p.x);
        else for (const f of held.fasteners) for (const [x, mm] of f.at) out.steel.push(...fastener(f.head, f.size, p.x + x, pitch(p.x) - mm, z + 27, 'out'));
      }
      const bottom = side ? 24 : 64;
      for (const b of s.bays) pane(b.x0, b.x1, bottom, d.rail ? H - 8 : H, GLASS.miniposts);
      if (d.rail) line(rail(z, 25, H - 21, 21, 3));
      if (s.gate) {
        const { x0, x1, hinge } = s.gate;
        pane(x0 + 10, x1 - 10, bottom, H, GLASS.miniposts);
        const [h, k] = hinge === 'start' ? [x0, x1] : [x1, x0];
        for (const y of [250, H - 250]) out.onGlass.push(box(h - 55, h + 55, y - 35, y + 35, z - 18, z + 18), rod(h, z + 14, y - 45, y + 45, 22));
        out.onGlass.push(box(k - 60, k + 45, H - 190, H - 130, z - 20, z + 20), rod(k + (hinge === 'start' ? -25 : 25), z, H - 190, H - 95, 26));
      }
      break;
    }
    case 'fins': {
      line(rail(z, 50, H - 16, 16, 2));
      line(rect(z - 22, z + 22, H - 23, H - 16));
      // Side fixed fins run down over the channel on the deck face, 164 below the deck (Portal).
      if (side) line(rect(0, 26, -176, 0));
      const base = side ? undefined : held.plate;
      if (base) line(rect(z - base.acrossMm / 2, z + base.acrossMm / 2, 10, 10 + base.thickMm));
      for (const b of s.bays) {
        const fins = finCentres(s, b);
        for (const x of fins) upright(x, 12, 40, side ? -164 : 22, H - 20);
        if (!base) continue;
        // Held down in the first two gaps at each end, then every second one, or every third for the tallest.
        const every = d.heightMm >= 1200 ? 3 : 2;
        for (let i = 0; i < fins.length - 1; i++) {
          const inEnd = Math.min(i, fins.length - 2 - i);
          if (inEnd > 1 && i % every) continue;
          const x = (fins[i] + fins[i + 1]) / 2;
          const lean = pitch(x);
          out.rubber.push(...bit(x - 20, x + 20, 0, 10, z - base.acrossMm / 2 + 2, z + base.acrossMm / 2 - 2));
          for (const f of held.fasteners) for (const [, q] of f.at) out.steel.push(...fastener(f.head, f.size, x, 10 + base.thickMm + lean, z + q, 'up'));
        }
      }
      break;
    }
    case 'fence': {
      for (const p of s.posts) {
        if (p.shared) continue;
        const latch = pool && s.gate && p.kind === 'gate' && p.x > s.gate.x0 === (s.gate.hinge === 'start');
        const top = H + (latch ? 90 : 15) + pitch(p.x);
        const y = foot(p.x);
        metal(
          box(p.x - HALF, p.x + HALF, held.footingMm ? -60 : onSlope(p.x) ? y - Math.abs(slope) * HALF : y, top, z - HALF, z + HALF),
          box(p.x - HALF - 3, p.x + HALF + 3, top, top + 8, z - HALF - 3, z + HALF + 3),
          taper(p.x, z, top + 8, top + 8 + style.postMm * 0.2, style.postMm + 6, 6)
        );
        if (held.footingMm) out.concrete.push(rod(p.x, z, -60, 8, held.footingMm, 48));
        else footPlate(p.x);
        if (latch) poolLatch(s.gate!, HALF);
      }
      for (const b of s.bays) {
        fencePanel(style.panel!, b.x0 + HALF, b.x1 - HALF, low, H);
        // A bracket on the post round each rail, with a screw under it.
        if (style.panel!.kind === 'bars')
          for (const r of style.panel!.rails) {
            const y = r.from === 'bottom' ? low + r.mm : H - r.mm - r.high;
            for (const [x, way] of [
              [b.x0 + HALF, 1],
              [b.x1 - HALF, -1],
            ]) {
              const [a, c] = way > 0 ? [x, x + 24] : [x - 24, x];
              metal(...bit(a, c, y - 3, y + r.high + 3, z - r.deep / 2 - 3, z + r.deep / 2 + 3));
              const [e, f] = way > 0 ? [x, x + 4] : [x - 4, x];
              metal(...bit(e, f, y - 26, y, z - r.deep / 2 - 3, z + r.deep / 2 + 3));
              out.steel.push(disc(x + way * 12, y + r.high / 2 + pitch(x + way * 12), z + r.deep / 2 + 3, z + r.deep / 2 + 6, 10));
            }
          }
      }
      if (s.gate) {
        hangGate(s.gate, (x0, x1) => {
          // Slats and boards have no rails of their own to frame the gate.
          if (style.panel!.kind === 'bars') return fencePanel(style.panel!, x0, x1, low, H);
          gateRails(x0, x1);
          fencePanel(style.panel!, x0, x1, low + 40, H - 40);
        });
        const k = s.gate.hinge === 'start' ? s.gate.x1 - GATE_CLEAR : s.gate.x0 + GATE_CLEAR;
        if (!pool) metal(box(k - 45, k + 45, H * 0.55, H * 0.55 + 60, z + 20, z + 45));
      }
      break;
    }
  }

  /** What fills an opening, or a gate, from `y0` to `y1`. */
  function fencePanel(panel: FencePanel, x0: number, x1: number, y0: number, y1: number) {
    const fill = style.finishes === 'composite' ? out.board : out.metal;
    if (panel.kind === 'bars') {
      for (const r of panel.rails) {
        const y = r.from === 'bottom' ? y0 + r.mm : y1 - r.mm - r.high;
        metal(...run(rect(z - r.deep / 2, z + r.deep / 2, y, y + r.high), x0, x1));
      }
      for (const b of repeated(panel.bars, x1 - x0, panel.gap)) {
        const top = panel.through ? y1 - (b.down ?? 0) - (panel.spiked ? 45 : 0) : y1 - 4;
        upright(x0 + b.x, b.wide, panel.deep, panel.through ? y0 : y0 + 4, top);
        if (panel.spiked) metal(point(x0 + b.x, z, top + pitch(x0 + b.x), top + 45 + pitch(x0 + b.x), b.wide));
      }
      return;
    }
    const slats = (from: number, to: number, high: number, gap: number) => {
      const n = Math.max(1, Math.round((to - from + gap) / (high + gap)));
      // Whole slats at the range's own gap, hung from the top. What is left over is under the bottom one.
      for (let i = 0; i < n; i++) {
        const y = to - (i + 1) * high - i * gap;
        if (y >= from - high / 2) fill.push(...run(rect(z - 10, z + 10, Math.max(y, from), y + high), x0, x1));
      }
    };
    if (panel.kind === 'slats') {
      slats(y0, y1, panel.high, panel.gap);
      return;
    }
    const open = panel.slatsOnTop;
    const top = open ? y1 - open.count * (open.high + open.gap) : y1;
    if (open) slats(top + open.gap, y1, open.high, open.gap);
    // A thin sheet behind, so the lines between the boards are shadows and not gaps.
    const back = panel.deep * 0.35;
    fill.push(...run(rect(z - back, z + back, y0, top), x0, x1));
    const [from, to] = panel.upright ? [x0, x1] : [y0, top];
    const boards = Math.max(1, Math.round((to - from) / panel.high));
    const strips = boards * ((panel.grooves ?? 0) + 1);
    const wide = (to - from) / strips;
    for (let i = 0; i < strips; i++) {
      const a = from + i * wide + 2;
      const b = from + (i + 1) * wide - 2;
      fill.push(...(panel.upright ? bit(a, b, y0, top, z - panel.deep / 2, z + panel.deep / 2) : run(rect(z - panel.deep / 2, z + panel.deep / 2, a, b), x0, x1)));
    }
  }

  return out;
}

/** Bars of one or more widths in turn across an opening, with the same gap all the way and none over `most`. */
export function repeated(bars: readonly { wide: number; down?: number }[], clear: number, most: number): { x: number; wide: number; down?: number }[] {
  let n = 0;
  let solid = 0;
  while (clear - solid > (n + 1) * most + 1e-6) solid += bars[n++ % bars.length].wide;
  const gap = (clear - solid) / (n + 1);
  let x = 0;
  return Array.from({ length: n }, (_, i) => {
    const bar = bars[i % bars.length];
    x += gap + bar.wide;
    return { ...bar, x: x - bar.wide / 2 };
  });
}
