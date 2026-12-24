import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Turnstile, type TurnstileInstance } from "@marsidev/react-turnstile";
import { useToast } from "./ui/use-toast";
import {
  DEFAULT_DESIGN,
  PRICES_CONFIRMED,
  RULES,
  designFields,
  geometry,
  isStainless,
  hasCorners,
  isVre,
  money,
  normalise,
  onWall,
  qtyText,
  quote,
  type Colour,
  type EndKind,
  type Geometry,
  type HandrailDesign,
  type RailType,
  type Tube,
} from "@/data/handrail";
import "./handrail-designer.css";

const TURNSTILE_SITE_KEY = "0x4AAAAAADOAJJhmHWvuf7PX";

// Fill and edge of each finish in the drawings.
const SATIN: [string, string] = ["#c9cdd3", "#878d96"];
const COLOUR: Record<Colour, [string, string]> = { black: ["#1c1c1e", "#000"], silver: ["#b4b9c0", "#7d848e"], white: ["#fafaf8", "#9aa0a8"] };
const COLOUR_LABEL: Record<Colour, string> = { black: "Black", silver: "Silver", white: "White" };
const finish = (d: HandrailDesign) => (isStainless(d) ? SATIN : COLOUR[d.colour]);
const NUM_FONT = "Barlow Semi Condensed, Open Sans, sans-serif";
// The Unex VRE rail's shell, 68 × 26, drawn from its section.
const VRE_SHELL = "M6 25.5q-3.6-.6-4.6-5C-1 10 6 3.2 20 1.7Q34 .4 48 1.7C62 3.2 69 10 66.6 20.5q-1 4.4-4.6 5M6 25.5l1.6-4.2h8.4M62 25.5l-1.6-4.2h-8.4";

/** The four rails, end-on and to scale with each other (1 unit = 2 mm). Wall brackets are a round plate on the wall with a round rod arm. */
const RAIL_CARDS: { type: RailType; title: string; text: string; art: JSX.Element }[] = [
  {
    type: "wall",
    title: "Wall rail, round",
    text: "Round tube on wall brackets",
    art: (
      <>
        <rect x="0" y="0" width="34" height="110" fill="#c9ced6" />
        <path d="M34 0V110" stroke="#707a88" strokeWidth="1.5" />
        <rect x="34" y="58" width="3.5" height="30" rx="1.5" fill="#5d636c" />
        <path d="M37 73H56Q70 73 70 59V31" fill="none" stroke="#5d636c" strokeWidth="6" />
        <rect x="62" y="29.5" width="16" height="3" fill="#5d636c" />
        <circle cx="70" cy="19.1" r="10.2" fill="none" stroke="#1c1c1e" strokeWidth="1.8" />
      </>
    ),
  },
  {
    type: "wallvre",
    title: "Wall rail, flat-top",
    text: "VRE rail on wall brackets",
    art: (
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
  },
  {
    type: "round",
    title: "Posts with round rail",
    text: "50 mm posts, tube on a round stem",
    art: (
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
  },
  {
    type: "vre",
    title: "Posts with flat-top rail",
    text: "50 mm posts, VRE rail on top",
    art: (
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
  },
];

/**
 * Photos of our own handrail jobs, shown under the rail cards for the rail that is picked
 * (public/images/handrails/). None show people, house numbers or number plates.
 * Matt has not yet approved these for the live site: check with him before launch.
 */
type JobPhoto = { file: string; alt: string; portrait?: boolean };
const JOB_PHOTOS: Record<"wallStainless" | "wallCoated" | "wallvre" | "round" | "vre", JobPhoto[]> = {
  wallStainless: [
    { file: "job-0963", alt: "Stainless tube on a round wall bracket" },
    { file: "job-0364", alt: "Stainless wall rail beside wide concrete steps" },
    { file: "job-1709", alt: "Stainless wall rail with a level section at a landing" },
  ],
  wallCoated: [
    { file: "job-0184", alt: "Black powder coated wall rail on a winding stair", portrait: true },
    { file: "job-1933", alt: "White powder coated wall rail on a stair", portrait: true },
    { file: "job-1937", alt: "White powder coated wall rail with a level end", portrait: true },
  ],
  wallvre: [{ file: "job-0479", alt: "Black flat rail on wall brackets at the top of a stair", portrait: true }],
  round: [
    { file: "job-0117", alt: "Black posts with a round rail at entry steps" },
    { file: "job-0118", alt: "Black post rail on an indoor ramp" },
  ],
  vre: [],
};
const jobPhotos = (d: HandrailDesign) => (d.type === "wall" ? (isStainless(d) ? JOB_PHOTOS.wallStainless : JOB_PHOTOS.wallCoated) : JOB_PHOTOS[d.type]);
const photoUrl = (p: JobPhoto) => `/images/handrails/${p.file}.webp`;

const TUBE_CARDS: { tube: Tube; title: string; text: string; r: number; stroke: string; width: number }[] = [
  { tube: "38", title: "38 mm stainless", text: "Satin finish", r: 19, stroke: "#a3a9b1", width: 4 },
  { tube: "44", title: "44.5 mm aluminium", text: "Powder coated, your colour", r: 22.2, stroke: "#1c1c1e", width: 5 },
  { tube: "51", title: "51 mm stainless", text: "Satin finish", r: 25.4, stroke: "#a3a9b1", width: 4 },
];

const END_CHOICES: [EndKind, string][] = [
  ["cap", "Cap"],
  ["return", "Return"],
  ["wall", "Into wall"],
];

/** A row of either-or buttons. */
function Seg<T extends string>({ value, options, onChange, label }: { value: T; options: readonly (readonly [T, string])[]; onChange: (v: T) => void; label?: string }) {
  return (
    <div className="seg" role="group" aria-label={label}>
      {options.map(([v, text]) => (
        <button key={v} type="button" aria-pressed={value === v} onClick={() => onChange(v)}>
          {text}
        </button>
      ))}
    </div>
  );
}

/** A measurement. What is typed stays as typed; the design takes it once it is a number, held within the limits. */
function Measure({ id, label, value, min, max, step = 1, onChange }: { id: string; label: string; value: number; min: number; max: number; step?: number; onChange: (v: number) => void }) {
  const [text, setText] = useState(String(value));
  return (
    <label className="f" htmlFor={id}>
      {label}
      <input
        id={id}
        type="number"
        inputMode={step < 1 ? "decimal" : "numeric"}
        min={min}
        max={max}
        step={step}
        value={text}
        onChange={(e) => {
          setText(e.target.value);
          const v = Number(e.target.value);
          if (e.target.value !== "" && Number.isFinite(v) && v > 0) onChange(Math.min(Math.max(v, min), max));
        }}
      />
    </label>
  );
}

/** The side view: the stair or floor, a person for scale, the brackets or posts, the rail and its dimensions. Drawn in millimetres. */
function SideView({ d, g, bigText }: { d: HandrailDesign; g: Geometry; bigText: boolean }) {
  const { L, R, steps, ext } = g;
  const H = d.height;
  const vre = isVre(d);
  const wall = onWall(d);
  const minX = -ext - 1150;
  const maxX = L + ext + 650;
  const minY = -260;
  const maxY = R + H + 420;
  const W = maxX - minX;
  const Ht = maxY - minY;
  const X = (x: number) => Number((x - minX).toFixed(1));
  const Y = (y: number) => Number((maxY - y).toFixed(1));
  const n1 = (v: number) => Number(v.toFixed(1));
  const u = W / 260; // one drawing unit
  const fs = Math.max(u * 6, 68) * (bigText ? 1.7 : 1); // dimensions stay readable on a phone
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
  const hx = L * 0.62;
  const hy0 = pitchY(hx);
  const hy1 = hy0 + H;
  const tick = u * 1.6;
  // End ticks square to the pitch line.
  const tx = -Math.sin(rad) * tick;
  const ty = Math.cos(rad) * tick;
  const pitchTick = (x: number, y: number) => `M${X(x - tx)} ${Y(y - ty)} L${X(x + tx)} ${Y(y + ty)}`;
  const slopeAt: [number, number] = [L * 0.27, R * 0.27 + (u * 2.2) / Math.cos(rad)];

  return (
    <svg viewBox={`0 0 ${W.toFixed(0)} ${Ht.toFixed(0)}`} role="img" aria-label={`Side view of the handrail: ${(g.rail / 1000).toFixed(2)} metres long with ${g.supports} ${wall ? "wall brackets" : "posts"}`}>
      {/* A person gives the stair its scale. */}
      <g fill="#b3bbc6">
        <circle cx={X(personX)} cy={Y(1590)} r="115" />
        <rect x={X(personX - 170)} y={Y(1440)} width="340" height="1440" rx="150" />
      </g>
      <polygon points={ground.map(([x, y]) => `${X(x)},${Y(y)}`).join(" ")} fill="#c9ced6" stroke="#707a88" strokeWidth={u * 0.6} strokeLinejoin="round" />
      {steps && (
        <>
          <path d={`M${X(0)} ${Y(0)} L${X(L)} ${Y(R)}`} stroke="#586374" strokeWidth={u * 0.4} strokeDasharray={`${u * 2} ${u * 1.5}`} />
          <path d={`${pitchTick(0, 0)} ${pitchTick(L, R)}`} stroke="#586374" strokeWidth={u * 0.5} />
          <text x={X(slopeAt[0])} y={Y(slopeAt[1])} fontSize={(fs * 0.85).toFixed(0)} fontFamily={NUM_FONT} fontWeight="600" fill="#465162" textAnchor="middle" transform={`rotate(${n1(-g.pitch)} ${X(slopeAt[0])} ${Y(slopeAt[1])})`}>
            Slope length {Math.round(g.slope)} mm
          </text>
        </>
      )}
      {brackets}
      {posts}
      <path d={railPath} fill="none" stroke={edge} strokeWidth={railW + u * 0.7} strokeLinecap={cap} strokeLinejoin="round" />
      <path d={railPath} fill="none" stroke={fill} strokeWidth={railW} strokeLinecap={cap} strokeLinejoin="round" />
      {endMark(d.start, a, -1)}
      {endMark(d.end, e, 1)}
      <path
        d={`M${X(hx)} ${Y(hy0)} V${Y(hy1)} M${X(hx - tick)} ${Y(hy0 - tick)} L${X(hx + tick)} ${Y(hy0 + tick)} M${X(hx - tick)} ${Y(hy1 - tick)} L${X(hx + tick)} ${Y(hy1 + tick)}`}
        stroke="#1359cd"
        strokeWidth={u * 0.45}
        fill="none"
      />
      <text x={X(hx + u * 2.5)} y={Y(hy0 + H * 0.45)} fontSize={(fs * 0.85).toFixed(0)} fontFamily={NUM_FONT} fontWeight="600" fill="#1359cd">
        {H} to top of rail
      </text>
      <text x={X(mid[0])} y={Y(mid[1])} fontSize={fs.toFixed(0)} fontFamily={NUM_FONT} fontWeight="600" fill="#1b2430" textAnchor="middle" transform={`rotate(${n1(-g.pitch)} ${X(mid[0])} ${Y(mid[1])})`}>
        {(g.rail / 1000).toFixed(2)} m rail
      </text>
    </svg>
  );
}

/** The rail's cross-section with its size, so the flat-top profile can be seen before it is chosen. */
function RailProfile({ d }: { d: HandrailDesign }) {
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
        <svg viewBox="-22 -14 100 48" role="img" aria-label="VRE rail cross-section, 68 by 26 millimetres">
          <path d={VRE_SHELL} fill="none" stroke={edge} strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />
          <path d={VRE_SHELL} fill="none" stroke={fill} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
          <path d="M11.8 4.2a2.4 2.4 0 1 0 4.4 0M51.8 4.2a2.4 2.4 0 1 0 4.4 0" fill="none" stroke={edge} strokeWidth="1" />
          {dim("M0 -5h68M0 -7.5v5M68 -7.5v5", "68", 34, -7.5)}
          {dim("M-6 0v26M-8.5 0h5M-8.5 26h5", "26", -8, 15.5, "end")}
        </svg>
        <b>Unex VRE, 68 × 26 mm</b>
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
      <b>{d.type === "round" ? "Unex LRR, 44.5 mm round" : d.tube === "44" ? "44.5 mm aluminium tube" : `${d.tube} mm stainless tube`}</b>
    </>
  );
}

const HandrailDesigner = () => {
  const [chosen, setChosen] = useState<HandrailDesign>(DEFAULT_DESIGN);
  const set = (change: Partial<HandrailDesign>) => setChosen((was) => ({ ...was, ...change }));
  const d = useMemo(() => normalise(chosen), [chosen]);
  const g = useMemo(() => geometry(d), [d]);
  const q = useMemo(() => quote(d, g), [d, g]);
  const vre = isVre(d);
  const wall = onWall(d);
  const stainless = isStainless(d);

  // Drawing text is drawn larger on a phone, where the whole sheet is scaled down.
  const [phone, setPhone] = useState(false);
  useEffect(() => {
    const query = window.matchMedia("(max-width: 599px)");
    const update = () => setPhone(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  const photos = jobPhotos(d);
  const [zoomed, setZoomed] = useState<JobPhoto | null>(null);
  useEffect(() => {
    if (!zoomed) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setZoomed(null);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [zoomed]);

  const [captcha, setCaptcha] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const turnstileRef = useRef<TurnstileInstance>(null);
  const detailsRef = useRef<HTMLElement>(null);
  const { toast } = useToast();
  const navigate = useNavigate();

  const action = d.install ? "Book a site measure" : "Order this handrail";

  const goToDetails = () => {
    detailsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    detailsRef.current?.querySelector<HTMLInputElement>("input")?.focus({ preventScroll: true });
  };

  const send = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!captcha) {
      toast({ title: "Verification required", description: "Please complete the CAPTCHA", variant: "destructive" });
      return;
    }
    const form = new FormData(event.currentTarget);
    const field = (name: string) => String(form.get(name) ?? "").trim();
    const design = designFields(d, g, q);
    const fields: Record<string, string> = {
      ...design,
      siteAddress: field("siteAddress"),
      siteSuburb: field("siteSuburb"),
      sitePostcode: field("sitePostcode"),
      otherNotes: field("otherNotes"),
    };
    const message = [
      d.install ? "HANDRAIL: SUPPLY AND INSTALL" : "HANDRAIL ORDER: SUPPLY ONLY",
      "",
      `Name: ${field("name")}`,
      `Phone: ${field("phone")}`,
      `Email: ${field("email")}`,
      "",
      `Rail: ${design.handrailType} (${design.handrailRail})`,
      `Measured: ${design.handrailMeasured}`,
      `Shape: ${design.handrailShape}`,
      `Rail length: ${design.handrailLength}, pitch ${design.handrailPitch}`,
      `Supports: ${design.handrailSupports}`,
      `Ends: ${design.handrailEnds}`,
      `Colour: ${design.handrailColour}`,
      `Height: ${design.handrailHeight}`,
      "",
      design.handrailParts,
      "",
      `Price shown: ${design.handrailPrice}`,
      "",
      `${d.install ? "Site" : "Delivery"} address: ${[fields.siteAddress, fields.siteSuburb, fields.sitePostcode].filter(Boolean).join(", ") || "N/A"}`,
      `Notes: ${fields.otherNotes || "N/A"}`,
    ].join("\n");

    setSending(true);
    const failed = (description: string) => {
      toast({ title: "Couldn't send your handrail", description, variant: "destructive" });
      setCaptcha(null);
      turnstileRef.current?.reset();
      setSending(false);
    };
    try {
      const response = await fetch("/api/submit-contact-form", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: field("name"),
          phone: field("phone"),
          email: field("email"),
          message,
          captchaToken: captcha,
          // For the admin dashboard: which form, and every field by name.
          kind: "handrail",
          source: "handrail-designer",
          fields,
        }),
      });
      if (!response.ok) {
        const result = (await response.json().catch(() => null)) as { error?: string } | null;
        failed(result?.error || "Please try again, or call us on 09 828 8858.");
        return;
      }
      navigate("/thank-you");
    } catch {
      failed("Please check your connection and try again.");
    }
  };

  let stepNo = 0;
  const next = () => ++stepNo;

  return (
    <div className="hrd">
      <div className="steps">
        <header className="top">
          <h1>Design your handrail</h1>
          <p className="lede">Pick a rail and enter your stair. The drawing and the price follow every change.</p>
          {!PRICES_CONFIRMED && <p className="proto">Preview. Prices are examples until supplier costs are confirmed.</p>}
        </header>

        <section className="step">
          <h2>
            <span>{next()}</span>Choose a rail
          </h2>
          <div className="cards two">
            {RAIL_CARDS.map((card) => (
              <button key={card.type} type="button" className="card type" aria-pressed={d.type === card.type} onClick={() => set({ type: card.type })}>
                <svg viewBox="0 0 130 110" aria-hidden="true">
                  {card.art}
                </svg>
                <b>{card.title}</b>
                <small>{card.text}</small>
              </button>
            ))}
          </div>
          <p className="hint">Shown end-on and to scale with each other.</p>
          {photos.length > 0 && (
            <>
              <p className="hint">On our jobs</p>
              <div className="jobs">
                {photos.map((p) => (
                  <button key={p.file} type="button" onClick={() => setZoomed(p)} aria-label={`Enlarge photo: ${p.alt}`}>
                    <img src={photoUrl(p)} alt={p.alt} loading="lazy" width={p.portrait ? 825 : 1100} height={p.portrait ? 1100 : 825} />
                  </button>
                ))}
              </div>
            </>
          )}
        </section>

        <section className="step">
          <h2>
            <span>{next()}</span>Where does it go?
          </h2>
          <Seg
            value={d.place}
            onChange={(place) => set({ place })}
            options={[
              ["stair", "On a stair"],
              ["flat", "On the level"],
            ]}
          />

          {d.place === "stair" ? (
            <>
              <p className="hint">How do you want to measure the stair?</p>
              <div className="cards two">
                <button type="button" className="card" aria-pressed={d.measure === "steps"} onClick={() => set({ measure: "steps" })}>
                  <svg viewBox="0 0 160 80" aria-hidden="true">
                    <path d="M8 72h28V56h28V40h28V24h28V8h32" fill="none" stroke="#707a88" strokeWidth="3" />
                    <path d="M70 56v-16" stroke="#1359cd" strokeWidth="2.5" />
                    <path d="M64 34h28" stroke="#1359cd" strokeWidth="2.5" />
                    <text x="74" y="52" fontSize="11" fontWeight="700" fill="#1359cd">
                      rise
                    </text>
                    <text x="62" y="27" fontSize="11" fontWeight="700" fill="#1359cd">
                      going
                    </text>
                  </svg>
                  <b>Count the steps</b>
                  <small>Number of steps, rise and going</small>
                </button>
                <button type="button" className="card" aria-pressed={d.measure === "slope"} onClick={() => set({ measure: "slope" })}>
                  <svg viewBox="0 0 160 80" aria-hidden="true">
                    <path d="M10 70h28V58.4h28V46.8h28V35.2h28V23.6h28V12h6" fill="none" stroke="#707a88" strokeWidth="3" />
                    <path d="M10 70L150 12" stroke="#1359cd" strokeWidth="3" />
                    <path d="M46 70a36 36 0 0 0-2.7-13.8" fill="none" stroke="#1359cd" strokeWidth="2" />
                    <text x="30" y="40" fontSize="11" fontWeight="700" fill="#1359cd" transform="rotate(-22.5 30 40)">
                      slope length
                    </text>
                    <text x="50" y="67" fontSize="10" fontWeight="700" fill="#1359cd">
                      angle
                    </text>
                  </svg>
                  <b>Measure the slope</b>
                  <small>Stringer or pitch line length, and its angle</small>
                </button>
              </div>

              {d.measure === "steps" ? (
                <div className="fields">
                  <Measure id="hr-risers" label="Steps up (risers)" value={d.risers} min={2} max={40} onChange={(risers) => set({ risers: Math.round(risers) })} />
                  <Measure id="hr-rise" label="Rise of each, mm" value={d.rise} min={100} max={250} onChange={(rise) => set({ rise })} />
                  <Measure id="hr-going" label="Going of each, mm" value={d.going} min={200} max={450} onChange={(going) => set({ going })} />
                </div>
              ) : (
                <>
                  <div className="fields two">
                    <Measure id="hr-slope" label="Length along the slope, mm" value={d.slope} min={500} max={12000} step={10} onChange={(slope) => set({ slope })} />
                    {d.slopeBy === "angle" ? (
                      <Measure key="angle" id="hr-angle" label="Angle of the stair, degrees" value={d.angle} min={10} max={60} step={0.5} onChange={(angle) => set({ angle })} />
                    ) : (
                      <Measure key="height" id="hr-srise" label="Height it climbs, mm" value={d.srise} min={100} max={6000} step={10} onChange={(srise) => set({ srise })} />
                    )}
                  </div>
                  <p className="hint">Along with the length, I know the</p>
                  <Seg
                    value={d.slopeBy}
                    onChange={(slopeBy) => set({ slopeBy })}
                    options={[
                      ["angle", "Angle"],
                      ["height", "Height"],
                    ]}
                  />
                  <p className="hint">
                    {d.slopeBy === "angle" ? "An angle finder or a phone level app held on the stringer gives the angle." : "Measure straight up from the bottom floor to the top floor."}
                  </p>
                </>
              )}

              <p className="hint">Rail shape</p>
              <Seg
                value={d.shape}
                onChange={(shape) => set({ shape })}
                options={[
                  ["straight", "Straight"],
                  ["level", "Level ends top and bottom"],
                ]}
              />
              {!vre && <p className="hint">Each level end is a corner in the rail, which costs extra.</p>}
            </>
          ) : (
            <div className="fields two">
              <Measure id="hr-flat" label="Length, mm" value={d.flat} min={300} max={20000} step={10} onChange={(flat) => set({ flat })} />
            </div>
          )}
        </section>

        {!vre && (
          <section className="step">
            <h2>
              <span>{next()}</span>Tube
            </h2>
            <div className="cards three">
              {TUBE_CARDS.map((t) => (
                <button key={t.tube} type="button" className="card" aria-pressed={d.tube === t.tube} disabled={d.type === "round" && t.tube !== "44"} onClick={() => set({ tube: t.tube })}>
                  <svg viewBox="0 0 120 70" aria-hidden="true">
                    <circle cx="60" cy="35" r={t.r} fill="none" stroke={t.stroke} strokeWidth={t.width} />
                  </svg>
                  <b>{t.title}</b>
                  <small>{t.text}</small>
                </button>
              ))}
            </div>
            <p className="hint">
              {d.type === "round" ? "The post-top connectors take the 44.5 mm rail." : "Drawn to scale against each other. Stainless comes satin; aluminium is powder coated in your colour."}
            </p>
          </section>
        )}

        <section className="step">
          <h2>
            <span>{next()}</span>Ends, colour and height
          </h2>
          <div className="row">
            <div>
              <span className="lab">Bottom end</span>
              <Seg label="Bottom end" value={d.start} onChange={(start) => set({ start })} options={END_CHOICES.filter(([v]) => !(vre && v === "return"))} />
            </div>
            <div>
              <span className="lab">Top end</span>
              <Seg label="Top end" value={d.end} onChange={(end) => set({ end })} options={END_CHOICES.filter(([v]) => !(vre && v === "return"))} />
            </div>
          </div>
          {hasCorners(d) && (
            <div style={{ marginTop: 14 }}>
              <span className="lab">Corners</span>
              <Seg
                label="Corners"
                value={d.corners}
                onChange={(corners) => set({ corners })}
                options={[
                  ["elbow", "Elbow joints"],
                  ["bend", "Bent tube"],
                ]}
              />
              <p className="hint">
                {d.corners === "elbow"
                  ? "A neat fitted joint at each corner."
                  : "One smooth piece with no joints. It costs more because the tube goes out to be bent."}
              </p>
            </div>
          )}
          <div className="row" style={{ marginTop: 14 }}>
            <div>
              <span className="lab">Colour</span>
              {stainless ? (
                <div className="satin">Satin stainless</div>
              ) : (
                <div className="swatches" role="group" aria-label="Colour">
                  {(Object.keys(COLOUR) as Colour[]).map((colour) => (
                    <button key={colour} type="button" title={COLOUR_LABEL[colour]} aria-label={COLOUR_LABEL[colour]} aria-pressed={d.colour === colour} onClick={() => set({ colour })}>
                      <i style={{ background: COLOUR[colour][0] }} />
                    </button>
                  ))}
                </div>
              )}
            </div>
            <div className="grow">
              <label className="lab" htmlFor="hr-height">
                Top of rail: <b>{d.height}</b> mm above the {d.place === "stair" ? "pitch line" : "floor"}
              </label>
              <input id="hr-height" type="range" min={900} max={1000} step={10} value={d.height} onChange={(e) => set({ height: Number(e.target.value) })} />
            </div>
          </div>
        </section>

        <section className="step">
          <h2>
            <span>{next()}</span>Who fits it?
          </h2>
          <Seg
            value={d.install ? "yes" : "no"}
            onChange={(v) => set({ install: v === "yes" })}
            options={[
              ["no", "I'll fit it myself"],
              ["yes", "Supply and install"],
            ]}
          />
          <p className="hint">
            {d.install ? "We measure on site first, then confirm the install price. Auckland area." : "It arrives cut and ready to fit, with fixings and fitting instructions for your rail."}
          </p>
        </section>

        <section className="step" ref={detailsRef} id="handrail-details">
          <h2>
            <span>{next()}</span>Your details
          </h2>
          <form onSubmit={send}>
            <div className="fields two" style={{ marginTop: 0 }}>
              <label className="f words" htmlFor="hr-name">
                Name
                <input id="hr-name" name="name" type="text" required autoComplete="name" />
              </label>
              <label className="f words" htmlFor="hr-phone">
                Phone
                <input id="hr-phone" name="phone" type="tel" required autoComplete="tel" />
              </label>
              <label className="f words wide" htmlFor="hr-email">
                Email
                <input id="hr-email" name="email" type="email" required autoComplete="email" />
              </label>
              <label className="f words wide" htmlFor="hr-address">
                {d.install ? "Site address" : "Delivery address"}
                <input id="hr-address" name="siteAddress" type="text" required autoComplete="street-address" />
              </label>
              <label className="f words" htmlFor="hr-suburb">
                Suburb
                <input id="hr-suburb" name="siteSuburb" type="text" autoComplete="address-level2" />
              </label>
              <label className="f words" htmlFor="hr-postcode">
                Postcode
                <input id="hr-postcode" name="sitePostcode" type="text" inputMode="numeric" autoComplete="postal-code" />
              </label>
              <label className="f words wide" htmlFor="hr-notes">
                Anything we should know (optional)
                <textarea id="hr-notes" name="otherNotes" rows={2} />
              </label>
            </div>
            <div className="captcha">
              <Turnstile ref={turnstileRef} siteKey={TURNSTILE_SITE_KEY} onSuccess={setCaptcha} onError={() => setCaptcha(null)} onExpire={() => setCaptcha(null)} />
            </div>
            <button className="send" type="submit" disabled={sending}>
              {sending ? "Sending…" : action}
            </button>
            <p className="hint">
              {d.install
                ? "We call you to book the measure. Nothing is charged today."
                : "We check your design, then email you to confirm the price and take payment. Nothing is charged today."}
            </p>
          </form>
        </section>
      </div>

      {zoomed && (
        <button className="zoom" type="button" aria-label="Close photo" autoFocus onClick={() => setZoomed(null)}>
          <img src={photoUrl(zoomed)} alt={zoomed.alt} />
        </button>
      )}

      <div className="view">
        <div className="sheet">
          <div className={wall ? "stage wall" : "stage"}>
            <SideView d={d} g={g} bigText={phone} />
            <div className="profile">
              <h3>Rail profile</h3>
              <RailProfile d={d} />
            </div>
          </div>
          <dl className="facts">
            <div>
              <dt>Rail length</dt>
              <dd>{(g.rail / 1000).toFixed(2)} m</dd>
            </div>
            <div>
              <dt>Pitch</dt>
              <dd>{g.R > 0 ? `${g.pitch.toFixed(1)}°` : "Level"}</dd>
            </div>
            <div>
              <dt>{wall ? "Wall brackets" : "Posts"}</dt>
              <dd>{g.supports}</dd>
            </div>
            <div>
              <dt>Top of rail</dt>
              <dd>{d.height} mm</dd>
            </div>
          </dl>
          {q.notes.length > 0 && (
            <ul className="notes">
              {q.notes.map((note) => (
                <li key={note}>{note}</li>
              ))}
            </ul>
          )}
          <div className="price">
            <div className="parts">
              <h3>What you get</h3>
              <table>
                <tbody>
                  {q.lines.map((l) => (
                    <tr key={l.name}>
                      <td>{qtyText(l)}</td>
                      <td>{l.name}</td>
                      <td>{money(l.amount)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="total" aria-live="polite">
              <h3>{PRICES_CONFIRMED ? "Price" : "Example price"}</h3>
              <div className="big">{money(q.total)}</div>
              <div className="sub">
                incl. GST ({money(q.ex)} + GST), {d.install ? "installed" : "supply only"}
              </div>
              <button className="buy" type="button" onClick={goToDetails}>
                {action}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HandrailDesigner;
