import { useEffect, useId, useState, type ReactNode } from "react";
import type { DesignName, Dims } from "../data/covers";
import { brands } from "../data/models";
import { asInstalled, dimsText, fitCover, type Axis } from "../lib/fit";
import { findModels, type Match } from "../lib/match";
import { readPhoto } from "../lib/photos";
import { readLabel } from "../lib/readLabel";
import { useStore, type Method } from "../lib/store";
import { FitDrawing } from "./FitDrawing";
import { Segmented } from "./Segmented";
import { Tape } from "./Tape";

/** A common 5 kW unit, for the drawing before anything has been measured. */
const EXAMPLE: Dims = { w: 870, d: 385, h: 775 };

const LIMITS: Record<Axis, { min: number; max: number }> = {
  w: { min: 500, max: 1400 },
  d: { min: 200, max: 800 },
  h: { min: 400, max: 1700 },
};

const methods: { value: Method; label: string }[] = [
  { value: "photo", label: "Photo of the label" },
  { value: "model", label: "Model number" },
  { value: "tape", label: "Tape measure" },
];

export function Finder() {
  const { method, unit, model, design, update } = useStore();
  const [active, setActive] = useState<Axis | null>(null);
  const [draft, setDraft] = useState<Dims>(EXAMPLE);
  const [touched, setTouched] = useState<Record<Axis, boolean>>({ w: false, d: false, h: false });

  // A size found by photo or model number carries over to the tapes.
  useEffect(() => {
    if (!unit) return;
    setDraft(unit);
    setTouched({ w: true, d: true, h: true });
  }, [unit]);

  const measure = (axis: Axis, mm: number) => {
    const next = { ...draft, [axis]: mm };
    const done = { ...touched, [axis]: true };
    setDraft(next);
    setTouched(done);
    setActive(axis);
    if (done.w && done.d && done.h) update({ unit: next });
  };

  const choose = (match: Match) => update({ unit: asInstalled(match.unit.body), model: `${match.unit.brand} ${match.code}` });

  const shown = unit ?? draft;
  const fit = unit && fitCover(unit);
  const missing = (["w", "d", "h"] as const).filter((a) => !touched[a]);

  return (
    <div className="finder">
      <Segmented
        className="finder-tabs"
        legend="How do you want to size it?"
        name="method"
        value={method}
        options={methods}
        onChange={(value) => {
          update({ method: value });
          setActive(value === "tape" ? "w" : null);
        }}
      />
      <div className="finder-body">
        <div className={`finder-ask finder-ask-${method}`}>
          {method === "photo" && <PhotoWay onMatch={choose} />}
          {method === "model" && <ModelWay onMatch={choose} />}
          {method === "tape" && (
            <div className="tapes">
              <Tape
                label="Side to side"
                hint="Include the pipes and the valve cover."
                value={draft.w}
                {...LIMITS.w}
                example={!touched.w}
                onActive={() => setActive("w")}
                onChange={(mm) => measure("w", mm)}
              />
              <Tape
                label="Out from the house"
                hint="From the wall to the very front of the unit."
                value={draft.d}
                {...LIMITS.d}
                example={!touched.d}
                onActive={() => setActive("d")}
                onChange={(mm) => measure("d", mm)}
              />
              <Tape
                label="Ground to the top"
                hint="Include the feet or blocks it sits on."
                value={draft.h}
                {...LIMITS.h}
                example={!touched.h}
                onActive={() => setActive("h")}
                onChange={(mm) => measure("h", mm)}
              />
              {touched.d && draft.d < 300 && (
                <p className="note">Is that from the wall? Most units come out 350 to 450 mm, because there's a gap behind them.</p>
              )}
            </div>
          )}
          {method !== "tape" && unit && model && (
            <div className="check-wall">
              <Tape
                label="Check one thing: out from the house"
                hint="We've allowed 100 mm behind the unit. Measure from the wall to its front if you can."
                value={unit.d}
                {...LIMITS.d}
                onActive={() => setActive("d")}
                onChange={(mm) => {
                  setActive("d");
                  update({ unit: { ...unit, d: mm } });
                }}
              />
            </div>
          )}
        </div>

        <div className="finder-answer">
          <FitDrawing unit={shown} cover={fit?.cover} design={design === "Slat" ? "Slat" : "Louvre"} active={active} />
          <div className="answer" aria-live="polite">
            {fit && unit ? (
              <Answer unit={unit} />
            ) : (
              <p className="answer-wait">
                {method === "tape" && missing.length < 3
                  ? `${missing.length === 1 ? "One" : "Two"} more to go: ${missing.map((a) => ({ w: "side to side", d: "out from the house", h: "ground to the top" })[a]).join(" and ")}.`
                  : "This is an example. Your size shows here."}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function Answer({ unit }: { unit: Dims }) {
  const { design, model, method, update } = useStore();
  const fit = fitCover(unit);
  const looked = method !== "tape" && model;
  const over = fit.kind === "custom" ? fit.over.map((a) => ({ w: "wider", d: "further out from the wall", h: "taller" })[a]) : [];
  return (
    <>
      <div className="answer-head">
        <div>
          <p className="answer-kicker">{looked ? "Likely size" : "Your size"}</p>
          <h3>{fit.kind === "standard" ? fit.size.name : "Made to measure"}</h3>
        </div>
        <Segmented<DesignName>
          className="segmented-small"
          legend="Draw it as"
          name="answer-design"
          value={design === "Slat" ? "Slat" : "Louvre"}
          options={[
            { value: "Louvre", label: "Louvre" },
            { value: "Slat", label: "Slat" },
          ]}
          onChange={(value) => update({ design: value })}
        />
      </div>
      <p className="answer-size">
        {fit.kind === "custom" && "About "}
        {dimsText(fit.cover)} mm
      </p>
      <p>
        {fit.kind === "custom" && `Yours is ${over.length ? over.join(" and ") : "bigger"} than our standard sizes go, so we'd make one to fit. `}
        {looked && `Worked out from the maker's size for ${model}, with room for pipes and feet. `}
        We confirm every size with you before we make it.
      </p>
      <a className="button" href="#enquire">
        Ask for a price
      </a>
    </>
  );
}

function PhotoWay({ onMatch }: { onMatch: (m: Match) => void }) {
  const { photos, setPhotos, model, unit, update } = useStore();
  const [state, setState] = useState<"idle" | "opening" | "reading" | "read" | "unread">("idle");
  const [error, setError] = useState("");
  const input = useId();
  const possible = state === "read" && !unit ? findModels(model).matches : [];

  const add = async (files: FileList | null) => {
    if (!files?.length) return;
    setError("");
    setState("opening");
    try {
      const added = await Promise.all([...files].slice(0, 4).map(readPhoto));
      setPhotos((p) => [...p, ...added].slice(0, 4));
      if (unit && model) return setState("read");
      setState("reading");
      for (const photo of added) {
        const found = await readLabel(photo);
        if (!found) continue;
        const name = [found.brand, found.model].filter(Boolean).join(" ");
        update({ model: name });
        const { matches } = findModels(name);
        const oneSize = matches.every((m) => m.unit.body === matches[0].unit.body);
        if (matches.length && oneSize) onMatch(matches[0]);
        return setState("read");
      }
      setState("unread");
    } catch (e) {
      setState("idle");
      setError(e instanceof Error ? e.message : "That didn't open. Try another photo.");
    }
  };

  return (
    <>
      <div className="photo-way">
        <LabelPicture />
        <div>
          <h3>Snap the label on the outdoor unit</h3>
          <p>It's a sticker, usually on the side near the pipes. The model number on it tells us the size.</p>
        </div>
      </div>
      {photos.length > 0 && (
        <ul className="thumbs">
          {photos.map((p) => (
            <li key={p.id}>
              <img src={p.url} alt={p.name} />
              <button type="button" onClick={() => setPhotos((all) => all.filter((x) => x.id !== p.id))} aria-label={`Remove ${p.name}`}>
                Remove
              </button>
            </li>
          ))}
        </ul>
      )}
      {photos.length < 4 && (
        <p>
          <input className="sr-only" id={input} type="file" accept="image/*" multiple onChange={(e) => void add(e.target.files).finally(() => (e.target.value = ""))} />
          <label className={photos.length ? "button button-plain" : "button"} htmlFor={input}>
            {photos.length ? "Add another photo" : "Take or choose a photo"}
          </label>
        </p>
      )}
      <div aria-live="polite">
        {state === "opening" && <p className="note">Opening your photo…</p>}
        {state === "reading" && <p className="note">Reading the label…</p>}
        {state === "unread" && (
          <p className="note">
            We couldn't read a model number off that one. Keep the photo: we'll read it ourselves when you send it. You can go straight to{" "}
            <a href="#enquire">your details</a>, or use the model number or a tape measure.
          </p>
        )}
        {state === "read" && model && (
          <ReadBack>
            {!unit &&
              (possible.length ? (
                <>
                  <p>It comes in more than one size. Which one is yours?</p>
                  <MatchList matches={possible} onPick={onMatch} />
                </>
              ) : (
                <p>We don't have that model's size on file yet. Send us the photo and we'll look it up, or use a tape measure.</p>
              ))}
          </ReadBack>
        )}
        {error && <p className="note">{error}</p>}
      </div>
      <p className="tip">Got a second? Tape a sheet of A4 to the front of the unit and take one from further back. We can scale the rest off the paper.</p>
    </>
  );
}

/** What we read, with a way to put it right. */
function ReadBack({ children }: { children: ReactNode }) {
  const { model, update } = useStore();
  return (
    <div className="note">
      <p>
        We read <strong>{model}</strong>. Is that right?
      </p>
      {children}
      <button type="button" className="link" onClick={() => update({ method: "model", unit: null })}>
        No, let me type it
      </button>
    </div>
  );
}

function ModelWay({ onMatch }: { onMatch: (m: Match) => void }) {
  const { model, unit, update } = useStore();
  const [query, setQuery] = useState(model);
  const id = useId();
  const { matches, fromIndoor } = findModels(query);
  const picked = unit && model === query;
  const typed = query.replace(/\W/g, "").length >= 3;

  return (
    <>
      <label className="field" htmlFor={id}>
        <span>Brand or model number</span>
        <input
          id={id}
          type="text"
          autoCapitalize="characters"
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          placeholder="e.g. MUZ-AP50VG"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            update({ model: e.target.value, unit: null });
          }}
        />
      </label>
      {!picked && matches.length > 0 && (
        <>
          {fromIndoor && <p className="note">That's the indoor half. These are the outdoor units that normally go with it:</p>}
          <MatchList
            matches={matches}
            onPick={(m) => {
              setQuery(`${m.unit.brand} ${m.code}`);
              onMatch(m);
            }}
          />
        </>
      )}
      {!picked && matches.length === 0 && typed && (
        <p className="note">
          We don't have that one's size on file yet. <button type="button" className="link" onClick={() => update({ method: "photo" })}>Send a photo of the label</button> and we'll look it
          up, or <button type="button" className="link" onClick={() => update({ method: "tape" })}>measure it</button>.
        </p>
      )}
      {!typed && (
        <div className="brands">
          <p>We have sizes for common units from:</p>
          <ul>
            {brands.map((b) => (
              <li key={b}>
                <button type="button" onClick={() => setQuery(b)}>
                  {b}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </>
  );
}

function MatchList({ matches, onPick }: { matches: Match[]; onPick: (m: Match) => void }) {
  return (
    <ul className="matches">
      {matches.map((m) => (
        <li key={`${m.unit.range} ${m.code}`}>
          <button type="button" onClick={() => onPick(m)}>
            <strong>{m.code}</strong>
            <span>
              {m.unit.brand} {m.unit.range}
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}

/** Where the label is: the side of the unit, by the pipes. */
function LabelPicture() {
  return (
    <svg viewBox="0 0 220 170" className="label-picture" aria-hidden="true">
      <path d="M18 40 120 52V150L18 134Z" fill="#f0f3f2" stroke="#aeb7b4" strokeWidth="2" />
      <path d="M120 52 178 30V126L120 150Z" fill="#cfd5d3" stroke="#aeb7b4" strokeWidth="2" />
      <path d="M18 40 78 20 178 30 120 52Z" fill="#fff" stroke="#aeb7b4" strokeWidth="2" />
      <ellipse cx="62" cy="93" rx="33" ry="35" fill="#dfe4e2" stroke="#aeb7b4" strokeWidth="2" />
      <ellipse cx="62" cy="93" rx="20" ry="21" fill="none" stroke="#aeb7b4" strokeWidth="2" />
      <ellipse cx="62" cy="93" rx="7" ry="8" fill="#aeb7b4" />
      <path d="M132 118 146 112V130L132 136Z" fill="#8b9491" />
      <path d="M150 124c14 6 20 14 22 30M144 128c12 6 18 14 20 28" fill="none" stroke="#5f6866" strokeWidth="4" />
      <path d="M131 62 167 48V86L131 101Z" fill="var(--tape)" stroke="var(--ink)" strokeWidth="2.5" />
      <path d="M137 69 161 60M137 78 161 69M137 87 152 81" stroke="var(--ink)" strokeWidth="2.5" />
    </svg>
  );
}
