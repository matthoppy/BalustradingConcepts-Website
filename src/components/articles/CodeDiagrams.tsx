import type { ReactNode } from "react";
import type { DiagramId } from "@/content/articles/types";

/**
 * Our own drawings of the main Building Code sizes. Each one is to scale (the px-per-mm is at the
 * top of the drawing), 360 wide so the writing stays readable on a phone.
 */

const BLUE = "hsl(var(--primary))";
const INK = "#1f2937";
const METAL = "#374151";
const GROUND = "#cbd5c0";
const CONCRETE = "#d6d9dd";
const TIMBER = "#c9a77c";
const BAD = "#c2261c";
const GOOD = "#15803d";

const Frame = ({ height, label, children }: { height: number; label: string; children: ReactNode }) => (
  <svg viewBox={`0 0 360 ${height}`} role="img" aria-label={label} className="mx-auto block h-auto w-full max-w-xl" fontFamily="'Open Sans', system-ui, sans-serif" fontSize={14}>
    {children}
  </svg>
);

const Text = ({ x, y, children, anchor = "start", fill = INK, bold = false }: { x: number; y: number; children: ReactNode; anchor?: "start" | "middle" | "end"; fill?: string; bold?: boolean }) => (
  <text x={x} y={y} textAnchor={anchor} fill={fill} fontWeight={bold ? 700 : 400}>
    {children}
  </text>
);

/** A dimension line between two points on one axis, with end ticks. */
const Dim = ({ x1, y1, x2, y2, colour = BLUE }: { x1: number; y1: number; x2: number; y2: number; colour?: string }) => {
  const upright = x1 === x2;
  return (
    <g stroke={colour} strokeWidth={1.5}>
      <line x1={x1} y1={y1} x2={x2} y2={y2} />
      {[[x1, y1], [x2, y2]].map(([x, y]) => (
        <line key={`${x}-${y}`} x1={upright ? x - 5 : x} x2={upright ? x + 5 : x} y1={upright ? y : y - 5} y2={upright ? y : y + 5} />
      ))}
    </g>
  );
};

const Cross = ({ x, y, r = 9 }: { x: number; y: number; r?: number }) => (
  <g>
    <circle cx={x} cy={y} r={r + 3} fill="#fff" stroke={BAD} strokeWidth={2} />
    <path d={`M${x - r / 2} ${y - r / 2}L${x + r / 2} ${y + r / 2}M${x + r / 2} ${y - r / 2}L${x - r / 2} ${y + r / 2}`} stroke={BAD} strokeWidth={2.5} strokeLinecap="round" />
  </g>
);

const Tick = ({ x, y }: { x: number; y: number }) => (
  <g>
    <circle cx={x} cy={y} r={12} fill="#fff" stroke={GOOD} strokeWidth={2} />
    <path d={`M${x - 5} ${y}l4 4 7 -8`} fill="none" stroke={GOOD} strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" />
  </g>
);

/** Deck balustrade seen from the front, 0.14 px per mm. */
const Balustrade = () => {
  const deck = 206;
  const top = deck - 140;
  const ground = deck + 140;
  const bars = Array.from({ length: 14 }, (_, i) => 114.4 + (i + 1) * 13.9);
  return (
    <Frame height={376} label="Deck balustrade: at least 1000 mm high above the deck, no gap a 100 mm ball could pass through, no footholds between 150 and 760 mm, needed where the fall is 1 metre or more.">
      <rect x={0} y={ground} width={360} height={30} fill={GROUND} />
      <rect x={122} y={deck + 14} width={14} height={ground - deck - 14} fill={TIMBER} />
      <rect x={300} y={deck + 14} width={14} height={ground - deck - 14} fill={TIMBER} />
      <rect x={102} y={deck} width={232} height={14} fill={TIMBER} />
      {/* the band with no footholds: 150 to 760 mm */}
      <rect x={117} y={deck - 106.4} width={201} height={85.4} fill={BLUE} opacity={0.13} />
      <rect x={110} y={top} width={7} height={140} fill={METAL} />
      <rect x={318} y={top} width={7} height={140} fill={METAL} />
      <rect x={106} y={top} width={223} height={6} fill={METAL} />
      <rect x={117} y={deck - 16} width={201} height={4} fill={METAL} />
      {bars.map((x) => (
        <rect key={x} x={x - 1.2} y={top + 6} width={2.4} height={120} fill={METAL} />
      ))}
      {/* 100 mm ball in front of a gap */}
      <line x1={219} y1={deck - 118} x2={219} y2={44} stroke={BLUE} strokeWidth={1.5} />
      <circle cx={219} cy={deck - 125} r={7} fill="#f59e0b" stroke={INK} strokeWidth={1.2} />
      <Text x={218} y={20} anchor="middle" bold>No gap a 100 mm ball</Text>
      <Text x={218} y={37} anchor="middle" bold>could fit through</Text>
      <rect x={154} y={deck - 74} width={128} height={38} fill="#fff" opacity={0.92} />
      <Text x={218} y={deck - 58} anchor="middle">No footholds from</Text>
      <Text x={218} y={deck - 42} anchor="middle">150 to 760 mm</Text>
      <Dim x1={88} y1={top} x2={88} y2={deck} />
      <Text x={78} y={deck - 74} anchor="end" bold>1000 mm</Text>
      <Text x={78} y={deck - 57} anchor="end">or more</Text>
      <Dim x1={160} y1={deck} x2={160} y2={ground} />
      <Text x={172} y={deck + 72} bold>Needed if the fall</Text>
      <Text x={172} y={deck + 89} bold>is 1 m or more</Text>
      <Text x={12} y={ground + 20}>Ground</Text>
    </Frame>
  );
};

/** Home stair from the side, 0.13 px per mm: five 180 mm risers, 280 mm treads. */
const Stair = () => {
  const s = 0.13;
  const rise = 180 * s;
  const going = 280 * s;
  const x0 = 122;
  const floor = 300;
  const nosing = (i: number) => ({ x: x0 + i * going, y: floor - (i + 1) * rise });
  const outline = [0, 1, 2, 3, 4].map((i) => `V${nosing(i).y}H${i < 4 ? nosing(i + 1).x : 360}`).join("");
  const rail = 950 * s;
  const first = nosing(0);
  const last = nosing(4);
  return (
    <Frame height={330} label="Stair handrail: the top of the rail is 900 to 1000 mm straight up from the line of the nosings, and it runs the full length of the stair, 45 to 60 mm clear of the wall.">
      <path d={`M0 ${floor}H${x0}${outline}V330H0Z`} fill={CONCRETE} />
      <path d={`M0 ${floor}H${x0}${outline}`} fill="none" stroke={INK} strokeWidth={1.5} />
      <line x1={first.x} y1={first.y} x2={last.x} y2={last.y} stroke={BLUE} strokeWidth={1.5} strokeDasharray="5 4" />
      <line x1={first.x} y1={first.y - rail} x2={last.x} y2={last.y - rail} stroke={METAL} strokeWidth={6} strokeLinecap="round" />
      {[1, 3].map((i) => (
        <g key={i}>
          <path d={`M${nosing(i).x} ${nosing(i).y - rail}v10`} stroke={METAL} strokeWidth={3} />
          <circle cx={nosing(i).x} cy={nosing(i).y - rail + 12} r={4} fill={METAL} />
        </g>
      ))}
      <Dim x1={nosing(2).x} y1={nosing(2).y - rail - 3} x2={nosing(2).x} y2={nosing(2).y} />
      <Text x={nosing(2).x - 9} y={nosing(2).y - 54} anchor="end" bold>900 to</Text>
      <Text x={nosing(2).x - 9} y={nosing(2).y - 38} anchor="end" bold>1000 mm</Text>
      <Text x={14} y={floor - 34}>Line of the</Text>
      <Text x={14} y={floor - 18}>nosings</Text>
      <path d={`M88 ${floor - 32}L${first.x - 3} ${first.y - 2}`} stroke={BLUE} strokeWidth={1.5} />
      {/* wall clearance, looking along the rail, 0.6 px per mm */}
      <g>
        <rect x={12} y={34} width={12} height={92} fill={CONCRETE} />
        <path d="M24 102H66V86" fill="none" stroke={METAL} strokeWidth={5} />
        <circle cx={66} cy={74} r={12} fill={METAL} />
        <Dim x1={24} y1={50} x2={54} y2={50} />
        <Text x={14} y={24} bold>45 to 60 mm</Text>
        <Text x={86} y={78}>clear of</Text>
        <Text x={86} y={94}>the wall</Text>
      </g>
      <Text x={352} y={22} anchor="end">Rail runs the full length</Text>
    </Frame>
  );
};

/** Pool fence from the side, 0.12 px per mm. */
const PoolBase = ({ height, label, children }: { height: number; label: string; children: ReactNode }) => {
  const g = 208;
  const fx = 214;
  return (
    <Frame height={height} label={label}>
      <path d={`M0 ${g}H282V${g + 46}H360V${height}H0Z`} fill={GROUND} />
      <rect x={282} y={g + 8} width={78} height={38} fill="#7cc4e8" />
      <line x1={282} x2={360} y1={g + 8} y2={g + 8} stroke="#3b93c4" strokeWidth={2} />
      {/* clear zone: a 1200 mm sweep from the top of the fence, outside */}
      <path d={`M${fx} ${g - 144}H${fx - 144}A144 144 0 0 0 ${fx} ${g}Z`} fill={BAD} opacity={0.09} />
      <path d={`M${fx} ${g - 144}H${fx - 144}A144 144 0 0 0 ${fx} ${g}`} fill="none" stroke={BAD} strokeWidth={1.5} strokeDasharray="5 4" />
      <rect x={fx} y={g - 144} width={6} height={144} fill={METAL} />
      <Dim x1={fx - 12} y1={g - 144} x2={fx - 12} y2={g} />
      <Text x={fx - 20} y={g - 118} anchor="end" bold>Min. 1200 mm</Text>
      <Text x={fx - 20} y={g - 101} anchor="end">from outside</Text>
      <Dim x1={fx - 144} y1={g - 158} x2={fx} y2={g - 158} colour={BAD} />
      <Text x={fx - 72} y={g - 168} anchor="middle" bold fill={BAD}>Keep clear, 1200 mm</Text>
      <Text x={12} y={18} bold>Outside</Text>
      <Text x={348} y={18} anchor="end" bold>Pool side</Text>
      {children}
    </Frame>
  );
};

const Pool = () => (
  <PoolBase height={280} label="Pool fence: at least 1200 mm high from the ground outside, with nothing a child could climb within a 1200 mm sweep from the top of the fence.">
    {/* pot plant 600 mm out */}
    <path d="M128 208l-4 -40h34l-4 40Z" fill="#a8623d" />
    <path d="M141 168c-20 -8 -20 -28 -8 -34 4 -12 20 -10 20 0 12 6 8 28 -12 34Z" fill="#5b8f4e" />
    <Cross x={141} y={184} />
    <Text x={12} y={240}>Nothing to climb: pots, seats,</Text>
    <Text x={12} y={257}>trees, barbecues, heat pumps</Text>
  </PoolBase>
);

const HeatPump = () => (
  <PoolBase height={280} label="A heat pump or its cover must stay outside the 1200 mm sweep from the top of a pool fence.">
    {[26, 142].map((x) => (
      <g key={x}>
        <rect x={x} y={118} width={42} height={90} fill="#2b2f36" />
        {Array.from({ length: 9 }, (_, i) => (
          <line key={i} x1={x + 4} x2={x + 38} y1={128 + i * 9} y2={128 + i * 9} stroke="#7c848f" strokeWidth={2} />
        ))}
      </g>
    ))}
    <Tick x={47} y={163} />
    <Cross x={163} y={163} />
    <Text x={47} y={232} anchor="middle" fill={GOOD} bold>Fine here</Text>
    <Text x={163} y={232} anchor="middle" fill={BAD} bold>Not here</Text>
    <Text x={12} y={264}>A heat pump cover makes an easy step</Text>
  </PoolBase>
);

/** Pool fence on the boundary, 0.1 px per mm, with the neighbour's ground 300 mm lower. */
const PoolBoundary = () => {
  const g = 230;
  const fx = 118;
  const top = g - 180;
  return (
    <Frame height={300} label="Pool fence on a boundary: at least 1800 mm high from the pool side, with a 900 mm band near the top that can't be climbed, and at least 1000 mm from the water.">
      <path d={`M0 ${g + 30}H${fx}V${g}H${fx + 106}V${g + 46}H360V300H0Z`} fill={GROUND} />
      <rect x={fx + 106} y={g + 8} width={360 - fx - 106} height={38} fill="#7cc4e8" />
      <line x1={fx + 106} x2={360} y1={g + 8} y2={g + 8} stroke="#3b93c4" strokeWidth={2} />
      <rect x={fx + 6} y={top + 15} width={9} height={90} fill={GOOD} opacity={0.35} />
      <rect x={fx} y={top} width={6} height={210} fill={METAL} />
      <Dim x1={fx + 34} y1={top} x2={fx + 34} y2={g} />
      <Text x={fx + 44} y={g - 40} bold>1800 mm or more,</Text>
      <Text x={fx + 44} y={g - 23} bold>from your side</Text>
      <path d={`M${fx + 15} ${top + 40}H${fx + 40}`} stroke={GOOD} strokeWidth={1.5} />
      <rect x={fx + 42} y={top + 14} width={190} height={56} fill="#fff" />
      <Text x={fx + 44} y={top + 28} fill={GOOD} bold>Nothing to climb for</Text>
      <Text x={fx + 44} y={top + 45} fill={GOOD} bold>900 mm, starting within</Text>
      <Text x={fx + 44} y={top + 62} fill={GOOD} bold>150 mm of the top</Text>
      <Dim x1={fx + 6} y1={g + 22} x2={fx + 106} y2={g + 22} />
      <Text x={fx + 56} y={g + 46} anchor="middle" bold>1 m or more</Text>
      <Text x={12} y={24} bold>Neighbour</Text>
      <Text x={348} y={24} anchor="end" bold>Pool side</Text>
    </Frame>
  );
};

/** Fence limits side by side, 0.07 px per mm, with a 1.75 m person for size. */
const FenceLimits = () => {
  const g = 226;
  const h = (m: number) => m * 70;
  return (
    <Frame height={292} label="Fence limits: front solid fence 1.4 metres, front see-through fence 1.8 metres, side and back 2 metres. Above 2.5 metres any fence needs a building consent.">
      <rect x={0} y={g} width={360} height={66} fill={GROUND} />
      <line x1={8} x2={352} y1={g - h(2.5)} y2={g - h(2.5)} stroke={BAD} strokeWidth={1.5} strokeDasharray="6 4" />
      <Text x={8} y={g - h(2.5) - 24} fill={BAD} bold>2.5 m</Text>
      <Text x={8} y={g - h(2.5) - 8} fill={BAD}>Over this, you need a building consent</Text>
      <g fill="#8b95a1">
        <circle cx={26} cy={g - h(1.75) + 9} r={8} />
        <path d={`M16 ${g - h(1.75) + 34}q0 -14 10 -14t10 14v32h-4v${h(1.75) - 66}h-5v-${h(1.75) - 72}h-2v${h(1.75) - 72}h-5v-${h(1.75) - 66}h-4Z`} />
      </g>
      <rect x={54} y={g - h(1.4)} width={88} height={h(1.4)} fill={METAL} />
      <g fill={METAL}>
        <rect x={156} y={g - h(1.8)} width={88} height={4} />
        <rect x={156} y={g - 10} width={88} height={4} />
        {Array.from({ length: 12 }, (_, i) => (
          <rect key={i} x={156 + i * 7.73} y={g - h(1.8)} width={3} height={h(1.8)} />
        ))}
      </g>
      <rect x={258} y={g - h(2)} width={88} height={h(2)} fill={METAL} />
      <Text x={98} y={g - h(1.4) - 8} anchor="middle" bold fill={BLUE}>1.4 m</Text>
      <Text x={200} y={g - h(1.8) - 8} anchor="middle" bold fill={BLUE}>1.8 m</Text>
      <Text x={302} y={g - h(2) - 8} anchor="middle" bold fill={BLUE}>2 m</Text>
      <Text x={98} y={g + 24} anchor="middle" bold>Front</Text>
      <Text x={98} y={g + 42} anchor="middle">solid</Text>
      <Text x={200} y={g + 24} anchor="middle" bold>Front</Text>
      <Text x={200} y={g + 42} anchor="middle">half open</Text>
      <Text x={302} y={g + 24} anchor="middle" bold>Side and back</Text>
      <Text x={302} y={g + 42} anchor="middle">any style</Text>
    </Frame>
  );
};

const DIAGRAMS: Record<DiagramId, () => JSX.Element> = {
  balustrade: Balustrade,
  stair: Stair,
  pool: Pool,
  "pool-boundary": PoolBoundary,
  fence: FenceLimits,
  "heat-pump": HeatPump,
};

const CodeDiagram = ({ id, caption }: { id: DiagramId; caption: string }) => {
  const Drawing = DIAGRAMS[id];
  return (
    <figure className="my-8 border border-border bg-white px-2 py-4 sm:p-6">
      <Drawing />
      <figcaption className="mt-4 px-2 text-sm sm:px-0 text-muted-foreground">{caption}</figcaption>
    </figure>
  );
};

export default CodeDiagram;
