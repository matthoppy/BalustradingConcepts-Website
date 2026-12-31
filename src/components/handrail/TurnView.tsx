import { carriesOn, isStainless, isVre, onWall, RULES, type EndKind, type Geometry, type HandrailDesign } from "@/data/handrail";
import { NUM_FONT, aboutMetres, finish, metres } from "./finish";
import { bracketSpots, folds, pitchAt, railLines, surfaceAt } from "./layout";

type P3 = [x: number, y: number, z: number];
type P2 = [x: number, y: number];

const LINE = "#707a88";
const INK = "#1b2430";
const BLUE = "#1359cd";
const SOFT = "#465162";
const TOP = "#fbfcfd";
const FRONT = "#ccd2da";
const SIDE = "#b9c0ca";
/** How far above the stair it is seen from, and how far round to the side: enough to see the top of every upper step. */
const [LOOK_DOWN, ROUND] = [(32 * Math.PI) / 180, (33 * Math.PI) / 180];
const [DOWN_COS, DOWN_SIN, LONG, SHORT] = [Math.cos(LOOK_DOWN), Math.sin(LOOK_DOWN), Math.cos(ROUND), Math.sin(ROUND)];
/** Thickness shown where the wall in front is cut, mm. */
const WALL = 70;
/** Steps are drawn no wider than this, however wide the landing is, mm. */
const WIDEST = 1500;
/** Thickness of the upper steps and the top floor, mm. */
const SLAB = 200;


/**
 * Stairs that turn at a landing, to scale and seen from above one corner, so that the corner is a
 * corner. x runs across the lower steps, y up them and z up, in mm. The rail follows the outside of
 * the turn: up the left of the lower steps (x = 0), along the back of the landing and, where the
 * stairs turn back, down its right side. Everything is drawn from the back to the front.
 *
 * Stairs with one corner are seen from the right, looking into the corner of the room. Stairs that
 * turn back are seen from the left, where the upper steps stand behind the lower ones and hide none
 * of them; the wall in front is drawn see-through. `measured` says which sides of the landing are
 * the customer's own. `plain` leaves out the person and the dimensions. `count` leaves out the rail
 * and the walls as well and numbers the steps instead, the lower ones and the upper ones each in
 * their own colour.
 */
export function TurnView({ d, g, bigText = false, plain: bare = false, measured = [], count }: { d: HandrailDesign; g: Geometry; bigText?: boolean; plain?: boolean; measured?: boolean[]; count?: [lower: string, upper: string] }) {
  const plain = bare || count !== undefined;
  const back = d.turn === "back";
  const carry = carriesOn(d);
  const wall = onWall(d) && !count;
  const vre = isVre(d);
  const H = d.height;
  const [fill, edge] = finish(d);
  /** Middle of the rail from the wall, or of the posts from the edge of the stair, mm. */
  const OFF = onWall(d) ? 95 : 75;
  const [lower, upper] = g.flights;
  const [A, B, C = 0] = g.floor;
  const s1 = lower.steps ?? { n: 1, r: lower.R, g: lower.L };
  const s2 = upper.steps ?? { n: 1, r: upper.R, g: upper.L };
  const far = lower.L + A; // the back of the landing
  const z1 = lower.R;
  const z2 = lower.R + upper.R;
  const wide1 = Math.min(back ? B / 2 : B, WIDEST);
  const wide2 = Math.min(back ? B / 2 : A, WIDEST);
  const topRun = Math.max(count ? 1100 : 650, g.ext + 450);

  const mirror = d.hand === "left" ? -1 : 1;
  const at = ([x, y, z]: P3): P2 => {
    const across = back ? x * SHORT - y * LONG : x * LONG + y * SHORT;
    const deep = back ? x * LONG + y * SHORT : y * LONG - x * SHORT;
    return [mirror * across, -(z * DOWN_COS + deep * DOWN_SIN)];
  };

  /** A point on the rail line: along it as if it were opened out, and up. */
  const [c1, c2] = folds(g);
  const on = (u: number, z: number, off = OFF): P3 => {
    if (u <= c1 - off) return [off, u, z];
    if (!back) return [Math.max(off, u - c1), far - off, z];
    if (u <= c2 - off) return [Math.min(B - off, Math.max(off, u - c1)), far - off, z];
    return [B - off, Math.min(far - off, far - (u - c2)), z];
  };
  /** The upper steps: `u` along them from the first step up, `v` in from the wall behind them. */
  const onUpper = (u: number, v: number, z: number): P3 => (back ? [B - v, far - C - u, z] : [B + u, far - v, z]);

  // Every point drawn is kept, to frame the picture round it.
  const seen: P2[] = [];
  const pt = (p: P3): P2 => {
    const q = at(p);
    seen.push(q);
    return q;
  };
  const n1 = (v: number) => v.toFixed(1);
  const list = (points: P3[]) => points.map((p) => pt(p).map(n1).join(" ")).join(" L");
  const poly = (points: P3[], paint: string, key: string | number, more: React.SVGProps<SVGPathElement> = {}) => <path key={key} d={`M${list(points)}Z`} fill={paint} stroke={LINE} strokeWidth={line} strokeLinejoin="round" {...more} />;

  // One drawing unit, as on the side view, from a rough width.
  const rough = back
    ? far * LONG + Math.max(B * SHORT + (C + (s2.n - 1) * s2.g + topRun - far) * LONG, (wide1 / 2) * SHORT + (g.ext + 900) * LONG)
    : (far + g.ext + 900) * SHORT + (B + (s2.n - 1) * s2.g + topRun) * LONG;
  const u = Math.max(rough, 3000) / 260;
  const line = u * 0.45;
  const fs = Math.max(u * 6, 68) * (bigText ? 1.75 : back ? 2.1 : 1.6);
  const small = fs * 0.88;
  const railW = vre ? Math.min(u * 2.4, 58) : d.tube === "38" ? Math.min(u * 2.6, 58) : d.tube === "51" ? Math.min(u * 3.6, 78) : Math.min(u * 3.1, 68);
  const up = H - railW / 2;

  const box = (x: [number, number], y: [number, number], z: [number, number], key: string) => {
    const side = back ? x[0] : x[1];
    return (
      <g key={key}>
        {poly([[side, y[0], z[0]], [side, y[1], z[0]], [side, y[1], z[1]], [side, y[0], z[1]]], SIDE, "s")}
        {poly([[x[0], y[0], z[0]], [x[1], y[0], z[0]], [x[1], y[0], z[1]], [x[0], y[0], z[1]]], FRONT, "f")}
        {poly([[x[0], y[0], z[1]], [x[1], y[0], z[1]], [x[1], y[1], z[1]], [x[0], y[1], z[1]]], TOP, "t")}
      </g>
    );
  };

  const posts = count ? [] : g.posts;
  // Posts: a baseplate, the post, and for a round rail a stem above its flat top.
  const post = (x: number) => {
    const stem = d.type === "round" ? Math.max(RULES.stem, u * 3) : 0;
    const top = pitchAt(g, x) + up;
    const [px, y0] = pt(on(x, surfaceAt(g, x)));
    const [, y1] = pt(on(x, top - (stem ? railW / 2 + stem : 0)));
    const [, y2] = pt(on(x, top));
    const w = Math.min(u * 2.8, 60);
    return (
      <g key={`post${x}`}>
        <ellipse cx={n1(px)} cy={n1(y0)} rx={n1(w * 1.15)} ry={n1(w * 0.55)} fill="#7d848e" />
        <rect x={n1(px - w / 2)} y={n1(y1)} width={n1(w)} height={n1(Math.max(0, y0 - y1))} fill={fill} stroke={edge} strokeWidth={u * 0.3} />
        {stem > 0 && <path d={`M${n1(px)} ${n1(y1)}V${n1(y2)}`} stroke={edge} strokeWidth={n1(u * 1.2)} />}
      </g>
    );
  };
  const onUpperSteps = (x: number) => x >= upper.x + s2.g - 1;

  // The lower steps.
  const treads1 = Array.from({ length: s1.n - 1 }, (_, i) => i + 1);
  const side1 = back ? 0 : wide1;
  const lowerSteps = (
    <g key="lower">
      {Array.from({ length: s1.n }, (_, i) => i + 1)
        .reverse()
        .map((i) => poly([[0, i * s1.g, (i - 1) * s1.r], [wide1, i * s1.g, (i - 1) * s1.r], [wide1, i * s1.g, i * s1.r], [0, i * s1.g, i * s1.r]], FRONT, `r${i}`))}
      {[...treads1].reverse().map((i) => poly([[0, i * s1.g, i * s1.r], [wide1, i * s1.g, i * s1.r], [wide1, (i + 1) * s1.g, i * s1.r], [0, (i + 1) * s1.g, i * s1.r]], TOP, `t${i}`))}
      {poly([...treads1.flatMap((i): P3[] => [[side1, i * s1.g, (i - 1) * s1.r], [side1, i * s1.g, i * s1.r]]), [side1, lower.L, (s1.n - 1) * s1.r], [side1, lower.L, 0]], SIDE, "side")}
    </g>
  );

  // The upper steps climb toward the front, so each is drawn over the one before, with any post that stands on it.
  const runs = Array.from({ length: s2.n }, (_, i) => ({ from: i * s2.g, to: i === s2.n - 1 ? i * s2.g + topRun : (i + 1) * s2.g, z: z1 + (i + 1) * s2.r }));
  const end = runs[runs.length - 1];
  const under = (at0: number) => z1 + (at0 / s2.g) * s2.r - SLAB;
  /** How much of the upper steps stands on the landing, where that side of it is short. */
  const onIt = back ? Math.max(0, A - C) : 0;
  const upperSteps = (
    <g key="upper">
      {runs.map((r, i) => (
        <g key={i}>
          {poly([onUpper(r.from, 0, r.z), onUpper(r.to, 0, r.z), onUpper(r.to, wide2, r.z), onUpper(r.from, wide2, r.z)], TOP, "t")}
          {posts.filter((x) => onUpperSteps(x) && Math.min(s2.n - 1, Math.floor((x - upper.x - s2.g) / s2.g + 1e-6)) === i).map(post)}
        </g>
      ))}
      {poly(
        [
          ...runs.flatMap((r, i): P3[] => [onUpper(r.from, wide2, i ? r.z - s2.r : z1), onUpper(r.from, wide2, r.z)]),
          onUpper(end.to, wide2, z2),
          onUpper(end.to, wide2, z2 - SLAB - 50),
          onUpper(Math.max(onIt, ((z2 - 50 - z1) / s2.r) * s2.g), wide2, z2 - SLAB - 50),
          onUpper(onIt, wide2, under(onIt)),
          ...(onIt ? [onUpper(onIt, wide2, z1)] : []),
        ],
        SIDE,
        "side",
      )}
      {poly([onUpper(end.to, 0, z2), onUpper(end.to, wide2, z2), onUpper(end.to, wide2, z2 - SLAB - 50), onUpper(end.to, 0, z2 - SLAB - 50)], FRONT, "end")}
    </g>
  );

  // The walls are cut off just above the rail, so the picture is of the stair and not of the room.
  const over = H + (plain ? 160 : 520);
  const start = -Math.max(450, g.ext + 250);
  const topAt = (at0: number) => z1 + Math.max(0, Math.min(upper.R, ((at0 + s2.g) / upper.L) * upper.R)) + over;
  const wallLeft: P3[] = [[0, start, 0], [0, far, 0], [0, far, z1 + over], [0, lower.L, z1 + over], [0, 0, over], [0, start, over]];
  const wallBack: P3[] = back
    ? [[0, far, 0], [B, far, 0], [B, far, z1 + over], [0, far, z1 + over]]
    : [[0, far, 0], [B + end.to, far, 0], [B + end.to, far, z2 + over], onUpper(upper.L - s2.g, 0, z2 + over), onUpper(-s2.g, 0, z1 + over), [0, far, z1 + over]];
  const wallRight: P3[] = [[B, far, 0], onUpper(end.to, 0, 0), onUpper(end.to, 0, z2 + over), onUpper(upper.L - s2.g, 0, topAt(upper.L)), onUpper(-s2.g, 0, z1 + over), [B, far, z1 + over]];
  // The wall in front is cut off level, so that its edge does not run beside the rail and look like another.
  const wallNear: P3[] = [[0, start, 0], [0, far, 0], [0, far, z1 + H + 340], [0, start, z1 + H + 340]];
  const plaster = { stroke: "#cdd3db" };

  // The floor runs on past the picture, for a frame wider than it.
  const on20 = 20000;
  const wallEnd = far - C - end.to;
  const floor: P3[] = back
    ? [[0, far, 0], [0, -on20, 0], [on20, -on20, 0], [on20, wallEnd, 0], [B, wallEnd, 0], [B, far, 0]]
    : [[0, far, 0], [0, -on20, 0], [on20, -on20, 0], [on20, far, 0]];

  // Each rail, with the corners it goes round.
  const lines = railLines(g).map((points) => {
    const inside = [c1, ...(back ? [c2] : [])].filter((c) => c > points[0][0] && c < points[points.length - 1][0]);
    const all = [...points, ...inside.map((c): [number, number] => [c, z1])].sort((a, b) => a[0] - b[0]);
    // A corner is where the rail meets itself, in from both walls.
    return all.map(([x, y]) => ({ x, y, p: on(x, y + up) }));
  });
  const joints = carry && isStainless(d) ? [lower.L, c1, ...(back ? [c2] : []), upper.x] : [];

  /** Whether the wall beside the rail there faces the front, or is seen at a slant. */
  const flatOn = (x: number) => (back ? x <= c1 || x >= c2 : x >= c1);
  // Wall brackets: a round plate on the wall and an arm up to the rail, square to it.
  const brackets = (count ? [] : bracketSpots(d, g)).map(({ x, y, angle }, i) => {
    // The rail is drawn thicker than life, so on the wall seen at a slant the plate is shown a little lower, clear of it.
    const drop = (up - (H - RULES.holeDrop)) * (flatOn(x) ? 1 : 1.7);
    const down = (t: number, off: number): P3 => {
      const p = on(x + Math.sin(angle) * drop * t, y + up - Math.cos(angle) * drop * t);
      return off === OFF ? p : wallPoint(p);
    };
    const wallPoint = (p: P3): P3 => (p[0] === OFF && p[1] < far - OFF ? [0, p[1], p[2]] : p[1] === far - OFF ? [p[0], far, p[2]] : [B, p[1], p[2]]);
    const plate = pt(down(1, 0));
    const arm = pt(down(1, OFF));
    const rail = pt(down(0, OFF));
    const w = n1(Math.min(u * 1.3, 28));
    return (
      <g key={i}>
        <ellipse cx={n1(plate[0])} cy={n1(plate[1])} rx={n1(Math.min(u * 2.6, 52) * (flatOn(x) ? LONG : SHORT + 0.12))} ry={n1(Math.min(u * 2.6, 52))} fill="#9aa0a8" stroke="#5d636c" strokeWidth={u * 0.3} />
        <path d={`M${plate.map(n1).join(" ")}L${arm.map(n1).join(" ")}L${rail.map(n1).join(" ")}`} fill="none" stroke="#5d636c" strokeWidth={w} strokeLinejoin="round" />
      </g>
    );
  });

  const cap = vre ? "butt" : "round";
  const stroke = (path: string, key: string | number) => (
    <g key={key}>
      <path d={path} fill="none" stroke={edge} strokeWidth={railW + u * 0.7} strokeLinecap={cap} strokeLinejoin="round" />
      <path d={path} fill="none" stroke={fill} strokeWidth={railW} strokeLinecap={cap} strokeLinejoin="round" />
    </g>
  );
  const endMark = (kind: EndKind, from: { x: number; y: number }, dir: 1 | -1, key: string) => {
    const z = from.y + up;
    if (kind === "return" && !vre) return stroke(`M${list([on(from.x, z), on(from.x + dir * 70, z), on(from.x + dir * 100, z - 40), on(from.x + dir * 100, z - 160)])}`, key);
    if (kind === "wall") {
      const x = from.x + dir * 20;
      return poly([on(x, from.y, 0), on(x, from.y, 380), on(x, z + 330, 380), on(x, z + 330, 0)], "#d3d9e1", key);
    }
    return null;
  };

  // A thin light edge keeps the words clear of the lines behind them.
  const halo = { stroke: "#f4f6f9", strokeWidth: small * 0.22, strokeLinejoin: "round", paintOrder: "stroke" } as const;
  // Words. Each runs along what it measures, and always reads left to right.
  const words = (from: P3, to: P3, away: number, say: string, size: number, paint: string, key: string, t = 0.5) => {
    let [a, b] = [at(from), at(to)];
    if (a[0] > b[0]) [a, b] = [b, a];
    const angle = Math.atan2(b[1] - a[1], b[0] - a[0]);
    const [x, y] = [a[0] + (b[0] - a[0]) * t + Math.sin(angle) * away, a[1] + (b[1] - a[1]) * t - Math.cos(angle) * away];
    const half = (say.length * size * 0.45) / 2;
    seen.push([x - half * Math.cos(angle), y - Math.abs(half * Math.sin(angle)) - size], [x + half * Math.cos(angle), y + Math.abs(half * Math.sin(angle)) + size * 0.2]);
    return (
      <text key={key} x={n1(x)} y={n1(y)} fontSize={size.toFixed(0)} fontFamily={NUM_FONT} fontWeight="600" fill={paint} {...halo} textAnchor="middle" transform={`rotate(${n1((angle * 180) / Math.PI)} ${n1(x)} ${n1(y)})`}>
        {say}
      </text>
    );
  };
  const length = (from: P3, to: P3) => Math.hypot(at(to)[0] - at(from)[0], at(to)[1] - at(from)[1]);
  const fit = (long: string, short: string, size: number, room: number) => (long.length * size * 0.47 <= room ? long : short);
  const tick = u * 1.7;
  const ticks = (p: P3, dir: P3) => list([[p[0] - dir[0] * tick, p[1] - dir[1] * tick, p[2] - dir[2] * tick], [p[0] + dir[0] * tick, p[1] + dir[1] * tick, p[2] + dir[2] * tick]]);

  /** The pitch line down the front edges of the steps on the side that shows, with its length. */
  const slope = (from: P3, to: P3, away: number, mm: number, say: string, key: string) => (
    <g key={key}>
      <path d={`M${list([from, to])}`} stroke="#586374" strokeWidth={u * 0.4} strokeDasharray={`${u * 2} ${u * 1.5}`} />
      {words(from, to, -(away + small * 0.95), fit(say, metres(mm), small, length(from, to) * 0.7), small, SOFT, "w")}
    </g>
  );

  /** One side of the landing, with a line down to the floor at each end. Where the rail goes round, it is above the rail, clear of the brackets and posts. */
  const sideOf = (i: number, from: P3, to: P3, below = false) => {
    const own = measured[i] ?? false;
    const paint = own ? BLUE : "#5b7bb0";
    const z = below ? z1 - Math.max(150, u * 12) : z1 + (carry ? H + Math.max(170, u * 11) : 230);
    const [a, b]: P3[] = [[from[0], from[1], z], [to[0], to[1], z]];
    const say = own ? metres(g.sides[i]) : aboutMetres(g.sides[i]);
    return (
      <g key={`side${i}`}>
        <path d={`M${list([[from[0], from[1], z1], a])}M${list([[to[0], to[1], z1], b])}`} stroke={paint} strokeWidth={u * 0.3} strokeDasharray={`${u} ${u}`} />
        <path d={`M${list([a, b])}M${ticks(a, [0, 0, 1])}M${ticks(b, [0, 0, 1])}`} stroke={paint} strokeWidth={u * 0.6} fill="none" />
        {words(a, b, below ? -small * 1.05 : small * 0.42, say, small, paint, "w", back && !carry && i === 1 ? 0.33 : 0.5)}
      </g>
    );
  };

  /** Where the upper pitch line comes down on the landing: the last side is measured to here. */
  const foot = (v: number) => onUpper(-s2.g, v, z1);
  const footLine = (
    <path key="foot" d={`M${list([foot(0), foot(wide2)])}`} stroke={measured[g.sides.length - 1] ? BLUE : "#5b7bb0"} strokeWidth={u * 0.6} strokeDasharray={`${u * 2} ${u * 1.5}`} />
  );

  /** The square corner of the landing, marked on its floor. */
  const mark = Math.min(300, A * 0.3, B * 0.22);
  const square = (x: number, dir: 1 | -1, key: string) => poly([[x, far, z1], [x, far - mark, z1], [x + dir * mark, far - mark, z1], [x + dir * mark, far, z1]], "#c9dafa", key, { stroke: BLUE, strokeWidth: u * 0.55 });
  const degrees = (x: number, dir: 1 | -1, key: string) => {
    const size = small * 1.12;
    const [tx, ty] = at([x + dir * mark * 1.12, far - mark * 1.12, z1]);
    // Seen end on, the words go under the mark; seen from the side, beside it.
    const beside = back && dir === 1;
    return (
        <text key={key} x={n1(tx + (beside ? mirror * (size * 0.15 + (carry && !wall && !count ? 130 : 0)) : 0))} y={n1(ty + size * (beside ? 0.36 : 0.85))} fontSize={size.toFixed(0)} fontFamily={NUM_FONT} fontWeight="700" fill={BLUE} {...halo} textAnchor={beside ? (mirror === 1 ? "start" : "end") : "middle"}>
          90°
        </text>
    );
  };

  // The height is shown from the front edge of a step to the top of the rail. It goes on the upper steps,
  // where there is clear wall behind it, unless they are too few, and between two posts.
  const above = s2.n >= 4 || s2.n >= s1.n;
  const [at0, step, many] = above ? [upper.x, s2.g, s2.n] : [0, s1.g, s1.n];
  const [p1] = g.posts.filter((x) => (above ? onUpperSteps(x) : x < lower.L));
  const hx = at0 + step * (p1 !== undefined ? Math.ceil((p1 - at0) / step) : Math.max(1, Math.round(many * 0.45)));
  const hz = pitchAt(g, hx);
  const nextPost = g.posts.find((x) => x > hx);
  const roomForH = nextPost === undefined ? Infinity : (nextPost - hx) * (above === !back ? LONG : back ? LONG : SHORT) - 110;
  const climbs = back && !above ? -mirror : mirror;
  const person = at([back ? wide1 / 2 : 150, start - (back ? 500 : 750), 0]);
  if (!plain) seen.push([person[0] - 190, person[1] - 1700 * DOWN_COS], [person[0] + 190, person[1]]);

  const part = (from: number, to: number): [P3, P3] => [on(from, pitchAt(g, from) + up), on(to, pitchAt(g, to) + up)];
  const railSays = g.rails.length > 1 ? `${metres(g.rails[0])} rail` : `${metres(g.rail)} rail in all`;
  const [low, high] = [part(0, lower.L), part(upper.x, upper.x + upper.L)];
  // One rail is named over its lower part, unless that is too short for the words and the upper part is longer.
  const longest = carry && length(...low) < railSays.length * fs * 0.45 && length(...high) > length(...low) ? high : low;

  // Every step has its number while there is room, then only the first, the last and each fifth.
  const number = (i: number, n: number, p: P3, room: number, paint: string, key: string) => {
    const roomy = room > rough / 62;
    if (!roomy && i !== 1 && i !== n && (i % 5 !== 0 || n - i < 3)) return null;
    const radius = roomy ? Math.min(room, rough / 32) : rough / 46;
    const [x, y] = pt(p);
    seen.push([x - radius, y - radius], [x + radius, y + radius]);
    return (
      <g key={`${key}${i}`}>
        <circle cx={n1(x)} cy={n1(y)} r={n1(radius)} fill={paint} />
        <text x={n1(x)} y={n1(y + radius * 0.44)} fontSize={n1(radius * 1.3)} fontWeight="700" fill="#fff" textAnchor="middle" fontFamily={NUM_FONT}>
          {i}
        </text>
      </g>
    );
  };
  const steps = (n: number) => Array.from({ length: n }, (_, i) => i + 1);
  const name = (p: P3, say: string, dy = 0) => {
    const [x, y] = pt(p);
    const size = rough / 23;
    seen.push([x - say.length * size * 0.24, y + dy * size - size], [x + say.length * size * 0.24, y + dy * size]);
    return (
      <text x={n1(x)} y={n1(y + dy * size)} fontSize={n1(size)} fontWeight="600" fill={SOFT} textAnchor="middle" fontFamily={NUM_FONT} {...halo}>
        {say}
      </text>
    );
  };
  const counted = count && (
    <g key="count">
      {steps(s1.n).map((i) => number(i, s1.n, [wide1 / 2, (i + 0.5) * s1.g, i * s1.r], length([0, 0, 0], [0, s1.g, s1.r]) * 0.46, count[0], "a"))}
      {steps(s2.n).map((i) => number(i, s2.n, onUpper((i - 0.5) * s2.g, wide2, z1 + i * s2.r - s2.r * 0.55), length(onUpper(0, 0, 0), onUpper(s2.g, 0, s2.r)) * 0.47, count[1], "b"))}
      {back ? name([0, far - A / 2, z1 * 0.55], "Landing", 0.3) : name([B * 0.62, far, z1], "Landing", -0.6)}
      {name(onUpper((end.from + end.to) / 2, wide2 / 2, z2), "Top floor", 0.3)}
    </g>
  );

  const rails = () => [
    brackets,
    lines.map((points, i) => stroke(`M${list(points.map(({ p }) => p))}`, i)),
    joints.map((x) => {
      const [jx, jy] = pt(on(x, pitchAt(g, x) + up));
      return <path key={`joint${x}`} d={`M${n1(jx)} ${n1(jy - railW * 0.95)}V${n1(jy + railW * 0.95)}`} stroke={INK} strokeWidth={n1(Math.min(u * 0.8, 20))} />;
    }),
    lines.map((points, i) => (
      <g key={`ends${i}`}>
        {endMark(d.start, points[0], -1, "a")}
        {endMark(d.end, points[points.length - 1], 1, "b")}
      </g>
    )),
  ];

  const layers = [
    wall && <path key="floor" d={`M${floor.map((p) => at(p).map(n1).join(" ")).join(" L")}Z`} fill="#dbe1e8" />,
    wall && back && poly(wallRight, "#e4e8ed", "right", plaster),
    wall && poly(wallBack, back ? "#eef1f4" : "#e4e8ed", "back", plaster),
    wall && !back && poly(wallLeft, "#f1f3f6", "left", plaster),
    back && C > A && box([B - wide2, B], [far - C, lower.L + 1], [0, z1], "more"),
    box([0, B], [lower.L, far], [0, z1], "landing"),
    !plain && !back && sideOf(0, [0, lower.L, 0], [0, far, 0]),
    !plain && !back && sideOf(1, [0, far, 0], foot(0)),
    !plain && footLine,
    !bare && square(0, 1, "corner1"),
    !bare && back && square(B, -1, "corner2"),
    posts.filter((x) => x > lower.L && !onUpperSteps(x)).map(post),
    upperSteps,
    lowerSteps,
    posts.filter((x) => x <= lower.L).map(post),
    !plain && slope([side1, 0, 0], [side1, lower.L, z1], s1.r * 0.65, lower.slope, `${metres(lower.slope)} along the steps`, "slope1"),
    !plain && slope(foot(wide2), onUpper(upper.L - s2.g, wide2, z2), (s2.r + SLAB) * 0.84, upper.slope, metres(upper.slope), "slope2"),
    count ? counted : rails(),
    wall && back && (
      <g key="near">
        {poly(wallNear, "#7f93ad", "face", { fillOpacity: 0.17, stroke: "#8b99ad" })}
        {wallNear.slice(2).map((p, i, edge) => {
          const q = edge[i + 1] ?? wallNear[0];
          return poly([p, q, [-WALL, q[1], q[2]], [-WALL, p[1], p[2]]], "#f1f4f8", `cut${i}`, { stroke: "#8b99ad" });
        })}
      </g>
    ),
    !bare && degrees(0, 1, "degrees1"),
    !bare && back && degrees(B, -1, "degrees2"),
    !plain && back && sideOf(1, [0, far, 0], [B, far, 0]),
    !plain && back && sideOf(2, [B, far, 0], foot(0)),
    !plain && back && sideOf(0, [0, lower.L, 0], [0, far, 0], true),
    !plain && words(...longest, railW + u * 2.5, railSays, fs, INK, "rail"),
    !plain && g.rails.length > 1 && words(...high, railW + u * 2.5, `${metres(g.rails[1])} rail`, fs, INK, "rail2"),
    !plain && (
      <g key="height">
        <path d={`M${list([on(hx, hz), on(hx, hz + H)])}M${list([on(hx - 45, hz), on(hx + 45, hz)])}M${list([on(hx - 45, hz + H), on(hx + 45, hz + H)])}`} stroke={BLUE} strokeWidth={u * 0.5} fill="none" />
        <text x={n1(at(on(hx, hz))[0] + u * 1.4 * climbs)} y={n1(at(on(hx, hz + H * 0.44))[1])} fontSize={Math.min(small * 0.94, roomForH / 3.4).toFixed(0)} fontFamily={NUM_FONT} fontWeight="600" fill={BLUE} {...halo} textAnchor={climbs === 1 ? "start" : "end"}>
          {H} mm
        </text>
      </g>
    ),
    !plain && (
      <g key="person" fill="#b3bbc6">
        <circle cx={n1(person[0])} cy={n1(person[1] - 1590 * DOWN_COS)} r="110" />
        <rect x={n1(person[0] - 160)} y={n1(person[1] - 1440 * DOWN_COS)} width="320" height={n1(1440 * DOWN_COS)} rx="145" />
      </g>
    ),
  ];

  const pad = u * (plain ? 3 : 6);
  const xs = seen.map(([x]) => x);
  const ys = seen.map(([, y]) => y);
  const [x0, y0] = [Math.min(...xs) - pad, Math.min(...ys) - pad];
  const [w, h] = [Math.max(...xs) + pad - x0, Math.max(...ys) + pad - y0];
  const turns = back ? "two 90 degree corners, back the way they came" : `a 90 degree corner to the ${d.hand}`;
  const says = g.rails.length > 1 ? `two handrails, ${metres(g.rails[0])} and ${metres(g.rails[1])} long` : `one handrail ${metres(g.rail)} long`;
  const spoken = count
    ? "Count every step up to the landing, then every step from the landing to the top floor. Count the last step onto each."
    : `The stairs climb to a landing and turn ${turns}, with ${says} on ${g.supports} ${wall ? "wall brackets" : "posts"}. Sides of the landing: ${g.sides.map(metres).join(", ")}, the last one to where the slope of the upper steps meets it.`;
  return (
    <svg viewBox={[x0, y0, w, h].map((v) => v.toFixed(0)).join(" ")} role="img" aria-label={spoken}>
      {layers}
    </svg>
  );
}
