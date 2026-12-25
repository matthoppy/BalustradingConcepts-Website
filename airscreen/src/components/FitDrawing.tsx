import { LOUVRE_PITCH, ROOM, type DesignName, type Dims } from "../data/covers";
import { OFF_WALL, type Axis } from "../lib/fit";

interface Props {
  unit: Dims;
  cover?: Dims | null;
  design?: DesignName;
  active?: Axis | null;
  showDims?: boolean;
  /** Measurements still to be taken: marked "?" instead of the example number. */
  missing?: Axis[];
}

// The view: along the wall runs right and slightly down, out from the wall runs left and down, up is up.
const AX = 0.94;
const AY = 0.14;
const BX = -0.58;
const BY = 0.42;
const point = (x: number, y: number, z: number): [number, number] => [AX * x + BX * y, AY * x + BY * y - z];
const poly = (...pts: [number, number, number][]) => pts.map((p) => point(...p).map((n) => n.toFixed(1)).join(",")).join(" ");

/** Draw flat on a face of the scene: x and z on faces along the wall, y and z on the end, x and y on the ground. */
const alongWall = (y: number) => `matrix(${AX} ${AY} 0 -1 ${BX * y} ${BY * y})`;
const end = (x: number) => `matrix(${BX} ${BY} 0 -1 ${AX * x} ${AY * x})`;
const flat = (z: number) => `matrix(${AX} ${AY} ${BX} ${BY} 0 ${-z})`;

function Blade({ length, wide, vertical }: { length: number; wide: number; vertical?: boolean }) {
  const ticks: number[] = [];
  for (let t = 50; t < length; t += 50) ticks.push(t);
  return (
    <>
      <rect width={vertical ? wide : length} height={vertical ? length : wide} fill="#fff" stroke="var(--ink)" strokeWidth={6} />
      {ticks.map((t) => {
        const long = t % 100 === 0 ? 0.55 : 0.3;
        return vertical ? (
          <path key={t} d={`M0 ${t}h${wide * long}`} stroke="var(--ink)" strokeWidth={5} />
        ) : (
          <path key={t} d={`M${t} 0v${wide * long}`} stroke="var(--ink)" strokeWidth={5} />
        );
      })}
    </>
  );
}

function Label({ at, text, on }: { at: [number, number]; text: string; on: boolean }) {
  const w = text.length * 47 + 60;
  return (
    <g transform={`translate(${at[0]} ${at[1]})`}>
      <rect x={-w / 2} y={-54} width={w} height={108} rx={10} fill={on ? "var(--ink)" : "var(--paper)"} />
      <text textAnchor="middle" y={28} fontSize={80} fontWeight={600} fill={on ? "var(--paper)" : "var(--ink)"}>
        {text}
      </text>
    </g>
  );
}

/** The heat pump on its wall, with tapes on the three measurements and the cover drawn around it to scale. */
export function FitDrawing({ unit, cover, design = "Louvre", active, showDims = true, missing = [] }: Props) {
  const { w, d, h } = unit;
  // The unit itself, then the valves and pipes on its right-hand end.
  const body = w - 70;
  const back = Math.max(20, d - Math.min(300, d * 0.78));
  const c = cover ?? { w: w + ROOM.w, d: d - OFF_WALL + ROOM.d, h: h + ROOM.h };
  const face = OFF_WALL + c.d;
  // 100 mm of air and the post on the open side; what is left goes past the pipes.
  const left = Math.min(140, c.w - w - 40);
  const right = c.w - left;

  // Room for the usual sizes; only grows for something bigger, so the picture stays put while a tape moves.
  const W = Math.max(1240, c.w);
  const D = Math.max(670, face);
  const H = Math.max(1051, c.h);
  const x0 = Math.min((w - W) / 2, -left);
  const x1 = Math.max((w + W) / 2, right);
  const viewLeft = AX * x0 + BX * (D + 190) - 330;
  const viewRight = AX * (x1 + 400);
  const top = AY * x0 - (H + 130);
  const bottom = AY * x1 + BY * (D + 250) + 70;

  const valve = back + (d - back) * 0.45;
  const fan = Math.min(body * 0.38, (h - 60) * 0.42);
  const bladeCount = Math.max(5, Math.round((c.h - 60) / LOUVRE_PITCH));
  const slatCount = Math.max(8, Math.round((c.w - 104) / 83));

  const describe = `Heat pump ${w} mm side to side, ${d} mm from the wall to its front, ${h} mm high${cover ? `, inside a cover ${c.w} by ${c.d} by ${c.h} mm that stands ${OFF_WALL} mm off the wall` : ""}`;

  return (
    <svg className="fit-drawing" viewBox={`${viewLeft} ${top} ${viewRight - viewLeft} ${bottom - top}`} role="img" aria-label={describe}>
      <rect x={viewLeft} y={top} width={viewRight - viewLeft} height={bottom - top} fill="var(--ground)" />
      <polygon points={poly([-1400, 0, 0], [2400, 0, 0], [2400, 0, 2600], [-1400, 0, 2600])} fill="var(--wall)" />
      <g transform={alongWall(0)} stroke="var(--line)" strokeWidth={5}>
        {Array.from({ length: 12 }, (_, i) => (
          <path key={i} d={`M-1400 ${150 + i * 170}H2400`} />
        ))}
        <path d="M-1400 0H2400" strokeWidth={9} />
      </g>

      {/* The heat pump */}
      <polygon points={poly([20, back, 0], [body - 10, back, 0], [body - 10, d + 10, 0], [20, d + 10, 0])} fill="var(--ink)" opacity={0.18} />
      <polygon points={poly([body, back, 50], [body, d, 50], [body, d, h], [body, back, h])} fill="#cfd5d3" />
      <polygon points={poly([0, back, h], [body, back, h], [body, d, h], [0, d, h])} fill="#fff" />
      <polygon points={poly([0, d, 50], [body, d, 50], [body, d, h], [0, d, h])} fill="#f0f3f2" />
      <g transform={alongWall(d)}>
        <circle cx={body * 0.42} cy={50 + (h - 50) / 2} r={fan} fill="#dfe4e2" stroke="#aeb7b4" strokeWidth={8} />
        {[0.72, 0.46, 0.2].map((r) => (
          <circle key={r} cx={body * 0.42} cy={50 + (h - 50) / 2} r={fan * r} fill="none" stroke="#aeb7b4" strokeWidth={7} />
        ))}
        <path d={`M${body * 0.84} 50V${h}`} stroke="#c3cac8" strokeWidth={5} />
        <path d={`M${body * 0.12} 0h70v50h-70zM${body * 0.8} 0h70v50h-70z`} fill="#8b9491" />
      </g>
      {/* Valve cover, and the two pipes going back into the wall */}
      <g fill="none" stroke="#6d7774" strokeWidth={26} strokeLinecap="round" strokeLinejoin="round">
        {[0, 1].map((i) => (
          <polyline key={i} points={poly([body + 30, valve, 165 + i * 75], [w - 13, valve, 165 + i * 75], [w - 13, valve - 45, 165 + i * 75], [w - 13, 0, 165 + i * 75])} />
        ))}
      </g>
      <polygon points={poly([body, valve - 55, 110], [body + 45, valve - 55, 110], [body + 45, valve + 55, 110], [body, valve + 55, 110])} fill="#8b9491" />
      <polygon points={poly([body + 45, valve - 55, 110], [body + 45, valve + 55, 110], [body + 45, valve + 55, 300], [body + 45, valve - 55, 300])} fill="#aeb7b4" />
      <polygon points={poly([body, valve - 55, 300], [body + 45, valve - 55, 300], [body + 45, valve + 55, 300], [body, valve + 55, 300])} fill="#e3e8e6" />
      <polygon points={poly([body, valve + 55, 110], [body + 45, valve + 55, 110], [body + 45, valve + 55, 300], [body, valve + 55, 300])} fill="#c3cac8" />

      {/* The cover around it */}
      {cover && (
        <g className="fit-cover" stroke="var(--ink)" strokeLinejoin="round">
          <g transform={`${end(right)} translate(${OFF_WALL} 0)`} strokeWidth={9}>
            <rect x={0} y={0} width={c.d} height={c.h} fill="var(--ink)" fillOpacity={0.12} />
            {design === "Louvre"
              ? Array.from({ length: bladeCount }, (_, i) => <path key={i} d={`M42 ${c.h - 60 - i * ((c.h - 90) / bladeCount)}H${c.d - 42}`} strokeWidth={14} opacity={0.6} />)
              : Array.from({ length: 5 }, (_, i) => <path key={i} d={`M${42 + ((c.d - 84) / 6) * (i + 1)} 40V${c.h - 40}`} strokeWidth={14} opacity={0.6} />)}
            <path d={`M42 0V${c.h}M${c.d - 42} 0V${c.h}`} strokeWidth={6} />
          </g>
          <polygon points={poly([-left, OFF_WALL, c.h], [right, OFF_WALL, c.h], [right, face, c.h], [-left, face, c.h])} fill="var(--ink)" fillOpacity={0.16} strokeWidth={9} />
          <g transform={alongWall(face)} strokeWidth={9}>
            <rect x={-left} y={0} width={c.w} height={c.h} fill="var(--ink)" fillOpacity={0.06} />
            {design === "Louvre"
              ? Array.from({ length: bladeCount }, (_, i) => (
                  <path key={i} d={`M${-left + 48} ${c.h - 60 - i * ((c.h - 90) / bladeCount)}H${right - 48}`} strokeWidth={14} opacity={0.6} />
                ))
              : Array.from({ length: slatCount }, (_, i) => (
                  <path key={i} d={`M${-left + 52 + ((c.w - 104) / slatCount) * (i + 0.5)} 60V${c.h - 30}`} strokeWidth={14} opacity={0.6} />
                ))}
            <path d={`M${-left + 48} 0V${c.h}M${right - 48} 0V${c.h}`} strokeWidth={6} />
          </g>
        </g>
      )}

      {/* The three tapes */}
      {showDims && (
        <>
          <g fill="none" stroke="var(--ink)" strokeWidth={5} strokeDasharray="16 12" opacity={0.55}>
            <polyline points={poly([0, d, 0], [0, D + 105, 0])} />
            <polyline points={poly([w, valve, 0], [w, D + 105, 0])} />
            <polyline points={poly([body, d, 0], [x1 + 125, d, 0])} />
            <polyline points={poly([0, d, h], [x0 - 70, D, h])} />
            <polyline points={poly([0, d, 0], [x0 - 70, D, 0])} />
          </g>
          <g transform={`${flat(0)} translate(0 ${D + 110})`}>
            <Blade length={w} wide={active === "w" ? 84 : 44} />
          </g>
          <g transform={`${flat(0)} translate(${x1 + 130} 0) matrix(0 1 1 0 0 0)`}>
            <Blade length={d} wide={active === "d" ? 84 : 44} />
          </g>
          <g transform={`${alongWall(D)} translate(${x0 - (active === "h" ? 124 : 104)} 0)`}>
            <Blade length={h} wide={active === "h" ? 64 : 36} vertical />
          </g>
          <Label at={shift(point(w / 2, D + 110, 0), 0, 130)} text={missing.includes("w") ? "?" : String(w)} on={active === "w"} />
          <Label at={shift(point(x1 + 130, d / 2, 0), 190, 40)} text={missing.includes("d") ? "?" : String(d)} on={active === "d"} />
          <Label at={shift(point(x0 - 104, D, h / 2), -110, 0)} text={missing.includes("h") ? "?" : String(h)} on={active === "h"} />
        </>
      )}
    </svg>
  );
}

const shift = ([x, y]: [number, number], dx: number, dy: number): [number, number] => [x + dx, y + dy];
