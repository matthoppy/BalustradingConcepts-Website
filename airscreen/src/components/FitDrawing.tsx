import type { DesignName, Dims } from "../data/covers";
import type { Axis } from "../lib/fit";

interface Props {
  unit: Dims;
  cover?: Dims | null;
  design?: DesignName;
  active?: Axis | null;
  showDims?: boolean;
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
      <rect width={vertical ? wide : length} height={vertical ? length : wide} fill="var(--tape)" />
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
export function FitDrawing({ unit, cover, design = "Louvre", active, showDims = true }: Props) {
  const { w, d, h } = unit;
  const back = Math.max(20, d - Math.min(300, d * 0.78));
  const c = cover ?? { w: w + 125, d: d + 90, h: h + 25 };
  const side = (c.w - w) / 2;

  // Room for the usual sizes; only grows for something bigger, so the picture stays put while a tape moves.
  const W = Math.max(1130, c.w);
  const D = Math.max(520, c.d);
  const H = Math.max(980, c.h);
  const x0 = (w - W) / 2;
  const x1 = (w + W) / 2;
  const left = AX * x0 + BX * (D + 190) - 330;
  const right = AX * (x1 + 400);
  const top = AY * x0 - (H + 130);
  const bottom = AY * x1 + BY * (D + 250) + 70;

  const fan = Math.min(w * 0.36, (h - 60) * 0.42);
  const bladeCount = Math.max(5, Math.round((c.h - 60) / 88));
  const slatCount = Math.max(8, Math.round((c.w - 104) / 83));

  const describe = `Heat pump ${w} mm side to side, ${d} mm from the wall to its front, ${h} mm high${cover ? `, inside a cover ${c.w} by ${c.d} by ${c.h} mm` : ""}`;

  return (
    <svg className="fit-drawing" viewBox={`${left} ${top} ${right - left} ${bottom - top}`} role="img" aria-label={describe}>
      <rect x={left} y={top} width={right - left} height={bottom - top} fill="var(--ground)" />
      <polygon points={poly([-1400, 0, 0], [2400, 0, 0], [2400, 0, 2600], [-1400, 0, 2600])} fill="var(--wall)" />
      <g transform={alongWall(0)} stroke="var(--line)" strokeWidth={5}>
        {Array.from({ length: 12 }, (_, i) => (
          <path key={i} d={`M-1400 ${150 + i * 170}H2400`} />
        ))}
        <path d="M-1400 0H2400" strokeWidth={9} />
      </g>

      {/* The heat pump */}
      <polygon points={poly([20, back, 0], [w - 10, back, 0], [w - 10, d + 10, 0], [20, d + 10, 0])} fill="var(--ink)" opacity={0.18} />
      <polygon points={poly([w, back, 50], [w, d, 50], [w, d, h], [w, back, h])} fill="#cfd5d3" />
      <polygon points={poly([0, back, h], [w, back, h], [w, d, h], [0, d, h])} fill="#fff" />
      <polygon points={poly([0, d, 50], [w, d, 50], [w, d, h], [0, d, h])} fill="#f0f3f2" />
      <g transform={alongWall(d)}>
        <circle cx={w * 0.4} cy={50 + (h - 50) / 2} r={fan} fill="#dfe4e2" stroke="#aeb7b4" strokeWidth={8} />
        {[0.72, 0.46, 0.2].map((r) => (
          <circle key={r} cx={w * 0.4} cy={50 + (h - 50) / 2} r={fan * r} fill="none" stroke="#aeb7b4" strokeWidth={7} />
        ))}
        <path d={`M${w * 0.8} 50V${h}`} stroke="#c3cac8" strokeWidth={5} />
        <path d={`M${w * 0.12} 0h70v50h-70zM${w * 0.78} 0h70v50h-70z`} fill="#8b9491" />
      </g>
      <g transform={end(w)}>
        <path d={`M${back + (d - back) * 0.35} 130h70v90h-70z`} fill="#aeb7b4" />
      </g>

      {/* The cover around it */}
      {cover && (
        <g className="fit-cover" stroke="var(--ink)" strokeLinejoin="round">
          <g transform={end(w + side)} strokeWidth={9}>
            <rect x={0} y={0} width={c.d} height={c.h} fill="var(--ink)" fillOpacity={0.12} />
            {design === "Louvre"
              ? Array.from({ length: bladeCount }, (_, i) => <path key={i} d={`M42 ${c.h - 60 - i * ((c.h - 90) / bladeCount)}H${c.d - 42}`} strokeWidth={14} opacity={0.6} />)
              : Array.from({ length: 5 }, (_, i) => <path key={i} d={`M${42 + ((c.d - 84) / 6) * (i + 1)} 40V${c.h - 40}`} strokeWidth={14} opacity={0.6} />)}
            <path d={`M42 0V${c.h}M${c.d - 42} 0V${c.h}`} strokeWidth={6} />
          </g>
          <polygon points={poly([-side, 0, c.h], [w + side, 0, c.h], [w + side, c.d, c.h], [-side, c.d, c.h])} fill="var(--ink)" fillOpacity={0.16} strokeWidth={9} />
          <g transform={alongWall(c.d)} strokeWidth={9}>
            <rect x={-side} y={0} width={c.w} height={c.h} fill="var(--ink)" fillOpacity={0.06} />
            {design === "Louvre"
              ? Array.from({ length: bladeCount }, (_, i) => (
                  <path key={i} d={`M${-side + 48} ${c.h - 60 - i * ((c.h - 90) / bladeCount)}H${w + side - 48}`} strokeWidth={14} opacity={0.6} />
                ))
              : Array.from({ length: slatCount }, (_, i) => (
                  <path key={i} d={`M${-side + 52 + ((c.w - 104) / slatCount) * (i + 0.5)} 60V${c.h - 30}`} strokeWidth={14} opacity={0.6} />
                ))}
            <path d={`M${-side + 48} 0V${c.h}M${w + side - 48} 0V${c.h}`} strokeWidth={6} />
          </g>
        </g>
      )}

      {/* The three tapes */}
      {showDims && (
        <>
          <g transform={`${flat(0)} translate(0 ${D + 110})`}>
            <Blade length={w} wide={active === "w" ? 84 : 44} />
          </g>
          <g transform={`${flat(0)} translate(${x1 + 130} 0) matrix(0 1 1 0 0 0)`}>
            <Blade length={d} wide={active === "d" ? 84 : 44} />
          </g>
          <g transform={`${alongWall(D)} translate(${x0 - (active === "h" ? 124 : 104)} 0)`}>
            <Blade length={h} wide={active === "h" ? 64 : 36} vertical />
          </g>
          <Label at={shift(point(w / 2, D + 110, 0), 0, 130)} text={String(w)} on={active === "w"} />
          <Label at={shift(point(x1 + 130, d / 2, 0), 190, 40)} text={String(d)} on={active === "d"} />
          <Label at={shift(point(x0 - 104, D, h / 2), -110, 0)} text={String(h)} on={active === "h"} />
        </>
      )}
    </svg>
  );
}

const shift = ([x, y]: [number, number], dx: number, dy: number): [number, number] => [x + dx, y + dy];
