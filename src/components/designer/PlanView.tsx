import { useMemo } from "react";
import type { Design } from "@/data/designer/design";
import { metresText } from "@/data/designer/design";
import { layout, type Pt, type SideLayout } from "@/data/designer/layout";
import { REST_NAME } from "@/data/designer/summary";
import { boundsOf } from "./plan";

/** Room round the drawing for the labels, in pixels. */
const MARGIN = { x: 88, y: 34 };

interface Props {
  design: Design;
  /** The space it is drawn in, in pixels. Text and lines keep the same size on screen whatever the job measures. */
  width: number;
  height: number;
  active?: string;
  onPickSide?: (key: string) => void;
}

/** From above, to scale. Also the drawing that goes with the enquiry, so it uses plain SVG attributes only. */
const PlanView = ({ design, width, height, active, onPickSide }: Props) => {
  const l = useMemo(() => layout(design), [design]);
  const pool = design.project === "pool";
  const at = (s: SideLayout, x: number, z: number): Pt => ({
    x: s.from.x + Math.cos(s.angle) * x + Math.sin(s.angle) * z,
    y: s.from.y + Math.sin(s.angle) * x - Math.cos(s.angle) * z,
  });
  const ends = l.sides.flatMap((s) => [s.from, s.to, at(s, s.lengthMm / 2, 0), ...(s.stair ? [at(s, 0, -s.stair.widthMm), at(s, s.lengthMm, -s.stair.widthMm)] : [])]);
  const b = boundsOf([...l.area, ...ends]);
  const wide = Math.max(b.x1 - b.x0, 1000);
  const deep = Math.max(b.y1 - b.y0, 500);
  const pixel = 1 / Math.max(0.001, Math.min((width - 2 * MARGIN.x) / wide, (height - 2 * MARGIN.y) / deep));
  /** Drawing unit: 5 pixels, in mm. */
  const u = 5 * pixel;
  const view = { w: width * pixel, h: height * pixel };
  const p = (q: Pt) => `${q.x.toFixed(1)},${(-q.y).toFixed(1)}`;
  const poly = (...pts: Pt[]) => pts.map(p).join(" ");
  const metal = design.colour === "White" || design.colour === "Titania" ? "#7b8187" : "#1f2326";
  const glassy = l.style.group === "Glass";
  const thick = Math.max(24, u * 0.6);

  // Each label sits outside its line, or inside when a gate swings out there or another label has the spot.
  const labelAt: Pt[] = [];
  for (const s of l.sides) {
    const clear = u * (4 + 5.4 * Math.abs(Math.sin(s.angle)));
    const out = at(s, s.lengthMm / 2, s.stair ? -s.stair.widthMm - clear : s.gate ? -clear : clear);
    const back = at(s, s.lengthMm / 2, s.stair || s.gate ? clear * 1.4 : -clear);
    const taken = labelAt.some((q) => Math.abs(q.x - out.x) < u * 15 && Math.abs(q.y - out.y) < u * 4.4);
    labelAt.push(taken ? back : out);
  }

  const lengthOf = (w: { from: Pt; to: Pt }) => Math.hypot(w.to.x - w.from.x, w.to.y - w.from.y);
  const mainWall = l.walls.reduce((best, w, i) => (lengthOf(w) > lengthOf(l.walls[best]) + 1 ? i : best), 0);
  /** What stands on a side: posts, and the glass or bars between them. The far stair rail is a metre in from the near one. */
  const drawn = (s: SideLayout, inside = 0) => {
    const q = (x: number, z: number) => at(s, x, z - inside);
    const strip = (x0: number, x1: number, wide: number) => poly(q(x0, s.z - wide / 2), q(x1, s.z - wide / 2), q(x1, s.z + wide / 2), q(x0, s.z + wide / 2));
    return (
      <>
        {l.style.build === "fins"
          ? s.rails.map((r, i) => <polygon key={`r${i}`} points={strip(r.x0, r.x1, thick)} fill={metal} />)
          : s.bays.map((b, i) => <polygon key={`b${i}`} points={strip(b.x0, b.x1, thick * 0.7)} fill={glassy ? "#7fb5ab" : metal} />)}
        {s.posts.map((post, i) => {
          const c = q(post.x, s.z);
          const w = Math.max(50, u * 1.15);
          return <rect key={`p${i}`} x={c.x - w / 2} y={-c.y - w / 2} width={w} height={w} fill={metal} transform={`rotate(${(-s.angle * 180) / Math.PI} ${c.x} ${-c.y})`} />;
        })}
      </>
    );
  };

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={width}
      height={height}
      viewBox={`${(b.x0 + b.x1 - view.w) / 2} ${-(b.y0 + b.y1 + view.h) / 2} ${view.w} ${view.h}`}
      role="img"
      aria-label="Your design from above, to scale"
      fontFamily="Open Sans, Arial, sans-serif"
    >
      <polygon points={poly(...l.area)} fill={pool ? "#e4eef0" : "#efe6da"} stroke="#c9c2b6" strokeWidth={u * 0.15} />
      {!l.missMm && (!pool || design.rest) && l.walls.map((w, i) => <WallLine key={i} from={w.from} to={w.to} wide={u * 0.9} u={u} name={pool ? REST_NAME[design.rest!] : "House or wall"} named={i === mainWall} />)}
      {l.missMm && <Gap from={l.sides[l.sides.length - 1].to} to={l.sides[0].from} u={u} mm={l.missMm} />}
      <text x={(boundsOf(l.area).x0 + boundsOf(l.area).x1) / 2} y={-(boundsOf(l.area).y0 + boundsOf(l.area).y1) / 2 + u} fontSize={u * 2.7} fill="#77716a" textAnchor="middle">
        {pool ? "Pool side" : "Deck"}
      </text>
      {l.sides.map((s, i) => {
        const mid = labelAt[i];
        return (
          <g key={s.key} onClick={onPickSide ? () => onPickSide(s.key) : undefined} style={onPickSide ? { cursor: "pointer" } : undefined}>
            {s.stair && (
              <>
                <polygon points={poly(at(s, 0, 0), at(s, s.lengthMm, 0), at(s, s.lengthMm, -s.stair!.widthMm), at(s, 0, -s.stair!.widthMm))} fill="#f5efe6" stroke="#c9c2b6" strokeWidth={u * 0.15} />
                {Array.from({ length: s.stair.steps - 2 }, (_, i) => {
                  const x = (i + 1) * s.stair!.goingMm;
                  return <line key={i} x1={at(s, x, 0).x} y1={-at(s, x, 0).y} x2={at(s, x, -s.stair!.widthMm).x} y2={-at(s, x, -s.stair!.widthMm).y} stroke="#c9c2b6" strokeWidth={u * 0.15} />;
                })}
              </>
            )}
            {drawn(s)}
            {s.far && drawn({ ...s.far, z: -s.far.z }, s.stair!.widthMm)}
            {s.gate && <GateSwing side={s} at={at} u={u} colour={metal} />}
            <rect x={mid.x - u * 7.2} y={-mid.y - u * 2} width={u * 14.4} height={u * 4} fill={active === s.key ? "#134fcd" : "#ffffff"} stroke="#c9c2b6" strokeWidth={u * 0.12} />
            <text x={mid.x} y={-mid.y + u} fontSize={u * 2.7} fontWeight="700" fill={active === s.key ? "#ffffff" : "#26292c"} textAnchor="middle">
              {s.stair ? `${s.stair.steps} steps up` : `${s.letter} ${metresText(s.lengthMm)}`}
            </text>
          </g>
        );
      })}
    </svg>
  );
};

/** The house, a wall or a fence along an edge we don't cover: hatched, just outside the line. */
const WallLine = ({ from, to, wide, u, name, named }: { from: Pt; to: Pt; wide: number; u: number; name: string; named: boolean }) => {
  const len = Math.hypot(to.x - from.x, to.y - from.y);
  const [cx, cy] = [(to.x - from.x) / len, (to.y - from.y) / len];
  // The area is on the left walking this way, so outside is on the right.
  const q = (x: number, z: number): Pt => ({ x: from.x + cx * x + cy * z, y: from.y + cy * x - cx * z });
  const p = (a: Pt) => `${a.x.toFixed(1)},${(-a.y).toFixed(1)}`;
  const mid = q(len / 2, wide + u * 1.9);
  const upright = Math.abs(cx) < 0.3;
  const n = Math.floor(len / (wide * 1.6));
  return (
    <g>
      <polygon points={[q(0, 0), q(len, 0), q(len, wide), q(0, wide)].map(p).join(" ")} fill="#d3d6d8" stroke="#8a9096" strokeWidth={u * 0.12} />
      {Array.from({ length: n }, (_, i) => {
        const x = ((i + 0.5) * len) / n;
        const [a, b] = [q(x - wide / 2, 0), q(x + wide / 2, wide)];
        return <line key={i} x1={a.x} y1={-a.y} x2={b.x} y2={-b.y} stroke="#8a9096" strokeWidth={u * 0.12} />;
      })}
      {named && (
        <text x={mid.x} y={-mid.y + (upright || cx < 0 ? 0 : u * 1.6)} fontSize={u * 2.5} fill="#5b6066" textAnchor="middle" transform={upright ? `rotate(${cy > 0 ? 90 : -90} ${mid.x} ${-mid.y})` : undefined}>
          {name}
        </text>
      )}
    </g>
  );
};

/** Where a fence that should join up doesn't. */
const Gap = ({ from, to, u, mm }: { from: Pt; to: Pt; u: number; mm: number }) => (
  <g>
    <line x1={from.x} y1={-from.y} x2={to.x} y2={-to.y} stroke="#b42318" strokeWidth={u * 0.8} />
    <text x={Math.min(from.x, to.x) - u * 1.6} y={-(from.y + to.y) / 2 + u * 0.8} fontSize={u * 2.5} fontWeight="700" fill="#b42318" textAnchor="end">
      {`${Math.round(mm)} mm gap`}
    </text>
  </g>
);

/** Pool gates open away from the pool, so the swing is drawn outside. */
const GateSwing = ({ side: s, at, u, colour }: { side: SideLayout; at: (s: SideLayout, x: number, z: number) => Pt; u: number; colour: string }) => {
  const g = s.gate!;
  const wide = g.x1 - g.x0;
  const [h, k] = g.hinge === "start" ? [g.x0, g.x1] : [g.x1, g.x0];
  const hinge = at(s, h, s.z);
  const open = at(s, h, s.z + wide);
  const shut = at(s, k, s.z);
  const sweep = g.hinge === "start" ? 0 : 1;
  return (
    <g fill="none" stroke={colour}>
      <line x1={hinge.x} y1={-hinge.y} x2={open.x} y2={-open.y} strokeWidth={u * 0.45} />
      <path d={`M ${open.x} ${-open.y} A ${wide} ${wide} 0 0 ${sweep} ${shut.x} ${-shut.y}`} strokeWidth={u * 0.18} strokeDasharray={`${u * 0.8} ${u * 0.6}`} />
    </g>
  );
};

export default PlanView;
