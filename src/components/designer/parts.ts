/**
 * Builds one side of a design as solids: metal, glass and glass edges. Sizes are the real sections:
 * Unex rails, posts, balusters and fins (Portal: src/designer/profiles.ts), so the 3D view is to
 * scale. Fence rails and bars, mini posts, hinges and latches are drawn by eye from the photos.
 */
import type { BufferGeometry } from "three";
import type { Design } from "@/data/designer/design";
import { evenBars, finCentres, pointsFor, POST_MM, punchedBars, type Layout, type SideLayout, type Span } from "@/data/designer/layout";
import { box, disc, rail, rect, rod, sweep } from "./geometry";

export interface Parts {
  metal: BufferGeometry[];
  glass: BufferGeometry[];
  edge: BufferGeometry[];
}

const HALF = POST_MM / 2;
/** Glass thickness drawn, mm. */
const GLASS = { framed: 8, channel: 13.5, points: 12, miniposts: 12 };

export function buildSide(l: Layout, s: SideLayout, d: Design): Parts {
  const out: Parts = { metal: [], glass: [], edge: [] };
  const { style } = l;
  const H = d.heightMm;
  const { z, slope } = s;
  const side = d.fixing === "side";
  const metal = (...g: BufferGeometry[]) => out.metal.push(...g);

  /**
   * Line ends for a rail: mitred where the side meets another, square at a free end or a gate. Where
   * stairs run square off a side, its rail runs on to cover the corner and the stair rail butts into it.
   */
  const ends = (r: Span): [(q: number) => number, (q: number) => number] => {
    const first = s.joined0 && r === s.rails[0];
    const last = s.joined1 && r === s.rails[s.rails.length - 1];
    const over = { through: 32, butts: -32 };
    return [
      (q) => r.x0 - (!first ? 0 : s.meet0 ? over[s.meet0] : (q - z) * s.tan0),
      (q) => r.x1 + (!last ? 0 : s.meet1 ? over[s.meet1] : (q - z) * s.tan1),
    ];
  };
  const along = (profile: [number, number][], r: Span) => sweep(profile, ...ends(r), slope);
  const line = (profile: [number, number][]) => s.rails.forEach((r) => metal(along(profile, r)));

  /** A pane with green edges. */
  const pane = (x0: number, x1: number, y0: number, y1: number, thick: number, tip = slope) => {
    const [a, b] = [z - thick / 2, z + thick / 2];
    out.glass.push(box(x0, x1, y0, y1, a, b, tip));
    const e = 5;
    out.edge.push(box(x0, x1, y1 - e, y1 + 0.5, a, b, tip), box(x0, x1, y0, y0 + e, a, b, tip), box(x0 - 0.5, x0 + e, y0, y1, a, b, tip), box(x1 - e, x1 + 0.5, y0, y1, a, b, tip));
  };

  /** What a post stands on: the deck, or the tread under it. */
  const foot = (x: number) => {
    if (!s.stair) return 0;
    const fromTop = slope < 0 ? x : s.lengthMm - x;
    const tread = Math.max(0, Math.min(s.stair.steps - 1, Math.ceil(fromTop / s.stair.goingMm - 1e-6)));
    return -tread * s.stair.riseMm - s.y0;
  };
  const posts = (top: number, zHalf: number) => {
    for (const p of s.posts) {
      if (p.shared) continue;
      const head = top + slope * p.x;
      if (side) {
        metal(box(p.x - HALF, p.x + HALF, -200 + slope * p.x, head, z - zHalf, z + zHalf));
        continue;
      }
      const y = foot(p.x);
      metal(box(p.x - HALF, p.x + HALF, y, head, z - zHalf, z + zHalf));
      metal(box(p.x - 45, p.x + 45, y, y + 12, z - 45, z + 45));
    }
  };
  /** A rail between two posts, cut plumb at the post faces. */
  const between = (b: Span, profile: [number, number][]) => metal(sweep(profile, b.x0 + HALF, b.x1 - HALF, slope));
  const cap = () => {
    line(rail(z, 64, H - 30, 30));
    line(rect(z - 27, z + 27, H - 37, H - 30));
  };
  const upright = (x: number, wide: number, deep: number, y0: number, y1: number, zc = z) => metal(box(x - wide / 2, x + wide / 2, y0, y1, zc - deep / 2, zc + deep / 2, slope));

  switch (style.build) {
    case "balusters": {
      posts(H - 34, 20);
      cap();
      const windsor = style.id === "windsor";
      const top = windsor ? H - 37 - 99 : H - 34;
      for (const b of s.bays) {
        between(b, rect(z - 18, z + 18, 68, 96));
        if (windsor) between(b, rect(z - 18, z + 18, top - 28, top));
        for (const x of punchedBars(b.x1 - b.x0 - POST_MM)) upright(b.x0 + HALF + x, 16, 19, 92, windsor ? top - 24 : top);
      }
      break;
    }
    case "flatfins": {
      posts(H - 34, 20);
      cap();
      for (const b of s.bays) {
        between(b, rect(z - 21, z + 21, 75, 100));
        for (const x of evenBars(b.x1 - b.x0 - POST_MM, 16)) upright(b.x0 + HALF + x, 16, 40, 96, H - 34);
      }
      break;
    }
    case "slats": {
      posts(H - 34, HALF);
      cap();
      const bottom = 80;
      const pitch = 62;
      const n = Math.floor((H - 37 - 40 - bottom + 12) / pitch);
      for (const b of s.bays) for (let i = 0; i < n; i++) between(b, rect(z - 8, z + 8, bottom + i * pitch, bottom + i * pitch + 50));
      break;
    }
    case "framedglass": {
      const avon = style.id === "avon";
      const spectra = style.id === "spectra";
      posts(H - 34, avon ? 20 : HALF);
      cap();
      if (!spectra) for (const b of s.bays) between(b, rect(z - 26, z + 26, H - 48, H - 36));
      for (const b of s.bays) {
        if (avon) between(b, rect(z - 18, z + 18, 88, 116));
        pane(b.x0 + HALF, b.x1 - HALF, avon ? 109 : 88, spectra ? H - 37 - 90 : H - 40, GLASS.framed);
      }
      break;
    }
    case "channel": {
      line(rect(0, 70, -150, 0));
      // The cover's shadow line, just under the top.
      line(rect(70, 72, -146, -12));
      for (const b of s.bays) pane(b.x0, b.x1, -4, d.rail ? H - 8 : H, GLASS.channel);
      if (d.rail) line(rail(z, 25, H - 21, 21, 3));
      break;
    }
    case "points": {
      for (const b of s.bays) {
        pane(b.x0, b.x1, -190, d.rail ? H - 8 : H, GLASS.points);
        for (const x of pointsFor(b)) for (const y of [-60, -140]) metal(disc(x, y, 0, z - GLASS.points / 2, 50), disc(x, y, z + GLASS.points / 2, z + GLASS.points / 2 + 12, 50));
      }
      if (d.rail) line(rail(z, 25, H - 21, 21, 3));
      break;
    }
    case "miniposts": {
      for (const p of s.posts) {
        const y = side ? 130 : 172;
        const slot = side ? 20 : 60;
        const [back, front, low] = side ? [-z, 27, -170] : [-27, 27, 0];
        const g = GLASS.miniposts / 2 + 1;
        const outline: [number, number][] = [[front, low], [front, y - 20], [front - 9, y], [g, y], [g, slot], [-g, slot], [-g, y], [-18, y], [-27, y - 20], [-27, side ? -4 : low], ...(side ? ([[back, -4], [back, low]] as [number, number][]) : [])];
        metal(sweep(outline.map(([q, h]) => [q + z, h]), p.x - 25, p.x + 25));
        if (!side) metal(box(p.x - 50, p.x + 50, 0, 14, z - 50, z + 50));
      }
      const bottom = side ? 24 : 64;
      for (const b of s.bays) pane(b.x0, b.x1, bottom, d.rail ? H - 8 : H, GLASS.miniposts);
      if (d.rail) line(rail(z, 25, H - 21, 21, 3));
      if (s.gate) {
        const { x0, x1, hinge } = s.gate;
        pane(x0 + 10, x1 - 10, bottom, H, GLASS.miniposts);
        const [h, k] = hinge === "start" ? [x0, x1] : [x1, x0];
        for (const y of [250, H - 250]) metal(box(h - 55, h + 55, y - 35, y + 35, z - 18, z + 18), rod(h, z + 14, y - 45, y + 45, 22));
        metal(box(k - 60, k + 45, H - 190, H - 130, z - 20, z + 20), rod(k + (hinge === "start" ? -25 : 25), z, H - 190, H - 95, 26));
      }
      break;
    }
    case "fins": {
      line(rail(z, 50, H - 16, 16, 2));
      line(rect(z - 22, z + 22, H - 23, H - 16));
      // Side fixed fins run down over the channel on the deck face, 164 below the deck (Portal).
      if (side) line(rect(0, 26, -176, 0));
      else line(rect(z - 37.5, z + 37.5, 10, 22));
      for (const b of s.bays) for (const x of finCentres(l, b)) upright(x, 12, 40, side ? -164 : 22, H - 20);
      break;
    }
    case "fence": {
      for (const p of s.posts) {
        if (p.shared) continue;
        const latch = s.gate && p.kind === "gate" && Math.abs(p.x - (s.gate.hinge === "start" ? s.gate.x1 : s.gate.x0)) < 1;
        const top = H + (latch ? 90 : 15);
        metal(box(p.x - HALF, p.x + HALF, d.surface === "lawn" ? -60 : 0, top, z - HALF, z + HALF), box(p.x - 28, p.x + 28, top, top + 9, z - 28, z + 28));
        if (d.surface !== "lawn") metal(box(p.x - 50, p.x + 50, 0, 10, z - 50, z + 50));
        // The latch release stands well above the post, out of a child's reach.
        if (latch) metal(box(p.x - 14, p.x + 14, H - 260, H + 190, z + HALF, z + HALF + 30), rod(p.x, z + HALF + 15, H + 190, H + 290, 24));
      }
      for (const b of s.bays) fencePanel(b.x0 + HALF, b.x1 - HALF);
      if (s.gate) {
        const x0 = s.gate.x0 + HALF + 14;
        const x1 = s.gate.x1 - HALF - 14;
        upright(x0 + 15, 30, 26, 75, H);
        upright(x1 - 15, 30, 26, 75, H);
        fencePanel(x0 + 30, x1 - 30);
        const h = s.gate.hinge === "start" ? x0 : x1;
        for (const y of [260, H - 260]) metal(box(h - 26, h + 26, y - 40, y + 40, z + 14, z + 32));
      }
      break;
    }
  }

  function fencePanel(x0: number, x1: number) {
    const id = style.id.replace("pool-", "");
    const bar = (y: number, high = 25) => metal(sweep(rect(z - 16, z + 16, y, y + high), x0, x1));
    const xs = evenBars(x1 - x0, id === "modepanel-arc" ? 20 : 16, 96).map((x) => x0 + x);
    const bars = (y0: number, y1: number) => xs.forEach((x) => upright(x, 16, 16, y0, y1));
    if (id === "vecta") {
      bar(75); bar(H - 150); bars(80, H);
    } else if (id === "polo") {
      bar(75); bar(H - 175); bar(H - 25); bars(80, H - 5);
    } else if (id === "axis") {
      bar(95); bar(H - 60); bars(55, H);
    } else if (id === "modepanel-arc") {
      bar(150, 30); bar(H - 170, 30);
      xs.forEach((x) => upright(x, 20, 40, 60, H));
    } else {
      bar(75); bar(H - 25); bars(80, H - 5);
    }
  }

  return out;
}
