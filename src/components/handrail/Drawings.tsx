import { RULES, geometry, carriesOn, isStainless, isVre, onWall, type EndKind, type Flight, type Geometry, type HandrailDesign, type RailType, type SizeKey, type Turn } from "@/data/handrail";
import { TurnView } from "./TurnView";
import { NUM_FONT, aboutMetres, finish, metres } from "./finish";
import { bracketSpots, pitchAt, railLines, surfaceAt } from "./layout";

// The Unex VRE rail's shell, 68 × 26, drawn from its section.
const VRE_SHELL = "M6 25.5q-3.6-.6-4.6-5C-1 10 6 3.2 20 1.7Q34 .4 48 1.7C62 3.2 69 10 66.6 20.5q-1 4.4-4.6 5M6 25.5l1.6-4.2h8.4M62 25.5l-1.6-4.2h-8.4";

/** The four rails, end-on and to scale with each other (1 unit = 2 mm). Wall brackets are a round plate on the wall with a round rod arm. */
const FLAT_WIDTH = (x: number) => (
  <>
    <path d={`M${x} 3h34M${x} .5v5M${x + 34} .5v5`} stroke="#1359cd" strokeWidth="1" />
    <text x={x + 38} y="6.5" fontSize="10" fontWeight="600" fill="#1359cd" fontFamily={NUM_FONT}>
      68 mm
    </text>
  </>
);
const RAIL_ART: Record<RailType, JSX.Element> = {
  wall: (
    <>
      <rect x="0" y="-4" width="34" height="114" fill="#c9ced6" />
      <path d="M34 -4V110" stroke="#707a88" strokeWidth="1.5" />
      <rect x="34" y="58" width="3.5" height="30" rx="1.5" fill="#5d636c" />
      <path d="M37 73H56Q70 73 70 59V31" fill="none" stroke="#5d636c" strokeWidth="6" />
      <rect x="62" y="29.5" width="16" height="3" fill="#5d636c" />
      <circle cx="70" cy="19.1" r="10.2" fill="none" stroke="#1c1c1e" strokeWidth="1.8" />
    </>
  ),
  wallvre: (
    <>
      <rect x="0" y="-4" width="34" height="114" fill="#c9ced6" />
      <path d="M34 -4V110" stroke="#707a88" strokeWidth="1.5" />
      <rect x="34" y="58" width="3.5" height="30" rx="1.5" fill="#5d636c" />
      <path d="M37 73H62Q76 73 76 59V27" fill="none" stroke="#5d636c" strokeWidth="6" />
      <rect x="66" y="24.5" width="20" height="3" fill="#5d636c" />
      <rect x="62.5" y="21" width="27" height="3.5" fill="#5d636c" />
      {FLAT_WIDTH(59)}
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
      {FLAT_WIDTH(48)}
      <g transform="translate(48 8) scale(.5)">
        <path d={VRE_SHELL} fill="none" stroke="#1c1c1e" strokeWidth="3.4" strokeLinejoin="round" strokeLinecap="round" />
      </g>
    </>
  ),
};
export const RailEndOn = ({ type }: { type: RailType }) => (
  <svg viewBox="0 -4 130 114" aria-hidden="true">
    {RAIL_ART[type]}
  </svg>
);

/** The side view: the stair or floor, a person for scale, the brackets or posts, the rail and its dimensions. Drawn in millimetres. Stairs that turn at a landing have their own drawing, TurnView. `measured` says whether the length of the landing is the customer's own. `plain` leaves out the person and the dimensions, for a small picture that only shows the choices. */
export function SideView({ d, g, bigText = false, plain = false, measured = false }: { d: HandrailDesign; g: Geometry; bigText?: boolean; plain?: boolean; measured?: boolean }) {
  const { L, R, ext, flights } = g;
  const H = d.height;
  const vre = isVre(d);
  const wall = onWall(d);
  const carry = carriesOn(d);
  const two = flights.length > 1;
  const minX = -ext - (plain ? 420 : 1150);
  const maxX = L + ext + (plain ? 420 : 650);
  const maxY = plain ? R + H + 160 : Math.max(R + H + 420, 1800);
  const W = maxX - minX;
  const n1 = (v: number) => Number(v.toFixed(1));
  const X = (x: number) => n1(x - minX);
  const Y = (y: number) => n1(maxY - y);
  const u = W / 260; // one drawing unit
  const fs = Math.max(u * 6, 68) * (bigText ? 1.7 : 1.3); // dimensions stay readable on a phone
  const small = fs * 0.85;
  // Room under the stair for the length written along the lowest steps.
  const lowest = flights[0].R / 2 - (flights[0].steps?.r ?? 0) - small * 1.6 - (flights[0].R / Math.max(1, flights[0].slope)) * Math.min(flights[0].slope, small * 9.5) * 0.5;
  const minY = plain ? -120 : Math.min(-260, lowest - 40);
  const Ht = maxY - minY;
  const [fill, edge] = finish(d);
  // Thicker than life so it shows, but never so thick that it hides its own brackets.
  const railW = vre ? Math.min(u * 2.4, 58) : d.tube === "38" ? Math.min(u * 2.6, 62) : d.tube === "51" ? Math.min(u * 3.6, 84) : Math.min(u * 3.1, 74);
  const holes = H - RULES.holeDrop; // bracket fixing holes above the pitch line

  const lines = railLines(g);
  const up = H - railW / 2; // centre of the drawn rail above the pitch line; its top is at H

  const pitchY = (x: number) => pitchAt(g, x);
  const surface = (x: number) => surfaceAt(g, x);

  // The floors run on past the drawing, for a frame wider than it.
  const far = W * 2;
  const ground: [number, number][] = [
    [minX - far, minY - far],
    [minX - far, 0],
  ];
  for (const f of flights) {
    if (f.steps) for (let i = 1; i <= f.steps.n; i++) ground.push([f.x + i * f.steps.g, f.y + (i - 1) * f.steps.r], [f.x + i * f.steps.g, f.y + i * f.steps.r]);
  }
  ground.push([maxX + far, R], [maxX + far, minY - far]);

  const personX = -ext - 720;

  const landingFrom = flights[0].L;
  const landingLong = g.sides.reduce((t, side) => t + side, 0);

  // Wall brackets: a round plate on the bracket hole line with a rod up to the rail, square to the rail.
  const brackets = bracketSpots(d, g).map(({ x, y, angle }, i) => {
    const arm = n1((up - holes) * Math.cos(angle));
    return (
      <g key={i} transform={`translate(${X(x)} ${Y(y + up)}) rotate(${n1((-angle * 180) / Math.PI)})`}>
        <circle cx="0" cy={arm} r={n1(Math.min(u * 2.1, 52))} fill="#9aa0a8" stroke="#5d636c" strokeWidth={u * 0.3} />
        <path d={`M0 0 v${arm}`} stroke="#5d636c" strokeWidth={n1(Math.min(u * 1.2, 30))} strokeLinecap="round" />
      </g>
    );
  });

  // Posts: a baseplate, the post, and for a round rail a round stem above the flat post top.
  const posts = g.posts.map((x) => {
    const stem = d.type === "round" ? Math.max(RULES.stem, u * 3.2) : 0;
    const y0 = surface(x);
    const y1 = pitchY(x) + up - (stem ? railW / 2 + stem : 0);
    const stemPath = `M${X(x)} ${Y(y1)} V${Y(pitchY(x) + up)}`;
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

  const railPaths = lines.map((line) => line.map(([x, y], i) => `${i ? "L" : "M"}${X(x)} ${Y(y + up)}`).join(" "));
  const cap = vre ? "butt" : "round";

  const endMark = (kind: EndKind, p: [number, number], dir: 1 | -1) => {
    const y = p[1] + up;
    if (kind === "return" && !vre) {
      const path = `M${X(p[0])} ${Y(y)} q${n1(dir * u * 5)} 0 ${n1(dir * u * 5)} ${n1(u * 5)} v${n1(u * 4)}`;
      return (
        <>
          <path d={path} fill="none" stroke={edge} strokeWidth={railW + u * 0.7} strokeLinecap="round" />
          <path d={path} fill="none" stroke={fill} strokeWidth={railW} strokeLinecap="round" />
        </>
      );
    }
    if (kind === "wall") return <rect x={X(p[0] + (dir > 0 ? u * 0.5 : -u * 5.5))} y={Y(y + u * 14)} width={n1(u * 5)} height={n1(u * 28)} fill="#707a88" />;
    return null;
  };

  // The long label where there is room for it, the bare number where there is not.
  const fit = (long: string, short: string, room: number) => (long.length * small * 0.46 <= room ? long : short);
  const [firstFlight] = flights;
  // The height is shown just past a post, so its label sits in the gap before the next one.
  const [before, after] = g.posts.filter((x) => x < firstFlight.L).slice(-2);
  const between = !wall && after !== undefined;
  const hx = between ? before + u * 6 : firstFlight.L * 0.62;
  // It must also stay above the slope, which climbs toward it.
  const clear = firstFlight.R ? ((H * 0.5) / firstFlight.R) * firstFlight.L : L;
  const heightLabel = fit(`${H} mm high`, `${H} mm`, Math.min(clear, between ? after - hx - u * 5 : two && !carry ? firstFlight.L * 0.38 : L));
  const hy0 = pitchY(hx);
  const hy1 = hy0 + H;
  const tick = u * 1.6;
  // The landing is measured from its front edge to where the upper pitch line comes down on it.
  const landingSays = measured ? metres(landingLong) : aboutMetres(landingLong);
  const landingPaint = measured ? BLUE : "#5b7bb0";

  /** The slope of one flight, dimensioned under its steps, and its rail, dimensioned above. */
  const flightWords = (f: Flight, i: number) => {
    const angle = Math.atan2(f.R, f.L);
    const deg = n1((-angle * 180) / Math.PI);
    const tx = -Math.sin(angle) * tick;
    const ty = Math.cos(angle) * tick;
    const pitchTick = (x: number, y: number) => `M${X(x - tx)} ${Y(y - ty)} L${X(x + tx)} ${Y(y + ty)}`;
    const [mx, my] = [f.x + f.L / 2, f.y + f.R / 2];
    // Under the steps, clear of the posts.
    const under = my - ((f.steps?.r ?? 0) * Math.cos(angle) + small * 1.1) / Math.cos(angle);
    const above = my + up + u * 7;
    // The upper slope is a bare number, clear of the word on the landing.
    const slopeWords = i === 0 ? fit(`${metres(f.slope)} along the steps`, metres(f.slope), f.slope) : metres(f.slope);
    const railWords = carry ? (i === 0 ? fit(`${metres(g.rail)} rail in all`, metres(g.rail), f.slope * 1.25) : "") : two ? fit(`${metres(g.rails[i])} rail`, metres(g.rails[i]), f.slope) : `${metres(g.rail)} rail`;
    return (
      <g key={i}>
        {f.steps && (
          <>
            <path d={`M${X(f.x)} ${Y(f.y)} L${X(f.x + f.L)} ${Y(f.y + f.R)}`} stroke="#586374" strokeWidth={u * 0.4} strokeDasharray={`${u * 2} ${u * 1.5}`} />
            <path d={`${pitchTick(f.x, f.y)} ${pitchTick(f.x + f.L, f.y + f.R)}`} stroke="#586374" strokeWidth={u * 0.5} />
            <text x={X(mx)} y={Y(under)} fontSize={small.toFixed(0)} fontFamily={NUM_FONT} fontWeight="600" fill="#465162" textAnchor="middle" transform={`rotate(${deg} ${X(mx)} ${Y(under)})`}>
              {slopeWords}
            </text>
          </>
        )}
        <text x={X(mx)} y={Y(above)} fontSize={fs.toFixed(0)} fontFamily={NUM_FONT} fontWeight="600" fill="#1b2430" textAnchor="middle" transform={`rotate(${deg} ${X(mx)} ${Y(above)})`}>
          {railWords}
        </text>
      </g>
    );
  };

  const saysRails = g.rails.length > 1 ? `two handrails, ${metres(g.rails[0])} and ${metres(g.rails[1])} long,` : `the handrail: ${metres(g.rail)} long`;
  return (
    <svg viewBox={`0 0 ${W.toFixed(0)} ${Ht.toFixed(0)}`} role="img" aria-label={`Side view of ${saysRails} with ${g.supports} ${wall ? "wall brackets" : "posts"}`}>
      {/* A person gives the stair its scale. */}
      {!plain && (
        <g fill="#b3bbc6">
          <circle cx={X(personX)} cy={Y(1590)} r="115" />
          <rect x={X(personX - 170)} y={Y(1440)} width="340" height="1440" rx="150" />
        </g>
      )}
      <polygon points={ground.map(([x, y]) => `${X(x)},${Y(y)}`).join(" ")} fill="#c9ced6" stroke="#707a88" strokeWidth={u * 0.6} strokeLinejoin="round" />
      {!plain && flights.map(flightWords)}
      {!plain && two && (
        <>
          <path
            d={`M${X(landingFrom)} ${Y(firstFlight.R - u * 4)}H${X(landingFrom + landingLong)}${[landingFrom, landingFrom + landingLong].map((x) => `M${X(x)} ${Y(firstFlight.R)}V${Y(firstFlight.R - u * 6)}`).join("")}`}
            fill="none"
            stroke={landingPaint}
            strokeWidth={u * 0.6}
          />
          <text y={Y(firstFlight.R - u * 5 - small)} fontSize={small.toFixed(0)} fontFamily={NUM_FONT} fontWeight="600" textAnchor="middle">
            {(fit(`Landing, ${landingSays}`, "", landingLong) ? [`Landing, ${landingSays}`] : ["Landing", landingSays]).map((words, i) => (
              <tspan key={words} x={X(landingFrom + landingLong / 2)} dy={i ? (small * 1.1).toFixed(0) : 0} fill={words === "Landing" ? "#465162" : landingPaint}>
                {words}
              </tspan>
            ))}
          </text>
        </>
      )}
      {brackets}
      {posts}
      {railPaths.map((path) => (
        <g key={path}>
          <path d={path} fill="none" stroke={edge} strokeWidth={railW + u * 0.7} strokeLinecap={cap} strokeLinejoin="round" />
          <path d={path} fill="none" stroke={fill} strokeWidth={railW} strokeLinecap={cap} strokeLinejoin="round" />
        </g>
      ))}
      {/* Stainless that goes round a landing is joined where it changes direction. */}
      {carry &&
        isStainless(d) &&
        [flights[0].L, flights[1].x].map((x) => <path key={x} d={`M${X(x)} ${Y(pitchY(x) + up + railW * 0.95)} V${Y(pitchY(x) + up - railW * 0.95)}`} stroke={INK} strokeWidth={n1(Math.min(u * 0.8, 20))} />)}
      {lines.map((line, i) => (
        <g key={i}>
          {endMark(d.start, line[0], -1)}
          {endMark(d.end, line[line.length - 1], 1)}
        </g>
      ))}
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

/*
 * The stair pictures on the first question and the landing question: a small stair seen from above
 * one corner, with its rail, turning the same way as TurnView. x runs across the first flight, y up
 * it, z up. Boxes are listed from the back to the front, so each is drawn over the ones behind it.
 */
type P3 = [x: number, y: number, z: number];
type Box = { x: [number, number]; y: [number, number]; z: number };
export type StairKind = "straight" | "flat" | Turn;
const GO = 10;
const UP = 6;
const WIDE = 26;
const N = 4;
const RAIL_UP = 25;
/** Straight stairs climb to the right. A corner is seen from the right, and stairs that turn back from the left, so that nothing is hidden. */
const VIEW: Record<"ahead" | "corner" | "back", (p: P3) => [number, number]> = {
  ahead: ([x, y, z]) => [(y - x) * 0.87, -(x + y) * 0.5 - z],
  corner: ([x, y, z]) => [(x + y) * 0.87, (x - y) * 0.5 - z],
  back: ([x, y, z]) => [(x - y) * 0.87, -(x + y) * 0.5 - z],
};

/** `near` is a wall in front of the stair, drawn see-through. */
function stairParts(kind: StairKind): { boxes: Box[]; walls: P3[][]; near?: P3[]; rails: P3[][] } {
  /** Steps going up the page, back to front. The last one runs on to be the floor above. */
  const up = (n: number, y0: number, z0: number, last = 0): Box[] =>
    Array.from({ length: n }, (_, i): Box => ({ x: [0, WIDE], y: [y0 + i * GO, y0 + (i + 1) * GO + (i === n - 1 ? last : 0)], z: z0 + (i + 1) * UP })).reverse();
  const top = N * GO;
  const z = N * UP;
  const h = z + RAIL_UP;
  const roof = h + z + 14;
  const back = top + WIDE;
  /** A wall behind the stair, along x = WIDE. */
  const beside = (from: number, to: number, high: number): P3[] => [[WIDE, from, 0], [WIDE, to, 0], [WIDE, to, high], [WIDE, from, high]];
  if (kind === "flat") return { boxes: [{ x: [0, WIDE], y: [0, 84], z: 6 }], walls: [beside(0, 84, 52)], rails: [[[WIDE, 8, 6 + RAIL_UP], [WIDE, 76, 6 + RAIL_UP]]] };
  if (kind === "straight") {
    const n = 7;
    return { boxes: up(n, GO, 0, 12), walls: [beside(-12, (n + 1) * GO + 12, n * UP + RAIL_UP + 12)], rails: [[[WIDE, 0, RAIL_UP], [WIDE, n * GO, n * UP + RAIL_UP]]] };
  }
  // Four steps, the landing, and four more. The landing is the top one of the lower four.
  const lower = up(N - 1, GO, 0);
  if (kind === "past") {
    return {
      boxes: [...up(N, back, z, 12), { x: [0, WIDE], y: [top, back], z }, ...lower],
      walls: [beside(-12, back + N * GO + 12, roof - 2)],
      rails: [[[WIDE, 0, RAIL_UP], [WIDE, top, h], [WIDE, back - GO, h], [WIDE, back + (N - 1) * GO, h + z]]],
    };
  }
  const first: P3[] = [[0, 0, RAIL_UP], [0, top, h]];
  const left: P3[] = [[0, -12, 0], [0, back, 0], [0, back, roof], [0, -12, roof]];
  if (kind === "corner") {
    const end = WIDE + N * GO + 12;
    const upper = Array.from({ length: N }, (_, i): Box => ({ x: [WIDE + i * GO, WIDE + (i + 1) * GO + (i === N - 1 ? 12 : 0)], y: [top, back], z: z + (i + 1) * UP }));
    return {
      boxes: [{ x: [0, WIDE], y: [top, back], z }, ...lower, ...upper],
      walls: [[[0, back, 0], [end, back, 0], [end, back, roof], [0, back, roof]], left],
      rails: [[...first, [0, back, h], [WIDE - GO, back, h], [WIDE + (N - 1) * GO, back, h + z]]],
    };
  }
  const upper = Array.from({ length: N }, (_, i): Box => ({ x: [WIDE, 2 * WIDE], y: [top - (i + 1) * GO, top - i * GO], z: z + (i + 1) * UP }));
  return {
    boxes: [{ x: [0, 2 * WIDE], y: [top, back], z }, ...upper, ...lower],
    walls: [
      [[0, back, 0], [2 * WIDE, back, 0], [2 * WIDE, back, roof], [0, back, roof]],
      [[2 * WIDE, back, 0], [2 * WIDE, 0, 0], [2 * WIDE, 0, roof], [2 * WIDE, back, roof]],
    ],
    near: left,
    rails: [[...first, [0, back, h], [2 * WIDE, back, h], [2 * WIDE, top + GO, h], [2 * WIDE, top - (N - 1) * GO, h + z]]],
  };
}

/** A small stair with its rail. `carry` runs the rail round the landing, and not only up each set of steps. */
export function StairArt({ kind, carry = false, hand = "right" }: { kind: StairKind; carry?: boolean; hand?: HandrailDesign["hand"] }) {
  const { boxes, walls, near, rails } = stairParts(kind);
  const mirror = hand === "left" && (kind === "corner" || kind === "back") ? -1 : 1;
  const at = (p: P3): [number, number] => {
    const [x, y] = VIEW[kind === "corner" || kind === "back" ? kind : "ahead"](p);
    return [x * mirror, y];
  };
  const face = (points: P3[]) => points.map((p) => at(p).map((v) => v.toFixed(1)).join(" ")).join(" L");
  const lines = kind === "straight" || kind === "flat" || carry ? rails : rails.flatMap((line) => [line.slice(0, 2), line.slice(-2)]);
  const floor: P3[] = [[0, -12, 0], [WIDE, -12, 0], [WIDE, GO, 0], [0, GO, 0]];
  const all = [...boxes.flatMap(({ x, y, z }) => [at([x[0], y[0], 0]), at([x[1], y[0], 0]), at([x[0], y[1], 0]), at([x[1], y[0], z]), at([x[1], y[1], z])]), ...[...rails, ...walls, near ?? [], floor].flat().map(at)];
  const xs = all.map(([x]) => x);
  const ys = all.map(([, y]) => y);
  const pad = 5;
  const [x0, x1, y0, y1] = [Math.min(...xs) - pad, Math.max(...xs) + pad, Math.min(...ys) - pad, Math.max(...ys) + pad];
  return (
    <svg viewBox={[x0, y0, x1 - x0, y1 - y0].map((v) => v.toFixed(1)).join(" ")} aria-hidden="true">
      {walls.map((points, i) => (
        <path key={i} d={`M${face(points)}Z`} fill={i ? "#dfe4ea" : "#e9ecf0"} stroke="#cdd3db" strokeWidth=".8" strokeLinejoin="round" />
      ))}
      {kind !== "flat" && <path d={`M${face(floor)}Z`} fill="#dfe4ea" />}
      {boxes.map(({ x: [a, b], y: [c, e], z }, i) => {
        const side = kind === "corner" ? b : a;
        return (
          <g key={i} stroke={LINE} strokeWidth=".8" strokeLinejoin="round">
            <path d={`M${face([[side, c, 0], [side, e, 0], [side, e, z], [side, c, z]])}Z`} fill="#b9c0ca" />
            <path d={`M${face([[a, c, 0], [b, c, 0], [b, c, z], [a, c, z]])}Z`} fill="#ccd2da" />
            <path d={`M${face([[a, c, z], [b, c, z], [b, e, z], [a, e, z]])}Z`} fill="#fbfcfd" />
          </g>
        );
      })}
      {near && <path d={`M${face(near)}Z`} fill="#8fa0b5" fillOpacity=".16" stroke="#8fa0b5" strokeWidth=".8" strokeLinejoin="round" />}
      {lines.map((line, i) => (
        <path key={i} d={`M${face(line)}`} fill="none" stroke={INK} strokeWidth="4.4" strokeLinecap="round" strokeLinejoin="round" />
      ))}
    </svg>
  );
}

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

/** The part of the measuring picture that shows one measurement. The rest are shown whole. */
const CLOSE_UP: Partial<Record<SizeKey, string>> = { rise: "62 66 130 82", going: "128 18 130 82" };

/** What to measure, with the measurement being typed picked out and its number shown in place. `keys` are the measurements to show; `only` shows one by itself, without words, to sit beside its box on a phone. */
export function MeasureGuide({ d, keys, active: typing, typed, only }: { d: HandrailDesign; keys: SizeKey[]; active: SizeKey | null; typed: Partial<Record<SizeKey, string>>; only?: SizeKey }) {
  const active = only ?? typing;
  const has = (key: SizeKey) => only === undefined || only === key;
  // A close-up carries no words: the label and the box are right beside it.
  const box = (whole: string) => (only && CLOSE_UP[only]) || whole;
  const shown = (key: SizeKey, name: string, unit: string) => (typed[key]?.trim() ? `${typed[key]?.trim()}${unit}` : name);
  const tone = (key: SizeKey) => (active === null || active === key ? BLUE : "#8b98ab");
  const weight = (key: SizeKey) => (only && !CLOSE_UP[only] ? 7 : active === key ? 3.5 : 2);
  const text = (key: SizeKey, x: number, y: number, words: string, anchor: "start" | "middle" | "end" = "middle") =>
    only === undefined && (
      <text x={x} y={y} fontSize="15" fontWeight="700" fill={tone(key)} textAnchor={anchor} fontFamily={NUM_FONT}>
        {words}
      </text>
    );
  /** A word that names a part of the picture and is not a size. */
  const note = (x: number, y: number, words: string, paint = "#465162", anchor: "start" | "middle" | "end" = "middle", halo = paint === BLUE ? "#fbfcfd" : "none") =>
    only === undefined && (
      <text x={x} y={y} fontSize="13" fontWeight="600" fill={paint} textAnchor={anchor} fontFamily={NUM_FONT} stroke={halo} strokeWidth="4" paintOrder="stroke">
        {words}
      </text>
    );
  const landing = d.place === "landing";
  const [first] = keys;

  if (first === "flat") {
    return (
      <svg viewBox="0 0 340 130" role="img" aria-label="Measure the full length the rail will run">
        <path d="M0 112H340V130H0Z" fill={FILL} />
        <path d="M0 112H340" stroke={LINE} strokeWidth="2" />
        <path d="M40 60H300" stroke={INK} strokeWidth="8" strokeLinecap="round" />
        <path d="M40 34H300M40 22v24M300 22v24" stroke={tone("flat")} strokeWidth={weight("flat")} />
        {text("flat", 170, 22, shown("flat", "Length of the rail", " mm"))}
      </svg>
    );
  }

  if (first === "landing1") {
    // A straight board down the steps after the landing shows where their pitch line comes down on it.
    const past = d.turn === "past";
    const board = (
      <svg viewBox="0 24 340 144" role="img" aria-label={`Lay a straight board down the front edges of the steps after the landing and mark where it touches the landing.${past ? " Measure from the front edge of the landing to the mark." : ""}`}>
        <path d={past ? "M0 172V148H30V124H74V100H236V76H280V52H324V28H340V172Z" : "M0 172V130H196V104H244V78H292V52H340V172Z"} fill={FILL} stroke={LINE} strokeWidth="2" strokeLinejoin="round" />
        {past ? (
          <>
            <path d="M190.5 95.5L336 16" stroke="#b98a4e" strokeWidth="7" />
            <path d="M74 80H192M74 71v18M192 71v18" stroke={tone("landing1")} strokeWidth={weight("landing1") + 0.5} fill="none" />
            {text("landing1", 133, 70, shown("landing1", "Landing", " mm"))}
            <path d="M192 100V118" stroke={BLUE} strokeWidth="3" />
            {note(192, 133, "Your mark", BLUE)}
          </>
        ) : (
          <>
            <path d="M146.5 125.5L342 19.7" stroke="#b98a4e" strokeWidth="7" />
            <path d="M148 130V146" stroke={BLUE} strokeWidth="3" />
            {note(148, 161, "Your mark", BLUE)}
            {note(60, 122, "Landing")}
          </>
        )}
        {note(past ? 222 : 196, past ? 42 : 66, "Straight board")}
      </svg>
    );
    if (past) return board;

    // The landing from above, with the tape along each side of it that a rail would follow.
    const W = 340;
    const flip = d.hand === "left";
    const corner = d.turn === "corner";
    const X = (x: number) => (flip ? W - x : x);
    const [l, t, r, b] = corner ? [40, 30, 200, 170] : [30, 30, 310, 140];
    const low = b + 66;
    const mid = (l + r) / 2;
    const deep = 22; // one step
    const rect = (x0: number, y0: number, x1: number, y1: number, paint: string) => <path d={`M${X(x0)} ${y0}H${X(x1)}V${y1}H${X(x0)}Z`} fill={paint} stroke={LINE} strokeWidth="1.4" strokeLinejoin="round" />;
    /** The edges of the steps, across the way they climb. */
    const treads = (from: number, to: number, edge: (v: number) => string) => {
      const n = Math.floor(Math.abs(to - from) / deep);
      return <path d={Array.from({ length: n }, (_, i) => edge(from + Math.sign(to - from) * deep * (i + 1))).join("")} stroke={LINE} strokeWidth="1.2" />;
    };
    const level = (y0: number, y1: number) => (x: number) => `M${X(x)} ${y0}V${y1}`;
    const across = (x0: number, x1: number) => (y: number) => `M${X(x0)} ${y}H${X(x1)}`;
    const gap = 15;
    const tapes: { key: SizeKey; from: [number, number]; to: [number, number]; name: string; at: [number, number]; anchor: "start" | "middle" | "end" }[] = corner
      ? [
          { key: "landing1", from: [l + gap, b], to: [l + gap, t], name: "To the corner", at: [l + gap + 10, b - 18], anchor: "start" },
          { key: "landing2", from: [l, t + gap], to: [r - deep, t + gap], name: "After the corner", at: [l + gap + 19, t + gap + 20], anchor: "start" },
        ]
      : [
          { key: "landing1", from: [l + gap, b], to: [l + gap, t], name: "First side", at: [l + gap + 10, b - 14], anchor: "start" },
          { key: "landing2", from: [l, t + gap], to: [r, t + gap], name: "Across the back", at: [mid, t + gap + 20], anchor: "middle" },
          { key: "landing3", from: [r - gap, t], to: [r - gap, b - deep], name: "Last side", at: [r - gap - 10, b - deep - 9], anchor: "end" },
        ];
    const other = { start: "end", middle: "middle", end: "start" } as const;
    const tape = ({ key, from: [x0, y0], to: [x1, y1] }: (typeof tapes)[number]) => {
      const end = (x: number, y: number) => (y0 === y1 ? `M${X(x)} ${y - 9}v18` : `M${X(x) - 9} ${y}h18`);
      return <path key={key} d={`M${X(x0)} ${y0}L${X(x1)} ${y1}${end(x0, y0)}${end(x1, y1)}`} fill="none" stroke={tone(key)} strokeWidth={weight(key) + 0.5} />;
    };
    /** A square corner, in from where the two tapes meet. */
    const square = (x: number, dir: 1 | -1) => (
      <g key={x}>
        <path d={`M${X(x + dir * (gap + 15))} ${t + gap}V${t + gap + 15}H${X(x + dir * gap)}`} fill="none" stroke={INK} strokeWidth="1.5" />
        {only === undefined && (
          <text x={X(x + dir * (gap + 6))} y={t + gap + 41} fontSize="14" fontWeight="700" fill={INK} textAnchor={(dir === 1) !== flip ? "start" : "end"} fontFamily={NUM_FONT}>
            90°
          </text>
        )}
      </g>
    );
    const walls = corner ? `M${X(l - 4)} ${low}V${t - 4}H${X(330)}` : `M${X(l - 4)} ${low}V${t - 4}H${X(r + 4)}V${low}`;
    return (
      <>
        {board}
        <svg viewBox={`0 ${t - 40} ${W} ${low - t + 46}`} role="img" aria-label={`From above: measure each side of the landing where the rail would go, ${corner ? "up to the corner, then from the corner to your mark" : "to the first corner, across the back, then back to your mark"}`}>
          {rect(l, b, corner ? r : mid - 5, low, FILL)}
          {treads(b, low, across(l, corner ? r : mid - 5))}
          {corner ? rect(r, t, 330, b, FILL) : rect(mid + 5, b, r, low, FILL)}
          {corner ? treads(r, 330, level(t, b)) : treads(b, low, across(mid + 5, r))}
          {rect(l, t, r, b, "#fbfcfd")}
          {/* The mark, one step out from the first step up. */}
          <path d={corner ? level(t, b)(r - deep) : across(mid + 5, r)(b - deep)} stroke={BLUE} strokeWidth="2" strokeDasharray="6 5" />
          {onWall(d) && <path d={walls} fill="none" stroke="#707a88" strokeWidth="8" />}
          {square(l, 1)}
          {!corner && square(r, -1)}
          {[...tapes].sort((a, z) => Number(a.key === active) - Number(z.key === active)).map(tape)}
          {tapes.map(({ key, at: [x, y], name, anchor }) => (
            <g key={key}>{text(key, X(x), y, shown(key, name, " mm"), flip ? other[anchor] : anchor)}</g>
          ))}
          {corner ? note(X(r - deep - 6), b - 48, "Your mark", BLUE, flip ? "start" : "end") : note(X(mid + 12), b - 6, "Your mark", BLUE, flip ? "end" : "start")}
          {note(X(l - 8), t - 16, "The landing from above", undefined, flip ? "end" : "start")}
          {note(X(corner ? mid : (l + mid) / 2), b + 38, "Steps up to it", undefined, "middle", FILL)}
          {note(X(corner ? 265 : (mid + r) / 2), corner ? b - 16 : b + 38, "Steps after it", undefined, "middle", FILL)}
        </svg>
      </>
    );
  }

  if (first === "risers") {
    // Their own stair once it is counted, with every step numbered. The last one is the step onto the floor above, which people miss.
    const said = (key: SizeKey) => {
      const n = Number(typed[key]);
      return Number.isInteger(n) && n >= 2 && n <= 40 ? n : undefined;
    };
    if (landing && d.turn !== "past") {
      const shown: HandrailDesign = { ...d, measure: "steps", rise: 175, going: 280, risers: said("risers") ?? 7, risers2: said("risers2") ?? 6 };
      return <TurnView d={shown} g={geometry(shown)} count={[tone("risers"), tone("risers2")]} />;
    }
    const lower = said("risers") ?? (landing ? (said("risers2") ? 7 : 3) : 5);
    const upper = landing ? (said("risers2") ?? (said("risers") ? 6 : 3)) : 0;
    const all = lower + upper;
    const left = landing ? 42 : 88;
    const flat = landing ? 62 : 0;
    const go = (340 - left - flat - (landing ? 54 : 70)) / Math.max(1, all - (landing ? 2 : 1));
    const up = Math.min(146 / all, go * 0.72);
    const floor = 190;
    const mid = floor - lower * up;
    const top = mid - upper * up;
    const second = left + (lower - 1) * go + flat;
    const flights: [SizeKey, number, number, number][] = [["risers", lower, left, floor]];
    if (landing) flights.push(["risers2", upper, second, mid]);
    const path = flights.map(([, n, x, y]) => Array.from({ length: n }, (_, i) => `H${(x + i * go).toFixed(1)}V${(y - (i + 1) * up).toFixed(1)}`).join("")).join("");
    // Every step has its number while there is room, then only the first, the last and each fifth.
    const size = Math.min(12, go * 0.42, up * 0.62);
    const roomy = size >= 6;
    const small = (x: number, y: number, words: string, anchor: "start" | "middle" | "end" = "start") => (
      <text x={x} y={y} fontSize="13" fontWeight="600" fill="#465162" textAnchor={anchor} fontFamily={NUM_FONT}>
        {words}
      </text>
    );
    return (
      <svg viewBox={`0 ${(top - 26).toFixed(1)} 340 ${(floor + 16 - top + 26).toFixed(1)}`} role="img" aria-label={landing ? "Count every step up to the landing, then every step from the landing to the top floor. Count the last step onto each." : "Count every step up, including the last one onto the top floor."}>
        <path d={`M0 ${floor + 40}V${floor}${path}H340V${floor + 40}Z`} fill={FILL} stroke={LINE} strokeWidth="1.6" strokeLinejoin="round" />
        {flights.map(([key, n, x, y]) =>
          Array.from({ length: n }, (_, i) => i + 1)
            .filter((i) => roomy || i === 1 || i === n || (i % 5 === 0 && n - i > 2))
            .map((i) => {
              const radius = roomy ? size : 8;
              const [cx, cy] = [x + (i - 1) * go + radius + 2.5, y - i * up + radius + 2.5];
              return (
                <g key={`${key}${i}`}>
                  <circle cx={cx} cy={cy} r={radius} fill={tone(key)} />
                  <text x={cx} y={cy + radius * 0.44} fontSize={(radius * 1.26).toFixed(1)} fontWeight="700" fill="#fff" textAnchor="middle" fontFamily={NUM_FONT}>
                    {i}
                  </text>
                </g>
              );
            }),
        )}
        {small(6, floor - 6, landing ? "Floor" : "Bottom floor")}
        {landing && small(left + (lower - 1) * go + (flat - 4) / 2, mid - 6, "Landing", "middle")}
        {small(336, top - 6, "Top floor", "end")}
      </svg>
    );
  }

  if (first === "rise" || first === "going") {
    // Three steps close up. The front edge of each step overhangs the one below, as most do.
    const tread = (x: number, y: number) => `L${x} ${y + 9}H${x - 10}V${y}`;
    return (
      <svg viewBox={box("0 16 340 188")} role="img" aria-label="Measure the height from one step to the next, and the depth from front edge to front edge.">
        <path d={`M0 210V188H70${tread(70, 134)}H160${tread(160, 80)}H250${tread(250, 26)}H340V210Z`} fill={FILL} stroke={LINE} strokeWidth="2" strokeLinejoin="round" />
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
  if (landing && only !== "angle") {
    // Two flights with a landing between. Each slope runs from the front edge of its top step down to the floor or landing below.
    const along = (key: SizeKey, x1: number, y1: number, x2: number, y2: number, name: string) => {
      const deg = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI;
      const [mx, my] = [(x1 + x2) / 2 - 7, (y1 + y2) / 2 - 10];
      return (
        <>
          <path d={`M${x1} ${y1}L${x2} ${y2}`} stroke={tone(key)} strokeWidth={has(key) ? weight(key) + 1 : 2} />
          {only === undefined && (
            <text x={mx} y={my} fontSize="15" fontWeight="700" fill={tone(key)} textAnchor="middle" fontFamily={NUM_FONT} transform={`rotate(${deg.toFixed(1)} ${mx} ${my})`}>
              {shown(key, name, " mm")}
            </text>
          )}
        </>
      );
    };
    return (
      <svg viewBox="0 16 340 188" role="img" aria-label={`Measure along the front edges of the lower steps, then the upper steps, and the ${byAngle ? "angle" : "height"} of the stair`}>
        <path d="M0 210V190H46V168H78V146H110V124H196V102H228V80H260V58H340V210Z" fill={FILL} stroke={LINE} strokeWidth="2" strokeLinejoin="round" />
        {along("slope", 14, 190, 110, 124, "Lower")}
        {along("slope2", 164, 124, 260, 58, "Upper")}
        {byAngle ? (
          <>
            {has("angle") && <path d="M66 190A52 52 0 0 0 57 160.5" fill="none" stroke={tone("angle")} strokeWidth={weight("angle")} />}
            {text("angle", 74, 186, shown("angle", "Angle", "°"), "start")}
          </>
        ) : (
          <>
            {has("srise") && <path d="M306 190V58M298 190h16" stroke={tone("srise")} strokeWidth={weight("srise")} />}
            {text("srise", 298, 138, shown("srise", "Height", " mm"), "end")}
          </>
        )}
      </svg>
    );
  }
  return (
    <svg viewBox="0 16 340 188" role="img" aria-label={`Measure along the front edges of the steps, from the top step down to the bottom floor, and the ${byAngle ? "angle" : "height"} of the stair`}>
      <path d="M0 210V190H76V158H122V126H168V94H214V62H260V30H340V210Z" fill={FILL} stroke={LINE} strokeWidth="2" strokeLinejoin="round" />
      <path d="M30 190L260 30" stroke={tone("slope")} strokeWidth={has("slope") ? weight("slope") + 1 : 2} />
      {has("slope") && <path d="M23 180l14 20M253 20l14 20" stroke={tone("slope")} strokeWidth={only ? 7 : 2.5} />}
      {only === undefined && (
        <text x="107" y="118" fontSize="15" fontWeight="700" fill={tone("slope")} textAnchor="middle" fontFamily={NUM_FONT} transform="rotate(-34.8 107 118)">
          {shown("slope", "Length along the steps", " mm")}
        </text>
      )}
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
          {only === undefined && (
            <text x="98" y="181" fontSize="15" fontWeight="700" fill={active === null || active === "angle" ? BLUE : "#586374"} fontFamily={NUM_FONT}>
              {shown("angle", "Angle", "°")}
            </text>
          )}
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
