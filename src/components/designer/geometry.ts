/** Solid shapes for the 3D view, in mm along a side: x along, y up, z outwards. Scaled to metres. */
import { BufferAttribute, BufferGeometry, CylinderGeometry, ShapeUtils, Vector2 } from "three";

const M = 0.001;
type Edge = number | ((z: number) => number);
const at = (e: Edge, z: number) => (typeof e === "number" ? e : e(z));

/**
 * A section swept along x. `profile` is [z, y] points anticlockwise with z to the right. Ends can
 * be cut on a mitre by passing x as a function of z, and `slope` tips it down a stair.
 */
export function sweep(profile: [number, number][], xa: Edge, xb: Edge, slope = 0): BufferGeometry {
  const out: number[] = [];
  const v = (x: number, [z, y]: [number, number]) => out.push(x * M, (y + slope * x) * M, z * M);
  const n = profile.length;
  for (let i = 0; i < n; i++) {
    const p = profile[i];
    const q = profile[(i + 1) % n];
    const [pa, pb, qa, qb] = [at(xa, p[0]), at(xb, p[0]), at(xa, q[0]), at(xb, q[0])];
    v(pa, p); v(pb, p); v(qb, q);
    v(pa, p); v(qb, q); v(qa, q);
  }
  for (const [a, b, c] of ShapeUtils.triangulateShape(profile.map(([z, y]) => new Vector2(z, y)), [])) {
    const [p, q, r] = [profile[a], profile[b], profile[c]];
    v(at(xa, p[0]), p); v(at(xa, q[0]), q); v(at(xa, r[0]), r);
    v(at(xb, p[0]), p); v(at(xb, r[0]), r); v(at(xb, q[0]), q);
  }
  const g = new BufferGeometry();
  g.setAttribute("position", new BufferAttribute(new Float32Array(out), 3));
  g.computeVertexNormals();
  return g;
}

export const rect = (z0: number, z1: number, y0: number, y1: number): [number, number][] => [[z0, y0], [z1, y0], [z1, y1], [z0, y1]];

/** A rectangle with its corners taken off, so rails catch the light along their edges. */
export function rail(z: number, wide: number, y0: number, high: number, c = 4): [number, number][] {
  const a = z - wide / 2;
  const b = z + wide / 2;
  const t = y0 + high;
  return [[a + c, y0], [b - c, y0], [b, y0 + c], [b, t - c], [b - c, t], [a + c, t], [a, t - c], [a, y0 + c]];
}

export const box = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, slope = 0) => sweep(rect(z0, z1, y0, y1), x0, x1, slope);

/** A round bar standing square to the glass or the deck face. */
export function disc(x: number, y: number, z0: number, z1: number, dia: number): BufferGeometry {
  const g = new CylinderGeometry((dia / 2) * M, (dia / 2) * M, (z1 - z0) * M, 24).toNonIndexed();
  g.rotateX(Math.PI / 2);
  g.translate(x * M, y * M, ((z0 + z1) / 2) * M);
  g.deleteAttribute("uv");
  return g;
}

/** A round bar standing up. */
export function rod(x: number, z: number, y0: number, y1: number, dia: number): BufferGeometry {
  const g = new CylinderGeometry((dia / 2) * M, (dia / 2) * M, (y1 - y0) * M, 16).toNonIndexed();
  g.translate(x * M, ((y0 + y1) / 2) * M, z * M);
  g.deleteAttribute("uv");
  return g;
}
