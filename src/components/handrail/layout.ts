import { onWall, type Flight, type Geometry, type HandrailDesign } from "@/data/handrail";

/** A point on a rail or a stair: along the wall from the bottom of the stair, then up from the bottom floor, mm. */
export type Along = [along: number, up: number];

/** The pitch line under each separate rail, with the level parts at its ends and on a landing. */
export function railLines(g: Geometry): Along[][] {
  const over = (f: Flight): Along[] => [
    [f.x, f.y],
    [f.x + f.L, f.y + f.R],
  ];
  const withEnds = (points: Along[]): Along[] => {
    const [first, last] = [points[0], points[points.length - 1]];
    return g.ext ? [[first[0] - g.ext, first[1]], ...points, [last[0] + g.ext, last[1]]] : points;
  };
  return g.rails.length < g.flights.length ? [withEnds(g.flights.flatMap(over))] : g.flights.map((f) => withEnds(over(f)));
}

/** Where the wall turns at the landing, along the wall. */
export function folds(g: Geometry): number[] {
  let x = g.flights[0].L;
  return g.sides.slice(0, -1).map((side) => (x += side));
}

/** Height of the pitch line. */
export function pitchAt(g: Geometry, x: number): number {
  let y = 0;
  for (const f of g.flights) if (x >= f.x) y = f.y + (f.L ? (f.R * Math.min(x - f.x, f.L)) / f.L : 0);
  return y;
}

/** Height of the step, landing or floor. */
export function surfaceAt(g: Geometry, x: number): number {
  let y = 0;
  for (const f of g.flights) {
    if (x < f.x) break;
    y = f.y + (x >= f.x + f.L ? f.R : f.steps ? Math.floor((x - f.x) / f.steps.g) * f.steps.r : 0);
  }
  return y;
}

/** Where each wall bracket holds the rail: the point on the pitch line under it, and the angle of the rail there. */
export function bracketSpots(d: HandrailDesign, g: Geometry): { x: number; y: number; angle: number }[] {
  if (!onWall(d)) return [];
  return railLines(g).flatMap((line, which) => {
    const legs = line.slice(1).map((p, i) => ({ from: line[i], to: p, long: Math.hypot(p[0] - line[i][0], p[1] - line[i][1]) }));
    const total = legs.reduce((t, leg) => t + leg.long, 0);
    const n = Math.max(2, g.brackets[which]);
    const inset = Math.min(150, total / 8);
    // Joints, bends and corners, along the rail. A bracket stands clear of each.
    const along = (x: number) => {
      let sum = 0;
      for (const leg of legs) {
        if (x <= leg.to[0]) return sum + (leg.long * (x - leg.from[0])) / (leg.to[0] - leg.from[0]);
        sum += leg.long;
      }
      return sum;
    };
    const corners = folds(g).filter((x) => x > line[0][0] && x < line[line.length - 1][0]);
    const joints = [...line.slice(1, -1).map(([x]) => x), ...corners].map(along);
    return Array.from({ length: n }, (_, i) => {
      let at = inset + ((total - 2 * inset) * i) / (n - 1);
      const near = joints.find((joint) => Math.abs(joint - at) < 170);
      if (near !== undefined) at = near + (at < near ? -170 : 170);
      let leg = legs[0];
      for (const next of legs) {
        leg = next;
        if (at <= next.long || next === legs[legs.length - 1]) break;
        at -= next.long;
      }
      const t = Math.min(1, at / leg.long);
      return {
        x: leg.from[0] + (leg.to[0] - leg.from[0]) * t,
        y: leg.from[1] + (leg.to[1] - leg.from[1]) * t,
        angle: Math.atan2(leg.to[1] - leg.from[1], leg.to[0] - leg.from[0]),
      };
    });
  });
}
