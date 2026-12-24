import { RULES, isStainless, isVre, onWall, type EndKind, type Geometry, type HandrailDesign, type RailType, type SizeKey } from "@/data/handrail";
import { NUM_FONT, finish } from "./finish";

// The Unex VRE rail's shell, 68 × 26, drawn from its section.
const VRE_SHELL = "M6 25.5q-3.6-.6-4.6-5C-1 10 6 3.2 20 1.7Q34 .4 48 1.7C62 3.2 69 10 66.6 20.5q-1 4.4-4.6 5M6 25.5l1.6-4.2h8.4M62 25.5l-1.6-4.2h-8.4";

/** The four rails, end-on and to scale with each other (1 unit = 2 mm). Wall brackets are a round plate on the wall with a round rod arm. */
const RAIL_ART: Record<RailType, JSX.Element> = {
  wall: (
    <>
      <rect x="0" y="0" width="34" height="110" fill="#c9ced6" />
      <path d="M34 0V110" stroke="#707a88" strokeWidth="1.5" />
      <rect x="34" y="58" width="3.5" height="30" rx="1.5" fill="#5d636c" />
      <path d="M37 73H56Q70 73 70 59V31" fill="none" stroke="#5d636c" strokeWidth="6" />
      <rect x="62" y="29.5" width="16" height="3" fill="#5d636c" />
      <circle cx="70" cy="19.1" r="10.2" fill="none" stroke="#1c1c1e" strokeWidth="1.8" />
    </>
  ),
  wallvre: (
    <>
      <rect x="0" y="0" width="34" height="110" fill="#c9ced6" />
      <path d="M34 0V110" stroke="#707a88" strokeWidth="1.5" />
      <rect x="34" y="58" width="3.5" height="30" rx="1.5" fill="#5d636c" />
      <path d="M37 73H62Q76 73 76 59V27" fill="none" stroke="#5d636c" strokeWidth="6" />
      <rect x="66" y="24.5" width="20" height="3" fill="#5d636c" />
      <rect x="62.5" y="21" width="27" height="3.5" fill="#5d636c" />
      <g transform="translate(59 8) scale(.5)">
        <path d={VRE_SHELL} fill="none" stroke="#1c1c1e" strokeWidth="3.4" strokeLinejoin="round" strokeLinecap="round" />
      </g>
    </>
  ),
  round: (
    <>
      <rect x="0" y="100" width="130" height="10" fill="#c9ced6" />
      <path d="M0 100H130" stroke="#707a88" strokeWidth="1.5" />
      <rect x="52.5" y="60" width="25" height="18" fill="#1c1c1e" />
      <rect x="52.5" y="84" width="25" height="10" fill="#1c1c1e" />
      <path d="M49 79.5l32-3M49 85.5l32-3" stroke="#1c1c1e" strokeWidth="1" />
      <rect x="42.5" y="94" width="45" height="6" fill="#5d636c" />
      <rect x="61.5" y="31" width="7" height="29" fill="#1c1c1e" />
      <rect x="58" y="29.5" width="14" height="3" fill="#1c1c1e" />
      <circle cx="65" cy="19.1" r="10.2" fill="none" stroke="#1c1c1e" strokeWidth="1.8" />
    </>
  ),
  vre: (
    <>
      <rect x="0" y="100" width="130" height="10" fill="#c9ced6" />
      <path d="M0 100H130" stroke="#707a88" strokeWidth="1.5" />
      <rect x="52.5" y="24.5" width="25" height="53.5" fill="#1c1c1e" />
      <rect x="52.5" y="84" width="25" height="10" fill="#1c1c1e" />
      <path d="M49 79.5l32-3M49 85.5l32-3" stroke="#1c1c1e" strokeWidth="1" />
      <rect x="42.5" y="94" width="45" height="6" fill="#5d636c" />
      <rect x="51.5" y="21" width="27" height="3.5" fill="#5d636c" />
      <g transform="translate(48 8) scale(.5)">
        <path d={VRE_SHELL} fill="none" stroke="#1c1c1e" strokeWidth="3.4" strokeLinejoin="round" strokeLinecap="round" />
      </g>
    </>
  ),
};
export const RailEndOn = ({ type }: { type: RailType }) => (
  <svg viewBox="0 0 130 110" aria-hidden="true">
    {RAIL_ART[type]}
  </svg>
);

/** The side view: the stair or floor, a person for scale, the brackets or posts, the rail and its dimensions. Drawn in millimetres. `plain` leaves out the person and the dimensions, for a small picture that only shows the choices. */
export function SideView({ d, g, bigText = false, plain = false }: { d: HandrailDesign; g: Geometry; bigText?: boolean; plain?: boolean }) {
  const { L, R, steps, ext } = g;
  const H = d.height;
  const vre = isVre(d);
  const wall = onWall(d);
  const minX = -ext - (plain ? 420 : 1150);
  const maxX = L + ext + (plain ? 420 : 650);
  const minY = plain ? -120 : -260;
  const maxY = R + H + (plain ? 160 : 420);
  const W = maxX - minX;
  const Ht = maxY - minY;
  const X = (x: number) => Number((x - minX).toFixed(1));
  const Y = (y: number) => Number((maxY - y).toFixed(1));
  const n1 = (v: number) => Number(v.toFixed(1));
  const u = W / 260; // one drawing unit
  const fs = Math.max(u * 6, 68) * (bigText ? 1.7 : 1.3); // dimensions stay readable on a phone
  const [fill, edge] = finish(d);
  const railW = vre ? u * 2.4 : u * (d.tube === "38" ? 2.6 : d.tube === "51" ? 3.6 : 3.1);
  const pitchY = (x: number) => (L ? (R * Math.min(Math.max(x, 0), L)) / L : 0);
  const railY = (x: number) => pitchY(x) + H - railW / 2; // centre of the drawn rail; its top is at H
  const holes = H - RULES.holeDrop; // bracket fixing holes above the pitch line
  const surface = (x: number) => {
    if (x < 0) return 0;
    if (x >= L) return R;
    return steps ? Math.floor(x / steps.g) * steps.r : L ? (R * x) / L : 0;
  };
  const rad = (g.pitch * Math.PI) / 180;

  const ground: [number, number][] = [
    [minX, minY],
    [minX, 0],
  ];
  if (steps) for (let i = 1; i <= steps.n; i++) ground.push([i * steps.g, (i - 1) * steps.r], [i * steps.g, i * steps.r]);
  else ground.push([0, 0], [L, R]);
  ground.push([maxX, R], [maxX, minY]);

  const personX = -ext - 720;

  // Wall brackets: a round plate on the bracket hole line with a rod up to the rail, square to the rail.
  const brackets: JSX.Element[] = [];
  if (wall) {
    const n = Math.max(2, g.supports);
    const total = ext + g.slope + ext;
    const inset = Math.min(150, total / 8);
    for (let i = 0; i < n; i++) {
      const along = inset + ((total - 2 * inset) * i) / (n - 1);
      const onSlope = along >= ext && along <= ext + g.slope;
      const x = along < ext ? -ext + along : onSlope ? ((along - ext) / g.slope) * L : L + (along - ext - g.slope);
      const y = railY(x);
      const arm = n1((y - (pitchY(x) + holes)) * (onSlope ? Math.cos(rad) : 1));
      brackets.push(
        <g key={i} transform={`translate(${X(x)} ${Y(y)}) rotate(${n1(onSlope ? -g.pitch : 0)})`}>
          <circle cx="0" cy={arm} r={n1(u * 2.1)} fill="#9aa0a8" stroke="#5d636c" strokeWidth={u * 0.3} />
          <path d={`M0 0 v${arm}`} stroke="#5d636c" strokeWidth={u * 1.2} strokeLinecap="round" />
        </g>,
      );
    }
  }

  // Posts: a baseplate, the post, and for a round rail a round stem above the flat post top.
  const posts = g.posts.map((x) => {
    const stem = d.type === "round" ? Math.max(RULES.stem, u * 3.2) : 0;
    const y0 = surface(x);
    const y1 = railY(x) - (stem ? railW / 2 + stem : 0);
    const stemPath = `M${X(x)} ${Y(y1)} V${Y(railY(x))}`;
    return (
      <g key={x}>
        <rect x={X(x - u * 3.6)} y={Y(y0 + u * 1.1)} width={n1(u * 7.2)} height={n1(u * 1.1)} fill="#7d848e" />
        <rect x={X(x - u * 1.5)} y={Y(y1)} width={n1(u * 3)} height={n1(Math.max(0, y1 - y0 - u * 1.1))} fill={fill} stroke={edge} strokeWidth={u * 0.35} />
        {stem > 0 && (
          <>
            <path d={stemPath} stroke={edge} strokeWidth={n1(u * 1.25)} />
            <path d={stemPath} stroke={fill} strokeWidth={n1(u * 0.75)} />
          </>
        )}
      </g>
    );
  });

  const a: [number, number] = [-ext, railY(0)];
  const b: [number, number] = [0, railY(0)];
  const c: [number, number] = [L, railY(L)];
  const e: [number, number] = [L + ext, railY(L)];
  const railPath = `M${X(a[0])} ${Y(a[1])} L${X(b[0])} ${Y(b[1])} L${X(c[0])} ${Y(c[1])} L${X(e[0])} ${Y(e[1])}`;
  const cap = vre ? "butt" : "round";

  const endMark = (kind: EndKind, p: [number, number], dir: 1 | -1) => {
    if (kind === "return" && !vre) {
      const path = `M${X(p[0])} ${Y(p[1])} q${n1(dir * u * 5)} 0 ${n1(dir * u * 5)} ${n1(u * 5)} v${n1(u * 4)}`;
      return (
        <>
          <path d={path} fill="none" stroke={edge} strokeWidth={railW + u * 0.7} strokeLinecap="round" />
          <path d={path} fill="none" stroke={fill} strokeWidth={railW} strokeLinecap="round" />
        </>
      );
    }
    if (kind === "wall") return <rect x={X(p[0] + (dir > 0 ? u * 0.5 : -u * 5.5))} y={Y(p[1] + u * 14)} width={n1(u * 5)} height={n1(u * 28)} fill="#707a88" />;
    return null;
  };

  const mid: [number, number] = [(b[0] + c[0]) / 2, (b[1] + c[1]) / 2 + u * 7];
  const small = fs * 0.85;
  // The long label where there is room for it, the bare number where there is not.
  const fit = (long: string, short: string, room: number) => (long.length * small * 0.46 <= room ? long : short);
  // The height is shown just past a post, so its label sits in the gap before the next one.
  const [before, after] = g.posts.slice(-2);
  const between = !wall && after !== undefined;
  const hx = between ? before + u * 6 : L * 0.62;
  const heightLabel = fit(`${H} mm high`, `${H}`, between ? after - hx - u * 5 : L);
  const hy0 = pitchY(hx);
  const hy1 = hy0 + H;
  const tick = u * 1.6;
  // End ticks square to the pitch line.
  const tx = -Math.sin(rad) * tick;
  const ty = Math.cos(rad) * tick;
  const pitchTick = (x: number, y: number) => `M${X(x - tx)} ${Y(y - ty)} L${X(x + tx)} ${Y(y + ty)}`;
  // Under the steps, clear of the posts.
  const slopeAt: [number, number] = [L * 0.5, R * 0.5 - ((steps?.r ?? 0) * Math.cos(rad) + small * 1.1) / Math.cos(rad)];

  return (
    <svg viewBox={`0 0 ${W.toFixed(0)} ${Ht.toFixed(0)}`} role="img" aria-label={`Side view of the handrail: ${(g.rail / 1000).toFixed(2)} metres long with ${g.supports} ${wall ? "wall brackets" : "posts"}`}>
      {/* A person gives the stair its scale. */}
      {!plain && (
        <g fill="#b3bbc6">
          <circle cx={X(personX)} cy={Y(1590)} r="115" />
          <rect x={X(personX - 170)} y={Y(1440)} width="340" height="1440" rx="150" />
        </g>
      )}
      <polygon points={ground.map(([x, y]) => `${X(x)},${Y(y)}`).join(" ")} fill="#c9ced6" stroke="#707a88" strokeWidth={u * 0.6} strokeLinejoin="round" />
      {steps && !plain && (
        <>
          <path d={`M${X(0)} ${Y(0)} L${X(L)} ${Y(R)}`} stroke="#586374" strokeWidth={u * 0.4} strokeDasharray={`${u * 2} ${u * 1.5}`} />
          <path d={`${pitchTick(0, 0)} ${pitchTick(L, R)}`} stroke="#586374" strokeWidth={u * 0.5} />
          <text x={X(slopeAt[0])} y={Y(slopeAt[1])} fontSize={small.toFixed(0)} fontFamily={NUM_FONT} fontWeight="600" fill="#465162" textAnchor="middle" transform={`rotate(${n1(-g.pitch)} ${X(slopeAt[0])} ${Y(slopeAt[1])})`}>
            {fit(`${(g.slope / 1000).toFixed(2)} m along the steps`, `${(g.slope / 1000).toFixed(2)} m`, g.slope)}
          </text>
        </>
      )}
      {brackets}
      {posts}
      <path d={railPath} fill="none" stroke={edge} strokeWidth={railW + u * 0.7} strokeLinecap={cap} strokeLinejoin="round" />
      <path d={railPath} fill="none" stroke={fill} strokeWidth={railW} strokeLinecap={cap} strokeLinejoin="round" />
      {endMark(d.start, a, -1)}
      {endMark(d.end, e, 1)}
      {!plain && (
        <>
          <path
            d={`M${X(hx)} ${Y(hy0)} V${Y(hy1)} M${X(hx - tick)} ${Y(hy0 - tick)} L${X(hx + tick)} ${Y(hy0 + tick)} M${X(hx - tick)} ${Y(hy1 - tick)} L${X(hx + tick)} ${Y(hy1 + tick)}`}
            stroke="#1359cd"
            strokeWidth={u * 0.45}
            fill="none"
          />
          <text x={X(hx + u * 2.5)} y={Y(hy0 + H * (R ? 0.64 : 0.45))} fontSize={small.toFixed(0)} fontFamily={NUM_FONT} fontWeight="600" fill="#1359cd">
            {heightLabel}
          </text>
          <text x={X(mid[0])} y={Y(mid[1])} fontSize={fs.toFixed(0)} fontFamily={NUM_FONT} fontWeight="600" fill="#1b2430" textAnchor="middle" transform={`rotate(${n1(-g.pitch)} ${X(mid[0])} ${Y(mid[1])})`}>
            {(g.rail / 1000).toFixed(2)} m rail
          </text>
        </>
      )}
    </svg>
  );
}

/** The rail's cross-section with its size, so the flat-top profile can be seen before it is chosen. */
export function RailProfile({ d }: { d: HandrailDesign }) {
  const [fill, edge] = finish(d);
  const dim = (path: string, text: string, x: number, y: number, anchor: "middle" | "end" = "middle") => (
    <>
      <path d={path} stroke="#1359cd" strokeWidth=".5" fill="none" />
      <text x={x} y={y} fontSize="7.5" fontWeight="600" fill="#1359cd" textAnchor={anchor} fontFamily={NUM_FONT}>
        {text}
      </text>
    </>
  );
  if (isVre(d)) {
    return (
      <>
        <svg viewBox="-22 -14 100 48" role="img" aria-label="Flat-top rail cross-section, 68 by 26 millimetres">
          <path d={VRE_SHELL} fill="none" stroke={edge} strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />
          <path d={VRE_SHELL} fill="none" stroke={fill} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
          <path d="M11.8 4.2a2.4 2.4 0 1 0 4.4 0M51.8 4.2a2.4 2.4 0 1 0 4.4 0" fill="none" stroke={edge} strokeWidth="1" />
          {dim("M0 -5h68M0 -7.5v5M68 -7.5v5", "68", 34, -7.5)}
          {dim("M-6 0v26M-8.5 0h5M-8.5 26h5", "26", -8, 15.5, "end")}
        </svg>
        <b>Flat-top rail, 68 × 26 mm</b>
      </>
    );
  }
  const od = d.tube === "38" ? 38.1 : d.tube === "51" ? 50.8 : 44.45;
  const r = od / 2;
  const wallT = isStainless(d) ? 1.6 : 3;
  return (
    <>
      <svg viewBox="-14 -14 92 72" role="img" aria-label={`Round tube cross-section, ${d.tube === "44" ? "44.5" : d.tube} millimetres across`}>
        <circle cx="32" cy="29" r={r - wallT / 2} fill="none" stroke={edge} strokeWidth={wallT + 1} />
        <circle cx="32" cy="29" r={r - wallT / 2} fill="none" stroke={fill} strokeWidth={wallT} />
        {dim(`M${32 - r} -5h${od}M${32 - r} -7.5v5M${32 + r} -7.5v5`, d.tube === "44" ? "44.5" : d.tube, 32, -7.5)}
      </svg>
      <b>{d.type === "round" ? "Round aluminium rail, 44.5 mm" : d.tube === "44" ? "44.5 mm aluminium tube" : `${d.tube} mm stainless tube`}</b>
    </>
  );
}

const LINE = "#707a88";
const FILL = "#c9ced6";
const BLUE = "#1359cd";
const INK = "#1b2430";

/** Stairs or level ground, for the first question. */
export const PlaceArt = ({ place }: { place: HandrailDesign["place"] }) => (
  <svg viewBox="0 0 160 84" aria-hidden="true">
    {place === "stair" ? (
      <>
        <path d="M8 84V76H36V64H60V52H84V40H108V28H152V84Z" fill={FILL} stroke={LINE} strokeWidth="1.5" strokeLinejoin="round" />
        <path d="M30 40L108 4" stroke={INK} strokeWidth="5" strokeLinecap="round" />
      </>
    ) : (
      <>
        <path d="M8 84V72H152V84Z" fill={FILL} stroke={LINE} strokeWidth="1.5" strokeLinejoin="round" />
        <path d="M24 34H136" stroke={INK} strokeWidth="5" strokeLinecap="round" />
      </>
    )}
  </svg>
);

/** One end of the rail, seen from the side: the right-hand end, or the left. */
export const EndArt = ({ kind, left = false, stroke, edge }: { kind: EndKind; left?: boolean; stroke: string; edge: string }) => {
  const path = kind === "return" ? "M8 16H58Q74 16 74 30V38" : kind === "wall" ? "M8 22H78" : "M8 22H70";
  return (
    <svg viewBox="0 0 100 46" aria-hidden="true" style={left ? { transform: "scaleX(-1)" } : undefined}>
      {kind === "wall" && <path d="M78 2h14v42h-14z" fill={FILL} stroke={LINE} strokeWidth="1.5" />}
      <path d={path} fill="none" stroke={edge} strokeWidth="11" strokeLinecap="butt" />
      <path d={path} fill="none" stroke={stroke} strokeWidth="9" strokeLinecap="butt" />
      {kind === "cap" && <path d="M71 15.5v13" stroke={edge} strokeWidth="3.5" strokeLinecap="round" />}
      {kind === "return" && <path d="M67.5 39h13" stroke={edge} strokeWidth="3.5" strokeLinecap="round" />}
    </svg>
  );
};

/** The rail following the stair, or running level for a short way at each end. */
export const ShapeArt = ({ shape, stroke, edge }: { shape: HandrailDesign["shape"]; stroke: string; edge: string }) => {
  const path = shape === "level" ? "M10 44H34L112 8H142" : "M34 44L112 8";
  return (
    <svg viewBox="0 0 160 84" aria-hidden="true">
      <path d="M4 84V76H42V66H62V57H82V48H102V39H156V84Z" fill={FILL} stroke={LINE} strokeWidth="1.5" strokeLinejoin="round" />
      <path d={path} fill="none" stroke={edge} strokeWidth="6.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d={path} fill="none" stroke={stroke} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

/** The part of the measuring picture that shows one measurement. */
const CLOSE_UP: Record<SizeKey, string> = {
  risers: "0 16 340 188",
  rise: "62 66 130 82",
  going: "128 18 130 82",
  slope: "0 16 340 188",
  angle: "0 16 340 188",
  srise: "0 16 340 188",
  flat: "0 0 340 130",
};

/** What to measure, with the measurement being typed picked out and its number shown in place. `only` shows one measurement by itself, to sit beside its box on a phone. */
export function MeasureGuide({ d, active: typing, typed, only }: { d: HandrailDesign; active: SizeKey | null; typed: Partial<Record<SizeKey, string>>; only?: SizeKey }) {
  const active = only ?? typing;
  const has = (key: SizeKey) => only === undefined || only === key;
  // A close-up carries no words: the label and the box are right beside it.
  const box = (whole: string) => (only ? CLOSE_UP[only] : whole);
  const shown = (key: SizeKey, name: string, unit: string) => (typed[key]?.trim() ? `${typed[key]?.trim()}${unit}` : name);
  const tone = (key: SizeKey) => (active === null || active === key ? BLUE : "#8b98ab");
  const weight = (key: SizeKey) => (only && CLOSE_UP[only].startsWith("0") ? 7 : active === key ? 3.5 : 2);
  const text = (key: SizeKey, x: number, y: number, words: string, anchor: "start" | "middle" | "end" = "middle") => only === undefined && (
    <text x={x} y={y} fontSize="15" fontWeight="700" fill={tone(key)} textAnchor={anchor} fontFamily={NUM_FONT}>
      {words}
    </text>
  );

  if (d.place === "flat") {
    return (
      <svg viewBox={box("0 0 340 130")} role="img" aria-label="Measure the full length the rail will run">
        <path d="M0 112H340V130H0Z" fill={FILL} />
        <path d="M0 112H340" stroke={LINE} strokeWidth="2" />
        <path d="M40 60H300" stroke={INK} strokeWidth="8" strokeLinecap="round" />
        <path d="M40 34H300M40 22v24M300 22v24" stroke={tone("flat")} strokeWidth={weight("flat")} />
        {text("flat", 170, 22, shown("flat", "Length of the rail", " mm"))}
      </svg>
    );
  }

  if (d.measure === "steps") {
    // Three steps close up. The front edge of each step overhangs the one below, as most do.
    const tread = (x: number, y: number) => `L${x} ${y + 9}H${x - 10}V${y}`;
    return (
      <svg viewBox={box("0 16 340 188")} role="img" aria-label="Count every step up. Measure the height from one step to the next, and the depth from front edge to front edge.">
        <path d={`M0 210V188H70${tread(70, 134)}H160${tread(160, 80)}H250${tread(250, 26)}H340V210Z`} fill={FILL} stroke={LINE} strokeWidth="2" strokeLinejoin="round" />
        {(has("risers")
          ? [
              [1, 88, 165],
              [2, 178, 111],
              [3, 268, 57],
            ]
          : []
        ).map(([n, x, y]) => (
          <g key={n}>
            <circle cx={x} cy={y} r={only ? 21 : 12} fill={tone("risers")} />
            <text x={x} y={y + (only ? 10 : 5)} fontSize={only ? 28 : 15} fontWeight="700" fill="#fff" textAnchor="middle" fontFamily={NUM_FONT}>
              {n}
            </text>
          </g>
        ))}
        {/* Height: top of one step to the top of the next. */}
        {has("rise") && <path d="M132 134V80M124 134h16M124 80h28" stroke={tone("rise")} strokeWidth={weight("rise")} fill="none" />}
        {text("rise", 120, 112, shown("rise", "Height", " mm"), "end")}
        {/* Depth: front edge to front edge, level. */}
        {has("going") && <path d="M150 52H240M150 44v30M240 26v34" stroke={tone("going")} strokeWidth={weight("going")} fill="none" />}
        {text("going", 195, 42, shown("going", "Depth", " mm"))}
      </svg>
    );
  }

  const byAngle = d.slopeBy === "angle";
  return (
    <svg viewBox={box("0 16 340 188")} role="img" aria-label={`Measure along the front edges of the steps, from the top step down to the bottom floor, and the ${byAngle ? "angle" : "height"} of the stair`}>
      <path d="M0 210V190H76V158H122V126H168V94H214V62H260V30H340V210Z" fill={FILL} stroke={LINE} strokeWidth="2" strokeLinejoin="round" />
      <path d="M30 190L260 30" stroke={tone("slope")} strokeWidth={has("slope") ? weight("slope") + 1 : 2} />
      {has("slope") && <path d="M23 180l14 20M253 20l14 20" stroke={tone("slope")} strokeWidth={only ? 7 : 2.5} />}
      {only === undefined && <text x="107" y="118" fontSize="15" fontWeight="700" fill={tone("slope")} textAnchor="middle" fontFamily={NUM_FONT} transform="rotate(-34.8 107 118)">
        {shown("slope", "Length along the steps", " mm")}
      </text>}
      {byAngle ? (
        <>
          {/* A straight board over the front edges of the steps, with a phone on it reading the angle. */}
          {has("angle") && <path d="M96 141.5L262 26" stroke="#b98a4e" strokeWidth="7" />}
          {has("angle") && (
            <g transform={`translate(${only ? "176 82" : "212 56"}) rotate(-34.8)${only ? " scale(1.9)" : ""}`}>
              <rect x="-26" y="-17" width="52" height="15" rx="3" fill={INK} />
              <text x="0" y="-6" fontSize="10" fontWeight="600" fill="#fff" textAnchor="middle" fontFamily={NUM_FONT}>
                Phone
              </text>
            </g>
          )}
          {has("angle") && <path d="M92 190A62 62 0 0 0 81 154.6" fill="none" stroke={tone("angle")} strokeWidth={weight("angle")} />}
          {only === undefined && <text x="98" y="181" fontSize="15" fontWeight="700" fill={active === null || active === "angle" ? BLUE : "#586374"} fontFamily={NUM_FONT}>
            {shown("angle", "Angle", "°")}
          </text>}
        </>
      ) : (
        <>
          {has("srise") && <path d="M300 190V30M292 190h16" stroke={tone("srise")} strokeWidth={weight("srise")} />}
          {text("srise", 292, 120, shown("srise", "Height", " mm"), "end")}
        </>
      )}
    </svg>
  );
}
