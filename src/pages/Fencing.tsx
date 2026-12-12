import { useEffect, useMemo, useState } from "react";
import { CheckCircle, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import FixedContactButtons from "@/components/FixedContactButtons";
import FencingQuoteForm from "@/components/FencingQuoteForm";
import Seo, { serviceJsonLd } from "@/components/Seo";
import {
  FENCE_RANGES,
  USE_LABEL,
  estimateRun,
  maxCentresMm,
  type BalustradeLoad,
  type FenceUse,
} from "@/data/fencing";

const USES: FenceUse[] = ["boundary", "pool", "balustrade"];

const Fencing = () => {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const [filter, setFilter] = useState<FenceUse | "all">("all");
  const [use, setUse] = useState<FenceUse>("boundary");
  const [load, setLoad] = useState<BalustradeLoad>("deck");
  const [rangeId, setRangeId] = useState(FENCE_RANGES[0].id);
  const [height, setHeight] = useState(FENCE_RANGES[0].heights[0]);
  const [lengthM, setLengthM] = useState("20");

  const shown = filter === "all" ? FENCE_RANGES : FENCE_RANGES.filter((r) => r.uses.includes(filter));
  const forUse = FENCE_RANGES.filter((r) => r.uses.includes(use) && maxCentresMm(r, use, load) != null);
  const range = forUse.find((r) => r.id === rangeId) ?? forUse[0];
  const heightOk = range && range.heights.includes(height) ? height : range?.heights[0];
  const centres = range ? maxCentresMm(range, use, load, heightOk) : null;
  const est = centres ? estimateRun(Number(lengthM), centres) : null;
  const estimateText = useMemo(
    () =>
      range && est
        ? `${range.name}, ${heightOk} high, ${lengthM} m as ${USE_LABEL[use].toLowerCase()}${use === "balustrade" ? (load === "deck" ? " on a deck" : " on a path or retaining wall") : ""}: about ${est.bays} bays and ${est.posts} posts at ${est.centresMm} mm centres`
        : undefined,
    [range, est, heightOk, lengthM, use, load],
  );

  const chip = (active: boolean) =>
    `px-4 py-2 text-sm font-medium border transition-colors ${active ? "bg-primary text-primary-foreground border-primary" : "bg-background text-foreground border-border hover:border-primary"}`;
  const inputClass = "w-full px-3 py-2 bg-background border border-input focus:border-primary outline-none";

  return (
    <>
      <Seo
        title="Aluminium Fencing Auckland | Boundary, Pool & Balustrade Fences | Balustrading Concepts"
        description="Aluminium and steel boundary fences, pool fences and fences that double as balustrades. Supplied and installed across Auckland, with engineer-approved fixing details."
        path="/fencing"
        jsonLd={serviceJsonLd(
          "Fencing",
          "Boundary, privacy, pool and balustrade-rated aluminium and steel fencing, supplied and installed across Auckland.",
          "/fencing",
        )}
      />
      <Navigation />
      <FixedContactButtons />

      <main className="pt-24">
        <section className="bg-foreground text-background py-20">
          <div className="container mx-auto px-6 text-center max-w-4xl">
            <h1 className="text-4xl md:text-6xl font-black uppercase tracking-wider mb-6">Fencing</h1>
            <p className="text-lg md:text-xl opacity-90 mb-8">
              Boundary, privacy and pool fences in aluminium and steel, including fences that are engineered to work as a
              balustrade on decks, paths and retaining walls.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button variant="hero" asChild>
                <a href="#quote">Estimate &amp; Request a Quote</a>
              </Button>
              <Button variant="outline" size="lg" className="bg-white text-foreground hover:bg-white/90" asChild>
                <a href="#balustrade">Fences you can use as a balustrade</a>
              </Button>
            </div>
          </div>
        </section>

        <section className="py-16 bg-background">
          <div className="container mx-auto px-6 grid md:grid-cols-2 gap-12 items-start">
            <div>
              <h2 className="text-3xl font-bold text-foreground mb-6">One fence line, front to back</h2>
              <p className="text-muted-foreground mb-4 leading-relaxed">
                We supply and install the Boundaryline fencing systems: DuraPanel, ModePanel and PicketPanel aluminium,
                SleekWall slat and solid screens, and ColourPanel, ColourSlat and SmartWall steel fences. Gates are
                made to match.
              </p>
              <p className="text-muted-foreground mb-6 leading-relaxed">
                Because we are balustrade specialists, we can carry one look from the street boundary to the pool and up
                onto the deck, and tell you where a fence has to be built as a barrier.
              </p>
              <div className="bg-primary/10 border-l-4 border-primary p-6">
                <h3 className="font-bold text-foreground mb-2 flex items-center gap-2">
                  <Info className="w-4 h-4" /> Good to know
                </h3>
                <ul className="text-muted-foreground text-sm space-y-2 list-disc pl-5">
                  <li>Most fences up to 2.5 m high do not need a building consent, but your district plan may limit height on a boundary or the road front.</li>
                  <li>Under the Fencing Act 1978 a neighbour can be asked to share the cost of an adequate boundary fence. Give them notice before you start.</li>
                  <li>A pool fence must be at least 1.2 m high with self-closing, self-latching gates (NZBC F9).</li>
                  <li>Where someone could fall 1 m or more, the fence is a barrier and must meet NZBC F4. See below.</li>
                </ul>
              </div>
            </div>

            <div className="bg-card p-8 border border-border">
              <h3 className="text-2xl font-bold text-card-foreground mb-6">Why fence with us</h3>
              <ul className="space-y-4">
                {[
                  "Aluminium that will not rot, warp or rust, powder coated to suit",
                  "Steel privacy panels that look the same on both sides",
                  "Engineer-approved post fixing for in-ground, deck, concrete and retaining walls",
                  "Matching pedestrian and driveway gates",
                  "Fencing and balustrades from one team, one colour",
                  "Supply only, or supplied and installed across Auckland",
                ].map((f) => (
                  <li key={f} className="flex items-start gap-3">
                    <CheckCircle className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                    <span className="text-muted-foreground">{f}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section className="py-16 bg-muted/40" id="ranges">
          <div className="container mx-auto px-6">
            <h2 className="text-3xl font-bold text-foreground mb-6">Fence styles</h2>
            <div className="flex flex-wrap gap-2 mb-8" role="tablist" aria-label="Filter fence styles">
              <button type="button" className={chip(filter === "all")} onClick={() => setFilter("all")}>
                All
              </button>
              {USES.map((u) => (
                <button key={u} type="button" className={chip(filter === u)} onClick={() => setFilter(u)}>
                  {USE_LABEL[u]}
                </button>
              ))}
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {shown.map((r) => (
                <article key={r.id} className="bg-card border border-border p-6 flex flex-col">
                  <p className="text-xs uppercase tracking-wider text-muted-foreground mb-1">{r.material}</p>
                  <h3 className="text-xl font-bold text-card-foreground mb-2">{r.name}</h3>
                  <p className="text-muted-foreground text-sm mb-3">{r.look}</p>
                  <p className="text-sm text-foreground mb-3">Heights: {r.heights.join(", ")} mm</p>
                  <div className="flex flex-wrap gap-1 mb-3">
                    {r.uses.map((u) => (
                      <span
                        key={u}
                        className={`text-xs px-2 py-0.5 border ${u === "balustrade" ? "border-primary text-primary font-semibold" : "border-border text-muted-foreground"}`}
                      >
                        {USE_LABEL[u]}
                      </span>
                    ))}
                  </div>
                  {r.notes.length > 0 && (
                    <ul className="text-xs text-muted-foreground list-disc pl-4 space-y-1 mt-auto">
                      {r.notes.map((n) => (
                        <li key={n}>{n}</li>
                      ))}
                    </ul>
                  )}
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="py-16 bg-background" id="balustrade">
          <div className="container mx-auto px-6 max-w-5xl">
            <h2 className="text-3xl font-bold text-foreground mb-4">Fences you can use as a balustrade</h2>
            <p className="text-muted-foreground mb-6 leading-relaxed">
              These fences carry an engineer's producer statement (PS1) for NZBC F4 when they are built to the
              manufacturer's details. A deck on a house needs the heavier 0.75 kN/m rating; paths, stairs and retaining
              walls that are not next to a deck need 0.35 kN/m. The barrier must finish at least 1.0 m above the deck or
              ground. Any substitute part voids the PS1, so we build them exactly to the detail.
            </p>
            <div className="overflow-x-auto">
              <table className="w-full text-sm border border-border">
                <thead className="bg-muted">
                  <tr>
                    <th className="text-left p-3">Fence</th>
                    <th className="text-left p-3">Heights</th>
                    <th className="text-left p-3">Deck (0.75 kN/m), max post centres</th>
                    <th className="text-left p-3">Path or retaining wall (0.35 kN/m)</th>
                  </tr>
                </thead>
                <tbody>
                  {FENCE_RANGES.filter((r) => r.uses.includes("balustrade")).map((r) => {
                    const fmt = (byH?: Record<number, number>, flat?: number) =>
                      byH
                        ? `${Math.min(...Object.values(byH))} to ${Math.max(...Object.values(byH))} mm by height`
                        : flat
                          ? `${flat} mm`
                          : "Not for decks";
                    return (
                      <tr key={r.id} className="border-t border-border">
                        <td className="p-3 font-medium">{r.name}</td>
                        <td className="p-3">{r.heights.join(", ")}</td>
                        <td className="p-3">{fmt(r.deckCentresByHeight, r.deckCentresMm)}</td>
                        <td className="p-3">{fmt(r.pathCentresByHeight, r.pathCentresMm)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <p className="text-xs text-muted-foreground mt-3">
              Not rated as balustrades: SleekWall, ColourPanel, ColourSlat and SmartWall. Picket post centres also depend
              on the wind zone; very high wind zones are engineered per job.
            </p>
          </div>
        </section>

        <section className="py-16 bg-muted/40" id="quote">
          <div className="container mx-auto px-6 grid lg:grid-cols-2 gap-12 items-start">
            <div className="bg-card border border-border p-8">
              <h2 className="text-2xl font-bold text-card-foreground mb-2">Quick estimate</h2>
              <p className="text-muted-foreground text-sm mb-6">
                Counts the panels and posts for a straight run. We confirm corners, gates, slope and price after a site
                measure.
              </p>
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1" htmlFor="est-use">
                    What is it for?
                  </label>
                  <select id="est-use" className={inputClass} value={use} onChange={(e) => setUse(e.target.value as FenceUse)}>
                    {USES.map((u) => (
                      <option key={u} value={u}>
                        {USE_LABEL[u]}
                      </option>
                    ))}
                  </select>
                </div>
                {use === "balustrade" && (
                  <div>
                    <label className="block text-sm font-medium mb-1" htmlFor="est-load">
                      Where?
                    </label>
                    <select id="est-load" className={inputClass} value={load} onChange={(e) => setLoad(e.target.value as BalustradeLoad)}>
                      <option value="deck">Deck or balcony</option>
                      <option value="path">Path, stair or retaining wall</option>
                    </select>
                  </div>
                )}
                <div>
                  <label className="block text-sm font-medium mb-1" htmlFor="est-range">
                    Fence style
                  </label>
                  <select id="est-range" className={inputClass} value={range?.id} onChange={(e) => setRangeId(e.target.value)}>
                    {forUse.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1" htmlFor="est-height">
                    Height (mm)
                  </label>
                  <select id="est-height" className={inputClass} value={heightOk} onChange={(e) => setHeight(Number(e.target.value))}>
                    {range?.heights.map((h) => (
                      <option key={h} value={h}>
                        {h}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1" htmlFor="est-length">
                    Length (m)
                  </label>
                  <input id="est-length" type="number" min="0" step="0.1" className={inputClass} value={lengthM} onChange={(e) => setLengthM(e.target.value)} />
                </div>
              </div>
              <div className="mt-6 p-4 bg-primary/10 border-l-4 border-primary" aria-live="polite">
                {est && range ? (
                  <>
                    <p className="text-2xl font-bold text-foreground">
                      {est.bays} panels · {est.posts} posts
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {range.name}, posts at about {est.centresMm} mm centres (max {centres} mm for this use).
                    </p>
                    {use === "pool" && heightOk < 1200 && <p className="text-sm text-red-600 mt-2">A pool fence must be at least 1200 mm high.</p>}
                  </>
                ) : (
                  <p className="text-sm text-muted-foreground">Enter a length to see the panel and post count.</p>
                )}
              </div>
            </div>

            <div className="bg-card border border-border p-8">
              <h2 className="text-2xl font-bold text-card-foreground mb-6">Request a fencing quote</h2>
              <FencingQuoteForm
                selectedRange={range?.name}
                selectedUse={use}
                selectedHeight={heightOk ? String(heightOk) : undefined}
                selectedLength={lengthM}
                estimate={estimateText}
              />
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
};

export default Fencing;
