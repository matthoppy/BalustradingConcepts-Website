import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Turnstile, type TurnstileInstance } from "@marsidev/react-turnstile";
import { useToast } from "./ui/use-toast";
import {
  PRICES_CONFIRMED,
  RULES,
  SIZES,
  checkSize,
  designFields,
  geometry,
  isStainless,
  isVre,
  mayNeedBarrier,
  barrierNote,
  money,
  normalise,
  onWall,
  qtyText,
  quote,
  shownAmounts,
  sizesNeeded,
  type Colour,
  type EndKind,
  type HandrailDesign,
  type RailType,
  type SizeKey,
  type Tube,
} from "@/data/handrail";
import { EndArt, MeasureGuide, PlaceArt, RailEndOn, RailProfile, ShapeArt, SideView } from "./handrail/Drawings";
import { COLOUR, SATIN, finish } from "./handrail/finish";
import { clearSaved, fresh, loadSaved, save, type Saved } from "./handrail/saved";
import "./handrail-designer.css";

const TURNSTILE_SITE_KEY = "0x4AAAAAADOAJJhmHWvuf7PX";

/** One question at a time. The number in the address (?step=2) follows, so the phone's back button goes back a question. */
const STEPS = ["Where", "Measure", "Style", "Ends", "Order"] as const;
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

/** What each measurement is called, and how to take it. */
const SIZE_WORDS: Record<SizeKey, { name: string; how: string; eg: string }> = {
  risers: { name: "How many steps?", how: "Count every step up, including the last one onto the top floor.", eg: "13" },
  rise: { name: "Height of one step", how: "From the top of one step to the top of the next.", eg: "175" },
  going: { name: "Depth of one step", how: "From the front edge of one step to the front edge of the next, held level.", eg: "280" },
  slope: { name: "Length along the steps", how: "Hold the tape at the edge of the top floor. Run it straight down over the front edges of the steps until it touches the bottom floor.", eg: "4000" },
  angle: { name: "Angle of the stairs", how: "Lay a straight board down the front edges of the steps. Put a phone on it with its level app open, or an angle finder.", eg: "32" },
  srise: { name: "Height of the stairs", how: "Straight up, from the bottom floor to the top floor.", eg: "2100" },
  flat: { name: "Length of the rail", how: "From where the rail starts to where it stops.", eg: "3000" },
};

const metres = (mm: number) => `${(Math.round(mm / 10) / 100).toFixed(2)} m`;

/** A choice shown as a picture, with either the whole price of the handrail if it is picked, or what it adds. */
function Option({ on, onPick, title, text, price, extra, children, className = "" }: { on: boolean; onPick: () => void; title: string; text?: string; price?: number; extra?: number; children?: ReactNode; className?: string }) {
  return (
    <button type="button" className={`card ${className}`} aria-pressed={on} onClick={onPick}>
      {children}
      <span className="words">
        <b>{title}</b>
        {text && <small>{text}</small>}
      </span>
      {price !== undefined && <span className="cost">{money(price)}</span>}
      {extra !== undefined && <span className="cost">{Math.round(extra) === 0 ? "No extra" : `${extra < 0 ? "−" : "+"}${money(Math.abs(extra))}`}</span>}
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
  const [{ chosen, typed, fixing }, setState] = useState<Saved>(loadSaved);
  const set = (change: Partial<HandrailDesign>) => setState((was) => ({ ...was, chosen: { ...was.chosen, ...change } }));
  useEffect(() => save({ chosen, typed, fixing }), [chosen, typed, fixing]);

  // Until every measurement is in, the drawing and the price are for a typical stair and say so.
  const needed = sizesNeeded(chosen);
  const checks = Object.fromEntries(needed.map((key) => [key, checkSize(key, typed[key] ?? "")])) as Partial<Record<SizeKey, ReturnType<typeof checkSize>>>;
  const measured = needed.every((key) => checks[key]?.value !== undefined);
  const d = useMemo(() => {
    const sizes: Partial<Record<SizeKey, number>> = {};
    for (const key of sizesNeeded(chosen)) {
      const { value } = checkSize(key, typed[key] ?? "");
      if (value !== undefined) sizes[key] = value;
    }
    const all = sizesNeeded(chosen).every((key) => sizes[key] !== undefined);
    return normalise(all ? { ...chosen, ...sizes } : chosen);
  }, [chosen, typed]);
  const g = useMemo(() => geometry(d), [d]);
  const q = useMemo(() => quote(d, g), [d, g]);
  const totalWith = (change: Partial<HandrailDesign>) => {
    const other = normalise({ ...d, ...change });
    return quote(other, geometry(other)).total;
  };

  /** What a choice adds to the plainest version of the same thing. */
  const extraFor = (change: Partial<HandrailDesign>, plain: Partial<HandrailDesign>) => totalWith(change) - totalWith(plain);

  const vre = isVre(d);
  const wall = onWall(d);
  const stairs = d.place === "stair";
  const railFor = (onTheWall: boolean, flatTop: boolean): RailType => (onTheWall ? (flatTop ? "wallvre" : "wall") : flatTop ? "vre" : "round");
  const [fill, edge] = finish(d);

  const narrow = useNarrow("(max-width: 900px)");
  const phone = useNarrow("(max-width: 599px)");

  const [params, setParams] = useSearchParams();
  const reach = !fixing ? 1 : measured ? LAST : 2;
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

  // A measurement is only questioned once the customer has left it, or tried to carry on.
  const [left, setLeft] = useState<Partial<Record<SizeKey, boolean>>>({});
  const [active, setActive] = useState<SizeKey | null>(null);
  const type = (key: SizeKey, text: string) => setState((was) => ({ ...was, typed: { ...was.typed, [key]: text } }));
  // Wall or posts changes the whole handrail, so it is asked and never assumed.
  const [skipped, setSkipped] = useState(false);
  const fixTo = (onTheWall: boolean) => setState((was) => ({ ...was, fixing: true, chosen: { ...was.chosen, type: railFor(onTheWall, vre) } }));
  const next = () => {
    if (step === 1 && !fixing) {
      setSkipped(true);
      requestAnimationFrame(() => document.getElementById("hr-fixing")?.scrollIntoView?.({ block: "center" }));
      return;
    }
    if (step === 2 && !measured) {
      setLeft(Object.fromEntries(needed.map((key) => [key, true])));
      const first = needed.find((key) => checks[key]?.value === undefined);
      const input = document.getElementById(`hr-${first}`);
      input?.focus({ preventScroll: true });
      // Once the message under it is there, bring the question, its box and the message into view together.
      requestAnimationFrame(() => input?.closest(".size")?.scrollIntoView?.({ block: "center" }));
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

  const action = d.install ? "Book a site measure" : "Order this handrail";

  const send = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!captcha) {
      toast({ title: "One moment", description: "Wait for the security check above the button to finish, then try again.", variant: "destructive" });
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
      `Check first: ${design.handrailChecks}`,
      ...(barrier && !d.install ? ["Customer ticked: the drop is under 1 m, or there is already a barrier."] : []),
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
      clearSaved();
      navigate("/thank-you");
    } catch {
      failed("Please check your connection and try again.");
    }
  };

  const sizeText = !stairs
    ? `${metres(d.flat)} long`
    : d.measure === "steps"
      ? `${d.risers} steps, each ${d.rise} mm high and ${d.going} mm deep`
      : d.slopeBy === "angle"
        ? `${metres(d.slope)} along the steps, at ${d.angle}°`
        : `${metres(d.slope)} along the steps, climbing ${metres(d.srise)}`;
  const finishName = isStainless(d) ? `satin stainless, ${d.tube} mm` : `${d.colour} powder coated aluminium`;
  const endName = (kind: EndKind) => ENDS.find((e) => e.kind === kind)?.name.toLowerCase();
  const [startName, stopName] = stairs ? ["Bottom end", "Top end"] : ["Left end", "Right end"];
  const priceName = !measured ? (stairs ? "A typical stair" : "A typical 3 m rail") : PRICES_CONFIRMED ? "Your price" : "Example price";

  const barrier = mayNeedBarrier(d, g);
  const notes = measured && q.notes.length > 0 && (
    <ul className="notes">
      {q.notes.map((note) => (
        <li key={note}>{note}</li>
      ))}
    </ul>
  );

  const amounts = shownAmounts(q);
  const sheet = (
    <div className="sheet">
      <div className={wall ? "stage wall" : "stage"}>
        <SideView d={d} g={g} bigText={phone} />
        {!measured && <p className="example">{stairs ? "A typical stair. Yours is drawn here once you measure it." : "A typical rail. Yours is drawn here once you measure it."}</p>}
        <div className="profile">
          <h3>The rail, cut through</h3>
          <RailProfile d={d} />
        </div>
      </div>
      <dl className="facts">
        <div>
          <dt>Rail length</dt>
          <dd>{metres(g.rail)}</dd>
        </div>
        <div>
          <dt>Stair angle</dt>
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
    </div>
  );

  // Why an end that needs a bend costs what it does, and the cheaper way.
  const bends = d.type === "wall" && !isStainless(d) && (
    <p className="hint">
      Coated aluminium has to go out to be bent, so level and turned-down ends cost more.{" "}
      <button type="button" className="link" onClick={() => go(3)}>
        They cost less in stainless
      </button>
      .
    </p>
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
          <p className="lede">Five short questions. You see the drawing and the price as you go.</p>
          {!PRICES_CONFIRMED && <p className="proto">Preview. Prices are examples until supplier costs are confirmed.</p>}
        </header>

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

        {narrow && step === 4 && (
          <div className="peek" aria-hidden="true">
            <SideView d={d} g={g} plain />
            <dl>
              <dt>Long</dt>
              <dd>{metres(g.rail)}</dd>
              <dt>High</dt>
              <dd>{d.height} mm</dd>
            </dl>
          </div>
        )}

        {step === 1 && (
          <section className="step">
            {heading("Where is it going?")}
            <div className="cards two" role="group" aria-label="Where is it going?">
              <Option on={stairs} onPick={() => set({ place: "stair" })} title="On stairs" text="Inside or outside, any number of steps">
                <PlaceArt place="stair" />
              </Option>
              <Option on={!stairs} onPick={() => set({ place: "flat" })} title="On the level" text="A hallway, landing or path">
                <PlaceArt place="flat" />
              </Option>
            </div>
            <div className="aside">
              <img src="/images/handrails/job-1709.webp" alt="" width={1100} height={825} />
              <p>
                <b>A turn, a landing or a ramp?</b>
                <span>
                  We price those for you. Ring <a href="tel:+6498288858">09 828 8858</a> or <Link to="/contact">send us a photo</Link>.
                </span>
              </p>
            </div>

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
            {heading(stairs ? "Measure your stairs" : "Measure the length", "You need a tape measure. If you have to go and find one, your design is still here on this device when you come back.")}
            {stairs && (
              <div className="tabs" role="group" aria-label="How to measure">
                <button type="button" aria-pressed={d.measure === "steps"} onClick={() => set({ measure: "steps" })}>
                  <b>Measure one step</b>
                  <small>The easy way</small>
                </button>
                <button type="button" aria-pressed={d.measure === "slope"} onClick={() => set({ measure: "slope" })}>
                  <b>Measure the slope</b>
                  <small>With a phone level</small>
                </button>
              </div>
            )}
            <form
              id="hr-sizes"
              noValidate
              onSubmit={(e) => {
                e.preventDefault();
                next();
              }}
            >
              {!phone && (
                <div className="guide">
                  <MeasureGuide d={d} active={active} typed={typed} />
                </div>
              )}
              {needed.map((key) => {
                const words = SIZE_WORDS[key];
                const check = checks[key];
                const wrong = left[key] ? (check?.problem ?? (check?.value === undefined ? "Fill this in to carry on." : undefined)) : undefined;
                return (
                  <div className={wrong ? "size wrong" : "size"} key={key}>
                    {phone && (
                      <div className="mini" aria-hidden="true">
                        <MeasureGuide d={d} active={active} typed={typed} only={key} />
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
                        inputMode={key === "risers" ? "numeric" : "decimal"}
                        autoComplete="off"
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
              })}
            </form>
            {stairs && d.measure === "slope" && (
              <button type="button" className="link" onClick={() => set({ slopeBy: d.slopeBy === "angle" ? "height" : "angle" })}>
                {d.slopeBy === "angle" ? "I don't know the angle. I'll measure the height." : "I'll use the angle instead."}
              </button>
            )}
            {measured && (
              <div className="check" role="status">
                <h3>Does this look right?</h3>
                <p>
                  {!stairs
                    ? `A level rail, ${metres(d.flat)} long.`
                    : d.measure === "steps"
                      ? `Check it with your tape. From the edge of the top floor, straight down over the front edges of the steps to the bottom floor, should be close to ${metres(g.slope)}. If it isn't, count the steps again.`
                      : `By these numbers your stairs climb ${metres(g.R)} from floor to floor. If that isn't close, measure again.`}
                </p>
                {narrow && (
                  <div className={wall ? "stage wall" : "stage"}>
                    <SideView d={d} g={g} bigText={phone} />
                  </div>
                )}
                {narrow && notes}
              </div>
            )}
          </section>
        )}

        {step === 3 && (
          <section className="step">
            {heading("Choose the style", "The price on each one is for your whole handrail.")}
            <div className="cards two" role="group" aria-label="Rail shape">
              {[false, true].map((flatTop) => {
                const rail = railFor(wall, flatTop);
                return (
                  <Option key={rail} className="type" on={d.type === rail} onPick={() => set({ type: rail })} title={flatTop ? "Flat-top rail" : "Round rail"} text={flatTop ? `Wider, 68 mm across.${wall ? " The rail and its brackets cost more" : ""}` : "Easy to wrap a hand around"} price={totalWith({ type: rail })}>
                    <RailEndOn type={rail} />
                  </Option>
                );
              })}
            </div>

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

        {step === 4 && (
          <section className="step">
            {heading("Ends and height", "We've picked the usual. Change what you like, or carry on.")}
            {stairs && (
              <>
                <h3 className="q first">How should it run?</h3>
                <div className="cards two" role="group" aria-label="How should it run?">
                  <Option on={d.shape === "straight"} onPick={() => set({ shape: "straight" })} title="Straight" text="Follows the stairs" extra={0}>
                    <ShapeArt shape="straight" stroke={fill} edge={edge} />
                  </Option>
                  <Option on={d.shape === "level"} onPick={() => set({ shape: "level" })} title="Level ends" text={`Runs level for ${RULES.ext} mm, top and bottom`} extra={extraFor({ shape: "level" }, { shape: "straight" })}>
                    <ShapeArt shape="level" stroke={fill} edge={edge} />
                  </Option>
                </div>
                {bends}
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
                    <Option key={e.kind} on={d[which] === e.kind} onPick={() => set({ [which]: e.kind })} title={e.name} text={e.text} extra={extraFor({ [which]: e.kind }, { [which]: "cap" })}>
                      <EndArt kind={e.kind} left={which === "start"} stroke={fill} edge={edge} />
                    </Option>
                  ))}
                </div>
              </div>
            ))}

            {!stairs && bends}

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
          </section>
        )}

        {step === 5 && (
          <section className="step">
            {heading("Check and order")}
            <h3 className="q first">Who's fitting it?</h3>
            <div className="cards two" role="group" aria-label="Who's fitting it?">
              <Option on={!d.install} onPick={() => set({ install: false })} title="I'll fit it" text="It comes cut and drilled, with fixings and instructions" price={totalWith({ install: false })} />
              <Option on={d.install} onPick={() => set({ install: true })} title="Fit it for me" text="Auckland only. We measure on site, then confirm the price" price={totalWith({ install: true })} />
            </div>

            <h3 className="q">Your handrail</h3>
            <dl className="summary">
              {(
                [
                  [1, "Where", `${stairs ? "Stairs" : "Level"}, ${wall ? "on a wall" : "on posts"}`],
                  [2, "Size", sizeText],
                  [3, "Style", `${vre ? "Flat-top" : "Round"}, ${finishName}`],
                  [4, "Ends", `${stairs ? `${d.shape === "level" ? "Level ends" : "Straight"}. ` : ""}${startName.replace(" end", "")} ${endName(d.start)}, ${stopName.replace(" end", "").toLowerCase()} ${endName(d.end)}. ${d.height} mm high`],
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
                <summary>See the drawing and what you get</summary>
                {sheet}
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
                  <input id="hr-address" name="siteAddress" type="text" required autoComplete="street-address" />
                </label>
                <label className="f" htmlFor="hr-suburb">
                  Suburb
                  <input id="hr-suburb" name="siteSuburb" type="text" autoComplete="address-level2" />
                </label>
                <label className="f" htmlFor="hr-postcode">
                  Postcode
                  <input id="hr-postcode" name="sitePostcode" type="text" inputMode="numeric" autoComplete="postal-code" />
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

      {!narrow && <div className="view">{sheet}</div>}
    </div>
  );
};

export default HandrailDesigner;
