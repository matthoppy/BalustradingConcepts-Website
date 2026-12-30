import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Turnstile, type TurnstileInstance } from "@marsidev/react-turnstile";
import { useToast } from "./ui/use-toast";
import {
  PRICES_CONFIRMED,
  RULES,
  SIZES,
  carriesOn,
  checkSize,
  designFields,
  geometry,
  isStainless,
  isStairs,
  isVre,
  canCarryOn,
  landingSides,
  sizesOfLanding,
  mayNeedBarrier,
  barrierNote,
  money,
  normalise,
  onWall,
  qtyText,
  quote,
  shownAmounts,
  sizesNeeded,
  sizesToCut,
  type Colour,
  type EndKind,
  type HandrailDesign,
  type RailType,
  type SizeKey,
  type Tube,
  type Turn,
} from "@/data/handrail";
import { EndArt, MeasureGuide, RailEndOn, RailProfile, ShapeArt, SideView, StairArt, type StairKind } from "./handrail/Drawings";
import { TurnView } from "./handrail/TurnView";
import { COLOUR, SATIN, finish } from "./handrail/finish";
import { clearSaved, fresh, loadSaved, save, type Saved, type Typed } from "./handrail/saved";
import "./handrail-designer.css";

const TURNSTILE_SITE_KEY = "0x4AAAAAADOAJJhmHWvuf7PX";

/** One question at a time. The number in the address (?step=2) follows, so the phone's back button goes back a question. */
const STEPS = ["Stairs", "Size", "Style", "Order"] as const;
const LAST = STEPS.length;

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
  ],
  wallCoated: [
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

/** Every material and colour as one choice. The tubes differ only on a round wall rail; the other rails are powder coated. */
const FINISHES: { tube: Tube; colour?: Colour; name: string; text: string }[] = [
  { tube: "44", colour: "black", name: "Black", text: "Powder coated aluminium" },
  { tube: "44", colour: "silver", name: "Silver", text: "Powder coated aluminium" },
  { tube: "44", colour: "white", name: "White", text: "Powder coated aluminium" },
  { tube: "38", name: "Stainless, slim", text: "Satin finish, 38 mm across" },
  { tube: "51", name: "Stainless, thick", text: "Satin finish, 51 mm across" },
];

const ENDS: { kind: EndKind; name: string; text: string }[] = [
  { kind: "cap", name: "Plain", text: "A neat cap" },
  { kind: "return", name: "Turned down", text: "No open end to catch a sleeve" },
  { kind: "wall", name: "Into a wall", text: "Fixes to a wall at the end" },
];

/** The first question. A landing is picked with the way the stairs go from it, so every drawing after this is of the right stairs. */
const PLACES: { place: HandrailDesign["place"]; turn?: Turn; name: string; art: StairKind }[] = [
  { place: "stair", name: "Straight stairs", art: "straight" },
  { place: "landing", turn: "past", name: "Landing, then straight on", art: "past" },
  { place: "landing", turn: "corner", name: "Landing, then a corner", art: "corner" },
  { place: "landing", turn: "back", name: "Landing, then back again", art: "back" },
  { place: "flat", name: "On the level, no steps", art: "flat" },
];

/** What each measurement is called, and how to take it. */
interface SizeWords {
  name: string;
  how: string;
  eg: string;
}
const SIZE_WORDS: Record<SizeKey, SizeWords> = {
  risers: { name: "How many steps?", how: "Count every step up, including the last one onto the top floor.", eg: "13" },
  risers2: { name: "Steps after the landing", how: "Start again at one, up to and including the last one onto the top floor.", eg: "6" },
  rise: { name: "Height of one step", how: "From the top of one step to the top of the next.", eg: "175" },
  going: { name: "Depth of one step", how: "From the front edge of one step to the front edge of the next, held level.", eg: "280" },
  slope: { name: "Length along the steps", how: "Hold the tape at the edge of the top floor. Run it straight down over the front edges of the steps until it touches the bottom floor.", eg: "4000" },
  slope2: { name: "Length along the upper steps", how: "The same again, from the edge of the top floor down to the landing.", eg: "2000" },
  angle: { name: "Angle of the stairs", how: "Lay a straight board down the front edges of the steps. Put a phone on it with its level app open, or an angle finder.", eg: "32" },
  srise: { name: "Height of the stairs", how: "Straight up, from the bottom floor to the top floor.", eg: "2100" },
  // These are for a landing with one corner: LANDING_SIDES has the rest.
  landing1: { name: "Landing, up to the corner", how: "From the front edge of the landing to the corner.", eg: "1000" },
  landing2: { name: "Landing, after the corner", how: "From the corner to your mark.", eg: "720" },
  landing3: { name: "Landing, last side", how: "From the second corner to your mark.", eg: "720" },
  flat: { name: "Length of the rail", how: "From where the rail starts to where it stops.", eg: "3000" },
};
/** The same measurements on stairs with a landing, where the first set of steps stops at the landing. */
const LANDING_WORDS: Partial<Record<SizeKey, SizeWords>> = {
  risers: { name: "Steps up to the landing", how: "Count every step up, including the last one onto the landing.", eg: "7" },
  slope: { name: "Length along the lower steps", how: "Hold the tape at the front edge of the landing. Run it straight down over the front edges of the steps until it touches the bottom floor.", eg: "2300" },
};

const LANDING_SIDES: Partial<Record<Turn, Partial<Record<SizeKey, SizeWords>>>> = {
  past: { landing1: { name: "Landing, to your mark", how: "From the front edge of the landing to your mark.", eg: "720" } },
  back: {
    landing1: { name: "Landing, first side", how: "From the front edge of the landing to the first corner.", eg: "1000" },
    landing2: { name: "Landing, across the back", how: "From corner to corner.", eg: "2000" },
  },
};

/** The stair drawn and priced before anything is typed. */
const TYPICAL: Record<HandrailDesign["place"], Partial<HandrailDesign>> = { stair: {}, landing: { risers: 7, risers2: 6, slope: 2300, slope2: 2000 }, flat: {} };

const metres = (mm: number) => `${(Math.round(mm / 10) / 100).toFixed(2)} m`;

/** A choice shown as a picture, with the whole price of the handrail if it is picked. */
function Option({ on, onPick, title, text, price, children, className = "" }: { on: boolean; onPick: () => void; title: string; text?: string; price?: number; children?: ReactNode; className?: string }) {
  return (
    <button type="button" className={`card ${className}`} aria-pressed={on} onClick={onPick}>
      {children}
      <span className="words">
        <b>{title}</b>
        {text && <small>{text}</small>}
      </span>
      {price !== undefined && <span className="cost">{money(price)}</span>}
    </button>
  );
}

/** True below the width where the drawing stops fitting beside the questions. */
function useNarrow(query: string) {
  const [narrow, setNarrow] = useState(() => window.matchMedia?.(query).matches ?? false);
  useEffect(() => {
    const media = window.matchMedia?.(query);
    if (!media) return;
    const update = () => setNarrow(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, [query]);
  return narrow;
}

const HandrailDesigner = () => {
  const [{ chosen, typed, placed, fixing }, setState] = useState<Saved>(loadSaved);
  const set = (change: Partial<HandrailDesign>) => setState((was) => ({ ...was, chosen: { ...was.chosen, ...change } }));
  useEffect(() => save({ chosen, typed, placed, fixing }), [chosen, typed, placed, fixing]);

  // Until the steps are counted, the drawing and the price are for a typical stair and say so. From then
  // on it is the customer's own stair, on usual steps until they measure one of theirs.
  const needed = sizesNeeded(chosen);
  const toCut = sizesToCut(normalise(chosen));
  const ofLanding = sizesOfLanding(chosen);
  const checks = Object.fromEntries([...needed, ...toCut, ...ofLanding].map((key) => [key, checkSize(key, typed[key] ?? "")])) as Partial<Record<SizeKey, ReturnType<typeof checkSize>>>;
  const known = (key: SizeKey) => checks[key]?.value !== undefined;
  const measured = needed.every(known);
  const assumed = toCut.filter((key) => !known(key));
  const exact = measured && assumed.length === 0;
  const d = useMemo(() => {
    const sizes: Partial<Record<SizeKey, number>> = {};
    const must = sizesNeeded(chosen);
    for (const key of [...must, ...sizesToCut(normalise(chosen)), ...sizesOfLanding(chosen)]) {
      const { value } = checkSize(key, typed[key] ?? "");
      if (value !== undefined) sizes[key] = value;
    }
    return normalise(must.every((key) => sizes[key] !== undefined) ? { ...chosen, ...sizes } : { ...chosen, ...TYPICAL[chosen.place] });
  }, [chosen, typed]);
  const g = useMemo(() => geometry(d), [d]);
  const q = useMemo(() => quote(d, g), [d, g]);
  const quoteWith = (change: Partial<HandrailDesign>) => {
    const other = normalise({ ...d, ...change });
    return quote(other, geometry(other));
  };
  const totalWith = (change: Partial<HandrailDesign>) => quoteWith(change).total;

  const vre = isVre(d);
  const wall = onWall(d);
  const stairs = isStairs(d);
  const landing = d.place === "landing";
  const railFor = (onTheWall: boolean, flatTop: boolean): RailType => (onTheWall ? (flatTop ? "wallvre" : "wall") : flatTop ? "vre" : "round");
  const [fill, edge] = finish(d);

  const narrow = useNarrow("(max-width: 900px)");
  const phone = useNarrow("(max-width: 599px)");

  const [params, setParams] = useSearchParams();
  // Where there is a landing, a home and a public place start with a different handrail.
  const homeAsked = chosen.place !== "landing" || chosen.home !== undefined;
  const reach = !placed || !fixing || !homeAsked ? 1 : measured ? LAST : 2;
  const step = Math.min(Math.max(1, Math.round(Number(params.get("step"))) || 1), reach);
  const go = (to: number) => setParams(to === 1 ? {} : { step: String(to) });
  const headingRef = useRef<HTMLHeadingElement>(null);
  const shownStep = useRef(step);
  useEffect(() => {
    if (shownStep.current === step) return;
    shownStep.current = step;
    window.scrollTo({ top: 0, behavior: "instant" });
    headingRef.current?.focus({ preventScroll: true });
  }, [step]);

  // The sizes still to come when the last step opens stay on it once they are filled in, to be seen and changed.
  const [cutKeys, setCutKeys] = useState<SizeKey[]>([]);
  const [cutStep, setCutStep] = useState(0);
  if (cutStep !== step) {
    setCutStep(step);
    setCutKeys(step === LAST ? toCut.filter((key) => !known(key)) : []);
  }

  // A measurement is only questioned once the customer has left it, or tried to carry on.
  const [left, setLeft] = useState<Partial<Record<SizeKey, boolean>>>({});
  const [active, setActive] = useState<SizeKey | null>(null);
  const type = (key: SizeKey, text: string) => setState((was) => ({ ...was, typed: { ...was.typed, [key]: text } }));
  // A count or length that stops at a landing is not the one that goes to the top floor, and a landing
  // measured round a corner is not one measured straight past, so those are asked again.
  const goingTo = (place: HandrailDesign["place"], turn: Turn = chosen.turn) => {
    const again: Typed = {};
    if (place !== chosen.place && place !== "flat" && chosen.place !== "flat") Object.assign(again, { risers: "", slope: "" });
    if (turn !== chosen.turn) Object.assign(again, { landing1: "", landing2: "", landing3: "" });
    setState((was) => ({ ...was, placed: true, chosen: { ...was.chosen, place, turn }, typed: { ...was.typed, ...again } }));
    setLeft({});
  };
  // Wall or posts changes the whole handrail, so it is asked and never assumed.
  const [skipped, setSkipped] = useState(false);
  const fixTo = (onTheWall: boolean) => setState((was) => ({ ...was, fixing: true, chosen: { ...was.chosen, type: railFor(onTheWall, vre) } }));
  /** Points out measurements that are missing or cannot be right, and goes to the first. */
  const ask = (keys: SizeKey[]) => {
    setLeft((was) => ({ ...was, ...Object.fromEntries(keys.map((key) => [key, true])) }));
    const input = document.getElementById(`hr-${keys[0]}`);
    input?.focus({ preventScroll: true });
    // Once the message under it is there, bring the question, its box and the message into view together.
    // The step size may have been folded away, and only takes the cursor once it is open.
    requestAnimationFrame(() => {
      if (document.activeElement !== input) input?.focus({ preventScroll: true });
      input?.closest(".size")?.scrollIntoView?.({ block: "center" });
    });
  };
  const next = () => {
    if (step === 1 && !(placed && fixing && homeAsked)) {
      setSkipped(true);
      requestAnimationFrame(() => document.getElementById(!placed ? "hr-place" : !homeAsked ? "hr-home" : "hr-fixing")?.scrollIntoView?.({ block: "center" }));
      return;
    }
    // What is on this screen and either missing or not possible.
    const here = step === 2 ? [...new Set([...needed, ...toCut, ...ofLanding])] : [];
    const wrong = here.filter((key) => !known(key) && (needed.includes(key) || checks[key]?.problem));
    if (wrong.length) {
      if (!needed.includes(wrong[0])) setTape(true);
      ask(wrong);
      return;
    }
    go(step + 1);
  };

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
  const { toast } = useToast();
  const navigate = useNavigate();

  const action = d.install ? "Book a site measure" : "Send my order";

  const send = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const impossible = assumed.filter((key) => checks[key]?.problem);
    if (impossible.length) {
      ask(impossible);
      return;
    }
    if (!captcha) {
      toast({ title: "One moment", description: "Wait for the security check above the button to finish, then try again.", variant: "destructive" });
      return;
    }
    const form = new FormData(event.currentTarget);
    const field = (name: string) => String(form.get(name) ?? "").trim();
    const design = designFields(d, g, q, assumed);
    const fields: Record<string, string> = {
      ...design,
      siteAddress: field("siteAddress"),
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
      ...(design.handrailLanding ? [`At the landing: ${design.handrailLanding}`] : []),
      ...(design.handrailSite ? [`Where: ${design.handrailSite}`] : []),
      `Rail length: ${design.handrailLength}, pitch ${design.handrailPitch}`,
      `Supports: ${design.handrailSupports}`,
      `Ends: ${design.handrailEnds}`,
      `Colour: ${design.handrailColour}`,
      `Height: ${design.handrailHeight}`,
      "",
      design.handrailParts,
      "",
      `Check first: ${design.handrailChecks}`,
      ...(barrier && !d.install ? ["Customer ticked: the drop is under 1 m, or there is already a barrier."] : []),
      `Price shown: ${design.handrailPrice}`,
      "",
      `${d.install ? "Site" : "Delivery"} address: ${fields.siteAddress || "N/A"}`,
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
      clearSaved();
      navigate("/thank-you");
    } catch {
      failed("Please check your connection and try again.");
    }
  };

  const stepMeasured = known("rise") && known("going");
  /** Nothing about the steps is a guess. */
  const sized = measured && (!stairs || d.measure === "slope" || stepMeasured);
  const stepText = stepMeasured ? `each ${d.rise} mm high and ${d.going} mm deep` : "usual size";
  const angleText = d.slopeBy === "angle" ? `at ${d.angle}°` : `climbing ${metres(d.srise)}`;
  const sizeText = !stairs
    ? `${metres(d.flat)} long`
    : d.measure === "steps"
      ? `${landing ? `${d.risers} steps, a landing, then ${d.risers2} steps` : `${d.risers} steps`}, ${stepText}`
      : `${landing ? `${metres(d.slope)} along the lower steps and ${metres(d.slope2)} along the upper` : `${metres(d.slope)} along the steps`}, ${angleText}`;
  const landingKnown = landing && ofLanding.every(known);
  const landingText = landingKnown ? `. Landing ${landingSides(d).join(" + ")} mm` : "";
  const finishName = isStainless(d) ? `satin stainless, ${d.tube} mm` : `${d.colour} powder coated aluminium`;
  const endName = (kind: EndKind) => ENDS.find((e) => e.kind === kind)?.name.toLowerCase();
  const [startName, stopName] = !stairs ? ["Left end", "Right end"] : g.rails.length > 1 ? ["Bottom of each rail", "Top of each rail"] : ["Bottom end", "Top end"];
  const priceName = !measured ? (landing ? "A typical landing stair" : stairs ? "A typical stair" : "A typical 3 m rail") : !exact || (landing && d.home === false) ? "Close to" : "Your price";

  const [tape, setTape] = useState(() => Boolean(typed.rise || typed.going || typed.landing1 || typed.landing2 || typed.landing3));
  // The usual ends and height suit most people, so they are folded away.
  const [more, setMore] = useState(false);
  const SAME_ENDS: Record<EndKind, string> = { cap: "Plain ends", return: "Turned-down ends", wall: "Both ends into a wall" };
  const endsText = `${d.start === d.end ? SAME_ENDS[d.start] : `${startName} ${endName(d.start)}, ${stopName.toLowerCase()} ${endName(d.end)}`}${stairs && d.shape === "level" ? ", level top and bottom" : ""}, ${d.height} mm high`;

  const barrier = mayNeedBarrier(d, g);
  const notes = measured && q.notes.length > 0 && (
    <ul className="notes">
      {q.notes.map((note) => (
        <li key={note}>{note}</li>
      ))}
    </ul>
  );

  // What the drawing is of, until it is exactly their stair.
  const usual = [!sized && "steps", landing && !landingKnown && "a landing"].filter(Boolean).join(" and ");
  const caption = !measured ? (stairs ? "A typical stair. Count your steps to see yours." : "A typical rail. Yours is drawn here once you measure it.") : usual ? `Your step count, drawn with ${usual} of a usual size.` : "";
  // The drawing can be turned over, as nothing else depends on which way the stairs go.
  const turning = landing && d.turn !== "past";
  const flip = (
    <>
      {d.turn === "back" ? "These turn back to the" : "These turn"} {d.hand} going up.{" "}
      <button type="button" className="link" onClick={() => set({ hand: d.hand === "left" ? "right" : "left" })}>
        Mine turn {d.hand === "left" ? "right" : "left"}
      </button>
    </>
  );
  const view = (props: { plain?: boolean; bigText?: boolean }) =>
    turning ? <TurnView d={d} g={g} measured={ofLanding.map(known)} {...props} /> : <SideView d={d} g={g} measured={landingKnown} {...props} />;
  const drawing = (withProfile: boolean) => (
    <>
      <div className={`stage${wall ? " wall" : ""}${stairs ? " climbs" : ""}${turning ? " turns" : ""}`}>
        {view({ bigText: phone })}
        {withProfile && (
          <div className="profile">
            <h3>The rail, cut through</h3>
            <RailProfile d={d} />
          </div>
        )}
      </div>
      {(caption || turning) && (
        <p className="example">
          {caption} {turning && flip}
        </p>
      )}
    </>
  );

  const amounts = shownAmounts(q);
  const breakdown = (
    <>
      <dl className="facts">
        <div>
          <dt>{g.rails.length > 1 ? "Two rails" : "Rail length"}</dt>
          <dd>{g.rails.length > 1 ? `${g.rails.map((mm) => (mm / 1000).toFixed(2)).join(" + ")} m` : metres(g.rail)}</dd>
        </div>
        <div>
          <dt>{stairs ? "Stair angle" : "The rail runs"}</dt>
          <dd>{g.R > 0 ? `${g.pitch.toFixed(1)}°` : "Level"}</dd>
        </div>
        <div>
          <dt>{wall ? "Wall brackets" : "Posts"}</dt>
          <dd>{g.supports}</dd>
        </div>
        <div>
          <dt>Rail height</dt>
          <dd>{d.height} mm</dd>
        </div>
      </dl>
      {notes}
      <div className="price">
        <div className="parts">
          <h3>What you get</h3>
          <table>
            <tbody>
              {q.lines.map((l, i) => (
                <tr key={l.name}>
                  <td>{qtyText(l)}</td>
                  <td>{l.name}</td>
                  <td>{money(amounts[i])}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="total" aria-live="polite">
          <h3>{priceName}</h3>
          <div className="big">{money(q.total)}</div>
          <div className="sub">
            incl. GST ({money(q.ex)} + GST), {d.install ? "fitted by us" : "you fit it"}
          </div>
          {!d.install && <div className="sub">Delivery is not included. We confirm it with you.</div>}
        </div>
      </div>
    </>
  );

  // Why a rail that turns costs what it does in each material, and the cheaper way.
  const turns = d.type === "wall" && (carriesOn(d) || (stairs && d.shape === "level") || d.start === "return" || d.end === "return");
  const bends = turns && (
    <p className="hint">
      Black, silver and white are aluminium, which goes out to be bent. Stainless uses ready-made corner pieces, so it costs less.
      {!isStainless(d) && (
        <>
          {" "}
          <button type="button" className="link" onClick={() => set({ tube: "38" })}>
            Switch to stainless
          </button>{" "}
          for {money(totalWith({ tube: "38" }))}.
        </>
      )}
    </p>
  );
  // A second way to measure the same stair, so a slip in either one shows up.
  const tapeCheck = sized && (
    <>
      <h3>Does this look right?</h3>
      <p>
        {!stairs
          ? `A level rail, ${metres(d.flat)} long.`
          : d.measure === "steps"
            ? `Check it with your tape. From the edge of the ${landing ? "landing" : "top floor"}, straight down over the front edges of the steps to the bottom floor, should be close to ${metres(g.flights[0].slope)}.${landing ? ` From the edge of the top floor, down the same way to the landing, should be close to ${metres(g.flights[1].slope)}.` : ""} If not, check your count and your step size.`
            : `By these numbers your stairs climb ${metres(g.R)} from floor to floor. If that isn't close, measure again.`}
      </p>
    </>
  );

  /** A box for each measurement, with how to take it. On a phone each has its own small picture, unless `mini` is off. */
  const sizeBoxes = (keys: SizeKey[], { form, mini = true }: { form?: string; mini?: boolean } = {}) =>
    keys.map((key) => {
      const words = (landing && (LANDING_WORDS[key] ?? LANDING_SIDES[d.turn]?.[key])) || SIZE_WORDS[key];
      const check = checks[key];
      const wrong = left[key] ? (check?.problem ?? (check?.value === undefined ? "Fill this in to carry on." : undefined)) : undefined;
      return (
        <div className={wrong ? "size wrong" : "size"} key={key}>
          {phone && mini && (
            <div className="mini" aria-hidden="true">
              <MeasureGuide d={d} keys={keys} active={active} typed={typed} only={key} />
            </div>
          )}
          <label htmlFor={`hr-${key}`}>
            <b>{words.name}</b>
            <small>{words.how}</small>
          </label>
          <div className="box">
            <input
              id={`hr-${key}`}
              type="text"
              inputMode={SIZES[key].unit === "steps" ? "numeric" : "decimal"}
              autoComplete="off"
              form={form}
              placeholder={`e.g. ${words.eg}`}
              value={typed[key] ?? ""}
              aria-invalid={Boolean(wrong)}
              aria-describedby={wrong ? `hr-${key}-wrong` : undefined}
              onChange={(e) => type(key, e.target.value)}
              onFocus={() => setActive(key)}
              onBlur={() => {
                setActive(null);
                if ((typed[key] ?? "").trim() !== "") setLeft((was) => ({ ...was, [key]: true }));
              }}
            />
            <span>{SIZES[key].unit}</span>
          </div>
          {wrong && (
            <p className="problem" id={`hr-${key}-wrong`} role="alert">
              {wrong}{" "}
              {check?.fix !== undefined && (
                <button type="button" onClick={() => type(key, String(check.fix))}>
                  Use {check.fix} mm
                </button>
              )}
            </p>
          )}
        </div>
      );
    });
  const guide = (keys: SizeKey[]) => (
    <div className="guide">
      <MeasureGuide d={d} keys={keys} active={active} typed={typed} />
    </div>
  );

  const landingBoxes = landing && (
    <>
      <p className="hint between">
        Lay a straight board down the front edges of the steps after the landing. Mark where it touches the landing, then measure to your mark{wall ? ", along the wall" : ", where the posts would go"}. No board? The mark is one step depth out from the front edge of the first step.
        {carriesOn(d) ? "" : " Your rails stop at the landing, so this changes the drawing and not the price."}
      </p>
      {guide(ofLanding)}
      {sizeBoxes(ofLanding, { mini: false })}
    </>
  );

  const heading = (text: string, lede?: string) => (
    <>
      <h2 ref={headingRef} tabIndex={-1}>
        {text}
      </h2>
      {lede && <p className="lede">{lede}</p>}
    </>
  );

  return (
    <div className={`hrd at-${step}`}>
      <div className="steps">
        <header className="top">
          <h1>Design your handrail</h1>
          <p className="lede">Count your steps, pick a look and see your price.</p>
        </header>
        {!PRICES_CONFIRMED && <p className="proto">Preview. Prices are examples until supplier costs are confirmed.</p>}

        <nav className="track" aria-label="Steps">
          <ol>
            {STEPS.map((name, i) => (
              <li key={name}>
                <button type="button" className={i + 1 < step ? "done" : ""} aria-current={i + 1 === step ? "step" : undefined} disabled={i + 1 > reach} onClick={() => go(i + 1)}>
                  <span>{i + 1}</span>
                  {name}
                </button>
              </li>
            ))}
          </ol>
        </nav>

        {narrow && step === 3 && (
          <div className="peek" aria-hidden="true">
            {view({ plain: true })}
            <dl>
              <dt>{g.rails.length > 1 ? "Two rails" : "Rail"}</dt>
              <dd>{metres(g.rail)}</dd>
              <dt>Height</dt>
              <dd>{d.height} mm</dd>
            </dl>
          </div>
        )}

        {step === 1 && (
          <section className="step">
            {heading("Where is it going?")}
            <div id="hr-place" className="cards three places" role="group" aria-label="Where is it going?">
              {PLACES.map(({ place, turn, name, art }) => (
                <Option key={art} on={placed && chosen.place === place && (turn === undefined || chosen.turn === turn)} onPick={() => goingTo(place, turn)} title={name}>
                  <StairArt kind={art} hand={chosen.hand} carry={carriesOn(chosen)} />
                </Option>
              ))}
              <div className="card other">
                <b>Something else?</b>
                <small>
                  Curved stairs, a ramp, two landings? Ring <a href="tel:+6498288858">09 828 8858</a> or <Link to="/contact">send a photo</Link>.
                </small>
              </div>
            </div>
            {!placed && skipped && (
              <p className="warn" role="alert">
                Pick the one most like yours to carry on.
              </p>
            )}

            {placed && turning && (
              <p className="hint">
                {narrow && flip} The rail goes on the outside of the turn. For the inside, ring us on <a href="tel:+6498288858">09 828 8858</a>.
              </p>
            )}

            {placed && landing && (
              <>
                <h3 className="q">Are the stairs at a home?</h3>
                <div id="hr-home" className="cards two" role="group" aria-label="Are the stairs at a home?">
                  <Option on={chosen.home === true} onPick={() => set({ home: true, carry: undefined })} title="Yes, a home" text="Starts with a rail for each set of steps, and none on the landing" />
                  <Option on={chosen.home === false} onPick={() => set({ home: false, carry: undefined })} title="No, a public place or workplace" text="Starts with one rail that carries on along the landing" />
                </div>
                {chosen.home === false && (
                  <p className="hint">
                    Public stairs can also need level ends and a rail on both sides. We check that with you. <a href="/building-code/handrails" target="_blank" rel="noopener">See the rules (opens in a new tab)</a>
                  </p>
                )}
                {!homeAsked && skipped && (
                  <p className="warn" role="alert">
                    Pick yes or no to carry on. You can change the rail later.
                  </p>
                )}
              </>
            )}

            <h3 className="q">What will it fix to?</h3>
            <div id="hr-fixing" className="cards two" role="group" aria-label="What will it fix to?">
              <Option className="photo" on={fixing && wall} onPick={() => fixTo(true)} title="A wall beside it" text="The rail sits on wall brackets">
                <img src="/images/handrails/job-0963.webp" alt="" width={1100} height={825} />
              </Option>
              <Option className="photo" on={fixing && !wall} onPick={() => fixTo(false)} title="Posts" text="For a side with no wall. They bolt down">
                <img src="/images/handrails/job-0117.webp" alt="" width={1100} height={825} />
              </Option>
            </div>
            {!fixing && skipped && (
              <p className="warn" role="alert">
                Pick a wall or posts to carry on.
              </p>
            )}
            {fixing && !wall && (
              <p className="warn" role="status">
                Is there a drop of 1 m or more beside it? Then it needs a full balustrade, not only a handrail. Ring us on <a href="tel:+6498288858">09 828 8858</a>.
              </p>
            )}
          </section>
        )}

        {step === 2 && (
          <section className="step">
            {!stairs
              ? heading("Measure the length")
              : d.measure === "steps"
                ? heading("Count your steps", "That's enough for a price. No tape measure needed yet.")
                : heading("Measure along the slope", "You need a tape measure, and a phone or an angle finder.")}
            <form
              id="hr-sizes"
              noValidate
              onSubmit={(e) => {
                e.preventDefault();
                next();
              }}
            >
              {stairs && d.measure === "steps" ? (
                <>
                  {guide(needed)}
                  {sizeBoxes(needed, { mini: false })}
                  <details className="more" open={tape} onToggle={(e) => setTape(e.currentTarget.open)}>
                    <summary>
                      <b>Got a tape measure? Add your step{landing ? " and landing sizes" : " size"}</b>
                      <small>{stepMeasured ? `${stepText.replace("each", "Each step")}${landingText}` : `Optional. Until then we use a usual step, 175 mm high and 280 mm deep${landing ? ", and a usual landing" : ""}.`}</small>
                    </summary>
                    {!phone && guide(["rise", "going"])}
                    {sizeBoxes(["rise", "going"])}
                    {landingBoxes}
                  </details>
                </>
              ) : (
                <>
                  {!phone && guide(needed)}
                  {sizeBoxes(needed)}
                  {landing && (
                    <details className="more" open={tape} onToggle={(e) => setTape(e.currentTarget.open)}>
                      <summary>
                        <b>Add your landing sizes</b>
                        <small>{landingKnown ? landingText.slice(2) : "Optional. Until then we use a usual landing."}</small>
                      </summary>
                      {landingBoxes}
                    </details>
                  )}
                </>
              )}
            </form>
            {stairs && (
              <div className="ways">
                {d.measure === "slope" && (
                  <button type="button" className="link" onClick={() => set({ slopeBy: d.slopeBy === "angle" ? "height" : "angle" })}>
                    {d.slopeBy === "angle" ? "I don't know the angle. I'll measure the height." : "I'll use the angle instead."}
                  </button>
                )}
                <button type="button" className="link" onClick={() => set({ measure: d.measure === "steps" ? "slope" : "steps" })}>
                  {d.measure === "steps" ? "I'd rather measure along the slope" : "I'd rather count the steps"}
                </button>
              </div>
            )}
            {narrow && measured && landing && (
              <div className="check">
                <h3>Your stairs</h3>
                {drawing(false)}
              </div>
            )}
            {sized && (
              <div className="check" role="status">
                {tapeCheck}
                {narrow && !landing && (!stairs || d.measure === "slope") && drawing(false)}
                {narrow && notes}
              </div>
            )}
            {/* On a phone the notes are under the drawing, which comes later. This one cannot wait. */}
            {narrow && measured && !sized && barrier && (
              <div className="warn">
                <p>{barrierNote(g)}</p>
              </div>
            )}
          </section>
        )}

        {step === 3 && (
          <section className="step">
            {heading("Choose the style", "Each price is for your whole handrail.")}
            <div className="cards two" role="group" aria-label="Rail shape">
              {[false, true].map((flatTop) => {
                const rail = railFor(wall, flatTop);
                return (
                  <Option key={rail} className="type" on={d.type === rail} onPick={() => set({ type: rail })} title={flatTop ? "Flat-top rail" : "Round rail"} text={flatTop ? `Wider, 68 mm across.${carriesOn(d) ? " Two rails, as it can't bend round the landing" : wall ? " The rail and its brackets cost more" : ""}` : "Easy to wrap a hand around"} price={totalWith({ type: rail })}>
                    <RailEndOn type={rail} />
                  </Option>
                );
              })}
            </div>

            {landing && (
              <>
                <h3 className="q">At the landing</h3>
                {canCarryOn(d) ? (
                  <>
                    <div className="cards two landings" role="group" aria-label="At the landing">
                      {[false, true].map((carry) => {
                        const { pieces, total } = quoteWith({ carry });
                        return (
                          <Option key={String(carry)} on={carriesOn(d) === carry} onPick={() => set({ carry })} title={carry ? "One rail, all the way" : "None on the landing"} text={carry ? `Comes in ${pieces === 1 ? "one piece" : `${pieces} pieces that join together`}` : "A rail for each set of steps"} price={total}>
                            <StairArt kind={d.turn} carry={carry} hand={d.hand} />
                          </Option>
                        );
                      })}
                    </div>
                    {!d.home && !carriesOn(d) && <p className="hint">Stairs that people with disabilities use need one rail without a break. If yours might be, pick one rail or ask us.</p>}
                  </>
                ) : (
                  <p className="hint flush">The flat-top rail can't bend, so there is one for each set of steps. For one rail all the way, pick the round rail.{!d.home && " Stairs that people with disabilities use need that."}</p>
                )}
              </>
            )}

            <h3 className="q">{d.type === "wall" ? "Colour and material" : "Colour"}</h3>
            <div className="list" role="group" aria-label="Colour and material">
              {FINISHES.filter((f) => f.tube === "44" || d.type === "wall").map((f) => {
                const change = { tube: f.tube, ...(f.colour ? { colour: f.colour } : {}) };
                const on = f.colour ? !isStainless(d) && d.colour === f.colour : isStainless(d) && d.tube === f.tube;
                const [a, b] = f.colour ? COLOUR[f.colour] : SATIN;
                return (
                  <Option key={f.name} className="line" on={on} onPick={() => set(change)} title={f.name} text={f.tube === "44" && d.type === "wall" ? `${f.text}, 44.5 mm across` : f.text} price={totalWith(change)}>
                    <i className={f.colour ? "dot" : `dot satin t${f.tube}`} style={{ backgroundColor: a, borderColor: b }} />
                  </Option>
                );
              })}
            </div>
            {bends}

            <details className="more" open={more} onToggle={(e) => setMore(e.currentTarget.open)}>
              <summary>
                <b>Ends and height</b>
                <small>{endsText}</small>
              </summary>
            {stairs && (
              <>
                <h3 className="q first">How should it run?</h3>
                <div className="cards two" role="group" aria-label="How should it run?">
                  <Option on={d.shape === "straight"} onPick={() => set({ shape: "straight" })} title="Straight" text="Follows the stairs" price={totalWith({ shape: "straight" })}>
                    <ShapeArt shape="straight" stroke={fill} edge={edge} />
                  </Option>
                  <Option on={d.shape === "level"} onPick={() => set({ shape: "level" })} title="Level ends" text={`Runs level for ${RULES.ext} mm, top and bottom`} price={totalWith({ shape: "level" })}>
                    <ShapeArt shape="level" stroke={fill} edge={edge} />
                  </Option>
                </div>
              </>
            )}
            {(
              [
                ["start", startName],
                ["end", stopName],
              ] as const
            ).map(([which, name]) => (
              <div key={which}>
                <h3 className={stairs || which === "end" ? "q" : "q first"}>{name}</h3>
                <div className={vre ? "cards two ends" : "cards three ends"} role="group" aria-label={name}>
                  {ENDS.filter((e) => !(vre && e.kind === "return")).map((e) => (
                    <Option key={e.kind} on={d[which] === e.kind} onPick={() => set({ [which]: e.kind })} title={e.name} text={e.text} price={totalWith({ [which]: e.kind })}>
                      <EndArt kind={e.kind} left={which === "start"} stroke={fill} edge={edge} />
                    </Option>
                  ))}
                </div>
              </div>
            ))}


            <h3 className="q">
              <label htmlFor="hr-height">
                Height: <b>{d.height} mm</b>
              </label>
            </h3>
            <input id="hr-height" type="range" min={900} max={1000} step={10} value={d.height} onChange={(e) => set({ height: Number(e.target.value) })} />
            <div className="ends-of" aria-hidden="true">
              <span>900 mm</span>
              <span>1000 mm</span>
            </div>
            <p className="hint">{stairs ? "Straight up from the front edge of a step to the top of the rail." : "From the floor to the top of the rail."} 950 mm is our usual height.
              {stairs && (
                <>
                  {" "}
                  <a href="/building-code/handrails" target="_blank" rel="noopener">
                    Building Code rules for stair handrails (opens in a new tab)
                  </a>
                </>
              )}
            </p>
            </details>

            {photos.length > 0 && (
              <>
                <h3 className="q">Ones we've made</h3>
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
        )}

        {step === LAST && (
          <section className="step">
            {heading("Check and order")}
            {narrow && <div className="yours">{drawing(false)}</div>}
            <h3 className="q first">Who's fitting it?</h3>
            <div className="cards two" role="group" aria-label="Who's fitting it?">
              <Option on={!d.install} onPick={() => set({ install: false })} title="I'll fit it" text="It comes cut and drilled, with fixings and instructions" price={totalWith({ install: false })} />
              <Option on={d.install} onPick={() => set({ install: true })} title="Fit it for me" text="Auckland only. We measure on site and confirm the price" price={totalWith({ install: true })} />
            </div>

            {!d.install && cutKeys.length > 0 && (
              <div className="extra">
                <h3>{!cutKeys.some((key) => ofLanding.includes(key)) ? "Measure one step" : cutKeys.includes("rise") || cutKeys.includes("going") ? "Measure one step and the landing" : "Measure the landing"}</h3>
                <p>We check this with you before we cut anything. No tape measure handy? Leave it, and we'll ask.</p>
                {[cutKeys.filter((key) => !ofLanding.includes(key)), cutKeys.filter((key) => ofLanding.includes(key))].map(
                  (keys) =>
                    keys.length > 0 && (
                      <div key={keys[0]}>
                        {(!phone || keys[0] === "landing1") && guide(keys)}
                        {sizeBoxes(keys, { form: "hr-order", mini: keys[0] !== "landing1" })}
                      </div>
                    ),
                )}
                {exact && cutKeys.includes("rise") && <div className="check">{tapeCheck}</div>}
              </div>
            )}

            <h3 className="q">Your handrail</h3>
            <dl className="summary">
              {(
                [
                  [1, "Where", `${PLACES.find((p) => p.place === d.place && (p.turn === undefined || p.turn === d.turn))?.name.replace(", no steps", "")}${landing ? (d.home ? ", at a home" : ", in a public place or workplace") : ""}, ${wall ? "on a wall" : "on posts"}`],
                  [2, "Size", `${sizeText}${landingText}`],
                  [3, "Style", `${vre ? "Flat-top" : "Round"}, ${finishName}.${landing ? ` ${carriesOn(d) ? `One rail all the way${q.pieces > 1 ? `, in ${q.pieces} pieces` : ""}` : "A rail for each set of steps, none on the landing"}.` : ""} ${endsText}`],
                ] as const
              ).map(([to, name, text]) => (
                <div key={name}>
                  <dt>{name}</dt>
                  <dd>{text}</dd>
                  <dd>
                    <button type="button" className="link" onClick={() => go(to)} aria-label={`Change ${name.toLowerCase()}`}>
                      Change
                    </button>
                  </dd>
                </div>
              ))}
            </dl>
            {narrow && (
              <details className="more">
                <summary>See what you get</summary>
                <div className="sheet">{breakdown}</div>
              </details>
            )}

            <h3 className="q">Your details</h3>
            <p className="pay">
              {d.install
                ? "Nothing to pay today. We ring you to book the measure, then give you the final price."
                : "Nothing to pay today. We check your design and email you the final price with delivery. You pay once you say yes."}
            </p>
            <form id="hr-order" onSubmit={send}>
              {barrier && (
                <div className="warn">
                  <p>{barrierNote(g)}</p>
                  {!d.install && (
                    <label htmlFor="hr-barrier">
                      <input id="hr-barrier" name="barrier" type="checkbox" required />
                      The drop beside my stairs is under 1 m, or there is already a barrier.
                    </label>
                  )}
                </div>
              )}
              <div className="fields two">
                <label className="f wide" htmlFor="hr-name">
                  Name
                  <input id="hr-name" name="name" type="text" required autoComplete="name" />
                </label>
                <label className="f" htmlFor="hr-phone">
                  Phone
                  <input id="hr-phone" name="phone" type="tel" required autoComplete="tel" />
                </label>
                <label className="f" htmlFor="hr-email">
                  Email
                  <input id="hr-email" name="email" type="email" required autoComplete="email" />
                </label>
                <label className="f wide" htmlFor="hr-address">
                  {d.install ? "Site address" : "Delivery address"}
                  <input id="hr-address" name="siteAddress" type="text" required autoComplete="street-address" placeholder="Street, suburb and postcode" />
                </label>
                <label className="f wide" htmlFor="hr-notes">
                  Anything we should know? (optional)
                  <textarea id="hr-notes" name="otherNotes" rows={2} />
                </label>
              </div>
              <div className="captcha">
                <Turnstile ref={turnstileRef} siteKey={TURNSTILE_SITE_KEY} onSuccess={setCaptcha} onError={() => setCaptcha(null)} onExpire={() => setCaptcha(null)} />
              </div>
            </form>
            <div className="after">
              <button type="button" className="link" onClick={() => go(step - 1)}>
                Back
              </button>
              <button
                type="button"
                className="link"
                onClick={() => {
                  setState(fresh());
                  setLeft({});
                  go(1);
                }}
              >
                Start again
              </button>
            </div>
          </section>
        )}

        <div className="bar">
          {step > 1 && step < LAST && (
            <button type="button" className="back" onClick={() => go(step - 1)}>
              Back
            </button>
          )}
          <div className="sofar" aria-live="polite">
            <small>{priceName}</small>
            <b>{measured ? money(q.total) : `about ${money(q.total)}`}</b>
            <small>incl. GST, {d.install ? "fitted" : "delivery extra"}</small>
          </div>
          {/* Each step has its own button. If they shared one, the press that opens a step would also submit that step's form. */}
          {step === LAST ? (
            <button key="order" type="submit" form="hr-order" className="next" disabled={sending}>
              {sending ? "Sending…" : action}
            </button>
          ) : (
            <button key={step} type={step === 2 ? "submit" : "button"} form={step === 2 ? "hr-sizes" : undefined} className="next" onClick={step === 2 ? undefined : next}>
              Next
            </button>
          )}
        </div>
      </div>

      {zoomed && (
        <button className="zoom" type="button" aria-label="Close photo" autoFocus onClick={() => setZoomed(null)}>
          <img src={photoUrl(zoomed)} alt={zoomed.alt} />
        </button>
      )}

      {!narrow && (
        <div className="view">
          <div className="sheet">
            {drawing(true)}
            {breakdown}
          </div>
        </div>
      )}
    </div>
  );
};

export default HandrailDesigner;
